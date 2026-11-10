// ============================================================
//  audit2 métier (10.11.2026) · D1 + D2 — LE PERSONALBUCH LIT CE QUE LA
//  VERWALTUNG ÉCRIT.
//
//  Mesuré avec les VRAIES portes (`verwaltungRepository`) : le livre lisait
//  `maName` / `maId`, `ablauf` / `gueltigBis`, `typ`, `titel`, `artikel` —
//  des champs que le magasin n'écrit pas (`mitarbeiterId`, `ablaufAm`,
//  `typId`, `bezeichnung`, `artikelName`). Une pièce périmée depuis cinq
//  jours donnait « Dokumente 0 · Abgelaufen 0 », la Schulung n'entrait pas,
//  et les colonnes « Bezeichnung » / « Artikel » sortaient vides.
//  D2 : une ligne d'absence porte `antragId` — tout Krank sans AU se lisait
//  « AU vorhanden » dans le tableau, pendant que la même page disait
//  « AU fehlt » ; un Krank n'avait pas de jours (« Kranktage 0 »).
//  Données inventées et anonymes.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { verwaltungRepository } from "../../verwaltung/repository.js";
import { personalbuch } from "../buecher/verwaltung.js";

const LEUTE = [{ id: "m1", name: "Mia Muster" }, { id: "m2", name: "Ben Beispiel" }];
const NOV = { art: "monat", von: "2026-11-01", bis: "2026-11-30" };
const JETZT = new Date("2026-11-10T10:00:00");
const kz = (buch) => Object.fromEntries(buch.kennzahlen.map((k) => [k.label, k.wert]));
const tab = (buch, name, titel) => (buch.objekte.find((o) => o.titel === name).bloecke.find((b) => b.titel === titel));
const zelle = (t, spalte, zeile = 0) => t.zeilen[zeile][t.kopf.indexOf(spalte)];

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); });

describe("audit2 D1 — le Personalbuch sur les champs du magasin (écrits par les vraies portes)", () => {
  it("① une pièce périmée, sa Schulung, un coût et une commande PSA se lisent", async () => {
    const typ = await verwaltungRepository.dokumentTypSpeichern({ name: "Erste-Hilfe-Schein", kategorie: "sonstiges", pflicht: true, warnungTage: [30, 7] });
    await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "m1", typId: typ.id, ausgestelltAm: "2024-11-01", ablaufAm: "2026-11-05" });
    await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "m2", typId: typ.id, ausgestelltAm: "2026-01-10", ablaufAm: "2028-01-10" });
    await verwaltungRepository.schulungSpeichern({ mitarbeiterId: "m1", thema: "Auffrischung", von: "2026-11-12", bis: "2026-11-13", kosten: 240, ablaufAm: "2028-11-12" });
    await verwaltungRepository.kostenSpeichern({ kategorie: "verpflegung", bezeichnung: "Wasser Baustelle", betrag: 35.5, datum: "2026-11-09", baustelle: "BS-1" });
    await verwaltungRepository.psaBestellungSpeichern({ artikelName: "Warnweste", menge: 3, lieferant: "Muster GmbH", betrag: 45, datum: "2026-11-08" });
    const welt = { verwaltung: await verwaltungRepository.uebersicht(), antraege: [], sonstige: [], verf: {}, mitarbeiter: LEUTE };
    const { buch } = personalbuch(welt, { spanne: NOV, jetzt: JETZT });

    const k = kz(buch);
    expect(k["Dokumente abgelaufen"], "la pièce de Mia est périmée depuis le 05.11").toBe(1);
    // Ben a une pièce valable : le Pflicht-Typ ne lui manque pas ; Mia n'a que la périmée.
    expect(k["Pflichtdokumente fehlend"]).toBe(1);
    expect(buch.auffaelligkeiten.map((a) => `${a.regel}|${a.objekt}`)).toEqual(expect.arrayContaining([
      "Dokument abgelaufen|Mia Muster · Erste-Hilfe-Schein", "Pflichtdokument fehlt|Mia Muster · Erste-Hilfe-Schein"]));
    expect(buch.auffaelligkeiten.some((a) => /Ben Beispiel/.test(a.objekt)), "aucune alerte pour qui est en règle").toBe(false);

    const dok = tab(buch, "Mia Muster", "Dokumente und Scheine");
    expect(zelle(dok, "Art")).toBe("Erste-Hilfe-Schein");
    expect(zelle(dok, "Gültig bis")).toBe("05.11.2026");
    expect(zelle(dok, "Lage")).toBe("abgelaufen seit 5 Tagen");

    const sch = tab(buch, "Mia Muster", "Schulungen");
    expect(zelle(sch, "Thema")).toBe("Auffrischung");
    expect(zelle(sch, "Gültig bis")).toBe("12.11.2028");
    expect(zelle(sch, "Bezahlt"), "« offen » n'est pas « ja »").toBe("nein");

    const kosten = buch.objekte.find((o) => o.art === "kosten").bloecke[0];
    expect(zelle(kosten, "Bezeichnung")).toBe("Wasser Baustelle");
    const psa = buch.objekte.find((o) => o.art === "psa").bloecke[0];
    expect(zelle(psa, "Artikel")).toBe("Warnweste");
  });

  it("② l'ancienne écriture (maName, ablauf, typ, titel, artikel) se lit toujours", () => {
    const welt = { verwaltung: {
      maDokumente: [{ id: "d1", typ: "Sipo-Schein", maName: "Mia Muster", ablauf: "2026-11-20", ts: "2026-11-02T08:00:00.000Z" }],
      kostenPositionen: [{ id: "k1", titel: "Alt", betrag: 10, datum: "2026-11-03" }],
      psaBestellungen: [{ id: "p1", artikel: "Helm", menge: 1, betrag: 20, datum: "2026-11-03" }] },
    antraege: [], sonstige: [], verf: {}, mitarbeiter: LEUTE };
    const { buch } = personalbuch(welt, { spanne: NOV, jetzt: JETZT });
    expect(kz(buch)["Dokumente fällig"]).toBe(1);
    expect(zelle(tab(buch, "Mia Muster", "Dokumente und Scheine"), "Art")).toBe("Sipo-Schein");
    expect(zelle(buch.objekte.find((o) => o.art === "kosten").bloecke[0], "Bezeichnung")).toBe("Alt");
    expect(zelle(buch.objekte.find((o) => o.art === "psa").bloecke[0], "Artikel")).toBe("Helm");
  });
});

