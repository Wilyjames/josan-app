import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

export const probe = {
  nom: "s04-diag-refus",
  braucht: "sitzung",
  origine: "S04 — diagnostic : pourquoi « Gemeldet als » refuse Marek Nowak malgre la fiche Stammdaten existante. Lit le toast d'erreur EXACT.",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, "session connectee");
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "Administrator actif");
    const navW = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.ok(navW.ok, "Wochenplan atteint");
    await o.attendre(2000);
    await page.evaluate(() => {
      const sel = document.querySelector('select[aria-label="Woche wählen"]');
      const opts = [...sel.options].map((o) => o.text);
      const idx = opts.findIndex((t) => t.includes("37"));
      sel.value = String(idx); sel.dispatchEvent(new Event("change", { bubbles: true }));
    });
    await o.attendre(2200);
    await page.evaluate(() => {
      const el = [...document.querySelectorAll("*")].filter((e) => (e.textContent || "").trim() === "BS-KETTE-NORD" && e.children.length === 0);
      const cible = el.find((e) => !e.closest("nav")) || el[0];
      if (cible) { cible.scrollIntoView({ block: "center" }); cible.click(); }
    });
    await o.attendre(1800);

    const avant = await page.evaluate(() => (document.body.innerText.match(/Neuer Mitarbeiter/g) || []).length);
    o.mesure("s04d_check_stammdaten_dispo", avant);

    const pose = await page.evaluate(() => {
      const cible = [...document.querySelectorAll("input.k2-name")].find((i) => i.value === "BS-KETTE-NORD");
      let conteneur = cible.closest("div"); let p = 0;
      while (conteneur && p < 8 && conteneur.querySelectorAll(".k2-day").length === 0) { conteneur = conteneur.parentElement; p++; }
      const jour = [...conteneur.querySelectorAll(".k2-day")].find((j) => (j.querySelector(".k2-dn")?.textContent || "") === "Donnerstag");
      const tr = jour.querySelectorAll("table.k2-team tbody tr")[1]; // Marek = 2e ligne
      const inp = tr.querySelector('td input[placeholder="Name …"]');
      const funktion = tr.querySelector("td select")?.value;
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      setter.call(inp, "Marek Nowak");
      inp.dispatchEvent(new Event("input", { bubbles: true }));
      return { funktion, id: inp.id || null };
    });
    o.mesure("s04d_pose", pose);
    await o.attendre(400);
    // blur explicite
    await page.evaluate(() => {
      const cible = [...document.querySelectorAll("input.k2-name")].find((i) => i.value === "BS-KETTE-NORD");
      let conteneur = cible.closest("div"); let p = 0;
      while (conteneur && p < 8 && conteneur.querySelectorAll(".k2-day").length === 0) { conteneur = conteneur.parentElement; p++; }
      const jour = [...conteneur.querySelectorAll(".k2-day")].find((j) => (j.querySelector(".k2-dn")?.textContent || "") === "Donnerstag");
      const tr = jour.querySelectorAll("table.k2-team tbody tr")[1];
      const inp = tr.querySelector('td input[placeholder="Name …"]');
      inp.dispatchEvent(new Event("blur", { bubbles: true }));
    });
    await o.attendre(1500);
    const toastTexte = await page.evaluate(() => [...document.querySelectorAll(".toasts .toast")].map((t) => t.innerText));
    o.mesure("s04d_toast", toastTexte);
    const valeurFinale = await page.evaluate(() => {
      const cible = [...document.querySelectorAll("input.k2-name")].find((i) => i.value === "BS-KETTE-NORD");
      let conteneur = cible.closest("div"); let p = 0;
      while (conteneur && p < 8 && conteneur.querySelectorAll(".k2-day").length === 0) { conteneur = conteneur.parentElement; p++; }
      const jour = [...conteneur.querySelectorAll(".k2-day")].find((j) => (j.querySelector(".k2-dn")?.textContent || "") === "Donnerstag");
      const tr = jour.querySelectorAll("table.k2-team tbody tr")[1];
      const inp = tr.querySelector('td input[placeholder="Name …"]');
      return inp.value;
    });
    o.mesure("s04d_valeur_finale", valeurFinale);
    // datalist k2-manames — les candidats connus.
    const datalist = await page.evaluate(() => {
      const dl = document.getElementById("k2-manames");
      return dl ? [...dl.querySelectorAll("option")].map((o) => o.value).filter((v) => /Marek|Ali|Hasan|Piotr/i.test(v)) : null;
    });
    o.mesure("s04d_datalist_troupe", datalist);
    o.ok(true, "diagnostic termine");
    await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05/s04c-diag.png", fullPage: true }).catch(() => {});
  },
};
