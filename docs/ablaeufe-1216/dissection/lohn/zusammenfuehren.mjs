// D-LOHN (16.12.2026) — dissection de la PAIE : rassemble la lecture ligne par ligne des 7 lots en DL.json, DL.md et le registre.
// Copie adaptée de d5bis/zusammenfuehren.mjs (même format, mêmes champs D5bis : d5bis/FORMAT-D5bis.md).
//   node docs/ablaeufe-1216/dissection/d5bis/zusammenfuehren.mjs          → écrit les trois fichiers
//   node docs/ablaeufe-1216/dissection/d5bis/zusammenfuehren.mjs --check  → code de sortie 1 si un fichier n'est pas à jour
// Entrées : d5bis/lot-NN.registre.json + lot-NN.befunde.json (lecteurs de lot, BRIEF.md) et d5bis/D5-erzeugt.json
// (la sortie figée de d5-erzeugen.py : gestes et techniques trouvés par grep, gardés pour le banc d5-abdeckung).
// Le format reste celui de D5 (gestes, ablaeufe, techniques) ; les champs d'autonomie s'AJOUTENT (FORMAT.md, « Champs D5bis »).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HIER = path.dirname(fileURLToPath(import.meta.url));
const DISS = path.resolve(HIER, "..");
const WURZEL = path.resolve(HIER, "../../../..");
const STUFEN = [
  { n: 1, name: "Informieren" }, { n: 2, name: "Vorschlagen" }, { n: 3, name: "Nach Ja ausführen" },
  { n: 4, name: "Selbst in Grenzen" }, { n: 5, name: "Lernt selbst" },
];
const LOHN = /(^|\/)lohn[^/]*$|lohnsaetze|src\/lib\/lohn|src\/modules\/lohn\/|AbwesenheitenView\.jsx|(^|\/)woche\.js$|vertretungQuelle\.js|lohnPruefung\.js/;

const PROFILE = ["master", "chefin", "teamleiter", "einsatzleiter", "statistiker", "kraftstoff", "fuhrpark", "verwaltung", "lohn", "material", "lnb", "projektmanager", "unterkunft", "fahrgemeinschaft", "qm", "mitarbeiter", "jedes", "system"];
// Un profil par pas (FORMAT.md) : le texte libre d'un lecteur est ramené à un profil, l'original reste dans profil_text.
function profilNorm(p) {
  const x = String(p || "system").trim();
  if (PROFILE.includes(x)) return { profil: x };
  const k = x.toLowerCase();
  let profil = /^system/.test(k) ? "system" : null;
  if (!profil) { const t = PROFILE.map((q) => [q, k.search(new RegExp(`\\b${q}\\b`))]).filter(([, i]) => i >= 0).sort((a, b) => a[1] - b[1]); if (t.length) profil = t[0][0]; }
  if (!profil && /leitung/.test(k)) profil = "chefin";
  if (!profil && /trigger|cron|definer|serveur|server/.test(k)) profil = "system";
  return { profil: profil || "jedes", profil_text: x };
}
const lots = fs.readdirSync(HIER).filter((f) => /^lot-\d\d\.liste$/.test(f)).map((f) => f.slice(4, 6)).sort();
const lesen = (f) => JSON.parse(fs.readFileSync(path.join(HIER, f), "utf8"));
const da = (f) => fs.existsSync(path.join(HIER, f));

// ---------- registre ----------
const registre = { _quelle: "lohn/zusammenfuehren.mjs (lot-NN.registre.json)", nicht_im_perimeter: [
  { datei: "scripts/v10/schirm/proben/**", grund: "Prüfskripte außerhalb der App, kein Lohn-Ablauf" },
], generiert_nicht_gelesen_d5: [
  { datei: "src/modules/planspiel1215/host/planspiel.gen.js", grund: "generiert (16937 Zeilen); Quelle scripts/planspiel-1215/app-bauen.mjs fehlt auf dem Zweig" },
  { datei: "supabase/functions/_shared/einladungVorlagen.gen.js", grund: "generiert; Quelle scripts/of3/einladung-vorlagen-gen.mjs gelesen (Lot 01)" },
], fichiers: {} };
const lotsGelesen = [];
for (const n of lots) {
  if (!da(`lot-${n}.registre.json`)) continue;
  const meine = new Set(fs.readFileSync(path.join(HIER, `lot-${n}.liste`), "utf8").split("\n").filter(Boolean));
  for (const [f, e] of Object.entries(lesen(`lot-${n}.registre.json`).fichiers || {})) if (meine.has(f)) registre.fichiers[f] = e;
  if (da(`lot-${n}.befunde.json`)) lotsGelesen.push(n);
}

