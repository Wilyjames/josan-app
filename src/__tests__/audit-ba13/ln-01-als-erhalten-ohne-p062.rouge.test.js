// ============================================================
//  AUDIT MÉTIER ba-13 · FAUTE-ln-01 — « per WhatsApp erhalten ✓ » sur un
//  écran périmé efface un refus. alsErhalten n'appelle pas la garde P062-1
//  (inzwischenEntschieden) que portent akzeptieren et ablehnen : un second
//  onglet ouvert AVANT le refus pose st « whatsapp » (= accepté) par-dessus
//  « abgelehnt », sans un mot. Banc ROUGE : il attend le refus P062-1.
//  DONNÉES INVENTÉES : « Mainz », « Anna Weber ».
// ============================================================
import { it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { lnRepository } from "../../modules/ln/repository.js";
import { lnManagementRepository } from "../../modules/ln/managementRepository.js";

const K = "19.10-25.10.26|0|0";
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setVerlaufAkteur({ name: "Test", rolle: "Administrator" }); });

it("ln-01 · alsErhalten sur un écran d'avant le refus est refusé (P062-1)", async () => {
  await lnRepository.einreichen({ key: K, fileId: "f1", fname: "LN.pdf", wer: "Anna Weber", baustelle: "Mainz" });
  const alt = (await lnRepository.list())[K];                       // onglet B : lu AVANT le refus
  await lnManagementRepository.ablehnen({ key: K, rec: alt, grundId: "unleserlich", akteur: "LNB", baustelle: "Mainz", wer: "Anna Weber" }); // onglet A refuse
  expect((await lnRepository.list())[K].st).toBe("abgelehnt");
  let fehler = null;
  try { await lnManagementRepository.alsErhalten({ key: K, rec: alt, akteur: "LNB", baustelle: "Mainz", wer: "Anna Weber" }); }
  catch (e) { fehler = e; }
  const nach = (await lnRepository.list())[K];
  expect(fehler ? String(fehler.message) : `aucune erreur, st=${nach.st}`, "le geste périmé est arrêté comme akzeptieren/ablehnen").toMatch(/Inzwischen entschieden/);
  expect(nach.st, "le refus reste").toBe("abgelehnt");
});

it("ln-01 · témoin : akzeptieren sur le même écran périmé est bien refusé", async () => {
  await lnRepository.einreichen({ key: K, fileId: "f1", fname: "LN.pdf", wer: "Anna Weber", baustelle: "Mainz" });
  const alt = (await lnRepository.list())[K];
  await lnManagementRepository.ablehnen({ key: K, rec: alt, grundId: "unleserlich", akteur: "LNB", baustelle: "Mainz", wer: "Anna Weber" });
  await expect(lnManagementRepository.akzeptieren({ key: K, rec: alt, akteur: "LNB" })).rejects.toThrow(/Inzwischen entschieden/);
  expect((await lnRepository.list())[K].st).toBe("abgelehnt");
});
