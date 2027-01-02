import { publicFirebasePushStatus, sendFirebaseNotification } from '../firebasePush.js';

export function registerNativePushRoutes(app, {
  requireAuth, translate, cleanText, ensureObject, requireText, getMember,
  listNativePushDevices, saveNativePushDevice, deleteNativePushDevice,
  countNativePushProfilesForInstallation, publicNativePushDevice,
  normalizePushPreferences, APP_VERSION, DEFAULT_WEB_PUSH_PREFERENCES
}) {
  function requireProfile(req, res, next) {
    res.setHeader('Cache-Control', 'private, no-store');
    if (!req.session.memberId) {
      return res.status(403).json({
        success: false,
        error: translate('errors.familyProfileRequired')
      });
    }
    next();
  }

  app.get('/api/native-push/status', requireAuth, requireProfile, (req, res) => {
    const installationId = cleanText(
      req.query?.installationId,
      '',
      120
    );
    const devices = listNativePushDevices(req.session.familyId, {
      memberId: req.session.memberId
    });
    const currentDevice = installationId
      ? devices.find(device => device.installationId === installationId)
      : null;
    res.json({
      success: true,
      server: publicFirebasePushStatus({ includeAndroid: true }),
      defaults: { ...DEFAULT_WEB_PUSH_PREFERENCES },
      currentDeviceId: currentDevice?.id || '',
      devices: devices.map(publicNativePushDevice)
    });
  });

  app.post('/api/native-push/devices', requireAuth, requireProfile, (req, res) => {
    const firebaseStatus = publicFirebasePushStatus({ includeAndroid: true });
    if (!firebaseStatus.configured) {
      return res.status(503).json({
        success: false,
        error:
          translate('errors.nativePushNotConfigured'),
        server: firebaseStatus
      });
    }
    const input = ensureObject(req.body);
    const config = firebaseStatus.androidConfig;
    if (
      (input.memberId !== undefined && input.memberId !== req.session.memberId) ||
      (input.projectId !== undefined && input.projectId !== firebaseStatus.projectId) ||
      (config && (
        input.projectId !== config.projectId ||
        input.applicationId !== config.applicationId ||
        input.senderId !== config.senderId
      ))
    ) {
      return res.status(409).json({
        success: false,
        code: 'NATIVE_PUSH_CONTEXT_CHANGED',
        error: translate('errors.nativePushNotConfigured')
      });
    }
    const installationId = requireText(
      input.installationId,
      translate('fields.installationId'),
      120
    );
    if (!/^[a-z0-9][a-z0-9._:-]{15,119}$/i.test(installationId)) {
      return res.status(400).json({
        success: false,
        error: translate('errors.installationIdInvalid')
      });
    }
    const token = requireText(input.token, translate('fields.firebaseToken'), 4096);
    if (token.length < 20 || /\s/.test(token)) {
      return res.status(400).json({
        success: false,
        error: translate('errors.firebaseTokenInvalid')
      });
    }
    const existing = listNativePushDevices(req.session.familyId, {
      memberId: req.session.memberId,
      installationId
    })[0];
    if (input.currentDeviceId && input.currentDeviceId !== existing?.id) {
      return res.status(409).json({
        success: false,
        error: translate('errors.appNotRegistered')
      });
    }
    const saved = saveNativePushDevice({
      familyId: req.session.familyId,
      memberId: req.session.memberId,
      installationId,
      token,
      platform: 'android',
      deviceName: cleanText(input.deviceName, translate('labels.androidDevice'), 100),
      appVersion: cleanText(input.appVersion, APP_VERSION, 30),
      preferences: normalizePushPreferences(
        Object.hasOwn(input, 'preferences')
          ? input.preferences
          : existing?.preferences
      )
    });
    res.status(existing ? 200 : 201).json({
      success: true,
      device: publicNativePushDevice(saved)
    });
  });

  app.delete('/api/native-push/devices', requireAuth, requireProfile, (req, res) => {
    if (req.body?.memberId !== undefined && req.body.memberId !== req.session.memberId) {
      return res.status(409).json({
        success: false,
        error: translate('errors.appNotRegistered')
      });
    }
    const installationId = requireText(
      req.body?.installationId,
      translate('fields.installationId'),
      120
    );
    deleteNativePushDevice(
      req.session.familyId,
      req.session.memberId,
      installationId
    );
    res.json({
      success: true,
      unregisterApp:
        countNativePushProfilesForInstallation(
          req.session.familyId,
          installationId
        ) === 0
    });
  });

  app.post('/api/native-push/test', requireAuth, requireProfile, async (req, res) => {
    if (!publicFirebasePushStatus().configured) {
      return res.status(503).json({
        success: false,
        error:
          translate('errors.nativePushNotConfigured')
      });
    }
    const installationId = requireText(
      req.body?.installationId,
      translate('fields.installationId'),
      120
    );
    const device = listNativePushDevices(req.session.familyId, {
      memberId: req.session.memberId,
      installationId
    })[0];
    if (!device) {
      return res.status(409).json({
        success: false,
        error: translate('errors.appNotRegistered')
      });
    }
    const member = getMember(req.session.familyId, req.session.memberId);
    await sendFirebaseNotification({
      token: device.token,
      title: translate('push.testGreeting', { name: member?.name || '' }),
      body: translate('push.nativeTestBody'),
      tag: `native-push-test-${device.id}`,
      priority: 'high',
      ttl: 300,
      data: {
        url: '/?view=dashboard',
        eventKey: 'test',
        tag: `native-push-test-${device.id}`,
        memberId: device.memberId,
        timestamp: Date.now()
      }
    });
    res.json({ success: true, sent: 1 });
  });
}
