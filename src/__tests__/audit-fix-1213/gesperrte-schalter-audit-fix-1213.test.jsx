// ============================================================
//  Z1 AUDIT-FIX 13.12.2026 — clés verrouillées par la propriétaire :
//  liste partagée, Edge konfig (même liste, refus 403), DiagnoseView
//  (bouton KV grisé + rfSetzen refuse), ArbzgRegelungSchalter (« An » grisé).
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { INTERDIT, schalterGesperrt, GESPERRT_TEXT } from "../../lib/gesperrteSchalter.js";
import ArbzgRegelungSchalter from "../../modules/stammdaten/ArbzgRegelungSchalter.jsx";

const lies = (p) => fs.readFileSync(p, "utf8");

describe("Z1 audit-fix 13.12 — gesperrte Schalter", () => {
  it("la liste contient les 16 clés et schalterGesperrt reconnaît clé et domaine:wert", () => {
    expect(INTERDIT).toHaveLength(16);
    for (const k of ["notifications:kv", "planung:arbzg_streng", "kvs:lohnsaetze", "josan.arbzg_tor"]) expect(INTERDIT).toContain(k);
    expect(schalterGesperrt("notifications", "kv")).toBe(true);
    expect(schalterGesperrt("planung:arbzg_streng")).toBe(true);
    expect(schalterGesperrt("planung", "kv")).toBe(false);
    expect(schalterGesperrt("notifications", "tables")).toBe(false);
    expect(GESPERRT_TEXT).toBe("Von der Inhaberin gesperrt");
  });
  it("Edge konfig : même liste, refus avant l'écriture", () => {
    const src = lies("supabase/functions/konfig/index.ts");
    const m = src.match(/const GESPERRT = \[([\s\S]*?)\];/);
    expect(m).toBeTruthy();
    const liste = [...m[1].matchAll(/"([^"]+)"/g)].map((x) => x[1]);
    expect([...liste].sort()).toEqual([...INTERDIT].sort());
    const i = src.indexOf("GESPERRT.includes(domain)"), j = src.indexOf('admin.rpc("konfig_read_from_setzen"');
    expect(i).toBeGreaterThan(0); expect(i).toBeLessThan(j);
  });
  it("DiagnoseView : rfSetzen refuse d'abord, bouton KV grisé avec motif sur la même ligne", () => {
    const src = lies("src/modules/diagnose/components/DiagnoseView.jsx");
    const rf = src.slice(src.indexOf("const rfSetzen = async"), src.indexOf("const rfSetzen = async") + 600);
    expect(rf).toMatch(/if \(schalterGesperrt\(domain, wert\)\) \{[^}]*return; \}/);
    const zeile = src.split("\n").find((l) => l.includes('schalterGesperrt(d, "kv")'));
    expect(zeile).toMatch(/disabled=\{[^}]*schalterGesperrt\(d, "kv"\)\}/);
    expect(zeile).toMatch(/title=\{schalterGesperrt\(d, "kv"\) \? tt\(GESPERRT_TEXT\)/);
  });
  it("ArbzgRegelungSchalter : « An » grisé avec le motif, « Aus » libre", () => {
    const html = renderToStaticMarkup(<ArbzgRegelungSchalter anfang={false} />);
    const an = html.match(/<button[^>]*data-testid="arbzg-regelung-an"[^>]*>/)[0];
    const aus = html.match(/<button[^>]*data-testid="arbzg-regelung-aus"[^>]*>/)[0];
    expect(an).toMatch(/disabled=""/);
    expect(an).toMatch(/title="Von der Inhaberin gesperrt"/);
    expect(aus).not.toMatch(/title="Von der Inhaberin gesperrt"/);
    expect(html).toContain("Von der Inhaberin gesperrt.");
  });
});
