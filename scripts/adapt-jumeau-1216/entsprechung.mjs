#!/usr/bin/env node
// =============================================================================
// ADAPT JUMEAU 16.12 — la correspondance ancien pas (v2-1207, profilVerteilungV2.json) → nouveau catalogue
// (ablaeufeV2_1216.gen.json, tiré du code). Écrit src/lib/zwilling/entsprechung1216.gen.json.
// Usage : node scripts/adapt-jumeau-1216/entsprechung.mjs [--check]
//
// Pour chaque pas de l'ancien catalogue (Schritte + nicht_anwendbar), dans l'ordre :
//   1. retiré  : listé dans RAUS (audit ABL, commit e75ece0a05 ; extrait dans raus-e75ece0a05.json) —
//                art « hors_app » (LEX, ZAHL, RE, STB, KUNDE, ORT, PAPIER, EXTERN, APP), « fantome » (PHANTOM) ;
//      fondu  : RAUS « DUP » — le même geste est déjà un autre pas (cible citée) ;
//   2. lohn    : un pas de paie (nicht_anwendbar grund « lohn ») — titre seul, des deux côtés ;
//   3. repris  : un geste de l'annexe A (docs/ablaeufe-1216/ANNEXE-A-GESTES.md, tableau A) porte ce pas, et un Schritt
//                du nouveau catalogue a son `geste` dans le même fichier à ±8 lignes ou le même nom de fonction ;
//   4. repris  : (« titel ») sinon, un Schritt du même profil dont le titre partage assez de mots (Jaccard ≥ 0,3) ;
//   5. offen   : sinon — le geste n'est pas encore dans une dissection livrée (D2, D4, D5 : lot ABL) ; le banc les compte.
// Aucune lecture réseau, aucune paie lue (les pas de paie ne sont que des titres dans les deux catalogues).
// =============================================================================
import fs from "node:fs";
import path from "node:path";

const WURZEL = process.cwd();
const ALT = JSON.parse(fs.readFileSync(path.join(WURZEL, "src/modules/tagesbericht/profilVerteilungV2.json"), "utf8"));
const NEU = JSON.parse(fs.readFileSync(path.join(WURZEL, "src/modules/planspiel1215/lesen/ablaeufeV2_1216.gen.json"), "utf8"));
const RAUS = JSON.parse(fs.readFileSync(path.join(WURZEL, "scripts/adapt-jumeau-1216/raus-e75ece0a05.json"), "utf8"));
const ANNEXE = fs.readFileSync(path.join(WURZEL, "docs/ablaeufe-1216/ANNEXE-A-GESTES.md"), "utf8");
const ZIEL = path.join(WURZEL, "src/lib/zwilling/entsprechung1216.gen.json");

// Deutsch für die Begründungen (Sprachregel 18.12 : jeder Text eines erreichbaren JSON ist Deutsch). raus-e75ece0a05.json
// bleibt der unveränderte Auszug ; die Übersetzung geschieht hier. Ein Code / Zusatz ohne Eintrag bleibt wie er ist
// (francais-sichtbar meldet ihn dann).
const GRUENDE_DE = {
  LEX: "Buchung in Lexoffice: geschieht in Lexoffice, nicht in der App (nur Tankbelege haben eine Brücke, und die bleibt manuell).",
  ZAHL: "Zahlung / Kontoführung: kein Bildschirm und kein Handgriff in der App (modules/konto schreibt nichts).",
  RE: "Ausgangsrechnung schreiben, Tabelle, Storno: nicht in der App (ln/rechnungRepository.js gleicht nur Rechnung↔LN ab).",
  STB: "Steuerberater, Finanzamt, Bilanz: außerhalb der App.",
  KUNDE: "Kundenkontakt (Anruf, Post): kein Kundenkanal in der App.",
  ORT: "Handgriff vor Ort (Unfallort, Sicherung): die App sieht ihn nicht und ermöglicht ihn nicht.",
  PAPIER: "Papierpost (Anhörungsbogen): kein Objekt in der App.",
  EXTERN: "Externes Portal ohne Anbindung (Vergabeportale, Abgabe des Angebots).",
  PHANTOM: "Kein Bildschirm und kein Handgriff hinter diesem Schritt (Inventar der Handgriffe, Tabelle C).",
  DUP: "Doppelt: derselbe Handgriff ist schon ein Schritt eines anderen Ablaufs.",
  APP: "App und Tabellen verbessern: Arbeit außerhalb der App.",
};
const ZUSATZ_DE = {
  "le Zwilling la démarre": "der Zwilling startet sie",
  "pas d'objet Auslage rattaché à un Einsatz": "kein Objekt Auslage, das an einem Einsatz hängt",
  "pas d'objet Eingangsrechnung": "kein Objekt Eingangsrechnung",
  "pas d'objet Tankfreigabe permanente Fahrer↔Fahrzeug": "kein Objekt dauerhafte Tankfreigabe Fahrer↔Fahrzeug",
  "pas d'objet Tankkarte ; la Freigabe se fait par Anfrage": "kein Objekt Tankkarte; die Freigabe läuft über eine Anfrage",
  "pas de liste Altfälle ; remplacé par fall_dossier (smart/dossierRepository.js)": "keine Liste Altfälle; ersetzt durch fall_dossier (smart/dossierRepository.js)",
  "remplacé par fall_dossier#2": "ersetzt durch fall_dossier#2",
  "remplacé par fall_dossier#3": "ersetzt durch fall_dossier#3",
  "seulement un écran générique, aucun geste": "nur ein allgemeiner Bildschirm, kein Handgriff",
};
const zusatzDe = (z) => ZUSATZ_DE[z] || z.replace(/\(([^)]*)\)/g, (m, inner) => (ZUSATZ_DE[inner] ? `(${ZUSATZ_DE[inner]})` : m));

