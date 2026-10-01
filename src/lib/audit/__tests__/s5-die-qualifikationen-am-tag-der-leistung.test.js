// ============================================================
//  S5 · 01.10.2026 — LES QUALIFICATIONS À LA DATE DES PRESTATIONS.
//  (Concept concret FR v1 §7, troisième ligne du tableau ; concept DB, la
//  ligne que la lettre cite en premier ; registre des obligations de S1.)
//
//  CE QUE CE BANC TIENT, et c'est la raison d'être de la ligne : le jugement
//  se fait AU JOUR DE LA PRESTATION, pas aujourd'hui. Une pièce échue depuis
//  qui était valable ce jour-là ne compte pas comme un manquement ; une pièce
//  valable aujourd'hui mais qui ne l'était pas ce jour-là en est un. C'est
//  exactement ce que la Deutsche Bahn reproche, et c'est le seul point de
//  l'Audit-Probe où un manque engage la maison sur une personne nommée.
//
//  ET IL TIENT L'AUTRE MOITIÉ, celle qu'on préfère taire : la date de DÉPÔT
//  d'un titre n'est enregistrée nulle part. On ne peut donc pas établir qu'un
//  titre était là le jour de l'affectation, et la ligne reste « non évaluée »
//  au lieu de passer au vert. Un faux « non évalué » est aussi grave qu'un
//  faux vert ; un faux vert sur CETTE ligne-là est pire que les deux.
//
//  DEUX ÉTAGES.
//    UNITÉ  — la traduction des titres, le rattachement par le slug de la
//             maison, la source muette contre la liste vide, et la réduction
//             des sept résultats du §5 aux trois états de la probe.
//    CHAÎNE — de l'équipe d'un chantier jusqu'à la ligne ③ de l'examen.
//
//  DONNÉES INVENTÉES : « Theo Muster », « Gerda Muster », « A-MUSTER-42 ».
// ============================================================
import { describe, it, expect } from "vitest";
import { qualifikationenFuerProbe, nachweiseAusQualis } from "../quellen.js";
import { auditProbe } from "../probe.js";
import { DECKUNG } from "../../pflichten/index.js";

const JETZT = new Date("2026-10-01T06:00:00.000Z");
const ZIEL = { art: "akte", id: "AKTE-2026-0042", bezeichnung: "Musterstadt Hbf" };
// La semaine de la prestation : du 21 au 25 septembre.
const ZEITRAUM = { von: "2026-09-21", bis: "2026-09-25" };

/** `state:qualis` tel que la maison le porte : `{ maId, name, ablauf }`. */
const QUALI = (maId, name, ablauf) => ({ maId, name, ablauf });

// ============================================================
describe("UNITÉ · les titres d'une personne, mis en forme", () => {
  it("le rattachement passe par le slug de la maison, accents compris", () => {
    const qualis = [QUALI("theo-muster", "SAKRA", "2026-12-31"), QUALI("gerda-muster", "BÜP", "2026-12-31")];
    expect(nachweiseAusQualis(qualis, "Theo Muster")).toEqual([
      { titel: "SAKRA", gueltigVon: null, gueltigBis: "2026-12-31" },
    ]);
    // ET C'EST TOUT L'INTÉRÊT D'EMPLOYER `slug` : il normalise les accents,
    // donc « Théo Müster » retrouve les titres rangés sous « theo-muster ». Une
    // comparaison écrite à la main les aurait manqués, et la personne serait
    // sortie « sans titre » pour une cédille.
    expect(nachweiseAusQualis(qualis, "Théo Müster")).toEqual([
      { titel: "SAKRA", gueltigVon: null, gueltigBis: "2026-12-31" },
    ]);
  });

  it("UNE SOURCE MUETTE N'EST PAS UNE LISTE VIDE", () => {
    expect(nachweiseAusQualis(null, "Theo Muster"), "pas lu").toBeNull();
    expect(nachweiseAusQualis(undefined, "Theo Muster")).toBeNull();
    expect(nachweiseAusQualis([], "Theo Muster"), "lu, et personne n'a de titre").toEqual([]);
  });

  it("un titre sans échéance se rend sans borne : c'est la couverture qui décide, pas cet appel", () => {
    expect(nachweiseAusQualis([QUALI("theo-muster", "SAKRA", "")], "Theo Muster"))
      .toEqual([{ titel: "SAKRA", gueltigVon: null, gueltigBis: null }]);
  });
});

