// ============================================================
//  BANC UNIT — §E1, L'ÉCRAN WIRTSCHAFT : LE MOTEUR (30.09.2026).
//
//  CE QU'IL MESURE. La recette que le concept de professionnalisation du
//  28.09 écrit pour l'update 9 (Wortlaut 219), poste par poste :
//
//   ① « un manque de facture ne devient pas déficit confirmé »
//   ② « un coût d'hôtel doublé apparaît dans sa source et son impact »
//   ③ « deux chantiers de tailles différentes sont comparés au bon
//      dénominateur »
//   ④ « le clic sur un chiffre retrouve ses actes source »
//   ⑤ « le scénario ne change ni paie ni comptabilité » (la moitié PURE ;
//      la moitié qui compte les écritures du monde vit dans le banc KETTE)
//   ⑥ « une action clôturée garde avant et après »
//
//  …plus les quatre exigences que le propriétaire pose AVANT la recette : les
//  quatre états d'un montant, les trois niveaux d'Erlös, la complétude
//  annoncée avant le mot « déficit », et la causalité jamais déduite d'une
//  corrélation.
//
//  AUCUN MOCK, AUCUN MAGASIN. Le moteur est pur : ce banc lui donne des
//  mondes inventés et relit ce qu'il rend. Les chiffres sont fabriqués de
//  toutes pièces ; aucune donnée personnelle n'y entre.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  BETRAG_ZUSTAENDE, betragPosten, betragSumme, betragWort, herkunft,
  erloesStufen, vollstaendigkeit, defizitUrteil,
  reihen, reihenKey, budgetAbweichung,
  vergleichsReferenz, nennerWert, beitragsRangliste,
  szenarioSchritt, szenarioRechnen,
  ursacheArt, befundFehler, aufgabeAusBefund, abschlussBild,
  doppelVerdacht,
} from "../wirtschaft.js";

/* ------------------------------------------------------------
 *  LES QUATRE ÉTATS — et le drapeau qui DESCEND dans la somme.
 * ---------------------------------------------------------- */
describe("§E1 ① — quatre états, jamais un zéro muet (Wortlaut 219)", () => {
  it("les quatre états du concept existent et se nomment", () => {
    expect(BETRAG_ZUSTAENDE).toEqual(["real", "unbekannt", "nicht_zugeordnet", "rechnung_offen"]);
  });

  it("un zéro MESURÉ se dit « 0 € real » — un zéro nu se lirait comme une absence", () => {
    expect(betragWort(betragPosten({ wert: 0 }))).toBe("0 € real");
    expect(betragWort(betragPosten({ wert: null }))).toBe("Betrag unbekannt");
    expect(betragWort(betragPosten({ zustand: "nicht_zugeordnet" }))).toBe("Daten nicht zugeordnet");
    expect(betragWort(betragPosten({ zustand: "rechnung_offen" }))).toBe("Rechnung ausstehend");
  });

  it("`null` n'est pas `0` : un montant inconnu n'entre dans AUCUNE somme", () => {
    const s = betragSumme([
      betragPosten({ wert: 100, art: "rechnung", id: "R-1" }),
      betragPosten({ wert: null, art: "rechnung", id: "R-2" }),
    ]);
    expect(s.wert).toBe(100);           // et surtout pas 100 + 0
    expect(s.fest).toBe(false);         // le drapeau DESCEND
    expect(s.unbekannt).toHaveLength(1);
    expect(s.vorbehalt).toContain("Betrag unbekannt");
  });

  it("un zéro réel ne casse pas la fermeté de la somme", () => {
    const s = betragSumme([betragPosten({ wert: 0, id: "K-1" }), betragPosten({ wert: 40, id: "K-2" })]);
    expect(s.wert).toBe(40);
    expect(s.fest).toBe(true);
    expect(s.vorbehalt).toBeNull();
  });

  it("l'estimation d'un état ouvert vit à part et ne se mêle jamais au ferme", () => {
    const s = betragSumme([
      betragPosten({ wert: 200, id: "R-1" }),
      betragPosten({ zustand: "rechnung_offen", schaetzwert: 800, art: "ln", id: "LN-9" }),
    ]);
    expect(s.wert).toBe(200);
    expect(s.schaetzung).toBe(800);
    expect(s.fest).toBe(false);
  });
});

