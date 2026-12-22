// Toutes les clés planspiel:*_1222 nommées dans le code : le banc montre l'app telle qu'elle sera une fois le train allumé.
import { execFileSync } from "node:child_process";
export const SCHLUESSEL_1222 = [...new Set(execFileSync("git", ["grep", "-hoE", "planspiel:[a-z_0-9]+_1222", "--", "src/*.js", "src/*.jsx"], { encoding: "utf8" }).split("\n").filter(Boolean))].sort();
