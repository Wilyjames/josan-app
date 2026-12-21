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
import { describe, it, expect, beforeAll } from "vitest";
import { createServer } from "node:net";
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import process, { execPath } from "node:process";
import { distPruefen } from "../../scripts/lib/banc-ohne-prod.mjs";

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

// ------------------------------------------------------------
//  06.11.2026 (lot rouges-charge, point 6) — LE SOL A BESOIN DE dist/, ET LE
//  BANC LE CONSTRUIT LUI-MEME.
//
//  `--sol` monte un VRAI `vite preview` (oeil.mjs demarrerServeur,
//  mobil.mjs) : sans `dist/index.html`, les deux outils refusent (« dist/
//  absent », exit 2) et les trois bancs tombaient ROUGES pour une raison
//  qui n'est pas la leur — un conteneur frais, un clone propre, la suite
//  entiere jouee avant tout build. Un faux rouge use la confiance dans les
//  vrais.
//
//  Tranche : le banc construit `dist/` par la commande officielle
//  (`npm run build`, la meme que le deploiement) quand il manque, UNE fois,
//  avant les trois bancs. Il ne saute jamais : si la construction echoue,
//  le banc echoue en le disant, avec la fin de la sortie du build. Un
//  `dist/` deja la est servi tel quel (on ne reconstruit pas sous les pieds
//  d'un mesureur qui le sert). Aucun autre banc de la suite ne lit ni
//  n'ecrit `dist/`. Le delai du hook est celui des decors lourds de la
//  maison ; aucun delai de banc n'a bouge.
// ------------------------------------------------------------
//  L'echec du build ne leve rien dans le hook (vitest marquerait alors les
//  bancs « skipped ») : il est NOTE, et chaque banc l'affirme en premier —
//  trois rouges nommes, jamais un saut.
let BAU_FEHLER = null;
beforeAll(() => {
  if (existsSync(join(repo, "dist", "index.html"))) return;
  const npm = process.platform === "win32" ? "npm.cmd" : "npm";
  // 13.11.2026 (train 37, rouge d'environnement) : sous le lanceur-piège, les VITE_SUPABASE_* sont retirées et
  // banc-ohne-prod refuse un build sans adresse. Le banc bâtit donc TOUJOURS avec les adresses FACTICES du hook
  // de session (.claude/hooks/session-start.sh : http://127.0.0.1:9), jamais avec une adresse réelle.
  // Comme h2bis-tour8-sw : NODE_ENV=production et sans les VITEST* (sous vitest, le build n'est pas un build de prod).
  const env = Object.fromEntries(Object.entries({ ...process.env, NODE_ENV: "production" })
    .filter(([k]) => !/^VITEST|^VITE_SUPABASE_(URL|KEY)$/.test(k)));
  for (const z of ["PRODUKTION", "STAGING"]) {
    env["VITE_SUPABASE_URL_" + z] = "http://127.0.0.1:9";
    env["VITE_SUPABASE_KEY_" + z] = "sb_publishable_banc_ohne_prod";
  }
  const b = spawnSync(npm, ["run", "build"], { cwd: repo, env, encoding: "utf8", timeout: 280000, shell: process.platform === "win32" });
  const fin = `${b.stdout || ""}\n${b.stderr || ""}`.slice(-1500);
  if (b.status !== 0) BAU_FEHLER = `dist/ absent et \`npm run build\` a echoue (statut ${b.status}${b.error ? ", " + b.error.message : ""}) :\n${fin}`;
  else if (!existsSync(join(repo, "dist", "index.html"))) BAU_FEHLER = `npm run build n'a pas produit dist/index.html :\n${fin}`;
  // 13.11.2026 (OUI M2 03:40Z) : le dist/ bâti par le banc ne porte AUCUNE adresse Supabase réelle.
  else if (distPruefen(join(repo, "dist")).length) BAU_FEHLER = `le dist/ bâti porte une adresse Supabase réelle : ${distPruefen(join(repo, "dist")).slice(0, 3).join(" | ")}`;
}, 300000);
const distDa = () => expect(BAU_FEHLER, BAU_FEHLER || "").toBe(null);

describe("n436 — le sol des mesureurs d'ecran se prend, il ne s'emprunte pas", () => {
  it("l'ŒIL demenage quand 4173 est pris, et son rapport garde le nom que la ronde lit", async () => {
    distDa();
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
    distDa();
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
    distDa();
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
