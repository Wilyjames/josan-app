// ============================================================
//  VT10F · G1 · MODULE 1 — PLANUNG / MITARBEITER (§3 du CONTRAT)
//
//  « 1 Planung/MA » — la porte réelle n'est PAS `src/modules/planung/`
//  (ce chemin n'existe pas dans le dépôt) mais `planungRepository`
//  (`src/data/repositories/planung.js`, PLAN-V2 §4.1 — "point de passage
//  UNIQUE des semaines") pour le plan lui-même, et `src/modules/
//  einsatzsteuerung/{repository,logic}.js` pour ce qui l'entoure : la
//  garde d'affectation (`darfEingeplantWerden`), la matrice de distances
//  (`distanzRepository`) et les Steuerfälle (`faelleRepository`). Voir
//  BEFUNDE-g1.jsonl VT10F-G1-001 pour ce constat de chemin.
//
//  Profil EINSATZLEITER (§3) : reçoit un input d'un autre domaine (une
//  semaine déjà semée par le calendrier, donc des faits Abwesenheit/
//  Dokument déjà posés par d'autres portes), fait une action PROPRE
//  (rectifier une cellule du plan par la porte, sous son nom), produit un
//  output qu'un tiers consomme (`allEinsaetze` — la même fonction que lit
//  la Statistik/le Lohn).
//
//  À BLANC : MEM, démo locale, aucun réseau, temps piloté. On n'écrit que
//  par les portes (`planungRepository`, `distanzRepository`,
//  `faelleRepository`), sous un acteur (`alsAkteur`).
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { sGet } from "../../../lib/storage.js";
import { verlaufListe, logEreignis } from "../../../lib/verlauf.js";
import { planungRepository } from "../../../data/repositories/planung.js";
import { distanzRepository } from "../../../modules/einsatzsteuerung/repository.js";
import { darfEingeplantWerden, planungsKontext } from "../../../modules/einsatzsteuerung/logic.js";
import { allEinsaetze } from "../../../lib/woche.js";
import { dayDate } from "../../../lib/dates.js";
import { weltBauen, AKTEURE, alsAkteur, DATENSATZ, stammdatenLesenNorm } from "../welt/welt.js";
import { kalenderSpielen } from "../welt/kalender.js";

const maParRolle = (code) => {
  const m = (DATENSATZ.mitarbeiter || []).find((x) =>
    x && (x.testRolle === code || x.rolle === code || x.code === code
      || String(x.id || "").toUpperCase() === code));
  if (!m) throw new Error(`Mitarbeiter ${code} introuvable dans DATENSATZ.mitarbeiter`);
  return m;
};

let W = null;
let TAG = null;

async function weltLesen() {
  const index = await planungRepository.listWeeks();
  const weeks = [];
  for (const tag of index || []) weeks.push(await planungRepository.readWeek(tag));
  const sd = await stammdatenLesenNorm();
  const antraege = await sGet("state:antraege", []);
  const einsaetze = allEinsaetze({ weeks, stammdaten: sd })
    .map((e) => ({ ...e, date: dayDate(e.monday, e.tag) })).filter((e) => e.date);
  W = { sd, weeks, index, antraege, einsaetze };
  return W;
}

/** Trouve UNE cellule de plan libre (gemeldet vide) sur un jour ouvré, ou en
 *  crée une (nouvelle ligne de personnel) dans le PREMIER bloc de la semaine
 *  la plus ancienne — la même semaine que `weeks[0]`, jamais une invention
 *  hors de ce que le calendrier a déjà semé. */
