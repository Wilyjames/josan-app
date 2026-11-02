// ============================================================
//  R3.3 · 27.10.2026 — Inhaber-Entscheid (Etappe 2, Punkt 4): ein zweites
//  Nachfassen erreicht den Entscheider wirklich.
//
//  Die Glocke einer Erinnerung hatte je Anfrage und Profil immer DIESELBE
//  ID und keinen Zeitstempel. Ein zweites Nachfassen auf derselben Stufe
//  (die Uhr läuft nach jedem Nachfassen neu) erzeugte eine identische Glocke:
//  `sende` verwarf sie als Wiederholung, wer die erste gelesen hatte, sah
//  nichts — und der QM las „Nachgefasst ✓“.
//  Jetzt trägt jedes Nachfassen seine laufende Nummer in der Glocken-ID; die
//  Glocke des vorigen Nachfassens wird zurückgezogen (keine Stapel). Der
//  zweite Klick im selben Augenblick bleibt eine Wiederholung.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { _resetDemo, notificationsRepository } from "../../notifications/repository.js";
import { nachfassenRepository, nachfassGlockeLaeuten } from "../nachfassenRepository.js";

const glocken = async () => (await notificationsRepository.meldungenVomTyp(["qm_nachfass"]))
  .filter((n) => n && String(n.id).startsWith("qm-nachfass:tankanfrage:T-9"));

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  _resetDemo();
  setVerlaufAkteur({ name: "Gerda Muster", rolle: "Qualitätsmanagement", drole: "qm" });
});
afterEach(() => { setVerlaufAkteur(null); setDemo(false); });

describe("R3.3 · zweites Nachfassen", () => {
  it("ein zweites Nachfassen läutet neu, mit eigener ID, und ersetzt die alte Glocke", async () => {
    const r1 = await nachfassenRepository.nachfassen({ art: "tankanfrage", refId: "T-9",
      werkstunden: 50, jetzt: "2026-10-20T08:00:00.000Z" });
    expect(await nachfassGlockeLaeuten(r1)).toBe(true);
    const erste = (await glocken()).map((n) => n.id).sort();

    const r2 = await nachfassenRepository.nachfassen({ art: "tankanfrage", refId: "T-9",
      werkstunden: 50, jetzt: "2026-10-22T08:00:00.000Z" });
    expect(r2.wiederholung).toBeFalsy();
    expect(await nachfassGlockeLaeuten(r2), "die zweite Erinnerung wird zugestellt").toBe(true);
    const zweite = (await glocken()).map((n) => n.id).sort();
    expect(zweite.length, "eine Glocke je Profil, kein Stapel").toBe(erste.length);
    for (const id of zweite) expect(erste, `${id} ist neu`).not.toContain(id);
  });

  it("derselbe Augenblick bleibt eine Wiederholung und läutet nicht", async () => {
    const ts = "2026-10-20T08:00:00.000Z";
    await nachfassGlockeLaeuten(await nachfassenRepository.nachfassen({ art: "tankanfrage", refId: "T-9", jetzt: ts }));
    const zwei = await nachfassenRepository.nachfassen({ art: "tankanfrage", refId: "T-9", jetzt: ts });
    expect(zwei.wiederholung).toBe(true);
    expect(await nachfassGlockeLaeuten(zwei)).toBe(false);
  });
});