/* ------------------------------------------------------------
 *  LES TROIS NIVEAUX D'ERLÖS — et le libellé « fakturiert » réparé.
 * ---------------------------------------------------------- */
describe("§E1 ② — trois niveaux d'Erlös, et « fakturiert » nomme enfin le facturé", () => {
  const welt = {
    rechnungen: [
      { nr: "RE-900", eingNetto: 1000, offen: 0, status: "bezahlt" },
      { nr: "RE-901", eingNetto: 0, offen: 2500, status: "offen" },
      { nr: "RE-902", eingNetto: 300, offen: 0, status: "storniert" },
      { nr: "RE-903", status: "offen" },                       // aucun montant connu
    ],
    erbracht: [
      { lnId: "LN-55", betrag: 4000, label: "KW 39" },
      { lnId: "LN-56", label: "KW 40" },                       // montant inconnu
    ],
  };

  it("fakturiert = encaissé + ouvert, et NON l'encaissé seul (défaut du cockpit)", () => {
    const e = erloesStufen(welt);
    expect(e.fakturiert.wert).toBe(3500);      // 1000 + 2500
    expect(e.eingegangen.wert).toBe(1000);     // ce que le cockpit appelait « fakturiert »
    expect(e.fakturiert.wert).not.toBe(e.eingegangen.wert);
  });

  it("la facture sans montant marque les DEUX niveaux comme incomplets", () => {
    const e = erloesStufen(welt);
    expect(e.fakturiert.fest).toBe(false);
    expect(e.fakturiert.unbekannt.map((p) => p.id)).toContain("RE-903");
    expect(e.eingegangen.fest).toBe(false);
  });

  it("la facture stornée ne compte nulle part mais reste LISTÉE", () => {
    const e = erloesStufen(welt);
    expect(e.fakturiert.teile.map((p) => p.id)).not.toContain("RE-902");
    expect(e.storniert.map((p) => p.id)).toContain("RE-902");
    expect(e.storniert[0].grund).toContain("storniert");
  });

  it("l'exécuté non facturé est une ESTIMATION, jamais un Erlös", () => {
    const e = erloesStufen(welt);
    expect(e.erbrachtOffen.wert).toBe(0);            // aucun ferme
    expect(e.erbrachtOffen.schaetzung).toBe(4000);   // l'estimation, à part
    expect(e.erbrachtOffen.fest).toBe(false);
    expect(e.erbrachtOffen.rechnungOffen).toHaveLength(2);
  });

  it("la créance refuse de se calculer quand une des deux stufes est trouée", () => {
    const e = erloesStufen(welt);
    expect(e.forderung.wert).toBeNull();
    expect(e.forderung.grund).toContain("unvollständig");
    // Monde propre : la créance se calcule et se dit.
    const propre = erloesStufen({ rechnungen: [{ nr: "RE-1", eingNetto: 400, offen: 600 }] });
    expect(propre.forderung.wert).toBe(600);
    expect(propre.forderung.fest).toBe(true);
  });
});

/* ------------------------------------------------------------
 *  RECETTE ① — UN MANQUE DE FACTURE N'EST PAS UN DÉFICIT CONFIRMÉ.
 * ---------------------------------------------------------- */