const HORS_APP = new Set(["LEX", "ZAHL", "RE", "STB", "KUNDE", "ORT", "PAPIER", "EXTERN", "APP"]);
const txt = (v) => (v == null ? "" : String(v).trim());

// ---- l'ancien catalogue, pas par pas ----------------------------------------------------------------------------------
const alt = [];
const altNamen = new Map(ALT.ablaeufe.map((a) => [a.id, a.name]));
for (const a of ALT.ablaeufe) for (const s of a.schritte || []) {
  const profile = s.profil ? [s.profil] : (s.teile || []).map((t) => t.profil).filter(Boolean);
  alt.push({ key: `${a.id}#${s.nr}`, ablauf: a.id, nr: s.nr, titel: txt(s.titel), profile: [...new Set(profile)], lohn: false });
}
for (const e of ALT.nicht_anwendbar || []) {
  const key = `${e.ablauf_id}#${e.nr}`;
  if (alt.some((x) => x.key === key)) continue;
  alt.push({ key, ablauf: e.ablauf_id, nr: e.nr, titel: txt(e.titel), profile: [...new Set((e.teile || []).map((t) => t.profil).filter(Boolean))], lohn: e.grund === "lohn", grund: e.grund });
}
alt.sort((a, b) => (a.ablauf < b.ablauf ? -1 : a.ablauf > b.ablauf ? 1 : a.nr - b.nr));

// ---- le nouveau catalogue ----------------------------------------------------------------------------------------------
const neu = [];
for (const a of NEU.ablaeufe) for (const s of a.schritte || []) {
  const [datei, zeile] = txt(s.geste).split(":");
  neu.push({ ablauf: a.id, ablaufName: a.name, nr: s.nr, titel: txt(s.titel), profil: s.profil, gesteId: s.gesteId, datei, zeile: Number(zeile) || 0 });
}

