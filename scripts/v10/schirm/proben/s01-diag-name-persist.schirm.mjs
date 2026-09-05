// ============================================================
//  05.09.2026 — voie1 · DIAGNOSTIC CIBLE : pourquoi le champ Name/
//  "wie gemeldet" du Kasten ne persiste pas alors que la case Auto, oui.
//  Isole sur UNE cellule (Montag, 1re ligne) : relit IMMEDIATEMENT apres
//  saisie (sans reload), puis apres un F5, pour separer un probleme de
//  commit React d'un probleme de sauvegarde serveur.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

export const probe = {
  nom: "s01-diag-name-persist",
  braucht: "sitzung",
  origine: "diagnostic cible — persistance du champ Name/gemeldet du Kasten",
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

    const cible = await page.evaluate(() => {
      const tous = [...document.querySelectorAll("body *")];
      const idx = tous.findIndex((e) => e.children.length === 0 && (e.innerText || "").trim() === "Montag");
      let table = null;
      for (let i = idx; i < Math.min(tous.length, idx + 400); i++) { if (tous[i].tagName === "TABLE") { table = tous[i]; break; } }
      const row = table ? table.querySelector("tbody tr") : null;
      if (!row) return { ok: false, motif: "aucune ligne au lundi" };
      const inputs = [...row.querySelectorAll("input")].map((i, k) => ({ k, type: i.type, placeholder: i.placeholder, value: i.value }));
      return { ok: true, inputs };
    });
    o.mesure("diag_persist_etat_initial", cible);
    if (!cible.ok) return;

    // Utilise le PREMIER input texte (placeholder "Name …") — simule une
    // vraie frappe clavier (focus, select-all, type, puis Tab) plutot
    // qu'un seul evenement synthetique, au cas ou le composant ecoute
    // keydown/keyup pour son autocomplete.
    const posInfo = await page.evaluate(() => {
      const tous = [...document.querySelectorAll("body *")];
      const idx = tous.findIndex((e) => e.children.length === 0 && (e.innerText || "").trim() === "Montag");
      let table = null;
      for (let i = idx; i < Math.min(tous.length, idx + 400); i++) { if (tous[i].tagName === "TABLE") { table = tous[i]; break; } }
      const row = table.querySelector("tbody tr");
      const inp = row.querySelector('input[placeholder="Name …"]');
      if (!inp) return null;
      inp.scrollIntoView({ block: "center" });
      const r = inp.getBoundingClientRect();
      return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
    });
    o.mesure("diag_persist_pos", posInfo);
    if (posInfo) {
      await page.mouse.click(posInfo.x, posInfo.y, { clickCount: 3 });
      await page.keyboard.type("Ali Demir", { delay: 40 });
      await o.attendre(600);
      // lit AVANT tab/blur
      const avantBlur = await page.evaluate(() => {
        const inp = document.activeElement;
        return inp ? inp.value : null;
      });
      o.mesure("diag_persist_avant_blur", avantBlur);
      await page.keyboard.press("Tab");
      await o.attendre(500);
      // 05.09.2026 · correcteur S01 — LA SONDE NE POUVAIT PAS VOIR LE REFUS.
      // Le refus du plan ne dit jamais « Fehler » ni « nicht gespeichert » :
      // il dit « ⛔ <Nom> kann nicht eingeplant werden — <motif> » (App.jsx,
      // `zellenRefusText`), ou « Monat abgeschlossen: keine Änderung mehr
      // möglich. » pour le verrou du mois. L'ancien filtre rendait donc
      // TOUJOURS null, et le rendu de la voie a conclu « aucun toast d'erreur »
      // là où la maison avait peut-être parlé. On lit le motif, pas son absence.
      const toastJuste = await page.evaluate(() => (document.body.innerText.match(
        /⛔[^\n]{0,200}|kann nicht eingeplant werden[^\n]{0,160}|Monat abgeschlossen[^\n]{0,80}|Kein Mitarbeiter mit diesem Namen|nicht gespeichert|Fehler[^.]{0,80}|gespeichert/i,
      ) || [])[0] || null);
      o.mesure("diag_persist_toast_juste_apres_blur", toastJuste);
      await o.attendre(1000);
      const apresBlurMemePage = await page.evaluate(() => {
        const tous = [...document.querySelectorAll("body *")];
        const idx = tous.findIndex((e) => e.children.length === 0 && (e.innerText || "").trim() === "Montag");
        let table = null;
        for (let i = idx; i < Math.min(tous.length, idx + 400); i++) { if (tous[i].tagName === "TABLE") { table = tous[i]; break; } }
        const row = table.querySelector("tbody tr");
        const inp = row.querySelector('input[placeholder="Name …"]');
        return inp ? inp.value : null;
      });
      o.mesure("diag_persist_apres_blur_meme_page", apresBlurMemePage);
      await o.attendre(7000);
      const apresLongueAttente = await page.evaluate(() => {
        const tous = [...document.querySelectorAll("body *")];
        const idx = tous.findIndex((e) => e.children.length === 0 && (e.innerText || "").trim() === "Montag");
        let table = null;
        for (let i = idx; i < Math.min(tous.length, idx + 400); i++) { if (tous[i].tagName === "TABLE") { table = tous[i]; break; } }
        const row = table.querySelector("tbody tr");
        const inp = row.querySelector('input[placeholder="Name …"]');
        return inp ? inp.value : null;
      });
      o.mesure("diag_persist_apres_longue_attente_meme_page", apresLongueAttente);
      await page.reload({ waitUntil: "networkidle2" });
      await o.attendre(2500);
      const maison2 = await aufDerMaison(page, o);
      if (maison2.ok) {
        await assurerAdministrator(page, o);
        const nav2 = await naviZu(page, o, "PLANUNG", "Wochenplan");
        if (nav2.ok) {
          await o.attendre(2000);
          const clicCard2 = await page.evaluate(() => {
            const card = [...document.querySelectorAll(".wm-card")].find((c) => (c.innerText || "").includes("BS-KETTE-NORD"));
            if (!card) return false;
            card.click();
            return true;
          });
          await o.attendre(1800);
          const apresReload = await page.evaluate(() => {
            const tous = [...document.querySelectorAll("body *")];
            const idx = tous.findIndex((e) => e.children.length === 0 && (e.innerText || "").trim() === "Montag");
            let table = null;
            for (let i = idx; i < Math.min(tous.length, idx + 400); i++) { if (tous[i].tagName === "TABLE") { table = tous[i]; break; } }
            if (!table) return null;
            const rows = [...table.querySelectorAll("tbody tr")];
            return rows.map((r) => [...r.querySelectorAll("input")].map((i) => ({ ph: i.placeholder, val: i.value })));
          });
          o.mesure("diag_persist_apres_reload", apresReload);
        }
      }
    }
  },
};
