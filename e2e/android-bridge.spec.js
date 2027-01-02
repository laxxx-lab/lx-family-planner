import { expect, test } from '@playwright/test';

// Exercise the real Capacitor JS proxy in Chromium. Only Android callbacks are
// simulated. The health and unauthenticated session probes reach the LX server.
test('Android returns from the proxy and registers with the selected Firebase project', async ({ page }) => {
  await page.route('**/bridge-test.html', route => route.fulfill({
    contentType: 'text/html', body: '<!doctype html><html lang="de"></html>'
  }));
  await page.goto('/bridge-test.html');
  const result = await page.evaluate(async () => {
    const listeners = new Map();
    const calls = [];
    let finish;
    const plugin = (name, methods) => ({
      name, methods: [...methods, 'addListener', 'removeListener'].map(name => ({
        name, rtype: name.endsWith('Listener') ? 'callback' : 'promise'
      }))
    });
    window.androidBridge = {};
    window.Capacitor = {
      PluginHeaders: [
        plugin('LXServerPreferences', ['authenticate', 'finishAuthentication']),
        plugin('CapacitorHttp', ['request']),
        plugin('LXNativePush', ['diagnose', 'getToken', 'unregister']),
        plugin('PushNotifications', ['checkPermissions', 'requestPermissions', 'createChannel'])
      ],
      nativeCallback: (_, method, { eventName }, callback) => {
        if (method === 'addListener') listeners.set(eventName, callback);
        else listeners.delete(eventName);
        return eventName;
      },
      nativePromise: async (_, method, options) => {
        calls.push({ method, options });
        if (method === 'authenticate') {
          return new Promise(resolve => {
            finish = resolve;
            listeners.get('proxyReturnCandidate')({ id: 'page-1' });
          });
        }
        if (method === 'finishAuthentication') finish();
        if (method === 'request') {
          const response = await fetch(options.url, { headers: options.headers, redirect: 'manual' });
          return { status: response.status, headers: Object.fromEntries(response.headers),
            data: await response.json() };
        }
        if (method === 'diagnose') return { playServicesAvailable: true };
        if (method === 'checkPermissions') return { receive: 'prompt' };
        if (method === 'requestPermissions') return { receive: 'granted' };
        if (method === 'getToken') return { ...options.androidConfig, value: 'test-token' };
      }
    };
    localStorage.setItem('lx_family_server_url', location.origin);
    localStorage.setItem('lx_family_session_token', 'do-not-forward');
    const api = await import('/src/utils/apiConfig.js');
    await api.signInToServerProxy(location.origin);
    const push = await import('/src/hooks/useNativePushNotifications.js');
    const androidConfig = { senderId: '123', applicationId: '1:123:android:abcde012',
      projectId: 'family-test', apiKey: 'test-key' };
    const status = { serverConfigured: true, scope: push.nativePushScope('me'),
      server: { configured: true, projectId: androidConfig.projectId, androidConfig } };
    const registration = await push.registerNativePush({ status, requestPermission: true });
    await push.unregisterNativePush();
    return { calls, registration, listening: listeners.has('proxyReturnCandidate') };
  });
  const requests = result.calls.filter(call => call.method === 'request');
  expect(requests.map(call => new URL(call.options.url).pathname)).toEqual([
    '/api/health', '/api/auth/session'
  ]);
  expect(requests.every(call => call.options.disableRedirects)).toBe(true);
  expect(JSON.stringify(requests)).not.toContain('do-not-forward');
  expect(result.calls.find(call => call.method === 'finishAuthentication').options.id).toBe('page-1');
  expect(result.listening).toBe(false);
  expect(result.calls.filter(call => call.method === 'createChannel')).toHaveLength(2);
  expect(result.calls.at(-1).method).toBe('unregister');
  expect(result.registration).toEqual({ token: 'test-token', senderId: '123',
    applicationId: '1:123:android:abcde012', projectId: 'family-test' });
});
