// 28.10.2026 · EXT-06b · E06-4 (Inhaber-Entscheid, Koordinator #10) — les fichiers de paie écrivent désormais Dezimalkomma + CRLF : découpe des lignes (/\r?\n/), littéraux décimaux et lecture des nombres nachgezogen ; aucune zusicherung retirée ni affaiblie.
// ============================================================
//  03.09.2026 · R01 — LA BATTERIE JOUEE EN MACHINE.
//  RUBRIQUES A4 (les declencheurs), A5 (les bords), A8 (les six langues,
//  part MACHINE), A10 (orphelins et cascades), A14 (le poids),
//  A15 (les clauses du Wortlaut) — et le volet « integrite et cascades »
//  du TRANSVERSAL DU LIEU, plus les FRONTIERES nommees, prouvees du cote
//  de CE dossier (« ma porte LIT juste »).
//
//  Le texte des clauses est lu VERBATIM a la source
//  (docs/ANFORDERUNGEN-WORTLAUT.md) et cite dans les commentaires — loi
//  anti-simplification 1bis.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  berechneLohnMonat, mitAbzuegen, datevZeilen, csvMonat, csvDatev, csvVerlauf,
  maVerlauf, normLohnKonfig, LOHN_KONFIG_DEF, rund2, KATEGORIE_LOHNART,
} from "../logic.js";
import {
  ZUSCHLAG_DEF, ZUSCHLAG_LOHNART_BASIS, lohnartFuerRegel, mitFestenLohnarten,
  lohnartKollisionen, lohnartFuerZuschlagName, rateFor, zusatzFuer, normSd,
  statusWirkung, kategorienLohn,
} from "../../../lib/lohn.js";
import { ABZUG_LOHNARTEN } from "../../../lib/lohnarten.js";
import { funktionsCode, normFunktion } from "../../../lib/funktionen.js";
import { kategorienAusDaten } from "../nachweis.js";
import { bueroDatevZeilen } from "../buero.js";
import { namensSchluessel } from "../../../lib/format.js";
import { datevPnrPruefliste } from "../../../lib/datevPersonalnr.js";

const MONAT = "2026-08";
const NAME = "Max Mustermann";

const baseSd = () => normSd({
  mitarbeiter: [{ id: "ma-1", name: NAME, personalnr: "P-4711", steuerklasse: 1,
    vertrag: "vollzeit_168", funktionen: ["100 SI"] }],
  loehne: { "ma-1": { std: 20 } },
});

/** Une Schicht de NUIT du dimanche : elle declenche deux majorations. */
const nachtSonntag = (over = {}) => ({
  id: "s-1", date: new Date(2026, 7, 2), name: NAME, funktion: "100 SI",
  von: "22:00", bis: "06:00", net: 480, uhrzeit: "22:00-06:00", status: "",
  ...over,
  // `weekEinsaetze` pose TOUJOURS `wirk` — et il DECOULE du statut : le
  // semer a la main ouvrirait un etat que la porte reelle ne produit pas.
  wirk: statusWirkung(over.status || ""),
});

const monat = (einsaetze, sd, konfig = {}, abz = new Map()) =>
  mitAbzuegen(berechneLohnMonat({ einsaetze, sd, konfig, monat: MONAT }), abz);

