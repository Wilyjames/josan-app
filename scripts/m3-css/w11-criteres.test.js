// M3.css-finir · 12.11.2026 — les critères verts de W11, SANS navigateur : un cas vert, et chaque condition violée → rouge.
import { describe, it, expect } from "vitest";
import { stickyVert, maVert } from "./w11-criteres.mjs";

const casVert = (largeur, theme) => ({
  largeur, theme, ouvreur: { trouve: true },
  pile: [{ derriereVisible: 0, derriereAvecTexte: 0 }, { derriereVisible: 0, derriereAvecTexte: 0 }],
  zones: [{ nom: "texte", identique: true }, { nom: "feuille-interieur", identique: true }, { nom: "TÉMOIN-voile", temoin: true, identique: false }],
  bandeCollante: { epinglee: true, bandeIdentique: true, TEMOIN_sousLaBande_change: true },
});
const vingt = () => [320, 360, 390, 412, 768, 820, 1180, 1280, 1440, 1920].flatMap((l) => [casVert(l, "hell"), casVert(l, "dunkel")]);

describe("stickyVert", () => {
  it("20 cases propres → vert", () => expect(stickyVert(vingt())).toEqual({ vert: true, raisons: [] }));
  const rouge = (muter) => { const c = vingt(); muter(c[3]); return stickyVert(c).vert; };
  it("une case en moins → rouge", () => expect(stickyVert(vingt().slice(1)).vert).toBe(false));
  it("erreur → rouge", () => expect(rouge((c) => { c.erreur = "x"; })).toBe(false));
  it("ouvreur absent → rouge", () => expect(rouge((c) => { c.ouvreur = { trouve: false }; })).toBe(false));
  it("texte derrière dans la pile → rouge", () => expect(rouge((c) => { c.pile[1].derriereAvecTexte = 1; c.pile[1].derriereVisible = 1; })).toBe(false));
  it("pile vide → rouge", () => expect(rouge((c) => { c.pile = []; })).toBe(false));
  it("zone de texte qui change → rouge", () => expect(rouge((c) => { c.zones[0].identique = false; })).toBe(false));
  it("témoin inchangé (case nulle) → rouge", () => expect(rouge((c) => { c.zones[2].identique = true; })).toBe(false));
  it("sans témoin → rouge", () => expect(rouge((c) => { c.zones = c.zones.filter((z) => !z.temoin); })).toBe(false));
  it("bande non épinglée → rouge", () => expect(rouge((c) => { c.bandeCollante.epinglee = false; })).toBe(false));
  it("bande qui change → rouge", () => expect(rouge((c) => { c.bandeCollante.bandeIdentique = false; })).toBe(false));
  it("témoin sous la bande inchangé → rouge", () => expect(rouge((c) => { c.bandeCollante.TEMOIN_sousLaBande_change = false; })).toBe(false));
  it("bande non mesurée → rouge", () => expect(rouge((c) => { c.bandeCollante = { note: "corps pas assez défilable" }; })).toBe(false));
});

const lignesVertes = () => [
  { profil: "ma", view: "chat⧉neue-nachricht", sticky: [] },
  { profil: "ma", view: "chat⧉antraege-belege", sticky: [] },
  { profil: "ma", view: "stunden⧉urlaub-beantragen", sticky: [] },
  { profil: "ma", view: "heute", sticky: [] },
];
describe("maVert", () => {
  it("0 sticky-transparent, 3 écrans mesurés → vert", () => expect(maVert(lignesVertes()).vert).toBe(true));
  it("un sticky-transparent → rouge", () => { const l = lignesVertes(); l[0].sticky = [{ s: ".ma-c2-fix" }]; expect(maVert(l)).toMatchObject({ vert: false, total: 1 }); });
  it("écran du recompte absent → rouge", () => expect(maVert(lignesVertes().slice(1)).vert).toBe(false));
  it("écran en erreur → rouge", () => { const l = lignesVertes(); l[2].fehler = "introuvable"; expect(maVert(l).vert).toBe(false); });
  it("onglet porté par pfad → reconnu", () => { const l = lignesVertes(); l[0] = { profil: "ma", view: "chat", pfad: "neue-nachricht", sticky: [] }; expect(maVert(l).vert).toBe(true); });
  it("aucune ligne ma → rouge", () => expect(maVert([{ profil: "gf", view: "x", sticky: [] }]).vert).toBe(false));
});
