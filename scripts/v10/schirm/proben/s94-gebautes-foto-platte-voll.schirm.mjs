// ============================================================
//  05.09.2026 — S94 « Das gebaute Foto, die Platte voll, und die Blobs
//  zuerst » (docs/AUTOPILOT/SZENARIEN-100-TERRAIN.md, AUTEUR 5, MESUREUR voie 4).
//
//  CE QUE CETTE SONDE MESURE, ET CE QU'ELLE NE MESURE PAS. Le terrain exige
//  de prendre une photo, laisser vivre la maison, puis RESTAURER par-dessus
//  (avec une coupure de quota simulee au milieu). Restaurer une photo est,
//  par construction, une ECRITURE GLOBALE qui ecrase l'etat courant de la
//  base d'EXPLOITATION — interdite au mesureur (ecriture hors semis
//  prefixe) et interdite au cadre SCHIRM (meme doctrine que le Werksreset,
//  a9-r26-systemhealth-oeil.schirm.mjs), d'autant plus ICI que quatre
//  AUTRES voies de mesure sement et lisent EN CE MOMENT MEME sur la MEME
//  base : une restauration ecraserait leur sol sous elles. Le mecanisme
//  (blobs avant index, reprise apres coupure de quota, idempotence)
//  appartient a la couche machine, deja bancee (src/lib/__tests__/
//  backup.test.js, src/__tests__/interaktion.backup-portee.test.js).
//  L'ensemble reste donc SANS_MESURE ici.
//
//  CE QUI SE MESURE EN VRAI, SANS RIEN RESTAURER : les ecrans que le
//  terrain nomme existent et se rendent pour les bons roles — DiagnoseView
//  (master), le Postfach du chantier (verwaltung), sans y semer ni y
//  toucher.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

export const probe = {
  nom: "s94-gebautes-foto-platte-voll",
  braucht: "sitzung",
  origine: "S94 — SZENARIEN-100-TERRAIN.md : Das gebaute Foto, die Platte voll, und die Blobs zuerst (voie 4)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    // Repli independant de la langue — voir s92-parallelmonde-besucher.schirm.mjs
    // (la tuile du master porte toujours la couronne 👑, le libelle textuel varie).
    const tuileCouronne = await page.evaluate(() => {
      const t = [...document.querySelectorAll("button")].find((b) => /👑/.test(b.innerText || ""));
      if (t) { t.click(); return true; }
      return false;
    });
    if (tuileCouronne) await o.attendre(1200);
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `le profil V10 arrive connecte${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    // Reglage de compte, pas de session — voir s92-parallelmonde-besucher.schirm.mjs.
    const langueRemise = await page.evaluate(() => {
      const sel = document.querySelector("select.mbt-lang");
      if (!sel || sel.value === "de") return sel ? "deja_de" : "select_absent";
      const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
      setter.call(sel, "de");
      sel.dispatchEvent(new Event("change", { bubbles: true }));
      return "remise_de";
    });
    o.mesure("s94_langue_remise_allemand", langueRemise);
    if (langueRemise === "remise_de") await o.attendre(1200);

    o.ok(await assurerAdministrator(page, o), "le role master est actif");

    const nav = await naviZu(page, o, "SYSTEM", "System-Health");
    o.mesure("s94_navigation_diagnose", nav);
    o.ok(nav.ok, `l'ecran « System-Health » (DiagnoseView, ou vit backupWiederherstellen) se rend${nav.ok ? "" : ` — ${nav.grund || `actif : ${nav.aktiv}`}`}`);
    if (nav.ok) {
      await o.attendre(1200);
      const dateAffichee = await page.evaluate(() => /erstelltAm|Backup erstellt am|Stand vom/i.test(document.body.innerText || ""));
      o.mesure("s94_lecture_date_photo_visible", dateAffichee);
      await page.screenshot({ path: "s94-01-diagnose.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
    }

    // Le Baustellen-Postfach (verwaltung dans le terrain, App.jsx PLANUNG
    // group, entree "Baustellen-Postfach") — atteint par naviZu (groupe
    // D'ABORD, entree ENSUITE, verdict sur .on — jamais un click+lecture
    // synchrones qui devancerait le rendu React).
    const navPostfach = await naviZu(page, o, "PLANUNG", "Baustellen-Postfach");
    o.mesure("s94_navigation_postfach", navPostfach);
    o.ok(navPostfach.ok, `l'ecran « Baustellen-Postfach » (Dateien/Postfach — S94, verwaltung y depose ; ici lu cote master) se rend${navPostfach.ok ? "" : ` — ${navPostfach.grund || `actif : ${navPostfach.aktiv}`}`}`);
  },
};