// ============================================================
describe("UNITÉ · ce qui empêche de juger se dit, au lieu de se deviner", () => {
  it("sans période, rien n'est évalué : juger au mauvais jour serait pire que ne pas juger", () => {
    expect(qualifikationenFuerProbe({
      team: [{ name: "Theo Muster", funktion: "SAKRA" }], qualis: [], zeitraum: null, jetzt: JETZT,
    })).toBeNull();
    expect(qualifikationenFuerProbe({
      team: [{ name: "Theo Muster", funktion: "SAKRA" }], qualis: [], zeitraum: { bis: "2026-09-25" }, jetzt: JETZT,
    })).toBeNull();
  });

  it("sans équipe lue, rien n'est évalué", () => {
    expect(qualifikationenFuerProbe({ team: null, qualis: [], zeitraum: ZEITRAUM, jetzt: JETZT })).toBeNull();
  });

  it("une équipe lue et vide rend une liste vide : les sources ont parlé", () => {
    expect(qualifikationenFuerProbe({ team: [], qualis: [], zeitraum: ZEITRAUM, jetzt: JETZT })).toEqual([]);
  });

  it("une personne sans nom ne compte pas, et n'invente pas une ligne", () => {
    expect(qualifikationenFuerProbe({
      team: [{ name: "  ", funktion: "SAKRA" }], qualis: [], zeitraum: ZEITRAUM, jetzt: JETZT,
    })).toEqual([]);
  });
});

