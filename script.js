/* ============================================================
   RÉFÉRENCES
============================================================ */
const intro = document.getElementById("intro");
const muteBtn = document.getElementById("muteBtn");
const bgMusic = document.getElementById("bgMusic");
const startMusicBtn = document.getElementById("startMusicBtn");

const welcome = document.getElementById("welcome");
const recipientScreen = document.getElementById("recipientScreen");
const greeting = document.getElementById("greeting");

const startBtn = document.getElementById("startBtn");
const backToWelcome = document.getElementById("backToWelcome");
const recipientForm = document.getElementById("recipientForm");

const typePerson = document.getElementById("typePerson");
const typeGroup = document.getElementById("typeGroup");
const personFields = document.getElementById("personFields");
const groupFields = document.getElementById("groupFields");

const destPrenom = document.getElementById("destPrenom");
const destNom = document.getElementById("destNom");
const destGroupe = document.getElementById("destGroupe");
const errDestPrenom = document.getElementById("errDestPrenom");
const errDestNom = document.getElementById("errDestNom");
const errDestGroupe = document.getElementById("errDestGroupe");
const useCustomMessage = document.getElementById("useCustomMessage");
const customMessageFields = document.getElementById("customMessageFields");
const customMessageInput = document.getElementById("customMessage");
const errCustomMessage = document.getElementById("errCustomMessage");
const signatureText = document.getElementById("signatureText");

const recipientName = document.getElementById("recipientName");
const yearDisplay = document.getElementById("yearDisplay");
const messageText = document.getElementById("messageText");

const shareVoeux = document.getElementById("shareVoeux");
const copyLink = document.getElementById("copyLink");
const restart = document.getElementById("restart");

/* ============================================================
   BOUCLE MUSIQUE (garde-fou)
   Force la musique à redémarrer à la fin, même si l'attribut
   loop est ignoré par le navigateur.
============================================================ */
bgMusic.addEventListener("ended", () => {
  bgMusic.currentTime = 0;
  if (!musicMuted) {
    bgMusic.play().catch(() => {});
  }
});



let recipient = { type: "person", firstName: "", lastName: "", group: "" };
let musicMuted = false;

/* ============================================================
   INTRO (12 s, sans bouton passer)
============================================================ */
const introCanvas = document.getElementById("introCanvas");
const ictx = introCanvas.getContext("2d");
let introParticles = [];
let introRunning = true;
let introFireworkInterval;

// 🔊 Audio pour les feux d'artifice de l'intro
let introAudioCtx = null;

function getIntroAudioCtx() {
  if (!introAudioCtx) {
    introAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  return introAudioCtx;
}

// Son "boom" de feu d'artifice
function playBoom() {
  if (musicMuted) return;
  try {
    const ctx = getIntroAudioCtx();
    const bufferSize = Math.floor(ctx.sampleRate * 0.4);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 3);
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const gain = ctx.createGain();
    gain.gain.value = 0.25;
    source.connect(gain);
    gain.connect(ctx.destination);
    source.start();
  } catch (e) {}
}

function resizeIntro() {
  introCanvas.width = window.innerWidth;
  introCanvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeIntro);
resizeIntro();

function createFirework() {
  const x = Math.random() * introCanvas.width;
  const y = Math.random() * introCanvas.height * 0.6 + 50;
  const color = ["#ffd700", "#ff4d6d", "#ffffff", "#50fa7b", "#00d4ff", "#ff9a3c"][Math.floor(Math.random() * 6)];
  const nb = 50 + Math.floor(Math.random() * 30);
  for (let i = 0; i < nb; i++) {
    const angle = (Math.PI * 2 * i) / nb;
    const speed = Math.random() * 4 + 1.5;
    introParticles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 1,
      color,
      size: Math.random() * 2 + 1
    });
  }
  // 🔊 Joue le son du feu d'artifice
  playBoom();
}