// ============================================================
//  A4 · LES DECLENCHEURS — chaque promesse de texte a son mecanisme nomme
// ============================================================
describe("R01 · A4 — chaque reglage du Lohn commande quelque chose", () => {
  it("① les QUATRE reglages de `state:lohnkonfig` ont chacun leur effet mesurable", () => {
    expect(Object.keys(LOHN_KONFIG_DEF).sort())
      .toEqual(["ausfallBezahltZuschlaege", "nurBestaetigt", "rundung", "zielStundenWoche"]);
    const sd = baseSd();

    // (a) `ausfallBezahltZuschlaege` : la case des Konditionen (n°233).
    const ausfall = nachtSonntag({ status: "Ausfallschicht bezahlt" });
    const sans = monat([ausfall], sd, { ausfallBezahltZuschlaege: false });
    const avec = monat([ausfall], sd, { ausfallBezahltZuschlaege: true });
    expect(sans.rows[0].zuschlagSum).toBe(0);
    expect(avec.rows[0].zuschlagSum).toBeGreaterThan(0);

    // (b) `nurBestaetigt` : sans statut vert, la Schicht ne compte plus.
    const e = nachtSonntag();
    const map = new Map([[e.id, { st: "offen" }]]);
    expect(monat([e], sd, { nurBestaetigt: true }, new Map(), map).rows).toBeTruthy();
    expect(berechneLohnMonat({ einsaetze: [e], sd, konfig: { nurBestaetigt: true },
      monat: MONAT, statusMap: map }).rows).toEqual([]);
    expect(berechneLohnMonat({ einsaetze: [e], sd, konfig: { nurBestaetigt: false },
      monat: MONAT, statusMap: map }).rows).toHaveLength(1);

    // (c) `rundung` : sur un mois qui PORTE des centimes, les trois modes ne
    // rendent pas la meme Auszahlung (455 min a 20,00 EUR = 151,67 EUR).
    const cents = nachtSonntag({ net: 455, bis: "05:35", uhrzeit: "22:00-05:35" });
    const arr = ["none", "cent", "euro"].map((r) => monat([cents], sd, { rundung: r }).rows[0].auszahlung);
    expect(new Set(arr).size, `les trois modes : ${arr.join(" / ")}`).toBeGreaterThanOrEqual(2);
    expect(monat([cents], sd, { rundung: "euro" }).rows[0].rundung).not.toBe(0);

    // (d) `zielStundenWoche` : lu par le Verlauf (colonne « Ziel »).
    const v = maVerlauf({ einsaetze: [e], sd, konfig: { zielStundenWoche: 38 },
      name: NAME, periode: "woche" });
    expect(JSON.stringify(v)).toContain("38");
  });

  it("② un reglage illisible ne devient jamais une valeur muette — normLohnKonfig tranche", () => {
    expect(normLohnKonfig(null)).toEqual(LOHN_KONFIG_DEF);
    expect(normLohnKonfig({ rundung: "banane" }).rundung).toBe(LOHN_KONFIG_DEF.rundung);
    expect(normLohnKonfig({ zielStundenWoche: "abc" }).zielStundenWoche).toBe(LOHN_KONFIG_DEF.zielStundenWoche);
  });
});

// ============================================================
//  A5 · LES BORDS
// ============================================================
describe("R01 · A5 — les bords du mois de paie", () => {
  const sd = baseSd();

  it("③ le mois VIDE rend zero, pas une panne — et zero est une reponse", () => {
    const res = monat([], sd);
    expect(res.rows).toEqual([]);
    expect(res.summe.brutto).toBe(0);
    expect(datevZeilen(res, sd)).toEqual([]);
    // Le CSV existe quand meme : il porte son en-tete et sa ligne « Summe ».
    const csv = csvMonat(res, sd, null);
    expect(csv.split(/\r?\n/)[0]).toContain("Mitarbeiter;Steuerklasse");
    expect(csv).toContain('"Summe"');
  });

  it("④ le taux a ZERO : des heures sans euro, dites et non cachees", () => {
    const res = monat([nachtSonntag()], { ...sd, loehne: { "ma-1": { std: 0 } } });
    expect(res.rows[0].netMin).toBe(480);
    expect(res.rows[0].brutto).toBe(0);
    expect(res.rows[0].ohneSatz).toBe(1);
  });

  it("⑤ le mois d'UN SEUL jour, et la casse des decimales a la saisie du taux", () => {
    const un = monat([nachtSonntag()], sd);
    expect(un.rows[0].count).toBe(1);
    // Un taux saisi « 18,50 » (virgule allemande) NE devient PAS 18,50 :
    // `rateFor` fait `+l[...]`, et `+"18,50"` vaut NaN. La borne est mesuree,
    // pas supposee — et le montant qui en sort n'est jamais un nombre invente.
    const virgule = { ...sd, loehne: { "ma-1": { std: "18,50" } } };
    const r = monat([nachtSonntag()], virgule);
    expect(Number.isFinite(r.rows[0].brutto), "un Brutto NaN partirait au fichier").toBe(true);
    expect(r.rows[0].brutto).toBe(0);
    expect(r.rows[0].ohneSatz, "le taux illisible se voit comme un taux manquant").toBe(1);
    // Le POINT, lui, passe : c'est la forme que l'input number produit.
    const point = { ...sd, loehne: { "ma-1": { std: "18.50" } } };
    expect(monat([nachtSonntag()], point).rows[0].grund).toBe(148);
  });

  it("⑥ le determinisme : deux calculs du meme mois rendent le meme fichier, au caractere", () => {
    const e = [nachtSonntag(), nachtSonntag({ id: "s-2", date: new Date(2026, 7, 9) })];
    const a = csvDatev(monat(e, sd), sd, null);
    const b = csvDatev(monat([...e].reverse(), sd), sd, null);
    expect(a).toBe(b);
  });
});

