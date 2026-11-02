// ============================================================================
//  B-07 · K1E-03 · C15 direkt · E22/38-15 — `notify` baut den `drole`-Filter
//  aus einem geprüften PARAMETER, nicht aus freiem Text.
// ============================================================================
//  Befund 38-15 (docs/AUDIT-BUSINESS-2026-10-30/38-sicherheit-rls.md @ bb3da088c,
//  Nr. 15): „Der PostgREST-Filter wird per String gebaut (drole.eq.${drole}).
//  Ein präpariertes an: "dispo:x,…" erweitert das or."
//  Entscheid K1E-03 (b): direkt, ohne Schalter — nichts wird entzogen.
//
//  Die Bank SPIELT den Routing-Block aus notify/index.ts (wie der Q21-Banc:
//  Block extrahiert, gegen einen Client, der die Filter aufzeichnet).
//   ① jeder Profilname (DROLE_ORDER + master) wird wie heute geroutet, mit
//     byte-gleichem `or` ;
//   ② ein präpariertes Token erweitert das `or` nicht mehr: 400, kein Filter ;
//   ③ der Client (notifyForm.js) urteilt mit demselben Muster und Wort ;
//   ④ das leere Token traf wirklich jedes Konto mit `droles` (Postgres `@> '{}'`).
// ============================================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { DROLE_ORDER } from "../../../lib/roles.js";
import * as F from "../../../modules/notifications/notifyForm.js";

const TS = readFileSync(new URL("../../../../supabase/functions/notify/index.ts", import.meta.url), "utf8");
const bloc = TS.match(/let q = admin\.from\("profiles"\)[\s\S]*?(?=\n {4}const \{ data: empfaenger)/);
const praefixSrc = TS.match(/const KONTO_PRAEFIX = .*;/);
const uuidSrc = TS.match(/const UUID_RE = .*;/);

const route = (() => {
  const fn = new Function("admin", "an", "json",
    praefixSrc[0] + "\n" + uuidSrc[0] + "\n" + bloc[0] + "\nreturn { q };");
  return (an) => {
    const filter = [];
    const q = {};
    for (const nom of ["select", "eq", "or", "in", "neq", "filter", "contains"])
      q[nom] = (...a) => { filter.push([nom, ...a]); return q; };
    const admin = { from: (t) => { filter.push(["from", t]); return q; } };
    let status = 200, body = null;
    const json = (o, s = 200) => { body = o; status = s; return { __json: true }; };
    const r = fn(admin, an, json);
    return { filter, status, body, geroutet: !!(r && r.q) };
  };
})();
const ors = (r) => r.filter.filter((c) => c[0] === "or").map((c) => c[1]);
// Der Filter, wie ihn index.ts VOR diesem Lot für ein gültiges Profil baute.
const ALT = (d) => `drole.eq.${d},droles.cs.{${d}}`;

const PRAEPARIERT = [
  "dispo:lohn,role.eq.mitarbeiter",
  "dispo:x),id.neq.00000000-0000-0000-0000-000000000000",
  "dispo:lohn,droles.cs.{chefin}",
  "dispo:{a,b}",
  'dispo:"lohn"',
  "dispo:lohn droles",
  "dispo:lohn.eq",
  "dispo:",
  "dispo:" + "x".repeat(61),
];

describe("C15 · 38-15 · der Block wurde gefunden", () => {
  it("die drei Stücke aus index.ts existieren", () => {
    expect(bloc).toBeTruthy();
    expect(praefixSrc).toBeTruthy();
    expect(uuidSrc).toBeTruthy();
  });
});

describe("C15 · 38-15 · ① heute gültige Adressen bleiben byte-gleich", () => {
  it("jedes Profil aus DROLE_ORDER und master: geroutet, role=disposition, dasselbe `or`", () => {
    for (const d of [...DROLE_ORDER, "master"]) {
      const r = route("dispo:" + d);
      expect(r.geroutet, d).toBe(true);
      expect(r.status, d).toBe(200);
      expect(ors(r), d).toEqual([ALT(d)]);
      expect(r.filter.filter((c) => c[0] === "eq").map((c) => c[1] + "=" + c[2])).toEqual(["aktiv=true", "role=disposition"]);
    }
  });
  it("auch ein unbekannter, aber wohlgeformter Name (dispo:GibtEsNicht) wird wie heute geroutet (trifft niemanden)", () => {
    const r = route("dispo:GibtEsNicht");
    expect(r.geroutet).toBe(true);
    expect(ors(r)).toEqual([ALT("GibtEsNicht")]);
  });
});

describe("C15 · 38-15 · ② ein präpariertes Token erweitert das `or` nicht mehr", () => {
  for (const an of PRAEPARIERT) {
    it(`${JSON.stringify(an).slice(0, 60)} → 400 „an: unbekanntes Format", kein Filter`, () => {
      const r = route(an);
      expect(r.geroutet, "die Adresse wurde geroutet: " + JSON.stringify(ors(r))).toBe(false);
      expect(r.status).toBe(400);
      expect(r.body).toEqual({ error: "an: unbekanntes Format" });
      expect(ors(r)).toEqual([]);
    });
  }
});

describe("C15 · 38-15 · ③ der Client urteilt gleich (eine Regel, zwei Seiten)", () => {
  it("DROLE_TOKEN in notifyForm.js ist wörtlich das Muster aus index.ts", () => {
    expect(F.DROLE_TOKEN, "notifyForm.js exportiert DROLE_TOKEN").toBeInstanceOf(RegExp);
    expect(TS).toContain("/" + F.DROLE_TOKEN.source + "/.test(drole)");
  });
  it("für jede Adresse: Client-Refus === Server-Refus (oder beide lassen durch)", () => {
    for (const an of [...PRAEPARIERT, ...DROLE_ORDER.map((d) => "dispo:" + d), "dispo", "ma:*", "dispo:GibtEsNicht"]) {
      const s = route(an);
      const c = F.notifyKoerperFehler(F.notifyKoerper({ an, titel: "t" }));
      expect(c, an).toBe(s.status === 400 ? s.body.error : null);
    }
  });
});

describe("C15 · 38-15 · ④ warum das leere Token zählt", () => {
  it("Postgres: jedes Array enthält die leere Menge — `droles.cs.{}` trifft jedes Dispo-Konto mit droles", async () => {
    const db = new PGlite();
    const r = (await db.query("select array['lohn']::text[] @> '{}'::text[] as a, array[]::text[] @> '{}'::text[] as b")).rows[0];
    await db.close();
    expect(r).toEqual({ a: true, b: true });
  });
});
