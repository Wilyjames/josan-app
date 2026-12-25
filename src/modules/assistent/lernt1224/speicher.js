// WILY LERNT (A5, 24.12.2026) : ce que la firme a appris, lu une fois puis toutes les dix minutes ; ce qui n'a pas été compris part sans nom (lib/assistent/wilyLernt1224.js).
//  Clé `josan:wily_lernt_1224` éteinte : aucun appel, `gelernt()` est vide, rien ne change. Une panne se tait : Wily répond comme avant.
import { schalterAn } from "../../../lib/schalterKarte.js";
import { LERNT_SCHALTER, musterVon, merkbar, gelerntSatz, lernKern } from "../../../lib/assistent/wilyLernt1224.js";

export const lerntAn = () => { try { return schalterAn(LERNT_SCHALTER) === true; } catch { return false; } };
async function echtesRpc(name, args) { const { supabase } = await import("../../../supabase.js"); const { data, error } = await supabase.rpc(name, args); if (error) throw error; return data; }
const NEU_MS = 600000, RUHE_MS = 120000;
let G = new Map(), A = new Map(), am = 0, lauf = null; const eigen = new Map();   // A : die geschriebenen Antworten (josan:wily_trainieren_1225), kern → { text, frage }
/** josan:wily_trainieren_1225 (ZWILLING-SMART-4, 25.12.) : unter jeder Antwort « Falsch verstanden? », und der Schirm « Wily trainieren ». */
export const trainierenAn = () => { try { return lerntAn() && schalterAn("josan:wily_trainieren_1225") === true; } catch { return false; } };
/** Die Zeilen des Servers : zuerst die Firma, dann das Eigene ; die letzte gilt. */
function ordnen(l) { const g = new Map(), a = new Map(); for (const x of l) { if (!x || !x.kern) continue; const k = String(x.kern); g.delete(k); a.delete(k); if (x.antwort) a.set(k, { text: String(x.antwort), frage: x.heisst ? String(x.heisst) : null, eigen: x.eigen === true }); else if (x.heisst) g.set(k, String(x.heisst)); } G = g; A = a; }

