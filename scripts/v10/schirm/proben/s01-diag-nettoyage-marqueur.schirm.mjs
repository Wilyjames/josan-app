// ============================================================
//  05.09.2026 — voie1 · NETTOYAGE (v3, precis) : retrouve l'INPUT dont la
//  valeur EXACTE est "P-KETTE-DIAG-SUPPR" (jamais un texte englobant qui
//  pourrait appartenir a une autre table de la meme page), clique le
//  SEUL bouton "×" a l'interieur de la MEME <tr>, jamais un bouton
//  "Löschen" ailleurs sur l'ecran (celui-la touche un COMPTE, jamais une
//  ligne Mitarbeiter — le passage precedent a pu cliquer a tort dessus
//  sans consequence mesuree, mais on ne le retente pas).
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

export const probe = {
  nom: "s01-diag-nettoyage-marqueur",
  braucht: "sitzung",
  origine: "nettoyage v3 — retirer P-KETTE-DIAG-SUPPR par la ligne <tr> exacte de son input",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `la session arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role Administrator est actif au depart");
    const nav = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    o.ok(nav.ok, `ecran Stammdaten atteint${nav.ok ? "" : ` — ${nav.grund}`}`);
    if (!nav.ok) return;
    await o.attendre(1800);

    const diag = await page.evaluate(() => {
      const inp = [...document.querySelectorAll("input")].find((i) => i.value === "P-KETTE-DIAG-SUPPR");
      if (!inp) return { trouve: false };
      const tr = inp.closest("tr");
      if (!tr) return { trouve: true, tr: false };
      const boutons = [...tr.querySelectorAll("button")].map((b, i) => ({ i, texte: (b.innerText || "").trim(), classe: b.className }));
      return { trouve: true, tr: true, boutons, trHtmlDebut: tr.outerHTML.slice(0, 300) };
    });
    o.mesure("nettoyage3_diag", diag);

    if (diag.trouve && diag.tr) {
      const clic = await page.evaluate(() => {
        const inp = [...document.querySelectorAll("input")].find((i) => i.value === "P-KETTE-DIAG-SUPPR");
        const tr = inp.closest("tr");
        const btn = [...tr.querySelectorAll("button.edp-del")][0]
          || [...tr.querySelectorAll("button")].find((b) => (b.innerText || "").trim() === "×");
        if (!btn) return { ok: false, motif: "aucun bouton × dans cette <tr>" };
        btn.scrollIntoView({ block: "center" });
        btn.click();
        return { ok: true };
      });
      o.mesure("nettoyage3_clic", clic);
      await o.attendre(1500);
      // La suppression d'un Mitarbeiter passe par la boite `frage()` (mot a
      // taper : LÖSCHEN, src/components/Bestaetigen.jsx). On la sert ici.
      const dialogue = await page.evaluate(() => {
        const modal = document.querySelector('.modal-bg [role="dialog"], .modal-bg .modal, [role="dialog"]');
        const titre = document.querySelector(".modal-h b");
        return { present: !!document.querySelector(".modal-bg"), titre: titre ? titre.innerText : null };
      });
      o.mesure("nettoyage3_dialogue_ouvert", dialogue);
      if (dialogue.present) {
        await page.evaluate(() => {
          const inp = document.querySelector(".modal-bg input.inp[placeholder]");
          if (inp) {
            const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
            setter.call(inp, "LÖSCHEN");
            inp.dispatchEvent(new Event("input", { bubbles: true }));
          }
        });
        await o.attendre(500);
        const okClic = await page.evaluate(() => {
          const btn = [...document.querySelectorAll(".modal-bg button.btn-prim")].find((b) => !b.disabled);
          if (!btn) return { ok: false, motif: "bouton OK absent ou desactive" };
          btn.click();
          return { ok: true, texte: (btn.innerText || "").trim() };
        });
        o.mesure("nettoyage3_ok_clic", okClic);
        await o.attendre(1800);
      }
      const presentApres = await page.evaluate(() => [...document.querySelectorAll("input")].some((i) => i.value === "P-KETTE-DIAG-SUPPR"));
      o.mesure("nettoyage3_present_apres_clic", presentApres);
      await page.reload({ waitUntil: "networkidle2" });
      await o.attendre(2500);
      const maison2 = await aufDerMaison(page, o);
      if (maison2.ok) {
        await assurerAdministrator(page, o);
        const nav2 = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
        if (nav2.ok) {
          await o.attendre(1500);
          const presentReload = await page.evaluate(() => [...document.querySelectorAll("input")].some((i) => i.value === "P-KETTE-DIAG-SUPPR"));
          o.mesure("nettoyage3_present_apres_reload", presentReload);
          o.ok(!presentReload, "la ligne P-KETTE-DIAG-SUPPR a disparu apres rechargement — sol nettoye");
        }
      }
    } else {
      o.ok(!diag.trouve, "aucune trace de P-KETTE-DIAG-SUPPR (deja propre, ou jamais ecrite)");
    }
  },
};
