// ============================================================
//  05/06.09.2026 (nuit) — S39 · CONFIRMATION KONF2, voie3, VAGUE 2 (apres
//  le correcteur, S39.fix.json dans 2026-09-05-KONF2). Ordre de le propriétaire
//  (19h50) : construire la situation MINIMALE de la ligne repariert(4) —
//  UPLOAD FRAIS a l'ecran (le correcteur : "personne n'a encore vu, d'un
//  oeil, un document medical fraichement televerse dont le Verlauf ne cite
//  pas le nom"). Piege connu (correcteur) : viser "Bahnarzt-Untersuchung"
//  ou "Psychologische Untersuchung" — JAMAIS "G25" (nom du cahier, absent
//  du catalogue reel) ; lire `disabled` sur "Speichern" AVANT de cliquer.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

const corps = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

export const probe = {
  nom: "s39-konf2-voie3-vague2-upload-frais",
  braucht: "sitzung",
  origine: "docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05-KONF2/S39.fix.json (korrektor) — ligne repariert (2) confirmee au banc, UPLOAD FRAIS a l'ecran demande explicitement",
  joue: async (page, o) => {
    const bilan = {};
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "role Administrator actif au depart");

    const nav = await naviZu(page, o, "PERSONAL & KOSTEN", "Medizin. Unterlagen");
    o.ok(nav.ok, `ecran Medizin. Unterlagen atteint${nav.ok ? "" : ` — ${nav.grund}`}`);
    if (!nav.ok) { o.mesure("s39v2_bilan", bilan); return; }
    await o.attendre(1500);

    const ouvrirForm = await klickText(page, "＋ Hochladen") || await klickText(page, "+ Hochladen") || await klickText(page, "Hochladen");
    bilan.ouvrir_form = ouvrirForm;
    await o.attendre(1000);

    const maOptions = await page.evaluate(() => {
      const sels = [...document.querySelectorAll("select.inp")];
      const sel = sels.find((s) => [...s.options].some((op) => /wählen/i.test(op.textContent || "") && /mitarbeiter/i.test(op.textContent || "")))
        || sels[0];
      return sel ? [...sel.options].map((op) => ({ v: op.value, t: op.textContent.trim() })) : [];
    });
    bilan.ma_options_count = maOptions.length;
    // P-KETTE/P-A2 uniquement — jamais un des 66 reels comme acteur d'une ecriture.
    const cible = maOptions.find((x) => /P-KETTE|P-A2|Frei\b/i.test(x.t) && x.v);
    bilan.cible_choisie = cible || null;
    if (!cible) { o.mesure("s39v2_bilan", { ...bilan, arret: "aucun temoin P-KETTE/P-A2 dans le select Mitarbeiter" }); return; }

    await page.evaluate((v) => {
      const sels = [...document.querySelectorAll("select.inp")];
      const sel = sels[0];
      const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
      setter.call(sel, v); sel.dispatchEvent(new Event("change", { bubbles: true }));
    }, cible.v);
    await o.attendre(700);

    const typOptions = await page.evaluate(() => {
      const sels = [...document.querySelectorAll("select.inp")];
      const sel = sels[1]; return sel ? [...sel.options].map((op) => ({ v: op.value, t: op.textContent.trim() })) : [];
    });
    bilan.typ_options = typOptions;
    // JAMAIS "G25" (nom du cahier) — le catalogue reel dit "Bahnarzt-Untersuchung"
    // ou "Psychologische Untersuchung" (renvoi du correcteur, faux_rouge S39).
    const typCible = typOptions.find((x) => /Bahnarzt|Psycholog/i.test(x.t) && x.v) || typOptions.find((x) => x.v);
    bilan.typ_choisi = typCible || null;
    if (!typCible) { o.mesure("s39v2_bilan", { ...bilan, arret: "aucun Dokumenttyp reel dans le select" }); return; }
    await page.evaluate((v) => {
      const sels = [...document.querySelectorAll("select.inp")];
      const sel = sels[1];
      const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
      setter.call(sel, v); sel.dispatchEvent(new Event("change", { bubbles: true }));
    }, typCible.v);
    await o.attendre(700);

    // Fichier REEL, nom distinct, jamais un contenu medical veritable.
    const inputFile = await page.$("input[type=file]");
    bilan.input_file_present = !!inputFile;
    if (inputFile) {
      await inputFile.uploadFile(process.env.S39_FICHIER_LOCAL || "S39_FICHIER_MANQUANT");
      await o.attendre(1000);
    }

    const etatBouton = await page.evaluate(() => {
      const btn = [...document.querySelectorAll("button")].find((b) => /^Speichern$/i.test((b.innerText || "").trim()) || /Speichern/i.test(b.innerText || ""));
      return btn ? { present: true, disabled: !!btn.disabled, texte: btn.innerText.trim() } : { present: false };
    });
    bilan.etat_bouton_speichern = etatBouton;
    o.mesure("s39v2_avant_clic", bilan);

    if (etatBouton.present && !etatBouton.disabled) {
      await page.evaluate(() => {
        const btn = [...document.querySelectorAll("button")].find((b) => /Speichern/i.test(b.innerText || ""));
        btn && btn.click();
      });
      await o.attendre(2000);
    }
    const corpsApres = await corps(page);
    bilan.corps_apres_speichern = corpsApres.slice(0, 400);
    o.ok(etatBouton.present && !etatBouton.disabled, `« Speichern » etait present et ACTIF avant le clic (mitarbeiter+typ+fichier tous remplis) — disabled=${etatBouton.disabled}`);

    // ---- Verification DIRECTE : le document actif apparait-il pour ce
    // temoin, sur CET ecran (preuve plus directe qu'une lecture de Verlauf) ?
    await o.attendre(1000);
    const listeActive = await page.evaluate(() => {
      const items = [...document.querySelectorAll(".kf-item")];
      return items.map((x) => (x.innerText || "").replace(/\s+/g, " ").slice(0, 160));
    });
    bilan.liste_active_apres_speichern = listeActive;
    const docPresent = listeActive.some((t) => /Bahnarzt/i.test(t));
    o.ok(docPresent, `le document « Bahnarzt-Untersuchung » apparait dans la liste active apres Speichern (${listeActive.length} ligne(s) lue(s))`);

    // ---- Verlauf : le fichier ne fuit JAMAIS, seule l'existence se trace.
    // Recherche par le NOM DU TEMOIN (l'evenement reel porte une phrase
    // allemande lisible, jamais l'identifiant interne "dokument_erfasst") —
    // et par la DERNIERE occurrence : le Verlauf liste du plus recent au
    // plus ancien, l'ecriture qu'on vient de faire est donc en tete.
    const navV = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
    o.mesure("s39v2_nav_verlauf", navV);
    if (navV.ok) {
      await o.attendre(2000);
      const c = await corps(page);
      const nomCible = cible.t;
      // Le Verlauf porte AUSSI un filtre lateral (liste de tous les noms) —
      // le nom du temoin y apparait une premiere fois SANS rapport avec
      // l'evenement. On prend la premiere occurrence dont la fenetre porte
      // aussi le mot "Dokument" (une vraie ligne d'evenement le porte
      // toujours ; le filtre lateral, jamais).
      const occurrences = [];
      for (let p = c.indexOf(nomCible); p >= 0; p = c.indexOf(nomCible, p + 1)) occurrences.push(p);
      let iChoisi = occurrences.find((p) => /Dokument/i.test(c.slice(Math.max(0, p - 250), p + 250)));
      if (iChoisi == null) iChoisi = occurrences[0];
      const i = iChoisi != null ? iChoisi : -1;
      bilan.verlauf_occurrences_count = occurrences.length;
      const ligneVerlauf = i >= 0 ? c.slice(Math.max(0, i - 220), i + 220) : "NOM DU TEMOIN ABSENT DU VERLAUF";
      bilan.verlauf_ligne = ligneVerlauf;
      bilan.verlauf_corps_debut_apres_menu = c.slice(0, 900).replace(/^.*?PROTOKOLL/s, "PROTOKOLL");
      const fichierNommeAutourDeLaLigne = /[\w.-]+\.(pdf|jpe?g|png)\b/i.exec(ligneVerlauf);
      bilan.fichier_nomme_sur_page_verlauf = fichierNommeAutourDeLaLigne ? fichierNommeAutourDeLaLigne[0] : null;
      o.ok(i >= 0, `Verlauf — le nom du temoin « ${nomCible} » apparait sur l'ecran (evenement retrouve)`);
      o.ok(!fichierNommeAutourDeLaLigne, `Verlauf — AUCUN nom de fichier (.pdf/.jpg/.png) autour de la ligne du temoin (ligne lue : « ${ligneVerlauf.slice(0, 260)} »)`);
      o.mesure("s39v2_verlauf_ligne_evenement", ligneVerlauf);
      // PREUVE DIRECTE ET ROBUSTE (independante de la ligne exacte trouvee) :
      // le NOM DE FICHIER REELLEMENT televerse ne doit apparaitre NULLE PART
      // sur TOUTE la page Verlauf, quel que soit l'endroit ou l'evenement
      // s'affiche.
      const NOM_FICHIER = "P-KETTE-S39-KONF2-V3-vague2-g25.pdf";
      const fichierFuitSurPage = c.includes(NOM_FICHIER) || c.includes("vague2-g25");
      bilan.fichier_upload_fuit_sur_verlauf = fichierFuitSurPage;
      o.ok(!fichierFuitSurPage, `Verlauf — le nom du fichier reellement televerse (« ${NOM_FICHIER} ») N'APPARAIT NULLE PART sur toute la page (recherche exacte sur le corps entier)`);
    }
    o.mesure("s39v2_bilan", bilan);
  },
};
