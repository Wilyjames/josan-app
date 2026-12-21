// ============================================================
//  VERNETZUNG V6.verw.3c (17.12.2026) — les sept derniers Abläufe (wirkung/verwVerwaltungRest.js) ET LA COUVERTURE DU DOMAINE :
//   ① 7 gestes, tous à 1 avec leur raison ; aucun déclencheur, aucun exécuteur
//   ② chaque pas de chaque Ablauf confié à V6.verw (VERNETZUNG-ZUORDNUNG.json) a son geste dans le catalogue (KATALOG.json)
//      (même Ablauf, même pas) — V6.verw est complet ; aucun geste hors catalogue ; ids uniques dans tout le domaine
//  Rejoué en UTC et Europe/Berlin.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { gesteDeckel, gestenAlle } from "../gesten.js";
import { ABLAUF_DOMAENE } from "../domaenen.gen.js";
import { VERNETZUNG_SCHALTER } from "../stufe.js";
import { vernetzungLeserKarteSetzen, AUSFUEHRER_SCHALTER } from "../leser.js";
import { wirkungKarteSetzen, wirkungLaden, wirkungSchalter } from "../lauf.js";
import { VERW_VERWALTUNG_REST_GESTEN, VERW_VERWALTUNG_REST_AUSLOESER } from "../wirkung/verwVerwaltungRest.js";

const KATALOG = JSON.parse(readFileSync(new URL("../../../../docs/ablaeufe-1217/KATALOG.json", import.meta.url), "utf8"));
const ZUORDNUNG = JSON.parse(readFileSync(new URL("../../../../docs/ablaeufe-1217/VERNETZUNG-ZUORDNUNG.json", import.meta.url), "utf8"));
// Le périmètre de V6.verw : les Abläufe dont un Regler est confié aux lots V6.verw.1–3 (les automatismes serveur de D5, sans Regler, vont aux lots V8)
const V6_VERW = new Set(ZUORDNUNG.regler_ohne_wirkung.filter((e) => /^V6\.verw\./.test(String(e.lot || ""))).map((e) => e.ablauf));

describe("V6.verw.3c · ① les sept derniers pas", () => {
  it("7 gestes sur 7 Abläufe, 6 à 1 sans exécuteur ; Schreibrecht (rechte_setzen, plan.r2) à 4 ; aucun déclencheur", () => {
    expect(VERW_VERWALTUNG_REST_GESTEN.length).toBe(7);
    expect(new Set(VERW_VERWALTUNG_REST_GESTEN.map((g) => g.ablauf)).size).toBe(7);
    expect(VERW_VERWALTUNG_REST_AUSLOESER).toEqual([]);
    const rest = VERW_VERWALTUNG_REST_GESTEN.filter((g) => g.id !== "st.schreibrechteSetzen");
    expect(rest.every((g) => !g.ausfuehren && gesteDeckel(g, {}) === 1 && g.deckelGrund)).toBe(true);
    const sr = VERW_VERWALTUNG_REST_GESTEN.find((g) => g.id === "st.schreibrechteSetzen");   // V6.reprise plan.r2 : même porte que pl.app.schreibrechte.schreibrechtUmschalten
    expect([typeof sr.ausfuehren, typeof sr.rueckgaengig, gesteDeckel(sr, {})]).toEqual(["function", "function", 4]);
  });
});

describe("V6.verw.3c · ② couverture du domaine verw", () => {
  it("chaque pas d'un Ablauf verw du catalogue a un geste ; ids uniques", async () => {
    const keys = [VERNETZUNG_SCHALTER, AUSFUEHRER_SCHALTER, wirkungSchalter("verw")];
    const f = (k) => keys.includes(k); vernetzungLeserKarteSetzen(f); wirkungKarteSetzen(f);
    try { await wirkungLaden(); } finally { vernetzungLeserKarteSetzen(null); wirkungKarteSetzen(null); }
    const gesten = gestenAlle().filter((g) => ABLAUF_DOMAENE[g.ablauf] === "verw");
    const verw = KATALOG.ablaeufe.filter((a) => V6_VERW.has(a.id));
    expect(verw.length).toBe(V6_VERW.size);
    const haben = new Set(gesten.map((g) => `${g.ablauf}|${g.schritt}`));
    const fehlt = verw.flatMap((a) => (a.schritte || []).map((s) => `${a.id}|${s.geste}`)).filter((k) => !haben.has(k));
    expect(fehlt).toEqual([]);
    const katalog = new Set(KATALOG.ablaeufe.flatMap((a) => (a.schritte || []).map((s) => `${a.id}|${s.geste}`)));
    expect(gesten.map((g) => `${g.ablauf}|${g.schritt}`).filter((k) => !katalog.has(k))).toEqual([]);   // aucun geste hors catalogue
    expect(new Set(gesten.map((g) => g.id)).size).toBe(gesten.length);
  }, 60000);   // premier import du morceau wirkung (tous les domaines) : lent sous charge
});
