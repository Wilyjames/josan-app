// ============================================================
//  T51 · W2 — LE CALCUL du Nachtrag-Tracker (12.11.2026, M1.ba-14). Pur : ni React, ni stockage, ni horloge
//  (la date du jour est un PARAMÈTRE). Les écrans de W2 (ba-04) et l'Alarm-Zentrale (ba-13) l'importent.
//
//  Le modèle : le tableur remis par le propriétaire, docs/NACHTRAG-TRACKER-SPEC.md, ligne pour ligne :
//    §3.1 statut d'un LN · §3.2 montants d'un LN · §3.3 positions · §3.4 KPI du Los · §3.5 Cockpit et vue mensuelle ·
//    §4.1 seuils · §9.3–§9.5, §9.9 les formules. Valeurs de contrôle : docs/T51-BANCS.md (cas B-*).
//  Décisions : E1 (doublon de Rechnungs-Nr. sur TOUS les Lose du projet), E8 (budget actuel pour tous les mois),
//  E9 (réponse du propriétaire : courbe de Projektbeginn à Projektende, plafond 36 mois ; sans Ende : jusqu'au mois de
//  `heute`, sinon 13 mois comme le tableur).
//  E2 (réponse du propriétaire) : un LN compte AU PAIEMENT. « Bezahlt » a UNE source, ce fichier. Date de paiement valide
//  ≤ heute = Bezahlt ; date dans le futur = ne compte pas (reste RE offen) ; « validé, pas payé » = RE offen, à part
//  (`validiert: true` sur la ligne). param.ohneDatumZaehltValidiert (défaut FALSE) le compterait payé : option, pas la règle.
//  Ni Handlung ni Alarm-Zentrale ici (ba-13 : sa propre unité, qui importe ce fichier).
//
//  ENTRÉES (formes neutres ; W6 et W3 les remplissent) :
//    projekt.lose[] = { id, titel, projektNr,
//      positionen[] : { nr, kurztext, preis, mengeLV, mengeNT }       // mengeNT = la Menge NT MANUELLE du LV (§2.2)
//      abrufe[]     : { ln, datum, rechnungNr, rechnungBrutto, bezahltAm, validiert, mengen: { [nr]: menge } }   // une ligne LN (§2.3)
//                     rechnungBrutto : rempli par l'appelant depuis state:rechnreg (brutto, sinon netto × (1 + mwst)) ;
//                     validiert : true = la facture est validée par le LN-Management (sert seulement s'il n'y a pas de date).
//      tracker?     : { budgetNetto, ntManuellEur } }                // Parameter J (écrasable, défaut LV netto) et K (§2.1)
//    register[] (W3, statuts déjà ramenés au tableur) = { losId, nr, status: "entwurf"|"beantragt"|"genehmigt"|"abgelehnt",
//                                                         mengeBeantragt, mengeGenehmigt }
//    param = { alarm, warn, ziel, mwst, beginn, ende, ohneDatumZaehltValidiert, toleranzEur }
//            — défauts 25 % / 40 % / 50 % / 19 % / false / 1 € (« Toleranz RE – LN (€) » de W6 ; négatif ou non numérique → 1 €).
//    heute = « JJJJ-MM-TT », la date du jour, PASSÉE par l'appelant (sans elle, toute date de paiement valide compte).
// ============================================================

import { euro } from "../../lib/format.js"; import { verlaufEhrlichAn, PROJEKT_OHNE_LN, projektBasisText } from "../../lib/zwilling/verlaufEhrlich.js"; import { rechnungMehrereLnAn } from "./trackerSchalter1204.js";   // M10-C5 pt 33 (AUS)

export const TRACKER_STANDARD = Object.freeze({ alarm: 0.25, warn: 0.4, ziel: 0.5, mwst: 0.19 });
/** Jours par mois du tableur (365,25 / 12). */
export const MOIS = 30.4375;
/** Tolérance PAR DÉFAUT de l'écart Rechnung − LN (signal si strictement plus) ; param.toleranzEur la remplace (W6). */
export const ABWEICHUNG_EUR = 1;
/** Plafond de la vue mensuelle (E9). Sans Projektende ni date du jour : 13 mois (le tableur). */
export const MONATE_MAX = 36;
export const MONATE_TABLEUR = 13;

