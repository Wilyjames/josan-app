// Le flux de dessin d'une page, decode : on regarde avant de couper.
import fs from "node:fs";
import { PDFDocument, decodePDFRawStream, PDFRawStream, PDFArray } from "pdf-lib";

const pdf = await PDFDocument.load(fs.readFileSync(process.argv[2]));
const page = pdf.getPage(0);
const c = page.node.Contents();
const refs = c instanceof PDFArray ? c.asArray() : [c];
let total = 0;
let texte = "";
for (const r of refs) {
  const s = pdf.context.lookup(r);
  if (!(s instanceof PDFRawStream)) { console.log("flux non brut :", s && s.constructor.name); continue; }
  const octets = decodePDFRawStream(s).decode();
  total += octets.length;
  texte += Buffer.from(octets).toString("latin1");
}
console.log("flux(s) :", refs.length, "· octets decodes :", total);
console.log("\n--- 700 premiers caracteres ---\n" + texte.slice(0, 700));

const chaines = [...texte.matchAll(/\(((?:[^()\\]|\\.)*)\)\s*Tj/g)].map((m) => m[1]);
console.log("\n--- chaines montrees par Tj (" + chaines.length + ") ---");
console.log(chaines.slice(0, 30).map((x) => JSON.stringify(x)).join(" "));

const hex = [...texte.matchAll(/<([0-9A-Fa-f\s]+)>\s*Tj/g)].length;
const tj = [...texte.matchAll(/\]\s*TJ/g)].length;
console.log("\nchaines hexadecimales :", hex, "· tableaux TJ :", tj);
