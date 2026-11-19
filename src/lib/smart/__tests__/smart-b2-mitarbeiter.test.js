// ============================================================
//  BANC · SMART — LE MITARBEITER A SA COUCHE, ET ELLE NE VOIT QUE LUI.
//
//  07.10.2026, concept V2 §4.2 et §5 ligne 1. Quatre mesures : la Vorschau
//  restreinte ne laisse passer AUCUNE pièce d'un collègue ; une source non lue
//  ne devient jamais « rien à signaler » ; le Beifahrer prend ses phrases chez
//  la maison et n'en invente aucune ; et l'onglet affiché passe devant, sans
//  cacher ce qui presse ailleurs.
// ============================================================
import { describe, it, expect } from "vitest";
import { vorschauFuerPerson, vorschauQuellenFehlen, gehoertZu } from "../vorschauMitarbeiter.js";
import { beifahrerMitarbeiter, offeneAntraege, BEIFAHRER_TEXT, MA_TABS, REGEL_TAB } from "../beifahrerMitarbeiter.js";
import { ABLAUF_STAND } from "../../vorschauAblauf.js";

const JETZT = "2026-10-07T09:00:00.000Z";

/** Un plan minimal : deux personnes, deux vacations, la même semaine. */
const WEEKS = [{
  tag: "05.10-11.10.26",
  monday: "2026-10-05",
  blocks: [{
    titles: ["Kandel", "Kandel", "", "", "", "", ""],
    days: [{ uhrzeit: "07:00-15:00", kunde: "Infrago", anr: "A-1" },
      { uhrzeit: "07:00-15:00", kunde: "Infrago", anr: "A-1" }, {}, {}, {}, {}, {}],
    pers: [
      { perDay: [{ gemeldet: "Alain Nguemnang", funktion: "SA" }, { gemeldet: "Alain Nguemnang", funktion: "SA" }, {}, {}, {}, {}, {}] },
      { perDay: [{ gemeldet: "Linus Tannreich", funktion: "SI" }, {}, {}, {}, {}, {}, {}] },
    ],
    mat: [],
  }],
}];
const SD = { mitarbeiter: [{ id: "m1", name: "Alain Nguemnang" }, { id: "m2", name: "Linus Tannreich" }] };
const DOK_TYPEN = [{ id: "t1", name: "Führerschein", befristet: true }];
const MA_DOK = [
  { id: "d1", mitarbeiterId: "m1", typId: "t1", gueltigBis: "2026-10-20" },
  { id: "d2", mitarbeiterId: "m2", typId: "t1", gueltigBis: "2026-10-09" },
];

const vorschau = (p = {}) => vorschauFuerPerson({
  maDokumente: MA_DOK, dokumentTypen: DOK_TYPEN, weeks: WEEKS, sd: SD, qualis: [],
  person: { id: "m1", name: "Alain Nguemnang" }, jetzt: JETZT, horizontTage: 30, ...p,
});

describe("UNITÉ · ① la Vorschau du Mitarbeiter ne voit que lui", () => {
  it("elle ne rend que ses dossiers, jamais ceux d'un collègue", () => {
    const v = vorschau();
    expect(v).not.toBeNull();
    for (const d of v.dossiers) expect(d.person.maId || d.person.name).toMatch(/m1|Alain/);
    expect(JSON.stringify(v.dossiers)).not.toMatch(/Timon/);
  });

  it("le rattachement se fait par l'identifiant, le nom seulement à défaut", () => {
    expect(gehoertZu({ person: { name: "Alain Nguemnang", maId: "m1" } }, { id: "m1", name: "X" })).toBe(true);
    expect(gehoertZu({ person: { name: "Alain Nguemnang", maId: "m1" } }, { id: "m2", name: "Alain Nguemnang" })).toBe(false);
    expect(gehoertZu({ person: { name: "Alain Nguemnang", maId: "" } }, { name: "alain nguemnang" })).toBe(true);
  });

  it("sans plan ou sans pièces, elle rend null : ce n'est pas « rien n'expire »", () => {
    expect(vorschau({ weeks: null })).toBeNull();
    expect(vorschau({ maDokumente: null, qualis: null })).toBeNull();
  });

  it("sans personne, elle ne rend rien non plus", () => {
    expect(vorschau({ person: null })).toBeNull();
  });

  it("les sources muettes sont gardées à part, pour que l'écran dise pourquoi", () => {
    const v = vorschau({ qualis: null });
    expect(v).not.toBeNull();
    expect(Array.isArray(v.stummeQuellen)).toBe(true);
    expect(vorschauQuellenFehlen(v)).toContain("qualis");
    //  Un dossier de source muette ne porte pas de personne : il n'entre pas
    //  dans SES pièces.
    for (const d of v.dossiers) expect(d.person.name || d.person.maId).toBeTruthy();
  });
});