describe("§E1 ③ — la complétude parle AVANT le mot « déficit » (recette 1)", () => {
  it("une facture qui manque retire le mot : « Defizit vermutet », jamais « bestätigt »", () => {
    const v = vollstaendigkeit({ luecken: [
      { art: "rechnung_fehlt", text: "RE für KW 39 fehlt", ref: "LN-55" },
    ] });
    expect(v.darfDefizitHeissen).toBe(false);
    expect(v.stufe).toBe("unzureichend");
    const u = defizitUrteil({ ergebnis: -1800, vollstaendig: v });
    expect(u.urteil).toBe("defizit_vermutet");
    expect(u.wort).toBe("Defizit vermutet");
    // 01.10.2026 · WORTLAUT 318, « corrige » — LE VERDICT NE RÉCITE PLUS LA
    //  PHRASE DES LACUNES : elle est déjà rendue, entière, dans la bande des
    //  manques, et l'écran la disait DEUX fois. Ce point tenait la garde de la
    //  clause 249 en vérifiant la RECOPIE ; il la tient maintenant là où elle
    //  vit vraiment, et il vérifie en plus que la recopie a bien disparu.
    //
    //  La garde elle-même n'a pas bougé d'un mot : le verrou reste fermé, le
    //  mot reste « vermutet », et la CONDITION de sa levée est toujours dite.
    expect(u.darfDefizitHeissen, "le verrou de la clause 249 reste fermé").toBe(false);
    expect(u.satz, "la condition de la levée doit rester écrite")
      .toContain("bestätigtes Defizit");
    expect(u.satz, "le verdict ne récite plus la phrase de la bande")
      .not.toContain("RE für KW 39 fehlt");
    expect(v.grund, "mais la phrase existe toujours, là où la bande la lit")
      .toContain("RE für KW 39 fehlt");
  });

  it("le tableau complet, lui, ose le mot", () => {
    const v = vollstaendigkeit({ luecken: [] });
    expect(v.darfDefizitHeissen).toBe(true);
    const u = defizitUrteil({ ergebnis: -1800, vollstaendig: v });
    expect(u.urteil).toBe("defizit_bestaetigt");
  });

  it("une lacune NON bloquante pèse sur le pourcentage sans retirer le mot", () => {
    const v = vollstaendigkeit({ luecken: [{ art: "beleg_fehlt", text: "Tankbeleg fehlt" }] });
    expect(v.darfDefizitHeissen).toBe(true);
    expect(v.prozent).toBeLessThan(100);
    expect(v.stufe).toBe("teilweise");
  });

  it("sans résultat calculable, on ne dit ni déficit ni bénéfice", () => {
    const u = defizitUrteil({ ergebnis: null });
    expect(u.urteil).toBe("unbekannt");
    expect(u.satz).toContain("fehlen Beträge");
  });
});

/* ------------------------------------------------------------
 *  RECETTE ② — LE COÛT D'HÔTEL DOUBLÉ : SA SOURCE ET SON IMPACT.
 * ---------------------------------------------------------- */
describe("§E1 ④ — l'hôtel compté deux fois se voit, et son impact se chiffre (recette 2)", () => {
  const positionen = [
    { id: "KP-1", kategorie: "unterkunft", baustelle: "BAU-NORD", betrag: 960,
      datum: "2026-09-14", bezeichnung: "Hotel Rheinblick", quelle: "unterkunft", quelleId: "U-77" },
    { id: "KP-2", kategorie: "fremdleistung", baustelle: "BAU-NORD", betrag: 960,
      datum: "2026-09-14", bezeichnung: "Hotel Rheinblick", quelle: "rechnung", quelleId: "RE-880" },
  ];

  it("LA SOURCE : les deux positions sont nommées par leurs identifiants", () => {
    const verdacht = doppelVerdacht(positionen);
    const gleicherBetrag = verdacht.find((v) => v.typ === "gleicher_betrag");
    expect(gleicherBetrag).toBeTruthy();
    expect(gleicherBetrag.positionen).toEqual(expect.arrayContaining(["KP-1", "KP-2"]));
    expect(gleicherBetrag.text).toContain("BAU-NORD");
  });

  it("L'IMPACT : le doublon est une cause CONFIRMÉE (deux actes nommés) et pèse 960 €", () => {
    const u = ursacheArt({ belege: [
      { art: "kostenposition", id: "KP-1" }, { art: "kostenposition", id: "KP-2" },
    ] });
    expect(u.art).toBe("bestaetigt");
    const r = beitragsRangliste({ luecke: -2400, beitraege: [
      { key: "hotel_doppelt", label: "Hotel Rheinblick doppelt erfasst", betrag: 960,
        art: u.art, belege: u.belege, deckt: ["KP-2"] },
    ] });
    expect(r.rang[0].angerechnet).toBe(960);
    expect(r.rang[0].art).toBe("bestaetigt");
    expect(r.ungedeckt).toBe(1440);
  });
});

