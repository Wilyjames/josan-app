// A.u-app2 · P074 (part App.jsx, chef A.chef-uniques ; parcours 074 « à trancher ») — Material › Woche › « Tages-Nachricht »
// (MatTeamMsg) : un profil sans droit d'écrire le Material (le QM « n'écrit nulle part ») envoie une consigne de matériel
// aux MA du jour. Retirer ce geste RÉDUIT ce qu'un profil fait → interrupteur AUS (PROTOCOLE §5) :
//   app_config.read_from["material_tagesnachricht_schreibrecht"] = "ein" → la Tages-Nachricht seulement avec kannMaterial ;
//   absent / autre valeur (AUS, défaut) → l'écran d'aujourd'hui. Fiche docs/schalter/material-tagesnachricht-schreibrecht.md.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
const zeile = APP.split("\n").find((l) => l.includes("<MatTeamMsg week={week}")) || "";
const cond = (zeile.match(/^\s*\{(.*)&&<MatTeamMsg/) || [])[1];
const zeigt = (karte, kannMaterial) => new Function("kastenKarte", "kannMaterial", `return !!(${cond});`)(() => karte, kannMaterial);
describe("A.u-app2 · P074 — Tages-Nachricht derrière l'interrupteur", () => {
  it("la balise est gardée", () => { expect(cond).toBeTruthy(); });
  it("AUS (défaut) : visible avec ou sans droit Material", () => {
    expect(zeigt({}, false)).toBe(true); expect(zeigt(null, false)).toBe(true); expect(zeigt({}, true)).toBe(true);
  });
  it("EIN : seulement avec kannMaterial", () => {
    const EIN = { material_tagesnachricht_schreibrecht: "ein" };
    expect(zeigt(EIN, false)).toBe(false); expect(zeigt(EIN, true)).toBe(true);
  });
});
