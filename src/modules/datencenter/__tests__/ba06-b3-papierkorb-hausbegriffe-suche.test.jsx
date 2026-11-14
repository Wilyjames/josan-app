// ============================================================
//  12.11.2026 · M1.ba-06 · geste Büro n°4 (Papierkorb), joué à 390 px.
//
//  Le chemin : Datencenter › 🗑 sur « geste3-ba06.pdf » › « OK, löschen » ›
//  « 🗑 Papierkorb (1) », avec la recherche « ⌕ Hausbegriffe und Text » allumée
//  et « geste3 » tapé. L'écran affichait « Alle (1) · Leistungsnachweise (1) »
//  et, juste dessous, « Kein Dokument passt zur Suche. ». La pièce n'était
//  visible qu'en effaçant la recherche.
//
//  Cause : la recherche Hausbegriffe (`dokumenteSuchen`) lit `lz.lesung.eintraege`,
//  c'est-à-dire les pièces ACTIVES. Une pièce retirée n'y figure jamais, donc
//  elle n'est jamais trouvée dans le Papierkorb.
//  Attendu : au Papierkorb, la recherche filtre la liste du Papierkorb
//  (`dz.sichtbar`, le filtre par nom/Zuordnung/Person).
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

const welt = vi.hoisted(() => ({ dz: {}, lesung: null }));
vi.mock("react", async (orig) => {
  const { reactDoppel } = await import("../../../__tests__/mod-datencenter-1111/_werkbank.js");
  return reactDoppel(await orig());
});
vi.mock("../hooks.js", async () => {
  const { dzDoppel } = await import("../../../__tests__/mod-datencenter-1111/_werkbank.js");
  return { useDatencenter: () => dzDoppel(welt.dz), QUELLEN_QK: ["datencenter", "quellen"] };
});
vi.mock("../lesungHook.js", () => ({
  useDatencenterLesung: () => ({ lesung: welt.lesung, lage: null, zeiger: null, registerFehler: null, refresh: () => {} }),
}));
const { krochenNeu, rendern, textVon, knopfMit } = await import("../../../__tests__/mod-datencenter-1111/_werkbank.js");
const { default: DatencenterView } = await import("../components/DatencenterView.jsx");

const geloescht = { id: "d-weg", name: "geste3-ba06.pdf", kategorie: "ln", datum: "2026-11-12", geloescht: true, bezug: "Karlsruhe Gbf" };
const props = { data: { weeks: [] }, toast: () => {}, drole: "lnb" };
const text = () => rendern(DatencenterView, props).map((n) => (n.tag === "div" ? textVon(n.el) : "")).join("|");

beforeEach(() => {
  krochenNeu();
  // la lecture du registre ne porte que les pièces ACTIVES
  welt.lesung = { eintraege: [{ id: "d-aktiv", name: "anderes.pdf", kategorie: "ln", dateien: [] }], stand: null };
  welt.dz = { papierkorb: true, suche: "geste3", imPapierkorb: 1,
    sichtbar: [geloescht], sichtbarOhneSuche: [geloescht], meine: [geloescht], alleSichtbar: [geloescht], alle: [geloescht], zaehler: { ln: 1 } };
});

describe("BA06-B3 · au Papierkorb, la recherche Hausbegriffe trouve la pièce retirée", () => {
  it("① Hausbegriffe allumé, « geste3 » : la pièce est listée, pas « Kein Dokument passt »", () => {
    const k = knopfMit(rendern(DatencenterView, props), "Hausbegriffe");
    expect(k, "le bouton Hausbegriffe existe").toBeTruthy();
    k.el.props.onClick();
    const t = text();
    expect(t).toContain("geste3-ba06.pdf");
    expect(t).not.toContain("Kein Dokument passt zur Suche.");
  });
  it("② témoin : Hausbegriffe éteint, le filtre simple la trouve déjà", () => {
    expect(text()).toContain("geste3-ba06.pdf");
  });
});
