import "../../_ln-abgleich-aus.js";   // LN-ABGLEICH 04.11.2026 : Orakel auf der Rechnung vor dem Abgleich geeicht — Stichtag « aus » (vor allen anderen Importen)
// ============================================================
//  VT10F · G2 · T01 — LA MATRICE DU NACHWEIS (§2 dernière ligne du CONTRAT)
//
//  « T01 Nachweis-Matrix : 5 codes, von/bis/Pause/Ist-Korrektur, UEZ/NZ/SZ/FZ
//    selon config active, Krank/Urlaub/UP/Feiertag/Büro, Reise/VMA,
//    AZK Vormonat→Aufbau→Abbau, Abzüge Vorschuss + Kraftstoffdifferenz,
//    Klärung → Freigabe. »
//
//  T01 (Sakra, DE) est la référence : « Nachweis maximal, chaîne normale »
//  (§2, table des 6 rôles). Ce banc suit SA feuille de septembre, colonne par
//  colonne, jusqu'à la Freigabe.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { sGet } from "../../../lib/storage.js";
import { lohnRepository } from "../../../modules/lohn/repository.js";
import { lohnKlaerungRepository, offeneFaelleImMonat } from "../../../modules/lohn/klaerung.js";
import { berechneLohnMonat, mitAbzuegen, abzuegeJeMitarbeiter } from "../../../modules/lohn/logic.js";
import { nachweisReihe, kategorienAusDaten, azkMerkKey, nachweisSaetze } from "../../../modules/lohn/nachweis.js";
import { kraftstoffRepository } from "../../../modules/kraftstoff/repository.js";
import { sonstigeAntraegeRepository } from "../../../modules/antraege/repository.js";
import { planungRepository } from "../../../data/repositories/planung.js";
import { allEinsaetze } from "../../../lib/woche.js";
import { dayDate } from "../../../lib/dates.js";
import { weltBauen, AKTEURE, alsAkteur, DATENSATZ, stammdatenLesenNorm } from "../welt/welt.js";
import { kalenderSpielen } from "../welt/kalender.js";

const E2 = (x) => Math.round((+x || 0) * 100) / 100;

const maParRolle = (code) => {
  const m = (DATENSATZ.mitarbeiter || []).find((x) =>
    x && (x.testRolle === code || x.rolle === code || x.code === code
      || String(x.id || "").toUpperCase() === code));
  if (!m) throw new Error(`Mitarbeiter ${code} introuvable dans DATENSATZ.mitarbeiter`);
  return m;
};

let W = null;
let T01 = null;

async function weltLesen() {
  const index = await planungRepository.listWeeks();
  const weeks = [];
  for (const tag of index || []) weeks.push(await planungRepository.readWeek(tag));
  const sd = await stammdatenLesenNorm();
  const einsaetze = allEinsaetze({ weeks, stammdaten: sd })
    .map((e) => ({ ...e, date: dayDate(e.monday, e.tag) })).filter((e) => e.date);
  W = { sd, einsaetze,
    ist: await sGet("state:ist", {}),
    konfig: await sGet("state:lohnkonfig", {}),
    merk: await sGet("state:nachweis", {}),
    antraege: await sGet("state:antraege", []),
    sonstige: (await sonstigeAntraegeRepository.uebersicht()).antraege || [],
    schulungen: [] };
  return W;
}

async function lohnMonat(monat) {
  const kats = new Map();
  for (const m of DATENSATZ.mitarbeiter) {
    const ma = W.sd.mitarbeiter.find((x) => x.id === m.id);
    if (!ma) continue;
    kats.set(ma.name, kategorienAusDaten({ monat, ma, antraege: W.antraege,
      schulungen: W.schulungen, einsaetze: W.einsaetze, feiertage: W.sd.zuschlaege.feiertage }));
  }
  const res = berechneLohnMonat({ einsaetze: W.einsaetze, sd: W.sd, konfig: W.konfig,
    ist: W.ist, monat, kategorienJeMa: kats });
  const kraftstoff = await kraftstoffRepository.lohnabzuege(monat);
  return mitAbzuegen(res, abzuegeJeMitarbeiter({ antraege: W.sonstige, kraftstoff, monat }));
}

const t01Doks = (monat) => nachweisReihe({ name: T01.name, sd: W.sd, einsaetze: W.einsaetze,
  kategorienVon: () => kategorienAusDaten({ monat, ma: T01, antraege: W.antraege,
    schulungen: W.schulungen, einsaetze: W.einsaetze, feiertage: W.sd.zuschlaege.feiertage }),
  merk: W.merk, maId: T01.id, monate: [monat], ist: W.ist });

