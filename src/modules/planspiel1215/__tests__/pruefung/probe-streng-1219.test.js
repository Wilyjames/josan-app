// ============================================================
//  ROUGES · 19.12.2026 (COORD) — app-pruefung ④ strict : une phrase de Probe « Die Steuerung konnte nicht geladen werden. »
//  était comptée « nichts wird gespeichert » (OK) : FAUX VERT du banc. Désormais « nicht geladen|konnte nicht » = la Probe n'a
//  rien pu essayer → la ligne va dans ohneBlock (« Probe ohne Steuerung ») et ④ est ROUGE.
//   ① la fonction pure probeSatzUrteil (kaputt / nein / ok) ; contre-épreuve : l'ancien filtre disait OK sur cette phrase ;
//   ② le même code dans la page (vorspann → window.__B.probeUrteil), évalué hors navigateur ;
//   ③ la tournée (stellenO5) classe la phrase par __B.probeUrteil, pousse « kaputt » dans ohneBlock, et ④ compte ohneBlock.
//  Phrases INVENTÉES ou reprises des textes de l'app (STEUERUNG_TEXT.gelesen_nicht).
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { probeSatzUrteil, PROBE_KAPUTT, vorspann, VERBOTEN, CODE } from "../../../../../scripts/planspiel-1215/app-pruefen.mjs";
import { STEUERUNG_TEXT } from "../../../tagesbericht/netzSteuerung.js";

const QUELLE = fs.readFileSync(path.resolve(__dirname, "../../../../../scripts/planspiel-1215/app-pruefen.mjs"), "utf8");
const ALT = (t) => (/nicht gespeichert|nicht möglich|Bitte/i.test(t) && !/nichts wird gespeichert/.test(t) ? "nein" : "ok");   // le filtre d'avant, mot pour mot
const FAELLE = [
  [STEUERUNG_TEXT.gelesen_nicht, "kaputt"],
  ["Die Einstufung konnte nicht geladen werden.", "kaputt"],
  ["Der Verlauf konnte nicht gelesen werden.", "kaputt"],
  ["Probe · nichts wird gespeichert: Bahnhof 3 97 % → 98 %", "ok"],
  ["Probe · nichts wird gespeichert: Standard der App → 1 Werktag", "ok"],
  ["Nicht möglich: das stellen nur die Geschäftsführung.", "nein"],
  ["Bitte erst einen Grund schreiben.", "nein"],
  ["Prüfstand: nicht gespeichert.", "nein"],
];

describe("app-pruefung ④ strict : « nicht geladen|konnte nicht » n'est pas une Probe", () => {
  it("① probeSatzUrteil ; contre-épreuve : l'ancien filtre disait OK (faux vert)", () => {
    expect(PROBE_KAPUTT).toBe("nicht geladen|konnte nicht");
    for (const [t, soll] of FAELLE) expect(probeSatzUrteil(t), t).toBe(soll);
    expect(STEUERUNG_TEXT.gelesen_nicht).toBe("Die Steuerung konnte nicht geladen werden.");
    expect(ALT(STEUERUNG_TEXT.gelesen_nicht)).toBe("ok");                       // ce que le banc comptait avant
    for (const [t, soll] of FAELLE) if (soll !== "kaputt") expect(ALT(t), t).toBe(soll);   // rien d'autre ne change
    expect(probeSatzUrteil(undefined)).toBe("ok"); expect(probeSatzUrteil("")).toBe("ok");
  });

  it("② le même code dans la page : window.__B.probeUrteil", () => {
    const window = {};
    new Function("window", vorspann(VERBOTEN, CODE))(window);
    expect(typeof window.__B.probeUrteil).toBe("function");
    for (const [t, soll] of FAELLE) expect(window.__B.probeUrteil(t), t).toBe(soll);
  });

  it("③ la tournée : __B.probeUrteil classe la phrase, « kaputt » → ohneBlock, et ④ compte ohneBlock", () => {
    const zeile = QUELLE.split("\n").find((l) => l.includes("aus.probeNein += 1") && l.includes("aus.probeOffen += 1"));
    expect(zeile).toBeTruthy();
    expect(zeile).toContain("u = __B.probeUrteil(t)");
    expect(zeile).toContain('if (u === "kaputt") aus.ohneBlock.push(`Probe ohne Steuerung');
    expect(zeile).not.toMatch(/if \(\/nicht gespeichert\|nicht möglich\|Bitte\/i\.test\(t\)/);   // l'ancien filtre n'est plus dans la tournée O5
    expect(QUELLE).toMatch(/p\(st\.ohneBlock\.length \+ offenP\.length === 0, `\$\{g\} · Chaque ligne réglable/);
  });
});
