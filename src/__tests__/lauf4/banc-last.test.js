// ============================================================
//  LAUF 4 · LE BANC À LA CHARGE D'UN JOUR RÉEL (Wortlaut 540, concept §4.1 et §10).
//
//  Le jour 1 du monde VT2609, tel que le SOL le porte (datensatz.json, déplié
//  par entfalten.js, rien de recopié) : les seize Schichten du 26.11, posées
//  par l'Einsatzleitung, confirmées chacune par son homme, constatées le soir ;
//  les quatre Bürotage, saisis puis contrôlés par la Lohn ; puis la Lohn relit
//  le Lohn-Monat de chacun. Les gestes sont ENGENDRÉS ici depuis le sol, au
//  format du Drehbuch (geste-schema.mjs), et joués par le joueur du banc avec
//  leurs contrôles du Gate Sweep.
//
//  L'ORACLE DU JOUR vient d'ailleurs : le même jour bâti par le générateur
//  (mondeJusqua("2026-11-26") de messung.js, qui joue kalender.js), lu par le
//  même lecteur (lohnMonat). Deux chemins, l'un par les gestes et l'autre par
//  le calendrier, doivent rendre les mêmes heures et le même Lohn par homme.
//
//  La durée mesurée de ce jour est écrite dans la sortie du banc et reprise
//  au compte rendu du lot (docs/AUTOPILOT/VT2609/LAUF-4/RAPPORTS/K2.md).
// ============================================================
import { berlinZurueck } from "./_berlin.js";   // rouge-t1 (13.12) : en premier, comme M9 (01.12) — le joueur exige Europe/Berlin (spieler.mjs:92) ; sous TZ=UTC la charge du 26.11 tombait sur ce refus (hier : aucun fuseau posé)
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { kalenderEntfalten } from "../vt2609/welt/entfalten.js";
import { DATENSATZ } from "../vt2609/welt/welt.js";
import { mondeJusqua, lohnMonat, E2 } from "../vt2609/welt/messung.js";
import { pruefeGeste } from "../../../scripts/v10/lauf4/geste-schema.mjs";
import { tagSpielen, weltJ0 } from "../../../scripts/v10/lauf4/banc/spieler.mjs";
import { weltLesen } from "../../../scripts/v10/lauf4/banc/leser.mjs";

