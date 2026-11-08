// ============================================================
//  SIM5-2026-10-21 · TRAIN UNTERKUNFT · REPRODUCTION DE L'ECART
//  ABW-PLAN-UNTERKUNFT-KASTEN-01.
//
//  SYMPTOME (BROWSER_STAGING, p-rolle-unterkunft, build index-DDW1eYaE.js) :
//  sur /plan, KW45 (02.11-08.11.26) selectionnee, AUCUN Kasten (.bcard/.k2)
//  ne s'affiche -- alors que S1-planung (p-rolle-master/einsatzleiter,
//  commit 06163d0fe + suivants) a prouve independamment que les Baustellen
//  A, B, C (et D) existent et persistent sur CETTE MEME semaine. Consequence
//  directe : aktiveBaustellenNamen(data.weeks) rend [] pour ce compte, le
//  datalist Baustelle de l'ecran Unterkunft (S058) est vide, et la chaine
//  S058->S063 reste bloquee alors que sa dependance reelle (chapitre 6) est
//  satisfaite.
//
//  CAUSE LUE AU CODE (src/data/repositories/planung.js) -- A CONTRE-VERIFIER
//  par O3 avant correction, conformement a CONSIGNES-SIM5.md §9 :
//    readWeek(tag) lit `tabellenLesen` (table plan_wochen/plan_kasten, sous
//    plan.select) PUIS kv.readWeek(tag) (la copie KV, plan:week:<tag>).
//    tabellenAbgleichen(tag, ausTabellen, ausKv) (l.510-521) : si ausKv
//    EXISTE et differe de ausTabellen, la fonction suppose qu'un tiers a
//    ecrit le KV hors des tables et tente de le "redeposer" par
//    tabellenSchreiben(tag, ausKv) -- UNE ECRITURE, qui exige plan.write
//    (migration 20261010100000, l.214). Le role unterkunft n'a QUE
//    plan.select (seed_config/q13), jamais plan.write : cette ecriture de
//    reconciliation est refusee par le serveur (403, cf. releve reseau),
//    l'exception est attrapee (catch), et la fonction rend ALORS `ausKv`
//    (la copie KV, potentiellement vide/perimee pour un compte qui n'a
//    JAMAIS ecrit cette semaine) AU LIEU de `ausTabellen` (la lecture
//    fraiche, correcte, qui porte les 31 blocs de KW45 selon le releve
//    reseau de cette passe). Un role purement lecteur qui lit une semaine
//    dont la copie KV est absente/perimee recoit donc la VERSION PERIMEE,
//    jamais la fraiche -- silencieusement, sans toast, sans erreur visible.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, journalEcrituresPoser, wiederholtPruefen, hausInDerSeite, waehlen } from "./aides.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";

const TAG_KW45 = "02.11-08.11.26";

