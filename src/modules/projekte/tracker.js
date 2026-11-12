// ============================================================
//  T51 · W2 — LE CALCUL du Nachtrag-Tracker (12.11.2026, M1.ba-14). Pur : ni React, ni stockage, ni horloge
//  (la date du jour est un PARAMÈTRE). Les écrans de W2 (ba-04) et l'Alarm-Zentrale (ba-13) l'importent.
//
//  Le modèle : le tableur remis par le propriétaire, docs/NACHTRAG-TRACKER-SPEC.md, ligne pour ligne :
//    §3.1 statut d'un LN · §3.2 montants d'un LN · §3.3 positions · §3.4 KPI du Los · §3.5 Cockpit et vue mensuelle ·
//    §4.1 seuils · §9.3–§9.5, §9.9 les formules. Valeurs de contrôle : docs/T51-BANCS.md (cas B-*).
//  Décisions : E1 (doublon de Rechnungs-Nr. sur TOUS les Lose du projet), E8 (budget actuel pour tous les mois),
//  E9 (fenêtre de Projektbeginn à Projektende, au moins jusqu'au mois courant, plafond 36 mois).
//  Ni Handlung ni Alarm-Zentrale ici (ba-13 : sa propre unité, qui importe ce fichier).
//
//  ENTRÉES (formes neutres ; W6 et W3 les remplissent) :
//    projekt.lose[] = { id, titel, projektNr,
//      positionen[] : { nr, kurztext, preis, mengeLV, mengeNT }       // mengeNT = la Menge NT MANUELLE du LV (§2.2)
//      abrufe[]     : { ln, datum, rechnungNr, rechnungBrutto, bezahltAm, mengen: { [nr]: menge } }   // une ligne LN (§2.3)
//      tracker?     : { budgetNetto, ntManuellEur } }                // Parameter J (écrasable, défaut LV netto) et K (§2.1)
//    register[] (W3, statuts déjà ramenés au tableur) = { losId, nr, status: "entwurf"|"beantragt"|"genehmigt"|"abgelehnt",
//                                                         mengeBeantragt, mengeGenehmigt }
//    param = { alarm, warn, ziel, mwst, beginn, ende }  — défauts 25 % / 40 % / 50 % / 19 % (W6 les fournira).
// ============================================================

export const TRACKER_STANDARD = Object.freeze({ alarm: 0.25, warn: 0.4, ziel: 0.5, mwst: 0.19 });
/** Jours par mois du tableur (365,25 / 12). */
export const MOIS = 30.4375;
/** Tolérance de l'écart Rechnung − LN (strictement plus de 1 €). */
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
  return { alarm: z("alarm"), warn: z("warn"), ziel: z("ziel"), mwst: z("mwst"), beginn: txt(p && p.beginn) || "", ende: txt(p && p.ende) || "" };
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
 * Rend Map(losId → [{ index, ln, status, wertBrutto, abweichung, abweichungSignal }]) dans l'ordre de saisie.
 */
