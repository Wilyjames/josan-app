// ============================================================
//  VT-LNS · LE MOTEUR REND L'ORACLE, AU CENTIME
//
//  Les trois questions du cahier allégé (docs/AUTOPILOT/VT-LNS/CAHIER.md §1) :
//   ① Lohn calcule-t-il correctement toutes les situations ?
//   ② le Nachweis récupère-t-il et affiche-t-il toutes les cases possibles ?
//   ③ Statistik récupère-t-elle Lohnkosten, Kosten et Erlöse pour la
//      Rentabilität, agrégés par Baustelle, sans noms ni taux individuels ?
//
//  L'ORACLE (docs/AUTOPILOT/VT-LNS/ORAKEL.json) est DÉRIVÉ : chacun de ses
//  nombres a été lu dans les moteurs après avoir bâti le monde et rejoué le
//  calendrier. Ce banc le RE-DEMANDE aux moteurs et le compare au centime.
//
//  LA RÈGLE DU CENTIME, celle qui compte : le Lohn de chantier agrégé par
//  Baustelle (décision 4 — par mois et par ligne de Lohnart) doit être
//  IDENTIQUE, sans un centime d'écart, au Lohn de chantier agrégé par homme.
//  C'est le §17 du cahier (« Lohn → Statistik ») et son §20.
//
//  UN DÉFAUT TROUVÉ garde son assertion et se déclare `it.fails` : vert tant
//  que le défaut est là, rouge le jour où quelqu'un le répare. Les cinq
//  BEFUNDE sont dans docs/AUTOPILOT/VT-LNS/BEFUNDE.jsonl.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { vi } from "vitest";
import { readFileSync } from "node:fs";
import { sGet } from "../../../lib/storage.js";
import { allEinsaetze } from "../../../lib/woche.js";
import { dayDate } from "../../../lib/dates.js";
import { normFin, buildGeld } from "../../../lib/geld.js";
import { planungRepository } from "../../../data/repositories/planung.js";
import { berechneLohnMonat, mitAbzuegen, abzuegeJeMitarbeiter, datevZeilen,
  csvMonat } from "../../../modules/lohn/logic.js";
import { kategorienAusDaten, nachweisMonat, nachweisSaetze,
  azkMerkKey } from "../../../modules/lohn/nachweis.js";
import { bueroLohnMonat } from "../../../modules/lohn/buero.js";
import { lohnAnomalien, lohnZeilenAus, lohnBlocker } from "../../../modules/lohn/pruefassistent.js";
import { baustellenBasis, rentabilitaetJeBaustelle, ct } from "../../../modules/statistik/logic.js";
import { abgeleiteteKosten } from "../../../modules/statistik/sammler.js";
import { statistikRepository } from "../../../modules/statistik/repository.js";
import { verwaltungRepository } from "../../../modules/verwaltung/repository.js";
import { sonstigeAntraegeRepository } from "../../../modules/antraege/repository.js";
import { bueroRepository } from "../../../modules/lohn/buero.js";
import { kraftstoffRepository } from "../../../modules/kraftstoff/repository.js";
import { weltBauen, stammdatenLesenNorm, DATENSATZ, baustelleName } from "./welt.js";
import { kalenderSpielen } from "./kalender.js";

const ORAKEL = JSON.parse(readFileSync(
  new URL("../../../../docs/AUTOPILOT/VT-LNS/ORAKEL.json", import.meta.url), "utf8"));
const MONATE = ["2026-09", "2026-10"];
const ANKER = new Date(2026, 9, 15);
const E2 = (x) => Math.round((+x || 0) * 100) / 100;

let W = null;

/** Le Lohn-Monat COMPLET d'un mois, tel que l'écran de la paie le construit :
 *  les Einsätze, les catégories payées, puis les retenues. */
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
const zeile = (res, id) => res.rows.find((A) => A.maId === id);

/** Le Nachweis CHANTIER d'un homme et d'un mois, avec son Vormonat AZK
 *  chaîné (le NEU de septembre EST le Vormonat d'octobre). */
