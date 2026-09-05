// ============================================================
//  05.09.2026 — voie1 · DIAGNOSTIC : clique "+ Mitarbeiter" sous
//  "Montag" dans le detail du Kasten BS-KETTE-NORD deja ouvert, dump la
//  ligne qui apparait (input GEMELDET ALS + datalist, select FUNKTION,
//  checkbox Auto) pour ecrire ensuite la sonde qui affecte les 4 hommes.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

export const probe = {
  nom: "s01-diag-ajout-personne",
  braucht: "sitzung",
  origine: "diagnostic — structure de la ligne ajoutee par + Mitarbeiter sous un jour du Kasten",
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
      card.scrollIntoView({ block: "center" });
      card.click();
      return { ok: true };
    });
    o.mesure("diag_ajout_clic_carte", clicCard);
    await o.attendre(1800);

    // Trouve le bloc "Montag" et son bouton "+ Mitarbeiter".
    const clicAjout = await page.evaluate(() => {
      const heads = [...document.querySelectorAll("*")].filter((e) => e.children.length === 0 && (e.innerText || "").trim() === "Montag");
      // Cherche le premier bouton "+ Mitarbeiter" APRES le texte "Montag" dans l'ordre du document.
      const tous = [...document.querySelectorAll("body *")];
      let idxMontag = -1;
      for (let i = 0; i < tous.length; i++) { if ((tous[i].innerText || "").trim() === "Montag" && tous[i].children.length === 0) { idxMontag = i; break; } }
      if (idxMontag === -1) return { ok: false, motif: "texte Montag introuvable en feuille" };
      for (let i = idxMontag; i < Math.min(tous.length, idxMontag + 400); i++) {
        const el = tous[i];
        if (el.tagName === "BUTTON" && /\+ ?Mitarbeiter/.test(el.innerText || "")) {
          el.scrollIntoView({ block: "center" });
          el.click();
          return { ok: true };
        }
      }
      return { ok: false, motif: "bouton + Mitarbeiter introuvable pres de Montag" };
    });
    o.mesure("diag_ajout_clic_bouton", clicAjout);
    await o.attendre(1200);

    const dom = await page.evaluate(() => {
      const tables = [...document.querySelectorAll("table")];
      const cible = tables.find((t) => t.querySelectorAll("tbody tr").length > 0);
      if (!cible) return { trouve: false, tablesEtatLignes: tables.map((t) => t.querySelectorAll("tbody tr").length) };
      const row = cible.querySelector("tbody tr");
      const champs = [...row.querySelectorAll("input, select, textarea")].map((el) => ({
        tag: el.tagName, type: el.type || null, classe: String(el.className || "").slice(0, 40),
        list: el.getAttribute && el.getAttribute("list"), placeholder: el.placeholder || null,
        options: el.tagName === "SELECT" ? [...el.options].map((o) => o.textContent.trim()).slice(0, 10) : undefined,
      }));
      return { trouve: true, champs, rowHtml: row.outerHTML.slice(0, 700) };
    });
    o.mesure("diag_ajout_dom_ligne", dom);
  },
};
