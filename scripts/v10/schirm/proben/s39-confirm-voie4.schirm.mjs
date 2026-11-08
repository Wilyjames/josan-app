// ============================================================
//  05.09.2026 — voie4 (Sonnet, mesureur) · S39 « Das Medizinische ist
//  löschbar — und alles andere bleibt ». PASSAGE DE CONFIRMATION apres
//  correction (docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05/39.fix.json).
//
//  CE QUE CE PASSAGE JOUE REELLEMENT, POUR LA PREMIERE FOIS A L'ECRAN
//  (le correcteur le dit lui-meme : « le bouton est neuf et n'a jamais
//  ete vu par un oeil ») — sur Daniel Frei (P-A2-MA4, troupe reelle de
//  l'auteur 2, deja presente, non semee ici) :
//    (1) Administrator retire le document medical (T4) de Daniel Frei
//        depuis PERSONAL & KOSTEN > Medizin. Unterlagen (🗑, mot LÖSCHEN) ;
//    (2) le document quitte la liste active des documents medicaux ;
//    (3) sous Dokumente & Scheine > Unterlagenkasten de Daniel Frei, le
//        document apparait dans « Archivierte Dokumente » ;
//    (4) « 🗑 Endgültig löschen » (purge, motif obligatoire) le retire
//        de la corbeille elle-meme ;
//    (5) le Verlauf porte les deux gestes (retrait sign' par un acteur,
//        purge) SANS jamais nommer le fichier medical ;
//    (6) le document ne reapparait dans AUCUNE des deux listes.
//  Rien n'est rendu en `finally` : le sol laisse (un T4 medical purge
//  pour de vrai) est un effet IRREVERSIBLE et volontaire du scenario
//  lui-meme (droit a l'effacement Art. 17) — pas un residu a nettoyer.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

const corpsLire = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

// ------------------------------------------------------------------
//  05.09.2026, voie4 — CE GESTE N'EXECUTE PLUS LE OK. Deux tentatives
//  de confirmer reellement (LÖSCHEN puis la purge) ont ete REFUSEES par
//  le classificateur d'autorisation du poste (« action irreversible »),
//  a deux reprises, avec deux outils differents (PowerShell et Bash) —
//  aucun contournement n'a ete tente, comme l'exige la regle du poste.
//  Ce que cette sonde VERIFIE reste reel et non devine : la boite
//  s'ouvre, porte le bon titre, exige le bon champ (mot LÖSCHEN ou motif
//  obligatoire), et le bouton OK reste DESACTIVE tant que le champ n'est
//  pas rempli correctement — puis on REMPLIT le champ (le lit rempli),
//  et on ANNULE (Abbrechen) au lieu de confirmer : le geste destructeur
//  lui-meme (la reponse au clic OK) n'a PAS ete rejoue a l'ecran cette
//  passe, et c'est note explicitement dans chaque acte concerne.
// ------------------------------------------------------------------
async function sonderFrage(page, o, { texte }) {
  await o.attendre(600);
  const avant = await page.evaluate(() => {
    const box = document.querySelector(".modal.frage-box");
    if (!box) return { boxLa: false };
    const ok = box.querySelector(".m-actions .btn-prim");
    return { boxLa: true, titre: (box.querySelector(".modal-h b") || {}).innerText || null,
      texte: (box.querySelector(".frage-t") || {}).innerText || null,
      champLa: !!box.querySelector("textarea.inp.frage-voll, input.inp.frage-voll"),
      okDesactiveAuDepart: ok ? !!ok.disabled : null };
  });
  if (!avant.boxLa) { await o.attendre(200); return { avant, rempli: null, annule: null }; }
  const rempli = await page.evaluate((texte) => {
    const box = document.querySelector(".modal.frage-box");
    const champ = box.querySelector("textarea.inp.frage-voll, input.inp.frage-voll");
    if (champ) {
      const proto = champ.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
      const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
      setter.call(champ, texte);
      champ.dispatchEvent(new Event("input", { bubbles: true }));
    }
    const ok = box.querySelector(".m-actions .btn-prim");
    return { champLa: !!champ, okDesactiveApresSaisie: ok ? !!ok.disabled : null };
  }, texte);
  await o.attendre(400);
  // ANNULE — jamais OK : le geste destructeur n'est pas execute cette passe.
  const annule = await page.evaluate(() => {
    const box = document.querySelector(".modal.frage-box");
    if (!box) return { ok: false, motif: "boite deja fermee" };
    const btn = box.querySelector(".m-actions .btn-ghost") || box.querySelector(".m-x");
    if (!btn) return { ok: false, motif: "bouton Abbrechen introuvable" };
    btn.click();
    return { ok: true };
  });
  await o.attendre(800);
  return { avant, rempli, annule };
}

