// ------------------------------------------------------------
//  R12 · FUHRPARK — LE PROTOCOLE QUI ACCEPTE UN COMPTEUR VIDE,
//  ET LA RESTITUTION QUE N'IMPORTE QUI PEUT SIGNER.
//
//  CE QUI L'A FAIT NAITRE (mesure du 02.09, lecture du code, pas
//  supposition) : `FahrzeugProtokollSheet.jsx` l.23 pose le compteur
//  a la chaine vide — `const [km, setKm] = useState("")` — et l.90
//  l'envoie tel quel : `<input type="number" value={km} …>`. Un champ
//  numerique laisse vide rend "" et non undefined. La garde de
//  `logic.js` l.655 lit alors :
//
//      if (!(+x.km >= 0)) return "Kilometerstand ist Pflicht";
//
//  et +"" vaut 0. La phrase « Kilometerstand ist Pflicht » ne se
//  prononce donc JAMAIS pour le geste qui la merite : le champ vide
//  passe la porte et devient zero.
//
//  CE QUI EST MESURE ICI :
//   ① la fonction pure, sur le bord exact que l'ecran produit ("") ;
//   ② la chaine complete jusqu'au depot : le protocole signe porte
//      « 0 km » et la notification l'annonce a la Leitung ;
//   ③ la restitution : `protokollAnlegen` (repository.js l.472-498)
//      ne verifie NI que le signataire est le conducteur courant NI
//      que le compteur avance — art "rueckgabe" remet
//      `mitarbeiterId: null` sur le vehicule sans une question ;
//   ④ ce qui tient : undefined et le negatif sont bien refuses.
//
//  Territoire R12, rubriques A5 (les bords : vide, zero, negatif),
//  A6 (la repetition), A11/A13 (le chiffre et la trace).
// ------------------------------------------------------------
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { fuhrparkRepository } from "../repository.js";
import { protokollFehler } from "../logic.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

/** Le formulaire tel qu'il part de FahrzeugProtokollSheet : tous les
 *  champs obligatoires remplis SAUF le compteur, laisse vide. */
const formular = (km) => ({
  fahrzeugId: "f-km", maName: "Karl Kilometer", art: "uebernahme",
  km, zustand: "in Ordnung", bedingungenOk: true,
  schaedenUebernahme: true, unterschriftId: "sig-1",
});

describe("R12 — le compteur vide passe la porte du protocole", () => {
  it("① UNIT — un Kilometerstand LAISSE VIDE doit etre refuse, +\"\" vaut 0", () => {
    // Ce que l'ecran envoie quand l'utilisateur ne tape rien dans le champ.
    expect(
      protokollFehler(formular("")),
      "logic.js:655 — `!(+x.km >= 0)` : +\"\" === 0, donc 0 >= 0, donc AUCUN refus",
    ).toBe("Kilometerstand ist Pflicht");
  });

  it("② UNIT — un compteur fait d'espaces passe aussi (+\" \" === 0)", () => {
    expect(protokollFehler(formular("  "))).toBe("Kilometerstand ist Pflicht");
  });

  it("③ KETTE — le depot signe le protocole et inscrit 0 km au dossier du vehicule", async () => {
    const f = await fuhrparkRepository.speichern({ kennzeichen: "DA-KM 1", typ: "auto", tuevBis: "2030-12-31" });
    await fuhrparkRepository.fuehrerscheinSetzen("ma-km", { nummer: "B-KM", klassen: "B", gueltigBis: "2030-12-31" });
    // Le geste : Übernahme signee sur le telephone, champ « Kilometerstand » vide.
    // REPARE 02.09.2026 : l'assertion attendait `p` null — mais la maison ne
    // depose PAS un protocole a moitie, elle REFUSE le geste a la porte. On
    // mesure donc le refus, et qu'aucun protocole a 0 km n'est ecrit.
    let refus = null;
    try {
      await fuhrparkRepository.protokollAnlegen({
        ...formular(""), fahrzeugId: f.id, maId: "ma-km",
      });
    } catch (e) { refus = e && e.message; }
    expect(
      refus,
      "repository.js — protokollFehler doit refuser le compteur vide AVANT le depot",
    ).toBe("Kilometerstand ist Pflicht");
    const u = await fuhrparkRepository.uebersicht();
    expect((u.protokolle || []).filter((x) => x.fahrzeugId === f.id),
      "aucun protocole signe a 0 km n'est entre au dossier").toEqual([]);
  });
});

