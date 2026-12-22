# Enquiries: admin access and Firestore rules

Visitors send enquiries from the contact form. Admins sign in at `/admin` to view them.
Access is defined in `firestore.rules`, which is published from the Firebase console.

## One-time setup (Firebase console, project `stmoseshighschool-9ec40`)

1. **Publish the rules.** Firestore Database > Rules: note or copy the current rules, replace them
   with the contents of `firestore.rules`, then Publish. The contact form keeps working.
2. **Turn on sign-in.** Authentication > Sign-in method: enable Email/Password.
3. **Create the admin.** Authentication > Users > Add user: enter an email and a new, strong
   password that is not used anywhere else. Copy the new user's **User UID**.
4. **Grant access.** Firestore Database > Data: create a collection named `admins`, with a document
   whose **Document ID is that UID**. The console may ask for a field; any will do, such as
   `role` = `admin`.
5. Once this version of the site is deployed, open `/admin` and sign in.

To remove an admin, delete their document from `admins`.

## Testing locally

The emulators need Java 21 or newer. They use a demo project and cannot reach live records.

```bash
cd firestore-tests
npm install
npm test            # rules tests
npm run emulators   # Auth and Firestore emulators, for trying the site
```

To run the site against the emulators, start it with `NEXT_PUBLIC_USE_FIREBASE_EMULATORS=true`.
Never set that variable for a deployed site.