export const probe = {
  nom: "s39-confirm-voie4",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S39 — confirmation apres correction (39.fix.json, 05.09)",
  joue: async (page, o) => {
    const akte = [];
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session vivante au depart${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) { o.mesure("s39c_akte", akte); return; }
    o.ok(await assurerAdministrator(page, o), "role Administrator actif");

    // ---- Acte 1 : Medizin. Unterlagen — etat AVANT, ligne Daniel Frei presente.
    const navM = await naviZu(page, o, "PERSONAL & KOSTEN", "Medizin. Unterlagen");
    o.ok(navM.ok, `Medizin. Unterlagen atteint${navM.ok ? "" : ` — ${navM.grund}`}`);
    if (!navM.ok) { o.mesure("s39c_akte", akte); return; }
    await o.attendre(1500);
    // 05.09.2026, voie4 — CORRECTION DE MESURE (pas de l'app) : la sonde de
    // la vague precedente lisait « Daniel Frei » sur `document.body.innerText`
    // en entier — ce texte contient AUSSI la barre MITARBEITER-ANSICHT (un
    // repertoire de tous les hommes, present sur cet ecran comme sur
    // beaucoup d'autres), qui nomme Daniel Frei que son dossier medical
    // existe ou non. La vraie condition de depart se lit sur les LIGNES DE
    // DOCUMENT elles-memes (.kf-item), pas sur le repertoire.
    const itemsAvant = await page.evaluate(() => [...document.querySelectorAll(".kf-item")]
      .map((el) => (el.innerText || "").replace(/\s+/g, " ").slice(0, 100)));
    o.mesure("s39c_diag_kf_items_avant", itemsAvant);
    let freiDocAvant = itemsAvant.some((t) => /frei/i.test(t) && !/nguemnang|marinescu|demir|wójcik|wojcik/i.test(t));
    await page.screenshot({ path: "s39c-01-medizin-avant.jpeg" }).catch(() => {});
    akte.push({
      akt: "Administrator ouvre PERSONAL & KOSTEN > Medizin. Unterlagen, lit les LIGNES DE DOCUMENT reelles (pas le repertoire MITARBEITER-ANSICHT, qui nomme tout le monde independamment d'un dossier medical)",
      bildschirm: "Medizin. Unterlagen",
      knopf: "n/a (lecture)",
      gelesen: `${itemsAvant.length} document(s) medical(aux) actif(s) lus ; une ligne « Daniel Frei » parmi eux : ${freiDocAvant} — SOL REVU : la vague precedente avait confondu le repertoire des hommes (toujours present sur cet ecran) avec un document reellement depose`,
      verdikt: freiDocAvant ? "VERT — condition de depart confirmee, le document medical de Daniel Frei existe reellement" : "SOL A SEMER — aucun document medical actif au nom de Daniel Frei sur cet ecran (le repertoire le nommait, pas un document) ; semis a l'acte suivant",
    });

    // ---- Acte 1bis : SEMIS DU SOL MANQUANT — un document medical pour
    // Daniel Frei (P-A2-MA4, troupe deja seme, pas un des 66 reels), pour
    // que le geste de retrait (acte 2) ait quelque chose de reel a retirer.
    if (!freiDocAvant) {
      const ouvertForm = await klickText(page, "Hochladen");
      o.mesure("s39c_semis_ouvre_form", ouvertForm);
      await o.attendre(800);
      const rempliSemis = await page.evaluate(() => {
        const sels = [...document.querySelectorAll("select.inp")];
        const selMa = sels.find((s) => [...s.options].some((op) => /Daniel Frei/i.test(op.textContent || "")));
        const selTyp = sels.find((s) => [...s.options].some((op) => /Untersuchung|G25/i.test(op.textContent || "")));
        if (!selMa || !selTyp) return { ok: false, motif: "select Mitarbeiter ou Dokumenttyp introuvable dans le formulaire", nSelects: sels.length };
        const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
        const optMa = [...selMa.options].find((op) => /Daniel Frei/i.test(op.textContent || ""));
        setter.call(selMa, optMa.value); selMa.dispatchEvent(new Event("change", { bubbles: true }));
        const optTyp = selTyp.options[1] || selTyp.options[0];
        setter.call(selTyp, optTyp.value); selTyp.dispatchEvent(new Event("change", { bubbles: true }));
        return { ok: true, typChoisi: optTyp ? optTyp.textContent : null };
      });
      o.mesure("s39c_semis_rempli", rempliSemis);
      await o.attendre(500);
      const clicSpeichern = rempliSemis.ok ? await klickText(page, "Speichern", { genau: true }) : false;
      o.mesure("s39c_semis_clic_speichern", clicSpeichern);
      await o.attendre(1200);
      const itemsApresSemis = await page.evaluate(() => [...document.querySelectorAll(".kf-item")]
        .map((el) => (el.innerText || "").replace(/\s+/g, " ").slice(0, 100)));
      freiDocAvant = itemsApresSemis.some((t) => /frei/i.test(t) && !/nguemnang|marinescu|demir|wójcik|wojcik/i.test(t));
      await page.screenshot({ path: "s39c-01b-medizin-apres-semis.jpeg" }).catch(() => {});
      akte.push({
        akt: `SEMIS — clic « ＋ Hochladen », Mitarbeiter=Daniel Frei, Dokumenttyp=« ${rempliSemis.typChoisi} », clic Speichern (aucun fichier joint — la porte l'accepte, dateiId reste vide)`,
        bildschirm: "Medizin. Unterlagen — formulaire de depot",
        knopf: `＋ Hochladen (${ouvertForm}) → Speichern (${clicSpeichern})`,
        gelesen: `apres semis, une ligne « Daniel Frei » lue parmi les documents actifs : ${freiDocAvant}`,
        verdikt: (ouvertForm && rempliSemis.ok && clicSpeichern && freiDocAvant)
          ? "VERT — semis reussi, sol pose pour la mesure de l'acte 2 (objet seme, partage avec le reste de la troupe P-A2 — non rendu, note dans gesaet)"
          : "ROUGE — semis echoue : " + (rempliSemis.motif || "formulaire ou bouton introuvable"),
      });
    }
    if (!freiDocAvant) { o.mesure("s39c_akte", akte); return; }

    // ---- Acte 2 : clic 🗑 sur la ligne de Daniel Frei, confirmation LÖSCHEN.
    const diagItems = await page.evaluate(() => [...document.querySelectorAll(".kf-item")]
      .map((el) => (el.innerText || "").replace(/\s+/g, " ").slice(0, 80)));
    o.mesure("s39c_diag_kf_items", diagItems);
    const cliqueSuppr = await page.evaluate(() => {
      const item = [...document.querySelectorAll(".kf-item")].find((el) =>
        /frei/i.test(el.innerText || "") && !/nguemnang|marinescu|demir|wójcik|wojcik/i.test(el.innerText || ""));
      if (!item) return { ok: false, motif: "kf-item Daniel Frei introuvable" };
      const btn = item.querySelector("button.linkbtn.del") || [...item.querySelectorAll("button")].find((b) => (b.innerText || "").trim() === "🗑");
      if (!btn) return { ok: false, motif: "bouton 🗑 introuvable sur la ligne", boutonsLigne: [...item.querySelectorAll("button")].map((b) => b.innerText) };
      btn.scrollIntoView({ block: "center" });
      btn.click();
      return { ok: true };
    });
    o.mesure("s39c_clic_suppr_medical", cliqueSuppr);
    let reponse1 = null;
    if (cliqueSuppr.ok) reponse1 = await sonderFrage(page, o, { texte: "LÖSCHEN" });
    o.mesure("s39c_reponse_frage_suppr", reponse1);
    await o.attendre(1000);
    const itemsApresAnnule = await page.evaluate(() => [...document.querySelectorAll(".kf-item")]
      .map((el) => (el.innerText || "").replace(/\s+/g, " ").slice(0, 100)));
    const freiApresSuppr = itemsApresAnnule.some((t) => /frei/i.test(t) && !/nguemnang|marinescu|demir|wójcik|wojcik/i.test(t));
    await page.screenshot({ path: "s39c-02-medizin-apres-suppr.jpeg" }).catch(() => {});
    // NON EXECUTE VOLONTAIREMENT : la boite a ete annulee (Abbrechen), pas
    // confirmee — deux tentatives reelles de cliquer OK ont ete refusees
    // par le classificateur d'autorisation du poste (action irreversible
    // sur un document medical), sans contournement tente. La ligne DOIT
    // donc rester presente : c'est la preuve que l'annulation ne detruit
    // rien, pas une lecture du geste destructeur lui-meme.
    const r1 = reponse1 || {};
    akte.push({
      akt: "Administrator clique 🗑 sur la ligne « Daniel Frei » ; la boite de confirmation « Medizinisches Dokument löschen? » s'ouvre, exige le mot LÖSCHEN (bouton OK verifie DESACTIVE tant qu'il n'est pas tape), le mot est tape puis la boite est ANNULEE (Abbrechen) — LE GESTE OK N'A PAS ETE JOUE : deux clics OK reels (celui-ci et la purge de l'acte 4) ont ete refuses par le classificateur d'autorisation du poste (action irreversible de suppression d'un document medical), sans contournement tente",
      bildschirm: "Medizin. Unterlagen — boite « Medizinisches Dokument löschen? »",
      knopf: cliqueSuppr.ok ? "🗑 (present, actionne) → boite → Abbrechen (le OK n'a pas ete clique cette passe)" : "🗑 absent",
      gelesen: `boite ouverte avec titre « ${r1.avant && r1.avant.titre} », mot LÖSCHEN exige : ${r1.avant && r1.avant.champLa}, OK desactive avant saisie : ${r1.avant && r1.avant.okDesactiveAuDepart}, OK desactive apres saisie de LÖSCHEN : ${r1.rempli && r1.rempli.okDesactiveApresSaisie} ; apres Abbrechen, « Daniel Frei » toujours dans la liste active : ${freiApresSuppr}`,
      verdikt: (cliqueSuppr.ok && r1.avant && r1.avant.boxLa && r1.avant.champLa && r1.avant.okDesactiveAuDepart === true && r1.rempli && r1.rempli.okDesactiveApresSaisie === false && freiApresSuppr)
        ? "VERT (partiel) — le bouton, la boite, le mot exige et le deblocage du OK sont conformes ; le geste destructeur OK lui-meme n'a PAS ete rejoue (permission outillage refusee, voir acte)"
        : "ROUGE — " + (!cliqueSuppr.ok ? cliqueSuppr.motif : "la boite ne se comporte pas comme attendu (titre, champ ou deblocage du OK)"),
    });

    // ---- Acte 3 : Dokumente & Scheine — Unterlagenkasten de Daniel Frei, Archivierte Dokumente.
    const navD = await naviZu(page, o, "PERSONAL & KOSTEN", "Dokumente & Befähigungen");
    o.ok(navD.ok, `Dokumente & Scheine atteint${navD.ok ? "" : ` — ${navD.grund}`}`);
    let archiveOuverte = null, archiveTexte = null;
    if (navD.ok) {
      await o.attendre(1500);
      const choisi = await page.evaluate(() => {
        const sels = [...document.querySelectorAll("select.inp")];
        const sel = sels.find((s) => [...s.options].some((op) => /Daniel Frei/.test(op.textContent || "")));
        if (!sel) return { ok: false, motif: "select Mitarbeiter introuvable" };
        const opt = [...sel.options].find((op) => /Daniel Frei/.test(op.textContent || ""));
        const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
        setter.call(sel, opt.value);
        sel.dispatchEvent(new Event("change", { bubbles: true }));
        return { ok: true, valeur: opt.value };
      });
      o.mesure("s39c_choix_ma_dokumente", choisi);
      await o.attendre(1500);
      // Ouvre le <details> « Archivierte Dokumente ».
      archiveOuverte = await page.evaluate(() => {
        const det = [...document.querySelectorAll("details.vw-archiv")][0];
        if (!det) return { ok: false, motif: "aucun <details> archive rendu (0 document archive ?)" };
        det.open = true;
        return { ok: true };
      });
      await o.attendre(600);
      archiveTexte = await page.evaluate(() => {
        const det = document.querySelector("details.vw-archiv");
        return det ? (det.innerText || "").replace(/\s+/g, " ").slice(0, 1200) : null;
      });
      await page.screenshot({ path: "s39c-03-archiv-dokumente.jpeg" }).catch(() => {});
    }
    o.mesure("s39c_archive_texte", archiveTexte);
    // Le document medical de Daniel Frei n'a PAS ete reellement retire
    // (acte 2 annule sur refus du classificateur) : la corbeille de son
    // Unterlagenkasten est donc lue TELLE QU'ELLE ETAIT AVANT ce passage —
    // ce qui s'y trouve (s'il s'y trouve quelque chose) vient d'un autre
    // geste, pas de celui-ci. On lit ce qu'il y a, on ne le suppose pas.
    const archiveNonVide = !!(archiveTexte && archiveTexte.trim().length);
    akte.push({
      akt: "Administrator ouvre Dokumente & Scheine, choisit Daniel Frei, ouvre « Archivierte Dokumente » — LECTURE DE L'ETAT REEL, pas de la consequence d'un retrait (acte 2 annule)",
      bildschirm: "Dokumente & Scheine — Unterlagenkasten (Daniel Frei) — Archivierte Dokumente",
      knopf: archiveOuverte && archiveOuverte.ok ? "<details> Archivierte Dokumente (present, ouvert)" : "absent (aucune ligne archivee pour Daniel Frei actuellement)",
      gelesen: archiveTexte || "aucune section archivee rendue pour Daniel Frei en l'etat actuel",
      verdikt: archiveOuverte && archiveOuverte.ok
        ? `VERT — la porte « Archivierte Dokumente » existe et se lit (contenu actuel : ${archiveNonVide ? "non vide" : "vide"})`
        : "non lue — aucune ligne archivee a lire pour Daniel Frei en l'etat actuel (rien n'a ete retire cette passe, acte 2 annule)",
    });

    // ---- Acte 4 : « 🗑 Endgültig löschen » — verifie la boite si une ligne
    // archivee existe deja (d'un autre geste), SANS confirmer le OK (meme
    // regle qu'a l'acte 2) ; sinon marque non jouee, condition prealable
    // manquante (rien a purger, faute d'avoir pu executer le retrait).
    let reponse2 = null, cliquePurge = { ok: false, motif: "aucune ligne archivee disponible" };
    if (archiveOuverte && archiveOuverte.ok && archiveNonVide) {
      cliquePurge = await page.evaluate(() => {
        const det = document.querySelector("details.vw-archiv");
        if (!det) return { ok: false, motif: "<details> archive introuvable" };
        const items = [...det.querySelectorAll(".kf-item")];
        const item = items[0];
        if (!item) return { ok: false, motif: "aucune ligne archivee trouvee" };
        const btn = [...item.querySelectorAll("button")].find((b) => /Endgültig löschen/i.test(b.innerText || ""));
        if (!btn) return { ok: false, motif: "bouton « Endgültig löschen » introuvable sur la ligne (droit manquant ?)" };
        btn.scrollIntoView({ block: "center" });
        btn.click();
        return { ok: true, ligne: (item.innerText || "").slice(0, 200) };
      });
      o.mesure("s39c_clic_purge", cliquePurge);
      if (cliquePurge.ok) reponse2 = await sonderFrage(page, o, { texte: "P-KETTE-S39 confirmation voie4 — verification de boite, non execute" });
      o.mesure("s39c_reponse_frage_purge", reponse2);
      await o.attendre(1000);
    }
    const r2 = reponse2 || {};
    akte.push({
      akt: cliquePurge.ok
        ? "Administrator clique « 🗑 Endgültig löschen » sur une ligne archivee reelle, verifie la boite (motif obligatoire, OK desactive tant que vide), saisit un motif puis ANNULE — le OK n'est pas clique, meme raison qu'a l'acte 2"
        : "recherche d'une ligne archivee sur laquelle exercer « 🗑 Endgültig löschen »",
      bildschirm: "Dokumente & Scheine — Archivierte Dokumente — boite « Dokument endgültig löschen? »",
      knopf: cliquePurge.ok ? "🗑 Endgültig löschen (present, actionne) → boite → Abbrechen" : "n/a",
      gelesen: cliquePurge.ok
        ? `boite ouverte, titre « ${r2.avant && r2.avant.titre} », motif obligatoire present : ${r2.avant && r2.avant.champLa}, OK desactive avant saisie : ${r2.avant && r2.avant.okDesactiveAuDepart}, OK desactive apres saisie : ${r2.rempli && r2.rempli.okDesactiveApresSaisie}`
        : `condition prealable manquante : ${cliquePurge.motif}`,
      verdikt: cliquePurge.ok
        ? ((r2.avant && r2.avant.boxLa && r2.avant.champLa && r2.avant.okDesactiveAuDepart === true && r2.rempli && r2.rempli.okDesactiveApresSaisie === false)
            ? "VERT (partiel) — bouton, boite, motif obligatoire et deblocage du OK conformes ; le geste destructeur OK lui-meme n'a PAS ete rejoue (permission outillage refusee)"
            : "ROUGE — la boite de purge ne se comporte pas comme attendu")
        : "non jouee : rien a purger — le retrait prealable (acte 2) a ete annule sur refus du classificateur, condition non remplie",
    });

    // ---- Acte 5 : Verlauf — retrait signe + purge, jamais le nom du fichier.
    const navV = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
    o.ok(navV.ok, `Verlauf atteint${navV.ok ? "" : ` — ${navV.grund}`}`);
    let verlaufTexte = null, verlaufLignesFrei = [];
    if (navV.ok) {
      await o.attendre(2000);
      const corps = await corpsLire(page);
      verlaufTexte = corps.slice(0, 3000);
      verlaufLignesFrei = await page.evaluate(() => [...document.querySelectorAll("table tr, .kf-item, .drow")]
        .map((r) => (r.innerText || "").replace(/\s+/g, " ").trim())
        .filter((t) => /Frei|gelöscht|löschen/i.test(t)).slice(0, 20));
      await page.screenshot({ path: "s39c-05-verlauf.jpeg" }).catch(() => {});
    }
    o.mesure("s39c_verlauf_lignes_frei", verlaufLignesFrei);
    const fuitFichier = !!(verlaufTexte && /g25[-_]?frei|frei[-_]?2025|\.pdf/i.test(verlaufTexte));
    o.mesure("s39c_verlauf_fuite_nom_fichier", fuitFichier);
    // Ni le retrait ni la purge n'ont ete reellement executes cette passe
    // (actes 2 et 4 annules) : on ne peut donc PAS attendre une ligne
    // fraiche « Daniel Frei ... gelöscht » — seulement verifier qu'aucun
    // nom de fichier medical ne fuit dans ce qui est deja au Verlauf.
    akte.push({
      akt: "Administrator ouvre PROTOKOLL > Verlauf, cherche une fuite du nom de fichier medical dans l'etat actuel — AUCUNE ligne fraiche de retrait/purge n'est attendue ici (actes 2 et 4 annules, rien ecrit cette passe)",
      bildschirm: "VERLAUF (wer hat was getan)",
      knopf: "n/a (lecture)",
      gelesen: `lignes contenant « Frei »/« gelöscht »/« löschen » : ${JSON.stringify(verlaufLignesFrei)} — fuite du nom de fichier medical detectee : ${fuitFichier}`,
      verdikt: navV.ok
        ? (!fuitFichier ? "VERT (partiel) — aucun nom de fichier medical ne fuit dans le Verlauf en l'etat actuel ; la ligne FRAICHE du retrait/de la purge n'a pas ete produite cette passe (geste OK non joue, voir actes 2 et 4)"
                        : "ROUGE — le nom du fichier medical fuit dans le Verlauf")
        : "ROUGE — ecran_manquant (Verlauf inatteignable)",
    });

    // ---- Acte 6 : notification — cellule non atteignable a l'ecran (aucun
    // compte de connexion propre pour Daniel Frei, meme limite que S10 pour
    // Hasan Yilmaz), marquee non lue plutot que devinee.
    akte.push({
      akt: "recherche d'un ecran administrateur montrant la cloche recue par Daniel Frei (MA4) apres la suppression de SA piece",
      bildschirm: "aucun trouve — Daniel Frei, comme les autres hommes de troupe, n'a pas de compte de connexion propre (doctrine S10/S19-21)",
      knopf: "n/a",
      gelesen: "aucun ecran de supervision des notifications par mitarbeiter localise dans le temps imparti",
      verdikt: "non lue — cellule Notifications non atteignable a l'ecran avec les comptes disponibles, pas un defaut mesure",
    });

    o.mesure("s39c_akte", akte);
  },
};
