// ============================================================
//  19.08 · DÉFAUT n°278 — LA QUATRIÈME PORTE N'ÉCRIVAIT RIEN.
//
//  Wortlaut 155 (19.08), verbatim : « Poser un numéro au Kasten, le rattacher
//  au Baustellen-Postfach ou le rapprocher au module LN doivent être LE MÊME
//  acte, avec la même trace — pas trois gestes qui s'ignorent. L'affectation
//  humaine (tracée : qui, quand, pourquoi) prime sur la déduction automatique
//  de l'import ; l'import PROPOSE, il ne tranche pas. Tout écart entre les
//  sources doit être VISIBLE, jamais résolu en silence. »
//
//  Et, ajouté par Proprietaire le 19.08 à 14:35 (commit 3e02298d) : « nn c est
//  normal il ya pas encore de baustelle fait..ca sera fait quand l app entrera
//  en reel production » — donc la preuve se joue sur des objets `P-*`.
//
//  CE QUE LA CAMPAGNE N'AVAIT JAMAIS JOUÉ. La carte de chantier de
//  « Kosten & Erlöse » porte DEUX voies, pas une : « 1 · Automatisch —
//  Rechnungs-Nr. (Kasten) », jouée au n°273, et « 2 · Manuell — Betrag für
//  Einsatzzeitraum eintragen », jamais touchée. Cette seconde voie écrit dans
//  `fin.rechnungen`, un canal que NI le Baustellen-Postfach NI le module LN ne
//  lisent, et son journal était accroché à `propagateNr`.
//
//  MESURE EN PRODUCTION, 19.08 ~14:47, sur `P-TEST17-STORNO` (chantier `P-*`,
//  Kasten `17.08-23.08.26|2`), chunk `index-DgUm5uUn.js` :
//    · AVANT : `0 MIT ERLÖS · 2 NOCH OHNE ERLÖS · 0,00 € ERLÖS DER PERIODE`,
//      la carte à `VERLUST -88,00 €`, les deux champs Kasten vides (lus à
//      `input.value`), Postfach `OHNE RE: 2` + « Noch keine Rechnung
//      zugeordnet », LN `6 OHNE RE` / `0/6 KOMPLETT`, Verlauf `500 entrées ·
//      32 aujourd'hui · 126 archivées` ;
//    · APRÈS 500,00 € saisis à la main : la carte passe à `⬇ 500,00 €` /
//      `GEWINN 412,00 €`, `1 MIT ERLÖS`, `500,00 € ERLÖS DER PERIODE` ;
//    · et les trois autres surfaces : le Postfach coche son `RE ✓` **et**
//      écrit sur la MÊME page « Noch keine Rechnung zugeordnet » ; le LN reste
//      à `ZUGEORDNET (0)` et range le chantier dans `OHNE RECHNUNG IM
//      REGISTER (5)` ; le Verlauf ne bouge pas d'une ligne — `500 · 32 · 126`,
//      identique au caractère près.
//
//  LE DIFFÉRENTIEL QUI DÉSIGNE LA CAUSE. Même porte, même chantier, même
//  minute : une seconde saisie (`P-N278-B`, 1,00 €) dont on n'a changé QUE la
//  période — de `20.08–20.08` (celle que la carte pré-remplit elle-même) à
//  `17.08–23.08` — a posé le numéro sur le Kasten ET écrit sa ligne de
//  journal (`33 aujourd'hui`, « rechnung manuell zugeordnet · 14:52 ·
//  ma-4@example.invalid · Geschäftsführung · 17.08-23.08.26|2 »).
//
//  DEUX RACINES, UNE SEULE FAMILLE DE LEÇON :
//    (iii) le journal pendait à un EFFET DE BORD réussi (`propagateNr`), au
//          lieu de pendre à l'ACTE. Sans numéro — que le formulaire autorise,
//          il n'exige que le montant — il n'était même pas appelé ;
//    et la raison pour laquelle cet effet de bord échouait : `propagateNr`
//          comparait `revDate("2026-08-20")` (minuit UTC) à une Schicht née à
//          minuit LOCALE. C'est le piège nommé le 11.08 dans
//          `lib/dates.js#tagStart`, réparé ce jour-là dans `lib/geld.js` et
//          nulle part ailleurs : une règle, trois écritures, deux protégées.
//
//  (ii) enfin, pour le Postfach : `fin.rechnungen` était une valeur que
//  personne ne relisait — d'où l'autorité unique `manuelleRechnungenFuer`.
//
//  Les valeurs attendues viennent du Wortlaut et de la MESURE en production
//  (500,00 € · 1,00 € · le jour 20.08.2026), jamais du code corrigé.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../lib/storage.js";
import { buildGeld, manuelleRechnungenFuer, kaestenFuerZeitraum } from "../lib/geld.js";
import { emptyBlock } from "../lib/woche.js";
import { mitStandardStammdaten } from "../lib/stammdaten.js";
import { herkunftFuerRechnung } from "../lib/herkunft.js";
import { dayDate, revDate, tagStart, tagEnde } from "../lib/dates.js";
import { rechnungRepository } from "../modules/ln/rechnungRepository.js";

