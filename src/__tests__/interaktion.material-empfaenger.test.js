// ============================================================
//  Cahier §8 — « WAHL DES EMPFÄNGERS » (06.08.2026).
//
//  « Die Person, der das Material übergeben wird, muss NORMALERWEISE auf der
//    Ziel-Baustelle eingeplant sein. Ist keine eingeplante Person verfügbar,
//    darf der Material-Manager eine andere Person wählen — dann ist ein GRUND
//    Pflicht. »
//
//  DÉFAUT TROUVÉ (JOSAN-P1-008). La règle existait — mais dans `transferBuchen`
//  SEUL, c'est-à-dire sur le chemin RARE (déplacer du matériel d'un chantier à
//  un autre). Le chemin FRÉQUENT — scanner le QR et remettre le matériel, via
//  `bewegungBuchen({typ:"ausgabe"})` — n'exigeait rien du tout : ni destinataire,
//  ni contrôle du planning, ni motif. L'écran l'écrivait noir sur blanc :
//  placeholder « Mitarbeiter (optional) ».
//
//  L'inversion était complète : déposer du matériel dans un dépôt exigeait un
//  destinataire nommé, le remettre en main propre n'exigeait personne.
//
//  Conséquence mesurable, et c'est elle qui fait mal : `rueckgabeFaellig-
//  Notifikationen` résout le dernier détenteur par `empfaengerIdVon(o)` et
//  « null → pas de notif MA ». Du matériel sorti sans destinataire n'a donc
//  AUCUN responsable à relancer — le rappel de retour tombe dans le vide, et
//  personne ne s'en aperçoit puisque aucune erreur n'est levée.
//
//  Une fois de plus : l'absence ne lève pas d'exception.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../lib/storage.js";
import { materialRepository } from "../modules/material/repository.js";

/** Un lager minimal : 20 balises, rien de sorti. */
let artId = null;
async function lager() {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  const a = await materialRepository.inventarSpeichern({ rolle: "material",
    name: "ATWS Signalgeber", kategorie: "sicherung", bestand: 20, einheit: "Stk",
  });
  artId = a.id;
}
const sortie = (extra = {}) => materialRepository.bewegungBuchen({
  artikelId: artId, typ: "ausgabe", baustelle: "Kaiserslautern Hbf", menge: 2,
  wer: "Lager", empfaenger: "Dorian Hellmann", ...extra,
});

describe("Cahier §8 — le destinataire d'une Ausgabe est une personne nommée", () => {
  beforeEach(lager);

  it("sans destinataire, la sortie est REFUSÉE — c'était le trou", async () => {
    await expect(sortie({ empfaenger: "" })).rejects.toThrow(/Empfänger ist Pflicht/);
    await expect(sortie({ empfaenger: "   " })).rejects.toThrow(/Empfänger ist Pflicht/);
    await expect(sortie({ empfaenger: undefined })).rejects.toThrow(/Empfänger ist Pflicht/);
  });

  it("avec un destinataire planifié, elle passe et le nom est conservé", async () => {
    const b = await sortie({ empfaengerGeplant: true });
    expect(b.empfaenger).toBe("Dorian Hellmann");
    expect(b.empfaengerGeplant).toBe(true);
  });

  it("un destinataire NON planifié sans motif est refusé", async () => {
    await expect(sortie({ empfaengerGeplant: false }))
      .rejects.toThrow(/nicht eingeplant — ein Grund ist Pflicht/);
    await expect(sortie({ empfaengerGeplant: false, abweichungGrund: "  " }))
      .rejects.toThrow(/nicht eingeplant — ein Grund ist Pflicht/);
  });

  it("un destinataire NON planifié AVEC motif passe, et le motif reste écrit", async () => {
    const b = await sortie({ empfaengerGeplant: false, abweichungGrund: "holt für das Team ab" });
    expect(b.empfaengerGeplant).toBe(false);
    expect(b.abweichungGrund).toBe("holt für das Team ab");
  });

  it("planning inconnu (null) : on n'invente pas une infraction", async () => {
    // L'écran ne sait pas toujours qui est planifié (montage hors Verfolgung).
    // Dans le doute on n'exige pas de motif — mais le destinataire, lui, reste dû.
    const b = await sortie({ empfaengerGeplant: null });
    expect(b.empfaenger).toBe("Dorian Hellmann");
    expect(b.abweichungGrund).toBeNull();
  });

  it("un RETOUR n'a pas de destinataire à nommer — la règle ne le gêne pas", async () => {
    await sortie({ empfaengerGeplant: true });
    const r = await materialRepository.bewegungBuchen({
      artikelId: artId, typ: "rueckgabe", baustelle: "Kaiserslautern Hbf", menge: 2, wer: "Lager",
    });
    expect(r.typ).toBe("rueckgabe");
    expect(r.empfaenger).toBeNull();
  });

  it("le motif ne survit pas au retour : il n'appartient qu'à la sortie", async () => {
    await sortie({ empfaengerGeplant: true });
    const r = await materialRepository.bewegungBuchen({
      artikelId: artId, typ: "rueckgabe", baustelle: "Kaiserslautern Hbf", menge: 2, wer: "Lager",
      abweichungGrund: "sans objet", empfaengerGeplant: false,
    });
    expect(r.abweichungGrund).toBeNull();
    expect(r.empfaengerGeplant).toBeNull();
  });
});

describe("la même règle vaut sur le transfert — elle n'a pas régressé", () => {
  beforeEach(lager);

  it("transfert vers un non-planifié sans motif : refusé", async () => {
    await sortie({ empfaengerGeplant: true });
    await expect(materialRepository.transferBuchen({
      artikelId: artId, vonBaustelle: "Kaiserslautern Hbf", nachBaustelle: "Karlsruhe Gbf",
      menge: 1, wer: "Lager", grund: "Bedarf", empfaenger: "Timon Neuber", empfaengerGeplant: false,
    })).rejects.toThrow(/Grund ist Pflicht/);
  });
});

describe("ce que la relance de retour y gagne", () => {
  beforeEach(lager);

  it("toute sortie porte désormais un détenteur à relancer", async () => {
    await sortie({ empfaenger: "Dorian Hellmann", empfaengerId: "ma-7", empfaengerGeplant: true });
    const S = await materialRepository.uebersicht();
    const sorties = S.bewegungen.filter((b) => b.typ === "ausgabe");
    expect(sorties).toHaveLength(1);
    // C'est exactement ce que `empfaengerIdVon` va chercher ; auparavant il
    // pouvait ne rien trouver, et la notification n'était jamais émise.
    expect(sorties.every((b) => b.empfaenger)).toBe(true);
    expect(sorties[0].empfaengerId).toBe("ma-7");
  });
});
