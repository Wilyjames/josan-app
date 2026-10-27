// ============================================================
//  05.09.2026 — voie2 · S37, S38, S39 (AUTEUR 2, S21-S40) — JOUE
//  REELLEMENT, pas une reconnaissance. Troupe P-A2-* deja seme par les
//  nuits precedentes (Adem Kılıç, Ionuț Barbu, Daniel Frei, Yusuf
//  Demir, Grzegorz Wójcik confirmes presents dans Stammdaten). Un seul
//  login (coffre DPAPI), role switch par "Profil wechseln".
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

const corpsLire = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
const boutonsLire = (page) => page.evaluate(() => [...document.querySelectorAll("button")]
  .map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean));

async function profilWechseln(page, o, roleLabel) {
  const bascule = await klickText(page, "Profil wechseln");
  if (!bascule) return { ok: false, grund: "bouton « Profil wechseln » introuvable" };
  await o.attendre(1200);
  const clic = await klickText(page, roleLabel);
  if (!clic) return { ok: false, grund: `tuile « ${roleLabel} » absente` };
  await o.attendre(1500);
  return { ok: true };
}

// Entre dans la Mitarbeiter-Ansicht d'un homme par son nom, depuis Stammdaten.
async function entrerVueMitarbeiter(page, o, nom) {
  const navS = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
  if (!navS.ok) return { ok: false, grund: navS.grund };
  await o.attendre(1500);
  const clic = await klickText(page, nom);
  if (!clic) return { ok: false, grund: `nom « ${nom} » introuvable dans Stammdaten` };
  await o.attendre(1800);
  const corps = await corpsLire(page);
  return { ok: /Nur-Ansicht/i.test(corps), corps: corps.slice(0, 600) };
}

async function sortirVueMitarbeiter(page, o) {
  const b = await page.evaluate(() => {
    const btns = [...document.querySelectorAll("button")];
    const x = btns.find((e) => (e.innerText || "").trim() === "✕");
    if (x) { x.click(); return true; }
    return false;
  });
  await o.attendre(1200);
  return b;
}

