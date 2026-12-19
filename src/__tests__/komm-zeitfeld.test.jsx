// ============================================================
//  BANC · ZeitFeld — LE « --:-- » DU NAVIGATEUR NE DOIT PLUS SE VOIR EN KOMM.
//  (LAUF 4 · KOMM-11, décision A 15:37Z ; inventaire premium lignes 2–3.)
//  Jumeau de agenten-datumfeld :
//    ① le calque dit « 14:30 Uhr », « Uhrzeit wählen » à vide ;
//    ② l'input NATIF survit dessous (type time, value, onChange(e), required,
//       disabled) ; erreur → classe + aria-invalid ;
//    ③ CHAÎNE — plus un `<input … type="time"` nu dans les écrans KOMM
//       (dispoteam/**, chat/components/ChatTermin.jsx) ;
//    ④ la feuille : 44 de haut, focus, erreur, éteint, horloge VISIBLE en sombre.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import process from "node:process";
import ZeitFeld from "../components/ZeitFeld.jsx";

const SRC = path.resolve(process.cwd(), "src");
const rendre = (props) => renderToStaticMarkup(createElement(ZeitFeld, props));
const anzeige = (value) => {
  const m = /<span class="zeit-anzeige" aria-hidden="true">([^<]*)</.exec(rendre({ value, onChange: () => {} }));
  return m ? m[1] : null;
};
function jsxDateien(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const f = path.join(dir, e.name);
    if (e.isDirectory()) return e.name === "__tests__" ? [] : jsxDateien(f);
    return e.name.endsWith(".jsx") ? [f] : [];
  });
}

describe("① le calque remplace le gabarit du navigateur", () => {
  it("rempli : « 14:30 Uhr »", () => {
    expect(anzeige("14:30")).toBe("14:30 Uhr");
    expect(anzeige("07:05:00")).toBe("07:05 Uhr");
  });
  it("vide ou illisible : l'invitation, classe `leer` à vide", () => {
    expect(anzeige("")).toBe("Uhrzeit wählen");
    expect(anzeige("25:00")).toBe("Uhrzeit wählen");
    expect(rendre({ value: "" })).toMatch(/class="[^"]*\bzeit-feld\b[^"]*\bleer\b/);
    expect(rendre({ value: "09:00" })).not.toMatch(/\bleer\b/);
  });
});

describe("② l'input natif survit, avec ses états", () => {
  it("type time, value, required, disabled, horloge de la palette", () => {
    const html = rendre({ value: "08:15", required: true, disabled: true, className: "inp" });
    expect(html).toMatch(/<input[^>]*type="time"/);
    expect(html).toMatch(/<input[^>]*value="08:15"/);
    expect(html).toMatch(/<input[^>]*required=""/);
    expect(html).toMatch(/<input[^>]*disabled=""/);
    expect(html).toMatch(/class="zeit-feld inp aus"/);
    expect(html).toMatch(/class="zeit-icon" aria-hidden="true"><svg/);
  });
  it("erreur : classe `fehler` et aria-invalid sur l'input", () => {
    const html = rendre({ value: "", fehler: true });
    expect(html).toMatch(/class="[^"]*\bfehler\b/);
    expect(html).toMatch(/<input[^>]*aria-invalid="true"/);
  });
  it("onChange reçoit l'événement natif, inchangé", () => {
    const src = fs.readFileSync(path.join(SRC, "components/ZeitFeld.jsx"), "utf8");
    expect(src).toMatch(/onChange=\{\(e\) => \{ setGesehen\(e\.target\.value\); if \(onChange\) onChange\(e\); \}\}/);
  });
});

describe("③ chaîne : aucun écran KOMM ne rend un input d'heure nu", () => {
  it("dispoteam/** et ChatTermin : `<input … type=\"time\"` n'existe plus", () => {
    const dateien = [...jsxDateien(path.join(SRC, "modules/dispoteam")), path.join(SRC, "modules/chat/components/ChatTermin.jsx")];
    const coupables = [];
    for (const f of dateien) {
      const src = fs.readFileSync(f, "utf8");
      for (const m of src.matchAll(/<input\b(?:[^>]|=>)*?type="time"/g)) {
        coupables.push(`${path.relative(SRC, f)}:${src.slice(0, m.index).split("\n").length}`);
      }
    }
    expect(coupables, "chacun de ces écrans montre encore « --:-- » à l'ouvrier").toEqual([]);
  });
  it("les trois écrans d'heure de KOMM rendent <ZeitFeld> et l'importent", () => {
    for (const rel of ["modules/dispoteam/komm/PostfachAktionen.jsx", "modules/chat/components/ChatTermin.jsx", "modules/dispoteam/components/DispoTeamPanel.jsx"]) {
      const src = fs.readFileSync(path.join(SRC, rel), "utf8");
      expect(src, rel).toMatch(/<ZeitFeld[\s/>]/);
      expect(src, rel).toMatch(/import ZeitFeld from "[^"]*ZeitFeld\.jsx"/);
    }
  });
});

describe("④ la feuille : 44, focus, erreur, éteint, clair et sombre", () => {
  const css = fs.readFileSync(path.join(SRC, "components/zeitFeld.css"), "utf8");
  it("44 de haut sur le cadre ET sur l'input (cible du doigt)", () => {
    expect(css).toMatch(/\.zeit-feld\{[^}]*min-height:44px/);
    expect(css).toMatch(/\.zeit-feld input\[type=time\]\{[^}]*min-height:44px/);
  });
  it("les caractères natifs sont transparents, le calque s'efface au focus", () => {
    expect(css).toMatch(/\.zeit-feld input\[type=time\]\{[^}]*color:transparent/);
    expect(css).toMatch(/input:focus ~ \.zeit-anzeige\{opacity:0\}/);
    expect(css).toMatch(/\.zeit-feld:focus-within\{[^}]*box-shadow/);
  });
  it("erreur et éteint", () => {
    expect(css).toMatch(/\.zeit-feld\.fehler\{border-color:var\(--crit/);
    expect(css).toMatch(/\.zeit-feld\.aus\{opacity:\.55/);
  });
  it("sombre : l'horloge est peinte en clair, pas laissée au navigateur", () => {
    const m = /\[data-theme=dark\] \.zeit-icon\{color:#([0-9A-Fa-f]{6})\}/.exec(css);
    expect(m, "règle sombre de l'horloge absente").toBeTruthy();
    const lum = parseInt(m[1].slice(0, 2), 16) + parseInt(m[1].slice(2, 4), 16) + parseInt(m[1].slice(4, 6), 16);
    expect(lum, "horloge trop sombre sur le fond nuit").toBeGreaterThan(3 * 0x99);
    expect(css).toMatch(/::-webkit-calendar-picker-indicator\{opacity:0/);
  });
});
