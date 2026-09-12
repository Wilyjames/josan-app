const fs = require("fs");
const path = require("path");
const parser = require("@babel/parser");
const traverse = require("@babel/traverse").default;
const { pathToFileURL } = require("url");

const ROOT = path.resolve(__dirname, "..");
const SRC = path.join(ROOT, "src");
const LANGS = ["fr", "en", "tr", "pl", "ro"];
const SKIP = new Set([
  // 12.09.2026 : « Josan Cockpit » est le NOM DE LA MAISON, pas une phrase.
  // Il etait passe par tt(), ce qui le donnait a traduire en cinq langues et
  // rendait cinq bancs rouges pour une marque. Les deux moities y etaient
  // deja ; la paire manquait.
  "Josan Cockpit",
  "Josan", "JOSAN", "Cockpit", "COCKPIT", "Josan-Bahnbetrieb", "SharePoint",
  "WhatsApp", "Facebook", "Instagram", "TikTok", "CSV", "TXT", "DATEV-Export",
  "PIN", "E-Mail", "Reset", "OK", "TÜV", "LN", "RE", "LO", "KW", "h", "L",
  "km", "€/h", "n", "M", "wchip", "kf-item", "Romuald Wilfrid Nya",
]);

function jsxFiles(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(dir, entry.name);
    return entry.isDirectory() ? jsxFiles(file) : entry.name.endsWith(".jsx") ? [file] : [];
  });
}

function visible(value) {
  const text = String(value || "").replace(/\s+/g, " ").trim();
  return /[A-Za-zÀ-ž]/.test(text) && !SKIP.has(text) ? text : "";
}

function addDisplayExpression(node, source, replacements, keys) {
  if (!node) return;
  if (node.type === "StringLiteral") {
    const text = visible(node.value);
    if (text) {
      replacements.push({ start: node.start, end: node.end, value: `tt(${JSON.stringify(text)})` });
      keys.add(text);
    }
    return;
  }
  if (node.type === "TemplateLiteral" && node.expressions.length === 0) {
    const text = visible(node.quasis[0]?.value?.cooked);
    if (text) {
      replacements.push({ start: node.start, end: node.end, value: `tt(${JSON.stringify(text)})` });
      keys.add(text);
    }
    return;
  }
  if (node.type === "ConditionalExpression") {
    addDisplayExpression(node.consequent, source, replacements, keys);
    addDisplayExpression(node.alternate, source, replacements, keys);
  } else if (node.type === "LogicalExpression") {
    addDisplayExpression(node.right, source, replacements, keys);
  }
}

function ensureTtImport(source, file) {
  if (/import\s*\{[^}]*\btt\b[^}]*\}\s*from\s*["'][^"']*i18n\.js["']/.test(source)) return source;
  const rel = path.relative(path.dirname(file), path.join(SRC, "i18n.js")).replace(/\\/g, "/");
  const spec = rel.startsWith(".") ? rel : `./${rel}`;
  const imports = [...source.matchAll(/^import .*;\s*$/gm)];
  const at = imports.length ? imports[imports.length - 1].index + imports[imports.length - 1][0].length : 0;
  return source.slice(0, at) + `\nimport { tt } from ${JSON.stringify(spec)};` + source.slice(at);
}

