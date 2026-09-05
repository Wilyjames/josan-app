// ============================================================
//  05.09.2026 — S41 : semis du Kasten P-S41-BAHNHOF-NORD (Wochenplan
//  KW37) puis JEU REEL de l'Ausgabe de materiel (4x P-ART-ROTLICHT vers
//  P-MA-KOWALSKI) et lecture du Bestand/Verlauf.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";
import { profilWechseln } from "./_s41-42-voie3-gemeinsam.mjs";

const corps = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
const boutons = (page) => page.evaluate(() => [...document.querySelectorAll("button")]
  .map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean));

export const probe = {
  nom: "s41-baustelle-material",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S41 — Kasten + Ausgabe reelle",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `la session arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role Administrator est actif au depart");

    // ============================================================
    // (1) EXPLORATION — Wochenplan : quelles semaines existent ?
    // ============================================================
    const roleEL = await profilWechseln(page, o, "Einsatzleitung");
    o.ok(roleEL.ok, `role Einsatzleitung actif${roleEL.ok ? "" : ` — ${roleEL.grund}`}`);
    if (!roleEL.ok) return;
    const navWp = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.ok(navWp.ok, `ecran PLANUNG > Wochenplan atteint${navWp.ok ? "" : ` — ${navWp.grund}`}`);
    if (!navWp.ok) return;
    await o.attendre(1500);
    const corpsWp = await corps(page);
    o.mesure("s41_wochenplan_corps_initial", corpsWp.slice(0, 500));
    const bautexteDejaLa = /BAHNHOF-NORD/.test(corpsWp);
    o.mesure("s41_baustelle_deja_semee_wochenplan", bautexteDejaLa);

    if (!bautexteDejaLa) {
      const clicBaustelle = await page.evaluate(() => {
        const b = [...document.querySelectorAll("button.btn-dark")].find((x) => /Baustelle/.test(x.innerText || ""));
        if (!b) return false; b.click(); return true;
      });
      o.ok(clicBaustelle, "s41 : le bouton « + Baustelle » se clique");
      await o.attendre(1200);
      // Nom du chantier
      const nomPose = await page.evaluate((val) => {
        const el = document.querySelector("input.k2-name");
        if (!el) return false;
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
        setter.call(el, val);
        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.dispatchEvent(new Event("blur", { bubbles: true }));
        return true;
      }, "P-S41-BAHNHOF-NORD");
      o.ok(nomPose, "s41 : le nom « P-S41-BAHNHOF-NORD » est saisi dans le Kasten neuf");
      await o.attendre(800);

      // Activer Mo-Fr (daychip)
      const joursActives = await page.evaluate(() => {
        const chips = [...document.querySelectorAll("button.daychip")];
        const cibles = chips.slice(0, 5); // Mo,Di,Mi,Do,Fr dans cet ordre (DAYS_S)
        cibles.forEach((c) => c.click());
        return cibles.map((c) => c.innerText);
      });
      o.mesure("s41_jours_actives", joursActives);
      await o.attendre(1200);

      // Heures 06:00-14:30 sur chaque jour actif
      const heuresPosees = await page.evaluate((val) => {
        const inputs = [...document.querySelectorAll("input.k2-in.t")];
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
        let n = 0;
        for (const el of inputs) {
          setter.call(el, val);
          el.dispatchEvent(new Event("input", { bubbles: true }));
          el.dispatchEvent(new Event("blur", { bubbles: true }));
          n++;
        }
        return n;
      }, "06:00-14:30");
      o.mesure("s41_heures_posees_nb", heuresPosees);
      await o.attendre(1200);
    }

    await o.attendre(1000);
    const corpsWpApres = await corps(page);
    o.ok(/P-S41-BAHNHOF-NORD/.test(corpsWpApres), "s41 : « P-S41-BAHNHOF-NORD » est lisible dans le Wochenplan");
    o.mesure("s41_wochenplan_corps_apres_semis", corpsWpApres.slice(corpsWpApres.indexOf("P-S41") >= 0 ? corpsWpApres.indexOf("P-S41") - 5 : 0, 400));

    // ============================================================
    // (2) JEU REEL — Material : Ausgabe de 4x P-ART-ROTLICHT vers
    // P-MA-KOWALSKI, Baustelle P-S41-BAHNHOF-NORD. Lecture du Bestand
    // AVANT/APRES.
    // ============================================================
    const roleMat = await profilWechseln(page, o, "Material");
    o.ok(roleMat.ok, `role Material actif${roleMat.ok ? "" : ` — ${roleMat.grund}`}`);
    if (roleMat.ok) {
      const navMat = await naviZu(page, o, "PLANUNG", "Material");
      o.ok(navMat.ok, `ecran PLANUNG > Material atteint${navMat.ok ? "" : ` — ${navMat.grund}`}`);
      if (navMat.ok) {
        await o.attendre(1000);
        await klickText(page, "Bestand & Radar");
        await o.attendre(1200);
        const corpsAvant = await corps(page);
        const extraireBestand = (txt) => {
          const i = txt.indexOf("P-ART-ROTLICHT");
          if (i < 0) return null;
          return txt.slice(i, i + 160);
        };
        o.mesure("s41_bestand_avant_ausgabe", extraireBestand(corpsAvant));

        // Le bouton "Ausgeben / Zurücknehmen" de la ligne P-ART-ROTLICHT (ou
        // depuis QR-Verfolgung > Artikel — les deux ecrans le portent, on
        // cherche d'abord ici).
        const clicAusgeben = await page.evaluate(() => {
          const rows = [...document.querySelectorAll("table.tbl tbody tr")];
          const row = rows.find((r) => (r.innerText || "").includes("P-ART-ROTLICHT"));
          if (!row) return "ligne_absente";
          const btn = [...row.querySelectorAll("button")].find((b) => /Ausgeben/i.test(b.innerText || ""));
          if (btn) { btn.click(); return "clique_ligne_bestand"; }
          return "bouton_absent_sur_cette_ligne";
        });
        o.mesure("s41_clic_ausgeben_bestand_resultat", clicAusgeben);

        if (clicAusgeben !== "clique_ligne_bestand") {
          // Sinon : onglet QR-Verfolgung > Artikel.
          await klickText(page, "QR-Verfolgung");
          await o.attendre(1200);
          const ongletArtikel = await page.evaluate(() => {
            const b = [...document.querySelectorAll("button")].find((x) => /Artikel/.test(x.innerText || "") && x.innerText.includes("📦"));
            if (!b) return false; b.click(); return true;
          });
          o.mesure("s41_onglet_artikel_qrverf_clique", ongletArtikel);
          await o.attendre(1200);
          const clicAusgeben2 = await page.evaluate(() => {
            const rows = [...document.querySelectorAll("table.tbl tbody tr")];
            const row = rows.find((r) => (r.innerText || "").includes("P-ART-ROTLICHT"));
            if (!row) return "ligne_absente";
            const btn = [...row.querySelectorAll("button")].find((b) => /Ausgeben/i.test(b.innerText || ""));
            if (btn) { btn.click(); return "clique"; }
            return "bouton_absent";
          });
          o.mesure("s41_clic_ausgeben_qrverf_resultat", clicAusgeben2);
        }
        await o.attendre(1200);
        const labelsForm = await page.evaluate(() => [...document.querySelectorAll("label,input,select,button")]
          .map((e) => ({ tag: e.tagName, texte: (e.innerText || e.placeholder || e.value || "").toString().slice(0, 60) }))
          .filter((e) => e.texte));
        o.mesure("s41_ausgabe_form_champs", labelsForm.slice(0, 60));
      }
    }

    o.mesure("s41_bilan_acte2", { note: "exploration + tentative de sortie de materiel — voir champs lus pour la suite du jeu" });
  },
};
