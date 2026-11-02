// ============================================================
//  16.08 · TEST 21 · DÉFAUT n°187 — LA CASCADE DE STATUTS LAISSAIT UNE
//  TRACE FANTÔME DANS LA BOÎTE DE LA DISPOSITION.
//
//  Le TEST 21 exige la cascade sur UNE MÊME Schicht —
//      offen → Erfolgreich → Problem → Ausfallschicht → Storniert
//  — et, mot pour mot : « qu'aucun état intermédiaire ne laisse de trace
//  fantôme ».
//
//  Jouée en production le 16.08 sur `P-TEST17-STORNO` (mercredi 19.08).
//  Les CINQ transitions sont bien tracées au Verlauf, chacune avec son
//  vorher → nachher. État final : **Storniert**. Et pourtant, dans la boîte
//  du Teamleiter :
//
//      dispo:teamleiter · schicht_problem
//      « P-TEST17-STORNO · Mittwoch — die Einsatzleitung hat ein Problem
//        festgestellt: … Ursache klären und Folgen prüfen. »
//
//  Une escalade « clarifie la cause et vérifie les conséquences » pour une
//  journée qui n'aura pas lieu. L'état `Problem` était une MARCHE, pas une
//  destination — et il a laissé sa consigne derrière lui.
//
//  CAUSE, famille (iii) — un déclencheur manquant, à DEUX étages :
//    1. `VERALTET_BEI_STORNO` était une liste blanche de DEUX types
//       (`schicht_zuweisung`, `schicht_aenderung`) ;
//    2. et la purge d'App.jsx ne parcourait que les boîtes `art:"ma"`.
//       Une notification adressée à `dispo:*` restait donc invisible même
//       si son type avait figuré dans la liste. Corriger l'un sans l'autre
//       n'aurait RIEN changé — c'est pourquoi le banc mesure les deux.
//
//  LA DOCTRINE EXISTAIT DÉJÀ, écrite au S-077 : « Une consigne périmée ne
//  se corrige pas en ajoutant un message : elle se retire. » Elle ne valait
//  que pour le Mitarbeiter ; la Disposition gardait ses consignes mortes.
//
//  `material_geplant` N'Y ENTRE PAS — et ce revirement est le plus
//  instructif de ce tick. Je l'y avais mise, par le même raisonnement
//  (« bitte Status & Bestand pflegen » est une consigne d'action). Le banc
//  passait au vert. Mais la RE-MESURE en production l'a montrée toujours
//  présente après l'annulation — parce que mon banc fabriquait le payload
//  avec MON ciblage au lieu de mesurer celui de l'appelant réel :
//
//      ziel attendu par la purge : { weekTag, block, tag: <jour 0-6> }
//      ziel réel du Material     : { view, wi, tag: "17.08-23.08.26", bi }
//
//  Le même nom `tag` désigne le JOUR chez l'un et la SEMAINE chez l'autre.
//  Et surtout : ce ciblage ne porte AUCUN jour — la purge ne pourrait donc
//  pas prouver que la consigne vise le jour annulé, et la retirer
//  effacerait peut-être un besoin encore valable pour un autre jour du
//  même bloc. On ne retire que ce qu'on sait périmé.
// ============================================================
import { describe, it, expect } from "vitest";
import { veralteteSchichtNotifs, VERALTET_BEI_STORNO, DISPO_BOXEN_BEI_STORNO,
  schichtProblemNotif, materialGeplantNotif, schichtZuweisungNotif,
  baustelleStorniertNotif } from "../modules/notifications/ereignisse.js";

const ZIEL = { weekTag: "17.08-23.08.26", block: 2, tag: 2 };
const ANDERER_TAG = { weekTag: "17.08-23.08.26", block: 2, tag: 3 };
const mk = (id, typ, an, ziel) => ({ id, typ, an, ziel: { tab: "plan", ...ziel } });

