// ============================================================
//  R3.5.5 · EXT-27 · P18 (Audit 26.10, 28.10.2026) — DIE CSS-KOMMENTARE GEHEN
//  NICHT MEHR MIT AUFS TELEFON.
//  Gemessen (src/styles.js @ 8b5fefa15, AST) : ≈ 579 KB Kommentare in den
//  CSS-Template-Strings (Audit : 578 147 o) — der Minifier lässt String-Inhalt
//  stehen ; `geteilt-*.js` lädt schon auf der Login-Maske. styles.js selbst bleibt (zeilenneutral, die
//  Kommentare sind Wortlaut-Belege) ; der BUILD entfernt sie.
//   ① vollständige /* … */ in Template-Strings fallen weg, sonst nichts :
//     JS-Strings wie "image/*" und Regex bleiben unberührt ;
//   ② ein Kommentar über ein ${…} hinweg : der Teil bleibt unverändert ;
//   ③ an src/styles.js selbst : der ausgewertete `css`-String ist danach
//     GLEICH dem Original ohne seine Kommentare (CSS-bewusst gezählt, Strings
//     in Anführungszeichen geschützt) — und um > 500 KB kürzer ;
//   ④ vite.config.js hängt das Plugin für den Build an styles.js.
//   ⑤ (Zusatz, Koordinator #20 6479380000, 28.10.2026) der Leerraum : der
//     erzeugte CSS-Text nach Kommentaren UND Leerraum ist (a) Zeichen für
//     Zeichen der ohne Kommentare, wenn man allen Leerraum außerhalb von
//     Anführungszeichen streicht (nur Leerraum weg), (b) für lightningcss
//     dieselben Regeln in derselben Reihenfolge (minifiziert gleich) ;
//     geschützt : Strings, url(…), Leerraum neben , : + > ~ ( ) (nach Komma : lightningcss
//     hält in color-mix(… var() …) den Leerraum als Token — darum bleibt er).
//
// 06.11.2026 · r355-2 (décision du coordinateur, 00:08 UTC) — LE BANC LIT LE VRAI FILTRE, ET LES OCTETS DU BUILD.
//   Mesuré sur la prod (ca85b48a4, stil-DMY4Xo0K.js) : le filtre du plugin ne prenait que src/styles.js et
//   les fichiers posés directement dans src/styles ; les 19 fichiers de src/styles/refonte/ n'étaient jamais
//   nettoyés et le paquet servi portait leurs 188 commentaires CSS. ③ restait vert : sa copie nettoyait tout
//   l'arbre par ses propres règles, pas par celles du plugin.
//   Le filtre a UNE forme, `cssKommentareFilter` (scripts/lib/css-kommentare.mjs), que le plugin emploie.
//   Le banc lit CE filtre, et le VRAI plugin : l'instance que vite.config.js branche.
//   ③ (c) la copie ne nettoie plus que ce que le vrai plugin prend ; le reste, et l'égalité de chaque export
//     avec l'original sans ses commentaires, comme avant ;
//   ④ le plugin, au build seulement, ne décide QUE par cssKommentareFilter : sur chaque module de src et sur
//     des ids de bord, il prend une sonde commentée si et seulement si le filtre la prend ;
//   ⑥ (a) le filtre prend chaque fichier .js de src/styles, à toute profondeur, et rien d'autre (ni hors de
//     src/styles, ni hors de la racine du dépôt) ; l'étape des blancs garde son périmètre d'origine ;
//   ⑦ (b) passé par la transformation RÉELLE du plugin, chaque fichier ne garde aucun commentaire CSS, et n'y
//     perd rien d'autre : refonte/ ne perd que ses commentaires — la CSS servie, commentaires retirés, reste
//     donc identique octet pour octet (point 4) ;
//   ⑧ (3) les OCTETS du build : `vite build` (vite.config.js, en mémoire, rien d'écrit) ; aucun morceau du
//     paquet ne sert un commentaire CSS d'un fichier de src/styles. Rouge sur ca85b48a4 (refonte/), vert après.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import os from "node:os";
import { pathToFileURL } from "node:url";
import { build, parseAst } from "vite";
import * as CK from "../../scripts/lib/css-kommentare.mjs";
import config from "../../vite.config.js";
import { transform } from "lightningcss";
import { Buffer } from "node:buffer";

