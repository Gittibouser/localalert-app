LocalAlert - Hyperlocal Community & Business Hub

LocalAlert একটি রিয়েল-টাইম ওয়েব অ্যাপ্লিকেশন যা স্থানীয় সম্প্রদায়কে সংযুক্ত করার জন্য ডিজাইন করা হয়েছে। এটি 'Neighbour' (প্রতিবেশী) ব্যবহারকারীদের স্থানীয় সতর্কতা পোস্ট করতে এবং 'Business' (ব্যবসায়ী) ব্যবহারকারীদের তাদের অফার শেয়ার করতে দেয়।

এই অ্যাপটির মূল বৈশিষ্ট্য হলো এর নিজস্ব একটি অর্থনীতি ব্যবস্থা, যেখানে 'Neighbour'-রা তাদের অবদানের (alert post) জন্য "Points" বা আসল "Cash" উপার্জন করতে পারে। এই উপার্জন তাদের Referral Tier-এর উপর ভিত্তি করে নির্ধারিত হয়।

Core Features (প্রধান বৈশিষ্ট্য)

অ্যাপটিতে দুটি প্রধান ব্যবহারকারীর ধরণ রয়েছে: Neighbour এবং Business।

General Features

Real-Time Alert Feed: ব্যবহারকারীদের পোস্ট করা স্থানীয় সতর্কতার একটি লাইভ ফিড, যা এলাকা, বিভাগ বা তারিখ অনুযায়ী ফিল্টার করা যায়।

Secure Authentication: Firebase Auth-এর মাধ্যমে সুরক্ষিত সাইন-আপ এবং লগইন।

1. 'Neighbour' (প্রতিবেশী) Users

Alert Creation: প্রতিবেশীরা নিরাপত্তা, ট্র্যাফিক, কমিউনিটি ঘটনা ইত্যাদি বিষয়ে সতর্কতা পোস্ট করতে পারেন।

Earning System:

প্রতিটি বৈধ পোস্টের জন্য "Points" উপার্জন করা যায়।

মাসিক ₹10 সাবস্ক্রিপশন এবং ভেরিফিকেশন-এর মাধ্যমে "Cash" উপার্জন আনলক করা যায়।

Tiered Referral Earning Model:

Neighbour-রা তাদের রেফারেল কোড ব্যবহার করে Business-দের সাইন-আপ করাতে পারেন।

কতজন active subscriber Business-কে রেফার করা হয়েছে, তার উপর ভিত্তি করে প্রতি পোস্টের Earning Rate নির্ধারিত হয়:

Tier 0 (0 active refs): 5 Points per post (শুধুমাত্র পয়েন্ট)

Tier 1 (1 active ref): ₹0.75 per post

Tier 2 (2 active refs): ₹1.50 per post

Tier 3 (3 active refs): ₹2.50 per post

Tier 3+ (4+ active refs): (Active Refs * ₹0.75) per post

Wallet & Redemption:

Points Balance: Business-দের অফার রিডিম করতে ব্যবহৃত হয়।

Cash Wallet: রেফারেলের মাধ্যমে অর্জিত আসল টাকা জমা থাকে (Withdrawal feature future-planned)।

Offer Scanning: html5-qrcode ব্যবহার করে Business-দের QR কোড স্ক্যান করে Points দিয়ে অফার রিডিম করা যায়।

2. 'Business' (ব্যবসায়ী) Users

Subscription: মাসিক ₹100 সাবস্ক্রিপশনের মাধ্যমে ভেরিফিকেশন এবং অফার পোস্ট করার সুবিধা আনলক হয়।

Business Verification: GPS লোকেশন এবং স্টোরের লাইভ ছবি আপলোড করে Instant "Location Verified" স্ট্যাটাস পাওয়া যায়।

Offer Management: ভেরিফায়েড এবং সাবস্ক্রাইব করা Business-রা Points-ভিত্তিক অফার তৈরি করতে পারেন (যেমন, "100 Points-এ 10% ছাড়")।

Automated Marketing: একটি নতুন অফার তৈরি করার সাথে সাথেই এটি স্বয়ংক্রিয়ভাবে "Business Offer" হিসাবে প্রধান Alert Feed-এ পোস্ট হয়ে যায়।

QR Code Generation: প্রতিটি অফারের জন্য একটি ইউনিক QR কোড (qrcode.react দিয়ে) তৈরি হয়, যা Neighbours-রা স্ক্যান করতে পারেন।

System Architecture (সিস্টেম আর্কিটেকচার)

এই প্রজেক্টটি একটি সম্পূর্ণ সার্ভারবিহীন (Serverless) আর্কিটেকচারে Firebase-এর উপর নির্মিত।

Frontend: React (Vite) + TypeScript

Backend: Firebase Cloud Functions (v2)

Database: Cloud Firestore ( users, alerts, offers কালেকশন)

Authentication: Firebase Authentication

File Storage: Firebase Storage (ভেরিফিকেশন এবং অ্যালার্টের ছবি রাখার জন্য)

Core Backend Logic (Cloud Functions)

