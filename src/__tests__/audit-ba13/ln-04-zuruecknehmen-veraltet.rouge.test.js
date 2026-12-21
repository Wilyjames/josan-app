// ============================================================
//  AUDIT MÉTIER ba-13 · FAUTE-ln-04 — « Entscheidung zurücknehmen » juge
//  l'acceptation sur le rec DE L'ÉCRAN (`alt = rec || ln[key]`), sans la
//  garde P062-1. Onglet B (montre « geprüft ») ; onglet A refuse le LN ;
//  B reprend l'acceptation : le refus est écrasé par « hochgeladen » (à
//  prüfen), sans un mot. Banc ROUGE.
//  DONNÉES INVENTÉES : « Mainz », « Anna Weber ».
// ============================================================
import { it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { lnRepository } from "../../modules/ln/repository.js";
import { lnManagementRepository } from "../../modules/ln/managementRepository.js";

const K = "19.10-25.10.26|0|0";
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setVerlaufAkteur({ name: "Test", rolle: "Administrator" }); });

it("ln-04 · reprendre une acceptation sur un écran d'avant le refus ne défait pas le refus", async () => {
  await lnRepository.einreichen({ key: K, fileId: "f1", fname: "LN.pdf", wer: "Anna Weber", baustelle: "Mainz" });
  await lnManagementRepository.akzeptieren({ key: K, rec: (await lnRepository.list())[K], akteur: "LNB" });
  const altB = (await lnRepository.list())[K];                         // onglet B : « geprüft »
  expect(altB.st).toBe("geprueft");
  await lnManagementRepository.ablehnen({ key: K, rec: altB, grundId: "unleserlich", akteur: "LNB", baustelle: "Mainz", wer: "Anna Weber" }); // onglet A
  expect((await lnRepository.list())[K].st).toBe("abgelehnt");
  let fehler = null;
  try { await lnManagementRepository.akzeptanzZuruecknehmen({ key: K, rec: altB, grund: "Versehen", akteur: "LNB", rolle: "lnb", baustelle: "Mainz", wer: "Anna Weber" }); }
  catch (e) { fehler = e; }
  const nach = (await lnRepository.list())[K];
  expect(fehler ? String(fehler.message) : `écrit, st=${nach.st}`, "refus P062-1, ou le refus reste").toMatch(/Inzwischen entschieden|st=abgelehnt/);
  expect(nach.st, "le refus de l'onglet A reste").toBe("abgelehnt");
});