// ---------- belege ----------
function belegOk(b) {
  if (!b || typeof b !== "string") return false;
  const m = b.match(/^([^\s:()]+\.(?:jsx?|mjs|cjs|ts|tsx|sql|json)):(\d+)/);
  if (!m) return false;
  const f = path.join(WURZEL, m[1]);
  return fs.existsSync(f) && fs.readFileSync(f, "utf8").split("\n").length >= Number(m[2]);
}
const belegFehler = [];
const pruef = (b, wo) => { if (b && typeof b === "string" && /:\d+/.test(b) && !belegOk(b.split(/\s/)[0])) belegFehler.push(`${wo}: ${b}`); };

// ---------- befunde ----------
const basis = { gestes: [], techniques: [], ablaeufe: [], occurrences: 0, perimetre: fs.readFileSync(path.join(HIER, "perimetre.txt"), "utf8").split("\n").filter(Boolean) };
const ablaeufe = new Map(); const row = []; const schutz = []; const lohnE = []; const katAlt = []; const schreib = []; const zweifel = [];
const uniq = (a) => [...new Set(a.filter(Boolean))];
const KORR = da("korrekturen.json") ? lesen("korrekturen.json").belege : {};
const korrRe = Object.keys(KORR).length ? new RegExp(Object.keys(KORR).sort((a, b) => b.length - a.length).map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?!\\d)").join("|"), "g") : null;
const korrigieren = (o) => JSON.parse(JSON.stringify(o), (k, v) => (typeof v === "string" && korrRe ? v.replace(korrRe, (m) => KORR[m]) : v));
for (const n of lotsGelesen) {
  const b = korrigieren(lesen(`lot-${n}.befunde.json`));
  for (const a of b.ablaeufe || []) {
    a.lot = uniq([...(a.lot || []), Number(n)]);
    const alt = ablaeufe.get(a.id);
    if (!alt) { ablaeufe.set(a.id, a); continue; }
    const g = new Set(alt.schritte.map((s) => s.geste));
    for (const s of a.schritte || []) if (!g.has(s.geste)) alt.schritte.push(s);
    alt.schritte.forEach((s, i) => { s.nr = i + 1; });
    alt.weiter = uniq([...(alt.weiter || []), ...(a.weiter || [])]);
    alt.weiter_soll = [...(alt.weiter_soll || []), ...(a.weiter_soll || [])];
    alt.katalog_alt = uniq([...(alt.katalog_alt || []), ...(a.katalog_alt || [])]);
    alt.lot = uniq([...alt.lot, Number(n)]);
    for (const k of ["erkennung", "signal", "endSignal"]) if (!alt[k]?.beleg && a[k]?.beleg) alt[k] = a[k];
  }
  for (const x of b.regler_ohne_wirkung || []) row.push({ ...x, lot: Number(n) });
  const SB = (da("korrekturen.json") ? lesen("korrekturen.json").schutz_beleg : null) || {};   // B2 : preuve d'un plafond corrigée (relue)
  for (const x of b.schutz || []) schutz.push({ ...x, ...(SB[x.id] ? { beleg: SB[x.id], beleg_vorher: x.beleg } : {}), lot: Number(n) });
  for (const x of b.einstiege || b.lohn_einstiege || []) lohnE.push({ ...x, lot: Number(n) });
  for (const x of b.katalog_alt || []) katAlt.push({ ...x, lot: Number(n) });
  for (const x of b.schreibgesten || []) schreib.push({ ...x, lot: Number(n) });
  for (const x of b.zweifel || []) zweifel.push({ lot: Number(n), text: typeof x === "string" ? x : JSON.stringify(x) });
}

