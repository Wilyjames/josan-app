// Planspiel 1215 · maquette — EMPAQUETTE LE VRAI MOTEUR DE L'APP pour la page (aucun calcul ici, aucune copie de code à la main).
// Usage : node scripts/planspiel-1215/motor-bauen.mjs [--mit-feiertagskalender] [--pruefen]
//   → docs/planspiel-1215/stadt/motor-echt.gen.js : UN script classique (IIFE) qui pose window.ZS_ECHT.
//   --mit-feiertagskalender : met aussi dans le paquet le calendrier des jours fériés légaux (une seule fonction de
//                             src/lib/feiertageLand.js), donc la simulation datée. SANS l'option, ce fichier n'est pas empaqueté,
//                             parce qu'il importe un module de paie (src/lib/lohnEinstellungenWirkung.js). À décider par la coordinatrice.
//   --pruefen               : n'écrit rien ; sort en erreur si le fichier sur disque n'est plus celui que le code de l'app donne aujourd'hui.
// Outil : rolldown (déjà dans node_modules, celui de Vite) ; rien n'est installé. Rien sous src/ ni supabase/ n'est modifié.
// Règles vérifiées ICI, à chaque construction (toute violation = erreur, rien n'est écrit) :
//   · aucun module dont le chemin dit lohn / paie / machbar n'est chargé, ni les fichiers de la liste VERBOTEN ;
//   · aucun module qui importe directement un module de paie n'est empaqueté (sauf, avec l'option, la seule fonction feiertageLand) ;
//   · aucune coupe (SCHNITT) n'est atteignable depuis ZS_ECHT : ses bouchons ne sont pas dans le paquet ;
//   · la sortie n'a ni import/export, ni import.meta, ni process.env, ni eval, ni réseau ; taille < 600 Ko ;
//   · la sortie peut être mise en ligne dans un bloc <script> de la page (ni « </script », ni « <!-- »).
import { rolldown } from "rolldown";
import { parseAst } from "rolldown/parseAst";
import fs from "node:fs";
import path from "node:path";

const WURZEL = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const EINGANG = "scripts/planspiel-1215/motor-eingang.mjs";
const AUSGABE = "docs/planspiel-1215/stadt/motor-echt.gen.js";
const MIT_KALENDER = process.argv.includes("--mit-feiertagskalender");
const NUR_PRUEFEN = process.argv.includes("--pruefen");
const GRENZE = 600 * 1024;
const KALENDER_DATEI = "src/lib/feiertageLand.js";

// ---- LES REMPLAÇANTS (ERSATZ) : un module d'environnement de l'app, remplacé par le plus petit module qui tient le même contrat.
const ERSATZ = {
  // La carte des clés. L'app la lit dans app_config (Supabase) ; ici c'est une table en mémoire, vide au départ (= tout AUS),
  // que la page règle par ZS_ECHT.schalter.setzen. Mêmes noms et même règle que le vrai fichier : seul « an » allume ;
  // _readFromFuerBank est la porte de banc du vrai fichier (poser la carte). Le lecteur pur (lib/schalterKarte.js) est branché comme dans l'app.
  "src/data/backendFlag.js": [
    'import { schalterLeserSetzen } from "@WURZEL@/src/lib/schalterKarte.js";',
    "let karte = null;",
    'export function schalterAn(domain) { return !!karte && karte[domain] === "an"; }',
    'export function readFromKarte() { return karte && typeof karte === "object" ? { ...karte } : {}; }',
    'export function _readFromFuerBank(neu) { karte = neu && typeof neu === "object" ? { ...neu } : null; }',
    "schalterLeserSetzen(readFromKarte);",
  ].join("\n"),
  // Le client Supabase. Le paquet n'a pas de serveur : toute porte répond « refus », la valeur d'hier reste (aucun réseau).
  "src/supabase.js": 'export const supabase = { rpc: async () => ({ data: null, error: { code: "ZS_OHNE_SERVER", message: "" } }) };',
};

