import { render } from "./render.mjs"; import fs from "node:fs";
const K = JSON.parse(fs.readFileSync(new URL("./kapitel.json", import.meta.url)));
// [chapitre, [première légende, dernière légende]] (index à partir de 0)
const PLAN = [["k1", [0, 1]], ["k1", [4, 4]], ["k1", [6, 7]], ["k2", [1, 1]], ["k2", [4, 5]], ["k3", [0, 2]], ["k3", [4, 5]], ["k3", [10, 11]], ["k4", [0, 1]], ["k4", [5, 6]], ["k4", [8, 10]],
  ["k5", [0, 0]], ["k5", [4, 4]], ["k5", [7, 8]], ["k6", [3, 5]], ["k7", [1, 1]], ["k7", [6, 7]], ["k8", [1, 3]], ["k8", [7, 8]], ["k9", [4, 5]], ["k9", [7, 8]]];
const segmente = []; let sum = 0;
for (const [id, [a, b]] of PLAN) { const tl = JSON.parse(fs.readFileSync(new URL("./cap/" + id + "/timeline.json", import.meta.url))); const says = tl.cues.filter((c) => c.art === "say" && c.text);
  const von = Math.max(0, says[a].t - 0.25); const bis = b + 1 < says.length ? says[b + 1].t - 0.15 : tl.dauer; segmente.push({ cap: id, chip: K[id].nr + " · " + K[id].h, von, bis }); sum += bis - von;
  console.log(id, a, b, (bis - von).toFixed(1), says.slice(a, b + 1).map((s) => s.text).join(" | ").slice(0, 110)); }
console.log("Summe", sum.toFixed(1));
if (process.argv[2] === "go") await render({ marke: "Josan-App · Mitarbeiter", titel: { nr: "", h: "So nutzt du die Josan-App", p: "Die wichtigsten Handgriffe — kurz gezeigt.", sprich: "So nutzt du die Josan App. Die wichtigsten Handgriffe, kurz gezeigt." }, ende: { h: "Fragen?", p: "Schreib im *Team* an die Einsatzleitung." }, chipRechts: "Josan-App", segmente }, "/home/user/josan-app/video-ma/00-So-nutzt-du-die-Josan-App.mp4");