// ============================================================
//  A10 · ORPHELINS ET CASCADES  (+ transversal « integrite et cascades »)
// ============================================================
describe("R01 · A10 — orphelins et cascades : ce qui est fige ne bouge pas", () => {
  it("⑦ supprimer une regle de Zuschlag ne deplace AUCUN numero de Lohnart (identite du n°292)", () => {
    const sd = baseSd();
    const avant = datevZeilen(monat([nachtSonntag()], sd), sd);
    const numsAvant = Object.fromEntries(avant.map((z) => [z.bezeichnung, z.lohnart]));
    expect(numsAvant.Grundlohn).toBe(1000);

    // On DESACTIVE la premiere regle (le geste de l'ecran Konditionen) —
    // Wortlaut (159) ④, verbatim : « une fois pose (par defaut ou a la main),
    // le numero ne bouge PLUS JAMAIS — ni quand une autre regle est
    // desactivee, ni quand une regle est supprimee, ni quand l'ordre change. »
    const sansNacht = normSd({ ...sd, zuschlaege: { ...sd.zuschlaege,
      regeln: sd.zuschlaege.regeln.map((r, i) => (i === 0 ? { ...r, aktiv: false } : r)) } });
    const apres = datevZeilen(monat([nachtSonntag()], sansNacht), sansNacht);
    for (const z of apres) {
      if (numsAvant[z.bezeichnung] != null) {
        expect(z.lohnart, `${z.bezeichnung} a glisse`).toBe(numsAvant[z.bezeichnung]);
      }
    }

    // Et on SUPPRIME carrement la premiere regle : les survivantes gardent
    // leur numero, elles ne se renumerotent pas par leur nouveau rang.
    const supprimee = normSd({ ...sd, zuschlaege: { ...sd.zuschlaege, regeln: sd.zuschlaege.regeln.slice(1) } });
    for (const r of supprimee.zuschlaege.regeln) {
      const orig = sd.zuschlaege.regeln.find((x) => x.name === r.name);
      expect(r.lohnart, `${r.name} renumerote apres suppression`).toBe(orig.lohnart);
    }
    expect(lohnartKollisionen(supprimee.zuschlaege.regeln)).toEqual([]);
  });

  it("⑧ un mois DEJA CALCULE est fige : changer les regles apres coup ne rejoue pas son fichier", () => {
    const sd = baseSd();
    const res = monat([nachtSonntag()], sd);
    const fige = JSON.stringify(datevZeilen(res, sd));
    // Le sd change SOUS la main (une autre session edite les Konditionen) :
    // les numeros voyagent AVEC l'euro (`A.zuschlaege[].lohnart`), la porte
    // ne les redemande pas au registre.
    const autre = normSd({ ...sd, zuschlaege: { ...sd.zuschlaege,
      regeln: sd.zuschlaege.regeln.map((r) => ({ ...r, lohnart: 9999 })) } });
    expect(JSON.stringify(datevZeilen(res, autre))).toBe(fige);
  });

  it("⑨ l'ORPHELIN : un Mitarbeiter efface des Stammdaten garde ses mois payes et son nom", () => {
    const sd = baseSd();
    const res = monat([nachtSonntag()], sd);
    expect(res.rows[0].brutto).toBeGreaterThan(0);

    // Les Stammdaten ne le connaissent plus (il a quitte la maison).
    const vide = normSd({ mitarbeiter: [], loehne: {} });
    const orph = monat([nachtSonntag()], vide);
    expect(orph.rows, "ses heures ne disparaissent pas du mois").toHaveLength(1);
    expect(orph.rows[0].name, "la ligne porte son nom, pas une cle").toBe(NAME);
    expect(orph.rows[0].maId).toBe(null);
    expect(orph.rows[0].ohneSatz, "sans taux : le trou se voit").toBe(1);
    // Et le fichier du Steuerberater le nomme quand meme, par son nom faute
    // de Personalnummer — jamais une ligne anonyme.
    const dz = datevZeilen(orph, vide);
    // 28.10.2026 · EXT-06b (Koordinator #23) — la colonne ne retombe PLUS sur le nom (aucun repli :
    // seule `datevPersonalnr` y entre). « Jamais une ligne anonyme » se tient autrement : la ligne
    // porte son nom dans la colonne Name, et la Prüfliste refuse le fichier tant que le numéro manque.
    expect(dz[0].name).toBe(NAME);
    expect(dz[0].personalnr).toBe("");
    expect(datevPnrPruefliste([NAME], vide)).toEqual([expect.objectContaining({ name: NAME, grund: "fehlt" })]);
    expect(dz[0].steuerklasse).toBe("");
  });
});