for (const x of (da("korrekturen.json") ? lesen("korrekturen.json").zweifel : null) || []) zweifel.push({ lot: "Fusion", text: x });

// ---------- gestes : base grep + gestes des lecteurs ----------
const gestes = basis.gestes.map((g) => ({ ...g }));
const gIds = new Set(gestes.map((g) => g.id));
function gesteDazu(id, s, quelle) {
  if (gIds.has(id)) return;
  const wo = [s.beleg].filter((x) => belegOk(String(x || "").split(/\s/)[0])).map((x) => x.split(/\s/)[0]);
  const recht = belegOk(String(s.rechtZeile || "").split(/\s/)[0]) ? s.rechtZeile : (wo[0] ? `${wo[0]} (kein eigenes Recht im Code: Profil des Aufrufers)` : null);
  gestes.push({ id, titel: s.titel_de || id, schreibt: s.schreibt || "—", ecran: s.schirm || null, ausloeser: "lecture", ...profilNorm(s.profil),
    recht: recht || "—", peutAussi: s.auch || [], folge: [], signale: [], fuer: null, notiz: `D5bis, ${quelle}`, aktiv: true, wo });
  gIds.add(id);
}
for (const s of schreib) gesteDazu(s.id, { ...s, titel_de: s.titel_de || s.id }, `Lot ${s.lot}`);

