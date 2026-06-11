import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';


const firebaseConfig = {
  apiKey: "REMOVIDO",
  authDomain: "REMOVIDO",
  projectId: "REMOVIDO",
  storageBucket: "REMOVIDO",
  messagingSenderId: "REMOVIDO",
  appId: "REMOVIDO"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);