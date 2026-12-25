// ============================================================
//  VERNETZUNG V6.plan.1–6 (17.12.2026) — le domaine plan (wirkung/plan.js), complet :
//   ① clé vernetzung:wirkung_plan_1217 AUS → rien n'est chargé, même avec verw AN ; AN → le domaine se charge
//   ② 275 gestes sur 134 Abläufe (41 + 59 + 51 + 50 + 70, + 4 au 22.12 — C2-ROUGES p14, D1 réassemblé : 1 pas de plus dans wocheBestaetigen, 3 Abläufe du lot V6.plan.7) ; tous à 1 avec leur raison sauf le rappel d'Anforderung (3) ; ids uniques
//   ③ couverture : chaque pas des Abläufe confiés à V6.plan.1–6 (VERNETZUNG-ZUORDNUNG.json) a son geste au KATALOG.json
//  Rejoué en UTC et Europe/Berlin.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { gesteVon, gesteDeckel, gesteGrenzeText, _bancGestenLeeren } from "../gesten.js";
import { VERNETZUNG_SCHALTER } from "../stufe.js";
import { vernetzungLeserKarteSetzen, AUSFUEHRER_SCHALTER } from "../leser.js";
import { wirkungKarteSetzen, wirkungLaden, wirkungSchalter, ausloeserAlle, _bancLaufLeeren } from "../lauf.js";
import { PLAN_GESTEN, PLAN_AUSLOESER } from "../wirkung/plan.js";

const KATALOG = JSON.parse(readFileSync(new URL("../../../../docs/ablaeufe-1217/KATALOG.json", import.meta.url), "utf8"));
const ZUORDNUNG = JSON.parse(readFileSync(new URL("../../../../docs/ablaeufe-1217/VERNETZUNG-ZUORDNUNG.json", import.meta.url), "utf8"));
const karte = (keys) => { const f = (k) => keys.includes(k); vernetzungLeserKarteSetzen(f); wirkungKarteSetzen(f); };
afterEach(() => { karte([]); vernetzungLeserKarteSetzen(null); wirkungKarteSetzen(null); _bancLaufLeeren(); _bancGestenLeeren(); });

describe("V6.plan.1 · ① la clé du domaine", () => {
  it("plan AUS (verw AN) : plan n'est pas chargé ; plan AN : chargé, ses gestes lisibles", async () => {
    _bancLaufLeeren(); _bancGestenLeeren();
    karte([VERNETZUNG_SCHALTER, AUSFUEHRER_SCHALTER, wirkungSchalter("verw")]);
    expect(await wirkungLaden()).toEqual(["verw"]);
    expect(gesteVon("pl.app.antragEntscheidung.antragGenehmigen")).toBeFalsy();
    karte([VERNETZUNG_SCHALTER, AUSFUEHRER_SCHALTER, wirkungSchalter("plan")]);
    expect(await wirkungLaden()).toEqual(["verw", "plan"]);
    expect(gesteVon("pl.app.antragEntscheidung.antragGenehmigen")).toBeTruthy();
    expect(ausloeserAlle().filter((a) => a.domaene === "plan").map((a) => a.id)).toEqual(["pl.anforderungen.anforderungStellen.anforderungErinnern"]);
  }, 60000);   // premier import du morceau wirkung (tous les domaines) : lent sous charge
});

describe("V6.plan.1 · ② ③ gestes, plafonds, couverture", () => {
  it("275 gestes, 134 Abläufe, plafonds 1/2/3/4 (reprise), raison sous 4 ; ids uniques ; aucun pas oublié, aucun hors catalogue", () => {
    expect(PLAN_GESTEN.length).toBe(275); // C2-ROUGES p14 (22.12.2026) : D1 réassemblé (488 gestes) — 271 + 4 (plafond 1)
    expect(new Set(PLAN_GESTEN.map((g) => g.id)).size).toBe(275);
    expect(new Set(PLAN_GESTEN.map((g) => g.ablauf)).size).toBe(134);
    expect(PLAN_AUSLOESER.map((a) => a.id)).toEqual(["pl.anforderungen.anforderungStellen.anforderungErinnern"]);
    // V6.reprise plan.r1 : les pas à porte de module montent à ce que le code permet (r1 + r2 : 10 à 2, 23 à 3, 17 à 4) ; voir wirkung-plan-reprise.test.js
    const stufen = {}; for (const g of PLAN_GESTEN) stufen[gesteDeckel(g, {})] = (stufen[gesteDeckel(g, {})] || 0) + 1;
    expect(stufen).toEqual({ 1: 226, 2: 10, 3: 2, 4: 37 });   // 25.12. : drei Folgen löschten allein (allein-1225.test.js)   // JUMEAU-2 24.12 : vingt pas ont leur retour (plan-komm-rueckweg-1224.test.js)
    expect(PLAN_GESTEN.filter((g) => gesteDeckel(g, {}) < 4).every((g) => g.deckelGrund)).toBe(true);
    expect(gesteGrenzeText(PLAN_GESTEN.find((g) => g.id === "pl.app.lnKlassisch.lnGeprueft"))).toBe("Wird über einen Zustand des offenen Fensters geschrieben (App.jsx: setFin, updateWeek, setStammdaten …): kein Schreibweg außerhalb: höchstens Stufe 1");   // V6.reprise plan.r2 : setLnState
    expect(gesteGrenzeText(PLAN_GESTEN.find((g) => g.id === "pl.app.istZeitEntscheiden.istZeitBestaetigen"))).toBe("Wird über einen Zustand des offenen Fensters geschrieben (App.jsx: setFin, updateWeek, setStammdaten …): kein Schreibweg außerhalb: höchstens Stufe 1");   // V6.reprise plan.r2 : setIst
    const lot = new Set(ZUORDNUNG.regler_ohne_wirkung.filter((e) => e.ablauf && /^V6\.plan\./.test(String(e.lot || ""))).map((e) => e.ablauf));
    const haben = new Set(PLAN_GESTEN.map((g) => `${g.ablauf}|${g.schritt}`));
    const soll = KATALOG.ablaeufe.filter((a) => lot.has(a.id)).flatMap((a) => a.schritte.map((s) => `${a.id}|${s.geste}`));
    expect(lot.size).toBe(134);
    expect(soll.filter((k) => !haben.has(k))).toEqual([]);
    expect([...haben].filter((k) => !soll.includes(k))).toEqual([]);
  });
});
