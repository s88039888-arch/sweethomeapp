rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // فقط المستخدمين المُسجلين يقدروا يقرأوا
    match /products/{product} {
      allow read: if request.auth != null;
      allow write: if request.auth.token.email.matches('.*@sweethome\\.com$');
    }

    match /orders/{order} {
      allow read, write: if request.auth != null && request.auth.uid == resource.data.userId;
    }

    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
