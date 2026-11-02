// Tests logique PURE du cockpit Diagnose (CORRECTION 3) : statistiques
// mémoire/quota, cartes d'anomalies des Bereiche, résumé du journal, synchro.
import { describe, it, expect } from "vitest";
import {
  STUFE, schlimmsteStufe, speicherStatistik, supabaseSpeicherStatistik, fmtBytes, SPEICHER_LIMIT,
  anomalienKarten, anomalienGesamt, fehlerZusammenfassung, hatSpeicherWarnung, synchroStatus,
} from "../logic.js";

describe("schlimmsteStufe (worst-wins)", () => {
  it("prend le pire niveau", () => {
    expect(schlimmsteStufe(["ok", "warn", "ok"])).toBe("warn");
    expect(schlimmsteStufe(["ok", "warn", "kritisch"])).toBe("kritisch");
    expect(schlimmsteStufe([])).toBe("ok");
  });
});

describe("speicherStatistik", () => {
  it("compte octets, entrées et app_state", () => {
    const snap = { "state:notation": "12345", "app:x": "ab", "foto:1": "xxx", "random": "y" };
    const st = speicherStatistik(snap);
    expect(st.eintraege).toBe(4);
    expect(st.appStateEintraege).toBe(2); // state: + app:
    expect(st.bytes).toBeGreaterThan(0);
  });
  it("niveau ok / warn / kritisch selon le %", () => {
    expect(speicherStatistik({ a: "x" }).stufe).toBe(STUFE.OK);
    const gross = "y".repeat(Math.round(SPEICHER_LIMIT * 0.75));
    expect(speicherStatistik({ big: gross }).stufe).toBe(STUFE.WARN);
    const rand = "z".repeat(Math.round(SPEICHER_LIMIT * 0.95));
    expect(speicherStatistik({ big: rand }).stufe).toBe(STUFE.KRITISCH);
  });
  it("snapshot vide → 0", () => {
    const st = speicherStatistik(null);
    expect(st.eintraege).toBe(0);
    expect(st.bytes).toBe(0);
    expect(st.prozent).toBe(0);
  });
});

describe("fmtBytes", () => {
  it("formate B / KB / MB", () => {
    expect(fmtBytes(500)).toBe("500 B");
    expect(fmtBytes(2048)).toBe("2 KB");
    expect(fmtBytes(1572864)).toBe("1.5 MB");
    expect(fmtBytes(null)).toBe("0 B");
  });
});

describe("supabaseSpeicherStatistik", () => {
  it("normalise les compteurs réels du serveur", () => {
    expect(supabaseSpeicherStatistik({
      appStateEintraege: 7, appStateBytes: "2048", dateien: 2, dateiBytes: 1200,
      dateiindexEintraege: 2, storageObjekte: 1, storageBytes: 300,
      dokumentBytes: 1500, datenbankBytes: 9000,
    })).toEqual({
      appStateEintraege: 7, appStateBytes: 2048, dateien: 2, dateiBytes: 1200,
      dateiindexEintraege: 2, storageObjekte: 1, storageBytes: 300,
      dokumentBytes: 1500, datenbankBytes: 9000,
    });
  });

  it("ramène les valeurs absentes ou invalides à zéro", () => {
    expect(supabaseSpeicherStatistik({ dateien: -1, appStateBytes: "x" }))
      .toMatchObject({ dateien: 0, appStateBytes: 0, storageObjekte: 0 });
  });
});

describe("anomalienKarten", () => {
  it("aucune anomalie → toutes ok", () => {
    const k = anomalienKarten({});
    expect(k.every((c) => c.stufe === STUFE.OK)).toBe(true);
    expect(anomalienGesamt(k)).toBe(0);
  });
  it("compteurs ouverts → warn (abgelaufen → kritisch)", () => {
    const k = anomalienKarten({ belegeFehlen: 2, dokAbgelaufen: 1, lnOffen: 3 });
    const belege = k.find((c) => c.key === "belege");
    const abg = k.find((c) => c.key === "dokAbgelaufen");
    expect(belege.stufe).toBe(STUFE.WARN);
    expect(abg.stufe).toBe(STUFE.KRITISCH);
    expect(anomalienGesamt(k)).toBe(6);
  });
});

describe("fehlerZusammenfassung", () => {
  it("compte fehler/warnungen + catégories + dernier ts", () => {
    const entries = [
      { typ: "fehler", kategorie: "js", ts: "2026-07-18T10:00:00Z" },
      { typ: "fehler", kategorie: "promise", ts: "2026-07-18T12:00:00Z" },
      { typ: "warnung", kategorie: "speicher", ts: "2026-07-18T09:00:00Z" },
    ];
    const z = fehlerZusammenfassung(entries);
    expect(z.gesamt).toBe(3);
    expect(z.fehler).toBe(2);
    expect(z.warnungen).toBe(1);
    expect(z.nachKategorie.js).toBe(1);
    expect(z.letzterTs).toBe("2026-07-18T12:00:00Z");
    expect(z.stufe).toBe(STUFE.KRITISCH); // au moins un fehler
  });
  it("vide → ok", () => {
    expect(fehlerZusammenfassung([]).stufe).toBe(STUFE.OK);
  });
  it("uniquement warnungen → warn", () => {
    expect(fehlerZusammenfassung([{ typ: "warnung", kategorie: "speicher" }]).stufe).toBe(STUFE.WARN);
  });
});

describe("hatSpeicherWarnung", () => {
  it("détecte une entrée catégorie speicher", () => {
    expect(hatSpeicherWarnung([{ kategorie: "js" }, { kategorie: "speicher" }])).toBe(true);
    expect(hatSpeicherWarnung([{ kategorie: "js" }])).toBe(false);
  });
});

describe("synchroStatus", () => {
  it("démo → warn + libellés", () => {
    const s = synchroStatus({ mode: "lokal", demo: true, backend: "kv" });
    expect(s.stufe).toBe(STUFE.WARN);
    expect(s.modeLabel).toMatch(/Demo/);
    expect(s.backendLabel).toMatch(/KV/);
  });
  it("prod tables → ok", () => {
    const s = synchroStatus({ mode: "team", demo: false, backend: "tables" });
    expect(s.stufe).toBe(STUFE.OK);
    expect(s.backendLabel).toMatch(/Tabellen/);
  });
});