// ---------- Abläufe ----------
// ---------- enchaînement entre lots (d5bis/verkettung.json, prouvé par le code) ----------
const verk = da("verkettung.json") ? lesen("verkettung.json") : { links: [], soll: [], duplikate: [], anschluss: [] };
const fusion = new Map();
for (const d of verk.duplikate || []) {
  const a = ablaeufe.get(d.behalten); const b = ablaeufe.get(d.fusionner_in);
  if (!a || !b || a === b) continue;
  const g = new Set(a.schritte.map((s) => s.geste));
  for (const s of b.schritte || []) if (!g.has(s.geste)) a.schritte.push(s);
  a.schritte.forEach((s, i) => { s.nr = i + 1; });
  a.weiter = uniq([...(a.weiter || []), ...(b.weiter || [])]);
  a.weiter_soll = [...(a.weiter_soll || []), ...(b.weiter_soll || [])];
  a.katalog_alt = uniq([...(a.katalog_alt || []), ...(b.katalog_alt || [])]);
  a.lot = uniq([...a.lot, ...b.lot]);
  a.fusioniert = uniq([...(a.fusioniert || []), b.id]);
  fusion.set(b.id, a.id); ablaeufe.delete(b.id);
}
const umleiten = (id) => fusion.get(id) || id;
const linkBeleg = new Map();
for (const l of verk.links || []) {
  const von = ablaeufe.get(umleiten(l.von)); const nach = umleiten(l.nach);
  if (!von || !ablaeufe.has(nach) || von.id === nach) continue;
  von.weiter = uniq([...(von.weiter || []), nach]);
  linkBeleg.set(`${von.id}>${nach}`, { schreibt: l.schreibt, liest: l.liest, signal: l.signal });
  pruef(l.schreibt, `link ${von.id}>${nach}`); pruef(l.liest, `link ${von.id}>${nach}`);
}
const extern = new Map(); const externVon = new Map();   // B2 : enchaînement avec D5 (verkettung.json « extern »)
for (const l of verk.extern || []) {
  const von = umleiten(l.von), nach = umleiten(l.nach);
  pruef(l.schreibt, `extern ${von}>${nach}`); pruef(l.liest, `extern ${von}>${nach}`);
  const e = { schreibt: l.schreibt, liest: l.liest, signal: l.signal };
  if (ablaeufe.has(von)) extern.set(von, [...(extern.get(von) || []), { nach, ...e }]);
  if (ablaeufe.has(nach)) externVon.set(nach, [...(externVon.get(nach) || []), { von, ...e }]);
}
for (const x of verk.soll || []) { const a = ablaeufe.get(umleiten(x.von)); if (a) a.weiter_soll = [...(a.weiter_soll || []), { nach: umleiten(x.nach), anschluss_de: x.anschluss_de }]; }
const anschlussVon = new Map((verk.anschluss || []).map((x) => [umleiten(x.ablauf), x.anschluss_de]));
for (const a of ablaeufe.values()) {
  a.weiter = uniq((a.weiter || []).map(umleiten)).filter((w) => w !== a.id);
  const seen = new Set();
  a.weiter_soll = (a.weiter_soll || []).map((x) => ({ ...x, nach: umleiten(x.nach) })).filter((x) => { const k = `${x.nach}|${x.anschluss_de}`; if (seen.has(k)) return false; seen.add(k); return true; });
}
const ids = new Set(ablaeufe.keys());
const eingehend = new Map();
for (const a of ablaeufe.values()) for (const w of a.weiter || []) if (ids.has(w)) eingehend.set(w, [...(eingehend.get(w) || []), a.id]);
const stufenZahl = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }; const stufenOhne = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
const ereignisse = []; const isoliert = [];
const liste = [...ablaeufe.values()].sort((x, y) => x.id.localeCompare(y.id)).map((a) => {
  for (const s of a.schritte || []) {
    gesteDazu(s.geste, s, a.id);
    for (const k of ["1", "2", "3", "4", "5"]) { if (s.ausfuehrung?.[k] && belegOk(String(s.ausfuehrung[k]).split(/\s/)[0])) stufenZahl[k]++; else stufenOhne[k]++; }
    pruef(s.beleg, `${a.id}#${s.nr}`);
  }
  pruef(a.ereignis?.beleg, `${a.id}.ereignis`);
  ereignisse.push({ ablauf: a.id, ...a.ereignis, erkennung: a.erkennung, signal: a.signal });
  const weiter = (a.weiter || []).filter((w) => ids.has(w));
  const weiterOffen = (a.weiter || []).filter((w) => !ids.has(w));
  const von = eingehend.get(a.id) || [];
  if (!weiter.length && !weiterOffen.length && !von.length && !extern.has(a.id) && !externVon.has(a.id)) isoliert.push({ ablauf: a.id, titel_de: a.titel_de,
    anschluss_de: anschlussVon.get(a.id) || (a.weiter_soll || []).map((x) => `${x.nach}: ${x.anschluss_de}`).join(" ; ") || "kein Anschluss im Code: Endsignal als Ereignis eines Folge-Ablaufs registrieren" });
  return {
    id: a.id, titre_de: a.titel_de, lot: a.lot,
    ereignis: a.ereignis, erkennung: a.erkennung, signal: a.signal, endSignal: a.endSignal,
    schritte: (a.schritte || []).map((s, i) => ({ geste: s.geste, ...profilNorm(s.profil), ecran: s.schirm || null,
      nr: i + 1, titel_de: s.titel_de, beleg: s.beleg, schreibt: s.schreibt, auch: s.auch || [], rechtZeile: s.rechtZeile,
      stufen: Object.fromEntries(["1", "2", "3", "4", "5"].map((k) => { const v = String(s.stufen?.[k] ?? "—");
        return [k, !(s.ausfuehrung?.[k]) && !/^Regler ohne Wirkung/.test(v) ? `Regler ohne Wirkung: ${v}` : v]; })),
      ausfuehrung: Object.fromEntries(["1", "2", "3", "4", "5"].map((k) => [k, s.ausfuehrung?.[k] || null])), regler: s.regler, schutz: s.schutz || null })),
    weiter, weiter_beleg: weiter.map((w) => linkBeleg.get(`${a.id}>${w}`) || { im_lot: true }), ...(weiterOffen.length ? { weiterOffen } : {}), ...(a.fusioniert ? { fusioniert: a.fusioniert } : {}), weiter_soll: a.weiter_soll || [], von, ...(extern.has(a.id) ? { weiter_extern: extern.get(a.id) } : {}), ...(externVon.has(a.id) ? { von_extern: externVon.get(a.id) } : {}),
    verkettung_stufe: a.verkettung_stufe, katalog_alt: a.katalog_alt || [],
  };
});

