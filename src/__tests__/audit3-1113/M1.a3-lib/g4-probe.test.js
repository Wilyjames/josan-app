import { it } from "vitest";
import fs from "node:fs";
const LOG="/tmp/claude-0/-home-user-josan-app/0c00bcb9-4b96-59c8-8bbe-b5e6bf57ac2b/scratchpad/g4-log.txt";
const console={log:(...a)=>fs.appendFileSync(LOG,a.join(" ")+"\n")};
import { dispoLesen, dispoZusammenfuehren } from "../../../lib/dispoImport.js";
import { packWeek, unpackWeek } from "../../../lib/woche.js";
const kopf = (mo) => { const o = {}; [1,7,13,19,25,31,37].forEach((b,d)=>{ o[c(b,1)] = { v: new Date(2026,8,21+d), t:"d" }; o[c(b+4,1)]={v:"Gemeldet als"}; o[c(b+5,1)]={v:"Abgerechnet als"}; }); return o; };
function c(col,r){ let s="",n=col; while(n>0){const x=(n-1)%26; s=String.fromCharCode(65+x)+s; n=Math.floor((n-1)/26);} return s+r; }
const S = (o) => { const ws = {}; for (const [k,v] of Object.entries(o)) ws[k] = typeof v === "object" ? v : { v }; ws["!ref"]="A1:AP30"; return ws; };
function wb(extra) {
  const ws = S({ ...kopf(), A3:"Baustelle Nord", B3:"LN", C3:"LO", D3:"RE", E3:"07:00 - 16:00", F3:"Kunde A123456",
    G3:"Baustelle Nord", H3:"LN", I3:"LO", J3:"RE", K3:"07:00 - 16:00", L3:"Kunde A123456", ...extra });
  return { SheetNames:["21.09.26-27.09.26"], Sheets:{ "21.09.26-27.09.26": ws } };
}
const pers = (w) => w.blocks.map(b=>b.pers.map(p=>p.perDay.slice(0,2).map(x=>`${x.funktion}:${x.gemeldet}`).join(" | ")));
it("probe", () => {
  const v1 = wb({ A4:"SA", E4:"Anton Alfa", F4:"Anton Alfa", A5:"SA", E5:"Berta Beta", F5:"Berta Beta",
                  G4:"SA", K4:"Anton Alfa", L4:"Anton Alfa", G5:"SA", K5:"Berta Beta", L5:"Berta Beta" });
  const r1 = dispoLesen(v1, { von:"2026-09-21", bis:"2026-09-27" });
  const haus = unpackWeek(packWeek(dispoZusammenfuehren(null, r1.wochen[0].week)));
  console.log("nach 1:", JSON.stringify(pers(haus)), haus.tag, haus.monday);
  const v2 = wb({ A4:"SA", E4:"Anton Alfa", F4:"Anton Alfa", A5:"SA", E5:"Berta Beta", F5:"Berta Beta",
                  G4:"SIPO", K4:"Carl Gamma", L4:"Carl Gamma",
                  G5:"SA", K5:"Anton Alfa", L5:"Anton Alfa", G6:"SA", K6:"Berta Beta", L6:"Berta Beta" });
  const r2 = dispoLesen(v2, { von:"2026-09-21", bis:"2026-09-27" });
  const m = unpackWeek(packWeek(dispoZusammenfuehren(haus, r2.wochen[0].week)));
  console.log("nach 2:", JSON.stringify(pers(m)));
  // same workbook again
  const m3 = unpackWeek(packWeek(dispoZusammenfuehren(haus, r1.wochen[0].week)));
  console.log("idem:", JSON.stringify(pers(m3)));
});
it("probe2 dup in sheet", () => {
  const v = wb({ A4:"SA", E4:"Anton Alfa", F4:"Anton Alfa", A6:"SA", E6:"Anton Alfa", F6:"Anton Alfa" });
  const r = dispoLesen(v, { von:"2026-09-21", bis:"2026-09-27" });
  console.log("dup stat:", r.statistik.duplikate, JSON.stringify(r.wochen[0].zellen.filter(z=>z.duplikat).map(z=>z.adresse)));
  const m = unpackWeek(packWeek(dispoZusammenfuehren(null, r.wochen[0].week)));
  console.log("dup geschrieben:", JSON.stringify(pers(m)));
  // human correction case
  const v1 = wb({ A4:"SA", E4:"Anton Alfa", F4:"Anton Alfa", G4:"SA", K4:"Anton Alfa", L4:"Anton Alfa" });
  const r1 = dispoLesen(v1, { von:"2026-09-21", bis:"2026-09-27" });
  const haus = unpackWeek(packWeek(dispoZusammenfuehren(null, r1.wochen[0].week)));
  haus.blocks[0].pers[0].perDay[1].gemeldet = "Dora Delta"; haus.blocks[0].pers[0].perDay[1].abgerechnet = "Dora Delta";
  const m2 = unpackWeek(packWeek(dispoZusammenfuehren(haus, r1.wochen[0].week)));
  console.log("korrektur:", JSON.stringify(pers(m2)));
});
import { weekEinsaetze } from "../../../lib/woche.js";
import { berechneLohnMonat } from "../../../modules/lohn/logic.js";
it("probe3 lohn", () => {
  const v1 = wb({ A4:"SA", E4:"Anton Alfa", F4:"Anton Alfa", A5:"SA", E5:"Berta Beta", F5:"Berta Beta",
                  G4:"SA", K4:"Anton Alfa", L4:"Anton Alfa", G5:"SA", K5:"Berta Beta", L5:"Berta Beta" });
  const v2 = wb({ A4:"SA", E4:"Anton Alfa", F4:"Anton Alfa", A5:"SA", E5:"Berta Beta", F5:"Berta Beta",
                  G4:"SIPO", K4:"Carl Gamma", L4:"Carl Gamma",
                  G5:"SA", K5:"Anton Alfa", L5:"Anton Alfa", G6:"SA", K6:"Berta Beta", L6:"Berta Beta" });
  const F = { von:"2026-09-21", bis:"2026-09-27" };
  const haus = unpackWeek(packWeek(dispoZusammenfuehren(null, dispoLesen(v1,F).wochen[0].week)));
  const m = unpackWeek(packWeek(dispoZusammenfuehren(haus, dispoLesen(v2,F).wochen[0].week)));
  for (const [lbl, w] of [["vorher", haus], ["nachher", m]]) {
    const es = weekEinsaetze(w).map(e => ({ ...e, date: new Date(2026, 8, 21 + e.tag), monday: w.monday, wi: 0 }));
    console.log(lbl, "einsaetze Anton:", es.filter(e=>e.name==="Anton Alfa").length);
    try { const res = berechneLohnMonat({ einsaetze: es, sd: { mitarbeiter: [{ id:"m1", name:"Anton Alfa" }] }, konfig: {}, monat: "2026-09" });
      const rows = res.rows || res.zeilen || res; const a = (Array.isArray(rows)?rows:Object.values(rows)).find(r=>r && r.name==="Anton Alfa");
      console.log(lbl, "lohn Anton:", a && JSON.stringify({ count:a.count, netMin:a.netMin, einsatzStd:a.einsatzStd }));
    } catch (e) { console.log("lohn err", e.message); }
  }
});
