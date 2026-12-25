// ============================================================
//  START-APP-TEILE 24.12.2026 — APP.JSX EN QUATRE MORCEAUX, AU BUILD (même interrupteur que ma-leicht : VITE_PERF_MA_LEICHT_1223=an).
//  Fiche : docs/schalter/start-differenz-1224.md, « App.jsx ».
//
//  legacy/App.jsx (1,8 Mo de source) porte tous les écrans du bureau : le premier écran attendait l'éditeur de plan, la paie, les finances… et le
//  téléphone d'un Mitarbeiter, tout le bureau. La source ne change pas ; au build, ses déclarations sont rangées :
//   · le NOYAU : l'app elle-même et ce que plusieurs morceaux se partagent ;
//   · « dispo » : la coque du bureau (`Dispo`) et ce qui n'est qu'à elle. Le bureau la demande en même temps que l'app et attend les deux ;
//   · « ma » : l'app du Mitarbeiter (`MA`) et ce qui n'est qu'à elle. Le bureau ne la charge plus, sauf « ansehen als » ;
//   · « spaet » : les grands écrans (SPAET) et ce qui n'est qu'à eux. Ils partent dès que l'app est là, ou tout de suite si l'adresse ouverte est la leur.
//  À la place d'un écran sorti, le noyau a une porte (`teil`, src/legacy/bueroTor.jsx) : le vrai composant s'il est arrivé, sinon l'attente de la maison (`faul`).
//
//  Ce que l'app exporte va chez celui qui le lit (LESER : l'écran des Stammdaten, le plan du Mitarbeiter…) ; un lecteur inconnu le trouve au noyau.
//
//  LES GARDES, le build s'arrête et le dit : un écran sorti n'est employé qu'en balise (`<Nom …>`) ; une variable n'est écrite que dans son morceau.
//  Un module importé pour son nom, mais qui agit aussi à son chargement (il s'inscrit quelque part), reste chargé avec le noyau.
// ============================================================
import { parseAst } from "vite";

export const DISPO = ["Dispo"], MA = ["MA"];
export const SPAET = ["PlanEdit", "LohnMonatView", "FinanzenView", "MaterialView", "Antraege", "KontoView", "LNView", "WhatsAppExport", "LohnSaetzeView", "KraftstoffView",
  "KraftstoffFuelView", "ZuschlagConfig", "LohnView", "Bilanz", "MonatView", "QuartalView", "LnDossierMontage", "MatVerfolgungStandalone"];
/** Atteints seulement par un morceau sorti, mais ils AGISSENT à leur chargement (une lecture ou une écriture s'inscrit, un geste s'écoute) : le noyau les charge
 *  pour eux-mêmes, chez tout le monde, comme avant. Banc qui les cherche : src/__tests__/start-app-teile-1224/. */
export const WIRKEN = ["../hooks/einmalTor1224.js", "../modules/smart/zeilenTuer.js", "../lib/fixProfileSicht1216.js", "../modules/standardwerte/repository.js", "../lib/boxMehr.js",
  "../modules/stammdaten/baustellenAdressen.js", "../modules/smart/StartLage.jsx",
  "../lib/reiterOben.js", "../components/sichtbarDruck.js", "../modules/arbeitsunfall/repository.js",
  "../lib/homonymRestMaId.js", "../modules/antraege/checkinStatus.js", "../modules/chat/eingangWarten.js", "../modules/einsatzsteuerung/repository.js"];
/** Les écrans sortis d'App.jsx dans leur propre fichier, qui y lisent encore des noms → le morceau avec lequel ils arrivent. */
export const LESER = { "/src/modules/stammdaten/StammdatenSchirm.jsx": "spaet", "/src/modules/dateien/SpeicherView.jsx": "spaet", "/src/modules/mitteilungen/MsgsView.jsx": "spaet", "/src/modules/ma/MaPlan.jsx": "ma",
  "/src/modules/assistent/alltag1224.js": "spaet" };   // 25.12 : « Plan als PDF » de Wily prend printEinsatzplan par import(), au clic
