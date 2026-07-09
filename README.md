# LocalAlert - Hyperlocal Community & Business Hub

LocalAlert is a real-time web application designed to connect local communities. It allows 'Neighbour' users to post local alerts and 'Business' users to share their offers.

A key feature of this app is its unique economic system, where 'Neighbours' can earn "Points" or real "Cash" for their contributions (alert posts). This earning is determined by their Referral Tier.

## Core Features

The app has two main user types: **Neighbour** and **Business**.

### General Features

- **Real-Time Alert Feed:** A live feed of local alerts posted by users, which can be filtered by area, category, or date.
- **Secure Authentication:** Secure sign-up and login via Firebase Auth.

### 'Neighbour' User Features

- **Alert Creation:** Neighbours can post alerts on topics like security, traffic, community events, etc.
- **Earning System:** Earn "Points" for every valid post. Unlock "Cash" earnings through a monthly subscription of ₹10 and verification.
- **Tiered Referral Earning Model:** Neighbours can refer businesses to earn cash rewards based on a tiered system. The earning rate per post increases with the number of active referred businesses:
    - **Tier 0 (0 active refs):** 5 Points per post
    - **Tier 1 (1 active ref):** ₹0.75 per post
    - **Tier 2 (2 active refs):** ₹1.50 per post
    - **Tier 3 (3 active refs):** ₹2.50 per post
    - **Tier 3+ (4+ active refs):** (Active Refs * ₹0.75) per post
- **Wallet & Redemption:** A dual-wallet system to manage points and cash earnings. Points can be used to redeem offers from local businesses.
- **Offer Scanning:** Scan business QR codes using `html5-qrcode` to redeem offers instantly.

### 'Business' User Features

- **Subscription Model:** A monthly subscription of ₹100 unlocks business verification and offer posting capabilities.
- **Business Verification:** Businesses can get an instant "Location Verified" status by uploading their GPS location and a live store picture.
- **Offer Management:** Create, manage, and customize points-based offers (e.g., "10% off for 100 Points").
- **Automated Marketing:** New offers are automatically posted to the main alert feed, increasing visibility.
- **QR Code Generation:** Each offer comes with a unique, scannable QR code generated using `qrcode.react`.

## Technical Deep Dive

This project is built on a serverless architecture, leveraging the full power of the Firebase ecosystem for a scalable and maintainable solution.

### System Components

- **Frontend:** A modern, responsive UI built with **React 19 (using Vite)** and **TypeScript**.
- **Backend:** All backend operations are handled by **Firebase Cloud Functions (v2)**, written in **TypeScript**.
- **Database:** **Cloud Firestore** is used as the primary NoSQL database, with collections for `users`, `alerts`, and `offers`.
- **Authentication:** **Firebase Authentication** provides secure user sign-up, login, and session management.
- **File Storage:** **Firebase Storage** is used to store user-uploaded images for business verification and alerts.

### Core Backend Logic (Cloud Functions)

The business logic is encapsulated in several key Cloud Functions located in `functions/src/index.ts`:

- **`createUserProfile` (onCall):** Triggered on new user sign-up. It initializes user profiles in Firestore, setting default values like referral codes, wallet balances, and tier levels for Neighbours.
- **`onBusinessSubscriptionChange` (onDocumentUpdated):** This function monitors the `users` collection. When a business user's subscription status changes, it automatically recalculates the referring Neighbour's active referral count and updates their `currentTierLevel` in real-time.
- **`awardPointOnAlertCreate` (onDocumentCreated):** Triggered when a new document is created in the `alerts` collection. It verifies the posting user's eligibility and rewards them with points or cash based on their current tier level.
- **`redeemOffer` (onCall):** Handles the offer redemption process. It uses a Firestore Transaction to ensure atomic updates—deducting points from the user and marking the offer as redeemed.
- **`aggregateFeedback` (onDocumentCreated):** Aggregates user feedback on alerts. If an alert receives more than five "False" votes, this function automatically suspends the user who posted it.

