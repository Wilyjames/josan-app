// ============================================================
//  Z4 · 23.12.2026 — L'APP DU MITARBEITER SANS LE BUREAU (interrupteur de BUILD `perf:ma_leicht_1223` = VITE_PERF_MA_LEICHT_1223=an, AUS par défaut).
//
//  Mesuré (360 × 780, processeur ÷ 4, 4G) : à sa première ouverture, le Mitarbeiter télécharge toute l'app — la Lage de la Direction,
//  le Leitstand, les Stammdaten, la recherche globale… — parce que legacy/App.jsx les importe d'office. 70 % de ce code n'est jamais
//  appelé chez lui, tous onglets ouverts.
//
//  AN : pour les composants de BUERO (liste ci-dessous, chacun rendu par un écran du bureau seulement), l'import d'App.jsx devient une
//  porte (`teil("…")`, src/legacy/bueroTor.jsx) et les vrais composants partent ensemble dans le morceau « geteilt-buero ».
//   · Bureau : AuthGate et main attendent les DEUX (App et geteilt-buero, demandés au même instant) ; la porte rend alors le vrai
//     composant tout de suite — le même écran, sans attente de plus.
//   · Mitarbeiter : la coque (ma/MaSchlank.jsx) charge App seule. Si un écran du bureau s'ouvrait quand même (rôle double, « ansehen
//     als »…), la porte charge le morceau à cet instant, sous le filet de la maison (`faul`). Rien n'est retiré.
//   · Le moteur des Abläufe (≈ 295 Ko gz) et l'assistant (≈ 290) ont leur morceau et partent après l'app (NACH_APP) : au bureau dès son arrivée, chez le Mitarbeiter une fois son écran écrit.
//   · Hors ligne : ces morceaux sont dans la réserve du Service Worker (scripts/lib/ma-vorrat.mjs), comme les écrans faul.
//  AUS : rien n'est touché, le même découpage, octet pour octet. Les sources ne changent pas : les bancs qui lisent App.jsx lisent la même.
//
//  LA GARDE : un nom ne passe par la porte que s'il sert UNIQUEMENT de balise (`<Nom …>`). Employé autrement (appelé, passé, réexporté
//  sous un autre nom, `Nom.x`) le build S'ARRÊTE et nomme la ligne : une fonction ne peut pas arriver plus tard.
//  Fiche : docs/schalter/perf-ma-leicht-1223.md. Banc : src/__tests__/start-ma-leicht-1223/ma-leicht.test.js
// ============================================================
import { parseAst } from "vite";
import fs from "node:fs";
import path from "node:path";

export const MA_LEICHT_AN = () => typeof process !== "undefined" && !!process.env && process.env.VITE_PERF_MA_LEICHT_1223 === "an";

const APP = "/src/legacy/App.jsx";
const RELAIS = "/src/modules/zwillingRegler/f5bAppHosts.js";
/** Qui importe → les modules du bureau qu'il ne prend plus d'office. `gross` : un écran entier (l'attente montre son gabarit). */
export const BUERO = [
  { von: APP, gross: true, module: ["../modules/smart/components/Lage.jsx", "../modules/stammdaten/StammdatenSchirm.jsx", "../modules/dateien/SpeicherView.jsx",
    "../modules/mitteilungen/MsgsView.jsx", "../modules/abschluss/components/MonatsAbschluss.jsx"] },
  { von: APP, module: ["../modules/koordination/components/GfAbteilungLeiste.jsx", "../modules/zwillingRegler/etape5/ZwillingModulBand.jsx",
    "../modules/bestaetigung/components/UnbestaetigtBoard.jsx", "../modules/einsatzsteuerung/components/PlanSendenKnopf.jsx",
    "../modules/zwillingRegler/etape5/ImpaktVorschau.jsx", "../components/GlobalSearch.jsx", "../modules/projektierung/components/SchichtProjektierung.jsx",
    "../modules/projektierung/components/KastenSipla.jsx", "../modules/smart/components/BilanzWoche.jsx", "../modules/smart/components/LageTag.jsx", "../modules/dispoteam/components/DispoTeamKopf.jsx",
    "../modules/fuhrpark/components/FuhrparkWaechter.jsx", "../modules/rechte/RechteMatrix.jsx", "../modules/rechte/ModuleJeProfil.jsx",
    "../modules/projekte/components/EinsatzProjektChip.jsx", "../modules/koordination/components/KoordinationWaechter.jsx",
    "../modules/stammdaten/PlanungNachVertrag.jsx", "../modules/unterkunft/components/UnterkunftWaechter.jsx",
    "../modules/einsatzsteuerung/components/KontingentMarke.jsx",
    "../modules/smart/components/JosanTiroir.jsx", "../modules/material/components/MaterialWaechter.jsx", "../modules/cockpitMetier/CockpitMetier.jsx"] },
  // le relais des panneaux du jumeau vers App.jsx (`ZwVh.…`, balises seulement) : des `export … from`
  { von: RELAIS, module: ["./verhalten/PeriodeZwilling.jsx", "./verhalten/AppZwilling.jsx", "../v2/ansicht/planHost.jsx", "./verhalten/PersonalZwilling.jsx"] },
];
/** Qui charge App pour le bureau : AuthGate et le harnais de main. La coque du MA (ma/MaSchlank.jsx) n'y est pas, exprès. */
export const APP_LADER = ["/src/AuthGate.jsx", "/src/main.jsx"];
/** Ce qui se demandait en même temps que l'app et part désormais juste après elle (src/legacy/nachApp.js) : fichier → combien d'`import()`. */
export const NACH_APP = [
  { in: "/src/lib/vernetzung/pontHoerer.js", quellen: ["./pont.js"] },
  { in: "/src/lib/maStartVorladen.js", quellen: ["../components/SakraMappe.jsx", "../modules/audit/components/MaAbweichungMelden.jsx", "../modules/assistent/components/AssistentFrage.jsx"] },
];
/** Le module des vrais composants : il n'existe que pendant le build. */
export const TEILE = "/src/legacy/bueroTeile.gebaut.js";
export const TOR = "/src/legacy/bueroTor.jsx", NACH = "/src/legacy/nachApp.js";
/** La réserve hors ligne du Mitarbeiter tenait ces morceaux d'office (ils étaient dans `geteilt`) : elle les garde. */
export const MA_LEICHT_VORRAT = [TEILE.slice(1), "src/lib/vernetzung/lauf.js", "src/lib/vernetzung/ausfuehren.js", "src/lib/vernetzung/pont.js"];

