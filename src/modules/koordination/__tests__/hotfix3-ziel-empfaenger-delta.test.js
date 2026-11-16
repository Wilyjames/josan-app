// ============================================================
//  30.10.2026 · HOTFIX Nr. 3 (#43) — DELTA NACH DEM K4-PRÜFER (ROT, 6523855548).
//   P1 · Ein Ziel an eine Adresse (`dispo`, `ma:*`, `ma:<id>`) wird gelöscht :
//        seine Glocke geht mit (vorher blieb sie stehen — ein toter Klick).
//        Und die Bewertung (`zielStatus`) läutet auch bei diesen Adressen.
//   P2 · Ein Dispo-Ziel außerhalb der laufenden Periode bleibt in « Meine
//        Ziele » sichtbar (wie ein Abteilungsziel, R3.3).
//   P3 · Ein Absender aus KOORD_ROLLEN (teamleiter) sendet « Alle
//        Abteilungen » und erhält es selbst nicht.
//   P4 · Hinweis im Formular bei einem gemeinsamen Ziel.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { koordinationRepository } from "../repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import { KOORD_ROLLEN } from "../logic.js";
import { MeineZieleTafel } from "../components/MeineZiele.jsx";

const TAG = "2026-10-30";
const ANKER = "2026-10-30T09:00:00.000Z";
const als = (drole) => setVerlaufAkteur({ name: "Test " + drole, rolle: drole, drole });
const ziele = async () => (await koordinationRepository.uebersicht()).ziele || [];
const vonZiel = (liste, id) => liste.filter((n) => String(n.id).startsWith(`ziel:${id}:`));
const glockeMa = async (maId, zielId) => vonZiel(await notificationsRepository.list({ art: "ma", id: maId }), zielId);
const glockeDispo = async (drole, zielId) => vonZiel(await notificationsRepository.list({ art: "dispo", drole }), zielId);
let nr = 0;
const senden = (empfaenger, extra = {}) => koordinationRepository.zielSpeichern({
  periode: "woche", datum: TAG, titel: "Gruppenziel Delta", gesetztVon: "chefin",
  rolle: null, empfaenger, clientRequestId: "r-delta-" + (++nr), ...extra });

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  als("chefin");
});

describe("P1 · Löschen zieht die Glocke der Adresse zurück", () => {
  it.each([
    ["dispo", { dispoPersonal: true }, () => glockeDispo],
    ["ma:*", { alleMitarbeiter: true }, () => glockeMa],
    ["ma:ma-1", { ma: ["ma-1"] }, () => glockeMa],
  ])("Ziel an « %s » gelöscht → keine Glocke mehr", async (an, empfaenger, leser) => {
    await senden(empfaenger);
    const [z] = await ziele();
    expect(z.an).toBe(an);
    const lies = an === "dispo" ? () => leser()("lohn", z.id) : () => leser()("ma-1", z.id);
    expect(await lies()).toHaveLength(1);
    await koordinationRepository.zielLoeschen(z.id, "Ziel doppelt angelegt");
    expect(await ziele()).toHaveLength(0);
    expect(await lies(), `die Glocke an « ${an} » steht nach dem Löschen noch`).toHaveLength(0);
  });

  it("die Bewertung läutet bei der Adresse — und verschwindet mit dem Löschen", async () => {
    await senden({ alleMitarbeiter: true });
    const [z] = await ziele();
    await koordinationRepository.zielStatus({ id: z.id, status: "erreicht", wer: "GF", rolle: "chefin" });
    const n = (await glockeMa("ma-2", z.id)).find((x) => x.id === `ziel:${z.id}:ma:*:status`);
    expect(n, "kein Bewertungs-Avis an ma:*").toBeTruthy();
    expect(n.typ).toBe("ziel_bewertet");
    await koordinationRepository.zielLoeschen(z.id, "Quartal abgeschlossen");
    expect(await glockeMa("ma-2", z.id)).toHaveLength(0);
  });
});

describe("P2 · ein Dispo-Ziel außerhalb der Periode bleibt sichtbar", () => {
  it("Ziel an « dispo » für die nächste Woche steht in « Meine Ziele » jedes Profils", async () => {
    await senden({ dispoPersonal: true }, { datum: "2026-11-09", titel: "Dispo-Ziel naechste Woche" });
    const alle = await ziele();
    for (const drole of ["lohn", "fuhrpark", "teamleiter"]) {
      const html = renderToStaticMarkup(createElement(MeineZieleTafel, { drole, ziele: alle, anker: ANKER }));
      expect(html, drole).toContain("Dispo-Ziel naechste Woche");
    }
  });
});

describe("P3 · der Absender schließt sich selbst aus", () => {
  it("teamleiter sendet « Alle Abteilungen » — er selbst erhält kein Ziel, alle anderen genau eins", async () => {
    als("teamleiter");
    await senden({ alleAbteilungen: true }, { gesetztVon: "teamleiter" });
    const alle = await ziele();
    expect(alle.filter((z) => z.rolle === "teamleiter")).toHaveLength(0);
    const erwartet = KOORD_ROLLEN.filter((r) => !["chefin", "master", "teamleiter"].includes(r));
    for (const r of erwartet) expect(alle.filter((z) => z.rolle === r), r).toHaveLength(1);
    expect(alle).toHaveLength(erwartet.length);
  });
});

describe("P4 · Hinweis bei einem gemeinsamen Ziel", () => {
  it("das Formular sagt, dass die erste Rückmeldung für alle gilt", () => {
    const src = readFileSync(path.resolve(process.cwd(),
      "src/modules/koordination/components/TeamleiterBereich.jsx"), "utf8");
    expect(src).toContain('tt("Ein gemeinsames Ziel: die erste Rückmeldung gilt für alle.")');
    expect(src).toMatch(/\(e\.alleMitarbeiter \|\| e\.dispoPersonal\) &&/);
  });
});
