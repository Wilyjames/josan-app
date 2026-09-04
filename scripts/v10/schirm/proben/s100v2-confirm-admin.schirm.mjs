// ============================================================
//  05.09.2026 — PASSAGE DE CONFIRMATION, voie2, lot S30/S28/S35/S33/S69.
//
//  Ces cinq scenarios ont ete ROUGES puis CORRIGES (voir
//  docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-04/<nr>.json et
//  <nr>.fix.json). Ce fichier rejoue A L'ECRAN, sous le role reel, les
//  points precis que chaque .fix.json dit avoir repares — jamais plus,
//  jamais une lecture de code. Cote Administrator/Verwaltung/Einsatz-
//  leitung/Lohnbuchhaltung/Fuhrpark/Fahrgemeinschaft/Unterkunft, une
//  seule session (« Profil wechseln »).
//
//  CE QUE CE PASSAGE NE FAIT PAS, ET POURQUOI :
//  - AUCUNE bascule reelle du regime documentaire (S35) : reglage
//    GLOBAL partage par 66 Mitarbeiter reels en exploitation ce soir.
//    On OUVRE la boite de confirmation (frage()) que le correcteur dit
//    avoir posee, on la LIT, puis on ANNULE — jamais on ne confirme.
//  - AUCUN clic sur un bouton « … entfernen » (S33) : le geste
//    detruirait un Mitarbeiter REEL des 66 si le doigt glissait d'une
//    ligne — interdit absolu. Recon seule, comme le mesureur d'origine.
//  - AUCUNE ecriture (Vorschuss, Schicht-Tausch) : la sonde soeur
//    s100v2-confirm-ma.schirm.mjs teste le point qui EXIGEAIT une
//    ecriture (l'ecran de repli du Mitarbeiter sans fiche), sur le
//    compte SANS Mitarbeiter lie — donc sans rien a semer.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison, groupes } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";
import { profilWechseln } from "./s01-kasten-sonntagabend.schirm.mjs";

const corpsLire = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
const boutonsLire = (page) => page.evaluate(() => [...document.querySelectorAll("button")]
  .map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean).slice(0, 100));

async function role(page, o, cle, label) {
  const r = await profilWechseln(page, o, label);
  o.ok(r.ok, `${cle} : role « ${label} » actif${r.ok ? "" : ` — ${r.grund}`}`);
  return r;
}
async function atteindre(page, o, cle, groupe, entree, roleLabel) {
  const nav = await naviZu(page, o, groupe, entree);
  o.ok(nav.ok, `${cle} : ecran « ${groupe} > ${entree} » atteint sous ${roleLabel}${nav.ok ? "" : ` — ${nav.grund || `actif lu: ${nav.aktiv}`}`}`);
  let corps = null;
  if (nav.ok) { await o.attendre(900); corps = await corpsLire(page); }
  o.mesure(`${cle}_corps`, corps ? corps.slice(0, 600) : null);
  return { ...nav, corps };
}

