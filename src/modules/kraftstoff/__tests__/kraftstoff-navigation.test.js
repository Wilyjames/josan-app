// ============================================================
//  KRAFTSTOFF-NAVIGATION — ORDRE DE L'INHABER (30.10.2026, Wortlaut) :
//  « le Ausgabe et le Rückgabe ne se fait pas en pièce détachée mais
//    Baustelle par Baustelle et ça doit être bien visible avec un excellent
//    système de navigation.. pareil pour le Kraftstoff.. »
//
//  Ce banc tient ce que la navigation du Kraftstoff doit savoir faire AVANT
//  qu'un seul écran existe — la règle est métier, elle se lit et se mesure
//  sans monter de composant :
//   ① LA LIGNE : une Anfrage se lit en un objet navigable (Lage, personne,
//      Kennzeichen, Baustelle, Tankstelle, Betrag, KW) — et la date est
//      celle que le Bericht emploie déjà (`anfrageZeitpunkt`), pas une
//      seconde autorité.
//   ② LES COMPTEURS : offen / freigegeben / abgelehnt s'excluent et se
//      somment ; « ohne Beleg » est EN TRAVERS (un plein payé sans pièce est
//      freigegeben ET sans Beleg). Non lu ≠ zéro.
//   ③ LA GROUPE : au choix Baustelle, Fahrzeug ou Person — trois axes, et
//      ce qui n'a pas de valeur se range dans un groupe nommé, en dernier,
//      jamais jeté.
//   ④ LA RECHERCHE : Kennzeichen, Person, Baustelle, Tankstelle, Betrag —
//      plusieurs mots se cumulent (ET), les accents et la casse ne comptent
//      pas, et un montant se cherche en allemand (« 12,50 »).
//   ⑤ LES FILTRES : Status, Baustelle, Fahrzeug, Zeitraum — un axe vide ne
//      filtre rien, plusieurs valeurs d'un axe s'additionnent (OU).
//   ⑥ LE SÉLECTEUR KW : ◀ KW nn ▶ et « heute », par-dessus l'année ISO,
//      plus le mois et une période libre.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  kraftstoffZeile, kraftstoffZeilen, kraftstoffZaehler,
  GRUPPIER_ACHSEN, kraftstoffGruppen, kraftstoffSuche, kraftstoffFilter,
  NAV_LAGEN, kwVerschieben, kwHeute, zeitraumFenster, imFenster,
  kraftstoffAchsenWerte, kraftstoffNavigation,
} from "../navigation.js";
// Les autorités du module, confrontées à ce que la navigation rend.
import { betragDerAnfrage, kmDerAnfrage } from "../logic.js";

const FAHRZEUGE = [
  { id: "f1", kennzeichen: "SP-JO 123", name: "Caddy" },
  { id: "f2", kennzeichen: "LU-XY 9", name: "Bus 9" },
];

/** Une Anfrage de trajet domicile→chantier, rattachée à une Schicht. */
const anfrage = (o = {}) => ({
  id: o.id || "a1",
  // `=== undefined`, pas `||` : un banc doit pouvoir poser une demande SANS
  // maId et SANS nom — c'est justement la ligne que le regroupement par
  // personne doit ranger à part sans la perdre.
  maId: o.maId === undefined ? "m1" : o.maId,
  name: o.name === undefined ? "Ahmet Öztürk" : o.name,
  status: o.status || "eingereicht",
  fahrzeugId: o.fahrzeugId === undefined ? "f1" : o.fahrzeugId,
  fahrzeugTyp: o.fahrzeugTyp || "auto",
  // `schichtId` = `${week.tag}_${bi}_${d}_${pi}` (logic.js#schichtTag, parsée
  // depuis la FIN) : les deux PREMIERS segments nomment le Baustellenkasten,
  schichtId: o.schichtId === undefined ? "26.10-01.11.26_0_1_0" : o.schichtId,
  schichtInfo: o.schichtInfo === undefined
    ? { baustelle: "Speyer Nord", datum: "28.10.2026" } : o.schichtInfo,
  betragVorschlag: o.betragVorschlag === undefined ? 12.5 : o.betragVorschlag,
  betragFreigegeben: o.betragFreigegeben === undefined ? null : o.betragFreigegeben,
  createdAt: o.createdAt || "2026-10-26T06:30:00.000Z",
  ...(o.rest || {}),
});

