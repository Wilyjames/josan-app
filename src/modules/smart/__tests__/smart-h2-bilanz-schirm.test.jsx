// ============================================================
//  SMART v2 · LOT H, PARTIE 2 — L'ÉCRAN DE LA BOUCLE FERMÉE, RENDU.
//   ① les cinq listes portent leur ancre ; un compte en pastille pour une
//     liste lue, « nicht gemessen » pour une liste non lue (jamais « 0 ») ;
//   ② aucune phrase de l'écran ne porte un nombre : les titres et les mots
//     d'état sont des clés nues ;
//   ③ un refus montre son motif et ce qu'il est devenu ;
//   ④ sans bilan lu : « nicht gemessen » ;
//   ⑤ le fichier de classes : une règle pour chaque classe, et pour chacun
//     des six états d'après ; ni couleur en dur ni accent grave.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import BilanzSchirm from "../components/BilanzSchirm.jsx";
import { BILANZ_LISTEN, DANACH_WORT, GRUND_WORT } from "../bilanzWorte.js";
import { bilanzFuer, DANACH } from "../../../lib/smart/bilanz.js";

const ZR = { von: "2026-10-05", bis: "2026-10-11" };
const E = (id) => ({ id, regel: "schicht_problem", text: "Schicht hat Problem-Status", schwere: "rot", anzahl: 1 });
const B = bilanzFuer({ entscheidungenVorher: [E("schicht_problem:s1"), E("schicht_problem:s2")],
  entscheidungenNachher: [E("schicht_problem:s2")], zeitraum: ZR, verlauf: null, akten: [],
  aufschuebe: [{ id: "schicht_problem:s2", art: "abgelehnt", grund: "kein Problem", zeit: "2026-10-06T09:00:00Z" }] });
const html = renderToStaticMarkup(createElement(BilanzSchirm, { bilanz: B }));

describe("Bilanz · l'écran", () => {
  it("① cinq listes ; une pastille pour une liste lue, « nicht gemessen » pour une liste non lue", () => {
    expect((html.match(/data-anker="bilanz-liste"/g) || []).length).toBe(5);
    // Le Verlauf n'est pas lu : « angenommen » ne montre pas « 0 ».
    expect(html).toMatch(/data-liste="angenommen"[\s\S]*?data-anker="bilanz-stumm"/);
    expect((html.match(/data-anker="bilanz-zahl"/g) || []).length).toBe(4);
  });
  it("② aucune phrase de l'écran ne porte un nombre", () => {
    for (const l of BILANZ_LISTEN) { expect(l.titel).not.toMatch(/\d/); expect(l.hinweis).not.toMatch(/\d/); }
    for (const w of [...Object.values(DANACH_WORT), ...Object.values(GRUND_WORT)]) expect(w).not.toMatch(/\d/);
  });
  it("③ un refus montre son motif et ce qu'il est devenu", () => {
    expect(html).toContain("« kein Problem »");
    expect(html).toContain("bz-danach-" + DANACH.TROTZDEM_DA);
  });
  it("④ sans bilan : « nicht gemessen »", () => {
    expect(renderToStaticMarkup(createElement(BilanzSchirm, { bilanz: null }))).toContain('data-anker="bilanz-ungelesen"');
  });
  it("⑤ le fichier de classes tient la charte, état par état", () => {
    const css = readFileSync(new URL("../bilanz.css.txt", import.meta.url), "utf8");
    const corps = css.replace(/\/\*[\s\S]*?\*\//g, "");
    expect(corps).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(|!important|gradient/);
    expect(css).not.toContain(String.fromCharCode(96));
    const src = readFileSync(new URL("../components/BilanzSchirm.jsx", import.meta.url), "utf8");
    const klassen = [...new Set([...src.matchAll(/["' ](bz-[a-z_-]+)/g)].map((m) => m[1]))].filter((k) => !k.endsWith("-"));
    expect(klassen.length, "TÉMOIN : des classes sont lues").toBeGreaterThan(10);
    for (const k of klassen) expect(corps, "règle manquante : ." + k).toMatch(new RegExp("\\." + k + "[{ :,.>]"));
    for (const d of Object.values(DANACH)) expect(corps, "état sans règle : " + d).toContain(".bz-danach-" + d);
  });
});