export function lnStatusProjekt(projekt, param) {
  const P = trackerParameter(param); const lose = (projekt && Array.isArray(projekt.lose) ? projekt.lose : []).filter(Boolean);
  const reZahl = new Map();
  for (const l of lose) for (const a of (l.abrufe || [])) { const k = schluessel(a && a.rechnungNr); if (k) reZahl.set(k, (reZahl.get(k) || 0) + 1); }
  const out = new Map();
  for (const l of lose) {
    const preis = new Map((l.positionen || []).filter(Boolean).map((p) => [txt(p.nr), num(p.preis)]));
    const lnZahl = new Map();
    for (const a of (l.abrufe || [])) { const k = schluessel(a && a.ln); if (k) lnZahl.set(k, (lnZahl.get(k) || 0) + 1); }
    out.set(l.id, (l.abrufe || []).map((a, index) => {
      let status;
      if (zeileLeer(a)) status = LN_STATUS.LEER;
      else if (!txt(a.ln)) status = LN_STATUS.LN_FEHLT;
      else if ((lnZahl.get(schluessel(a.ln)) || 0) > 1 || (txt(a.rechnungNr) && (reZahl.get(schluessel(a.rechnungNr)) || 0) > 1)) status = LN_STATUS.DOPPELT;
      else if (!txt(a.rechnungNr) || num(a.rechnungBrutto) <= 0) status = LN_STATUS.RE_FEHLT;
      else if (tagNr(a.bezahltAm) !== null) status = LN_STATUS.BEZAHLT;
      else status = LN_STATUS.RE_OFFEN;
      const netto = status ? Object.entries(a && a.mengen ? a.mengen : {}).reduce((s, [nr, m]) => s + num(m) * (preis.get(txt(nr)) || 0), 0) : 0;
      const wertBrutto = status ? netto * (1 + P.mwst) : null;
      const brutto = num(a && a.rechnungBrutto);
      const abweichung = status && brutto !== 0 ? brutto - wertBrutto : null;
      return { index, ln: txt(a && a.ln), status, wertBrutto, abweichung, abweichungSignal: abweichung !== null && Math.abs(abweichung) > ABWEICHUNG_EUR + 1e-9,
        rechnungNr: txt(a && a.rechnungNr), rechnungBrutto: brutto, datum: txt(a && a.datum), bezahltAm: txt(a && a.bezahltAm) };
    }));
  }
  return out;
}

// ---------- §3.3 / §3.4 : un Los ----------
/**
 * Un Los : ses positions (§3.3), sa ligne SUMME et ses KPI (§3.4).
 * `ln` : le tableau rendu par lnStatusProjekt pour ce Los. `register` : les lignes du registre (tous Lose ; filtrées ici).
 */
