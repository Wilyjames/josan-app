// ============================================================
//  MA-TELEFON · 23.12.2026 — « Unterwegs / Vor Ort / Feierabend » SANS RÉSEAU.
//  Avant : le geste était perdu (« Status nicht gespeichert »). Ici il attend sur le téléphone, avec SON heure, et part
//  dans l'ordre au retour du réseau (RPC ma_status_nachmelden, 20261223560000 ; le serveur garde le premier geste, donc
//  un envoi répété ne change rien). Un geste appartient au compte qui l'a fait : un autre compte ne l'envoie jamais.
//  MA-1 23.12.2026 (D20) : une arrivée ou une fin de travail que le serveur refuse ne disparaît plus. Elle reste ici avec le motif
//  (`abgelehnt`), l'écran le dit au lieu d'un « ✓ », et elle repart à chaque essai. Seul un « Unterwegs » refusé sort. Rien ne va à la paie.
//  Banc : __tests__/ma-telefon-status-warten-1223.test.js, -pglite
// ============================================================
export const STATUS_WARTET_KEY = "josan:ma:status_wartet";
const MAX = 40;
const speicher = () => (typeof localStorage !== "undefined" ? localStorage : null);
function alle() { try { const l = JSON.parse(speicher().getItem(STATUS_WARTET_KEY) || "[]"); return Array.isArray(l) ? l : []; } catch { return []; } }
/** Z3 26.12 (netz:nicht_warten_1226) — les gestes rangés AVANT leur envoi, dont cette page attend encore la réponse : sur le téléphone, mais ni « wartet auf Netz » à l'écran,
 *  ni envoyés une seconde fois. L'app fermée, la page suivante ne connaît plus cette liste : ils y attendent comme les autres et partent. */
const NEU = new Set(), neuesWort = (x) => `${x.konto}|${x.ref}|${x.status}`;
export function statusWartende() { const l = alle(); return NEU.size ? l.filter((x) => !NEU.has(neuesWort(x))) : l; }
const horcher = new Set();
export const aufStatusWartende = (f) => { horcher.add(f); return () => horcher.delete(f); };
export const statusWartendeRoh = () => { try { return NEU.size ? JSON.stringify(statusWartende()) : speicher().getItem(STATUS_WARTET_KEY) || ""; } catch { return ""; } };
const sagen = () => horcher.forEach((f) => { try { f(); } catch { /* un écran en moins, le geste est gardé */ } });
export const statusNeu = (x) => { NEU.add(neuesWort(x)); };
/** La page n'attend plus la réponse : le geste est « en attente » comme les autres. */
export const statusNichtMehrNeu = (x) => { if (NEU.delete(neuesWort(x))) sagen(); };
const schreiben = (l) => { try { speicher().setItem(STATUS_WARTET_KEY, JSON.stringify(l)); } catch { return false; } sagen(); return true; };
const TAG = 86400000, NACHMELDEN_TAGE = 3, SICHTBAR_TAGE = 14;   // 3 jours : la limite de ma_status_nachmelden
const alter = (x) => (Date.now() - new Date(x.am).getTime()) / TAG;
const gleich = (x) => (y) => y.konto === x.konto && y.ref === x.ref && y.status === x.status;

/** Panne de réseau (rien n'est arrivé) — jamais un refus du serveur, qui porte un code. */
export function netzFehlt(e, nav = typeof navigator !== "undefined" ? navigator : null) {
  if (e && e.code && /^[0-9A-Z]{5}$|^PGRST/.test(String(e.code))) return false;
  if (nav && nav.onLine === false) return true;
  return /failed to fetch|networkerror|network request failed|load failed|fetch failed|timeout|aborted|zeitüberschreitung/i.test(String((e && (e.message || e.name)) || e || ""));
}
/** Garde le geste. VRAI = il est sur le disque du téléphone. */
export function statusParken({ konto, ref, status, am = new Date().toISOString(), abgelehnt = null }) {
  if (!konto || !ref || !status) return false;
  const l = alle();
  if (abgelehnt && NEU.has(neuesWort({ konto, ref, status }))) return schreiben(l.map((x) => (gleich({ konto, ref, status })(x) ? { ...x, abgelehnt } : x)));
  if (l.some((x) => x.konto === konto && x.ref === ref && x.status === status)) return true;   // le premier geste garde son heure
  return schreiben([...l, { konto, ref, status, am, ...(abgelehnt ? { abgelehnt } : {}) }].slice(-MAX));
}
/** A4 24.12 (ma:netz_stumm_1223) — les gestes gardés PENDANT cette page, donc de ce compte : leur attente se dit en haut de l'écran. */
const HIER = new Set(), schluessel = (x) => `${x.konto}|${x.ref}|${x.status}`;
export const statusHierMerken = (x) => { HIER.add(schluessel(x)); };
export const statusHierWartend = () => (HIER.size ? statusWartende().filter((x) => !x.abgelehnt && HIER.has(schluessel(x))) : []);
/** Le serveur a répondu « oui » après coup : le geste n'attend plus. */
export function statusAngekommen(x) { HIER.delete(schluessel(x)); NEU.delete(neuesWort(x)); if (alle().some(gleich(x))) schreiben(alle().filter((y) => !gleich(x)(y))); }
let lauf = null;
/** Envoie ce qui attend pour CE compte, dans l'ordre. `rufen(eintrag)` → { error }. Rend le nombre parti. */
export function statusNachsenden({ konto, rufen }) {
  if (lauf) return lauf;
  lauf = (async () => {
    let n = 0;
    for (const x of statusWartende().filter((y) => y.konto === konto)) {
      const raus = () => schreiben(alle().filter((y) => !gleich(x)(y)));
      if (x.abgelehnt && alter(x) > NACHMELDEN_TAGE) { if (alter(x) > SICHTBAR_TAGE) raus(); continue; }   // le serveur n'en veut plus : on le dit encore, on ne redemande pas
      let r; try { r = await rufen(x); } catch (e) { r = { error: e }; }
      const e = r && r.error;
      if (e && !["22023", "42501"].includes(String(e.code))) break;   // réseau, serveur en panne, porte pas encore posée : le reste attend
      if (!e) { n += 1; raus(); continue; }
      console.warn("[status] vom Server abgelehnt:", x.status, e.message);
      if (x.status === "unterwegs") raus();
      else schreiben(alle().map((y) => (gleich(x)(y) ? { ...y, abgelehnt: String(e.message || "abgelehnt") } : y)));
    }
    return n;
  })().finally(() => { lauf = null; });
  return lauf;
}
