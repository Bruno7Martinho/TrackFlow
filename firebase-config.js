// firebase-config.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-app.js";
import { 
    getFirestore, 
    collection, 
    addDoc, 
    getDocs, 
    query, 
    where, 
    serverTimestamp 
} from "https://www.gstatic.com/firebasejs/12.7.0/firebase-firestore.js";
import { 
    getAuth, 
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    updateProfile
} from "https://www.gstatic.com/firebasejs/12.7.0/firebase-auth.js";

// Configuração
const firebaseConfig = {
    apiKey: "AIzaSyCaFHUjJVcYZwWq7DjYACx46gPVTrKzmYE",
    authDomain: "entregas-47706.firebaseapp.com",
    projectId: "entregas-47706",
    storageBucket: "entregas-47706.firebasestorage.app",
    messagingSenderId: "548147987306",
    appId: "1:548147987306:web:f04be873ee62418df15b13"
};

// Inicializar Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

// Estado global
let currentUser = null;

// Observador de autenticação
onAuthStateChanged(auth, (user) => {
    currentUser = user;
    console.log("Estado de autenticação alterado:", user ? user.email : "null");
    
    // Salva no localStorage para persistência
    if (user) {
        localStorage.setItem('firebase_user', JSON.stringify({
            uid: user.uid,
            email: user.email,
            name: user.displayName || user.email.split('@')[0]
        }));
    } else {
        localStorage.removeItem('firebase_user');
    }
});

// Funções de autenticação
async function login(email, password) {
    try {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        console.log("Login bem-sucedido para:", email);
        return { success: true, user: userCredential.user };
    } catch (error) {
        console.error("Erro no login:", error.message);
        return { success: false, error: error.message };
    }
}

async function register(email, password, name) {
    try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        
        if (name) {
            await updateProfile(userCredential.user, {
                displayName: name
            });
        }
        
        console.log("Registro bem-sucedido para:", email);
        return { success: true, user: userCredential.user };
    } catch (error) {
        console.error("Erro no registro:", error.message);
        return { success: false, error: error.message };
    }
}

async function logout() {
    try {
        await signOut(auth);
        localStorage.removeItem('firebase_user');
        return { success: true };
    } catch (error) {
        console.error("Erro no logout:", error);
        return { success: false, error: error.message };
    }
}

// Funções auxiliares
function getCurrentUser() {
    return currentUser || JSON.parse(localStorage.getItem('firebase_user'));
}

function isAuthenticated() {
    const user = getCurrentUser();
    return user !== null && user !== undefined;
}

function getUserInfo() {
    const user = getCurrentUser();
    if (!user) return null;
    
    return {
        uid: user.uid,
        email: user.email,
        name: user.displayName || user.name || user.email.split('@')[0]
    };
}

// Exportar
export { 
    db, 
    auth, 
    collection, 
    addDoc, 
    getDocs, 
    query, 
    where, 
    serverTimestamp,
    login,
    register,
    logout,
    getCurrentUser,
    isAuthenticated,
    getUserInfo
};