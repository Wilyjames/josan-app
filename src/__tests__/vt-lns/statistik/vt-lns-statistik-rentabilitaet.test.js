import "../../_ln-abgleich-aus.js";   // LN-ABGLEICH 04.11.2026 : Orakel auf der Rechnung vor dem Abgleich geeicht — Stichtag « aus » (vor allen anderen Importen)
// ============================================================
//  VT-LNS · STATISTIK ① — LA RENTABILITÄT DES BAUSTELLEN
//
//  Cahier allégé (docs/AUTOPILOT/VT-LNS/CAHIER.md, le propriétaire, 05.09.2026) :
//   §13 — le Lohn arrive chez le Statistiker AGRÉGÉ PAR BAUSTELLE, et son
//         total est EXACTEMENT celui du Lohn ;
//   §14 — les quatre familles de Kosten remontent par leurs modules
//         d'origine, sans perte ni doublon : 6.035 € · Kosten Gesamt 24.035 € ;
//   §15 — B01 +9.025 (50,14 %) · B02 +5.800 (41,43 %) · B03 +2.140 (23,78 %) ;
//   §16 — Kostenmodell : 3.000 € de Fremdleistung sur B03 → −860 € (−9,56 %),
//         et la Defizit-Analyse (six postes) a un vrai cas à détecter.
//
//  LES CHIFFRES DU CAHIER ET CEUX D'ICI : le cahier écrit 6.100 / 24.100 /
//  +9.000 (50,00 %) / +2.100 (23,33 %) / −900 (−10,00 %). Deux Befunde réparés
//  le 05.09 au soir les déplacent, et chacun se lit séparément :
//   · LNS-001 — l'Erlös d'une Rechnung se répartit au centime près (les sept
//     centimes de 41.000,07 € sont refermés) ;
//   · LNS-009 — le chantier porte le Tankbeleg CONTRÔLÉ, pas l'avance : 65,00 €
//     (25,00 sur B01, 40,00 sur B03) sont rentrés en caisse par la Lohnart 2000
//     et ne sont plus facturés une seconde fois au chantier.
//  Les deux lectures sont nommées dans ORAKEL.json (abweichungen A4) et les
//  valeurs mesurées AVANT réparation dans VT-LNS-BILANZ-2026-09-05.md §1 et §3.
//
//  À BLANC. Aucune sonde, aucun navigateur, aucun serveur, aucune base : le
//  monde vit dans MEM (`weltBauen`), le calendrier des deux mois est rejoué
//  par les portes (`kalenderSpielen`), et l'oracle
//  (docs/AUTOPILOT/VT-LNS/ORAKEL.json) est DÉRIVÉ des moteurs. Ce banc
//  RE-DEMANDE les nombres aux moteurs et les compare au centime.
//
//  ON AGIT PAR LES PORTES : `statistikRepository.eigeneKostenSpeichern` /
//  `eigeneKostenLoeschen` avec l'acteur et le rôle du Statistiker ; on LIT par
//  `sammler.abgeleiteteKosten`, `verwaltungRepository.uebersicht`,
//  `statistikRepository.uebersicht` et les `logic.js` du module. Jamais un
//  `sSet` direct sur une clef métier.
//
//  UN DÉFAUT TROUVÉ garde son assertion et se déclare `it.fails` : vert tant
//  que le défaut est là, rouge le jour où quelqu'un le répare. Les lignes
//  correspondantes sont dans docs/AUTOPILOT/VT-LNS/BEFUNDE.jsonl.
//  Le 05.09 au soir, LNS-007, LNS-009 et LNS-010 ont été réparés : leurs bancs
//  ont perdu le `.fails` et gardé l'assertion — c'est la preuve. Les bancs
//  voisins qui épinglaient la mesure d'avant ne se sont pas désarmés : ils se
//  sont RESSERRÉS sur ce qui l'a remplacée, en citant le Befund.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { vi } from "vitest";
import { readFileSync } from "node:fs";
import { sGet } from "../../../lib/storage.js";
import { allEinsaetze } from "../../../lib/woche.js";
import { dayDate } from "../../../lib/dates.js";
import { normFin, buildGeld } from "../../../lib/geld.js";
import { planungRepository } from "../../../data/repositories/planung.js";
import { berechneLohnMonat, mitAbzuegen, abzuegeJeMitarbeiter } from "../../../modules/lohn/logic.js";
import { kategorienAusDaten } from "../../../modules/lohn/nachweis.js";
import { kraftstoffRepository } from "../../../modules/kraftstoff/repository.js";
import { baustellenBasis, rentabilitaetJeBaustelle, defizitAnalyse, kostenInventar,
  kostenQuelleLabel, wirkungFuer, kostenmodell, expandRecurring, POSTEN, ct,
} from "../../../modules/statistik/logic.js";
import { abgeleiteteKosten, baustellenMitEchtemKraftstoff } from "../../../modules/statistik/sammler.js";
import { statistikRepository } from "../../../modules/statistik/repository.js";
import { verwaltungRepository } from "../../../modules/verwaltung/repository.js";
import { sonstigeAntraegeRepository } from "../../../modules/antraege/repository.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { weltBauen, stammdatenLesenNorm, alsAkteur, AKTEURE, DATENSATZ,
  baustelleName } from "../welt/welt.js";
import { kalenderSpielen } from "../welt/kalender.js";

const ORAKEL = JSON.parse(readFileSync(
  new URL("../../../../docs/AUTOPILOT/VT-LNS/ORAKEL.json", import.meta.url), "utf8"));
const MONATE = ["2026-09", "2026-10"];
/** L'ancre de la période : « jahr » 2026 couvre septembre ET octobre. */
const ANKER = new Date(2026, 9, 15);
const E2 = (x) => Math.round((+x || 0) * 100) / 100;
const KEYS = ["NW-B01", "NW-B02", "NW-B03"];

let W = null;

/** Toutes les positions de coût que le Statistiker a sous les yeux : celles
 *  qui remontent des autres modules (`abgeleiteteKosten`), celles de la
 *  Verwaltung, et les siennes. C'est la composition de l'écran. */