describe("R12 — la restitution ne demande a personne s'il en a le droit", () => {
  it("④ KETTE — un TIERS signe la Ruckgabe et libere la voiture d'un autre", async () => {
    const f = await fuhrparkRepository.speichern({ kennzeichen: "DA-KM 2", typ: "auto", tuevBis: "2030-12-31" });
    await fuhrparkRepository.fuehrerscheinSetzen("ma-eins", { nummer: "B-1", klassen: "B", gueltigBis: "2030-12-31" });
    await fuhrparkRepository.zuordnen({ fahrzeugId: f.id, mitarbeiterId: "ma-eins", mitarbeiterName: "Erster Fahrer", akteur: "Administrator" });

    // « ma-zwei » n'a jamais eu cette voiture. Il scanne le QR (entree 5,
    // self-service sans le Fuhrpark-Manager) et signe une RUCKGABE.
    let refus = null;
    try {
      await fuhrparkRepository.protokollAnlegen({
        fahrzeugId: f.id, maId: "ma-zwei", maName: "Zweiter Fremder",
        art: "rueckgabe", km: 120000, zustand: "ok",
        unterschriftId: "sig-2", selbstAbholung: true,
      });
    } catch (e) { refus = e && e.message; }

    // La maison doit refuser, ou au moins nommer le conducteur courant.
    expect(
      refus,
      "repository.js:479 — la garde `art === 'uebernahme'` : la Ruckgabe n'a AUCUNE garde ; l.496 remet mitarbeiterId a null",
    ).toBeTruthy();
  });

  it("⑤ KETTE — la Ruckgabe accepte un compteur INFERIEUR a celui de l'Ubernahme", async () => {
    const f = await fuhrparkRepository.speichern({ kennzeichen: "DA-KM 3", typ: "auto", tuevBis: "2030-12-31" });
    await fuhrparkRepository.fuehrerscheinSetzen("ma-drei", { nummer: "B-3", klassen: "B", gueltigBis: "2030-12-31" });
    await fuhrparkRepository.protokollAnlegen({
      ...formular(180000), fahrzeugId: f.id, maId: "ma-drei", maName: "Dritter",
    });
    // Faute de frappe classique : un zero de moins a la restitution.
    let refus = null;
    try {
      await fuhrparkRepository.protokollAnlegen({
        fahrzeugId: f.id, maId: "ma-drei", maName: "Dritter", art: "rueckgabe",
        km: 18000, zustand: "ok", unterschriftId: "sig-3",
      });
    } catch (e) { refus = e && e.message; }
    expect(
      refus,
      "logic.js:651-663 — protokollFehler ne relit JAMAIS le protocole precedent : le compteur peut reculer de 162 000 km",
    ).toBeTruthy();
  });
});

describe("R12 — ce qui tient (mesure de protection)", () => {
  it("⑥ SAIN — un compteur absent (undefined) est bien refuse", () => {
    expect(protokollFehler(formular(undefined))).toBe("Kilometerstand ist Pflicht");
  });

  it("⑦ SAIN — un compteur negatif est bien refuse", () => {
    expect(protokollFehler(formular(-1))).toBe("Kilometerstand ist Pflicht");
  });

  it("⑧ SAIN — un compteur enorme (1e9) est accepte sans exception", () => {
    expect(protokollFehler(formular(1000000000))).toBeNull();
  });

  it("⑨ SAIN — la signature reste obligatoire, meme compteur en main", () => {
    expect(protokollFehler({ ...formular(1000), unterschriftId: "" }))
      .toBe("Unterschrift auf dem Telefon ist Pflicht");
  });
});
