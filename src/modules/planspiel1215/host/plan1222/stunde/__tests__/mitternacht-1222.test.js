// ============================================================
//  Audit du Chef § 5 (AU-5.4) — MINUIT, DIMANCHE-LUNDI, CHANGEMENT D'HEURE : coupés au même endroit sur tous les écrans.
//  La règle : une Schicht appartient au jour où elle commence, avec toutes ses minutes ; elle compte quand sa fin est passée à la
//  montre de Berlin. Nuits essayées : 24 au 25.10.2026 (03:00 redevient 02:00) et 28 au 29.03.2026 (02:00 saute à 03:00), deux
//  dimanche-lundi. Monde inventé ; l'horloge est celle du banc.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
vi.mock("../../../../../../lib/woche.js", async (orig) => ({ ...(await orig()), ...(await import("../../../../../../__tests__/_erfunden/wocheModellErfunden.js")).WOCHE_ERFUNDEN }));
vi.setConfig({ testTimeout: 60000 });
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });
const AN = (...l) => Object.fromEntries(l.map((k) => [k, "an"]));
const MIT = AN("fix:ein_fenster_1222", "zwilling:leitstand_voll_1213", "zwilling:leitstand_premium_1213", "zwilling:stundenkette_1213", "fix:stundenkette_wahrheit_1213", "zwilling:messung_alles_1213", "zwilling:q1_konzept_1213", "zwilling:q6_konzept_1213",
  "hotfix:eine_quelle_1216", "hotfix:chiffres_1216", "hotfix:chiffres_lage_1215", "hotfix:chiffres_c_1217", "hotfix:zahlen_1215", "hotfix:anzeige_1214", "hotfix:heute_fenster_1216", "concept:v2_ecran_lage_1217");
const Z = "../../../../../zwillingRegler/";
async function lade(jetzt) {
  vi.resetModules(); const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  (await import("../../../../../../data/backendFlag.js"))._readFromFuerBank(MIT);
  (await import("../../../../../../lib/schalterKarte.js")).schalterLeserSetzen(() => MIT);
  const F = await import("../../../../../../lib/einFenster1222.js"); F._uhrSetzen(() => new Date(jetzt));
  return { F, ...(await import("../stand.js")), ...(await import(`${Z}leitstandPremium/lageErgebnis.js`)), ...(await import(`${Z}quelle/zahlenQuelle1216.js`)), ...(await import(`${Z}quelle/sollGemeinsam1222.js`)), ...(await import(`${Z}kettePremium/wahrheit.js`)),
    ...(await import(`${Z}verhalten/leitungZwilling.js`)), ...(await import(`${Z}etape7/KettenZiele.jsx`)), ...(await import(`${Z}leitstand/kette.js`)) };
}
const ORT = "Baustelle Nachtprobe (erfunden)";
/** Une semaine avec une Schicht de nuit par jour nommé : { jour 0-6 : personnes }. 22:00–06:00, 30 min de pause = 7,5 Std. */
const woche = (tag, monday, naechte) => ({ tag, monday, blocks: [{ addr: ORT, titles: Array(7).fill(ORT), days: Array.from({ length: 7 }, (_, d) => (naechte[d] ? { uhrzeit: "22:00 - 06:00", sid: `${tag}-${d}` } : {})),
  pers: Array.from({ length: Math.max(...Object.values(naechte)) }, (_, p) => ({ perDay: Array.from({ length: 7 }, (_, d) => (naechte[d] > p ? { gemeldet: `Nachtperson ${p + 1} (erfunden)`, funktion: "300" } : {})) })) }] });
