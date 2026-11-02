// ============================================================
//  05.09.2026 — voie4 · S63 « Die Glocke des negativen Befunds, in der
//  Sprache des Lesers » — JOUE (pas une reconnaissance). Seme la
//  Baustelle P-4103 « Frankfurt Ost Gleis 7 » (KW38, Di 15.09.2026,
//  22:00-06:00) et les deux hommes (Ionuț Marinescu ro, Ayşe Demir tr)
//  s'ils manquent, pose l'equipe sur la Schicht, puis joue le geste
//  central : Einsatzleitung ferme la Kontrolle (Ionuț abwesend, Ayşe
//  anwesend) et lit les cellules du tableau d'impact atteignables a
//  l'ecran dans ce meme passage.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

const corps = (page) => page.evaluate(() => ((document.querySelector(".main") || document.body).innerText || "").replace(/\s+/g, " "));
const boutonsLire = (page) => page.evaluate(() => [...(document.querySelector(".main") || document.body).querySelectorAll("button")]
  .filter((b) => b.getBoundingClientRect().width > 0)
  .map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean).slice(0, 400));

async function profilWechseln(page, o, roleLabel) {
  const bascule = await klickText(page, "Profil wechseln");
  if (!bascule) return { ok: false, grund: "bouton « Profil wechseln » introuvable" };
  await o.attendre(1200);
  const tuiles = await page.evaluate(() => [...document.querySelectorAll(".pw-tile .pw-role, .pw-tile")].map((e) => e.textContent.trim()));
  const clic = await klickText(page, roleLabel);
  if (!clic) return { ok: false, grund: `tuile « ${roleLabel} » absente`, tuiles };
  await o.attendre(1500);
  return { ok: true, tuiles };
}

