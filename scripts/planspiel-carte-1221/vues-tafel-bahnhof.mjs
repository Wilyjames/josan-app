// L2 P-V2-TAFEL-BAHNHOF · 21.12.2026 (C3) — les vues capturées du lot (banc carte-390.mjs --lot=tafel-bahnhof).
// « avant » : clé planspiel:v2_tafel_bahnhof_1221 AUS (Planspiel d'hier) ; « apres-* » : clé AN + les clés des parties simulées AN.
const KEY = "planspiel:v2_tafel_bahnhof_1221";
const TEILE = ["concept:v2_messwert_art_1220", "concept:v2_gewinn_marginal_1220", "concept:v2_verlust_korrektur_1220", "hotfix:wirkung_datum_1215", "concept:v2_distinkt_klick_1220", "concept:v2_beleg_stand_1220", "concept:v2_ressourcen_1219"];
const AN = `p=chefin&alle=1&an=${[KEY, ...TEILE].join(",")}`;
const AUS = `p=chefin&alle=1&an=${TEILE.join(",")}`;
// le moteur des intérieurs (PL_APP.innen) est posé après la première lecture : on l'attend (sinon le clic ouvre la fiche d'hier)
const ort = (id) => async (p) => {
  await p.waitForFunction(() => !!(window.PL_APP && window.PL_APP.innen), null, { timeout: 60000 }).catch(() => {});
  const ok = await p.evaluate((i) => { const g = document.querySelector(`.ps1215 .o[data-o="${i}"]`); if (!g) return false;
    for (const t of ["pointerdown", "pointerup"]) g.dispatchEvent(new PointerEvent(t, { bubbles: true, isPrimary: true })); g.dispatchEvent(new MouseEvent("click", { bubbles: true })); return true; }, id);
  if (!ok) throw new Error(`lieu ${id} introuvable`);
  await p.waitForTimeout(2500);
};
// une partie : la gare ouverte, la Tafel dépliée, la vue descend sur le bloc de la partie ; rend ce que la ligne de la partie dit
const teil = (gare, sel) => async (p) => {
  await ort(gare)(p);
  await p.waitForSelector(".pli-v2tafel", { timeout: 30000 });
  await p.evaluate(() => { for (const d of document.querySelectorAll(".pli-v2tafel details")) d.open = true; });
  await p.waitForTimeout(600);
  const r = await p.evaluate((l) => { const x = l.split(" || ").map((s) => document.querySelector(s)).find(Boolean); if (!x) return null; x.scrollIntoView({ block: "start" }); return (x.innerText || "").replace(/\s+/g, " ").slice(0, 160); }, sel);
  if (r == null) throw new Error(`partie ${sel} absente`);
  await p.waitForTimeout(500);
  return r;
};
const T = ".pli, .pl-innen, .pl-seite:not([hidden])";
export const VUES = [
  { id: "avant-g4", query: AUS, titel: "AUS · Planspiel › Karte › gare 4 (Planspiel d'hier, aucune Tafel)", tun: ort("g4"), text: T },
  { id: "avant-g6", query: AUS, titel: "AUS · Planspiel › Karte › gare 6", tun: ort("g6"), text: T },
  { id: "apres-g4-teile", query: AN, titel: "AN · gare 4 › « Tafel V2 dieses Bahnhofs » : la liste des parties", tun: teil("g4", ".pli-v2tafel"), text: ".pli-v2tafel" },
  { id: "apres-6.4", query: AN, titel: "AN · gare 4 › §6.4 Kennzahlen mit Zähler und Nenner, Verlust und Korrekturen", tun: teil("g4", '[data-v2t-alle] || [data-teil-block="6.2 6.3 6.4 6.7"]'), text: ".pli-v2tafel" },
  { id: "apres-6.2", query: AN, titel: "AN · gare 4 › §6.2 Art jedes Werts / Wie belastbar", tun: teil("g4", "[data-v2t-art] || [data-v2tafel-hinweis=\"6.2\"] || [data-v2t-achsen] || [data-teil-block=\"6.2 6.3 6.4 6.7\"] || [data-teil-block=\"6.2 6.3 6.4 6.7\"]"), text: ".pli-v2tafel" },
  { id: "apres-6.3", query: AN, titel: "AN · gare 4 › §6.3 Gewinn je Maßnahme", tun: teil("g4", "[data-v2t-gewinn] || [data-v2tafel-hinweis=\"6.3\"] || [data-teil-block=\"6.2 6.3 6.4 6.7\"] || [data-teil-block=\"6.2 6.3 6.4 6.7\"]"), text: ".pli-v2tafel" },
  { id: "apres-6.7", query: AN, titel: "AN · gare 4 › §6.7 Bedrohte Stunden, jede nur einmal", tun: teil("g4", "[data-v2t-distinkt] || [data-v2tafel-hinweis=\"6.7\"] || [data-teil-block=\"6.2 6.3 6.4 6.7\"]"), text: ".pli-v2tafel" },
  { id: "apres-6.6", query: AN, titel: "AN · gare 4 › §6.6 Zwei Kennzahlen abgleichen", tun: teil("g4", '[data-teil-titel="6.6"]'), text: ".pli-v2tafel" },
  { id: "apres-4.2", query: AN, titel: "AN · gare 5 › §4.2 Belege und Nachweis", tun: teil("g5", '[data-teil-titel="4.2"]'), text: ".pli-v2tafel" },
  { id: "apres-g6", query: AN, titel: "AN · gare 6 (paie-1) › « nur sichtbar »", tun: teil("g6", ".pli-v2tafel"), text: ".pli-v2tafel" },
];
