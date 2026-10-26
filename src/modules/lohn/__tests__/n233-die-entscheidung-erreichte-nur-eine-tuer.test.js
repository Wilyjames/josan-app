// ============================================================
//  TEST 49 · DÉFAUT n°233 — LA DÉCISION N'ATTEIGNAIT QU'UNE PORTE.
//
//  « Ausfall (bezahlt): Zuschläge einrechnen » est une DÉCISION HUMAINE :
//  une case des Konditionen, rangée dans le sidecar `state:lohnkonfig`. Elle
//  répond à UNE question — une Schicht annulée mais payée gagne-t-elle ses
//  majorations de nuit / dimanche / férié ?
//
//  Mesuré en production le 17.08.2026 (P-TEST48-ZUSCHLAG, So 23.08.26,
//  18:00-02:00, T14-MA-B à 18,00 €/h, case COCHÉE, mois 2026-08) — la même
//  Schicht, le même homme, le même mois :
//      écran Lohn-Monat ............ 621,29 €   (lit la case)
//      export DATEV, par Lohnart ... 621,29 €   (lit la case)
//      Nachweis / Stundenzettel .... 558,00 €   (ne la lit pas — NZ/SZ « — »)
//      bandeau coût du Wochenplan .. −63,28 €   (ne la lit pas)
//  63,29 € d'écart sur UNE Schicht, entre le document REMIS au Mitarbeiter et
//  la ligne qui le PAIE.
//
//  CAUSE — famille (ii), une valeur que personne ne lit. `lohnEinsatz` était
//  le SEUL consommateur à recevoir la Konfig. Tous les autres calculent par
//  `lohnVoll`, qui ne connaissait que `statusWirkung(...).zuschl` — faux par
//  construction pour un Ausfall bezahlt. Une décision qui n'atteint qu'une
//  porte sur trois n'est pas une décision : ce sont deux règles qui portent
//  le même nom.
//
//  SOLL — la question se pose UNE fois, au moteur bas niveau, par
//  `lib/lohn.js#zuschlagPflicht`, et le drapeau `AUSFALL_BEZAHLT_ZUSCHLAEGE`
//  est écrit depuis le sidecar au démarrage et à chaque changement de la case
//  — exactement le procédé de `setPausenregel`, `setDurchfuehrung` et
//  `setBestaetigungsTor`. Défaut : FALSE (§2.7 — un Ausfall bezahlt vaut le
//  Grundlohn NU, comme toute absence payée : « Bezahlte Abwesenheiten …
//  nackter Grundlohn, ohne Zuschläge », phrase de l'écran de paie lui-même).
//  Invariants : MONEY (l'euro versé = l'euro déclaré = l'euro documenté) ·
//  SINGLE_SOURCE (un fait, une autorité, tous les consommateurs).
//
//  LES ATTENDUS SE DÉDUISENT DES RÉGLAGES, jamais de l'implémentation.
//  Sonde : dimanche 23.08.2026, 18:00–02:00, 450 min nettes, 18 €/h,
//  règles standard (Nacht 22:00–06:00 à 25 %, Sonntag à 50 %).
//      brut 480 min · ratio net/brut = 450/480 = 0,9375
//      nuit  22:00–02:00 = 240 min → 240 × 0,9375 / 60 = 3,75 h
//                          3,75 × 18 € × 25 % = 16,875 €  → LIGNE 16,88 €
//      dim.  18:00–24:00 = 360 min → 360 × 0,9375 / 60 = 5,625 h
//                          5,625 × 18 € × 50 % = 50,625 € → LIGNE 50,63 €
//      Grundlohn 450 min = 7,5 h × 18 € .................. = 135,00 €
//      case DÉCOCHÉE → 135,00 €   ·   case COCHÉE → 202,51 €
//  L'écart entre les deux, 67,51 €, est ce que la case achète — et il doit
//  être le MÊME à chaque porte, ou n'être nulle part.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import {
  zuschlagPflicht, setAusfallBezahltZuschlaege, AUSFALL_BEZAHLT_ZUSCHLAEGE,
  lohnVoll, statusWirkung, geldLinie,
} from "../../../lib/lohn.js";
import { nachweisMonat } from "../nachweis.js";
import { berechneLohnMonat, lohnEinsatz, datevZeilen, istAusfallBezahlt } from "../logic.js";

