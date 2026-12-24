// ============================================================
//  VERNETZUNG V6.terrain.1–2 (17.12.2026) — le domaine terrain (wirkung/terrain.js, wirkung/zeilen.js) :
//   ① clé vernetzung:wirkung_terrain_1217 AUS → rien n'est chargé, même avec verw et plan AN ; AN → chargé
//   ② 78 gestes sur 45 Abläufe, tous à 1 avec leur raison, sans exécuteur ni déclencheur ; ids uniques (y compris
//      contre les autres domaines)
//   ③ couverture : chaque pas des Abläufe confiés à V6.terrain (VERNETZUNG-ZUORDNUNG.json) a son geste au KATALOG.json
//  Rejoué en UTC et Europe/Berlin.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { gesteVon, gesteDeckel, gesteGrenzeText, gestenAlle, _bancGestenLeeren } from "../gesten.js";
import { VERNETZUNG_SCHALTER } from "../stufe.js";
import { vernetzungLeserKarteSetzen, AUSFUEHRER_SCHALTER } from "../leser.js";
import { wirkungKarteSetzen, wirkungLaden, wirkungSchalter, ausloeserAlle, _bancLaufLeeren } from "../lauf.js";
import { TERRAIN_GESTEN, TERRAIN_AUSLOESER } from "../wirkung/terrain.js";

const KATALOG = JSON.parse(readFileSync(new URL("../../../../docs/ablaeufe-1217/KATALOG.json", import.meta.url), "utf8"));
const ZUORDNUNG = JSON.parse(readFileSync(new URL("../../../../docs/ablaeufe-1217/VERNETZUNG-ZUORDNUNG.json", import.meta.url), "utf8"));
const karte = (keys) => { const f = (k) => keys.includes(k); vernetzungLeserKarteSetzen(f); wirkungKarteSetzen(f); };
afterEach(() => { karte([]); vernetzungLeserKarteSetzen(null); wirkungKarteSetzen(null); _bancLaufLeeren(); _bancGestenLeeren(); });

describe("V6.terrain · ① la clé du domaine", () => {
  it("terrain AUS (verw, plan AN) : pas chargé ; AN : chargé ; ids uniques dans tous les domaines", async () => {
    _bancLaufLeeren(); _bancGestenLeeren();
    karte([VERNETZUNG_SCHALTER, AUSFUEHRER_SCHALTER, wirkungSchalter("verw"), wirkungSchalter("plan")]);
    expect(await wirkungLaden()).toEqual(["verw", "plan"]);
    expect(gesteVon("te.zeitbefund.istErfassung.istSetzen")).toBeFalsy();
    const vorher = gestenAlle().length;
    karte([VERNETZUNG_SCHALTER, AUSFUEHRER_SCHALTER, wirkungSchalter("verw"), wirkungSchalter("plan"), wirkungSchalter("terrain")]);
    expect(await wirkungLaden()).toEqual(["verw", "plan", "terrain"]);
    expect(gesteVon("te.zeitbefund.istErfassung.istSetzen")).toBeTruthy();
    expect(gestenAlle().length).toBe(vorher + 78);   // aucun id ne recouvre un geste d'un autre domaine
    expect(ausloeserAlle().filter((a) => a.domaene === "terrain")).toEqual([]);
  }, 60000);   // premier import du morceau wirkung (tous les domaines) : lent sous charge
});

describe("V6.terrain · ② ③ gestes, plafonds, couverture", () => {
  it("78 gestes, 45 Abläufe ; plafonds 72×1, 1×2, 3×3, 2×4 (V6.reprise), raison sous 4 ; aucun pas oublié, aucun hors catalogue", () => {
    expect(TERRAIN_GESTEN.length).toBe(78);
    expect(new Set(TERRAIN_GESTEN.map((g) => g.id)).size).toBe(78);
    expect(new Set(TERRAIN_GESTEN.map((g) => g.ablauf)).size).toBe(45);
    expect(TERRAIN_AUSLOESER).toEqual([]);
    const stufen = {}; for (const g of TERRAIN_GESTEN) stufen[gesteDeckel(g, {})] = (stufen[gesteDeckel(g, {})] || 0) + 1;
    expect(stufen).toEqual({ 1: 72, 2: 1, 3: 3, 4: 2 });   // V6.reprise : voir wirkung-terrain-reprise.test.js
    expect(TERRAIN_GESTEN.filter((g) => gesteDeckel(g, {}) < 4).every((g) => g.deckelGrund || g.deckelFuerGrund)).toBe(true);   // 24.12. : « Zustand setzen » plafonne selon le pas (terrain-rueckweg-1224)
    expect(gesteGrenzeText(TERRAIN_GESTEN.find((g) => g.id === "te.zeitbefund.istErfassung.istSetzen"))).toBe("Ein Fakt vor Ort (Anwesenheit, Ist-Zeit, Durchführung, Kontrolle): nur wer dort war, stellt ihn fest: höchstens Stufe 1");
    const lot = new Set(ZUORDNUNG.regler_ohne_wirkung.filter((e) => e.ablauf && /^V6\.terrain\./.test(String(e.lot || ""))).map((e) => e.ablauf));
    const haben = new Set(TERRAIN_GESTEN.map((g) => `${g.ablauf}|${g.schritt}`));
    const soll = KATALOG.ablaeufe.filter((a) => lot.has(a.id)).flatMap((a) => a.schritte.map((s) => `${a.id}|${s.geste}`));
    expect(lot.size).toBe(45);
    expect(soll.filter((k) => !haben.has(k))).toEqual([]);
    expect([...haben].filter((k) => !soll.includes(k))).toEqual([]);
  });
});