export const STATUS = Object.freeze({ LEER: "–", ERSCHOEPFT: "Erschöpft – NT", ALARM: "Alarm – NT beantragen", ACHTUNG: "Achtung", OK: "OK" });
export const STATUS_KURZ = Object.freeze({ ERSCHOEPFT: "Erschöpft", ALARM: "Alarm", ACHTUNG: "Achtung", OK: "OK" });
export const LN_STATUS = Object.freeze({ LEER: "", LN_FEHLT: "LN fehlt", DOPPELT: "⚠ Doppelt", RE_FEHLT: "RE fehlt", RE_OFFEN: "RE offen", BEZAHLT: "Bezahlt" });

const EPS = 1e-9;
const num = (x) => { if (x === null || x === undefined || x === "") return 0; const n = typeof x === "number" ? x : Number(String(x).replace(",", ".")); return Number.isFinite(n) ? n : 0; };
const istZahl = (x) => x !== null && x !== undefined && x !== "" && Number.isFinite(typeof x === "number" ? x : Number(String(x).replace(",", ".")));
const txt = (x) => String(x ?? "").replace(/\s+/g, " ").trim();
const schluessel = (x) => txt(x).toLowerCase();
/** ROUNDUP(x, 0) du tableur pour x ≥ 0, sans l'erreur des flottants (820,0000000001 ne devient pas 821). */
const aufrunden = (x) => Math.ceil(x - EPS);
const abrunden = (x) => Math.floor(x + EPS);

// ---------- dates (ISO « JJJJ-MM-TT », en UTC : aucun fuseau) ----------
const ISO = /^(\d{4})-(\d{2})-(\d{2})$/;
/** Une date ISO valide → jours depuis l'époque ; sinon null (« ne contient pas une date »). */
export function tagNr(iso) {
  const m = ISO.exec(txt(iso)); if (!m) return null;
  const t = Date.UTC(+m[1], +m[2] - 1, +m[3]); const d = new Date(t);
  if (d.getUTCFullYear() !== +m[1] || d.getUTCMonth() !== +m[2] - 1 || d.getUTCDate() !== +m[3]) return null;
  return Math.round(t / 86400000);
}
export const isoVonTag = (n) => new Date(n * 86400000).toISOString().slice(0, 10);
/** EDATE du tableur : + n mois, le jour ramené à la fin du mois si besoin. */
export function edate(iso, n) {
  const m = ISO.exec(txt(iso)); if (!m) return null;
  const y = +m[1], mo = +m[2] - 1 + n, d = +m[3];
  const ziel = new Date(Date.UTC(y, mo, 1)); const letzter = new Date(Date.UTC(ziel.getUTCFullYear(), ziel.getUTCMonth() + 1, 0)).getUTCDate();
  return isoVonTag(Math.round(Date.UTC(ziel.getUTCFullYear(), ziel.getUTCMonth(), Math.min(d, letzter)) / 86400000));
}

/** Les paramètres, avec les défauts. Un seuil absent ou non numérique prend le défaut ; jamais NaN. */
export function trackerParameter(p = {}) {
  const z = (k) => (istZahl(p && p[k]) ? num(p[k]) : TRACKER_STANDARD[k]);
  return { alarm: z("alarm"), warn: z("warn"), ziel: z("ziel"), mwst: z("mwst"), beginn: txt(p && p.beginn) || "", ende: txt(p && p.ende) || "",
    ohneDatumZaehltValidiert: !!(p && p.ohneDatumZaehltValidiert === true),
    toleranzEur: istZahl(p && p.toleranzEur) && num(p.toleranzEur) >= 0 ? num(p.toleranzEur) : ABWEICHUNG_EUR };
}

/** §4.1 — le statut d'un % Rest (« – » si la base est ≤ 0). `kurz` : les mots du Cockpit. */
export function statusVon(restAnteil, basis, param, { kurz = false } = {}) {
  const P = trackerParameter(param); const S = kurz ? STATUS_KURZ : STATUS;
  if (!(basis > 0)) return kurz ? "" : STATUS.LEER;
  if (restAnteil <= 0) return S.ERSCHOEPFT;
  if (restAnteil <= P.alarm + 1e-12) return S.ALARM;
  if (restAnteil <= P.warn + 1e-12) return S.ACHTUNG;
  return S.OK;
}
const istAlarm = (s) => /alarm|erschöpft/i.test(s);
const istAchtung = (s) => /achtung/i.test(s);

