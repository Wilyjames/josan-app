// Compare, jour par jour et Baustelle par Baustelle, la planification de la
// production (une sauvegarde, forme compacte) et la lecture à blanc d'un
// classeur de la Dispo. Rien n'est écrit dans aucune base.
// Usage : node scripts/dispo-vergleich.mjs <sauvegarde.json> <classeur.xlsx> <von> <bis> <sortie.json>
import fs from "node:fs";
import * as XLSX from "xlsx";
import { dispoLesen } from "../src/lib/dispoImport.js";
import { unpackWeek, tagGeplant } from "../src/lib/woche.js";

const [sicherung, datei, von, bis, aus] = process.argv.slice(2);
const TAGE = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
const t = (v) => String(v == null ? "" : v).replace(/\s+/g, " ").trim();
const nameKey = (s) => t(s).toLowerCase().replace(/[()\s.,/-]/g, "");
// Le cœur d'un nom de Baustelle : sans ce qui est entre parenthèses, sans le
// sigle de chantier (FSG, SAG, Bf), sans ponctuation. « Main Koridor ( Arge
// Stölting ) Nacht » et « Main KORIDOR » ont le même cœur, la Spur à part.
const kern = (s) => t(s).toLowerCase().replace(/\([^)]*\)/g, " ").replace(/(fsg|sag|bf|nacht|tag)/g, " ")
  .replace(/[^a-z0-9äöüß]/g, "");
