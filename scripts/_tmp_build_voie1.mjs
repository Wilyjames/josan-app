import { mitSchleuse } from "../moteur/schleuse.mjs";
import { execSync } from "node:child_process";

const r = await mitSchleuse("MESS", "voie1-s10-s12-build", async () => {
  console.log("MESS pris — build en cours...");
  execSync("npm run build", { cwd: process.cwd(), stdio: "inherit" });
  return "build fini";
});
console.log(JSON.stringify({ genommen: r.genommen, wert: r.wert, grund: r.grund }, null, 2));