// ============================================================
//  A8 · LES SIX LANGUES — part MACHINE : les FICHIERS ne se traduisent pas
// ============================================================
describe("R01 · A8 — le fichier reste dans la langue du Steuerberater", () => {
  it("⑩ en-tetes et libelles de Lohnart sont des CONSTANTES, jamais passees par tt()", () => {
    const sd = baseSd();
    const res = monat([nachtSonntag()], sd, {}, new Map([[namensSchluessel(NAME), 6.98]]));
    const csv = csvMonat(res, sd, null);
    expect(csv.split(/\r?\n/)[0]).toContain("Mitarbeiter;Steuerklasse;Einsaetze;NettoStunden;Grundlohn;Zuschlaege;AbwesenheitBezahlt;Brutto;Abzuege;Auszahlung;Rundung;");
    const dv = csvDatev(res, sd, null);
    expect(dv.split(/\r?\n/)[0]).toContain("Personalnummer;Name;Steuerklasse;Monat;Lohnart;Bezeichnung;Stunden;Betrag;");
    expect(dv).toContain("Grundlohn");
    expect(dv).toContain("Abzuege (Vorschuss/Kraftstoff)");
    // Le CSV du Verlauf aussi.
    const v = maVerlauf({ einsaetze: [nachtSonntag()], sd, konfig: {}, name: NAME, periode: "monat" });
    expect(csvVerlauf(v).split(/\r?\n/)[0]).toMatch(/^[A-Za-zÄÖÜäöüß;€ ()/.-]+$/);
  });

  it("⑪ AUCUNE porte d'export du module n'importe tt() — un fichier traduit serait un defaut", async () => {
    const { readFileSync } = await import("node:fs");
    // (Le PDF du Verlauf, `export.js`, est un document remis AU MITARBEITER :
    // celui-la se traduit, et c'est voulu. Ce qui ne se traduit jamais, c'est
    // le fichier du STEUERBERATER — CSV du mois, DATEV, Lohnarten.)
    for (const f of ["src/modules/lohn/logic.js", "src/lib/lohnarten.js"]) {
      const src = readFileSync(f, "utf8");
      expect(src, `${f} ne traduit pas un fichier`).not.toMatch(/^import[^\n]*\btt\b/m);
    }
    // `logic.js` porte les CINQ portes de fichier du mois (csvMonat, csvDatev,
    // csvVerlauf, datevZeilen, les Bezeichnungen) : pas un seul tt().
    expect(readFileSync("src/modules/lohn/logic.js", "utf8")).not.toContain("tt(");
  });
});

