import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  createNativeInstallationId,
  firebaseRegistration,
  nativePushScope,
  nativePluginContainer,
  nativePushPermissionNeedsPrompt,
  withNativePushTimeout
} from '../src/hooks/useNativePushNotifications.js';

test('native Android push requests both supported prompt states', () => {
  assert.equal(nativePushPermissionNeedsPrompt('prompt'), true);
  assert.equal(
    nativePushPermissionNeedsPrompt('prompt-with-rationale'),
    true
  );
  assert.equal(nativePushPermissionNeedsPrompt('granted'), false);
  assert.equal(nativePushPermissionNeedsPrompt('denied'), false);
});

test('native Android installations always receive a valid local id', () => {
  const installationId = createNativeInstallationId();
  assert.match(
    installationId,
    /^lx-android-[a-z0-9][a-z0-9._:-]{15,119}$/i
  );
});

test('native push timeout rejects any stuck setup stage', async () => {
  const neverSettles = new Promise(() => {});
  await assert.rejects(
    withNativePushTimeout(
      neverSettles,
      5,
      'Android setup timed out.'
    ),
    error =>
      error.code === 'native-push-timeout' &&
      error.message === 'Android setup timed out.'
  );
});

test('Capacitor plugin proxies never pass through Promise thenable adoption', async () => {
  let thenReads = 0;
  const pluginProxy = new Proxy(
    {},
    {
      get(target, property) {
        if (property === 'then') {
          thenReads += 1;
          return () => {};
        }
        return Reflect.get(target, property);
      }
    }
  );
  const wrapped = await Promise.resolve(nativePluginContainer(pluginProxy));
  assert.equal(thenReads, 0);
  assert.equal(wrapped.plugin, pluginProxy);
});

test('Android app requests the Firebase token through the direct native bridge', () => {
  const pluginSource = fs.readFileSync(
    path.join(
      process.cwd(),
      'android/app/src/main/java/com/lxfamily/planner/LXNativePushPlugin.java'
    ),
    'utf8'
  );
  const activitySource = fs.readFileSync(
    path.join(
      process.cwd(),
      'android/app/src/main/java/com/lxfamily/planner/MainActivity.java'
    ),
    'utf8'
  );
  assert.match(pluginSource, /@CapacitorPlugin\(name = "LXNativePush"\)/);
  assert.match(pluginSource, /FirebaseMessaging\s*\.getInstance\(\)/);
  assert.match(pluginSource, /\.getToken\(\)/);
  assert.ok(
    activitySource.indexOf('registerPlugin(LXNativePushPlugin.class)') <
      activitySource.indexOf('super.onCreate(savedInstanceState)')
  );
});

test('Android app verifies and opens server updates through the native bridge', () => {
  const updaterSource = fs.readFileSync(
    path.join(
      process.cwd(),
      'android/app/src/main/java/com/lxfamily/planner/LXAppUpdaterPlugin.java'
    ),
    'utf8'
  );
  const activitySource = fs.readFileSync(
    path.join(
      process.cwd(),
      'android/app/src/main/java/com/lxfamily/planner/MainActivity.java'
    ),
    'utf8'
  );
  const manifestSource = fs.readFileSync(
    path.join(
      process.cwd(),
      'android/app/src/main/AndroidManifest.xml'
    ),
    'utf8'
  );
  assert.match(updaterSource, /@CapacitorPlugin\(name = "LXAppUpdater"\)/);
  assert.match(updaterSource, /MessageDigest\.getInstance\("SHA-256"\)/);
  assert.match(updaterSource, /canRequestPackageInstalls\(\)/);
  assert.match(updaterSource, /FileProvider\.getUriForFile/);
  assert.match(
    manifestSource,
    /android\.permission\.REQUEST_INSTALL_PACKAGES/
  );
  assert.ok(
    activitySource.indexOf('registerPlugin(LXAppUpdaterPlugin.class)') <
      activitySource.indexOf('super.onCreate(savedInstanceState)')
  );
});

test('only the token and confirmed project identifiers return to the selected server', async t => {
  const storage = globalThis.localStorage;
  t.after(() => { globalThis.localStorage = storage; });
  const serverUrl = 'https://family.example.test';
  const values = { lx_family_server_url: serverUrl, lx_family_session_token: 'current' };
  globalThis.localStorage = { getItem: key => values[key] };
  const scope = nativePushScope('me');
  const ids = { projectId: 'family', applicationId: 'app', senderId: 'sender' };
  const androidConfig = { ...ids, apiKey: 'not-for-registration' };
  const server = { configured: true, projectId: ids.projectId, androidConfig };
  const bridge = {
    diagnose: async () => ({ playServicesAvailable: true }),
    getToken: async options => {
      assert.deepEqual(options, { serverUrl, projectId: 'family', androidConfig });
      return { value: 'token', ...androidConfig };
    }
  };
  assert.deepEqual(await firebaseRegistration({ server, scope }, bridge), { token: 'token', ...ids });
  for (const mismatch of [{ projectId: 'other' }, { applicationId: 'other' }, { senderId: 'other' }]) {
    await assert.rejects(firebaseRegistration({ server, scope }, {
      ...bridge, getToken: async () => ({ ...ids, ...mismatch, value: 'token' })
    }));
  }
  // Old servers can still use the matching client bundled in the official APK.
  const legacy = { configured: true, projectId: 'family' };
  const bundled = { ...bridge, getToken: async () => ({ ...ids, value: 'legacy' }) };
  assert.equal((await firebaseRegistration({ server: legacy, scope }, bundled)).token, 'legacy');
  await assert.rejects(firebaseRegistration({ server: { ...legacy, projectId: 'other' }, scope }, bundled));
  await assert.rejects(firebaseRegistration({ server, scope }, {
    ...bridge, getToken: async () => {
      values.lx_family_server_url = 'https://other.example.test';
      return { ...ids, value: 'late' };
    }
  }));
  values.lx_family_server_url = serverUrl;
  values.lx_family_session_token = 'changed';
  assert.equal(scope.current(), false);
});
