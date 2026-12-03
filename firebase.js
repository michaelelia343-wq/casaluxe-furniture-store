// CasaLuxe Firebase connection.
// Replace the placeholder values with the configuration from Firebase Console.
// Firebase web configuration is safe to place in frontend code; protect your data
// with the Firestore and Storage security rules supplied with this project.

import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";
import { getStorage } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-storage.js";

const firebaseConfig = {
 apiKey: "AIzaSyDkcGXNbMzqyxrf5QHPDC401almIGk5Poo",
    authDomain: "casaluxe-c35f5.firebaseapp.com",
    projectId: "casaluxe-c35f5",
    storageBucket: "casaluxe-c35f5.firebasestorage.app",
    messagingSenderId: "553411426348",
    appId: "1:553411426348:web:2a5f0f33d7e1b7e8a9f989"
};

const requiredValues = [
  firebaseConfig.apiKey,
  firebaseConfig.authDomain,
  firebaseConfig.projectId,
  firebaseConfig.storageBucket,
  firebaseConfig.messagingSenderId,
  firebaseConfig.appId
];

export const firebaseConfigured = requiredValues.every(
  (value) => value && !value.includes("PASTE_YOUR")
);

let app = null;
if (firebaseConfigured) {
  app = initializeApp(firebaseConfig);
}

export const auth = app ? getAuth(app) : null;
export const db = app ? getFirestore(app) : null;
export const storage = app ? getStorage(app) : null;