const { cssKommentareEntfernen, cssLeerraumKuerzen, cssLeerraumTeil } = CK;

// r355-2 : la racine ; src/styles.js et chaque fichier .js de src/styles, à toute profondeur (chemins absolus, comme les ids de Vite).
const RACINE = process.cwd();
const STILE = path.join(RACINE, "src/styles");
const STYLES_JS = path.join(RACINE, "src/styles.js");
const alleStile = () => [STYLES_JS, ...fs.readdirSync(STILE, { recursive: true }).map((r) => path.join(STILE, r))
  .filter((p) => p.endsWith(".js") && fs.statSync(p).isFile()).sort()];
const rel = (p) => path.relative(RACINE, p).split(path.sep).join("/");
// Le périmètre des blancs que la décision garde (P18-Zusatz) : src/styles.js et les fichiers posés directement dans src/styles.
const blancsGardes = (p) => p === STYLES_JS || path.dirname(p) === STILE;
// Le VRAI plugin : l'instance que vite.config.js branche, celle que Vite appelle au build.
const PLUGIN = (config.plugins || []).flat(Infinity).find((p) => p && p.name === "josan-css-kommentare");
// Ce que le vrai plugin prend, lu sur son comportement : une sonde qui porte un commentaire CSS en ressort sans lui.
const SONDE = "export const SONDE = `.sonde{color:red}/* sonde r355 */.sonde-b{top:0}`;\n";
const nimmt = (id) => { const r = PLUGIN && PLUGIN.transform(SONDE, id); return !!r && !r.code.includes("/* sonde r355 */"); };
// Des ids de bord : ce que Vite peut passer (requête, barres de Windows), un sous-sous-dossier ; des voisins de nom ;
// et des chemins hors de la racine du dépôt (un dépôt cloné sous un dossier …/src/styles/, un autre dépôt).
const ID_PRIS = [STILE + "/refonte/side.js?import", (STILE + "/refonte/side.js").split("/").join("\\"), STILE + "/a/b/c.js", STYLES_JS + "?v=1"];
const ID_LAISSES = [RACINE + "/src/styles.jsx", STILE + "/a.jsx", STILE + "/a.css", RACINE + "/src/stylesheet.js", RACINE + "/src/styles2/a.js",
  RACINE + "/src/lib/styles.js", RACINE + "/src/styles.json", RACINE + "/node_modules/x/src/styles/a.js", "/x/src/styles/klon/src/App.js",
  "/x/src/styles/klon/node_modules/react/index.js", "/x/src/styles/a.js", path.dirname(RACINE) + "/autre/src/styles/a.js"];

/** CSS-bewusst : Kommentare außerhalb von "…"/'…' entfernen. */
function cssOhneKommentare(s) {
  let aus = ""; let i = 0; let q = null;
  while (i < s.length) {
    const c = s[i];
    if (q) { aus += c; if (c === "\\") { aus += s[i + 1] || ""; i += 2; continue; } if (c === q || c === "\n") q = null; i++; continue; }
    if (c === '"' || c === "'") { q = c; aus += c; i++; continue; }
    if (c === "/" && s[i + 1] === "*") { const e = s.indexOf("*/", i + 2); i = e < 0 ? s.length : e + 2; continue; }
    aus += c; i++;
  }
  return aus;
}

/** r355-2 : les commentaires CSS d'un code, lus sur l'arbre comme le plugin les lit.
 *  Sans `paquet` : chaque « /* » des gabarits, commentaire complet ou ouvert jusqu'au bout du morceau (⑦).
 *  Avec `paquet` (les octets du build, ⑧) : les commentaires COMPLETS des gabarits et des chaînes — le code minifié
 *  porte aussi des « /* » qui n'ouvrent rien (accept="image/*", motifs de fichiers). */
