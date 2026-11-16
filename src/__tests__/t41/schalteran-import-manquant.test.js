// ============================================================
//  14.11.2026 · TRAIN 41 · App.jsx APPELAIT `schalterAn` SANS L'AVOIR IMPORTÉ.
//
//  CE QUE LA MESURE DIT (candidat 41, `npx eslint src/legacy/App.jsx`) :
//    20188:147  error  'schalterAn' is not defined   no-undef
//    20188:353  error  'schalterAn' is not defined   no-undef
//    20340:58   error  'schalterAn' is not defined   no-undef
//
//  App.jsx importe pourtant bien la fonction — mais SOUS ALIAS, deux fois :
//  `schalterAn as authSchalterAn` et `schalterAn as stammSchalterAn`. Un alias
//  ne lie pas le nom nu. Les trois appels écrivent `schalterAn(…)`, qui n'est
//  lié à rien.
//
//  POURQUOI PERSONNE NE L'AVAIT VU, et pourquoi ce n'est pas bénin : les trois
//  appels vivent dans un `try{…}catch{return false;}`. Le `ReferenceError` est
//  donc AVALÉ, rien ne casse à l'écran — mais les deux clés
//  `fahrgemeinschaft:handfahrten_ma` et `ma:meine_meldungen` rendent TOUJOURS
//  faux, quoi qu'on écrive dans `read_from`. Ce sont des interrupteurs MORTS :
//  on peut les allumer, il ne se passe rien. Un interrupteur qui ment est pire
//  qu'un interrupteur absent.
//
//  LE REMÈDE est une ligne, la 129, remplacement seul : la ligne qui porte déjà
//  `schalterAn as authSchalterAn` prend le nom nu à côté.
//
//  AVANT LA POSE — M4 doit vérifier que ces deux clés ne sont NULLE PART à
//  « an » (staging et prod). À AUS, la ligne ne change rien ; mais si une clé
//  est déjà posée à « an » parce qu'on la croyait inerte, le comportement
//  APPARAÎTRA à la pose. Je ne lis pas la base ; c'est le seul point qui fait
//  de cette ligne autre chose qu'une correction cosmétique.
//
//  Ce banc est ROUGE sur le candidat 41 nu, VERT la ligne posée.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");

/** Les imports de App.jsx, découpés : { depuis, noms: [{ exporte, lie }] }. */
const importe = () => {
  const out = [];
  for (const m of APP.matchAll(/import\s*\{([^}]*)\}\s*from\s*"([^"]+)"/g)) {
    const noms = m[1].split(",").map((s) => s.trim()).filter(Boolean).map((s) => {
      const p = s.split(/\s+as\s+/);
      return { exporte: p[0].trim(), lie: (p[1] || p[0]).trim() };
    });
    out.push({ depuis: m[2], noms });
  }
  return out;
};

describe("train 41 · App.jsx : `schalterAn` est appelé, donc il doit être lié", () => {
  it("① les appels au NOM NU existent bien (sinon ce banc n'a plus d'objet)", () => {
    const appels = APP.match(/(?<![.\w$])schalterAn\s*\(/g) || [];
    expect(appels.length, "appels à `schalterAn(` sans préfixe").toBeGreaterThanOrEqual(1);
  });

  it("② le nom nu `schalterAn` est lié par un import — un alias ne suffit pas", () => {
    const lies = importe().flatMap((i) => i.noms).filter((n) => n.lie === "schalterAn");
    expect(lies.length, "aucun import ne lie le nom `schalterAn` lui-même").toBeGreaterThanOrEqual(1);
    expect(importe().some((i) => i.noms.some((n) => n.lie === "schalterAn") && /backendFlag\.js$/.test(i.depuis)),
      "le nom nu doit venir de data/backendFlag.js, comme ses alias").toBe(true);
  });

  it("③ les deux clés concernées sont nommées, pour qu'on sache lesquelles s'allument", () => {
    for (const k of ["fahrgemeinschaft:handfahrten_ma", "ma:meine_meldungen"]) {
      expect(APP.includes(`schalterAn("${k}")`), k).toBe(true);
    }
  });

  it("④ la garde reste une garde : chaque appel est protégé par un try/catch", () => {
    for (const m of APP.matchAll(/(?<![.\w$])schalterAn\s*\(/g)) {
      const avant = APP.slice(Math.max(0, m.index - 400), m.index);
      expect(/try\s*\{[^}]*$/.test(avant), `appel non protégé à l'offset ${m.index}`).toBe(true);
    }
  });
});
