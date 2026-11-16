// ============================================================
//  05.09.2026 — VOIE 5 (mesureur S93/S94/S95) · VERIFICATION DU SOL AVANT
//  DE JOUER. Cherche la troupe P-MA-01..06 / P-DP-* / P-RE-2026-0912 /
//  P-LN-HANAU-37 nommee en tete de AUTEUR 5 (SZENARIEN-100-TERRAIN.md
//  l.3094-3102) : lecture seule, aucune ecriture ici.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison, groupes, eintraege } from "./_a9-navi.mjs";

export const probe = {
  nom: "s93-95-sol-verifikation",
  braucht: "sitzung",
  origine: "Verification du sol AUTEUR 5 avant S93/S94/S95 (voie 5)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const tuileCouronne = await page.evaluate(() => {
      const t = [...document.querySelectorAll("button")].find((b) => /👑/.test(b.innerText || ""));
      if (t) { t.click(); return true; }
      return false;
    });
    if (tuileCouronne) await o.attendre(1200);
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session vivante${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "role master actif");

    const listeGroupes = await groupes(page);
    o.mesure("sol_liste_groupes", listeGroupes);

    const chercheTexte = async (termes) => page.evaluate((ts) => {
      const t = document.body.innerText || "";
      const out = {};
      for (const x of ts) out[x] = t.includes(x);
      return out;
    }, termes);

    const cibles = [
      ["PLANUNG", "Datencenter"],
      ["PERSONAL & KOSTEN", "Dokumente & Befähigungen"],
      ["PERSONAL & KOSTEN", "Urlaub"],
      ["PLANUNG", "Stammdaten"],
      ["PLANUNG", "Baustellen-Postfach"],
      ["GESCHÄFTSFÜHRUNG", "Rentabilität je Baustelle"],
      ["GESCHÄFTSFÜHRUNG", "Kosten & Erlöse"],
    ];
    for (const [g, e] of cibles) {
      const nav = await naviZu(page, o, g, e);
      await o.attendre(1200);
      const trouve = await chercheTexte(["Osman", "Yildiz", "Andrei", "Rusu", "P-MA-01", "P-MA-03", "P-RE-2026-0912", "P-LN-HANAU-37", "P-BST-HANAU", "P-DP-"]);
      o.mesure(`sol_${g}_${e}`.replace(/[^A-Za-z0-9]/g, "_"), { nav_ok: nav.ok, nav_aktiv: nav.aktiv, trouve });
    }

    // ---- 05.09 (voie 1, passage de confirmation, complement) : le sol
    // AUTEUR 5 est apparu ENTRE la mesure precedente et celle-ci (semee par
    // une AUTRE voie active en meme temps — on ne l'a pas semee ici, on la
    // LIT). On lit le CONTEXTE autour d'« Osman » sur Urlaub/Dokumente et on
    // compte les P-MA-* sur Datencenter, pour lire les VALEURS, pas juste la
    // presence — sans rien ecrire.
    const contexteAutour = async (terme, rayon = 220) => page.evaluate((t, r) => {
      const body = document.body.innerText || "";
      const i = body.indexOf(t);
      if (i < 0) return null;
      return body.slice(Math.max(0, i - 20), i + r).replace(/\s+\n/g, "\n").trim();
    }, terme, rayon);

    await naviZu(page, o, "PERSONAL & KOSTEN", "Urlaub");
    await o.attendre(1200);
    const contexteUrlaubOsman = await contexteAutour("Osman");
    o.mesure("sol_lecture_urlaub_osman_contexte", contexteUrlaubOsman);
    await page.screenshot({ path: "sol-01-urlaub-osman.jpeg", type: "jpeg", quality: 70 }).catch(() => {});

    await naviZu(page, o, "PERSONAL & KOSTEN", "Dokumente & Befähigungen");
    await o.attendre(1200);
    const contexteDokumenteOsman = await contexteAutour("Osman");
    o.mesure("sol_lecture_dokumente_osman_contexte", contexteDokumenteOsman);
    await page.screenshot({ path: "sol-02-dokumente-osman.jpeg", type: "jpeg", quality: 70 }).catch(() => {});

    await naviZu(page, o, "PLANUNG", "Datencenter");
    await o.attendre(1200);
    const compteDatencenter = await page.evaluate(() => {
      const body = document.body.innerText || "";
      const matches = body.match(/P-MA-0[1-6]/g) || [];
      return { distincts: [...new Set(matches)], total_occurrences: matches.length };
    });
    o.mesure("sol_lecture_datencenter_pma", compteDatencenter);
    await page.screenshot({ path: "sol-03-datencenter-pma.jpeg", type: "jpeg", quality: 70 }).catch(() => {});

    await page.screenshot({ path: "sol-00-menu.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
  },
};
