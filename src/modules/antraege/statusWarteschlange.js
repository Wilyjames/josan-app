// ============================================================
//  MA-TELEFON · 23.12.2026 — « Unterwegs / Vor Ort / Feierabend » SANS RÉSEAU.
//  Avant : le geste était perdu (« Status nicht gespeichert »). Ici il attend sur le téléphone, avec SON heure, et part
//  dans l'ordre au retour du réseau (RPC ma_status_nachmelden, 20261223560000 ; le serveur garde le premier geste, donc
//  un envoi répété ne change rien). Un geste appartient au compte qui l'a fait : un autre compte ne l'envoie jamais.
//  Ce que le serveur refuse pour de bon (Schicht stornée, plus au plan) sort de la file. Rien ne va à la paie.
//  Banc : __tests__/ma-telefon-status-warten-1223.test.js, -pglite
// ============================================================
export const STATUS_WARTET_KEY = "josan:ma:status_wartet";
const MAX = 40;
const speicher = () => (typeof localStorage !== "undefined" ? localStorage : null);
export function statusWartende() { try { const l = JSON.parse(speicher().getItem(STATUS_WARTET_KEY) || "[]"); return Array.isArray(l) ? l : []; } catch { return []; } }
const schreiben = (l) => { try { speicher().setItem(STATUS_WARTET_KEY, JSON.stringify(l)); return true; } catch { return false; } };

/** Panne de réseau (rien n'est arrivé) — jamais un refus du serveur, qui porte un code. */
export function netzFehlt(e, nav = typeof navigator !== "undefined" ? navigator : null) {
  if (e && e.code && /^[0-9A-Z]{5}$|^PGRST/.test(String(e.code))) return false;
  if (nav && nav.onLine === false) return true;
  return /failed to fetch|networkerror|network request failed|load failed|fetch failed|timeout|aborted|zeitüberschreitung/i.test(String((e && (e.message || e.name)) || e || ""));
}
/** Garde le geste. VRAI = il est sur le disque du téléphone. */
export function statusParken({ konto, ref, status, am = new Date().toISOString() }) {
  if (!konto || !ref || !status) return false;
  const l = statusWartende();
  if (l.some((x) => x.konto === konto && x.ref === ref && x.status === status)) return true;   // le premier geste garde son heure
  return schreiben([...l, { konto, ref, status, am }].slice(-MAX));
}
let lauf = null;
/** Envoie ce qui attend pour CE compte, dans l'ordre. `rufen(eintrag)` → { error }. Rend le nombre parti. */
export function statusNachsenden({ konto, rufen }) {
  if (lauf) return lauf;
  lauf = (async () => {
    let n = 0;
    for (const x of statusWartende().filter((y) => y.konto === konto)) {
      let r; try { r = await rufen(x); } catch (e) { r = { error: e }; }
      const e = r && r.error;
      if (e && !["22023", "42501"].includes(String(e.code))) break;   // réseau, serveur en panne, porte pas encore posée : le reste attend
      if (e) console.warn("[status] vom Server abgelehnt:", x.status, e.message); else n += 1;
      schreiben(statusWartende().filter((y) => !(y.konto === x.konto && y.ref === x.ref && y.status === x.status)));
    }
    return n;
  })().finally(() => { lauf = null; });
  return lauf;
}