const mitBeleg = (o = {}) => anfrage({
  ...o,
  rest: { transaktion: { betrag: 12.5 }, beleg: { status: "eingereicht", tankstelle: "Aral Speyer", belegBetrag: 12.5 }, ...(o.rest || {}) },
});

const ohneBeleg = (o = {}) => anfrage({
  ...o,
  rest: { transaktion: { betrag: 12.5 }, beleg: { status: "fehlt" }, ...(o.rest || {}) },
});

// ============================================================
describe("① la ligne navigable", () => {
  it("lit la Lage, la personne, le Kennzeichen, la Baustelle, la Tankstelle, le Betrag et la KW", () => {
    const z = kraftstoffZeile(mitBeleg({ status: "angenommen", betragFreigegeben: 14.2 }), { fahrzeuge: FAHRZEUGE });
    expect(z.lage).toBe("freigegeben");
    expect(z.person).toBe("Ahmet Öztürk");
    expect(z.maId).toBe("m1");
    expect(z.kennzeichen).toBe("SP-JO 123");
    expect(z.fahrzeugId).toBe("f1");
    expect(z.baustelle).toBe("Speyer Nord");
    expect(z.baustelleKey).toBe("26.10-01.11.26|0");   // la clé du Baustellenkasten, celle du repository
    expect(z.tankstelle).toBe("Aral Speyer");
    expect(z.betrag).toBe(14.2);        // le montant LIBÉRÉ fait foi quand il existe
    expect(z.ohneBeleg).toBe(false);
  });

  it("sans Freigabe, le Betrag navigable est le Vorschlag — et il est nommé comme tel", () => {
    const z = kraftstoffZeile(anfrage(), { fahrzeuge: FAHRZEUGE });
    expect(z.betrag).toBe(12.5);
    expect(z.betragFreigegeben).toBe(null);
    expect(z.betragVorschlag).toBe(12.5);
    expect(z.lage).toBe("offen");
  });

  it("la DATE est celle que le Bericht emploie déjà : le jour de la Schicht, pas l'instant du dépôt", () => {
    // Déposée le lundi 26.10 pour la Schicht du jour 1 de la KW44 — mardi
    // 27.10. C'est la Schicht qui date la demande, jamais le dépôt (R3.4 K2).
    const z = kraftstoffZeile(anfrage({ schichtId: "26.10-01.11.26_0_1_0" }), { fahrzeuge: FAHRZEUGE });
    expect(z.iso).toBe("2026-10-27");
    expect(z.kw).toBe("2026-W44");
    expect(z.monat).toBe("2026-10");
  });

  it("une Besonderheit n'a pas de Baustelle : elle se range, elle ne se perd pas", () => {
    const z = kraftstoffZeile(
      anfrage({ schichtId: null, schichtInfo: null, rest: { besonderheit: true, grund: "Material holen" } }),
      { fahrzeuge: FAHRZEUGE });
    expect(z.besonderheit).toBe(true);
    expect(z.baustelle).toBe("");
    expect(z.baustelleKey).toBe(null);
    expect(z.iso).toBe("2026-10-26");   // retombe sur createdAt, jour de Berlin
  });

  it("un Fahrzeug inconnu du Fuhrpark garde son id et ne prétend pas à un Kennzeichen", () => {
    const z = kraftstoffZeile(anfrage({ fahrzeugId: "f-weg" }), { fahrzeuge: FAHRZEUGE });
    expect(z.fahrzeugId).toBe("f-weg");
    expect(z.kennzeichen).toBe("");
  });

  it("rien à lire : la ligne est nulle, jamais un objet à moitié rempli", () => {
    expect(kraftstoffZeile(null, { fahrzeuge: FAHRZEUGE })).toBe(null);
  });

  it("kraftstoffZeilen rend une ligne par Anfrage et laisse la file dans l'ordre du Leitstand", () => {
    const zs = kraftstoffZeilen([
      anfrage({ id: "alt", status: "abgeschlossen", createdAt: "2026-10-19T08:00:00.000Z" }),
      anfrage({ id: "neu", status: "eingereicht" }),
    ], { fahrzeuge: FAHRZEUGE });
    expect(zs.map((z) => z.id)).toEqual(["neu", "alt"]);   // les eingereicht d'abord (FIFO)
  });

  it("liste non lue : `undefined`, jamais une liste vide", () => {
    expect(kraftstoffZeilen(null, { fahrzeuge: FAHRZEUGE })).toBe(undefined);
  });
});

