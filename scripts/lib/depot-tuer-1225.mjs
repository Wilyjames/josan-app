// ============================================================
//  25.12.2026 (K7) — LES GROS DÉPÔTS APRÈS LA PREMIÈRE IMAGE (interrupteur de build VITE_PERF_DEPOT_TUER_1225=an, avec VITE_PERF_MA_LEICHT_1223).
//  La source ne change pas. Au build, `repository.js` de chaque module de DEPOTS devient une PORTE (src/lib/depotTuer1225.js) et son texte passe
//  dans `repository.echt.gebaut.js`, chargé à la demande.
//
//  Déclaration par déclaration :
//   · un dépôt (`seriellesRepository(…)`) et une fonction `async` exportés : une porte qui attend le vrai ;
//   · toute autre chose exportée (clé, texte, petite fonction) : elle vit dans la porte, avec ce qu'elle emploie ;
//   · ce qui agit au chargement et tient en peu de signes : dans la porte aussi, au même moment qu'avant ;
//   · le reste : dans le vrai fichier, qui PREND dans la porte ce qu'elle tient. Rien n'existe donc en double, aucun état ne se dédouble.
//  Un module qui ne se prête pas à la coupe (une variable partagée réécrite) arrête le build avec sa raison.
//  Fiche : docs/schalter/perf-depot-tuer-1225.md. Banc : src/__tests__/depot-tuer-1225/.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { appGraph } from "./app-teile.mjs";
import { wirkt } from "./start-kern.mjs";

/** Le premier écran du bureau lit ceux-là (celui du téléphone, aucun) : au bureau ils descendent avec la coque. */
export const DEPOTS_FRUEH = ["kraftstoff", "material", "verwaltung", "unterkunft", "fuhrpark", "fahrgemeinschaft", "koordination", "antraege", "notation"].map((m) => `/src/modules/${m}/repository.js`);
/** 26.12.2026 (A5) : relevés au navigateur, chargés avant le premier écran du bureau et du téléphone, jamais appelés avant lui. À part (geteilt-depot-spaet), sinon la Lage les attendrait. */
export const DEPOTS_SPAET = ["zeitbefund", "durchfuehrung", "statistik", "abschluss", "ln"].map((m) => `/src/modules/${m}/repository.js`);
export const DEPOTS = [...DEPOTS_FRUEH, ...DEPOTS_SPAET];
export const ECHT = "repository.echt.gebaut.js", TUER = "/src/lib/depotTuer1225.js";
/** La réserve hors ligne les tient sur chaque appareil : avant, ils étaient dans le noyau. */
export const DEPOT_VORRAT = DEPOTS.map((d) => d.slice(1).replace("repository.js", ECHT));
/** Un effet de chargement plus lourd que cela, avec ce qu'il emploie, attend le vrai fichier. */
export const KLEIN = 4000;
export const DEPOT_TUER_AN = (env = process.env) => env.VITE_PERF_DEPOT_TUER_1225 === "an" && env.VITE_PERF_MA_LEICHT_1223 === "an";

const kopf = (d) => (d && d.type === "VariableDeclaration" && d.declarations.length === 1 ? d.declarations[0] : null);
export const istDepot = (n) => { const v = kopf(n.declaration || n), i = v && v.init; return !!i && i.type === "CallExpression" && i.callee.name === "seriellesRepository"; };
const istAsync = (n) => { const d = n.declaration || n, v = kopf(d); return (d.type === "FunctionDeclaration" && d.async) || (!!v && !!v.init && /^(Arrow)?Function/.test(v.init.type) && v.init.async); };

