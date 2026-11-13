// ============================================================
//  AUDIT MÉTIER ba-13 · FAUTE-ln-03 — « per WhatsApp erhalten ✓ » recopie le
//  rec DE L'ÉCRAN. Le Sakra a entre-temps déposé un NOUVEAU fichier : le
//  geste remet l'ANCIEN en place, marqué reçu, et le nouveau disparaît du
//  Nachweis. akzeptieren et ablehnen refusent (« Der Nachweis wurde
//  inzwischen ersetzt », MOD-LN 1111 · 6) ; alsErhalten n'a pas ce contrôle.
//  Banc ROUGE. DONNÉES INVENTÉES : « Mainz », « Anna Weber ».
// ============================================================
import { it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { lnRepository } from "../../modules/ln/repository.js";
import { lnManagementRepository } from "../../modules/ln/managementRepository.js";

const K = "19.10-25.10.26|0|0";
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setVerlaufAkteur({ name: "Test", rolle: "Administrator" }); });

async function lage() {
  await lnRepository.einreichen({ key: K, fileId: "f1", fname: "alt.pdf", wer: "Anna Weber", baustelle: "Mainz" });
  const alt = (await lnRepository.list())[K];                        // l'écran du LN-Manager
  await lnRepository.einreichen({ key: K, fileId: "f2", fname: "neu.pdf", wer: "Anna Weber", baustelle: "Mainz" }); // le Sakra remplace
  expect((await lnRepository.list())[K].fileId, "le nouveau fichier est en place").toBe("f2");
  return alt;
}

it("ln-03 · alsErhalten sur un écran d'avant le remplacement ne remet pas l'ancien fichier", async () => {
  const alt = await lage();
  let fehler = null;
  try { await lnManagementRepository.alsErhalten({ key: K, rec: alt, akteur: "LNB", baustelle: "Mainz", wer: "Anna Weber" }); }
  catch (e) { fehler = e; }
  const nach = (await lnRepository.list())[K];
  expect(fehler ? "refusé" : `écrit, fileId=${nach.fileId}`, "refus, ou le nouveau fichier reste").toMatch(/refusé|fileId=f2/);
  expect(nach.fileId, "le Nachweis porte le fichier du Sakra").toBe("f2");
});

it("ln-03 · témoin : akzeptieren sur le même écran est refusé", async () => {
  const alt = await lage();
  await expect(lnManagementRepository.akzeptieren({ key: K, rec: alt, akteur: "LNB" })).rejects.toThrow(/inzwischen ersetzt/);
  expect((await lnRepository.list())[K].fileId).toBe("f2");
});
