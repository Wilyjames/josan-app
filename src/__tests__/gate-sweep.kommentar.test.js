// ============================================================
//  GATE SWEEP · UN COMMENTAIRE N'EST JAMAIS UNE GARDE (11.11.2026, M2.balayage).
//
//  FAUTE …553w (A.chef-lib → A, signalée par A.l-revue-b, …feca) : le
//  départage de `lauf4/profile.test.js#rechtVon` (et de ses copies k3dok,
//  qcm/r1-nachzug) cherchait `torWache(` dans le texte BRUT. Quand un
//  correctif fait glisser l'appel réel derrière le nom de la garde cité en
//  prose, la prose est élue : `bereich: undefined`, quinze motifs faux d'un
//  coup (mesuré sur ablage.js de f1c278c20d^, 2601 lignes). Le générateur
//  (`gate-sweep.mjs#wachenVon`) avait le même défaut : la ligne citée par
//  GOOD/WRONG ACTOR et LIVE RIGHT REMOVED pouvait être un commentaire.
//
//  ROUGE AVANT (base ce9a01c266) : le module `ohne-kommentare.mjs` n'existe
//  pas, ① à ③ tombent ; avec l'ancien départage recopié à la place de
//  `torWacheBereich`, ② rend undefined puis « notation », et ④ rend
//  « notation » ; ⑤ : `wachenVon` cite la ligne de commentaire (l.3, pas l.5).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ohneKommentare, torWacheBereich } from "../../scripts/v10/gardes/ohne-kommentare.mjs";
import { wachenVon, RACINE } from "../../scripts/v10/gardes/gate-sweep.mjs";

const ligneDe = (txt, motif) => txt.split("\n").findIndex((z) => z.includes(motif)) + 1;

describe("Gate Sweep · un commentaire n'est jamais lu comme du code", () => {
  it("① le blanchiment garde chaque position, chaque fin de ligne", () => {
    const t = [
      'const url = "http://ici"; // un commentaire',
      "const re = /\\/\\/x/g; /* bloc */ const y = 1;",
      "const s = `a${ { b: 1 }.b }c // pas un commentaire`;",
      "/* sur",
      "   deux lignes torWache(\"x\") */",
      'const el = <p>{/* torWache("jsx") */}<b>l\'outil</b></p>;',
    ].join("\n");
    const o = ohneKommentare(t);
    expect(o.length).toBe(t.length);
    expect(o.split("\n").length).toBe(t.split("\n").length);
    const z = o.split("\n");
    expect(z[0]).toBe('const url = "http://ici";' + " ".repeat(" // un commentaire".length));
    expect(z[1]).toContain("/\\/\\/x/g;");
    expect(z[1]).toContain("const y = 1;");
    expect(z[1]).not.toContain("bloc");
    expect(z[2]).toBe(t.split("\n")[2]);
    expect(z[3].trim()).toBe("");
    expect(z[4].trim()).toBe("");
    expect(z[5]).not.toContain("torWache");
    expect(z[5]).toContain("<b>l'outil</b></p>;");
  });

  it("② LE CAS DE LA FAUTE : la prose plus proche du numéro que l'appel n'est pas élue", () => {
    const t = [
      "export const xRepository = seriellesRepository(KEY, _roh, {", // 1 ← numéro enregistré
      "  // le balayage ne lit qu'un `torWache(\"…\")` littéral posé dans l'appel", // 2
      "  // (voir notation : `torWache(\"notation\", { je: { a: \"faux\" } })`)", // 3
      ...Array.from({ length: 30 }, () => "  // …"),
      '  wache: torWache("dateien", { ohneWache: ["lire"], je: { archivieren: "dokument_archivieren" } }),', // 34
      "});",
    ].join("\n");
    expect(torWacheBereich(t, 1, "speichern")).toBe("dateien");
    expect(torWacheBereich(t, 1, "archivieren")).toBe("dokument_archivieren");
    expect(torWacheBereich(t, 1, "a")).toBe("dateien");
    expect(torWacheBereich(t, 1, "lire")).toBe(null);
  });

  it("③ une chaîne qui cite la garde n'est pas un appel ; sans appel de code, aucun domaine", () => {
    expect(torWacheBereich('const m = "torWache(\\"faux\\")";\n// torWache("faux")', 1, "x")).toBe(undefined);
    expect(torWacheBereich('throw new Error("torWache(\\"faux\\")");\nconst w = torWache("vrai");', 1, "x")).toBe("vrai");
  });

  it("④ dans la maison : nachfassenRepository.nachfassen juge « nachfassen », pas la « notation » de sa prose", () => {
    const datei = "src/modules/audit/nachfassenRepository.js";
    const txt = readFileSync(join(RACINE, datei), "utf8");
    const komm = ligneDe(txt, '`torWache("notation"');
    const code = ligneDe(txt, 'wache: torWache("nachfassen")');
    expect(komm, "la prose citée existe toujours").toBeGreaterThan(0);
    expect(code).toBeGreaterThan(komm);
    // Quel que soit le numéro enregistré — la prose, l'appel, ou entre les deux.
    for (const z of [komm - 5, komm, komm + 1, code]) expect(torWacheBereich(txt, z, "nachfassen"), `zeile ${z}`).toBe("nachfassen");
  });

  it("⑤ le générateur cite la ligne de CODE de la garde, et ne lit ni domaine ni `je` en commentaire", () => {
    const t = [
      "export const xRepository = seriellesRepository(KEY, _roh, {", // 1
      "  nurLesen: [\"liste\"],", // 2
      "  // ancien : wache: torWache(\"faux\", { je: { a: \"faux\" } }) ; ohneWache: [\"b\"]", // 3
      "  /* et torWache(\"faux\") */", // 4
      '  wache: torWache("vrai", { je: { c: "eng" } }),', // 5
      "});",
    ].join("\n");
    const w = wachenVon(t, t.split("\n")).get("xRepository");
    expect(w.bereich).toBe("vrai");
    expect(w.zeile).toBe(5);
    expect(w.beleg).toBe('wache: torWache("vrai", { je: { c: "eng" } }),');
    expect(w.je).toEqual({ c: "eng" });
    expect([...w.ohneWache]).toEqual([]);
  });
});
