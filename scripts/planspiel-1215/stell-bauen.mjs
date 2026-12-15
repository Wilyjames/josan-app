// Fusionne les relevés de réglages (docs/planspiel-1215/stadt/einstellungen-*.json, écrits à partir des inventaires de la nuit)
// en une seule liste compacte pour la maquette : docs/planspiel-1215/stadt/schicht-stell.js (window.ZS_STELL). Lecture seule sur les relevés.
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const D = path.join(path.dirname(fileURLToPath(import.meta.url)), "../../docs/planspiel-1215/stadt");
const THEMA = [[/^Netz/, "Netz und Abläufe"], [/^Profile/, "Profile und Vertretung"], [/^Handlungsketten|^Josan|^Ausnahmen/, "Handlungsketten und Josan"], [/^Soll/, "Soll"], [/Frist/, "Fristen"], [/Stellschraub|Bedingung|Festwert/, "Bahnhöfe und Bedingungen"], [/Regler|Schwellen|Simulation|Szenari|Und wenn|Vergleich/, "Regler und Simulation"], [/Leitstand|Kachel|Wochenplan|LV-Hülle|Kette der Stunde/, "Leitstand und Kette"],
  [/Selbstständigkeit|Autonomie|Autopilot|Eine Hand|Dauerauftr|Garde|Schutz|Stufe 5/, "Selbstständigkeit"], [/Vertretung|Träger|Profil|Ziele|Zustände|Übersicht|Matrix|Gewicht/, "Profile und Vertretung"], [/Katalog|Verteil|Glocke|Regel/, "Verteilung"],
  [/Netz|Signal|Eskalation|Ablauf|Abläufe|Schritt|Funktion|Motor|Steuerung|Testmodus|Pause|Blockade|Draht|Aufgabe/, "Netz und Abläufe"], [/Josan|Auftrag|Aufträge|Handlungskette|Kette|Ausnahme|Option/, "Handlungsketten und Josan"],
  [/Assistent|Organ|Anschl/, "Organe und Assistenten"], [/Modul|Verhalten|Bereich/, "Module"], [/Zeit|Zoom|Tempo|Plan|Blick|Ebene|Phase|Korrektur|Umsetzung/, "Zeit, Blicke, Umsetzung"], [/Schalter/, "Schalter"]];
const thema = (g) => (THEMA.find(([re]) => re.test(g)) || [0, "Weitere"])[1];
const liste = (x) => (Array.isArray(x) ? x : x == null || x === "" ? [] : [x]);
const text = (x) => (x == null ? null : typeof x === "string" ? x : typeof x === "number" || typeof x === "boolean" ? x : JSON.stringify(x));
const aus = [], gesehen = new Set(), bericht = {};
for (const f of fs.readdirSync(D).filter((x) => /^einstellungen-.*\.json$/.test(x)).sort()) {
  let L; try { L = JSON.parse(fs.readFileSync(path.join(D, f), "utf8")); } catch (e) { console.error("übersprungen (kein gültiges JSON):", f); continue; }
  if (!Array.isArray(L)) L = Array.isArray(L.einstellungen) ? L.einstellungen : Object.values(L).find(Array.isArray) || [];
  bericht[f] = L.length;
  for (const e of L) {
    if (!e || !e.key || !e.name) continue; let k = String(e.key); while (gesehen.has(k)) k += "'"; gesehen.add(k);
    const lohn = liste(e.profile).includes("lohn") && liste(e.profile).length === 1 || /lohn|paie|vorschuss/i.test(String(e.key));
    aus.push({ k, t: thema(String(e.gruppe || "")), g: String(e.gruppe || "Weitere"), n: String(e.name), art: lohn && e.gesperrt !== false ? "sperre" : ["zahl", "stufe", "wahl", "schalter", "geste", "sperre"].includes(e.art) ? e.art : "sperre",
      e: e.einheit || null, s: typeof e.start === "object" && e.start !== null ? JSON.stringify(e.start) : e.start == null ? null : e.start, min: typeof e.min === "number" ? e.min : null, max: typeof e.max === "number" ? e.max : null, st: typeof e.schritt === "number" ? e.schritt : null, mx: e.min_exklusiv === true,
      opt: liste(e.optionen).map((o) => (o && typeof o === "object" ? Object.assign({ w: o.wert == null ? o.name : o.wert, n: String(o.name == null ? o.wert : o.name) }, /lexoffice/i.test(String(o.name)) || o.gesperrt === true ? { zu: true } : {}) : { w: o, n: String(o) })),
      netz: /^netz\./.test(String(e.key)) || /Entwurf|Simulieren → Übernehmen/.test(liste(e.regeln).join(" ")), rw: liste(e.reichweite).map(String), gl: liste(e.glieder).filter((n) => Number.isInteger(n) && n >= 1 && n <= 7), wg: liste(e.wirkt_auf_glieder).filter((n) => Number.isInteger(n) && n >= 1 && n <= 7), pr: liste(e.profile).map(String), fn: liste(e.funktionen).map(String),
      code: text(e.im_code), fen: text(e.fenster), wer: liste(e.wer_darf).map(String), reg: liste(e.regeln).map(String), abl: liste(e.ablehnung).map(String), zu: e.gesperrt === true || lohn, prog: e.programmiert === undefined ? true : e.programmiert, inv: liste(e.inventar).map(String), sch: text(e.schalter) || null, ein: liste(e.eingaben).map(String), unsicher: e.name_unsicher === true });
  }
}
// règles de la maison, vérifiées ici : « Std. », jamais « h » ; aucun secret
const roh = JSON.stringify(aus); if (/\b\d+ ?h(?![a-zäöüß])/.test(roh.replace(/#\d+h?/g, ""))) console.error("Achtung: „h“ statt „Std.“ in den Texten — bitte prüfen.");
fs.writeFileSync(path.join(D, "schicht-stell.js"), `// GÉNÉRÉ par scripts/planspiel-1215/stell-bauen.mjs à partir de stadt/einstellungen-*.json — ne pas éditer à la main.\nwindow.ZS_STELL = ${roh};\n`);
const jeThema = {}; aus.forEach((e) => { jeThema[e.t] = (jeThema[e.t] || 0) + 1; });
console.log("Einstellungen:", aus.length, JSON.stringify(bericht), JSON.stringify(jeThema), `${Math.round(roh.length / 1024)} KB`);
