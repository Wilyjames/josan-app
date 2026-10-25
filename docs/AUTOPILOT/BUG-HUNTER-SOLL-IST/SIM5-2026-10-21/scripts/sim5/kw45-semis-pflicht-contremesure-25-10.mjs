// ============================================================
//  SIM5-2026-10-21 · S1 · CONTRE-MESURE DU COMPTE DES « Pflicht ».
//
//  Copie fidele de kw45-temps8-pflicht.mjs (lot sim5-kw45-deblocage), rejouee
//  par une AUTRE session, un autre jour de campagne, avec son PROPRE dossier
//  de preuve — pour ne pas ecraser le releve d'origine. L'instrument est le
//  meme a dessein : la coordination demande une contre-mesure, pas un second
//  instrument dont il faudrait d'abord prouver qu'il mesure la meme chose.
//
//  ON NE CLIQUE AUCUNE BASCULE. Decocher un Pflicht serait une configuration
//  du monde — elle n'appartient a aucun lot.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, STAGING } from "./comptes.mjs";
import { wiederholtPruefen, dossierPreuve, capturerSelecteur } from "./aides.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const ID = "semis-kw45-pflicht-contre-mesure";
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