const TAG = "2026-11-26";
const TMP = mkdtempSync(join(tmpdir(), "lauf4-last-"));
const hm = (min) => `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;
const M = (id) => id.toUpperCase();

/** Les gestes du 26.11, engendrés depuis le sol ; `soll` : le Lohn-Monat de l'oracle par homme. */
function gestenAusDemSol(soll) {
  const ent = kalenderEntfalten();
  const schichten = ent.schichten.filter((s) => s.datum === TAG);
  const buero = ent.buero.filter((b) => b.datum === TAG);
  const g = [];
  const basis = (x) => ({ tag: TAG, quelle: "v3", herkunft: `datensatz.json (sol), engendré par banc-last`, banc: { spielbar: true }, ecran: { spielbar: true }, ...x });
  const EL = { profil: "einsatzleiter", konto: "p-vt2609-einsatzleiter" };
  const LOHN = { profil: "lohn", konto: "p-vt2609-lohn" };
  const GF = { profil: "gf", konto: "p-vt2609-gf" };
  schichten.forEach((s, i) => {
    const ref = { maId: s.maId, baustelle: s.baustelle };
    const schicht = `${s.von}-${s.bis}`;
    const kenn = `${M(s.maId)}-${s.baustelle}`;
    g.push(basis({ id: `${TAG}|einsatzleiter|schicht-setzen|${kenn}`, uhr: `${TAG}T${hm(300 + i)}`, akteur: EL,
      tor: "planungRepository.writeWeekZusammengefuehrt",
      eingabe: { maId: s.maId, baustelle: s.baustelle, von: s.von, bis: s.bis, funktion: s.funktion },
      erwartet: { ergebnis: "ok" },
      lesen: [{ profil: "einsatzleiter", schirm: "wochenplan", anker: "wochenplan.zeile", wert: schicht, zustand: "offen", ref }],
      kontrollen: ["GOOD ACTOR", "WRONG ACTOR", "IDEMPOTENCE"], deckt: ["tor:planungRepository.writeWeekZusammengefuehrt"],
      text: `Schicht ${M(s.maId)} · ${s.baustelle} · ${s.funktion} · ${schicht}` }));
    g.push(basis({ id: `${TAG}|mitarbeiter|schicht-bestaetigen|${kenn}`, uhr: `${TAG}T${hm(330 + i)}`, akteur: { profil: "mitarbeiter", konto: `p-vt2609-${s.maId}` },
      tor: "bestaetigungRepository.antwort",
      eingabe: { baustelle: s.baustelle, schicht, antwort: "bestaetigt" },
      erwartet: { ergebnis: "ok" },
      lesen: [{ profil: "mitarbeiter", schirm: "plan", anker: "bestaetigung.zeile", zustand: "bestätigt" }],
      kontrollen: ["GOOD ACTOR", "WRONG ACTOR", "AUDIT", "NOTIFICATION", "RÜCKWEG"],
      kontrollParameter: { NOTIFICATION: { an: "dispo:einsatzleiter" }, "RÜCKWEG": { eingabe: { grund: "LAUF 4 · Rückweg" } } },
      deckt: ["tor:bestaetigungRepository.antwort"], nach: [`${TAG}|einsatzleiter|schicht-setzen|${kenn}`],
      text: `${M(s.maId)} confirme sa Schicht de ${s.baustelle} (${schicht})` }));
    g.push(basis({ id: `${TAG}|einsatzleiter|durchfuehrung|${kenn}`, uhr: `${TAG}T${hm(19 * 60 + 30 + i)}`, akteur: EL,
      tor: "durchfuehrungRepository.setzen",
      eingabe: { maId: s.maId, baustelle: s.baustelle, schicht, status: "durchgefuehrt" },
      erwartet: { ergebnis: "ok" },
      lesen: [{ profil: "einsatzleiter", schirm: "durchfuehrung", anker: "durchfuehrung", zustand: "durchgeführt", ref: { ...ref, schicht } }],
      kontrollen: ["GOOD ACTOR", "WRONG ACTOR", "AUDIT", "IDEMPOTENCE"], deckt: ["tor:durchfuehrungRepository.setzen"],
      nach: [`${TAG}|mitarbeiter|schicht-bestaetigen|${kenn}`],
      text: `L'Einsatzleitung constate la Schicht de ${M(s.maId)} à ${s.baustelle}` }));
  });
  buero.forEach((b, i) => {
    g.push(basis({ id: `${TAG}|lohn|buero-eintragen|${M(b.maId)}`, uhr: `${TAG}T${hm(12 * 60 + 5 + i)}`, akteur: LOHN,
      tor: "bueroRepository.eintragen", eingabe: { maId: b.maId, von: b.von, bis: b.bis, notiz: "Bürotag" },
      erwartet: { ergebnis: "ok" },
      lesen: [{ profil: "lohn", schirm: "buero", anker: "buero-erfassung-kalender", zustand: "erfasst", ref: { maId: b.maId } }],
      kontrollen: ["GOOD ACTOR", "WRONG ACTOR", "AUDIT", "CLOSED MONTH"], deckt: ["tor:bueroRepository.eintragen"],
      text: `Bürotag ${M(b.maId)} ${b.von}-${b.bis}, saisi` }));
    g.push(basis({ id: `${TAG}|gf|buero-pruefen|${M(b.maId)}`, uhr: `${TAG}T${hm(12 * 60 + 30 + i)}`, akteur: GF,   // QCM B6 : quatre yeux, la GF valide la saisie de la Lohn
      tor: "bueroRepository.pruefen", eingabe: { maId: b.maId },
      erwartet: { ergebnis: "ok" },
      lesen: [{ profil: "lohn", schirm: "buero", anker: "buero-erfassung-kalender", zustand: "geprüft", ref: { maId: b.maId } }],
      kontrollen: ["GOOD ACTOR", "AUDIT", "NOTIFICATION"], kontrollParameter: { NOTIFICATION: { an: `ma:${b.maId}` } },
      deckt: ["tor:bueroRepository.pruefen"], nach: [`${TAG}|lohn|buero-eintragen|${M(b.maId)}`],
      text: `Bürotag ${M(b.maId)}, contrôlé par la GF (quatre yeux)` }));
  });
  const leute = [...new Set(schichten.map((s) => s.maId))].sort();
  leute.forEach((maId, i) => {
    g.push(basis({ id: `${TAG}|lohn|lohn-monat-relesen|${M(maId)}`, uhr: `${TAG}T${hm(21 * 60 + i)}`, akteur: LOHN,
      tor: null,
      erwartet: { ergebnis: "ok", werte: [{ was: `Einsatzstunden ${M(maId)} 2026-11`, wert: soll[maId].einsatzStd, schirm: "lohn-monat", ref: { maId, monat: "2026-11" } },
        { was: `Grundlohn ${M(maId)} 2026-11`, wert: soll[maId].grund, schirm: "lohn-monat", feld: "grund", ref: { maId, monat: "2026-11" } }] },
      lesen: [{ profil: "lohn", schirm: "lohn-monat", anker: ".lm-det", wert: soll[maId].einsatzStd, ref: { maId, monat: "2026-11" } }],
      kontrollen: [], deckt: ["ansicht:lohnmonat"],
      text: `La Lohn relit le Lohn-Monat de ${M(maId)} : ${soll[maId].einsatzStd} h` }));
  });
  return { gesten: g, schichten, buero, leute };
}