function nachweisKette(maId) {
  const ma = W.sd.mitarbeiter.find((x) => x.id === maId);
  let vormonat = ((W.merk[azkMerkKey(maId, "2026-09")] || {}).azkVormonat) || 0;
  const out = {};
  for (const monat of MONATE) {
    const kategorien = kategorienAusDaten({ monat, ma, antraege: W.antraege,
      schulungen: W.schulungen, einsaetze: W.einsaetze,
      feiertage: W.sd.zuschlaege.feiertage });
    const nw = nachweisMonat({ monat, name: ma.name, sd: W.sd, einsaetze: W.einsaetze,
      kategorien, azkVormonat: vormonat, ist: W.ist });
    out[monat] = nw;
    vormonat = nw.azk.neu;
  }
  return out;
}

beforeAll(async () => {
  vi.useFakeTimers({ now: new Date(2026, 8, 1), toFake: ["Date"] });
  const welt = await weltBauen();
  await kalenderSpielen("2026-10-31");
  const index = await planungRepository.listWeeks();
  const weeks = [];
  for (const tag of index || []) weeks.push(await planungRepository.readWeek(tag));
  const sd = await stammdatenLesenNorm();
  const data = { weeks, stammdaten: sd };
  const einsaetze = allEinsaetze(data)
    .map((e) => ({ ...e, date: dayDate(e.monday, e.tag) })).filter((e) => e.date);
  const u = await verwaltungRepository.uebersicht();
  W = {
    welt, weeks, sd, data, einsaetze,
    ist: await sGet("state:ist", {}),
    konfig: await sGet("state:lohnkonfig", {}),
    merk: await sGet("state:nachweis", {}),
    antraege: await sGet("state:antraege", []),
    sonstige: (await sonstigeAntraegeRepository.uebersicht()).antraege || [],
    schulungen: u.schulungen || [],
    uebersichtV: u,
    buero: await bueroRepository.liste(),
    fin: normFin(await sGet("state:finanzen", null)),
  };
  W.geld = buildGeld(W.data, W.fin, { ist: W.ist, fuelwk: {} });
  W.monat = { "2026-09": await lohnMonat("2026-09"), "2026-10": await lohnMonat("2026-10") };
}, 60000);

afterAll(() => vi.useRealTimers());

