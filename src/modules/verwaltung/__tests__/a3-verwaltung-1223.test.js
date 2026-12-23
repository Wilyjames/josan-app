// A3-PERSONAL · 23.12.2026 — les défauts de la Verwaltung trouvés à l'écran et dans le code (inventaire/A3-PERSONAL.md).
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { notificationsRepository } from "../../notifications/repository.js";
import { verwaltungRepository, VERWALTUNG_KEY } from "../repository.js";
import * as logic from "../logic.js";
import { luSchalterSetzen, LU_SCHALTER } from "../../abwesenheit/luSchalter.js";
import { ablaufVorschau } from "../../../lib/vorschauAblauf.js";
import { emptyBlock } from "../../../lib/woche.js";
import { leereZeile } from "../../einsatzsteuerung/logic.js";
import { nachweisSicht } from "../../../lib/befaehigungen.js";

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); });
const lies = () => JSON.parse(JSON.stringify(MEM[VERWALTUNG_KEY]));

describe("Urlaubskonto : das Kontojahr im Formular wechseln", () => {
  it("die getippten Zahlen gelten für das neue Jahr — Übertrag 4 bleibt 4, Genommen 2 bleibt 2", async () => {
    luSchalterSetzen(LU_SCHALTER.JAHRESWECHSEL, "an");
    try {
      await verwaltungRepository.urlaubSpeichern("m1", { anspruch: 24, genommen: 20, uebertrag: 0, jahr: 2026 }, "V");
      await verwaltungRepository.urlaubSpeichern("m1", { anspruch: 24, genommen: 2, uebertrag: 4, jahr: 2027, standard: 24,
        basis: { anspruch: 24, genommen: 20, uebertrag: 0 } }, "V");
      const k = lies().urlaubKonto.m1;
      expect([k.jahr, k.genommen, k.uebertrag]).toEqual([2027, 2, 4]);
    } finally { luSchalterSetzen(LU_SCHALTER.JAHRESWECHSEL, null); }
  });
  it("ein nicht angefasstes Feld nimmt weiter den frischen Wert", async () => {
    luSchalterSetzen(LU_SCHALTER.JAHRESWECHSEL, "an");
    try {
      await verwaltungRepository.urlaubSpeichern("m1", { anspruch: 24, genommen: 20, uebertrag: 0, jahr: 2026 }, "V");
      await verwaltungRepository.urlaubSpeichern("m1", { anspruch: 24, genommen: 20, uebertrag: 0, jahr: 2027, standard: 24,
        basis: { anspruch: 24, genommen: 20, uebertrag: 0 } }, "V");
      const k = lies().urlaubKonto.m1;
      expect([k.jahr, k.genommen, k.uebertrag]).toEqual([2027, 0, 4]);
    } finally { luSchalterSetzen(LU_SCHALTER.JAHRESWECHSEL, null); }
  });
});

describe("PSA : Lieferung zurücknehmen und noch einmal liefern", () => {
  it("10 geliefert, 8 ausgegeben : der Bestand ist danach wieder 2, nicht 10", async () => {
    MEM[VERWALTUNG_KEY] = { psaArtikel: [{ id: "a", name: "Weste", bestand: 2, mindest: 0 }], kostenPositionen: [],
      psaBestellungen: [{ id: "b", artikelId: "a", artikelName: "Weste", menge: 10, betrag: 1, datum: "2099-01-05", status: "geliefert", kostenId: null }] };
    await verwaltungRepository.psaLieferungStornieren({ id: "b", grund: "falsch", akteur: "V", drole: "verwaltung" });
    expect(lies().psaArtikel[0].bestand).toBe(0);
    await verwaltungRepository.psaBestellungLiefern("b");
    expect(lies().psaArtikel[0].bestand).toBe(2);
  });
});

describe("Glocke « Dokument abgelaufen »", () => {
  const lauf = async (typ) => {
    MEM[VERWALTUNG_KEY] = { dokumentTypen: [{ id: "t", name: "Papier", kategorie: "schein", warnungTage: [30], ...typ }],
      maFunktionen: { m1: ["100 SI"] }, maDokumente: [{ id: "d-" + JSON.stringify(typ).length, mitarbeiterId: "m1", typId: "t", ablaufAm: "2026-12-10", deletedAt: null }] };
    const texte = []; const alt = [notificationsRepository.sende, notificationsRepository.sendeAlle];
    notificationsRepository.sende = notificationsRepository.sendeAlle = async (x) => { texte.push(...[].concat(x).map((g) => g.text)); return x; };
    try { await verwaltungRepository.dokumentAblaufMelden({ mitarbeiter: [{ id: "m1", name: "Alba" }], now: new Date("2026-12-23T10:00:00") }); }
    finally { [notificationsRepository.sende, notificationsRepository.sendeAlle] = alt; }
    return texte;
  };
  it("ein Papier, das nichts sperrt, sagt nicht « nicht mehr planbar »", async () => {
    const t = await lauf({ voraussetzungFuerFunktionen: [] });
    expect(t.length).toBeGreaterThan(0);
    expect(t.join("\n")).not.toMatch(/nicht mehr planbar/);
  });
  it("ein Papier, das seine Funktion sperrt, sagt es weiter", async () => {
    const t = await lauf({ voraussetzungFuerFunktionen: ["100 SI"] });
    expect(t.join("\n")).toMatch(/nicht mehr planbar/);
  });
});

it("halbe Urlaubstage : das Register zählt 0,5 wie « Genommen »", () => {
  const konto = { jahr: 2026, gebuchteAntraege: { a: { tage: 0.5, halb: true, tageListe: ["2026-12-01"], von: "2026-12-01", bis: "2026-12-01" },
    b: { tage: 1, tageListe: ["2026-12-02"], von: "2026-12-02", bis: "2026-12-02" } } };
  expect(logic.gebuchteTageImJahr(konto, 2026)).toBe(1.5);
});

describe("Vorschau : ein Papier ist EIN Dossier", () => {
  const SD = { mitarbeiter: [{ id: "m1", name: "Alba Test" }] };
  const woche = () => { const b = emptyBlock(); b.titles[0] = "Musterstadt"; b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00", sid: "s1" };
    const z = leereZeile(); b.pers = [z]; z.perDay[0] = { ...z.perDay[0], gemeldet: "Alba Test", maId: "m1", funktion: "100 SI" };
    return { tag: "28.12-03.01.27", monday: "2026-12-27T23:00:00.000Z", blocks: [b] }; };
  const typen = [{ id: "t", name: "SiPo-Schein", kategorie: "schein", voraussetzungFuerFunktionen: ["100 SI"], ausNachweis: true }];
  const doks = [{ id: "d1", mitarbeiterId: "m1", typId: "t", ablaufAm: "2026-12-24", deletedAt: null, pruefung: { status: "geprueft" }, quelle: { art: "qualis", id: "q1" } }];
  const lauf = (qualis) => ablaufVorschau({ weeks: [woche()], sd: SD, maDokumente: doks, dokumentTypen: typen, qualis, jetzt: "2026-12-23T10:00:00" }).dossiers;
  it("übernommen aus dem alten Register : einmal, nicht zweimal", () => {
    const q = nachweisSicht([{ id: "q1", maId: "m1", name: "SiPo-Schein", ablauf: "2026-12-24" }], { maDokumente: doks, dokumentTypen: typen });
    expect(lauf(q)).toHaveLength(1);
  });
  it("noch im alten Register, gleicher Name und gleiches Datum : einmal", () => {
    expect(lauf([{ id: "qx", maId: "m1", name: "SiPo-Schein", ablauf: "2026-12-24" }])).toHaveLength(1);
  });
});