// ---------- §3.1 / §3.2 : les LN ----------
const zeileLeer = (a) => !a || (!txt(a.ln) && !txt(a.datum) && !txt(a.rechnungNr) && !istZahl(a.rechnungBrutto) && !txt(a.bezahltAm)
  && !Object.values(a.mengen || {}).some((v) => v !== null && v !== undefined && v !== ""));

/**
 * Le statut et les montants de chaque LN de TOUS les Lose (le doublon de Rechnungs-Nr. se cherche sur tout le projet, E1).
 * Rend Map(losId → [{ index, ln, status, wertBrutto, abweichung, abweichungSignal, bezahltOhneDatum, bezahltZukunft, kurvenDatum }])
 * dans l'ordre de saisie. `heute` (E2) : une date de paiement après heute ne compte pas.
 */
export function lnStatusProjekt(projekt, param, { heute = "" } = {}) {
  const P = trackerParameter(param); const heuteTag = tagNr(txt(heute)); const lose = (projekt && Array.isArray(projekt.lose) ? projekt.lose : []).filter(Boolean);
  const reZahl = new Map();
  for (const l of lose) for (const a of (l.abrufe || [])) { const k = schluessel(a && a.rechnungNr); if (k) reZahl.set(k, (reZahl.get(k) || 0) + 1); }
  const out = new Map(); const reDoppelt = !rechnungMehrereLnAn();   // M10-C5 pt 33 : AN → une facture pour plusieurs LN n'est pas un doublon
  for (const l of lose) {
    const preis = new Map((l.positionen || []).filter(Boolean).map((p) => [txt(p.nr), num(p.preis)]));
    const lnZahl = new Map();
    for (const a of (l.abrufe || [])) { const k = schluessel(a && a.ln); if (k) lnZahl.set(k, (lnZahl.get(k) || 0) + 1); }
    out.set(l.id, (l.abrufe || []).map((a, index) => {
      let status, bezahltOhneDatum = false, bezahltZukunft = false;
      const bezTag = tagNr(txt(a && a.bezahltAm));
      if (zeileLeer(a)) status = LN_STATUS.LEER;
      else if (!txt(a.ln)) status = LN_STATUS.LN_FEHLT;
      else if ((lnZahl.get(schluessel(a.ln)) || 0) > 1 || (reDoppelt && txt(a.rechnungNr) && (reZahl.get(schluessel(a.rechnungNr)) || 0) > 1)) status = LN_STATUS.DOPPELT;
      else if (!txt(a.rechnungNr) || num(a.rechnungBrutto) <= 0) status = LN_STATUS.RE_FEHLT;
      else if (bezTag !== null && (heuteTag === null || bezTag <= heuteTag)) status = LN_STATUS.BEZAHLT;
      else if (bezTag !== null) { status = LN_STATUS.RE_OFFEN; bezahltZukunft = true; }
      else if (a.validiert === true && P.ohneDatumZaehltValidiert) { status = LN_STATUS.BEZAHLT; bezahltOhneDatum = true; }
      else status = LN_STATUS.RE_OFFEN;
      const netto = status ? Object.entries(a && a.mengen ? a.mengen : {}).reduce((s, [nr, m]) => s + num(m) * (preis.get(txt(nr)) || 0), 0) : 0;
      const wertBrutto = status ? netto * (1 + P.mwst) : null;
      const brutto = num(a && a.rechnungBrutto);
      const abweichung = status && brutto !== 0 ? brutto - wertBrutto : null;
      return { index, ln: txt(a && a.ln), status, wertBrutto, abweichung, abweichungSignal: abweichung !== null && Math.abs(abweichung) > P.toleranzEur + 1e-9,
        rechnungNr: txt(a && a.rechnungNr), rechnungBrutto: brutto, datum: txt(a && a.datum), bezahltAm: txt(a && a.bezahltAm),
        validiert: !!(a && a.validiert === true), bezahltOhneDatum, bezahltZukunft,
        // la date qui place un LN payé dans la vue mensuelle : le paiement, sinon (sans date, validé) le LN-Datum, sinon null.
        kurvenDatum: status === LN_STATUS.BEZAHLT ? (bezahltOhneDatum ? (tagNr(txt(a && a.datum)) !== null ? txt(a.datum) : null) : txt(a.bezahltAm)) : null };
    }));
  }
  return out;
}

// ---------- §3.3 / §3.4 : un Los ----------
/**
 * Un Los : ses positions (§3.3), sa ligne SUMME et ses KPI (§3.4).
 * `ln` : le tableau rendu par lnStatusProjekt pour ce Los ; absent, il est calculé ici (ce Los seul, avec `heute`).
 * `register` : les lignes du registre (tous Lose ; filtrées ici).
 */
