// ============================================================
//  V2 · LAGE COMPLÈTE · modell.js (plan 1217, V2-TERRAIN LOT 3) — concept 10.2 (maquette du poste de direction), 2.2,
//  6.1, 6.4–6.6, 13.1, 10.7 « mode expert ». PUR : aucune horloge (jetzt en minutes, passé par l'écran), aucun React.
//  Chaque chiffre vient d'un moteur V2 en prod (zeit/zahlen, zeit/zeitachse, zeit/lage) ou de la Lage elle-même
//  (leitstandRechnen : kette, einsaetze) ; une valeur sans source dit « nicht gemessen » / « nicht gelesen », jamais 0.
//  La paie n'est pas lue : le maillon 6 « Freigegeben » est dit sans être lu.
// ============================================================
import { GLIEDER, bedarfsDeckung, planBestaetigung, einsatzBereitschaft, dokumentDeckung, reihenfolge } from "../../zeit/zahlen.js"; import { lageFreigabeAn } from "./freigabe1221.js"; import { fehltText, fehltTitel } from "./fehltWort1224.js";
import { gliedKlar } from "../../../zwillingRegler/leitstand/lageKlar1223.js"; import { HORIZONTE, horizontVon } from "../../zeit/zeitachse.js"; import { zuPruefenAn, dienstGruppen } from "./zuPruefen1220.js";   // C3 n°70 L2 : fix:v2_lage_zu_pruefen_1220 (AUS : les groupes d'avant, à l'octet)
import { einFensterAn } from "../../../../lib/einFenster1222.js"; import { bestaetigungsLuecke } from "../../zeit/lage.js"; import { fermetureGruppen } from "./gruppen4.js";   // A49 (fix:v2_fermeture_1219), AUS
import { berlinMinuten, istIsoTag, stundenText } from "../../kern/zeit.js"; import { basisText } from "./basisAuftrag1220.js";   // C3 n°70 : concept:v2_basis_auftrag_1220 (AUS : « Basis Plan » à l'octet)
import { ortStattKennung, dokumentUngelesen, postenOffenText } from "../ohneIdNull.js"; /* K-OHNE-ID-NULL (concept:v2_ohne_id_null_1219 ; AUS : à l'octet) */ import { lageNullAn, bereitschaftUnbestimmt, horizontGelesen } from "./lageNull1219.js"; import { planPostenAn, planZusatz, planZugeteilt, rechnungStand } from "./planPosten1219.js";   /* R2 R-6 (19.12) : echte AN → les postes du PLAN, pas `fehlend` */   // ROUGES 19.12 : fix:v2_lage_null_1219 (AUS = calcul d'avant)

const R1 = (x) => Math.round(x * 10) / 10;
const de = (x) => R1(x).toLocaleString("de-DE", { maximumFractionDigits: 1 });
const quoteText = (k) => (k && k.quote && k.quote.zustand === "gemessen" ? k.quote.text : "nicht gemessen");

export const MODI = Object.freeze([
  { key: "festgestellt", text: "Festgestellt" },
  { key: "prognose", text: "Prognose" },
  { key: "simulation", text: "Simulation" },
]);
export const GRUPPEN = Object.freeze([
  { key: "blockiert", zustand: "nicht_moeglich", text: "nicht möglich" },
  { key: "fragil", zustand: "zu_bestaetigen", text: "fragil" },
  { key: "bereit", zustand: "bereit", text: "bereit" },
]);
export const SIMULATION_BAND = "Simulation · keine Änderungen am Einsatzplan";
const MIN = (v) => (v && v.segment && Number.isFinite(v.segment.von) ? v.segment.von : null);

/** Les Baustellen du périmètre (pour « Unternehmen ▾ ») : triées, uniques. */
export const perimeterListe = (verdikte = []) => [...new Set(verdikte.map((v) => String(v.baustelle || "—")))].sort();

/**
 * La liste des Einsätze : filtre du mode (festgestellt = commencé ; prognose = à venir), du périmètre (APRÈS le calcul :
 * un filtre d'affichage ne libère rien), groupes et compteurs, ordre expliqué (6.5 `reihenfolge`).
 */
