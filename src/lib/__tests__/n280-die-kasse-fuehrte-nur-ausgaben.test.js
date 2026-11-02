// ============================================================
//  DEFAUT n°280 — L'EXPORT COMPTABLE EMPORTAIT LES DEPENSES
//  SAISIES A LA MAIN, ET LAISSAIT LES RECETTES A LA MAISON.
//
//  MESURE EN PRODUCTION, 19.08 (chunk index-uddCsTrv.js), sur le FICHIER
//  REELLEMENT REMIS au Steuerberater — pas sur une lecture de code :
//    · avant : `DATEV_Buchungen_2026-08.csv` = 13 ecritures, 5 871,98 EUR,
//      toutes en sens `S`, dont SEPT depenses saisies a la main
//      (222 + 111 + 333 + 444 + 555 + 666 + 777 = 3 108,00 EUR) ;
//    · geste : recette manuelle `P-N280-M` / 310,45 EUR posee sur
//      P-TEST17-STORNO par la porte « 2 · Manuell » de Kosten & Erloese ;
//    · la carte passe a `1 MIT ERLOES`, `310,45 EUR ERLOES DER PERIODE`,
//      `VERLUST -88,00 EUR` -> `GEWINN 222,45 EUR`, et la table
//      « Rentabilitaet je Baustelle » — celle qui porte le bouton — affiche
//      `ERLOES 310,46 EUR` ;
//    · apres : le CSV re-exporte est IDENTIQUE AU CENT au precedent.
//      13 lignes, 5 871,98 EUR, `P-N280-M` introuvable.
//  Une porte pour faire sortir l'argent, aucune pour le faire rentrer.
//
//  FAMILLE (ii) — une valeur que personne ne relit. `fin.rechnungen` est le
//  SECOND canal de recette ; le n°278 l'a rendu visible a la carte et au
//  Postfach, le n°279 au module LN, et l'export ne le lisait toujours pas.
//
//  ETAGE UNIT  : la regle par la surface exportee de `lib/export/datev.js`
//                et de `lib/geld.js#registerNummern`.
//  ETAGE KETTE : les VRAIS voisins metier — `lib/geld.js#buildGeld` (le
//                moteur d'argent qui nourrit l'ecran) et
//                `modules/statistik/logic.js#rentabilitaetJeBaustelle` (la
//                table affichee JUSTE AU-DESSUS du bouton d'export).
//                Assertions dans les DEUX sens : le moteur -> l'export,
//                et l'export -> le CSV que le Steuerberater ouvre.
//
//  VALEURS ATTENDUES : le montant SAISI par l'utilisateur (310,45) et le
//  montant REEL du registre mesure au n°274 (337,80). Jamais recopiees de
//  l'implementation sous test.
// ============================================================
import { describe, it, expect } from "vitest";
import { buildGeld, registerNummern } from "../geld.js";
import { manuelleRechnungenZuBuchungen, rechnungenZuBuchungen, kostenZuBuchungen,
  buchungsstapelSaetze, datevBuchungenCsv } from "../export/datev.js";
import { rentabilitaetJeBaustelle } from "../../modules/statistik/logic.js";

// ---------- fabrique de semaines legacy minimales (meme forme qu'au n°274) ----------
const tag = (o = {}) => ({ uhrzeit: "08:00-16:00", name: o.name || "MA1", status: "",
  anr: o.anr || "", kunde: o.kunde || "", re: "", ...o });

function woche(tagId, monday, kaesten) {
  return {
    tag: tagId, monday,
    blocks: kaesten.map((k) => ({
      titles: [k.titel], rechnr: k.rechnr || "", addr: "",
      pers: [{ name: "MA1", perDay: Array.from({ length: 7 }, (_, d) =>
        (k.tage || []).some((x) => x.i === d) ? { gemeldet: "MA1" } : {}) }],
      days: Array.from({ length: 7 }, (_, d) =>
        ((k.tage || []).some((x) => x.i === d) ? tag({ anr: k.anr || "" }) : {})),
    })),
  };
}