function animateIntro() {
  if (!introRunning) return;
  ictx.fillStyle = "rgba(5, 6, 26, 0.15)";
  ictx.fillRect(0, 0, introCanvas.width, introCanvas.height);

  introParticles.forEach((p, i) => {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.04;
    p.vx *= 0.99;
    p.vy *= 0.99;
    p.life -= 0.012;
    if (p.life <= 0) { introParticles.splice(i, 1); return; }
    ictx.beginPath();
    ictx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ictx.fillStyle = p.color;
    ictx.globalAlpha = p.life;
    ictx.fill();
    ictx.globalAlpha = 1;
  });
  requestAnimationFrame(animateIntro);
}

// Débloque l'audio au premier clic (obligatoire sur mobile)
document.addEventListener("click", () => {
  if (introRunning) {
    try { getIntroAudioCtx(); } catch (e) {}
  }
}, { once: true });

introFireworkInterval = setInterval(createFirework, 700);
createFirework();
animateIntro();

// Fin de l'intro → coupe le son de l'intro, puis lance la musique de fond
function endIntro() {
  if (!introRunning) return;
  introRunning = false;
  clearInterval(introFireworkInterval);
  intro.classList.add("hidden");
  introParticles = [];

  // 🔇 Coupe le son des feux d'artifice de l'intro
  if (introAudioCtx) {
    try { introAudioCtx.close(); } catch (e) {}
    introAudioCtx = null;
  }

  // 🎵 Ne démarre la musique que si elle n'est pas déjà en lecture
  if (!musicMuted && bgMusic.paused) {
    bgMusic.volume = 0.35;
    const playPromise = bgMusic.play();
    if (playPromise) playPromise.catch(() => {});
  }
}

// ▶️ Bouton "Activer la musique" pendant l'intro
startMusicBtn.addEventListener("click", () => {
  // Débloque l'AudioContext (utile pour les feux d'artifice)
  try { getIntroAudioCtx(); } catch (e) {}

  // Démarre la musique
  musicMuted = false;
  muteBtn.textContent = "🔊";
  bgMusic.volume = 0.35;
  const playPromise = bgMusic.play();
  if (playPromise) playPromise.catch(() => {});

  // Cache le bouton après clic
  startMusicBtn.classList.add("hidden");
});

// Fin automatique après 12 s
setTimeout(endIntro, 12000);

/* ============================================================
   NAVIGATION ENTRE ÉCRANS
============================================================ */
function showScreen(screenToShow) {
  [welcome, recipientScreen, greeting].forEach(s => {
    if (s !== screenToShow) {
      s.classList.add("fade-out");
      setTimeout(() => {
        s.classList.add("hidden");
        s.classList.remove("fade-out");
      }, 400);
    }
  });
  setTimeout(() => {
    screenToShow.classList.remove("hidden");
    screenToShow.classList.add("fade-in");
    setTimeout(() => screenToShow.classList.remove("fade-in"), 700);
  }, 450);
}

startBtn.addEventListener("click", () => showScreen(recipientScreen));
backToWelcome.addEventListener("click", () => showScreen(welcome));

/* ============================================================
   TOGGLE PERSONNE / GROUPE
============================================================ */
typePerson.addEventListener("click", () => {
  typePerson.classList.add("active");
  typeGroup.classList.remove("active");
  personFields.classList.remove("hidden");
  groupFields.classList.add("hidden");
});
typeGroup.addEventListener("click", () => {
  typeGroup.classList.add("active");
  typePerson.classList.remove("active");
  groupFields.classList.remove("hidden");
  personFields.classList.add("hidden");
});

useCustomMessage.addEventListener("change", () => {
  customMessageFields.classList.toggle("hidden", !useCustomMessage.checked);
  if (useCustomMessage.checked) customMessageInput.focus();
  errCustomMessage.textContent = "";
  customMessageInput.classList.remove("invalid");
});