// ============================================================
//  ① LOHN — toutes les situations
// ============================================================
describe("① Lohn · le Lohn de CHANTIER par homme est celui du cahier §8, au centime", () => {
  it("NW01 6.800,00 · NW02 5.900,00 · NW03 5.300,00 — 18.000,00 € en tout", () => {
    const par = {};
    for (const monat of MONATE) {
      for (const A of W.monat[monat].rows) {
        // Le Lohn de CHANTIER = Grundlohn + Zuschläge, sans les absences payées :
        // ce sont les seules lignes qui portent une Baustelle (décision 29).
        par[A.maId] = E2((par[A.maId] || 0) + A.grund + A.zuschlagSum);
      }
    }
    expect(par.nw01).toBe(ORAKEL.lohn_einsatz_je_mitarbeiter.NW01);
    expect(par.nw02).toBe(ORAKEL.lohn_einsatz_je_mitarbeiter.NW02);
    expect(par.nw03).toBe(ORAKEL.lohn_einsatz_je_mitarbeiter.NW03);
    expect(E2(par.nw01 + par.nw02 + par.nw03)).toBe(18000);
  });

  it("le Brutto complet ajoute les absences PAYÉES — et le Teilzeit n'est pas payé malade (n°64)", () => {
    for (const [id, o] of Object.entries({ nw01: ORAKEL.lohn_brut_je_mitarbeiter.NW01,
      nw02: ORAKEL.lohn_brut_je_mitarbeiter.NW02, nw03: ORAKEL.lohn_brut_je_mitarbeiter.NW03 })) {
      for (const monat of MONATE) expect(zeile(W.monat[monat], id).brutto, `${id} ${monat}`).toBe(o[monat]);
    }
    // NW03 est Teilzeit : son Krank de septembre est DOCUMENTÉ à 0,00 €.
    const A = zeile(W.monat["2026-09"], "nw03");
    expect(A.katJe.krank.stunden).toBe(8);
    expect(A.katJe.krank.bezahlt).toBe(false);
    expect(A.katJe.krank.summe).toBe(0);
    // …pendant que NW02, Vollzeit, est payé malade le même mois.
    const B = zeile(W.monat["2026-09"], "nw02");
    expect(B.katJe.krank.bezahlt).toBe(true);
    expect(B.katJe.krank.summe).toBe(128);
  });

  it("les Abzüge réduisent l'AUSZAHLUNG et jamais les Lohnkosten — deux lignes 2000 pour NW01", () => {
    const sept = W.monat["2026-09"];
    expect(zeile(sept, "nw01").abzuege).toBe(325);
    expect(zeile(sept, "nw01").auszahlung).toBe(ORAKEL.auszahlung.NW01["2026-09"]);
    expect(zeile(sept, "nw02").abzuege).toBe(200);
    expect(zeile(sept, "nw03").abzuege).toBe(40);
    // DEUX lignes de Lohnart 2000, deux motifs distincts (S52).
    const z2000 = datevZeilen(sept, W.sd).filter((z) => z.lohnart === 2000 && z.name.startsWith("NW01"));
    expect(z2000).toHaveLength(2);
    expect(z2000.map((z) => z.betrag).sort((a, b) => a - b)).toEqual([-300, -25]);
    expect(z2000.map((z) => z.bezeichnung).join(" | ")).toMatch(/Vorschuss/);
    expect(z2000.map((z) => z.bezeichnung).join(" | ")).toMatch(/Kraftstoff/);
  });

  it("la somme du fichier DATEV EST l'euro versé — pour les six lignes du monde", () => {
    for (const monat of MONATE) {
      const res = W.monat[monat];
      const zeilen = datevZeilen(res, W.sd);
      for (const A of res.rows) {
        const somme = E2(zeilen.filter((z) => z.name === A.name).reduce((s, z) => s + z.betrag, 0));
        expect(somme, `${A.name} ${monat}`).toBe(A.auszahlung);
      }
    }
  });

  it("le CSV du mois se referme : Brutto − Abzüge = Auszahlung", () => {
    const txt = csvMonat(W.monat["2026-09"], W.sd);
    for (const m of DATENSATZ.mitarbeiter) {
      const c = txt.split("\n").find((l) => l.includes(m.name)).split(";");
      expect(E2(+c[7] - +c[8] + +c[10]), m.name).toBe(+c[9]);
    }
  });

  it("la paie du BÜRO est une SECONDE paie (décision 29) — au Grundlohn nu, à côté", () => {
    for (const monat of MONATE) {
      const bl = bueroLohnMonat(W.buero, W.sd, monat, {});
      for (const m of DATENSATZ.mitarbeiter)
        expect(E2(bl[m.id].betrag), `${m.name} ${monat}`).toBe(ORAKEL.buero_lohn[monat][m.id.toUpperCase()]);
    }
    // Les heures de Büro n'entrent JAMAIS dans le Brutto du chantier.
    for (const monat of MONATE)
      for (const A of W.monat[monat].rows)
        expect(A.katJe.buero, `${A.name} ${monat} : du Büro dans la paie chantier`).toBeUndefined();
  });

  it("la Schicht sans taux BLOQUE la clôture — son compteur la nomme", () => {
    const sept = W.monat["2026-09"];
    expect(zeile(sept, "nw03").ohneSatz, "septembre : la Schicht 400 du 02.09").toBe(1);
    expect(zeile(W.monat["2026-10"], "nw03").ohneSatz, "octobre : trois de plus").toBe(3);
    const blocker = lohnBlocker(sept, lohnAnomalien(
      lohnZeilenAus({ res: sept, sd: W.sd }), null, "2026-09-30"));
    expect(blocker.ohneSatz).toBe(1);
    expect(blocker.gesamt).toBeGreaterThan(0);
    expect(blocker.namen).toContain("NW03 Cezary Nowak");
  });
});