// ---- annexe A, tableau A : geste (fichier:ligne, nom) → pas de l'ancien catalogue -------------------------------------
// une cellule de gestes : « name src/…/x.js:12 », « name x.js:12 », « name :12 » (fichier par défaut du module, colonne 1)
function standardDatei(modul) {
  const m = txt(modul);
  if (m.includes("/")) { for (const k of [`src/${m}.js`, `src/${m}.jsx`, `src/${m}/repository.js`]) if (fs.existsSync(path.join(WURZEL, k))) return k; return `src/${m}.js`; }
  return `src/modules/${m}/repository.js`;
}
function gestenAus(modul, zelle) {
  const out = [], basis = standardDatei(modul), dir = basis.replace(/\/[^/]+$/, "");
  for (const m of txt(zelle).matchAll(/(\w+)?\s*((?:src\/)?[\w./-]*?[\w-]+\.(?:jsx?|mjs))?\s*:(\d+)/g)) {
    const datei = m[2] ? (m[2].startsWith("src/") ? m[2] : `${dir}/${m[2].replace(/^.*\//, "")}`) : basis;
    out.push({ name: m[1] || "", datei, zeile: Number(m[3]), dir });
  }
  return out;
}
const gestenVon = new Map();   // "abl#nr" → [{ datei, zeile, name }]
function schritteAus(zelle) {
  const out = [];
  for (const m of zelle.matchAll(/([a-z_]+)#([\d,#\- ]+)/g)) {
    const abl = m[1];
    for (const teil of m[2].split(/[,]/).map((x) => x.replace(/#/g, "").trim()).filter(Boolean)) {
      const r = teil.split("-").map(Number);
      if (r.length === 2 && r.every(Number.isFinite)) for (let n = r[0]; n <= r[1]; n += 1) out.push(`${abl}#${n}`);
      else if (Number.isFinite(r[0])) out.push(`${abl}#${r[0]}`);
    }
  }
  return out;
}
for (const zeile of ANNEXE.split("\n")) {
  if (!zeile.startsWith("|")) continue;
  const z = zeile.split("|").map((x) => x.trim());
  if (z.length < 7) continue;
  const gesten = gestenAus(z[1], z[3]);
  if (!gesten.length) continue;
  for (const k of schritteAus(z[5])) { if (!gestenVon.has(k)) gestenVon.set(k, []); gestenVon.get(k).push(...gesten); }
}

const woerter = (t) => new Set(txt(t).toLowerCase().replace(/[^a-zäöüß0-9 ]/g, " ").split(/\s+/).filter((w) => w.length > 3));
function jaccard(a, b) { const A = woerter(a), B = woerter(b); if (!A.size || !B.size) return 0; let n = 0; for (const w of A) if (B.has(w)) n += 1; return n / (A.size + B.size - n); }

const ziel = (n) => ({ ablauf: n.ablauf, nr: n.nr, gesteId: n.gesteId, profil: n.profil });
const zeilen = [];
for (const s of alt) {
  const r = RAUS.raus[s.key];
  const basis = { alt: s.key, altAblauf: altNamen.get(s.ablauf) || s.ablauf, titel: s.titel, profile: s.profile };
  if (r) {
    const [code, grund] = r;
    if (code === "DUP") zeilen.push({ ...basis, status: "fondu", art: "doublon", grund: `${GRUENDE_DE.DUP}${grund ? ` ${zusatzDe(grund)}` : ""}`, nach: (grund || "").replace(/^=\s*/, "").split(" ")[0] || null });
    else zeilen.push({ ...basis, status: "retire", art: HORS_APP.has(code) ? "hors_app" : "fantome", code, grund: `${GRUENDE_DE[code] || RAUS.gruende[code] || code}${grund ? ` (${zusatzDe(grund)})` : ""}` });
    continue;
  }
  if (s.lohn || (s.profile.length && s.profile.every((p) => p === "lohn"))) { zeilen.push({ ...basis, status: "lohn", grund: "Lohn: nur der Titel, nie gespielt (beide Kataloge)." }); continue; }
  const gesten = gestenVon.get(s.key) || [];
  const treffer = [];
  for (const g of gesten) for (const n of neu) {
    const name = txt(n.gesteId).split(".").pop();
    if ((g.name && name === g.name && n.datei.startsWith(g.dir)) || (n.datei === g.datei && Math.abs(n.zeile - g.zeile) <= 8)) treffer.push(n);
  }
  const eindeutig = [...new Map(treffer.map((n) => [n.gesteId, n])).values()];
  if (eindeutig.length) {
    const passend = eindeutig.filter((n) => !s.profile.length || s.profile.includes(n.profil));
    const wahl = (passend.length ? passend : eindeutig).sort((a, b) => jaccard(s.titel, b.titel) - jaccard(s.titel, a.titel)).slice(0, 3);
    zeilen.push({ ...basis, status: "repris", art: "geste", nach: wahl.map(ziel) });
    continue;
  }
  const kandidaten = neu.filter((n) => !s.profile.length || s.profile.includes(n.profil)).map((n) => [n, jaccard(s.titel, n.titel)]).filter(([, j]) => j >= 0.3).sort((a, b) => b[1] - a[1]);
  if (kandidaten.length) { zeilen.push({ ...basis, status: "repris", art: "titel", nach: kandidaten.slice(0, 2).map(([n]) => ziel(n)) }); continue; }
  if (gesten.length) { zeilen.push({ ...basis, status: "offen", art: "geste_ohne_schritt", gesten: gesten.slice(0, 3).map((g) => `${g.datei}:${g.zeile}`), grund: "Geste in der App (Anhang A), noch kein Schritt im neuen Katalog (D2, D4, D5 : Lot ABL)." }); continue; }
  zeilen.push({ ...basis, status: "offen", grund: "Geste noch in keiner gelieferten Zerlegung (D2, D4, D5 : Lot ABL) — wird beim nächsten Lauf des Rassemblers aufgelöst." });
}

const zaehl = {};
for (const z of zeilen) zaehl[z.status] = (zaehl[z.status] || 0) + 1;
const out = {
  _quelle: "node scripts/adapt-jumeau-1216/entsprechung.mjs — ne pas modifier à la main",
  alt: ALT.version, neu: `${NEU.version} (format ${NEU.format}, ${(NEU.dissectionen || []).join("+")})`,
  zaehlung: zaehl, gesamt: zeilen.length, zeilen,
};
const neuText = `${JSON.stringify(out, null, 1)}\n`;
if (process.argv.includes("--check")) {
  const altText = fs.existsSync(ZIEL) ? fs.readFileSync(ZIEL, "utf8") : "";
  if (altText !== neuText) { console.error("entsprechung1216.gen.json ist nicht aktuell: node scripts/adapt-jumeau-1216/entsprechung.mjs"); process.exit(1); }
  console.log("entsprechung1216.gen.json aktuell");
} else {
  fs.writeFileSync(ZIEL, neuText);
  console.log(JSON.stringify(zaehl), zeilen.length);
}
