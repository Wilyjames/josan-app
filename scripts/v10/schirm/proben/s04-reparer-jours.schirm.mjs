import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

export const probe = {
  nom: "s04-reparer-jours",
  braucht: "sitzung",
  origine: "S04 — reparation : le clic precedent sur les boutons Do/Fr du panneau BS-KETTE-NORD a bascule ces jours hors de la recurrence. On les rebascule pour rendre le sol partage intact.",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, "session connectee");
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "Administrator actif");
    const nav = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.ok(nav.ok, `Wochenplan atteint${nav.ok ? "" : ` — ${nav.grund}`}`);
    await o.attendre(2000);

    const ouvert = await page.evaluate(() => {
      const tousLesElements = [...document.querySelectorAll("body *")];
      const candJour = tousLesElements.find((e) => e.childElementCount === 0 && (e.textContent || "").trim() === "07"
        && e.parentElement && /MO\b/.test(e.parentElement.innerText || ""));
      if (!candJour) return { ok: false, etape: "lundi introuvable" };
      let colonne = candJour;
      for (let i = 0; i < 8 && colonne; i++) {
        if (colonne.innerText && colonne.innerText.includes("BS-KETTE-NORD") && colonne.innerText.length < 2000) break;
        colonne = colonne.parentElement;
      }
      if (!colonne) return { ok: false, etape: "colonne lundi introuvable" };
      const descendants = [...colonne.querySelectorAll("*")].filter((e) => (e.innerText || "").includes("BS-KETTE-NORD"));
      descendants.sort((a, b) => a.innerText.length - b.innerText.length);
      const blocBS = descendants[0];
      if (!blocBS) return { ok: false, etape: "bloc BS-KETTE-NORD introuvable" };
      blocBS.scrollIntoView({ block: "center" });
      blocBS.click();
      return { ok: true };
    });
    o.ok(ouvert.ok, `le panneau BS-KETTE-NORD s'ouvre depuis Montag${ouvert.ok ? "" : ` — ${JSON.stringify(ouvert)}`}`);
    await o.attendre(1500);

    const etatAvant = await page.evaluate(() => {
      const boutons = [...document.querySelectorAll("button")].filter((b) => /^(Mo|Di|Mi|Do|Fr|Sa|So)$/.test((b.innerText || "").trim()));
      return boutons.map((b) => ({ jour: b.innerText.trim(), bg: getComputedStyle(b).backgroundColor }));
    });
    o.mesure("s04_reparer_etat_avant", etatAvant);
    await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05/s04-reparer-avant.png" }).catch(() => {});

    const bascule = await page.evaluate(() => {
      const boutons = [...document.querySelectorAll("button")].filter((b) => /^(Do|Fr)$/.test((b.innerText || "").trim()));
      const avant = boutons.map((b) => ({ jour: b.innerText.trim(), bg: getComputedStyle(b).backgroundColor }));
      boutons.forEach((b) => b.click());
      return { avant, nClicks: boutons.length };
    });
    o.mesure("s04_reparer_bascule", bascule);
    await o.attendre(1500);
    await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05/s04-reparer-apres-clic.png" }).catch(() => {});

    const etatApres = await page.evaluate(() => {
      const boutons = [...document.querySelectorAll("button")].filter((b) => /^(Mo|Di|Mi|Do|Fr|Sa|So)$/.test((b.innerText || "").trim()));
      return boutons.map((b) => ({ jour: b.innerText.trim(), bg: getComputedStyle(b).backgroundColor }));
    });
    o.mesure("s04_reparer_etat_apres", etatApres);

    await page.evaluate(() => {
      const b = [...document.querySelectorAll("button")].find((x) => /Zuklappen/.test(x.innerText || ""));
      if (b) b.click();
    });
    await o.attendre(2000);

    const dumpFinal = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
    const idxDo = dumpFinal.indexOf("10 DO");
    const idxFr = dumpFinal.indexOf("11 FR");
    o.mesure("s04_reparer_dump_do", dumpFinal.slice(idxDo, idxDo + 500));
    o.mesure("s04_reparer_dump_fr", dumpFinal.slice(idxFr, idxFr + 500));
    o.ok(dumpFinal.slice(idxDo, idxDo + 500).includes("BS-KETTE-NORD"), "BS-KETTE-NORD est de nouveau present le Donnerstag apres reparation");
    o.ok(dumpFinal.slice(idxFr, idxFr + 500).includes("BS-KETTE-NORD"), "BS-KETTE-NORD est de nouveau present le Freitag apres reparation");
    await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05/s04-reparer-final.png" }).catch(() => {});
  },
};
