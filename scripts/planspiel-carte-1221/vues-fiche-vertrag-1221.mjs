// L13 P-FICHE-VERTRAG · 21.12.2026 — captures avant / après (banc de la carte : carte-390.mjs --vues=vues-fiche-vertrag-1221.mjs
// --sortie=docs/plan-1217/compte3/captures-planspiel-fiche-vertrag-1221). La fiche est ouverte par la porte de la ville
// (PL_SEITE.oeffne(id, "was")), onglet « Was ist das? ». « avant » = la scène de la carte (clé AUS) ; « après » = + la clé et les
// clés de lecture notées AN en prod (données réelles : la scène n'a pas d'état du relais → « nicht gelesen »). DONNÉES INVENTÉES.
const fiche = (id) => async (p) => {
  await p.waitForFunction(() => !!(window.PL_SEITE && window.PL_SEITE.oeffne), null, { timeout: 60000 });
  await p.evaluate((i) => window.PL_SEITE.oeffne(i, "was", { vonKarte: true }), id);
  await p.waitForTimeout(1500);
  await p.evaluate(() => {   // seulement le défilement de la fiche (son conteneur), jamais la page
    const d = [...document.querySelectorAll(".pl-seite:not([hidden]) dt")].find((x) => x.textContent === "Stand"); if (!d) return;
    let c = d.parentElement; while (c && !(c.scrollHeight > c.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(c).overflowY))) c = c.parentElement;
    if (c) c.scrollTop += d.getBoundingClientRect().top - c.getBoundingClientRect().top - 24;
  });
  await p.waitForTimeout(500);
};
const AN = "an=planspiel:fiche_vertrag_1221,concept:v2_echte_daten_1217,concept:v2_vertrag_alle_1220";
const TXT = ".pl-seite:not([hidden])";
export const VUES = [
  { id: "avant-fiche-zeit", query: "p=chefin&alle=1", titel: "AVANT · Planspiel › fiche « Zeit » › Was ist das? (clé AUS)", tun: fiche("ort.zeit"), text: TXT },
  { id: "apres-fiche-zeit", query: `p=chefin&alle=1&${AN}`, titel: "APRÈS · Planspiel › fiche « Zeit » › Was ist das? › sous « Stand »", tun: fiche("ort.zeit"), text: TXT },
  { id: "avant-fiche-g4", query: "p=chefin&alle=1", titel: "AVANT · Planspiel › fiche gare 4 (clé AUS)", tun: fiche("g4"), text: TXT },
  { id: "apres-fiche-g4", query: `p=chefin&alle=1&${AN}`, titel: "APRÈS · Planspiel › fiche gare 4 › sous « Stand »", tun: fiche("g4"), text: TXT },
  { id: "apres-fiche-teil", query: `p=teamleiter&alle=1&${AN},concept:v2_teil_neuberechnung_1220`, titel: "APRÈS · autre profil du bureau, + Teil-Neuberechnung AN : fiche « Zeit »", tun: fiche("ort.zeit"), text: TXT },
];
