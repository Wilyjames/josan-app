// ============================================================
//  LA QUALIFICATION DANS L'ASSISTANT — Wortlaut 25.07 (30)
//
//  « les nom des mitarbeiter qui sont proposer doivent etre ceux qui match
//    avec la fonction voulu..par exemple dans la planification »
//
//  Avant le 25.07, l'assistant regardait la note, le tarif, la distance et la
//  charge — jamais le TITRE. Quelqu'un sans Sakra-Schein pouvait sortir n°1
//  pour un poste « 150 SA ». Sur une voie ferrée, ce n'est pas une erreur de
//  confort.
// ============================================================
import { describe, it, expect } from "vitest";
import { normSd } from "../lohn.js";
import { emptyBlock } from "../woche.js";
import {
  qualifikationFuer, freieKandidaten, kandidatScore, kandidatenBefund,
  FUNKTION_SCHEIN, SCHEIN_GEWICHT, expiredCerts,
} from "../planungsAssistent.js";

const TAG = "20.07-26.07";
const MONTAG = new Date("2026-07-20T00:00:00.000Z").toISOString();

// Anna a le Schein Sakra. Bernd est meilleur sur TOUT le reste — meilleure
// note, moins cher — mais il ne l'a pas. C'est tout l'enjeu du test.
const ANNA = { id: "ma-anna", name: "Anna Muster", start: "67346 Speyer" };
const BERND = { id: "ma-bernd", name: "Bernd Klein", start: "67346 Speyer" };
const CARLA = { id: "ma-carla", name: "Carla Weiss", start: "67346 Speyer" };

const sd = normSd({
  mitarbeiter: [ANNA, BERND, CARLA],
  loehne: { [ANNA.id]: { "150 SA": 28 }, [BERND.id]: { "150 SA": 16 }, [CARLA.id]: { "150 SA": 16 } },
  noten: { [ANNA.id]: 3, [BERND.id]: 5, [CARLA.id]: 5 },
});

const QUALIS = [
  { id: "q1", maId: "anna-muster", name: "Sakra-Schein", ablauf: "2027-12-31" },
  { id: "q2", maId: "bernd-klein", name: "Sehtest G25", ablauf: "2027-12-31" },
  { id: "q3", maId: "carla-weiss", name: "Sakra-Schein", ablauf: "2020-01-01" }, // périmé
];

