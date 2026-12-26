import fs from "fs";
const ed=(f,...p)=>{let t=fs.readFileSync(f,"utf8");for(const [a,b] of p){if(t.split(a).length!==2)throw new Error(f+" :: "+a.slice(0,80)+" ×"+(t.split(a).length-1));t=t.replace(a,()=>b);}fs.writeFileSync(f,t);};
{const f="src/lib/vernetzung/__tests__/stufe-v1.test.js";let t=fs.readFileSync(f,"utf8");t=t.replace(/<<<<<<< HEAD\n[\s\S]*?=======\n([\s\S]*?)>>>>>>> [^\n]*\n/,"$1");fs.writeFileSync(f,t);}
ed("src/lib/assistent/gesprochenZwilling1224.js",["export const zwillingSaetze",`/** COORD 24.12., 20:26 : « was muss ich freigeben » und « welche Abläufe hängen » haben bei manchen Profilen schon ihre eigene Liste (Belege, Prozessketten). Die kommt zuerst ;
 *  was beim Zwilling dazu wartet, steht darunter in einer Zeile (wissen/fragen/index.js). Wer « mein Ja » oder den Zwilling nennt, meint den Zwilling. → "zw-f1" | "zw-f4" | null */
export const zwillingDazu = (text) => { const t = String(text == null ? "" : text); if (/\\bmein ja\\b|zwilling|zustimmung|jumeau/i.test(t)) return null; return /^\\s*was (?:muss|soll) ich\\b.*(?:freigeben|genehmigen|bestätigen)/iu.test(t) ? "zw-f1" : /\\babl(?:äu|au|aeu)f(?:e|en)?\\b.*\\b(?:häng|haeng|hang|steh|stock|verzug|blockiert|weiter)|\\bhängt\\b.*\\babl(?:au|äu)f/iu.test(t) ? "zw-f4" : null; };
export const zwillingSaetze`]);
ed("src/lib/assistent/wissen/fragen/leser/zwilling.js",["export const ZWILLING = {",`/** Die eine Zeile unter der eigenen Liste eines Profils. Nicht gelesen : gesagt, nie « nichts ». */
export function zwillingZeile(id, q) {
  if (id === "zw-f1") {
    const A = q && q.zwAuftraege; if (!A) return "Was beim Zwilling auf dein Ja wartet, ist gerade nicht gelesen.";
    const n = summe(meine(A, "wartet_ja")); return n ? \`Beim Zwilling \${n === 1 ? "wartet" : "warten"} \${ab(A).toLowerCase()}\${zahlWort(n, "Sache", "Sachen")} auf dein Ja.\` : "Beim Zwilling wartet nichts auf dein Ja.";
  }
  const A = q && q.zwAblaeufe; if (!A) return "Die laufenden Abläufe sind gerade nicht gelesen.";
  return A.haengt ? \`Von den laufenden Abläufen \${A.haengt === 1 ? "hängt" : "hängen"} \${A.haengt}\${A.ganz ? "" : " bei dir"}.\` : \`Von den laufenden Abläufen hängt \${A.ganz ? "keiner" : "bei dir keiner"}.\`;
}
export const ZWILLING_QUELLE = Object.freeze({ "zw-f1": "zwAuftraege", "zw-f4": "zwAblaeufe" });

export const ZWILLING = {`]);
const I="src/lib/assistent/wissen/fragen/index.js";
ed(I,["  for (const [namen, muss] of [[liste(L.braucht), true], [liste(L.gern), false]])",`  const zwDazu = kontext && kontext.drole && !f.id.startsWith("zw-") && EIGENE_LISTE.has(f.id) ? zwillingDazu(f.roh || f.text) : null;   // die eigene Liste zuerst, dann eine Zeile vom Zwilling
  for (const [namen, muss] of [[liste(L.braucht), true], [[...liste(L.gern), ...(zwDazu ? [ZWILLING_QUELLE[zwDazu]] : [])], false]])`],
 ["  const jetztKarten = wasJetzt(","  if (zwDazu && a && !a.rueckfrage) a = { ...a, grenze: [a.grenze, zwillingZeile(zwDazu, q)].filter(Boolean).join(\" \") };\n  const jetztKarten = wasJetzt("],
 ["export function frageAntworten(","const EIGENE_LISTE = new Set([\"fuel-f1\", \"pro-f5\"]);\nexport function frageAntworten("]);
let t=fs.readFileSync(I,"utf8"); const i=t.lastIndexOf("\nimport "),j=t.indexOf("\n",i+1); t=t.slice(0,j)+'\nimport { zwillingDazu } from "../../gesprochenZwilling1224.js"; import { zwillingZeile, ZWILLING_QUELLE } from "./leser/zwilling.js";'+t.slice(j); fs.writeFileSync(I,t);
