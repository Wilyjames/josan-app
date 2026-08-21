// ============================================================
//  n°306 — LE STANDORT D'UNE LIGNE DE PLAN NOMMAIT UN HOMME QUI AVAIT
//  TOUT RENDU.
//
//  LA MESURE D'AVANT, EN PRODUCTION, chunk `index-BysazaKA.js`, sur la
//  position `P-TEST40-Kegel · T12-C` :
//   · `Material-QR ▸ Übersicht` — ligne « Plan (Mosaik) » :
//       `P-TEST40-Kegel · 3 · STANDORT T14-MA-B · T12-C · 17.02.2027 ·
//        BEI MITARBEITER`
//     et, DANS LE MÊME TABLEAU, deux lignes plus bas :
//       `P-TEST40-Kegel · 4 · Alex Nguefack · T12-C · ZUGEWIESEN`.
//   · `Material ▸ Woche (bearbeiten)` KW 07 · 15.02-21.02.27, bloc
//     `T12-C` — lu à `input.placeholder` et non à l'innerText :
//       `Automatisch: bei Mitarbeiter` · STANDORT `T14-MA-B`,
//     surcharge manuelle VIDE (donc c'est bien la dérivation qui parle).
//
//  LE FAIT : `T14-MA-B` a été servi d'UNE pièce le 20.08 à 15:35
//  (`einheitNr 3`) et déchargé à 15:39 par la Rückgabe de la MÊME unité.
//  Les quatre pièces réellement dehors sont chez Alex Nguefack — l'aperçu
//  du magasin le dit, sa vue personnelle le dit, la relance lui écrit.
//
//  LA CAUSE — famille (ii), une valeur que personne ne lit ICI : le repli
//  de `materialPlanStatus` prenait la DERNIÈRE `ausgabe` du couple
//  article × Baustelle et affichait son `empfaenger`, sans regarder si ce
//  porteur détenait encore quoi que ce soit.
//
//  CE QUE CE BANC REFUSE DE FAIRE : recopier les trois conditions du
//  n°258 (`storniert` / `fehlgeschlagen` / `annahme`). L'Ausgabe de 15:35
//  n'a été ni annulée, ni refusée, ni fehlgeschlagen — elle a été RENDUE
//  par un mouvement compensatoire, et les trois conditions l'auraient
//  laissée passer. La question n'est pas « quelle est la dernière ligne »,
//  c'est « QUI DÉTIENT ENCORE ».
//
//  LE SOLL N'EST PAS RECOPIÉ DU CODE CORRIGÉ : il vient de l'autorité que
//  le module s'est donnée pour ce fait — `traegerAnteile` (n°265) — et de
//  la convention déjà ÉCRITE pour un champ qui ne porte qu'un nom : le
//  porteur de TÊTE, le plus récemment servi parmi ceux qui détiennent
//  encore (`materialVorschlaege`, l. 1526-1529, n°294).
//
//  TROIS ÉTAGES :
//   UNIT   — la règle par la surface exportée de `material/logic.js`, y
//            compris la frontière : le dernier servi qui détient ENCORE
//            reste nommé, et les branches amont ne bougent pas.
//   SOURCE — le lecteur ne re-dérive plus « qui détient » : les CINQ
//            lecteurs de ce fait lisent l'autorité, et aucun ne trie les
//            Ausgaben pour en prendre l'`empfaenger`. Sans cette exigence,
//            un sixième lecteur naîtra demain à côté.
//   KETTE  — les VRAIS modules voisins, dans les DEUX sens :
//            · AMONT `modules/dateien/logic.js#postfachMaterial` (un AUTRE
//              module) construit l'appel depuis un `week` réel et lit le
//              `standort` rendu ;
//            · AVAL  `materialPlanStatus` → `materialVerlauf` →
//              `echtzeitUebersicht` (la ligne « Plan (Mosaik) » et la ligne
//              du porteur du MÊME tableau ne peuvent plus se contredire),
//              puis → `modules/notifications/ereignisse.js`
//              (`rueckgabeFaelligNotifikationen`) : l'homme que la ligne
//              NOMME est l'homme à qui la relance ÉCRIT.
// ============================================================
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  materialPlanStatus, traegerAnteile, positionsTraeger, meinMaterial,
  materialVerlauf, echtzeitUebersicht, artikelStand, offeneRueckgaben,
} from "../logic.js";
import { postfachMaterial } from "../../dateien/logic.js";
import { rueckgabeFaelligNotifikationen } from "../../notifications/ereignisse.js";

const LOGIC = readFileSync(new URL("../logic.js", import.meta.url), "utf8");
const WAECHTER = readFileSync(new URL("../components/MaterialWaechter.jsx", import.meta.url), "utf8");

