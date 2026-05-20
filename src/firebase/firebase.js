import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAID-3jjYJFqwKuJpTXayP_q5g9TJnqu1g",
  authDomain: "agodaactivity.firebaseapp.com",
  projectId: "agodaactivity",
  storageBucket: "agodaactivity.firebasestorage.app",
  messagingSenderId: "951903608441",
  appId: "1:951903608441:web:360b90017f2144ddea3ea8",
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);