// ============================================================
//  05.09.2026 — S41 diagnostic : pourquoi « Ausgabe verbindlich buchen »
//  n'a rien change au Bestand ? Lecture seule de l'etat du bouton et des
//  champs, apres avoir repose les memes valeurs.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { profilWechseln } from "./_s41-42-voie3-gemeinsam.mjs";

async function setSelectByLabel(page, labelSource, optionText) {
  return page.evaluate((labelSrc, optText) => {
    const rx = new RegExp(labelSrc, "i");
    const lbl = [...document.querySelectorAll("label")].find((l) => rx.test((l.innerText || "")));
    if (!lbl) return "label_absent";
    const sel = lbl.querySelector("select");
    if (!sel) return "select_absent";
    const opt = [...sel.options].find((o2) => o2.textContent.trim() === optText || o2.textContent.trim().includes(optText));
    if (!opt) return "option_absente";
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
    setter.call(sel, opt.value);
    sel.dispatchEvent(new Event("change", { bubbles: true }));
    return "ok:" + sel.value;
  }, labelSource, optionText);
}

export const probe = {
  nom: "s41-diag-submit",
  braucht: "sitzung",
  origine: "diagnostic S41 — bouton Ausgabe verbindlich buchen inerte",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "Administrator actif");
    const roleMat = await profilWechseln(page, o, "Material");
    o.ok(roleMat.ok, `role Material actif${roleMat.ok ? "" : ` — ${roleMat.grund}`}`);
    if (!roleMat.ok) return;
    const navQr = await naviZu(page, o, "PLANUNG", "Material-QR");
    o.ok(navQr.ok, "Material-QR atteint");
    if (!navQr.ok) return;
    await o.attendre(1200);
    await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => (x.innerText || "").trim() === "📦 Artikel"); if (b) b.click(); });
    await o.attendre(1200);
    const ouvert = await page.evaluate(() => {
      const feuille = [...document.querySelectorAll("*")].find((e) => e.children.length === 0 && (e.textContent || "").includes("P-ART-ROTLICHT"));
      let noeud = feuille;
      for (let i = 0; i < 8 && noeud; i++, noeud = noeud.parentElement) {
        const btn = [...noeud.querySelectorAll("button")].find((b) => /Ausgeben/i.test(b.innerText || ""));
        if (btn) { btn.click(); return true; }
      }
      return false;
    });
    o.ok(ouvert, "carte P-ART-ROTLICHT rouverte");
    await o.attendre(1000);
    await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /Materialausgabe starten/i.test(x.innerText || "")); if (b) b.click(); });
    await o.attendre(1000);

    const rBaustelle = await setSelectByLabel(page, "BAUSTELLE", "P-S41-BAHNHOF-NORD");
    const rMenge = await page.evaluate(() => {
      const lbl = [...document.querySelectorAll("label")].find((l) => /MENGE/i.test(l.innerText || ""));
      const input = lbl && lbl.querySelector("input");
      if (!input) return "input_absent";
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      setter.call(input, "4");
      input.dispatchEvent(new Event("input", { bubbles: true }));
      return "ok:" + input.value;
    });
    const rUebergabe = await setSelectByLabel(page, "ÜBERGABEART", "Direkt an Mitarbeiter");
    const rEmpfaenger = await setSelectByLabel(page, "NIMMT ES MIT", "P-MA-KOWALSKI");
    const rZustand = await setSelectByLabel(page, "ZUSTAND BEI AUSGABE", "Einsatzbereit");
    o.mesure("diag_champs", { rBaustelle, rMenge, rUebergabe, rEmpfaenger, rZustand });
    await o.attendre(800);

    const etatBouton = await page.evaluate(() => {
      const b = [...document.querySelectorAll("button")].find((x) => /Ausgabe verbindlich buchen/i.test(x.innerText || ""));
      if (!b) return { present: false };
      return {
        present: true, disabled: b.disabled, aria: b.getAttribute("aria-disabled"),
        classe: b.className, titre: b.title,
      };
    });
    o.mesure("diag_etat_bouton_submit", etatBouton);

    const messagesForm = await page.evaluate(() => {
      const zone = document.querySelector(".modal, .sheet, [class*=modal], [class*=sheet]") || document.body;
      return (zone.innerText || "").replace(/\s+/g, " ").slice(0, 1500);
    });
    o.mesure("diag_corps_form_complet", messagesForm);
    o.ok(true, "diagnostic termine (lecture seule)");
  },
};
