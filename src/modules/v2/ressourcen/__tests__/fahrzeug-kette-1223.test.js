// Un véhicule sert un engagement PAR INSTANT, pas un seul de toute la semaine (23.12.2026).
// Dès qu'une Schicht de nuit relie les jours, la semaine n'était qu'un seul groupe : 33 Schichten sur 51 « sans véhicule » avec 5 au plus à la fois.
// Clé fix:v2_fahrzeug_kette_1223. Données inventées.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { fahrzeugePruefen } from "../fahrzeug.js";
import { V2_FAHRZEUG_KETTE_1223 } from "../kette1223.js";
import { V2_FAHRZEUG_PLAETZE_1222 } from "../plaetze1222.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";

const karte = (k) => schalterLeserSetzen(() => k), AN = { [V2_FAHRZEUG_KETTE_1223]: "an" }, PLUS = { ...AN, [V2_FAHRZEUG_PLAETZE_1222]: "an" };
beforeEach(() => karte(AN)); afterEach(() => schalterLeserSetzen(null));

const H = 60, T = 24 * H;
const fz = (id, e = {}) => ({ id, typ: "fahrzeug", verfuegbar: [{ von: 0, bis: 30 * T }], eigenschaften: { status: "verfuegbar", sitze: 4, ...e } });
const b = (id, von, bis, x = {}) => ({ engagementId: id, baustelle: x.baustelle || "A", segment: { von, bis }, personen: 1, fahrer: [{ personId: `p-${id}`, fuehrerschein: "gueltig" }], personIds: [`p-${id}`], geschuetzt: false, ...x });
const ohne = (r) => r.verdikte.filter((v) => v.zustand === "nicht_moeglich").map((v) => v.engagementId);
const doppelt = (bedarfe, r) => { const z = new Map(bedarfe.map((x) => [x.engagementId, x.segment])), l = r.zuteilungen; let n = 0; for (let i = 0; i < l.length; i += 1) for (let j = i + 1; j < l.length; j += 1) if (l[i].ressourceId === l[j].ressourceId && z.get(l[i].engagementId).von < z.get(l[j].engagementId).bis && z.get(l[j].engagementId).von < z.get(l[i].engagementId).bis) n += 1; return n; };

describe("une semaine tenue jour et nuit", () => {
  const woche = Array.from({ length: 7 }, (_, d) => [b(`f${d}`, d * T + 6 * H, d * T + 14.5 * H), b(`s${d}`, d * T + 14 * H, d * T + 22.5 * H), b(`n${d}`, d * T + 22 * H, d * T + 30.25 * H)]).flat();
  it("trois véhicules suffisent à 21 Schichten qui se suivent : personne ne reste sans véhicule", () => {
    const r = fahrzeugePruefen({ bedarfe: woche, fahrzeuge: [fz("v1"), fz("v2"), fz("v3")] });
    expect(ohne(r)).toEqual([]); expect(r.zuteilungen).toHaveLength(21); expect(doppelt(woche, r)).toBe(0);
  });
  it("jamais un véhicule pour deux Schichten du même instant : avec un seul véhicule, ce qui se chevauche reste ouvert", () => {
    const r = fahrzeugePruefen({ bedarfe: woche, fahrzeuge: [fz("v1")] });
    expect(doppelt(woche, r)).toBe(0); expect(ohne(r).length).toBeGreaterThan(0); expect(r.zuteilungen.length).toBeGreaterThanOrEqual(7);
  });
  it("un véhicule déjà tenu par un autre engagement reste interdit à cette heure, et sert le lendemain", () => {
    const bedarfe = [b("mo", 6 * H, 14 * H), b("moNacht", 13 * H, 30 * H), b("di", 29 * H, 38 * H)];
    const r = fahrzeugePruefen({ bedarfe, fahrzeuge: [fz("v1"), fz("v2")], belegt: [{ ressourceId: "v1", engagementId: "fremd", segment: { von: 0, bis: 12 * H } }] });
    expect(ohne(r)).toEqual([]); expect(r.zuteilungen.find((z) => z.engagementId === "mo").ressourceId).toBe("v2"); expect(doppelt(bedarfe, r)).toBe(0);
  });
  it("celui qui tient le véhicule en change si un autre lui convient", () => {
    // le grand véhicule ne convient qu'à « gross » ; « klein » l'a pris d'abord
    const bedarfe = [b("a", 0, 10 * H), b("klein", 9 * H, 20 * H), b("gross", 19 * H, 30 * H, { personen: 7, personIds: [] }), b("klein2", 20.5 * H, 28 * H)];
    const r = fahrzeugePruefen({ bedarfe, fahrzeuge: [fz("bus", { sitze: 8 }), fz("pkw")] });
    expect(r.zuteilungen.find((z) => z.engagementId === "gross").ressourceId).toBe("bus"); expect(ohne(r)).toEqual([]); expect(doppelt(bedarfe, r)).toBe(0);
  });
  it("un besoin protégé passe devant un besoin qui ne l'est pas", () => {
    const bedarfe = [b("x", 0, 8 * H), b("y", 7 * H, 20 * H), b("z", 7.5 * H, 19 * H, { geschuetzt: true })];
    const r = fahrzeugePruefen({ bedarfe, fahrzeuge: [fz("v1"), fz("v2", { zulaessigFuer: ["B"] })] });
    expect(r.zuteilungen.some((z) => z.engagementId === "z")).toBe(true); expect(doppelt(bedarfe, r)).toBe(0);
  });
  it("sans chaîne, rien ne change : trois Schichten du même moment, deux véhicules, une reste ouverte", () => {
    const bedarfe = [b("1", 0, 8 * H), b("2", 0, 8 * H), b("3", 0, 8 * H)];
    const r = fahrzeugePruefen({ bedarfe, fahrzeuge: [fz("v1"), fz("v2")] });
    expect(ohne(r)).toEqual(["3"]); expect(r.verdikte[2].gruende[0].code).toBe("FZ_ALLE_VERGEBEN");
  });
});

