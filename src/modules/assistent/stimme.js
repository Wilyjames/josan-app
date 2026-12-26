// ============================================================
//  S9 · 01.10.2026 — LA VOIX DE L'APPAREIL (Wortlaut 319 : « on doit mm
//  pouvoir lui poser des questions vocales si possible »).
//
//  CE QUE CE FICHIER EST : une enveloppe mince autour de deux API du
//  NAVIGATEUR, la reconnaissance (`SpeechRecognition`) pour dicter la
//  question et la synthèse (`speechSynthesis`) pour lire la réponse. Il vit
//  dans le MODULE et non dans `lib/assistent` : les trois étages purs de S8
//  restent sans voix, sans réseau, sans modèle (banc de source de S8).
//
//  CE QUE LA DÉCISION 56 EXIGE : rien ne sort de la maison. La maison
//  n'envoie rien ici non plus ; mais le navigateur, lui, peut confier
//  l'audio dicté à son fournisseur (Chrome le fait pour la reconnaissance).
//  La dictée n'est donc OFFERTE que si l'API existe, et ne s'OUVRE qu'après
//  un accord de la personne, donné une fois sur cet appareil et retirable
//  (`josan:assistent:stimme`). Sans accord, aucun micro ne s'ouvre. La
//  synthèse vocale est locale à l'appareil et n'a pas besoin d'accord.
//
//  Trois états pour la disponibilité : `null` = pas de navigateur (banc),
//  `false` = le navigateur ne porte pas l'API, `true` = portée.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { wily } from "./stimmeWily.js"; import { bereitAn } from "../../lib/stimme/bereit1225.js";
import { erlaubt, erlauben } from "../../lib/stimme/erlaubnis1225.js"; import { artDerStimme, mannAufDemGeraet, nurMannAn, rundeMerken, rundenStimme } from "../../lib/stimme/nurMann1225.js"; import * as FLUSS from "../../lib/stimme/gespraech1225.js";

export const STIMME_KEY = "josan:assistent:stimme";

const fenster = () => (typeof window === "undefined" ? null : window);

/** La reconnaissance vocale est-elle portée par ce navigateur ? */
export function dikatVerfuegbar(w = fenster()) {
  if (!w) return null;
  return !!(w.SpeechRecognition || w.webkitSpeechRecognition);
}

/** La synthèse vocale est-elle portée ? */
export function vorlesenVerfuegbar(w = fenster()) {
  if (!w) return null;
  return !!(w.speechSynthesis && typeof w.SpeechSynthesisUtterance === "function");
}

/** L'accord de la personne pour la dictée, sur cet appareil. `null` = le
 *  stockage n'a pas répondu ; `false` = pas donné ; `true` = donné. */
export const dikatErlaubt = (speicher) => erlaubt(speicher, STIMME_KEY);

/** 25.12 : un stockage plein n'éteint plus le micro ; l'accord vaut au moins jusqu'à la fin de la session (lib/stimme/erlaubnis1225.js). */
export const dikatErlauben = (speicher, ja) => erlauben(speicher, STIMME_KEY, ja);

/** La langue du moteur pour la langue de l'écran. */
export const SPRACHE_BCP47 = Object.freeze({
  de: "de-DE", fr: "fr-FR", en: "en-GB", tr: "tr-TR", pl: "pl-PL", ro: "ro-RO",
});
export const bcp47 = (sprache) => SPRACHE_BCP47[sprache] || SPRACHE_BCP47.de;