const ART = { id: "mat-n306-kegel", name: "P-N306-Kegel", bestand: 10,
  kategorie: "sonstiges", standort: "Lager" };
const BS = "T12-C";

// Le décor reproduit le fait mesuré : un porteur servi tôt qui garde tout,
// puis un second servi PLUS TARD et déchargé quelques minutes après.
const AUSGABE_ALEX = { id: "b-alex", artikelId: ART.id, typ: "ausgabe", menge: 4,
  baustelle: BS, empfaenger: "Alex Nguefack", empfaengerId: "ma-alex",
  wer: "dispo@josan", uebergabeArt: "direkt", ts: "2026-08-20T10:44:37.000Z" };
const AUSGABE_TARDIVE = { id: "b-t14", artikelId: ART.id, typ: "ausgabe", menge: 1,
  baustelle: BS, empfaenger: "T14-MA-B", empfaengerId: "ma-t14b",
  wer: "dispo@josan", uebergabeArt: "direkt", einheitNr: 3,
  ts: "2026-08-20T13:35:23.000Z" };
const RUECKGABE_TARDIVE = { id: "b-t14-retour", artikelId: ART.id, typ: "rueckgabe",
  menge: 1, baustelle: BS, wer: "dispo@josan", uebergabeArt: "direkt", einheitNr: 3,
  ts: "2026-08-20T13:39:16.000Z" };

const BEWEGUNGEN = [AUSGABE_ALEX, AUSGABE_TARDIVE, RUECKGABE_TARDIVE];
const POSITION = { name: ART.name, menge: "3", tag: 2 };

// `days[2]` porte une heure : c'est ce qui fait d'un jour un jour d'Einsatz
// pour `baustelleEnde` (l'autorité de la fin de chantier), comme dans le plan.
const jour = (d) => Array.from({ length: 7 }, (_, i) => (i === d ? { uhrzeit: "07:00" } : {}));

const WEEK = {
  monday: "2027-02-15",
  blocks: [{ titles: [BS], days: jour(2), mat: [{ ...POSITION }] }],
};