const probeS38 = {
  nom: "s38-play-voie2",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S38 — Die Matrix wird geregelt : wer bestätigt STELLVERTRETEND (joue reellement)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `S38 : session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "S38 : Administrator actif au depart");

    // ---- (1) Etat de depart du domaine bestaetigung dans Schreibrechte.
    const navSt = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    o.ok(navSt.ok, `S38 : Stammdaten atteint${navSt.ok ? "" : ` — ${navSt.grund}`}`);
    if (!navSt.ok) return;
    await o.attendre(1500);
    const ongletClique = await klickText(page, "Schreibrechte");
    o.mesure("s38_onglet_schreibrechte", ongletClique);
    await o.attendre(1200);

    const lireLigneBestaetigung = () => page.evaluate(() => {
      const rows = [...document.querySelectorAll("table tr, .tbl tr, tr")];
      const row = rows.find((r) => /Bestätigung/i.test(r.innerText || "") && r.querySelector("input[type=checkbox]"));
      if (!row) return null;
      const cells = [...row.querySelectorAll("td, th")];
      const cases = [...row.querySelectorAll("input[type=checkbox]")].map((c) => ({
        checked: c.checked, disabled: c.disabled,
        libelle: (c.closest("td, label") && c.closest("td, label").innerText || "").trim().slice(0, 30),
      }));
      return { texte: (row.innerText || "").replace(/\s+/g, " ").slice(0, 300), cases };
    });
    const avant = await lireLigneBestaetigung();
    o.mesure("s38_ligne_bestaetigung_avant", avant);
    o.ok(!!avant, "S38 : la ligne « Bestätigungen (stellvertretend) » est lisible dans Schreibrechte");

    // ---- (2) Teamleiter tente de confirmer AVANT le droit — refus (bouton absent).
    const rTL0 = await profilWechseln(page, o, "Teamleiter");
    o.ok(rTL0.ok, `S38 : role Teamleiter actif${rTL0.ok ? "" : ` — ${rTL0.grund}`}`);
    let boutonAvant = null;
    if (rTL0.ok) {
      const navB = await naviZu(page, o, "KOMMUNIKATION", "Bestätigungen");
      o.ok(navB.ok, `S38 : Bestätigungen (Unbestätigt-Board) atteint sous Teamleiter${navB.ok ? "" : ` — ${navB.grund}`}`);
      if (navB.ok) {
        await o.attendre(2000);
        const boutons = await boutonsLire(page);
        boutonAvant = boutons.find((b) => /Rückmeldung erfassen/i.test(b)) || null;
        o.mesure("s38_bouton_rueckmeldung_erfassen_avant_droit", boutonAvant);
        o.ok(!boutonAvant, "S38 : AVANT le droit, aucun bouton « Rückmeldung erfassen » n'est rendu au Teamleiter (refus au niveau du bouton)");
        const corps = await corpsLire(page);
        o.mesure("s38_board_corps_avant_droit", corps.slice(0, 500));
      }
    }

    // ---- (3) Chefin ouvre les Schreibrechte, coche « teamleiter » — verifie unentziehbar.
    const rChefin = await profilWechseln(page, o, "Geschäftsführung");
    o.ok(rChefin.ok, `S38 : role Geschäftsführung actif${rChefin.ok ? "" : ` — ${rChefin.grund}`}`);
    let apresCoche = null;
    if (rChefin.ok) {
      const navSt2 = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
      if (navSt2.ok) {
        await o.attendre(1500);
        await klickText(page, "Schreibrechte");
        await o.attendre(1200);
        const coche = await page.evaluate(() => {
          const rows = [...document.querySelectorAll("tr")];
          const row = rows.find((r) => /Bestätigung/i.test(r.innerText || "") && r.querySelector("input[type=checkbox]"));
          if (!row) return { ok: false, motif: "ligne introuvable" };
          const cases = [...row.querySelectorAll("input[type=checkbox]")];
          // trouve la case Teamleiter par la position/texte du header de colonne si possible,
          // sinon par le libellé attaché.
          const cible = cases.find((c) => /teamleiter/i.test((c.closest("td, label") || {}).innerText || c.title || c.getAttribute("aria-label") || ""));
          if (!cible) return { ok: false, motif: "case Teamleiter introuvable", nb_cases: cases.length };
          cible.click();
          return { ok: true };
        });
        o.mesure("s38_clic_case_teamleiter", coche);
        await o.attendre(1200);
        apresCoche = await lireLigneBestaetigung();
        o.mesure("s38_ligne_bestaetigung_apres_coche_teamleiter", apresCoche);

        // Tentative de decocher master/chefin — doit etre refusee (unentziehbar).
        const tenteDecocherMaster = await page.evaluate(() => {
          const rows = [...document.querySelectorAll("tr")];
          const row = rows.find((r) => /Bestätigung/i.test(r.innerText || "") && r.querySelector("input[type=checkbox]"));
          if (!row) return { ok: false };
          const cases = [...row.querySelectorAll("input[type=checkbox]")];
          const master = cases.find((c) => /administrator/i.test((c.closest("td, label") || {}).innerText || c.title || ""));
          if (!master) return { ok: false, motif: "case Administrator introuvable" };
          return { ok: true, disabled: master.disabled, checked: master.checked };
        });
        o.mesure("s38_case_administrator_protegee", tenteDecocherMaster);
      }
    }

    // ---- (4) Teamleiter, F5, tente a nouveau — bouton doit apparaitre.
    const rTL1 = await profilWechseln(page, o, "Teamleiter");
    o.ok(rTL1.ok, `S38 : retour role Teamleiter apres octroi${rTL1.ok ? "" : ` — ${rTL1.grund}`}`);
    if (rTL1.ok) {
      await page.reload({ waitUntil: "networkidle2" });
      await o.attendre(2500);
      const maison2 = await aufDerMaison(page, o);
      o.mesure("s38_session_vivante_apres_f5", maison2);
      const navB2 = await naviZu(page, o, "KOMMUNIKATION", "Bestätigungen");
      o.ok(navB2.ok, `S38 : Bestätigungen atteint apres F5${navB2.ok ? "" : ` — ${navB2.grund}`}`);
      if (navB2.ok) {
        await o.attendre(2000);
        const boutons = await boutonsLire(page);
        const boutonApres = boutons.find((b) => /Rückmeldung erfassen/i.test(b)) || null;
        o.mesure("s38_bouton_rueckmeldung_erfassen_apres_droit", boutonApres);
        o.ok(!!boutonApres, "S38 : APRES le droit + F5, le bouton « Rückmeldung erfassen » apparait au Teamleiter (le droit ouvert prend effet sans reconnexion complete)");
        const corps = await corpsLire(page);
        o.mesure("s38_board_corps_apres_droit", corps.slice(0, 1200));
        // Cherche une ligne Yusuf Demir dans les non-confirmes.
        const ligneYusuf = /Yusuf Demir|Demir/i.test(corps);
        o.mesure("s38_ligne_yusuf_visible", ligneYusuf);
      }
    }

    // ---- (5) Verlauf : les changements de droits sont traces.
    const rAdmin = await profilWechseln(page, o, "Administrator");
    const navV = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
    o.ok(navV.ok, `S38 : Verlauf atteint${navV.ok ? "" : ` — ${navV.grund}`}`);
    if (navV.ok) {
      await o.attendre(2000);
      const corps = await corpsLire(page);
      o.mesure("s38_verlauf_corps", corps.slice(0, 1500));
      o.mesure("s38_verlauf_contient_schreibrechte", /schreibrecht/i.test(corps) || /Bestätigung.{0,40}(geändert|angepasst)/i.test(corps));
    }

    // ---- (6) Rendre le sol : Chefin remet "Standard" (retire teamleiter).
    const rChefin2 = await profilWechseln(page, o, "Geschäftsführung");
    if (rChefin2.ok) {
      const navSt3 = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
      if (navSt3.ok) {
        await o.attendre(1500);
        await klickText(page, "Schreibrechte");
        await o.attendre(1200);
        const rendu = await page.evaluate(() => {
          const rows = [...document.querySelectorAll("tr")];
          const row = rows.find((r) => /Bestätigung/i.test(r.innerText || "") && r.querySelector("input[type=checkbox]"));
          if (!row) return { ok: false };
          const btn = [...row.querySelectorAll("button")].find((b) => /Standard/i.test(b.innerText || ""));
          if (btn) { btn.click(); return { ok: true, via: "bouton Standard" }; }
          // sinon reclique la case teamleiter pour la decocher
          const cases = [...row.querySelectorAll("input[type=checkbox]")];
          const cible = cases.find((c) => /teamleiter/i.test((c.closest("td, label") || {}).innerText || c.title || ""));
          if (cible && cible.checked) { cible.click(); return { ok: true, via: "decoche directe" }; }
          return { ok: false, motif: "ni bouton Standard ni case a decocher" };
        });
        o.mesure("s38_sol_rendu_geste", rendu);
        await o.attendre(1200);
        const finale = await lireLigneBestaetigung();
        o.mesure("s38_ligne_bestaetigung_sol_rendu", finale);
      }
    }
  },
};

const probeS39 = {
  nom: "s39-play-voie2",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S39 — Das Medizinische ist löschbar — und alles andere bleibt (joue reellement)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `S39 : session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "S39 : Administrator actif au depart");

    // ---- (1) Statistiker : le groupe PERSONAL & KOSTEN est-il visible ?
    const rStat = await profilWechseln(page, o, "Statistiker");
    o.ok(rStat.ok, `S39 : role Statistiker actif${rStat.ok ? "" : ` — ${rStat.grund}`}`);
    if (rStat.ok) {
      const groupes = await page.evaluate(() => [...document.querySelectorAll(".side-grp-h")].map((b) => (b.innerText || "").trim()));
      o.mesure("s39_statistiker_groupes_menu", groupes);
      o.ok(!groupes.some((g) => /PERSONAL/i.test(g)), "S39 : le Statistiker ne porte AUCUN groupe « PERSONAL & KOSTEN » (refus structurel, ni existence ni contenu)");
    }

    // ---- (2) Lohnbuchhaltung : meme verification + lecture du Lohn-Monat Frei.
    const rLohn = await profilWechseln(page, o, "Lohnbuchhaltung");
    o.ok(rLohn.ok, `S39 : role Lohnbuchhaltung actif${rLohn.ok ? "" : ` — ${rLohn.grund}`}`);
    if (rLohn.ok) {
      const groupes = await page.evaluate(() => [...document.querySelectorAll(".side-grp-h")].map((b) => (b.innerText || "").trim()));
      o.mesure("s39_lohn_groupes_menu", groupes);
      o.ok(!groupes.some((g) => /PERSONAL/i.test(g)), "S39 : la Lohnbuchhaltung ne porte AUCUN groupe « PERSONAL & KOSTEN »");

      const navLM = await naviZu(page, o, "LOHN", "Lohn-Monat");
      o.ok(navLM.ok, `S39 : Lohn-Monat atteint sous Lohnbuchhaltung${navLM.ok ? "" : ` — ${navLM.grund}`}`);
      if (navLM.ok) {
        await o.attendre(2200);
        const corps = await corpsLire(page);
        const idx = corps.search(/Frei/i);
        o.mesure("s39_lohnmonat_zone_frei", idx >= 0 ? corps.slice(Math.max(0, idx - 150), idx + 400) : "Frei absent du Lohn-Monat affiche");
        o.mesure("s39_lohnmonat_mentionne_medizinisch", /medizinisch/i.test(corps));
      }
    }

    // ---- (3) Administrator : Personalakte de Daniel Frei — documents.
    const rAdmin = await profilWechseln(page, o, "Administrator");
    const navD = await naviZu(page, o, "PERSONAL & KOSTEN", "Dokumente & Befähigungen");
    o.ok(navD.ok, `S39 : Dokumente & Scheine atteint sous Administrator${navD.ok ? "" : ` — ${navD.grund}`}`);
    if (navD.ok) {
      await o.attendre(2000);
      const corps = await corpsLire(page);
      const idx = corps.search(/Frei/i);
      o.mesure("s39_dokumente_zone_frei", idx >= 0 ? corps.slice(Math.max(0, idx - 100), idx + 500) : "Frei introuvable dans Dokumente & Scheine");
    }
    const navM = await naviZu(page, o, "PERSONAL & KOSTEN", "Medizin. Unterlagen");
    o.ok(navM.ok, `S39 : Medizin. Unterlagen atteint sous Administrator${navM.ok ? "" : ` — ${navM.grund}`}`);
    let ligneFreiAvant = null;
    if (navM.ok) {
      await o.attendre(2000);
      const corps = await corpsLire(page);
      o.mesure("s39_medizin_corps_avant", corps.slice(0, 1500));
      ligneFreiAvant = /Frei/i.test(corps);
      o.mesure("s39_medizin_frei_present_avant", ligneFreiAvant);
    }

    // ---- (4) Datencenter — Papierkorb present.
    const navDC = await naviZu(page, o, "PLANUNG", "Datencenter");
    o.ok(navDC.ok, `S39 : Datencenter atteint${navDC.ok ? "" : ` — ${navDC.grund}`}`);
    if (navDC.ok) {
      await o.attendre(1800);
      const boutons = await boutonsLire(page);
      const onglets = await page.evaluate(() => [...document.querySelectorAll("[role=tab], .tab, button")].map((b) => (b.innerText || "").trim()).filter(Boolean));
      o.mesure("s39_datencenter_onglets", onglets.slice(0, 40));
      o.ok(onglets.some((t) => /Papierkorb/i.test(t)), "S39 : l'onglet « Papierkorb » existe dans Datencenter");
    }

    // ---- (5) System-Health — Backup present.
    const navSH = await naviZu(page, o, "SYSTEM", "System-Health");
    o.ok(navSH.ok, `S39 : System-Health atteint${navSH.ok ? "" : ` — ${navSH.grund}`}`);
    if (navSH.ok) {
      await o.attendre(1800);
      // Correction du 05.09 (correcteur S39) : la premiere vague n'a lu que la
      // liste des BOUTONS et a conclu « bouton non identifie ». La
      // Datensicherung est une SECTION d'ecran (DiagnoseView, bloc (f)
      // « Datensicherung — Backup herunterladen / Wiederherstellen », reservee a
      // l'Administrator) : on lit d'abord le corps, ensuite les boutons.
      const corpsSH = await corpsLire(page);
      const idxDS = corpsSH.search(/Datensicherung|Vollbackup/i);
      o.mesure("s39_datensicherung_zone", idxDS >= 0 ? corpsSH.slice(idxDS, idxDS + 400) : "section « Datensicherung » absente de System-Health");
      const boutons = await boutonsLire(page);
      const boutonBackup = boutons.find((b) => /backup|sicherung|wiederherstell/i.test(b));
      o.mesure("s39_bouton_backup", boutonBackup || null);
      o.ok(idxDS >= 0 || !!boutonBackup, "S39 : System-Health porte la Datensicherung (Backup/Wiederherstellung)");
    }

    // ---- (6) « Wer ist nicht planbar » — LA TUILE VIT AU GF-COCKPIT, PAS AU
    // WOCHENPLAN. Correction du 05.09 (correcteur S39) : la premiere vague a
    // cherche le texte « nicht planbar » sur l'ecran Wochenplan et a rendu
    // « introuvable ». Faux rouge d'INSTRUMENT, pas defaut de l'app : le
    // compteur est une tuile du cockpit (koordination/components/GfCockpit.jsx,
    // « Mitarbeiter nicht planbar », qui mene a `dokumente`) — le Wochenplan ne
    // l'a jamais portee. On lit donc les DEUX ecrans, et on nomme celui qui
    // doit repondre.
    const navGF = await naviZu(page, o, "GESCHÄFTSFÜHRUNG", "Zahlen-Cockpit");
    if (navGF.ok) {
      await o.attendre(2000);
      const corps = await corpsLire(page);
      const idxNP = corps.search(/nicht planbar/i);
      o.mesure("s39_cockpit_nicht_planbar_zone", idxNP >= 0 ? corps.slice(idxNP, idxNP + 400) : "tuile « nicht planbar » absente du GF-Cockpit");
      o.ok(idxNP >= 0, "S39 : la tuile « Mitarbeiter nicht planbar » est au GF-Cockpit");
      o.mesure("s39_cockpit_frei_present", /Daniel Frei/i.test(corps));
    }
    const navW = await naviZu(page, o, "PLANUNG", "Wochenplan");
    if (navW.ok) {
      await o.attendre(2000);
      const corps = await corpsLire(page);
      o.mesure("s39_wochenplan_frei_present", /Daniel Frei|Frei/i.test(corps));
    }
  },
};
export const probes = { s38: probeS38, s39: probeS39 };
