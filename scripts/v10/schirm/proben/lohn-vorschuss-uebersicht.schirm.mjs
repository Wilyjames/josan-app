// ============================================================
//  SCHIRM · R01 · A15 (SES CLAUSES DU WORTLAUT) — Wortlaut 96 et 114 :
//  les Vorschüsse sont visibles ET cohérents entre l'écran Anträge et
//  l'Übersicht du Lohn-Manager, et la décision reste réservée à la
//  GF/au Teamleiter.
//
//  ORIGINE :
//    (96)  « URLAUB & VORSCHUSS : VISIBLES DE VERWALTUNG/EINSATZPLANUNG/
//           LOHN — LA DÉCISION APPARTIENT À LA GF OU AU TEAMLEITER. »
//           SonstigeAntraegeBereich.jsx l.104 : un rôle qui VOIT le
//           Vorschuss mais ne peut pas décider lit « ⏳ Entscheidung:
//           Geschäftsführung / Teamleiter » au lieu des boutons.
//    (114) « LES VORSCHÜSSE RETOMBENT CHEZ LE LOHN — AVEC ÜBERSICHT. »
//           LohnabzuegeTab.jsx l.194-279 : section « VORSCHÜSSE —
//           ÜBERSICHT & ABZUG AM 15. », colonnes Mitarbeiter / Betrag /
//           Beantragt am / Genehmigt am / Abzug fällig (15.) / Grund /
//           Entschieden von / Status ; les genehmigt portent
//           « ✓ abzuziehen » (ou « ⚠ überfällig »), tout le reste
//           « ⏳ wartet auf Entscheidung ».
//
//  CE QUE LA SONDE PROUVE (LECTURE SEULE — Wortlaut 174 : les 69
//  salariés réels et leurs demandes ne sont JAMAIS touchés, seulement
//  LUS ; cette sonde n'écrit rien, donc elle n'a aucun sol à rendre) :
//    · les deux sections se RENDENT, avec leur titre et leurs colonnes
//      exactes (le code cité ci-dessus, à l'écran) ;
//    · UN SEUL CHIFFRE SUIVI DE BOUT EN BOUT (doctrine A2) : le nombre
//      de Vorschüsse « offen » sur l'écran Anträge (ANTRAG_ERLEDIGT =
//      abgelehnt/abgezogen/umgesetzt exclus, logic.js l.60-67) doit
//      égaler, dans l'Übersicht du Lohn, le total des lignes MOINS
//      celles dont le statut est déjà clos (chip « abgezogen » ou
//      « abgelehnt ») — même source (sonstige_antraege), deux écrans,
//      un seul compte ;
//    · le rôle connecté (Administrator/master) EST décideur
//      (kannBearbeiten l.195-198 rend vrai pour "master") : la sonde
//      NE PEUT DONC PAS prouver la branche « voir sans décider » du
//      n°96 (le texte « Entscheidung: Geschäftsführung / Teamleiter »)
//      — ce reste est déposé en clair, pas caché.
//
//  CE QUE LA SONDE NE PROUVE PAS (piste écrite, pas un défaut) : le
//  CYCLE DE VIE complet d'un Vorschuss (Antrag déposé par un MA →
//  Genehmigung → coupe au 15) exige de se connecter comme UN Mitarbeiter
//  précis (MaSonstigeAntraege.jsx lit « me », l'identité PIN du MA — pas
//  le compte Administrator/master de la V10) : aucun P-R01-* ne porte de
//  PIN de connexion posé par un tick de ce dossier. Une sonde d'écriture
//  bout-en-bout attend ce geste-là, non fait ici.
//
// ------------------------------------------------------------
//  03.09.2026 · TICK D'ADAPTATION (probe-lohn-vorschuss-uebersicht) —
//  CINQ CÉCITÉS DE L'INSTRUMENT, RELEVÉES CONTRE LE CODE DE CETTE NUIT.
//  Aucune ne disait rien de l'application ; toutes pouvaient la salir.
//
//  ① LE CLIC QU'ON NE REGARDE PAS. `klickText` (gemeinsam.mjs l.351-368)
//     REND un booléen et ne lève JAMAIS. Les deux navigations l'appelaient
//     sans lire ce retour : un menu pas encore rendu (donc aucun clic) se
//     terminait en « l'écran Anträge ne se rend pas » — un défaut d'app
//     écrit pour une main qui n'a rien touché. Le clic est désormais un
//     FAIT mesuré, et l'échec nomme lequel des deux gestes a manqué.
//
//  ② LES SOMMEILS À DURÉE FIXE (n°387). 12 × 700 ms deux fois, plus un
//     `attendre(2000)` après le choix du profil : le menu latéral met
//     entre 2,2 s et 8,1 s à se rendre selon le passage. `wartenAuf`
//     attend le FAIT, borné, et dit « non venu » au lieu de lire trop tôt.
//
//  ③ LE SOL DU PROFIL, RÉÉCRIT À LA MAIN. `.pw-h1` + clic + sieste
//     recopiait `menueBereit` (gemeinsam.mjs l.344-349), qui traite les
//     DEUX états possibles et attend le dernier groupe du menu. Le helper
//     partagé remplace la copie — c'est lui qui porte la leçon.
//
//  ④ LA COLONNE JUGÉE SUR UNE TABLE ABSENTE. Sans un seul Vorschuss,
//     LohnabzuegeTab.jsx l.206 rend « Keine Vorschuss-Anträge. » et
//     AUCUN <table> (l.207) : `heads` valait [], et la sonde rougissait
//     sur « les 8 colonnes ne sont pas celles du n°114 » alors qu'il n'y
//     avait rien à coloner. L'absence de table se NOMME maintenant, et
//     l'assertion des colonnes n'est portée que si la table existe.
//
//  ⑤ LE FILTRE DE RECHERCHE, INVISIBLE DANS LE COMPTE. L'Übersicht est
//     filtrée par la boîte « Mitarbeiter suchen … » (LohnBereich.jsx
//     l.1284-1285 → LohnabzuegeTab.jsx l.115) tandis que le compte de
//     l'écran Anträge ne l'est pas : une recherche non vide fait diverger
//     les deux chiffres SANS que l'application ait tort. Le champ est lu
//     et cité dans le verdict.
//
//  ⑥ L'ÉTAPE 4 LISAIT LE MAUVAIS ÉCRAN, ET LE DISAIT SOUS LE BON NOM.
//     Elle cherchait « la section VORSCHÜSSE » APRÈS que l'étape 2 eut
//     quitté l'écran Anträge pour le Lohn. Or `/VORSCH/` attrape aussi
//     « VORSCHÜSSE — ÜBERSICHT & ABZUG AM 15. » : la mesure `role_decideur`
//     lisait le tableau du Lohn, où « Genehmigen » et « Entscheidung:
//     Geschäftsführung » n'ont jamais été écrits — donc DEUX faux
//     invariablement, déposés au rapport comme un état de l'écran Anträge.
//     La sonde revient maintenant sur l'écran avant de lire, et si le
//     retour échoue elle le NOMME au lieu d'inventer un état.
//
//  LA BARRE DES MOIS NE TOUCHE PAS CETTE SONDE, ET C'EST VÉRIFIÉ, PAS
//  SUPPOSÉ : les Vorschüsse viennent de `sonstigeAntraegeRepository
//  .uebersicht()` (LohnabzuegeTab.jsx l.114, repository.js l.71-74 —
//  tout le magasin, sans mois), à la différence des Kraftstoff-Abzüge qui
//  reçoivent `monat`. Il n'y a donc ni mois à choisir (K-1414 /
//  lohn-monat-suchen.mjs) ni date à lire à l'horloge (K-1417) : cette
//  sonde ne lit AUCUNE `tr.lm-row` et ne compare AUCUN mois.
//
//  CE QUI RESTE UNE LIMITE CONNUE, ET NON UN DÉFAUT DE L'APP : le statut
//  « umgesetzt » est CLOS pour l'écran Anträge (logic.js l.60-67) mais
//  l'Übersicht du Lohn n'a pas de chip pour lui — il tombe dans la
//  branche par défaut « ⏳ wartet auf Entscheidung » (LohnabzuegeTab.jsx
//  l.244). Un Vorschuss dans cet état ferait donc diverger les deux
//  comptes d'une unité, du fait de l'INSTRUMENT. En pratique seul
//  `tauschUmsetzen` (repository.js l.324) écrit ce statut, et il vise le
//  Tausch ; la divergence est néanmoins nommée dans le verdict pour que
//  personne ne la lise comme une faute de l'application.
// ============================================================
import { klickText, menueBereit, wartenAuf } from "../../gemeinsam.mjs";

