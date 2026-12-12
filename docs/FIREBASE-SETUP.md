# V2-08 Firebase setup (not deployed)
Use a dedicated Firebase project for Ghostpipe. Do not overwrite rules of an existing shared project.
1. Register a web app; copy the public web configuration into assets/firebase-config.js (never a service account/private key).
2. Enable Email/Password in Authentication. Create an administrator account manually. Add jyhome1228-cyber.github.io to authorized domains if necessary.
3. Create Firestore. In the console create admins/{administrator UID} with enabled: true (boolean). Deploy firestore.rules after reviewing and testing using the emulator or Rules Playground.
4. Test signed-out access, ordinary user denial, admin-only own draft read/write, and denial for other users' drafts.
5. Open /admin/, log in, save a draft and reload. Public pages do not read private drafts. Export reviewed JSON and commit separately to publish. Static prices, FAQ and service HTML still need synchronization.
Image upload, customer inquiry database, storage rules, automatic publishing and server-side administration are not implemented. Do not enter customer personal data into this public-site editor. SDK version is pinned; actual network initialization and security rule tests are pending.
