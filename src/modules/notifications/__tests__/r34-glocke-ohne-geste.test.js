// ============================================================
//  R3.4 · 28.10.2026 — ECRAN-TEST (4): `glocke_senden` beim Öffnen von
//  qm/abweichungen 8×, auditmappe 4×, projekte 3×, postfach 1×, msgs 1×.
//  Quelle: nicht die Ansichten (dort nur Gesten), sondern die sechs Wächter
//  der Shell (Material, Fuhrpark, Kraftstoff, Abwesenheit, Koordination,
//  Unterkunft) — erster Tour jeder Seite sendete das ganze Soll, ein Refus
//  wurde mit Backoff in der gerade offenen Ansicht wiederholt.
//   ① `sendeAlle(lot, { nurNeue: true })`: was der Server schon hat
//     (`glocke_meldungen`, Lese-RPC), geht NICHT an `glocke_senden` ;
//   ② nur das Neue oder Geänderte geht los ;
//   ③ ohne `nurNeue` (Gesten) unverändert ;
//   ④ waechterTor: ein Refus von Rechts wegen wird nicht automatisch
//     wiederholt; eine Panne schon (wie vorher) ;
//   ⑤ alle Wächter-Aufrufe tragen `nurNeue`.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";

const reihe = vi.hoisted(() => ({ rpc: [], da: [] }));
vi.mock("../../../supabase.js", () => ({
  supabase: {
    rpc: async (nom, args) => {
      reihe.rpc.push({ nom, args });
      if (nom === "glocke_meldungen") return { data: reihe.da, error: null };
      if (nom === "glocke_senden") return { data: { geschrieben: args.p_liste.length, unveraendert: 0, empfaenger: args.p_liste.length }, error: null };
      return { data: null, error: null };
    },
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null }) }) }) }),
  },
}));
vi.mock("../../../data/backendFlag.js", async (orig) => {
  const echt = await orig();
  return { ...echt, backendFuer: (d) => (d === "notifications" ? "tables" : echt.backendFuer(d)), kvAus: (d) => d === "notifications" };
});

const { notificationsRepository, _gesendetVergessen, meldungSchonDa } = await import("../repository.js");
const { waechterTor, istVerweigerung } = await import("../waechterTor.js");
const { setDemo, setGlobalDemo } = await import("../../../lib/storage.js");

const A = { id: "fz-tuev:K-1", an: "dispo:fuhrpark", typ: "tuev_faellig", prioritaet: "wichtig", titel: "TÜV", text: "K-1 in 30 Tagen", ziel: { view: "fuhrpark" } };
const B = { id: "fz-tuev:K-2", an: "dispo:fuhrpark", typ: "tuev_faellig", prioritaet: "wichtig", titel: "TÜV", text: "K-2 in 30 Tagen", ziel: { view: "fuhrpark" } };
const zeile = (n) => ({ id: "00000000-0000-4000-8000-000000000001", quelle_id: n.id, an: n.an, typ: n.typ, prioritaet: n.prioritaet,
  titel: n.titel, text: n.text, ziel: n.ziel, deadline: null, daten: {}, created_at: "2026-10-20T08:00:00Z" });
const gesendet = () => reihe.rpc.filter((r) => r.nom === "glocke_senden").flatMap((r) => r.args.p_liste.map((n) => n.id));

beforeEach(() => { reihe.rpc = []; reihe.da = []; _gesendetVergessen(); setDemo(false); setGlobalDemo(false); });

