// ============================================================
//  AUDIT MÉTIER ba-13 · FAUTE-ln-07 — « Datei wiederherstellen » raccroche
//  l'ANCIEN fichier mais garde la Prüfung du NOUVEAU : le Sakra dépose f1
//  (non jugé), le LN-Manager dépose lui-même f2 (« LN selbst hochladen »,
//  f1 part à la corbeille), accepte f2, puis la
//  corbeille rend f1 : le Nachweis porte f1, « geprüft », alors que
//  personne n'a jamais jugé f1. Banc ROUGE.
//  DONNÉES INVENTÉES : « Mainz », « Anna Weber ».
// ============================================================
import { it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { lnRepository } from "../../modules/ln/repository.js";
import { lnManagementRepository } from "../../modules/ln/managementRepository.js";
import { lnRecAkzeptiert } from "../../modules/ln/logic.js";

const K = "19.10-25.10.26|0|0";
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setVerlaufAkteur({ name: "Test", rolle: "Administrator" }); });

it("ln-07 · le fichier rendu par la corbeille n'hérite pas de la Prüfung d'un autre fichier", async () => {
  await lnRepository.einreichen({ key: K, fileId: "f1", fname: "alt.pdf", wer: "Anna Weber", baustelle: "Mainz" });
  await lnManagementRepository.lnHochladen({ key: K, fileId: "f2", fname: "neu.pdf", akteur: "LNB", baustelle: "Mainz" });
  const vor = (await lnRepository.list())[K];
  expect(vor.fileId).toBe("f2");
  expect(vor.dateiPapierkorb && vor.dateiPapierkorb.fileId, "f1 est à la corbeille").toBe("f1");
  await lnManagementRepository.akzeptieren({ key: K, rec: vor, akteur: "LNB" });           // f2 est jugé
  const geprueft = (await lnRepository.list())[K];
  const r = await lnManagementRepository.dateiWiederherstellen({ key: K, rec: geprueft, akteur: "LNB", baustelle: "Mainz" });
  expect(r.rec.fileId).toBe("f1");
  expect(`fileId=${r.rec.fileId}, st=${r.rec.st}, akzeptiert=${lnRecAkzeptiert(r.rec)}`, "f1 n'a jamais été jugé").toMatch(/akzeptiert=false/);
});
