// S5 · 24.12.2026 (ordre du Chef, 16:21) — L'ASSISTANT S'APPELLE WILY, PARTOUT OÙ ON LE LIT ; Josan, l'entreprise et l'app, reste Josan.
// La garde : chaque texte de l'app (chaînes, gabarits, JSX, listes en JSON) passe par la règle (scripts/wily-1224/regel.mjs) et ne doit rien y changer.
// Un texte neuf où l'assistant se nomme « Josan » fait tomber cet essai ; un « Josan » de l'entreprise s'ajoute à la règle, avec ses mots voisins.
import { describe, it, expect } from "vitest";
import fs from "node:fs"; import path from "node:path";
import { wily } from "../../../scripts/wily-1224/regel.mjs";
import { texte } from "../../../scripts/wily-1224/texte.mjs";

const ROOT = path.resolve(import.meta.dirname, "../../..");
const dateien = (d) => fs.readdirSync(d, { withFileTypes: true }).filter((n) => !n.name.startsWith(".basis-") /* copies d'essais d'à côté, effacées à la fin */).flatMap((n) => { const p = path.join(d, n.name); return n.isDirectory() ? (n.name === "__tests__" ? [] : dateien(p)) : [p]; });
const rel = (p) => path.relative(ROOT, p).replace(/\\/g, "/");

describe("le nom de l'assistant", () => {
  it("aucun texte de l'app ne dit « Josan » pour l'assistant", () => {
    const falsch = []; let gelesen = 0;
    for (const p of dateien(path.join(ROOT, "src"))) {
      if (!/\.(jsx?|mjs)$/.test(p) || /\.gen\.js$/.test(p) || /\.test\./.test(p)) continue;
      const src = fs.readFileSync(p, "utf8"); if (!src.includes("Josan")) continue; gelesen += 1;
      for (const [a, e] of texte(src)) { const x = src.slice(a, e).replace(/\\n(?=Josan)/g, "\\n "); if (wily(x, rel(p)) !== x) falsch.push(`${rel(p)}: ${x.replace(/\s+/g, " ").slice(0, 90)}`); }
    }
    expect(gelesen).toBeGreaterThan(100); expect(falsch).toEqual([]);
  });
  it("les listes lues par le Planspiel non plus", () => {
    const falsch = [];
    for (const p of dateien(path.join(ROOT, "src/modules/planspiel1215"))) if (/\.json$/.test(p)) for (const [, x] of fs.readFileSync(p, "utf8").matchAll(/"((?:[^"\\]|\\.)*)"/g)) if (!/\.(jsx?|mjs|sql)$/.test(x) && wily(x) !== x) falsch.push(`${rel(p)}: ${x.slice(0, 90)}`);
    expect(falsch).toEqual([]);
  });
  it("la règle : l'assistant change, l'entreprise et l'app non", () => {
    for (const [a, b] of [["Frag Josan", "Frag Wily"], ["Den Josan-Assistent fragen", "Wily fragen"], ["Vorbereitungen des Josan-Assistenten", "Vorbereitungen von Wily"], ["Josans Auftragsbuch", "Wilys Auftragsbuch"], ["Deine Aufträge an Josan", "Deine Aufträge an Wily"], ["„Frage an Josan“ steht im Josan-Knopf der App-Hülle", "„Frage an Wily“ steht im Wily-Knopf der App-Hülle"]]) expect(wily(a)).toBe(b);
    for (const s of ["Josan GmbH", "Josan-Bahnbetrieb · Disposition", "Josan Cockpit", "Das ganze Josan-Team", "Maßnahme ist nicht von Josan", "Willkommen in der neuen Josan-App!", "Josan folgen", "Eingang bei Josan", "Josan_Export.pdf", "../smart/components/JosanBand.jsx", "Eigentum der Maßnahme setzen (Josan / Fremdfirma)"]) expect(wily(s), s).toBe(s);
  });
});
