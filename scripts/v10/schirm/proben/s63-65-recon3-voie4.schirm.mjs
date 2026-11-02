import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

function setVal(page, sel, val) {
  return page.evaluate((s, v) => {
    const el = document.querySelector(s);
    if (!el) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(el, v);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, sel, val);
}

export const probe = {
  nom: "s63-65-recon3-voie4",
  braucht: "sitzung",
  origine: "recon3 — apres nommage + selection du jour Di",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "role Administrator actif");

    const navWp = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.ok(navWp.ok, `Wochenplan atteint${navWp.ok ? "" : ` — ${navWp.grund}`}`);
    if (!navWp.ok) return;
    await o.attendre(1500);

    // Passer à KW38 (14.09-20.09, contient Di 15.09).
    const suivante = await page.evaluate(() => {
      const b = [...document.querySelectorAll(".main button")].find((x) => (x.innerText || "").trim() === "›");
      if (!b) return false; b.click(); return true;
    });
    o.ok(suivante, `passage à la semaine suivante (${suivante})`);
    await o.attendre(1800);
    const semaine = await page.evaluate(() => (document.querySelector(".main") || document.body).innerText.match(/KW\s*\d+[^\n]*/)?.[0] || null);
    o.mesure("recon3_semaine", semaine);

    const clic = await page.evaluate(() => {
      const b = [...document.querySelectorAll(".main button")].find((x) => (x.innerText || "").trim() === "Baustelle");
      if (!b) return false; b.click(); return true;
    });
    o.ok(clic, `bouton « Baustelle » cliqué (${clic})`);
    await o.attendre(1000);

    const nomMis = await setVal(page, 'input[placeholder="Baustellen-Name …"]', "P-4103 Frankfurt Ost Gleis 7");
    o.ok(nomMis, `nom « P-4103 Frankfurt Ost Gleis 7 » saisi (${nomMis})`);
    await o.attendre(600);

    const diClique = await page.evaluate(() => {
      const b = [...document.querySelectorAll("button")].find((x) => (x.innerText || "").trim() === "Di");
      if (!b) return false; b.click(); return true;
    });
    o.ok(diClique, `jour « Di » sélectionné (${diClique})`);
    await o.attendre(1500);

    const forme = await page.evaluate(() => ({
      inputs: [...document.querySelectorAll("input,select,textarea")].map((i) => ({
        tag: i.tagName, type: i.type || "", placeholder: i.placeholder || "", value: i.value,
        label: (i.closest("label") || {}).innerText || (i.previousElementSibling || {}).innerText || "",
      })).slice(0, 60),
      boutons: [...document.querySelectorAll("button")].filter((b) => b.getBoundingClientRect().width > 0)
        .map((b) => (b.innerText || "").trim()).filter(Boolean).slice(0, 80),
    }));
    o.mesure("recon3_formulaire_apres_di", forme);
    await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05/s63-65-recon3-apres-di.jpeg", type: "jpeg", quality: 75, fullPage: true }).catch(() => {});
  },
};