// ---- LES COUPES (SCHNITT) : un module qui n'entre pas dans le paquet. Chaque export devient un bouchon qui lève une erreur ;
//      la construction échoue si un seul bouchon est atteignable depuis ZS_ECHT. [chemin, pourquoi]
const SCHNITT = [
  ["src/lib/woche.js", "importe la paie (src/lib/lohn.js) ; avec lui partent les mesures depuis le Wochenplan"],
  [MIT_KALENDER ? "src/lib/lohnEinstellungenWirkung.js" : KALENDER_DATEI, MIT_KALENDER
    ? "module de paie (réglages de paie) ; importé par src/lib/feiertageLand.js, dont seule la fonction feiertageLand entre"
    : "importe un module de paie (src/lib/lohnEinstellungenWirkung.js) ; avec lui part le calendrier des jours ouvrés"],
  ...(MIT_KALENDER ? [["src/lib/baustellen-adresse.js", "environnement de src/lib/feiertageLand.js (adresses de chantier), inutile au calendrier"]] : []),
  ["src/modules/unterkunft/entscheidung.js", "tire Unterkunft, Kraftstoff, Einsatzsteuerung, Verwaltung et la paie ; lu par la seule lecture « avant le oui » de neuerAuftrag.js (Machbarkeit), qui n'est pas exposée"],
  ["src/modules/projekte/logic.js", "environnement (Projekte) des mesures depuis le Wochenplan"],
  ["src/modules/projekte/sollLvGruppen1212.js", "environnement (Projekte) des mesures depuis le Wochenplan"],
  ["src/modules/projekte/trackerEinstellungen.js", "environnement (Projekte) des mesures depuis le Wochenplan"],
  ["src/lib/dispo/wocheErsetzenPlan.js", "environnement (Dispo) des mesures depuis le Wochenplan"],
  ["src/modules/zwillingRegler/kettePremium/wahrheit.js", "environnement (Zeitbefund, Abschluss) des mesures depuis le Wochenplan"],
  ["src/modules/tagesbericht/ablaufSicht.js", "tire le cockpit du Netz, les notifications et les magasins"],
  ["src/modules/zwillingRegler/leitstand/quellenF2b.js", "tire Material, Unterkunft, Verwaltung et la paie ; lu par les objectifs des profils, qui ne sont pas exposés"],
  ["src/modules/verwaltung/kontoOhneAkte1214.js", "tire Stammdaten et Supabase ; lu par les objectifs des profils, qui ne sont pas exposés"],
];
// Jamais dans le paquet, même par accident (Machbarkeit et ses variantes, simulateur du Leitstand, registre complet des signaux).
const VERBOTEN = ["src/lib/zwilling/machbarkeit.js", "src/lib/zwilling/paar1215.js", "src/lib/zwilling/variante.js", "src/lib/zwilling/anker.js",
  "src/modules/zwillingRegler/leitstand/simulator.js", "src/modules/zwillingRegler/leitstand/uebungswelt.js", "src/lib/zwilling/signalRegister.js"];
const PAIE = /lohn|paie/i;
const HEIKEL = /lohn|paie|machbar/i;

// Les interrupteurs de BUILD de l'app (build-schalter.json, posés par vite.config.js au seul « npm run build ») : le paquet reçoit les
// mêmes valeurs que l'app en production, là où le code empaqueté lit import.meta.env (aujourd'hui : src/lib/dates.js, avec le calendrier seulement).
const BUILD_SCHALTER = Object.fromEntries(Object.entries(JSON.parse(fs.readFileSync(path.join(WURZEL, "build-schalter.json"), "utf8"))).filter(([k]) => k.startsWith("VITE_")));
const DEFINE = { ...Object.fromEntries(Object.entries(BUILD_SCHALTER).map(([k, v]) => [`import.meta.env.${k}`, JSON.stringify(String(v))])), "import.meta.env": "{}" };

