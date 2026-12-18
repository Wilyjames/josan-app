// PLANSPIEL-3 · aide des bancs LOT 5 (nom en « _ » : pas un banc).
import fs from "node:fs";
import path from "node:path";
import { expect } from "vitest";
export const VERTRAG = ["domaene", "titel", "stand", "objekte", "links", "ablaeufe", "signale", "gesten", "nichtGelesen"];
export function quellePur(datei) {
  const src = fs.readFileSync(path.resolve(__dirname, "..", datei), "utf8");
  for (const i of [...src.matchAll(/from\s+"([^"]+)"/g)].map((m) => m[1])) expect(i, i).not.toMatch(/react|supabase|backendFlag|(^|\/)lohn|AbwesenheitenView|vertretungQuelle|woche\.js|leserRpc/i);
  expect(src).not.toMatch(/\bfetch\(|localStorage|new Date\(\)|Date\.now\(/);
}
/** Ce qui vient des DONNÉES (les libellés du catalogue — ablaeufe, gesten — sont du code de l'app, pas des faits). */
export const daten = (r) => JSON.stringify({ objekte: r.objekte, links: r.links, signale: r.signale, namen: r.namen, stand: r.stand });