/** Rein : le texte d'un dépôt → { tuer, echt, depots, rufe, bleibt }. */
export function depotSchneiden(code, von) {
  const G = appGraph(code), exp = new Map([...G.gibt]), stub = new Map(), weiter = [], gross = (l) => [...l].reduce((a, u) => a + u.n.end - u.n.start, 0);
  const schreiber = new Map(); for (const u of G.einheiten) for (const x of u.schreibt) if (G.oben.get(x) !== u) schreiber.set(G.oben.get(x), [...(schreiber.get(G.oben.get(x)) || []), u]);
  for (const u of G.einheiten) {
    if (/^Export(All|Named)/.test(u.n.type) && u.n.source) { weiter.push(u); continue; }
    if (istDepot(u.n)) stub.set(u, "objekt"); else if (istAsync(u.n) && [...exp.values()].some((l) => u.namen.includes(l))) stub.set(u, "ruf");
  }
  /** Ce qu'emploient ces déclarations ; un dépôt s'arrête à sa porte. */
  const huelle = (l) => { const s = new Set(), offen = [...l]; while (offen.length) { const u = offen.pop(); if (s.has(u) || stub.has(u)) continue; s.add(u); for (const x of [...u.wert, ...u.balise]) offen.push(G.oben.get(x)); } return s; };
  const fremd = (l) => [...l].find((u) => (schreiber.get(u) || []).length || u.schreibt.size && [...u.schreibt].some((x) => G.oben.get(x) !== u));
  const hier = huelle([...exp.values()].map((l) => G.oben.get(l)).filter((u) => u && !stub.has(u)));
  const f = fremd(hier); if (f) throw new Error(`depot-tuer : ${von} — ${f.namen[0] || "?"} est réécrit ailleurs, la porte ne peut pas le tenir`);
  for (const u of G.einheiten) if (!u.namen.length && !weiter.includes(u) && wirkt(u)) { const h = huelle([u]); if (!fremd(h) && gross(h) <= KLEIN && ![...u.wert].some((x) => stub.has(G.oben.get(x)))) for (const x of h) hier.add(x); }
  // un nom déclaré avec un autre dans la même ligne suit sa ligne ; un effet au chargement parmi les noms de la porte reste au même moment qu'avant
  const txt = (u) => code.slice(u.n.start, u.n.end), nenn = (l) => G.einheiten.filter((u) => l.has(u));
  const importe = (l) => { const br = new Set([...l].flatMap((u) => [...u.imp])), z = []; for (const n of G.importZeilen) { const s = n.specifiers.filter((x) => br.has(x.local.name)); if (!s.length) continue; const q = JSON.stringify(n.source.value);
    for (const x of s) z.push(x.type === "ImportNamespaceSpecifier" ? `import * as ${x.local.name} from ${q};` : x.type === "ImportDefaultSpecifier" ? `import ${x.local.name} from ${q};` : `import { ${x.imported.name} as ${x.local.name} } from ${q};`); } return z; };
  const gebraucht = new Set([...hier].flatMap((u) => [...u.wert, ...u.balise])), stubNamen = [...stub].flatMap(([u, art]) => u.namen.map((x) => [x, art, u])).filter(([x, , u]) => u.aus || [...exp.values()].includes(x) || gebraucht.has(x));
  const reexp = [...exp].filter(([, l]) => G.importe.has(l)).map(([n, l]) => { const i = G.importe.get(l), q = JSON.stringify(i.quelle), x = i.art === "ImportDefaultSpecifier" ? "default" : i.name; return i.art === "ImportNamespaceSpecifier" ? `export * as ${n} from ${q};` : `export { ${x} as ${n} } from ${q};`; });
  const lose = (s) => [...exp].filter(([n, l]) => { const u = G.oben.get(l); return u && s(u) && !(u.aus && n === l && !stub.has(u)); });
  // la porte
  const frei = G.einheiten.filter((u) => hier.has(u)), namen = frei.flatMap((u) => u.namen);
  const tuer = [`import { depotTuer as __depotTuer } from ${JSON.stringify(path.posix.relative(path.posix.dirname(von), TUER))};`, ...importe(hier),
    `const __tuer = __depotTuer(() => import("./${ECHT}")${DEPOTS_FRUEH.includes(von) ? ", true" : ""});`,
    ...stubNamen.map(([x, art]) => `${exp.get(x) === x ? "export " : ""}const ${x} = /* @__PURE__ */ __tuer.${art}(${JSON.stringify(x)});`),
    ...frei.map((u) => txt(u) + ";"), ...lose((u) => hier.has(u) || stub.has(u)).filter(([n, l]) => !(n === l && stub.has(G.oben.get(l)))).map(([n, l]) => `export { ${l} as ${n} };`), ...reexp, ...weiter.map(txt),
    namen.length ? `export { ${namen.map((x) => `${x} as __d_${x}`).join(", ")} };` : ""].join("\n") + "\n";
  // le vrai : le texte d'origine, moins ce que la porte tient et ce qui n'y était que de passage
  let echt = code; for (const u of [...frei, ...weiter].sort((a, b) => b.n.start - a.n.start)) echt = echt.slice(0, u.n.start) + ";" + echt.slice(u.n.end);
  const rest = new Set(G.einheiten.filter((u) => !hier.has(u) && !weiter.includes(u))), nimmt = new Set([...[...rest].flatMap((u) => [...u.wert, ...u.balise]), ...[...exp.values()].filter((l) => G.oben.has(l) && !G.oben.get(l).aus)].filter((x) => hier.has(G.oben.get(x))));
  // `export { x }` d'un nom passé dans la porte reste juste : x y est importé.
  echt = (nimmt.size ? `import { ${[...nimmt].map((x) => `__d_${x} as ${x}`).join(", ")} } from "./${von.split("/").pop()}"; ` : "") + echt
    + stubNamen.filter(([x, , u]) => !u.aus && exp.get(x) !== x).map(([x]) => `\nexport { ${x} };`).join("");
  return { tuer, echt, depots: stubNamen.filter((x) => x[1] === "objekt").map((x) => x[0]), rufe: stubNamen.filter((x) => x[1] === "ruf").map((x) => x[0]), bleibt: nenn(hier).flatMap((u) => u.namen), exporte: [...exp.keys()] };
}

const cache = new Map();
/** Le texte de la porte (`repository.js`) ou du vrai (`repository.echt.gebaut.js`) ; null pour tout autre chemin. */
export function depotText(wurzel, p) {
  const echt = p.endsWith("/" + ECHT), von = echt ? p.slice(0, -ECHT.length) + "repository.js" : p; if (!DEPOTS.includes(von)) return null;
  if (!cache.has(wurzel + von)) cache.set(wurzel + von, depotSchneiden(fs.readFileSync(wurzel + von, "utf8"), von));
  return cache.get(wurzel + von)[echt ? "echt" : "tuer"];
}
/** Le plugin, AVANT start-kern (qui lit les mêmes textes par `depotText`). Vide sous AUS. */
export function depotTuerPlugin({ wurzel = process.cwd(), an = DEPOT_TUER_AN() } = {}) {
  if (!an) return [];
  const W = path.resolve(wurzel).split("\\").join("/");
  return [{ name: "depot-tuer-1225", apply: "build", enforce: "pre",
    resolveId(q, von) { if (!q.endsWith("/" + ECHT) || !von) return null; const p = path.posix.resolve(path.posix.dirname(von.split("?")[0].split("\\").join("/")), q); return depotText(W, p.slice(W.length)) == null ? null : p; },
    load(id) { const p = id.split("\\").join("/"); return p.startsWith(W) ? depotText(W, p.slice(W.length)) : null; },
  }];
}
