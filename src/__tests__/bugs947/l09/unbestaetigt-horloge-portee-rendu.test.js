// ============================================================
//  BUGS-947 · L09 — APRÈS-TRAIN : LES DEUX LECTURES D'HORLOGE EN PORTÉE DE
//  RENDU DE `UnbestaetigtBoard`.
//
//  Le défaut n'était pas une impureté théorique. Il avait deux effets, et
//  c'est le second qui se voyait à l'écran :
//
//   ① RIEN NE RAPPELAIT L'ÉCRAN QUAND L'HEURE PASSAIT. `stundenBisNaechste`
//      lisait `new Date()` elle-même et le rendu l'appelle : le barème
//      d'escalade (`relanceStufe`) et le « c'est passé » (`vergangen`)
//      restaient figés sur l'instant du dernier rendu, jusqu'à ce qu'autre
//      chose redessine l'écran. C'est le MÊME défaut que S096-7, que j'avais
//      corrigé un étage plus haut (`hooks.js`, `useMinutenTakt`) et laissé
//      ici.
//
//   ② DEUX LECTURES POUVAIENT SE CONTREDIRE DANS LA MÊME PASSE. L'escalade
//      et le « c'est passé » tombaient de part et d'autre d'une seconde, et
//      l'écran disait alors « encore le temps » à propos d'une Schicht qu'il
//      marquait par ailleurs comme terminée.
//
//  LE REMÈDE EST CELUI DE LA MAISON, PAS UN REMÈDE NEUF :
//   · `jetzt = new Date()` en paramètre, comme `auMahnungen` et les autres
//     règles pures du dépôt — l'instant arrive par la porte ;
//   · le batteur d'une minute de `hooks.js` (S096-7), EXPORTÉ au lieu d'être
//     recopié : un second batteur aurait donné deux horloges à un écran ;
//   · UN SEUL instant par passe de rendu, partagé par les deux lectures ;
//   · et la fonction déménage chez `versionierung.js`, à côté de
//     `relanceStufe` qui la consomme — c'est le lint qui l'a dit
//     (`react-refresh/only-export-components`), et il avait raison : une
//     règle pure n'habite pas un fichier de composant.
//
//  CE QUI TOMBE SUR LE CODE D'AVANT — MESURÉ, pas supposé : worktree détaché
//  sur `9e1400982`, l'ANCIENNE fonction posée telle quelle et seulement
//  exportée, pour que le rouge soit celui du COMPORTEMENT et non celui d'un
//  symbole absent. Résultat : 9 rouges sur 10.
//
//   ROUGE avant  ①②③  (l'instant donné est ignoré : `expected -58.6 to be 24`)
//                ⑤⑥   (la règle est la même, mais elle n'est mesurable QUE par
//                      la porte neuve — donc elles tombent aussi, et je ne les
//                      appelle plus des gardes : mon premier jet les avait mal
//                      étiquetées)
//                ⑦⑧⑨⑩ (les quatre clauses de source)
//   GARDE vraie  ④    seule : sans instant donné, c'est l'horloge réelle,
//                      exactement comme hier. C'est la seule qui passait avant
//                      et qui doit continuer de passer.
//
//  CE QUE CE BANC NE PROUVE PAS, et je le nomme : il démontre que l'instant
//  n'arrivait pas par la porte. Les deux effets à l'écran — l'écran figé
//  jusqu'au prochain rendu, et les deux lectures qui se contredisent à une
//  seconde près — se lisent dans la structure du code, ils ne sont pas
//  démontrés ici. Les démontrer demanderait de monter l'écran avec une horloge
//  feinte, ce que ce banc ne fait pas.
//
//  Les clauses de source s'ancrent sur du TEXTE DISTINCTIF et sur aucun
//  numéro de ligne — la septième forme de la campagne s'attrape là.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { stundenBisNaechste, relanceStufe } from "../../../modules/bestaetigung/versionierung.js";

// Lundi construit en heure LOCALE : `dayDate` accepte une Date telle quelle et
// `setHours` travaille en local. Une chaîne « 2026-10-12 » serait lue en UTC et
// le banc mentirait selon le fuseau de la machine qui le joue.
const LUNDI = new Date(2026, 9, 12);             // lundi 12.10.2026, 00:00 local
const ECRAN = "src/modules/bestaetigung/components/UnbestaetigtBoard.jsx";
const REGLE = "src/modules/bestaetigung/versionierung.js";
const CROCHETS = "src/modules/bestaetigung/hooks.js";
const src = (p) => readFileSync(new URL("../../../../" + p, import.meta.url), "utf8");

