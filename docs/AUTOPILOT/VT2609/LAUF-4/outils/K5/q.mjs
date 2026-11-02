import { readFileSync, readdirSync } from "node:fs";
const K = new URL(".", import.meta.url).pathname;
const re = new RegExp(process.argv[2], "i");
for (const f of readdirSync(K + "torkarte")) for (const e of JSON.parse(readFileSync(K + "torkarte/" + f, "utf8")))
  if (re.test(e.deckt + " " + (e.tor || "") + " " + (e.notiz || ""))) console.log(`${e.deckt.split("|").pop()} | ${e.akteur} | ${e.tor} | ${e.aufruf || ""} | ${(e.lesen || []).map((l) => l.profil + ":" + l.schirm + ":" + l.anker).join(" ")}`);
