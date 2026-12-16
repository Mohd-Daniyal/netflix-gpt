// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyArKDsEVHHC7_S0FzoF8fpXsGzUGl1jSrQ",
  authDomain: "netflixgpt-532e4.firebaseapp.com",
  projectId: "netflixgpt-532e4",
  storageBucket: "netflixgpt-532e4.firebasestorage.app",
  messagingSenderId: "388882610411",
  appId: "1:388882610411:web:46f576cc3abf72f36326ae",
  measurementId: "G-2GLYV1YWB6",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
