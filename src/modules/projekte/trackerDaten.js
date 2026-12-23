// ============================================================
//  T51 · W2b (12.11.2026, M1.ba-04) — LE PONT entre les données de l'app et le CALCUL de ba-14 (tracker.js).
//  Pur. tracker.js attend des formes neutres (voir son en-tête) ; ce fichier les tire de ce que l'app stocke
//  déjà, sans rien écrire et sans migration :
//    · param      ← Parameter W6 (trackerEinstellungen.trackerParameter : défauts 25/40/19/50 %, dates = Zeitraum)
//    · los.tracker = { budgetNetto, ntManuellEur }  ← los.budgetNetto, los.ntManuellNetto (W6)
//    · position.mengeNT (manuelle, §2.2)            ← mengeNTManuell (W6) SEULEMENT (F4/E5 : la colonne « Menge - NT » de l'import
//      — le fichier du client — ne sert PAS de défaut ; elle reste à part, avec un avertissement si elle diffère)
//    · abruf.rechnungBrutto                          ← saisi sur le LN, sinon la facture du Rechnungsausgang × (1 + MwSt)
//    · abruf.validiert (E2, ba-14)                   ← la Rechnungs-Nr. est bestätigt et non abgelehnt dans state:rechnungzuordnung
//    · heute (E2)                                    ← passé à projektTracker : une date de paiement future ne compte pas
//    · register[]                                    ← les Nachträge de l'app « lv:<losId> », statuts ramenés au tableur par
//      la correspondance DÉCLARÉE de W3 (trackerStatus.js, ba-15) : sa `wirkung` keine → entwurf, beantragt, genehmigt,
//      abgelehnt ; un statut hors registre (storniert, inconnu) est ignoré. Menge genehmigt : `mengeGenehmigtVon` (E4).
//  Les numéros de position sont comparés sans le point final (« 01.01.0010. » = « 01.01.0010 »).
//  Une écriture : `lnFeldPatch` (Bemerkung, bezahlt am, Rechnung brutto d'un LN), par la porte aendern.
// ============================================================
import { clean } from "../../lib/format.js";
import { projektTracker } from "./tracker.js";
import { trackerParameter as w6Parameter } from "./trackerEinstellungen.js";
import { bestaetigteRechnungsNr } from "./lvLose.js"; import { stornierteNr } from "./rechnungOhneLv.js"; import { rechnungBezahltAn, bezahltNachNr } from "../ln/rechnungBezahlt.js";   // L3 v2 (C12) : rechnung:bezahlt_1130 (AUS)
import { trackerStatus, mengeGenehmigtVon } from "./trackerStatus.js"; import { lnZeileKorrigierenAn } from "./trackerSchalter1204.js";   // M10-C5 C4-D6a (AUS)

const nrKey = (x) => clean(x).replace(/\.+$/, "");
const gesetzt = (x) => x != null && x !== "" && Number.isFinite(+x);
const WIRKUNG_TABLEUR = { keine: "entwurf", beantragt: "beantragt", genehmigt: "genehmigt", abgelehnt: "abgelehnt" };

/** Les Parameter du Tracker sous la forme de tracker.js. */
export function trackerParam(projekt) {
  const w = w6Parameter(projekt || {});
  return { alarm: w.alarm, warn: w.warn, ziel: w.ziel, mwst: w.mwst, beginn: w.beginn || "", ende: w.ende || "", toleranzEur: w.toleranzEur, ohneDatumZaehltValidiert: false };   // E2 (décision du propriétaire) : un LN compte AU PAIEMENT ; « validé, pas payé » reste RE offen, affiché à part   // toleranzEur : lu par tracker.js quand ba-14 l'aura ajouté (demandé), ignoré d'ici là
}

