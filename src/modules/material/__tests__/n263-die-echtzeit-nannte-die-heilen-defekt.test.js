// ============================================================
//  19.08 · DÉFAUT n°263 — L'APERÇU TEMPS RÉEL NOMMAIT « DEFEKT »
//  LES PIÈCES SAINES, ET PERDAIT CELLE QUI L'ÉTAIT.
//
//  MESURÉ EN PRODUCTION (chunk `index-BMIaj4gX.js`), aux deux états d'un
//  différentiel joué sur `P-TEST40-Kegel` (bestand 10, mindest 3) :
//
//    état B — 1 pièce rendue `defekt`
//      Bestand & Radar   : 10 | 5 draußen | 1 DEFEKT | 4 VERFÜGBAR | 3 mindest
//      ECHTZEIT-ÜBERSICHT: 📦 P-TEST40-Kegel | 4 | Lager | — | — | Rückgabe
//                          | 19.08.2026 | DEFEKT
//      → les 4 nommés « DEFEKT » sont EXACTEMENT les 4 qui ne le sont pas,
//        et la cassée n'apparaît nulle part.
//
//    état C — 1 pièce de plus rendue `einsatzbereit`
//      Bestand & Radar   : 10 | 4 draußen | 1 DEFEKT | 5 VERFÜGBAR
//      ECHTZEIT-ÜBERSICHT: … | 5 | … | ZURÜCK IM LAGER
//      → une pièce est TOUJOURS cassée ; le mot a disparu avec le dernier
//        mouvement.
//
//  CAUSE, famille (ii) — UNE VALEUR QUE PERSONNE NE LIT. La ligne pousse
//  `menge: st.imLager` — la quantité qui, par définition, EXCLUT le
//  défectueux (`imLager = bestand − draußen − defekt`) — et lui colle un
//  statut dérivé du DERNIER mouvement. Les deux moitiés de la même ligne se
//  contredisent par construction. `st.defekt` existe, il est exact, et
//  l'inventaire l'affiche déjà dans sa propre colonne : ce lecteur-ci ne le
//  lisait pas.
//
//  SOURCE DU SOLL — jamais l'implémentation mesurée :
//    · la règle du 09.08, écrite dans `artikelStand` : « ce qui est cassé
//      n'est pas disponible … l'objet EXISTE encore, il est physiquement au
//      dépôt » — donc il doit se VOIR, et pas sous le mot du disponible ;
//    · la convention du module, déjà écrite deux fois : `lagerInventar`
//      donne à la casse sa propre colonne (DEFEKT, à côté de VERFÜGBAR) et
//      `bestandsLage` son propre état parmi les neuf (`MAT_LAGE`) ;
//    · l'invariant MATERIAL de la campagne : bestand = imLager + defekt +
//      draußen, à chaque état — c'est lui que les 9 lus au lieu de 10
//      violaient.
//
//  ⚠ Aucun nombre de ce banc ne vient de l'implémentation : ils sont ceux
//  lus à l'écran sur `Bestand & Radar` aux états A, B et C.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { materialRepository, MATERIAL_KEY } from "../repository.js";
import { echtzeitUebersicht, artikelStand, lagerInventar } from "../logic.js";
import { bestandsLage } from "../bestandslage.js";
import { _resetDemo as resetNotifications } from "../../notifications/repository.js";

const A = "a-kegel";
const ART = { id: A, name: "P-TEST40-Kegel", bestand: 10, mindest: 3, standort: "Lager", kategorie: "sonstiges" };
const BAU = "T12-C";
const MANN = "Alex Nguefack";

/** Les mouvements réellement joués à l'écran, mêmes quantités, même ordre. */
const AUSGABE = { id: "b-aus", artikelId: A, typ: "ausgabe", menge: 6, baustelle: BAU,
  empfaenger: MANN, ts: "2026-08-18T20:00:00Z" };
const RUECK_DEFEKT = { id: "b-def", artikelId: A, typ: "rueckgabe", menge: 1, baustelle: BAU,
  zustand: "defekt", notiz: "Annahme abgelehnt — Material defekt", ts: "2026-08-18T23:23:00Z" };
const RUECK_HEIL = { id: "b-heil", artikelId: A, typ: "rueckgabe", menge: 1, baustelle: BAU,
  zustand: "einsatzbereit", ts: "2026-08-18T23:25:00Z" };

