// ============================================================
//  V10 · SCHIRM — UN RAPPORT PAR APPELANT (K-0087, 29.08).
//
//  `SCHIRM-LETZTER-LAUF.json` etait UN SEUL fichier pour trois
//  appelants : la ronde (couloir A, toutes les 10 min, production), la
//  Porte en P5 (ticket local, --serveur) et la Porte en P7 (production,
//  ecrans authentifies). Le dernier ecrivain effacait la preuve du
//  precedent.
//
//  ET LE FAIT MESURE CE JOUR-LA VA PLUS LOIN QUE L'EFFACEMENT. Le
//  rapport de la Porte du 29.08 07:09 porte, pour SES DEUX marches :
//  { marche: "P5", mode: "PRODUKTION", gespielt: 1 } et
//  { marche: "P7", mode: "PRODUKTION", gespielt: 1 }.
//  Or P5 lance `--serveur` : son mode ne peut pas etre PRODUKTION, et
//  un lauf complet joue 35 sondes, pas une. Les deux lignes sont la
//  copie d'un rapport ETRANGER — celui d'un tick de mesure de 02:05,
//  une sonde filtree sur la production. La Porte ne perdait donc pas
//  seulement sa mesure : elle ATTESTAIT celle d'un autre sous son
//  propre nom, et aucun lecteur ne pouvait s'en apercevoir.
//
//  Ce banc tient les trois moities de la garde :
//   (1) SCHIRM ecrit ou on le lui demande (JOSAN_V10_SCHIRM_RAPPORT),
//       le nom est valide, et la ligne finale annonce le fichier
//       REELLEMENT ecrit ;
//   (2) chacun des trois appelants nomme SON fichier et relit CELUI-LA ;
//   (3) une marche qui ne peut pas ATTRIBUER le rapport qu'elle lit
//       (absent, ou mode different de celui qu'elle a demande) le DIT
//       au lieu de l'attester — un refus exige son motif.
//
//  Meme doctrine que K-0086 pour l'Oeil (v10.oeil-sol-etranger.test.js) :
//  un fichier de rapport nomme LETZTER-LAUF n'appartient a personne.
// ============================================================
import { describe, it, expect } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const { existsSync, readFileSync, readdirSync } = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const lire = (...p) => readFileSync(join(RACINE, ...p), "utf8");
const SCHIRM = lire("scripts", "v10", "schirm", "schirm.mjs");
const PORTE = lire("scripts", "v10", "porte", "porte.mjs");
const RONDE = lire("scripts", "v10", "moteur", "ronde.mjs");