function alle(M, weeks, heute, jetzt) {
  const d = { weeks, lnState: {}, istState: {}, wahr: { durch: {}, ist: {}, anwesen: {} }, projekte: [], soll: null, historie: { zeilen: [] }, fristen: [], quellen: {}, stand: jetzt, kontoFehltMa: [] }, w = M.wocheQuelle(d, [], heute, M.F.startZeitraum(heute));
  const s = M.standBauen({ daten: d, faelle: [], heute, jetzt: new Date(jetzt) }), b = /([\d.,]+) Std\. beauftragt/.exec(M.kettenBefund({ quelle: w, heute }).sub), j = M.ketteFuerJosan(d, heute, M.F.startZeitraum(heute)), l = M.lageErgebnis(d, [], heute), k = M.ketteBerechnen({ ...d, ...d.wahr }, [], heute);
  return { stand: s, werte: [w.basis, s.summe.stunden, l.kette.glieder[0].wirksam, k.kette.glieder[0].wirksam, j.basis, M.kettenZieleRechnen(d, heute).basis, b ? Number(b[1].replace(",", ".")) : null].map((x) => x || 0), d };
}
const gleich = (r, soll, wo) => expect(r.werte, `${wo} : Leitstand, Planspiel, Lage, Steuerung, Josan, Ziele, Tagesübersicht`).toEqual(Array(7).fill(soll));

describe("les nuits, au même endroit partout", () => {
  // samedi 24.10 : la nuit de 9 heures d'horloge ; le plan compte 7,5 Std. partout, elle appartient au samedi
  it("changement d'heure d'automne : la nuit du 24 au 25.10 compte à 06:00 (05:00 UTC), entière, le samedi", async () => {
    const weeks = [woche("19.10-25.10.26", "2026-10-19", { 4: 1, 5: 2, 6: 1 })];
    for (const [jetzt, soll] of [["2026-10-25T00:30:00.000Z", 7.5], ["2026-10-25T01:30:00.000Z", 7.5], ["2026-10-25T04:59:00.000Z", 7.5], ["2026-10-25T05:00:00.000Z", 22.5]]) { const M = await lade(jetzt); gleich(alle(M, weeks, "2026-10-25", jetzt), soll, jetzt); }
  });
  it("changement d'heure de printemps : la nuit du 28 au 29.03 compte à 06:00 (04:00 UTC)", async () => {
    const weeks = [woche("23.03-29.03.26", "2026-03-23", { 5: 1 })];
    for (const [jetzt, soll] of [["2026-03-29T03:59:00.000Z", 0], ["2026-03-29T04:00:00.000Z", 7.5]]) { const M = await lade(jetzt); gleich(alle(M, weeks, "2026-03-29", jetzt), soll, jetzt); }
  });
  it("dimanche-lundi : la nuit du dimanche appartient à la semaine d'avant ; le lundi, elle compte à 06:00, jamais deux fois", async () => {
    const weeks = [woche("07.12-13.12.26", "2026-12-07", { 5: 1, 6: 1 }), woche("14.12-20.12.26", "2026-12-14", { 0: 2 })];
    for (const [heute, jetzt, soll, wann] of [["2026-12-13", "2026-12-13T22:59:00.000Z", 7.5, "dimanche 23:59"], ["2026-12-14", "2026-12-13T23:01:00.000Z", 7.5, "lundi 00:01"], ["2026-12-14", "2026-12-14T04:59:00.000Z", 7.5, "lundi 05:59"], ["2026-12-14", "2026-12-14T05:00:00.000Z", 15, "lundi 06:00"], ["2026-12-15", "2026-12-15T04:59:00.000Z", 0, "mardi 05:59"], ["2026-12-15", "2026-12-15T05:00:00.000Z", 15, "mardi 06:00"]]) {
      const M = await lade(jetzt), r = alle(M, weeks, heute, jetzt); gleich(r, soll, wann);
      const nacht = r.stand.schichten.filter((x) => x.datum === "2026-12-13"); if (heute !== "2026-12-15") { expect(nacht.length, wann).toBe(1); expect(nacht[0].gezaehlt, wann).toBe(jetzt >= "2026-12-14T05:00"); }
    }
  });
  it("l'historique écrit le lundi à l'aube garde la semaine entière, la nuit du dimanche comprise", async () => {
    const jetzt = "2026-12-14T04:00:00.000Z", M = await lade(jetzt), w = [woche("07.12-13.12.26", "2026-12-07", { 5: 1, 6: 1 })];
    expect(M.ketteVoll(w, { bis: "2026-12-13", stand: jetzt, ganzeWoche: true }).kette.glieder[0].wirksam).toBe(15); expect(M.ketteVoll(w, { bis: "2026-12-13", stand: jetzt }).kette.glieder[0].wirksam).toBe(7.5);
    expect(M.F.offenPruefer("2026-12-12")).toBe(null);
  });
});