function collectAndWrap() {
  const keys = new Set();
  const changes = [];
  for (const file of jsxFiles(SRC)) {
    if (file.endsWith(`${path.sep}AuthGate.jsx`)) continue;
    let source = fs.readFileSync(file, "utf8");
    let ast;
    try { ast = parser.parse(source, { sourceType: "module", plugins: ["jsx"] }); }
    catch { continue; }
    const replacements = [];
    traverse(ast, {
      CallExpression(p) {
        if (p.node.callee.type !== "Identifier" || p.node.callee.name !== "tt") return;
        const arg = p.node.arguments[0];
        if (arg?.type === "StringLiteral") {
          const text = visible(arg.value);
          if (text) keys.add(text);
        }
      },
      JSXText(p) {
        const text = visible(p.node.value);
        if (!text) return;
        const raw = source.slice(p.node.start, p.node.end);
        const first = raw.search(/\S/);
        const last = raw.search(/\s*$/) - 1;
        const before = first > 0 ? raw.slice(0, first) : "";
        const after = last + 1 < raw.length ? raw.slice(last + 1) : "";
        replacements.push({ start: p.node.start, end: p.node.end, value: `${before}{tt(${JSON.stringify(text)})}${after}` });
        keys.add(text);
      },
      JSXExpressionContainer(p) {
        if (p.parent.type === "JSXAttribute") return;
        addDisplayExpression(p.node.expression, source, replacements, keys);
      },
    });
    if (!replacements.length) continue;
    replacements.sort((a, b) => b.start - a.start);
    for (const r of replacements) source = source.slice(0, r.start) + r.value + source.slice(r.end);
    source = ensureTtImport(source, file);
    fs.writeFileSync(file, source, "utf8");
    changes.push(path.relative(ROOT, file));
  }
  for (const rel of ["lib/psa.js","lib/woche.js","lib/roles.js"]) {
    const file=path.join(SRC,rel);const source=fs.readFileSync(file,"utf8");
    const ast=parser.parse(source,{sourceType:"module"});
    traverse(ast,{StringLiteral(p){
      if(p.parent.type!=="ArrayExpression"&&!(p.parent.type==="ObjectProperty"&&p.parent.value===p.node))return;
      const text=visible(p.node.value);if(text)keys.add(text);
    }});
  }
  return { keys: [...keys], changes };
}

async function translateBatch(lang, keys) {
  const markerText = keys.map((key, i) => `<<<J${i}>>>\n${key}`).join("\n");
  const url = "https://translate.googleapis.com/translate_a/single?client=gtx&sl=de&tl=" + lang + "&dt=t&q=" + encodeURIComponent(markerText);
  const response = await fetch(url);
  if (!response.ok) throw new Error(`translate ${lang}: HTTP ${response.status}`);
  const json = await response.json();
  const translated = (json[0] || []).map((part) => part[0]).join("");
  const out = new Array(keys.length);
  const re = /<<<J(\d+)>>>\s*\n?([\s\S]*?)(?=\n?<<<J\d+>>>|$)/g;
  let m;
  while ((m = re.exec(translated))) out[Number(m[1])] = m[2].trim();
  if (out.some((v) => !v)) throw new Error(`translate ${lang}: marqueur perdu`);
  return out;
}

async function generateTranslations(keys) {
  const { ttFor } = await import(pathToFileURL(path.join(SRC, "i18n.js")).href);
  const partialFile = path.join(ROOT, ".i18n-auto-partial.json");
  let auto = Object.fromEntries(LANGS.map((lang) => [lang, {}]));
  try { auto = { ...auto, ...JSON.parse(fs.readFileSync(partialFile, "utf8")) }; } catch { /* premier passage */ }
  for (const lang of LANGS) {
    const missing = [];
    for (const key of keys) {
      const current = ttFor(lang, key);
      if (current !== key) auto[lang][key] = current;
      else if (!auto[lang][key]) missing.push(key);
    }
    for (let i = 0; i < missing.length; i += 32) {
      const batch = missing.slice(i, i + 32);
      const translated = await translateBatch(lang, batch);
      batch.forEach((key, j) => { auto[lang][key] = translated[j]; });
      fs.writeFileSync(partialFile, JSON.stringify(auto), "utf8");
      console.log(`${lang}: ${Math.min(i + batch.length, missing.length)}/${missing.length}`);
    }
  }
  const banner = "// Généré par scripts/complete-i18n.cjs — textes JSX visibles.\n";
  fs.writeFileSync(path.join(SRC, "i18n.auto.js"), banner + "export default " + JSON.stringify(auto, null, 2) + ";\n", "utf8");
  try { fs.unlinkSync(partialFile); } catch { /* rien */ }
}

(async () => {
  const { keys, changes } = collectAndWrap();
  await generateTranslations(keys);
  console.log(JSON.stringify({ wrappedFiles: changes.length, translatedKeys: keys.length, changes }, null, 2));
})().catch((error) => { console.error(error); process.exitCode = 1; });