export function einsatzListe(verdikte = [], { modus = "prognose", jetzt = null, baustelle = "", fermeture = false } = {}) {
  const imModus = (v) => {
    const m = MIN(v);
    if (m == null || !Number.isFinite(jetzt) || modus === "simulation") return true;
    return modus === "festgestellt" ? m <= jetzt : m > jetzt;
  };
  const liste = (Array.isArray(verdikte) ? verdikte : []).filter((v) => v && v.id && imModus(v) && (!baustelle || v.baustelle === baustelle));
  const rang = { nicht_moeglich: 2, zu_bestaetigen: 1, bereit: 0 };
  const geordnet = reihenfolge(liste.map((v) => ({ ...v, unumkehrbarAb: MIN(v), abweichung: rang[v.zustand] || 0 })), Number.isFinite(jetzt) ? jetzt : 0);
  const gruppen = fermeture === true ? fermetureGruppen(geordnet) : GRUPPEN.map((g) => ({ ...g, eintraege: geordnet.filter((v) => v.zustand === g.zustand) }));
  return ((gr) => ({ gruppen: gr, zaehler: Object.fromEntries(gr.map((g) => [g.key, g.eintraege.length])), gesamt: liste.length, leer: liste.length === 0 }))(zuPruefenAn() ? dienstGruppen(geordnet) : gruppen);   // C3 n°70 L2 : AN → les quatre groupes du concept 1.2 + Lösungsweg
}

const dauerText = (min) => {
  const h = Math.floor(min / 60), m = min % 60;
  return h >= 48 ? `${Math.round(h / 24)} Tage` : h ? `${h} Std.${m ? ` ${m} Min.` : ""}` : `${m} Min.`;
};

/** Le volet « Ausgewählte Entscheidung » d'un verdict. */
export function entscheidung(v, { jetzt = null } = {}) {
  if (!v) return null;
  const m = MIN(v), ende = v.segment && Number.isFinite(v.segment.bis) ? v.segment.bis : null;
  let frist;
  if (m == null || !Number.isFinite(jetzt)) frist = "nicht gelesen";
  else if (jetzt < m) frist = `noch ${dauerText(m - jetzt)} bis Schichtbeginn`;
  else if (ende != null && jetzt < ende) frist = "Schicht läuft";
  else frist = "Schicht vorbei";
  return {
    id: v.id, kurz: v.kurz || "", zustand: v.zustand, ort: String(v.baustelle || "—"), zeit: String(v.tag || ""), team: String(v.team || ""),
    rolle: Array.isArray(v.fehlend) && v.fehlend.length ? fehltText(v.fehlend) : "keine Rolle offen", rolleTitel: fehltTitel(v.fehlend || []),
    frist, regel: v.regel || "", gruende: (Array.isArray(v.gruende) ? v.gruende : []).map((x) => (x && typeof x === "object" ? String(x.text || "").trim() : x)).filter(Boolean),   // 25.12 : un motif arrive en phrase ou en { code, text } (widerspruchLage.js) ; l'écran n'écrit que des phrases
    quellen: Object.entries(v.quellen || {}).map(([k, s]) => ({ k, s: s === "gelesen" ? "gelesen" : "nicht gelesen" })),
    zustaendig: v.zustaendig ? String(v.zustaendig) : "noch nicht benannt",
  };
}

/**
 * Les sept maillons (6.1) à partir de la chaîne de la Lage : valeur ou « nicht gemessen » ; le 6 (Freigegeben) n'est JAMAIS lu.
 * Maillon 2 : postes ouverts et équipes complètes, tirés des verdicts (fehlend), séparés des heures.
 */
export function kette7(kette, verdikte = []) {
  const gl = kette && Array.isArray(kette.glieder) ? kette.glieder : [];
  const finde = (nr) => gl.find((x) => x && x.nr === nr) || null;
  const offen = verdikte.reduce((s, v) => s + (Array.isArray(v.fehlend) ? v.fehlend.reduce((a, f) => a + (parseInt(String(f), 10) || 0), 0) : 0), 0);
  const voll = verdikte.filter((v) => Array.isArray(v.fehlend) && v.fehlend.length === 0).length;
  return GLIEDER.map((g) => {
    if (g.nr === 6 && !lageFreigabeAn()) return { nr: 6, label: g.label, wert: "nicht gelesen", zusatz: "kein Lohn im Zwilling", gemessen: false };   // fix:v2_lage_freigabe_1221 AN : le maillon 6 de l'hôte, comme les autres
    const x = finde(g.nr);
    const gem = !!(x && x.gemessen === true && Number.isFinite(Number(x.wirksam))); const off = gem && einFensterAn() && Number(x.offen) > 0 ? Math.min(Number(x.offen), Number(x.wirksam)) : 0;   // PLAN 1222 : prouvé d'abord, l'ouvert à part (« 45 Std. (30 Std. offen) »), comme le Leitstand et la ville
    const kl = gem ? null : gliedKlar(x, (n) => `${de(n)} Std.`); const zus = g.nr === 2 && verdikte.length ? (planPostenAn() ? planZusatz(verdikte) : `${postenOffenText(offen, `Posten offen: ${offen}`)} · Teams vollständig: ${voll} von ${verdikte.length}`) : "";
    return { nr: g.nr, label: g.label, wert: gem ? `${de(Number(x.wirksam) - off)} Std.${off ? ` (${de(off)} Std. offen)` : ""}` : kl ? kl.wert : "nicht gemessen", zusatz: zus || (kl ? kl.kurz : ""), ...(kl ? { klar: true } : {}), gemessen: gem, geschaetzt: !!(x && x.geschaetzt) };
  });
}

