# V2-08 Firebase setup (not deployed)
Use a dedicated Firebase project for Ghostpipe. Do not overwrite rules of an existing shared project.
1. Register a web app; copy the public web configuration into assets/firebase-config.js (never a service account/private key).
2. Enable Email/Password in Authentication. Create an administrator account manually. Add jyhome1228-cyber.github.io to authorized domains if necessary.
3. Create Firestore. In the console create admins/{administrator UID} with enabled: true (boolean). Deploy firestore.rules after reviewing and testing using the emulator or Rules Playground.
4. Test signed-out access, ordinary user denial, admin-only own draft read/write, and denial for other users' drafts.
5. Open /admin/, log in, save a draft and reload. Public pages do not read private drafts. Export reviewed JSON and commit separately to publish. Linked prices read migration.json after publication; HTML fallback prices, static FAQ and service copy still need synchronization.
Image upload, customer inquiry database, storage rules, automatic publishing and server-side administration are not implemented. Do not enter customer personal data into this public-site editor. SDK version is pinned; actual network initialization and security rule tests are pending.

## UI09 editor
- Local drafts are stored only on the current browser when explicitly saved; they are not authenticated storage. Do not enter personal or confidential data.
- The five existing price IDs, names and currency are locked; edit the positive integer amount in KRW. Adding/deleting those fixed price records is disabled to preserve public bindings.
- Review/export content.json or migration.json and publish separately. New article URLs and images must exist separately. Region editor updates migration inventory, not the live areas.json directory.
- Firebase config remains null, cloud draft storage is not active, and authentication/rules tests are pending. No production publishing or customer inquiry database enabled.

## QA06 connection checklist
Configuration remains null. Supply only the dedicated Ghostpipe public web app config (apiKey, authDomain, projectId, appId and other console-provided fields). Never send a password or service-account key. Create the admin account in Firebase Authentication, create admins/{UID} with enabled=true, and test the existing restrictive Firestore rules before deploying them. Admin permission and draft loads now require server reads. Verify account switching, denied ordinary users, stale save state, cleared optional fields, and reload. No public publishing or Firebase deployment was performed.
