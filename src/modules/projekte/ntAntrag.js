// ============================================================
//  T51 · W5 — LE NT-ANTRAG, fonction PURE (M1.ba-01, 12.11.2026).
//  Plan : docs/T51-W5-PLAN.md (branche m1/t51-nachtrag-1112), décisions M1 10:04Z (§8) ; E11 du propriétaire (M1 10:58Z) : date figée au 1er PDF.
//  Source : docs/NACHTRAG-TRACKER-SPEC.md §5 (formulaire) et §9.8 (formules), feuille « NT-Antrag ».
//
//  Ce module NE LIT RIEN et N'ÉCRIT RIEN : ni stockage, ni horloge (`heute` est fourni).
//  Les grandeurs qui viennent d'autres wagons arrivent EN PARAMÈTRES, sans être recalculées ici :
//    · par position : `vorschlag` (R, NT-Vorschlag Menge, W4), `bedarf` (W, NT-Bedarf bis Projektende, W4),
//      `restAnteil` (% Rest, W2 / E14), `status` (OK / Achtung / Alarm / Erschöpft, W2) ;
//    · pour le Los : `budget` { bisher, rest, restAnteil, status } (G4–G7, W2 / W6) ;
//    · `mwst` (Parameter D7, W6 ; défaut 0,19).
//  Il est éteint avec le Tracker : rien ne l'appelle sous read_from["projekte:nachtrag_tracker"] ≠ "an".
// ============================================================
import { zahlAusDe } from "../../lib/format.js";

/** L'interrupteur de tout T51 (le même que TRACKER_SCHALTER de pj/tracker.js, W2) : "an" → le NT-Antrag ; absent → l'app d'avant. */
export const NT_ANTRAG_SCHALTER = "projekte:nachtrag_tracker";
export const NT_ANTRAG_MWST_STANDARD = 0.19;
/** La note B34 de la feuille, mot pour mot (SPEC §5). */
export const NT_ANTRAG_HINWEIS = "Vorschlag = größerer Wert aus Schwellen-Vorschlag (Rest wieder auf Ziel-Anteil) und Prognose-Bedarf bis Projektende.";
/** Décision M1 10:04Z (§8-1) : une Menge saisie à 0 REFUSE la position. */
export const NT_ANTRAG_NULL_TEXT = "Menge 0 – kein Nachtrag";
export const NT_ANTRAG_EINGABE_FEHLER = "Menge NT: Zahl ≥ 0 eingeben";

// arrondi commercial au centime (0,005 → 0,01), sans l'erreur binaire : 270,465 × 100 = 27046,4999… en flottant
const R2 = (x) => { const n = Number(x) || 0; const a = Math.round(Number(`${Math.abs(n)}e2`)) / 100; return n < 0 ? -a : a; };
const R3 = (x) => Math.round((Number(x) || 0) * 1000) / 1000;
const num = (x) => { const n = Number(x); return Number.isFinite(n) ? n : 0; };
const clean = (x) => (x == null ? "" : String(x).trim());
const ganzPositiv = (x) => { const n = Number(x); return Number.isFinite(n) && n > 0 ? Math.ceil(n - 1e-9) : 0; };
const nrKey = (x) => clean(x);
const oder = (x) => clean(x) || "—";

/** La saisie K d'une position : `{ wert, fehler }`. Vide → wert null (on prend J) ; 0 → 0 (refus) ; négatif ou texte → fehler. */
export function ntEingabe(roh) {
  if (roh == null || clean(roh) === "") return { wert: null, fehler: null };
  const z = zahlAusDe(roh);
  if (z == null || !Number.isFinite(z) || z < 0) return { wert: null, fehler: NT_ANTRAG_EINGABE_FEHLER };
  return { wert: R3(z), fehler: null };
}

/** La date du Antrag (E11, décision du propriétaire) : figée dès le premier PDF généré (antragDatum) ; sinon le jour fourni, provisoire. */
export function ntAntragDatum(nachtrag, heute) {
  const n = nachtrag || {};
  return clean(n.antragDatum) ? { datum: clean(n.antragDatum).slice(0, 10), vorlaeufig: false }
    : { datum: clean(heute).slice(0, 10), vorlaeufig: true };
}

/**
 * Le NT-Antrag d'UN Los.
 * @param projekt   { vertrag: { auftraggeber, vergabeNr, massnahme } }
 * @param los       { id, projektNr, titel, bestellNr, zeitraum: { von, bis } }
 * @param stand     losStand(los, ctx) — positions dans l'ordre du LV : { nr, kurztext, einheit, preis, soll, ist, rest }
 * @param tracker   { mwst, budget: { bisher, rest, restAnteil, status }, positionen: { [nr]: { vorschlag, bedarf, restAnteil, status } } }
 * @param eingaben  { [nr]: saisie K brute }
 * @param nachtrag  le Nachtrag enregistré s'il existe (nr, nrKunde, status, antragDatum)
 * @param heute     "YYYY-MM-DD", fourni par l'appelant (jamais lu ici)
 * @param nachtragNr le n° affiché par l'écran (Nachtrag-Modell : NT-<Los>-NNN, D10) ; vide = n° de l'app (M10-C5 D4)
 */
