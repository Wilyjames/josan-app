// Planspiel 1215 · ÉTAPE 1 DANS L'APP — emballe la page validée (V23) en UN module ES pour l'app.
// Usage : node scripts/planspiel-1215/app-bauen.mjs <fichier.gen.js>
//   (dans l'app : src/modules/planspiel1215/planspiel.gen.js ; importé statiquement par le module paresseux « Mein Zwilling »)
// Ce que le module contient :
//   · PS_CSS        — toute la feuille de la page, PRÉFIXÉE sous .ps1215 (rien ne déborde sur l'app), puis le cadre aux
//                     couleurs de l'app (jetons --flaeche, --tinte, --linie, --akzent, --st-*) ; la ville garde sa nuit.
//   · planspielStarten(wurzel, app) — exécute les scripts de la page DANS une fonction (aucun eval, aucun <script> : la CSP
//                     de l'app reste intacte), avec les fichiers embarqués (window.PL_DATEI : aucun fetch, rien de public/).
//                     Appelée une seule fois, et seulement quand la clé est AN et l'onglet ouvert : à l'import, RIEN ne s'exécute.
import fs from "node:fs"; import path from "node:path";
const D = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../../docs/planspiel-1215");
const r = (f) => fs.readFileSync(path.join(D, f), "utf8");
const da = (f) => fs.existsSync(path.join(D, f));
const ziel = process.argv[2]; if (!ziel) { console.error("Ziel fehlt"); process.exit(1); }
const P = ".ps1215";

