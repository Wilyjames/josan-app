// ============================================================
//  23.11.2026 · M3 n°606 (D3-04) — unterkunft:d3_04_1123. `unterkunftRepository.tagSetzen` avec un
//  `unterkunftId` qui ne désigne AUCUNE maison : la porte retirait l'homme de partout (« vers rien »),
//  écrivait « tag_gesetzt » au journal et rendait `[]` en silence. Sous AN : refus nommé
//  « Unterkunft nicht gefunden. », rien d'écrit, aucun journal, aucune cloche. AUS : la porte
//  d'aujourd'hui (témoin). Avec le VRAI id : inchangé. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const schalter = { an: {} };
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => schalter.an[d] === true }));

const S = await import("../../lib/storage.js");
S.setDemo(true);
const { setVerlaufAkteur, verlaufListe } = await import("../../lib/verlauf.js");
const { unterkunftRepository } = await import("../../modules/unterkunft/repository.js");

const KEY = "unterkunft:d3_04_1123";
const haus = (name = "Erfunden Haus") => unterkunftRepository.anlegen({ name, adresse: "Erfundene Straße 1", plaetze: 4, kostenMonat: 1200, betten: ["B1", "B2", "B3", "B4"] }, "Erfunden");
const tag = (unterkunftId) => unterkunftRepository.tagSetzen({ maId: null, name: "Erfunden Gast", datum: "2027-01-14", unterkunftId }, "Einsatzleitung");
const gesetzt = async () => ((await verlaufListe("unterkunft")) || []).filter((l) => l.aktion === "tag_gesetzt");

beforeEach(() => {
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  schalter.an = {}; setVerlaufAkteur({ name: "Erfunden Leitung", rolle: "einsatzleiter" });
});

describe("AN — maison introuvable", () => {
  it("refus nommé, la liste des maisons intacte, aucun « tag_gesetzt »", async () => {
    schalter.an = { [KEY]: true };
    const u = await haus();
    await unterkunftRepository.belegen?.({ unterkunftId: u.id, name: "Erfunden Gast", von: "2027-01-10", bis: "2027-01-20" }, "Einsatzleitung").catch(() => {});
    const vorher = JSON.stringify(await unterkunftRepository.liste());
    await expect(tag("schluessel-ohne-haus")).rejects.toThrow("Unterkunft nicht gefunden.");   // ROUGE sur bc5ec4aa54 : résout []
    expect(JSON.stringify(await unterkunftRepository.liste())).toBe(vorher);
    expect(await gesetzt()).toEqual([]);
  });
  it("avec le VRAI id : la porte pose le jour, comme aujourd'hui", async () => {
    schalter.an = { [KEY]: true };
    const u = await haus();
    expect(await tag(u.id)).toEqual([{ aktion: "tag_gesetzt", haus: u.name }]);
  });
});

describe("AUS — témoin : la porte d'aujourd'hui", () => {
  it("maison introuvable : pas de refus", async () => {
    await haus();
    await expect(tag("schluessel-ohne-haus")).resolves.toBeDefined();
  });
});
