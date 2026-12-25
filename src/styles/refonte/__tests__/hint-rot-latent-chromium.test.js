// ============================================================
//  M9 (29.11.2026) — `.hint.rot` SOUS LES RACINES « LATENTES » DE LA REFONTE : le recensement des erreurs RÉELLES, figé,
//  et la mesure dans Chromium de chacune (feuille de la maison entière : styles.js, qui porte la refonte ; police Inter
//  de public/fonts, servie par une route, avec son témoin ; montage commun de la coordination :
//  .app-bg > .shell > aside.side.no-print + main.main > .content > le conteneur réel de la racine).
//  Les règles de la refonte qui posent une NOTE sur `.hint` sans exclure `.rot` (repérage antérieur) :
//    koordination.js:46   `.ko-schirm .hint`                                   (0,2,0)
//    koordination.js:182  `.aufg ~ .kf-lt .hint`                               (0,3,0)
//    kommunikation.js:87  `.rf-komm div.hint:not(.orange)`                     (0,3,1)
//    logistik.js:59       `.rf-log.rf-log-uk/-fg>:not(.mod-kopf):not(.mod-bereiche) div.hint:not(.orange)` (0,6,1), `R>div.hint:not(.orange)` (0,4,1)
//    personal.js:24       `.rf-personal-root .sec-b>.hint:not(.orange)`, `.rf-personal-root .kf-liste>.hint:not(.orange)` (0,4,0)
//    verwaltung.js:109    `.rf-verwaltung-speicher .hint`                      (0,2,0)
//  LE RECENSEMENT (③, statique) : pour chaque racine, ses montages (className portant la racine), puis tout ce qui est
//  atteignable depuis eux (imports statiques et dynamiques ; dans App.jsx, les balises des fonctions de premier niveau),
//  puis chaque className qui porte `hint` ET `rot` dans ce qui est atteint, et, quand c'est ZahlFeld.jsx:101
//  (`span.hint.rot.zahl-feld-fehler`, rendu en FRÈRE de l'input, donc enfant du label de l'appelant), chaque appel
//  `<ZahlFeld` atteint. Résultat, figé ici :
//    • .ko-schirm, .aufg ~ .kf-lt, .rf-komm (sans .rf-komm-abw), .rf-verwaltung-speicher : AUCUN usage réel. Rien n'est
//      corrigé ; ④ échoue le jour où un `.hint.rot` y devient atteignable.
//    • .rf-log-uk (7 appels ZahlFeld), .rf-log-fg (2), .rf-personal-root (8 appels ZahlFeld + Verbandbuch.jsx:38, déjà
//      couvert par hintFehlerVerwaltung.js et son banc) : des erreurs RÉELLES, toutes des `span` dans un `label`
//      (ou dans `.kos-vpf-z`) — ni `div` (logistik.js:59), ni enfant direct de `.sec-b`/`.kf-liste` (personal.js:24).
//  LA MESURE (①②, Chromium) : le VRAI ZahlFeld (rolldown), dans le balisage exact de ses lignes (garde ③), amené en
//  erreur par une vraie frappe illisible ; clair et sombre, 390 et 1280 px :
//   ① chaque erreur réelle a la couleur, le fond, les quatre bordures (barre gauche 3px, border-top sans pointillé) et
//      la graisse du témoin HORS racine (le même ZahlFeld dans un label, et une `div.hint.rot` qui porte styles.js:5321-5322) ;
//   ② la note `.hint` voisine (même .sec-b) garde le rendu de note de la refonte.
//  Aucune n'est écrasée : AUCUNE FEUILLE (pas de hintFehlerLatent.js). Le jour où ① ou ④ rougit, la correction se fait
//  dans une feuille sœur src/styles/refonte/hintFehlerLatent.js, sur le modèle EXACT de hintFehlerVerwaltung.js
//  (déclarations de styles.js:5321-5322, spécificité strictement supérieure, branchée avant REFONTE_TELEFON_ZIEL_CSS).
//  Exclus (PAIE, ni lus ni parcourus) : .rf-komm-abw (AbwesenheitenView), .rf-personal-urlaub (UrlaubTab), tout chemin
//  ou nom Lohn/Urlaub/Abwesenheit/Zeitbefund/Stundenzettel.
//  M9 (30.11, avenant PAIE) : ces deux racines de paie sont désormais recensées (④ PAIE, en fin de fichier, parcours avec la
//  paie) : AUCUNE `.hint.rot` réelle dessous — latentes, gardées comme les autres ; le recensement d'origine reste sans paie.
//  BANC_BILDER=<dossier> : une capture par contexte. BANC_MESS=<fichier> : les mesures (réelles, et des sondes
//  HYPOTHÉTIQUES dans les racines latentes, pour information, sans assertion).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { css, C } from "../../../styles.js";
import { chromiumOeffnen, einSkript } from "../../../__tests__/mod-gemeinsam-1111/_chromium.js";

