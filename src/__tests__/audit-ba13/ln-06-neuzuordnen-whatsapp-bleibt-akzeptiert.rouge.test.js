// ============================================================
//  AUDIT MÉTIER ba-13 · FAUTE-ln-06 — « neu zuordnen » d'un LN marqué
//  « per WhatsApp erhalten » le porte ACCEPTÉ sur l'autre chantier.
//  Le contrat de la porte (managementRepository.js, en-tête de neuZuordnen)
//  dit : « Le statut redevient à prüfen ». Le code garde « whatsapp » —
//  qui compte comme accepté (LN_AKZEPTIERT_ST) : le chantier CIBLE reçoit
//  un LN accepté que personne n'a jugé pour lui. « geprüft », lui, redevient
//  bien « hochgeladen » (témoin). Banc ROUGE.
//  DONNÉES INVENTÉES : « Mainz », « Worms », « Anna Weber ».
// ============================================================
import { it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { lnRepository } from "../../modules/ln/repository.js";
import { lnManagementRepository } from "../../modules/ln/managementRepository.js";
import { lnRecAkzeptiert } from "../../modules/ln/logic.js";

const VON = "19.10-25.10.26|0|0", ZIEL = "19.10-25.10.26|1|0";
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setVerlaufAkteur({ name: "Test", rolle: "Administrator" }); });

async function umhaengen(geste) {
  await lnRepository.einreichen({ key: VON, fileId: "f1", fname: "LN.pdf", wer: "Anna Weber", baustelle: "Mainz" });
  await geste((await lnRepository.list())[VON]);
  const rec = (await lnRepository.list())[VON];
  const r = await lnManagementRepository.neuZuordnen({ vonKey: VON, zielKey: ZIEL, rec, akteur: "LNB", vonBaustelle: "Mainz", zielBaustelle: "Worms" });
  return r.ln[ZIEL];
}

it("ln-06 · un LN « WhatsApp erhalten » déplacé vers un autre chantier y redevient à prüfen", async () => {
  const ziel = await umhaengen((rec) => lnManagementRepository.alsErhalten({ key: VON, rec, akteur: "LNB", baustelle: "Mainz", wer: "Anna Weber" }));
  expect(`st=${ziel.st}, akzeptiert=${lnRecAkzeptiert(ziel)}`, "le chantier cible n'hérite pas de l'acceptation").toBe("st=hochgeladen, akzeptiert=false");
});

it("ln-06 · témoin : un LN geprüft déplacé redevient hochgeladen", async () => {
  const ziel = await umhaengen((rec) => lnManagementRepository.akzeptieren({ key: VON, rec, akteur: "LNB" }));
  expect(`st=${ziel.st}, akzeptiert=${lnRecAkzeptiert(ziel)}`).toBe("st=hochgeladen, akzeptiert=false");
});
