import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

export const probe = {
  nom: "s04-verif-semis",
  braucht: "sitzung",
  origine: "S04 — verification APRES RECHARGEMENT (F5 reel via nouvelle navigation) que les postes semes (Do/Fr, BS-KETTE-NORD, KW37) ont vraiment ete acceptes par le magasin, et pas seulement affiches localement (StabilesFeld peut refuser en silence, cf. commentaire S01 du fichier).",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, "session connectee");
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "Administrator actif");

    const navW = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.ok(navW.ok, "Wochenplan atteint");
    await o.attendre(2000);
    const semaine = await page.evaluate(() => {
      const sel = document.querySelector('select[aria-label="Woche wählen"]');
      const opts = [...sel.options].map((o) => o.text);
      const idx = opts.findIndex((t) => t.includes("37"));
      sel.value = String(idx); sel.dispatchEvent(new Event("change", { bubbles: true }));
      return opts[idx];
    });
    o.mesure("s04v_semaine", semaine);
    await o.attendre(2200);

    const carteCliquee = await page.evaluate(() => {
      const el = [...document.querySelectorAll("*")].filter((e) => (e.textContent || "").trim() === "BS-KETTE-NORD" && e.children.length === 0);
      const cible = el.find((e) => !e.closest("nav")) || el[0];
      if (!cible) return false;
      cible.scrollIntoView({ block: "center" }); cible.click(); return true;
    });
    o.ok(carteCliquee, "panneau rouvert apres rechargement");
    await o.attendre(1800);

    const postes = await page.evaluate(() => {
      const cible = [...document.querySelectorAll("input.k2-name")].find((i) => i.value === "BS-KETTE-NORD");
      if (!cible) return { ok: false };
      let conteneur = cible.closest("div"); let p = 0;
      while (conteneur && p < 8 && conteneur.querySelectorAll(".k2-day").length === 0) { conteneur = conteneur.parentElement; p++; }
      const out = {};
      for (const jour of conteneur.querySelectorAll(".k2-day")) {
        const nom = jour.querySelector(".k2-dn")?.textContent || "?";
        const uhrzeit = jour.querySelector("input.k2-in.t")?.value || null;
        const lignes = [...jour.querySelectorAll("table.k2-team tbody tr")].map((tr) => {
          const gemeldet = tr.querySelector('td input[placeholder="Name …"]');
          return gemeldet ? gemeldet.value : "(absent)";
        });
        out[nom] = { uhrzeit, lignes };
      }
      return { ok: true, out };
    });
    o.mesure("s04v_postes_apres_reload", postes);
    o.ok(postes.ok && postes.out.Donnerstag && postes.out.Donnerstag.lignes.filter(Boolean).length === 4,
      `4 noms persistes sur Donnerstag apres rechargement — lu: ${JSON.stringify(postes.out && postes.out.Donnerstag)}`);
    await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05/s04c-verif-semis.png", fullPage: true }).catch(() => {});
  },
};
