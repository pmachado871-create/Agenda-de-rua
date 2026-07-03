import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// 1. Vá em https://console.firebase.google.com
// 2. Use o MESMO projeto Firebase do crm-marins-26 (ou crie um novo, se preferir isolar)
// 3. Em "Configurações do projeto" > "Geral" > "Seus apps" > Web app, copie o objeto
//    firebaseConfig e cole substituindo os valores abaixo.
// 4. Ative o Firestore em "Compilação" > "Firestore Database" (modo produção)
const firebaseConfig = {
  apiKey: "AIzaSyCo6y3I_M_kM-LoSmcdJw7LJBEfFvL6Tgc",
  authDomain: "agenda-de-caminhada-marins-26.firebaseapp.com",
  projectId: "agenda-de-caminhada-marins-26",
  storageBucket: "agenda-de-caminhada-marins-26.firebasestorage.app",
  messagingSenderId: "284037404057",
  appId: "1:284037404057:web:a88cbb2c832a387012af08",
};

// Evita inicializar o app duas vezes durante o hot-reload do Vite
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

export const db = getFirestore(app);
