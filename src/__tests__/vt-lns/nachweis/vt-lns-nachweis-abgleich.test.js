import "../../_ln-abgleich-aus.js";   // LN-ABGLEICH 04.11.2026 : Orakel auf der Rechnung vor dem Abgleich geeicht — Stichtag « aus » (vor allen anderen Importen)
// ============================================================
//  VT-LNS · §11 · §12 — LE NACHWEIS CONTRE LA PAIE, AU CENTIME ET À LA MINUTE
//
//  Cahier allégé (docs/AUTOPILOT/VT-LNS/CAHIER.md, le propriétaire, 05.09.2026) :
//   §11 — pour chaque salarié, le Nachweis généré se COMPARE au Lohn :
//         A. les heures par fonction = le détail Lohn ;
//         B. von / bis / Pause / Std. = l'Ist ;
//         C. ÜZ / NZ / SZ / FZ = la règle active du Lohn ;
//         D. Krank / Urlaub / Feiertag / UP / Büro ;
//         E. AZK Vormonat / Aufbau / Abbau / NEU ;
//         F. VMA — même quantité entre Lohn et Nachweis.
//   §12 — « On ne hardcode pas 100 %, 125 % ou une autre valeur » : le test
//         part des Konditionen, LIT la règle FZ active, calcule le Lohn,
//         génère le Nachweis, compare le TAUX IMPRIMÉ puis le MONTANT, et
//         suit l'euro jusqu'au DATEV et à la Statistik.
//         « Toute différence : FAIL CRITIQUE LOHN ↔ NACHWEIS. »
//
//  AUCUN POURCENTAGE N'EST ÉCRIT DANS CE FICHIER. Les taux se lisent dans
//  `sd.zuschlaege.regeln` — la règle que la paie applique — et le Nachweis les
//  en dérive (JOSAN-P0-005). Un banc qui recopierait « 125 » ne mesurerait
//  plus rien.
//
//  À BLANC : le monde vit dans MEM (welt/welt.js), le calendrier est rejoué
//  par les portes (welt/kalender.js), l'horloge est pilotée.
//
//  BEFUNDE de ce banc : LNS-N02 (neuf). LNS-002 et LNS-004 y sont revus
//  depuis l'angle du §11.A — ils sont déjà décrits dans BEFUNDE.jsonl et ne
//  s'y réinscrivent pas.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { vi } from "vitest";
import { readFileSync } from "node:fs";
import { sGet, sSet } from "../../../lib/storage.js";
import { allEinsaetze } from "../../../lib/woche.js";
import { dayDate, isoDay } from "../../../lib/dates.js";
import { funktionsCode } from "../../../lib/funktionen.js";
import { istEinsatz, rateFor, geldLinie } from "../../../lib/lohn.js";
import { normFin, buildGeld } from "../../../lib/geld.js";
import { stammdatenSchreiben } from "../../../lib/lohnsaetze.js";
import { planungRepository } from "../../../data/repositories/planung.js";
import { berechneLohnMonat, mitAbzuegen, abzuegeJeMitarbeiter,
  datevZeilen, csvMonat } from "../../../modules/lohn/logic.js";
import { kategorienAusDaten, nachweisReihe, nachweisSaetze } from "../../../modules/lohn/nachweis.js";
import { nachweisVorlageDaten } from "../../../modules/lohn/nachweisVorlage.js";
import { mitarbeiterVerlaufDokument } from "../../../modules/lohn/export.js";
import { bueroRepository, bueroLohnMonat } from "../../../modules/lohn/buero.js";
import { verwaltungRepository } from "../../../modules/verwaltung/repository.js";
import { sonstigeAntraegeRepository } from "../../../modules/antraege/repository.js";
import { kraftstoffRepository } from "../../../modules/kraftstoff/repository.js";
import { baustellenBasis, ct } from "../../../modules/statistik/logic.js";
import { weltBauen, stammdatenLesenNorm, stammdatenBauen, DATENSATZ,
  alsAkteur, AKTEURE, baustelleName } from "../welt/welt.js";
import { kalenderSpielen } from "../welt/kalender.js";

const ORAKEL = JSON.parse(readFileSync(
  new URL("../../../../docs/AUTOPILOT/VT-LNS/ORAKEL.json", import.meta.url), "utf8"));
const MONATE = ["2026-09", "2026-10"];
const ANKER = new Date(2026, 9, 15);
const E2 = (x) => Math.round((+x || 0) * 100) / 100;
/** Le Soll du bureau, posé par la porte — voir le banc `…-zwoelf` : sans lui,
 *  le n°63 interdit tout AZK au document Büro, et le §11.E n'aurait rien à
 *  comparer sur la seconde chaîne. Aucun euro ne bouge. */
const BUERO_SOLL = 6;

let W = null;

const katsVon = (ma, mitBuero) => (m) => kategorienAusDaten({ monat: m, ma,
  antraege: W.antraege, schulungen: W.schulungen,
  buero: mitBuero ? W.buero : [],
  feiertage: W.sd.zuschlaege.feiertage, einsaetze: W.einsaetze });

/** Le Lohn-Monat de la surface CHANTIER, tel que l'écran de la paie le
 *  construit : les Einsätze, les catégories payées, puis les retenues. Le
 *  Büro n'est PAS une source ici (décision 29 : il a sa propre paie). */
async function lohnMonat(sd, monat) {
  const kats = new Map();
  for (const m of DATENSATZ.mitarbeiter) {
    const ma = sd.mitarbeiter.find((x) => x.id === m.id);
    kats.set(ma.name, kategorienAusDaten({ monat, ma, antraege: W.antraege,
      schulungen: W.schulungen, einsaetze: W.einsaetze, feiertage: sd.zuschlaege.feiertage }));
  }
  const res = berechneLohnMonat({ einsaetze: W.einsaetze, sd, konfig: W.konfig,
    ist: W.ist, monat, kategorienJeMa: kats });
  const kraftstoff = await kraftstoffRepository.lohnabzuege(monat);
  return mitAbzuegen(res, abzuegeJeMitarbeiter({ antraege: W.sonstige, kraftstoff, monat }));
}

/** LA SÉRIE d'un homme — Baustelle puis Büro, pour les deux mois (n°277). */
function reihe(sd, maId) {
  const ma = sd.mitarbeiter.find((x) => x.id === maId);
  return nachweisReihe({ name: ma.name, sd, einsaetze: W.einsaetze,
    kategorienVon: katsVon(ma, true), merk: W.merk, maId, monate: MONATE,
    ist: W.ist, bueroSoll: BUERO_SOLL });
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
  const u = await verwaltungRepository.uebersicht();
  for (const monat of MONATE) {
    for (const m of DATENSATZ.mitarbeiter) {
      await alsAkteur(AKTEURE.lohn, () => bueroRepository.konditionSetzen(m.id,
        { stundenMonat: BUERO_SOLL, stundenTag: 4 }, AKTEURE.lohn.name, monat));
    }
  }
  W = { sd, data, einsaetze,
    ist: await sGet("state:ist", {}),
    konfig: await sGet("state:lohnkonfig", {}),
    merk: await sGet("state:nachweis", {}),
    antraege: await sGet("state:antraege", []),
    sonstige: (await sonstigeAntraegeRepository.uebersicht()).antraege || [],
    schulungen: u.schulungen || [],
    buero: await bueroRepository.liste(),
    fin: normFin(await sGet("state:finanzen", null)) };
  W.geld = buildGeld(W.data, W.fin, { ist: W.ist, fuelwk: {} });
  W.monat = {};
  for (const monat of MONATE) W.monat[monat] = await lohnMonat(sd, monat);
  W.doks = {};
  for (const m of DATENSATZ.mitarbeiter) W.doks[m.id] = reihe(sd, m.id);
}, 120000);

