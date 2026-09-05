// ============================================================
//  05.09.2026 — S41 : verification INDEPENDANTE (rechargement complet de
//  la page) du Bestand de P-ART-ROTLICHT et de la trace laissee par
//  l'Ausgabe verbindlich bookee dans s41-ausgabe3 (4 unites vers
//  P-MA-KOWALSKI sur P-S41-BAHNHOF-NORD).
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { profilWechseln } from "./_s41-42-voie3-gemeinsam.mjs";

const corps = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

export const probe = {
  nom: "s41-verifier-bestand",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S41 — verification independante post-Ausgabe",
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
    o.ok(navQr.ok, `ecran Material-QR atteint${navQr.ok ? "" : ` — ${navQr.grund}`}`);
    if (!navQr.ok) return;
    await o.attendre(1200);
    await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => (x.innerText || "").trim() === "📦 Artikel"); if (b) b.click(); });
    await o.attendre(1500);
    const corpsArtikel = await corps(page);
    const iRot = corpsArtikel.indexOf("P-ART-ROTLICHT");
    const ligneRotlicht = iRot >= 0 ? corpsArtikel.slice(iRot, iRot + 200) : null;
    o.mesure("s41_verif_ligne_rotlicht_artikel", ligneRotlicht);

    // Vue Bestand & Radar (autre lecture du meme fait, sous PLANUNG > Material).
    const navMat = await naviZu(page, o, "PLANUNG", "Material");
    o.ok(navMat.ok, `ecran PLANUNG > Material atteint${navMat.ok ? "" : ` — ${navMat.grund}`}`);
    if (navMat.ok) {
      await o.attendre(1000);
      await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /Bestand & Radar/i.test(x.innerText || "")); if (b) b.click(); });
      await o.attendre(1500);
      const corpsBestand = await corps(page);
      const j = corpsBestand.indexOf("P-ART-ROTLICHT");
      o.mesure("s41_verif_ligne_rotlicht_bestand_radar", j >= 0 ? corpsBestand.slice(j, j + 200) : null);
    }

    // Verlauf (Journal onglet de Material-QR — trace des mouvements).
    const navQr2 = await naviZu(page, o, "PLANUNG", "Material-QR");
    if (navQr2.ok) {
      await o.attendre(1000);
      await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /Journal/i.test(x.innerText || "")); if (b) b.click(); });
      await o.attendre(1500);
      const corpsJournal = await corps(page);
      const k = corpsJournal.indexOf("P-ART-ROTLICHT");
      o.mesure("s41_verif_journal_rotlicht", k >= 0 ? corpsJournal.slice(Math.max(0, k - 150), k + 250) : null);
      o.mesure("s41_verif_journal_kowalski_present", corpsJournal.includes("KOWALSKI"));
    }

    // PROTOKOLL > Verlauf (le journal general de la maison).
    const roleAdmin = await profilWechseln(page, o, "Administrator");
    if (roleAdmin.ok) {
      const navVerlauf = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
      if (navVerlauf.ok) {
        await o.attendre(1500);
        const corpsVerlauf = await corps(page);
        o.mesure("s41_verif_verlauf_rotlicht_present", corpsVerlauf.includes("ROTLICHT"));
        o.mesure("s41_verif_verlauf_kowalski_present", corpsVerlauf.includes("KOWALSKI"));
        const l = corpsVerlauf.indexOf("ROTLICHT");
        o.mesure("s41_verif_verlauf_extrait", l >= 0 ? corpsVerlauf.slice(Math.max(0, l - 150), l + 250) : null);
      }
    }
  },
};
