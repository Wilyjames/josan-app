// ============================================================
//  fix:ein_fenster_1222 (recette 13.5) — une seule fenêtre : Leitstand, Planspiel, Lage, Zwilling-Steuerung, Tagesübersicht et
//  Josan comptent les mêmes heures, du lundi à maintenant (Schichten FINIES). Monde inventé ; l'horloge est celle du banc.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
vi.mock("../../../../../../lib/woche.js", async (orig) => ({ ...(await orig()), ...(await import("../../../../../../__tests__/_erfunden/wocheModellErfunden.js")).WOCHE_ERFUNDEN }));
import * as W from "../../../../../zwillingRegler/__tests__/hotfix-kette-1213.welt.js";
import { daten as weltDaten } from "../../../../../zwillingRegler/__tests__/kette-im-leitstand-1214.welt.js";
vi.setConfig({ testTimeout: 60000 });
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

const AN = (...l) => Object.fromEntries(l.map((k) => [k, "an"]));
const PROD = AN("zwilling:leitstand_voll_1213", "zwilling:leitstand_premium_1213", "zwilling:stundenkette_1213", "fix:stundenkette_wahrheit_1213", "zwilling:messung_alles_1213", "zwilling:q1_konzept_1213",
  "zwilling:q3_konzept_1213", "zwilling:q6_konzept_1213", "hotfix:eine_quelle_1216", "hotfix:chiffres_1216", "hotfix:chiffres_lage_1215", "hotfix:chiffres_c_1217", "hotfix:zahlen_1215", "hotfix:anzeige_1214", "hotfix:heute_fenster_1216", "zwilling:fristen_wirken_1213", "concept:v2_ecran_lage_1217");
const MIT = { ...PROD, "fix:ein_fenster_1222": "an" };
const Z = "../../../../../zwillingRegler/";

async function lade(karte, jetzt) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  (await import("../../../../../../data/backendFlag.js"))._readFromFuerBank(karte);
  (await import("../../../../../../lib/schalterKarte.js")).schalterLeserSetzen(() => karte);
  const woche = await import("../../../../../../lib/woche.js");
  if (woche.setBestaetigungsTor) woche.setBestaetigungsTor(W.bestaetigungsTor());
  const F = await import("../../../../../../lib/einFenster1222.js"); F._uhrSetzen(() => new Date(jetzt));
  return { F, ...(await import("../stand.js")), ...(await import("../_vertrag.js")), ...(await import(`${Z}leitstandPremium/lageErgebnis.js`)), ...(await import(`${Z}quelle/zahlenQuelle1216.js`)),
    ...(await import(`${Z}kettePremium/wahrheit.js`)), ...(await import(`${Z}verhalten/leitungZwilling.js`)), ...(await import(`${Z}stundenKette.js`)), ...(await import(`${Z}etape7/KettenZiele.jsx`)) };
}
const daten = () => ({ ...weltDaten(), kontoFehltMa: [] });
const flach = (d) => ({ ...d, ...d.wahr });
/** « Beauftragt » tel que chaque écran le calcule. */
function beauftragt(M, heute, jetzt) {
  const d = daten(), s = M.standBauen({ daten: d, faelle: [], heute, jetzt: new Date(jetzt) }), f = M.einFenster ? null : M.F.einFenster(heute);
  const week = f ? M.F.wochenEinFenster(d.weeks, heute)[0] : d.weeks[1];
  const k = M.kettenBefund({ week, lnState: d.lnState, faelle: [], heute, stand: d.stand });
  const m = /([\d.,]+) Std\. beauftragt/.exec(k.sub);
  return { planspiel: s.summe.stunden, lage: M.lageErgebnis(d, [], heute).kette.glieder[0].wirksam, steuerung: M.ketteBerechnen(flach(d), [], heute).kette.glieder[0].wirksam,
    tagesuebersicht: m ? Number(m[1].replace(/\./g, "").replace(",", ".")) : 0, ziele: M.kettenZieleRechnen(d, heute).basis, stand: s, sub: k.sub, zeitraum: M.ketteBerechnen(flach(d), [], heute).zeitraum };
}
const zahlen = ({ planspiel, lage, steuerung, tagesuebersicht, ziele }) => [planspiel, lage, steuerung, tagesuebersicht, ziele];

