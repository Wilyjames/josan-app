// ============================================================
//  30.10.2026 · HOTFIX Nr. 3 (#43) — DIE GESCHÄFTSFÜHRERIN KANN EIN ZIEL
//  NICHT AN ALLE ABTEILUNGEN GLEICHZEITIG SENDEN.
//
//  DER BEFUND VOR DEM BAU (Basis r363) :
//   · Die Auswahl im Formular (TeamleiterBereich › ZieleTab) ist eine
//     EINZELAUSWAHL ; ihr Eintrag « — alle — » schreibt `rolle: null`.
//   · `zielSpeichern` läutet nur `if (neu.rolle)` — ein Ziel ohne Rolle
//     erreicht niemanden ; und `zieleMeinerAbteilung` zeigt nur
//     `z.rolle === drole`. « — alle — » hieß also in Wahrheit « keine ».
//   · Der einzige Weg zu allen war N einzelne Sendungen : N Schreibungen auf
//     `state:koordination`, N Zeilen auf den Verlauf, N auf die Glocken.
//
//  WAS DIESE BANK VERLANGT :
//   ① die chefin sendet EIN Ziel an alle Abteilungen — jede erhält es GENAU
//     EINMAL (ein Ziel, eine Glocke, eine Kachel in « Meine Ziele ») ;
//   ② als EINE Schreibung auf `state:koordination` und EINE Verlaufszeile ;
//   ③ Doppelklick und Replay (gleiche clientRequestId) erzeugen nichts Neues ;
//   ④ eine Rolle ohne Schreibrecht « ziele » kann es weiterhin nicht ;
//   ⑤ das Formular bietet « Alle Abteilungen » an.
//  Kein Recht wird hier vergeben oder entzogen : die Bank liest die Matrix.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { darfSchreiben, schreibRechteAktuell } from "../../../lib/roles.js";
import { koordinationRepository, KOORD_KEY } from "../repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import * as logic from "../logic.js";
import { zieleMeinerAbteilung } from "../components/MeineZiele.jsx";

const { KOORD_ROLLEN } = logic;
// Auf der Basis existiert die Konstante nicht (undefined) : die Sendung fällt
// dann auf « — alle — » (rolle null) zurück — genau der Weg, der niemanden
// erreicht. Darum ist diese Bank auf der Basis ROT und nicht bloß ein Importfehler.
const ALLE = logic.ZIEL_AN_ALLE;
const ANKER = "2026-10-30T09:00:00.000Z";
const TAG = "2026-10-30";
// Die Leitung (GF, Admin) ist keine Abteilung ; der Poseur sendet nicht an sich.
const ERWARTET = KOORD_ROLLEN.filter((r) => r !== "chefin" && r !== "master");
const ACHT = ["einsatzleiter", "statistiker", "lohn", "kraftstoff",
  "fuhrpark", "verwaltung", "material", "lnb"];

const quelle = (p) => readFileSync(path.resolve(process.cwd(), p), "utf8");
const glocke = (drole) => notificationsRepository.list({ art: "dispo", drole });
const ziele = async () => (await koordinationRepository.uebersicht()).ziele || [];
const als = (drole) => setVerlaufAkteur({ name: "Test " + drole, rolle: drole, drole });
const senden = (extra = {}) => koordinationRepository.zielSpeichern({
  periode: "woche", datum: TAG, titel: "Wochenziel für alle Abteilungen",
  beschreibung: "Alle Bestätigungen bis Freitag.", rolle: ALLE,
  gesetztVon: "chefin", clientRequestId: "r-hotfix3-1", ...extra,
});

// Zählt die Schreibungen auf den Schlüssel `state:koordination` im Speicher.
async function schreibZaehler() {
  if (!Object.keys(MEM).some((k) => k.endsWith(KOORD_KEY)))
    await sSet(KOORD_KEY, { todos: [], ziele: [], berichte: [] });
  const key = Object.keys(MEM).find((k) => k.endsWith(KOORD_KEY));
  let wert = MEM[key];
  const z = { n: 0 };
  Object.defineProperty(MEM, key, { configurable: true, enumerable: true,
    get: () => wert, set: (v) => { z.n += 1; wert = v; } });
  return z;
}

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  als("chefin");
});