describe("v10 · SCHIRM, un rapport par appelant (K-0087)", () => {
  it("① SCHIRM ecrit ou l'appelant le lui demande, et le nom demande est valide", () => {
    expect(SCHIRM).toMatch(/JOSAN_V10_SCHIRM_RAPPORT/);
    expect(SCHIRM).toMatch(/NOM_RAPPORT/);
    // le defaut par defaut reste le fichier historique : un appel a la
    // main ne change pas de place.
    expect(SCHIRM).toMatch(/\|\|\s*"SCHIRM-LETZTER-LAUF\.json"/);
    // un nom venu de l'environnement ne doit pas pouvoir sortir du
    // dossier des rapports : il se valide, et le refus porte son motif.
    expect(SCHIRM).toMatch(/JOSAN_V10_SCHIRM_RAPPORT REFUSE/);
    // et le fichier est ecrit ET annonce sous le nom retenu, jamais
    // sous un chemin en dur qui mentirait des que l'appelant change.
    expect(SCHIRM).toMatch(/writeFileSync\(join\(sortie,\s*NOM_RAPPORT\)/);
    expect(SCHIRM).toMatch(/Rapport: docs\/AUTOPILOT\/V10\/\$\{NOM_RAPPORT\}/);
    expect(SCHIRM).not.toMatch(/Rapport: docs\/AUTOPILOT\/V10\/SCHIRM-LETZTER-LAUF\.json`/);
  });

  it("② les trois appelants nomment chacun leur fichier, et relisent CELUI-LA", () => {
    // La Porte : deux marches, deux fichiers — P5 est un ticket LOCAL,
    // P7 une preuve de PRODUCTION ; les confondre, c'est la mesure du
    // 29.08 07:09.
    expect(PORTE).toMatch(/SCHIRM_P5\s*=\s*"SCHIRM-PORTE-P5\.json"/);
    expect(PORTE).toMatch(/SCHIRM_P7\s*=\s*"SCHIRM-PORTE-P7\.json"/);
    expect(PORTE).toMatch(/JOSAN_V10_SCHIRM_RAPPORT/);
    // schirmBefund ne lit plus un nom en dur : il recoit le fichier de
    // sa marche.
    expect(PORTE).toMatch(/function schirmBefund\(marche,\s*fichier,\s*modeErwartet\)/);
    expect(PORTE).not.toMatch(/"SCHIRM-LETZTER-LAUF\.json"/);

    // La ronde : son couloir A a son fichier a elle, et c'est celui-la
    // qu'elle relit pour deposer ses konstats.
    expect(RONDE).toMatch(/SCHIRM_RONDE_A\s*=\s*"SCHIRM-RONDE-A\.json"/);
    expect(RONDE).toMatch(/JOSAN_V10_SCHIRM_RAPPORT/);
    // (on vise le CHEMIN LU, pas le mot : l'histoire du defaut reste
    // ecrite en commentaire, c'est meme la ce qu'on lui demande.)
    expect(RONDE).not.toMatch(/liesJson\("docs\/AUTOPILOT\/V10\/SCHIRM-LETZTER-LAUF\.json"\)/);
    // et werkzeug sait porter un environnement jusqu'a l'outil, sinon
    // le nom demande n'atteindrait jamais SCHIRM.
    expect(RONDE).toMatch(/function werkzeug\(nom,\s*args,\s*timeoutMin\s*=\s*20,\s*umgebung/);
  });

  // ============================================================
  //  ET LE DEFAUT QUE CE DOSSIER A FAIT SORTIR DE L'OMBRE (29.08).
  //  `lohn-a1-schreibrecht-cloture-rollen.schirm.mjs` vivait dans
  //  proben/ sans etre une sonde : aucun `export const probe`, et un
  //  `process.exit(...)` au corps du module. SCHIRM l'importait, donc
  //  SCHIRM MOURAIT — apres cinq sondes sur trente-cinq, avec le code
  //  0, sans ecrire son rapport. La Porte lisait alors le fichier
  //  partage d'un tiers et l'attestait : les deux defauts se cachaient
  //  l'un l'autre, et c'est le second qui rendait le premier muet.
  //  Cette assertion-ci n'est pas une lecture de source : elle balaie
  //  le VRAI dossier, a chaque suite.
  // ============================================================
  it("④ aucun fichier de proben/ ne peut tuer SCHIRM, et le cadre le refuse avant de l'importer", () => {
    const RACINE_PROBEN = join(RACINE, "scripts", "v10", "schirm", "proben");
    const code = (src) => src.replace(/^[ \t]*[/][/].*$/gm, "");
    const coupables = [];
    for (const f of readdirSync(RACINE_PROBEN).filter((n) => n.endsWith(".schirm.mjs"))) {
      const c = code(readFileSync(join(RACINE_PROBEN, f), "utf8"));
      if (/(^|[^/*A-Za-z0-9_.])process[.]exit[ \t]*[(]/m.test(c)) coupables.push(`${f} : process.exit() au corps du module`);
      if (!/export[ \t]+const[ \t]+probe[ \t]*=/.test(c)) coupables.push(`${f} : aucun export const probe`);
    }
    expect(coupables, "un lauf autonome vit dans schirm/laeufe/, jamais dans schirm/proben/").toEqual([]);

    // et le cadre ne fait pas confiance a ce banc : il regarde lui-meme,
    // AVANT l'import — apres, il serait trop tard.
    expect(SCHIRM).toMatch(/const code = source[.]replace/);
    expect(SCHIRM).toMatch(/const tueur =/);
    expect(SCHIRM).toMatch(/refus_cadre/);
    expect(SCHIRM, "un cadre qui n'a pas pu tout jouer ne rend pas un vert").toMatch(/rapport[.]verdict = "ROUGE";/);
    // le lauf autonome a bien quitte proben/ et vit encore.
    expect(__fsRoh.existsSync(join(RACINE, "scripts", "v10", "schirm", "laeufe", "lohn-a1-schreibrecht-cloture-rollen.mjs")),   // C 1219d : existence par le NOM (jamais lu), hors gardeFsStreng
      "le lauf n'est pas supprime, il est deplace").toBe(true);
  });

  it("③ une marche qui ne peut pas attribuer son rapport le dit, au lieu de l'attester", () => {
    // absent : la marche a joue, le rapport n'est pas la — on le NOMME.
    expect(PORTE).toMatch(/attribution/);
    expect(PORTE).toMatch(/ILLISIBLE|introuvable/);
    // mode different de celui demande : c'est la signature exacte du
    // fait du 29.08 (P5 --serveur qui attestait « PRODUKTION »).
    expect(PORTE).toMatch(/modeErwartet/);
    expect(PORTE).toMatch(/r\.mode\s*!==\s*modeErwartet/);
    // et les deux marches disent QUEL mode elles attendent.
    expect(PORTE).toMatch(/schirmBefund\("P5",\s*SCHIRM_P5,\s*"LOKAL"\)/);
    expect(PORTE).toMatch(/schirmBefund\("P7",\s*SCHIRM_P7,\s*"PRODUKTION"\)/);
  });
});
