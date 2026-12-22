// ============================================================
//  Audit du Chef § 5 (AU-2.1, AU-5.2, AU-5.8) — LES NEUF ÉCRANS DISENT LES MÊMES CHIFFRES : Ist prouvé, ouvert, Soll et son origine, écart au goulot.
//  Planspiel, Tagesübersicht, Leitstand, Lage (V2), Zwilling-Steuerung, Glieder, Regler de la ville, Josan. Monde inventé, horloge du banc.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
vi.mock("../../../../../../lib/woche.js", async (orig) => ({ ...(await orig()), ...(await import("../../../../../../__tests__/_erfunden/wocheModellErfunden.js")).WOCHE_ERFUNDEN }));
import * as W from "../../../../../zwillingRegler/__tests__/hotfix-kette-1213.welt.js";
import { daten as weltDaten } from "../../../../../zwillingRegler/__tests__/kette-im-leitstand-1214.welt.js";
vi.setConfig({ testTimeout: 60000 });
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

const AN = (...l) => Object.fromEntries(l.map((k) => [k, "an"]));
const PROD = AN("zwilling:leitstand_voll_1213", "zwilling:leitstand_premium_1213", "zwilling:stundenkette_1213", "fix:stundenkette_wahrheit_1213", "zwilling:messung_alles_1213", "zwilling:q1_konzept_1213", "josan:wissen_voll_1213", "josan:wissen_kette_1213",
  "zwilling:q3_konzept_1213", "zwilling:q6_konzept_1213", "hotfix:eine_quelle_1216", "hotfix:chiffres_1216", "hotfix:chiffres_lage_1215", "hotfix:chiffres_c_1217", "hotfix:zahlen_1215", "hotfix:anzeige_1214", "hotfix:heute_fenster_1216", "zwilling:fristen_wirken_1213",
  "concept:v2_ecran_lage_1217", "concept:v2_echte_daten_1217", "fix:v2_lage_freigabe_1221");
const MIT = { ...PROD, "fix:ein_fenster_1222": "an" };
const Z = "../../../../../zwillingRegler/";
async function lade(karte, jetzt) {
  vi.resetModules(); const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  (await import("../../../../../../data/backendFlag.js"))._readFromFuerBank(karte);
  (await import("../../../../../../lib/schalterKarte.js")).schalterLeserSetzen(() => karte);
  const woche = await import("../../../../../../lib/woche.js"); if (woche.setBestaetigungsTor) woche.setBestaetigungsTor(W.bestaetigungsTor());
  const F = await import("../../../../../../lib/einFenster1222.js"); F._uhrSetzen(() => new Date(jetzt));
  return { F, ...(await import("../stand.js")), ...(await import(`${Z}quelle/sollGemeinsam1222.js`)), ...(await import(`${Z}quelle/zahlenQuelle1216.js`)), ...(await import(`${Z}leitstandPremium/lageErgebnis.js`)), ...(await import(`${Z}kettePremium/wahrheit.js`)),
    ...(await import(`${Z}verhalten/leitungZwilling.js`)), ...(await import(`${Z}reglerPremium/modell.js`)), ...(await import(`${Z}leitstand/kette.js`)), ...(await import(`${Z}q1Konzept/rechnen.js`)), ...(await import(`${Z}components/StundenKette.jsx`)),
    ...(await import("../../../../../v2/ansicht/lage/modell.js")), G: await import("../../../../gesten/soll.js"), B: await import("../../../gestenBruecke.js"), J: await import("../../../../../../lib/assistent/wissen/gruppe-zwilling-kette.js"), J1: await import("../../../../../../lib/assistent/wissen/gruppe-zwilling.js") };
}
const HEUTE = "2026-12-11", JETZT = "2026-12-11T15:00:00.000Z";
/** Une histoire de douze semaines qui a tenu 88 % à « Freigegeben » (rang 5) ; la Leitung a fixé « Bestätigt » (rang 1). */
const historie = () => { const z = []; for (let i = 12; i >= 1; i -= 1) { const d = new Date("2026-12-07T12:00:00Z"); d.setUTCDate(d.getUTCDate() - 7 * i); const montag = d.toISOString().slice(0, 10); for (const [glied, stunden] of [[1, 400], [2, 398], [3, 390], [4, 380], [5, 360], [6, 352], [7, 340]]) z.push({ montag, glied, stunden }); } return z; };
const daten = () => ({ ...weltDaten(), kontoFehltMa: [], soll: { darf_regeln: true, soll: [{ ziel: "glied:3", wert: 0.98, einheit: "anteil", art: "ersetzt", stand: "2026-12-01T08:00:00Z" }] }, historie: { montag_heute: "2026-12-07", zeilen: historie() } });
const flach = (d) => ({ ...d, ...d.wahr });
const zahl = (t) => Number(String(t).replace(/[^\d,]/g, "").replace(",", "."));
const josanWelt = (M, d) => ({ jetzt: new Date(JETZT), data: { weeks: d.weeks }, lnState: d.lnState, wissen: { zwillingSoll: { soll: d.soll.soll, stand: JETZT, gemeinsam: M.ketteFuerJosan(d, HEUTE, M.F.startZeitraum(HEUTE)) } } });

