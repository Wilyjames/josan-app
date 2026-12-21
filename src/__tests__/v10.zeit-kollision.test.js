// ------------------------------------------------------------
//  03.09.2026 — LES DEUX HORLOGES DE LA V10, ET LE FREIN QUI VIVAIT DEUX FOIS.
//
//  (1) LA COLLISION DE TEMPS. SCHIRM attend l'ecluse CHROME jusqu'a 20 min
//      avant de renoncer ; la ronde le lancait avec un plafond de 20 min.
//      Les deux nombres etaient EGAUX — par coincidence, dans deux fichiers
//      qui ne se lisaient pas. Un SCHIRM qui obtenait l'ecluse a la 19e minute
//      etait abattu par SIGTERM a la seconde ou sa premiere sonde commencait,
//      et abattu AVANT d'avoir pu ecrire son rapport rouge : le couloir A ne
//      lisait plus qu'un « rapport absent ou illisible » la ou la verite
//      etait « l'ecluse etait tenue par un autre mesureur ». Un moteur qui
//      tue son mesureur et se plaint ensuite de n'avoir pas de mesure.
//
//  (2) LE FREIN DES 48. Le budget quotidien de mesureurs (quota de sortie
//      Supabase, 03.09) vivait dans serie.ps1 avec le nombre ECRIT EN DUR,
//      et dans pool-plan avec MESSUNGEN_JE_TAG_MAX. Deux plafonds pour un
//      seul fait : celui qui decide en premier est celui qui n'apprend pas
//      qu'on a change l'autre.
//
//  Ce banc epingle la reparation par le seul cote qui compte : le plafond
//  donne a SCHIRM doit couvrir l'attente ET le tour, et aucun des deux
//  chiffres ne doit exister deux fois.
// ------------------------------------------------------------
import { describe, it, expect } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const { readFileSync, readdirSync } = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import {
  SCHIRM_ECLUSE_WARTEN_MIN, SCHIRM_SONDE_MAX_MIN, SCHIRM_RESERVE_MIN,
  schirmPlafondMin, MESSUNGEN_JE_TAG_MAX, SCHIRM_GARDE_MIN,
} from "../../scripts/v10/moteur/logik.mjs";

const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const RONDE = lies("../../scripts/v10/moteur/ronde.mjs");
const SCHIRM = lies("../../scripts/v10/schirm/schirm.mjs");
const SERIE = lies("../../scripts/v10/moteur/serie.ps1");
const SONDEN = readdirSync(new URL("../../scripts/v10/schirm/proben/", import.meta.url))
  .filter((f) => f.endsWith(".schirm.mjs")).length;