customMessageInput.addEventListener("input", () => {
  customMessageInput.classList.remove("invalid");
  errCustomMessage.textContent = "";
});

/* ============================================================
   VALIDATION
============================================================ */
function showError(input, errorEl, message) {
  input.classList.add("invalid");
  errorEl.textContent = message;
}
function clearError(input, errorEl) {
  input.classList.remove("invalid");
  errorEl.textContent = "";
}

[destPrenom, destNom, destGroupe].forEach((input) => {
  input.addEventListener("input", () => {
    input.classList.remove("invalid");
    const err = input === destPrenom ? errDestPrenom
             : input === destNom ? errDestNom
             : errDestGroupe;
    err.textContent = "";
  });
});

/* ============================================================
   SOUMISSION FORMULAIRE DESTINATAIRE
============================================================ */
recipientForm.addEventListener("submit", (e) => {
  e.preventDefault();
  let valid = true;

  if (typePerson.classList.contains("active")) {
    const prenom = destPrenom.value.trim();
    const nom = destNom.value.trim();
    if (!prenom) { showError(destPrenom, errDestPrenom, "Prénom requis"); valid = false; }
    if (!nom) { showError(destNom, errDestNom, "Nom requis"); valid = false; }
    if (!valid) return;
    recipient = { type: "person", firstName: prenom, lastName: nom, group: "" };
  } else {
    const groupe = destGroupe.value.trim();
    if (!groupe) { showError(destGroupe, errDestGroupe, "Nom du groupe requis"); return; }
    recipient = { type: "group", firstName: "", lastName: "", group: groupe };
  }

  if (useCustomMessage.checked && !customMessageInput.value.trim()) {
    showError(customMessageInput, errCustomMessage, "Écris ton message ou décoche cette option.");
    return;
  }

  recipient.customMessage = useCustomMessage.checked ? customMessageInput.value.trim() : "";
  displayGreeting();
});

/* ============================================================
   AFFICHAGE DES VŒUX
============================================================ */
/* ============================================================
   VŒUX ADAPTÉS AUX PERSONNES (tutoiement, individuel)
============================================================ */
const personMessages = [
  "Que cette nouvelle année t'apporte le bonheur, la santé, la réussite et la paix. Que chacun de tes rêves trouve son chemin vers la réalisation.",
  "Une nouvelle année commence, pleine de promesses et de lumière. Qu'elle t'offre des moments de joie, des rencontres précieuses et la réalisation de tes plus beaux projets.",
  "Que chaque jour de cette nouvelle année soit une page blanche où écrire de beaux souvenirs. Bonheur, amour, santé et succès t'accompagnent à chaque instant.",
  "Je te souhaite une année lumineuse, remplie de santé, de sérénité et de belles réussites. Que tes efforts portent leurs fruits et que chaque jour t'apporte une nouvelle raison de sourire.",
  "Que cette année t'ouvre de nouvelles portes et te donne le courage de réaliser tes ambitions. Que l'amour, la paix et la joie accompagnent chacun de tes pas.",
  "Pour cette nouvelle année, je te souhaite des projets qui aboutissent, des personnes sincères à tes côtés et des moments inoubliables. Que le meilleur t'attende !",
  "En cette nouvelle année, je te souhaite une santé de fer, un moral au beau fixe et des projets qui se réalisent. Que ta route soit jalonnée de belles rencontres et de succès mérités.",
  "Que cette année soit synonyme de renouveau pour toi : de nouvelles opportunités, de belles découvertes et des moments de bonheur partagés avec celles et ceux que tu aimes.",
  "Je te souhaite une année pétillante, pleine de rires, de complicité et de réussites. Que chaque matin t'apporte son lot de bonnes nouvelles et que le soir venu, tu puisses sourire à ce que tu as accompli.",
  "Que les 365 jours à venir t'offrent autant de raisons de sourire que de rêves à réaliser. Bonne année, pleine de lumière, de chaleur et de douceur.",
  "En cette nouvelle année, prends soin de toi, écoute tes envies et fais de la place à ce qui te rend heureux. Que la santé, la paix intérieure et la joie t'accompagnent au quotidien.",
  "Que cette année te ressemble : riche en découvertes, en instants précieux et en réussites personnelles. Que tu trouves en toi la force et la douceur pour avancer sur ton chemin."
];

