// ============================================================
//  REPRISE (15.12.2026) — LES CHIFFRES FAUX DU REGISTRE Z ATTRIBUÉS À K10/14 (docs/zahlen/REGISTER-1215, branche
//  reprise/z-1215) : Z-REG-05 (correction 10, R21) et Z-ROB-14 (correction 14, R28 ; le registre : « Banc bei
//  reprise/k1014-1215 »). Valeurs d'or calculées à la main, ci-dessous, avant tout code. Même banc en UTC et en Berlin.
//
//  Z-REG-05 — Leitstand › Regelkreis schließt die Lücke. Le levier est ouvert le 13.12. 08:00 UTC (09:00 Berlin, jour
//    13.12.) à 107,2 Std. d'écart ; le 14.12. 09:00 UTC (25 Std. plus tard, ≥ 20 Std. : une mesure) l'écart est de
//    50 Std. ; aucune action au Verlauf. Or : 107,2 → 50 Std., Ausführung nicht belegt, kein Gewinn angerechnet ;
//    la marque n'est pas « Wirkt ». Aujourd'hui (clé AUS) : « Wirkt » — le chiffre faux.
//  Z-ROB-14 — une vue qui recharge une semaine (Kette) : KW 51 (lundi 14.12.) puis KW 52 (lundi 21.12.) ; la lecture de
//    KW 51 rend 312 Std. APRÈS celle de KW 52 (287 Std.). Or : sous « 21.12. », 287 Std., et jamais 312 Std. ; pendant la
//    lecture de KW 52 : « wird gelesen ». Aujourd'hui (clé AUS) : 312 Std. sous « 21.12. » pendant la lecture.
//  DONNÉES INVENTÉES. Moteur de hooks du dépôt (miniHooks.js).
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { miniReact, rendern, finden, zuruecksetzen } from "../../anforderungen/__tests__/miniHooks.js";

vi.mock("react", async (orig) => miniReact(await orig()));
const LS = new Map();
vi.stubGlobal("localStorage", { getItem: (k) => (LS.has(k) ? LS.get(k) : null), setItem: (k, v) => LS.set(k, String(v)), removeItem: (k) => LS.delete(k), key: (i) => [...LS.keys()][i] ?? null, get length() { return LS.size; }, clear: () => LS.clear() });

const R = await import("react");
const { _readFromFuerBank } = await import("../../../data/backendFlag.js");
const SK = await import("../../../lib/schalterKarte.js");
const S = await import("../q1Konzept/regelschleife.js");
const { schleifeTexte } = await import("../q1Konzept/RegelSchleife.jsx");
const { useStundenKetteDaten } = await import("../stundenKetteLaden.js");

const karte = (k) => { _readFromFuerBank(k); SK.schalterLeserSetzen(() => k); };
const Q1 = { "zwilling:q1_konzept_1213": "an" };
const KETTE = { "zwilling:stundenkette_1213": "an" };
beforeEach(() => { zuruecksetzen(); LS.clear(); });

// ---- Z-REG-05 ----
const K = (l) => ({ engpass: 5, engpassLuecke: l, sollLuecke: { 5: l } });
function regelkreis() {
  const s0 = S.schleifeSchritt(null, { kette: K(107.2), aus: [], jetzt: new Date("2026-12-13T07:00:00.000Z") });
  const g = S.schleifeStarten(s0, new Date("2026-12-13T08:00:00.000Z"));
  return S.schleifeSchritt(g, { kette: K(50), aus: [], jetzt: new Date("2026-12-14T09:00:00.000Z") });
}

