// ============================================================
//  07.10.2026 · Wortlaut 377 et 397 — LA FUSION DES KW 41 ET 42, À BLANC.
//
//  La règle choisie par Proprietaire, parmi quatre : « Excel fait foi, vécu
//  gardé ».
//    · Un jour présent des deux côtés : l'Excel donne les heures, le client,
//      l'A-Nummer, le contact, le Treffpunkt, les personnes et le matériel.
//    · Le vécu de l'app reste : statut (Storniert, Ausfall…), LN/LO/RE, sid,
//      Zusatz existant, matériel déjà sorti ou scanné, et la CELLULE d'une
//      personne que l'Excel nomme aussi (même personne écrite autrement :
//      sa fiche, sa confirmation et sa paie restent attachées).
//    · Ce qui n'est que dans l'Excel s'ajoute (un jour libre de la même
//      ligne, sinon un Kasten neuf AJOUTÉ À LA FIN : aucun index ne bouge).
//    · Les cases vides « 07:00-15:00 » (l'ancienne heure par défaut) se vident.
//    · Ce qui n'est que dans l'app reste, et se liste.
//
//  RIEN N'EST ÉCRIT DANS UNE BASE. L'outil rend les deux semaines en forme
//  COMPACTE (packWeek, la forme que la base garde) et un rapport ; l'écriture
//  est le geste de la fenêtre qui tient la sauvegarde, après que Proprietaire a vu
//  la liste.
//  Usage : node scripts/dispo-fusion-kw41-42.mjs <sauvegarde.json> <classeur.xlsx> <sortie-dossier>
// ============================================================
import fs from "node:fs";
import path from "node:path";
import * as XLSX from "xlsx";
import { dispoLesen } from "../src/lib/dispoImport.js";
import { unpackWeek, packWeek, tagGeplant, leererTag } from "../src/lib/woche.js";
import { funktionsCode } from "../src/lib/funktionen.js";
import { markeSetzen } from "../src/lib/tagMarken.js";

const [sicherung, datei, ausDir] = process.argv.slice(2);
const TAGE = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
const t = (v) => String(v == null ? "" : v).replace(/\s+/g, " ").trim();
const tief = (x) => JSON.parse(JSON.stringify(x));
const STANDARD = "07:00-15:00";
const INFO = ["uhrzeit", "kunde", "anr", "ap", "tp", "sap", "shareId", "pnr"];

function lev(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
// ---------- l'identité d'une Baustelle ----------
const kern = (s) => t(s).toLowerCase().replace(/\([^)]*\)/g, " ").replace(/\b(fsg|sag|bf|nacht)\b/g, " ")
  .replace(/[^a-z0-9äöüß]/g, "");
