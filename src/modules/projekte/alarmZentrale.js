// ============================================================
//  T51 · W4 (12.11.2026, M1.ba-13) — L'ALARM-ZENTRALE du Nachtrag-Tracker.
//
//  Sur le modèle du tableur remis par le propriétaire (docs/NACHTRAG-TRACKER-SPEC.md §3.3, §3.4, §4.1, §4.4 ;
//  écarts : docs/T51-TABLEUR-VERS-APP.md, fiche W4). Pour chaque Los : ses positions classées par % Rest croissant
//  (départage stable par l'ordre du LV), la colonne « Handlung » à cinq issues, la prévision (Ø Verbrauch, Reichweite,
//  Erschöpft voraussichtl., NT-Bedarf bis Projektende), le « Handlungsbedarf » (top 3 + 1re facture RE offen) ;
//  et les cloches du Tracker (`lvAlarmeTracker`).
//
//  INTERRUPTEUR read_from["projekte:nachtrag_tracker"] = "an" (le même pour tous les wagons T51). AUS : rien de ce
//  fichier n'est appelé — LvWaechter sonne `lvLose.js#lvAlarme` comme aujourd'hui (banc t51-w4-glocke-aus).
//
//  DÉCISIONS (M1, 12.11 — à revoir si le propriétaire tranche autrement), déclarées dans le RENDU :
//   · E2 « compté » : un Abruf qui porte `bezahltAm` (date de paiement, ISO) compte AU PAIEMENT (date ≤ aujourd'hui) ;
//     sans date, il compte à la VALIDATION, la règle de l'app (`lvLose.js#abrufStatus`, gezaehlt).
//   · E14 « % Rest » : % Rest = 1 − quote, quote = compté / Menge gesamt, la même source que `losStand` (soll, mengen).
//   · E7 : le total du projet est INFORMATIF sous AN (aucune cloche « gesamt »).
//  PARAMÈTRES (W6 pas encore posé) : projekt.tracker.{alarm, warn, ziel, mwst} si présents, sinon projekt.lvSchwelle pour
//  l'alarme, sinon les défauts figés ci-dessous. TODO(T51-W6) : lire trackerParameter() de W6 quand sa tête existe.
//  Logique PURE (ni stockage, ni horloge implicite : `heute` est passé).
//  ADAPTATEUR LOCAL — TODO(T51-W2) : statutAus, % Rest (1 − quote) et le compté par position sont calculés ici en
//  attendant src/modules/projekte/tracker.js (W2, ba-14, m1/t51-w2calc-1112). Dès que sa tête existe, ce fichier
//  IMPORTE ces calculs de tracker.js (sans y écrire) et garde seulement l'Alarm-Zentrale (handlung, prévision,
//  handlungsbedarf, cloches). Les bancs t51-w4-* restent la preuve de parité.
// ============================================================
import { clean, euro } from "../../lib/format.js";
import { schalterAn } from "../../data/backendFlag.js";
import { losStand, LV_ALARM_PRAEFIX, LV_ALARM_TYP, LV_ALARM_EMPFAENGER } from "./lvLose.js";

export const TRACKER_SCHALTER = "projekte:nachtrag_tracker";
export function trackerAn() { try { return schalterAn(TRACKER_SCHALTER); } catch { return false; } }

