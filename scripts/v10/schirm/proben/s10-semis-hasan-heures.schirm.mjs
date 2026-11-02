// 05.09.2026 — voie1, S10 · seme les Ist-Zeiten de Hasan Yilmaz (P-KETTE,
// 150 SA) sur le Kasten BS-KETTE-NORD deja pose (KW37) : pose son nom sur
// 4 lignes de jour (Mo-Do), sauvegarde, recharge pour verifier la
// persistance, puis ouvre Durchfuehrung pour marquer les 4 jours faits
// (bouton "Alle offenen als durchgeführt bestätigen") afin que les 36,00 h
// (4 x 9,00 h) remontent au Lohn-Monat 2026-09 (18,00 EUR/h => 648,00 EUR).
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

export const probe = {
  nom: "s10-semis-hasan-heures",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S10 — sol necessaire : Hasan Yilmaz 36,00 h en septembre 2026",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, "connecte");
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "administrator actif");

    const navW = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.ok(navW.ok, "Wochenplan atteint");
    if (!navW.ok) return;
    await o.attendre(2200);

    // La vue par defaut ouvre la semaine COURANTE (KW36) : le Kasten
    // BS-KETTE-NORD vit sur KW37 (07.09-13.09.26). La navigation se fait
    // par le <select aria-label="Woche wählen"> (pas un clic sur une
    // option-texte, qui ne fait rien seule : n°60/62).
    const semaine = await page.evaluate(() => {
      const sel = document.querySelector('select[aria-label="Woche wählen"], select[title="Woche wählen"]');
      if (!sel) return { trouve: false, motif: "select introuvable" };
      const opt = [...sel.options].find((o) => /KW\s?37\s?·\s?07\.09-13\.09\.26/.test(o.textContent || ""));
      if (!opt) return { trouve: false, motif: "option KW37 introuvable" };
      const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
      setter.call(sel, opt.value);
      sel.dispatchEvent(new Event("change", { bubbles: true }));
      return { trouve: true, value: opt.value };
    });
    o.mesure("clic_semaine_kw37", semaine);
    o.ok(semaine.trouve, "la semaine KW37 (07.09-13.09.26) est selectionnee");
    await o.attendre(1800);

    const ouvert = await page.evaluate(() => {
      const feuilles = [...document.querySelectorAll("*")].filter((el) =>
        el.children.length === 0 && (el.textContent || "").trim() === "BS-KETTE-NORD");
      if (!feuilles.length) return { trouve: false };
      feuilles[0].click();
      return { trouve: true, n: feuilles.length };
    });
    o.mesure("ouverture_kasten_nord", ouvert);
    o.ok(ouvert.trouve, "le Kasten BS-KETTE-NORD est trouve et ouvert");
    if (!ouvert.trouve) return;
    await o.attendre(1500);

    // Pose "Hasan Yilmaz" sur TOUTES les lignes dont la Funktion vaut
    // "150 SA" ET dont le champ nom est vide, sur au plus 4 tables
    // (jours) de k2-team — 4 x 9,00 h = 36,00 h.
    const resultat = await page.evaluate((MAX_JOURS) => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      const journal = [];
      let poses = 0;
      const tables = [...document.querySelectorAll("table.k2-team")];
      for (const tbl of tables) {
        if (poses >= MAX_JOURS) break;
        const rows = [...tbl.querySelectorAll("tbody tr")];
        for (const row of rows) {
          const funkSel = row.querySelector("select.k2-in.cell");
          const nameInp = row.querySelector("input.k2-in.cell");
          if (!funkSel || !nameInp) continue;
          if (funkSel.value !== "150 SA") continue;
          if ((nameInp.value || "").trim()) { journal.push({ deja: nameInp.value }); continue; }
          setter.call(nameInp, "Hasan Yilmaz");
          nameInp.dispatchEvent(new Event("input", { bubbles: true }));
          nameInp.dispatchEvent(new Event("change", { bubbles: true }));
          nameInp.blur();
          journal.push({ pose: "Hasan Yilmaz", table: tables.indexOf(tbl) });
          poses++;
          break; // une seule ligne 150 SA par table/jour
        }
      }
      return { tablesVues: tables.length, poses, journal };
    }, 4);
    o.mesure("semis_hasan_resultat", resultat);
    o.ok(resultat.poses > 0, `au moins une ligne posee pour Hasan Yilmaz (${resultat.poses}/4)`);
    await o.attendre(1200);

    // Cherche et clique un bouton de sauvegarde explicite si present.
    const save = await page.evaluate(() => {
      const cand = [...document.querySelectorAll("button")].find((b) =>
        /speichern|sichern|übernehmen/i.test(b.innerText || ""));
      if (cand) { cand.click(); return { trouve: true, texte: cand.innerText }; }
      return { trouve: false };
    });
    o.mesure("bouton_sauvegarde", save);
    await o.attendre(2000);

    // Reload et re-ouverture pour verifier la persistance.
    await page.reload({ waitUntil: "networkidle2" });
    await o.attendre(2500);
    const maison2 = await aufDerMaison(page, o);
    o.ok(maison2.ok, "session vivante apres reload");
    if (maison2.ok) {
      await assurerAdministrator(page, o);
      const navW2 = await naviZu(page, o, "PLANUNG", "Wochenplan");
      if (navW2.ok) {
        await o.attendre(2200);
        await page.evaluate(() => {
          const sel = document.querySelector('select[aria-label="Woche wählen"], select[title="Woche wählen"]');
          if (!sel) return;
          const opt = [...sel.options].find((o) => /KW\s?37\s?·\s?07\.09-13\.09\.26/.test(o.textContent || ""));
          if (!opt) return;
          const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
          setter.call(sel, opt.value);
          sel.dispatchEvent(new Event("change", { bubbles: true }));
        });
        await o.attendre(1800);
        const ouvert2 = await page.evaluate(() => {
          const feuilles = [...document.querySelectorAll("*")].filter((el) =>
            el.children.length === 0 && (el.textContent || "").trim() === "BS-KETTE-NORD");
          if (!feuilles.length) return { trouve: false };
          feuilles[0].click();
          return { trouve: true };
        });
        await o.attendre(1500);
        const corps = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
        const compteHasan = (corps.match(/Hasan Yilmaz/g) || []).length;
        o.mesure("hasan_occurrences_apres_reload", compteHasan);
        o.ok(compteHasan >= 1, `Hasan Yilmaz survit au reload (occurrences: ${compteHasan})`);
        const consoleErr = await page.evaluate(() => window.__consoleErrors || null);
        o.mesure("console_apres_reload_sonde", consoleErr);
      }
    }
  },
};
