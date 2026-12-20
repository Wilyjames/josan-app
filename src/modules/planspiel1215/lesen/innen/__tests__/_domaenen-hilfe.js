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
/** Une semaine du Wochenplan (KW 51/2026) : trois Kästen ; forme lue dans l'app (titles, days, pers.perDay). */
export function wocheKw51() {
  const tage = (n, f) => Array.from({ length: 7 }, (_, d) => f(d, n));
  const block = (name, aktiv, extra = {}) => ({
    titles: tage(7, (d) => (aktiv.includes(d) ? name : "")),
    days: tage(7, (d) => ({ uhrzeit: aktiv.includes(d) ? "07:00" : "", status: "", ln: "", anr: "", z: "Nachtarbeit geheim", ...(extra.days ? extra.days(d) : {}) })),
    pers: extra.pers || [],
    spur: extra.spur || "",
    addr: "Hauptstraße 9, Kassel",
  });
  const per = (eintraege) => ({ perDay: tage(7, (d) => (eintraege[d] ? { abgerechnet: "X", funktion: "SiPo", ...eintraege[d] } : {})) });
  return [{ tag: "w51", monday: "2026-12-14", blocks: [
    block("BS Nord", [0, 1, 2], { pers: [per({ 0: { maId: "m1", gemeldet: "Anna Muster" }, 1: { gemeldet: "Bert Beispiel" } })],
      days: (d) => ({ ln: d === 0 ? "eingereicht" : d === 1 ? "abgelehnt" : "", anr: "A-100" }) }),
    block("BS Süd", [3], { spur: "N", days: (d) => ({ status: d === 3 ? "storniert" : "" }) }),
    block("BS Nord", [4], { spur: "F", days: (d) => ({ anr: d === 4 ? "A-100" : "" }) }),
  ] }, { tag: "w52", monday: "21.12.2026", blocks: [] }];
}