// TODO(T51-W6) : défauts figés tant que les Parameter (W6, ba-04) ne sont pas posés.
export const TRACKER_DEFAUT = Object.freeze({ alarm: 0.25, warn: 0.40, ziel: 0.50, mwst: 0.19 });
export const TAGE_JE_MONAT = 30.4375;
const MS_TAG = 86400000;
const num = (x) => (Number.isFinite(+x) ? +x : 0);
const R2 = (x) => Math.round((+x || 0) * 100) / 100;
const R3 = (x) => Math.round((+x || 0) * 1000) / 1000;
const nrKey = (x) => clean(x).replace(/\.+$/, "");
const tag = (x) => { const s = String(x || "").slice(0, 10); return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : null; };
const ms = (iso) => (iso ? Date.parse(iso + "T00:00:00Z") : NaN);
const isoPlusTage = (iso, t) => new Date(ms(iso) + Math.round(t) * MS_TAG).toISOString().slice(0, 10);
const deDatum = (iso) => (iso ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}` : "");
const deZ = (x, n = 1) => (Math.round((+x || 0) * 10 ** n) / 10 ** n).toFixed(n).replace(".", ",");
const pct = (q) => `${deZ(q * 100, 1)} %`;

/** Les seuils et dates du projet (§2.1, §6.1). */
export function trackerParameter(projekt) {
  const t = (projekt && projekt.tracker) || {};
  const zahl = (x, d) => (x != null && x !== "" && Number.isFinite(+x) ? +x : d);
  const alarm = zahl(t.alarm, zahl(projekt && projekt.lvSchwelle, TRACKER_DEFAUT.alarm));
  return {
    alarm, warn: Math.max(alarm, zahl(t.warn, TRACKER_DEFAUT.warn)), ziel: zahl(t.ziel, TRACKER_DEFAUT.ziel), mwst: zahl(t.mwst, TRACKER_DEFAUT.mwst),
    beginn: tag(t.beginn) || tag(projekt && projekt.zeitraum && projekt.zeitraum.von),
    ende: tag(t.ende) || tag(projekt && projekt.zeitraum && projekt.zeitraum.bis),
    firma: clean((projekt && projekt.vertrag && projekt.vertrag.auftraggeber) || "") || "Auftraggeber",
  };
}

/** §4.1 — le statut d'une position (ou du budget) sur son % Rest. */
export const STATUS = Object.freeze({ STRICH: "–", ERSCHOEPFT: "Erschöpft – NT", ALARM: "Alarm – NT beantragen", ACHTUNG: "Achtung", OK: "OK" });
export function statusAus(gesamt, restQuote, par) {
  if (!(num(gesamt) > 0)) return STATUS.STRICH;
  if (restQuote <= 0) return STATUS.ERSCHOEPFT;
  if (restQuote <= par.alarm) return STATUS.ALARM;
  if (restQuote <= par.warn) return STATUS.ACHTUNG;
  return STATUS.OK;
}
const istAlarm = (s) => /ALARM|ERSCHÖPFT/i.test(s || "");

/** E2 — un Abruf compte-t-il pour le Tracker ? `a` vient de losStand (porte `gezaehlt`). */
export function abrufBezahlt(a, heute) {
  const b = tag(a && a.bezahltAm);
  if (b) return !!heute && b <= heute;   // avec date : au paiement
  return !!(a && a.gezaehlt);            // sans date : à la validation (règle de l'app)
}

/** « NT beantragt (offen) » : Σ Menge des Nachträge déposés et pas encore tranchés (ref lv:<losId>). */
export const NT_OFFEN_STATUS = Object.freeze(["eingereicht", "pruefung"]);
export function ntBeantragtOffen(losId, nachtraege = []) {
  const aus = {};
  (Array.isArray(nachtraege) ? nachtraege : []).forEach((n) => {
    if (!n || n.ref !== `lv:${losId}` || !NT_OFFEN_STATUS.includes(n.status)) return;
    (Array.isArray(n.positionen) ? n.positionen : []).forEach((p) => { const k = nrKey(p && p.nr), m = num(p && p.menge); if (k && m > 0) aus[k] = R3((aus[k] || 0) + m); });
  });
  return aus;
}

/** §4.4 — la Handlung, dans cet ordre. */
export const HANDLUNG = Object.freeze({ NACHFASSEN: "NT läuft – nachfassen", JETZT: "➜ NT jetzt beantragen", EINPLANEN: "Prognose: NT einplanen", BEOBACHTEN: "beobachten", NICHTS: "–" });
export function handlung(z) {
  if (istAlarm(z.status) && z.ntBeantragt > 0) return HANDLUNG.NACHFASSEN;
  if (istAlarm(z.status)) return HANDLUNG.JETZT;
  if (z.ntBedarf > 0) return HANDLUNG.EINPLANEN;
  if (/ACHTUNG/i.test(z.status || "")) return HANDLUNG.BEOBACHTEN;
  return HANDLUNG.NICHTS;
}

/** L'Alarm-Zentrale d'UN Los. ctx = { reg, zuordnung, nachtraege, alleLose, heute } ; `stand` facultatif (déjà calculé). */
export function losAlarmZentrale(los, projekt, ctx = {}, stand = null) {
  const par = trackerParameter(projekt);
  const s = stand || losStand(los, { ...ctx, schwelle: par.alarm, alleLose: ctx.alleLose || (projekt && projekt.lose) || [los] });
  const heute = tag(ctx.heute);
  const bezahlteAbrufe = s.abrufe.filter((a) => abrufBezahlt(a, heute));
  const bezahlt = {};
  bezahlteAbrufe.forEach((a) => Object.entries(a.mengen || {}).forEach(([nr, m]) => { const k = nrKey(nr); bezahlt[k] = R3((bezahlt[k] || 0) + num(m)); }));
  // §3.4 M4 : le dernier LN payé (LN-Datum, sinon date de paiement) ; M5 : mois depuis le début (≥ 1), 0 sans LN payé.
  const daten = bezahlteAbrufe.map((a) => tag(a.datum)).filter(Boolean);
  const letzter = (daten.length ? daten : bezahlteAbrufe.map((a) => tag(a.bezahltAm)).filter(Boolean)).sort().pop() || null;
  const beginn = par.beginn || tag(los.zeitraum && los.zeitraum.von);
  const ende = par.ende || tag(los.zeitraum && los.zeitraum.bis);
  const monate = letzter && beginn ? Math.max(1, (ms(letzter) - ms(beginn)) / MS_TAG / TAGE_JE_MONAT) : letzter ? 1 : 0;
  const ntOffen = ntBeantragtOffen(los.id, ctx.nachtraege);
  const zeilen = s.positionen.map((p, i) => {
    const gesamt = p.soll, ist = bezahlt[p.nr] || 0;
    const quote = gesamt > 0 ? ist / gesamt : null;          // E14 : la même grandeur que losStand.quote, comptée selon E2
    const restQuote = quote == null ? 0 : 1 - quote;
    const rest = R3(gesamt - ist);
    const status = statusAus(gesamt, restQuote, par);
    const verbrauch = monate > 0 ? ist / monate : 0;           // §3.3 T
    const reichweite = verbrauch > 0 ? rest / verbrauch : null; // U
    const erschoepft = verbrauch > 0 && letzter ? isoPlusTage(letzter, (reichweite || 0) * TAGE_JE_MONAT) : null;   // V
    const ntBedarf = verbrauch > 0 && letzter && ende ? Math.max(0, Math.ceil(verbrauch * Math.max(0, (ms(ende) - ms(letzter)) / MS_TAG / TAGE_JE_MONAT) - rest - 1e-9)) : 0;   // W
    const ntVorschlag = istAlarm(status) ? Math.max(0, Math.ceil(gesamt * par.ziel - rest - 1e-9)) : 0;
    const z = { nr: p.nr, kurztext: p.kurztext, einheit: p.einheit, preis: p.preis, gesamt, bezahlt: ist, rest, restQuote, status,
      verbrauch: R3(verbrauch), reichweite: reichweite == null ? null : R2(reichweite), erschoepft, ntVorschlag, ntBedarf, ntBeantragt: ntOffen[p.nr] || 0,
      zeile: i, schluessel: restQuote + i / 1e6 };
    z.handlung = handlung(z);
    z.rot = { restQuote: gesamt > 0 && restQuote <= par.alarm, erschoepft: !!(erschoepft && ende && erschoepft < ende), ntVorschlag: ntVorschlag > 0, ntBedarf: ntBedarf > 0 };
    z.ocker = { restQuote: gesamt > 0 && restQuote > par.alarm && restQuote <= par.warn };
    return z;
  });
  const sortiert = zeilen.slice().sort((a, b) => a.schluessel - b.schluessel);
  // §3.4 : le budget du Los (même source que losStand) — % Rest = 1 − quote.
  const bQuote = s.budget.quote == null ? null : s.budget.quote, bRest = bQuote == null ? 0 : 1 - bQuote;
  const budgetStatus = statusAus(s.budget.soll, bRest, par);
  return {
    id: los.id, projektNr: s.projektNr, titel: s.titel, parameter: par, letzterBezahlt: letzter, monateAbStart: R2(monate),
    budget: { soll: s.budget.soll, restQuote: bRest, status: budgetStatus },
    kopf: `Los ${clean(s.projektNr)} · ${clean(s.titel)} · Budget-Rest ${pct(bRest)} · ${budgetStatus}`,
    zeilen: sortiert, abrufe: s.abrufe,
    posAlarm: zeilen.filter((z) => istAlarm(z.status)).length, posAchtung: zeilen.filter((z) => z.status === STATUS.ACHTUNG).length,
  };
}

/** L'Alarm-Zentrale du projet : un bloc par Los, AUCUN classement entre les Lose (§8). Le total est informatif (E7). */
export function alarmZentrale(projekt, ctx = {}) {
  const lose = (projekt && projekt.lose) || [];
  return lose.map((l) => losAlarmZentrale(l, projekt, { ...ctx, alleLose: lose }));
}

const PRIO = [[/JETZT/i, 4, "NT beantragen"], [/nachfassen/i, 3, "NT nachfassen"], [/einplanen/i, 2, "NT einplanen"]];
/** §4.4 — le Handlungsbedarf d'un Los : top 3 des positions (score > 0) + la 1re facture « RE offen ». */
export function handlungsbedarf(lz, { reg = [] } = {}, heute = null) {
  const kandidaten = lz.zeilen.map((z) => {
    const p = PRIO.find(([re]) => re.test(z.handlung)); if (!p) return null;
    const score = p[1] * 10 + (1 - Math.min(1, Math.max(0, z.restQuote))) + z.zeile / 1e5;
    const teile = [`Rest ${pct(z.restQuote)}`];
    if (p[1] === 2) teile.push(`Prognose: Bedarf von ${deZ(z.ntBedarf, 0)} bis Projektende nicht gedeckt`);
    else { if (z.erschoepft) teile.push(`voraussichtlich erschöpft am ${deDatum(z.erschoepft)}`); if (z.ntBeantragt > 0) teile.push(`NT ${deZ(z.ntBeantragt, 0)} beantragt`); }
    return { score, zeile1: `${z.nr} ${clean(z.kurztext)}`, badge: p[2], zeile2: teile.join(" · "), nr: z.nr };
  }).filter((k) => k && k.score > 0).sort((a, b) => b.score - a.score).slice(0, 3);
  const positionen = kandidaten.length ? kandidaten
    : [{ zeile1: "Keine kritischen Positionen", badge: "OK", zeile2: "Alle Positionen über der Warn-Schwelle, Prognose gedeckt" }];
  // 4e ligne : la PREMIÈRE facture « RE offen » (Rechnungs-Nr. posée, pas encore payée) dans l'ordre de saisie.
  const h = tag(heute);
  const offen = (lz.abrufe || []).filter((a) => clean(a.rechnungNr) && !(tag(a.bezahltAm) && h && tag(a.bezahltAm) <= h));
  let rechnung;
  if (offen.length) {
    const a = offen[0], r = (reg || []).find((x) => x && clean(x.nr) === clean(a.rechnungNr)) || null;
    const brutto = r ? (Number.isFinite(+r.brutto) && r.brutto !== "" && r.brutto != null ? +r.brutto : R2(num(r.netto) * (1 + lz.parameter.mwst))) : null;
    const teile = [brutto != null ? `${euro(R2(brutto))} brutto` : null, tag(a.datum) ? `LN vom ${deDatum(tag(a.datum))}` : null,
      `Zahlung der ${lz.parameter.firma} ausstehend`, offen.length > 1 ? `+${offen.length - 1} weitere` : null].filter(Boolean);
    rechnung = { zeile1: `Rechnung ${clean(a.rechnungNr)} (${clean(a.ln)})`, badge: "Zahlung prüfen", zeile2: teile.join(" · ") };
  } else rechnung = { zeile1: "Keine offenen Rechnungen", badge: "OK", zeile2: `Alle gestellten Rechnungen sind von der ${lz.parameter.firma} bezahlt` };
  return { positionen, rechnung };
}

// ------------------------------------------------------------
//  LES CLOCHES DU TRACKER (AN seulement ; AUS = lvLose.js#lvAlarme). Mêmes préfixe, type et destinataires que
//  lvAlarme (raeumeAuf range l'ancien étage) ; l'étage est dans l'id :
//   · « jetzt »  : position(s) Alarm/Erschöpft sans NT en cours → « Nachtrag beantragen » (wichtig/kritisch) ;
//   · « laeuft » : toutes les positions en alarme ont déjà un NT en cours → « NT läuft – nachfassen », sans redemander ;
//   · « prognose » : aucune alarme, mais NT-Bedarf > 0 → priorité « info » ;
//   · le budget du Los en alarme sonne comme une position ; le TOTAL du projet ne sonne pas (E7).
// ------------------------------------------------------------
export function lvAlarmeTracker(projekte = [], ctx = {}) {
  const meldungen = [], soll = [];
  const leg = (id, titel, text, prioritaet) => LV_ALARM_EMPFAENGER.forEach((an) => {
    const mid = `${id}:${an.split(":")[1]}`; soll.push(mid);
    meldungen.push({ id: mid, an, typ: LV_ALARM_TYP, prioritaet, titel, text, ziel: { view: "projekte" } });
  });
  (projekte || []).filter((p) => p && !p.geloescht && !p.archiviert && Array.isArray(p.lose) && p.lose.length).forEach((p) => {
    alarmZentrale(p, ctx).forEach((lz) => {
      const alarm = lz.zeilen.filter((z) => istAlarm(z.status));
      const budgetAlarm = istAlarm(lz.budget.status);
      const kopf = `${clean(p.titel)} · Los ${clean(lz.projektNr)}`;
      const zeile = (z) => `${z.nr} ${clean(z.kurztext)}: Rest ${pct(z.restQuote)}${z.ntBeantragt > 0 ? ` · NT ${deZ(z.ntBeantragt, 0)} beantragt` : ""}`;
      const erschoepft = alarm.some((z) => z.status === STATUS.ERSCHOEPFT) || lz.budget.status === STATUS.ERSCHOEPFT;
      if (alarm.length || budgetAlarm) {
        const jetzt = budgetAlarm || alarm.some((z) => z.handlung === HANDLUNG.JETZT);
        const etage = jetzt ? (erschoepft ? "jetzt-erschoepft" : "jetzt") : "laeuft";
        const titel = jetzt ? `${kopf}: ${erschoepft ? "erschöpft — Nachtrag beantragen" : "Alarm — Nachtrag beantragen"}` : `${kopf}: NT läuft – nachfassen`;
        const text = [budgetAlarm ? `Budget-Rest ${pct(lz.budget.restQuote)}` : null, ...alarm.map(zeile)].filter(Boolean).join(" · ");
        leg(`${LV_ALARM_PRAEFIX}${p.id}:${lz.id}:${etage}`, titel, text, jetzt ? (erschoepft ? "kritisch" : "wichtig") : "wichtig");   // enum de la maison : info | wichtig | kritisch
        return;
      }
      const prognose = lz.zeilen.filter((z) => z.ntBedarf > 0);
      if (prognose.length) leg(`${LV_ALARM_PRAEFIX}${p.id}:${lz.id}:prognose`, `${kopf}: Prognose — NT einplanen`,
        prognose.map((z) => `${z.nr} ${clean(z.kurztext)}: Bedarf ${deZ(z.ntBedarf, 0)} bis Projektende`).join(" · "), "info");
    });
  });
  return { meldungen, soll };
}
