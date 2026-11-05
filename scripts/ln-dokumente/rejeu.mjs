// Rejeu des Lohnnachweise dans le moteur de l'app (nachweisMonat + berechneLohnMonat).
// Aufruf : node rejeu.mjs <repo> <nachweise.json> <out-dir> [--modus avant|apres]
// Ce script ne contient AUCUNE donnée. Ses ENTRÉES et SORTIES sont personnelles : jamais dans le dépôt.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { pathToFileURL } from "node:url";

const [repo, datei, outDir, ...rest] = process.argv.slice(2);
const modus = rest.includes("--modus") ? rest[rest.indexOf("--modus") + 1] : "apres";
const imp = (p) => import(pathToFileURL(repo + "/" + p).href);
const L = await imp("src/lib/lohn.js");
const LN = await imp("src/lib/lnAbgleich.js");
const NW = await imp("src/modules/lohn/nachweis.js");
const LG = await imp("src/modules/lohn/logic.js");
const AZM = await imp("src/modules/lohn/azkAuszahlungMonat.js");
const FK = await imp("src/lib/funktionen.js");
const FMT = await imp("src/lib/format.js");

// Règles LN pour tous les mois des documents (2025 et 2026)
LN.setLnAbgleichStandard("2025-01-01");

const MONATE = { januar: 1, februar: 2, "märz": 3, maerz: 3, april: 4, mai: 5, juni: 6, juli: 7, august: 8, september: 9, oktober: 10, november: 11, dezember: 12 };
const WT = ["SO", "MO", "DI", "MI", "DO", "FR", "SA"];
const R2 = (x) => Math.round((+x || 0) * 100) / 100;
const hm = (m) => `${String(Math.floor(m / 60) % 24).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
const PAUSE_2025 = [{ h: 6.01, min: 30 }, { h: 9, min: 45 }, { h: 10.01, min: 60 }];
const CODES = ["100", "150", "175", "200", "225", "250", "275", "300", "325", "350", "375", "400", "425"];
const D = JSON.parse(readFileSync(datei, "utf8"));
mkdirSync(outDir, { recursive: true });

function monatVon(s) {
  // extract.py bestimmt den Monat (M2 · Blattname · Dateiname, Wochentag des 1.) : dieser Wert gilt, wenn vorhanden.
  if (/^\d{4}-\d{2}$/.test(s.monat_iso || "")) { const [j, m] = s.monat_iso.split("-").map(Number); return { jahr: j, m, fix: m !== MONATE[String(s.monat || "").trim().toLowerCase()] || j !== (+s.jahr || j), unsicher: !!s.monat_unsicher }; }
  const kands = [];
  const m2 = MONATE[String(s.monat || "").trim().toLowerCase()];
  const sn = /^(\d{2})/.exec(s.sheet || ""); const ms = sn ? +sn[1] : null;
  const jahr = +s.jahr || 2026;
  for (const m of [m2, ms]) if (m && !kands.includes(m)) kands.push(m);
  // le jour de semaine de la ligne 11 tranche
  const t1 = (s.tage || []).find((t) => t.C === 1 && t.B);
  for (const j of [jahr, jahr + 1, jahr - 1]) for (const m of kands) { if (!t1) return { jahr, m, fix: false }; const d = new Date(Date.UTC(j, m - 1, 1)); if (WT[d.getUTCDay()] === String(t1.B).trim().toUpperCase()) return { jahr: j, m, fix: m !== m2 || j !== jahr }; }
  return { jahr, m: kands[0], fix: false, unsicher: true };
}
const lk = (s, q) => (s.lk || []).find((x) => x.r >= 11 && x.q === q) || {};
const num = (x) => (typeof x === "number" ? x : x == null || x === "" ? 0 : Number(String(x).replace(",", ".")) || 0);

function vertragVon(s, soll) {
  const v = String(s.vertrag || "").toLowerCase();
  if (v.startsWith("vollzeit")) return "vollzeit_168";
  if (v.startsWith("werks")) return soll === 168 ? "werkstudent_168" : "werkstudent_80";
  if (v.startsWith("teilzeit")) return soll === 100 ? "teilzeit_100" : "teilzeit_80";
  if (v.startsWith("geringf")) return soll === 36 ? "geringfuegig_36" : "geringfuegig_40";
  return "";
}

const zeilen = []; const tageZeilen = [];
const vorher = new Map();   // Person → doc-Blatt des Vormonats (AZK-Aufbau)
const blaetter = D.filter((s) => s.sheet && s.art !== "xls-dublette" && (s.blatt_art || "nachweis") === "nachweis" && lk(s, "Lohnkosten-Gesamt").q);
for (const s of blaetter) {
  const { jahr, m, fix, unsicher } = monatVon(s);
  const monat = `${jahr}-${String(m).padStart(2, "0")}`;
  const G = num(lk(s, "Grundlohn").R);
  const name = String(s.name || "?").trim();
  const azkA = (k) => { const e = Object.entries(s.azk || {}).find(([kk]) => kk.startsWith(k)); return e ? num(e[1].v) : 0; };
  const docAuf = azkA("AZK Aufbau"), docAb = azkA("AZK Abbau"), docVor = azkA("AZK Vormonat"), docNeu = azkA("AZK NEU");
  const kopfH = Object.fromEntries(CODES.concat(["999"]).map((c) => [c, num((s.kopf[c] || {}).v)]));
  const abwH = { krank: num((s.abw.Krank || {}).v), urlaub: num((s.abw.Urlaub || {}).v), feiertag: num((s.abw.Feiertag || {}).v), up: num((s.abw.UP || {}).v) };
  const bezahltH = R2(Object.values(kopfH).reduce((a, b) => a + b, 0) + Object.values(abwH).reduce((a, b) => a + b, 0));
  // Soll : Ist − Aufbau + Abbau (quand l'AZK bouge), sinon les heures payées si elles valent un Soll connu
  let soll = null;
  if (docAuf || docAb) soll = R2(bezahltH - docAuf + docAb);
  else if ([36, 40, 80, 168].includes(bezahltH)) soll = bezahltH;
  let vertrag = vertragVon(s, soll);
  if (vertrag === "werkstudent_168") vertrag = "werkstudent_80";
  const id = "p1";
  const zusaetze = {};
  for (const x of s.lk || []) { const c = /^(\d{3})\s*-/.exec(x.q); if (c) zusaetze[c[1]] = num(x.R); }
  const nurBuero = (s.tage || []).some((t) => String(t.D || "").replace(/\.0$/, "") === "999") && !(s.tage || []).some((t) => /^\d{3}$/.test(String(t.D || "").replace(/\.0$/, "")) && String(t.D).replace(/\.0$/, "") !== "999");
  const ma = { id, name, vertrag, ...(nurBuero ? { einsatzbereich: "buero" } : {}) };
  const sdRoh = { mitarbeiter: [ma], loehne: { [id]: { std: G, zusaetze } }, funktionsZusaetze: {} };
  if (soll === 168 && vertrag.startsWith("werkstudent")) sdRoh.vertragStunden = { [vertrag]: 168 };   // « Werksstudent mit 80 (168) Stunden/Monat » : Soll 168 (AZK des Blatts)
  if (jahr === 2025) sdRoh.pausenregel = PAUSE_2025;   // die Pause der Nachweise 2025 (datierte Regel, als Stammdaten-Pausenregel)
  const sd = L.normSd(sdRoh);
  const azkEinstellungen = [];
  // Einsätze
  const eins = []; const antraege = []; const schulungen = []; const buero = [];
  for (const t of s.tage || []) {
    const tag = Number(t.C); if (!Number.isInteger(tag) || tag < 1 || tag > 31) continue;
    const d = new Date(Date.UTC(jahr, m - 1, tag)); if (d.getUTCMonth() !== m - 1) continue;
    const iso = d.toISOString().slice(0, 10);
    const fn = String(t.D == null ? "" : t.D).trim().replace(/\.0$/, "");
    const mText = String(t.M || "").trim().toLowerCase();
    const istK = fn.toUpperCase() === "K" || (!fn && mText === "krank"), istU = fn.toUpperCase() === "U" || (!fn && mText === "urlaub");
    if (istK || istU) { antraege.push({ id: "a" + iso, name, typ: istK ? "krank" : "urlaub", von: iso, bis: iso, status: "genehmigt" }); continue; }
    if (fn.toUpperCase() === "UP") { schulungen.push({ mitarbeiterId: id, von: iso, bis: iso, stundenProTag: num(t.H) || 8 }); continue; }
    if (fn.toUpperCase() === "F" || mText === "feiertag") continue;   // Feiertag : l'app le crée
    if (!/^\d{3}$/.test(fn) || t.Emin == null || t.Fmin == null) continue;
    const von = hm(t.Emin), bis = hm(t.Fmin);
    if (fn === "999") { buero.push({ maId: id, datum: iso, stunden: R2(L.netMinutes(von, bis, d) / 60), von, bis, geprueft: true, _doc: { r: t.r, H: num(t.H), O: num(t.O), K: num(t.K) } }); continue; }   // Büro : 08:00–16:30, Pause 30 — Grundlohn, ohne Zulagen
    const wd = (d.getUTCDay() + 6) % 7; const mon = new Date(d); mon.setUTCDate(d.getUTCDate() - wd);
    const funktion = FK.funktionsLabel(fn);
    const net = L.netMinutes(von, bis, d);
    eins.push({ id: `e-${iso}-${t.r}`, name, monday: mon.toISOString(), tag: wd, date: d, funktion, von, bis, net,
      uhrzeit: `${von}-${bis}`, baustelle: String(t.M || ""), status: "Erfolgreich", wirk: L.statusWirkung("Erfolgreich"),
      _doc: { r: t.r, H: num(t.H), I: num(t.I), J: num(t.J), K: num(t.K), L: num(t.L), O: num(t.O), pause: t.Gmin || 0, code: fn } });
  }
  const feiertage = (sd.zuschlaege && sd.zuschlaege.feiertage) || [];
  const kat = NW.kategorienAusDaten({ monat, ma: sd.mitarbeiter[0], antraege, schulungen, buero, feiertage, einsaetze: eins, sd });
  const vp = vorher.get(name);
  const vormonatAufbau = vp && vp.monat === monatDavor(monat) ? vp.auf : 0;
  const nw = NW.nachweisMonat({ monat, name, sd, einsaetze: eins, kategorien: kat, azkVormonat: docVor, azkVormonatAufbau: vormonatAufbau, azkBezahlbar: docVor, azkEinstellungen });
  vorher.set(name, { monat, auf: docAuf });
  // la paie (Lohn-Monat) — même chaîne AZK, Vormonat posé à la main (state:nachweis)
  const merk = { [`${id}|${monat}`]: { azkVormonat: docVor } };
  let paie = null;
  try {
    const karte = AZM.azkAuszahlungJeMa({ monat, sd, einsaetze: eins, kategorienJeMaFuer: () => new Map([[namensKey(name), kat]]), merk, azkKorrekturen: [], azkEinstellungen, personal: sd.mitarbeiter });
    const res = LG.berechneLohnMonat({ einsaetze: eins, sd, konfig: { nurBestaetigt: false }, monat, kategorienJeMa: new Map([[namensKey(name), kat]]), azkAuszahlungJeMa: karte });
    paie = (res.rows || [])[0] || null;
  } catch (e) { paie = { fehler: String(e && e.message) }; }
  const lkA = nw.lohnkosten;
  const z = (k) => (lkA.zuschlaege[k] || { stunden: 0, summe: 0 });
  const azkG = lkA.azkAuszahlung || { betrag: 0 };
  // ---- Vergleich
  const docT = (q) => num(lk(s, q).T), docS = (q) => num(lk(s, q).S);
  const katT = (k) => R2((lkA.kategorien[k] && lkA.kategorien[k].summe) || 0), katS = (k) => R2((lkA.kategorien[k] && lkA.kategorien[k].stunden) || 0);
  const codeStdApp = (c) => R2((lkA.funktionen[c] && lkA.funktionen[c].stunden) || 0), codeSumApp = (c) => R2((lkA.funktionen[c] && lkA.funktionen[c].summe) || 0);
  const appGrundCodes = R2(lkA.grundlohn.summe - Object.keys(lkA.kategorien).filter((k) => k !== "buero").reduce((a, k) => a + katT(k), 0));
  const feld = [];
  const add = (f, doc, app) => feld.push({ f, doc: R2(doc), app: R2(app), d: R2(app - doc) });
  for (const c of CODES) { const ds = kopfH[c], as = codeStdApp(c); if (ds || as) add(`h_${c}`, ds, as); }
  for (const c of CODES) { const dt = docT(lk(s, "").q || "") ; const q = (s.lk || []).find((x) => x.q.startsWith(c + " ")); if (q && (num(q.T) || codeSumApp(c))) add(`zusatz_${c}`, num(q.T), codeSumApp(c)); }
  if (kopfH["999"] || katS("buero")) add("h_999", kopfH["999"], katS("buero"));
  add("grundlohn_eur", docT("Grundlohn"), appGrundCodes);
  for (const [k, q] of [["krank", "Krank"], ["urlaub", "Urlaub"], ["feiertag", "Feiertag"], ["up", "Unproduktiv"]]) { if (docS(q) || katS(k)) { add(`h_${k}`, docS(q), katS(k)); add(`${k}_eur`, docT(q), katT(k)); } }
  for (const [k, q] of [["uez", "ÜZ - 25%"], ["nz", "NZ - 25%"], ["sz", "SZ - 50%"], ["fz", "FZ - 100%"]]) { if (docS(q) || z(k).stunden || docT(q) || z(k).summe) { add(`h_${k}`, docS(q), z(k).stunden); add(`${k}_eur`, docT(q), z(k).summe); } }
  const nwA = nw.azk || {};
  const appAufbauEur = -R2((azkG.aufbauEuro) || 0), appAbbauEur = R2((azkG.abbauEuro || 0));
  if (docAuf || nwA.aufbau) add("azk_aufbau_h", docAuf, nwA.einbehalten != null ? nwA.einbehalten : nwA.aufbau || 0);
  if (docAb || nwA.abbau) add("azk_abbau_h", docAb, nwA.abbau || 0);
  if (docAuf || docAb || docNeu || docVor || nwA.neu) add("azk_neu_h", docNeu || (docVor + docAuf - docAb), nwA.neu || 0);
  if (docT("AZK Auf") || appAufbauEur) add("azk_auf_eur", docT("AZK Auf"), appAufbauEur);
  if (docT("AZK Ab") || appAbbauEur) add("azk_ab_eur", docT("AZK Ab"), appAbbauEur);
  if (azkG.vormonatEuro) add("azk_vormonat_ausgezahlt_eur", 0, azkG.vormonatEuro);
  add("vma_eur", docT("Lohnkosten-VMA"), lkA.vmaAusgezahlt || 0);
  if (lkA.mindest) add("mindest_eur", 0, lkA.mindest);
  add("std_zulagen_eur", docT("Lohnkosten-Std. + Zulagen"), R2(lkA.gesamt - (lkA.vmaAusgezahlt || 0)));
  add("gesamt_eur", docT("Lohnkosten-Gesamt"), lkA.gesamt);
  if (paie && !paie.fehler) add("paie_brutto_plus_vma_eur", docT("Lohnkosten-Gesamt"), R2((paie.brutto || 0) + (paie.vma || 0)));
  const ecarts = feld.filter((x) => Math.abs(x.d) >= 0.005);
  // jour par jour
  const appZ = new Map(); for (const zz of nw.zeilen) if (zz.art === "einsatz") appZ.set(zz.datum, zz);
  for (const e of eins) {
    const iso = e.date.toISOString().slice(0, 10); const a = appZ.get(iso) || {};
    const dd = e._doc; const row = { blatt: `${s.file}#${s.sheet}`, datum: iso, code: dd.code, von: e.von, bis: e.bis, pauseDoc: dd.pause, pauseApp: R2((a.pause || 0) * 60),
      h: [dd.H, R2(a.std || 0)], uez: [dd.I, R2(a.uez || 0)], nz: [dd.J, R2(a.nz || 0)], sz: [dd.K, R2(a.sz || 0)], fz: [dd.L, R2(a.fz || 0)], vma: [dd.O, a.vmaZahlt ? a.vma : 0] };
    row.abw = ["h", "uez", "nz", "sz", "fz", "vma"].filter((k) => Math.abs(row[k][0] - row[k][1]) >= 0.005);
    tageZeilen.push(row);
  }
  zeilen.push({ blatt: `${s.file}#${s.sheet}`, grp: s.grp, datei: s.file, sheet: s.sheet, name, monat, monatKorrigiert: fix, monatUnsicher: !!unsicher, vertragDoc: s.vertrag, stand: s.stand, vertrag, soll, G, zusaetze,
    raten: Object.fromEntries(["ÜZ - 25%", "NZ - 25%", "SZ - 50%", "FZ - 100%", "Krank", "Urlaub", "Feiertag", "Unproduktiv", "AZK Auf", "AZK Ab"].map((q) => [q, num(lk(s, q).R)])),
    feld, ecarts, nEcarts: ecarts.length, paieFehler: paie && paie.fehler, tage: eins.length });
}
function monatDavor(m) { const [y, mm] = m.split("-").map(Number); return mm === 1 ? `${y - 1}-12` : `${y}-${String(mm - 1).padStart(2, "0")}`; }
function namensKey(n) { return FMT.namensSchluessel(n); }
writeFileSync(`${outDir}/rejeu-${modus}.json`, JSON.stringify({ zeilen, tageZeilen }, null, 1));
const csv = ["blatt;name;monat;vertrag;soll;feld;doc;app;ecart"];
for (const z of zeilen) for (const f of z.feld) csv.push([z.blatt, z.name, z.monat, z.vertrag, z.soll ?? "", f.f, f.doc, f.app, f.d].map((v) => typeof v === "number" ? String(v).replace(".", ",") : `"${String(v).replace(/"/g, '""')}"`).join(";"));
writeFileSync(`${outDir}/ecarts-${modus}.csv`, "﻿" + csv.join("\n") + "\n");
const null0 = zeilen.filter((z) => !z.nEcarts).length;
console.log(`${modus}: ${zeilen.length} Blätter, ${null0} ohne Abweichung`);
