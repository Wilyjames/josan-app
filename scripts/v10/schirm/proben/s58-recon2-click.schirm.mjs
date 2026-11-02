// RECON JETABLE — pourquoi le clic sur .wm-card n'ouvre plus #k2-detail.
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

export const probe = {
  nom: "s58-recon2-click",
  braucht: "sitzung",
  origine: "RECON jetable",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    if (!maison.ok) { o.ok(false, "session"); return; }
    await assurerAdministrator(page, o);
    await klickText(page, "Profil wechseln"); await o.attendre(1200);
    await klickText(page, "Einsatzleitung"); await o.attendre(1500);
    await naviZu(page, o, "PLANUNG", "Wochenplan");
    await o.attendre(2200);

    const avant = await page.evaluate(() => {
      const carte = [...document.querySelectorAll(".wm-card")]
        .find((c) => ((c.querySelector(".wm-name") || {}).textContent || "").trim() === "P-KETTE-S58-BAHNHOF");
      if (!carte) return { trouve: false };
      const r = carte.getBoundingClientRect();
      const cible = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return { trouve: true, rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) },
        visible: r.width > 0 && r.height > 0,
        elementAuPoint: cible ? cible.tagName + "." + (cible.className || "") : null,
        k2detailAvant: !!document.getElementById("k2-detail") };
    });
    o.mesure("recon2_avant", avant);

    if (avant.trouve && avant.visible) {
      await page.mouse.click(avant.rect.x + avant.rect.w / 2, avant.rect.y + avant.rect.h / 2);
    }
    await o.attendre(1500);
    const apres = await page.evaluate(() => ({
      k2detailApres: !!document.getElementById("k2-detail"),
      texteDetail: (document.getElementById("k2-detail") || {}).innerText ? (document.getElementById("k2-detail").innerText || "").slice(0, 200) : null,
    }));
    o.mesure("recon2_apres_mouseclick", apres);

    // essai 2 : .click() programmatique sur .wm-top (pas la carte entiere)
    const essai2 = await page.evaluate(() => {
      const carte = [...document.querySelectorAll(".wm-card")]
        .find((c) => ((c.querySelector(".wm-name") || {}).textContent || "").trim() === "P-KETTE-S58-BAHNHOF");
      if (!carte) return { trouve: false };
      const top = carte.querySelector(".wm-top") || carte;
      top.click();
      return { trouve: true, cible: top.className };
    });
    await o.attendre(1500);
    const apres2 = await page.evaluate(() => {
      const d = document.getElementById("k2-detail");
      return { k2detail: !!d, innerText: d ? (d.innerText||"").slice(0,300) : null,
        rechnrChamp: !!(d && d.querySelector(".k2-rechnr")),
        nameInput: d ? ((d.querySelector(".k2-name")||{}).value||null) : null };
    });
    o.mesure("recon2_essai_wmtop_click", { essai2, apres2 });

    o.ok(true, "recon2 jouee");
  },
};
