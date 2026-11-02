// Ce que la page DESSINE : traits, cadres, couleurs. On regarde avant de couper.
import fs from "node:fs";
const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
const { OPS } = pdfjs;
const data = new Uint8Array(fs.readFileSync(process.argv[2]));
const doc = await pdfjs.getDocument({ data, useSystemFonts: true }).promise;
const page = await doc.getPage(1);
const ol = await page.getOperatorList();
const noms = {};
for (const [n, v] of Object.entries(OPS)) noms[v] = n;
const compte = {};
const couleurs = new Set();
for (let i = 0; i < ol.fnArray.length; i++) {
  const op = ol.fnArray[i];
  const nom = noms[op] || String(op);
  compte[nom] = (compte[nom] || 0) + 1;
  if (nom === "setFillRGBColor" || nom === "setStrokeRGBColor") couleurs.add(nom + " " + JSON.stringify(ol.argsArray[i]));
}
console.log("operations :", ol.fnArray.length);
console.log(Object.entries(compte).sort((a,b)=>b[1]-a[1]).slice(0,16).map(([k,v])=>k+"="+v).join("  "));
console.log("\ncouleurs posees (" + couleurs.size + ") :");
console.log([...couleurs].slice(0, 20).join("\n"));
