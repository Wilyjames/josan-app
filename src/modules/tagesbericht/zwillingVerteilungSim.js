// ============================================================
//  ZWILLING · « VERTEILUNG ÜBERNEHMEN » (lot T16, M10 04.12) — LA SIMULATION (avant / après la liste VERTEILUNG_1204).
//  Calculé À LA DEMANDE (bouton « Simulieren ») — rien de lourd au rendu de la carte.
//  Le réseau est celui de l'analyse du 04.12 (VERTEILUNG-ANALYSE-1204 §1) : les liens VALIDÉS (D1 « ja »,
//  draht-entscheidungen-20261128.json), les liens Q-E (DRAHT_QE_1202 : S98, S99, F22, F23, F24) et les départs à la main
//  des trois Abläufe Q-E (hand:…). Un lien ende:/schritt: est relayé à la FIN de l'Ablauf source (le jumeau ne relaie qu'en fin).
//  Mesures (mêmes définitions que l'analyse) : par fonction les étapes, Abläufe, Σ Frist, étapes de départ ; la charge de
//  toutes les cascades (un signal de départ chacun) ; l'Einsatzleitung absente toute la période ; absente deux semaines
//  (07.12–18.12, un signal le lundi 07.12, puis un signal une semaine avant) ; ausfallWirkung (Einsatzleitung, Fuhrpark).
//  Pur : n'écrit rien, ne lit rien d'autre que ses arguments et les fichiers du code.
// ============================================================
import { netzBauen, simuliereSignal, ausfallWirkung, SIM_MAX_TIEFE } from "../../lib/zwilling/ablaufNetz.js";
import { DRAHT_VORSCHLAEGE, DRAHT_QE_1202 } from "../../lib/zwilling/drahtVorschlaege.js";
import { draehteMitEntscheidung } from "../../lib/zwilling/verdrahtungKern.js";
import { netzSignalRegeln } from "../../lib/zwilling/signalRegister.js";
import { werktagePlus } from "./ablauf.js";
import D1 from "../../lib/zwilling/draht-entscheidungen-20261128.json";
import { verteilungAnwenden, verteilungStatisch } from "./zwillingVerteilung.js";

export const EL = "einsatzleitung";
export const FU = "fuhrpark_uebergabe";
export const VERTEILUNG_AM = "2026-12-07";
export const VERTEILUNG_FENSTER = Object.freeze({ funktion: EL, von: "2026-12-07", bis: "2026-12-18" });
export const VERTEILUNG_AM_VORHER = "2026-11-30";
/** Les départs à la main des Abläufe Q-E (QE7–QE9 de la fiche Q-E) : un Ablauf démarré par la Leitung. */
const QE_HAND = Object.freeze([
  { id: "QE7", von: "hand:ausschreibung", nach: "ausschreibung_angebot", wirkung: "startet" },
  { id: "QE8", von: "hand:finanzamt", nach: "steuer_finanzamt", wirkung: "startet" },
  { id: "QE9", von: "hand:altfall", nach: "altfall_klaerung", wirkung: "startet" },
]);

function kanten(draehte) {
  const v = [];
  for (const d of draehte) {
    if (d.wirkung && d.wirkung !== "startet") continue;
    const art = d.von.split(":")[0];
    if (art === "ende" || art === "schritt") v.push({ art: "meldet", von: d.von.slice(art.length + 1).split("#")[0], nach: d.von });
    v.push({ art: "startet", von: d.von, nach: d.nach, notiz: d.id });
  }
  const seen = new Set();
  return v.filter((k) => { const key = `${k.art}|${k.von}|${k.nach}`; if (seen.has(key)) return false; seen.add(key); return true; });
}

/** Les liens du réseau de l'analyse (une fois). */
export function verteilungKanten() {
  const ent = Object.entries(D1.entscheidungen).map(([draht_id, e]) => ({ draht_id, ...e }));
  const { geltend } = draehteMitEntscheidung(DRAHT_VORSCHLAEGE, ent);
  return kanten([...geltend, ...DRAHT_QE_1202, ...QE_HAND]);
}

