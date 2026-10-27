// ============================================================
//  27.10.2026 · BEFUND DU STAGING-SMOKE RELEASE 3 (Koordination) — Lohn
//  10/2026 : « Einsätze 0 bei ALLEN MA », obwohl 83 Schichten bestätigt sind.
//  Gemessen (Staging, nur lesend) : 117 Einsätze 01.–14.10., alle « Nicht
//  bestätigt » ; die 46 Einträge von `state:conf2` und die 31 von `state:conf`
//  tragen Namen (« m01 … »), die im Plan und in den Stammdaten niemand mehr
//  trägt — ohne Präfix passen 14/14.
//  Der Fehler im Code dahinter : `umbenennenPlan` (BUGS-947 L01) hängt `conf`,
//  `waState` und `durchfuehrung` auf den neuen Namen um, `conf2` NICHT. Seit
//  S-005 ist `conf2` die Autorität je Schicht : eine teilweise bestätigte
//  Woche (keine v1-Projektion) verlor nach einer Umbenennung jede Bestätigung
//  und wurde nicht mehr bezahlt.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { emptyBlock, weekEinsaetze, setBestaetigungsTor } from "../../../lib/woche.js";
import { CONF2_KEY } from "../repository.js"; import { bestaetigungNamenRepository } from "../namenUmhaengen.js";
import { wKey } from "../logic.js";

const TAG = "05.10-11.10.26", MONDAY = new Date(2026, 9, 5).toISOString();
const woche = (wer) => {
  const b = emptyBlock();
  b.titles[0] = "Mainz Hbf"; b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00", kunde: "InfraGo" };
  b.titles[1] = "Mainz Hbf"; b.days[1] = { ...b.days[1], uhrzeit: "07:00-15:00", kunde: "InfraGo" };
  const perDay = Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" }));
  perDay[0] = { funktion: "100 SI", gemeldet: wer, abgerechnet: "", auto: "" };
  perDay[1] = { funktion: "100 SI", gemeldet: wer, abgerechnet: "", auto: "" };
  b.pers.push({ perDay });
  return { tag: TAG, monday: MONDAY, blocks: [b] };
};
// une semaine À MOITIÉ confirmée : pas de projection v1, seule `conf2` parle
const CONF2 = { [wKey(TAG, "m01 Pia Probe")]: { ts: "2026-10-04T10:00:00.000Z",
  schichten: { "b0:t0:p0": { st: "bestaetigt", ts: "2026-10-04T10:00:00.000Z", quelle: "app", v: null, snap: null },
    "b0:t1:p0": { st: "offen", ts: null } } } };

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setBestaetigungsTor(null); });

describe("umbenennen nimmt die Schicht-Bestätigungen mit", () => {
  it("vorher : nach der Umbenennung zählt die bestätigte Schicht nicht mehr", () => {
    setBestaetigungsTor({ conf: {}, conf2: CONF2 });
    expect(weekEinsaetze(woche("m01 Pia Probe")).filter((e) => e.wirk.zaehlt)).toHaveLength(1);
    expect(weekEinsaetze(woche("Pia Probe")).filter((e) => e.wirk.zaehlt)).toHaveLength(0);
  });
  it("die Tür hängt conf2 auf den neuen Namen, die alte Klef bleibt", async () => {
    MEM[CONF2_KEY] = JSON.parse(JSON.stringify(CONF2));
    const n = await bestaetigungNamenRepository.umhaengen("m01 Pia Probe", "Pia Probe");
    expect(n).toBe(1);
    const c2 = await sGet(CONF2_KEY, {});
    expect(c2[wKey(TAG, "Pia Probe")]).toEqual(CONF2[wKey(TAG, "m01 Pia Probe")]);
    expect(c2[wKey(TAG, "m01 Pia Probe")]).toBeTruthy();
    setBestaetigungsTor({ conf: {}, conf2: c2 });
    expect(weekEinsaetze(woche("Pia Probe")).filter((e) => e.wirk.zaehlt)).toHaveLength(1);
    // ein zweiter Lauf schreibt nichts mehr, und überschreibt nie
    expect(await bestaetigungNamenRepository.umhaengen("m01 Pia Probe", "Pia Probe")).toBe(0);
  });
  it("die Stammdaten-Umbenennung ruft sie auf (außer bei Homonymen)", () => {
    const app = readFileSync(fileURLToPath(new URL("../../../legacy/App.jsx", import.meta.url)), "utf8");
    expect(app).toContain("if(!p.geteilt)bestaetigungNamenRepository.umhaengen(alt,neu)");
  });
});

describe("teilweise bestätigte Woche überlebt die Umbenennung — Spur im Verlauf", () => {
  it("eine Zeile bestaetigungen_umbenannt, einmal", async () => {
    const { verlaufListe } = await import("../../../lib/verlauf.js");
    MEM[CONF2_KEY] = JSON.parse(JSON.stringify(CONF2));
    await bestaetigungNamenRepository.umhaengen("m01 Pia Probe", "Pia Probe");
    await bestaetigungNamenRepository.umhaengen("m01 Pia Probe", "Pia Probe");
    const zeilen = (await verlaufListe()).filter((z) => z.aktion === "bestaetigungen_umbenannt");
    expect(zeilen).toHaveLength(1);
    expect(zeilen[0]).toMatchObject({ domaene: "bestaetigung", vorher: "m01 Pia Probe", nachher: "Pia Probe" });
  });
});

describe("das Recht ist das der Personalakte", () => {
  it("die Verwaltung darf umhängen, die Einsatzleitung nicht", async () => {
    const { setVerlaufAkteur } = await import("../../../lib/verlauf.js");
    MEM[CONF2_KEY] = JSON.parse(JSON.stringify(CONF2));
    setVerlaufAkteur({ name: "Petra Sommer", drole: "einsatzleiter" });
    await expect(bestaetigungNamenRepository.umhaengen("m01 Pia Probe", "Pia Probe")).rejects.toThrow(/Keine Berechtigung/);
    setVerlaufAkteur({ name: "Petra Sommer", drole: "verwaltung" });
    expect(await bestaetigungNamenRepository.umhaengen("m01 Pia Probe", "Pia Probe")).toBe(1);
    setVerlaufAkteur(null);
  });
});
