// ============================================================
//  rev-zeitbefund 1111 · ② — UN REFUS DU DÉCOMPTE GARDE LA SAISIE.
//
//  BUGS-947 S206-1 (16.10) voulait : « la saisie n'est vidée qu'après
//  l'écriture ». Le formulaire attendait `onAbrechnen` dans un try/catch —
//  mais le geste passe par la course de l'écran (`mitLauf`), qui DIT le refus
//  et rend `null` sans jamais relancer. Le `catch` ne voyait donc rien : mois
//  clos, profil sans droit, motif 8 h manquant → toast rouge ET formulaire vidé
//  (minutes, catégorie, texte, motif à retaper).
//  Après : la course rend `null` sur refus, le geste rend `true` quand il a
//  écrit, et le formulaire ne se vide que sur ce `true`.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { zeitbefundRepository } from "../../modules/zeitbefund/repository.js";
import { imLauf } from "../../modules/zeitbefund/zeiterfassung.js";
import { ABRECHNUNG_FALSCHE_ROLLE } from "../../modules/zeitbefund/abrechnung.js";
import { monde } from "../lauf4/_didem-banc.js";

const ARG = { sid: "s-rev2", tag: "2026-09-15", person: { name: "Erika Erfunden", maId: "ma-r2" },
  ort: { weekTag: "KW38-R2", bi: 0, d: 1, pi: 0 }, minuten: 480, kategorie: "fehler_im_plan",
  text: "Plan sagte 6 h, gearbeitet 8 h", akteur: "Theo Test" };

/** Le formulaire tel que `AbrechnungZelle#speichern` le mène : il ne se vide
 *  que sur `true` — et l'ancienne règle (« pas d'exception = écrit »), pour
 *  montrer ce qu'elle faisait du même refus. */
async function formular(geste, regel) {
  const felder = { minuten: "480", kategorie: "fehler_im_plan", text: ARG.text };
  try {
    const r = await geste();
    if (regel === "neu" && r !== true) return felder;
  } catch { return felder; }
  return { minuten: "", kategorie: "", text: "" };
}

describe("rev-zeitbefund ② — le décompte refusé ne vide pas le formulaire", () => {
  beforeEach(() => monde());

  it("la course DIT le refus de la porte et rend null — elle ne relance jamais", async () => {
    const gesagt = [], lauf = [];
    const r = await imLauf(() => zeitbefundRepository.abrechnungSetzen({ ...ARG, rolle: "teamleiter" }),
      { setLaeuft: (x) => lauf.push(x), sage: (m, art) => gesagt.push([m, art]) });
    expect(r).toBeNull();
    expect(gesagt).toEqual([[ABRECHNUNG_FALSCHE_ROLLE, "err"]]);
    expect(lauf).toEqual([true, false]);
  });

  it("l'ancienne règle vidait la saisie sur ce refus ; la nouvelle la garde", async () => {
    const geste = () => imLauf(async () => {
      await zeitbefundRepository.abrechnungSetzen({ ...ARG, rolle: "teamleiter" });
      return true;
    });
    expect((await formular(geste, "alt")).text, "le défaut : refus → formulaire vide").toBe("");
    expect(await formular(geste, "neu")).toEqual({ minuten: "480", kategorie: "fehler_im_plan", text: ARG.text });
  });

  it("un décompte ÉCRIT rend true et le formulaire se vide", async () => {
    const geste = () => imLauf(async () => {
      await zeitbefundRepository.abrechnungSetzen({ ...ARG, rolle: "lohn", clientRequestId: "rev2-ok" });
      return true;
    });
    expect(await formular(geste, "neu")).toEqual({ minuten: "", kategorie: "", text: "" });
  });

  it("l'écran suit cette règle : les deux gestes rendent true, le formulaire l'exige", () => {
    const src = readFileSync(new URL("../../modules/zeitbefund/components/Zeiterfassung.jsx", import.meta.url), "utf8");
    expect(src).toContain("const mitLauf = (fn) => imLauf(");
    const nach = src.slice(src.indexOf("const nachtragen = (z,"), src.indexOf("const abrechnen = (z,"));
    const abr = src.slice(src.indexOf("const abrechnen = (z,"), src.indexOf("const abrechnungZurueck = (z)"));
    expect(nach).toMatch(/sage\(tt\("Nachtrag eingetragen[^)]*\)\); return true;/);
    expect(abr).toMatch(/sage\(tt\("Abrechnung eingetragen\."\)\); return true;/);
    const speichern = src.slice(src.indexOf("const speichern = async () => {"), src.indexOf('setOffen(""); setMinuten("")'));
    expect(speichern).toContain("if ((await nachtrag.onNachtrag(z, { minuten, kategorie, text, grund: nachtragGrund, beleg, mindestGrund })) !== true) return;");
    expect(speichern).toContain("if ((await onAbrechnen(z, { minuten, kategorie, text, beleg, mindestGrund })) !== true) return;");
  });
});
