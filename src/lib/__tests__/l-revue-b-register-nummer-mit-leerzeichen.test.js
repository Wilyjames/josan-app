// ============================================================
//  l-revue-b (11.11.2026) — LE NUMÉRO DU REGISTRE ÉTAIT COMPARÉ BRUT, LA
//  SAISIE MANUELLE NETTOYÉE : LA MÊME FACTURE COMPTAIT DEUX FOIS.
//
//  LA RÈGLE, et elle a un seul corps depuis le n°280 : « une saisie manuelle
//  qui porte le numéro d'une facture VIVANTE du Rechnungsausgang ne compte pas
//  une seconde fois » (`geld.js#registerNummern`, lu par `buildGeld`, par
//  l'export DATEV et par la recherche globale — « une règle, une maison »).
//
//  LE DÉFAUT. `registerNummern` rangeait le numéro **brut** du registre
//  (`s.add(r.nr)`), alors que les TROIS consommateurs comparent une valeur
//  NETTOYÉE :
//    · `geld.js#buildGeld` l.369   : `clean(String(r.nr||r.anr||""))` ;
//    · `export/datev.js` l.320     : `[r.nr, r.anr].map(clean)` ;
//    · `globalSuche.js` l.258      : `clean(String(r.nr||r.anr||""))`.
//  Le registre vient d'un IMPORT : une cellule « 26001 » entourée d'espaces,
//  ou portant une espace insécable, est la chose la plus ordinaire du monde.
//  La garde ne reconnaissait alors plus la facture, et les 500,00 € saisis à la
//  main s'ajoutaient aux 500,00 € encaissés du registre. C'est la famille du
//  défaut S063-4, déjà payée une fois sur ce même garde-fou : « le CA remis au
//  Steuerberater était double sur cette ligne ».
//
//  ROUGE AVANT : ① et ② (l'Erlös double, et l'export DATEV sort la ligne deux
//  fois). ③ est le témoin de l'autre moitié : sans espace, la garde tenait
//  déjà — ce correctif n'élargit rien, il aligne les deux côtés.
//
//  DONNÉES INVENTÉES (« Mannheim Hbf », « Anna Muster »).
// ============================================================
import { describe, it, expect } from "vitest";
import { emptyBlock } from "../woche.js";
import { mitStandardStammdaten } from "../stammdaten.js";
import { buildGeld, registerNummern } from "../geld.js";
import { manuelleRechnungenZuBuchungen } from "../export/datev.js";

const TAG = "21.09-27.09.26";
const MONTAG = new Date(2026, 8, 21);
const NR = "26001";
const BAUSTELLE = "Mannheim Hbf";

