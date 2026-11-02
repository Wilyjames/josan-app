// ============================================================
//  05.09.2026 — S47 « Der Vorschlag, der aus dem Plan geboren wird »
//  (voie3) — verifie le sol reel (Kasten KW37 sur P-S41-BAHNHOF-NORD),
//  navigue Fahrgemeinschaft > Vorschlaege a la BONNE semaine (07.09) et
//  clique « Analyse aktualisieren » : lit ce que l'ecran rend REELLEMENT,
//  jamais une supposition.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";
import { profilWechseln } from "./_s41-42-voie3-gemeinsam.mjs";

const corps = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

export const probe = {
  nom: "s47-vorschlag-plan-voie3",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S47 — Der Vorschlag, der aus dem Plan geboren wird",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `s47 : session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "s47 : Administrator actif au depart");

    // ---------- (1) Wochenplan : cherche un Kasten P-S41-BAHNHOF-NORD sur KW37 ----------
    const rE = await profilWechseln(page, o, "Einsatzleitung");
    const navPlan = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.ok(navPlan.ok, `s47 : Wochenplan atteint${navPlan.ok ? "" : ` — ${navPlan.grund}`}`);
    if (navPlan.ok) {
      await o.attendre(1200);
      const c = await corps(page);
      const idx = c.indexOf("BAHNHOF-NORD");
      o.mesure("s47_bahnhof_nord_contexte", idx >= 0 ? c.slice(Math.max(0, idx - 200), idx + 300) : "absent du corps visible");
      const kwCourant = (c.match(/KW\s?\d{2}[^0-9]{0,20}\d{2}\.\d{2}-\d{2}\.\d{2}\.\d{2}/) || [null])[0];
      o.mesure("s47_kw_courant_ecran", kwCourant);
    }

    // ---------- (2) Fahrgemeinschaft > Vorschlaege, semaine KW37 (07.09.2026) ----------
    await profilWechseln(page, o, "Administrator");
    const rFg = await profilWechseln(page, o, "Fahrgemeinschaft");
    o.ok(rFg.ok, `s47 : role Fahrgemeinschaft actif${rFg.ok ? "" : ` — ${rFg.grund}`}`);
    const navFg = await naviZu(page, o, "UNTERKUNFT & FAHRTEN", "Fahrgemeinschaft");
    o.ok(navFg.ok, `s47 : ecran Fahrgemeinschaft atteint${navFg.ok ? "" : ` — ${navFg.grund}`}`);
    if (!navFg.ok) return;
    await o.attendre(1000);
    // Assure l'onglet Vorschlaege actif.
    await klickText(page, "🎯 Vorschläge");
    await o.attendre(500);

    const dateReglee = await page.evaluate((iso) => {
      const input = document.querySelector('input[type="date"]');
      if (!input) return "input_date_absent";
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      setter.call(input, iso);
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.dispatchEvent(new Event("change", { bubbles: true }));
      return "ok:" + input.value;
    }, "2026-09-07");
    o.mesure("s47_date_reglee_07_09", dateReglee);
    await o.attendre(1200);

    // ============================================================
    //  05.09.2026, correcteur — LA SONDE N'AVAIT JAMAIS CHOISI SON CHANTIER.
    //
    //  `FgVorschlaege.jsx` : `gewaehlt = zielBs || bedarf[0].baustelle`. Sans
    //  toucher au `<select>` « Baustelle », l'analyse porte donc sur le
    //  chantier le PLUS PEUPLE du jour (`baustellenMitBedarf` trie par
    //  nombre de tetes) — en exploitation reelle, un des chantiers des 66,
    //  jamais le `P-S41-BAHNHOF-NORD` de la troupe. Le « VORSCHLÄGE (0) »
    //  rendu le 05.09 pouvait donc avoir ete lu sur un TOUT AUTRE chantier :
    //  la sonde mesurait un objet qu'elle n'avait pas nomme.
    //
    //  On choisit desormais le chantier du scenario, et on MESURE lequel a
    //  reellement ete analyse — sans quoi le nombre lu ne prouve rien.
    // ============================================================
    const bsChoisie = await page.evaluate((cherche) => {
      const sel = [...document.querySelectorAll("select")]
        .find((s) => [...s.options].some((o2) => /BAHNHOF-NORD|👷/.test(o2.textContent || "")));
      if (!sel) return { etat: "select_baustelle_absent", options: [] };
      const options = [...sel.options].map((o2) => o2.value);
      const cible = options.find((v) => (v || "").toUpperCase().includes(cherche));
      if (!cible) return { etat: "chantier_du_scenario_absent_des_options", options, actif: sel.value };
      const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
      setter.call(sel, cible);
      sel.dispatchEvent(new Event("change", { bubbles: true }));
      return { etat: "ok", options, actif: sel.value };
    }, "BAHNHOF-NORD");
    o.mesure("s47_baustelle_options", bsChoisie.options);
    o.mesure("s47_baustelle_analysee", bsChoisie.actif || null);
    o.ok(bsChoisie.etat === "ok",
      `s47 : le chantier du scenario est CHOISI avant l'analyse (etat: ${bsChoisie.etat}${bsChoisie.actif ? `, actif: ${bsChoisie.actif}` : ""})`);
    await o.attendre(900);

    const clicAnalyse = await klickText(page, "🔄 Analyse aktualisieren") || await klickText(page, "Analyse aktualisieren");
    o.ok(clicAnalyse, "s47 : « Analyse aktualisieren » se clique");
    await o.attendre(1500);

    const cVorschlaege = await corps(page);
    o.mesure("s47_corps_apres_analyse_07_09", cVorschlaege.slice(0, 2500));
    const mNombre = cVorschlaege.match(/VORSCHL.GE\s*\((\d+)\)/i);
    o.mesure("s47_nombre_vorschlaege_07_09", mNombre ? +mNombre[1] : null);
    // Un « 0 » ne se rend JAMAIS seul : l'ecran porte un panneau « Nicht
    // vorgeschlagen — und warum » (§5, FgVorschlaege.jsx) qui nomme chaque
    // homme ecarte et son motif — « Adresse prüfen » quand le sol manque,
    // « ohne Fahrer » quand c'est le permis. C'est CE panneau qui separe un
    // manque de sol d'un defaut de calcul ; sans lui, le nombre ne prouve rien.
    const warum = await page.evaluate(() => {
      const p = [...document.querySelectorAll(".ln-panel")]
        .find((x) => /Nicht vorgeschlagen/i.test(x.innerText || ""));
      if (!p) return { panneau: false, zeilen: [] };
      return { panneau: true,
        zeilen: [...p.querySelectorAll(".drow")].map((d) => (d.innerText || "").replace(/\s+/g, " ").trim()) };
    });
    o.mesure("s47_panneau_warum_present", warum.panneau);
    o.mesure("s47_panneau_warum_zeilen", warum.zeilen);
    const aBahnhof = cVorschlaege.includes("BAHNHOF-NORD");
    o.mesure("s47_bahnhof_present_dans_vorschlaege", aBahnhof);
    const boutonAblehnen = await page.evaluate(() => [...document.querySelectorAll("button")].some((b) => /ablehnen/i.test(b.innerText || "")));
    o.mesure("s47_bouton_ablehnen_present", boutonAblehnen);

    o.ok(mNombre !== null, `s47 : le nombre de Vorschläge pour la semaine du 07.09 est LU a l'ecran (lu: ${mNombre ? mNombre[0] : "format non trouve — corps: " + cVorschlaege.slice(0, 300)})`);

    // ---------- (3) Unterkunft — preuve d'immobilite (lecture seule) ----------
    await profilWechseln(page, o, "Administrator");
    const rU = await profilWechseln(page, o, "Unterkunft");
    const navUk = await naviZu(page, o, "UNTERKUNFT & FAHRTEN", "Unterkunft");
    if (navUk.ok) {
      await o.attendre(1000);
      const c = await corps(page);
      o.mesure("s47_unterkunft_linden_present", c.includes("LINDEN"));
      o.mesure("s47_unterkunft_corps", c.slice(0, 800));
    }

    // ---------- (4) Fuhrpark > Auto <-> Mitarbeiter — etat de -412 en lecture ----------
    await profilWechseln(page, o, "Administrator");
    const rF = await profilWechseln(page, o, "Fuhrpark");
    const navFz = await naviZu(page, o, "FUHRPARK", "Auto ↔ Mitarbeiter");
    if (navFz.ok) {
      await o.attendre(1000);
      const c = await corps(page);
      o.mesure("s47_412_absent_car_supprime_s46", !c.includes("412"));
    }
  },
};
