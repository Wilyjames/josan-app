// V2 · ZIEL · C2-FRISTEN-FRAGIL — banc croisé direct ↔ inversé (concept 8.1 : « les deux utilisent les mêmes règles et le même
// état de départ »). Sur les MÊMES mondes : ① toute variante trouvée par le jumeau inversé (ziel/zielSuche) est jugée
// possible par le calcul direct (szenario/gesamtPruefen) ; ② tout ensemble d'engagements que le calcul direct juge possible
// est atteint par le jumeau inversé quand on le lui demande. Tout écart = bug.
// Écart trouvé : repos par défaut 0 min (ziel) contre 11 Std. (R-B) → ziel/hausregeln.js (clé concept:v2_fristen_fragil_1219).
// Données INVENTÉES (codes A–D, P0–P7, V0–V3). À lancer sous TZ=UTC ET TZ=Europe/Berlin.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect } from "vitest";
import { schichtSegment } from "../../kern/index.js";
import { gesamtPruefen } from "../../szenario/gesamt.js";
import { zielSuche } from "../varianten.js";
import { hausZustand, zielSucheHaus, HAUS_RUHE_MINUTEN } from "../hausregeln.js";
import { RUHE_STANDARD } from "../../personal/motor.js";
import { alsWelt, zufallsZustand } from "./_kreuzWelt.js";
import { zustand09, mandat09 } from "./_kapitel09.js";
// PAIE (V2-RECETTE 19.12, ordre COORD) : git grep n'ouvre JAMAIS un fichier de paie — tout chemin contenant « lohn » (casse ignorée :
// LohnAusgleichHinweis.jsx, app-audit-lohn-*) et les noms de PAIE_NAME sont exclus par pathspec, AVANT toute lecture.
import { PAIE_NAME as __PAIE_NAME } from "../../../../../docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs";
import { execFileSync as __execFile } from "node:child_process";
const __OHNE_PAIE = [":(exclude,icase,glob)**/*lohn*", ":(exclude,icase,glob)**/*lohn*/**", ":(exclude,icase,glob)**/lohn*", ":(exclude)src/modules/lohn", ":!src/lib/woche.js",   /* K-TOUT-1b (20.12) : exclusions littérales de la règle (comme 345cbadc5d) */ ":(exclude,glob)**/AbwesenheitenView.jsx", ":(exclude,glob)**/woche.js", ":(exclude,glob)**/vertretungQuelle.js", ":(exclude,glob)**/lohnPruefung.js", ":(exclude,glob)**/maLohnSicht.js"];

const SEG = schichtSegment("2026-12-14", "22:00", "06:00");
const SEG2 = schichtSegment("2026-12-15", "22:00", "06:00");
const SEG3 = schichtSegment("2026-12-15", "14:00", "21:00");   // 8 Std. après SEG, 1 Std. avant SEG2 : le repos compte
const SEEDS = Array.from({ length: 400 }, (_, i) => i + 1);
const mandat = (z, neue = null) => ({ id: "kreuz", ziel: { neue: neue || z.engagements.filter((e) => !e.fest).map((e) => e.engagementId) },
  geschuetzt: neue ? [] : z.engagements.filter((e) => e.fest).map((e) => e.engagementId), hebel: ["intern"], robustheit: [], empfaenger: { entscheider: "Geschäftsführung" } });

/** Rend { varianten (vérifiées), sens1: [écarts], sens2: [écarts], blockiert (mondes où le direct refuse au moins un) }. */
function kreuz({ suche, ruheDirekt, ruheZiel }) {
  let varianten = 0, blockiert = 0;
  const sens1 = [], sens2 = [];
  for (const seed of SEEDS) {
    const roh = zufallsZustand(seed, { SEG, SEG2, SEG3 });
    const z = ruheZiel == null ? roh : { ...roh, regeln: { ruheMinuten: ruheZiel } };
    const r = suche(mandat(z), z);
    for (const v of r.varianten) {
      if (!v.abgedeckt.length) continue;
      varianten += 1;
      const ids = [...new Set(v.zuteilungen.map((x) => x.ressourceId))];
      const g = gesamtPruefen(alsWelt(roh, { nur: ids, engagements: v.abgedeckt, ruheMinuten: ruheDirekt }));
      const nein = g.jeEngagement.filter((x) => x.zustand === "nicht_moeglich").map((x) => x.engagementId);
      if (nein.length) sens1.push(`${seed}:${v.key}:${nein.join("")}`);
    }
    const g = gesamtPruefen(alsWelt(roh, { ruheMinuten: ruheDirekt }));
    if (g.jeEngagement.some((x) => x.zustand === "nicht_moeglich")) blockiert += 1;
    const ok = g.jeEngagement.filter((x) => x.zustand !== "nicht_moeglich").map((x) => x.engagementId);
    if (ok.length) {
      const r2 = suche(mandat(z, ok), z);
      if (!r2.varianten.some((v) => ok.every((id) => v.abgedeckt.includes(id)))) sens2.push(`${seed}:${ok.join("")}`);
    }
  }
  return { varianten, sens1, sens2, blockiert };
}

