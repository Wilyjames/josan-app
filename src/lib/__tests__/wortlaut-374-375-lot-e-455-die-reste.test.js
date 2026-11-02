// ============================================================
//  BANC · Wortlaut 455, lot E (08.10.2026) — LES RESTES DU WOCHENPLAN EN
//  LIGNES (docs/KONZEPT-WOCHENPLAN-ZEILEN-2026-10-06.md §2.4, §3.4, §5.1,
//  §8.2, §10).
//
//  UNITÉ : l'ordre des lignes (manuel, semaine d'avant, création), le
//  déplacement à la main, l'identité de ligne à la copie, la Nacht qui passe
//  minuit, la touche Ctrl+D, et l'aller-retour du stockage (`rf`).
//  CÂBLAGE : la grille d'App.jsx lit l'ordre, montre « bis Di 06:00 », écoute
//  Ctrl+D hors des champs, et la porte du déplacement laisse sa trace.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, expect, it } from "vitest";
import { koerperAb } from "../../__tests__/_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import {
  zeilenOrdnen, zeileVerschieben, reihenfolgeVon, reihenfolgeFuerKopie,
  istTagDuplizierenTaste, vorwocheVon, zeilenIdsVergeben, VERSCHIEBEN_REFUS,
} from "../wochenplanZeilen.js";
import { ueberMitternacht } from "../schichtSpuren.js";
import { packWeek, unpackWeek, emptyBlock } from "../woche.js";
import { planZusammenfuehren } from "../planMerge.js";
import { weekToRows, rowsToWeek } from "../../data/repositories/planung.js";

const kasten = (titel, extra = {}) => { const b = emptyBlock(); b.titles[0] = titel; b.days[0].uhrzeit = "07:00-15:00"; return { ...b, ...extra }; };
const woche = (blocks, extra = {}) => ({ tag: "2026-W41", monday: "2026-10-05T00:00:00.000Z", blocks, ...extra });
const titel = (linien, w) => linien.map((L) => w.blocks[L.kaesten[0].bi].titles[0]);
let n = 0;
const id = () => `zl-banc-${++n}`;

describe("§2.4 et §10 · l'ordre des lignes", () => {
  it("sans ordre retenu ni semaine d'avant : l'ordre de création, inchangé", () => {
    const w = woche([kasten("A"), kasten("B"), kasten("C")]);
    const L = zeilenOrdnen(w);
    expect(titel(L, w)).toEqual(["A", "B", "C"]);
    expect(L.every((x) => x.quelle === "erstellung")).toBe(true);
  });
  it("l'ordre manuel mène ; une ligne qu'il ne connaît pas vient après, dans l'ordre de création", () => {
    const w = woche([kasten("A", { zeile: "zl-aaaa" }), kasten("B", { zeile: "zl-bbbb" }), kasten("C", { zeile: "zl-cccc" }), kasten("D")],
      { reihenfolge: ["zl-cccc", "zl-aaaa", "zl-bbbb"] });
    expect(titel(zeilenOrdnen(w), w)).toEqual(["C", "A", "B", "D"]);
  });
  it("§8.2 : une ligne qui continue la semaine d'avant y garde sa place, par sa zeile ou par son nom", () => {
    const vor = woche([kasten("Köln", { zeile: "zl-koeln" }), kasten("Bonn")], { tag: "2026-W40", monday: "2026-09-28T00:00:00.000Z" });
    const w = woche([kasten("Neu"), kasten("Bonn"), kasten("Köln", { zeile: "zl-koeln" })]);
    const L = zeilenOrdnen(w, { vorwoche: vor });
    expect(titel(L, w)).toEqual(["Köln", "Bonn", "Neu"]);
    expect(L[0].quelle).toBe("vorwoche");
  });
  it("les Spuren d'une ligne restent ensemble et dans l'ordre de la journée", () => {
    const w = woche([kasten("A", { zeile: "zl-aaaa", spur: "N" }), kasten("B"), kasten("A", { zeile: "zl-aaaa", spur: "F" })],
      { reihenfolge: ["zl-aaaa"] });
    const L = zeilenOrdnen(w);
    expect(L[0].kaesten.map((k) => k.spur)).toEqual(["F", "N"]);
    expect(L.length).toBe(2);
  });
  it("un ordre stocké abîmé se nettoie : ni doublon, ni identifiant invalide", () => {
    expect(reihenfolgeVon(["zl-aaaa", "zl-aaaa", "x", 3, null, "zl-bbbb"])).toEqual(["zl-aaaa", "zl-bbbb"]);
    expect(reihenfolgeVon("zl-aaaa")).toEqual([]);
  });
});

