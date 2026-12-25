// ============================================================
//  TAGESBERICHT · F4 — LA DICTÉE SUR L'APPAREIL (concept v7 §4 « F2+ », axe T5 §2.4 ; clé CLIENT `tagesbericht:diktat`,
//  en plus de `tagesbericht:modul`).
//
//  LA RÈGLE F POUR LE RAPPORT : le micro n'apparaît QUE si la reconnaissance vocale tourne SUR L'APPAREIL
//  (Web Speech API, `SpeechRecognition.available({ langs, processLocally: true })` rend « available », et
//  l'instance accepte `processLocally = true`), et il l'emploie TOUJOURS, dès le départ — jamais en repli
//  après une erreur, jamais le service en ligne du navigateur. Sinon, aucun bouton. Raison : un rapport parle
//  de chantiers et de collègues (données de tiers) ; confier l'audio au fournisseur du navigateur serait un
//  transfert que la maison ne couvre pas (Art. 28/44 DSGVO).
//
//  ACCORD PROPRE, par appareil, retirable : `localStorage["tagesbericht:diktat"] = "ja"` (pas l'accord de la voix de
//  Josan, `josan:assistent:stimme` : autre finalité, autre contenu). Sans accord, aucun micro ne s'ouvre.
//  AUCUN SON ENVOYÉ NI GARDÉ : ce fichier n'ouvre jamais le micro lui-même (pas de getUserMedia), n'enregistre
//  rien (pas de MediaRecorder, pas de Blob, pas d'AudioContext), n'écrit aucune transcription dans un stockage :
//  le texte reconnu va au seul rappel `onText`, et l'écran le met dans le champ comme une frappe de la personne.
//  Un navigateur qui mentirait sur `processLocally` est hors de portée de l'app (dit dans la fiche).
// ============================================================

/** La clé de l'accord sur cet appareil (concept T5 §2.4 : « accord propre, clé tagesbericht:diktat »). */
import { erlaubt, erlauben } from "../../lib/stimme/erlaubnis1225.js"; import { diktatGeraet, geraetDiktieren } from "./diktatGeraet.js";

export const DIKTAT_ZUSTIMMUNG_KEY = "tagesbericht:diktat";
/** Le texte de l'accord (concept T5 §2.4, mot pour mot). */
export const DIKTAT_ZUSTIMMUNG_TEXT = "Die Spracherkennung läuft nur auf diesem Gerät. Es wird kein Ton gespeichert oder gesendet.";

/** La langue du moteur : TOUJOURS l'allemand (décision du propriétaire, relecture k97p N10) — le rapport s'écrit en
 *  allemand, quelle que soit la langue de l'écran. Aucun paramètre ne la change. */
export const DIKTAT_SPRACHE = "de-DE";

const fenster = () => (typeof window === "undefined" ? null : window);

/** La classe de reconnaissance du navigateur, ou null. */
export function erkennerKlasse(w = fenster()) {
  try { return (w && (w.SpeechRecognition || w.webkitSpeechRecognition)) || null; } catch { return null; }
}

/** Le navigateur SAIT-il reconnaître sur l'appareil ? (la classe porte `available` et `processLocally`) */
function kannLokal(Rek) {
  try { return !!Rek && typeof Rek.available === "function" && !!Rek.prototype && "processLocally" in Rek.prototype; } catch { return false; }
}

/**
 *  LA RECONNAISSANCE LOCALE EST-ELLE PRÊTE pour cette langue ? Vrai SEULEMENT si le navigateur répond « available »
 *  pour `{ langs: [lang], processLocally: true }`. « downloadable », « downloading », « unavailable », une erreur, une
 *  API absente : faux — et l'écran ne montre aucun micro.
 */
export async function lokalBereit({ w = fenster() } = {}) {
  if (diktatGeraet(w)) return true;   // tagesbericht:diktat_geraet_1225 : unser eigener Motor auf dem Gerät
  const Rek = erkennerKlasse(w);
  if (!kannLokal(Rek)) return false;
  try { return (await Rek.available({ langs: [DIKTAT_SPRACHE], processLocally: true })) === "available"; } catch { return false; }
}

/**
 *  LA MÊME QUESTION, POSÉE UNE SEULE FOIS par moteur de la page : la réponse (une promesse) est gardée et rendue
 *  aux appels suivants. Appelée seulement au premier geste de la personne (TagEditor), jamais au montage.
 */
const sondeGemerkt = new WeakMap();
export function lokalBereitEinmal({ w = fenster() } = {}) {
  if (diktatGeraet(w)) return Promise.resolve(true);
  const Rek = erkennerKlasse(w);
  if (!Rek || (typeof Rek !== "function" && typeof Rek !== "object")) return lokalBereit({ w });
  if (!sondeGemerkt.has(Rek)) sondeGemerkt.set(Rek, lokalBereit({ w }));
  return sondeGemerkt.get(Rek);
}

