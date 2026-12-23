// 23.12.2026 — « Woche kopieren » / « Woche anlegen » : la semaine neuve reste ouverte.
// Avant : setWi visait la semaine neuve, puis l'effet qui ré-ancre relisait ce numéro dans
// l'ANCIENNE liste → retour à la semaine d'aujourd'hui (KW 1 copiée, KW 52 affichée).
// Les lignes d'App.jsx sont jouées telles quelles dans un vrai composant React.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import React, { act, useState, useEffect, useRef, useCallback } from "react";
import { createRoot } from "react-dom/client";
import { wocheNeuVerankern } from "../../lib/ladeplan.js";
import { weekTagFor } from "../../lib/dates.js";

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
// Le composant ne rend rien : React n'a besoin que d'un conteneur vide, sans DOM.
globalThis.window ??= globalThis; globalThis.HTMLIFrameElement ??= class {};
const behaelter = () => { const k = { nodeType: 1, nodeName: "DIV", tagName: "DIV", namespaceURI: "http://www.w3.org/1999/xhtml", addEventListener() {}, removeEventListener() {}, textContent: "", firstChild: null, lastChild: null };
  k.ownerDocument = { nodeType: 9, addEventListener() {}, defaultView: globalThis, activeElement: null }; return k; };
const Z = readFileSync("src/legacy/App.jsx", "utf8").split("\n");
const eine = (re) => { const t = Z.filter((z) => re.test(z)); expect(t.length, String(re)).toBe(1); return t[0].trim(); };
const zustand = eine(/^ {2}const\[wi,setWi/);
const effekt = eine(/wocheNeuVerankern\(vor,nach,i\)/).match(/useEffect\(\(\)=>\{const nach=.*$/)[0];
const kopieSetzt = eine(/^ {4}(verankerRef\.current=weeks;)?setWi\(weeks\.findIndex\(x=>x\.tag===tag\)/);
const anlegenSetzt = eine(/^ {6}(verankerRef\.current=weeks;)?setWi\(weeks\.findIndex\(x=>x\.tag===w\.tag\)/).split("return nd")[0];
const importSetzt = eine(/setData\(nd\);const t=weekIndexForDate\(nd,today0\(\)\);(verankerRef\.current=nd\.weeks;)?setWi/);

const woche = (j, m, t) => { const d = new Date(j, m - 1, t); return { tag: weekTagFor(d), monday: d.toISOString(), blocks: [] }; };
const W51 = woche(2026, 12, 14), W52 = woche(2026, 12, 21), W53 = woche(2026, 12, 28), W1 = woche(2027, 1, 4), W2 = woche(2027, 1, 11);
const sorte = (l) => [...l].sort((a, b) => a.monday.localeCompare(b.monday));

const App = new Function("useState", "useEffect", "useRef", "useCallback", "wocheNeuVerankern", "aus", `
  return function App({start,wo}){
    const[data,setData]=useState({weeks:start}); ${zustand} const verankerRef=useRef(null);
    useEffect(()=>{setWi(wo);},[]); ${effekt}
    aus.tag=(data.weeks[wi]||{}).tag;
    aus.geh=(i)=>setWi(i);
    aus.neu=(w,art)=>setData(d=>{const weeks=[...d.weeks,w].sort((a,b)=>a.monday.localeCompare(b.monday));const tag=w.tag;
      if(art==="kopie"){${kopieSetzt}}else if(art==="anlegen"){${anlegenSetzt}} return {...d,weeks};});
    aus.import=(weeks,heute)=>{const nd={weeks};const today0=()=>0;const weekIndexForDate=(x)=>x.weeks.findIndex(w=>w.tag===heute);${importSetzt}};
    return null;}`);

async function auf(start, wo) {
  const aus = {}; const K = App(useState, useEffect, useRef, useCallback, (a, b, i) => wocheNeuVerankern(a, b, i, new Date(2026, 11, 21, 8)), aus);
  const root = createRoot(behaelter());
  await act(async () => root.render(<K start={start} wo={wo} />));
  return { aus, tue: (f) => act(async () => f()) };
}

describe("die neue Woche bleibt offen", () => {
  it.each(["kopie", "anlegen"])("%s ans Ende : KW 53 → KW 1/2027 wird gezeigt", async (art) => {
    const { aus, tue } = await auf([W51, W52, W53], 2);
    await tue(() => aus.neu(W1, art));
    expect(aus.tag).toBe(W1.tag);
  });
  it.each(["kopie", "anlegen"])("%s in eine Lücke : nicht die Woche danach", async (art) => {
    const { aus, tue } = await auf([W51, W52, W53, W2], 2);
    await tue(() => aus.neu(W1, art));
    expect(aus.tag).toBe(W1.tag);
  });
  it("anlegen genau an der offenen Stelle : die neue, nicht die alte", async () => {
    const { aus, tue } = await auf([W51, W52, W2], 2);
    await tue(() => aus.neu(W53, "anlegen"));
    expect(aus.tag).toBe(W53.tag);
  });
  it("Excel-Import mit einer früheren Woche : die Woche von heute", async () => {
    const { aus, tue } = await auf([W52, W53, W1], 2);
    await tue(() => aus.import(sorte([W51, W52, W53, W1]), W52.tag));
    expect(aus.tag).toBe(W52.tag);
  });
  it("Gegenprobe : kommt eine Woche von anderswo dazu, bleibt die offene stehen", async () => {
    const { aus, tue } = await auf([W52, W53, W1], 1);
    await tue(() => aus.neu(W51, "fremd"));
    expect(aus.tag).toBe(W53.tag);
    await tue(() => aus.geh(3));
    expect(aus.tag).toBe(W1.tag);
  });
});
