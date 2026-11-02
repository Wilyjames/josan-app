// Nettoyage cible : purge de P-KETTE-S62-Confirm-Pflichtunterweisung
// (rendu du sol du passage de confirmation voie1, echoue au premier essai).
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

const TITEL = "P-KETTE-S62-Confirm-Pflichtunterweisung";

export const probe = {
  nom: "s62-nettoyage-voie1",
  braucht: "sitzung",
  origine: "nettoyage — sol scenario-specifique laisse par s62-confirm-voie1",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, "connecte");
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "administrator actif");
    const bascule = await klickText(page, "Profil wechseln");
    o.mesure("bascule", bascule);
    await o.attendre(1000);
    await klickText(page, "Einsatzleitung");
    await o.attendre(1500);
    const nav = await naviZu(page, o, "KOMMUNIKATION", "Mitteilungen");
    o.ok(nav.ok, "brett atteint");
    if (!nav.ok) return;
    await o.attendre(1500);
    const present = await page.evaluate((t) => (document.body.innerText || "").includes(t), TITEL);
    o.mesure("present_avant", present);
    if (!present) { o.ok(true, "deja absent — rien a purger"); return; }
    await page.screenshot({ path: "s62-nettoyage-avant.png" }).catch(() => {});
    for (let essai = 0; essai < 3; essai++) {
      const del = await page.evaluate((t) => {
        const titreEl = [...document.querySelectorAll("*")].find((e) => e.children.length === 0 && (e.textContent || "").includes(t));
        if (!titreEl) return { ok: false, motif: "titre introuvable" };
        let conteneur = titreEl;
        for (let i = 0; i < 10 && conteneur; i++) {
          const btn = conteneur.querySelector && conteneur.querySelector(".edp-del");
          if (btn) { btn.click(); return { ok: true }; }
          conteneur = conteneur.parentElement;
        }
        return { ok: false, motif: "bouton .edp-del non trouve" };
      }, TITEL);
      o.mesure(`nettoyage_essai${essai}_clic`, del);
      if (!del.ok) { await o.attendre(1200); continue; }
      await o.attendre(1200);
      const motifRempli = await page.evaluate(() => {
        const dialogue = document.querySelector("div[role=dialog], .modal-bg");
        if (!dialogue) return { ok: false, motif: "pas de boite" };
        const inp = dialogue.querySelector("input.inp, textarea.inp");
        if (!inp) return { ok: false, motif: "pas de champ" };
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
        setter.call(inp, "P-KETTE-S62-Confirm — purge (nettoyage voie1, second passage)");
        inp.dispatchEvent(new Event("input", { bubbles: true }));
        return { ok: true };
      });
      o.mesure(`nettoyage_essai${essai}_motif`, motifRempli);
      await o.attendre(800);
      const confirme = await page.evaluate(() => {
        const dialogue = document.querySelector("div[role=dialog], .modal-bg");
        if (!dialogue) return { ok: false, motif: "boite deja fermee" };
        const b = [...dialogue.querySelectorAll("button.btn-prim")].find((x) => /l.schen/i.test(x.textContent || ""));
        if (!b) return { ok: false, motif: "bouton introuvable" };
        if (b.disabled) return { ok: false, motif: "disabled" };
        b.click();
        return { ok: true };
      });
      o.mesure(`nettoyage_essai${essai}_confirme`, confirme);
      await o.attendre(1800);
      const encore = await page.evaluate((t) => (document.body.innerText || "").includes(t), TITEL);
      o.mesure(`nettoyage_essai${essai}_encore_present`, encore);
      if (!encore) break;
      await page.reload({ waitUntil: "networkidle2" }).catch(() => {});
      await o.attendre(2000);
    }
    const finalPresent = await page.evaluate((t) => (document.body.innerText || "").includes(t), TITEL);
    o.mesure("present_final", finalPresent);
    o.ok(!finalPresent, `sol purge${finalPresent ? " — ECHEC PERSISTANT" : ""}`);
    await page.screenshot({ path: "s62-nettoyage-apres.png" }).catch(() => {});
  },
};