// ---------- 1. préfixer une feuille ----------
function praefix(css) {
  css = css.replace(/\/\*[\s\S]*?\*\//g, "");
  let out = "", i = 0;
  while (i < css.length) {
    const auf = css.indexOf("{", i); if (auf < 0) break;
    const kopf = css.slice(i, auf).trim();
    let tiefe = 1, j = auf + 1; while (j < css.length && tiefe) { if (css[j] === "{") tiefe++; else if (css[j] === "}") tiefe--; j++; }
    const inhalt = css.slice(auf + 1, j - 1);
    if (/^@(media|supports)/.test(kopf)) out += `${kopf}{${praefix(inhalt)}}\n`;
    else if (/^@/.test(kopf)) out += `${kopf}{${inhalt}}\n`;
    else out += `${kopf.split(/,(?![^(]*\))/).map((s) => sel(s.trim())).join(",")}{${inhalt}}\n`;
    i = j;
  }
  return out;
}
function sel(s) {
  if (/^:root/.test(s)) return P;            // les variables de la page : sur le conteneur
  if (/^(html|body)$/.test(s)) return P;
  if (s === "*") return `${P},${P} *`;
  if (/^(html|body)\b/.test(s)) return s.replace(/^(html|body)/, P);
  return `${P} ${s}`;
}

// ---------- 2. le cadre aux couleurs de l'app (automatique, propriété par propriété) ----------
const hex = (h) => { h = h.replace("#", ""); if (h.length === 3) h = h.split("").map((c) => c + c).join(""); return [0, 2, 4].map((k) => parseInt(h.slice(k, k + 2), 16)); };
const lum = ([r, g, b]) => (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
function ton([r, g, b]) {   // famille d'un état saturé
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b); if (mx - mn < 60) return null;
  if (r > 200 && g < 140 && b < 130) return "gefahr";
  if (g > 180 && r < 120) return "ok";
  if (r > 200 && g > 150 && b < 140) return r - g < 50 && g > 190 ? "gold" : "warn";
  if (b > 200 && r < 180 && g > 150) return "info";
  if (b > 200 && r > 150 && g < 190) return "probe";
  return null;
}
const ST = { ok: "st-ok", warn: "st-warn", gefahr: "st-gefahr", info: "st-info", gold: "akzent", probe: "st-info" };
function farbe(wert, prop) {
  return wert.replace(/#[0-9A-Fa-f]{6}\b|#[0-9A-Fa-f]{3}\b|rgba?\([^)]*\)/g, (m) => {
    let c, a = 1;
    if (m[0] === "#") c = hex(m); else { const n = m.match(/[\d.]+/g).map(Number); c = n.slice(0, 3); a = n[3] == null ? 1 : n[3]; }
    const t = ton(c), L = lum(c);
    if (prop === "shadow") return a > 0.3 && L < 0.2 ? "rgba(20,25,34,.14)" : t ? `color-mix(in srgb,var(--${ST[t]}) ${Math.round(a * 60)}%,transparent)` : m;
    if (prop === "bg") {
      if (t) return a < 0.5 ? `var(--${ST[t]}-fl,var(--flaeche-hoch))` : t === "gold" ? "var(--akzent)" : `var(--${ST[t]})`;
      if (L > 0.85) return "var(--akzent)";          // le bouton principal clair de la maquette → or
      if (L < 0.12) return a < 0.5 ? "transparent" : "var(--flaeche)";
      return "var(--flaeche-hoch)";
    }
    if (prop === "line") return t ? `var(--${ST[t]})` : "var(--linie)";
    // texte
    if (t) return `var(--${ST[t]})`;
    if (L < 0.2) return "var(--akzent-tinte,#221A08)";    // texte sombre sur le bouton principal
    if (L > 0.82) return "var(--tinte)";
    if (L > 0.62) return "var(--tx-body)";
    return "var(--tx-muted)";
  });
}
const NACHT = /pl-(svg|stadt|karte|buehne|marke|dz|ic\b|wer-k)|(^|[ ,>+~(])\.z-|\.pl-zeichen \.z|pl-schiene|pl-balken|@keyframes/;   // la scène et ses signes : la nuit validée
function rahmen(css) {
  css = css.replace(/\/\*[\s\S]*?\*\//g, ""); let out = "", i = 0;
  while (i < css.length) {
    const auf = css.indexOf("{", i); if (auf < 0) break;
    const kopf = css.slice(i, auf).trim(); let tiefe = 1, j = auf + 1; while (j < css.length && tiefe) { if (css[j] === "{") tiefe++; else if (css[j] === "}") tiefe--; j++; }
    const inhalt = css.slice(auf + 1, j - 1); i = j;
    if (/^@media/.test(kopf)) { const x = rahmen(inhalt); if (x) out += `${kopf}{${x}}\n`; continue; }
    if (/^@/.test(kopf) || NACHT.test(kopf) || /^:root|^body|^html|^\*$/.test(kopf)) continue;
    const decl = inhalt.split(";").map((d) => d.trim()).filter(Boolean).map((d) => { const k = d.indexOf(":"); return [d.slice(0, k).trim(), d.slice(k + 1).trim()]; })
      .filter(([k, v]) => /#[0-9A-Fa-f]{3,6}\b|rgba?\(/.test(v) && /^(background|background-color|color|border|border-[a-z-]+|box-shadow|outline|outline-color|fill|stroke|caret-color)$/.test(k))
      .map(([k, v]) => `${k}:${farbe(v, /^background/.test(k) ? "bg" : k === "box-shadow" ? (/inset/.test(v) ? "line" : "shadow") : /^(border|outline)/.test(k) ? "line" : "text")}`);
    if (decl.length) out += `${kopf.split(/,(?![^(]*\))/).map((s) => `.pl-in-app ${s.trim()}`).join(",")}{${decl.join(";")}}\n`;
  }
  return out;
}

const seite = r("plan.html"), kopfStil = (seite.match(/<style>([\s\S]*?)<\/style>/) || [])[1] || "";
const planCss = r("plan/plan.css");
// la maquette a sa propre variable --tinte (blanc de nuit) : renommée --pl-tinte, pour que --tinte reste celle de l'app.
// Le fond de « body » de la page autonome ne s'applique pas dans l'app (la page de l'app garde le sien).
const eigen = (c) => c.replace(/--tinte\b/g, "--pl-tinte");
const ohneBody = (c) => c.replace(/(^|\n)\s*(html,\s*body|body)\s*\{[^}]*\}/g, "$1");
// dans l'app, la ville prend LA police de la maison (design.schrift-einheitlich) : var(--jf) / var(--jf-mono), jamais une pile à la main
// et ses tailles sur l'échelle --fs-* (q9-textes-garde-1213 ②) : le palier le plus proche (égalité → le plus grand) ; 100vh suivi de son repli dvh (mobil-a ②)
const FS = [[9, "3xs"], [10, "xxs"], [11, "xs"], [12, "sm"], [13, "md"], [15, "lg"], [17, "xl"], [19, "2xl"], [22, "3xl"], [26, "4xl"], [30, "5xl"]];
const fsVar = (rem) => { const px = parseFloat(rem) * 16; let best = FS[0]; for (const f of FS) if (Math.abs(f[0] - px) <= Math.abs(best[0] - px)) best = f; return `var(--fs-${best[1]})`; };
const appSchrift = (c) => c.replace(/(^|[^\d.])-1px\b/g, "$1-.0625rem").replace(/font-size:\s*clamp\([^;}]*\)/g, "font-size:var(--fs-4xl)").replace(/font-size:\s*(\d*\.?\d+)rem/g, (m, v) => `font-size:${fsVar(v)}`).replace(/font:\s*(\d+)\s+(\d*\.?\d+)rem\/(\S+)\s+var\(--f\)/g, (m, w, v, lh) => `font:${w} ${fsVar(v)}/${lh} var(--jf)`).replace(/height:\s*100vh(?!\s*;\s*height:\s*100dvh)/g, "height:100vh;height:100dvh").replace(/font-family:\s*var\(--f\)/g, "font-family:var(--jf)").replace(/font-family:\s*var\(--jf,inherit\)/g, "font-family:var(--jf)").replace(/font-family:\s*ui-monospace[^;}]*/g, "font-family:var(--jf-mono)");
const css = appSchrift(praefix(eigen(ohneBody(kopfStil)) + "\n" + eigen(planCss)) + praefix(rahmen(planCss)) + praefix(r("plan/plan-app.css")));

