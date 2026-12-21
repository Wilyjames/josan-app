// ============================================================
//  M10-A7 (04.12) lot T6a — LE RENDU des bancs AUS (vrai React, rendu serveur) : la partie « Schwelle eines Signals » du lot S
//  (SignalSchwelleTeil, le seul fichier existant que le lot T6a touche) — nue avec ses Schwellen déjà lues, puis dans la carte
//  du lot R (brouillon signal_schwelle), puis le Cockpit entier. Le MÊME fichier a servi à prendre les empreintes de la base
//  (ecb654f141, prod du 04.12) AVANT toute retouche : fixtures/zwilling-signal-regler-1204-aus.json. DONNÉES INVENTÉES.
// ============================================================
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import SignalSchwelleTeil from "../components/SignalSchwelleTeil.jsx";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { KARTE, VERLAUF, cockpit, regelKarte, SCHWELLE_ENTWURF } from "./_signal-schwelle-aus-render.js";
import { F } from "./_netz-cockpit-daten.js";

export { cockpit, regelKarte, SCHWELLE_ENTWURF };
/** Tout ce dont la partie a besoin pour exister : Cockpit, lot R, lot S — allumés. */
export const ALLES_AN = Object.freeze({ ...KARTE, "zwilling:rejeu_reglage_1203": "an", "zwilling:signal_schwelle_1204": "an" });
export const SCHWELLEN = Object.freeze({ max_stunden: 168, schwellen: [{ signal: "glocke:krank_gemeldet", stunden: 2, version: 3 }],
  liste: [{ version: 3, art: "anwenden", signal: "glocke:krank_gemeldet", alt: 0, neu: 2, zurueck_auf: null, quelle: "hand", grund: "erste Messung", von_ich: true, gilt: true }] });
const mit = (karte, f) => { schalterLeserSetzen(() => karte); try { return f(); } finally { schalterLeserSetzen(null); } };
/** La partie du lot S nue : Schwellen lues (`start`), aucun appel. */
export const teil = (karte, start = SCHWELLEN) => mit(karte, () => renderToStaticMarkup(createElement(SignalSchwelleTeil, { verlauf: VERLAUF, funktionen: F, start })));
/** La partie avant sa lecture (« Bitte warten … »). */
export const teilLaedt = (karte) => mit(karte, () => renderToStaticMarkup(createElement(SignalSchwelleTeil, { verlauf: VERLAUF, funktionen: F })));
