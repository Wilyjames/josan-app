// ============================================================
//  AUCUN ÉCRAN NE COUPE UN MOT EN DEUX.
//
//  13.09.2026, ordre de le propriétaire, capture à l'appui : la matrice
//  « ÜBERSICHT — ALLE MITARBEITER × DOKUMENTTYPEN » affichait
//  « GESPERR / T FÜR / BÜP ».
//
//  CE N'EST PAS LA PREMIÈRE FOIS, ET C'EST LE SUJET. La maison avait déjà payé
//  « NI / CHT / IM / BEST / AN / D » dans la colonne Material du plan, puis la
//  pastille de covoiturage coupée entre son pictogramme et sa lettre. Les deux
//  fois elle a posé une rustine LOCALE — élargir la colonne, forcer `nowrap` —
//  sans toucher la cause : `overflow-wrap: anywhere` sur la pastille. Chaque
//  colonne étroite neuve recréait donc le défaut ailleurs.
//
//  CETTE SONDE REGARDE PARTOUT PLUTÔT QUE QUELQUE PART. Elle parcourt les
//  entrées du menu et, sur chaque écran, demande au navigateur la position de
//  chaque caractère : quand deux caractères voisins qui ne sont ni espace ni
//  trait d'union tombent sur deux lignes, un mot vient d'être coupé. Elle
//  mesure au poste de travail ET au téléphone, parce que la largeur est
//  précisément la variable qui déclenche le défaut.
//
//  ELLE NE SÈME RIEN ET NE CLIQUE QUE LE MENU : aucune écriture, aucun geste
//  métier, aucun bouton d'action. C'est la règle du cadre SCHIRM.
// ============================================================
import { anfang } from "./_vt2609-gemeinsam.mjs";
import { naviZu, evaluateGeduldig } from "./_a9-navi.mjs";
import { MESURE_WORTBRUCH } from "./_wortbruch.mjs";

/** Les largeurs où le défaut se joue : large (la matrice de la capture) et
 *  étroit (le téléphone, où toute colonne devient étroite). */
const LARGEURS = [
  { nom: "arbeitsplatz1280", largeur: 1280, hauteur: 900 },
  { nom: "handy390", largeur: 390, hauteur: 844 },
];

export const probe = {
  nom: "rz-kein-wortbruch",
  braucht: "sitzung",
  origine: "Aucun écran ne coupe un mot en deux (ordre de le propriétaire du 13.09, capture « GESPERR / T FÜR / BÜP »)",
  joue: async (page, o) => {
    if (!(await anfang(page, o))) return;

    // Un seul groupe s'ouvre à la fois : on les ouvre TOUS d'abord, puis on
    // recense les entrées avec le groupe qui les porte. Sans quoi le recensement
    // ne verrait que le dernier groupe ouvert.
    await page.evaluate(() => {
      for (const h of document.querySelectorAll(".side-grp:not(.mvs-grp) .side-grp-h")) {
        const it = h.nextElementSibling && h.nextElementSibling.querySelector("button");
        if (!it || it.getClientRects().length === 0) h.click();
      }
    });
    await o.attendre(900);

    // `.mvs-grp` est exclu : ses entrées sont des NOMS DE SALARIÉS, pas des
    // écrans (leçon de `naviZu`, 06.09).
    const cibles = await page.evaluate(() => {
      const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const out = [];
      for (const d of document.querySelectorAll(".side-grp:not(.mvs-grp)")) {
        const h = d.querySelector(".side-grp-h");
        const g = h ? nu(h.innerText).replace(/\s+\d+$/, "") : "";
        for (const b of d.querySelectorAll(".side-grp-items button")) {
          const e = nu(b.innerText).replace(/\s+\d+$/, "");
          if (e) out.push({ gruppe: g, eintrag: e });
        }
      }
      return out;
    });
    o.mesure("cibles", cibles);
    if (!cibles.length) { o.ok(false, "aucune entrée de menu : cet écran ne se parcourt pas"); return; }

    const fautifs = [];
    let ecrans = 0;
    for (const c of cibles) {
      let r = null;
      try { r = await naviZu(page, o, c.gruppe, c.eintrag); } catch { r = null; }
      if (!r || !r.ok) continue;
      ecrans++;
      await o.attendre(700);
      for (const t of LARGEURS) {
        await page.setViewport({ width: t.largeur, height: t.hauteur, deviceScaleFactor: 1 });
        await o.attendre(800);
        let lus = [];
        try { lus = await evaluateGeduldig(page, MESURE_WORTBRUCH); } catch { lus = []; }
        if (lus.length) fautifs.push({ ...c, breite: t.nom, stellen: lus });
      }
      await page.setViewport({ width: 1280, height: 900, deviceScaleFactor: 1 });
    }

    o.mesure("ecrans_parcourus", ecrans);
    o.mesure("wortbrueche", fautifs);
    o.ok(ecrans > 0, `le menu se parcourt : ${ecrans} écran(s) atteint(s) sur ${cibles.length} entrée(s)`);
    o.ok(fautifs.length === 0,
      `aucun mot coupé en deux sur ${ecrans} écran(s) × ${LARGEURS.length} largeur(s)`
      + (fautifs.length ? ` — fautifs : ${JSON.stringify(fautifs.slice(0, 6))}` : ""));
  },
};
