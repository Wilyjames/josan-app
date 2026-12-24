import { parse } from "@babel/parser";
/** Les textes d'un fichier : [début, fin, texte brut]. */
export function texte(src) {
  const aus = [], st = [parse(src, { sourceType: "module", plugins: ["jsx"], errorRecovery: true }).program];
  while (st.length) {
    const n = st.pop(); if (!n || typeof n !== "object") continue; if (Array.isArray(n)) { st.push(...n); continue; }
    if (["StringLiteral", "TemplateElement", "JSXText"].includes(n.type)) aus.push([n.start, n.end]);
    for (const k in n) if (!/^(loc|extra|errors|.*[cC]omments)$/.test(k) && n[k] && typeof n[k] === "object") st.push(n[k]);
  }
  return aus.sort((a, b) => b[0] - a[0]);
}
