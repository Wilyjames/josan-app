// ============================================================
//  06.09.2026 — KONF2, voie2 · CONFIRMATION A L'ECRAN des correctifs
//  S94 / S95 / S96 (ordre de le propriétaire, 05.09 19h30 puis 19h50 : on NE
//  rejoue PAS les scenarios, on confirme SEULEMENT les lignes
//  repariert[] des .fix.json du 05.09).
//
//  CE QUE CETTE SONDE JOUE, ET POURQUOI SI PEU :
//   - S94, ligne 5 (« Abschluss — faux rouge corrige DANS LA SONDE,
//     pas dans l'app ») : le correcteur a ajoute a
//     s94-gebautes-foto-platte-voll.schirm.mjs la navigation
//     STEUERUNG > « Monat & Statistik » + la lecture du panneau
//     MONATSABSCHLUSS (App.jsx l.1594/l.6586). On rejoue ICI le MEME
//     geste (meme groupe, meme entree, meme lecture) pour confirmer que
//     l'instrument corrige lit bien LA BONNE cellule — acte
//     « Sonde korrigiert — wieder gespielt ».
//   - S94, lignes 1-4 (cloche de restauration, bandeau de coupure, blob
//     orphelin, `wer` explicite) : chacune n'existe QUE si une
//     restauration reelle (backupWiederherstellen) tourne sur la base —
//     un GESTE GLOBAL. La mission du 06.09 l'interdit sans exception
//     (« aucune restauration globale ») et le fix.json le confirme lui-
//     meme (offen : « interdit au mesureur sur la base d'EXPLOITATION »,
//     preuve rendue en MACHINE, pas a l'ecran). AUCUNE action de page
//     n'est jouee pour ces quatre lignes : kein Bildschirm, pose au
//     rendu final, pas ici.
//   - S95, ligne unique (cloche de reset a la chefin) : n'existe QUE si
//     `dashboardsZuruecksetzen` (le bouton « Tabellen ») s'execute — une
//     REMISE A ZERO DES DASHBOARDS, elle aussi interdite sans exception.
//     Le fix.json le dit lui-meme (« methode » : joue EN MACHINE,
//     « puisque l'execution du reset est un geste global interdit a
//     l'ecran sur la base d'exploitation »). AUCUNE action de page.
//   - S96, lignes 1-3 (telegramme du verrou de paie en pied de panneau,
//     annonce dans la boite du Werksreset AVANT le mot, carte
//     MASTER-SCHALTER sans la cle technique) : ce sont des TEXTES
//     STATIQUES / une boite qu'on peut OUVRIR ET LIRE SANS l'executer
//     (on ne tape jamais le mot, on ne clique jamais le OK du modal) —
//     aucun geste global requis. Jouees reellement ici, boite fermee par
//     Abbrechen.
//   - S96, ligne 4 (coherence KOMPLETT_LEEREN / ZUSATZ_BACKUP_KEYS) :
//     assertion de code pure (test unitaire sur deux tableaux JS) — aucune
//     surface d'ecran : kein Bildschirm, pose au rendu, pas ici.
//
//  Langue forcee a l'allemand (meme geste que s94-gebautes-foto-platte-
//  voll) : les quatre cles du telegramme S96 et la ligne du verrou du
//  modal sont assemblees par tt() et varient par langue (verifie dans
//  src/i18n.auto.js) ; seule la carte « Sortie d'usine » est un texte
//  invariant (identique de/fr/en/pl/ro). Fixer « de » rend toutes les
//  lectures comparables au texte cite par S96.fix.json.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

const corps = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

const AKTE = [];
const noterActe = (acte, bildschirm, knopf, gelesen, verdikt) => {
  AKTE.push({ akt: acte, bildschirm, knopf, gelesen: typeof gelesen === "string" ? gelesen : JSON.stringify(gelesen), verdikt });
};