// ---------- ancien catalogue ----------
const modelle = JSON.parse(fs.readFileSync(path.join(WURZEL, "src/lib/zwilling/katalogModelle-1204.gen.json"), "utf8")).modelle.map((m) => m.id);
const urteil = new Map();
const rang = { ersetzt: 3, identisch: 2, veraltet: 1 };
for (const k of katAlt) { if (!modelle.includes(k.id)) continue; const alt = urteil.get(k.id); if (!alt || (rang[k.urteil] || 0) > (rang[alt.urteil] || 0)) urteil.set(k.id, { ...k, belege: uniq([...(alt?.belege || []), k.beleg]) }); else alt.belege = uniq([...(alt.belege || []), k.beleg]); }
for (const a of liste) for (const id of a.katalog_alt) if (modelle.includes(id) && !urteil.has(id)) urteil.set(id, { id, urteil: "ersetzt", durch: a.id, belege: [a.ereignis?.beleg].filter(Boolean) });
const katalogAlt = modelle.filter((id) => urteil.has(id)).map((id) => { const u = urteil.get(id); const h = (da("korrekturen.json") ? lesen("korrekturen.json").katalog_hinweis : null) || {}; return { ...u, ...(h[id] ? { hinweis_de: h[id] } : {}), durch: umleiten(((da("korrekturen.json") ? lesen("korrekturen.json").katalog_durch : null) || {})[id] || u.durch), urteile_der_lots: katAlt.filter((k) => k.id === id).map((k) => `Lot ${k.lot}: ${k.urteil}${k.durch ? ` → ${umleiten(k.durch)}` : ""}`) }; });
const nichtBeruehrt = modelle.filter((id) => !urteil.has(id));

// ---------- synthèse : où les niveaux se règlent, qui les exécute ----------
const alleSchritte = liste.flatMap((a) => a.schritte);
const verteil = (xs) => xs.reduce((m, x) => ((m[x || "—"] = (m[x || "—"] || 0) + 1), m), {});
const synthese = {
  regler_wo: verteil(alleSchritte.map((s) => s.regler?.wo)),
  regler_ebene: verteil(alleSchritte.map((s) => s.regler?.ebene)),
  verkettung_stufe: verteil(liste.map((a) => a.verkettung_stufe?.art)),
  schutz_art: verteil(schutz.map((x) => x.art)),
  regler_ohne_wirkung_art: verteil(row.map((x) => x.art)),
  ereignis_art: verteil(liste.map((a) => a.ereignis?.art)),
  erkennung_fehlt: liste.filter((a) => a.erkennung?.fehlt_de).length,
  // Le constat d'ensemble, écrit d'après les lignes citées (lues dans les lots) :
  stufen_speicher_de: [
    "Katalogzeile (zwilling_autonomie, 1–5): gesetzt über RPC zwilling_autonomie_setzen supabase/migrations/20261213090000_zwilling_regler.sql:459 (Regler); gelesen nur vom gemeinsamen Ja der Ketten src/lib/ketten/eineHand.js:66 (ab Stufe 3) und dauerauftragHand src/lib/ketten/eineHand.js:82 (ab Stufe 4); Kern- und zugewiesene Schritte ignorieren die Stufe src/lib/ketten/eineHand.js:67.",
    "Autopilot-Domäne (1–5): gelesen einmal beim Start über autopilot_stufen_lesen src/lib/autopilot/autopilot.js:45, ausgewertet in autopilotStufe/autopilotDarf src/lib/autopilot/autopilot.js:51; nach einer Änderung am Regler bis zum Neuladen veraltet.",
    "Netz-Steuerung (0–3, je Funktion oder global): Auswahl nur 0–3 src/modules/tagesbericht/components/NetzSteuerung.jsx:257, angewandt über src/modules/planspiel1215/gesten/netzSteuerung.js:72; Lohn auf 0, Schutz auf 1 gedeckelt src/modules/tagesbericht/components/NetzSteuerung.jsx:261; Stufen 4 und 5 gibt es dort nicht.",
    "Katalog-Standard: NIVEAU_MAX = 3 src/lib/zwilling/katalog.js:76, ein Schutz deckelt auf 1 src/lib/zwilling/katalog.js:360 — als Konstante, nicht als Regler.",
    "Stufe 5 „Lernt selbst“ ist in STUFEN als „Noch nicht verfügbar“ beschrieben src/modules/zwillingRegler/etape7/stand.js:100.",
  ],
  anschluss_de: [
    "EIN Lesepunkt für die Stufe: eine RPC zwilling_stufe_fuer(ablauf, schritt), die Schritt > Ablauf > Bereich > Standard auflöst und die heutigen vier Speicher (Katalogzeile, Autopilot-Domäne, Netz-Steuerung, katalog.js) zusammenführt; JEDER Ausführer (Ketten-Repository, Netz-Motor, Autopilot-Crons, verhalten/*, Edge-Funktionen) fragt sie vor jedem Schritt — heute lesen 213 von 245 Schritten keine Stufe.",
    "Verkettung: das Folge-Ablauf startet mit der Stufe seines Auslösers (geerbt), außer es hat eine eigene Zeile; ein Regler „Kette“ setzt die Stufe aller Abläufe einer Kette mit einem Schieber.",
    "Schutz als Regler: jeder Deckel (Liste `schutz`) wird eine Zeile zwilling_schutz_deckel(art, deckel_standard, deckel) — Standard = heutiger Wert, von der Geschäftsführung bis Stufe 5 anhebbar, mit Verlauf.",
    "Stufe 4/5 brauchen Ausführungswege: für die Schritte ohne `ausfuehrung[4]`/`ausfuehrung[5]` fehlt der Code, der den Schritt selbst ausführt (mit Einspruchsfrist) bzw. aus dem Verlauf lernt.",
    "Erkennung: Abläufe mit `erkennung.fehlt_de` werden heute nur beim Öffnen eines Schirms erkannt — ein Server-Cron oder Trigger muss das Ereignis melden (zwilling_ereignis_melden).",
  ],
};

