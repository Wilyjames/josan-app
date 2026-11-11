#!/usr/bin/env node
// M2.p-verw-f — reconnaissance : pour un rôle et une taille, structure de la navigation (texte brut).
import { sitzung, navPunkte } from "./verw-f-lib.mjs";
const [rolle = "material", breite = "1440"] = process.argv.slice(2);
const s = await sitzung(rolle, Number(breite));
console.log("URL", s.page.url());
console.log(JSON.stringify(await navPunkte(s.page), null, 0));
console.log((await s.page.evaluate(() => document.body.innerText)).slice(0, 2500));
console.log("fremd", s.fremd.length, [...new Set(s.fremd)].slice(0, 5), "konsole", s.konsole.slice(0, 5), "fehler", s.fehler.slice(0, 5));
console.log("4xx", s.reqs.filter((r) => r.st >= 400).map((r) => r.st + " " + r.m + " " + r.p + " " + r.body.slice(0, 120)).slice(0, 10));
if (process.argv[4]) await s.page.screenshot({ path: process.argv[4] });
await s.zu();