// ============================================================
//  10.10.2026 · CLAUSE 536 — « le sprachenerkennung dans l app ne
//  fonctionne pas..corrige ». Troisième demande sur la voix (457, puis le
//  micro de l'APK le 09.10) : l'en-tête du serveur était corrigé et servi,
//  la dictée échouait encore. Quatre défauts dans la dictée elle-même.
//
//  ① LE CHEMIN DONNÉ POUR LIBÉRER LE MICRO ÉTAIT FAUX. L'écran disait
//  « App → Berechtigungen → Mikrofon ». Or l'APK est une TWA : la page vit
//  dans Chrome, le micro se règle dans les réglages de SITE de Chrome, et
//  l'application Android n'a même pas de permission micro à ouvrir. Un
//  ordinateur, lui, le règle à gauche de la barre d'adresse. Le texte suit
//  maintenant l'appareil (`plattformVon`).
//
//  ② UN REFUS N'ÉTAIT PAS VÉRIFIÉ. « not-allowed » arrive aussi quand la
//  question du navigateur s'ouvre PENDANT le premier essai, ou quand c'est le
//  SERVICE de reconnaissance, et non le micro, qui refuse (application iPhone
//  posée sur l'écran d'accueil). On demande donc le micro lui-même
//  (`getUserMedia`) : refusé, la personne apprend où le libérer ; accordé, on
//  réessaie une fois, et un second refus nomme le service, pas le micro.
//
//  ③ « network » EN LIGNE N'EST PAS UN RÉSEAU COUPÉ. Un navigateur sans
//  service de reconnaissance (Brave, Opera, certains navigateurs intégrés)
//  le rend alors qu'Internet marche, et l'écran disait « braucht eine
//  Internetverbindung ». En ligne, on essaie la reconnaissance locale du
//  navigateur si elle est prête, sinon on nomme le service absent et on
//  donne le chemin qui marche partout (micro du clavier, Windows + H).
//
//  ④ LA FIN MUETTE. Une dictée qui n'entend rien (« no-speech », ou une
//  fin sans un mot) s'éteignait sans rien dire : le bouton paraissait mort.
//  Elle le dit. Et ce qui a été entendu avant un arrêt, sans résultat
//  « final », est posé comme question au lieu d'être perdu.
//
//  Une veille de 20 s arrête un navigateur qui accepte `start()` et ne
//  commence jamais à écouter : sinon « Ich höre zu … » resterait à vie.
// ============================================================
const WACHE_MS = 20000;
const NEUSTART_MS = 300;

/** L'appareil, pour dire OÙ se libère le micro : « android », « ios »,
 *  « desktop », ou `null` sans navigateur. */
export function plattformVon(w = fenster()) {
  const n = w && w.navigator;
  if (!n) return null;
  const ua = String(n.userAgent || "");
  if (/Android/i.test(ua)) return "android";
  if (/iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && Number(n.maxTouchPoints) > 1)) return "ios";
  return "desktop";
}

/** Démarre UNE dictée. Rend `{ stop }` ; `onText(texte, endgueltig)` reçoit
 *  les résultats, `onEnde(grund)` la fin (« ende », « fehler:<code> »,
 *  « fehler:dienst:<code> » quand le micro marche et que le service refuse,
 *  « nicht_verfuegbar », « nicht_erlaubt »). Jamais sans accord. */
