import { firebaseConfig } from './firebase-config.js';

if (location.hostname === 'pipeghost.co.kr' && !navigator.globalPrivacyControl && navigator.doNotTrack !== '1') {
  const sdk = 'https://www.gstatic.com/firebasejs/11.6.1/';
  const [{ initializeApp }, authSdk, dbSdk] = await Promise.all([
    import(sdk + 'firebase-app.js'), import(sdk + 'firebase-auth.js'), import(sdk + 'firebase-firestore.js')
  ]);
  const app = initializeApp(firebaseConfig, 'visitor-stats');
  const auth = authSdk.getAuth(app);
  const db = dbSdk.getFirestore(app);
  const visitor = auth.authStateReady().then(async () =>
    auth.currentUser ?? (await authSdk.signInAnonymously(auth)).user
  );
  function log(isView) {
    const day = Math.floor((Date.now() + 32400000) / 86400000);
    return visitor.then(user => dbSdk.setDoc(
      dbSdk.doc(db, 'trafficDaily', user.uid + '_' + day),
      { uid: user.uid, day, views: dbSdk.increment(isView ? 1 : 0), calls: dbSdk.increment(isView ? 0 : 1) },
      { merge: true }
    )).catch(() => {});
  }
  log(true);
  document.addEventListener('click', event => {
    if (event.target.closest?.('a[href^="tel:"]')) log(false);
  }, true);
}
