// S5 · reperage : ce que les deux profils de la ligne voient REELLEMENT a
// l'ecran (menu, vues, titre). Lecture seule : aucun clic d'action, aucune
// ecriture. Sert a remplacer l'inventaire PRESUME de FORMES-BASE.md par un
// inventaire VU.
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompteS5, fermerCompteS5, navigateurS5, COMPTES_S5, STAGING } from "./s5-ouvrir.mjs";
import { ankommen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const RUN = join(new URL(".", import.meta.url).pathname, "..", "..");

/** Le menu tel qu'il est dans le DOM : chaque [data-view], son libelle, s'il
 *  est visible, et le groupe qui le porte. PURE dans la page. */
function menuDansLaPage() {
  const nav = document.querySelector("nav.side-nav");
  const entrees = [...document.querySelectorAll("[data-view]")].map((e) => {
    const r = e.getBoundingClientRect();
    return {
      view: e.getAttribute("data-view"),
      libelle: (e.innerText || e.textContent || "").trim().slice(0, 80),
      visible: !!(r.width && r.height),
      dansNav: !!(nav && nav.contains(e)),
      balise: e.tagName.toLowerCase(),
    };
  });
  return {
    pfad: location.pathname,
    htmlLang: document.documentElement.lang,
    nav: !!nav,
    titre: (document.querySelector("h1, .kopf-titel, .side-kopf") || {}).innerText || null,
    entrees,
    groupes: [...document.querySelectorAll("nav.side-nav .grp, nav.side-nav details > summary")].map((e) => (e.innerText || "").trim().slice(0, 60)),
  };
}

const res = { mesure_le: new Date().toISOString(), staging: STAGING, profils: {} };
const browser = await navigateurS5();
try {
  for (const k of COMPTES_S5) {
    const c = await ouvrirCompteS5(browser, k);
    try {
      const a = await ankommen(c.page, STAGING, "/");
      if (!a.ok) { res.profils[k] = { ok: false, grund: a.grund }; continue; }
      const m = await c.page.evaluate(menuDansLaPage);
      res.profils[k] = { ok: true, ...m, refus_garde: c.refus.length };
      console.log(`${k} : pfad=${m.pfad} htmlLang=${m.htmlLang} nav=${m.nav} ; ${m.entrees.length} entree(s) [data-view], ${m.entrees.filter((e) => e.visible).length} visible(s)`);
      for (const e of m.entrees.filter((x) => x.visible)) console.log(`    ${e.view}  « ${e.libelle.replace(/\n/g, " / ")} »`);
    } finally { await fermerCompteS5(c); }
  }
} finally { await browser.close().catch(() => {}); }
mkdirSync(join(RUN, "evidence", "s5-reperage"), { recursive: true });
writeFileSync(join(RUN, "evidence", "s5-reperage", "menus.json"), JSON.stringify(res, null, 1));
console.log("ecrit : evidence/s5-reperage/menus.json");
