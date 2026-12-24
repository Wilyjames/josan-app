// ============================================================
//  BUGS-947 · L09 — NEUF DÉFAUTS DU BOARD « WER HAT NICHT BESTÄTIGT ».
//
//  Ces neuf-là vivent dans des GESTIONNAIRES d'événements d'un composant que
//  la maison ne sait rendre qu'en statique (`react-dom/server`, aucune
//  bibliothèque de simulation au dépôt) : on ne peut pas cliquer. Le banc
//  emploie donc l'idiome que ce module emploie déjà pour exactement ces
//  fonctions — `agenten-bauD-verwerfen-und-grundfeld.test.jsx`, helper
//  `korpus` : on découpe le corps de la fonction et on mesure l'ORDRE et les
//  gardes, c'est-à-dire précisément ce que chaque défaut nomme. Les chiffres
//  de ces défauts (ce qui s'écrit vraiment) sont mesurés, eux, aux bancs du
//  magasin : S097-*/S098-* et JOSAN-V2-F09.
//
//  S095-6 · les noms étaient comparés bruts, pas par leur clé (n°345).
//  S095-7 / S095-8 · `projiziere` reconstruisait la carte v1 depuis la copie
//    du RENDU : ce qui avait bougé pendant l'attente était écrasé.
//  S096-1 · onglets wa.me après l'attente, Mitteilungen avant la réussite,
//    aucun `catch`.
//  S096-2 · une clef d'envoi neuve à chaque essai : un second essai posait un
//    second retour dans la file.
//  S096-3 · `verwerfe` : `finally` sans `catch`.
//  S096-4 · la relance d'une ligne sans `.catch`.
//  S096-5 / S096-6 · « Als entschieden markieren » sans `busy` ni `catch`.
// ============================================================
import { describe, it, expect } from "vitest";
import { bisMarke, koerperAb } from "../../_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const SRC = fs.readFileSync(path.resolve(process.cwd(),
  "src/modules/bestaetigung/components/UnbestaetigtBoard.jsx"), "utf8");

/** Le corps d'une fonction déclarée, accolades équilibrées (idiome bauD). */
function korpus(src, deklaration) {
  const i = src.indexOf(deklaration);
  if (i < 0) return "";
  const open = src.indexOf("{", i + deklaration.length - 1);
  let tiefe = 0;
  for (let j = open; j < src.length; j++) {
    if (src[j] === "{") tiefe++;
    else if (src[j] === "}") { tiefe--; if (!tiefe) return src.slice(i, j + 1); }
  }
  return "";
}

describe("S095-6 · un nom ne se compare jamais brut", () => {
  const k = korpus(SRC, "const ersatzFuer = (z) => {");
  it("la fonction existe", () => expect(k).not.toBe(""));
  it("DÉFAUT · busyNamen est indexé par namensSchluessel", () => {
    expect(k).toMatch(/busyNamen = new Set\(\(ub\.zeilen \|\| \[\]\)\.map\(\(x\) => namensSchluessel\(x\.name\)\)\)/);
  });
  it("DÉFAUT · le filtre teste la clé, et compare par gleicherName", () => {
    expect(k).toContain("!gleicherName(n, z.name)");
    expect(k).toContain("!busyNamen.has(namensSchluessel(n))");
    expect(k, "la comparaison brute `n !== z.name` est le défaut même").not.toContain("n !== z.name");
  });
});