// ============================================================
describe("② les quatre compteurs", () => {
  const zeilen = () => kraftstoffZeilen([
    anfrage({ id: "o1" }), anfrage({ id: "o2" }),
    mitBeleg({ id: "f1x", status: "angenommen", betragFreigegeben: 10 }),
    anfrage({ id: "r1", status: "abgelehnt" }),
    ohneBeleg({ id: "nb", status: "ausgezahlt", betragFreigegeben: 20 }),
  ], { fahrzeuge: FAHRZEUGE });

  it("offen / freigegeben / abgelehnt s'excluent et se somment au total", () => {
    const z = kraftstoffZaehler(zeilen());
    expect(z.offen).toBe(2);
    expect(z.freigegeben).toBe(2);        // angenommen + ausgezahlt
    expect(z.abgelehnt).toBe(1);
    expect(z.gesamt).toBe(5);
    expect(z.offen + z.freigegeben + z.abgelehnt).toBe(z.gesamt);
  });

  it("« ohne Beleg » est EN TRAVERS : un plein payé sans pièce est freigegeben ET sans Beleg", () => {
    const z = kraftstoffZaehler(zeilen());
    expect(z.ohneBeleg).toBe(1);
    const nb = zeilen().find((x) => x.id === "nb");
    expect(nb.lage).toBe("freigegeben");
    expect(nb.ohneBeleg).toBe(true);
  });

  it("un Belegverlust enregistré clôt la chasse : la pièce ne manque plus", () => {
    const zs = kraftstoffZeilen([ohneBeleg({ id: "v", status: "ausgezahlt", rest: { belegVerlust: { ts: "2026-10-29" } } })],
      { fahrzeuge: FAHRZEUGE });
    expect(kraftstoffZaehler(zs).ohneBeleg).toBe(0);
  });

  it("non lu n'est pas zéro : `undefined` tant que la liste n'est pas revenue du dépôt", () => {
    expect(kraftstoffZaehler(undefined)).toBe(undefined);
    expect(kraftstoffZaehler(null)).toBe(undefined);
    expect(kraftstoffZaehler([])).toEqual({ gesamt: 0, offen: 0, freigegeben: 0, abgelehnt: 0, ohneBeleg: 0 });
  });

  it("les quatre Lagen portent un code et un mot allemand, et le code n'est jamais traduit", () => {
    expect(NAV_LAGEN.map((l) => l.key)).toEqual(["offen", "freigegeben", "abgelehnt", "ohne_beleg"]);
    for (const l of NAV_LAGEN) expect(typeof l.label).toBe("string");
  });
});