export const APP_DISPO = "/src/legacy/appDispo.gebaut.jsx", APP_MA = "/src/legacy/appMa.gebaut.jsx", APP_SPAET = "/src/legacy/appSpaet.gebaut.jsx";

const namenVon = (p, f) => {
  if (!p) return;
  if (p.type === "Identifier") f(p.name);
  else if (p.type === "ObjectPattern") for (const x of p.properties) namenVon(x.value || x.argument, f);
  else if (p.type === "ArrayPattern") for (const x of p.elements) namenVon(x, f);
  else if (p.type === "AssignmentPattern") namenVon(p.left, f);
  else if (p.type === "RestElement") namenVon(p.argument, f);
  else if (p.type === "MemberExpression") { /* un champ, pas une variable */ }
};

/** Pur : les déclarations du fichier, ce que chacune emploie (valeur ou balise) et ce qu'elle écrit. */
export function appGraph(code) {
  const ast = parseAst(code, { lang: "jsx" }), einheiten = [], oben = new Map(), importe = new Map(), importZeilen = [], gibt = new Map();
  for (const n of ast.body) {
    if (n.type === "ImportDeclaration") { importZeilen.push(n); for (const s of n.specifiers) importe.set(s.local.name, { quelle: n.source.value, art: s.type, name: s.imported && (s.imported.name || s.imported.value) }); continue; }
    if (n.type === "ExportNamedDeclaration" && !n.declaration && !n.source) { for (const s of n.specifiers) gibt.set(s.exported.name, s.local.name); continue; }
    const aus = /^Export/.test(n.type), d = aus ? n.declaration || n : n, namen = [];
    if (d.type === "FunctionDeclaration" || d.type === "ClassDeclaration") { if (d.id) namen.push(d.id.name); } else if (d.type === "VariableDeclaration") for (const x of d.declarations) namenVon(x.id, (y) => namen.push(y));
    const u = { n, namen, aus, fest: aus || !namen.length, wert: new Set(), balise: new Set(), schreibt: new Set(), imp: new Set() };
    einheiten.push(u); for (const x of namen) { oben.set(x, u); if (aus && n.type !== "ExportDefaultDeclaration") gibt.set(x, x); }
  }
  for (const u of einheiten) {
    const nimm = (name, balise) => { if (oben.has(name)) { if (oben.get(name) !== u) (balise ? u.balise : u.wert).add(name); } else if (importe.has(name)) u.imp.add(name); };
    const geh = (n, eltern, feld) => {
      if (!n || typeof n !== "object") return;
      if (Array.isArray(n)) { for (const x of n) geh(x, eltern, feld); return; }
      if (n.type === "JSXIdentifier") {
        if (eltern.type === "JSXMemberExpression") { if (feld === "object") nimm(n.name, false); } else if ((eltern.type === "JSXOpeningElement" || eltern.type === "JSXClosingElement") && /^[A-Z_$]/.test(n.name)) nimm(n.name, true);
        return;
      }
      if (n.type === "Identifier") {
        if (!(eltern.type === "MemberExpression" && feld === "property" && !eltern.computed) && !(eltern.type === "Property" && feld === "key" && !eltern.computed && !eltern.shorthand)) nimm(n.name, false);
        return;
      }
      if (n.type === "AssignmentExpression" || n.type === "UpdateExpression") namenVon(n.left || n.argument, (x) => { if (oben.has(x)) u.schreibt.add(x); });
      for (const k of Object.keys(n)) if (k !== "type" && k !== "start" && k !== "end") geh(n[k], n, k);
    };
    geh(u.n, { type: "" }, "");
  }
  return { einheiten, oben, importe, importZeilen, gibt };
}

const erreichbar = (von, G, schnitt, halt = new Set()) => {
  const s = new Set(), offen = [...von];
  while (offen.length) { const u = offen.pop(); if (s.has(u) || halt.has(u)) continue; s.add(u); for (const x of u.wert) offen.push(G.oben.get(x)); for (const x of u.balise) if (!schnitt.has(x)) offen.push(G.oben.get(x)); }
  return s;
};

