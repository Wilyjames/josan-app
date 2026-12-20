// ============================================================
//  ZWILLING · « Was wäre » complet (lot T9, M10 04.12) — LE TEMPS D'UN SCÉNARIO sur les 48 Abläufe de la prod
//  (fixtures/ablaeufe-prod-20261128-schutz.json, 227 étapes ; délais inventés 1–4 jours ouvrés), le câblage réel AVEC les liens QE,
//  les sous-Abläufe `schritt:`, la Besetzung (deux fonctions sans personne), les durées mesurées, 48 dossiers en cours et 48 étapes
//  suivies par le moteur. Chaque scénario est calculé au CLIC (jamais au rendu) : on mesure UN clic, pour chaque fait, chaque
//  Ablauf (× 50), chaque fonction. Borne : 250 ms par clic au pire (mesuré le 04.12 : voir la sortie du banc). DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { drahtKatalog } from "../drahtVorschlaege.js";
import { ereignisListe } from "../../../modules/tagesbericht/wasWaere.js";
import { ausfallKomplett, ereignisKomplett, mehrKomplett } from "../../../modules/tagesbericht/wasWaereKomplett.js";

const PROD = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/lib/zwilling/__tests__/fixtures/ablaeufe-prod-20261128-schutz.json"), "utf8")).ablaeufe;
const M = PROD.map((a, i) => ({ ...a, schritte: a.schritte.map((s, j) => ({ ...s, frist_werktage: ((i + j) % 4) + 1 })) }));
const FIDS = [...new Set(PROD.flatMap((a) => a.schritte.map((s) => s.funktion_id)))].sort();
const F = FIDS.map((id) => ({ id, name: `Funktion ${id}` }));
const ZU = FIDS.filter((f) => f !== "steuer" && f !== "bilanz_eingang").map((f) => ({ funktion_id: f, art: "haupt", gueltig_ab: "2026-01-01" }))
  .concat([{ funktion_id: "verwaltung", art: "vertretung", gueltig_ab: "2026-01-01" }]);
const LAUFEND = M.map((m, i) => ({ kette: { id: `k${i}`, kontext: { folge: { modell: { id: m.id, name: m.name } } } },
  lage: m.schritte.map((s, j) => ({ nr: s.nr, funktion_id: s.funktion_id, titel: s.titel, frist_werktage: s.frist_werktage, stand: j === 0 ? "offen" : "wartet" })) }));
const VERLAUF = { vorgaenge: M.map((m, i) => ({ id: `v${i}`, ablauf_id: m.id, nr: 1, anlass: `a${i}`, herkunft: "motor", funktion_id: m.schritte[0].funktion_id, frist: "2026-12-08", stand: "offen" })) };
const MESS = { tage: 30, schritte: M.slice(0, 25).flatMap((m) => m.schritte.slice(0, 2).map((s) => ({ ablauf_id: m.id, nr: s.nr, n: 7, median_wt: 3 }))) };
const HEUTE = "2026-12-03";
const D = drahtKatalog(true);
const gemeinsam = { modelle: M, funktionen: F, zuordnungen: ZU, heute: HEUTE, messung: MESS, dauerModus: "gemessen", draehte: D };

const zeit = (f) => { const t0 = performance.now(); const r = f(); return [performance.now() - t0, r]; };
const stat = (xs) => { const s = [...xs].sort((a, b) => a - b); return { n: s.length, median: +s[Math.floor(s.length / 2)].toFixed(2), max: +s[s.length - 1].toFixed(2) }; };

describe("T9 — temps d'un scénario (48 Abläufe, 227 étapes)", () => {
  it("la fixture : 48 Abläufe, 227 étapes", () => {
    expect(M.length).toBe(48);
    expect(M.reduce((n, m) => n + m.schritte.length, 0)).toBe(227);
  });
  it("chaque scénario, un clic : ≤ 250 ms au pire ; la mesure est écrite dans la sortie", () => {
    const liste = ereignisListe(M, D);
    const mess = { ereignis: [], kombi: [], mehr50: [], mehr50_kapazitaet: [], ausfall: [] };
    let schritteMax = 0;
    for (const e of liste) {
      const [t, r] = zeit(() => ereignisKomplett({ ...gemeinsam, ereignisId: e.id, ereignisse: liste }));
      expect(r.gueltig).toBe(true); mess.ereignis.push(t); schritteMax = Math.max(schritteMax, r.schritte || 0);
      const [t2, r2] = zeit(() => ereignisKomplett({ ...gemeinsam, ereignisId: e.id, ereignisse: liste, ausfall: { funktionId: "einsatzleitung", abTag: 2, tage: 10 } }));
      expect(r2.gueltig).toBe(true); mess.kombi.push(t2);
    }
    for (const m of M) {
      const [t, r] = zeit(() => mehrKomplett({ ...gemeinsam, laufend: LAUFEND, ablaufId: m.id, anzahl: 50 }));
      expect(r.gueltig).toBe(true); mess.mehr50.push(t); schritteMax = Math.max(schritteMax, r.summe || 0);
      const [t2] = zeit(() => mehrKomplett({ ...gemeinsam, laufend: LAUFEND, ablaufId: m.id, anzahl: 50, kapazitaet: Object.fromEntries(FIDS.map((f) => [f, 3])) }));
      mess.mehr50_kapazitaet.push(t2);
    }
    for (const f of FIDS) {
      const [t, r] = zeit(() => ausfallKomplett({ ...gemeinsam, laufend: LAUFEND, motor: VERLAUF, funktionId: f, abTag: 1, tage: 20 }));
      expect(r.gueltig).toBe(true); mess.ausfall.push(t);
    }
    const bericht = Object.fromEntries(Object.entries(mess).map(([k, v]) => [k, stat(v)]));
    console.log(`T9 TEMPO ${JSON.stringify({ ereignisse: liste.length, schritteMax, ...bericht })}`);
    for (const [k, v] of Object.entries(bericht)) expect(v.max, k).toBeLessThan(250);
  });
});