// 03.09 — La section des Anträge se retrouve par sa CLASSE autant que par son
// titre. `className={"sec antrag-einzeln " + typ}` (SonstigeAntraegeBereich.jsx
// l.152) survit à `tt` ; le titre, lui, passe par les six langues. Chercher
// « VORSCH » seul rendait la sonde muette hors allemand.
//
// Ces deux gestes vivent en CLAIR dans chaque `evaluate` : une fonction du
// module n'existe pas dans la page, et la sérialiser (`new Function`) réclame
// un `unsafe-eval` que la sonde n'a aucune raison d'exiger d'une app.

/** Le clic ET son résultat : `klickText` rend false sans lever (gemeinsam.mjs
 *  l.351-368). Un geste qui n'a pas eu lieu doit se distinguer d'un écran qui
 *  ne se rend pas — sinon la sonde accuse l'app de sa propre cécité. */
async function versAntraege(page) {
  const geklickt = await klickText(page, "Anträge");
  const gerendert = await wartenAuf(page, () => [...document.querySelectorAll("section.sec")]
    .some((x) => x.classList.contains("vorschuss")
      || /VORSCH/.test((x.querySelector(".sec-t") || {}).innerText || "")), 20);
  return { geklickt, gerendert };
}

async function versAbzuege(page) {
  const lohnGeklickt = await klickText(page, "Lohn (automatisch)", { genau: true });
  // Le segment « Abzüge » n'existe qu'une fois l'écran Lohn rendu.
  const segmentDa = await wartenAuf(page, () => [...document.querySelectorAll("button")]
    .some((b) => (b.innerText || "").trim() === "Abzüge"), 25);
  const abzuegeGeklickt = segmentDa && await klickText(page, "Abzüge", { genau: true });
  const gerendert = abzuegeGeklickt
    && await wartenAuf(page, () => [...document.querySelectorAll("section.sec")]
      .some((x) => /VORSCH.*BERSICHT/.test((x.querySelector(".sec-t") || {}).innerText || "")), 20);
  return { lohnGeklickt, segmentDa, abzuegeGeklickt, gerendert: !!gerendert };
}