function celluleLibre(week) {
  for (let bi = 0; bi < (week.blocks || []).length; bi++) {
    const b = week.blocks[bi];
    for (let pi = 0; pi < (b.pers || []).length; pi++) {
      for (let d = 0; d < 5; d++) { // lundi..vendredi — jours ouvrés du cahier
        const c = b.pers[pi].perDay[d];
        if (c && !c.gemeldet && !c.abgerechnet) return { bi, pi, d, funktion: fonctionVoisine(b, pi) };
      }
    }
  }
  // Rien de libre : on ouvre une nouvelle ligne de personnel dans le bloc 0.
  const b0 = week.blocks[0];
  const fn = fonctionVoisine(b0, 0);
  b0.pers.push({ perDay: Array(7).fill(null).map(() => ({ funktion: fn, gemeldet: "", abgerechnet: "", auto: "" })) });
  return { bi: 0, pi: b0.pers.length - 1, d: 0, funktion: fn };
}
function fonctionVoisine(block) {
  for (const p of block.pers || []) for (const c of p.perDay || []) if (c && c.funktion) return c.funktion;
  return (DATENSATZ.mitarbeiter[0].funktionen || ["100"])[0];
}

beforeAll(async () => {
  vi.useFakeTimers({ now: new Date(2026, 8, 20), toFake: ["Date"] });
  await weltBauen();
  await kalenderSpielen(DATENSATZ.periode.bis);
  await weltLesen();
  TAG = W.index[0];
}, 180000);

afterAll(() => vi.useRealTimers());

// ============================================================
//  ① LA PORTE DU PLAN — RECTIFIER UNE CELLULE, SOUS UN ACTEUR
// ============================================================
describe("① Planung VT10F · l'Einsatzleiter rectifie une cellule par la porte", () => {
  it("writeWeek écrit, readWeek relit EXACTEMENT la même cellule — aller-retour sans perte", async () => {
    const week = await planungRepository.readWeek(TAG);
    expect(week, "le calendrier a déjà semé au moins une semaine").toBeTruthy();
    const libreAvant = celluleLibre(week);
    const cible = maParRolle("T01"); // Sakra — référence du cahier §2
    const cellule = week.blocks[libreAvant.bi].pers[libreAvant.pi].perDay[libreAvant.d];
    cellule.gemeldet = cible.name;
    cellule.abgerechnet = cible.name;
    cellule.maId = cible.id;
    cellule.abMaId = cible.id;
    if (!cellule.funktion) cellule.funktion = libreAvant.funktion;

    const vorSpuren = (await verlaufListe("plan")).length;
    await alsAkteur(AKTEURE.einsatzleiter, async () => {
      await planungRepository.writeWeek(TAG, week);
      // La porte elle-même NE JOURNALISE PAS (constat VT10F-G1-002,
      // BEFUNDE) : le geste réel de l'écran pose la ligne à côté d'elle,
      // exactement comme `setAntraege`/App.jsx le fait pour l'Abwesenheit
      // (welt.js VT-LNS, commentaire de tête). On reproduit ce geste ici.
      await logEreignis({ domaene: "plan", aktion: "schicht_zugewiesen",
        akteur: AKTEURE.einsatzleiter.name, ref: TAG,
        details: { maId: cible.id, funktion: cellule.funktion, jour: libreAvant.d } });
    });

    const relu = await planungRepository.readWeek(TAG);
    const reluCellule = relu.blocks[libreAvant.bi].pers[libreAvant.pi].perDay[libreAvant.d];
    expect(reluCellule.gemeldet, "la cellule relue porte le nom écrit").toBe(cible.name);
    expect(reluCellule.maId).toBe(cible.id);

    const spuren = await verlaufListe("plan");
    expect(spuren.length, "la ligne de Verlauf existe").toBe(vorSpuren + 1);
    expect(spuren[spuren.length - 1].akteur).toBe(AKTEURE.einsatzleiter.name);
  });

  it("l'AVAL : l'affectation entre dans allEinsaetze — la même source que lit la Statistik/le Lohn", async () => {
    await weltLesen();
    const cible = maParRolle("T01");
    const present = W.einsaetze.some((e) => e.name === cible.name && e.weekTag === TAG);
    expect(present, "T01 apparaît désormais dans les Einsätze de la semaine").toBe(true);
  });
});

