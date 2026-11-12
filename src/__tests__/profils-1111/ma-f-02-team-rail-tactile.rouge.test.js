// ============================================================
//  PROFILS 1111 · M2.p-ma-f · PR-ma-f-02 — BANC ROUGE VOULU.
//  Tablette tactile en paysage (≥ 1024 px, `hover: none`) : dans Team, le menu de gauche du Mitarbeiter se retire
//  (translateX(-100% + 4 px)) et ne revient qu'au SURVOL ou au focus clavier
//  (src/modules/maTabbar/maquette-tabbar.css l. 38-40, hotfix « bureau » du 09.11). Au doigt il n'y a pas de survol :
//  Heute, Plan, Stunden, Tank, Material, Profil et Abmelden ne sont plus atteignables depuis Team
//  (mesuré : scripts/profils-1111/ma-f-02-team-rail-tactile.mjs, 1180×820 tactile, tap sur le liseré → rien).
//  La règle du 09.11 parle du BUREAU : le retrait ne doit valoir que là où le survol existe.
//  VERT quand chaque règle qui retire `.mx-side` dans Team est sous un @media qui exige le survol
//  (`hover: hover` ou `pointer: fine`), ou quand une règle `hover: none` / `pointer: coarse` la remet en place.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import postcss from "postcss";
import { describe, it, expect } from "vitest";

const DATEI = "src/modules/maTabbar/maquette-tabbar.css";
const wurzel = postcss.parse(fs.readFileSync(path.join(process.cwd(), DATEI), "utf8"));
const medien = (r) => { const m = []; for (let p = r.parent; p; p = p.parent) if (p.type === "atrule" && p.name === "media") m.push(p.params.replace(/\s+/g, "")); return m.join(" & "); };
const regeln = [];
wurzel.walkRules((r) => { if (/\.mx-team-dk\)\s*>\s*\.mx-side/.test(r.selector)) r.walkDecls("transform", (d) => regeln.push({ sel: r.selector, wert: d.value, media: medien(r), zeile: r.source.start.line })); });

describe("PR-ma-f-02 · Team sur tablette tactile : le menu retiré doit pouvoir revenir sans survol", () => {
  it("garde-fou : la règle du retrait existe bien dans " + DATEI, () => {
    expect(regeln.filter((r) => /translateX/.test(r.wert)).length).toBeGreaterThan(0);
  });
  it("le retrait (translateX) n'existe que là où le survol existe, ou il est annulé au doigt", () => {
    const retraits = regeln.filter((r) => /translateX/.test(r.wert) && !/:hover|:focus/.test(r.sel));
    const sansSurvol = retraits.filter((r) => !/hover:hover|pointer:fine/.test(r.media));
    const annuleAuDoigt = regeln.some((r) => /^none$/.test(r.wert.trim()) && /hover:none|pointer:coarse/.test(r.media) && !/:hover|:focus/.test(r.sel));
    expect(sansSurvol.length === 0 || annuleAuDoigt, `retrait sans condition de survol : ${sansSurvol.map((r) => `l. ${r.zeile} @media ${r.media}`).join(" ; ")}`).toBe(true);
  });
});
