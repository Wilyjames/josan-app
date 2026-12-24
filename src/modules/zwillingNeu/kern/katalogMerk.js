// ZWILLING NEU — WELCHE REGELN DER SERVER DIESEM PROFIL ZUSÄTZLICH GIBT (23.12.2026). Ein Fakt geht an seine Träger, und nach dem Katalog an weitere Profile ; diese Liste kennt
// nur der Server. Ohne sie weiß das Gerät bei einem eben gemessenen Fakt nicht, ob er hier mitzählt, und die Zahl wartet auf die Antwort. Nach jeder Antwort merkt es sich
// je Regel « kommt » oder « kommt nicht » (nur Namen von Profilen und Regeln). Es ist eine Erinnerung, kein Recht : was der Server danach schickt, gilt, und sie wird berichtigt.
export const MERK = "josan:zwilling_katalog_1223";
const lager = () => { try { return globalThis.localStorage || null; } catch { return null; } };
const wer = (ich) => [...(ich || [])].sort().join(",");
let S = null;   // { wer, r: { regel: bool } }
function von(ich) { const w = wer(ich); if (!S || S.wer !== w) { S = { wer: w, r: {} }; try { const x = JSON.parse(lager().getItem(MERK) || "null"); if (x && x.wer === w && x.r && typeof x.r === "object") S.r = x.r; } catch { /* leer */ } } return S; }
/** true : kommt, false : kommt nicht, undefined : noch nie gesehen. */
export const katalogSagt = (ich, regel) => { const x = von(ich).r[regel]; return typeof x === "boolean" ? x : undefined; };
/** Nach einer Lesung, die auf die eigene Meldung folgt : jeder gemeldete Fakt, den ein anderer trägt, ist darin oder nicht. */
export function katalogLernen(stand, messung) {
  if (!stand || !stand.ich.length || !messung) return;
  const s = von(stand.ich), da = new Set(stand.fakten.map((f) => String(f && f.id).toLowerCase())); let neu = false;
  for (const f of messung.fakten) { if (!f.katalog_id || (f.inhaber || []).some((p) => stand.ich.includes(p))) continue; const x = da.has(`kompass:${f.id}`); if (s.r[f.regel] !== x) { s.r[f.regel] = x; neu = true; } }
  if (neu) try { lager().setItem(MERK, JSON.stringify(s)); } catch { /* kein Platz : beim nächsten Mal wartet die Zahl wieder */ }
}
export function _katalogVergessen() { S = null; }
