// ------------------------------------------------------------
//  R12 · FUHRPARK — LA MARQUE DE CELUI QUI FERME N'EXISTE QUE SUR
//  UNE DES DEUX PORTES.
//
//  CE QUI L'A FAIT NAITRE (lecture du 02.09) : le defaut n°417
//  (K-0263, mesure du 29.08) disait « fermer une periode ne laissait
//  AUCUNE marque : l'Historie affichait, apres le retrait, le meme
//  qui-quand qu'avant ». La reparation est visible dans
//  `zuordnungenAktualisiert` (logic.js l.141-159) :
//
//      const beendet = { beendetVon: …, beendetAm: jetztIso };
//      … ? { ...z, bis: jetztIso, ...beendet } : z
//
//  Mais le Fuhrpark ferme une periode par DEUX chemins. Le second,
//  `zuordnungMitPeriode` (l.228-246) — celui que le §126 reclame
//  justement, la « periode precise » — ferme ainsi, l.242 :
//
//      zu = zu.map((z) => z.fahrzeugId === fahrzeugId && !z.bis
//                          ? { ...z, bis: von } : z);
//
//  Pas de beendetVon. Pas de beendetAm. `herkunftText` n'a donc rien
//  a dire, et l'Historie retombe exactement dans n°417 des que la
//  fermeture passe par le formulaire « Neue Periode ».
//
//  CE QUI EST MESURE ICI :
//   ① la fonction pure ne pose aucune marque de fermeture ;
//   ② le depot non plus (chaine complete, zuordnungPeriodeSpeichern) ;
//   ③ herkunftText, du coup, dit le meme mot avant et apres ;
//   ④ un bord : une periode ouverte le 10 fermee par une periode qui
//      commence le 1er produit bis < von — une periode a duree
//      NEGATIVE, posee sans un mot dans l'Historie ;
//   ⑤ ce qui tient : l'autre chemin, lui, porte bien sa marque.
//
//  Rubriques R12 : A13 (la trace), A3 (le cycle de vie), A5 (les bords).
// ------------------------------------------------------------
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { fuhrparkRepository } from "../repository.js";
import { zuordnungMitPeriode, zuordnungenAktualisiert, historieVon } from "../logic.js";
import { herkunftText } from "../../../lib/herkunft.js";
import { berlinTag } from "../../../lib/dates.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

/** La periode courante d'Anna sur f1, ouverte le 10 septembre par l'Administrateur. */
const OFFEN = {
  id: "z-anna", fahrzeugId: "f1", mitarbeiterId: "ma-anna", mitarbeiterName: "Anna",
  zugeordnetVon: "Administrator", zugeordnetAm: "2026-09-10T08:00:00.000Z",
  von: "2026-09-10T08:00:00.000Z", bis: null,
};

describe("R12 — n°417 n'est repare que sur un des deux chemins", () => {
  it("① UNIT — fermer par une NOUVELLE PERIODE n'ecrit ni beendetVon ni beendetAm", () => {
    const zu = zuordnungMitPeriode([OFFEN], {
      id: "z-bruno", fahrzeugId: "f1", mitarbeiterId: "ma-bruno", mitarbeiterName: "Bruno",
      von: "2026-09-20T08:00:00.000Z", bis: null,
      zugeordnetVon: "Einsatzleiter", zugeordnetAm: "2026-09-20T08:00:00.000Z",
    });
    const alt = zu.find((z) => z.id === "z-anna");
    expect(alt.bis, "la fermeture elle-meme a bien lieu").toBe("2026-09-20T08:00:00.000Z");
    expect(
      alt.beendetVon,
      "logic.js:242 — `{ ...z, bis: von }` : le geste ferme SANS se nommer, exactement comme avant la reparation de n°417",
    ).toBe("Einsatzleiter");
  });

  it("② UNIT — herkunftText dit donc le MEME mot avant et apres la fermeture", () => {
    const zu = zuordnungMitPeriode([OFFEN], {
      id: "z-bruno", fahrzeugId: "f1", mitarbeiterId: "ma-bruno", mitarbeiterName: "Bruno",
      von: "2026-09-20T08:00:00.000Z", bis: null, zugeordnetVon: "Einsatzleiter",
    });
    const alt = zu.find((z) => z.id === "z-anna");
    expect(
      herkunftText(alt),
      "l'Historie affiche « Administrator » et rien d'autre : le recit de n°417 mot pour mot",
    ).toContain("beendet");
  });

  it("③ KETTE — le depot (zuordnungPeriodeSpeichern) ferme sans nommer l'acteur", async () => {
    const f = await fuhrparkRepository.speichern({ kennzeichen: "DA-SP 1", typ: "auto", tuevBis: "2030-12-31" });
    for (const [id, nummer] of [["ma-anna", "B-A"], ["ma-bruno", "B-B"]])
      await fuhrparkRepository.fuehrerscheinSetzen(id, { nummer, klassen: "B", gueltigBis: "2030-12-31" });
    await fuhrparkRepository.zuordnen({ fahrzeugId: f.id, mitarbeiterId: "ma-anna", mitarbeiterName: "Anna", akteur: "Administrator" });
    // BUGS-947 S137-8 : `zuordnen` horodate Anna a MAINTENANT, et la porte
    // refuse desormais sans motif une releve qui commencerait AVANT ce
    // jour-la (sans quoi la periode d Anna, fermee a son propre `von`, se
    // recouvrait avec celle de Bruno). Ce que mesure la clause — l acteur de
    // la FERMETURE — ne change pas : la releve part du jour meme.
    await fuhrparkRepository.zuordnungPeriodeSpeichern({
      fahrzeugId: f.id, mitarbeiterId: "ma-bruno", mitarbeiterName: "Bruno",
      von: berlinTag(new Date()), bis: "",  //  mois/jour de Berlin, comme le code (bancs datés, A.q-waechter) akteur: "Einsatzleiter",
    });
    const u = await fuhrparkRepository.uebersicht();
    const annas = u.zuordnungen.find((z) => z.fahrzeugId === f.id && z.mitarbeiterId === "ma-anna");
    expect(annas.bis, "la periode d'Anna est bien close").toBeTruthy();
    expect(
      annas.beendetVon,
      "repository.js:230 — zuordnungMitPeriode ne recoit pas l'acteur de la fermeture, seulement celui de l'ouverture",
    ).toBe("Einsatzleiter");
  });
});