describe("① + ② die chefin sendet ein Ziel an alle Abteilungen — jede erhält es genau einmal", () => {
  it("die Matrix gibt der chefin das Schreibrecht « ziele » (gelesen, nicht gesetzt)", () => {
    expect(darfSchreiben("ziele", "chefin", schreibRechteAktuell())).toBe(true);
  });

  it("jede Abteilung erhält GENAU EIN Ziel, eine Glocke und eine Kachel", async () => {
    const zaehler = await schreibZaehler();
    await senden();
    const alle = await ziele();
    expect(ACHT.every((r) => ERWARTET.includes(r))).toBe(true);
    for (const r of ERWARTET) {
      const eigene = alle.filter((z) => z.rolle === r);
      expect(eigene, `« ${r} » erhält ${eigene.length} statt genau 1 Ziel`).toHaveLength(1);
      expect(eigene[0].titel).toBe("Wochenziel für alle Abteilungen");
      expect(eigene[0].gesetztVon).toBe("chefin");
      expect(eigene[0].status).toBe("offen");
      const kacheln = zieleMeinerAbteilung(alle, "woche", r, ANKER);
      expect(kacheln, `« Meine Ziele » von « ${r} »`).toHaveLength(1);
      const n = (await glocke(r)).filter((x) => x.typ === "ziel_zugewiesen");
      expect(n, `« ${r} » hat ${n.length} Glocken statt 1`).toHaveLength(1);
      expect(n[0].id).toBe(`ziel:${eigene[0].id}:${r}`);
    }
    // Niemand außerhalb der Abteilungen, und kein Platzhalter im Speicher.
    expect(alle.filter((z) => z.rolle === "chefin" || z.rolle === "master")).toHaveLength(0);
    expect(alle.filter((z) => !z.rolle || z.rolle === ALLE)).toHaveLength(0);
    expect(alle).toHaveLength(ERWARTET.length);
    // ② EINE Schreibung auf den Schlüssel (statt N konkurrierender) ...
    expect(zaehler.n, "Schreibungen auf state:koordination").toBe(1);
    // ... und EINE Zeile im Verlauf für die Sendung, die alle Ziele nennt.
    const zeilen = (await verlaufListe("koordination")).filter((e) => e.aktion === "ziel_angelegt");
    expect(zeilen).toHaveLength(1);
    expect([...zeilen[0].details.rollen].sort()).toEqual([...ERWARTET].sort());
  });

  it("die Rückmeldung bleibt pro Abteilung : lohn meldet SEIN Ziel, die anderen bleiben offen", async () => {
    await senden();
    const lohnZiel = (await ziele()).find((z) => z.rolle === "lohn");
    await koordinationRepository.zielRueckmelden({ id: lohnZiel.id, wer: "lohn", notiz: "erledigt" });
    const danach = await ziele();
    expect(danach.find((z) => z.id === lohnZiel.id).status).toBe("gemeldet");
    expect(danach.filter((z) => z.rolle !== "lohn").every((z) => z.status === "offen")).toBe(true);
  });
});

describe("③ Doppelklick und Replay erzeugen keine Duplikate", () => {
  it("zwei gleichzeitige Klicks mit derselben Clef : jede Abteilung genau einmal", async () => {
    await Promise.all([senden(), senden()]);
    const alle = await ziele();
    for (const r of ERWARTET) expect(alle.filter((z) => z.rolle === r), r).toHaveLength(1);
    for (const r of ERWARTET)
      expect((await glocke(r)).filter((x) => x.typ === "ziel_zugewiesen"), r).toHaveLength(1);
  });

  it("ein späteres Replay (Offline-Warteschlange) schreibt nichts mehr", async () => {
    await senden();
    const zaehler = await schreibZaehler();
    await senden();
    expect(zaehler.n, "das Replay hat geschrieben").toBe(0);
    const alle = await ziele();
    for (const r of ERWARTET) expect(alle.filter((z) => z.rolle === r), r).toHaveLength(1);
    const zeilen = (await verlaufListe("koordination")).filter((e) => e.aktion === "ziel_angelegt");
    expect(zeilen).toHaveLength(1);
  });

  it("ein bestehendes Ziel lässt sich nicht nachträglich « an alle » umstellen", async () => {
    const z = await koordinationRepository.zielSpeichern({
      periode: "tag", datum: TAG, titel: "Nur Lohn", rolle: "lohn", gesetztVon: "chefin" });
    await expect(koordinationRepository.zielSpeichern({ ...z, rolle: ALLE }))
      .rejects.toThrow(/alle Abteilungen/);
    const alle = await ziele();
    expect(alle).toHaveLength(1);
    expect(alle[0].rolle).toBe("lohn");
  });
});

describe("④ eine Rolle ohne Senderecht kann es weiterhin nicht", () => {
  it("lohn (ohne « ziele ») wird an der Tür abgewiesen — nichts geschrieben, keine Glocke", async () => {
    expect(darfSchreiben("ziele", "lohn", schreibRechteAktuell())).toBe(false);
    als("lohn");
    await expect(senden({ clientRequestId: "r-hotfix3-lohn" })).rejects.toThrow(/Keine Berechtigung/);
    expect(await ziele()).toHaveLength(0);
    for (const r of ERWARTET)
      expect((await glocke(r)).filter((x) => x.typ === "ziel_zugewiesen"), r).toHaveLength(0);
  });
});

describe("⑤ das Formular bietet « Alle Abteilungen » an", () => {
  it("ZieleTab hat die Option mit dem Platzhalter der Logik", () => {
    const src = quelle("src/modules/koordination/components/TeamleiterBereich.jsx");
    expect(typeof ALLE).toBe("string");
    expect(src).toMatch(/<option value=\{ZIEL_AN_ALLE\}>\{tt\("Alle Abteilungen"\)\}<\/option>/);
  });
});
