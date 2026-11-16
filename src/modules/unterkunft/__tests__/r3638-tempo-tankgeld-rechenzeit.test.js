// ============================================================
//  r3638 · K1-BAU-TEMPO (01.11.2026) — RECHENZEIT DES KRAFTSTOFF-LEITSTANDS.
//
//  Befund (Deploy-Profil Staging 01:29Z, kraftstoff/fuel, CPU×4) : lange Tasks
//  (3,0 s) mit Self-Time in unterkunft/tankgeld.js :172 (planTageAufBaustelle),
//  :502 (tankUnterkunftPruefung), :633 (missionTank). Der Leitstand rechnet die
//  Prüfung JEDER offenen Anfrage bei JEDEM Rendern neu ; jede Prüfung läuft durch
//  alle Wochen × Blöcke × 7 Tage × Personen (planTageAufBaustelle) und durch alle
//  Anfragen (tankDerWoche, missionTank) mit tankTagIso (Suche der Woche) je Anfrage.
//   ① Rechenzeit : 100 offene von 400 Anfragen, 60 Wochen × 30 Blöcke × 6 Personen,
//     ZWEI Renderdurchläufe (gleiche Daten) : der zweite < 200 ms (Basis : 400 ms
//     und mehr, jede Prüfung rechnet alles neu).
//   ② dasselbe Ergebnis, Feld für Feld, für jede Anfrage (mit und ohne Merkung).
//   ③ neue Wochen (neues Array) → neue Rechnung, kein alter Wert (Änderung sichtbar).
//  ERFUNDENE DATEN.
// ============================================================
import { describe, it, expect } from "vitest";
import { tankUnterkunftPruefung, planTageAufBaustelle, tankTagIso } from "../tankgeld.js";

const pad = (n) => String(n).padStart(2, "0");
const BS = Array.from({ length: 12 }, (_, i) => "Bank Baustelle " + i);
const NAMEN = Array.from({ length: 40 }, (_, i) => "Bank Person " + pad(i));

function welt({ wochen = 60, bloecke = 30, pers = 6, anfragen = 400, offen = 100 } = {}) {
  const weeks = [];
  const start = new Date(2025, 8, 1);
  for (let w = 0; w < wochen; w++) {
    const mo = new Date(start.getTime() + w * 7 * 86400000);
    const tag = `${pad(mo.getDate())}.${pad(mo.getMonth() + 1)}-w${w}`;
    weeks.push({ tag, monday: mo.toISOString(), blocks: Array.from({ length: bloecke }, (_, b) => ({
      titles: Array.from({ length: 7 }, (_, d) => (d < 5 ? BS[(w + b) % BS.length] : "")),
      days: Array.from({ length: 7 }, (_, d) => ({ status: (w + b + d) % 17 === 0 ? "Storniert" : "", uhrzeit: b % 5 === 0 ? "22:00-06:00" : "07:00-16:00" })),
      pers: Array.from({ length: pers }, (_, p) => ({ perDay: Array.from({ length: 7 }, () => ({ gemeldet: NAMEN[(b * pers + p) % NAMEN.length], abgerechnet: "" })) })),
    })) });
  }
  const liste = [];
  for (let i = 0; i < anfragen; i++) {
    const w = weeks[(i * 7) % wochen]; const b = i % bloecke; const d = i % 5; const p = i % pers;
    liste.push({ id: "bank-a-" + i, maId: "ma-" + ((b * pers + p) % NAMEN.length), name: NAMEN[(b * pers + p) % NAMEN.length],
      status: i < offen ? "eingereicht" : (i % 3 ? "genehmigt" : "ausgezahlt"), schichtId: `${w.tag}_${b}_${d}_${p}`,
      schichtInfo: { baustelle: w.blocks[b].titles[d] }, createdAt: new Date(Date.parse(w.monday) + d * 86400000).toISOString(),
      betragVorschlag: 20 + (i % 30), betragFreigegeben: i < offen ? null : 18 + (i % 30), km: 40 + (i % 60) });
  }
  return { weeks, anfragen: liste };
}