// ============================================================
//  A14 · LE POIDS — 69 Mitarbeiter, douze mois
// ============================================================
describe("R01 · A14 — le poids : 69 hommes, douze mois", () => {
  it("⑫ le mois de 69 hommes se calcule et s'exporte ; la mesure est un CHIFFRE, pas une impression", () => {
    const mitarbeiter = Array.from({ length: 69 }, (_, i) => ({
      id: `ma-${i}`, name: `Mitarbeiter ${String(i).padStart(2, "0")}`,
      personalnr: `P-${4000 + i}`, steuerklasse: (i % 6) + 1, vertrag: "vollzeit_168",
    }));
    const loehne = Object.fromEntries(mitarbeiter.map((m, i) => [m.id, { std: 15 + (i % 7) }]));
    const sd = normSd({ mitarbeiter, loehne });

    // Douze mois, vingt jours ouvres chacun : 16 560 Schichten.
    const einsaetze = [];
    for (let m = 0; m < 12; m++) {
      for (let t = 1; t <= 20; t++) {
        for (const ma of mitarbeiter) {
          einsaetze.push({ id: `${m}-${t}-${ma.id}`, date: new Date(2026, m, t), name: ma.name,
            funktion: "100 SI", von: "08:00", bis: "16:30", net: 480,
            uhrzeit: "08:00-16:30", status: "", wirk: statusWirkung("") });
        }
      }
    }
    expect(einsaetze).toHaveLength(69 * 20 * 12);

    const t0 = Date.now();
    const res = monat(einsaetze, sd);
    const zeilen = datevZeilen(res, sd);
    const fichier = csvDatev(res, sd, null);
    const ms = Date.now() - t0;

    expect(res.rows).toHaveLength(69);
    expect(res.summe.count).toBe(69 * 20);            // aout SEUL, pas les douze
    // Une ligne 1000 par homme, plus les majorations que porte le calendrier
    // du mois : le nombre exact suit les dimanches reels, la REGLE est
    // « une Lohnart 1000 par homme, et pas un homme de plus ».
    expect(zeilen.filter((z) => z.lohnart === 1000)).toHaveLength(69);
    expect(new Set(zeilen.map((z) => z.name)).size).toBe(69);
    expect(fichier.split(/\r?\n/).filter(Boolean)).toHaveLength(zeilen.length + 1);
    // Le fichier reste petit : quelques dizaines de kilo-octets, pas un mega.
    expect(fichier.length).toBeLessThan(200_000);
    // La mesure du temps est un GARDE-FOU large, pas une promesse de vitesse :
    // elle rougit si un jour le calcul devient quadratique.
    expect(ms, `le mois de 69 hommes a pris ${ms} ms`).toBeLessThan(5000);
  });
});

