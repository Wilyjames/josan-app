// ============================================================
//  30.10.2026 · K3-FIX-W1G-NOTFALL (Audit 01-B2, #20 6522711419) — NOTFALL,
//  PROBLEM UND ABSAGE DES MITARBEITERS LÄUTEN GLOCKE UND PUSH.
//   ① die drei Knöpfe der MA-App senden über `maMeldungSenden` (nicht nur Chat);
//   ② der Toast verspricht „informiert“ erst nach dem Erfolg;
//   ③ die Empfänger folgen `schreiben.plan` (role_permissions), kein Profil im Code;
//   ④ Notfall kritisch, Id je (Meldung × Profil), Fehler → false, nie Ausnahme.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { setRechteZeilen, setRechteKatalog } from "../../lib/rechteSpeicher.js";
import { DISPO_PLAN_SCHREIBT } from "../../lib/roles.js";
import * as M from "../../modules/notifications/maMeldung.js";
import { quelle } from "../_quelle.js";   // T36 MaPlan (train 36) : App.jsx + écrans sortis (src/__tests__/_quelle.js)

const APP = quelle();
const zeileMit = (s) => APP.split("\n").findIndex((l) => l.includes(s));
const block = (start, n) => APP.split("\n").slice(start, start + n).join("\n");

afterEach(() => { setRechteZeilen([]); setRechteKatalog(null); });

describe("① die drei Wege läuten die Glocke", () => {
  it("Notfall-Standort", () => {
    const i = zeileMit("NOTFALL-STANDORT von ${name}");
    expect(i).toBeGreaterThan(0);
    expect(block(i - 3, 6)).toMatch(/maMeldungSenden\(notificationsRepository,"notfall"/);
  });
  it("Problem melden", () => {
    const i = zeileMit("const sendProblem=");
    expect(block(i, 6)).toMatch(/maMeldungSenden\(notificationsRepository,"problem"/);
  });
  it("Absage", () => {
    const i = zeileMit("✋ ABSAGE · ${e.baustelle}");
    expect(block(i - 2, 5)).toMatch(/maMeldungSenden\(notificationsRepository,"absage"/);
  });
});

describe("② der Toast verspricht nur, was geschehen ist", () => {
  it("„informiert“ / „gesendet“ / „plant um“ nur im Erfolgszweig", () => {
    for (const s of ["Einsatzleitung & Cockpit sind informiert", "Standort an die Einsatzleitung gesendet", "die Einsatzleitung plant um"]) {
      const z = APP.split("\n")[zeileMit(s)];
      expect(z, s).toMatch(new RegExp("ok\\?toast\\(tt\\(\"[^\"]*" + s.replace(/[.*+?^${}()|[\]\\&]/g, "\\$&")));
    }
  });
});

describe("③ Empfänger aus den Rechten", () => {
  it("ohne Tabelle: der Standard des Bereichs plan", () => {
    expect(M.maMeldungEmpfaenger(null)).toEqual([...DISPO_PLAN_SCHREIBT].sort());
  });
  it("die Tabelle entscheidet: schreiben.plan nur Teamleiter → nur Teamleiter", () => {
    setRechteZeilen([{ rolle: "teamleiter", permission: "schreiben.plan" }, { rolle: "lohn", permission: "ansicht.lohn" }]);
    expect(M.maMeldungEmpfaenger(null)).toEqual(["teamleiter"]);
  });
  it("Recht allen entzogen → niemand, und kein Senden", async () => {
    setRechteKatalog(["schreiben.plan"]);
    setRechteZeilen([{ rolle: "lohn", permission: "ansicht.lohn" }]);
    expect(M.maMeldungEmpfaenger(null)).toEqual([]);
    const repo = { sendeAlle: async () => { throw new Error("darf nicht"); } };
    expect(await M.maMeldungSenden(repo, "notfall", { msgId: "m1", text: "x" })).toBe(false);
  });
  it("kein Profilname fest im Modul", () => {
    const q = readFileSync(new URL("../../modules/notifications/maMeldung.js", import.meta.url), "utf8")
      .split("\n").filter((l) => !l.trim().startsWith("//") && !l.trim().startsWith("*")).join("\n");
    expect(q).not.toMatch(/"(master|chefin|einsatzleiter|teamleiter|verwaltung)"/);
  });
});

describe("④ Form und Fehler", () => {
  it("Notfall kritisch, eine Glocke je Profil, Id abgeleitet, Ziel Mitteilungen", async () => {
    const gesendet = [];
    const repo = { sendeAlle: async (l) => { gesendet.push(...l); return l; } };
    const ok = await M.maMeldungSenden(repo, "notfall", { msgId: "m7", text: "🚨 NOTFALL-STANDORT von Test A: https://maps.google.com/?q=1,2" });
    expect(ok).toBe(true);
    expect(gesendet.map((n) => n.an)).toEqual(DISPO_PLAN_SCHREIBT.map((r) => "dispo:" + r).sort());
    for (const n of gesendet) {
      expect(n).toMatchObject({ typ: "ma_notfall", prioritaet: "kritisch", ziel: { view: "msgs" } });
      expect(n.id).toBe("ma-meldung:m7:" + n.an);
    }
  });
  it("Problem und Absage: wichtig", () => {
    for (const [a, typ] of [["problem", "ma_problem"], ["absage", "ma_absage"]])
      expect(M.maMeldungNotifs(a, { msgId: "m", text: "t", rollen: ["x"] })[0]).toMatchObject({ typ, prioritaet: "wichtig" });
  });
  it("Server- oder Netzfehler → false, keine Ausnahme", async () => {
    const repo = { sendeAlle: async () => { throw new Error("offline"); } };
    expect(await M.maMeldungSenden(repo, "absage", { msgId: "m", text: "t" })).toBe(false);
  });
  it("ohne Id, Text oder Art → nichts", () => {
    expect(M.maMeldungNotifs("notfall", { text: "t", rollen: ["x"] })).toEqual([]);
    expect(M.maMeldungNotifs("notfall", { msgId: "m", text: " ", rollen: ["x"] })).toEqual([]);
    expect(M.maMeldungNotifs("anders", { msgId: "m", text: "t", rollen: ["x"] })).toEqual([]);
  });
});