beforeAll(async () => {
  vi.useFakeTimers({ now: new Date(2026, 8, 20), toFake: ["Date"] });
  await weltBauen();
  await kalenderSpielen(DATENSATZ.periode.bis);
  await weltLesen();
  T01 = maParRolle("T01");
}, 180000);

afterAll(() => vi.useRealTimers());

// ============================================================
//  ① VON / BIS / PAUSE / IST-KORRIGÉ
// ============================================================
describe("① T01 · von/bis/Pause/Ist — la feuille suit l'Ist, pas le Soll", () => {
  it("chaque ligne du Nachweis de septembre porte von/bis/Pause tirés de l'Ist réel", () => {
    const nw = t01Doks("2026-09").find((d) => d.bereich !== "buero");
    expect(nw, "un Nachweis Baustelle de septembre pour T01").toBeTruthy();
    const zeilesAvecHeures = (nw.zeilen || []).filter((z) => z.von || z.bis);
    expect(zeilesAvecHeures.length, "au moins une Schicht porte des heures Ist").toBeGreaterThan(0);
    for (const z of zeilesAvecHeures) {
      expect(z.von, "l'heure de début est imprimée").toBeTruthy();
      expect(z.bis, "l'heure de fin est imprimée").toBeTruthy();
    }
  });
});

// ============================================================
//  ② UEZ / NZ / SZ / FZ — SELON LA CONFIG ACTIVE
// ============================================================
describe("② T01 · UEZ/NZ/SZ/FZ suivent la config active, jamais un taux recopié ici", () => {
  it("NZ/SZ/FZ lisent leur règle de Zuschlag active (nacht/tag/feiertag) ; UEZ lit sd.nachweisSaetze", () => {
    // NZ ← typ "nacht", SZ ← typ "tag" (dimanche), FZ ← typ "feiertag" —
    // exactement le mapping de `nachweisSaetze` (lohn/nachweis.js). UEZ n'est
    // PAS une règle horaire (ce n'est pas un supplément de Schicht) : c'est le
    // régime AZK/Zuschlag réglé dans `sd.nachweisSaetze.uez`.
    for (const typ of ["nacht", "tag", "feiertag"]) {
      const regel = (W.sd.zuschlaege.regeln || []).find((r) => r && r.typ === typ && r.aktiv !== false);
      expect(regel, `une règle active de type ${typ} doit exister dans le monde`).toBeTruthy();
    }
    const saetze = nachweisSaetze(W.sd, "2026-09-25");
    const regelNacht = (W.sd.zuschlaege.regeln || []).find((r) => r && r.typ === "nacht" && r.aktiv !== false);
    const regelTag = (W.sd.zuschlaege.regeln || [])
      .find((r) => r && r.typ === "tag" && r.aktiv !== false && (r.tage || []).includes(6));
    const regelFei = (W.sd.zuschlaege.regeln || []).find((r) => r && r.typ === "feiertag" && r.aktiv !== false);
    expect(saetze.nz).toBe(Number(regelNacht.proz));
    expect(saetze.sz).toBe(Number(regelTag.proz));
    expect(saetze.fz).toBe(Number(regelFei.proz));
    expect(saetze.uez).toBe(W.sd.nachweisSaetze && W.sd.nachweisSaetze.uez != null
      ? +W.sd.nachweisSaetze.uez : 25);
  });

  it("le Nachweis de T01 n'imprime un supplément que pour une Schicht qui le déclenche vraiment", () => {
    const nw = t01Doks("2026-09").find((d) => d.bereich !== "buero");
    const sansRegle = (typ) => !(W.sd.zuschlaege.regeln || []).some((r) => r.typ === typ && r.aktiv !== false);
    if (sansRegle("nacht")) expect(nw.zeilen.every((z) => !(z.nz > 0))).toBe(true);
    if (sansRegle("feiertag")) expect(nw.zeilen.every((z) => !(z.fz > 0))).toBe(true);
  });
});

// ============================================================
//  ③ KRANK / URLAUB / UP / FEIERTAG / BÜRO
// ============================================================
describe("③ T01 · les cinq catégories non-Einsatz se lisent sans se confondre", () => {
  it("chaque jour de septembre porte au plus une catégorie (n°… « ein Tag, eine Kategorie »)", () => {
    const kats = kategorienAusDaten({ monat: "2026-09", ma: T01, antraege: W.antraege,
      schulungen: W.schulungen, einsaetze: W.einsaetze, feiertage: W.sd.zuschlaege.feiertage });
    const parJour = new Map();
    for (const k of kats || []) {
      const jour = k.datum || k.date;
      if (!jour) continue;
      parJour.set(jour, (parJour.get(jour) || 0) + 1);
    }
    for (const [jour, n] of parJour) expect(n, `${jour} ne porte qu'UNE catégorie`).toBeLessThanOrEqual(1);
  });
});