// ============================================================
describe("③ la groupe : Baustelle, Fahrzeug ou Person", () => {
  const zeilen = () => kraftstoffZeilen([
    anfrage({ id: "a", maId: "m1", name: "Ahmet Öztürk", fahrzeugId: "f1" }),
    anfrage({ id: "b", maId: "m2", name: "Bela Nagy", fahrzeugId: "f2",
      schichtId: "26.10-01.11.26_1_2_0", schichtInfo: { baustelle: "Worms Süd", datum: "29.10.2026" } }),
    anfrage({ id: "c", maId: "m1", name: "Ahmet Öztürk", fahrzeugId: "f1", status: "abgelehnt" }),
    // La ligne qui n'a de valeur sur AUCUN des trois axes — le cas que la
    // navigation doit ranger sans le jeter.
    anfrage({ id: "x", schichtId: null, schichtInfo: null, fahrzeugId: null,
      maId: null, name: "", rest: { besonderheit: true } }),
  ], { fahrzeuge: FAHRZEUGE });

  it("trois axes sont offerts, pas un seul", () => {
    expect(GRUPPIER_ACHSEN).toEqual(["baustelle", "fahrzeug", "person"]);
  });

  it("par Baustelle : un groupe par chantier, avec ses propres compteurs", () => {
    const g = kraftstoffGruppen(zeilen(), "baustelle");
    const sp = g.find((x) => x.label === "Speyer Nord");
    expect(sp.zeilen.map((z) => z.id)).toEqual(["a", "c"]);
    expect(sp.zaehler.offen).toBe(1);
    expect(sp.zaehler.abgelehnt).toBe(1);
    expect(g.find((x) => x.label === "Worms Süd").zeilen.map((z) => z.id)).toEqual(["b"]);
  });

  it("par Fahrzeug : le Kennzeichen fait le titre du groupe", () => {
    const g = kraftstoffGruppen(zeilen(), "fahrzeug");
    expect(g.find((x) => x.key === "f1").label).toBe("SP-JO 123");
    expect(g.find((x) => x.key === "f2").label).toBe("LU-XY 9");
  });

  it("par Person : une ligne par homme, ses demandes ensemble", () => {
    const g = kraftstoffGruppen(zeilen(), "person");
    const a = g.find((x) => x.label === "Ahmet Öztürk");
    expect(a.zeilen.map((z) => z.id)).toEqual(["a", "c"]);
    expect(a.zaehler.gesamt).toBe(2);
  });

  it("ce qui n'a pas de valeur se range dans un groupe NOMMÉ et EN DERNIER — jamais jeté", () => {
    for (const achse of GRUPPIER_ACHSEN) {
      const g = kraftstoffGruppen(zeilen(), achse);
      const letzte = g[g.length - 1];
      expect(letzte.ohneWert).toBe(true);
      expect(letzte.label).toBeTruthy();
      expect(letzte.zeilen.map((z) => z.id)).toContain("x");
      // Aucune ligne perdue : la somme des groupes fait la liste.
      expect(g.reduce((s, x) => s + x.zeilen.length, 0)).toBe(zeilen().length);
    }
  });

  it("les groupes sont rangés par titre (ordre allemand), le groupe sans valeur mis à part", () => {
    const g = kraftstoffGruppen(zeilen(), "baustelle").filter((x) => !x.ohneWert);
    expect(g.map((x) => x.label)).toEqual(["Speyer Nord", "Worms Süd"]);
  });

  it("un axe inconnu ne casse pas l'écran : un seul groupe, tout dedans", () => {
    const g = kraftstoffGruppen(zeilen(), "mond");
    expect(g.length).toBe(1);
    expect(g[0].zeilen.length).toBe(zeilen().length);
  });

  it("liste non lue : `undefined`", () => {
    expect(kraftstoffGruppen(undefined, "baustelle")).toBe(undefined);
  });
});

// ============================================================
describe("④ la recherche", () => {
  const zeilen = () => kraftstoffZeilen([
    mitBeleg({ id: "a", name: "Ahmet Öztürk", fahrzeugId: "f1", betragFreigegeben: 12.5 }),
    mitBeleg({ id: "b", name: "Bela Nagy", fahrzeugId: "f2", betragVorschlag: 140, betragFreigegeben: 140,
      schichtInfo: { baustelle: "Worms Süd", datum: "29.10.2026" },
      rest: { transaktion: { betrag: 140 }, beleg: { status: "eingereicht", tankstelle: "Shell Worms", belegBetrag: 140 } } }),
  ], { fahrzeuge: FAHRZEUGE });

  it("le Kennzeichen se cherche, espace ou pas", () => {
    expect(kraftstoffSuche(zeilen(), "SP-JO").map((z) => z.id)).toEqual(["a"]);
    expect(kraftstoffSuche(zeilen(), "spjo123").map((z) => z.id)).toEqual(["a"]);
  });

  it("la personne se cherche sans accent ni casse", () => {
    expect(kraftstoffSuche(zeilen(), "ozturk").map((z) => z.id)).toEqual(["a"]);
    expect(kraftstoffSuche(zeilen(), "NAGY").map((z) => z.id)).toEqual(["b"]);
  });

  it("la Baustelle et la Tankstelle se cherchent", () => {
    expect(kraftstoffSuche(zeilen(), "worms").map((z) => z.id)).toEqual(["b"]);
    expect(kraftstoffSuche(zeilen(), "aral").map((z) => z.id)).toEqual(["a"]);
  });

  it("le Betrag se cherche EN ALLEMAND, virgule comprise", () => {
    expect(kraftstoffSuche(zeilen(), "12,50").map((z) => z.id)).toEqual(["a"]);
    expect(kraftstoffSuche(zeilen(), "140").map((z) => z.id)).toEqual(["b"]);
    expect(kraftstoffSuche(zeilen(), "12,50 €").map((z) => z.id)).toEqual(["a"]);
  });

  it("plusieurs mots se cumulent (ET), pas (OU)", () => {
    expect(kraftstoffSuche(zeilen(), "ahmet aral").map((z) => z.id)).toEqual(["a"]);
    expect(kraftstoffSuche(zeilen(), "ahmet shell")).toEqual([]);
  });

  it("une recherche vide ne cache rien", () => {
    expect(kraftstoffSuche(zeilen(), "").length).toBe(2);
    expect(kraftstoffSuche(zeilen(), "   ").length).toBe(2);
    expect(kraftstoffSuche(zeilen(), null).length).toBe(2);
  });

  it("rien ne correspond : une liste vide, et c'est une réponse", () => {
    expect(kraftstoffSuche(zeilen(), "zeppelin")).toEqual([]);
  });
});

