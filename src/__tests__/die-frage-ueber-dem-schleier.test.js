// ============================================================
//  LA QUESTION SE POSE AU-DESSUS DU VOILE QUI LA POSE (30.09.2026).
//
//  LE FAIT, mesuré au navigateur (?dev=dispo, 1280 px) en jouant la
//  QM-Freigabe de la Kontrolle (Wortlaut 270 ④) : « Vorlage freigeben? »
//  s'ouvrait DERRIÈRE le voile de la phase C. La boîte de frage()
//  (Bestaetigen, montée par FrageHost) vit dans un .modal-bg, z 50 ; le voile
//  .phc-voile est à z 60 depuis le 29.09 (C5). Toute question posée depuis
//  un écran de la phase C restait donc invisible, et sans réponse possible :
//  « In der App senden », « Neue Version anlegen » et un changement d'état
//  de DokumentAnsicht, dans le même voile, comme la libération QM.
//
//  CE QUE CE BANC GARDE : la boîte porte `frage-bg`, et la feuille la pose
//  au-dessus de tout voile de CONTENU (la phase C, l'aperçu d'un fichier,
//  .k2-modal), sous le tiroir du téléphone et ses voiles. Son TÉMOIN : sans
//  la règle, la question retombe au niveau de .modal-bg, sous le voile.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { css } from "../styles.js";
import { resolveur } from "./_kaskade.js";

const HTML = { tag: "html", classes: [], attrs: {} };
const z = (Rx, ...classes) => Number(Rx.rechnen([HTML, { tag: "div", classes, attrs: {} }], { thema: "hell", breite: 1280 })
  .get("z-index").wert);
const R = resolveur(css);

describe("la question de la maison passe au-dessus des voiles de contenu", () => {
  it("la boîte de frage() porte `frage-bg`, en plus de son enveloppe .modal-bg[role=dialog]", () => {
    const src = fs.readFileSync(path.resolve(process.cwd(), "src/components/Bestaetigen.jsx"), "utf8");
    expect(src).toContain('<div className="modal-bg frage-bg" role="dialog" aria-modal="true"');
  });

  it("elle est au-dessus du voile de la phase C, de l'aperçu d'un fichier et de .k2-modal", () => {
    expect(z(R, "phc-voile")).toBe(60);
    expect(z(R, "modal-bg", "frage-bg")).toBeGreaterThan(z(R, "phc-voile"));
    expect(z(R, "modal-bg", "frage-bg")).toBeGreaterThan(z(R, "datei-vorschau-bg"));
    expect(z(R, "modal-bg", "frage-bg")).toBeGreaterThan(z(R, "k2-modal"));
  });

  it("…et sous le tiroir du téléphone et son voile, qui la couvriraient s'il s'ouvrait par-dessus", () => {
    expect(z(R, "modal-bg", "frage-bg")).toBeLessThan(z(R, "side-ov"));
  });

  it("TÉMOIN — sans la règle, la question retombe au niveau de .modal-bg, sous le voile", () => {
    const REGEL = ".modal-bg.frage-bg{z-index:1100}";
    expect(css.includes(REGEL)).toBe(true);
    const R0 = resolveur(css.split(REGEL).join(""));
    expect(z(R0, "modal-bg", "frage-bg")).toBe(50);
    expect(z(R0, "modal-bg", "frage-bg")).toBeLessThan(z(R0, "phc-voile"));
  });
});
