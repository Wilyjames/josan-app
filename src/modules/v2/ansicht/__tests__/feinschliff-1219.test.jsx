// ============================================================
//  css:v2_feinschliff_1219 (19.12.2026, ordre n°36, K-CSS) — banc AUS = octet, sans empreinte ni sha figés.
//  « Avant » calculé AU RUNTIME : Teile.jsx rechargé avec feinschliff1219.js remplacé par une identité (feinDazu → ""),
//  c.-à-d. V2Stil tel qu'il était sans ce lot, sur la même carte (echte_daten et cibles AN/AUS croisés).
//  ① AUS (absente, « aus », « AN », true, "", carte illisible) : V2Stil rendu == avant, à l'octet.
//  ② AN : avant + FEIN_CSS à la fin, une fois ; 0 px hors 1px, 0 lookbehind, tailles par var(--fs-*) seulement.
//  ③ contre-épreuve : AN ≠ avant ; un feinDazu qui rend un seul espace AUS est vu.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { V2Stil } from "../Teile.jsx";
import { V2_FEINSCHLIFF, FEIN_CSS, FEIN_REGELN, SEITE, TITEL_SCOPE, feinDazu, feinschliffAn } from "../feinschliff1219.js";
import fs from "node:fs";
import path from "node:path";

const ECHT = "concept:v2_echte_daten_1217";
const CIBLES = "fix:v2_r2_cibles_1219";
const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => { schalterLeserSetzen(null); vi.doUnmock("../feinschliff1219.js"); vi.resetModules(); });

/** V2Stil SANS le lot : Teile.jsx relu avec un feinDazu identité (rend ""), même carte. */
async function vorherStil(ersatz = () => "") {
  vi.resetModules();
  vi.doMock("../feinschliff1219.js", () => ({ feinDazu: ersatz }));
  const { V2Stil: alt } = await import("../Teile.jsx");
  const { schalterLeserSetzen: setzen } = await import("../../../../lib/schalterKarte.js");
  return { alt, setzen };
}

const KOMBIS = [[false, false], [true, false], [false, true], [true, true]];

describe("① AUS : à l'octet (avant calculé au runtime)", () => {
  for (const [n, wert] of [["absente", undefined], ["aus", "aus"], ["AN", "AN"], ["true", true], ["vide", ""]]) {
    for (const [echt, cibles] of KOMBIS) {
      it(`${n} · echte_daten ${echt ? "AN" : "AUS"} · cibles ${cibles ? "AN" : "AUS"}`, async () => {
        const k = { ...(echt ? { [ECHT]: "an" } : {}), ...(cibles ? { [CIBLES]: "an" } : {}), ...(wert === undefined ? {} : { [V2_FEINSCHLIFF]: wert }) };
        karte(k);
        expect(feinschliffAn()).toBe(false);
        expect(feinDazu()).toBe("");
        const jetzt = r(h(V2Stil));
        const { alt, setzen } = await vorherStil();
        setzen(() => k);
        expect(jetzt).toBe(r(h(alt)));
      });
    }
  }
  it("carte illisible → AUS", () => { schalterLeserSetzen(() => { throw new Error("kaputt"); }); expect(feinDazu()).toBe(""); });
});