// ============================================================
describe("⑤ les filtres", () => {
  const zeilen = () => kraftstoffZeilen([
    anfrage({ id: "o" }),
    mitBeleg({ id: "f", status: "angenommen", betragFreigegeben: 10, fahrzeugId: "f2" }),
    anfrage({ id: "r", status: "abgelehnt",
      schichtId: "26.10-01.11.26_1_2_0", schichtInfo: { baustelle: "Worms Süd", datum: "29.10.2026" } }),
    ohneBeleg({ id: "nb", status: "ausgezahlt" }),
  ], { fahrzeuge: FAHRZEUGE });

  it("un axe vide ne filtre rien", () => {
    expect(kraftstoffFilter(zeilen(), {}).length).toBe(4);
    expect(kraftstoffFilter(zeilen(), { status: [], baustelle: [], fahrzeug: [] }).length).toBe(4);
  });

  it("le Status filtre, et plusieurs valeurs d'un axe s'additionnent (OU)", () => {
    expect(kraftstoffFilter(zeilen(), { status: ["offen"] }).map((z) => z.id)).toEqual(["o"]);
    expect(kraftstoffFilter(zeilen(), { status: ["offen", "abgelehnt"] }).map((z) => z.id).sort())
      .toEqual(["o", "r"]);
  });

  it("« ohne_beleg » filtre EN TRAVERS du status, il ne le remplace pas", () => {
    expect(kraftstoffFilter(zeilen(), { status: ["ohne_beleg"] }).map((z) => z.id)).toEqual(["nb"]);
    expect(kraftstoffFilter(zeilen(), { status: ["offen", "ohne_beleg"] }).map((z) => z.id).sort())
      .toEqual(["nb", "o"]);
  });

  it("la Baustelle et le Fahrzeug filtrent par leur clé", () => {
    expect(kraftstoffFilter(zeilen(), { baustelle: ["26.10-01.11.26|1"] }).map((z) => z.id)).toEqual(["r"]);
    expect(kraftstoffFilter(zeilen(), { fahrzeug: ["f2"] }).map((z) => z.id)).toEqual(["f"]);
  });

  it("deux axes se croisent (ET entre les axes)", () => {
    expect(kraftstoffFilter(zeilen(), { status: ["freigegeben"], fahrzeug: ["f1"] }).map((z) => z.id))
      .toEqual(["nb"]);
  });

  it("le Zeitraum filtre sur le jour de la ligne, bornes incluses", () => {
    const zs = kraftstoffZeilen([
      anfrage({ id: "mo", schichtId: "26.10-01.11.26_0_0_0" }),
      anfrage({ id: "mi", schichtId: "26.10-01.11.26_0_2_0" }),
    ], { fahrzeuge: FAHRZEUGE });
    expect(kraftstoffFilter(zs, { von: "2026-10-26", bis: "2026-10-26" }).map((z) => z.id)).toEqual(["mo"]);
    expect(kraftstoffFilter(zs, { von: "2026-10-26", bis: "2026-10-28" }).map((z) => z.id).sort())
      .toEqual(["mi", "mo"]);
  });

  it("liste non lue : `undefined`", () => {
    expect(kraftstoffFilter(undefined, {})).toBe(undefined);
  });

  it("les valeurs des axes se lisent DES DONNÉES, avec leur nombre — le filtre ne propose rien de vide", () => {
    const w = kraftstoffAchsenWerte(zeilen());
    expect(w.baustelle.map((x) => x.label)).toEqual(["Speyer Nord", "Worms Süd"]);
    expect(w.baustelle.find((x) => x.label === "Speyer Nord").n).toBe(3);
    expect(w.fahrzeug.map((x) => x.key).sort()).toEqual(["f1", "f2"]);
    expect(w.status.find((x) => x.key === "ohne_beleg").n).toBe(1);
  });
});

