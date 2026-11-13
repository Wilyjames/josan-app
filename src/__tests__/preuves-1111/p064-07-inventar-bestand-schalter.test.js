// P064-07 / P064-08 — CORRECTION derrière l'interrupteur `material:bestand_streng` (AUS par défaut ; fiche
// docs/schalter/material-bestand-streng.md). Ce banc rejoue MOT POUR MOT les assertions de
// p064-07-inventar-bestand.rouge.test.js (M2, m2/v13-1111 @37d290180e), interrupteur EIN, et ajoute la
// position AUS (rien ne change tant que A n'a pas basculé). Le .rouge reste rouge jusqu'à la bascule.
// ROUGE VOULU : la fiche d'un article (Lager & Bestand › ✎) accepte un Gesamtbestand de 5,5 Absperrgitter (unité Stk),
// un Gesamtbestand PLUS PETIT que ce qui est dehors (2 pour 4 sur les chantiers), et un champ vidé qui efface le
// Bestand à 0 — à verdir par la correction dans src/modules/material/repository.js (inventarSpeichern, l. 776 et
// l. 783 `bestand: zahl(artikel.bestand) ?? 0`) et src/modules/material/logic.js (inventarArtikelFehler, l. 702-710).
// ============================================================
//  PARCOURS 064 (11.11.2026) · P064-07 / P064-08 — LE STOCK QUI MENT.
//  Mesuré à l'écran (Geschäftsführung, vrai build) : Absperrgitter, 50 Stk,
//  4 dehors. « ✎ » → Gesamtbestand 5.5 → « ✓ Artikel gespeichert », magasin
//  bestand 5.5 ; puis 2 → enregistré (Gesamt 2, Draußen 4) ; puis champ vide →
//  « ✓ Artikel gespeichert », Gesamt 0, Draußen 4, Lagerwert recalculé sur 0.
//  Le Lager achète sur ce chiffre (repository.js l. 793-796).
//  Le juge est la porte du repository (magasin DÉMO, sans réseau). Noms fictifs.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
const schalter = vi.hoisted(() => ({ an: true }));
vi.mock("../../data/backendFlag.js", async (orig) => { const m = await orig(); return { ...m, schalterAn: (k) => (k === "material:bestand_streng" ? schalter.an : m.schalterAn(k)) }; });
import { MEM, setDemo, setGlobalDemo, sGet, sSet } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { materialRepository } from "../../modules/material/repository.js";
import { _resetDemo } from "../../modules/notifications/repository.js";

const MA = "Erfunden Person";
const gitter = { id: "art-gitter", name: "Absperrgitter", kategorie: "absperrung", einheit: "Stk", bestand: 50, mindest: 1, preis: 10, standort: "Regal" };
const kabel = { id: "art-kabel", name: "Erdungskabel", kategorie: "werkzeug", einheit: "m", bestand: 100, mindest: 1, preis: 2, standort: "Regal" };
const welt = () => ({
  inventar: [gitter, kabel],
  bewegungen: [{ id: "a1", typ: "ausgabe", artikelId: "art-gitter", name: "Absperrgitter", menge: 4, einheit: "Stk", baustelle: "BS Nord",
    empfaenger: MA, empfaengerId: "ma-x", wer: "Lager", ts: "2026-11-09T07:00:00.000Z" }],
  rueckgaben: [], verbrauch: [], audit: [],
});
const speichern = (artikel, bestand) => materialRepository.inventarSpeichern({ ...artikel, bestand, rolle: "chefin", schreibRechte: null });
const bestandNach = async (artikel, bestand) => {
  let refus = null;
  try { await speichern(artikel, bestand); } catch (e) { refus = e.message; }
  const a = ((await sGet("state:material", null)) || {}).inventar.find((x) => x.id === artikel.id);
  return { refus: !!refus, bestand: a.bestand };
};

beforeEach(async () => {
  schalter.an = true;
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false); _resetDemo();
  setVerlaufAkteur({ name: "Erfunden Chefin", rolle: "Geschäftsführung", drole: "chefin" });
  await sSet("state:material", welt());
});

describe("P064-07 · un article compté à la pièce a un Bestand entier", () => {
  it("Absperrgitter (Stk) : « 5,5 » est refusé, le Bestand reste 50", async () => {
    expect(await bestandNach(gitter, "5,5")).toEqual({ refus: true, bestand: 50 });
  });
  it("témoin : 12,5 m d'Erdungskabel passent (une longueur garde ses décimales)", async () => {
    expect(await bestandNach(kabel, "12,5")).toEqual({ refus: false, bestand: 12.5 });
  });
});

describe("P064-08 · le Gesamtbestand ne descend pas sous ce qui est dehors, et un champ vide n'efface rien", () => {
  it("4 Absperrgitter dehors : Gesamtbestand 2 est refusé", async () => {
    expect(await bestandNach(gitter, "2")).toEqual({ refus: true, bestand: 50 });
  });
  it("champ Gesamtbestand vidé : refusé (« Gesamtbestand ist Pflicht »), le Bestand reste 50", async () => {
    expect(await bestandNach(gitter, "")).toEqual({ refus: true, bestand: 50 });
  });
  it("témoin : Gesamtbestand 4 (= dehors) et 60 passent", async () => {
    expect(await bestandNach(gitter, "4")).toEqual({ refus: false, bestand: 4 });
    expect(await bestandNach(gitter, "60")).toEqual({ refus: false, bestand: 60 });
  });
});

describe("interrupteur material:bestand_streng AUS : la porte écrit comme avant (aucun refus neuf)", () => {
  it("AUS : 5,5 Stk, 2 sous les 4 dehors, et le champ vide passent comme avant", async () => {
    schalter.an = false;
    expect(await bestandNach(gitter, "5,5")).toEqual({ refus: false, bestand: 5.5 });
    expect(await bestandNach(gitter, "2")).toEqual({ refus: false, bestand: 2 });
    expect(await bestandNach(gitter, "")).toEqual({ refus: false, bestand: 0 });
  });
  it("EIN : la porte discrète de la table (inventarFeld) juge comme le formulaire", async () => {
    let refus = null;
    try { await materialRepository.inventarFeld("art-gitter", "bestand", "3"); } catch (e) { refus = e.message; }
    expect(refus).toMatch(/kleiner als draußen \(4\)/);
    refus = null;
    try { await materialRepository.inventarFeld("art-gitter", "bestand", "7,5"); } catch (e) { refus = e.message; }
    expect(refus).toBe("Stückzahl muss eine ganze Zahl sein");
  });
});
