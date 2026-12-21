// L8 P-V2-KANAL-ORT · 21.12.2026 (C3) — les vues capturées du lot (banc carte-390.mjs --lot=kanal-ort).
// « avant » : clé planspiel:v2_kanal_ort_1221 AUS (Planspiel d'hier) ; « apres-* » : clé AN + les clés de la partie simulées AN.
const KEY = "planspiel:v2_kanal_ort_1221";
const TEILE = ["concept:v2_tausch_verlauf_1220", "concept:v2_tausch_echt_1219", "concept:v2_erinnerung_sofort_1218"];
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
const teil = (sel) => async (p) => {
  await ort("ort.kanal")(p);
  await p.waitForSelector(".pli-v2kanal", { timeout: 30000 });
  const r = await p.evaluate((s) => { const x = document.querySelector(s); if (!x) return null; x.scrollIntoView({ block: "start" }); return (x.innerText || "").replace(/\s+/g, " ").slice(0, 160); }, sel);
  if (r == null) throw new Error(`partie ${sel} absente`);
  await p.waitForTimeout(500);
  return r;
};
const T = ".pli, .pl-innen, .pl-seite:not([hidden])";
export const VUES = [
  { id: "avant-kanal", query: AUS, titel: "AUS · Planspiel › Karte › « Kommunikation » (Planspiel d'hier)", tun: ort("ort.kanal"), text: T },
  { id: "apres-kanal", query: AN, titel: "AN · « Kommunikation » › « Tausch und Erinnerungen »", tun: teil(".pli-v2kanal"), text: ".pli-v2kanal" },
  { id: "apres-4.1-tausch", query: AN, titel: "AN · « Kommunikation » › §4.1 Tausch · vier Stände", tun: teil('[data-teil-titel="4.1"]'), text: ".pli-v2kanal" },
  { id: "apres-4.1-erinnerung", query: AN, titel: "AN · « Kommunikation » › §4.1 Erinnerungen nach einer Antwort", tun: teil('[data-teil-titel="4.1-erinnerung"]'), text: ".pli-v2kanal" },
];