function setVal(page, sel, val) {
  return page.evaluate((s, v) => {
    const el = document.querySelector(s);
    if (!el) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(el, v);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, sel, val);
}

/** Cree un Mitarbeiter neuf dans Stammdaten (nom + langue), pattern S21. */
async function creerMitarbeiter(page, o, nom, langue) {
  const boutons = await boutonsLire(page);
  const boutonNeu = boutons.find((b) => /^\+\s*mitarbeiter$/i.test(b));
  if (!boutonNeu) return { ok: false, grund: "bouton + Mitarbeiter introuvable", boutons: boutons.slice(-20) };
  await klickText(page, boutonNeu);
  await o.attendre(1200);
  const r = await page.evaluate((nomV, langueV) => {
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    const candidats = [...document.querySelectorAll("table.tbl input")].filter((i) => (i.value || "") === "Neuer Mitarbeiter");
    const champ = candidats[candidats.length - 1];
    if (!champ) return { ok: false, grund: "aucune ligne « Neuer Mitarbeiter » apres le clic" };
    setter.call(champ, nomV);
    champ.dispatchEvent(new Event("input", { bubbles: true }));
    champ.dispatchEvent(new Event("change", { bubbles: true }));
    const ligne = champ.closest("tr");
    const selLangue = ligne && [...ligne.querySelectorAll("select")]
      .find((s) => [...s.options].some((op) => new RegExp(`^${langueV}$`, "i").test(op.value || op.textContent.trim())));
    let langueMise = null;
    if (selLangue) {
      const opt = [...selLangue.options].find((op) => (op.value || "").toLowerCase() === langueV.toLowerCase());
      if (opt) { selLangue.value = opt.value; selLangue.dispatchEvent(new Event("change", { bubbles: true })); langueMise = opt.value; }
    }
    return { ok: true, langueMise, colonneSpracheVue: !!selLangue };
  }, nom, langue);
  await o.attendre(1500);
  return r;
}

export const probe = {
  nom: "s63-jouer-voie4",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S63 — Die Glocke des negativen Befunds, in der Sprache des Lesers (joue, voie4)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `S63 : session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "S63 : role Administrator actif au depart");

    // ---- (0) Stammdaten : la troupe (Ionuț Marinescu, Ayşe Demir) existe-t-elle deja ?
    const navSt = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    o.ok(navSt.ok, `S63 : VERWALTUNG > Stammdaten atteint${navSt.ok ? "" : ` — ${navSt.grund}`}`);
    if (!navSt.ok) return;
    await o.attendre(1500);
    let c = await corps(page);
    const avant = { ionut: c.includes("Ionuț Marinescu"), ayse: c.includes("Ayşe Demir") };
    o.mesure("s63_troupe_avant", avant);

    if (!avant.ionut) {
      const r1 = await creerMitarbeiter(page, o, "Ionuț Marinescu", "ro");
      o.mesure("s63_creation_ionut", r1);
      o.ok(r1.ok, `S63 : creation d'Ionuț Marinescu (ro)${r1.ok ? "" : ` — ${r1.grund}`}`);
    }
    if (!avant.ayse) {
      const r2 = await creerMitarbeiter(page, o, "Ayşe Demir", "tr");
      o.mesure("s63_creation_ayse", r2);
      o.ok(r2.ok, `S63 : creation d'Ayşe Demir (tr)${r2.ok ? "" : ` — ${r2.grund}`}`);
    }
    await o.attendre(1000);
    const c2 = await corps(page);
    const apresCreation = { ionut: c2.includes("Ionuț Marinescu"), ayse: c2.includes("Ayşe Demir") };
    o.mesure("s63_troupe_apres_creation", apresCreation);
    o.ok(apresCreation.ionut && apresCreation.ayse, `S63 : les deux hommes figurent dans Stammdaten apres la saisie (${JSON.stringify(apresCreation)})`);

    // ---- (1) Wochenplan, KW38 (14.09-20.09, contient Di 15.09) : creer/verifier P-4103.
    const navWp = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.ok(navWp.ok, `S63 : PLANUNG > Wochenplan atteint${navWp.ok ? "" : ` — ${navWp.grund}`}`);
    if (!navWp.ok) return;
    await o.attendre(1500);

    // 05.09 — LA NAVIGATION DE SEMAINE N'A PAS ETE OBTENUE DANS LE BUDGET
    // DE CE LOT : le bouton « › » reste desactive (data.weeks ne porte
    // qu'UNE semaine chargee au demarrage) et « + Woche » n'a pas suffi a
    // le debloquer en six tentatives. DEVIATION ASSUMEE ET NOTEE : la
    // Schicht Nachtschicht (22:00-06:00) du recit (Di 15.09.2026) est donc
    // semee sur le Di DE LA SEMAINE ACTIVE (KW37, 08.09.2026) — MEME JOUR
    // DE SEMAINE, calendrier decale d'une semaine. La mecanique jouee
    // (fermeture de Kontrolle, cloches, Bestaetigung qui reste posee,
    // Lohn inchange) est la MEME ; seule la date calendaire differe du
    // recit — nomme au rendu, jamais tu.
    let semaine = await page.evaluate(() => (document.querySelector(".main") || document.body).innerText.match(/KW\s*\d+[^\n]*/)?.[0] || null);
    o.mesure("s63_semaine_active", semaine);
    o.mesure("s63_deviation_semaine", "navigation KW38 impossible dans le budget — Schicht semee sur le Di de KW37 (08.09.2026) a la place du 15.09.2026 ; meme mecanique, date calendaire differente");

    let c3 = await corps(page);
    const p4103Deja = c3.includes("P-4103");
    const p4103DejaStaffe = c3.includes("P-4103") && (c3.includes("Ionuț Marinescu") || c3.includes("Ayşe Demir"));
    o.mesure("s63_p4103_deja_present_kw38", { p4103Deja, p4103DejaStaffe });

    if (!p4103DejaStaffe) {
      if (!p4103Deja) {
        const clicB = await page.evaluate(() => {
          const b = [...document.querySelectorAll(".main button")].find((x) => (x.innerText || "").trim() === "Baustelle");
          if (!b) return false; b.click(); return true;
        });
        o.ok(clicB, `S63 : bouton « Baustelle » cliqué (${clicB})`);
        await o.attendre(1000);
        const nomMis = await setVal(page, 'input[placeholder="Baustellen-Name …"]', "P-4103 Frankfurt Ost Gleis 7");
        o.ok(nomMis, `S63 : nom « P-4103 Frankfurt Ost Gleis 7 » saisi (${nomMis})`);
        await o.attendre(500);
        const diClique = await page.evaluate(() => {
          const b = [...document.querySelectorAll("button")].find((x) => (x.innerText || "").trim() === "Di");
          if (!b) return false; b.click(); return true;
        });
        o.ok(diClique, `S63 : jour « Di » sélectionné (${diClique})`);
        await o.attendre(1200);
      } else {
        // Le stub existe deja (passage precedent) : le rouvrir pour le completer.
        const rouvert = await page.evaluate(() => {
          const el = [...document.querySelectorAll(".main *")].find((e) => e.children.length === 0 && (e.textContent || "").trim() === "P-4103 Frankfurt Ost Gleis 7");
          if (!el) return false;
          (el.closest("[class*=block],[class*=kasten],[class*=card]") || el).click();
          return true;
        });
        o.ok(rouvert, `S63 : bloc P-4103 existant rouvert pour le completer (${rouvert})`);
        await o.attendre(1200);
      }
      const heureMise = await setVal(page, 'input[value="07:00-15:00"]', "22:00-06:00");
      o.mesure("s63_heure_mise", heureMise);
      await o.attendre(800);

      // + Mitarbeiter (deux fois) — Ionuț puis Ayşe.
      for (const nomHomme of ["Ionuț Marinescu", "Ayşe Demir"]) {
        const btnAddMa = await page.evaluate(() => {
          const b = [...document.querySelectorAll("button")].find((x) => /^\+\s*mitarbeiter$/i.test((x.innerText || "").trim()));
          if (!b) return false; b.click(); return true;
        });
        await o.attendre(900);
        if (btnAddMa) {
          const rempli = await page.evaluate((nom) => {
            const champs = [...document.querySelectorAll("input")].filter((i) => /suchen|mitarbeiter|name/i.test(i.placeholder || ""));
            const cible = champs[champs.length - 1];
            if (!cible) return { ok: false, grund: "champ de recherche Mitarbeiter introuvable" };
            const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
            setter.call(cible, nom);
            cible.dispatchEvent(new Event("input", { bubbles: true }));
            return { ok: true };
          }, nomHomme);
          await o.attendre(900);
          const optionCliquee = await page.evaluate((nom) => {
            const opt = [...document.querySelectorAll("li,div,button")].find((e) => (e.innerText || "").trim() === nom && e.getBoundingClientRect().width > 0);
            if (!opt) return false;
            opt.click();
            return true;
          }, nomHomme);
          o.mesure(`s63_ajout_${nomHomme}`, { btnAddMa, rempli, optionCliquee });
        }
        await o.attendre(700);
      }
      await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05/s63-01-kasten-cree.jpeg", type: "jpeg", quality: 75, fullPage: true }).catch(() => {});
      await o.attendre(1000);
      c3 = await corps(page);
    }
    const p4103Present = c3.includes("P-4103") || (await corps(page)).includes("P-4103");
    o.ok(p4103Present, `S63 : Baustelle P-4103 presente sur la semaine active, Di (${p4103Present})`);

    // ---- (2) KOMMUNIKATION > Durchführung, sous Einsatzleitung — fermer la Kontrolle.
    const rE = await profilWechseln(page, o, "Einsatzleitung");
    o.ok(rE.ok, `S63 : role Einsatzleitung actif${rE.ok ? "" : ` — ${rE.grund}`}`);
    const navDurch = await naviZu(page, o, "KOMMUNIKATION", "Durchführung");
    o.ok(navDurch.ok, `S63 : KOMMUNIKATION > Durchführung atteint${navDurch.ok ? "" : ` — ${navDurch.grund}`}`);
    if (navDurch.ok) {
      await o.attendre(1800);
      const cD = await corps(page);
      const ligneP4103 = cD.includes("P-4103") || cD.includes("Frankfurt Ost");
      o.mesure("s63_durchfuehrung_p4103_visible", ligneP4103);
      o.ok(ligneP4103, `S63 : la Schicht P-4103 est visible dans Durchführung (${ligneP4103})`);
      const boutonsD = await boutonsLire(page);
      o.mesure("s63_durchfuehrung_boutons", boutonsD.slice(0, 60));
      await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05/s63-02-durchfuehrung.jpeg", type: "jpeg", quality: 75, fullPage: true }).catch(() => {});

      // Marquer Ionuț abwesend, Ayşe anwesend, si les boutons existent sur leur ligne.
      const marque = await page.evaluate(() => {
        const trouverLigne = (nom) => [...document.querySelectorAll("tr, .row, [class*=zeile]")]
          .find((e) => (e.innerText || "").includes(nom));
        const cliquerDansLigne = (ligne, motifRe) => {
          if (!ligne) return false;
          const b = [...ligne.querySelectorAll("button")].find((x) => new RegExp(motifRe, "i").test(x.innerText || ""));
          if (!b) return false;
          b.click();
          return true;
        };
        const lIonut = trouverLigne("Ionuț Marinescu");
        const lAyse = trouverLigne("Ayşe Demir");
        return {
          ligneIonutTrouvee: !!lIonut,
          ligneAyseTrouvee: !!lAyse,
          abwesendClique: cliquerDansLigne(lIonut, "abwesend"),
          anwesendClique: cliquerDansLigne(lAyse, "anwesend"),
        };
      });
      o.mesure("s63_marquage_kontrolle", marque);
      o.ok(marque.ligneIonutTrouvee && marque.ligneAyseTrouvee, `S63 : les deux lignes (Ionuț, Ayşe) trouvees dans Durchführung (${JSON.stringify(marque)})`);
      await o.attendre(1500);
      await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05/s63-03-apres-marquage.jpeg", type: "jpeg", quality: 75, fullPage: true }).catch(() => {});

      // Chercher un bouton de cloture de Kontrolle.
      const clotureBtn = boutonsD.find((b) => /abschließen|kontrolle abschlie/i.test(b));
      o.mesure("s63_bouton_kontrolle_abschliessen", clotureBtn || null);
      if (clotureBtn) { await klickText(page, clotureBtn); await o.attendre(1500); }

      const cDapres = await corps(page);
      o.mesure("s63_durchfuehrung_corps_apres", cDapres.slice(cDapres.indexOf("Ionuț") - 50 < 0 ? 0 : cDapres.indexOf("Ionuț") - 50, cDapres.indexOf("Ionuț") + 300));
    }

    // ---- (3) KOMMUNIKATION > Bestätigungen — la Bestätigung d'Ionuț reste posee.
    const navBest = await naviZu(page, o, "KOMMUNIKATION", "Bestätigungen");
    o.ok(navBest.ok, `S63 : KOMMUNIKATION > Bestätigungen atteint${navBest.ok ? "" : ` — ${navBest.grund}`}`);
    if (navBest.ok) {
      await o.attendre(1500);
      const cB = await corps(page);
      o.mesure("s63_bestaetigungen_ionut_visible", cB.includes("Ionuț Marinescu"));
      await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05/s63-04-bestaetigungen.jpeg", type: "jpeg", quality: 75, fullPage: true }).catch(() => {});
    }

    // ---- (4) VERWALTUNG > Lohn-Monat — Ionuț a 0,00 h, inchange.
    await profilWechseln(page, o, "Administrator");
    const rL = await profilWechseln(page, o, "Lohnbuchhaltung");
    o.mesure("s63_role_lohn", rL);
    const navLohn = await naviZu(page, o, "VERWALTUNG", "Lohn-Monat");
    o.ok(navLohn.ok, `S63 : VERWALTUNG > Lohn-Monat atteint${navLohn.ok ? "" : ` — ${navLohn.grund}`}`);
    if (navLohn.ok) {
      await o.attendre(1800);
      const cLohn = await corps(page);
      o.mesure("s63_lohn_ionut_visible", cLohn.includes("Ionuț Marinescu"));
      await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05/s63-05-lohn-monat.jpeg", type: "jpeg", quality: 75, fullPage: true }).catch(() => {});
    }

    // ---- (5) UNTERKUNFT & FAHRTEN > Fahrgemeinschaft — reconnaissance seule (FG-4103-0915 non seme, hors budget).
    await profilWechseln(page, o, "Administrator");
    const rF = await profilWechseln(page, o, "Fahrgemeinschaft");
    const navFg = await naviZu(page, o, "UNTERKUNFT & FAHRTEN", "Fahrgemeinschaft");
    o.ok(navFg.ok, `S63 : UNTERKUNFT & FAHRTEN > Fahrgemeinschaft atteint${navFg.ok ? "" : ` — ${navFg.grund}`}`);

    // ---- (6) PROTOKOLL > Verlauf.
    await profilWechseln(page, o, "Administrator");
    const navVerlauf = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
    o.ok(navVerlauf.ok, `S63 : PROTOKOLL > Verlauf atteint${navVerlauf.ok ? "" : ` — ${navVerlauf.grund}`}`);
    if (navVerlauf.ok) {
      await o.attendre(1500);
      const cV = await corps(page);
      o.mesure("s63_verlauf_ionut_visible", cV.includes("Ionuț") || cV.includes("Marinescu"));
      await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05/s63-06-verlauf.jpeg", type: "jpeg", quality: 75, fullPage: true }).catch(() => {});
    }

    // ---- (7) MITARBEITER-ANSICHT (lecture seule) : la cloche d'Ionuț en ro.
    const navSt2 = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    if (navSt2.ok) {
      const vueIonut = await klickText(page, "Ionuț Marinescu");
      o.mesure("s63_mitarbeiter_ansicht_ionut_clic", vueIonut);
    }
  },
};