const lireAntraegeVorschuss = (page) => page.evaluate(() => {
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => x.classList.contains("vorschuss")
      || /VORSCH/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  if (!s) return null;
  const titre = (s.querySelector(".sec-t") || {}).innerText || "";
  const m = titre.match(/\((\d+)\s/);
  // La PREMIÈRE `.kf-liste` est celle des demandes ouvertes ; l'archive
  // « ✓ Bearbeitet » en porte une seconde dans son <details>
  // (SonstigeAntraegeBereich.jsx l.164-168). Les compter ensemble donnerait un
  // nombre que rien ne rapproche du « (N offen) » du titre.
  const liste = s.querySelector(".kf-liste");
  return { titre, offen: m ? Number(m[1]) : null, karten_offen: liste ? liste.children.length : 0 };
});

const lireUebersicht = (page) => page.evaluate(() => {
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => /VORSCH.*BERSICHT/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  if (!s) return null;
  const titre = (s.querySelector(".sec-t") || {}).innerText || "";
  const tabelle = s.querySelector("table.tbl");
  const heads = [...s.querySelectorAll("table.tbl thead th")].map((th) => th.innerText.trim()).filter(Boolean);
  const zeilen = [...s.querySelectorAll("table.tbl tbody tr")].map((tr) => {
    const tds = [...tr.querySelectorAll("td")];
    const statusTd = tds[7];
    return {
      name: (tds[0] || {}).innerText,
      betrag: (tds[1] || {}).innerText,
      status_chip: statusTd ? statusTd.innerText.trim() : "",
      spalten: tds.length,
    };
  });
  const aggregat = (s.querySelector(".sec-h .kf-chip.gruen") || {}).innerText || null;
  // n°114 : sans une seule demande, l'écran dit « Keine Vorschuss-Anträge. »
  // et ne rend AUCUNE table — un fait, pas une colonne manquante.
  const leerText = [...s.querySelectorAll(".hint")].map((h) => h.innerText || "").join(" | ");
  // Le filtre de la barre du Lohn : il retranche des lignes ICI et nulle part
  // sur l'écran Anträge (LohnBereich.jsx l.1284, LohnabzuegeTab.jsx l.115).
  const suchfeld = document.querySelector("input.inp.search");
  return {
    titre, heads, zeilen, aggregat,
    tabelle_da: !!tabelle,
    leer_hinweis: /Keine Vorschuss/i.test(leerText),
    suche: suchfeld ? String(suchfeld.value || "") : null,
  };
});

export const probe = {
  nom: "lohn-vorschuss-uebersicht",
  braucht: "sitzung",
  origine: "R01 · A15 (Wortlaut 96, 114)",
  joue: async (page, o) => {
    try {
      await page.goto(o.base, { waitUntil: "networkidle2" });
      await o.attendre(3000);
      const surLaMaison = await page.evaluate(() => !document.querySelector("input[type=password]"));
      o.ok(surLaMaison, "le profil V10 arrive connecté (aucun formulaire de connexion)");
      if (!surLaMaison) return;

      // « Profil wählen » précède TOUJOURS l'écran (aucune mémoire de la
      // dernière session, cf. TEST 46) — le tile « Administrator » (drole
      // master, DROLE_LABEL dans src/lib/roles.js) porte le droit complet,
      // KOMMUNIKATION (Anträge) et VERWALTUNG (Lohn) compris.
      // 03.09 : ce geste appartient à `menueBereit` (gemeinsam.mjs l.344-349),
      // qui traite les DEUX états possibles et attend le DERNIER groupe du
      // menu. La copie locale (`.pw-h1` + sieste de 2 s) est retirée.
      const menue = await menueBereit(page, 45, "Administrator");
      o.mesure("menue_bereit", menue);
      o.ok(menue, "le menu latéral est rendu jusqu'à son dernier groupe (profil Administrator choisi si l'app le demandait)");
      if (!menue) return;

      // ---------- 1. L'écran Anträge : la section VORSCHÜSSE se rend ----------
      const nav1 = await versAntraege(page);
      o.mesure("navigation_antraege", nav1);
      o.ok(nav1.geklickt, "l'entrée de menu « Anträge » a bien été trouvée et cliquée (sinon : cécité de l'instrument, pas défaut d'app)");
      o.ok(nav1.gerendert, "l'écran Anträge se rend avec une section VORSCHÜSSE (n°96 : visible)");
      let antraegeVue = null;
      if (nav1.gerendert) {
        antraegeVue = await lireAntraegeVorschuss(page);
        o.mesure("antraege_vorschuss", antraegeVue);
        o.ok(!!antraegeVue && Number.isFinite(antraegeVue.offen),
          `le titre porte un compte « (N offen) » lisible (lu: ${antraegeVue && antraegeVue.titre})`);
        // 03.09 — LE TITRE ET LA LISTE VIENNENT DU MÊME `offen`
        // (SonstigeAntraegeBereich.jsx l.154 et l.165 : une carte par demande
        // ouverte). Les comparer coûte une ligne et attrape le jour où le
        // compteur et la liste cesseraient de dire la même chose — le défaut
        // exact du n°69, mesuré à l'écran cette fois.
        if (antraegeVue && Number.isFinite(antraegeVue.offen)) {
          o.ok(antraegeVue.karten_offen === antraegeVue.offen,
            `le compteur du titre (${antraegeVue.offen}) égale le nombre de cartes rendues dans la liste ouverte `
            + `(${antraegeVue.karten_offen}) — un compteur qui ne compte pas ce qu'il montre renvoie tout le monde se coucher (n°69)`);
        }
      }

      // ---------- 2. Lohn → Abzüge : l'Übersicht se rend avec ses colonnes ----------
      const nav2 = await versAbzuege(page);
      o.mesure("navigation_abzuege", nav2);
      o.ok(nav2.lohnGeklickt && nav2.segmentDa && nav2.abzuegeGeklickt,
        `les deux clics du chemin Lohn → Abzüge ont eu lieu (lu: ${JSON.stringify(nav2)})`);
      o.ok(nav2.gerendert, "l'onglet Abzüge (Lohn automatisch) se rend avec la section VORSCHÜSSE — ÜBERSICHT (n°114)");
      let ubersicht = null;
      if (nav2.gerendert) {
        ubersicht = await lireUebersicht(page);
        o.mesure("lohn_uebersicht_vorschuss", ubersicht);
        const ATTENDUES = ["Mitarbeiter", "Betrag", "Beantragt am", "Genehmigt am",
          "Abzug fällig (15.)", "Grund", "Entschieden von", "Status"];
        if (ubersicht && ubersicht.tabelle_da) {
          // Les <th> portent un text-transform:uppercase en CSS — innerText
          // rend le texte VISUEL, donc en capitales ; la comparaison ignore la casse.
          const colonnesOk = ubersicht.heads.length === ATTENDUES.length
            && ATTENDUES.every((c, i) => (ubersicht.heads[i] || "").toLowerCase() === c.toLowerCase());
          o.ok(colonnesOk, `les 8 colonnes de l'Übersicht sont exactement celles du n°114 (lu: ${JSON.stringify(ubersicht.heads)})`);
        } else {
          // 03.09 ④ : aucune table parce qu'aucun Vorschuss — l'instrument le
          // DIT au lieu de rougir sur des colonnes qui n'ont pas à exister.
          o.mesure("uebersicht_ohne_tabelle", { leer_hinweis: ubersicht && ubersicht.leer_hinweis });
          o.ok(!!ubersicht && ubersicht.leer_hinweis,
            "l'Übersicht sans table affiche bien « Keine Vorschuss-Anträge. » — les colonnes du n°114 ne sont pas jugeables sur une liste vide");
        }
      }

      // ---------- 3. Un seul chiffre, deux écrans (doctrine A2) ----------
      if (antraegeVue && Number.isFinite(antraegeVue.offen) && ubersicht) {
        // Les chips héritent du text-transform:uppercase des <td> — comparer
        // sans tenir compte de la casse (piège déjà payé sur les colonnes).
        const closTxt = (t) => /abgezogen|abgelehnt/i.test(t || "");
        const clos = ubersicht.zeilen.filter((z) => closTxt(z.status_chip)).length;
        const offenDansUebersicht = ubersicht.zeilen.length - clos;
        o.mesure("compte_a2", {
          antraege_offen: antraegeVue.offen,
          uebersicht_zeilen: ubersicht.zeilen.length,
          uebersicht_clos: clos,
          uebersicht_offen: offenDansUebersicht,
          suche: ubersicht.suche,
        });
        // 03.09 ⑤ : une recherche non vide filtre l'Übersicht et PAS le compte
        // des Anträge. Le rapprochement n'a alors aucun sens — on le dit, on ne
        // le fabrique pas.
        const sucheLeer = !ubersicht.suche;
        o.ok(sucheLeer, `la boîte « Mitarbeiter suchen … » du Lohn est vide — sinon l'Übersicht est filtrée et les deux comptes ne portent pas sur la même population (lu: « ${ubersicht.suche} »)`);
        if (sucheLeer) {
          o.ok(offenDansUebersicht === antraegeVue.offen,
            `le compte « offen » de l'écran Anträge (${antraegeVue.offen}) égale le nombre de lignes NON closes `
            + `(ni « abgezogen » ni « abgelehnt ») de l'Übersicht du Lohn (${offenDansUebersicht}, sur ${ubersicht.zeilen.length} au total) — `
            + "même source (sonstige_antraege), deux écrans, un seul compte "
            + "[si l'écart vaut 1 ou 2, lire d'abord le statut « umgesetzt » : CLOS pour les Anträge, "
            + "sans chip propre dans l'Übersicht (LohnabzuegeTab.jsx l.244) — ce serait l'instrument, pas l'app]");
        }
      } else {
        o.ok(false, "le rapprochement du chiffre (Anträge vs Übersicht du Lohn) n'a pas pu être tenté "
          + `(antraege lu: ${!!antraegeVue}, übersicht lue: ${!!ubersicht}) — voir les navigations mesurées ci-dessus`);
      }

      // ---------- 4. Le rôle connecté est décideur (n°96 : voir ≠ décider — reste non couvert par CETTE sonde) ----------
      if (nav1.gerendert) {
        // On revient à l'écran Anträge : l'étape 2 a quitté la page.
        const retour = await versAntraege(page);
        o.mesure("retour_antraege", retour);
        if (retour.gerendert) {
          const decideur = await page.evaluate(() => {
            const s = [...document.querySelectorAll("section.sec")]
              .find((x) => x.classList.contains("vorschuss")
                || /VORSCH/.test((x.querySelector(".sec-t") || {}).innerText || ""));
            if (!s) return null;
            const txt = s.innerText || "";
            return {
              attente_gf_tl: /Entscheidung: Geschäftsführung/.test(txt),
              bouton_genehmigen: /Genehmigen/.test(txt),
            };
          });
          o.mesure("role_decideur", decideur);
          o.ok(!!decideur, "l'état décideur/spectateur de la section VORSCHÜSSE a été lu");
        } else {
          // Ne PAS rougir : l'aller-retour est un geste de l'instrument. Il est
          // nommé, et le n°96 reste ce qu'il était — non couvert par cette sonde.
          o.mesure("role_decideur", { non_lu: "le retour à l'écran Anträge n'a pas rendu la section" });
        }
      }
    } finally {
      // 03.09 : la preuve d'écran se prend DANS TOUS LES CAS. À la fin du corps,
      // chacun des `return` précoces ci-dessus la sautait — c'est-à-dire
      // exactement les passages où l'image aurait servi. L'échec de la capture
      // se consigne, il ne s'avale pas (jamais de catch muet).
      try {
        await page.screenshot({ path: "v10-r01-vorschuss-uebersicht.jpeg", type: "jpeg", quality: 70 });
      } catch (e) {
        o.mesure("screenshot_fehler", String(e).slice(0, 200));
      }
    }
  },
};
