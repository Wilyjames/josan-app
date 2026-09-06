// ============================================================
//  06.09.2026 — VOIE 2, COMPLEMENT au lot K025-K040 (voir
//  k025-040-konf2-voie2.schirm.mjs pour l'entete complet). Ce fichier ne
//  seme QUE ce que la premiere sonde n'a pas pu construire/lire proprement :
//    - K036 : reprise, langue deja « de » (posee par la 1ere sonde sur le
//      compte partage p-rolle-mitarbeiter — pas de second changement).
//    - K031/K032 : lecture de l'etat REEL actuel de la section
//      BELEGDIFFERENZEN (avant toute nouvelle construction).
//    - K029 : recherche elargie au Verlauf + a la Glocke Fuhrpark.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";
import { connecterCommeRole } from "./_voie2-role-anmeldung.mjs";

const corpsTexte = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
const verlaufLignesLire = (page, n = 300) => page.evaluate((max) => [...document.querySelectorAll(".vlf-e")].slice(0, max)
  .map((e) => (e.innerText || "").replace(/\s+/g, " ").trim()), n);

async function attendreTabbar(pageMa, ms = 8000, pas = 300) {
  for (let t = 0; t < ms; t += pas) {
    const n = await pageMa.evaluate(() => document.querySelectorAll("nav.tabbar button").length).catch(() => 0);
    if (n > 0) return true;
    await new Promise((r) => setTimeout(r, pas));
  }
  return false;
}

export const probe = {
  nom: "k025-040-konf2-voie2b",
  braucht: "sitzung",
  origine: "Complement K025-K040 — K029/K031/K032/K036, voie2",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "Administrator actif au depart");

    // ---- K031/K032 : etat ACTUEL de BELEGDIFFERENZEN (avant toute construction) ----
    const navRueck = await naviZu(page, o, "PLANUNG", "Kraftstoff");
    o.ok(navRueck.ok, `ecran PLANUNG > Kraftstoff atteint${navRueck.ok ? "" : ` — ${navRueck.grund}`}`);
    if (navRueck.ok) {
      await o.attendre(1200);
      await klickText(page, "Rückzahlungen");
      await o.attendre(1500);
      const lecture = await page.evaluate(() => {
        const titre = [...document.querySelectorAll(".sec-t")].find((t) => /BELEGDIFFERENZEN/i.test(t.innerText || ""));
        if (!titre) return { sectionPresente: false, corpsExtrait: (document.body.innerText || "").slice(0, 400) };
        const sec = titre.closest("section.sec");
        const cartes = [...sec.querySelectorAll(".kf-item")].map((c) => ({
          texte: (c.innerText || "").replace(/\s+/g, " ").trim(),
          nbBoutons: c.querySelectorAll("button").length,
        }));
        return { sectionPresente: true, titreTexte: titre.innerText, nbCartes: cartes.length, cartes: cartes.slice(0, 8) };
      });
      o.mesure("k031_etat_reel_belegdifferenzen", lecture);
      try { await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05-KONF2/voie2b-k031-etat-reel.png" }); } catch { /* pas bloquant */ }
    }

    // ---- K029 : recherche elargie Verlauf (200 lignes, mots-cles varies) ----
    const navVerlauf = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
    o.ok(navVerlauf.ok, `ecran PROTOKOLL > Verlauf atteint${navVerlauf.ok ? "" : ` — ${navVerlauf.grund}`}`);
    if (navVerlauf.ok) {
      await o.attendre(1500);
      const lignes = await verlaufLignesLire(page, 300);
      const hits = lignes.filter((l) => /T.V/i.test(l) || /tuev/i.test(l));
      o.mesure("k029_recherche_elargie", { total: lignes.length, hitsTuev: hits.slice(0, 15) });
    }
    // Glocke Fuhrpark (dispo:fuhrpark) — chercher "TÜV" dans les notifications.
    const navGlocke = await naviZu(page, o, "KOMMUNIKATION", "Glocke").catch(() => ({ ok: false }));
    o.mesure("k029_nav_glocke", navGlocke);
    if (navGlocke && navGlocke.ok) {
      await o.attendre(1200);
      const txt = await corpsTexte(page);
      o.mesure("k029_glocke_tuev", /T.V/i.test(txt) ? txt.slice(txt.search(/T.V/i) - 40, txt.search(/T.V/i) + 120) : null);
    }

    // ---- K036 : reprise (langue deja "de" sur le compte partage) ----
    const ctx = await page.browser().createBrowserContext();
    try {
      const pageMa = await ctx.newPage();
      const conn = await connecterCommeRole(pageMa, o, "p-rolle-mitarbeiter@josan-test.invalid");
      o.ok(conn.ok, `session p-rolle-mitarbeiter (2e contexte)${conn.ok ? "" : ` — ${conn.grund}`}`);
      if (conn.ok) {
        await pageMa.setViewport({ width: 390, height: 844, deviceScaleFactor: 1 });
        await attendreTabbar(pageMa);
        await new Promise((r) => setTimeout(r, 800));
        const tabsVus = await pageMa.evaluate(() => [...document.querySelectorAll("nav.tabbar button")].map((b) => (b.innerText || "").trim()));
        o.mesure("k036b_tabs", tabsVus);
        const clicProfil = await pageMa.evaluate(() => {
          const b = [...document.querySelectorAll("nav.tabbar button")].find((x) => (x.innerText || "").includes("Profil"));
          if (!b) return false; b.click(); return true;
        });
        await new Promise((r) => setTimeout(r, 1200));
        const clicFza = await pageMa.evaluate(() => {
          const b = [...document.querySelectorAll("button")].find((x) => /^Fahrzeug anfragen$/i.test((x.innerText || "").trim()));
          if (!b) return { ok: false, boutonsVus: [...document.querySelectorAll("button")].map((x) => (x.innerText || "").trim()).filter(Boolean).slice(0, 30) };
          b.click(); return { ok: true };
        });
        o.mesure("k036b_clic_profil", clicProfil);
        o.mesure("k036b_clic_fza", clicFza);
        await new Promise((r) => setTimeout(r, 700));
        const boite = await pageMa.evaluate(() => {
          const box = document.querySelector(".modal-bg[role=dialog]");
          if (!box) return { present: false };
          return { present: true, texte: (box.innerText || "").replace(/\s+/g, " ").trim().slice(0, 300), selects: box.querySelectorAll("select").length };
        });
        o.mesure("k036b_boite", boite);
        try { await pageMa.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05-KONF2/voie2b-k036-boite.png" }); } catch { /* pas bloquant */ }
      }
    } finally {
      await ctx.close().catch(() => {});
    }
  },
};
