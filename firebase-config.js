import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

// Aapka Global Project Configuration Data
const firebaseConfig = {
  apiKey: "AIzaSyA2dE4_lVAt5T0KVgws7jC7oxTxqyd29YE",
  authDomain: "vibemart-27c11.firebaseapp.com",
  projectId: "vibemart-27c11",
  storageBucket: "vibemart-27c11.firebasestorage.app",
  messagingSenderId: "699839908831",
  appId: "1:699839908831:web:f9f731ab90ba5184ab926a",
  measurementId: "G-LBCZW9QP6M"
};

// Initialization Sequence
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
