// ============================================================
//  T51 · W4 (12.11.2026, M1.ba-13) — L'ALARM-ZENTRALE du Nachtrag-Tracker.
//
//  Sur le modèle du tableur remis par le propriétaire (docs/NACHTRAG-TRACKER-SPEC.md §3.3, §3.4, §4.1, §4.4 ;
//  écarts : docs/T51-TABLEUR-VERS-APP.md, fiche W4). Pour chaque Los : ses positions classées par % Rest croissant
//  (départage stable par l'ordre du LV), la colonne « Handlung » à cinq issues, le « Handlungsbedarf »
//  (top 3 + 1re facture RE offen) ; et les cloches du Tracker (`lvAlarmeTracker`).
//
//  UNE SEULE SOURCE pour les chiffres (décision M1, 12.11) : statut LN « Bezahlt » (E2), % Rest, statut, Verbrauch,
//  Reichweite, Erschöpft voraussichtl., NT-Bedarf, NT-Vorschlag, NT beantragt = tracker.js (ba-14), via le pont de
//  l'app trackerDaten.js (ba-04) ; seuils = trackerEinstellungen.js (W6). Ce fichier n'ajoute QUE la Handlung, le tri,
//  le Handlungsbedarf et les cloches, et n'écrit dans aucun de ces trois fichiers.
//  `abruf.validiert` (E2, « sans date mais validé ») est posé par le pont depuis state:rechnungzuordnung (ba-04).
//
//  INTERRUPTEUR read_from["projekte:nachtrag_tracker"] = "an" (trackerEinstellungen.trackerAn). AUS : rien de ce
//  fichier n'est appelé — LvWaechter sonne `lvLose.js#lvAlarme` comme aujourd'hui (banc t51-w4-glocke-aus).
//
//  DÉCISIONS (M1, à revoir si le propriétaire tranche autrement), déclarées dans le RENDU :
//   · E2 (dans tracker.js) : date de paiement ≤ heute = Bezahlt ; date future = RE offen ; sans date = RE offen, même validé (définitif, ohneDatumZaehltValidiert = false).
//   · E7 : le total du projet est INFORMATIF sous AN (aucune cloche « gesamt »).
//   · E17 : une position SANS quantité (Menge gesamt = 0 ou vide) est EXCLUE du tri et du Handlungsbedarf (`ohneMenge`).
//  Logique PURE (ni stockage, ni horloge implicite : `heute` est passé).
// ============================================================
import { clean, euro } from "../../lib/format.js";
import { LV_ALARM_PRAEFIX, LV_ALARM_TYP, LV_ALARM_EMPFAENGER } from "./lvLose.js";
import { STATUS as T_STATUS, LN_STATUS, statusVon } from "./tracker.js";
import { trackerStand } from "./trackerDaten.js";
import { trackerParameter } from "./trackerEinstellungen.js"; import { rechnungenOhneLv, rechnungHinweis, stornierteNr } from "./rechnungOhneLv.js";   // 23.12.2026 : ein leeres LV ist nicht « bezahlt »
import { schalterAn } from "../../data/backendFlag.js"; import { NACHTRAG_MODELL_SCHALTER, modellProjekt, modellStand } from "./nachtragModell.js";   // M10-C5 D3 : un projet du Nachtrag-Modell sonne depuis le modèle