const stammdaten = { mitarbeiter: [{ name: "MA1", lohn: 0 }], verbrauch: 8, preis: 1.7, baustellenAdr: {} };

/** Un chantier, un seul jour d'Einsatz : le jeudi 20.08.2026 — le terrain exact
 *  du geste joue en production. Un seul Einsatz => le prorata rend le montant
 *  ENTIER, donc l'euro attendu est celui que l'utilisateur a tape. */
const data1 = (rechnr = "") => ({
  stammdaten,
  weeks: [woche("17.08-23.08.26", "2026-08-17", [
    { titel: "P-TEST17-STORNO", rechnr, tage: [{ i: 3 }] },
  ])],
});

const reg = (rows) => ({ stand: "2026-08-19", rows });
const regZeile = (o) => ({ anr: "", baustelle: "", kunde: "DB Infra Go", status: "bez.",
  eingNetto: 0, offen: 0, brutto: 0, netto: 0, von: null, bis: null, datum: "2026-08-20", ...o });

/** La recette telle que la porte « 2 · Manuell » l'ecrit (cf. App.jsx#BstManuell) :
 *  von = bis = le jour de l'Einsatz, `betrag` unique, `bezahlt` coche. */
const manuell = (o = {}) => ({ id: "m1", nr: "P-N280-M", anr: "", baustelle: "P-TEST17-STORNO",
  betrag: 310.45, datum: "2026-08-20", von: "2026-08-20", bis: "2026-08-20", bezahlt: true, ...o });

const fin = (rechnungen = [], ausgaben = []) => ({ rechnungen, ausgaben, reglinks: {}, regZeit: {} });

/** Somme des montants d'un jeu d'ecritures — le total que le Steuerberater lit. */
const summe = (saetze) => Math.round(saetze.reduce((s, b) => s + (+b.betrag || 0), 0) * 100) / 100;

// ============================================================
//  ETAGE UNIT — la regle par la surface exportee
// ============================================================
describe("n280 · UNIT — une recette saisie a la main est une ecriture comme une autre", () => {
  it("① elle devient UNE ecriture : son montant, son sens, sa date, son numero", () => {
    const b = manuelleRechnungenZuBuchungen([manuell()], new Set());
    expect(b).toHaveLength(1);
    expect(b[0].betrag).toBe(310.45);          // l'euro tape par l'utilisateur
    expect(b[0].sollHaben).toBe("S");          // debit client, comme toute facture de vente
    expect(b[0].datum).toBe("2026-08-20");
    expect(b[0].belegfeld1).toBe("P-N280-M");
  });

  it("② l'ecart est VISIBLE, jamais resolu en silence (Wortlaut 155) : le texte NOMME la saisie manuelle", () => {
    const [b] = manuelleRechnungenZuBuchungen([manuell()], new Set());
    expect(b.buchungstext).toContain("P-TEST17-STORNO");
    expect(b.buchungstext).toContain("manuell erfasst");
  });

  it("③ un numero VIVANT du registre : la recette manuelle ne part PAS — sinon elle serait comptee deux fois", () => {
    const vivants = registerNummern([regZeile({ nr: "RK-2026-3", eingNetto: 337.8 })]);
    expect(manuelleRechnungenZuBuchungen([manuell({ nr: "RK-2026-3" })], vivants)).toEqual([]);
    // …et l'espace autour du numero ne doit pas faire echouer la reconnaissance.
    expect(manuelleRechnungenZuBuchungen([manuell({ nr: " RK-2026-3 " })], vivants)).toEqual([]);
  });

  it("④ un numero STORNIERT du registre n'est pas de l'argent : la recette manuelle part", () => {
    const vivants = registerNummern([regZeile({ nr: "RK-2026-3", status: "storniert", eingNetto: 337.8 })]);
    expect(vivants.has("RK-2026-3")).toBe(false);
    expect(manuelleRechnungenZuBuchungen([manuell({ nr: "RK-2026-3" })], vivants)).toHaveLength(1);
  });

  it("⑤ pas encore encaissee : elle part quand meme — une facture se comptabilise quand elle est EMISE", () => {
    // Le registre exporte deja ses lignes sans regarder l'encaissement : meme regle.
    expect(manuelleRechnungenZuBuchungen([manuell({ bezahlt: false })], new Set())).toHaveLength(1);
  });

  it("⑥ zero euro n'invente aucune ecriture", () => {
    expect(manuelleRechnungenZuBuchungen([manuell({ betrag: 0 })], new Set())).toEqual([]);
    expect(manuelleRechnungenZuBuchungen([manuell({ betrag: undefined })], new Set())).toEqual([]);
    expect(manuelleRechnungenZuBuchungen([], new Set())).toEqual([]);
    expect(manuelleRechnungenZuBuchungen(null, null)).toEqual([]);
  });

  it("⑦ `registerNummern` : les vivants entrent, les stornos restent dehors", () => {
    const s = registerNummern([
      regZeile({ nr: "RK-1" }), regZeile({ nr: "RK-2", status: "Storno" }),
      regZeile({ nr: "RK-3", status: "bez." }), null,
    ]);
    expect([...s].sort()).toEqual(["RK-1", "RK-3"]);
    expect(registerNummern(null).size).toBe(0);
  });
});