const norm = (id) => String(id).split("\\").join("/").split("?")[0];
const ziel = (von, quelle) => path.posix.join(path.posix.dirname(von), quelle);
/** Rein : le nom d'une pièce = son module (sous src/) + l'export. */
export const schluessel = (von, quelle, name) => `${ziel(von, quelle).replace(/^\/src\//, "")}#${name}`;

/** Les emplois d'un nom importé qui ne sont PAS une balise JSX (l'arbre avant la compilation de JSX). Rend [{ name, pos }]. */
export function andereEmplois(programm, namen) {
  const aus = [];
  const geh = (n, eltern, feld) => {
    if (!n || typeof n !== "object") return;
    if (Array.isArray(n)) { for (const x of n) geh(x, eltern, feld); return; }
    if (n.type === "ImportDeclaration") return;
    if (n.type === "JSXIdentifier") { if (namen.has(n.name) && eltern.type === "JSXMemberExpression" && feld === "object") aus.push({ name: n.name, pos: n.start }); return; }
    if (n.type === "ExportSpecifier") {   // `export { X }` d'un import : la porte s'exporte sous le même nom, `X as Y` non
      const l = n.local && n.local.name; if (namen.has(l) && (n.exported && n.exported.name) !== l) aus.push({ name: l, pos: n.start }); return;
    }
    if (n.type === "Identifier" && namen.has(n.name)
      && !(eltern && eltern.type === "MemberExpression" && feld === "property" && !eltern.computed)
      && !(eltern && eltern.type === "Property" && feld === "key" && !eltern.computed && !eltern.shorthand)) aus.push({ name: n.name, pos: n.start });
    for (const k of Object.keys(n)) if (k !== "type" && k !== "start" && k !== "end") geh(n[k], n, k);
  };
  geh(programm, null, "");
  return aus;
}

/**
 * Rein : le texte d'un importeur → le même, ses imports du bureau remplacés par la porte, sur les mêmes lignes.
 * Rend { code, teile: [{ key, quelle, name }] } ; jette si un nom sert à autre chose qu'une balise ou si un module de la liste n'est pas importé.
 */