export function diktieren({ sprache = "de", speicher = null, onText, onEnde, w = fenster() } = {}) {
  const nichts = { stop: () => {}, verwerfen: () => {} };
  if (!dikatVerfuegbar(w)) { if (onEnde) onEnde("nicht_verfuegbar"); return nichts; }
  if (dikatErlaubt(speicher) !== true) { if (onEnde) onEnde("nicht_erlaubt"); return nichts; }
  const Rek = w.SpeechRecognition || w.webkitSpeechRecognition;
  const lang = bcp47(sprache);
  const uhr = (f, ms) => (typeof w.setTimeout === "function" ? w.setTimeout(f, ms) : null);
  const uhrAus = (id) => { if (id != null && typeof w.clearTimeout === "function") w.clearTimeout(id); };

  let aktiv = null;       // la reconnaissance en cours, `null` entre deux essais
  let fertig = false;
  let gestoppt = false;   // la personne a appuyé sur « Aufnahme beenden »
  let neuVersucht = false;
  let lokal = false;      // reconnaissance locale du navigateur (`processLocally`)
  let gehoert = "";       // le dernier texte entendu
  let gesagt = false;     // un texte final est déjà parti
  let wache = null;

  const ende = (g) => {
    if (fertig) return;
    fertig = true;
    uhrAus(wache);
    if (!gesagt && gehoert.trim() && (g === "ende" || gestoppt)) {
      gesagt = true;
      if (onText) onText(gehoert, true);
    }
    if (onEnde) onEnde(g);
  };

  const mikroPruefen = (code) => {
    const md = w.navigator && w.navigator.mediaDevices;
    let p;
    try { p = md && typeof md.getUserMedia === "function" ? md.getUserMedia({ audio: true }) : null; } catch { p = null; }
    if (!p) return ende("fehler:" + code);
    Promise.resolve(p).then((strom) => {
      try { strom.getTracks().forEach((t) => t.stop()); } catch { /* rien à rendre */ }
      if (fertig) return;
      if (gestoppt) return ende("ende");
      if (neuVersucht) return ende("fehler:dienst:" + code);
      neuVersucht = true;
      if (uhr(versuch, NEUSTART_MS) == null) versuch();
    }, (e) => {
      if (fertig) return;
      const n = e && e.name;
      if (n === "NotAllowedError" || n === "SecurityError" || n === "PermissionDeniedError") return ende("fehler:not-allowed");
      if (n === "NotFoundError" || n === "DevicesNotFoundError" || n === "OverconstrainedError"
        || n === "NotReadableError" || n === "TrackStartError" || n === "AbortError") return ende("fehler:audio-capture");
      ende("fehler:" + code);
    });
  };

  const lokalVersuchen = () => {
    const kann = !lokal && typeof Rek.available === "function"
      && !!Rek.prototype && "processLocally" in Rek.prototype;
    if (!kann) return ende("fehler:dienst:network");
    Promise.resolve().then(() => Rek.available({ langs: [lang], processLocally: true })).then((stand) => {
      if (fertig) return;
      if (gestoppt) return ende("ende");
      if (stand !== "available") return ende("fehler:dienst:network");
      lokal = true;
      versuch();
    }, () => ende("fehler:dienst:network"));
  };

  const nachFehler = (code) => {
    if (fertig) return;
    if (gestoppt || code === "aborted") return ende(gestoppt ? "ende" : "fehler:aborted");
    if (code === "no-speech") return ende("fehler:no-speech");
    if (code === "network") {
      if (w.navigator && w.navigator.onLine === false) return ende("fehler:network");
      return lokalVersuchen();
    }
    if (code === "not-allowed" || code === "service-not-allowed" || code === "audio-capture") return mikroPruefen(code);
    ende("fehler:" + code);
  };

  function versuch() {
    if (fertig) return;
    let r;
    try { r = new Rek(); } catch { return ende("fehler:start"); }
    aktiv = r;
    r.lang = lang;
    r.interimResults = true;
    r.maxAlternatives = 1;
    r.continuous = false;
    if (lokal) { try { r.processLocally = true; } catch { /* refusé : l'essai part tel quel */ } }
    let lauscht = false;
    const hoertZu = () => { lauscht = true; };
    r.onstart = hoertZu;
    r.onaudiostart = hoertZu;
    r.onresult = (ev) => {
      if (aktiv !== r || gesagt) return;
      lauscht = true;
      let text = "", endgueltig = false;
      for (let i = ev.resultIndex; i < ev.results.length; i++) {
        const res = ev.results[i];
        text += (res[0] && res[0].transcript) || "";
        if (res.isFinal) endgueltig = true;
      }
      gehoert = text;
      if (endgueltig) gesagt = true;
      if (onText) onText(text, endgueltig);
    };
    r.onerror = (ev) => {
      if (aktiv !== r) return;
      aktiv = null;
      uhrAus(wache);
      nachFehler(String((ev && ev.error) || "unbekannt"));
    };
    r.onend = () => {
      if (aktiv !== r) return;
      aktiv = null;
      uhrAus(wache);
      ende(gesagt || gehoert.trim() || gestoppt ? "ende" : "fehler:no-speech");
    };
    try { r.start(); } catch { aktiv = null; return ende("fehler:start"); }
    uhrAus(wache);
    wache = uhr(() => {
      if (aktiv !== r || lauscht || fertig) return;
      aktiv = null;
      try { r.abort(); } catch { /* déjà arrêtée */ }
      ende("fehler:dienst:stumm");
    }, WACHE_MS);
  }

  versuch();
  return {
    stop: () => {
      gestoppt = true;
      const r = aktiv;
      if (!r) return ende("ende");
      try { r.stop(); } catch { aktiv = null; ende("ende"); }
    },
    //  Audit 11.11.2026 — ARRÊTER SANS POSER. `stop` pose comme question ce
    //  qui a été entendu (④) ; c'est juste quand la personne appuie sur
    //  « Aufnahme beenden », et faux quand elle a déjà envoyé sa question à la
    //  main ou quitté l'écran : la même question partait alors deux fois, ou
    //  après son départ. Après `verwerfen`, plus aucun texte ne sort.
    verwerfen: () => {
      gesagt = true; gehoert = ""; gestoppt = true;
      const r = aktiv;
      if (!r) return ende("ende");
      try { r.stop(); } catch { aktiv = null; ende("ende"); }
    },
  };
}