function netzVon(ablaeufe, v) {
  const regeln = netzSignalRegeln().map((r) => ({ ...r, typ: `regel:${r.typ}` }));
  const bekannt = new Set(regeln.map((r) => r.typ));
  for (const k of v) if (k.art === "startet" && !bekannt.has(k.von)) { regeln.push({ typ: k.von, funktion_id: null, aufgabe: null }); bekannt.add(k.von); }
  for (const k of v) if (k.art === "meldet" && !bekannt.has(k.nach)) { regeln.push({ typ: k.nach, funktion_id: null, aufgabe: null }); bekannt.add(k.nach); }
  return netzBauen({ funktionen: [], aufgaben: [], ablaeufe, signalRegeln: regeln, ketten: [], verknuepfungen: v });
}
const startSignale = (netz) => [...new Set(netz.verknuepfungen.filter((k) => k.art === "startet" && !/^(ende|schritt):/.test(k.von)).map((k) => k.von))].sort();
const werktageZwischen = (a, b) => { let n = 0; let d = a; while (d < b) { d = werktagePlus(d, 1); n += 1; if (n > 2000) break; } return n; };

function kaskaden(netz, sig, { am, ausfall = [] }) {
  const last = {}; let geplant = 0; let blockiert = 0; let signaleMitBlockade = 0;
  for (const s of sig) {
    const r = simuliereSignal(netz, { signal: s, am, ausfall });
    if (!r.gueltig) continue;
    for (const [f, n] of Object.entries(r.last || {})) last[f] = (last[f] || 0) + n;
    geplant += r.zeitlinie.filter((z) => z.stand === "geplant").length;
    blockiert += r.blockiert.length; if (r.blockiert.length) signaleMitBlockade += 1;
  }
  return { last, schritteGeplant: geplant, blockierteSchritte: blockiert, signaleMitBlockade };
}

/** Absence BORNÉE (fenêtre [von, bis]) : le parcours du jumeau, une étape de la fonction absente qui commencerait dans la
 *  fenêtre attend le premier jour ouvré après `bis` (même définition que l'analyse). */
function simuliereFenster(netz, { signal, am, fenster = null, tiefe = SIM_MAX_TIEFE }) {
  const abl = new Map(netz.ablaeufe.map((x) => [x.id, x]));
  const startetVon = new Map(); const meldetVon = new Map();
  for (const k of netz.verknuepfungen) {
    const m = k.art === "startet" ? startetVon : k.art === "meldet" ? meldetVon : null;
    if (m) { if (!m.has(k.von)) m.set(k.von, []); m.get(k.von).push(k.nach); }
  }
  let verzoegert = 0; let ende = am;
  const nachFenster = fenster ? werktagePlus(fenster.bis, 1) : null;
  const laufe = (sig, tag, ebene, pfad) => {
    if (ebene >= tiefe) return;
    for (const id of startetVon.get(sig) || []) {
      const x = abl.get(id);
      if (!x || x.archiviert || pfad.includes(id)) continue;
      let d = werktagePlus(tag, 0);
      for (const st of x.schritte) {
        let beginn = d;
        if (fenster && st.funktion_id === fenster.funktion && beginn >= fenster.von && beginn <= fenster.bis) { verzoegert += 1; beginn = nachFenster; }
        d = werktagePlus(beginn, st.frist_werktage);
        if (d > ende) ende = d;
      }
      for (const f of meldetVon.get(id) || []) laufe(f, d, ebene + 1, [...pfad, id]);
    }
  };
  laufe(signal, am, 0, []);
  return { verzoegert, ende };
}
function fensterWirkung(netz, sig, { am, fenster }) {
  let verz = 0; let summe = 0;
  for (const s of sig) {
    const ohne = simuliereFenster(netz, { signal: s, am });
    const mit = simuliereFenster(netz, { signal: s, am, fenster });
    verz += mit.verzoegert; summe += werktageZwischen(ohne.ende, mit.ende);
  }
  return { wartendeSchritte: verz, verschiebungWerktage: summe };
}
function ausfall(netz, f) {
  const w = ausfallWirkung(netz, f);
  return { ablaeufe: w.betroffen.length, schritteDahinter: w.betroffen.reduce((x, b) => x + b.dahinter, 0) };
}