describe("une seule fenêtre pour tous les écrans", () => {
  it("clé AUS : les écrans divergent (le défaut constaté à la recette)", async () => {
    const M = await lade(PROD, "2026-12-11T15:00:00.000Z");
    expect(new Set(zahlen(beauftragt(M, "2026-12-11", "2026-12-11T15:00:00.000Z"))).size).toBeGreaterThan(1);
  });
  for (const [name, jetzt] of [["06:53", "2026-12-11T05:53:00.000Z"], ["le soir", "2026-12-11T21:30:00.000Z"]]) it(`vendredi, ${name} : le même nombre partout`, async () => {
    const M = await lade(MIT, jetzt), b = beauftragt(M, "2026-12-11", jetzt);
    expect(new Set(zahlen(b)).size, JSON.stringify(zahlen(b))).toBe(1);
    expect(b.planspiel).toBeGreaterThan(0);
    expect(b.stand.fenster).toMatchObject({ bis: "2026-12-11", text: "bis jetzt" });
    expect(M.standPruefen(b.stand)).toEqual([]);
    expect(b.sub).toContain("07.12.–11.12., bis jetzt"); expect(b.zeitraum.text).toContain("07.12.–11.12., bis jetzt");
  });
  for (const [heute, jetzt] of [["2026-12-11", "2026-12-11T05:53:00.000Z"], ["2026-12-11", "2026-12-11T21:30:00.000Z"], ["2026-12-14", "2026-12-14T08:00:00.000Z"]]) it(`Tagesübersicht (${jetzt}) : même écart, même goulot, mêmes maillons que le Leitstand et le Planspiel`, async () => {
    const M = await lade(MIT, jetzt), d = daten(), q = M.wocheQuelle(d, [], heute, M.F.startZeitraum(heute)), k = M.kettenBefund({ quelle: q, heute });
    const s = M.standBauen({ daten: d, faelle: [], heute, jetzt: new Date(jetzt) }), zahl = (t) => Number(String(t).replace(/[^\d,]/g, "").replace(",", "."));
    expect(q.luecke).toBeGreaterThan(0); expect(zahl(k.zahlen[0].n)).toBe(q.luecke);
    expect(k.titel).toContain(q.engpass ? `Engpass: ${q.engpass.label}` : "fehlen"); if (q.engpass) expect(zahl(k.zahlen[1].n)).toBe(Math.round(q.engpass.stunden * 10) / 10);
    expect((s.engpass && s.engpass.nr) || null).toBe(q.engpass ? q.engpass.nr : null);
    expect(zahl(/([\d.,]+) Std\. beauftragt/.exec(k.sub)[1])).toBe(q.basis);
    for (const g of q.modell.kette.glieder) expect(k.zeilen.filter((z) => z.key.startsWith(`g${g.nr}|`)).length).toBe(g.verlust > 0 ? g.jeProjekt.length : 0);
  });
  it("Zwilling-Steuerung : le reste ouvert de la semaine d'avant est dit à part, jamais dans « Beauftragt » ; le lundi et clé AUS : rien", async () => {
    const j = "2026-12-11T15:00:00.000Z", M = await lade(MIT, j), d = daten(), v = M.vorwocheOffen(flach(d), "2026-12-11");
    expect(v).toMatchObject({ montag: "2026-11-30", kw: "KW 49", tage: "30.11.–06.12." }); expect(v.stunden).toBeGreaterThanOrEqual(0); expect(v.label).toBeTruthy(); expect(M.vorwocheText(flach(d), "2026-12-11")).toMatch(/^Vorwoche \(KW 49, 30\.11\.–06\.12\.\), nicht mitgezählt: /);
    expect(M.vorwocheOffen({ ...flach(d), weeks: d.weeks.slice(1) }, "2026-12-11").stunden).toBe(null);
    expect(M.vorwocheOffen(flach(d), "2026-12-07")).toBe(null);
    const A = await lade(PROD, j); expect(A.vorwocheOffen(flach(d), "2026-12-11")).toBe(null);
  });
  it("Tagesübersicht, lecture en échec : « nicht gelesen », jamais un 0", async () => {
    const M = await lade(MIT, "2026-12-11T15:00:00.000Z"), k = M.kettenBefund({ quelle: false, heute: "2026-12-11" });
    expect(k.titel).toContain("nicht gelesen"); expect(k.zahlen).toEqual([]);
  });
  it("à 06:53, aucune heure du jour n'est comptée ni perdue ; le soir elle l'est ; aucune Schicht ne disparaît", async () => {
    const f = "2026-12-11T05:53:00.000Z", a = "2026-12-11T21:30:00.000Z";
    const F = beauftragt(await lade(MIT, f), "2026-12-11", f), G = beauftragt(await lade(PROD, f), "2026-12-11", f), A = beauftragt(await lade(MIT, a), "2026-12-11", a);
    expect(F.planspiel).toBe(G.planspiel);   // comme les jours clos du 14.12
    expect(F.stand.summe.verlust).toBe(G.stand.summe.verlust);
    expect(A.planspiel).toBeGreaterThan(F.planspiel);
    expect(F.stand.schichten.length).toBe(A.stand.schichten.length);
    expect(F.stand.schichten.filter((s) => s.datum === "2026-12-11").every((s) => !s.gezaehlt)).toBe(true);
    expect(A.stand.schichten.filter((s) => s.datum === "2026-12-11").every((s) => s.gezaehlt)).toBe(true);
  });
  it("l'enveloppe du contrat vaut pour la semaine : tant qu'elle court, elle est dite à part et ne crée aucun écart ; close, elle est le Soll", async () => {
    const lv = () => [["p1", "A"], ["p2", "B"], ["p3", "C"], ["p4", "D"], ["p5", "E"]].map(([id, b]) => ({ id, titel: `Projekt ${b} (erfunden)`, baustellen: [W.BAUSTELLEN[b]], beginn: "2026-12-07", ende: "2026-12-13", zeitraum: { von: "2026-12-07", bis: "2026-12-13" }, sollStunden: { sipo: 400 } }));
    const j = "2026-12-11T21:30:00.000Z", M = await lade(MIT, j), bau = (heute) => M.standBauen({ daten: { ...daten(), projekte: lv() }, faelle: [], heute, jetzt: new Date(j) });
    const offen = bau("2026-12-11"), zu = bau("2026-12-14");
    const mit = offen.projekte.filter((p) => p.glieder[0].sollWoche != null); expect(mit.length).toBeGreaterThan(0);
    for (const p of mit) { expect(p.glieder[0].messung.soll).toBe(null); expect(p.glieder[0].messung.abstandStunden).toBe(null); }
    expect(zu.projekte.some((p) => p.glieder[0].sollWoche != null)).toBe(false); expect(zu.projekte.filter((p) => p.glieder[0].messung.soll != null).length).toBe(mit.length);
    expect(M.standPruefen(offen)).toEqual([]); expect(M.standPruefen(zu)).toEqual([]);
  });
  it("lundi : tous les écrans montrent la semaine d'avant, entière", async () => {
    const j = "2026-12-14T08:00:00.000Z", M = await lade(MIT, j), b = beauftragt(M, "2026-12-14", j);
    expect(new Set(zahlen(b)).size, JSON.stringify(zahlen(b))).toBe(1);
    expect(b.stand.fenster).toMatchObject({ montag: "2026-12-07", text: "ganze Woche" }); expect(b.sub).toContain("07.12.–13.12., ganze Woche");
  });
  it("la nuit : une Schicht 22:00–06:00 d'hier compte à 06:00, pas avant ; sans heure de fin, à la fin du jour", async () => {
    const { F } = await lade(MIT, "2026-12-11T04:59:00.000Z");
    expect(F.offenPruefer("2026-12-11")("2026-12-10", "22:00", "06:00")).toBe(true);
    F._uhrSetzen(() => new Date("2026-12-11T05:00:00.000Z"));
    const p = F.offenPruefer("2026-12-11");
    expect(p("2026-12-10", "22:00", "06:00")).toBe(false); expect(p("2026-12-11", "", "")).toBe(true); expect(p("2026-12-10", "", "")).toBe(false);
    expect(F.offenPruefer("2026-12-06")).toBe(null);   // une fenêtre close n'est jamais filtrée (l'historique écrit reste entier)
    const { F: G } = await lade(PROD, "2026-12-11T05:00:00.000Z");
    expect([G.offenPruefer("2026-12-11"), G.einFenster("2026-12-11"), G.tageText("2026-12-11"), G.startZeitraum("2026-12-14")]).toEqual([null, null, "", "woche"]);
  });
});
