// ============================================================
//  E1 · U1.1 — LE BEFUND : TROIS COUCHES, JAMAIS FONDUES.
//
//  Source : KONZEPT-EINSATZSTEUERUNG-360 §6 étape 1 —
//
//      « Le Befund en lecture seule — le tiroir répond aux 3+1 questions sur
//        le plan actuel. Ne touche à rien, et révèle immédiatement si la
//        donnée est assez bonne pour le reste. »
//
//  Trois couches, et le concept insiste : **jamais fondues**.
//    A · les INTERDITS   — viennent de la porte (U0.2). Ils bloquent.
//    B · les AVERTISSEMENTS — ArbZG, repos, certificat périmé, pas de lit.
//        Ils ne bloquent JAMAIS : « l'app avertit, elle ne décide pas à la
//        place de l'Einsatzleiter — il peut avoir une raison ».
//    D · la DATENLAGE    — ce qu'elle ne sait pas.
//  « Chaque item porte son motif ET SA RÉPARATION. »
//
//  POURQUOI LA SÉPARATION EST L'INVARIANT. Fondre B dans A ferait refuser ce
//  que la maison accepte (un certificat en cours de renouvellement, une
//  Doppelschicht assumée). Fondre D dans B ferait passer « je ne sais pas »
//  pour « c'est mauvais » — et c'est le retournement que tout ce concept
//  combat : ne rien savoir de quelqu'un ne doit jamais devenir un jugement.
//
//  Ce banc verrouille la FAMILLE :
//
//   F1  les trois couches existent et ne se mélangent pas.
//   F2  la couche A vient de la PORTE — mêmes codes, pas une réécriture.
//   F3  un avertissement ne bloque JAMAIS. `erlaubt` ne regarde que A.
//   F4  chaque item porte un motif ET une réparation. Aucun des deux vide.
//   F5  la Datenlage NOMME ce qu'elle ignore, et n'invente rien.
//   F6  un brouillon vide rend trois couches vides, pas une exception.
//   F7  le résumé compte en NOMBRES — jamais en pourcentages.
//
//  Aucune assertion n'est tirée de l'implémentation : elle n'existait pas
//  quand ce fichier a été écrit.
// ============================================================
import { describe, it, expect } from "vitest";
import { befund, EBENE, HINWEIS, SPERRE } from "../logic.js";

// n°393 — la clé se fabrique comme le plan la fabrique, jamais à la main.
import { arbzgSchluessel } from "../../../lib/format.js";
const ANNA = { id: "ma-anna", name: "Anna Weber", start: "Beispielweg 7, Rodgau" };
const BERND = { id: "ma-bernd", name: "Bernd Klein", start: "" };   // adresse manquante
const CARLA = { id: "ma-carla", name: "Carla Roth", start: "Musterweg 3, Mainz" };
const SD = { mitarbeiter: [ANNA, BERND, CARLA] };

const DATUM = new Date(2026, 7, 19);
const ISO = "2026-08-19";

const ktx = (over = {}) => ({
  stammdaten: SD,
  maDokumente: [], dokumentTypen: [], maFunktionen: [],
  antraege: [], schulungen: [], verfuegbarkeit: {},
  qualis: [], arbzg: {}, unterkuenfte: [],
  ...over,
});

const entwurf = (personen, over = {}) => ({
  datum: DATUM, baustelle: "Frankfurt Hbf", tag: 2,
  posten: personen.map((p) => (p.ma ? p : { ma: p, funktion: "100 SI" })),
  ...over,
});

