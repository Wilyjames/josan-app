// KOMM-DESIGN 08.11.2026 — CONVERSION AUTOMATIQUE de la maquette Team (ordre de le propriétaire, relayé par A) :
// personne ne réécrit l'écran à la main. Ce script :
//   1. ouvre p/team-app.html dans Chromium (la maquette se construit en JS : son HTML statique est vide,
//      le DOM rendu EST l'écran) à la taille de l'iframe de 10-Team en 1440×900 (1130×830, vue « Ganzes Team ») ;
//   2. lit le DOM rendu (le corps : .shell, puis les calques .pushes/.modal/.menu/.full) ;
//   3. le convertit nœud par nœud en JSX (class→className, style→objet, attributs SVG en camelCase,
//      booléens, textes en littéraux) — sans rien retirer ni ajouter ;
//   4. écrit un composant React qui rend ce JSX tel quel, sous #komm-maquette.
// Le JS de démo de team-app (simulation) n'est PAS repris. Remplacer les exemples par les données réelles
// se fait ensuite à la main, dans des commits séparés, d'après la carte des interactions de A.
// Usage : node scripts/maquette/team-app-jsx.mjs <dossier maquettes/kommunikation> > src/modules/dispoteam/komm/roh/TeamAppRoh.jsx
import "../sondes-garde/nur-vitest.cjs";   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
import { chromium } from "../lib/playwright-garde.mjs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const dossier = process.argv[2];
if (!dossier) { console.error("usage : team-app-jsx.mjs <maquettes/kommunikation>"); process.exit(2); }
const url = pathToFileURL(path.resolve(dossier, "p/team-app.html")).href;

const browser = await chromium.launch();
let jsx;
try {
  const page = await browser.newPage({ viewport: { width: 1130, height: 830 } });
  await page.goto(url);
  await page.waitForTimeout(1200);
  jsx = await page.evaluate(() => {
    const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"]);
    const UMBENENNEN = { class: "className", for: "htmlFor", tabindex: "tabIndex", readonly: "readOnly", maxlength: "maxLength", minlength: "minLength",
      autocomplete: "autoComplete", contenteditable: "contentEditable", colspan: "colSpan", rowspan: "rowSpan", crossorigin: "crossOrigin",
      "xlink:href": "xlinkHref", "xml:space": "xmlSpace", spellcheck: "spellCheck", enterkeyhint: "enterKeyHint", inputmode: "inputMode",
      novalidate: "noValidate", autofocus: "autoFocus", accesskey: "accessKey", srcset: "srcSet", datetime: "dateTime" };
    const BOOL = new Set(["hidden", "disabled", "readonly", "required", "multiple", "autofocus", "novalidate", "open"]);
    const kamel = (s) => s.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
    const lit = (s) => JSON.stringify(String(s));
    const styleObj = (css) => {
      const teile = [];
      // Découpe sur « ; » hors parenthèses (url(data:…;base64,…)).
      let tiefe = 0, akt = "";
      for (const ch of css) { if (ch === "(") tiefe++; if (ch === ")") tiefe--; if (ch === ";" && tiefe === 0) { teile.push(akt); akt = ""; } else akt += ch; }
      teile.push(akt);
      const paare = teile.map((t) => t.trim()).filter(Boolean).map((t) => { const i = t.indexOf(":"); return [t.slice(0, i).trim(), t.slice(i + 1).trim()]; })
        .map(([k, v]) => (k.startsWith("--") ? `${lit(k)}: ${lit(v)}` : `${kamel(k)}: ${lit(v)}`));
      return `{{ ${paare.join(", ")} }}`;
    };
    const attrs = (el) => {
      const aus = [];
      const svg = el instanceof SVGElement;
      for (const a of el.attributes) {
        const n = a.name;
        if (/^on/i.test(n)) continue;                          // aucun gestionnaire en ligne dans la maquette ; par sûreté
        if (n === "style") { aus.push(`style=${styleObj(a.value)}`); continue; }
        if (el.tagName === "TEXTAREA" && n === "value") continue;
        if ((el.tagName === "INPUT") && n === "value") { aus.push(`defaultValue=${lit(a.value)}`); continue; }
        if ((el.tagName === "INPUT") && n === "checked") { aus.push("defaultChecked"); continue; }
        if (el.tagName === "OPTION" && n === "selected") continue;
        if (BOOL.has(n)) { aus.push(UMBENENNEN[n] || n); continue; }
        let k = UMBENENNEN[n] || n;
        if (svg && !n.startsWith("data-") && !n.startsWith("aria-") && n.includes("-")) k = kamel(n);
        aus.push(`${k}=${lit(a.value)}`);
      }
      if (el.tagName === "SELECT") { const s = [...el.options].find((o) => o.hasAttribute("selected")); if (s) aus.push(`defaultValue=${lit(s.value)}`); }
      if (el.tagName === "TEXTAREA" && el.textContent) aus.push(`defaultValue=${lit(el.textContent)}`);
      return aus.length ? " " + aus.join(" ") : "";
    };
    const knoten = (n, tiefe) => {
      const ein = "  ".repeat(tiefe);
      if (n.nodeType === 3) {
        const t = n.textContent;
        if (!t.trim()) return t.length ? `${ein}{" "}` : "";
        return `${ein}{${lit(t)}}`;
      }
      if (n.nodeType !== 1) return "";
      const tag = n.localName;
      if (["script", "style", "link", "noscript"].includes(tag)) return "";
      const a = attrs(n);
      const kinder = tag === "textarea" ? [] : [...n.childNodes].map((c) => knoten(c, tiefe + 1)).filter(Boolean);
      if (VOID.has(tag) || !kinder.length) return `${ein}<${tag}${a} />`;
      return `${ein}<${tag}${a}>\n${kinder.join("\n")}\n${ein}</${tag}>`;
    };
    const teile = [...document.body.children].filter((e) => !["SCRIPT", "STYLE", "LINK"].includes(e.tagName));
    return teile.map((e) => knoten(e, 3)).filter(Boolean).join("\n");
  });
} finally { await browser.close(); }

process.stdout.write(`// ============================================================
//  GÉNÉRÉ par scripts/maquette/team-app-jsx.mjs depuis la maquette de le propriétaire
//  (coord/uebergabe, maquettes/kommunikation/p/team-app.html, DOM rendu à 1130×830).
//  CONVERSION BRUTE : ne pas éditer à la main — relancer le script. Les données de démo
//  de la maquette (MA-1 …) sont celles de la maquette ; elles seront remplacées par les
//  données réelles dans des commits séparés, d'après la carte des interactions.
// ============================================================
import "../kommMaquette.css";
import "../kommRahmen.css";

export default function TeamAppRoh() {
  return (
    <div className="komm-maquette" id="komm-maquette" data-anker="team.chat" data-quelle="maquette-roh">
${jsx}
    </div>
  );
}
`);
