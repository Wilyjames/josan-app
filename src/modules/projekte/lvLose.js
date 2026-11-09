// ============================================================
//  lv-lose (09.11.2026, Wilfrid) — suivi par POSITIONS LV et par LOS.
//
//  Un projet (Maßnahme, une Vergabe-Nr.) peut avoir plusieurs Lose ; chaque
//  Los a sa Projekt-Nr., son Zeitraum, son LV (positions : Preis × Menge-LV)
//  et son propre calcul. Deux suivis, côte à côte :
//   · MENGEN : chaque Leistungsnachweis (Abruf) défalque ses quantités des
//     positions — SEULEMENT quand sa Rechnung est écrite (registre
//     Rechnungsausgang, ni storno ni Gutschrift) ET validée (bestätigt par le
//     LN-Management). Sinon il est « offen » : montré, jamais déduit.
//   · BUDGET : les factures du registre rattachées au Los (clé Objekt /
//     Baustelle, ou numéro cité par un Abruf) dont le Leistungszeitraum tombe
//     dans le Zeitraum du Los diminuent le budget.
//  Alarme : il reste ≤ 25 % (réglable) → « Nachtrag beantragen » ; ≤ 0 →
//  « LV überschritten ». Logique PURE : aucun accès au stockage ici.
// ============================================================
import { clean } from "../../lib/format.js";
import { isRegStorno, istGutschrift } from "../../lib/geld.js";

export const LV_REST_SCHWELLE = 0.25;
export const LV_ABWEICHUNG_SCHWELLE = 0.02;
const R2 = (x) => Math.round((+x || 0) * 100) / 100;
const R3 = (x) => Math.round((+x || 0) * 1000) / 1000;
const num = (x) => (Number.isFinite(+x) ? +x : 0);
const nrKey = (x) => clean(x).replace(/\.+$/, "");
const schluessel = (x) => clean(x).toLowerCase();

/** « [h] Einsatz … » → { einheit: "h", text: "Einsatz …" }. */
export function einheitAusKurztext(kurztext) {
  const t = clean(kurztext);
  const m = /^\[([^\]]+)\]\s*(.*)$/.exec(t);
  return m ? { einheit: clean(m[1]), text: clean(m[2]) } : { einheit: "", text: t };
}

/** Numéros de facture VALIDÉS par le LN-Management (state:rechnungzuordnung). */
export function bestaetigteRechnungsNr(zuordnung) {
  const s = new Set();
  Object.values(zuordnung || {}).forEach((z) => {
    if (z && z.bestaetigt && !z.abgelehnt && clean(z.nr)) s.add(clean(z.nr));
  });
  return s;
}

/** Une facture « écrite » : dans le registre, ni storno ni Gutschrift. */
const geschriebeneNr = (reg) => {
  const s = new Set();
  (reg || []).forEach((r) => { if (r && clean(r.nr) && !isRegStorno(r.status) && !istGutschrift(r)) s.add(clean(r.nr)); });
  return s;
};

/** Pourquoi un Abruf compte ou non. { gezaehlt, grund } */
export function abrufStatus(abruf, { geschrieben, bestaetigt }) {
  const nr = clean(abruf && abruf.rechnungNr);
  if (!nr) return { gezaehlt: false, grund: "ohne_rechnung" };
  if (!geschrieben.has(nr)) return { gezaehlt: false, grund: "rechnung_fehlt" };
  if (!bestaetigt.has(nr)) return { gezaehlt: false, grund: "nicht_validiert" };
  return { gezaehlt: true, grund: null };
}

const stufeAus = (soll, rest, schwelle) => {
  if (!(soll > 0)) return "ohne_lv";
  if (rest < 0) return "ueber";
  if (rest <= 0) return "erschoepft";
  if (rest / soll <= schwelle) return "nachtrag";
  return "ok";
};

/** Le Zeitraum d'une facture touche-t-il celui du Los ? Sans dates : oui. */
const imZeitraum = (row, zr) => {
  const von = (zr && zr.von) || null, bis = (zr && zr.bis) || null;
  const rv = row.von || row.datum || null, rb = row.bis || row.von || row.datum || null;
  if (!rv && !rb) return true;
  if (bis && rv && String(rv).slice(0, 10) > bis) return false;
  if (von && rb && String(rb).slice(0, 10) < von) return false;
  return true;
};

/** Les factures du registre rattachées au Los. */
export function rechnungenDesLos(los, reg, alleLose = []) {
  const keys = new Set([los.projektNr, ...(los.rechnungsSchluessel || [])].map(schluessel).filter(Boolean));
  const nrAusAbrufen = new Set((los.abrufe || []).map((a) => clean(a.rechnungNr)).filter(Boolean));
  // Un numéro cité par l'Abruf d'un AUTRE Los appartient à cet autre Los.
  const fremd = new Set();
  (alleLose || []).forEach((l) => { if (l && l.id !== los.id) (l.abrufe || []).forEach((a) => clean(a.rechnungNr) && fremd.add(clean(a.rechnungNr))); });
  return (reg || []).filter((r) => {
    if (!r || !clean(r.nr) || isRegStorno(r.status)) return false;
    const nr = clean(r.nr);
    if (nrAusAbrufen.has(nr)) return true;
    if (fremd.has(nr)) return false;
    const passt = [r.anr, r.baustelle, r.objekt].some((x) => keys.has(schluessel(x)));
    return passt && imZeitraum(r, los.zeitraum);
  });
}

