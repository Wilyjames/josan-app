// 09.11.2026 · FIX-TEAM — ORDRE DE LE PROPRIÉTAIRE (A 00:31Z, point 6) : bureau.
//  ① le fil du chantier du jour s'ouvre d'office dans le volet droit (une fois, seulement au bureau, ligne lue) ;
//  ② sans chantier : le fil Disposition d'office (A 01:04Z) ; accueil qui reprend la carte seulement sans aucun fil ;
//  ③ le volet droit monte à côté de l'en-tête (grille + sous-grilles ; pas de contain:layout qui tuerait la sous-grille) ;
//  ④ liste plus large : 421 px au moins, 34vw, 500 au plus ; ⑤ bandeau des notifications compact (une ligne).
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { standardFaden } from "../heldImmer.js";
import TeamChats, { FuerDichRechts } from "../TeamChats.jsx";
import { MA_APP_TOKENS_CSS } from "../../../styles/ma-app-tokens.js";

const CSS = readFileSync(new URL("../../../styles/ma-app.js", import.meta.url), "utf8");
const ZEILEN = [{ id: "bau:k-bs014", art: "bau", konvId: "k-bs014", titel: "BS-014 Nordring" }];
const HELD = { konvId: "k-bs014", zeit: "07:00–16:00", titel: "BS-014 Nordring", ort: "Sakra", offen: 0, ueberfaellig: 0 };
const OHNE = { keinEinsatz: true, konvId: null, titel: "Heute kein Einsatz", datum: "Montag, 09.11.", ort: "Nächster Einsatz: Mi., 11.11. · 07:00 · BS-014", offen: 0, ueberfaellig: 0 };

describe("Team · bureau", () => {
  it("① standardFaden : le chantier du jour au bureau, rien au téléphone, sans Einsatz, ou avant que la ligne soit lue", () => {
    expect(standardFaden(HELD, true, ZEILEN)).toEqual({ art: "bau", konvId: "k-bs014", titel: "BS-014 Nordring" });
    expect(standardFaden(HELD, false, ZEILEN)).toBeNull();
    // A 01:04Z : sans Einsatz, le fil Disposition d'office dès qu'il existe un fil ; l'accueil seulement sans aucun fil
    expect(standardFaden(OHNE, true, ZEILEN)).toEqual({ art: "dispo" });
    expect(standardFaden(OHNE, true, [])).toBeNull();
    expect(standardFaden(OHNE, true, [{ ...ZEILEN[0], leer: true }, { ...ZEILEN[0], archiviert: true }])).toBeNull();
    expect(standardFaden(OHNE, false, ZEILEN)).toBeNull();
    expect(standardFaden(HELD, true, [])).toBeNull();
    expect(standardFaden(null, true, ZEILEN)).toBeNull();
  });
  it("② sans chantier : l'accueil reprend la carte et mène à la Disposition ; avec chantier, pas d'accueil « kein Einsatz »", () => {
    const h = renderToStaticMarkup(<TeamChats zeilen={ZEILEN} held={OHNE} breit />);
    expect(h).toContain('data-anker="ma-team-b1.willkommen"');
    expect(h).toContain("Montag, 09.11. · Heute kein Einsatz");
    expect(h).toContain("Nächster Einsatz: Mi., 11.11. · 07:00 · BS-014");
    expect(h).toMatch(/data-anker="ma-team-b1.willkommen".*class="mx-einr" data-a="w-open" data-v="dispo"/);
    const mit = renderToStaticMarkup(<TeamChats zeilen={ZEILEN} held={HELD} breit />);
    expect(mit).not.toContain("ma-team-b1.willkommen");
    expect(mit).toContain("Wähle einen Chat");
  });
  it("③ le volet droit sur les deux rangées, la liste sous l'en-tête", () => {
    expect(CSS).toContain(".maapp:has(.mx-team-dk){display:grid;grid-template-columns:var(--mx-team-liste-b) minmax(0,1fr);grid-template-rows:auto auto minmax(0,1fr)}");
    expect(CSS).toMatch(/\.maapp:has\(\.mx-team-dk\)>\.macontent\{[^}]*grid-template-rows:subgrid\}/);
    expect(CSS).toMatch(/\.maapp \.macontent>\.mx-team-dk\{[^}]*contain:none;transform:translateZ\(0\);[^}]*grid-template-rows:subgrid\}/);
    expect(CSS).toContain(".maapp .mx-team-dk>.mx-tc{grid-column:2;grid-row:1/3}");
    expect(CSS).toContain(".maapp .mx-team-dk>.mx-tl{grid-column:1;grid-row:2}");
  });
  it("⑤ (A 01:04Z) bandeau « Benachrichtigungen aus » sur une ligne : sous-titre masqué à l'œil, gardé au lecteur", () => {
    const B1 = readFileSync(new URL("../team-b1.css", import.meta.url), "utf8");
    expect(B1).toContain(".maapp .mx-team-push small{position:absolute;width:calc(var(--sp-1)/4);height:calc(var(--sp-1)/4);overflow:hidden;clip-path:inset(50%);white-space:nowrap}");
    expect(B1).not.toMatch(/\.mx-team-push small\{display:(block|none)/);
  });
  it("⑥ (A 01:32Z, finesse) Für dich / Gesendet au bureau : dans la colonne liste, le fil ouvert reste à droite, sinon le mot « Für dich »", () => {
    const src = readFileSync(new URL("../TeamMaB1.jsx", import.meta.url), "utf8");
    expect(src).toContain('const filOffen = !!aktiv && (ansicht === "fil" || (breit && (ansicht === "todo" || ansicht === "sent")));');
    expect(src).toContain('<div className="mx-tc">{fil || unterEl || <FuerDichRechts />}</div>');
    expect(src).toMatch(/return <>\{dk\(<TeamGesendet /);
    expect(src).toMatch(/return <>\{dk\(<TeamFuerDich /);
    expect(renderToStaticMarkup(<FuerDichRechts />)).toContain('data-anker="ma-team-b1.fuer-dich-rechts"');
  });
  it("④ liste plus large, plancher 421", () => {
    expect(MA_APP_TOKENS_CSS).toMatch(/--mx-team-liste-b:clamp\(421px,34vw,500px\);/);
  });
});