/** Une répartition mesurée. `modelle` : [{ id, schritte: [{ nr, funktion_id, frist_werktage }] }]. */
export function verteilungMessen(modelle, kanten = verteilungKanten()) {
  const ablaeufe = (Array.isArray(modelle) ? modelle : []).filter((m) => m && !m.archiviert && !m.archiviert_am && Array.isArray(m.schritte))
    .map((m) => ({ id: m.id, name: m.id, version: m.version ?? 1, archiviert: false,
      schritte: m.schritte.map((st, i) => ({ nr: st.nr ?? i + 1, funktion_id: st.funktion_id, titel: st.titel ?? "", frist_werktage: Number(st.frist_werktage) || 0 })) }));
  const netz = netzVon(ablaeufe, kanten);
  const sig = startSignale(netz);
  const k = kaskaden(netz, sig, { am: VERTEILUNG_AM });
  const kEL = kaskaden(netz, sig, { am: VERTEILUNG_AM, ausfall: [EL] });
  const kFU = kaskaden(netz, sig, { am: VERTEILUNG_AM, ausfall: [FU] });
  return {
    signale: sig.length,
    statisch: verteilungStatisch(ablaeufe),
    last: k.last, schritteGeplant: k.schritteGeplant,
    anteilProzentEL: k.schritteGeplant ? Math.round((1000 * (k.last[EL] || 0)) / k.schritteGeplant) / 10 : 0,
    ausfallEL: { blockiert: kEL.blockierteSchritte, signale: kEL.signaleMitBlockade, realisiert: kEL.schritteGeplant },
    ausfallFU: { blockiert: kFU.blockierteSchritte, signale: kFU.signaleMitBlockade, realisiert: kFU.schritteGeplant },
    fenster: fensterWirkung(netz, sig, { am: VERTEILUNG_AM, fenster: VERTEILUNG_FENSTER }),
    fensterVorher: fensterWirkung(netz, sig, { am: VERTEILUNG_AM_VORHER, fenster: VERTEILUNG_FENSTER }),
    wirkungEL: ausfall(netz, EL), wirkungFU: ausfall(netz, FU),
  };
}

/** Avant / après la liste, et le résumé chiffré envoyé avec « Übernehmen » (nombres seulement, ≤ 4 000 signes). */
export function verteilungSimulieren(modelle, { stand = null, heute = null } = {}) {
  const t0 = typeof performance !== "undefined" ? performance.now() : 0;
  const kn = verteilungKanten();
  const nach = verteilungAnwenden(modelle);
  const vorher = verteilungMessen(modelle, kn);
  const nachher = verteilungMessen(nach.modelle, kn);
  const ms = typeof performance !== "undefined" ? Math.round(performance.now() - t0) : null;
  const ergebnis = {
    art: "verteilung", von: VERTEILUNG_AM, stichtag: heute || VERTEILUNG_AM, stand,
    el_schritte: [vorher.statisch[EL]?.schritte ?? 0, nachher.statisch[EL]?.schritte ?? 0],
    el_last: [vorher.last[EL] || 0, nachher.last[EL] || 0],
    el_ausfall_blockiert: [vorher.ausfallEL.blockiert, nachher.ausfallEL.blockiert],
    el_2wochen_wartend: [vorher.fenster.wartendeSchritte, nachher.fenster.wartendeSchritte],
    abweichend: nach.abweichend.length,
  };
  return { vorher, nachher, abweichend: nach.abweichend, ergebnis, ms };
}
