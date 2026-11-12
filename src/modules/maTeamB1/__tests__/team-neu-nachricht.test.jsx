// 09.11.2026 · FIX-TEAM (le propriétaire, prod : lignes Abteilung vides ; « où écrire un nouveau message ? »).
//  ① chatsZeilen : un fil d'Abteilung sans message ni non-lu est `leer` ; avec un message ou un non-lu, non ;
//  ② la liste (TeamChats) ne montre pas les lignes `leer` ;
//  ③ la feuille « Neue Nachricht » (neuEmpfaenger) : Meine Baustellen · Disposition · Abteilungen (vides comprises) · Gruppen, sans archivés ;
//  ④ un choix rend la ligne à onWahl (TeamMaB1 → oeffne) ; ⑤ le FAB ouvre la feuille (plus le fil Dispo direct).
//  MUTANT : `leer: false` → ①② ROUGES ; TeamChats sans le filtre `!r.leer` → ② ROUGE.
import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import fs from "node:fs";
import path from "node:path";
import { chatsZeilen } from "../chatsZeilen.js";
import { neuEmpfaenger } from "../neuEmpfaenger.js";
import TeamChats from "../TeamChats.jsx";
import NeuNachrichtBlatt from "../NeuNachrichtBlatt.jsx";

const abt = (id, label, extra = {}) => ({ konvId: "a_" + id + "_x", abteilungId: id, abteilung: { id, label }, letzteTs: null, letzterText: "", ungelesen: 0, ...extra });
const zeilen = chatsZeilen({
  baustellen: [{ id: "b_1", baustelle: "Kaiserslautern Hbf" }, { id: "b_2", baustelle: "Alt", archiviert: true }],
  abtFaeden: [abt("ln", "LN-Management"), abt("kraftstoff", "Kraftstoff", { letzteTs: "2026-11-09T00:35:00Z", letzterText: "Tankkarte" }), abt("lohn", "Lohnbuchhaltung", { ungelesen: 1 })],
  dispo: { maId: "m1", msgs: [] }, gruppen: [{ id: "g1", name: "Brücke", typ: "gruppe" }],
});
const id = (z) => z.id;

describe("Team MA · lignes vides et Neue Nachricht", () => {
  it("① leer : seulement le fil sans message ni non-lu", () => {
    const a = Object.fromEntries(zeilen.filter((z) => z.art === "abt").map((z) => [z.schluessel, !!z.leer]));
    expect(a).toEqual({ ln: true, kraftstoff: false, lohn: false });
  });
  it("② la liste tait les lignes vides", () => {
    const h = renderToStaticMarkup(<TeamChats zeilen={zeilen} />);
    const v = [...h.matchAll(/class="mx-trow[^"]*" data-a="w-open" data-v="([^"]+)"/g)].map((m) => m[1]);   // les conversations (l annuaire est a part)
    expect(v).not.toContain("abt:ln");
    expect(v).toEqual(expect.arrayContaining(["abt:kraftstoff", "abt:lohn"]));
  });
  it("③ feuille : sections dans l'ordre, vides comprises, sans archivés", () => {
    const s = neuEmpfaenger(zeilen);
    expect(s.map((x) => x.titel)).toEqual(["Meine Baustellen", "Disposition", "Abteilungen", "Gruppen"].filter((t) => s.some((x) => x.titel === t)));
    expect(s[0]).toMatchObject({ titel: "Meine Baustellen" });
    expect(s[0].zeilen.map(id)).toEqual(["bau:b_1"]);
    expect(s.find((x) => x.titel === "Abteilungen").zeilen.map((z) => z.schluessel).sort()).toEqual(["kraftstoff", "ln", "lohn"]);
    expect(s.find((x) => x.titel === "Disposition").zeilen.map(id)).toEqual(["dispo"]);
  });
  it("④ un choix rend la ligne", () => {
    const onWahl = vi.fn();
    // l'arbre d'éléments : le bouton de la ligne LN-Management, et son onClick
    const knoepfe = [];
    const lauf = (e) => { if (!e || typeof e !== "object") return; if (Array.isArray(e)) return e.forEach(lauf); if (e.props) { if (e.props["data-a"] === "w-neu") knoepfe.push(e); lauf(e.props.children); } };
    lauf(NeuNachrichtBlatt({ zeilen, onWahl }));
    expect(renderToStaticMarkup(<NeuNachrichtBlatt zeilen={zeilen} onWahl={onWahl} />)).toContain("Neue Nachricht");
    knoepfe.find((k) => k.props["data-v"] === "abt:ln").props.onClick();
    expect(onWahl).toHaveBeenCalledWith(expect.objectContaining({ art: "abt", schluessel: "ln", konvId: "a_ln_x" }));
  });
  it("⑤ le FAB ouvre la feuille", () => {
    const src = fs.readFileSync(path.resolve(import.meta.dirname, "../TeamMaB1.jsx"), "utf8");
    expect(src).toMatch(/const neu = useCallback\(\(\) => \{ if \(!nurLesen\) setNeuBlatt\(true\); \}/);
    expect(src).toMatch(/\{blattEl\}\{neuEl\}/);
  });
});
