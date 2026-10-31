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
  GRUPPIER_ACHSEN, ACHSEN, GRUPPEN_WAHL, NAV_LAGEN,
  KRAFTSTOFF_SUCHFELDER, KRAFTSTOFF_PRUEFER, KRAFTSTOFF_DATUM,
  kraftstoffFilterChips, kraftstoffNavigation,
} from "../navigation.js";
// La recherche, les filtres, la KW et le tri des groupes viennent de la
// navigation COMMUNE depuis le merge de `feat/modul-navigation` (K1-NAVI).
// Les clauses qui les mesuraient ne disparaissent pas : elles les mesurent
// maintenant À TRAVERS elle, avec les champs et les prüfer du carburant —
// c'est ce câblage-là qui peut casser, pas le moteur commun qui a sa bank.
import { treffer, gruppieren } from "../../gemeinsam/modulNavigation.js";
// Les autorités du module, confrontées à ce que la navigation rend.
import { betragDerAnfrage, kmDerAnfrage } from "../logic.js";

const FAHRZEUGE = [
  { id: "f1", kennzeichen: "SP-JO 123", name: "Caddy" },
  { id: "f2", kennzeichen: "LU-XY 9", name: "Bus 9" },
];

/** L'état de la navigation commune, monté à la main : le hook `useModulNavigation`
 *  n'ajoute que React par-dessus `treffer` et `gruppieren`, et ce banc mesure
 *  le CÂBLAGE du carburant, pas le moteur (qui a ses propres bancs). */