const anrZiffern = (s) => t(s).replace(/\D/g, "");
function lev(x, y) {
  const m = x.length, n = y.length; const d = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]);
  for (let j = 1; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1));
  return d[m][n];
}
const gleicheBaustelle = (a, e) => {
  if (anrZiffern(a.anr) && anrZiffern(a.anr) === anrZiffern(e.anr)) return true;
  const ka = kern(a.titel), ke = kern(e.titel);
  if (!ka || !ke) return false;
  return ka === ke || ka.includes(ke) || ke.includes(ka) || (Math.min(ka.length, ke.length) >= 6 && lev(ka, ke) <= 2);
};
const personKey = (s) => t(s).toLowerCase().replace(/[´'’.,]/g, "").split(" ").filter(Boolean).sort().join(" ");

/** Les Schichten d'une semaine dépliée : une entrée par Kasten et par jour planifié. */
function schichten(week) {
  const out = [];
  (week.blocks || []).forEach((b, bi) => {
    for (let d = 0; d < 7; d++) {
      const D = (b.days || [])[d] || {};
      const titel = t((b.titles || [])[d]) || t((b.titles || []).find(Boolean));
      if (!tagGeplant(D) && !t((b.titles || [])[d])) continue;
      const pers = (b.pers || []).map((p) => (p && p.perDay && p.perDay[d]) || {})
        .filter((x) => t(x.funktion) || t(x.gemeldet) || t(x.abgerechnet))
        .map((x) => ({ funktion: t(x.funktion), gemeldet: t(x.gemeldet), abgerechnet: t(x.abgerechnet),
          wer: t(x.abgerechnet) || t(x.gemeldet), id: t(x.abMaId) || t(x.maId) }));
      out.push({ bi, d, titel, anr: t(D.anr), kunde: t(D.kunde), uhrzeit: t(D.uhrzeit), status: t(D.status),
        pers, mat: (b.mat || []).filter((m) => m && Number(m.tag) === d && t(m.name)).map((m) => `${t(m.menge)}${t(m.einheit) ? " " + t(m.einheit) : ""} ${t(m.name)}`.trim()) });
    }
  });
  return out;
}

const sich = JSON.parse(fs.readFileSync(sicherung, "utf8"));
const wb = XLSX.read(fs.readFileSync(datei), { type: "buffer" });
const excel = dispoLesen(wb, { von, bis });

const bericht = { was: "Vergleich App (Sicherung) gegen Excel, nur lesend", sicherung, datei, fenster: { von, bis }, wochen: [] };
for (const sw of sich.wochen) {
  const app = schichten(unpackWeek(sw.week));
  const ew = excel.wochen.find((w) => t(w.tag) === t(sw.tag));
  const xl = ew ? schichten(ew.week) : [];
  const gepaart = new Set();
  const zeilen = [];
  for (const a of app) {
    // L'A-Nummer apparie d'abord, le nom ensuite ; un même jour seulement.
    let x = xl.find((e, i) => !gepaart.has(i) && e.d === a.d && nameKey(e.titel) === nameKey(a.titel));
    // Même Spur d'abord (heure de début proche), pour qu'une Nacht n'épouse pas une Früh.
    const debut = (u) => (/^(\d{1,2})/.exec(t(u)) || [])[1];
    if (!x) x = xl.find((e, i) => !gepaart.has(i) && e.d === a.d && gleicheBaustelle(a, e) && debut(e.uhrzeit) === debut(a.uhrzeit));
    if (!x) x = xl.find((e, i) => !gepaart.has(i) && e.d === a.d && gleicheBaustelle(a, e));
    if (x) gepaart.add(xl.indexOf(x));
    zeilen.push({ a, x: x || null });
  }
  xl.forEach((e, i) => { if (!gepaart.has(i)) zeilen.push({ a: null, x: e }); });

  const out = zeilen.map(({ a, x }) => {
    const r = { tag: TAGE[(a || x).d], d: (a || x).d, baustelle: (a || x).titel, anr: (a || x).anr };
    if (!x) return { ...r, art: "nur_app", app: a };
    if (!a) return { ...r, art: "nur_excel", excel: x };
    const ap = new Map(a.pers.filter((p) => p.wer).map((p) => [personKey(p.wer), p]));
    const xp = new Map(x.pers.filter((p) => p.wer).map((p) => [personKey(p.wer), p]));
    const unterschiede = [];
    if (a.uhrzeit !== x.uhrzeit) unterschiede.push({ feld: "Uhrzeit", app: a.uhrzeit, excel: x.uhrzeit });
    const nurApp = [...ap.keys()].filter((k) => !xp.has(k)).map((k) => ap.get(k).wer);
    const nurXl = [...xp.keys()].filter((k) => !ap.has(k)).map((k) => xp.get(k).wer);
    if (nurApp.length) unterschiede.push({ feld: "Personen nur in der App", werte: nurApp });
    if (nurXl.length) unterschiede.push({ feld: "Personen nur im Excel", werte: nurXl });
    const offenA = a.pers.filter((p) => !p.wer).length, offenX = x.pers.filter((p) => !p.wer).length;
    if (offenA !== offenX) unterschiede.push({ feld: "offene Posten", app: offenA, excel: offenX });
    if (a.status) unterschiede.push({ feld: "Status (nur App)", app: a.status });
    return { ...r, art: unterschiede.length ? "verschieden" : "gleich", unterschiede, app: a, excel: x };
  });
  out.sort((p, q) => p.d - q.d || p.baustelle.localeCompare(q.baustelle));
  const zaehl = (art) => out.filter((z) => z.art === art).length;
  bericht.wochen.push({ tag: sw.tag, version: sw.version,
    summe: { schichtenApp: app.length, schichtenExcel: xl.length, gleich: zaehl("gleich"), verschieden: zaehl("verschieden"),
      nurApp: zaehl("nur_app"), nurExcel: zaehl("nur_excel"),
      mitStatus: app.filter((s) => s.status).length, mitMaId: app.filter((s) => s.pers.some((p) => p.id)).length },
    zeilen: out });
}
fs.writeFileSync(aus, JSON.stringify(bericht, null, 1));
console.log(JSON.stringify(bericht.wochen.map((w) => ({ tag: w.tag, version: w.version, ...w.summe })), null, 1));
