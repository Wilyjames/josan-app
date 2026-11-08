// MA-C2 · Einreichen : la feuille et les formulaires de la palette, et leurs allers-retours.
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { renderToStaticMarkup } from "react-dom/server";
import { EINREICHEN } from "../../chat/einreichen.js";
import { c2Eintrag, antragWerte, C2_ANTRAG_TYPEN } from "../ma-c2-verdrahtung.js";
import MaC2EinreichenBlatt from "../MaC2EinreichenBlatt.jsx";
import MaC2Antrag from "../MaC2Antrag.jsx";

const ICI = dirname(fileURLToPath(import.meta.url));
const MODUL = join(ICI, "..");
const lies = (p) => readFileSync(p, "utf8");
const quellen = readdirSync(MODUL).filter((f) => /\.(jsx?|css)$/.test(f)).map((f) => [f, lies(join(MODUL, f))]);
const formulaire = (werte) => ({ querySelector: (sel) => (sel === "#wf-file" ? { files: [] } : (sel.slice(1) in werte ? { value: werte[sel.slice(1)] } : null)) });

describe("MA-C2 · Einreichen sur la palette", () => {
  it("① chaque tuile et chaque ligne de la feuille rend une entrée de prod", () => {
    for (const k of ["ln", "tank", "krank", "urlaub", "tausch", "problem", "material", "vorschuss", "gespraech", "sonst"]) expect(c2Eintrag(k, EINREICHEN), k).toBeTruthy();
    expect(c2Eintrag("krank", EINREICHEN).formular).toEqual({ modal: "krank" });
  });
  it("② TK-03 aller-retour : Tankbeleg ouvre l'onglet Tank (formulaire Beleg), plus le fil Kraftstoff", () => {
    const e = c2Eintrag("tank", EINREICHEN);
    expect(e.id).toBe("tankbeleg");
    expect(e.formular).toEqual({ tab: "tank" });
    expect(EINREICHEN.find((x) => x.id === "tankbeleg").formular).toBeUndefined(); // la table de prod reste intacte
  });
  it("③ les valeurs lues dans le formulaire sont celles qu'AntragModal envoyait", () => {
    expect(antragWerte("krank", formulaire({ "wf-von": "2026-11-09", "wf-bis": "2026-11-11", "wf-bem": "Arzt" }))).toMatchObject({ von: "2026-11-09", bis: "2026-11-11", detail: "Arzt" });
    expect(antragWerte("vorschuss", formulaire({ "wf-betrag": "1.200,50 €", "wf-grund": "Kaution" }))).toMatchObject({ betrag: "1200.50", detail: "Kaution" });
    expect(antragWerte("sonstige", formulaire({ "wf-anl": "Hose 52" })).detail).toBe("Hose 52");
    expect(antragWerte("gespraech", formulaire({ "wf-thema": "Einsatz" })).detail).toBe("Einsatz");
  });
  it("④ la feuille et les formulaires portent les classes de la palette (mx-), sans reste du prototype", () => {
    const blatt = renderToStaticMarkup(<MaC2EinreichenBlatt onWahl={() => {}} />);
    expect(blatt).toContain('class="mx-scrim on"');
    expect(blatt).toContain("mx-sheet on");
    for (const t of C2_ANTRAG_TYPEN) {
      const h = renderToStaticMarkup(<MaC2Antrag typ={t} onClose={() => {}} onSubmit={() => {}} />);
      expect(h, t).toContain('data-anker="antrag.' + t + '"');
      expect(h, t).toMatch(/<form[^>]*id="wform"/);
      expect(h, t).not.toMatch(/class="(?:[^"]* )?(c2|md)-/);
    }
    expect(renderToStaticMarkup(<MaC2Antrag typ="urlaub" onClose={() => {}} onSubmit={() => {}} />)).toBe(""); // Urlaub reste sur AntragModal
  });
  it("⑤ aucune couleur en dur, aucune lecture d'identité dans le module", () => {
    for (const [f, s] of quellen) {
      expect(s, f).not.toMatch(/(?<![\w&])#[0-9a-fA-F]{6}\b/);
      expect(s, f).not.toMatch(/auth\.uid|getUser\(|getSession\(/);
    }
  });
  it("⑥ App.jsx : la ligne de montage bascule sur place, AntragModal reste en repli, 22520 lignes", () => {
    const app = lies(join(ICI, "../../../legacy/App.jsx"));
    expect(app.split("\n").length - 1).toBe(22520); // wc -l
    expect(app).toMatch(/\{modal&&MQ_EINR\.antrag&&C2_ANTRAG_TYPEN\.includes\(modal\)&&<MaC2Antrag /);
    expect(app).toMatch(/\{modal&&!\(MQ_EINR\.antrag&&C2_ANTRAG_TYPEN\.includes\(modal\)\)&&<AntragModal /);
    expect(app).toMatch(/function AntragModal\(/);
  });
});
