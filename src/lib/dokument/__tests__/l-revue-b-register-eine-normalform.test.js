// ============================================================
//  l-revue-b (11.11.2026) · LENTEUR — LA PASSERELLE DU REGISTRE NORMALISAIT
//  CHAQUE FICHE TROIS FOIS.
//
//  CE QUE LA PERSONNE VOYAIT. Le Datencenter se construit par
//  `verschmelzeMitRegister` : à chaque lecture, elle normalisait chaque fiche
//  une fois au départ, `alsLeserEintrag` une seconde fois, et
//  `aktuelleRegisterVersion(f)` une TROISIÈME — alors que `f` venait d'être
//  normalisée deux lignes plus haut. Trois passes sur chaque version et chaque
//  fichier de chaque document, pour une réponse déjà en main.
//
//  MESURE (node, fil unique, 3000 fiches de 2 versions × 2 fichiers, médiane
//  de 9 tours) : **50,8 ms → 36,8 ms** (min 28,4 → 24,0 ; max 70,3 → 57,1).
//
//  CE QUE LA CORRECTION NE CHANGE PAS : la RÈGLE du choix de version. Elle est
//  le corps d'`aktuelleRegisterVersion`, qui reste exporté pour ses autres
//  appelants (à qui personne ne garantit une fiche déjà normalisée) ; ici, la
//  fiche EST déjà normalisée, donc la même recherche suffit. Ce banc épingle
//  l'équivalence cas par cas, puis garde la porte : `alsLeserEintrag` ne doit
//  pas rappeler `aktuelleRegisterVersion`, sinon la troisième passe revient
//  sans que personne ne le voie.
//
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { alsLeserEintrag, aktuelleRegisterVersion, verschmelzeMitRegister } from "../register.js";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "..");
const SRC = readFileSync(join(RACINE, "src", "lib", "dokument", "register.js"), "utf8");

const W = "dr:q:ln:2026-W40|7";
const version = (n) => ({ versionId: `${W}#v${n}`, version: n,
  dateien: [{ dateiId: `f-${n}`, rolle: "original", sha256: "a".repeat(64), groesse: 1000 }],
  leistung: { von: "2026-10-05", bis: "2026-10-09", sids: ["s1"] }, eingangAm: "2026-10-06T08:00:00.000Z" });
const fiche = (extra = {}) => ({ wurzel: W, kategorie: "ln", typ: "LN", richtung: "eingang", name: "LN 7.pdf",
  versionen: [version(1), version(2)],
  herkunft: { modul: "ln", quelleIds: ["ln:2026-W40|7"], view: "ln" }, zustand: { bearbeitung: "neu" }, ...extra });

describe("register · la passerelle choisit la même version, sans normaliser trois fois", () => {
  it("la source NOMME une version : c'est celle-là qui est rendue", () => {
    const e = alsLeserEintrag(fiche(), null, { versionId: `${W}#v1`, name: "LN 7.pdf" });
    expect(e.versionId).toBe(`${W}#v1`);
    expect(e.version).toBe(1);
    expect(e.aktuelleVersionId).toBe(`${W}#v2`);
  });

  it("la source NE nomme pas de version : celle qui fait foi, la même qu'`aktuelleRegisterVersion`", () => {
    const f = fiche();
    const e = alsLeserEintrag(f, null, { name: "LN 7.pdf" });
    expect(e.versionId).toBe(aktuelleRegisterVersion(f).versionId);
    expect(e.versionId).toBe(`${W}#v2`);
  });

  it("sans source du tout : la même version encore", () => {
    const f = fiche();
    expect(alsLeserEintrag(f, null, null).versionId).toBe(aktuelleRegisterVersion(f).versionId);
  });

  it("le pointeur de version courante désigne une version ABSENTE : le repli est la dernière, comme avant", () => {
    const f = fiche({ aktuelleVersionId: `${W}#v9` });
    expect(aktuelleRegisterVersion(f), "la règle d'origine ne trouve rien").toBeNull();
    const e = alsLeserEintrag(f, null, null);
    expect(e.versionId, "le repli de la passerelle : la dernière de la liste").toBe(`${W}#v2`);
    expect(e.aktuelleVersionId, "et le pointeur est rendu tel quel, sans être réparé").toBe(`${W}#v9`);
  });

  it("une fiche SANS version : rien n'est inventé", () => {
    const e = alsLeserEintrag(fiche({ versionen: [] }), null, null);
    expect(e.versionId).toBeNull();
    expect(e.version).toBeNull();
    expect(e.dateien).toEqual([]);
  });

  it("la passerelle complète rend le même nombre d'entrées et la même version", () => {
    const quellen = [{ wurzel: "ln:2026-W40|7", herkunft: { modul: "ln", quelleIds: ["ln:2026-W40|7"] }, name: "LN 7.pdf" }];
    const out = verschmelzeMitRegister(quellen, [fiche()], []);
    expect(out.length).toBe(1);
    expect(out[0].versionId).toBe(`${W}#v2`);
    expect(out[0].herkunft.quelle).toBe("register");
  });

  it("LA GARDE — `alsLeserEintrag` ne rappelle pas `aktuelleRegisterVersion` (la troisième passe ne revient pas)", () => {
    const i = SRC.indexOf("export function alsLeserEintrag(");
    expect(i, "la fonction existe").toBeGreaterThan(-1);
    // les commentaires la NOMMENT (ils expliquent pourquoi elle reste) : on ne
    // garde que le code.
    const corps = SRC.slice(i, SRC.indexOf("\n}", i)).split("\n")
      .filter((l) => !l.trimStart().startsWith("//")).join("\n");
    expect(corps).not.toContain("aktuelleRegisterVersion(");
    // et la règle vit toujours en UN endroit, exporté pour ses autres appelants
    expect(SRC).toContain("export function aktuelleRegisterVersion(");
  });
});
