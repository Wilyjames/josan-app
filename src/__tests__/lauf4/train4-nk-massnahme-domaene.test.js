// ============================================================
//  LAUF 4 · TÉMOIN — LA GARDE DES NICHTKONFORMITÄTEN LIT SES QUATRE DOMAINES
//  (18.10.2026, train 4 ; le même geste que QM2 du 01.10, un domaine plus loin).
//
//  La matrice porte QUATRE domaines pour ce registre, à listes voulues :
//  signaler (quinze), évaluer (qm + direction), MESURES erfassen & melden
//  (+ einsatzleiter), clore (direction seule — « le Qualitätsmanagement ne
//  doit PAS clore », cloisonnement écrit au matin du 01.10). QM2 avait appris
//  à la garde les domaines un et quatre ; le troisième restait ignoré : la
//  mesure immédiate d'un Einsatzleiter sur son chantier était refusée au
//  domaine « évaluer » (mesuré par la course 5, geste B03 du 15.12).
// ============================================================
import { describe, it, expect } from "vitest";
import { nichtkonformitaetenRepository } from "../../lib/audit/nichtkonformitaeten.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { afterEach } from "vitest";

afterEach(() => setVerlaufAkteur(null));

async function nkPoser() {
  setVerlaufAkteur({ name: "Melder Essai", drole: "einsatzleiter" });
  const r = await nichtkonformitaetenRepository.erfassen({
    herkunft: "kontrolle", herkunftRef: "kb-temoin",
    ziel: { art: "baustelle", id: "B-Temoin" },
    titel: "NK Témoin " + Math.random().toString(36).slice(2, 7),
    beschreibung: "LAUF 4, témoin domaine mesures",
    von: "Melder Essai", drole: "einsatzleiter" });
  expect(r && r.nichtkonformitaet, "le décor doit pouvoir signaler").toBeTruthy();
  return r.nichtkonformitaet.id;
}

const als = (drole) => setVerlaufAkteur({ name: "Essai " + drole, drole });

describe("train 4 · les mesures d'une Nichtkonformität vivent dans LEUR domaine", () => {
  it("l'Einsatzleiter pose sa mesure immédiate : c'est le cas pour lequel sa liste le nomme", async () => {
    const id = await nkPoser();
    als("einsatzleiter");
    const r = await nichtkonformitaetenRepository.sofortmassnahme({
      id, text: "Bereich abgesperrt", von: "Essai einsatzleiter", drole: "einsatzleiter" });
    expect(r.refus, r.refus && r.refus.code).toBeUndefined();
    expect(r.nichtkonformitaet.sofortmassnahme.text).toBe("Bereich abgesperrt");
  });

  it("le QM pose et retire une mesure corrective, comme hier", async () => {
    const id = await nkPoser();
    als("qm");
    const r = await nichtkonformitaetenRepository.massnahmeHinzufuegen({
      id, text: "Schulung ansetzen", verantwortlich: "QM", frist: "2026-10-30",
      von: "Essai qm", drole: "qm" });
    expect(r.refus, r.refus && r.refus.code).toBeUndefined();
  });

  it("un profil hors liste reste refusé : statistiker ne pose pas de mesure", async () => {
    const id = await nkPoser();
    als("statistiker");
    const r = await nichtkonformitaetenRepository.sofortmassnahme({
      id, text: "essai interdit", von: "Essai statistiker", drole: "statistiker" });
    expect(r.refus && r.refus.code).toBe("keine_berechtigung");
  });

  it("et le cloisonnement du 01.10 TIENT : le QM ne clôt toujours pas", async () => {
    const id = await nkPoser();
    als("qm");
    const r = await nichtkonformitaetenRepository.schliessen({
      id, text: "essai interdit", von: "Essai qm", drole: "qm" });
    expect(r.refus && r.refus.code, "QM ne doit PAS clore — la décision écrite de QM2").toBe("keine_berechtigung");
  });
});