// ============================================================
//  A15 · SES CLAUSES DU WORTLAUT, UNE PAR UNE
// ============================================================
describe("R01 · A15 — les clauses du Wortlaut, jouees une par une", () => {
  it("⑬ (35) AUCUNE FONCTION SANS CODE, NULLE PART", () => {
    // « une cle sans code est effacee — elle ne designerait rien au moment de
    // payer » (lib/lohn.js, normFnSchluessel).
    const sd = normSd({ mitarbeiter: [{ id: "ma-1", name: NAME }],
      loehne: { "ma-1": { std: 20, "Sans Code Du Tout": 99, "100 SI": 30 } } });
    expect(Object.keys(sd.loehne["ma-1"])).not.toContain("Sans Code Du Tout");
    expect(normFunktion("Sans Code Du Tout")).toBe("");
    expect(funktionsCode("100 SI")).toBe("100");
  });

  it("⑭ (37) + (122) LE FUNKTIONSZUSATZ DEPEND DE L'HOMME, PAS DE LA FONCTION SEULE", () => {
    // « le funktions zusatz doit se poser sur l homme » — le bareme global ne
    // gagne jamais contre le supplement individuel.
    const sd = normSd({
      mitarbeiter: [{ id: "a", name: "Lili" }, { id: "b", name: "Otto" }],
      loehne: { a: { std: 15, zusaetze: { 325: 3.5 } }, b: { std: 15 } },
      funktionsZusaetze: { 325: 1 },
    });
    expect(rateFor(sd, "a", "325 BUP")).toBe(18.5);      // 15 + 3,50 (le SIEN)
    expect(rateFor(sd, "b", "325 BUP")).toBe(16);        // 15 + 1,00 (le bareme)
    expect(zusatfr(sd, "a")).toBe(3.5);
    // Un taux EXPLICITE ecrase Grundlohn + Zusatz sans les lire.
    const expl = normSd({ ...sd, loehne: { ...sd.loehne, a: { std: 15, 375: 99, zusaetze: { 325: 3.5 } } } });
    expect(rateFor(expl, "a", "375 HIB")).toBe(99);
    function zusatfr(s, id) { return zusatzFuer("325 BUP", s.loehne[id], s); }
  });

  it("⑮ (102) LOHNSTEUERKLASSEN 1–6 : elles VOYAGENT au fichier, elles n'ENTRENT dans aucun Brutto", () => {
    const e = nachtSonntag();
    const bruttos = new Set();
    for (let k = 1; k <= 6; k++) {
      const sd = normSd({ mitarbeiter: [{ id: "ma-1", name: NAME, personalnr: "P-1", steuerklasse: k }],
        loehne: { "ma-1": { std: 20 } } });
      const res = monat([e], sd);
      bruttos.add(res.rows[0].brutto);
      expect(datevZeilen(res, sd)[0].steuerklasse, `classe ${k} au fichier`).toBe(k);
      expect(csvMonat(res, sd, null).split(/\r?\n/)[1].split(";")[1]).toBe(String(k));
    }
    expect(bruttos.size, "la classe d'imposition ne change aucun Brutto").toBe(1);
  });

  it("⑯ (143) + (157) LE BÜRO EST UNE PAIE COMPLETE, ET ELLE NE SE MELANGE PAS", () => {
    // Wortlaut (143) ② verbatim : « Un Mitarbeiter peut faire les DEUX. Dans
    // ce cas il a deux Nachweise INDEPENDANTS l'un de l'autre — un Büro, un
    // Baustelle. Pas un document fusionne, pas un total commun. »
    //
    // CE QUE LA VAGUE DU 03.09 DEMANDAIT DE TRANCHER : `KATEGORIE_LOHNART`
    // (logic.js) n'a pas d'entree `buero`, alors que `funktionen.js:66`
    // marque bien la categorie `buero` (bezahlt: true). Mesure ci-dessous —
    // ET LA REGLE QUI EN SORT : c'est VOULU. Le jour de bureau, s'il entrait
    // par la porte du Lohn, monterait le Brutto du document Baustelle sans
    // qu'aucune ligne DATEV ne le porte ; lui donner une Lohnart ici le ferait
    // sortir DEUX fois, une par export. La porte du Büro est `buero.js`
    // (Lohnart 1010/1011), et elle seule.
    const sd = baseSd();
    const BUERO_TAG = [{ id: "b-1", maId: "ma-1", datum: "2026-08-03",
      von: "08:00", bis: "16:00", stunden: 8, geprueft: true }];

    // (a) le catalogue paie bien la journee de bureau…
    const kats = kategorienAusDaten({ monat: MONAT, ma: sd.mitarbeiter[0], buero: BUERO_TAG });
    const kl = kategorienLohn(sd, sd.mitarbeiter[0], kats);
    expect(kl.je.buero.bezahlt).toBe(true);
    expect(kl.betrag).toBe(160);

    // (b) … et `KATEGORIE_LOHNART` ne lui donne PAS de numero : la regle.
    expect(KATEGORIE_LOHNART).not.toHaveProperty("buero");
    expect(Object.keys(KATEGORIE_LOHNART)).toEqual(["up", "krank", "urlaub", "feiertag"]);

    // (c) la porte du Büro, elle, paie et numerote — 1010, separement.
    const bz = bueroDatevZeilen({ "ma-1": { stunden: 8, betrag: 160, fix: false } }, sd, MONAT);
    expect(bz.length).toBeGreaterThan(0);
    expect(bz[0].lohnart).toBe(1010);
    expect(bz[0].betrag).toBe(160);
    // DEUX documents, deux totaux : le chantier ne porte pas les 160,00 EUR.
    const chantier = monat([nachtSonntag()], sd);
    expect(chantier.rows[0].katBetrag).toBe(0);
    expect(datevZeilen(chantier, sd).some((z) => z.lohnart === 1010)).toBe(false);
  });

  it("⑰ (159) LOHNART DATEV DES ZUSCHLÄGE — FIXES, SAISISSABLES, RANG PAR DEFAUT", () => {
    // ② « par defaut, le numero suit le RANG de la regle » : 8100, 8101, …
    const parRang = mitFestenLohnarten(ZUSCHLAG_DEF.regeln);
    expect(parRang.map((r) => r.lohnart))
      .toEqual(parRang.map((_, i) => ZUSCHLAG_LOHNART_BASIS + i));
    expect(lohnartFuerRegel({}, 0)).toBe(8100);
    // ③ « le numero est SAISISSABLE » : un numero ecrit a la main gagne.
    expect(lohnartFuerRegel({ lohnart: 8207 }, 0)).toBe(8207);
    const sd = normSd({ mitarbeiter: [], loehne: {},
      zuschlaege: { regeln: ZUSCHLAG_DEF.regeln.map((r, i) => (i === 1 ? { ...r, lohnart: 8207 } : r)) } });
    expect(lohnartFuerZuschlagName(sd, sd.zuschlaege.regeln[1].name)).toBe(8207);
    // Aucune collision : deux regles ne partagent jamais un numero.
    expect(lohnartKollisionen(sd.zuschlaege.regeln)).toEqual([]);
  });

  it("⑱ (113) + Q49 LES DEUX LOHNARTEN DE RETENUE VIVENT A UN SEUL ENDROIT", () => {
    expect([...ABZUG_LOHNARTEN]).toEqual([2000, 2001]);
    expect(Object.isFrozen(ABZUG_LOHNARTEN)).toBe(true);
    const sd = baseSd();
    const res = monat([nachtSonntag()], sd, { rundung: "euro" }, new Map([[namensSchluessel(NAME), 6.98]]));
    const nums = datevZeilen(res, sd).map((z) => z.lohnart);
    expect(nums).toContain(2000);
    expect(nums).toContain(2001);
    // Elles DESCENDENT l'Auszahlung : la somme du fichier est l'euro verse.
    expect(rund2(datevZeilen(res, sd).reduce((s, z) => s + z.betrag, 0)))
      .toBe(rund2(res.rows[0].auszahlung));
  });
});

