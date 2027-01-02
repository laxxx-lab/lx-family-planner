import {
  isExpiredFirebaseTarget,
  publicFirebasePushStatus,
  sendFirebaseNotification
} from './firebasePush.js';

export function createNativePushDelivery({
  getRecord, listNativePushDevices, deleteNativePushDevicesByToken,
  normalizePushPreferences, isWithinTimeWindow, translate
}) {
  return async function sendNativePushEvent(
    familyId,
    eventKey,
    {
      recipientMemberIds = null,
      excludeMemberIds = [],
      title,
      body,
      privateTitle = title,
      privateBody = translate('push.defaultPrivateBody'),
      url = '/',
      tag = eventKey,
      priority = 'normal',
      allowDuringQuietHours = false,
      ttl = 900
    }
  ) {
    if (!publicFirebasePushStatus().configured) {
      return { sent: 0, failed: 0, configured: false };
    }
    const familySettings = getRecord(
      familyId,
      'familySettings',
      'family-settings'
    );
    const quietNow =
      familySettings?.quietHoursEnabled &&
      isWithinTimeWindow(
        familySettings.quietStart || '20:00',
        familySettings.quietEnd || '07:00'
      );
    const urgentAllowed =
      familySettings?.urgentDuringQuietHours !== false &&
      (allowDuringQuietHours || eventKey === 'moodHelp');
    if (quietNow && !urgentAllowed) {
      return { sent: 0, failed: 0, quiet: true, configured: true };
    }

    const recipients = recipientMemberIds
      ? new Set(recipientMemberIds.filter(Boolean))
      : null;
    const excluded = new Set(excludeMemberIds.filter(Boolean));
    const devicesByToken = new Map();
    listNativePushDevices(familyId)
      .filter(device => {
        const preferences = normalizePushPreferences(device.preferences);
        return (
          (!eventKey || preferences[eventKey]) &&
          (!recipients || recipients.has(device.memberId)) &&
          !excluded.has(device.memberId)
        );
      })
      .forEach(device => {
        const existing = devicesByToken.get(device.token);
        if (
          !existing ||
          (
            normalizePushPreferences(existing.preferences).showPreviews &&
            !normalizePushPreferences(device.preferences).showPreviews
          )
        ) {
          devicesByToken.set(device.token, device);
        }
      });
    const devices = [...devicesByToken.values()];
    if (!devices.length) {
      return { sent: 0, failed: 0, configured: true };
    }

    const results = await Promise.allSettled(
      devices.map(async device => {
        const preferences = normalizePushPreferences(device.preferences);
        const revealDetails = preferences.showPreviews;
        try {
          await sendFirebaseNotification({
            token: device.token,
            title: revealDetails ? title : privateTitle,
            body: revealDetails ? body : privateBody,
            tag,
            priority,
            visibility: revealDetails ? 'public' : 'private',
            ttl,
            data: {
              url,
              eventKey: eventKey || 'test',
              tag: tag || eventKey || 'lx-family',
              memberId: device.memberId,
              timestamp: Date.now()
            }
          });
          return true;
        } catch (error) {
          if (isExpiredFirebaseTarget(error)) {
            deleteNativePushDevicesByToken(device.token);
            return false;
          }
          throw error;
        }
      })
    );
    const sent = results.filter(
      result => result.status === 'fulfilled' && result.value
    ).length;
    const failed = results.length - sent;
    results
      .filter(result => result.status === 'rejected')
      .forEach(result => {
        console.error(
          'Android-Benachrichtigung fehlgeschlagen:',
          result.reason?.message || result.reason
        );
      });
    return { sent, failed, configured: true };
  };
}