/* ------------------------------------------------------------
 *  RECETTE ③ — LE BON DÉNOMINATEUR.
 * ---------------------------------------------------------- */
describe("§E1 ⑤ — deux chantiers de tailles différentes, au bon dénominateur (recette 3)", () => {
  // A est PETIT et CHER : 10 jours pour 20 000 €, soit 2 000 € le jour.
  // Les trois autres sont plus gros mais à 1 000 € le jour.
  const A = { baustelle: "A", kunde: "DB", tage: 10, anzahl: 20, erloes: 21000, kosten: 20000 };
  const alle = [A,
    { baustelle: "B", kunde: "DB", tage: 30, anzahl: 60, erloes: 40000, kosten: 30000 },
    { baustelle: "C", kunde: "DB", tage: 25, anzahl: 50, erloes: 33000, kosten: 25000 },
    { baustelle: "D", kunde: "DB", tage: 20, anzahl: 40, erloes: 27000, kosten: 20000 },
  ];

  it("le dénominateur absolu ACQUITTE à tort le petit chantier cher", () => {
    const abs = vergleichsReferenz({ zeile: A, alle, nenner: "absolut" });
    expect(abs.vergleichbar).toBe(true);
    expect(abs.median).toBe(25000);
    expect(abs.abweichung).toBeLessThan(0);        // « A coûte MOINS que les autres »
  });

  it("par Einsatztag, le même chantier est DEUX FOIS plus cher — et c'est la vérité", () => {
    const jeTag = vergleichsReferenz({ zeile: A, alle, nenner: "einsatztag" });
    expect(jeTag.vergleichbar).toBe(true);
    expect(jeTag.eigen).toBe(2000);
    expect(jeTag.median).toBe(1000);
    expect(jeTag.abweichungProzent).toBe(100);
    expect(jeTag.nennerWort).toBe("je Einsatztag");
  });

  it("un chantier hors de proportion sort de la base au lieu de la fausser", () => {
    const riesig = { baustelle: "R", kunde: "DB", tage: 400, anzahl: 800, erloes: 900000, kosten: 800000 };
    const jeTag = vergleichsReferenz({ zeile: A, alle: [...alle, riesig], nenner: "einsatztag" });
    expect(jeTag.kandidaten.map((k) => k.baustelle)).not.toContain("R");
    expect(jeTag.basis).toBe(3);
  });

  it("base trop mince : la fonction le DIT au lieu d'inventer un écart", () => {
    const seul = vergleichsReferenz({ zeile: A, alle: [A], nenner: "einsatztag" });
    expect(seul.vergleichbar).toBe(false);
    expect(seul.grund).toContain("Zu wenige vergleichbare");
    expect(seul.abweichung).toBeNull();
  });

  it("dénominateur non mesuré : refus motivé, pas une division par zéro", () => {
    const ohneTage = { baustelle: "X", kunde: "DB", tage: 0, kosten: 5000 };
    expect(nennerWert(ohneTage, "einsatztag")).toBeNull();
    const r = vergleichsReferenz({ zeile: ohneTage, alle, nenner: "einsatztag" });
    expect(r.vergleichbar).toBe(false);
    expect(r.grund).toContain("Nenner unbekannt");
  });
});

/* ------------------------------------------------------------
 *  LA SOUSTRACTION DOUBLE, CORRIGÉE.
 * ---------------------------------------------------------- */
