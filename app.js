// 1) Sustituye estos valores por la configuración de TU proyecto Firebase.
const firebaseConfig = {
  apiKey: "AIzaSyBMrZ743q4k6DmNbwsAlg80nyNiK7RAI3M",
  authDomain: "chismografo-sec-7-05-08.firebaseapp.com",
  projectId: "chismografo-sec-7-05-08",
  storageBucket: "chismografo-sec-7-05-08.firebasestorage.app",
  messagingSenderId: "846345451526",
  appId: "1:846345451526:web:12bbd9566796ae0914ab87",
  measurementId: "G-4KL7RLWMTX"
};

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import {
  getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword,
  onAuthStateChanged, signOut
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";
import {
  getFirestore, doc, getDoc, setDoc, collection, getDocs,
  query, orderBy, serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const questions = [
  ["Sobre mí","¿Cuál es tu nombre completo?"],
  ["Sobre mí","¿Cómo te dicen tus amigos?"],
  ["Sobre mí","¿Cuándo es tu cumpleaños?"],
  ["Sobre mí","¿Cómo describirías tu personalidad?"],
  ["Mis gustos","¿Cuál es tu color favorito?"],
  ["Mis gustos","¿Cuál es tu comida favorita?"],
  ["Mis gustos","¿Qué canción no te cansas de escuchar?"],
  ["Mis gustos","¿Cuál es tu película o serie favorita?"],
  ["Mis gustos","¿Qué haces en tu tiempo libre?"],
  ["Mis gustos","Gusto culposo en musica, películas o series."],
  ["Salud","¿Cuáles son tus achaques?"],
  ["Salud","¿Que operaciones has tenido?"],
  ["Amor y relaciones","¿Qué es lo primero que notas en alguien?"],
  ["Amor y relaciones","¿Crees en el amor a primera vista?"],
  ["Amor y relaciones","¿Cuál sería tu cita ideal?"],
  ["Confesiones","¿Cuál es tu mayor miedo?"],
  ["Confesiones","¿Qué cosa te da mucha vergüenza?"],
  ["Confesiones","¿Cuál es una travesura que recuerdas?"],
  ["Confesiones","¿Qué sueño te gustaría cumplir?"],
  ["La última","¿Qué le dirias a tu yo de la Secundaria?"],
];

const $ = (id) => document.getElementById(id);
let currentUser = null;
let currentProfileName = "";
let myResponses = {};

function showMessage(id, text, isError = false) {
  const el = $(id);
  el.textContent = text;
  el.style.color = isError ? "#b43d62" : "#b94f8c";
}
function setTab(tab) {
  document.querySelectorAll(".tab").forEach(b => b.classList.toggle("active", b.dataset.tab === tab));
  $("loginForm").classList.toggle("hidden", tab !== "login");
  $("registerForm").classList.toggle("hidden", tab !== "register");
  showMessage("authMessage", "");
}
document.querySelectorAll(".tab").forEach(b => b.addEventListener("click", () => setTab(b.dataset.tab)));

$("registerForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  showMessage("authMessage", "Creando tu cuenta...");
  const name = $("registerName").value.trim();
  const email = $("registerEmail").value.trim();
  const password = $("registerPassword").value;
  if (!name) return showMessage("authMessage", "Escribe tu nombre o apodo.", true);
  try {
    const credential = await createUserWithEmailAndPassword(auth, email, password);
    await setDoc(doc(db, "profiles", credential.user.uid), {
      displayName: name, createdAt: serverTimestamp()
    });
    showMessage("authMessage", "¡Cuenta creada! Bienvenido/a.");
  } catch (err) {
    showMessage("authMessage", friendlyError(err), true);
  }
});

$("loginForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  showMessage("authMessage", "Iniciando sesión...");
  try {
    await signInWithEmailAndPassword(auth, $("loginEmail").value.trim(), $("loginPassword").value);
  } catch (err) {
    showMessage("authMessage", friendlyError(err), true);
  }
});

$("logoutBtn").addEventListener("click", () => signOut(auth));

function friendlyError(err) {
  const map = {
    "auth/email-already-in-use": "Ese correo ya tiene una cuenta. Intenta iniciar sesión.",
    "auth/invalid-email": "El correo no parece válido.",
    "auth/weak-password": "La contraseña debe tener al menos 6 caracteres.",
    "auth/invalid-credential": "Correo o contraseña incorrectos.",
    "auth/network-request-failed": "Revisa tu conexión a internet."
  };
  return map[err.code] || `Ocurrió un problema: ${err.message}`;
}

function renderQuestions() {
  $("questionsList").innerHTML = questions.map(([category, question], i) => `
    <div class="question-card">
      <div class="eyebrow">${escapeHtml(category)}</div>
      <label for="answer-${i}"><span class="question-number">${i + 1}</span>${escapeHtml(question)}</label>
      <textarea id="answer-${i}" maxlength="1000" placeholder="Escribe tu respuesta..."></textarea>
    </div>`).join("");
  questions.forEach((_, i) => {
    $(`answer-${i}`).value = myResponses[String(i)] || "";
  });
}