// ============================================================
//  08.10.2026 · CLAUSE 457 — « La fonction vocale de josan assisgant ne
//  fonctionne pas..ca doit etre corriger ».
//
//  DEUX DÉFAUTS, ET LE SECOND EMPÊCHAIT DE TROUVER LE PREMIER.
//
//  ① LE SILENCE N'AVAIT PAS DE MOTIF. `vorlesen` rendait `false` et c'était
//  tout : l'écran ne disait rien, le bouton paraissait mort, et personne ne
//  pouvait rapporter autre chose que « ça ne marche pas ». Un refus sans son
//  motif est interdit dans cette maison. Les raisons sont donc NOMMÉES et
//  remontent par `onFehler`.
//
//  ② SUR ANDROID, LA VOIX ARRIVE APRÈS L'ORDRE. `getVoices()` est
//  asynchrone : au premier appel la liste est vide, et un `speak()` lancé à
//  cet instant ne rend AUCUN son, sans erreur ni exception. C'est la cause la
//  plus probable de ce que Proprietaire voit, et elle explique le silence muet.
//  On attend donc `voiceschanged` une fois, avec une borne de 1,2 s pour ne
//  jamais rester suspendu, puis on parle. Et on choisit explicitement une
//  voix de la langue demandée : sans elle, le moteur prend sa voix par
//  défaut, qui lit l'allemand avec une bouche anglaise ou ne lit rien.
//
//  CE QUI RESTE À MESURER SUR UN VRAI TÉLÉPHONE, et que ce fichier ne peut
//  pas trancher : un navigateur qui bloque la synthèse ou la reconnaissance
//  (Brave le fait par défaut), et la permission du micro dans l'application
//  installée. Après ce correctif, l'écran nommera laquelle.
// ============================================================
/** Les raisons nommées d'un silence. Jamais un `false` nu. */
export const STIMME_GRUND = Object.freeze({
  NICHT_UNTERSTUETZT: "nicht_unterstuetzt",
  LEER: "leer", KEIN_MANN: "kein_mann",
  KEINE_STIMME: "keine_stimme",
  FEHLER: "fehler",
});

//  Audit 11.11.2026 — UNE LECTURE QUI ATTEND SES VOIX SE RETIRE AUSSI. Quand
//  la liste des voix est vide, `vorlesen` attend (`voiceschanged`, ou 1,2 s)
//  avant de parler. « Vorlesen stoppen » ou le départ de l'écran pendant cette
//  attente n'annulaient rien : `cancel()` n'avait rien à faire taire, et la
//  voix partait ensuite, seule, bouton éteint. `wartet` retire l'attente.
let wartet = null;

// ============================================================
//  24.12.2026 · WILY HAT DIE STIMME EINES MANNES (Befehl des Chefs, 16:21 :
//  « Il doiz avoir la voix d un homme »). Schalter `josan:wily_stimme_1224`.
//
//  Bisher : die ERSTE Stimme der Sprache, gleich welche — auf den meisten
//  Geräten eine Frau, in Chrome am Rechner « Google Deutsch », die den Text
//  an Google schickt. Unter dem Schalter, in dieser Reihenfolge :
//   ① eine Stimme, die AUF DEM GERÄT spricht, geht vor einer, die den Text
//      hinausschickt (`localService`) — Entscheidung 56 steht über allem ;
//   ② ein Mann vor einer Stimme unbekannten Geschlechts, diese vor einer Frau.
//  Das Geschlecht sagt die Web-API nicht : es steht nur im NAMEN. Die Listen
//  unten nennen die deutschen Stimmen von Apple, Windows, Edge und Chrome ;
//  Android nennt seine Stimmen meist nur « Deutsch » — dann « unbekannt ».
//  NIE EINE FRAU IM STILLEN : `vorlesen` meldet über `onStimme`, was gewählt
//  wurde, und der Schirm sagt es, wenn es kein Mann ist.
// ============================================================
export const WILY_STIMME_SCHALTER = "josan:wily_stimme_1224";
const MANN = /\b(markus|yannick|viktor|martin|stefan|conrad|killian|florian|christoph|ralf|klaus|bernd|jonas|jan|eddy|reed|rocko|grandpa|opa|male|m[aä]nnlich|mann)\b/i;
const FRAU = /\b(anna|petra|helena|hedda|katja|amala|seraphina|ingrid|leni|marlene|vicki|elke|louisa|maja|tanja|flo|sandy|shelley|grandma|oma|female|weiblich|frau)\b|google deutsch/i;

