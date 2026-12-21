// fix:planspiel_innen_quellen_1220 — vue : « Keine Einträge. » quand la source des objets est LUE et vide ; « nicht gelesen » quand
// elle n'est pas lue ou tombée. AUS = rendu identique à l'octet (référence calculée dans le même processus). DONNÉES INVENTÉES.
import { afterEach, describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../schalterKarte.js";
import { keineEintraege1220, INNEN_QUELLEN_1220_SCHALTER, OBJEKT_QUELLEN, OBJEKT_QUELLEN_ALLE } from "../fixPlanspielInnenQuellen1220.js";
import InnenAnsicht from "../../modules/planspiel1215/lesen/innen/ansicht/InnenAnsicht.jsx";

afterEach(() => schalterLeserSetzen(null));
const NULL = "fix:planspiel_null_1218";
const karte = (extra) => schalterLeserSetzen(() => ({ [NULL]: "an", ...extra }));
// Kraftstoff : leitstand LU et vide ; baustellen et signale non lus (ce qui faisait dire « Objekte: nicht gelesen. »)
const leer = (leitstand) => ({ domaene: "kraftstoff", objekte: [], ablaeufe: [], signale: [], gesten: [],
  stand: { quellen: { leitstand, fahrzeuge: "gelesen", baustellen: "nicht gelesen", signale: "nicht gelesen" } },
  nichtGelesen: [...(leitstand === "gelesen" ? [] : [{ id: "leitstand", text: "Leitstand: nicht gelesen." }]), { id: "baustellen", text: "Baustellen: nicht gelesen." }, { id: "signale", text: "Signale: nicht gelesen." }] });
const html = (I) => renderToStaticMarkup(<InnenAnsicht titel="Kraftstoff" innen={I} />);

describe("fix:planspiel_innen_quellen_1220 · Keine Einträge", () => {
  it("AUS : rendu identique à l'octet pour toute valeur ≠ « an » (référence même processus)", () => {
    for (const ls of ["gelesen", "nicht gelesen"]) {
      karte({}); const ref = html(leer(ls));
      for (const v of [undefined, "aus", "ein", "AN", true]) { karte({ [INNEN_QUELLEN_1220_SCHALTER]: v }); expect(html(leer(ls))).toBe(ref); }
      schalterLeserSetzen(() => { throw new Error("x"); }); expect(typeof html(leer(ls))).toBe("string");
    }
    karte({}); expect(html(leer("gelesen"))).toContain("Objekte: nicht gelesen.");   // le défaut corrigé, tel qu'il est en prod
  });
  it("AN : source des objets lue et vide → « Keine Einträge. » ; non lue → « Objekte: nicht gelesen. »", () => {
    karte({ [INNEN_QUELLEN_1220_SCHALTER]: "an" });
    const a = html(leer("gelesen"));
    expect(a).toContain("Keine Einträge.");
    expect(a).not.toContain("Objekte: nicht gelesen.");
    const b = html(leer("nicht gelesen"));
    expect(b).toContain("Objekte: nicht gelesen.");
    expect(b).not.toContain("Keine Einträge.");
  });
  it("la règle : objets présents, domaine hors table ou sans stand → null", () => {
    const an = (k) => k === INNEN_QUELLEN_1220_SCHALTER;
    expect(keineEintraege1220(leer("gelesen"), [], { schalter: an })).toBe("Keine Einträge.");
    expect(keineEintraege1220(leer("gelesen"), [{ id: "x" }], { schalter: an })).toBe(null);
    expect(keineEintraege1220({ ...leer("gelesen"), domaene: "baustelle" }, [], { schalter: an })).toBe(null);
    expect(keineEintraege1220({ domaene: "kraftstoff" }, [], { schalter: an })).toBe(null);
    expect(keineEintraege1220(leer("gelesen"), [], { schalter: () => false })).toBe(null);
    expect(Object.keys(OBJEKT_QUELLEN).sort()).toEqual(["fahrgemeinschaft", "fuhrpark", "kraftstoff", "unterkunft"]);
    // P-INNEN-OBJEKTQUELLEN : la table de la clé AUS ne bouge pas ; la table de la clé objektquellen AN a 6 domaines (banc fix-planspiel-innen-objektquellen-1220)
    expect(Object.keys(OBJEKT_QUELLEN_ALLE).sort()).toEqual(["baustelle", "fahrgemeinschaft", "fuhrpark", "kraftstoff", "mitarbeiter", "unterkunft"]);
  });
  it("AN : les 3 cas où « nicht gelesen » reste — pas lu, lecture tombée, BESOIN", () => {
    karte({ [INNEN_QUELLEN_1220_SCHALTER]: "an" });
    // 1. pas lu : la source des objets est absente de stand.quellen (l'hôte ne l'a pas passée)
    const paslu = leer("gelesen"); delete paslu.stand.quellen.leitstand; paslu.nichtGelesen.unshift({ id: "leitstand", text: "Leitstand: nicht gelesen." });
    // 2. lecture tombée : l'hôte ne pose pas la source (innenQuellen1220 → null) → le lecteur la marque « nicht gelesen »
    const tombee = leer("nicht gelesen");
    // 3. BESOIN : un domaine dont les objets viennent d'une source sans lecture (Baustelle : material, ln …) → hors table, inchangé
    const besoin = { ...leer("gelesen"), domaene: "baustelle", stand: { quellen: { material: "nicht gelesen", fahrzeuge: "gelesen" } }, nichtGelesen: [{ id: "material", text: "Material: nicht gelesen." }] };
    for (const I of [paslu, tombee, besoin]) {
      const t = html(I);
      expect(t).toContain("Objekte: nicht gelesen.");
      expect(t).not.toContain("Keine Einträge.");
    }
  });
});
