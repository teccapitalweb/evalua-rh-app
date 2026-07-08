/* =====================================================================
   firebase-config.js — Evalua RH (SaaS multi-empresa)
   ---------------------------------------------------------------------
   Proyecto Firebase compartido por el panel (RH) y el examen (candidato).
   El panel resuelve la empresa según el USUARIO logueado.
   El examen resuelve la empresa según el parámetro ?empresa=... de la URL.
   Si la config queda en "TODO", corre en MODO DEMO (localStorage).
   ===================================================================== */
var firebaseConfig = {
  apiKey: "AIzaSyDvrZxBIKrq-ALBenlURbNPP3bA2JP2qxo",
  authDomain: "evalua-rh.firebaseapp.com",
  projectId: "evalua-rh",
  storageBucket: "evalua-rh.firebasestorage.app",
  messagingSenderId: "1042944887587",
  appId: "1:1042944887587:web:bd677694f4443f78305a96",
};

/* Permite override local (útil para pruebas), sin romper la config de arriba. */
try {
  var _fbSaved = JSON.parse(localStorage.getItem("examenrh_fbconfig") || "null");
  if (_fbSaved && _fbSaved.apiKey && _fbSaved.apiKey !== "TODO") firebaseConfig = _fbSaved;
} catch (e) {}

/* ---------------------------------------------------------------------
   EMPRESA_ID — el "tenant" o espacio de datos de la empresa.
   Ya NO es fijo. Se resuelve así, por orden de prioridad:
     1) ?empresa=XXX en la URL   → lo usa el EXAMEN (candidato sin login)
     2) el usuario logueado       → lo resuelve el PANEL tras el login (Fase 4)
     3) "default"                 → modo demo / respaldo
   window.EMPRESA_ID arranca con (1) o "default"; el panel lo actualiza
   a (2) llamando window.setEmpresaId(id) después de autenticar.
   --------------------------------------------------------------------- */
function _empresaDesdeURL() {
  try {
    var p = new URLSearchParams(window.location.search).get("empresa");
    return (p && /^[a-z0-9-]{3,40}$/i.test(p)) ? p : null;
  } catch (e) { return null; }
}
var EMPRESA_ID = _empresaDesdeURL() || "default";

/* (Opcional) Endpoint de IA para el resumen ejecutivo. Vacío = generador por reglas. */
const AI_ENDPOINT = "";

(function () {
  var on = false, db = null, auth = null;
  var real = firebaseConfig.apiKey && firebaseConfig.apiKey !== "TODO";
  if (real && typeof firebase !== "undefined") {
    try {
      firebase.initializeApp(firebaseConfig);
      db = firebase.firestore();
      auth = firebase.auth();
      on = true;
    } catch (e) { console.warn("Firebase no inició; modo demo:", e && e.message); }
  }
  if (typeof window !== "undefined") {
    window.db = db; window.auth = auth; window.FIREBASE_ON = on;
    window.EMPRESA_ID = EMPRESA_ID; window.AI_ENDPOINT = AI_ENDPOINT;
    /* El panel llama esto tras el login para fijar la empresa del usuario. */
    window.setEmpresaId = function (id) {
      if (id && /^[a-z0-9-]{3,40}$/i.test(id)) { window.EMPRESA_ID = id; EMPRESA_ID = id; }
    };
  }
})();
