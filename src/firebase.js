
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBzjcLcs5bk4J8UIZxP-y2YYB4-z9YgKsI",
  authDomain: "sevasetu-163c3.firebaseapp.com",
  projectId: "sevasetu-163c3",
  storageBucket: "sevasetu-163c3.firebasestorage.app",
  messagingSenderId: "923728045929",
  appId: "1:923728045929:web:fe798ebc28ff1bf1d8bff8",
  measurementId: "G-5K396JG84C"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