describe("R3.4 · keine Glocke ohne Geste", () => {
  it("① eingeschwungen: alles schon da → 0 glocke_senden", async () => {
    reihe.da = [zeile(A), zeile(B)];
    await notificationsRepository.sendeAlle([A, B], { nurNeue: true });
    expect(gesendet()).toEqual([]);
    expect(reihe.rpc.map((r) => r.nom)).toEqual(["glocke_meldungen"]);
    // zweiter Tour derselben Seite: nicht einmal mehr die Lesung
    reihe.rpc = [];
    await notificationsRepository.sendeAlle([A, B], { nurNeue: true });
    expect(reihe.rpc).toEqual([]);
  });

  it("② nur das Neue oder Geänderte geht los", async () => {
    reihe.da = [zeile(A), { ...zeile(B), text: "K-2 in 60 Tagen" }];
    const C = { ...A, id: "fz-tuev:K-3", text: "K-3 in 30 Tagen" };
    await notificationsRepository.sendeAlle([A, B, C], { nurNeue: true });
    expect(gesendet()).toEqual([B.id, C.id]);
  });

  it("③ ohne nurNeue (Geste): keine Vorab-Lesung, wie vorher", async () => {
    reihe.da = [zeile(A)];
    await notificationsRepository.sendeAlle([A]);
    expect(reihe.rpc.map((r) => r.nom)).toEqual(["glocke_senden"]);
  });

  it("① meldungSchonDa vergleicht nur die Felder der Glocke", () => {
    const m = { ...A, deadline: null, gelesen_am: null, created_at: "x" };
    expect(meldungSchonDa(A, m)).toBe(true);
    expect(meldungSchonDa({ ...A, text: "anders" }, m)).toBe(false);
    expect(meldungSchonDa(A, null)).toBe(false);
  });

  it("④ waechterTor: Refus → kein automatischer zweiter Tour; Panne → wie vorher", async () => {
    let t = 0;
    const tor = waechterTor({ jetztMs: () => t });
    let n = 0;
    const refus = () => { n++; throw new Error("glocke_senden: bank: blockiert"); };
    await tor.lauf("s1", refus).catch(() => {});
    expect(await tor.lauf("s1", refus)).toBe(false);
    expect(n).toBe(1);
    expect(istVerweigerung(new Error("permission denied for function glocke_senden"))).toBe(true);
    expect(istVerweigerung({ code: "42501", message: "x" })).toBe(true);
    expect(istVerweigerung(new Error("Failed to fetch"))).toBe(false);
    let m = 0;
    const panne = () => { m++; throw new Error("Failed to fetch"); };
    await tor.lauf("s2", panne).catch(() => {});
    await tor.lauf("s2", panne).catch(() => {});
    expect(m).toBe(2);
  });

  it("⑤ jeder Wächter der Shell sendet mit nurNeue; Material/Koordination wiederholen keinen Refus", () => {
    const dateien = ["abwesenheit/components/AbwesenheitWaechter.jsx", "fuhrpark/components/FuhrparkWaechter.jsx",
      "koordination/components/KoordinationWaechter.jsx", "kraftstoff/components/KraftstoffWaechter.jsx",
      "material/components/MaterialWaechter.jsx", "unterkunft/components/UnterkunftWaechter.jsx"];
    for (const d of dateien) {
      const src = readFileSync("src/modules/" + d, "utf8");
      const alle = src.match(/notificationsRepository\.sendeAlle\([^)]*\)/g) || [];
      expect(alle.length, d).toBeGreaterThan(0);
      for (const a of alle) expect(a, d).toContain("{ nurNeue: true }");
    }
    // ECRAN-TEST (5)/(6) : Start nach dem Login (Ablauf-Pass) und Statistik/Rentabilität
    expect(readFileSync("src/modules/verwaltung/repository.js", "utf8")).toMatch(/await melde\(lot\.slice\(i, i \+ ABLAUF_LOT_MAX\), \{ nurNeue: true \}\)/);
    const wc = readFileSync("src/modules/statistik/components/WirtschaftCockpit.jsx", "utf8");
    expect(wc).toMatch(/notificationsRepository\.sendeAlle\(lot, \{ nurNeue: true \}\)/);
    expect(wc).not.toMatch(/notificationsRepository\.sende\(\{/);
    for (const d of ["material/components/MaterialWaechter.jsx", "koordination/components/KoordinationWaechter.jsx"])
      expect(readFileSync("src/modules/" + d, "utf8"), d).toMatch(/!istVerweigerung\(e\)\) zuletzt\.current = null/);
  });
});
