import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

export const probe = {
  nom: "s04-etat-actuel",
  braucht: "sitzung",
  origine: "S04/S05/S06 — passage de confirmation, voie2. Reconnaissance PREALABLE 2 : localisation directe du bloc BS-KETTE-NORD sur KW37 via input.k2-name (pas de clic sur du texte ambigu).",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, "session connectee");
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "Administrator actif");

    const nav = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.ok(nav.ok, `Wochenplan atteint${nav.ok ? "" : ` — ${nav.grund}`}`);
    await o.attendre(2000);

    // Selectionne KW37 via le WeekPicker.
    const semaineChoisie = await page.evaluate(() => {
      const sel = document.querySelector('select[aria-label="Woche wählen"]');
      if (!sel) return { ok: false, raison: "select absent" };
      const opts = [...sel.options].map((o) => o.text);
      const idx = opts.findIndex((t) => /\b37\b/.test(t));
      if (idx < 0) return { ok: false, raison: "KW37 absente des options", opts };
      sel.value = String(idx);
      sel.dispatchEvent(new Event("change", { bubbles: true }));
      return { ok: true, opts, choisi: opts[idx] };
    });
    o.mesure("s04_semaine_choisie", semaineChoisie);
    o.ok(semaineChoisie.ok, `KW37 selectionnee dans le WeekPicker${semaineChoisie.ok ? "" : ` — ${semaineChoisie.raison}`}`);
    await o.attendre(2500);

    const kwAffichee = await page.evaluate(() => (document.querySelector(".wm-kw")?.textContent) || (document.body.innerText || "").match(/KW\s*\d+/)?.[0] || null);
    o.mesure("s04_kw_affichee_apres_choix", kwAffichee);

    // La carte wm ne porte que le TITRE en texte — clic pour ouvrir le panneau k2.
    const carteCliquee = await page.evaluate(() => {
      const el = [...document.querySelectorAll("*")].filter((e) => (e.textContent || "").trim() === "BS-KETTE-NORD" && e.children.length === 0);
      const cible = el.find((e) => !e.closest("nav")) || el[0];
      if (!cible) return { ok: false, nCandidats: el.length };
      cible.scrollIntoView({ block: "center" });
      cible.click();
      return { ok: true, nCandidats: el.length };
    });
    o.mesure("s04_carte_cliquee", carteCliquee);
    o.ok(carteCliquee.ok, `carte BS-KETTE-NORD cliquee sur KW37${carteCliquee.ok ? "" : ` — ${JSON.stringify(carteCliquee)}`}`);
    await o.attendre(1800);

    // Cherche directement l'input.k2-name portant BS-KETTE-NORD.
    const bloc = await page.evaluate(() => {
      const inputs = [...document.querySelectorAll("input.k2-name")];
      const valeurs = inputs.map((i) => i.value);
      const cible = inputs.find((i) => i.value === "BS-KETTE-NORD");
      if (!cible) return { ok: false, valeurs };
      cible.scrollIntoView({ block: "center" });
      // Compte les sections .k2-day dans le meme bloc (ancetre commun).
      let conteneur = cible.closest("div");
      let profondeur = 0;
      while (conteneur && profondeur < 8 && conteneur.querySelectorAll(".k2-day").length === 0) {
        conteneur = conteneur.parentElement; profondeur++;
      }
      const joursOuverts = conteneur ? [...conteneur.querySelectorAll(".k2-day .k2-dn")].map((e) => e.textContent) : [];
      return { ok: true, valeurs, joursOuverts, profondeur };
    });
    o.mesure("s04_bloc_trouve", bloc);
    o.ok(bloc.ok, `input.k2-name BS-KETTE-NORD trouve sur KW37${bloc.ok ? "" : ` — valeurs presentes: ${JSON.stringify(bloc.valeurs)}`}`);
    await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05/s04c-bloc-trouve.png", fullPage: true }).catch(() => {});

    if (bloc.ok) {
      // Dump des postes "Gemeldet als" (placeholder "Name …") par jour, pour Donnerstag et Freitag.
      const postes = await page.evaluate(() => {
        const cible = [...document.querySelectorAll("input.k2-name")].find((i) => i.value === "BS-KETTE-NORD");
        let conteneur = cible.closest("div"); let p = 0;
        while (conteneur && p < 8 && conteneur.querySelectorAll(".k2-day").length === 0) { conteneur = conteneur.parentElement; p++; }
        if (!conteneur) return { ok: false };
        const out = {};
        for (const jour of conteneur.querySelectorAll(".k2-day")) {
          const nom = jour.querySelector(".k2-dn")?.textContent || "?";
          const uhrzeit = jour.querySelector("input.k2-in.t")?.value || null;
          const lignes = [...jour.querySelectorAll("table.k2-team tbody tr")].map((tr) => {
            const fn = tr.querySelector("td select")?.value || null;
            const gemeldet = tr.querySelector('td input[placeholder="Name …"]');
            return { fn, gemeldet: gemeldet ? gemeldet.value : "(input absent)" };
          });
          out[nom] = { uhrzeit, lignes };
        }
        return { ok: true, out };
      });
      o.mesure("s04_postes_par_jour", postes);
    }
  },
};
