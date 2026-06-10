import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

// Estas credenciais serão substituídas pelas chaves reais do seu projeto Firebase
const firebaseConfig = {
  apiKey: "REMOVIDO",
  authDomain: "REMOVIDO",
  projectId: "REMOVIDO",
  storageBucket: "REMOVIDO",
  messagingSenderId: "REMOVIDO",
  appId: "REMOVIDO"
};

// Inicializar o Firebase
const app = initializeApp(firebaseConfig);

// Inicializar e exportar o Firestore (Banco de Dados) para usarmos nos componentes
export const db = getFirestore(app);