import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js';
import { getAuth, GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut }
    from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js';
import { getFirestore, collection, doc, onSnapshot, setDoc, deleteDoc }
    from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js';

// Tyhle údaje smí být veřejné, data chrání pravidla ve Firestore.
const app = initializeApp({
    apiKey: 'AIzaSyBeKRwYae6KMssJr65Iw9uwkP0DB9ZxkI8',
    authDomain: 'cukrovi-57fb9.firebaseapp.com',
    projectId: 'cukrovi-57fb9',
    storageBucket: 'cukrovi-57fb9.firebasestorage.app',
    messagingSenderId: '648877311255',
    appId: '1:648877311255:web:c7610a7d0e7afaa3f7e352',
});
const auth = getAuth(app);
const db = getFirestore(app);
const $ = id => document.getElementById(id);

const store = {
    put: (kind, item) => setDoc(doc(db, kind, item.id), item),
    remove: (kind, id) => deleteDoc(doc(db, kind, id)),
};

let unsubscribe = [];

const SIGN_IN_LABELS = [
    'Odevzdat Googlu své výpovědi o vanilkových rohlíčcích',
    'Souhlasit se sledováním a sdílet recepty s režimem',
    'Předat Googlu tajné recepty své babičky',
    'Dobrovolně se nechat špehovat',
    'Odeslat CIA seznam vánočního cukroví',
    'Potvrdit, že Google smí znát poměr mouky a másla',
    'Prodat svou digitální duši výměnou za recept na linecké',
    'Nahlásit své cukroví globálním elitám',
    'Sdílet recepty s Novým světovým řádem',
    'Přihlásit se a prozradit, kdo letos peče pracny',
];

function showLogin(message) {
    $('signIn').textContent = SIGN_IN_LABELS[Math.floor(Math.random() * SIGN_IN_LABELS.length)];
    $('app').hidden = true;
    $('login').hidden = false;
    $('loginStatus').textContent = message;
}

onAuthStateChanged(auth, user => {
    unsubscribe.forEach(stop => stop());
    unsubscribe = [];
    window.cukrovi.clear();
    $('signIn').hidden = !!user;
    if (!user) { showLogin('Pro zobrazení receptů se přihlas.'); return; }

    showLogin('Načítám recepty…');
    window.cukrovi.connect(store);
    const waiting = new Set(['recipes', 'pantry']);
    unsubscribe = [...waiting].map(kind => onSnapshot(collection(db, kind), snapshot => {
        window.cukrovi.setData(kind, snapshot.docs.map(d => d.data()));
        waiting.delete(kind);
        if (!waiting.size) {
            $('login').hidden = true;
            $('app').hidden = false;
            $('user').textContent = `Přihlášen účet ${user.email}.`;
        }
    }, error => {
        console.error(error);
        showLogin(error.code === 'permission-denied'
            ? `Účet ${user.email} nemá k receptům přístup.`
            : 'Databázi se nepodařilo načíst. Zkus stránku obnovit.');
        // tlačítko umožní přihlásit se jiným účtem
        $('signIn').hidden = false;
    }));
});

$('signIn').addEventListener('click', async () => {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    try { await signInWithPopup(auth, provider); }
    catch (e) { console.error(e); $('loginStatus').textContent = `Přihlášení se nepovedlo (${e.code}).`; }
});

$('signOut').addEventListener('click', () => signOut(auth));