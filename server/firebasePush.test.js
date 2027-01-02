import assert from 'node:assert/strict';
import test, { after } from 'node:test';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { GoogleAuth } from 'google-auth-library';

const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'lx-fcm-'));
process.env.FIREBASE_ANDROID_CONFIG_FILE = path.join(temp, 'client.json');
process.env.FIREBASE_PROJECT_ID = 'lx-family-test';
fs.writeFileSync(process.env.FIREBASE_ANDROID_CONFIG_FILE, JSON.stringify({
  project_info: { project_id: 'lx-family-test', project_number: '123456789' },
  client: [{
    client_info: { mobilesdk_app_id: '1:123456789:android:abcde01234567',
      android_client_info: { package_name: 'com.lxfamily.planner' } },
    api_key: [{ current_key: 'AIza' + 'x'.repeat(35) }]
  }]
}));
process.env.FIREBASE_SERVICE_ACCOUNT_JSON = JSON.stringify({
  type: 'service_account',
  project_id: 'lx-family-test',
  client_email: 'push-test@lx-family-test.iam.gserviceaccount.com',
  private_key: 'test-only-private-key'
});

const originalFetch = global.fetch;
const originalGetAccessToken = GoogleAuth.prototype.getAccessToken;
GoogleAuth.prototype.getAccessToken = async () => 'test-oauth-token';

const {
  firebasePushConfig,
  isExpiredFirebaseTarget,
  sendFirebaseNotification
} = await import('./firebasePush.js');

after(() => {
  fs.rmSync(temp, { recursive: true, force: true });
  global.fetch = originalFetch;
  GoogleAuth.prototype.getAccessToken = originalGetAccessToken;
  delete process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
});

test('FCM HTTP v1 messages use native Android channels and private data', async () => {
  const requests = [];
  global.fetch = async (url, options) => {
    requests.push({ url, options });
    return new Response(
      JSON.stringify({
        name: 'projects/lx-family-test/messages/test-message'
      }),
      {
        status: 200,
        headers: { 'content-type': 'application/json' }
      }
    );
  };
  assert.equal(firebasePushConfig({ refresh: true }).configured, true);

  const result = await sendFirebaseNotification({
    token: 'fcm-device-token-1234567890',
    title: 'Neue Aufgabe',
    body: 'Zimmer aufräumen',
    data: {
      url: '/?view=tasks',
      memberId: 'member-child'
    },
    tag: 'task-123',
    priority: 'high',
    ttl: 600
  });

  assert.match(result.messageId, /test-message$/);
  assert.equal(requests.length, 1);
  assert.match(
    requests[0].url,
    /projects\/lx-family-test\/messages:send$/
  );
  assert.equal(
    requests[0].options.headers.Authorization,
    'Bearer test-oauth-token'
  );
  const body = JSON.parse(requests[0].options.body);
  assert.equal(body.message.android.priority, 'HIGH');
  assert.equal(
    body.message.android.notification.channel_id,
    'lx_family_urgent'
  );
  assert.equal(body.message.android.notification.visibility, 'PRIVATE');
  assert.equal(body.message.data.url, '/?view=tasks');
  assert.equal(body.message.data.memberId, 'member-child');
});

test('expired Firebase device targets are recognizable for cleanup', async () => {
  global.fetch = async () =>
    new Response(
      JSON.stringify({
        error: {
          status: 'NOT_FOUND',
          message: 'Requested entity was not found.',
          details: [
            {
              '@type':
                'type.googleapis.com/google.firebase.fcm.v1.FcmError',
              errorCode: 'UNREGISTERED'
            }
          ]
        }
      }),
      {
        status: 404,
        headers: { 'content-type': 'application/json' }
      }
    );

  await assert.rejects(
    sendFirebaseNotification({
      token: 'expired-fcm-device-token-1234567890',
      title: 'Test',
      body: 'Test'
    }),
    error => isExpiredFirebaseTarget(error)
  );
});

test('native delivery respects quiet hours, recipients and the most private shared-device preference', async () => {
  const { createNativePushDelivery } = await import('./nativePushDelivery.js');
  const sent = [];
  const deleted = [];
  global.fetch = async (_url, options) => {
    const { message } = JSON.parse(options.body);
    sent.push(message);
    if (message.token === 'expired') {
      return Response.json({ error: { status: 'UNREGISTERED' } }, { status: 404 });
    }
    return Response.json({ name: 'projects/test/messages/ok' });
  };
  const device = (memberId, token, showPreviews, groupChat = true) => ({
    memberId, token, preferences: { groupChat, showPreviews }
  });
  const send = createNativePushDelivery({
    getRecord: () => ({ quietHoursEnabled: true }),
    listNativePushDevices: () => [
      device('adult', 'shared', true), device('child', 'shared', false),
      device('adult', 'expired', true), device('other', 'excluded', true),
      device('adult', 'disabled', true, false), device('unrelated', 'outside', true)
    ],
    isWithinTimeWindow: () => true,
    deleteNativePushDevicesByToken: token => deleted.push(token),
    normalizePushPreferences: value => value,
    translate: key => key
  });
  const payload = { title: 'details', body: 'private message', privateTitle: 'hidden',
    recipientMemberIds: ['adult', 'child', 'other'], excludeMemberIds: ['other'] };
  assert.equal((await send('family', 'groupChat', payload)).quiet, true);
  assert.equal(sent.length, 0);
  assert.deepEqual(await send('family', 'groupChat', { ...payload, allowDuringQuietHours: true }),
    { configured: true, sent: 1, failed: 1 });
  assert.deepEqual(sent.map(message => message.token).sort(), ['expired', 'shared']);
  const shared = sent.find(message => message.token === 'shared');
  assert.equal(shared.notification.title, 'hidden');
  assert.equal(shared.android.notification.visibility, 'PRIVATE');
  assert.deepEqual(deleted, ['expired']);
});
