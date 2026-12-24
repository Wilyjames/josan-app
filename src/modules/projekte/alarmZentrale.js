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
import { clean } from "../../lib/format.js";
import { LV_ALARM_PRAEFIX, LV_ALARM_TYP, LV_ALARM_EMPFAENGER } from "./lvLose.js"; import { projektFertig } from "./projektFertig1224.js";
import { STATUS as T_STATUS, statusVon } from "./tracker.js";
import { trackerStand } from "./trackerDaten.js";
import { trackerParameter } from "./trackerEinstellungen.js"; import { rechnungenOhneLv, stornierteNr } from "./rechnungOhneLv.js";   // 23.12.2026 : ein leeres LV ist nicht « bezahlt »
import { schalterAn } from "../../data/backendFlag.js"; import { NACHTRAG_MODELL_SCHALTER, modellProjekt, modellStand } from "./nachtragModell.js";   // M10-C5 D3 : un projet du Nachtrag-Modell sonne depuis le modèle

export { TRACKER_SCHALTER, trackerAn } from "./trackerEinstellungen.js";
import { HANDLUNG, R2, tag, deZ, pct } from "./handlungsbedarf.js";   // P1 23.12 : sorti d'ici (cycle avec nachtragModell.js)
export { HANDLUNG, handlungsbedarf, firmaMit } from "./handlungsbedarf.js";
const nrKey = (x) => clean(x).replace(/\.+$/, "");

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
    ...(k.prognoseVerlauf ? { prognoseVerlauf: k.prognoseVerlauf } : k.prognoseBasis ? { prognoseBasis: k.prognoseBasis } : {}),   // Z1 V394 (13.12) : clé zwilling:verlauf_ehrlich_1213 (AUS : absent)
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
    const fertig = projektFertig(p, tag(ctx.heute));   // 24.12.2026 : fini → seul un dépassement se dit, plus de Prognose
    const bloecke = schalterAn(NACHTRAG_MODELL_SCHALTER) && modellProjekt(p)   // M10-C5 D3 : « le calcul suit UNIQUEMENT ce modèle » — mêmes blocs (modellLos.alarm), budget = Σ positions (D3 du modèle), doublon = 2e ligne (D4)
      ? modellStand(p, { reg: ctx.reg || [], zuordnung: ctx.zuordnung || {}, nachtraege: ctx.nachtraege || [] }, { heute: tag(ctx.heute) || "" }).lose.map((l) => l.alarm)
      : alarmZentrale(p, ctx);
    bloecke.forEach((lz) => {
      const alarm = lz.zeilen.filter((z) => istAlarm(z.status) && !(fertig && !(z.restQuote < 0)));
      const budgetAlarm = istAlarm(lz.budget.status) && !(fertig && !(lz.budget.restQuote < 0));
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
      const prognose = fertig ? [] : lz.zeilen.filter((z) => z.ntBedarf > 0);
      if (prognose.length) leg(`${LV_ALARM_PRAEFIX}${p.id}:${lz.id}:prognose`, `${kopf}: Prognose — NT einplanen`,
        prognose.map((z) => `${z.nr} ${clean(z.kurztext)}: Bedarf ${deZ(z.ntBedarf, 0)} bis Projektende`).join(" · "), "info");
    });
  });
  return { meldungen, soll };
}
