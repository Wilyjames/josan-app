// ============================================================
//  lv-lose (09.11.2026, Proprietaire) — suivi par POSITIONS LV et par LOS.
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
//
//  lv-lose L4 (09.11.2026, Proprietaire) — « À chaque fois qu'un LN ET la facture
//  équivalente du projet sortent, la somme est défalquée. » Le budget ne
//  baisse donc QUE par la PAIRE : un Abruf compté (LN + facture écrite et
//  validée) défalque ses quantités des positions ET le netto de sa facture du
//  budget. Une facture du Los sans LN est montrée (« ohne LN »), pas
//  défalquée. Le seuil se lit contre le TOTAL de la chose : 25 % de la somme
//  totale du Los (et du projet entier), 25 % de la quantité totale de chaque
//  position (LV + Nachtrag).
// ============================================================
import { clean, euro } from "../../lib/format.js"; import { mengeGenehmigtVon } from "./trackerStatus.js";   // T51 W3
import { isRegStorno, istGutschrift } from "../../lib/geld.js"; import { projektFertig } from "./projektFertig1224.js";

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

/** Audit 10.11.2026 (baustelle-ln M2) — la Menge-NT ACCORDÉE par l'app : les Nachträge `genehmigt` ou
 *  `abgerechnet` d'un Los (ref `lv:<losId>`), position par position. { [nr]: menge } */
export function nachtragMengenDesLos(losId, nachtraege = [], { an = false } = {}) {
  const aus = {};
  (Array.isArray(nachtraege) ? nachtraege : []).forEach((n) => {
    if (!n || n.ref !== `lv:${losId}` || !["genehmigt", "abgerechnet"].includes(n.status)) return;
    (Array.isArray(n.positionen) ? n.positionen : []).forEach((p) => {
      const k = nrKey(p && p.nr), m = num(an ? mengeGenehmigtVon(p) : p && p.menge);   // T51 W3 (E4) sous AN SEULEMENT : la Menge ACCORDÉE (clé absente = demandée). AUS (décision M1 11:01Z) : la lecture d'aujourd'hui, même si W3 a écrit mengeGenehmigt
      if (k && m > 0) aus[k] = R3((aus[k] || 0) + m);
    });
  });
  return aus;
}

