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
  // 03.09 au soir — CE BANC A ETE LAISSE ROUGE PAR LA MAIN QUI A RENOMME
  // LA SOURCE (K-1736, mesure du couloir C : rouge deux fois de suite a
  // 18:30 et 18:31 ; K-1740/K-1741, la reparation de n436 dans le couloir
  // B, qui a coupe `SOL_PROPRE` en deux a 18:29:40). C'est un banc KETTE :
  // il lit le TEXTE de la source, et un symbole renomme le fait tomber
  // sans qu'aucune regle n'ait bouge — les ② et ③ sont restes verts tout
  // du long. LA GARDE N'EST PAS DESSERREE, elle est REMISE SUR SON OBJET :
  // ce qui compte n'a jamais ete que le sol s'appelle « propre », c'est
  // que l'Œil sache dire si le sol est le SIEN ou celui d'un AUTRE. Et
  // l'acquis de n436 s'y ajoute, exige ici et non pas seulement tolere :
  // le PORT ne decide plus de rien — seul un `--url` vise ailleurs fait
  // un sol etranger, notre propre `vite preview` reste le notre sur 4173
  // comme sur 4296.
  it("① l'Œil sait dire si son sol est le sien ou un autre — et ce n'est plus le port qui en decide", () => {
    expect(OEIL).toMatch(/PORT_HABITUEL\s*=\s*4173/);
    expect(OEIL).toMatch(/SOL_HABITUEL\s*=\s*`http:\/\/localhost:\$\{PORT_HABITUEL\}`/);
    expect(OEIL).toMatch(/SOL_ETRANGER\s*=\s*!!URL_DONNEE\s*&&\s*URL_DONNEE\s*!==\s*SOL_HABITUEL/);
    // n436 : la definition d'AVANT liait le sol propre a une adresse en
    // dur (`SOL_ETRANGER = BASE !== SOL_PROPRE`). Elle ne doit pas revenir
    // — c'est elle qui clouait l'Œil a 4173 et lui faisait emprunter le
    // serveur d'un autre mesureur.
    expect(OEIL).not.toMatch(/SOL_ETRANGER\s*=\s*BASE\s*!==/);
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
