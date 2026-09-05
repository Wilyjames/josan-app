import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

const setVal = (el, val) => {
  const proto = el.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
  setter.call(el, val);
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
};

const texteEcran = (page, n=3000) => page.evaluate((n2) => {
  const nav = document.querySelector(".side-nav");
  const ancien = nav ? nav.style.display : null;
  if (nav) nav.style.display = "none";
  const t = (document.body.innerText||"").replace(/\s+/g," ").trim();
  if (nav) nav.style.display = ancien||"";
  return t.slice(0, n2);
}, n);

export const probe = {
  nom: "s18-richtigstellung-soumettre",
  braucht: "sitzung",
  origine: "S18 joue — soumettre la Richtigstellung, verifier append-only, tenter suppression sous master",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `le profil arrive connecte${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role master/Administrator est actif");

    const nav = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
    o.ok(nav.ok, "Verlauf atteint");
    await o.attendre(1800);

    const nbAvant = await page.evaluate(() => {
      const m = (document.body.innerText||"").match(/(\d+)\s*EINTRÄGE \(AKTUELL\)/);
      return m ? Number(m[1]) : null;
    });
    o.mesure("s18b_nb_avant", nbAvant);

    // cliquer sur "Diese Eintragung richtigstellen" de la 1ere ligne qui l'offre
    const clic = await page.evaluate(() => {
      const b = [...document.querySelectorAll("button, a, span")]
        .find((x) => /^\s*✎?\s*Diese Eintragung richtigstellen/i.test((x.innerText||x.textContent||"").trim()));
      if (!b) return false;
      b.scrollIntoView({ block: "center" });
      b.click();
      return true;
    });
    o.ok(clic, "richtigstellen clique (1ere ligne)");
    await o.attendre(1200);

    // essayer de trouver le champ "Was war falsch" ; sinon cliquer "Korrektur eintragen"
    // (etape intermediaire de confirmation) puis reessayer.
    let rempli = await page.evaluate(() => {
      const champ = [...document.querySelectorAll("input[type=text]")]
        .find((x) => x.offsetParent !== null && (x.placeholder||"").includes("Was war falsch"));
      if (!champ) return false;
      const proto = window.HTMLInputElement.prototype;
      const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
      setter.call(champ, "MESURE S18 (voie2) — motif de test : verification du mecanisme append-only, aucune donnee reelle touchee.");
      champ.dispatchEvent(new Event("input", { bubbles: true }));
      champ.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    });
    o.mesure("s18b_rempli_essai1", rempli);
    if (!rempli) {
      const diag = await page.evaluate(() => ({
        boutonsVisibles: [...document.querySelectorAll("button")].filter((b) => b.offsetParent !== null)
          .map((b) => (b.innerText||"").trim()).filter(Boolean).slice(0, 15),
        inputsVisibles: [...document.querySelectorAll("input")].filter((x) => x.offsetParent !== null)
          .map((x) => x.placeholder),
      }));
      o.mesure("s18b_diag_apres_echec", diag);
      await o.attendre(1500);
      rempli = await page.evaluate(() => {
        const champ = [...document.querySelectorAll("input[type=text]")]
          .find((x) => x.offsetParent !== null && (x.placeholder||"").includes("Was war falsch"));
        if (!champ) return false;
        const proto = window.HTMLInputElement.prototype;
        const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
        setter.call(champ, "MESURE S18 (voie2) — motif de test.");
        champ.dispatchEvent(new Event("input", { bubbles: true }));
        champ.dispatchEvent(new Event("change", { bubbles: true }));
        return true;
      });
    }
    o.ok(rempli, "champ « Was war falsch ? » rempli");
    await o.attendre(500);

    // soumettre
    const soumis = await page.evaluate(() => {
      const b = [...document.querySelectorAll("button")].find((x) => /Korrektur eintragen/i.test(x.innerText||""));
      if (!b) return { ok: false, motif: "bouton absent" };
      if (b.disabled) return { ok: false, motif: "bouton desactive" };
      b.click();
      return { ok: true };
    });
    o.mesure("s18b_soumission", soumis);
    await o.attendre(2000);

    const apres = await texteEcran(page, 2000);
    o.mesure("s18b_verlauf_apres_texte", apres);
    const nbApres = await page.evaluate(() => {
      const m = (document.body.innerText||"").match(/(\d+)\s*EINTRÄGE \(AKTUELL\)/);
      return m ? Number(m[1]) : null;
    });
    o.mesure("s18b_nb_apres", nbApres);
    o.ok(nbApres !== null && nbAvant !== null && nbApres === nbAvant + 1,
      `le compte d'entrees augmente de 1 (avant ${nbAvant}, apres ${nbApres}) — append-only, rien n'est ecrase`);
    o.mesure("s18b_richtiggestellt_visible", /richtiggestellt/i.test(apres));

    try { await page.screenshot({ path: "s18-richtigstellung-apres-soumission.png" }); } catch { /* pas bloquant */ }

    // tenter une suppression : chercher un bouton loeschen/entfernen/🗑 SUR une ligne de Verlauf
    const suppression = await page.evaluate(() => {
      const zone = document.body;
      const boutons = [...zone.querySelectorAll("button")]
        .filter((b) => /löschen|entfernen|🗑/i.test(b.innerText||"") && !b.closest(".side-nav"));
      return { compte: boutons.length, textes: boutons.slice(0, 5).map((b) => b.innerText.trim()) };
    });
    o.mesure("s18b_boutons_suppression_verlauf", suppression);

    o.ok(true, "S18 : richtigstellung jouee et relue");
  },
};