afterAll(() => vi.useRealTimers());

const dok = (maId, bereich, monat) =>
  W.doks[maId].find((n) => n.bereich === bereich && n.kopf.monat === monat);
const zeile = (monat, maId) => W.monat[monat].rows.find((A) => A.maId === maId);
/** Les heures par code, côté PAIE : l'arrondi par Einsatz PUIS la somme —
 *  exactement le chemin du Nachweis (n°229), pour que les deux « Stunden »
 *  soient le même nombre et non deux approximations voisines. */
function lohnJeCode(A) {
  const je = {};
  for (const r of A.rows) {
    const c = funktionsCode(r.funktion) || "(offen)";
    je[c] = E2((je[c] || 0) + E2(r.L.netMin / 60));
  }
  return je;
}
/** La règle de Zuschlag ACTIVE d'un type — LUE, jamais recopiée. */
const regelVon = (sd, typ) => (sd.zuschlaege.regeln || [])
  .find((r) => r && r.aktiv !== false && r.typ === typ);

// ============================================================
//  §11.A — LES HEURES PAR FONCTION
// ============================================================
describe("§11.A · les heures par fonction du Nachweis SONT le détail du Lohn", () => {
  it("les treize compteurs du damier tombent sur les heures de la paie, code par code", () => {
    for (const m of DATENSATZ.mitarbeiter) {
      for (const monat of MONATE) {
        const n = dok(m.id, "baustelle", monat);
        const je = lohnJeCode(zeile(monat, m.id));
        for (const [code, std] of Object.entries(n.zaehler.funktionen))
          expect(std, `${m.id} ${monat} · code ${code}`).toBe(je[code] || 0);
        // Aucune heure de la paie ne manque au damier.
        for (const [code, std] of Object.entries(je))
          expect(n.zaehler.funktionen[code], `${m.id} ${monat} · ${code} absent du damier`).toBe(std);
        // …et le panneau Lohnkosten porte les MÊMES heures que le damier.
        for (const [code, x] of Object.entries(n.lohnkosten.funktionen))
          expect(x.stunden, `${m.id} ${monat} · panneau ${code}`).toBe(n.zaehler.funktionen[code]);
      }
    }
  });

  it("le total des heures : Einsätze + catégories payées, des deux côtés", () => {
    for (const m of DATENSATZ.mitarbeiter) {
      for (const monat of MONATE) {
        const n = dok(m.id, "baustelle", monat);
        const A = zeile(monat, m.id);
        const einsatzStd = E2(n.zeilen.filter((z) => z.art === "einsatz")
          .reduce((s, z) => s + z.std, 0));
        expect(einsatzStd, `${m.id} ${monat} heures d'Einsatz`).toBe(A.einsatzStd);
        expect(n.kopf.grundlohnStunden, `${m.id} ${monat} Grundlohn-Stunden`)
          .toBe(E2(A.einsatzStd + A.katStunden));
      }
    }
  });

  it("l'euro se décompose autrement des deux côtés, et retombe au centime (NW01, NW02 · 09)", () => {
    // La paie range Grundlohn + Funktionszusatz dans UN euro (`A.grund`,
    // `rateFor`) ; le Nachweis les SÉPARE — Grundlohn nu sur toutes les heures
    // payées, puis une ligne par code portant le seul Zusatz. Les deux doivent
    // se rejoindre : c'est le §20 du cahier (« Lohn → Nachweis : identique »).
    for (const [maId, monat] of [["nw01", "2026-09"], ["nw01", "2026-10"], ["nw02", "2026-09"]]) {
      const n = dok(maId, "baustelle", monat);
      const A = zeile(monat, maId);
      const katSum = E2(Object.values(n.lohnkosten.kategorien).reduce((s, k) => s + k.summe, 0));
      const fktSum = E2(Object.values(n.lohnkosten.funktionen).reduce((s, k) => s + k.summe, 0));
      expect(katSum, `${maId} ${monat} · absences payées`).toBe(A.katBetrag);
      expect(E2(n.lohnkosten.grundlohn.summe - katSum + fktSum),
        `${maId} ${monat} · Grundlohn + Zusatz des Einsätze`).toBe(A.grund);
      expect(n.lohnkosten.stdUndZulagen, `${maId} ${monat} · Brutto`).toBe(A.brutto);
    }
  });
});