async function kostenPositionenLesen() {
  const u = await verwaltungRepository.uebersicht();
  const stat = await statistikRepository.uebersicht();
  W.uebersichtV = u;
  W.stat = stat;
  W.kostenPositionen = [
    ...abgeleiteteKosten({
      material: await sGet("state:material", {}),
      fuelreq: await sGet("state:fuelreq", {}),
      verwaltung: u,
      fuhrpark: await sGet("state:fuhrpark", {}),
      unterkunft: await sGet("state:unterkunft", {}),
      mitarbeiter: W.sd.mitarbeiter,
    }),
    ...(u.kostenPositionen || []),
    ...(stat.eigeneKosten || []),
  ];
  return W.kostenPositionen;
}

/** La Rentabilität du monde, telle que l'écran la construit. */
const rentabilitaet = (extra = []) => rentabilitaetJeBaustelle({
  einsaetze: W.geld.all, lohnBy: W.geld.lohnBy, fuelBy: {},
  erloes: W.geld.erloes, lohnTeile: W.geld.lohnTeileBy,
  kostenPositionen: [...W.kostenPositionen, ...extra],
  decisions: W.stat.zuordnungen, periode: "jahr", ankerIso: ANKER,
  einstellungen: W.stat.einstellungen,
});
const zeile = (res, key) => res.zeilen.find((z) => z.baustelle === baustelleName(key));

/** Le Lohn-Monat complet, comme l'écran de la paie le construit. */
async function lohnMonat(monat) {
  const kats = new Map();
  for (const m of DATENSATZ.mitarbeiter) {
    const ma = W.sd.mitarbeiter.find((x) => x.id === m.id);
    kats.set(ma.name, kategorienAusDaten({ monat, ma, antraege: W.antraege,
      schulungen: W.schulungen, einsaetze: W.einsaetze,
      feiertage: W.sd.zuschlaege.feiertage }));
  }
  const res = berechneLohnMonat({ einsaetze: W.einsaetze, sd: W.sd, konfig: W.konfig,
    ist: W.ist, monat, kategorienJeMa: kats });
  const kraftstoff = await kraftstoffRepository.lohnabzuege(monat);
  return mitAbzuegen(res, abzuegeJeMitarbeiter({ antraege: W.sonstige, kraftstoff, monat }));
}

beforeAll(async () => {
  vi.useFakeTimers({ now: new Date(2026, 8, 1), toFake: ["Date"] });
  await weltBauen();
  await kalenderSpielen("2026-10-31");
  const index = await planungRepository.listWeeks();
  const weeks = [];
  for (const tag of index || []) weeks.push(await planungRepository.readWeek(tag));
  const sd = await stammdatenLesenNorm();
  const data = { weeks, stammdaten: sd };
  const einsaetze = allEinsaetze(data)
    .map((e) => ({ ...e, date: dayDate(e.monday, e.tag) })).filter((e) => e.date);
  W = {
    weeks, sd, data, einsaetze,
    ist: await sGet("state:ist", {}),
    konfig: await sGet("state:lohnkonfig", {}),
    antraege: await sGet("state:antraege", []),
    sonstige: (await sonstigeAntraegeRepository.uebersicht()).antraege || [],
    fin: normFin(await sGet("state:finanzen", null)),
  };
  W.geld = buildGeld(W.data, W.fin, { ist: W.ist, fuelwk: {} });
  await kostenPositionenLesen();
  W.schulungen = W.uebersichtV.schulungen || [];
  W.monat = { "2026-09": await lohnMonat("2026-09"), "2026-10": await lohnMonat("2026-10") };
  W.rent = rentabilitaet();
}, 90000);

afterAll(() => vi.useRealTimers());

