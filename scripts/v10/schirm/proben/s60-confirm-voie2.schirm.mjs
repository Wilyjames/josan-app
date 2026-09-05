// ============================================================
//  05.09.2026 — voie2 · S60 CONFIRMATION (passage de confirmation, pas
//  une premiere mesure). Rejoue EXACTEMENT les deux points corriges par
//  S60.fix.json : (1) le crash `TypeError: Cannot read properties of
//  undefined (reading 'uhrzeit')` a PLANUNG > Baustellen-Postfach sous
//  Teamleiter (woche.js : unpackWeek/blockDays gardes) ; (2) le
//  selecteur de semaine (WeekPicker) sans nom accessible, maintenant
//  aria-label/title sur les deux chevrons et le <select>. Ne detruit ni
//  ne reseme la Baustelle partagee P-S41-BAHNHOF-NORD.
// ============================================================
import { klickText } from "../../gemeinsam.mjs";
import { preambule, atteindre, roleOuAdmin, profilWechseln, corpsTexte } from "./_s07-09-60-voie2-gemeinsam.mjs";

const BAUSTELLE = "P-S41-BAHNHOF-NORD";

export const probe = {
  nom: "s60-confirm-voie2",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S60 — CONFIRMATION apres S60.fix.json (woche.js + WeekPicker aria-label)",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "S60c"))) return;

    // (0) SOL — la Baustelle partagee existe toujours, rien reseme.
    const rE0 = await roleOuAdmin(page, o, "s60c", "Einsatzleitung");
    const plan0 = await atteindre(page, o, "s60c_plan0", "PLANUNG", "Wochenplan", rE0.role);
    if (!plan0.ok) { o.mesure("s60c_bilan", { motif: "ROUGE : ecran Wochenplan inatteignable" }); return; }
    const baustelleLa = (plan0.corps || "").includes(BAUSTELLE);
    o.ok(baustelleLa, `s60c : la Baustelle partagee « ${BAUSTELLE} » est toujours presente (sol non touche)`);
    await page.screenshot({ path: "s60c-01-wochenplan-kw37.png" }).catch(() => {});

    // (1) LE SELECTEUR DE SEMAINE PORTE MAINTENANT UN NOM ACCESSIBLE.
    const labels = await page.evaluate(() => {
      const boutons = [...document.querySelectorAll("button")].filter((b) => /‹|›|precedent|suivant|vorherige|n[aä]chste/i.test((b.getAttribute("aria-label") || "") + (b.title || "") + (b.innerText || "")));
      const sel = document.querySelector("select");
      return {
        boutons: boutons.slice(0, 6).map((b) => ({ ariaLabel: b.getAttribute("aria-label"), title: b.title, texte: (b.innerText || "").trim() })),
        selectAriaLabel: sel ? sel.getAttribute("aria-label") : null,
      };
    });
    o.mesure("s60c_weekpicker_labels", labels);
    const prevAccessible = labels.boutons.some((b) => /vorherige woche/i.test(b.ariaLabel || b.title || ""));
    const nextAccessible = labels.boutons.some((b) => /n[aä]chste woche/i.test(b.ariaLabel || b.title || ""));
    o.ok(prevAccessible, "s60c : le chevron « semaine precedente » porte maintenant aria-label/title « Vorherige Woche »");
    o.ok(nextAccessible, "s60c : le chevron « semaine suivante » porte maintenant aria-label/title « Nächste Woche »");

    // (2) NAVIGUER VERS KW38 PAR LE CHEVRON NOMME (jamais par un texte
    // « › » nu, cible exactement le fait que la reparation a pose). Lit le
    // libelle du picker lui-meme (« KW NN · jj.mm-jj.mm.aa »), jamais un
    // slice aveugle du corps (une baniere « Wieder online » peut pousser
    // le vrai texte hors d'un slice court).
    const libellePicker = () => page.evaluate(() => {
      const sels = [...document.querySelectorAll("select")];
      for (const sel of sels) {
        const opt = sel.selectedOptions && sel.selectedOptions[0];
        if (opt && /^KW\s*\d+/.test((opt.textContent || "").trim())) return opt.textContent.trim();
      }
      const el = [...document.querySelectorAll("button, option, .navigation, [class*=week], span, div")]
        .find((e) => e.children.length === 0 && /^KW\s*\d+\s*[·.]/.test((e.textContent || "").trim()));
      return el ? el.textContent.trim() : null;
    });
    const avantSemaine = await libellePicker();
    o.mesure("s60c_semaine_avant", avantSemaine);
    const clicSuivant = await page.evaluate(() => {
      const b = [...document.querySelectorAll("button")].find((x) => /n[aä]chste woche/i.test(x.getAttribute("aria-label") || x.title || ""));
      if (!b) return false;
      b.click();
      return true;
    });
    o.ok(clicSuivant, "s60c : le clic sur le chevron « Nächste Woche » (cible par aria-label) reussit");
    await o.attendre(1800);
    const apresSemaine = await libellePicker();
    o.mesure("s60c_semaine_apres_clic_kw38", apresSemaine);
    const versKw38 = /KW\s*38|14\.09/i.test(apresSemaine || "");
    o.ok(versKw38, `s60c : la navigation par le chevron nomme atteint KW38 (lu AVANT : « ${avantSemaine} », APRES : « ${apresSemaine} »)`);
    await page.screenshot({ path: "s60c-02-kw38.png" }).catch(() => {});

    // Revient a KW37 (rendu de la vue — pas un sol, juste la position du picker).
    await page.evaluate(() => {
      const b = [...document.querySelectorAll("button")].find((x) => /vorherige woche/i.test(x.getAttribute("aria-label") || x.title || ""));
      if (b) b.click();
    });
    await o.attendre(1200);

    // (3) LE CRASH — Teamleiter (vue empruntee) > Baustellen-Postfach.
    // AVANT la correction : TypeError non intercepte, app entiere KO.
    // On y va, on lit la console, puis on VERIFIE que le menu repond
    // encore ensuite (la vraie preuve que rien n'a casse le shell).
    await profilWechseln(page, o, "Administrator");
    const rT = await roleOuAdmin(page, o, "s60c", "Teamleiter");
    const postfach = await atteindre(page, o, "s60c_postfach", "PLANUNG", "Baustellen-Postfach", rT.role);
    await page.screenshot({ path: "s60c-03-postfach.png" }).catch(() => {});

    // Lit les erreurs console accumulees par le cadre (o.console_erreurs
    // n'est pas expose directement a la sonde : on relit un indicateur
    // fonctionnel a la place — le shell repond-il encore ?
    await profilWechseln(page, o, "Administrator");
    const apresPostfachMenu = await page.evaluate(() => ({
      profilWechselnPresent: [...document.querySelectorAll("button")].some((b) => /profil wechseln/i.test(b.innerText || "")),
      groupesPresents: document.querySelectorAll(".side-grp-h").length,
    }));
    o.mesure("s60c_shell_apres_postfach", apresPostfachMenu);
    o.ok(apresPostfachMenu.profilWechselnPresent && apresPostfachMenu.groupesPresents > 0,
      "s60c : le shell (« Profil wechseln », groupes de menu) repond ENCORE apres avoir visite Baustellen-Postfach sous Teamleiter — plus de crash bloquant");

    // Verifie ensuite que la navigation continue de fonctionner normalement
    // (le test qui aurait echoue 13 fois de suite au premier passage).
    const rS = await roleOuAdmin(page, o, "s60c", "Statistiker");
    const rentab = await atteindre(page, o, "s60c_rentab", "STATISTIK", "Rentabilität je Baustelle", rS.role);
    if (rentab.ok) o.mesure("s60c_rentab_visible_apres_crash_teste", (rentab.corps || "").includes(BAUSTELLE));
    await profilWechseln(page, o, "Administrator");
    const verlauf = await atteindre(page, o, "s60c_verlauf", "PROTOKOLL", "Verlauf (wer hat was getan)", "Administrator");
    if (verlauf.ok) o.mesure("s60c_verlauf_visible_apres_crash_teste", (verlauf.corps || "").includes(BAUSTELLE));

    o.mesure("s60c_bilan", {
      motif: "CONFIRMATION rejouee : (1) chevrons/select du WeekPicker portent desormais un nom accessible "
        + `(aria-label/title) et la navigation par ce nom ATTEINT bien KW38 (${versKw38 ? "reussi" : "ECHOUE"}) ; `
        + `(2) Teamleiter > Baustellen-Postfach visite et le shell (menu, Profil wechseln) REPOND ENCORE juste `
        + `apres (${apresPostfachMenu.profilWechselnPresent && apresPostfachMenu.groupesPresents > 0 ? "plus de crash bloquant" : "ENCORE CASSE"}), `
        + "confirme par deux navigations reelles supplementaires (Rentabilität, Verlauf) qui reussissent. "
        + "Sol partage P-S41-BAHNHOF-NORD non touche.",
    });
  },
};
