// ============================================================
//  BUGS-947 · LOT L14 — S077-5, S077-6, S077-7 (`src/lib/planung/wochenLots.js`).
//
//  Trois defauts du Planungsassistent, lot F. Le monde est invente ici de bout
//  en bout : deux personnes, deux Kaesten, aucune donnee reelle. Rien n'est
//  ecrit : `wasWaereWenn` et `freiGeworden` sont des fonctions PURES.
//
//  AUCUN DE CES BANCS NE DEPEND DU FUSEAU DE LA MACHINE : la semaine porte un
//  `monday` construit par `new Date(an, mois, jour)` et les comparaisons
//  portent sur des comptes et des noms, jamais sur une date rendue en texte.
// ============================================================
import { describe, it, expect } from "vitest";
import { planungsKontext } from "../../../modules/einsatzsteuerung/logic.js";
import { kandidatenBefund } from "../../../lib/planungsAssistent.js";
import { freiGeworden, wasWaereWenn } from "../../../lib/planung/wochenLots.js";

const leer7 = () => Array.from({ length: 7 }, () => ({}));
/** Lundi 28.09.2026, pose sur l'heure locale : la meme journee dans tous les fuseaux. */
const MONTAG = () => new Date(2026, 8, 28);

const MA = [
  { id: "ma-hans", name: "Hans Meier", start: "Weg 1, 76870 Musterstadt" },
  { id: "ma-petra", name: "Petra Gross", start: "Weg 2, 76870 Musterstadt" },
];
/** Petra a le Sakra-Schein ; Hans ne l'a pas. La porte ne le retire pas de la
 *  liste (n°409) : elle le fait RECULER — `nachgereiht`. */
const QUALIS = [{ maId: "ma-petra", name: "Sakra-Schein", ablauf: "2027-12-31" }];

function welt() {
  const sd = { mitarbeiter: MA.map((m) => ({ ...m })) };
  const tuerKontext = planungsKontext({ stammdaten: sd, antraege: [], verfuegbarkeit: {}, qualis: QUALIS });
  const gesehen = [];
  const ctxFuer = (dd) => {
    gesehen.push(dd);
    return { stammdaten: sd, sd, qualis: QUALIS, monatsMinuten: {}, wochenMinuten: {}, arbzg: {},
      verfuegbar: () => "", tuerKontext };
  };
  return { sd, ctxFuer, gesehen };
}

const kasten = (titel, anr, tag, tagFeld, zeilen) => {
  const titles = Array(7).fill("");
  if (tagFeld) titles[tag] = titel;
  const days = leer7();
  if (tagFeld) days[tag] = { ...tagFeld, kunde: "Musterbahn", anr, ln: "", ap: "" };
  return { addr: `${titel}, 76870 Musterstadt`, rechnr: "", titles, days,
    pers: zeilen.map((z) => { const p = { perDay: leer7() }; p.perDay[tag] = z; return p; }) };
};
const zelle = (gemeldet, funktion) => ({ gemeldet, funktion, abgerechnet: "", maId: "" });

// ------------------------------------------------------------
//  S077-7 — LA DIFFERENCE DE CASSE QUI FAISAIT PASSER UN HOMME SANS SCHEIN.
// ------------------------------------------------------------
/** Lundi : Nord est STORNIERT et portait `schreibweise` ; Sued est actif et a
 *  un poste « 150 SA » ouvert. Qui le reprend ? */
const stornoWoche = (schreibweise) => ({
  tag: "KW40", monday: MONTAG(),
  blocks: [
    kasten("Storno Nord", "A-1", 0, { uhrzeit: "07:00-15:00", status: "Storniert" }, [zelle(schreibweise, "150 SA")]),
    kasten("Offen Sued", "A-2", 0, { uhrzeit: "08:00-16:00", status: "" }, [zelle("", "150 SA")]),
  ],
});

