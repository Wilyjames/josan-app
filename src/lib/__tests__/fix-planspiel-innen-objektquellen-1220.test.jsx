// fix:planspiel_innen_objektquellen_1220 — Mitarbeiter et Baustelle : « Keine Einträge. » quand TOUTES les sources de leurs objets sont lues
// et vides ; « nicht gelesen » quand une source manque ; jamais quand un objet est présent. Clé AUS = l'octet d'avant (référence : la
// fonction de ca35a877e5 recopiée ici, et le rendu de la vue). DONNÉES INVENTÉES, aucun nom réel.
import { afterEach, describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../schalterKarte.js";
import { keineEintraege1220, INNEN_QUELLEN_1220_SCHALTER, INNEN_OBJEKTQUELLEN_1220_SCHALTER, OBJEKT_QUELLEN, OBJEKT_QUELLEN_ALLE, KEINE_EINTRAEGE } from "../fixPlanspielInnenQuellen1220.js";
import InnenAnsicht from "../../modules/planspiel1215/lesen/innen/ansicht/InnenAnsicht.jsx";
import { lesenInnenMitarbeiter } from "../../modules/planspiel1215/lesen/innen/mitarbeiter.js";
import { lesenInnenBaustelle } from "../../modules/planspiel1215/lesen/innen/baustelle.js";

afterEach(() => schalterLeserSetzen(null));
const NULL = "fix:planspiel_null_1218";
const karte = (extra) => schalterLeserSetzen(() => ({ [NULL]: "an", ...extra }));
const ALT = { [INNEN_QUELLEN_1220_SCHALTER]: "an" };
const NEU = { ...ALT, [INNEN_OBJEKTQUELLEN_1220_SCHALTER]: "an" };
const html = (I) => renderToStaticMarkup(<InnenAnsicht titel="x" innen={I} />);

// la règle de ca35a877e5, à l'identique (référence AUS)
const ALT_OQ = { kraftstoff: ["leitstand"], fuhrpark: ["uebersicht"], unterkunft: ["unterkuenfte"], fahrgemeinschaft: ["fahrgemeinschaften", "vorschlaege", "probleme"] };
const referenz = (I, objekte, an) => {
  if (!an || !I || typeof I !== "object" || (Array.isArray(objekte) && objekte.length > 0)) return null;
  const qs = ALT_OQ[I.domaene]; const st = I.stand && I.stand.quellen && typeof I.stand.quellen === "object" ? I.stand.quellen : null;
  if (!qs || !st) return null;
  return qs.every((n) => st[n] === "gelesen") ? "Keine Einträge." : null;
};

const HEUTE = "2026-12-16"; // KW 51
const MA = [{ id: "m1", name: "Testperson Eins" }, { id: "m2", name: "Testperson Zwei" }];
const alleMa = (extra = {}) => ({ mitarbeiter: [], schichten: [], antraege: [], tankanfragen: [], tagesberichte: [], ln: [], unterkunft: [], fahrgemeinschaft: [], nachrichten: [], dossiers: { ketten: [] }, ...extra });
const mit = (q) => lesenInnenMitarbeiter(q, { profil: "chefin", heute: HEUTE });
const bauUe = (q) => lesenInnenBaustelle(q, { profil: "chefin", heute: HEUTE });
const bauZiel = (q) => lesenInnenBaustelle(q, { profil: "chefin", heute: HEUTE, ziel: "b1" });
const SCH = { baustelle: "b1", datum: "2026-12-16", von: "07:00", bis: "16:00", kasten: 1, ma: "m1", abwesend: false };

describe("Object.keys exact", () => {
  it("clé AUS : les 4 domaines d'avant, exactement", () => {
    expect(Object.keys(OBJEKT_QUELLEN)).toEqual(["kraftstoff", "fuhrpark", "unterkunft", "fahrgemeinschaft"]);
    expect(Object.keys(OBJEKT_QUELLEN).sort()).toEqual(["fahrgemeinschaft", "fuhrpark", "kraftstoff", "unterkunft"]);
  });
  it("clé AN : 6 domaines, exactement", () => {
    expect(Object.keys(OBJEKT_QUELLEN_ALLE).sort()).toEqual(["baustelle", "fahrgemeinschaft", "fuhrpark", "kraftstoff", "mitarbeiter", "unterkunft"]);
    expect(OBJEKT_QUELLEN_ALLE.mitarbeiter).toEqual(["mitarbeiter"]);
    expect(OBJEKT_QUELLEN_ALLE.baustelle).toEqual(["schichten", "unterkunft", "tagesberichte", "ln"]);
  });
});

describe("clé AUS = ca35a877e5, à l'octet", () => {
  const fall = () => {
    const I = [];
    for (const q of [alleMa({ mitarbeiter: MA }), alleMa(), alleMa({ mitarbeiter: undefined })]) I.push(mit(q));
    for (const q of [{ baustellen: [], schichten: [] }, { baustellen: [], schichten: [SCH] }, { schichten: [] }, {}]) { I.push(bauUe(q)); I.push(bauZiel(q)); }
    return I;
  };
  it("règle : même résultat que la référence, clé AUS (absente, autre valeur, illisible)", () => {
    for (const I of fall()) {
      for (const [alt, v] of [[true, undefined], [true, "aus"], [true, "AN"], [true, true], [false, "an"]]) {
        const schAlt = (k) => (k === INNEN_QUELLEN_1220_SCHALTER ? alt : false);
        const schBeide = (k) => (k === INNEN_QUELLEN_1220_SCHALTER ? alt : k === INNEN_OBJEKTQUELLEN_1220_SCHALTER ? v === "an" : false);
        for (const obj of [[], [{ id: "x" }], I.objekte]) {
          expect(keineEintraege1220(I, obj, { schalter: schAlt })).toBe(referenz(I, obj, alt));
          if (v !== "an") expect(keineEintraege1220(I, obj, { schalter: schBeide })).toBe(referenz(I, obj, alt));
        }
      }
      expect(keineEintraege1220(I, [], { schalter: () => { throw new Error("x"); } })).toBe(null);
    }
  });
  it("vue : Mitarbeiter et Baustelle, dessin et liste identiques clé absente / illisible / autre valeur", () => {
    for (const I of fall()) {
      karte(ALT); const ref = html(I);
      for (const v of [undefined, "aus", "ein", "AN", true]) { karte({ ...ALT, [INNEN_OBJEKTQUELLEN_1220_SCHALTER]: v }); expect(html(I)).toBe(ref); }
      schalterLeserSetzen(() => { throw new Error("x"); }); expect(typeof html(I)).toBe("string");
    }
    karte(ALT); expect(html(mit(alleMa({ mitarbeiter: [], dossiers: undefined })))).toContain("Objekte: nicht gelesen.");   // le défaut tel qu'il est en prod
  });
});

describe("clé AN · Mitarbeiter", () => {
  it("(a) Stammdaten lue et vide → « Keine Einträge. »", () => {
    karte(NEU);
    const t = html(mit(alleMa({ mitarbeiter: [], dossiers: undefined })));   // dossiers non lu : sans la clé « nicht gelesen »
    expect(t).toContain(KEINE_EINTRAEGE); expect(t).not.toContain("Objekte: nicht gelesen.");
  });
  it("(b) Stammdaten absente → « nicht gelesen »", () => {
    karte(NEU);
    const q = alleMa(); delete q.mitarbeiter;
    const t = html(mit(q));
    expect(t).toContain("Objekte: nicht gelesen."); expect(t).not.toContain(KEINE_EINTRAEGE);
  });
  it("(c) un objet présent → pas de « Keine Einträge. »", () => {
    karte(NEU);
    const I = mit(alleMa({ mitarbeiter: MA }));
    const t = html(I);
    expect(t).not.toContain(KEINE_EINTRAEGE);
    expect(keineEintraege1220(I, [], { schalter: (k) => NEU[k] === "an" })).toBe(null);   // même quand le dessin passe []
  });
});

describe("clé AN · Baustelle", () => {
  it("(a) Übersicht : schichten lue et vide → « Keine Einträge. »", () => {
    karte(NEU);
    const t = html(bauUe({ baustellen: [], schichten: [] }));
    expect(t).toContain(KEINE_EINTRAEGE);
  });
  it("(b) Übersicht : schichten absente → « nicht gelesen » ; sans KW aussi", () => {
    karte(NEU);
    const t = html(bauUe({ baustellen: [] }));
    expect(t).toContain("Objekte: nicht gelesen."); expect(t).not.toContain(KEINE_EINTRAEGE);
    const sansKw = lesenInnenBaustelle({ baustellen: [], schichten: [] }, { profil: "chefin" });
    expect(keineEintraege1220(sansKw, [], { schalter: (k) => NEU[k] === "an" })).toBe(null);
  });
  it("(c) Übersicht : une Schicht → une Baustelle → pas de « Keine Einträge. »", () => {
    karte(NEU);
    const I = bauUe({ baustellen: [{ id: "b1", name: "Testbaustelle" }], schichten: [SCH] });
    expect(I.objekte.length).toBe(1);
    expect(html(I)).not.toContain(KEINE_EINTRAEGE);
    expect(keineEintraege1220(I, [], { schalter: (k) => NEU[k] === "an" })).toBe(null);
  });
  it("ziel : les 4 sources lues et vides → vide ; une source absente → « nicht gelesen » ; une ligne → rien", () => {
    const an = (k) => NEU[k] === "an";
    const vier = { baustellen: [{ id: "b1", name: "T" }], schichten: [], unterkunft: [], tagesberichte: [], ln: [] };
    expect(keineEintraege1220(bauZiel(vier), [], { schalter: an })).toBe(KEINE_EINTRAEGE);
    const ohneLn = { ...vier }; delete ohneLn.ln;
    expect(keineEintraege1220(bauZiel(ohneLn), [], { schalter: an })).toBe(null);
    expect(keineEintraege1220(bauZiel({ ...vier, schichten: [SCH] }), [], { schalter: an })).toBe(null);
    expect(keineEintraege1220(bauZiel({ ...vier, ln: [{ baustelle: "b1", datum: "2026-12-16", status: "offen" }] }), [], { schalter: an })).toBe(null);
  });
});

describe("clé objektquellen AN sans la clé quellen : rien ne change", () => {
  it("→ null", () => {
    const an = (k) => k === INNEN_OBJEKTQUELLEN_1220_SCHALTER;
    expect(keineEintraege1220(mit(alleMa({ mitarbeiter: [] })), [], { schalter: an })).toBe(null);
  });
});
