// ============================================================
//  04.11.2026 · Business-Audit, lot C — AUD-GATE-SWEEP (nachfassenRepository.nachfassen D1).
//
//  La garde du second clic comparait le ts du regard relu à celui de la
//  cloche RECALCULÉE (`jetzt || new Date()`) : égaux seulement quand un banc
//  injecte la même heure. À l'écran (QmUebersicht, LeitstandAnfragen),
//  `jetzt` n'est jamais passé : un second clic une seconde plus tard posait
//  une SECONDE relance (nummer 2) et sonnait une seconde fois. Le vert du
//  Gate Sweep était hérité (constante d'une ligne, gate-sweep.mjs l.444).
//  Un second Nachfassen dans la minute est la même relance ; celui du
//  surlendemain (R3.3) reste une relance neuve.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { _resetDemo } from "../../notifications/repository.js";
import { nachfassenRepository } from "../nachfassenRepository.js";

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  _resetDemo();
  setVerlaufAkteur({ name: "Gerda Muster", rolle: "Qualitätsmanagement", drole: "qm" });
});
afterEach(() => { vi.useRealTimers(); setVerlaufAkteur(null); setDemo(false); });

describe("AUD-GATE-SWEEP · Nachfassen — le double clic réel", () => {
  it("deux clics à deux secondes d'écart, sans heure injectée : une seule relance", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-11-04T10:00:00.000Z"));
    const r1 = await nachfassenRepository.nachfassen({ art: "tankanfrage", refId: "T-77", werkstunden: 50 });
    expect(r1.wiederholung).toBeFalsy();
    vi.setSystemTime(new Date("2026-11-04T10:00:02.000Z"));
    const r2 = await nachfassenRepository.nachfassen({ art: "tankanfrage", refId: "T-77", werkstunden: 50 });
    expect(r2.wiederholung, "le second clic pose une seconde relance").toBe(true);
    expect(r2.meldung.nummer).toBe(1);
    expect(await nachfassenRepository.letzterRegard("tankanfrage", "T-77")).toBe("2026-11-04T10:00:00.000Z");
  });

  it("une relance après la minute reste une relance neuve (R3.3)", async () => {
    await nachfassenRepository.nachfassen({ art: "tankanfrage", refId: "T-78", jetzt: "2026-11-04T10:00:00.000Z" });
    const r = await nachfassenRepository.nachfassen({ art: "tankanfrage", refId: "T-78", jetzt: "2026-11-04T10:01:30.000Z" });
    expect(r.wiederholung).toBeFalsy();
    expect(r.meldung.nummer).toBe(2);
  });
});
