// ============================================================
//  HOTFIX 15.12.2026 — clé hotfix:lesbar_1215, partie AUTO-KOMM (revue externe, section 2) : « Alles erledigt »,
//  « Nichts offen », « Alles im grünen Bereich » seulement quand TOUTES les sources résumées sont lues et vides.
//  Écran Lage. DONNÉES INVENTÉES.
//   ① bureau, « Jetzt erledigen » : une porte du profil dont la source n'est pas lue (LN, Anträge, Bestätigungen,
//      Nachrichten) → plus de « Alles erledigt », la pastille dit « Nicht gelesen: … » ; l'en-tête ne dit plus
//      « Alles im grünen Bereich » ; tout lu et vide → « Alles erledigt » comme hier ; clé AUS → hier, à l'octet
//   ② MA, « Noch offen » : sources pas lues ou en erreur → « Noch nicht alles gelesen », jamais « ✓ Alles erledigt »
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import Lage from "../../modules/smart/components/Lage.jsx";
import { lageFuer } from "../../lib/smart/lage.js";
import { dispoHeute, dispoErledigen } from "../../lib/smart/startTag.js";
import { AufgabenListe } from "../../modules/maHeute/components/HeuteAufgaben.jsx";

const KEY = "hotfix:lesbar_1215";
const an = () => _readFromFuerBank({ [KEY]: "an" });
const aus = () => _readFromFuerBank({});
afterEach(() => aus());
const rendu = (C, p) => renderToStaticMarkup(createElement(C, p));
const tage = (fn) => Array.from({ length: 7 }, (_, d) => fn(d));
const FREITAG = new Date("2026-10-30T06:40:00");
const WOCHE = { tag: "2026-W44", monday: new Date("2026-10-26T00:00:00"), blocks: [
  { titles: tage((d) => (d === 4 ? "Nord Hbf (erfunden)" : "")), days: tage((d) => (d === 4 ? { uhrzeit: "08:00-16:00" } : {})),
    pers: [{ perDay: tage((d) => (d === 4 ? { gemeldet: "Testperson A" } : {})) }] }] };
const WELT = { jetzt: "2026-10-30T06:40:00", problemSchichten: [], lnFehlt: [], schichtUnbestaetigt: [] };
const ALLE = ["lage", "plan", "unbest", "ln", "antr", "msgs"];
const BEST0 = { wocheTag: "KW 44", leute: 0, schichten: 0, abgelehnt: 0, ueberfaellig: 0, gesamt: 1, bestaetigt: 1, rueckmeldungen: 0 };
const seite = (erledigen) => rendu(Lage, { lage: lageFuer("einsatzleiter", WELT, { jetzt: "2026-10-30T06:40:00", erlaubt: ALLE }), drole: "einsatzleiter",
  name: "Testperson D", jetzt: "2026-10-30T06:40:00", heute: dispoHeute({ weeks: [WOCHE], jetzt: FREITAG }), erledigen, onGehZu: () => {} });
const kopf = (html) => html.slice(html.indexOf('data-anker="lage.kopf"'), html.indexOf("</header>"));
const erl = (html) => html.slice(html.indexOf('data-anker="start.erledigen"'), html.indexOf('data-anker="start.aufgaben"'));

