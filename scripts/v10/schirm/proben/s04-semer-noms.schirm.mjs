import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

const NOMS_ORDRE = ["Ali Demir", "Marek Nowak", "Hasan Yilmaz", "Piotr Kowal"];

async function remplirJour(page, o, jourTab) {
  // Clique l'onglet du jour (Do ou Fr) dans le panneau ouvert.
  const clicOnglet = await page.evaluate((j) => {
    const b = [...document.querySelectorAll(".k2-modal button, [class*=k2] button, button")]
      .find((x) => (x.innerText || "").trim() === j && x.getClientRects().length > 0
        && x.closest("div") && /BS-KETTE-NORD|Baustellen-Name|FUNKTION/i.test(document.body.innerText));
    if (!b) return false;
    b.click();
    return true;
  }, jourTab);
  await o.attendre(1000);

  const rempli = await page.evaluate((noms) => {
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    // Les champs "Name ..." sont les input juste apres chaque select de FUNKTION dans le tableau.
    const nameInputs = [...document.querySelectorAll("input[placeholder='Name ...'], input[placeholder*='Name']")];
    const faits = [];
    for (let i = 0; i < Math.min(noms.length, nameInputs.length); i++) {
      const inp = nameInputs[i];
      setter.call(inp, noms[i]);
      inp.dispatchEvent(new Event("input", { bubbles: true }));
      inp.dispatchEvent(new Event("change", { bubbles: true }));
      inp.dispatchEvent(new Event("blur", { bubbles: true }));
      faits.push({ i, nom: noms[i], apres: inp.value });
    }
    return { total: nameInputs.length, faits };
  }, NOMS_ORDRE);
  return { clicOnglet, rempli };
}

export const probe = {
  nom: "s04-semer-noms",
  braucht: "sitzung",
  origine: "S04/S05 — semer les noms de la troupe P-KETTE (Ali/Marek/Hasan/Piotr) sur les jours Do et Fr du Kasten BS-KETTE-NORD KW37 (sol incomplet constate : slots de role vides)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, "session connectee");
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "Administrator actif");
    const nav = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.ok(nav.ok, `Wochenplan atteint${nav.ok ? "" : ` — ${nav.grund}`}`);
    await o.attendre(2000);

    // Ouvre le panneau BS-KETTE-NORD (meme geste que s04-play3, verifie fonctionnel).
    const ouvert = await page.evaluate(() => {
      const tousLesElements = [...document.querySelectorAll("body *")];
      const candJour = tousLesElements.find((e) => e.childElementCount === 0 && (e.textContent || "").trim() === "10"
        && e.parentElement && /DO/.test(e.parentElement.innerText || ""));
      if (!candJour) return { ok: false };
      let colonne = candJour;
      for (let i = 0; i < 8 && colonne; i++) {
        if (colonne.innerText && colonne.innerText.includes("BS-KETTE-NORD") && colonne.innerText.length < 2000) break;
        colonne = colonne.parentElement;
      }
      if (!colonne) return { ok: false };
      const descendants = [...colonne.querySelectorAll("*")].filter((e) => (e.innerText || "").includes("BS-KETTE-NORD"));
      descendants.sort((a, b) => a.innerText.length - b.innerText.length);
      const blocBS = descendants[0];
      if (!blocBS) return { ok: false };
      blocBS.scrollIntoView({ block: "center" });
      blocBS.click();
      return { ok: true };
    });
    o.ok(ouvert.ok, "le panneau BS-KETTE-NORD s'ouvre au clic sur la carte Donnerstag");
    await o.attendre(1500);

    const resDo = await remplirJour(page, o, "Do");
    o.mesure("s04_semer_do", resDo);
    await o.attendre(1500);
    await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05/s04-semer-do-apres.png" }).catch(() => {});

    const resFr = await remplirJour(page, o, "Fr");
    o.mesure("s04_semer_fr", resFr);
    await o.attendre(1500);
    await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05/s04-semer-fr-apres.png" }).catch(() => {});

    // Ferme le panneau.
    await page.evaluate(() => {
      const b = [...document.querySelectorAll("button")].find((x) => /Zuklappen/.test(x.innerText || ""));
      if (b) b.click();
    });
    await o.attendre(1500);

    const dumpFinal = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
    const idx = dumpFinal.indexOf("10 DO");
    o.mesure("s04_semer_dump_final_do", dumpFinal.slice(idx, idx + 500));
  },
};
