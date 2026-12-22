// C2-PS-INNEN-W3 — « System » a son bâtiment, un lieu à outil (Probe, Zeit, Stimme, Gedächtnis) ouvre le bâtiment et garde l'outil derrière un bouton ; AUS : hier.
import { readdirSync, readFileSync } from "node:fs";
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { innenEintrag } from "../innen.js";
import { gebaeudeHuelle } from "../Modell1222Ansicht.jsx";
import { WERKZEUG } from "../innenAnsichten.js";
import { ORTE } from "../../lesen/innen/modell1222/__tests__/_orte.js";
import { INNEN_MODELL_SCHALTER } from "../../../../lib/planspielInnenModell1222.js";

const Werk = () => <div data-werk="" />;
const malen = (innen, name) => { const A = gebaeudeHuelle(Werk, name); return renderToStaticMarkup(<A innen={innen} pfad={[{ titel: "Stadt", ziel: "stadt" }]} onZiel={() => {}} onZurueck={() => {}} />); };

describe("les lieux qui n'avaient pas de bâtiment", () => {
  it("« System » : AN la pièce « Umsetzung » de la Werkstatt ; AUS la table d'hier", () => {
    expect(innenEintrag("bed.system", undefined, () => true)).toMatchObject({ art: "innen", domaene: "zwilling", ziel: "ort.umsetzung" });
    expect(innenEintrag("bed.system", undefined, (k) => k !== INNEN_MODELL_SCHALTER)).toMatchObject({ art: "kein" });
  });
  it.each(Object.entries(WERKZEUG))("%s : le bâtiment d'abord, l'outil derrière le bouton « %s »", (_, name) => {
    const h = malen({ titel: "Probe", modell1222: { ...ORTE.zwilling(), kw: "2026-W52", ort: { schluessel: "zwilling", titel: "Der Zwilling", von: null, nach: null } } }, name);
    expect(h).toContain("gb-raum"); expect(h).not.toContain("data-werk="); expect(h).toMatch(new RegExp(`data-werkzeug[^>]*>${name.replace(/[?]/g, "\\?")}<`));
  });
  it("sans bâtiment (clé AUS, lecture tombée) : l'outil d'hier, tel quel", () => { const h = malen({ titel: "Probe" }, WERKZEUG.wennr3); expect(h).toContain("data-werk="); expect(h).not.toContain("gb-raum"); });
});

// Vite prend tout `import(…).then((m) => m.depot.lire())` pour l'import : une lecture REFUSÉE y devenait un module manquant, et l'app se rechargeait (vu chez le QM, Verbandbuch).
describe("une lecture refusée ne recharge pas l'app", () => {
  it("dans tout le Planspiel : la lecture d'un dépôt se fait après l'import, pas dedans", () => {
    const wurzel = new URL("../../", import.meta.url), schuld = [];
    for (const f of readdirSync(wurzel, { recursive: true })) {
      if (!/\.jsx?$/.test(f) || /__tests__/.test(f)) continue;
      const code = readFileSync(new URL(f.replaceAll("\\", "/"), wurzel), "utf8").split("\n").filter((z) => !/^\s*(\/\/|\*)/.test(z)).join("\n");
      if (/import\("[^"]+"\)\.then\(\((\w+)\) => \1\.\w+Repository\.\w+\(/.test(code)) schuld.push(f);
    }
    expect(schuld).toEqual([]);
  });
});