/** « mann », « frau » oder « unbekannt » — aus dem Namen der Stimme, mehr sagt der Browser nicht. */
export function stimmeArt(v) {
  if (nurMannAn()) return artDerStimme(v);
  const n = String((v && v.name) || "");
  if (FRAU.test(n)) return "frau";   // « female » zuerst : « male » steht darin, aber nicht als ganzes Wort
  return MANN.test(n) ? "mann" : "unbekannt";
}

/** Die Stimmen dieser Sprache, beste zuerst (siehe oben), mit ihrer Art. */
export function stimmenFuer(sprache, w = fenster()) {
  if (!w || !w.speechSynthesis || typeof w.speechSynthesis.getVoices !== "function") return [];
  let liste;
  try { liste = w.speechSynthesis.getVoices() || []; } catch { return []; }
  const kurz = bcp47(sprache).slice(0, 2).toLowerCase(), voll = bcp47(sprache).toLowerCase();
  const rang = { mann: 0, unbekannt: 1, frau: 2 };
  return liste
    .filter((v) => v && typeof v.lang === "string" && v.lang.replace(/_/g, "-").toLowerCase().startsWith(kurz))
    .map((v, i) => ({ stimme: v, art: stimmeArt(v), fern: v.localService === false, land: v.lang.replace(/_/g, "-").toLowerCase() === voll ? 0 : 1, i }))
    .sort((a, b) => (a.fern - b.fern) || (rang[a.art] - rang[b.art]) || (a.land - b.land) || (a.i - b.i));
}

/** La voix de cette langue, ou `null` si le moteur n'en porte aucune. Sous `josan:wily_stimme_1224` : la meilleure de `stimmenFuer`. */
export function stimmeFuer(sprache, w = fenster()) {
  if (!w || !w.speechSynthesis || typeof w.speechSynthesis.getVoices !== "function") return null;
  if (schalterAn(WILY_STIMME_SCHALTER)) { const l = stimmenFuer(sprache, w); return l.length ? l[0].stimme : null; }
  let liste;
  try { liste = w.speechSynthesis.getVoices() || []; } catch { return null; }
  const kurz = bcp47(sprache).slice(0, 2).toLowerCase();
  return liste.find((v) => v && typeof v.lang === "string"
    && v.lang.replace(/_/g, "-").toLowerCase().startsWith(kurz)) || null;
}

/** Lit un texte à voix haute, localement. Rend `false` quand la lecture ne
 *  peut pas partir, et `onFehler` reçoit alors la raison nommée ; `true` si
 *  elle est partie, ou si elle part dès que les voix du système arrivent.
 *  `onEnde` est appelé quand la lecture s'achève D'ELLE-MÊME (S092-8). */
