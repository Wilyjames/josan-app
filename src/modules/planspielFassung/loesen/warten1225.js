// ============================================================
//  JUMEAU-3 (25.12.2026, COORD) — EIN DRUCK IN DER STADT OHNE NETZ WARTET AUF DEM GERÄT UND GEHT DANN VON SELBST RAUS, NIE ZWEIMAL.
//  Avant : sans réseau l'appui partait quand même vers la porte ; la page disait « Keine Verbindung. Ob es geschrieben ist … », et rien ne repartait.
//  Ici : avant d'écrire, une petite demande au serveur. Pas de réponse : rien n'est commencé, l'appui est rangé (lib/warteliste.js, sous le compte).
//  Au retour du réseau, même app rouverte sur un autre écran (data/wartelistenWecken.js), il passe par la MÊME porte, qui relit et juge le droit.
//  Jamais deux fois : avant de commencer, une marque « commencé » est écrite sur l'appareil, sous un verrou commun aux onglets. Un appui déjà
//  commencé ne repart plus : si la réponse s'est perdue, la page le dit, et la relecture montre ce qui est écrit.
//  Même clé que les boutons : zwilling:loest_alles_1224.
// ============================================================
import { beweisLegen } from "../../../components/loesen/erledigt.js";
import { stadtMerken } from "./stadtMerken.js";
import { dossierAn } from "../../../lib/zwilling/loesen/beweis-lauf.js";
import { warteliste } from "../../../lib/warteliste.js";
import { ausfuehren, werJetzt } from "../../../lib/zwilling/loesen/ausfuehren.js";
import { uhr } from "../../../lib/zwilling/loesen/vertrag.js";

export const LOESEN_WARTET = "josan:zwilling:loesen:warten:", ANGEFANGEN = "josan:zwilling:loesen:angefangen:";
/** Ein gewarteter Druck hat sein Ergebnis : { id, r }. empfang.js sagt es der Seite. */
export const LOESEN_DA = "josan:zwilling-geloest";
export const UNKLAR = "Die Verbindung ist beim Senden abgerissen. Ob es geschrieben ist, siehst du hier nach dem nächsten Lesen.";
const PROBE_MS = 6000, TAG = 86400000;
const lager = () => { try { return typeof localStorage === "undefined" ? null : localStorage; } catch { return null; } };
const marke = (id) => { try { return JSON.parse(lager().getItem(ANGEFANGEN + id) || "null"); } catch { return null; } };
const setzen = (id, m) => { try { lager().setItem(ANGEFANGEN + id, JSON.stringify(m)); return true; } catch { return false; } };
/** Les marques d'hier ne servent plus : leur appui n'est plus dans la liste. */
function fegen() { const l = lager(); if (!l) return; try { for (const k of Array.from({ length: l.length }, (_, i) => String(l.key(i)))) if (k.startsWith(ANGEFANGEN) && Date.now() - ((JSON.parse(l.getItem(k)) || {}).am || 0) > TAG) l.removeItem(k); } catch { /* rien à ranger */ } }

let zuletztTot = 0;
/** Trägt das Netz ? Eine kleine Frage an den Server, dieselbe wie lib/netzTraegtWieder.js : im Tunnel hält sich das Telefon für verbunden. */
export async function netzTraegt({ fenster = typeof window === "undefined" ? null : window, frist = PROBE_MS } = {}) {
  if (fenster && fenster.navigator && fenster.navigator.onLine === false) return false;
  const s = fenster && fenster.storage; if (!s || typeof s.aenderungenSeit !== "function") return true; let t;
  const ja = await Promise.race([Promise.resolve().then(() => s.aenderungenSeit(new Date().toISOString())).then(() => true, () => false), new Promise((ok) => { t = setTimeout(() => ok(false), frist); })]).finally(() => clearTimeout(t));
  if (!ja) zuletztTot = Date.now(); else zuletztTot = 0; return ja;
}
/** Sans rien demander : le réseau manquait à l'instant (pour les lectures, qui ne doivent pas dire « nichts da » quand elles n'ont rien lu). */
export const netzFehlt = () => (typeof navigator !== "undefined" && navigator.onLine === false) || Date.now() - zuletztTot < 15000;