describe("n°306 · UNIT — le Standort dit qui DÉTIENT, pas qui a été servi en dernier", () => {
  it("① le dernier servi a tout rendu : la position ne le nomme plus", () => {
    const st = materialPlanStatus(POSITION, BS, [ART], BEWEGUNGEN, []);
    expect(st.standort).not.toBe("T14-MA-B");
    expect(st.standort).toBe("Alex Nguefack");
    expect(st.status).toBe("bei Mitarbeiter");
  });

  it("② le nom rendu est celui de l'autorité du module, pas un second calcul", () => {
    const draussen = artikelStand(ART, BEWEGUNGEN).jeBaustelle[BS];
    const { anteile } = traegerAnteile(BEWEGUNGEN,
      { artikelId: ART.id, baustelle: BS, menge: draussen });
    const st = materialPlanStatus(POSITION, BS, [ART], BEWEGUNGEN, []);
    expect(anteile.map((t) => t.name)).toEqual(["Alex Nguefack"]);
    expect(st.standort).toBe(anteile[0].name);
    expect(st.mengeDraussen).toBe(draussen);
  });

  it("③ personne ne détient nommément : la position reste sur la Baustelle", () => {
    // Une sortie sans destinataire (« auf Baustelle angekommen ») : aucun nom
    // ne peut être inventé, et l'ancienne branche disait déjà vrai.
    const anonyme = [{ id: "b-anon", artikelId: ART.id, typ: "ausgabe", menge: 2,
      baustelle: BS, empfaenger: "", wer: "dispo@josan", uebergabeArt: "direkt",
      ts: "2026-08-20T09:00:00.000Z" }];
    const st = materialPlanStatus(POSITION, BS, [ART], anonyme, []);
    expect(st.status).toBe("auf Baustelle");
    expect(st.standort).toBe(BS);
    expect(st.mengeDraussen).toBe(2);
  });

  it("④ tout le monde a rendu SAUF le dernier servi : lui reste nommé", () => {
    // La frontière — le correctif ne doit pas renverser les cas qui étaient
    // justes. Ici c'est Alex qui est déchargé, et T14-MA-B qui garde sa pièce.
    const inverse = [AUSGABE_ALEX,
      { id: "b-alex-retour", artikelId: ART.id, typ: "rueckgabe", menge: 4,
        baustelle: BS, wer: "dispo@josan", ts: "2026-08-20T12:00:00.000Z" },
      AUSGABE_TARDIVE];
    const st = materialPlanStatus(POSITION, BS, [ART], inverse, []);
    expect(st.status).toBe("bei Mitarbeiter");
    expect(st.standort).toBe("T14-MA-B");
    expect(st.mengeDraussen).toBe(1);
  });

  it("⑤ deux porteurs détiennent : le champ nomme le porteur de TÊTE", () => {
    // La convention est celle que le module s'est déjà donnée pour un champ
    // qui ne porte qu'un nom (`materialVorschlaege`, empfaenger = traeger[0]) :
    // le plus RÉCEMMENT servi parmi ceux qui détiennent encore.
    const deux = [AUSGABE_ALEX, AUSGABE_TARDIVE];
    const draussen = artikelStand(ART, deux).jeBaustelle[BS];
    const { anteile } = traegerAnteile(deux,
      { artikelId: ART.id, baustelle: BS, menge: draussen });
    const st = materialPlanStatus(POSITION, BS, [ART], deux, []);
    expect(anteile.map((t) => t.name)).toEqual(["T14-MA-B", "Alex Nguefack"]);
    expect(st.standort).toBe(anteile[0].name);
    expect(st.mengeDraussen).toBe(5);
  });

  it("⑥ MATERIAL — la quantité dehors ne dépend jamais du nom affiché", () => {
    const draussen = artikelStand(ART, BEWEGUNGEN).jeBaustelle[BS];
    expect(draussen).toBe(4);              // 4 sortis + 1 sorti − 1 rendu
    expect(materialPlanStatus(POSITION, BS, [ART], BEWEGUNGEN, []).mengeDraussen)
      .toBe(draussen);
    const { anteile, rest } = traegerAnteile(BEWEGUNGEN,
      { artikelId: ART.id, baustelle: BS, menge: draussen });
    expect(anteile.reduce((s, t) => s + t.menge, 0) + rest).toBe(draussen);
  });

  it("⑦ les branches amont gardent la priorité — le repli ne les court-circuite pas", () => {
    const enPruefung = [{ id: "r1", artikelId: ART.id, baustelle: BS,
      status: "pruefung", menge: 4, maName: "Alex Nguefack" }];
    expect(materialPlanStatus(POSITION, BS, [ART], BEWEGUNGEN, enPruefung).status)
      .toBe("Rückgabe in Prüfung");
    const depotOffen = [...BEWEGUNGEN, { id: "b-depot", artikelId: ART.id,
      typ: "ausgabe", menge: 2, baustelle: BS, empfaenger: "Alex Nguefack",
      wer: "dispo@josan", uebergabeArt: "depot", ts: "2026-08-20T14:00:00.000Z" }];
    expect(materialPlanStatus(POSITION, BS, [ART], depotOffen, []).status)
      .toBe("Ausgabe in Prüfung");
  });

  it("⑧ rien dehors : les issues « im Lager » et « Ausgabe geplant » sont intactes", () => {
    const rendu = [AUSGABE_ALEX, { id: "b-tout-rendu", artikelId: ART.id,
      typ: "rueckgabe", menge: 4, baustelle: BS, wer: "dispo@josan",
      ts: "2026-08-20T15:00:00.000Z" }];
    const st = materialPlanStatus(POSITION, BS, [ART], rendu, []);
    expect(st.status).toBe("im Lager");
    expect(st.standort).toBe("Lager");
    expect(materialPlanStatus(POSITION, BS, [ART], [], []).status).toBe("Ausgabe geplant");
    expect(materialPlanStatus({ name: "Inexistant" }, BS, [ART], [], []).status)
      .toBe("nicht im Bestand");
  });
});