describe("UNITÉ · ② le Beifahrer prend ses phrases chez la maison", () => {
  const WELT_LEER = { file: { gelesen: true, eintraege: [] } };

  it("une file non lue donne une phrase qui le dit, pas un calme", () => {
    const s = beifahrerMitarbeiter({ welt: null, person: { name: "Alain Nguemnang" }, vorschau: vorschau(), tab: "heute" });
    expect(s.some((x) => x.text === BEIFAHRER_TEXT.FILE_NICHT_GELESEN)).toBe(true);
  });

  it("une Vorschau non lue donne la sienne", () => {
    const s = beifahrerMitarbeiter({ welt: WELT_LEER, person: { name: "Alain Nguemnang" }, vorschau: null, tab: "heute" });
    expect(s.some((x) => x.text === BEIFAHRER_TEXT.VORSCHAU_NICHT_GELESEN)).toBe(true);
  });

  it("des Anträge non lus se disent aussi, et ne passent pas pour zéro", () => {
    const s = beifahrerMitarbeiter({ data: {}, welt: WELT_LEER, person: { name: "Alain Nguemnang" }, vorschau: vorschau(), tab: "antr" });
    expect(s.some((x) => x.text === BEIFAHRER_TEXT.ANTRAEGE_NICHT_GELESEN)).toBe(true);
    expect(offeneAntraege(null, "Alain Nguemnang")).toBeNull();
  });

  //  LE JUGE EST `antragOffen`, ET IL SURPREND : « genehmigt » n'est PAS
  //  terminé pour la maison (un Vorschuss accordé attend encore sa retenue,
  //  un Tausch accordé attend son inscription au plan). Écrire ici une
  //  seconde définition de « ouvert » aurait donné deux comptes différents
  //  dans deux écrans. Le banc constate donc la règle de la maison au lieu de
  //  la corriger : seul un statut de `ANTRAG_ERLEDIGT` ferme une demande.
  it("une demande en attente est jugée par la maison, pas recomptée ici", () => {
    const data = { antraege: [
      { name: "Alain Nguemnang", typ: "Urlaub", status: "offen" },
      { name: "Alain Nguemnang", typ: "Vorschuss", status: "abgezogen" },
      { name: "Linus Tannreich", typ: "Urlaub", status: "offen" },
    ] };
    expect(offeneAntraege(data.antraege, "Alain Nguemnang")).toHaveLength(1);
    //  Et un statut que la maison ne tient pas pour clos reste ouvert ici.
    expect(offeneAntraege([{ name: "Alain Nguemnang", typ: "Tausch", status: "genehmigt" }], "Alain Nguemnang"))
      .toHaveLength(1);
    const s = beifahrerMitarbeiter({ data, welt: WELT_LEER, person: { name: "Alain Nguemnang" }, vorschau: vorschau(), tab: "antr" });
    const antrag = s.find((x) => x.text === BEIFAHRER_TEXT.ANTRAG_OFFEN);
    expect(antrag.namen).toEqual(["Urlaub"]);
    expect(antrag.aktion.tab).toBe("antr");
  });

  it("une pièce périmée et une pièce bientôt périmée ne disent pas la même phrase", () => {
    const abgelaufen = { dossiers: [{ person: { name: "Alain Nguemnang", maId: "m1" }, stueck: { name: "Führerschein", stand: ABLAUF_STAND.ABGELAUFEN, befristet: true } }] };
    const bald = { dossiers: [{ person: { name: "Alain Nguemnang", maId: "m1" }, stueck: { name: "Führerschein", stand: ABLAUF_STAND.GUELTIG, befristet: true } }] };
    const unbekannt = { dossiers: [{ person: { name: "Alain Nguemnang", maId: "m1" }, stueck: { name: "Führerschein", stand: ABLAUF_STAND.UNBEKANNT, befristet: false } }] };
    const phrase = (v) => beifahrerMitarbeiter({ data: { antraege: [] }, welt: WELT_LEER, person: { name: "Alain Nguemnang" }, vorschau: v, tab: "heute" })
      .find((x) => x.dimension === "vorschau").text;
    expect(phrase(abgelaufen)).toBe(BEIFAHRER_TEXT.VORSCHAU_ABGELAUFEN);
    expect(phrase(bald)).toBe(BEIFAHRER_TEXT.VORSCHAU_BALD);
    expect(phrase(unbekannt)).toBe(BEIFAHRER_TEXT.VORSCHAU_UNBEKANNT);
  });

  it("aucune phrase ne porte un nombre : ce qui varie est dans les noms", () => {
    const s = beifahrerMitarbeiter({ data: { antraege: [] }, welt: WELT_LEER, person: { name: "Alain Nguemnang" }, vorschau: vorschau(), tab: "heute" });
    for (const x of s) expect(/[0-9]/.test(x.text)).toBe(false);
    for (const t of Object.values(BEIFAHRER_TEXT)) expect(/[0-9]/.test(t)).toBe(false);
  });
});

