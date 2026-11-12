// ============================================================
//  T29 · 3e geste « retirer » (M2, 12.11 13:00Z) — « Sollbesetzung entfernt »
//  se défait, comme une Schicht supprimée (FAUTE T29-1) : MÊME porte
//  (`dupRueckgaengig` → `updateWeek`), MÊME interrupteur AUS
//  (read_from["ui:toast_rueckgaengig"]), MÊME garde « Kasten geändert ».
//  Hors du geste, sur décision de M2 : LN (le fichier est effacé), Profilfoto
//  (donnée personnelle) et Artikel (inventarLoeschen efface en cascade).
//  App.jsx ne s'importe pas seul : le banc lit la source, puis prouve le
//  mécanisme sur la forme STOCKÉE (packWeek).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { packWeek, emptyBlock } from "../../../lib/woche.js";

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
const SPEICHERN = APP.slice(APP.indexOf("const sollSpeichern="), APP.indexOf("const setMarke="));

describe("T29 · retirer la Sollbesetzung se défait", () => {
  it("① la photo avant/après n'est prise QUE pour un retrait, et pour chaque Spur de la ligne", () => {
    expect(SPEICHERN).toContain("const sollZurueck=(!soll&&b0.soll)?week.blocks.map((b,i)=>b&&(i===bogen.bi||(zl&&clean(b.zeile)===zl))?{wi,bi:i,vorher:");
    expect(SPEICHERN).toContain("if(soll)b.soll=soll.map(x=>({...x}));else delete b.soll;"); // la porte d'hier, inchangée
  });

  it("② AUS : exactement le toast d'hier ; EIN : l'offre passe par dupZurueck", () => {
    expect(SPEICHERN).toContain('if(!soll&&sollZurueck.length&&toastRueckgaengigAn())setDupZurueck({eintraege:sollZurueck,bis:Date.now()+RUECKGAENGIG_MS,was:"soll"});else toast(soll?`${tt("Sollbesetzung")}: ${sollText(soll)}`:tt("Sollbesetzung entfernt"),"ok");');
  });

  it("③ le bandeau, le procès verbal et le toast final connaissent le retrait", () => {
    expect(APP).toContain('<span>{dupZurueck.was==="soll"?"🗑 "+tt("Sollbesetzung entfernt."):');
    expect(APP).toContain('aktion:u.was==="soll"?"sollbesetzung_entfernt_zurueck":');
    expect(APP).toContain('toast(u.was==="soll"?tt("Sollbesetzung wiederhergestellt"):');
  });

  it("④ aucune porte neuve, aucun DELETE : l'annulation est celle de la duplication", () => {
    const rg = APP.slice(APP.indexOf("const dupRueckgaengig="), APP.indexOf("const spurenOeffnen="));
    expect(rg).toContain("updateWeek(e.wi,w=>{");
    expect(rg).toContain("Der Kasten wurde inzwischen geändert — nichts zurückgenommen.");
    expect(rg).not.toMatch(/\.rpc\(|\.delete\(|supabase\./);
  });

  it("⑤ la forme stockée voit le retrait (avant ≠ après) et l'avant rendu redonne le Soll", () => {
    const b = emptyBlock(); b.zeile = "Z1"; b.soll = [{ funktion: "Sakra", anzahl: 1 }];
    const vorher = JSON.parse(JSON.stringify(b));
    const nachher = ((n) => { delete n.soll; return n; })(JSON.parse(JSON.stringify(b)));
    const form = (x) => JSON.stringify(packWeek({ tag: "t", monday: "2026-11-09", blocks: [x] }).blocks[0]);
    expect(form(vorher)).not.toBe(form(nachher));
    expect(packWeek({ tag: "t", monday: "2026-11-09", blocks: [vorher] }).blocks[0].sl).toBeTruthy();
    expect(packWeek({ tag: "t", monday: "2026-11-09", blocks: [nachher] }).blocks[0].sl).toBeUndefined();
  });
});
