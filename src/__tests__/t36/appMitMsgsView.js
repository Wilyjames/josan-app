// T36 W3 (train 38) — lecteur commun des bancs qui lisent MsgsView DANS le texte d'App.jsx.
// MsgsView vit maintenant dans src/modules/mitteilungen/MsgsView.jsx ; App.jsx garde ses
// lignes 13650–13845 (import, réexport, lignes vides). Ce lecteur remet le corps de la fonction
// à ces mêmes lignes : le texte rendu est celui d'App.jsx avant le déplacement (même numérotation,
// même ordre des déclarations). Que ce corps soit octet pour octet l'ancien, c'est la preuve E1
// (e1-msgs-gleicher-text.test.js), pas ce fichier. Réécriture déclarée dans le RENDU W3.
import { readFileSync } from "node:fs";

const lies = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");

export const ERSTE_ZEILE = 13650;   // 1-indexée, comme dans l'éditeur
export const ZEILEN = 196;          // 13650–13845

/** Le texte de la fonction déplacée, sans le mot `export `. */
export function msgsViewQuelle() {
  const m = lies("../../modules/mitteilungen/MsgsView.jsx");
  const a = m.indexOf("export function MsgsView(");
  if (a < 0) throw new Error("MsgsView.jsx : « export function MsgsView( » introuvable");
  return m.slice(a + "export ".length).replace(/\n$/, "");
}

/** App.jsx, MsgsView remis à sa place. */
export function appMitMsgsView() {
  const app = lies("../../legacy/App.jsx").split("\n");
  const kopf = app[ERSTE_ZEILE - 1];
  if (!kopf.startsWith('import { MsgsView } from "../modules/mitteilungen/MsgsView.jsx";')) {
    throw new Error(`App.jsx:${ERSTE_ZEILE} n'est plus l'import de MsgsView`);
  }
  const corps = msgsViewQuelle().split("\n");
  if (corps.length !== ZEILEN) throw new Error(`MsgsView fait ${corps.length} lignes, pas ${ZEILEN}`);
  app.splice(ERSTE_ZEILE - 1, ZEILEN, ...corps);
  return app.join("\n");
}