// ============================================================
//  ② NACHWEIS — toutes les cases
// ============================================================
describe("② Nachweis · les cases du gabarit sont remplies, et le taux FZ se LIT", () => {
  it("le pourcentage FZ n'est pas écrit ici : il vient de la règle active", () => {
    const s = nachweisSaetze(W.sd);
    const regel = W.sd.zuschlaege.regeln.find((r) => r.typ === "feiertag" && r.aktiv);
    expect(s.fz).toBe(Number(regel.proz));
    expect(s.nz).toBe(Number(W.sd.zuschlaege.regeln.find((r) => r.typ === "nacht" && r.aktiv).proz));
    // Le gabarit PDF dit 100 % ; la maison dit autre chose, et c'est elle qui paie.
    expect(s.fz).not.toBe(100);
  });

  it("la Schicht du 03.10 remplit TROIS colonnes à la fois : NZ, SZ et FZ", () => {
    const nw = nachweisKette("nw01")["2026-10"];
    const z = nw.zeilen.find((x) => x.datum === "2026-10-03");
    expect(z, "la nuit du férié doit exister").toBeTruthy();
    expect(z.von).toBe("22:00");
    expect(z.bis).toBe("06:00");
    expect(z.nz).toBeGreaterThan(0);
    expect(z.fz).toBeGreaterThan(0);
    expect(z.sz, "le dimanche 04.10 commence à minuit, dans la MÊME Schicht").toBeGreaterThan(0);
    expect(E2(nw.lohnkosten.zuschlaege.fz.summe)).toBe(ORAKEL.zuschlaege_je_monat["2026-10"].NW01.Feiertagszuschlag);
    expect(E2(nw.lohnkosten.zuschlaege.sz.summe)).toBe(ORAKEL.zuschlaege_je_monat["2026-10"].NW01.Sonntagszuschlag);
    expect(E2(nw.lohnkosten.zuschlaege.nz.summe)).toBe(ORAKEL.zuschlaege_je_monat["2026-10"].NW01.Nachtzuschlag);
  });

  it("le damier compte les treize codes ET les catégories — et sa somme ferme (contrôle n° 1)", () => {
    const codes = new Set();
    for (const m of DATENSATZ.mitarbeiter) {
      const kette = nachweisKette(m.id);
      for (const monat of MONATE) {
        const nw = kette[monat];
        expect(nw.kontrollen.zeilenGleichZaehler, `${m.name} ${monat} : le damier ne ferme pas`).toBe(true);
        expect(nw.kontrollen.keinZusatzAufKategorien,
          "aucun Funktionszusatz sur une heure de maladie").toBe(true);
        for (const [code, std] of Object.entries(nw.zaehler.funktionen)) if (std > 0) codes.add(code);
      }
    }
    expect(codes.size, "les treize codes doivent apparaître au damier").toBe(13);
  });

  it("les catégories du cahier §4 sont toutes documentées sur le Nachweis de NW01", () => {
    const sept = nachweisKette("nw01")["2026-09"];
    expect(sept.zaehler.kategorien.krank).toBe(8);
    expect(sept.zaehler.kategorien.urlaub).toBe(8);
    expect(sept.zaehler.kategorien.up).toBe(8);
    // …et le Büro n'y est PAS : il a son propre document (n°143 / décision 29).
    expect(sept.zaehler.kategorien.buero).toBe(0);
    expect(sept.lohnkosten.vma).toBe(ORAKEL.vma["2026-09"].NW01);
  });

  it("la chaîne AZK traverse les deux mois : le NEU de septembre EST le Vormonat d'octobre", () => {
    for (const m of DATENSATZ.mitarbeiter) {
      const kette = nachweisKette(m.id);
      const o = ORAKEL.azk[m.id.toUpperCase()];
      for (const monat of MONATE) {
        const a = kette[monat].azk;
        expect(a.soll, `${m.name} ${monat} soll`).toBe(o[monat].soll);
        expect(E2(a.ist), `${m.name} ${monat} ist`).toBe(o[monat].ist);
        expect(E2(a.vormonat), `${m.name} ${monat} vormonat`).toBe(o[monat].vormonat);
        expect(E2(a.aufbau), `${m.name} ${monat} aufbau`).toBe(o[monat].aufbau);
        expect(E2(a.neu), `${m.name} ${monat} neu`).toBe(o[monat].neu);
      }
      expect(E2(kette["2026-09"].azk.neu), "le report d'un mois à l'autre")
        .toBe(E2(kette["2026-10"].azk.vormonat));
    }
  });

  it("le Ist tranché remplace le plan sur les DEUX documents (n°275)", () => {
    const nw = nachweisKette("nw01")["2026-09"];
    const z = nw.zeilen.find((x) => x.datum === "2026-09-09");
    expect([z.von, z.bis], "le Stundenzettel imprime l'heure RÉELLE").toEqual(["08:00", "13:00"]);
    expect(z.std, "5 h brutes − 30 min de pause").toBe(4.5);
    const e = W.einsaetze.find((x) => x.name.startsWith("NW01") && x.id in W.ist);
    expect(e.uhrzeit, "…et le plan disait autre chose").toBe("06:00-14:00");
  });

  it("quatre des six Nachweise disent EXACTEMENT le Brutto de la paie", () => {
    const gleich = [];
    for (const m of DATENSATZ.mitarbeiter) {
      const kette = nachweisKette(m.id);
      for (const monat of MONATE) {
        if (E2(kette[monat].lohnkosten.stdUndZulagen) === zeile(W.monat[monat], m.id).brutto)
          gleich.push(`${m.id}|${monat}`);
      }
    }
    expect(gleich.sort()).toEqual(["nw01|2026-09", "nw01|2026-10", "nw02|2026-09"]);
  });
});

