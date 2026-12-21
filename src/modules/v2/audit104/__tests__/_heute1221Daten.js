// ============================================================
//  css:v2_mz_heute_1221 (K-MZ-CSS, compte 3, 21.12.2026) — DONNÉES INVENTÉES des bancs « Heute zuerst » : aucun nom de salarié,
//  aucun montant, aucun motif d'absence. Les actions V2 viennent de la copie fictive (kopieVerdikte), comme la Lage fictive.
// ============================================================
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { akteurLeserSetzen } from "../../../../lib/akteurKarte.js";
import { V2_AUDIT_104 } from "../schalter.js";
import { V2_AUDIT_104_SUITE } from "../suite.js";
import { V2_MZ_PFLICHT_ALARM } from "../pflichtAlarm.js";
import { V2_ECRAN_MZ } from "../../ansicht/mz/schalter.js";
import { V2_MZ_HEUTE_1221 } from "../heute1221.jsx";

export const HEUTE = "2026-12-21";
const ARBEIT = ["Bericht prüfen", "Material bestellen", "Fahrzeug zuweisen", "Sicherungsplan freigeben", "Schichtplan abstimmen",
  "Gerät zurückmelden", "Prüfprotokoll ergänzen", "Unterkunft bestätigen", "Abnahme vorbereiten", "Baustellenbegehung melden"];
const tag = (d) => `2026-12-${String(d).padStart(2, "0")}`;
/** n étapes : les 2/3 en retard, puis aujourd'hui, puis plus tard (titres de métier, aucun nom). */
export const schritte = (n) => Array.from({ length: n }, (_, i) => ({
  aufgabe_id: `s${i}`, titel: `${ARBEIT[i % ARBEIT.length]} · Abschnitt ${i + 1}`, funktion: "Einsatzleitung",
  frist: i < Math.ceil((2 * n) / 3) ? tag(10 + (i % 10)) : i % 2 ? HEUTE : tag(28),
}));
/** Le cas vu par le Chef : 13 retards et plus, aucun objectif, « Pflicht-Alarme: keine ». */
export const WIE_PROD = { heute: HEUTE, schritte: schritte(18), auftraege: [{ id: "a1", titel: "Ersatz für Abschnitt 4", funktion: "Einsatzleitung", frist: tag(18) }], signale: [] };
/** 30 tâches + une alarme obligatoire réelle (échéance passée). */
export const DREISSIG = { heute: HEUTE, schritte: schritte(29), auftraege: [{ id: "a1", titel: "Ersatz für Abschnitt 4", funktion: "Einsatzleitung", frist: tag(23) }],
  signale: [{ typ: "pflicht_x", funktion_id: "f-x", funktion: "Fuhrpark", pflicht: true, frist: tag(20) }, { typ: "kann_x", funktion_id: "f-y", funktion: "Fuhrpark", pflicht: false, frist: tag(19) }] };
export const WENIG = { heute: HEUTE, schritte: schritte(2), auftraege: [], signale: [] };
export const FAELLE = Object.freeze({ WIE_PROD, DREISSIG, WENIG });

export const BASIS = Object.freeze({ [V2_ECRAN_MZ]: "an", [V2_AUDIT_104]: "an", [V2_AUDIT_104_SUITE]: "an", [V2_MZ_PFLICHT_ALARM]: "an" });
export const AUS_WERTE = Object.freeze([undefined, "aus", "AN", true, "", "ein", "WURF"]);
/** La carte des clés : `w` = valeur de css:v2_mz_heute_1221 (undefined = absente, "WURF" = carte illisible pour cette clé). */
export function setzen(w, extra = {}) {
  const k = { ...BASIS, ...extra, ...(w === undefined || w === "WURF" ? {} : { [V2_MZ_HEUTE_1221]: w }) };
  if (w === "WURF") schalterLeserSetzen(() => new Proxy(k, { get: (o, p) => { if (p === V2_MZ_HEUTE_1221) throw new Error("illisible"); return o[p]; } }));
  else schalterLeserSetzen(() => k);
}
export const zuruecksetzen = () => { schalterLeserSetzen(null); akteurLeserSetzen(null); };

const Schirm = () => h("section", { "data-anker": "mein-zwilling" }, h("h2", null, "Meine Aufgaben"));
const useVerdikte = (fn) => ({ daten: fn(), echt: false, grund: null });
/** Le rendu serveur de l'enveloppe `mitAudit104` d'un module HeuteZuerst donné (l'actuel, ou celui d'avant le lot). */
export function rendu(modul, start) {
  akteurLeserSetzen(() => null);
  return renderToStaticMarkup(h(modul.mitAudit104(Schirm, { useVerdikte }), { ich: { drole: "einsatzleiter" }, start }));
}