// ============================================================
//  ① §13 — LE LOHN DE CHANTIER, AU CENTIME ET SANS UN NOM
// ============================================================
describe("§13 · le Lohn arrive agrégé par Baustelle, au centime", () => {
  it("B01 8.000,00 · B02 6.000,00 · B03 4.000,00 — 18.000,00 € en tout", () => {
    const bs = baustellenBasis({ einsaetze: W.geld.all, lohnBy: W.geld.lohnBy, fuelBy: {},
      erloes: W.geld.erloes, lohnTeile: W.geld.lohnTeileBy, periode: "jahr", ankerIso: ANKER });
    for (const key of KEYS)
      expect(bs.get(baustelleName(key)).lohnCt, key)
        .toBe(ct(ORAKEL.lohn_chantier_je_baustelle[key]));
    expect([...bs.values()].reduce((s, r) => s + r.lohnCt, 0)).toBe(1800000);
  });

  it("le TOTAL est celui du Lohn : la somme des Schichten de chantier, au centime", () => {
    // Décision 4 : la Statistik agrège comme la paie — par ligne de Lohnart et
    // par mois. Les deux surfaces doivent donc dire le MÊME euro.
    const parBaustelle = [...baustellenBasis({ einsaetze: W.geld.all, lohnBy: W.geld.lohnBy,
      fuelBy: {}, erloes: W.geld.erloes, lohnTeile: W.geld.lohnTeileBy,
      periode: "jahr", ankerIso: ANKER }).values()].reduce((s, r) => s + r.lohnCt, 0);
    // Côté paie : Grundlohn + Zuschläge, sans les absences payées ni le Büro —
    // ce sont les seules lignes qui portent une Baustelle (décision 29).
    const parMann = MONATE.reduce((s, monat) => s + W.monat[monat].rows
      .reduce((t, A) => t + ct(A.grund) + ct(A.zuschlagSum), 0), 0);
    expect(parBaustelle, "la paie et le chantier doivent dire le même euro").toBe(parMann);
    // …et c'est aussi la table du cahier §8, lue par homme.
    const je = {};
    for (const monat of MONATE)
      for (const A of W.monat[monat].rows) je[A.maId] = E2((je[A.maId] || 0) + A.grund + A.zuschlagSum);
    expect(je.nw01).toBe(ORAKEL.lohn_einsatz_je_mitarbeiter.NW01);
    expect(je.nw02).toBe(ORAKEL.lohn_einsatz_je_mitarbeiter.NW02);
    expect(je.nw03).toBe(ORAKEL.lohn_einsatz_je_mitarbeiter.NW03);
  });

  it("un homme qui travaille sur DEUX chantiers se partage entre eux, sans reste", () => {
    // NW02 : B01 avec 175/200, B02 avec 225/275/350. NW03 : B02 et B03.
    // La matrice de transport est l'unique façon de réconcilier §8 et §13.
    const bs = baustellenBasis({ einsaetze: W.geld.all, lohnBy: W.geld.lohnBy, fuelBy: {},
      erloes: W.geld.erloes, lohnTeile: W.geld.lohnTeileBy, periode: "jahr", ankerIso: ANKER });
    const parMann = {};
    for (const e of W.geld.all) {
      const teile = W.geld.lohnTeileBy[e.id];
      if (!teile) continue;
      const id = (W.sd.mitarbeiter.find((m) => m.name === e.name) || {}).id;
      const k = `${id}|${e.baustelle}`;
      parMann[k] = (parMann[k] || 0) + teile.grund
        + (teile.zu || []).reduce((s, z) => s + (+z.eur || 0), 0);
    }
    for (const [k, eur] of Object.entries(ORAKEL.transport.NW02))
      expect(E2(parMann[`nw02|${baustelleName(k)}`]), `NW02 ${k}`).toBe(eur);
    for (const [k, eur] of Object.entries(ORAKEL.transport.NW03))
      expect(E2(parMann[`nw03|${baustelleName(k)}`]), `NW03 ${k}`).toBe(eur);
    // Les tranches recomposent la colonne du chantier.
    for (const key of KEYS) {
      const name = baustelleName(key);
      const somme = Object.entries(parMann)
        .filter(([k]) => k.endsWith(`|${name}`)).reduce((s, [, v]) => s + v, 0);
      expect(E2(somme), key).toBe(ORAKEL.lohn_chantier_je_baustelle[key]);
      expect(bs.get(name).lohnCt).toBe(ct(ORAKEL.lohn_chantier_je_baustelle[key]));
    }
  });

  it("le Statistiker ne voit NI nom NI taux individuel — seulement la masse", () => {
    const bs = baustellenBasis({ einsaetze: W.geld.all, lohnBy: W.geld.lohnBy, fuelBy: {},
      erloes: W.geld.erloes, lohnTeile: W.geld.lohnTeileBy, periode: "jahr", ankerIso: ANKER });
    const namen = DATENSATZ.mitarbeiter.map((m) => m.name);
    const nummern = DATENSATZ.mitarbeiter.map((m) => m.personalnr);
    const ids = DATENSATZ.mitarbeiter.map((m) => m.id);
    for (const r of bs.values()) {
      const roh = JSON.stringify({ ...r, _tage: [...r._tage], _lohnLinien: [...r._lohnLinien] });
      for (const n of [...namen, ...nummern, ...ids])
        expect(roh, `${r.baustelle} porte « ${n} »`).not.toContain(n);
      // Aucune clef de personne, aucun taux.
      for (const verboten of ["satz", "stundensatz", "mitarbeiter", "personalnr", "name"])
        expect(Object.keys(r), `${r.baustelle}.${verboten}`).not.toContain(verboten);
      expect(typeof r.lohnCt, "le Lohn est UN nombre par chantier").toBe("number");
    }
    // …et les LIGNES d'agrégation sont des lignes de Lohnart, pas des hommes :
    // « 2026-09|1000 », jamais « NW01 ».
    for (const r of bs.values())
      for (const k of r._lohnLinien.keys())
        expect(k, r.baustelle).toMatch(/^\d{4}-\d{2}\|(1000|8100|8101|8102|GRUND)$/);
  });

  it("la même masse dans la Rentabilität — la colonne Lohn du tableau", () => {
    for (const key of KEYS)
      expect(E2(zeile(W.rent, key).lohn), key).toBe(ORAKEL.lohn_chantier_je_baustelle[key]);
    expect(E2(W.rent.summe.lohn)).toBe(18000);
  });
});