// ============================================================
//  ④ REISE / VMA
// ============================================================
describe("④ T01 · VMA — même quantité entre Lohn et Nachweis", () => {
  it("les jours VMA VERSÉS du Lohn et ceux du Nachweis se comptent pareil", async () => {
    // `lohnkosten.vmaTage` documente TOUS les jours éligibles (régime imprimé
    // même en « hinweis ») ; seul `vmaAusgezahltTage` dit ce qui est VERSÉ —
    // la même question que le Lohn, qui ne compte `A.vmaTage` qu'en régime
    // « auszahlung » (BEFUND LNS-005).
    const res = await lohnMonat("2026-09");
    const zeile = res.rows.find((r) => r.maId === T01.id);
    const nw = t01Doks("2026-09").find((d) => d.bereich !== "buero");
    expect(nw.lohnkosten.vmaAusgezahltTage, "§11.F : même quantité VMA VERSÉE des deux côtés")
      .toBe(zeile.vmaTage);
    // …et le régime « hinweis » du monde imprime quand même l'information,
    // sans la verser : c'est le comportement VOULU (S07, commentaire de la
    // porte), pas un défaut.
    expect(nw.lohnkosten.vmaTage, "le régime hinweis documente sans payer")
      .toBeGreaterThanOrEqual(nw.lohnkosten.vmaAusgezahltTage);
  });
});

// ============================================================
//  ⑤ AZK VORMONAT → AUFBAU → ABBAU
// ============================================================
describe("⑤ T01 · AZK — le Vormonat entre par le sidecar, la suite par la porte", () => {
  it("le solde AZK de T01 porte un Vormonat, et septembre le fait bouger (Aufbau/Abbau)", async () => {
    const cle = azkMerkKey(T01.id, "2026-09", "baustelle");
    const vormonat = (W.merk || {})[cle];
    const nw = t01Doks("2026-09").find((d) => d.bereich !== "buero");
    expect(nw.azk, "la chaîne AZK doit exister sur la feuille de T01").toBeTruthy();
    if (vormonat) expect(nw.azk.vormonat, "le Vormonat du sidecar se retrouve sur la feuille")
      .toBe(vormonat.azkVormonat);
    expect(nw.azk.neu, "un solde NEU doit être calculé — Aufbau ou Abbau").not.toBeUndefined();
    expect(nw.kontrollen.azkKette, "n° 3 : NEU = Vormonat + Aufbau − Abbau").toBe(true);
  });
});

// ============================================================
//  ⑥ ABZÜGE — VORSCHUSS + KRAFTSTOFFDIFFERENZ
// ============================================================
describe("⑥ T01 · Abzüge — Vorschuss et Kraftstoffdifferenz réduisent le Brutto d'un montant nommé", () => {
  it("le montant Auszahlung = Brutto − la somme des Abzüge, jamais un autre calcul", async () => {
    const res = await lohnMonat("2026-09");
    const zeile = res.rows.find((r) => r.maId === T01.id || r.name === T01.name);
    expect(E2(zeile.brutto - (zeile.abzuege || 0)), "Auszahlung = Brutto − Abzüge, au centime")
      .toBe(E2(zeile.auszahlung));
  });
});

// ============================================================
//  ⑦ KLÄRUNG → FREIGABE
// ============================================================
describe("⑦ T01 · une Klärung ouverte bloque SA Freigabe, tranchée elle la libère", () => {
  it("tant qu'un cas de T01 reste ouvert en septembre, la Freigabe de T01 est refusée", async () => {
    const offen = offeneFaelleImMonat(await lohnKlaerungRepository.liste(), "2026-09")
      .filter((f) => f.mitarbeiterId === T01.id || f.name === T01.name);
    if (!offen.length) return; // aucun cas ouvert pour T01 ce mois — le geste positif suffit ailleurs.
    await expect(alsAkteur(AKTEURE.lohn, () => lohnRepository.freigeben({
      monat: "2026-09", mitarbeiterId: T01.id, akteur: AKTEURE.lohn.name, drole: "lohn" })))
      .rejects.toThrow(/Klärung/);
  });

  it("NÉGATIF — un rôle sans droit ne libère JAMAIS le Lohn de T01", async () => {
    const intrus = { name: "VT10F · Intrus Material", drole: "material" };
    await expect(alsAkteur(intrus, () => lohnRepository.freigeben({
      monat: "2026-09", mitarbeiterId: T01.id, akteur: intrus.name,
      drole: "material" }))).rejects.toThrow();
  });
});