/** L'accord de la personne sur cet appareil : true / false ; null quand le stockage ne répond pas. */
export const zustimmungLesen = (speicher) => erlaubt(speicher, DIKTAT_ZUSTIMMUNG_KEY);

/** Les micros d'un même écran (un par champ) écoutent l'accord ensemble : retiré sous un champ, il l'est partout. */
const zuhoerer = new Set();
/** S'abonner aux changements de l'accord sur cet appareil (cet onglet). Rend la fonction de désabonnement. */
export function zustimmungAbonnieren(fn) {
  if (typeof fn !== "function") return () => {};
  zuhoerer.add(fn);
  return () => { zuhoerer.delete(fn); };
}
const zustimmungMelden = () => { for (const fn of [...zuhoerer]) { try { fn(); } catch { /* un micro ne casse pas les autres */ } } };

/** Donner (ja) ou retirer l'accord. Rend vrai si le stockage l'a pris ; prévient alors tous les micros abonnés. */
export function zustimmungSetzen(speicher, ja) {
  if (!erlauben(speicher, DIKTAT_ZUSTIMMUNG_KEY, ja)) return false;   // 25.12 : voller Speicher : gilt für die Sitzung
  zustimmungMelden();
  return true;
}

/** Le stockage de l'appareil, ou null (banc, navigation privée, stockage refusé). */
export function geraetSpeicher() {
  try { const w = fenster(); return w && w.localStorage ? w.localStorage : null; } catch { return null; }
}

/**
 *  UNE DICTÉE, SUR L'APPAREIL SEULEMENT. Rend `{ stop, verwerfen }` : `stop` termine proprement (le texte final
 *  arrive encore) ; `verwerfen` JETTE — `abort()`, rien de ce qui suit n'est livré, gestionnaires libérés tout de suite.
 *  `onText(text, endgueltig)` reçoit le texte reconnu (provisoire, puis final) ; `onEnde(grund)` la fin :
 *  « ende », « nicht_verfuegbar », « nicht_lokal » (l'instance refuse processLocally : rien n'est démarré),
 *  « nicht_erlaubt » (pas d'accord, ni `team` — l'accord donné pour l'équipe sous la clé diktat_online), « verworfen » (jetée), « fehler:<code> ». Jamais de repli vers le service en ligne.
 */
export function lokalDiktieren({ w = fenster(), speicher = null, onText, onEnde, onZustand, team = false } = {}) {
  const nichts = { stop: () => {}, verwerfen: () => {} };
  const sag = (g) => { if (typeof onEnde === "function") { try { onEnde(g); } catch { /* l'écran ne casse pas la dictée */ } } };
  if (diktatGeraet(w)) { if (team !== true && zustimmungLesen(speicher) !== true) { sag("nicht_erlaubt"); return nichts; } return geraetDiktieren({ w, onText, onEnde, onZustand }); }
  const Rek = erkennerKlasse(w);
  if (!kannLokal(Rek)) { sag("nicht_verfuegbar"); return nichts; }
  if (team !== true && zustimmungLesen(speicher) !== true) { sag("nicht_erlaubt"); return nichts; }   // team : Zustimmung im Team (diktatOnline.teamZustimmung)
  let r;
  try { r = new Rek(); } catch { sag("fehler:start"); return nichts; }
  // processLocally AVANT start, et vérifié : une instance qui ne le garde pas ne démarre jamais.
  try { r.processLocally = true; } catch { /* vérifié juste après */ }
  if (r.processLocally !== true) { sag("nicht_lokal"); return nichts; }
  r.lang = DIKTAT_SPRACHE;
  r.interimResults = true;
  r.continuous = false;
  r.maxAlternatives = 1;
  let fertig = false, still = false;
  const ende = (g) => { if (fertig) return; fertig = true; r.onresult = null; r.onerror = null; r.onend = null; sag(g); };
  r.onresult = (ev) => {
    if (fertig || still) return;
    let text = "", endgueltig = false;
    const res = (ev && ev.results) || [];
    for (let i = (ev && ev.resultIndex) || 0; i < res.length; i++) {
      const x = res[i];
      text += (x && x[0] && x[0].transcript) || "";
      if (x && x.isFinal) endgueltig = true;
    }
    if (typeof onText === "function") { try { onText(text, endgueltig); } catch { /* idem */ } }
  };
  r.onerror = (ev) => ende("fehler:" + String((ev && ev.error) || "unbekannt"));
  r.onend = () => ende("ende");
  try { r.start(); } catch { ende("fehler:start"); return nichts; }
  const stop = () => { if (fertig) return; try { r.stop(); } catch { ende("ende"); } };
  // Jeter : abort() (l'API le prévoit pour abandonner, stop() attendrait le résultat micro ouvert), puis fin
  // immédiate — on n'attend pas un onend que le navigateur pourrait ne jamais émettre.
  const verwerfen = () => { if (fertig) return; still = true; try { r.abort(); } catch { /* fin quand même */ } ende("verworfen"); };
  return { stop, verwerfen };
}