function lireBuild(page) {
  return page.evaluate(() => {
    const scripts = Array.from(document.querySelectorAll("script[src]")).map((s) => s.getAttribute("src"));
    const idx = scripts.find((s) => /index-.*\.js/.test(s || ""));
    return idx ? idx.replace(/^.*\//, "") : null;
  }).catch(() => null);
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const hotes = supabaseHosts();
  const out = { quand: new Date().toISOString(), konto: "p-rolle-unterkunft", staging: true, tag_vise: TAG_KW45 };
  let c;
  const releves_lesen = [];
  const releves_schreiben = [];
  try {
    c = await ouvrirCompte(browser, "p-rolle-unterkunft", { pfad: "/plan" });
    const ecritures = [];
    const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
    out.build_servi = await lireBuild(c.page);

    c.page.on("response", async (resp) => {
      try {
        const url = resp.url();
        if (/rpc\/plan_woche_lesen/.test(url)) {
          const corps = resp.request().postData();
          let tag = null; try { tag = corps ? JSON.parse(corps).p_tag : null; } catch {}
          if (tag !== TAG_KW45) return;
          let json = null; try { json = await resp.json(); } catch {}
          releves_lesen.push({
            tag, statut: resp.status(),
            erreur_rpc: json && json.error ? { code: json.error.code, message: String(json.error.message || "").slice(0, 200) } : null,
            woche_presente: !!(json && json.woche),
            blocs_count_brut: json && json.woche && Array.isArray(json.woche.blocks) ? json.woche.blocks.length : null,
          });
        } else if (/rpc\/plan_woche_schreiben/.test(url)) {
          let json = null; try { json = await resp.json(); } catch {}
          releves_schreiben.push({
            statut: resp.status(),
            erreur_rpc: json && json.error ? { code: json.error.code, message: String(json.error.message || "").slice(0, 200) } : null,
          });
        }
      } catch {}
    });

    await navigieren(c.page, "/plan");
    await wiederholtPruefen(async () => { const h = await c.page.evaluate(hausInDerSeite); return { ok: h.haus }; }, { timeoutMs: 60000, taktMs: 500 });
    // Le WeekPicker (.wp) ne se rend que lorsque data.weeks.length>0 (chargement
    // asynchrone au boot) : on attend explicitement son apparition avant toute
    // tentative de selection, plutot que de deduire sa presence de hausInDerSeite.
    await c.page.locator(".wp .jw-knopf").waitFor({ state: "visible", timeout: 45000 }).catch(() => {});
    await c.page.waitForTimeout(500);
    out.selection_kw45 = await waehlen(c.page, ".wp", ["KW", "45"], { timeoutMs: 20000 }).catch((e) => ({ ok: false, grund: e.message }));
    if (!out.selection_kw45 || !out.selection_kw45.ok) {
      // Un second essai, apres une pause : la fenetre peut etre sous charge partagee.
      await c.page.waitForTimeout(4000);
      out.selection_kw45_second_essai = await waehlen(c.page, ".wp", ["KW", "45"], { timeoutMs: 20000 }).catch((e) => ({ ok: false, grund: e.message }));
    }
    await c.page.waitForTimeout(3000);

    out.url_apres_selection = c.page.url();
    out.bcard_count_dom = await c.page.locator(".bcard, .k2").count();
    out.k2_name_valeurs_dom = await c.page.locator(".k2-name").evaluateAll((els) => els.map((e) => (e.value ?? "").trim())).catch(() => []);

    const dir = dossierPreuve("ABW-PLAN-UNTERKUNFT-KASTEN-01");
    await c.page.screenshot({ path: join(dir, "plan-kw45-vide.png"), fullPage: false }).catch(() => {});

    // Second passage : /unterkunft, onglet Haeuser, datalist Baustelle du formulaire de creation (consequence directe).
    await navigieren(c.page, "/unterkunft");
    await wiederholtPruefen(async () => { const h = await c.page.evaluate(hausInDerSeite); return { ok: h.haus }; }, { timeoutMs: 60000, taktMs: 500 });
    await c.page.locator('[data-anker="unterkunft.seg-haeuser"]').click({ timeout: 8000 }).catch(() => {});
    await c.page.waitForTimeout(900);
    out.datalist_baustelle_options = await c.page.locator('[data-anker="unterkunft.haeuser.neu"] datalist option').evaluateAll((els) => els.map((e) => e.getAttribute("value"))).catch(() => []);
    await c.page.locator('[data-anker="unterkunft.haeuser.neu"]').screenshot({ path: join(dir, "unterkunft-formulaire-datalist-vide.png") }).catch(() => {});

    await c.page.waitForTimeout(500); // laisse les derniers releves reseau arriver
    out.releves_plan_woche_lesen_kw45 = releves_lesen;
    out.releves_plan_woche_schreiben = releves_schreiben;
    out.ecritures = ecritures;
    off();
  } catch (e) {
    out.erreur_fatale = e.message;
  } finally {
    if (c) await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
  const dirJ = dossierPreuve("ABW-PLAN-UNTERKUNFT-KASTEN-01");
  const pfad = join(dirJ, `REPRODUCTION-${out.quand.replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(out, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(out, null, 2));
}
main().catch((e) => { console.error("chap12-abw-plan-kv-fallback : ECHEC FATAL", e); process.exit(2); });