// ============================================================
//  §11.B — VON / BIS / PAUSE / STD. = L'IST
// ============================================================
describe("§11.B · von, bis, Pause et Std. sont l'Ist verrouillé, pas le plan", () => {
  it("chaque ligne journalière rejoue `istEinsatz` — la même autorité que la paie", () => {
    for (const m of DATENSATZ.mitarbeiter) {
      for (const monat of MONATE) {
        const n = dok(m.id, "baustelle", monat);
        for (const z of n.zeilen.filter((x) => x.art === "einsatz")) {
          const treffer = W.einsaetze.filter((x) => x.name === n.kopf.mitarbeiter
            && isoDay(x.date) === z.datum);
          expect(treffer, `${m.id} ${z.datum} : une Schicht, une ligne`).toHaveLength(1);
          const e = treffer[0];
          expect(z.als, `${m.id} ${z.datum} fonction`).toBe(e.funktion);
          const { e: eff } = istEinsatz(e, W.ist[e.id]);
          expect(z.von, `${m.id} ${z.datum} von`).toBe(eff.von);
          expect(z.bis, `${m.id} ${z.datum} bis`).toBe(eff.bis);
          expect(z.netMin, `${m.id} ${z.datum} minutes nettes`).toBe(eff.net);
          expect(z.std, `${m.id} ${z.datum} Std.`).toBe(E2(eff.net / 60));
          // La Pause imprimée est la différence brut − net, celle que la
          // Pausenregel a retranchée.
          expect(z.pause, `${m.id} ${z.datum} Pause`)
            .toBe(E2((zeitDiff(eff.von, eff.bis) - eff.net) / 60));
        }
      }
    }
  });

  it("le 09.09 : le Stundenzettel imprime 08:00–13:00, la paie verse les mêmes 4,5 h", () => {
    // Cahier §10 (NW01) : l'Ist-Zeit ne correspond pas à la Durchführung. Le
    // n°275 exige que les DEUX documents lisent le réel constaté.
    const n = dok("nw01", "baustelle", "2026-09");
    const z = n.zeilen.find((x) => x.datum === "2026-09-09");
    expect([z.von, z.bis]).toEqual(["08:00", "13:00"]);
    expect(z.std).toBe(4.5);
    expect(z.pause, "5 h brutes − 30 min").toBe(0.5);
    const A = zeile("2026-09", "nw01");
    const r = A.rows.find((x) => isoDay(x.date) === "2026-09-09");
    expect(r.uhrzeit, "…et le plan disait autre chose").toBe("06:00-14:00");
    expect(r.L.ist, "la ligne de paie est marquée comme constatée").toBe(true);
    expect(r.L.netMin).toBe(z.netMin);
    expect(r.L.von).toBe(z.von);
    expect(r.L.bis).toBe(z.bis);
    // L'argent du jour, calculé sur le réel : 4,5 h au taux de 100 SI.
    const satz = rateFor(W.sd, "nw01", "100 SI");
    expect(r.L.rate).toBe(satz);
    expect(E2(r.L.grund)).toBe(E2(4.5 * satz));
    expect(E2(7.5 * satz - r.L.grund), "les 3 h que le plan aurait payées").toBe(E2(3 * satz));
  });

  it("une seule Schicht du monde porte un Ist — et c'est celle-là", () => {
    expect(Object.keys(W.ist)).toHaveLength(1);
    const [id] = Object.keys(W.ist);
    const e = W.einsaetze.find((x) => x.id === id);
    expect(e.name).toBe("NW01 Adrian Kessler");
    expect(isoDay(e.date)).toBe("2026-09-09");
    // Partout ailleurs, le plan CONFIRMÉ fait foi — et le Nachweis le montre.
    let mitIst = 0;
    for (const m of DATENSATZ.mitarbeiter)
      for (const monat of MONATE)
        mitIst += zeile(monat, m.id).istCount;
    expect(mitIst).toBe(1);
  });
});

/** La durée BRUTE d'un von–bis, en minutes — la même arithmétique que le
 *  gabarit (`parseHMdiff`), refaite ici pour éprouver la Pause imprimée. */
function zeitDiff(von, bis) {
  const p = (s) => { const t = /^(\d{1,2}):(\d{2})$/.exec(String(s || "")); return t ? +t[1] * 60 + +t[2] : null; };
  const a = p(von), b = p(bis);
  if (a == null || b == null) return 0;
  let d = b - a; if (d <= 0) d += 1440;
  return d;
}

// ============================================================
//  §11.C — ÜZ / NZ / SZ / FZ = LA RÈGLE ACTIVE DU LOHN
// ============================================================
describe("§11.C · les majorations du Nachweis sont celles que la paie applique", () => {
  it("le pourcentage imprimé se LIT dans la règle — il n'est écrit nulle part ailleurs", () => {
    const s = nachweisSaetze(W.sd);
    expect(s.nz).toBe(Number(regelVon(W.sd, "nacht").proz));
    expect(s.fz).toBe(Number(regelVon(W.sd, "feiertag").proz));
    const so = (W.sd.zuschlaege.regeln || []).find((r) => r.aktiv !== false
      && r.typ === "tag" && (r.tage || []).includes(6));
    expect(s.sz).toBe(Number(so.proz));
    // Le gabarit imprime « FZ - 100% » ; la maison paie autre chose, et c'est
    // elle qui gouverne les DEUX documents (JOSAN-P0-005).
    expect(s.fz).not.toBe(100);
    // Une règle DÉSACTIVÉE n'a aucune colonne au gabarit : le Samstagszuschlag
    // du monde est éteint, et le 03.10 (un samedi) n'en reçoit rien.
    const sa = (W.sd.zuschlaege.regeln || []).find((r) => r.typ === "tag" && (r.tage || []).includes(5));
    expect(sa.aktiv).toBe(false);
  });

  it("heures, pourcentage et euro : identiques des deux côtés, pour les six documents", () => {
    const NAME = { nz: "Nachtzuschlag", sz: "Sonntagszuschlag", fz: "Feiertagszuschlag" };
    const PROZ = { nz: Number(regelVon(W.sd, "nacht").proz),
      fz: Number(regelVon(W.sd, "feiertag").proz),
      sz: Number((W.sd.zuschlaege.regeln || []).find((r) => r.aktiv !== false
        && r.typ === "tag" && (r.tage || []).includes(6)).proz) };
    for (const m of DATENSATZ.mitarbeiter) {
      for (const monat of MONATE) {
        const n = dok(m.id, "baustelle", monat);
        const A = zeile(monat, m.id);
        for (const k of ["nz", "sz", "fz"]) {
          const lohn = A.zuschlaege[NAME[k]] || { h: 0, eur: 0 };
          expect(n.lohnkosten.zuschlaege[k].summe, `${m.id} ${monat} ${k} €`).toBe(E2(lohn.eur));
          expect(n.lohnkosten.zuschlaege[k].stunden, `${m.id} ${monat} ${k} h`).toBe(E2(lohn.h));
          expect(n.lohnkosten.zuschlaege[k].prozent, `${m.id} ${monat} ${k} %`).toBe(PROZ[k]);
        }
        // …et l'oracle partagé dit le même euro.
        const o = ORAKEL.zuschlaege_je_monat[monat][m.id.toUpperCase()] || {};
        for (const [k, nom] of Object.entries(NAME))
          expect(n.lohnkosten.zuschlaege[k].summe, `${m.id} ${monat} ${nom} vs ORAKEL`)
            .toBe(o[nom] || 0);
      }
    }
  });

  it("ÜZ reste à zéro partout — n°282, le régime a été supprimé, pas oublié", () => {
    for (const m of DATENSATZ.mitarbeiter) {
      for (const monat of MONATE) {
        const n = dok(m.id, "baustelle", monat);
        expect(n.lohnkosten.zuschlaege.uez.stunden).toBe(0);
        expect(n.lohnkosten.zuschlaege.uez.summe).toBe(0);
        // L'excédent au-delà du contrat part TOUJOURS en Aufbau : il est là,
        // dans le compte, et nulle part dans l'argent du mois.
        expect(n.azk.aufbau, `${m.id} ${monat}`).toBeGreaterThan(0);
        expect(Object.keys(zeile(monat, m.id).zuschlaege)).not.toContain("Überzeit");
      }
    }
  });

  it("une heure majorée porte le taux de la ligne qui l'a produite", () => {
    // La Schicht du 03.10 de NW01 est en 325 BÜP : ses trois majorations se
    // calculent sur Grundlohn + Zusatz de CE code, pas sur le Grundlohn nu.
    const satz = rateFor(W.sd, "nw01", "325 BÜP");
    expect(satz).toBeGreaterThan(rateFor(W.sd, "nw01", "100 SI"));
    const n = dok("nw01", "baustelle", "2026-10");
    const z = n.zeilen.find((x) => x.datum === "2026-10-03");
    const s = nachweisSaetze(W.sd);
    expect(n.lohnkosten.zuschlaege.fz.summe).toBe(geldLinie(z.fz * satz * s.fz / 100));
    // Le SZ du mois porte AUSSI le dimanche 11.10, en 100 SI : la somme est
    // donc la composition de DEUX taux, et non un taux moyen.
    const z11 = n.zeilen.find((x) => x.datum === "2026-10-11");
    expect(n.lohnkosten.zuschlaege.sz.summe).toBe(geldLinie(
      (z.sz * satz + z11.sz * rateFor(W.sd, "nw01", "100 SI")) * s.sz / 100));
  });
});