describe("la clé, et avec fix:v2_fahrzeug_plaetze_1222", () => {
  const nachts = Array.from({ length: 7 }, (_, d) => [b(`f${d}`, d * T + 6 * H, d * T + 14.5 * H), b(`s${d}`, d * T + 14 * H, d * T + 22.5 * H), b(`n${d}`, d * T + 22 * H, d * T + 30.25 * H)]).flat();
  const flotte = [fz("v1"), fz("v2"), fz("v3")];
  it("éteinte, absente ou illisible : le calcul d'avant (chaque véhicule une seule fois par groupe)", () => {
    for (const k of [{}, { [V2_FAHRZEUG_KETTE_1223]: "aus" }, { [V2_FAHRZEUG_KETTE_1223]: "ein" }, null]) { karte(k); const r = fahrzeugePruefen({ bedarfe: nachts, fahrzeuge: flotte }); expect(r.zuteilungen).toHaveLength(3); expect(ohne(r)).toHaveLength(18); }
  });
  it("allumée, une semaine sans nuit donne le résultat d'avant, à l'octet", () => {
    const tags = nachts.filter((x) => !x.engagementId.startsWith("n")), an = JSON.stringify(fahrzeugePruefen({ bedarfe: tags, fahrzeuge: flotte }));
    karte({}); expect(JSON.stringify(fahrzeugePruefen({ bedarfe: tags, fahrzeuge: flotte }))).toBe(an);
  });
  it("les deux clés : personne ne reste sans véhicule, et une équipe de six dans la même semaine prend deux véhicules libres à son heure", () => {
    karte(PLUS); const six = Array.from({ length: 6 }, (_, i) => `g${i}`);
    const gross = b("gross", 3 * T + 7 * H, 3 * T + 13 * H, { personen: 6, personIds: six, fahrer: six.map((personId) => ({ personId, fuehrerschein: "gueltig" })) }), bedarfe = [...nachts, gross];
    const r = fahrzeugePruefen({ bedarfe, fahrzeuge: flotte });
    expect(ohne(r)).toEqual([]); expect(r.zuteilungen.filter((z) => z.engagementId === "gross")).toHaveLength(2); expect(r.zuteilungen).toHaveLength(23); expect(doppelt(bedarfe, r)).toBe(0);
    karte({ [V2_FAHRZEUG_PLAETZE_1222]: "an" }); const vor = fahrzeugePruefen({ bedarfe, fahrzeuge: flotte }); expect(doppelt(bedarfe, vor)).toBe(0);
  });
  it("420 Schichten jour et nuit : la réponse vient (47 s avant le rangement par véhicule), jamais un double", () => {
    const viele = Array.from({ length: 420 }, (_, i) => b(`e${i}`, Math.floor(i / 60) * T + (i % 3) * 8 * H, Math.floor(i / 60) * T + (i % 3) * 8 * H + 8.5 * H, { baustelle: `B${i % 20}` })), autos = Array.from({ length: 21 }, (_, i) => fz(`v${i}`));
    const t = performance.now(), r = fahrzeugePruefen({ bedarfe: viele, fahrzeuge: autos }), ms = performance.now() - t;
    expect(doppelt(viele, r)).toBe(0); expect(ms).toBeLessThan(5000);
  });
});
