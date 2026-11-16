// ============================================================
//  SIM5 · KW45 · TEMPS ⑧ — LA LARGEUR DE L'EXIGENCE, MESURÉE. LECTURE SEULE.
//
//  Le temps ⑥ a montré que M01 reste GESPERRT alors que la chaîne 13 → 14 →
//  fonctions est jouée, et que la liste des motifs réclame des Prüfungsscheine
//  de fonctions qu'il ne porte pas. J'ai laissé la cause OUVERTE ET NOMMÉE
//  plutôt que de la deviner. La voici mesurée.
//
//  Le fait est dans le DOM et il ne se devine pas : la bascule « Pflicht »
//  de chaque Dokumenttyp porte `aria-pressed`. Vrai = le type est Pflicht et
//  « sperrt alles » — il ferme TOUTES les fonctions. Faux = il ne ferme que
//  les fonctions nommées, et l'écran les écrit alors en clair
//  (« ⚙ Voraussetzung für … », data-testid="dokumenttyp-funktionen-<id>").
//
//  ON NE CLIQUE RIEN. Basculer un Pflicht pour « débloquer » M01 serait
//  modifier la configuration du monde pour faire passer une mesure.
//
//  ⚠ CE BANC TOURNE SUR LE BUNDLE D'APRÈS LA BASCULE (index-D4ndsxHK.js
//  attendu). Il est relevé au début et à la fin, comme les autres, et le
//  résultat le dit : il ne se compare pas aux bancs ⑥/⑦ sans le mentionner.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, STAGING } from "./comptes.mjs";
import { wiederholtPruefen, dossierPreuve, capturerSelecteur } from "./aides.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const ID = "temps8-pflicht";
const S_TOG = '[data-anker="verwaltung.verwaltung.dokument-typ-pflicht-umschalten"]';
const lireBuild = (page) => page.evaluate(() => {
  const s = [...document.querySelectorAll("script[src]")].map((x) => x.getAttribute("src"));
  const i = s.find((x) => /index-.*\.js/.test(x || ""));
  return i ? i.split("/").pop() : null;
});

const b = await chromium.launch({ headless: true, executablePath: resoudreCheminChromium() || undefined });
let c = null;
const out = { quand: new Date().toISOString(), staging: STAGING, lecture_seule: true, ecritures_spontanees: 0 };
try {
  c = await ouvrirCompte(b, "p-rolle-verwaltung", { pfad: "/dokumente" });
  c.context.on("request", (q) => {
    try {
      const m = q.method(); if (!["PATCH", "PUT", "DELETE", "POST"].includes(m)) return;
      const u = new URL(q.url()); if (!/supabase\.co$/.test(u.hostname)) return;
      const k = (u.searchParams.get("key") || "").replace(/^eq\./, "");
      if (k === "state:verwaltung") out.ecriture_verwaltung_vue = true;   // ne doit JAMAIS arriver
      out.ecritures_spontanees += 1;
    } catch { /* ignore */ }
  });
  await navigieren(c.page, "/dokumente");
  await wiederholtPruefen(async () => ({ ok: (await c.page.locator(S_TOG).count()) > 0 }),
    { timeoutMs: 60000, taktMs: 1200 });
  out.build_debut = await lireBuild(c.page);

  // Chaque type, par SA bascule : le nom, l'état Pflicht (aria-pressed), et
  // la liste des fonctions quand le type n'est PAS Pflicht.
  out.types = await c.page.locator(S_TOG).evaluateAll((els) => els.map((el) => {
    const tr = el.closest("tr");
    const td = tr && tr.querySelector("td");
    const fns = tr && tr.querySelector('[data-testid^="dokumenttyp-funktionen-"]');
    const nom = td ? (td.cloneNode(true)) : null;
    if (nom && fns) { const d = nom.querySelector('[data-testid^="dokumenttyp-funktionen-"]'); if (d) d.remove(); }
    return {
      type: nom ? (nom.textContent || "").replace(/\s+/g, " ").trim() : null,
      pflicht: el.getAttribute("aria-pressed") === "true",
      voraussetzung_fuer: fns ? (fns.textContent || "").replace(/\s+/g, " ").trim() : null,
    };
  }));
  out.types_total = out.types.length;                       // aucun plafond
  out.pflicht_total = out.types.filter((t) => t.pflicht).length;
  out.non_pflicht_total = out.types.filter((t) => !t.pflicht).length;
  out.non_pflicht_sans_fonction = out.types.filter((t) => !t.pflicht && !t.voraussetzung_fuer).length;
  try {
    out.capture = await capturerSelecteur(c.page, "table.tbl.tbl-karten.vw-tbl",
      { id: ID, nom: "A-dokumenttypen", timeoutMs: 10000 });
  } catch (e) { out.capture_err = e.message; }
  out.build_fin = await lireBuild(c.page);
} catch (e) { out.erreur = e.message; } finally { if (c) await fermerCompte(c).catch(() => {}); }
await b.close().catch(() => {});
out.bundle_stable = !!out.build_debut && out.build_debut === out.build_fin;
out.verdict_passe = out.bundle_stable ? "passe VALIDE" : `PASSE MIXTE — à REJOUER (${out.build_debut} → ${out.build_fin})`;
writeFileSync(join(dossierPreuve(ID), "mesure.json"), JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 2));
