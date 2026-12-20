// V2-PROFILE15 (compte 3, 20.12.2026) — les scènes de V2Modi (Digitaler Zwilling), rendues côté serveur. N'importe QUE des modules
// présents dans l'arbre testé ; chaque scène est rendue DANS le processus du banc (la référence est le rendu clé absente ; aucun worktree, aucun fils).
// Données INVENTÉES (_echtWelt.js, _rechteLokal1219.js : copie sans paie). Aucune paie, aucune écriture.
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { V2Modi } from "../V2Zwilling.jsx";
import { echtStand } from "../../../anschluss/__tests__/_echtWelt.js";
import { alsProfil, rechteLeeren } from "./_rechteLokal1219.js";
import { _laufLeeren } from "../../../anschluss/echt.js";
import { appStandMelden, _appStandLeeren } from "../../../anschluss/appStand.js";

export const ECHT = "concept:v2_echte_daten_1217", REEL = "concept:v2_zwilling_reel_1219", MODI = "concept:v2_ecran_modi_1218",
  SZEN = "concept:v2_ecran_szenarien_1218", KONT = "concept:v2_kontinuitaet_experte_1219", PROFILE15 = "concept:v2_profile15_ecran_1220";
const BASIS = { [MODI]: "an", [SZEN]: "an" };

/** Les scènes : profil, clés posées, mode choisi par l'adresse (?v2zmodus=…, lue seulement avec la clé Kontinuität AN). */
export const SZENEN = Object.freeze({
  echtStart: { profil: "chefin", karte: { ...BASIS, [ECHT]: "an", [REEL]: "an" } },
  echtEinsatz: { profil: "einsatzleiter", karte: { ...BASIS, [ECHT]: "an", [REEL]: "an" } },
  echtKarte: { profil: "teamleiter", karte: { ...BASIS, [ECHT]: "an", [REEL]: "an", [KONT]: "an" }, modus: "karte" },
  echtOrganisation: { profil: "chefin", karte: { ...BASIS, [ECHT]: "an", [REEL]: "an", [KONT]: "an" }, modus: "organisation" },
  echtOrganisationVerwaltung: { profil: "verwaltung", karte: { ...BASIS, [ECHT]: "an", [REEL]: "an", [KONT]: "an" }, modus: "organisation" },
  echtOhneReel: { profil: "chefin", karte: { ...BASIS, [ECHT]: "an", [REEL]: "aus" }, modus: "organisation" },
  kopieStart: { profil: "chefin", karte: { ...BASIS, [ECHT]: "aus", [REEL]: "an" } },
  kopieOrganisation: { profil: "chefin", karte: { ...BASIS, [ECHT]: "aus", [REEL]: "an", [KONT]: "an" }, modus: "organisation" },
  mitarbeiter: { profil: "mitarbeiter", karte: { ...BASIS, [ECHT]: "an", [REEL]: "an", [KONT]: "an" }, modus: "organisation" },
});

/** Rend V2Modi. `extra` : clés ajoutées à la carte de la scène. L'appelant fige Date (stellen). */
export function zeigen(name, extra = {}, { stellen = () => {} } = {}) {
  const s = SZENEN[name];
  _laufLeeren(); _appStandLeeren();
  alsProfil(s.profil);
  const karte = { ...s.karte, ...extra };
  schalterLeserSetzen(() => karte);
  appStandMelden(echtStand(), { an: () => true, jetzt: () => 0 });
  stellen(Date.UTC(2026, 11, 15, 9, 0, 0));
  const hatFenster = Object.prototype.hasOwnProperty.call(globalThis, "window"); const altFenster = globalThis.window;
  if (s.modus) globalThis.window = { location: { search: `?v2zmodus=${s.modus}` }, history: { replaceState() {} } };
  try { return renderToStaticMarkup(h(V2Modi)); }
  finally { if (hatFenster) globalThis.window = altFenster; else delete globalThis.window; schalterLeserSetzen(null); rechteLeeren(); _appStandLeeren(); }
}
