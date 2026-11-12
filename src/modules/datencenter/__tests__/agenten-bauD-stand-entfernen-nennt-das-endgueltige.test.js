// ============================================================
//  04.09.2026 — BANC DE CONSTRUCTION (ronde des audits, territoire D).
//
//  RÈGLE (1) DE LE PROPRIÉTAIRE, 04.09.2026 13 h 30 : avant un acte irréversible, la
//  boîte demande « Bist du sicher ? » ET DIT que c'est irréversible.
//
//  CE QUI ÉTAIT MESURÉ (audit-bestaetigung-kacheln, A2-38) : `suiviEntfernen`
//  avait déjà tout — `gefahr:true`, motif obligatoire, un texte clair — sauf
//  la phrase. Le code se décrivait pourtant lui-même comme TERMINAL (garde G8,
//  rouge) : le suivi retiré ne revient pas, ni son auteur, ni son horodatage.
//  L'audit §0.2 recense cinq endroits seulement, dans TOUTE l'app, qui portent
//  l'une des trois phrases ; ce geste-là la méritait.
//
//  ET (audit-felder, R7) : `.inp.search` existait dans styles.js depuis
//  toujours et n'était utilisée nulle part — deux fichiers voisins portaient
//  260 px et 240 px pour le MÊME champ de recherche.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";

const view = fs.readFileSync(new URL("../components/DatencenterView.jsx", import.meta.url), "utf8");
const waehler = fs.readFileSync(new URL("../components/DokumentWaehler.jsx", import.meta.url), "utf8");

/** Les trois phrases qui valent « irréversible » (audit §0.2). */
const UNWIDERRUFLICH = /unwiderruflich|kann nicht rückgängig gemacht werden|endgültig/;

const corpsSuivi = () => {
  const i = view.indexOf("const suiviEntfernen = async");
  expect(i, "la fonction existe toujours").toBeGreaterThan(0);
  return view.slice(i, view.indexOf("const bearbeitenSpeichern", i));
};

describe("A2-38 · « Stand entfernen » dit enfin que c'est définitif", () => {
  const c = corpsSuivi();

  it("① la phrase d'irréversibilité est dans le `details`, pas dans un commentaire", () => {
    const details = c.slice(c.indexOf("details: tt("), c.indexOf("eingabe:"));
    expect(details, "le lecteur ne lit pas les commentaires du code").toMatch(UNWIDERRUFLICH);
  });

  it("② ce qui ne revient PAS est nommé : le bearbeiteur et le moment", () => {
    const details = c.slice(c.indexOf("details: tt("), c.indexOf("eingabe:"));
    expect(details).toContain("Bearbeiter und Zeitpunkt");
  });

  it("③ ce qui reste intact reste dit — on n'a pas noirci le tableau", () => {
    // La force de ce texte était de rassurer sur le vrai : le fichier et les
    // données de l'app ne bougent pas. Ajouter l'irréversible ne l'efface pas.
    expect(c).toContain("Die Datei selbst und alle Daten der App bleiben unverändert");
  });

  it("④ le rouge, le motif obligatoire et un okLabel qui nomme l'acte (n°145)", () => {
    expect(c).toMatch(/gefahr:\s*true/);
    expect(c).toMatch(/eingabe:\s*\{\s*label:.*pflicht:\s*true/);
    expect(c).toContain('okLabel: tt("Ja, Stand entfernen")');
  });

  it("⑤ la question précède l'acte, et le motif atteint la porte", () => {
    expect(c.indexOf("await frage({")).toBeLessThan(c.indexOf("statusEntfernen"));
    expect(c).toMatch(/if \(!a \|\| !a\.ok\) return;/);
    expect(c).toMatch(/grund:\s*\(a\.text \|\| ""\)\.trim\(\)/);
  });
});

describe("audit des champs (R7) · un seul champ de recherche, une seule largeur", () => {
  it("⑥ le Datencenter utilise la barre commune (<FilterSuche>, 09.11.2026 SUCHE-MODULE) au lieu de ses 260 px", () => {
    expect(view).toContain('<FilterSuche label={tt("Suche")} wert={dz.suche}\n              setzen={dz.setSuche}');
    expect(view).not.toContain("maxWidth: 260");
  });

  it("⑦ le DokumentWaehler — le MÊME champ — porte la MÊME barre", () => {
    expect(waehler).toContain('<FilterSuche label={tt("Suche")} wert={q}\n              setzen={setQ}');
    expect(waehler).not.toContain("maxWidth: 240");
  });
});