const keinNetz = () => Object.assign(new Error("Failed to fetch"), { frist: true });
/** Der Server hat geantwortet (status) : dieses Nein wartet nicht weiter, auch wenn sein Satz « Verbindung » sagt. */
const keinJa = (text) => Object.assign(new Error(text), { status: 400 });
const allein = (id, f) => (typeof navigator !== "undefined" && navigator.locks ? navigator.locks.request(`josan-loesen-${id}`, f) : f());
let bench = {}; /** Pour les bancs : { tun, netz, wer } */ export const wartenBench = (b) => { bench = b || {}; };
const melden = (id, r, ort = "") => { try { window.dispatchEvent(new CustomEvent(LOESEN_DA, { detail: { id, r, ort } })); } catch { /* sans fenêtre */ } };

async function senden(e) {
  if (Date.now() - zuletztTot < 1000 || !await (bench.netz || netzTraegt)()) throw keinNetz(); const wer = (bench.wer || werJetzt)(); if (!wer.drole) throw keinNetz();   // le compte n'est pas encore lu : rien n'est jugé
  return allein(e.id, async () => {
    const m = marke(e.id); if (m) { if (m.nein) throw keinJa(m.nein); if (!m.fertig) { setzen(e.id, { ...m, fertig: 1, nein: UNKLAR }); melden(e.id, { ok: false, getan: [], nicht: [], text: UNKLAR, namen: [], zurueck: null }); throw keinJa(UNKLAR); } return { r: null }; }
    if (!setzen(e.id, { am: Date.now() })) throw keinNetz();   // sans marque, un second envoi serait possible : l'appui reste dans la liste
    const r = await (bench.tun || ausfuehren)({ ursache: e.ursache, loesung: e.loesung, dinge: e.dinge, eingabe: e.eingabe === undefined ? "" : e.eingabe, wer });
    setzen(e.id, { am: Date.now(), fertig: 1, ...(r.ok ? {} : { nein: r.text }) }); const ort = stadtMerken(e.ursache, e.dinge, wer, r, { an: dossierAn }); if (ort) beweisLegen(ort, r); melden(e.id, r, ort);   // la ville est peut-être fermée : Smart relit lui-même, la ville ouverte reprend la relecture
    if (!r.ok) setTimeout(() => { loesenWarten.verwerfen(e.id).catch(() => {}); }, 1500); if (!r.ok) throw keinJa(r.text); return { r };
  });
}
export const loesenWarten = warteliste({ vor: LOESEN_WARTET, verzug: 3000, karte: true, senden, vorab: false });

const gleich = (a, b) => a.loesung === b.loesung && a.dinge.some((x) => b.dinge.some((y) => y.id === x.id));
const satz = (e) => ({ von: e.id, dinge: e.dinge.map((x) => x.id), ...(e.fehler ? { fehler: e.fehler } : { text: `Wartet auf das Netz, ${uhr(new Date(e.am))}` }) });
/** Vor jedem Druck : trägt das Netz, null (er läuft wie immer) ; sonst wartet er → { von, text }. Derselbe Druck wartet nur einmal. */
export async function wartenStatt({ nr, ursache, loesung, dinge, eingabe }) {
  if (await (bench.netz || netzTraegt)()) return null; fegen();
  const e = { id: `${nr}-${Date.now().toString(36)}`, ursache, loesung, dinge, eingabe, am: Date.now() }, da = (await loesenWarten.wartende()).find((x) => !x.fehler && gleich(x, e)); if (da) return satz(da);
  try { const r = await loesenWarten.sendenOderWarten(e); return r && r.wartet ? satz(e) : { von: e.id, text: "" }; } catch { return { nein: "Keine Verbindung. Es wurde nichts geändert, und dieses Gerät kann den Druck nicht aufheben." }; }
}
/** Was für diese Sachen wartet ; ein Nein ist damit gesagt und geht aus der Liste. */
export async function wartetFuer(ursache, dinge) {
  const da = new Set(dinge.map((x) => x.id)), l = (await loesenWarten.wartende()).filter((e) => e.ursache === ursache && e.dinge.some((x) => da.has(x.id)));
  for (const e of l) if (e.fehler) await loesenWarten.verwerfen(e.id); return l.map(satz);
}
/** « Abbrechen » : nur, was noch nicht angefangen hat. → true : es geht nicht mehr raus. */
export const wartenWeg = (id) => allein(id, async () => { if (marke(id)) return false; const da = (await loesenWarten.wartende()).some((e) => e.id === id); return da ? loesenWarten.verwerfen(id) : false; });
