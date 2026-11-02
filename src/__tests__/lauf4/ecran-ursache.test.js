// ============================================================
//  LAUF 4 · K9 · UN ÉCHEC D'ÉCRAN NOMME SA CAUSE (Wortlaut 540, Wortlaut 541).
//
//  Concept §4.2 : la phrase « la colonne du 2026-11-26 n'est plus affichée »
//  couvrait quatre causes. Le joueur relit la page dans l'ordre : session
//  vivante, écran présent, couche ouverte (feuille JosanWahl, fenêtre,
//  voile), objet du monde, et rend la première qui manque. Ce banc garde
//  l'ordre (ursacheBenennen, pur) et le relevé fait DANS la page
//  (befundInDerSeite), exécuté par son texte sur une doublure : une fonction
//  qui lirait une variable du module tomberait comme dans Chrome.
// ============================================================
import { describe, it, expect } from "vitest";
import { ursacheBenennen, klasseVon, URSACHEN } from "../../../scripts/v10/lauf4/ecran/ursache.mjs";
import { befundInDerSeite, ankerSelektor, refusInDerSeite, hausInDerSeite } from "../../../scripts/v10/lauf4/ecran/seite.mjs";
import { FakeBrowser, neueSzene, fakeState } from "../../../scripts/v10/lauf4/ecran/doublure.mjs";

async function seiteMit(szene) {
  const browser = new FakeBrowser({ szenen: { "p-rolle-lohn": szene } });
  const ctx = await browser.newContext({ storageState: fakeState("p-rolle-lohn") });
  const page = await ctx.newPage();
  await page.goto("http://lauf4.staging.localhost:4609/");
  return page;
}
const befund = (page, anker, objektText = null) => page.evaluate(befundInDerSeite, { schirmSel: null, objektSel: anker ? ankerSelektor(anker) : null, objektText });

describe("LAUF 4 · K9 · la cause d'un échec", () => {
  it("① l'ordre : session, écran, couche, objet, puis la valeur", () => {
    const tout = { sitzung: { lebt: true }, schirm: { da: true }, schicht: { offen: false }, objekt: { da: true } };
    expect(URSACHEN).toEqual(["sitzung", "schirm", "schicht", "objekt", "wert"]);
    expect(ursacheBenennen({ ...tout, sitzung: { lebt: false, grund: "x" }, schirm: { da: false } }).ursache).toBe("sitzung");
    expect(ursacheBenennen({ ...tout, schirm: { da: false }, schicht: { offen: true } }).ursache).toBe("schirm");
    expect(ursacheBenennen({ ...tout, schicht: { offen: true, art: "feuille JosanWahl" }, objekt: { da: false } }).ursache).toBe("schicht");
    expect(ursacheBenennen({ ...tout, objekt: { da: false } })).toMatchObject({ ursache: "objekt", klasse: "M" });
    expect(ursacheBenennen(tout)).toMatchObject({ ursache: "wert", klasse: "ecart" });
    expect(ursacheBenennen(null).ursache).toBe("sitzung");     // une page illisible ne passe pas pour un écart
    expect([klasseVon("sitzung"), klasseVon("rezept"), klasseVon("objekt"), klasseVon("inconnue")]).toEqual(["I", "I", "M", "I"]);
  });

  it("② la session : formulaire de connexion, jeton absent, file hors ligne", async () => {
    let p = await seiteMit(neueSzene({ haus: false, formular: true }));
    expect((await befund(p, null)).sitzung).toMatchObject({ lebt: false, grund: expect.stringMatching(/formulaire/) });
    p = await seiteMit(neueSzene({ jeton: false }));
    expect((await befund(p, null)).sitzung).toMatchObject({ lebt: false, grund: expect.stringMatching(/jeton/) });
    p = await seiteMit(neueSzene({ warteschlange: true }));
    expect((await befund(p, null)).sitzung).toMatchObject({ lebt: false, grund: expect.stringMatching(/file hors ligne/) });
    p = await seiteMit(neueSzene({ haus: false, laedt: true }));
    expect((await befund(p, null)).sitzung.grund).toMatch(/charge encore/);
    p = await seiteMit(neueSzene({}));
    expect((await befund(p, null)).sitzung.lebt).toBe(true);
  });

  it("③ l'écran : « Profil wählen » non traversé n'est pas l'écran attendu", async () => {
    const p = await seiteMit(neueSzene({ haus: false, profilwahl: true, tiles: 2 }));
    const b = await befund(p, null);
    expect(b.sitzung.lebt).toBe(true);
    expect(ursacheBenennen(b)).toMatchObject({ ursache: "schirm", grund: expect.stringMatching(/Profil wählen/) });
    expect(await p.evaluate(hausInDerSeite)).toMatchObject({ profilwahl: true, tiles: 2, haus: false });
  });

  it("④ la couche : une feuille JosanWahl ouverte, une fenêtre par-dessus, sauf si l'objet est dedans", async () => {
    let p = await seiteMit(neueSzene({ jw: { "lohn.monat": { optionen: [{ wert: "2026-11", text: "November 2026" }] } }, blattOffen: "lohn.monat", anker: { "lohn.zeile": [{ text: "M03" }] } }));
    expect(ursacheBenennen(await befund(p, "lohn.zeile"))).toMatchObject({ ursache: "schicht", grund: expect.stringMatching(/lohn\.monat\.blatt/) });
    p = await seiteMit(neueSzene({ modal: "Schicht ablehnen?", anker: { "lohn.zeile": [{ text: "M03" }] } }));
    expect(ursacheBenennen(await befund(p, "lohn.zeile"))).toMatchObject({ ursache: "schicht", grund: expect.stringMatching(/fenêtre.*Schicht ablehnen/) });
  });

  it("⑤ l'objet : ancre absente, présente mais invisible, ou sans le texte attendu", async () => {
    let p = await seiteMit(neueSzene({ anker: {} }));
    expect(ursacheBenennen(await befund(p, "lohn.zeile"))).toMatchObject({ ursache: "objekt", grund: expect.stringMatching(/ancre absente/) });
    p = await seiteMit(neueSzene({ anker: { "lohn.zeile": [{ text: "M03", sichtbar: false }] } }));
    expect(ursacheBenennen(await befund(p, "lohn.zeile")).grund).toMatch(/invisible/);
    p = await seiteMit(neueSzene({ anker: { "lohn.zeile": [{ text: "M03 Emre Kaya" }] } }));
    expect(ursacheBenennen(await befund(p, "lohn.zeile", "M07")).grund).toMatch(/M07/);
    expect(ursacheBenennen(await befund(p, "lohn.zeile", "m03")).ursache).toBe("wert");
  });

  it("⑥ le refus affiché : toast err/warn ou ancre -refus, jamais un toast ok", async () => {
    const p = await seiteMit(neueSzene({ toastsJetzt: [{ typ: "ok", text: "Gespeichert" }] }));
    expect(await p.evaluate(refusInDerSeite)).toBe(null);
    const q = await seiteMit(neueSzene({ toastsJetzt: [{ typ: "err", text: "Keine Berechtigung" }], refusAnker: { anker: "k2-gemeldet-refus", text: "Dokument abgelaufen" } }));
    expect(await q.evaluate(refusInDerSeite)).toBe("Keine Berechtigung · Dokument abgelaufen");
  });
});
