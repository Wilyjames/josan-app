// voie2 — recon d'appoint : structure de Wochenplan (Kasten B-A2-*, ajout
// d'un homme a une case), formulaire Anträge (types reels), et Personalakte
// de Daniel Frei (documents T2/T3/T4 medizinisch).
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

export const probe = {
  nom: "s37-38-39-recon2-voie2",
  braucht: "sitzung",
  origine: "recon d'appoint pour S37/S38/S39 (voie2)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `recon2 : session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "recon2 : Administrator actif");

    // ---- Wochenplan : chantiers B-A2-* deja presents cette semaine ?
    const navW = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.ok(navW.ok, `recon2 : Wochenplan atteint${navW.ok ? "" : ` — ${navW.grund}`}`);
    if (navW.ok) {
      await o.attendre(2000);
      const corps = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
      o.mesure("recon2_wochenplan_corps", corps.slice(0, 2000));
      const contientBA2 = ["B-A2-01", "B-A2-02", "B-A2-03", "B-A2-04"].filter((n) => corps.includes(n));
      o.mesure("recon2_wochenplan_ba2_presents", contientBA2);
      const contientDemir = corps.includes("Yusuf Demir") || corps.includes("Demir");
      o.mesure("recon2_wochenplan_demir_present", contientDemir);
      // Structure DOM d'un Kasten pour comprendre comment ajouter un homme.
      const kastenDom = await page.evaluate(() => {
        const k = document.querySelector(".k2, .kasten, [class*=kasten]");
        return k ? (k.outerHTML || "").slice(0, 1500) : null;
      });
      o.mesure("recon2_kasten_dom_echantillon", kastenDom);
    }

    // ---- Anträge : formulaire reel (types disponibles)
    const navA = await naviZu(page, o, "KOMMUNIKATION", "Anträge");
    o.ok(navA.ok, `recon2 : Anträge atteint${navA.ok ? "" : ` — ${navA.grund}`}`);
    if (navA.ok) {
      await o.attendre(1500);
      const corps = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
      const boutons = await page.evaluate(() => [...document.querySelectorAll("button")].map((b) => (b.innerText || "").trim()).filter(Boolean));
      o.mesure("recon2_antraege_corps", corps.slice(0, 1200));
      o.mesure("recon2_antraege_boutons", boutons.slice(0, 60));
    }

    // ---- Personalakte Daniel Frei : documents
    const navS = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    if (navS.ok) {
      await o.attendre(1500);
      const clicFrei = await klickText(page, "Daniel Frei");
      o.mesure("recon2_clic_daniel_frei", clicFrei);
      await o.attendre(1200);
      const corps = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
      o.mesure("recon2_frei_apres_clic_corps", corps.slice(0, 800));
    }
    const navD = await naviZu(page, o, "PERSONAL & KOSTEN", "Dokumente & Befähigungen");
    o.ok(navD.ok, `recon2 : Dokumente & Scheine atteint${navD.ok ? "" : ` — ${navD.grund}`}`);
    if (navD.ok) {
      await o.attendre(1500);
      const corps = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
      const idx = corps.indexOf("Frei");
      o.mesure("recon2_dokumente_frei_zone", idx >= 0 ? corps.slice(Math.max(0, idx - 100), idx + 500) : "Frei introuvable");
      o.mesure("recon2_dokumente_corps_debut", corps.slice(0, 600));
    }

    // ---- Lohn-Monat : ligne Yusuf Demir / Daniel Frei visibles sous Lohnbuchhaltung ?
    const navSt2 = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    const rL = await (async () => {
      const bascule = await klickText(page, "Profil wechseln");
      if (!bascule) return { ok: false };
      await o.attendre(1200);
      const clic = await klickText(page, "Lohnbuchhaltung");
      await o.attendre(1500);
      return { ok: !!clic };
    })();
    o.mesure("recon2_role_lohn_bascule", rL);
    if (rL.ok) {
      const navLM = await naviZu(page, o, "LOHN", "Lohn-Monat");
      o.ok(navLM.ok, `recon2 : Lohn-Monat atteint sous Lohnbuchhaltung${navLM.ok ? "" : ` — ${navLM.grund}`}`);
      if (navLM.ok) {
        await o.attendre(2000);
        const corps = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
        o.mesure("recon2_lohnmonat_corps", corps.slice(0, 1500));
      }
      const navPK = await naviZu(page, o, "PERSONAL & KOSTEN", "Medizin. Unterlagen");
      o.mesure("recon2_lohn_voit_medizin_group", navPK.ok);
    }
  },
};
