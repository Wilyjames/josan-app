// RECETTE-60 (22.12.2026) — aide de banc : la ville du Planspiel et les fonctions V1/V2 avec la carte des clés de la PROD
// (_schluessel-prod.json : les clés « an » du 22.12, paie exclue). Données INVENTÉES (MA-01…, Baustellen A/B/Nord…).
// Rien n'est lu ni écrit dans une base : les fonctions pures de l'app reçoivent l'état en argument, ou par appStandMelden (mémoire).
import { readFileSync } from "node:fs";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { appStandMelden, _appStandLeeren } from "../../modules/v2/anschluss/appStand.js";
import { _laufLeeren } from "../../modules/v2/anschluss/echt.js";
import { v2WerkzeugeSetzen, _werkzeugeLeeren } from "../../modules/v2/anschluss/werkzeugTor.js";
import { materialVerlauf, artikelStand } from "../../modules/material/logic.js";
import { machbarkeitAnlegen } from "../../modules/planspiel1215/host/machbarkeit1221.js";

export const PROD = Object.freeze(Object.fromEntries(JSON.parse(readFileSync(new URL("./_schluessel-prod.json", import.meta.url), "utf8")).an.map((k) => [k, "an"])));
/** Pose la carte de la prod (plus `extra` : { clé: "an"|"aus" }). */
export function prodAn(extra = {}) { const k = { ...PROD, ...extra }; schalterLeserSetzen(() => k); _readFromFuerBank(k); _laufLeeren(); }
export function aufraeumen() { schalterLeserSetzen(null); _readFromFuerBank({}); _appStandLeeren(); _laufLeeren(); _werkzeugeLeeren(); }
export const werkzeuge = () => v2WerkzeugeSetzen({ materialVerlauf, artikelStand });

/** « Machbarkeit » de la ville (host/machbarkeit1221.js, vrais modules, état de l'app) : fuer(montag, baustelle). */
export async function stadtMachbarkeit(stand, { jetzt = "2026-12-10T09:00:00.000Z" } = {}) {
  appStandMelden(stand);
  const app = { lesen: {} };
  machbarkeitAnlegen(app, { an: () => true, jetzt: () => jetzt });
  for (let i = 0; i < 400; i += 1) { if (app.machbarkeit.fuer("2026-12-14").stand !== "laedt") break; await new Promise((r) => setTimeout(r, 25)); }
  return app.machbarkeit;
}
/** L'état relu : preuve que rien n'a été modifié. */
export const kopie = (x) => JSON.parse(JSON.stringify(x));
