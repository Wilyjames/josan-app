// ============================================================
//  AUDIT MÉTIER ba-16 (12.11.2026) — banc de FAUTE-MA-02 (rouge avant, vert après).
//  (MA-01, corrigé sur m1/fix-ma01-1112 : une Übergabe déjà REFUSÉE, répondue ensuite « voll » (2e appareil,
//    onglet resté ouvert), ne lève aucune erreur : la porte rend l'écriture refusée
//    en silence (repository.js:1234) et l'écran affiche « Empfang bestätigt —
//    alles angenommen ✓ » (MaterialBlattUebergabe.jsx:58-60). La fiche V10 promet
//    pourtant « la porte refuse tout second passage (Diese Übergabe wurde bereits beantwortet) ».)
//  FAUTE-MA-02 : la porte ne vérifie pas que celui qui répond est le destinataire :
//    un collègue peut refuser (et renvoyer au Lager) la remise d'un autre.
//  CORRIGÉ ICI : MA-02 (m1/fix-ma02-1112) sous l'interrupteur client read_from["material:uebergabe_nur_empfaenger"]="an"
//    (AUS par défaut : comportement d'avant, prouvé ci-dessous).
//  Magasin en mémoire (setDemo), aucun réseau. Noms inventés.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { materialRepository } from "../../modules/material/repository.js";
import { _resetDemo } from "../../modules/notifications/repository.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { UEBERGABE_NUR_EMPFAENGER } from "../../modules/material/repository.js";

const BS = "AUDIT-BA16-BS";
const RECHT = { rolle: "material" };
beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false); _resetDemo(); _readFromFuerBank(null);
  setVerlaufAkteur({ name: "P-Audit-Lager", rolle: "Material", drole: "material" });
});
async function abgelegt() {
  const art = await materialRepository.inventarSpeichern({ ...RECHT, name: "AUDIT-BA16-Bake", kategorie: "absperrung", einheit: "Stück", bestand: 10, mindest: 0, preis: 10 });
  const a = await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe", menge: 4, baustelle: BS, wer: "Lager",
    empfaenger: "P-Audit-Anna", empfaengerId: "p-anna", uebergabeArt: "depot" });
  return a.id;
}

describe("FAUTE-MA-02 · seul le destinataire répond à sa remise (interrupteur EIN)", () => {
  it("un collègue refuse la remise d'Anna : refusé, rien n'est écrit", async () => {
    _readFromFuerBank({ [UEBERGABE_NUR_EMPFAENGER]: "an" });
    const id = await abgelegt();
    await expect(materialRepository.uebergabeBestaetigen(id, "P-Audit-Bert", { annahme: "abgelehnt", notiz: "x" })).rejects.toThrow(/nicht für dich/);
    const b = (await materialRepository.uebersicht()).bewegungen.find((x) => x.id === id);
    expect(b.annahme || null).toBeNull();
  });
  it("le destinataire, lui, répond (nom à la casse près)", async () => {
    _readFromFuerBank({ [UEBERGABE_NUR_EMPFAENGER]: "an" });
    const id = await abgelegt();
    const r = await materialRepository.uebergabeBestaetigen(id, "p-audit-anna", { annahme: "voll" });
    expect(r.annahme).toBe("voll");
  });
});

describe("FAUTE-MA-02 · AUS (défaut, et toute autre valeur) : IDENTIQUE à avant", () => {
  for (const karte of [null, { [UEBERGABE_NUR_EMPFAENGER]: "ein" }]) {
    it(`carte ${JSON.stringify(karte)} : la réponse d'un collègue passe comme aujourd'hui`, async () => {
      _readFromFuerBank(karte);
      const id = await abgelegt();
      const r = await materialRepository.uebergabeBestaetigen(id, "P-Audit-Bert", { annahme: "abgelehnt", notiz: "x" });
      expect({ annahme: r.annahme, von: r.empfangBestaetigtVon }).toEqual({ annahme: "abgelehnt", von: "P-Audit-Bert" });
    });
  }
});