/* ============================================================
   VŒUX ADAPTÉS AUX GROUPES (vouvoiement, collectif)
============================================================ */
const groupMessages = [
  "Que cette nouvelle année vous apporte à toutes et à tous le bonheur, la santé, la réussite et la paix. Que vos projets communs prennent vie et que vos liens se renforcent au fil des jours.",
  "Une nouvelle année commence, pleine de promesses. Que chacune et chacun d'entre vous vive des moments de joie, de belles réussites et de précieux souvenirs. Excellente année à vous toutes et à tous !",
  "À vous toutes et à tous, je souhaite une année remplie de santé, d'amour, de solidarité et de succès. Que cette nouvelle page soit belle et riche en opportunités pour chacune et chacun de vous.",
  "Que cette nouvelle année soit pour vous toutes et tous une occasion de grandir ensemble, de réussir et de partager de beaux moments. Que la santé, la paix et la joie soient au rendez-vous dans vos vies.",
  "À chacune et chacun d'entre vous, j'adresse mes meilleurs vœux. Que vos efforts soient récompensés, que vos projets avancent et que la solidarité vous accompagne toute l'année.",
  "Puissiez-vous, ensemble, vivre une année riche en découvertes, en réussites et en instants heureux. Que vos familles, vos amitiés et votre équipe soient entourées de paix et de bonheur.",
  "En cette nouvelle année, je souhaite à chacune et chacun d'entre vous de trouver l'épanouissement, la réussite et la sérénité. Que votre groupe reste uni et solidaire face aux défis à venir.",
  "Que cette année soit pour vous toutes et tous une année de prospérité, de santé et de joie partagée. Que vos projets collectifs comme personnels voient le jour et vous apportent satisfaction.",
  "À vous qui partagez tant de moments ensemble, je souhaite une année riche en échanges, en découvertes et en succès. Que l'esprit d'équipe et la bonne humeur vous accompagnent chaque jour.",
  "Puissiez-vous, toutes et tous, vivre une année lumineuse, entourés de celles et ceux que vous aimez, et réaliser ensemble vos plus beaux projets. Bonne et heureuse année à chacune et chacun !",
  "Que cette nouvelle année consolide vos liens, nourrisse vos projets communs et vous offre à toutes et à tous de belles réussites. Que la bienveillance et la solidarité restent au cœur de votre groupe.",
  "En cette nouvelle année, je forme le vœu que votre collectif reste uni, que vos échanges soient riches et que chacune et chacun d'entre vous trouve sa place et son épanouissement au sein du groupe."
];

function typeWriter(text, element, speed = 22) {
  element.innerHTML = "";
  let i = 0;
  const cursor = document.createElement("span");
  cursor.className = "cursor";
  element.appendChild(cursor);

  return new Promise((resolve) => {
    function type() {
      if (i < text.length) {
        cursor.insertAdjacentText("beforebegin", text.charAt(i));
        i++;
        setTimeout(type, speed);
      } else {
        setTimeout(() => { cursor.remove(); resolve(); }, 1000);
      }
    }
    type();
  });
}

function launchConfetti() {
  const container = document.getElementById("confetti-container");
  const colors = ["#ffd700", "#ff4d6d", "#ffffff", "#50fa7b", "#00d4ff"];
  for (let i = 0; i < 70; i++) {
    const piece = document.createElement("div");
    piece.className = "confetti";
    piece.style.left = Math.random() * 100 + "vw";
    piece.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
    piece.style.animationDelay = Math.random() * 2 + "s";
    container.appendChild(piece);
    setTimeout(() => piece.remove(), 6500);
  }
}

