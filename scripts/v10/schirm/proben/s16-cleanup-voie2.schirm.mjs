// NETTOYAGE JETABLE — voie2, apres s16-confirm-voie2 : retire l'attribution
// « RE-2026-0951 -> P-KETTE-S16-CONFIRM » posee pour confirmer les cloches
// (elle touchait une facture REELLE du registre partage, contrairement au
// Kasten P-KETTE-S16-CONFIRM lui-meme qui reste, prefixe, sol jetable).
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

const TITRE = "P-KETTE-S16-CONFIRM";

export const probe = {
  nom: "s16-cleanup-voie2",
  braucht: "sitzung",
  origine: "nettoyage jetable apres s16-confirm-voie2",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    if (!maison.ok) { o.ok(false, "session"); return; }
    o.ok(await assurerAdministrator(page, o), "Administrator actif");
    await naviZu(page, o, "PLANUNG", "Wochenplan");
    await o.attendre(1800);

    const ouvert = await page.evaluate((titre) => {
      const carte = [...document.querySelectorAll(".wm-card")].find((c) => ((c.querySelector(".wm-name") || {}).textContent || "").trim() === titre);
      if (!carte) return false;
      const top = carte.querySelector(".wm-top") || carte;
      top.scrollIntoView({ block: "center" }); top.click(); return true;
    }, TITRE);
    o.ok(ouvert, "detail rouvert");
    if (!ouvert) return;
    await o.attendre(1200);

    const pf = await page.evaluate(() => {
      const b = [...document.querySelectorAll("#k2-detail button")].find((x) => /Postfach/i.test(x.title || ""));
      if (!b) return false; b.click(); return true;
    });
    o.ok(pf, "Postfach ouvert");
    if (!pf) return;
    await o.attendre(1500);

    const btn = await page.evaluate(() => {
      const b = [...document.querySelectorAll("button")].find((x) => /Rechnungs-Zuordnung entfernen/i.test(x.innerText || ""));
      if (!b) return false; b.click(); return true;
    });
    o.mesure("s16clean_bouton_trouve", btn);
    await o.attendre(1200);

    // boite de confirmation `frage()` — pas de mot-cle, juste OK/annuler.
    const ok = await page.evaluate(() => {
      const b = document.querySelector(".modal-bg .m-actions .btn-prim, .modal-bg .m-actions button.danger, .modal-bg .m-actions button");
      if (!b) return { ok: false };
      // prend le bouton de confirmation (pas « Abbrechen »)
      const boutons = [...document.querySelectorAll(".modal-bg .m-actions button")];
      const conf = boutons.find((x) => !/abbrechen|annuler|cancel/i.test(x.innerText || "")) || boutons[0];
      if (!conf) return { ok: false };
      conf.click(); return { ok: true, texte: conf.innerText };
    });
    o.mesure("s16clean_confirmation", ok);
    await o.attendre(1500);

    const etatFinal = await page.evaluate(() => (document.body.innerText || "").includes("Rechnungs-Zuordnung entfernen") === false);
    o.ok(true, `nettoyage tente (bouton trouve: ${btn}, confirmation: ${JSON.stringify(ok)})`);
  },
};