let SOLL = null; let PLAN = null; let R = null; let IST = null;

beforeAll(async () => {
  vi.useFakeTimers({ now: new Date(2026, 10, 25, 6), toFake: ["Date"] });
  // L'oracle du jour : le même jour par le calendrier du générateur, lu par lohnMonat.
  const W = await mondeJusqua(TAG);
  const res = await lohnMonat(W, "2026-11");
  SOLL = Object.fromEntries(res.rows.filter((r) => r.maId).map((r) => [r.maId, { einsatzStd: E2(r.einsatzStd), grund: E2(r.grund), count: r.count }]));
  // Le même jour par les gestes, depuis le J0.
  const j0 = await weltJ0();
  PLAN = gestenAusDemSol(SOLL);
  R = await tagSpielen({ tag: TAG, gesten: PLAN.gesten, aus: TMP, start: j0, schreiben: false });
  const resBanc = await lohnMonat(await weltLesen(), "2026-11");
  IST = Object.fromEntries(resBanc.rows.filter((r) => r.maId).map((r) => [r.maId, { einsatzStd: E2(r.einsatzStd), grund: E2(r.grund), count: r.count }]));
}, 600000);
afterAll(() => {
  vi.useRealTimers();
  berlinZurueck();   // rouge-t1 (13.12) : le fuseau d'avant le banc
  try { rmSync(TMP, { recursive: true, force: true }); } catch { /* dossier temporaire */ }
});

describe("LAUF 4 · banc · le 26.11 du sol, à sa charge réelle", () => {
  it("① le sol porte seize Schichten et quatre Bürotage le 26.11, et chaque geste engendré est conforme au schéma", () => {
    expect(PLAN.schichten).toHaveLength(16);
    expect(PLAN.buero).toHaveLength(4);
    for (const g of PLAN.gesten) expect(pruefeGeste(g), g.id).toEqual([]);
    expect(PLAN.gesten.length).toBe(16 * 3 + 4 * 2 + PLAN.leute.length);
  });

  it("② chaque geste est vert au banc, contrôles compris", () => {
    const rot = R.zeilen.filter((z) => z.verdict !== "PASS").map((z) => `${z.id} : ${z.verdict} · ${z.motif}`);
    expect(rot).toEqual([]);
    expect(R.zeilen).toHaveLength(PLAN.gesten.length);
  });

  it("③ deux chemins, un même Lohn-Monat : les gestes égalent le calendrier du générateur, homme par homme", () => {
    expect(Object.keys(IST).sort()).toEqual(PLAN.leute);
    expect(IST).toEqual(Object.fromEntries(PLAN.leute.map((m) => [m, SOLL[m]])));
    // Témoin contraire : l'oracle n'est pas vide, et il distingue les hommes.
    expect(new Set(Object.values(SOLL).map((x) => x.einsatzStd)).size).toBeGreaterThan(1);
    expect(Object.values(SOLL).every((x) => x.einsatzStd > 0)).toBe(true);
  });

  it("④ la double journée de M04 (B01 le matin, B07 l'après-midi) se pose, se confirme et se paie en deux Kästen", () => {
    const m04 = PLAN.schichten.filter((s) => s.maId === "m04");
    expect(m04.map((s) => s.baustelle).sort()).toEqual(["B01", "B07"]);
    expect(IST.m04.count).toBe(2);
  });

  it("⑤ la durée mesurée du jour", () => {
    const essais = R.zeilen.reduce((s, z) => s + (z.kontrollen || []).length, 0);
    const lignes = { gesten: R.zeilen.length, essais, ms: R.dauer.gesten_ms, msParGeste: Math.round(R.dauer.gesten_ms / R.zeilen.length) };
    console.log(`[LAUF 4 · banc-last] ${TAG} : ${lignes.gesten} gestes, ${lignes.essais} essais, ${lignes.ms} ms (${lignes.msParGeste} ms par geste) ; ${DATENSATZ.mitarbeiter.length} hommes au monde`);
    expect(R.dauer.gesten_ms).toBeLessThan(120000);
  });
});
