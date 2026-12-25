// WILY · WAS DIE LEUTE IHM BEIBRINGEN, KOMMT IN DIE NÄCHSTE ÜBUNG (MA-1, 25.12.2026)
//   node scripts/wily-trainiert-1225/gelernt.mjs liste.json [--schreiben]
// liste.json : die Antwort von wily_lernt_liste() oder die Liste von SMART-4 : [{ satz, heisst, ziel?, falsch_als?, profile, anzahl, falsch?, stand? }]. Die Sätze tragen Marken (⟦P1⟧, ⟦Z1⟧ …), nie Namen.
// Nur bestätigte Sätze (stand « gelernt », oder ohne stand mit heisst). Jede Marke wird durch erfundene Wörter ersetzt. Klasse : `ziel`, sonst was der Leser in « heisst » sicher liest ; sonst « unklar », ein Mensch entscheidet.
// Mit --schreiben ersetzen sie die Zeilen der Quelle « gelernt » in saetze.tsv. Danach neu üben (ueben.mjs) und messen (kontrolle.mjs). Dieses Programm holt nichts aus der Datenbank.
import fs from "node:fs"; import path from "node:path"; import { createHash } from "node:crypto"; import { fileURLToPath } from "node:url";
import * as leser from "../../src/lib/assistent/trainiert/leser1225.js"; import { beispielSatz, istGesundheit } from "../../src/lib/assistent/wilyLernt1224.js"; import { NAMEN } from "./namen.mjs";
const BEISPIELE = [{ person: "Alba Testmann", baustelle: "Musterstadt Gbf", kunde: "Musterkunde" }, { person: "Falk", baustelle: "Beispielhausen", kunde: "Musterkunde" }];
/** Die Kontrollsätze (kontrolle.mjs) üben nie. */
const kontrollsaetze = (ordner) => new Set(fs.readdirSync(ordner).filter((x) => x.endsWith(".tsv")).flatMap((f) => fs.readFileSync(path.join(ordner, f), "utf8").trim().split("\n").map((z) => z.split("\t")[2])).filter((s) => s && BigInt("0x" + createHash("md5").update("w95" + s).digest("hex")) % 5n === 0n).map(norm));
const norm = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim(), istMa = (k) => /^(?:ma[-_]|wetter$)/u.test(k);
/** PUR (der Leser muss geladen sein). @returns { zeilen: [[Klasse, Satz]], unklar: [{ satz, heisst, warum }] } */
export function zeilenAus(liste, bekannt, verboten = new Set()) {
  const zeilen = [], unklar = [], seh = new Set(), weg = (x, warum) => unklar.push({ satz: x.satz, heisst: x.heisst || null, warum });
  for (const x of Array.isArray(liste) ? liste : []) {
    if (!x || !x.satz || !(x.heisst || x.ziel) || (x.stand && x.stand !== "gelernt")) continue;
    if (istGesundheit(x.satz)) { weg(x, "Gesundheit"); continue; } if (/\d/u.test(x.satz.replace(/⟦[A-Z]\d+⟧/gu, ""))) { weg(x, "Zahl ohne Marke"); continue; }
    if ((x.falsch || 0) > 0 && x.falsch >= (x.anzahl || 1)) { weg(x, "öfter falsch als richtig"); continue; }
    const P = Array.isArray(x.profile) && x.profile.length ? x.profile : ["buero"], haeuser = [...new Set(P.map((p) => p === "mitarbeiter"))];
    for (const ma of haeuser) {
      let k = x.ziel && bekannt.has(x.ziel) && istMa(x.ziel) === ma ? x.ziel : null;
      if (!k && x.heisst) { const l = leser.klassen(beispielSatz(x.heisst), { drole: ma ? null : "chef", woerter: NAMEN }); if (l[0] && l[0].sicher >= 0.5 && l[0].sicher - (l[1] ? l[1].sicher : 0) >= 0.25 && l[0].id !== "nix") k = l[0].id; }
      if (!k) { weg(x, ma ? "keine sichere Klasse in der App der Mitarbeiter" : "keine sichere Klasse im Büro"); continue; }
      for (const b of /⟦[PBK]/u.test(x.satz) ? BEISPIELE : BEISPIELE.slice(0, 1)) { const s = beispielSatz(x.satz, b); if (!verboten.has(norm(s)) && !seh.has(`${k} ${s}`)) { seh.add(`${k} ${s}`); zeilen.push([k, s]); } }
    }
  }
  return { zeilen, unklar };
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const hier = path.dirname(fileURLToPath(import.meta.url)), T = path.join(hier, "saetze.tsv"), alt = fs.readFileSync(T, "utf8").trim().split("\n"); await leser.laden();
  const { zeilen, unklar } = zeilenAus(JSON.parse(fs.readFileSync(process.argv[2], "utf8")), new Set(alt.map((z) => z.split("\t")[0])), kontrollsaetze(path.join(hier, "../../src/__tests__/wily-1224/redeweisen1225")));
  for (const u of unklar) console.log(`unklar (${u.warum}) : ${u.satz} → ${u.heisst || "–"}`); console.log(`${zeilen.length} Zeilen zum Üben, ${unklar.length} unklar`);
  if (process.argv.includes("--schreiben")) fs.writeFileSync(T, [...alt.filter((z) => z.split("\t")[1] !== "gelernt"), ...zeilen.map(([k, s]) => `${k}\tgelernt\t${s}`)].join("\n") + "\n");
}