describe("audit2 D2 — Krank au Personalbuch : AU, jours, étape de relance", () => {
  const antraege = [
    { id: "k1", typ: "krank", status: "genehmigt", name: "Mia Muster", maId: "m1", von: "2026-11-02", bis: "2026-11-04" },
    { id: "k2", typ: "krank", status: "genehmigt", name: "Ben Beispiel", maId: "m2", von: "2026-11-05", bis: "2026-11-09", fileId: "au-datei-1" },
  ];
  const welt = { verwaltung: {}, antraege, sonstige: [], verf: {}, mitarbeiter: LEUTE };

  it("③ le tableau dit « AU fehlt » pour le Krank sans AU, « AU vorhanden » pour l'autre — comme l'Auffälligkeit de la même page", () => {
    const { buch } = personalbuch(welt, { spanne: NOV, jetzt: JETZT });
    const mia = tab(buch, "Mia Muster", "Abwesenheiten"), ben = tab(buch, "Ben Beispiel", "Abwesenheiten");
    expect(zelle(mia, "AU")).toBe("AU fehlt (Mahnstufe ab 7 Tagen)");
    expect(zelle(ben, "AU")).toBe("AU vorhanden");
    const auff = buch.auffaelligkeiten.filter((a) => a.regel === "AU fehlt");
    expect(auff.map((a) => a.objekt)).toEqual(["Mia Muster · ab 02.11.2026"]);
    expect(auff[0].text).toBe("Krank seit 8 Tagen ohne Arbeitsunfähigkeitsbescheinigung (Mahnstufe ab 7 Tagen).");
    expect(JSON.stringify(buch), "plus de parenthèse vide").not.toContain("Mahnstufe )");
  });

  it("④ un Krank porte ses jours (lu–ve) : 02.–04.11 = 3, 05.–09.11 = 3 ; « Kranktage » = 6", () => {
    const { buch } = personalbuch(welt, { spanne: NOV, jetzt: JETZT });
    expect(zelle(tab(buch, "Mia Muster", "Abwesenheiten"), "Tage")).toBe("3");
    expect(zelle(tab(buch, "Ben Beispiel", "Abwesenheiten"), "Tage")).toBe("3");   // Do, Fr, Mo
    expect(kz(buch)["Kranktage"]).toBe(6);
    expect(buch.warnungen.filter((w) => /Abwesenheiten/.test(w)), "plus de colonne vide annoncée").toEqual([]);
  });
});
