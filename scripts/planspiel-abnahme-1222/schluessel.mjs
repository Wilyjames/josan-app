// Toutes les clés *_1222 (planspiel, perf, fix …) nommées dans le code : le banc montre l'app telle qu'elle sera une fois le train allumé.
import { execFileSync } from "node:child_process";
export const SCHLUESSEL_1222 = [...new Set(execFileSync("git", ["grep", "-hoE", "[a-z][a-z0-9]*:[a-z_0-9]+_1222", "--", "src/*.js", "src/*.jsx"], { encoding: "utf8" }).split("\n").filter(Boolean))].sort();