const zeilen = (bewegungen) => echtzeitUebersicht({ inventar: [ART], bewegungen, weeks: [] })
  .filter((r) => r.material === ART.name);
const lagerZeile = (rows) => rows.find((r) => r.status === "im Lager" || r.status === "zurück im Lager");
const defektZeile = (rows) => rows.find((r) => r.status === "defekt");

// ============================================================
//  UNIT — la règle du module par sa surface exportée
// ============================================================
describe("n263 UNIT — l'aperçu temps réel sépare le disponible de la casse", () => {
  it("① état B : la ligne du disponible ne porte PAS le mot de la casse", () => {
    const rows = zeilen([AUSGABE, RUECK_DEFEKT]);
    const lager = lagerZeile(rows);
    expect(lager.menge, "l'écran disait VERFÜGBAR 4").toBe(4);
    expect(lager.status, "4 pièces saines ne sont pas 4 pièces cassées").not.toBe("defekt");
  });

  it("② état B : la pièce cassée a SA ligne, avec SA quantité", () => {
    const def = defektZeile(zeilen([AUSGABE, RUECK_DEFEKT]));
    expect(def, "l'écran disait DEFEKT 1 — l'aperçu doit le dire aussi").toBeTruthy();
    expect(def.menge).toBe(1);
    expect(def.standort, "elle est au dépôt, pas sur un chantier").toBe("Lager");
    expect(def.baustelle).toBe("—");
  });

  it("③ état C : une remise saine ne fait pas disparaître la casse", () => {
    const rows = zeilen([AUSGABE, RUECK_DEFEKT, RUECK_HEIL]);
    expect(lagerZeile(rows).menge, "l'écran disait VERFÜGBAR 5").toBe(5);
    expect(defektZeile(rows), "une pièce est TOUJOURS cassée").toBeTruthy();
    expect(defektZeile(rows).menge).toBe(1);
  });

  it("④ INVARIANT MATERIAL : les lignes de l'article somment le bestand, à chaque état", () => {
    for (const [etat, bew] of [["A", [AUSGABE]], ["B", [AUSGABE, RUECK_DEFEKT]],
      ["C", [AUSGABE, RUECK_DEFEKT, RUECK_HEIL]]]) {
      const somme = zeilen(bew).reduce((s, r) => s + r.menge, 0);
      expect(somme, `état ${etat} : rien ne se perd, rien ne se compte deux fois`).toBe(ART.bestand);
    }
  });

  it("⑤ sans casse, aucune ligne de casse — le tableau ne grossit pas pour rien", () => {
    const rows = zeilen([AUSGABE, RUECK_HEIL]);
    expect(defektZeile(rows)).toBeUndefined();
    expect(lagerZeile(rows).menge, "10 − 5 dehors").toBe(5);
  });

  it("⑥ chaque ligne date de SON propre dernier mouvement", () => {
    const rows = zeilen([AUSGABE, RUECK_DEFEKT, RUECK_HEIL]);
    expect(defektZeile(rows).datum, "la casse date du retour cassé").toBe(RUECK_DEFEKT.ts);
    expect(lagerZeile(rows).datum, "le disponible date du retour sain").toBe(RUECK_HEIL.ts);
    expect(lagerZeile(rows).status, "ce qui est rentré est bien rentré").toBe("zurück im Lager");
  });

  it("⑦ un retour cassé ne change pas le disponible — donc ne date pas sa ligne", () => {
    const rows = zeilen([AUSGABE, RUECK_DEFEKT]);
    expect(lagerZeile(rows).datum, "le dernier mouvement du disponible reste la sortie")
      .toBe(AUSGABE.ts);
  });
});

