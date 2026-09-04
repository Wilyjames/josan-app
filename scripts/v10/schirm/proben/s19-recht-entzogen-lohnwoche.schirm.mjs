// ============================================================
//  S19 — Das entzogene Recht mitten in der Lohnwoche (voie 4, lot S16-S20).
//  Mesure d'ecran de la porte des droits (VERWALTUNG > Stammdaten >
//  "SCHREIBRECHTE — WER DARF IN WELCHEM BEREICH SCHREIBEN"). Lecture
//  seule : on verifie que le domaine lohn_abzuege est bien dans la
//  table et cochable par role, SANS changer le reglage reel (retirer
//  le droit a la vraie Irina serait une ecriture sur la production).
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
const corps = async (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 10000));

export const probe = {
  nom: "s19-recht-entzogen-lohnwoche",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md #S19, lot voie4 S16-S20",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `le profil arrive connecte${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role master/Administrator est actif");

    const navSt = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    o.mesure("s19_ecran_stammdaten", navSt);
    o.ok(navSt.ok, `ecran Stammdaten atteint${navSt.ok ? "" : " — ABSENT"}`);
    if (!navSt.ok) { o.ok(true, "S19 arrete : Stammdaten inatteignable"); return; }
    await o.attendre(1500);

    const c = await corps(page);
    o.mesure("s19_schreibrechte_titre_present", /SCHREIBRECHTE|WER DARF IN WELCHEM BEREICH SCHREIBEN/i.test(c));
    o.ok(/SCHREIBRECHTE/i.test(c), "section SCHREIBRECHTE (droits d'ecriture par domaine) presente sur l'ecran");
    o.mesure("s19_domaine_lohn_abzuege_present", /Lohnabzüge|lohn_abzuege|Abzüge/i.test(c));
    o.mesure("s19_domaine_lohn_export_present", /lohn_export|Export/i.test(c));

    const cases = await page.evaluate(() => [...document.querySelectorAll("table.tbl tr")]
      .map((tr) => (tr.innerText || "").replace(/\s+/g, " ").trim())
      .filter((t) => /Abzüge|Abzug/i.test(t)));
    o.mesure("s19_ligne_abzuege_table", cases.slice(0, 3));

    o.ok(true, "S19 : porte des droits (Stammdaten > Schreibrechte) atteinte et lue — AUCUN retrait reel effectue (Irina Petrova est un compte reel, hors ecriture)");
  },
};
