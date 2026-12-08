// Banc ma-audit-fix-1208 — un morceau d'App.jsx (legacy) exécuté TEL QU'IL EST ÉCRIT, avec ses dépendances
// injectées : on découpe le texte entre deux repères, et on l'évalue dans une portée (`with`) qui ne connaît
// QUE ce que le banc lui donne (plus les globales du langage). Une dépendance oubliée lève, elle ne se tait pas.
import { readFileSync } from "node:fs";

export const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");

/** Le texte entre `debut` (inclus) et `fin` (exclu), à partir de la première occurrence de `debut`. */
export function ausschnitt(debut, fin, quelle = APP) {
  const a = quelle.indexOf(debut);
  if (a < 0) throw new Error("repère introuvable : " + debut);
  const b = quelle.indexOf(fin, a + debut.length);
  if (b < 0) throw new Error("repère de fin introuvable : " + fin);
  return quelle.slice(a, b);
}

/** Évalue `ausdruck` (une expression JS) dans la portée `deps`. */
export function auswerten(ausdruck, deps) {
  const scope = new Proxy(deps, {
    has: () => true,
    get(t, k) {
      if (k === Symbol.unscopables) return undefined;
      if (k in t) return t[k];
      if (k in globalThis) return globalThis[k];
      throw new ReferenceError("dépendance non fournie au banc : " + String(k));
    },
  });
  // eslint-disable-next-line no-new-func
  return new Function("scope", "with (scope) { return (" + ausdruck + "); }")(scope);
}

/** La porte d'Antrag du Mitarbeiter (`submit`), telle qu'App.jsx l'écrit. */
export function submitAusApp(deps) {
  const roh = ausschnitt("const submit=async(typ,payload)=>{", "\n  const bd=geburtstagHeute(");
  const ausdruck = roh.replace(/^const submit=/, "").trim().replace(/;$/, "");
  return auswerten(ausdruck, deps);
}
