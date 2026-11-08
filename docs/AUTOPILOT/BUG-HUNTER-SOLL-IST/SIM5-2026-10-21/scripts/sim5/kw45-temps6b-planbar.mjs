// ============================================================
//  SIM5 · KW45 · TEMPS ⑥ bis — LE PAYOFF, EN LECTURE SEULE.
//
//  L'étape 14 (geprüft) et les fonctions prescrites viennent d'être jouées
//  sur M01. Le temps ⑤ disait : « KW45 reste bloquée, mais plus pour la
//  raison qu'on croyait — la chaîne 13 → 14 → (fonctions) n'a pas été jouée
//  jusqu'au bout ». Elle l'est maintenant, pour M01. Donc : EST-IL DÉBLOQUÉ ?
//
//  Le fait se lit sans rien écrire, et il est binaire :
//   · `verwaltung.aufnahme-schirm` n'est rendu QUE si `!aufnahme.planbar`.
//     Présent = encore bloqué. Absent = planifiable.
//   · le jeton rouge `verwaltung.uebersicht.gesperrt` sur SA ligne.
//   · les lignes « 🔒 » de la Funktions-Lage nomment ce qui bloque encore.
//
//  AUCUNE ÉCRITURE. Et aucune capture de la table d'ensemble : elle porte
//  des fiches réelles importées (CONSIGNES-SIM5 §7) — on ne lit QUE la ligne
//  d'Alice, par son nom, et on ne photographie que le dossier ouvert.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, STAGING } from "./comptes.mjs";
import { wiederholtPruefen, waehlen, dossierPreuve } from "./aides.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const NOM = "Alice Muster";
const ID = "temps6b-planbar";
const lireBuild = (page) => page.evaluate(() => {
  const s = [...document.querySelectorAll("script[src]")].map((x) => x.getAttribute("src"));
  const i = s.find((x) => /index-.*\.js/.test(x || ""));
  return i ? i.split("/").pop() : null;
});
const attendreSel = (page, sel, t = 45000) =>
  wiederholtPruefen(async () => ({ ok: (await page.locator(sel).count()) > 0 }), { timeoutMs: t, taktMs: 1200 });

const b = await chromium.launch({ headless: true, executablePath: resoudreCheminChromium() || undefined });
let c = null;
const out = { quand: new Date().toISOString(), staging: STAGING, mitarbeiter: NOM, ecritures: 0, ecritures_spontanees_par_clef: {} };
try {
  c = await ouvrirCompte(b, "p-rolle-verwaltung", { pfad: "/dokumente" });
  // Contrôle de non-écriture : ce banc ne doit RIEN écrire.
  c.context.on("request", (q) => {
    try {
      const m = q.method(); if (m !== "PATCH" && m !== "PUT" && m !== "DELETE") return;
      const u = new URL(q.url()); if (!/supabase\.co$/.test(u.hostname)) return;
      out.ecritures += 1;
      // Ce banc ne joue AUCUN geste : toute écriture vue ici est spontanée
      // (journal, cloche). On note sa clef, pour ne pas la laisser anonyme.
      const k = (u.searchParams.get("key") || "").replace(/^eq\./, "") || "(sans clef)";
      out.ecritures_spontanees_par_clef[k] = (out.ecritures_spontanees_par_clef[k] || 0) + 1;
    } catch { /* ignore */ }
  });
  await navigieren(c.page, "/dokumente");
  await attendreSel(c.page, 'tr[data-anker="verwaltung.uebersicht.zeile"]');
  out.build_debut = await lireBuild(c.page);

  // --- la ligne d'Alice dans l'Übersicht, elle SEULE -----------------------
  const zeile = c.page.locator('tr[data-anker="verwaltung.uebersicht.zeile"]', { hasText: NOM }).first();
  out.ligne_trouvee = (await zeile.count()) > 0;
  if (out.ligne_trouvee) {
    const chip = zeile.locator('[data-anker="verwaltung.uebersicht.gesperrt"]');
    out.jeton_gesperrt = (await chip.count()) > 0;
    out.jeton_texte = out.jeton_gesperrt ? (await chip.first().innerText()).replace(/\s+/g, " ").trim() : null;
  }

  // --- le dossier ouvert ---------------------------------------------------
  await waehlen(c.page, "verwaltung.ma-wahl", NOM, { timeoutMs: 12000 });
  await c.page.waitForTimeout(2500);
  await attendreSel(c.page, '[data-anker="verwaltung.unterlagenkasten"]');

  out.aufnahme_schirm_present = (await c.page.locator('[data-anker="verwaltung.aufnahme-schirm"]').count()) > 0;
  out.planbar = !out.aufnahme_schirm_present;

  const fnBloc = c.page.locator('[data-anker="verwaltung-funktionen"]').first();
  out.fonctions = (await fnBloc.locator("span").first().innerText().catch(() => "")).replace(/\s+/g, " ").trim();
  const pr = c.page.locator('[data-anker="verwaltung-dokument-pruefen"]').first();
  out.controle = (await pr.innerText().catch(() => "")).replace(/\s+/g, " ").trim().slice(0, 160);

  // LES MOTIFS DE BLOCAGE — SCOPÉS AU DOSSIER D'ALICE, ET À LUI SEUL.
  // Première version de ce banc : `page.locator(".kf-item-g")`, page entière.
  // Elle rendait 120 lignes, qui ne sont PAS les siennes (la page porte
  // d'autres lectures). Un compte faux est pire qu'un compte absent : la
  // Funktions-Lage de l'homme ouvert a son propre conteneur, on n'en sort pas.
  const lage = c.page.locator('[data-testid="funktions-lage"]').first();
  out.lage_presente = (await lage.count()) > 0;
  out.lage = [];
  if (out.lage_presente) {
    const items = lage.locator(".kf-item");
    const n = await items.count().catch(() => 0);
    out.lage_total = n;              // AUCUN plafond : le compte est le compte
    for (let i = 0; i < n; i++) {
      const it = items.nth(i);
      out.lage.push({
        fonction: (await it.locator(".kf-item-t").first().innerText().catch(() => "")).replace(/\s+/g, " ").trim(),
        etat: (await it.locator("span.kf-chip").first().innerText().catch(() => "")).replace(/\s+/g, " ").trim(),
        motifs: (await it.locator(".kf-item-g").first().innerText().catch(() => "")).replace(/\s+/g, " ").trim() || null,
      });
    }
  }

  if (out.aufnahme_schirm_present) {
    out.aufnahme_texte = (await c.page.locator('[data-anker="verwaltung.aufnahme-schirm"]').first()
      .innerText().catch(() => "")).replace(/\s+/g, " ").trim().slice(0, 600);
  }
  out.build_fin = await lireBuild(c.page);
} catch (e) { out.erreur = e.message; } finally { if (c) await fermerCompte(c).catch(() => {}); }
await b.close().catch(() => {});
out.bundle_stable = !!out.build_debut && out.build_debut === out.build_fin;
out.verdict_passe = out.bundle_stable ? "passe VALIDE" : `PASSE MIXTE — à REJOUER (${out.build_debut} → ${out.build_fin})`;
writeFileSync(join(dossierPreuve(ID), "mesure.json"), JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 2));
