# LocalAlert

LocalAlert is a modern, real-time web application designed to connect local communities. It allows neighbors to post and receive timely alerts about nearby incidents, while also empowering local businesses to create and share special offers with residents.

## Features

*   **Real-Time Alert Feed:** View a live feed of alerts posted by users in your area.
*   **User Authentication:** Secure sign-up and login functionality for users.
*   **Create Alerts:** authenticated users can easily post new alerts to the feed.
*   **Business Verification:** A process for local businesses to get their accounts verified.
*   **Offer Creation & Management:** Verified businesses can create, view, and manage their promotional offers.
*   **QR Code Integration:** Users can scan QR codes to redeem offers from local businesses.

## Technologies Used

This project is built with a modern web stack, ensuring a fast and reliable user experience.

*   **Frontend:**
    *   [React](https://reactjs.org/) - A JavaScript library for building user interfaces.
    *   [TypeScript](https://www.typescriptlang.org/) - A typed superset of JavaScript that compiles to plain JavaScript.
    *   [Vite](https://vitejs.dev/) - A next-generation frontend tooling that provides a faster and leaner development experience.
*   **Backend & Database:**
    *   [Firebase](https://firebase.google.com/) - A platform by Google for creating mobile and web applications.
        *   **Firestore:** A NoSQL cloud database for storing and syncing data.
        *   **Authentication:** For handling user sign-up and login.
        *   **Cloud Functions:** For running backend code without managing servers.
*   **QR Code Functionality:**
    *   `html5-qrcode` - A library for integrating QR code scanning.
    *   `qrcode.react` - A React component for generating QR codes.

## Getting Started

Follow these instructions to get a local copy of the project up and running for development purposes.

### Prerequisites

*   Node.js and npm (or a compatible package manager)
*   A Firebase project set up with Firestore and Authentication enabled.

### Installation

1.  **Clone the repository:**
    ```sh
    git clone https://github.com/your-username/localalert.git
    cd localalert
    ```

2.  **Install NPM packages:**
    ```sh
    npm install
    ```

3.  **Set up Firebase Configuration:**
    *   Create a file named `firebaseConfig.ts` in the root of the project.
    *   Add your Firebase project's configuration details to this file. It should look like this:

    ```typescript
    // Import the functions you need from the SDKs you need
    import { initializeApp } from "firebase/app";
    import { getAuth } from "firebase/auth";
    import { getFirestore } from "firebase/firestore";

    // Your web app's Firebase configuration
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

    export { app, auth, db };

    ```

### Running the Development Server

Once the dependencies are installed and the Firebase configuration is set up, you can start the Vite development server:

```sh
npm run dev
```

The application will be available at `http://localhost:5173`.