// ============================================================
//  ③ STATISTIK — la Rentabilität des Baustellen
// ============================================================
describe("③ Statistik · le Lohn de chantier arrive AU CENTIME, agrégé et anonyme", () => {
  it("LA RÈGLE DU CENTIME — par Baustelle = par homme, sans un centime d'écart", () => {
    const bs = baustellenBasis({ einsaetze: W.geld.all, lohnBy: W.geld.lohnBy, fuelBy: {},
      erloes: W.geld.erloes, lohnTeile: W.geld.lohnTeileBy, periode: "jahr", ankerIso: ANKER });
    for (const b of DATENSATZ.baustellen)
      expect(bs.get(b.name).lohnCt, b.name).toBe(ct(ORAKEL.lohn_chantier_je_baustelle[b.key]));
    const parBaustelle = [...bs.values()].reduce((s, r) => s + r.lohnCt, 0);
    const parMann = MONATE.reduce((s, monat) => s + W.monat[monat].rows
      .reduce((t, A) => t + ct(A.grund) + ct(A.zuschlagSum), 0), 0);
    expect(parBaustelle, "la Statistik et la paie doivent dire le même euro").toBe(parMann);
    expect(parBaustelle).toBe(1800000);
  });

  it("le Statistiker ne reçoit ni nom ni taux — seulement la masse par chantier", () => {
    const bs = baustellenBasis({ einsaetze: W.geld.all, lohnBy: W.geld.lohnBy, fuelBy: {},
      erloes: W.geld.erloes, lohnTeile: W.geld.lohnTeileBy, periode: "jahr", ankerIso: ANKER });
    for (const r of bs.values()) {
      const champs = Object.keys(r).filter((k) => !k.startsWith("_"));
      for (const nom of DATENSATZ.mitarbeiter.map((m) => m.name))
        expect(JSON.stringify(champs), nom).not.toContain(nom);
      expect(champs).not.toContain("satz");
      expect(champs).not.toContain("mitarbeiter");
    }
  });

  it("la Rentabilität du cahier §15 : Kosten et Ergebnis au centime", () => {
    const r = W.rent || (W.rent = rentabilitaet());
    for (const b of DATENSATZ.baustellen) {
      const z = r.zeilen.find((x) => x.baustelle === b.name);
      const o = ORAKEL.statistik[b.key];
      expect(E2(z.lohn), `${b.name} lohn`).toBe(o.lohn);
      expect(E2(z.kraftstoff), `${b.name} kraftstoff`).toBe(o.kraftstoff);
      expect(E2(z.material), `${b.name} material`).toBe(o.material);
      expect(E2(z.kosten), `${b.name} kosten`).toBe(o.kosten);
    }
    expect(E2(r.summe.kosten), "24.100 € de Kosten (cahier §14)").toBe(24100);
    expect(E2(r.summe.lohn)).toBe(18000);
    expect(E2(r.summe.kraftstoff)).toBe(1800);
    expect(E2(r.summe.material)).toBe(1600);
    expect(E2(r.summe.unterkunft)).toBe(1700);
    expect(r.summe.pauschalUmlage, "rien ne part en pauschal : tout est direct").toBe(0);
  });

  it("une modification du Lohn se retrouve DANS la Statistik (cahier §17)", () => {
    // On retire une Schicht de NW01 sur B01 : le chantier doit maigrir d'autant.
    const avant = baustellenBasis({ einsaetze: W.geld.all, lohnBy: W.geld.lohnBy, fuelBy: {},
      erloes: W.geld.erloes, lohnTeile: W.geld.lohnTeileBy, periode: "jahr", ankerIso: ANKER })
      .get(baustelleName("NW-B01")).lohnCt;
    const opfer = W.geld.all.find((e) => e.name.startsWith("NW01")
      && e.baustelle === baustelleName("NW-B01") && W.geld.lohnTeileBy[e.id]);
    const teile = { ...W.geld.lohnTeileBy };
    const weg = teile[opfer.id];
    delete teile[opfer.id];
    const lohnBy = { ...W.geld.lohnBy }; delete lohnBy[opfer.id];
    const nach = baustellenBasis({ einsaetze: W.geld.all, lohnBy, fuelBy: {},
      erloes: W.geld.erloes, lohnTeile: teile, periode: "jahr", ankerIso: ANKER })
      .get(baustelleName("NW-B01")).lohnCt;
    const verloren = ct(weg.grund) + (weg.zu || []).reduce((s, z) => s + ct(z.eur), 0);
    expect(avant - nach, "l'euro retiré de la paie est l'euro retiré du chantier")
      .toBe(verloren);
    expect(verloren).toBeGreaterThan(0);
  });

  it("une Fremdleistung de 3.000 € fait basculer B03 en DÉFICIT (cahier §16)", () => {
    const base = W.rent || (W.rent = rentabilitaet());
    const b03 = base.zeilen.find((x) => x.baustelle === baustelleName("NW-B03"));
    expect(b03.gewinn, "avant : rentable").toBeGreaterThan(0);
    const extra = { id: "vt-fremd-b03", kategorie: DATENSATZ.fremdleistung_test.kategorie,
      bezeichnung: DATENSATZ.fremdleistung_test.bezeichnung,
      betrag: DATENSATZ.fremdleistung_test.betrag, datum: "2026-10-31",
      baustelle: baustelleName("NW-B03"), wirkung: "direkt", eigen: true };
    const mit = rentabilitaet([extra]);
    const nach = mit.zeilen.find((x) => x.baustelle === baustelleName("NW-B03"));
    expect(E2(nach.kosten)).toBe(9900);
    expect(nach.gewinn, "après : déficitaire").toBeLessThan(0);
    expect(E2(nach.gewinn)).toBe(E2(nach.erloes - 9900));
    expect(mit.summe.defizitaer).toBe(1);
    // …et la position temporaire n'a rien laissé dans le monde.
    const encore = W.rent.zeilen.find((x) => x.baustelle === baustelleName("NW-B03"));
    expect(E2(encore.kosten), "la simulation ne touche pas les vraies données").toBe(6900);
  });
});