describe("§E1 ⑥ — le même euro ne finance pas deux promesses", () => {
  it("deux leviers qui recouvrent la même matière ne comptent qu'une fois", () => {
    const r = beitragsRangliste({ luecke: -5000, beitraege: [
      { key: "erloes_fehlt", label: "Kein Erlös zugeordnet", betrag: 12000, deckt: ["kosten_gesamt"] },
      { key: "posten_unterkunft", label: "Unterkunft über Median", betrag: 3000, deckt: ["kosten_gesamt"] },
    ] });
    expect(r.summeRoh).toBe(15000);      // ce que l'ancien classement promettait
    expect(r.gedeckt).toBe(12000);       // ce qui existe réellement
    expect(r.doppeltVermieden).toBe(3000);
    const zweiter = r.rang.find((x) => x.key === "posten_unterkunft");
    expect(zweiter.angerechnet).toBe(0);
    expect(zweiter.hinweis).toContain("nicht zweimal gezählt");
  });

  it("un plan qui promet plus que le trou le dit lui-même", () => {
    const r = beitragsRangliste({ luecke: -1000, beitraege: [
      { key: "a", betrag: 900, deckt: ["a"] }, { key: "b", betrag: 800, deckt: ["b"] },
    ] });
    expect(r.gedeckt).toBe(1700);
    expect(r.ueberdeckt).toBe(700);
    expect(r.ungedeckt).toBe(0);
  });

  it("un contributeur sans montant reste visible et ne déguise pas un zéro", () => {
    const r = beitragsRangliste({ luecke: -500, beitraege: [{ key: "x", betrag: null, deckt: ["x"] }] });
    expect(r.rang[0].angerechnet).toBeNull();
    expect(r.rang[0].hinweis).toContain("Betrag unbekannt");
    expect(r.gedeckt).toBe(0);
  });
});

/* ------------------------------------------------------------
 *  RECETTE ④ — LA DESCENTE PAR IDENTIFIANTS.
 * ---------------------------------------------------------- */
describe("§E1 ⑦ — le clic sur un chiffre retrouve ses actes source (recette 4)", () => {
  it("chaque part d'une somme porte sa nature et son identifiant", () => {
    const e = erloesStufen({
      rechnungen: [{ nr: "RE-900", eingNetto: 1000, offen: 0 }],
      erbracht: [{ lnId: "LN-55", betrag: 4000 }],
    });
    const parRechnung = herkunft(e.fakturiert, { art: "rechnung" });
    expect(parRechnung).toHaveLength(1);
    expect(parRechnung[0].id).toBe("RE-900");
    expect(parRechnung[0].erreichbar).toBe(true);
    const parLn = herkunft(e.erbrachtOffen, { art: "ln" });
    expect(parLn[0].id).toBe("LN-55");
    expect(parLn[0].zustand).toBe("rechnung_offen");
  });

  it("une part sans identifiant se montre comme un trou nommé, pas comme un lien mort", () => {
    const s = betragSumme([betragPosten({ wert: 50, art: "kostenposition", label: "Handerfassung" })]);
    expect(herkunft(s)[0].erreichbar).toBe(false);
  });
});

/* ------------------------------------------------------------
 *  LES SÉRIES, ET LE BUDGET.
 * ---------------------------------------------------------- */
