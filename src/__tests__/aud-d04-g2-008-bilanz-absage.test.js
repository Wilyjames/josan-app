// ============================================================
//  AUD-D04-G2-008 (04.11.2026, suite) — LA WOCHENBILANZ CLASSE LE REFUS À PART.
//  Constat (g2) : « 118:30 NETTO-STUNDEN » comptait 8:00 pour m03, qui avait
//  REFUSÉ sa Schicht (conf2 « abgelehnt ») ; rien ne le distinguait.
//   ① computeWeek(…, { ausser }) n'additionne pas une Schicht exclue ;
//   ② la Bilanz exclut le refus (statusMap de useBestaetigung) des heures et des
//     listes, et le COMPTE à part (« Abgelehnt (nicht gezählt) »).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { computeWeek, weekEinsaetze } from "../lib/woche.js";

const APP = readFileSync(new URL("../legacy/App.jsx", import.meta.url), "utf8");
const tag = (o) => ({ gemeldet: "", abgerechnet: "", funktion: "", ...o });
const leer = () => tag({});
const WEEK = { tag: "02.11-08.11.26", monday: new Date(2026, 10, 2), blocks: [{
  titles: ["", "", "B1", "", "", "", ""], addr: "",
  days: Array.from({ length: 7 }, (_, d) => ({ uhrzeit: d === 2 ? "07:00-15:30" : "", status: "", ln: "", re: "" })),
  pers: [
    { perDay: Array.from({ length: 7 }, (_, d) => (d === 2 ? tag({ gemeldet: "Anna Muster", funktion: "100 SI" }) : leer())) },
    { perDay: Array.from({ length: 7 }, (_, d) => (d === 2 ? tag({ gemeldet: "Bernd Beispiel", funktion: "175 SA W" }) : leer())) },
  ] }] };

describe("AUD-D04-G2-008 — refus à part dans la Bilanz", () => {
  it("① une Schicht exclue n'ajoute pas d'heures", () => {
    const E = weekEinsaetze(WEEK);
    const voll = computeWeek(WEEK, (e) => e.ab || e.gm, { basis: "geplant" });
    const bernd = E.find((e) => e.name === "Bernd Beispiel");
    const ohne = computeWeek(WEEK, (e) => e.ab || e.gm, { basis: "geplant", ausser: (e) => e.id === (bernd && bernd.id) });
    expect(voll.schichten).toBe(2);
    expect(ohne.schichten).toBe(1);
    expect(ohne.net).toBeLessThan(voll.net);
  });
  it("② la Bilanz lit les refus et les compte à part", () => {
    expect(APP).toContain('const bstB=useBestaetigung(week);const abgB=useMemo(()=>{const m=bstB.statusMap;return(e)=>!!(m&&e&&(m.get(e.id)||{}).st==="abgelehnt");},[bstB.statusMap]);const abwP=useMemo(()=>(e)=>abwP0(e)||abgB(e),[abwP0,abgB]);');
    expect(APP).toContain("ausser:abwP}),[week,abwP])");
    expect(APP).toContain('{abgelehntN>0&&<Kpi l="Abgelehnt (nicht gezählt)" v={abgelehntN} c={C.red} {...zk("n","abgelehnt",true)}/>}');
  });
});