// ============================================================
//  ② §14 — LES QUATRE FAMILLES DE KOSTEN
// ============================================================
describe("§14 · les quatre familles arrivent par leurs modules, sans perte ni doublon", () => {
  it("Kraftstoff 1.735 · Material 1.600 · Unterkunft 1.700 · Autres 1.000 — 6.035 €", () => {
    // 05.09.2026 · BEFUND LNS-009 RÉPARÉ — LE BANC SE RESSERRE SUR L'ARGENT
    // RÉELLEMENT SORTI. Le cahier §14 chiffre le carburant à 1.800,00 € parce
    // qu'il compte l'AVANCE libérée ; depuis la réparation, le chantier porte
    // le Tankbeleg CONTRÔLÉ — NW01 a dépensé 75,00 € des 100,00 € reçus, NW03
    // 60,00 € : 65,00 € de moins, et ces 65,00 € sont rentrés en caisse par la
    // Lohnart 2000 du même mois (les porter au chantier les compterait deux
    // fois). Les deux lectures sont nommées dans ORAKEL.json (abweichungen A4).
    const je = {};
    for (const kp of W.kostenPositionen) je[kp.kategorie] = E2((je[kp.kategorie] || 0) + (+kp.betrag || 0));
    expect(je.kraftstoff, "l'avance 1.800,00 € moins 65,00 € rendus").toBe(1735);
    expect(je.material).toBe(1600);
    expect(je.unterkunft).toBe(1700);
    expect(je.fremdleistung).toBe(1000);
    expect(E2(Object.values(je).reduce((s, x) => s + x, 0))).toBe(6035);
    // …et la Rentabilität les retrouve tous : Kosten Gesamt − Lohn = 6.035 €.
    expect(E2(W.rent.summe.kosten - W.rent.summe.lohn)).toBe(6035);
    expect(E2(W.rent.summe.kosten), "Kosten Gesamt (cahier §14 : 24.100 − 65)").toBe(24035);
  });

  it("chaque famille NOMME son module d'origine", () => {
    const quelle = (kat) => [...new Set(W.kostenPositionen
      .filter((k) => k.kategorie === kat).map(kostenQuelleLabel))];
    // Le carburant remonte de SON module (Anfrage libérée), pas d'une saisie.
    expect(quelle("kraftstoff")).toEqual(["Kraftstoff"]);
    // RESSERRÉ le 06.09.2026 — DÉCISION 33. Le carburant d'un chantier a
    // désormais DEUX mouvements possibles, et ils portent chacun leur nom :
    // l'avance (jour de l'Anfrage) et la Belegdifferenz (jour de la Prüfung).
    // Les deux restent dérivés, du même module, avec un id stable et préfixé —
    // c'est cela que ce banc tenait, et il le tient toujours.
    for (const k of W.kostenPositionen.filter((x) => x.kategorie === "kraftstoff")) {
      expect(k.abgeleitet, "position dérivée, jamais recopiée").toBe(true);
      expect(["kraftstoff_anfrage", "kraftstoff_belegdifferenz"]).toContain(k.quelle);
      expect(k.id.startsWith(k.quelle === "kraftstoff_anfrage"
        ? "kraftstoff:anfrage:" : "kraftstoff:belegdifferenz:"),
      "id stable et préfixé").toBe(true);
    }
    // Le logement passe par la porte des Kosten de la Verwaltung.
    expect(quelle("unterkunft")).toEqual(["Verwaltung"]);
    for (const k of W.kostenPositionen.filter((x) => x.kategorie === "unterkunft"))
      expect(k.erstelltRolle).toBe("verwaltung");
    // Material et « Autres » sont les Eigene Kosten du Statistiker (cahier §16).
    expect(quelle("material")).toEqual(["Statistiker (selbst)"]);
    expect(quelle("fremdleistung")).toEqual(["Statistiker (selbst)"]);
  });

  it("aucun doublon : quinze positions, quinze identifiants, aucun dépliage", () => {
    // RESSERRÉ le 06.09.2026 — DÉCISION 33. Treize hier, quinze aujourd'hui, et
    // pas un euro de plus : les DEUX Anfragen dont le Tankbeleg a été contrôlé
    // (NW01 : 100 → 75 ; NW03 : 100 → 60) portent chacune un second mouvement,
    // la Belegdifferenz, datée du jour de la Prüfung. Le total du carburant est
    // vérifié à l'assertion voisine — 1.735,00 €, inchangé.
    const ids = W.kostenPositionen.map((k) => k.id);
    expect(ids).toHaveLength(15);
    expect(new Set(ids).size, "deux positions ne peuvent pas partager un id").toBe(15);
    expect(W.kostenPositionen.filter((k) => k.quelle === "kraftstoff_belegdifferenz"),
      "une correction par Anfrage contrôlée, jamais plus").toHaveLength(2);
    // Rien de récurrent dans ce monde : le dépliage ne fabrique pas d'euro.
    expect(expandRecurring(W.kostenPositionen)).toHaveLength(15);
    // …et la garde anti-double-compte du carburant est ARMÉE sur les trois
    // chantiers : là où le réel existe, l'estimation se tait.
    const echt = baustellenMitEchtemKraftstoff(W.kostenPositionen);
    for (const key of KEYS) expect(echt.has(baustelleName(key)), key).toBe(true);
  });

  it("aucune perte : chaque euro atterrit sur un chantier, rien en pauschal", () => {
    expect(W.rent.pauschal.gesamt, "tout est direct dans ce monde").toBe(0);
    expect(W.rent.pauschal.nichtUmgelegt, "rien d'écarté").toBe(0);
    expect(W.rent.pauschal.nichtZugeordnet, "rien en attente").toBe(0);
    expect(W.rent.pauschal.items).toEqual([]);
    // Chaque position se retrouve dans la colonne de sa catégorie.
    for (const key of KEYS) {
      const z = zeile(W.rent, key);
      const je = (kat) => E2(W.kostenPositionen
        .filter((k) => k.kategorie === kat && k.baustelle === baustelleName(key))
        .reduce((s, k) => s + (+k.betrag || 0), 0));
      expect(E2(z.kraftstoff), `${key} kraftstoff`).toBe(je("kraftstoff"));
      expect(E2(z.material), `${key} material`).toBe(je("material"));
      // R3.4 S2 (28.10.2026) : l'Unterkunft a SA colonne, hors « Sonstige ».
      expect(E2(z.sonstige), `${key} sonstige`).toBe(je("fremdleistung"));
      expect(E2(z.unterkunft), `${key} unterkunft (poste S59)`).toBe(je("unterkunft"));
    }
    expect(E2(W.rent.summe.unterkunft)).toBe(1700);
    // BEFUND LNS-007 : « Kfz » ne porte plus que le PARC — et ce monde n'a pas
    // un euro de véhicule. Les 1.000,00 € de Fremdleistung se lisent sous leur
    // propre poste, « Sonstige », au lieu d'être facturés au parc.
    expect(E2(W.rent.summe.kfz), "aucun véhicule dans ce monde").toBe(0);
    expect(E2(W.rent.summe.sonstigeRest), "le reste de Sonstige, sous son nom").toBe(1000);
    expect(E2(W.rent.summe.kfz + W.rent.summe.sonstigeRest),
      "et les sous-totaux font la colonne Sonstige de la Rentabilität (Unterkunft à part, R3.4 S2)")
      .toBe(E2(W.rent.summe.sonstige));
  });
});

