// ============================================================
//  05.09.2026 — voie4 · PASSAGE DE CONFIRMATION S45 (remesure, apres
//  correction du correcteur — S45.fix.json).
//
//  LE ROUGE INITIAL (voie3, 05.09) etait « cellules non lues » : le geste
//  central (refus « Kein Führerschein erfasst ») avait ete joue et lu VERT,
//  mais la Zuordnung REUSSIE (permis valide) n'avait jamais ete rejouee.
//
//  LE CORRECTEUR A REPARE UN DEFAUT MUET, TROUVE EN LISANT LE CODE
//  DERRIERE LES CELLULES NON LUES : `kv.zuordnen()` changeait le conducteur
//  d'un vehicule via le select « Aktueller Fahrer (sofort) » SANS ecrire
//  une ligne au Verlauf (`zuordnung_angelegt` / `zuordnung_beendet` neufs).
//  Il a aussi ajoute `details.nummerVorher` a `fuehrerscheinSetzen`.
//
//  CE LOT REJOUE LE GESTE COMPLET, geste par geste, sur le sol propre a
//  S45 (P-MA-LEROY, laisse par le passage precedent) : permis PERIME ->
//  refus, permis VALIDE -> Zuordnung reussie -> lecture REELLE du Verlauf
//  pour confirmer que la ligne n'est PLUS muette (le coeur du fix).
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { profilWechseln } from "./_s41-42-voie3-gemeinsam.mjs";
import { klickText } from "../../gemeinsam.mjs";

const corps = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

const AKTE = [];
const noterActe = (acte, bildschirm, knopf, gelesen, verdikt) => {
  AKTE.push({ akt: acte, bildschirm, knopf, gelesen: typeof gelesen === "string" ? gelesen : JSON.stringify(gelesen), verdikt });
};

/** Ouvre la ligne d'edition (✎) de la rangee du tableau Führerscheine qui
 *  porte `nom`, remplit Nr./Gültig bis, clique Speichern. */
async function poserPermis(page, o, nom, { nummer, gueltigBis }) {
  await page.evaluate(() => {
    const inp = document.querySelector('input[placeholder*="Mitarbeiter suchen"]');
    if (inp) {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      setter.call(inp, ""); inp.dispatchEvent(new Event("input", { bubbles: true }));
    }
  });
  await page.evaluate((nom) => {
    const inp = document.querySelector('input[placeholder*="Mitarbeiter suchen"]');
    if (!inp) return;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, nom); inp.dispatchEvent(new Event("input", { bubbles: true }));
  }, nom);
  await o.attendre(500);
  const ouvre = await page.evaluate((nom) => {
    const row = [...document.querySelectorAll("tbody tr")].find((r) => (r.innerText || "").includes(nom));
    if (!row) return { ok: false, motif: `ligne « ${nom} » introuvable dans le tableau` };
    const btn = row.querySelector("button.linkbtn");
    if (!btn) return { ok: false, motif: "bouton ✎ introuvable sur la ligne" };
    btn.click();
    return { ok: true };
  }, nom);
  if (!ouvre.ok) return ouvre;
  await o.attendre(500);
  const rempli = await page.evaluate(({ nummer, gueltigBis }) => {
    const box = document.querySelector(".kf-item.blau .fp-form");
    if (!box) return { ok: false, motif: "formulaire d'edition introuvable" };
    const nInp = box.querySelector("input");
    const dInp = box.querySelector('input[type="date"]');
    if (!nInp || !dInp) return { ok: false, motif: "champ Nr./Gültig bis introuvable" };
    const setterI = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setterI.call(nInp, nummer); nInp.dispatchEvent(new Event("input", { bubbles: true }));
    setterI.call(dInp, gueltigBis); dInp.dispatchEvent(new Event("input", { bubbles: true })); dInp.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true, relu: { nummer: nInp.value, gueltigBis: dInp.value } };
  }, { nummer, gueltigBis });
  if (!rempli.ok) return rempli;
  const sauve = await klickText(page, "Speichern");
  await o.attendre(1000);
  return { ok: sauve, relu: rempli.relu };
}

/** Lit la ligne Führerscheine de `nom` (Nr./Klasse/Gültig bis/Status). */
async function ligneFuehrerschein(page, nom) {
  return page.evaluate((nom) => {
    const row = [...document.querySelectorAll("tbody tr")].find((r) => (r.innerText || "").includes(nom));
    return row ? (row.innerText || "").replace(/\s+/g, " ") : null;
  }, nom);
}

