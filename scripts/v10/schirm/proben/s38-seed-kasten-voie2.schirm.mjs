// voie2 — seme le Kasten B-A2-04 (KW courante), ouvre un jour, et prend une
// capture + dump du DOM pour reperer le controle d'ajout d'un homme.
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";
import { mkdirSync } from "node:fs";

export const probe = {
  nom: "s38-seed-kasten-voie2",
  braucht: "sitzung",
  origine: "S38 — seme le Kasten B-A2-04 pour y poser Yusuf Demir (recon du controle d'ajout)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `seed : session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "seed : Administrator actif");

    const nav = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.ok(nav.ok, `seed : Wochenplan atteint${nav.ok ? "" : ` — ${nav.grund}`}`);
    if (!nav.ok) return;
    await o.attendre(2000);

    const dejaLa = await page.evaluate(() => (document.body.innerText || "").includes("B-A2-04"));
    o.mesure("seed_kasten_ba204_deja_present", dejaLa);

    if (!dejaLa) {
      const clic = await page.evaluate(() => {
        const btn = [...document.querySelectorAll("button.btn-dark")].find((b) => /Baustelle/.test(b.innerText || ""));
        if (!btn) return { ok: false };
        btn.click();
        return { ok: true };
      });
      o.mesure("seed_clic_ajouter_baustelle", clic);
      await o.attendre(1200);
      const rempli = await page.evaluate(() => {
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
        const nameInp = document.querySelector("input.k2-name");
        if (!nameInp) return { ok: false, motif: "champ k2-name introuvable" };
        setter.call(nameInp, "B-A2-04");
        nameInp.dispatchEvent(new Event("input", { bubbles: true }));
        return { ok: true };
      });
      o.mesure("seed_kasten_nom_saisi", rempli);
      await o.attendre(1000);
      // Coche Jeudi (Do) uniquement, pour coller au scenario (24.09 est un jeudi).
      const jour = await page.evaluate(() => {
        const boutons = [...document.querySelectorAll("button")].filter((b) => /^(Mo|Di|Mi|Do|Fr|Sa|So)$/.test((b.innerText || "").trim()));
        const b = boutons.find((x) => (x.innerText || "").trim() === "Do");
        if (b) { b.click(); return true; }
        return false;
      });
      o.mesure("seed_jour_do_coche", jour);
      await o.attendre(1200);
    }

    // Ouvre le detail du Kasten B-A2-04 s'il n'est pas deja ouvert (clique son titre).
    const ouvert = await page.evaluate(() => (!!document.getElementById("k2-detail")));
    o.mesure("seed_detail_deja_ouvert", ouvert);
    if (!ouvert) {
      await klickText(page, "B-A2-04");
      await o.attendre(1500);
    }

    // Dump complet du bloc k2-day (Do) pour reperer le controle d'ajout d'un homme.
    const dump = await page.evaluate(() => {
      const detail = document.getElementById("k2-detail");
      if (!detail) return { ok: false, motif: "k2-detail absent" };
      const days = [...detail.querySelectorAll(".k2-day")];
      const cible = days[0]; // le seul jour coche (Do)
      return { ok: !!cible, nbJours: days.length, html: cible ? cible.outerHTML.slice(0, 6000) : null };
    });
    o.mesure("seed_kasten_day_dump", dump);

    await page.screenshot({ path: "C:/Users/wilfr/josan-app/docs/AUTOPILOT/V10/BILDER/2026-09-05/s38-seed-kasten.png", fullPage: true }).catch((e) => o.mesure("seed_screenshot_err", String(e)));
  },
};
