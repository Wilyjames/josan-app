// ============================================================
//  07.10.2026 · Wortlaut 374, lot F — la Sollbesetzung (concept §8.1), les
//  trois densités (§8.4) et l'impression de la grille (§8.5).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { emptyBlock, packWeek, unpackWeek } from "../woche.js";
import { sollNormalisieren, sollAbgleich, sollText } from "../sollBesetzung.js";
import { schichtLuecken, lueckeKurz } from "../schichtVollstaendig.js";
import { weekToRows, rowsToWeek } from "../../data/repositories/planung.js";

const zeile = (fn, name) => {
  const p = { perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) };
  p.perDay[0] = { funktion: fn, gemeldet: name, abgerechnet: "", auto: "" };
  return p;
};
function kasten() {
  const b = emptyBlock();
  b.titles[0] = "Siegburg";
  Object.assign(b.days[0], { uhrzeit: "06:00-14:00", kunde: "DB", anr: "A-1", ap: "Kern", tp: "Bf",
    marken: { ohneMaterial: true, ohneFahrzeug: true } });
  b.pers.push(zeile("150 SA", "Anna"), zeile("100 SI", "Bert"));
  return b;
}

describe("§8.1 · la Sollbesetzung", () => {
  it("se normalise : doublons additionnés, nombres nuls tombés, vide = null", () => {
    expect(sollNormalisieren([{ funktion: "100 SI", anzahl: 1 }, { funktion: "100 SI", anzahl: "2" }, { funktion: "150 SA", anzahl: 0 }]))
      .toEqual([{ funktion: "100 SI", anzahl: 3 }]);
    expect(sollNormalisieren([])).toBeNull();
    expect(sollText([{ funktion: "150 SA", anzahl: 1 }, { funktion: "100 SI", anzahl: 2 }])).toBe("1 × 150 SA, 2 × 100 SI");
  });
  it("une fonction requise qui manque rend la Schicht incomplète, nommée ; une fonction en trop ne colore rien", () => {
    const b = kasten();
    expect(schichtLuecken(b, 0)).toEqual([]);
    b.soll = [{ funktion: "150 SA", anzahl: 1 }, { funktion: "100 SI", anzahl: 2 }];
    const l = schichtLuecken(b, 0);
    expect(l.map((x) => x.code)).toEqual(["soll"]);
    expect(lueckeKurz(l[0])).toBe("100 SI · 1 × laut Sollbesetzung fehlt");
    b.soll = [{ funktion: "150 SA", anzahl: 1 }];
    expect(schichtLuecken(b, 0)).toEqual([]);
  });
  it("une ligne sans nom ne compte pas, la Zweitfunktion compte", () => {
    const b = kasten();
    b.soll = [{ funktion: "250 BE", anzahl: 1 }];
    // 21.10.2026 (Wortlaut 553) : le manque se nomme dans l'écriture officielle du jour.
    expect(sollAbgleich(b, 0)).toEqual([{ funktion: "250 BAE", soll: 1, ist: 0, fehlt: 1 }]);
    b.pers[1].perDay[0].zweitfunktion = "250 BE";
    expect(sollAbgleich(b, 0)).toEqual([]);
  });
  it("traverse les deux chemins d'enregistrement, et un Kasten sans Soll n'en gagne pas", () => {
    const b = kasten();
    b.soll = [{ funktion: "100 SI", anzahl: 2 }];
    const w = { tag: "05.10-11.10.26", monday: new Date(2026, 9, 5).toISOString(), blocks: [b, kasten()] };
    const r = unpackWeek(packWeek(w));
    expect(r.blocks[0].soll).toEqual([{ funktion: "100 SI", anzahl: 2 }]);
    expect("soll" in r.blocks[1]).toBe(false);
    expect(rowsToWeek(w.tag, weekToRows(w).schichten).blocks[0].soll).toEqual([{ funktion: "100 SI", anzahl: 2 }]);
  });
});

describe("§8.4 et §8.5 · densité et impression", () => {
  const APP = readFileSync(path.join(process.cwd(), "src", "legacy", "App.jsx"), "utf8");
  const CSS = readFileSync(path.join(process.cwd(), "src", "styles.js"), "utf8");
  it("trois densités, retenues sur l'appareil, le crochet avant le retour anticipé", () => {
    const a = APP.indexOf("function WochenboardGrid(");
    expect(APP.slice(a, APP.indexOf("if(!week)return null;", a))).toContain("localStorage.getItem(WOCHENPLAN_DICHTE_KEY)");
    expect(APP).toContain('data-anker="wochenplan.dichte"');
    expect(CSS).toContain(".wm-dichte-uebersicht .wm-crew");
  });
  it("la grille s'imprime : la racine ne porte plus no-print, la page est en paysage", () => {
    expect(APP).toContain('return(<div className={"wm wm-dichte-"+dichte}>');
    expect(APP).not.toContain('return(<div className="wm no-print">');
    expect(CSS).toContain("@page wochenplan{size:A4 landscape;margin:8mm}");
  });
  it("la Sollbesetzung se pose sur toutes les Spuren de la ligne", () => {
    expect(APP).toContain("if(i===bogen.bi||(zl&&clean(b.zeile)===zl))");
    expect(APP).toContain('data-anker="wochenplan.soll"');
  });
});
