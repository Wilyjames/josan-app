// ============================================================
//  05.09.2026 — voie5 · S42 PASSAGE DE CONFIRMATION.
//  Seme la position "draussen" manquante (aucune Ausgabe de P-ART-WESTE
//  n'avait jamais ete jouee a l'ecran vers P-S41-BAHNHOF-NORD), puis
//  rejoue le Transfer A->B et la remise partielle, pour verifier la
//  reparation de repository.js (le reliquat va en litige sur A, PAS au
//  Lager).
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { profilWechseln } from "./_s41-42-voie3-gemeinsam.mjs";

const corps = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

async function setSelectByLabel(page, labelSource, optionText) {
  return page.evaluate((labelSrc, optText) => {
    const rx = new RegExp(labelSrc, "i");
    const lbl = [...document.querySelectorAll("label")].find((l) => rx.test((l.innerText || "")));
    if (!lbl) return "label_absent";
    const sel = lbl.querySelector("select");
    if (!sel) return "select_absent";
    const opt = [...sel.options].find((o2) => o2.textContent.trim() === optText || o2.textContent.trim().includes(optText));
    if (!opt) return "option_absente : " + [...sel.options].map((o2) => o2.textContent.trim()).join(" | ").slice(0, 300);
    sel.value = opt.value;
    sel.dispatchEvent(new Event("change", { bubbles: true }));
    return "ok";
  }, labelSource, optionText);
}

async function setInputByLabel(page, labelSource, valeur) {
  return page.evaluate((labelSrc, v) => {
    const rx = new RegExp(labelSrc, "i");
    const lbl = [...document.querySelectorAll("label")].find((l) => rx.test((l.innerText || "")));
    const input = lbl && lbl.querySelector("input");
    if (!input) return "input_absent";
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(input, v);
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
    return "ok";
  }, labelSource, valeur);
}

async function ouvrirFormulaireAusgabe(page, o, nomArtikel) {
  const navQr = await naviZu(page, o, "PLANUNG", "Material-QR");
  o.ok(navQr.ok, `s42 : ecran Material-QR atteint${navQr.ok ? "" : ` — ${navQr.grund}`}`);
  if (!navQr.ok) return false;
  await o.attendre(1200);
  await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => (x.innerText || "").trim() === "📦 Artikel"); if (b) b.click(); });
  await o.attendre(1200);
  const ouvert = await page.evaluate((nom) => {
    const feuille = [...document.querySelectorAll("*")].find((e) => e.children.length === 0 && (e.textContent || "").includes(nom));
    let noeud = feuille;
    for (let i = 0; i < 8 && noeud; i++, noeud = noeud.parentElement) {
      const btn = [...noeud.querySelectorAll("button")].find((b) => /Ausgeben/i.test(b.innerText || ""));
      if (btn) { btn.click(); return true; }
    }
    return false;
  }, nomArtikel);
  o.ok(ouvert, `s42 : la carte ${nomArtikel} se rouvre${ouvert ? "" : " — ABSENTE"}`);
  if (!ouvert) return false;
  await o.attendre(1000);
  const clicStarter = await page.evaluate(() => {
    const b = [...document.querySelectorAll("button")].find((x) => /Materialausgabe starten/i.test(x.innerText || ""));
    if (!b) return false; b.click(); return true;
  });
  o.ok(clicStarter, "s42 : « Materialausgabe starten » se clique");
  await o.attendre(1000);
  return clicStarter;
}

