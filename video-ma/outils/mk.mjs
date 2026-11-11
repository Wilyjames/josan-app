import { render } from "./render.mjs"; import fs from "node:fs";
const K = JSON.parse(fs.readFileSync(new URL("./kapitel.json", import.meta.url)));
const OUT = "/home/user/josan-app/video-ma/";
for (const id of process.argv.slice(2)) { const k = K[id];
  await render({ marke: "Josan-App · Mitarbeiter", titel: { nr: k.nr, h: k.h, p: k.p }, ende: { h: "Fragen?", p: "Schreib im *Team* an die Einsatzleitung." }, chipRechts: "Josan-App", segmente: [{ cap: id, chip: k.nr + " · " + k.h }] }, OUT + k.datei); }