// ============================================================
//  ③ §15 — LE RÉSULTAT
// ============================================================
describe("§15 · Erlös − Kosten = Ergebnis, et la marge", () => {
  it("les Kosten tombent au centime : 8.975 · 8.200 · 6.860", () => {
    // Cahier §15 : 9.000 / 8.200 / 6.900. Les 65,00 € d'écart sont ceux de
    // LNS-009 (le Tankbeleg contrôlé au lieu de l'avance) : −25,00 € sur B01,
    // −40,00 € sur B03, B02 immobile. Voir ORAKEL.json, abweichungen A4.
    expect(E2(zeile(W.rent, "NW-B01").kosten)).toBe(8975);
    expect(E2(zeile(W.rent, "NW-B02").kosten)).toBe(8200);
    expect(E2(zeile(W.rent, "NW-B03").kosten)).toBe(6860);
    for (const key of KEYS) {
      const z = zeile(W.rent, key);
      expect(E2(z.lohn + z.kraftstoff + z.material + z.unterkunft + z.sonstige + z.pauschalUmlage),
        `${key} : les colonnes doivent faire le total`).toBe(E2(z.kosten));
    }
  });

  it("Ergebnis = Erlös − Kosten, et la marge du cahier au centième de point", () => {
    for (const key of KEYS) {
      const z = zeile(W.rent, key);
      const o = ORAKEL.statistik[key];
      expect(E2(z.erloes), `${key} erloes`).toBe(o.erloes);
      expect(E2(z.gewinn), `${key} gewinn`).toBe(E2(z.erloes - z.kosten));
      expect(E2(z.gewinn), `${key} gewinn (oracle)`).toBe(o.gewinn);
      expect(z.defizit, `${key} : rentable dans la première version`).toBe(false);
    }
    // Le champ `marge` de la maison porte UNE décimale ; le cahier en écrit
    // deux. Les deux lectures du même quotient, donc, et elles concordent.
    // Cahier §15 : 50,00 / 41,43 / 23,33 %. B01 et B03 gagnent les 65,00 € que
    // LNS-009 a rendus à la caisse (Kosten 8.975 et 6.860) ; B02, intouchée,
    // tombe toujours au centième de point sur le chiffre du cahier.
    expect(zeile(W.rent, "NW-B01").marge).toBe(50.1);
    expect(zeile(W.rent, "NW-B02").marge).toBe(41.4);
    expect(zeile(W.rent, "NW-B03").marge).toBe(23.8);
    const genau = (z) => E2((z.gewinn / z.erloes) * 100);
    expect(genau(zeile(W.rent, "NW-B01")), "cahier 50,00 % + 25,00 € rendus").toBe(50.14);
    expect(genau(zeile(W.rent, "NW-B02")), "cahier : 41,43 %").toBe(41.43);
    expect(genau(zeile(W.rent, "NW-B03")), "cahier 23,33 % + 40,00 € rendus").toBe(23.78);
  });

  it("le pied du tableau résume les trois lignes, sans un centime de plus", () => {
    const s = W.rent.summe;
    for (const champ of ["lohn", "kraftstoff", "material", "sonstige", "kosten", "erloes", "gewinn"])
      expect(E2(s[champ]), champ)
        .toBe(E2(W.rent.zeilen.reduce((t, z) => t + z[champ], 0)));
    expect(s.anzahlBaustellen).toBe(3);
    expect(s.defizitaer).toBe(0);
    expect(s.erloesFehlt, "les trois portent leur facture").toBe(0);
  });
});

// ============================================================
//  ④ §16 — LE KOSTENMODELL ET LA DEFIZIT-ANALYSE
// ============================================================
describe("§16 · 3.000 € de Fremdleistung font basculer B03", () => {
  let posId = null;
  let mit = null;

  it("la position entre PAR LA PORTE du Statistiker et porte sa catégorie", async () => {
    const pos = await alsAkteur(AKTEURE.statistiker, () => statistikRepository.eigeneKostenSpeichern({
      kategorie: DATENSATZ.fremdleistung_test.kategorie,
      bezeichnung: DATENSATZ.fremdleistung_test.bezeichnung,
      betrag: DATENSATZ.fremdleistung_test.betrag,
      datum: "2026-10-31", baustelle: baustelleName(DATENSATZ.fremdleistung_test.baustelle),
      wirkung: "direkt", rhythmus: "einmalig",
      akteur: AKTEURE.statistiker.name, drole: "statistiker",
    }));
    posId = pos.id;
    expect(pos.betrag).toBe(3000);
    expect(pos.kategorie).toBe("fremdleistung");
    expect(pos.baustelle).toBe(baustelleName("NW-B03"));
    expect(pos.eigen).toBe(true);
    expect(pos.erstelltRolle).toBe("statistiker");
    // La règle EFFECTIVE : une position qui nomme sa Baustelle part en direct.
    expect(wirkungFuer(pos, kostenmodell(W.stat.einstellungen))).toBe("direkt");
    // Le geste laisse sa trace, avec son auteur.
    const v = await verlaufListe("statistik");
    const e = (v || []).find((x) => x.aktion === "eigene_kosten_erfasst" && x.ref === pos.id);
    expect(e, "un euro qui entre laisse une ligne de journal").toBeTruthy();
    expect(e.akteur).toBe(AKTEURE.statistiker.name);
    await kostenPositionenLesen();
    mit = rentabilitaet();
  });

  it("B03 : 9.860 € de Kosten, −860 € de résultat, −9,6 % de marge", () => {
    const z = zeile(mit, "NW-B03");
    expect(E2(z.kosten), "6.860 + 3.000").toBe(9860);
    expect(z.defizit, "rentable → déficitaire").toBe(true);
    expect(z.marge, "cahier §16 : −10 % ; ici −9,6 (LNS-009)").toBe(-9.6);
    expect(E2(z.gewinn), "…et le résultat est bien Erlös − Kosten").toBe(E2(z.erloes - 9860));
    expect(mit.summe.defizitaer).toBe(1);
    // Les deux autres n'ont pas bougé d'un centime.
    expect(E2(zeile(mit, "NW-B01").kosten)).toBe(8975);
    expect(E2(zeile(mit, "NW-B02").kosten)).toBe(8200);
    // Le cahier écrit −900,00 €. Deux Befunde réparés déplacent ce chiffre, et
    // chacun se lit séparément : LNS-001 a refermé les 7 centimes de l'Erlös
    // (9.000,07 → 9.000,00), LNS-009 a rendu 40,00 € de carburant jamais
    // dépensé. −900,00 + 0,07 − 0,07 + 40,00 = −860,00 €.
    expect(E2(z.erloes), "l'Erlös est celui de la Rechnung, au centime").toBe(9000);
    expect(E2(z.gewinn)).toBe(-860);
    expect(E2(z.gewinn + 900), "les 40,00 € du Tankbeleg contrôlé de NW03").toBe(40);
  });

  it("la Defizit-Analyse DÉTECTE B03 et décompose ses postes, chacun NOMMÉ", () => {
    const a = defizitAnalyse(zeile(mit, "NW-B03"), mit.zeilen);
    expect(a.defizit).toBe(true);
    expect(a.fehlbetrag).toBe(860);
    expect(a.posten.map((p) => p.key).sort()).toEqual(POSTEN.map((p) => p.key).sort());
    // S59 : la somme des postes EST le total des Kosten — rien ne se perd
    // entre la Rentabilität et la Defizit-Analyse.
    expect(E2(a.posten.reduce((s, p) => s + p.wert, 0))).toBe(9860);
    const je = Object.fromEntries(a.posten.map((p) => [p.key, p.wert]));
    expect(je.lohn).toBe(4000);
    expect(je.unterkunft).toBe(1000);
    expect(je.kraftstoff, "le Tankbeleg contrôlé, LNS-009").toBe(560);
    expect(je.material).toBe(800);
    // BEFUND LNS-007 : 500,00 € de Fremdleistung + les 3.000,00 € du test ne
    // sont PAS du parc. Le poste Kfz de ce chantier est vide, et il le dit.
    expect(je.kfz, "pas un euro de véhicule sur B03").toBe(0);
    expect(je.sonstige, "500 de Fremdleistung + les 3.000 du test").toBe(3500);
    // …et elle donne un levier chiffré, le plus lourd d'abord — qui NOMME la
    // catégorie qui a creusé le trou.
    expect(a.massnahmen.length).toBeGreaterThan(0);
    expect(a.massnahmen[0].betrag).toBe(3250);
    expect(a.massnahmen[0].hebel).toBe("posten_sonstige");
    expect(a.massnahmen[0].quelle).toBe("fremdleistung");
    expect(a.massnahmen[0].text, "le Statistiker lit le mot, pas seulement le poste")
      .toMatch(/Fremdleistung/);
  });

  it("la position TEMPORAIRE s'en va, et le monde revient exactement", async () => {
    const weg = await alsAkteur(AKTEURE.statistiker, () => statistikRepository.eigeneKostenLoeschen(
      posId, AKTEURE.statistiker.name, { drole: "statistiker", grund: "Defizit-Test beendet" }));
    expect(weg.papierkorb, "elle est mise de côté, pas jetée").toBe(true);
    const S = await statistikRepository.uebersicht();
    expect((S.papierkorb || []).some((x) => x.id === posId)).toBe(true);
    await kostenPositionenLesen();
    W.rent = rentabilitaet();
    for (const key of KEYS)
      expect(E2(zeile(W.rent, key).kosten), key).toBe(ORAKEL.statistik[key].kosten);
    expect(W.rent.summe.defizitaer).toBe(0);
    expect(E2(W.rent.summe.kosten)).toBe(24035);
  });
});

