import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { profilWechseln } from "./_s41-42-voie3-gemeinsam.mjs";
const corps = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
export const probe = {
  nom: "s43-diag-sheet-boutons",
  braucht: "sitzung",
  origine: "diagnostic — quels boutons offre la carte P-ART-ROTLICHT avant tout clic sur Materialausgabe",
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
    await o.attendre(1200);
    o.mesure("sheet_boutons", await page.evaluate(() => [...document.querySelectorAll("button")].map((b) => (b.innerText || "").trim()).filter(Boolean)));
    o.mesure("sheet_corps", (await corps(page)).slice(0, 1500));
    // Clique Materialausgabe starten puis dump du DOM du formulaire (labels, required, values)
    const clicStarter = await page.evaluate(() => {
      const b = [...document.querySelectorAll("button")].find((x) => /Materialausgabe starten/i.test(x.innerText || ""));
      if (!b) return false; b.click(); return true;
    });
    o.ok(clicStarter, "Materialausgabe starten clique");
    await o.attendre(1000);
    o.mesure("formulaire_champs_detail", await page.evaluate(() => [...document.querySelectorAll("label")].map((l) => {
      const inp = l.querySelector("input,select,textarea");
      return { label: (l.innerText || "").trim().slice(0, 60), tag: inp ? inp.tagName : null, required: inp ? inp.required : null, value: inp ? inp.value : null, type: inp ? inp.type : null };
    })));
    o.mesure("formulaire_bouton_submit_etat", await page.evaluate(() => {
      const b = [...document.querySelectorAll("button")].find((x) => /Ausgabe verbindlich buchen/i.test(x.innerText || ""));
      return b ? { disabled: b.disabled, title: b.title, texte: b.innerText.trim() } : "absent";
    }));
  },
};
