// ============================================================
//  05.09.2026 — voie5 (S03, S41, S42) : RECONNAISSANCE avant acte.
//  Lecture seule : verifie a l'ecran l'etat du sol partage laisse par
//  les passages precedents, pour decider quoi semer et quoi rejouer.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { profilWechseln } from "./_s41-42-voie3-gemeinsam.mjs";

const corps = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

export const probe = {
  nom: "zvoie5-recon",
  braucht: "sitzung",
  origine: "voie5 recon S03/S41/S42 avant acte",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "role Administrator actif");

    // S41/S42 sol : material
    const roleMat = await profilWechseln(page, o, "Material");
    o.ok(roleMat.ok, `role Material actif${roleMat.ok ? "" : ` — ${roleMat.grund}`}`);
    if (roleMat.ok) {
      const navQr = await naviZu(page, o, "PLANUNG", "Material-QR");
      o.ok(navQr.ok, `Material-QR atteint${navQr.ok ? "" : ` — ${navQr.grund}`}`);
      if (navQr.ok) {
        await o.attendre(1200);
        await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => (x.innerText || "").trim() === "📦 Artikel"); if (b) b.click(); });
        await o.attendre(1500);
        const cArt = await corps(page);
        const iR = cArt.indexOf("P-ART-ROTLICHT");
        const iW = cArt.indexOf("P-ART-WESTE");
        o.mesure("recon_rotlicht", iR >= 0 ? cArt.slice(iR, iR + 200) : "ABSENT");
        o.mesure("recon_weste", iW >= 0 ? cArt.slice(iW, iW + 200) : "ABSENT");

        // onglet Übersicht : cherche les positions "draussen" par Baustelle
        const navQr2 = await naviZu(page, o, "PLANUNG", "Material-QR");
        if (navQr2.ok) {
          await o.attendre(1000);
          const cUeb = await corps(page);
          o.mesure("recon_uebersicht_weste_present", cUeb.includes("P-ART-WESTE"));
          const j = cUeb.indexOf("P-S41-BAHNHOF-NORD");
          o.mesure("recon_uebersicht_bahnhof_nord_contexte", j >= 0 ? cUeb.slice(Math.max(0, j - 100), j + 300) : "ABSENT");
        }
      }
    }

    // Wochenplan : P-S41-BAHNHOF-NORD, P-S41-BRUECKE-SUED existent ?
    const roleEL = await profilWechseln(page, o, "Einsatzleitung");
    o.ok(roleEL.ok, `role Einsatzleitung actif${roleEL.ok ? "" : ` — ${roleEL.grund}`}`);
    if (roleEL.ok) {
      const navWp = await naviZu(page, o, "PLANUNG", "Wochenplan");
      o.ok(navWp.ok, `Wochenplan atteint${navWp.ok ? "" : ` — ${navWp.grund}`}`);
      if (navWp.ok) {
        await o.attendre(1500);
        const cWp = await corps(page);
        o.mesure("recon_wp_bahnhof_nord", cWp.includes("P-S41-BAHNHOF-NORD"));
        o.mesure("recon_wp_bruecke_sued", cWp.includes("P-S41-BRUECKE-SUED"));
        o.mesure("recon_wp_extrait", cWp.slice(0, 500));
      }
    }

    // Stammdaten : S03 troupe (P-KETTE-S03-*) existe deja ?
    const roleAdmin = await profilWechseln(page, o, "Administrator");
    if (roleAdmin.ok) {
      const navStamm = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
      if (navStamm.ok) {
        await o.attendre(1500);
        const cSt = await corps(page);
        o.mesure("recon_stamm_s03_troupe", cSt.includes("P-KETTE-S03") || cSt.includes("KETTE-S03"));
        o.mesure("recon_stamm_contient_bahnhof_bruecke", { bahnhof: cSt.includes("BAHNHOF"), bruecke: cSt.includes("BRUECKE") });
      }
    }
  },
};
