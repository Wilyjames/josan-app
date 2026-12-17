// ============================================================
//  VERNETZUNG V6.netz.1 et V6.geld (17.12.2026) — les domaines netz (wirkung/netz.js) et geld (wirkung/geld.js) :
//   ① chaque clé AUS → son domaine n'est pas chargé, même avec les cinq autres AN ; AN → chargé, +25 et +40 gestes exactement
//   ② tous à 1 avec leur raison, sans exécuteur ni déclencheur ; ids uniques
//   ③ couverture : chaque pas des Abläufe confiés à V6.netz.* et V6.geld (VERNETZUNG-ZUORDNUNG.json) a son geste
//  Rejoué en UTC et Europe/Berlin.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { gesteVon, gesteDeckel, gesteGrenzeText, gestenAlle, _bancGestenLeeren } from "../gesten.js";
import { VERNETZUNG_SCHALTER } from "../stufe.js";
import { vernetzungLeserKarteSetzen, AUSFUEHRER_SCHALTER } from "../leser.js";
import { wirkungKarteSetzen, wirkungLaden, wirkungSchalter, ausloeserAlle, _bancLaufLeeren } from "../lauf.js";
import { NETZ_GESTEN, NETZ_AUSLOESER } from "../wirkung/netz.js";
import { GELD_GESTEN, GELD_AUSLOESER } from "../wirkung/geld.js";

const KATALOG = JSON.parse(readFileSync(new URL("../../../../docs/ablaeufe-1217/KATALOG.json", import.meta.url), "utf8"));
const ZUORDNUNG = JSON.parse(readFileSync(new URL("../../../../docs/ablaeufe-1217/VERNETZUNG-ZUORDNUNG.json", import.meta.url), "utf8"));
const karte = (keys) => { const f = (k) => keys.includes(k); vernetzungLeserKarteSetzen(f); wirkungKarteSetzen(f); };
afterEach(() => { karte([]); vernetzungLeserKarteSetzen(null); wirkungKarteSetzen(null); _bancLaufLeeren(); _bancGestenLeeren(); });
const VOR = ["verw", "plan", "terrain", "res", "komm"];

describe("V6.netz.1 · V6.geld · ① les clés", () => {
  it("netz puis geld : AUS → pas chargés ; AN → +25 puis +40 gestes, aucun id commun", async () => {
    _bancLaufLeeren(); _bancGestenLeeren();
    karte([VERNETZUNG_SCHALTER, AUSFUEHRER_SCHALTER, ...VOR.map(wirkungSchalter)]);
    expect(await wirkungLaden()).toEqual(VOR);
    const n0 = gestenAlle().length;
    expect(gesteVon("nz.assistent.auftragMitJa.auftragAusfuehren")).toBeFalsy();
    karte([VERNETZUNG_SCHALTER, AUSFUEHRER_SCHALTER, ...VOR.map(wirkungSchalter), wirkungSchalter("netz")]);
    expect(await wirkungLaden()).toEqual([...VOR, "netz"]);
    expect(gestenAlle().length).toBe(n0 + 25);
    expect(gesteVon("gd.statistik.kostenZuordnung.kostenZuordnen")).toBeFalsy();
    karte([VERNETZUNG_SCHALTER, AUSFUEHRER_SCHALTER, ...VOR.map(wirkungSchalter), wirkungSchalter("netz"), wirkungSchalter("geld")]);
    expect(await wirkungLaden()).toEqual([...VOR, "netz", "geld"]);
    expect(gestenAlle().length).toBe(n0 + 65);
    expect(ausloeserAlle().filter((a) => ["netz", "geld"].includes(a.domaene))).toEqual([]);
  }, 60000);   // premier import du morceau wirkung (tous les domaines) : lent sous charge
});

describe("V6.netz.1 · V6.geld · ② ③ gestes, plafonds, couverture", () => {
  const fall = (name, G, A, lotRe, n, abl, id, grenze, stufenSoll = null) => it(`${name} : ${n} gestes, ${abl} Abläufe, ${stufenSoll ? "plafonds de la reprise" : "tous à 1"} ; couverture exacte`, () => {
    expect(G.length).toBe(n); expect(new Set(G.map((g) => g.id)).size).toBe(n); expect(new Set(G.map((g) => g.ablauf)).size).toBe(abl);
    expect(A).toEqual([]);
    if (stufenSoll) {   // V6.reprise : les portes ont leur exécuteur (voir wirkung-geld-reprise.test.js)
      const stufen = {}; for (const g of G) stufen[gesteDeckel(g, {})] = (stufen[gesteDeckel(g, {})] || 0) + 1;
      expect(stufen).toEqual(stufenSoll); expect(G.filter((g) => gesteDeckel(g, {}) < 4).every((g) => g.deckelGrund)).toBe(true);
    } else expect(G.every((g) => !g.ausfuehren && gesteDeckel(g, {}) === 1 && g.deckelGrund)).toBe(true);
    expect(gesteGrenzeText(G.find((g) => g.id === id))).toBe(grenze);
    // l'Ablauf d'une ligne, et les Abläufe du catalogue que nomme son champ gestes (netz : ablaufFuehren, netzEskalationEinstellen)
    const ids = new Set(KATALOG.ablaeufe.map((a) => a.id));
    const lot = new Set(ZUORDNUNG.regler_ohne_wirkung.filter((e) => lotRe.test(String(e.lot || "")))
      .flatMap((e) => [e.ablauf, ...(e.gestes || []).filter((g) => ids.has(g))]).filter(Boolean));
    const haben = new Set(G.map((g) => `${g.ablauf}|${g.schritt}`));
    const soll = KATALOG.ablaeufe.filter((a) => lot.has(a.id)).flatMap((a) => a.schritte.map((s) => `${a.id}|${s.geste}`));
    expect(lot.size).toBe(abl);
    expect(soll.filter((k) => !haben.has(k))).toEqual([]);
    expect([...haben].filter((k) => !soll.includes(k))).toEqual([]);
  });
  fall("netz", NETZ_GESTEN, NETZ_AUSLOESER, /^V6\.netz\./, 25, 10, "nz.assistent.auftragMitJa.auftragAusfuehren", "Der Assistent ist die Tür, durch die ein Mensch fragt und Ja sagt: der Zwilling ruft sich nicht selbst auf und sagt nicht selbst Ja: höchstens Stufe 1");   // V6.reprise : raison structurelle (netzReprise.js)
  fall("geld", GELD_GESTEN, GELD_AUSLOESER, /^V6\.geld$/, 40, 18, "gd.smart.kiSchalter.kiSetzen", "Steuert den Zwilling selbst (KI-Schalter, Relais des Assistenten): das stellt nur ein Mensch ein — sonst bremst der Regler nicht mehr: höchstens Stufe 1", { 1: 9, 2: 7, 3: 10, 4: 14 });
});
