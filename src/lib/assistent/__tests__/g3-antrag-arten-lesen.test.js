// À poser par A.chef-lib avec PATCH-lib.diff, sous src/lib/assistent/__tests__/g3-antrag-arten-lesen.test.js
// ============================================================
//  12.11.2026 · G3 — la LECTURE de « Ich bin krank » / « Ich brauche Handschuhe » (PATCH lib).
//  ① sans `zusatz` : les tables d'hier, au bit près (lesen ET auftragAusSatz) ;
//  ② avec `zusatz: ["antrag"]` : krank-melden, material-anfragen ; Urlaub inchangé ;
//     une question (« Wer ist krank? ») n'est pas un ordre ;
//  ③ AUFTRAG_IDS ne change pas (les deux ordres sont dans ZUSATZ_ORDNUNG).
//  ROUGE sans le PATCH (②, ③ : ZUSATZ_ORDNUNG absent).
// ============================================================
import { describe, it, expect } from "vitest";
import { auftragAusSatz } from "../auftragAusSatz.js";
import { lesen } from "../grammatik.js";
import { AUFTRAG_IDS, ZUSATZ_ORDNUNG } from "../auftragKatalog.js";

const JETZT = "2026-11-12T08:00:00.000Z";
const TUEREN = { gehZu: () => {} };
const satz = (s, zusatz) => auftragAusSatz(s, { tueren: TUEREN, jetzt: JETZT, ...(zusatz ? { zusatz } : {}) });

describe("G3 — lecture", () => {
  it("① sans zusatz : rien de neuf", () => {
    expect(satz("Ich bin krank")).toBe(null);
    expect(satz("Ich brauche Handschuhe")).toBe(null);
    expect(lesen("Wer ist krank?").objekt).toBe(null);
    expect(lesen("Ich bin krank").verb).toBe(null);
  });
  it("② avec zusatz « antrag » : Krank et Material ; Urlaub inchangé ; une question reste une question", () => {
    const z = ["antrag"];
    expect(satz("Ich bin krank", z).auftrag.id).toBe("krank-melden");
    expect(satz("Ich melde mich krank", z).auftrag.id).toBe("krank-melden");
    expect(satz("Ich brauche Handschuhe", z).auftrag.id).toBe("material-anfragen");
    expect(satz("Ich brauche eine Warnweste", z).auftrag.id).toBe("material-anfragen");
    expect(satz("Beantrage Urlaub am Montag", z).auftrag.id).toBe("urlaub-beantragen");
    expect(satz("Wer ist krank?", z)).toBe(null);
    expect(satz("Ich bin krank", z).auftrag.schritte[0].args).toEqual({ tab: "antr", modal: "krank" });
    expect(satz("Ich brauche Handschuhe", z).auftrag.schritte[0].args).toEqual({ tab: "antr", modal: "sonstige" });
    expect(satz("Beantrage Urlaub am Montag", z)).toEqual(satz("Beantrage Urlaub am Montag"));
  });
  it("③ le catalogue d'hier ne change pas", () => {
    expect(AUFTRAG_IDS).not.toContain("krank-melden");
    expect(ZUSATZ_ORDNUNG.map((o) => o.id)).toEqual(["krank-melden", "material-anfragen"]);
  });
});
