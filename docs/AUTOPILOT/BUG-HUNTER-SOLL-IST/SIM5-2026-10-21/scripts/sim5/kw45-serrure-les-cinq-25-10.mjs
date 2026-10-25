// ============================================================
//  SIM5-2026-10-21 · S1 · LA SERRURE, SUR LES CINQ, UN PAR UN.
//
//  Ferme les deux trous que j'ai reconnus à la coordination :
//   (a) le `GESPERRT` individuel de M02..M05 — je n'avais mesuré qu'Alice ;
//   (b) `verwaltung.aufnahme-schirm`, que je n'avais pas ouvert (KW45 dit
//       qu'il n'est rendu que si `!planbar` : c'est donc un témoin direct).
//
//  PAGE FRAÎCHE PAR SALARIÉ. Ma passe de 13:58Z enchaînait cinq lectures dans
//  la même page et je n'ai pas pu prouver que `#k2-detail` montrait bien la
//  carte que je venais de cliquer — relevé écarté pour cette raison. Ici on
//  recharge entre chaque sujet : une lecture dont on peut répondre.
//
//  LECTURE SEULE INTÉGRALE. Aucun dépôt, aucune bascule, aucun nom tapé dans
//  le plan. Le fait se lit dans la fiche du salarié, pas en le planifiant.
//  §7 : seuls les cinq du jeu sont nommés ; toute autre personne est comptée,
//  jamais nommée.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, wiederholtPruefen, waehlen } from "./aides.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";

const COMPTE = "p-rolle-verwaltung";
const LES_CINQ = ["Alice Muster", "Benoit Muster", "Cem Muster", "Daria Muster", "Elena Beispiel"];

const lireBuild = (p) => p.evaluate(() => {
  const s = [...document.querySelectorAll("script[src]")].map((x) => x.getAttribute("src") || "");
  const i = s.find((x) => /index-.*\.js/.test(x));
  return i ? i.split("/").pop() : null;
}).catch(() => null);

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const r = { quand_debut: new Date().toISOString(), compte: COMPTE, lecture_seule: true, ecritures_verwaltung: 0 };
  const dir = dossierPreuve("semis-kw45-serrure-les-cinq");
  const c = await ouvrirCompte(browser, COMPTE, { pfad: "/dokumente" });
  c.context.on("request", (q) => { try {
    if (!["PATCH", "PUT", "DELETE", "POST"].includes(q.method())) return;
    const u = new URL(q.url()); if (!/supabase\.co$/.test(u.hostname)) return;
    if ((u.searchParams.get("key") || "").replace(/^eq\./, "") === "state:verwaltung") r.ecritures_verwaltung += 1;
  } catch { /* ignore */ } });
  try {
    const page = c.page;
    r.build_debut = await lireBuild(page);
    r.par_salarie = [];
    for (const nom of LES_CINQ) {
      const u = { nom };
      // page FRAÎCHE pour chaque sujet
      await page.goto("https://josan-app-staging.josan-cockpit.workers.dev/dokumente", { waitUntil: "domcontentloaded" }).catch(() => {});
      await page.waitForTimeout(5000);
      await navigieren(page, "/dokumente").catch(() => {});
      await wiederholtPruefen(async () => ({ ok: (await page.locator(".w-name, select, .jw-knopf").count()) > 0 }),
        { timeoutMs: 45000, taktMs: 1000 });
      // « UNTERLAGENKASTEN — JE MITARBEITER » : choisir le salarié
      u.choix = await waehlen(page, ".w-name", [nom], { timeoutMs: 12000 })
        .catch(() => null) || await waehlen(page, ".jw-knopf >> nth=-1", [nom], { timeoutMs: 12000 }).catch((e) => ({ ok: false, grund: e.message }));
      await page.waitForTimeout(4000);

      u.lecture = await page.evaluate((cinq) => {
        const txt = (document.body.innerText || "");
        const bloc = [...document.querySelectorAll("section, .sec, .vw-kasten")]
          .find((x) => /UNTERLAGENKASTEN/i.test(x.innerText || ""));
        const t = bloc ? (bloc.innerText || "").replace(/\s+/g, " ").trim() : null;
        // §7 : on ne recopie un nom que s'il est du jeu.
        const propre = (s) => { if (!s) return s; let o = s;
          for (const m of s.match(/\b[A-ZÄÖÜ][a-zä-üß]+ [A-ZÄÖÜ][a-zä-üß]+\b/g) || [])
            if (!cinq.includes(m)) o = o.split(m).join("«hors jeu»");
          return o; };
        return {
          aufnahme_schirm_present: document.querySelectorAll('[data-anker="verwaltung.aufnahme-schirm"]').length,
          mot_gesperrt_dans_le_bloc: t ? /GESPERRT|gesperrt/.test(t) : null,
          mot_fehlt_dans_le_bloc: t ? /\(fehlt\)/.test(t) : null,
          n_fehlt: t ? (t.match(/\(fehlt\)/g) || []).length : null,
          bloc_extrait: propre(t ? t.slice(0, 900) : null),
          page_porte_gesperrt: /GESPERRT/.test(txt),
        };
      }, LES_CINQ).catch((e) => ({ erreur: e.message }));
      r.par_salarie.push(u);
    }
    r.build_fin = await lireBuild(page);
    r.bundle_stable = r.build_debut === r.build_fin;
  } catch (e) { r.erreur_fatale = e.message; }
  finally { await fermerCompte(c).catch(() => {}); await browser.close().catch(() => {}); }
  r.quand_fin = new Date().toISOString();
  const pfad = join(dir, `serrure-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(r, null, 2) + "\n");
  console.log("ECRIT:", pfad);
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
