import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { profilWechseln } from "./_s41-42-voie3-gemeinsam.mjs";
const corps = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

export const probe = {
  nom: "s45-zuordnung-ligne-88",
  braucht: "sitzung",
  origine: "S45 — trouve la ligne P-FZ-HAN-JS-88 dans Auto ↔ Mitarbeiter, tente d'y affecter P-MA-LEROY comme « AKTUELLER FAHRER »",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "Administrator actif");
    const roleFuhrpark = await profilWechseln(page, o, "Fuhrpark");
    o.ok(roleFuhrpark.ok, `role Fuhrpark${roleFuhrpark.ok ? "" : ` — ${roleFuhrpark.grund}`}`);
    if (!roleFuhrpark.ok) return;
    const nav = await naviZu(page, o, "FUHRPARK", "Auto ↔ Mitarbeiter");
    o.ok(nav.ok, `Auto ↔ Mitarbeiter${nav.ok ? "" : ` — ${nav.grund}`}`);
    await o.attendre(1200);

    // Trouve le conteneur (ligne/carte) qui contient le texte P-FZ-HAN-JS-88.
    const trouve = await page.evaluate(() => {
      const feuille = [...document.querySelectorAll("*")].find((e) => e.children.length === 0 && (e.textContent || "").includes("P-FZ-HAN-JS-88"));
      if (!feuille) return { ok: false, motif: "texte P-FZ-HAN-JS-88 absent de l'ecran" };
      let noeud = feuille;
      for (let i = 0; i < 10 && noeud; i++, noeud = noeud.parentElement) {
        const sel = noeud.querySelector && noeud.querySelector("select");
        if (sel) return { ok: true, niveau: i, texteNoeud: (noeud.textContent || "").slice(0, 300) };
      }
      return { ok: false, motif: "aucun select trouve dans les 10 ancetres" };
    });
    o.mesure("s45_ligne_88_trouvee", trouve);

    if (trouve.ok) {
      const choix = await page.evaluate(() => {
        const feuille = [...document.querySelectorAll("*")].find((e) => e.children.length === 0 && (e.textContent || "").includes("P-FZ-HAN-JS-88"));
        let noeud = feuille;
        let sel = null;
        for (let i = 0; i < 10 && noeud; i++, noeud = noeud.parentElement) {
          sel = noeud.querySelector && noeud.querySelector("select");
          if (sel) break;
        }
        if (!sel) return "select_absent";
        const opt = [...sel.options].find((o2) => /LEROY/i.test(o2.textContent || ""));
        if (!opt) return "option_leroy_absente : " + [...sel.options].map((o2) => o2.textContent.trim()).slice(0, 15).join(" | ");
        sel.value = opt.value;
        sel.dispatchEvent(new Event("change", { bubbles: true }));
        return "ok:" + opt.textContent.trim();
      });
      o.mesure("s45_choix_leroy_ligne_88", choix);
      await o.attendre(1200);

      const corpsApres = await corps(page);
      const i88 = corpsApres.indexOf("P-FZ-HAN-JS-88");
      o.mesure("s45_ligne_88_apres_choix", i88 >= 0 ? corpsApres.slice(Math.max(0, i88 - 50), i88 + 300) : "INTROUVABLE");
      const messageErreurFlottant = await page.evaluate(() => {
        const els = [...document.querySelectorAll("[class*=toast],[role=alert],[class*=error],[class*=fehler]")];
        return els.map((e) => (e.innerText || "").trim()).filter(Boolean);
      });
      o.mesure("s45_messages_flottants", messageErreurFlottant);
    }
  },
};