describe("v10 · la collision de temps entre la ronde et SCHIRM", () => {
  it("① le plafond donne a SCHIRM couvre l'attente de l'ecluse PLUS un tour entier", () => {
    const plafond = schirmPlafondMin(SONDEN);
    // Le point de la reparation : strictement au-dessus de l'attente. Sans
    // cela, obtenir l'ecluse et mourir sont le meme instant.
    expect(plafond).toBeGreaterThan(SCHIRM_ECLUSE_WARTEN_MIN);
    // 03.09 (K-1713) : la page de garde attend jusqu'a 150 s quand le jeton vit ;
    // le plafond porte cette patience (SCHIRM_GARDE_MIN) en plus du tour.
    expect(plafond).toBe(SCHIRM_ECLUSE_WARTEN_MIN + SCHIRM_GARDE_MIN + SONDEN * SCHIRM_SONDE_MAX_MIN + SCHIRM_RESERVE_MIN);
    // Et il laisse la place au tour REEL, sonde par sonde.
    expect(plafond - SCHIRM_ECLUSE_WARTEN_MIN).toBeGreaterThanOrEqual(SONDEN * SCHIRM_SONDE_MAX_MIN);
  });

  it("② un compte de sondes absent ou casse ne raccourcit pas le plafond en dessous de l'attente", () => {
    for (const mauvais of [0, -3, null, undefined, NaN, "beaucoup"]) {
      expect(schirmPlafondMin(mauvais), `repli sur le compte connu pour ${String(mauvais)}`)
        .toBeGreaterThan(SCHIRM_ECLUSE_WARTEN_MIN);
    }
    // Le repli vaut les 34 sondes du 03.09, pas zero.
    expect(schirmPlafondMin(undefined)).toBe(schirmPlafondMin(34));
  });

  it("③ SCHIRM ne detient plus son propre chiffre d'attente : il l'importe", () => {
    expect(SCHIRM).toMatch(/import \{[^}]*SCHIRM_ECLUSE_WARTEN_MIN[^}]*\} from "\.\.\/moteur\/logik\.mjs";/);
    expect(SCHIRM, "plus de constante locale a cote de l'import")
      .not.toMatch(/const ECLUSE_WARTEN_MIN\s*=\s*\d+/);
    // Les DEUX emplois (l'attente et la phrase du refus) lisent la meme source.
    const emplois = SCHIRM.split("\n")
      .filter((l) => l.includes("SCHIRM_ECLUSE_WARTEN_MIN") && !l.trim().startsWith("//") && !l.includes("import {"));
    expect(emplois.length, "maxWartenMs et le motif du refus").toBeGreaterThanOrEqual(2);
  });

  it("④ la ronde derive le plafond de SCHIRM, elle ne l'ecrit pas", () => {
    expect(RONDE).toMatch(/import \{[^}]*schirmPlafondMin[^}]*\} from "\.\/logik\.mjs";/);
    const lancement = RONDE.split("\n").find((l) => l.includes('werkzeug("schirm"'));
    expect(lancement, "le couloir A lance bien SCHIRM").toBeTruthy();
    expect(lancement, "le plafond est une variable derivee, pas un nombre")
      .toMatch(/werkzeug\("schirm", args, SCHIRM_PLAFOND_MIN,/);
    // Et le compte des sondes se MESURE sur proben/ : une sonde de plus
    // rallonge le plafond sans qu'on ait a y penser.
    expect(RONDE).toMatch(/readdirSync\(PROBEN_DIR\)/);
    expect(RONDE).toMatch(/schirmPlafondMin\(sondenZahl\)/);
  });
});

describe("v10 · le budget quotidien de mesureurs n'a qu'un seul proprietaire", () => {
  it("⑤ serie.ps1 ne freine plus lui-meme : plus aucun plafond en dur dans le bloc du pool", () => {
    const actif = SERIE.split("\n").filter((l) => !l.trim().startsWith("#"));
    for (const l of actif) {
      expect(l, `un plafond en dur survit : ${l.trim()}`)
        .not.toMatch(new RegExp(`\\$lancesHeute\\s*-ge\\s*${MESSUNGEN_JE_TAG_MAX}`));
      expect(l, `un plafond en dur survit : ${l.trim()}`).not.toMatch(/-ge\s+48\b/);
    }
  });

  it("⑥ elle MESURE le compte, le passe au plan, et LIT le verdict du plan", () => {
    expect(SERIE, "le compte du jour se lit sur les journaux mesureur-*")
      .toMatch(/\$lancesHeute = @\(Get-ChildItem[^\n]*mesureur-\*-\$heute-\*\.log/);
    expect(SERIE, "et il part au plan en 3e argument")
      .toMatch(/MoteurCli "pool-plan" @\(\$freiMB, \$browser, \$lancesHeute\)/);
    expect(SERIE, "le frein se lit dans la reponse").toMatch(/if \(\$p\.gebremstTag\)/);
    expect(SERIE, "le journal cite le quota rendu par le plan").toMatch(/\$p\.tagesQuota/);
    // Dit une fois par quart d'heure, comme le frein memoire : un frein
    // n'est pas une panne, mais un tour muet ne se distingue pas d'un tour vide.
    const bloc = SERIE.slice(SERIE.indexOf("if ($p.gebremstTag)"));
    expect(bloc.slice(0, 400)).toMatch(/BudgetLogUhr[\s\S]*TotalMinutes -ge 15/);
  });

  it("⑦ le plan reste le seul a nommer le nombre, et il le rend a qui l'appelle", () => {
    const CLI = lies("../../scripts/v10/moteur/moteur-cli.mjs");
    expect(CLI).toMatch(/const gebremstTag = heuteSchon !== null && heuteSchon >= MESSUNGEN_JE_TAG_MAX;/);
    expect(CLI, "le quota sort du plan dans les deux branches")
      .toMatch(/tagesQuota: MESSUNGEN_JE_TAG_MAX, heuteSchon, gebremstTag: false/);
    expect(typeof MESSUNGEN_JE_TAG_MAX).toBe("number");
  });
});