describe("n°306 · SOURCE — un seul calcul de « qui détient », et il ne renaît pas", () => {
  const corps = (nom) => {
    const i = LOGIC.indexOf(`export function ${nom}(`);
    if (i < 0) throw new Error(`fonction introuvable : ${nom}`);
    const j = LOGIC.indexOf("\nexport function ", i + 1);
    return LOGIC.slice(i, j < 0 ? LOGIC.length : j);
  };

  it("⑨ `materialPlanStatus` lit l'autorité au lieu de trier les Ausgaben", () => {
    const c = corps("materialPlanStatus");
    expect(c).toContain("traegerAnteile(bewegungen");
    // le tri « dernière ausgabe → empfaenger » a disparu du repli
    expect(c).not.toMatch(/const bei = clean\(letzte/);
    expect(c).not.toMatch(/letzte && letzte\.empfaenger/);
  });

  it("⑩ les CINQ lecteurs de ce fait passent par la même autorité", () => {
    // `echtzeitUebersicht`, `positionsTraeger`, `meinMaterial`,
    // `materialPlanStatus` dans le module ; la sentinelle de relance dehors.
    for (const nom of ["echtzeitUebersicht", "positionsTraeger", "meinMaterial",
      "materialPlanStatus"]) {
      expect(corps(nom)).toMatch(/traegerAnteile\(/);
    }
    expect(WAECHTER).toMatch(/traegerAnteile\(/);
    // et `letzterEmpfaenger`, supprimé par le n°294, ne renaît ni comme
    // fonction ni comme appel — il ne reste que son récit en commentaire.
    expect(LOGIC).not.toMatch(/function letzterEmpfaenger/);
    expect(LOGIC).not.toMatch(/letzterEmpfaenger\(/);
  });
});

describe("n°306 · KETTE — les vrais voisins, dans les deux sens", () => {
  it("⑪ AMONT `dateien/logic.js#postfachMaterial` construit l'appel et lit un nom vrai", () => {
    const volet = postfachMaterial(WEEK, 0,
      { inventar: [ART], bewegungen: BEWEGUNGEN, rueckgaben: [] });
    expect(volet).toHaveLength(1);
    expect(volet[0].status).toBe("bei Mitarbeiter");
    expect(volet[0].standort).toBe("Alex Nguefack");
    expect(volet[0].standort).not.toBe("T14-MA-B");
  });

  it("⑫ AVAL le MÊME tableau ne se contredit plus : ligne de plan et ligne de porteur", () => {
    const rows = echtzeitUebersicht({ inventar: [ART], bewegungen: BEWEGUNGEN,
      weeks: [WEEK], rueckgaben: [] });
    const plan = rows.find((r) => r.letzteBewegung === "Plan (Mosaik)"
      && r.baustelle === BS);
    const porteur = rows.find((r) => r.status === "zugewiesen" && r.baustelle === BS);
    expect(plan).toBeTruthy();
    expect(porteur).toBeTruthy();
    expect(porteur.empfaenger).toBe("Alex Nguefack");
    expect(plan.standort).toBe(porteur.standort);   // c'était `T14-MA-B` vs `Alex`
    // et le passage par `materialVerlauf` porte le même nom
    const v = materialVerlauf([WEEK],
      { inventar: [ART], bewegungen: BEWEGUNGEN, rueckgaben: [] })
      .find((x) => x.baustelle === BS && x.tag !== "QR");
    expect(v.standort).toBe("Alex Nguefack");
  });

  it("⑬ AVAL l'homme que la ligne NOMME est l'homme à qui la relance ÉCRIT", () => {
    // `weeks` place la fin d'Einsatz avant `now` : la relance est due.
    const passe = { monday: "2026-08-10",
      blocks: [{ titles: [BS], days: jour(0), mat: [{ ...POSITION }] }] };
    const offen = offeneRueckgaben([ART], BEWEGUNGEN, [passe],
      new Date("2026-08-21T02:00:00Z"), []);
    const position = offen.find((o) => o.baustelle === BS);
    expect(position.einsatzVorbei).toBe(true);
    const traegerVon = (o) => traegerAnteile(BEWEGUNGEN,
      { artikelId: o.artikelId, baustelle: o.baustelle, menge: o.menge })
      .anteile.map((t) => ({ id: t.bewegung.empfaengerId, name: t.name, menge: t.menge }));
    const notifs = rueckgabeFaelligNotifikationen([position], traegerVon);
    const auxPorteurs = notifs.filter((n) => String(n.an || "").startsWith("ma:"));
    expect(auxPorteurs).toHaveLength(1);
    expect(auxPorteurs[0].an).toBe("ma:ma-alex");
    expect(notifs.some((n) => String(n.an || "").includes("ma-t14b"))).toBe(false);
    const st = materialPlanStatus(POSITION, BS, [ART], BEWEGUNGEN, []);
    expect(st.standort).toBe(traegerVon(position)[0].name);
  });

  it("⑭ AVAL la vue personnelle et la ligne du magasin nomment le même homme", () => {
    const mien = meinMaterial([ART], BEWEGUNGEN, "Alex Nguefack");
    const pos = mien.find((x) => x.baustelle === BS);
    expect(pos.menge).toBe(4);
    expect(meinMaterial([ART], BEWEGUNGEN, "T14-MA-B")).toHaveLength(0);
    const { traeger } = positionsTraeger(BEWEGUNGEN,
      { artikelId: ART.id, baustelle: BS, menge: 4 });
    expect(traeger.map((t) => t.name)).toEqual(["Alex Nguefack"]);
    expect(materialPlanStatus(POSITION, BS, [ART], BEWEGUNGEN, []).standort)
      .toBe(traeger[0].name);
  });
});