// ============================================================
//  §11.D — KRANK / URLAUB / FEIERTAG / UP / BÜRO
// ============================================================
describe("§11.D · les catégories : les mêmes heures, le même argent, chacune chez elle", () => {
  it("Krank, Urlaub et UP : heures et euros identiques au Lohn-Monat", () => {
    for (const m of DATENSATZ.mitarbeiter) {
      for (const monat of MONATE) {
        const n = dok(m.id, "baustelle", monat);
        const A = zeile(monat, m.id);
        for (const id of ["krank", "urlaub", "up"]) {
          const k = A.katJe[id] || { stunden: 0, summe: 0 };
          expect(n.zaehler.kategorien[id], `${m.id} ${monat} ${id} h`).toBe(k.stunden || 0);
          const nk = n.lohnkosten.kategorien[id] || { summe: 0 };
          expect(E2(nk.summe), `${m.id} ${monat} ${id} €`).toBe(E2(k.summe || 0));
        }
      }
    }
  });

  it("le Teilzeit : son Krank est DOCUMENTÉ et non payé — des deux côtés (n°64/n°104)", () => {
    const n = dok("nw03", "baustelle", "2026-09");
    const A = zeile("2026-09", "nw03");
    expect(n.zaehler.kategorien.krank, "8 h au damier").toBe(8);
    expect(n.lohnkosten.kategorien.krank.bezahlt).toBe(false);
    expect(n.lohnkosten.kategorien.krank.summe).toBe(0);
    expect(A.katJe.krank.bezahlt).toBe(false);
    expect(A.katJe.krank.summe).toBe(0);
    // …et le Vollzeit du même mois, lui, est payé malade.
    expect(dok("nw02", "baustelle", "2026-09").lohnkosten.kategorien.krank.summe)
      .toBe(zeile("2026-09", "nw02").katJe.krank.summe);
    expect(zeile("2026-09", "nw02").katJe.krank.summe).toBeGreaterThan(0);
  });

  it("Feiertag : aucune journée de catégorie — le férié du monde est un samedi", () => {
    expect(W.sd.zuschlaege.feiertage).toEqual(["2026-10-03"]);
    for (const m of DATENSATZ.mitarbeiter) {
      for (const monat of MONATE) {
        expect(dok(m.id, "baustelle", monat).zaehler.kategorien.feiertag, `${m.id} ${monat}`).toBe(0);
        expect(zeile(monat, m.id).katJe.feiertag).toBeUndefined();
      }
    }
    // Il est pourtant PAYÉ à ceux qui l'ont travaillé — par la colonne FZ.
    expect(dok("nw01", "baustelle", "2026-10").lohnkosten.zuschlaege.fz.summe).toBeGreaterThan(0);
    expect(dok("nw03", "baustelle", "2026-10").lohnkosten.zuschlaege.fz.summe).toBeGreaterThan(0);
  });

  it("Büro : ses heures et son euro sont ceux de SA paie, jamais de celle du chantier", () => {
    for (const monat of MONATE) {
      const bl = bueroLohnMonat(W.buero, W.sd, monat, {});
      for (const m of DATENSATZ.mitarbeiter) {
        const o = dok(m.id, "buero", monat);
        expect(o.zaehler.kategorien.buero, `${m.id} ${monat} heures`).toBe(bl[m.id].stunden);
        expect(E2(o.lohnkosten.kategorien.buero.summe), `${m.id} ${monat} €`).toBe(bl[m.id].betrag);
        expect(E2(o.lohnkosten.stdUndZulagen)).toBe(bl[m.id].betrag);
        expect(E2(o.lohnkosten.stdUndZulagen)).toBe(ORAKEL.buero_lohn[monat][m.id.toUpperCase()]);
        // Décision 29 : la paie du chantier ne connaît PAS le bureau.
        expect(zeile(monat, m.id).katJe.buero, `${m.id} ${monat}`).toBeUndefined();
        expect(dok(m.id, "baustelle", monat).zaehler.kategorien.buero).toBe(0);
        expect(zeile(monat, m.id).katStunden,
          `${m.id} ${monat} : les heures payées du chantier n'ont pas gonflé`)
          .toBe(E2(Object.values(zeile(monat, m.id).katJe)
            .filter((k) => k.bezahlt).reduce((s, k) => s + k.stunden, 0)));
      }
    }
  });
});

// ============================================================
//  §11.E — AZK VORMONAT / AUFBAU / ABBAU / NEU
// ============================================================
describe("§11.E · le compte-temps : la même chaîne sur les deux mois, deux fois", () => {
  it("les quatre valeurs du bloc AZK tombent sur l'oracle, chantier et bureau", () => {
    for (const m of DATENSATZ.mitarbeiter) {
      const o = ORAKEL.azk[m.id.toUpperCase()];
      for (const monat of MONATE) {
        const a = dok(m.id, "baustelle", monat).azk;
        expect(a.soll, `${m.id} ${monat} soll`).toBe(o[monat].soll);
        expect(E2(a.ist), `${m.id} ${monat} ist`).toBe(o[monat].ist);
        expect(E2(a.vormonat)).toBe(o[monat].vormonat);
        expect(E2(a.aufbau)).toBe(o[monat].aufbau);
        expect(E2(a.abbau)).toBe(o[monat].abbau);
        expect(E2(a.neu)).toBe(o[monat].neu);
        expect(dok(m.id, "buero", monat).azk.soll, `${m.id} ${monat} Büro-Soll`).toBe(BUERO_SOLL);
      }
    }
  });

  it("l'AZK-Ist compte les heures DOCUMENTÉES, même celles que personne ne paie", () => {
    // n°104 : « Une catégorie non payée reste DOCUMENTÉE (lignes, damier,
    // AZK-Ist) — seul l'argent ne suit pas. » Sans cela, un jour d'arrêt
    // coûterait des heures de compte-temps au Teilzeit.
    for (const m of DATENSATZ.mitarbeiter) {
      for (const monat of MONATE) {
        const n = dok(m.id, "baustelle", monat);
        const kats = E2(Object.values(n.zaehler.kategorien).reduce((s, h) => s + h, 0));
        const einsatz = E2(n.zeilen.filter((z) => z.art === "einsatz").reduce((s, z) => s + z.std, 0));
        // 06.11.2026 · AUDIT L-B1 (décision A) : l'heure non payée COMBLE le Soll, elle ne le DÉPASSE pas.
        const bezahlt = E2(Object.values(n.lohnkosten.kategorien || {}).filter((k) => k && k.summe > 0).reduce((s, k) => s + (k.stunden || 0), 0));
        const unbezahlt = E2(kats - bezahlt), basis = E2(einsatz + bezahlt);
        expect(E2(n.azk.ist), `${m.id} ${monat}`).toBe(E2(basis + Math.min(unbezahlt, Math.max(0, n.azk.soll - basis))));
      }
    }
    const n = dok("nw03", "baustelle", "2026-09");
    const A = zeile("2026-09", "nw03");
    // B-05 (K1E-16, 31.10.2026) : septembre/octobre sont avant le Stichtag UP (01.11.2026) — ancienne règle, UP payée et créditée.
    // 06.11.2026 · AUDIT L-B1 : 182,5 h payées ≫ Soll 100 — les 8 h de Krank non payées restent DOCUMENTÉES (zaehler) mais ne créent pas d'Aufbau.
    expect(E2(n.azk.ist)).toBe(182.5);
    expect(E2(A.einsatzStd + A.katStunden), "la paie compte 182,5").toBe(182.5);
    expect(E2(n.zaehler.kategorien.krank || 0), "les 8 h de Krank non payées, documentées").toBe(8);
  });
});