export { TRACKER_SCHALTER, trackerAn } from "./trackerEinstellungen.js";
const R2 = (x) => Math.round((+x || 0) * 100) / 100;
const nrKey = (x) => clean(x).replace(/\.+$/, "");
const tag = (x) => { const s = String(x || "").slice(0, 10); return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : null; };
const deDatum = (iso) => (iso ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}` : "");
const deZ = (x, n = 1) => (Math.round((+x || 0) * 10 ** n) / 10 ** n).toFixed(n).replace(".", ",");
const pct = (q) => `${deZ(q * 100, 1)} %`;

/** Les seuils et dates du projet : trackerParameter de W6 ; `firma` pour les textes du Handlungsbedarf. */
export function azParameter(projekt) {
  const p = trackerParameter(projekt);
  return { ...p, beginn: tag(p.beginn), ende: tag(p.ende), firma: p.auftraggeber || "Auftraggeber" };
}

/** §4.1 — les mots du statut (ceux de tracker.js ; STRICH = la base nulle). */
export const STATUS = Object.freeze({ STRICH: T_STATUS.LEER, ERSCHOEPFT: T_STATUS.ERSCHOEPFT, ALARM: T_STATUS.ALARM, ACHTUNG: T_STATUS.ACHTUNG, OK: T_STATUS.OK });
export const statusAus = (gesamt, restQuote, par) => statusVon(restQuote, gesamt, par);
const istAlarm = (s) => /ALARM|ERSCHÖPFT/i.test(s || "");

/** §4.4 — la Handlung, dans cet ordre. */
export const HANDLUNG = Object.freeze({ NACHFASSEN: "NT läuft – nachfassen", JETZT: "➜ NT jetzt beantragen", EINPLANEN: "Prognose: NT einplanen", BEOBACHTEN: "beobachten", NICHTS: "–" });
export function handlung(z) {
  if (istAlarm(z.status) && (z.ntBeantragt > 0 || z.ntInPruefung > 0)) return HANDLUNG.NACHFASSEN;   // F8 (M1, 12.11) : un NT en Prüfung compte comme en cours
  if (istAlarm(z.status)) return HANDLUNG.JETZT;
  if (z.ntBedarf > 0) return HANDLUNG.EINPLANEN;
  if (/ACHTUNG/i.test(z.status || "")) return HANDLUNG.BEOBACHTEN;
  return HANDLUNG.NICHTS;
}

/** F8 (M1, 12.11 ; audit ba-13) : Σ Menge des Nachträge du Los encore « in Prüfung » (ref lv:<losId>), par position.
 *  Le registre du tableur les range en Entwurf (trackerStatus, W3) : ils n'entrent pas dans « NT beantragt » ; mais
 *  l'Alarm-Zentrale ne doit plus dire « jetzt beantragen » quand un NT est déjà en route (sinon : doublon). */
export function ntInPruefung(losId, nachtraege = []) {
  const aus = {};
  (Array.isArray(nachtraege) ? nachtraege : []).forEach((n) => {
    if (!n || clean(n.ref) !== `lv:${losId}` || clean(n.status) !== "pruefung") return;
    (Array.isArray(n.positionen) ? n.positionen : []).forEach((p) => { const k = nrKey(p && p.nr), m = +(p && p.menge) || 0; if (k && m > 0) aus[k] = (aus[k] || 0) + m; });
  });
  return aus;
}

/** Un bloc de l'Alarm-Zentrale à partir d'un Los de tracker.js (`tl`) et du Los de l'app (`los`). */
function block(tl, los, par, nachtraege = []) {
  const pruef = ntInPruefung(los.id, nachtraege);
  const einheit = new Map((los.positionen || []).filter(Boolean).map((p) => [nrKey(p.nr), p.einheit || ""]));
  const zeilen = tl.positionen.map((p) => {
    const z = { nr: p.nr, kurztext: p.kurztext, einheit: einheit.get(p.nr) || "", preis: p.preis, gesamt: p.gesamt, bezahlt: p.mengeBezahlt,
      rest: p.rest, restQuote: p.restAnteil, status: p.status, verbrauch: p.verbrauch, reichweite: p.reichweite, erschoepft: p.erschoepftAm,
      ntVorschlag: p.ntVorschlag, ntBedarf: p.ntBedarf, ntBeantragt: p.ntBeantragt, ntInPruefung: pruef[p.nr] || 0, zeile: p.zeile, schluessel: p.restAnteil + p.zeile / 1e6 };
    z.handlung = handlung(z);
    z.rot = { restQuote: p.gesamt > 0 && p.restAnteil <= par.alarm + 1e-12, erschoepft: !!p.erschoepftVorEnde, ntVorschlag: p.ntVorschlag > 0, ntBedarf: p.ntBedarf > 0 };
    z.ocker = { restQuote: p.gesamt > 0 && p.restAnteil > par.alarm + 1e-12 && p.restAnteil <= par.warn + 1e-12 };
    return z;
  });
  const k = tl.kpi;
  return {
    id: los.id, projektNr: clean(los.projektNr), titel: clean(los.titel), parameter: par, letzterBezahlt: k.letzterBezahlterLN, monateAbStart: R2(k.monateAbStart),
    budget: { soll: k.budget, restQuote: k.restAnteil, status: k.status },
    kopf: `Los ${clean(los.projektNr)} · ${clean(los.titel)} · Budget-Rest ${pct(k.restAnteil)} · ${k.status}`,
    zeilen: zeilen.filter((z) => z.gesamt > 0).sort((a, b) => a.schluessel - b.schluessel),   // E17 : sans quantité → hors du tri
    ohneMenge: zeilen.filter((z) => !(z.gesamt > 0)).map((z) => z.nr),
    ln: tl.ln, abrufe: los.abrufe || [],
    posAlarm: k.posAlarm, posAchtung: k.posAchtung,
    ...(k.prognoseVerlauf ? { prognoseVerlauf: k.prognoseVerlauf } : {}),   // Z1 V394 (13.12) : clé zwilling:verlauf_ehrlich_1213 (AUS : absent)
  };
}

/** L'Alarm-Zentrale du projet : un bloc par Los, AUCUN classement entre les Lose (§8). Le total est informatif (E7).
 *  ctx = { reg, zuordnung, nachtraege, heute }. */
export function alarmZentrale(projekt, ctx = {}) {
  const lose = ((projekt && projekt.lose) || []).filter(Boolean);
  if (!lose.length) return [];
  const par = azParameter(projekt);
  const st = trackerStand(projekt, { reg: ctx.reg || [], zuordnung: ctx.zuordnung || {}, nachtraege: ctx.nachtraege || [] }, { heute: tag(ctx.heute) || "" });
  const ohneLv = rechnungenOhneLv(projekt, ctx.reg), weg = stornierteNr(ctx.reg);
  return lose.map((l, i) => ({ ...block(st.lose[i], l, par, ctx.nachtraege || []), ...(ohneLv.length ? { ohneLv } : {}), ...(weg.size ? { storniert: weg } : {}) }));
}

/** L'Alarm-Zentrale d'UN Los (calculée sur tout le projet : le doublon de Rechnungs-Nr. se cherche sur tous les Lose, E1). */
export function losAlarmZentrale(los, projekt, ctx = {}) {
  return alarmZentrale(projekt, ctx).find((b) => b.id === los.id) || null;
}

const PRIO = [[/JETZT/i, 4, "NT beantragen"], [/nachfassen/i, 3, "NT nachfassen"], [/einplanen/i, 2, "NT einplanen"]];
/** §4.4 — le Handlungsbedarf d'un Los : top 3 des positions (score > 0) + la 1re facture « RE offen ». */
export function handlungsbedarf(lz) {
  const kandidaten = lz.zeilen.map((z) => {
    const p = PRIO.find(([re]) => re.test(z.handlung)); if (!p) return null;
    const score = p[1] * 10 + (1 - Math.min(1, Math.max(0, z.restQuote))) + z.zeile / 1e5;
    const teile = [`Rest ${pct(z.restQuote)}`];
    if (p[1] === 2) teile.push(`Prognose: Bedarf von ${deZ(z.ntBedarf, 0)} bis Projektende nicht gedeckt`);
    else { if (z.erschoepft) teile.push(`voraussichtlich erschöpft am ${deDatum(z.erschoepft)}`); if (z.ntBeantragt > 0) teile.push(`NT ${deZ(z.ntBeantragt, 0)} beantragt`); if (z.ntInPruefung > 0) teile.push(`NT ${deZ(z.ntInPruefung, 0)} in Prüfung`); }
    return { score, zeile1: `${z.nr} ${clean(z.kurztext)}`, badge: p[2], zeile2: teile.join(" · "), nr: z.nr };
  }).filter((k) => k && k.score > 0).sort((a, b) => b.score - a.score).slice(0, 3);
  const positionen = kandidaten.length ? kandidaten
    : [{ zeile1: "Keine kritischen Positionen", badge: "OK", zeile2: lz.prognoseVerlauf ? "Alle Positionen über der Warn-Schwelle · keine Prognose: noch zu wenig Verlauf" : "Alle Positionen über der Warn-Schwelle, Prognose gedeckt" }];   // Z1 V394 : « Prognose gedeckt » serait faux sans prognose (AN seulement)
  // 4e ligne : la PREMIÈRE facture « RE offen » (statut LN de tracker.js, E2) dans l'ordre de saisie.
  const offen = (lz.ln || []).filter((x) => x.status === LN_STATUS.RE_OFFEN);
  const hin = rechnungHinweis(lz); let rechnung = offen.length && !(hin && hin.badge === "RE fehlt") ? null : hin; if (rechnung) return { positionen, rechnung };
  if (offen.length) {
    const x = offen[0];
    const teile = [x.rechnungBrutto > 0 ? `${euro(R2(x.rechnungBrutto))} brutto` : null, tag(x.datum) ? `LN vom ${deDatum(tag(x.datum))}` : null,
      `Zahlung der ${lz.parameter.firma} ausstehend`, offen.length > 1 ? `+${offen.length - 1} weitere` : null].filter(Boolean);
    rechnung = { zeile1: `Rechnung ${clean(x.rechnungNr)} (${clean(x.ln)})`, badge: "Zahlung prüfen", zeile2: teile.join(" · ") };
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
    const bloecke = schalterAn(NACHTRAG_MODELL_SCHALTER) && modellProjekt(p)   // M10-C5 D3 : « le calcul suit UNIQUEMENT ce modèle » — mêmes blocs (modellLos.alarm), budget = Σ positions (D3 du modèle), doublon = 2e ligne (D4)
      ? modellStand(p, { reg: ctx.reg || [], zuordnung: ctx.zuordnung || {}, nachtraege: ctx.nachtraege || [] }, { heute: tag(ctx.heute) || "" }).lose.map((l) => l.alarm)
      : alarmZentrale(p, ctx);
    bloecke.forEach((lz) => {
      const alarm = lz.zeilen.filter((z) => istAlarm(z.status));
      const budgetAlarm = istAlarm(lz.budget.status);
      const kopf = `${clean(p.titel)} · Los ${clean(lz.projektNr)}`;
      const zeile = (z) => `${z.nr} ${clean(z.kurztext)}: Rest ${pct(z.restQuote)}${z.ntBeantragt > 0 ? ` · NT ${deZ(z.ntBeantragt, 0)} beantragt` : ""}${z.ntInPruefung > 0 ? ` · NT ${deZ(z.ntInPruefung, 0)} in Prüfung` : ""}`;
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
