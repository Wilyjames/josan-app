// ============================================================
//  07.11.2026 · MA v22 · B.k5 point 2 — le Schwarzes Brett comme canal
//  en lecture seule (team.html#ma), avec « Gelesen & verstanden ».
//  ① sous <BrettAlsKanal>, MaAnschlaege est UNE ligne de canal (pas la liste) ;
//  ② hors canal (Heute), rien ne change : la bannière d'avant ;
//  ③ la signature passe par la MÊME porte (alsGelesen) et la MÊME garde
//     (quittiert) — un seul appel lesen(a), aucun chemin neuf ;
//  ④ le fil dit « nur lesen » et n'a aucun champ de saisie.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";

const zustand = { liste: [], lesungen: {}, ungelesen: 0, leserId: "dorian-hellmann" };
vi.mock("../hooks.js", () => ({
  useAnschlaege: () => ({
    laedt: false, liste: zustand.liste, lesungen: zustand.lesungen, ungelesen: zustand.ungelesen, leserId: zustand.leserId,
    hatGelesen: (id) => !!((zustand.lesungen[id] || {})[zustand.leserId]),
    alsGelesen: async () => {}, lesungZuruecknehmen: async () => {},
  }),
}));
const { default: MaAnschlaege } = await import("../components/MaAnschlaege.jsx");
const { BrettAlsKanal, BRETT_KANAL_TEXT } = await import("../brettKanal.js");
const SRC = readFileSync(new URL("../components/MaAnschlaege.jsx", import.meta.url), "utf8");
const KANAL = readFileSync(new URL("../brettKanal.js", import.meta.url), "utf8");

const avis = { id: "a1", titel: "Sicherheitsunterweisung", text: "PSA-Pflicht ab Montag", von: "Chefin", zielgruppe: "alle" };

describe("MA v22 k5 · Schwarzes Brett als Kanal", () => {
  it("① en canal : une ligne « Schwarzes Brett · Aushänge der Firma », avec le compteur, sans la liste", () => {
    zustand.liste = [avis]; zustand.lesungen = {}; zustand.ungelesen = 1;
    const html = renderToStaticMarkup(<BrettAlsKanal><MaAnschlaege me={{ id: "dorian-hellmann" }} /></BrettAlsKanal>);
    expect(html).toContain('data-anker="team.ma.brett"');
    expect(html).toContain("Aushänge der Firma");
    expect(html).toContain("1 neu");
    expect(html).not.toContain("PSA-Pflicht ab Montag");
  });

  it("② hors canal (Heute) : la bannière d'avant, inchangée", () => {
    zustand.liste = [avis]; zustand.lesungen = {};
    const html = renderToStaticMarkup(<MaAnschlaege me={{ id: "dorian-hellmann" }} />);
    expect(html).toContain("PSA-Pflicht ab Montag");
    expect(html).toContain("gelesen &amp; verstanden ✓");
    expect(html).not.toContain("team.ma.brett");
  });

  it("③ même porte, même garde : un seul lesen(a), sous quittiert", () => {
    expect(SRC.match(/lesen\(a\)\}/g) || []).toHaveLength(1);
    expect(SRC).toMatch(/: quittiert\s*\n?\s*\? <button className="linkbtn" onClick=\{\(\) => lesen\(a\)\}/);
    expect(BRETT_KANAL_TEXT.knopf).toBe("Gelesen & verstanden");
    expect(KANAL).not.toMatch(/from "[^"]*(supabase|repository|storage|roles)[^"]*"/);
    expect(KANAL).not.toMatch(/alsGelesen\(|sSet\(/);
  });

  it("④ le fil est en lecture seule : « nur lesen », aucun champ de saisie", () => {
    expect(BRETT_KANAL_TEXT.fuss).toBe("Schwarzes Brett · nur lesen");
    const kanalTeil = SRC.slice(SRC.indexOf("if (!alsKanal) return inhalt;"));
    expect(kanalTeil).not.toMatch(/<textarea|<input/);
    expect(kanalTeil).toContain("team.ma.brett.nur-lesen");
  });
});
