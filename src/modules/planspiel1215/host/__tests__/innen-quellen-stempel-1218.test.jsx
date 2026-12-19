// QUELLEN · 19.12.2026 — les tampons de source des intérieurs : ① l'heure de lecture de CHAQUE source (modell.stand.gelesenAm,
// planspiel:innen_quellen_1218) passe avant la minute commune ; ② sans gelesenAm : la minute commune, comme avant ;
// ③④ la Zentrale (E6) et les Quartiere (E5) passent le tampon à l'intérieur d'un quartier choisi ; sans fonction (ou fonction
// qui rend null, clé concept:v2_quellen_1218 AUS) : le rendu d'avant, à l'octet. DONNÉES INVENTÉES.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { standZusatzAus } from "../innenMotor.jsx";
import { ZentraleStufe, QuartiereStufe } from "../montageAnsichten.jsx";

const an = () => true;
const text = (n) => renderToStaticMarkup(h("div", null, n)).replace(/<style[^>]*>[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
// 2026-12-19 09:00 Berlin = 08:00Z ; minute commune : 10:30 Berlin
const MIN = Math.floor(Date.parse("2026-12-19T09:30:00Z") / 60000);
const JETZT = MIN + 5;
const modell = (am) => ({ stand: { heute: "2026-12-19", quellen: { leitstand: "gelesen", fahrzeuge: "gelesen", signale: "nicht gelesen" }, ...(am ? { gelesenAm: am } : {}) } });

describe("tampons de source des intérieurs", () => {
  it("① gelesenAm : l'heure de CHAQUE source lue ; les autres gardent la minute commune", () => {
    const t = text(standZusatzAus(modell({ leitstand: "2026-12-19T08:00:00.000Z" }), { minute: MIN, an, jetzt: JETZT }));
    expect(t).toMatch(/Stand 09:00 · [^·]*Leitstand/i);
    expect(t).toMatch(/Stand 10:30 · [^·]*Fahrzeug/i);
    expect(t).not.toMatch(/Stand \d\d:\d\d · Signale/);
  });
  it("② sans gelesenAm (ou illisible) : la minute commune, comme avant", () => {
    const a = text(standZusatzAus(modell(null), { minute: MIN, an, jetzt: JETZT }));
    expect(text(standZusatzAus(modell({ leitstand: "kaputt" }), { minute: MIN, an, jetzt: JETZT }))).toBe(a);
    expect(a).toMatch(/Stand 10:30 · [^·]*Leitstand/i);
    expect(standZusatzAus(modell({ leitstand: "2026-12-19T08:00:00.000Z" }), { minute: MIN, an: () => false })).toBeNull();
  });

  const innen = { domaene: "zentrale", titel: "Eingestellt", stand: { heute: "2026-12-19", kw: "2026-W51", quellen: { leitstand: "gelesen" } }, objekte: [], links: [], ablaeufe: [], signale: [], gesten: [], nichtGelesen: [] };
  const stempel = (m) => h("span", { "data-probe": "" }, `PROBE ${m && m.titel}`);
  for (const [name, Stufe, props] of [
    ["③ Zentrale", ZentraleStufe, { innen: { quartiere: [{ id: "quartier:eingestellt", titel: "Eingestellt", darf: true, innen }], stand: { heute: "2026-12-19" } } }],
    ["④ Quartiere", QuartiereStufe, { innen: { quartiere: [{ id: "q1", titel: "Eingestellt", darf: true, innen }], stand: { heute: "2026-12-19" } } }],
  ]) {
    const auswahl = props.innen.quartiere[0].id;
    it(`${name} : le quartier choisi porte le tampon ; sans fonction ou fonction nulle = le rendu d'avant`, () => {
      const avant = renderToStaticMarkup(h(Stufe, { ...props, auswahl, pfad: [] }));
      expect(renderToStaticMarkup(h(Stufe, { ...props, auswahl, pfad: [], standZusatzFuer: () => null }))).toBe(avant);
      const mit = renderToStaticMarkup(h(Stufe, { ...props, auswahl, pfad: [], standZusatzFuer: stempel }));
      expect(mit).toContain("PROBE Eingestellt");
      expect(avant).not.toContain("PROBE");
      // le niveau de la liste (sans auswahl) ne change pas
      expect(renderToStaticMarkup(h(Stufe, { ...props, pfad: [], standZusatzFuer: stempel }))).toBe(renderToStaticMarkup(h(Stufe, { ...props, pfad: [] })));
    });
  }

  it("⑤ la couche passe la fonction (innenSchicht.jsx) — lignes complétées, aucune ajoutée", () => {
    const src = fs.readFileSync(path.resolve(__dirname, "../innenSchicht.jsx"), "utf8");
    expect(src).toMatch(/standZusatzFuer=\{typeof standZusatz === "function" \? standZusatz : null\}/);
  });
});
