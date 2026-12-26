// C2-PS-INNEN-W3 — l'aide des bancs : la forme du contrat, contrôlée objet par objet, et des sources INVENTÉES (aucun vrai nom, aucun vrai montant).
import { expect } from "vitest";
import { franzoesisch } from "../../../../../../../../scripts/sprache-1218/francais-sichtbar.mjs";

export const HEUTE = "2026-12-22";   // mardi, KW 52
export const KW = "2026-W52";
export const MA = [{ id: "m1", name: "Anna Muster" }, { id: "m2", name: "Bernd Beispiel" }, { id: "m3", name: "Carla Probe" }];
export const BAU = [{ id: "b1", name: "Probebaustelle Nord" }, { id: "b2", name: "Probebaustelle Süd" }];
export const SCHICHTEN = [
  { baustelle: "b1", baustelleName: "Probebaustelle Nord", datum: "2026-12-21", von: "07:00", bis: "15:00", kasten: 0, ma: "m1" },
  { baustelle: "b1", baustelleName: "Probebaustelle Nord", datum: "2026-12-23", von: "07:00", bis: "15:00", kasten: 0, ma: "m1" },
  { baustelle: "b2", baustelleName: "Probebaustelle Süd", datum: "2026-12-24", von: "22:00", bis: "06:00", kasten: 1, ma: "m1" },
  { baustelle: "b1", baustelleName: "Probebaustelle Nord", datum: "2026-12-23", von: "07:00", bis: null, kasten: 0, ma: "m2" },
];
export const basis = { mitarbeiter: MA, baustellen: BAU, schichten: SCHICHTEN };
export const ALLE_RECHTE = ["antr", "abwesenheiten", "finanzen", "rentab", "defizit", "statzuord", "ln", "showroom", "msgs", "dokumente", "schulungen", "stamm", "abweichungen", "auditmappe", "plan", "projekte", "lage", "unterkunft", "datencenter"];
export const ein = (gelesen, mehr = {}) => ({ gelesen: { ...basis, ...gelesen }, heute: HEUTE, kw: KW, rechte: ALLE_RECHTE, profil: "chefin", ...mehr });

const ARTEN = ["person", "schicht", "baustelle", "fahrzeug", "bett", "material", "beleg", "dokument", "antrag", "nachricht", "rechnung", "signal", "pruefung", "projekt"];
const ZUSTAND = ["ok", "offen", "blockiert", "ohne"];
const FELDER = ["id", "art", "name", "stufe", "zustand", "grund", "verantwortlich", "frist", "stunden", "links", "bedingungen", "fuenf", "gesten", "tuer"];
const MOEBEL = ["schalter", "schreibtisch", "besprechung", "tafel", "regal", "tresor", "postfach", "pult"];
/** Un mot technique, un code brut ou une valeur JavaScript dans un texte montré. */
const TECHNIK = /undefined|\bnull\b|NaN|\[object|_|\bKat\b|\bKi\b|Verteilung|state:|\bid\b|Spiegel|true|false|\d{4}-\d{2}-\d{2}/;

export function vertrag(m) {
  expect(Object.keys(m).filter((x) => x !== "kw" && x !== "ort").sort()).toEqual(["achse", "ausgang", "frage", "inhalte", "nichtGelesen", "objekte"]);   // `kw` et `ort` : posés par l'hôte (innenModell1222.js)
  expect(m.frage).toMatch(/\?$/);
  expect(m.achse.art).toBe("fluss");
  for (const s of m.achse.stufen) { expect(s.raum.name).toBeTruthy(); expect(MOEBEL).toContain(s.raum.moebel); }
  expect(new Set(m.achse.stufen.map((s) => s.raum.name)).size).toBe(m.achse.stufen.length);
  expect(m.ausgang.name).toBeTruthy(); expect(m.ausgang.domaene).toMatch(/^[a-z]+(\/[a-z]+)?$/);
  const stufen = m.achse.stufen.map((s) => s.id);
  expect(new Set(stufen).size).toBe(stufen.length);
  const ids = m.objekte.map((o) => o.id);
  expect(new Set(ids).size, `ids en double : ${ids}`).toBe(ids.length);
  const texte = [m.frage, ...m.achse.stufen.flatMap((s) => [s.name, s.raum.name]), ...m.nichtGelesen];
  for (const o of m.objekte) {
    expect(Object.keys(o).filter((x) => x !== "hand" && x !== "sperre"), o.id).toEqual(FELDER);   // `hand` : facultatif (_vertrag.js) ; `sperre` : seulement un papier échu ou refusé (verwaltung.js#sperreVon)
    expect(ARTEN, o.id).toContain(o.art);
    expect(ZUSTAND, o.id).toContain(o.zustand);
    expect(stufen, o.id).toContain(o.stufe);
    expect(o.name, o.id).toBeTruthy();
    expect(o.grund, o.id).toBeTruthy();
    if (o.frist !== null) expect(o.frist, o.id).toMatch(/^\d{2}\.\d{2}\.\d{4}$/);
    if (o.stunden !== null) expect(o.stunden, o.id).toBeGreaterThanOrEqual(0);
    expect(Object.keys(o.fuenf)).toEqual(["geplant", "getan", "beweise", "fehlt", "geste"]);
    for (const b of o.bedingungen) { expect(Object.keys(b)).toEqual(["id", "name", "zustand"]); expect(ZUSTAND).toContain(b.zustand); texte.push(b.name); }
    for (const g of o.gesten) { expect(Object.keys(g)).toEqual(["id", "name", "ziel"]); expect(g.ziel, o.id).toMatch(/^\/\?ort=/); texte.push(g.name); }
    expect(new Set(o.gesten.map((g) => g.id)).size).toBe(o.gesten.length);
    if (o.gesten.length) expect(o.fuenf.geste).toBe(o.gesten[0].name);
    // bloqué = une porte, avec la raison ; sinon aucune porte fermée
    if (o.zustand === "blockiert") { expect(o.tuer.grund, o.id).toBe(o.grund); expect(o.tuer.nach === null || stufen.indexOf(o.tuer.nach) === stufen.indexOf(o.stufe) + 1).toBe(true); texte.push(o.tuer.name); } else expect(o.tuer).toBe(null);
    for (const l of o.links) expect(l).toMatch(/^[a-z]+:.+/);
    texte.push(o.name, o.grund, o.verantwortlich, ...Object.values(o.fuenf));
  }
  for (const t of texte.filter(Boolean)) { expect(t).not.toMatch(TECHNIK); expect(franzoesisch(t), t).toBe(false); }
  return m;
}
export const von = (m, id) => { const o = m.objekte.find((x) => x.id === id); expect(o, `${id} dans ${m.objekte.map((x) => x.id)}`).toBeTruthy(); return o; };
export const gesten = (o) => o.gesten.map((g) => g.name);
export const bed = (o) => Object.fromEntries(o.bedingungen.map((b) => [b.id, b.zustand]));
/** Sans aucune source : aucun objet, et chaque source nommée ; jamais un « 0 » ni une erreur. */
export function leer(modell, woerter) {
  const m = vertrag(modell({ gelesen: null, heute: HEUTE, kw: KW, rechte: ALLE_RECHTE, profil: "chefin" }));
  expect(m.objekte).toEqual([]);
  expect([...m.nichtGelesen].sort()).toEqual([...woerter].sort());
  expect(() => modell()).not.toThrow();
}
