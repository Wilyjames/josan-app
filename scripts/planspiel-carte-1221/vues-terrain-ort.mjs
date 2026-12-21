// L9 P-V2-TERRAIN-ORT · 21.12.2026 (C3) — les vues capturées du lot (banc carte-390.mjs --lot=terrain-ort).
// « avant » : clé planspiel:v2_terrain_ort_1221 AUS (Planspiel d'hier) ; « apres-* » : clé AN + la clé de l'écran Terrain simulée AN.
const KEY = "planspiel:v2_terrain_ort_1221";
const TEILE = ["concept:v2_ecran_terrain_1217"];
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
  await ort("prof.mitarbeiter")(p);
  await p.waitForSelector(".pli-v2terrain", { timeout: 30000 });
  const r = await p.evaluate((s) => { const x = document.querySelector(s); if (!x) return null; x.scrollIntoView({ block: "start" }); return (x.innerText || "").replace(/\s+/g, " ").slice(0, 160); }, sel);
  if (r == null) throw new Error(`partie ${sel} absente`);
  await p.waitForTimeout(500);
  return r;
};
const T = ".pli, .pl-innen, .pl-seite:not([hidden])";
export const VUES = [
  { id: "avant-mitarbeiter", query: AUS, titel: "AUS · Planspiel › Karte › « Der Mitarbeiter macht die Stunde » (Planspiel d'hier)", tun: ort("prof.mitarbeiter"), text: T },
  { id: "apres-terrain", query: AN, titel: "AN · « Der Mitarbeiter macht die Stunde » › « Terrain und Telefon »", tun: teil(".pli-v2terrain"), text: ".pli-v2terrain" },
  { id: "apres-10.5-heute", query: AN, titel: "AN · › §10.5 Heute auf den Baustellen (Büro)", tun: teil('[data-teil-titel="10.5-heute"]'), text: ".pli-v2terrain" },
  { id: "apres-10.5-telefon", query: AN, titel: "AN · › §10.5 So sieht es der Mitarbeiter auf dem Telefon (Kopie)", tun: teil('[data-teil-titel="10.5-telefon"]'), text: ".pli-v2terrain" },
];