describe("§E1 ⑧ — séries par KW et par mois, écart au budget par les projets", () => {
  it("la clé de semaine suit l'année ISO du jeudi, pas celle de la date", () => {
    expect(reihenKey("2026-09-14", "kw")).toBe("2026-KW38");
    expect(reihenKey("2026-09-14", "monat")).toBe("2026-09");
    expect(reihenKey("pas une date", "kw")).toBeNull();
  });

  it("une période sans mesure ferme rend `null`, jamais un point à zéro", () => {
    const r = reihen({ achse: "monat", bewegungen: [
      { datum: "2026-09-03", art: "erloes_fakturiert", betrag: 1000, id: "RE-1" },
      { datum: "2026-09-05", art: "kosten", betrag: 400, id: "KP-1" },
      { datum: "2026-10-02", art: "erloes_fakturiert", id: "RE-2" },   // montant inconnu
    ] });
    const sept = r.punkte.find((p) => p.key === "2026-09");
    expect(sept.ergebnis).toBe(600);
    expect(sept.fest).toBe(true);
    const okt = r.punkte.find((p) => p.key === "2026-10");
    expect(okt.ergebnis).toBeNull();
    expect(okt.fest).toBe(false);
  });

  it("une écriture sans date n'entre dans aucune période et se compte à part", () => {
    const r = reihen({ bewegungen: [{ art: "kosten", betrag: 99, id: "KP-X" }] });
    expect(r.punkte).toHaveLength(0);
    expect(r.ohneDatum).toBe(1);
    expect(r.ohneDatumBelege).toContain("KP-X");
  });

  it("sans budget saisi, on écrit « Regel fehlt » et jamais « 0 € de budget »", () => {
    const zeilen = [{ baustelle: "BAU-NORD", anr: "A-2270", kosten: 12000 },
      { baustelle: "BAU-SUED", kosten: 8000 }];
    const projekte = [
      { id: "P1", titel: "Nord", anrs: ["A-2270"], budget: { gesamt: 10000 } },
      { id: "P2", titel: "Sued", baustellen: ["BAU-SUED"] },
    ];
    const b = budgetAbweichung({ projekte, zeilen });
    const nord = b.find((x) => x.baustelle === "BAU-NORD");
    expect(nord.budget).toBe(10000);
    expect(nord.abweichung).toBe(2000);
    expect(nord.abweichungProzent).toBe(20);
    const sued = b.find((x) => x.baustelle === "BAU-SUED");
    expect(sued.budget).toBeNull();
    expect(sued.zustand).toBe("regel_fehlt");
    expect(sued.grund).toContain("Regel fehlt");
  });

  it("une Baustelle sans projet le dit, au lieu de se comparer à rien", () => {
    const b = budgetAbweichung({ projekte: [], zeilen: [{ baustelle: "BAU-OST", kosten: 500 }] });
    expect(b[0].zustand).toBe("kein_projekt");
  });
});

/* ------------------------------------------------------------
 *  RECETTE ⑤ — LE SIMULATEUR, PUR.
 * ---------------------------------------------------------- */
describe("§E1 ⑨ — le simulateur montre un scénario sans rien écrire (recette 5)", () => {
  it("les trois scénarios du concept se calculent et disent leur formule", () => {
    const hotel = szenarioSchritt({ art: "hotel_statt_fahrten",
      naechte: 8, preisNacht: 75, fahrten: 16, kostenJeFahrt: 62 });
    expect(hotel.ok).toBe(true);
    expect(hotel.kostenDelta).toBe(-392);          // 600 − 992
    expect(hotel.formel).toContain("8 ×");

    const satz = szenarioSchritt({ art: "stundensatz", stunden: 120, satzAlt: 18, satzNeu: 19.5 });
    expect(satz.kostenDelta).toBe(180);

    const re = szenarioSchritt({ art: "fehlende_rechnung", betrag: 2500, nr: "RE-901" });
    expect(re.erloesDelta).toBe(2500);
    expect(re.label).toContain("RE-901");
  });

  it("une entrée qui manque REFUSE le scénario au lieu de calculer avec un zéro", () => {
    const s = szenarioSchritt({ art: "hotel_statt_fahrten", naechte: 8, preisNacht: 75 });
    expect(s.ok).toBe(false);
    expect(s.grund).toContain("werden alle gebraucht");
    const t = szenarioSchritt({ art: "stundensatz", stunden: 120 });
    expect(t.ok).toBe(false);
  });

  it("le résultat porte son contrat : rien n'est comptabilisé", () => {
    const r = szenarioRechnen({ erloes: 21000, kosten: 23000, szenarien: [
      { art: "fehlende_rechnung", betrag: 2500 },
      { art: "hotel_statt_fahrten", naechte: 8, preisNacht: 75, fahrten: 16, kostenJeFahrt: 62 },
      { art: "stundensatz" },                       // refusé, et listé comme tel
    ] });
    expect(r.schreibt).toBe(false);
    expect(r.hinweis).toContain("kein Lohn");
    expect(r.vorher.ergebnis).toBe(-2000);
    expect(r.nachher.ergebnis).toBe(892);          // −2000 + 2500 + 392
    expect(r.abgelehnt).toHaveLength(1);
    expect(r.schritte[0].formel).toContain("2.500");   // AUD-D17-301 (04.11.2026) : euro() de-DE « 2.500,00 € »
  });
});