/**
 * Le bloc « 69 Std. noch zu klären » par Schicht (E1-080, 219) : `einsaetze` de la Lage ({ sid, iso, stunden, baustelle,
 * geplant, stufen: {3: bestätigt} }). Überfällig = Schicht d'un jour passé, toujours sans réponse.
 */
export function offeneSchichten(einsaetze, { heute = "" } = {}) {
  if (!Array.isArray(einsaetze)) return { gelesen: false, offen: [], ueberfaellig: 0, faellig: null, gesamt: null };
  const geplant = einsaetze.filter((x) => x && x.geplant && Number.isFinite(Number(x.stunden)));
  const schichten = geplant.map((x) => ({
    id: String(x.sid || ""), stunden: Number(x.stunden), stand: x.stufen && x.stufen[3] ? "bestaetigt" : "offen",
    ueberfaellig: !!(istIsoTag(heute) && istIsoTag(x.iso) && x.iso < heute), iso: x.iso, baustelle: String(x.baustelle || "—"),
  }));
  const l = bestaetigungsLuecke(schichten);
  const jetzt = istIsoTag(heute) ? berlinMinuten(heute, "00:00") : null;
  const pb = planBestaetigung(schichten.map((s) => ({ stunden: s.stunden, bestaetigt: s.stand === "bestaetigt", beginn: istIsoTag(s.iso) ? berlinMinuten(s.iso, "00:00") : null })), Number.isFinite(jetzt) ? jetzt - 1 : -Infinity);
  const offen = schichten.filter((s) => s.stand === "offen").sort((a, b) => (a.iso < b.iso ? -1 : a.iso > b.iso ? 1 : a.baustelle < b.baustelle ? -1 : 1))
    .map((s) => ({ id: s.id, iso: s.iso, baustelle: s.baustelle, stunden: `${de(s.stunden)} Std.`, ueberfaellig: s.ueberfaellig }));
  return { gelesen: true, offen, ueberfaellig: l.ueberfaellig, faellig: quoteText(pb.faellig), gesamt: quoteText(pb.gesamt) };
}

/** Les indicateurs (6.4) à côté des taux : Bedarfsdeckung « Basis Plan », Einsatzbereitschaft, Dokumentdeckung. */
export function kennzahlen(verdikte = [], { ungelesen = false } = {}) {
  const std = (v) => (v.segment && Number.isFinite(v.segment.von) && Number.isFinite(v.segment.bis) ? (v.segment.bis - v.segment.von) / 60 : 0);
  const mitZeit = verdikte.filter((v) => std(v) > 0);
  const nichtGelesen = (v) => Object.values(v.quellen || {}).some((s) => s !== "gelesen");
  if (!mitZeit.length) return [
    { key: "bedarf", name: "Bedarfsdeckung", wert: "nicht gemessen", basis: basisText("Basis Plan") },
    { key: "bereitschaft", name: "Einsatzbereitschaft", wert: "nicht gemessen", basis: "" },
    { key: "dokument", name: "Dokumentdeckung", ...dokumentUngelesen(ungelesen, { wert: "nicht gemessen", basis: "" }) }];
  const gesamt = mitZeit.reduce((s, v) => s + std(v), 0);
  const zugeteilt = mitZeit.filter((v) => !(Array.isArray(v.fehlend) && v.fehlend.length)).reduce((s, v) => s + std(v), 0);
  const bd = bedarfsDeckung({ zugeteiltZulaessig: zugeteilt, festBestellt: gesamt, quelleUnabhaengig: false });
  const eb = einsatzBereitschaft(mitZeit.map((v) => ({ stunden: std(v), alleBedingungenGeprueft: v.zustand === "bereit", teilteam: Array.isArray(v.fehlend) && v.fehlend.length > 0, quelleUnbekannt: nichtGelesen(v) })));
  const dd = dokumentDeckung(verdikte.map((v) => ({ bestimmbar: !nichtGelesen(v) })));
  return [
    { key: "bedarf", name: "Bedarfsdeckung", wert: planPostenAn() ? ((pz) => (pz == null ? "nicht gemessen" : quoteText(bedarfsDeckung({ zugeteiltZulaessig: pz, festBestellt: gesamt, quelleUnabhaengig: false }))))(planZugeteilt(mitZeit, std)) : quoteText(bd), basis: basisText(bd.basis) },
    { key: "bereitschaft", name: "Einsatzbereitschaft", wert: lageNullAn() && bereitschaftUnbestimmt(eb) ? "nicht gemessen" : quoteText(eb), basis: planPostenAn() && lageNullAn() && bereitschaftUnbestimmt(eb) ? "" : `${de(eb.teilteams)} Std. Teilteams · ${de(eb.quelleUnbekannt)} Std. Quelle unbekannt` },   // R2 (COORD) : non mesuré → la ligne entière
    { key: "dokument", name: "Dokumentdeckung", wert: planPostenAn() && lageNullAn() && !(dd.zaehler.wert > 0) ? "nicht gemessen" : quoteText(dd), basis: planPostenAn() && lageNullAn() && !(dd.zaehler.wert > 0) ? "" : `${dd.zaehler.wert} von ${dd.nenner.wert} Einsätzen bestimmbar` },   // R2 (QUELLEN ②) : aucun Einsatz bestimmbar (source non lue) → « nicht gemessen »
  ];
}

