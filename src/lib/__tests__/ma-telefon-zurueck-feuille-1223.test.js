// MA-TELEFON · 23.12.2026 — « Zurück » du téléphone ferme la feuille, et rien d'autre. Vu à 360 : « Urlaub » et « Panne melden » restaient ouvertes
// pendant que la page changeait derrière ; « Verlust melden » quittait Material avec la saisie.
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import { rueckTasteEinrichten } from "../../modules/maB3/rueckTaste.js";

const lies = (p) => fs.readFileSync(p, "utf8");
/** Un historique de téléphone : l'adresse et l'état de chaque entrée. */
function telefon(wege) {
  const e = wege.map((href) => ({ href, state: null })); let i = e.length - 1; const hoerer = new Set();
  const win = { get location() { return { href: e[i].href }; }, setTimeout, clearTimeout,
    addEventListener: (n, f) => n === "popstate" && hoerer.add(f), removeEventListener: (n, f) => hoerer.delete(f),
    history: { get state() { return e[i].state; }, pushState: (state) => { e.splice(i + 1); e.push({ href: e[i].href, state }); i += 1; },
      replaceState: (state) => { e[i].state = state; }, back: () => { i -= 1; [...hoerer].forEach((f) => f({})); } } };
  return { win, ort: () => e[i].href, tiefe: () => i };
}

describe("« Zurück » ferme la feuille", () => {
  it("la feuille se ferme, la page reste ; le « Zurück » suivant quitte la page", () => {
    const t = telefon(["/ma/heute", "/ma/material"]); let zu = 0; rueckTasteEinrichten(t.win, () => { zu += 1; });
    t.win.history.back(); expect([zu, t.ort()]).toEqual([1, "/ma/material"]);
    t.win.history.back(); expect([zu, t.ort()]).toEqual([1, "/ma/heute"]);
  });
  it("fermée par un bouton, aucune entrée ne reste derrière", async () => {
    const t = telefon(["/ma/heute", "/ma/material"]); const r = rueckTasteEinrichten(t.win, () => {}); expect(t.tiefe()).toBe(2);
    r.ab(); await new Promise((f) => setTimeout(f, 5)); expect([t.tiefe(), t.ort()]).toEqual([1, "/ma/material"]);
  });
  it("les trois feuilles qui l'oubliaient le portent", () => {
    const app = lies("src/legacy/App.jsx"), modal = app.slice(app.indexOf("function AntragModal("));
    expect(modal.slice(0, modal.indexOf('role="dialog"'))).toContain("&&onClose()}><RueckTaste zu={onClose}/>");
    expect(lies("src/modules/material/components/VerlustMaMelden.jsx")).toContain('onClick={onClose}><RueckTaste zu={onClose} />');
    expect(lies("src/components/FrageHost.jsx")).toContain("onAbbrechen={() => antworten(false)} zurueckSchliesst");   // « Zurück » n'est jamais un oui
    const box = lies("src/components/Bestaetigen.jsx"); expect(box).toContain("<RueckTaste zu={onAbbrechen} />");
    expect(box).toMatch(/amTelefon = zurueckSchliesst && !geheimnis && .*querySelector\("\.maapp"\)/);   // ni le bureau, ni un secret montré une seule fois
  });
});

describe("le Plan en sombre", () => {
  const css = lies("src/modules/maDesign2/stil.js");
  it("l'ombre des cartes n'est plus la couleur du texte, claire la nuit ; le jour ne change pas", () => {
    const z = css.split("\n").filter((l) => /mx-q-plan .*box-shadow:0 var\(--sp/.test(l)); expect(z).toHaveLength(2);
    for (const l of z) { expect(l.startsWith('html[data-theme="dark"] ')).toBe(true); expect(l).toContain("var(--mx-nacht)"); expect(l).not.toContain("--tinte"); }
  });
});