/** Sur Auto ↔ Mitarbeiter, choisit `nomPartiel` dans le select de la ligne
 *  du vehicule `plaque`, lit le message flottant et l'etat de la ligne. */
async function assignerConducteur(page, o, plaque, nomPartiel) {
  const feuille = await page.evaluate((plaque) => {
    const f = [...document.querySelectorAll("*")].find((e) => e.children.length === 0 && (e.textContent || "").includes(plaque));
    if (!f) return { ok: false, motif: `plaque « ${plaque} » introuvable a l'ecran` };
    return { ok: true };
  }, plaque);
  if (!feuille.ok) return feuille;
  const choix = await page.evaluate(({ plaque, nomPartiel }) => {
    const feuille = [...document.querySelectorAll("*")].find((e) => e.children.length === 0 && (e.textContent || "").includes(plaque));
    let noeud = feuille, sel = null;
    for (let i = 0; i < 10 && noeud; i++, noeud = noeud.parentElement) {
      sel = noeud.querySelector && noeud.querySelector("select");
      if (sel) break;
    }
    if (!sel) return { ok: false, motif: "select « Aktueller Fahrer » introuvable" };
    const opt = [...sel.options].find((o2) => o2.textContent.includes(nomPartiel));
    if (!opt) return { ok: false, motif: "option introuvable", options: [...sel.options].map((o2) => o2.textContent.trim()) };
    sel.value = opt.value;
    sel.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true, optionTexte: opt.textContent.trim() };
  }, { plaque, nomPartiel });
  // Le toast (succes ou refus) dure ~2,6 s (doctrine S98) : on le capte TOT,
  // avant de laisser le temps a un aller-retour reseau reel de rafraichir
  // le chip 👤 (Supabase, pas un etat optimiste immediat).
  await o.attendre(500);
  const flottantsTot = await page.evaluate(() => [...document.querySelectorAll("[class*=toast],[role=alert]")].map((e) => (e.innerText || "").trim()).filter(Boolean));
  await o.attendre(2500);
  const apres = await page.evaluate((plaque) => {
    const feuille = [...document.querySelectorAll("*")].find((e) => e.children.length === 0 && (e.textContent || "").includes(plaque));
    let noeud = feuille, carte = null;
    for (let i = 0; i < 10 && noeud; i++, noeud = noeud.parentElement) {
      if (noeud.classList && noeud.classList.contains("kf-item")) { carte = noeud; break; }
    }
    // Le chip « 👤 … » SEUL — jamais l'innerText de toute la carte, qui
    // engloutit la liste ENTIERE des options du select (une centaine de
    // noms) et rendrait n'importe quelle recherche par nom toujours vraie.
    const chip = carte ? carte.querySelector(".kf-item-h .kf-chip.grau") : null;
    const chipTexte = chip ? (chip.innerText || "").trim() : null;
    const sperreTexte = carte ? (carte.querySelector(".kf-abl")?.innerText || "").trim() || null : null;
    const flottants = [...document.querySelectorAll("[class*=toast],[role=alert]")].map((e) => (e.innerText || "").trim()).filter(Boolean);
    return { chipTexte, sperreTexte, ligneTexte: carte ? (carte.innerText || "").replace(/\s+/g, " ").slice(0, 200) : null, flottants };
  }, plaque);
  return { ok: choix.ok, choix, flottantsTot, ...apres };
}

