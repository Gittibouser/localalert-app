// Import the functions you need from the SDKs
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// !! এই নিচের কোড-টা আপনার Firebase কনসোল থেকে কপি করে বদলে নিন !!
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
const db = getFirestore(app);
const storage = getStorage(app);

// অন্য ফাইল থেকে ব্যবহারের জন্য এগুলোকে এক্সপোর্ট করা
// ...Firebase initialization code...

export { auth, db, storage }; // <-- আগের export লাইন