export function ntAntrag({ projekt = {}, los = {}, stand = {}, tracker = {}, eingaben = {}, nachtrag = null, nrKunde = "", heute = "", nachtragNr = "" } = {}) {
  const v = (projekt && projekt.vertrag) || {};
  const tp = (tracker && tracker.positionen) || {};
  const mwstSatz = tracker && tracker.mwst != null && Number.isFinite(+tracker.mwst) ? +tracker.mwst : NT_ANTRAG_MWST_STANDARD;
  const d = ntAntragDatum(nachtrag, heute);
  const zr = (los && los.zeitraum) || {};

  const zeilen = ((stand && stand.positionen) || []).map((p) => {
    const nr = nrKey(p.nr), t = tp[nr] || {};
    const preis = num(p.preis), soll = num(p.soll), ist = num(p.ist), rest = num(p.rest);
    const vorschlag = Math.max(ganzPositiv(t.vorschlag), ganzPositiv(t.bedarf));      // J = max(R, W)
    const e = ntEingabe(eingaben ? eingaben[nr] : null);                            // K
    const refus = e.wert === 0;
    const antrag = refus ? 0 : (e.wert != null ? e.wert : vorschlag);                // L = K sinon J (K = 0 : refus)
    return {
      nr, kurztext: clean(p.kurztext), einheit: clean(p.einheit), preis,
      soll, ist, rest,
      restAnteil: t.restAnteil != null ? +t.restAnteil : (soll > 0 ? rest / soll : null),
      status: clean(t.status),
      vorschlag, eingabe: e.wert, fehler: e.fehler,
      refus: refus ? NT_ANTRAG_NULL_TEXT : null,
      antrag, betrag: R2(preis * antrag),                                            // M = D × L
      beantragt: antrag > 0,
    };
  });

  const netto = R2(zeilen.reduce((s, z) => s + z.betrag, 0));                         // M33
  const mwst = R2(netto * mwstSatz);                                                 // M34
  const b = (tracker && tracker.budget) || {};
  const bisher = R2(num(b.bisher));
  return {
    kopf: {
      los: [clean(los.projektNr), clean(los.titel)].filter(Boolean).join(" · ") || "—",
      auftraggeber: oder(v.auftraggeber), vergabeNr: oder(v.vergabeNr), massnahme: oder(v.massnahme),
      projektNr: oder(los.projektNr), projekt: oder(los.titel), bestellNr: oder(los.bestellNr),
      zeitraum: { von: clean(zr.von), bis: clean(zr.bis) },                         // C12 : le Zeitraum DU LOS
      nachtragNr: clean(nachtragNr) || clean(nachtrag && nachtrag.ntNr) || clean(nachtrag && nachtrag.nr) || null,   // M10-C5 D4 : le n° du modèle d'abord
      nrKunde: clean(nrKunde) || clean(nachtrag && nachtrag.nrKunde) || null,       // E10
      datum: d.datum, datumVorlaeufig: d.vorlaeufig,                                  // E11 (propriétaire) : figée au 1er PDF
    },
    budget: { bisher, rest: R2(num(b.rest)), restAnteil: b.restAnteil != null ? +b.restAnteil : null,
      status: clean(b.status), neu: R2(bisher + netto) },                            // M8–M12
    zeilen,
    summen: { netto, mwstSatz, mwst, brutto: R2(netto + mwst) },                     // M33–M35
    hinweis: NT_ANTRAG_HINWEIS,
    fehler: zeilen.filter((z) => z.fehler).map((z) => `${z.nr}: ${z.fehler}`),
    fertig: zeilen.some((z) => z.beantragt) && !zeilen.some((z) => z.fehler),
  };
}

/** Les positions qui partent au registre (« Ins Register übernehmen ») : L > 0, refusées exclues. */
export function ntAntragPositionen(antrag) {
  return ((antrag && antrag.zeilen) || []).filter((z) => z.beantragt && !z.fehler)
    .map((z) => ({ nr: z.nr, kurztext: z.kurztext, einheit: z.einheit, preis: z.preis, menge: z.antrag }));
}

const ohnePunkt = (x) => clean(x).replace(/\.+$/, "");   // comme trackerDaten.js (W2b) : « 01.01.0010. » = « 01.01.0010 »

/**
 * Le PONT vers le calcul du Tracker (losTracker de tracker.js, ba-14 / W2–W4) : rien n'est recalculé ici (E6).
 * @param los    le Los de l'app (pour l'Einheit et le numéro tel qu'affiché)
 * @param losT   losTracker(los, …) : positionen { nr, kurztext, preis, gesamt, mengeBezahlt, rest, restAnteil, status, ntVorschlag, ntBedarf }, kpi
 * @param param  trackerParam(projekt) : { mwst, … }
 * @returns { stand, tracker } — les entrées de ntAntrag
 */
export function ntAntragEingang(los, losT, param = {}) {
  const roh = new Map(((los && los.positionen) || []).filter(Boolean).map((p) => [ohnePunkt(p.nr), p]));
  const tp = {};
  const positionen = ((losT && losT.positionen) || []).filter(Boolean).map((p) => {
    const o = roh.get(ohnePunkt(p.nr)) || {};
    const nr = clean(o.nr) || clean(p.nr);
    tp[nr] = { vorschlag: p.ntVorschlag, bedarf: p.ntBedarf, restAnteil: p.restAnteil, status: p.status };
    return { nr, kurztext: clean(p.kurztext) || clean(o.kurztext), einheit: clean(o.einheit), preis: p.preis, soll: p.gesamt, ist: p.mengeBezahlt, rest: p.rest };
  });
  const k = (losT && losT.kpi) || {};
  return {
    stand: { positionen },
    tracker: { mwst: param && param.mwst, positionen: tp,
      budget: { bisher: k.budget, rest: k.restNetto, restAnteil: k.restAnteil, status: k.statusKurz || k.status } },
  };
}