const lies = (rel) => fs.readFileSync(path.join(process.cwd(), rel), "utf8");
const zeile = (rel, n) => (lies(rel).split("\n")[n - 1] || "").trim();
const BILDER = process.env.BANC_BILDER || "";
const SCHRIFT = "html,body{margin:0;font-family:var(--jf)}";   // comme index.html:43 : la police de l'application
const SCHRIFT_HOST = "http://banc-schrift.invalid";
const INTER = lies("public/fonts/inter.css").replace(/url\('\/fonts\//g, `url('${SCHRIFT_HOST}/fonts/`);
const LATENT_FEUILLE = "src/styles/refonte/hintFehlerLatent.js (à créer sur le modèle de hintFehlerVerwaltung.js)";

// ---------------------------------------------------------------- le recensement (statique)
const PAIE = /lohn|urlaub|abwesen|zeitbefund|stundenzettel/i;   // ni lu ni parcouru
const APP = "src/legacy/App.jsx";
const CACHE = new Map();
const quelle = (rel) => { if (!CACHE.has(rel)) CACHE.set(rel, lies(rel)); return CACHE.get(rel); };
const zeileVon = (s, i) => s.slice(0, i).split("\n").length;
/** Chaque className="…" / className={…} : { zeile, wert }. */
function klassen(rel) {
  const s = quelle(rel); const out = [];
  for (const m of s.matchAll(/className\s*=\s*/g)) {
    const i = m.index + m[0].length; let wert = null;
    if (s[i] === '"' || s[i] === "'") wert = s.slice(i, s.indexOf(s[i], i + 1) + 1);
    else if (s[i] === "{") { let d = 0, j = i; for (; j < s.length; j++) { if (s[j] === "{") d++; else if (s[j] === "}" && !--d) break; } wert = s.slice(i, j + 1); }
    if (wert) out.push({ zeile: zeileVon(s, m.index), wert });
  }
  return out;
}
const jeton = (t) => new RegExp(`(^|[\\s"'\`{(+])${t.replace(/[-.]/g, "\\$&")}(?=$|[\\s"'\`$])`);
/** Les lignes qui rendent une classe `hint` ET `rot` (className, ou littéral "hint rot" ailleurs : createElement, innerHTML). */
function hintRotZeilen(rel) {
  const z = new Set(klassen(rel).filter((k) => jeton("hint").test(k.wert) && jeton("rot").test(k.wert)).map((k) => k.zeile));
  const s = quelle(rel);
  for (const m of s.matchAll(/["'`](?:[^"'`\n]*\s)?hint rot(?:\s[^"'`\n]*)?["'`]/g)) z.add(zeileVon(s, m.index));
  return [...z].sort((a, b) => a - b);
}
const aufloesen = (von, spec) => {
  if (!spec.startsWith(".")) return null;
  const p = path.posix.normalize(path.posix.join(path.posix.dirname(von), spec));
  for (const c of [p, p + ".jsx", p + ".js", p + "/index.jsx", p + "/index.js"]) if (/\.(jsx?|mjs)$/.test(c) && fs.existsSync(path.join(process.cwd(), c)) && fs.statSync(path.join(process.cwd(), c)).isFile()) return c;
  return null;
};
/** Les imports d'un fichier : [{ ziel, namen }] (statiques, réexports, import() dynamiques). */
function importe(rel) {
  const s = quelle(rel); const out = [];
  for (const m of s.matchAll(/(?:^|[\s;}])(?:import|export)\s+([^;]*?)\s*from\s*["']([^"']+)["']|import\s*\(\s*["']([^"']+)["']\s*\)/g)) {
    const ziel = aufloesen(rel, m[2] || m[3]); if (!ziel) continue;
    const namen = m[1] ? (m[1].match(/\{([^}]*)\}/)?.[1] || "").split(",").map((x) => x.trim().split(/\s+as\s+/).pop()).filter(Boolean) : [];
    out.push({ ziel, namen });
  }
  return out;
}
// App.jsx : ses fonctions de premier niveau (nom → lignes) et ses imports (nom → fichier, faul/lazy compris)
const APP_L = quelle(APP).split("\n");
const APP_DEF = (() => {
  const d = []; APP_L.forEach((l, i) => { const m = l.match(/^(?:export\s+)?(?:default\s+)?(?:function\s+([A-Z]\w*)|const\s+([A-Z]\w*)\s*=)/); if (m) d.push({ name: m[1] || m[2], von: i + 1 }); });
  d.forEach((x, i) => { x.bis = i + 1 < d.length ? d[i + 1].von - 1 : APP_L.length; });
  return new Map(d.map((x) => [x.name, x]));
})();
const APP_IMP = (() => {
  const m = new Map(); const s = quelle(APP);
  for (const x of s.matchAll(/import\s+([^;]*?)\s+from\s*["']([^"']+)["']/g)) { const z = aufloesen(APP, x[2]); if (!z) continue;
    for (const n of x[1].replace(/[{}]/g, ",").split(",").map((y) => y.trim().split(/\s+as\s+/).pop()).filter(Boolean)) m.set(n, z); }
  for (const x of s.matchAll(/const\s+([A-Z]\w*)\s*=\s*[\w.]+\(\s*\(\)\s*=>\s*import\(\s*["']([^"']+)["']/g)) { const z = aufloesen(APP, x[2]); if (z) m.set(x[1], z); }
  return m;
})();
const appFn = (zeileApp) => [...APP_DEF.values()].find((d) => zeileApp >= d.von && zeileApp <= d.bis)?.name;
/** 25.12 (Z3) — ces fichiers ouvrent leur propre racine React, enfant direct de <body> : aucun sélecteur `.racine .hint` ne les atteint, d'où qu'on les appelle. */
const AM_BODY = ["src/modules/kraftstoff/belegSelbst1224.jsx"];
/** Tout ce qui est atteignable depuis `starts` ("file:src/…" ou "app:Nom") ; App.jsx n'est jamais parcouru en entier. */
function erreichbar(starts, { paie = false } = {}) {   // M9 30.11 : `paie` (avenant PAIE) parcourt aussi les chemins et noms de paie
  const gesehen = new Set(); const q = [...starts]; const dateien = new Set(); const appFns = new Set();
  while (q.length) {
    const k = q.shift(); if (gesehen.has(k)) continue; gesehen.add(k);
    if (k.startsWith("app:")) {
      const n = k.slice(4); if (!paie && PAIE.test(n)) continue;
      const d = APP_DEF.get(n);
      if (d) { appFns.add(n); for (const t of APP_L.slice(d.von - 1, d.bis).join("\n").matchAll(/<([A-Z]\w*)[\s/>]/g)) q.push(APP_DEF.has(t[1]) ? "app:" + t[1] : APP_IMP.has(t[1]) ? "file:" + APP_IMP.get(t[1]) : "-"); }
      else if (APP_IMP.has(n)) q.push("file:" + APP_IMP.get(n));
    } else if (k.startsWith("file:")) {
      const f = k.slice(5); if ((!paie && PAIE.test(f)) || /^src\/styles/.test(f)) continue;
      if (AM_BODY.includes(f)) continue;   // monté sur document.body : sous aucune racine (gardé et mesuré plus bas)
      dateien.add(f);
      for (const { ziel, namen } of importe(f)) { if (ziel === APP) namen.forEach((n) => q.push("app:" + n)); else q.push("file:" + ziel); }
    }
  }
  return { dateien, appFns };
}
const APP_HINT_ROT = hintRotZeilen(APP);
function funde(e) {
  const out = [];
  for (const f of e.dateien) for (const z of hintRotZeilen(f)) out.push(`${f}:${z}`);
  for (const z of APP_HINT_ROT) if (e.appFns.has(appFn(z))) out.push(`${APP}:${z}`);
  return out.sort();
}
function zahlFeldStellen(e) {
  const out = [];
  for (const f of e.dateien) quelle(f).split("\n").forEach((l, i) => { if (/<ZahlFeld\b/.test(l)) out.push(`${f}:${i + 1}`); });
  APP_L.forEach((l, i) => { if (/<ZahlFeld\b/.test(l) && e.appFns.has(appFn(i + 1))) out.push(`${APP}:${i + 1}`); });
  return out.sort();
}
/** Les montages d'une racine : chaque className qui porte le jeton, dans tout src (sans PAIE, sans styles ni bancs). */
const ALLE = (() => { const out = []; const gehen = (d) => { for (const e of fs.readdirSync(path.join(process.cwd(), d), { withFileTypes: true })) {
  const p = `${d}/${e.name}`; if (e.isDirectory()) { if (!/^(__tests__|__vorschau__|styles)$/.test(e.name)) gehen(p); } else if (/\.jsx?$/.test(e.name) && !PAIE.test(p)) out.push(p); } };
  gehen("src"); return out; })();
const montages = (t) => ALLE.flatMap((f) => klassen(f).filter((k) => jeton(t).test(k.wert)).map((k) => `${f}:${k.zeile}`)).sort();

const VB = "src/modules/verwaltung/components/VerwaltungBereich.jsx";
const UH = "src/modules/unterkunft/components/UnterkunftHaeuser.jsx";
const UV = "src/modules/unterkunft/components/UnterkunftVertraege.jsx";
const FG = "src/modules/fahrgemeinschaft/components/FgStatistik.jsx";
const ZF = "src/components/ZahlFeld.jsx:101";
const KO = "src/modules/koordination/components/";
const RACINES = [
  { name: ".ko-schirm", regel: "koordination.js:46", jeton: "ko-schirm",
    montages: [`${KO}GfAufgabenblick.jsx:35`, `${KO}GfCockpit.jsx:507`, `${KO}GfCockpit.jsx:906`, `${KO}GfCockpit.jsx:927`, `${KO}GfKontrolle.jsx:31`, `${KO}GfKontrolle.jsx:34`,
      `${KO}TeamleiterBereich.jsx:1005`, `${KO}TeamleiterBereich.jsx:1370`, `${KO}TeamleiterBereich.jsx:1567`, `${KO}TeamleiterBereich.jsx:1762`, `${KO}TeamleiterBereich.jsx:402`],
    starts: ["GfAufgabenblick", "GfCockpit", "GfKontrolle", "TeamleiterBereich"].map((x) => `file:${KO}${x}.jsx`), funde: [], zahlFeld: [] },
  { name: ".aufg ~ .kf-lt", regel: "koordination.js:182", jeton: "aufg", montages: ["src/modules/todo/components/AufgabePanel.jsx:506"],
    starts: ["file:src/modules/todo/components/TodoEcke.jsx"], funde: [], zahlFeld: [] },   // le .kf-lt qui suit .aufg : TodoEcke, App.jsx:6126
  { name: ".rf-komm (sans .rf-komm-abw)", regel: "kommunikation.js:87", jeton: "rf-komm",
    montages: [`${APP}:13065`, `${APP}:13501`, `${APP}:18213`, "src/modules/antraege/components/SonstigeAntraegeBereich.jsx:496", "src/modules/bestaetigung/components/BestaetigungsStand.jsx:81",
      "src/modules/bestaetigung/components/UnbestaetigtBoard.jsx:578", "src/modules/chat/components/DispoChatFaeden.jsx:132", "src/modules/chat/components/DispoPosteingang.jsx:131",   // M9 (01.12) : même montage .rf-komm, descendu de 5 lignes par c3353d3b2d (F3 C03, Planungs-Fälle dans le board) (hier : UnbestaetigtBoard.jsx:573)
      "src/modules/durchfuehrung/components/DurchfuehrungBoard.jsx:323", "src/modules/mitteilungen/MsgsView.jsx:116", "src/modules/mitteilungen/components/MitteilungenZentrale.jsx:185"],
    starts: ["app:WhatsAppExport", "app:Antraege", "app:ShowroomView", "file:src/modules/antraege/components/SonstigeAntraegeBereich.jsx", "file:src/modules/bestaetigung/components/BestaetigungsStand.jsx",
      "file:src/modules/bestaetigung/components/UnbestaetigtBoard.jsx", "file:src/modules/chat/components/DispoChatFaeden.jsx", "file:src/modules/chat/components/DispoPosteingang.jsx",
      "file:src/modules/durchfuehrung/components/DurchfuehrungBoard.jsx", "file:src/modules/mitteilungen/MsgsView.jsx", "file:src/modules/mitteilungen/components/MitteilungenZentrale.jsx"],
    appMontages: { 13065: "WhatsAppExport", 13501: "Antraege", 18213: "ShowroomView" }, funde: [ZF], zahlFeld: [`${APP}:13521`] /* 25.12 (K7), 106adf3a97e : « Stunden je Tag » (Kurzarbeit, Schlechtwetter) ; un SPAN, que `div.hint` n'atteint pas : mesuré rouge dans ① */ },
  { name: ".rf-verwaltung-speicher", regel: "verwaltung.js:109", jeton: "rf-verwaltung-speicher", montages: ["src/modules/dateien/SpeicherView.jsx:118"],   // 117 → 118 : une ligne de modB B06 (1d17790896) au-dessus
    starts: ["file:src/modules/dateien/SpeicherView.jsx"], funde: [], zahlFeld: [] },
  { name: ".rf-log.rf-log-uk", regel: "logistik.js:59", jeton: "rf-log-uk", montages: ["src/modules/unterkunft/components/UnterkunftBereich.jsx:290"],
    starts: ["file:src/modules/unterkunft/components/UnterkunftBereich.jsx"], funde: [ZF],
    zahlFeld: [`${UH}:129`, `${UH}:133`, `${UH}:830`, `${UV}:412`, `${UV}:414`, `${UV}:416`, `${UV}:456`] },
  { name: ".rf-log.rf-log-fg", regel: "logistik.js:59", jeton: "rf-log-fg", montages: ["src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx:291"],
    starts: ["file:src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx"], funde: [ZF], zahlFeld: [`${FG}:196`, `${FG}:199`] },
  { name: ".rf-personal-root", regel: "personal.js:24", jeton: "rf-personal-root",
    montages: [`${VB}:1561`, `${VB}:3101`, `${VB}:3102`, `${VB}:3103`, `${VB}:3104`, `${VB}:3108`, `${VB}:3110`],   // :3101 = .rf-personal-urlaub (UrlaubTab), PAIE : exclu
    starts: [`file:${VB}`], funde: ["src/modules/arbeitsunfall/components/Verbandbuch.jsx:38", ZF],   // Verbandbuch : déjà couvert (hintFehlerVerwaltung.js)
    zahlFeld: [1606, 1611, 2306, 2331, 2806, 2808, 2878, 2882].map((n) => `${VB}:${n}`), sansUrlaub: true },
];

// ---------------------------------------------------------------- la mesure (Chromium)
// Le balisage EXACT des lignes citées (garde ③) ; ZahlFeld est le VRAI composant. n = [balise, classes, enfants, extra].
const n = (tag, cls, kids = [], extra = {}) => ({ tag, cls, kids, ...extra });
const kopf = (t) => n("div", "sec-h", [n("span", "sec-n", ["▣"]), n("span", "sec-t", [t])]);
const zf = (wo) => ({ zf: wo });
const lab = (cls, text, wo) => n("label", cls, [text, zf(wo)]);
const note = (t) => n("div", "hint", [t], { m: "note" });
const UK = n("div", "kf-lt stk uk-bereich rf-log rf-log-uk", [                         // UnterkunftBereich.jsx:290
  n("section", "sec", [kopf("UNTERKÜNFTE"), n("div", "sec-b", [                         // UnterkunftHaeuser.jsx:420, :423 (monté :342)
    note("Adresse, Baustelle, Entfernung (Probe)."),                                     // :424
    n("div", "uk-karte", [n("div", "uk-kopf", [n("b", "uk-name", ["Haus Probe"])]),       // :452
      n("div", "fgrid no-print", [lab("", "km", `${UH}:129@757`), lab("", "€/Monat", `${UH}:133@757`)]),   // :756, UkFelder :757 → :128-:133
      n("div", "fgrid no-print", [lab("", "Betrag €", `${UH}:830`)])]),                  // :802, :829-:830
    n("div", "uk-karte no-print", [n("div", "uk-kopf", [n("b", "uk-name", ["+ Neue Unterkunft"])]),   // :851
      n("div", "fgrid", [lab("", "km", `${UH}:129@854`), lab("", "€/Monat", `${UH}:133@854`)])])])]),  // :853, UkFelder :854
  n("section", "sec", [kopf("VERTRÄGE"), n("div", "sec-b", [                            // UnterkunftVertraege.jsx:265, :268 (monté UnterkunftBereich.jsx:354)
    n("div", "uk-karte no-print", [n("div", "uk-kopf", [n("b", "uk-name", ["+ Neuer Vertrag"])]),     // :396
      n("div", "fgrid", [lab("", "Miete €/Monat", `${UV}:412`), lab("", "Nebenkosten €", `${UV}:414`), lab("", "Kaution €", `${UV}:416`)])])])]),   // :398, :411-:416
  n("section", "sec", [kopf("REGELN"), n("div", "sec-b", [note("Die Schwellen (Probe)."),   // :433, :436, :437
    n("div", "fgrid no-print", [lab("", "Warnung unterbelegt unter (0–1)", `${UV}:456`)])])]),         // :448, :455-:456
]);
const FGW = n("div", "kf-lt fg-bereich rf-log rf-log-fg", [                             // FahrgemeinschaftBereich.jsx:291 (FgStatistik :338)
  n("section", "sec", [kopf("REGELN"), n("div", "sec-b", [note("Die Schwellen (Probe)."),   // FgStatistik.jsx:163, :166, :167
    n("div", "fgrid no-print", [lab("", "Verbrauch (L/100 km)", `${FG}:196`), lab("", "Kraftstoffpreis (€/L)", `${FG}:199`)])])]),   // :185, :195-:199
]);
const PS = n("section", "sec rf-personal-root rf-personal-schulungen", [kopf("SCHULUNGEN"), n("div", "sec-b", [   // VB:1561, :1571
  note("Während der Schulung (Probe)."),                                                  // :1732 (24.12.: unten)
  n("div", "kf-item blau", [n("div", "fp-form", [lab("lbl", "Stunden/Tag", `${VB}:1606`), lab("lbl", "Kosten (€)", `${VB}:1611`)])])])]);   // :1586, :1587, :1605-:1611
const PK = n("div", "jt-tor rf-personal-root rf-personal-kosten", [                      // VB:3102
  n("section", "sec kos-bereich", [kopf("KOSTEN"), n("div", "sec-b", [n("div", "kf-liste", [   // :2259, :2270, :2271
    note("Diese Kosten fließen (Probe)."),                                                // :2465
    n("div", "kf-item", [n("div", "kf-liste kos-vpf-liste", [n("div", "kos-vpf-z", [n("b", "kos-vpf-n", ["Baustelle Probe"]), zf(`${VB}:2306`)])])]),   // :2293, :2296, :2298, :2306
    n("div", "kf-item blau", [n("div", "fp-form", [lab("lbl", "Betrag (€) *", `${VB}:2331`)])])])])])]);   // :2318, :2321, :2330-:2331
const PP = n("div", "jt-tor rf-personal-root rf-personal-psa", [n("div", "kf-lt", [      // VB:3103, :2768
  n("section", "sec", [kopf("PSA"), n("div", "sec-b", [note("Ausgabe & Bestellung (Probe)."),   // :2787, :2794, :2840
    n("div", "kf-item blau", [n("div", "fp-form", [lab("lbl", "Bestand", `${VB}:2806`), lab("lbl", "Mindestbestand", `${VB}:2808`)])])])]),   // :2797, :2798, :2805-:2808
  n("section", "sec", [kopf("BESTELLUNGEN"), n("div", "sec-b", [                         // :2844, :2858
    n("div", "kf-item blau", [n("div", "fp-form", [lab("lbl", "Menge *", `${VB}:2878`), lab("lbl", "Betrag (€)", `${VB}:2882`)])])])])])]);   // :2868, :2869, :2877-:2882
const KOMM = n("div", "rf-komm", [n("section", "sec", [kopf("TERMIN"), n("div", "sec-b", [note("Termin (Probe)."), n("div", "fgrid", [n("label", "", ["Stunden je Tag", zf(`${APP}:13521`)])])])])]);   // 25.12 (K7) : App.jsx, Antraege, le formulaire « Termin eintragen »
const WURZELN = [{ name: "rf-log-uk", baum: UK, sel: ".rf-log-uk", rahmen: /^1px dashed / }, { name: "rf-log-fg", baum: FGW, sel: ".rf-log-fg", rahmen: /^1px dashed / },
  { name: "personal-schulungen", baum: PS, sel: ".rf-personal-schulungen", rahmen: /^1px solid / }, { name: "personal-kosten", baum: PK, sel: ".rf-personal-kosten", rahmen: /^1px solid / },
  { name: "personal-psa", baum: PP, sel: ".rf-personal-psa", rahmen: /^1px solid / },
  { name: "rf-komm", baum: KOMM, sel: ".rf-komm", rahmen: /^1px dashed / }];
// Sondes HYPOTHÉTIQUES (information seulement, BANC_MESS) : ce que deviendrait une `div.hint.rot` posée sous chaque racine latente.
const SONDE = (wo) => n("div", "hint rot", ["⚠ Sonde"], { sonde: wo });
const SONDEN = [
  n("div", "kf-lt ko-schirm ko-lage", [n("section", "sec", [n("div", "sec-b", [SONDE("ko-schirm")])])]),
  n("div", "aufg", []), n("div", "kf-lt", [n("section", "sec", [n("div", "sec-b", [SONDE("aufg~kf-lt")])])]),
  n("div", "rf-komm rf-komm-msgs", [n("section", "sec", [n("div", "sec-b", [SONDE("rf-komm")])])]),
  n("div", "rf-verwaltung-speicher", [SONDE("rf-verwaltung-speicher")]),
  n("div", "kf-lt stk uk-bereich rf-log rf-log-uk", [n("section", "sec", [n("div", "sec-b", [SONDE("rf-log-uk div")])])]),
  n("section", "sec rf-personal-root rf-personal-schulungen", [n("div", "sec-b", [SONDE("rf-personal-root .sec-b>div")])]),
];
const ZEUGEN = n("div", "hors", [n("div", "hint rot", ["Zeuge"], { id: "ref-rot" }), n("div", "hint", ["Zeuge"], { id: "ref-note" }), n("label", "lbl", ["Zeuge", zf("zeuge")])]);
const PROBEN = (() => { const out = []; const gehen = (x, w) => { if (x && x.zf && x.zf !== "zeuge") out.push({ wo: x.zf, wurzel: w }); if (x && x.kids) x.kids.forEach((k) => gehen(k, w)); };
  WURZELN.forEach((w) => gehen(w.baum, w.name)); return out; })();

const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import ZahlFeld from "src/components/ZahlFeld.jsx";
const bauen = (x, k) => typeof x === "string" ? x
  : x.zf ? h(ZahlFeld, { key: k, className: "inp", defaultValue: "", "data-probe": x.zf })
  : h(x.tag, { key: k, className: x.cls || undefined, id: x.id, "data-m": x.m, "data-sonde": x.sonde }, ...(x.kids || []).map(bauen));
window.__zeigen = (baeume) => createRoot(document.querySelector(".content")).render(baeume.map(bauen));
`;

async function buendeln(q) {
  const { rolldown } = await import("rolldown");
  const dir = fs.mkdtempSync(path.join(process.cwd(), ".banc-hint-latent-"));   // dans le dépôt : react se résout par node_modules
  const eingang = path.join(dir, "eingang.jsx");
  fs.writeFileSync(eingang, q.replace(/from "src\//g, `from "${process.cwd().split("\\").join("/")}/src/`));
  try {
    return await einSkript((zusatz) => rolldown({   // LOT 3d : un seul morceau (mod-gemeinsam-1111/_chromium.js einSkript)
      input: eingang,
      transform: { jsx: "react-jsx", define: { "process.env.NODE_ENV": '"production"', "import.meta.env.DEV": "false", "import.meta.env.PROD": "true", "import.meta.env.MODE": '"production"' } },
      plugins: [...zusatz, { name: "leer", resolveId(id, _von, extra) { return extra && extra.kind === "dynamic-import" ? { id, external: true } : null; },
        load(id) { return /\.(?:css|webp|svg)$/.test(id) ? { code: "export default ''", moduleType: "js" } : null; } }],
      logLevel: "silent",
    }));
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

const KONTEXTE = [
  { name: "pouce", breite: 390, hoehe: 844, pouce: true },
  { name: "bureau", breite: 1280, hoehe: 1000, pouce: false },
  { name: "pouce-sombre", breite: 390, hoehe: 844, pouce: true, dunkel: true },
  { name: "bureau-sombre", breite: 1280, hoehe: 1000, pouce: false, dunkel: true },
];
let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 120000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });
const rgb = (hex) => { const h = hex.replace("#", ""); return `rgb(${[0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)).join(", ")})`; };

async function messen(k) {
  const ctx = await c.browser.newContext({ viewport: { width: k.breite, height: k.hoehe }, hasTouch: k.pouce, isMobile: k.pouce });
  await ctx.route(/^https?:\/\//, (x) => x.abort());
  await ctx.route((u) => u.href.startsWith(SCHRIFT_HOST + "/fonts/"), (x) => x.fulfill({ contentType: "font/woff2",
    body: fs.readFileSync(path.join(process.cwd(), "public/fonts", path.basename(new URL(x.request().url()).pathname))) }));
  const page = await ctx.newPage();
  const fehler = [];
  page.on("pageerror", (e) => fehler.push(String(e && e.message)));
  await page.setContent(`<!doctype html><html data-theme="${k.dunkel ? "dark" : "light"}"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${INTER}\n${css}\n${SCHRIFT}</style></head>`
    + `<body><div class="app-bg"><div class="shell"><aside class="side no-print"></aside><main class="main"><div class="content"></div></main></div></div></body></html>`);
  await page.evaluate(async () => { await document.fonts.load("600 16px Inter"); await document.fonts.ready; });
  await page.addScriptTag({ content: skript });
  await page.evaluate((b) => window.__zeigen(b), [ZEUGEN, ...WURZELN.map((w) => w.baum), ...SONDEN]);
  await page.locator('[data-probe="zeuge"]').waitFor();
  // la vraie frappe illisible : ZahlFeld se marque aria-invalid et dit pourquoi (span.hint.rot.zahl-feld-fehler)
  for (const p of ["zeuge", ...PROBEN.map((x) => x.wo)]) await page.locator(`[data-probe="${p}"]`).fill("abc");
  await page.locator(".zahl-feld-fehler").nth(PROBEN.length).waitFor();
  const m = await page.evaluate(({ wurzeln }) => {
    const lesen = (x) => { const cs = getComputedStyle(x);
      return { farbe: cs.color, fond: cs.backgroundColor, gras: cs.fontWeight, klasse: x.className, tag: x.tagName.toLowerCase(), text: x.textContent,
        rand: ["Top", "Right", "Bottom", "Left"].map((s) => `${cs[`border${s}Width`]} ${cs[`border${s}Style`]}${cs[`border${s}Style`] === "none" ? "" : " " + cs[`border${s}Color`]}`) }; };
    const pfad = (el) => { const p = []; for (let x = el; x && x !== document.body; x = x.parentElement) p.unshift(x.tagName.toLowerCase() + (x.className ? "." + String(x.className).trim().split(/\s+/).join(".") : "")); return p.join(" > "); };
    const fehlerVon = (inp) => { const s = inp.nextElementSibling; return s && s.matches(".zahl-feld-fehler") ? s : null; };
    const probe = (fam) => { const sp = document.createElement("span"); sp.textContent = "Keine gültige Zahl"; sp.style.cssText = `font:600 16px ${fam};position:absolute;white-space:nowrap`; document.body.append(sp); const w = sp.getBoundingClientRect().width; sp.remove(); return w; };
    const zeuge = fehlerVon(document.querySelector('[data-probe="zeuge"]'));
    const ort = document.createElement("div"); ort.innerHTML = '<div class="hint rot" role="alert">Nicht gespeichert</div>'; document.body.append(ort); const amBody = lesen(ort.firstChild); ort.remove();
    return { amBody,
      inter: { geladen: [...document.fonts].some((f) => f.family.replace(/['"]/g, "") === "Inter" && f.status === "loaded"), check: document.fonts.check("600 16px Inter"),
        familie: getComputedStyle(zeuge).fontFamily, breiteInter: probe("Inter, monospace"), breiteRepli: probe("monospace") },
      ref: lesen(document.getElementById("ref-rot")), zeuge: { ...lesen(zeuge), pfad: pfad(zeuge) },
      rot: Object.fromEntries([...document.querySelectorAll(".content [data-probe]")].filter((i) => i.dataset.probe !== "zeuge").map((i) => {
        const s = fehlerVon(i); return [i.dataset.probe, s ? { ...lesen(s), pfad: pfad(s), invalid: i.getAttribute("aria-invalid") } : null]; })),
      noten: Object.fromEntries(wurzeln.map((w) => [w.name, [...document.querySelectorAll(`.content ${w.sel} [data-m="note"]`)].map((x) => ({ ...lesen(x), pfad: pfad(x) }))])),
      sonden: [...document.querySelectorAll("[data-sonde]")].map((x) => ({ wo: x.dataset.sonde, ...lesen(x) })),
    };
  }, { wurzeln: WURZELN.map((w) => ({ name: w.name, sel: w.sel })) });
  if (process.env.BANC_MESS) fs.appendFileSync(process.env.BANC_MESS, `${k.name} ${k.breite} ${JSON.stringify({ ref: m.ref, zeuge: m.zeuge, rot: m.rot, noten: m.noten, sonden_hypothetiques: m.sonden })}\n`);
  if (BILDER) { fs.mkdirSync(BILDER, { recursive: true }); await page.locator(".content").screenshot({ path: path.join(BILDER, `hint-rot-latent-${k.name}-${k.breite}.png`) }); }
  await ctx.close();
  return { ...m, fehler };
}
const MESSUNGEN = new Map();
const gemessen = (k) => { if (!MESSUNGEN.has(k.name)) MESSUNGEN.set(k.name, messen(k)); return MESSUNGEN.get(k.name); };
const PFAD_ERWARTET = {   // la chaîne de montage de chaque erreur, sous le montage commun
  "rf-log-uk": /^div\.app-bg > div\.shell > main\.main > div\.content > div\.kf-lt\.stk\.uk-bereich\.rf-log\.rf-log-uk > section\.sec > div\.sec-b > div\.uk-karte(\.no-print)? > div\.fgrid(\.no-print)? > label > span\.hint\.rot\.zahl-feld-fehler$|^div\.app-bg > div\.shell > main\.main > div\.content > div\.kf-lt\.stk\.uk-bereich\.rf-log\.rf-log-uk > section\.sec > div\.sec-b > div\.fgrid\.no-print > label > span\.hint\.rot\.zahl-feld-fehler$/,
  "rf-log-fg": /^div\.app-bg > div\.shell > main\.main > div\.content > div\.kf-lt\.fg-bereich\.rf-log\.rf-log-fg > section\.sec > div\.sec-b > div\.fgrid\.no-print > label > span\.hint\.rot\.zahl-feld-fehler$/,
  "personal-schulungen": /^div\.app-bg > div\.shell > main\.main > div\.content > section\.sec\.rf-personal-root\.rf-personal-schulungen > div\.sec-b > div\.kf-item\.blau > div\.fp-form > label\.lbl > span\.hint\.rot\.zahl-feld-fehler$/,
  "personal-kosten": /^div\.app-bg > div\.shell > main\.main > div\.content > div\.jt-tor\.rf-personal-root\.rf-personal-kosten > section\.sec\.kos-bereich > div\.sec-b > div\.kf-liste > div\.kf-item(\.blau > div\.fp-form > label\.lbl| > div\.kf-liste\.kos-vpf-liste > div\.kos-vpf-z) > span\.hint\.rot\.zahl-feld-fehler$/,
  "personal-psa": /^div\.app-bg > div\.shell > main\.main > div\.content > div\.jt-tor\.rf-personal-root\.rf-personal-psa > div\.kf-lt > section\.sec > div\.sec-b > div\.kf-item\.blau > div\.fp-form > label\.lbl > span\.hint\.rot\.zahl-feld-fehler$/,
};

describe("①② chaque .hint.rot RÉELLE des racines latentes = l'erreur du témoin ; la note voisine reste la note", () => {
  for (const k of KONTEXTE) {
    it(`témoins ${k.name} ${k.breite} : Inter appliquée ; la .hint.rot hors racine porte styles.js:5321-5322 ; le ZahlFeld hors racine l'égale`, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      const m = await gemessen(k);
      expect(m.fehler).toEqual([]);
      expect(m.inter.geladen && m.inter.check, "Inter chargée depuis public/fonts").toBe(true);
      expect(m.inter.familie, "l'erreur hérite de var(--jf)").toMatch(/^"?'?Inter/);
      expect(Math.abs(m.inter.breiteInter - m.inter.breiteRepli), "Inter rendue (largeur différente du repli)").toBeGreaterThan(5);
      expect(m.ref.farbe, "témoin : couleur").toBe(k.dunkel ? rgb("#E39A96") : rgb(C.red));
      expect(m.ref.fond, "témoin : fond").toBe(k.dunkel ? rgb("#2E1616") : rgb(C.redSoft));
      expect(m.ref.rand, "témoin : seule la barre gauche").toEqual(["0px none", "0px none", "0px none", `3px solid ${k.dunkel ? rgb("#E39A96") : rgb(C.red)}`]);
      expect(m.ref.gras).toBe("600");
      expect(m.zeuge.pfad).toBe("div.app-bg > div.shell > main.main > div.content > div.hors > label.lbl > span.hint.rot.zahl-feld-fehler");
      for (const p of ["farbe", "fond", "rand", "gras"]) expect(m.zeuge[p], `ZahlFeld hors racine : ${p} = la .hint.rot témoin`).toEqual(m.ref[p]);
    }, 90000);
    for (const p of PROBEN) {
      it(`① ${p.wurzel} ${p.wo} ${k.name} ${k.breite} : l'erreur n'est pas écrasée (couleur, fond, bordures, graisse du témoin)`, async (ctx) => {
        if (!c.browser) return ctx.skip(c.grund);
        const m = await gemessen(k);
        const x = m.rot[p.wo];
        expect(x, `${p.wo} : ZahlFeld rend son erreur après une frappe illisible`).toBeTruthy();
        expect(x.invalid).toBe("true");
        expect(x.tag, "ZahlFeld.jsx:101 rend un span (logistik.js:59 / kommunikation.js:87 ne visent que div.hint)").toBe("span");
        expect(x.text).toMatch(/Keine gültige Zahl/);
        expect(x.pfad, "le montage commun et la chaîne de la racine").toMatch(PFAD_ERWARTET[p.wurzel]);
        const w = `${p.wo} (${k.name} ${k.breite}) — si écrasée : ${LATENT_FEUILLE}`;
        expect(x.farbe, `${w} : couleur`).toBe(m.ref.farbe);
        expect(x.fond, `${w} : fond`).toBe(m.ref.fond);
        expect(x.rand[0], `${w} : border-top sans pointillé`).not.toMatch(/dashed/);
        expect(x.rand, `${w} : bordures (barre gauche 3px)`).toEqual(m.ref.rand);
        expect(x.gras, `${w} : graisse`).toBe(m.ref.gras);
      }, 90000);
    }
    for (const w of WURZELN) {
      it(`② ${w.name} ${k.name} ${k.breite} : la .hint voisine garde le rendu de note de la refonte`, async (ctx) => {
        if (!c.browser) return ctx.skip(c.grund);
        const m = await gemessen(k);
        const noten = m.noten[w.name];
        expect(noten.length, "une note voisine dans la racine").toBeGreaterThan(0);
        for (const x of noten) {
          expect(x.pfad, "la note est un enfant de .sec-b / .kf-liste").toMatch(/> div\.(sec-b|kf-liste) > div\.hint$/);
          for (const seite of x.rand) expect(seite, `${w.name} : cadre de note`).toMatch(k.pouce ? /^0px / : w.rahmen);   // 25.12.2026, ordre du Chef : au téléphone une note est un texte calme, sans cadre ni fond (telefonBuero1225.js)
          expect(x.fond, `${w.name} : fond de note (pas l'erreur)`).not.toBe(m.ref.fond);
          if (!k.pouce) expect(x.fond).not.toBe("rgba(0, 0, 0, 0)");
          expect(x.farbe, `${w.name} : couleur de note (pas l'erreur)`).not.toBe(m.ref.farbe);
        }
      }, 90000);
    }
  }
});

// la spécificité (a,b,c) d'un sélecteur simple (:not(.x) compte .x ; ni :is ni :where)
const spez = (sel) => {
  const s = sel.replace(/::?[a-z-]+(\([^)]*\))?/g, (p) => (p.startsWith("::") ? " " : ".x"));
  return [(s.match(/#[\w-]+/g) || []).length, (s.match(/\.[\w-]+|\[[^\]]+\]/g) || []).length, (s.replace(/\[[^\]]+\]/g, "").match(/(^|[\s>+~])[a-z][\w-]*/gi) || []).length];
};
const regeln = (feuille) => [...feuille.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((x) => ({ sel: x[1].split(",").map((s) => s.trim()), dekl: x[2].trim() }));

describe("③ garde statique : le recensement, les lignes citées, les règles", () => {
  it("« Beleg selbst eintragen » s'ouvre sur document.body, hors de chaque racine ; son erreur y est celle du témoin", async (ctx) => {
    for (const f of AM_BODY) { const q = quelle(f); expect(q).toMatch(/const ort = document\.createElement\("div"\);[^\n]*document\.body\.appendChild\(ort\);[^\n]*createRoot\(ort\)/); expect(q.match(/createRoot\(/g)).toHaveLength(1); expect(q).not.toMatch(/createPortal|className/); }
    if (!c.browser) return ctx.skip(c.grund);
    for (const k of KONTEXTE) { const m = await gemessen(k); for (const p of ["farbe", "fond", "rand", "gras"]) expect(m.amBody[p], `${k.name} : ${p}`).toEqual(m.ref[p]); }
  }, 90000);

  it("les montages de chaque racine (className qui la porte, dans tout src hors PAIE) sont ceux du recensement", () => {
    for (const r of RACINES) expect(montages(r.jeton), `${r.name} : un nouveau montage → l'ajouter aux points de départ de ce banc`).toEqual([...r.montages].sort());
    for (const [z, fn] of Object.entries(RACINES.find((r) => r.appMontages).appMontages)) expect(appFn(+z), `App.jsx:${z}`).toBe(fn);
    expect(zeile(APP, 6122)).toContain("{view===\"todos\"&&<AufgabeSchirm");
    expect(zeile(APP, 6126)).toContain("{view===\"todos\"&&<TodoEcke");   // le .kf-lt qui suit .aufg
  }, 120000);   // parcourt tout src hors PAIE : 17 s seul, davantage sous charge (20 s par défaut, vite.config.js:179)

  it("aucune entrée du recensement ne touche la PAIE (ni lue ni parcourue)", () => {
    for (const r of RACINES) {
      const e = erreichbar(r.starts);
      for (const f of e.dateien) expect(f, `${r.name}`).not.toMatch(PAIE);
      for (const fn of e.appFns) expect(fn).not.toMatch(PAIE);
    }
    expect(ALLE.some((f) => /AbwesenheitenView|modules\/lohn\//.test(f)), "AbwesenheitenView et modules/lohn : jamais ouverts").toBe(false);
  });

  for (const r of RACINES) {
    it(`④ ${r.name} (${r.regel}) : les .hint.rot atteignables sont ${r.funde.length ? r.funde.join(", ") : "AUCUNE (racine latente)"}`, () => {
      const e = erreichbar(r.starts);
      expect(e.dateien.size + e.appFns.size, "le parcours atteint bien quelque chose").toBeGreaterThan(5);
      expect(funde(e), r.funde.length ? `${r.name} : un .hint.rot de plus ou de moins — le mesurer dans ① ; s'il est écrasé : ${LATENT_FEUILLE}`
        : `${r.name} : un .hint.rot est apparu sous une racine LATENTE (${r.regel} l'écrase) — le corriger dans ${LATENT_FEUILLE}, et l'ajouter à ①`).toEqual([...r.funde].sort());
      if (r.funde.includes(ZF)) {
        let stellen = zahlFeldStellen(e);
        if (r.sansUrlaub) stellen = stellen.filter((s) => !s.startsWith(VB + ":") || !PAIE.test(vbFn(+s.split(":")[1])));   // UrlaubTab (PAIE) : hors champ
        expect(stellen, `${r.name} : les appels de ZahlFeld (chacun mesuré dans ①)`).toEqual([...r.zahlFeld].sort());
      }
    });
  }

  it("les lignes citées portent toujours le balisage reproduit dans ①", () => {
    expect(zeile("src/components/ZahlFeld.jsx", 53)).toBe("<>");
    expect(zeile("src/components/ZahlFeld.jsx", 54)).toMatch(/^<input className=\{className \|\| undefined\}/);
    expect(zeile("src/components/ZahlFeld.jsx", 101), "ZahlFeld : un SPAN frère de l'input (un div serait écrasé par logistik.js:59)").toBe('{fehler && <span className="hint rot zahl-feld-fehler" role="alert">{tt(fehler)}</span>}');
    expect(zeile("src/components/ZahlFeld.jsx", 102)).toBe("</>");
    const L = (rel, z, s) => expect(zeile(rel, z), `${rel}:${z}`).toContain(s);
    const UB = "src/modules/unterkunft/components/UnterkunftBereich.jsx";
    L(UB, 290, '<div className="kf-lt stk uk-bereich rf-log rf-log-uk"'); L(UB, 342, "<UnterkunftHaeuser "); L(UB, 354, "<UnterkunftVertraege ");
    L(UH, 112, "export function UkFelder("); L(UH, 128, '<label>{tt("km")}'); L(UH, 129, '<ZahlFeld className="inp" value={werte.entfernungKm}');
    L(UH, 132, '<label>{tt("€/Monat")}'); L(UH, 133, '<ZahlFeld className="inp" value={werte.kostenMonat}');
    L(UH, 420, '<section className="sec" data-anker="unterkunft.haeuser">'); L(UH, 423, '<div className="sec-b">'); L(UH, 424, '<div className="hint">');
    L(UH, 452, 'className="uk-karte" data-anker="unterkunft.haeuser.karte"'); L(UH, 756, '<div className="fgrid no-print"'); L(UH, 757, "<UkFelder ");
    L(UH, 802, '<div className="fgrid no-print"'); L(UH, 829, '<label>{tt("Betrag €")}'); L(UH, 830, '<ZahlFeld className="inp" geld value={zahlung.betrag}');
    L(UH, 851, '<div className="uk-karte no-print" data-anker="unterkunft.haeuser.neu"'); L(UH, 853, '<div className="fgrid"'); L(UH, 854, "<UkFelder ");
    L(UV, 265, '<section className="sec">'); L(UV, 268, '<div className="sec-b">'); L(UV, 396, '<div className="uk-karte no-print"'); L(UV, 398, '<div className="fgrid"');
    L(UV, 411, '<label>{tt("Miete €/Monat")}'); L(UV, 412, '<ZahlFeld className="inp" geld value={form.betrag}'); L(UV, 413, '<label>{tt("Nebenkosten €")}');
    L(UV, 414, '<ZahlFeld className="inp" geld value={form.nebenkosten}'); L(UV, 415, '<label>{tt("Kaution €")}'); L(UV, 416, '<ZahlFeld className="inp" geld value={form.kaution}');
    L(UV, 433, '<section className="sec">'); L(UV, 436, '<div className="sec-b">'); L(UV, 437, '<div className="hint">'); L(UV, 448, '<div className="fgrid no-print"');
    L(UV, 455, "<label>{tt(\"Warnung unterbelegt unter (0–1)\")}"); L(UV, 456, '<ZahlFeld className="inp" min="0.05" max="1"');
    const FB = "src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx";
    L(FB, 291, 'className="kf-lt fg-bereich rf-log rf-log-fg"'); L(FB, 338, "<FgStatistik ");
    L(FG, 163, '<section className="sec">'); L(FG, 166, '<div className="sec-b">'); L(FG, 167, '<div className="hint">'); L(FG, 185, '<div className="fgrid no-print"');
    L(FG, 195, '<label>{tt("Verbrauch (L/100 km)")}'); L(FG, 196, '<ZahlFeld className="inp" nachkomma={1}'); L(FG, 198, '<label>{tt("Kraftstoffpreis (€/L)")}'); L(FG, 199, '<ZahlFeld className="inp" nachkomma={3}');
    L(VB, 1561, '<section data-anker="schulungen" className="sec rf-personal-root rf-personal-schulungen">'); L(VB, 1571, '<div className="sec-b">'); L(VB, 1732, '<div className="hint" style={{ marginTop: "var(--sp-3)" }}>{tt("Während der Schulung');
    L(VB, 1586, '<div className="kf-item blau"'); L(VB, 1587, '<div className="fp-form">'); L(VB, 1605, '<label className="lbl">{tt("Stunden/Tag")}'); L(VB, 1606, '<ZahlFeld className="inp w-menge"');
    L(VB, 1610, '<label className="lbl">{tt("Kosten (€)")}'); L(VB, 1611, '<ZahlFeld className="inp" geld');
    L(VB, 2259, '<section className="sec kos-bereich">'); L(VB, 2270, '<div className="sec-b">'); L(VB, 2271, '<div className="kf-liste">'); L(VB, 2465, '<div className="hint">');
    L(VB, 2293, '<div className="kf-item">'); L(VB, 2296, '<div className="kf-liste kos-vpf-liste">'); L(VB, 2298, 'className="kos-vpf-z"'); L(VB, 2306, '<ZahlFeld className="inp w-betrag" geld');
    L(VB, 2318, '<div className="kf-item blau" data-anker="verwaltung-kosten-erfassen">'); L(VB, 2321, '<div className="fp-form">'); L(VB, 2330, '<label className="lbl">{tt("Betrag (€)")}');
    L(VB, 2331, '<ZahlFeld className="inp w-betrag kos-betrag" geld');
    L(VB, 2768, '<div className="kf-lt">'); L(VB, 2787, '<section className="sec">'); L(VB, 2794, '<div className="sec-b">'); L(VB, 2840, '<div className="hint" style={{ marginTop: "var(--sp-3)" }}>{tt("Ausgabe & Bestellung');
    L(VB, 2797, '<div className="kf-item blau"'); L(VB, 2798, '<div className="fp-form">'); L(VB, 2805, '<label className="lbl">{tt("Bestand")}'); L(VB, 2806, '<ZahlFeld className="inp" min="0" value={artForm.bestand}');
    L(VB, 2807, '<label className="lbl">{tt("Mindestbestand")}'); L(VB, 2808, '<ZahlFeld className="inp" min="0" value={artForm.mindest}');
    L(VB, 2844, '<section className="sec">'); L(VB, 2858, '<div className="sec-b">'); L(VB, 2868, '<div className="kf-item blau"'); L(VB, 2869, '<div className="fp-form">');
    L(VB, 2877, '<label className="lbl">{tt("Menge")}'); L(VB, 2878, '<ZahlFeld className="inp" min="0" value={bestForm.menge}'); L(VB, 2881, '<label className="lbl">{tt("Betrag (€)")}');
    L(VB, 2882, '<ZahlFeld className="inp" geld min="0" value={bestForm.betrag}');
    L(VB, 3102, '<div className="jt-tor rf-personal-root rf-personal-kosten" data-anker="kosten"><KostenTab ');
    L(VB, 3103, '<div className="jt-tor rf-personal-root rf-personal-psa" data-anker="psakleidung"><PsaKleidungTab ');
    for (const [z, fn] of [[1606, "SchulungenTab"], [1611, "SchulungenTab"], [2306, "KostenTab"], [2331, "KostenTab"], [2806, "PsaKleidungTab"], [2808, "PsaKleidungTab"], [2878, "PsaKleidungTab"], [2882, "PsaKleidungTab"]])
      expect(vbFn(z), `${VB}:${z}`).toBe(fn);
  });

  it("les règles fautives existent toujours, avec la spécificité recensée, sans exclure .rot (le jour où l'une l'exclut, sa racine sort du recensement)", async () => {
    const lade = async (f) => Object.values(await import(`../${f}.js`)).find((v) => typeof v === "string" && v.length > 1000);
    const F = { koordination: await lade("koordination"), kommunikation: await lade("kommunikation"), logistik: await lade("logistik"), personal: await lade("personal"), verwaltung: await lade("verwaltung") };
    const finde = (f, sel) => regeln(F[f]).find((x) => x.sel.includes(sel));
    const FAUTIVES = [
      ["koordination", 46, ".ko-schirm .hint", [0, 2, 0], /border:1px dashed/],
      ["koordination", 182, ".aufg ~ .kf-lt .hint", [0, 3, 0], /border:1px dashed/],
      ["kommunikation", 87, ".rf-komm div.hint:not(.orange)", [0, 3, 1], /border:1px dashed/],
      ["logistik", 59, ".rf-log.rf-log-uk>:not(.mod-kopf):not(.mod-bereiche) div.hint:not(.orange)", [0, 6, 1], /border:1px dashed/],
      ["logistik", 59, ".rf-log.rf-log-fg>div.hint:not(.orange)", [0, 4, 1], /border:1px dashed/],
      ["personal", 24, ".rf-personal-root .sec-b>.hint:not(.orange)", [0, 4, 0], /border:var\(--bd-soft\)/],
      ["personal", 24, ".rf-personal-root .kf-liste>.hint:not(.orange)", [0, 4, 0], /border:var\(--bd-soft\)/],
      ["verwaltung", 109, ".rf-verwaltung-speicher .hint", [0, 2, 0], /^background:var\(--rf-vw-hell\);color:var\(--tx-muted\)/],
    ];
    for (const [f, z, sel, sp, dekl] of FAUTIVES) {
      const r = finde(f, sel);
      expect(r, `${f}.js:${z} ${sel}`).toBeTruthy();
      expect(spez(sel), `${sel}`).toEqual(sp);
      expect(r.dekl).toMatch(dekl);
      expect(sel).not.toMatch(/\.rot/);
      expect(zeile(`src/styles/refonte/${f}.js`, z), `${f}.js:${z}`).toMatch(/hint/);
    }
  });

  it("aucune feuille : aucune erreur réelle n'est écrasée — hintFehlerLatent.js n'existe pas, le bloc tactile reste le dernier", () => {
    expect(fs.existsSync(path.join(process.cwd(), "src/styles/refonte/hintFehlerLatent.js"))).toBe(false);
    expect(lies("src/styles/refonte/index.js")).toMatch(/REFONTE_TELEFON_KLEBEND_CSS \+ REFONTE_HINT_FEHLER_VERWALTUNG_CSS \+ REFONTE_TELEFON_ZIEL_CSS\)\);/);
  });
});

// la fonction de premier niveau de VerwaltungBereich.jsx qui contient une ligne (pour écarter UrlaubTab, PAIE)
const VB_DEF = (() => { const L = quelle(VB).split("\n"); const d = [];
  L.forEach((l, i) => { const m = l.match(/^(?:export\s+)?(?:default\s+)?(?:function\s+([A-Z]\w*)|const\s+([A-Z]\w*)\s*=)/); if (m) d.push({ name: m[1] || m[2], von: i + 1 }); }); return d; })();
function vbFn(z) { let n = null; for (const d of VB_DEF) if (d.von <= z) n = d.name; return n; }

// ---------------------------------------------------------------- ④ PAIE (M9, 30.11 : avenant PAIE, la paie est lue)
// Les deux racines de paie qu'on écartait : leurs montages (tout src, paie comprise), puis ce qui est atteignable depuis
// eux — AbwesenheitenView.jsx en entier ; UrlaubTab FONCTION PAR FONCTION dans VerwaltungBereich.jsx (ses balises : les
// fonctions du même fichier, ou les fichiers importés, parcourus ensuite avec la paie). Résultat, figé : AUCUNE `.hint.rot`
// réelle, aucun ZahlFeld. Les règles qui les écraseraient : kommunikation.js:87 (`.rf-komm div.hint:not(.orange)`, 0,3,1 —
// AbwesenheitenView.jsx:528 porte aussi `rf-komm`) et personal.js:24 (`.rf-personal-root .sec-b>/.kf-liste>.hint:not(.orange)`,
// 0,4,0 — VerwaltungBereich.jsx:3101 porte aussi `rf-personal-root`). Le jour où l'une apparaît : la mesurer, et la corriger
// dans la feuille sœur (modèle hintFehlerVerwaltung.js / hintFehlerPaie.js).
const ALLE_PAIE = (() => { const out = []; const gehen = (d) => { for (const e of fs.readdirSync(path.join(process.cwd(), d), { withFileTypes: true })) {
  const p = `${d}/${e.name}`; if (e.isDirectory()) { if (!/^(__tests__|__vorschau__|styles)$/.test(e.name)) gehen(p); } else if (/\.jsx?$/.test(e.name)) out.push(p); } };
  gehen("src"); return out; })();
const montagesPaie = (t) => ALLE_PAIE.flatMap((f) => klassen(f).filter((k) => jeton(t).test(k.wert)).map((k) => `${f}:${k.zeile}`)).sort();
/** UrlaubTab fonction par fonction : les lignes `.hint.rot` / `<ZahlFeld` des fonctions de VB atteintes, et les fichiers importés. */
function vbFnErreichbar(name) {
  const L = quelle(VB).split("\n"); const imp = new Map(); for (const { ziel, namen } of importe(VB)) for (const x of namen) imp.set(x, ziel);
  for (const m of quelle(VB).matchAll(/import\s+([A-Z]\w*)\s*(?:,\s*\{[^}]*\}\s*)?from\s*["']([^"']+)["']/g)) { const z = aufloesen(VB, m[2]); if (z) imp.set(m[1], z); }   // les imports par défaut
  const bis = (d) => { const i = VB_DEF.indexOf(d); return i + 1 < VB_DEF.length ? VB_DEF[i + 1].von - 1 : L.length; };
  const fns = new Set(); const dateien = new Set(); const q = [name];
  while (q.length) { const nm = q.shift(); if (fns.has(nm)) continue; const d = VB_DEF.find((x) => x.name === nm); if (!d) continue; fns.add(nm);
    for (const t of L.slice(d.von - 1, bis(d)).join("\n").matchAll(/<([A-Z]\w*)[\s/>]/g)) { if (VB_DEF.some((x) => x.name === t[1])) q.push(t[1]); else if (imp.has(t[1])) dateien.add("file:" + imp.get(t[1])); } }
  const rot = hintRotZeilen(VB).filter((z) => fns.has(vbFn(z))).map((z) => `${VB}:${z}`);
  const zahl = L.flatMap((l, i) => (/<ZahlFeld\b/.test(l) && fns.has(vbFn(i + 1)) ? [`${VB}:${i + 1}`] : []));
  return { fns, dateien: [...dateien], rot, zahl };
}
const ABW = "src/modules/abwesenheit/components/AbwesenheitenView.jsx";
const RACINES_PAIE = [
  { name: ".rf-komm-abw (AbwesenheitenView)", regel: "kommunikation.js:87", jeton: "rf-komm-abw", montages: [`${ABW}:528`],
    befund: () => { const e = erreichbar([`file:${ABW}`], { paie: true }); return { n: e.dateien.size + e.appFns.size, rot: funde(e), zahl: zahlFeldStellen(e), ab: e.dateien.has(ABW) }; } },
  { name: ".rf-personal-urlaub (UrlaubTab)", regel: "personal.js:24", jeton: "rf-personal-urlaub", montages: [`${VB}:3101`],
    befund: () => { const v = vbFnErreichbar("UrlaubTab"); const e = erreichbar(v.dateien, { paie: true });
      return { n: v.fns.size + e.dateien.size, rot: [...v.rot, ...funde(e)].sort(), zahl: [...v.zahl, ...zahlFeldStellen(e)].sort(), ab: v.fns.has("UrlaubTab") }; } },
];
describe("④ PAIE (avenant 30.11) : les racines de paie latentes", () => {
  it("les montages des deux racines de paie (tout src, paie comprise) sont ceux du recensement", () => {
    for (const r of RACINES_PAIE) expect(montagesPaie(r.jeton), `${r.name} : un nouveau montage → l'ajouter ici`).toEqual(r.montages);
    expect(zeile(ABW, 528)).toContain('<div className="kf-lt stk rf-komm rf-komm-abw" data-anker="abwesenheiten">');
    expect(zeile(VB, 3101)).toContain('<div className="jt-tor rf-personal-root rf-personal-urlaub" data-anker="urlaubverw"><UrlaubTab ');
    expect(vbFn(1741), "VerwaltungBereich.jsx:1741").toBe("UrlaubTab");
  }, 120000);
  for (const r of RACINES_PAIE) {
    it(`④ ${r.name} (${r.regel}) : AUCUNE .hint.rot atteignable (racine latente), aucun ZahlFeld`, () => {
      const b = r.befund();
      expect(b.ab, "le point de départ est bien parcouru").toBe(true);
      expect(b.n, "le parcours atteint bien quelque chose").toBeGreaterThan(5);
      const aus = AUSNAHME_PAIE[r.name] || { rot: [], zahl: [] };   // M9 (01.12) : l'unique exception nommée, décision M3 (hier : [] pour les deux racines)
      expect(b.rot, `${r.name} : un .hint.rot est apparu sous une racine de paie LATENTE (${r.regel} l'écrase) — le mesurer, le corriger dans la feuille sœur`).toEqual(aus.rot);   // M9 (01.12) : toute AUTRE .hint.rot reste rouge (hier : toEqual([]))
      expect(b.zahl, `${r.name} : un ZahlFeld (span.hint.rot) est apparu — le mesurer`).toEqual(aus.zahl);   // M9 (01.12) : seuls les trois appels nommés (hier : toEqual([]))
    });
  }
});

// M3 01.12 : erreur de saisie, visible par décision, avenant PAIE inchangé.
// L'UNIQUE exception de ④ PAIE : le span.hint.rot de ZahlFeld (src/components/ZahlFeld.jsx:101, `hint rot zahl-feld-fehler`)
// sous .rf-personal-urlaub, aux trois cases Anspruch / Genommen / Übertrag de UrlaubTab (8a42010c30, MOBIL-B P2-7). Un message
// d'erreur de SAISIE dans une case de congés doit rester visible : le cacher nuit à la justesse de la paie. Mesuré dans
// hint-rot-urlaub-zahlfeld-chromium (non écrasé par personal.js:24 ; coupé par le nowrap de td.r, repli sous
// ui:fuenf_maengel_1201). Toute autre .hint.rot, ou tout autre ZahlFeld, sous une racine de paie reste ROUGE.
const AUSNAHME_PAIE = {
  ".rf-personal-urlaub (UrlaubTab)": {
    rot: [ZF],
    zahl: [`${VB}:2096`, `${VB}:2097`, `${VB}:2098`],   // Anspruch, Genommen, Übertrag
  },
};
