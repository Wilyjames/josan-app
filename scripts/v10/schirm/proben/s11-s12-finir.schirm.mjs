import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
async function mainTexte(page) { return ((await page.evaluate(() => ((document.querySelector("main")||document.body).innerText||""))) || "").slice(0,2000); }

export const probe = {
  nom: "s11-s12-finir",
  braucht: "sitzung",
  origine: "S11/S12 — trouver et actionner les vrais boutons de sauvegarde",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, "connecte");
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "administrator actif");

    // ---- S12 d'abord (plus important) : Klaerung > Fall anlegen.
    const navL = await naviZu(page, o, "VERWALTUNG", "Lohn (automatisch)");
    if (navL.ok) {
      await o.attendre(1800);
      await page.evaluate(() => {
        const t = [...document.querySelectorAll("main button")].find((b) => /^Klärung$/i.test((b.innerText || "").trim()));
        if (t) t.click();
      });
      await o.attendre(1500);
      await page.evaluate(() => {
        const b = [...document.querySelectorAll("main button")].find((x) => /Fall anlegen/i.test(x.innerText || ""));
        if (b) b.click();
      });
      await o.attendre(1200);
      // liste TOUS les boutons du formulaire ouvert
      const tousBoutons = await page.evaluate(() => [...document.querySelectorAll("main button")].map((b,i)=>({i, t:(b.innerText||"").trim()})));
      o.mesure("s12_tous_boutons_formulaire", tousBoutons);

      await page.evaluate(() => {
        const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
        const taSetter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, "value").set;
        const sel = [...document.querySelectorAll("main select")].find((s) =>
          [...s.options].some((o) => o.textContent.trim() === "Ali Demir"));
        if (sel) {
          const opt = [...sel.options].find((o) => o.textContent.trim() === "Ali Demir");
          setter.call(sel, opt.value); sel.dispatchEvent(new Event("change", { bubbles: true }));
        }
        const ta = document.querySelector("main textarea");
        if (ta) { taSetter.call(ta, "P-KETTE-S12 — Ausfallschicht bezahlt 22.09.2026, 9,00 h, Ali Demir : Grund non ecrit — Kunde ou Haus ?"); ta.dispatchEvent(new Event("input", { bubbles: true })); }
      });
      await o.attendre(600);

      // Le dernier bouton du bloc de formulaire est generalement l'action
      // de soumission (repli : dernier bouton visible dans <main>).
      const clicFinal = await page.evaluate(() => {
        const boutons = [...document.querySelectorAll("main button")];
        const cand = boutons.reverse().find((b) => {
          const t = (b.innerText || "").trim();
          return t && !/Fall anlegen$/.test(t) && !/^(☰|🔎|🌙|🔑|Lohn-Monat|Mitarbeiter-Verlauf|Nachweis|Büro|Abzüge|Klärung|Konditionen)$/.test(t);
        });
        if (!cand) return { trouve: false };
        cand.click(); return { trouve: true, texte: cand.innerText };
      });
      o.mesure("s12_clic_final", clicFinal);
      await o.attendre(1800);
      o.mesure("s12_texte_final", await mainTexte(page));
    }

    // ---- S11 : formulaire vehicule — cible le champ par son LABEL "KENNZEICHEN".
    const navF = await naviZu(page, o, "FUHRPARK", "Fahrzeugliste");
    if (navF.ok) {
      await o.attendre(1800);
      const dejaLa = (await mainTexte(page)).includes("H-JS 412");
      o.mesure("s11_deja_la_2e_essai", dejaLa);
      if (!dejaLa) {
        await page.evaluate(() => {
          const b = [...document.querySelectorAll("main button")].find((x) => /Fahrzeug hinzufügen/i.test(x.innerText || ""));
          if (b) b.click();
        });
        await o.attendre(1200);
        const rempli2 = await page.evaluate(() => {
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
          // Le champ juste apres le texte "KENNZEICHEN" dans le DOM.
          const labelEl = [...document.querySelectorAll("main *")].find((el) =>
            el.children.length === 0 && /KENNZEICHEN/i.test((el.textContent||"").trim()));
          let champ = null;
          if (labelEl) {
            let n = labelEl;
            for (let i=0;i<6 && n;i++) { n = n.nextElementSibling || n.parentElement.nextElementSibling; if (n && n.querySelector && n.querySelector("input")) { champ = n.querySelector("input"); break; } if (n && n.tagName === "INPUT") { champ = n; break; } }
          }
          if (!champ) champ = document.querySelector("main input[type=text]");
          if (!champ) return { trouve: false };
          setter.call(champ, "H-JS 412");
          champ.dispatchEvent(new Event("input", { bubbles: true }));
          champ.dispatchEvent(new Event("change", { bubbles: true }));
          return { trouve: true };
        });
        o.mesure("s11_rempli_2e_essai", rempli2);
        await o.attendre(600);
        const save = await page.evaluate(() => {
          const b = [...document.querySelectorAll("main button")].find((x) => /^Speichern$/i.test((x.innerText||"").trim()));
          if (!b) return { trouve: false };
          b.click(); return { trouve: true };
        });
        o.mesure("s11_save_2e_essai", save);
        await o.attendre(1500);
      }
      o.mesure("s11_texte_final", await mainTexte(page));
    }
    o.ok(true, "termine");
  },
};
