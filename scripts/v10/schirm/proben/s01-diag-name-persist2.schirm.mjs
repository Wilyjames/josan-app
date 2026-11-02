// ============================================================
//  05.09.2026 — voie1 · DIAGNOSTIC ULTIME : le champ Name du Kasten ne
//  persistait pas seul (teste precedent). Hypothese : FUNKTION doit
//  etre choisi EN PREMIER (select natif, evenement reel) pour que la
//  ligne soit consideree renseignee. Teste sur la 2e ligne du lundi
//  (encore vide) : select Funktion="100 SI" par un vrai clic clavier,
//  PUIS tape le nom, PUIS relit apres reload.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

export const probe = {
  nom: "s01-diag-name-persist2",
  braucht: "sitzung",
  origine: "diagnostic — ordre Funktion puis Name, persistance du Kasten",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "role Administrator actif");
    const nav = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.ok(nav.ok, `Wochenplan atteint${nav.ok ? "" : ` — ${nav.grund}`}`);
    if (!nav.ok) return;
    await o.attendre(2000);
    const clicCard = await page.evaluate(() => {
      const card = [...document.querySelectorAll(".wm-card")].find((c) => (c.innerText || "").includes("BS-KETTE-NORD"));
      if (!card) return { ok: false };
      card.click();
      return { ok: true };
    });
    o.ok(clicCard.ok, "detail du Kasten ouvert");
    await o.attendre(1800);

    // Choisit le select Funktion de la 2e ligne du lundi (index 1), via
    // selection reelle du menu natif (select.value + change), puis clique
    // et tape le nom dans le champ voisin.
    const posSelect = await page.evaluate(() => {
      const tous = [...document.querySelectorAll("body *")];
      const idx = tous.findIndex((e) => e.children.length === 0 && (e.innerText || "").trim() === "Montag");
      let table = null;
      for (let i = idx; i < Math.min(tous.length, idx + 400); i++) { if (tous[i].tagName === "TABLE") { table = tous[i]; break; } }
      const rows = [...table.querySelectorAll("tbody tr")];
      const row = rows[1] || rows[0];
      const sel = row.querySelector("select");
      if (!sel) return null;
      sel.scrollIntoView({ block: "center" });
      const r = sel.getBoundingClientRect();
      return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
    });
    o.mesure("diag2_pos_select", posSelect);
    if (posSelect) {
      await page.mouse.click(posSelect.x, posSelect.y);
      await o.attendre(300);
      await page.evaluate(() => {
        const active = document.activeElement;
        if (active && active.tagName === "SELECT") {
          const opt = [...active.options].find((o) => o.textContent.trim() === "100 SI");
          if (opt) { active.value = opt.value; active.dispatchEvent(new Event("change", { bubbles: true })); }
        }
      });
      await o.attendre(800);
      const funktionApres = await page.evaluate(() => {
        const tous = [...document.querySelectorAll("body *")];
        const idx = tous.findIndex((e) => e.children.length === 0 && (e.innerText || "").trim() === "Montag");
        let table = null;
        for (let i = idx; i < Math.min(tous.length, idx + 400); i++) { if (tous[i].tagName === "TABLE") { table = tous[i]; break; } }
        const rows = [...table.querySelectorAll("tbody tr")];
        const row = rows[1] || rows[0];
        return row.querySelector("select").value;
      });
      o.mesure("diag2_funktion_valeur_apres_choix", funktionApres);

      // Tape le nom dans le champ Name voisin (clic reel + clavier).
      const posName = await page.evaluate(() => {
        const tous = [...document.querySelectorAll("body *")];
        const idx = tous.findIndex((e) => e.children.length === 0 && (e.innerText || "").trim() === "Montag");
        let table = null;
        for (let i = idx; i < Math.min(tous.length, idx + 400); i++) { if (tous[i].tagName === "TABLE") { table = tous[i]; break; } }
        const rows = [...table.querySelectorAll("tbody tr")];
        const row = rows[1] || rows[0];
        const inp = row.querySelector('input[placeholder="Name …"]');
        inp.scrollIntoView({ block: "center" });
        const r = inp.getBoundingClientRect();
        return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
      });
      await page.mouse.click(posName.x, posName.y, { clickCount: 3 });
      await page.keyboard.type("Marek Nowak", { delay: 40 });
      await page.keyboard.press("Tab");
      await o.attendre(2000);
      const funktionEtNomApres = await page.evaluate(() => {
        const tous = [...document.querySelectorAll("body *")];
        const idx = tous.findIndex((e) => e.children.length === 0 && (e.innerText || "").trim() === "Montag");
        let table = null;
        for (let i = idx; i < Math.min(tous.length, idx + 400); i++) { if (tous[i].tagName === "TABLE") { table = tous[i]; break; } }
        const rows = [...table.querySelectorAll("tbody tr")];
        const row = rows[1] || rows[0];
        return { funktion: row.querySelector("select").value, nom: row.querySelector('input[placeholder="Name …"]').value };
      });
      o.mesure("diag2_meme_page_apres_saisie", funktionEtNomApres);

      await page.reload({ waitUntil: "networkidle2" });
      await o.attendre(2500);
      const maison2 = await aufDerMaison(page, o);
      if (maison2.ok) {
        await assurerAdministrator(page, o);
        const nav2 = await naviZu(page, o, "PLANUNG", "Wochenplan");
        if (nav2.ok) {
          await o.attendre(2000);
          await page.evaluate(() => {
            const card = [...document.querySelectorAll(".wm-card")].find((c) => (c.innerText || "").includes("BS-KETTE-NORD"));
            if (card) card.click();
          });
          await o.attendre(1800);
          const apresReload = await page.evaluate(() => {
            const tous = [...document.querySelectorAll("body *")];
            const idx = tous.findIndex((e) => e.children.length === 0 && (e.innerText || "").trim() === "Montag");
            let table = null;
            for (let i = idx; i < Math.min(tous.length, idx + 400); i++) { if (tous[i].tagName === "TABLE") { table = tous[i]; break; } }
            if (!table) return null;
            return [...table.querySelectorAll("tbody tr")].map((r) => ({
              funktion: r.querySelector("select") ? r.querySelector("select").value : null,
              nom: r.querySelector('input[placeholder="Name …"]') ? r.querySelector('input[placeholder="Name …"]').value : null,
            }));
          });
          o.mesure("diag2_apres_reload", apresReload);
        }
      }
    }
  },
};
