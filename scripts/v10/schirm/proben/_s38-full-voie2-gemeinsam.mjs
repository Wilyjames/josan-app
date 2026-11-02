// voie2 — S38, passage complet : seme l'Einsatz de Yusuf Demir sur
// B-A2-04 (Do, KW courante), puis joue la chaine refus->droit->
// confirmation par procuration->Durchfuehrung->Lohn->retrait du droit.
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

const corpsLire = (page) => page.evaluate(() => (document.querySelector("main") || document.body).innerText.replace(/\s+/g, " "));
const boutonsLire = (page) => page.evaluate(() => [...document.querySelectorAll("button")]
  .map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean));

async function profilWechseln(page, o, roleLabel) {
  const bascule = await klickText(page, "Profil wechseln");
  if (!bascule) return { ok: false, grund: "bouton « Profil wechseln » introuvable" };
  await o.attendre(1200);
  const clic = await klickText(page, roleLabel);
  if (!clic) return { ok: false, grund: `tuile « ${roleLabel} » absente` };
  await o.attendre(1500);
  return { ok: true };
}

const probe = {
  nom: "s38-full-voie2",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S38 — passage complet, seme + joue",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `S38 : session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "S38 : Administrator actif au depart");

    // ---- (0) SEME : ouvre B-A2-04, ajoute Yusuf Demir au jour Do si absent.
    const navW = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.ok(navW.ok, `S38 : Wochenplan atteint${navW.ok ? "" : ` — ${navW.grund}`}`);
    if (!navW.ok) return;
    await o.attendre(2000);
    const dejaOuvert = await page.evaluate(() => !!document.getElementById("k2-detail"));
    if (!dejaOuvert) { await klickText(page, "B-A2-04"); await o.attendre(1500); }

    const dejaYusuf = await page.evaluate(() => {
      const detail = document.getElementById("k2-detail");
      return detail ? /Yusuf Demir/i.test(detail.innerText || "") : false;
    });
    o.mesure("s38f_yusuf_deja_pose", dejaYusuf);

    if (!dejaYusuf) {
      const clicAdd = await page.evaluate(() => {
        const detail = document.getElementById("k2-detail");
        const day = detail && detail.querySelector(".k2-day");
        const btn = day && [...day.querySelectorAll("button.btn-addp")].find((b) => /Mitarbeiter/.test(b.innerText || ""));
        if (!btn) return { ok: false };
        btn.click();
        return { ok: true };
      });
      o.mesure("s38f_clic_add_mitarbeiter", clicAdd);
      await o.attendre(1000);
      const rempli = await page.evaluate(() => {
        const detail = document.getElementById("k2-detail");
        const day = detail && detail.querySelector(".k2-day");
        const row = day && day.querySelector(".k2-team tbody tr:last-child");
        if (!row) return { ok: false, motif: "aucune ligne ajoutee" };
        const sel = row.querySelector("select.k2-in.cell");
        const nameInp = row.querySelector('input[list="k2-manames"]');
        const setterInp = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
        const setterSel = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
        let funktionMise = null;
        if (sel) {
          const opt = [...sel.options].find((o2) => /300 SAS/i.test(o2.value) || /300 SAS/i.test(o2.textContent));
          if (opt) { setterSel.call(sel, opt.value); sel.dispatchEvent(new Event("change", { bubbles: true })); funktionMise = opt.value; }
        }
        if (nameInp) {
          setterInp.call(nameInp, "Yusuf Demir");
          nameInp.dispatchEvent(new Event("input", { bubbles: true }));
          nameInp.dispatchEvent(new Event("change", { bubbles: true }));
          nameInp.blur();
        }
        return { ok: !!nameInp, funktionMise };
      });
      o.mesure("s38f_rempli_yusuf", rempli);
      await o.attendre(1500);
      // Ferme le detail pour persister (comme S01).
      await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /Zuklappen/.test(x.innerText || "")); if (b) b.click(); });
      await o.attendre(1500);
    }

    // Verification post-semis (reload).
    await page.reload({ waitUntil: "networkidle2" });
    await o.attendre(2500);
    await assurerAdministrator(page, o);
    const navW2 = await naviZu(page, o, "PLANUNG", "Wochenplan");
    let yusufConfirmePresent = false;
    if (navW2.ok) {
      await o.attendre(2000);
      const corps = await corpsLire(page);
      yusufConfirmePresent = /Yusuf Demir/i.test(corps);
      o.mesure("s38f_yusuf_visible_apres_reload_wochenplan", yusufConfirmePresent);
    }
    o.ok(yusufConfirmePresent, "S38 : Yusuf Demir est pose sur B-A2-04 (Do) apres semis + reload — le SOL existe");

    // ---- (1) Teamleiter, AVANT le droit : tente la Rückmeldung pour Yusuf.
    const rTL0 = await profilWechseln(page, o, "Teamleiter");
    o.ok(rTL0.ok, `S38 : role Teamleiter actif${rTL0.ok ? "" : ` — ${rTL0.grund}`}`);
    if (rTL0.ok) {
      const navB = await naviZu(page, o, "KOMMUNIKATION", "Bestätigungen");
      o.ok(navB.ok, `S38 : Bestätigungen atteint sous Teamleiter${navB.ok ? "" : ` — ${navB.grund}`}`);
      if (navB.ok) {
        await o.attendre(2200);
        const corps = await corpsLire(page);
        const yusufLigne = /Yusuf Demir/i.test(corps);
        o.mesure("s38f_yusuf_dans_board_avant_droit", yusufLigne);
        const boutons = await boutonsLire(page);
        const bouton = boutons.find((b) => /Rückmeldung erfassen/i.test(b));
        o.mesure("s38f_bouton_erfassen_avant_droit", bouton || null);
        o.ok(!bouton, "S38 : AVANT le droit, aucun bouton « Rückmeldung erfassen » (ni pour Yusuf ni pour personne) sous Teamleiter");
        o.mesure("s38f_board_corps_avant", corps.slice(0, 1500));
      }
    }

    // ---- (2) Geschäftsführung : accorde le domaine au Teamleiter.
    const rChefin = await profilWechseln(page, o, "Geschäftsführung");
    o.ok(rChefin.ok, `S38 : role Geschäftsführung actif${rChefin.ok ? "" : ` — ${rChefin.grund}`}`);
    if (rChefin.ok) {
      const navSt = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
      if (navSt.ok) {
        await o.attendre(1500);
        await klickText(page, "Schreibrechte");
        await o.attendre(1200);
        const coche = await page.evaluate(() => {
          const rows = [...document.querySelectorAll("tr")];
          const row = rows.find((r) => /Bestätigung/i.test(r.innerText || "") && r.querySelector("input[type=checkbox]"));
          if (!row) return { ok: false };
          const cases = [...row.querySelectorAll("input[type=checkbox]")];
          const cible = cases.find((c) => /teamleiter/i.test((c.closest("td, label") || {}).innerText || c.title || ""));
          if (!cible) return { ok: false };
          if (!cible.checked) cible.click();
          return { ok: true, deja: cible.checked };
        });
        o.mesure("s38f_octroi_teamleiter", coche);
      }
    }

    // ---- (3) Teamleiter, F5, APRES le droit : Rückmeldung erfassen -> Validieren.
    const rTL1 = await profilWechseln(page, o, "Teamleiter");
    if (rTL1.ok) {
      await page.reload({ waitUntil: "networkidle2" });
      await o.attendre(2500);
      await naviZu(page, o, "KOMMUNIKATION", "Bestätigungen");
      const navB2 = await naviZu(page, o, "KOMMUNIKATION", "Bestätigungen");
      o.ok(navB2.ok, `S38 : Bestätigungen atteint apres F5+octroi${navB2.ok ? "" : ` — ${navB2.grund}`}`);
      if (navB2.ok) {
        await o.attendre(2200);
        const boutons = await boutonsLire(page);
        const bouton = boutons.find((b) => /Rückmeldung erfassen/i.test(b));
        o.mesure("s38f_bouton_erfassen_apres_droit", bouton || null);
        o.ok(!!bouton, "S38 : APRES le droit + F5, le bouton « Rückmeldung erfassen » apparait (au moins pour une ligne) — le droit ouvert prend effet sans reconnexion complete");

        // Clique le bouton sur la ligne de Yusuf precisement.
        const clicErfassen = await page.evaluate(() => {
          const rows = [...document.querySelectorAll(".ub-row")];
          const row = rows.find((r) => /Yusuf Demir/i.test(r.innerText || ""));
          if (!row) return { ok: false, motif: "ligne Yusuf introuvable dans .ub-row", nbLignes: rows.length };
          const btn = [...row.querySelectorAll("button")].find((b) => /Rückmeldung erfassen/i.test(b.innerText || ""));
          if (!btn) return { ok: false, motif: "bouton absent sur la ligne Yusuf" };
          btn.click();
          return { ok: true };
        });
        o.mesure("s38f_clic_erfassen_ligne_yusuf", clicErfassen);
        await o.attendre(1200);

        if (clicErfassen.ok) {
          // Remplit le panneau : reponse = bestaetigt, motif texte.
          const rempliPanel = await page.evaluate(() => {
            const rows = [...document.querySelectorAll(".ub-row")];
            const row = rows.find((r) => /Yusuf Demir/i.test(r.innerText || ""));
            const panel = row && row.querySelector(".ub-erf");
            if (!panel) return { ok: false, motif: "panneau .ub-erf introuvable" };
            const textarea = panel.querySelector("textarea");
            const setterTa = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, "value").set;
            if (textarea) {
              setterTa.call(textarea, "telefonisch bestätigt (Handy defekt) — S38");
              textarea.dispatchEvent(new Event("input", { bubbles: true }));
            }
            const boutons = [...panel.querySelectorAll("button")].map((b) => (b.innerText || "").trim());
            return { ok: true, boutons };
          });
          o.mesure("s38f_panel_erfassen_rempli", rempliPanel);
          await o.attendre(800);

          const clicBestaetigt = await page.evaluate(() => {
            const rows = [...document.querySelectorAll(".ub-row")];
            const row = rows.find((r) => /Yusuf Demir/i.test(r.innerText || ""));
            const panel = row && row.querySelector(".ub-erf");
            if (!panel) return { ok: false };
            const btn = [...panel.querySelectorAll("button")].find((b) => /bestätigt/i.test(b.innerText || "") && !/ganze/i.test(b.innerText || ""));
            if (!btn) return { ok: false, boutons: [...panel.querySelectorAll("button")].map((b) => b.innerText.trim()) };
            btn.click();
            return { ok: true };
          });
          o.mesure("s38f_clic_bestaetigt_dans_panel", clicBestaetigt);
          await o.attendre(1500);

          // Valide la Rückmeldung (2e etape, meme droit).
          const clicValidieren = await page.evaluate(() => {
            const items = [...document.querySelectorAll("[class*=ub-]")];
            const btn = [...document.querySelectorAll("button.bst-ok")].find((b) => /Validieren/i.test(b.innerText || ""));
            if (!btn) return { ok: false };
            btn.click();
            return { ok: true };
          });
          o.mesure("s38f_clic_validieren", clicValidieren);
          await o.attendre(1200);
          // La boite de confirmation "frage()" attend un clic OK.
          const confirmeBoite = await page.evaluate(() => {
            const btns = [...document.querySelectorAll("button")];
            const ok2 = btns.find((b) => /Validieren\s*&\s*übernehmen/i.test(b.innerText || ""));
            if (ok2) { ok2.click(); return true; }
            return false;
          });
          o.mesure("s38f_confirme_boite_validieren", confirmeBoite);
          await o.attendre(1800);

          const corpsApres = await corpsLire(page);
          o.mesure("s38f_board_corps_apres_validation", corpsApres.slice(0, 1500));
          o.mesure("s38f_marque_vertretung_visible", /in Vertretung|stellvertretend/i.test(corpsApres));
        }
      }
    }

    // ---- (4) Verlauf.
    const rAdmin = await profilWechseln(page, o, "Administrator");
    const navV = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
    if (navV.ok) {
      await o.attendre(2200);
      const corps = await corpsLire(page);
      o.mesure("s38f_verlauf_corps", corps.slice(0, 2000));
    }

    // ---- (5) Lohn-Monat 09/2026 : ligne Yusuf Demir.
    const rLohn = await profilWechseln(page, o, "Lohnbuchhaltung");
    if (rLohn.ok) {
      const navLM = await naviZu(page, o, "VERWALTUNG", "Lohn-Monat");
      o.ok(navLM.ok, `S38 : Lohn-Monat atteint (Lohnbuchhaltung)${navLM.ok ? "" : ` — ${navLM.grund}`}`);
      if (navLM.ok) {
        await o.attendre(2500);
        const corps = await corpsLire(page);
        const idx = corps.search(/Yusuf Demir|Demir/i);
        o.mesure("s38f_lohnmonat_zone_yusuf", idx >= 0 ? corps.slice(Math.max(0, idx - 100), idx + 400) : "Demir absent du Lohn-Monat affiche");
      }
    }

    // ---- (6) Rendre le sol : Chefin retire teamleiter du domaine bestaetigung.
    const rChefin2 = await profilWechseln(page, o, "Geschäftsführung");
    if (rChefin2.ok) {
      const navSt2 = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
      if (navSt2.ok) {
        await o.attendre(1500);
        await klickText(page, "Schreibrechte");
        await o.attendre(1200);
        const rendu = await page.evaluate(() => {
          const rows = [...document.querySelectorAll("tr")];
          const row = rows.find((r) => /Bestätigung/i.test(r.innerText || "") && r.querySelector("input[type=checkbox]"));
          if (!row) return { ok: false };
          const btn = [...row.querySelectorAll("button")].find((b) => /Standard/i.test(b.innerText || ""));
          if (btn) { btn.click(); return { ok: true, via: "Standard" }; }
          return { ok: false };
        });
        o.mesure("s38f_sol_rendu", rendu);
        await o.attendre(1200);
      }
    }

    // ---- (7) Verifie que la confirmation du 24.09 (S38) reste marquee apres le retrait.
    const rTL2 = await profilWechseln(page, o, "Teamleiter");
    if (rTL2.ok) {
      const navB3 = await naviZu(page, o, "KOMMUNIKATION", "Bestätigungen");
      if (navB3.ok) {
        await o.attendre(2000);
        const corps = await corpsLire(page);
        o.mesure("s38f_marque_apres_retrait_droit", /in Vertretung|stellvertretend|Yusuf Demir/i.test(corps) ? corps.slice(Math.max(0, corps.search(/Yusuf/i) - 50), corps.search(/Yusuf/i) + 300) : "Yusuf absent apres retrait du droit");
      }
    }
  },
};

export const probes = { s38full: probe };
