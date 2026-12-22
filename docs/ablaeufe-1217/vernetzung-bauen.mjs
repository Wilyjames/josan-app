// B4 (17.12) · VERNETZUNG — répartit chaque « Regler ohne Wirkung », chaque Schutz et chaque trou du catalogue
// dans les lots codables de la spécification (VERNETZUNG.md), avec le motif de branchement. Sortie : VERNETZUNG-ZUORDNUNG.json.
//   node docs/ablaeufe-1217/vernetzung-bauen.mjs          → écrit le fichier
//   node docs/ablaeufe-1217/vernetzung-bauen.mjs --check  → code 1 s'il n'est pas à jour
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HIER = path.dirname(fileURLToPath(import.meta.url));
const WURZEL = path.resolve(HIER, "../..");
const DISS = path.join(WURZEL, "docs/ablaeufe-1216/dissection");
// C2-ROUGES-SUITE (21.12) : la garde de paie des tests est RETIRÉE (ordre du Chef, a008fbceed9) ; l'écart « par le nom » de
// K-TROUS-FILS (2dda070cb59) est rendu : chaque source est lue, VERNETZUNG-ZUORDNUNG.json est de nouveau contrôlé en entier.
const lies = (p) => JSON.parse(fs.readFileSync(p, "utf8"));
const K = lies(path.join(HIER, "KATALOG.json"));
const SRC = { D2: lies(path.join(DISS, "D2.json")), D4: lies(path.join(DISS, "D4.json")), D5: lies(path.join(DISS, "D5.json")), DL: lies(path.join(DISS, "lohn/DL.json")) };
const kurz = (x, n = 240) => { const s = String(x ?? "").replace(/\s+/g, " ").trim(); return s.length > n ? s.slice(0, n - 1) + "…" : s; };
const ziel = (id) => K.umleitung[id] || id;
const KAT = new Map(K.ablaeufe.map((a) => [a.id, a]));

