// ============================================================
//  fix:v2_lage_schnell2_1220 — n°130, 2e lot : MÊMES VALEURS, moins de recalculs. Clé absente / « aus » / « an ».
//   ① gleichTief et le pas de useStabil (stabilNehmen) : AN rend l'objet précédent SEULEMENT si le contenu est égal ;
//      fonctions, Map, Set comparées par identité ; cycle ou budget dépassé → « différent ». AUS : la valeur reçue.
//   ② namenTafel AN = namenTafel AUS (personen, einsaetze, dinge) sur une semaine dense INVENTÉE (150 personnes, 420
//      Schichten), sur une suite d'états : même état, enveloppe neuve, weeks neuves, sd neuf, part d'objets neuve, état vide.
//   ③ la Lage rendue (SSR) : AN = AUS à l'octet, profils de bureau, clés du Leitstand allumées ou non.
//  Ni paie lue ni montant : données inventées, noms « (erfunden) ». UTC et Berlin.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { gleichTief, stabilNehmen, LAGE_SCHNELL2_SCHALTER, lageSchnell2An } from "../lageStabil.js";
import { namenTafel } from "../../v2/anschluss/namenSicht.js";

afterEach(() => { schalterLeserSetzen(null); });
const setze = (wert) => schalterLeserSetzen(() => (wert === undefined ? {} : { [LAGE_SCHNELL2_SCHALTER]: wert }));
const N = 150, F = ["SIPO", "SAKRA", "SIPO", "BüP"];
const MA = Array.from({ length: N }, (_, i) => ({ id: `e${i}`, name: `Person ${i} (erfunden)`, kuerzel: `MA-${i}` }));
const kasten = (titel, uhr, b0) => ({ titles: Array(7).fill(titel), days: Array.from({ length: 7 }, () => ({ uhrzeit: uhr })), soll: F.map((f) => ({ funktion: f, anzahl: 1 })),
  pers: F.map((funktion, j) => ({ perDay: Array.from({ length: 7 }, (_, t) => { const m = MA[(b0 * 4 + j + t) % N]; return { gemeldet: m.name, maId: m.id, funktion }; }) })) });
function dichteWelt() {
  const week = { tag: "KW51-2026", monday: "2026-12-14T11:00:00.000Z", blocks: [...Array.from({ length: 40 }, (_, b) => kasten(`Baustelle ${b}`, "06:00-14:00", b)), ...Array.from({ length: 20 }, (_, b) => kasten(`Nacht ${b}`, "22:00-06:00", b + 7))] };
  const tage = ["2026-12-14", "2026-12-15", "2026-12-16", "2026-12-17", "2026-12-18", "2026-12-19", "2026-12-20"];
  return { weeks: [week], week, sd: { mitarbeiter: MA }, verf: Object.fromEntries(MA.map((m) => [m.id, Object.fromEntries(tage.map((d) => [d, "ja"]))])),
    antraege: [], qualis: MA.map((m, i) => ({ maId: m.id, name: `Prüfungsschein ${F[i % 4]}`, ablauf: "2027-06-30" })) };
}

describe("① gleichTief et useStabil", () => {
  it("égal en profondeur ; différent dès qu'une feuille change", () => {
    const f = () => 1, m = new Map();
    const a = { x: [1, "a", null, { y: f, z: m, d: new Date(5) }], u: undefined };
    expect(gleichTief(a, { x: [1, "a", null, { y: f, z: m, d: new Date(5) }], u: undefined })).toBe(true);
    for (const b of [{ x: [1, "a", null, { y: f, z: m, d: new Date(6) }], u: undefined }, { x: [1, "a", null, { y: () => 1, z: m, d: new Date(5) }], u: undefined },
      { x: [1, "a", null, { y: f, z: new Map(), d: new Date(5) }], u: undefined }, { x: [1, "a", null, { y: f, z: m, d: new Date(5) }] },
      { x: [1, "a", null, { y: f, z: m, d: new Date(5) }], u: undefined, v: 1 }, { x: [1, "a", null], u: undefined }, { x: { 0: 1 }, u: undefined }])
      expect(gleichTief(a, b)).toBe(false);
    expect(gleichTief(NaN, NaN)).toBe(true); expect(gleichTief(0, -0)).toBe(false); expect(gleichTief("1", 1)).toBe(false);
    const c1 = { a: 1 }; c1.selbst = c1; const c2 = { a: 1 }; c2.selbst = c2;
    expect(gleichTief(c1, c2)).toBe(false);   // cycle : le budget s'épuise → « différent », jamais de faux « égal »
    const gross = (n) => Array.from({ length: n }, (_, i) => ({ i }));
    expect(gleichTief(gross(60000), gross(60000))).toBe(false);   // 60 000 objets > budget de 50 000 nœuds : « différent »
    expect(gleichTief(gross(1000), gross(1000))).toBe(true);
  });
  it("AN : l'objet précédent tant que le contenu est égal ; AUS (absente, « aus », « AN ») : la valeur reçue", () => {
    for (const w of [undefined, "aus", "AN", ""]) {
      setze(w); expect(lageSchnell2An()).toBe(false);
      const ref = { current: { a: [1] } }, neu = { a: [1] };
      expect(stabilNehmen(ref, neu)).toBe(neu); expect(ref.current).toBe(neu);
    }
    setze("an"); expect(lageSchnell2An()).toBe(true);
    const erst = { a: [1], f: null }, ref = { current: erst };
    expect(stabilNehmen(ref, { a: [1], f: null })).toBe(erst);
    const anders = { a: [2], f: null };
    expect(stabilNehmen(ref, anders)).toBe(anders);
    expect(stabilNehmen(ref, null)).toBe(null);
    expect(stabilNehmen(ref, null)).toBe(null);
  });
});

