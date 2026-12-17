// ============================================================
//  VERNETZUNG V6.res.1–3 (17.12.2026) — le domaine res (wirkung/res.js) :
//   ① clé vernetzung:wirkung_res_1217 AUS → rien n'est chargé, même avec les trois autres domaines AN ; AN → chargé
//   ② 162 gestes sur 65 Abläufe, tous à 1 avec leur raison, sans exécuteur ni déclencheur ; ids uniques (y compris
//      contre les autres domaines)
//   ③ couverture : chaque pas des Abläufe confiés à V6.res (VERNETZUNG-ZUORDNUNG.json) a son geste au KATALOG.json
//  Rejoué en UTC et Europe/Berlin.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { gesteVon, gesteDeckel, gesteGrenzeText, gestenAlle, _bancGestenLeeren } from "../gesten.js";
import { VERNETZUNG_SCHALTER } from "../stufe.js";
import { vernetzungLeserKarteSetzen, AUSFUEHRER_SCHALTER } from "../leser.js";
import { wirkungKarteSetzen, wirkungLaden, wirkungSchalter, ausloeserAlle, _bancLaufLeeren } from "../lauf.js";
import { RES_GESTEN as G, RES_AUSLOESER as A } from "../wirkung/res.js";

const KATALOG = JSON.parse(readFileSync(new URL("../../../../docs/ablaeufe-1217/KATALOG.json", import.meta.url), "utf8"));
const ZUORDNUNG = JSON.parse(readFileSync(new URL("../../../../docs/ablaeufe-1217/VERNETZUNG-ZUORDNUNG.json", import.meta.url), "utf8"));
const karte = (keys) => { const f = (k) => keys.includes(k); vernetzungLeserKarteSetzen(f); wirkungKarteSetzen(f); };
afterEach(() => { karte([]); vernetzungLeserKarteSetzen(null); wirkungKarteSetzen(null); _bancLaufLeeren(); _bancGestenLeeren(); });

describe("V6.res · ① la clé du domaine", () => {
  it("res AUS (verw, plan, terrain AN) : pas chargé ; AN : chargé ; ids uniques dans tous les domaines", async () => {
    _bancLaufLeeren(); _bancGestenLeeren();
    const VOR = ["verw", "plan", "terrain"].map(wirkungSchalter);
    karte([VERNETZUNG_SCHALTER, AUSFUEHRER_SCHALTER, ...VOR]);
    expect(await wirkungLaden()).toEqual(["verw", "plan", "terrain"]);
    expect(gesteVon("rs.kraftstoff.ablauf.lexoffice.lexofficeFreigeben")).toBeFalsy();
    const vorher = gestenAlle().length;
    karte([VERNETZUNG_SCHALTER, AUSFUEHRER_SCHALTER, ...VOR, wirkungSchalter("res")]);
    expect(await wirkungLaden()).toEqual(["verw", "plan", "terrain", "res"]);
    expect(gesteVon("rs.kraftstoff.ablauf.lexoffice.lexofficeFreigeben")).toBeTruthy();
    expect(gestenAlle().length).toBe(vorher + 162);   // aucun id ne recouvre un geste d'un autre domaine
    expect(ausloeserAlle().filter((a) => a.domaene === "res")).toEqual([]);
  }, 60000);   // premier import du morceau wirkung (tous les domaines) : lent sous charge
});

describe("V6.res · ② ③ gestes, plafonds, couverture", () => {
  it("162 gestes, 65 Abläufe, tous à 1 avec raison ; aucun pas oublié, aucun hors catalogue", () => {
    expect(G.length).toBe(162);
    expect(new Set(G.map((g) => g.id)).size).toBe(162);
    expect(new Set(G.map((g) => g.ablauf)).size).toBe(65);
    expect(A).toEqual([]);
    expect(G.every((g) => !g.ausfuehren && gesteDeckel(g, {}) === 1 && g.deckelGrund)).toBe(true);
    expect(gesteGrenzeText(G.find((g) => g.id === "rs.kraftstoff.ablauf.rueckforderung.lohnabzugVorschlagen"))).toBe("Berührt den Lohn: der Zwilling schreibt hier nichts: höchstens Stufe 1");
    const lot = new Set(ZUORDNUNG.regler_ohne_wirkung.filter((e) => e.ablauf && /^V6\.res\./.test(String(e.lot || ""))).map((e) => e.ablauf));
    const haben = new Set(G.map((g) => `${g.ablauf}|${g.schritt}`));
    const soll = KATALOG.ablaeufe.filter((a) => lot.has(a.id)).flatMap((a) => a.schritte.map((s) => `${a.id}|${s.geste}`));
    expect(lot.size).toBe(65);
    expect(soll.filter((k) => !haben.has(k))).toEqual([]);
    expect([...haben].filter((k) => !soll.includes(k))).toEqual([]);
  });
});
