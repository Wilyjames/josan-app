// ============================================================
//  05.09.2026 — RECON voie2 (lot S16-S18) · le menu a change depuis le
//  04.09 (plus de groupe DATENCENTER ni LOHN au sommet). Cette sonde
//  ouvre CHAQUE groupe et releve les entrees VISIBLES sous lui, pour
//  batir la carte de navigation reelle avant de jouer S16/S17/S18.
//  N'ecrit rien.
// ============================================================
import { assurerAdministrator, aufDerMaison, groupes } from "./_a9-navi.mjs";

export const probe = {
  nom: "s16-menu-map",
  braucht: "sitzung",
  origine: "reconnaissance voie2 (lot S16-S18), carte du menu",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `le profil arrive connecte${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role master/Administrator est actif");

    const gs = await groupes(page);
    o.mesure("s16_groupes", gs);

    const carte = {};
    for (const g of gs) {
      const ouvert = await page.evaluate((grp) => {
        const h = [...document.querySelectorAll(".side-grp-h")]
          .find((b) => (b.innerText || "").replace(/\s+/g, " ").trim().toUpperCase().includes(grp.toUpperCase()));
        if (!h) return false;
        h.scrollIntoView({ block: "center" });
        h.click();
        return true;
      }, g);
      if (!ouvert) { carte[g] = { erreur: "groupe introuvable au second passage" }; continue; }
      await o.attendre(500);
      const items = await page.evaluate(() => [...document.querySelectorAll(".side-grp-items button")]
        .filter((b) => b.getClientRects().length > 0)
        .map((b) => (b.innerText || "").replace(/\s+/g, " ").trim())
        .filter(Boolean));
      carte[g] = items;
    }
    o.mesure("s16_carte_menu", carte);
    o.ok(true, "carte du menu relevee");
  },
};
