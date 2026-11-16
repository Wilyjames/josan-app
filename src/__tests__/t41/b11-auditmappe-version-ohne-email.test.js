// ============================================================
//  14.11.2026 · TRAIN 41 · B11 (F16) — UNE VERSION D'AUDIT-MAPPE NOMME LA
//  PERSONNE, JAMAIS SON ADRESSE E-MAIL.
//
//  LE DÉFAUT. `handelnde()` prenait la première valeur venue pour `von` : si la
//  session ne portait qu'une adresse, l'adresse partait dans
//  `mappe.versionen[].von`, et une Mappe montrée à un auditeur exposait alors
//  l'adresse de la personne qui l'avait préparée. Une Mappe est une pièce :
//  rien ne s'en efface, donc l'adresse y restait.
//
//  CE QUI EST ATTENDU. Un NOM, ou rien. Une valeur qui porte « @ » n'est pas un
//  nom : on passe à la source suivante (le `von` donné, puis le nom de la
//  session), et faute de nom on écrit `null`.
//
//  CE QUI N'EST PAS TOUCHÉ. Les données DÉJÀ écrites : on ne réécrit pas
//  l'histoire d'une pièce d'audit.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { auditMappeRepository as REPO } from "../../data/repositories/auditMappe.js";

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; });
afterEach(() => { setVerlaufAkteur(null); setDemo(false); });

describe("B11 · Audit-Mappe : versionen[].von", () => {
  it("session qui ne porte qu'une adresse : aucune adresse écrite dans les versions", async () => {
    setVerlaufAkteur({ email: "pruefer@beispiel.test", drole: "qm" });
    const r = await REPO.anlegen({ titel: "Bank B11", jetzt: "2026-10-01T08:00:00.000Z" });
    expect(r.art).toBe("angelegt");
    expect(JSON.stringify(r.mappe.versionen)).not.toContain("@");
  });

  it("un `von` passé en adresse cède au nom de la session", async () => {
    setVerlaufAkteur({ name: "QM Pruefer", drole: "qm" });
    const r = await REPO.anlegen({ titel: "Bank B11b", von: "pruefer@beispiel.test", jetzt: "2026-10-01T08:00:00.000Z" });
    expect(r.mappe.versionen[0].von).toBe("QM Pruefer");
  });

  it("témoin : le nom de la session reste écrit tel quel", async () => {
    setVerlaufAkteur({ name: "QM Pruefer", drole: "qm" });
    const r = await REPO.anlegen({ titel: "Bank B11c", jetzt: "2026-10-01T08:00:00.000Z" });
    expect(r.mappe.versionen[0].von).toBe("QM Pruefer");
  });
});
