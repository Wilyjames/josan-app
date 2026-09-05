import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

export const probe = {
  nom: "s05-s06-lecture",
  braucht: "sitzung",
  origine: "S05/S06 — lecture (sans ecriture) des ecrans Abwesenheiten, Baustellen-Postfach, Koordination, Projekte & Nachtraege",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, "session connectee");
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "Administrator actif");

    const navAbw = await naviZu(page, o, "KOMMUNIKATION", "Abwesenheiten");
    o.ok(navAbw.ok, `Abwesenheiten atteint${navAbw.ok ? "" : ` — ${navAbw.grund}`}`);
    await o.attendre(2000);
    const dAbw = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(1500, 4500));
    o.mesure("s05_abwesenheiten_dump", dAbw);
    await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05/s05-abwesenheiten.png" }).catch(() => {});

    const navPf = await naviZu(page, o, "PLANUNG", "Baustellen-Postfach");
    o.ok(navPf.ok, `Baustellen-Postfach atteint${navPf.ok ? "" : ` — ${navPf.grund}`}`);
    await o.attendre(2000);
    const dPf = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(1500, 4000));
    o.mesure("s06_postfach_dump", dPf);
    await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05/s06-postfach.png" }).catch(() => {});

    const navKo = await naviZu(page, o, "KOORDINATION", "Koordination");
    o.ok(navKo.ok, `Koordination atteint${navKo.ok ? "" : ` — ${navKo.grund}`}`);
    await o.attendre(2000);
    const dKo = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(1500, 4000));
    o.mesure("s06_koordination_dump", dKo);

    const navPr = await naviZu(page, o, "PROJEKTMANAGEMENT", "Projekte & Nachträge");
    o.ok(navPr.ok, `Projekte & Nachtraege atteint${navPr.ok ? "" : ` — ${navPr.grund}`}`);
    await o.attendre(2000);
    const dPr = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(1500, 4000));
    o.mesure("s06_projekte_dump", dPr);

    const navLn = await naviZu(page, o, "PLANUNG", "Leistungsnachweise");
    o.ok(navLn.ok, `Leistungsnachweise atteint${navLn.ok ? "" : ` — ${navLn.grund}`}`);
    await o.attendre(2000);
    const dLn = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(1500, 4500));
    o.mesure("s06_ln_dump", dLn);
    await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05/s06-ln.png" }).catch(() => {});
  },
};
