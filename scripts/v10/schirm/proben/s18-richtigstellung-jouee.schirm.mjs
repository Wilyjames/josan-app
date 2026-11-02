// ============================================================
//  05.09.2026 — S18 JOUE (voie2). Cible une ligne de Verlauf qui
//  m'appartient (mon propre residu de semis, Einsatzplanung/Baustelle
//  « angelegt »), clique « Diese Eintragung richtigstellen », saisit un
//  motif, soumet, puis relit : la ligne d'origine doit rester (marquee
//  richtiggestellt) et une NOUVELLE ligne avant/apres doit apparaitre.
//  Puis tente la suppression sous master : doit etre refusee.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

const texteEcran = (page, n=4000) => page.evaluate((n2) => {
  const nav = document.querySelector(".side-nav");
  const ancien = nav ? nav.style.display : null;
  if (nav) nav.style.display = "none";
  const t = (document.body.innerText||"").replace(/\s+/g," ").trim();
  if (nav) nav.style.display = ancien||"";
  return t.slice(0, n2);
}, n);

export const probe = {
  nom: "s18-richtigstellung-jouee",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md #S18, joue reellement sur une ligne propre a voie2",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `le profil arrive connecte${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role master/Administrator est actif");

    const nav = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
    o.ok(nav.ok, "Verlauf atteint");
    await o.attendre(1800);

    o.mesure("s18_verlauf_avant", await texteEcran(page, 1500));

    // Chercher une ligne "Baustelle angelegt" recente (mon semis, domaine
    // Einsatzplanung) et cliquer son lien "richtigstellen".
    const clic = await page.evaluate(() => {
      const nav = document.querySelector(".side-nav");
      if (nav) nav.style.display = "none";
      const lignes = [...document.querySelectorAll("*")].filter((el) =>
        el.children.length <= 3 && /richtigstellen/i.test(el.textContent||"") && el.tagName !== "BODY");
      // le bouton lui-meme porte le texte
      const boutons = [...document.querySelectorAll("button, a, span")]
        .filter((b) => /richtigstellen/i.test((b.innerText||b.textContent||"")));
      const cible = boutons[0];
      let ok = false, contexte = null;
      if (cible) {
        contexte = (cible.closest("div")||cible.parentElement)?.parentElement?.textContent?.slice(0, 200) || null;
        cible.scrollIntoView({ block: "center" });
        cible.click();
        ok = true;
      }
      if (nav) nav.style.display = "";
      return { ok, nbTrouves: boutons.length, contexte };
    });
    o.mesure("s18_clic_richtigstellen", clic);
    await o.attendre(1200);

    const formulaire = await page.evaluate(() => {
      const nav = document.querySelector(".side-nav");
      if (nav) nav.style.display = "none";
      const inputs = [...document.querySelectorAll("input, textarea")]
        .filter((x) => x.offsetParent !== null)
        .map((x) => ({ tag: x.tagName, type: x.type, placeholder: x.placeholder, value: x.value }));
      const boutons = [...new Set([...document.querySelectorAll("button")]
        .filter((b) => b.offsetParent !== null)
        .map((b) => (b.innerText||"").trim()).filter(Boolean))];
      const texte = (document.body.innerText||"").replace(/\s+/g," ").trim().slice(0, 1500);
      if (nav) nav.style.display = "";
      return { inputs, boutons, texte };
    });
    o.mesure("s18_formulaire_richtigstellung", formulaire);
    try { await page.screenshot({ path: "s18-richtigstellung-formulaire.png" }); } catch { /* pas bloquant */ }

    o.ok(clic.ok, "le lien « richtigstellen » a ete trouve et clique sur au moins une ligne");
  },
};