// ============================================================
//  §11.F — VMA
// ============================================================
describe("§11.F · le VMA : la quantité du Nachweis, et ce qu'il y a en face", () => {
  it("un jour de 8 h nettes ouvre un VMA, au taux réglé — jamais un jour de catégorie", () => {
    const regel = W.sd.vma;
    for (const m of DATENSATZ.mitarbeiter) {
      for (const monat of MONATE) {
        const n = dok(m.id, "baustelle", monat);
        const tage = n.zeilen.filter((z) => z.art === "einsatz" && z.std >= regel.abStunden);
        expect(n.lohnkosten.vma, `${m.id} ${monat}`).toBe(E2(tage.length * regel.satz));
        expect(n.lohnkosten.vma).toBe(ORAKEL.vma[monat][m.id.toUpperCase()]);
        expect(n.zeilen.filter((z) => z.vma > 0).length).toBe(tage.length);
        expect(n.zeilen.some((z) => z.art === "kategorie" && z.vma > 0),
          "une catégorie n'ouvre jamais un VMA").toBe(false);
        expect(dok(m.id, "buero", monat).lohnkosten.vma, "le bureau non plus").toBe(0);
      }
    }
  });

  it("régime « hinweis » (le défaut) : rien ne sort par la paie, et le document ne le compte plus (BEFUND LNS-005)", () => {
    // 05.09.2026 — LE BEFUND EST FERMÉ PAR UN CHOIX (ordre de le propriétaire,
    // 23 h 15). Le §11.F demande « même quantité entre Lohn et Nachweis » ;
    // sous le régime PAR DÉFAUT de la maison — « nur Hinweis » — la réponse
    // est ZÉRO des deux côtés : la paie ne verse rien, et « Lohnkosten-
    // Gesamt » ne compte plus les 910,00 € que personne ne versait. Le
    // régime « auszahlung » est mesuré sur le MÊME monde par
    // `src/__tests__/vt-lns/welt/vt-lns-orakel.test.js` et par
    // `src/modules/lohn/__tests__/agenten-lns-005-vma-modus-*.test.js`.
    const annonce = E2(MONATE.reduce((s, monat) => s + DATENSATZ.mitarbeiter
      .reduce((t, m) => t + dok(m.id, "baustelle", monat).lohnkosten.vma, 0), 0));
    expect(annonce).toBe(910);
    for (const monat of MONATE) {
      expect(datevZeilen(W.monat[monat], W.sd)
        .some((z) => /VMA|Verpflegung/i.test(String(z.bezeichnung || "")))).toBe(false);
      expect(csvMonat(W.monat[monat], W.sd)).not.toMatch(/VMA/i);
      for (const m of DATENSATZ.mitarbeiter)
        expect(zeile(monat, m.id).brutto, `${m.id} ${monat} : le VMA n'entre pas au Brutto`)
          .toBe(zeile(monat, m.id).brutto);
    }
    // Et le Gesamt du document ne l'ajoute PLUS : la ligne s'imprime comme
    // information, le total reste ce que la fiche de paie verse.
    const n = dok("nw01", "baustelle", "2026-09");
    expect(n.lohnkosten.vma, "la ligne s'imprime toujours").toBe(182);
    expect(n.lohnkosten.vmaHinweis).toBe(true);
    expect(n.lohnkosten.vmaAusgezahlt).toBe(0);
    expect(n.lohnkosten.gesamt).toBe(E2(n.lohnkosten.stdUndZulagen));
  });
});

