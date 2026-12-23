// Z4 23.12 — hfTexte1214#knotenNeu rend la main tôt quand il n'y a rien à réécrire : la même réponse que l'écriture d'avant, sur des textes tirés au sort.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { MENU_WORT, menuWort, texteNeu } from "../hotfixTexte1214.js";

const ERSTE = new Set(Object.values(MENU_WORT).map((w) => w[0]));
const alt = (t, vor, dv, menue, paie) => (paie && !menue ? t : menuWort(dv, menue && paie ? t : texteNeu(t, vor)));
const frueh = (t, vor) => texteNeu(t, vor) === t && !ERSTE.has(t.trim());

describe("hfTexte : le raccourci ne change aucun texte", () => {
  it("20 000 textes, toutes les vues, menu ou non, paie ou non", () => {
    let s = 7; const z = (n) => (s = (s * 1103515245 + 12345) % 2147483648) % n;
    const T = ["7,5", " h", "h", "Std.", ".", " ", "im Regler", "Im Regler", "Kosten", "Bestätigungen", "Medizin. Unterlagen", "Schicht", "um 22:00", "06:30", "24", "h.", "ch", "Uhr", "·"];
    const text = () => Array.from({ length: 1 + z(4) }, () => T[z(T.length)]).join(z(2) ? " " : ""); let kurz = 0, neu = 0;
    for (let i = 0; i < 20000; i++) { const t = text(), vor = z(2) ? text() : "";
      for (const dv of [null, "kosten", "bestaetigungen", "medizinisch", "plan"]) for (const m of [true, false]) for (const p of [true, false]) { const r = alt(t, vor, dv, m, p); if (r !== t) neu++; if (frueh(t, vor)) { kurz++; if (r !== t) throw new Error(JSON.stringify([t, vor, dv, m, p, r])); } } }
    expect(kurz).toBeGreaterThan(10000); expect(neu).toBeGreaterThan(10000);
  });
  it("le raccourci du module est bien celui-là", () => {
    expect(readFileSync(new URL("../../modules/gemeinsam/hfTexte1214.js", import.meta.url), "utf8")).toContain("if (texteNeu(roh, vor) === roh && !MENU_ERSTE.has(roh.trim())) return;");
  });
});
