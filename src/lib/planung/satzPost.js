import { frageOffen } from "../frage.js";
// ============================================================
//  08.10.2026 · Wortlaut 455, lot F — « Il se commande aussi en parlant »
//  (docs/KONZEPT-PLANUNGSASSISTENT-V2.md §9) : « Plane Hanau am Montag, 22 bis
//  6, eine SA und zwei SI » dit au Josan-Assistent ouvre le MÊME brouillon que
//  la phrase tapée dans le Planungsassistent. « Une seule vérité, deux
//  entrées. »
//
//  La boîte aux lettres entre les deux écrans : l'assistant DÉPOSE la phrase,
//  le Planungsassistent la RETIRE une fois (et une seule) à son ouverture, la
//  lit avec `planSatz` et montre son brouillon. Rien n'est écrit dans le plan :
//  « Baustelle anlegen » reste le geste de la personne, par la porte de
//  l'écran. La boîte vit en mémoire et, pour survivre au changement d'écran,
//  dans le stockage de session de l'onglet ; un stockage refusé ne casse rien.
// ============================================================
const SCHLUESSEL = "josan:plan-satz";
// 24.12 (ordre du Chef : « un seul Ja suffit dans Josan ») : la phrase peut porter la marque « le Ja est déjà donné ». Le Planungsassistent lance
// alors lui-même le geste de l'ordre lu, par les portes de l'écran et leurs gardes ; ce qui demande encore une décision reste une question là-bas.
const SCHLUESSEL_JA = "josan:plan-satz-ja";
let briefkasten = null, jaBrief = false;

const sitzung = () => {
  try { return typeof window !== "undefined" && window.sessionStorage ? window.sessionStorage : null; } catch { return null; }
};

/** Dépose la phrase ; rend `true` si elle est déposée. */
export function satzAblegen(text, { ja = false } = {}) {
  const t = String(text == null ? "" : text).trim();
  if (!t) return false;
  briefkasten = t; jaBrief = !!ja;
  const s = sitzung();
  if (s) { try { s.setItem(SCHLUESSEL, t); if (ja) s.setItem(SCHLUESSEL_JA, "1"); else s.removeItem(SCHLUESSEL_JA); } catch { /* la mémoire suffit pour cet onglet */ } }
  for (const fn of [...hoerer]) { try { fn(); } catch { /* un auditeur qui lève ne retient pas la phrase */ } }
  return true;
}

// REPRISE 18.12 (fix:planungspanel_1218) — LE PANNEAU DÉJÀ MONTÉ. Le Planungsassistent ne retirait la phrase qu'à
// son montage : ouvert depuis la page du plan elle-même, l'Assistent déposait une phrase que personne ne lisait avant
// le montage suivant. Sous la clé (AN), le panneau monté s'inscrit ici et, prévenu d'un dépôt, RETIRE lui-même la
// phrase par `satzAbholen` : un seul retrait, jamais deux (le second auditeur trouve la boîte vide). Clé AUS :
// personne ne s'inscrit, la liste reste vide, la boîte se comporte comme hier.
const hoerer = new Set();
/** Inscrit `fn` (appelée sans argument après chaque dépôt) ; rend la désinscription. */
export function satzHoeren(fn) {
  if (typeof fn !== "function") return () => {};
  hoerer.add(fn);
  return () => { hoerer.delete(fn); };
}

/** Retire la phrase déposée (une seule fois), ou rend "". */
export function satzAbholen() { return satzAbholenMitJa().text; }
/** La phrase et sa marque : `{ text, ja }`. Une seule fois, comme `satzAbholen`. */
export function satzAbholenMitJa() {
  let t = briefkasten || "", ja = jaBrief;
  const s = sitzung();
  if (s) {
    try { if (!t) { t = s.getItem(SCHLUESSEL) || ""; ja = s.getItem(SCHLUESSEL_JA) === "1"; } s.removeItem(SCHLUESSEL); s.removeItem(SCHLUESSEL_JA); } catch { /* rien à retirer */ }
  }
  briefkasten = null; jaBrief = false;
  return { text: t, ja: !!t && ja };
}

// Le retour : le Planungsassistent dit à Josan ce que le geste est devenu (`{ getan: true, text }` ou `{ offen: true, text }`).
const ergHoerer = new Set();
export function planErgebnisHoeren(fn) { if (typeof fn !== "function") return () => {}; ergHoerer.add(fn); return () => { ergHoerer.delete(fn); }; }
export function planErgebnisMelden(e) { for (const fn of [...ergHoerer]) { try { fn(e); } catch { /* un auditeur qui lève ne retient rien */ } } }
/** Attend le retour du plan, au plus `ms` (plus longtemps tant qu’une question de l’écran attend sa réponse, 25.12) ; `null` : le plan n'a rien dit (panneau fermé, clé éteinte). */
export function planErgebnisAbwarten(ms = 9000) { return new Promise((res) => { let ab = () => {}, t = 0, mal = 0; const zuSpaet = () => { if (frageOffen() && mal < 12) { mal += 1; t = setTimeout(zuSpaet, Math.max(ms, 12000)); return; } ab(); res(null); }; t = setTimeout(zuSpaet, ms); ab = planErgebnisHoeren((e) => { clearTimeout(t); ab(); res(e || null); }); }); }