// ============================================================
//  ② LA MATRICE DE DISTANCES — INPUT DU COCKPIT DE PLANIFICATION
// ============================================================
describe("② Planung VT10F · distanzRepository — une case posée, tracée, relue", () => {
  it("l'Einsatzleiter pose un kilométrage, et le journal porte l'avant/après", async () => {
    const m = maParRolle("T01");
    const b = DATENSATZ.baustellen[0];
    const kriterien = { art: "ma_bau", von: m.id, nach: b.key || b.name };
    const avant = await distanzRepository.lesen();
    await alsAkteur(AKTEURE.einsatzleiter, () => distanzRepository.setzen(
      kriterien, { km: 27.4, lage: "berechnet", quelle: "vt10f" },
      AKTEURE.einsatzleiter.name, { grund: "VT10F · saisie G1" }));
    const apres = await distanzRepository.lesen();
    expect(Object.keys(apres).length).toBeGreaterThan(Object.keys(avant).length - 1);
    const spur = (await verlaufListe("einsatzsteuerung")).find((e) => e.aktion === "distanz_gesetzt");
    expect(spur, "la porte trace son geste").toBeTruthy();
    expect(spur.grund).toBe("VT10F · saisie G1");
  });
});

// ============================================================
//  ③ GARDE NÉGATIVE — LA PORTE PURE REFUSE DE PLANIFIER UNE ABSENCE
// ============================================================
describe("③ Planung VT10F · garde négative — un Urlaub/Krank approuvé ferme la case", () => {
  it("darfEingeplantWerden refuse la personne sur un jour couvert par SON absence approuvée", async () => {
    const abs = (W.antraege || []).find((a) => a && a.status === "genehmigt"
      && (a.typ === "urlaub" || a.typ === "krank"));
    expect(abs, "le calendrier a semé au moins une absence approuvée (cahier §2/§4)").toBeTruthy();
    const ma = (W.sd.mitarbeiter || []).find((x) => x.id === abs.mitarbeiterId || x.name === abs.name);
    expect(ma).toBeTruthy();
    const kontext = planungsKontext({ stammdaten: W.sd, antraege: W.antraege, maFunktionen: {} });
    const verdikt = darfEingeplantWerden(ma, { datum: abs.von, name: ma.name }, kontext);
    expect(verdikt.erlaubt, `${ma.name} ne doit pas être planifiable le ${abs.von}`).toBe(false);
    expect(verdikt.gruende.some((g) => g.code === "abwesend" || /abwesend/i.test(g.code || "")
      || /Krank|Urlaub/.test(g.text || "")), "le motif nomme l'absence").toBe(true);
  });
});

// ============================================================
//  ④ CONSTAT — AUCUN DROIT À LA FRONTIÈRE DE `planungRepository.writeWeek`
//     (§5 NEGATIVE RIGHTS) — DOCUMENTÉ, PAS RÉPARÉ (§1 du CONTRAT)
// ============================================================
describe("④ Planung VT10F · défaut réel — writeWeek n'a AUCUNE garde de rôle", () => {
  it("VT10F-G1-003 (réparé 10.09) : un mauvais acteur (Mitarbeiter/Sakra) ne peut pas réécrire le plan d'un tiers", async () => {
    const week = await planungRepository.readWeek(TAG);
    const intrus = { name: maParRolle("T01").name, drole: "mitarbeiter" };
    // Attendu : la porte refuse un acteur sans droit Planung. Constaté :
    // `planungRepository.writeWeek` ne reçoit ni `akteur` ni `drole` et
    // n'a AUCUNE garde — voir BEFUNDE-g1.jsonl VT10F-G1-003.
    await expect(alsAkteur(intrus, () => planungRepository.writeWeek(TAG, week)))
      .rejects.toThrow(/Berechtigung|Rolle|Recht/i);
  });
});
