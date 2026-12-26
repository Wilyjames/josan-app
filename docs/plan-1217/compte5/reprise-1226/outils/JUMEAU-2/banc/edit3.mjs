import fs from "fs";const f="src/lib/assistent/gesprochen.js";let t=fs.readFileSync(f,"utf8");
const a='const f = kern.replace(re, neu).replace(/\\s+/g, " ").trim(); return f.startsWith("⇢") ?';if(t.split(a).length!==2)throw 1;
t=t.replace(a,()=>'const f = kern.replace(re, neu).replace(/\\s+/g, " ").trim(); if (/^⇢zw-f[14]\\b/.test(f) && istSieben(drole) && zwillingDazu(kern)) { const s = siebenFrage(satz, woerter, drole); if (EIGENE_LISTE.test(s)) return s; } return f.startsWith("⇢") ?');
t=t.replace("/** La phrase parlée → la phrase écrite.",()=>"/** Kraftstoff (Belege) und Projektmanager (Prozessketten) haben zu diesen Sätzen ihre eigene Liste ; die Zeile vom Zwilling kommt darunter. */\nconst EIGENE_LISTE = /^⇢(?:fuel-f1|pro-f5)\\b/;\n/** La phrase parlée → la phrase écrite.");
t=t.replace('import { mehrFragen,',()=>'import { zwillingDazu } from "./gesprochenZwilling1224.js"; import { mehrFragen,');fs.writeFileSync(f,t);
