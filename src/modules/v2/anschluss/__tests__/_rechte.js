// V2-RACCORD LOT 4e · bancs : un profil courant et la table des droits (le STANDARD du code, rechteKatalog.js, pour les
// droits du Verlauf que sicht.js lit), posés par les mêmes portes que l'app (akteurKarte, rechteSpeicher).
import { akteurLeserSetzen } from "../../../../lib/akteurKarte.js";
import { setRechteZeilen, DROLE_ZU_ROLLE } from "../../../../lib/rechteSpeicher.js";
import { standardRollen } from "../../../../lib/rechteKatalog.js";
import { VERLAUF_RECHT } from "../sicht.js";

/** Les lignes { rolle, permission } du standard pour les droits que lit sicht.js. */
export function standardZeilen() {
  const z = [];
  for (const recht of [...new Set(Object.values(VERLAUF_RECHT).flat())]) {
    for (const d of standardRollen(recht) || []) if (DROLE_ZU_ROLLE[d]) z.push({ rolle: DROLE_ZU_ROLLE[d], permission: recht });
  }
  return z;
}
/** La session devient ce profil (drole), avec la table standard. */
export function alsProfil(drole, zeilen = standardZeilen()) {
  akteurLeserSetzen(drole ? () => ({ name: "", rolle: drole, drole }) : null);
  setRechteZeilen(zeilen);
}
/** Ni profil ni table. */
export function rechteLeeren() { akteurLeserSetzen(null); setRechteZeilen(null); }