const HZ_TEXT = ["Historie", "Jetzt", "24 Std.", "7 Tage", "30 Tage", "90 Tage"];   // dans l'ordre de HORIZONTE (zeitachse.js)
/** La frise (13.1) : chaque horizon, le nombre d'Einsätze qui y tombent ; au-delà de la semaine lue : « nicht gelesen ». */
export function zeitleiste(verdikte = [], { jetzt = null, bis = null, historie = false } = {}) {
  const n = {};
  for (const v of verdikte) { const m = MIN(v); if (m != null && Number.isFinite(jetzt)) { const k = horizontVon(m, jetzt); n[k] = (n[k] || 0) + 1; } }
  const gelesenBis = Number.isFinite(bis) && Number.isFinite(jetzt) ? bis - jetzt : null;
  return HORIZONTE.map((h, i) => {
    const vorher = i > 1 ? HORIZONTE[i - 1].bis : 0;
    const gelesen = lageNullAn() ? horizontGelesen({ key: h.key, vorher, gelesenBis, anzahl: n[h.key] || 0, historie }) : (h.key === "vergangen" || h.key === "jetzt" || gelesenBis == null || gelesenBis > vorher);
    return { key: h.key, text: HZ_TEXT[i] || h.key, genau: h.genau, anzahl: gelesen ? n[h.key] || 0 : null, gelesen };
  });
}

/** Le mode expert (10.7) : versions, règles appliquées, délais de lecture, objets ayant servi au calcul. */
export function experte({ kopf = null, quellen = {}, verdikte = [], kopie = true, stand = "", rechnungAm = null } = {}) {   // R2 R-8 : rechnungAm = minute du calcul (echte AN)
  const regeln = [
    "„bereit“ nur, wenn alle Pflichtquellen gelesen sind",
    "Ein Team ist unteilbar: fehlt eine Funktion, ist das ganze Team verhindert",
    "Stunden werden einmal gezählt (Vereinigung der Zeitfenster)",
    "Jede Nacht wird einzeln geprüft",
    "Lohn wird nicht gelesen und nicht freigegeben",
  ];
  return {
    version: kopie ? "Kopie · Referenz 17.2 (erfunden)" : planPostenAn() ? rechnungStand(rechnungAm) : `Rechnung ${kopf && kopf.rechnungsId ? kopf.rechnungsId : "nicht gelesen"}`, ...(!kopie && planPostenAn() && kopf && kopf.rechnungsId ? { rechnungId: kopf.rechnungsId } : {}),
    fenster: kopf && kopf.von ? `${kopf.von} – ${kopf.bis}` : "nicht gelesen",
    stand: stand || (kopf && kopf.datum) || "nicht gelesen",
    regeln,
    quellen: Object.entries(quellen || {}).map(([k, s]) => ({ k, s: s === "gelesen" ? "gelesen" : "nicht gelesen" })),
    objekte: verdikte.map((v) => (planPostenAn() ? `${v.baustelle || "ein Einsatz"} · ${v.tag || ""}`.replace(/ · $/, "") : ortStattKennung(v, `${v.kurz || v.id} · ${v.baustelle} · ${v.tag || ""}`.trim()))),   // R2 (QUELLEN ①) : echte AN → aucune Kennung en texte
  };
}

export { stundenText };