function daten() {
  const b = emptyBlock();
  b.pers = [{ perDay: Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
  [0, 1].forEach((d) => {
    b.titles[d] = BAUSTELLE;
    b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "InfraGo", anr: "A-1" };
    b.pers[0].perDay[d] = { funktion: "100 SI", gemeldet: "Anna Muster", abgerechnet: "", auto: "" };
  });
  return {
    stammdaten: mitStandardStammdaten({ ma: [{ id: "ma-1", name: "Anna Muster", funktion: "100 SI" }] }),
    weeks: [{ tag: TAG, monday: MONTAG.toISOString(), blocks: [b] }],
  };
}

/** La ligne du registre, dont le numéro arrive tel que l'import l'a lu. */
const regZeile = (nr) => ({
  nr, anr: "A-1", baustelle: BAUSTELLE, netto: 500, brutto: 595, eingNetto: 500, offen: 0, status: "bez.",
  von: "2026-09-21", bis: "2026-09-27",
});
/** La MÊME facture, saisie à la main sur la carte du chantier. */
const manuelle = { id: "m-1", nr: NR, anr: "A-1", baustelle: BAUSTELLE, betrag: 500, bezahlt: true,
  datum: "2026-09-22", von: "2026-09-21", bis: "2026-09-27" };

const erloesVon = (regNr) => buildGeld(daten(), { rechnungen: [manuelle] },
  { rechnreg: { rows: [regZeile(regNr)] }, nurErloes: true }).erloes;

describe("registerNummern · le numéro du registre et la saisie manuelle se comparent de la même façon", () => {
  // ----------------------------------------------------------
  //  ① L'ERLÖS. Une seule facture de 500 € : l'Erlös du chantier vaut 500 €,
  //  que le registre porte « 26001 » ou «  26001  ».
  // ----------------------------------------------------------
  it("① une facture entourée d'espaces au registre ne double pas l'Erlös", () => {
    const propre = erloesVon(NR);
    const gesamt = (e) => Object.values(e || {}).reduce((s, x) => s + (Number(x) || 0), 0);
    expect(gesamt(propre), "témoin : une facture, 500 €").toBeCloseTo(500, 2);
    for (const roh of ["  " + NR + "  ", NR + "\t", " " + NR]) {
      expect(gesamt(erloesVon(roh)), `← rouge avant : 1000 € pour 500 € encaissés (registre « ${roh} »)`)
        .toBeCloseTo(500, 2);
    }
  });

  // ----------------------------------------------------------
  //  ② L'EXPORT DATEV — la même garde, le même ensemble. Ce qui part chez le
  //  Steuerberater ne porte pas la facture deux fois.
  // ----------------------------------------------------------
  it("② l'export DATEV ne sort pas la même facture deux fois", () => {
    for (const roh of [NR, "  " + NR + "  ", " " + NR]) {
      const lebendig = registerNummern([regZeile(roh)]);
      expect(manuelleRechnungenZuBuchungen([manuelle], lebendig),
        `← rouge avant : la ligne manuelle sortait en plus (registre « ${roh} »)`).toEqual([]);
    }
  });

  // ----------------------------------------------------------
  //  ③ TÉMOIN — rien n'est élargi. Un AUTRE numéro reste un autre numéro, et
  //  une ligne `storniert` ne bloque toujours rien (pas d'argent, pas de
  //  doublon possible).
  // ----------------------------------------------------------
  it("③ un autre numéro reste un autre numéro, et un storno ne bloque rien", () => {
    expect(registerNummern([regZeile(" 26002 ")]).has(NR)).toBe(false);
    expect(registerNummern([{ ...regZeile(" " + NR + " "), status: "storniert" }]).has(NR)).toBe(false);
    // Une ligne sans numéro n'entre pas dans l'ensemble : « inconnu » n'est
    // pas un numéro, et la garde de chaque consommateur teste `nr &&` d'abord.
    const s = registerNummern([{ status: "bez." }, { nr: "   ", status: "bez." }, regZeile(NR)]);
    expect([...s]).toEqual([NR]);
  });
  // ----------------------------------------------------------
  //  ④ LE MÊME DÉCALAGE, AU SECOND ENDROIT : `basisVon`.
  //
  //  Le fichier promet, en toutes lettres : « Rechnungs-Nr am Kasten =
  //  maßgebliche, explizite Zuordnung → greift IMMER ». Elle est cherchée dans
  //  l'index par `vIx().nr.get(r.nr)` — le numéro BRUT du registre — alors que
  //  l'index est bâti sur `rnOf(e)`, qui rend `clean(b.rechnr)`
  //  (`einsatzIndex` l.665). Avec une espace au registre, l'affectation
  //  EXPLICITE ne s'appliquait donc pas du tout : la facture tombait sur les
  //  suppositions (A-Nummer, lien manuel, nom), et quand aucune ne mord, elle
  //  finissait « non rattachée », Erlös 0,00 €.
  // ----------------------------------------------------------
  it("④ le numéro posé sur le Kasten s'applique, espaces ou pas", () => {
    // Seul le numéro du Kasten peut rapprocher : l'A-Nummer et le nom du
    // chantier au registre ne désignent rien d'existant.
    const mitNrAmKasten = () => {
      const d = daten();
      d.weeks[0].blocks[0].rechnr = NR;
      return d;
    };
    const fremd = (nr) => ({ ...regZeile(nr), anr: "A-999", baustelle: "Kein solcher Ort" });
    const lauf = (nr) => buildGeld(mitNrAmKasten(), { rechnungen: [] },
      { rechnreg: { rows: [fremd(nr)] }, nurErloes: true });
    const gesamt = (e) => Object.values(e || {}).reduce((s, x) => s + (Number(x) || 0), 0);

    const propre = lauf(NR);
    expect(gesamt(propre.erloes), "témoin : le numéro au Kasten rapproche").toBeCloseTo(500, 2);
    expect(propre.unmatched.map((u) => u.nr)).not.toContain(NR);

    for (const roh of ["  " + NR + "  ", "\u00a0" + NR]) {
      const r = lauf(roh);
      expect(gesamt(r.erloes), `← rouge avant : Erlös 0,00 € (registre « ${roh} »)`).toBeCloseTo(500, 2);
      expect(r.unmatched.length, "et la facture n'est pas « non rattachée »").toBe(0);
    }
  });
  // ----------------------------------------------------------
  //  ⑤ LE MÊME DÉCALAGE, AU TROISIÈME ENDROIT : le nom du chantier d'une
  //  SAISIE MANUELLE.
  //
  //  La maison a écrit la règle elle-même (n°278, juste au-dessus de
  //  `manuelleRechnungenFuer`) : « Le nom du chantier est comparé NORMALISÉ
  //  (`nrmBst`) — le Postfach et la carte n'écrivent pas toujours la casse de
  //  la même façon. » La boucle du REGISTRE l'applique (`bstN`) ; la boucle
  //  MANUELLE, non : elle cherche `vIx().bst.get(r.baustelle)`, le titre
  //  EXACT. Une saisie « mannheim hbf » pour un Kasten « Mannheim Hbf »
  //  tombait donc « non rattachée », avec le motif `baustelle_ohne_schichten`
  //  — « le chantier existe mais aucun de ses jours n'est dans la période » —
  //  alors que la période était la bonne et que le chantier était là, à la
  //  casse près. Le motif envoyait donc corriger les DATES.
  // ----------------------------------------------------------
  it("⑤ une saisie manuelle retrouve son chantier à la casse près", () => {
    const gesamt = (e) => Object.values(e || {}).reduce((s, x) => s + (Number(x) || 0), 0);
    // Ni numéro ni A-Nummer : seul le NOM peut rapprocher.
    const nurName = (name) => ({ id: "m-2", nr: "", anr: "", baustelle: name, betrag: 500, bezahlt: true,
      datum: "2026-09-22", von: "2026-09-21", bis: "2026-09-27" });
    const lauf = (name) => buildGeld(daten(), { rechnungen: [nurName(name)] }, { rechnreg: { rows: [] }, nurErloes: true });

    const propre = lauf(BAUSTELLE);
    expect(gesamt(propre.erloes), "témoin : le nom exact rapproche").toBeCloseTo(500, 2);

    for (const name of [BAUSTELLE.toLowerCase(), "  " + BAUSTELLE + " ", "MANNHEIM  HBF"]) {
      const r = lauf(name);
      expect(gesamt(r.erloes), `← rouge avant : Erlös 0,00 € (saisie « ${name} »)`).toBeCloseTo(500, 2);
      expect(r.unmatched.length, "et elle n'est pas « non rattachée »").toBe(0);
    }
    // Et un nom qui ne désigne VRAIMENT rien reste non rattaché, nommé — avec
    // le motif que le code donne : le nom est écrit, mais il ne porte aucune
    // Schicht (`kein_ziel` est réservé à une saisie SANS nom du tout).
    const rien = lauf("Kein solcher Ort");
    expect(gesamt(rien.erloes)).toBeCloseTo(0, 2);
    expect(rien.unmatched[0].grund).toBe("baustelle_ohne_schichten");
    const ohneNamen = buildGeld(daten(), { rechnungen: [{ ...nurName(""), baustelle: "" }] },
      { rechnreg: { rows: [] }, nurErloes: true });
    expect(ohneNamen.unmatched[0].grund).toBe("kein_ziel");
  });
});
