// ============================================================
//  05.09.2026 — voie5 · S41 PASSAGE DE CONFIRMATION.
//  Rejoue l'acte central (Ausgabe de P-ART-ROTLICHT vers un Mitarbeiter)
//  apres la reparation (ausgabeSperrgrund/warnrow/title dans
//  MaterialAktionSheet.jsx). Seme ce qui manque (Baustelle, Mitarbeiter)
//  a l'ecran si le sol laisse par le passage precedent a bouge. Rend
//  compte, ne detruit rien.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { profilWechseln } from "./_s41-42-voie3-gemeinsam.mjs";

const corps = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

async function selectOptions(page, labelSource) {
  return page.evaluate((labelSrc) => {
    const rx = new RegExp(labelSrc, "i");
    const lbl = [...document.querySelectorAll("label")].find((l) => rx.test((l.innerText || "")));
    if (!lbl) return { ok: false, grund: "label_absent" };
    const sel = lbl.querySelector("select");
    if (!sel) return { ok: false, grund: "select_absent" };
    return { ok: true, options: [...sel.options].map((o) => o.textContent.trim()) };
  }, labelSource);
}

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

async function lireBoutonSubmit(page) {
  return page.evaluate(() => {
    const cibles = [...document.querySelectorAll("button")].filter((b) => /Ausgabe verbindlich buchen/i.test((b.innerText || "").trim()));
    const b = cibles[cibles.length - 1];
    if (!b) return { existe: false };
    // warnrow visible pres du bouton
    let warnrow = null;
    let noeud = b.closest("form") || b.parentElement;
    for (let i = 0; i < 4 && noeud && !warnrow; i++, noeud = noeud.parentElement) {
      const w = noeud.querySelector(".warnrow");
      if (w) warnrow = (w.innerText || "").trim();
    }
    return { existe: true, disabled: b.disabled, title: b.title || "", warnrow };
  });
}

async function ouvrirFormulaireAusgabe(page, o, nomArtikel) {
  const navQr = await naviZu(page, o, "PLANUNG", "Material-QR");
  o.ok(navQr.ok, `s41 : ecran Material-QR atteint${navQr.ok ? "" : ` — ${navQr.grund}`}`);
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
  o.ok(ouvert, `s41 : la carte ${nomArtikel} se rouvre${ouvert ? "" : " — ABSENTE"}`);
  if (!ouvert) return false;
  await o.attendre(1000);
  const clicStarter = await page.evaluate(() => {
    const b = [...document.querySelectorAll("button")].find((x) => /Materialausgabe starten/i.test(x.innerText || ""));
    if (!b) return false; b.click(); return true;
  });
  o.ok(clicStarter, "s41 : « Materialausgabe starten » se clique");
  await o.attendre(1000);
  return clicStarter;
}