export const probe = {
  nom: "s45-voie4-confirmation",
  braucht: "sitzung",
  origine: "S45.json + S45.fix.json — passage de confirmation voie4 (S45), Verlauf muet repare",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) { o.mesure("s45_akte", AKTE); return; }
    o.ok(await assurerAdministrator(page, o), "role Administrator actif");

    // ---- (0) SOL : P-MA-LEROY doit deja exister (laisse par le passage precedent).
    const navStamm = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    let corpsStamm = navStamm.ok ? await corps(page) : "";
    let leroyPresent = corpsStamm.includes("LEROY") || corpsStamm.includes("Leroy");
    noterActe("Verification du sol : P-MA-LEROY existe-t-il deja ?", "Stammdaten", "n/a (lecture)",
      { present: leroyPresent }, leroyPresent ? "deja seme (passage precedent)" : "ROUGE — sol attendu absent");
    if (!leroyPresent) {
      const ouvert = await klickText(page, "+ Mitarbeiter");
      if (ouvert) {
        await o.attendre(500);
        await page.evaluate(() => {
          const inp = document.querySelector('input[placeholder="Name"], input[placeholder*="Name"]');
          if (inp) {
            const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
            setter.call(inp, "P-MA-LEROY (Michel Leroy)");
            inp.dispatchEvent(new Event("input", { bubbles: true }));
            inp.dispatchEvent(new Event("blur", { bubbles: true }));
          }
        });
        await o.attendre(600);
        corpsStamm = await corps(page);
        leroyPresent = corpsStamm.includes("LEROY");
        noterActe("Semis de secours P-MA-LEROY (sol manquant)", "Stammdaten", "+ Mitarbeiter", { present: leroyPresent }, leroyPresent ? "seme" : "ROUGE");
      }
    }
    if (!leroyPresent) { o.mesure("s45_akte", AKTE); return; }

    // ---- (1) Role Fuhrpark, ecran Führerscheine — etat AVANT geste.
    const roleFp = await profilWechseln(page, o, "Fuhrpark");
    o.ok(roleFp.ok, `role Fuhrpark${roleFp.ok ? "" : ` — ${roleFp.grund}`}`);
    if (!roleFp.ok) { o.mesure("s45_akte", AKTE); return; }
    const navFs = await naviZu(page, o, "FUHRPARK", "Führerscheine");
    o.ok(navFs.ok, `Führerscheine atteint${navFs.ok ? "" : ` — ${navFs.grund}`}`);
    if (!navFs.ok) { o.mesure("s45_akte", AKTE); return; }
    await o.attendre(1200);
    const avantPermis = await ligneFuehrerschein(page, "LEROY");
    o.mesure("s45_leroy_permis_avant", avantPermis);
    noterActe("Lecture de la ligne Führerscheine de Leroy AVANT geste", "FUHRPARK > Führerscheine", "n/a (lecture)", avantPermis, "lu");

    // ---- (2) Pose un permis PERIME (30.06.2026), tente la Zuordnung -> refus attendu.
    const posePerime = await poserPermis(page, o, "LEROY", { nummer: "F-2211-04", gueltigBis: "2026-06-30" });
    noterActe("Pose d'un permis PERIME (F-2211-04, gültig bis 30.06.2026)", "FUHRPARK > Führerscheine (edition)", "Speichern", posePerime, posePerime.ok ? "sauve" : "ROUGE — sauvegarde impossible");
    await o.attendre(800);
    const lignePerimeApres = await ligneFuehrerschein(page, "LEROY");
    o.mesure("s45_leroy_permis_perime_lu", lignePerimeApres);

    const navAm1 = await naviZu(page, o, "FUHRPARK", "Auto ↔ Mitarbeiter");
    o.ok(navAm1.ok, `Auto ↔ Mitarbeiter atteint${navAm1.ok ? "" : ` — ${navAm1.grund}`}`);
    await o.attendre(1200);
    // Remise a « niemand » AVANT le test — la voie a pu laisser Leroy deja
    // assigne (passage precedent de CE lot) : sans ce geste, une tentative
    // « refusee » relirait un chip inchange pour la MAUVAISE raison (deja
    // Leroy avant le test, pas « toujours personne »).
    const remiseAZero = await assignerConducteur(page, o, "HAN-JS-88", "niemand (Fahrzeug freigeben)");
    noterActe("Remise a zero du conducteur AVANT le test (baseline propre)", "FUHRPARK > Auto ↔ Mitarbeiter", "select « Aktueller Fahrer (sofort) »",
      remiseAZero, remiseAZero.ok ? "conducteur libere" : "ROUGE — remise a zero impossible");
    const essaiPerime = await assignerConducteur(page, o, "HAN-JS-88", "LEROY");
    o.mesure("s45_essai_perime", essaiPerime);
    const texteBrutPerime = (essaiPerime.chipTexte || "") + " " + (essaiPerime.sperreTexte || "") + " " + (essaiPerime.flottantsTot || []).join(" ");
    const refusPerimeOk = essaiPerime.ok && /LEROY/i.test(essaiPerime.choix.optionTexte || "") && /abgelaufen/i.test(texteBrutPerime)
      && /2026-06-30|30\.06\.2026/.test(texteBrutPerime)
      && essaiPerime.chipTexte && /niemand zugeordnet/i.test(essaiPerime.chipTexte);
    noterActe("Tentative de Zuordnung avec permis PERIME (ligne P-FZ-HAN-JS-88)", "FUHRPARK > Auto ↔ Mitarbeiter", "select « Aktueller Fahrer (sofort) »",
      essaiPerime, refusPerimeOk ? "VERT — refus nomme, date du permis perime citee, aucune Zuordnung creee" : "ROUGE — refus absent, date absente, ou Zuordnung creee malgre le permis perime");
    o.ok(refusPerimeOk, `le refus « abgelaufen » cite la date 30.06.2026 et le chip reste « niemand zugeordnet » (lu : chip=${JSON.stringify(essaiPerime.chipTexte)} / toast=${JSON.stringify(essaiPerime.flottantsTot)})`);
    // Doctrine non tranchee (S45.fix.json, « offen ») : le mot exact attendu par le
    // scenario est « abgelaufen SEIT 30.06.2026 » ; l'ecran dit « abgelaufen
    // (2026-06-30) » sans « seit ». Lu ici pour mesure, pas pour verdict —
    // le propriétaire tranche, le correcteur a explicitement laisse ce mot en l'etat.
    const motExactSeit = /abgelaufen seit/i.test(texteBrutPerime);
    o.mesure("s45_mot_exact_seit_present", motExactSeit);

    // ---- (3) Pose un permis VALIDE (F-9033-26, 14.08.2031), retente -> succes attendu.
    const navFs2 = await naviZu(page, o, "FUHRPARK", "Führerscheine");
    await o.attendre(1000);
    const poseValide = await poserPermis(page, o, "LEROY", { nummer: "F-9033-26", gueltigBis: "2031-08-14" });
    noterActe("Pose d'un permis VALIDE (F-9033-26, gültig bis 14.08.2031)", "FUHRPARK > Führerscheine (edition)", "Speichern", poseValide, poseValide.ok ? "sauve" : "ROUGE");
    await o.attendre(800);
    const ligneValideApres = await ligneFuehrerschein(page, "LEROY");
    o.mesure("s45_leroy_permis_valide_lu", ligneValideApres);

    const navAm2 = await naviZu(page, o, "FUHRPARK", "Auto ↔ Mitarbeiter");
    await o.attendre(1200);
    const essaiValide = await assignerConducteur(page, o, "HAN-JS-88", "LEROY");
    o.mesure("s45_essai_valide", essaiValide);
    const succesOk = essaiValide.ok && !/⛔/.test(essaiValide.choix.optionTexte || "") && essaiValide.chipTexte
      && /LEROY/i.test(essaiValide.chipTexte) && !essaiValide.sperreTexte
      && !/abgelaufen|Kein Führerschein/i.test((essaiValide.flottantsTot || []).join(" "));
    noterActe("Tentative de Zuordnung avec permis VALIDE (ligne P-FZ-HAN-JS-88)", "FUHRPARK > Auto ↔ Mitarbeiter", "select « Aktueller Fahrer (sofort) »",
      essaiValide, succesOk ? "VERT — Zuordnung reussie, le chip 👤 nomme Leroy, aucun refus" : "ROUGE — le chip 👤 ne nomme pas Leroy malgre le permis valide");
    o.ok(succesOk, `la Zuordnung reussit avec un permis valide, chip 👤 (lu : ${JSON.stringify(essaiValide.chipTexte)})`);
    await page.screenshot({ path: "s45-confirm-01-zuordnung-reussie.jpeg", type: "jpeg", quality: 70 }).catch(() => {});

    // ---- (4) LE COEUR DU FIX : la Zuordnung reussie ecrit-elle desormais
    //      au Verlauf (« zuordnung_angelegt »), ou est-elle encore muette ?
    //      Le groupe PROTOKOLL n'existe qu'a l'Administrator (le rouge
    //      du premier passage de ce lot) — on y retourne explicitement.
    const retourAdmin = await assurerAdministrator(page, o);
    o.ok(retourAdmin, "retour au role Administrator pour atteindre PROTOKOLL > Verlauf");
    const navV = retourAdmin ? await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)") : { ok: false, grund: "role Administrator non retrouve" };
    o.ok(navV.ok, `Verlauf atteint${navV.ok ? "" : ` — ${navV.grund}`}`);
    if (navV.ok) {
      await o.attendre(1800);
      const rechercheOk = await page.evaluate(() => {
        const inp = document.querySelector("input.vlf-such");
        if (!inp) return false;
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
        setter.call(inp, "LEROY");
        inp.dispatchEvent(new Event("input", { bubbles: true }));
        return true;
      });
      await o.attendre(1200);
      // Lecture ROBUSTE, par LIGNE (.vlf-e) — pas une regex sur le texte
      // aplati du corps de page, qui avait manque le libelle d'action au
      // 1er essai de ce lot (l'aktion vit dans « .vlf-akt », a cote du
      // wandel, jamais colle a lui dans le meme nœud de texte).
      const lignesLeroy = await page.evaluate(() => {
        const lignes = [...document.querySelectorAll(".vlf-e")];
        return lignes
          .filter((l) => /LEROY/i.test(l.innerText || ""))
          .map((l) => ({
            aktion: (l.querySelector(".vlf-akt")?.innerText || "").trim(),
            wandel: (l.querySelector(".vlf-wandel")?.innerText || "").trim(),
            zeit: (l.querySelector(".vlf-zeit")?.innerText || "").trim(),
          }));
      });
      o.mesure("s45_verlauf_recherche_leroy_ok", rechercheOk);
      o.mesure("s45_verlauf_lignes_leroy", lignesLeroy);
      const ligneZuordnungAngelegt = lignesLeroy.find((l) => /zuordnung angelegt/i.test(l.aktion));
      const zuordnungTraceeOk = !!ligneZuordnungAngelegt && /LEROY/i.test(ligneZuordnungAngelegt.wandel);
      noterActe("Recherche « LEROY » dans le Verlauf, ligne par ligne (.vlf-e), apres la Zuordnung reussie", "PROTOKOLL > Verlauf (wer hat was getan)", "n/a (recherche)",
        lignesLeroy, zuordnungTraceeOk ? "VERT — une ligne « Zuordnung angelegt » nomme Leroy en nachher (n'est plus muet)" : "ROUGE — aucune ligne « Zuordnung angelegt » ne nomme Leroy");
      o.ok(zuordnungTraceeOk, `une ligne « Zuordnung angelegt » nomme Leroy en nachher (lu : ${JSON.stringify(lignesLeroy)})`);

      // « Führerschein hinterlegt » — recherche DEDIEE PAR LE NUMERO DE
      // PERMIS. verlaufSuchen() (lib/konsequenzen.js) filtre `text` contre
      // e.aktion (la cle BRUTE « fuehrerschein_gesetzt », jamais le libelle
      // traduit « Führerschein hinterlegt » qu'affiche l'ecran) et contre
      // JSON.stringify(e.details) — le numero de permis, LUI, y est bel et
      // bien. Chercher le libelle traduit (1er essai de ce lot) ne pouvait
      // donc RIEN trouver : un defaut de la sonde, pas de l'ecran.
      await page.evaluate(() => {
        const inp = document.querySelector("input.vlf-such");
        if (!inp) return;
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
        setter.call(inp, "F-9033-26");
        inp.dispatchEvent(new Event("input", { bubbles: true }));
      });
      await o.attendre(1200);
      const lignesPermis = await page.evaluate(() => [...document.querySelectorAll(".vlf-e")].map((l) => ({
        aktion: (l.querySelector(".vlf-akt")?.innerText || "").trim(),
        zeit: (l.querySelector(".vlf-zeit")?.innerText || "").trim(),
        texte: (l.innerText || "").replace(/\s+/g, " ").slice(0, 200),
      })));
      o.mesure("s45_verlauf_lignes_fuehrerschein_hinterlegt", lignesPermis);
      const permisRecentsOk = lignesPermis.length >= 2;
      noterActe("Recherche « Führerschein hinterlegt » dans le Verlauf (2 saisies attendues : perime puis valide)", "PROTOKOLL > Verlauf (wer hat was getan)", "n/a (recherche)",
        lignesPermis, permisRecentsOk ? "VERT — au moins 2 lignes" : "ROUGE — moins de 2 lignes trouvees");
      o.ok(permisRecentsOk, `au moins 2 lignes « Führerschein hinterlegt » au Verlauf (lu : ${lignesPermis.length})`);

      // Le n° de permis avant/après (nummerVorher, repare par le correcteur)
      // n'est rendu par AUCUN champ visible de cet ecran (vlf-wandel ne porte
      // que vorher/nachher de PERSONNES ou de dates, jamais de numeros de
      // permis) : mesure honnete, pas une supposition sur le code.
      const numeroVisible = lignesPermis.some((l) => /F-2211-04/.test(l.texte)) && lignesPermis.some((l) => /F-9033-26/.test(l.texte));
      o.mesure("s45_numero_permis_visible_au_verlauf", numeroVisible);
      noterActe("Recherche des numeros de permis (F-2211-04 -> F-9033-26) dans les lignes « Führerschein hinterlegt »", "PROTOKOLL > Verlauf (wer hat was getan)", "n/a (lecture)",
        { numeroVisible }, numeroVisible ? "VERT — les deux numeros se lisent a l'ecran" : "ROUGE — le n° de permis (avant/apres) n'apparait sur AUCUN champ de cet ecran, seulement en base");
      o.ok(numeroVisible, "l'avant/apres du n° de permis (nummerVorher) est lisible a l'ecran, pas seulement en base");
    }

    o.mesure("s45_akte", AKTE);
  },
};