/** Le registre (une ligne = un NT × une position), depuis les Nachträge de l'app. */
export function registerAusNachtraegen(nachtraege = [], projektId = null) {
  const out = [];
  for (const n of nachtraege || []) {
    if (!n || (projektId && n.projektId && n.projektId !== projektId)) continue;
    const m = /^lv:(.+)$/.exec(clean(n.ref)); if (!m) continue;
    const t = trackerStatus(clean(n.status)); if (!t || t.zeigen === false) continue;
    const status = WIRKUNG_TABLEUR[t.wirkung]; if (!status) continue;
    // 23.12.2026 : un Nachtrag libre (sans Position) genehmigt a un montant, pas de Menge — il monte le budget du Los comme il
    // monte l'Auftragswert du projet (18.984 € en haut, 18.700 € au LV : deux nombres pour la même commande).
    if (status === "genehmigt" && !(n.positionen || []).some((p) => p && nrKey(p.nr)) && +n.betrag) out.push({ losId: m[1], ntNr: clean(n.nr) || clean(n.id), nr: "", status, mengeBeantragt: 0, mengeGenehmigt: 0, betragFrei: +n.betrag });
    for (const p of n.positionen || []) {
      if (!p || !nrKey(p.nr)) continue;
      // E4 (trackerStatus.mengeGenehmigtVon) : clé absente = Menge demandée ; vide (null) = 0, comme la cellule vide du tableur.
      out.push({ losId: m[1], ntNr: clean(n.nr) || clean(n.id), nr: nrKey(p.nr), status, mengeBeantragt: +p.menge || 0,
        mengeGenehmigt: mengeGenehmigtVon(p) || 0 });
    }
  }
  return out;
}

/** Les factures du Rechnungsausgang importé, par numéro (netto). */
const rechnungsNetto = (reg = []) => new Map((reg || []).filter((r) => r && clean(r.nr)).map((r) => [clean(r.nr).toLowerCase(), +r.netto || 0]));

/** Le projet sous la forme de tracker.js. */
export function trackerProjekt(projekt, { reg = [], zuordnung = {} } = {}, param = trackerParam(projekt)) {
  const re = rechnungsNetto(reg), weg = stornierteNr(reg);   // 23.12.2026 : une facture stornierte n'est ni payée ni ouverte, même si sa Zuordnung porte encore un Zahlungseingang
  const validiert = new Set([...bestaetigteRechnungsNr(zuordnung)].map((n) => n.toLowerCase())); const zahlung = rechnungBezahltAn() ? bezahltNachNr(zuordnung) : null;   // L3 v2 : AN → le paiement se LIT dans la Zuordnung, une seule vérité
  return {
    ...projekt,
    lose: ((projekt && projekt.lose) || []).filter(Boolean).map((l) => ({
      ...l,
      tracker: { budgetNetto: gesetzt(l.budgetNetto) ? +l.budgetNetto : undefined, ntManuellEur: gesetzt(l.ntManuellNetto) ? +l.ntManuellNetto : 0 },
      positionen: (l.positionen || []).filter(Boolean).map((p) => ({ ...p, nrAnzeige: p.nr, nr: nrKey(p.nr), mengeNT: gesetzt(p.mengeNTManuell) ? +p.mengeNTManuell : 0, mengeNTImport: +p.mengeNT || 0 })),
      abrufe: (l.abrufe || []).map((a) => {
        if (!a) return a;
        const mengen = Object.fromEntries(Object.entries(a.mengen || {}).map(([k, v]) => [nrKey(k), v]));
        const k = clean(a.rechnungNr).toLowerCase();
        if (k && weg.has(k)) return { ...a, mengen, rechnungBrutto: null, validiert: false, bezahltAm: "" };
        const brutto = gesetzt(a.rechnungBrutto) ? +a.rechnungBrutto : (k && re.has(k) ? Math.round(re.get(k) * (1 + param.mwst) * 100) / 100 : null);
        return { ...a, mengen, rechnungBrutto: brutto, validiert: !!k && validiert.has(k), ...(zahlung ? { bezahltAm: (k && zahlung.get(k)) || "" } : {}) };
      }),
    })),
  };
}

/** Tout le Tracker d'un projet de l'app : { param, lose, cockpit, monate } (tracker.js), plus le registre utilisé. */
export function trackerStand(projekt, daten = {}, { heute = "" } = {}) {
  const param = trackerParam(projekt);
  const register = registerAusNachtraegen(daten.nachtraege || [], projekt && projekt.id);
  return { ...projektTracker(trackerProjekt(projekt, daten, param), { register, param, heute }), register };
}

