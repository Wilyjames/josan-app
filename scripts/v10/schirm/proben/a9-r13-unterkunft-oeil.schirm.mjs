// ============================================================
//  03.09.2026 — R13 · A9, POINT (b) : LA MOSAIQUE DES KPI DE L'UNTERKUNFT
//  AU TELEPHONE.
//
//  D'OU VIENT LE SOLL. Rubrique `am_schirm` de R13 : « (b) ECRAN
//  Unterkunft ▸ Übersicht, PROFIL unterkunft, fenetre mobile, GESTE
//  derouler la mosaique des KPI sur quatre maisons, ATTENDU aucun
//  montant tronque, aucun debordement horizontal, chips lisibles au
//  pouce (loi du pouce). »
//
//  CE QUI EST DEJA TENU EN MACHINE, ET QU'ON NE REJOUE PAS. Le banc
//  agenten-axe-r13-a1-a8-a9-a14-a15-*.test.js (describe « R13 · A9 »,
//  2 it verts) rend DEJA les composants de production en memoire
//  (react-dom/server) : la carte imprime « 1300,00 € » (virgule
//  allemande) et aucune UUID, elle ne dit « je Kopf » qu'avec un
//  denominateur, et UnterkunftUebersicht rendue ecrit « niemanden » sur
//  une maison vide. Cette sonde ne remesure RIEN de cela : elle mesure
//  ce qu'un rendu en chaine de caracteres ne peut pas voir — la
//  GEOMETRIE (debordement, troncature, taille des cibles).
//
//  LE PROFIL. La rubrique nomme `unterkunft` ; le couloir V10 porte le
//  role master, a qui le meme ecran est offert (App.jsx l.1523, groupe
//  « UNTERKUNFT & FAHRTEN », filtre `allow`). Les trois lois de l'Oeil
//  ne dependent pas du role. Le point (a) de la rubrique — les sept
//  profils et l'ABSENCE de boutons d'ecriture chez teamleiter et
//  fahrgemeinschaft — exige de changer de compte sept fois : il est
//  laisse a `sans_mesure`, ce n'est pas le meme geste.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison, matriceSurEcran, HANDY, HANDY360, ARBEITSPLATZ } from "./_a9-navi.mjs";

const MESURE_KPI = `(() => {
  const chips = [...document.querySelectorAll(".chip, .wchip, .kpi, [class*=chip], [class*=kpi]")]
    .filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; })
    .map((e) => ({ texte: (e.innerText || "").replace(/\\s+/g, " ").trim().slice(0, 40),
      h: Math.round(e.getBoundingClientRect().height),
      w: Math.round(e.getBoundingClientRect().width),
      coupe: e.scrollWidth > e.clientWidth + 1,
      classe: String(e.className || "").slice(0, 40) }));
  const doc = document.scrollingElement || document.documentElement;
  return {
    chips_nb: chips.length,
    chips_coupes: chips.filter((c) => c.coupe).slice(0, 8),
    chips_trop_bas: chips.filter((c) => c.h < 24).slice(0, 8),
    page_scrollWidth: doc.scrollWidth, page_clientWidth: doc.clientWidth,
    corps: (document.body.innerText || "").replace(/\\s+/g, " ").slice(0, 200),
  };
})()`;

export const probe = {
  nom: "a9-r13-unterkunft-oeil",
  braucht: "sitzung",
  origine: "R13 · A9 point (b) — Unterkunft au telephone : aucun montant tronque, aucun debordement horizontal, chips lisibles",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `le profil V10 arrive connecte${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role master est actif (l'ecran Unterkunft lui est offert)");

    const nav = await naviZu(page, o, "UNTERKUNFT & FAHRTEN", "Unterkunft");
    o.mesure("r13_navigation", nav);
    o.ok(nav.ok, `l'ecran « Unterkunft » se rend${nav.ok ? "" : ` — ${nav.grund || `actif : ${nav.aktiv}`}`}`);
    if (!nav.ok) return;
    await o.attendre(2500);

    await matriceSurEcran(page, o, "r13-unterkunft", [ARBEITSPLATZ, HANDY, HANDY360]);

    for (const t of [HANDY, HANDY360]) {
      await page.setViewport({ width: t.largeur, height: t.hauteur, deviceScaleFactor: 1 });
      await o.attendre(1300);
      const m = await page.evaluate(MESURE_KPI);
      o.mesure(`r13_kpi_${t.nom}`, m);
      o.ok(m.chips_nb > 0, `la mosaique des KPI est rendue @ ${t.nom} (chips lus : ${m.chips_nb})`);
      o.ok((m.chips_coupes || []).length === 0,
        `aucun chip de la mosaique n'est coupe @ ${t.nom} (fautifs : ${JSON.stringify(m.chips_coupes)})`);
    }
    await page.setViewport({ width: 1280, height: 900 });
  },
};