describe("S095-7 / S095-8 · la projection v1 se bâtit sur le magasin", () => {
  const k = korpus(SRC, "const projiziere = async (name, auswirkungen) => {");
  it("la fonction existe et est devenue attendable", () => expect(k).not.toBe(""));
  it("DÉFAUT · le magasin est relu avant d'écrire", () => {
    const iLesen = k.indexOf("await sGet(CONF_KEY, {})");
    const iSchreiben = k.indexOf("setConf(");
    expect(iLesen).toBeGreaterThan(-1);
    expect(iLesen).toBeLessThan(iSchreiben);
  });
  it("DÉFAUT · la valeur écrite part de `frisch`, jamais de la copie du rendu", () => {
    expect(k).toContain("setConf({ ...frisch,");
    expect(k).toContain("const n = { ...frisch };");
    expect(k, "la copie du rendu ne sert plus que de repli").not.toMatch(/setConf\(\{ \.\.\.conf,/);
  });
  it("DÉFAUT · les trois appelants l'attendent", () => {
    expect((SRC.match(/await projiziere\(/g) || []).length).toBe(3);
    expect(SRC).not.toMatch(/\n\s+projiziere\(/);
  });
});

describe("S096-1 · la relance groupée : l'ordre et le refus", () => {
  const k = korpus(SRC, "const alleErinnern = async () => {");
  it("la fonction existe", () => expect(k).not.toBe(""));
  it("DÉFAUT · les onglets wa.me partent AVANT l'attente du magasin", () => {
    const iOpen = k.indexOf("window.open(waLink(");
    const iErinnern = k.indexOf("await rueckRepository.erinnern(");
    expect(iOpen).toBeGreaterThan(-1);
    expect(iOpen).toBeLessThan(iErinnern);
  });
  it("DÉFAUT · les Mitteilungen ne se posent qu'APRÈS la réussite", () => {
    const iErinnern = k.indexOf("await rueckRepository.erinnern(");
    const iMsgs = k.indexOf("setMsgs([...(msgs || []), ...add])");
    expect(iMsgs).toBeGreaterThan(iErinnern);
  });
  it("DÉFAUT · un échec se dit (catch avant le finally)", () => {
    expect(k).toMatch(/\} catch \(e\) \{ toast\(e\.message, "err"\); \} finally \{ setBusy\(false\); \}/);
  });
});

describe("S096-2 · la clef de l'envoi survit au second essai", () => {
  const k = korpus(SRC, "const erfasse = async (name, umfang, antwort, schichtKey, maId) => {");
  it("la fonction existe", () => expect(k).not.toBe(""));
  it("DÉFAUT · la clef est gardée par (semaine · nom · étendue · Schicht)", () => {
    // revue 11.11 (D1) : la clef vit dans sendeSchluessel.js et porte en plus la RÉPONSE — (semaine · nom · étendue · Schicht) restent exigés, au comportement (src/__tests__/rev-bestaetigung-1111/r5-*).
    expect(k).toMatch(/const rufSchluessel = rufSchluesselFuer\(\{ tag: week\.tag, name, maId, umfang, schichtKey, antwort \}\);/);
    expect(k).toContain('OFFENE_RUFE.set(rufSchluessel,');
    expect(k).toContain("clientRequestId: OFFENE_RUFE.get(rufSchluessel),");
  });
  it("DÉFAUT · elle n'est plus frappée à neuf dans la charge", () => {
    expect(k, "une clef neuve par essai EST le défaut").not.toMatch(/clientRequestId: "r-" \+ Math\.random/);
  });
  it("DÉFAUT · elle n'est jetée qu'une fois la chaîne complète réussie", () => {
    const iValid = k.indexOf("rueckmeldungValidieren({");
    const iDel = k.indexOf("OFFENE_RUFE.delete(rufSchluessel)");
    expect(iDel).toBeGreaterThan(iValid);
  });
  it("SAIN · le magasin dédoublonne bien sur cette clef (porte erfassen)", () => {
    const rep = fs.readFileSync(path.resolve(process.cwd(),
      "src/modules/bestaetigung/repository.js"), "utf8");
    expect(rep).toContain("r.clientRequestId === ruf");
  });
});

describe("S096-3 · verwerfen dit son échec", () => {
  const k = korpus(SRC, "const verwerfe = async (r) => {");
  it("DÉFAUT · un catch encadre l'appel de la porte", () => {
    expect(k).toMatch(/\} catch \(e\) \{ toast\(e\.message, "err"\); \} finally \{ setBusy\(false\); \}/);
  });
});

describe("S096-4 · la relance d'une ligne dit son échec", () => {
  it("DÉFAUT · le .catch suit le .then(ub.refresh)", () => {
    const i = SRC.indexOf('rueckRepository.erinnern(week.tag, [z.name])');
    expect(i).toBeGreaterThan(-1);
    const bout = bisMarke(SRC, i, ";\n");
    expect(bout.indexOf(".catch((e) => toast(e.message, \"err\"))"))
      .toBeGreaterThan(bout.indexOf(".then(ub.refresh)"));
  });
});

describe("S096-5 / S096-6 · « Als entschieden markieren » tient son verrou", () => {
  it("DÉFAUT · le handler pose busy, et il le relâche", () => {
    const i = SRC.indexOf('data-anker="bestaetigung.fall-erledigt"');
    expect(i).toBeGreaterThan(-1);
    const bout = koerperAb(SRC, SRC.indexOf("onClick", i));
    expect(bout).toContain("if (busy) return;");
    expect(bout).toContain("setBusy(true);");
    expect(bout).toMatch(/catch \(e\) \{ toast\(e\.message, "err"\); \} finally \{ setBusy\(false\); \}/);
    const iBusy = bout.indexOf("setBusy(true);");
    const iAkt = bout.indexOf("rueckRepository.fallErledigt(");
    expect(iBusy).toBeLessThan(iAkt);
  });
});
