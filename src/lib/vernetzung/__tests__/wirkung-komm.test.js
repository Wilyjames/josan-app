// ============================================================
//  VERNETZUNG V6.komm.1–3 (17.12.2026) — le domaine komm (wirkung/komm.js) :
//   ① clé vernetzung:wirkung_komm_1217 AUS → rien n'est chargé, même avec les quatre autres domaines AN ; AN → chargé
//   ② 139 gestes sur 52 Abläufe, tous à 1 avec leur raison, sans exécuteur ni déclencheur ; ids uniques (y compris
//      contre les autres domaines)
//   ③ couverture : chaque pas des Abläufe confiés à V6.komm (VERNETZUNG-ZUORDNUNG.json) a son geste au KATALOG.json
//  Rejoué en UTC et Europe/Berlin.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { gesteVon, gesteDeckel, gesteGrenzeText, gestenAlle, _bancGestenLeeren } from "../gesten.js";
import { VERNETZUNG_SCHALTER } from "../stufe.js";
import { vernetzungLeserKarteSetzen, AUSFUEHRER_SCHALTER } from "../leser.js";
import { wirkungKarteSetzen, wirkungLaden, wirkungSchalter, ausloeserAlle, _bancLaufLeeren } from "../lauf.js";
import { KOMM_GESTEN as G, KOMM_AUSLOESER as A } from "../wirkung/komm.js";

const KATALOG = JSON.parse(readFileSync(new URL("../../../../docs/ablaeufe-1217/KATALOG.json", import.meta.url), "utf8"));
const ZUORDNUNG = JSON.parse(readFileSync(new URL("../../../../docs/ablaeufe-1217/VERNETZUNG-ZUORDNUNG.json", import.meta.url), "utf8"));
const karte = (keys) => { const f = (k) => keys.includes(k); vernetzungLeserKarteSetzen(f); wirkungKarteSetzen(f); };
afterEach(() => { karte([]); vernetzungLeserKarteSetzen(null); wirkungKarteSetzen(null); _bancLaufLeeren(); _bancGestenLeeren(); });

describe("V6.komm · ① la clé du domaine", () => {
  it("komm AUS (verw, plan, terrain, res AN) : pas chargé ; AN : chargé ; ids uniques dans tous les domaines", async () => {
    _bancLaufLeeren(); _bancGestenLeeren();
    const VOR = ["verw", "plan", "terrain", "res"].map(wirkungSchalter);
    karte([VERNETZUNG_SCHALTER, AUSFUEHRER_SCHALTER, ...VOR]);
    expect(await wirkungLaden()).toEqual(["verw", "plan", "terrain", "res"]);
    expect(gesteVon("km.chat.maSchreibt.maSenden")).toBeFalsy();
    const vorher = gestenAlle().length;
    karte([VERNETZUNG_SCHALTER, AUSFUEHRER_SCHALTER, ...VOR, wirkungSchalter("komm")]);
    expect(await wirkungLaden()).toEqual(["verw", "plan", "terrain", "res", "komm"]);
    expect(gesteVon("km.chat.maSchreibt.maSenden")).toBeTruthy();
    expect(gestenAlle().length).toBe(vorher + 139);   // aucun id ne recouvre un geste d'un autre domaine
    expect(ausloeserAlle().filter((a) => a.domaene === "komm")).toEqual([]);
  }, 60000);   // premier import du morceau wirkung (tous les domaines) : lent sous charge
});

describe("V6.komm · ② ③ gestes, plafonds, couverture", () => {
  it("139 gestes, 52 Abläufe ; plafonds 77×1, 26×2, 2×3, 34×4 (V6.reprise, retours 1224), raison sous 4 ; aucun pas oublié, aucun hors catalogue", () => {
    expect(G.length).toBe(139);
    expect(new Set(G.map((g) => g.id)).size).toBe(139);
    expect(new Set(G.map((g) => g.ablauf)).size).toBe(52);
    expect(A).toEqual([]);
    const stufen = {}; for (const g of G) stufen[gesteDeckel(g, {})] = (stufen[gesteDeckel(g, {})] || 0) + 1;
    expect(stufen).toEqual({ 1: 77, 2: 26, 3: 2, 4: 34 });   // 25.12. : drei Folgen löschten allein (allein-1225.test.js)   // JUMEAU-2 24.12 : dix pas ont leur retour ;   // V6.reprise : voir wirkung-komm-reprise.test.js
    expect(G.filter((g) => gesteDeckel(g, {}) < 4).every((g) => g.deckelGrund)).toBe(true);
    expect(gesteGrenzeText(G.find((g) => g.id === "km.dispoteam.direktnachricht.direktnachrichtSenden"))).toBe("Die Porte braucht die Identität des schreibenden Kontos aus der Ansicht (ich, Nachricht als Objekt): der Zwilling legt einen Entwurf vor: höchstens Stufe 2");
    const lot = new Set(ZUORDNUNG.regler_ohne_wirkung.filter((e) => e.ablauf && /^V6\.komm\./.test(String(e.lot || ""))).map((e) => e.ablauf));
    const haben = new Set(G.map((g) => `${g.ablauf}|${g.schritt}`));
    const soll = KATALOG.ablaeufe.filter((a) => lot.has(a.id)).flatMap((a) => a.schritte.map((s) => `${a.id}|${s.geste}`));
    expect(lot.size).toBe(52);
    expect(soll.filter((k) => !haben.has(k))).toEqual([]);
    expect([...haben].filter((k) => !soll.includes(k))).toEqual([]);
  });
});