describe("§2.4 · déplacer une ligne à la main", () => {
  it("vers le haut : chaque ligne reçoit son identifiant, l'ordre entier est retenu, rien n'est muté", () => {
    const w = woche([kasten("A"), kasten("B"), kasten("C")]);
    const avant = JSON.stringify(w);
    const r = zeileVerschieben(w, 2, -1, { neueId: id });
    expect(JSON.stringify(w)).toBe(avant);
    expect(r.von).toBe(2); expect(r.nach).toBe(1);
    expect(r.woche.blocks.every((b) => /^zl-banc-/.test(b.zeile))).toBe(true);
    expect(titel(zeilenOrdnen(r.woche), r.woche)).toEqual(["A", "C", "B"]);
  });
  it("une Spur sans zeile dans une ligne qui en a une la reçoit aussi", () => {
    const w = woche([kasten("A", { zeile: "zl-aaaa" }), kasten("B")]);
    const r = zeileVerschieben(w, 1, -1, { neueId: id });
    expect(r.woche.reihenfolge[1]).toBe("zl-aaaa");
  });
  it("au bord, ou sans Kasten, ou sans sens : un refus nommé", () => {
    const w = woche([kasten("A"), kasten("B")]);
    expect(zeileVerschieben(w, 0, -1).refus).toBe(VERSCHIEBEN_REFUS.rand);
    expect(zeileVerschieben(w, 1, 1).refus).toBe(VERSCHIEBEN_REFUS.rand);
    expect(zeileVerschieben(w, 9, 1).refus).toBe(VERSCHIEBEN_REFUS.kein_kasten);
    expect(zeileVerschieben(w, 0, 2).refus).toBe(VERSCHIEBEN_REFUS.richtung);
    expect(VERSCHIEBEN_REFUS.rand.text).toBeTruthy();
  });
});

describe("§8.2 · la ligne garde son identité d'une semaine à l'autre", () => {
  it("à la copie, les lignes sans identifiant en reçoivent un, celles qui en ont un le gardent", () => {
    const w = woche([kasten("A", { zeile: "zl-aaaa" }), kasten("B")]);
    const r = zeilenIdsVergeben(w, { neueId: id });
    expect(r.vergeben).toBe(1);
    expect(r.blocks[0].zeile).toBe("zl-aaaa");
    expect(r.blocks[1].zeile).toMatch(/^zl-banc-/);
    expect(w.blocks[1].zeile).toBeUndefined();
  });
  it("l'ordre retenu part avec la copie ; sans ordre, rien n'est posé", () => {
    expect(reihenfolgeFuerKopie({ reihenfolge: ["zl-aaaa"] })).toEqual(["zl-aaaa"]);
    expect(reihenfolgeFuerKopie({})).toBe(null);
  });
  it("la semaine d'avant se trouve par son lundi, à sept jours exacts", () => {
    const w0 = { tag: "W40", monday: "2026-09-28T00:00:00.000Z" }, w1 = { tag: "W41", monday: "2026-10-05T00:00:00.000Z" };
    expect(vorwocheVon([w0, w1], w1)).toBe(w0);
    expect(vorwocheVon([w1], w1)).toBe(null);
    expect(vorwocheVon(null, w1)).toBe(null);
  });
});

describe("§10 · le stockage : `rf` posé seulement s'il existe, relu à l'identique, gardé par la fusion", () => {
  it("aller-retour", () => {
    const w = woche([kasten("A", { zeile: "zl-aaaa" })], { reihenfolge: ["zl-aaaa"] });
    expect(packWeek(w).rf).toEqual(["zl-aaaa"]);
    expect(unpackWeek(packWeek(w)).reihenfolge).toEqual(["zl-aaaa"]);
    const ohne = woche([kasten("A")]);
    expect("rf" in packWeek(ohne)).toBe(false);
    expect("reihenfolge" in unpackWeek(packWeek(ohne))).toBe(false);
  });
  it("le second chemin (les tables) le porte aussi, redondant sur chaque Schicht", () => {
    const w = woche([kasten("A", { zeile: "zl-aaaa" }), kasten("B", { zeile: "zl-bbbb" })], { reihenfolge: ["zl-bbbb", "zl-aaaa"] });
    const r = weekToRows(w);
    const zurueck = rowsToWeek(w.tag, r.schichten || r);
    expect(zurueck.reihenfolge).toEqual(["zl-bbbb", "zl-aaaa"]);
    const ohne = rowsToWeek(w.tag, weekToRows(woche([kasten("A")])).schichten || []);
    expect(ohne && "reihenfolge" in ohne).toBe(false);
  });
  it("la fusion à trois voies garde mon ordre quand je suis seul à l'avoir changé", () => {
    const basis = woche([kasten("A", { zeile: "zl-aaaa" }), kasten("B", { zeile: "zl-bbbb" })]);
    const meins = { ...basis, reihenfolge: ["zl-bbbb", "zl-aaaa"] };
    expect(planZusammenfuehren(basis, meins, basis).ergebnis.reihenfolge).toEqual(["zl-bbbb", "zl-aaaa"]);
    const server = { ...basis, reihenfolge: ["zl-aaaa", "zl-bbbb"] };
    expect(planZusammenfuehren(basis, meins, server).ergebnis.reihenfolge).toEqual(["zl-aaaa", "zl-bbbb"]);
  });
});

