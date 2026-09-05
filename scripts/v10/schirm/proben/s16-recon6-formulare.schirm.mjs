import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

const btns = (page) => page.evaluate(() => {
  const nav = document.querySelector(".side-nav");
  if (nav) nav.style.display = "none";
  const r = [...document.querySelectorAll("button")]
    .filter((b) => !b.closest(".side-nav"))
    .map((b) => (b.innerText || "").replace(/\s+/g, " ").trim())
    .filter(Boolean);
  if (nav) nav.style.display = "";
  return [...new Set(r)];
});

export const probe = {
  nom: "s16-recon6-formulare",
  braucht: "sitzung",
  origine: "reconnaissance voie2 — boutons reels de Wochenplan et Stammdaten (Mitarbeiter)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `le profil arrive connecte${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role master/Administrator est actif");

    await naviZu(page, o, "PLANUNG", "Wochenplan");
    await o.attendre(1500);
    o.mesure("r6_wochenplan_boutons", await btns(page));

    // clic sur + Baustelle si present
    const clicBau = await page.evaluate(() => {
      const nav = document.querySelector(".side-nav");
      const b = [...document.querySelectorAll("button")].find((x) => !x.closest(".side-nav") && /Baustelle/i.test(x.innerText || "") && (x.innerText||"").includes("＋"));
      if (b) { b.click(); return true; }
      return false;
    });
    o.mesure("r6_clic_plus_baustelle", clicBau);
    if (clicBau) {
      await o.attendre(1000);
      o.mesure("r6_apres_clic_boutons", await btns(page));
      const inputs = await page.evaluate(() => {
        const nav = document.querySelector(".side-nav");
        return [...document.querySelectorAll("input, textarea, select")]
          .filter((x) => !x.closest(".side-nav"))
          .map((x) => ({ tag: x.tagName, type: x.type, placeholder: x.placeholder, name: x.name, value: x.value }));
      });
      o.mesure("r6_inputs_apres_baustelle", inputs);
    }

    await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    await o.attendre(1500);
    const clicMa = await page.evaluate(() => {
      const b = [...document.querySelectorAll("button")].find((x) => !x.closest(".side-nav") && /\+\s*Mitarbeiter/i.test(x.innerText || ""));
      if (b) { b.click(); return true; }
      return false;
    });
    o.mesure("r6_clic_plus_mitarbeiter", clicMa);
    if (clicMa) {
      await o.attendre(1000);
      const inputs = await page.evaluate(() => {
        return [...document.querySelectorAll("input, textarea, select")]
          .filter((x) => !x.closest(".side-nav"))
          .map((x) => ({ tag: x.tagName, type: x.type, placeholder: x.placeholder, name: x.name, value: x.value }));
      });
      o.mesure("r6_inputs_apres_mitarbeiter", inputs);
      o.mesure("r6_boutons_apres_mitarbeiter", await btns(page));
    }

    o.ok(true, "recon6 terminee");
  },
};