const SONNTAG = "2026-08-23";
const MONDAY_KW34 = new Date(2026, 7, 17);
const NAME = "P-T49-AUSFALL";
const basis = (status) => ({
  id: "e1", name: NAME, date: new Date(SONNTAG + "T00:00:00"),
  monday: MONDAY_KW34, tag: 6, funktion: "100 SI",
  von: "18:00", bis: "02:00", net: 450, uhrzeit: "18:00-02:00",
  baustelle: "P-TEST48-ZUSCHLAG", status, wirk: statusWirkung(status),
});
const AUSFALL_BEZ = basis("Ausfallschicht bezahlt");
const NORMAL = basis("");
const AUSFALL_UNBEZ = basis("Ausfallschicht unbezahlt");
const STORNIERT = basis("Storniert");
const AUSFALL_OFFEN = basis("Ausfallschicht");
const SD = {
  mitarbeiter: [{ id: "u1", name: NAME, vertrag: "teilzeit_80" }],
  loehne: { u1: { std: 18 } },
};

// Les nombres du cahier ci-dessus, nommés une fois.
const NZ_LINIE = 16.88;
const SZ_LINIE = 50.63;
const GRUNDLOHN = 135;
const ZUSCHLAEGE = 67.51;   // 16,88 + 50,63, chacune arrondie à sa ligne (n°230)
const MIT_ZUSCHLAG = 202.51;

// Le drapeau est un état de module : chaque cas le pose lui-même, et le tick
// suivant ne doit rien hériter du précédent.
beforeEach(() => setAusfallBezahltZuschlaege(false));
afterEach(() => setAusfallBezahltZuschlaege(false));

describe("n233 UNIT — une seule question, posée au bon endroit", () => {
  it("le défaut par défaut est FALSE : c'est la case qui ouvre, jamais le code qui suppose", () => {
    // §2.7 — un Ausfall bezahlt vaut le Grundlohn nu tant que personne n'a
    // coché. Un défaut à TRUE paierait des majorations que nul n'a décidées.
    expect(AUSFALL_BEZAHLT_ZUSCHLAEGE).toBe(false);
    expect(zuschlagPflicht(statusWirkung("Ausfallschicht bezahlt"))).toBe(false);
  });

  it("zuschlagPflicht répond pour CHAQUE statut, et l'option ne déplace QUE l'Ausfall bezahlt", () => {
    const cas = [
      ["", true, true],                            // Schicht normale : toujours
      ["Ausfallschicht bezahlt", false, true],     // le seul que la case déplace
      ["Ausfallschicht unbezahlt", false, false],  // rien n'est payé : jamais
      ["Storniert", false, false],
      ["Ausfallschicht", false, false],            // décision encore ouverte
    ];
    for (const [st, sansCase, avecCase] of cas) {
      setAusfallBezahltZuschlaege(false);
      expect(zuschlagPflicht(statusWirkung(st), SONNTAG), `${st || "normal"} · case décochée`).toBe(sansCase);
      setAusfallBezahltZuschlaege(true);
      expect(zuschlagPflicht(statusWirkung(st), SONNTAG), `${st || "normal"} · case cochée`).toBe(avecCase);   // D1 : jugé au jour de la Schicht (août, mois payé)
    }
  });

  it("une Wirkung absente ne donne droit à rien — on ne majore pas un objet qu'on ne connaît pas", () => {
    setAusfallBezahltZuschlaege(true);
    expect(zuschlagPflicht(null)).toBe(false);
    expect(zuschlagPflicht(undefined)).toBe(false);
    expect(zuschlagPflicht({})).toBe(false);
  });

  it("le drapeau se pose et se retire, et n'accepte que la vérité d'une case", () => {
    setAusfallBezahltZuschlaege(1);
    expect(zuschlagPflicht(statusWirkung("Ausfallschicht bezahlt"), SONNTAG)).toBe(true);
    setAusfallBezahltZuschlaege(undefined);
    expect(zuschlagPflicht(statusWirkung("Ausfallschicht bezahlt"), SONNTAG)).toBe(false);
  });

  it("lohnVoll — LE défaut : la même Schicht payait 135,00 € quelle que soit la case", () => {
    const sans = lohnVoll(SD, AUSFALL_BEZ, AUSFALL_BEZ.date);
    expect(sans.grund).toBe(GRUNDLOHN);
    expect(sans.zu.sum).toBe(0);
    expect(sans.zu.list).toHaveLength(0);

    setAusfallBezahltZuschlaege(true);
    const avec = lohnVoll(SD, AUSFALL_BEZ, AUSFALL_BEZ.date);
    expect(avec.grund).toBe(GRUNDLOHN);            // le Grundlohn ne bouge jamais
    expect(geldLinie(avec.zu.list.find((z) => z.name === "Nachtzuschlag").eur)).toBe(NZ_LINIE);
    expect(geldLinie(avec.zu.list.find((z) => z.name === "Sonntagszuschlag").eur)).toBe(SZ_LINIE);
    // et c'est bien la case qui a bougé, pas le statut
    expect(sans.wirk.zuschl).toBe(false);
    expect(avec.wirk.zuschl).toBe(false);
  });

  it("ce que la case NE doit PAS toucher : unbezahlt, storniert et décision ouverte restent à 0", () => {
    setAusfallBezahltZuschlaege(true);
    for (const e of [AUSFALL_UNBEZ, STORNIERT, AUSFALL_OFFEN]) {
      const L = lohnVoll(SD, e, e.date);
      expect(L.grund, e.status).toBe(0);
      expect(L.zu.sum, e.status).toBe(0);
      expect(L.total, e.status).toBe(0);
    }
    // et une Schicht normale garde ses majorations sans rien devoir à la case
    setAusfallBezahltZuschlaege(false);
    expect(lohnVoll(SD, NORMAL, NORMAL.date).zu.sum).toBeGreaterThan(0);
  });
});