/* ------------------------------------------------------------
 *  LA CAUSALITÉ, ET LA TÂCHE.
 * ---------------------------------------------------------- */
describe("§E1 ⑩ — une corrélation n'est jamais une cause (Wortlaut 219)", () => {
  it("ce qui vient d'une comparaison reste une hypothèse, même avec des belege", () => {
    const u = ursacheArt({ ausVergleich: true, belege: [{ art: "kostenposition", id: "KP-1" }] });
    expect(u.art).toBe("hypothese");
    expect(u.grund).toContain("Korrelation");
  });

  it("sans acte nommé, c'est une hypothèse", () => {
    expect(ursacheArt({ belege: [] }).art).toBe("hypothese");
    expect(ursacheArt({ belege: [{ art: "rechnung" }] }).art).toBe("hypothese");   // sans id
  });

  it("une suggestion sans propriétaire, sans délai ou sans preuve est refusée", () => {
    const base = { titel: "Hotel doppelt", baustelle: "BAU-NORD",
      besitzerRolle: "verwaltung", frist: "2026-10-10", nachweis: "Position storniert",
      ursacheArt: "bestaetigt" };
    expect(befundFehler(base)).toBeNull();
    expect(befundFehler({ ...base, besitzerRolle: "" })).toContain("Eigentümer");
    expect(befundFehler({ ...base, frist: "" })).toContain("Frist");
    expect(befundFehler({ ...base, nachweis: "" })).toContain("Nachweis");
    expect(befundFehler({ ...base, ursacheArt: "sicher" })).toContain("bestätigt");
  });

  it("la tâche porte propriétaire, délai, preuve — et une clé d'idempotence", () => {
    const a = aufgabeAusBefund({ id: "B-1", titel: "Hotel doppelt", baustelle: "BAU-NORD",
      besitzerRolle: "verwaltung", frist: "2026-10-10", nachweis: "Position storniert",
      ursacheArt: "bestaetigt", ursacheGrund: "Belegt durch 2 Quellen", betrag: 960,
      belege: [{ art: "kostenposition", id: "KP-2" }] });
    expect(a.besitzerRolle).toBe("verwaltung");
    expect(a.deadline).toBe("2026-10-10");
    expect(a.beschreibung).toContain("Nachweis der Korrektur");
    expect(a.beschreibung).toContain("KP-2");
    expect(a.vorschlagKey).toBe("befund:B-1");
    expect(a.refTabelle).toBe("statistik_befunde");
  });

  it("une tâche sans montant chiffré le DIT, elle n'écrit pas 0 €", () => {
    const a = aufgabeAusBefund({ id: "B-2", titel: "x", baustelle: "y",
      besitzerRolle: "verwaltung", frist: "2026-10-10", nachweis: "z", ursacheArt: "hypothese" });
    expect(a.beschreibung).toContain("Betrag unbekannt");
    // Le vocabulaire est celui de la porte qui reçoit (TODO_PRIO, TODO_QUELLE).
    expect(a.prioritaet).toBe("info");
    expect(a.quelle).toBe("auto_vorschlag");
  });
});

/* ------------------------------------------------------------
 *  RECETTE ⑥ — AVANT ET APRÈS.
 * ---------------------------------------------------------- */
describe("§E1 ⑪ — une action clôturée garde avant et après (recette 6)", () => {
  it("les deux mesures donnent une variation lisible", () => {
    const b = abschlussBild({ vorher: -2400, nachher: -1440 });
    expect(b.messbar).toBe(true);
    expect(b.veraenderung).toBe(960);
    expect(b.satz).toContain("→");
  });

  it("sans avant, la wirkung n'est pas mesurable — et on le dit", () => {
    expect(abschlussBild({ nachher: -1440 }).messbar).toBe(false);
    expect(abschlussBild({ vorher: -2400 }).satz).toContain("bleibt offen");
    expect(abschlussBild({}).messbar).toBe(false);
  });
});
