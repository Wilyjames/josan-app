// L3 P-V2-ZEIT-ORT · 21.12.2026 — les captures avant / après du lot (banc de la carte : carte-390.mjs --vues=vues-zeit-ort-1221.mjs
// --sortie=docs/plan-1217/compte3/captures-planspiel-v2-zeit-ort-1221). « avant » = la scène de la carte (clé AUS, absente) ;
// « après » = la même + planspiel:v2_zeit_ort_1221 AN et les clés de lecture que la carte note AN en prod (données réelles :
// dans la scène, rien n'est lu → « nicht gelesen » / « nicht gemessen »). DONNÉES INVENTÉES, aucune requête externe.
const ort = (id) => async (p) => {
  await p.waitForFunction(() => !!(window.PL_APP && window.PL_APP.innen), null, { timeout: 60000 }).catch(() => {});   // la couche des intérieurs arrive après la lecture des Stammdaten
  const ok = await p.evaluate((i) => { const g = document.querySelector(`.ps1215 .o[data-o="${i}"]`); if (!g) return false;
    for (const t of ["pointerdown", "pointerup"]) g.dispatchEvent(new PointerEvent(t, { bubbles: true, isPrimary: true })); g.dispatchEvent(new MouseEvent("click", { bubbles: true })); return true; }, id);
  if (!ok) throw new Error(`lieu ${id} introuvable`);
  await p.waitForTimeout(2500);
};
const teil = (t) => async (p) => {
  await ort("ort.zeit")(p);
  await p.waitForSelector(`[data-teil="${t}"]`, { timeout: 30000 });
  await p.evaluate((x) => document.querySelector(`[data-teil="${x}"]`).scrollIntoView({ block: "start" }), t);
  await p.waitForTimeout(800);
};
const AN = "an=planspiel:v2_zeit_ort_1221,concept:v2_echte_daten_1217,concept:v2_wissen_am_1220,concept:v2_vier_daten_basis_1220,concept:v2_variante_neu_1220,fix:v2_neubewerten_einheit_1220";
const AVANT = "p=chefin&alle=1", APRES = `p=chefin&alle=1&${AN}`;
const TXT = ".pli, .pl-innen, .pl-seite:not([hidden])";
export const VUES = [
  { id: "avant-19-zeit", query: AVANT, titel: "AVANT · Planspiel › Karte › « Zeit » (clé AUS : la fiche d'hier)", tun: ort("ort.zeit"), text: TXT },
  { id: "apres-zeit-oben", query: APRES, titel: "APRÈS · Planspiel › Karte › « Zeit » › intérieur (haut)", tun: ort("ort.zeit"), text: TXT },
  { id: "apres-2-3", query: APRES, titel: "APRÈS · §2.3 Fehlende Personentage und offene Stellen", tun: teil("2.3"), text: '[data-teil="2.3"]' },
  { id: "apres-13-2-13-4-13-5", query: APRES, titel: "APRÈS · §13.2 / §13.4 / §13.5 Bezugszeit, vier Daten, Prognose gegen Ist", tun: teil("13.2-13.4-13.5"), text: '[data-teil="13.2-13.4-13.5"]' },
  { id: "apres-13-6", query: APRES, titel: "APRÈS · §13.6 Folgewoche, Variante ursprünglich / neu berechnet", tun: teil("13.6"), text: '[data-teil="13.6"]' },
  { id: "apres-16-8", query: APRES, titel: "APRÈS · §16.8 Neu rechnen oder neue Zustimmung", tun: teil("16.8"), text: '[data-teil="16.8"]' },
  { id: "apres-objekte", query: APRES, titel: "APRÈS · « Alle Objekte des Orts „Zeit“ » : l'intérieur d'hier, gardé", tun: async (p) => { await ort("ort.zeit")(p); await p.click('[data-geste="zeitort-objekte"]'); await p.waitForTimeout(2500); }, text: TXT },
  { id: "apres-andere-profil", query: `p=teamleiter&alle=1&${AN}`, titel: "APRÈS · profil hors Leitung : la fiche d'hier", tun: ort("ort.zeit"), text: TXT },
];