export const probe = {
  nom: "s41-confirmation-voie5",
  braucht: "sitzung",
  origine: "SZENARIEN-100-LAUF/2026-09-05/S41.json + S41.fix.json — passage de confirmation",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "role Administrator actif");

    // (0) baseline Bestand ROTLICHT.
    const roleMat0 = await profilWechseln(page, o, "Material");
    o.ok(roleMat0.ok, `role Material actif${roleMat0.ok ? "" : ` — ${roleMat0.grund}`}`);
    if (!roleMat0.ok) return;
    const navQr0 = await naviZu(page, o, "PLANUNG", "Material-QR");
    o.ok(navQr0.ok, `Material-QR atteint${navQr0.ok ? "" : ` — ${navQr0.grund}`}`);
    if (navQr0.ok) {
      await o.attendre(1000);
      await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => (x.innerText || "").trim() === "📦 Artikel"); if (b) b.click(); });
      await o.attendre(1200);
      const c0 = await corps(page);
      const i0 = c0.indexOf("P-ART-ROTLICHT");
      const ligneAvant = i0 >= 0 ? c0.slice(i0, i0 + 120) : "ABSENT";
      o.mesure("s41_ligne_rotlicht_avant", ligneAvant);
      o.ok(i0 >= 0, `s41 : P-ART-ROTLICHT existe encore au Bestand (lu: ${ligneAvant})`);
      const mAvant = ligneAvant.match(/(\d+)\s*im Lager/);
      o.mesure("s41_bestand_avant", mAvant ? +mAvant[1] : null);
    }

    // (1) ouvre le formulaire d'Ausgabe.
    if (!(await ouvrirFormulaireAusgabe(page, o, "P-ART-ROTLICHT"))) return;

    // (2) options reelles des selects, au cas ou le sol aurait bouge.
    const optBaustelle = await selectOptions(page, "BAUSTELLE");
    o.mesure("s41_options_baustelle", optBaustelle);
    const optEmpfaenger = await selectOptions(page, "NIMMT ES MIT");
    o.mesure("s41_options_empfaenger", optEmpfaenger);

    const baustelleCible = (optBaustelle.ok && optBaustelle.options.some((x) => x.includes("P-S41-BAHNHOF-NORD")))
      ? "P-S41-BAHNHOF-NORD"
      : (optBaustelle.ok ? optBaustelle.options.find((x) => x && !/w[äa]hlen|--/i.test(x)) : null);
    o.mesure("s41_baustelle_cible_choisie", baustelleCible);
    const empfaengerCible = (optEmpfaenger.ok && optEmpfaenger.options.some((x) => x.includes("P-MA-KOWALSKI")))
      ? "P-MA-KOWALSKI"
      : (optEmpfaenger.ok ? optEmpfaenger.options.find((x) => x && !/w[äa]hlen|--/i.test(x)) : null);
    o.mesure("s41_empfaenger_cible_choisi", empfaengerCible);

    // (3) LA SERRURE MUETTE, AVANT REPARATION ELLE NE DISAIT RIEN : lit le
    // bouton avec le formulaire INCOMPLET (rien saisi).
    const avantRemplissage = await lireBoutonSubmit(page);
    o.mesure("s41_bouton_avant_remplissage", avantRemplissage);
    o.ok(avantRemplissage.existe, "s41 : le bouton « Ausgabe verbindlich buchen » existe");
    if (avantRemplissage.existe) {
      const motifPresent = !!(avantRemplissage.title || avantRemplissage.warnrow);
      o.ok(avantRemplissage.disabled === true, `s41 (FIX) : le bouton est bien desactive tant que le formulaire est vide (lu disabled=${avantRemplissage.disabled})`);
      o.ok(motifPresent, `s41 (FIX) : la serrure NOMME desormais son motif — title="${avantRemplissage.title}" warnrow="${avantRemplissage.warnrow}" (avant la reparation : title vide, aucun mot)`);
    }

    // (4) remplit le formulaire.
    if (baustelleCible) {
      const rB = await setSelectByLabel(page, "BAUSTELLE", baustelleCible);
      o.ok(rB === "ok", `s41 : Baustelle « ${baustelleCible} » choisie (lu: ${rB})`);
    }
    await o.attendre(500);
    const rMenge = await setInputByLabel(page, "MENGE", "1");
    o.ok(rMenge === "ok", `s41 : Menge=1 saisi (lu: ${rMenge})`);
    const rUb = await setSelectByLabel(page, "ÜBERGABEART", "Direkt an Mitarbeiter");
    o.ok(rUb === "ok", `s41 : Übergabeart choisie (lu: ${rUb})`);
    await o.attendre(500);
    if (empfaengerCible) {
      const rE = await setSelectByLabel(page, "NIMMT ES MIT", empfaengerCible);
      o.ok(rE === "ok", `s41 : Empfaenger « ${empfaengerCible} » choisi (lu: ${rE})`);
    }
    await o.attendre(500);
    // Zustand — best effort, ne bloque pas la mesure s'il est absent.
    await setSelectByLabel(page, "ZUSTAND", "Einsatzbereit");

    // (5) LA SERRURE, FORMULAIRE COMPLET : doit maintenant s'ouvrir — ou
    // nommer la SEULE cause suivante (P-MA-KOWALSKI n'est pas planifie
    // cette semaine sur P-S41-BAHNHOF-NORD : la maison exige un motif).
    let apresRemplissage = await lireBoutonSubmit(page);
    o.mesure("s41_bouton_apres_remplissage_1", apresRemplissage);
    if (apresRemplissage.existe && apresRemplissage.disabled && /Eingeplanter/.test(apresRemplissage.title || "")) {
      const rGrund = await setInputByLabel(page, "Warum NICHT ein Eingeplanter", "P-MA-KOWALSKI n'est pas planifie cette semaine — S41 confirmation voie5");
      o.mesure("s41_grund_non_planifie_saisi", rGrund);
      await o.attendre(400);
      apresRemplissage = await lireBoutonSubmit(page);
      o.mesure("s41_bouton_apres_remplissage_2", apresRemplissage);
    }
    o.ok(apresRemplissage.existe && apresRemplissage.disabled === false,
      `s41 (FIX) : le bouton s'active une fois TOUS les champs obligatoires remplis, motif du non-planifie inclus (lu: ${JSON.stringify(apresRemplissage)})`);

    if (apresRemplissage.existe && !apresRemplissage.disabled) {
      const submit = await page.evaluate(() => {
        const cibles = [...document.querySelectorAll("button")].filter((b) => /Ausgabe verbindlich buchen/i.test((b.innerText || "").trim()));
        const b = cibles[cibles.length - 1];
        if (!b) return "bouton_submit_absent";
        b.click();
        return "clique";
      });
      o.mesure("s41_submit_resultat", submit);
      o.ok(submit === "clique", `s41 : le formulaire se valide (lu: ${submit})`);
      await o.attendre(2000);
    }

    // (6) verification INDEPENDANTE, page rechargee.
    await page.goto(o.base, { waitUntil: "networkidle2" });
    await o.attendre(1500);
    const maison2 = await aufDerMaison(page, o);
    if (maison2.ok) {
      await assurerAdministrator(page, o);
      const roleMat2 = await profilWechseln(page, o, "Material");
      if (roleMat2.ok) {
        const navQr2 = await naviZu(page, o, "PLANUNG", "Material-QR");
        if (navQr2.ok) {
          await o.attendre(1200);
          await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => (x.innerText || "").trim() === "📦 Artikel"); if (b) b.click(); });
          await o.attendre(1200);
          const cApres = await corps(page);
          const iApres = cApres.indexOf("P-ART-ROTLICHT");
          const ligneApres = iApres >= 0 ? cApres.slice(iApres, iApres + 120) : "ABSENT";
          o.mesure("s41_ligne_rotlicht_apres_rechargement", ligneApres);
          const mApres = ligneApres.match(/(\d+)\s*im Lager/);
          o.mesure("s41_bestand_apres", mApres ? +mApres[1] : null);
        }
        // Journal (matverfolgung) — trace du mouvement.
        const navQr3 = await naviZu(page, o, "PLANUNG", "Material-QR");
        if (navQr3.ok) {
          await o.attendre(1000);
          await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /Journal/i.test(x.innerText || "")); if (b) b.click(); });
          await o.attendre(1200);
          const cJournal = await corps(page);
          const k = cJournal.indexOf("P-ART-ROTLICHT");
          o.mesure("s41_journal_extrait", k >= 0 ? cJournal.slice(Math.max(0, k - 100), k + 250) : "ABSENT");
        }
      }
    }
  },
};
