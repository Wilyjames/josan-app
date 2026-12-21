// L14 P-V2-PRAEFERENZEN — les vues capturées. AVANT = le bloc du lot L7 (clé du lot absente) ; APRÈS = clé du lot AN.
// Clés : L7 AN (le bloc), concept:v2_praeferenzen_1220 AN (lot 22, AN en prod) ; état INVENTÉ des bancs V2 (?stand=echt) + Fuhrpark et
// Material inventés et les trois fonctions du lot 22 EN MÉMOIRE (?praef=attrappe : rien ne sort de la page).
const K = "planspiel:v2_praeferenzen_1221";
const ECRANS = "planspiel:quartiere_echt_1218,concept:v2_echte_daten_1217,concept:v2_team_ecran_1219,concept:v2_team_unterkunft_1219,concept:v2_vertrag_prioritaet_1220,concept:v2_ressourcen_1216,planspiel:v2_quartiere_team_1221,concept:v2_praeferenzen_1220";
const VOR = `p=chefin&alle=1&stand=echt&praef=attrappe&an=${ECRANS}`, NACH = `${VOR},${K}`;
const quartiere = async (p) => {
  await p.waitForFunction(() => !!(window.PL_APP && window.PL_APP.innen), null, { timeout: 90000 });
  await p.waitForSelector("[data-quartiere]", { timeout: 60000 });
  await p.click("[data-quartiere]");
  await p.waitForTimeout(3500);
};
const zu = (sel) => async (p) => { await p.waitForSelector(sel, { timeout: 30000 }); await p.evaluate((s) => document.querySelector(s).scrollIntoView({ block: "start" }), sel); await p.waitForTimeout(800); };
const TEIL = '[data-pq-team] [data-teil="praeferenzen"]';
const knopf = (sel, text) => async (p) => { const b = p.locator(`${TEIL} ${sel}`, { hasText: text }).first(); await b.click(); await p.waitForTimeout(700); };
const merken = async (p) => { await p.click(`${TEIL} [data-geste="planspiel-praeferenz-merken"]`); await p.waitForTimeout(1500); };
const fahrzeug = [knopf('[data-art="fahrzeug"]', ""), knopf("[data-pq-kandidaten] button", "FZ-01"), merken];
const buero = [knopf('[data-art="buero"]', ""), knopf("[data-pq-kandidaten] button", ""), knopf("[data-pq-bereich] button:nth-child(2)", ""), merken];
const kette = (...f) => async (p) => { for (const x of f.flat()) await x(p); await ohneBetrag(p); };
const ohneBetrag = async (p) => { await p.evaluate(() => { for (const e of document.querySelectorAll("[data-pq-team] *")) if (!e.children.length && /€/.test(e.textContent || "")) e.textContent = "Betrag in der Aufnahme ausgeblendet"; }); };
const PRUEF = () => ({ teil: !!document.querySelector('[data-pq-team] [data-teil="praeferenzen"]'), arten: [...document.querySelectorAll('[data-teil="praeferenzen"] [data-art]')].map((e) => e.getAttribute("data-art")),
  kandidaten: document.querySelectorAll('[data-teil="praeferenzen"] [data-pq-kandidaten] button').length, zeilen: document.querySelectorAll('[data-teil="praeferenzen"] [data-pq-praef] li').length,
  meldung: (document.querySelector('[data-teil="praeferenzen"] [data-ton]') || {}).textContent || "", gespeichert: typeof window.PL_PRAEF === "function" ? window.PL_PRAEF().map((z) => `${z.art}:${z.ressource_id}:${z.baustelle || "überall"}`) : null,
  aus: [...document.querySelectorAll("[data-pq-team] [data-aus]")].map((e) => e.getAttribute("data-aus")) });
const T = ".pli";
export const VUES = [
  { id: "vorher-quartiere-block", query: VOR, titel: "AVANT (clé AUS) : « Quartiere » › le bloc du lot L7 — trois parties, pas de Vorlieben", tun: kette(quartiere, zu('[data-pq-team] [data-teil="ressourcen"]')), text: T, pruef: PRUEF },
  { id: "nachher-7.3-leer", query: NACH, titel: "APRÈS : « Quartiere » › ④ Vorlieben (nur bei Gleichstand) — rien d'enregistré, la règle du départage", tun: kette(quartiere, zu(TEIL)), text: T, pruef: PRUEF },
  { id: "nachher-7.3-fahrzeug-wahl", query: NACH, titel: "APRÈS : ④ › Fahrzeug › FZ-01 choisi, « überall » (avant « Als Vorliebe merken »)", tun: kette(quartiere, zu(TEIL), knopf('[data-art="fahrzeug"]', ""), knopf("[data-pq-kandidaten] button", "FZ-01"), zu(`${TEIL} [data-pq-bereich]`)), text: T, pruef: PRUEF },
  { id: "nachher-7.3-gemerkt", query: NACH, titel: "APRÈS : ④ › « Als Vorliebe merken » : Fahrzeug FZ-01 überall, puis Büro (une personne) pour la première Baustelle de la semaine — enregistrés et relus", tun: kette(quartiere, zu(TEIL), fahrzeug, buero, zu(`${TEIL} [data-pq-praef]`)), text: T, pruef: PRUEF },
  { id: "nachher-7.3-entfernt", query: NACH, titel: "APRÈS : ④ › « Entfernen » sur la première Vorliebe : retirée et relue", tun: kette(quartiere, zu(TEIL), fahrzeug, buero, knopf('[data-geste="planspiel-praeferenz-loeschen"]', ""), zu(`${TEIL} [data-pq-praef]`)), text: T, pruef: PRUEF },
  { id: "nachher-7.3-material", query: NACH, titel: "APRÈS : ④ › Material : les articles de la semaine (Projekt n'est pas proposé)", tun: kette(quartiere, zu(TEIL), knopf('[data-art="material"]', ""), zu(`${TEIL} [data-pq-kandidaten]`)), text: T, pruef: PRUEF },
];