// ============================================================
//  LES BEFUNDE — l'attendu est GARDÉ. Les trois de ce territoire (LNS-007,
//  LNS-009, LNS-010) ont été réparés le 05.09 au soir : le `.fails` est tombé,
//  l'assertion est restée telle quelle, et le banc voisin de chacun s'est
//  resserré sur la mesure qui a remplacé l'ancienne.
// ============================================================
describe("BEFUNDE — ce que ce territoire a mis au jour", () => {
  it("BEFUND LNS-007 — la Defizit-Analyse ne NOMME pas la position qui a creusé le trou", async () => {
    // Cahier §16 : « la Defizit-Analyse doit avoir un vrai cas à détecter »,
    // et le Wortlaut §20 lui demande « un ensemble de mesures et de chiffres
    // qui lui permette de treffen cet entscheidung ». Elle détectait le déficit
    // — mais elle rangeait les 3.000 € de sous-traitance sous le poste « Kfz »
    // (`defizitPosten` rendait « kfz » pour tout ce qui n'était ni material, ni
    // kraftstoff, ni unterkunft) et aucun de ses champs ne disait d'où venait
    // l'argent. RÉPARÉ le 05.09 au soir ; l'assertion de l'attendu n'a pas
    // bougé d'un caractère.
    // Attendu : le Statistiker peut lire, dans l'analyse, ce qui a coûté.
    const pos = await alsAkteur(AKTEURE.statistiker, () => statistikRepository.eigeneKostenSpeichern({
      kategorie: "fremdleistung", bezeichnung: DATENSATZ.fremdleistung_test.bezeichnung,
      betrag: 3000, datum: "2026-10-31", baustelle: baustelleName("NW-B03"),
      wirkung: "direkt", rhythmus: "einmalig",
      akteur: AKTEURE.statistiker.name, drole: "statistiker" }));
    try {
      await kostenPositionenLesen();
      const r = rentabilitaet();
      const roh = JSON.stringify(defizitAnalyse(zeile(r, "NW-B03"), r.zeilen));
      expect(roh, "l'analyse doit nommer la Fremdleistung").toMatch(/Fremdleistung/i);
    } finally {
      await alsAkteur(AKTEURE.statistiker, () => statistikRepository.eigeneKostenLoeschen(
        pos.id, AKTEURE.statistiker.name, { drole: "statistiker", grund: "BEFUND LNS-007" }));
      await kostenPositionenLesen();
    }
  });

  it("…et le levier s'adresse enfin à la bonne Abteilung : « Sonstige », et le mot Fremdleistung", async () => {
    const pos = await alsAkteur(AKTEURE.statistiker, () => statistikRepository.eigeneKostenSpeichern({
      kategorie: "fremdleistung", bezeichnung: DATENSATZ.fremdleistung_test.bezeichnung,
      betrag: 3000, datum: "2026-10-31", baustelle: baustelleName("NW-B03"),
      wirkung: "direkt", rhythmus: "einmalig",
      akteur: AKTEURE.statistiker.name, drole: "statistiker" }));
    try {
      await kostenPositionenLesen();
      const r = rentabilitaet();
      // RESSERRÉ (BEFUND LNS-007, réparé le 05.09 au soir). Ce banc gardait la
      // mesure d'avant : `posten_kfz`, « Kfz liegt 1300 % über dem Median —
      // Senkung um 3.250,00 € », sur un chantier où pas un euro de véhicule
      // n'existe, et pas une occurrence de « Fremdleistung » dans toute
      // l'analyse. Il garde maintenant ce qui l'a remplacé : le MÊME euro
      // (3.250,00 €), sous le poste qui le porte vraiment, et le libellé qui
      // envoie chez le bon interlocuteur.
      const a = defizitAnalyse(zeile(r, "NW-B03"), r.zeilen);
      expect(a.massnahmen[0].betrag, "le levier ne change pas de montant").toBe(3250);
      expect(a.massnahmen[0].hebel).toBe("posten_sonstige");
      expect(a.massnahmen[0].text).toMatch(/^Sonstige /);
      expect(a.massnahmen[0].quelle).toBe("fremdleistung");
      expect(JSON.stringify(a), "l'analyse NOMME la catégorie").toMatch(/Fremdleistung/i);
      // Le poste Kfz de B03 est vide, et ce monde n'a AUCUN euro de véhicule.
      expect(a.posten.find((p) => p.key === "kfz").wert).toBe(0);
      expect(W.kostenPositionen.some((k) => /fuhrpark|steuern|leasing/.test(String(k.kategorie)))).toBe(false);
    } finally {
      await alsAkteur(AKTEURE.statistiker, () => statistikRepository.eigeneKostenLoeschen(
        pos.id, AKTEURE.statistiker.name, { drole: "statistiker", grund: "BEFUND LNS-007" }));
      await kostenPositionenLesen();
      W.rent = rentabilitaet();
    }
  });

  it("BEFUND LNS-009 — le Tankbeleg contrôlé ne redescend jamais au chantier", async () => {
    // `kostenAusKraftstoff` promet dans son en-tête « l'argent réellement
    // sorti, pas l'estimation », et lit `betragDerAnfrage` — l'AVANCE libérée.
    // Le monde a joué la chaîne entière (Anfrage → Freigabe 100,00 → Beleg
    // → Prüfung → Lohnabzug) : l'homme n'a dépensé que 75,00 € (60,00 € sur
    // B03) et a rendu la différence par la Lohnart 2000 du mois. Le chantier,
    // lui, restait chargé des 100,00 €. RÉPARÉ le 05.09 au soir (décision de
    // le propriétaire : « le montant CONTRÔLÉ descend au chantier ; sans Beleg
    // contrôlé, l'avance reste la valeur provisoire et le dit »).
    // Attendu : le chantier porte ce que la maison a réellement dépensé —
    // « l'avance MOINS ce que le Mitarbeiter a rendu », mot pour mot. Seule
    // l'ANCRE de l'avance a changé de source : elle était lue dans l'oracle
    // (qui portait alors 500,00 / 700,00 / 600,00), elle se lit maintenant sur
    // la position elle-même (`vorschuss`, que la réparation y a posé) — sans
    // quoi le banc soustrairait les 65,00 € une seconde fois.
    const abz = [...await kraftstoffRepository.lohnabzuege("2026-09"),
      ...await kraftstoffRepository.lohnabzuege("2026-10")]
      .filter((a) => a.status === "bestaetigt");
    const zurueck = { "NW-B01": 0, "NW-B02": 0, "NW-B03": 0 };
    for (const m of DATENSATZ.mitarbeiter)
      for (const a of m.abzuege || [])
        if (a.art === "kraftstoff" && abz.some((x) => x.maId === m.id && +x.betrag === a.betrag))
          zurueck[a.baustelle] += a.betrag;
    const vorschussJe = (key) => E2(W.kostenPositionen
      .filter((k) => k.kategorie === "kraftstoff" && k.baustelle === baustelleName(key))
      .reduce((s, k) => s + (+k.vorschuss || 0), 0));
    expect([vorschussJe("NW-B01"), vorschussJe("NW-B02"), vorschussJe("NW-B03")],
      "l'avance libérée, celle du cahier §14").toEqual([500, 700, 600]);
    for (const key of KEYS) {
      expect(E2(zeile(W.rent, key).kraftstoff), key)
        .toBe(E2(vorschussJe(key) - zurueck[key]));
      expect(E2(zeile(W.rent, key).kraftstoff), `${key} · oracle`)
        .toBe(ORAKEL.statistik[key].kraftstoff);
    }
  });

  it("…et les 65,00 € ne sont plus facturés deux fois : le chantier porte le Beleg, la paie le reste", async () => {
    // Ce que la chaîne du carburant dit, pièce par pièce.
    const gelesen = {};
    for (const m of DATENSATZ.mitarbeiter) {
      const u = await kraftstoffRepository.uebersicht(m.id);
      for (const a of u.anfragen || []) {
        if (!a.beleg || a.beleg.status !== "geprueft") continue;
        gelesen[m.id] = { freigegeben: +a.betragFreigegeben,
          beleg: +a.beleg.belegBetrag, baustelle: a.schichtInfo && a.schichtInfo.baustelle };
      }
    }
    expect(gelesen.nw01).toMatchObject({ freigegeben: 100, beleg: 75 });
    expect(gelesen.nw03).toMatchObject({ freigegeben: 100, beleg: 60 });
    // Et la paie a bien récupéré la différence, à l'euro près.
    const abz = await kraftstoffRepository.lohnabzuege("2026-09");
    expect(E2(abz.reduce((s, a) => s + (+a.betrag || 0), 0))).toBe(65);
    expect(abz.map((a) => a.status)).toEqual(["bestaetigt", "bestaetigt"]);
    // RESSERRÉ (BEFUND LNS-009, réparé le 05.09 au soir). Ce banc gardait la
    // mesure d'avant : 500,00 € portés par B01 et 600,00 € par B03, c'est-à-dire
    // l'avance entière, et 1.800,00 € au pied pour 1.735,00 € réellement sortis.
    // Il garde maintenant ce qui l'a remplacé — et le fait que la position DIT
    // d'où vient son chiffre : sans quoi « 75,00 € » ne se distinguerait pas
    // d'une avance de 75,00 €.
    const je = (key) => E2(W.kostenPositionen
      .filter((k) => k.kategorie === "kraftstoff" && k.baustelle === baustelleName(key))
      .reduce((s, k) => s + (+k.betrag || 0), 0));
    expect(je("NW-B01"), "400 (Anfrage) + 75 (Beleg contrôlé), plus l'avance").toBe(475);
    expect(je("NW-B03"), "500 + 60").toBe(560);
    expect(E2(W.rent.summe.kraftstoff), "1.735,00 € sortis, et 1.735,00 € portés").toBe(1735);
    expect(E2(je("NW-B01") + je("NW-B02") + je("NW-B03") + 65),
      "les 65,00 € manquants sont ceux que la paie a repris").toBe(1800);
    // RESSERRÉ le 06.09.2026 — DÉCISION 33. « La position du mois clos garde
    // l'avance, la différence contrôlée se date du jour de la Prüfung. » Les
    // deux Anfragen contrôlées portent donc DEUX mouvements chacune, et chacun
    // dit d'où vient son chiffre — c'est exactement ce que ce banc tenait, en
    // deux lignes au lieu d'une.
    const kraft = (q) => W.kostenPositionen
      .filter((k) => k.kategorie === "kraftstoff" && k.quelle === q);
    const kontrolliert = kraft("kraftstoff_anfrage").filter((k) => !k.vorlaeufig);
    expect(kontrolliert, "deux Anfragen contrôlées : NW01 et NW03").toHaveLength(2);
    for (const k of kontrolliert) {
      expect(k.vorschuss, k.id).toBe(100);
      expect(k.betrag, k.id + " — l'avance reste au jour où elle est sortie").toBe(k.vorschuss);
      expect(E2(k.belegDifferenz), k.id).toBe(E2(k.belegBetrag - k.vorschuss));
      expect(k.bezeichnung, k.id).not.toMatch(/Vorschuss/);
    }
    const korrekturen = kraft("kraftstoff_belegdifferenz");
    expect(korrekturen, "une correction par Anfrage contrôlée").toHaveLength(2);
    for (const k of korrekturen) {
      expect(k.vorlaeufig, k.id).toBe(false);
      expect(k.bezeichnung, k.id).toMatch(/Belegdifferenz/);
      expect(E2(k.betrag), k.id).toBe(E2(k.belegBetrag - 100));
    }
    // …et avance + correction refont, au centime, le montant contrôlé.
    expect(E2(kontrolliert.reduce((s, k) => s + k.betrag, 0)
      + korrekturen.reduce((s, k) => s + k.betrag, 0)),
    "75,00 + 60,00 — les 65,00 € sont chez la paie, pas au chantier").toBe(135);
    for (const k of W.kostenPositionen.filter((x) => x.kategorie === "kraftstoff" && x.vorlaeufig))
      expect(k.bezeichnung, k.id).toMatch(/\(Vorschuss\)$/);
  });

  it("BEFUND LNS-010 — le Kosten-Inventar annonce « pauschal » ce que le moteur met en direct", () => {
    // Le panneau du Wortlaut (26/27) promet de dire « ce que chaque euro va
    // devenir » et le n°85 lui a imposé de compter les mêmes euros que le
    // moteur. Il rend pourtant la règle de la CATÉGORIE (`kostenmodell`) sans
    // voir que `wirkungFuer` fait gagner « le plus précis » : une position qui
    // nomme sa Baustelle part en direct. `eigeneRegel`, le compteur prévu pour
    // dire « celles-ci échappent au modèle », ne regardait que `kp.wirkung`.
    // RÉPARÉ le 05.09 au soir ; l'assertion de l'attendu n'a pas bougé.
    // Attendu : la règle annoncée est celle qui s'applique vraiment.
    const modell = kostenmodell(W.stat.einstellungen);
    const inv = kostenInventar({ kostenPositionen: W.kostenPositionen,
      einstellungen: W.stat.einstellungen, periode: "jahr", ankerIso: ANKER })
      .filter((x) => x.anzahl > 0);
    for (const z of inv) {
      const echt = [...new Set(W.kostenPositionen
        .filter((k) => (k.kategorie || "frei") === z.kategorie)
        .map((k) => wirkungFuer(k, modell)))];
      expect(echt, `${z.kategorie} : le panneau dit « ${z.wirkung} »`).toEqual([z.wirkung]);
    }
  });

  it("…et l'écart est refermé : 0,00 € annoncé « pauschal », 0,00 € pauschalisé", () => {
    // RESSERRÉ (BEFUND LNS-010, réparé le 05.09 au soir). Ce banc gardait la
    // mesure d'avant : 4.500,00 € (Kraftstoff 1.800 · Unterkunft 1.700 ·
    // Fremdleistung 1.000) annoncés « Pauschal auf alle Baustellen (nach
    // Einsatztagen) », `eigeneRegel: 0` sur les trois, et 0,00 € de
    // Pauschal-Umlage dans le moteur. Le Statistiker qui réglait une de ces
    // catégories croyait déplacer des milliers d'euros ; rien ne bougeait.
    // Il garde maintenant l'accord : le panneau ne promet plus rien que le
    // moteur ne fasse — et il NOMME le réglage qu'il contredit (`modellWirkung`
    // reste lisible, sinon on ne saurait plus que la catégorie est réglée
    // « pauschal » et qu'aucune position ne s'en sert).
    const modell = kostenmodell(W.stat.einstellungen);
    const inv = kostenInventar({ kostenPositionen: W.kostenPositionen,
      einstellungen: W.stat.einstellungen, periode: "jahr", ankerIso: ANKER })
      .filter((x) => x.anzahl > 0);
    expect(inv.filter((z) => z.wirkung.startsWith("pauschal")), "plus rien d'annoncé pauschal")
      .toEqual([]);
    // Les trois catégories qui mentaient sont toujours là, toujours réglées
    // « pauschal_tage » dans le modèle — et chacune dit que ses positions y
    // échappent, toutes autant qu'elles sont.
    const jeKat = Object.fromEntries(inv.map((z) => [z.kategorie, z]));
    for (const kat of ["fremdleistung", "kraftstoff", "unterkunft"]) {
      expect(jeKat[kat].wirkung, `${kat} · ce qui arrive vraiment`).toBe("direkt");
      expect(jeKat[kat].modellWirkung, `${kat} · le réglage de la catégorie`).toBe("pauschal_tage");
      expect(jeKat[kat].eigeneRegel, `${kat} · celles qui échappent au modèle`)
        .toBe(jeKat[kat].anzahl);
      expect(jeKat[kat].gemischt, `${kat} · unanimes, donc pas de mélange`).toBe(false);
    }
    expect(E2(["fremdleistung", "kraftstoff", "unterkunft"]
      .reduce((s, k) => s + jeKat[k].summe, 0)), "les mêmes euros qu'avant").toBe(4435);
    // …et TOUTES partent bien en direct dans le moteur.
    for (const kp of W.kostenPositionen) expect(wirkungFuer(kp, modell), kp.id).toBe("direkt");
    expect(W.rent.pauschal.gesamt, "pas un centime de Pauschal-Umlage").toBe(0);
  });
});
