// 05.09.2026 — S48 (voie3) — FINALLY : remet le permis de Braun a sa
// validite d'origine de troupe (12.03.2029), pour ne pas fausser les
// scenarios suivants (S41-S60) qui reutilisent la meme troupe partagee.
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";
import { profilWechseln } from "./_s41-42-voie3-gemeinsam.mjs";

const corps = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

export const probe = {
  nom: "s48-restore-permis-braun-voie3",
  braucht: "sitzung",
  origine: "rendu du sol S48 (voie3) — permis Braun remis a 12.03.2029",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `s48-restore : session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "s48-restore : Administrator actif");
    await profilWechseln(page, o, "Fuhrpark");
    const navFs = await naviZu(page, o, "FUHRPARK", "Führerscheine");
    o.ok(navFs.ok, `s48-restore : Führerscheine atteint${navFs.ok ? "" : ` — ${navFs.grund}`}`);
    if (!navFs.ok) return;
    await o.attendre(1000);
    const clicEdit = await page.evaluate(() => {
      const rows = [...document.querySelectorAll("table.tbl tbody tr")];
      const row = rows.find((r) => /BRAUN/i.test(r.innerText || ""));
      if (!row) return "ligne_absente";
      const btn = row.querySelector("button.linkbtn, button");
      if (!btn) return "bouton_absent";
      btn.click();
      return "clique";
    });
    o.ok(clicEdit === "clique", `s48-restore : edition de la ligne Braun (lu: ${clicEdit})`);
    if (clicEdit !== "clique") return;
    await o.attendre(600);
    const datePose = await page.evaluate((iso) => {
      const input = document.querySelector('input[type="date"]');
      if (!input) return "input_absent";
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      setter.call(input, iso);
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.dispatchEvent(new Event("change", { bubbles: true }));
      return "ok:" + input.value;
    }, "2029-03-12");
    o.mesure("s48_restore_date_posee", datePose);
    await o.attendre(300);
    const clicSpeichern = await klickText(page, "Speichern");
    o.ok(clicSpeichern, "s48-restore : Speichern clique");
    await o.attendre(1200);
    const c = await corps(page);
    o.mesure("s48_restore_2029_visible", c.includes("2029-03-12") || c.includes("12.03.2029"));
  },
};