export function losTracker(los, { ln, register = [], param, heute = "" } = {}) {
  const P = trackerParameter(param); const L = los || {};
  if (!Array.isArray(ln)) ln = lnStatusProjekt({ lose: [L] }, P, { heute }).get(L.id) || [];
  const abrufe = L.abrufe || [];
  const reg = (register || []).filter((r) => r && r.losId === L.id);
  const regSumme = (nr, status, feld) => reg.filter((r) => txt(r.nr) === nr && schluessel(r.status) === status).reduce((s, r) => s + num(r[feld]), 0);
  const bezahlt = ln.filter((x) => x.status === LN_STATUS.BEZAHLT); const offen = ln.filter((x) => x.status === LN_STATUS.RE_OFFEN);
  // §3.4 M4 / M5 : le dernier LN payé (LN-Datum, sinon dates de paiement) et les mois depuis Projektbeginn.
  // Écart déclaré (E2) : des LN payés SANS aucune date (validés, ni LN-Datum ni paiement) → letzterTag null, comme « aucun LN
  // payé » : la prévision (Verbrauch, Reichweite, NT-Bedarf) est neutralisée ; les quantités payées comptent.
  const lnDaten = bezahlt.map((x) => tagNr(x.datum)).filter((t) => t !== null);
  const zahlDaten = bezahlt.map((x) => tagNr(x.bezahltAm)).filter((t) => t !== null);
  const daten = lnDaten.length ? lnDaten : zahlDaten;
  const letzterTag = daten.length ? Math.max(...daten) : null;
  const beginn = tagNr(P.beginn), ende = tagNr(P.ende);
  const monateAbStart = letzterTag === null ? 0 : Math.max(1, beginn === null ? 1 : (letzterTag - beginn) / MOIS);
  // Z1 V394 (13.12, clé zwilling:verlauf_ehrlich_1213) : aucun LN payé daté → pas de prévision, `prognoseVerlauf` le dit ;
  // dès le premier, la prévision et sa base, `prognoseBasis` (ordre du Chef, 24.12.2026 ; hier : 3 LN). AUS : aucun champ de plus.
  const zuKurz = !daten.length && verlaufEhrlichAn();
  const mengeAuf = (gruppe, nr) => gruppe.reduce((s, x) => s + num(((abrufe[x.index] || {}).mengen || {})[nr]), 0);

  const positionen = (L.positionen || []).filter(Boolean).map((p, zeile) => {
    const nr = txt(p.nr), preis = num(p.preis), mengeLV = num(p.mengeLV);
    const mengeNT = num(p.mengeNT) + regSumme(nr, "genehmigt", "mengeGenehmigt");
    const gesamt = mengeLV + mengeNT, mengeBezahlt = mengeAuf(bezahlt, nr), rest = gesamt - mengeBezahlt;
    const restAnteil = gesamt === 0 ? 0 : rest / gesamt;
    const status = statusVon(restAnteil, gesamt, P);
    const inOffenenRE = mengeAuf(offen, nr);
    const ntVorschlag = istAlarm(status) ? Math.max(0, aufrunden(gesamt * P.ziel - rest)) : 0;
    const verbrauch = monateAbStart > 0 ? mengeBezahlt / monateAbStart : 0;
    const reichweite = verbrauch > 0 && !zuKurz ? rest / verbrauch : null;
    const erschoepftAm = verbrauch > 0 && !zuKurz ? isoVonTag(letzterTag + abrunden(reichweite * MOIS)) : null;
    const resteMonate = ende === null || letzterTag === null ? 0 : Math.max(0, (ende - letzterTag) / MOIS);
    const ntBedarf = verbrauch > 0 && !zuKurz ? Math.max(0, aufrunden(verbrauch * resteMonate - rest)) : 0;
    return { zeile, nr, kurztext: txt(p.kurztext), preis, mengeLV, mengeNT, gesamt, betragGesamt: preis * gesamt,
      mengeBezahlt, betragBezahlt: preis * mengeBezahlt, rest, betragRest: preis * rest, restAnteil, status,
      inOffenenRE, restNachOffenenRE: rest - inOffenenRE, jeBezahltemLN: bezahlt.length ? mengeBezahlt / bezahlt.length : 0,
      ntVorschlag, ntBeantragt: regSumme(nr, "beantragt", "mengeBeantragt"), verbrauch, reichweite, erschoepftAm,
      erschoepftVorEnde: erschoepftAm !== null && ende !== null && tagNr(erschoepftAm) < ende, ntBedarf };
  });

  const sGesamt = positionen.reduce((s, p) => s + p.betragGesamt, 0), sBezahlt = positionen.reduce((s, p) => s + p.betragBezahlt, 0), sRest = positionen.reduce((s, p) => s + p.betragRest, 0);
  const sAnteil = sGesamt === 0 ? 0 : sRest / sGesamt;
  const summe = { betragGesamt: sGesamt, betragBezahlt: sBezahlt, betragRest: sRest, restAnteil: sAnteil, status: statusVon(sAnteil, sGesamt, P) };

  const lvNetto = positionen.reduce((s, p) => s + p.preis * p.mengeLV, 0);
  const T = L.tracker || {};
  const budgetBasis = istZahl(T.budgetNetto) ? num(T.budgetNetto) : lvNetto;
  const genehmigtNetto = reg.filter((r) => schluessel(r.status) === "genehmigt").reduce((s, r) => { const p = positionen.find((x) => x.nr === txt(r.nr)); return s + (p ? p.preis * num(r.mengeGenehmigt) : num(r.betragFrei)); }, 0);   // betragFrei : Nachtrag genehmigt sans Position (trackerDaten.js)
  const budget = budgetBasis + num(T.ntManuellEur) + genehmigtNetto;
  const bezahltNetto = bezahlt.reduce((s, x) => s + x.rechnungBrutto, 0) / (1 + P.mwst);
  const restNetto = budget - bezahltNetto, restAnteil = budget === 0 ? 0 : restNetto / budget;
  const reOffenNetto = offen.reduce((s, x) => s + x.rechnungBrutto, 0) / (1 + P.mwst);
  const kpi = { lvNetto, budget, bezahltNetto, restNetto, restAnteil, status: statusVon(restAnteil, budget, P), statusKurz: statusVon(restAnteil, budget, P, { kurz: true }),
    lnBezahlt: bezahlt.length, reOffenNetto, restNachOffenenRE: restNetto - reOffenNetto,
    posAlarm: positionen.filter((p) => istAlarm(p.status)).length, posAchtung: positionen.filter((p) => istAchtung(p.status)).length,
    ntVorschlagEur: positionen.reduce((s, p) => s + p.preis * p.ntVorschlag, 0),
    letzterBezahlterLN: letzterTag === null ? null : isoVonTag(letzterTag), monateAbStart, reOffenAnzahl: offen.length,
    // C8 du tableur : FIXED(x, 0) & " € von " … ; écart déclaré (règle n91 de l'app) : les montants passent par euro(), au centime.
    balken: balken(restAnteil, 86), text: `${euro(restNetto)} von ${euro(budget)} netto` };
  if (zuKurz) kpi.prognoseVerlauf = { ln: 0, text: PROJEKT_OHNE_LN }; else if (verlaufEhrlichAn()) kpi.prognoseBasis = { ln: daten.length, text: projektBasisText(daten.length) };   // Z1 V394 (AN seulement)
  return { losId: L.id, titel: txt(L.titel), ln, positionen, summe, kpi, kachel: kachelText(kpi) };
}