describe("L09 après-train · l'instant arrive par la porte", () => {
  it("① l'instant donné commande le résultat — 24 h avant le départ", () => {
    const z = { offen: [{ tag: 2, uhrzeit: "07:00" }] };       // mercredi 07:00
    const jetzt = new Date(2026, 9, 13, 7, 0, 0);              // mardi 07:00
    expect(stundenBisNaechste(z, LUNDI, jetzt)).toBe(24);
  });

  it("② le MÊME état rend un autre nombre pour un autre instant — 6 h", () => {
    const z = { offen: [{ tag: 2, uhrzeit: "07:00" }] };
    const jetzt = new Date(2026, 9, 14, 1, 0, 0);              // mercredi 01:00
    expect(stundenBisNaechste(z, LUNDI, jetzt)).toBe(6);
  });

  it("③ et le barème d'escalade suit l'instant, pas le hasard du rendu", () => {
    const z = { offen: [{ tag: 2, uhrzeit: "07:00" }] };
    const loin = stundenBisNaechste(z, LUNDI, new Date(2026, 9, 13, 7, 0, 0));   // 24 h
    const pres = stundenBisNaechste(z, LUNDI, new Date(2026, 9, 14, 1, 0, 0));   //  6 h
    // Seuils de la maison : elAlarmAb 24, ersatzAb 8.
    expect(relanceStufe({ stundenBisStart: loin, bestaetigt: false }).stufe).toBe("el_alarm");
    expect(relanceStufe({ stundenBisStart: pres, bestaetigt: false }).stufe).toBe("ersatz");
  });

  // ---- LA GARDE, puis deux règles conservées que seule la porte neuve mesure ----

  it("④ GARDE (la seule) — sans instant donné, c'est l'horloge réelle, comme hier", () => {
    const loin = new Date();
    loin.setDate(loin.getDate() + 400);
    const z = { offen: [{ tag: 0, uhrzeit: "07:00" }] };
    const h = stundenBisNaechste(z, loin);
    expect(typeof h).toBe("number");
    expect(h).toBeGreaterThan(24 * 300);
  });

  it("⑤ règle conservée, mesurée par la porte neuve — la Schicht la PLUS PROCHE commande", () => {
    const z = { offen: [{ tag: 4, uhrzeit: "07:00" }], pendeln: [{ tag: 2, uhrzeit: "07:00" }] };
    const jetzt = new Date(2026, 9, 13, 7, 0, 0);
    expect(stundenBisNaechste(z, LUNDI, jetzt)).toBe(24);      // mercredi, pas vendredi
  });

  it("⑥ règle conservée, mesurée par la porte neuve — une durée illisible est écartée du minimum", () => {
    const z = { offen: [{ tag: "x", uhrzeit: "07:00" }, { tag: 2, uhrzeit: "07:00" }] };
    const jetzt = new Date(2026, 9, 14, 1, 0, 0);
    expect(stundenBisNaechste(z, LUNDI, jetzt)).toBe(6);       // l'illisible n'a rien gagné
    expect(stundenBisNaechste({ offen: [{ tag: "x" }] }, LUNDI, jetzt)).toBe(null);
  });

  // ---- CLAUSES DE SOURCE : ancrées sur du texte, sur aucun numéro de ligne ----

  it("⑦ l'écran ne porte plus aucune des deux lectures nues", () => {
    const e = src(ECRAN);
    expect(e).not.toContain("(start - new Date())");
    expect(e).not.toContain("!!en && new Date() > en");
  });

  it("⑧ l'écran prend le batteur de `hooks.js` au lieu d'en recopier un", () => {
    const e = src(ECRAN);
    expect(e).toContain('import { useMinutenTakt } from "../hooks.js";');
    expect(e).toContain("const minute = useMinutenTakt();");
    // un seul instant pour toute la passe
    expect(e.match(/const jetzt = useMemo\(/g) || []).toHaveLength(1);
    expect(e).not.toContain("function useMinutenTakt");          // pas de second batteur
    expect(src(CROCHETS)).toContain("export function useMinutenTakt()");
  });

  it("⑨ les deux lectures partagent CE seul instant", () => {
    const e = src(ECRAN);
    expect(e).toContain("stundenBisNaechste(z, week && week.monday, jetzt)");
    expect(e).toContain("return !!en && jetzt > en;");
  });

  it("⑩ la règle pure vit chez la règle, et l'écran n'en garde pas de copie", () => {
    expect(src(REGLE)).toContain("export const stundenBisNaechste = (z, monday, jetzt = new Date()) =>");
    expect(src(ECRAN)).not.toContain("const stundenBisNaechste");
    expect(src(ECRAN)).toContain("stundenBisNaechste, BESTAETIGUNG_QUELLEN");
  });
});
