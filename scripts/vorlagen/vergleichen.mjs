// Ce que la page 1 d'un gabarit porte EN PLUS du formulaire nu : l'exemple.
import { seiteLesen } from "./_lesen.mjs";
const [gabarit, nu] = process.argv.slice(2);
const a = await seiteLesen(gabarit, 1);
const b = await seiteLesen(nu, 1);
const nuTexte = new Map();
for (const i of b.items) nuTexte.set(i.text, (nuTexte.get(i.text) || 0) + 1);
const enPlus = [];
for (const i of a.items) {
  const n = nuTexte.get(i.text) || 0;
  if (n > 0) nuTexte.set(i.text, n - 1); else enPlus.push(i);
}
console.log("gabarit :", a.items.length, "fragments ·", a.breite + "x" + a.hoehe, "·", a.seiten, "pages");
console.log("nu      :", b.items.length, "fragments ·", b.breite + "x" + b.hoehe);
console.log("\nEN PLUS dans le gabarit (" + enPlus.length + ") = exemple + numeros :");
console.log(enPlus.map((i) => i.text + "@" + i.x + "," + i.y).join("  |  ").slice(0, 2000));
