// Banc de parcours 073 — HARNAIS (pas un test) : rend la VRAIE fonction `KraftstoffView` de src/legacy/App.jsx.
// App.jsx ne l'exporte pas et cette fenêtre n'écrit aucun fichier existant : on lit le texte de la fonction (bornée par
// sa signature et la première accolade fermante en colonne 0), on le compile (transformWithOxc de Vite, JSX classique)
// et on l'exécute dans une portée où les vraies fonctions de la maison sont fournies (droits, dates, i18n, format) ;
// tout le reste (sous-écrans, icônes, calculs de route) est une ombre inerte. Ce qui est jugé — l'état des boutons et
// des champs, le mois proposé — est calculé par le code d'App.jsx lui-même.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { transformWithOxc } from "vite";
import { darfSchreiben, stammGruppeDarf } from "../../lib/roles.js";
import { monthKey, monthLabel, revDate, berlinTag } from "../../lib/dates.js";
import { wochenMonate } from "../../lib/bugs947/monatsgarde.js";
import { clean, euro } from "../../lib/format.js";
import { tt } from "../../i18n.js";
// RÉÉCRITURE DÉCLARÉE (M2.fautes-app, 12.11) : depuis HOTFIX-FLOTTE (11.11) le champ d'adresse lit aussi
// `darfBaustellenAdresseBearbeiten` (le droit) et `kastenKarte` (l'interrupteur baustelle_adresse_nur_param) ; absents
// de la portée, ils devenaient des ombres (undefined) et verrouillaient le champ pour TOUS — témoin F6 rouge à tort,
// et F6 QM vert à tort. On fournit les vraies fonctions de la maison. Aucune assertion des bancs changée.
import { darfBaustellenAdresseBearbeiten } from "../../modules/stammdaten/baustellenAdressen.js";
import { readFromKarte } from "../../data/backendFlag.js";

const QUELLE = fs.readFileSync(process.env.P073_APP || path.resolve(process.cwd(), "src/legacy/App.jsx"), "utf8");
function quelleVon(name) {
  const i = QUELLE.indexOf(`\nfunction ${name}(`);
  if (i < 0) throw new Error(`${name} introuvable dans App.jsx`);
  const j = QUELLE.indexOf("\n}\n", i);
  return QUELLE.slice(i + 1, j + 2);
}

const ombre = (name) => function Ombre(p) {
  if (p && typeof p === "object" && !Array.isArray(p) && ("children" in p || "t" in p))
    return React.createElement("div", { "data-ombre": name }, p.t || null, p.children || null);
  return undefined;
};

/** Rend KraftstoffView. `seg` : l'onglet ouvert au premier rendu (le premier useState du composant). */
export async function kraftstoffViewRendern({ drole, seg = "woche", data, fuelwk = {}, jetzt = null }) {
  const { code } = await transformWithOxc(quelleVon("KraftstoffView"), "KraftstoffView.jsx",
    { lang: "jsx", jsx: { runtime: "classic", pragma: "React.createElement", pragmaFrag: "React.Fragment" } });
  let n = 0;
  const useState = (init) => {
    const v = n++ === 0 && seg ? seg : (typeof init === "function" ? init() : init);
    return [v, () => {}];
  };
  const echt = {
    React, useState, useMemo: (f) => f(), useEffect: () => {}, useRef: (v) => ({ current: v }), useCallback: (f) => f,
    darfSchreiben, stammGruppeDarf, darfBaustellenAdresseBearbeiten, kastenKarte: readFromKarte, monthKey, monthLabel, revDate, wochenMonate, clean, euro, tt,
    allEinsaetze: (d) => d.__einsaetze || [], weekEinsaetze: () => [],
    JosanWahl: (p) => React.createElement("select", { "data-wert": p.value, className: p.className }, p.children),
    // 10.12 — bd391de374 (n°29, app:fix_tranche3_1208, AUS = hier) : le mois proposé se lit par ft3Monat(ft3()). Absents
    // de la portée, ils devenaient des ombres et le mois tombait à undefined. On fournit l'interrupteur à son défaut (AUS)
    // et ft3Monat tel que lib/fixTranche3_1208.js l'écrit (AUS : monthKey(new Date()) ; AN : le mois de Berlin), sur l'horloge du banc.
    ft3: () => false, ft3Monat: (an) => { const U = jetzt ? festeUhr(jetzt) : Date; return an ? berlinTag(new U()).slice(0, 7) : monthKey(new U()); },
    undefined: undefined, console, Math, String, Number, Object, Array, Date: jetzt ? festeUhr(jetzt) : Date, Map, Set, JSON,
    Promise, Boolean, isNaN, navigator: {}, window: {}, document: {},
  };
  const portee = new Proxy({}, {
    has: (_, k) => typeof k === "string",
    get: (_, k) => (k === Symbol.unscopables ? undefined : k in echt ? echt[k] : ombre(String(k))),
  });
  const KraftstoffView = new Function("__p", `with (__p) { ${code}\n return KraftstoffView; }`)(portee);
  return renderToStaticMarkup(React.createElement(KraftstoffView,
    { data, week: data.weeks[0] || null, fuelwk, setFuelwk: () => {}, toast: () => {}, drole, setStammdaten: () => {}, anfragen: [], onBeleg: () => {} }));
}

function festeUhr(iso) {
  const T = new Date(iso).getTime();
  return class extends Date { constructor(...a) { if (a.length) super(...a); else super(T); } static now() { return T; } };
}
