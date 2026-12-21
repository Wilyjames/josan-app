// ============================================================
//  AUDIT MÉTIER ba-13 · FAUTE-ln-01 — « per WhatsApp erhalten ✓ » sur un
//  écran périmé effaçait un refus : alsErhalten n'appelait pas la garde
//  P062-1 (inzwischenEntschieden) que portent akzeptieren et ablehnen.
//  CORRECTION SOUS INTERRUPTEUR `read_from["ln.als_erhalten_p062"] = "an"`
//  (docs/schalter/ln.als_erhalten_p062.md). AN : le geste périmé est arrêté.
//  AUS (absent, l'état de prod) : comportement d'aujourd'hui, prouvé ici.
//  DONNÉES INVENTÉES : « Mainz », « Anna Weber ».
// ============================================================
import { it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { lnRepository } from "../../modules/ln/repository.js";
import { lnManagementRepository } from "../../modules/ln/managementRepository.js";

const K = "19.10-25.10.26|0|0";
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); _readFromFuerBank(null); setVerlaufAkteur({ name: "Test", rolle: "Administrator" }); });
afterEach(() => { _readFromFuerBank(null); });

async function zweiOnglets() {
  await lnRepository.einreichen({ key: K, fileId: "f1", fname: "LN.pdf", wer: "Anna Weber", baustelle: "Mainz" });
  const alt = (await lnRepository.list())[K];                       // onglet B : lu AVANT le refus
  await lnManagementRepository.ablehnen({ key: K, rec: alt, grundId: "unleserlich", akteur: "LNB", baustelle: "Mainz", wer: "Anna Weber" }); // onglet A refuse
  let fehler = null;
  try { await lnManagementRepository.alsErhalten({ key: K, rec: alt, akteur: "LNB", baustelle: "Mainz", wer: "Anna Weber" }); }
  catch (e) { fehler = e; }
  return { fehler, nach: (await lnRepository.list())[K] };
}

it("ln-01 · AN : alsErhalten sur un écran d'avant le refus est refusé (P062-1)", async () => {
  _readFromFuerBank({ "ln.als_erhalten_p062": "an" });
  const { fehler, nach } = await zweiOnglets();
  expect(fehler ? String(fehler.message) : `aucune erreur, st=${nach.st}`).toMatch(/Inzwischen entschieden/);
  expect(nach.st, "le refus reste").toBe("abgelehnt");
});

it("ln-01 · AUS : comportement d'aujourd'hui, inchangé (constat d'origine)", async () => {
  const { fehler, nach } = await zweiOnglets();
  expect(fehler).toBe(null);
  expect(nach.st).toBe("whatsapp");
});

it("ln-01 · AN : un écran à jour marque toujours le LN reçu", async () => {
  _readFromFuerBank({ "ln.als_erhalten_p062": "an" });
  await lnRepository.einreichen({ key: K, fileId: "f1", fname: "LN.pdf", wer: "Anna Weber", baustelle: "Mainz" });
  const r = await lnManagementRepository.alsErhalten({ key: K, rec: (await lnRepository.list())[K], akteur: "LNB", baustelle: "Mainz", wer: "Anna Weber" });
  expect(r.rec.st).toBe("whatsapp");
});

it("ln-01 · témoin : akzeptieren sur le même écran périmé est refusé", async () => {
  await lnRepository.einreichen({ key: K, fileId: "f1", fname: "LN.pdf", wer: "Anna Weber", baustelle: "Mainz" });
  const alt = (await lnRepository.list())[K];
  await lnManagementRepository.ablehnen({ key: K, rec: alt, grundId: "unleserlich", akteur: "LNB", baustelle: "Mainz", wer: "Anna Weber" });
  await expect(lnManagementRepository.akzeptieren({ key: K, rec: alt, akteur: "LNB" })).rejects.toThrow(/Inzwischen entschieden/);
});
