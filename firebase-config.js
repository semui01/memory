/* Connects Evergreen to your own Firebase project, so the garden can run on GitHub Pages
   or any other static host. The README walks through each step.

   Copy these values from the Firebase console: Project settings, Your apps, then your web app.
   They are not secrets. The security rules in firestore.rules decide who may change what. */
window.EVERGREEN_FIREBASE = {
  apiKey: '',
  authDomain: '',
  projectId: '',
  storageBucket: '',
  appId: '',

  // Account ids of the garden's keepers, who can change any memorial and the garden's settings.
  // Sign in once, open Your account (your picture at the top) and copy your id from there.
  // Put the same ids in firestore.rules, then publish the rules.
  keepers: [],

  // Photos are stored in Cloud Storage, which needs Firebase's pay-as-you-go Blaze plan.
  // Turn this on once Storage is set up and storage.rules are published.
  photos: false,

  // Emails to a memorial's creator when someone asks to see a private resting place.
  // Turn this on once the email function in the functions folder is deployed (see the README).
  emails: false,
};