function leereWoche() {
  const b = emptyBlock();
  b.addr = "67346 Speyer";
  b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00", kunde: "DB Netz", anr: "A-4711" };
  b.titles[0] = "Speyer Bf";
  b.pers = [{ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
  return { tag: TAG, monday: MONTAG, blocks: [b] };
}

const ctx = { sd, noten: sd.noten, qualis: QUALIS, namen: [ANNA.name, BERND.name, CARLA.name],
  verfuegbar: () => "" };

describe("Lire un titre : qui a quoi, et depuis quand", () => {
  it("le titre valable est reconnu, le périmé aussi, l'absent également", () => {
    const dd = new Date("2026-07-20");
    expect(qualifikationFuer(QUALIS, ANNA.name, "150 SA", dd), "① Anna a son Sakra").toBe("ja");
    expect(qualifikationFuer(QUALIS, BERND.name, "150 SA", dd), "② Bernd ne l'a pas").toBe("fehlt");
    expect(qualifikationFuer(QUALIS, CARLA.name, "150 SA", dd), "③ Carla l'a eu — il est périmé").toBe("abgelaufen");
  });

  it("un titre neuf efface un vieux périmé de la même famille", () => {
    const zwei = [...QUALIS, { id: "q4", maId: "carla-weiss", name: "Sakra-Schein (neu)", ablauf: "2028-01-01" }];
    expect(qualifikationFuer(zwei, CARLA.name, "150 SA", new Date("2026-07-20")),
      "on ne punit personne pour un vieux papier s'il en a un neuf").toBe("ja");
  });

  it("les libellés de Scheine varient — on compare des mots-clés, pas des orthographes", () => {
    // Un organisme écrit « BÜP-Schein », un autre « Buep Bescheinigung ».
    // Exiger l'orthographe exacte reviendrait à ne jamais rien reconnaître.
    const q = [{ id: "x", maId: "anna-muster", name: "BÜP Bescheinigung 2026", ablauf: "2027-01-01" }];
    expect(qualifikationFuer(q, ANNA.name, "325 BÜP", new Date("2026-07-20"))).toBe("ja");
  });

  it("une fonction sans exigence répertoriée n'invente aucune obligation", () => {
    expect(qualifikationFuer(QUALIS, BERND.name, "Fonction inconnue", new Date("2026-07-20")))
      .toBe("unbekannt");
    expect(qualifikationFuer(QUALIS, BERND.name, null, new Date("2026-07-20"))).toBe("unbekannt");
  });

  it("chaque fonction du plan a son exigence — aucune n'est oubliée en silence", () => {
    // Si une fonction manquait à la table, l'assistant proposerait n'importe qui
    // pour elle sans jamais le dire.
    // Clée par CODE depuis le catalogue officiel : le code ne bouge jamais,
    // l'écriture du libellé, si.
    for (const code of ["100", "150", "200", "300", "325", "400", "425"])
      expect(FUNKTION_SCHEIN[code], `la fonction ${code} a son exigence`).toBeTruthy();
  });
});

describe("Le classement : le titre passe avant tout le reste", () => {
  it("le titulaire passe devant le meilleur candidat SANS titre", () => {
    const opt = { funktion: "150 SA", datum: new Date("2026-07-20") };
    // Bernd est mieux noté (5 contre 3) ET moins cher (16 € contre 28 €).
    // S'il passait devant, l'app enverrait un homme sans habilitation.
    expect(kandidatScore(ANNA.name, ctx, opt))
      .toBeGreaterThan(kandidatScore(BERND.name, ctx, opt));
    expect(SCHEIN_GEWICHT.fehlt, "le poids du titre absent écrase tout").toBeLessThan(-100);
  });

  it("le titre PÉRIMÉ est pire que le titre absent — on le sait, et on l'ignore", () => {
    const opt = { funktion: "150 SA", datum: new Date("2026-07-20") };
    expect(kandidatScore(CARLA.name, ctx, opt))
      .toBeLessThan(kandidatScore(BERND.name, ctx, opt));
  });
});

describe("La liste proposée — Wortlaut (30)", () => {
  it("le titulaire sort en tête, les autres RECULENT — ils ne disparaissent pas (n°409)", () => {
    // Le Wortlaut (30) dit « rien à faire EN TÊTE DE LISTE », pas « disparaît ».
    const liste = freieKandidaten(leereWoche(), 0, ctx, { funktion: "150 SA" });
    expect(liste[0], "① Anna sort en tête, seule titulaire").toBe(ANNA.name);
    expect(liste, "② Bernd recule, mais reste proposable").toContain(BERND.name);
    expect(liste, "③ Carla (périmé) recule aussi, mais reste proposable").toContain(CARLA.name);
    expect(liste.length, "personne ne quitte la liste").toBe(3);
  });

  it("SI PERSONNE n'a le titre enregistré, tout le monde reste — un fichier muet n'est pas une preuve", () => {
    // Les Scheine ne sont pas tous saisis. Rendre une liste vide ferait croire
    // que personne n'est habilité, et bloquerait la planification pour de faux.
    const ohne = { ...ctx, qualis: [] };
    const liste = freieKandidaten(leereWoche(), 0, ohne, { funktion: "150 SA" });
    expect(liste.length, "les trois restent proposables").toBe(3);
  });

  it("on peut toujours demander à voir les autres — rien n'est caché définitivement", () => {
    const alle = freieKandidaten(leereWoche(), 0, ctx, { funktion: "150 SA", alleZeigen: true });
    expect(alle.length, "la réserve reste accessible").toBe(3);
    expect(alle[0], "…et le titulaire reste en tête").toBe(ANNA.name);
  });

  it("sans fonction demandée, l'assistant ne filtre rien", () => {
    expect(freieKandidaten(leereWoche(), 0, ctx, {}).length).toBe(3);
  });

  it("les exclusions dures restent au-dessus du titre", () => {
    // Anna a le Schein, mais elle est en congé : elle ne doit pas apparaître,
    // même s'il ne reste plus personne d'habilité.
    // U0.2 : le conge n'est plus une Map pre-calculee remise a l'assistant —
    // c'est un FAIT (l'Antrag approuve) que la porte lit, la meme porte que
    // celle de l'ecriture. L'assertion, elle, ne bouge pas d'un mot.
    const liste = freieKandidaten(leereWoche(), 0, { ...ctx, tuerKontext: {
      stammdaten: ctx.sd, maDokumente: [], dokumentTypen: [], maFunktionen: [],
      schulungen: [], verfuegbarkeit: {},
      antraege: [{ typ: "urlaub", art: "Urlaub", status: "genehmigt",
        name: ANNA.name, von: "2026-07-20", bis: "2026-07-20" }],
    } }, { funktion: "150 SA" });
    expect(liste, "un homme en congé n'est jamais un candidat").not.toContain(ANNA.name);
  });
});

describe("Ce que l'assistant DOIT dire — un filtre silencieux est dangereux", () => {
  it("il annonce combien de personnes le titre a fait reculer, et lesquelles (n°409)", () => {
    const b = kandidatenBefund(leereWoche(), 0, ctx, { funktion: "150 SA" });
    expect(b.kandidaten, "① tout le monde reste proposé, le titulaire en tête")
      .toEqual([ANNA.name, BERND.name, CARLA.name]);
    expect(b.nachgereiht.anzahl, "② deux reculent — et on le DIT").toBe(2);
    expect(b.nachgereiht.namen.sort(), "③ nommément").toEqual([BERND.name, CARLA.name].sort());
    expect(b.abgelaufen, "④ dont un au titre périmé, à faire renouveler").toEqual([CARLA.name]);
  });

  it("il signale quand le fichier des Scheine est simplement vide", () => {
    const b = kandidatenBefund(leereWoche(), 0, { ...ctx, qualis: [] }, { funktion: "150 SA" });
    expect(b.keinScheinHinterlegt,
      "dire « aucun Schein enregistré » vaut mieux que laisser croire à une habilitation").toBe(true);
    expect(b.nachgereiht.anzahl, "…et personne ne recule sur une base vide").toBe(0);
  });
});

// ============================================================
//  DÉFAUT n°155 — LE TITRE VALABLE QUI DEVENAIT « FEHLT ».
//
//  Les deux formulaires de saisie écrivent `maId = ma.id` ; les lecteurs
//  cherchaient `slug(nom)`. Sur 69 Mitarbeiter de production, 64 ont
//  `id === slug(nom)` — ça tombait juste PAR ACCIDENT. Les 5 autres ont un
//  identifiant aléatoire, dont DEUX vraies personnes, et c'est le format de
//  toute fiche créée désormais : le défaut s'aggrave avec le temps.
//
//  LE SENS DE LA PANNE — que j'avais d'abord écrit à l'envers, dans le code,
//  le journal ET le commit. `unbekannt` n'arrive QUE si la fonction n'a pas
//  d'exigence répertoriée. Quand la liste est vide, `qualifikationFuer` rend
//  `fehlt` = **−400**.
//
//  Donc pour ces gens, un titre VALABLE en poche devenait « fehlt » :
//    · −400 au score, alors qu'ils sont qualifiés ;
//    · et `freieKandidaten` filtre sur `=== "ja"` : ils DISPARAISSENT de la
//      liste des propositions.
//
//  Le danger n'est pas de proposer un non-qualifié. C'est d'EFFACER un
//  qualifié, en silence, et de le faire passer pour le contraire.
// ============================================================
describe("n°155 — l'identifiant d'abord, le slug ensuite", () => {
  const CARLA = { id: "7xk29ab", name: "Carla Meier" };      // id != slug(nom)
  const ALT = { id: "tom-berg", name: "Tom Berg" };          // id == slug(nom)
  const heute = new Date(2026, 7, 14);

  it("F1 · un Schein écrit avec l'IDENTIFIANT est reconnu", () => {
    const q = [{ maId: "7xk29ab", name: "BÜP-Schein", ablauf: "2027-01-01" }];
    expect(qualifikationFuer(q, CARLA.name, "325 BÜP", heute, CARLA.id)).toBe("ja");
  });

  it("F2 · sans l'identifiant, le même Schein devenait « fehlt » — pas « unbekannt »", () => {
    // C'est le sens EXACT de la panne, celui que j'avais inverse.
    const q = [{ maId: "7xk29ab", name: "BÜP-Schein", ablauf: "2027-01-01" }];
    expect(qualifikationFuer(q, CARLA.name, "325 BÜP", heute)).toBe("fehlt");
    expect(SCHEIN_GEWICHT.fehlt, "-400, pas 0").toBe(-400);
    expect(SCHEIN_GEWICHT.unbekannt).toBe(0);
  });

  it("F3 · l'ancienne clé (slug) continue de fonctionner — 64 fiches en dépendent", () => {
    const q = [{ maId: "tom-berg", name: "BÜP-Schein", ablauf: "2027-01-01" }];
    expect(qualifikationFuer(q, ALT.name, "325 BÜP", heute, ALT.id)).toBe("ja");
    expect(qualifikationFuer(q, ALT.name, "325 BÜP", heute)).toBe("ja");
  });

  it("F4 · un titre d'autrui ne devient jamais le sien", () => {
    // La correction accepte DEUX cles ; elle ne doit pas devenir une passoire.
    const q = [{ maId: "quelquun-dautre", name: "BÜP-Schein", ablauf: "2027-01-01" }];
    expect(qualifikationFuer(q, CARLA.name, "325 BÜP", heute, CARLA.id)).toBe("fehlt");
    // …et un identifiant vide ne matche pas un `maId` vide non plus
    const q2 = [{ maId: "", name: "BÜP-Schein", ablauf: "2027-01-01" }];
    expect(qualifikationFuer(q2, CARLA.name, "325 BÜP", heute, "")).toBe("fehlt");
  });

  it("F5 · expiredCerts suit la même règle", () => {
    const q = [{ maId: "7xk29ab", name: "ATWS-Schein", ablauf: "2020-01-01" }];
    expect(expiredCerts(q, CARLA.name, heute, CARLA.id)).toEqual(["ATWS-Schein"]);
    expect(expiredCerts(q, CARLA.name, heute), "sans l'identifiant : invisible").toEqual([]);
  });
});
