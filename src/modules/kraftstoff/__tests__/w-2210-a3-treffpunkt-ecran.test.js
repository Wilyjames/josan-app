// ============================================================
//  ORDRE DE LE PROPRIÉTAIRE, 23.10 04 h 43 (§0 bis, point 7, A3) — LE TREFFPUNKT DU
//  CHANTIER SE PROPOSE À L'ÉCRAN DE L'ANFRAGE.
//
//  « ca doit donner la possibilite d ubernehmen le treffpunkt quand il s
//  agit d un chantier » — « ca doit proposer le treffpunkt qui est lier au
//  chantier » (22.10, 23 h 45).
//
//  MESURE (avant ce banc) : `treffpunktFuerBaustelle` (treffpunkt.js) sait
//  déjà juger un Treffpunkt depuis des cellules de plan — mais rien dans
//  src/modules/kraftstoff/ ne l'appelle. `KraftstoffAnfrage.jsx` préremplit
//  déjà la Ziel-Adresse à l'étape ② depuis `zielAdresseVon` (l'adresse DU
//  KASTEN), qui n'est PAS le Treffpunkt — ce sont deux sources différentes
//  (clause 419 vs ce point 7). Rien n'appelle encore `treffpunktFuerBaustelle`
//  depuis l'écran : AUCUNE proposition de Treffpunkt n'apparaît jamais,
//  quelle que soit la cellule de plan.
//
//  CE BANC teste la DÉCISION pure que l'écran doit prendre (même convention
//  que `stufeFehler.js` : la logique du Stepper se teste sans monter React),
//  PAS encore écrite — il doit être ROUGE avant le correctif.
// ============================================================
import { describe, it, expect } from "vitest";
import { treffpunktVorschlag } from "../treffpunkt.js";

const schicht = (baustelle, tp) => ({ baustelle, tp });

describe("A3 — le Treffpunkt du chantier se propose à l'écran de l'Anfrage", () => {
  it("un Treffpunkt reconnu, absent de la Ziel-Adresse, est proposé", () => {
    const v = treffpunktVorschlag({
      baustelle: "Musterstadt A",
      schichten: [schicht("Musterstadt A", "Rheinhafenstr. 4, 67343 Speyer")],
      aktuelleAdresse: "",
    });
    expect(v).not.toBeNull();
    expect(v.adresse).toBe("Rheinhafenstr. 4, 67343 Speyer");
  });

  it("déjà identique à la Ziel-Adresse courante : rien de neuf à proposer", () => {
    const v = treffpunktVorschlag({
      baustelle: "Musterstadt A",
      schichten: [schicht("Musterstadt A", "Rheinhafenstr. 4, 67343 Speyer")],
      aktuelleAdresse: "Rheinhafenstr. 4, 67343 Speyer",
    });
    expect(v).toBeNull();
  });

  it("deux Treffpunkte différents pour le même chantier : jamais imposé (comme treffpunktFuerBaustelle)", () => {
    const v = treffpunktVorschlag({
      baustelle: "Musterstadt A",
      schichten: [
        schicht("Musterstadt A", "Rheinhafenstr. 4, 67343 Speyer"),
        schicht("Musterstadt A", "Hauptstr. 12, 76829 Landau"),
      ],
      aktuelleAdresse: "",
    });
    expect(v).toBeNull();
  });

  it("un Treffpunkt illisible (une heure nue) ne se propose jamais", () => {
    const v = treffpunktVorschlag({
      baustelle: "Musterstadt A",
      schichten: [schicht("Musterstadt A", "07:00")],
      aktuelleAdresse: "",
    });
    expect(v).toBeNull();
  });

  it("aucune cellule pour ce chantier : rien à proposer", () => {
    const v = treffpunktVorschlag({
      baustelle: "Musterstadt A",
      schichten: [schicht("Musterstadt B", "Rheinhafenstr. 4, 67343 Speyer")],
      aktuelleAdresse: "",
    });
    expect(v).toBeNull();
  });
});
