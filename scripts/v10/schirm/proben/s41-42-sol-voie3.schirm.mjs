// ============================================================
//  05.09.2026 — SEMIS de la troupe AUTEUR 3 (S41-S60), sous-ensemble
//  necessaire au lot voie3 (S41, S42) : Baustelle P-S41-BAHNHOF-NORD,
//  quatre Mitarbeiter P-MA-*, l'Artikel P-ART-ROTLICHT avec ses unites
//  QR. Ecrit par les PORTES DE L'ECRAN (Stammdaten, Wochenplan,
//  Material > Artikel) — jamais par un script muet (doctrine SCHIRM).
//  Sonde d'EXPLORATION+SEMIS : elle lit d'abord la DOM reelle des
//  formulaires avant de les remplir, pour ne pas deviner un champ.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";
import { profilWechseln } from "./_s41-42-voie3-gemeinsam.mjs";

const corpsLire = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
const boutonsLire = (page) => page.evaluate(() => [...document.querySelectorAll("button")]
  .map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean));

export const probe = {
  nom: "s41-42-sol-voie3",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md AUTEUR 3, LA TROUPE DE SEMIS (l.1594) — sous-ensemble S41/S42",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `la session arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role Administrator est actif au depart");

    // ============================================================
    // (1) EXPLORATION — PLANUNG > Material-QR, tous les onglets, pour
    // trouver le vrai chemin du formulaire d'Artikel (le code montre un
    // formulaire "+ Artikel" avec champ qrAnzahl, mais l'onglet exact et
    // le role qui le voit se verifient a l'ecran, pas dans le source).
    // ============================================================
    const roleMat = await profilWechseln(page, o, "Material");
    o.ok(roleMat.ok, `role Material actif${roleMat.ok ? "" : ` — ${roleMat.grund}`}`);
    let ongletArtikelTrouve = null;
    if (roleMat.ok) {
      const navQr = await naviZu(page, o, "PLANUNG", "Material-QR");
      o.ok(navQr.ok, `ecran Material-QR atteint${navQr.ok ? "" : ` — ${navQr.grund}`}`);
      if (navQr.ok) {
        await o.attendre(1200);
        const onglets = await page.evaluate(() => [...document.querySelectorAll("button,[role=tab]")]
          .map((b) => (b.innerText || "").trim()).filter((t) => t && t.length < 40));
        o.mesure("sol_matqr_onglets", onglets);
        const label = onglets.find((t) => /artikel/i.test(t));
        if (label) {
          await page.evaluate((l) => { const b = [...document.querySelectorAll("button")].find((x) => (x.innerText || "").trim() === l); if (b) b.click(); }, label);
          await o.attendre(1200);
          ongletArtikelTrouve = label;
        }
        const corpsArtikel = await corpsLire(page);
        o.mesure("sol_matqr_artikel_corps", corpsArtikel.slice(0, 600));
        const tousBoutons = await boutonsLire(page);
        o.mesure("sol_matqr_artikel_tous_boutons", tousBoutons);
        const boutonPlus = tousBoutons.find((b) => /\+ ?Artikel/i.test(b));
        o.mesure("sol_bouton_plus_artikel", boutonPlus || null);
        if (boutonPlus) {
          await klickText(page, boutonPlus);
          await o.attendre(900);
          const labels = await page.evaluate(() => [...document.querySelectorAll("label.lbl, label")]
            .map((l) => (l.innerText || "").replace(/\s+/g, " ").trim()));
          o.mesure("sol_artikel_form_labels", labels);
        }
      }
    }

    o.mesure("sol_bilan_exploration", {
      onglet_artikel: ongletArtikelTrouve,
      note: "passage d'exploration — le semis reel des entites suit dans le meme fichier si les champs sont confirmes",
    });
  },
};
