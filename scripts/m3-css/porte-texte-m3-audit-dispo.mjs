// M3.audit-dispo — LA PORTE sur un fichier quelconque (le RÉSUMÉ, le RAPPORT) : aucune forme de nom,
// aucune civilité suivie d'un nom. Ne modifie rien, ne cite jamais un nom : code 4 et deux lettres.
// node porte-fichier.mjs <racine du worktree> <fichier> [fichier …]
import fs from "node:fs";
import { execFileSync } from "node:child_process";

const [racine, ...fichiers] = process.argv.slice(2);
if (!racine || !fichiers.length) { console.error("usage : porte-fichier.mjs <racine> <fichier…>"); process.exit(2); }
const CLEFS = "(name|vorname|nachname|nachName|anzeigeName|voll|person|akteur|mitarbeiter|ma|kontakt|melder|empfaenger|absender|unterschrift)";
let brut = "";
try { brut = execFileSync("git", ["-C", racine, "grep", "-hoE", `${CLEFS}\\s*:\\s*"[^"]{2,40}"`, "--", "src"], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }); } catch { /* vide */ }
const NICHT = /^(MA-|Test|Demo|Admin|Alt|Du|Jetzt|Nacht|Lager|Einsatz|Weg|Zahl|PM|TL|Neuer |Niemand|Unbekannt|System|Server|Standard)/i;   // GÉNÉRIQUE SEULEMENT : pas un seul nom propre en dur ici — la porte commune y verrait un nom, et elle aurait raison de se méfier d'une liste de noms écrite dans le dépôt. Un lieu ou un intitulé qui reste dans la liste ne coûte qu'un peu de sur-masquage.
// Une valeur de source peut être une LOCUTION de l'interface (« Ohne Datum », « Neue Woche ») : deux mots
// capitalisés, la forme d'un nom propre, mais aucun collègue derrière. Prise pour un nom, elle ferme la porte
// sur le RÉSUMÉ qui cite un onglet — et une porte qui crie pour rien finit par être désarmée.
const FONCTION = /^(Ohne|Mit|Und|Oder|Der|Die|Das|Den|Dem|Des|Von|Vom|Zum|Zur|Für|Auf|Aus|Bei|Nach|Vor|Über|Unter|Im|Am|An|In|Alle|Alles|Allen|Jede|Jeder|Kein|Keine|Keiner|Neue|Neuer|Neues|Datum|Woche|Wochen|Monat|Monate|Jahr|Jahre|Tag|Tage|Heute|Morgen|Gestern|Später|Zeit|Stunde|Minute|Nicht|Nur|Noch|Schon|Mehr|Weniger|Erste|Letzte|Offen|Offene|Fertig|Aktiv|Gesamt|Summe|Liste|Name|Titel|Text|Datei|Dateien|Ordner|Seite|Karte|Zeile|Spalte|Feld|Wert|Status|Typ|Art|Gruppe|Team|Bereich|Stelle|Ort|Platz|Raum|Haus|Stadt|Land|Nummer|Code|Woche)$/i;
const CAPS = (w) => w.length >= 3 && w === w.toUpperCase() && /[A-ZÄÖÜ]/.test(w);   // une etiquette dancran, pas un patronyme
const estLocution = (v) => v.includes(" ") && v.split(" ").some((w) => FONCTION.test(w) || CAPS(w));
const namen = new Set();
for (const m of brut.matchAll(/"([^"]{2,40})"/g)) {
  const v = m[1].trim(); if (!v || NICHT.test(v)) continue;
  const mots = v.split(/[\s,./_-]+/).filter((w) => /^[A-ZÄÖÜ][\wÄÖÜäöüß'’-]{2,}$/.test(w) && !/\d/.test(w) && !NICHT.test(w));
  if (!mots.length) continue;
  if (mots.length > 1 && !estLocution(mots.join(" "))) namen.add(mots.join(" "));
  for (const w of mots) if (!FONCTION.test(w) && !CAPS(w)) namen.add(w);
}
if (!namen.size) { console.error("PORTE FERMÉE : liste de noms vide ou illisible dans " + racine); process.exit(5); }
const formesDe = (n) => { const t = n.split(" ").filter(Boolean); return [n, ...t, t.join("_"), t.join("-"), t.join("."), t.join("")]; };
const toutes = new Set(); for (const n of namen) for (const v of formesDe(n)) if (v.length >= 4) toutes.add(v);
const ech = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const multi = [...toutes].filter((v) => /[\s_.-]/.test(v) || [...namen].some((n) => n.includes(" ") && v === n.split(" ").join("")));
const par = (l) => l.slice().sort((a, b) => b.length - a.length).map(ech).join("|");
// sur un document en prose, seuls les noms COMPOSÉS et COLLÉS sont sûrs : un mot seul y est trop souvent
// un mot allemand ordinaire. Le document, lui, ne porte pas de texte peint — il porte des sélecteurs et des phrases.
const RE = multi.length ? new RegExp("(" + par(multi) + ")", "gi") : null;
const RE_CIVIL = /\b(Herr|Frau|Hr\.|Fr\.|Dr\.|Prof\.)\s+[A-ZÄÖÜ][\wÄÖÜäöüß'’-]+/g;
let rouge = 0;
for (const f of fichiers) {
  const t = fs.readFileSync(f, "utf8");
  const trouves = new Set();
  if (RE) { RE.lastIndex = 0; for (const m of t.matchAll(RE)) trouves.add(m[0]); }
  RE_CIVIL.lastIndex = 0; if (RE_CIVIL.test(t)) trouves.add("<civilité+nom>");
  if (trouves.size) { rouge++; console.error(`PORTE FERMÉE sur ${f} : ${trouves.size} forme(s) — ` + [...trouves].slice(0, 10).map((x) => x.slice(0, 2) + "…").join(", ")); }
  else console.log(`porte ouverte : ${f}`);
}
process.exit(rouge ? 4 : 0);
