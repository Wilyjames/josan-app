import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

export const probe = {
  nom: "s04-reparation-finale",
  braucht: "sitzung",
  origine: "S04 — reparation precise et complete du Kasten endommage par erreur (renomme « Ali Demir », Do/Fr retires de la recurrence, Ansprechpartner et deux FUNKTION-Name pollues). Restaure le sol partage EXACTEMENT comme trouve avant intervention.",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, "session connectee");
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "Administrator actif");
    const nav = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.ok(nav.ok, `Wochenplan atteint${nav.ok ? "" : ` — ${nav.grund}`}`);
    await o.attendre(2500);

    // Ouvre le Kasten via son nom actuel "Ali Demir" (endommage) dans la colonne Montag.
    const ouvert = await page.evaluate(() => {
      const el = [...document.querySelectorAll("*")].filter((e) => (e.textContent || "").trim() === "Ali Demir" && e.children.length === 0);
      // Le plus petit element portant EXACTEMENT ce texte, dans le Wochenplan (pas la sidebar MITARBEITER-ANSICHT qui porte "AD Ali Demir" avec l'initiale collee).
      const cible = el.find((e) => e.closest("body")); // tous valides ; on prend le premier trouve dans le plan (pas un bouton sidebar, qui porterait aussi une icone AD)
      const cibleFiltre = el.find((e) => !e.closest("nav")) || el[0];
      if (!cibleFiltre) return { ok: false, nCandidats: el.length };
      cibleFiltre.scrollIntoView({ block: "center" });
      cibleFiltre.click();
      return { ok: true, nCandidats: el.length };
    });
    o.ok(ouvert.ok, `le panneau du Kasten endommage s'ouvre via son nom actuel « Ali Demir »${ouvert.ok ? "" : ` — ${JSON.stringify(ouvert)}`}`);
    await o.attendre(1500);
    await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05/s04-reparation-panneau-ouvert.png" }).catch(() => {});

    // 1) Restaure le Baustellen-Name.
    const nomRestaure = await page.evaluate(() => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      const inp = document.querySelector("input.k2-name");
      if (!inp) return { ok: false };
      setter.call(inp, "BS-KETTE-NORD");
      inp.dispatchEvent(new Event("input", { bubbles: true }));
      inp.dispatchEvent(new Event("change", { bubbles: true }));
      inp.dispatchEvent(new Event("blur", { bubbles: true }));
      return { ok: true, valeur: inp.value };
    });
    o.mesure("s04_reparation_nom", nomRestaure);
    await o.attendre(800);

    // 2) Rebascule Do et Fr (restaure Mo-Fr).
    const bascule = await page.evaluate(() => {
      const boutons = [...document.querySelectorAll("button")].filter((b) => /^(Do|Fr)$/.test((b.innerText || "").trim()));
      boutons.forEach((b) => b.click());
      return boutons.length;
    });
    o.mesure("s04_reparation_bascule_jours", bascule);
    await o.attendre(1000);

    // 3) Vide l'Ansprechpartner (input dont le placeholder contient "Ansprechpartner").
    const ansEffacee = await page.evaluate(() => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      const inp = [...document.querySelectorAll("input")].find((i) => /Ansprechpartner/i.test(i.placeholder || ""));
      if (!inp) return { ok: false };
      setter.call(inp, "");
      inp.dispatchEvent(new Event("input", { bubbles: true }));
      inp.dispatchEvent(new Event("change", { bubbles: true }));
      inp.dispatchEvent(new Event("blur", { bubbles: true }));
      return { ok: true, valeur: inp.value };
    });
    o.mesure("s04_reparation_ansprechpartner", ansEffacee);
    await o.attendre(800);

    // 4) Vide les deux champs FUNKTION-Name pollues (Hasan Yilmaz, Piotr Kowal) pour retrouver "Name ...".
    const funktionEffaces = await page.evaluate(() => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      const rows = [...document.querySelectorAll("table, div")].find(() => false); // no-op, on cible directement par valeur
      const inputs = [...document.querySelectorAll("input")].filter((i) => i.value === "Hasan Yilmaz" || i.value === "Piotr Kowal");
      const faits = inputs.map((i) => {
        const avant = i.value;
        setter.call(i, "");
        i.dispatchEvent(new Event("input", { bubbles: true }));
        i.dispatchEvent(new Event("change", { bubbles: true }));
        i.dispatchEvent(new Event("blur", { bubbles: true }));
        return { avant, apres: i.value };
      });
      return faits;
    });
    o.mesure("s04_reparation_funktion_efface", funktionEffaces);
    await o.attendre(1000);
    await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05/s04-reparation-avant-fermeture.png" }).catch(() => {});

    // Ferme le panneau.
    await page.evaluate(() => {
      const b = [...document.querySelectorAll("button")].find((x) => /Zuklappen/.test(x.innerText || ""));
      if (b) b.click();
    });
    await o.attendre(2500);

    const dumpFinal = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
    o.mesure("s04_reparation_dump_final", dumpFinal);
    o.ok(dumpFinal.includes("BS-KETTE-NORD"), "BS-KETTE-NORD reapparait dans le nom du Kasten apres reparation");
    const idxDo = dumpFinal.indexOf("10 DO");
    const idxFr = dumpFinal.indexOf("11 FR");
    o.ok(dumpFinal.slice(idxDo, idxDo + 500).includes("BS-KETTE-NORD"), "BS-KETTE-NORD present le Donnerstag apres reparation");
    o.ok(dumpFinal.slice(idxFr, idxFr + 500).includes("BS-KETTE-NORD"), "BS-KETTE-NORD present le Freitag apres reparation");
    await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05/s04-reparation-finale.png", fullPage: true }).catch(() => {});
  },
};