/** Lit ce que la firme a appris, si la dernière lecture est vieille. */
export function lerntLaden({ rpc = echtesRpc, jetzt = Date.now, an = lerntAn, neu = false } = {}) {
  if (!an()) return Promise.resolve(); if (lauf) return lauf; if (!neu && am && jetzt() < am) return Promise.resolve();
  lauf = Promise.resolve().then(() => rpc("wily_lernt_lesen", {})).then((l) => { if (Array.isArray(l)) ordnen(l); am = jetzt() + NEU_MS; }, () => { am = jetzt() + RUHE_MS; }).finally(() => { lauf = null; });
  return lauf;
}
/** La phrase apprise pour cette phrase, avec ses noms ; null : rien. Ce que la personne vient de confirmer vaut tout de suite pour elle. */
export function lerntSatz(satz, woerter, { an = lerntAn } = {}) {
  if (!an()) return null; const g = eigen.size ? new Map([...G, ...eigen]) : G; if (!g.size) return null;
  const n = g.get(lernKern(musterVon(satz, woerter).muster)); return n && n.startsWith("⇢") ? `${n} ${String(satz).trim()}` : gelerntSatz(satz, g, woerter);   // « ⇢plan-f1 » : dieselben Worte, als diese Frage gelesen
}
/** Die geschriebene Antwort auf diesen Satz : { text, frage } ; `frage` : der Satz, der die Zahl von heute liest. */
export function lerntAntwort(satz, woerter, { an = trainierenAn } = {}) {
  if (!an() || !A.size) return null; const k = lernKern(musterVon(satz, woerter).muster), a = eigen.has(k) ? null : A.get(k); if (!a) return null;
  return { text: a.text, eigen: a.eigen, frage: a.frage ? (a.frage.startsWith("⇢") ? `${a.frage} ${String(satz).trim()}` : gelerntSatz(satz, new Map([[k, a.frage]]), woerter)) : null };
}
/** Dieselbe Antwort, wie der Faden sie zeigt ; null : keine. Eine Zahl steht nie darin : der Knopf darunter liest sie neu. */
export function lerntFaden(satz, woerter, o = {}) {
  const a = lerntAntwort(satz, woerter, o); return a && { sprache: "de", art: "antwort", saetze: [{ text: a.text, kopf: true }, { text: a.eigen ? "So hast du es mir beigebracht." : "So hat es die Geschäftsführung festgelegt." }], gesten: [], ...(a.frage ? { vorschlaege: [{ text: "Zahlen von heute zeigen", frage: a.frage }] } : {}) };
}
/** « So war es gemeint » : { ok, alle } | { ok: false, grund, wo } | null (aus, Panne). Ohne Ziel und ohne Antwort zählt nur, dass der Satz falsch verstanden wurde. */
export async function lerntLehren({ muster, heisst = null, antwort = null, ziel = null, als = null, kreis = "alle" }, { rpc = echtesRpc, an = trainierenAn } = {}) {
  if (!an()) return null; try { const r = await rpc("wily_lernt_lehren", { p_satz: muster, p_heisst: heisst, p_antwort: antwort, p_ziel: ziel, p_als: als, p_kreis: kreis }); if (r && r.ok && (heisst || antwort)) { eigen.delete(lernKern(muster)); am = 0; await lerntLaden({ rpc, an }); } return r || null; } catch { return null; }
}
/** Was ich gerade gelehrt habe, zurück : für alle (wer regeln darf) oder nur für mich. */
export async function lerntZurueck(muster, alle, { rpc = echtesRpc, an = trainierenAn } = {}) {
  const k = lernKern(muster); try { const r = alle ? await rpc("wily_lernt_setzen", { p_kern: k, p_heisst: null, p_stand: "offen" }) : await rpc("wily_lernt_vergessen", { p_kern: k }); if (r && r.ok) { eigen.delete(k); am = 0; await lerntLaden({ rpc, an }); } return !!(r && r.ok); } catch { return false; }
}
/** Une phrase pas comprise : { ok } | { ok: false, grund } | null (éteint, rien à garder, panne). */
export async function lerntMelden(satz, woerter, { rpc = echtesRpc, an = lerntAn } = {}) {
  if (!an()) return null; const { muster } = musterVon(satz, woerter); if (!merkbar(satz, muster)) return null;
  try { const r = await rpc("wily_lernt_melden", { p_satz: muster, p_heisst: null }); nachreichen(rpc); return r; } catch (e) { behalten(muster, e); return null; }
}
/** Kein Netz, eine Panne : der Satz (ohne Namen) wartet und geht mit dem nächsten mit ; ein Nein des Servers (Recht, Schlüssel) wartet nicht (25.12.). */
const WARTET = []; const behalten = (m, e) => { if (["42501", "55000", "22023"].includes(String((e && e.code) || ""))) { console.warn("wily_lernt: nicht angenommen", e.code); return; } if (WARTET.length < 20) WARTET.push(m); };
async function nachreichen(rpc) { while (WARTET.length) { const m = WARTET[0]; try { await rpc("wily_lernt_melden", { p_satz: m, p_heisst: null }); } catch { return; } WARTET.shift(); } }
/** « Ja, das ist dasselbe » : proposé à l'Administration ; qui a le droit de régler l'apprend tout de suite à toute la firme. */
export async function lerntPaar({ muster, ziel }, { regelt = false, rpc = echtesRpc, an = lerntAn } = {}) {
  if (!an()) return null; eigen.set(lernKern(muster), ziel);
  try { const r = await rpc("wily_lernt_melden", { p_satz: muster, p_heisst: ziel }); if (!r || !r.ok || !regelt) return r || null;
    const s = await rpc("wily_lernt_setzen", { p_kern: lernKern(muster), p_heisst: ziel, p_stand: "gelernt" }); if (s && s.ok) am = 0; return s && s.ok ? { ok: true, alle: true } : r; } catch { return null; }
}
export const lerntListe = ({ rpc = echtesRpc } = {}) => rpc("wily_lernt_liste", {});
export async function lerntSetzen(kern, ziel, stand, { rpc = echtesRpc } = {}) { const r = await rpc("wily_lernt_setzen", { p_kern: kern, p_heisst: ziel || null, p_stand: stand }); if (r && r.ok) { am = 0; eigen.delete(kern); } return r; }
/** Pour les bancs, et quand un autre compte se connecte. */
export function lerntVergessen() { G = new Map(); A = new Map(); am = 0; lauf = null; eigen.clear(); WARTET.length = 0; }
