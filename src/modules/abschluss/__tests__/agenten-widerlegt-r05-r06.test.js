// ============================================================
//  03.09.2026 — REJEU DES REFUTES · R05 et R06
//
//  QUATRE cas avaient ete ecartes le 02-03.09 par LECTURE du code :
//    R05 ① « Refermer sans photo DETRUIT la photo qu'on avait arretee »
//          — refus : « le scenario n'a aucun producteur ».
//    R05 ② « La photo fabrique un brut a ZERO quand la paie n'a pas ete
//          calculee » — refus : « aucun appelant reel ne passe un lohnRes
//          absent ».
//    R06 ① « Un profil que la matrice ne connait plus recoit le trousseau de
//          l'Administrator (diagnose compris) » — refus : « choix documente ».
//    R06 ② « La matrice est reglable et la porte du mois ne lit pas le
//          reglage — aux deux etages » — refus : « la surcharge n'existe
//          nulle part dans l'app ».
//
//  le propriétaire n'accepte plus un verdict rendu a la lecture. Chaque etat est ici
//  REJOUE : le depot reel `abschlussRepository` sur le magasin memoire, la
//  fonction reelle `schnappschuss`, et les portes reelles de `lib/roles.js`
//  (`droleListe`, `ansichtenVon`, `istAdmin`, `schreibRollen`, `darfSchreiben`)
//  — plus la garde de la porte du mois, telle que le composant l'appelle.
//  Aucun `it.fails` : ce qui rougissait a ete repare avant ce banc, ce banc le
//  PROUVE en le rejouant ; ce qui ne se produit pas reste ici comme garde-fou.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { abschlussRepository, ABSCHLUSS_KEY } from "../repository.js";
import { schnappschuss, abweichungZumSchnappschuss } from "../logic.js";
import {
  droleListe, ansichtenVon, istAdmin, istProfil, startAnsicht, metierAnsicht,
  schreibRollen, darfSchreiben, KEIN_PROFIL, DISPO_ALLOW,
} from "../../../lib/roles.js";

const MONAT = "2026-08";
const lohnRes = (brutto) => ({
  rows: [{}, {}],
  summe: { mitarbeiter: 2, count: 20, netMin: 12000, grund: brutto - 200,
    zuschlagSum: 200, brutto, abzuege: 0, auszahlung: brutto },
});

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

// ------------------------------------------------------------
//  R05 ① — la photo survit-elle a une SECONDE cloture nue ?
// ------------------------------------------------------------
describe("R05 · refermer sans photo, rejoue sur le depot reel", () => {
  it("aout ferme a 709,29 EUR, rouvert, referme PAR UN APPELANT NU : la photo tient", async () => {
    await abschlussRepository.schliessen({ monat: MONAT, rolle: "master",
      akteur: "Chefin", schnappschuss: schnappschuss({ monat: MONAT, lohnRes: lohnRes(709.29) }) });
    await abschlussRepository.oeffnen({ monat: MONAT, rolle: "master",
      akteur: "Chefin", grund: "Abzug korrigieren" });
    const nach = await abschlussRepository.schliessen({ monat: MONAT, rolle: "master",
      akteur: "Skript" });                       // AUCUNE photo apportee
    expect(nach.schnappschuss).toBeTruthy();
    expect(nach.schnappschuss.lohn.brutto).toBe(709.29);
    // Et l'ecart se calcule encore contre elle : les 50,62 EUR se NOMMENT.
    const ab = abweichungZumSchnappschuss(nach.schnappschuss, lohnRes(759.91));
    expect(ab).toBeTruthy();
    expect(ab.damals).toBe(709.29);
    expect(ab.differenz).toBeCloseTo(50.62, 2);
  });

  it("une cloture QUI APPORTE une photo remplace bien l'ancienne — on n'ecrase que si l'on apporte", async () => {
    await abschlussRepository.schliessen({ monat: MONAT, rolle: "master",
      akteur: "Chefin", schnappschuss: schnappschuss({ monat: MONAT, lohnRes: lohnRes(709.29) }) });
    await abschlussRepository.oeffnen({ monat: MONAT, rolle: "master", akteur: "Chefin", grund: "x" });
    const nach = await abschlussRepository.schliessen({ monat: MONAT, rolle: "master",
      akteur: "Chefin", schnappschuss: schnappschuss({ monat: MONAT, lohnRes: lohnRes(759.91) }) });
    expect(nach.schnappschuss.lohn.brutto).toBe(759.91);
    expect(MEM[ABSCHLUSS_KEY][MONAT].schnappschuss.lohn.brutto).toBe(759.91);
  });

  it("un verrou pose SANS photo est ACCEPTE — mais il n'efface plus rien (Q17 non tranchee)", async () => {
    const neu = await abschlussRepository.schliessen({ monat: MONAT, rolle: "master", akteur: "Skript" });
    expect(neu.status).toBe("geschlossen");
    expect(neu.schnappschuss).toBe(null);
  });
});

// ------------------------------------------------------------
//  R05 ② — un brut ABSENT est-il INCONNU, ou zero ?
// ------------------------------------------------------------
describe("R05 · la photo d'un mois dont la paie n'a pas ete calculee", () => {
  it("sans lohnRes, le brut est `null` — pas 0,00 EUR", () => {
    const foto = schnappschuss({ monat: MONAT });
    expect(foto.lohn.brutto).toBe(null);
    expect(foto.lohn.abzuege ?? null).toBe(null);
    expect(foto.lohn.auszahlung ?? null).toBe(null);
  });

  it("l'ecart REFUSE de se calculer contre un brut inconnu — pas de +709,29 fantome", () => {
    const foto = schnappschuss({ monat: MONAT });
    const ab = abweichungZumSchnappschuss(foto, lohnRes(709.29));
    // Rien n'est annonce comme mouvement : soit pas d'ecart du tout, soit un
    // ecart qui se dit inconnu. Ce qu'on interdit, c'est le nombre invente.
    expect(ab.damals).toBe(null);
    expect(ab.differenz).toBe(0);
  });

  it("le mois ferme SANS calcul de paie ne fige pas un zero dans le magasin", async () => {
    await abschlussRepository.schliessen({ monat: MONAT, rolle: "master", akteur: "Chefin",
      schnappschuss: schnappschuss({ monat: MONAT }) });
    expect(MEM[ABSCHLUSS_KEY][MONAT].schnappschuss.lohn.brutto).toBe(null);
  });
});

