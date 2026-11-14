// ============================================================
//  A18 (42) · M2.a2-droits, 14.11.2026 — LA DEMANDE DE CORRECTION « feld »
//  PASSE SOUS LE DROIT « dateien », DERRIÈRE read_from["dokumente:korrektur_feld_recht"].
//
//  Règle : `dokumentAblage.korrekturAnfordern(id, { art: "feld" })`.
//   · AUS (défaut) : rien ne change — un profil de bureau sans « dateien » dépose encore ;
//   · EIN : un profil de bureau sans « dateien » est refusé (keine_berechtigung),
//     un profil qui l'a dépose ; « mitarbeiter » n'est pas un profil → la garde se tait ;
//     « kunde » ne bouge pas.
//  Mutant : retirer le `|| (a === FELD && …)` fait tomber ②.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

vi.mock("../../modules/notifications/repository.js", () => ({
  notificationsRepository: { async sendeAlle(l) { return l; }, async sende(n) { return n; } },
}));

const { MEM, setDemo } = await import("../../lib/storage.js");
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { setSchreibRechteAktuell } = await import("../../lib/roles.js");
const { schalterLeserSetzen } = await import("../../lib/schalterKarte.js");
const { dokumentAblage } = await import("../../lib/dokument/ablage.js");

const SCAN = { name: "P-scan-a18.pdf", type: "application/pdf", data: "data:application/pdf;base64,JVBERi0xLjQKQQ==" };
const ENG = { dateien: ["chefin"] };

async function papier() {
  setVerlaufAkteur({ name: "Anna Muster", drole: "chefin" });
  setSchreibRechteAktuell(null);
  const p = await dokumentAblage.papierLnAnlegen({ datei: SCAN, von: "Anna Muster" });
  expect(p.refus).toBeUndefined();
  return p.dokument.id;
}
async function anfrage(id, drole, art = "feld") {
  setVerlaufAkteur({ name: "Berta Muster", drole });
  setSchreibRechteAktuell(ENG);
  return dokumentAblage.korrekturAnfordern(id, { von: "Berta Muster", art, grund: "P-Pause stimmt nicht" });
}
const an = (ein) => schalterLeserSetzen(() => (ein ? { "dokumente:korrektur_feld_recht": "an" } : {}));

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });
afterEach(() => { schalterLeserSetzen(null); setSchreibRechteAktuell(null); setVerlaufAkteur(null); });

describe("A18 · korrekturAnfordern « feld » sous « dateien »", () => {
  it("① AUS : un profil sans « dateien » dépose encore (comme avant)", async () => {
    an(false);
    const r = await anfrage(await papier(), "teamleiter");
    expect(r.refus).toBeUndefined();
  });
  it("② EIN : un profil sans « dateien » est refusé", async () => {
    an(true);
    const r = await anfrage(await papier(), "teamleiter");
    expect(r.refus && r.refus.code).toBe("keine_berechtigung");
  });
  it("③ EIN : le profil qui a « dateien » dépose", async () => {
    an(true);
    const r = await anfrage(await papier(), "chefin");
    expect(r.refus).toBeUndefined();
  });
  it("④ EIN : « mitarbeiter » n'est pas un profil → la garde se tait", async () => {
    an(true);
    const r = await anfrage(await papier(), "mitarbeiter");
    expect(r.refus).toBeUndefined();
  });
  it("⑤ EIN : « kunde » ne bouge pas", async () => {
    an(true);
    const r = await anfrage(await papier(), "teamleiter", "kunde");
    expect(r.refus && r.refus.code).not.toBe("keine_berechtigung");
  });
});
