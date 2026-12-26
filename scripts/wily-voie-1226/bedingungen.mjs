// S5 26.12.2026 — EINE SPUR FÜR WILY, Schritt A : dieselben Bedingungen stehen in unterwegs.js nur noch einmal.
// node scripts/wily-voie-1226/bedingungen.mjs            schreibt die Kurzformen (beliebig oft, auch nach einer Zusammenführung)
// node scripts/wily-voie-1226/bedingungen.mjs --pruefen  setzt die Kurzformen wieder ein und vergleicht : --gegen=<Datei> muss Byte für Byte gleich sein
import fs from "node:fs";
const P = "src/modules/assistent/unterwegs.js";
const KOPF = `/** EINE SPUR, Schritt A (S5 26.12, scripts/wily-voie-1226/bedingungen.mjs) : die Bedingungen, die jeder Leser prüft, stehen hier einmal. */
const offeneFrage = (o) => txt((((o.faden || []).at(-1) || {}).f || {}).weiter);   // Wily wartet auf eine Antwort
const bueroAn = (o) => !!(o.kontext && o.kontext.drole) && kontoHandelnAn();   // ein Konto des Büros, und Wily darf handeln
const maAn = (o) => !!o.kontext && !o.kontext.drole && kontoHandelnAn();   // die App der Mitarbeiter, und Wily darf handeln
const ruhig = (roh, o) => !unfallOffen(o.faden) && !notfallStufe(txt(roh)) && !offeneFrage(o);   // kein Unfall offen, keine Not, keine Frage offen
`;
const ANKER = "const leserFest = () => (FEST ||= {";
// [lang, kurz] : in dieser Reihenfolge ; zurück in der umgekehrten
const V = ["o", "z"].flatMap((v) => [
  [`txt((((${v}.faden || []).at(-1) || {}).f || {}).weiter)`, `offeneFrage(${v})`],
  [`${v}.kontext && ${v}.kontext.drole && kontoHandelnAn()`, `bueroAn(${v})`],
  [`${v}.kontext && !${v}.kontext.drole && kontoHandelnAn()`, `maAn(${v})`],
  [`!unfallOffen(${v}.faden) && !notfallStufe(txt(roh)) && !offeneFrage(${v})`, `ruhig(roh, ${v})`],
]);
const ohneKopf = (t) => t.replace(KOPF, "");
const kurz = (t) => { let k = ohneKopf(t); for (const [a, b] of V) k = k.split(a).join(b); if (k.split(ANKER).length !== 2) throw new Error("Anker fehlt"); return k.replace(ANKER, () => KOPF + ANKER); };
const lang = (t) => { let k = ohneKopf(t); for (const [a, b] of [...V].reverse()) k = k.split(b).join(a); return k; };
const da = fs.readFileSync(P, "utf8"), gegen = (process.argv.find((a) => a.startsWith("--gegen=")) || "").slice(8);
if (process.argv.includes("--pruefen")) { const gleich = lang(da) === fs.readFileSync(gegen, "utf8"); console.log(gleich ? "gleich, Byte für Byte" : "ANDERS"); process.exit(gleich ? 0 : 1); }
const neu = kurz(da); if (neu !== da) fs.writeFileSync(P, neu);
console.log(V.map(([, b]) => `${b} ${ohneKopf(neu).split(b).length - 1}`).join(" · "), `· ${da.length} → ${neu.length} Zeichen`);
