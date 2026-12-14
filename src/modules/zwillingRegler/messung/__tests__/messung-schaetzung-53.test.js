// ============================================================
//  MESURE · ligne 53 (13.12.2026) — une mesure absente reçoit une estimation MARQUÉE, remplacée par la mesure dès qu'elle
//  existe (clé zwilling:messung_alles_1213). Maillons 4-6 ; base = l'historique hebdomadaire mesuré. Jamais sans base ;
//  jamais compté « gemessen » ; jamais en aperçu. AUS : la chaîne d'hier. UTC puis Europe/Berlin. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { ketteSchaetzen, ueblicherUebergang, istSchaetzung } from "../schaetzung.js";
import { ketteRechnen } from "../../stundenKette.js";

const KEY = "zwilling:messung_alles_1213";
afterEach(() => { vi.resetModules(); });

// historie : 4 semaines, maillon 1 = 100 h ; 4 = 90 / 92 / 88 / 94 ; 5 = 80 / 70 / 75 / 85 ; 6 : une seule semaine
const Z = (montag, glied, stunden) => ({ montag, glied, stunden });
const HIST = { zeilen: [
  ...["2026-11-16", "2026-11-23", "2026-11-30", "2026-12-07"].flatMap((m) => [Z(m, 1, 100), Z(m, 3, 100)]),
  Z("2026-11-16", 4, 90), Z("2026-11-23", 4, 92), Z("2026-11-30", 4, 88), Z("2026-12-07", 4, 94),
  Z("2026-11-16", 5, 80), Z("2026-11-23", 5, 70), Z("2026-11-30", 5, 75), Z("2026-12-07", 5, 85),
  Z("2026-12-07", 6, 60),
] };

