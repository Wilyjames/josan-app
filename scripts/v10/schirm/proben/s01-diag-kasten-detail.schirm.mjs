// ============================================================
//  05.09.2026 — voie1 · DIAGNOSTIC (v2) : le detail du Kasten
//  BS-KETTE-NORD montre 5 tables (Mo-Fr) FUNKTION/GEMELDET ALS/
//  ABGERECHNET ALS, toutes a 0 ligne. On cherche ici le bouton qui
//  ajoute une ligne (une personne) a une de ces tables.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

export const probe = {
  nom: "s01-diag-kasten-detail",
  braucht: "sitzung",
  origine: "diagnostic v2 — trouver le bouton d'ajout de personne dans le detail d'un Kasten",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "role Administrator actif");
    const nav = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.ok(nav.ok, `Wochenplan atteint${nav.ok ? "" : ` — ${nav.grund}`}`);
    if (!nav.ok) return;
    await o.attendre(2000);

    const clicCard = await page.evaluate(() => {
      const cards = [...document.querySelectorAll(".wm-card")];
      const card = cards.find((c) => (c.innerText || "").includes("BS-KETTE-NORD"));
      if (!card) return { ok: false };
      card.scrollIntoView({ block: "center" });
      card.click();
      return { ok: true };
    });
    o.mesure("diag_detail2_clic_carte", clicCard);
    await o.attendre(1800);

    const dom = await page.evaluate(() => {
      // Chaque table de jour vit probablement dans un conteneur commun avec un
      // bouton juste apres/avant elle. On liste TOUS les boutons de la zone
      // modale/detail, avec leur position DOM relative aux tables.
      const tables = [...document.querySelectorAll("table")];
      const boutonsApresTable = tables.map((t, i) => {
        let el = t.closest(".table-scroll") || t;
        let parent = el.parentElement;
        const boutonsFreres = parent ? [...parent.querySelectorAll("button")].map((b) => (b.innerText || "").trim()).filter(Boolean) : [];
        return { tableIdx: i, boutonsFreres: boutonsFreres.slice(0, 10) };
      });
      const tousBoutonsVisibles = [...document.querySelectorAll("button")]
        .filter((b) => { const r = b.getBoundingClientRect(); return r.width > 0 && r.height > 0; })
        .map((b) => (b.innerText || "").replace(/\s+/g, " ").trim())
        .filter(Boolean);
      const corps = (document.body.innerText || "").replace(/\s+/g, " ");
      const idxNORD = corps.indexOf("BS-KETTE-NORD");
      return {
        boutonsApresTable,
        tousBoutonsVisibles,
        corpsAutourDuKasten: idxNORD >= 0 ? corps.slice(idxNORD, idxNORD + 2500) : "introuvable",
      };
    });
    o.mesure("diag_detail2_dom", dom);
  },
};