export function umschreiben(code, von, eintraege, torQuelle) {
  const ast = parseAst(code, { lang: "jsx" }), an = new Map(), teile = [], schnitte = [], weg = new Map(); let torName = "__bueroTeil";
  for (const e of eintraege) for (const m of e.module) an.set(m, !!e.gross);
  const da = new Set();
  const porte = (quelle, name) => { const key = schluessel(von, quelle, name); teile.push({ key, quelle: ziel(von, quelle), name }); return `${torName}(${JSON.stringify(key)}${an.get(quelle) ? ", true" : ""})`; };
  for (const n of ast.body) {
    const q = n.source && n.source.value; if (!q || !an.has(q)) continue;
    if (n.type === "ImportDeclaration") {
      da.add(q); const zeilen = [];
      for (const s of n.specifiers) {
        if (s.type === "ImportNamespaceSpecifier") throw new Error(`ma-leicht : import * de ${q} dans ${von}`);
        weg.set(s.local.name, q); zeilen.push(`const ${s.local.name} = /* @__PURE__ */ ${porte(q, s.type === "ImportDefaultSpecifier" ? "default" : s.imported.name)};`);
      }
      if (!zeilen.length) throw new Error(`ma-leicht : ${q} est importé pour son seul effet dans ${von}`);
      schnitte.push([n.start, n.end, zeilen.join(" ")]);
    } else if (n.type === "ExportNamedDeclaration") {
      da.add(q); schnitte.push([n.start, n.end, n.specifiers.map((s) => `export const ${s.exported.name} = /* @__PURE__ */ ${porte(q, s.local.name)};`).join(" ")]);
    } else throw new Error(`ma-leicht : ${n.type} de ${q} dans ${von}`);
  }
  const fehlt = [...an.keys()].filter((m) => !da.has(m));
  if (fehlt.length) throw new Error(`ma-leicht : ${von} n'importe plus ${fehlt.join(", ")} — la liste BUERO est à revoir`);
  const falsch = andereEmplois(ast, new Set(weg.keys()));
  if (falsch.length) throw new Error("ma-leicht : employé autrement qu'en balise dans " + von + " — " + falsch.slice(0, 5).map((f) => `${f.name} (ligne ${code.slice(0, f.pos).split("\n").length})`).join(", "));
  let aus = code; for (const [a, b, t] of schnitte.sort((x, y) => y[0] - x[0])) aus = aus.slice(0, a) + t + "\n".repeat(code.slice(a, b).split("\n").length - 1) + aus.slice(b);
  return { code: `import { teil as ${torName} } from ${JSON.stringify(torQuelle)}; ` + aus, teile };
}

/** Rein : chaque `import("./legacy/App.jsx")` d'un chargeur attend aussi le bureau, quand le profil en a besoin. */
export function ladenUmschreiben(code, torQuelle) {
  const re = /import\(\s*"\.\/legacy\/App\.jsx"\s*\)/g; const n = (code.match(re) || []).length;
  if (!n) throw new Error("ma-leicht : le chargement d'App.jsx est introuvable");
  return { n, code: `import { mitBuero as __mitBuero } from ${JSON.stringify(torQuelle)}; ` + code.replace(re, (t) => `__mitBuero(${t})`) };
}

/** Rein : chaque `import("<quelle>")` de la liste attend l'app. */
export function spaeterUmschreiben(code, quellen, nachQuelle) {
  let aus = code;
  for (const q of quellen) { const t = `import(${JSON.stringify(q)})`, n = aus.split(t).length - 1; if (n !== 1) throw new Error(`ma-leicht : ${t} trouvé ${n} fois, 1 attendue`); aus = aus.replace(t, `__nachApp(() => ${t})`); }
  return `import { nachApp as __nachApp } from ${JSON.stringify(nachQuelle)}; ` + aus;
}

const gruppiert = () => { const m = new Map(); for (const e of BUERO) m.set(e.von, [...(m.get(e.von) || []), e]); return m; };
const relativ = (von, nach) => { const r = path.posix.relative(path.posix.dirname(von), nach); return r.startsWith(".") ? r : "./" + r; };

/** Le plugin (vide sous AUS). Lu à l'appel : build-schalter.json est posé avant. */
export function maLeichtPlugin({ wurzel = process.cwd(), an = MA_LEICHT_AN() } = {}) {
  if (!an) return [];
  const W = norm(wurzel).replace(/\/$/, ""), G = gruppiert(); let fertig = null;
  // Les pièces se lisent dans les fichiers eux-mêmes : le module des composants ne dépend pas de l'ordre des transformations.
  const alle = () => fertig || (fertig = [...G].flatMap(([von, e]) => umschreiben(fs.readFileSync(W + von, "utf8"), von, e, relativ(von, TOR)).teile));
  return [{
    name: "z4-ma-leicht", apply: "build", enforce: "pre",
    resolveId(q) { return q.endsWith("/bueroTeile.gebaut.js") ? W + TEILE : null; },
    load(id) {
      if (norm(id) !== W + TEILE) return null;
      const t = alle();
      return t.map((x, i) => `import { ${x.name} as t${i} } from ${JSON.stringify(relativ(TEILE, x.quelle))};`).join("\n")
        + `\nexport const TEILE = { ${t.map((x, i) => `${JSON.stringify(x.key)}: t${i}`).join(", ")} };\n`;
    },
    transform(code, id) {
      const p = norm(id); if (!p.startsWith(W + "/src/")) return null; const s = p.slice(W.length);
      if (G.has(s)) return { code: umschreiben(code, s, G.get(s), relativ(s, TOR)).code, map: null };
      if (APP_LADER.includes(s)) return { code: ladenUmschreiben(code, relativ(s, TOR)).code, map: null };
      const n = NACH_APP.find((x) => x.in === s); if (n) return { code: spaeterUmschreiben(code, n.quellen, relativ(s, NACH)), map: null };
      return null;
    },
  }];
}