describe("S077-7 · freiGeworden : le recul faute de Nachweis porte quelle que soit la casse", () => {
  const W = welt();

  it("la porte fait bien RECULER Hans, et c'est ce recul que le lot F doit lire", () => {
    // LA GARDE DE FORME. Si un jour la porte cessait de reculer Hans, les deux
    // bancs suivants passeraient pour une raison qui n'est pas la bonne.
    const bf = kandidatenBefund(stornoWoche("Hans Meier"), 0, W.ctxFuer(MONTAG()),
      { funktion: "150 SA", adresse: "Offen Sued, 76870 Musterstadt" });
    expect(bf.kandidaten).toContain("Hans Meier");
    expect(bf.nachgereiht.namen).toEqual(["Hans Meier"]);
  });

  it("le plan ecrit « hans meier », les Stammdaten « Hans Meier » : il n'est PAS propose", () => {
    // LE DEFAUT. `nachgereiht.namen` vient des Stammdaten ; `s.name` vient de
    // la cellule du plan. L'ancien code testait `hinten.has(s.name)`, donc sur
    // la forme BRUTE : « hans meier » n'etait pas dans l'ensemble, le recul ne
    // portait plus, et un homme sans Schein valide etait propose.
    const r = freiGeworden({ week: stornoWoche("hans meier"), ctxFuer: W.ctxFuer });
    expect(r.gemessen).toBe(true);
    const hans = r.personen.find((p) => p.name.toLowerCase() === "hans meier");
    expect(hans, "Hans n'est pas vu comme libre : le banc ne prouverait rien").toBeTruthy();
    expect(hans.vorschlaege).toEqual([]);
  });

  it("la meme casse qu'en base : le refus portait deja, et il porte toujours", () => {
    const r = freiGeworden({ week: stornoWoche("Hans Meier"), ctxFuer: W.ctxFuer });
    const hans = r.personen.find((p) => p.name === "Hans Meier");
    expect(hans.vorschlaege).toEqual([]);
  });

  it("et celle qui A le titre est proposee, en majuscules comme en minuscules", () => {
    // La correction n'a pas ferme la porte a tout le monde : Petra, titulaire,
    // passe — et la casse du plan ne lui nuit pas davantage.
    for (const forme of ["Petra Gross", "petra gross", "PETRA GROSS"]) {
      const r = freiGeworden({ week: stornoWoche(forme), ctxFuer: W.ctxFuer });
      const petra = r.personen.find((p) => p.name.toLowerCase() === "petra gross");
      expect(petra, `forme « ${forme} » : Petra n'est pas vue comme libre`).toBeTruthy();
      expect(petra.vorschlaege.map((p) => p.bi), `forme « ${forme} »`).toEqual([1]);
    }
  });
});

// ------------------------------------------------------------
//  S077-6 — SANS LUNDI, LE CONTEXTE ETAIT INTERROGE SUR UNE DATE INVALIDE.
// ------------------------------------------------------------
describe("S077-6 · freiGeworden : une semaine sans lundi se REFUSE, elle ne s'invente pas", () => {
  it("le motif est nomme, au lieu d'une liste qui se lirait « personne »", () => {
    const W = welt();
    const w = stornoWoche("Hans Meier");
    const r = freiGeworden({ week: { ...w, monday: null }, ctxFuer: W.ctxFuer });
    expect(r).toEqual({ gemessen: false, grund: "montag_fehlt" });
  });

  it("et le contexte n'est JAMAIS interroge sur une Invalid Date", () => {
    // LE DEFAUT, mesure a sa source. `offenePosten` pose `datum: null` sans
    // lundi ; l'ancien code en faisait `new Date("nullT12:00:00")` — une
    // Invalid Date — et la passait a `ctxFuer` sans un mot. Les propositions
    // etaient alors calculees sur un jour qui n'existe pas.
    const W = welt();
    const w = stornoWoche("Hans Meier");
    freiGeworden({ week: { ...w, monday: null }, ctxFuer: W.ctxFuer });
    const faul = W.gesehen.filter((d) => d instanceof Date && Number.isNaN(d.getTime()));
    expect(faul.length, "ctxFuer a recu une date illisible").toBe(0);
  });

  it("une semaine qui A son lundi mesure comme avant", () => {
    const W = welt();
    const r = freiGeworden({ week: stornoWoche("Hans Meier"), ctxFuer: W.ctxFuer });
    expect(r.gemessen).toBe(true);
    expect(r.personen.map((p) => p.name)).toEqual(["Hans Meier"]);
  });

  it("les deux refus d'avant n'ont pas bouge", () => {
    const W = welt();
    expect(freiGeworden({ week: null, ctxFuer: W.ctxFuer })).toEqual({ gemessen: false, grund: "plan_ungelesen" });
    expect(freiGeworden({ week: stornoWoche("Hans Meier"), ctxFuer: null }))
      .toEqual({ gemessen: false, grund: "kontext_ungelesen" });
  });
});

