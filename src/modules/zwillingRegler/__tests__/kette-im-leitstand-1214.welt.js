// ============================================================
//  AUTO-RES (14.12.2026) · concept:kette_im_leitstand_1214 — la lecture du Leitstand (leitstandLesen) pour le banc et la
//  scène : le monde de HF1 (hotfix-kette-1213.welt.js), les constats sous `wahr` comme laden.js, deux projets avec une
//  enveloppe LV en heures, et la file du serveur (faits Postfach-Radar et LN-Prüfscore), trois Schichten de plus « nicht durchgeführt ». DONNÉES INVENTÉES, aucun montant.
// ============================================================
import * as W from "./hotfix-kette-1213.welt.js";
import { namensSchluessel } from "../../../lib/format.js";
import { postfachRadarKonstate, lnPruefscoreKonstate } from "../../zwillingZustand/assistenten.js";

const alsServer = (name, k) => (k || []).map((x) => ({ ...x, id: `${name}:${x.id}`, herkunft: name }));
export const FAKTEN = () => [
  ...alsServer("ln_postfach_radar", postfachRadarKonstate({ gemessen: true, erwartungen: [0, 1, 2, 3, 4].map((d) => ({
    bestaetigt: true, stand: "ln_fehlt", baustelleKey: `${W.W50}|1`, baustelle: W.BAUSTELLEN.B, datum: `2026-12-0${7 + d}` })) })),
  ...alsServer("ln_pruefscore", lnPruefscoreKonstate([{ e: { key: `${W.W50}|2|0`, title: W.BAUSTELLEN.C }, s: { unterschiede: [{}, {}], stufe: "kritisch" } }])),
];
export const PROJEKTE = () => [
  { id: "p1", titel: "Projekt Nord (erfunden)", baustellen: [W.BAUSTELLEN.A], lose: [{ positionen: [{ nr: "1", einheit: "h", mengeLV: 400, mengeNT: 20 }], abrufe: [{ datum: "2026-12-03", mengen: { "1": 60 } }] }] },
  { id: "p2", titel: "Projekt Süd (erfunden)", baustellen: [W.BAUSTELLEN.B], lose: [{ positionen: [{ nr: "1", einheit: "Std", mengeLV: 50 }], abrufe: [] }] },
];
/** Les constats de HF1, plus trois Schichten du chantier A (mercredi KW 50) constatées « nicht durchgeführt » : le maillon 4
 *  perd alors sur deux chantiers (A et B) — de quoi choisir un chantier dans le détail. */
export function wahr() {
  const e = W.erfasst();
  const durch = { ...e.durch };
  for (let pi = 0; pi < 3; pi++) {
    const k = `${W.W50}_${namensSchluessel(`Mitarbeiter A${String(pi + 1).padStart(2, "0")} (erfunden)`)}`;
    durch[k] = { schichten: { ...((durch[k] && durch[k].schichten) || {}), [`b0:t2:p${pi}`]: { st: "nicht_durchgefuehrt", grund: "krank" } } };
  }
  return { ...e, durch };
}
/** La lecture du Leitstand (leitstandLesen) : les constats sous `wahr`, comme laden.js. */
export const daten = () => ({ weeks: W.wochen(), lnState: W.lnState(), istState: {}, wahr: wahr(), projekte: PROJEKTE(), lvMeldungen: null,
  soll: null, historie: { zeilen: [] }, fristen: [], quellen: {}, stand: W.JETZT, fakten: FAKTEN() });

