# Product roadmap

LX Family Planner is already a broad family operating system. The next stage is
about reliability, openness and optional depth rather than placing every
possible household feature in the core app.

## Now

- complete and continuously verify the English and German interfaces;
- harden mobile and offline read access for calendar, chores and shopping;
- finish the guided backup and Family Cloud restore experience;
- keep installation and safe updates predictable across Docker, Proxmox,
  Unraid and Umbrel.

## Delivered in 1.23.0

- The official APK supports self-hosted Firebase projects. LX reads the Android client settings from `data/google-services.json`. The private service account stays on the server (#46).
- Android returns from Cosmos sign-in when the selected address and LX API are confirmed. Family sign-in stays separate (#42).
- Android push configuration, device routes and delivery now have dedicated server modules. LX discards late registrations after a server change.

## Delivered in 1.22.x

- Android proxy sign-in works with Cosmos (#42, confirmed by the reporter). LX profile sign-in remains separate.
- ICS previews, recurrence rules, exceptions, categories, alarms and reversible import groups shipped in 1.22.1 (#47). Navigation explains the five-favourite limit (#44).
- Calendar search and reminder delivery fixes shipped in 1.22.2.
- 1.22.3 adds localised Bring! catalogues (#51), recipe quantity fixes (#39), review of older local ICS imports and loading further trash entries.
- Local events can be duplicated and repeated. The week view covers all 24 hours. Generic WebDAV file access is available separately from Nextcloud.

The [earlier feedback list](https://github.com/laxxx-lab/lx-family-planner/blob/v1.22.2/ROADMAP.md) preserves the original reports for regression checks.

## Next

- Improve overlapping events and durations in day and week views.
- Extend file-server compatibility checks for generic WebDAV.
- Split large server and UI modules along feature boundaries, starting with independently tested functionality.
- harden the new generic two-way CalDAV mode with a broader server
  compatibility matrix and guided calendar discovery;
- calendar import from Google Calendar and iCloud accounts;
- optional waste-collection subscriptions via URL (not only ICS upload);
- optional Mealie, Immich and Paperless-ngx connections;
- custom recurrence (yearly, quarterly) for maintenance tasks;
- short-lived invitation links for adding a trusted device or relative;
- optional modules for pantry, household budget and other advanced areas;
- accessible large-control mode for grandparents and managed profiles;
- additional interface languages with a reviewed, owner-backed catalogue.

## Later / under evaluation

- opt-in Android family location sharing: visible on-device tracking status,
  per-profile pause controls, no required third-party cloud and no location
  history in the first release; optional arrival alerts and short retention
  only after the consent and battery model have been proven;
- optional at-rest database encryption with a documented recovery model;
- Telegram profile linking through a bot and expiring QR/start links;
- optional OpenID Connect sign-in (#43) with explicit family and profile linking, protected child permissions and a recovery path if the provider is offline;
- voice-assisted kitchen capture;
- official Google and Outlook account connections;
- opt-in family albums and seasonal household checklists.

## Product principles

- Children are supported, not monitored.
- Private data is filtered and authorised on the server.
- Integrations are optional and can be disconnected completely.
- Rewards stay positive; balances never fall below zero.
- Updates preserve existing family history or roll back safely.
- Core navigation stays useful without installing optional modules.

The longer German planning document is available at
[docs/PRODUCT_ROADMAP.de.md](docs/PRODUCT_ROADMAP.de.md).