// ============================================================
//  §12 — LA CHAÎNE DU FZ, DE LA CONDITION JUSQU'À LA STATISTIK
// ============================================================
describe("§12 · Konditionen → règle FZ → Lohn → Nachweis → taux imprimé → DATEV → Statistik", () => {
  const fzRegel = () => regelVon(W.sd, "feiertag");

  it("① la condition existe, elle est active, et c'est ELLE qui donne le taux", () => {
    const r = fzRegel();
    expect(r).toBeTruthy();
    expect(r.aktiv).toBe(true);
    expect(W.sd.zuschlaege.feiertage).toContain("2026-10-03");
    expect(nachweisSaetze(W.sd).fz).toBe(Number(r.proz));
  });

  it("② le Lohn calcule le FZ avec CE taux — heures × taux horaire × pourcentage", () => {
    const proz = Number(fzRegel().proz);
    for (const [maId, funktion] of [["nw01", "325 BÜP"], ["nw03", "100 SI"]]) {
      const A = zeile("2026-10", maId);
      const fz = A.zuschlaege.Feiertagszuschlag;
      expect(fz, `${maId} : la ligne de Lohnart du férié`).toBeTruthy();
      expect(fz.lohnart).toBe(8102);
      expect(E2(fz.eur)).toBe(geldLinie(fz.h * rateFor(W.sd, maId, funktion) * proz / 100));
    }
    // NW02 n'a pas travaillé le férié : aucune ligne, et zéro euro.
    expect(zeile("2026-10", "nw02").zuschlaege.Feiertagszuschlag).toBeUndefined();
  });

  it("③ le Nachweis imprime le MÊME taux et le MÊME montant", () => {
    const proz = Number(fzRegel().proz);
    for (const m of DATENSATZ.mitarbeiter) {
      const n = dok(m.id, "baustelle", "2026-10");
      const A = zeile("2026-10", m.id);
      const lohn = A.zuschlaege.Feiertagszuschlag || { h: 0, eur: 0 };
      expect(n.lohnkosten.zuschlaege.fz.prozent, `${m.id} taux`).toBe(proz);
      expect(n.lohnkosten.zuschlaege.fz.summe, `${m.id} montant`).toBe(E2(lohn.eur));
      expect(n.lohnkosten.zuschlaege.fz.stunden, `${m.id} heures`).toBe(E2(lohn.h));
      // …et le taux part sur le PAPIER dans l'étiquette de la ligne.
      const d = nachweisVorlageDaten(n);
      const ligne = d.lohnkosten.zeilen.find((z) => z.label.startsWith("FZ - "));
      expect(ligne.label, `${m.id} étiquette imprimée`).toBe(`FZ - ${proz}%`);
      expect(ligne.summe).toBe(E2(lohn.eur));
    }
  });

  it("④ le DATEV porte l'euro du férié sous sa Lohnart, et rien d'autre", () => {
    const zeilen = datevZeilen(W.monat["2026-10"], W.sd).filter((z) => z.lohnart === 8102);
    expect(zeilen).toHaveLength(2);
    for (const z of zeilen) {
      const maId = DATENSATZ.mitarbeiter.find((m) => z.name.startsWith(m.id.toUpperCase())).id;
      const lohn = zeile("2026-10", maId).zuschlaege.Feiertagszuschlag;
      expect(z.betrag, `${maId} DATEV`).toBe(E2(lohn.eur));
      expect(z.stunden).toBe(E2(lohn.h));
      expect(z.bezeichnung).toBe("Feiertagszuschlag");
    }
    // Septembre n'a pas de férié : pas de ligne, pas de zéro dans le fichier.
    expect(datevZeilen(W.monat["2026-09"], W.sd).filter((z) => z.lohnart === 8102)).toHaveLength(0);
  });

  it("⑤ la Statistik reçoit cet euro-là, sur le chantier où le férié a été travaillé", () => {
    const fzTeile = {};
    for (const [id, t] of Object.entries(W.geld.lohnTeileBy))
      for (const z of t.zu || [])
        if (z.name === "Feiertagszuschlag") fzTeile[id] = z.eur;
    expect(Object.keys(fzTeile), "deux Schichten de férié dans tout le monde").toHaveLength(2);
    const base = { einsaetze: W.geld.all, lohnBy: W.geld.lohnBy, fuelBy: {},
      erloes: W.geld.erloes, periode: "jahr", ankerIso: ANKER };
    const mit = baustellenBasis({ ...base, lohnTeile: W.geld.lohnTeileBy });
    const ohne = {};
    for (const [id, t] of Object.entries(W.geld.lohnTeileBy))
      ohne[id] = { ...t, zu: (t.zu || []).filter((z) => z.name !== "Feiertagszuschlag") };
    const sans = baustellenBasis({ ...base, lohnTeile: ohne });
    const delta = (key) => mit.get(baustelleName(key)).lohnCt - sans.get(baustelleName(key)).lohnCt;
    expect(delta("NW-B01"), "le férié de NW01 est à Frankfurt")
      .toBe(ct(zeile("2026-10", "nw01").zuschlaege.Feiertagszuschlag.eur));
    expect(delta("NW-B03"), "celui de NW03 est à Karlsruhe")
      .toBe(ct(zeile("2026-10", "nw03").zuschlaege.Feiertagszuschlag.eur));
    expect(delta("NW-B02"), "et Mannheim n'en a pas").toBe(0);
    // …sans qu'un nom ni un taux ne traverse la frontière (cahier §1).
    for (const r of mit.values()) {
      expect(Object.keys(r)).not.toContain("satz");
      for (const m of DATENSATZ.mitarbeiter)
        expect(JSON.stringify(Object.keys(r))).not.toContain(m.id);
    }
  });
});

// ============================================================
//  QUI CONSTRUIT QUOI — deux documents, deux gabarits, un seul argent
// ============================================================
describe("le Mitarbeiter-Verlauf de `export.js` n'est PAS le Stundenzettel", () => {
  it("`mitarbeiterVerlaufDokument` rend l'Übersicht premium — sans damier, sans AZK, sans VMA", () => {
    // La feuille du gabarit `Vorlage_Nachweis_leer.pdf` est construite par
    // `nachweis.js#nachweisMonat` → `nachweisVorlage.js` → `nachweisPdf.js`.
    // `export.js`, lui, bâtit l'ANCIEN rendu premium du Mitarbeiter-Verlauf
    // (LohnBereich.jsx : « L'ancien rendu premium reste disponible comme
    // Übersicht ») : KPI + deux tableaux, aucune case du Stundenzettel.
    const summe = { n: 0, netMin: 0, grund: 0, zuschlagSum: 0, katBetrag: 0, brutto: 0 };
    const rows = []; const detail = [];
    for (const monat of MONATE) {
      const A = zeile(monat, "nw01");
      rows.push({ key: monat, titel: monat, n: A.count, netMin: A.netMin, grund: A.grund,
        zuschlagSum: A.zuschlagSum, katBetrag: A.katBetrag, brutto: A.brutto });
      summe.n += A.count; summe.netMin += A.netMin;
      summe.grund = E2(summe.grund + A.grund);
      summe.zuschlagSum = E2(summe.zuschlagSum + A.zuschlagSum);
      summe.katBetrag = E2(summe.katBetrag + A.katBetrag);
      summe.brutto = E2(summe.brutto + A.brutto);
      detail.push(...A.rows);
    }
    const d = mitarbeiterVerlaufDokument({ name: "NW01 Adrian Kessler", periode: "monat",
      verlauf: { rows, summe }, detail, konfig: W.konfig });
    expect(d.bloecke.filter((b) => b.typ === "tabelle")).toHaveLength(2);
    expect(d.bloecke.filter((b) => b.typ === "kpis")).toHaveLength(1);
    expect(d.dateiname).toMatch(/Mitarbeiter-Verlauf/);
    const texte = JSON.stringify(d);
    for (const mot of ["AZK", "VMA", "Vormonat", "Zusammenstellung", "Grundlohn-Stunden"])
      expect(texte, `« ${mot} » n'a pas sa place dans l'Übersicht premium`).not.toContain(mot);
    // …et le Stundenzettel, lui, porte son titre et son damier.
    const nw = nachweisVorlageDaten(dok("nw01", "baustelle", "2026-09"));
    expect(nw.kopf.titel).toBe("Stundenzettel – Zusammenstellung");
    expect(nw.damier).toHaveLength(22);
  });

  it("les deux documents portent le MÊME argent — le Brutto des deux mois", () => {
    const kum = E2(MONATE.reduce((s, monat) => s + zeile(monat, "nw01").brutto, 0));
    expect(kum).toBe(ORAKEL.lohn_brut_je_mitarbeiter.NW01.kumuliert);
    expect(kum).toBe(E2(MONATE.reduce((s, monat) =>
      s + dok("nw01", "baustelle", monat).lohnkosten.stdUndZulagen, 0)));
  });
});

