import "../../_ln-abgleich-aus.js";   // LN-ABGLEICH 04.11.2026 : Orakel auf der Rechnung vor dem Abgleich geeicht — Stichtag « aus » (vor allen anderen Importen)
// 28.10.2026 · EXT-06b · E06-4 (Inhaber-Entscheid, Koordinator #10) — les fichiers de paie écrivent désormais Dezimalkomma + CRLF : découpe des lignes (/\r?\n/), littéraux décimaux et lecture des nombres nachgezogen ; aucune zusicherung retirée ni affaiblie.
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
/** `sd` (05.09.2026, BEFUND LNS-005) : le MÊME monde relu sous un autre régime
 *  de paie. Rien n'est rebâti — mêmes Schichten, mêmes Anträge, mêmes
 *  retenues : seule la règle change, et c'est exactement ce qu'un réglage doit
 *  pouvoir faire. Sans argument, les Stammdaten du monde, comme avant. */
async function lohnMonat(monat, sd = null) {
  const SD = sd || W.sd;
  const kats = new Map();
  for (const m of DATENSATZ.mitarbeiter) {
    const ma = SD.mitarbeiter.find((x) => x.id === m.id);
    kats.set(ma.name, kategorienAusDaten({ monat, ma, antraege: W.antraege,
      schulungen: W.schulungen, einsaetze: W.einsaetze,
      feiertage: SD.zuschlaege.feiertage }));
  }
  const res = berechneLohnMonat({ einsaetze: W.einsaetze, sd: SD, konfig: W.konfig,
    ist: W.ist, monat, kategorienJeMa: kats });
  const kraftstoff = await kraftstoffRepository.lohnabzuege(monat);
  return mitAbzuegen(res, abzuegeJeMitarbeiter({ antraege: W.sonstige, kraftstoff, monat }));
}
const zeile = (res, id) => res.rows.find((A) => A.maId === id);

/** Le Nachweis CHANTIER d'un homme et d'un mois, avec son Vormonat AZK
 *  chaîné (le NEU de septembre EST le Vormonat d'octobre). */
/** `sd` / `vmaAus` — BEFUND LNS-005 : le même document sous un autre régime,
 *  et sa ligne VMA LUE DE LA PAIE (`vmaAus[monat]` = l'euro de la ligne du
 *  mois pour cet homme). Le document ne la recalcule alors pas : il recopie
 *  ce que la fiche verse, ce qui est la seule façon de tenir « Lohn →
 *  Nachweis : identique » par construction. */
