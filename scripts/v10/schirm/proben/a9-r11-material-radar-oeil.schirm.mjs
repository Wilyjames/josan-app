// ============================================================
//  04.09.2026 — R11 · A9, POINT (1) : BESTAND & RADAR, ET LA COLONNE
//  « VERFUEGBAR » QUI NE DOIT JAMAIS ETRE NEGATIVE.
//
//  D'OU VIENT LE SOLL. Rubrique `am_schirm` de R11, point (1) :
//  « Bestand & Radar (MaterialVerfolgung.jsx, onglet Bestand) — profil
//  Materialwirtschaft, telephone, gants (loi du pouce stricte) ; attendu :
//  la colonne "Verfügbar" n'affiche jamais de negatif (branche ambre
//  retiree le 03.09, renvoi (d) des 31 decisions) et "DEFEKT" ne nomme
//  que les pieces cassees (n263). »
//
//  CE QUI RESTE DEHORS, ET POURQUOI. Les points (2) le scan hors Bestand,
//  (3) la camera refusee, (4) les trois issues de la remise, (6) les six
//  langues et (7) le Fehlschlag qui previent exigent tous soit un SEMIS,
//  soit une permission systeme, soit un second compte : le cadre SCHIRM
//  interdit a une sonde de semer ou de detruire. Ils restent `sans_mesure`.
//  Le point (5) — la boite de suppression qui NOMME l'article et ses
//  quantites dehors — est deja tenu en machine (artikelLoeschreichweite,
//  vert) ; l'ouvrir a l'ecran serait un geste d'ECRITURE en attente : la
//  boite se lit sans confirmer, mais elle exige un article a supprimer
//  qui ne soit pas a nous. Hors de cette sonde.
//
//  L'ENTREE : « Material-QR » du groupe PLANUNG (App.jsx, NAVG) — c'est
//  MaterialVerfolgung.jsx.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison, matriceSurEcran, HANDY, HANDY360, ARBEITSPLATZ } from "./_a9-navi.mjs";

//  UN NEGATIF EST UN FAIT LISIBLE : « -3 », « −3 » (moins typographique)
//  ou « (3) » dans une cellule de la colonne « Verfügbar ». On lit les
//  en-tetes du tableau pour trouver l'INDEX de la colonne, jamais un
//  numero devine.
const MESURE_BESTAND = `(() => {
  const out = { tableaux: 0, colonne_verfuegbar: null, cellules: [], negatifs: [], defekt: [] };
  for (const t of document.querySelectorAll("table")) {
    out.tableaux++;
    const entetes = [...t.querySelectorAll("thead th, tr:first-child th")]
      .map((h) => (h.innerText || "").replace(/\\s+/g, " ").trim());
    const idx = entetes.findIndex((h) => /verf[üu]gbar/i.test(h));
    if (idx < 0) continue;
    out.colonne_verfuegbar = { entetes, index: idx };
    for (const tr of t.querySelectorAll("tbody tr")) {
      const tds = [...tr.children];
      if (idx >= tds.length) continue;
      const v = (tds[idx].innerText || "").replace(/\\s+/g, " ").trim();
      out.cellules.push(v);
      if (/^[-−–]\\s*\\d/.test(v) || /^\\(\\s*\\d/.test(v)) out.negatifs.push({ valeur: v, ligne: (tr.innerText || "").replace(/\\s+/g, " ").slice(0, 70) });
    }
  }
  for (const e of document.querySelectorAll("*")) {
    const t = (e.childNodes.length === 1 && e.firstChild.nodeType === 3) ? (e.textContent || "").trim() : "";
    if (/^DEFEKT$/i.test(t)) out.defekt.push((e.closest("tr") || e.parentElement || e).innerText.replace(/\\s+/g, " ").slice(0, 70));
  }
  out.corps = (document.body.innerText || "").replace(/\\s+/g, " ").slice(0, 260);
  return out;
})()`;

export const probe = {
  nom: "a9-r11-material-radar-oeil",
  braucht: "sitzung",
  origine: "R11 · A9 point (1) — Bestand & Radar : « Verfügbar » jamais negatif (renvoi (d) des 31 decisions) + loi du pouce au telephone",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `le profil V10 arrive connecte${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role master est actif (le groupe PLANUNG lui est offert)");

    const nav = await naviZu(page, o, "PLANUNG", "Material-QR");
    o.mesure("r11_navigation", nav);
    o.ok(nav.ok, `l'ecran « Material-QR » (MaterialVerfolgung) se rend${nav.ok ? "" : ` — ${nav.grund || `actif : ${nav.aktiv}`}`}`);
    if (!nav.ok) return;
    await o.attendre(3000);

    const m = await page.evaluate(MESURE_BESTAND);
    o.mesure("r11_bestand", m);
    o.ok(m.corps.length > 40, `l'ecran porte un texte (ni blanc ni squelette) — ${m.corps.length} caracteres lus`);
    if (m.colonne_verfuegbar) {
      o.ok(m.negatifs.length === 0,
        `la colonne « Verfügbar » n'affiche AUCUN negatif (fautifs : ${JSON.stringify(m.negatifs.slice(0, 5))})`);
    } else {
      o.mesure("r11_colonne_absente", `aucune colonne « Verfügbar » a l'ecran de depart (en-tetes lus dans ${m.tableaux} tableau(x)) : l'onglet Bestand n'est pas celui qui s'ouvre en premier`);
    }

    await matriceSurEcran(page, o, "r11-material-qr", [ARBEITSPLATZ, HANDY, HANDY360]);
  },
};