export function losTracker(los, { ln = [], register = [], param } = {}) {
  const P = trackerParameter(param); const L = los || {};
  const abrufe = L.abrufe || [];
  const reg = (register || []).filter((r) => r && r.losId === L.id);
  const regSumme = (nr, status, feld) => reg.filter((r) => txt(r.nr) === nr && schluessel(r.status) === status).reduce((s, r) => s + num(r[feld]), 0);
  const bezahlt = ln.filter((x) => x.status === LN_STATUS.BEZAHLT); const offen = ln.filter((x) => x.status === LN_STATUS.RE_OFFEN);
  // §3.4 M4 / M5 : le dernier LN payé (LN-Datum, sinon dates de paiement) et les mois depuis Projektbeginn.
  const lnDaten = bezahlt.map((x) => tagNr(x.datum)).filter((t) => t !== null);
  const letzterTag = !bezahlt.length ? null : (lnDaten.length ? Math.max(...lnDaten) : Math.max(...bezahlt.map((x) => tagNr(x.bezahltAm)).filter((t) => t !== null)));
  const beginn = tagNr(P.beginn), ende = tagNr(P.ende);
  const monateAbStart = letzterTag === null ? 0 : Math.max(1, beginn === null ? 1 : (letzterTag - beginn) / MOIS);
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
    const reichweite = verbrauch > 0 ? rest / verbrauch : null;
    const erschoepftAm = verbrauch > 0 ? isoVonTag(letzterTag + abrunden(reichweite * MOIS)) : null;
    const resteMonate = ende === null || letzterTag === null ? 0 : Math.max(0, (ende - letzterTag) / MOIS);
    const ntBedarf = verbrauch > 0 ? Math.max(0, aufrunden(verbrauch * resteMonate - rest)) : 0;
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
  const genehmigtNetto = reg.filter((r) => schluessel(r.status) === "genehmigt").reduce((s, r) => { const p = positionen.find((x) => x.nr === txt(r.nr)); return s + (p ? p.preis * num(r.mengeGenehmigt) : 0); }, 0);
  const budget = budgetBasis + num(T.ntManuellEur) + genehmigtNetto;
  const bezahltNetto = bezahlt.reduce((s, x) => s + x.rechnungBrutto, 0) / (1 + P.mwst);
  const restNetto = budget - bezahltNetto, restAnteil = budget === 0 ? 0 : restNetto / budget;
  const reOffenNetto = offen.reduce((s, x) => s + x.rechnungBrutto, 0) / (1 + P.mwst);
  const kpi = { lvNetto, budget, bezahltNetto, restNetto, restAnteil, status: statusVon(restAnteil, budget, P), statusKurz: statusVon(restAnteil, budget, P, { kurz: true }),
    lnBezahlt: bezahlt.length, reOffenNetto, restNachOffenenRE: restNetto - reOffenNetto,
    posAlarm: positionen.filter((p) => istAlarm(p.status)).length, posAchtung: positionen.filter((p) => istAchtung(p.status)).length,
    ntVorschlagEur: positionen.reduce((s, p) => s + p.preis * p.ntVorschlag, 0),
    letzterBezahlterLN: letzterTag === null ? null : isoVonTag(letzterTag), monateAbStart, reOffenAnzahl: offen.length,
    balken: balken(restAnteil, 86), text: `${fixedDe(restNetto)} € von ${fixedDe(budget)} € netto` };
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

// ---------- §3.5 : le projet ----------
/** Tout le Tracker d'un projet : chaque Los, le Cockpit (§3.5) et la vue mensuelle (E8, E9). */
export function projektTracker(projekt, { register = [], param, heute = "" } = {}) {
  const P = trackerParameter(param);
  const lnMap = lnStatusProjekt(projekt, P);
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
 * La vue mensuelle (§3.5, AX…BP). E8 : le budget ACTUEL (NT inclus) pour tous les mois. E9 : de Projektbeginn jusqu'à
 * Projektende, au moins jusqu'au mois de `heute`, plafond 36 mois ; sans Ende ni `heute` : 13 mois (le tableur).
 * Payé = Rechnung brutto des LN « Bezahlt » par DATE DE PAIEMENT, / (1 + MwSt).
 */
export function monatsUebersicht(lose, { param, heute = "" } = {}) {
  const P = trackerParameter(param);
  if (tagNr(P.beginn) === null) return [];
  const bis = Math.max(tagNr(P.ende) ?? -Infinity, tagNr(heute) ?? -Infinity);
  let n = MONATE_TABLEUR;
  if (Number.isFinite(bis)) { n = 1; while (n < MONATE_MAX && tagNr(edate(P.beginn, n)) <= bis) n++; }
  const budgetGesamt = lose.reduce((s, x) => s + x.kpi.budget, 0);
  const out = [];
  for (let m = 0; m < n; m++) {
    const von = tagNr(edate(P.beginn, m)), naechster = tagNr(edate(P.beginn, m + 1));
    const jeLos = lose.map((x) => {
      const bez = x.ln.filter((l) => l.status === LN_STATUS.BEZAHLT);
      const imMonat = bez.filter((l) => { const t = tagNr(l.bezahltAm); return t >= von && t < naechster; }).reduce((s, l) => s + l.rechnungBrutto, 0) / (1 + P.mwst);
      const bisher = bez.filter((l) => tagNr(l.bezahltAm) < naechster).reduce((s, l) => s + l.rechnungBrutto, 0) / (1 + P.mwst);
      const restEnde = x.kpi.budget - bisher;
      return { losId: x.losId, bezahltNetto: imMonat, restEnde, alarmGrenze: P.alarm * x.kpi.budget, restAnteil: x.kpi.budget === 0 ? 0 : restEnde / x.kpi.budget };
    });
    out.push({ monat: edate(P.beginn, m), lose: jeLos, restAnteilGesamt: budgetGesamt === 0 ? 0 : jeLos.reduce((s, j) => s + j.restEnde, 0) / budgetGesamt, alarm: P.alarm });
  }
  return out;
}
