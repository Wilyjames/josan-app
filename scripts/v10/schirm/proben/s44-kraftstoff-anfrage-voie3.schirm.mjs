import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { profilWechseln } from "./_s41-42-voie3-gemeinsam.mjs";
const corps = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

export const probe = {
  nom: "s44-kraftstoff-anfrage-voie3",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S44 — KraftstoffAnfrage citant P-FZ-HAN-JS-207 (TÜV expire) puis P-FZ-HAN-JS-412",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "Administrator actif");
    const roleKraft = await profilWechseln(page, o, "Kraftstoff");
    o.ok(roleKraft.ok, `role Kraftstoff${roleKraft.ok ? "" : ` — ${roleKraft.grund}`}`);
    if (!roleKraft.ok) return;
    const nav = await naviZu(page, o, "PLANUNG", "Kraftstoff");
    o.ok(nav.ok, `Kraftstoff${nav.ok ? "" : ` — ${nav.grund}`}`);
    await o.attendre(1200);
    const clicAnfragen = await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /^⛽ Anfragen$/i.test((x.innerText || "").trim())); if (b) { b.click(); return true; } return false; });
    o.ok(clicAnfragen, "onglet « Anfragen » se clique");
    await o.attendre(1200);
    o.mesure("boutons_onglet_anfragen", await page.evaluate(() => [...document.querySelectorAll("button")].map((b) => b.innerText.trim()).filter(Boolean)));
    o.mesure("corps_onglet_anfragen", (await corps(page)).slice(0, 1200));

    const clicNeue = await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /neue anfrage|\+ anfrage|anfrage stellen/i.test(x.innerText || "")); if (b) { b.click(); return true; } return false; });
    o.mesure("clic_neue_anfrage", clicNeue);
    if (clicNeue) {
      await o.attendre(1000);
      o.mesure("champs_formulaire_anfrage", await page.evaluate(() => [...document.querySelectorAll("label")].map((l) => (l.innerText || "").trim().slice(0, 60))));
      // Choisit le vehicule P-FZ-HAN-JS-207 si un select le propose.
      const choixVehicule = await page.evaluate(() => {
        const lbl = [...document.querySelectorAll("label")].find((l) => /Fahrzeug/i.test(l.innerText || ""));
        const sel = lbl && lbl.querySelector("select");
        if (!sel) return "select_absent : " + [...document.querySelectorAll("label")].map((l) => l.innerText.trim()).join(" | ").slice(0, 300);
        const opt = [...sel.options].find((o2) => /P-FZ-HAN-JS-207/.test(o2.textContent || ""));
        if (!opt) return "option_absente : " + [...sel.options].map((o2) => o2.textContent.trim()).join(" | ").slice(0, 300);
        sel.value = opt.value; sel.dispatchEvent(new Event("change", { bubbles: true }));
        return "ok:" + opt.textContent.trim();
      });
      o.mesure("choix_vehicule_207", choixVehicule);
      await o.attendre(600);
      const messageRefusVisible = await page.evaluate(() => (document.body.innerText || "").match(/T.V[^.]{0,60}(abgelaufen|nicht|kein)[^.]{0,80}/i));
      o.mesure("message_refus_tuv_apres_choix_207", messageRefusVisible ? messageRefusVisible[0] : null);
      o.mesure("corps_apres_choix_207", (await corps(page)).slice(0, 1000));
    }
  },
};
