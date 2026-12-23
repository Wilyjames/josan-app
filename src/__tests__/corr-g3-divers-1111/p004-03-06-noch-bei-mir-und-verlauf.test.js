// CORR-G3 · PARCOURS 004 (parts material) — P004-06 : « Noch bei mir » a UNE règle (material/logic.js), celle du nouvel écran :
// une remise déposée, pas encore confirmée, n'est pas « bei mir » (4 Positionen · 11 Teile → 3 · 9). P004-03 : une Übergabe
// refusée ne se lit plus « mitgenommen » + « zurückgebracht ». Le refus est joué par la VRAIE porte du repository (démo).
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sGet, sSet } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { materialRepository } from "../../modules/material/repository.js";
import { _resetDemo } from "../../modules/notifications/repository.js";
import { meinMaterial, meinMaterialOhneUnterwegs, meinVerlauf, istAblehnungsGegenbuchung, maVerlaufWort } from "../../modules/material/logic.js";

const MA = "Erfunden Person", MA_ID = "ma-x";
const art = (id, name) => ({ id, name, kategorie: "werkzeug", einheit: "Stk", bestand: 50, mindest: 1, preis: 10 });
const aus = (id, artikelId, menge, baustelle, mehr = {}) => ({ id, typ: "ausgabe", artikelId, menge, einheit: "Stk", baustelle, empfaenger: MA, empfaengerId: MA_ID, wer: "Lager", ts: "2026-11-09T07:00:00.000Z", ...mehr });
const welt = () => ({
  inventar: [art("art-lampe", "Handlampe LED"), art("art-horn", "Signalhorn"), art("art-gitter", "Absperrgitter"), art("art-funk", "Funkgerät")],
  bewegungen: [aus("bw-1", "art-lampe", 2, "Baustelle Nord"), aus("bw-2", "art-gitter", 6, "Baustelle Nord"), aus("bw-3", "art-horn", 1, "Baustelle Süd"),
    aus("bw-4", "art-funk", 2, "Baustelle Nord", { uebergabeArt: "depot", depotOrt: "Container 3", ts: "2026-11-10T07:00:00.000Z" })],
  rueckgaben: [], verbrauch: [], audit: [],
});
const zahl = (l) => [l.length, l.reduce((s, m) => s + m.menge, 0)];
const lies = async () => (await sGet("state:material", null)) || {};

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false); _resetDemo(); setVerlaufAkteur({ name: MA, rolle: "Mitarbeiter" });
  await sSet("state:material", welt());
});

describe("P004-06 · « Noch bei mir » : eine Regel", () => {
  it("die abgelegte, unbeantwortete Übergabe zählt nicht : 3 Positionen · 9 Teile (roh : 4 · 11)", () => {
    const w = welt();
    expect(zahl(meinMaterial(w.inventar, w.bewegungen, MA))).toEqual([4, 11]);
    expect(zahl(meinMaterialOhneUnterwegs(w.inventar, w.bewegungen, MA, MA_ID))).toEqual([3, 9]);
  });
  it("ohne offene Übergabe : dieselben Positionen wie roh (nichts verschwindet) ; die Übergabe eines anderen zieht mir nichts ab", () => {
    const w = welt(); const ohne = w.bewegungen.filter((b) => b.id !== "bw-4");
    expect(meinMaterialOhneUnterwegs(w.inventar, ohne, MA, MA_ID)).toEqual(meinMaterial(w.inventar, ohne, MA));
    const fremd = [...ohne, { ...w.bewegungen[3], id: "bw-9", artikelId: "art-lampe", empfaenger: "Andere Person", empfaengerId: "ma-y" }];
    expect(meinMaterialOhneUnterwegs(w.inventar, fremd, MA, MA_ID).find((m) => m.artikelId === "art-lampe").menge).toBe(2);
  });
  it("angenommen : sie ist « bei mir » (4 · 11), auf beiden Rechnungen gleich", async () => {
    await materialRepository.uebergabeBestaetigen("bw-4", MA, { annahme: "voll" });
    const S = await lies();
    expect(zahl(meinMaterialOhneUnterwegs(S.inventar, S.bewegungen, MA, MA_ID))).toEqual([4, 11]);
  });
});

describe("P004-03 · eine abgelehnte Übergabe im Verlauf", () => {
  it("eine Zeile « Übergabe abgelehnt » — kein « mitgenommen », kein « zurückgebracht »", async () => {
    await materialRepository.uebergabeBestaetigen("bw-4", MA, { annahme: "abgelehnt", notiz: "Falsches Gerät" });
    const S = await lies();
    const funk = meinVerlauf(S.bewegungen, S.rueckgaben, { maId: MA_ID, maName: MA }).filter((x) => x.artikelId === "art-funk");
    expect(funk.some(istAblehnungsGegenbuchung), "la porte écrit bien une contre-écriture (sinon ce banc ne juge rien)").toBe(true);
    expect(funk.filter((x) => !istAblehnungsGegenbuchung(x)).map(maVerlaufWort)).toEqual(["Übergabe abgelehnt"]);
  });
  it("Teilannahme : der nicht angenommene Teil heißt « nicht angenommen », der Rest « mitgenommen »", async () => {
    await materialRepository.uebergabeBestaetigen("bw-4", MA, { annahme: "teilweise", mengeErhalten: 1, notiz: "Eines fehlt" });
    const S = await lies();
    const funk = meinVerlauf(S.bewegungen, S.rueckgaben, { maId: MA_ID, maName: MA }).filter((x) => x.artikelId === "art-funk" && !istAblehnungsGegenbuchung(x));
    expect(funk.map(maVerlaufWort).sort()).toEqual(["mitgenommen", "nicht angenommen"]);
  });
  it("A4 23.12 : Verlust und Schaden heißen so, nie « mitgenommen »", () => {
    expect([{ typ: "verlust" }, { typ: "schaden" }].map(maVerlaufWort)).toEqual(["als Verlust gebucht", "als Schaden gebucht"]);
  });
  it("die alten Wörter bleiben : Storno, Fehlschlag, echte Rückgabe, echte Mitnahme", () => {
    expect([{ typ: "rueckgabe", quelle: "storno" }, { typ: "rueckgabe", quelle: "fehlschlag" }, { typ: "rueckgabe" }, { typ: "ausgabe" }].map(maVerlaufWort))
      .toEqual(["Ausgabe storniert", "Ausgabe fehlgeschlagen", "zurückgebracht", "mitgenommen"]);
  });
});