/** I10 du Cockpit : « n Alarm(e) » si des positions sont en alarme, sinon « Achtung » ou « OK ». */
export function kachelText(kpi) {
  if (kpi.posAlarm > 0) return `${kpi.posAlarm} ${kpi.posAlarm === 1 ? "Alarm" : "Alarme"}`;
  return kpi.posAchtung > 0 ? "Achtung" : "OK";
}
/** REPT("█", ROUND(clamp(x, 0, 1) × breite)) : le nombre de cases. */
export const balken = (anteil, breite) => Math.round(Math.max(0, Math.min(1, anteil)) * breite);
/** FIXED(x, 0) en allemand : arrondi à l'euro (moitié loin de zéro), séparateur de milliers « . ». */
export function fixedDe(x) {
  const r = Math.sign(x) * Math.round(Math.abs(x)); const s = String(Math.abs(r)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return (r < 0 ? "-" : "") + s;
}

/** Un pourcentage en allemand : prozentDe(0.33935, 2) → « 33,93 % » (arrondi demi loin de zéro, sur l'entier des 1/10^n %). */
export function prozentDe(anteil, stellen = 2) {
  const f = 10 ** stellen; const v = Math.sign(anteil) * Math.round(Math.abs(anteil) * 100 * f + EPS) / f;
  return `${v.toFixed(stellen).replace(".", ",")} %`;
}

// ---------- §3.5 : le projet ----------
/** Tout le Tracker d'un projet : chaque Los, le Cockpit (§3.5) et la vue mensuelle (E8, E9). */
export function projektTracker(projekt, { register = [], param, heute = "" } = {}) {
  const P = trackerParameter(param);
  const lnMap = lnStatusProjekt(projekt, P, { heute });
  const lose = (projekt && Array.isArray(projekt.lose) ? projekt.lose : []).filter(Boolean).map((l) => losTracker(l, { ln: lnMap.get(l.id) || [], register, param: P }));
  const sum = (f) => lose.reduce((s, x) => s + f(x.kpi), 0);
  const budget = sum((k) => k.budget), rest = sum((k) => k.restNetto);
  const restAnteil = budget === 0 ? 0 : rest / budget;
  const cockpit = { budget, bezahltNetto: sum((k) => k.bezahltNetto), restNetto: rest, restAnteil,
    status: statusVon(restAnteil, 1, P, { kurz: true }), lnBezahlt: sum((k) => k.lnBezahlt), restNachOffenenRE: sum((k) => k.restNachOffenenRE),
    reOffenNetto: sum((k) => k.reOffenNetto), reOffenAnzahl: sum((k) => k.reOffenAnzahl),
    posAlarm: sum((k) => k.posAlarm), loseMitAlarm: lose.filter((x) => x.kpi.posAlarm > 0).length, ntVorschlagEur: sum((k) => k.ntVorschlagEur) };
  return { param: P, lose, cockpit, monate: monatsUebersicht(lose, { param: P, heute }) };
}

/**
 * La vue mensuelle (§3.5, AX…BP). E8 : le budget ACTUEL (NT inclus) pour tous les mois. E9 (propriétaire) : de
 * Projektbeginn à Projektende, plafond 36 mois ; sans Ende : jusqu'au mois de `heute` ; sans l'un ni l'autre : 13 mois.
 * Payé = Rechnung brutto des LN « Bezahlt » par DATE DE PAIEMENT, / (1 + MwSt). Un LN payé SANS date (E2, validé) se
 * place à son LN-Datum ; sans aucune date, il compte dès le premier mois (le reste mensuel = le reste du KPI).
 */
export function monatsUebersicht(lose, { param, heute = "" } = {}) {
  const P = trackerParameter(param);
  if (tagNr(P.beginn) === null) return [];
  const bis = tagNr(P.ende) ?? tagNr(heute) ?? -Infinity;
  let n = MONATE_TABLEUR;
  if (Number.isFinite(bis)) { n = 1; while (n < MONATE_MAX && tagNr(edate(P.beginn, n)) <= bis) n++; }
  const budgetGesamt = lose.reduce((s, x) => s + x.kpi.budget, 0);
  const out = [];
  for (let m = 0; m < n; m++) {
    const von = tagNr(edate(P.beginn, m)), naechster = tagNr(edate(P.beginn, m + 1));
    const jeLos = lose.map((x) => {
      const bez = x.ln.filter((l) => l.status === LN_STATUS.BEZAHLT);
      const tag = (l) => { const t = tagNr(l.kurvenDatum !== undefined ? l.kurvenDatum : l.bezahltAm); return t === null ? -Infinity : t; };
      const imMonat = bez.filter((l) => { const t = tag(l); return (t >= von || (m === 0 && t === -Infinity)) && t < naechster; }).reduce((s, l) => s + l.rechnungBrutto, 0) / (1 + P.mwst);
      const bisher = bez.filter((l) => tag(l) < naechster).reduce((s, l) => s + l.rechnungBrutto, 0) / (1 + P.mwst);
      const restEnde = x.kpi.budget - bisher;
      return { losId: x.losId, bezahltNetto: imMonat, restEnde, alarmGrenze: P.alarm * x.kpi.budget, restAnteil: x.kpi.budget === 0 ? 0 : restEnde / x.kpi.budget };
    });
    out.push({ monat: edate(P.beginn, m), lose: jeLos, restAnteilGesamt: budgetGesamt === 0 ? 0 : jeLos.reduce((s, j) => s + j.restEnde, 0) / budgetGesamt, alarm: P.alarm });
  }
  return out;
}
