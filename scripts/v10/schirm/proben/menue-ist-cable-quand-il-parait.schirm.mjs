// ============================================================
//  RECETTE · LA BARRE LATÉRALE EST-ELLE CÂBLÉE QUAND ELLE PARAÎT ?
//
//  POURQUOI, 13.09.2026 au soir. Depuis que les traductions ne partent plus
//  au démarrage, la page arrive plus tôt. Une recette de campagne qui
//  atteignait l'écran « Alle Aufgaben » avant la bascule ne l'atteint plus
//  après, et son refus dit : « aucune entrée n'est active dans la barre
//  latérale après le clic ». Trois causes possibles étaient sur la table :
//    ① la recette clique AVANT que l'entrée ne soit câblée — un piège
//      d'instrument révélé par la vitesse, pas un défaut de l'app ;
//    ② le libellé naîtrait vide le temps d'un rendu, faute de traduction ;
//    ③ le piège connu de la première sonde après l'ouverture d'un navigateur.
//
//  ② se tranche en lisant le code : `tt(lbl)` rend la CLÉ quand la langue est
//  l'allemand (i18n.js), et les libellés du menu SONT allemands — un libellé
//  vide est impossible, table chargée ou non. Cette recette mesure donc ① :
//  elle lit la barre à l'instant où elle paraît, puis trois secondes plus
//  tard, et compare. Si les deux lectures sont identiques et que le clic
//  aboutit dès la première, la barre est câblée quand elle paraît.
//
//  Elle ne touche rien : trois lectures et un clic de navigation.
// ============================================================
import { anfang } from "./_vt2609-gemeinsam.mjs";
import { naviZu } from "./_a9-navi.mjs";

/** L'état de la barre : combien d'entrées, et leurs libellés. */
const barreLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const boutons = [...document.querySelectorAll(".side-grp-items button")];
  return {
    gruppen: document.querySelectorAll(".side-grp-h").length,
    eintraege: boutons.length,
    leer: boutons.filter((b) => !n(b.innerText)).length,
    aktiv: n((document.querySelector(".side-grp-items button.on") || {}).innerText || ""),
    alleAufgabenDa: boutons.some((b) => /Alle Aufgaben/i.test(n(b.innerText))),
    erste: boutons.slice(0, 6).map((b) => n(b.innerText)),
  };
});

export const probe = {
  nom: "menue-ist-cable-quand-es-erscheint",
  braucht: "sitzung",
  origine: "13.09.2026 — après le chargement paresseux des traductions, une recette ne trouvait plus l'entrée « Alle Aufgaben » active",
  joue: async (page, o) => {
    await page.setViewport({ width: 1400, height: 1000 });
    if (!(await anfang(page, o))) return;

    // ① la barre à l'instant où elle paraît
    const sofort = await barreLesen(page);
    o.mesure("barre_a_l_instant", sofort);
    o.ok(sofort.eintraege > 0, `la barre porte ${sofort.eintraege} entrée(s) dès qu'elle paraît`);
    o.ok(sofort.leer === 0,
      `aucun libellé vide au premier instant${sofort.leer ? ` — ${sofort.leer} vide(s)` : ""}`);

    // ② la même barre, trois secondes plus tard
    await o.attendre(3000);
    const apres = await barreLesen(page);
    o.mesure("barre_3s_plus_tard", apres);
    o.ok(apres.eintraege === sofort.eintraege,
      `le nombre d'entrées ne bouge plus (${sofort.eintraege} → ${apres.eintraege})`);
    o.ok(apres.leer === 0, "aucun libellé vide trois secondes plus tard non plus");

    // ③ et le geste lui-même : l'entrée devient-elle active ?
    const nav = await naviZu(page, o, "KOORDINATION", "Alle Aufgaben");
    o.mesure("navi_alle_aufgaben", nav);
    o.ok(nav.ok, `« Alle Aufgaben » devient l'entrée active${nav.ok ? "" : " — " + (nav.grund || `actif : « ${nav.aktiv} »`)}`);
  },
};