export function vorlesen(text, { sprache = "de", w = fenster(), onFehler = null, onEnde = null, onStimme = null, onLaden = null, eigene = wily, nochmal = true } = {}) {
  if (nurMannAn()) return vorlesenMann(text, { sprache, w, onFehler, onEnde, onStimme, eigene, nochmal });
  const sag = (grund) => {
    if (onFehler) { try { onFehler(grund); } catch { /* l'appelant ne casse pas la voix */ } }
    return false;
  };
  const t = String(text == null ? "" : text).trim();
  //  24.12.2026 · DIE EIGENE STIMME VON WILY (stimmeWily.js) : überall derselbe Mann, auf dem Gerät gerechnet — auch auf
  //  einem Gerät, das selbst gar nicht vorlesen kann. Ist sie da, spricht sie ; fällt sie mitten im Satz aus, übernimmt
  //  die Stimme des Geräts. Ist sie noch nicht da, wird sie JETZT geholt (einmal, beim ersten « Vorlesen ») und dieses
  //  eine Mal spricht die Stimme des Geräts.
  if (t && sprache === "de" && eigene && schalterAn(WILY_STIMME_SCHALTER)) {
    let s; try { s = eigene(w); } catch { s = null; }
    if (s) {
      if (s.da() === true) {
        if (wartet) wartet();
        try { if (w && w.speechSynthesis) w.speechSynthesis.cancel(); } catch { /* nichts zu beenden */ }
        const ok = s.sprich(t, {
          onEnde: () => { if (onEnde) { try { onEnde(); } catch { /* l'appelant ne casse pas la voix */ } } },
          onFehler: () => { vorlesen(text, { sprache, w, onFehler, onEnde, onStimme, eigene: null }); },
        });
        if (ok) { if (onStimme) { try { onStimme({ art: "mann", name: "Thorsten", fern: false, eigen: true }); } catch { /* l'appelant ne casse pas la voix */ } } return true; }
      } else if (bereitAn()) { /* josan:stimme_bereit_1225 : sie kommt im Hintergrund ; bis dahin die Stimme des Geräts, ohne Knopf */ } else if (netzFrei(w)) { try { s.holen(); } catch { /* das Laden darf das Vorlesen nicht stören */ } }   // im WLAN : von selbst
      else if (onLaden) {   // sonst NIE, ohne es zu sagen : der Schirm bietet es an (« Wilys Stimme laden, 34 MB, einmal »)
        const bieten = () => { if (s.da() === false && s.kann()) { try { onLaden(s.mb()); } catch { /* l'appelant ne casse pas la voix */ } } };
        if (s.da() === null && w && typeof w.setTimeout === "function") w.setTimeout(bieten, 700); else bieten();
      }
    }
  }
  if (!vorlesenVerfuegbar(w)) return sag(STIMME_GRUND.NICHT_UNTERSTUETZT);
  if (!t) return sag(STIMME_GRUND.LEER);
  if (wartet) wartet();   // une lecture neuve remplace celle qui attendait

  const sprechen = (grund = STIMME_GRUND.FEHLER) => {   // revue 11.11 : un échec = UN motif (après l attente : keine_stimme)
    try {
      w.speechSynthesis.cancel();
      const u = new w.SpeechSynthesisUtterance(t);
      u.lang = bcp47(sprache);
      const v = stimmeFuer(sprache, w);
      if (v) u.voice = v;
      if (onStimme && schalterAn(WILY_STIMME_SCHALTER)) { try { onStimme({ art: v ? stimmeArt(v) : "unbekannt", name: v ? String(v.name || "") : "", fern: !!v && v.localService === false }); } catch { /* l'appelant ne casse pas la voix */ } }
      //  BUGS-947/S092-7 — UNE ERREUR QUI N'EN ÉTAIT PAS UNE. `cancel()` juste
      //  au-dessus fait tomber la lecture en cours, et le moteur signale cette
      //  interruption sur l'ANCIENNE utterance avec `error: "interrupted"` ou
      //  `"canceled"`. Le gestionnaire ignorait `event.error` : lire une
      //  réponse B pendant que A parlait affichait donc « abgebrochen » comme
      //  une panne, et éteignait l'indicateur de B qui venait de commencer.
      //  Une interruption qu'on a soi-même demandée n'est pas une erreur.
      u.onerror = (e) => {
        const grund = e && typeof e.error === "string" ? e.error : "";
        if (grund === "interrupted" || grund === "canceled") return;
        sag(STIMME_GRUND.FEHLER);
      };
      //  BUGS-947/S092-8 — LA FIN DE LA LECTURE NE SE DISAIT PAS. Il n'y avait
      //  aucun `onend` : l'appelant n'apprenait l'arrêt que par un `stop` ou
      //  une erreur, et le bouton « arrêter » restait affiché après la dernière
      //  syllabe, sur une voix qui ne parlait plus.
      u.onend = () => { if (onEnde) { try { onEnde(); } catch { /* l'appelant ne casse pas la voix */ } } };
      w.speechSynthesis.speak(u);
      return true;
    } catch { return sag(grund); }
  };

  let liste;
  try { liste = w.speechSynthesis.getVoices() || []; } catch { liste = []; }
  if (liste.length) return sprechen();

  // Les voix ne sont pas encore là : on attend l'événement, une seule fois,
  // et une borne de temps empêche d'attendre pour rien. Passé la borne, on
  // tente quand même : certains moteurs parlent sans jamais publier de liste.
  let fertig = false;
  const ab = () => { fertig = true; if (wartet === ab) wartet = null; };
  wartet = ab;
  const los = () => {
    if (fertig) return; ab();
    sprechen(STIMME_GRUND.KEINE_STIMME);   // revue 11.11 : avant, « fehler » PUIS « keine_stimme » — deux motifs pour un échec
  };
  try { w.speechSynthesis.addEventListener("voiceschanged", los, { once: true }); }
  catch { /* un moteur sans écouteur : la borne s'en charge */ }
  if (typeof w.setTimeout === "function") w.setTimeout(los, 1200);
  else los();
  return true;
}

/** Darf die Stimme von SELBST geladen werden ? Ja im WLAN oder am Kabel ; nie mit « Daten sparen ». Sagt der Browser das Netz nicht
 *  (Rechner : meist ; iPhone : immer), gilt der Rechner als WLAN und das Telefon als unbekannt : dort wird gefragt. */