$("answersForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!currentUser) return;
  const responses = {};
  questions.forEach((_, i) => responses[String(i)] = $(`answer-${i}`).value.trim());
  showMessage("saveMessage", "Guardando...");
  try {
    // El ID del documento es el UID autenticado: solo el dueño puede escribirlo (ver reglas).
    await setDoc(doc(db, "answers", currentUser.uid), {
      uid: currentUser.uid, responses, updatedAt: serverTimestamp()
    });
    myResponses = responses;
    showMessage("saveMessage", "¡Tus respuestas quedaron guardadas! ♡");
  } catch (err) {
    showMessage("saveMessage", friendlyError(err), true);
  }
});

onAuthStateChanged(auth, async (user) => {
  currentUser = user;
  $("authView").classList.toggle("hidden", !!user);
  $("appView").classList.toggle("hidden", !user);
  $("accountArea").classList.toggle("hidden", !user);
  if (!user) return;
  try {
    const profileSnap = await getDoc(doc(db, "profiles", user.uid));
    currentProfileName = profileSnap.exists() ? profileSnap.data().displayName : "Amix";
    $("helloUser").textContent = currentProfileName;
    $("welcomeName").textContent = currentProfileName;
    const answerSnap = await getDoc(doc(db, "answers", user.uid));
    myResponses = answerSnap.exists() ? (answerSnap.data().responses || {}) : {};
    renderQuestions();
    await loadPeople();
  } catch (err) {
    console.error(err);
    alert("No se pudo cargar tu información. Revisa la configuración y las reglas de Firebase.");
  }
});

document.querySelectorAll(".main-tab").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".main-tab").forEach(b => b.classList.toggle("active", b === btn));
    document.querySelectorAll(".content-view").forEach(v => v.classList.add("hidden"));
    $(btn.dataset.view).classList.remove("hidden");
    if (btn.dataset.view === "directory") {
      $("peopleList").classList.remove("hidden");
      $("profileView").classList.add("hidden");
      loadPeople();
    }
  });
});

async function loadPeople() {
  const area = $("peopleList");
  area.innerHTML = '<div class="empty-state">Buscando a la banda...</div>';
  try {
    const snapshot = await getDocs(query(collection(db, "profiles"), orderBy("displayName")));
    const people = snapshot.docs.map(d => ({ uid: d.id, ...d.data() }));
    if (!people.length) {
      area.innerHTML = '<div class="empty-state">Todavía no hay participantes. ¡Invita a tus amigos!</div>';
      return;
    }
    area.innerHTML = people.map(person => `
      <button class="person-card" data-uid="${escapeAttr(person.uid)}">
        <span class="avatar">${escapeHtml((person.displayName || "?").slice(0,1).toUpperCase())}</span>
        <span class="person-name">${escapeHtml(person.displayName || "Participante")}</span>
        <div class="person-sub">Ver su chismógrafo →</div>
      </button>`).join("");
    area.querySelectorAll("[data-uid]").forEach(btn => btn.addEventListener("click", () => openProfile(btn.dataset.uid, people)));
  } catch (err) {
    area.innerHTML = '<div class="empty-state">No se pudo cargar el directorio. Revisa las reglas de Firestore.</div>';
  }
}

async function openProfile(uid, people) {
  const person = people.find(p => p.uid === uid);
  $("peopleList").classList.add("hidden");
  $("profileView").classList.remove("hidden");
  $("profileContent").innerHTML = '<div class="empty-state">Abriendo chismógrafo...</div>';
  try {
    const snap = await getDoc(doc(db, "answers", uid));
    const responses = snap.exists() ? (snap.data().responses || {}) : {};
    const answerHtml = questions.map(([category, question], i) => `
      <div class="profile-answer">
        <strong>${i+1}. ${escapeHtml(question)}</strong>
        <p>${escapeHtml(responses[String(i)] || "Todavía no responde esta pregunta.")}</p>
      </div>`).join("");
    $("profileContent").innerHTML = `
      <div class="profile-title"><p class="eyebrow">${escapeHtml(person.displayName || "PARTICIPANTE")}</p>
        <h2>El chismógrafo de ${escapeHtml(person.displayName || "esta persona")} ♡</h2></div>
      ${answerHtml}`;
  } catch (err) {
    $("profileContent").innerHTML = '<div class="empty-state">No se pudieron consultar sus respuestas.</div>';
  }
}
$("backToPeople").addEventListener("click", () => {
  $("profileView").classList.add("hidden");
  $("peopleList").classList.remove("hidden");
});

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
}
function escapeAttr(value) { return escapeHtml(value); }
