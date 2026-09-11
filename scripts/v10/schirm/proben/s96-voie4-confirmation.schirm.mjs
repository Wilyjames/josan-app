// ============================================================
//  05.09.2026 — voie4 · PASSAGE DE CONFIRMATION S96 (remesure, apres
//  correction du correcteur — S96.fix.json).
//
//  L'UNIQUE cellule ROUGE du lauf initial (S98/S96 voie5, 05.09) etait
//  « Abschluss — les mois clos partent », attendu « 0 Abschluss — ET LA
//  REGLE EST DITE A L'ECRAN », lu « non lue : aucun Monatsabschluss
//  localise ». Le correcteur a REPARE un defaut d'ecran reel (aucune
//  mesure de code) et pose 3 lignes neuves, TOUJOURS SANS executer le
//  geste global (Werksreset) sur la base d'exploitation :
//    (a) MonatsAbschluss.jsx — telegramme en pied de panneau, rendu
//        mois OUVERT comme mois FERME.
//    (b) DiagnoseView.jsx — la boite « Werksreset ausführen? » annonce
//        desormais « 🔒 Monat geschlossen → offen » dans ses details,
//        AVANT le mot WERKSRESET.
//    (c) DiagnoseView.jsx — la carte MASTER-SCHALTER « Sortie d'usine »
//        ne montre plus `backup:werksreset:latest` en clair, mais la
//        DATE de la photo (ou « — »).
//  Ce lot REJOUE (a) en lisant l'ecran Lohn (automatisch), et (b)+(c)
//  en ouvrant reellement la boite du Werksreset SANS taper le mot ni
//  cliquer OK (rien n'est execute — regle (4) du mesureur : le geste
//  global reste hors mesure sur la base partagee par 4 autres voies).
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { profilWechseln } from "./_s41-42-voie3-gemeinsam.mjs";
import { klickText } from "../../gemeinsam.mjs";

const corps = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

const AKTE = [];
const noterActe = (acte, bildschirm, knopf, gelesen, verdikt) => {
  AKTE.push({ akt: acte, bildschirm, knopf, gelesen: typeof gelesen === "string" ? gelesen : JSON.stringify(gelesen), verdikt });
};

