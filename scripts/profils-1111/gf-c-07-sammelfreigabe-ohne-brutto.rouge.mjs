// ============================================================
//  PR-gf-c-07 (M2.p-gf-c, 11.11.2026, passage 2) — SONDE NAVIGATEUR, ROUGE VOULU. PAIE.
//  Lohn › Lohn (automatisch) › « 💶 Alle prüfbaren freigeben » sur le monde de
//  banc tel quel (aucune donnée semée). La sonde remonte les mois jusqu'au
//  premier qui offre le bouton, confirme la question, puis lit `state:lohnfreigabe`.
//  Ce qu'elle prouve au navigateur : la CAUSE de PR-gf-c-07 — chaque Freigabe
//  écrite par la Sammelfreigabe n'a pas de `brutto`, donc `freigabeVeraltet`
//  ne pourra jamais la périmer si le Büro change les heures ensuite.
//  (La correction d'heures elle-même n'est pas rejouée ici : elle demande une
//  Schicht modifiée dans le plan ; la suite est prouvée sur la vraie porte par
//  src/__tests__/profils-1111/gf-c-07-sammelfreigabe-ohne-betrag.rouge.test.js.)
//  Attendu : chaque Freigabe de la Sammelfreigabe porte un `brutto` numérique.
//  Code : 0 vert ; 1 rouge ; 2 banc cassé.
// ============================================================
import { starten, warten } from "./gf-c-harnais.mjs";

// 12.11.2026 · M2.chef-profils-2 — réécriture DÉCLARÉE (règle A …dvpj : un navigateur de banc ne part QUE de vitest).
// Le corps de la sonde est inchangé ; process.exit(c) devient `return { code: c }`. Lancée par
// src/__tests__/profils-1111/<profil>-sondes.rouge.test.js. Code : 0 vert ; 1/3/4/5 rouge ; 2 banc cassé.
export async function lauf() {
  const __fin = (code) => ({ code: code ?? 0 });
  try {
let h;
try {
  h = await starten();
  const p = await (await h.nutzer("master")).seite();
  await h.menue(p, "Lohn & Gehalt");
  await p.getByRole("button", { name: /^Lohn \(automatisch\)/ }).first().click({ timeout: 30000 });
  await warten(2500);
  const knopf = p.locator("[data-anker='lohn.sammelfreigabe']");
  for (let i = 0; i < 14 && !(await knopf.count()); i++) {                     // mois précédent jusqu'au bouton
    const zurueck = p.getByRole("button", { name: "‹", exact: true }).last();
    await zurueck.click(); await warten(1500);
  }
  if (!(await knopf.count())) throw new Error("aucun mois du monde de banc n'offre la Sammelfreigabe");
  const vor = await h.kv("state:lohnfreigabe");
  const ab = h.marke();
  await knopf.click();
  const ok = p.locator(".modal .btn-prim, .modal .btn-danger").last();
  await ok.waitFor({ timeout: 15000 }); await ok.click();
  for (let i = 0; i < 50 && !h.seit(ab, /lohnfreigabe/).length; i++) await warten(100);
  await warten(1500);
  const nach = (await h.kv("state:lohnfreigabe")).value || {};
  const vorher = (vor && vor.value) || {};
  const neu = Object.entries(nach).filter(([k, v]) => JSON.stringify(vorher[k]) !== JSON.stringify(v) && v && v.status);
  const ohne = neu.filter(([, v]) => typeof v.brutto !== "number");
  console.log(JSON.stringify({ faute: "PR-gf-c-07", freigaben_neu: neu.length, sans_brutto: ohne.length, exemple_champs: neu[0] ? Object.keys(neu[0][1]).sort() : [],
    toast: (await h.toasts(p)).slice(0, 200), hors_127: h.fremd.length }));
  await h.schliessen();
  if (!neu.length) return __fin(2);
  return __fin(ohne.length === 0 ? 0 : 1);
} catch (e) { console.error("BANK KAPUTT: " + (e && e.stack || e).toString().slice(0, 600)); try { await h.schliessen(); } catch { /* */ } return __fin(2); }
  } catch (e) { if (e && e.__sortie != null) return { code: e.__sortie }; throw e; }
  return { code: 0 };
}
