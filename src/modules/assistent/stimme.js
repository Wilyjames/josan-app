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
export function dikatErlaubt(speicher) {
  if (!speicher || typeof speicher.getItem !== "function") return null;
  try { return speicher.getItem(STIMME_KEY) === "ja"; } catch { return null; }
}

export function dikatErlauben(speicher, ja) {
  if (!speicher || typeof speicher.setItem !== "function") return false;
  try { if (ja) speicher.setItem(STIMME_KEY, "ja"); else speicher.removeItem(STIMME_KEY); return true; } catch { return false; }
}

/** La langue du moteur pour la langue de l'écran. */
export const SPRACHE_BCP47 = Object.freeze({
  de: "de-DE", fr: "fr-FR", en: "en-GB", tr: "tr-TR", pl: "pl-PL", ro: "ro-RO",
});
export const bcp47 = (sprache) => SPRACHE_BCP47[sprache] || SPRACHE_BCP47.de;

/** Démarre UNE dictée. Rend `{ stop }` ; `onText(texte, endgueltig)` reçoit
 *  les résultats, `onEnde(grund)` la fin (« ende », « fehler:<code> »,
 *  « nicht_verfuegbar », « nicht_erlaubt »). Jamais sans accord. */
export function diktieren({ sprache = "de", speicher = null, onText, onEnde, w = fenster() } = {}) {
  const nichts = { stop: () => {} };
  if (!dikatVerfuegbar(w)) { if (onEnde) onEnde("nicht_verfuegbar"); return nichts; }
  if (dikatErlaubt(speicher) !== true) { if (onEnde) onEnde("nicht_erlaubt"); return nichts; }
  const Rek = w.SpeechRecognition || w.webkitSpeechRecognition;
  let r;
  try { r = new Rek(); } catch { if (onEnde) onEnde("fehler:start"); return nichts; }
  r.lang = bcp47(sprache);
  r.interimResults = true;
  r.maxAlternatives = 1;
  r.continuous = false;
  let fertig = false;
  const ende = (g) => { if (fertig) return; fertig = true; if (onEnde) onEnde(g); };
  r.onresult = (ev) => {
    let text = "", endgueltig = false;
    for (let i = ev.resultIndex; i < ev.results.length; i++) {
      const res = ev.results[i];
      text += (res[0] && res[0].transcript) || "";
      if (res.isFinal) endgueltig = true;
    }
    if (onText) onText(text, endgueltig);
  };
  r.onerror = (ev) => ende("fehler:" + ((ev && ev.error) || "unbekannt"));
  r.onend = () => ende("ende");
  try { r.start(); } catch { ende("fehler:start"); return nichts; }
  return { stop: () => { try { r.stop(); } catch { /* déjà arrêtée */ } } };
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
//  plus probable de ce que Wilfrid voit, et elle explique le silence muet.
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
  LEER: "leer",
  KEINE_STIMME: "keine_stimme",
  FEHLER: "fehler",
});

/** La voix de cette langue, ou `null` si le moteur n'en porte aucune. */
export function stimmeFuer(sprache, w = fenster()) {
  if (!w || !w.speechSynthesis || typeof w.speechSynthesis.getVoices !== "function") return null;
  let liste;
  try { liste = w.speechSynthesis.getVoices() || []; } catch { return null; }
  const kurz = bcp47(sprache).slice(0, 2).toLowerCase();
  return liste.find((v) => v && typeof v.lang === "string"
    && v.lang.replace(/_/g, "-").toLowerCase().startsWith(kurz)) || null;
}

/** Lit un texte à voix haute, localement. Rend `false` quand la lecture ne
 *  peut pas partir, et `onFehler` reçoit alors la raison nommée ; `true` si
 *  elle est partie, ou si elle part dès que les voix du système arrivent. */
export function vorlesen(text, { sprache = "de", w = fenster(), onFehler = null } = {}) {
  const sag = (grund) => {
    if (onFehler) { try { onFehler(grund); } catch { /* l'appelant ne casse pas la voix */ } }
    return false;
  };
  if (!vorlesenVerfuegbar(w)) return sag(STIMME_GRUND.NICHT_UNTERSTUETZT);
  const t = String(text == null ? "" : text).trim();
  if (!t) return sag(STIMME_GRUND.LEER);

  const sprechen = () => {
    try {
      w.speechSynthesis.cancel();
      const u = new w.SpeechSynthesisUtterance(t);
      u.lang = bcp47(sprache);
      const v = stimmeFuer(sprache, w);
      if (v) u.voice = v;
      u.onerror = () => sag(STIMME_GRUND.FEHLER);
      w.speechSynthesis.speak(u);
      return true;
    } catch { return sag(STIMME_GRUND.FEHLER); }
  };

  let liste;
  try { liste = w.speechSynthesis.getVoices() || []; } catch { liste = []; }
  if (liste.length) return sprechen();

  // Les voix ne sont pas encore là : on attend l'événement, une seule fois,
  // et une borne de temps empêche d'attendre pour rien. Passé la borne, on
  // tente quand même : certains moteurs parlent sans jamais publier de liste.
  let fertig = false;
  const los = () => {
    if (fertig) return; fertig = true;
    if (!sprechen()) sag(STIMME_GRUND.KEINE_STIMME);
  };
  try { w.speechSynthesis.addEventListener("voiceschanged", los, { once: true }); }
  catch { /* un moteur sans écouteur : la borne s'en charge */ }
  if (typeof w.setTimeout === "function") w.setTimeout(los, 1200);
  else los();
  return true;
}

export function vorlesenStoppen(w = fenster()) {
  if (!vorlesenVerfuegbar(w)) return false;
  try { w.speechSynthesis.cancel(); return true; } catch { return false; }
}

// 09.10.2026 : la dictée qui échoue dit pourquoi (clé de STIMME_TEXT de l'écran).
/** Le motif d'une fin de dictée, en clé de STIMME_TEXT. `null` = fin normale
 *  (fini, rien entendu, arrêtée par la personne) : rien à dire. */
export function diktatGrund(grund) {
  const g = String(grund || "");
  if (g === "ende" || g === "fehler:no-speech" || g === "fehler:aborted") return null;
  if (g === "nicht_verfuegbar") return "diktat_nicht_verfuegbar";
  if (g === "fehler:not-allowed" || g === "fehler:service-not-allowed") return "diktat_verweigert";
  if (g === "fehler:audio-capture") return "diktat_kein_mikro";
  if (g === "fehler:network") return "diktat_netz";
  if (g.startsWith("fehler:")) return "diktat_fehler";
  return null;
}