// ---------- domaines (les 8 domaines de l'autopilote + projekte, notation, lohn) ----------
export const DOMAENEN = ["verw", "plan", "terrain", "ln", "projekte", "res", "komm", "netz", "geld", "notation", "lohn"];
const MODUL_DOMAENE = {
  verwaltung: "verw", stammdaten: "verw", dateien: "verw", audit: "verw", datencenter: "verw", arbeitsunfall: "verw", pflichten: "verw", rechte: "verw", aufbewahrung: "verw", papierkorb: "verw", rueckgaengig: "verw", verlauf: "verw", hygiene: "verw", diagnose: "verw", kv: "verw", zugaenge: "verw", mitarbeiter: "verw", dokumente: "verw", psa: "verw", demo: "verw", system: "verw",
  app: "plan", befehle: "plan", bestaetigung: "plan", durchfuehrung: "plan", einsatzsteuerung: "plan", koordination: "plan", abwesenheit: "plan", antraege: "plan", anforderungen: "plan", autopilotPlanung: "plan", plan: "plan", dispo: "plan", vorausblick: "plan", q1: "plan", q2: "plan", wochenplan: "plan",
  zeitbefund: "terrain", zeitMeldung: "terrain", maHeute: "terrain", ma: "terrain", "ma-einreichen": "terrain", "ma-profil": "terrain", maB3: "terrain", maDesign2: "terrain", maTeamB1: "terrain", maTeamB2: "terrain", terrain: "terrain", phasec: "terrain",
  ln: "ln", dokument: "ln",
  projekte: "projekte", projektierung: "projekte", bautagebuch: "projekte", dokumentation: "projekte", anschlaege: "projekte",
  kraftstoff: "res", fuhrpark: "res", material: "res", unterkunft: "res", fahrgemeinschaft: "res", leitstand: "res",
  chat: "komm", notifications: "komm", dispoteam: "komm", komm: "komm", mitteilungen: "komm", todo: "komm", push: "komm", notify: "komm",
  tagesbericht: "netz", netz: "netz", zwilling: "netz", zwillingRegler: "netz", zwillingMa: "netz", zustand: "netz", ketten: "netz", band: "netz", assistent: "netz", regler: "netz", verhalten: "netz", erfahrung: "netz", messung: "netz",
  statistik: "geld", smart: "geld", bilanz: "geld", geld: "geld",
  notation: "notation", qualitaet: "notation",
  lohn: "lohn", lohnmonat: "lohn", lohnsaetze: "lohn", vorschau: "lohn", lohneinstellungen: "lohn",
};
const modulVonId = (id) => String(id || "").replace(/^(D\d|DL)\./, "").split(".")[0];
const modulVonPfad = (p) => { const m = String(p || "").match(/src\/(?:modules|lib)\/([^/]+)\//); return m ? m[1] : null; };
function domaene({ ablauf, pfad, geste }) {
  const a = ablauf && KAT.get(ziel(ablauf));
  if (a && a.paie) return "lohn";
  for (const m of [modulVonId(ablauf), modulVonId(geste), modulVonPfad(pfad)]) if (m && MODUL_DOMAENE[m]) return MODUL_DOMAENE[m];
  if (/lohn|paie/i.test(String(pfad))) return "lohn";
  if (/supabase\/migrations\/.*netz|zwilling|autopilot/.test(String(pfad))) return "netz";
  return "netz";
}

/** Domaine d'un Ablauf du catalogue (même règle que la répartition) — lu par scripts/vernetzung/domaenen-bauen.mjs. */
export function ablaufDomaene(id) { const a = KAT.get(ziel(id)); return a ? (a.paie ? "lohn" : domaene({ ablauf: a.id, geste: a.schritte[0].geste })) : null; }
export const KATALOG_IDS = () => [...KAT.keys()].sort();

// ---------- les lots (VERNETZUNG.md les décrit) ----------
export const LOTS = [
  { id: "V1", titel: "Ein Lesepunkt der Stufe (Lib + SQL-Zwilling, geschrieben)", teil: "①", schluessel: "concept:vernetzung_1217", nach: [] },
  { id: "V2", titel: "Die vier Leser fragen den Lesepunkt (Katalogzeile, Autopilot-Domäne, Netz-Steuerung, katalog.js)", teil: "①", schluessel: "vernetzung:leser_1217", nach: ["V1"] },
  { id: "V3", titel: "Schutz wird Regler (Tabelle, Setter, Leser), Standard = heute", teil: "③", schluessel: "vernetzung:schutz_regler_1217", nach: ["V1"] },
  { id: "V4", titel: "Vererbung entlang der Kette und Regler « Kette »", teil: "②", schluessel: "vernetzung:kette_1217", nach: ["V2"] },
  { id: "V5", titel: "Gemeinsame Ausführer der Stufen 2, 3, 4 (Vorschlag, nach Ja, selbst mit Einspruch und Rückgängig)", teil: "④", schluessel: "vernetzung:ausfuehrer_1217", nach: ["V2", "V3"] },
  ...["verw", "plan", "terrain", "ln", "projekte", "res", "komm", "netz", "geld", "notation"].map((d) => ({ id: `V6.${d}`, titel: `Regler ohne Wirkung anschließen — Domäne ${d}`, teil: "④", schluessel: `vernetzung:wirkung_${d}_1217`, nach: ["V5"], domaene: d })),
  { id: "V7", titel: "Endsignal als Ereignis: ein Melder, der Folge-Abläufe startet (Register aus dem Katalog)", teil: "⑤", schluessel: "vernetzung:ereignis_1217", nach: ["V4"] },
  ...["verw", "plan", "terrain", "ln", "projekte", "res", "komm", "netz", "geld", "notation"].map((d) => ({ id: `V8.${d}`, titel: `Lücken schließen (Ereignis, Server-Takt, Glocke) — Domäne ${d}`, teil: "⑤", schluessel: `vernetzung:luecken_${d}_1217`, nach: ["V7"], domaene: d })),
  { id: "V9", titel: "Bänke je Stufe 1–5 (Wirkung bewiesen) und Byte-Gleichheit mit AUS", teil: "⑥", schluessel: "—", nach: ["V6.netz", "V8.netz"] },
  { id: "V10", titel: "Veraltete Abläufe löschen (Filter unter Schlüssel + Migration geschrieben; Quelltext erst nach Freigabe der Chefin)", teil: "⑦", schluessel: "vernetzung:alt_weg_1217", nach: ["V1"] },
  { id: "V11", titel: "Lohn: nur die Auslöser anschließen (Rechnungen unberührt)", teil: "④⑤", schluessel: "vernetzung:lohn_ausloeser_1217", nach: ["V6.netz", "V8.netz"], domaene: "lohn" },
  { id: "V12", titel: "Stufe 5 « Lernt selbst » (nur Zeilen mit Schwelle ; sonst « Noch nicht verfügbar »)", teil: "④", schluessel: "vernetzung:stufe5_1217", nach: ["V9"] },
];
const lotFuerWirkung = (d, stufe) => (stufe === 5 ? "V12" : d === "lohn" ? "V11" : `V6.${d}`);
const lotFuerLuecke = (d) => (d === "lohn" ? "V11" : `V8.${d}`);

// ---------- ④ Regler ohne Wirkung ----------
const MUSTER = { 1: "P1 Signal", 2: "P2 Vorschlag", 3: "P3 nach Ja", 4: "P4 selbst mit Einspruch", 5: "P5 lernen" };
const row = [];
for (const r of SRC.D4.regler_ohne_wirkung) { const d = domaene({ ablauf: r.ablauf }); row.push({ quelle: "D4", ref: `${r.ablauf}#${r.schritt}@${r.stufe}`, ablauf: ziel(r.ablauf), stufe: r.stufe, muster: MUSTER[r.stufe] || "P2 Vorschlag", fall: r.fall, brancher: kurz(r.brancher), domaene: d, lot: lotFuerWirkung(d, r.stufe) }); }
for (const r of SRC.D2.regler_ohne_wirkung) {
  const geste = (r.betrifft || [])[0]; const d = domaene({ geste, pfad: r.wo || r.ou || r.beleg }); const fuenf = /stand\.js:100|stufe 5|niveau 5|Lernt/i.test(`${r.fall} ${r.regler} ${r.befund} ${r.text}`);
  row.push({ quelle: "D2", ref: kurz(r.wo || r.ou || r.text || r.befund, 120), ablauf: null, gestes: r.betrifft || [], stufe: fuenf ? 5 : "2-4", muster: fuenf ? MUSTER[5] : "P2–P4 (selon le niveau réglé)", fall: r.fall || "gelesen ohne Wirkung", brancher: kurz(r.brancher || r.befund || r.text), domaene: d, lot: lotFuerWirkung(d, fuenf ? 5 : 0) });
}
for (const q of ["D5", "DL"]) for (const r of SRC[q].regler_ohne_wirkung) {
  const d = q === "DL" ? "lohn" : domaene({ pfad: r.beleg }); const fuenf = /Stufe 5|5 „Lernt|lernt/i.test(`${r.regler} ${r.anschluss_de}`) && !/Stufe (4|>= ?4)/.test(r.regler);
  const st = /Stufe ?(>= ?)?4|Stufe 4/.test(`${r.regler} ${r.anschluss_de}`) ? 4 : /Stufe ?3|nach Ja/.test(`${r.regler} ${r.anschluss_de}`) ? 3 : fuenf ? 5 : "2-4";
  row.push({ quelle: q, ref: r.id, ablauf: null, stufe: st, muster: MUSTER[st] || "P2–P4 (selon le niveau réglé)", fall: r.art, regler: kurz(r.regler, 160), brancher: kurz(r.anschluss_de), beleg: r.beleg, domaene: d, lot: lotFuerWirkung(d, st === 5 ? 5 : 0) });
}

// D1 et D3 n'ont pas relevé l'autonomie : chaque pas y est un Regler ohne Wirkung implicite (niveaux 2–4, aucun niveau lu)
for (const a of K.ablaeufe.filter((x) => x.quelle === "D1" || x.quelle === "D3")) a.schritte.forEach((st, i) => { const d = a.paie ? "lohn" : domaene({ ablauf: a.id, geste: st.geste }); row.push({ quelle: a.quelle, ref: `${a.id}#${i + 1}`, ablauf: a.id, stufe: "2-4", muster: "P2–P4 (selon le niveau réglé)", fall: "implicite : dissection sans champs d'autonomie, aucun niveau lu", brancher: "le pas interroge le lecteur unique et suit la règle ≤ 2 propose · 3 après Ja · ≥ 4 seul avec Einspruch (V5)", domaene: d, lot: lotFuerWirkung(d, 0), implizit: true }); });

// ---------- ③ Schutz → Regler (défaut = valeur d'aujourd'hui) ----------
const schutz = [];
function standard(text, deckel, paie) {
  if (Number.isInteger(deckel)) return { art: "stufe", standard: deckel };
  const t = String(text || "");
  const m = t.match(/(?:≥|>=|max\.?|Stufe|niveau|plafond(?: à)?|→)\s*(\d)/i);
  if (paie && !m) return { art: "stufe", standard: 0 };
  if (m) return { art: "stufe", standard: Number(m[1]) };
  if (/gard|schutz|garde-fou|plafon|deckel|nur menschlich|humain|kein automat/i.test(t)) return { art: "stufe", standard: 1 };
  return { art: "grenze", standard: "heute (valeur du code citée)" };
}
for (const s of SRC.D2.schutz) { const p = /lohn|paie/i.test(s.was); schutz.push({ quelle: "D2", id: `D2.${s.lot}.${schutz.filter((x) => x.quelle === "D2").length + 1}`, was: kurz(s.was), beleg: s.beleg || s.ou, ...standard(s.was, null, p), paie: p, lot: "V3" }); }
for (const s of SRC.D4.schutz) { const p = /lohn|paie/i.test(`${s.quoi} ${s.plafond}`); schutz.push({ quelle: "D4", id: `D4.${s.lot}.${schutz.filter((x) => x.quelle === "D4").length + 1}`, was: kurz(`${s.quoi} — ${s.plafond}`), beleg: s.ou, ...standard(s.plafond, null, p), paie: p, lot: "V3" }); }
for (const q of ["D5", "DL"]) for (const s of SRC[q].schutz) { const p = q === "DL" || /^lohn/.test(s.art); schutz.push({ quelle: q, id: `${q}.${s.id}`, was: kurz(s.text_de), beleg: s.beleg, ...standard(s.text_de, Number.isInteger(s.deckel) ? s.deckel : null, p), paie: p, als_regler: kurz(s.als_regler_de), lot: "V3" }); }

// ---------- ⑤ trous → événement qui lance la suite ----------
function ereignisArt(t, a) {
  const s = String(t);
  const zielId = s.match(/\b(D[1-5L]?\.[\w.]+|projekte\.ablauf\.\w+|(?:kraftstoff|material|unterkunft|fuhrpark|fahrgemeinschaft)\.ablauf\.\w+)/);
  if (/cron|tic|frist|überfällig|ueberfaellig|échue|echue|navigateur|browser|ouvert|tous les|täglich|stündlich|wöchentlich|hebdo|quotidien|mensuel|monatlich|Takt/i.test(s)) return { art: "E2 Server-Takt", ziel: zielId ? ziel(zielId[1]) : null };
  if (zielId && KAT.has(ziel(zielId[1]))) return { art: "E1 Endsignal als Ereignis", ziel: ziel(zielId[1]) };
  if (/cloche|glocke|averti|prévenu|signal|melden|meldet|informé|benachrichtig/i.test(s)) return { art: "E3 Glocke/Signal fehlt", ziel: null };
  if (/aucune suite lancée par le code : fin de chaîne/.test(s)) return { art: "E4 Kettenende prüfen", ziel: null };
  return { art: "E1 Endsignal als Ereignis", ziel: zielId && KAT.has(ziel(zielId[1])) ? ziel(zielId[1]) : null };
}
const luecken = [];
for (const a of K.ablaeufe) a.trous.forEach((t, i) => { const d = a.paie ? "lohn" : domaene({ ablauf: a.id, geste: a.schritte[0].geste }); const e = ereignisArt(t, a); luecken.push({ ablauf: a.id, nr: i + 1, text: kurz(t), ...e, domaene: d, lot: lotFuerLuecke(d) }); });
for (const a of K.ablaeufe) if (a.ereignis.erkennung_fehlt) { const d = a.paie ? "lohn" : domaene({ ablauf: a.id }); luecken.push({ ablauf: a.id, nr: 0, text: kurz(a.ereignis.erkennung_fehlt), art: "E2 Server-Takt", ziel: null, erkennung: true, domaene: d, lot: lotFuerLuecke(d) }); }

// ---------- découpage : un lot de domaine trop gros devient des lots de ≤ 25 Abläufe (④) ou ≤ 40 Abläufe (⑤) ----------
const gruppe = (x) => x.ablauf || (x.gestes && x.gestes[0] ? modulVonId(x.gestes[0]) : null) || modulVonPfad(x.beleg) || x.ref;
// C2-ROUGES-SUITE p14 (22.12.2026) : le découpage POSÉ est gelé (VERNETZUNG-LOTS-GEPINNT-1222.json, prod h87). Un groupe connu
// garde son lot ; un groupe nouveau (p. ex. D1 réassemblé) va au lot « Nachtrag » ajouté après le dernier morceau de sa base.
// Sans ce gel, un seul Ablauf de plus décalait l'ordre alphabétique et déplaçait des dizaines d'Abläufe déjà livrés d'un lot à l'autre.
const GEPINNT = JSON.parse(fs.readFileSync(path.join(HIER, "VERNETZUNG-LOTS-GEPINNT-1222.json"), "utf8"));
function teilenGepinnt(liste, praefix, basis) {
  const pin = GEPINNT.gruppen[praefix] || {};
  const alt = Object.keys(GEPINNT.lots).filter((id) => id.startsWith(`${basis}.`)).sort((a, b) => Number(a.split(".").pop()) - Number(b.split(".").pop()));
  if (!alt.length) return false;
  const nachtrag = `${basis}.${alt.length + 1}`;
  let neuGruppen = 0;
  for (const x of liste.filter((y) => y.lot === basis)) { const l = pin[gruppe(x)]; if (l && l.startsWith(`${basis}.`)) x.lot = l; else { x.lot = nachtrag; neuGruppen += 1; } }
  const def = LOTS.find((l) => l.id === basis);
  const morceaux = alt.map((id) => ({ ...def, id, titel: GEPINNT.lots[id].titel, nach: GEPINNT.lots[id].nach }));
  if (neuGruppen) morceaux.push({ ...def, id: nachtrag, titel: `${def.titel} (Nachtrag D1 22.12.2026)`, nach: [alt[alt.length - 1]] });
  LOTS.splice(LOTS.indexOf(def), 1, ...morceaux);
  return true;
}
function teilen(liste, praefix, groesse) {
  const neu = [];
  for (const basis of [...new Set(liste.filter((x) => x.lot.startsWith(praefix)).map((x) => x.lot))]) {
    if (teilenGepinnt(liste, praefix, basis)) continue;
    const g = [...new Set(liste.filter((x) => x.lot === basis).map(gruppe))].sort();
    if (g.length <= groesse) continue;
    const nr = new Map(g.map((k, i) => [k, Math.floor(i / groesse) + 1]));
    for (const x of liste.filter((y) => y.lot === basis)) x.lot = `${basis}.${nr.get(gruppe(x))}`;
    const def = LOTS.find((l) => l.id === basis); const n = Math.ceil(g.length / groesse);
    for (let i = 1; i <= n; i++) neu.push({ ...def, id: `${basis}.${i}`, titel: `${def.titel} (${i}/${n})`, nach: i === 1 ? def.nach : [`${basis}.${i - 1}`] });
    LOTS.splice(LOTS.indexOf(def), 1, ...neu.splice(0));
  }
}
teilen(row, "V6.", 25); teilen(luecken, "V8.", 40);
for (const x of [...row, ...luecken]) x.gruppe = gruppe(x);
// une dépendance vers un lot découpé pointe vers son dernier morceau
for (const l of LOTS) l.nach = l.nach.map((n) => (LOTS.some((x) => x.id === n) ? n : LOTS.filter((x) => x.id.startsWith(`${n}.`)).map((x) => x.id).pop() || n));

// ---------- ⑦ effacement ----------
const loeschen = K.loeschen.map((x) => ({ ...x, lot: "V10" }));

// ---------- chiffrage des lots ----------
const zaehl = (l, f) => l.reduce((m, x) => ((m[f(x)] = (m[f(x)] || 0) + 1), m), {});
const jeLot = Object.fromEntries(LOTS.map((l) => [l.id, {
  regler_ohne_wirkung: row.filter((x) => x.lot === l.id).length, schutz: schutz.filter((x) => x.lot === l.id).length,
  luecken: luecken.filter((x) => x.lot === l.id).length, loeschen: loeschen.filter((x) => x.lot === l.id).length,
  muster: zaehl(row.filter((x) => x.lot === l.id), (x) => x.muster), ereignis: zaehl(luecken.filter((x) => x.lot === l.id), (x) => x.art),
}]));
const OUT = {
  _quelle: "docs/ablaeufe-1217/vernetzung-bauen.mjs (B4, 17.12) depuis KATALOG.json et D2/D4/D5/D-LOHN. Ne pas éditer à la main.",
  zaehlung: { regler_ohne_wirkung: row.length, schutz: schutz.length, luecken: luecken.length, loeschen: loeschen.length,
    row_je_quelle: zaehl(row, (x) => x.quelle), row_je_muster: zaehl(row, (x) => x.muster), row_je_domaene: zaehl(row, (x) => x.domaene),
    schutz_je_art: zaehl(schutz, (x) => `${x.art}:${x.standard}`), luecken_je_art: zaehl(luecken, (x) => x.art), luecken_je_domaene: zaehl(luecken, (x) => x.domaene) },
  lots: LOTS.map((l) => ({ ...l, ...jeLot[l.id] })),
  regler_ohne_wirkung: row, schutz, luecken, loeschen,
};
// K-TROUS-FILS : lu par le banc zuordnung-ohne-paie-1219 (contrôle de tout ce qui ne dépend pas d'une source de paie).
export const OUT_FUER_BANC = OUT;
const M = ["# VERNETZUNG — Lose (erzeugt)", "", "Erzeugt durch `docs/ablaeufe-1217/vernetzung-bauen.mjs` aus `KATALOG.json` und den Dissektionen. Die Beschreibung jedes Loses steht in `VERNETZUNG.md`.", "",
  `Summe : ${OUT.zaehlung.regler_ohne_wirkung} Regler ohne Wirkung · ${OUT.zaehlung.schutz} Schutz → Regler · ${OUT.zaehlung.luecken} Lücken · ${OUT.zaehlung.loeschen} alte Abläufe zu löschen · ${OUT.lots.length} Lose.`, "",
  "| Los | Teil | Titel | Schlüssel (AUS) | nach | Regler o. W. | Schutz | Lücken | Löschen | Muster / Ereignis |", "|---|---|---|---|---|---:|---:|---:|---:|---|"];
for (const l of OUT.lots) M.push(`| ${l.id} | ${l.teil} | ${l.titel} | \`${l.schluessel}\` | ${l.nach.join(", ") || "—"} | ${l.regler_ohne_wirkung} | ${l.schutz} | ${l.luecken} | ${l.loeschen} | ${[...Object.entries(l.muster), ...Object.entries(l.ereignis)].map(([k, v]) => `${k} ${v}`).join(" · ") || "—"} |`);
const ausg = [[path.join(HIER, "VERNETZUNG-ZUORDNUNG.json"), JSON.stringify(OUT, null, 1) + "\n"], [path.join(HIER, "VERNETZUNG-LOSE.md"), M.join("\n") + "\n"]];
// K-TROUS-FILS : ce contrôle et l'écriture ne tournent QUE quand le script est lancé lui-même (avant : un import par domaenen-bauen.mjs --check
// déclenchait aussi ce contrôle, par hasard).
const ALS_SKRIPT = import.meta.url === `file://${process.argv[1]}`;
if (ALS_SKRIPT && process.argv.includes("--check")) { const alt = ausg.filter(([f, c]) => !fs.existsSync(f) || fs.readFileSync(f, "utf8") !== c); alt.forEach(([f]) => console.log("NICHT AKTUELL", path.relative(WURZEL, f))); process.exit(alt.length ? 1 : 0); }
if (import.meta.url === `file://${process.argv[1]}`) { for (const [f, c] of ausg) fs.writeFileSync(f, c); console.log(JSON.stringify(OUT.zaehlung)); for (const l of OUT.lots) console.log(l.id, l.regler_ohne_wirkung, l.schutz, l.luecken, l.loeschen); }