function kommentareImCode(code, paquet = false) {
  const aus = [];
  const geh = (k) => {
    if (!k || typeof k !== "object") return;
    if (Array.isArray(k)) { k.forEach(geh); return; }
    const s = k.type === "TemplateElement" ? code.slice(k.start, k.end) : (paquet && k.type === "Literal" && typeof k.value === "string" ? k.value : null);
    if (s && s.includes("/*")) aus.push(...(s.match(paquet ? /\/\*[\s\S]*?\*\//g : /\/\*(?:[\s\S]*?\*\/|[\s\S]*$)/g) || []));
    for (const [n, v] of Object.entries(k)) if (n !== "parent" && v && typeof v === "object") geh(v);
  };
  geh(parseAst(code));
  return aus;
}

/** r355-2 : le build, tel que `npx vite build` le fait (vite.config.js, NODE_ENV=production), mais en mémoire : rien n'est écrit. */
async function bauen() {
  const vorher = process.env.NODE_ENV;
  process.env.NODE_ENV = "production";
  // vite.config.js refuse un build sans les adresses de la Testumgebung : adresses inventées, rien n'est appelé (build en mémoire, write: false)
  const NOETIG = { VITE_SUPABASE_URL_STAGING: "https://bank.staging.localhost", VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank" }, gesetzt = Object.keys(NOETIG).filter((k) => !process.env[k]);
  for (const k of gesetzt) process.env[k] = NOETIG[k];
  try {
    const r = await build({ configFile: path.join(RACINE, "vite.config.js"), root: RACINE, logLevel: "silent", build: { write: false } });
    return [].concat(r).flatMap((o) => o.output);
  } finally {
    for (const k of gesetzt) delete process.env[k];
    if (vorher === undefined) delete process.env.NODE_ENV; else process.env.NODE_ENV = vorher;
  }
}


// 28.10.2026 (EXT-27) : die ausgewertete Kopie liegt NICHT mehr in src/ (parallel laufende Bänke, die src/ durchsuchen —
// gate-sweep —, fanden sie und lasen sie nach dem Löschen : ENOENT). Sie liegt im System-Temp ; ihre relativen
// Importe zeigen absolut auf die Originale.
function tmpKopie(pfad, code, marke) {
  const dir = path.dirname(pfad);
  // 14.11.2026 · r355 ③ — LA COPIE SUIT *TOUS* LES IMPORTS RELATIFS, PAS SEULEMENT « ./ ».
  //  Mesuré sur m4/t41-a11y-p87-schalter-1114 @31335f791b : src/styles/responsiveGesamtSchalter.js:23
  //  importe « ../data/backendFlag.js » — la premiere feuille de src/styles qui regarde HORS du dossier
  //  (les 50 autres « ../ » de src/styles sont dans des __tests__, que ③ ne charge pas). Le motif ne prenait
  //  que « ./ » : la copie gardait le « ../ » tel quel et, depuis le temp du systeme, il ne mene nulle part
  //  → « Cannot find module '../data/backendFlag.js' », et ③ tombait avant de mesurer quoi que ce soit.
  //  Les deux formes sont donc rendues absolues sur le dossier du FICHIER (path.resolve absorbe les « .. »).
  //  `copier`, plus bas, fait l'inverse par necessite : il ne rend absolus que les « ../ », ses freres « ./ »
  //  etant copies a cote. Les deux moities ensemble couvrent les deux formes.
  const abs = code.replace(/(from\s+|import\()(["'])(\.{1,2}\/[^"']+)\2/g, (_, a, q, rel) => a + q + pathToFileURL(path.resolve(dir, rel)).href + q);
  const tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "r355-css-")), path.basename(pfad).replace(/\.js$/, marke + ".js"));
  fs.writeFileSync(tmp, abs);
  return tmp;
}

describe("R3.5.5 · P18 : CSS-Kommentare beim Build entfernt", () => {
  it("① nur in Template-Strings ; JS-Strings und Regex bleiben", () => {
    const ein = 'const a = "image/*"; const r = /a\\/*b/; export const css = `.x{color:red}/* weg */.y{top:0}`; const t = `kein ${a} /* weg2 */ ende`;';
    const { code, entfernt } = cssKommentareEntfernen(ein);
    expect(code).toContain('"image/*"');
    expect(code).toContain("/a\\/*b/");
    expect(code).toContain("`.x{color:red}.y{top:0}`");
    expect(code).toContain("`kein ${a}  ende`");
    expect(entfernt).toBe("/* weg */".length + "/* weg2 */".length);
  });

  it("② über ${…} hinweg : unverändert", () => {
    const ein = "export const css = `.a{} /* offen ${x} zu */ .b{}`;";
    expect(cssKommentareEntfernen(ein).code).toBe(ein);
  });

  it("③ src/styles.js und src/styles/**/*.js : derselbe CSS ohne Kommentare, > 500 KB kürzer", async () => {
    const lade = async (rel) => {
      const pfad = path.join(process.cwd(), rel);
      const { code, entfernt } = cssKommentareEntfernen(fs.readFileSync(pfad, "utf8"));
      const tmp = tmpKopie(pfad, code, ".r355");
      try { return { entfernt, original: await import(pfad), ohne: await import(pathToFileURL(tmp).href + "?t=" + Date.now()) }; } finally { fs.rmSync(path.dirname(tmp), { recursive: true, force: true }); }
    };
    const st = await lade("src/styles.js");
    expect(st.entfernt).toBeGreaterThan(500_000);
    expect(st.ohne.css.length).toBeLessThan(st.original.css.length - 500_000);
    // gleich bis auf Kommentare (CSS-Semantik) ; übrig nur, was src/styles/*.js per ${…} beisteuert (unten einzeln)
    expect(cssOhneKommentare(st.ohne.css)).toBe(cssOhneKommentare(st.original.css));
    for (const k of Object.keys(st.original)) if (k !== "css") expect(JSON.stringify(st.ohne[k]), k).toBe(JSON.stringify(st.original[k]));
    // r363.6 · FEHLER 119 (31.10.2026) : eine Datei aus src/styles/ darf eine andere aus src/styles/ einbinden
    // (qualitaet.js ← ma-start.js, wochenplan.js ; Urteil K1-PRÜFER-R23 #43 6543071447 Punkt 3, GRÜN). Der Build
    // entfernt die Kommentare JEDER dieser Dateien (Filter des Plugins, ④) — also auch die der eingebundenen.
    // `lade` bindet die Geschwister im ORIGINAL ein : damit misst es nur die EIGENEN Kommentare einer Datei (rest).
    // `wieImBuild` bindet sie ohne Kommentare ein, wie der Build : DER Text muss gleich dem Original ohne alle
    // Kommentare sein. Kein Geschwister zählt doppelt in rest.
    const wieImBuild = async (f) => {
      const dir = STILE;
      const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "r355-css-"));
      try {
        // 05.11.2026 · refonte (K3) : src/styles/refonte/ est un SOUS-DOSSIER branché par
        // qualitaet.js (« ./refonte/index.js ») ; la copie descend donc dans les sous-dossiers,
        // au même chemin relatif. Banc rouge depuis 8a8b22ce2 (point d'accroche de la refonte),
        // noté dans la passation à K3.
        // 06.11.2026 · r355-2 : K3 écrivait ici « le build en retire aussi les commentaires » ; c'était
        // faux sur la prod (ca85b48a4) : le filtre du plugin ne prenait pas refonte/. La copie ne nettoie
        // donc plus tout l'arbre par ses propres règles : seulement ce que prend le VRAI plugin (nimmt).
        const copier = (von, nach) => {
          for (const e of fs.readdirSync(von, { withFileTypes: true })) {
            if (e.isDirectory()) { fs.mkdirSync(path.join(nach, e.name)); copier(path.join(von, e.name), path.join(nach, e.name)); continue; }
            if (!/^[^.]+\.js$/.test(e.name)) continue;
            const quelle = path.join(von, e.name); const roh = fs.readFileSync(quelle, "utf8");
            const code = nimmt(quelle) ? cssKommentareEntfernen(roh).code : roh;
            fs.writeFileSync(path.join(nach, e.name), code.replace(/(from\s+|import\()(["'])(\.\.\/[^"']+)\2/g, (_, a, q, rel) => a + q + pathToFileURL(path.join(von, rel)).href + q));
          }
        };
        copier(dir, tmp);
        return await import(pathToFileURL(path.join(tmp, f)).href + "?t=" + Date.now());
      } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
    };
    let rest = 0; const abweichend = [];
    // 05.11.2026 · refonte (K3) : les fichiers du sous-dossier src/styles/refonte/ comptent aussi
    // leurs propres commentaires. 06.11.2026 · r355-2 : à toute profondeur, comme ⑥ ; chaque écart nommé.
    const dateien = alleStile().slice(1).map((p) => path.relative(STILE, p).split(path.sep).join("/"))
      .filter((r) => /^[^.]+\.js$/.test(path.basename(r)));
    for (const f of dateien) {
      const t = await lade("src/styles/" + f);
      const b = await wieImBuild(f);
      for (const [k, v] of Object.entries(t.original)) {
        if (typeof v === "string") { if (b[k] !== cssOhneKommentare(v)) abweichend.push(f + "#" + k); rest += v.length - t.ohne[k].length; }
        else if (JSON.stringify(b[k]) !== JSON.stringify(v)) abweichend.push(f + "#" + k + " (pas une chaîne)");
      }
    }
    expect(abweichend, "exports dont le CSS, tel que le build le sert, n'est pas l'original sans ses commentaires").toEqual([]);
    expect(st.ohne.css.length - cssOhneKommentare(st.ohne.css).length).toBeLessThanOrEqual(rest);
  }, 60000);

  it("④ vite.config.js : le VRAI plugin, au build seulement ; il ne décide QUE par cssKommentareFilter", () => {
    // 06.11.2026 · r355-2 : plus d'épingle sur le texte (celle du motif épinglait le défaut) : le plugin est lu
    // tel que vite.config.js le branche, et sur son comportement.
    expect(PLUGIN, "vite.config.js ne branche pas le plugin josan-css-kommentare").toBeTruthy();
    expect(PLUGIN.apply).toBe("build");
    expect(typeof CK.cssKommentareFilter, "le filtre du plugin n'est pas exporté sous sa forme unique (cssKommentareFilter)").toBe("function");
    // sur chaque module de src (feuilles de styles comprises) et sur les ids de bord : le plugin prend une sonde
    // commentée SI ET SEULEMENT SI le filtre la prend — une seconde garde, un motif à lui, un contournement : rouge.
    const src = path.join(RACINE, "src");
    const ids = [...fs.readdirSync(src, { recursive: true }).map((r) => path.join(src, r)).filter((p) => /\.(m?js|jsx)$/.test(p)), ...ID_PRIS, ...ID_LAISSES];
    expect(ids.length).toBeGreaterThan(1000);
    const uneinig = ids.filter((id) => nimmt(id) !== CK.cssKommentareFilter(id)).map((id) => `${id.startsWith(RACINE) ? rel(id) : id} : plugin ${nimmt(id) ? "prend" : "laisse"}, filtre ${CK.cssKommentareFilter(id) ? "prend" : "laisse"}`);
    expect(uneinig, "ids où le plugin ne suit pas cssKommentareFilter").toEqual([]);
  });

  it("⑤ Leerraum : nur Leerraum weg, dieselben Regeln (lightningcss), Strings / url / Kombinatoren geschützt", async () => {
    expect(cssLeerraumTeil(".a {\n  color : red ;\n}\n\n.b ,\n .c{top:0}")).toBe(".a{color : red;}.b , .c{top:0}");
    expect(cssLeerraumTeil('a :hover{content:"  x  ";width:calc(1px + 2px)} .d > .e{background:url(a b.png)}')).toBe('a :hover{content:"  x  ";width:calc(1px + 2px)}.d > .e{background:url(a b.png)}');
    expect(cssLeerraumTeil(" .a { } ")).toBe(" .a{} ");
    expect(cssLeerraumTeil('.a{content:"offen}')).toBe('.a{content:"offen}');
    const ohneLeer = (s) => { let aus = ""; let q = null; for (let i = 0; i < s.length; i++) { const c = s[i]; if (q) { aus += c; if (c === "\\") { aus += s[++i] || ""; } else if (c === q) q = null; continue; } if (c === '"' || c === "'") { q = c; aus += c; continue; } if (!/\s/.test(c)) aus += c; } return aus; };
    const pfad = path.join(process.cwd(), "src/styles.js");
    const k = cssKommentareEntfernen(fs.readFileSync(pfad, "utf8"));
    const l = cssLeerraumKuerzen(k.code);
    expect(l.entfernt).toBeGreaterThan(15_000);   // gemessen 20 390 : styles.js ist schon dicht (34 KB Leerraum in allen Template-Teilen)
    const tmp = tmpKopie(pfad, l.code, ".r355l");
    let neu; try { neu = await import(pathToFileURL(tmp).href + "?t=" + Date.now()); } finally { fs.rmSync(path.dirname(tmp), { recursive: true, force: true }); }
    const original = await import(pfad);
    for (const key of Object.keys(original)) if (key !== "css") expect(JSON.stringify(neu[key]), key).toBe(JSON.stringify(original[key]));
    // src/styles/*.js gehen per ${…} ungekürzt (dort nur Kommentare) ein : verglichen wird styles.js mit seinen Einschüben, beide ohne Kommentare
    const ref = cssOhneKommentare(original.css); const gekuerzt = cssOhneKommentare(neu.css);
    expect(gekuerzt.length).toBeLessThan(ref.length - 15_000);
    expect(ohneLeer(gekuerzt)).toBe(ohneLeer(ref));
    const min = (c) => transform({ filename: "s.css", code: Buffer.from(c), minify: true, errorRecovery: true }).code.toString();
    const ma = min(gekuerzt), mb = min(ref);
    if (ma !== mb) { let i = 0; while (ma[i] === mb[i]) i++; console.log("DIFF", JSON.stringify(mb.slice(i - 120, i + 80)), "\n NEU", JSON.stringify(ma.slice(i - 120, i + 80))); }
    expect(ma === mb).toBe(true);
    console.log(`P18 Leerraum : ${l.entfernt} Zeichen weniger in styles.js (nach ${k.entfernt} Kommentarzeichen)`);
  }, 120000);

  it("⑥ (a) le VRAI filtre du plugin prend chaque fichier .js de src/styles, à toute profondeur — et rien d'autre", () => {
    const stile = alleStile();
    expect(stile.length).toBeGreaterThan(40);
    expect(stile.some((p) => p.includes(path.sep + "refonte" + path.sep))).toBe(true);
    // lu deux fois : sur le comportement du vrai plugin (une sonde commentée) et sur le filtre exporté qu'il emploie
    const filterDa = typeof CK.cssKommentareFilter === "function";
    expect({
      plugin: stile.filter((p) => !nimmt(p)).map(rel),
      filtre: filterDa ? stile.filter((p) => !CK.cssKommentareFilter(p)).map(rel) : ["cssKommentareFilter n'est pas exporté"],
    }, "fichiers de styles que le build sert avec leurs commentaires").toEqual({ plugin: [], filtre: [] });
    for (const id of ID_PRIS) expect(CK.cssKommentareFilter(id), id).toBe(true);
    // et rien d'autre : aucun module de src hors de src/styles, aucun voisin de nom, rien hors de la racine du dépôt
    const src = path.join(RACINE, "src");
    const ausserhalb = fs.readdirSync(src, { recursive: true }).map((r) => path.join(src, r))
      .filter((p) => /\.(m?js|jsx)$/.test(p) && p !== STYLES_JS && !p.startsWith(STILE + path.sep));
    expect(ausserhalb.length).toBeGreaterThan(1000);
    expect(ausserhalb.filter((p) => CK.cssKommentareFilter(p)).map(rel)).toEqual([]);
    for (const id of ID_LAISSES) expect(CK.cssKommentareFilter(id), id).toBe(false);
    // l'étape des blancs garde son périmètre (P18-Zusatz) : src/styles.js et les fichiers posés directement dans
    // src/styles ; un sous-dossier ne perd que ses commentaires (point 4 : la CSS servie ne change pas d'un blanc)
    expect(typeof CK.cssLeerraumFilter, "le périmètre des blancs n'est pas exporté (cssLeerraumFilter)").toBe("function");
    expect(stile.filter((p) => CK.cssLeerraumFilter(p) !== blancsGardes(p)).map(rel)).toEqual([]);
    const tief = stile.filter((p) => !blancsGardes(p));
    expect(tief.length).toBeGreaterThan(0);
    console.log(`r355-2 ⑥ : ${stile.length} fichiers de styles, tous pris (dont ${tief.length} en sous-dossier : commentaires seulement) ; ${ausserhalb.length} modules hors de src/styles, aucun pris`);
  });

  it("⑦ (b) passé par la transformation RÉELLE du plugin, chaque fichier ne garde aucun commentaire CSS — et n'y perd rien d'autre", () => {
    // les « /* » des gabarits (TemplateElement), lus sur l'arbre comme le fait le plugin : complets ou ouverts
    const zaehle = (code) => kommentareImCode(code).length;
    const restent = []; const autrement = []; let vorher = 0;
    for (const p of alleStile()) {
      const roh = fs.readFileSync(p, "utf8");
      const r = PLUGIN ? PLUGIN.transform(roh, p) : null;
      const aus = r ? r.code : roh;
      vorher += zaehle(roh);
      const n = zaehle(aus);
      if (n) restent.push(`${rel(p)} : ${n} commentaire(s) CSS restent${r ? "" : " (fichier non transformé)"}`);
      // ce que la décision fixe : les commentaires partent de chaque fichier ; les blancs, là seulement où P18-Zusatz
      // les raccourcissait déjà. Ailleurs (refonte/), la sortie est la source moins ses commentaires, octet pour octet.
      const ohne = cssKommentareEntfernen(roh).code;
      const soll = blancsGardes(p) ? cssLeerraumKuerzen(ohne).code : ohne;
      if (aus !== soll) autrement.push(`${rel(p)} : ${blancsGardes(p) ? "la sortie n'est pas « commentaires, puis blancs » (P18)" : "la sortie n'est pas la source moins ses commentaires (point 4)"}`);
    }
    expect(vorher).toBeGreaterThan(2000);
    expect({ restent, autrement }, "fichiers dont le build sert encore des commentaires CSS, ou que le plugin change autrement").toEqual({ restent: [], autrement: [] });
  }, 60000);

  it("⑧ (3) les OCTETS du build : vite build (vite.config.js, en mémoire) ne sert plus aucun commentaire CSS de src/styles/**", async () => {
    const sortie = await bauen();
    const chunks = sortie.filter((o) => o.type === "chunk");
    const istStil = (id) => { const p = String(id).split("?")[0]; return p === STYLES_JS || p.startsWith(STILE + path.sep); };
    const stilModule = [...new Set(chunks.flatMap((c) => Object.keys(c.modules).filter(istStil)))];
    expect(stilModule.length, "le paquet porte les feuilles de src/styles").toBeGreaterThan(40);
    // Chaque morceau, lu sur ses octets (gabarits et chaînes du code final) : un commentaire CSS servi doit venir d'un
    // module HORS de src/styles du même morceau (son code rendu le porte, ex. src/AuthGate.jsx). Sinon il est nommé,
    // avec le fichier de src/styles qui le porte (« ? » : aucun — un autre plugin l'aurait ajouté).
    const servis = {}; const fremde = {}; let serviert = 0;
    for (const c of chunks) {
      const kom = kommentareImCode(c.code, true);
      if (!kom.length) continue;
      const mods = Object.entries(c.modules);
      const fremd = mods.filter(([id]) => !istStil(id));
      for (const k of kom) {
        serviert++;
        const traeger = fremd.find(([, m]) => (m.code || "").includes(k));
        if (traeger) { const t = rel(String(traeger[0]).split("?")[0]); fremde[t] = (fremde[t] || 0) + 1; continue; }
        const von = mods.filter(([id, m]) => istStil(id) && (m.code || "").includes(k)).map(([id]) => rel(String(id).split("?")[0]));
        const s = `${c.fileName} ← ${von.join(", ") || "?"}`;
        servis[s] = (servis[s] || 0) + 1;
      }
    }
    // et les autres fichiers du paquet (index.html …) : aucun commentaire tiré d'une feuille de src/styles
    const ausStilen = new Set(alleStile().flatMap((p) => kommentareImCode(fs.readFileSync(p, "utf8"), true)));
    expect(ausStilen.size).toBeGreaterThan(1000);
    for (const a of sortie.filter((o) => o.type === "asset")) {
      const text = typeof a.source === "string" ? a.source : (/\.(html|css|m?js|json|svg|txt|webmanifest)$/.test(a.fileName) ? Buffer.from(a.source).toString("utf8") : "");
      const n = (text.match(/\/\*[\s\S]*?\*\//g) || []).filter((k) => ausStilen.has(k)).length;
      if (n) servis[`${a.fileName} ← (une feuille de src/styles)`] = n;
    }
    expect(servis, "commentaires CSS de src/styles/** que le paquet sert (morceau ← fichier : nombre)").toEqual({});
    console.log(`r355-2 ⑧ : ${sortie.length} fichiers de build, ${stilModule.length} modules de src/styles (${ausStilen.size} commentaires distincts dans leurs sources, aucun servi) ; ${serviert} commentaire(s) CSS servi(s), tous d'un module hors de src/styles : ${JSON.stringify(fremde)}`);
  }, 180000);
});
