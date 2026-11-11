// P040-04 (parcours 040, mineur) — banc de preuve M2.chef-preuves.
// Faute : quand une vue est refusée au profil, le Verlauf écrit comme motif
// « <vue> — nicht in DISPO_ALLOW[<rôle>] » : un nom interne de code, pas une phrase.
// Juste (Wortlaut : l'app parle allemand à l'utilisateur, jamais en noms de code) :
// le motif dit en allemand que la vue n'est pas libérée pour le profil.
// Banc de lecture de source : le motif est écrit dans App.jsx, fonction Dispo, appel
// logEreignis({ aktion:"zugriff_verweigert" … }).
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";

const src = fs.readFileSync(path.resolve(process.cwd(), "src/legacy/App.jsx"), "utf8");

function appelsRefus() {
  const out = [];
  let i = 0;
  while ((i = src.indexOf('aktion:"zugriff_verweigert"', i)) !== -1) {
    const debut = src.lastIndexOf("logEreignis(", i);
    const fin = src.indexOf("})", i);
    out.push(src.slice(debut, fin + 2));
    i += 10;
  }
  return out;
}

describe("P040-04 · motif du refus de vue au Verlauf", () => {
  it("il existe un appel logEreignis « zugriff_verweigert » de navigation", () => {
    const nav = appelsRefus().filter((a) => a.includes('art:"navigation"'));
    expect(nav.length).toBeGreaterThan(0);
  });
  it("le motif (grund) ne montre aucun nom de code DISPO_ALLOW", () => {
    for (const a of appelsRefus().filter((x) => x.includes('art:"navigation"'))) {
      const grund = (a.match(/grund:\s*`([^`]*)`/) || [])[1] || "";
      expect(grund, "grund = " + grund).not.toMatch(/DISPO_ALLOW/);
    }
  });
  it("le motif dit en allemand que la vue n'est pas freigegeben pour le profil", () => {
    for (const a of appelsRefus().filter((x) => x.includes('art:"navigation"'))) {
      const grund = (a.match(/grund:\s*`([^`]*)`/) || [])[1] || "";
      expect(grund, "grund = " + grund).toMatch(/Profil.*nicht freigegeben/);
    }
  });
});
