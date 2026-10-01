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

/** Lit un texte à voix haute, localement. Rend `false` si la synthèse
 *  n'est pas portée ; `true` si la lecture est partie. */
export function vorlesen(text, { sprache = "de", w = fenster() } = {}) {
  if (!vorlesenVerfuegbar(w)) return false;
  const t = String(text == null ? "" : text).trim();
  if (!t) return false;
  try {
    w.speechSynthesis.cancel();
    const u = new w.SpeechSynthesisUtterance(t);
    u.lang = bcp47(sprache);
    w.speechSynthesis.speak(u);
    return true;
  } catch { return false; }
}

export function vorlesenStoppen(w = fenster()) {
  if (!vorlesenVerfuegbar(w)) return false;
  try { w.speechSynthesis.cancel(); return true; } catch { return false; }
}
