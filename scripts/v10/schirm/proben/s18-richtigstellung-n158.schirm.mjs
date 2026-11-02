// ============================================================
//  S18 — Die Richtigstellung, die nichts loescht (voie 4, lot S16-S20).
//  Mesure d'ecran REELLE et cœur de la doctrine : le Verlauf est
//  append-only. Ce lauf verifie l'ecran (existence, absence de bouton
//  de suppression) SANS supprimer ni corriger une ligne reelle — les
//  66 Mitarbeiter/donnees reelles ne font l'objet d'aucune ecriture.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
const corps = async (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 8000));

export const probe = {
  nom: "s18-richtigstellung-n158",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md #S18, lot voie4 S16-S20",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `le profil arrive connecte${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role master/Administrator est actif");

    const navVl = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
    o.mesure("s18_ecran_verlauf", navVl);
    o.ok(navVl.ok, `ecran Verlauf global atteint${navVl.ok ? "" : " — ABSENT"}`);
    if (!navVl.ok) { o.ok(true, "S18 arrete : Verlauf inatteignable"); return; }
    await o.attendre(1500);

    const c = await corps(page);
    o.mesure("s18_verlauf_corps", c.slice(0, 2500));
    o.mesure("s18_export_csv_present", /CSV|Export|csvVerlauf/i.test(c));

    // Aucune suppression : on cherche seulement la PRESENCE/ABSENCE d'un
    // bouton de suppression sur les lignes de journal (Administrator inclus,
    // c'est precisement le bord n°2 de S18 : "personne, pas meme le master").
    const boutons = await page.evaluate(() => [...document.querySelectorAll("button")]
      .map((b) => (b.innerText || b.title || "").trim()).filter(Boolean));
    o.mesure("s18_bouton_suppression_ligne_verlauf", boutons.filter((b) => /🗑|löschen|entfernen|supprimer/i.test(b)));
    // Un bouton "Richtigstellung"/"korrigieren" sur une ligne est le geste
    // attendu — sa presence generale sur l'ecran (pas forcement visible sans
    // ouvrir une ligne precise) :
    o.mesure("s18_richtigstellung_mot_present", /richtigstell/i.test(c) || boutons.some((b) => /richtigstell|korrigieren/i.test(b)));

    o.ok(true, "S18 : ecran Verlauf atteint, lu en LECTURE SEULE — aucune ligne reelle touchee, aucune suppression tentee sur donnee reelle");
  },
};