describe("Z-REG-05 — Lücke 107,2 → 50 Std. · Hebel geöffnet, Ausführung nicht belegt — kein Gewinn angerechnet", () => {
  it("le calcul (inchangé) : levier ouvert, une mesure, 107,2 → 50", () => {
    const s = regelkreis();
    expect(s.hebel).toBeTruthy();
    expect([s.start_luecke, s.luecke]).toEqual([107.2, 50]);
  });
  it("clé hotfix:hebel_beleg_1215 AN : jamais « Wirkt » ; « Ausführung nicht belegt » ; aucun gain attribué", () => {
    karte({ ...Q1, "hotfix:hebel_beleg_1215": "an" });
    const t = schleifeTexte(regelkreis());
    expect(t.marke).toBe("Vorgeschlagen");
    expect(t.marke).not.toBe("Wirkt");
    expect(t.zeilen).toContain("Geöffnet am 13.12. bei 107,2 Std. · jetzt 50 Std.");
    expect(t.zeilen).toContain("Ausführung nicht belegt: der Verlauf ist nicht gelesen.");
    expect(t.zeilen).toContain("Dass jetzt weniger Stunden fehlen, wird dem Hebel nicht als Gewinn angerechnet.");
    expect(JSON.stringify(t)).toMatch(/(nicht|ohne) (belegt|nachgewiesen|Nachweis|geprüft)/i);   // l'assertion du registre (wartet-auf-korrektur)
  });
  it("clé AUS : le chiffre faux d'aujourd'hui (« Wirkt »), relevé tel quel", () => {
    karte(Q1);
    expect(schleifeTexte(regelkreis()).marke).toBe("Wirkt");
  });
});

// ---- Z-ROB-14 ----
function lecteur() { const offen = []; const lesen = () => new Promise((r) => { offen.push(r); }); lesen.offen = offen; return lesen; }
const flush = async () => { for (let k = 0; k < 20; k++) await Promise.resolve(); };
const std = (x) => `${x.toLocaleString("de-DE")} Std.`;
function Kette({ heute, lesen }) {
  const { daten } = useStundenKetteDaten(heute, { lesen });
  return R.createElement("p", { "data-z": `${heute} · ${daten ? std(daten.luecke) : "wird gelesen"}` });
}
const zeigt = async (heute, lesen) => finden(await rendern(R.createElement(Kette, { heute, lesen }), R), "data-z")[0].props["data-z"];
const KW51 = "2026-12-14", KW52 = "2026-12-21";

describe("Z-ROB-14 — keine späte Antwort einer alten Woche unter dem neuen Datum", () => {
  it("clé hotfix:periode_jeton_1215 AN : KW 51 (312 Std.) rendue après KW 52 (287 Std.) → 287 Std. sous le 21.12., jamais 312", async () => {
    karte({ ...KETTE, "hotfix:periode_jeton_1215": "an" });
    const lesen = lecteur();
    await zeigt(KW51, lesen);
    expect(await zeigt(KW52, lesen)).toBe(`${KW52} · wird gelesen`);
    lesen.offen[1]({ luecke: 287 }); await flush();
    expect(await zeigt(KW52, lesen)).toBe(`${KW52} · 287 Std.`);
    lesen.offen[0]({ luecke: 312 }); await flush();
    expect(await zeigt(KW52, lesen)).toBe(`${KW52} · 287 Std.`);
  });
  it("clé AN : KW 51 lue, puis passage à KW 52 : pendant la lecture, rien de KW 51 sous le 21.12.", async () => {
    karte({ ...KETTE, "hotfix:periode_jeton_1215": "an" });
    const lesen = lecteur();
    await zeigt(KW51, lesen);
    lesen.offen[0]({ luecke: 312 }); await flush();
    expect(await zeigt(KW52, lesen)).toBe(`${KW52} · wird gelesen`);
    lesen.offen[1]({ luecke: 287 }); await flush();
    expect(await zeigt(KW52, lesen)).toBe(`${KW52} · 287 Std.`);
  });
  it("clé AUS : le chiffre faux d'aujourd'hui (312 Std. de KW 51 sous le 21.12. pendant la lecture), relevé tel quel", async () => {
    karte(KETTE);
    const lesen = lecteur();
    await zeigt(KW51, lesen);
    lesen.offen[0]({ luecke: 312 }); await flush();
    expect(await zeigt(KW52, lesen)).toBe(`${KW52} · 312 Std.`);
  });
});