/** La Rentabilität du monde, avec (optionnellement) des positions en plus. */
function rentabilitaet(extra = []) {
  const stat = W.statCache || (W.statCache = { zuordnungen: {}, einstellungen: {} });
  const kostenPositionen = [...W.kostenPositionen, ...extra];
  return rentabilitaetJeBaustelle({ einsaetze: W.geld.all, lohnBy: W.geld.lohnBy, fuelBy: {},
    erloes: W.geld.erloes, lohnTeile: W.geld.lohnTeileBy, kostenPositionen,
    decisions: stat.zuordnungen, periode: "jahr", ankerIso: ANKER,
    einstellungen: stat.einstellungen });
}

beforeAll(async () => {
  const stat = await statistikRepository.uebersicht();
  W.statCache = stat;
  W.kostenPositionen = [
    ...abgeleiteteKosten({ material: await sGet("state:material", {}),
      fuelreq: await sGet("state:fuelreq", {}), verwaltung: W.uebersichtV,
      fuhrpark: await sGet("state:fuhrpark", {}), unterkunft: await sGet("state:unterkunft", {}),
      mitarbeiter: W.sd.mitarbeiter }),
    ...(W.uebersichtV.kostenPositionen || []),
    ...(stat.eigeneKosten || []),
  ];
});