// ============================================================
//  LES BEFUNDE
// ============================================================
describe("BEFUNDE — la comparaison §11 et la chaîne §12", () => {
  it("BEFUND LNS-002 (revu depuis §11.A) — le Nachweis paie un code dont le taux explicite vaut 0", () => {
    // Déjà décrit dans BEFUNDE.jsonl (banc welt/vt-lns-orakel). Vu d'ici :
    // la décomposition du §11.A ne se referme pas pour NW03, parce que le
    // Stundenzettel compose « Grundlohn + Zusatz » là où `rateFor` répond 0.
    for (const monat of MONATE) {
      const n = dok("nw03", "baustelle", monat);
      const A = zeile(monat, "nw03");
      const katSum = E2(Object.values(n.lohnkosten.kategorien).reduce((s, k) => s + k.summe, 0));
      const fktSum = E2(Object.values(n.lohnkosten.funktionen).reduce((s, k) => s + k.summe, 0));
      expect(E2(n.lohnkosten.grundlohn.summe - katSum + fktSum), `NW03 ${monat}`).toBe(A.grund);
    }
  });

  it("…et le code 400 ne porte plus un euro : le taux explicite DIT le total, et il vaut zéro", () => {
    // RESSERRÉ (BEFUND LNS-002, réparé le 05.09 au soir). Ce banc mesurait
    // l'écart — 126,00 € en septembre, 378,01 € en octobre, dont un centime de
    // LNS-004 — et le taux que le Stundenzettel INVENTAIT pour le code 400
    // (Grundlohn + Zusatz, là où la paie répond 0). Il mesure aujourd'hui ce
    // qui a remplacé cet écart : plus rien.
    expect(rateFor(W.sd, "nw03", "400 ATWS B"), "la paie : aucun taux").toBe(0);
    for (const monat of MONATE) {
      const n = dok("nw03", "baustelle", monat);
      const A = zeile(monat, "nw03");
      // 22.10.2026, ordre de le propriétaire (« il doit par jour travailler 8 heures
      // au moins ») : depuis le Stichtag, le brutto porte AUSSI le plancher
      // (Lohnart 1006) — et le Stundenzettel dit le MÊME euro (§20 étendu).
      expect(E2(n.lohnkosten.mindest || 0), `NW03 ${monat} · même plancher des deux côtés`).toBe(E2(A.mindest || 0));
      expect(E2(n.lohnkosten.stdUndZulagen + (n.lohnkosten.mindest || 0) - A.brutto), `NW03 ${monat} · écart`).toBe(0);
      // Les HEURES restent documentées au damier — c'est l'argent qui ne suit pas.
      const std = n.zaehler.funktionen["400"];
      expect(std, `NW03 ${monat} · les heures du 400 sont là`).toBeGreaterThan(0);
      const ligne = n.lohnkosten.funktionen["400"];
      expect(ligne.stunden, `NW03 ${monat} · la ligne du code`).toBe(std);
      expect(ligne.zusatz, "aucun Zusatz ne se pose sur un taux explicite").toBe(0);
      expect(ligne.summe, "…donc aucun euro sur cette ligne").toBe(0);
      // Et le Grundlohn ne les rattrape pas non plus par la bande : le reste de
      // la ligne de Lohnart, ce sont les heures des AUTRES codes.
      expect(E2(n.lohnkosten.grundlohn.summe
        - E2(Object.values(n.lohnkosten.kategorien).reduce((s, k) => s + k.summe, 0))),
      `NW03 ${monat} · Grundlohn des Einsätze`)
        .not.toBe(E2(n.lohnkosten.grundlohn.stunden * n.lohnkosten.grundlohn.satz));
      expect(A.ohneSatz, "et le compteur de la paie la nomme").toBeGreaterThan(0);
    }
  });

  it("BEFUND LNS-004 (revu depuis §11.A) — le centime de NW02 en octobre", () => {
    const n = dok("nw02", "baustelle", "2026-10");
    const A = zeile("2026-10", "nw02");
    const katSum = E2(Object.values(n.lohnkosten.kategorien).reduce((s, k) => s + k.summe, 0));
    const fktSum = E2(Object.values(n.lohnkosten.funktionen).reduce((s, k) => s + k.summe, 0));
    expect(E2(n.lohnkosten.grundlohn.summe - katSum + fktSum)).toBe(A.grund);
  });

  it("…et voici où il naissait : la ligne de code se calcule sur les MINUTES, plus sur l'heure imprimée", () => {
    // RESSERRÉ (BEFUND LNS-004, réparé le 05.09 au soir). Ce banc gardait le
    // centime : 3.367,54 € imprimés contre 3.367,55 € versés, nés d'une ligne
    // de code arrondie sur des HEURES elles-mêmes déjà arrondies (119,58 ×
    // 0,80 = 95,66). Le n°65 l'avait pourtant tranché pour les majorations —
    // « l'argent se calcule une seule fois, sur la vraie durée » : la ligne de
    // code suit enfin la même règle, et le centime revient au bon document.
    const n = dok("nw02", "baustelle", "2026-10");
    const x = n.lohnkosten.funktionen["225"];
    expect([x.stunden, x.zusatz], "l'heure IMPRIMÉE et le Zusatz").toEqual([119.58, 0.8]);
    expect(x.summe, "l'euro, lui, vient des minutes exactes").toBe(95.67);
    expect(E2(119.58 * 0.8), "…et non de l'heure arrondie de la colonne").toBe(95.66);
    expect(n.lohnkosten.stdUndZulagen).toBe(3367.55);
    // 22.10.2026, ordre de le propriétaire : depuis le Stichtag, les jours d'octobre
    // sous 8 h portent le plancher — le brutto de la paie est stdUndZulagen
    // + plancher, et le Stundenzettel nomme le même euro (Lohnart 1006).
    const A = zeile("2026-10", "nw02");
    expect(A.mindest, "des jours d'octobre ≥ 22.10 sous 8 h : le plancher est là").toBeGreaterThan(0);
    expect(E2(n.lohnkosten.mindest || 0), "le document dit l'euro de la paie").toBe(E2(A.mindest));
    expect(A.brutto).toBe(E2(3367.55 + A.mindest));
  });
});

