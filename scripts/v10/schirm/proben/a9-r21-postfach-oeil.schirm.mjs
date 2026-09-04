// ============================================================
//  04.09.2026 — R21 · A9, POINT (1) : LES CINQ VOLETS DU BAUSTELLEN-
//  POSTFACH, ET LE MOT DE CHAQUE VOLET VIDE.
//
//  D'OU VIENT LE SOLL. Rubrique `am_schirm` de R21, point (1) :
//  « ECRAN Baustellen-Postfach, PROFIL einsatzleiter, GESTE ouvrir un
//  chantier de la semaine ouverte et derouler les cinq volets (LN/
//  Rechnung, Tankbelege, Material, Fotos, Ereignisse), ATTENDU la matrice
//  de l'Oeil complete (titres, chips, ordre par periode) et AUCUN VOLET
//  BLANC SANS PHRASE. »
//
//  CE QUI EST DEJA TENU EN MACHINE : la source de BaustellenPostfach.jsx
//  porte les huit etats vides ecrits et traduits x5, les quatre retraits
//  passent par `frage(...)`, et 110 chaines passent par tt(). Ce que la
//  machine ne voit pas : si l'ecran les REND. C'est ce qu'on mesure.
//
//  CE QUI RESTE DEHORS. (2) le retrait d'une photo d'AUTRUI est un geste
//  d'ECRITURE ; (3) la PRUEFUNG en tr/pl/ro exige de changer la langue du
//  profil ; (4) la camera au telephone exige une permission systeme.
//  `sans_mesure`.
//
//  L'ENTREE : « Baustellen-Postfach » du groupe PLANUNG (NAVG).
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison, matriceSurEcran, HANDY, HANDY360, ARBEITSPLATZ } from "./_a9-navi.mjs";

//  UN VOLET BLANC est un conteneur de section qui ne porte AUCUN texte.
//  On le nomme par son titre, jamais par un index.
const MESURE_VOLETS = `(() => {
  const corps = (document.body.innerText || "").replace(/\\s+/g, " ");
  const mots = ["Leistungsnachweis", "Rechnung", "Tankbeleg", "Material", "Foto", "Ereignis"];
  const presents = mots.filter((m) => new RegExp(m, "i").test(corps));
  // les sections rendues : un titre suivi d'un corps. On lit les h2/h3/b
  // et le texte de leur bloc parent.
  const sections = [...document.querySelectorAll("h2, h3, h4, .sec-h, [class*=sec-h], [class*=card-h]")]
    .filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; })
    .map((e) => {
      const titre = (e.innerText || "").replace(/\\s+/g, " ").trim().slice(0, 50);
      const bloc = e.parentElement ? (e.parentElement.innerText || "").replace(/\\s+/g, " ").trim() : "";
      return { titre, corps_longueur: Math.max(0, bloc.length - titre.length) };
    }).filter((s) => s.titre);
  return {
    mots_des_cinq_volets: presents, sections: sections.slice(0, 25),
    sections_vides: sections.filter((s) => s.corps_longueur < 3).slice(0, 10),
    corps: corps.slice(0, 300),
  };
})()`;

export const probe = {
  nom: "a9-r21-postfach-oeil",
  braucht: "sitzung",
  origine: "R21 · A9 point (1) — Baustellen-Postfach : aucun volet blanc sans phrase + matrice de l'Oeil",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `le profil V10 arrive connecte${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role master est actif (le groupe PLANUNG lui est offert)");

    const nav = await naviZu(page, o, "PLANUNG", "Baustellen-Postfach");
    o.mesure("r21_navigation", nav);
    o.ok(nav.ok, `l'ecran « Baustellen-Postfach » se rend${nav.ok ? "" : ` — ${nav.grund || `actif : ${nav.aktiv}`}`}`);
    if (!nav.ok) return;
    await o.attendre(3000);

    const m = await page.evaluate(MESURE_VOLETS);
    o.mesure("r21_volets", m);
    o.ok(m.corps.length > 40, `l'ecran porte un texte (ni blanc ni squelette) — ${m.corps.length} caracteres lus`);
    o.ok(m.sections_vides.length === 0,
      `aucune section rendue n'est BLANCHE (chaque volet vide a son mot) — fautives : ${JSON.stringify(m.sections_vides)}`);

    await matriceSurEcran(page, o, "r21-postfach", [ARBEITSPLATZ, HANDY, HANDY360]);
  },
};