সমস্ত business logic এবং earning system functions/src/index.ts ফাইলে Cloud Functions-এর মাধ্যমে পরিচালিত হয়:

createuserprofile (onCall):

নতুন Neighbor বা Business সাইন-আপ করলে কল হয়।

Neighbour-দের জন্য ইউনিক রেফারেল কোড, walletBalance: 0, pointsBalance: 0, এবং currentTierLevel: "Tier 0" সেট করে।

onBusinessSubscriptionChange (onDocumentUpdated):

Core Logic: এটি users কালেকশনের উপর নজর রাখে। যখন কোনো Business User-এর subscriptionEndDate পরিবর্তন হয় (অর্থাৎ সাবস্ক্রিপশন active বা inactive হয়):

এটি রেফার করা Neighbour-কে খুঁজে বের করে।

Neighbour-এর activeReferredBusinesses কাউন্ট (+1 বা -1) আপডেট করে।

নতুন কাউন্ট অনুযায়ী currentTierLevel-কে রিয়েল-টাইমে (যেমন "Tier 1", "Tier 3+") আপডেট করে।

awardpointonalertcreate (onDocumentCreated):

যখন alerts কালেকশনে নতুন পোস্ট হয়:

পোস্টকারী Neighbour-এর যোগ্যতা (verified, subscribed, not suspended) এবং মাসিক পোস্টের সংখ্যা (১০০-এর কম) চেক করে।

Neighbour-এর currentTierLevel অনুযায়ী তার walletBalance (টাকা) বা pointsBalance (পয়েন্ট) আপডেট করে।

redeemOffer (onCall):

যখন কোনো Neighbour QR কোড স্ক্যান করে অফার রিডিম করে।

এটি একটি Firestore Transaction-এর মাধ্যমে ইউজারের পয়েন্ট কমিয়ে দেয় এবং অফারটিকে রিডিম হিসাবে চিহ্নিত করে।

aggregatefeedback (onDocumentCreated):

অ্যালার্টে "Helpful" বা "False" ভোট পড়লে তা গণনা করে।

৫টির বেশি "False" ভোট পেলে পোস্টকারী Neighbour-কে সাসপেন্ড করে।

Technologies Used

Frontend: React 19, Vite, TypeScript

Backend & DB: Firebase Authentication, Firestore, Firebase Storage, Firebase Cloud Functions (v2)

QR Code: html5-qrcode (Scanning), qrcode.react (Generation)

Getting Started (প্রজেক্ট সেটআপ)

Prerequisites

Node.js (v18 বা নতুন)

NPM

Firebase CLI (npm install -g firebase-tools)

একটি Firebase প্রজেক্ট (Authentication, Firestore, Storage, এবং Functions চালু করা)

Local Installation & Setup

Firebase Login:

firebase login


Clone the repository:

git clone [https://github.com/your-username/localalert-app.git](https://github.com/your-username/localalert-app.git)
cd localalert-app


Set Firebase Project:
(আপনার Firebase প্রজেক্ট আইডির সাথে localalert-app বদলে নিন)

firebase use localalert-app


Install Frontend Dependencies:
( localalert-app ফোল্ডারে থেকে)

npm install


Install Backend Dependencies:
(এটি খুবই গুরুত্বপূর্ণ, functions ফোল্ডারের নিজস্ব package.json আছে)

cd functions
npm install
cd ..


Set up Firebase Configuration:

মূল localalert-app ফোল্ডারে firebaseConfig.ts ফাইলটি তৈরি করুন।

Firebase Console থেকে আপনার web app-এর config অবজেক্টটি কপি করে এখানে পেস্ট করুন।

// firebaseConfig.ts
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getFunctions } from "firebase/functions"; // Functions যোগ করুন

// আপনার Firebase কনসোল থেকে আসল config এখানে দিন
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);
const functions = getFunctions(app); // Functions চালু করুন

export { app, auth, db, storage, functions }; // Functions এক্সপোর্ট করুন


Running the Development Server (লোকালে চালানো)

সম্পূর্ণ অ্যাপটি (Frontend + Backend) লোকালে পরীক্ষা করার জন্য Firebase Emulator Suite ব্যবহার করা সবচেয়ে ভালো।

Start Firebase Emulators:
(মূল localalert-app ফোল্ডার থেকে)

firebase emulators:start


Start Vite Dev Server:
(অন্য একটি নতুন টার্মিনাল খুলে, মূল localalert-app ফোল্ডার থেকে)

npm run dev


আপনার অ্যাপটি http://localhost:5173 (বা অন্য কোনো পোর্টে) চালু হবে।

Deployment (প্রজেক্ট লাইভ করা)

Build the React App:
প্রথমে, React অ্যাপটিকে প্রোডাকশন-এর জন্য build করুন। এটি dist ফোল্ডার তৈরি করবে।

npm run build


Deploy to Firebase:
এই একটি কমান্ড আপনার React অ্যাপটিকে Firebase Hosting-এ এবং আপনার functions কোডকে Cloud Functions-এ আপলোড করে দেবে।

firebase deploy