const zaehl = (k) => liste.flatMap((a) => a.schritte).reduce((m, s) => ((m[s[k]] = (m[s[k]] || 0) + 1), m), {});
const d5 = {
  _was: "D-LOHN : la paie — LECTURE LIGNE PAR LIGNE (registre lohn/registre-lecture.json), rassemblée par lohn/zusammenfuehren.mjs. gestes/techniques : base grep de d5-erzeugen.py + gestes relevés par les lecteurs.",
  format: "D5 + Champs D5bis (FORMAT.md)",
  perimetre: basis.perimetre,
  stufen: STUFEN,
  lecture: { lots: lotsGelesen.map(Number), fichiers: Object.keys(registre.fichiers).length, lignes: Object.values(registre.fichiers).reduce((s, e) => s + (e.lignes || 0), 0) },
  gestes, ablaeufe: liste, techniques: basis.techniques,
  synthese, ereignisse, isoliert,
  regler_ohne_wirkung: row, schutz, einstiege: lohnE,
  katalog_alt: katalogAlt, katalog_alt_nicht_beruehrt: nichtBeruehrt,
  zweifel, beleg_fehler: belegFehler,
  zaehlung: { ablaeufe: liste.length, ereignisse: ereignisse.length, schritte: liste.reduce((s, a) => s + a.schritte.length, 0),
    schritte_mit_ausfuehrung_je_stufe: stufenZahl, schritte_ohne_ausfuehrung_je_stufe: stufenOhne,
    regler_ohne_wirkung: row.length, schutz: schutz.length, einstiege: lohnE.length,
    katalog_alt: katalogAlt.reduce((m, k) => ((m[k.urteil] = (m[k.urteil] || 0) + 1), m), {}), isoliert: isoliert.length,
    schritte_je_profil: zaehl("profil") },
  occurrences: basis.occurrences,
};

