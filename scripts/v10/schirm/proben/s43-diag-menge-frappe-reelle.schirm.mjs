import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { profilWechseln } from "./_s41-42-voie3-gemeinsam.mjs";
export const probe = {
  nom: "s43-diag-menge-frappe-reelle",
  braucht: "sitzung",
  origine: "diagnostic — la Menge se pose-t-elle par une VRAIE frappe clavier (page.type) la ou le setter JS echoue ?",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "Administrator actif");
    const roleMat = await profilWechseln(page, o, "Material");
    o.ok(roleMat.ok, `role Material${roleMat.ok ? "" : ` — ${roleMat.grund}`}`);
    if (!roleMat.ok) return;
    const navQr = await naviZu(page, o, "PLANUNG", "Material-QR");
    o.ok(navQr.ok, `Material-QR${navQr.ok ? "" : ` — ${navQr.grund}`}`);
    await o.attendre(1200);
    await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => (x.innerText || "").trim() === "📦 Artikel"); if (b) b.click(); });
    await o.attendre(1200);
    const ouvert = await page.evaluate(() => {
      const feuille = [...document.querySelectorAll("*")].find((e) => e.children.length === 0 && (e.textContent || "").includes("P-ART-ROTLICHT"));
      let noeud = feuille;
      for (let i = 0; i < 8 && noeud; i++, noeud = noeud.parentElement) {
        const btn = [...noeud.querySelectorAll("button")].find((b) => /Ausgeben/i.test(b.innerText || ""));
        if (btn) { btn.click(); return true; }
      }
      return false;
    });
    o.ok(ouvert, "carte ouverte");
    await o.attendre(1000);
    await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /Materialausgabe starten/i.test(x.innerText || "")); if (b) b.click(); });
    await o.attendre(1000);

    // Focus reel + frappe clavier reelle sur le champ Menge (au lieu du setter JS).
    const trouve = await page.evaluate(() => {
      const lbl = [...document.querySelectorAll("label")].find((l) => /MENGE/i.test(l.innerText || ""));
      const input = lbl && lbl.querySelector("input");
      if (!input) return null;
      input.scrollIntoView({ block: "center" });
      const r = input.getBoundingClientRect();
      return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
    });
    o.mesure("menge_position", trouve);
    if (trouve) {
      await page.mouse.click(trouve.x, trouve.y);
      await o.attendre(300);
      await page.keyboard.type("2", { delay: 80 });
      await o.attendre(500);
    }
    const valeurApresFrappe = await page.evaluate(() => {
      const lbl = [...document.querySelectorAll("label")].find((l) => /MENGE/i.test(l.innerText || ""));
      const input = lbl && lbl.querySelector("input");
      return input ? input.value : null;
    });
    o.mesure("menge_valeur_apres_frappe_reelle", valeurApresFrappe);

    const etatBouton = await page.evaluate(() => {
      const b = [...document.querySelectorAll("button")].find((x) => /Ausgabe verbindlich buchen/i.test(x.innerText || ""));
      return b ? { disabled: b.disabled, title: b.title } : "absent";
    });
    o.mesure("bouton_apres_frappe_reelle_menge_seule", etatBouton);

    // Complete le reste des champs obligatoires par frappe/selection reelle pour voir si le bouton s'active.
    const rBaustelle = await page.evaluate(() => {
      const lbl = [...document.querySelectorAll("label")].find((l) => /BAUSTELLE/i.test(l.innerText || ""));
      const sel = lbl && lbl.querySelector("select");
      if (!sel) return "absent";
      const opt = [...sel.options].find((o2) => /P-S41-BAHNHOF-NORD/.test(o2.textContent));
      if (!opt) return "option_absente";
      sel.value = opt.value; sel.dispatchEvent(new Event("change", { bubbles: true }));
      return "ok:" + opt.textContent.trim();
    });
    o.mesure("diag_baustelle", rBaustelle);
    const rEmpf = await page.evaluate(() => {
      const lbl = [...document.querySelectorAll("label")].find((l) => /NIMMT ES MIT/i.test(l.innerText || ""));
      const sel = lbl && lbl.querySelector("select");
      if (!sel) return "absent";
      const opt = [...sel.options].find((o2) => /P-MA-KOWALSKI/.test(o2.textContent));
      if (!opt) return "option_absente : " + [...sel.options].map((o2) => o2.textContent).join(" | ").slice(0, 300);
      sel.value = opt.value; sel.dispatchEvent(new Event("change", { bubbles: true }));
      return "ok:" + opt.textContent.trim();
    });
    o.mesure("diag_empfaenger", rEmpf);
    await o.attendre(600);
    const etatBoutonFinal = await page.evaluate(() => {
      const b = [...document.querySelectorAll("button")].find((x) => /Ausgabe verbindlich buchen/i.test(x.innerText || ""));
      return b ? { disabled: b.disabled, title: b.title } : "absent";
    });
    o.mesure("bouton_apres_tous_champs", etatBoutonFinal);
    o.ok(etatBoutonFinal !== "absent" && etatBoutonFinal.disabled === false, `le bouton d'Ausgabe s'active une fois tous les champs obligatoires poses (lu: ${JSON.stringify(etatBoutonFinal)})`);
  },
};