// ============================================================
describe("⑥ le sélecteur KW / Zeitraum", () => {
  it("◀ et ▶ passent l'année ISO sans se tromper d'année", () => {
    expect(kwVerschieben("2026-W44", 1)).toBe("2026-W45");
    expect(kwVerschieben("2026-W44", -1)).toBe("2026-W43");
    // La KW 1 de 2027 commence le 04.01.2027 ; reculer d'une semaine rend la
    // DERNIÈRE de 2026, qui est la W53.
    expect(kwVerschieben("2027-W01", -1)).toBe("2026-W53");
    expect(kwVerschieben("2026-W53", 1)).toBe("2027-W01");
  });

  it("« heute » rend la KW du jour de Berlin", () => {
    expect(kwHeute("2026-10-28")).toBe("2026-W44");
    expect(kwHeute("2026-01-01")).toBe("2026-W01");
  });

  it("une clé illisible ne casse rien", () => {
    expect(kwVerschieben("quatsch", 1)).toBe(null);
    expect(kwVerschieben(null, 1)).toBe(null);
  });

  it("la KW donne ses bornes : lundi → dimanche", () => {
    expect(zeitraumFenster({ art: "kw", key: "2026-W44" })).toEqual({ von: "2026-10-26", bis: "2026-11-01" });
  });

  it("le MOIS est aussi une période, pas seulement la semaine", () => {
    expect(zeitraumFenster({ art: "monat", key: "2026-10" })).toEqual({ von: "2026-10-01", bis: "2026-10-31" });
    expect(zeitraumFenster({ art: "monat", key: "2026-02" })).toEqual({ von: "2026-02-01", bis: "2026-02-28" });
  });

  it("une période LIBRE se pose telle quelle, et deux bornes à l'envers se remettent dans l'ordre", () => {
    expect(zeitraumFenster({ art: "frei", von: "2026-10-01", bis: "2026-10-05" }))
      .toEqual({ von: "2026-10-01", bis: "2026-10-05" });
    expect(zeitraumFenster({ art: "frei", von: "2026-10-05", bis: "2026-10-01" }))
      .toEqual({ von: "2026-10-01", bis: "2026-10-05" });
  });

  it("« alles » n'a pas de bornes : la navigation peut tout montrer", () => {
    expect(zeitraumFenster({ art: "alles" })).toEqual({ von: null, bis: null });
    expect(zeitraumFenster(null)).toEqual({ von: null, bis: null });
  });

  it("imFenster juge une ligne sur son jour, bornes incluses, et une ligne sans jour n'est pas cachée", () => {
    const f = { von: "2026-10-26", bis: "2026-11-01" };
    expect(imFenster({ iso: "2026-10-26" }, f)).toBe(true);
    expect(imFenster({ iso: "2026-11-01" }, f)).toBe(true);
    expect(imFenster({ iso: "2026-11-02" }, f)).toBe(false);
    expect(imFenster({ iso: "" }, f)).toBe(true);
    expect(imFenster({ iso: "2026-11-02" }, { von: null, bis: null })).toBe(true);
  });
});

// ============================================================
describe("la porte unique de l'écran", () => {
  const ANFRAGEN = [
    anfrage({ id: "o" }),
    mitBeleg({ id: "f", status: "angenommen", betragFreigegeben: 10, fahrzeugId: "f2" }),
    anfrage({ id: "alt", status: "angenommen", betragFreigegeben: 9, schichtId: "19.10-25.10.26_0_1_0" }),
    ohneBeleg({ id: "nb", status: "ausgezahlt" }),
  ];

  it("rend les compteurs, les groupes, les valeurs d'axes et les lignes — en UNE lecture", () => {
    const nav = kraftstoffNavigation({ anfragen: ANFRAGEN, fahrzeuge: FAHRZEUGE,
      achse: "baustelle", zeitraum: { art: "kw", key: "2026-W44" } });
    expect(nav.zaehler.gesamt).toBe(3);        // la semaine d'avant est dehors
    expect(nav.zaehler.offen).toBe(1);
    expect(nav.zaehler.ohneBeleg).toBe(1);
    expect(nav.gruppen.length).toBe(1);
    expect(nav.gruppen[0].label).toBe("Speyer Nord");
    expect(nav.achsenWerte.fahrzeug.length).toBe(2);
    expect(nav.zeilen.length).toBe(3);
    expect(nav.gesamtZaehler.gesamt).toBe(4);  // hors fenêtre : le total reste lisible
  });

  it("la recherche et les filtres se composent avec la période", () => {
    const nav = kraftstoffNavigation({ anfragen: ANFRAGEN, fahrzeuge: FAHRZEUGE,
      achse: "person", suche: "ahmet", filter: { status: ["ohne_beleg"] },
      zeitraum: { art: "kw", key: "2026-W44" } });
    expect(nav.zeilen.map((z) => z.id)).toEqual(["nb"]);
    expect(nav.zaehler.gesamt).toBe(1);
  });

  it("vide après filtrage : la navigation le DIT, elle ne rend pas un écran muet", () => {
    const nav = kraftstoffNavigation({ anfragen: ANFRAGEN, fahrzeuge: FAHRZEUGE,
      suche: "zeppelin", zeitraum: { art: "alles" } });
    expect(nav.leer).toBe(true);
    expect(nav.gefiltert).toBe(true);     // vide PARCE QUE filtré, pas vide tout court
    expect(nav.gruppen).toEqual([]);
  });

  it("liste non lue : tout est `undefined`, et l'écran sait qu'il n'a pas encore lu", () => {
    const nav = kraftstoffNavigation({ anfragen: null, fahrzeuge: FAHRZEUGE });
    expect(nav.gelesen).toBe(false);
    expect(nav.zaehler).toBe(undefined);
    expect(nav.zeilen).toBe(undefined);
    expect(nav.gruppen).toBe(undefined);
  });
});

