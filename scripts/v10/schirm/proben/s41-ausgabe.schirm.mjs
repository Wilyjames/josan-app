// ============================================================
//  05.09.2026 — S41 acte reel : Nadja Ritter (role Material) prepare la
//  sortie de 4x P-ART-ROTLICHT vers P-MA-KOWALSKI sur P-S41-BAHNHOF-NORD,
//  via PLANUNG > Material-QR > 📦 Artikel > « Ausgeben / Zurücknehmen ».
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";
import { profilWechseln } from "./_s41-42-voie3-gemeinsam.mjs";

const corps = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

export const probe = {
  nom: "s41-ausgabe",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S41 — Ausgabe reelle de 4x P-ART-ROTLICHT",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `la session arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role Administrator est actif au depart");

    const roleMat = await profilWechseln(page, o, "Material");
    o.ok(roleMat.ok, `role Material actif${roleMat.ok ? "" : ` — ${roleMat.grund}`}`);
    if (!roleMat.ok) return;
    const navQr = await naviZu(page, o, "PLANUNG", "Material-QR");
    o.ok(navQr.ok, `ecran PLANUNG > Material-QR atteint${navQr.ok ? "" : ` — ${navQr.grund}`}`);
    if (!navQr.ok) return;
    await o.attendre(1200);
    const clicArtikel = await page.evaluate(() => {
      const b = [...document.querySelectorAll("button")].find((x) => (x.innerText || "").trim() === "📦 Artikel");
      if (!b) return false; b.click(); return true;
    });
    o.ok(clicArtikel, "s41 : l'onglet « 📦 Artikel » de Material-QR se clique");
    await o.attendre(1200);

    const corpsAvant = await corps(page);
    o.ok(/P-ART-ROTLICHT/.test(corpsAvant), `s41 : « P-ART-ROTLICHT » est visible dans Material-QR > Artikel (corps: ${corpsAvant.slice(corpsAvant.indexOf("ARTIKE") - 10, corpsAvant.indexOf("ARTIKE") + 80)})`);
    const iRot = corpsAvant.indexOf("P-ART-ROTLICHT");
    o.mesure("s41_ligne_rotlicht_avant", iRot >= 0 ? corpsAvant.slice(iRot, iRot + 150) : null);

    const clicAusgeben = await page.evaluate(() => {
      // Mise en page en CARTES (pas un <table>) : on part du texte le plus
      // profond qui porte « P-ART-ROTLICHT », on remonte jusqu'a un ancetre
      // qui porte AUSSI le bouton « Ausgeben / Zurücknehmen ».
      const feuille = [...document.querySelectorAll("*")]
        .filter((e) => e.children.length === 0 && (e.textContent || "").includes("P-ART-ROTLICHT"))[0]
        || [...document.querySelectorAll("*")].find((e) => (e.textContent || "").includes("P-ART-ROTLICHT") && !(e.textContent || "").includes("Büromöbel"));
      if (!feuille) return "feuille_absente";
      let noeud = feuille;
      for (let i = 0; i < 8 && noeud; i++, noeud = noeud.parentElement) {
        const btn = [...noeud.querySelectorAll("button")].find((b) => /Ausgeben/i.test(b.innerText || ""));
        if (btn) { btn.click(); return "clique"; }
      }
      return "bouton_absent_en_remontant";
    });
    o.mesure("s41_clic_ausgeben_resultat", clicAusgeben);
    o.ok(clicAusgeben === "clique", `s41 : le bouton « Ausgeben / Zurücknehmen » de la ligne P-ART-ROTLICHT se clique (lu: ${clicAusgeben})`);
    await o.attendre(1200);

    // Le formulaire d'Ausgabe qui s'ouvre : on liste TOUT ce qu'il porte
    // (labels, inputs, selects, boutons) pour remplir juste ensuite.
    const formulaire = await page.evaluate(() => {
      const zone = document.querySelector(".modal, .sheet, .k2-detail, [class*=modal], [class*=sheet]") || document.body;
      return {
        labels: [...zone.querySelectorAll("label")].map((l) => (l.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean),
        selects: [...zone.querySelectorAll("select")].map((s) => ({ name: s.name || s.id, options: [...s.options].map((o2) => o2.textContent.trim()) })),
        boutons: [...zone.querySelectorAll("button")].map((b) => (b.innerText || "").trim()).filter(Boolean),
        corps: (zone.innerText || "").replace(/\s+/g, " ").slice(0, 500),
      };
    });
    o.mesure("s41_ausgabe_formulaire", formulaire);
  },
};
