// ============================================================
//  n°259 — LE DOSSIER DU CHANTIER TAISAIT L'ANNULATION DU JOUR.
//
//  MESURÉ EN PRODUCTION le 18.08 (chunk `index-D7w4t--a.js`), dans UN SEUL
//  écran — `Baustellen-Postfach ▸ P-TEST17-STORNO · 20.08.26` — où trois
//  volets voisins parlent du MÊME jour :
//
//    · volet LEISTUNGSNACHWEISE & RECHNUNG :
//          Mi 19.08.26   —   **Storniert**   —   —   —
//    · volet EREIGNISSE :
//          ⚠ **Storniert** · 19.08.26
//    · volet MATERIAL, la ligne du même jour :
//          Mi 19.08.26 · P-TEST17-MATERIAL · 3 · nicht im Bestand · —
//
//  Le dossier annonce donc l'annulation deux fois, et présente au troisième
//  volet le matériel de ce jour comme du matériel ordinairement planifié.
//  Rien à l'écran ne dit que la sortie n'aura pas lieu.
//
//  LE SOLL — il ne vient pas de l'implémentation mesurée :
//  Wortlaut n°116 (06.08.2026), verbatim : « lorsque un schicht est
//  storniert ou manuellement gelöscht..tout ce qui concerne le schicht doit
//  etre storniert ou geloscht dans toute l application ». La maison a écrit
//  la règle sous son nom métier — `niemandVorOrt` (woche.js l. 487), à qui
//  `keinMaterialAusgang` délègue : « personne n'est allé sur le chantier,
//  donc aucun matériel n'en sort », et cela vaut pour TOUS les Ausfall, y
//  compris BEZAHLT.
//
//  LA CAUSE — famille (ii), une valeur que personne ne lit ICI.
//  `postfachMaterial` ne lisait pas `b.days[m.tag].status` du tout, alors
//  que QUATRE lecteurs appliquaient déjà la règle :
//    · Wochenbilanz § 06 « MATERIAL IM EINSATZ » (App.jsx l. 4545) ;
//    · `stornoMaterial` (material/logic.js l. 1108) ;
//    · la pré-saisie d'Ausgabe (Bloc 23) ;
//    · la liste de pénurie (material/logic.js l. 1043).
//  Le cinquième lecteur est ce volet.
//
//  CE QUE LE CORRECTIF FAIT — et ce qu'il ne fait pas : la ligne RESTE
//  (un dossier ne perd pas de données ; « Kein Material geplant » ne
//  saurait pas dire s'il n'y avait rien ou si tout est annulé — c'est déjà
//  la réserve écrite au TEST 24). C'est le STATUT qui dit le jour, avec le
//  mot brut du plan, exactement comme le volet LN voisin : aucun mot neuf,
//  donc aucune traduction inventée.
//
//  DEUX ÉTAGES, comme l'exige la campagne :
//   UNIT  — la règle par la surface exportée du module, contre-épreuve
//           comprise : un jour normal garde sa dérivation QR.
//   KETTE — les VRAIS modules voisins, dans les deux sens :
//           · material → dateien : `materialVerlauf` + `stornoMaterial`
//             (module Material) désignent la position dont la sortie est
//             annulée ; le volet doit marquer LA MÊME — une seule règle,
//             lue de deux côtés, jamais recopiée ;
//           · dateien → material : sur un jour NON annulé, le mot du volet
//             est celui de `materialPlanStatus` sur le magasin réel — la
//             charnière mesurée à l'écran ce jour-là (T12-B « im Lager /
//             Lager », T12-C « bei Mitarbeiter / Alex Nguefack »).
// ============================================================
import { describe, it, expect } from "vitest";
import { postfachMaterial } from "../logic.js";
import { materialPlanStatus, materialVerlauf, stornoMaterial } from "../../material/logic.js";

const MONTAG = "2026-08-17";                 // KW 34 · 17.08-23.08.26
const inventar = [{ id: "a-kegel", name: "P-TEST40-Kegel", bestand: 10, standort: "", mindest: 3 }];

/** Six pièces réellement dehors chez un homme nommé, sur CE chantier. */
const DRAUSSEN = { id: "b-echt", artikelId: "a-kegel", typ: "ausgabe", menge: 6,
  baustelle: "P-TEST17-STORNO", empfaenger: "Alex Nguefack", ts: "2026-08-14T08:12:00Z" };

/** La position du plan : mercredi, 3 pièces — celle qui est à l'écran. */
const POS = { tag: 2, name: "P-TEST40-Kegel", menge: "3", status: "", standort: "" };

/** La semaine du dossier ; `mittwoch` = le statut du jour de la position. */
const woche = (mittwoch, mat = [POS]) => ({
  tag: "17.08-23.08.26", monday: MONTAG,
  blocks: [{
    titles: ["P-TEST17-STORNO", "", "", "", "", "", ""],
    days: Array.from({ length: 7 }, (_, d) => ({
      uhrzeit: "07:00-16:00", kunde: "Kunde", anr: "A-1",
      status: d === 2 ? mittwoch : "",
    })),
    mat,
  }],
});

const volet = (mittwoch, mat) => postfachMaterial(woche(mittwoch, mat), 0,
  { inventar, bewegungen: [DRAUSSEN], rueckgaben: [] });

