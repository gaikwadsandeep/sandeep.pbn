
# Firebase Auth Site

A minimal login & sign-up site using Firebase Authentication and Firestore.

## Run locally

Use a local server (because of ES modules):

```bash
python -m http.server 5173
# open http://localhost:5173
```

## Firebase setup
1. Enable **Email/Password** (and optional Google) in Firebase Console → Authentication → Sign-in method.
2. Create Firestore database.
3. Apply security rules:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{uid} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
  }
}
```

## Deploy (optional)
```bash
npm install -g firebase-tools
firebase login
firebase init hosting
# public directory: .
# single-page app: N
firebase deploy
```