export const probe = {
  nom: "s100v2-confirm-admin",
  braucht: "sitzung",
  origine: "SZENARIEN-100-LAUF/2026-09-04/{30,28,35,33,69}.json + .fix.json — passage de confirmation voie2",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `la session arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role Administrator est actif au depart");

    // ================================================================
    // S30 — Vorschuss : badge Anträge + nav Lohn-Monat (VERWALTUNG, pas
    // LOHN — la correction de groupe que le mesureur d'origine notait
    // comme un defaut d'INSTRUMENT, pas de l'app).
    // ================================================================
    const navAntr = await naviZu(page, o, "KOMMUNIKATION", "Anträge");
    o.ok(navAntr.ok, `S30/S28 : ecran « KOMMUNIKATION > Anträge » atteint${navAntr.ok ? "" : ` — ${navAntr.grund}`}`);
    if (navAntr.ok) {
      await o.attendre(1500);
      const corps = await corpsLire(page);
      o.mesure("s30_s28_antraege_corps", corps.slice(0, 500));
      const badgeVorschuss = (corps.match(/VORSCH[ÜU]SSE\D{0,12}(\d+)\s*offen/i) || [])[0] || null;
      const badgeTausch = (corps.match(/SCHICHT-TAUSCH\D{0,12}(\d+)\s*offen/i) || [])[0] || null;
      o.mesure("s30_badge_vorschuesse", badgeVorschuss);
      o.mesure("s28_badge_schicht_tausch", badgeTausch);
      o.ok(!corps.includes("P-KETTE-S30") && !corps.includes("P-KETTE-S28"),
        "S30/S28 : aucune trace P-KETTE-S30/S28 residuelle sur l'ecran Anträge (sol propre avant ce passage)");
    }

    const rLohn = await role(page, o, "S30", "Lohnbuchhaltung");
    if (rLohn.ok) {
      const lm = await atteindre(page, o, "s30_lohn_monat", "VERWALTUNG", "Lohn-Monat", "Lohnbuchhaltung");
      o.ok(lm.ok, `S30 : « VERWALTUNG > Lohn-Monat » (correction du groupe de menu) confirme atteint sous Lohnbuchhaltung`);
    }
    await role(page, o, "S30", "Administrator");

    // ================================================================
    // S28 — Wochenplan sous Einsatzleitung (recon), poignee de main
    // (l'ecran est prouve EXISTANT par le fix — non rejoue au geste ici,
    // faute d'un second Mitarbeiter de test connectable, meme limite).
    // ================================================================
    const rEl = await role(page, o, "S28", "Einsatzleitung");
    if (rEl.ok) await atteindre(page, o, "s28_wochenplan", "PLANUNG", "Wochenplan", "Einsatzleitung");
    await role(page, o, "S28", "Administrator");

    // ================================================================
    // S35 — dokRegel : radios, acces Verwaltung (droit nomme desormais
    // « verwaltung », pas emprunte a darfRegelnAendern), et LA BOITE DE
    // CONFIRMATION (frage()) avant tout acte — ouverte puis ANNULEE.
    // ================================================================
    const stamm = await atteindre(page, o, "s35_stammdaten", "VERWALTUNG", "Stammdaten", "Administrator");
    let regimeAvant = null, radiosAvant = [];
    if (stamm.ok) {
      radiosAvant = await page.evaluate(() => [...document.querySelectorAll('input[name="dokregel"]')]
        .map((r) => ({ checked: r.checked, valeur: r.value || null, texte: r.parentElement ? (r.parentElement.innerText || "").slice(0, 60) : null })));
      regimeAvant = radiosAvant.find((r) => r.checked) || null;
      o.ok(radiosAvant.length >= 2, "S35 : les deux radios du regime documentaire sont sur l'ecran Stammdaten");
      o.mesure("s35_radios_avant", radiosAvant);
      o.mesure("s35_regime_avant", regimeAvant);

      // Le clic sur la radio NON cochee — attendu : une boite de
      // confirmation s'ouvre (repariert §7), jamais une ecriture directe.
      const autre = radiosAvant.find((r) => !r.checked);
      if (autre) {
        const clique = await page.evaluate((val) => {
          const rs = [...document.querySelectorAll('input[name="dokregel"]')];
          const cible = rs.find((r) => (r.value || "") === val) || rs.find((r) => !r.checked);
          if (!cible) return false;
          cible.scrollIntoView({ block: "center" });
          cible.click();
          return true;
        }, autre.valeur);
        o.mesure("s35_clic_autre_radio", clique);
        await o.attendre(700);
        const boite = await page.evaluate(() => {
          const bg = document.querySelector(".modal-bg[role=dialog]") || document.querySelector("[role=dialog]") || document.querySelector(".modal-bg");
          if (!bg) return { da: false };
          return { da: true, texte: (bg.innerText || "").replace(/\s+/g, " ").trim().slice(0, 200) };
        });
        o.mesure("s35_boite_confirmation", boite);
        o.ok(boite.da, `S35 : un clic sur l'autre regime ouvre une boite de confirmation (frage()) AVANT toute ecriture${boite.da ? ` — « ${boite.texte} »` : " — ABSENTE, l'ecriture serait directe"}`);
        if (boite.da) {
          // ON ANNULE — jamais on ne confirme un reglage global partage.
          const annule = await page.evaluate(() => {
            const bg = document.querySelector(".modal-bg[role=dialog]") || document.querySelector(".modal-bg");
            if (!bg) return false;
            const a = [...bg.querySelectorAll("button")].find((b) => /abbrechen|annuler|cancel/i.test(b.innerText || ""))
              || [...bg.querySelectorAll("button")].find((b) => /btn-ghost/.test(String(b.className || "")));
            if (!a) return false;
            a.click();
            return true;
          });
          if (!annule) await page.keyboard.press("Escape");
          await o.attendre(600);
        }
      }
      const radiosApres = await page.evaluate(() => [...document.querySelectorAll('input[name="dokregel"]')]
        .map((r) => ({ checked: r.checked, valeur: r.value || null })));
      const regimeApres = radiosApres.find((r) => r.checked) || null;
      o.mesure("s35_regime_apres_annulation", regimeApres);
      o.ok(JSON.stringify(regimeApres && regimeApres.valeur) === JSON.stringify(regimeAvant && regimeAvant.valeur),
        `S35 : le regime documentaire est INCHANGE apres annulation (avant « ${regimeAvant && regimeAvant.valeur} », apres « ${regimeApres && regimeApres.valeur} »)`);
    }

    const rEl2 = await role(page, o, "S35", "Einsatzleitung");
    if (rEl2.ok) {
      const gs = await groupes(page);
      const aVerwaltung = gs.some((g) => /VERWALTUNG/i.test(g));
      o.mesure("s35_einsatzleitung_groupes", gs);
      o.ok(!aVerwaltung, "S35 : le groupe VERWALTUNG reste absent du menu Einsatzleitung (doctrine n156 — cache, pas juste refuse)");
    }

    const rVer = await role(page, o, "S35", "Verwaltung");
    if (rVer.ok) {
      const sv = await atteindre(page, o, "s35_stammdaten_verwaltung", "VERWALTUNG", "Stammdaten", "Verwaltung");
      o.ok(sv.ok, `S35 : la Verwaltung ATTEINT desormais VERWALTUNG > Stammdaten (droit propre « verwaltung », plus emprunte a darfRegelnAendern)`);
      if (sv.ok) {
        const radiosVerwaltung = await page.evaluate(() => [...document.querySelectorAll('input[name="dokregel"]')].length);
        o.mesure("s35_verwaltung_radios_visibles", radiosVerwaltung);
      }
    }
    await role(page, o, "S35", "Administrator");
    await atteindre(page, o, "s35_verlauf", "PROTOKOLL", "Verlauf (wer hat was getan)", "Administrator");

    // ================================================================
    // S33 — recon seule (aucun clic sur « … entfernen », risque sur un
    // Mitarbeiter reel des 66 juge disproportionne face au temps
    // restant) : le bouton et les sept ecrans-consequence.
    // ================================================================
    const stammS33 = await atteindre(page, o, "s33_stammdaten", "VERWALTUNG", "Stammdaten", "Administrator");
    if (stammS33.ok) {
      const boutonEntfernen = await page.evaluate(() => [...document.querySelectorAll("button")]
        .some((b) => /entfernen/i.test(b.innerText || "")));
      o.ok(boutonEntfernen, "S33 : le bouton « … entfernen » (porte de l'Austritt) est toujours present");
      o.mesure("s33_bouton_entfernen_present", boutonEntfernen);
      o.ohneMessung("S33 : AUCUN clic sur « entfernen » — un Mitarbeiter reel des 66 est a un doigt de ce bouton "
        + "sur cet ecran, et creer+detruire un P-KETTE fictif pour la cascade complete deborde le temps de ce "
        + "passage de confirmation ; la cascade (Fahrgemeinschaft/Unterkunft/Material, construite par le "
        + "correcteur) reste donc prouvee par banc (vitest), pas par l'ecran, a ce passage.");
    }
    const rFu = await role(page, o, "S33", "Fuhrpark");
    if (rFu.ok) await atteindre(page, o, "s33_fuhrpark", "FUHRPARK", "Übergabe-Protokolle", "Fuhrpark");
    const rFg = await role(page, o, "S33", "Fahrgemeinschaft");
    if (rFg.ok) await atteindre(page, o, "s33_fahrgemeinschaft", "UNTERKUNFT & FAHRTEN", "Fahrgemeinschaft", "Fahrgemeinschaft");
    const rUk = await role(page, o, "S33", "Unterkunft");
    if (rUk.ok) await atteindre(page, o, "s33_unterkunft", "UNTERKUNFT & FAHRTEN", "Unterkunft", "Unterkunft");
    await role(page, o, "S33", "Administrator");
    await atteindre(page, o, "s33_material", "PLANUNG", "Material", "Administrator");
    const rLo = await role(page, o, "S33", "Lohnbuchhaltung");
    if (rLo.ok) await atteindre(page, o, "s33_lohn_monat", "VERWALTUNG", "Lohn-Monat", "Lohnbuchhaltung");
    await role(page, o, "S33", "Administrator");
    await atteindre(page, o, "s33_verlauf", "PROTOKOLL", "Verlauf (wer hat was getan)", "Administrator");

    // ================================================================
    // S69 — Verlauf : le filtre ZEITRAUM porte-t-il desormais Tag/Woche/
    // Monat/Jahr (calendrier) plutot que heute/7 Tage/31 Tage/alles
    // (fenetres glissantes) ?
    // ================================================================
    const verlauf = await atteindre(page, o, "s69_verlauf", "PROTOKOLL", "Verlauf (wer hat was getan)", "Administrator");
    if (verlauf.ok) {
      await o.attendre(800);
      const selects = await page.evaluate(() => [...document.querySelectorAll("select")].map((s, i) => ({
        i, options: [...s.options].map((o2) => o2.textContent.trim()),
      })));
      o.mesure("s69_selects_verlauf", selects);
      const selEinheit = selects.find((s) => s.options.some((t) => /^(Tag|Woche|Monat|Jahr)/i.test(t)));
      o.ok(!!selEinheit, `S69 : un selecteur d'unite calendaire (Tag/Woche/Monat/Jahr) existe sur Verlauf${selEinheit ? "" : " — ABSENT"}`);
      o.mesure("s69_unite_calendaire_options", selEinheit ? selEinheit.options : null);
      const aFenetreGlissante = selects.some((s) => s.options.some((t) => /7 Tage|31 Tage|heute/i.test(t)));
      o.ok(!aFenetreGlissante, `S69 : les fenetres glissantes (heute/7 Tage/31 Tage) ont disparu du filtre${aFenetreGlissante ? " — ENCORE PRESENTES" : ""}`);

      if (selEinheit) {
        const idx = selects.indexOf(selEinheit);
        // Bascule sur "Woche" — attend un input type=week.
        const okWoche = await page.evaluate((i) => {
          const s = document.querySelectorAll("select")[i];
          if (!s) return false;
          const opt = [...s.options].find((o2) => /woche/i.test(o2.textContent || ""));
          if (!opt) return false;
          s.value = opt.value;
          s.dispatchEvent(new Event("change", { bubbles: true }));
          return true;
        }, idx);
        await o.attendre(500);
        const champWoche = await page.evaluate(() => !!document.querySelector('input[type="week"]'));
        o.mesure("s69_bascule_woche", { declenchee: okWoche, champ_week_present: champWoche });
        o.ok(!okWoche || champWoche, `S69 : choisir « Woche » fait apparaitre un champ input[type=week]${champWoche ? "" : " — ABSENT"}`);

        const okMonat = await page.evaluate((i) => {
          const s = document.querySelectorAll("select")[i];
          if (!s) return false;
          const opt = [...s.options].find((o2) => /monat/i.test(o2.textContent || ""));
          if (!opt) return false;
          s.value = opt.value;
          s.dispatchEvent(new Event("change", { bubbles: true }));
          return true;
        }, idx);
        await o.attendre(500);
        const champMonat = await page.evaluate(() => !!document.querySelector('input[type="month"]'));
        o.mesure("s69_bascule_monat", { declenchee: okMonat, champ_month_present: champMonat });
        o.ok(!okMonat || champMonat, `S69 : choisir « Monat » fait apparaitre un champ input[type=month]${champMonat ? "" : " — ABSENT"}`);

        const okJahr = await page.evaluate((i) => {
          const s = document.querySelectorAll("select")[i];
          if (!s) return false;
          const opt = [...s.options].find((o2) => /jahr/i.test(o2.textContent || ""));
          if (!opt) return false;
          s.value = opt.value;
          s.dispatchEvent(new Event("change", { bubbles: true }));
          return true;
        }, idx);
        await o.attendre(500);
        const champJahr = await page.evaluate(() => !!document.querySelector('input[type="number"]'));
        o.mesure("s69_bascule_jahr", { declenchee: okJahr, champ_number_present: champJahr });

        // Retour a Tag, pour laisser l'ecran dans un etat neutre.
        await page.evaluate((i) => {
          const s = document.querySelectorAll("select")[i];
          if (!s) return;
          const opt = [...s.options].find((o2) => /^tag/i.test(o2.textContent || ""));
          if (opt) { s.value = opt.value; s.dispatchEvent(new Event("change", { bubbles: true })); }
        }, idx);
      }
      await page.screenshot({ path: "v10-s69-01-verlauf-zeitraum.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
    }

    // Bascule de langue directe (icone 🔠 ouverte cette fois-ci — l'instrument
    // du mesureur d'origine ne l'ouvrait pas, defaut d'instrument constate).
    const iconeLangue = await klickText(page, "🔠");
    o.mesure("s69_icone_langue_clic", iconeLangue);
    if (iconeLangue) {
      await o.attendre(600);
      const clicPolski = await klickText(page, "Polski");
      o.mesure("s69_clic_polski", clicPolski);
      if (clicPolski) {
        await o.attendre(1200);
        const corpsPl = await corpsLire(page);
        o.mesure("s69_corps_apres_polski", corpsPl.slice(0, 200));
        // Retour en allemand/francais pour laisser la session dans un etat neutre.
        const iconeLangue2 = await klickText(page, "🔠");
        if (iconeLangue2) { await o.attendre(500); await klickText(page, "Deutsch"); await o.attendre(800); }
      }
    }

    const rTl = await role(page, o, "S69", "Teamleiter");
    if (rTl.ok) await atteindre(page, o, "s69_verlauf_teamleiter", "PROTOKOLL", "Verlauf (wer hat was getan)", "Teamleiter");
    await role(page, o, "S69", "Administrator");

    o.mesure("s100v2_bilan", {
      sol_seme: false,
      motif: "passage de confirmation : recon + une mesure de valeur reelle sur chaque point precisement repare "
        + "(S35 boite de confirmation ouverte puis annulee, regime inchange verifie ; S69 unites calendaires du "
        + "filtre Verlauf essayees puis remises a Tag) ; AUCUNE ecriture, AUCUN clic sur « entfernen » (S33), "
        + "AUCUNE bascule reelle du regime documentaire.",
    });
  },
};