describe("n°187 · UNIT — ce qui se retire quand la Schicht est annulée", () => {
  it("① le défaut d'origine, REJOUÉ : l'ancienne liste ignorait le Problem", () => {
    const alteListe = ["schicht_zuweisung", "schicht_aenderung"];
    expect(alteListe.includes("schicht_problem"),
      "sans cette reproduction, le banc ne mesurerait rien").toBe(false);
    expect(VERALTET_BEI_STORNO.includes("schicht_problem"),
      "aujourd'hui elle le connaît").toBe(true);
  });

  it("② ⭐ une consigne « Problem » du jour annulé est retirée", () => {
    const liste = [mk("n1", "schicht_problem", "dispo:teamleiter", ZIEL)];
    expect(veralteteSchichtNotifs(liste, ZIEL)).toEqual(["n1"]);
  });

  it("③ ⭐ mais PAS « Material bitte pflegen » — son ciblage n'a pas de jour", () => {
    // Mesuré en production : son ziel réel est
    //   { view:"material", wi:2, tag:"17.08-23.08.26", bi:2 }
    // où `tag` est la SEMAINE. Sans jour, on ne peut pas prouver qu'elle
    // vise le jour annulé — la retirer effacerait peut-être une consigne
    // valable pour un autre jour du même bloc.
    const echtesZiel = { view: "material", wi: 2, tag: "17.08-23.08.26", bi: 2 };
    const liste = [{ id: "n2", typ: "material_geplant", an: "dispo:material", ziel: echtesZiel }];
    expect(veralteteSchichtNotifs(liste, ZIEL),
      "on ne retire que ce qu'on sait périmé").toEqual([]);
    expect(VERALTET_BEI_STORNO.includes("material_geplant")).toBe(false);
  });

  it("④ ⭐ mais l'ANNONCE de l'annulation reste — sinon on efface la nouvelle", () => {
    const liste = [mk("n3", "baustelle_storniert", "ma:m1", ZIEL)];
    expect(veralteteSchichtNotifs(liste, ZIEL),
      "retirer le message qui annonce l'annulation serait absurde").toEqual([]);
  });

  it("⑤ le ciblage reste exact : annuler le mercredi ne touche pas le jeudi", () => {
    const liste = [mk("n4", "schicht_problem", "dispo:teamleiter", ANDERER_TAG)];
    expect(veralteteSchichtNotifs(liste, ZIEL)).toEqual([]);
  });

  it("⑥ sans ciblage fin, on ne retire RIEN — on n'efface pas au hasard", () => {
    const liste = [mk("n5", "schicht_problem", "dispo:teamleiter", ZIEL)];
    expect(veralteteSchichtNotifs(liste, { weekTag: "17.08-23.08.26" })).toEqual([]);
    expect(veralteteSchichtNotifs(liste, {})).toEqual([]);
  });

  it("⑦ les deux types historiques n'ont pas été perdus en chemin", () => {
    for (const typ of ["schicht_zuweisung", "schicht_aenderung"])
      expect(VERALTET_BEI_STORNO.includes(typ), `type : ${typ}`).toBe(true);
  });
});

// ------------------------------------------------------------
//  ÉTAGE 2 — KETTE : les payloads RÉELS, et les boîtes où ils vivent.
//  Sens 1 (émission → purge) : ce que les producteurs fabriquent doit être
//    reconnu par la purge, avec le même `ziel` et le même `typ`.
//  Sens 2 (purge → boîtes) : la liste des boîtes balayées doit couvrir les
//    destinataires réels de ces payloads — sinon la purge cherche là où
//    rien n'est rangé.
// ------------------------------------------------------------
describe("n°187 · KETTE — la purge cherche là où les consignes sont rangées", () => {
  const problem = { ...schichtProblemNotif("P-TEST17-STORNO",
    { tag: "Mittwoch", grund: "Kaskade", ziel: ZIEL }), id: "p1" };
  const material = { ...materialGeplantNotif("P-TEST17-STORNO", ZIEL), id: "m1" };
  const zuweisung = { ...schichtZuweisungNotif("74mhuf0", "P-TEST17-STORNO", ZIEL), id: "z1" };
  const storniert = { ...baustelleStorniertNotif("74mhuf0", "P-TEST17-STORNO",
    "Storniert", ZIEL, "Kunde abgesagt"), id: "s1" };

  it("⑧ ⭐ le vrai payload du Problem est reconnu ; le Material ne l'est pas", () => {
    const ids = veralteteSchichtNotifs([problem, material, zuweisung, storniert], ZIEL);
    expect(ids.sort()).toEqual(["p1", "z1"]);
    expect(ids, "l'annonce d'annulation survit").not.toContain("s1");
    expect(ids, "le Material n'a pas de jour dans son ciblage").not.toContain("m1");
  });

  it("⑨ ⭐ chaque payload retiré vit dans une boîte que la purge balaye", () => {
    // C'est le second étage du défaut : le type dans la liste ne suffit pas
    // si personne ne regarde la boîte.
    const boxen = new Set(["ma", ...DISPO_BOXEN_BEI_STORNO.map((d) => `dispo:${d}`)]);
    for (const n of [problem]) {
      const an = String(n.an || "");
      const ok = an.startsWith("ma:") ? boxen.has("ma") : boxen.has(an);
      expect(ok, `personne ne balaye la boîte « ${an} »`).toBe(true);
    }
  });

  it("⑩ ⭐ le Problem va bien au Teamleiter, pas au Mitarbeiter", () => {
    // invariant hérité : nommer un problème n'accuse personne.
    expect(problem.an).toBe("dispo:teamleiter");
    expect(DISPO_BOXEN_BEI_STORNO).toContain("teamleiter");
  });

  it("⑪ la boîte Material reste balayée — prête si son ciblage s'affine un jour", () => {
    expect(material.an).toBe("dispo:material");
    expect(DISPO_BOXEN_BEI_STORNO).toContain("material");
  });
});