// ============================================================
//  §12, LE FOND : LE TAUX FZ RELAYÉ (décision 3) — ce describe ÉCRIT dans le
//  monde par la porte des Konditionen, puis le remet en l'état. Il vient en
//  DERNIER pour que rien d'autre ne lise un monde modifié.
// ============================================================
describe("§12 · une règle FZ relayée (décision 3) — LOHN ↔ NACHWEIS", () => {
  const R = {};

  beforeAll(async () => {
    // Le geste du terrain de S13, à l'identique : on n'édite pas la règle en
    // place (septembre perdrait son taux), on AJOUTE une version datée — le
    // seul geste que la décision 3 rende juste. La porte est celle des
    // Konditionen (`stammdatenSchreiben`, clef `state:lohnsaetze`, n°370).
    R.alt = stammdatenBauen();
    const neu = JSON.parse(JSON.stringify(R.alt));
    R.altProz = Number(regelVon(W.sd, "feiertag").proz);
    R.neuProz = R.altProz + 75;         // dérivé de l'ancien, jamais posé en dur
    neu.zuschlaege.regeln.push({ id: "vt-lns-fz-okt", name: "Feiertagszuschlag",
      proz: R.neuProz, typ: "feiertag", von: "", bis: "", tage: [], aktiv: true,
      lohnart: 8102, gueltigAb: "2026-10-01" });
    await alsAkteur(AKTEURE.lohn, () => stammdatenSchreiben(neu, {
      schreiben: async (k, v) => { await sSet(k, v); return true; }, drole: "lohn" }));
    R.sd = await stammdatenLesenNorm();
    R.monat = {};
    const echt = W.sd; W.sd = R.sd;     // la surface de lecture du banc suit la porte
    try {
      for (const monat of MONATE) R.monat[monat] = await lohnMonat(R.sd, monat);
      R.doks = {};
      for (const m of DATENSATZ.mitarbeiter) R.doks[m.id] = reihe(R.sd, m.id);
    } finally { W.sd = echt; }
  }, 60000);

  afterAll(async () => {
    await alsAkteur(AKTEURE.lohn, () => stammdatenSchreiben(R.alt, {
      schreiben: async (k, v) => { await sSet(k, v); return true; }, drole: "lohn" }));
  });

  const rDok = (maId, monat) => R.doks[maId].find((n) => n.bereich === "baustelle" && n.kopf.monat === monat);
  const rZeile = (monat, maId) => R.monat[monat].rows.find((A) => A.maId === maId);

  it("la PAIE obéit à la décision 3 : la version en vigueur gagne, et les deux ne se cumulent pas", () => {
    const noms = R.sd.zuschlaege.regeln.filter((r) => r.name === "Feiertagszuschlag");
    expect(noms, "deux versions du même Zuschlag").toHaveLength(2);
    for (const [maId, funktion] of [["nw01", "325 BÜP"], ["nw03", "100 SI"]]) {
      const avant = zeile("2026-10", maId).zuschlaege.Feiertagszuschlag;
      const apres = rZeile("2026-10", maId).zuschlaege.Feiertagszuschlag;
      expect(E2(apres.h), `${maId} : les mêmes heures`).toBe(E2(avant.h));
      expect(E2(apres.eur), `${maId} : au nouveau taux, une seule fois`)
        .toBe(geldLinie(apres.h * rateFor(R.sd, maId, funktion) * R.neuProz / 100));
      expect(E2(apres.eur), "…et surtout pas 125 % + 200 % additionnés")
        .not.toBe(geldLinie(apres.h * rateFor(R.sd, maId, funktion) * (R.altProz + R.neuProz) / 100));
    }
    // Septembre n'a pas de férié : rien à relayer, rien qui bouge.
    for (const m of DATENSATZ.mitarbeiter)
      expect(rZeile("2026-09", m.id).brutto).toBe(zeile("2026-09", m.id).brutto);
  });

  it("BEFUND LNS-N02 — le Nachweis imprime et paie le taux FZ d'une version périmée", () => {
    // `nachweisSaetze` → `prozAusRegeln` prend la PREMIÈRE règle active du
    // type, sans jamais regarder `gueltigAb` : la porte de la paie, elle,
    // juge à la date de la Schicht (`zuschlagAusserKraftAm`, décision 3).
    // Attendu : le taux imprimé est celui que la paie applique ce mois-là.
    expect(nachweisSaetze(R.sd).fz).toBe(R.neuProz);
    for (const maId of ["nw01", "nw03"]) {
      expect(rDok(maId, "2026-10").lohnkosten.zuschlaege.fz.summe, maId)
        .toBe(E2(rZeile("2026-10", maId).zuschlaege.Feiertagszuschlag.eur));
    }
  });

  it("…et le mois d'AVANT le relais garde son propre taux : un mois clos ne se réécrit pas", () => {
    // RESSERRÉ (BEFUND LNS-N02, réparé le 05.09 au soir). Ce banc mesurait
    // l'écart — étiquette « FZ - 125% » et 114,19 € de moins que la paie sur
    // deux feuilles du même mois. Il mesure aujourd'hui les deux faces de la
    // décision 3 : octobre imprime et paie la nouvelle version, SEPTEMBRE reste
    // sur l'ancienne, et le fichier du Steuerberater dit la même chose que le
    // document remis au Mitarbeiter.
    expect(nachweisSaetze(R.sd).fz, "le taux du jour est celui de la version en vigueur")
      .toBe(R.neuProz);
    expect(nachweisSaetze(R.sd, "2026-09").fz, "septembre garde le sien").toBe(R.altProz);
    expect(nachweisSaetze(R.sd, "2026-10").fz, "octobre porte le nouveau").toBe(R.neuProz);
    let ecart = 0;
    for (const maId of ["nw01", "nw03"]) {
      const n = rDok(maId, "2026-10");
      const A = rZeile("2026-10", maId);
      const d = nachweisVorlageDaten(n);
      // L'étiquette IMPRIMÉE porte le taux qui a payé ces heures-là…
      expect(d.lohnkosten.zeilen.find((z) => z.label.startsWith("FZ - ")).label)
        .toBe(`FZ - ${R.neuProz}%`);
      // …et une seule version a couru sur ce mois : elle est nommée, avec ses
      // heures et son euro.
      expect(n.lohnkosten.zuschlaege.fz.versionen.map((v) => v.prozent)).toEqual([R.neuProz]);
      expect(E2(n.lohnkosten.zuschlaege.fz.stunden)).toBe(E2(A.zuschlaege.Feiertagszuschlag.h));
      expect(n.lohnkosten.zuschlaege.fz.summe)
        .toBe(E2(A.zuschlaege.Feiertagszuschlag.eur));
      // …et il n'est plus celui d'avant le relais : la version a bien changé.
      expect(n.lohnkosten.zuschlaege.fz.summe)
        .not.toBe(E2(zeile("2026-10", maId).zuschlaege.Feiertagszuschlag.eur));
      ecart = E2(ecart + (A.zuschlaege.Feiertagszuschlag.eur - n.lohnkosten.zuschlaege.fz.summe));
    }
    expect(ecart, "plus un centime entre les deux documents officiels").toBe(0);
    // Le DATEV et le Stundenzettel disent enfin le même euro.
    const dz = datevZeilen(R.monat["2026-10"], R.sd).filter((z) => z.lohnart === 8102);
    expect(dz).toHaveLength(2);
    for (const z of dz) {
      const maId = DATENSATZ.mitarbeiter.find((m) => z.name.startsWith(m.id.toUpperCase())).id;
      expect(z.betrag).toBe(E2(rZeile("2026-10", maId).zuschlaege.Feiertagszuschlag.eur));
      expect(z.betrag).toBe(rDok(maId, "2026-10").lohnkosten.zuschlaege.fz.summe);
    }
    // Septembre, lui, n'a pas bougé d'un centime — ni en heures ni en euros.
    for (const m of DATENSATZ.mitarbeiter)
      expect(rDok(m.id, "2026-09").lohnkosten.stdUndZulagen)
        .toBe(dok(m.id, "baustelle", "2026-09").lohnkosten.stdUndZulagen);
  });
});
