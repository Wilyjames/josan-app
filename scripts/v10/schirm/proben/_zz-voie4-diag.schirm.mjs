// ============================================================
//  05.09.2026 — voie4 · DIAGNOSTIC RAPIDE avant S47/S48/S46 (confirmation).
//  Lecture seule (sauf ouverture du formulaire Kasten pour lire ses champs,
//  refermee sans enregistrer) : etat actuel de la troupe Auteur 3 apres le
//  reset du 04.09 au soir.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";
import { profilWechseln } from "./_s41-42-voie3-gemeinsam.mjs";

const corps = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

export const probe = {
  nom: "zz-voie4-diag",
  braucht: "sitzung",
  origine: "diagnostic voie4 avant confirmation S47/S48/S46",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "Administrator actif au depart");

    // Wochenplan — navigue vers KW37 (07.-13.09.2026) explicitement.
    const rEl = await profilWechseln(page, o, "Einsatzleitung");
    const navWp = await naviZu(page, o, "PLANUNG", "Wochenplan");
    if (navWp.ok) {
      await o.attendre(1500);
      // Recule/avance jusqu'a lire "07.09" ou "KW 37" dans l'entete.
      let c = await corps(page);
      let tentative = 0;
      while (!/07\.09|KW\s?37/.test(c) && tentative < 8) {
        const precedent = await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => x.innerText.trim() === "‹"); if (b) { b.click(); return true; } return false; });
        if (!precedent) break;
        await new Promise((r) => setTimeout(r, 900));
        c = await corps(page);
        tentative++;
      }
      o.mesure("diag_wp_kw37_entete", c.slice(0, 250));
      o.mesure("diag_wp_kw37_bahnhof_nord", c.includes("BAHNHOF-NORD"));
      if (c.includes("BAHNHOF-NORD")) {
        const idx = c.indexOf("BAHNHOF-NORD");
        o.mesure("diag_wp_kw37_bahnhof_contexte", c.slice(Math.max(0, idx - 100), idx + 400));
      }
      o.mesure("diag_wp_kw37_braun_present", c.includes("Braun") || c.includes("BRAUN"));
      o.mesure("diag_wp_kw37_kowalski_present", c.includes("Kowalski") || c.includes("KOWALSKI"));
    }

    // Fuhrpark
    await profilWechseln(page, o, "Administrator");
    const rF = await profilWechseln(page, o, "Fuhrpark");
    const navFz = await naviZu(page, o, "FUHRPARK", "Auto ↔ Mitarbeiter");
    if (navFz.ok) {
      await o.attendre(1200);
      const c = await corps(page);
      o.mesure("diag_fzzuord_braun", c.includes("Braun") ? c.slice(Math.max(0, c.indexOf("Braun") - 60), c.indexOf("Braun") + 150) : "absent");
      o.mesure("diag_fzzuord_corps", c.slice(0, 600));
    }
    const navFs = await naviZu(page, o, "FUHRPARK", "Führerscheine");
    if (navFs.ok) {
      await o.attendre(1200);
      const c = await corps(page);
      const idx = c.indexOf("Braun") >= 0 ? c.indexOf("Braun") : c.indexOf("BRAUN");
      o.mesure("diag_fs_braun_ligne", idx >= 0 ? c.slice(Math.max(0, idx - 40), idx + 200) : "absent");
    }

    // Unterkunft — Belegungen de LINDEN
    await profilWechseln(page, o, "Administrator");
    const rU = await profilWechseln(page, o, "Unterkunft");
    const navUk = await naviZu(page, o, "UNTERKUNFT & FAHRTEN", "Unterkunft");
    if (navUk.ok) {
      await o.attendre(1200);
      const c = await corps(page);
      const idx = c.indexOf("LINDEN");
      o.mesure("diag_uk_linden_contexte", idx >= 0 ? c.slice(idx, idx + 700) : "absent");
      o.mesure("diag_uk_kowalski_yilmaz_dumitru", { kowalski: c.includes("Kowalski"), yilmaz: c.includes("Yılmaz") || c.includes("Yilmaz"), dumitru: c.includes("Dumitru") });
    }
  },
};