function displayGreeting() {
  const displayName = recipient.type === "person"
    ? `${recipient.firstName} ${recipient.lastName}`
    : recipient.group;
  recipientName.textContent = displayName;

  const bank = recipient.type === "person" ? personMessages : groupMessages;
  const finalMessage = recipient.customMessage || bank[Math.floor(Math.random() * bank.length)];
  signatureText.textContent = recipient.customMessage ? "Avec toute mon affection ❤️" : "Avec tous mes meilleurs vœux ❤️";

  showScreen(greeting);
  setTimeout(() => {
    typeWriter(finalMessage, messageText, 22);
    launchConfetti();
  }, 800);

  const url = new URL(window.location.origin + window.location.pathname);
  if (recipient.type === "person") {
    url.searchParams.set("prenom", recipient.firstName);
    url.searchParams.set("nom", recipient.lastName);
  } else {
    url.searchParams.set("groupe", recipient.group);
  }
  if (recipient.customMessage) url.searchParams.set("message", recipient.customMessage);
  history.replaceState(null, "", url.toString());
}

/* ============================================================
   COMPTE À REBOURS
============================================================ */

/* ============================================================
   COMPTE À REBOURS + VERROUILLAGE JUSQU'AU 31 DÉCEMBRE 23:50
============================================================ */


/* ============================================================
   COMPTE À REBOURS DYNAMIQUE + VERROUILLAGE SAISONNIER
   Règle :
   - DÉBLOQUÉ : du 1er janvier 00h00 au 1er mars 00h00
   - VERROUILLÉ : du 1er mars 00h00 au 31 décembre 23h59
   Tout est recalculé dynamiquement, sans rechargement.
============================================================ */

let locked = null;               // null = pas encore évalué
let currentTargetYear = null;
let unlockTimeout = null;
let lockTimeout = null;

// Calcule les dates clés
function computeTargets() {
  const now = new Date();
  const y = now.getFullYear();

  // Année du nouvel an à venir
  // - Si on est en janvier/février → le nouvel an en cours est déjà passé,
  //   on vise le 1er janvier de l'année suivante (y + 1).
  // - Si on est en mars..décembre → on vise le 1er janvier de l'année suivante (y + 1).
  // Dans tous les cas, targetYear = y + 1.
  const targetYear = y + 1;

  // Dates clés pour ce cycle
  const openDate  = new Date(targetYear - 1, 0, 1, 0, 0, 0);   // 1er janvier de l'année cible (00h00)
  const lockDate  = new Date(targetYear - 1, 2, 1, 0, 0, 0);   // 1er mars de l'année cible (00h00)
  const newYearDate = new Date(targetYear, 0, 1, 0, 0, 0);     // 1er janvier suivant (pour le compte à rebours)

  return { targetYear, openDate, lockDate, newYearDate };
}

// L'envoi est-il possible maintenant ?
// Débloqué du 1er janvier 00h00 au 1er mars 00h00 (exclu)
function isOpenNow() {
  const now = new Date();
  const y = now.getFullYear();
  const month = now.getMonth(); // 0 = janvier, 1 = février, 2 = mars...

  // Débloqué uniquement en janvier (0) et février (1)
  return month === 0 || month === 1;
}

// Applique l'état verrouillé / déverrouillé à l'interface
function applyLockState() {
  const open = isOpenNow();
  locked = !open;

  if (open) {
    startBtn.disabled = false;
    startBtn.classList.remove("disabled");
    startBtn.textContent = "✨ Envoyer des vœux";
    hideLockBanner();
  } else {
    startBtn.disabled = true;
    startBtn.classList.add("disabled");
    startBtn.textContent = "🔒 Envoi fermé";
    showLockBanner();

    // Si l'utilisateur est sur un autre écran que "welcome", on le ramène
    if (welcome.classList.contains("hidden")) {
      showScreen(welcome);
    }
  }
}