export const probe = {
  nom: "s42-confirmation-voie5",
  braucht: "sitzung",
  origine: "SZENARIEN-100-LAUF/2026-09-05/S42.json + S42.fix.json — passage de confirmation",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "role Administrator actif");

    const roleMat = await profilWechseln(page, o, "Material");
    o.ok(roleMat.ok, `role Material actif${roleMat.ok ? "" : ` — ${roleMat.grund}`}`);
    if (!roleMat.ok) return;

    // (0) baseline Bestand WESTE.
    const navQr0 = await naviZu(page, o, "PLANUNG", "Material-QR");
    let ligneAvant = "ABSENT";
    if (navQr0.ok) {
      await o.attendre(1000);
      await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => (x.innerText || "").trim() === "📦 Artikel"); if (b) b.click(); });
      await o.attendre(1200);
      const c0 = await corps(page);
      const i0 = c0.indexOf("P-ART-WESTE");
      ligneAvant = i0 >= 0 ? c0.slice(i0, i0 + 140) : "ABSENT";
      o.mesure("s42_ligne_weste_avant", ligneAvant);
    }

    // (1) SEME, UNE SEULE FOIS : Ausgabe de 6 P-ART-WESTE vers
    // P-S41-BAHNHOF-NORD — seulement si aucune position "draussen" n'existe
    // deja pour cet article (un passage precedent de cette meme voie a pu
    // deja la creer : ne pas la redoubler).
    const dejaSemee = /draußen/.test(ligneAvant);
    o.mesure("s42_position_draussen_deja_semee", dejaSemee);
    if (dejaSemee) {
      o.ok(true, "s42 (sol) : la position « draussen » de P-ART-WESTE sur P-S41-BAHNHOF-NORD existe deja (semee a un passage precedent de cette voie) — pas reseme");
    } else if (!(await ouvrirFormulaireAusgabe(page, o, "P-ART-WESTE"))) return;
    if (!dejaSemee) {
    await setSelectByLabel(page, "BAUSTELLE", "P-S41-BAHNHOF-NORD");
    await o.attendre(400);
    await setInputByLabel(page, "MENGE", "6");
    await setSelectByLabel(page, "ÜBERGABEART", "Direkt an Mitarbeiter");
    await o.attendre(400);
    const rEmp = await setSelectByLabel(page, "NIMMT ES MIT", "P-MA-KOWALSKI");
    o.mesure("s42_seed_empfaenger", rEmp);
    await o.attendre(400);
    await setSelectByLabel(page, "ZUSTAND", "Einsatzbereit");
    await o.attendre(300);
    // Motif « non planifie » si demande (meme porte que S41).
    const titreBouton1 = await page.evaluate(() => {
      const b = [...document.querySelectorAll("button")].filter((x) => /Ausgabe verbindlich buchen/i.test((x.innerText || "").trim())).pop();
      return b ? b.title : null;
    });
    o.mesure("s42_seed_titre_avant_grund", titreBouton1);
    if (titreBouton1 && /Eingeplanter/.test(titreBouton1)) {
      await setInputByLabel(page, "Warum NICHT ein Eingeplanter", "seed S42 confirmation voie5 — Kowalski n'est pas planifie cette semaine");
      await o.attendre(400);
    }
    const seedSubmit = await page.evaluate(() => {
      const b = [...document.querySelectorAll("button")].filter((x) => /Ausgabe verbindlich buchen/i.test((x.innerText || "").trim())).pop();
      if (!b || b.disabled) return b ? `disabled:${b.title}` : "absent";
      b.click(); return "clique";
    });
    o.mesure("s42_seed_ausgabe_resultat", seedSubmit);
    o.ok(seedSubmit === "clique", `s42 (sol) : l'Ausgabe de 6x P-ART-WESTE vers P-S41-BAHNHOF-NORD/Kowalski se valide (lu: ${seedSubmit})`);
    await o.attendre(2000);

    const cApresSeed = await corps(page);
    const iSeed = cApresSeed.indexOf("P-ART-WESTE");
    o.mesure("s42_ligne_weste_apres_seed", iSeed >= 0 ? cApresSeed.slice(iSeed, iSeed + 140) : "ABSENT");
    }

    // (2) LE TRANSFER A -> B, l'acte central de S42.
    const navQr1 = await naviZu(page, o, "PLANUNG", "Material-QR");
    o.ok(navQr1.ok, `s42 : Material-QR atteint pour le transfert${navQr1.ok ? "" : ` — ${navQr1.grund}`}`);
    if (navQr1.ok) {
      await o.attendre(1200);
      const onglets = await page.evaluate(() => [...document.querySelectorAll("button,[role=tab]")].map((b) => (b.innerText || "").trim()).filter((t) => t && t.length < 40));
      o.mesure("s42_onglets_matverfolgung", onglets);
      // s'assurer d'etre sur l'onglet qui liste "draussen" (par defaut : Übersicht).
      const clicUeb = await page.evaluate(() => {
        const b = [...document.querySelectorAll("button")].find((x) => /^[^a-zA-Z]*Übersicht/i.test((x.innerText || "").trim()));
        if (b) { b.click(); return true; } return false;
      });
      o.mesure("s42_clic_onglet_uebersicht", clicUeb);
      await o.attendre(1200);

      const boutonTransfert = await page.evaluate(() => {
        // cherche un bouton "Transferieren" dans le voisinage du texte P-ART-WESTE.
        const feuilles = [...document.querySelectorAll("*")].filter((e) => e.children.length === 0 && (e.textContent || "").includes("P-ART-WESTE"));
        for (const f of feuilles) {
          let noeud = f;
          for (let i = 0; i < 6 && noeud; i++, noeud = noeud.parentElement) {
            const btn = [...noeud.querySelectorAll("button")].find((b) => /Transferieren/i.test(b.innerText || ""));
            if (btn) { btn.click(); return "clique"; }
          }
        }
        return "absent";
      });
      o.mesure("s42_bouton_transfert", boutonTransfert);
      o.ok(boutonTransfert === "clique", `s42 : le bouton « ⇄ Transferieren » se trouve et se clique pres de P-ART-WESTE (lu: ${boutonTransfert})`);

      if (boutonTransfert === "clique") {
        await o.attendre(1000);
        // Le formulaire de transfert : champs "Ziel-Baustelle" (input+datalist),
        // "Menge" (input), "Empfänger" (select), "Zustand" (select),
        // "Grund (Pflicht)" (input), et conditionnellement
        // "Warum NICHT ein Eingeplanter? (Pflicht)".
        const rZiel = await setInputByLabel(page, "Ziel-Baustelle", "P-S41-BRUECKE-SUED");
        o.ok(rZiel === "ok", `s42 : Ziel-Baustelle « P-S41-BRUECKE-SUED » saisie (lu: ${rZiel})`);
        await o.attendre(400);
        const rMengeT = await setInputByLabel(page, "^Menge$", "6");
        o.mesure("s42_transfer_menge_resultat", rMengeT);
        const rEmpT = await setSelectByLabel(page, "Empfänger", "P-MA-YILMAZ");
        o.mesure("s42_transfer_empfaenger_resultat", rEmpT);
        await o.attendre(500);
        const rGrundT = await setInputByLabel(page, "Grund \\(Pflicht\\)", "Verlegung Regen KW37");
        o.mesure("s42_transfer_grund_resultat", rGrundT);
        await o.attendre(400);
        // motif d'ecart si Yılmaz n'est pas "geplant" sur P-S41-BRUECKE-SUED.
        const rAbwT = await setInputByLabel(page, "Warum NICHT ein Eingeplanter", "Yilmaz n'est pas planifie sur P-S41-BRUECKE-SUED cette semaine — S42 confirmation voie5");
        o.mesure("s42_transfer_abweichung_resultat", rAbwT);

        const clicTransferer = await page.evaluate(() => {
          const b = [...document.querySelectorAll("button")].find((x) => (x.innerText || "").trim() === "Transferieren");
          if (!b) return "absent";
          if (b.disabled) return `disabled`;
          b.click(); return "clique";
        });
        o.mesure("s42_transferer_resultat", clicTransferer);
        o.ok(clicTransferer === "clique", `s42 : le bouton « Transferieren » se clique (lu: ${clicTransferer})`);
        await o.attendre(2000);
      }
    }

    // (3) verifie le Lager (doit rester inchange par le transfert) et B (6).
    const navQr2 = await naviZu(page, o, "PLANUNG", "Material-QR");
    if (navQr2.ok) {
      await o.attendre(1000);
      await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => (x.innerText || "").trim() === "📦 Artikel"); if (b) b.click(); });
      await o.attendre(1200);
      const cApresTransfer = await corps(page);
      const iT = cApresTransfer.indexOf("P-ART-WESTE");
      o.mesure("s42_ligne_weste_apres_transfer", iT >= 0 ? cApresTransfer.slice(iT, iT + 160) : "ABSENT");
    }

    // (4) LA REMISE PARTIELLE — onglet « ✅ Prüfung », accessible sous le
    // role Material lui-meme (les tuiles « Profil wechseln » ne portent
    // aucune tuile nommee « Mitarbeiter » ni individuelle : le role
    // Material/Teamleiter traite la Prüfung, comme le fait Nadja Ritter
    // dans le terrain S42).
    const navQrP = await naviZu(page, o, "PLANUNG", "Material-QR");
    o.ok(navQrP.ok, `s42 : Material-QR atteint pour la Prüfung${navQrP.ok ? "" : ` — ${navQrP.grund}`}`);
    if (navQrP.ok) {
      await o.attendre(1000);
      const clicPruefung = await page.evaluate(() => {
        const b = [...document.querySelectorAll("button")].find((x) => /^✅?\s*Pr[üu]fung/i.test((x.innerText || "").trim()));
        if (b) { b.click(); return true; } return false;
      });
      o.mesure("s42_clic_onglet_pruefung", clicPruefung);
      await o.attendre(1200);
      const corpsPruefung = await corps(page);
      o.mesure("s42_corps_pruefung", corpsPruefung.slice(0, 700));
      const clicWeste = await page.evaluate(() => {
        const feuilles = [...document.querySelectorAll("*")].filter((e) => e.children.length === 0 && (e.textContent || "").includes("P-ART-WESTE"));
        for (const f of feuilles) {
          let noeud = f;
          for (let i = 0; i < 8 && noeud; i++, noeud = noeud.parentElement) {
            const btn = [...noeud.querySelectorAll("button")].find((b) => /teilweise/i.test(b.innerText || ""));
            if (btn) { btn.click(); return "clique_teilweise"; }
          }
        }
        return "absent";
      });
      o.mesure("s42_clic_teilweise", clicWeste);
      if (clicWeste === "clique_teilweise") {
        await o.attendre(1000);
        const rMengeErhalten = await setInputByLabel(page, "erhalten", "4");
        o.mesure("s42_menge_erhalten_resultat", rMengeErhalten);
        await o.attendre(400);
        const rMangel = await page.evaluate(() => {
          const ta = [...document.querySelectorAll("textarea,input")].find((e) => /m[äa]ngel|fehlen|grund/i.test(e.placeholder || e.name || ""));
          if (!ta) return "absent";
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
          setter.call(ta, "2 Stück fehlen");
          ta.dispatchEvent(new Event("input", { bubbles: true }));
          return "ok";
        });
        o.mesure("s42_mangel_resultat", rMangel);
        const boutonsAvantConfirm = await page.evaluate(() => [...document.querySelectorAll("button")].map((b) => (b.innerText || "").trim()).filter(Boolean).slice(0, 30));
        o.mesure("s42_boutons_avant_confirm_teilweise", boutonsAvantConfirm);
        const clicBestaetigen = await page.evaluate(() => {
          const b = [...document.querySelectorAll("button")].find((x) => /best[äa]tigen|senden|speichern|✓/i.test(x.innerText || ""));
          if (b) { b.click(); return b.innerText.trim(); } return "absent";
        });
        o.mesure("s42_clic_bestaetigen_teilweise", clicBestaetigen);
        await o.attendre(2000);
      }
    }

    // (5) verification finale : Lager inchange (18), B=4, A=2 en litige.
    const roleMat2 = await profilWechseln(page, o, "Material");
    if (roleMat2.ok) {
      const navQr3 = await naviZu(page, o, "PLANUNG", "Material-QR");
      if (navQr3.ok) {
        await o.attendre(1000);
        await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => (x.innerText || "").trim() === "📦 Artikel"); if (b) b.click(); });
        await o.attendre(1200);
        const cFinal = await corps(page);
        const iF = cFinal.indexOf("P-ART-WESTE");
        o.mesure("s42_ligne_weste_finale_artikel", iF >= 0 ? cFinal.slice(iF, iF + 160) : "ABSENT");

        const navQr4 = await naviZu(page, o, "PLANUNG", "Material-QR");
        if (navQr4.ok) {
          await o.attendre(1000);
          const cUeb = await corps(page);
          const jA = cUeb.indexOf("P-S41-BAHNHOF-NORD");
          o.mesure("s42_uebersicht_bahnhof_nord_final", jA >= 0 ? cUeb.slice(Math.max(0, jA - 150), jA + 300) : "ABSENT");
          const jB = cUeb.indexOf("P-S41-BRUECKE-SUED");
          o.mesure("s42_uebersicht_bruecke_sued_final", jB >= 0 ? cUeb.slice(Math.max(0, jB - 150), jB + 300) : "ABSENT");
        }
        const navQr5 = await naviZu(page, o, "PLANUNG", "Material-QR");
        if (navQr5.ok) {
          await o.attendre(1000);
          await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /Journal/i.test(x.innerText || "")); if (b) b.click(); });
          await o.attendre(1200);
          const cJournal = await corps(page);
          const kJ = cJournal.indexOf("P-ART-WESTE");
          o.mesure("s42_journal_weste", kJ >= 0 ? cJournal.slice(Math.max(0, kJ - 100), kJ + 400) : "ABSENT");
        }
      }
    }
  },
};