describe("U1.1 — le Befund à trois couches", () => {
  it("F1 · les trois couches existent et ne se mélangent pas", () => {
    const r = befund(ktx({
      antraege: [{ typ: "urlaub", status: "genehmigt", mitarbeiterId: ANNA.id,
        name: ANNA.name, von: ISO, bis: ISO, art: "Urlaub" }],
      arbzg: { [arbzgSchluessel(CARLA.name, 2)]: [">10h"] },
    }), entwurf([ANNA, BERND, CARLA]));

    expect(Array.isArray(r.a) && Array.isArray(r.b) && Array.isArray(r.d)).toBe(true);
    // chaque item sait dans quelle couche il vit, et il n'y en a qu'une
    for (const [ebene, liste] of [[EBENE.A, r.a], [EBENE.B, r.b], [EBENE.D, r.d]]) {
      for (const it of liste) expect(it.ebene).toBe(ebene);
    }
    // l'interdit est en A et NULLE PART ailleurs
    expect(r.a.map((x) => x.code)).toContain(SPERRE.ABWESEND);
    expect(r.b.map((x) => x.code)).not.toContain(SPERRE.ABWESEND);
    expect(r.d.map((x) => x.code)).not.toContain(SPERRE.ABWESEND);
    // l'avertissement est en B et NULLE PART ailleurs
    expect(r.b.map((x) => x.code)).toContain(HINWEIS.ARBZG);
    expect(r.a.map((x) => x.code)).not.toContain(HINWEIS.ARBZG);
  });

  it("F2 · la couche A vient de la porte — mêmes codes, pas une réécriture", () => {
    const r = befund(ktx({
      schulungen: [{ mitarbeiterId: CARLA.id, von: ISO, bis: ISO, thema: "ATWS" }],
    }), entwurf([CARLA]));
    expect(r.a.map((x) => x.code)).toEqual([SPERRE.SCHULUNG]);
    // les codes de la couche A sont EXACTEMENT ceux de la porte : si un jour
    // quelqu'un en ajoute un, il apparait ici sans qu'on touche au Befund.
    expect(Object.values(SPERRE)).toContain(r.a[0].code);
  });

  it("F3 · un avertissement ne bloque JAMAIS", () => {
    const r = befund(ktx({
      arbzg: { [arbzgSchluessel(ANNA.name, 2)]: [">10h", "<11h Ruhe"] },
      qualis: [{ maId: "anna-weber", name: "Sakra-Schein", ablauf: "2020-01-01" }],
    }), entwurf([ANNA]));
    expect(r.b.length, "des avertissements sont bien la").toBeGreaterThan(0);
    expect(r.a, "…et la couche des interdits reste vide").toEqual([]);
    expect(r.erlaubt, "l app avertit, elle ne decide pas a la place de l Einsatzleiter")
      .toBe(true);
  });

  it("F4 · chaque item porte un motif ET une réparation", () => {
    const r = befund(ktx({
      antraege: [{ typ: "krank", status: "genehmigt", mitarbeiterId: ANNA.id,
        name: ANNA.name, von: ISO, bis: ISO }],
      arbzg: { [arbzgSchluessel(CARLA.name, 2)]: [">10h"] },
    }), entwurf([ANNA, BERND, CARLA]));
    const alle = [...r.a, ...r.b, ...r.d];
    expect(alle.length).toBeGreaterThan(2);
    for (const it of alle) {
      expect(it.text, `${it.code} : un item sans motif ne sert a rien`).toBeTruthy();
      expect(it.fix, `${it.code} : un constat sans reparation est une plainte`).toBeTruthy();
      expect(it.wer, `${it.code} : on doit savoir DE QUI on parle`).toBeTruthy();
    }
  });

  it("F5 · la Datenlage nomme ce qu'elle ignore, et n'invente rien", () => {
    const r = befund(ktx(), entwurf([BERND]));   // Bernd n'a pas d'adresse
    const codes = r.d.map((x) => x.code);
    expect(codes).toContain(HINWEIS.KEINE_ADRESSE);
    const item = r.d.find((x) => x.code === HINWEIS.KEINE_ADRESSE);
    expect(item.wer).toBe(BERND.name);
    // elle DIT qu'elle ne sait pas — elle ne remplit pas par un zero
    expect(item.wert === undefined || item.wert === null).toBe(true);
    // et une adresse presente ne produit AUCUN item : on ne signale pas ce
    // qui va bien, sinon la liste devient du bruit.
    const ok = befund(ktx(), entwurf([ANNA]));
    expect(ok.d.map((x) => x.code)).not.toContain(HINWEIS.KEINE_ADRESSE);
  });

  // ---- revue d'etape E1 ----
  it("F8 · on ne prête à personne un avertissement clé par NOM", () => {
    // `arbzg` est clee par nom : deux homonymes y partagent tout. Afficher
    // « il a depasse 10 h » a celui qui en a fait six est une affirmation
    // FAUSSE sur une personne nommee. Tant que le magasin n'est pas re-cle,
    // on se tait — et la Datenlage dit pourquoi.
    const T1 = { id: "t1", name: "Tom Fischer", start: "Weg 1, Kassel" };
    const T2 = { id: "t2", name: "Tom Fischer", start: "Weg 2, Hamburg" };
    const k = ktx({ stammdaten: { mitarbeiter: [T1, T2] },
      arbzg: { [arbzgSchluessel("Tom Fischer", 2)]: [">10h"] } });
    const r = befund(k, entwurf([T1]));
    expect(r.b, "aucun avertissement prete").toEqual([]);
    expect(r.d.map((x) => x.code)).toContain(HINWEIS.PERSON_UNKLAR);
    expect(r.erlaubt, "et ca ne bloque toujours pas").toBe(true);
  });

  it("F6 · un brouillon vide rend trois couches vides, pas une exception", () => {
    for (const e of [undefined, null, entwurf([]), { datum: DATUM }]) {
      const r = befund(ktx(), e);
      expect(r.a).toEqual([]); expect(r.b).toEqual([]); expect(r.d).toEqual([]);
      expect(r.erlaubt).toBe(true);
    }
  });

  it("F7 · le résumé compte en NOMBRES, jamais en pourcentages", () => {
    const r = befund(ktx({
      antraege: [{ typ: "urlaub", status: "genehmigt", mitarbeiterId: ANNA.id,
        name: ANNA.name, von: ISO, bis: ISO, art: "Urlaub" }],
      arbzg: { [arbzgSchluessel(CARLA.name, 2)]: [">10h"] },
    }), entwurf([ANNA, BERND, CARLA]));
    expect(r.zahlen).toEqual({ a: r.a.length, b: r.b.length, d: r.d.length });
    expect(Number.isInteger(r.zahlen.a)).toBe(true);
    // aucun pourcentage nulle part : « 92 % de qualite » ne dit a personne
    // quelle Schicht reparer.
    expect(JSON.stringify(r.zahlen)).not.toContain("%");
  });
});