const LN_FELDER = { bemerkung: "text", bezahltAm: "datum", rechnungBrutto: "zahl" };
/** Patch d'un champ d'un LN (ligne `index` des abrufe du Los). Vide = champ retiré. */
// M10-C5 C4-D6a (clé projekte:ln_zeile_korrigieren_1204) : les champs de la saisie se corrigent aussi (Mengen : décimaux ≥ 0 par position).
const LN_FELDER_KORREKTUR = { ln: "text", datum: "datum", rechnungNr: "text", mengen: "mengen" };
export function lnFeldPatch(losId, index, feld, wert) {
  const art = LN_FELDER[feld] || (lnZeileKorrigierenAn() ? LN_FELDER_KORREKTUR[feld] : undefined);
  if (!art) throw new Error(`Unbekanntes LN-Feld: ${feld}`);
  let v = wert;
  if (art === "text") v = clean(wert);
  if (art === "datum") { v = clean(wert); if (v && !/^\d{4}-\d{2}-\d{2}$/.test(v)) throw new Error("Bitte ein gültiges Datum (TT.MM.JJJJ)."); if (v && v < "2000-01-02") throw new Error("Bitte ein gültiges Datum (TT.MM.JJJJ)."); }
  if (art === "zahl") { if (wert === "" || wert == null) v = ""; else { v = +wert; if (!Number.isFinite(v) || v < 0) throw new Error("Nur Zahlen ≥ 0."); } }
  if (art === "mengen") {
    if (!wert || typeof wert !== "object" || Array.isArray(wert)) throw new Error("Mengen: Positionen und Zahlen ≥ 0.");
    v = {};
    for (const [nr, m] of Object.entries(wert)) { const z = +m; if (!clean(nr) || !Number.isFinite(z) || z < 0) throw new Error("Mengen: Positionen und Zahlen ≥ 0."); if (z) v[clean(nr)] = z; }
    if (!Object.keys(v).length) v = "";
  }
  return (p) => ({ lose: (p.lose || []).map((l) => {
    if (!l || l.id !== losId) return l;
    return { ...l, abrufe: (l.abrufe || []).map((a, i) => {
      if (i !== index) return a;
      const n = { ...a };
      if (v === "" || v == null) delete n[feld]; else n[feld] = v;
      return n;
    }) };
  }) });
}

/** M10-C5 C4-D6a (clé projekte:ln_zeile_korrigieren_1204) : retirer la ligne LN `index` du Los (porte aendern → Verlauf). AUS : refus. */
export function lnZeileEntfernenPatch(losId, index) {
  if (!lnZeileKorrigierenAn()) throw new Error("Unbekannte LN-Aktion: entfernen");
  return (p) => ({ lose: (p.lose || []).map((l) => (!l || l.id !== losId ? l : { ...l, abrufe: (l.abrufe || []).filter((_, i) => i !== index) })) });
}

// ---------- aides d'affichage (pures ; les écrans W2b les importent) ----------
/** La classe CSS d'un statut (§4.1) : recherche de sous-chaîne, comme le tableur. */
export const statusKlasse = (s) => (/erschöpft/i.test(s || "") ? "erschoepft" : /alarm/i.test(s || "") ? "alarm" : /achtung/i.test(s || "") ? "achtung" : /^ok$/i.test(s || "") ? "ok" : "leer");
/** « 25,0 % » : un chiffre après la virgule (format du tableur, §7.3). */
export const pct1 = (x) => (x == null || !Number.isFinite(+x) ? "–" : `${(Math.round(+x * 1000) / 10).toFixed(1).replace(".", ",")} %`);
/** Une quantité en allemand, au plus `d` décimales. */
export const mengeDe = (x, d = 3) => (x == null || !Number.isFinite(+x) ? "–" : (Math.round(+x * 10 ** d) / 10 ** d).toLocaleString("de-DE", { maximumFractionDigits: d }));   // P1 (23.12) : « 2.520 », comme LV & Lose (« 2520 » ici, « 2520,000 » à l'Alarm-Zentrale)
/** TT.MM.JJJJ depuis une date ISO (vide → « – »). */
export const tagDe = (iso) => (iso ? String(iso).slice(0, 10).split("-").reverse().join(".") : "–");
