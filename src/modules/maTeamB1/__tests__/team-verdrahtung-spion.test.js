// 09.11.2026 · FIX-TEAM (A 00:20Z / 00:31Z, ordre de le propriétaire « Team remplace EXACTEMENT l'ancien service ») — banc ESPION :
//  pour CHAQUE formulaire de Team › Anträge & Belege, l'appel que fait Team = l'appel que faisait l'ancien écran (MaChat), sur la
//  MÊME fonction `einreichen` d'App.jsx (même ligne de dispatch : tab → onglet, modal → AntragModal/submit, bereich → MaAntraege).
//
//  | type (feuille) | entrée EINREICHEN | ancien écran (MaChatSchichten:162)        | Team (TeamMaB1.wahl → blattZiel)        | serveur (App.jsx)                                  |
//  | ln             | ln                | einreichen({ bereich:"ln" })              | einreichen({ bereich:"ln" })            | MaAntraege → SakraLnBereich (dans Team, 7b19ddc142) |
//  | tausch         | schicht_tausch    | einreichen({ bereich:"tausch" })          | einreichen({ bereich:"tausch" })        | MaAntraege → MaSonstigeAntraege                    |
//  | vorschuss      | vorschuss         | einreichen({ bereich:"vorschuss" })       | einreichen({ bereich:"vorschuss" })     | MaAntraege → MaSonstigeAntraege                    |
//  | krank          | krank             | einreichen({ modal:"krank" })             | einreichen({ modal:"krank" })           | AntragModal → submit (App.jsx:19706)               |
//  | urlaub         | urlaub            | einreichen({ modal:"urlaub" })            | einreichen({ modal:"urlaub" })          | AntragModal → submit                               |
//  | gespraech      | gespraech         | einreichen({ modal:"gespraech" })         | einreichen({ modal:"gespraech" })       | AntragModal → submit                               |
//  | sonst          | sonstiges         | einreichen({ modal:"sonstige" })          | einreichen({ modal:"sonstige" })        | AntragModal → submit                               |
//  | tank           | tankbeleg         | fil Kraftstoff (vorlage)                  | einreichen({ tab:"tank" })              | onglet Tank → KraftstoffBereich (TK-03, décidé)    |
//  | problem        | problem           | fil Disposition topic problem             | fil Disposition topic problem           | DispoFaden (sendDispo)                             |
//  | material       | material          | fil Materialwirtschaft « Material (Info) »| fil Materialwirtschaft                  | chat (décision A 00:26Z : reste une info)          |
//  MUTANTS : C2_ZU_PROD.krank → "urlaub" → ROUGE ; blattZiel qui avale le formular (→ abteilung) → ROUGE.
import { describe, it, expect, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { EINREICHEN } from "../../chat/einreichen.js";
import { C2_ZU_PROD, c2Eintrag } from "../../ma-einreichen/ma-c2-verdrahtung.js";
import { blattZiel } from "../antraegeBlatt.js";

/** L'ancien écran (MaChatSchichten.oeffneEinreichen) : einreichen(eintrag.formular) s'il y en a un, sinon le fil. */
const alt = (e, einreichen) => { if (e && e.formular) { einreichen(e.formular); return "formular"; } return "fil"; };
/** Team (TeamMaB1.wahl) : blattZiel → formular : einreichen(z.formular) ; dispo / abteilung : un fil. */
const team = (e, einreichen) => { const z = blattZiel(e); if (!z) return "rien"; if (z.art === "formular") { einreichen(z.formular); return "formular"; } return z.art === "dispo" ? "fil-dispo" : "fil"; };

export function vergleiche(zuProd = C2_ZU_PROD, ziel = blattZiel) {
  const out = {};
  for (const k of Object.keys(zuProd)) {
    const a = vi.fn(), t = vi.fn();
    const altE = EINREICHEN.find((x) => x.id === zuProd[k]);
    const teamE = { ...c2Eintrag(k, EINREICHEN), ...(zuProd === C2_ZU_PROD ? {} : { ...EINREICHEN.find((x) => x.id === zuProd[k]) }) };
    alt(altE, a);
    const z = ziel(teamE); if (z && z.art === "formular") t(z.formular);
    out[k] = { alt: a.mock.calls.map((c) => c[0]), team: t.mock.calls.map((c) => c[0]) };
  }
  return out;
}

describe("Team MA · même service que l'ancien écran (espion sur einreichen)", () => {
  const v = vergleiche();
  for (const k of ["ln", "tausch", "vorschuss", "krank", "urlaub", "gespraech", "sonst"]) {
    it(`${k} : Team appelle einreichen avec le MÊME formulaire que l'ancien écran`, () => {
      expect(v[k].alt).toHaveLength(1);
      expect(v[k].team).toEqual(v[k].alt);
    });
  }
  it("tank : l'onglet Tank (KraftstoffBereich, TK-03) ; problem et material : les mêmes fils", () => {
    expect(v.tank.team).toEqual([{ tab: "tank" }]);
    expect(team(c2Eintrag("problem", EINREICHEN), vi.fn())).toBe("fil-dispo");
    expect(team(c2Eintrag("material", EINREICHEN), vi.fn())).toBe("fil");
  });
  it("les deux écrans appellent la MÊME fonction einreichen d'App.jsx, même dispatch", () => {
    const app = fs.readFileSync(path.resolve(import.meta.dirname, "../../../legacy/App.jsx"), "utf8");
    const z = app.split("\n").find((l) => l.includes("<TeamMaB1 data={data}"));
    expect((z.match(/einreichen=\{\(z\)=>\{if\(!z\)return;if\(z\.tab\)return setTab\(z\.tab\);if\(nurLesen\)return;if\(z\.modal\)return setModal\(z\.modal\);/g) || []).length).toBe(2);   // MaChat ET TeamMaB1
    expect(fs.readFileSync(path.resolve(import.meta.dirname, "../TeamMaB1.jsx"), "utf8")).toMatch(/if \(z\.art === "formular"\) \{ if \(einreichen\) einreichen\(z\.formular\); return; \}/);
    expect(fs.readFileSync(path.resolve(import.meta.dirname, "../../chat/components/MaChatSchichten.jsx"), "utf8")).toMatch(/if \(einreichen && eintrag && eintrag\.formular\) \{ einreichen\(eintrag\.formular\); return; \}/);
  });
  it("MUTANT : krank branché sur urlaub → ROUGE", () => {
    const m = vergleiche({ ...C2_ZU_PROD, krank: "krank" }, (e) => (e.id === "krank" ? { art: "formular", formular: { modal: "urlaub" } } : blattZiel(e)));
    expect(m.krank.team).not.toEqual(m.krank.alt);
  });
  it("MUTANT : blattZiel qui avale le formulaire → ROUGE", () => {
    const m = vergleiche(C2_ZU_PROD, () => ({ art: "abteilung" }));
    expect(m.ln.team).not.toEqual(m.ln.alt);
  });
});
