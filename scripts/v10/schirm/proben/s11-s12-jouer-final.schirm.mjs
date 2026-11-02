import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
async function mainTexte(page) { return ((await page.evaluate(() => ((document.querySelector("main")||document.body).innerText||""))) || "").slice(0,2500); }

export const probe = {
  nom: "s11-s12-jouer-final",
  braucht: "sitzung",
  origine: "S11 (seed vehicule H-JS 412) et S12 (creation reelle du cas Klaerung Ali Demir)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, "connecte");
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "administrator actif");

    // ---- S11 : seme le vehicule H-JS 412 (troupe P-KETTE, TÜV 30.11.2026).
    const navF = await naviZu(page, o, "FUHRPARK", "Fahrzeugliste");
    o.ok(navF.ok, "Fahrzeugliste atteinte");
    if (navF.ok) {
      await o.attendre(1800);
      const dejaLa = (await mainTexte(page)).includes("H-JS 412");
      o.mesure("s11_hjs412_deja_present", dejaLa);
      if (!dejaLa) {
        const clicAjout = await page.evaluate(() => {
          const b = [...document.querySelectorAll("main button")].find((x) => /Fahrzeug hinzufügen/i.test(x.innerText || ""));
          if (!b) return false; b.click(); return true;
        });
        o.mesure("s11_clic_ajout_vehicule", clicAjout);
        await o.attendre(1200);
        if (clicAjout) {
          const rempli = await page.evaluate((kennz) => {
            const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
            const inputs = [...document.querySelectorAll("input[type=text], input:not([type])")];
            const kennzInp = inputs.find((i) => /kennz|kfz|plate/i.test(i.placeholder || i.name || "") ) || inputs[0];
            if (kennzInp) { setter.call(kennzInp, kennz); kennzInp.dispatchEvent(new Event("input", { bubbles: true })); kennzInp.dispatchEvent(new Event("change", {bubbles:true})); kennzInp.blur(); }
            return { trouve: !!kennzInp, inputsVus: inputs.length };
          }, "H-JS 412");
          o.mesure("s11_vehicule_rempli", rempli);
          await o.attendre(1500);
        }
      }
      const apres = await mainTexte(page);
      o.mesure("s11_fahrzeugliste_apres", apres);
    }

    // ---- S12 : cree reellement le cas de Klaerung pour Ali Demir.
    const navL = await naviZu(page, o, "VERWALTUNG", "Lohn (automatisch)");
    o.ok(navL.ok, "Lohn atteint");
    if (navL.ok) {
      await o.attendre(1800);
      await page.evaluate(() => {
        const t = [...document.querySelectorAll("main button")].find((b) => /^Klärung$/i.test((b.innerText || "").trim()));
        if (t) t.click();
      });
      await o.attendre(1500);
      const clicFallAnlegen = await page.evaluate(() => {
        const b = [...document.querySelectorAll("main button")].find((x) => /Fall anlegen/i.test(x.innerText || ""));
        if (!b) return false; b.click(); return true;
      });
      o.mesure("s12_clic_fall_anlegen", clicFallAnlegen);
      await o.attendre(1200);

      const rempliCas = await page.evaluate(() => {
        const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
        const taSetter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, "value").set;
        const inpSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
        const sel = [...document.querySelectorAll("main select")].find((s) =>
          [...s.options].some((o) => /Ali Demir/.test(o.textContent || "")));
        let selOk = false;
        if (sel) {
          const opt = [...sel.options].find((o) => o.textContent.trim() === "Ali Demir");
          if (opt) { setter.call(sel, opt.value); sel.dispatchEvent(new Event("change", { bubbles: true })); selOk = true; }
        }
        const ta = [...document.querySelectorAll("main textarea")][0];
        let taOk = false;
        if (ta) {
          taSetter.call(ta, "P-KETTE-S12 — Ausfallschicht bezahlt 22.09.2026, 9,00 h, Ali Demir : Grund non ecrit — Kunde ou Haus ?");
          ta.dispatchEvent(new Event("input", { bubbles: true }));
          taOk = true;
        }
        return { selOk, taOk, nSelects: document.querySelectorAll("main select").length, nTextareas: document.querySelectorAll("main textarea").length };
      });
      o.mesure("s12_cas_rempli", rempliCas);
      await o.attendre(800);

      const texteFormulaire = await mainTexte(page);
      o.mesure("s12_texte_formulaire_avant_envoi", texteFormulaire);

      const envoi = await page.evaluate(() => {
        const b = [...document.querySelectorAll("main button")].find((x) =>
          /anlegen|erstellen|speichern|senden/i.test((x.innerText || "").trim()) && !/Fall anlegen$/.test(x.innerText||""));
        if (!b) return { trouve: false };
        b.click(); return { trouve: true, texte: b.innerText };
      });
      o.mesure("s12_envoi_cas", envoi);
      await o.attendre(1800);

      const apresCreation = await mainTexte(page);
      o.mesure("s12_texte_apres_creation", apresCreation);
    }
    o.ok(true, "S11/S12 joues (voir mesures)");
  },
};