// Crée / met à jour le bandeau d'information
function showLockBanner() {
  let banner = document.getElementById("lockBanner");
  if (!banner) {
    banner = document.createElement("div");
    banner.id = "lockBanner";
    banner.className = "lock-banner";
    document.body.appendChild(banner);
  }

  const now = new Date();
  const nextUnlockYear = now.getFullYear() + 1;

  banner.innerHTML = `
    <div class="lock-banner-content">
      <span class="lock-icon">🔒</span>
      <p class="lock-text">
        L'envoi des vœux est <strong>fermé</strong> pour le moment.<br>
        Il sera de nouveau possible à partir du
        <strong>1er janvier ${nextUnlockYear} à 00h00</strong>,
        et jusqu'au <strong>1er mars ${nextUnlockYear} à 00h00</strong>.<br>
        Reviens à ce moment-là pour découvrir la surprise ! 🎆
      </p>
    </div>
  `;
}

function hideLockBanner() {
  const banner = document.getElementById("lockBanner");
  if (banner) banner.remove();
}

// Met à jour le compte à rebours
function updateCountdown() {
  const now = new Date();
  const { newYearDate } = computeTargets();

  let diff = newYearDate - now;
  if (diff < 0) diff = 0;

  document.getElementById("cdDays").textContent = Math.floor(diff / (1000 * 60 * 60 * 24));
  document.getElementById("cdHours").textContent = String(Math.floor((diff / (1000 * 60 * 60)) % 24)).padStart(2, "0");
  document.getElementById("cdMinutes").textContent = String(Math.floor((diff / (1000 * 60)) % 60)).padStart(2, "0");
  document.getElementById("cdSeconds").textContent = String(Math.floor((diff / 1000) % 60)).padStart(2, "0");

  // Met à jour l'année affichée sur l'écran des vœux
  yearDisplay.textContent = computeTargets().targetYear;

  // Détecte tout changement d'état ouvert/fermé
  const openNow = isOpenNow();
  if (locked === null || locked === openNow) {
    applyLockState();
  }
}

// Planifie les transitions automatiques (déverrouillage 1er janv, verrouillage 1er mars)
function scheduleTransitions() {
  if (unlockTimeout) clearTimeout(unlockTimeout);
  if (lockTimeout)   clearTimeout(lockTimeout);

  const now = new Date();
  const { openDate, lockDate } = computeTargets();
  const MAX = 2147483647; // limite setTimeout

  // 1) Déverrouillage au 1er janvier 00h00
  let msToOpen = openDate - now;
  if (msToOpen > 0 && msToOpen < MAX) {
    unlockTimeout = setTimeout(() => {
      applyLockState();
      updateCountdown();
      scheduleTransitions();
    }, msToOpen);
  }

  // 2) Verrouillage au 1er mars 00h00
  let msToLock = lockDate - now;
  if (msToLock > 0 && msToLock < MAX) {
    lockTimeout = setTimeout(() => {
      applyLockState();
      updateCountdown();
      scheduleTransitions();
    }, msToLock);
  }

  // 3) Si les délais dépassent la limite setTimeout (~24,8 jours),
  // le filet de sécurité (setInterval 30s) prend le relais.
}

// Initialisation
updateCountdown();
applyLockState();
scheduleTransitions();

// Mise à jour chaque seconde
setInterval(updateCountdown, 1000);

// Filet de sécurité toutes les 30 s : recalcule les cibles si l'année a changé
setInterval(() => {
  const { targetYear } = computeTargets();
  if (targetYear !== currentTargetYear) {
    currentTargetYear = targetYear;
    yearDisplay.textContent = targetYear;
    scheduleTransitions();
  }
  applyLockState();
}, 30000);


// Met à jour le compte à rebours et vérifie le déverrouillage



