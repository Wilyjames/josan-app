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
  it("162 gestes, 65 Abläufe ; plafonds 69×1, 26×2, 28×3, 39×4 (V6.reprise ; 24.12.2026 : treize gestes ont leur retour, 25.12.2026 : douze de plus, res-rueckweg-1-1224, -2-1224, -3-1225), raison sous 4 ; aucun pas oublié, aucun hors catalogue", () => {
    expect(G.length).toBe(162);
    expect(new Set(G.map((g) => g.id)).size).toBe(162);
    expect(new Set(G.map((g) => g.ablauf)).size).toBe(65);
    expect(A).toEqual([]);
    const stufen = {}; for (const g of G) stufen[gesteDeckel(g, {})] = (stufen[gesteDeckel(g, {})] || 0) + 1;
    expect(stufen).toEqual({ 1: 69, 2: 26, 3: 28, 4: 39 });   // 25.12. : drei Folgen löschten allein (allein-1225.test.js)   // V6.reprise : voir wirkung-res-reprise.test.js
    expect(G.filter((g) => gesteDeckel(g, {}) < 4).every((g) => g.deckelGrund || g.deckelFuerGrund)).toBe(true);   // deckelFuerGrund : les quatre suppressions du Fuhrpark, 3 sans la corbeille (fuhrpark:papierkorb_1224), 4 avec
    expect(gesteGrenzeText(G.find((g) => g.id === "rs.kraftstoff.ablauf.rueckforderung.lohnabzugVorschlagen"))).toBe("Ohne Rückweg in der Porte: nur nach Ja: höchstens Stufe 3");
    const lot = new Set(ZUORDNUNG.regler_ohne_wirkung.filter((e) => e.ablauf && /^V6\.res\./.test(String(e.lot || ""))).map((e) => e.ablauf));
    const haben = new Set(G.map((g) => `${g.ablauf}|${g.schritt}`));
    const soll = KATALOG.ablaeufe.filter((a) => lot.has(a.id)).flatMap((a) => a.schritte.map((s) => `${a.id}|${s.geste}`));
    expect(lot.size).toBe(65);
    expect(soll.filter((k) => !haben.has(k))).toEqual([]);
    expect([...haben].filter((k) => !soll.includes(k))).toEqual([]);
  });
});