/**
 * Pur : le texte d'App.jsx → { kern, dispo, ma, spaet } (textes) et `wo` (nom exporté → son morceau). `wirken` : les modules que le noyau charge pour
 * leur seul effet ; `gelesen` : { morceau → les noms que ses lecteurs prennent dans App.jsx }.
 */
export function appSchneiden(code, { dispo = DISPO, ma = MA, spaet = SPAET, tor = "./bueroTor.jsx", app = "./App.jsx", wirken = [], gelesen = {} } = {}) {
  const G = appGraph(code), schnitt = new Set([...dispo, ...ma, ...spaet]), ohne = (l) => new Set([...schnitt].filter((x) => !l.includes(x)));
  for (const x of schnitt) {
    const u = G.oben.get(x); if (!u) throw new Error(`app-teile : ${x} n'existe plus dans App.jsx, la liste est à revoir`);
    if (u.aus) throw new Error(`app-teile : ${x} est déclaré « export », il ne peut pas sortir`);
    const wer = G.einheiten.find((v) => v.wert.has(x)); if (wer) throw new Error(`app-teile : ${x} employé autrement qu'en balise (dans ${wer.namen[0] || "un export"}, ligne ${code.slice(0, wer.n.start).split("\n").length})`);
  }
  const liest = (t) => (gelesen[t] || []).map((x) => { if (!G.gibt.has(x)) throw new Error(`app-teile : App.jsx n'exporte plus ${x}`); return G.oben.get(G.gibt.get(x)); }).filter((u) => u && !u.namen.some((n) => schnitt.has(n)));
  const oben = (l) => l.map((x) => G.oben.get(x)), wurzel = (u) => !u.namen.length || u.n.type === "ExportDefaultDeclaration";
  const K = erreichbar([...G.einheiten.filter(wurzel), ...liest("kern")], G, schnitt);
  // ce que l'app du Mitarbeiter partage avec le bureau reste au noyau : aucun des deux ne tire l'autre
  const M0 = erreichbar([...oben(ma), ...liest("ma")], G, ohne(ma), K), B0 = new Set([...erreichbar([...oben(dispo), ...liest("dispo")], G, ohne(dispo), K), ...erreichbar([...oben(spaet), ...liest("spaet")], G, ohne(spaet), K)]);
  for (const u of M0) if (B0.has(u)) K.add(u);
  const M = new Set([...M0].filter((u) => !K.has(u))), D = erreichbar([...oben(dispo), ...liest("dispo")], G, ohne(dispo), K), S = erreichbar([...oben(spaet), ...liest("spaet")], G, ohne(spaet), new Set([...K, ...D]));
  for (const x of schnitt) if (K.has(G.oben.get(x))) throw new Error(`app-teile : ${x} tient encore au noyau`);
  const TEIL = { kern: K, dispo: D, ma: M, spaet: S }, teilVon = (u) => Object.keys(TEIL).find((t) => TEIL[t].has(u)) || "niemand";
  for (const u of G.einheiten) for (const x of u.schreibt) if (teilVon(G.oben.get(x)) !== teilVon(u)) throw new Error(`app-teile : ${u.namen[0]} (${teilVon(u)}) écrit ${x} (${teilVon(G.oben.get(x))})`);

  // les noms qu'un lecteur prend : chacun au morceau de sa déclaration ; un écran sorti ou un import réexporté, au noyau
  const wo = new Map(), alleGelesen = new Set(Object.values(gelesen).flat());
  for (const x of alleGelesen) { const u = G.oben.get(G.gibt.get(x)); wo.set(x, u && !schnitt.has(G.gibt.get(x)) ? teilVon(u) : "kern"); }
  const imp = (menge, extra = [], mehr = []) => {   // les imports dont ces déclarations se servent, groupés par module et dans l'ordre du fichier
    const braucht = new Set([...[...menge].flatMap((u) => [...u.imp]), ...mehr]), nach = new Map();
    for (const n of G.importZeilen) {
      const q = n.source.value, e = nach.get(q) || { st: null, def: [], name: [] }; let etwas = false;
      if (!n.specifiers.length && extra.includes("effekte")) etwas = true;
      for (const s of n.specifiers) if (braucht.has(s.local.name)) { etwas = true; const l = s.local.name; if (s.type === "ImportNamespaceSpecifier") e.st = l; else if (s.type === "ImportDefaultSpecifier") e.def.push(l); else { const i = s.imported.name || s.imported.value; e.name.push(i === l ? l : `${i} as ${l}`); } }
      if (etwas) nach.set(q, e);
    }
    return [...nach].map(([q, e]) => { const w = JSON.stringify(q), t = []; const alle = [...e.def.map((d) => `default as ${d}`), ...e.name]; if (alle.length) t.push(`import { ${alle.join(", ")} } from ${w};`); if (e.st) t.push(`import * as ${e.st} from ${w};`); if (!t.length) t.push(`import ${w};`); return t.join(" "); }).join("\n");
  };
  const fremd = (menge, woher) => { const s = new Set(); for (const u of menge) for (const x of [...u.wert, ...u.balise]) if (teilVon(G.oben.get(x)) === woher) s.add(x); return [...s].sort(); };
  const text = (menge) => G.einheiten.filter((u) => menge.has(u)).map((u) => code.slice(u.n.start, u.n.end)).join("\n");
  const porte = (x) => `const ${x} = /* @__PURE__ */ __appTeil(${JSON.stringify("app#" + x)}, true, ${JSON.stringify(teilVon(G.oben.get(x)))});`;
  const reexport = [...wo].filter(([, t]) => t === "kern").map(([x]) => G.gibt.get(x));   // les locaux que le noyau redonne sous leur nom
  const kopf = (menge, mehr = []) => { const p = [...schnitt].filter((x) => !menge.has(G.oben.get(x)) && (mehr.includes(x) || [...menge].some((u) => u.balise.has(x)))); return p.length ? `import { teil as __appTeil } from ${JSON.stringify(tor)};\n${p.map(porte).join("\n")}\n` : ""; };
  const hol = (menge, woher, quelle) => { const l = fremd(menge, woher).filter((x) => !schnitt.has(x)); return l.length ? `import { ${l.map((x) => `__a_${x} as ${x}`).join(", ")} } from ${JSON.stringify(quelle)};\n` : ""; };
  const gib = (l) => (l.length ? `\nexport { ${l.map((x) => `${x} as __a_${x}`).join(", ")} };\n` : "\n");
  // `export { X }` d'origine : seulement les noms lus, dans le morceau où ils vivent (une déclaration `export …` se donne déjà elle-même)
  const lose = (t) => { const l = [...wo].filter(([x, w]) => w === t && !(G.oben.get(G.gibt.get(x)) || {}).aus).map(([x]) => (G.gibt.get(x) === x ? x : `${G.gibt.get(x)} as ${x}`)); return l.length ? `export { ${l.join(", ")} };\n` : ""; };
  const vonK = [...new Set([...fremd(D, "kern"), ...fremd(M, "kern"), ...fremd(S, "kern")])].filter((x) => !schnitt.has(x)).sort(), vonD = fremd(S, "dispo").filter((x) => !schnitt.has(x));
  const karte = (l) => `export const TEILE = { ${l.map((x) => `${JSON.stringify("app#" + x)}: ${x}`).join(", ")} };\n`;
  return {
    kern: imp(K, ["effekte"], reexport) + "\n" + wirken.map((q) => `import ${JSON.stringify(q)};\n`).join("") + kopf(K, reexport) + text(K) + gib(vonK) + lose("kern"),
    dispo: imp(D) + "\n" + hol(D, "kern", app) + kopf(D) + text(D) + gib(vonD) + lose("dispo") + karte(dispo),
    ma: imp(M) + "\n" + hol(M, "kern", app) + kopf(M) + text(M) + "\n" + lose("ma") + karte(ma),
    spaet: imp(S) + "\n" + hol(S, "kern", app) + hol(S, "dispo", "./appDispo.gebaut.jsx") + kopf(S) + text(S) + "\n" + lose("spaet") + karte(spaet),
    wo, zeichen: Object.fromEntries(Object.entries(TEIL).map(([t, m]) => [t, text(m).length])), namen: Object.fromEntries(Object.entries(TEIL).map(([t, m]) => [t, [...m].flatMap((u) => u.namen)])),
    niemand: G.einheiten.filter((u) => teilVon(u) === "niemand").flatMap((u) => u.namen),   // employés par personne : le build ne les gardait déjà pas
  };
}