/** Le calcul d'UN Los. ctx = { reg, zuordnung, schwelle, alleLose } */
export function losStand(los, ctx = {}) {
  const schwelle = ctx.schwelle != null ? +ctx.schwelle : LV_REST_SCHWELLE;
  const geschrieben = geschriebeneNr(ctx.reg);
  const bestaetigt = bestaetigteRechnungsNr(ctx.zuordnung);
  const abrufe = (los.abrufe || []).map((a) => ({ ...a, ...abrufStatus(a, { geschrieben, bestaetigt }) }));
  const ist = {}, offen = {};
  abrufe.forEach((a) => Object.entries(a.mengen || {}).forEach(([nr, m]) => {
    const k = nrKey(nr), ziel = a.gezaehlt ? ist : offen;
    ziel[k] = R3((ziel[k] || 0) + num(m));
  }));
  const positionen = (los.positionen || []).map((p) => {
    const k = nrKey(p.nr), preis = num(p.preis);
    const soll = R3(num(p.mengeLV) + num(p.mengeNT));
    const i = ist[k] || 0, rest = R3(soll - i);
    return {
      nr: k, kurztext: p.kurztext, einheit: p.einheit || einheitAusKurztext(p.kurztext).einheit, preis,
      mengeLV: num(p.mengeLV), mengeNT: num(p.mengeNT), soll, ist: i, offen: offen[k] || 0, rest,
      quote: soll > 0 ? i / soll : null,
      betragSoll: R2(preis * soll), betragIst: R2(preis * i),
      stufe: stufeAus(soll, rest, schwelle),
    };
  });
  const unbekannt = Object.keys({ ...ist, ...offen }).filter((k) => !positionen.some((p) => p.nr === k));
  const budgetSoll = R2(positionen.reduce((s, p) => s + p.betragSoll, 0));
  const nachMengen = R2(positionen.reduce((s, p) => s + p.betragIst, 0));
  const rechnungen = rechnungenDesLos(los, ctx.reg, ctx.alleLose);
  // Une Gutschrift (netto négatif ou typée) diminue la consommation.
  const nachRechnungen = R2(rechnungen.reduce((s, r) => s + (istGutschrift(r) ? -Math.abs(num(r.netto)) : num(r.netto)), 0));
  const budgetRest = R2(budgetSoll - nachRechnungen);
  const abweichung = budgetSoll > 0 ? Math.abs(nachRechnungen - nachMengen) / budgetSoll : 0;
  const budgetStufe = stufeAus(budgetSoll, budgetRest, schwelle);
  const alarmPositionen = positionen.filter((p) => ["nachtrag", "erschoepft", "ueber"].includes(p.stufe));
  return {
    id: los.id, projektNr: los.projektNr, titel: los.titel, zeitraum: los.zeitraum || null, schwelle,
    positionen, abrufe, unbekanntePositionen: unbekannt,
    budget: { soll: budgetSoll, nachMengen, nachRechnungen, rest: budgetRest,
      quote: budgetSoll > 0 ? nachRechnungen / budgetSoll : null, stufe: budgetStufe,
      abweichung: abweichung > LV_ABWEICHUNG_SCHWELLE, rechnungen: rechnungen.map((r) => clean(r.nr)) },
    alarmPositionen,
    alarm: alarmPositionen.length > 0 || ["nachtrag", "erschoepft", "ueber"].includes(budgetStufe),
  };
}

const RANG = { ok: 0, ohne_lv: 0, nachtrag: 1, erschoepft: 2, ueber: 3 };

/** Le projet = ses Lose ; son alarme = le pire Los. null si aucun Los. */
export function projektLvStand(projekt, ctx = {}) {
  const lose = (projekt && projekt.lose) || [];
  if (!lose.length) return null;
  const schwelle = projekt.lvSchwelle != null ? projekt.lvSchwelle : ctx.schwelle;
  const stand = lose.map((l) => losStand(l, { ...ctx, schwelle, alleLose: lose }));
  const soll = R2(stand.reduce((s, l) => s + l.budget.soll, 0));
  const ist = R2(stand.reduce((s, l) => s + l.budget.nachRechnungen, 0));
  const schlimmste = stand.reduce((a, l) => {
    const r = Math.max(RANG[l.budget.stufe] || 0, ...l.alarmPositionen.map((p) => RANG[p.stufe] || 0));
    return r > a ? r : a;
  }, 0);
  return {
    lose: stand, soll, nachRechnungen: ist, rest: R2(soll - ist),
    stufe: Object.keys(RANG).find((k) => RANG[k] === schlimmste && k !== "ohne_lv") || "ok",
    alarmLose: stand.filter((l) => l.alarm).length,
    alarmPositionen: stand.reduce((s, l) => s + l.alarmPositionen.length, 0),
  };
}

/** Préremplissage d'un Nachtrag : les positions en alarme d'un Los. */
export function nachtragVorschlagAusLos(stand) {
  const pos = (stand && stand.alarmPositionen) || [];
  return {
    art: "nicht_geplante_leistung",
    titel: `Nachtrag LV ${clean(stand && stand.projektNr)}`.trim(),
    positionen: pos.map((p) => ({ nr: p.nr, kurztext: p.kurztext, einheit: p.einheit, preis: p.preis, rest: p.rest, soll: p.soll })),
  };
}
