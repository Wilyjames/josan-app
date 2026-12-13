// ============================================================
//  Z1 · LOT N3 (13.12.2026) — audit app-BUSINESS-1213, HAUT 2 : L'ALARME LV SUR LA CONSOMMATION.
//
//  Constat : le reste d'une position ne baissait qu'avec les LN dont la facture est PAYÉE (Tracker) ou validée
//  (lvLose). Les heures faites, le LN envoyé et la facture ouverte ne consommaient rien : l'alarme « ≤ 25 % »
//  arrivait des semaines après le dépassement, ou jamais si le Zahlungseingang n'était pas saisi.
//
//  Règle (clé business:lv_verbrauch_alarm_1213, AUS par défaut) : une position CONSOMME tout ce que portent les LN
//  du Los (chaque Abruf saisi = LN versendet, qu'il soit sans facture, RE offen ou bezahlt), plus les quantités
//  « geleistet » encore sans LN quand l'appelant les connaît (`ctx.geleistet[losId][nr]`). Comme `mengeVerbraucht`
//  du Nachtrag-Modell, À PART du reste payé : la famille a son propre préfixe (`lv-verbrauch:`), le reste payé garde le sien.
//  Soll d'une position = Menge LV + la plus grande Menge-NT connue (import, saisie manuelle, Nachträge accordés).
//  Destinataires : ceux de l'alarme LV (Projektmanager et chefin), priorité « wichtig » (≤ seuil) ou « kritisch »
//  (consommation ≥ Soll). PUR : ni stockage, ni horloge, ni carte.
// ============================================================
import { clean } from "../../lib/format.js";
import { LV_ALARM_TYP, LV_ALARM_EMPFAENGER, nachtragMengenDesLos } from "./lvLose.js";
import { trackerParameter } from "./trackerEinstellungen.js";

export const LV_VERBRAUCH_ETAGE = "verbrauch";
/** Préfixe PROPRE à la famille (≠ « lv-alarm: ») : le raeumeAuf de l'alarme payée ne range jamais ces cloches, et le
 *  job serveur (20261213200000) les mène seul quand il a la main. */
export const LV_VERBRAUCH_PRAEFIX = "lv-verbrauch:";
const num = (x) => (Number.isFinite(+x) ? +x : 0);
const R3 = (x) => Math.round((+x || 0) * 1000) / 1000;
const nrKey = (x) => clean(x).replace(/\.+$/, "");
const deZ = (x, n = 1) => (Math.round((+x || 0) * 10 ** n) / 10 ** n).toFixed(n).replace(".", ",");
const pct = (q) => `${deZ(q * 100, 1)} %`;

/** La consommation d'un Los, position par position : [{ nr, kurztext, soll, verbraucht, rest, restAnteil, stufe }]. */
export function losVerbrauch(los, { nachtraege = [], geleistet = null, schwelle = 0.25 } = {}) {
  const L = los || {};
  const verbraucht = {};
  (L.abrufe || []).forEach((a) => { if (a) Object.entries(a.mengen || {}).forEach(([nr, m]) => { const k = nrKey(nr); verbraucht[k] = R3((verbraucht[k] || 0) + num(m)); }); });
  const gel = geleistet && geleistet[L.id] ? geleistet[L.id] : null;
  if (gel) Object.entries(gel).forEach(([nr, m]) => { const k = nrKey(nr); verbraucht[k] = R3((verbraucht[k] || 0) + num(m)); });
  const ntApp = nachtragMengenDesLos(L.id, nachtraege, { an: true });
  return (L.positionen || []).filter(Boolean).map((p) => {
    const nr = nrKey(p.nr);
    const soll = R3(num(p.mengeLV) + Math.max(num(p.mengeNT), num(p.mengeNTManuell), ntApp[nr] || 0));
    const v = verbraucht[nr] || 0, rest = R3(soll - v), restAnteil = soll > 0 ? rest / soll : 0;
    const stufe = !(soll > 0) ? "ohne_lv" : rest <= 0 ? "erschoepft" : restAnteil <= schwelle + 1e-12 ? "alarm" : "ok";
    return { nr, kurztext: clean(p.kurztext), soll, verbraucht: v, rest, restAnteil, stufe };
  });
}

/** Les cloches de la consommation. ctx = { nachtraege, geleistet }. Rend { meldungen, soll } (soll = ids attendus). */
export function lvVerbrauchAlarme(projekte = [], ctx = {}) {
  const meldungen = [], soll = [];
  (projekte || []).filter((p) => p && !p.geloescht && !p.archiviert && Array.isArray(p.lose) && p.lose.length).forEach((p) => {
    const schwelle = trackerParameter(p).alarm;
    p.lose.filter(Boolean).forEach((los) => {
      const alarm = losVerbrauch(los, { nachtraege: ctx.nachtraege || [], geleistet: ctx.geleistet || null, schwelle }).filter((z) => z.stufe === "alarm" || z.stufe === "erschoepft");
      if (!alarm.length) return;
      const erschoepft = alarm.some((z) => z.stufe === "erschoepft");
      const titel = `${clean(p.titel)} · Los ${clean(los.projektNr)}: ${erschoepft ? "Leistung über dem LV — Nachtrag beantragen" : "LV fast verbraucht (geleistet, LN, offene RE) — Nachtrag prüfen"}`;
      const text = alarm.map((z) => `${z.nr} ${z.kurztext}: verbraucht ${deZ(z.verbraucht, 1)} von ${deZ(z.soll, 1)} · Rest ${pct(z.restAnteil)}`).join(" · ");
      LV_ALARM_EMPFAENGER.forEach((an) => {
        const id = `${LV_VERBRAUCH_PRAEFIX}${p.id}:${los.id}:${an.split(":")[1]}`;
        soll.push(id);
        meldungen.push({ id, an, typ: LV_ALARM_TYP, prioritaet: erschoepft ? "kritisch" : "wichtig", titel, text, ziel: { view: "projekte" } });
      });
    });
  });
  return { meldungen, soll };
}

/** Pour la file (lvAlarm) : l'alarme payée ET la consommation, une liste. */
export function mitVerbrauch(basis, projekte, ctx = {}) {
  const v = lvVerbrauchAlarme(projekte, ctx);
  return { meldungen: [...((basis && basis.meldungen) || []), ...v.meldungen], soll: [...((basis && basis.soll) || []), ...v.soll] };
}