describe("§3.4 · la Nacht qui passe minuit", () => {
  it("22:00-06:00 le lundi finit « bis Di 06:00 » ; le dimanche passe au lundi", () => {
    expect(ueberMitternacht("22:00-06:00", 0)).toEqual({ tag: 1, bis: "06:00" });
    expect(ueberMitternacht("22:00 - 06:30", 6)).toEqual({ tag: 0, bis: "06:30" });
  });
  it("une Schicht du jour, une heure illisible ou vide ne passent pas minuit", () => {
    expect(ueberMitternacht("06:00-14:00", 0)).toBe(null);
    expect(ueberMitternacht("14:00-24:00", 0)).toBe(null);
    expect(ueberMitternacht("nach Absprache", 0)).toBe(null);
    expect(ueberMitternacht("", 0)).toBe(null);
  });
});

describe("§5.1 · Ctrl+D, jamais dans un champ", () => {
  const ev = (o) => ({ ctrlKey: true, key: "d", target: { tagName: "DIV" }, ...o });
  it("Ctrl+D et Cmd+D sur une case", () => {
    expect(istTagDuplizierenTaste(ev())).toBe(true);
    expect(istTagDuplizierenTaste(ev({ ctrlKey: false, metaKey: true, key: "D" }))).toBe(true);
  });
  it("pas dans un champ, une zone de texte, une liste, un texte éditable", () => {
    for (const tagName of ["INPUT", "TEXTAREA", "SELECT"]) expect(istTagDuplizierenTaste(ev({ target: { tagName } }))).toBe(false);
    expect(istTagDuplizierenTaste(ev({ target: { tagName: "DIV", isContentEditable: true } }))).toBe(false);
  });
  it("pas sans Ctrl, pas avec Alt ou Maj, pas une autre lettre", () => {
    expect(istTagDuplizierenTaste(ev({ ctrlKey: false }))).toBe(false);
    expect(istTagDuplizierenTaste(ev({ altKey: true }))).toBe(false);
    expect(istTagDuplizierenTaste(ev({ shiftKey: true }))).toBe(false);
    expect(istTagDuplizierenTaste(ev({ key: "c" }))).toBe(false);
  });
});

describe("CÂBLAGE · la grille et la porte (App.jsx)", () => {
  const APP = fs.readFileSync(path.resolve(process.cwd(), "src/legacy/App.jsx"), "utf8");
  const g0 = APP.indexOf("function WochenboardGrid(");
  const grid = APP.slice(g0, APP.indexOf("const VU_KANDIDATEN=", g0));
  it("la grille range ses lignes par zeilenOrdnen avec la semaine d'avant", () => {
    expect(grid).toContain("const linien=zeilenOrdnen(week,{vorwoche})");
    expect(APP).toContain("vorwoche={vorwocheVon(data.weeks,week)} onVerschieben={nurLesen?null:zeileVerschiebenTun}");
  });
  it("la case dit « bis <jour> <heure> » avec son ancre", () => {
    expect(grid).toContain("nacht:ueberMitternacht(clean(D.uhrzeit),d)");
    expect(grid).toContain('data-anker="wochenplan.bis-folgetag"');
    expect(grid).toContain('{tt("bis")} {tt(DAYS_S[c.nacht.tag])} {c.nacht.bis}');
  });
  it("Ctrl+D passe par le même geste que « ⧉ », sur la case choisie de CETTE semaine", () => {
    expect(grid).toContain("istTagDuplizierenTaste(e)");
    expect(grid).toContain("onDuplizieren(gewaehlt.bi,gewaehlt.d)");
    expect(grid).toContain("gewaehlt.tag!==week.tag");
    //  Le hook vit avant le retour anticipé.
    expect(grid.indexOf("const [gewaehlt,setGewaehlt]=useState(null)")).toBeLessThan(grid.indexOf("if(!week)return null;"));
  });
  it("les flèches de la ligne portent leurs ancres et se taisent sous un filtre", () => {
    expect(grid).toContain('{onVerschieben&&!filterAn&&<button type="button" className="wm-zl-plus" data-anker="wochenplan.zeile-hoch"');
    expect(grid).toContain('data-anker="wochenplan.zeile-runter"');
  });
  it("la porte du déplacement : lecture seule, refus nommé, écriture par mut, trace", () => {
    const i = APP.indexOf("const zeileVerschiebenTun=(bi,richtung)=>{");
    const k = koerperAb(APP, i);
    expect(k).toContain("if(nurLesen)return;");
    expect(k).toContain('if(r.refus){toast(tt(r.refus.text),"warn");return;}');
    expect(k).toContain("mut(w=>");
    expect(k).toContain('aktion:"zeile_verschoben"');
  });
  it("la copie de semaine donne leurs identifiants aux lignes et emporte l'ordre", () => {
    const i = APP.indexOf("const copyWeek=(srcI,tuerFuerNamen)=>");
    const k = koerperAb(APP, i);
    expect(k).toContain("const ids=zeilenIdsVergeben(src0);");
    expect(k).toContain("...(rf?{reihenfolge:rf}:{})");
    expect(k).toContain("d.weeks.map((x,i)=>i===srcI?src:x)");
  });
});
