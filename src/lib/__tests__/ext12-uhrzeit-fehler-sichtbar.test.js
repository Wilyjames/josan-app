// ============================================================
//  EXT-12 · Wochenplan — le format d'Uhrzeit faux se LIT au champ (28.10.2026).
//
//  Koordinator → EXT-12 (03:14Z) : « den Uhrzeit-Formatfehler als sichtbaren
//  Text direkt am Feld zeigen (nicht nur im title), auch auf 390 px lesbar ».
//  Le champ « Uhrzeit » du Kasten se bordait de rouge et ne disait POURQUOI
//  que dans son `title` — qu'aucun doigt n'ouvre. Sur le téléphone, on voyait
//  un cadre rouge sans phrase, et la Schicht comptait 0 heure (Lohn/Statistik).
//
//  ① le texte est rendu DANS la case du champ (k2-feld), seulement quand le
//    format est faux ;
//  ② le juge `ok` est celui du cadre rouge, inchangé (aucun résultat ne bouge) ;
//  ③ pure Anzeige : rien n'est écrit, rien n'est bloqué ;
//  ④ le texte se replie dans la colonne étroite (390 px : deux cases par
//    ligne) — classe `hint rot` de la maison, pas de largeur fixe.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";

const APP = readFileSync(path.resolve(process.cwd(), "src/legacy/App.jsx"), "utf8");
const Z = APP.split("\n");
const anker = Z.findIndex((l) => l.includes('ankerName="kasten-uhrzeit"'));
// le bloc du champ : de la ligne du juge `ok` à la fin de l'IIFE
const debut = (() => { let i = anker; while (i > 0 && !Z[i].includes("const ok=")) i--; return i; })();
const fin = (() => { let i = anker; while (i < Z.length && !Z[i].includes("})()}")) i++; return i; })();
const BLOC = Z.slice(debut, fin + 1).join("\n");

describe("EXT-12 · Uhrzeit-Formatfehler sichtbar am Feld", () => {
  it("le bloc du champ est trouvé", () => {
    expect(anker).toBeGreaterThan(0);
    expect(fin - debut).toBeLessThan(20);
  });

  it("① un texte visible, conditionné au format faux, dans la case k2-feld", () => {
    const m = BLOC.match(/\{!ok&&<span className="hint rot k2-feld-fehler"[^>]*>([^<]*)<\/span>\}<\/span>;\}\)\(\)\}/);
    expect(m, "texte d'erreur rendu au champ, avant la fermeture de k2-feld").toBeTruthy();
    expect(m[1]).toMatch(/tt\("Format 07:00-15:00/);
  });

  it("② le juge et le cadre rouge sont inchangés", () => {
    expect(BLOC).toContain("const ok=!clean(D.uhrzeit)||(m=>!!m&&+m[1]<24&&+m[2]<60&&((+m[3]<24&&+m[4]<60)||(+m[3]===24&&+m[4]===0))&&!(+m[1]===+m[3]&&+m[2]===+m[4]))(/^\\s*(\\d{1,2})[:.](\\d{2})\\s*[-–]\\s*(\\d{1,2})[:.](\\d{2})\\s*$/.exec(String(D.uhrzeit||\"\").replace(/[\\s(,/]+(?:ohne\\s*pause|p(?:ause)?\\s*[:=]?\\s*0+\\s*(?:min\\.?|[\\'′])?)\\s*\\)?\\s*$/i,\"\")));");   // hotfix 13.11 lohn ohne Pause, décision M4 (b) …hzvj : épingle réécrite DÉCLARÉE (le juge lit l heure sans le marqueur « ohne Pause / P0 »)
    expect(BLOC).toContain("style={ok?undefined:{borderColor:C.red,boxShadow:`0 0 0 2px ${C.red}33`}}");
    expect(BLOC).toContain('onCommit={(v)=>setDay(bi,d,"uhrzeit",v)}');
  });

  it("③ reine Anzeige : aucun geste dans le texte", () => {
    const i = BLOC.indexOf("{!ok&&");
    expect(i).toBeGreaterThan(-1);
    expect(BLOC.slice(i)).not.toMatch(/setDay\(|\bmut\(|updateWeek|onClick|onChange|data-anker/);
  });

  it("④ lisible à 390 px : pas de largeur fixe, le texte se replie", () => {
    const i = BLOC.indexOf("{!ok&&");
    const span = BLOC.slice(i, BLOC.indexOf("</span>", i));
    expect(span).not.toMatch(/width|whiteSpace|nowrap|ellipsis/);
  });
});
