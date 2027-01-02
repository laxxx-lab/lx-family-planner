import fs from 'node:fs';
import path from 'node:path';

// Only these four client options belong in the Android app. Never forward a
// google-services file, an OAuth client or any service-account fields.
export function androidOptions(document, projectId) {
  const project = document?.project_info;
  const senderId = project?.project_number;
  const clients = Array.isArray(document?.client) ? document.client : [];
  const client = clients.find(entry =>
    entry?.client_info?.android_client_info?.package_name === 'com.lxfamily.planner'
  );
  const applicationId = client?.client_info?.mobilesdk_app_id;
  const apiKey = client?.api_key?.[0]?.current_key;
  if (
    !projectId || project?.project_id !== projectId ||
    typeof senderId !== 'string' || !/^[0-9]{1,20}$/.test(senderId) ||
    typeof applicationId !== 'string' ||
    !/^1:[0-9]+:android:[a-f0-9]{8,64}$/i.test(applicationId) ||
    applicationId.split(':')[1] !== senderId ||
    typeof apiKey !== 'string' || !/^AIza[\w-]{35}$/.test(apiKey)
  ) throw new Error('Invalid Android Firebase configuration');
  return { projectId, senderId, applicationId, apiKey };
}

export function loadAndroidOptions(projectId) {
  const file = process.env.FIREBASE_ANDROID_CONFIG_FILE ||
    path.join(process.cwd(), 'data', 'google-services.json');
  try {
    const json = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
    return { androidConfig: androidOptions(JSON.parse(json), projectId) };
  } catch (error) {
    // Older installations rely on a matching Firebase project in the APK.
    if (error.code === 'ENOENT' && !process.env.FIREBASE_ANDROID_CONFIG_FILE) {
      return {};
    }
    return { reason: 'invalid-android-config' };
  }
}
