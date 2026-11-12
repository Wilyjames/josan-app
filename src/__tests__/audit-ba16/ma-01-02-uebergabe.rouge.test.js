// ============================================================
//  AUDIT MÉTIER ba-16 (12.11.2026) — bancs ROUGES, aucun correctif ici.
//  FAUTE-MA-01 : une Übergabe déjà REFUSÉE, répondue ensuite « voll » (2e appareil,
//    onglet resté ouvert), ne lève aucune erreur : la porte rend l'écriture refusée
//    en silence (repository.js:1234) et l'écran affiche « Empfang bestätigt —
//    alles angenommen ✓ » (MaterialBlattUebergabe.jsx:58-60). La fiche V10 promet
//    pourtant « la porte refuse tout second passage (Diese Übergabe wurde bereits beantwortet) ».
//  FAUTE-MA-02 : la porte ne vérifie pas que celui qui répond est le destinataire :
//    un collègue peut refuser (et renvoyer au Lager) la remise d'un autre.
//  Magasin en mémoire (setDemo), aucun réseau. Noms inventés.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { materialRepository } from "../../modules/material/repository.js";
import { _resetDemo } from "../../modules/notifications/repository.js";

const BS = "AUDIT-BA16-BS";
const RECHT = { rolle: "material" };
beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false); _resetDemo();
  setVerlaufAkteur({ name: "P-Audit-Lager", rolle: "Material", drole: "material" });
});
async function abgelegt() {
  const art = await materialRepository.inventarSpeichern({ ...RECHT, name: "AUDIT-BA16-Bake", kategorie: "absperrung", einheit: "Stück", bestand: 10, mindest: 0, preis: 10 });
  const a = await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe", menge: 4, baustelle: BS, wer: "Lager",
    empfaenger: "P-Audit-Anna", empfaengerId: "p-anna", uebergabeArt: "depot" });
  return a.id;
}

describe("FAUTE-MA-01 · une réponse CONTRAIRE à une Übergabe déjà refusée doit être refusée", () => {
  it("abgelehnt puis voll : la 2e réponse lève une erreur (aujourd'hui : rend l'écriture refusée, sans erreur)", async () => {
    const id = await abgelegt();
    await materialRepository.uebergabeBestaetigen(id, "P-Audit-Anna", { annahme: "abgelehnt", notiz: "lag nicht da" });
    await expect(materialRepository.uebergabeBestaetigen(id, "P-Audit-Anna", { annahme: "voll" })).rejects.toThrow(/beantwortet/);
  });
});

describe("FAUTE-MA-02 · seul le destinataire répond à sa remise", () => {
  it("un collègue refuse la remise d'Anna : refusé (aujourd'hui : accepté, signé du collègue)", async () => {
    const id = await abgelegt();
    await expect(materialRepository.uebergabeBestaetigen(id, "P-Audit-Bert", { annahme: "abgelehnt", notiz: "x" })).rejects.toThrow();
    const b = (await materialRepository.uebersicht()).bewegungen.find((x) => x.id === id);
    expect(b.annahme || null).toBeNull();
  });
});