// ============================================================
//  UNIT — le jour annulé parle par-dessus la dérivation
// ============================================================
describe("n259 UNIT — le volet Material dit l'annulation du jour", () => {
  it("① STORNIERT : l'écran présentait la position comme ordinaire", () => {
    const [m] = volet("Storniert");
    expect(m, "la ligne RESTE — un dossier ne perd pas de données").toBeTruthy();
    expect(m.name).toBe("P-TEST40-Kegel");
    expect(m.menge).toBe("3");
    expect(m.status, "le jour est annulé : la sortie n'aura pas lieu").toBe("Storniert");
    expect(m.ohneAusgang).toBe(true);
    expect(m.dayStatus).toBe("Storniert");
  });

  it("② AUSFALLSCHICHT BEZAHLT compte aussi : la Schicht est payée, personne n'y va", () => {
    const [m] = volet("Ausfallschicht bezahlt");
    expect(m.status).toBe("Ausfallschicht bezahlt");
    expect(m.ohneAusgang, "keinMaterialAusgang vaut pour TOUS les Ausfall").toBe(true);
  });

  it("③ AUSFALLSCHICHT UNBEZAHLT : même règle, même verdict", () => {
    const [m] = volet("Ausfallschicht unbezahlt");
    expect(m.status).toBe("Ausfallschicht unbezahlt");
    expect(m.ohneAusgang).toBe(true);
  });

  it("④ CONTRE-ÉPREUVE — un jour NORMAL garde sa dérivation QR", () => {
    const [m] = volet("");
    expect(m.ohneAusgang, "rien n'est annulé ici").toBe(false);
    expect(m.status, "six pièces sont dehors chez un homme nommé").toBe("bei Mitarbeiter");
    expect(m.standort).toBe("Alex Nguefack");
  });

  it("⑤ le jour annulé l'emporte sur une SURCHARGE MANUELLE (n°116 : storniert partout)", () => {
    const [m] = volet("Storniert", [{ ...POS, status: "auf Baustelle" }]);
    expect(m.status, "un statut posé à la main ne survit pas à l'annulation du jour")
      .toBe("Storniert");
  });

  it("⑥ un jour annulé SANS position ne fabrique aucune ligne", () => {
    expect(volet("Storniert", [])).toHaveLength(0);
  });

  it("⑦ appel historique à deux arguments : le comportement d'avant est gardé", () => {
    const [m] = postfachMaterial(woche("Storniert"), 0);
    expect(m.status, "sans magasin, le jour parle quand même").toBe("Storniert");
    expect(m.standort, "aucune dérivation sans inventaire — on n'invente pas").toBe("");
  });
});

// ============================================================
//  KETTE — les vrais modules voisins, dans les deux sens
// ============================================================
describe("n259 KETTE — une seule règle, lue des deux côtés", () => {
  it("AMONT material → dateien : stornoMaterial et le volet désignent LA MÊME position", () => {
    const weeks = [woche("Storniert")];
    const verlauf = materialVerlauf(weeks, { inventar, bewegungen: [DRAUSSEN], rueckgaben: [] });
    const annulees = stornoMaterial(verlauf);
    expect(annulees, "le module Material voit la sortie annulée").toHaveLength(1);
    expect(annulees[0].name).toBe("P-TEST40-Kegel");

    const [m] = postfachMaterial(weeks[0], 0, { inventar, bewegungen: [DRAUSSEN], rueckgaben: [] });
    expect(m.name, "le dossier parle de la même position").toBe(annulees[0].name);
    expect(m.ohneAusgang, "et il la marque, au lieu de la présenter comme planifiée").toBe(true);
  });

  it("AMONT — un jour normal n'entre PAS dans la liste des sorties annulées", () => {
    const weeks = [woche("")];
    expect(stornoMaterial(materialVerlauf(weeks, { inventar, bewegungen: [DRAUSSEN] })))
      .toHaveLength(0);
    expect(postfachMaterial(weeks[0], 0, { inventar, bewegungen: [DRAUSSEN] })[0].ohneAusgang)
      .toBe(false);
  });

  it("AVAL dateien → material : sur un jour normal, le dossier dit le mot de l'Einsatztabelle", () => {
    const [m] = volet("");
    const auto = materialPlanStatus(POS, "P-TEST17-STORNO", inventar, [DRAUSSEN], []);
    expect(m.status, "la charnière mesurée à l'écran : les deux bouts citent la même valeur")
      .toBe(auto.status);
    expect(m.standort).toBe(auto.standort);
  });

  it("AVAL — le magasin change, les DEUX bouts changent ensemble", () => {
    const rendu = [DRAUSSEN, { id: "b-ret", artikelId: "a-kegel", typ: "rueckgabe", menge: 6,
      baustelle: "P-TEST17-STORNO", zustand: "einsatzbereit", ts: "2026-08-15T10:00:00Z" }];
    const [m] = postfachMaterial(woche(""), 0, { inventar, bewegungen: rendu, rueckgaben: [] });
    const auto = materialPlanStatus(POS, "P-TEST17-STORNO", inventar, rendu, []);
    expect(m.status).toBe(auto.status);
    expect(m.status, "tout est rentré : le magasin le dit, le dossier aussi").toBe("im Lager");
  });
});