// ============================================================
//  ⑦ LE TRAVAIL CHER NE SE REFAIT PAS À CHAQUE LETTRE TAPÉE.
//
//  MESURÉ (2 000 Anfragen, 40 véhicules, ce dépôt, node 22) :
//    · fabriquer les lignes .............. 33,0 ms
//    · chercher .......................... 4,4 ms
//    · filtrer ........................... 0,1 ms
//    · grouper ........................... 0,7 ms
//    · valeurs des axes .................. 3,4 ms
//  Soit 40 ms pour une passe complète. Or la fabrique des lignes ne dépend
//  QUE des demandes et des véhicules : ni la recherche, ni les filtres, ni
//  l'axe ne la changent. La refaire à chaque lettre tapée dans la barre de
//  `ModulNavigation` coûterait 33 ms par frappe pour rien — la frappe
//  deviendrait collante sur une vraie file, et c'est exactement le défaut
//  que `perf/kraftstoff` vient de réparer ailleurs dans ce module.
//
//  La porte accepte donc des lignes DÉJÀ faites. L'appelant les garde
//  (`useMemo` sur `anfragen`/`fahrzeuge`) et ne paie plus que les 8,6 ms qui
//  dépendent vraiment de ce qu'il tape.
// ============================================================
describe("⑦ les lignes déjà faites ne se refont pas", () => {
  const ANFRAGEN = [anfrage({ id: "o" }), anfrage({ id: "r", status: "abgelehnt" })];

  it("la porte accepte `zeilen` au lieu de `anfragen`, et rend la même chose", () => {
    const ausAnfragen = kraftstoffNavigation({ anfragen: ANFRAGEN, fahrzeuge: FAHRZEUGE,
      achse: "baustelle", zeitraum: { art: "alles" } });
    const zeilen = kraftstoffZeilen(ANFRAGEN, { fahrzeuge: FAHRZEUGE });
    const ausZeilen = kraftstoffNavigation({ zeilen, achse: "baustelle", zeitraum: { art: "alles" } });
    expect(ausZeilen.zaehler).toEqual(ausAnfragen.zaehler);
    expect(ausZeilen.zeilen.map((z) => z.id)).toEqual(ausAnfragen.zeilen.map((z) => z.id));
    expect(ausZeilen.gruppen.length).toBe(ausAnfragen.gruppen.length);
  });

  it("les lignes passées ne sont PAS refabriquées : l'objet reçu est celui qui ressort", () => {
    const zeilen = kraftstoffZeilen(ANFRAGEN, { fahrzeuge: FAHRZEUGE });
    const nav = kraftstoffNavigation({ zeilen, achse: "baustelle", zeitraum: { art: "alles" } });
    // Identité, pas égalité : une copie prouverait que le travail a été refait.
    expect(nav.zeilen[0]).toBe(zeilen[0]);
  });

  it("`zeilen` l'emporte sur `anfragen` — un appelant ne paie pas deux fois", () => {
    const zeilen = kraftstoffZeilen([anfrage({ id: "nur-der" })], { fahrzeuge: FAHRZEUGE });
    const nav = kraftstoffNavigation({ zeilen, anfragen: ANFRAGEN, achse: "baustelle",
      zeitraum: { art: "alles" } });
    expect(nav.zeilen.map((z) => z.id)).toEqual(["nur-der"]);
  });

  it("ni l'un ni l'autre : la porte dit qu'elle n'a pas lu, elle n'invente pas une liste vide", () => {
    const nav = kraftstoffNavigation({ fahrzeuge: FAHRZEUGE });
    expect(nav.gelesen).toBe(false);
    expect(nav.zeilen).toBe(undefined);
  });
});

