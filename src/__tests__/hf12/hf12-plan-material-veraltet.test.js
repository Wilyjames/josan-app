// ============================================================
//  17.11.2026 · HF12 — « PLAN SENDEN » ET LE MATÉRIEL (décision M6 : un changement de matériel doit repartir).
//  Constat : la copie par personne (lib/planKopie.js) ne porte « jamais le matériel » ; l'Einsatzleitung ajoute
//  une machine après l'envoi, personne n'est « veraltet », « Plan senden » ne sert personne.
//  Sous `plan:material_veraltet` = "an" (clé NEUVE, AUS) : le matériel du JOUR entre dans ce que l'homme a reçu.
//   · une copie posée AVANT l'allumage (sans la marque `mv`) reste valide : l'allumage ne périme personne ;
//   · éteinte : rien ne change, et une copie posée sous AN se compare sans le matériel.
//  Noms inventés.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { personInhalt, inhaltGleich, kopieStempeln, kopieVon, MATERIAL_VERALTET_SCHALTER } from "../../lib/planKopie.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { unpackWeek } from "../../lib/woche.js";
import { namensSchluessel } from "../../lib/format.js";

const ANNA = "Anna Beispiel", BERT = "Bert Muster", K = namensSchluessel(ANNA);
const zeile = (name) => Array.from({ length: 7 }, (_, d) => (d < 4 ? ["SAS", name, "", ""] : ["", "", "", ""]));
const woche = (m = []) => unpackWeek({ tag: "16.11-22.11.26", monday: "2026-11-15T23:00:00.000Z", blocks: [{
  a: "Musterweg 1", rn: "", t: Array(7).fill("Baustelle Muster"),
  d: Array.from({ length: 7 }, (_, d) => [d < 4 ? "07:00-15:00" : "", "Kunde X", "", "", "", "", "", "", "Tor 1", "", "", "", "", `sk-${d}`]),
  p: [zeile(ANNA), zeile(BERT)], m }] });
const an = () => schalterLeserSetzen(() => ({ [MATERIAL_VERALTET_SCHALTER]: "an" }));
afterEach(() => schalterLeserSetzen(null));
const AM = "2026-11-16T20:00:00.000Z";
const MAT_A = [[1, "Rüttelplatte", "1"]], MAT_B = [[1, "Rüttelplatte", "1"], [1, "Signalhorn", "2"]];
const veraltet = (gesendet, jetzt, d = 1) => !inhaltGleich(kopieVon(gesendet.blocks[0].days[d], K).i, personInhalt(jetzt.blocks[0], d, K));

describe("HF12 · la forme du monde de test", () => {
  it("le matériel du jour 1 est bien lu dans la semaine", () => {
    const w = woche(MAT_B);
    expect(JSON.stringify(w.blocks[0])).toContain("Signalhorn");
  });
});

describe("HF12 · clé éteinte : comme avant", () => {
  it("le matériel n'entre pas dans ce que l'homme a reçu", () => {
    const i = personInhalt(woche(MAT_A).blocks[0], 1, K);
    expect(i).not.toHaveProperty("m"); expect(i).not.toHaveProperty("mv");
  });
  it("une machine ajoutée après l'envoi ne périme personne", () => {
    const gesendet = kopieStempeln(woche(MAT_A), [ANNA], AM);
    expect(veraltet(gesendet, woche(MAT_B))).toBe(false);
  });
});

describe("HF12 · clé allumée : le matériel du jour repart avec « Plan senden »", () => {
  it("une machine ajoutée après l'envoi périme l'homme, ce jour-là seulement", () => {
    an();
    const gesendet = kopieStempeln(woche(MAT_A), [ANNA], AM);
    expect(veraltet(gesendet, woche(MAT_A))).toBe(false);
    expect(veraltet(gesendet, woche(MAT_B))).toBe(true);
    expect(veraltet(gesendet, woche(MAT_B), 2)).toBe(false);   // le jour 2 n'a pas de matériel : rien à renvoyer
  });
  it("une machine retirée, ou sa quantité changée, périme aussi", () => {
    an();
    const gesendet = kopieStempeln(woche(MAT_B), [ANNA], AM);
    expect(veraltet(gesendet, woche(MAT_A))).toBe(true);
    expect(veraltet(gesendet, woche([[1, "Rüttelplatte", "1"], [1, "Signalhorn", "3"]]))).toBe(true);
    expect(veraltet(gesendet, woche([]))).toBe(true);
  });
  it("l'ordre des lignes de matériel ne compte pas", () => {
    an();
    const gesendet = kopieStempeln(woche(MAT_B), [ANNA], AM);
    expect(veraltet(gesendet, woche([MAT_B[1], MAT_B[0]]))).toBe(false);
  });
  it("après un nouvel envoi, plus rien n'est périmé", () => {
    an();
    const neu = kopieStempeln(woche(MAT_B), [ANNA], AM);
    expect(veraltet(neu, woche(MAT_B))).toBe(false);
  });
  it("une copie posée AVANT l'allumage reste valide : l'allumage ne périme personne", () => {
    const gesendet = kopieStempeln(woche(MAT_A), [ANNA], AM);   // éteinte
    an();
    expect(veraltet(gesendet, woche(MAT_A))).toBe(false);
    expect(veraltet(gesendet, woche(MAT_B))).toBe(false);       // elle ne portait pas le matériel : rien à comparer
  });
  it("retour arrière : une copie posée sous AN se compare sans le matériel", () => {
    an(); const gesendet = kopieStempeln(woche(MAT_A), [ANNA], AM); schalterLeserSetzen(null);
    expect(veraltet(gesendet, woche(MAT_B))).toBe(false);
  });
  it("le reste du juge ne bouge pas : la ligne d'un collègue ne périme toujours pas", () => {
    an();
    const gesendet = kopieStempeln(woche(MAT_A), [ANNA], AM);
    const ohneBert = woche(MAT_A); ohneBert.blocks[0].pers = ohneBert.blocks[0].pers.filter((z) => !JSON.stringify(z).includes(BERT)); expect(ohneBert.blocks[0].pers).toHaveLength(1);
    expect(veraltet(gesendet, ohneBert)).toBe(false);
  });
});

describe("HF12 · la clé et sa fiche", () => {
  it("plan:material_veraltet, valeur « an », fiche présente ; planKopie.js garde ses 171 lignes", () => {
    expect(MATERIAL_VERALTET_SCHALTER).toBe("plan:material_veraltet");
    expect(readFileSync(new URL("../../../docs/schalter/plan-material-veraltet.md", import.meta.url), "utf8")).toContain("plan:material_veraltet");
    expect(readFileSync(new URL("../../lib/planKopie.js", import.meta.url), "utf8").split("\n").length - 1).toBe(171);
  });
});
