// ============================================================
//  05.09.2026 — voie1, lot S01-S03 · DIAGNOSTIC (v2) des ecrans reels
//  avant semis : Stammdaten > « + Mitarbeiter » (le vrai bouton, pas la
//  ligne « NM Neuer Mitarbeiter » deja au tableau — v1 s'est trompee),
//  Wochenplan (structure DOM complete, boutons par chantier/carte), et
//  VERWALTUNG > Stundenlöhne (ou vivent Vertragsart/Grundlohn/
//  Steuerklasse). Lecture + un seul ajout REVERSIBLE (une ligne
//  Mitarbeiter nommee « P-KETTE-DIAG-SUPPR », effacee dans le meme
//  passage) pour verifier que l'ecriture persiste au rechargement.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

export const probe = {
  nom: "s01-diag-formulaires",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md lot S01-S03 — diagnostic v2 des ecrans reels avant semis",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `la session arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role Administrator est actif au depart");

    // ---- Wochenplan : dump complet AVANT tout clic.
    const navWp = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.ok(navWp.ok, `ecran « PLANUNG > Wochenplan » atteint${navWp.ok ? "" : ` — ${navWp.grund}`}`);
    if (navWp.ok) {
      await o.attendre(2500);
      const dom = await page.evaluate(() => ({
        corps: (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 1500),
        boutons: [...document.querySelectorAll("button")].map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean),
      }));
      o.mesure("s01_diag2_wochenplan_dom", dom);
    }

    // ---- Stammdaten : localiser le VRAI bouton + Mitarbeiter (Sec "MA").
    const navStamm = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    o.ok(navStamm.ok, `ecran « VERWALTUNG > Stammdaten » atteint${navStamm.ok ? "" : ` — ${navStamm.grund}`}`);
    if (navStamm.ok) {
      await o.attendre(1500);
      const avantCount = await page.evaluate(() => document.querySelectorAll(".tbl.tbl-karten tbody tr").length);
      o.mesure("s01_diag2_mitarbeiter_lignes_avant", avantCount);
      // Le bouton exact porte le texte "+ Mitarbeiter" (App.jsx l.11099) —
      // klickText doit viser CE texte pile, jamais "Neuer Mitarbeiter".
      const clicAdd = await klickText(page, "+ Mitarbeiter");
      o.mesure("s01_diag2_plus_mitarbeiter_clic", clicAdd);
      await o.attendre(1200);
      const apresCount = await page.evaluate(() => document.querySelectorAll(".tbl.tbl-karten tbody tr").length);
      o.mesure("s01_diag2_mitarbeiter_lignes_apres", apresCount);
      if (apresCount > avantCount) {
        // renomme la DERNIERE ligne en marqueur reversible, et lit si un
        // "Speichern" explicite existe pres du tableau MITARBEITER.
        const renomme = await page.evaluate(() => {
          const rows = [...document.querySelectorAll(".tbl.tbl-karten tbody tr")];
          const last = rows[rows.length - 1];
          if (!last) return false;
          const inp = last.querySelector('input.inp.cell');
          if (!inp) return false;
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
          setter.call(inp, "P-KETTE-DIAG-SUPPR");
          inp.dispatchEvent(new Event("input", { bubbles: true }));
          inp.dispatchEvent(new Event("change", { bubbles: true }));
          inp.blur();
          return true;
        });
        o.mesure("s01_diag2_renomme_marqueur", renomme);
        await o.attendre(1500);
        // Un bouton "Speichern" global existe-t-il pres de la section ?
        const saveBtn = await page.evaluate(() => [...document.querySelectorAll("button")]
          .map((b) => (b.innerText || "").trim()).filter((t) => /speichern/i.test(t)));
        o.mesure("s01_diag2_boutons_speichern_visibles", saveBtn);
        // Recharge la page pour verifier la persistance SANS clic Speichern.
        await page.reload({ waitUntil: "networkidle2" });
        await o.attendre(2500);
        const maison2 = await aufDerMaison(page, o);
        if (maison2.ok) {
          await assurerAdministrator(page, o);
          const nav2 = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
          if (nav2.ok) {
            await o.attendre(1500);
            const corpsApresReload = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
            const persiste = corpsApresReload.includes("P-KETTE-DIAG-SUPPR");
            o.mesure("s01_diag2_persiste_apres_reload", persiste);
            // nettoyage : supprime la ligne marqueur (bouton × de sa ligne).
            const supprime = await page.evaluate(() => {
              const rows = [...document.querySelectorAll(".tbl.tbl-karten tbody tr")];
              const row = rows.find((r) => (r.innerText || "").includes("P-KETTE-DIAG-SUPPR"));
              if (!row) return false;
              const btn = row.querySelector(".edp-del");
              if (!btn) return false;
              btn.click();
              return true;
            });
            o.mesure("s01_diag2_marqueur_supprime_clic", supprime);
            await o.attendre(1500);
          }
        }
      }
    }

    // ---- Stundenlöhne : ou vivent Vertragsart/Grundlohn/Steuerklasse.
    const navStd = await naviZu(page, o, "VERWALTUNG", "Stundenlöhne");
    o.ok(navStd.ok, `ecran « VERWALTUNG > Stundenlöhne » atteint${navStd.ok ? "" : ` — ${navStd.grund}`}`);
    if (navStd.ok) {
      await o.attendre(2000);
      const dom2 = await page.evaluate(() => ({
        corps: (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 1200),
        selects: [...document.querySelectorAll("select")].slice(0, 6).map((s) => [...s.options].map((o2) => o2.textContent.trim())),
        headers: [...document.querySelectorAll("th")].map((t) => (t.innerText || "").trim()).filter(Boolean),
      }));
      o.mesure("s01_diag2_stundenloehne_dom", dom2);
    }
  },
};
