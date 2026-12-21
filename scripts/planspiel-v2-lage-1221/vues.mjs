// PLANSPIEL · LAGE 1221 — les vues capturées : pour chaque partie, AVANT (clé planspiel:v2_lage_1221 AUS, mêmes autres clés)
// et APRÈS (clé AN). Les clés des écrans montés sont simulées AN dans les deux cas (la Lage de Mein Zwilling « hors Planspiel »).
// `pruef` : ce que le banc relève dans la page (la partie est-elle là ?), écrit dans texte.json.
const TEIL_SCHALTER = ["zwilling:leitstand_voll_1213", "concept:v2_ecran_lage_1217", "concept:v2_ecran_lage_voll_1218", "concept:v2_fuenf_fragen_1220",
  "fix:v2_lage_drei_gesten_1220", "concept:v2_warum_1218", "fix:v2_rot_datum_1220", "concept:v2_ordnung_regel_1220", "concept:v2_antwort_ecran_1220",
  "concept:v2_ecran_dossier_1217", "concept:v2_sicht_kanal_1220", "concept:v2_vertrag_felder_1220", "concept:v2_rueckkehr_ecran_1220",
  "concept:v2_basis_auftrag_1220", "concept:v2_dossier_statistik_1220", "concept:v2_ablaeufe_dossier_1220", "concept:v2_echte_daten_1217"];
const LAGE = "planspiel:v2_lage_1221";
const q = (an, kopie) => `p=chefin&alle=1&an=${encodeURIComponent([...TEIL_SCHALTER, ...(an ? [LAGE] : [])].join(","))}${kopie ? "&aus=concept:v2_echte_daten_1217" : ""}`;

const unterStadt = async (p) => { await p.waitForSelector(".ps-pult h3", { timeout: 60000 }).catch(() => {}); await p.waitForTimeout(1500); await p.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)); await p.waitForTimeout(800); };   // AVANT : le bas de la page, sous le Steuerpult (pas de section « Lage »)
const zu = (sel) => async (p) => { await p.waitForSelector(sel, { timeout: 30000 }); await p.evaluate((s) => document.querySelector(s).scrollIntoView({ block: "start" }), sel); await p.waitForTimeout(800); };
const lageAuf = (reiter) => async (p) => {
  await p.waitForSelector(".ps-lage", { timeout: 60000 });
  await p.click('[data-geste="planspiel-lage-oeffnen"]'); await p.waitForTimeout(400);
  await p.click(`[data-lage-reiter="${reiter}"]`); await p.waitForTimeout(3500);
};
const klick = async (p, sel) => { const b = await p.$(sel); if (!b) return `kein Knopf ${sel}`; if (await b.isDisabled()) return `Knopf ${sel} gesperrt (nicht gelesen)`; await b.click(); await p.waitForTimeout(1200); return ""; };
const da = (sel) => new Function(`return { da: !!document.querySelector(${JSON.stringify(sel)}), lage: !!document.querySelector(".ps-lage") };`);

const TEILE = [
  { par: "1.1", name: "fuenf-fragen", nach: async (p) => { await lageAuf("lage")(p); await zu("[data-v2l-fragen]")(p); }, sel: "[data-v2l-fragen]" },
  { par: "2.1", name: "ablaeufe-dossier", nach: async (p) => { await lageAuf("ablaeufe")(p); await zu('[data-lage-inhalt="ablaeufe"]')(p); }, sel: '[data-cockpit="ablaeufe-dossier"]' },
  { par: "2.2", name: "drei-gesten", kopie: true, nach: async (p) => { await lageAuf("lage")(p); await zu('[data-geste="v2l-offen"]')(p); return klick(p, '[data-geste="v2l-ueberfaellig"]'); }, sel: '[data-geste="v2l-ueberfaellig"]' },
  { par: "5.2", name: "warum", kopie: true, nach: async (p) => { await lageAuf("lage")(p); await zu(".v2l-volet")(p); await p.evaluate(() => { const d = document.querySelector(".v2l-volet details"); if (d) d.open = true; }); }, sel: ".v2l-volet details" },
  { par: "6.5", name: "regelkreis", nach: async (p) => { await lageAuf("regelkreis")(p); await zu('[data-lage-inhalt="regelkreis"]')(p); }, sel: '[data-anker="zwilling.regelkreis"]' },
  { par: "7.4", name: "antwort", kopie: true, nach: async (p) => { await lageAuf("lage")(p); await zu(".v2l-volet")(p); const n = await klick(p, '[data-geste="v2l-varianten"]'); await p.waitForTimeout(1500); await p.evaluate(() => { const x = document.querySelector(".ps-lage [data-antwort-leer], .ps-lage [data-antwort-person], .ps-lage [data-nicht-gelesen]") || document.querySelector('.ps-lage [data-geste="v2l-varianten"]'); if (x) x.scrollIntoView({ block: "start" }); }); return n + (await p.evaluate(() => (document.querySelector(".ps-lage [data-antwort-leer], .ps-lage [data-antwort-person], .ps-lage [data-nicht-gelesen]") ? " Antwort sichtbar" : " Antwort nicht sichtbar: Dossier der Kopie (Antwort nur mit echten Einsätzen)"))); }, sel: '[data-geste="v2l-varianten"]' },
  { par: "10.2", name: "leitstand", nach: async (p) => { await lageAuf("lage")(p); await zu('[data-anker="v2.lage.voll"]')(p); }, sel: '[data-anker="v2.lage.voll"] .v2l-seg' },
  { par: "16.2", name: "vertrag-felder", nach: async (p) => { await lageAuf("lage")(p); await p.evaluate(() => { const d = document.querySelector("[data-v2l-experte]"); if (d) d.open = true; }); await zu("[data-v2l-experte]")(p); }, sel: "[data-v2l-experte]" },
  { par: "19.1", name: "basis", nach: async (p) => { await lageAuf("lage")(p); await zu(".v2l-kz")(p); }, sel: ".v2l-kz" },
];

export const VUES = TEILE.flatMap((t) => {
  const id = `${t.par.replace(".", "-")}-${t.name}`;
  return [
    { id: `${id}-vorher`, query: q(false, t.kopie), titel: `§${t.par} AVANT (clé AUS) : sous la ville du Planspiel`, tun: unterStadt, pruef: da(t.sel) },
    { id: `${id}-nachher`, query: q(true, t.kopie), titel: `§${t.par} APRÈS (clé AN) : Planspiel › sous la ville › Lage`, tun: t.nach, pruef: da(t.sel), text: ".ps-lage" },
  ];
});
