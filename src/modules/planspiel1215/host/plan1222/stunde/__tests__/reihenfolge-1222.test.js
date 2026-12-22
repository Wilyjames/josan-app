// ============================================================
//  PLAN 1222 · STUNDE — L'ORDRE D'ARRIVÉE NE CHANGE RIEN : app.stunde est une fonction pure de ses lectures. Constat d'ABNAHME (22.12) :
//  la même semaine donnait « Bestätigt » 75 ou 82,5 Std. selon l'ouverture, parce que les confirmations arrivent hors de q.leitstand.
//  Toutes les permutations des cinq arrivées ; en chemin : le chiffre final ou « wird gelesen », jamais un autre. Monde INVENTÉ.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
// la semaine modèle inventée, qui lit EN PLUS la porte de confirmation comme l'app : porte absente → aucune Schicht n'est « unbestaetigt » (le piège)
vi.mock("../../../../../../lib/woche.js", async (orig) => {
  const o = await orig(), E = (await import("../../../../../../__tests__/_erfunden/wocheModellErfunden.js")).WOCHE_ERFUNDEN, { namensSchluessel } = await import("../../../../../../lib/format.js");
  const weekEinsaetze = (w) => { const t = o.bestaetigungsTorLesen(); return E.weekEinsaetze(w).map((e) => (t && t.conf && !t.conf[`${e.weekTag}_${namensSchluessel(e.name)}`] ? { ...e, unbestaetigt: true } : e)); };
  return { ...o, ...E, weekEinsaetze };
});
import * as W from "../../../../../zwillingRegler/__tests__/hotfix-kette-1213.welt.js";
import { daten as weltDaten } from "../../../../../zwillingRegler/__tests__/kette-im-leitstand-1214.welt.js";
vi.setConfig({ testTimeout: 240000 });
afterEach(() => { vi.unstubAllGlobals(); });   // pas de resetModules : lib/woche.js et son compteur (lib/einsatzWelt.js) doivent rester la même paire

const KARTE = Object.fromEntries(["zwilling:leitstand_voll_1213", "zwilling:leitstand_premium_1213", "zwilling:stundenkette_1213", "fix:stundenkette_wahrheit_1213", "zwilling:messung_alles_1213", "zwilling:q1_konzept_1213",
  "zwilling:q3_konzept_1213", "zwilling:q6_konzept_1213", "hotfix:eine_quelle_1216", "hotfix:chiffres_1216", "hotfix:chiffres_lage_1215", "hotfix:chiffres_c_1217", "hotfix:zahlen_1215", "hotfix:anzeige_1214", "zwilling:fristen_wirken_1213",
  "concept:v2_ecran_lage_1217", "planspiel:plan_konzept_1222", "fix:ein_fenster_1222"].map((k) => [k, "an"]));
const JETZT = "2026-12-11T15:00:00.000Z", HEUTE = "2026-12-11";
const permutationen = (l) => (l.length < 2 ? [l] : l.flatMap((x, i) => permutationen([...l.slice(0, i), ...l.slice(i + 1)]).map((r) => [x, ...r])));
const FAKTEN = [{ id: "kompass:a", quelle: "kompass", regel: "unterkunft_fehlt", titel: "x", daten: { ziel: "lage", baustelle: W.BAUSTELLEN.A, tag: "2026-12-12" } }, { id: "kompass:b", quelle: "kompass", regel: "kraftstoff_offen", titel: "y", daten: { ziel: "lage", anzahl: 3 } }];
const ruhe = async () => { for (let i = 0; i < 6; i += 1) await new Promise((ok) => setTimeout(ok, 0)); };

async function lade() {
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  (await import("../../../../../../data/backendFlag.js"))._readFromFuerBank(KARTE);
  (await import("../../../../../../lib/schalterKarte.js")).schalterLeserSetzen(() => KARTE);
  (await import("../../../../../../lib/einFenster1222.js"))._uhrSetzen(() => new Date(JETZT));
  return { woche: await import("../../../../../../lib/woche.js"), Z: await import("../../../../../zwillingZustand/zustand.js"), welt: await import("../../../../../../lib/einsatzWelt.js"), ...(await import("../anschluss.js")), ...(await import("../_vertrag.js")), ...(await import("../../bild/stadt.js")) };
}
/** Une ouverture : les arrivées dans cet ordre ; `schritt` voit l'état après chacune. Les confirmations viennent de la vraie porte de lib/woche.js. */
async function oeffnen(M, D, folge, schritt = () => {}) {
  let uhr = Date.parse(JETZT), versandDa = null; const versand = new Promise((ok) => { versandDa = ok; });
  M.Z._zustandZuruecksetzen(); M.Z.zustandSetzen(null); M.woche.setBestaetigungsTor(null); expect(M.woche.bestaetigungsTorLesen()).toBe(null);   // chaque ouverture repart sans confirmations
  const app = { _q: null, _profil: "chefin", _heute: HEUTE };
  M.stundeAnlegen(app, { an: () => true, malen: () => {}, jetzt: () => new Date(uhr), lebt: () => true, versand: () => versand, torLaden: null, spaeter: () => () => {} });
  const TUN = {
    plan: () => { app._q = { leitstand: D }; }, bestaetigung: () => M.woche.setBestaetigungsTor(W.bestaetigungsTor()),
    faelle: () => M.Z.zustandSetzen({ fakten: FAKTEN, ich: ["chefin"], gelesenAm: JETZT }), versand: () => versandDa({ conf2: {}, wa: {} }),
    messung: () => M.Z.zustandBeobachten({ gemessen: ["unterkunft_fehlt", "kraftstoff_offen", "beleg_fehlt"], fakten: [{ id: "a", regel: "unterkunft_fehlt", daten: {} }] }, { planen: () => {} }),
  };
  void app.stunde;
  for (const x of folge) { TUN[x](); await ruhe(); schritt(app.stunde, x); }
  const s = JSON.parse(JSON.stringify(app.stunde)); M.stundeAbbauen(app); return s;
}
const werte = (s) => s.glieder.map((g) => g.messung.ist);

