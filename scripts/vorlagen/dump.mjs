import { seiteLesen } from "./_lesen.mjs";
const r = await seiteLesen(process.argv[2], 1);
console.log(r.breite + "x" + r.hoehe, r.items.length + " fragments");
for (const i of r.items) console.log(`${String(i.x).padStart(6)} ${String(i.y).padStart(6)} w=${String(i.w).padStart(5)} h=${i.h}  ${JSON.stringify(i.text)}`);