/**
 * Pur : un import d'App.jsx qui passe par l'index d'un module (`…/index.js`, uniquement des `export … from`) va droit au fichier. L'index de `ln` tirait
 * au démarrage ses écrans et ses crochets, pour cinq noms d'un seul fichier. La source garde l'index : le relevé des liens (liens.mjs) le lit.
 */
export function indexAufloesen(code, lies) {
  let aus = code;
  for (const n of parseAst(code, { lang: "jsx" }).body.filter((x) => x.type === "ImportDeclaration" && /\/index\.js$/.test(x.source.value)).reverse()) {
    const q = n.source.value, t = lies(q); if (t == null || n.specifiers.some((s) => s.type === "ImportNamespaceSpecifier")) continue;
    const k = parseAst(t, { lang: "jsx" }).body; if (!k.every((x) => x.type === "ExportNamedDeclaration" && x.source)) continue;
    const wo = new Map(k.flatMap((x) => x.specifiers.map((s) => [s.exported.name, [q.replace(/index\.js$/, "") + x.source.value.replace(/^\.\//, ""), s.local.name]])));
    const l = n.specifiers.map((s) => [wo.get(s.type === "ImportDefaultSpecifier" ? "default" : s.imported.name), s.local.name]); if (l.some(([w]) => !w)) continue;
    aus = aus.slice(0, n.start) + l.map(([[d, name], lokal]) => `import { ${name === lokal ? name : `${name} as ${lokal}`} } from ${JSON.stringify(d)};`).join(" ") + aus.slice(n.end);
  }
  return aus;
}

/** Des fonctions asynchrones d'App.jsx qui ne servent qu'à remplir la démonstration, et qui tenaient chacune un module entier au noyau : elles se chargent à l'appel. */
export const RUF_SPAET = [["../modules/statistik/repository.js", "seedeDemoStatistik"], ["../modules/lohn/buero.js", "seedeDemoBuero"]];
/** Un nom pris à un écran entier alors qu'il vit dans un petit fichier : `MaHeuteTor.demoSaatKette` gardait tout « Heute » du Mitarbeiter au noyau. */
export const UMWEG = [["MaHeuteTor.demoSaatKette(", "../modules/ma-design/paletteSaat.js", "demoSaatKette"]];
/** Pur : les deux listes appliquées au texte d'App.jsx. `istAsync(module, nom)` : la garde de RUF_SPAET. Une entrée qui n'est plus là est laissée de côté. */
export function umwegeSparen(code, istAsync) {
  let aus = code, kopf = "";
  for (const [q, name] of RUF_SPAET) {
    const n = parseAst(aus, { lang: "jsx" }).body.find((x) => x.type === "ImportDeclaration" && x.source.value === q && x.specifiers.some((s) => s.type === "ImportSpecifier" && s.imported.name === name && s.local.name === name));
    if (!n || !istAsync(q, name)) continue;
    const rest = n.specifiers.filter((s) => s.local.name !== name).map((s) => (s.type === "ImportDefaultSpecifier" ? `default as ${s.local.name}` : s.imported.name === s.local.name ? s.local.name : `${s.imported.name} as ${s.local.name}`));
    aus = aus.slice(0, n.start) + (rest.length ? `import { ${rest.join(", ")} } from ${JSON.stringify(q)}; ` : "") + `const ${name} = (...a) => import(${JSON.stringify(q)}).then((m) => m.${name}(...a));` + aus.slice(n.end);
  }
  for (const [alt, q, name] of UMWEG) if (aus.includes(alt)) { aus = aus.split(alt).join(`__${name}(`); kopf += `import { ${name} as __${name} } from ${JSON.stringify(q)}; `; }
  return kopf + aus;
}

/** Pur : les noms qu'un fichier prend dans App.jsx (import ordinaire seulement), et le même fichier qui les prend là où ils vivent. */
export function leserNamen(code) {
  return parseAst(code, { lang: "jsx" }).body.filter((n) => n.type === "ImportDeclaration" && /\/legacy\/App\.jsx$/.test(n.source.value)).flatMap((n) => n.specifiers.map((s) => { if (s.type !== "ImportSpecifier") throw new Error("app-teile : App.jsx importé en bloc"); return { n, name: s.imported.name, lokal: s.local.name, quelle: n.source.value }; }));
}
/** 25.12.2026 · Les noms pris AU CLIC : `const { X } = await import("…/legacy/App.jsx")`. Le découpage ne les voyait pas, le nom n'était plus exporté et le geste ne faisait
 *  rien (« Plan als PDF » de Wily). Toute autre forme arrête le build : personne ne saurait quel nom elle attend. */
export function leserSpaeter(code) {
  const aus = [], APPQ = /\/legacy\/App\.jsx$/;
  const geh = (n, eltern, gross) => {
    if (!n || typeof n !== "object") return; if (Array.isArray(n)) { for (const x of n) geh(x, eltern, gross); return; }
    if (n.type === "ImportExpression" && n.source && APPQ.test(String(n.source.value || ""))) {
      const id = eltern && eltern.type === "AwaitExpression" && gross && gross.type === "VariableDeclarator" && gross.id.type === "ObjectPattern" ? gross.id : null;
      if (!id || !id.properties.length || id.properties.some((p) => p.type !== "Property" || p.computed || p.key.type !== "Identifier")) throw new Error("app-teile : import() d'App.jsx sans les noms attendus ; écrire « const { Nom } = await import(…) »");
      aus.push({ n: n.source, namen: id.properties.map((p) => p.key.name), quelle: n.source.value }); }
    if (n.type === "CallExpression" && n.callee && n.callee.name === "__mitAppStil") { geh(n.arguments, eltern, gross); return; }   // S5 25.12 : css-datei-1223.mjs a déjà entouré l'import() (la feuille d'abord) ; le nom attendu est au même endroit
    for (const k of Object.keys(n)) if (k !== "type" && k !== "start" && k !== "end") geh(n[k], n, eltern);
  };
  geh(parseAst(code, { lang: "jsx" }).body, null, null); return aus;
}
export function leserUmschreiben(code, wo) {
  const l = leserNamen(code), datei = { dispo: APP_DISPO, ma: APP_MA, spaet: APP_SPAET }; let aus = code;
  for (const x of /import\(\s*"[^"]*\/legacy\/App\.jsx"/.test(code) ? leserSpaeter(code).reverse() : []) {   // derrière les imports du haut du fichier : d'abord ceux-ci, les places d'avant ne bougent pas
    const orte = [...new Set(x.namen.map((m) => wo.get(m) || "kern"))]; if (orte.length > 1) throw new Error(`app-teile : ${x.namen.join(", ")} vivent dans plusieurs morceaux, un import() pour chacun`);
    if (datei[orte[0]]) aus = aus.slice(0, x.n.start) + JSON.stringify(x.quelle.replace("App.jsx", datei[orte[0]].split("/").pop())) + aus.slice(x.n.end);
  }
  for (const n of [...new Set(l.map((x) => x.n))].reverse()) {
    const nach = new Map(); for (const x of l.filter((y) => y.n === n)) { const t = wo.get(x.name) || "kern", q = datei[t] ? x.quelle.replace("App.jsx", datei[t].split("/").pop()) : x.quelle; nach.set(q, [...(nach.get(q) || []), x.name === x.lokal ? x.name : `${x.name} as ${x.lokal}`]); }
    aus = aus.slice(0, n.start) + [...nach].map(([q, t]) => `import { ${t.join(", ")} } from ${JSON.stringify(q)};`).join(" ") + aus.slice(n.end);
  }
  return aus;
}
