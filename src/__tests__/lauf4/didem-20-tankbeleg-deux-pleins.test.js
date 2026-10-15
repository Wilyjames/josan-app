// ============================================================
//  LAUF 4 · D-IDEM ⑳ · PORTE `kraftstoffRepository.tankbelegDirektAnlegen`
//  L'ACCUSATION CITAIT `src/modules/kraftstoff/repository.js:771` ET CETTE
//  LIGNE EST GARDÉE — depuis le 17.09.2026 (Gate Sweep ⑦), mot pour mot :
//  « LE MÊME JUSTIFICATIF, DÉPOSÉ DEUX FOIS, EST UN SEUL JUSTIFICATIF ».
//  MESURÉ : deux appels avec le MÊME `dateiId` → **un seul Beleg, même id**.
//  La garde est bonne.
//
//  ELLE NE POUVAIT SIMPLEMENT JAMAIS SE DÉCLENCHER DEPUIS L'ÉCRAN QUI
//  L'APPELLE. `BaustellenPostfach.jsx` frappe `const fileId = uid()` à CHAQUE
//  essai de dépôt : un nouvel essai présente un justificatif « neuf » aux yeux
//  de la porte. Et cet écran a trois maillons — Datei, Beleg, Zuordnung — dont
//  le DERNIER peut céder seul ; le commentaire de l'écran le dit lui-même
//  (« si la Zuordnung tombe, le Beleg EXISTE mais n'entre dans aucun dossier
//  de chantier — il se rattache à la main »). C'est exactement le moment où
//  l'on reprend le dépôt. Et le chantier payait alors son plein deux fois
//  dans `kraftstoffProBaustelle`.
//
//  DONC : CORRIGÉ, mais la ligne de l'accusation n'était pas celle du défaut.
//  Les deux gardes restent, et elles ne couvrent pas le même geste :
//   · `dateiId`             → le même FICHIER déposé par deux chemins ;
//   · `clientRequestId`     → le même ENVOI rejoué, quel que soit le fichier.
//
//  À blanc : MEM, mode démo, horloge réelle, aucun réseau, aucune base.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { sGet } from "../../lib/storage.js";
import { kraftstoffRepository } from "../../modules/kraftstoff/repository.js";
import { monde, somme } from "./_didem-banc.js";

const PORTE = "kraftstoffRepository.tankbelegDirektAnlegen";
const LIGNE = "src/modules/kraftstoff/repository.js:784";

const DEPOT = { belegBetrag: 120.5, note: "Tankstelle A5", akteur: "Anna",
  von: "2026-09-01", bis: "2026-09-30" };
const RUF = "ruf-tankbeleg-2026-09-postfach-01";

const belege = async () => ((await sGet("state:fuelreq", {})).belege) || [];

describe(`LAUF 4 · D-IDEM ⑳ · ${PORTE} — un plein payé deux fois`, () => {
  beforeEach(() => monde());

  it("① LA GARDE DU 17.09 EST VIVANTE : le même `dateiId` ne fait qu'un Beleg", async () => {
    const un = await kraftstoffRepository.tankbelegDirektAnlegen({ ...DEPOT, dateiId: "f-1" });
    const deux = await kraftstoffRepository.tankbelegDirektAnlegen({ ...DEPOT, dateiId: "f-1" });
    const b = await belege();
    expect(b.length, "même fichier, un seul justificatif").toBe(1);
    expect(deux.beleg.id, "et c'est le même").toBe(un.beleg.id);
  });

  it("② ET VOICI PAR OÙ ELLE NE VOIT RIEN : un nouvel essai, un `dateiId` neuf", async () => {
    // LE TÉMOIN DE L'ACCUSATION, gardé vivant. C'est le geste réel de l'écran :
    // le fichier est redéposé sous un id neuf avant que la porte soit appelée.
    await kraftstoffRepository.tankbelegDirektAnlegen({ ...DEPOT, dateiId: "f-essai-1" });
    await kraftstoffRepository.tankbelegDirektAnlegen({ ...DEPOT, dateiId: "f-essai-2" });
    const b = await belege();
    expect(b.length, `${PORTE} : ${b.length} Belege pour un seul plein`).toBe(2);
    expect(somme(b, "belegBetrag"), "et le chantier paie 241 € pour 120,50 €").toBe(241);
  });

  it("③ LA CORRECTION : la clef de l'ENVOI survit à l'essai", async () => {
    await kraftstoffRepository.tankbelegDirektAnlegen({ ...DEPOT, dateiId: "f-essai-1", clientRequestId: RUF });
    const deux = await kraftstoffRepository.tankbelegDirektAnlegen({ ...DEPOT, dateiId: "f-essai-2", clientRequestId: RUF });
    const b = await belege();
    expect(b.length, `${LIGNE} : ${b.length} Beleg pour un seul envoi`).toBe(1);
    expect(somme(b, "belegBetrag"), "et 120,50 € une seule fois").toBe(120.5);
    // L'APPELANT N'EST PAS REFUSÉ : il reçoit le Beleg, et l'écran enchaîne sur
    // `beleg.id` pour la Zuordnung — c'est la BONNE pièce qu'il rattache.
    expect(deux.beleg && deux.beleg.dateiId, "le premier dépôt fait foi").toBe("f-essai-1");
  });

  it("④ ET RIEN DE LÉGITIME N'EST REFUSÉ : deux pleins réels restent deux Belege", async () => {
    await kraftstoffRepository.tankbelegDirektAnlegen({ ...DEPOT, dateiId: "f-1", clientRequestId: `${RUF}-a` });
    await kraftstoffRepository.tankbelegDirektAnlegen({ ...DEPOT, dateiId: "f-2",
      belegBetrag: 80, clientRequestId: `${RUF}-b` });
    const b = await belege();
    expect(b.length, "deux dépôts voulus restent deux justificatifs").toBe(2);
    expect(somme(b, "belegBetrag"), "120,50 + 80").toBe(200.5);
  });
});