describe("UNITÉ · ③ l'onglet affiché passe devant, et rien n'est caché", () => {
  const WELT_LEER = { file: { gelesen: true, eintraege: [] } };
  const data = { antraege: [{ name: "Alain Nguemnang", typ: "Urlaub", status: "offen" }] };
  const v = { dossiers: [{ person: { name: "Alain Nguemnang", maId: "m1" }, stueck: { name: "Führerschein", stand: ABLAUF_STAND.ABGELAUFEN, befristet: true } }] };

  it("sur l'onglet des demandes, la demande vient en tête", () => {
    const s = beifahrerMitarbeiter({ data, welt: WELT_LEER, person: { name: "Alain Nguemnang" }, vorschau: v, tab: "antr" });
    expect(s[0].aktion.tab).toBe("antr");
    //  Et la pièce périmée n'est pas perdue pour autant.
    expect(s.some((x) => x.dimension === "vorschau")).toBe(true);
  });

  it("jamais plus de trois phrases : au-delà, une bande ne se lit plus", () => {
    const beaucoup = { dossiers: Array.from({ length: 6 }, (_, i) => ({
      person: { name: "Alain Nguemnang", maId: "m1" },
      stueck: { name: `Stück ${i}`, stand: ABLAUF_STAND.ABGELAUFEN, befristet: true },
    })) };
    expect(beifahrerMitarbeiter({ data, welt: WELT_LEER, person: { name: "Alain Nguemnang" }, vorschau: beaucoup, tab: "heute" })).toHaveLength(3);
  });

  it("un onglet inconnu retombe sur « heute », l'écran d'arrivée", () => {
    const s = beifahrerMitarbeiter({ data, welt: WELT_LEER, person: { name: "Alain Nguemnang" }, vorschau: v, tab: "erfunden" });
    expect(s[0].aktion.tab).toBe("heute");
  });

  it("les onglets et les règles connues sont ceux de son écran", () => {
    expect(MA_TABS).toContain("stunden");
    for (const tab of Object.values(REGEL_TAB)) expect(MA_TABS).toContain(tab);
  });
});
