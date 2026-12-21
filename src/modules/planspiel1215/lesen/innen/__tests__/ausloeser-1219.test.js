// ============================================================
//  PLANSPIEL-2 · 19.12 — AUSLÖSER (relevé de PLANSPIEL, vérif CSS de planspiel:ablauf_innen_1218) : le déclencheur d'un pas du catalogue
//  1216 enrichi est un objet { art, von? } ; l'intérieur d'un Ablauf montrait « [object Object] » à chaque pas. Banc sur TOUT le catalogue.
// ============================================================
import { describe, it, expect } from "vitest";
import K from "../../ablaeufeKatalog1217.gen.json";
import K1216 from "../../ablaeufeV2_1216.gen.json";
import { ausloeserText, AUSLOESER_ART } from "../_innen.js";
import { lesenInnenAblauf, ablaufInnenId } from "../ablauf.js";
import { katalog1217Angereichert } from "../../katalog1217.js";
import { quellen, HEUTE } from "../ansicht/__tests__/_zentrale-demo.js";

const ALLE = Object.assign([], { includes: () => true });
const OBJ = /\[object Object\]/;

describe("Auslöser d'un pas", () => {
  it("l'art en allemand, « von » par le TITRE du pas du catalogue (jamais l'id), vide ou inconnu → nicht gelesen", () => {
    expect(ausloeserText({ art: "klick" })).toBe("Klick");
    expect(ausloeserText({ art: "ereignis" })).toBe("Ereignis");
    expect(ausloeserText({ art: "laden" })).toBe("Laden");
    expect(ausloeserText({ art: "zeitplan" })).toBe("Zeitplan");
    expect(ausloeserText({ art: "folge", von: "app.schichtFeldSetzen" })).toMatch(/^Folge von „[^“]+“$/);
    expect(ausloeserText({ art: "folge", von: "app.schichtFeldSetzen" })).not.toContain("app.");
    expect(ausloeserText({ art: "folge", von: "gibt.es.nicht" })).toBe("Folge");
    expect(ausloeserText({ art: "xyz" })).toBe("nicht gelesen");
    expect(ausloeserText({})).toBe("nicht gelesen");
    expect(ausloeserText(null)).toBe("nicht gelesen");
    expect(ausloeserText("")).toBe("nicht gelesen");
    expect(ausloeserText("Klick auf „Speichern“")).toBe("Klick auf „Speichern“");   // une chaîne (niveau Ablauf) : telle quelle
  });

  it("tout le catalogue (1216 et 1217 enrichi) : chaque pas a un texte, aucun « [object Object] », aucun id de geste", () => {
    let n = 0;
    for (const kat of [K1216, katalog1217Angereichert()]) for (const a of kat.ablaeufe || []) for (const s of a.schritte || []) {
      const t = ausloeserText(s.ausloeser); n += 1;
      expect(typeof t).toBe("string"); expect(t).not.toMatch(OBJ); expect(t.length).toBeGreaterThan(0);
      if (s.ausloeser && typeof s.ausloeser === "object" && s.ausloeser.von) expect(t).not.toContain(String(s.ausloeser.von));
    }
    expect(n).toBeGreaterThan(1300);
    for (const art of new Set((K1216.ablaeufe || []).flatMap((a) => (a.schritte || []).map((s) => s.ausloeser && s.ausloeser.art)).filter(Boolean))) expect(Object.keys(AUSLOESER_ART)).toContain(art);
  });

  it("l'intérieur de CHAQUE Ablauf : aucun « [object Object] » dans tout le modèle", () => {
    const q = quellen(); let n = 0;
    for (const a of K.ablaeufe || []) {
      const id = ablaufInnenId(a.id); if (!id) continue;
      const r = lesenInnenAblauf(q, { profil: "chefin", heute: HEUTE, rechte: ALLE, ziel: id });
      if (r.verweigert) continue;
      n += 1;
      expect(JSON.stringify(r), id).not.toMatch(OBJ);
      for (const o of r.objekte || []) if (o.art === "schritt") expect(typeof o.werte.ausloeser, id).toBe("string");
    }
    expect(n).toBeGreaterThan(100);
  });
});