// ------------------------------------------------------------
//  R06 ① — le profil que la matrice ne connait plus
// ------------------------------------------------------------
describe("R06 · un compte dont le profil a ete renomme/supprime", () => {
  it("« controlling » (ancien nom du Statistiker) ne recoit PAS le trousseau du Master", () => {
    const liste = droleListe({ drole: "controlling" });
    expect(liste).toEqual([KEIN_PROFIL]);
    expect(istProfil(KEIN_PROFIL)).toBe(false);
    expect(istAdmin(KEIN_PROFIL)).toBe(false);
    expect(ansichtenVon(KEIN_PROFIL)).toEqual([]);
    // La vue que le Wortlaut 161 reserve nommement a l'Administrator n'y est pas.
    expect(ansichtenVon(KEIN_PROFIL)).not.toContain("diagnose");
  });

  it("un heritage d'Object n'est pas un profil : `constructor`, `toString`, `valueOf`", () => {
    for (const faux of ["constructor", "toString", "valueOf", "hasOwnProperty", "__proto__"]) {
      expect(istProfil(faux)).toBe(false);
      expect(ansichtenVon(faux)).toEqual([]);
      expect(istAdmin(faux)).toBe(false);
    }
    // Et la matrice elle-meme ne repond rien de metier a ces clefs-la.
    expect(Object.keys(DISPO_ALLOW)).not.toContain("constructor");
  });

  it("l'accueil d'un profil inconnu n'est pas l'accueil du Master", () => {
    const start = startAnsicht("controlling");
    expect(start).not.toBe("diagnose");
    // Un profil VRAI garde le sien (non-regression du n°156).
    // 07.10.2026 · clause 384 (réponse 1) : l'arrivée est la Lage ; le métier du Lohn reste lohnauto.
    expect(startAnsicht("lohn")).toBe("lage");
    expect(metierAnsicht("lohn")).toBe("lohnauto");
  });
});

// ------------------------------------------------------------
//  R06 ② — la matrice reglable et la porte du mois, AUX DEUX ETAGES
// ------------------------------------------------------------
describe("R06 · la porte du mois lit-elle vraiment le reglage de la matrice ?", () => {
  it("etage LOGIQUE — une surcharge qui RETIRE la Lohnbuchhaltung ferme la porte", () => {
    expect(darfSchreiben("abschluss", "lohn")).toBe(true);           // standard
    const ohneLohn = { abschluss: ["master", "chefin"] };
    expect(darfSchreiben("abschluss", "lohn", ohneLohn)).toBe(false);
    expect(schreibRollen("abschluss", ohneLohn)).toContain("master");
  });

  it("etage DEPOT — le mois REFUSE de se fermer sous la surcharge, et le refus NOMME la liste", async () => {
    const ohneLohn = { abschluss: ["master", "chefin"] };
    await expect(abschlussRepository.schliessen({ monat: MONAT, rolle: "lohn",
      akteur: "Lohn", schreibRechte: ohneLohn,
      schnappschuss: schnappschuss({ monat: MONAT, lohnRes: lohnRes(100) }) }))
      .rejects.toThrow(/Administrator|Geschäftsführung/);
    expect(MEM[ABSCHLUSS_KEY]).toBeUndefined();
  });

  it("etage DEPOT — une surcharge qui AJOUTE la Verwaltung lui OUVRE la porte", async () => {
    const mitVerwaltung = { abschluss: ["master", "chefin", "lohn", "verwaltung"] };
    const neu = await abschlussRepository.schliessen({ monat: MONAT, rolle: "verwaltung",
      akteur: "Verwaltung", schreibRechte: mitVerwaltung,
      schnappschuss: schnappschuss({ monat: MONAT, lohnRes: lohnRes(100) }) });
    expect(neu.status).toBe("geschlossen");
    // Sans la surcharge, la MEME personne serait refusee : c'est bien le
    // reglage qui decide, pas une liste figee dans le depot.
    expect(darfSchreiben("abschluss", "verwaltung")).toBe(false);
  });

  it("etage DEPOT — la REOUVERTURE lit le meme reglage (le geste jumeau)", async () => {
    await abschlussRepository.schliessen({ monat: MONAT, rolle: "master", akteur: "Chefin",
      schnappschuss: schnappschuss({ monat: MONAT, lohnRes: lohnRes(100) }) });
    await expect(abschlussRepository.oeffnen({ monat: MONAT, rolle: "lohn", akteur: "Lohn",
      grund: "Korrektur", schreibRechte: { abschluss: ["master", "chefin"] } }))
      .rejects.toThrow();
    expect(MEM[ABSCHLUSS_KEY][MONAT].status).toBe("geschlossen");
  });

  it("une surcharge INEXPLOITABLE retombe sur le standard, jamais sur personne", () => {
    for (const roh of [[], null, "lohn", ["gibtsnicht"]]) {
      expect(schreibRollen("abschluss", { abschluss: roh })).toEqual(schreibRollen("abschluss"));
    }
  });
});