describe("② AN", () => {
  for (const [echt, cibles] of KOMBIS) {
    it(`avant + FEIN_CSS à la fin, une fois · echte ${echt} · cibles ${cibles}`, async () => {
      const k = { [V2_FEINSCHLIFF]: "an", ...(echt ? { [ECHT]: "an" } : {}), ...(cibles ? { [CIBLES]: "an" } : {}) };
      karte(k);
      const jetzt = r(h(V2Stil));
      const { alt, setzen } = await vorherStil();
      setzen(() => k);
      const vorher = r(h(alt));
      expect(jetzt).not.toBe(vorher);
      expect(jetzt.replace(FEIN_CSS.replace(/"/g, "&quot;"), "").replace(FEIN_CSS, "")).toBe(vorher);
      expect(jetzt.split("Mein digitaler Zwilling").length).toBe(2); expect(FEIN_CSS).not.toContain("tagesberichte_team");
    });
  }
  it("règles du lot : 0 px hors 1px, 0 lookbehind, 0 <select>, tailles par var(--fs-*)", () => {
    expect(FEIN_CSS.match(/(?:^|[^\d.])(?:[02-9]|1\d|\d{2,})px/g)).toBeNull();
    expect(FEIN_CSS).not.toMatch(/\(\?<[=!]/);
    expect(FEIN_CSS).not.toMatch(/select/i);
    for (const m of FEIN_CSS.matchAll(/font-size:([^;}]+)/g)) expect(m[1]).toMatch(/^var\(--fs-[a-z0-9]+\)$/);
  });
});

describe("③ contre-épreuve", () => {
  it("un feinDazu qui rend un espace avec la clé AUS est détecté", async () => {
    karte({});
    const jetzt = r(h(V2Stil));
    const { alt, setzen } = await vorherStil(() => " ");
    setzen(() => ({}));
    expect(r(h(alt))).not.toBe(jetzt);
  });
  it("la clé AN change le rendu", () => {
    karte({});
    const aus = r(h(V2Stil));
    karte({ [V2_FEINSCHLIFF]: "an" });
    expect(r(h(V2Stil))).not.toBe(aus);
  });
});

// ④ PORTÉE (K-REVUE-2 D-1) : une règle qui ne commence pas par `.v2e` (ni `@container v2e`) ne vaut que sur un écran V2 de la
//    liste fermée (SEITE, éventuellement précédé de `html` / `html[data-tel-premium]`) ou, pour le titre D9, sous TITEL_SCOPE.
function selektoren(regel) {
  const innen = regel.startsWith("@") ? regel.slice(regel.indexOf("{") + 1, regel.lastIndexOf("}")) : regel;
  const out = [];
  for (const m of innen.matchAll(/([^{}]+)\{[^{}]*\}/g)) {
    let tief = 0, start = 0; const t = m[1].trim();
    for (let i = 0; i < t.length; i += 1) { if (t[i] === "(") tief += 1; else if (t[i] === ")") tief -= 1; else if (t[i] === "," && tief === 0) { out.push(t.slice(start, i).trim()); start = i + 1; } }
    out.push(t.slice(start).trim());
  }
  return out;
}
export function ohneScope(regeln) {
  const erlaubt = [SEITE, `html ${SEITE}`, `html[data-tel-premium] ${SEITE}`, TITEL_SCOPE];
  const schlecht = [];
  for (const r of regeln) {
    const karte = r.startsWith(".v2e") || r.startsWith("@container v2e");
    for (const sel of selektoren(r)) {
      const ok = karte ? sel.startsWith(".v2e") : erlaubt.some((e) => sel.startsWith(e));
      if (!ok) schlecht.push(sel);
    }
  }
  return schlecht;
}
describe("④ portée des règles de page", () => {
  it("chaque règle hors carte porte la portée fermée (lage, mein_zwilling ; sans .maapp ni Planspiel)", () => {
    expect(FEIN_REGELN.join("")).toBe(FEIN_CSS);
    expect(selektoren(FEIN_REGELN.join("")).length).toBeGreaterThan(0);
    expect(FEIN_REGELN.reduce((n, r) => n + selektoren(r).length, 0)).toBeGreaterThan(13);
    expect(ohneScope(FEIN_REGELN)).toEqual([]);
    expect(SEITE).toContain(":not(:has(.maapp))"); expect(SEITE).toContain(":not(:has([data-ps-tor=planspiel]))");
    expect(TITEL_SCOPE).toContain(":not(:has(.maapp))"); expect(TITEL_SCOPE).toContain(":not(:has([data-ps-tor=planspiel]))");
  });
  it("contre-épreuve : une règle de page sans portée, ou une carte mêlée à la page, est rouge", () => {
    expect(ohneScope([...FEIN_REGELN, "body:has(.v2e-karte) .content{padding:0}"])).toEqual(["body:has(.v2e-karte) .content"]);
    expect(ohneScope([".v2e x,body .content{color:red}"])).toEqual(["body .content"]);
    expect(ohneScope(["@media (max-width:38.75rem){body:has(.v2e-karte) .jd-knopf{bottom:0}}"])).toEqual(["body:has(.v2e-karte) .jd-knopf"]);
  });
});

// ⑤ LISTE FERMÉE des compléments de Teile.jsx : l'import de feinDazu et « + feinDazu() » dans V2Stil, chacun 1 fois. Ce qui suit
//    feinDazu() n'est pas figé (un lot qui s'ajoute APRÈS lui, ex. css:v2_ohne_marke_1219, ne doit pas rougir ce banc) ; mais l'ORDRE
//    compte : la règle D1+D2 de FEIN_CSS et celle de ohneDazu() ont le même sélecteur, la dernière gagne → ohneDazu() reste APRÈS feinDazu().
export function feinOrdnung(quelle) {
  const f = quelle.indexOf("+ feinDazu()"); const o = quelle.indexOf("ohneDazu()");
  return o < 0 || f < o;
}
describe("⑤ Teile.jsx : compléments du lot", () => {
  it("exactement les 2 blocs, une fois chacun ; ohneDazu() (si présent) vient après feinDazu()", () => {
    const quelle = fs.readFileSync(path.resolve(__dirname, "../Teile.jsx"), "utf8");
    const BLOECKE = ['import { feinDazu } from "./feinschliff1219.js";', "+ feinDazu()"];
    for (const b of BLOECKE) expect(quelle.split(b).length - 1).toBe(1);
    expect(quelle.split("feinDazu").length - 1).toBe(2);
    expect(quelle.split("feinschliff1219").length - 1).toBe(1);
    expect(feinOrdnung(quelle)).toBe(true);
  });
  it("contre-épreuve : l'ordre inversé (ohneDazu() avant feinDazu()) est ROUGE", () => {
    const quelle = fs.readFileSync(path.resolve(__dirname, "../Teile.jsx"), "utf8");
    const umgekehrt = quelle.replace("+ feinDazu() + ohneDazu()", "+ ohneDazu() + feinDazu()");
    expect(umgekehrt).not.toBe(quelle);
    expect(feinOrdnung(umgekehrt)).toBe(false);
    expect(feinOrdnung("x + feinDazu()")).toBe(true);
  });
});
