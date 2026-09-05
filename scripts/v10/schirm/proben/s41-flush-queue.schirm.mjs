// ============================================================
//  05.09.2026 — S41 : un bandeau « 1 Änderung wartet — Sitzung war
//  abgelaufen, als du sie eingegeben hast » a ete repere en marge de
//  s42-jouer. C'est probablement l'Ausgabe soumise dans s41-ausgabe3,
//  mise en file au lieu d'etre appliquee. On clique « Jetzt senden » et
//  on relit le Bestand.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { profilWechseln } from "./_s41-42-voie3-gemeinsam.mjs";

const corps = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

export const probe = {
  nom: "s41-flush-queue",
  braucht: "sitzung",
  origine: "S41 — vider la file d'attente PWA et relire le Bestand",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    await o.attendre(1500);
    const banniere = await corps(page);
    o.mesure("s41_banniere_avant", banniere.slice(0, 300));
    const clicPrufen = await page.evaluate(() => {
      const b = [...document.querySelectorAll("button")].find((x) => /Prüfen (&|und) senden/i.test(x.innerText || ""));
      if (b) { b.click(); return "clique_prufen"; }
      return "absent_prufen";
    });
    o.mesure("s41_clic_prufen", clicPrufen);
    await o.attendre(1500);
    const corpsApresPrufen = await corps(page);
    o.mesure("s41_corps_apres_prufen", corpsApresPrufen.slice(0, 600));
    // Bouton "Jetzt senden" direct si present.
    const clicSenden = await page.evaluate(() => {
      const b = [...document.querySelectorAll("button")].find((x) => /Jetzt senden/i.test(x.innerText || ""));
      if (b) { b.click(); return "clique_senden"; }
      return "absent_senden";
    });
    o.mesure("s41_clic_senden", clicSenden);
    await o.attendre(2500);
    const corpsFinal = await corps(page);
    o.mesure("s41_corps_apres_senden", corpsFinal.slice(0, 600));

    // Verification independante du Bestand.
    o.ok(await assurerAdministrator(page, o), "Administrator actif");
    const roleMat = await profilWechseln(page, o, "Material");
    if (roleMat.ok) {
      const navQr = await naviZu(page, o, "PLANUNG", "Material-QR");
      if (navQr.ok) {
        await o.attendre(1200);
        await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => (x.innerText || "").trim() === "📦 Artikel"); if (b) b.click(); });
        await o.attendre(1500);
        const c = await corps(page);
        const i = c.indexOf("P-ART-ROTLICHT");
        o.mesure("s41_bestand_final_apres_flush", i >= 0 ? c.slice(i, i + 200) : null);
      }
    }
    o.ok(true, "s41 : tentative de purge de la file terminee (lecture)");
  },
};
