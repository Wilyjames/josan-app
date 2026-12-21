// ============================================================
//  02.10.2026 · CONCEPT SMART v1, §6 — « ERSATZ VORBEREITEN » A UN HÔTE.
//
//  La mission S3 avait livré l écran sans pouvoir le poser : aucun utilisateur
//  ne pouvait l ouvrir. Ce banc tient les deux bouts : l hôte se rend sans
//  candidats en le DISANT (« nicht bewertet », jamais « personne »), et le
//  Wochenplan l ouvre depuis la ligne d une personne absente, avec les
//  candidats du Planungsassistent et la porte du Kasten. Un banc n est pas un
//  navigateur : le geste à l écran se vérifie au navigateur, pas ici.
// ============================================================
import { describe, it, expect } from "vitest";
import process from "node:process";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import ErsatzKetteHost from "../components/ErsatzKetteHost.jsx";

const APP = readFileSync(join(process.cwd(), "src", "legacy", "App.jsx"), "utf8");
const KONTEXT = { weekTag: "KW40", block: 0, tag: 2, pi: 0, abwesender: "Erika Muster",
  baustelle: "Musterstadt", datum: "2026-09-30", funktion: "150 SA" };

describe("SMART §6 · l hôte de la chaîne de remplacement", () => {
  it("sans constat du Planungsassistent, il dit « non évalué », jamais « personne »", () => {
    const html = renderToStaticMarkup(createElement(ErsatzKetteHost, { kontext: KONTEXT, befund: null }));
    expect(html).toContain('data-anker="kette.host"');
    expect(html).toContain('data-anker="kette.kandidaten-nicht-bewertet"');
    expect(html).not.toContain('data-anker="kette.kandidaten"');
  });

  it("avec un constat, les candidats du Planungsassistent sont listés dans leur ordre", () => {
    const befund = { kandidaten: ["Lena Beispiel", "Max Beispiel"], gesperrt: null, nachgereiht: null };
    const html = renderToStaticMarkup(createElement(ErsatzKetteHost, { kontext: KONTEXT, befund }));
    expect(html).toContain('data-anker="kette.kandidaten"');
    expect(html.indexOf("Lena Beispiel")).toBeLessThan(html.indexOf("Max Beispiel"));
  });

  it("le Wochenplan l ouvre depuis la ligne d une personne absente, et seulement en écriture", () => {
    // 11.11.2026 (lot C, ketten H-2) : la personne absente OU un dossier de chaîne encore ouvert pour cette Schicht — toujours en écriture seulement.
    expect(APP).toMatch(/\{\(a\|\|ketteOffenFuer\(bi,pi,d\)\)&&!nurLesen&&<button[^>]*data-anker="kette\.oeffnen"[^>]*onClick=\{\(\)=>setErsatzKette\(\{bi,pi,d,kontext:a\?null:ketteOffenFuer\(bi,pi,d\)\}\)\}/);
    expect(APP).toContain("<ErsatzKetteHost");
  });

  it("l hôte reçoit les candidats et la porte du Kasten, il ne les recalcule pas", () => {
    const bloc = APP.slice(APP.indexOf("{ersatzKette&&(()=>{"), APP.indexOf("{zDetail&&(()=>{const b=week.blocks[zDetail.bi];"));
    // AUD-D06-G2-006 (04.11.2026) : le constat est celui de la Funktion de la LIGNE absente (4e argument) — toujours `befundFor`, jamais recalculé.
    expect(bloc).toContain("befund={befundFor(ersatzKette.bi,ersatzKette.d,b.addr,pd.funktion)}");
    expect(bloc).toMatch(/tuer\(ma,dd,clean\(funktion\)\)\.erlaubt/);
    // PRÉMISSE RÉÉCRITE AVEC SA SOURCE (train 4) : 0c3febb74 (O1) — la porte
    // qui fusionne vise l'IDENTITÉ de la semaine (`weekTag`), plus sa place.
    expect(bloc, "la semaine écrite revient par la porte qui fusionne").toContain("updateWeek(weekTag,");
  });
});