const flach = (t) => ({ personen: [...t.personen.entries()].map(([k, v]) => [k, v.id, v.name]), einsaetze: [...t.einsaetze.entries()], dinge: t.dinge instanceof Set ? [...t.dinge] : t.dinge, nichtGelesen: t.nichtGelesen });
describe("② namenTafel : AN = AUS sur une suite d'états", () => {
  it("même table, champ par champ ; AN réutilise la table seulement pour le même état lu", () => {
    const W = dichteWelt();
    const FZ = "0b0f1c1e-1111-4222-8333-444455556666";
    const zustaende = [];
    const s1 = { ...W, fuhrpark: { fahrzeuge: [{ id: FZ, kennzeichen: "XX-1" }] } };
    zustaende.push(["état 1", s1, null]);
    zustaende.push(["même état", s1, 0]);
    zustaende.push(["enveloppe neuve, mêmes parts", { ...s1 }, 0]);
    const w2 = [{ ...W.week, blocks: W.week.blocks.slice(0, 30) }];
    const s2 = { ...s1, weeks: w2 };
    zustaende.push(["weeks neuves", s2, null]);
    const s3 = { ...s2, sd: { mitarbeiter: [...W.sd.mitarbeiter.slice(0, 100), { id: "neu1", name: "Neue Person (erfunden)", kuerzel: "NP-1" }] } };
    zustaende.push(["sd neuf", s3, null]);
    const s4 = { ...s3, fuhrpark: { fahrzeuge: [] } };
    zustaende.push(["part d'objets neuve", s4, null]);
    const s5 = { ...s4, sd: { ...s4.sd, mitarbeiter: s4.sd.mitarbeiter.slice(1) } };
    zustaende.push(["sd.mitarbeiter neuf (sd enveloppe neuve)", s5, null]);
    zustaende.push(["vide", {}, null]); zustaende.push(["null", null, null]); zustaende.push(["retour à l'état 1", s1, null]);
    let vorher = null; const tafelnAn = [];
    for (const [name, s] of zustaende) {
      setze(undefined); const aus = namenTafel(s);
      setze("an"); const an = namenTafel(s);
      expect(flach(an), name).toEqual(flach(aus));
      tafelnAn.push(an); vorher = an;
    }
    expect(vorher).toBeTruthy();
    zustaende.forEach(([name, , wieder], i) => { if (wieder === 0) expect(tafelnAn[i], name).toBe(tafelnAn[i - 1]); else if (i > 0 && zustaende[i][1] && typeof zustaende[i][1] === "object") expect(tafelnAn[i], name).not.toBe(tafelnAn[i - 1]); });
    expect(flach(tafelnAn[0]).einsaetze.length).toBeGreaterThan(400);   // la scène est dense : 420 Schichten
  });
});

const JETZT = "2026-12-13T08:00:00.000Z";
async function lageHtml(karte, drole) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  const F = await import("../../../data/backendFlag.js"); F._readFromFuerBank(karte);
  const S = await import("../../../lib/schalterKarte.js"); S.schalterLeserSetzen(() => karte);
  const Lage = (await import("../components/Lage.jsx")).default;
  const { lageFuer } = await import("../../../lib/smart/lage.js");
  const basis = lageFuer(drole, { jetzt: JETZT }, { jetzt: JETZT, aufschuebe: [], erlaubt: ["lage"], quellen: {} });
  const aufgaben = [{ id: "u15:1", regel: "unterkunft_fehlt", text: "Fakt (erfunden)", rang: 1, aktion: { view: "plan", anker: null } }];
  const lage = { ...basis, kompass: { ...(basis.kompass || {}), gelesen: true, aufgaben, stumm: [] } };
  const html = r(h(Lage, { drole, jetzt: JETZT, name: "", lage, radarLaden: async () => null, relaisLaden: async () => null }));
  vi.unstubAllGlobals();
  return html;
}
describe("③ la Lage rendue : AN = AUS à l'octet", () => {
  const LEIT = [{}, { "zwilling:leitstand_voll_1213": "an" }, { "zwilling:profil_regelkreis_1213": "an", "zwilling:raccord_7_1213": "an" }];
  for (const drole of ["chefin", "einsatzleiter", "disposition"]) for (const [i, extra] of LEIT.entries()) {
    it(`${drole} · réglage ${i}`, async () => {
      const aus = await lageHtml({ ...extra }, drole);
      const an = await lageHtml({ ...extra, [LAGE_SCHNELL2_SCHALTER]: "an" }, drole);
      expect(aus.length).toBeGreaterThan(200);
      expect(an).toBe(aus);
    });
  }
});