// ---------- 3. les scripts, dans l'ordre de la page ----------
const schichten = fs.readdirSync(path.join(D, "stadt")).filter((f) => /^schicht-.*\.js$/.test(f) && f !== "schicht-essenz.js").sort();
const plan = fs.readdirSync(path.join(D, "plan")).filter((f) => /^p[1-9].*\.js$/.test(f)).sort();
const skripte = ["plan/p0-drei.js", "adapter.js", "stadt/kern.js", ...schichten.map((f) => `stadt/${f}`), ...(da("stadt/motor-echt.gen.js") ? ["stadt/motor-echt.gen.js"] : []), ...plan.map((f) => `plan/${f}`)];
const gen = {}; for (const [k, f] of [["schluessel", "stadt/schluessel.gen.json"], ["namen", "stadt/namen.gen.json"], ["mitarbeiter", "stadt/mitarbeiter-app.json"], ["signale", "stadt/signale-app.json"]]) gen[k] = da(f) ? JSON.parse(r(f)) : null;
// la carte des clés de la maquette ne sert pas dans l'app (p1 lit PL_APP.karte) ; les clés interdites en sortent d'abord
if (gen.schluessel && typeof gen.schluessel === "object") { const V = JSON.parse(r("audit/cles-interdites-1215.json")).schluessel; const weg = (o) => { if (o && typeof o === "object") for (const k of Object.keys(o)) { if (V.includes(k)) delete o[k]; else weg(o[k]); } }; weg(gen.schluessel); }
const reg = JSON.parse(r("element-motor.json"));
for (const f of fs.readdirSync(path.join(D, "stadt")).filter((f) => /^motor-.*\.json$/.test(f))) Object.assign(reg.elemente, JSON.parse(r("stadt/" + f)).elemente || {});
const dateien = { "daten.json": JSON.parse(r("daten.json")), "element-motor.json": reg, "stadt.json": JSON.parse(r("stadt.json")), "zahlen-register.json": JSON.parse(r("zahlen-register.json")), "katalog-1213.json": JSON.parse(r("katalog-1213.json")) };
const js = (o) => `JSON.parse(${JSON.stringify(JSON.stringify(o))})`;