export function netzFrei(w = fenster()) {
  const n = w && w.navigator, c = n && (n.connection || n.mozConnection || n.webkitConnection);
  if (c && c.saveData) return false;
  if (c && c.type) return c.type === "wifi" || c.type === "ethernet";
  return plattformVon(w) === "desktop";
}

/** Lädt die Stimme von Wily, weil die Person es will (« Wilys Stimme laden, 34 MB, einmal »). `onFortschritt(anteil 0..1)`. */
export function wilyStimmeLaden({ onFortschritt, w = fenster(), eigene = wily } = {}) {
  if (!schalterAn(WILY_STIMME_SCHALTER)) return Promise.resolve(false);
  try { const s = eigene(w); return s ? s.holen({ onFortschritt }) : Promise.resolve(false); } catch { return Promise.resolve(false); }
}

/** Macht die eigene Stimme von Wily bereit, OHNE zu sprechen und OHNE zu laden : nur wenn sie schon auf dem Gerät liegt.
 *  Gerufen, wenn eine Frage abgeht : bis die Antwort da ist, ist die Stimme wach, und das erste Wort kommt schnell. */
export function vorlesenVorbereiten(sprache = "de", w = fenster(), eigene = wily, nochmal = true) {
  if (String(sprache || "de").slice(0, 2) !== "de" || !schalterAn(WILY_STIMME_SCHALTER)) return false;
  try {
    const s = eigene(w); if (!s) return false; const d = s.da();
    if (d === true) { s.bereit().then(() => s.nachholen && s.nachholen(!bereitAn() && netzFrei(w))).catch(() => {}); return true; }
    if (d === false && s.kann() && netzFrei(w) && !bereitAn()) { s.holen().catch(() => {}); return false; }   // im WLAN lädt die Stimme von selbst, sobald eine Frage abgeht
    if (d === null && nochmal && w && typeof w.setTimeout === "function") w.setTimeout(() => vorlesenVorbereiten(sprache, w, eigene, false), 600);
  } catch { /* keine eigene Stimme : die Stimme des Geräts liest */ }
  return false;
}

/** 25.12. · josan:nur_mann_1225 : nie eine Frauenstimme. Zuerst Wilys eigene Stimme, sonst eine Stimme DIESES Geräts, die sicher ein Mann ist,
 *  sonst kein Ton : die Antwort steht da, Wilys Stimme kommt im Hintergrund. Und in einer Unterhaltung bleibt es dieselbe Stimme (lib/stimme/nurMann1225.js). */
function vorlesenMann(text, { sprache, w, onFehler, onEnde, onStimme, eigene, nochmal }) {
  const ruf = (f, x) => { if (f) { try { f(x); } catch { /* l'appelant ne casse pas la voix */ } } };
  const t = String(text == null ? "" : text).trim(), frei = FLUSS.liest(() => vorlesenStoppen(w, true), () => ruf(onEnde));   // josan:gespraech_fluss_1225 : wer spricht, unterbricht Wily ; danach hört er wieder zu
  const zu = (grund) => { frei(false); ruf(onFehler, grund); if (grund === STIMME_GRUND.KEIN_MANN) FLUSS.weiterOhneTon(() => ruf(onEnde)); return false; }, fertig = () => { frei(true); ruf(onEnde); };
  if (!t) return zu(STIMME_GRUND.LEER);
  if (wartet) wartet();
  const war = rundenStimme(); let s = null;
  if (sprache === "de" && eigene && war !== "geraet") { try { s = eigene(w); } catch { s = null; } }
  if (s && s.da() === null && nochmal && typeof s.fragen === "function") {   // noch nicht nachgesehen, ob sie da liegt : erst nachsehen, nicht mit einer anderen anfangen
    let weg = false; const ab = () => { weg = true; if (wartet === ab) wartet = null; }; wartet = ab;
    const los = () => { if (weg) return; ab(); frei(false); vorlesenMann(text, { sprache, w, onFehler, onEnde, onStimme, eigene, nochmal: false }); }; s.fragen().then(los, los); return true;
  }
  if (s && s.da() === true) {
    try { if (w && w.speechSynthesis) w.speechSynthesis.cancel(); } catch { /* nichts zu beenden */ }
    if (s.sprich(t, { onStart: () => frei.tont(), onEnde: fertig, onFehler: () => { frei(false); ruf(onFehler, STIMME_GRUND.FEHLER); } })) { rundeMerken("wily"); ruf(onStimme, { art: "mann", name: "Thorsten", fern: false, eigen: true }); return true; }
  } else if (s) { try { if (typeof s.kann !== "function" || s.kann()) Promise.resolve(s.holen({ sanft: true })).catch(() => {}); } catch { /* das Laden stört nie */ } }
  if (war === "wily" || !vorlesenVerfuegbar(w)) return zu(STIMME_GRUND.KEIN_MANN);
  const sprechen = () => {
    const v = mannAufDemGeraet(bcp47(sprache), w); if (!v) return zu(STIMME_GRUND.KEIN_MANN);
    try {
      w.speechSynthesis.cancel(); const u = new w.SpeechSynthesisUtterance(t); u.lang = v.lang || bcp47(sprache); u.voice = v; u.onstart = () => frei.tont(); u.onend = fertig;
      u.onerror = (e) => { const g = e && typeof e.error === "string" ? e.error : ""; if (g !== "interrupted" && g !== "canceled") zu(STIMME_GRUND.FEHLER); };
      w.speechSynthesis.speak(u); rundeMerken("geraet"); ruf(onStimme, { art: "mann", name: String(v.name || ""), fern: false }); return true;
    } catch { return zu(STIMME_GRUND.FEHLER); }
  };
  let liste; try { liste = w.speechSynthesis.getVoices() || []; } catch { liste = []; }
  if (liste.length) return sprechen();
  let weg = false; const ab = () => { weg = true; if (wartet === ab) wartet = null; }; wartet = ab;   // die Stimmen des Geräts kommen erst noch (Android)
  const los = () => { if (weg) return; ab(); sprechen(); };
  try { w.speechSynthesis.addEventListener("voiceschanged", los, { once: true }); } catch { /* die Frist reicht */ }
  if (typeof w.setTimeout === "function") w.setTimeout(los, 1200); else los(); return true;
}

