// ============================================================
//  K3-FIX-MA-AU (Audit 30.10.2026) — 02-H1 « Der MA kann die AU nicht
//  nachreichen » et 02-H3 « Krankmeldung mit AU-Foto geht im Funkloch nicht
//  raus ». Rouge sur ad11ace5f (ni porte, ni geste, ni repli), vert après.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import * as repo from "../repository.js";
import * as maAu from "../maAu.js";

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
const K = repo.ABWESENHEIT_KEY;
const schreibe = async (l) => { await sSet(K, l); return true; };
const krank = (id, extra = {}) => ({ id, typ: "krank", name: "Anna Arndt", status: "genehmigt",
  von: "2026-10-26", bis: "2026-10-28", ...extra });

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  await sSet(K, []);
});

describe("02-H1 · die Tür auNachreichen (relit, juge, écrit)", () => {
  it("seine Krankmeldung ohne AU erhält fileId, fname, auNachgereicht, auVorhanden", async () => {
    await sSet(K, [krank("k1"), krank("k2", { name: "Bert Brandt" })]);
    expect(typeof repo.abwesenheitTor.auNachreichen).toBe("function");
    const r = await repo.abwesenheitTor.auNachreichen({ id: "k1", fileId: "f1", fname: "AU.jpg",
      akteur: "Anna Arndt", jetzt: "2026-10-30T08:00:00.000Z", schreibe });
    expect(r.ok).toBe(true);
    const l = await sGet(K, []);
    expect(l.find((a) => a.id === "k1")).toMatchObject({ fileId: "f1", fname: "AU.jpg", auVorhanden: true,
      auNachgereicht: { am: "2026-10-30T08:00:00.000Z", von: "Anna Arndt" }, status: "genehmigt" });
    expect(l.find((a) => a.id === "k2").fileId).toBeUndefined();
  });
  it("eine schon vorhandene AU wird nie ersetzt — auch wenn die Liste am Schirm veraltet ist", async () => {
    await sSet(K, [krank("k1", { fileId: "f-alt", fname: "alt.pdf" })]);
    const r = await repo.abwesenheitTor.auNachreichen({ id: "k1", fileId: "f-neu", schreibe });
    expect(r.ok).toBe(false);
    expect(r.fehler).toMatch(/bereits eine AU/);
    expect((await sGet(K, []))[0].fileId).toBe("f-alt");
  });
  it("keine Krankmeldung / unbekannte Kennung : nichts geschrieben", async () => {
    await sSet(K, [{ id: "u1", typ: "urlaub", name: "Anna Arndt", status: "eingereicht" }]);
    expect((await repo.abwesenheitTor.auNachreichen({ id: "u1", fileId: "f", schreibe })).ok).toBe(false);
    expect((await repo.abwesenheitTor.auNachreichen({ id: "x", fileId: "f", schreibe })).ok).toBe(false);
    expect((await sGet(K, []))[0].fileId).toBeUndefined();
  });
});

describe("02-H1 · der Knopf beim Mitarbeiter", () => {
  it("maAuOffen : nur Krank ohne AU, nicht abgelehnt, nicht archiviert", () => {
    expect(maAu.maAuOffen(krank("a"))).toBe(true);
    expect(maAu.maAuOffen(krank("a", { status: "eingereicht" }))).toBe(true);
    expect(maAu.maAuOffen(krank("a", { fileId: "f" }))).toBe(false);
    expect(maAu.maAuOffen(krank("a", { auVorhanden: true }))).toBe(false);
    expect(maAu.maAuOffen(krank("a", { status: "abgelehnt" }))).toBe(false);
    expect(maAu.maAuOffen(krank("a", { deletedAt: "2026-10-29" }))).toBe(false);
    expect(maAu.maAuOffen({ id: "u", typ: "urlaub", status: "genehmigt" })).toBe(false);
  });
  // « MaAntraege trägt den Knopf » : la ligne d'App.jsx est déposée au bus
  // (travail/M4/lignes/T41/P55-P56.txt) — l'assembleuse la pose, le banc d'écran
  // k3-ma-au-nachreichen-schirm.test.jsx prouve le bouton lui-même.
});
// 02-H3 (Krankmeldung dans un trou réseau) : porté par le gel 39 dans App.jsx
// (K1-OFFLINE 02-H3, `anhangOderOhneNetz`) — ses cas ne sont pas repris ici.
