// ============================================================
//  VERNETZUNG V6.ln, V6.projekte, V6.notation (17.12.2026) — wirkung/ln.js, projekte.js, notation.js :
//   ① chaque clé AUS → son domaine n'est pas chargé, même avec les sept autres AN ; AN → +47, +30, +7 gestes exactement (projekte : 29 + 1 au 22.12, C2-ROUGES p14, D1.projekte.planLvGlockeSenden)
//   ② tous à 1 avec leur raison, sans exécuteur ni déclencheur ; ids uniques
//   ③ couverture : chaque pas des Abläufe que nomment les Regler du lot (VERNETZUNG-ZUORDNUNG.json, champ « gestes ») a son geste
//  Rejoué en UTC et Europe/Berlin.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { gesteDeckel, gesteGrenzeText, gestenAlle, _bancGestenLeeren } from "../gesten.js";
import { VERNETZUNG_SCHALTER } from "../stufe.js";
import { vernetzungLeserKarteSetzen, AUSFUEHRER_SCHALTER } from "../leser.js";
import { wirkungKarteSetzen, wirkungLaden, wirkungSchalter, ausloeserAlle, _bancLaufLeeren } from "../lauf.js";
import { LN_GESTEN, LN_AUSLOESER } from "../wirkung/ln.js";
import { PROJEKTE_GESTEN, PROJEKTE_AUSLOESER } from "../wirkung/projekte.js";
import { NOTATION_GESTEN, NOTATION_AUSLOESER } from "../wirkung/notation.js";

const KATALOG = JSON.parse(readFileSync(new URL("../../../../docs/ablaeufe-1217/KATALOG.json", import.meta.url), "utf8"));
const ZUORDNUNG = JSON.parse(readFileSync(new URL("../../../../docs/ablaeufe-1217/VERNETZUNG-ZUORDNUNG.json", import.meta.url), "utf8"));
const karte = (keys) => { const f = (k) => keys.includes(k); vernetzungLeserKarteSetzen(f); wirkungKarteSetzen(f); };
afterEach(() => { karte([]); vernetzungLeserKarteSetzen(null); wirkungKarteSetzen(null); _bancLaufLeeren(); _bancGestenLeeren(); });
const VOR = ["verw", "plan", "terrain", "res", "komm", "netz", "geld"];

describe("V6.ln · projekte · notation · ① les clés", () => {
  it("un à un : AUS → pas chargé ; AN → +47, +30, +7 gestes, aucun id commun", async () => {
    _bancLaufLeeren(); _bancGestenLeeren();
    const an = [VERNETZUNG_SCHALTER, AUSFUEHRER_SCHALTER, ...VOR.map(wirkungSchalter)];
    karte(an); expect(await wirkungLaden()).toEqual(VOR);
    let n = gestenAlle().length; const geladen = [...VOR];
    for (const [d, plus] of [["ln", 47], ["projekte", 35], ["notation", 7]]) {
      an.push(wirkungSchalter(d)); geladen.push(d); karte(an);
      expect(await wirkungLaden()).toEqual(geladen);
      expect(gestenAlle().length).toBe(n + plus); n += plus;
    }
    expect(ausloeserAlle().filter((a) => ["ln", "projekte", "notation"].includes(a.domaene)).map((a) => a.id)).toEqual(PROJEKTE_AUSLOESER.map((a) => a.id));   // P3 (23.12) : les deux Auslöser des projets
  }, 60000);   // premier import du morceau wirkung (tous les domaines) : lent sous charge
});

describe("V6.ln · projekte · notation · ② ③ gestes, plafonds, couverture", () => {
  const fall = (lot, G, A, n, abl, id, grenze, stufenSoll = null) => it(`${lot} : ${n} gestes, ${abl} Abläufe, ${stufenSoll ? "plafonds de la reprise" : "tous à 1"} ; couverture exacte`, () => {
    expect(G.length).toBe(n); expect(new Set(G.map((g) => g.id)).size).toBe(n); expect(new Set(G.map((g) => g.ablauf)).size).toBe(abl);
    expect(A.map((a) => a.id)).toEqual(lot === "V6.projekte" ? PROJEKTE_AUSLOESER.map((a) => a.id) : []);   // P3 (23.12)
    if (stufenSoll) {   // V6.reprise : les portes ont leur exécuteur (wirkung-<dom>-reprise.test.js)
      const stufen = {}; for (const g of G) stufen[gesteDeckel(g, {})] = (stufen[gesteDeckel(g, {})] || 0) + 1;
      expect(stufen).toEqual(stufenSoll); expect(G.filter((g) => gesteDeckel(g, {}) < 4).every((g) => g.deckelGrund)).toBe(true);
    } else expect(G.every((g) => !g.ausfuehren && gesteDeckel(g, {}) === 1 && g.deckelGrund)).toBe(true);
    expect(gesteGrenzeText(G.find((g) => g.id === id))).toBe(grenze);
    const kat = new Map(KATALOG.ablaeufe.map((a) => [a.id, a]));
    const lotAbl = new Set(ZUORDNUNG.regler_ohne_wirkung.filter((e) => e.lot === lot).flatMap((e) => [...(e.gestes || []), ...(e.ablauf ? [e.ablauf] : [])]).filter((g) => kat.has(g)));   // C2-ROUGES p14 (22.12) : une ligne implicite D1 nomme son Ablauf (e.ablauf) — aucune ligne de ces trois lots ne le faisait avant
    const haben = new Set(G.map((g) => `${g.ablauf}|${g.schritt}`));
    const soll = [...lotAbl].flatMap((a) => kat.get(a).schritte.map((s) => `${a}|${s.geste}`));
    expect(lotAbl.size).toBe(abl);
    expect(soll.filter((k) => !haben.has(k))).toEqual([]);
    expect([...haben].filter((k) => !soll.includes(k))).toEqual([]);
  });
  fall("V6.ln", LN_GESTEN, LN_AUSLOESER, 47, 17, "ln.ln.erloes.erloesZuordnen", "Die Porte nimmt den Datensatz der Ansicht (Eintrag, Register, Box): ein Entwurf trägt nur einfache Werte — der Zwilling schlägt vor: höchstens Stufe 2", { 1: 11, 2: 14, 3: 1, 4: 21 });   // LOT projekte-deckel : ln.nachtragAbrechnen 3 → 2 (Nachtrag = Projekt) ; A1 24.12 : les 13 gestes à 3 ont leur Rückgängig (ln/rueckweg1224.js)
  fall("V6.projekte", PROJEKTE_GESTEN, PROJEKTE_AUSLOESER, 30, 19, "pj.projektierung.pruefung.pdfAblegen", "Das PDF oder die Datei entsteht in der offenen Ansicht (Druckmotor, Gerät): ohne sie nichts abzulegen oder zu senden: höchstens Stufe 1", { 1: 10, 2: 20 });   // LOT projekte-deckel (18.12) : plus aucun pas pj.* au-dessus de 2  // C2-ROUGES p14 (22.12.2026) : D1 réassemblé (488 gestes) — 29 → 30 gestes, 18 → 19 Abläufe (D1.projekte.planLvGlockeSenden, plafond 1 : 9 → 10 à 1)
  fall("V6.notation", NOTATION_GESTEN, NOTATION_AUSLOESER, 7, 3, "nt.notation.schuldfrage.schuldEntscheiden", "Art. 22 DSGVO: eine Entscheidung über eine Person (Note, Schuld, Löschung einer Bewertung) trifft nicht die Maschine allein — nur ein Mensch: höchstens Stufe 1", { 1: 4, 3: 1, 4: 2 });
});