// ⑫ : le jour d'Einsatz et sa période se lisent en jour de l'appareil (lib/dates.js n°252), l'appareil réel est à Berlin. Le fuseau est épinglé AU CHARGEMENT, comme les autres bancs datés (M13, 04.12 : rouge en UTC, vert à Berlin).
process.env.TZ = "Europe/Berlin";

const TAG = "17.08-23.08.26";
const BAUSTELLE = "P-TEST17-STORNO";
const KASTEN = `${TAG}|0`;
const AKTEUR = "ma-4@example.invalid";
const TAG_ISO = "2026-08-20";          // le jeudi d'Einsatz — ce que la carte pré-remplit

/** Le chantier mesuré : un seul jour d'Einsatz, le jeudi 20.08.26. */
function daten() {
  const b = emptyBlock();
  b.titles[3] = BAUSTELLE;
  b.days[3] = { ...b.days[3], uhrzeit: "07:00-15:00", kunde: "DB Infra Go" };
  b.pers = [{ perDay: Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
  b.pers[0].perDay[3] = { funktion: "100 SI", gemeldet: "Anna Weber", abgerechnet: "", auto: "" };
  return {
    stammdaten: mitStandardStammdaten({ ma: [{ id: "ma-1", name: "Anna Weber", funktion: "100 SI" }] }),
    weeks: [{ tag: TAG, monday: new Date(2026, 7, 17).toISOString(), blocks: [b] }],
  };
}

/** La facture saisie À LA MAIN, telle que `BstManuell` l'écrit. */
const manuelleZeile = (over = {}) => ({
  id: "man-1", nr: "P-N278-MAN", anr: "", baustelle: BAUSTELLE,
  betrag: 500, datum: "2026-08-19", von: TAG_ISO, bis: TAG_ISO, bezahlt: true, ...over });

const erloesGesamt = (fin) => {
  const G = buildGeld(daten(), fin, { rechnreg: { stand: "19.08.26", rows: [] } });
  return Math.round(Object.values(G.erloes).reduce((s, v) => s + v, 0) * 100) / 100;
};

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

// ============================================================
//  UNIT — l'autorité unique : quelles factures MANUELLES portent ce chantier
//  (`lib/geld.js#manuelleRechnungenFuer`, surface exportée).
// ============================================================
describe("n°278 · UNIT — une seule réponse pour les trois écrans", () => {
  const fin = { rechnungen: [
    manuelleZeile(),
    manuelleZeile({ id: "man-2", nr: "P-N278-C", baustelle: "P-TEST48-ZUSCHLAG", betrag: 12 }),
    manuelleZeile({ id: "man-3", nr: "P-N278-D", baustelle: "", anr: "A613758", betrag: 7 }),
  ] };

  it("① la facture du chantier est trouvée par son NOM", () => {
    const t = manuelleRechnungenFuer(fin, { title: BAUSTELLE, anrs: [] });
    expect(t.map((r) => r.nr)).toEqual(["P-N278-MAN"]);
    expect(t[0].betrag, "le montant saisi à la main, celui qu'aucun registre ne porte").toBe(500);
  });

  it("② un AUTRE chantier ne récupère pas la facture du voisin", () => {
    expect(manuelleRechnungenFuer(fin, { title: "P-TEST48-ZUSCHLAG", anrs: [] }).map((r) => r.nr))
      .toEqual(["P-N278-C"]);
  });

  it("③ l'A-Nummer du Kasten rattache aussi (Wortlaut §139)", () => {
    expect(manuelleRechnungenFuer(fin, { title: "T99-INCONNU", anrs: ["A613758"] }).map((r) => r.nr))
      .toEqual(["P-N278-D"]);
  });

  it("④ la casse et les espaces du nom ne cassent pas le rattachement", () => {
    expect(manuelleRechnungenFuer(fin, { title: "  p-test17-storno ", anrs: [] }).map((r) => r.nr))
      .toEqual(["P-N278-MAN"]);
  });

  it("⑤ aucune facture manuelle → une liste vide, jamais une invention", () => {
    expect(manuelleRechnungenFuer(null, { title: BAUSTELLE, anrs: [] })).toEqual([]);
    expect(manuelleRechnungenFuer({ rechnungen: [] }, { title: BAUSTELLE, anrs: [] })).toEqual([]);
    expect(manuelleRechnungenFuer(fin, {})).toEqual([]);
  });

  it("⑥ une saisie SANS numéro reste rattachée — le montant existe quand même", () => {
    const sansNr = { rechnungen: [manuelleZeile({ nr: "" })] };
    const t = manuelleRechnungenFuer(sansNr, { title: BAUSTELLE, anrs: [] });
    expect(t.length, "le formulaire n'exige que le montant : cette ligne EXISTE").toBe(1);
    expect(t[0].betrag).toBe(500);
  });
});

// ============================================================
//  KETTE — les vrais voisins, dans les DEUX directions.
//    amont → module : la voie manuelle écrit `fin.rechnungen`, et `lib/geld.js`
//                     en fait de l'argent sur le chantier ;
//    module → aval  : cet argent et sa trace doivent arriver jusqu'à l'écran
//                     du Baustellen-Postfach (`lib/herkunft.js`) et au sidecar
//                     partagé (`modules/ln/rechnungRepository`).
// ============================================================
describe("n°278 · KETTE — l'argent ET la trace franchissent la frontière", () => {
  it("⑦ amont → module : 500,00 € saisis à la main entrent sur le chantier", () => {
    expect(erloesGesamt({ rechnungen: [] }), "sans saisie, rien").toBe(0);
    expect(erloesGesamt({ rechnungen: [manuelleZeile()] }),
      "mesuré à l'écran le 19.08 : la carte passe de VERLUST -88,00 € à GEWINN 412,00 €").toBe(500);
  });

  it("⑧ module → aval : le Postfach reçoit EXACTEMENT cette facture", () => {
    // Avant le n°278 le Postfach ne lisait que `rechnreg.rows` : il cochait son
    // RE et écrivait « Noch keine Rechnung zugeordnet » sur la même page.
    const fin = { rechnungen: [manuelleZeile()] };
    const fuerPostfach = manuelleRechnungenFuer(fin, { title: BAUSTELLE, anrs: [] });
    expect(fuerPostfach.length, "l'écran a de quoi nommer la recette qu'il affiche").toBe(1);
    // SINGLE_SOURCE : l'euro de la carte et l'euro du Postfach sont le même.
    expect(fuerPostfach[0].betrag).toBe(erloesGesamt(fin));
  });

  it("⑨ module → aval : la trace porte le montant SAISI, pas un `null`", async () => {
    // Le montant d'une facture manuelle n'est dans aucun registre : sans
    // argument explicite, `auditZuordnung` journalisait l'attribution et
    // perdait les euros.
    await rechnungRepository.bestaetigen({ key: KASTEN, nr: "P-N278-MAN", betrag: 500,
      akteur: AKTEUR, baustelle: BAUSTELLE, manuell: true, zrVon: TAG_ISO, zrBis: TAG_ISO });
    const rec = (await rechnungRepository.list())[KASTEN];
    expect(rec, "l'acte manuel a écrit le sidecar partagé").toBeTruthy();
    expect(rec.manuell, "une décision humaine, pas une déduction de l'import").toBe(true);
    expect(rec.nr).toBe("P-N278-MAN");
    expect(rec.betrag, "qui, quand — ET combien").toBe(500);
    expect(rec.zr_von).toBe(TAG_ISO);
    // …et c'est cette trace que l'écran du Postfach met en mots.
    expect(herkunftFuerRechnung(rec, "P-N278-MAN").text).toContain(AKTEUR);
  });

  it("⑩ retirer la recette est un acte : la trace du Kasten s'efface", async () => {
    await rechnungRepository.bestaetigen({ key: KASTEN, nr: "P-N278-MAN", betrag: 500,
      akteur: AKTEUR, baustelle: BAUSTELLE, manuell: true });
    await rechnungRepository.aufheben({ key: KASTEN, akteur: AKTEUR, baustelle: BAUSTELLE, grund: "Zuordnung war falsch" });
    expect((await rechnungRepository.list())[KASTEN],
      "sinon la trace se recolle à la facture suivante (leçon n°273)").toBeUndefined();
  });

  it("⑪ la trace d'une AUTRE facture n'est pas détruite par un retrait manuel", async () => {
    // Le sidecar est indexé par Kasten : effacer sans regarder le numéro
    // supprimerait l'audit d'une facture que personne n'a retirée.
    await rechnungRepository.bestaetigen({ key: KASTEN, nr: "RK-2026-3", betrag: 337.80,
      akteur: "Administrator", baustelle: BAUSTELLE, manuell: true });
    const rec = (await rechnungRepository.list())[KASTEN];
    expect(rec.nr, "la trace parle de RK-2026-3").toBe("RK-2026-3");
    const h = herkunftFuerRechnung(rec, "P-N278-MAN");
    expect(h.text, "elle ne signe pas la facture manuelle").toBe("");
    expect(h.fremd, "Wortlaut 155 : l'écart est VISIBLE, jamais résolu en silence").toBe("RK-2026-3");
  });

  it("⑫ la période PRÉ-REMPLIE contient son propre jour d'Einsatz", () => {
    // La borne du chantier telle que la carte la propose : von = bis = le jour.
    const schicht = dayDate(new Date(2026, 7, 17).toISOString(), 3); // jeudi 20.08, minuit LOCALE
    expect(schicht.getDate()).toBe(20);
    // L'ancienne écriture : minuit UTC, soit 02:00 locale — la Schicht tombait
    // AVANT sa propre borne de début. C'est ce silence qui privait la porte
    // manuelle de son journal.
    expect(schicht < revDate(TAG_ISO),
      "l'ancienne comparaison excluait la Schicht de sa propre période").toBe(true);
    // La règle de la maison des dates (11.08), désormais la seule.
    expect(schicht >= tagStart(TAG_ISO)).toBe(true);
    expect(schicht <= tagEnde(TAG_ISO)).toBe(true);
  });

  it("⑬ et `lib/geld.js` répond pareil sur cette même période d'un seul jour", () => {
    // Les deux écritures de la règle doivent donner LE MÊME verdict : c'est ce
    // qui manquait — `lib/geld.js` protégé le 11.08, `propagateNr` non.
    expect(erloesGesamt({ rechnungen: [manuelleZeile({ von: TAG_ISO, bis: TAG_ISO })] })).toBe(500);
    expect(erloesGesamt({ rechnungen: [manuelleZeile({ von: "2026-08-17", bis: "2026-08-23" })] }),
      "élargir la période ne change pas l'argent — seule la borne était en cause").toBe(500);
  });

  it("⑭ LE DÉFAUT MÊME : la période pré-remplie DÉSIGNE son Kasten", () => {
    // C'est la mesure du 19.08 rendue exécutable. Avec `von = bis = 20.08` —
    // ce que la carte propose elle-même — l'ancienne écriture ne trouvait
    // AUCUN Kasten : ni numéro transmis, ni ligne de journal, pendant que
    // 500,00 € entraient sur le chantier.
    const d = daten();
    const valid = buildGeld(d, {}, { rechnreg: { stand: "19.08.26", rows: [] } }).valid;
    const eng = kaestenFuerZeitraum(d, valid, { titel: BAUSTELLE, von: TAG_ISO, bis: TAG_ISO });
    expect(eng.length, "la journée d'Einsatz appartient à sa propre période").toBe(1);
    expect(eng[0].wtag).toBe(TAG);
    expect(eng[0].bi).toBe(0);
    expect(eng[0].title).toBe(BAUSTELLE);
    // Le différentiel joué à l'écran : élargie à la semaine, la MÊME saisie
    // trouvait déjà sa cible — d'où la ligne de journal apparue à 14:52.
    const large = kaestenFuerZeitraum(d, valid, { titel: BAUSTELLE, von: "2026-08-17", bis: "2026-08-23" });
    expect(large.map((z) => z.wtag + "|" + z.bi), "les deux périodes désignent le MÊME Kasten")
      .toEqual(eng.map((z) => z.wtag + "|" + z.bi));
  });

  it("⑮ la borne reste une borne — hors période, aucun Kasten", () => {
    const d = daten();
    const valid = buildGeld(d, {}, { rechnreg: { stand: "19.08.26", rows: [] } }).valid;
    expect(kaestenFuerZeitraum(d, valid, { titel: BAUSTELLE, von: "2026-08-21", bis: "2026-08-23" }),
      "le lendemain ne rattrape pas la veille").toEqual([]);
    expect(kaestenFuerZeitraum(d, valid, { titel: "T99-INCONNU", von: TAG_ISO, bis: TAG_ISO }),
      "un autre chantier n'est pas marqué").toEqual([]);
    expect(kaestenFuerZeitraum(d, valid, {}),
      "sans le moindre critère, on ne marque rien du tout").toEqual([]);
  });

  it("⑯ un Kasten qui porte DÉJÀ un numéro n'est jamais écrasé", () => {
    const d = daten();
    d.weeks[0].blocks[0].rechnr = "RK-2026-3";
    const valid = buildGeld(d, {}, { rechnreg: { stand: "19.08.26", rows: [] } }).valid;
    expect(kaestenFuerZeitraum(d, valid, { titel: BAUSTELLE, von: TAG_ISO, bis: TAG_ISO }),
      "l'affectation déjà décidée par un humain prime").toEqual([]);
  });
});
