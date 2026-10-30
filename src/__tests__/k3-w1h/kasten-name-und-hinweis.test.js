// ============================================================
//  K3-FIX W1-h · 30.10.2026 — Audit 06-H1 (Umbenennen) und 06-M2 (Hinweis).
//
//  06-H1 : l'adresse du carnet suit le nom UNE fois, au blur, pas par touche.
//   ① « Bahnhof Nord » → « Bahnhof Süd » lettre par lettre : l'ANCIENNE règle
//     (rejouée ici) s'arrête sur le Zwischenstand « Bahnhof » et laisse
//     l'adresse orpheline ; la nouvelle (focus → blur) la pose sous « Bahnhof Süd ».
//   ② une autre semaine porte encore l'ancien nom → COPIE, pas déplacement.
//   ③ App.jsx : setTitle ne touche plus `baustellenAdr`, titelSitzt appelle la règle.
//  06-M2 : « Besondere Anforderungen » est un GeduldigesFeld.
//   ④ 30 touches → 0 écriture, la sortie → 1 ; mois clos → 0, avec motif.
//   ⑤ App.jsx : pruefen={()=>kastenUrteil(bi)} et onCommit, plus d'onChange par touche.
//  ROUGE SANS LE FIX : App.jsx de ad11ace5f (③, ⑤).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { clean } from "../../lib/format.js";
import { adresseNachUmbenennen, nameNochInGebrauch } from "../../lib/adresseUmbenennen.js";
import { namensWaechter } from "../../modules/verlauf/baustellenName.js";
import { tippfolge } from "../../lib/geduldigesFeld.js";

const APP = readFileSync(path.join(process.cwd(), "src", "legacy", "App.jsx"), "utf8");
const zwischen = (a, b) => { const i = APP.indexOf(a); expect(i, a).toBeGreaterThan(-1); const j = APP.indexOf(b, i); expect(j, b).toBeGreaterThan(i); return APP.slice(i, j); };

const kasten = (name) => ({ titles: Array(7).fill(name) });
const BUCH = { "Bahnhof Nord": "Nordstraße 1, 60311 Frankfurt", "Bahnhof": "Bahnhofsplatz 2, 60329 Frankfurt" };

/** L'ancienne règle de setTitle (ad11ace5f), rejouée à chaque frappe. */
function alteRegelProTaste(buch, alt, folge) {
  let adr = { ...buch }, titel = alt, schreibungen = 0;
  for (const wert of folge) {
    const a = clean(titel), neu = clean(wert);
    if (a && neu && a !== neu) {
      const alteAdr = clean(adr[a]);
      if (alteAdr && !clean(adr[neu])) { adr = { ...adr }; delete adr[a]; adr[neu] = alteAdr; schreibungen++; }
    }
    titel = wert;
  }
  return { adr, schreibungen };
}
// « Nord » effacé, « Süd » tapé : la vraie suite des valeurs du champ.
const FOLGE = ["Bahnhof Nor", "Bahnhof No", "Bahnhof N", "Bahnhof ", "Bahnhof S", "Bahnhof Sü", "Bahnhof Süd"];