// ============================================================
//  TRANSVERSAL · FRONTIERES NOMMEES — prouvees du cote de CE dossier
// ============================================================
describe("R01 · TRANSVERSAL/frontieres — ma porte LIT juste", () => {
  it("⑲ R3 (la naissance des Abzuege) : la porte d'ici LIT la carte, elle ne la fabrique pas", () => {
    const sd = baseSd();
    // La carte vient de R3 (abzuegeJeMitarbeiter). D'ici, on prouve seulement
    // que `mitAbzuegen` la lit sous la CLE de nom (namensSchluessel), qu'un
    // nom absent vaut 0,00 EUR et qu'aucune valeur n'est inventee.
    const res = monat([nachtSonntag()], sd, {}, new Map([[namensSchluessel("  MAX   MUSTERMANN "), 6.98]]));
    expect(res.rows[0].abzuege, "la cle de nom est l'autorite unique (n°321)").toBe(6.98);
    const sansCarte = monat([nachtSonntag()], sd, {}, new Map());
    expect(sansCarte.rows[0].abzuege).toBe(0);
    expect(sansCarte.rows[0].auszahlung).toBe(sansCarte.rows[0].bruttoGerundet);
  });

  it("⑳ R10 (ce que la Durchfuehrung transmet) : le statut de la Schicht decide, ma porte OBEIT", () => {
    const sd = baseSd();
    // Les cinq effets de `statusWirkung` — ecrits en R10, lus ici.
    const cas = [
      ["", 160],                                // travaillee
      ["Ausfallschicht bezahlt", 160],          // payee, sans majoration
      ["Ausfallschicht unbezahlt", null],       // pas de ligne du tout
      ["Storniert", null],
      ["Ausfallschicht", null],                 // decision ouverte
    ];
    for (const [status, brutto] of cas) {
      // Un LUNDI de jour : aucune majoration ne brouille la lecture du statut.
      const e = nachtSonntag({ status, date: new Date(2026, 7, 3),
        von: "08:00", bis: "16:30", uhrzeit: "08:00-16:30" });
      const res = berechneLohnMonat({ einsaetze: [e], sd, konfig: {}, monat: MONAT });
      if (brutto == null) expect(res.rows, `statut « ${status} »`).toEqual([]);
      else expect(res.rows[0].brutto, `statut « ${status} »`).toBe(brutto);
    }
  });

  it("㉑ R5 (la cloture comme droit) : ma porte RESPECTE le vermerk du mois clos, elle ne cloture pas", async () => {
    const sd = baseSd();
    const res = monat([nachtSonntag()], sd);
    // `csvMonat` recoit l'abschluss DU MOIS (pas la carte des mois) —
    // `abschlussVermerk(abschluss, res)`, modules/abschluss/logic.js:345.
    const abschluss = { status: "geschlossen", von: "le propriétaire",
      ts: "2026-09-01T08:00:00.000Z",
      schnappschuss: { lohn: { brutto: 111.11, auszahlung: 111.11 } } };
    const csv = csvMonat(res, sd, abschluss);
    const dv = csvDatev(res, sd, abschluss);
    // Chaque LIGNE porte l'etat du mois auquel elle appartient (n°231) : un
    // fragment de fichier reste lisible seul.
    expect(csv).toContain("geschlossen");
    expect(dv).toContain("geschlossen");
    expect(dv).toContain("111,11");
    // L'ECART est dit, dans les deux fichiers : 220,00 aujourd'hui contre
    // 111,11 a la photo — un mois qui a bouge apres sa cloture le DIT.
    expect(csv).toContain("+108,89");
    expect(dv).toContain("+108,89");
    // Et sans cloture, aucune de ces colonnes ne ment : elles restent VIDES.
    const nu = csvMonat(res, sd, null);
    expect(nu).not.toContain("geschlossen");
    expect(nu.split(/\r?\n/)[1].endsWith(";;;;;")).toBe(true);
    // Ma porte ne CLOTURE pas : elle n'a aucune ecriture d'abschluss (R05).
    const { readFileSync } = await import("node:fs");
    expect(readFileSync("src/modules/lohn/logic.js", "utf8"))
      .not.toMatch(/abschlussRepository|abschlussSetzen|schliessen\(/);
  });
});