## Technologies Used

- **Frontend:** React 19, Vite, TypeScript
- **Backend & DB:** Firebase Authentication, Firestore, Firebase Storage, Firebase Cloud Functions (v2)
- **QR Code:** `html5-qrcode` (Scanning), `qrcode.react` (Generation)

## Getting Started: A Step-by-Step Guide

This guide will walk you through setting up the LocalAlert project on your local machine.

### 1. Prerequisites

Make sure you have the following software installed:
- **Node.js:** v18 or newer.
- **npm:** Should be included with Node.js.
- **Firebase CLI:** Install it globally by running `npm install -g firebase-tools`.
- **Firebase Project:** You'll need an active Firebase project with Authentication, Firestore, Storage, and Cloud Functions enabled.

### 2. Installation and Setup

1.  **Login to Firebase:**
    Open your terminal and log in to your Firebase account.
    ```bash
    firebase login
    ```

2.  **Clone the Repository:**
    Get a copy of the project on your local machine.
    ```bash
    git clone https://github.com/your-username/localalert-app.git
    cd localalert-app
    ```

3.  **Link to Your Firebase Project:**
    Replace `your-project-id` with your actual Firebase project ID.
    ```bash
    firebase use your-project-id
    ```

4.  **Install Dependencies:**
    This project has two separate `package.json` files—one for the frontend and one for the backend. You need to install dependencies for both.

    *   **Frontend (React App):**
        In the root directory (`localalert-app`), run:
        ```bash
        npm install
        ```
    *   **Backend (Cloud Functions):**
        Navigate to the `functions` directory and install its dependencies:
        ```bash
        cd functions
        npm install
        cd ..
        ```

5.  **Configure Firebase:**
    In the root directory, create a new file named `firebaseConfig.ts`. Copy your web app's Firebase configuration object from your Firebase project settings and paste it into this file.

    *Example `firebaseConfig.ts`:*
    ```typescript
    import { initializeApp } from "firebase/app";
    import { getAuth } from "firebase/auth";
    import { getFirestore } from "firebase/firestore";
    import { getStorage } from "firebase/storage";
    import { getFunctions } from "firebase/functions";

    // Replace this with the actual config from your Firebase project
    const firebaseConfig = {
      apiKey: "AIzaSyxxxxxxxxxxxxxxxxxxxxx",
      authDomain: "your-project-id.firebaseapp.com",
      projectId: "your-project-id",
      storageBucket: "your-project-id.appspot.com",
      messagingSenderId: "123456789012",
      appId: "1:123456789012:web:xxxxxxxxxxxxxxxxxxxxxx"
    };

    // Initialize Firebase services
    const app = initializeApp(firebaseConfig);
    const auth = getAuth(app);
    const db = getFirestore(app);
    const storage = getStorage(app);
    const functions = getFunctions(app);

    export { app, auth, db, storage, functions };
    ```

### 3. Running the Project Locally

We recommend using the **Firebase Emulator Suite** to run the entire application (frontend and backend) locally. This requires two separate terminal windows.

**Terminal 1: Start the Firebase Emulators**
This will start local emulators for Authentication, Firestore, and Cloud Functions.
```bash
firebase emulators:start
```

**Terminal 2: Start the Vite Development Server**
This will run the React frontend and connect it to the local emulators.
```bash
npm run dev
```

Once both are running, your application will be available at **http://localhost:5173**.

## Deployment to Production

When you're ready to go live, follow these steps to deploy the application to Firebase.

1.  **Build the React Application:**
    This command compiles the TypeScript and React code into optimized static files for production. The output will be saved in the `dist` directory.
    ```bash
    npm run build
    ```

2.  **Deploy to Firebase:**
    This command deploys everything to Firebase based on your `firebase.json` configuration. It will:
    - Upload the contents of the `dist` folder to **Firebase Hosting**.
    - Deploy your backend code to **Cloud Functions**.
    ```bash
    firebase deploy
    ```

After the deployment is complete, your application will be live at your Firebase project's URL.
