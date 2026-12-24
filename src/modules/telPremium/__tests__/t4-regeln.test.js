// ============================================================
//  TEL-PREMIUM 1215 · T4 · FACHBEREICHE — le banc des règles (statique, sans réseau).
//  ① chaque règle vit dans @media (max-width: 40rem) et chaque sélecteur commence par html[data-tel-premium] ;
//  ② pas de px sauf 1px, pas de #000 ; ③ aucun sélecteur de paie ;
//  ④ chaque classe ciblée est EXCLUSIVE aux écrans métier : aucun fichier de paie (lohn/**, Abwesenheit,
//     Lohn*) ni aucun écran hors périmètre T4 ne l'emploie (les composants communs restent à T1).
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import postcss from "postcss";

const QUELLE = fs.readFileSync(new URL("../t4-fachbereiche.css", import.meta.url), "utf8");
const BAUM = postcss.parse(QUELLE);
const MEINE = new Set("kraftstoff ln fuhrpark material unterkunft fahrgemeinschaft projekte projektierung einsatzsteuerung autopilotPlanung autopilotRessourcen durchfuehrung bautagebuch dokumentation stammdaten statistik verwaltung abschluss anforderungen antraege arbeitsunfall erfahrung konto rechte papierkorb".split(" "));
const PAIE = /lohn|loehne|abwesenheit|azk|datev|lohnauto/i;

const regeln = [];
BAUM.walkRules((r) => regeln.push(r));

describe("T4 · règles de la couche", () => {
  it("la couche n'est pas vide", () => { expect(regeln.length).toBeGreaterThan(10); });
  it("① tout est dans @media (max-width: 40rem) et préfixé html[data-tel-premium]", () => {
    BAUM.each((n) => { if (n.type !== "comment") expect(n.type === "atrule" && n.name === "media" && n.params.replace(/\s+/g, " ") === "(max-width: 40rem)", String(n).slice(0, 80)).toBe(true); });
    for (const r of regeln) {
      expect(r.parent.type === "atrule" && r.parent.params.replace(/\s+/g, " ") === "(max-width: 40rem)").toBe(true);
      for (const s of r.selectors) expect(s.trim().startsWith("html[data-tel-premium] "), s.slice(0, 80)).toBe(true);
    }
  });
  it("② pas de px sauf 1px, pas de #000", () => {
    const ohne = QUELLE.replace(/\/\*[\s\S]*?\*\//g, "");
    expect(ohne.match(/(?<![0-9.])(?!1px)[0-9.]+px/g) || []).toEqual([]);
    expect(ohne.match(/(?<![0-9])0?\.?[0-9]*px/g)?.filter((x) => x !== "1px") || []).toEqual([]);
    expect(/#000(?![0-9a-f])|#000000/i.test(ohne)).toBe(false);
  });
  it("③ aucun sélecteur de paie", () => { for (const r of regeln) expect(PAIE.test(r.selector), r.selector.slice(0, 80)).toBe(false); });
  it("④ chaque classe ciblée n'est employée que par les écrans métier", () => {
    const ziel = new Set();
    for (const r of regeln) for (const m of r.selector.matchAll(/\.([a-z][a-z0-9-]*)/g)) ziel.add(m[1]);
    // C2-ROUGES-SUITE (21.12.2026) : fichiers hors des modules métier, montés DANS un écran métier et dessinés par sa feuille, nommés
    // un par un. wochenplanUnten1220.jsx (877553df3bb, fix:wochenplan_v2_unten_1220, en-tête l.2-8) : la section « Analyse der Woche »
    // est posée sous le planning du Wochenplan (einsatzsteuerung), ses blocs repliés reprennent les replis .dispo-falte* d'hier.
    // S6-PLANEN (23.12.2026) : planenSmart/planung/SatzAntwort.jsx, la réponse à une phrase, monté dans PlanungsPanel (einsatzsteuerung) seulement.
    const TEIL_DES_WOCHENPLANS = new Set(["modules/v2/ansicht/wochenplanUnten1220.jsx", "modules/planenSmart/planung/SatzAntwort.jsx", "modules/planenSmart/planung/HinweiseImPlan.jsx", "modules/planenSmart/planung/UnterkunftAntwort.jsx" /* A1 24.12 : dans PlanungsPanel seulement */]);
    const ERLAUBT_GEMEINSAM = new Set(["btn", "btn-prim", "btn-ghost", "btn-dark", "linkbtn", "sec-h"]); // nommées seulement sous une racine T4 (enfant ou :not)
    const wo = {};
    const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) { if (e.name !== "__tests__" && e.name !== "telPremium") walk(p); } else if (/\.jsx?$/.test(e.name)) {
      const rel = path.relative("src", p).split(path.sep); const mein = (rel[0] === "modules" && MEINE.has(rel[1]) && !PAIE.test(p)) || TEIL_DES_WOCHENPLANS.has(rel.join("/"));
      const t = fs.readFileSync(p, "utf8");
      for (const m of t.matchAll(/className=(?:"([^"]*)"|\{`([^`]*)`\}|\{"([^"]*)")/g)) for (const k of (m[1] || m[2] || m[3] || "").replace(/\$\{[^}]*\}/g, " ").split(/\s+/)) if (ziel.has(k) && !mein) (wo[k] ??= new Set()).add(rel.slice(0, 3).join("/"));
    } } };
    walk("src");
    const fremd = Object.entries(wo).filter(([k]) => !ERLAUBT_GEMEINSAM.has(k)).map(([k, s]) => `${k} ← ${[...s].join(", ")}`);
    expect(fremd).toEqual([]);
  });
});