export function vorlesenStoppen(w = fenster(), unterbrochen = false) {
  if (!unterbrochen) FLUSS.gestoppt();
  if (schalterAn(WILY_STIMME_SCHALTER)) { try { const s = wily(w); if (s) s.stoppen(); } catch { /* keine eigene Stimme */ } }
  if (wartet) wartet();
  if (!vorlesenVerfuegbar(w)) return false;
  try { w.speechSynthesis.cancel(); return true; } catch { return false; }
}

// 09.10.2026 : la dictée qui échoue dit pourquoi (clé de STIMME_TEXT de l'écran).
// 10.10.2026, clause 536 : « rien entendu » se dit aussi (④), le service
// absent se distingue du micro bloqué (②, ③), et le chemin pour libérer le
// micro suit l'appareil (①).
/** Le motif d'une fin de dictée, en clé de STIMME_TEXT. `null` = fin normale
 *  (fini, ou arrêtée par la personne) : rien à dire. `plattform` vient de
 *  `plattformVon` ; sans elle, le texte de l'ordinateur. */
export function diktatGrund(grund, plattform = null) {
  const g = String(grund || "");
  const mobil = plattform === "android" || plattform === "ios";
  if (g === "ende" || g === "fehler:aborted") return null;
  if (g === "fehler:no-speech") return "diktat_nichts_gehoert";
  if (g === "fehler:unklar") return "diktat_unklar";   // 25.12. : nichts, was ein Satz ist ; er sagt es, statt Unsinn zu fragen
  if (g === "nicht_verfuegbar") return "diktat_nicht_verfuegbar";
  if (g.startsWith("fehler:dienst")) return mobil ? "diktat_dienst_fehlt_mobil" : "diktat_dienst_fehlt";
  if (g === "fehler:not-allowed" || g === "fehler:service-not-allowed") {
    if (plattform === "android") return "diktat_verweigert_android";
    if (plattform === "ios") return "diktat_verweigert_ios";
    return "diktat_verweigert";
  }
  if (g === "fehler:audio-capture") return "diktat_kein_mikro";
  if (g === "fehler:network") return "diktat_netz";
  if (g === "fehler:language-not-supported") return "diktat_sprache";
  if (g.startsWith("fehler:")) return "diktat_fehler";
  return null;
}

/** Le code brut du navigateur, montré à côté de la phrase pour qu'un
 *  rapport dise exactement ce qui s'est passé ; `null` pour une fin normale. */
export function diktatCode(grund) {
  const g = String(grund || "");
  if (!g.startsWith("fehler:") || g === "fehler:aborted" || g === "fehler:unklar") return null;
  return g.slice("fehler:".length) || null;
}
