// ============================================================
//  audit2 restes R4 (10.11.2026) · métier V2 — LA COLONNE « Anbieter » DES
//  SCHULUNGEN LISAIT UN CHAMP QUE LE MAGASIN N'A PAS.
//
//  `schulungSpeichern` n'écrit aucun `anbieter` : la colonne sortait vide
//  pour toute Schulung, au Personalbuch comme dans la table « Schulungen »
//  de la Dokumentation Verwaltung. Le magasin porte `ort` (le lieu, 23.10) :
//  la colonne devient « Ort ».
//  La table de la Dokumentation lisait aussi `bezahlt` en oui/non (« offen »
//  se lisait « ja ») et `gueltigBis` (le magasin écrit `ablaufAm`) — les deux
//  lectures que l'audit D1 avait déjà redressées au Personalbuch.
//  Écrit par la VRAIE porte. Données inventées et anonymes.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { verwaltungRepository } from "../../verwaltung/repository.js";
import { personalbuch } from "../buecher/verwaltung.js";
import { faktenFuer } from "../repository.js";
import { tabelleAus } from "../logic.js";

const LEUTE = [{ id: "m1", name: "Mia Muster" }];
const NOV = { art: "monat", von: "2026-11-01", bis: "2026-11-30" };
const zelle = (t, spalte, zeile = 0) => t.zeilen[zeile][t.kopf.indexOf(spalte)];

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); });

describe("R4 — Schulungen : « Ort », pas « Anbieter »", () => {
  const schreiben = () => verwaltungRepository.schulungSpeichern({ mitarbeiterId: "m1", thema: "Auffrischung", von: "2026-11-12", bis: "2026-11-13", kosten: 240, ablaufAm: "2028-11-12", ort: "Schulungsraum Musterstadt" });

  it("① le magasin écrit `ort` et aucun `anbieter`", async () => {
    await schreiben();
    const [s] = (await verwaltungRepository.uebersicht()).schulungen;
    expect(s.ort).toBe("Schulungsraum Musterstadt");
    expect("anbieter" in s).toBe(false);
  });

  it("② Personalbuch : la colonne « Ort » porte le lieu ; plus de colonne « Anbieter », plus de colonne annoncée vide", async () => {
    await schreiben();
    const welt = { verwaltung: await verwaltungRepository.uebersicht(), antraege: [], sonstige: [], verf: {}, mitarbeiter: LEUTE };
    const { buch } = personalbuch(welt, { spanne: NOV, jetzt: new Date("2026-11-20T10:00:00") });
    const t = buch.objekte.find((o) => o.titel === "Mia Muster").bloecke.find((b) => b.titel === "Schulungen");
    expect(t.kopf).toEqual(["Datum", "Thema", "Ort", "Gültig bis", "Kosten", "Bezahlt"]);
    expect(zelle(t, "Ort")).toBe("Schulungsraum Musterstadt");
    expect(buch.warnungen.filter((w) => /^Schulungen:/.test(w))).toEqual([]);
  });

  it("③ Dokumentation Verwaltung : « Ort » rempli, « Bezahlt » nein pour une Schulung offen, « Gültig bis » = ablaufAm", async () => {
    await schreiben();
    const a = (await faktenFuer("verwaltung", NOV)).find((x) => x.titel === "Schulungen");
    expect(a.spalten.map((s) => s[0])).toEqual(["Datum", "Thema", "Mitarbeiter", "Ort", "Kosten", "Bezahlt", "Gültig bis"]);
    const t = tabelleAus({ titel: a.titel, spalten: a.spalten, objekte: a.objekte }).block;
    expect(zelle(t, "Ort")).toBe("Schulungsraum Musterstadt");
    expect(zelle(t, "Bezahlt"), "« offen » n'est pas « ja »").toBe("nein");
    expect(zelle(t, "Gültig bis")).toBe("12.11.2028");
    expect(zelle(t, "Kosten")).toMatch(/240/);
  });

  it("④ une Schulung réglée se lit « ja » ; sans lieu, la cellule est « — »", async () => {
    await verwaltungRepository.schulungSpeichern({ mitarbeiterId: "m1", thema: "Ersthelfer", von: "2026-11-03", bis: "2026-11-03", kosten: 90, bezahlt: "bezahlt" });
    const a = (await faktenFuer("verwaltung", NOV)).find((x) => x.titel === "Schulungen");
    const t = tabelleAus({ titel: a.titel, spalten: a.spalten, objekte: a.objekte }).block;
    expect(zelle(t, "Bezahlt")).toBe("ja");
    expect(zelle(t, "Ort")).toBe("—");
  });
});
