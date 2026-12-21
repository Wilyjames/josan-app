// K-PS-STADT (L15) · 21.12.2026 — les vues capturées : avant (clé planspiel:v2_stadt_echt_1221 AUS) / après (AN) de chaque
// partie (§7.5, §7.7, §7.9, §9.1, §9.2, §9.3, §9.4, §9.6, §17.2), dans l'HÔTE RÉEL du Planspiel (mitPlanspiel, onglet Planspiel).
// `tun(page)` y mène et LÈVE si la partie n'est pas là (ok:false dans texte-*.json). Semaine du banc : INVENTÉE (?stand=banc).
const KEY = "planspiel:v2_stadt_echt_1221";
export const AVANT = "p=chefin&alle=1&stand=banc";
export const APRES = `p=chefin&alle=1&stand=banc&an=${KEY}&aus=concept:v2_ecran_stadt_1217`;
export const NICHT_GELESEN = `p=chefin&alle=1&an=${KEY}&aus=concept:v2_ecran_stadt_1217,concept:v2_echte_daten_1217`;

const hin = async (p, sel) => { await p.waitForSelector(sel, { timeout: 60000 }); await p.evaluate((s) => document.querySelector(s).scrollIntoView({ block: "start" }), sel); await p.waitForTimeout(800); };
const muss = async (p, sel) => { const n = await p.$$eval(sel, (e) => e.length); if (!n) throw new Error(`absent : ${sel}`); return n; };
/** Point 4 (COORD3) : aucune date ISO dans la couche réelle (TT.MM.JJJJ). */
const ohneIso = async (p) => { const t = await p.$eval('[data-anker="v2.stadt.echt"]', (e) => e.innerText); const m = /\b\d{4}-\d{2}-\d{2}\b/.exec(t); if (m) throw new Error(`date ISO visible : ${m[0]}`); return "aucune date ISO"; };
const geste = (g) => async (p) => { await hin(p, '[data-anker="v2.stadt.echt"]'); await p.click(`[data-geste="${g}"]`); await p.waitForTimeout(2500); };

const avant = async (p) => {
  await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight)); await p.waitForTimeout(800);
  const n = await p.$$eval('[data-anker="v2.stadt"], [data-anker="v2.stadt.echt"]', (e) => e.length);
  if (n) throw new Error("la couche est là sans la clé");
  return "aucune couche V2 sous la ville (clé AUS)";
};

const mitIso = (v) => (v.id.startsWith("apres") ? { ...v, tun: async (p) => { const n = (await v.tun(p)) || ""; return `${n} ${await ohneIso(p)}`.trim(); } } : v);
const ROH = [
  { id: "avant-unter-der-stadt", query: AVANT, titel: "AVANT (toutes les parties) : Planspiel, sous la ville, clé AUS : pas de couche V2", tun: avant },
  { id: "apres-7.5-verdikte", query: APRES, titel: "APRÈS §7.5 : sous la ville › « Verdikte dieser Woche » › un verdict touché : Grund und Quellen", text: '[data-anker="v2.stadt.echt"]',
    tun: async (p) => { await hin(p, '[data-anker="v2.stadt.echt"]'); await muss(p, '[data-teil="7.5"] [data-gelesen="ja"]'); await p.click('[data-anker="v2.stadt.echt"] button.v2e-vd'); await p.waitForTimeout(800); await muss(p, '[data-anker="v2.stadt.echt"] [data-verdikt]'); return "verdict ouvert"; } },
  { id: "apres-7.7-17.2-zwei-baustellen", query: APRES, titel: "APRÈS §7.7, §17.2 : sous la ville › Was wäre, wenn? › « Zwei Baustellen, ein Mitarbeiter » › Durchspielen", text: '[data-anker="v2.stadt.echt"]',
    tun: async (p) => { await geste("v2-stadt-echt-dossier")(p); await hin(p, '[data-anker="v2.stadt.echt.dossier"]'); await muss(p, '[data-anker="v2.stadt.echt.dossier"] [data-anker="v2.dossier.172"]'); } },
  { id: "apres-9.1-9.3-krise", query: APRES, titel: "APRÈS §9.1, §9.2, §9.3 : sous la ville › Was wäre, wenn? › « Krise auf der echten Woche » › Durchspielen", text: '[data-anker="v2.stadt.echt"]',
    tun: async (p) => { await geste("v2-stadt-echt-krise")(p); await hin(p, '[data-teil="9.1 9.2 9.3"]'); await muss(p, '[data-teil="9.1 9.2 9.3"] [data-anker="v2.krise"]'); } },
  { id: "apres-7.9-nachweis", query: APRES, titel: "APRÈS §7.9 : « Krise auf der echten Woche » › en dessous : Machbarkeitsnachweis", text: '[data-teil="7.9"]',
    tun: async (p) => { await geste("v2-stadt-echt-krise")(p); await hin(p, '[data-teil="7.9"]'); await p.waitForTimeout(1500); await muss(p, '[data-teil="7.9"] .v2e'); } },
  { id: "apres-9.4-9.6-1640", query: APRES, titel: "APRÈS §9.4, §9.6 : sous la ville › Was wäre, wenn? › « 16:40 auf einem echten Entscheidungsdossier »", text: '[data-anker="v2.stadt.echt"]',
    tun: async (p) => { await geste("v2-stadt-echt-1640")(p); await hin(p, '[data-anker="v2.stadt.echt.1640"]'); await muss(p, '[data-anker="v2.stadt.echt.1640"] [data-anker="v2.krise.echt.1640"]'); } },
  { id: "apres-nicht-gelesen", query: NICHT_GELESEN, titel: "APRÈS, lecture des données réelles AUS : chaque partie dit « nicht gelesen » (jamais A · B · C)", text: '[data-anker="v2.stadt.echt"]',
    tun: async (p) => { await geste("v2-stadt-echt-krise")(p); await hin(p, '[data-anker="v2.stadt.echt"]'); await muss(p, '[data-gelesen="nein"]'); const t = await p.$eval('[data-anker="v2.stadt.echt"]', (e) => e.innerText); if (/erfunden|A · B · C/.test(t)) throw new Error("copie visible"); } },
];
export const VUES = ROH.map(mitIso);
