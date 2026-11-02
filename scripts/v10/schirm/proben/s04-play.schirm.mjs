// ============================================================
//  05.09.2026 — voie1 · S04 « Ist-Zeiten unter dem Regen » — JOUE.
//  Kasten BS-KETTE-NORD KW37 deja seme (autre voie). Ce fichier :
//  1) inspecte la carte Donnerstag 10.09 du Kasten (DOM),
//  2) ouvre Durchfuehrung, cherche la ligne de Marek Nowak Do 10.09,
//  3) saisit Ist 13:00-23:40, coche durchgefuehrt,
//  4) lit l'ecart affiche, decide (Nadine) si un bouton de decision existe,
//  5) lit Leistungsnachweise et Lohn-Monat pour Marek.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

export const probe = {
  nom: "s04-play",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S04 — Ist-Zeiten unter dem Regen, joue reellement",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `la session arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role Administrator est actif au depart");

    // ---- 1) Inspecter la carte Donnerstag du Wochenplan.
    const nav1 = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.ok(nav1.ok, `ecran Wochenplan atteint${nav1.ok ? "" : ` — ${nav1.grund}`}`);
    await o.attendre(2000);

    const carteDo = await page.evaluate(() => {
      const jours = [...document.querySelectorAll("*")].filter((e) => e.children.length === 0 && /^10$/.test((e.textContent || "").trim()));
      // Cherche le bloc contenant "BS-KETTE-NORD" pres du texte "10" (Donnerstag).
      const body = document.body.innerText || "";
      const idx = body.indexOf("10 DO");
      return { extrait: body.replace(/\s+/g, " ").slice(Math.max(0, idx), idx + 600), idxTrouve: idx >= 0 };
    });
    o.mesure("s04_carte_donnerstag", carteDo);

    // Clique sur le bloc BS-KETTE-NORD du jeudi pour ouvrir son detail (recherche du bouton/segment).
    const clicDo = await page.evaluate(() => {
      // Trouve tous les conteneurs de jour (colonnes) et prends le 4e jour ouvré (Do) contenant BS-KETTE-NORD.
      const candidats = [...document.querySelectorAll("div,section,article")]
        .filter((e) => (e.innerText || "").includes("10") && (e.innerText || "").includes("DO") && (e.innerText || "").includes("BS-KETTE-NORD"));
      // Prend le plus petit conteneur pertinent (le plus specifique).
      candidats.sort((a, b) => a.innerText.length - b.innerText.length);
      const cible = candidats[0];
      if (!cible) return { ok: false };
      // Cherche un bouton/segment cliquable a l'interieur portant "BS-KETTE-NORD" ou un role (100 SI, 325 BÜP...).
      const seg = [...cible.querySelectorAll("button, [role=button], div")].find((x) => /BS-KETTE-NORD/.test(x.textContent || "") && x.children.length < 6);
      if (seg) { seg.scrollIntoView({ block: "center" }); seg.click(); return { ok: true, quoi: "segment BS-KETTE-NORD" }; }
      return { ok: false };
    });
    o.mesure("s04_clic_carte_donnerstag", clicDo);
    await o.attendre(1500);
    const apresClic = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 3000));
    o.mesure("s04_dom_apres_clic_donnerstag", apresClic);

    // Ferme un eventuel panneau ouvert (Escape) pour repartir propre.
    await page.keyboard.press("Escape").catch(() => {});
    await o.attendre(500);

    // ---- 2) Durchfuehrung.
    const nav2 = await naviZu(page, o, "KOMMUNIKATION", "Durchführung");
    o.ok(nav2.ok, `ecran Durchfuehrung atteint${nav2.ok ? "" : ` — ${nav2.grund}`}`);
    await o.attendre(2000);

    // Cherche un controle de date/semaine sur cet ecran.
    const controlesDate = await page.evaluate(() => {
      const boutons = [...document.querySelectorAll("button")].map((b) => (b.innerText || "").trim()).filter(Boolean);
      return boutons.filter((t) => /KW|‹|›|Datum|Woche|Heute/i.test(t)).slice(0, 20);
    });
    o.mesure("s04_durchfuehrung_controles_date", controlesDate);

    const domInitial = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 3000));
    o.mesure("s04_durchfuehrung_dom_initial", domInitial);
  },
};