describe("les neuf écrans, mêmes chiffres", () => {
  it("le Soll de chaque maillon : Leitstand, Planspiel, Zwilling-Steuerung, Glieder, Regler de la ville", async () => {
    const M = await lade(MIT, JETZT), d = daten(), q = M.wocheQuelle(d, [], HEUTE, "woche"), s = M.standBauen({ daten: d, faelle: [], heute: HEUTE, jetzt: new Date(JETZT) });
    const steuerung = M.sollGemeinsam(d, HEUTE), glieder = M.sollJeGliederVoll(d.soll.soll, M.anteileAusHistorie(d.historie.zeilen), M.q1SollOptionen(d, HEUTE));
    const stadt = Object.fromEntries(M.G.abgeleitetJeBahnhof({ soll: d.soll.soll, historie: d.historie.zeilen, montagHeute: "2026-12-07", optionen: M.q1SollOptionen(d, HEUTE) }).map((x) => [x.nr, x]));
    expect(q.soll[3]).toMatchObject({ wert: 0.98, quelle: "leitung" }); expect(q.soll[6].quelle).toBe("historie"); expect(q.soll[6].wert).toBeLessThanOrEqual(0.88);   // l'historique, plafonné par le maillon d'avant (échéance pas encore passée)
    for (const nr of [2, 3, 4, 5, 6, 7]) {
      for (const [wer, x] of [["Steuerung", steuerung], ["Glieder", glieder]]) expect([wer, nr, x[nr].wert, x[nr].quelle]).toEqual([wer, nr, q.soll[nr].wert, q.soll[nr].quelle]);
      if (nr !== 6) expect([nr, stadt[nr].wert, stadt[nr].quelle]).toEqual([nr, q.soll[nr].wert, q.soll[nr].quelle]);
      const g = s.glieder[nr - 1].messung; if (g.soll != null) expect([nr, g.soll, g.sollHerkunft.key]).toEqual([nr, Math.round(q.basis * q.soll[nr].wert * 10) / 10, q.soll[nr].quelle]);
    }
    expect(M.sollJeGlieder(d.soll.soll)[6].wert).toBe(0.95);   // le défaut d'hier : la valeur de départ, sans l'historique
  });
  it("Ist prouvé et ouvert : Lage V2, Steuerung, Planspiel et Josan ne montrent jamais l'ouvert comme freigegeben", async () => {
    const M = await lade(MIT, JETZT), d = daten(), q = M.wocheQuelle(d, [], HEUTE, "woche"), s = M.standBauen({ daten: d, faelle: [], heute: HEUTE, jetzt: new Date(JETZT) }), v2 = M.kette7(M.lageErgebnis(d, [], HEUTE).kette), jo = M.ketteFuerJosan(d, HEUTE, "woche");
    const st = M.ketteZiele(M.ketteBerechnen(flach(d), [], HEUTE), M.sollGemeinsam(d, HEUTE)); let mitOffen = 0;
    for (const g of q.glieder) {
      if (!g.gemessen) { expect(v2[g.nr - 1].wert).toBe("nicht gemessen"); continue; }
      expect([g.nr, zahl(v2[g.nr - 1].wert.split(" (")[0])]).toEqual([g.nr, g.ist]); expect(v2[g.nr - 1].wert.includes("offen")).toBe(g.offen > 0); if (g.offen > 0) mitOffen += 1;
      expect([g.nr, s.glieder[g.nr - 1].messung.ist]).toEqual([g.nr, g.ist]); expect([jo.glieder[g.nr - 1].wirksam, jo.glieder[g.nr - 1].offen]).toEqual([g.ist, g.offen]);
      const z = st.ziele.find((x) => x.nr === g.nr); if (z && z.status === "gemessen") expect([g.nr, z.istH, z.offenH]).toEqual([g.nr, g.ist, g.offen]);
    }
    expect(mitOffen).toBeGreaterThan(0);
  });
  it("l'écart au goulot est au dixième près le même partout (Soll affiché moins Ist affiché)", async () => {
    const M = await lade(MIT, JETZT), d = daten(), q = M.wocheQuelle(d, [], HEUTE, "woche"), s = M.standBauen({ daten: d, faelle: [], heute: HEUTE, jetzt: new Date(JETZT) });
    const g = q.glieder[q.engpass.nr - 1], sollH = Math.round(q.basis * q.soll[g.nr].wert * 10) / 10, erwartet = Math.round((sollH - g.ist - g.offen) * 10) / 10;
    expect(q.engpass.stunden).toBe(erwartet); expect(s.engpass.stunden).toBe(erwartet); expect(zahl(M.kettenBefund({ quelle: q, heute: HEUTE }).zahlen[1].n)).toBe(erwartet);
    expect(Math.abs(M.ketteZiele(M.ketteBerechnen(flach(d), [], HEUTE), M.sollGemeinsam(d, HEUTE)).ziele.find((x) => x.nr === g.nr).deltaH)).toBe(erwartet);
    const { engpassNachSoll } = await import("../../../../../zwillingRegler/q1Konzept/q1Konzept.js"), k = { glieder: [{ nr: 1, gemessen: true, wirksam: 82.5 }, { nr: 3, gemessen: true, wirksam: 75 }] };
    expect(engpassNachSoll(k, { 3: { wert: 0.98 } }).luecke_h).toBe(5.9);
    const A = await lade(PROD, JETZT); void A; expect((await import("../../../../../zwillingRegler/q1Konzept/q1Konzept.js")).engpassNachSoll(k, { 3: { wert: 0.98 } }).luecke_h).toBe(5.8);   // AUS : la valeur d'hier
  });
  it("Josan : mêmes heures, même goulot, les jours comptés ; pas lu = aucun chiffre ; AUS = la phrase d'hier", async () => {
    const M = await lade(MIT, JETZT), d = daten(), q = M.wocheQuelle(d, [], HEUTE, "woche"), w = josanWelt(M, d), p = { drole: "chefin", text: "Was ist der Engpass?", absichten: [] };
    const eng = M.J.leseEngpass(p, w), alle = M.J.leseGlieder({ ...p, text: "Soll und Ist der Kette?" }, w), T = (h) => `${String(h).replace(".", ",")} Std.`;
    expect(eng.kopf).toContain(`${q.engpass.nr}. ${q.engpass.label}`); expect(eng.kopf).toContain(T(q.engpass.stunden)); expect(eng.kopf).toContain("07.12.–11.12., bis jetzt"); expect(eng.kopf).not.toContain("letzte Woche");
    expect(alle.kopf).toContain(`${T(q.basis)} beauftragt, ${T(q.luecke)} verloren`);
    for (const g of q.glieder.filter((x) => x.gemessen)) expect(alle.zeilen.some((z) => z.text.includes(`${g.nr}. ${g.label}: Ist ${T(g.ist)}`)), g.label).toBe(true);
    const kurz = M.J1.leseStundenkette(p, w); expect(kurz.kopf).toContain(`${T(q.basis)} beauftragt, ${T(q.luecke)} verloren`); expect(kurz.kopf).toContain(`Engpass: ${q.engpass.label}`);
    const leer = { ...w, wissen: { zwillingSoll: { ...w.wissen.zwillingSoll, gemeinsam: null } } };
    for (const a of [M.J.leseEngpass(p, leer), M.J1.leseStundenkette(p, leer)]) { expect(JSON.stringify(a)).toContain("nicht gelesen"); expect(a.kopf).not.toMatch(/\d Std/); }
    const A = await lade(PROD, JETZT); expect(A.J.leseGlieder({ ...p, text: "Soll und Ist der Kette?" }, w).kopf).toContain("diese und letzte Woche"); expect(A.sollGemeinsam(d, HEUTE)).toBe(null);
  });
  it("un chiffre d'une autre semaine porte ses dates ; la tuile de la Tagesübersicht est expliquée ; AUS : comme hier", async () => {
    const M = await lade(MIT, JETZT), d = daten(), { faktenPrognose } = await import("../../../../../zwillingRegler/q6/prognose.js"), p = faktenPrognose(d, [], HEUTE).prognose;
    expect(M.F.wochenTage("2026-12-28")).toBe("KW 53, 28.12.–03.01., ganze Woche"); expect(M.F.wochenTage("2027-01-04")).toMatch(/^KW 1, /); expect(M.F.wochenTage("2024-12-30")).toMatch(/^KW 1, /);
    if (p) expect(p.zeitraum).toBe("KW 51, 14.12.–20.12., ganze Woche");
    expect(M.kettenBefund({ quelle: M.wocheQuelle(d, [], HEUTE, "woche"), heute: HEUTE }).sub).toContain("die ganze Woche, nur bestätigte Schichten");
    await lade(PROD, JETZT); const alt = (await import("../../../../../zwillingRegler/q6/prognose.js")).faktenPrognose(d, [], HEUTE).prognose; if (alt) expect("zeitraum" in alt).toBe(false);
  });
  it("Soll pas lu : aucun autre Ziel à la place", async () => { const M = await lade(MIT, JETZT); expect(M.sollGemeinsam(null, HEUTE)).toEqual({}); });
});
