// ============================================================
//  AUDIT 11.11.2026 · mod-notifications — DAS MAGAZIN (KV) UND DIE ABLEHNUNG.
//  TRANCHÉ (Delegation des Inhabers vom 10.11) : wie die Tabelle.
//  ① « Ablehnen » NACH « Bestätigen » auf derselben Glocke schrieb nichts,
//     zeichnete nichts auf — und meldete Erfolg. Die Tabelle weist ab und
//     sagt es (« Bereits bestätigt », BUGS-947 S181-8) ; das Magazin jetzt auch.
//  ② « Grund der Ablehnung korrigieren » nahm eine nur BESTÄTIGTE Glocke an
//     (geprüft wurde `b`, die Quittung) und schrieb ihr einen Ablehnungsgrund.
//     Jetzt : nur eine abgelehnte (Marke `a`, oder ein Grund von früher).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { _kvBackend, KV_STATUS_KEY } from "../repository.js";

const WHO = { art: "ma", id: "dorian-hellmann" };
const status = async (id) => (((await sGet(KV_STATUS_KEY, {})) || {})["ma:dorian-hellmann"] || {})[id] || {};

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(false); });

describe("① Ablehnen nach Bestätigen", () => {
  it("wird abgewiesen und GESAGT ; die Quittung bleibt, kein Grund wird geschrieben", async () => {
    await _kvBackend.bestaetigen(WHO, "s1");
    const vorher = await status("s1");
    await expect(_kvBackend.ablehnen(WHO, "s1", "doch krank")).rejects.toThrow("Bereits bestätigt");
    expect(await status("s1")).toEqual(vorher);
  });
  it("ein zweites Ablehnen ebenso (wie die Tabelle) ; das erste steht mit Grund und Marke", async () => {
    await _kvBackend.ablehnen(WHO, "s2", "krank");
    const s = await status("s2");
    expect(s.ag).toBe("krank");
    expect(s.a, "die Ablehnung ist als solche vermerkt").toBeTruthy();
    expect(s.b).toBe(s.a);
    await expect(_kvBackend.ablehnen(WHO, "s2", "anders")).rejects.toThrow("Bereits bestätigt");
    expect((await status("s2")).ag).toBe("krank");
  });
  it("Kontrolle : eine offene Glocke lässt sich ablehnen, auch ohne Grund", async () => {
    await _kvBackend.ablehnen(WHO, "s3", "");
    const s = await status("s3");
    expect(s.b && s.a && s.g).toBeTruthy();
    expect(s.ag).toBeUndefined();
  });
});

describe("② Grund der Ablehnung korrigieren", () => {
  it("eine nur bestätigte Glocke : « Diese Meldung wurde nicht abgelehnt », nichts geschrieben", async () => {
    await _kvBackend.bestaetigen(WHO, "k1");
    await expect(_kvBackend.ablehnungGrundKorrigieren(WHO, "k1", { neuerGrund: "erfunden", grund: "Test" }))
      .rejects.toThrow("Diese Meldung wurde nicht abgelehnt");
    expect((await status("k1")).ag).toBeUndefined();
  });
  it("eine abgelehnte : der Grund wird korrigiert — mit Grund von früher (ohne Marke) und ohne Grund (mit Marke)", async () => {
    await _kvBackend.ablehnen(WHO, "k2", "krnak");
    expect(await _kvBackend.ablehnungGrundKorrigieren(WHO, "k2", { neuerGrund: "krank", grund: "Tippfehler" })).toEqual({ ok: true });
    expect((await status("k2")).ag).toBe("krank");
    await _kvBackend._setStatus(WHO, "alt", { b: "2026-10-01T08:00:00.000Z", ag: "kein Auto" });   // Bestand vor dem 11.11 : ohne Marke
    expect(await _kvBackend.ablehnungGrundKorrigieren(WHO, "alt", { neuerGrund: "Auto in der Werkstatt", grund: "genauer" })).toEqual({ ok: true });
    await _kvBackend.ablehnen(WHO, "k3", "");
    expect(await _kvBackend.ablehnungGrundKorrigieren(WHO, "k3", { neuerGrund: "krank", grund: "nachgetragen" })).toEqual({ ok: true });
  });
});