const anrZ = (s) => t(s).replace(/\D/g, "");
function gleicheBaustelle(a, e) {
  if (anrZ(a.anr) && anrZ(e.anr)) return anrZ(a.anr) === anrZ(e.anr);
  const ka = kern(a.titel), ke = kern(e.titel);
  if (!ka || !ke) return false;
  return ka === ke || (ka.length >= 4 && ke.length >= 4 && (ka.includes(ke) || ke.includes(ka)))
    || (Math.min(ka.length, ke.length) >= 6 && lev(ka, ke) <= 2);
}
// ---------- l'identité d'une personne ----------
const tokens = (s) => t(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[´'’.,]/g, " ")
  .split(/\s+/).filter(Boolean);
const tokGleich = (x, y) => x === y || (Math.min(x.length, y.length) >= 5 && lev(x, y) <= 1);
/** La même personne écrite autrement : les mots du nom le plus court se
 *  retrouvent tous dans le plus long (« Mikep Vegula » / « Mikep Kabuza
 *  Nguemnang », « Bashar » / « Fuzobop Nedavur », « Honore » / « Honnore »). */
function gleichePerson(n1, n2) {
  const a = tokens(n1), b = tokens(n2);
  if (!a.length || !b.length) return false;
  const [k, l] = a.length <= b.length ? [a, b] : [b, a];
  if (!k.some((w) => w.length >= 4)) return false;
  return k.every((w) => l.some((v) => tokGleich(w, v)));
}
const effName = (c) => t(c && c.abgerechnet) || t(c && c.gemeldet);

function schichtInfo(b, d) {
  const D = (b.days || [])[d] || {};
  return { titel: t((b.titles || [])[d]) || t((b.titles || []).find(Boolean)), anr: t(D.anr), uhrzeit: t(D.uhrzeit) };
}
const istPlatzhalter = (b, d) => {
  const D = (b.days || [])[d] || {};
  if (!tagGeplant(D) || t(D.uhrzeit) !== STANDARD) return false;
  if ((b.titles || []).some((x) => t(x))) return false;
  if (["kunde", "anr", "status", "ln", "lo", "re", "ap", "tp"].some((f) => t(D[f])) || D.z) return false;
  if ((b.pers || []).some((p) => effName(p.perDay[d]) || t(p.perDay[d] && p.perDay[d].funktion))) return false;
  return !(b.mat || []).some((m) => m && Number(m.tag) === d && t(m.name));
};
const leerZeile = () => ({ perDay: Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });
const zelleLeer = (c) => !effName(c) && !t(c && c.funktion);

function tagFusionieren(A, d, X, xd, log) {
  const Da = A.days[d], Dx = X.days[xd];
  for (const f of INFO) {
    if (t(Dx[f]) && t(Dx[f]) !== t(Da[f])) { log.push({ was: f, vorher: t(Da[f]), nachher: t(Dx[f]) }); Da[f] = Dx[f]; }
  }
  // Le Zusatz : celui de l'app reste (il porte le vécu : LN, Einweisung,
  // Betra) ; ce que l'Excel ajoute y entre quand le texte n'y est pas.
  if (Dx.z) {
    const z = Da.z ? Da.z : (Da.z = {});
    for (const liste of ["hinweise", "bemerkungen", "kontakte"]) {
      for (const e of Dx.z[liste] || []) {
        const da = (z[liste] || []).some((v) => t(v.text || v.name || v.roh) === t(e.text || e.name || e.roh));
        if (!da) (z[liste] = z[liste] || []).push(e);
      }
    }
    for (const f of ["betra", "artDerArbeit", "eigentum"]) if (Dx.z[f] && !z[f]) z[f] = Dx.z[f];
  }
  Da.marken = markeSetzen(Da.marken, "geplant", true);
  // Les personnes. Une cellule de l'app que l'Excel nomme aussi reste EN
  // PLACE (son rang porte la clé de sa confirmation) ; l'Excel remplace le
  // reste.
  const xs = (X.pers || []).map((p) => p.perDay[xd]).filter((c) => !zelleLeer(c));
  const genommen = new Set();
  const behalten = new Set();
  for (const x of xs) {
    const nx = effName(x);
    let pi = -1;
    if (nx) pi = A.pers.findIndex((p, i) => !behalten.has(i) && gleichePerson(effName(p.perDay[d]), nx));
    else pi = A.pers.findIndex((p, i) => !behalten.has(i) && !effName(p.perDay[d])
      && funktionsCode(t(p.perDay[d].funktion)) === funktionsCode(t(x.funktion)));
    if (pi >= 0) {
      behalten.add(pi);
      const c = A.pers[pi].perDay[d];
      if (t(x.funktion) && funktionsCode(t(x.funktion)) !== funktionsCode(t(c.funktion))) {
        log.push({ was: "Funktion", person: effName(c), vorher: t(c.funktion), nachher: t(x.funktion) }); c.funktion = x.funktion;
      }
      if (t(x.auto) && !t(c.auto)) c.auto = x.auto;
      genommen.add(x);
    }
  }
  // Les personnes de l'app que l'Excel ne nomme pas ce jour-là sortent du jour.
  A.pers.forEach((p, i) => {
    const c = p.perDay[d];
    if (behalten.has(i) || zelleLeer(c)) return;
    log.push({ was: "entfernt", person: effName(c) || `(${t(c.funktion)} offen)`, funktion: t(c.funktion) });
    p.perDay[d] = { funktion: "", gemeldet: "", abgerechnet: "", auto: "" };
  });
  for (const x of xs) {
    if (genommen.has(x)) continue;
    let p = A.pers.find((q) => zelleLeer(q.perDay[d]));
    if (!p) { p = leerZeile(); A.pers.push(p); }
    p.perDay[d] = tief(x);
    log.push({ was: "hinzu", person: effName(x) || `(${t(x.funktion)} offen)`, funktion: t(x.funktion) });
  }
  // Le matériel : ce qui est déjà sorti ou scanné reste ; le reste suit l'Excel.
  const alt = (A.mat || []).filter((m) => m && Number(m.tag) === d);
  const vecu = alt.filter((m) => t(m.status));
  A.mat = (A.mat || []).filter((m) => !(m && Number(m.tag) === d)).concat(vecu);
  for (const m of (X.mat || []).filter((m) => m && Number(m.tag) === xd)) {
    if (!vecu.some((v) => t(v.name).toLowerCase() === t(m.name).toLowerCase())) A.mat.push({ ...tief(m), tag: d });
  }
  const vorher = alt.map((m) => `${t(m.menge)} ${t(m.name)}`.trim()).sort().join(", ");
  const nachher = A.mat.filter((m) => Number(m.tag) === d).map((m) => `${t(m.menge)} ${t(m.name)}`.trim()).sort().join(", ");
  if (vorher !== nachher) log.push({ was: "Material", vorher, nachher });
}

const sich = JSON.parse(fs.readFileSync(sicherung, "utf8"));
const excel = dispoLesen(XLSX.read(fs.readFileSync(datei), { type: "buffer" }), { von: "2026-10-05", bis: "2026-10-18" });
//  16.11.2026 · NOMS-3f : le rapport et les semaines portent des noms de personnes réelles.
//  Ils s'écrivent HORS du dépôt (privat/archiv/…, non suivi), jamais sous docs/.
{
  const racine = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
  const ziel = path.resolve(ausDir || "");
  if (!ausDir || (ziel.startsWith(racine + path.sep) && !ziel.startsWith(path.join(racine, "privat") + path.sep))) {
    console.error(`REFUS : ausDir doit être hors du dépôt ou sous privat/ (NOMS-3f) : ${ausDir || "(vide)"}`); process.exit(2);
  }
}
fs.mkdirSync(ausDir, { recursive: true });
const bericht = { was: "Fusion KW 41/42 à blanc — Excel fait foi, vécu gardé (choix de Proprietaire, 07.10.2026)", wochen: [] };

for (const sw of sich.wochen) {
  const app = unpackWeek(tief(sw.week));
  const ew = excel.wochen.find((w) => t(w.tag) === t(sw.tag));
  const xw = ew ? ew.week : { blocks: [] };
  const nAlt = app.blocks.length;
  const r = { tag: sw.tag, version: sw.version, geleert: 0, gepaart: [], nurExcelInZeile: [], neueKaesten: [], nurApp: [], kontrolle: {} };

  // ① les cases vides de l'ancienne heure par défaut
  app.blocks.forEach((b) => {
    for (let d = 0; d < 7; d++) if (istPlatzhalter(b, d)) { b.days[d] = leererTag(b.days[d].sid); r.geleert++; }
  });
  // ② les paires, jour par jour
  const xTage = [];
  xw.blocks.forEach((X, xbi) => { for (let d = 0; d < 7; d++) if (tagGeplant(X.days[d])) xTage.push({ X, xbi, d, info: schichtInfo(X, d) }); });
  const benutzt = new Set();
  const appTage = [];
  app.blocks.forEach((A, bi) => { for (let d = 0; d < 7; d++) if (tagGeplant(A.days[d])) appTage.push({ A, bi, d, info: schichtInfo(A, d) }); });
  const debut = (u) => (/^(\d{1,2})/.exec(t(u)) || [])[1];
  for (const a of appTage) {
    const kand = xTage.filter((x) => !benutzt.has(x) && x.d === a.d && gleicheBaustelle(a.info, x.info));
    const x = kand.find((k) => debut(k.info.uhrzeit) === debut(a.info.uhrzeit)) || kand[0];
    if (!x) { r.nurApp.push({ tag: TAGE[a.d], bi: a.bi, baustelle: a.info.titel, anr: a.info.anr, status: t(a.A.days[a.d].status),
      personen: a.A.pers.map((p) => effName(p.perDay[a.d])).filter(Boolean) }); continue; }
    benutzt.add(x);
    const log = [];
    tagFusionieren(a.A, a.d, x.X, x.d, log);
    r.gepaart.push({ tag: TAGE[a.d], bi: a.bi, app: a.info.titel, excel: x.info.titel, status: t(a.A.days[a.d].status), aenderungen: log });
    x.ziel = a.bi;
  }
  // ③ ce qui n'est que dans l'Excel : un jour libre de la même ligne, sinon un Kasten neuf à la fin
  const neuFuer = new Map();
  for (const x of xTage) {
    if (benutzt.has(x)) continue;
    const zielBi = xTage.filter((y) => y.X === x.X && y.ziel != null).map((y) => y.ziel)[0];
    const A = zielBi != null ? app.blocks[zielBi] : null;
    if (A && !tagGeplant(A.days[x.d])) {
      const log = [];
      tagFusionieren(A, x.d, x.X, x.d, log);
      if (!t(A.titles[x.d])) A.titles[x.d] = t(x.X.titles[x.d]) || t(x.X.titles.find(Boolean));
      r.nurExcelInZeile.push({ tag: TAGE[x.d], bi: zielBi, baustelle: x.info.titel, aenderungen: log });
      continue;
    }
    let N = neuFuer.get(x.X);
    if (!N) {
      N = tief(x.X);
      for (let d = 0; d < 7; d++) if (!xTage.some((y) => y.X === x.X && y.d === d && !benutzt.has(y))) {
        N.days[d] = leererTag(); N.titles[d] = N.titles[d] || "";
        (N.pers || []).forEach((p) => { p.perDay[d] = { funktion: "", gemeldet: "", abgerechnet: "", auto: "" }; });
        N.mat = (N.mat || []).filter((m) => Number(m.tag) !== d);
      }
      neuFuer.set(x.X, N);
      app.blocks.push(N);
      r.neueKaesten.push({ bi: app.blocks.length - 1, baustelle: x.info.titel, anr: x.info.anr, tage: [] });
    }
    r.neueKaesten[r.neueKaesten.length - 1 - [...neuFuer.keys()].reverse().indexOf(x.X)].tage.push(TAGE[x.d]);
  }
  // ④ les contrôles qui empêchent d'écrire une fusion fausse
  const alt = unpackWeek(tief(sw.week));
  r.kontrolle = {
    kaestenVorher: nAlt, kaestenNachher: app.blocks.length,
    keinIndexVerschoben: alt.blocks.every((b, i) => JSON.stringify(b.days.map((D) => D.sid)) === JSON.stringify(app.blocks[i].days.map((D) => D.sid))),
    statusGehalten: alt.blocks.every((b, i) => b.days.every((D, d) => !t(D.status) || t(app.blocks[i].days[d].status) === t(D.status))),
    excelSchichten: xTage.length,
    excelPersonen: xTage.reduce((n, x) => n + x.X.pers.filter((p) => effName(p.perDay[x.d])).length, 0),
  };
  const packed = packWeek(app);
  fs.writeFileSync(path.join(ausDir, `woche-${sw.tag.replace(/[^\w.-]/g, "_")}.json`), JSON.stringify({ key: sw.key, basisVersion: sw.version, week: packed }));
  bericht.wochen.push(r);
}
fs.writeFileSync(path.join(ausDir, "bericht.json"), JSON.stringify(bericht, null, 1));
for (const w of bericht.wochen) console.log(w.tag, JSON.stringify({ geleert: w.geleert, gepaart: w.gepaart.length,
  nurExcelInZeile: w.nurExcelInZeile.length, neueKaesten: w.neueKaesten.length, nurApp: w.nurApp.length, ...w.kontrolle }));
