// ============================================================
//  AUDIT MÉTIER 12.11.2026 · FAUTE-lohn-03 (M1.ba-17) — BANC ROUGE, ne corrige rien.
//  Stammdaten › Mitarbeiter entfernen écrit au Verlauf `{ domaene: "stammdaten", aktion: "mitarbeiter_entfernt",
//  details: { …, stundenlohn: sd.loehne[id].std } }` (StammdatenSchirm.jsx:504) dès que celui qui retire a les taux
//  chargés (master, chefin). Ce taux INDIVIDUEL échappe aux deux masques :
//   · client `gehaltMaskieren` (verlauf/lohnMaske.js) : l'action n'est pas dans STUNDENSATZ_AKTIONEN et la clé
//     `stundenlohn` n'est pas dans SATZ_DETAILS → même interrupteur `verlauf:lohnsatz_maske` AN, le TL la lit ;
//   · serveur 20261112431350 (m2/verlauf-lohn-verdeckt-1112) : prédicat « ref_text||tabelle ~* 'lohn' OR domaene ~* 'lohn'
//     OR typ like 'lohn%' » — domaene « stammdaten », ref = l'id du MA : non couvert.
//  Données inventées : aucun nom ni taux réel.
// ============================================================
import { describe, it, expect } from "vitest";
import { gehaltMaskieren } from "../../modules/verlauf/lohnMaske.js";

const eintrag = () => ({ id: "v-1", ts: "2026-11-10T09:00:00Z", domaene: "stammdaten", aktion: "mitarbeiter_entfernt", ref: "ma-fiktiv",
  details: { name: "Fiktiv B", unbestaetigt: 0, stundenlohn: 19.25 } });
// Le prédicat serveur de 431350, recopié tel quel (verlauf_lohn_zeile) pour dire ce qu'il couvre.
const serverLohnZeile = ({ typ = "", domaene = "", tabelle = "", ref_text = "" }) =>
  (/lohn/i.test((ref_text || "") + (tabelle || "")) || /lohn/i.test(domaene || "") || String(typ || "").startsWith("lohn")) && domaene !== "notifications";

describe("FAUTE-lohn-03 · Verlauf « Mitarbeiter entfernt » : le Stundenlohn individuel passe les masques", () => {
  it("témoin : le profil Lohn lit tout (le montant reste pour la paie)", () => {
    expect(gehaltMaskieren(eintrag(), "lohn", true).details.stundenlohn).toBe(19.25);
  });
  it("Teamleiter, masque des taux ALLUMÉ : le Stundenlohn d'un homme retiré est tu", () => {
    const e = gehaltMaskieren(eintrag(), "teamleiter", true);
    expect(e.details.stundenlohn).not.toBe(19.25);
  });
  it("QM, masque des taux ALLUMÉ : idem", () => {
    expect(gehaltMaskieren(eintrag(), "qm", true).details.stundenlohn).not.toBe(19.25);
  });
  it("le prédicat serveur de 431350 couvre aussi cette entrée (typ supposé « stammdaten.* », NON vérifié)", () => {
    expect(serverLohnZeile({ typ: "stammdaten.mitarbeiter_entfernt", domaene: "stammdaten", tabelle: "", ref_text: "ma-fiktiv" })).toBe(true);
  });
});
