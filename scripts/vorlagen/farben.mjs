// Chaque texte de la page, avec la COULEUR active au moment ou il est ecrit.
// But : savoir si l'exemple se distingue du formulaire par la couleur seule.
import fs from "node:fs";
const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
const { OPS } = pdfjs;

const data = new Uint8Array(fs.readFileSync(process.argv[2]));
const doc = await pdfjs.getDocument({ data, useSystemFonts: true }).promise;
const page = await doc.getPage(1);
const ol = await page.getOperatorList();

let remplissage = "?";
const parCouleur = new Map();
for (let i = 0; i < ol.fnArray.length; i++) {
  const op = ol.fnArray[i];
  if (op === OPS.setFillRGBColor) remplissage = String(ol.argsArray[i][0]);
  if (op === OPS.showText || op === OPS.showSpacedText) {
    const args = ol.argsArray[i][0] || [];
    const mot = args.map((g) => (g && typeof g === "object" && "unicode" in g ? g.unicode : "")).join("").trim();
    if (!mot) continue;
    if (!parCouleur.has(remplissage)) parCouleur.set(remplissage, []);
    parCouleur.get(remplissage).push(mot);
  }
}
for (const [c, mots] of [...parCouleur].sort((a, b) => b[1].length - a[1].length)) {
  console.log("\n=== " + c + " === " + mots.length + " fragments");
  console.log("   " + mots.slice(0, 18).map((x) => JSON.stringify(x)).join(" "));
}
