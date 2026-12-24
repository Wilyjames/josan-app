// ============================================================
//  JUMEAU-3 (24.12.2026) — zwilling:buero_frage_1224 : « Wer fehlt im Büro? » de nouveau atteignable sous la semaine réelle.
//   ① clé éteinte, ou une des trois autres conditions absente : l'élément LUI-MÊME (même objet), rien de plus ;
//   ② tout allumé, compte du bureau : l'élément puis la carte « Büro », fermée ; l'écran Büro n'est pas monté avant l'appui ;
//   ③ ouverte : l'écran passé par l'hôte est rendu dessous ; le relais n'importe pas BueroEcht.jsx ;
//   ④ l'hôte : V2Szenarien passe par le relais dans la branche « semaine réelle ».
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { setVerlaufAkteur } from "../../../../../lib/verlauf.js";
import { bueroFrageDazu, bueroFrageOffen, BueroFrage, BUERO_FRAGE_SCHALTER } from "../bueroFrage1224.jsx";

const ALLE = { [BUERO_FRAGE_SCHALTER]: "an", "concept:v2_zwilling_echt_1218": "an", "concept:v2_echte_daten_1217": "an" };
const EL = h("p", { "data-el": "" }, "Woche");
const Buero = () => h("div", { "data-buero-echt": "" }, "Büro-Bildschirm");
afterEach(() => { schalterLeserSetzen(null); setVerlaufAkteur(null); });

describe("zwilling:buero_frage_1224", () => {
  it("① fermé : l'élément lui-même", () => {
    setVerlaufAkteur({ name: "P-Banc", drole: "teamleiter" });
    for (const weg of Object.keys(ALLE)) { schalterLeserSetzen(() => ({ ...ALLE, [weg]: "aus" })); expect(bueroFrageOffen(), weg).toBe(false); expect(bueroFrageDazu(EL, Buero)).toBe(EL); }
    schalterLeserSetzen(() => ALLE); setVerlaufAkteur({ name: "P-Banc MA", drole: "mitarbeiter" });
    expect(bueroFrageDazu(EL, Buero)).toBe(EL);
    setVerlaufAkteur(null); expect(bueroFrageDazu(EL, Buero)).toBe(EL);
  });
  it("② ouvert : l'élément, puis la carte fermée ; l'écran Büro n'est pas monté", () => {
    schalterLeserSetzen(() => ALLE); setVerlaufAkteur({ name: "P-Banc", drole: "teamleiter" });
    const html = r(bueroFrageDazu(EL, Buero));
    expect(html.startsWith('<p data-el="">Woche</p>')).toBe(true);
    expect(html).toContain('data-anker="v2.szenarien.buero-frage"'); expect(html).toContain(">Büro</p>");
    expect(html).toMatch(/<button type="button" aria-pressed="false" data-frage="buero">Wer fehlt im Büro\?<\/button>/);
    expect(html).not.toContain("data-buero-echt");
  });
  it("③ ouverte : l'écran de l'hôte dessous ; aucun import de BueroEcht.jsx ni de supabase dans le relais", () => {
    const html = r(h(BueroFrage, { Buero, anfang: true }));
    expect(html).toContain('aria-pressed="true"'); expect(html).toContain("Büro-Bildschirm");
    const src = fs.readFileSync(path.join(__dirname, "../bueroFrage1224.jsx"), "utf8").replace(/\/\/.*$/gm, "");
    expect(src).not.toMatch(/from "\.\/BueroEcht\.jsx"|supabase/);
  });
  it("④ l'hôte passe par le relais dans la branche « semaine réelle », une seule fois", () => {
    const src = fs.readFileSync(path.join(__dirname, "../V2Zwilling.jsx"), "utf8");
    expect(src.split("if (v2SzenarienEchtAn()) return bueroFrageDazu(<SzenarienEcht zuTab={zuTab} />, BueroEcht);").length).toBe(2);
  });
});