const tief = (x) => JSON.parse(JSON.stringify(x));
/** Ein Renderdurchlauf des Leitstands : die Prüfung jeder offenen Anfrage. */
function durchlauf(weeks, anfragen, frisch) {
  const aus = [];
  for (const a of anfragen) {
    if (a.status !== "eingereicht") continue;
    // `frisch` : neue Objekte je Aufruf — keine Merkung kann greifen (Verhalten der Basis).
    const w = frisch ? tief(weeks) : weeks; const l = frisch ? tief(anfragen) : anfragen;
    const an = frisch ? l.find((x) => x.id === a.id) : a;
    aus.push(tankUnterkunftPruefung({ anfrage: an, anfragen: l, weeks: w }));
  }
  return aus;
}
function zeit(fn) { const t0 = performance.now(); const r = fn(); return [performance.now() - t0, r]; }

describe("r3638 TEMPO · Kraftstoff-Leitstand Rechenzeit", () => {
  it("① zwei Renderdurchläufe (100 offene von 400, 60 Wochen) : der zweite < 200 ms", () => {
    const { weeks, anfragen } = welt();
    const [erster] = zeit(() => durchlauf(weeks, anfragen, false));
    const [zweiter] = zeit(() => durchlauf(weeks, anfragen, false));
    console.log(`MESSUNG ① 1. Durchlauf ${erster.toFixed(0)} ms · 2. Durchlauf ${zweiter.toFixed(0)} ms`);
    expect(zweiter, "zweiter Durchlauf (gleiche Daten, neues Rendern)").toBeLessThan(200);
  }, 120000);

  it("② dasselbe Ergebnis, Feld für Feld, mit und ohne Merkung", () => {
    const { weeks, anfragen } = welt({ wochen: 20, bloecke: 12, anfragen: 120, offen: 40 });
    const mit = durchlauf(weeks, anfragen, false);
    const nochmal = durchlauf(weeks, anfragen, false);
    const ohne = durchlauf(weeks, anfragen, true);
    expect(mit).toEqual(ohne);
    expect(nochmal).toEqual(ohne);
    expect(mit.some((p) => p && p.aktiv), "die Prüfung schlägt an").toBe(true);
    const a = anfragen[3];
    expect(planTageAufBaustelle({ weeks, maName: a.name, baustelle: a.schichtInfo.baustelle }))
      .toEqual(planTageAufBaustelle({ weeks: tief(weeks), maName: a.name, baustelle: a.schichtInfo.baustelle }));
    expect(tankTagIso(a, weeks)).toBe(tankTagIso(tief(a), tief(weeks)));
  });

  it("③ ein geänderter Plan (neues Array) wird neu gerechnet ; das Ergebnis bleibt veränderbar ohne Folgen", () => {
    const { weeks, anfragen } = welt({ wochen: 10, bloecke: 6, anfragen: 30, offen: 10 });
    const a = anfragen[0];
    const vorher = planTageAufBaustelle({ weeks, maName: a.name, baustelle: a.schichtInfo.baustelle });
    vorher.tage.push("9999-01-01");
    expect(planTageAufBaustelle({ weeks, maName: a.name, baustelle: a.schichtInfo.baustelle }).tage).not.toContain("9999-01-01");
    const neu = weeks.map((w) => ({ ...w, blocks: w.blocks.map((b) => ({ ...b, titles: b.titles.map(() => "Anderswo") })) }));
    expect(planTageAufBaustelle({ weeks: neu, maName: a.name, baustelle: a.schichtInfo.baustelle }).tage).toEqual([]);
    const k = a.schichtId.split("_")[0];
    const weeks2 = weeks.map((w) => (w.tag === k ? { ...w, monday: new Date(Date.parse(w.monday) + 7 * 86400000).toISOString() } : w));
    expect(tankTagIso(a, weeks2)).toBe(tankTagIso(tief(a), tief(weeks2)));
  });
});