const kopf = `// ============================================================
//  GÉNÉRÉ — ne pas modifier à la main. Source : docs/planspiel-1215 (rapatriée de reprise/planspiel-maquette-1215 le 16.12),
//  script : scripts/planspiel-1215/app-bauen.mjs. Le Planspiel du Zwilling (V23 validée), clé concept:planspiel_1215.
//  À l'import : rien ne s'exécute (deux constantes et une fonction). planspielStarten() n'est appelée que clé AN.
// ============================================================
/* eslint-disable */
`;
let out = kopf + `export const PS_CSS = ${JSON.stringify(css)};\n\n`;
out += `export function planspielStarten(wurzel, app) {\n  if (window.PL_BEREIT || window.PL_LAEUFT) return;\n  window.PL_LAEUFT = true; window.PL_WURZEL = wurzel; window.PL_APP = app;\n`;
out += `  window.PL_DATEI = { ${Object.entries(dateien).map(([k, v]) => `${JSON.stringify(k)}: ${js(v)}`).join(",\n    ")} };\n`;
out += `  window.PL_GEN = ${js(gen)};\n`;
// la liste des valeurs de la maquette ≠ prod (audit/verboten-1215.json) : dans l'app, toute phrase qui en porte une est retirée
// sans lookbehind dans le code livré (Safari iOS < 16.4) : un « (?<!X) » de tête devient { m, nicht: [X] }, vérifié par p1b-app
const ohneLookbehind = (muster) => { const nicht = []; let m = String(muster), x; while ((x = /^\(\?<!((?:[^()\\]|\\.)*)\)/.exec(m))) { nicht.push(x[1].replace(/\\(.)/g, "$1")); m = m.slice(x[0].length); } if (/\(\?<[=!]/.test(m)) throw new Error(`lookbehind non convertible : ${muster}`); return nicht.length ? { m, nicht } : m; };
out += `  window.PL_VERBOTEN = ${js(JSON.parse(r("audit/verboten-1215.json")).eintraege.map((e) => ohneLookbehind(e.muster)))};\n`;
// dans l'app : les tailles des scripts sur l'échelle --fs-*, et leur mémoire locale sous le préfixe admis « app: » (sammler.js ERLAUBTE_PREFIXE)
const appSkript = (t) => appSchrift(t).replace(/"planspiel-motor-1215c"/g, '"app:planspiel-1215:motor"').replace(/"planspiel-seite-1215"/g, '"app:planspiel-1215:seite"');
// H4 ⑤ (garde-ecran) : un « || 0 » / « ?? 0 » de ces scripts n'est jamais un affichage — relu ligne à ligne le 15.12 (géométrie du dessin,
//  compteurs « (x || 0) + 1 », moteur de l'app recopié) ; la seule ligne d'affichage (p4-blatt, unterZiel) écrit « nicht gemessen ».
//  Chaque ligne reçoit sa marque « // garde:null-ok <raison> » ; verifier : la marque doit rester un COMMENTAIRE (contrôlé par l'hôte).
const NULL_OK = (f) => /motor-echt/.test(f) ? "moteur de l'app recopié tel quel : calcul, pas un affichage" : /^stadt\//.test(f) ? "géométrie ou compteur du dessin, pas un affichage" : "compteur ou géométrie du plan, pas un affichage (relu 15.12)";
const nullOk = (t, f) => t.split("\n").map((z) => (/(\|\||\?\?)\s*0(?![.\dxX])/.test(z) && !/garde:null-ok/.test(z) ? `${z} // garde:null-ok ${NULL_OK(f)}` : z)).join("\n");
// KORREKTUR 16.12 (audit 4 §6.1 et §3.1, audit 3 C3) : dans l'app, les réglages « prog:false » (57 : le relevé les dit non programmés,
//  l'app ne les connaît pas) n'existent pas, et aucun réglage n'embarque ses champs de chantier (code : fichiers, RPC, clés ;
//  inv : numéros d'inventaire E-…) — rien de cela ne s'affiche, et le morceau de la ville s'allège d'autant.
const STELL_WEG = ["code", "inv"];
// et les réglages de l'histoire du chantier (corrections, étapes de construction, inventaire des clés, « Anschlüsse » de l'étude)
const STELL_GRUPPEN_WEG = new Set(["Korrekturen", "Umsetzung", "Schalter", "Anschlüsse"]);
function stellFuerApp(t) {
  const m = /window\.ZS_STELL = (\[[\s\S]*\]);/.exec(t); if (!m) throw new Error("schicht-stell : ZS_STELL introuvable");
  const l = JSON.parse(m[1]).filter((e) => e.prog !== false && !STELL_GRUPPEN_WEG.has(e.g)).map((e) => { const x = { ...e }; for (const k of STELL_WEG) delete x[k]; return x; });
  return t.slice(0, m.index) + `window.ZS_STELL = ${JSON.stringify(l)};` + t.slice(m.index + m[0].length);
}
const quelleFuerApp = (f) => (f === "stadt/schicht-stell.js" ? stellFuerApp(r(f)) : r(f));
for (const f of skripte) out += `  // ---- ${f}\n  {\n${nullOk(appSkript(quelleFuerApp(f)), f).replace(/var\(--tinte\b/g, "var(--pl-tinte")}\n  }\n`;
out += `}\n`;
// H4 ② : les clés interdites (audit/cles-interdites-1215.json, copie de VERBOTENE_SCHLUESSEL) ne sont jamais nommées dans l'app
for (const k of JSON.parse(r("audit/cles-interdites-1215.json")).schluessel) out = out.split(k).join("gesperrter Schalter");
// « Std. », jamais « h » (H4 ⑤) : « 24 h » d'un texte devient « 24 Std. »
out = out.replace(/(\d) h(?=[ ).,;'’»"\\])/g, "$1 Std.").replace(/(\d) Std(?=[ ·,;)"\\])/g, "$1 Std.");
fs.mkdirSync(path.dirname(path.resolve(ziel)), { recursive: true });
fs.writeFileSync(ziel, out);
console.log("ok", ziel, `${(out.length / 1e6).toFixed(2)} MB`, "· CSS", `${(css.length / 1e3).toFixed(0)} kB`, "· Skripte", skripte.length);
