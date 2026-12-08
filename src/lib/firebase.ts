import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  projectId: "seraphic-valve-2tvkm",
  appId: "1:919485649225:web:d2e13ec1a6f04927c44a98",
  apiKey: "AIzaSyCKxWiekMgjHEG8Smfaoj2yNZq9c-r93ys",
  authDomain: "seraphic-valve-2tvkm.firebaseapp.com",
  storageBucket: "seraphic-valve-2tvkm.firebasestorage.app",
  messagingSenderId: "919485649225",
  measurementId: ""
};

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
