// 25.12.2026 (Chef, 17:06 : « Willy c'est un homme, c'est pas une femme. Parfois il y a la voix de femme. ») — josan:nur_mann_1225.
// "an" : Wily spricht mit seiner eigenen Stimme, sonst mit einer Stimme des Geräts, die SICHER ein Mann ist, sonst gar nicht (die Antwort steht auf dem Schirm).
// Der Browser sagt das Geschlecht nicht, nur den Namen : ein unbekannter Name (Android : « Deutsch Deutschland ») gilt als « nicht sicher » und bleibt stumm.
import { schalterAn } from "../schalterKarte.js";
export const NUR_MANN_SCHALTER = "josan:nur_mann_1225";
export const nurMannAn = () => { try { return schalterAn(NUR_MANN_SCHALTER) === true; } catch { return false; } };

//  Apple (Stimmen und die Gruppe « Eddy »), Windows, Edge, Google (Kennung des Dienstes : deb, deg), Samsung (SMTm/SMTf). Deutsch zuerst, dann die Sprachen der Mitarbeiter.
const MANN = /\b(markus|martin|yannick|viktor|eddy|reed|rocko|grandpa|opa|stefan|michael|karsten|conrad|killian|florian|christoph|kasimir|ralf|klaus|bernd|jonas|jan|thomas|nicolas|daniel|oliver|arthur|george|david|mark|ryan|james|guy|henri|paul|claude|cem|tolga|ahmet|krzysztof|adam|marek|andrei|emil|male|m[aä]nnlich|mann|homme|erkek|m[eę]ski|b[aă]rbat)\b|smtm\d|de-de-x-(deb|deg)\b/i;
const FRAU = /\b(anna|petra|helena|flo|sandy|shelley|grandma|oma|hedda|katja|amala|seraphina|seraphinamultilingual|ingrid|leni|marlene|vicki|elke|gisela|klarissa|louisa|maja|tanja|female|weiblich|frau|femme|kobieta|femeie)\b|smtf\d|de-de-x-(dea|nfh)\b|google deutsch/i;
/** « mann », « frau » oder « unbekannt », aus Name und Kennung der Stimme. */
export function artDerStimme(v) {
  const n = `${(v && v.name) || ""} ${(v && v.voiceURI) || ""}`; if (FRAU.test(n)) return "frau"; return MANN.test(n) ? "mann" : "unbekannt";
}
/** Eine Männerstimme dieser Sprache, die auf dem Gerät selbst spricht (nie eine, die den Text hinausschickt), oder null. */
export function mannAufDemGeraet(sprache, w) {
  let l; try { l = w.speechSynthesis.getVoices() || []; } catch { return null; }
  const voll = String(sprache || "de-DE").toLowerCase(), kurz = voll.slice(0, 2), land = (v) => String(v.lang || "").replace(/_/g, "-").toLowerCase();
  const da = [...l].filter((v) => v && land(v).slice(0, 2) === kurz && v.localService !== false && artDerStimme(v) === "mann");
  return da.find((v) => land(v) === voll) || da[0] || null;
}

//  EINE Stimme je Unterhaltung : wer mit der Stimme des Geräts angefangen hat, wechselt nicht mitten drin, auch wenn Wilys Stimme gerade ankommt.
export const RUNDE_MS = 180000;
let runde = { art: null, um: 0 };
export const rundenStimme = (jetzt = Date.now()) => (runde.art && jetzt - runde.um < RUNDE_MS ? runde.art : null);
export const rundeMerken = (art, jetzt = Date.now()) => { runde = { art, um: jetzt }; };
export const rundeVergessen = () => { runde = { art: null, um: 0 }; };
