import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

export const probe = {
  nom: "s04-kw36-check",
  braucht: "sitzung",
  origine: "S04 — verification de KW36 (semaine reelle en cours) sur Wochenplan avant de semer un jour deja ecoule",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, "session connectee");
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "Administrator actif");

    const nav = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.ok(nav.ok, `Wochenplan atteint${nav.ok ? "" : ` — ${nav.grund}`}`);
    await o.attendre(2000);

    const enTeteAvant = await page.evaluate(() => {
      const m = (document.body.innerText || "").match(/KW\s*\d+\s*·\s*[\d.]+-[\d.]+\.\d+/);
      return m ? m[0] : null;
    });
    o.mesure("s04_kw36_entete_avant", enTeteAvant);

    // Clique la fleche "‹" pour reculer d'une semaine.
    const clicPrec = await page.evaluate(() => {
      const b = [...document.querySelectorAll("button")].find((x) => (x.innerText || "").trim() === "‹");
      if (b) { b.click(); return true; }
      return false;
    });
    o.mesure("s04_kw36_clic_precedent", clicPrec);
    await o.attendre(2000);

    const enTeteApres = await page.evaluate(() => {
      const m = (document.body.innerText || "").match(/KW\s*\d+\s*·\s*[\d.]+-[\d.]+\.\d+/);
      return m ? m[0] : null;
    });
    o.mesure("s04_kw36_entete_apres", enTeteApres);

    const dump = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
    const idx = dump.indexOf("KW ");
    o.mesure("s04_kw36_dump", dump.slice(idx, idx + 3500));
  },
};