/* ============================================================
   PARTAGE
============================================================ */
async function shareLink(url, message) {
  const fullMessage = message + "\n" + url;
  if (navigator.share) {
    try {
      await navigator.share({
        title: "Une surprise pour toi !",
        text: message,
        url: url
      });
      return;
    } catch (error) {
      if (error.name === "AbortError") return;
    }
  }
  const whatsappURL = "https://wa.me/?text=" + encodeURIComponent(fullMessage);
  window.open(whatsappURL, "_blank");
}

shareVoeux.addEventListener("click", () => {
  const currentUrl = window.location.href;
  const displayName = recipient.type === "person"
    ? `${recipient.firstName} ${recipient.lastName}`
    : recipient.group;

  shareLink(currentUrl, `Des vœux spéciaux pour ${displayName} 🎉`);
});

copyLink.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(window.location.href);
    copyLink.textContent = "✅ Lien copié !";
    setTimeout(() => copyLink.textContent = "📋 Copier le lien", 2000);
  } catch (error) {
    prompt("Copie ce lien :", window.location.href);
  }
});

restart.addEventListener("click", () => {
  history.replaceState(null, "", window.location.pathname);
  recipient = { type: "person", firstName: "", lastName: "", group: "" };
  destPrenom.value = "";
  destNom.value = "";
  destGroupe.value = "";
  useCustomMessage.checked = false;
  customMessageInput.value = "";
  customMessageFields.classList.add("hidden");
  messageText.innerHTML = "";
  showScreen(welcome);
});

/* ============================================================
   LIEN PERSONNALISÉ DANS L'URL
============================================================ */
const params = new URLSearchParams(window.location.search);
const pPrenom = params.get("prenom");
const pNom = params.get("nom");
const pGroupe = params.get("groupe");
const pMessage = params.get("message");

if (pPrenom && pNom) {
  recipient = { type: "person", firstName: pPrenom.trim(), lastName: pNom.trim(), group: "", customMessage: pMessage || "" };
  setTimeout(() => {
    endIntro();
    displayGreeting();
  }, 300);
} else if (pGroupe) {
  recipient = { type: "group", firstName: "", lastName: "", group: pGroupe.trim(), customMessage: pMessage || "" };
  setTimeout(() => {
    endIntro();
    displayGreeting();
  }, 300);
}

/* ============================================================
   MUTE
============================================================ */
muteBtn.addEventListener("click", () => {
  musicMuted = !musicMuted;
  muteBtn.textContent = musicMuted ? "🔇" : "🔊";
  if (musicMuted) {
    bgMusic.pause();
  } else {
    bgMusic.play().catch(() => {});
  }
});

/* ============================================================
   NEIGE
============================================================ */
(function () {
  const canvas = document.getElementById("neige");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  let flocons = [];
  const NB_FLOCONS = 70;

  function redimensionner() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  window.addEventListener("resize", redimensionner);
  redimensionner();

  function creerFlocon() {
    return {
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height - canvas.height,
      rayon: Math.random() * 3 + 1,
      vitesseY: Math.random() * 1 + 0.4,
      vitesseX: Math.random() * 0.6 - 0.3,
      opacite: Math.random() * 0.5 + 0.3,
      phase: Math.random() * Math.PI * 2
    };
  }

  for (let i = 0; i < NB_FLOCONS; i++) flocons.push(creerFlocon());

  function animer() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    flocons.forEach((f) => {
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.rayon, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${f.opacite})`;
      ctx.fill();
      f.y += f.vitesseY;
      f.x += f.vitesseX + Math.sin(f.phase) * 0.3;
      f.phase += 0.01;
      if (f.y > canvas.height + f.rayon) {
        f.y = -f.rayon;
        f.x = Math.random() * canvas.width;
      }
      if (f.x > canvas.width) f.x = 0;
      if (f.x < 0) f.x = canvas.width;
    });
    requestAnimationFrame(animer);
  }
  animer();
})();