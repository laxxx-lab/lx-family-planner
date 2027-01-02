import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { androidOptions } from './firebaseAndroid.js';
import { firebasePushConfig, publicFirebasePushStatus } from './firebasePush.js';

const projectId = 'family-test';
const senderId = '123456789';
const applicationId = '1:123456789:android:abcde01234567';
const apiKey = 'AIza' + 'x'.repeat(35);
const android = {
  client_info: {
    mobilesdk_app_id: applicationId,
    android_client_info: { package_name: 'com.lxfamily.planner' }
  },
  api_key: [{ current_key: apiKey }],
  oauth_client: [{ client_secret: 'never-forward' }]
};
const document = {
  project_info: { project_id: projectId, project_number: senderId },
  client: [{ client_info: { android_client_info: { package_name: 'another.app' } } }, android]
};

test('Firebase selects the LX Android client and returns only the four client options', () => {
  assert.deepEqual(androidOptions(document, projectId), { projectId, applicationId, apiKey, senderId });
});

test('Firebase rejects mismatched projects, packages, senders and malformed configuration', () => {
  assert.throws(() => androidOptions(document, 'other'));
  for (const client of [null, [], [document.client[0]], [{}], [{ ...android, api_key: [] }],
    [{ ...android, api_key: [{ current_key: 'private' }] }],
    [{ ...android, client_info: { ...android.client_info, mobilesdk_app_id: '1:42:android:12345678' } }]]) {
    assert.throws(() => androidOptions({ ...document, client }, projectId));
  }
});

test('invalid configured files fail closed and bootstrap never exposes client or private credentials', t => {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'lx-firebase-'));
  t.after(() => fs.rmSync(temp, { recursive: true, force: true }));
  const file = path.join(temp, 'android.json');
  process.env.FIREBASE_SERVICE_ACCOUNT_JSON = JSON.stringify({
    project_id: projectId, private_key: 'never-forward', client_email: 'test@example.test'
  });
  process.env.FIREBASE_ANDROID_CONFIG_FILE = file;
  process.env.FIREBASE_PROJECT_ID = projectId;
  for (const value of [null, '', '{', '{}', JSON.stringify({ ...document, client: [] })]) {
    if (value !== null) fs.writeFileSync(file, value);
    firebasePushConfig({ refresh: true });
    assert.deepEqual(publicFirebasePushStatus({ includeAndroid: true }),
      { configured: false, projectId: '', reason: 'invalid-android-config' });
  }
  fs.writeFileSync(file, '\uFEFF' + JSON.stringify(document));
  firebasePushConfig({ refresh: true });
  assert.deepEqual(publicFirebasePushStatus(), { configured: true, projectId, reason: '' });
  assert.deepEqual(publicFirebasePushStatus({ includeAndroid: true }).androidConfig,
    { projectId, applicationId, apiKey, senderId });
  process.env.FIREBASE_SERVICE_ACCOUNT_JSON = JSON.stringify({
    project_id: 'other', private_key: 'never-forward', client_email: 'test@example.test'
  });
  assert.equal(firebasePushConfig({ refresh: true }).configured, false);
});
