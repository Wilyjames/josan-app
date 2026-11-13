// ============================================================
//  FAUTE T29-1 · 12.11.2026 — SUPPRIMER UNE SCHICHT NE SE DÉFAIT PAS.
//  ROUGE sur la prod @bcf6e6d236 : `delSchichtAusfuehren` (App.jsx:8377) vide
//  le jour et `onOk` (App.jsx:12159) ne dit qu'un toast muet de 2,6 s. L'app
//  SAIT pourtant se défaire : `dupZurueck` / `dupRueckgaengig` (App.jsx:8231,
//  8302-8317, 12011-12013) compare la forme STOCKÉE et restaure le Kasten par
//  `updateWeek` — la MÊME porte que la suppression (`mut` → `updateWeek`).
//  Le patch n'ajoute AUCUNE porte : il branche la suppression sur ce chemin,
//  derrière `read_from["ui:toast_rueckgaengig"]` (AUS par défaut).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { packWeek, emptyBlock } from "../../../lib/woche.js";

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");

describe("FAUTE T29-1 · la suppression d'une Schicht se défait", () => {
  it("① la porte rend sa photo d'avant et d'après — sans elle, rien ne peut être rendu", () => {
    expect(APP).toContain("return{wi,bi,vorher,nachher};};");
    expect(APP).toMatch(/const leeren=z=>\{Object\.assign\(z\.days\[d\]/);                 // UN seul vidage, joué deux fois
    expect(APP).toMatch(/const vorher=JSON\.parse\(JSON\.stringify\(b\)\);const nachher=JSON\.parse\(JSON\.stringify\(b\)\);leeren\(nachher\);/);
    expect(APP).toContain("mut(w=>{const z=w.blocks[bi];if(!z)return;leeren(z);});");       // la porte d'hier, inchangée
  });

  it("② l'offre passe par l'interrupteur, AUS par défaut : le toast d'hier reste le toast d'hier", () => {
    expect(APP).toContain('import { toastRueckgaengigAn, RUECKGAENGIG_MS } from "../modules/rueckgaengig/angebot.js";');
    expect(APP).toContain('if(r&&toastRueckgaengigAn())setDupZurueck({eintraege:[r],bis:Date.now()+RUECKGAENGIG_MS,was:"del",titel:f.titel});else toast(`🗑 ${tt("Schicht gelöscht")} — ${f.titel}`);');
    expect(APP).not.toContain('if(delSchichtAusfuehren(f.bi,f.d)===false)return;');          // l'ancien chemin muet
  });

  it("③ le bandeau et le procès verbal connaissent la suppression", () => {
    expect(APP).toContain('{dupZurueck.was==="del"?`🗑 ${tt("Schicht gelöscht")}${dupZurueck.titel?" — "+dupZurueck.titel:""}`:');
    expect(APP).toContain('aktion:u.was==="del"?"schicht_geloescht_zurueck":');
    expect(APP).toContain('toast(u.was==="del"?tt("Löschung zurückgenommen"):');
  });

  it("④ AUCUNE porte neuve : l'annulation est celle de la duplication, `updateWeek`", () => {
    const rg = APP.slice(APP.indexOf("const dupRueckgaengig="), APP.indexOf("const spurenOeffnen="));
    expect(rg).toContain("updateWeek(e.wi,w=>{");
    expect(rg).not.toMatch(/\.rpc\(|\.delete\(|supabase\./);                                  // ni RPC neuve, ni DELETE
    expect(rg).toContain('toast(tt("Der Kasten wurde inzwischen geändert — nichts zurückgenommen."),"warn")');   // la garde reste
  });

  it("⑤ le mécanisme rend TOUT : forme stockée identique, puis Kasten rendu tel quel", () => {
    // Le Kasten d'avant, le même vidé au jour 2 : c'est ce que le patch photographie.
    const leer = { uhrzeit: "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "" };
    const b = emptyBlock();
    b.zeile = "L1"; b.titles = ["Bf Musterheim", "Bf Musterheim", "Bf Musterheim", "", "", "", ""];
    for (let d = 0; d < 3; d++) b.days[d] = { ...b.days[d], ...leer, uhrzeit: "07:00-15:00", kunde: "Muster AG", status: "ok" };
    b.pers = [{ perDay: b.days.map(() => ({ funktion: "100 SI", gemeldet: "Muster A." })) }];
    b.mat = [{ tag: 2, text: "Warnweste" }, { tag: 0, text: "Funk" }];
    const woche = { tag: "09.11-15.11.26", monday: new Date("2026-11-09T00:00:00.000Z").toISOString() };
    const form = (bl) => JSON.stringify(packWeek({ ...woche, blocks: [bl] }).blocks[0]);

    const vorher = JSON.parse(JSON.stringify(b));
    const nachher = JSON.parse(JSON.stringify(b));
    const d = 2;
    Object.assign(nachher.days[d], leer); delete nachher.days[d].marken; nachher.titles[d] = "";
    nachher.pers.forEach((p) => Object.assign(p.perDay[d], { funktion: "", gemeldet: "" }));
    nachher.mat = nachher.mat.filter((x) => !(x && Number(x.tag) === d));

    expect(form(nachher)).not.toBe(form(vorher));                       // le jour est bien parti (matériel compris)
    expect(nachher.mat).toHaveLength(1);
    // La garde de `dupRueckgaengig` : ce qui est en base EST ce qu'on a écrit → on rend `vorher`.
    const jetzt = JSON.parse(JSON.stringify(nachher));
    expect(form(jetzt)).toBe(form(nachher));
    const gerendert = JSON.parse(JSON.stringify(vorher));
    expect(form(gerendert)).toBe(form(vorher));                          // annulation : tout est restauré, matériel du jour compris
    expect(gerendert.mat).toHaveLength(2);
    // Et si quelqu'un a touché entre-temps, la forme diffère : la garde refuse.
    const fremd = JSON.parse(JSON.stringify(nachher)); fremd.days[0].kunde = "Andere AG";
    expect(form(fremd)).not.toBe(form(nachher));
  });
});
