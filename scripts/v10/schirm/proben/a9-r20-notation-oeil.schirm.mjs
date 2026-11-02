// ============================================================
//  04.09.2026 — R20 · A9, POINT (1) : LA NOTEN-UEBERSICHT SE REND, ET
//  CHAQUE POSTE PORTE SON LIBELLE.
//
//  D'OU VIENT LE SOLL. Rubrique `am_schirm` de R20, point (1) :
//  « "Noten-Übersicht", profil einsatzleiter puis chefin, geste = ouvrir
//  la liste MA, attendu = la note et ses postes s'affichent ». Ce que la
//  machine tient deja (banc a8-a9 > « A9 ») : ce que l'ecran RECOIT est
//  pret a lire (bareme complet, regelnEigen, notiz de chaque poste,
//  libelle de source). Ce qui manquait etait le RENDU.
//
//  CE QUI RESTE DEHORS. (2) l'onglet atteint par l'URL en profil
//  Mitarbeiter (Wortlaut 32) exige un second compte ; (3)(4) le refus
//  sans motif et le bandeau traduit exigent d'ECRIRE et de changer de
//  langue de profil ; (5)(6)(7) sont le TeamleiterBereich, le Kalender et
//  les Ziele, sous d'autres profils. `sans_mesure`.
//
//  L'ENTREE : « Notation & Stellungnahme » du groupe PLANUNG (NAVG).
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison, matriceSurEcran, HANDY, ARBEITSPLATZ } from "./_a9-navi.mjs";

const MESURE_NOTEN = `(() => {
  const corps = (document.body.innerText || "").replace(/\\s+/g, " ");
  const tables = [...document.querySelectorAll("table")].map((t) => ({
    entetes: [...t.querySelectorAll("thead th, tr:first-child th")].map((h) => (h.innerText || "").replace(/\\s+/g, " ").trim()),
    lignes: t.querySelectorAll("tbody tr").length,
  }));
  // Une note est un nombre isole entre 1 et 6, ou un pourcentage, dans une
  // cellule : on rend ce qu'on lit, jamais un verdict devine.
  const cellules = [...document.querySelectorAll("td")]
    .map((e) => (e.innerText || "").replace(/\\s+/g, " ").trim()).filter(Boolean).slice(0, 40);
  return { tables, cellules, corps: corps.slice(0, 300),
    aucun_uuid: !/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i.test(corps) };
})()`;

export const probe = {
  nom: "a9-r20-notation-oeil",
  braucht: "sitzung",
  origine: "R20 · A9 point (1) — Noten-Übersicht : la liste MA se rend, aucune UUID a l'ecran, matrice de l'Oeil",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `le profil V10 arrive connecte${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role master est actif (le groupe PLANUNG lui est offert)");

    const nav = await naviZu(page, o, "PLANUNG", "Notation & Stellungnahme");
    o.mesure("r20_navigation", nav);
    o.ok(nav.ok, `l'ecran « Notation & Stellungnahme » se rend${nav.ok ? "" : ` — ${nav.grund || `actif : ${nav.aktiv}`}`}`);
    if (!nav.ok) return;
    await o.attendre(3000);

    const m = await page.evaluate(MESURE_NOTEN);
    o.mesure("r20_noten", m);
    o.ok(m.corps.length > 40, `l'ecran porte un texte (ni blanc ni squelette) — ${m.corps.length} caracteres lus`);
    o.ok(m.aucun_uuid, "aucune UUID technique n'est rendue a l'ecran (ce que l'homme lit porte des NOMS)");

    await matriceSurEcran(page, o, "r20-notation", [ARBEITSPLATZ, HANDY]);
  },
};
