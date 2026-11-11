// revue 11.11 (F16) : la version d'une Audit-Mappe nomme une personne, jamais une adresse e-mail.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { auditMappeRepository as REPO } from "../../data/repositories/auditMappe.js";

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; });
afterEach(() => { setVerlaufAkteur(null); setDemo(false); });

describe("Audit-Mappe · versionen[].von", () => {
  it("session qui ne porte qu'une adresse : aucune adresse écrite", async () => {
    setVerlaufAkteur({ email: "pruefer@beispiel.test", drole: "qm" });
    const r = await REPO.anlegen({ titel: "Bank F16", jetzt: "2026-10-01T08:00:00.000Z" });
    expect(r.art).toBe("angelegt");
    expect(JSON.stringify(r.mappe.versionen)).not.toContain("@");
  });
  it("un `von` passé en adresse cède au nom de la session", async () => {
    setVerlaufAkteur({ name: "Quentin Prüfer", drole: "qm" });
    const r = await REPO.anlegen({ titel: "Bank F16b", von: "pruefer@beispiel.test", jetzt: "2026-10-01T08:00:00.000Z" });
    expect(r.mappe.versionen[0].von).toBe("Quentin Prüfer");
  });
  it("témoin : le nom de la session reste écrit tel quel", async () => {
    setVerlaufAkteur({ name: "Quentin Prüfer", drole: "qm" });
    const r = await REPO.anlegen({ titel: "Bank F16c", jetzt: "2026-10-01T08:00:00.000Z" });
    expect(r.mappe.versionen[0].von).toBe("Quentin Prüfer");
  });
});