// ------------------------------------------------------------
//  S077-5 — « OHNE EINGETRAGENE FUNKTION » DISAIT AUSSI UN JOUR AU REPOS.
// ------------------------------------------------------------
/**
 *  Petra tient trois cellules le lundi, dans trois Kaesten :
 *   · Nord — jour actif, fonction ecrite      → un POSTE, que le brouillon rend
 *   · Sued — jour actif, AUCUNE fonction      → un poste « ohne Funktion »
 *   · West — AUCUN jour actif (ni horaire, ni client, ni n° de commande, ni
 *            titre), fonction ecrite pourtant → PAS un poste : un jour au repos
 */
const dreiZellen = () => ({
  tag: "KW40", monday: MONTAG(),
  blocks: [
    kasten("Nord", "A-1", 0, { uhrzeit: "07:00-15:00", status: "" }, [zelle("Petra Gross", "150 SA")]),
    kasten("Sued", "A-2", 0, { uhrzeit: "08:00-16:00", status: "" }, [zelle("Petra Gross", "")]),
    kasten("West", "", 0, null, [zelle("Petra Gross", "150 SA")]),
  ],
});

describe("S077-5 · wasWaereWenn : chaque cellule est nommee par ce qu'elle est", () => {
  it("la cellule d'un jour au repos n'est plus accusee d'etre sans fonction", () => {
    // LE DEFAUT. Le compte se faisait par soustraction — `frei.length -
    // zeilen.length`, « tout ce que le brouillon ne m'a pas rendu ». Or
    // `offenePosten` saute aussi les jours que `tagAktiv` refuse. La cellule de
    // West, fonction ECRITE, tombait donc dans « ohne eingetragene Funktion » :
    // l'ecran accusait une saisie incomplete qui n'existe pas.
    const W = welt();
    const r = wasWaereWenn({ week: dreiZellen(), ctxFuer: W.ctxFuer, ohne: "Petra Gross" });
    expect(r.gemessen).toBe(true);
    expect(r.zahl.ohneFunktion, "une cellule a fonction ecrite comptee comme sans fonction").toBe(1);
    expect(r.zahl.ruhenderTag).toBe(1);
    expect(r.posten).toBe(2);
  });

  it("la phrase de l'ecran garde sa somme : posten = uebernommen + offen + ohneFunktion", () => {
    // Le banc K de `lib/assistent` tient cette egalite, et l'ecran la LIT :
    // « N Posten · X mit Ersatz · Y bleiben offen. Z ohne eingetragene
    // Funktion. » Le jour au repos est HORS de `posten`, pas dedans.
    const W = welt();
    const r = wasWaereWenn({ week: dreiZellen(), ctxFuer: W.ctxFuer, ohne: "Petra Gross" });
    expect(r.zahl.uebernommen + r.zahl.offen + r.zahl.ohneFunktion).toBe(r.posten);
    expect(r.zeilen.length).toBe(r.zahl.uebernommen + r.zahl.offen);
  });

  it("la LIBERATION reste entiere : la personne disparait de TOUTES ses cellules", () => {
    // Ce que la correction ne devait surtout pas casser. `frei` ne sert plus
    // qu'a compter ; le vidage des trois champs, lui, se fait dans tous les cas
    // — sinon la simulation garderait la personne sur le jour au repos, et le
    // brouillon ne la verrait pas partie.
    const W = welt();
    const w = dreiZellen();
    const r = wasWaereWenn({ week: w, ctxFuer: W.ctxFuer, ohne: "Petra Gross" });
    expect(r.gemessen).toBe(true);
    // L'original n'est pas touche : la fonction travaille sur une copie.
    expect(w.blocks.map((b) => b.pers[0].perDay[0].gemeldet)).toEqual(["Petra Gross", "Petra Gross", "Petra Gross"]);
    // Et personne d'autre n'a repris son poste de Nord : Hans n'a pas le Schein,
    // mais il reste dans la liste a son rang — le brouillon le dit, lui.
    expect(r.zeilen.map((z) => z.bi)).toEqual([0]);
  });

  it("une semaine sans jour au repos compte comme avant", () => {
    // La correction ne change RIEN au cas courant : sans cellule sur un jour
    // muet, `ruhenderTag` vaut zero et les autres comptes sont ceux d'avant.
    const W = welt();
    const w = dreiZellen();
    const r = wasWaereWenn({ week: { ...w, blocks: w.blocks.slice(0, 2) }, ctxFuer: W.ctxFuer, ohne: "Petra Gross" });
    expect(r.zahl.ruhenderTag).toBe(0);
    expect(r.zahl.ohneFunktion).toBe(1);
    expect(r.posten).toBe(2);
    expect(r.zahl.uebernommen + r.zahl.offen + r.zahl.ohneFunktion).toBe(r.posten);
  });
});