// ============================================================
describe("CHAÎNE · de l'équipe à la ligne ③ de l'examen", () => {
  const equipe = [{ name: "Theo Muster", funktion: "SAKRA" }];

  it("un titre valable LE JOUR DE LA PRESTATION couvre, même s'il a expiré depuis", () => {
    // Échu le 30.09, prestation du 21 au 25 : le jour de la prestation, il
    // était valable. Punir ici serait reprocher un fait qui n'a pas eu lieu.
    const aus = qualifikationenFuerProbe({
      team: equipe, qualis: [QUALI("theo-muster", "SAKRA", "2026-09-30")], zeitraum: ZEITRAUM, jetzt: JETZT,
    });
    expect(aus).toHaveLength(1);
    expect(aus[0]).toMatchObject({ personId: "Theo Muster", gueltigAmTag: true, deckung: DECKUNG.GEDECKT });
  });

  it("un titre ÉCHU AVANT la prestation est un manquement, et il se nomme", () => {
    const aus = qualifikationenFuerProbe({
      team: equipe, qualis: [QUALI("theo-muster", "SAKRA", "2026-09-01")], zeitraum: ZEITRAUM, jetzt: JETZT,
    });
    expect(aus[0].gueltigAmTag).toBe(false);
    expect(aus[0].deckung).toBe(DECKUNG.ABGELAUFEN);
  });

  it("aucun titre du tout, la source ayant parlé : manquant, pas inconnu", () => {
    const aus = qualifikationenFuerProbe({ team: equipe, qualis: [], zeitraum: ZEITRAUM, jetzt: JETZT });
    expect(aus[0].gueltigAmTag).toBe(false);
    expect(aus[0].deckung).toBe(DECKUNG.FEHLT);
  });

  it("LA SOURCE MUETTE NE DEVIENT PAS UN MANQUEMENT : elle reste un inconnu", () => {
    const aus = qualifikationenFuerProbe({ team: equipe, qualis: null, zeitraum: ZEITRAUM, jetzt: JETZT });
    expect(aus[0].gueltigAmTag, "ni vrai ni faux").toBeNull();
    expect(aus[0].deckung).toBe(DECKUNG.NICHT_BEWERTET);
  });

  it("UNE FONCTION QUE LE CATALOGUE NE CONNAÎT PAS reste un inconnu, jamais un « rien à couvrir »", () => {
    // Mesuré : « Bürokraft » n'est pas dans FUNKTION_SCHEIN, qui est indexé par
    // les codes de fonction de la maison. Le registre ne conclut donc pas
    // « aucune exigence » — il ne sait pas s'il en faut une. C'est la bonne
    // réponse : conclure « rien à couvrir » sur une fonction inconnue serait
    // exactement le faux vert que cette ligne existe pour empêcher.
    const aus = qualifikationenFuerProbe({
      team: [{ name: "Gerda Muster", funktion: "Bürokraft" }], qualis: [], zeitraum: ZEITRAUM, jetzt: JETZT,
    });
    expect(aus).toHaveLength(1);
    expect(aus[0]).toMatchObject({ personId: "Gerda Muster", gueltigAmTag: null, deckung: DECKUNG.NICHT_BEWERTET });
  });

  it("MESURÉ : aucune fonction de la maison n'est aujourd'hui « connue sans exigence »", () => {
    // Le registre prévoit ce cas (une fonction que le catalogue connaît et à
    // laquelle il n'attache aucun titre) et rend alors zéro obligation. Mais
    // sur le catalogue d'aujourd'hui, il n'est PAS atteignable : les treize
    // codes de FUNKTION_SCHEIN couvrent tous les codes de fonction, et « 302 »
    // est un code de COMBINAISON que `funktionsCode` refuse de prendre pour une
    // fonction. Toute fonction rend donc soit une exigence, soit un inconnu —
    // jamais un « rien à couvrir ». On l'écrit ici pour que le jour où un code
    // sans titre apparaîtra, ce banc le dise au lieu de le laisser passer.
    for (const funktion of ["302", "Bürokraft"]) {
      const aus = qualifikationenFuerProbe({
        team: [{ name: "Gerda Muster", funktion }], qualis: [], zeitraum: ZEITRAUM, jetzt: JETZT,
      });
      expect(aus, funktion || "(vide)").toHaveLength(1);
      expect(aus[0].gueltigAmTag, funktion || "(vide)").toBeNull();
    }
  });

  it("UN ANGLE MORT MESURÉ : une personne SANS fonction disparaît de l'examen", () => {
    // Le registre ne peut pas dire quel titre exiger de quelqu'un dont on ne
    // connaît pas la fonction, et il rend donc zéro obligation. Conséquence : la
    // personne ne compte NI comme couverte NI comme inconnue — elle n'apparaît
    // pas. Ce n'est pas un faux vert (rien n'est déclaré en règle), mais c'est
    // un silence, et un silence sur cette ligne-là se paie devant un auditeur.
    // Le jour où l'équipe portera la fonction de chacun, ce cas disparaîtra ;
    // en attendant il est écrit ici et dans le rapport.
    const aus = qualifikationenFuerProbe({
      team: [{ name: "Gerda Muster", funktion: "" }, { name: "Theo Muster", funktion: "SAKRA" }],
      qualis: [], zeitraum: ZEITRAUM, jetzt: JETZT,
    });
    expect(aus.map((x) => x.personId), "seul celui dont on connaît la fonction est examiné")
      .toEqual(["Theo Muster"]);
  });

  it("la ligne ③ de l'examen reste NON ÉVALUÉE faute de date d'entrée, même quand tout est valable", () => {
    // C'est le point que la lettre de la DB vise : on sait que le titre était
    // valable ce jour-là, on ne sait pas qu'il était DÉJÀ LÀ ce jour-là.
    const quellen = {
      qualifikationen: qualifikationenFuerProbe({
        team: equipe, qualis: [QUALI("theo-muster", "SAKRA", "2026-12-31")], zeitraum: ZEITRAUM, jetzt: JETZT,
      }),
    };
    const z = auditProbe({ ziel: ZIEL, zeitraum: ZEITRAUM, quellen, jetzt: JETZT.toISOString() })
      .zeilen.find((x) => x.punkt === "qualifikationen");
    expect(z.gedeckt).toBeNull();
    expect(z.fehlendeQuelle).toBe("eingangsdatum");
    expect(z.zahlen).toMatchObject({ gesamt: 1, nichtGueltig: 0, ohneGueltigkeit: 0, ohneEingangsdatum: 1 });
  });

  it("et un titre échu avant la prestation rend la ligne OUVERTE, pas « non évaluée »", () => {
    const quellen = {
      qualifikationen: qualifikationenFuerProbe({
        team: equipe, qualis: [QUALI("theo-muster", "SAKRA", "2026-09-01")], zeitraum: ZEITRAUM, jetzt: JETZT,
      }),
    };
    const z = auditProbe({ ziel: ZIEL, zeitraum: ZEITRAUM, quellen, jetzt: JETZT.toISOString() })
      .zeilen.find((x) => x.punkt === "qualifikationen");
    expect(z.gedeckt, "un manque CONNU l'emporte sur l'inconnu de la date d'entrée").toBe(false);
    expect(z.gesten[0]).toMatchObject({ art: "person", id: "Theo Muster" });
  });
});
