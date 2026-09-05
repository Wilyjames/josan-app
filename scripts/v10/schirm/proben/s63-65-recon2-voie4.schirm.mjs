import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

const corps = (page) => page.evaluate(() => ((document.querySelector(".main") || document.body).innerText || "").replace(/\s+/g, " "));

export const probe = {
  nom: "s63-65-recon2-voie4",
  braucht: "sitzung",
  origine: "recon2 avant S63/S64/S65 — formulaire Baustelle",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "role Administrator actif");

    const navWp = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.ok(navWp.ok, `Wochenplan atteint${navWp.ok ? "" : ` — ${navWp.grund}`}`);
    if (!navWp.ok) return;
    await o.attendre(1800);

    const clic = await page.evaluate(() => {
      const b = [...document.querySelectorAll(".main button")].find((x) => (x.innerText || "").trim() === "Baustelle");
      if (!b) return false;
      b.click();
      return true;
    });
    o.ok(clic, `bouton « Baustelle » cliqué (${clic})`);
    await o.attendre(1200);
    const forme = await page.evaluate(() => ({
      inputs: [...document.querySelectorAll("input,select,textarea")].map((i) => ({
        tag: i.tagName, type: i.type || "", name: i.name || i.id || "", placeholder: i.placeholder || "",
        value: i.value, label: (i.closest("label") || {}).innerText || (i.previousElementSibling || {}).innerText || "",
      })).slice(0, 50),
      boutons: [...document.querySelectorAll("button")].filter((b) => b.getBoundingClientRect().width > 0)
        .map((b) => (b.innerText || "").trim()).filter(Boolean).slice(0, 60),
    }));
    o.mesure("recon2_formulaire", forme);
    await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05/s63-65-recon2-baustelle-modal.jpeg", type: "jpeg", quality: 75, fullPage: true }).catch(() => {});
    o.mesure("recon2_corps", (await corps(page)).slice(0, 1500));
  },
};
