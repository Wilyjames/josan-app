import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

export const probe = {
  nom: "s16-nettoyage2",
  braucht: "sitzung",
  origine: "nettoyage voie2, essai 2 — cibler le bloc sans nom par ses propres enfants",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `le profil arrive connecte${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role master/Administrator est actif");

    const nav = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.ok(nav.ok, "Wochenplan atteint");
    await o.attendre(1800);

    const diag = await page.evaluate(() => {
      const cartes = [...document.querySelectorAll(".wm-card")];
      return cartes.map((c, i) => ({ i, cls: c.className, txt: (c.textContent||"").replace(/\s+/g," ").trim().slice(0, 80) }));
    });
    o.mesure("n2_cartes", diag);

    // cliquer la premiere carte dont le texte propre commence par un tiret / ne contient pas BS-KETTE
    const clic = await page.evaluate(() => {
      const cartes = [...document.querySelectorAll(".wm-card")];
      const cible = cartes.find((c) => {
        const t = (c.textContent || "").trim();
        return /durchgehend—/i.test(t) && !t.includes("BS-KETTE");
      });
      if (!cible) return { ok: false };
      cible.scrollIntoView({ block: "center" });
      cible.click();
      return { ok: true, txt: (cible.textContent||"").slice(0, 100) };
    });
    o.mesure("n2_clic", clic);
    await o.attendre(1200);

    if (clic.ok) {
      const boutons = await page.evaluate(() => [...new Set([...document.querySelectorAll("button")]
        .map((b) => (b.innerText||"").replace(/\s+/g," ").trim()).filter(Boolean))].filter((b) => b.length < 30));
      o.mesure("n2_boutons_apres_ouverture", boutons);
      try { await page.screenshot({ path: "s16-nettoyage2-ouvert.png" }); } catch { /* pas bloquant */ }
    }

    o.ok(true, "diag termine");
  },
};
