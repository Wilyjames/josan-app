// REV-LN 1111 · docs/REVUE-1111/22-ln.md (b), mod-ln 3 « à décider » — `neuZuordnen` sur un jour cible
// ABGELEHNT écrasait le rec refusé : sa pièce (fileId) quittait le LN sans corbeille ni trace.
// Tranché (PROTOCOLE §7 « on archive » ; doctrine de dateiLoeschen : une pièce qui porte une preuve va à la
// CORBEILLE, jamais au néant) : le déplacement reste permis (c'est souvent la correction attendue), la pièce
// refusée du jour cible va au Papierkorb du rec déplacé et le Verlauf la nomme.
import { it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../lib/verlauf.js";
import { lnRepository } from "../../modules/ln/repository.js";
import { lnManagementRepository } from "../../modules/ln/managementRepository.js";

const TAG = "01.09-07.09.26";
const K = (d) => `${TAG}|0|${d}`;
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setVerlaufAkteur({ name: "LNB", rolle: "Administrator" }); });

it("la pièce refusée du jour cible va à la corbeille, le déplacement passe", async () => {
  await lnRepository.einreichen({ key: K(0), fileId: "fA", fname: "A.pdf", wer: "Sakra" });
  await lnRepository.einreichen({ key: K(1), fileId: "fB", fname: "B.pdf", wer: "Sakra" });
  let ln = await lnRepository.list();
  await lnManagementRepository.ablehnen({ key: K(1), rec: ln[K(1)], grundId: "unleserlich", akteur: "LNB" });
  ln = await lnRepository.list();
  await lnManagementRepository.neuZuordnen({ vonKey: K(0), zielKey: K(1), rec: ln[K(0)], akteur: "LNB" });
  const nach = (await lnRepository.list())[K(1)];
  expect(nach.fileId).toBe("fA");
  expect(nach.dateiPapierkorb && nach.dateiPapierkorb.fileId).toBe("fB");
  const v = (await verlaufListe()).find((e) => e.aktion === "ln_neu_zugeordnet");
  expect(v && v.details && v.details.zielErsetzt).toMatchObject({ fileId: "fB", st: "abgelehnt" });
});

it("cible vide : rien ne change (pas de billet de corbeille inventé)", async () => {
  await lnRepository.einreichen({ key: K(0), fileId: "fA", fname: "A.pdf", wer: "Sakra" });
  const ln = await lnRepository.list();
  await lnManagementRepository.neuZuordnen({ vonKey: K(0), zielKey: K(2), rec: ln[K(0)], akteur: "LNB" });
  const nach = (await lnRepository.list())[K(2)];
  expect(nach.fileId).toBe("fA");
  expect(nach.dateiPapierkorb || null).toBe(null);
});
