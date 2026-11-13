// F22a (rev-audit) — App.jsx prenait le crochet `useNachfassRegarde` dans le fichier du composant
// NachfassMarke.jsx, ce qui y gardait un ré-export (erreur eslint react-refresh/only-export-components).
// Attendu : la coque le prend dans son propre fichier ; c'est le même crochet, mot pour mot.
import { describe, it, expect } from "vitest";
import { APP } from "./_app.js";
import * as haken from "../../modules/audit/nachfassRegarde.js";

describe("LOT C · F22a — le crochet de la relance vient de son fichier", () => {
  const importe = APP.filter((z) => /^import /.test(z) && z.includes("useNachfassRegarde"));
  it("une seule ligne d'import le nomme, depuis modules/audit/nachfassRegarde.js", () => {
    expect(importe).toHaveLength(1);
    expect(importe[0]).toContain('import { useNachfassRegarde } from "../modules/audit/nachfassRegarde.js";');
    expect(importe[0]).toContain('import NachfassMarke from "../modules/audit/components/NachfassMarke.jsx";');
    expect(importe[0]).not.toMatch(/\{[^}]*useNachfassRegarde[^}]*\}\s*from\s*"[^"]*NachfassMarke\.jsx"/);
  });
  it("le fichier exporte bien le crochet", () => { expect(typeof haken.useNachfassRegarde).toBe("function"); });
});