describe("app.stunde : mêmes lectures, même état", () => {
  it("les 120 ordres d'arrivée : un seul état final ; en chemin, le chiffre final ou « wird gelesen », jamais un autre", async () => {
    const M = await lade(), D = { ...weltDaten(), kontoFehltMa: [] }, alle = permutationen(["plan", "bestaetigung", "faelle", "versand", "messung"]); expect(alle).toHaveLength(120);
    const ziel = await oeffnen(M, D, alle[0]); expect(M.standPruefen(ziel)).toEqual([]); expect(ziel.wirdGelesen).toEqual([]); expect(ziel.summe.verlust).toBeGreaterThan(0);
    expect(ziel.glieder[2].verlustStunden, "ce monde a des Schichten non confirmées").toBeGreaterThan(0);
    for (const folge of alle) {
      const da = new Set();
      const s = await oeffnen(M, D, folge, (z, x) => {
        da.add(x); const ort = folge.join(" → ");
        if (da.has("plan") && da.has("bestaetigung")) expect(werte(z), ort).toEqual(werte(ziel));
        else { expect(werte(z).every((v) => v == null), ort).toBe(true); expect(z.summe.verlust, ort).toBe(null); expect(z.wirdGelesen, ort).toContain(da.has("plan") ? "Bestätigungen" : "Wochenplan"); expect(M.stadtModell(z).chips.g3.zeilen[0][0], ort).toBe("Ist wird gelesen"); }
      });
      expect(s, folge.join(" → ")).toEqual(ziel);
    }
  });
  it("les confirmations n'arrivent jamais : « wird gelesen », puis « nicht gelesen » ; jamais « Abweichung keine »", async () => {
    const M = await lade(); let uhr = Date.parse(JETZT), wecker = null; const app = { _q: { leitstand: { ...weltDaten(), kontoFehltMa: [] } }, _profil: "chefin", _heute: HEUTE }, malen = vi.fn();
    M.stundeAnlegen(app, { an: () => true, malen, jetzt: () => new Date(uhr), lebt: () => true, versand: null, tor: () => false, torLaden: async () => false, spaeter: (f) => { wecker = f; return () => {}; } });
    expect(app.stunde.wirdGelesen).toContain("Bestätigungen"); expect(M.standPruefen(app.stunde)).toEqual([]); await ruhe();
    uhr += M.WARTEN_MS + 100; wecker();
    expect(malen).toHaveBeenCalled(); expect(app.stunde.wirdGelesen).toEqual([]); expect(app.stunde.glieder[2].messung).toMatchObject({ ist: null, nichtGelesen: "Bestätigungen" });
    expect(M.stadtModell(app.stunde).chips.g3.zeilen[0][0]).toBe("Ist nicht gelesen"); expect(JSON.stringify(M.stadtModell(app.stunde).chips["zw.tuerme"])).not.toContain("keine"); M.stundeAbbauen(app);
  });
  it("la Lage recalcule quand les confirmations arrivent (même plan, même file)", async () => {
    const M = await lade(), { lageErgebnis } = await import("../../../../../zwillingRegler/leitstandPremium/lageErgebnis.js"), D = { ...weltDaten(), kontoFehltMa: [] };
    M.woche.setBestaetigungsTor(null); const a = lageErgebnis(D, FAKTEN, HEUTE); expect(lageErgebnis(D, FAKTEN, HEUTE)).toBe(a);
    M.woche.setBestaetigungsTor(W.bestaetigungsTor()); const b = lageErgebnis(D, FAKTEN, HEUTE); expect(b).not.toBe(a); expect(b.kette.glieder[2].wirksam).toBeLessThan(a.kette.glieder[2].wirksam);
  });
});
