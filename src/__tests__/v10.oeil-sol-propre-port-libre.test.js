// ============================================================
//  V10 · LE SOL DE L'ŒIL ET DU VOLET MOBILE SE PREND, IL NE S'EMPRUNTE PAS
//  (03.09.2026 au soir — n436, le reste nomme par K-1717)
//
//  K-1717 a ferme n436 pour la PORTE et a nomme ce qui restait : « l'Œil
//  cloue a 4173 (oeil.mjs l.76) — garde posee, demenagement non joue ».
//  Le couloir B l'a paye deux fois LE SOIR MEME, a la commande, sans
//  qu'une ligne de code bouge :
//   ① `node scripts/v10/oeil/oeil.mjs --serveur` a ecrit « serveur deja a
//      l'ecoute, il est reutilise » et a mesure ses trois cellules sur le
//      `vite preview` (pid 17368) d'un AUTRE Œil (pid 20388) encore vivant ;
//   ② `node scripts/v10/oeil/mobil.mjs`, lance juste apres, a emprunte le
//      MEME serveur, a attendu l'ecluse CHROME, et l'a obtenue APRES que
//      l'autre Œil eut fini et tue son serveur dans son `finally` :
//      `net::ERR_CONNECTION_REFUSED at http://localhost:4173/`, exception
//      nue, exit 1, et MOBIL-LETZTER-LAUF.json PAS REECRIT.
//
//  CE QUE CE BANC MESURE, ET IL LE PRODUIT AU LIEU DE LE LIRE : le port
//  habituel 4173 est RENDU INDISPONIBLE (un vrai socket), puis les DEUX
//  outils sont lances POUR DE VRAI par leur porte de diagnostic `--sol`
//  — celle qui manquait, et sans laquelle le choix du sol n'etait
//  atteignable que par un lauf complet (Chrome, ecluse, soixante
//  secondes), ce qui explique que le defaut ait survecu a trois ticks.
//  On exige alors DEUX choses a la fois, parce que c'est leur conjonction
//  qui clouait l'Œil :
//   · le sol pris n'est PAS 4173 (le demenagement est joue) ;
//   · le rapport garde son NOM d'organe — `OEIL-LETZTER-LAUF.json`,
//     `MOBIL-LETZTER-LAUF.json` — celui que la ronde, le greffier et
//     l'instruction lisent. C'etait l'objection de porte.mjs (l.803-810)
//     contre tout demenagement : elle est levee, le port n'est plus ce
//     qui fait d'un sol un sol etranger.
//
//  CE QU'IL NE PROUVE PAS, ET LE DIT : rien de ce qui se voit a l'ecran.
//  `--sol` prend le sol, le nomme, le rend et sort — aucune capture,
//  aucun rapport ecrit, l'ecluse CHROME jamais prise. Les lois L1..L6 et
//  M1..M4 se prouvent par leurs propres laufs.
// ============================================================
import { describe, it, expect } from "vitest";
import { createServer } from "node:net";
import { spawnSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { execPath } from "node:process";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const PORT_HABITUEL = 4173;

/** Rendre 4173 indisponible POUR DE VRAI. Si un autre mesureur le tient
 *  deja, la precondition est remplie sans nous et on n'a rien a prendre —
 *  on ne fabrique pas l'etat qu'on observe, on s'assure qu'il existe. */
function occuper(port) {
  return new Promise((res) => {
    const s = createServer(() => {});
    s.once("error", () => res(null));          // deja pris : tant mieux
    s.listen(port, "127.0.0.1", () => res(s));
  });
}

function jouer(args) {
  const r = spawnSync(execPath, args, { cwd: repo, encoding: "utf8", timeout: 120000 });
  const sortie = `${r.stdout || ""}\n${r.stderr || ""}`;
  const sol = /^SOL (\S+)$/m.exec(sortie);
  const rapport = /^RAPPORT (\S+)$/m.exec(sortie);
  return { statut: r.status, sortie, sol: sol && sol[1], rapport: rapport && rapport[1] };
}

describe("n436 — le sol des mesureurs d'ecran se prend, il ne s'emprunte pas", () => {
  it("l'ŒIL demenage quand 4173 est pris, et son rapport garde le nom que la ronde lit", async () => {
    const tenu = await occuper(PORT_HABITUEL);
    try {
      const r = jouer(["scripts/v10/oeil/oeil.mjs", "--serveur", "--sol"]);
      expect(r.statut, `l'Œil n'a pas pris de sol :\n${r.sortie.slice(0, 900)}`).toBe(0);
      expect(r.sol, `pas de ligne SOL :\n${r.sortie.slice(0, 900)}`).toBeTruthy();
      // LE DEMENAGEMENT EST JOUE : le sol pris n'est pas le port habituel.
      expect(r.sol).not.toContain(`:${PORT_HABITUEL}`);
      expect(r.sol).toMatch(/^http:\/\/localhost:\d+$/);
      // ET IL N'EMPRUNTE PLUS : la phrase du defaut a disparu du chemin.
      expect(r.sortie).not.toContain("il est reutilise");
      // LE RAPPORT RESTE CELUI DE L'ORGANE, sur un port deplace.
      expect(r.rapport).toBe("OEIL-LETZTER-LAUF.json");
    } finally { if (tenu) tenu.close(); }
  }, 130000);

  it("le VOLET MOBILE demenage aussi, et garde le nom de son rapport", async () => {
    const tenu = await occuper(PORT_HABITUEL);
    try {
      const r = jouer(["scripts/v10/oeil/mobil.mjs", "--sol"]);
      expect(r.statut, `le volet mobile n'a pas pris de sol :\n${r.sortie.slice(0, 900)}`).toBe(0);
      expect(r.sol, `pas de ligne SOL :\n${r.sortie.slice(0, 900)}`).toBeTruthy();
      expect(r.sol).not.toContain(`:${PORT_HABITUEL}`);
      expect(r.sol).toMatch(/^http:\/\/localhost:\d+$/);
      expect(r.rapport).toBe("MOBIL-LETZTER-LAUF.json");
    } finally { if (tenu) tenu.close(); }
  }, 130000);

  it("4173 libre : les deux outils y restent — le demenagement est un recours, pas une habitude", async () => {
    // La regle inverse compte autant : un outil qui changerait de port
    // sans motif rendrait le sol imprevisible pour la Porte, qui prend
    // 4173 avant d'appeler l'Œil (porte.mjs, P4).
    const r = jouer(["scripts/v10/oeil/oeil.mjs", "--serveur", "--sol"]);
    expect(r.statut, r.sortie.slice(0, 900)).toBe(0);
    // Si un autre mesureur tenait 4173 pendant ce banc, l'outil a eu
    // RAISON de demenager : on ne transforme pas la concurrence en rouge.
    if (!r.sortie.includes("etait pris")) expect(r.sol).toBe(`http://localhost:${PORT_HABITUEL}`);
    expect(r.rapport).toBe("OEIL-LETZTER-LAUF.json");
  }, 130000);
});