// ============================================================
//  ⑧ LA NAVIGATION NE RECALCULE PAS CE QUE LE MODULE SAIT DÉJÀ DIRE.
//
//  Deux faits avaient ici une seconde définition, écrite de ma main :
//   · LE MONTANT. `betragDerAnfrage` (logic.js) est l'autorité — c'est ce
//     montant-là qui remonte dans les Kosten du Statistiker (Wortlaut 19.07).
//     Une navigation qui le recalcule finirait par afficher d'autres euros
//     que la Rentabilität de la même Baustelle, et personne ne saurait lequel
//     croire. La règle est la même ; ce n'est pas une raison pour l'écrire
//     deux fois — c'est la raison pour laquelle la divergence passerait
//     inaperçue le jour où l'une des deux change.
//   · LES KILOMÈTRES. `kmDerAnfrage` sait déjà que le serveur l'emporte et
//     que, hors ligne, le trajet se recalcule (simple ×2 si aller-retour,
//     plus les Umwege).
//
//  Ce que la navigation garde en propre : « il n'y a PAS de montant » ≠
//  « le montant est zéro ». `betragDerAnfrage` rend 0 dans les deux cas,
//  parce que les Kosten additionnent ; un écran, lui, doit pouvoir dire
//  « Betrag offen » plutôt qu'afficher « 0,00 € » sur une demande que
//  personne n'a encore chiffrée.
// ============================================================
describe("⑧ une seule autorité pour le montant et pour les km", () => {
  it("le montant est CELUI du module, au centime", () => {
    for (const a of [anfrage({ betragFreigegeben: 14.2 }), anfrage({ betragVorschlag: 9.99 }),
                     anfrage({ betragVorschlag: 0, betragFreigegeben: null })]) {
      const z = kraftstoffZeile(a, { fahrzeuge: FAHRZEUGE });
      expect(z.betrag).toBe(betragDerAnfrage(a));
    }
  });

  it("aucun montant du tout : `null`, pas 0 — « Betrag offen » n'est pas « 0,00 € »", () => {
    const z = kraftstoffZeile(anfrage({ betragVorschlag: null, betragFreigegeben: null }),
      { fahrzeuge: FAHRZEUGE });
    expect(z.betrag).toBe(null);
    expect(betragDerAnfrage({ betragVorschlag: null, betragFreigegeben: null })).toBe(0);
  });

  it("un montant de ZÉRO réglé reste zéro — il a été chiffré", () => {
    const z = kraftstoffZeile(anfrage({ betragVorschlag: null, betragFreigegeben: 0 }),
      { fahrzeuge: FAHRZEUGE });
    expect(z.betrag).toBe(0);
  });

  it("les km sont CEUX du module : le serveur d'abord, le recalcul ensuite", () => {
    const vomServer = anfrage({ rest: { kmBerechnet: 165.8, kmEinfach: 78.2, hinRueck: true } });
    expect(kraftstoffZeile(vomServer, { fahrzeuge: FAHRZEUGE }).km).toBe(kmDerAnfrage(vomServer));
    expect(kraftstoffZeile(vomServer, { fahrzeuge: FAHRZEUGE }).km).toBe(165.8);

    // Hors ligne : pas de kmBerechnet — le trajet se recalcule (×2 + Umwege).
    const offline = anfrage({ rest: { kmEinfach: 40, hinRueck: true,
      umwege: [{ adresse: "Baumarkt", grund: "Material", km: 5 }] } });
    expect(kraftstoffZeile(offline, { fahrzeuge: FAHRZEUGE }).km).toBe(kmDerAnfrage(offline));
    expect(kraftstoffZeile(offline, { fahrzeuge: FAHRZEUGE }).km).toBe(85);
  });

  it("rien pour calculer les km : `null`, et la ligne ne prétend pas à zéro km", () => {
    expect(kraftstoffZeile(anfrage(), { fahrzeuge: FAHRZEUGE }).km).toBe(null);
  });
});
