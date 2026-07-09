import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { initializeFirestore, persistentLocalCache } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getFunctions } from "firebase/functions";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDNyYpO3rYYGJIaPtMKDE4gV3iyei3zuuY",
  authDomain: "localalert-app.firebaseapp.com",
  projectId: "localalert-app",
  storageBucket: "localalert-app.firebasestorage.app",
  messagingSenderId: "119834248557",
  appId: "1:119834248557:web:e04df8d00dd3bd5ba68664"
};
// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Firebase সার্ভিসগুলো চালু করা
const auth = getAuth(app);
const db = initializeFirestore(app, {
  localCache: persistentLocalCache()
});
const storage = getStorage(app);
const functions = getFunctions(app);

// অন্য ফাইল থেকে ব্যবহারের জন্য এগুলোকে এক্সপোর্ট করা
export { auth, db, storage, functions };
