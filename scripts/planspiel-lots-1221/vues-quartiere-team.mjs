// L7 P-V2-QUARTIERE-TEAM — les vues capturées. AVANT = la scène (clé du lot absente) ; APRÈS = clé du lot AN.
// Clés des parties montées simulées AN (team_unterkunft AN, ordre n°109 ; vertrag_prioritaet AN, ordre n°135 ; ressourcen AN ;
// team_ecran : état non lu). Les deux séries reçoivent l'état INVENTÉ des bancs V2 (?stand=echt, KW 51/2026).
const K = "planspiel:v2_quartiere_team_1221";
const ECRANS = "planspiel:quartiere_echt_1218,concept:v2_echte_daten_1217,concept:v2_team_ecran_1219,concept:v2_team_unterkunft_1219,concept:v2_vertrag_prioritaet_1220,concept:v2_ressourcen_1216";
const VOR = `p=chefin&alle=1&stand=echt&an=${ECRANS}`, NACH = `${VOR},${K}`;
const quartiere = async (p) => {
  await p.waitForFunction(() => !!(window.PL_APP && window.PL_APP.innen), null, { timeout: 90000 });
  await p.waitForSelector("[data-quartiere]", { timeout: 60000 });
  await p.click("[data-quartiere]");
  await p.waitForTimeout(3500);
};
const zu = (sel) => async (p) => { await p.waitForSelector(sel, { timeout: 30000 }); await p.evaluate((s) => document.querySelector(s).scrollIntoView({ block: "start" }), sel); await p.waitForTimeout(800); };
const kette = (...f) => async (p) => { for (const x of f) await x(p); await ohneBetrag(p); };
// règle des captures (carte K-PLANSPIEL-CARTE) : aucun montant à l'écran capturé ni dans texte.json — une ligne qui porte « € » est
// remplacée, dans la page capturée seulement, par « Betrag in der Aufnahme ausgeblendet » (la carte de l'app l'affiche telle quelle)
const ohneBetrag = async (p) => { await p.evaluate(() => { for (const e of document.querySelectorAll("[data-pq-team] *")) if (!e.children.length && /€/.test(e.textContent || "")) e.textContent = "Betrag in der Aufnahme ausgeblendet"; }); };
const waehlen = async (p) => {   // ① deux personnes choisies dans la carte Neue Baustelle
  const b = await p.$$("[data-pq-team] [data-v2-team-wahl] button");
  for (const x of b.slice(0, 2)) { await x.click(); await p.waitForTimeout(300); }
  await p.waitForTimeout(800);
};
const PRUEF = () => ({ block: !!document.querySelector("[data-pq-team]"), team: !!document.querySelector("[data-pq-team] [data-v2-team-ecran]"),
  personen: document.querySelectorAll("[data-pq-team] [data-v2-team-wahl] button").length, gewaehlt: document.querySelectorAll('[data-pq-team] [data-v2-team-wahl] button[aria-pressed="true"]').length,
  posten: document.querySelectorAll('[data-pq-team] [data-teil="posten"] .pq-zeile').length, schichten: document.querySelectorAll('[data-pq-team] [data-teil="ressourcen"] .pq-liste:not([data-pq-doppelt]) > .pq-zeile').length,
  doppelt: document.querySelectorAll("[data-pq-team] ul[data-pq-doppelt] > li").length, aus: [...document.querySelectorAll("[data-pq-team] [data-aus]")].map((e) => e.getAttribute("data-aus")) });
const T = ".pli";
export const VUES = [
  { id: "vorher-quartiere", query: VOR, titel: "AVANT (clé AUS) : en-tête › « Quartiere » — les six tuiles d'hier", tun: kette(quartiere), text: T, pruef: PRUEF },
  { id: "nachher-oben", query: NACH, titel: "APRÈS : « Quartiere » à l'ouverture — les tuiles d'hier et le bouton « Team · Posten · Ressourcen ↓ »", tun: kette(quartiere), text: T, pruef: PRUEF },
  { id: "nachher-3.2-7.2-team", query: NACH, titel: "APRÈS : « Quartiere » › Neue Baustelle : deux personnes choisies, équipe complète ?, nuits (§3.2 essais 2 et 3, §7.2)", tun: kette(quartiere, zu('[data-pq-team] [data-teil="team"]'), waehlen), text: T, pruef: PRUEF },
  { id: "nachher-3.2-naechte", query: NACH, titel: "APRÈS : « Quartiere » › Neue Baustelle : la suite de la carte (nuits par personne)", tun: kette(quartiere, zu('[data-pq-team] [data-teil="team"]'), waehlen, zu("[data-pq-team] [data-v2-team-ecran] > :last-child")), text: T, pruef: PRUEF },
  { id: "nachher-7.6-posten", query: NACH, titel: "APRÈS : « Quartiere » › Posten nach vertraglicher Priorität (§7.6)", tun: kette(quartiere, zu('[data-pq-team] [data-teil="posten"]')), text: T, pruef: PRUEF },
  { id: "nachher-7.8-ressourcen", query: NACH, titel: "APRÈS : « Quartiere » › Bett, Material, Fahrzeug je Schicht et double retrait (§7.8)", tun: kette(quartiere, zu('[data-pq-team] [data-teil="ressourcen"]')), text: T, pruef: PRUEF },
  { id: "nachher-sprung", query: NACH, titel: "APRÈS : le bouton « Team · Posten · Ressourcen ↓ » mène au bloc", tun: kette(quartiere, async (p) => { await p.click('[data-geste="planspiel-quartiere-team"]'); await p.waitForTimeout(1200); }), text: T, pruef: PRUEF },
];