const navZustand = ({ suche = "", filter = {}, kw = null, gruppe = "baustelle" } = {}) => ({
  suche, filter, kw, gruppe,
  treffer: (liste, felder, opt) => treffer(liste, { suche, filter, kw }, { ...opt, felder }),
  gruppieren: (liste, schluessel, opt) => gruppieren(liste, schluessel, opt),
});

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

  it("un statut que la maison ne connaît pas reste au total, sans case — jamais « offen » (K4-PRÜFER-13 §4)", () => {
    const zs = kraftstoffZeilen([{ ...anfrage({ id: "u0" }), status: null }, anfrage({ id: "u1", status: "kuenftig" })], { fahrzeuge: FAHRZEUGE });
    expect(zs.map((x) => x.lage)).toEqual([null, null]);
    expect(kraftstoffZaehler(zs)).toEqual({ gesamt: 2, offen: 0, freigegeben: 0, abgelehnt: 0, ohneBeleg: 0 });
    //  Le filtre « offen » ne lui invente pas une décision en attente.
    for (const w of ["offen", "freigegeben", "abgelehnt"]) expect(zs.filter((z) => KRAFTSTOFF_PRUEFER.status(z, w))).toEqual([]);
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
//  ③ À ⑥ — LE CÂBLAGE SUR LA NAVIGATION COMMUNE.
//
//  Depuis le merge de `feat/modul-navigation`, chercher, filtrer, choisir la
//  semaine et trier les groupes ne sont plus écrits ici : `nav.treffer` et
//  `nav.gruppieren` le font pour les quatre modules. Ce qui peut casser,
//  c'est ce que le CARBURANT leur donne — ses champs de recherche, ses
//  prüfer, ses clés d'axe, son champ de date. Ces clauses mesurent donc les
//  mêmes faits qu'avant, mais à travers la navigation commune : si demain
//  quelqu'un retire « tankstelle » des champs, elles tombent.
// ============================================================
const FILE = [
  anfrage({ id: "o", maId: "m1", name: "Ahmet Öztürk", fahrzeugId: "f1" }),
  mitBeleg({ id: "f", maId: "m2", name: "Bela Nagy", fahrzeugId: "f2",
    status: "angenommen", betragVorschlag: 140, betragFreigegeben: 140,
    schichtId: "26.10-01.11.26_1_2_0", schichtInfo: { baustelle: "Worms Süd", datum: "28.10.2026" },
    rest: { transaktion: { betrag: 140 }, beleg: { status: "eingereicht", tankstelle: "Shell Worms", belegBetrag: 140 } } }),
  anfrage({ id: "r", maId: "m1", name: "Ahmet Öztürk", fahrzeugId: "f1", status: "abgelehnt" }),
  ohneBeleg({ id: "nb", maId: "m1", name: "Ahmet Öztürk", status: "ausgezahlt", betragFreigegeben: 60 }),
  anfrage({ id: "x", schichtId: null, schichtInfo: null, fahrzeugId: null, maId: null, name: "",
    rest: { besonderheit: true } }),
  // La semaine d'AVANT — pour mesurer le sélecteur ◀ KW nn ▶.
  anfrage({ id: "alt", schichtId: "19.10-25.10.26_0_1_0", createdAt: "2026-10-19T08:00:00.000Z" }),
];
const nav = (o = {}) => kraftstoffNavigation({ anfragen: FILE, fahrzeuge: FAHRZEUGE, nav: navZustand(o) });
const ids = (n) => n.zeilen.map((z) => z.id).sort();

describe("③ la groupe : Baustelle, Fahrzeug ou Person", () => {
  it("trois axes sont offerts, pas un seul — et sous leur mot allemand", () => {
    expect(GRUPPIER_ACHSEN).toEqual(["baustelle", "fahrzeug", "person"]);
    expect(GRUPPEN_WAHL.map((g) => g.id)).toEqual(["baustelle", "fahrzeug", "person"]);
    expect(GRUPPEN_WAHL.map((g) => g.label)).toEqual(["Baustelle", "Fahrzeug", "Person"]);
  });

  it("par Baustelle : un groupe par chantier, avec SES compteurs", () => {
    const g = nav({ gruppe: "baustelle" }).gruppen;
    const sp = g.find((x) => x.label === "Speyer Nord");
    expect(sp.eintraege.map((z) => z.id).sort()).toEqual(["alt", "nb", "o", "r"]);
    expect(sp.zaehler.offen).toBe(2);
    expect(sp.zaehler.abgelehnt).toBe(1);
    expect(sp.zaehler.ohneBeleg).toBe(1);
    expect(g.find((x) => x.label === "Worms Süd").eintraege.map((z) => z.id)).toEqual(["f"]);
  });

  it("UN chantier de deux semaines fait UN groupe, pas deux", () => {
    // `baustelleKey` porte la semaine (`${weekTag}|${bi}`) : grouper dessus
    // rendait « Speyer Nord » deux fois, l'une sous l'autre. Un chantier de
    // huit semaines en rendrait huit. L'ordre dit « Baustelle par Baustelle ».
    const g = nav({ gruppe: "baustelle" }).gruppen;
    expect(g.filter((x) => x.label === "Speyer Nord").length).toBe(1);
    const sp = g.find((x) => x.label === "Speyer Nord");
    expect(sp.eintraege.map((z) => z.id)).toContain("alt");    // KW 43
    expect(sp.eintraege.map((z) => z.id)).toContain("o");      // KW 44
    // La clé du casier reste SUR la ligne : la Zuordnung en a besoin.
    const alt = sp.eintraege.find((z) => z.id === "alt");
    const o = sp.eintraege.find((z) => z.id === "o");
    expect(alt.baustelleKey).toBe("19.10-25.10.26|0");
    expect(o.baustelleKey).toBe("26.10-01.11.26|0");
    expect(alt.baustelleGruppe).toBe(o.baustelleGruppe);
  });

  it("sans nom de chantier, la clé du casier sert de repli — un groupe par semaine vaut mieux que rien", () => {
    const zs = kraftstoffZeilen([anfrage({ id: "ohne", schichtInfo: null })], { fahrzeuge: FAHRZEUGE });
    expect(zs[0].baustelleGruppe).toBe("26.10-01.11.26|0");
    const g = kraftstoffNavigation({ zeilen: zs, nav: navZustand({ gruppe: "baustelle" }) }).gruppen;
    expect(g[0].ohne).toBe(false);
    expect(g[0].label).toBe("26.10-01.11.26|0");
  });

  it("par Fahrzeug : le Kennzeichen fait le titre", () => {
    const g = nav({ gruppe: "fahrzeug" }).gruppen;
    expect(g.find((x) => x.schluessel === "f1").label).toBe("SP-JO 123");
    expect(g.find((x) => x.schluessel === "f2").label).toBe("LU-XY 9");
  });

  it("par Person : un homme SANS maId mais avec un nom reste UN homme", () => {
    const zs = kraftstoffZeilen([anfrage({ id: "p1", maId: null, name: "Clara Groß" }),
      anfrage({ id: "p2", maId: null, name: "Clara Groß" })], { fahrzeuge: FAHRZEUGE });
    const g = kraftstoffNavigation({ zeilen: zs, nav: navZustand({ gruppe: "person" }) }).gruppen;
    expect(g.length).toBe(1);
    expect(g[0].label).toBe("Clara Groß");
    expect(g[0].anzahl).toBe(2);
  });

  it("ce qui n'a pas de valeur se range dans un groupe NOMMÉ, EN DERNIER — jamais jeté", () => {
    for (const gruppe of GRUPPIER_ACHSEN) {
      const g = nav({ gruppe }).gruppen;
      const letzte = g[g.length - 1];
      expect(letzte.ohne).toBe(true);
      expect(letzte.label).toBe(ACHSEN[gruppe].ohne);
      expect(letzte.eintraege.map((z) => z.id)).toContain("x");
      expect(g.reduce((s, x) => s + x.eintraege.length, 0)).toBe(FILE.length);
    }
  });

  it("le groupe sans valeur EXPLIQUE ce qu'il contient — pas un « Ohne Zuordnung » muet", () => {
    expect(ACHSEN.baustelle.ohne).toBe("Ohne Baustelle (Besondere Fahrten)");
    expect(ACHSEN.fahrzeug.ohne).toBe("Ohne Fahrzeug");
    expect(ACHSEN.person.ohne).toBe("Ohne Namen");
  });

  it("un axe inconnu (réglage mémorisé d'hier) ne vide pas l'écran", () => {
    const n = nav({ gruppe: "mond" });
    expect(n.achse).toBe("baustelle");
    expect(n.zeilen.length).toBe(FILE.length);
  });
});

// ============================================================
describe("④ la recherche, à travers la navigation commune", () => {
  it("le Kennzeichen se cherche", () => {
    expect(ids(nav({ suche: "SP-JO" }))).toEqual(["alt", "nb", "o", "r"]);
  });

  it("la personne se cherche sans accent ni casse (ß = ss, suchFalten)", () => {
    expect(ids(nav({ suche: "ozturk" }))).toEqual(["alt", "nb", "o", "r"]);
    expect(ids(nav({ suche: "NAGY" }))).toEqual(["f"]);
  });

  it("la Baustelle et la Tankstelle se cherchent", () => {
    expect(ids(nav({ suche: "worms" }))).toEqual(["f"]);
    expect(ids(nav({ suche: "shell" }))).toEqual(["f"]);
  });

  it("le Betrag se cherche EN ALLEMAND, virgule comprise", () => {
    expect(ids(nav({ suche: "60,00" }))).toEqual(["nb"]);
    expect(ids(nav({ suche: "140" }))).toEqual(["f"]);
  });

  it("les DEUX montants sont cherchables — on cherche le chiffre qu'on a vu passer", () => {
    // « r » est refusée : seul son Vorschlag (12,50) a existé.
    expect(ids(nav({ suche: "12,50" }))).toContain("r");
  });

  it("plusieurs mots se cumulent (ET), pas (OU)", () => {
    expect(ids(nav({ suche: "bela shell" }))).toEqual(["f"]);
    expect(ids(nav({ suche: "ahmet shell" }))).toEqual([]);
  });

  it("une recherche vide ne cache rien", () => {
    expect(nav({ suche: "" }).zeilen.length).toBe(FILE.length);
    expect(nav({ suche: "   " }).zeilen.length).toBe(FILE.length);
  });

  it("les champs cherchés sont ceux de l'ordre : Kennzeichen, Person, Baustelle, Tankstelle, Betrag", () => {
    expect(KRAFTSTOFF_SUCHFELDER).toContain("kennzeichen");
    expect(KRAFTSTOFF_SUCHFELDER).toContain("person");
    expect(KRAFTSTOFF_SUCHFELDER).toContain("baustelle");
    expect(KRAFTSTOFF_SUCHFELDER).toContain("tankstelle");
    expect(KRAFTSTOFF_SUCHFELDER.filter((f) => typeof f === "function").length).toBe(2);   // les deux montants
  });
});

// ============================================================
describe("⑤ les filtres, à travers la navigation commune", () => {
  it("un axe vide ne filtre rien", () => {
    expect(nav({ filter: {} }).zeilen.length).toBe(FILE.length);
    expect(nav({ filter: { status: [], baustelle: [] } }).zeilen.length).toBe(FILE.length);
  });

  it("le Status filtre, et plusieurs valeurs d'un axe s'additionnent (OU)", () => {
    expect(ids(nav({ filter: { status: ["offen"] } }))).toEqual(["alt", "o", "x"]);
    expect(ids(nav({ filter: { status: ["abgelehnt"] } }))).toEqual(["r"]);
    expect(ids(nav({ filter: { status: ["abgelehnt", "freigegeben"] } }))).toEqual(["f", "nb", "r"]);
  });

  it("« ohne_beleg » filtre EN TRAVERS du statut, il ne le remplace pas", () => {
    expect(ids(nav({ filter: { status: ["ohne_beleg"] } }))).toEqual(["nb"]);
    expect(ids(nav({ filter: { status: ["abgelehnt", "ohne_beleg"] } }))).toEqual(["nb", "r"]);
    // et la ligne reste freigegeben : la marque ne lui retire pas son statut
    expect(nav({ filter: { status: ["ohne_beleg"] } }).zeilen[0].lage).toBe("freigegeben");
  });

  it("la Baustelle et le Fahrzeug filtrent par leur clé", () => {
    // La clé de groupe est LE chantier, pas le casier de la semaine.
    expect(ids(nav({ filter: { baustelle: ["worms-sud"] } }))).toEqual(["f"]);
    expect(ids(nav({ filter: { fahrzeug: ["f2"] } }))).toEqual(["f"]);
  });

  it("deux axes se croisent (ET entre les axes)", () => {
    expect(ids(nav({ filter: { status: ["freigegeben"], fahrzeug: ["f1"] } }))).toEqual(["nb"]);
  });

  it("les chips se lisent DES DONNÉES, avec leur nombre — rien de vide n'est proposé", () => {
    const chips = kraftstoffFilterChips(kraftstoffZeilen(FILE, { fahrzeuge: FAHRZEUGE }));
    expect(chips.map((c) => c.id)).toEqual(["status", "baustelle", "fahrzeug"]);
    const bs = chips.find((c) => c.id === "baustelle");
    expect(bs.optionen.map((o) => o.label)).toEqual(["Speyer Nord", "Worms Süd"]);
    expect(bs.optionen.find((o) => o.label === "Speyer Nord").anzahl).toBe(4);
    const st = chips.find((c) => c.id === "status");
    expect(st.optionen.find((o) => o.wert === "ohne_beleg").anzahl).toBe(1);
    expect(st.optionen.find((o) => o.wert === "offen").anzahl).toBe(3);
    for (const c of chips) expect(c.mehrfach).toBe(true);
  });

  it("les chips ne sont pas inventées tant que rien n'est lu", () => {
    expect(kraftstoffFilterChips(undefined)).toBe(undefined);
  });
});

// ============================================================
describe("⑥ la semaine : la ligne tombe dans la bonne KW", () => {
  it("le champ qui DATE une ligne est son jour, celui du Bericht", () => {
    expect(KRAFTSTOFF_DATUM).toBe("iso");
  });

  it("la KW choisie ne garde que sa semaine", () => {
    expect(ids(nav({ kw: "2026-W44" }))).toEqual(["f", "nb", "o", "r", "x"]);
    expect(ids(nav({ kw: "2026-W43" }))).toEqual(["alt"]);
  });

  it("sans KW, la file entière reste visible", () => {
    expect(nav({ kw: null }).zeilen.length).toBe(FILE.length);
  });

  it("la KW se croise avec la recherche et les filtres", () => {
    expect(ids(nav({ kw: "2026-W44", filter: { status: ["ohne_beleg"] } }))).toEqual(["nb"]);
    expect(ids(nav({ kw: "2026-W43", filter: { status: ["ohne_beleg"] } }))).toEqual([]);
  });
});

// ============================================================
describe("la porte unique de l'écran", () => {
  it("rend les compteurs, les groupes, les chips et les lignes — en UNE lecture", () => {
    const n = nav({ kw: "2026-W44", gruppe: "baustelle" });
    expect(n.zaehler.gesamt).toBe(5);          // la semaine d'avant est dehors
    expect(n.zaehler.offen).toBe(2);
    expect(n.zaehler.ohneBeleg).toBe(1);
    expect(n.gruppen.map((g) => g.label)).toEqual(["Speyer Nord", "Worms Süd", "Ohne Baustelle (Besondere Fahrten)"]);
    expect(n.filterChips.length).toBe(3);
    expect(n.gesamtZaehler.gesamt).toBe(6);    // hors semaine : le total reste lisible
  });

  it("vide après filtrage : la navigation le DIT, et dit que c'est le filtre", () => {
    const n = nav({ suche: "zeppelin" });
    expect(n.leer).toBe(true);
    expect(n.gefiltert).toBe(true);
    expect(n.gruppen).toEqual([]);
  });

  it("vide tout court : ce n'est PAS le filtre", () => {
    const n = kraftstoffNavigation({ anfragen: [], fahrzeuge: FAHRZEUGE, nav: navZustand() });
    expect(n.leer).toBe(true);
    expect(n.gefiltert).toBe(false);
  });

  it("sans `nav` du tout, la porte rend la file entière plutôt qu'un écran vide", () => {
    const n = kraftstoffNavigation({ anfragen: FILE, fahrzeuge: FAHRZEUGE });
    expect(n.gelesen).toBe(true);
    expect(n.zeilen.length).toBe(FILE.length);
    expect(n.gruppen.length).toBeGreaterThan(0);
  });

  it("liste non lue : tout est `undefined`, et l'écran sait qu'il n'a pas encore lu", () => {
    const n = kraftstoffNavigation({ anfragen: null, fahrzeuge: FAHRZEUGE, nav: navZustand() });
    expect(n.gelesen).toBe(false);
    expect(n.zaehler).toBe(undefined);
    expect(n.zeilen).toBe(undefined);
    expect(n.gruppen).toBe(undefined);
    expect(n.filterChips).toBe(undefined);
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
