// ============================================================
//  RECON — voie 3, lot S11-S15 (phase 100 scenarios terrain, hors V10).
//  Sonde de reconnaissance : mesure quels ecrans/boutons/formulaires
//  existent reellement, pour armer les sondes s11..s15 avec des
//  selecteurs vrais plutot que supposes. N'ecrit rien de permanent.
// ============================================================
import { klickText } from "../../gemeinsam.mjs";
import { naviZu, assurerAdministrator } from "./_a9-navi.mjs";

export const probe = {
  nom: "s1x-voie3-recon",
  braucht: "sitzung",
  origine: "voie3 · reconnaissance S11-S15",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    await o.attendre(2500);
    const ok1 = await assurerAdministrator(page, o);
    o.ok(ok1, "Administrator accessible");

    // groupes du menu
    const groupes = await page.evaluate(() => [...document.querySelectorAll(".side-grp-h")].map(b => b.innerText.replace(/\s+/g," ").trim()));
    o.mesure("groupes_menu", groupes);

    // ouvrir CHAQUE groupe et lister ses entrees
    const parGroupe = {};
    for (const g of groupes) {
      await page.evaluate((g) => {
        const h = [...document.querySelectorAll(".side-grp-h")].find(b => b.innerText.replace(/\s+/g," ").trim() === g);
        if (h) { h.scrollIntoView({block:"center"}); h.click(); }
      }, g);
      await o.attendre(400);
      const entrees = await page.evaluate((g) => {
        const h = [...document.querySelectorAll(".side-grp-h")].find(b => b.innerText.replace(/\s+/g," ").trim() === g);
        if (!h || !h.nextElementSibling) return [];
        return [...h.nextElementSibling.querySelectorAll("button")].map(b=>b.innerText.replace(/\s+/g," ").trim());
      }, g);
      parGroupe[g] = entrees;
    }
    o.mesure("entrees_par_groupe", parGroupe);
    await page.screenshot({ path: "v10-s1x-recon-menu.jpeg", type: "jpeg", quality: 60 });

    // Datencenter : bouton d'ajout d'un Mitarbeiter
    const nav1 = await naviZu(page, o, "PLANUNG", "Datencenter");
    o.mesure("nav_datencenter", nav1);
    if (nav1.ok) {
      await o.attendre(1200);
      const btns = await page.evaluate(() => [...document.querySelectorAll("button")].map(b=>b.innerText.trim()).filter(t=>/\+|anlegen|neu/i.test(t)).slice(0,20));
      o.mesure("datencenter_boutons_ajout", btns);
      await page.screenshot({ path: "v10-s1x-recon-datencenter.jpeg", type: "jpeg", quality: 60 });
    }

    // Kraftstoff
    const nav2 = await naviZu(page, o, "PLANUNG", "Kraftstoff");
    o.mesure("nav_kraftstoff", nav2);
    if (nav2.ok) {
      await o.attendre(1200);
      const titres = await page.evaluate(() => [...document.querySelectorAll("section.sec .sec-t")].map(s=>s.innerText));
      o.mesure("kraftstoff_titres", titres);
      const seg = await page.evaluate(() => [...document.querySelectorAll("button")].map(b=>b.innerText.trim()).filter(Boolean).slice(0,40));
      o.mesure("kraftstoff_boutons", seg);
      await page.screenshot({ path: "v10-s1x-recon-kraftstoff.jpeg", type: "jpeg", quality: 60 });
    }

    // Lohn (automatisch) segments
    const nav3 = await naviZu(page, o, "VERWALTUNG", "Lohn (automatisch)");
    o.mesure("nav_lohn_automatisch", nav3);
    if (nav3.ok) {
      await o.attendre(1500);
      const seg = await page.evaluate(() => [...document.querySelectorAll(".plan-toolbar .seg2 button")].map(b=>b.innerText.trim()));
      o.mesure("lohn_segments", seg);
      await page.screenshot({ path: "v10-s1x-recon-lohn.jpeg", type: "jpeg", quality: 60 });
      // essayer chaque segment et lister son titre + presence Abschluss/DATEV/Buero
      for (const s of seg) {
        await page.evaluate((s) => {
          const btn = [...document.querySelectorAll(".plan-toolbar .seg2 button")].find(b=>b.innerText.trim()===s);
          if (btn) btn.click();
        }, s);
        await o.attendre(1000);
        const titres2 = await page.evaluate(() => [...document.querySelectorAll("section.sec .sec-t")].map(x=>x.innerText));
        const boutons2 = await page.evaluate(() => [...document.querySelectorAll("button")].map(b=>b.innerText.trim()).filter(t=>/abschlie|DATEV|export|Buero|Büro|öffnen|schließ/i.test(t)));
        o.mesure(`lohn_segment_${s}`, { titres: titres2, boutons_pertinents: boutons2 });
      }
      await page.screenshot({ path: "v10-s1x-recon-lohn-segments.jpeg", type: "jpeg", quality: 60 });
    }

    // Lohn-Monat (menu distinct)
    const nav4 = await naviZu(page, o, "VERWALTUNG", "Lohn-Monat");
    o.mesure("nav_lohn_monat", nav4);
    if (nav4.ok) {
      await o.attendre(1200);
      const titres4 = await page.evaluate(() => [...document.querySelectorAll("section.sec .sec-t")].map(x=>x.innerText));
      const boutons4 = await page.evaluate(() => [...document.querySelectorAll("button")].map(b=>b.innerText.trim()).filter(Boolean).slice(0,40));
      o.mesure("lohn_monat_ecran", { titres: titres4, boutons: boutons4 });
      await page.screenshot({ path: "v10-s1x-recon-lohn-monat.jpeg", type: "jpeg", quality: 60 });
    }

    // Mein Konto (Demo-Modus?)
    const nav5 = await naviZu(page, o, "TEAM", "Mein Konto");
    o.mesure("nav_mein_konto", nav5);
    if (nav5.ok) {
      await o.attendre(1000);
      const bodyTxt5 = await page.evaluate(() => document.body.innerText);
      o.mesure("mein_konto_mentionne_demo", /Demo/i.test(bodyTxt5));
      await page.screenshot({ path: "v10-s1x-recon-konto.jpeg", type: "jpeg", quality: 60 });
    }
    // barre superieure : Demo toggle eventuel
    const demoTop = await page.evaluate(() => [...document.querySelectorAll("button, .badge, .chip")].some(b=>/Demo/i.test(b.innerText||"")));
    o.mesure("demo_bouton_top", demoTop);

    o.ok(true, "recon terminee");
  },
};