// ============================================================
//  KETTE — les VRAIS modules voisins, dans les deux sens
//    AMONT : le magasin (repository) écrit → l'aperçu le dit
//    AVAL  : l'aperçu → l'état de stock (bestandslage.js) et l'inventaire
// ============================================================
describe("n263 KETTE — magasin → aperçu → état de stock", () => {
  beforeEach(() => {
    for (const k of Object.keys(MEM)) delete MEM[k];
    setDemo(true);
    resetNotifications();
    MEM[MATERIAL_KEY] = { inventar: [{ ...ART }], bewegungen: [], rueckgaben: [],
      vorschlagEntscheidungen: {}, audit: [] };
  });

  /** L'état B, joué par la VRAIE porte du magasin. */
  const etatB = async () => {
    await materialRepository.bewegungBuchen({ artikelId: A, typ: "ausgabe", baustelle: BAU,
      menge: 6, wer: "Kampagne", empfaenger: MANN, empfaengerGeplant: false,
      abweichungGrund: "P-N263 Kampagnenkontrolle", zustand: "einsatzbereit" });
    await materialRepository.bewegungBuchen({ artikelId: A, typ: "rueckgabe", baustelle: BAU,
      menge: 1, wer: "Kampagne", zustand: "defekt",
      notiz: "P-N263 Annahme abgelehnt — Material defekt" });
    return materialRepository.uebersicht();
  };

  it("⑧ AMONT — ce que le magasin a écrit, l'aperçu le nomme : 4 sains ET 1 cassé", async () => {
    const u = await etatB();
    const stand = artikelStand(u.inventar.find((a) => a.id === A), u.bewegungen);
    expect(stand.defekt, "le magasin a bien enregistré la casse").toBe(1);
    expect(stand.imLager, "et 4 pièces restent utilisables").toBe(4);

    const rows = echtzeitUebersicht({ inventar: u.inventar, bewegungen: u.bewegungen, weeks: [] })
      .filter((r) => r.material === ART.name);
    expect(lagerZeile(rows).menge).toBe(4);
    expect(lagerZeile(rows).status).not.toBe("defekt");
    expect(defektZeile(rows).menge, "la pièce cassée existe encore et se voit").toBe(1);
  });

  it("⑨ AVAL — l'état de stock compte 1 cassé, 4 libres, et retrouve les 10", async () => {
    const u = await etatB();
    const rows = echtzeitUebersicht({ inventar: u.inventar, bewegungen: u.bewegungen, weeks: [] })
      .filter((r) => r.material === ART.name);
    const lage = bestandsLage(rows);
    expect(lage.defekt, "§6.3 : la casse est un état à elle seule").toBe(1);
    expect(lage.verfuegbar, "et les 4 saines sont LIBRES, pas cassées").toBe(4);
    expect(lage.gesamt, "MATERIAL : aucune pièce ne se volatilise en route").toBe(10);
  });

  it("⑩ AVAL — l'aperçu et l'inventaire disent le MÊME nombre (autorité unique)", async () => {
    const u = await etatB();
    const rows = echtzeitUebersicht({ inventar: u.inventar, bewegungen: u.bewegungen, weeks: [] })
      .filter((r) => r.material === ART.name);
    const inv = lagerInventar(u.inventar, [], { bewegungen: u.bewegungen })
      .find((a) => a.id === A);
    expect(defektZeile(rows).menge, "Bestand & Radar : colonne DEFEKT").toBe(inv.defekt);
    expect(lagerZeile(rows).menge, "Bestand & Radar : colonne VERFÜGBAR").toBe(inv.verfuegbar);
  });

  // La remise saine porte 2 pièces et non 1 : le VRAI magasin refuse deux
  // écritures identiques à moins de 10 s d'intervalle (Bloc 19, « protégé
  // contre les doubles scans »). À l'écran les deux retours étaient séparés de
  // deux minutes ; ici c'est la règle du voisin qui s'applique, et c'est bien
  // ce que l'étage KETTE existe pour faire valoir.
  it("⑪ CONTRE-ÉPREUVE — une remise saine de plus, et la casse tient bon", async () => {
    await etatB();
    await materialRepository.bewegungBuchen({ artikelId: A, typ: "rueckgabe", baustelle: BAU,
      menge: 2, wer: "Kampagne", zustand: "einsatzbereit", notiz: "P-N263 Gegenprobe" });
    const u = await materialRepository.uebersicht();
    const rows = echtzeitUebersicht({ inventar: u.inventar, bewegungen: u.bewegungen, weeks: [] })
      .filter((r) => r.material === ART.name);
    expect(lagerZeile(rows).menge, "6 sorties − 1 cassée − 2 rendues = 3 dehors, donc 6 libres").toBe(6);
    expect(defektZeile(rows).menge, "le dernier mouvement n'efface pas la casse").toBe(1);
    expect(bestandsLage(rows).gesamt, "et le compte reste juste : 6 + 1 + 3").toBe(10);
  });
});