export const probe = {
  nom: "s94-96-konf2-voie2",
  braucht: "sitzung",
  origine: "S94.fix.json (ligne 5) + S96.fix.json (lignes 1-3) — confirmation KONF2 voie2, lot S94/S95/S96",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) { o.mesure("s94_96_akte", AKTE); return; }
    o.ok(await assurerAdministrator(page, o), "role Administrator actif");

    // Langue forcee a l'allemand (voir en-tete) — meme geste que le
    // correcteur S94 (s94-gebautes-foto-platte-voll.schirm.mjs).
    const langueRemise = await page.evaluate(() => {
      const sel = document.querySelector("select.mbt-lang");
      if (!sel || sel.value === "de") return sel ? "deja_de" : "select_absent";
      const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
      setter.call(sel, "de");
      sel.dispatchEvent(new Event("change", { bubbles: true }));
      return "remise_de";
    });
    o.mesure("s94_96_langue_remise_allemand", langueRemise);
    if (langueRemise === "remise_de") await o.attendre(1200);

    // ============================================================
    //  S94 ligne 5 — Sonde korrigiert : STEUERUNG > « Monat & Statistik »
    //  doit se rendre pour master, et le panneau MONATSABSCHLUSS doit s'y
    //  lire. Meme geste que la sonde corrigee au depot.
    //  Meme navigation sert de lecture minimale pour S96 ligne 1 (le
    //  telegramme du verrou de paie vit en pied de CE MEME panneau,
    //  mode nurZustand — beweis S96 ①②④).
    // ============================================================
    const navMonat = await naviZu(page, o, "STEUERUNG", "Monat & Statistik");
    o.mesure("s94_96_navigation_monatsabschluss", navMonat);
    noterActe(
      "Sonde korrigiert — wieder gespielt : naviZu(STEUERUNG, « Monat & Statistik »)",
      "STEUERUNG > Monat & Statistik", "Monat & Statistik", navMonat,
      navMonat.ok ? "VERT — ecran atteint (le faux rouge de navigation ne se reproduit pas)" : `ROUGE — ${navMonat.grund || `actif : ${navMonat.aktiv}`}`,
    );
    o.ok(navMonat.ok, `l'ecran « Monat & Statistik » (ou vit MONATSABSCHLUSS) se rend pour master${navMonat.ok ? "" : ` — ${navMonat.grund || `actif : ${navMonat.aktiv}`}`}`);

    if (navMonat.ok) {
      await o.attendre(1500);
      const abschluss = await page.evaluate(() => {
        const sec = [...document.querySelectorAll(".sec")]
          .find((s) => /MONATSABSCHLUSS/i.test(s.innerText || ""));
        if (!sec) return { gefunden: false };
        const t = (sec.innerText || "").replace(/\s+/g, " ").trim();
        const iTele = t.indexOf("Werksreset ausgeführt");
        return {
          gefunden: true, titel: t.slice(0, 120),
          geschlossen: /geschlossen/i.test(t), bereit: /bereit/i.test(t),
          telegramme: iTele >= 0 ? t.slice(iTele, iTele + 220) : null,
        };
      });
      o.mesure("s94_96_monatsabschluss_zustand", abschluss);
      noterActe(
        "Lecture du panneau MONATSABSCHLUSS sur « Monat & Statistik » (repere de la sonde S94 corrigee)",
        "STEUERUNG > Monat & Statistik", "n/a (lecture)", abschluss,
        abschluss.gefunden ? "VERT — le panneau MONATSABSCHLUSS est lu (pas un ecran non localise)" : "ROUGE — panneau introuvable",
      );
      o.ok(abschluss.gefunden, `le panneau MONATSABSCHLUSS est lisible sur « Monat & Statistik » (etat lu : ${JSON.stringify(abschluss)})`);

      const telegPresent = !!(abschluss.telegramme
        && /Werksreset ausgeführt/.test(abschluss.telegramme)
        && /Monat geschlossen/.test(abschluss.telegramme)
        && /→\s*offen/.test(abschluss.telegramme)
        && /vollständiges Backup angelegt/.test(abschluss.telegramme));
      noterActe(
        "S96 ligne 1 — lecture du telegramme du verrou de paie en pied du MEME panneau (mode nurZustand)",
        "STEUERUNG > Monat & Statistik", "n/a (lecture)", abschluss.telegramme || "phrase absente de l'ecran",
        telegPresent ? "VERT — « 🏭 Werksreset ausgeführt: Monat geschlossen → offen · Vorher wird ein vollständiges Backup angelegt … » lu tel quel" : "ROUGE — telegramme absent ou incomplet",
      );
      o.ok(telegPresent, `le telegramme du verrou de paie se lit en pied du panneau (lu : ${JSON.stringify(abschluss.telegramme)})`);
      await page.screenshot({ path: "C:/Users/wilfr/josan-app/docs/AUTOPILOT/V10/BILDER/2026-09-05-KONF2/s94-96-konf2-voie2-01-monatsabschluss.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
    } else {
      noterActe(
        "S96 ligne 1 — lecture du telegramme (memes prealables que la ligne precedente)",
        "STEUERUNG > Monat & Statistik", "n/a (lecture)", "non lu : ecran MONATSABSCHLUSS non atteint",
        "ROUGE — ecran non atteint, telegramme non lu",
      );
    }

    // ============================================================
    //  S96 lignes 2 et 3 — carte MASTER-SCHALTER (System-Health) : la
    //  ligne « 🏭 Sortie d'usine » ne montre plus la cle technique, et la
    //  boite de confirmation (ouverte puis ANNULEE, RIEN exécuté) annonce
    //  desormais le verrou de paie avant le mot WERKSRESET.
    // ============================================================
    o.ok(await assurerAdministrator(page, o), "retour au role Administrator (System-Health est un ecran master)");
    const navDiag = await naviZu(page, o, "SYSTEM", "System-Health");
    o.mesure("s94_96_navigation_system_health", navDiag);
    o.ok(navDiag.ok, `l'ecran « System-Health » (DiagnoseView) se rend${navDiag.ok ? "" : ` — ${navDiag.grund || `actif : ${navDiag.aktiv}`}`}`);
    if (!navDiag.ok) {
      noterActe("S96 ligne 3 — lecture de la carte MASTER-SCHALTER « Sortie d'usine »", "System-Health", "n/a (lecture)", "non lu : ecran non atteint", "ROUGE — ecran non atteint");
      noterActe("S96 ligne 2 — lecture des details de la boite « Werksreset ausführen? »", "System-Health (modale)", "n/a (lecture)", "non lu : ecran non atteint", "ROUGE — ecran non atteint");
      o.mesure("s94_96_akte", AKTE);
      return;
    }
    await o.attendre(1800);

    const carteMasterSchalter = await page.evaluate(() => {
      const rows = [...document.querySelectorAll(".drow")];
      const r = rows.find((x) => /🏭/.test(x.innerText || ""));
      return r ? (r.innerText || "").replace(/\s+/g, " ").trim() : null;
    });
    const carteSansCle = !!carteMasterSchalter && !/backup:werksreset:latest/i.test(carteMasterSchalter);
    o.mesure("s94_96_carte_master_schalter", carteMasterSchalter);
    noterActe(
      "S96 ligne 3 — lecture de la carte MASTER-SCHALTER « 🏭 Sortie d'usine »",
      "System-Health", "n/a (lecture)", carteMasterSchalter || "ligne « 🏭 » introuvable",
      carteSansCle ? "VERT — la carte nomme une date (ou « — »), plus la cle technique" : "ROUGE — cle backup:werksreset:latest encore visible, ou ligne introuvable",
    );
    o.ok(carteSansCle, `la carte « Sortie d'usine » ne montre plus « backup:werksreset:latest » (lu : ${JSON.stringify(carteMasterSchalter)})`);
    await page.screenshot({ path: "C:/Users/wilfr/josan-app/docs/AUTOPILOT/V10/BILDER/2026-09-05-KONF2/s94-96-konf2-voie2-02-master-schalter.jpeg", type: "jpeg", quality: 70 }).catch(() => {});

    const ouvertBoite = await klickText(page, "Werksreset ausführen");
    await o.attendre(900);
    const detailsBoite = await page.evaluate(() => {
      const box = document.querySelector(".modal.frage-box, .frage-box");
      return box ? (box.innerText || "").replace(/\s+/g, " ").trim() : null;
    });
    o.mesure("s94_96_boite_werksreset_details", { ouvertBoite, detailsBoite });
    const ligneVerrou = !!detailsBoite && /🔒/.test(detailsBoite) && /Monat geschlossen/.test(detailsBoite) && /→/.test(detailsBoite) && /offen/.test(detailsBoite);
    const ordreCorrect = ligneVerrou && detailsBoite.indexOf("Monat geschlossen") < detailsBoite.indexOf("WERKSRESET");
    noterActe(
      "S96 ligne 2 — ouverture REELLE de « Werksreset ausführen » (carte MASTER-SCHALTER) et lecture des details AVANT tout mot tape",
      "System-Health (modale « Werksreset ausführen? »)", "Werksreset ausführen", detailsBoite || "boite introuvable/non ouverte",
      (ligneVerrou && ordreCorrect) ? "VERT — « 🔒 Monat geschlossen → offen » annoncee avant le mot WERKSRESET" : "ROUGE — ligne absente, incomplete, ou mal placee",
    );
    o.ok(!!ouvertBoite, "le bouton « Werksreset ausführen » ouvre la boite de confirmation");
    o.ok(ligneVerrou, `la boite annonce « 🔒 Monat geschlossen → offen » (lu : ${JSON.stringify(detailsBoite)})`);
    o.ok(ordreCorrect, "la ligne du verrou de paie precede le champ du mot WERKSRESET dans le texte rendu");
    await page.screenshot({ path: "C:/Users/wilfr/josan-app/docs/AUTOPILOT/V10/BILDER/2026-09-05-KONF2/s94-96-konf2-voie2-03-werksreset-dialog.jpeg", type: "jpeg", quality: 70 }).catch(() => {});

    // ---- FERMETURE SANS RIEN EXECUTER — geste global (l'execution du
    // Werksreset) hors mesure, regle (4) du mesureur : aucun mot tape,
    // aucun OK clique, jamais.
    const annule = await klickText(page, "Abbrechen");
    await o.attendre(700);
    const boiteFermee = await page.evaluate(() => !document.querySelector(".modal.frage-box, .frage-box"));
    o.mesure("s94_96_boite_fermee_sans_executer", { annule, boiteFermee });
    o.ok(boiteFermee, "la boite se ferme par Abbrechen — aucun Werksreset n'a ete lance sur la base d'exploitation");
    noterActe(
      "Fermeture par Abbrechen — verifie qu'AUCUNE execution n'a eu lieu",
      "System-Health (modale)", "Abbrechen", { annule, boiteFermee },
      boiteFermee ? "boite fermee, rien execute" : "ROUGE — la boite est restee ouverte",
    );

    o.mesure("s94_96_akte", AKTE);
  },
};