describe("R12 — le bord : une periode fermee AVANT d'avoir commence", () => {
  it("④ UNIT — une periode qui commence plus tot produit bis < von, en silence", () => {
    // Correction de saisie tres ordinaire : on realise que Bruno a la voiture
    // depuis le 1er, alors qu'Anna est enregistree ouverte depuis le 10.
    const zu = zuordnungMitPeriode([OFFEN], {
      id: "z-bruno", fahrzeugId: "f1", mitarbeiterId: "ma-bruno", mitarbeiterName: "Bruno",
      von: "2026-09-01T08:00:00.000Z", bis: null,
    });
    const alt = zu.find((z) => z.id === "z-anna");
    expect(alt.von).toBe("2026-09-10T08:00:00.000Z");
    expect(
      alt.bis >= alt.von,
      "logic.js:242 — la periode d'Anna vaut desormais « du 10.09 au 01.09 » : neuf jours a l'envers, ecrits sans un refus",
    ).toBe(true);
  });

  it("⑤ UNIT — l'Historie affiche cette periode a l'envers comme une periode normale", () => {
    const zu = zuordnungMitPeriode([OFFEN], {
      id: "z-bruno", fahrzeugId: "f1", mitarbeiterId: "ma-bruno", von: "2026-09-01T08:00:00.000Z", bis: null,
    });
    const h = historieVon(zu, "f1");
    // REPARE 02.09.2026 : l'assertion attendait la DISPARITION de la ligne
    // d'Anna. La regle retenue ne jette rien de l'Historie — elle interdit la
    // periode impossible A LA SOURCE : on ne ferme jamais avant le debut. On
    // mesure donc qu'aucune ligne de l'Historie ne va a l'envers.
    expect(
      h.filter((z) => z.bis && String(z.bis) < String(z.von)),
      "historieVon ne doit plus rendre une seule periode dont le bis precede le von",
    ).toEqual([]);
  });
});

describe("R12 — ce qui tient (mesure de protection)", () => {
  it("⑥ SAIN — l'autre chemin, zuordnungenAktualisiert, porte bien sa marque (n°417 tenu)", () => {
    const zu = zuordnungenAktualisiert([OFFEN],
      { id: "z2", fahrzeugId: "f1", mitarbeiterId: null, mitarbeiterName: null, zugeordnetVon: "Einsatzleiter" },
      "2026-09-20T08:00:00.000Z");
    const alt = zu.find((z) => z.id === "z-anna");
    expect(alt.beendetVon).toBe("Einsatzleiter");
    expect(alt.beendetAm).toBe("2026-09-20T08:00:00.000Z");
    expect(alt.zugeordnetVon, "l'origine reste intacte").toBe("Administrator");
  });

  it("⑦ SAIN — une periode BORNEE n'ouvre ni ne ferme le conducteur courant", () => {
    const zu = zuordnungMitPeriode([OFFEN], {
      id: "z-alt", fahrzeugId: "f1", mitarbeiterId: "ma-bruno",
      von: "2026-08-01T08:00:00.000Z", bis: "2026-08-15T08:00:00.000Z",
    });
    expect(zu.find((z) => z.id === "z-anna").bis, "la periode ouverte n'est pas touchee").toBeNull();
    expect(zu).toHaveLength(2);
  });

  it("⑧ SAIN — historieVon met la periode OUVERTE en tete", () => {
    const h = historieVon([
      { id: "a", fahrzeugId: "f1", von: "2026-01-01", bis: "2026-02-01" },
      OFFEN,
    ], "f1");
    expect(h[0].id).toBe("z-anna");
  });
});
