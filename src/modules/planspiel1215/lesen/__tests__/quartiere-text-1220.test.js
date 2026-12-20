// ============================================================
//  PLANSPIEL · 20.12 — HOTFIX (ordres n°68/71, K-REVUE-7) : les 6 tuiles des quartiers disaient « Daten fehlen: Wochenrechnung (lauf) »
//  (nom de fonction ; le manque n'était pas écrit « nicht gelesen ») et le repli du titre du Katalog pouvait être un id.
//  Clé fix:planspiel_quartiere_text_1220 : AUS = les textes d'avant, à l'octet ; AN = « Wochenrechnung: nicht gelesen »,
//  « nicht gelesen: <Quellen> », « Katalogeintrag » (jamais un id). Lecteur pur (lesen/quartiere.js) + le passage de la carte (host/montagen.js).
// ============================================================
import { describe, it, expect } from "vitest";
import { lesenQuartiere, quartiereTextAn, QUARTIERE_TEXT_SCHALTER } from "../quartiere.js";
import { quartiereLesen } from "../../host/montagen.js";

const HEUTE = "2026-12-14";
const RECHTE = ["plan", "fzliste", "unterkunft", "material", "dokumente"];
const AN = { [QUARTIERE_TEXT_SCHALTER]: "an" };
const AUS = { [QUARTIERE_TEXT_SCHALTER]: "aus" };
// un calcul de semaine VIDE de ses sources : seul le « Zwilling-Katalog » est lu (deux lignes, une sans titre)
const lauf = () => ({
  a: { stand: [{ quelle: "Zwilling-Katalog", stand: "gelesen" }], welt: { engagements: [] },
    katalog: { zeilen: [{ id: "katalog-zeile-7", stufe: 2 }, { id: "katalog-zeile-8", titel: "Eine Zeile", stufe: 1 }] } },
  g: {}, pruef: {}, buero: [], von: "2026-12-14", bis: "2026-12-20",
});
const lies = (q, o = {}) => lesenQuartiere(q, { profil: "chefin", heute: HEUTE, rechte: RECHTE, ...o });
const alles = (r) => JSON.stringify(r);
const quartier = (r, id) => r.quartiere.find((x) => x.id === id);

describe("fix:planspiel_quartiere_text_1220", () => {
  it("la clé : seulement « an » dans la carte ; absente, « aus », illisible → AUS", () => {
    expect(QUARTIERE_TEXT_SCHALTER).toBe("fix:planspiel_quartiere_text_1220");
    expect(quartiereTextAn({ karte: AN })).toBe(true);
    for (const q of [null, {}, { karte: null }, { karte: AUS }, { karte: { [QUARTIERE_TEXT_SCHALTER]: true } }]) expect(quartiereTextAn(q)).toBe(false);
  });

  it("AUS = hier, à l'octet : sans calcul de semaine, avec calcul ; le texte d'avant y est (contre-épreuve)", () => {
    for (const q of [{}, { lauf: lauf() }]) {
      const a = lies(q), b = lies({ ...q, karte: AUS }), c = lies({ ...q, karte: {} });
      expect(alles(b)).toBe(alles(a)); expect(alles(c)).toBe(alles(a));
    }
    const ohne = lies({});
    expect(ohne.quartiere.length).toBe(6);
    for (const x of ohne.quartiere) expect(x.fehlt).toBe("Daten fehlen: Wochenrechnung (lauf)");
    expect(alles(lies({ lauf: lauf() }))).toContain("katalog-zeile-7");
  });

  it("AN, aucun Wochenplan ouvert : les 6 tuiles disent « Wochenrechnung: nicht gelesen », aucun nom de fonction", () => {
    const r = lies({ karte: AN });
    expect(r.quartiere.length).toBe(6);
    for (const x of r.quartiere) expect(x.fehlt).toBe("Wochenrechnung: nicht gelesen");
    const s = alles(r);
    expect(s).not.toMatch(/\(lauf\)|Daten fehlen/);
    expect(s).toContain("nicht gelesen");
  });

  it("AN, calcul de semaine incomplet : « nicht gelesen: <Quellen> » au lieu de « Daten fehlen: … »", () => {
    const r = lies({ lauf: lauf(), karte: AN });
    const avant = lies({ lauf: lauf() });
    let n = 0;
    for (const x of r.quartiere) {
      const alt = quartier(avant, x.id);
      if (alt.fehlt) { n += 1; expect(alt.fehlt).toMatch(/^Daten fehlen: /); expect(x.fehlt).toBe(alt.fehlt.replace(/^Daten fehlen: /, "nicht gelesen: ")); }
      else expect(x.fehlt).toBe(null);
    }
    expect(n).toBeGreaterThan(0);   // sans cela le banc ne prouverait rien
    expect(alles(r)).not.toMatch(/Daten fehlen/);
  });

  it("AN, quartier Katalog : le titre de repli est « Katalogeintrag », jamais un id ; un titre lu reste", () => {
    const k = (q) => quartier(lies(q), "quartier:katalog").innen.objekte.map((o) => o.titel).sort();
    expect(k({ lauf: lauf() })).toEqual(["Eine Zeile", "katalog-zeile-7"]);
    expect(k({ lauf: lauf(), karte: AN })).toEqual(["Eine Zeile", "Katalogeintrag"]);
    // l'id technique reste dans l'id de l'objet (clé de lien, jamais dessinée) ; aucun TEXTE (titre, état, valeurs) ne le porte
    const ohneId = quartier(lies({ lauf: lauf(), karte: AN }), "quartier:katalog").innen.objekte.map(({ id, ...rest }) => rest);
    expect(JSON.stringify(ohneId)).not.toContain("katalog-zeile-7");
  });

  it("l'hôte (montagen.js) ne passe la carte au lecteur que si la clé est « an » : AUS, la même entrée qu'avant", async () => {
    const vu = [];
    const lesen = (q) => { vu.push(q); return { domaene: "quartiere", quartiere: [] }; };
    const opt = (quellen) => ({ profil: "chefin", heute: HEUTE, rechte: RECHTE, quellen, stand: () => null, laufen: () => null, lesen });
    await quartiereLesen(null, opt({ karte: { "concept:v2_echte_daten_1217": "an" }, mitarbeiter: [], baustellen: [] }));
    await quartiereLesen(null, opt({ karte: AUS, mitarbeiter: [], baustellen: [] }));
    await quartiereLesen(null, opt({ karte: AN, mitarbeiter: [], baustellen: [] }));
    expect(vu[0]).toEqual({ lauf: null, mitarbeiter: [], baustellen: [] });
    expect(vu[1]).toEqual({ lauf: null, mitarbeiter: [], baustellen: [] });
    expect(vu[2]).toEqual({ lauf: null, mitarbeiter: [], baustellen: [], karte: AN });
  });
});