// ---------- D5.md ----------
const t = (x) => String(x ?? "—").replace(/\|/g, "\\|").replace(/\n/g, " ");
const L = [];
L.push("# D-LOHN — die Lohn-Abläufe : Ereignis → Signal → Ablauf → Stufe (Lesen mit Ausnahme der Geschäftsführung, kein Code geändert)", "");
L.push("Relevé dans le CODE, lu ligne par ligne (registre `lohn/registre-lecture.json`, contrôle `scripts/lecture/registre-pruefen.mjs`). Rassemblé par `lohn/zusammenfuehren.mjs`. Exception de la Geschäftsführung : la paie est LUE, aucune ligne de code n'est modifiée.", "");
L.push(`Lots lus : ${d5.lecture.lots.join(", ")} · ${d5.lecture.fichiers} fichiers · ${d5.lecture.lignes} lignes.`, "");
L.push("## Zählung", "", "| | |", "|---|---|");
L.push(`| Abläufe | ${d5.zaehlung.ablaeufe} |`, `| Ereignisse | ${d5.zaehlung.ereignisse} |`, `| Schritte | ${d5.zaehlung.schritte} |`);
for (const s of STUFEN) L.push(`| Schritte mit Code für Stufe ${s.n} (${s.name}) | ${stufenZahl[s.n]} (ohne: ${stufenOhne[s.n]}) |`);
L.push(`| Regler ohne Wirkung | ${row.length} |`, `| Schutz-Deckel | ${schutz.length} |`, `| Einstiege aus D2/D4/D5bis verbunden | ${lohnE.length} |`, `| Isolierte Abläufe | ${isoliert.length} |`);
L.push(`| Altkatalog | ${Object.entries(d5.zaehlung.katalog_alt).map(([k, v]) => `${k} ${v}`).join(" · ")} · nicht berührt ${nichtBeruehrt.length} |`, "");
L.push("## Synthese — wo die Stufe sich einstellt, wer sie ausführt", "");
L.push(`- Regler je Schritt: ${Object.entries(synthese.regler_wo).map(([k, v]) => `${k} ${v}`).join(" · ")}`);
L.push(`- Ebene: ${Object.entries(synthese.regler_ebene).map(([k, v]) => `${k} ${v}`).join(" · ")}`);
L.push(`- Verkettung der Stufe: ${Object.entries(synthese.verkettung_stufe).map(([k, v]) => `${k} ${v}`).join(" · ")}`);
L.push(`- Ereignisse: ${Object.entries(synthese.ereignis_art).map(([k, v]) => `${k} ${v}`).join(" · ")} · Erkennung fehlt: ${synthese.erkennung_fehlt}`);
L.push(`- Regler ohne Wirkung: ${Object.entries(synthese.regler_ohne_wirkung_art).map(([k, v]) => `${k} ${v}`).join(" · ")}`, "");
L.push("### Die Stufen-Speicher heute", ""); for (const x of synthese.stufen_speicher_de) L.push(`- ${x}`);
L.push("", "### Anschluss (was gebaut werden muss, damit ein Regler wirkt)", ""); for (const x of synthese.anschluss_de) L.push(`- ${x}`);
L.push("", "## Abläufe", "");
for (const a of liste) {
  L.push(`### \`${a.id}\` — ${t(a.titre_de)}`, "");
  L.push(`- Ereignis (${t(a.ereignis?.art)}): ${t(a.ereignis?.text_de)} — \`${t(a.ereignis?.beleg)}\``);
  L.push(`- Erkennung heute: ${t(a.erkennung?.heute)}${a.erkennung?.fehlt_de ? ` — fehlt: ${t(a.erkennung.fehlt_de)}` : ""}`);
  L.push(`- Signal: ${t(a.signal?.name)} (\`${t(a.signal?.beleg)}\`) · Endsignal: ${t(a.endSignal?.name)} (\`${t(a.endSignal?.beleg)}\`)`);
  if (a.weiter_extern || a.von_extern) L.push(`- D5 : ${[...(a.von_extern || []).map((x) => `von ${x.von}`), ...(a.weiter_extern || []).map((x) => `weiter ${x.nach}`)].join(" · ")}`);
  L.push(`- weiter: ${a.weiter.join(", ") || "—"}${a.weiterOffen ? ` · offen: ${a.weiterOffen.join(", ")}` : ""} · von: ${a.von.join(", ") || "—"}`);
  if (a.weiter_soll.length) L.push(`- weiter (Soll): ${a.weiter_soll.map((x) => `${t(x.nach)} — ${t(x.anschluss_de)}`).join(" ; ")}`);
  L.push(`- Verkettung der Stufe: ${t(a.verkettung_stufe?.art)} (\`${t(a.verkettung_stufe?.beleg)}\`) · Altkatalog: ${a.katalog_alt.join(", ") || "—"}`, "");
  L.push("| # | Geste | Profil | Regler | 1 | 2 | 3 | 4 | 5 |", "|---|---|---|---|---|---|---|---|---|");
  for (const s of a.schritte) L.push(`| ${s.nr} | \`${t(s.geste)}\`<br><sub>${t(s.titel_de)} · ${t(s.beleg)}</sub> | ${t(s.profil)}${s.auch.length ? `<br><sub>auch ${s.auch.join(", ")}</sub>` : ""}<br><sub>${t(s.rechtZeile)}</sub> | ${t(s.regler?.wo)} / ${t(s.regler?.ebene)}<br><sub>${t(s.regler?.beleg)}</sub>${s.schutz ? `<br>Schutz ${t(s.schutz)}` : ""} | ${["1", "2", "3", "4", "5"].map((k) => `${t(s.stufen?.[k])}<br><sub>${t(s.ausfuehrung?.[k])}</sub>`).join(" | ")} |`);
  L.push("");
}
L.push("## Regler ohne Wirkung", "", "| id | Art | Regler | Beleg | Anschluss |", "|---|---|---|---|---|");
for (const x of row) L.push(`| ${t(x.id)} | ${t(x.art)} | ${t(x.regler)} | \`${t(x.beleg)}\` | ${t(x.anschluss_de)} |`);
L.push("", "## Schutz (Deckel, künftig als Regler — Standard wie heute)", "", "| id | Art | Deckel | Beleg | heute | als Regler |", "|---|---|---|---|---|---|");
for (const x of schutz) L.push(`| ${t(x.id)} | ${t(x.art)} | ${t(x.deckel)} | \`${t(x.beleg)}\` | ${t(x.text_de)} | ${t(x.als_regler_de)} |`);
L.push("", "## Isolierte Abläufe (Lücke, mit Anschluss)", "");
for (const x of isoliert) L.push(`- \`${x.ablauf}\` ${t(x.titel_de)} — ${t(x.anschluss_de)}`);
L.push("", "## Altkatalog (53 Modelle, src/lib/zwilling/katalogModelle-1204.gen.json)", "", "| Modell | Urteil | durch | Beleg |", "|---|---|---|---|");
for (const k of katalogAlt) L.push(`| ${k.id} | ${k.urteil}${k.hinweis_de ? `<br><sub>${t(k.hinweis_de)}</sub>` : ""} | ${t(k.durch)} | ${(k.belege || [k.beleg]).map((b) => `\`${t(b)}\``).join(" ")} |`);
L.push("", `Nicht berührt durch diesen Perimeter (andere Dissektionen): ${nichtBeruehrt.join(", ") || "—"}`);
L.push("", "## Einstiege aus D2, D4 und D5bis → Lohn-Ablauf", "", "| Quelle | Eintrag | Ablauf | Beleg |", "|---|---|---|---|");
for (const x of lohnE) L.push(`| ${t(x.quelle)} | ${t(x.eintrag || x.text_de)} | ${t(x.ablauf)} | \`${t(x.beleg)}\` |`);
L.push("", "## Zweifel", "");
for (const x of zweifel) L.push(`- Lot ${x.lot}: ${t(x.text)}`);
if (belegFehler.length) { L.push("", "## Belege ohne passende Zeile (zu prüfen)", ""); for (const x of belegFehler) L.push(`- ${t(x)}`); }
L.push("");

const ausgaben = [
  [path.join(HIER, "registre-lecture.json"), JSON.stringify(registre, null, 1) + "\n"],
  [path.join(HIER, "DL.json"), JSON.stringify(d5, null, 1) + "\n"],
  [path.join(HIER, "DL.md"), L.join("\n")],
];
if (process.argv.includes("--check")) {
  const alt = ausgaben.filter(([f, c]) => !fs.existsSync(f) || fs.readFileSync(f, "utf8") !== c);
  alt.forEach(([f]) => console.log("NICHT AKTUELL", path.relative(WURZEL, f)));
  process.exit(alt.length ? 1 : 0);
}
for (const [f, c] of ausgaben) fs.writeFileSync(f, c);
console.log(JSON.stringify(d5.zaehlung));