describe("① Lage bureau : « Jetzt erledigen » et l'en-tête", () => {
  it("clé AUS : LN et Anträge pas lus, Bestätigungen lues à 0 → « Alles erledigt » (le défaut d'hier, gardé)", () => {
    aus();
    const z = dispoErledigen({ bestaetigung: BEST0, lnOffen: null, antraegeOffen: null, ungelesen: 0, erlaubt: ALLE });
    expect(Object.keys(z)).toEqual(["0", "1"]);
    expect("ungelesen" in z).toBe(false);
    const html = seite(z);
    expect(erl(html)).toContain("Alles erledigt");
    expect(kopf(html)).toContain("Alles im grünen Bereich.");
  });
  it("clé AN : une porte pas lue → ni « Alles erledigt » ni « Alles im grünen Bereich » ; la pastille la nomme", () => {
    an();
    const z = dispoErledigen({ bestaetigung: BEST0, lnOffen: null, antraegeOffen: null, ungelesen: 0, erlaubt: ALLE });
    expect(z.map((r) => r.id)).toEqual(["bestaetigung", "msgs"]);   // les lignes : les mêmes
    expect(z.ungelesen).toEqual(["ln", "antr"]);
    expect(JSON.stringify(z)).toBe(JSON.stringify(dispoErledigen({ bestaetigung: BEST0, ungelesen: 0, erlaubt: ALLE })));
    const html = seite(z);
    expect(erl(html)).not.toContain("Alles erledigt");
    expect(erl(html)).toContain("Nicht gelesen: Leistungsnachweise, Anträge");
    expect(erl(html)).toContain(">Noch nicht alles gelesen</span>");
    expect(kopf(html)).not.toContain("Alles im grünen Bereich");
    expect(kopf(html)).toContain("Noch nicht alles gemessen.");
  });
  it("clé AN : Bestätigungen encore en lecture (null) → pas « Alles erledigt »", () => {
    an();
    const z = dispoErledigen({ bestaetigung: null, lnOffen: 0, antraegeOffen: 0, ungelesen: 0, erlaubt: ALLE });
    expect(z.ungelesen).toEqual(["unbest"]);
    expect(erl(seite(z))).not.toContain("Alles erledigt");
  });
  it("clé AN : une porte que le profil n'a pas ne compte pas", () => {
    an();
    expect(dispoErledigen({ bestaetigung: BEST0, lnOffen: 0, antraegeOffen: null, ungelesen: 0, erlaubt: ["unbest", "ln", "msgs"] }).ungelesen).toEqual([]);
  });
  it("clé AN : tout lu et vide → « Alles erledigt » comme hier", () => {
    an();
    const z = dispoErledigen({ bestaetigung: BEST0, lnOffen: 0, antraegeOffen: 0, ungelesen: 0, erlaubt: ALLE });
    expect(z.ungelesen).toEqual([]);
    expect(erl(seite(z))).toContain("Alles erledigt");
  });
  it("clé AUS : le rendu d'hier, à l'octet (mêmes entrées, clé AN sans porte manquante)", () => {
    aus();
    const z0 = dispoErledigen({ bestaetigung: BEST0, lnOffen: 2, antraegeOffen: 1, ungelesen: 0, erlaubt: ALLE });
    const html0 = seite(z0);
    an();
    const z1 = dispoErledigen({ bestaetigung: BEST0, lnOffen: 2, antraegeOffen: 1, ungelesen: 0, erlaubt: ALLE });
    expect(seite(z1)).toBe(html0);
  });
});

describe("② MA, « Noch offen » (Heute)", () => {
  it("clé AN : sources pas lues → « Noch nicht alles gelesen », pas de « ✓ Alles erledigt »", () => {
    an();
    const html = renderToStaticMarkup(createElement(AufgabenListe, { liste: [], leerText: "Alles erledigt", gelesen: false }));
    expect(html).not.toContain('data-anker="start.ma.alles"');
    expect(html).not.toMatch(/alles erledigt/i);
    expect(html).toContain('data-anker="start.ma.ungelesen"');
    expect(html).toContain("Noch nicht alles gelesen");
  });
  it("clé AN : tout lu → « ✓ Alles erledigt » comme hier", () => {
    an();
    const html = renderToStaticMarkup(createElement(AufgabenListe, { liste: [], leerText: "Alles erledigt", gelesen: true }));
    expect(html).toContain('data-anker="start.ma.alles"');
  });
  it("clé AUS : « ✓ Alles erledigt » même pas lu (hier)", () => {
    aus();
    const html = renderToStaticMarkup(createElement(AufgabenListe, { liste: [], leerText: "Alles erledigt", gelesen: false }));
    expect(html).toContain('data-anker="start.ma.alles"');
  });
});