export const probe = {
  nom: "s96-voie4-confirmation",
  braucht: "sitzung",
  origine: "S96.json + S96.fix.json — passage de confirmation voie4 (S96), 3 lignes reparees par le correcteur",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) { o.mesure("s96_akte", AKTE); return; }
    o.ok(await assurerAdministrator(page, o), "role Administrator actif");

    // ---- (a) MonatsAbschluss — le telegramme du verrou de paie.
    const roleLohn = await profilWechseln(page, o, "Lohnbuchhaltung");
    noterActe("Bascule vers le role Lohnbuchhaltung (« Profil wechseln »)", "Profil wechseln", "Lohnbuchhaltung",
      roleLohn, roleLohn.ok ? "role actif" : `ROUGE — ${roleLohn.grund}`);
    let navLohn = { ok: false };
    if (roleLohn.ok) {
      navLohn = await naviZu(page, o, "VERWALTUNG", "Lohn (automatisch)");
      noterActe("Navigation vers Lohn (automatisch)", "VERWALTUNG > Lohn (automatisch)", "Lohn (automatisch)",
        navLohn, navLohn.ok ? "ecran atteint" : `ROUGE — ${navLohn.grund}`);
    }
    await o.attendre(2000);
    let telegramme = { present: false, texte: null };
    if (navLohn.ok) {
      const t = await corps(page);
      const iTele = t.indexOf("Werksreset ausgeführt");
      const zone = iTele >= 0 ? t.slice(iTele, iTele + 260) : null;
      telegramme = {
        present: /Werksreset ausgeführt/.test(t) && /Monat geschlossen/.test(t) && /→\s*offen/.test(t)
          && /Vorher wird ein vollständiges Backup angelegt/.test(t),
        texte: zone,
      };
    }
    o.mesure("s96_telegramme_abschluss", telegramme);
    noterActe("Lecture du pied du panneau MonatsAbschluss (mode Monat, defaut)", "Lohn (automatisch) > Monat", "n/a (lecture)",
      telegramme.texte || "phrase absente de l'ecran", telegramme.present ? "VERT — la regle du verrou de paie est dite a l'ecran" : "ROUGE — phrase absente");
    o.ok(telegramme.present, `MonatsAbschluss porte le telegramme « Werksreset ausgeführt: Monat geschlossen → offen · Vorher wird ein vollständiges Backup angelegt … » (lu : ${JSON.stringify(telegramme.texte)})`);
    await page.screenshot({ path: "s96-confirm-01-abschluss-telegramme.jpeg", type: "jpeg", quality: 70 }).catch(() => {});

    // ---- (b)+(c) DiagnoseView — boite Werksreset (ouverte puis ANNULEE,
    //      rien n'est execute) + carte MASTER-SCHALTER.
    o.ok(await assurerAdministrator(page, o), "retour au role Administrator (pour System-Health)");
    const navDiag = await naviZu(page, o, "SYSTEM", "System-Health");
    o.ok(navDiag.ok, `System-Health atteint${navDiag.ok ? "" : ` — ${navDiag.grund}`}`);
    if (!navDiag.ok) { o.mesure("s96_akte", AKTE); return; }
    await o.attendre(1800);

    const carteAvant = await page.evaluate(() => {
      const rows = [...document.querySelectorAll(".drow")];
      // 11.09.2026 (examen général) : la carte s'appelle « Werksreset » depuis ce jour ; l'ancien titre « Sortie d'usine » rendait un faux rouge.
      const r = rows.find((x) => /Werksreset|Sortie d'usine/.test(x.innerText || ""));
      return r ? (r.innerText || "").replace(/\s+/g, " ") : null;
    });
    const carteSansCle = carteAvant && !/backup:werksreset:latest/i.test(carteAvant);
    o.mesure("s96_carte_master_schalter", carteAvant);
    noterActe("Lecture de la carte MASTER-SCHALTER « 🏭 Sortie d'usine »", "System-Health", "n/a (lecture)",
      carteAvant, carteSansCle ? "VERT — la carte ne montre plus la cle technique" : "ROUGE — la cle backup:werksreset:latest est encore visible");
    o.ok(carteSansCle, `la carte « Sortie d'usine » nomme une date (ou « — »), jamais « backup:werksreset:latest » (lu : ${JSON.stringify(carteAvant)})`);

    const ouvertBoite = await klickText(page, "Werksreset ausführen");
    noterActe("Clic reel sur « Werksreset ausführen » (carte MASTER-SCHALTER)", "System-Health", "Werksreset ausführen",
      { ouvertBoite }, ouvertBoite ? "boite ouverte" : "ROUGE — bouton introuvable/inactif");
    await o.attendre(900);

    const detailsBoite = await page.evaluate(() => {
      const box = document.querySelector(".modal.frage-box, .frage-box");
      return box ? (box.innerText || "").replace(/\s+/g, " ") : null;
    });
    o.mesure("s96_boite_werksreset_details", detailsBoite);
    const ligneVerrou = detailsBoite && /🔒/.test(detailsBoite) && /Monat geschlossen/.test(detailsBoite) && /offen/.test(detailsBoite);
    // La ligne doit se lire AVANT le mot WERKSRESET (position stricte, comme
    // le fix.json le mesure au banc) : on verifie l'ordre des deux marqueurs.
    const ordreCorrect = detailsBoite && ligneVerrou
      ? detailsBoite.indexOf("Monat geschlossen") < detailsBoite.indexOf("WERKSRESET")
      : false;
    noterActe("Lecture des « details » de la boite « Werksreset ausführen? » AVANT tout mot tape", "System-Health (modale)", "n/a (lecture)",
      detailsBoite, (ligneVerrou && ordreCorrect) ? "VERT — « 🔒 Monat geschlossen → offen » annoncee avant le mot WERKSRESET" : "ROUGE — ligne absente ou mal placee");
    o.ok(!!ligneVerrou, `la boite annonce « 🔒 Monat geschlossen → offen » (lu : ${JSON.stringify(detailsBoite)})`);
    o.ok(ordreCorrect, "la ligne du verrou de paie precede le champ du mot WERKSRESET (pas apres, pas noyee)");
    await page.screenshot({ path: "s96-confirm-02-boite-werksreset.jpeg", type: "jpeg", quality: 70 }).catch(() => {});

    // ---- FERMETURE SANS RIEN EXECUTER : geste global hors mesure (regle 4).
    const annule = await klickText(page, "Abbrechen") || await klickText(page, "×", { genau: true });
    await o.attendre(600);
    const boiteFermee = await page.evaluate(() => !document.querySelector(".modal.frage-box, .frage-box"));
    noterActe("Fermeture par Abbrechen — AUCUN mot tape, AUCUN OK clique", "System-Health (modale)", "Abbrechen",
      { annule, boiteFermee }, boiteFermee ? "boite fermee, rien execute" : "ROUGE — la boite est restee ouverte");
    o.ok(boiteFermee, "la boite se ferme par Abbrechen sans qu'aucun Werksreset ait ete lance sur la base d'exploitation");
    noterActe("EXECUTION reelle du Werksreset (motif + mot exact + OK)", "System-Health (modale)", "Werksreset ausführen",
      "non joue", "non jouee : geste global (ecriture globale non prefixee sur la base d'exploitation reelle, partagee avec 4 autres voies actives)");

    o.mesure("s96_akte", AKTE);
  },
};