describe("n233 KETTE — la case, la paie, le Stundenzettel et le DATEV", () => {
  // AMONT : le module voisin qui DÉTIENT la décision (la Konfig du Lohn)
  // la remet-il au moteur, et le moteur en fait-il le même euro ?
  it("AMONT — lohnEinsatz tient la Konfig RÉELLE, et rend le même euro que le moteur", () => {
    // Le statut, lui, ne change pas : c'est bien la case qui tranche.
    expect(istAusfallBezahlt(AUSFALL_BEZ)).toBe(true);

    const sans = lohnEinsatz(SD, { ausfallBezahltZuschlaege: false }, AUSFALL_BEZ);
    expect(sans.grund).toBe(GRUNDLOHN);
    expect(sans.zuschlaege.sum).toBe(0);
    expect(sans.brutto).toBe(GRUNDLOHN);

    // La Konfig dit OUI : le drapeau du moteur dit la même chose (c'est le
    // repository qui les tient ensemble) — et les deux chemins se rejoignent.
    setAusfallBezahltZuschlaege(true);
    const avec = lohnEinsatz(SD, { ausfallBezahltZuschlaege: true }, AUSFALL_BEZ);
    expect(avec.grund).toBe(GRUNDLOHN);
    expect(avec.brutto).toBeCloseTo(lohnVoll(SD, AUSFALL_BEZ, AUSFALL_BEZ.date).total, 10);
    expect(avec.brutto).toBeGreaterThan(sans.brutto);

    // La Konfig passée en argument est SOUVERAINE — dans les DEUX sens, et
    // sans rien devoir au drapeau. C'est ce que le correctif a failli casser :
    // en faisant dépendre `lohnEinsatz` du seul drapeau, un appelant qui tient
    // la décision en main (banc, import, calcul hors app) n'était plus obéi.
    setAusfallBezahltZuschlaege(true);
    expect(lohnEinsatz(SD, { ausfallBezahltZuschlaege: false }, AUSFALL_BEZ).brutto).toBe(GRUNDLOHN);
    setAusfallBezahltZuschlaege(false);
    expect(lohnEinsatz(SD, { ausfallBezahltZuschlaege: true }, AUSFALL_BEZ).zuschlaege.sum)
      .toBeCloseTo(ZUSCHLAEGE - 0.01, 10);   // 67,50 exact : le recalcul n'arrondit pas par ligne
    // et jamais de cumul entre les deux chemins : drapeau ET Konfig d'accord
    // ne majorent pas deux fois.
    setAusfallBezahltZuschlaege(true);
    expect(lohnEinsatz(SD, { ausfallBezahltZuschlaege: true }, AUSFALL_BEZ).zuschlaege.sum)
      .toBeCloseTo(ZUSCHLAEGE - 0.01, 10);
  });

  it("AMONT — un contrat « ohne Zuschläge » ne majore jamais, même case cochée", () => {
    // Cahier §6. L'ancien recalcul de `lohnEinsatz` passait PAR-DESSUS
    // `lohnVoll`, donc par-dessus la seule porte qui posait cette question :
    // un Teilzeit sans majoration touchait ses Zuschläge dès que la case
    // était cochée sur un Ausfall bezahlt.
    const SD_OHNE = {
      mitarbeiter: [{ id: "u1", name: NAME, vertrag: "teilzeit_80_oz" }],
      loehne: { u1: { std: 18 } },
    };
    setAusfallBezahltZuschlaege(true);
    expect(lohnEinsatz(SD_OHNE, { ausfallBezahltZuschlaege: true }, AUSFALL_BEZ).zuschlaege.sum).toBe(0);
    expect(lohnEinsatz(SD_OHNE, { ausfallBezahltZuschlaege: true }, AUSFALL_BEZ).brutto).toBe(GRUNDLOHN);
    // …et la Schicht normale du même contrat non plus
    expect(lohnVoll(SD_OHNE, NORMAL, NORMAL.date).zu.sum).toBe(0);
  });

  // AVAL : les VRAIS modules consommateurs — le mois payé, le document remis,
  // et la porte d'export. C'est exactement là que la production divergeait.
  it("AVAL — case COCHÉE : la paie, le Stundenzettel et le DATEV disent le MÊME euro", () => {
    setAusfallBezahltZuschlaege(true);
    const konfig = { ausfallBezahltZuschlaege: true };
    const res = berechneLohnMonat({ einsaetze: [AUSFALL_BEZ], sd: SD, konfig, monat: "2026-08" });
    const row = res.rows.find((r) => r.name === NAME);
    const nw = nachweisMonat({ monat: "2026-08", name: NAME, sd: SD, einsaetze: [AUSFALL_BEZ], kategorien: [] });

    // 1. la ligne qui PAIE
    expect(row.grund).toBe(GRUNDLOHN);
    expect(row.zuschlaege.Nachtzuschlag).toMatchObject({ eur: NZ_LINIE });
    expect(row.zuschlaege.Sonntagszuschlag).toMatchObject({ eur: SZ_LINIE });
    expect(row.zuschlagSum).toBe(ZUSCHLAEGE);
    expect(row.brutto).toBe(MIT_ZUSCHLAG);

    // 2. le document REMIS au Mitarbeiter — c'est lui qui affichait « — »
    expect(nw.lohnkosten.zuschlaege.nz.summe).toBe(NZ_LINIE);
    expect(nw.lohnkosten.zuschlaege.sz.summe).toBe(SZ_LINIE);
    expect(nw.lohnkosten.gesamt).toBe(MIT_ZUSCHLAG);
    // la ligne du jour documente les heures majorées, elle ne les cache plus
    const jour = nw.zeilen.find((z) => z.datum === SONNTAG);
    expect(jour.nz).toBeCloseTo(3.75, 10);
    expect(jour.sz).toBeCloseTo(5.625, 10);
    expect(jour.ausfall).toBe(true);   // documentée comme Ausfall, et payée quand même

    // 3. LA RÉCONCILIATION — l'écart mesuré en production était 63,29 €
    expect(nw.lohnkosten.gesamt).toBe(row.brutto);

    // 4. la porte d'export : une ligne par Lohnart, les mêmes euros
    const dz = datevZeilen(res, "2026-08");
    const somme = dz.filter((z) => z.name === NAME)
      .reduce((s, z) => s + (+String(z.betrag).replace(",", ".") || 0), 0);
    expect(geldLinie(somme)).toBe(MIT_ZUSCHLAG);
  });

  it("AVAL — case DÉCOCHÉE : les trois portes tombent ensemble sur le Grundlohn NU", () => {
    const konfig = { ausfallBezahltZuschlaege: false };
    const res = berechneLohnMonat({ einsaetze: [AUSFALL_BEZ], sd: SD, konfig, monat: "2026-08" });
    const row = res.rows.find((r) => r.name === NAME);
    const nw = nachweisMonat({ monat: "2026-08", name: NAME, sd: SD, einsaetze: [AUSFALL_BEZ], kategorien: [] });

    expect(row.brutto).toBe(GRUNDLOHN);
    expect(row.zuschlagSum).toBe(0);
    expect(nw.lohnkosten.zuschlaege.nz.summe).toBe(0);
    expect(nw.lohnkosten.zuschlaege.sz.summe).toBe(0);
    expect(nw.lohnkosten.gesamt).toBe(GRUNDLOHN);
    expect(nw.lohnkosten.gesamt).toBe(row.brutto);
  });

  it("DIFFÉRENTIEL — ce que la case achète vaut le MÊME euro aux deux portes", () => {
    const mois = (on) => {
      setAusfallBezahltZuschlaege(on);
      const konfig = { ausfallBezahltZuschlaege: on };
      const res = berechneLohnMonat({ einsaetze: [AUSFALL_BEZ], sd: SD, konfig, monat: "2026-08" });
      const nw = nachweisMonat({ monat: "2026-08", name: NAME, sd: SD, einsaetze: [AUSFALL_BEZ], kategorien: [] });
      return { paie: res.rows[0].brutto, zettel: nw.lohnkosten.gesamt };
    };
    const off = mois(false), on = mois(true);
    expect(on.paie - off.paie).toBeCloseTo(ZUSCHLAEGE, 10);
    expect(on.zettel - off.zettel).toBeCloseTo(ZUSCHLAEGE, 10);
    // et le retour en arrière rend exactement le sol : une case se décoche
    expect(mois(false)).toEqual(off);
  });

  it("LATÉRAL — le bandeau de coût du Wochenplan lit le même moteur, donc le même euro", () => {
    // App.jsx rejoue `lohnVoll` avec l'effet du SEUL statut, sans la porte de
    // confirmation. C'est ce bandeau qui annonçait 63,28 € de moins que la paie.
    const bandeau = () => lohnVoll(SD, { ...AUSFALL_BEZ, wirk: statusWirkung(AUSFALL_BEZ.status) },
      AUSFALL_BEZ.date).total;
    // AVANT : le bandeau valait 135,00 € quoi qu'on décide — 63,28 € de moins
    // que ce que la paie versait pour cette Schicht. Il suit désormais la case.
    expect(bandeau()).toBe(GRUNDLOHN);
    setAusfallBezahltZuschlaege(true);
    expect(bandeau()).toBeGreaterThan(GRUNDLOHN);

    // Il reste une ESTIMATION, et son arrondi n'est pas celui d'un bulletin :
    // l'écran écrit « Lohn ≈ », somme les totaux exacts et arrondit UNE fois
    // (202,50 €) ; la ligne de paie arrondit par LOHNART et fait 202,51 €.
    // C'est le corollaire assumé du n°230 — le demi-centime des deux résidus —
    // et non une seconde autorité. Ce qu'on exige d'une estimation : qu'elle
    // bouge avec la décision, et qu'elle n'en soit jamais à plus d'un centime.
    const res = berechneLohnMonat({ einsaetze: [AUSFALL_BEZ], sd: SD,
      konfig: { ausfallBezahltZuschlaege: true }, monat: "2026-08" });
    expect(Math.abs(geldLinie(bandeau()) - res.rows[0].brutto)).toBeLessThanOrEqual(0.01);
    expect(geldLinie(bandeau())).toBe(202.5);        // l'estimation, arrondie une fois
    expect(res.rows[0].brutto).toBe(MIT_ZUSCHLAG);   // le bulletin, arrondi par Lohnart
  });

  it("NON-RÉGRESSION — une Schicht NORMALE ne doit rien à la case, dans les deux sens", () => {
    const ref = berechneLohnMonat({ einsaetze: [NORMAL], sd: SD,
      konfig: { ausfallBezahltZuschlaege: false }, monat: "2026-08" }).rows[0].brutto;
    setAusfallBezahltZuschlaege(true);
    const apres = berechneLohnMonat({ einsaetze: [NORMAL], sd: SD,
      konfig: { ausfallBezahltZuschlaege: true }, monat: "2026-08" }).rows[0].brutto;
    expect(apres).toBe(ref);
    expect(ref).toBe(MIT_ZUSCHLAG);   // 135,00 + 16,88 + 50,63 — la règle n°230 tient
  });

  it("NON-RÉGRESSION — un unbezahlt reste hors du Stundenzettel, case cochée ou non", () => {
    setAusfallBezahltZuschlaege(true);
    const nw = nachweisMonat({ monat: "2026-08", name: NAME, sd: SD,
      einsaetze: [AUSFALL_UNBEZ], kategorien: [] });
    expect(nw.zeilen.filter((z) => z.art === "einsatz")).toHaveLength(0);
    expect(nw.lohnkosten.gesamt).toBe(0);
    // Wortlaut n°55 : « c'est le mitarbeiter qui ne recevra rien »
    const res = berechneLohnMonat({ einsaetze: [AUSFALL_UNBEZ], sd: SD,
      konfig: { ausfallBezahltZuschlaege: true }, monat: "2026-08" });
    expect(res.summe.brutto).toBe(0);
  });
});