describe("ligne 53 — l'observateur", () => {
  it("passage d'ordinaire : maillon / maillon précédent, semaine par semaine, médiane des 4 dernières ; < 2 semaines : pas de base", () => {
    expect(ueblicherUebergang(HIST.zeilen, 4)).toEqual({ anteil: 0.91, wochen: 4 });     // 90, 92, 88, 94 sur 100
    expect(ueblicherUebergang(HIST.zeilen, 5).wochen).toBe(4);                            // 80/90, 70/92, 75/88, 85/94
    const q5 = [80 / 90, 70 / 92, 75 / 88, 85 / 94].sort((a, b) => a - b);
    expect(ueblicherUebergang(HIST.zeilen, 5).anteil).toBeCloseTo((q5[1] + q5[2]) / 2, 9);   // médiane de 4
    expect(ueblicherUebergang(HIST.zeilen, 6)).toBe(null);                                // une seule semaine
  });
  it("maillons manquants estimés à partir du précédent et marqués ; la mesure présente n'est jamais remplacée ; 6 sans base reste « nicht gemessen »", () => {
    const jp = { "Baustelle A": { glieder: { 1: { stunden: 40 }, 2: { stunden: 40 }, 3: { stunden: 38 } } },
                 "Baustelle B": { glieder: { 1: { stunden: 20 }, 2: { stunden: 20 }, 3: { stunden: 20 }, 4: { stunden: 12, quelle: "Durchführung" } } } };
    const s = ketteSchaetzen(jp, HIST.zeilen);
    expect(s["Baustelle A"].glieder[4]).toMatchObject({ stunden: 34.6, geschaetzt: true, quelle: "Schätzung: üblicher Übergang der letzten 4 Wochen, 91 %" });
    const u5 = ueblicherUebergang(HIST.zeilen, 5).anteil;
    expect(s["Baustelle A"].glieder[5].stunden).toBe(Math.round(34.6 * u5 * 10) / 10);   // sur l'estimation du 4
    expect(s["Baustelle B"].glieder[5].stunden).toBe(Math.round(12 * u5 * 10) / 10);     // sur la mesure du 4
    expect(s["Baustelle A"].glieder[6]).toBeUndefined();
    expect(s["Baustelle B"].glieder[4]).toEqual({ stunden: 12, quelle: "Durchführung" });   // la mesure fait foi
    expect(jp["Baustelle A"].glieder[4]).toBeUndefined();   // l'original n'est pas modifié
    const k = ketteRechnen(s["Baustelle A"]);
    expect([k.glieder[3].geschaetzt, k.glieder[4].geschaetzt, k.glieder[5].gemessen]).toEqual([true, true, false]);
    expect(istSchaetzung(k.glieder[3])).toBe(true);
    expect(k.glieder[3].verlust).toBe(3.4);   // la perte d'ordinaire devient visible (38 → 34,6)
  });
  it("ketteVoll (monde inventé hotfix-kette) : sous la clé et avec l'historique, les maillons 4-6 sans source sont estimés et jamais comptés « gemessen » ; AUS, aperçu ou sans historique : la chaîne d'hier", async () => {
    const W = await import("../../__tests__/hotfix-kette-1213.welt.js");
    const F = await import("../../../../data/backendFlag.js");
    F._readFromFuerBank({ [KEY]: "an" });
    let K = await import("../../leitstand/kette.js");
    const opt = { bis: W.HEUTE };   // ni LN, ni Ist-Zeit lus : maillons 5-6 sans source
    const ohne = K.ketteVoll(W.wochen(), opt);
    const fehlt = ohne.kette.glieder.filter((g) => [4, 5, 6].includes(g.nr) && !g.gemessen).map((g) => g.nr);
    expect(fehlt.length).toBeGreaterThan(0);
    expect(ohne.kette.glieder.some((g) => istSchaetzung(g))).toBe(false);
    const an = K.ketteVoll(W.wochen(), { ...opt, historie: HIST });
    expect(fehlt.filter((n) => n !== 6).length).toBeGreaterThan(0);
    for (const nr of fehlt.filter((n) => n !== 6)) {
      const g = an.kette.glieder[nr - 1];
      expect([g.geschaetzt, istSchaetzung(g), g.stunden > 0, an.gemessen.has(nr)], `maillon ${nr}`).toEqual([true, true, true, false]);
      expect(g.quelle).toMatch(/^Schätzung: üblicher Übergang der letzten \d Wochen/);
    }
    if (fehlt.includes(6)) expect(an.kette.glieder[5].gemessen).toBe(false);   // pas de base pour 6
    const vorschau = K.ketteVoll(W.wochen(), { ...opt, historie: HIST, vorschau: true });
    expect(vorschau.kette.glieder.some((g) => istSchaetzung(g))).toBe(false);
    vi.resetModules();
    const F2 = await import("../../../../data/backendFlag.js");
    F2._readFromFuerBank({});
    K = await import("../../leitstand/kette.js");
    expect(JSON.stringify(K.ketteVoll(W.wochen(), { ...opt, historie: HIST }))).toBe(JSON.stringify(K.ketteVoll(W.wochen(), opt)));
  });
});

describe("ligne 53 — « Gewicht der Profile » (Z1 13:50) : une perte estimée est dite estimée là où elle entre", () => {
  it("profilSollAusGesamt marque le profil dont la perte vient d'un maillon estimé ; un profil mesuré ne l'est pas ; AUS : aucun drapeau", async () => {
    const W = await import("../../__tests__/hotfix-kette-1213.welt.js");
    const F = await import("../../../../data/backendFlag.js");
    F._readFromFuerBank({ [KEY]: "an" });
    const K = await import("../../leitstand/kette.js");
    const an = K.ketteVoll(W.wochen(), { bis: W.HEUTE, historie: HIST });
    const gw = K.profilSollAusGesamt(an.kette, {}, []);
    const geschaetzt = an.kette.glieder.filter((g) => istSchaetzung(g) && g.verlust > 0).map((g) => g.profil);
    expect(geschaetzt.length).toBeGreaterThan(0);
    for (const p of geschaetzt) expect(gw[p].geschaetzt, p).toBe(true);
    for (const [p, o] of Object.entries(gw)) if (!geschaetzt.includes(p)) expect(o.geschaetzt, p).toBeUndefined();
    vi.resetModules();
    const F2 = await import("../../../../data/backendFlag.js");
    F2._readFromFuerBank({});
    const K2 = await import("../../leitstand/kette.js");
    const aus = K2.profilSollAusGesamt(K2.ketteVoll(W.wochen(), { bis: W.HEUTE, historie: HIST }).kette, {}, []);
    expect(Object.values(aus).some((o) => "geschaetzt" in o)).toBe(false);
  });
});
