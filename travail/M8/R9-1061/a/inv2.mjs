// Inventaire n°1061-a : tout littéral « cloche » (clés `an` ET `typ`) sans `id` (ni spread qui puisse en porter un), dans src/ hors bancs.
// Pour chacun : la référence d'élément que son `ziel` littéral porte (règle de erledigtRaeumt.js) → l'id sous AN, ou « aucune ».
import { createRequire } from "node:module"; import fs from "node:fs";
const W = process.argv[2]; const req = createRequire(W + "/package.json");
const { parse } = req("@babel/parser"); const traverse = req("@babel/traverse").default;
const REF = ["id", "dokumentId", "dossierId", "nk", "matId", "lnKey", "konvId", "nummer"];
const out = [];
for (const f of process.argv.slice(3)) {
  const src = fs.readFileSync(f, "utf8"); let ast;
  try { ast = parse(src, { sourceType: "module", plugins: ["jsx"], errorRecovery: true }); } catch { continue; }
  traverse(ast, { ObjectExpression(p) {
    const props = p.node.properties; const key = (q) => q.key && (q.key.name || q.key.value);
    const keys = props.map(key).filter(Boolean);
    if (!keys.includes("an") || !keys.includes("typ")) return;
    if (!keys.includes("titel") && !keys.includes("text")) return;   // une cloche dit quelque chose
    if (keys.includes("id")) return;
    const spreads = props.filter((q) => q.type === "SpreadElement").map((q) => src.slice(q.argument.start, q.argument.end).replace(/\s+/g, " ").slice(0, 60));
    if (spreads.some((s) => /\bid\b|glockeIdWennAn|Kopf|alt \?/.test(s))) return;   // le spread porte (ou peut porter) un id
    const typP = props.find((q) => key(q) === "typ"); const anP = props.find((q) => key(q) === "an"); const zP = props.find((q) => key(q) === "ziel");
    let ref = "aucune";
    if (zP && zP.value.type === "ObjectExpression") {
      const zk = zP.value.properties.map(key).filter(Boolean);
      const r = REF.find((k) => zk.includes(k));
      if (r) ref = r; else if (zk.some((k) => k === "weekTag" || k === "wi") && zk.some((k) => k === "bi" || k === "block")) ref = "schicht(" + zk.filter((k) => ["baustelleKey", "weekTag", "wi", "bi", "block", "tag"].includes(k)).join("|") + ")";
    } else if (zP) ref = "ziel dynamique";
    const fn = p.getFunctionParent(); const fname = fn && (fn.node.id ? fn.node.id.name : (fn.parentPath && fn.parentPath.node.key && fn.parentPath.node.key.name) || (fn.parentPath && fn.parentPath.node.id && fn.parentPath.node.id.name)) || "-";
    out.push({ f: f.replace(/^src\//, ""), line: p.node.loc.start.line, fn: fname, typ: typP ? src.slice(typP.value.start, typP.value.end).slice(0, 50) : "?", an: anP ? src.slice(anP.value.start, anP.value.end).replace(/\s+/g, " ").slice(0, 40) : "?", ref, spreads });
  } });
}
fs.writeFileSync(process.argv[2] + "/../inv2.json", JSON.stringify(out, null, 1));
const parDatei = {}; for (const x of out) parDatei[x.f] = (parDatei[x.f] || 0) + 1;
console.log("sites=" + out.length + " fichiers=" + Object.keys(parDatei).length + " avec-ref=" + out.filter((x) => x.ref !== "aucune" && x.ref !== "ziel dynamique").length + " ziel-dyn=" + out.filter((x) => x.ref === "ziel dynamique").length);
