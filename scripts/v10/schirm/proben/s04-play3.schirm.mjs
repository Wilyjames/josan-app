import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

export const probe = {
  nom: "s04-play3",
  braucht: "sitzung",
  origine: "S04 — ouverture directe de la carte Donnerstag BS-KETTE-NORD (selecteur precis par colonne de jour)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, "session connectee");
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "Administrator actif");
    const nav = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.ok(nav.ok, `Wochenplan atteint${nav.ok ? "" : ` — ${nav.grund}`}`);
    await o.attendre(2000);

    const res = await page.evaluate(() => {
      // Trouve le noeud texte "10" qui EST le libelle du jour (petit, isole), puis remonte
      // a son conteneur de colonne, et cherche dedans le premier bloc BS-KETTE-NORD.
      const tousLesElements = [...document.querySelectorAll("body *")];
      const candJour = tousLesElements.find((e) => e.childElementCount === 0 && (e.textContent || "").trim() === "10"
        && e.closest && (e.closest("div,section,article") || {}).innerText && /DO/.test(e.parentElement ? e.parentElement.innerText : ""));
      if (!candJour) return { ok: false, etape: "jour introuvable" };
      // Remonte jusqu'a un ancetre dont innerText contient BS-KETTE-NORD et dont la taille est raisonnable (colonne du jour).
      let colonne = candJour;
      for (let i = 0; i < 8 && colonne; i++) {
        if (colonne.innerText && colonne.innerText.includes("BS-KETTE-NORD") && colonne.innerText.length < 2000) break;
        colonne = colonne.parentElement;
      }
      if (!colonne || !colonne.innerText.includes("BS-KETTE-NORD")) return { ok: false, etape: "colonne introuvable", texteJourParent: candJour.parentElement ? candJour.parentElement.innerText.slice(0, 200) : null };
      // Dans cette colonne, cherche le bloc de la ligne BS-KETTE-NORD (le plus petit descendant qui la contient).
      const descendants = [...colonne.querySelectorAll("*")].filter((e) => (e.innerText || "").includes("BS-KETTE-NORD"));
      descendants.sort((a, b) => a.innerText.length - b.innerText.length);
      const blocBS = descendants[0];
      if (!blocBS) return { ok: false, etape: "bloc BS-KETTE-NORD introuvable dans la colonne" };
      // Clique sur le texte du role (ex "100 SI") a l'interieur du bloc, ou a defaut le bloc lui-meme.
      const roleEl = [...blocBS.querySelectorAll("*")].find((e) => /\d{2,3}\s*(SI|BÜP|SA|HIB)/.test((e.textContent || "").trim()) && e.childElementCount === 0);
      const cible = roleEl || blocBS;
      cible.scrollIntoView({ block: "center" });
      cible.click();
      return { ok: true, etape: "clique", texteCible: (cible.textContent || "").slice(0, 60), texteBloc: blocBS.innerText.slice(0, 300) };
    });
    o.mesure("s04_play3_resultat_clic", res);
    await o.attendre(1500);
    const apres = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 2500));
    o.mesure("s04_play3_dom_apres", apres);

    // capture d'ecran pour preuve visuelle
    await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05/s04-play3-apres-clic.png" }).catch(() => {});
  },
};
