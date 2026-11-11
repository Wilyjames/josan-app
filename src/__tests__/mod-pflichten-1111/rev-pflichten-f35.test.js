// ============================================================
//  REVUE pflichten (11.11.2026) — F35 (revue datencenter, H1) : deux pièces
//  manquantes de la MÊME personne faisaient deux cartes « Pflicht nicht
//  gedeckt » identiques dans la file unique : `objektLesen` lit `title`
//  d'abord, puis `name` (la personne) avant `titel` (la pièce). Chaque carte
//  nomme maintenant sa pièce. Monde inventé.
// ============================================================
import { describe, it, expect } from "vitest";
import { deckungenVon, pflichtenQuellen, PFLICHT_ART } from "../../lib/pflichten/index.js";
import { entscheidungen } from "../../lib/entscheidungen.js";

const PERSON = { art: "person", id: "ma-muster", name: "Anna Muster" };
const P = (typ, typName) => ({ id: "dokument:person-ma-muster:" + typ, art: PFLICHT_ART.DOKUMENT, objekt: PERSON,
  umfang: { stichtag: "2026-10-01" }, blockierend: true, nachweisVerlangt: { typId: typ, typName } });
const JETZT = new Date("2026-10-01T08:00:00Z");

describe("F35 · chaque carte « Pflicht nicht gedeckt » nomme sa pièce", () => {
  it("deux pièces manquantes de la même personne : deux noms différents dans la file", () => {
    const q = pflichtenQuellen(deckungenVon([P("a", "Schein Beispiel A"), P("b", "Schein Beispiel B")], () => []), { jetzt: JETZT });
    const f = entscheidungen({ jetzt: JETZT, ...q }).filter((e) => e.regel === "pflicht_vor_einsatz");
    expect(f.length).toBe(2);
    const texte = f.map((e) => (e.objekte || []).join(","));
    expect(texte[0]).not.toBe(texte[1]);
    expect(texte.join("|")).toContain("Schein Beispiel A");
    expect(texte.join("|")).toContain("Schein Beispiel B");
  });
  it("la personne reste portée par `person` (rien n'est perdu)", () => {
    const q = pflichtenQuellen(deckungenVon([P("a", "Schein Beispiel A")], () => []), { jetzt: JETZT });
    expect(q.pflichtVorEinsatz[0]).toMatchObject({ title: "Schein Beispiel A", name: "Anna Muster", person: "Anna Muster", titel: "Schein Beispiel A" });
  });
});