function nachweisKette(maId, sd = null, vmaAus = null) {
  const SD = sd || W.sd;
  const ma = SD.mitarbeiter.find((x) => x.id === maId);
  let vormonat = ((W.merk[azkMerkKey(maId, "2026-09")] || {}).azkVormonat) || 0;
  const out = {};
  for (const monat of MONATE) {
    const kategorien = kategorienAusDaten({ monat, ma, antraege: W.antraege,
      schulungen: W.schulungen, einsaetze: W.einsaetze,
      feiertage: SD.zuschlaege.feiertage });
    const nw = nachweisMonat({ monat, name: ma.name, sd: SD, einsaetze: W.einsaetze,
      kategorien, azkVormonat: vormonat, ist: W.ist,
      vmaAusLohn: vmaAus ? vmaAus[monat] : null });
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
    // 22.10.2026, ordre de Proprietaire (« il doit par jour travailler 8 heures au
    // moins ») : l'oracle d'octobre porte depuis le Stichtag le plancher
    // (Lohnart 1006) — relu dans le moteur, voir la note de l'ORAKEL.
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

  it("les Abzüge réduisent l'AUSZAHLUNG et jamais les Lohnkosten — une ligne 2000, deux motifs à l'écran", () => {
    const sept = W.monat["2026-09"];
    expect(zeile(sept, "nw01").abzuege).toBe(325);
    expect(zeile(sept, "nw01").auszahlung).toBe(ORAKEL.auszahlung.NW01["2026-09"]);
    expect(zeile(sept, "nw02").abzuege).toBe(200);
    expect(zeile(sept, "nw03").abzuege).toBe(40);
    // 06.09.2026 — RESSERRÉ PAR LA DÉCISION 2 DE PROPRIETAIRE (« Lohnart 2000
    // unique au DATEV — une ligne, doctrine n°113 tient ; le cahier se
    // corrige »). Ce pas exigeait les DEUX lignes 2000 décrites par le cahier
    // S52 ; la décision tranche pour le FICHIER, qui garde sa ligne unique et
    // sa somme. Ce que S52 protège — savoir laquelle des deux retenues on
    // conteste — est mesuré juste en dessous, là où il vit désormais : sur la
    // ligne du mois, donc à l'écran du Lohn-Monat.
    const z2000 = datevZeilen(sept, W.sd).filter((z) => z.lohnart === 2000 && z.name.startsWith("NW01"));
    expect(z2000, "décision 2 : une ligne par homme et par mois").toHaveLength(1);
    expect(z2000[0].betrag).toBe(-325);
    expect(z2000[0].bezeichnung).toBe("Abzuege (Vorschuss/Kraftstoff)");
    // Le détail des deux décisions, avec leurs deux motifs — 300,00 € de
    // Vorschuss et 25,00 € de carburant, jamais fondus l'un dans l'autre.
    const pos = zeile(sept, "nw01").abzugPositionen;
    expect(pos, "deux décisions distinctes").toHaveLength(2);
    expect(pos.map((p) => E2(p.betrag)).sort((a, b) => a - b)).toEqual([25, 300]);
    expect(pos.map((p) => p.bezeichnung).join(" | ")).toMatch(/Vorschuss/);
    expect(pos.map((p) => p.bezeichnung).join(" | ")).toMatch(/Kraftstoff/);
    expect(E2(pos.reduce((s, p) => s + p.betrag, 0))).toBe(325);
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
      const c = txt.split(/\r?\n/).find((l) => l.includes(m.name)).split(";");
      expect(E2(+c[7].replace(",", ".") - +c[8].replace(",", ".") + +c[10].replace(",", ".")), m.name).toBe(+c[9].replace(",", "."));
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

  it("les SIX Nachweise disent EXACTEMENT le Brutto de la paie", () => {
    // RESSERRÉ le 05.09 au soir : ce banc nommait les trois documents qui
    // tombaient juste et laissait les trois autres à leurs BEFUNDE (LNS-002 et
    // LNS-004). Les deux défauts réparés, il n'y a plus de liste à tenir — le
    // critère ① du §20 vaut pour les six, ou il ne vaut pour aucun.
    // 22.10.2026, ordre de Proprietaire : depuis le Stichtag, le Brutto porte AUSSI
    // le plancher de 8 h (Lohnart 1006) — et le document le NOMME dans sa
    // propre ligne (`lohnkosten.mindest`). Le critère ① s'étend : imprimé
    // (stdUndZulagen + plancher) = versé, toujours pour les six.
    const gleich = [];
    for (const m of DATENSATZ.mitarbeiter) {
      const kette = nachweisKette(m.id);
      for (const monat of MONATE) {
        const lk = kette[monat].lohnkosten;
        if (E2(lk.stdUndZulagen + (lk.mindest || 0)) === zeile(W.monat[monat], m.id).brutto)
          gleich.push(`${m.id}|${monat}`);
      }
    }
    expect(gleich.sort()).toEqual(["nw01|2026-09", "nw01|2026-10", "nw02|2026-09",
      "nw02|2026-10", "nw03|2026-09", "nw03|2026-10"]);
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
    // RESSERRÉ (BEFUND LNS-009, réparé le 05.09 au soir). Le cahier §14 chiffre
    // 24.100 € parce qu'il porte au chantier l'AVANCE de carburant libérée ;
    // depuis la réparation, le chantier porte le Tankbeleg CONTRÔLÉ et les
    // 65,00 € non dépensés sont rentrés en caisse par la Lohnart 2000. Le banc
    // garde le nombre du cahier À CÔTÉ de celui qui l'a remplacé : l'écart est
    // nommé, il n'est pas effacé.
    expect(E2(r.summe.kosten), "24.100 € du cahier §14 − 65,00 € rendus").toBe(24035);
    expect(E2(r.summe.kosten + 65), "…et les 65,00 € se retrouvent au centime").toBe(24100);
    expect(E2(r.summe.lohn)).toBe(18000);
    expect(E2(r.summe.kraftstoff), "l'avance 1.800,00 € moins 65,00 € rendus").toBe(1735);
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
    // RESSERRÉ (BEFUND LNS-009, réparé le 05.09 au soir) : 6.900 € du cahier
    // moins les 40,00 € du Tankbeleg contrôlé de NW03, plus les 3.000 €.
    expect(E2(nach.kosten)).toBe(9860);
    expect(nach.gewinn, "après : déficitaire").toBeLessThan(0);
    expect(E2(nach.gewinn)).toBe(E2(nach.erloes - 9860));
    expect(mit.summe.defizitaer).toBe(1);
    // …et la position temporaire n'a rien laissé dans le monde.
    const encore = W.rent.zeilen.find((x) => x.baustelle === baustelleName("NW-B03"));
    expect(E2(encore.kosten), "la simulation ne touche pas les vraies données").toBe(6860);
    expect(E2(encore.kosten + 40), "les 40,00 € que LNS-009 a rendus à la caisse").toBe(6900);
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
  it("BEFUND LNS-001 — l'Erlös d'une Rechnung se disperse au centime dans la Statistik", () => {
    const bs = baustellenBasis({ einsaetze: W.geld.all, lohnBy: W.geld.lohnBy, fuelBy: {},
      erloes: W.geld.erloes, lohnTeile: W.geld.lohnTeileBy, periode: "jahr", ankerIso: ANKER });
    // `baustellenBasis` arrondit la part de CHAQUE Einsatz : la somme des parts
    // n'est plus le montant facturé. Attendu : la facture, au centime.
    for (const b of DATENSATZ.baustellen)
      expect(bs.get(b.name).erloesCt, b.name).toBe(ct(ORAKEL.erloes_soll[b.key]));
  });

  it("…et les sept centimes nés de rien sont refermés : 41.000,00 € des deux côtés", () => {
    // RESSERRÉ (BEFUND LNS-001, réparé le 05.09 au soir). Ce banc gardait
    // l'écart mesuré — 41.000,07 € rendus pour 41.000,00 € facturés, B01 +0,02,
    // B02 −0,02, B03 +0,07 — né d'un arrondi par Einsatz sur une répartition
    // qui est un prorata de MINUTES. Il garde maintenant la promesse qui l'a
    // remplacé : la somme des parts EST le montant réparti, chantier par
    // chantier et au total.
    const bs = baustellenBasis({ einsaetze: W.geld.all, lohnBy: W.geld.lohnBy, fuelBy: {},
      erloes: W.geld.erloes, lohnTeile: W.geld.lohnTeileBy, periode: "jahr", ankerIso: ANKER });
    const total = [...bs.values()].reduce((s, r) => s + r.erloesCt, 0);
    expect(total).toBe(ct(ORAKEL.statistik.summe.erloes));
    expect(total - ct(41000), "plus un centime né de rien").toBe(0);
    for (const b of DATENSATZ.baustellen)
      expect(bs.get(b.name).erloesCt, b.name).toBe(ct(ORAKEL.erloes_soll[b.key]));
  });

  it("BEFUND LNS-002 — le Nachweis ignore un taux EXPLICITE par fonction", () => {
    // La paie lit `rateFor`, qui donne la priorité à `l["400 ATWS B"] = 0` ;
    // le Nachweis compose sur `lohnRec.std` et paie des heures que personne
    // ne verse. Attendu : les deux documents disent le même euro.
    // (22.10 : + le plancher de 8 h, que le document nomme — critère ① étendu.)
    const kette = nachweisKette("nw03");
    for (const monat of MONATE)
      expect(E2(kette[monat].lohnkosten.stdUndZulagen + (kette[monat].lohnkosten.mindest || 0)), `NW03 ${monat}`)
        .toBe(zeile(W.monat[monat], "nw03").brutto);
  });

  it("…et l'écart de 126,00 € / 378,01 € est refermé : le document dit le Brutto de l'oracle", () => {
    // RESSERRÉ (BEFUND LNS-002, réparé le 05.09 au soir). Ce banc gardait
    // l'écart mesuré — 126,00 € en septembre, 378,01 € en octobre, imprimés sur
    // le Stundenzettel et versés par personne. Il garde maintenant la valeur
    // qui l'a remplacé, et elle vient de l'oracle : ce n'est pas seulement que
    // les deux documents s'accordent, c'est qu'ils s'accordent sur le nombre du
    // cahier.
    // (22.10 : l'imprimé compte avec son plancher nommé — l'oracle d'octobre
    // porte le plancher depuis le Stichtag, voir sa note.)
    const kette = nachweisKette("nw03");
    for (const monat of MONATE) {
      const lk = kette[monat].lohnkosten;
      expect(E2(lk.stdUndZulagen + (lk.mindest || 0) - zeile(W.monat[monat], "nw03").brutto),
        `NW03 ${monat} · écart`).toBe(0);
      expect(E2(lk.stdUndZulagen + (lk.mindest || 0)), `NW03 ${monat} · oracle`)
        .toBe(ORAKEL.lohn_brut_je_mitarbeiter.NW03[monat]);
    }
  });

  it("BEFUND LNS-003 — le contrôle n° 3 du Nachweis crie sur une chaîne AZK juste", () => {
    for (const m of DATENSATZ.mitarbeiter) {
      const kette = nachweisKette(m.id);
      for (const monat of MONATE)
        expect(kette[monat].kontrollen.azkKette, `${m.name} ${monat}`).toBe(true);
    }
  });

  it("…et le compte se tient au centième LÀ OÙ IL NAÎT, plus seulement chez son lecteur", () => {
    // RESSERRÉ (BEFUND LNS-003, réparé le 05.09 au soir). Ce banc gardait le
    // brut du flottant — 53,05000000000001 — qui faisait rendre FALSE au
    // contrôle n° 3 sur une chaîne juste. La borne vit désormais dans
    // `azkMonat` : le NEU d'un mois EST le Vormonat du suivant, et toute la
    // chaîne hérite du centième.
    const nw = nachweisKette("nw01")["2026-10"];
    expect(nw.kontrollen.azkKette).toBe(true);
    const a = nw.azk;
    expect(a.neu, "le compte NAÎT au centième").toBe(E2(a.neu));
    expect(a.neu).toBe(E2(a.vormonat + a.aufbau - a.abbau));
    for (const m of DATENSATZ.mitarbeiter) {
      const kette = nachweisKette(m.id);
      for (const monat of MONATE) {
        const x = kette[monat].azk;
        for (const [k, v] of Object.entries({ aufbau: x.aufbau, abbau: x.abbau, neu: x.neu }))
          expect(v, `${m.id} ${monat} · ${k}`).toBe(E2(v));
      }
    }
  });

  it("BEFUND LNS-004 — le Stundenzettel de NW02 en octobre perd un centime", () => {
    // (22.10 : + le plancher de 8 h, nommé par le document — critère ① étendu.)
    const lk = nachweisKette("nw02")["2026-10"].lohnkosten;
    expect(E2(lk.stdUndZulagen + (lk.mindest || 0)))
      .toBe(zeile(W.monat["2026-10"], "nw02").brutto);
  });

  it("…et le centime est revenu au bon document : 3.367,55 € des deux côtés", () => {
    // RESSERRÉ (BEFUND LNS-004, réparé le 05.09 au soir) : 3.367,54 € imprimés
    // contre 3.367,55 € versés — l'écart naissait d'une ligne de code arrondie
    // sur des heures elles-mêmes déjà arrondies.
    expect(E2(nachweisKette("nw02")["2026-10"].lohnkosten.stdUndZulagen)).toBe(3367.55);
    // 22.10, ordre de Proprietaire : depuis le Stichtag le versé porte EN PLUS le
    // plancher de 8 h (+125,10 pour NW02 en octobre, Lohnart 1006) — le
    // centime de LNS-004, lui, reste réparé : 3.367,55 € imprimés AVANT plancher.
    const lkZ = nachweisKette("nw02")["2026-10"].lohnkosten;
    expect(zeile(W.monat["2026-10"], "nw02").brutto).toBe(E2(3367.55 + (lkZ.mindest || 0)));
    expect(lkZ.mindest, "le document nomme son plancher").toBe(125.1);
    expect(E2(lkZ.stdUndZulagen + lkZ.mindest))
      .toBe(ORAKEL.lohn_brut_je_mitarbeiter.NW02["2026-10"]);
  });

  // ============================================================
  //  BEFUND LNS-005 — RÉPARÉ PAR UN CHOIX (ordre de Proprietaire, 05.09, 23 h 15 :
  //  « programme de telle sorte qu'on puisse choisir soit A soit B »).
  //
  //  CE QUI ÉTAIT MESURÉ : 910,00 € de Verpflegungsmehraufwand imprimés dans
  //  « Lohnkosten-Gesamt » de six documents officiels, et versés par AUCUNE
  //  porte — ni Lohn-Monat, ni DATEV, ni CSV. Les deux lectures étant l'une et
  //  l'autre légitimes (cahier VT-LNS §8 · cahier des 150 S039), la maison a
  //  désormais un RÉGLAGE, et le défaut est l'argent d'aujourd'hui.
  // ============================================================
  it("BEFUND LNS-005 — RÉPARÉ · régime par défaut « hinweis » : le VMA n'est dans AUCUN total de la paie, ni dans Lohnkosten-Gesamt", () => {
    for (const monat of MONATE) {
      // ① la paie : aucune ligne, aucun euro, aucune colonne.
      expect(datevZeilen(W.monat[monat], W.sd)
        .some((z) => /VMA|Verpflegung/i.test(String(z.bezeichnung || "")))).toBe(false);
      expect(csvMonat(W.monat[monat], W.sd)).not.toMatch(/VMA/i);
      for (const A of W.monat[monat].rows) {
        expect(A.vma, `${A.maId} ${monat} : pas de ligne VMA`).toBe(0);
        expect(A.auszahlung, "Auszahlung = Brutto − Abzüge, comme avant")
          .toBe(E2(A.brutto - A.abzuege));
      }
      // ② le document : la ligne s'imprime toujours, le TOTAL ne la compte plus.
      for (const m of DATENSATZ.mitarbeiter) {
        const n = nachweisKette(m.id)[monat];
        expect(n.lohnkosten.vmaHinweis, `${m.id} ${monat}`).toBe(true);
        // (22.10 : le Gesamt compte aussi le plancher de 8 h — pas le VMA.)
        expect(n.lohnkosten.gesamt).toBe(E2(n.lohnkosten.stdUndZulagen + (n.lohnkosten.mindest || 0)));
      }
    }
    // …et ce que la ligne imprime reste la mesure du cahier : 910,00 €.
    const vmaNachweis = E2(MONATE.reduce((s, monat) => s
      + DATENSATZ.mitarbeiter.reduce((t, m) => t + nachweisKette(m.id)[monat].lohnkosten.vma, 0), 0));
    expect(vmaNachweis).toBe(910);
  });

  it("BEFUND LNS-005 · l'AUTRE choix — « auszahlung » : +434,00 € en 09 et +476,00 € en 10, et le Nachweis dit la paie", async () => {
    // LE MÊME MONDE, une seule case changée. NW01 182/224 · NW02 238/238 ·
    // NW03 14/14 (cahier §4 : la Schicht de 7,5 h n'ouvre aucun VMA, celle de
    // 9 h en ouvre un — 8 h NETTES est le discriminant).
    const sdA = { ...W.sd, vma: { ...(W.sd.vma || {}), modus: "auszahlung", satz: 14, schwelle: 8 } };
    const erwartet = { "2026-09": { nw01: 182, nw02: 238, nw03: 14 },
      "2026-10": { nw01: 224, nw02: 238, nw03: 14 } };
    const vmaJeMa = { nw01: {}, nw02: {}, nw03: {} };
    for (const monat of MONATE) {
      const res = await lohnMonat(monat, sdA);
      let zuwachs = 0;
      for (const m of DATENSATZ.mitarbeiter) {
        const A = zeile(res, m.id);
        const alt = zeile(W.monat[monat], m.id);
        vmaJeMa[m.id][monat] = A.vma;
        // ① la ligne de Lohnart existe, avec ses jours et son numéro.
        expect(A.vma, `${m.id} ${monat}`).toBe(erwartet[monat][m.id]);
        expect(A.vmaTage).toBe(erwartet[monat][m.id] / 14);
        // ② le Brutto ne bouge pas d'un centime — le VMA est steuerfrei.
        expect(A.brutto, "le VMA ne monte pas le brut imposable").toBe(alt.brutto);
        // ③ l'Auszahlung, elle, le porte : Brutto + VMA − Abzüge.
        expect(A.auszahlung).toBe(E2(alt.auszahlung + erwartet[monat][m.id]));
        expect(A.auszahlung).toBe(E2(A.brutto + A.vma - A.abzuege));
        zuwachs = E2(zuwachs + (A.auszahlung - alt.auszahlung));
      }
      expect(zuwachs, `Auszahlung du mois ${monat}`)
        .toBe(monat === "2026-09" ? 434 : 476);
      // ④ le DATEV et le CSV la portent, cohérents avec la ligne du mois.
      const dz = datevZeilen(res, sdA).filter((z) => /VMA|Verpflegung/i.test(String(z.bezeichnung || "")));
      expect(dz).toHaveLength(3);
      expect(E2(dz.reduce((s, z) => s + z.betrag, 0)))
        .toBe(monat === "2026-09" ? 434 : 476);
      expect(new Set(dz.map((z) => z.lohnart))).toEqual(new Set([1005]));
      expect(csvMonat(res, sdA)).toMatch(/VMA/);
      // ⑤ le Nachweis LIT la paie — et son Gesamt EST la paie, au centime :
      //    c'est le critère ① du §20 tenu dans les DEUX régimes.
      for (const m of DATENSATZ.mitarbeiter) {
        const A = zeile(res, m.id);
        const n = nachweisKette(m.id, sdA, vmaJeMa[m.id])[monat];
        expect(n.lohnkosten.vmaHinweis, `${m.id} ${monat}`).toBe(false);
        expect(n.lohnkosten.vma).toBe(A.vma);
        // (22.10 : + le plancher de 8 h, nommé par le document.)
        expect(n.lohnkosten.gesamt).toBe(E2(n.lohnkosten.stdUndZulagen + (n.lohnkosten.mindest || 0) + A.vma));
      }
    }
    // Les deux mois ensemble : les 910,00 € du Befund, versés cette fois.
    expect(E2(434 + 476)).toBe(910);
  });

  it("BEFUND LNS-006 — RÉPARÉ · la règle « abwesend_mit_stunden » mord enfin", () => {
    // Le cahier §10 pose l'anomalie de NW02 : Krankmeldung approuvée ET 9 h
    // travaillées le 17.09. Le Prüfassistent a la règle qu'il faut (④,
    // sévérité « hoch », donc bloquante) — mais elle lisait `z.abwesend`, un
    // champ que `lohnZeilenAus`, son unique producteur, ne posait JAMAIS.
    // Le champ est désormais construit à la source, sur les JOURNÉES de
    // catégorie gardées par `berechneLohnMonat` (`katTage`).
    const anomalien = lohnAnomalien(lohnZeilenAus({ res: W.monat["2026-09"], sd: W.sd }),
      null, "2026-09-30");
    expect((anomalien || []).map((a) => a.typ)).toContain("abwesend_mit_stunden");
  });

  it("…et l'anomalie NOMME l'homme, le jour et sa sévérité bloquante", () => {
    const zeilen = lohnZeilenAus({ res: W.monat["2026-09"], sd: W.sd });
    expect(zeilen).toHaveLength(3);
    // Le fait était là depuis toujours : le 17.09 porte à la fois un Krank
    // approuvé et des heures — c'est exactement ce que la règle doit voir.
    const krank = W.antraege.find((a) => a.typ === "krank" && a.name.startsWith("NW02"));
    expect(krank.status).toBe("genehmigt");
    const zeileNW02 = zeilen.find((z) => z.maId === "nw02");
    expect(zeileNW02.schichten.some((s) => s.datum === krank.von && +s.stunden > 0)).toBe(true);
    // ① le champ existe, et il ne s'allume que là où les deux se rencontrent.
    expect(zeileNW02.abwesend, "NW02 : Krank et des heures le même jour").toBe(true);
    expect(zeileNW02.abwesendTage).toEqual([krank.von]);
    for (const z of zeilen.filter((x) => x.maId !== "nw02"))
      expect(z.abwesend, `${z.name} : un Urlaub et une Schicht d'AUTRES jours`).toBe(false);
    // ② l'anomalie porte le nom de l'homme, la date, et bloque la clôture.
    const a = lohnAnomalien(zeilen, null, "2026-09-30")
      .find((x) => x.typ === "abwesend_mit_stunden");
    expect(a.name).toBe(zeileNW02.name);
    expect(a.schwere, "sévérité « hoch » = bloquante").toBe("hoch");
    expect(a.text).toContain(krank.von.split("-").reverse().join("."));
    expect(a.ziel, "on atterrit là où la correction se fait").toMatchObject({ view: "abwesenheiten", monat: "2026-09", name: zeileNW02.name });
    expect(lohnBlocker(W.monat["2026-09"], lohnAnomalien(zeilen, null, "2026-09-30"))
      .namen, "le bloqueur le nomme").toContain(zeileNW02.name);
  });
});