describe("concept 8.1 · banc croisé direct ↔ inversé, mêmes règles explicites", () => {
  for (const ruhe of [RUHE_STANDARD, 0]) {
    it(`repos ${ruhe} min des deux côtés : 0 écart dans les deux sens sur 400 mondes (non vide)`, () => {
      const k = kreuz({ suche: zielSuche, ruheDirekt: ruhe, ruheZiel: ruhe });
      expect(k.sens1).toEqual([]);
      expect(k.sens2).toEqual([]);
      expect(k.varianten).toBeGreaterThan(250);      // le banc juge réellement des variantes
      expect(k.blockiert).toBeGreaterThan(50);       // et des mondes où tout n'est pas possible
    });
  }
});

describe("concept 8.1 · l'écart trouvé : les règles par défaut n'étaient pas les mêmes", () => {
  it("sans `regeln` : le jumeau inversé propose des variantes que le calcul direct refuse (repos 0 contre 11 Std.)", () => {
    const k = kreuz({ suche: zielSuche, ruheDirekt: null, ruheZiel: null });
    expect(k.sens1.length).toBeGreaterThan(0);
    expect(k.sens2).toEqual([]);
  });
  it("corrigé par hausZustand (clé AUS) : mêmes défauts que R-B, 0 écart dans les deux sens", () => {
    const k = kreuz({ suche: zielSucheHaus, ruheDirekt: null, ruheZiel: null });
    expect(k.sens1).toEqual([]);
    expect(k.sens2).toEqual([]);
    expect(HAUS_RUHE_MINUTEN).toBe(RUHE_STANDARD);
  });
  it("hausZustand garde une règle donnée (même 0) et ne touche pas l'objet d'entrée", () => {
    const z = { engagements: [], ressourcen: [], regeln: { ruheMinuten: 0 } };
    expect(hausZustand(z)).toBe(z);
    const o = { engagements: [] };
    expect(hausZustand(o).regeln.ruheMinuten).toBe(660);
    expect(o.regeln).toBeUndefined();
  });
  it("clé AUS : varianten.js inchangé (sortie du ch. 09 identique) et seul ansicht/haus/hausSchalter.js (clé concept:v2_ziel_haus_1219, AUS) importe hausregeln.js", () => {
    const r = zielSuche(mandat09(), zustand09());
    expect(r.varianten.map((v) => v.key)).toEqual(["referenz", "sparsam", "robust"]);
    expect(r.varianten.map((v) => v.kosten.summe)).toEqual([320, 465, 545]);
    const wurzel = path.resolve(__dirname, "../../../../..");
    const treffer = execFileSync("git", ["grep", "-lE", "from \"[./a-z0-9]*hausregeln(\\.js)?\"", "--", "src", ...__OHNE_PAIE], { cwd: wurzel, encoding: "utf8" }).trim().split("\n")
      .filter((f) => !f.includes("/__tests__/") && !f.endsWith("ziel/hausregeln.js"));
    expect(treffer).toEqual(["src/modules/v2/ansicht/haus/hausSchalter.js", "src/modules/v2/szenario/kreuzRichter.js"]);   // C2-BANC-CROISE : kreuzRichter.js, derrière concept:v2_banc_croise_1219 (AUS), lu par hausSchalter.js seulement
    expect(fs.readFileSync(path.join(wurzel, "src/modules/v2/ziel/index.js"), "utf8")).not.toContain("hausregeln");
  });
});

describe("concept 8.1 · le monde du ch. 09 (sans lits : écart de modèle documenté)", () => {
  it("chaque variante P0/P1/P2 du jumeau inversé est possible pour le calcul direct, sur ses seules ressources", () => {
    const z = zustand09();
    const r = zielSuche(mandat09(), z);
    for (const v of r.varianten) {
      const ids = [...new Set(v.zuteilungen.map((x) => x.ressourceId))];
      const g = gesamtPruefen(alsWelt(z, { nur: ids, engagements: v.abgedeckt }));
      expect(g.jeEngagement.map((x) => [x.engagementId, x.zustand === "nicht_moeglich"])).toEqual(v.abgedeckt.map((e) => [e, false]));
    }
  });
});

describe("PAIE (V2-RECETTE 19.12, ordre COORD) : les git grep de ce banc ne parcourent aucun fichier de paie", () => {
  it("git ls-files (suivis + non suivis) avec les mêmes pathspecs : des NOMS seulement, rien n'est ouvert", () => {
    const ls = (...spec) => __execFile("git", ["ls-files", "--cached", "--others", "--exclude-standard", "--", ...spec], { encoding: "utf8", maxBuffer: 1 << 26 })   /* K-TOUT-1b : ENOBUFS (tampon 1 Mio) */.split("\n").filter(Boolean);
    const istPaie = (f) => /lohn/i.test(f) || __PAIE_NAME.test(f);
    const gesucht = ls("src", ...__OHNE_PAIE);
    expect(gesucht.length).toBeGreaterThan(100);
    expect(gesucht.filter(istPaie)).toEqual([]);
    expect(ls("src").filter(istPaie).length).toBeGreaterThan(0);   // l'exclusion porte sur de VRAIS fichiers
    const alle = ls("src");   // la liste complète (des noms) ; aucun chemin de paie n'est nommé à git
    for (const f of ["src/lib/woche.js", "src/components/LohnAusgleichHinweis.jsx", "src/modules/zeitbefund/maLohnSicht.js"]) if (alle.includes(f)) expect(gesucht, f).not.toContain(f);
  });
});
