// ============================================================
//  REPRISE 15.12.2026 — H4 GARDES du Planspiel 1215 : LES RÈGLES (fonctions pures, fichier + source → befunde).
//  Chaque befund : { datei, zeile, regel, text }. Les bancs `garde-*.test.js(x)` les appliquent à tout
//  src/modules/planspiel1215/** et les éprouvent d'abord sur des sources inventées (une règle qui ne voit rien
//  n'est pas une règle).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { ast, laufe, importe, aufloesen, texte, befund, ausnahme, WURZEL, istTest } from "./_garde.js";

// ---------- ① Paie intouchable ----------
/** Vrai si le chemin (spécificateur ou chemin résolu) désigne la paie : lohn*, lohnsaetze, src/lib/lohn*, src/modules/lohn/**, AbwesenheitenView. */
export function istLohnPfad(p) {
  if (!p) return false;
  const s = String(p).split("?")[0];
  const name = s.split("/").pop();
  return /^lohn/i.test(name) || /(^|\/)lohnsaetze/i.test(s) || /(^|\/)src\/lib\/lohn/i.test(s) || /(^|\/)modules\/lohn(\/|$)/i.test(s) || /(^|\/)lohn\//i.test(s) || /AbwesenheitenView/.test(s);
}
export function regelPaie(datei, quelle) {
  const out = [];
  for (const { spez, zeile } of importe(ast(quelle, datei))) {
    const ziel = aufloesen(datei, spez);
    if (istLohnPfad(spez) || istLohnPfad(ziel)) out.push(befund(datei, zeile, "paie", `importe la paie (« ${spez} »${ziel && ziel !== spez ? ` → ${ziel}` : ""}) : lohn.js, lohnsaetze.js, src/lib/lohn*, src/modules/lohn/** et AbwesenheitenView.jsx sont intouchables`));
  }
  return out;
}
/** Lecteurs et gestes : jamais la Machbarkeit (jamais jouée), jamais la paie. */
export function regelMachbarkeit(datei, quelle) {
  if (!/^src\/modules\/planspiel1215\/(lesen|gesten)\//.test(datei) || istTest(datei)) return [];
  const out = [];
  for (const { spez, zeile } of importe(ast(quelle, datei))) {
    const ziel = aufloesen(datei, spez) || spez || "";
    if (/machbar/i.test(ziel)) out.push(befund(datei, zeile, "machbarkeit", `importe la Machbarkeit (« ${spez} ») : jamais jouée dans le Planspiel`));
  }
  return out;
}

// ---------- ② Clés interdites ----------
export const VERBOTENE_SCHLUESSEL = ["notifications:kv", "verlauf:kv", "tagesbericht:datenschutz", "tagesbericht:aufbewahrung_loeschen", "netz:testmodus_1201", "netz:qe_saisie_1202", "planung:arbzg_streng", "planung:woche_archivieren", "plan:treffpunkt_nur_uk_kraft", "josan.arbzg_tor", "ui:responsive_gesamt", "gf:profil_v2", "auth:ma_sitzung_id", "zeit:zf_mineurs", "rechte:gesundheit_lesen_katalog_1122", "kvs:lohnsaetze"];
export function regelSchluessel(datei, quelle) {
  if (istTest(datei)) return [];
  const out = [];
  const zeilen = quelle.split("\n");
  // le texte brut, et le texte où les concaténations de littéraux sont recollées ("notif" + "ications:kv")
  const geklebt = quelle.replace(/(["'`])\s*\+\s*(["'`])/g, "");
  for (const k of VERBOTENE_SCHLUESSEL) {
    zeilen.forEach((z, i) => { if (z.includes(k)) out.push(befund(datei, i + 1, "cle-interdite", `nomme la clé interdite « ${k} » (jamais lue ni exposée)`)); });
    if (!quelle.includes(k) && geklebt.includes(k)) out.push(befund(datei, null, "cle-interdite", `recompose la clé interdite « ${k} » par concaténation`));
  }
  return out;
}

// ---------- ③ Serveur : aucune nouvelle fonction, aucune écriture directe ----------
const SCHREIBEN = new Set(["insert", "update", "delete", "upsert", "upload", "remove", "move", "copy"]);
const hatFromKette = (n) => {
  for (let k = n; k; ) {
    if (k.type === "CallExpression") {
      const c = k.callee;
      if (c.type === "MemberExpression" && !c.computed && c.property.name === "from") return true;
      k = c.type === "MemberExpression" ? c.object : null;
    } else if (k.type === "MemberExpression") k = k.object;
    else if (k.type === "OptionalCallExpression" || k.type === "OptionalMemberExpression") k = k.callee || k.object;
    else return false;
  }
  return false;
};
export function regelServer(datei, quelle, funktionen) {
  if (istTest(datei)) return [];
  const baum = ast(quelle, datei);
  const konst = new Map();
  laufe(baum, (n) => { if (n.type === "VariableDeclarator" && n.id.type === "Identifier" && n.init && n.init.type === "StringLiteral") konst.set(n.id.name, n.init.value); });
  const out = [];
  laufe(baum, (n) => {
    if (n.type !== "CallExpression" && n.type !== "OptionalCallExpression") return;
    const c = n.callee;
    if (!c || (c.type !== "MemberExpression" && c.type !== "OptionalMemberExpression") || c.computed) return;
    const p = c.property.name, z = n.loc.start.line;
    if (p === "rpc") {
      const a = n.arguments[0];
      const name = !a ? null : a.type === "StringLiteral" ? a.value : a.type === "TemplateLiteral" && !a.expressions.length ? a.quasis[0].value.cooked : a.type === "Identifier" && konst.has(a.name) ? konst.get(a.name) : null;
      if (name == null) out.push(befund(datei, z, "rpc", "appelle .rpc( avec un nom qui n'est pas un littéral lisible : impossible de prouver que la fonction serveur existe déjà"));
      else if (!funktionen.has(name.toLowerCase())) out.push(befund(datei, z, "rpc", `appelle .rpc("${name}") : aucune fonction serveur de ce nom dans supabase/migrations à 6346443653 (aucune nouvelle fonction serveur)`));
      else if (/lohn|abwesenheit/i.test(name)) out.push(befund(datei, z, "rpc", `appelle .rpc("${name}") : la paie est grise, jamais jouée`));
    }
    if (SCHREIBEN.has(p) && hatFromKette(c.object)) out.push(befund(datei, z, "ecriture-directe", `écrit en base en direct (.from(…).${p}) : le réglage passe par le geste existant, jamais par la table`));
  });
  for (const t of texte(baum)) if (/\/rest\/v1\/|\/rpc\//.test(t.wert)) out.push(befund(datei, t.zeile, "ecriture-directe", `nomme une route REST de la base (« ${t.wert.slice(0, 60)} »)`));
  return out;
}

// ---------- ④ Lecteurs purs ----------
const UNREIN_PAKET = /^(react|react-dom|@supabase\/|@tanstack\/react-query)(\/|$)/;
const UNREIN_DATEI = new Set(["src/supabase.js", "src/data/backendFlag.js"]);
const unrein = (spez, ziel) => (spez && UNREIN_PAKET.test(spez)) || /supabase/i.test(spez || "") || UNREIN_DATEI.has(ziel);
export function regelLeserDirekt(datei, quelle) {
  const out = [];
  const baum = ast(quelle, datei);
  for (const { spez, zeile } of importe(baum)) {
    const ziel = aufloesen(datei, spez);
    if (spez == null) out.push(befund(datei, zeile, "lecteur-pur", "import dynamique d'un nom calculé : un lecteur n'importe que des modules nommés"));
    else if (unrein(spez, ziel)) out.push(befund(datei, zeile, "lecteur-pur", `importe « ${spez} » : un lecteur lesen/*.js est pur (ni React, ni Supabase, ni fetch)`));
  }
  laufe(baum, (n) => {
    if ((n.type === "CallExpression" || n.type === "NewExpression") && n.callee.type === "Identifier" && /^(fetch|XMLHttpRequest|WebSocket|EventSource)$/.test(n.callee.name)) out.push(befund(datei, n.loc.start.line, "lecteur-pur", `appelle ${n.callee.name} : l'hôte charge, le lecteur ne fait que lire ce qu'on lui donne`));
    if (n.type === "MemberExpression" && !n.computed && /^(rpc|from|channel|functions|storage)$/.test(n.property.name) && n.object.type === "Identifier" && /supabase|client|sb/i.test(n.object.name)) out.push(befund(datei, n.loc.start.line, "lecteur-pur", `touche ${n.object.name}.${n.property.name} : aucun accès serveur dans un lecteur`));
    if (n.type === "Identifier" && /^(localStorage|sessionStorage|indexedDB)$/.test(n.name)) out.push(befund(datei, n.loc.start.line, "lecteur-pur", `lit ${n.name} : un lecteur n'a pas d'état caché`));
  });
  return out;
}
/** Le graphe des imports relatifs d'un lecteur, jusqu'à React / Supabase / le client de l'app. */
export function regelLeserTransitiv(datei) {
  const out = [], gesehen = new Set([datei]);
  const stapel = [[datei, [datei]]];
  while (stapel.length) {
    const [d, kette] = stapel.pop();
    let q; try { q = fs.readFileSync(path.join(WURZEL, d), "utf8"); } catch { continue; }
    let baum; try { baum = ast(q, d); } catch { continue; }
    if (!baum) continue;
    for (const { spez } of importe(baum)) {
      const ziel = aufloesen(d, spez);
      if (d !== datei && unrein(spez, ziel)) { out.push(befund(datei, null, "lecteur-pur", `tire « ${spez} » par ${kette.concat(ziel || spez).join(" → ")}`)); continue; }
      if (ziel && /\.(m?js|jsx)$/.test(ziel) && !gesehen.has(ziel)) { gesehen.add(ziel); stapel.push([ziel, kette.concat(ziel)]); }
    }
  }
  return out;
}

// ---------- ⑤ Écran : crème et or ----------
const LAENGE = new Set(["width", "height", "minWidth", "maxWidth", "minHeight", "maxHeight", "padding", "paddingTop", "paddingBottom", "paddingLeft", "paddingRight", "paddingInline", "paddingBlock", "margin", "marginTop", "marginBottom", "marginLeft", "marginRight", "marginInline", "marginBlock", "gap", "rowGap", "columnGap", "top", "left", "right", "bottom", "inset", "fontSize", "borderRadius", "borderWidth", "letterSpacing", "flexBasis", "outlineOffset", "outlineWidth"]);
const OHNE_TEXTPRUEFUNG = /^(className|class|key|id|htmlFor|href|src|role|name|data-.*|aria-controls|aria-labelledby|aria-describedby|d|viewBox|points|transform|xmlns)$/;
export function regelUi(datei, quelle) {
  if (istTest(datei)) return [];
  const out = [];
  const add = (z, r, t) => out.push(befund(datei, z, r, t));
  const zeilen = quelle.split("\n");
  if (/\.css$/.test(datei)) {
    zeilen.forEach((z, i) => {
      const ohneKomm = z.replace(/\/\*.*?\*\//g, "");
      for (const m of ohneKomm.matchAll(/(-?\d*\.?\d+)px\b/g)) if (Number(m[1]) !== 1) add(i + 1, "px", `« ${m[0]} » : pas de px sauf 1px (rem, %, em)`);
      if (/#000(?:000)?(?![0-9a-f])/i.test(ohneKomm) || /(^|[\s:,(])black\b/i.test(ohneKomm)) add(i + 1, "noir", "#000 : jamais de noir pur (crème et or)");
    });
    return out;
  }
  const baum = ast(quelle, datei);
  laufe(baum, (n) => {
    // <select>, createElement("select")
    if (n.type === "JSXOpeningElement" && n.name.type === "JSXIdentifier" && n.name.name === "select") add(n.loc.start.line, "select", "<select> : jamais de liste déroulante (boutons, Wahl)");
    if (n.type === "CallExpression" && n.arguments[0] && n.arguments[0].type === "StringLiteral" && n.arguments[0].value === "select" && ((n.callee.type === "Identifier" && /^(h|createElement)$/.test(n.callee.name)) || (n.callee.type === "MemberExpression" && n.callee.property.name === "createElement"))) add(n.loc.start.line, "select", "createElement(\"select\") : jamais de liste déroulante");
    // type date / time
    if (n.type === "JSXAttribute" && n.name.name === "type" && n.value) {
      const v = n.value.type === "StringLiteral" ? n.value.value : n.value.type === "JSXExpressionContainer" && n.value.expression.type === "StringLiteral" ? n.value.expression.value : null;
      if (v && /^(date|time|datetime-local|month|week)$/i.test(v)) add(n.loc.start.line, "date-time", `type="${v}" : jamais de champ date/heure natif`);
    }
    if (n.type === "ObjectProperty" && !n.computed && (n.key.name === "type" || n.key.value === "type") && n.value.type === "StringLiteral" && /^(date|time|datetime-local|month|week)$/i.test(n.value.value)) add(n.loc.start.line, "date-time", `type: "${n.value.value}" : jamais de champ date/heure natif`);
    // style={{ padding: 8 }} : React en fait des px
    if (n.type === "JSXAttribute" && n.name.name === "style" && n.value && n.value.type === "JSXExpressionContainer") {
      laufe(n.value.expression, (k) => {
        if (k.type !== "ObjectProperty" || k.computed) return;
        const key = k.key.name || k.key.value;
        const num = k.value.type === "NumericLiteral" ? k.value.value : k.value.type === "UnaryExpression" && k.value.argument.type === "NumericLiteral" ? -k.value.argument.value : null;
        if (LAENGE.has(key) && num != null && num !== 0 && num !== 1) add(k.loc.start.line, "px", `style ${key}: ${num} : React l'écrit en px ; pas de px sauf 1px (rem, %, em)`);
      });
    }
    // valeur 0 inventée là où la donnée n'est pas mesurée
    if (n.type === "LogicalExpression" && (n.operator === "??" || n.operator === "||") && n.right.type === "NumericLiteral" && n.right.value === 0 && !ausnahme(quelle, n.loc.start.line, "null-ok")) {
      add(n.loc.start.line, "zero-invente", `« ${n.operator} 0 » : une donnée absente devient 0 ; écris « nicht gemessen » (ou marque la ligne « // garde:null-ok <raison> » si ce n'est pas un affichage)`);
    }
    if (n.type === "AssignmentExpression" && (n.operator === "??=" || n.operator === "||=") && n.right.type === "NumericLiteral" && n.right.value === 0 && !ausnahme(quelle, n.loc.start.line, "null-ok")) add(n.loc.start.line, "zero-invente", `« ${n.operator} 0 » : une donnée absente devient 0 ; écris « nicht gemessen »`);
  });
  for (const t of texte(baum)) {
    const w = t.wert;
    if (/<select\b/i.test(w)) add(t.zeile, "select", "« <select » dans un texte HTML : jamais de liste déroulante");
    if (/type\s*=\s*["']?(date|time|datetime-local|month|week)\b/i.test(w)) add(t.zeile, "date-time", "champ date/heure natif dans un texte HTML");
    if (t.attr === "style" || !OHNE_TEXTPRUEFUNG.test(t.attr || "")) {
      for (const m of w.matchAll(/(-?\d*\.?\d+)px\b/g)) if (Number(m[1]) !== 1) add(t.zeile, "px", `« ${m[0]} » : pas de px sauf 1px (rem, %, em)`);
      if (t.nachAusdruck && /^px\b/.test(w)) add(t.zeile, "px", "« ${…}px » : px calculé ; pas de px sauf 1px");
      if (/#000(?:000)?(?![0-9a-f])/i.test(w) || /rgba?\(\s*0\s*,\s*0\s*,\s*0\s*(\)|,\s*1(\.0*)?\s*\))/.test(w) || /^\s*black\s*$/i.test(w) || /:\s*black\b/i.test(w)) add(t.zeile, "noir", `« ${w.trim().slice(0, 40)} » : jamais de noir pur (crème et or)`);
    }
    if (OHNE_TEXTPRUEFUNG.test(t.attr || "")) continue;
    // « Std. », jamais « h »
    // REPRISE 15.12 : un IDENTIFIANT (snake_case, clé pointée : frist.objektiv.beleg_48h, netz.eskalation.aufgabe_24h) n'est pas une
    //  heure écrite — le nombre collé à une lettre, « _ » ou « . » est ignoré ; tout texte (tt(), JSX, title, aria-label) reste strict.
    if (/(?<![\w.])\d+(?:[.,]\d+)?\s?h(?=$|[\s.,;:!?)»"'/])/.test(w) || (t.nachAusdruck && /^\s?h(?=$|[\s.,;:!?)»"'/])/.test(w))) add(t.zeile, "std", `« ${w.trim().slice(0, 40)} » : l'heure s'écrit « Std. », jamais « h »`);
    if (/\bStd\b(?!\.)/.test(w)) add(t.zeile, "std", `« ${w.trim().slice(0, 40)} » : « Std. » avec son point`);
  }
  return out;
}