// ============================================================
//  ETAGE KETTE — les vrais voisins metier, dans les DEUX sens
// ============================================================
describe("n280 · KETTE — l'euro de l'ecran et l'euro du fichier sont le MEME euro", () => {
  it("⑧ AMONT (geld.js -> datev.js) : ce que le moteur d'argent porte a l'ecran, l'export l'emporte", () => {
    const F = fin([manuell()]);
    const G = buildGeld(data1(), F, { rechnreg: reg([]) });
    // Le moteur alloue la recette a l'Einsatz : c'est l'euro de la carte.
    const erloesEcran = Math.round(Object.values(G.erloes).reduce((s, v) => s + v, 0) * 100) / 100;
    expect(erloesEcran).toBe(310.45);

    const saetze = manuelleRechnungenZuBuchungen(F.rechnungen, registerNummern(reg([]).rows));
    expect(summe(saetze)).toBe(erloesEcran);   // pas « un montant », LE montant
  });

  it("⑨ AMONT (statistik/logic.js -> datev.js) : la table qui PORTE le bouton et le fichier disent le meme chiffre", () => {
    const F = fin([manuell()]);
    const G = buildGeld(data1(), F, { rechnreg: reg([]) });
    const res = rentabilitaetJeBaustelle({
      einsaetze: G.valid, lohnBy: G.lohnBy, fuelBy: G.fuelBy, erloes: G.erloes,
      periode: "monat", ankerIso: "2026-08-20",
    });
    const zeile = res.zeilen.find((z) => z.baustelle === "P-TEST17-STORNO");
    expect(zeile).toBeTruthy();
    // C'est la contradiction mesuree a l'ecran : la table montrait 310,46 et le
    // CSV zero. Les deux surfaces doivent desormais porter le meme euro.
    const saetze = manuelleRechnungenZuBuchungen(F.rechnungen, registerNummern([]));
    expect(Math.round(zeile.erloes * 100) / 100).toBeCloseTo(summe(saetze), 1);
    expect(summe(saetze)).toBe(310.45);
  });

  it("⑩ AVAL (datev.js -> le CSV que le Steuerberater ouvre) : la recette EST dans le fichier, a cote des depenses", () => {
    const F = fin([manuell()], [{ id: "a1", typ: "verpflegung", notiz: "P-N280 Ausgabe", betrag: 111, datum: "2026-08-12" }]);
    const saetze = [
      ...rechnungenZuBuchungen([]),
      ...manuelleRechnungenZuBuchungen(F.rechnungen, registerNummern([])),
      ...kostenZuBuchungen(F.ausgaben),
    ];
    const csv = datevBuchungenCsv(saetze, { bezeichnung: "Josan 2026-08" });
    const zeilen = csv.split("\r\n").slice(2).filter(Boolean);
    expect(zeilen).toHaveLength(2);                       // la depense ET la recette
    const recette = zeilen.find((l) => l.includes("P-N280-M"));
    expect(recette).toBeTruthy();
    expect(recette.startsWith("310,45;")).toBe(true);     // format DATEV : virgule, 2 decimales
    expect(recette).toContain('"S"');
    expect(recette).toContain("20082026");                // Belegdatum JJMMAAAA
    // Le fichier d'avant le correctif ne contenait QUE la depense.
    expect(zeilen.some((l) => l.startsWith("111,00;"))).toBe(true);
  });

  it("⑪ AMONT + AVAL, la garde du DOUBLE COMPTAGE : la meme facture des deux cotes ne paie qu'une fois", () => {
    // Le registre porte RK-2026-3 (337,80 mesures au n°274) ET quelqu'un l'a
    // aussi saisie a la main. Le moteur d'argent n'en compte qu'une…
    const R = reg([regZeile({ nr: "RK-2026-3", eingNetto: 337.8, datum: "2026-08-20" })]);
    const F = fin([manuell({ nr: "RK-2026-3", betrag: 337.8 })]);
    const G = buildGeld(data1("RK-2026-3"), F, { rechnreg: R });
    const erloesEcran = Math.round(Object.values(G.erloes).reduce((s, v) => s + v, 0) * 100) / 100;
    expect(erloesEcran).toBe(337.8);                      // pas 675,60

    // …et le fichier non plus : UNE ligne, celle du registre.
    const saetze = [
      ...rechnungenZuBuchungen(R.rows.map((r) => ({ ...r, netto: r.eingNetto }))),
      ...manuelleRechnungenZuBuchungen(F.rechnungen, registerNummern(R.rows)),
    ];
    expect(saetze).toHaveLength(1);
    expect(summe(saetze)).toBe(337.8);
    expect(summe(saetze)).toBe(erloesEcran);              // l'ecran et le fichier, au cent
  });

  it("⑬ LA COMPOSITION elle-meme : les QUATRE canaux sont dans le stapel, aucun n'est oublie", () => {
    // C'est ici que vivait le defaut — pas dans une fonction, dans la LISTE.
    const saetze = buchungsstapelSaetze({
      regRows: [regZeile({ nr: "RK-9", netto: 100, datum: "2026-08-05" })],
      manuelle: [manuell()],
      usedNr: registerNummern([]),
      ausgaben: [{ id: "a1", typ: "verpflegung", notiz: "Ausgabe", betrag: 111, datum: "2026-08-12" }],
      positionen: [{ id: "unterkunft:x", kategorie: "unterkunft", bezeichnung: "P-51", betrag: 800, datum: "2026-08-01" }],
    });
    expect(saetze).toHaveLength(4);
    expect(summe(saetze)).toBe(1321.45);                  // 100 + 310,45 + 111 + 800
    expect(saetze.map((s) => s.belegfeld1)).toContain("P-N280-M");
    expect(buchungsstapelSaetze()).toEqual([]);
  });

  it("⑫ AMONT + AVAL, le revers : storniert au registre, le moteur ET le fichier gardent la saisie manuelle", () => {
    const R = reg([regZeile({ nr: "RK-2026-3", status: "storniert", eingNetto: 337.8 })]);
    const F = fin([manuell({ nr: "RK-2026-3", betrag: 337.8 })]);
    const G = buildGeld(data1(), F, { rechnreg: R });
    const erloesEcran = Math.round(Object.values(G.erloes).reduce((s, v) => s + v, 0) * 100) / 100;
    expect(erloesEcran).toBe(337.8);                      // la ligne stornee n'est pas de l'argent

    const saetze = manuelleRechnungenZuBuchungen(F.rechnungen, registerNummern(R.rows));
    expect(saetze).toHaveLength(1);
    expect(summe(saetze)).toBe(erloesEcran);
  });
});