describe("06-H1 · Umbenennen auf Blur", () => {
  it("① Zwischenstand « Bahnhof » : alt verwaist, neu landet unter dem Endnamen, 1 Schreibung", () => {
    const vorher = alteRegelProTaste(BUCH, "Bahnhof Nord", FOLGE);
    expect(vorher.schreibungen, "vorher : eine Schreibung je Zwischenstand").toBeGreaterThan(1);
    expect(vorher.adr["Bahnhof N"], "vorher : Nord verwaist unter einem Zwischennamen").toBe(BUCH["Bahnhof Nord"]);
    expect(vorher.adr["Bahnhof"], "vorher : die NACHBAR-Baustelle verliert ihre Adresse").toBeUndefined();

    const wache = namensWaechter();
    wache.fokus(0, "Bahnhof Nord");
    const eintrag = wache.blur(0, "Bahnhof Süd", { woche: "KW", block: 0 });
    const weeks = [{ tag: "KW", blocks: [kasten("Bahnhof Süd")] }];
    const u = adresseNachUmbenennen({ adrBuch: BUCH, alt: eintrag.vorher, neu: eintrag.nachher, weeks, wocheTag: "KW", bi: 0 });
    expect(u.kopiert).toBe(false);
    expect(u.adrBuch["Bahnhof Süd"]).toBe(BUCH["Bahnhof Nord"]);
    expect(u.adrBuch["Bahnhof Nord"], "kein Waise unter dem alten Namen (A10)").toBeUndefined();
    expect(u.adrBuch["Bahnhof"]).toBe(BUCH["Bahnhof"]);
  });

  it("② andere Woche trägt den alten Namen noch : kopieren", () => {
    const weeks = [{ tag: "KW1", blocks: [kasten("Bahnhof Nord")] }, { tag: "KW2", blocks: [kasten("Bahnhof Süd")] }];
    expect(nameNochInGebrauch(weeks, "Bahnhof Nord", { wocheTag: "KW2", bi: 0 })).toBe(true);
    const u = adresseNachUmbenennen({ adrBuch: BUCH, alt: "Bahnhof Nord", neu: "Bahnhof Süd", weeks, wocheTag: "KW2", bi: 0 });
    expect(u.kopiert).toBe(true);
    expect(u.adrBuch["Bahnhof Nord"]).toBe(BUCH["Bahnhof Nord"]);
    expect(u.adrBuch["Bahnhof Süd"]).toBe(BUCH["Bahnhof Nord"]);
  });

  it("②b nichts zu tun : gleicher Name, keine alte Adresse, neuer Name hat schon eine", () => {
    expect(adresseNachUmbenennen({ adrBuch: BUCH, alt: "Bahnhof Nord", neu: "Bahnhof Nord" })).toBeNull();
    expect(adresseNachUmbenennen({ adrBuch: BUCH, alt: "Unbekannt", neu: "X" })).toBeNull();
    expect(adresseNachUmbenennen({ adrBuch: BUCH, alt: "Bahnhof Nord", neu: "Bahnhof" })).toBeNull();
  });

  it("③ App.jsx : setTitle schreibt den Carnet nicht mehr je Taste, titelSitzt einmal", () => {
    const setTitle = zwischen("const setTitle=(bi,val)=>{", "const titelFokus=");
    expect(setTitle).not.toMatch(/setStammdaten|baustellen_adresse_verschoben|adrBuch\[/);
    const sitzt = zwischen("const titelSitzt=", "const setAddr=");
    expect(sitzt).toContain("adresseNachUmbenennen({adrBuch:data.stammdaten&&data.stammdaten.baustellenAdr,alt:eintrag.vorher,neu:eintrag.nachher");
    expect(sitzt.indexOf("if(!eintrag||nurLesen)return;")).toBeLessThan(sitzt.indexOf("adresseNachUmbenennen("));
  });
});

describe("06-M2 · Hinweisfeld", () => {
  const MONAT_ZU = "Oktober 2026 — Monat abgeschlossen: keine Änderung mehr möglich.";
  it("④ 30 Tasten → 0 Schreibungen, Verlassen → 1 ; Monat zu → 0 mit Motiv", () => {
    const wort = "Sehtest · Zufahrt Tor 3 · Helm";
    const offen = tippfolge("", wort, { pruefen: () => "" });
    expect(offen.waehrendDerFrappe.schreibungen).toBe(0);
    expect(offen.zustand.schreibungen).toEqual([wort]);
    const zu = tippfolge("", wort, { pruefen: () => MONAT_ZU });
    expect(zu.zustand.schreibungen).toEqual([]);
    expect(zu.zustand.refus).toBe(MONAT_ZU);
  });

  it("⑤ App.jsx : GeduldigesFeld mit kastenUrteil und onCommit, kein onChange je Taste", () => {
    const i = APP.indexOf('placeholder={tt("Besondere Anforderungen');
    expect(i).toBeGreaterThan(-1);
    const feld = APP.slice(APP.lastIndexOf("<", i), APP.indexOf("/>", i));
    expect(feld.startsWith("<GeduldigesFeld")).toBe(true);
    expect(feld).toContain("pruefen={()=>kastenUrteil(bi)}");
    expect(feld).toContain("onCommit={(v)=>{if(!nurLesen)setHinweise({...hinweise,[hk]:v});}}");
    expect(feld).not.toContain("onChange");
  });
});
