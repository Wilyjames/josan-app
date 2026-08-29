// ============================================================
//  V10 · L'ŒIL — VISER AILLEURS N'EFFACE PAS L'ETAT DE L'ORGANE
//  (K-0086, 29.08).
//
//  L'Œil a un sol a lui (vite preview sur 4173) et `--url` le fait viser
//  ailleurs : la production, une autre preview, un autre port. Cette
//  visee croisee est legitime, et c'est meme elle qui a clos K-0086 —
//  josan-cockpit.de et le sol local rendent les six MEMES empreintes,
//  octet pour octet.
//
//  MAIS elle ecrivait son rapport dans le fichier de l'organe,
//  OEIL-LETZTER-LAUF.json, celui que la ronde lit pour deposer ses
//  konstats. Un lauf sur la production remplacait donc en silence l'etat
//  du sol propre : pendant ce tick, il a fallu le sauver et le remettre
//  a la main, ce qui ne se demande a personne et que personne ne devine.
//
//  Ce banc tient les deux moities de la garde :
//   ① un sol etranger ecrit A COTE, sous son hote — jamais dans le
//     fichier que la ronde interroge ;
//   ② `--referenz` depuis un sol etranger est REFUSE, et le refus se dit.
//     Meme doctrine que n426 : le referentiel ne se grave pas avec des
//     pixels venus d'ailleurs.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const OEIL = readFileSync(join(RACINE, "scripts", "v10", "oeil", "oeil.mjs"), "utf8");
const RONDE = readFileSync(join(RACINE, "scripts", "v10", "moteur", "ronde.mjs"), "utf8");

describe("v10 · l'Œil et le sol etranger (K-0086)", () => {
  it("① l'Œil sait dire si son sol est le sien ou un autre", () => {
    expect(OEIL).toMatch(/SOL_PROPRE\s*=\s*"http:\/\/localhost:4173"/);
    expect(OEIL).toMatch(/SOL_ETRANGER\s*=\s*BASE\s*!==\s*SOL_PROPRE/);
  });

  it("② le nom du rapport depend du sol : le fichier de l'organe est reserve au sol propre", () => {
    // La ronde lit un nom fixe. Si l'Œil ecrivait toujours dedans, un lauf
    // sur la production deciderait des konstats du sol local.
    expect(RONDE).toMatch(/OEIL-LETZTER-LAUF\.json/);
    expect(OEIL).toMatch(/NOM_RAPPORT\s*=\s*SOL_ETRANGER/);
    expect(OEIL).toMatch(/OEIL-LETZTER-LAUF\.\$\{HOTE\}\.json/);
    // et la ligne finale annonce le fichier REELLEMENT ecrit, jamais un
    // chemin en dur qui mentirait des que le sol change.
    expect(OEIL).toMatch(/Rapport: docs\/AUTOPILOT\/V10\/\$\{NOM_RAPPORT\}/);
    expect(OEIL).not.toMatch(/Rapport: docs\/AUTOPILOT\/V10\/OEIL-LETZTER-LAUF\.json/);
  });

  it("③ approuver une reference depuis un sol etranger est refuse, et le refus porte son motif", () => {
    expect(OEIL).toMatch(/SOL_ETRANGER\s*&&\s*APPROUVER/);
    expect(OEIL).toMatch(/--referenz REFUSE depuis un sol etranger/);
    expect(OEIL).toMatch(/process\.exit\(2\)/);
  });
});
