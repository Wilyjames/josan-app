// ============================================================
//  LAUF 4 · L'OUTIL DU JUGE D'HARMONIE SE JUGE LUI-MÊME (06.11.2026).
//
//  Trois défauts relevés en revue adverse sur `_harmonie.js` et
//  `_palette-v32.js`, chacun tenu ici par un banc ROUGE sur ca85b48a4 :
//
//   1. `feuilleVon` ne recopiait que `styles.js` et ne réécrivait que
//      l'import des jetons : dès que la feuille importe `./styles/tablet.js`,
//      `./styles/qualitaet.js`… l'import échouait, et le juge rendait
//      NON_JUGEABLE pour TOUS les groupes à l'ancre 6234d4d5d. Les jetons,
//      eux, venaient de l'arbre de travail — la feuille « d'avant » portait
//      la palette d'aujourd'hui. Un échec n'était pas mis en cache, et chaque
//      appel laissait un dossier temporaire.
//   2. `gleichNachPalette` ne portait dans la palette que le côté d'avant :
//      une valeur INCHANGÉE de l'ancienne palette comptait pour « changée ».
//   3. La règle de palette faisait de `span.ef-schicht` (#8F7434 → #8A6A1F,
//      4,45:1 → 5,05:1 sur blanc, seuil 4,5) un TOUJOURS_PRESENT, alors que
//      le défaut n'existe plus : un contraste se juge au RAPPORT.
// ============================================================
import { describe, it, expect } from "vitest";
import { execFileSync } from "node:child_process";
import { readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import * as H from "./_harmonie.js";
import { gleichNachPalette } from "./_palette-v32.js";

const ANCRE_RECENTE = "6234d4d5d";   // styles.js importe tablet, qualitaet, signatur-quer…
const ANCRE_EF = "2a137d028";        // avant la palette v32 : .ef-schicht en #8F7434
const FIGE = "ca85b48a4";            // l'après figé, pour que le banc ne bouge pas avec l'arbre
const JUGE = join(H.RACINE, "scripts/v10/lauf4/harmonie/juge-de-vague.mjs");

const EF_SCHICHT = [
  H.el("dl", ["ef-gitter"]), H.el("div", ["ef-paar"]), H.el("dd"),
  H.el("span", ["ef-w"]), H.el("span", ["ef-schicht"]),
];
const dossiersHarmonie = () => new Set(readdirSync(tmpdir()).filter((n) => n.startsWith("harmonie-")));

/** Le juge, lancé comme la coordination le lance, sur quelques groupes. */
function juger(ancre, groupes) {
  const out = execFileSync(process.execPath, [JUGE, "--ancre", ancre, "--groupes", groupes], {
    cwd: H.RACINE, encoding: "utf8", maxBuffer: 16 * 1024 * 1024, stdio: ["ignore", "pipe", "pipe"],
  });
  const m = out.match(/BILAN DE LA VAGUE : (\{.*\})/);
  return { out, bilan: m ? JSON.parse(m[1]) : null };
}

describe("1 · la feuille d'avant est celle de l'ANCRE, modules et jetons compris", () => {
  it(`à ${ANCRE_RECENTE}, la feuille s'évalue (tablet, qualitaet, refonte… lus à l'ancre)`, async () => {
    const css = await H.feuilleVon(ANCRE_RECENTE);
    expect(typeof css).toBe("string");
    expect(css.length).toBeGreaterThan(100000);
    expect(css).not.toContain("${");
  }, 60000);

  it(`à ${ANCRE_RECENTE}, les jetons sont ceux de l'ancre, pas ceux d'aujourd'hui`, async () => {
    const [l] = await H.avantApres({
      pile: H.pile("hell", ...EF_SCHICHT), props: ["color"],
      ctx: { thema: "hell", breite: 375 }, ref: ANCRE_RECENTE, refNachher: FIGE,
    });
    // #8F7434 est l'ancien `C.primDeep` ; l'arbre d'aujourd'hui porte #8A6A1F.
    expect(String(l.vorher.wert).toUpperCase()).toBe("#8F7434");
    expect(String(l.nachher.wert).toUpperCase()).toBe("#8A6A1F");
  }, 60000);

  it("une ancre n'est construite qu'une fois, et ne laisse aucun dossier temporaire", async () => {
    const avant = dossiersHarmonie();
    const a = await H.feuilleVon(`${ANCRE_RECENTE}^`);
    const b = await H.feuilleVon(`${ANCRE_RECENTE}^`);
    expect(a).toBe(b);
    const restes = [...dossiersHarmonie()].filter((n) => !avant.has(n));
    expect(restes, "des dossiers harmonie-* sont restés dans le tmp").toEqual([]);
  }, 60000);

  it(`le juge à ${ANCRE_RECENTE} ne rend plus NON_JUGEABLE pour tout`, () => {
    const { bilan, out } = juger(ANCRE_RECENTE, "span.ef-schicht,div.sec-sub");
    expect(bilan, out.slice(-800)).not.toBe(null);
    const total = Object.values(bilan).reduce((s, n) => s + n, 0);
    expect(total).toBeGreaterThan(0);
    expect(bilan.NON_JUGEABLE || 0, out.slice(-800)).toBe(0);
  }, 120000);
});

describe("2 · l'égalité modulo palette est symétrique", () => {
  it("une valeur INCHANGÉE de l'ancienne palette n'a pas « changé »", () => {
    expect(gleichNachPalette("#0C1826", "#0C1826")).toBe(true);
    expect(gleichNachPalette("#b0893c", "#B0893C")).toBe(true);
  });
  it("le remplacement validé reste une égalité, une autre couleur reste un changement", () => {
    expect(gleichNachPalette("#0C1826", "#1B2537")).toBe(true);
    expect(gleichNachPalette("#1B2537", "#0C1826")).toBe(true);
    expect(gleichNachPalette("#0C1826", "#000000")).toBe(false);
    expect(gleichNachPalette("#8F7434", "#6F5926")).toBe(false);
  });
});

describe("3 · un contraste se juge au rapport, pas à la palette", () => {
  it("span.ef-schicht #8F7434 → #8A6A1F sur blanc : le défaut (4,45:1 < 4,5) est guéri → CORRIGE", async () => {
    const [l] = await H.avantApres({
      pile: H.pile("hell", ...EF_SCHICHT), props: ["color"],
      ctx: { thema: "hell", breite: 375 }, ref: ANCRE_EF, refNachher: FIGE,
      kontrast: { fond: "#FFFFFF", seuil: 4.5, couleurMesuree: "rgb(143, 116, 52)" },
    });
    expect(String(l.vorher.wert).toUpperCase()).toBe("#8F7434");
    expect(String(l.nachher.wert).toUpperCase()).toBe("#8A6A1F");
    expect(l.kontrast).toBeTruthy();
    expect(l.kontrast.reproduit).toBe(true);
    expect(l.kontrast.vorher).toBeLessThan(4.5);
    expect(l.kontrast.nachher).toBeGreaterThanOrEqual(5);
    expect(l.kontrast.behoben).toBe(true);
    const verdict = H.verdictDuGroupe([{
      thema: "hell", avant: l.vorher.wert, apres: l.nachher.wert,
      // La palette dirait « inchangé » : c'est justement ce qui ne doit plus décider.
      change: !gleichNachPalette(l.vorher.wert, l.nachher.wert),
      recouvrement: l.recouvrung, kontrast: l.kontrast,
    }]);
    expect(verdict).toBe("CORRIGE");
  }, 60000);

  it("un contraste resté sous le seuil reste TOUJOURS_PRESENT, même si la valeur a bougé", () => {
    const k = H.kontrastLigne("#9AA0A8", "#A9A399", { fond: "#FFFFFF", seuil: 4.5, couleurMesuree: "#9AA0A8" });
    expect(k.reproduit).toBe(true);
    expect(k.behoben).toBe(false);
    expect(H.verdictDuGroupe([{ thema: "hell", avant: "#9AA0A8", apres: "#A9A399", change: true, recouvrement: null, kontrast: k }]))
      .toBe("TOUJOURS_PRESENT");
  });

  it("le fond se déduit de la mesure du J0 : #B0893C à 3,24:1 en clair, c'est un fond blanc", () => {
    const f = H.fondDepuisMesure({ couleur: "rgb(176, 137, 60)", ratio: 3.24, fond: "rgba(0, 0, 0, 0)", thema: "hell" });
    expect(f).toBeTruthy();
    expect(Math.min(f.r, f.g, f.b)).toBeGreaterThan(250);
  });

  it(`le juge à ${ANCRE_EF} rend CORRIGE pour span.ef-schicht`, () => {
    const { bilan, out } = juger(ANCRE_EF, "span.ef-schicht");
    expect(bilan, out.slice(-800)).toEqual({ CORRIGE: 1 });
  }, 120000);
});
