// QUELLEN (19.12) · la liste interdite du Planspiel, commune à planspiel-kreuz.mjs et chasse.mjs : tirée de
// <app>/docs/planspiel-1215/daten.json (le monde factice) et de zahlen-register.json (gold.anzeige) — jamais un chiffre en dur.
import fs from "node:fs";
import path from "node:path";
export function musterAus(APPDIR) {
  const DOCS = path.join(APPDIR, "docs/planspiel-1215");
  const daten = JSON.parse(fs.readFileSync(path.join(DOCS, "daten.json"), "utf8"));
  const register = fs.existsSync(path.join(DOCS, "zahlen-register.json")) ? JSON.parse(fs.readFileSync(path.join(DOCS, "zahlen-register.json"), "utf8")) : { zeilen: [] };
  const METIER_FELD = /(stunden|wirksam|verlust|luecke|basis|ende|ist_h|soll_h|verlust_h)$/;
  const META_FELD = /^\.listen\.zaehler\./;
  const metier = new Set(), meta = new Set();
  (function walk(o, p) {
    if (Array.isArray(o)) o.forEach((v) => walk(v, `${p}[]`));
    else if (o && typeof o === "object") for (const [k, v] of Object.entries(o)) walk(v, `${p}.${k}`);
    else if (typeof o === "number") { const f = p.replace(/\[\]/g, ""); if (METIER_FELD.test(f) && o > 0) metier.add(o); else if (META_FELD.test(p) && o >= 10) meta.add(o); }
  })(daten, "");
  const de = (n) => n.toLocaleString("de-DE", { maximumFractionDigits: 1 });
  const gold = new Set();
  for (const z of register.zeilen || []) { const a = z && z.gold && z.gold.anzeige; if (typeof a === "string") for (const m of a.matchAll(/\d{1,3}(?:\.\d{3})*(?:,\d+)?|\d+(?:,\d+)?/g)) { const t = m[0]; if (/[.,]/.test(t) || Number(t) >= 10) gold.add(t); } }
  const welt = daten.welt || {};
  const WELT_TEXTE = [welt.kw, welt.stand, welt.name, welt.basis, "Übungswelt", "(erfunden)"].filter((x) => typeof x === "string" && x.trim());
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  // un nombre : jamais au milieu d'un identifiant (J18, KW 51, Z-KET-01), d'une heure ou d'un autre nombre.
  // MÉTIER/GOLD : un ENTIER n'est retenu que suivi de « Std. » ou « % » (sinon : 18 Ursachen, 28 Tage, J10…) ; un DÉCIMAL
  // (76,5) ou un millier (1.052) partout.
  const zahlRe = (t, nurMitEinheit) => new RegExp(`(?<![\\p{L}\\d.,:/-])${esc(t)}(?![\\d]|,\\d|\\.\\d|\\s*Uhr|:\\d)${nurMitEinheit ? "(?=\\s*(?:Std\\b|%))" : ""}`, "u");
  const ganz = (t) => /^\d+$/.test(t);
  const MUSTER = [
    ...[...metier].map((n) => de(n)).map((t) => ({ klasse: "METIER", wert: t, re: zahlRe(t, ganz(t)) })),
    ...[...gold].filter((t) => ![...metier].map(de).includes(t)).map((t) => ({ klasse: "GOLD", wert: t, re: zahlRe(t, ganz(t)) })),
    ...WELT_TEXTE.map((t) => ({ klasse: "WELT", wert: t, re: new RegExp(esc(t)) })),
    { klasse: "OFFEN", wert: "n offen", re: /(?<![\d.,])\d+ offen\b/ },
    { klasse: "ARTEFAKT", wert: "null", re: /(?<![\p{L}\d_.-])null(?![\p{L}\d_])/u },   // COORD 06:58 : « null Std. » et consorts
    { klasse: "ARTEFAKT", wert: "undefined", re: /\bundefined\b/ },
    { klasse: "ARTEFAKT", wert: "NaN", re: /\bNaN\b/ },
    ...[...meta].map((n) => ({ klasse: "META", wert: de(n), re: zahlRe(de(n), false) })),
  ];

  return MUSTER;
}
// cas ARBITRÉS (QUELLEN → COORD 19.12, croisement 9a2a2c8552) : un nombre du registre qui n'est PAS la donnée du monde factice
export const ERLAUBT = [
  { klasse: "GOLD", text: /Bahnhof 1 ist die Basis \(100 %\)/, warum: "définition de la base, pas Z-LEI-10 « Einsatzleitung 100 % »" },
  { klasse: "GOLD", text: /LV-Wächter[^\n]{0,80}25 %|25 %[^\n]{0,40}LV-Wächter|bei 25 % Rest Alarm/, warum: "seuil de règle du LV-Wächter ; le « 25 » du registre est la date « 24./25.10. » (Z-DST-01)" },
];
export const erlaubt = (f) => ERLAUBT.some((e) => e.klasse === f.klasse && e.text.test(f.text || ""));