const P = "\0zs:";
const rel = (id) => path.relative(WURZEL, String(id).split("?")[0]).split(path.sep).join("/");
const klar = (s) => String(s).replace(/\x1b\[[0-9;]*m/g, "");
const fehler = (...z) => { console.error("ERREUR motor-bauen :", ...z); process.exit(1); };

/** Les noms exportés d'un vrai fichier (pour fabriquer les bouchons d'une coupe) — lus dans son code, jamais devinés. */
function exportNamen(datei, gesehen = new Set()) {
  if (gesehen.has(datei)) return []; gesehen.add(datei);
  const ast = parseAst(fs.readFileSync(datei, "utf8"), { sourceType: "module" });
  const namen = new Set();
  const muster = (p) => { if (!p) return; if (p.type === "Identifier") namen.add(p.name); else if (p.type === "ObjectPattern") p.properties.forEach((q) => muster(q.value || q.argument)); else if (p.type === "ArrayPattern") p.elements.forEach(muster); else if (p.type === "AssignmentPattern") muster(p.left); else if (p.type === "RestElement") muster(p.argument); };
  for (const n of ast.body) {
    if (n.type === "ExportNamedDeclaration") {
      if (n.declaration) { if (n.declaration.id) namen.add(n.declaration.id.name); for (const d of n.declaration.declarations || []) muster(d.id); }
      for (const s of n.specifiers || []) namen.add(s.exported.name ?? s.exported.value);
    } else if (n.type === "ExportDefaultDeclaration") namen.add("default");
    else if (n.type === "ExportAllDeclaration") {
      if (n.exported) namen.add(n.exported.name ?? n.exported.value);
      else for (const x of exportNamen(path.resolve(path.dirname(datei), n.source.value), gesehen)) if (x !== "default") namen.add(x);
    }
  }
  return [...namen];
}

const schnittPfade = new Set(SCHNITT.map(([k]) => k));
const geladen = new Set();          // les vrais fichiers lus par l'empaqueteur
const benutzt = new Set();          // les remplaçants et coupes réellement rencontrés
const kanten = new Map();           // importeur → Set(cibles), en chemins du dépôt (une cible coupée garde son vrai chemin)
const warnungen = [];
const eingangAbs = path.join(WURZEL, EINGANG);

/** Le chemin d'import de l'entrée jusqu'à un fichier (diagnostic). */
function weg(ziel) {
  const vor = new Map([[EINGANG, null]]); const schlange = [EINGANG];
  while (schlange.length) { const a = schlange.shift(); if (a === ziel) break; for (const b of kanten.get(a) || []) if (!vor.has(b)) { vor.set(b, a); schlange.push(b); } }
  if (!vor.has(ziel)) return ziel;
  const out = []; for (let x = ziel; x; x = vor.get(x)) out.unshift(x);
  return out.join(" → ");
}

const zusatz = {
  name: "zs-ersatz-und-schnitt",
  async resolveId(source, importer, opt) {
    if (source.startsWith("\0")) return null;
    const r = await this.resolve(source, importer, { ...opt, skipSelf: true });
    if (!r || r.external) return r;
    const k = rel(r.id);
    const von = importer && !importer.startsWith("\0") ? rel(importer) : null;
    if (von) { if (!kanten.has(von)) kanten.set(von, new Set()); kanten.get(von).add(k); }
    if (Object.prototype.hasOwnProperty.call(ERSATZ, k)) { benutzt.add(k); return { id: P + "ersatz:" + k, moduleSideEffects: true }; }
    if (schnittPfade.has(k)) { benutzt.add(k); return { id: P + "schnitt:" + k, moduleSideEffects: false }; }
    return r;
  },
  load(id) {
    if (id.startsWith(P + "ersatz:")) return ERSATZ[id.slice((P + "ersatz:").length)].replaceAll("@WURZEL@", WURZEL);
    if (id.startsWith(P + "schnitt:")) {
      const k = id.slice((P + "schnitt:").length);
      return 'const schnitt = (n) => function abgeschnitten() { throw new Error("ZS_ECHT: " + n + " ist nicht im Paket (abgeschnitten)"); };\n'
        + exportNamen(path.join(WURZEL, k)).map((n) => (n === "default" ? `export default /*#__PURE__*/ schnitt(${JSON.stringify(k + "#default")});`
          : `export const ${n} = /*#__PURE__*/ schnitt(${JSON.stringify(k + "#" + n)});`)).join("\n");
    }
    geladen.add(rel(id));
    return null;
  },
  transform(code, id) {
    if (id !== eingangAbs || MIT_KALENDER) return null;
    const m = /\/\* ZS:KALENDER:ANFANG \*\/[\s\S]*?\/\* ZS:KALENDER:ENDE \*\//;
    if (!m.test(code)) fehler("le bloc ZS:KALENDER est introuvable dans", EINGANG);
    return { code: code.replace(m, "const KALENDER = null;"), map: null };
  },
};

let ausgabe;
try {
  const b = await rolldown({
    input: eingangAbs, platform: "browser", logLevel: "warn", transform: { define: DEFINE },
    // Seuls l'entrée et les remplaçants ont un effet au chargement. Lire une propriété et geler un objet (Object.freeze) n'en ont pas :
    // sans cela, une table gelée que personne n'utilise (« Object.freeze({ ...autreTable }) ») resterait dans le paquet avec tout son environnement.
    treeshake: { moduleSideEffects: (id) => id === eingangAbs || id.startsWith(P + "ersatz:"), propertyReadSideEffects: false, manualPureFunctions: ["Object.freeze"] },
    onLog(level, log) { if (level === "warn") warnungen.push(`${log.code || ""} ${klar(log.message).split("\n")[0]}`.trim()); },
    plugins: [zusatz],
  });
  ({ output: ausgabe } = await b.generate({ format: "iife", codeSplitting: false, minify: false }));
  await b.close();
} catch (e) {
  const z = klar(e && e.message).split("\n").map((l) => l.trim()).filter(Boolean);
  const kurz = [];
  for (let i = 0; i < z.length; i += 1) {
    if (/MISSING_EXPORT|UNRESOLVED/.test(z[i])) { const ort = (z.slice(i + 1, i + 4).find((l) => /╭─\[/.test(l)) || "").replace(/[╭─[\]]/g, "").trim(); kurz.push(`${z[i].slice(0, 200)}  ← ${ort}  (${weg(ort.split(":")[0].trim())})`); }
  }
  fehler("l'empaquetage a échoué.\n" + (kurz.length ? [...new Set(kurz)].join("\n") : z.slice(0, 30).join("\n")));
}

// ---- LES GARDES
if (ausgabe.length !== 1) fehler("un seul fichier attendu, reçu", ausgabe.length);
const teil = ausgabe[0];
const module = Object.entries(teil.modules).map(([id, m]) => ({ id, pfad: id.startsWith("\0") ? id.replace(/\0/g, "") : rel(id), n: m.renderedLength, exporte: m.renderedExports || [] })).filter((m) => m.n > 0);
const echte = module.filter((m) => !m.id.startsWith("\0")).sort((a, b) => a.pfad.localeCompare(b.pfad));
// Un bouchon de coupe présent dans la sortie n'est toléré que s'il est PROUVÉ mort : il n'apparaît que dans l'initialisation d'une
// constante de premier niveau (une table gelée de l'app) que plus rien ne nomme dans tout le paquet. L'empaqueteur garde de telles
// tables à cause de leur « ...autreTable » ; personne ne peut les atteindre. Tout autre cas = erreur.
const erreicht = module.filter((m) => m.id.startsWith(P + "schnitt:"));
const toteTabellen = [];
if (erreicht.length) {
  const ast = parseAst(teil.code, { sourceType: "script" });
  const iife = ast.body.length === 1 && ast.body[0].type === "ExpressionStatement" && ast.body[0].expression.type === "CallExpression" ? ast.body[0].expression.callee : null;
  const oben = iife && iife.body && Array.isArray(iife.body.body) ? iife.body.body : null;
  if (!oben) fehler("forme de sortie inattendue (IIFE simple attendue) : la preuve des coupes ne peut pas être faite");
  const namenIn = (knoten, out = new Map()) => {
    if (!knoten || typeof knoten !== "object") return out;
    if (Array.isArray(knoten)) { for (const k of knoten) namenIn(k, out); return out; }
    if (knoten.type === "Identifier" && typeof knoten.name === "string") out.set(knoten.name, (out.get(knoten.name) || 0) + 1);
    for (const [k, v] of Object.entries(knoten)) if (k !== "type" && v && typeof v === "object") namenIn(v, out);
    return out;
  };
  const jeAnweisung = oben.map((st) => namenIn(st));
  const einzel = (st) => (st.type === "VariableDeclaration" && st.declarations.length === 1 && st.declarations[0].id.type === "Identifier" ? st.declarations[0].id.name : null);
  const istBouchon = (st) => { const d = st.type === "VariableDeclaration" && st.declarations.length === 1 ? st.declarations[0] : null; return !!d && !!d.init && d.init.type === "CallExpression" && d.init.callee.type === "Identifier" && /^schnitt(\$\d+)?$/.test(d.init.callee.name); };
  const bouchons = oben.map((st, i) => (istBouchon(st) ? [einzel(st), i] : null)).filter(Boolean);
  const lebendig = [];
  for (const [name, selbst] of bouchons) {
    for (let i = 0; i < oben.length; i += 1) {
      if (i === selbst || !jeAnweisung[i].has(name)) continue;
      const tabelle = einzel(oben[i]);
      const sonst = tabelle ? jeAnweisung.reduce((n, m, j) => n + (j === i ? m.get(tabelle) - 1 : m.get(tabelle) || 0), 0) : 1;
      if (!tabelle || sonst !== 0) lebendig.push(`${name} ← ${tabelle || oben[i].type}${tabelle ? ` (nommée ${sonst} fois ailleurs)` : ""}`);
      else toteTabellen.push(`${tabelle} (porte ${name})`);
    }
  }
  if (lebendig.length || !bouchons.length) fehler("une coupe est atteignable depuis ZS_ECHT :\n" + erreicht.map((m) => `  ${m.pfad} (${m.exporte.join(", ")}) ← ${weg(m.pfad.replace("zs:schnitt:", ""))}`).join("\n") + "\n  " + lebendig.join("\n  "));
}
const heikel = [...geladen].filter((g) => HEIKEL.test(g) || VERBOTEN.includes(g));
if (heikel.length) fehler("un fichier interdit (lohn / paie / machbar, ou liste VERBOTEN) a été chargé :\n" + heikel.map((g) => `  ${g} ← ${weg(g)}`).join("\n"));
for (const m of echte) {
  const paie = [...(kanten.get(m.pfad) || [])].filter((z) => PAIE.test(z));
  if (!paie.length) continue;
  // avec l'option : du fichier du calendrier, seuls la fonction feiertageLand et la liste des 16 Länder (LAENDER) entrent ; rien d'autre
  if (MIT_KALENDER && m.pfad === KALENDER_DATEI && m.exporte.includes("feiertageLand") && m.exporte.every((x) => x === "feiertageLand" || x === "LAENDER")) continue;
  fehler(`${m.pfad} importe directement la paie (${paie.join(", ")}) et serait empaqueté (${m.exporte.join(", ")}) — à couper.`);
}
const unbenutzt = [...Object.keys(ERSATZ), ...schnittPfade].filter((k) => !benutzt.has(k));
if (unbenutzt.length) fehler("remplaçant ou coupe jamais rencontré (liste à nettoyer) :", unbenutzt.join(", "));
const erlaubteWarnung = (w) => /^EMPTY_IMPORT_META/.test(w);
/** Le texte des vrais fichiers empaquetés (pour dire quels interrupteurs de build ils lisent). */
const lies = (pfade) => pfade.filter((f) => f.startsWith("src/") && f.endsWith(".js")).map((f) => fs.readFileSync(path.join(WURZEL, f), "utf8")).join("\n");
const fremd = warnungen.filter((w) => !erlaubteWarnung(w));
if (fremd.length) fehler("avertissement inattendu de l'empaqueteur :\n  " + fremd.join("\n  "));

let code = teil.code;
const VERBOTENE_FORMEN = [
  [/^\s*(import|export)\s/m, "syntaxe de module ES"], [/\bimport\s*\(/, "import() dynamique"], [/import\.meta/, "import.meta"], [/process\.env/, "process.env"],
  [/\beval\s*\(/, "eval"], [/\bnew\s+Function\b/, "new Function"], [/\brequire\s*\(/, "require"],
  [/\bfetch\s*\(/, "fetch"], [/XMLHttpRequest/, "XMLHttpRequest"], [/\bWebSocket\b/, "WebSocket"], [/sendBeacon/, "sendBeacon"], [/\bEventSource\b/, "EventSource"],
];
const ohneKommentare = code.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`\\])\/\/[^\n]*/g, "$1");
for (const [re, was] of VERBOTENE_FORMEN) if (re.test(ohneKommentare)) fehler(`la sortie contient « ${was} » : ${(ohneKommentare.match(new RegExp(".{0,60}" + re.source + ".{0,60}", re.flags.replace("g", ""))) || [""])[0].trim()}`);

// ---- L'EN-TÊTE ET LA VERSION
const quellen = echte.map((m) => m.pfad);
const stand = new Date().toISOString().replace(/\.\d+Z$/, "Z");
const ersatzListe = Object.keys(ERSATZ);
for (const marke of ['"@ZS_STAND@"', '"@ZS_QUELLEN@"']) if (code.split(marke).length !== 2) fehler("marque de version absente ou répétée :", marke);
code = code.replace('"@ZS_STAND@"', JSON.stringify(stand)).replace('"@ZS_QUELLEN@"', JSON.stringify(quellen));
const kopf = `// GÉNÉRÉ par scripts/planspiel-1215/motor-bauen.mjs${MIT_KALENDER ? " --mit-feiertagskalender" : ""} (entrée : ${EINGANG}), Stand ${stand} — ne pas éditer à la main. `
  + `Le vrai code de l'app, empaqueté tel quel depuis : ${quellen.join(", ")}. Remplaçants (environnement) : ${ersatzListe.join(", ")}. `
  + `Calendrier des jours ouvrés : ${MIT_KALENDER ? "dans le paquet (une fonction de " + KALENDER_DATEI + ")" : "pas dans le paquet"}. Notice : docs/planspiel-1215/stadt/MOTOR-ECHT.md\n`;
code = kopf + code;
const groesse = Buffer.byteLength(code, "utf8");
if (groesse >= GRENZE) fehler(`taille ${groesse} octets ≥ ${GRENZE}`);
// ---- INSÉRABLE DANS LA PAGE : bauen.mjs met chaque script EN LIGNE dans le HTML publié. Dans un bloc <script>, « </script » ferme le
//      bloc et « <!-- » change la lecture de la suite (et ouvre un commentaire dans un script classique) : interdits, commentaires compris.
for (const [re, was] of [[/<\/script/i, "</script"], [/<!--/, "<!--"]]) if (re.test(code)) fehler(`la sortie contient « ${was} » : elle ne peut pas être mise en ligne dans un bloc <script> de la page`);
// String.prototype.replace(marque, texte) lit « $$ », « $& », « $\` » et « $' » DANS le texte inséré : s'il y en a, il faut insérer par une fonction.
const dollar = (code.match(/\$[$&`']/g) || []).length;

// ---- ÉCRIRE (ou comparer)
const ziel = path.join(WURZEL, AUSGABE);
const ohneStand = (s) => s.replace(/Stand \d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z/, "Stand X").replace(/stand: "\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z"/, 'stand: "X"');
if (NUR_PRUEFEN) {
  const alt = fs.existsSync(ziel) ? fs.readFileSync(ziel, "utf8") : null;
  if (alt === null) fehler(AUSGABE, "n'existe pas");
  if (ohneStand(alt) !== ohneStand(code)) fehler(AUSGABE, "n'est plus à jour : le code de l'app (ou l'option du calendrier) a changé — relancer motor-bauen.mjs");
  console.log(`${AUSGABE} à jour (${groesse} octets)`);
} else {
  fs.writeFileSync(ziel, code);
  console.log(`ok ${AUSGABE}`);
  console.log(`taille : ${groesse} octets (${(groesse / 1024).toFixed(1)} Ko ; limite ${GRENZE / 1024} Ko) · non minifié · calendrier : ${MIT_KALENDER ? "oui" : "non"}`);
  console.log(`insérable dans un bloc <script> de la page : oui (ni « </script », ni « <!-- ») · séquences « $ » lues par String.replace : ${dollar}`
    + (dollar ? " — ATTENTION : insérer par une FONCTION, .replace(marque, () => texte)" : " (même un .replace(marque, texte) simple ne l'abîme pas ; la forme sûre reste .replace(marque, () => texte))"));
  console.log(`fichiers de l'app empaquetés : ${echte.length} · chargés sans rien y prendre : ${[...geladen].filter((g) => !quellen.includes(g)).length} · remplaçants : ${ersatzListe.length} · coupes : ${SCHNITT.length} (aucune atteignable)`);
  if (toteTabellen.length) console.log(`tables mortes gardées par l'empaqueteur (prouvées inatteignables) : ${[...new Set(toteTabellen)].join(" ; ")}`);
  console.log(`lus par l'empaqueteur, rien n'en est pris : ${[...geladen].filter((g) => !quellen.includes(g)).sort().join(", ")}`);
  for (const m of echte) console.log(String(m.n).padStart(8), m.pfad);
  for (const m of module.filter((x) => x.id.startsWith(P + "ersatz:"))) console.log(String(m.n).padStart(8), m.pfad.replace("zs:ersatz:", "REMPLAÇANT de "));
  const gelesen = Object.keys(BUILD_SCHALTER).filter((k) => new RegExp("\\b" + k + "\\b").test(lies(quellen)));
  console.log(`interrupteurs de build lus par le code empaqueté : ${gelesen.length ? gelesen.map((k) => `${k} = ${BUILD_SCHALTER[k]} (build-schalter.json)`).join(", ") : "aucun"}`);
  if (warnungen.length) console.log("avertissements tolérés :", [...new Set(warnungen)].join(" | "));
}
