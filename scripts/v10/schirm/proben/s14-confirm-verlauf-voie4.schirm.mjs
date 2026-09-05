// 05.09.2026 — voie4, diagnostic complementaire S14 : le Verlauf lu par
// s14-zwei-datev-dateien est revenu VIDE de toute ligne DATEV/Export apres
// deux exports reels (Büro clique, Baustelle bouton lu). Ce diagnostic
// n'exerce rien de nouveau : il lit le Verlauf en entier (corps + filtres
// visibles) pour dire si l'ecran porte un filtre de periode/domaine qui
// masquait la ligne, ou si elle est reellement absente.
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

export const probe = {
  nom: "s14-confirm-verlauf-voie4",
  braucht: "sitzung",
  origine: "diagnostic S14 — pourquoi le Verlauf lu apres deux exports DATEV est vide",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, "session vivante");
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "administrator actif");
    const nav = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
    o.ok(nav.ok, `Verlauf atteint${nav.ok ? "" : ` — ${nav.grund}`}`);
    if (!nav.ok) return;
    await o.attendre(2500);
    const corps = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 4000));
    o.mesure("s14d_verlauf_corps", corps);
    const filtres = await page.evaluate(() => [...document.querySelectorAll("select, input[type=date], .seg2 button, .tab, [role=tab]")]
      .map((e) => ({ tag: e.tagName, cls: e.className, texte: (e.innerText || e.value || "").trim().slice(0, 40) }))
      .filter((x) => x.texte));
    o.mesure("s14d_verlauf_filtres", filtres);
    const nLignes = await page.evaluate(() => document.querySelectorAll("table tbody tr, .kf-item, .drow").length);
    o.mesure("s14d_verlauf_n_lignes_total", nLignes);
    await page.screenshot({ path: "s14d-verlauf-diag.jpeg" }).catch(() => {});
    o.ok(true, "diagnostic termine (voir mesures)");
  },
};