// ============================================================
//  LES CINQ BEFUNDE — l'attendu est GARDÉ, le banc se déclare `it.fails`.
//  Vert tant que le défaut est là ; rouge le jour où quelqu'un le répare.
// ============================================================
describe("BEFUNDE — ce que le monde a mis au jour", () => {
  it.fails("BEFUND LNS-001 — l'Erlös d'une Rechnung se disperse au centime dans la Statistik", () => {
    const bs = baustellenBasis({ einsaetze: W.geld.all, lohnBy: W.geld.lohnBy, fuelBy: {},
      erloes: W.geld.erloes, lohnTeile: W.geld.lohnTeileBy, periode: "jahr", ankerIso: ANKER });
    // `baustellenBasis` arrondit la part de CHAQUE Einsatz : la somme des parts
    // n'est plus le montant facturé. Attendu : la facture, au centime.
    for (const b of DATENSATZ.baustellen)
      expect(bs.get(b.name).erloesCt, b.name).toBe(ct(ORAKEL.erloes_soll[b.key]));
  });

  it("…et voici l'écart, mesuré : 41.000,07 € rendus pour 41.000,00 € facturés", () => {
    const bs = baustellenBasis({ einsaetze: W.geld.all, lohnBy: W.geld.lohnBy, fuelBy: {},
      erloes: W.geld.erloes, lohnTeile: W.geld.lohnTeileBy, periode: "jahr", ankerIso: ANKER });
    const total = [...bs.values()].reduce((s, r) => s + r.erloesCt, 0);
    expect(total).toBe(ct(ORAKEL.statistik.summe.erloes));
    expect(total - ct(41000), "sept centimes nés de rien").toBe(7);
  });

  it.fails("BEFUND LNS-002 — le Nachweis ignore un taux EXPLICITE par fonction", () => {
    // La paie lit `rateFor`, qui donne la priorité à `l["400 ATWS B"] = 0` ;
    // le Nachweis compose sur `lohnRec.std` et paie des heures que personne
    // ne verse. Attendu : les deux documents disent le même euro.
    const kette = nachweisKette("nw03");
    for (const monat of MONATE)
      expect(E2(kette[monat].lohnkosten.stdUndZulagen), `NW03 ${monat}`)
        .toBe(zeile(W.monat[monat], "nw03").brutto);
  });

  it("…et voici l'écart, mesuré : 126,00 € en septembre, 378,01 € en octobre", () => {
    const kette = nachweisKette("nw03");
    expect(E2(kette["2026-09"].lohnkosten.stdUndZulagen - zeile(W.monat["2026-09"], "nw03").brutto))
      .toBe(126);
    expect(E2(kette["2026-10"].lohnkosten.stdUndZulagen - zeile(W.monat["2026-10"], "nw03").brutto))
      .toBe(378.01);
  });

  it.fails("BEFUND LNS-003 — le contrôle n° 3 du Nachweis crie sur une chaîne AZK juste", () => {
    for (const m of DATENSATZ.mitarbeiter) {
      const kette = nachweisKette(m.id);
      for (const monat of MONATE)
        expect(kette[monat].kontrollen.azkKette, `${m.name} ${monat}`).toBe(true);
    }
  });

  it("…et la chaîne est pourtant juste au centième — c'est le flottant qui ment", () => {
    const nw = nachweisKette("nw01")["2026-10"];
    expect(nw.kontrollen.azkKette).toBe(false);
    const a = nw.azk;
    expect(E2(a.neu), "arrondie, la chaîne se referme").toBe(E2(a.vormonat + a.aufbau - a.abbau));
    expect(a.neu === E2(a.vormonat + a.aufbau - a.abbau), "…mais brute, non").toBe(false);
  });

  it.fails("BEFUND LNS-004 — le Stundenzettel de NW02 en octobre perd un centime", () => {
    expect(E2(nachweisKette("nw02")["2026-10"].lohnkosten.stdUndZulagen))
      .toBe(zeile(W.monat["2026-10"], "nw02").brutto);
  });

  it("…et voici le centime : 3.367,54 € imprimés contre 3.367,55 € versés", () => {
    expect(E2(nachweisKette("nw02")["2026-10"].lohnkosten.stdUndZulagen)).toBe(3367.54);
    expect(zeile(W.monat["2026-10"], "nw02").brutto).toBe(3367.55);
  });

  it.fails("BEFUND LNS-005 — le VMA ne sort par aucune porte de la paie", () => {
    // Attendu : ce que le Stundenzettel annonce, une porte de sortie le porte.
    const vmaNachweis = E2(MONATE.reduce((s, monat) => s
      + DATENSATZ.mitarbeiter.reduce((t, m) => t + nachweisKette(m.id)[monat].lohnkosten.vma, 0), 0));
    const vmaDatev = E2(MONATE.reduce((s, monat) => s
      + datevZeilen(W.monat[monat], W.sd)
        .filter((z) => /VMA|Verpflegung/i.test(String(z.bezeichnung || "")))
        .reduce((t, z) => t + z.betrag, 0), 0));
    expect(vmaDatev, "910,00 € annoncés au Mitarbeiter").toBe(vmaNachweis);
  });

  it("…et voici la mesure : 910,00 € au Nachweis, 0,00 € au DATEV et au CSV", () => {
    const vmaNachweis = E2(MONATE.reduce((s, monat) => s
      + DATENSATZ.mitarbeiter.reduce((t, m) => t + nachweisKette(m.id)[monat].lohnkosten.vma, 0), 0));
    expect(vmaNachweis).toBe(910);
    for (const monat of MONATE) {
      expect(datevZeilen(W.monat[monat], W.sd).some((z) => /VMA|Verpflegung/i.test(String(z.bezeichnung || "")))).toBe(false);
      expect(csvMonat(W.monat[monat], W.sd)).not.toMatch(/VMA/i);
    }
  });

  it.fails("BEFUND LNS-006 — la règle « abwesend_mit_stunden » est DORMANTE : personne n'écrit son champ", () => {
    // Le cahier §10 pose l'anomalie de NW02 : Krankmeldung approuvée ET 9 h
    // travaillées le 17.09. Le Prüfassistent a la règle qu'il faut (④,
    // sévérité « hoch », donc bloquante) — mais elle lit `z.abwesend`, un
    // champ que `lohnZeilenAus`, son unique producteur, ne pose JAMAIS.
    // Attendu : l'anomalie remonte.
    const anomalien = lohnAnomalien(lohnZeilenAus({ res: W.monat["2026-09"], sd: W.sd }),
      null, "2026-09-30");
    expect((anomalien || []).map((a) => a.typ)).toContain("abwesend_mit_stunden");
  });

  it("…et voici pourquoi : le champ `abwesend` n'existe sur aucune ligne produite", () => {
    const zeilen = lohnZeilenAus({ res: W.monat["2026-09"], sd: W.sd });
    expect(zeilen).toHaveLength(3);
    for (const z of zeilen) expect(z.abwesend, `${z.name}`).toBeUndefined();
    // Le fait, lui, est bien là : le 17.09 porte à la fois un Krank approuvé
    // et des heures — c'est exactement ce que la règle devrait voir.
    const krank = W.antraege.find((a) => a.typ === "krank" && a.name.startsWith("NW02"));
    expect(krank.status).toBe("genehmigt");
    const zeileNW02 = zeilen.find((z) => z.maId === "nw02");
    expect(zeileNW02.schichten.some((s) => s.datum === krank.von && +s.stunden > 0)).toBe(true);
  });
});