/** Le calcul d'UN Los. ctx = { reg, zuordnung, schwelle, alleLose, nachtraege } */
export function losStand(los, ctx = {}) {
  const schwelle = ctx.schwelle != null ? +ctx.schwelle : LV_REST_SCHWELLE;
  const geschrieben = geschriebeneNr(ctx.reg);
  const bestaetigt = bestaetigteRechnungsNr(ctx.zuordnung);
  const abrufe = (los.abrufe || []).map((a) => ({ ...a, ...abrufStatus(a, { geschrieben, bestaetigt }) }));
  const ist = {}, offen = {};
  // projekte:ln_stand_massgeblich_1211 (AUS : ctx.lnVerbrauch absent, la boucle d'hier) — une LN-Nr. dont le LN ENVOYÉ fait foi compte par
  // ses quantités (lnStandMassgeblich.js#lnVerbrauch), une seule fois : l'Abruf de la même LN-Nr. ne fait plus que rapprocher.
  const lnV = ctx.lnVerbrauch && ctx.lnVerbrauch[los.id] ? ctx.lnVerbrauch[los.id] : null; const lnSchon = lnV ? new Set((lnV.lnNummern || []).map(schluessel)) : null;
  if (lnV) Object.entries(lnV.mengen || {}).forEach(([nr, m]) => { const k = nrKey(nr); ist[k] = R3((ist[k] || 0) + num(m)); });
  abrufe.forEach((a) => (lnSchon && lnSchon.has(schluessel(a.ln)) ? [] : Object.entries(a.mengen || {})).forEach(([nr, m]) => {
    const k = nrKey(nr), ziel = a.gezaehlt ? ist : offen;
    ziel[k] = R3((ziel[k] || 0) + num(m));
  }));
  // Audit 10.11.2026 (baustelle-ln M2) : la Menge-NT accordée dans l'app (Nachtrag genehmigt, ref lv:<losId>) compte.
  // Contre la Menge-NT de l'import (colonne « Menge - NT »), on garde la PLUS GRANDE des deux : le même Nachtrag,
  // repris plus tard dans le fichier du client, n'est pas compté deux fois.
  const ntApp = nachtragMengenDesLos(los.id, ctx.nachtraege, { an: !!ctx.trackerAn });
  const positionen = (los.positionen || []).map((p) => {
    const k = nrKey(p.nr), preis = num(p.preis);
    const mengeNT = Math.max(num(p.mengeNT), ntApp[k] || 0);
    const soll = R3(num(p.mengeLV) + mengeNT);
    const i = ist[k] || 0, rest = R3(soll - i);
    return {
      nr: k, kurztext: p.kurztext, einheit: p.einheit || einheitAusKurztext(p.kurztext).einheit, preis,
      mengeLV: num(p.mengeLV), mengeNT, soll, ist: i, offen: offen[k] || 0, rest,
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
  const netto = (r) => (istGutschrift(r) ? -Math.abs(num(r.netto)) : num(r.netto));
  const nachRechnungen = R2(rechnungen.reduce((s, r) => s + netto(r), 0));
  // L4 : la PAIRE. Seules les factures citées par un Abruf compté défalquent ;
  // une Gutschrift du Los défalque toujours (elle corrige une facture).
  const gepaart = new Set(abrufe.filter((x) => x.gezaehlt).map((x) => clean(x.rechnungNr)));
  const zitiert = new Set(abrufe.map((x) => clean(x.rechnungNr)).filter(Boolean));
  const abgerechnet = rechnungen.filter((r) => gepaart.has(clean(r.nr)) || istGutschrift(r));
  const nachAbrechnung = R2(abgerechnet.reduce((s, r) => s + netto(r), 0));
  const ohneLn = rechnungen.filter((r) => !zitiert.has(clean(r.nr)) && !istGutschrift(r)).map((r) => clean(r.nr));
  const budgetRest = R2(budgetSoll - nachAbrechnung);
  const abweichung = budgetSoll > 0 ? Math.abs(nachAbrechnung - nachMengen) / budgetSoll : 0;
  const budgetStufe = stufeAus(budgetSoll, budgetRest, schwelle);
  const alarmPositionen = positionen.filter((p) => ["nachtrag", "erschoepft", "ueber"].includes(p.stufe));
  return {
    id: los.id, projektNr: los.projektNr, titel: los.titel, zeitraum: los.zeitraum || null, schwelle,
    positionen, abrufe, unbekanntePositionen: unbekannt,
    budget: { soll: budgetSoll, nachAbrechnung, nachMengen, nachRechnungen, rest: budgetRest,
      quote: budgetSoll > 0 ? nachAbrechnung / budgetSoll : null, stufe: budgetStufe,
      abweichung: abweichung > LV_ABWEICHUNG_SCHWELLE, rechnungen: rechnungen.map((r) => clean(r.nr)),
      abgerechnet: abgerechnet.map((r) => clean(r.nr)), ohneLn },
    alarmPositionen,
    alarm: alarmPositionen.length > 0 || ["nachtrag", "erschoepft", "ueber"].includes(budgetStufe),
  };
}

const RANG = { ok: 0, ohne_lv: 0, nachtrag: 1, erschoepft: 2, ueber: 3 };

/** Le projet = ses Lose ; son alarme = le pire Los. null si aucun Los. */
export function projektLvStand(projekt, ctx = {}) {
  const lose = (projekt && projekt.lose) || [];
  if (!lose.length) return null;
  const schwelle = ctx.trackerAn && projekt.tracker && projekt.tracker.alarm != null && projekt.tracker.alarm !== "" && Number.isFinite(+projekt.tracker.alarm) ? +projekt.tracker.alarm : projekt.lvSchwelle != null ? projekt.lvSchwelle : ctx.schwelle;   // T51 W6 : AN → le seuil des Parameter du Tracker (tracker.js) ; AUS → la règle d'aujourd'hui
  const stand = lose.map((l) => losStand(l, { ...ctx, schwelle, alleLose: lose }));
  const soll = R2(stand.reduce((s, l) => s + l.budget.soll, 0));
  const ist = R2(stand.reduce((s, l) => s + l.budget.nachAbrechnung, 0));
  const rest = R2(soll - ist);
  // L4 : 25 % de la somme totale DU PROJET (tous les Lose) — un seuil de plus.
  const gesamtStufe = stufeAus(soll, rest, schwelle != null ? +schwelle : LV_REST_SCHWELLE);
  const schlimmste = stand.reduce((a, l) => {
    const r = Math.max(RANG[l.budget.stufe] || 0, ...l.alarmPositionen.map((p) => RANG[p.stufe] || 0));
    return r > a ? r : a;
  }, 0);   // le projet n'est jamais pire que son pire Los (moyenne pondérée) : gesamtStufe a sa propre cloche
  return {
    lose: stand, soll, nachAbrechnung: ist, nachRechnungen: R2(stand.reduce((s, l) => s + l.budget.nachRechnungen, 0)), rest, gesamtStufe,
    quote: soll > 0 ? ist / soll : null,
    stufe: Object.keys(RANG).find((k) => RANG[k] === schlimmste && k !== "ohne_lv") || "ok",
    alarmLose: stand.filter((l) => l.alarm).length,
    alarmPositionen: stand.reduce((s, l) => s + l.alarmPositionen.length, 0),
  };
}

/** Audit 10.11.2026 (baustelle-ln M1) — la Menge-NT MINIMALE qui sort une position de l'alarme :
 *  le plus petit entier m > 0 tel que (rest + m) / (soll + m) > schwelle. C'est une PROPOSITION chiffrée
 *  (le Projektmanager la corrige par « Bearbeiten » tant que le Nachtrag n'est pas eingereicht). */
export function nachtragMindestMenge(p, schwelle = LV_REST_SCHWELLE) {
  const soll = num(p && p.soll), rest = num(p && p.rest), s = Number.isFinite(+schwelle) ? +schwelle : LV_REST_SCHWELLE;
  if (!(s < 1)) return 0;
  let m = Math.max(1, Math.ceil((s * soll - rest) / (1 - s) - 1e-9));
  while ((rest + m) / (soll + m) <= s) m += 1;
  return m;
}

/** Préremplissage d'un Nachtrag : les positions en alarme d'un Los.
 *  Audit 10.11.2026 (baustelle-ln M1) : le Nachtrag n'est plus à 0,00 € — chaque position porte sa Menge-NT
 *  proposée (`nachtragMindestMenge`) et son montant (Menge × Preis du LV) ; `betrag` est leur somme. */
export function nachtragVorschlagAusLos(stand) {
  const pos = (stand && stand.alarmPositionen) || [];
  const schwelle = stand && stand.schwelle != null ? stand.schwelle : LV_REST_SCHWELLE;
  const positionen = pos.map((p) => {
    const menge = nachtragMindestMenge(p, schwelle);
    return { nr: p.nr, kurztext: p.kurztext, einheit: p.einheit, preis: p.preis, rest: p.rest, soll: p.soll,
      menge, betrag: R2(menge * num(p.preis)) };
  });
  return {
    art: "nicht_geplante_leistung",
    titel: `Nachtrag LV ${clean(stand && stand.projektNr)}`.trim(),
    positionen,
    betrag: R2(positionen.reduce((s, p) => s + p.betrag, 0)),
  };
}

// ------------------------------------------------------------
//  L4 — LES CLOCHES. Une cloche par Los en alarme (budget ou positions),
//  une par projet dont la somme totale tombe à ≤ 25 %. L'identifiant porte
//  l'étage : passer de « ≤ 25 % » à « ausgeschöpft » sonne une seconde fois ;
//  revenir dans le cadre (Nachtrag genehmigt → Menge-NT) range la cloche.
// ------------------------------------------------------------
export const LV_ALARM_PRAEFIX = "lv-alarm:";
export const LV_ALARM_TYP = "lv_alarm";
export const LV_ALARM_EMPFAENGER = ["dispo:projektmanager", "dispo:chefin"];
const STUFE_TEXT = { nachtrag: "≤ 25 % Rest — Nachtrag beantragen", erschoepft: "ausgeschöpft", ueber: "überschritten" };
const ALARM = ["nachtrag", "erschoepft", "ueber"];
const pctTxt = (rest, soll) => `${Math.round((soll > 0 ? rest / soll : 0) * 100)} %`;
const eur = (x) => euro(R2(x));
const deZ = (x) => String(R3(x)).replace(".", ",");

export function lvAlarme(projekte = [], ctx = {}) {
  const meldungen = [], soll = [];
  const leg = (id, titel, text, stufe) => LV_ALARM_EMPFAENGER.forEach((an) => {
    const mid = `${id}:${an.split(":")[1]}`;
    soll.push(mid);
    meldungen.push({ id: mid, an, typ: LV_ALARM_TYP, prioritaet: stufe === "nachtrag" ? "wichtig" : "kritisch",
      titel, text, ziel: { view: "projekte" } });
  });
  (projekte || []).filter((p) => p && !p.geloescht && !p.archiviert && Array.isArray(p.lose) && p.lose.length).forEach((p) => {
    const s = projektLvStand(p, ctx), nurUeber = projektFertig(p, ctx.heute);   // 24.12.2026 : projet fini → seul un dépassement se dit
    s.lose.forEach((l0) => {
      const l = !nurUeber ? l0 : { ...l0, budget: l0.budget.rest < 0 ? l0.budget : { ...l0.budget, stufe: "ok" }, alarmPositionen: l0.alarmPositionen.filter((x) => x.rest < 0) };
      if (!l.alarm || (nurUeber && !l.alarmPositionen.length && l.budget.stufe === "ok")) return;
      const stufen = [l.budget.stufe, ...l.alarmPositionen.map((x) => x.stufe)].filter((k) => ALARM.includes(k));
      const stufe = stufen.reduce((a, k) => (RANG[k] > RANG[a] ? k : a), "nachtrag");
      const budget = ALARM.includes(l.budget.stufe)
        ? [`Gesamtsumme Los: Rest ${eur(l.budget.rest)} von ${eur(l.budget.soll)} (${pctTxt(l.budget.rest, l.budget.soll)})`] : [];
      const pos = l.alarmPositionen.map((x) => `${x.nr} ${x.kurztext}: Rest ${deZ(x.rest)} von ${deZ(x.soll)} ${x.einheit} (${pctTxt(x.rest, x.soll)})`);
      leg(`${LV_ALARM_PRAEFIX}${p.id}:${l.id}:${stufe}`, `${clean(p.titel)} · Los ${clean(l.projektNr)}: ${STUFE_TEXT[stufe]}`,
        [...budget, ...pos].join(" · "), stufe);
    });
    if (ALARM.includes(s.gesamtStufe) && !(nurUeber && !(s.rest < 0))) {
      leg(`${LV_ALARM_PRAEFIX}${p.id}:gesamt:${s.gesamtStufe}`, `${clean(p.titel)}: Gesamtsumme ${STUFE_TEXT[s.gesamtStufe]}`,
        `Rest ${eur(s.rest)} von ${eur(s.soll)} (${pctTxt(s.rest, s.soll)}) über ${s.lose.length} ${s.lose.length === 1 ? "Los" : "Lose"}`, s.gesamtStufe);
    }
  });
  return { meldungen, soll };
}
