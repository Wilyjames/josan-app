// ============================================================
//  BLOC BE · lohn · lot 2 — 10 fonction(s) du document.
//
//  Chaque cle de GESTE est une ANCRE du document d Abbildung. La fonction
//  joue cette fonction-la a l ecran, RELIT ce qu elle vient de poser, et
//  rend { statut, lu, grund } : PASS seulement quand l ecran redit le fait,
//  FAIL quand il le contredit, BLOCKED quand l ecran n offre pas le geste.
//
//   S69  lohn-klaerung-geklaert  Klärung › trancher (« geklärt »)
//   S69  lohn-klaerung-freigeben  Klärung › libérer pour la paie (« für Lohn freigegeben »)
//   S69  lohn-klaerung-freigabe-zurueck  Klärung › reprendre une libération (« für Lohn freigegeben » → « geklärt »)
//   S70  lohn-klaerung-verwerfen  Klärung › écarter un cas / le reprendre (corbeille)
//   S70  lohn-stundenloehne  Konditionen › Stundenlöhne — Grundlohn & Funktionszusatz
//   S70  lohn-zuschlag-saetze  Konditionen › Zuschlag-Sätze (règles + Lohnart DATEV)
//   S71  lohn-pausenregeln  Konditionen › Pausenregeln
//   S71  lohn-absenzen-lohn  Konditionen › Absenzen × Lohn (payé/non payé par Vertragsart)
//   S71  lohn-konfig-auto  Konditionen › Automatischer Lohn — réglages (v2)
//   S71  lohn-nachweis-saetze  Konditionen › Nachweis-Sätze (ÜZ/NZ/SZ/FZ imprimés)
// ============================================================
//
//  CE QUI GUIDE CE LOT, ecrit une fois pour les dix gestes.
//
//  1. DEUX ECRANS, ET DEUX SEULS. Tout ce lot vit dans « Lohn (automatisch) »
//     (groupe VERWALTUNG du menu), onglets « Klärung » et « Konditionen »
//     (LohnBereich.jsx : la barre .plan-toolbar.lohn-bar > .seg2). Les
//     libelles des onglets passent par tt() et changent de langue avec le
//     poste ; on les atteint donc par RANG puis on VERIFIE la racine rendue,
//     qu aucune traduction ne touche :
//       · Klärung     → .kf-lt.lohn-klr        (KlaerungTab.jsx:153)
//       · Konditionen → .kf-lt.stk + table.tbl.loehne (LohnBereich.jsx:1717)
//     Si le rang ne donne pas la racine attendue, on balaie les onglets un a
//     un : un onglet est une bascule de vue, la cliquer n ecrit rien.
//
//  2. ON MESURE L EFFET, JAMAIS LE CLIC.
//     · « für Lohn freigeben » passe par la boite de la maison (frage(),
//       KlaerungTab.jsx:406) : le clic n ouvre qu une question. On confirme
//       DANS la boite (.modal-bg .modal.frage-box .m-actions .btn-prim), puis
//       on relit la liste.
//     · « ↩ Fall wieder öffnen » y passe AUSSI depuis le 23.09.2026, et sa
//       boite exige un MOTIF (`eingabe.pflicht`) : le bouton primaire reste
//       ferme tant que le champ est vide. `boxOk` remplit ce que la boite
//       demande — motif et, le cas echeant, mot a retaper — avant de valider,
//       et NOMME le champ reste vide plutot que de forcer un bouton ferme.
//     · « Entscheidung festhalten », « Fall verwerfen » et « Entscheidung
//       zurücknehmen » ouvrent un FORMULAIRE dans la carte (label.klr-form +
//       textarea) : le premier clic n ecrit rien non plus. On remplit, on
//       envoie par le bouton DU FORMULAIRE, on relit.
//     · Depuis le 23.09.2026, la reponse de chaque porte s attend par ELEMENT
//       (effet, formulaire referme, ou toast « err » capte par une guette
//       armee AVANT le clic) : un refus vit 9 s a l ecran, et la relecture le
//       cherchait apres 45 s (voir `antwortAbwarten`, `antwortUrteil`).
//
//  3. UN STATUT SE LIT DANS SA PASTILLE, OU DANS UN FAIT QUE LA LANGUE NE
//     TOUCHE PAS. Les cinq statuts sont rendus par tt(f.status) : leur TEXTE
//     n est pas une preuve. Les preuves de ce lot sont structurelles :
//       · geklärt              → le fil porte un .klr-msg.fertig dont le
//                                .klr-msg-t est EXACTEMENT la decision posee
//                                (seule `geklaert` ecrit `entscheidung`).
//       · für Lohn freigegeben → la carte SORT de la liste libre
//                                (offeneFaelle exclut FREI, klaerung.js:62)
//                                et ne reparait qu avec la case « auch
//                                freigegebene und verworfene zeigen », en
//                                portant le bouton de reprise « ↩ ».
//       · Freigabe reprise     → un .klr-msg.klr-storno portant le motif
//                                EXACT, et la carte revenue dans la liste libre.
//       · verworfen            → la pastille .wchip.slate, la seule teinte que
//                                ce tableau reserve au drapeau `verworfen`
//                                (KlaerungTab.jsx:274), plus son .klr-storno.
//     Les pictogrammes des boutons (📨 ✔ 💶 ✕ ↩) ne passent pas par tt() :
//     ils servent d ancre quand aucune classe ne distingue deux boutons.
//
//  4. LE CLIC VISE LA FEUILLE. Aucun clic de ce lot ne passe par un texte :
//     on retrouve la CARTE par le motif unique qu on y a ecrit, puis le
//     BOUTON lui-meme dans .klr-akt, et on rend son rectangle a l ecran. Un
//     bouton hors champ ou desactive est nomme, jamais « clique ».
//
//  5. LES PRECONDITIONS SE FABRIQUENT A L ECRAN, ET CHAQUE GESTE FABRIQUE LA
//     SIENNE. Le lanceur du bloc BE joue les ancres dans l ordre du registre,
//     pas dans l ordre de cette table : aucune des quatre fonctions Klärung ne
//     peut supposer qu une autre a deja tourne. Chacune OUVRE donc son propre
//     cas, par le formulaire « Fall anlegen » de l onglet (jamais par la
//     base), avec un motif estampille par le lancement, puis le conduit
//     jusqu au statut dont elle a besoin. Quatre cas naissent donc par lauf.
//
//  6. ET AUCUN D EUX NE DOIT RESTER EN TRAVERS DE LA PAIE — CE QUI SE PROUVE,
//     JAMAIS NE SE PROMET. Un cas de Klärung ouvert RETIENT la cloture du mois
//     entier (offeneFaelleImMonat, lue par abschluss/logic.js). La precondition
//     fabriquee est donc rangee par `mitFall`, dans un `finally` commun aux
//     quatre gestes, joue sur TOUS les chemins de sortie — retours anticipes et
//     exceptions compris. Le menage prend d abord la porte la MOINS gardee,
//     `freigeben` (klaerung.js:561 : ni role, ni verrou de mois clos ; elle
//     exige seulement le statut « geklärt »), et ne se rabat sur « ✕ Fall
//     verwerfen » — porte gardee par le domaine « abschluss » ET par le mois
//     clos — qu en dernier recours. Si le cas reste ouvert malgre tout, le
//     verdict n est JAMAIS un PASS : il devient BLOCKED et NOMME le cas, son
//     homme et son mois. Rien n est detruit (la corbeille garde le dossier
//     entier) et aucune donnee de la campagne n est touchee.
//
//  7. LES CONDITIONS TOUCHENT L ARGENT DE TOUT LE MONDE : L ALLER ET LE RETOUR
//     SE PROUVENT TOUS LES DEUX A L ECRAN. Les gestes « Konditionen » lisent
//     d abord la valeur en place, posent une valeur d essai, relevent les
//     toasts DANS LA SECONDE (apres un rechargement il n y en a plus jamais),
//     PROUVENT que la pose a tenu apres un rechargement complet de la page,
//     puis REPOSENT l originale et RELISENT le retour : un retour non relu rend
//     FAIL en nommant ce qui reste dans le monde. Et aucune relecture n est
//     interpretee tant que `schreibungenAbwarten` n a pas dit que l ecriture
//     etait finie : un rechargement pose sur une ecriture en vol la coupe, et
//     la valeur ancienne qu on relirait accuserait l application d un geste de
//     la sonde. Le choix de la valeur d essai est fait pour ne deplacer aucun
//     euro pendant l aller-retour :
//       · Stundenlöhne  → 24.09.2026 (VT2609) : la cellule du nom porte
//                         desormais les fonctions de l homme (LohnBereich.jsx,
//                         funktionenVon) — on lit la table, on choisit un
//                         homme du BLOC (m01 d abord) qui EXERCE au moins une
//                         fonction, on prefere une colonne encore VIDE parmi
//                         les siennes (la porte de retour prouve alors une
//                         ABSENCE, pas la restauration d une vraie valeur de
//                         paie), on y pose un Festsatz MARQUE (la valeur
//                         d avant + 30,5), on le relit apres un rechargement,
//                         puis on VIDE le champ (LohnBereich.jsx#setLohnSatz :
//                         "" — jamais un mot "Standard" — fait retomber
//                         satzHerkunft sur "zusammengesetzt") et on relit
//                         cette absence. Si aucun homme de la table n exerce
//                         aucune fonction, le geste rend toujours BLOCKED : il
//                         ne devine pas une colonne sans preuve a l ecran.
//       · Zuschlag      → le numero de Lohnart d une regle INACTIVE (le
//                         Samstagszuschlag du monde) : une regle inactive ne
//                         verse rien, et un numero DATEV ne se calcule pas.
//                         S il n y a AUCUNE regle inactive a l ecran, le geste
//                         rend BLOCKED : il ne se rabat pas sur une regle en
//                         vigueur, dont le numero est la colonne du fichier du
//                         Steuerberater.
//       · Pausenregeln  → un palier AJOUTE a 23 h, qu aucune Schicht
//                         n atteint, retire ensuite par sa LIGNE (son rang) et
//                         jamais par sa valeur. Si la maison porte deja un
//                         palier a 23 h, le geste rend BLOCKED : le retrait
//                         par la valeur aurait pu emporter le sien.
//       · Absenzen      → la ligne « Werkstudent 80 h », une Vertragsart
//                         qu aucun des quinze hommes du monde ne porte.
//       · Lohn-Regeln   → « Ziel-Wochenstunden », un repere d affichage. Les
//                         deux cases (Zuschläge sur Ausfall, nur bestätigte
//                         Stunden) et l arrondi du Brutto sont LUS et nommes,
//                         jamais bascules : ils changent le brut de tous.
//       · Nachweis      → le pourcentage ÜZ, le seul des quatre qui vit a
//                         part (sd.nachweisSaetze.uez) ; NZ/SZ/FZ sont les
//                         regles de Zuschlag elles-memes et ne sont que
//                         relues, puis confrontees aux regles ACTIVES de la
//                         table du meme ecran — jamais appariees par un NOM,
//                         que la maison peut changer, et jamais comptees
//                         comme un FAIL quand le champ est vide (une regle
//                         eteinte laisse le champ vide : G10, tranche le
//                         08.08, comportement voulu).
// ============================================================
import {
  warten, maName, schreibungenAbwarten,
} from "../_vt2609-kampagne.mjs";
import { naviZu } from "../_a9-navi.mjs";
import { waehlen } from "../_hauswahl.mjs";

// Le tampon de CE lancement : les cas fabriques ici s en servent pour porter
// un motif unique, relisible, et jamais confondu avec ceux d hier.
const LAUF = new Date().toISOString().slice(5, 19).replace(/[-:T]/g, "");

// Le jour joue par la campagne VT2609 (horloge de test figee au 07.10.2026).
// Il n est pas lu de `new Date()` : cette horloge-la est celle de la PAGE.
const TAG = "07.10.2026";

// L homme sur lequel les cas de Klärung s ouvrent. Un cas ne porte ni heure
// ni euro : il nomme une personne et un mois. On prend le premier du monde,
// par son nom d affichage (jamais ecrit en dur).
const MA_ID = "m01";
const MA_NOM = maName(MA_ID);

// La Vertragsart d essai de la grille Absenzen. Le semis n en porte aucune
// fiche (14 vollzeit_168, 1 teilzeit_100), mais ce fichier-la ne fait pas foi :
// ce qui garde le geste, c est l ecran — la ligne doit exister ET ne porter
// AUCUN jeton « abweichend », faute de quoi le geste rend BLOCKED plutot que
// d effacer un reglage de la maison, et le bouton « Standard » de la ligne
// remet la regle en place a la fin, ce qui est relu.
const VERTRAG_PROBE = "Werkstudent 80 h";

// ------------------------------------------------------------
//  CE QUE CE FICHIER NE LIT PLUS, ET POURQUOI.
//
//  Deux constantes se servaient dans `datensatz.json`, le SEMIS de la
//  campagne : les fonctions exercees par l homme (pour choisir une colonne
//  « etrangere » dans les Stundenlöhne) et les regles de Zuschlag par leur nom
//  (pour apparier les Nachweis-Sätze). Le semis n est pas le monde servi : une
//  fonction ajoutee a cet homme pendant les quatorze jours de campagne, ou une
//  regle renommee a l ecran, et la sonde jugeait juste sur un monde faux —
//  dans un cas en ECRIVANT un Festsatz sur une fonction qu il exerce vraiment,
//  ce qui remplace son Grundlohn pour chacune de ses Schichten de ce code.
//  Une sonde d ecran lit l ecran ; quand l ecran ne sait pas dire, elle bloque.
// ------------------------------------------------------------

// ------------------------------------------------------------
//  LES OUTILS DE CE LOT. Tout ce qui lit vise une classe, jamais un mot.
// ------------------------------------------------------------

/** Attend qu une lecture de page devienne vraie ; rend la derniere valeur lue.
 *  REZEPTE §7.7 : on attend le FAIT, pas une duree. */
async function bisWahr(lire, pruefen, sekunden = 30) {
  const fin = Date.now() + sekunden * 1000;
  let letzte = null;
  for (;;) {
    try { letzte = await lire(); } catch { letzte = null; }
    if (letzte != null && pruefen(letzte)) return { ok: true, wert: letzte };
    if (Date.now() > fin) return { ok: false, wert: letzte };
    await warten(400);
  }
}

/** Les toasts affiches (App.jsx:1892) — le refus d une porte se lit la. */
const toastsLesen = (page) => page.evaluate(() => [...document.querySelectorAll(".toast")]
  .map((t) => ({ typ: t.getAttribute("data-typ") || "", text: String(t.textContent || "").replace(/\s+/g, " ").trim() })));

/** Le premier toast d erreur, s il y en a un. */
const fehlerToast = (liste) => (liste || []).find((t) => t.typ === "err") || null;

// ------------------------------------------------------------
//  23.09.2026 — LE REFUS ETAIT MORT QUAND ON VENAIT LE LIRE.
//
//  Rouge mesure a 19:03 : « lohn-klaerung-verwerfen — le cas ecarte reste
//  dans la liste libre — aucun toast d erreur visible », formulaire d ecart
//  encore OUVERT, son bouton « Verwerfen » actif, aucune ecriture. Le code dit
//  pourquoi, sans rien deviner :
//    · `lohnKlaerungRepository.fallVerwerfen` (klaerung.js) appelle
//      `monatVerriegelt(f.monat)` AVANT d ecrire, et le mois 2026-10 est clos
//      sur le staging : la porte leve « Der Monat 2026-10 ist geschlossen. … » ;
//    · le bouton du formulaire (KlaerungTab.jsx) l attrape et fait
//      `toast(tt(e.message), "err")` SANS refermer le formulaire — exactement
//      la carte relue ;
//    · un toast « err » vit `TOAST_MS.err` = 9 s (App.jsx), et cette recette
//      lisait les toasts APRES une attente de 45 s. Le refus etait dit, en
//      toutes lettres, trente-six secondes avant qu on vienne le chercher.
//    · `geklaert` et `freigeben` n appellent pas `monatVerriegelt` : c est pour
//      cela que le menage a pu ecrire sur ce meme cas d octobre.
//  Ce n etait donc pas un refus muet de l application : c etait l instrument.
//
//  LA REGLE DE CE FICHIER DESORMAIS (patron de be/gf-2.mjs et
//  be/verwaltung-2.mjs) :
//    · une GUETTE (MutationObserver + WeakSet) est armee AVANT le clic : tout
//      toast ne depuis la marque est garde, meme mort a l ecran ;
//    · on attend la reponse de la porte par ELEMENT — l effet dans la liste,
//      le formulaire referme (le composant ne le referme qu apres une porte
//      qui a rendu la main), ou un toast « err » — jusqu a ANTWORT_S ; si rien
//      n est venu et que la page ECRIT ENCORE (`__josanInFlight`), on prolonge
//      jusqu au plafond HART_S, plus NACHLAUF_S apres que la file est retombee ;
//    · aucun verdict ne se decide sur un mot que `tt()` traduit : le verrou du
//      mois se reconnait a la CLEF de mois « AAAA-MM » que `monatVerriegelt`
//      glisse dans sa phrase, et qu aucune des six langues ne touche.
// ------------------------------------------------------------
const ANTWORT_S = 120;       // la reponse de la porte, sous le balayage
const NACHLAUF_S = 30;       // apres que la file d ecriture est retombee a zero
const NACHLESEN_S = 90;      // formulaire referme sans refus : la relecture de React Query
const HART_S = 300;          // plafond dur d une seule attente

/** Arme la guette des toasts (une fois par page) et rend le RANG a partir
 *  duquel lire. `null` = la page ne repond pas : la lecture le dira. */
async function toastWache(page) {
  try {
    return await page.evaluate(() => {
      if (window.__lohn2ToastWache) return (window.__lohn2Toasts || []).length;
      window.__lohn2Toasts = [];
      window.__lohn2ToastGesehen = new WeakSet();
      const sammeln = () => {
        for (const t of document.querySelectorAll(".toast")) {
          if (window.__lohn2ToastGesehen.has(t)) continue;
          const text = String(t.textContent || "").replace(/\s+/g, " ").trim().slice(0, 300);
          if (!text) continue;
          window.__lohn2ToastGesehen.add(t);
          window.__lohn2Toasts.push({ typ: t.getAttribute("data-typ") || "", text, zeit: Date.now() });
        }
      };
      window.__lohn2ToastWache = new MutationObserver(sammeln);
      window.__lohn2ToastWache.observe(document.body, { childList: true, subtree: true, characterData: true });
      sammeln();
      return window.__lohn2Toasts.length;
    });
  } catch { return null; }
}

/** Les toasts nes depuis le rang. `null` = la guette n est pas armee dans CETTE
 *  page (rechargement, page neuve) : un silence lu ainsi est un defaut
 *  d INSTRUMENT, jamais un refus muet de l application. */
const toastsSeit = async (page, rang) => {
  if (rang == null) return null;
  try { return await page.evaluate((m) => (window.__lohn2Toasts ? window.__lohn2Toasts.slice(m) : null), rang); }
  catch { return null; }
};

/** Le compte des ecritures en vol (pose par le lanceur) ; -1 = releve impossible. */
const inFlightLesen = async (page) => {
  try { return await page.evaluate(() => (typeof window.__josanInFlight === "number" ? window.__josanInFlight : 0)); }
  catch { return -1; }
};

/** La clef de mois « AAAA-MM » d un refus. `monatVerriegelt` (klaerung.js) est
 *  la seule garde de ce circuit qui glisse une clef de mois dans sa phrase ;
 *  une date « AAAA-MM-JJ » n est pas une clef de mois et ne compte pas. */
const MONAT_KLEF = /(?<![\d-])(20\d{2}-(?:0[1-9]|1[0-2]))(?![\d-])/;
const monatImRefus = (t) => {
  const m = String((t && t.text) || "").match(MONAT_KLEF);
  return m ? m[1] : null;
};

/** Attend la reponse de la porte par ELEMENT, sans recharger.
 *  `effekt(liste, karte)` est le fait promis ; `formular` dit que le geste est
 *  parti d un formulaire de carte, que le composant ne referme qu apres une
 *  porte qui a rendu la main sans lever.
 *  Rend { art: "effekt" | "refus" | "form_zu" | "zeit", ... }. */
async function antwortAbwarten(page, marke, rang, { effekt, formular = false } = {}) {
  const t0 = Date.now();
  const dauer = () => Math.round((Date.now() - t0) / 100) / 10;
  let liste = null; let karte = null; let toasts = null;
  let formZuSeit = null; let nullSeit = null; let inFlight = null;
  for (;;) {
    try { liste = await faelleLesen(page); } catch { liste = null; }
    toasts = await toastsSeit(page, rang);
    karte = meineKarte(liste, marke);
    if (liste && effekt(liste, karte)) return { art: "effekt", liste, karte, toasts, sekunden: dauer() };
    const refus = fehlerToast(toasts);
    if (refus) return { art: "refus", refus, liste, karte, toasts, sekunden: dauer() };
    if (formular && formZuSeit == null && liste && karte && !karte.formOffen) formZuSeit = Date.now();
    const jetzt = Date.now();
    if (formZuSeit != null && jetzt - formZuSeit > NACHLESEN_S * 1000) {
      return { art: "form_zu", liste, karte, toasts, sekunden: dauer() };
    }
    if (jetzt - t0 > ANTWORT_S * 1000) {
      inFlight = await inFlightLesen(page);
      if (inFlight === 0) { if (nullSeit == null) nullSeit = jetzt; } else nullSeit = null;
      const fertig = jetzt - t0 > HART_S * 1000
        || (inFlight === 0 && jetzt - nullSeit > NACHLAUF_S * 1000)
        || inFlight < 0;
      if (fertig) {
        return { art: formZuSeit != null ? "form_zu" : "zeit", liste, karte, toasts, inFlight, sekunden: dauer() };
      }
    }
    await warten(500);
  }
}

/** Ce que la relecture garde d une attente (pour `lu`). */
const antwortKurz = (a) => (a ? {
  art: a.art, sekunden: a.sekunden, inFlight: a.inFlight == null ? null : a.inFlight,
  toasts_seit_dem_klick: a.toasts,
} : null);

/** Le verdict d une attente qui n a pas rendu l effet. `porte` nomme la porte
 *  et ses gardes (fichier et fonction), `fehlt` le fait qui manque. */
function antwortUrteil(a, { porte, fehlt }) {
  if (a.art === "refus") {
    const monat = monatImRefus(a.refus);
    if (monat) {
      return {
        statut: "BLOCKED",
        grund: `la porte refuse : « ${a.refus.text} » — ${porte} → monatVerriegelt (klaerung.js, abschlussRepository.istGeschlossen) : le mois ${monat} est CLOS dans le monde servi. Le refus est la regle de la fiche, pas un defaut de l ecran ; le geste ne se joue qu apres « Monat wieder öffnen » sur ${monat}`,
      };
    }
    return { statut: "FAIL", grund: `${fehlt} — la porte refuse a l ecran (toast err capte ${a.sekunden} s apres le clic) : « ${a.refus.text} » (${porte})` };
  }
  if (a.toasts == null) {
    return { statut: "BLOCKED", grund: `defaut d instrument : la guette des toasts n etait pas armee dans cette page — ${fehlt}, et le silence ne se lit pas` };
  }
  if (!a.liste) {
    return { statut: "BLOCKED", grund: `l onglet Klärung (.kf-lt.lohn-klr) n est plus a l ecran au bout de ${a.sekunden} s — ${fehlt}, et une liste absente ne se lit pas` };
  }
  if (a.art === "form_zu") {
    return { statut: "FAIL", grund: `${fehlt} — ${porte} a rendu la main SANS refus (formulaire referme, aucun toast err depuis le clic) mais la liste relue ${NACHLESEN_S} s plus tard ne montre pas l effet` };
  }
  if (a.inFlight < 0) {
    return { statut: "BLOCKED", grund: `la page ne repond plus au releve des ecritures au bout de ${a.sekunden} s — ${fehlt}, et rien ne se conclut d une page figee` };
  }
  if (a.inFlight > 0) {
    return { statut: "BLOCKED", grund: `ecriture encore en vol au bout de ${a.sekunden} s (inFlight ${a.inFlight}, plafond ${HART_S} s) — ${fehlt}, et une ecriture qui n a pas fini n est pas un refus` };
  }
  return {
    statut: "FAIL",
    grund: `${fehlt} — refus MUET : ${a.sekunden} s apres le clic, aucune ecriture en vol, ${a.karte && a.karte.formOffen ? "le formulaire est encore OUVERT" : "rien n a bouge sur la carte"} et aucun toast n est ne depuis le clic (guette armee AVANT le clic) : ${porte} n a ni ecrit ni refuse a l ecran`,
  };
}

/** L ecran « Lohn (automatisch) », par le menu lateral. */
async function zumLohn(page, o) {
  const nav = await naviZu(page, o, "VERWALTUNG", "Lohn (automatisch)");
  if (!nav.ok) return { ok: false, grund: `ecran « Lohn (automatisch) » non atteint : ${nav.grund || "motif absent"}` };
  const barre = await bisWahr(
    () => page.evaluate(() => [...document.querySelectorAll(".plan-toolbar.lohn-bar .seg2 button")]
      .map((b) => String(b.innerText || "").replace(/\s+/g, " ").trim())),
    (l) => l.length > 0, 20);
  if (!barre.ok) return { ok: false, grund: "la barre d onglets du module Lohn (.plan-toolbar.lohn-bar .seg2 button) ne se rend pas" };
  return { ok: true, onglets: barre.wert };
}

/** Ouvre un onglet du module Lohn par son RANG, et VERIFIE la racine rendue.
 *  Le libelle est traduit, la racine ne l est pas. Si le rang ne donne pas la
 *  racine, on balaie les onglets : basculer de vue n ecrit rien. */
async function ongletOeffnen(page, o, { rang, wurzel, nom }) {
  const da = () => page.evaluate((w) => !!document.querySelector(w), wurzel);
  if (await da()) return { ok: true, wo: "deja ouvert" };
  const klick = (i) => page.evaluate((k) => {
    const b = [...document.querySelectorAll(".plan-toolbar.lohn-bar .seg2 button")][k];
    if (!b) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" });
    b.click();
    return String(b.innerText || "").replace(/\s+/g, " ").trim();
  }, i);
  const essai = await klick(rang);
  if (essai) {
    const r = await bisWahr(da, (x) => x === true, 12);
    if (r.ok) return { ok: true, wo: `rang ${rang}`, etikett: essai };
  }
  const anzahl = await page.evaluate(() => document.querySelectorAll(".plan-toolbar.lohn-bar .seg2 button").length);
  for (let i = 0; i < anzahl; i++) {
    if (i === rang) continue;
    const e = await klick(i);
    if (!e) continue;
    const r = await bisWahr(da, (x) => x === true, 6);
    if (r.ok) return { ok: true, wo: `balayage, rang ${i}`, etikett: e };
  }
  return { ok: false, grund: `onglet « ${nom} » introuvable : aucun des ${anzahl} onglets de .seg2 ne rend « ${wurzel} »` };
}

/** La recherche globale du module filtre TOUS les onglets. Tant qu elle porte
 *  un mot, la liste de Klärung montre AUSSI les cas liberes et ecartes
 *  (KlaerungTab.jsx:114) : la preuve « le cas a quitte la liste libre »
 *  n existerait plus. On la vide avant chaque geste de cet onglet. */
const sucheLeeren = (page) => page.evaluate(() => {
  const el = document.querySelector(".plan-toolbar.lohn-bar input.search");
  if (!el) return { feld: false };
  if (!el.value) return { feld: true, war: "" };
  const war = el.value;
  const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
  set.call(el, "");
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  return { feld: true, war };
});

/** Atteint l onglet Klärung, recherche vidée. */
async function zurKlaerung(page, o) {
  const lohn = await zumLohn(page, o);
  if (!lohn.ok) return lohn;
  const t = await ongletOeffnen(page, o, { rang: 5, wurzel: ".kf-lt.lohn-klr", nom: "Klärung" });
  if (!t.ok) return t;
  await sucheLeeren(page);
  await warten(400);
  return { ok: true, onglet: t };
}

/** Atteint l onglet Konditionen. La racine exige la table des Stundensätze :
 *  « .kf-lt.stk » seule ne distingue pas cet onglet des autres ecrans de la
 *  maison qui empruntent la meme classe de territoire. */
async function zuKonditionen(page, o) {
  const lohn = await zumLohn(page, o);
  if (!lohn.ok) return lohn;
  const t = await ongletOeffnen(page, o, { rang: 6, wurzel: ".kf-lt.stk table.tbl.loehne", nom: "Konditionen" });
  if (!t.ok) return t;
  return { ok: true, onglet: t };
}

/** Recharge la page puis revient a l onglet demande — apres avoir attendu que
 *  l application ait fini d ecrire (REZEPTE §7.16 : un rechargement pendant
 *  une ecriture la coupe). */
async function neuLadenUndZurueck(page, o, ziel) {
  const w = await schreibungenAbwarten(page, 240);
  try { await page.reload({ waitUntil: "networkidle2" }); } catch { /* la relecture dira */ }
  await warten(2500);
  const r = ziel === "klaerung" ? await zurKlaerung(page, o) : await zuKonditionen(page, o);
  return { schreibungen: w, zurueck: r };
}

/** ============================================================
 *  LE DRAPEAU DES ECRITURES EN VOL NE SE JETTE PAS.
 *
 *  `schreibungenAbwarten` rend `ok:false` quand `window.__josanInFlight` n est
 *  pas retombe a zero dans le delai, ou quand la page ne repond meme plus au
 *  releve. Le rechargement part quand meme — c est voulu, on veut savoir — mais
 *  il a alors COUPE l ecriture : la valeur relue est l ancienne, et conclure
 *  « la valeur ne survit pas au rechargement » ferait accuser l application
 *  d un geste de la sonde. Un releve impossible n est pas une mesure : on rend
 *  BLOCKED en nommant le compte et la duree.
 *
 *  Rend `null` quand la relecture est interpretable, sinon le verdict tout
 *  fait, auquel l appelant ajoute ce qu il a deja lu.
 *  ============================================================ */
function flugHindernis(wieder, was) {
  const s = (wieder && wieder.schreibungen) || {};
  if (s.ok) return null;
  return {
    statut: "BLOCKED",
    lu: { schreibungen: s },
    grund: `ecriture encore en vol au bout de ${s.sekunden} s (inFlight ${s.inFlight}) : le rechargement l aurait coupee, ${was} n est pas jouable`,
  };
}

/** Le verdict de `flugHindernis`, enrichi de ce que l appelant avait deja lu. */
const mitLu = (verdikt, lu) => ({ ...verdikt, lu: { ...(lu || {}), ...(verdikt.lu || {}) } });

// ------------------------------------------------------------
//  LA LISTE DES CAS DE KLÄRUNG — ce que la carte porte, sans un seul mot
//  traduit : les classes, les pastilles, les pictogrammes des boutons.
// ------------------------------------------------------------
const faelleLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const wurzel = document.querySelector(".kf-lt.lohn-klr");
  if (!wurzel) return null;
  return {
    erledigteSichtbar: !!(wurzel.querySelector(".klr-leiste label.chk input[type=\"checkbox\"]") || {}).checked,
    sperre: n((wurzel.querySelector(".klr-sperre") || {}).innerText),
    leer: !!wurzel.querySelector(".klr-leer"),
    karten: [...wurzel.querySelectorAll(".klr-fall")].map((k) => {
      const kopf = k.querySelector(".klr-kopf");
      const faktVon = (etikett) => {
        const f = [...k.querySelectorAll(".klr-fakten .mv-fakt")]
          .find((x) => n((x.querySelector("dt") || {}).innerText) === etikett);
        return f ? n((f.querySelector("dd") || {}).innerText) : null;
      };
      return {
        nummer: n((k.querySelector(".klr-nr") || {}).innerText),
        name: n((k.querySelector(".uk-name") || {}).innerText),
        monat: n((k.querySelector(".klr-monat") || {}).innerText),
        // Le motif d ouverture : le seul champ que CETTE recette a ecrit, donc
        // le seul par lequel elle reconnait SA carte.
        grund: n((k.querySelector(".klr-fakt-breit dd") || {}).innerText),
        fakten: { frist: faktVon("Frist"), quelle: faktVon("Quelle") },
        // La pastille de statut est la PREMIERE de l en-tete ; son texte est
        // traduit, sa classe ne l est pas.
        statusChip: kopf ? n((kopf.querySelector(".wchip") || {}).innerText) : null,
        chips: kopf ? [...kopf.querySelectorAll(".wchip")].map((c) => ({ text: n(c.innerText), klasse: c.className })) : [],
        verworfen: !!(kopf && kopf.querySelector(".wchip.slate")),
        // « überfällig » est une pastille rouge QUI SUIT celle du statut : la
        // premiere pastille est rouge aussi quand le statut est « Klärung
        // erforderlich » (STATUS_FARBE), et la lire rendait « en retard » un
        // cas sans Frist (23.09.2026, rouge de lohn-klaerung-verwerfen).
        ueberfaellig: !!(kopf && [...kopf.querySelectorAll(".wchip")].slice(1)
          .some((c) => c.classList.contains("red"))),
        // Le fil du cas : question, reponse, decision, reprise, rejet.
        faden: [...k.querySelectorAll(".klr-faden .klr-msg")].map((m) => ({
          klasse: m.className,
          kopf: n((m.querySelector(".klr-msg-k") || {}).innerText),
          text: n((m.querySelector(".klr-msg-t") || {}).innerText),
        })),
        knoepfe: [...k.querySelectorAll(".klr-akt button")].map((b) => ({
          text: n(b.innerText), aus: !!b.disabled, klasse: b.className,
        })),
        formOffen: !!k.querySelector(".klr-akt label.klr-form"),
      };
    }),
  };
});

/** MA carte, reconnue par le motif estampille du lancement. */
const meineKarte = (liste, marke) => ((liste && liste.karten) || [])
  .find((k) => String(k.grund || "").includes(marke)) || null;

/** La case « auch freigegebene und verworfene zeigen » (.klr-leiste label.chk).
 *  Elle decide de ce que la liste montre : la preuve d une sortie de liste se
 *  fait case DECOCHEE, la relecture d un cas libere case COCHEE. */
const erledigteZeigen = (page, an) => page.evaluate((an) => {
  const el = document.querySelector(".kf-lt.lohn-klr .klr-leiste label.chk input[type=\"checkbox\"]");
  if (!el) return { ok: false, grund: "la case « auch freigegebene und verworfene zeigen » est absente de la barre (.klr-leiste label.chk)" };
  if (!!el.checked !== !!an) { el.scrollIntoView({ block: "center", behavior: "instant" }); el.click(); }
  return { ok: true, checked: !!el.checked };
}, an);

// ------------------------------------------------------------
//  OUVRIR UN CAS, par le formulaire « Fall anlegen » de l onglet.
//  On ne touche ni la liste des candidats du plan (ses boutons ouvriraient un
//  cas sur une VRAIE Schicht de la campagne) ni la base : seulement la carte
//  .klr-neu, dont les trois elements sont uniques et sans un mot traduit.
// ------------------------------------------------------------
async function fallAnlegen(page, o, marke) {
  const grundText = `${marke} ${LAUF} · Bloc BE · Pruefung der Klaerungs-Strecke`;
  // La guette AVANT le clic : un refus de `anlegen` vit 9 s a l ecran.
  const rang = await toastWache(page);
  // AUDIT DU 08.10.2026 (lot 1) : le Mitarbeiter est une JosanWahl
  // (KlaerungTab.jsx, `value={m.name}`) : `select.inp` ne la trouvait plus et
  // aucun cas ne s ouvrait. Sur cette forme, le geste se joue en TROIS appels
  // separes par une pause : le nom (en egalite, relu sur le bouton), le motif,
  // puis le clic. Dans un seul appel, le clic partait avant que React ait
  // rendu la saisie, et `anlegen` lisait l etat d avant.
  const hauswahl = await page.evaluate(() => {
    const k = document.querySelector(".kf-lt.lohn-klr .klr-neu");
    return !!(k && !k.querySelector("select.inp") && k.querySelector(".jw-knopf"));
  });
  const pose = hauswahl ? await (async () => {
    const r = await waehlen(page, null, { innerhalb: ".kf-lt.lohn-klr .klr-neu", index: 0 }, MA_NOM, { genau: true, marke: "klr-mitarbeiter" });
    if (!r.ok) return { ok: false, grund: `« ${MA_NOM} » est absent du selecteur de Mitarbeiter : ${r.grund}`, optionen: (r.optionen || []).slice(0, 8) };
    await warten(300);
    const t = await page.evaluate((grundText) => {
      const karte = document.querySelector(".kf-lt.lohn-klr .klr-neu");
      const ta = karte && karte.querySelector("textarea");
      if (!ta) return { ok: false, grund: "le champ « Grund » (.klr-neu textarea) est absent" };
      ta.focus();
      Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set.call(ta, grundText);
      ta.dispatchEvent(new Event("input", { bubbles: true }));
      ta.dispatchEvent(new Event("change", { bubbles: true }));
      return { ok: true };
    }, grundText);
    if (!t.ok) return t;
    await warten(400);
    const k = await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const karte = document.querySelector(".kf-lt.lohn-klr .klr-neu");
      const b = karte && karte.querySelector(".fakt button");
      if (!b) return { ok: false, grund: "le bouton « Fall anlegen » (.klr-neu .fakt button) est absent" };
      if (b.disabled) return { ok: false, grund: "le bouton « Fall anlegen » est desactive" };
      b.scrollIntoView({ block: "center", behavior: "instant" });
      const q = b.getBoundingClientRect();
      const sicht = q.width > 0 && q.height > 0 && q.bottom > 0 && q.top < (window.innerHeight || 0);
      if (!sicht) return { ok: false, grund: `le bouton « Fall anlegen » n est pas a l ecran (rect ${Math.round(q.x)},${Math.round(q.y)} ${Math.round(q.width)}x${Math.round(q.height)})` };
      b.click();
      return { ok: true, knopf: n(b.innerText), rechteck: { x: Math.round(q.x), y: Math.round(q.y), b: Math.round(q.width), h: Math.round(q.height) } };
    });
    return k.ok ? { ...k, gewaehlt: r.text } : k;
  })() : await page.evaluate(({ nom, grundText }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const karte = document.querySelector(".kf-lt.lohn-klr .klr-neu");
    if (!karte) return { ok: false, grund: "la carte « Fall anlegen » (.klr-neu) est absente de l onglet Klärung" };
    const sel = karte.querySelector("select.inp");
    if (!sel) return { ok: false, grund: "le selecteur de Mitarbeiter (.klr-neu select.inp) est absent" };
    const opts = [...sel.options].filter((x) => x.value);
    if (!opts.length) return { ok: false, grund: "le selecteur de Mitarbeiter ne porte aucun nom" };
    const kurz = String(nom).split(" ")[0];
    // On ouvre le cas sur l homme NOMME, ou sur personne. Le repli « le
    // premier de la liste » ouvrait un cas au nom d un salarie que la recette
    // n avait pas designe — et un cas ouvert retient la cloture de son mois.
    const opt = opts.find((x) => x.value === nom)
      || opts.find((x) => n(x.text) === n(nom))
      || opts.find((x) => String(x.value).includes(kurz));
    if (!opt) {
      return {
        ok: false,
        optionen: opts.slice(0, 8).map((x) => x.value),
        grund: `« ${nom} » est absent du selecteur de Mitarbeiter ; l ecran offre : ${opts.slice(0, 5).map((x) => x.value).join(", ")}${opts.length > 5 ? ` … (${opts.length} au total)` : ""}`,
      };
    }
    const setS = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set;
    setS.call(sel, opt.value);
    sel.dispatchEvent(new Event("change", { bubbles: true }));
    const ta = karte.querySelector("textarea");
    if (!ta) return { ok: false, grund: "le champ « Grund » (.klr-neu textarea) est absent" };
    const setT = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set;
    ta.focus();
    setT.call(ta, grundText);
    ta.dispatchEvent(new Event("input", { bubbles: true }));
    ta.dispatchEvent(new Event("change", { bubbles: true }));
    const b = karte.querySelector(".fakt button");
    if (!b) return { ok: false, grund: "le bouton « Fall anlegen » (.klr-neu .fakt button) est absent" };
    if (b.disabled) return { ok: false, grund: "le bouton « Fall anlegen » est desactive" };
    // Le rectangle se lit APRES le defilement, et le clic ne part que si le
    // bouton est dans la fenetre : un clic hors ecran reste « vert ».
    b.scrollIntoView({ block: "center", behavior: "instant" });
    const r = b.getBoundingClientRect();
    const sicht = r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < (window.innerHeight || 0);
    if (!sicht) return { ok: false, grund: `le bouton « Fall anlegen » n est pas a l ecran (rect ${Math.round(r.x)},${Math.round(r.y)} ${Math.round(r.width)}x${Math.round(r.height)})` };
    b.click();
    return { ok: true, gewaehlt: opt.value, knopf: n(b.innerText), rechteck: { x: Math.round(r.x), y: Math.round(r.y), b: Math.round(r.width), h: Math.round(r.height) } };
  }, { nom: MA_NOM, grundText });
  if (!pose.ok) return { ok: false, grund: pose.grund, grundText, optionen: pose.optionen || null };

  const a = await antwortAbwarten(page, grundText, rang, { effekt: (l, k) => !!k });
  if (a.art !== "effekt") {
    const u = antwortUrteil(a, {
      porte: "KlaerungTab.jsx « Fall anlegen » → lohnKlaerungRepository.anlegen (klaerung.js)",
      fehlt: `le cas ouvert pour ${MA_NOM} ne parait pas dans la liste apres « Fall anlegen »`,
    });
    return { ok: false, grundText, grund: u.grund, toasts: a.toasts, antwort: antwortKurz(a) };
  }
  return { ok: true, grundText, karte: a.karte, gewaehlt: pose.gewaehlt, antwort: antwortKurz(a) };
}

/** Le bouton d une carte, vise par son pictogramme (jamais traduit). Rend le
 *  rectangle du bouton : un element hors champ reste « clique » sans effet. */
const karteKlick = (page, marke, ikone) => page.evaluate(({ marke, ikone }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const karte = [...document.querySelectorAll(".kf-lt.lohn-klr .klr-fall")]
    .find((k) => n((k.querySelector(".klr-fakt-breit dd") || {}).innerText).includes(marke));
  if (!karte) return { ok: false, grund: "la carte du cas n est plus dans la liste affichee" };
  const alle = [...karte.querySelectorAll(".klr-akt button")];
  const b = alle.find((x) => n(x.innerText).startsWith(ikone) && !x.disabled);
  if (!b) {
    return {
      ok: false,
      grund: `aucun bouton « ${ikone} » actif sur la carte`,
      knoepfe: alle.map((x) => ({ text: n(x.innerText), aus: !!x.disabled })),
    };
  }
  b.scrollIntoView({ block: "center", behavior: "instant" });
  const r = b.getBoundingClientRect();
  const sicht = r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < (window.innerHeight || 0);
  if (!sicht) return { ok: false, grund: `le bouton « ${n(b.innerText)} » n est pas a l ecran (rect ${Math.round(r.x)},${Math.round(r.y)} ${Math.round(r.width)}x${Math.round(r.height)})` };
  b.click();
  return { ok: true, label: n(b.innerText), rechteck: { x: Math.round(r.x), y: Math.round(r.y), b: Math.round(r.width), h: Math.round(r.height) } };
}, { marke, ikone });

/** Le formulaire ouvert DANS une carte : une seule etiquette .klr-form a la
 *  fois (les trois branches s excluent), et le bouton d envoi est son FRERE
 *  immediat — jamais un bouton retrouve par son texte. */
const karteFormular = (page, marke, text) => page.evaluate(({ marke, text }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const karte = [...document.querySelectorAll(".kf-lt.lohn-klr .klr-fall")]
    .find((k) => n((k.querySelector(".klr-fakt-breit dd") || {}).innerText).includes(marke));
  if (!karte) return { ok: false, grund: "la carte du cas n est plus dans la liste affichee" };
  const lab = karte.querySelector(".klr-akt label.klr-form");
  if (!lab) return { ok: false, grund: "aucun formulaire ouvert sur la carte (label.klr-form absent apres le clic)" };
  const ta = lab.querySelector("textarea");
  if (!ta) return { ok: false, grund: "le formulaire ouvert ne porte pas de zone de texte" };
  const set = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set;
  ta.focus();
  set.call(ta, String(text));
  ta.dispatchEvent(new Event("input", { bubbles: true }));
  ta.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true, etikett: n(lab.innerText).slice(0, 120), wert: ta.value };
}, { marke, text });

/** Le formulaire parait un souffle apres le clic qui l ouvre, et son bouton
 *  d envoi reste FERME tant que React n a pas repris le motif obligatoire :
 *  ces deux attentes sont des FAITS, pas des durees devinees. */
async function karteFormularGeduldig(page, marke, text, sekunden = 8) {
  const fin = Date.now() + sekunden * 1000;
  let letzte = { ok: false, grund: "formulaire jamais lu" };
  for (;;) {
    letzte = await karteFormular(page, marke, text);
    if (letzte.ok) return letzte;
    if (Date.now() > fin) return letzte;
    await warten(400);
  }
}

async function karteSendenGeduldig(page, marke, sekunden = 8) {
  const fin = Date.now() + sekunden * 1000;
  let letzte = { ok: false, grund: "bouton d envoi jamais lu" };
  for (;;) {
    letzte = await karteFormularSendenRoh(page, marke);
    if (letzte.ok) return letzte;
    if (Date.now() > fin) return letzte;
    await warten(400);
  }
}

const karteFormularSendenRoh = (page, marke) => page.evaluate(({ marke }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const karte = [...document.querySelectorAll(".kf-lt.lohn-klr .klr-fall")]
    .find((k) => n((k.querySelector(".klr-fakt-breit dd") || {}).innerText).includes(marke));
  if (!karte) return { ok: false, grund: "la carte du cas n est plus dans la liste affichee" };
  const b = karte.querySelector(".klr-akt label.klr-form + button.btn-mini");
  if (!b) return { ok: false, grund: "le bouton d envoi du formulaire (label.klr-form + button.btn-mini) est absent" };
  if (b.disabled) return { ok: false, grund: `le bouton « ${n(b.innerText)} » reste ferme — le motif obligatoire n est pas pris en compte` };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  const r = b.getBoundingClientRect();
  const sicht = r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < (window.innerHeight || 0);
  if (!sicht) return { ok: false, grund: `le bouton d envoi « ${n(b.innerText)} » n est pas a l ecran (rect ${Math.round(r.x)},${Math.round(r.y)} ${Math.round(r.width)}x${Math.round(r.height)})` };
  b.click();
  return { ok: true, label: n(b.innerText), rechteck: { x: Math.round(r.x), y: Math.round(r.y), b: Math.round(r.width), h: Math.round(r.height) } };
}, { marke });

/** Referme le formulaire reste ouvert apres un refus, par son « Abbrechen »
 *  (le .linkbtn qui suit le bouton d envoi) : ce bouton n ecrit rien, et un
 *  formulaire oublie ouvert ferait viser le mauvais champ au geste suivant. */
const formularSchliessen = (page, marke) => page.evaluate(({ marke }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const karte = [...document.querySelectorAll(".kf-lt.lohn-klr .klr-fall")]
    .find((k) => n((k.querySelector(".klr-fakt-breit dd") || {}).innerText).includes(marke));
  if (!karte) return { ok: false, grund: "carte absente" };
  const b = karte.querySelector(".klr-akt label.klr-form + button.btn-mini + button.linkbtn");
  if (!b) return { ok: false, grund: "aucun formulaire ouvert" };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true };
}, { marke }).catch(() => ({ ok: false, grund: "page indisponible" }));

// ------------------------------------------------------------
//  LA BOITE DE LA MAISON (Bestaetigen.jsx) — deux gestes de ce lot y passent :
//  « 💶 für Lohn freigeben » (boite sans champ) et, depuis le 23.09.2026,
//  « ↩ Fall wieder öffnen », qui exige desormais un MOTIF OBLIGATOIRE
//  (KlaerungTab.jsx : `eingabe: { label, pflicht: true, mehrzeilig: true }`).
//
//  DEUX CHAMPS PEUVENT PORTER LA MEME CLASSE `.inp.frage-voll` dans cette
//  boite, et les confondre remplirait le mauvais :
//    · LE MOTIF — un <textarea> quand `eingabe.mehrzeilig`, sinon un <input>
//      SANS `autocapitalize="characters"` ; son `.frage-blk` vient TOUJOURS
//      avant celui du mot dans le DOM ;
//    · LE MOT a retaper — toujours un <input> AVEC
//      `autocapitalize="characters"`, et le mot lui-meme en `placeholder`.
//  Le discriminateur est donc structurel : aucun des six parlers de la maison
//  (de, tr, fr, en, ro, pl) ne le touche, la ou tout libelle passe par tt().
//  Le bouton primaire n ouvre que lorsque le mot est juste ET le motif non
//  vide (`frei = wortStimmt(...) && textOk`) : on remplit TOUT ce que la boite
//  demande, puis on attend le FAIT « bouton ouvert ». S il reste ferme, on ne
//  force rien — on le DIT, avec le nom du champ reste vide et le titre que le
//  bouton ferme porte lui-meme.
// ------------------------------------------------------------

/** Ce qu on ecrit dans un motif obligatoire : la marque du lot, l ancre jouee,
 *  le lancement et le jour de la campagne. Le champ devient ainsi une TRACE —
 *  au tour suivant, le Verlauf et les cartes disent quel geste de quelle
 *  recette a pose quoi, ce qui sert l idempotence de ces lots. */
const boxNotiz = (anker, was) => `BE2609 · ${anker} · ${was} · Lauf ${LAUF} · Tag ${TAG}`;

const boxLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const m = document.querySelector(".modal-bg .modal.frage-box");
  if (!m) return null;
  const ok = m.querySelector(".m-actions .btn-prim");
  const istWort = (e) => e.tagName === "INPUT"
    && String(e.getAttribute("autocapitalize") || "").toLowerCase() === "characters";
  const voll = [...m.querySelectorAll(".frage-b .inp.frage-voll")];
  const grundFeld = voll.find((e) => !istWort(e)) || null;
  const wortFeld = voll.find(istWort) || null;
  return {
    kopf: n((m.querySelector(".modal-h") || {}).innerText),
    text: n((m.querySelector(".frage-t") || {}).innerText),
    details: n((m.querySelector(".frage-det") || {}).innerText),
    okLabel: n((ok || {}).innerText),
    okFrei: !!ok && !ok.disabled,
    okTitel: n(ok ? ok.getAttribute("title") : ""),
    hatEingabe: !!grundFeld,
    eingabeArt: grundFeld ? grundFeld.tagName.toLowerCase() : null,
    eingabeLabel: n(grundFeld ? grundFeld.getAttribute("aria-label") : ""),
    eingabeLeer: !!grundFeld && !String(grundFeld.value || "").trim(),
    hatWort: !!wortFeld,
    wort: n(wortFeld ? wortFeld.getAttribute("placeholder") : ""),
    wortLeer: !!wortFeld && !String(wortFeld.value || "").trim(),
  };
});

/** Remplit ce que la boite demande. Ces champs sont CONTROLES par React :
 *  poser `.value` ne suffit pas, il faut le setter natif du prototype puis un
 *  `input` qui bouillonne (meme geste que `feldSetzen` du tronc commun). */
const boxFuellen = (page, notiz) => page.evaluate(({ notiz }) => {
  const m = document.querySelector(".modal-bg .modal.frage-box");
  if (!m) return { ok: false, grund: "la boite n est plus a l ecran" };
  const istWort = (e) => e.tagName === "INPUT"
    && String(e.getAttribute("autocapitalize") || "").toLowerCase() === "characters";
  const voll = [...m.querySelectorAll(".frage-b .inp.frage-voll")];
  const grundFeld = voll.find((e) => !istWort(e)) || null;
  const wortFeld = voll.find(istWort) || null;
  const setzen = (el, wert) => {
    const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const set = Object.getOwnPropertyDescriptor(proto, "value").set;
    el.scrollIntoView({ block: "center", behavior: "instant" });
    el.focus();
    set.call(el, String(wert));
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return el.value;
  };
  const gefuellt = {};
  if (grundFeld) gefuellt.motiv = setzen(grundFeld, notiz);
  if (wortFeld) {
    // Le mot exige est montre par la boite elle-meme (placeholder = `wort`).
    const wort = String(wortFeld.getAttribute("placeholder") || "").trim();
    if (!wort) return { ok: false, grund: "la boite demande un mot de confirmation mais ne le montre nulle part (placeholder vide)" };
    gefuellt.wort = setzen(wortFeld, wort);
  }
  return { ok: true, gefuellt, felder: { motiv: !!grundFeld, wort: !!wortFeld } };
}, { notiz });

/** Repond OUI a la boite : remplir d abord tout ce qu elle exige, attendre que
 *  le bouton s ouvre, puis cliquer LA FEUILLE et rendre son rectangle. */
async function boxOk(page, notiz) {
  const vor = await boxLesen(page);
  if (!vor) return { ok: false, grund: "la boite de confirmation n est plus a l ecran" };

  let gefuellt = null;
  if (vor.hatEingabe || vor.hatWort) {
    const f = await boxFuellen(page, notiz || boxNotiz("be-lohn", "Bestaetigung"));
    if (!f.ok) return { ok: false, grund: `boite : ${f.grund}`, box: vor };
    gefuellt = f.gefuellt;
    // React reprend la frappe a l evenement : on attend le FAIT, pas une duree.
    await bisWahr(() => boxLesen(page), (b) => !b || b.okFrei === true, 8);
  }

  const jetzt = await boxLesen(page);
  if (!jetzt) return { ok: false, gefuellt, grund: "la boite s est refermee avant la confirmation" };
  if (!jetzt.okFrei) {
    const fehlt = [];
    if (jetzt.hatEingabe && jetzt.eingabeLeer) {
      fehlt.push(`le champ du motif (${jetzt.eingabeArt}.inp.frage-voll, etiquette « ${jetzt.eingabeLabel || "sans libelle"} ») reste VIDE apres la frappe`);
    }
    if (jetzt.hatWort && jetzt.wortLeer) fehlt.push(`le champ du mot « ${jetzt.wort} » reste VIDE apres la frappe`);
    return {
      ok: false, box: jetzt, gefuellt,
      grund: `le bouton « ${jetzt.okLabel || "(sans libelle)"} » de la boite reste ferme`
        + `${fehlt.length ? ` — ${fehlt.join(" ; ")}` : " alors que tout ce qu elle demande est rempli"}`
        + `${jetzt.okTitel ? ` ; le bouton dit lui-meme : « ${jetzt.okTitel} »` : ""}`,
    };
  }

  const klick = await page.evaluate(() => {
    const b = document.querySelector(".modal-bg .modal.frage-box .m-actions .btn-prim");
    if (!b) return { ok: false, grund: "la boite de confirmation n a pas de bouton primaire" };
    if (b.disabled) return { ok: false, grund: "le bouton de confirmation est ferme" };
    b.scrollIntoView({ block: "center", behavior: "instant" });
    const r = b.getBoundingClientRect();
    const sicht = r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < (window.innerHeight || 0);
    if (!sicht) return { ok: false, grund: `le bouton de confirmation n est pas a l ecran (rect ${Math.round(r.x)},${Math.round(r.y)} ${Math.round(r.width)}x${Math.round(r.height)})` };
    b.click();
    return { ok: true, label: String(b.innerText || "").replace(/\s+/g, " ").trim(), rechteck: { x: Math.round(r.x), y: Math.round(r.y), b: Math.round(r.width), h: Math.round(r.height) } };
  });
  if (!klick.ok) return { ok: false, box: jetzt, gefuellt, grund: klick.grund };
  return { ok: true, box: jetzt, gefuellt, label: klick.label, rechteck: klick.rechteck };
}

const boxOffen = (page) => page.evaluate(() => !!document.querySelector(".modal-bg .modal.frage-box"));

// ------------------------------------------------------------
//  LES QUATRE PAS DU CIRCUIT, ecrits une fois et reutilises comme
//  PRECONDITION par les gestes qui en ont besoin.
// ------------------------------------------------------------

/** « Entscheidung festhalten » puis « Speichern » : le cas passe a geklärt.
 *  Rend la carte relue et le texte de decision effectivement pose. */
async function schrittGeklaert(page, marke, entscheidung) {
  const rang = await toastWache(page);
  const auf = await karteKlick(page, marke, "✔");
  if (!auf.ok) return { ok: false, stufe: "knopf", grund: `« Entscheidung festhalten » : ${auf.grund}`, knoepfe: auf.knoepfe };
  await warten(400);
  const form = await karteFormularGeduldig(page, marke, entscheidung);
  if (!form.ok) return { ok: false, stufe: "formular", grund: `« Entscheidung festhalten » : ${form.grund}` };
  const senden = await karteSendenGeduldig(page, marke);
  if (!senden.ok) return { ok: false, stufe: "senden", grund: `« Entscheidung festhalten » : ${senden.grund}` };
  const a = await antwortAbwarten(page, marke, rang, {
    formular: true,
    effekt: (l, k) => !!(k && (k.faden || []).some((m) => /fertig/.test(m.klasse) && m.text === entscheidung)),
  });
  if (a.art !== "effekt") {
    const u = antwortUrteil(a, {
      porte: "KlaerungTab.jsx « ✔ Speichern » → lohnKlaerungRepository.geklaert (klaerung.js)",
      fehlt: "la decision posee ne reparait pas dans le fil du cas (.klr-msg.fertig)",
    });
    if (a.art === "refus") await formularSchliessen(page, marke);
    return { ok: false, stufe: "antwort", statut: u.statut, karte: a.karte, toasts: a.toasts, antwort: antwortKurz(a), grund: u.grund };
  }
  return { ok: true, karte: a.karte, knopf: auf.label, senden: senden.label, etikett: form.etikett, antwort: antwortKurz(a) };
}

/** « für Lohn freigeben » : le bouton ouvre la boite, la boite decide.
 *  Cette boite-la ne demande aucun champ aujourd hui ; `boxOk` remplit
 *  neanmoins tout ce qu elle demanderait, motif comme mot. */
async function schrittFreigeben(page, marke) {
  const rang = await toastWache(page);
  const auf = await karteKlick(page, marke, "💶");
  if (!auf.ok) return { ok: false, stufe: "knopf", grund: `« für Lohn freigeben » : ${auf.grund}`, knoepfe: auf.knoepfe };
  const box = await bisWahr(() => boxLesen(page), (b) => !!b, 12);
  if (!box.ok) return { ok: false, stufe: "box", grund: "le clic sur « für Lohn freigeben » n a ouvert aucune boite de confirmation (.modal.frage-box)" };
  const ja = await boxOk(page, boxNotiz("lohn-klaerung-freigeben", "für Lohn freigeben"));
  if (!ja.ok) return { ok: false, stufe: "box", grund: `boite de « für Lohn freigeben » : ${ja.grund}`, box: ja.box || box.wert, gefuellt: ja.gefuellt || null };
  const zu = await bisWahr(() => boxOffen(page), (x) => x === false, 20);
  // Le fait : le cas quitte la liste LIBRE — case des cas termines decochee
  // dans la MEME lecture, sans quoi la carte restee a l ecran ne dit rien.
  const a = await antwortAbwarten(page, marke, rang, {
    effekt: (l, k) => l.erledigteSichtbar === false && !k,
  });
  if (a.art !== "effekt") {
    const u = antwortUrteil(a, {
      porte: "boite « 💶 für Lohn freigeben » → lohnKlaerungRepository.freigeben (klaerung.js)",
      fehlt: "le cas reste dans la liste libre apres la confirmation",
    });
    return { ok: false, stufe: "antwort", statut: u.statut, box: box.wert, karte: a.karte, toasts: a.toasts, antwort: antwortKurz(a), grund: u.grund };
  }
  return { ok: true, box: box.wert, boxGeschlossen: zu.ok, boxGefuellt: ja.gefuellt || null, antwort: antwortKurz(a) };
}

/** « ✕ Fall verwerfen » : le bouton de la carte OUVRE un formulaire (aucune
 *  ecriture), on y tape le motif obligatoire, puis on presse le bouton d envoi
 *  DU FORMULAIRE (label.klr-form + button.btn-mini, « Verwerfen »), et on
 *  attend la reponse de `fallVerwerfen` par element. Rend `stufe` pour que
 *  l appelant sache OU le geste s est arrete. */
async function schrittVerwerfen(page, marke, motiv) {
  const rang = await toastWache(page);
  const auf = await karteKlick(page, marke, "✕");
  if (!auf.ok) return { ok: false, stufe: "knopf", grund: `« Fall verwerfen » : ${auf.grund}`, knoepfe: auf.knoepfe };
  await warten(400);
  const form = await karteFormularGeduldig(page, marke, motiv);
  if (!form.ok) return { ok: false, stufe: "formular", grund: `« Fall verwerfen » : ${form.grund}` };
  const senden = await karteSendenGeduldig(page, marke);
  if (!senden.ok) return { ok: false, stufe: "senden", grund: `« Fall verwerfen » : ${senden.grund}` };
  const a = await antwortAbwarten(page, marke, rang, {
    formular: true,
    effekt: (l, k) => l.erledigteSichtbar === false && !k,
  });
  if (a.art !== "effekt") {
    const u = antwortUrteil(a, {
      porte: "KlaerungTab.jsx, bouton d envoi du formulaire d ecart → lohnKlaerungRepository.fallVerwerfen (klaerung.js : torWache « lohn », rolleFehler « abschluss », motif clean(grund), monatVerriegelt)",
      fehlt: "le cas ecarte reste dans la liste libre",
    });
    if (a.art === "refus") await formularSchliessen(page, marke);
    return {
      ok: false, stufe: "antwort", statut: u.statut, karte: a.karte, toasts: a.toasts,
      antwort: antwortKurz(a), senden: { label: senden.label, rechteck: senden.rechteck }, grund: u.grund,
    };
  }
  return { ok: true, knopf: auf.label, senden: senden.label, rechteck: senden.rechteck, etikett: form.etikett, antwort: antwortKurz(a) };
}

// ============================================================
//  LE MENAGE DE LA PRECONDITION — ET LE VERDICT QUI EN DEPEND.
//
//  UN CAS DE KLÄRUNG OUVERT RETIENT LA CLOTURE DU MOIS ENTIER. `anlegen`
//  (klaerung.js) ne demande NI role NI mois ouvert : n importe quel profil
//  connecte a cet ecran peut en ouvrir un. Le retrait, lui, passe par des
//  portes gardees — `fallVerwerfen` exige le domaine « abschluss » ET un mois
//  non clos. Une recette qui fabrique son cas et le range par cette seule
//  porte laisse donc, sur un mois clos ou sous un profil sans « abschluss »,
//  un cas OUVERT sur un salarie de la campagne, qui bloque le point
//  « Lohn-Klärungen erledigt » du Monatsabschluss — et rendait PASS.
//
//  Ce qui suit range le cas par la porte la MOINS gardee d abord
//  (`freigeben` : ni role, ni mois clos, elle exige seulement le statut
//  « geklärt »), garde « ✕ Fall verwerfen » pour le dernier recours, joue le
//  menage sur TOUS les chemins de sortie, et INTERDIT le PASS quand le cas
//  reste ouvert.
// ============================================================

/** Le cas ne figure plus dans la liste LIBRE — c est-a-dire, mot pour mot,
 *  qu il ne retient plus la cloture de son mois (`offeneFaelle`). Les deux
 *  faits sont exiges dans la MEME lecture : une carte lue pendant que la case
 *  des cas termines est encore cochee ne prouve rien. */
async function nichtMehrOffen(page, marke, sekunden = 30) {
  const aus = await erledigteZeigen(page, false);
  if (!aus.ok) return { ok: false, grund: aus.grund, instrument: true };
  const r = await bisWahr(() => faelleLesen(page),
    (l) => l.erledigteSichtbar === false && !meineKarte(l, marke), sekunden);
  return { ok: r.ok, liste: r.wert };
}

/** Le contraire : le cas EST dans la liste libre, case decochee, lu d un seul
 *  coup. C est la preuve « il retient de nouveau le mois ». */
async function wiederOffenLesen(page, marke, sekunden = 30) {
  const aus = await erledigteZeigen(page, false);
  if (!aus.ok) return { ok: false, grund: aus.grund, instrument: true };
  const r = await bisWahr(() => faelleLesen(page),
    (l) => l.erledigteSichtbar === false && !!meineKarte(l, marke), sekunden);
  return { ok: r.ok, liste: r.wert, karte: meineKarte(r.wert, marke) };
}

/** Le droit « abschluss » se LIT sur les cartes deja a l ecran : avec lui,
 *  chaque carte porte « ✕ » (cas en cours) ou « ↩ » (cas libere ou ecarte) ;
 *  sans lui, aucune n en porte (KlaerungTab.jsx : darfZuruecknehmen garde les
 *  trois boutons). Sans une seule carte, le droit ne se lit nulle part, et on
 *  le dit au lieu de le supposer. Cette sonde ne clique sur aucune action :
 *  elle ne fait que basculer la case d affichage, qui n ecrit rien. */
async function rueckwegSonde(page) {
  const an = await erledigteZeigen(page, true);
  if (!an.ok) return { bekannt: false, grund: an.grund };
  const r = await bisWahr(() => faelleLesen(page), (l) => !!l, 15);
  await erledigteZeigen(page, false);
  const karten = ((r.wert || {}).karten) || [];
  if (!karten.length) {
    return { bekannt: false, karten: 0, grund: "aucun cas a l ecran : le droit de retrait ne se lit sur aucune carte" };
  }
  const darf = karten.some((k) => (k.knoepfe || [])
    .some((b) => b.text.startsWith("✕") || b.text.startsWith("↩")));
  return { bekannt: true, darf, karten: karten.length };
}

/** Range le cas fabrique par CETTE recette, et rend { ok, wie, grund }.
 *  Ne touche que la carte portant la marque de ce lancement. */
async function fallAufraeumen(page, marke, motiv) {
  await sucheLeeren(page);
  const schon = await nichtMehrOffen(page, marke, 6);
  if (schon.ok) return { ok: true, wie: "le cas ne figure plus dans la liste des cas ouverts" };
  if (schon.instrument) return { ok: false, grund: `menage impossible : ${schon.grund}` };

  const versuche = [];
  const karteJetzt = async () => meineKarte(await faelleLesen(page), marke);
  const bietet = (k, ikone) => !!(k && (k.knoepfe || []).some((b) => b.text.startsWith(ikone) && !b.aus));

  // 1) « ✔ Entscheidung festhalten » : le statut « geklärt » est la seule
  //    condition de la porte non gardee qui suit.
  let k = await karteJetzt();
  if (bietet(k, "✔")) {
    const g = await schrittGeklaert(page, marke, motiv);
    versuche.push({ schritt: "✔ Entscheidung festhalten", ok: g.ok, grund: g.grund || "" });
  }

  // 2) « 💶 für Lohn freigeben » — klaerung.js:561 : ni role, ni mois clos.
  k = await karteJetzt();
  if (bietet(k, "💶")) {
    const f = await schrittFreigeben(page, marke);
    versuche.push({ schritt: "💶 für Lohn freigeben", ok: f.ok, grund: f.grund || "" });
    if (f.ok) {
      const weg = await nichtMehrOffen(page, marke, 20);
      if (weg.ok) return { ok: true, wie: "freigegeben (ne retient plus la cloture du mois)", versuche };
    }
  }

  // 3) Dernier recours : « ✕ Fall verwerfen », porte gardee — elle peut
  //    refuser, et le refus est alors NOMME, pas avale.
  k = await karteJetzt();
  if (bietet(k, "✕")) {
    const v = await schrittVerwerfen(page, marke, motiv);
    versuche.push({ schritt: "✕ Fall verwerfen", ok: v.ok, grund: v.grund || "" });
    if (v.ok) {
      const weg = await nichtMehrOffen(page, marke, 20);
      if (weg.ok) return { ok: true, wie: "verworfen (ne retient plus la cloture du mois)", versuche };
    }
  }

  const rest = await nichtMehrOffen(page, marke, 10);
  if (rest.ok) return { ok: true, wie: "le cas a quitte la liste des cas ouverts", versuche };
  const letzte = meineKarte(rest.liste, marke);
  const toasts = await toastsLesen(page);
  const err = fehlerToast(toasts);
  return {
    ok: false, versuche, karte: letzte, toasts,
    grund: `le cas ${(letzte || {}).nummer || "(sans numero)"} ouvert sur ${(letzte || {}).name || "(nom illisible)"} pour ${(letzte || {}).monat || "(mois illisible)"} reste OUVERT et retient la cloture de ce mois-la`
      + `${err ? ` — refus a l ecran : « ${err.text} »` : ""}`
      + ` ; boutons offerts sur sa carte : ${((letzte || {}).knoepfe || []).map((b) => b.text + (b.aus ? " (ferme)" : "")).join(" | ") || "aucun"}`,
  };
}

/** Ouvre le cas, joue `arbeit`, puis RANGE — sur tous les chemins de sortie,
 *  exceptions comprises. Un PASS qui laisse le cas ouvert devient BLOCKED ;
 *  un FAIL garde son rouge, et le residu est nomme a cote. */
async function mitFall(page, o, marke, arbeit) {
  const neu = await fallAnlegen(page, o, marke);
  if (!neu.ok) {
    return {
      statut: "BLOCKED",
      lu: { toasts: neu.toasts || null, optionen: neu.optionen || null },
      grund: `precondition manquante : ${neu.grund}`,
    };
  }
  let ergebnis;
  try {
    ergebnis = await arbeit(neu);
  } catch (e) {
    ergebnis = {
      statut: "BLOCKED",
      lu: { fall: neu.karte },
      grund: `la recette s est interrompue en cours de mesure : ${String((e && e.message) || e).slice(0, 200)}`,
    };
  }
  const auf = await fallAufraeumen(page, neu.grundText,
    `Aufraeumen ${LAUF}: Pruefungsfall des Bloc BE, nach der Messung geschlossen.`);
  const lu = {
    ...(ergebnis && ergebnis.lu && typeof ergebnis.lu === "object" ? ergebnis.lu : { messung: (ergebnis || {}).lu }),
    aufgeraeumt: auf.ok ? auf.wie : `NON RANGE : ${auf.grund}`,
    aufraeum_versuche: auf.versuche || null,
  };
  if (auf.ok) return { ...ergebnis, lu };
  if (ergebnis.statut === "FAIL") {
    return { ...ergebnis, lu, grund: `${ergebnis.grund} — et le menage a echoue : ${auf.grund}` };
  }
  return {
    statut: "BLOCKED",
    lu,
    grund: `mesure faite (${ergebnis.statut}${ergebnis.grund ? ` : ${ergebnis.grund}` : ""}), mais ${auf.grund}`,
  };
}

// ------------------------------------------------------------
//  LES CONDITIONS — lecture et ecriture d un champ, avec le focus et le
//  focusout que React attend (la trace de ces ecrans part a la PERTE DE
//  FOCUS, pas par caractere : LohnBereich.jsx, helper `spur`).
// ------------------------------------------------------------
/** ============================================================
 *  RETROUVER UN CHAMP DES CONDITIONS, SANS UNE LIGNE DE CODE FABRIQUEE.
 *
 *  La premiere ecriture de ce lot passait le chemin du champ sous forme de
 *  SOURCE, rejouee dans la page par `new Function`. Elle ne pouvait pas
 *  marcher : la maison sert un `script-src 'self' 'wasm-unsafe-eval'` (voir
 *  public/_headers) — sans `'unsafe-eval'`, toute compilation faite a
 *  l interieur de la page est refusee par le navigateur, et les six gestes
 *  « Konditionen » seraient morts sur une EvalError qui n aurait rien dit de
 *  l application. Le champ se designe donc par une petite FICHE de donnees
 *  (`{ art, ... }`), et c est du vrai code, embarque avec la sonde, qui la lit.
 *  ============================================================ */
/** Pose une valeur dans un champ des Conditions, designe par sa fiche. Le
 *  chercheur est ecrit EN TOUTES LETTRES dans la fonction envoyee a la page :
 *  ce que le lanceur evalue par le protocole echappe a la CSP, ce qu une page
 *  compilerait elle-meme, non. */
const feldSetzen = (page, ziel, wert) => page.evaluate(({ ziel, wert }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sektionen = () => [...document.querySelectorAll(".kf-lt.stk section.sec")];
  // 24.09.2026 (VT2609, BE|lohn|lohn-stundenloehne) — la cellule du nom
  // porte desormais aussi les fonctions de l homme (div.fn-liste, sous le
  // nom) : le nom REEL d une cellule est son PREMIER noeud texte, jamais
  // l innerText entier de la cellule, sous peine de comparer « Petra Ohm
  // 100 SI, 325 BÜP » a « Petra Ohm » et de ne plus trouver la ligne.
  const zellenName = (td) => {
    if (!td) return "";
    for (const node of td.childNodes) {
      if (node.nodeType === 3 && n(node.textContent)) return n(node.textContent);
    }
    return n(td.innerText);
  };
  const suchen = (d) => {
    if (d.art === "loehne") {
      const t = document.querySelector(".kf-lt.stk table.tbl.loehne");
      if (!t) return null;
      const tr = [...t.querySelectorAll("tbody tr")].find((x) => zellenName(x.querySelector("td.b")) === d.zeile);
      return tr ? (tr.querySelectorAll("input.inp.cell.lohn")[d.index] || null) : null;
    }
    if (d.art === "zuschlag") {
      const sek = sektionen().find((s) => s.querySelector("input.inp.cell.w-kurz"));
      if (!sek) return null;
      const tr = sek.querySelectorAll("tbody tr")[d.i];
      if (!tr) return null;
      const m = tr.querySelectorAll("input.w-menge");
      return m[m.length - 1] || null;
    }
    if (d.art === "pause") {
      const sek = sektionen().find((s) => s.querySelector("table.tbl.schmal"));
      if (!sek) return null;
      const tr = sek.querySelectorAll("table.tbl.schmal tbody tr")[d.zeile];
      return tr ? (tr.querySelectorAll("input.w-menge")[d.k] || null) : null;
    }
    if (d.art === "absenz") {
      const t = document.querySelector(".kf-lt.stk table.absenz-tbl");
      if (!t) return null;
      const tr = [...t.querySelectorAll("tbody tr")].find((x) => n((x.querySelector("td.b") || {}).innerText).indexOf(d.label) === 0);
      return tr ? (tr.querySelectorAll("input[type=\"checkbox\"]")[d.spalte] || null) : null;
    }
    if (d.art === "konfig") {
      const sek = sektionen().find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "⚙");
      return sek ? (sek.querySelector("input[type=\"number\"]") || null) : null;
    }
    if (d.art === "uez") {
      const sek = sektionen().find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "%" && !s.querySelector("table"));
      return sek ? (sek.querySelectorAll("label input")[0] || null) : null;
    }
    return null;
  };
  const el = suchen(ziel);
  if (!el) return { ok: false, grund: "champ introuvable a l ecran" };
  // CLAUSE 459 — une JosanWahl est un BOUTON : le setter de
  // HTMLInputElement y poserait une propriete "value" que personne ne lit,
  // et ce poseur rendrait VRAI pour un geste qui n a rien fait. On LEVE,
  // avec le motif et le bon outil (_hauswahl.mjs).
  if (el.classList && (el.classList.contains("jw-knopf") || el.classList.contains("jw"))) {
    throw new Error("CLAUSE 459 : l element vise est une liste de choix de la maison (JosanWahl), pas un champ. "
      + "Sa valeur ne se pose pas par un setter : il faut ouvrir sa feuille et cliquer une option. "
      + "Appeler waehlen()/lireWahl() de scripts/v10/schirm/proben/_hauswahl.mjs.");
  }
  const proto = el.tagName === "SELECT" ? HTMLSelectElement.prototype
    : el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  const set = Object.getOwnPropertyDescriptor(proto, "value").set;
  el.scrollIntoView({ block: "center", behavior: "instant" });
  const r = el.getBoundingClientRect();
  if (!(r.width > 0 && r.height > 0)) return { ok: false, grund: "le champ n a aucune surface a l ecran" };
  const vorher = el.type === "checkbox" ? !!el.checked : el.value;
  if (el.type === "checkbox") {
    if (!!el.checked !== !!wert) el.click();
    return { ok: true, vorher, nachher: !!el.checked };
  }
  el.focus();
  el.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
  set.call(el, String(wert));
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  el.blur();
  el.dispatchEvent(new FocusEvent("focusout", { bubbles: true }));
  return { ok: true, vorher, nachher: el.value };
}, { ziel, wert });

/** Lit une valeur par la meme fiche. */
const feldLesen = (page, ziel) => page.evaluate(({ ziel }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sektionen = () => [...document.querySelectorAll(".kf-lt.stk section.sec")];
  // 24.09.2026 (VT2609, BE|lohn|lohn-stundenloehne) — meme regle que dans
  // `feldSetzen` : le nom REEL d une cellule est son PREMIER noeud texte,
  // jamais l innerText entier (qui porte aussi le div.fn-liste desormais).
  const zellenName = (td) => {
    if (!td) return "";
    for (const node of td.childNodes) {
      if (node.nodeType === 3 && n(node.textContent)) return n(node.textContent);
    }
    return n(td.innerText);
  };
  const suchen = (d) => {
    if (d.art === "loehne") {
      const t = document.querySelector(".kf-lt.stk table.tbl.loehne");
      if (!t) return null;
      const tr = [...t.querySelectorAll("tbody tr")].find((x) => zellenName(x.querySelector("td.b")) === d.zeile);
      return tr ? (tr.querySelectorAll("input.inp.cell.lohn")[d.index] || null) : null;
    }
    if (d.art === "zuschlag") {
      const sek = sektionen().find((s) => s.querySelector("input.inp.cell.w-kurz"));
      if (!sek) return null;
      const tr = sek.querySelectorAll("tbody tr")[d.i];
      if (!tr) return null;
      const m = tr.querySelectorAll("input.w-menge");
      return m[m.length - 1] || null;
    }
    if (d.art === "pause") {
      const sek = sektionen().find((s) => s.querySelector("table.tbl.schmal"));
      if (!sek) return null;
      const tr = sek.querySelectorAll("table.tbl.schmal tbody tr")[d.zeile];
      return tr ? (tr.querySelectorAll("input.w-menge")[d.k] || null) : null;
    }
    if (d.art === "absenz") {
      const t = document.querySelector(".kf-lt.stk table.absenz-tbl");
      if (!t) return null;
      const tr = [...t.querySelectorAll("tbody tr")].find((x) => n((x.querySelector("td.b") || {}).innerText).indexOf(d.label) === 0);
      return tr ? (tr.querySelectorAll("input[type=\"checkbox\"]")[d.spalte] || null) : null;
    }
    if (d.art === "konfig") {
      const sek = sektionen().find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "⚙");
      return sek ? (sek.querySelector("input[type=\"number\"]") || null) : null;
    }
    if (d.art === "uez") {
      const sek = sektionen().find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "%" && !s.querySelector("table"));
      return sek ? (sek.querySelectorAll("label input")[0] || null) : null;
    }
    return null;
  };
  const el = suchen(ziel);
  if (!el) return null;
  return el.type === "checkbox" ? !!el.checked : el.value;
}, { ziel });

// ============================================================
//  LA TABLE DES GESTES. L ordre suit le circuit du document (ouvrir,
//  trancher, liberer, reprendre, ecarter, puis les conditions) ; le lanceur,
//  lui, appelle chaque ancre isolement, et chacune tient debout seule.
// ============================================================
export const GESTE = {

  // ------------------------------------------------------------
  //  S69 · Klärung › trancher (« geklärt »)
  //
  //  FICHE : champ « Entscheidung » sur le cas, puis bouton ; la porte
  //  `lohnKlaerungRepository.geklaert(id, entscheidung, akteur)` passe le
  //  statut a « geklärt » et documente entscheidung/geklaertVon/geklaertTs.
  //  Bord : un cas deja libere refuse d etre re-tranche.
  //
  //  PREUVE : la decision posee — un texte unique a ce lancement — reparait
  //  MOT POUR MOT dans le fil du cas, en .klr-msg.fertig. Seule `geklaert`
  //  ecrit `entscheidung` : aucune autre porte ne peut avoir pose ce bloc.
  //  Le nom de l auteur et l heure sont relus dans le meme bloc (.klr-zeit).
  // ------------------------------------------------------------
  "lohn-klaerung-geklaert": async (page, o) => {
    const nav = await zurKlaerung(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu: null, grund: nav.grund };

    const marke = `BE-LOHN GEKLAERT ${LAUF}`;
    const entscheidung = `Entscheidung ${LAUF}: Stunden werden bezahlt, Nachweis liegt vor (Bloc BE).`;
    return mitFall(page, o, marke, async (neu) => {
      const geklaert = await schrittGeklaert(page, neu.grundText, entscheidung);
      if (!geklaert.ok) {
        return {
          statut: geklaert.statut || (geklaert.knoepfe ? "BLOCKED" : "FAIL"),
          lu: { vorher: neu.karte, nachher: geklaert.karte || null, knoepfe: geklaert.knoepfe || null, toasts: geklaert.toasts || null },
          grund: geklaert.grund,
        };
      }

      // Le fait tient-il apres un rechargement complet ? Une decision est
      // ecrite dans state:lohnklaerung, pas seulement dans l ecran. Mais un
      // rechargement pose sur une ecriture en vol la COUPE : le drapeau passe
      // avant la lecture, sinon le rouge accuse l app d un geste de la sonde.
      const wieder = await neuLadenUndZurueck(page, o, "klaerung");
      const flug = flugHindernis(wieder, "la survie de la decision au rechargement");
      if (flug) return mitLu(flug, { vorDemLaden: geklaert.karte });
      if (!wieder.zurueck.ok) {
        return {
          statut: "BLOCKED",
          lu: { vorDemLaden: geklaert.karte, schreibungen: wieder.schreibungen },
          grund: `apres le rechargement : ${wieder.zurueck.grund}`,
        };
      }
      const r = await bisWahr(() => faelleLesen(page), (l) => !!meineKarte(l, neu.grundText), 30);
      const nachLaden = meineKarte(r.wert, neu.grundText);
      if (!nachLaden) {
        return {
          statut: "FAIL",
          lu: { vorDemLaden: geklaert.karte, liste: (r.wert || {}).karten },
          grund: "la carte du cas ne reparait pas apres le rechargement : la decision n a pas ete ecrite dans state:lohnklaerung",
        };
      }
      if (!(nachLaden.faden || []).some((m) => /fertig/.test(m.klasse) && m.text === entscheidung)) {
        return {
          statut: "FAIL",
          lu: { vorDemLaden: geklaert.karte, nachLaden },
          grund: "la decision ne survit pas au rechargement : le fil du cas ne porte plus le bloc .klr-msg.fertig attendu",
        };
      }

      return {
        statut: "PASS",
        lu: {
          fall: { nummer: (geklaert.karte || {}).nummer, name: (geklaert.karte || {}).name, monat: (geklaert.karte || {}).monat },
          entscheidung_gesetzt: entscheidung,
          fil_nach_dem_geste: (geklaert.karte || {}).faden,
          statusChip: (geklaert.karte || {}).statusChip,
          knopf: geklaert.knopf,
          senden: geklaert.senden,
          schreibungen: wieder.schreibungen,
          nach_dem_neuladen: { faden: nachLaden.faden, statusChip: nachLaden.statusChip },
        },
        grund: "",
      };
    });
  },

  // ------------------------------------------------------------
  //  S69 · Klärung › libérer pour la paie (« für Lohn freigegeben »)
  //
  //  FICHE : bouton « für Lohn freigeben » sur un cas « geklärt » ; la porte
  //  `freigeben(id, akteur)` refuse tout autre statut (« Erst klären, dann
  //  freigeben »). Le cas ne retient plus la cloture du mois.
  //
  //  PREUVE (et ce qu elle evite) : le clic seul n est RIEN — il ouvre la
  //  boite de la maison (frage(), gefahr:true). On lit la boite, on confirme,
  //  puis on prouve le fait par la LISTE : un cas libere sort de la liste libre
  //  (offeneFaelle l exclut) et ne reparait qu avec la case « auch freigegebene
  //  und verworfene zeigen ». CES DEUX FAITS SEULS font la preuve du statut :
  //  ils ne dependent d aucun droit.
  //
  //  ET CE QUE LE « ↩ » NE PROUVE PAS. Le bouton de reprise naissait, dans la
  //  lecture de cette recette, « du seul statut FREI ». C est faux :
  //  KlaerungTab.jsx le rend sous `f.status === FREI && darfZuruecknehmen`, et
  //  `darfZuruecknehmen` est le domaine « abschluss » de la matrice, que la
  //  maison peut retirer au profil `lohn` par `sd.schreibrechte`. Son absence
  //  est donc un DROIT qui manque, pas un statut mal pose : elle rend BLOCKED,
  //  du meme motif que `lohn-klaerung-freigabe-zurueck` — sans quoi deux gestes
  //  du meme lot rendaient deux verdicts opposes sur le meme fait.
  // ------------------------------------------------------------
  "lohn-klaerung-freigeben": async (page, o) => {
    const nav = await zurKlaerung(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu: null, grund: nav.grund };

    const marke = `BE-LOHN FREIGABE ${LAUF}`;
    const entscheidung = `Entscheidung ${LAUF}: geklaert, damit die Freigabe gemessen werden kann (Bloc BE).`;
    return mitFall(page, o, marke, async (neu) => {
      const vor = await schrittGeklaert(page, neu.grundText, entscheidung);
      if (!vor.ok) {
        return {
          statut: vor.statut || (vor.knoepfe ? "BLOCKED" : "FAIL"),
          lu: { karte: vor.karte || neu.karte, knoepfe: vor.knoepfe || null, toasts: vor.toasts || null },
          grund: `precondition « geklärt » non atteinte : ${vor.grund}`,
        };
      }

      const frei = await schrittFreigeben(page, neu.grundText);
      if (!frei.ok) {
        return {
          statut: frei.statut || (frei.knoepfe ? "BLOCKED" : "FAIL"),
          lu: { vorher: vor.karte, box: frei.box || null, karte: frei.karte || null, knoepfe: frei.knoepfe || null, toasts: frei.toasts || null },
          grund: frei.grund,
        };
      }

      // Le cas a quitte la liste libre — c est, mot pour mot, « il ne retient
      // plus la cloture du mois ». On le retrouve maintenant avec la case des
      // cas termines : rien n a ete detruit.
      const an = await erledigteZeigen(page, true);
      if (!an.ok) return { statut: "BLOCKED", lu: { box: frei.box }, grund: an.grund };
      const wieder = await bisWahr(() => faelleLesen(page),
        (l) => l.erledigteSichtbar === true && !!meineKarte(l, neu.grundText), 30);
      const karte = meineKarte(wieder.wert, neu.grundText);
      await erledigteZeigen(page, false);
      if (!karte) {
        return {
          statut: "FAIL",
          lu: { box: frei.box, liste: (wieder.wert || {}).karten },
          grund: "le cas libere ne reparait pas non plus avec la case « auch freigegebene und verworfene zeigen » : il a disparu des deux listes",
        };
      }
      const hatRueckweg = (karte.knoepfe || []).some((b) => b.text.startsWith("↩"));
      if (!hatRueckweg) {
        return {
          statut: "BLOCKED",
          lu: { box: frei.box, karte, aus_der_offenen_liste: true },
          grund: "la liberation est prouvee (le cas a quitte la liste libre et reparait avec les cas termines), mais la carte n offre pas le bouton de reprise « ↩ Entscheidung zurücknehmen » : il n existe que pour un role qui a le domaine « abschluss » (KlaerungTab.jsx, darfZuruecknehmen). Ce n est pas le statut qui manque, c est le droit — ce geste-la ne se joue pas sous ce profil",
        };
      }
      return {
        statut: "PASS",
        lu: {
          fall: { nummer: karte.nummer, name: karte.name, monat: karte.monat },
          boite_de_confirmation: frei.box,
          aus_der_offenen_liste: true,
          statusChip_mit_erledigten: karte.statusChip,
          chips: karte.chips,
          knoepfe: karte.knoepfe,
          fil: karte.faden,
          bleibt: "freigegeben (ne retient plus la cloture du mois)",
        },
        grund: "",
      };
    });
  },

  // ------------------------------------------------------------
  //  S69 · Klärung › reprendre une libération (FREI → « geklärt »)
  //
  //  FICHE : domaine `abschluss` (le droit de qui ferme le mois), motif
  //  obligatoire, refus si le mois est deja clos. La porte NOMME la reprise
  //  (freigabeZurueckVon/Ts/Grund) sans effacer l ancienne liberation, et le
  //  cas retient de nouveau la cloture.
  //
  //  PREUVE : deux faits, aucun mot traduit. (1) un bloc .klr-msg.klr-storno
  //  parait dans le fil avec le motif MOT POUR MOT ; (2) la carte REVIENT dans
  //  la liste libre — et les deux moities de ce second fait (case DECOCHEE et
  //  carte PRESENTE) sont exigees dans la MEME lecture, faute de quoi la carte
  //  simplement restee a l ecran suffisait a rendre vert.
  //  Et parce qu il retient de nouveau le mois, `mitFall` le range ensuite :
  //  le lauf ne laisse pas la cloture de son mois bloquee derriere lui.
  // ------------------------------------------------------------
  "lohn-klaerung-freigabe-zurueck": async (page, o) => {
    const nav = await zurKlaerung(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu: null, grund: nav.grund };

    const marke = `BE-LOHN RUECKNAHME ${LAUF}`;
    const motiv = `Ruecknahme ${LAUF}: neue Information, die Freigabe war verfrueht (Bloc BE).`;
    return mitFall(page, o, marke, async (neu) => {
      const vor = await schrittGeklaert(page, neu.grundText,
        `Entscheidung ${LAUF}: geklaert vor der Freigabe (Bloc BE).`);
      if (!vor.ok) {
        return { statut: vor.statut || (vor.knoepfe ? "BLOCKED" : "FAIL"), lu: { karte: vor.karte || neu.karte, knoepfe: vor.knoepfe || null },
          grund: `precondition « geklärt » non atteinte : ${vor.grund}` };
      }
      const frei = await schrittFreigeben(page, neu.grundText);
      if (!frei.ok) {
        return { statut: frei.statut || (frei.knoepfe ? "BLOCKED" : "FAIL"), lu: { box: frei.box || null, knoepfe: frei.knoepfe || null },
          grund: `precondition « für Lohn freigegeben » non atteinte : ${frei.grund}` };
      }

      // Le chemin du retour ne vit que sur un cas libere, donc dans la liste
      // qui montre les cas termines. On exige les DEUX faits dans la MEME
      // lecture : une carte lue avant que React ait repris la case ne dit pas
      // dans quelle liste elle se trouve.
      const an = await erledigteZeigen(page, true);
      if (!an.ok) return { statut: "BLOCKED", lu: null, grund: an.grund };
      const da = await bisWahr(() => faelleLesen(page),
        (l) => l.erledigteSichtbar === true && !!meineKarte(l, neu.grundText), 30);
      const vorher = meineKarte(da.wert, neu.grundText);
      if (!vorher) {
        await erledigteZeigen(page, false);
        return { statut: "FAIL", lu: { liste: (da.wert || {}).karten }, grund: "le cas libere ne reparait pas avec la case « auch freigegebene und verworfene zeigen »" };
      }

      // La guette des toasts AVANT le clic : `freigabeZuruecknehmen` refuse
      // par un toast « err » de 9 s (verrou du mois compris), et la relecture
      // qui suit peut durer bien plus que cela sous le balayage.
      const rang = await toastWache(page);
      const auf = await karteKlick(page, neu.grundText, "↩");
      if (!auf.ok) {
        await erledigteZeigen(page, false);
        return {
          statut: "BLOCKED",
          lu: { karte: vorher, knoepfe: auf.knoepfe || vorher.knoepfe },
          grund: `reprise impossible : ${auf.grund}. Le bouton « ↩ Entscheidung zurücknehmen » n existe que pour un role qui a le domaine « abschluss » (KlaerungTab.jsx, darfZuruecknehmen)`,
        };
      }
      await warten(400);
      const form = await karteFormularGeduldig(page, neu.grundText, motiv);
      if (!form.ok) { await erledigteZeigen(page, false); return { statut: "BLOCKED", lu: { karte: vorher }, grund: form.grund }; }
      const senden = await karteSendenGeduldig(page, neu.grundText);
      if (!senden.ok) { await erledigteZeigen(page, false); return { statut: "BLOCKED", lu: { karte: vorher }, grund: senden.grund }; }

      // (1) le motif est au fil — attendu par ELEMENT (l effet, le formulaire
      // referme, ou le refus capte par la guette), jamais par une duree seule.
      const mitStorno = await antwortAbwarten(page, neu.grundText, rang, {
        formular: true,
        effekt: (l, k) => !!(k && (k.faden || []).some((m) => /klr-storno/.test(m.klasse) && m.text === motiv)),
      });
      const nachher = mitStorno.karte;
      if (mitStorno.art !== "effekt") {
        const u = antwortUrteil(mitStorno, {
          porte: "KlaerungTab.jsx, bouton d envoi du formulaire de reprise → lohnKlaerungRepository.freigabeZuruecknehmen (klaerung.js : rolleFehler « abschluss », motif clean(grund), monatVerriegelt)",
          fehlt: "le motif de reprise ne parait pas dans le fil du cas (.klr-msg.klr-storno)",
        });
        if (mitStorno.art === "refus") await formularSchliessen(page, neu.grundText);
        await erledigteZeigen(page, false);
        return {
          statut: u.statut,
          lu: { vorher, nachher, antwort: antwortKurz(mitStorno), senden: { label: senden.label, rechteck: senden.rechteck } },
          grund: u.grund,
        };
      }

      // ============================================================
      //  (2) LE CAS RETIENT DE NOUVEAU LE MOIS — ET CE FAIT-LA SE LIT DANS UNE
      //  LECTURE OU LA CASE EST DEJA DECOCHEE.
      //
      //  La preuve se faisait juste apres avoir decoche la case, alors que la
      //  carte etait DEJA affichee : elle aurait ete vraie avant le geste, et
      //  la seule chose que ce geste promet (« le cas retient de nouveau la
      //  cloture du mois », offeneFaelleImMonat) n etait jamais mesuree. Les
      //  deux faits sont maintenant exiges dans la MEME lecture, et l echec de
      //  l instrument (la case reste cochee) se distingue du rouge de l app.
      // ============================================================
      const zurueckInDerListe = await wiederOffenLesen(page, neu.grundText, 30);
      if (zurueckInDerListe.instrument) {
        return { statut: "BLOCKED", lu: { nachher }, grund: `defaut d instrument : ${zurueckInDerListe.grund}` };
      }
      const offen = zurueckInDerListe.karte;
      if (!zurueckInDerListe.ok || !offen) {
        return {
          statut: "FAIL",
          lu: { nachher, liste_ohne_erledigte: (zurueckInDerListe.liste || {}).karten, erledigteSichtbar: (zurueckInDerListe.liste || {}).erledigteSichtbar },
          grund: "la reprise est ecrite au fil, mais le cas ne revient pas dans la liste libre (case des cas termines DECOCHEE) : il ne retient donc plus la cloture du mois, contrairement a ce que la fiche annonce",
        };
      }

      return {
        statut: "PASS",
        lu: {
          fall: { nummer: offen.nummer, name: offen.name, monat: offen.monat },
          motiv_gesetzt: motiv,
          fil_nach_der_ruecknahme: offen.faden,
          statusChip: offen.statusChip,
          alte_freigabe_bleibt_im_dossier: (offen.faden || []).some((m) => /fertig/.test(m.klasse)),
          zurueck_in_der_offenen_liste: "carte retrouvee dans la MEME lecture ou erledigteSichtbar vaut false",
          sperre_zeile: (zurueckInDerListe.liste || {}).sperre,
        },
        grund: "",
      };
    });
  },

  // ------------------------------------------------------------
  //  S70 · Klärung › écarter un cas / le reprendre (corbeille)
  //
  //  FICHE : « Fall verwerfen » pose un DRAPEAU `verworfen`, jamais un
  //  sixieme statut et jamais une destruction ; offeneFaelle l exclut aussitot
  //  des listes d attente. Motif obligatoire, meme droit que la cloture, refus
  //  si le mois est clos. Retour possible : `verwerfenZuruecknehmen` remet le
  //  cas dans la file, sans cloche.
  //
  //  PREUVE : la fiche nomme DEUX gestes, on joue les deux.
  //   (1) ecarter → le cas quitte la liste libre ; avec la case des cas
  //       termines il porte la pastille .wchip.slate (la SEULE teinte que ce
  //       tableau reserve au drapeau) et un .klr-storno avec le motif exact ;
  //       relu sans recharger, PUIS apres schreibungenAbwarten(240) et un
  //       seul rechargement ;
  //   (2) reprendre → « ↩ Fall wieder öffnen » le remet dans la liste LIBRE —
  //       et ce retour se lit dans une lecture ou la case des cas termines est
  //       DEJA decochee, sans quoi la carte simplement restee a l ecran
  //       suffisait a rendre vert.
  //  `mitFall` range ensuite le cas : un cas repris retient de nouveau le mois.
  //
  //  23.09.2026 — LE ROUGE DE 19:03 ETAIT L INSTRUMENT. « le cas ecarte reste
  //  dans la liste libre — aucun toast d erreur visible », formulaire encore
  //  ouvert : `fallVerwerfen` avait REFUSE par `monatVerriegelt` (2026-10 clos
  //  sur le staging), le composant l avait dit par un toast « err » de 9 s, et
  //  la recette ne lisait les toasts qu au bout de 45 s. La guette est armee
  //  avant le clic ; un refus qui nomme la clef de mois rend BLOCKED en citant
  //  la porte, tout autre refus rend FAIL, un silence sans ecriture en vol
  //  rend FAIL « refus muet » en nommant la porte (voir `antwortUrteil`).
  //
  //  ET ON NE FABRIQUE RIEN QU ON NE PUISSE PAS JOUER. Le bouton « ✕ » vient du
  //  domaine « abschluss » : quand les cartes deja a l ecran disent que ce
  //  profil ne l a pas, le cas n est meme pas ouvert — un cas ouvert qu on ne
  //  peut plus refermer retient la cloture de son mois.
  // ------------------------------------------------------------
  "lohn-klaerung-verwerfen": async (page, o) => {
    const nav = await zurKlaerung(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu: null, grund: nav.grund };

    // Sonde AVANT d ecrire : elle ne fait que basculer la case d affichage.
    const recht = await rueckwegSonde(page);
    if (recht.bekannt && !recht.darf) {
      return {
        statut: "BLOCKED",
        lu: { rueckweg: recht },
        grund: `aucune des ${recht.karten} cartes de l ecran n offre « ✕ » ni « ↩ » : ce profil n a pas le domaine « abschluss » (KlaerungTab.jsx, darfZuruecknehmen). Le geste ne s ouvre pas un cas qu il ne pourrait plus refermer`,
      };
    }

    const marke = `BE-LOHN VERWERFEN ${LAUF}`;
    const motiv = `Verwerfen ${LAUF}: Fall auf die falsche Person eroeffnet (Bloc BE).`;
    return mitFall(page, o, marke, async (neu) => {
      // ----------------------------------------------------------
      //  (1) L ECART. `schrittVerwerfen` clique « ✕ Fall verwerfen » (qui
      //  OUVRE le formulaire et n ecrit rien), tape le motif, presse le bouton
      //  d envoi DU FORMULAIRE (label.klr-form + button.btn-mini), puis attend
      //  la reponse de `fallVerwerfen` par ELEMENT, guette des toasts armee
      //  avant le clic : un refus « err » vit 9 s, il n est plus perdu.
      // ----------------------------------------------------------
      const ecart = await schrittVerwerfen(page, neu.grundText, motiv);
      if (!ecart.ok) {
        if (ecart.stufe === "knopf") {
          return {
            statut: "BLOCKED",
            lu: { karte: neu.karte, knoepfe: ecart.knoepfe, rueckweg: recht },
            grund: `${ecart.grund}. Le bouton « ✕ Fall verwerfen » n existe que pour un role qui a le domaine « abschluss » (KlaerungTab.jsx, darfZuruecknehmen)`,
          };
        }
        if (ecart.stufe !== "antwort") return { statut: "BLOCKED", lu: { karte: neu.karte }, grund: ecart.grund };
        return {
          statut: ecart.statut,
          lu: { karte: ecart.karte, antwort: ecart.antwort, senden: ecart.senden },
          grund: ecart.grund,
        };
      }

      // Relu SANS recharger : avec la case des cas termines, la carte porte la
      // pastille .wchip.slate et le motif exact dans son .klr-storno. On attend
      // les TROIS faits ensemble (React Query relit la liste apres la porte),
      // puis on juge la derniere lecture : rien n est ramolli, un manque qui
      // survit a l attente reste un FAIL.
      const verworfenLesen = async () => {
        const an = await erledigteZeigen(page, true);
        if (!an.ok) return { instrument: true, grund: an.grund };
        const da = await bisWahr(() => faelleLesen(page), (l) => {
          const k = meineKarte(l, neu.grundText);
          return l.erledigteSichtbar === true && !!k && k.verworfen
            && (k.faden || []).some((m) => /klr-storno/.test(m.klasse) && m.text === motiv);
        }, 45);
        const karte = meineKarte(da.wert, neu.grundText);
        return {
          karte, liste: da.wert,
          hatSlate: !!(karte && karte.verworfen),
          hatMotiv: !!(karte && (karte.faden || []).some((m) => /klr-storno/.test(m.klasse) && m.text === motiv)),
        };
      };
      const vorLaden = await verworfenLesen();
      if (vorLaden.instrument) return { statut: "BLOCKED", lu: { antwort: ecart.antwort }, grund: vorLaden.grund };
      if (!vorLaden.karte) {
        await erledigteZeigen(page, false);
        return {
          statut: "FAIL",
          lu: { antwort: ecart.antwort, liste: (vorLaden.liste || {}).karten },
          grund: "le cas ecarte ne reparait pas avec la case « auch freigegebene und verworfene zeigen » : la fiche promet que rien n est detruit",
        };
      }
      if (!vorLaden.hatSlate || !vorLaden.hatMotiv) {
        await erledigteZeigen(page, false);
        return {
          statut: "FAIL",
          lu: { antwort: ecart.antwort, karte: vorLaden.karte, pastille_slate: vorLaden.hatSlate, motiv_im_faden: vorLaden.hatMotiv },
          grund: !vorLaden.hatSlate
            ? "le cas est sorti des listes d attente mais sa carte ne porte pas la pastille .wchip.slate du drapeau « verworfen »"
            : "la carte porte le drapeau, mais le motif ecrit ne se relit pas dans son fil (.klr-msg.klr-storno)",
        };
      }
      const verworfen = vorLaden.karte;

      // L ecart tient-il hors de l ecran ? On laisse la page finir d ecrire
      // (schreibungenAbwarten, 240 s), UN rechargement, puis la meme lecture.
      // Un rechargement pose sur une ecriture en vol la couperait : le drapeau
      // passe avant, sinon le rouge accuserait l app d un geste de la sonde.
      const geladen = await neuLadenUndZurueck(page, o, "klaerung");
      const flug = flugHindernis(geladen, "la survie de l ecart au rechargement");
      if (flug) return mitLu(flug, { verworfen, antwort: ecart.antwort });
      if (!geladen.zurueck.ok) {
        return {
          statut: "BLOCKED",
          lu: { verworfen, schreibungen: geladen.schreibungen },
          grund: `apres le rechargement : ${geladen.zurueck.grund}`,
        };
      }
      const nachLaden = await verworfenLesen();
      if (nachLaden.instrument) return { statut: "BLOCKED", lu: { verworfen }, grund: nachLaden.grund };
      if (!nachLaden.karte || !nachLaden.hatSlate || !nachLaden.hatMotiv) {
        await erledigteZeigen(page, false);
        return {
          statut: "FAIL",
          lu: { verworfen, nachLaden: nachLaden.karte, pastille_slate: nachLaden.hatSlate, motiv_im_faden: nachLaden.hatMotiv, schreibungen: geladen.schreibungen },
          grund: !nachLaden.karte
            ? "l ecart ne survit pas au rechargement : la carte du cas ne reparait pas, meme avec la case des cas termines"
            : !nachLaden.hatSlate
              ? "l ecart ne survit pas au rechargement : la carte ne porte plus la pastille .wchip.slate"
              : "l ecart ne survit pas au rechargement : le motif ne se relit plus dans le fil (.klr-msg.klr-storno)",
        };
      }

      // ----------------------------------------------------------
      //  (2) LE RETOUR — « ↩ Fall wieder öffnen ». Ce bouton n agit pas au
      //  clic depuis le 23.09.2026 : rouvrir un cas re-bloque la cloture du
      //  mois, la porte exige un motif et la boite de la maison le demande
      //  (KlaerungTab.jsx, `eingabe.pflicht`). La guette des toasts est
      //  re-armee (le rechargement l a emportee) AVANT le clic.
      // ----------------------------------------------------------
      const rang = await toastWache(page);
      const zurueck = await karteKlick(page, neu.grundText, "↩");
      if (!zurueck.ok) {
        await erledigteZeigen(page, false);
        return {
          statut: "FAIL",
          lu: { verworfen: nachLaden.karte, knoepfe: zurueck.knoepfe || nachLaden.karte.knoepfe },
          grund: `l ecart est prouve (et survit au rechargement), le retour ne l est pas : ${zurueck.grund} (« ↩ Fall wieder öffnen »)`,
        };
      }
      const wiederMotiv = boxNotiz("lohn-klaerung-verwerfen", "Fall wieder oeffnen");
      const wieBox = await bisWahr(() => boxLesen(page), (b) => !!b, 12);
      if (!wieBox.ok) {
        await erledigteZeigen(page, false);
        return {
          statut: "FAIL",
          lu: { verworfen: nachLaden.karte, knopf: zurueck.label },
          grund: "le clic sur « ↩ Fall wieder öffnen » n ouvre aucune boite de confirmation (.modal-bg .modal.frage-box), alors que la porte exige desormais un motif",
        };
      }
      const wieJa = await boxOk(page, wiederMotiv);
      if (!wieJa.ok) {
        await erledigteZeigen(page, false);
        return {
          statut: "FAIL",
          lu: { verworfen: nachLaden.karte, box: wieJa.box || wieBox.wert, gefuellt: wieJa.gefuellt || null },
          grund: `l ecart est prouve, le retour ne l est pas : boite de « ↩ Fall wieder öffnen » — ${wieJa.grund}`,
        };
      }
      const wieZu = await bisWahr(() => boxOffen(page), (x) => x === false, 20);
      // Le retour se lit dans la liste LIBRE : on decoche la case (bascule de
      // vue, aucune ecriture), et la carte doit y REVENIR, drapeau leve, dans
      // une lecture ou la case est deja decochee. Tant que la porte n a pas
      // ecrit, la carte ecartee n est pas dans cette liste : sa presence ne
      // peut venir que du geste.
      const aus = await erledigteZeigen(page, false);
      if (!aus.ok) return { statut: "BLOCKED", lu: { verworfen }, grund: `defaut d instrument : ${aus.grund}` };
      const wieder = await antwortAbwarten(page, neu.grundText, rang, {
        effekt: (l, k) => l.erledigteSichtbar === false && !!k && !k.verworfen,
      });
      if (wieder.art !== "effekt") {
        const u = antwortUrteil(wieder, {
          porte: "boite « ↩ Fall wieder öffnen » → lohnKlaerungRepository.verwerfenZuruecknehmen (klaerung.js : rolleFehler « abschluss », motif clean(grund), monatVerriegelt)",
          fehlt: "l ecart est prouve, le retour ne l est pas : le cas repris ne revient pas dans la liste libre (case des cas termines DECOCHEE), drapeau leve",
        });
        return {
          statut: u.statut,
          lu: { verworfen, wiederOffen: wieder.karte, antwort: antwortKurz(wieder), box: { kopf: (wieJa.box || {}).kopf, geschlossen: wieZu.ok } },
          grund: u.grund,
        };
      }
      const wiederOffen = wieder.karte;

      return {
        statut: "PASS",
        lu: {
          fall: { nummer: verworfen.nummer, name: verworfen.name, monat: verworfen.monat },
          motiv_gesetzt: motiv,
          ecart: {
            knopf: ecart.knopf, senden: ecart.senden, rechteck: ecart.rechteck, antwort: ecart.antwort,
          },
          verworfen: { chips: verworfen.chips, pastille_slate: true, fil: verworfen.faden, dossier_bleibt: !!verworfen.grund },
          aus_der_offenen_liste: true,
          nach_dem_neuladen: { chips: nachLaden.karte.chips, pastille_slate: true, motiv_im_faden: true, schreibungen: geladen.schreibungen },
          wieder_geoeffnet: {
            statusChip: wiederOffen.statusChip, chips: wiederOffen.chips,
            box: { kopf: (wieJa.box || {}).kopf || (wieBox.wert || {}).kopf, okLabel: (wieJa.box || {}).okLabel, geschlossen: wieZu.ok },
            motiv_gesetzt: wiederMotiv,
            antwort: antwortKurz(wieder),
            in_der_offenen_liste: "carte retrouvee dans la MEME lecture ou erledigteSichtbar vaut false, drapeau leve",
          },
        },
        grund: "",
      };
    });
  },

  // ------------------------------------------------------------
  //  S70 · Konditionen › Stundenlöhne — Grundlohn & Funktionszusatz
  //
  //  FICHE : table « STUNDENSÄTZE (BRUTTO €/H) — JE MITARBEITER & FUNKTION » ;
  //  colonne « Std. » = Grundlohn, une colonne par fonction = Festsatz
  //  optionnel. `setLohnSatz` ecrit sd.loehne[id][key] et la part paie part
  //  vers la cle serruree state:lohnsaetze. Trace a la PERTE DE FOCUS.
  //
  //  ============================================================
  //  24.09.2026 (VT2609, BE|lohn|lohn-stundenloehne) — CE QUE L ECRAN DIT
  //  DESORMAIS, ET CE QUE CE GESTE EN FAIT.
  //
  //  Il posait un Festsatz sur une colonne de fonction sans savoir si
  //  l homme l exerce vraiment : `setLohnSatz` y ecrit alors un taux
  //  explicite, et `satzHerkunft` (lib/lohn.js) bascule de « zusammengesetzt »
  //  a « fest » — le Festsatz remplace son Grundlohn (Funktionszusatz compris)
  //  pour CHAQUE Schicht de cette fonction, dans tous les mois ouverts, et de
  //  la vers le Lohn-Monat, le Nachweis, le DATEV et la Statistik. Poser ce
  //  Festsatz a l aveugle restait donc dangereux — mais la table des
  //  Stundensätze rend maintenant, SOUS le nom de chaque homme, les fonctions
  //  que `funktionenVon` (Verwaltung) lui connait (LohnBereich.jsx, div
  //  `.fn-liste`) : ce geste les LIT, choisit un homme du BLOC (m01 d abord,
  //  sinon le premier homme de la table qui en exerce au moins une) et POSE
  //  sur une des SIENNES — jamais une colonne etrangere.
  //
  //  LA COLONNE PRECISE, ET LA PORTE DE RETOUR. Parmi les fonctions de
  //  l homme choisi, on prefere celle dont la case est encore VIDE : le
  //  retrait redevient alors la preuve d une ABSENCE (satzHerkunft retombe
  //  sur « zusammengesetzt »), jamais la restauration approximative d une
  //  vraie valeur de paie. `LohnBereich.jsx#setLohnSatz` pose "" au vidage —
  //  jamais un mot « Standard » — et c est exactement ce que ce geste relit.
  //  S il n existe AUCUN homme qui exerce une fonction dans la table, le
  //  geste rend BLOCKED : il ne devine toujours rien sans preuve a l ecran.
  //  ============================================================
  // ------------------------------------------------------------
  "lohn-stundenloehne": async (page, o) => {
    const nav = await zuKonditionen(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu: null, grund: nav.grund };

    // Le nom REEL d une cellule : son PREMIER noeud texte — jamais le
    // div.fn-liste qui le suit desormais dans la meme <td>, sous peine de
    // comparer « Petra Ohm 100 SI, 325 BÜP » a « Petra Ohm ».
    const tabelle = await page.evaluate(({ nomPrefere }) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const zellenName = (td) => {
        if (!td) return "";
        for (const node of td.childNodes) {
          if (node.nodeType === 3 && n(node.textContent)) return n(node.textContent);
        }
        return n(td.innerText);
      };
      const t = document.querySelector(".kf-lt.stk table.tbl.loehne");
      if (!t) return { ok: false, grund: "la table des Stundensätze (table.tbl.loehne) est absente" };
      const kopf = [...t.querySelectorAll("thead th")].map((th) => n(th.getAttribute("title") || th.innerText));
      // index 0 = « Mitarbeiter », index 1 = « Std. » (le Grundlohn) ; les
      // suivants sont les FONCTIONS, dans l ordre des en-tetes.
      const fnKopf = kopf.slice(2);
      const zeilen = [...t.querySelectorAll("tbody tr")].map((tr) => {
        const nameZelle = tr.querySelector("td.b");
        const fnDiv = nameZelle && nameZelle.querySelector(".fn-liste");
        const fnListe = fnDiv ? n(fnDiv.innerText).split(",").map((x) => x.trim()).filter(Boolean) : [];
        const felder = [...tr.querySelectorAll("input.inp.cell.lohn")];
        const exerces = fnListe
          .map((code) => ({ code, index: fnKopf.indexOf(code) }))
          .filter((x) => x.index >= 0)
          .map((x) => ({ ...x, wert: String((felder[x.index + 1] || {}).value || "") }));
        return { name: zellenName(nameZelle), funktionen: fnListe, exerces };
      });
      if (!zeilen.length) return { ok: false, grund: "aucune ligne dans la table des Stundensätze" };
      const mitFonction = zeilen.filter((z) => z.exerces.length);
      if (!mitFonction.length) {
        return { ok: false,
          grund: `aucun homme de la table (${zeilen.length} lignes) n exerce de fonction — impossible de choisir une colonne sans deviner`,
          zeilen: zeilen.map((z) => ({ name: z.name, funktionen: z.funktionen })) };
      }
      // Le BLOC d abord (m01) ; a defaut, le premier homme qui exerce une
      // fonction. Dans SES fonctions, on prefere celle dont la case est
      // VIDE — voir l en-tete de ce geste pour le pourquoi de la preference.
      const ordre = [...mitFonction].sort((a, b) => (a.name === nomPrefere ? -1 : b.name === nomPrefere ? 1 : 0));
      let choix = null;
      for (const z of ordre) {
        const vide = z.exerces.find((e) => e.wert === "");
        if (vide) { choix = { zeile: z, ...vide }; break; }
      }
      if (!choix) { const z = ordre[0]; choix = { zeile: z, ...z.exerces[0] }; }
      return {
        ok: true,
        zeile: choix.zeile.name,
        du_bloc: choix.zeile.name === nomPrefere,
        fonctions_de_cet_homme: choix.zeile.funktionen,
        fonction_choisie: choix.code,
        colonne: choix.index,
        valeur_avant: choix.wert,
        fnKopf,
        zeilen_im_bild: zeilen.length,
      };
    }, { nomPrefere: MA_NOM });
    if (!tabelle.ok) return { statut: "BLOCKED", lu: tabelle, grund: tabelle.grund };

    const holen = { art: "loehne", zeile: tabelle.zeile, index: tabelle.colonne + 1 };
    const original = String(tabelle.valeur_avant || "");
    const PROBE = String((Number(original) || 0) + 30.5);

    const setzen = await feldSetzen(page, holen, PROBE);
    if (!setzen.ok) return { statut: "BLOCKED", lu: { tabelle, original }, grund: `pose impossible : ${setzen.grund}` };
    await warten(1200);
    const toastsNachSetzen = await toastsLesen(page);

    const wieder = await neuLadenUndZurueck(page, o, "konditionen");
    const flug = flugHindernis(wieder, "la survie du Festsatz au rechargement");
    if (flug) return mitLu(flug, { tabelle, original, gesetzt: PROBE, toasts: toastsNachSetzen });
    if (!wieder.zurueck.ok) return { statut: "BLOCKED", lu: { tabelle, original, setzen, toasts: toastsNachSetzen }, grund: `apres le rechargement : ${wieder.zurueck.grund}` };

    const gelesen = await bisWahr(() => feldLesen(page, holen), (v) => v != null, 20);
    const nachLaden = gelesen.wert;
    if (Number(nachLaden) !== Number(PROBE)) {
      const err = fehlerToast(toastsNachSetzen);
      return {
        statut: "FAIL",
        lu: { tabelle, original, gesetzt: PROBE, nach_dem_neuladen: nachLaden, toasts_nach_dem_setzen: toastsNachSetzen },
        grund: `le Festsatz pose sur « ${tabelle.zeile} » / « ${tabelle.fonction_choisie} » ne survit pas au rechargement : l ecran rend « ${nachLaden} » au lieu de « ${PROBE} »${err ? ` — l ecran avait dit : « ${err.text} »` : " — aucun toast d erreur au moment de la pose"}`,
      };
    }

    // LA PORTE DE RETOUR : le champ retrouve sa valeur d avant — "" dans le
    // cas prefere (une ABSENCE), sinon la vraie valeur qu il portait deja.
    const zurueck = await feldSetzen(page, holen, original);
    await warten(1200);
    const toastsNachZurueck = await toastsLesen(page);
    const wieder2 = await neuLadenUndZurueck(page, o, "konditionen");
    const flug2 = flugHindernis(wieder2, "la relecture du retour");
    if (flug2) return mitLu({ ...flug2, statut: "FAIL" },
      { tabelle, original, gesetzt: PROBE, nach_dem_neuladen: nachLaden, wieder_gesetzt: zurueck.ok ? "appele" : `non repose : ${zurueck.grund}`, toasts_nach_dem_zuruecksetzen: toastsNachZurueck });
    if (!zurueck.ok || !wieder2.zurueck.ok) {
      return {
        statut: "FAIL",
        lu: { tabelle, original, gesetzt: PROBE, nach_dem_neuladen: nachLaden, toasts_nach_dem_zuruecksetzen: toastsNachZurueck },
        grund: `le Festsatz d essai n a pas pu etre retire : ${zurueck.ok ? `l onglet n a pas ete regagne (${wieder2.zurueck.grund})` : zurueck.grund}. Reste dans le monde : « ${PROBE} » a la place de « ${original || "(vide)"} » sur « ${tabelle.zeile} » / « ${tabelle.fonction_choisie} », a remettre a la main`,
      };
    }
    const g2 = await bisWahr(() => feldLesen(page, holen), (v) => v === original, 20);
    if (!g2.ok) {
      return {
        statut: "FAIL",
        lu: { tabelle, original, gesetzt: PROBE, nach_dem_neuladen: nachLaden, wieder_gelesen: g2.wert, toasts_nach_dem_zuruecksetzen: toastsNachZurueck },
        grund: `le Festsatz d essai n est pas retire : l ecran rend « ${g2.wert} » au lieu de « ${original || "(vide, l absence attendue)"} ». Reste dans le monde : « ${g2.wert} » sur « ${tabelle.zeile} » / « ${tabelle.fonction_choisie} », a remettre a la main`,
      };
    }

    return {
      statut: "PASS",
      lu: {
        mitarbeiter: tabelle.zeile,
        mitarbeiter_du_bloc: tabelle.du_bloc,
        fonctions_de_cet_homme: tabelle.fonctions_de_cet_homme,
        fonction_choisie: tabelle.fonction_choisie,
        valeur_avant: original,
        gesetzt: PROBE,
        nach_dem_neuladen: nachLaden,
        wieder_gelesen_apres_retrait: g2.wert,
        colonnes_de_la_table: tabelle.fnKopf,
        lignes_dans_la_table: tabelle.zeilen_im_bild,
        toasts_apres_pose: toastsNachSetzen,
        toasts_apres_retrait: toastsNachZurueck,
      },
      grund: "",
    };
  },

  // ------------------------------------------------------------
  //  S70 · Konditionen › Zuschlag-Sätze (règles + Lohnart DATEV)
  //
  //  FICHE : table « ZUSCHLAG-SÄTZE » — Aktiv, Bezeichnung, Prozent, Typ,
  //  von/bis, gültig ab, Lohnart DATEV. `setRegel` GELE d abord les numeros de
  //  Lohnart (mitFestenLohnarten) : desactiver, supprimer ou reordonner ne
  //  deplace plus personne. Chaque champ trace a la perte de focus.
  //
  //  CE QU ON POSE. Le pourcentage d une regle ACTIVE gouverne a la fois la
  //  paie et le taux imprime sur le Nachweis : on n y touche pas. On change le
  //  NUMERO DE LOHNART d une regle INACTIVE (le Samstagszuschlag du monde) :
  //  une regle inactive ne verse rien, et un numero DATEV n entre dans aucun
  //  calcul. On prouve apres rechargement, puis on repose le numero d origine —
  //  et on RELIT ce retour.
  //
  //  ET S IL N Y A AUCUNE REGLE INACTIVE ? On rend BLOCKED. Le repli « alors la
  //  derniere regle de la table » touchait le numero de Lohnart d une regle EN
  //  VIGUEUR : c est la colonne sur laquelle le Steuerberater construit son
  //  fichier, et le monde du semis ne fait pas foi — il suffit de reactiver
  //  `z-sa` pour que ce repli morde.
  //
  //  CE QUE LA PREMIERE ECRITURE GRAVE, ET QU ON NE PEUT PAS DEFAIRE. `setRegel`
  //  passe par `mitFestenLohnarten(regeln)` AVANT d ecrire : toute regle qui ne
  //  portait pas de numero se voit graver celui que l ecran affichait deja
  //  (`lohnartFuerRegel` : le sien, ou 8100 + son rang). Aucun numero VISIBLE ne
  //  change, mais la gravure, elle, reste — reposer un seul champ ne la defait
  //  pas. Les numeros des regles sont donc nommes AVANT et APRES, pour que le
  //  rapport la montre au lieu de la taire.
  // ------------------------------------------------------------
  "lohn-zuschlag-saetze": async (page, o) => {
    const nav = await zuKonditionen(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu: null, grund: nav.grund };

    const tabelle = await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sek = [...document.querySelectorAll(".kf-lt.stk section.sec")]
        .find((s) => s.querySelector("input.inp.cell.w-kurz"));
      if (!sek) return { ok: false, grund: "la table « ZUSCHLAG-SÄTZE » est absente (aucune section ne porte input.w-kurz)" };
      const zeilen = [...sek.querySelectorAll("tbody tr")].map((tr, i) => {
        const menge = [...tr.querySelectorAll("input.w-menge")];
        return {
          i,
          aktiv: !!(tr.querySelector("input[type=\"checkbox\"]") || {}).checked,
          name: String((tr.querySelector("input.w-kurz") || {}).value || ""),
          prozent: String((menge[0] || {}).value || ""),
          lohnart: String((menge[menge.length - 1] || {}).value || ""),
          typ: n((tr.querySelectorAll("td")[3] || {}).innerText),
          kollision: !!tr.querySelector(".wchip.amber"),
        };
      });
      return { ok: true, zeilen, titel: n((sek.querySelector(".sec-t") || {}).innerText) };
    });
    if (!tabelle.ok) return { statut: "BLOCKED", lu: tabelle, grund: tabelle.grund };
    if (!tabelle.zeilen.length) return { statut: "BLOCKED", lu: tabelle, grund: "la table « ZUSCHLAG-SÄTZE » ne porte aucune regle" };

    // AUCUN REPLI SUR UNE REGLE EN VIGUEUR.
    const ziel = tabelle.zeilen.find((z) => !z.aktiv);
    if (!ziel) {
      return {
        statut: "BLOCKED",
        lu: { titel: tabelle.titel, regeln: tabelle.zeilen, lohnarten: tabelle.zeilen.map((z) => ({ name: z.name, lohnart: z.lohnart })) },
        grund: `les ${tabelle.zeilen.length} regles de « ZUSCHLAG-SÄTZE » sont ACTIVES : ce geste ne touche pas le numero de Lohnart d une regle en vigueur — c est la colonne du fichier du Steuerberater. Il faut une regle desactivee a l ecran pour le jouer`,
      };
    }
    const holen = { art: "zuschlag", i: ziel.i };
    const lohnartenVorher = tabelle.zeilen.map((z) => ({ name: z.name, aktiv: z.aktiv, lohnart: z.lohnart }));

    const original = String(ziel.lohnart || "");
    const PROBE = String((Number(original) || 8100) + 100);
    const setzen = await feldSetzen(page, holen, PROBE);
    if (!setzen.ok) return { statut: "BLOCKED", lu: { tabelle, ziel }, grund: `pose impossible : ${setzen.grund}` };
    // Les toasts se lisent MAINTENANT : apres un rechargement il n y en a plus.
    await warten(1200);
    const toastsNachSetzen = await toastsLesen(page);

    const wieder = await neuLadenUndZurueck(page, o, "konditionen");
    const flug = flugHindernis(wieder, "la survie du numero de Lohnart au rechargement");
    if (flug) return mitLu(flug, { regel: ziel, gesetzt: PROBE, toasts: toastsNachSetzen });
    if (!wieder.zurueck.ok) return { statut: "BLOCKED", lu: { tabelle, ziel, setzen, toasts: toastsNachSetzen }, grund: `apres le rechargement : ${wieder.zurueck.grund}` };
    const gelesen = await bisWahr(() => feldLesen(page, holen), (v) => v != null, 20);
    const nachLaden = gelesen.wert;

    if (Number(nachLaden) !== Number(PROBE)) {
      const err = fehlerToast(toastsNachSetzen);
      return {
        statut: "FAIL",
        lu: { regel: ziel, gesetzt: PROBE, nach_dem_neuladen: nachLaden, toasts_nach_dem_setzen: toastsNachSetzen, lohnarten_vorher: lohnartenVorher },
        grund: `le numero de Lohnart pose sur « ${ziel.name || "regle sans nom"} » ne survit pas au rechargement : l ecran rend « ${nachLaden} » au lieu de « ${PROBE} »${err ? ` — l ecran avait dit : « ${err.text} »` : " — aucun toast d erreur au moment de la pose"}`,
      };
    }

    // ON REPOSE LE NUMERO D ORIGINE — ET ON LE RELIT. Un retour appele n est
    // pas un retour prouve : refuse, perdu ou coupe par le rechargement, il
    // laissait un numero DATEV etranger sur une regle de la maison, et le
    // rapport disait « repose ».
    const zurueck = await feldSetzen(page, holen, original);
    await warten(1200);
    const toastsNachZurueck = await toastsLesen(page);
    const wieder2 = await neuLadenUndZurueck(page, o, "konditionen");
    const alleLesen = () => page.evaluate(() => {
      const sek = [...document.querySelectorAll(".kf-lt.stk section.sec")]
        .find((s) => s.querySelector("input.inp.cell.w-kurz"));
      if (!sek) return null;
      return [...sek.querySelectorAll("tbody tr")].map((tr) => {
        const menge = [...tr.querySelectorAll("input.w-menge")];
        return {
          aktiv: !!(tr.querySelector("input[type=\"checkbox\"]") || {}).checked,
          name: String((tr.querySelector("input.w-kurz") || {}).value || ""),
          prozent: String((menge[0] || {}).value || ""),
          lohnart: String((menge[menge.length - 1] || {}).value || ""),
        };
      });
    });
    const bleibt = `« ${PROBE} » a la place de « ${original || "(vide)"} » comme numero de Lohnart DATEV de la regle « ${ziel.name || "sans nom"} » (rang ${ziel.i + 1} de la table « ZUSCHLAG-SÄTZE »), a remettre a la main`;
    const flug2 = flugHindernis(wieder2, "la relecture du retour");
    if (flug2) {
      return mitLu({ ...flug2, statut: "FAIL" },
        { regel: ziel, gesetzt: PROBE, nach_dem_neuladen: nachLaden, wieder_gesetzt: zurueck.ok ? "appele" : `non repose : ${zurueck.grund}`, toasts_nach_dem_zuruecksetzen: toastsNachZurueck });
    }
    if (!zurueck.ok || !wieder2.zurueck.ok) {
      return {
        statut: "FAIL",
        lu: { regel: ziel, gesetzt: PROBE, nach_dem_neuladen: nachLaden, lohnarten_vorher: lohnartenVorher, toasts_nach_dem_zuruecksetzen: toastsNachZurueck },
        grund: `la valeur d essai n a pas pu etre reprise : ${zurueck.ok ? `l onglet n a pas ete regagne (${wieder2.zurueck.grund})` : zurueck.grund}. Reste dans le monde : ${bleibt}`,
      };
    }
    const g2 = await bisWahr(() => feldLesen(page, holen), (v) => v != null, 20);
    const nachher = await alleLesen();
    if (String(g2.wert) !== original && Number(g2.wert) !== Number(original)) {
      return {
        statut: "FAIL",
        lu: { regel: ziel, gesetzt: PROBE, nach_dem_neuladen: nachLaden, wieder_gelesen: g2.wert, lohnarten_vorher: lohnartenVorher, regeln_nachher: nachher, toasts_nach_dem_zuruecksetzen: toastsNachZurueck },
        grund: `valeur d essai non reprise : l ecran rend « ${g2.wert} » au lieu de « ${original || "(vide)"} ». Reste dans le monde : ${bleibt}`,
      };
    }

    return {
      statut: "PASS",
      lu: {
        titel: tabelle.titel,
        regeln_vorher: tabelle.zeilen,
        regel_gewaehlt: { name: ziel.name, aktiv: ziel.aktiv, lohnart: original },
        gewaehlt_weil: "regle inactive : elle ne verse rien, et un numero DATEV n entre dans aucun calcul",
        gesetzt: PROBE,
        nach_dem_neuladen: nachLaden,
        wieder_gelesen: g2.wert,
        lohnarten_vorher: lohnartenVorher,
        lohnarten_nachher: (nachher || []).map((z) => ({ name: z.name, aktiv: z.aktiv, lohnart: z.lohnart })),
        gravur_mitFestenLohnarten: "la premiere ecriture GELE le numero de chaque regle (celui que l ecran affichait deja) : comparer les deux listes ci-dessus dit ce qu elle a grave, et cela ne se defait pas en reposant un champ",
        regeln_nachher: nachher,
        toasts_nach_dem_setzen: toastsNachSetzen,
      },
      grund: "",
    };
  },

  // ------------------------------------------------------------
  //  S71 · Konditionen › Pausenregeln
  //
  //  FICHE : table « PAUSENREGELN », trois paliers par defaut (5h30 / 9h45 /
  //  10h60). `setPause` / `addPause` / `delPause` ecrivent sd.pausenregel ET
  //  appellent setPausenregel(arr) — la globale qui alimente netMinutes()
  //  partout, sans attendre un rechargement. Aucun verrou de mois clos ici.
  //
  //  CE QU ON POSE. Toucher un palier existant changerait les Netto-Stunden,
  //  donc les euros, de toutes les Schichten du mois ouvert. On AJOUTE donc un
  //  palier a 23 h, qu aucune Schicht ne peut atteindre (une journee est bornee
  //  a 24 h, et netMinutes rend zero sur une saisie impossible) : il s ecrit,
  //  se relit, et ne peut deduire aucune minute a personne.
  //
  //  ON RECONNAIT SA LIGNE PAR SON RANG, JAMAIS PAR SA VALEUR. Le palier ajoute
  //  prend le DERNIER rang de la table (addPause pousse en fin de liste) : c est
  //  par ce rang-la qu il se relit et qu il se retire. Le retrait par un `find`
  //  sur « 23 » tombait sur le palier de la MAISON si elle en portait un a 23 h,
  //  et `delPause` le supprimait — or `pauseSchreiben` appelle `setPausenregel`,
  //  la globale qui alimente `netMinutes()` partout : les Netto-Stunden de
  //  toutes les Schichten de tous les mois ouverts auraient bouge, sans retour.
  //  Pour la meme raison, un palier a 23 h DEJA present a l ecran rend BLOCKED :
  //  on ne joue pas ce geste au-dessus d un reglage de la maison.
  //
  //  ET LA PREUVE DE PERSISTANCE PORTE SUR LA LIGNE FABRIQUEE : la table doit
  //  compter un palier de plus ET porter « 23 » a CE rang-la. Chercher « un
  //  palier a 23 h » quelque part rendait vrai un fait qui l etait deja avant le
  //  geste. A la fin, les paliers relus sont compares UN A UN a ceux d avant :
  //  toute divergence est un FAIL, jamais un PASS.
  //
  //  UNE RESERVE, ECRITE PARCE QU ELLE EST VRAIE. Quand `sd.pausenregel`
  //  n existe pas, l ecran affiche trois paliers codes en dur (LohnBereich.jsx)
  //  et le premier `addPause()` les MATERIALISE dans les Stammdaten. Retirer le
  //  palier d essai ne defait pas cette materialisation. Elle n ecarte aucune
  //  minute — les valeurs materialisees sont celles qui s appliquaient deja —
  //  mais elle reste, et le rapport la nomme au lieu de la taire.
  // ------------------------------------------------------------
  "lohn-pausenregeln": async (page, o) => {
    const nav = await zuKonditionen(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu: null, grund: nav.grund };

    const lesen = () => page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sek = [...document.querySelectorAll(".kf-lt.stk section.sec")]
        .find((s) => s.querySelector("table.tbl.schmal"));
      if (!sek) return null;
      const t = sek.querySelector("table.tbl.schmal");
      return {
        titel: n((sek.querySelector(".sec-t") || {}).innerText),
        hinweis: n((sek.querySelector(".hint") || {}).innerText),
        stufen: [...t.querySelectorAll("tbody tr")].map((tr) => {
          const f = [...tr.querySelectorAll("input.w-menge")];
          return { h: String((f[0] || {}).value || ""), min: String((f[1] || {}).value || ""), hatLoeschen: !!tr.querySelector("td.r button.btn.ghost.sm") };
        }),
        // Le bouton « + Stufe hinzufügen » est le seul bouton de la section
        // hors des lignes de la table.
        hatHinzufuegen: !!sek.querySelector(".sec-b > button.btn"),
      };
    });

    const vorher = await lesen();
    if (!vorher) return { statut: "BLOCKED", lu: null, grund: "la section « PAUSENREGELN » est absente de l onglet Konditionen (aucune table.tbl.schmal)" };
    if (!vorher.hatHinzufuegen) {
      return { statut: "BLOCKED", lu: { vorher }, grund: "la section « PAUSENREGELN » n offre pas le bouton « + Stufe hinzufügen » (.sec-b > button.btn)" };
    }
    // LA MAISON PORTE-T-ELLE DEJA UN PALIER A 23 H ? Alors on ne joue pas : sa
    // presence rendrait la preuve de persistance vraie d avance, et le retrait
    // pourrait tomber sur SA ligne.
    const schonDa = vorher.stufen
      .map((s, i) => ({ rang: i + 1, ...s }))
      .filter((s) => Number(s.h) === 23);
    if (schonDa.length) {
      return {
        statut: "BLOCKED",
        lu: { vorher, schon_da: schonDa },
        grund: `la table « PAUSENREGELN » porte deja un palier a 23 h (rang ${schonDa.map((s) => `${s.rang} : ${s.h} h → ${s.min} min`).join(", rang ")}) : ce geste ajoute un palier a 23 h et le retire ensuite, il ne se joue pas au-dessus d un reglage de la maison`,
      };
    }

    const anzahl = vorher.stufen.length;
    const klick = await page.evaluate(() => {
      const sek = [...document.querySelectorAll(".kf-lt.stk section.sec")]
        .find((s) => s.querySelector("table.tbl.schmal"));
      const b = sek && sek.querySelector(".sec-b > button.btn");
      if (!b) return { ok: false };
      b.scrollIntoView({ block: "center", behavior: "instant" });
      const r = b.getBoundingClientRect();
      if (!(r.width > 0 && r.height > 0)) return { ok: false, grund: "le bouton n a aucune surface a l ecran" };
      b.click();
      return { ok: true, label: String(b.innerText || "").replace(/\s+/g, " ").trim() };
    });
    if (!klick.ok) return { statut: "BLOCKED", lu: { vorher }, grund: klick.grund || "le bouton « + Stufe hinzufügen » n est pas cliquable" };

    const neu = await bisWahr(lesen, (x) => x && x.stufen.length === anzahl + 1, 20);
    if (!neu.ok) {
      return { statut: "FAIL", lu: { vorher, nachher: neu.wert }, grund: `« + Stufe hinzufügen » n ajoute pas de ligne : la table porte toujours ${((neu.wert || {}).stufen || []).length} paliers` };
    }

    // On donne au palier neuf une hauteur qu aucune Schicht n atteint : il
    // devient une vraie ligne (normPausen ecarte un palier a 0 h), sans
    // pouvoir deduire une minute a qui que ce soit.
    const holen = (k) => ({ art: "pause", zeile: anzahl, k });
    const setH = await feldSetzen(page, holen(0), "23");
    const setMin = await feldSetzen(page, holen(1), "0");
    if (!setH.ok || !setMin.ok) {
      return { statut: "BLOCKED", lu: { vorher, nachher: neu.wert }, grund: `le palier neuf ne se remplit pas : ${(setH.grund || setMin.grund)}` };
    }

    // Les toasts se lisent MAINTENANT : apres un rechargement il n y en a plus.
    await warten(1200);
    const toastsNachSetzen = await toastsLesen(page);

    const wieder = await neuLadenUndZurueck(page, o, "konditionen");
    const flug = flugHindernis(wieder, "la survie du palier au rechargement");
    if (flug) return mitLu(flug, { vorher, gesetzt: "23 h / 0 min", toasts_nach_dem_setzen: toastsNachSetzen });
    if (!wieder.zurueck.ok) return { statut: "BLOCKED", lu: { vorher, gesetzt: "23 h / 0 min", toasts_nach_dem_setzen: toastsNachSetzen }, grund: `apres le rechargement : ${wieder.zurueck.grund}` };

    // LA PREUVE PORTE SUR LA LIGNE FABRIQUEE : un palier de plus, et « 23 » au
    // rang ou addPause l a pousse.
    const nachLaden = await bisWahr(lesen,
      (x) => x && x.stufen.length === anzahl + 1 && Number((x.stufen[anzahl] || {}).h) === 23, 20);
    if (!nachLaden.ok) {
      const err = fehlerToast(toastsNachSetzen);
      const gelesen = (nachLaden.wert || {}).stufen || [];
      return {
        statut: "FAIL",
        lu: { vorher, nach_dem_neuladen: gelesen, erwartet: { rang: anzahl + 1, h: "23" }, toasts_nach_dem_setzen: toastsNachSetzen },
        grund: `le palier pose a 23 h au rang ${anzahl + 1} ne survit pas au rechargement : la table porte ${gelesen.length} paliers et son rang ${anzahl + 1} vaut « ${((gelesen[anzahl] || {}).h) ?? "(absent)"} »${err ? ` — l ecran avait dit : « ${err.text} »` : " — aucun toast d erreur au moment de la pose"}`,
      };
    }

    // ON RETIRE LE PALIER D ESSAI PAR SON RANG — jamais par sa valeur — et on
    // verifie que c est bien LUI avant de cliquer.
    const weg = await page.evaluate((rang) => {
      const sek = [...document.querySelectorAll(".kf-lt.stk section.sec")]
        .find((s) => s.querySelector("table.tbl.schmal"));
      if (!sek) return { ok: false, grund: "section absente" };
      const zeilen = [...sek.querySelectorAll("table.tbl.schmal tbody tr")];
      const tr = zeilen[rang];
      if (!tr) return { ok: false, grund: `la table ne porte plus de ligne au rang ${rang + 1} (${zeilen.length} lignes)` };
      const h = String(((tr.querySelectorAll("input.w-menge")[0]) || {}).value || "");
      if (Number(h) !== 23) return { ok: false, grund: `la ligne du rang ${rang + 1} ne porte pas le palier d essai mais « ${h} » h : on ne retire rien` };
      const b = tr.querySelector("td.r button.btn.ghost.sm");
      if (!b) return { ok: false, grund: "la ligne n offre pas son bouton de retrait" };
      b.scrollIntoView({ block: "center", behavior: "instant" });
      const r = b.getBoundingClientRect();
      if (!(r.width > 0 && r.height > 0)) return { ok: false, grund: "le bouton de retrait n a aucune surface a l ecran" };
      b.click();
      return { ok: true, rang: rang + 1, h };
    }, anzahl);

    // LA MAISON DOIT RETROUVER SES PALIERS, UN A UN. Un simple « plus de 23 h »
    // ne dirait pas si une autre ligne a bouge entre-temps.
    const gleich = (a, b) => a.length === b.length
      && a.every((s, i) => String(s.h) === String(b[i].h) && String(s.min) === String(b[i].min));
    const zurueck = weg.ok
      ? await bisWahr(lesen, (x) => x && gleich(x.stufen, vorher.stufen), 20)
      : { ok: false, wert: nachLaden.wert };
    if (!zurueck.ok) {
      const jetzt = (zurueck.wert || {}).stufen || [];
      return {
        statut: "FAIL",
        lu: { stufen_vorher: vorher.stufen, stufen_jetzt: jetzt, retrait: weg },
        grund: `le palier d essai n a pas ete repris proprement : la table porte ${jetzt.map((s) => `${s.h}h→${s.min}min`).join(", ") || "(rien)"} au lieu de ${vorher.stufen.map((s) => `${s.h}h→${s.min}min`).join(", ")}${weg.ok ? "" : ` — ${weg.grund}`}. Reste dans le monde : les paliers de pause ci-dessus, qui alimentent netMinutes() pour toutes les Schichten de tous les mois ouverts, a remettre a la main`,
      };
    }

    return {
      statut: "PASS",
      lu: {
        titel: vorher.titel,
        hinweis: vorher.hinweis,
        stufen_vorher: vorher.stufen,
        hinzugefuegt: klick.label,
        stufen_nach_dem_hinzufuegen: (neu.wert || {}).stufen,
        gesetzt: { rang: anzahl + 1, h: "23", min: "0" },
        gewaehlt_weil: "aucune Schicht n atteint 23 h brutes : le palier s ecrit et se relit sans deduire une minute a personne",
        nach_dem_neuladen: (nachLaden.wert || {}).stufen,
        entfernt: weg,
        stufen_nachher: (zurueck.wert || {}).stufen,
        identisch_zu_vorher: true,
        vorbehalt: "si la maison n avait aucun `sd.pausenregel` propre, le premier « + Stufe hinzufügen » a materialise les trois paliers que l ecran affichait deja ; les valeurs sont les memes, mais la materialisation, elle, ne se defait pas par ce geste",
        toasts_nach_dem_setzen: toastsNachSetzen,
      },
      grund: "",
    };
  },

  // ------------------------------------------------------------
  //  S71 · Konditionen › Absenzen × Lohn (payé/non payé par Vertragsart)
  //
  //  FICHE : grille « ABSENZEN & LOHN — WANN WIRD BEZAHLT? (JE VERTRAGSART) »,
  //  une ligne par Vertragsart, une colonne par categorie payable. Une case
  //  cochee = paye ; `setAbsenzRegel` ecrit sd.absenzRegeln, et un jeton ambre
  //  « abweichend » parait des que la ligne s ecarte du standard. Le bouton
  //  « Standard » efface la ligne entiere et rend la regle de la maison.
  //
  //  CE QU ON POSE. La ligne « Werkstudent 80 h » : aucune des quinze fiches
  //  du monde ne porte cette Vertragsart, donc aucune case de cette ligne ne
  //  peut changer un euro. On bascule sa case, on prouve le jeton ambre et la
  //  persistance, puis on appuie sur « Standard » — ce qui joue la seconde
  //  moitie de la fiche et remet la ligne exactement comme elle etait.
  // ------------------------------------------------------------
  "lohn-absenzen-lohn": async (page, o) => {
    const nav = await zuKonditionen(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu: null, grund: nav.grund };

    const lesen = () => page.evaluate((label) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const t = document.querySelector(".kf-lt.stk table.absenz-tbl");
      if (!t) return null;
      const spalten = [...t.querySelectorAll("thead th")].map((th) => n(th.getAttribute("title") || th.innerText));
      const zeilen = [...t.querySelectorAll("tbody tr")].map((tr) => ({
        art: n((tr.querySelector("td.b") || {}).innerText).replace(/\s*abweichend\s*$/i, "").trim(),
        roh: n((tr.querySelector("td.b") || {}).innerText),
        abweichend: !!tr.querySelector("td.b .wchip.amber"),
        kaesten: [...tr.querySelectorAll("input[type=\"checkbox\"]")].map((c) => ({ an: !!c.checked, titel: n(c.getAttribute("title")) })),
        hatStandard: !!tr.querySelector("td.no-print button.linkbtn"),
      }));
      return { spalten, zeilen, ziel: zeilen.find((z) => z.roh.startsWith(label)) || null };
    }, VERTRAG_PROBE);

    const vorher = await lesen();
    if (!vorher) return { statut: "BLOCKED", lu: null, grund: "la grille « ABSENZEN & LOHN » est absente de l onglet Konditionen (aucune table.absenz-tbl)" };
    if (!vorher.ziel) {
      return { statut: "BLOCKED", lu: { zeilen: vorher.zeilen.map((z) => z.art) }, grund: `la ligne « ${VERTRAG_PROBE} » est absente de la grille : aucune Vertragsart inutilisee par le monde n y est offerte` };
    }
    if (vorher.ziel.abweichend) {
      return { statut: "BLOCKED", lu: { ziel: vorher.ziel }, grund: `la ligne « ${VERTRAG_PROBE} » porte deja le jeton « abweichend » : un geste sur cette ligne effacerait un reglage de la maison, ce que cette recette ne fait pas` };
    }
    // Colonne 1 = « Krank » (ZEIT_KATEGORIEN filtrees sur bezahlt : up, krank,
    // urlaub, feiertag, buero). C est la case que la fiche nomme en exemple.
    const SPALTE = Math.min(1, Math.max(0, vorher.ziel.kaesten.length - 1));
    const urWert = vorher.ziel.kaesten[SPALTE] ? vorher.ziel.kaesten[SPALTE].an : null;
    if (urWert == null) return { statut: "BLOCKED", lu: { ziel: vorher.ziel }, grund: "la ligne ne porte aucune case a cocher" };

    const holen = { art: "absenz", label: VERTRAG_PROBE, spalte: SPALTE };

    const setzen = await feldSetzen(page, holen, !urWert);
    if (!setzen.ok) return { statut: "BLOCKED", lu: { ziel: vorher.ziel }, grund: `la case ne se bascule pas : ${setzen.grund}` };
    // Les toasts se lisent MAINTENANT : apres un rechargement il n y en a plus.
    await warten(1200);
    const toastsNachSetzen = await toastsLesen(page);

    const mitChip = await bisWahr(lesen, (x) => x && x.ziel && x.ziel.abweichend, 20);
    if (!mitChip.ok) {
      return {
        statut: "FAIL",
        lu: { vorher: vorher.ziel, nachher: (mitChip.wert || {}).ziel, toasts_nach_dem_setzen: toastsNachSetzen },
        grund: `la case a ete basculee mais la ligne « ${VERTRAG_PROBE} » ne porte pas le jeton ambre « abweichend » que la fiche annonce (.wchip.amber)`,
      };
    }

    const wieder = await neuLadenUndZurueck(page, o, "konditionen");
    const flug = flugHindernis(wieder, "la survie de la case au rechargement");
    if (flug) return mitLu(flug, { ziel: (mitChip.wert || {}).ziel, toasts_nach_dem_setzen: toastsNachSetzen });
    if (!wieder.zurueck.ok) return { statut: "BLOCKED", lu: { ziel: (mitChip.wert || {}).ziel, toasts_nach_dem_setzen: toastsNachSetzen }, grund: `apres le rechargement : ${wieder.zurueck.grund}` };
    const nachLaden = await bisWahr(lesen, (x) => !!(x && x.ziel), 20);
    const zielNach = (nachLaden.wert || {}).ziel;
    if (!zielNach || zielNach.kaesten[SPALTE].an === urWert) {
      const err = fehlerToast(toastsNachSetzen);
      return {
        statut: "FAIL",
        lu: { vorher: vorher.ziel, nach_dem_neuladen: zielNach, toasts_nach_dem_setzen: toastsNachSetzen },
        grund: `la case basculee ne survit pas au rechargement${err ? ` — l ecran avait dit : « ${err.text} »` : " — aucun toast d erreur au moment de la pose"}`,
      };
    }

    // « Standard » : la seconde moitie de la fiche, et le retour a l etat
    // d origine dans le meme geste.
    const standard = await page.evaluate((label) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const t = document.querySelector(".kf-lt.stk table.absenz-tbl");
      if (!t) return { ok: false, grund: "grille absente" };
      const tr = [...t.querySelectorAll("tbody tr")].find((x) => n((x.querySelector("td.b") || {}).innerText).startsWith(label));
      if (!tr) return { ok: false, grund: "ligne absente" };
      const b = tr.querySelector("td.no-print button.linkbtn");
      if (!b) return { ok: false, grund: "le bouton « Standard » n est pas offert sur cette ligne" };
      b.scrollIntoView({ block: "center", behavior: "instant" });
      b.click();
      return { ok: true, label: n(b.innerText) };
    }, VERTRAG_PROBE);

    // LE RETOUR EST LA MOITIE DU VERDICT. Sans le bouton « Standard », ou s il
    // ne rend pas la ligne a la regle de la maison, la case basculee RESTE dans
    // `sd.absenzRegeln` : le geste rendait PASS en la laissant, et nommait
    // « non joue » au milieu de son rapport vert.
    const bleibt = `la case « ${(vorher.ziel.kaesten[SPALTE] || {}).titel || `colonne ${SPALTE + 1}`} » de la ligne « ${VERTRAG_PROBE} » reste « ${urWert ? "unbezahlt" : "bezahlt"} » au lieu de « ${urWert ? "bezahlt" : "unbezahlt"} », avec le jeton « abweichend » sur la ligne, a remettre a la main par le bouton « Standard »`;
    if (!standard.ok) {
      return {
        statut: "FAIL",
        lu: { vorher: vorher.ziel, nach_dem_neuladen: zielNach, toasts_nach_dem_setzen: toastsNachSetzen },
        grund: `la seconde moitie de la fiche ne se joue pas : ${standard.grund}. Reste dans le monde : ${bleibt}`,
      };
    }
    const zurueck = await bisWahr(lesen,
      (x) => x && x.ziel && !x.ziel.abweichend && x.ziel.kaesten[SPALTE].an === urWert, 20);
    if (!zurueck.ok) {
      return {
        statut: "FAIL",
        lu: { vorher: vorher.ziel, nach_standard: (zurueck.wert || {}).ziel, standard_knopf: standard.label },
        grund: `« Standard » ne rend pas la ligne a la regle de la maison : le jeton « abweichend » ou la case restent comme avant le clic. Reste dans le monde : ${bleibt}`,
      };
    }

    return {
      statut: "PASS",
      lu: {
        spalten: vorher.spalten,
        vertragsart: VERTRAG_PROBE,
        gewaehlt_weil: "ligne sans jeton « abweichend » avant le geste, et rendue au standard par son propre bouton a la fin : aucun reglage de la maison n est efface",
        spalte: (vorher.ziel.kaesten[SPALTE] || {}).titel,
        vorher: urWert ? "bezahlt" : "unbezahlt",
        gesetzt: urWert ? "unbezahlt" : "bezahlt",
        jeton_abweichend: true,
        nach_dem_neuladen: zielNach,
        standard_knopf: standard.label,
        nach_standard: (zurueck.wert || {}).ziel,
        toasts_nach_dem_setzen: toastsNachSetzen,
      },
      grund: "",
    };
  },

  // ------------------------------------------------------------
  //  S71 · Konditionen › Automatischer Lohn — réglages (v2)
  //
  //  FICHE : section « AUTOMATISCHER LOHN — REGELN » — cases
  //  ausfallBezahltZuschlaege et nurBestaetigt, champ rundung, zielStundenWoche.
  //  `setKonfig(patch)` passe par la porte `lohnRepository.konfigSetzen` qui
  //  ECRIT D ABORD et ne temoigne qu ensuite ; si l ecriture echoue, l ecran
  //  dit « Konditionen nicht gespeichert — die Regel bleibt, wie sie war ».
  //
  //  CE QU ON POSE, ET CE QU ON REFUSE DE POSER. Les deux cases et l arrondi
  //  changent le BRUT de tous les hommes du mois ouvert (la fiche le dit :
  //  « des dizaines d euros par Schicht ») : ils sont LUS et nommes, jamais
  //  bascules. Le geste passe par « Ziel-Wochenstunden », un repere
  //  d affichage, qui traverse la MEME porte : la fonction est donc exercee.
  // ------------------------------------------------------------
  "lohn-konfig-auto": async (page, o) => {
    const nav = await zuKonditionen(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu: null, grund: nav.grund };

    const lesen = () => page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sek = [...document.querySelectorAll(".kf-lt.stk section.sec")]
        .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "⚙");
      if (!sek) return null;
      const zahl = sek.querySelector("input[type=\"number\"]");
      return {
        titel: n((sek.querySelector(".sec-t") || {}).innerText),
        kaesten: [...sek.querySelectorAll("label.chk")].map((l) => ({
          an: !!(l.querySelector("input[type=\"checkbox\"]") || {}).checked,
          text: n(l.innerText),
        })),
        // Audit lot 1 : la Rundung peut etre une JosanWahl ; son libelle se
        // lit alors sur le bouton, et la liste reste inconnue (null).
        rundung: sek.querySelector("select.inp") ? String(sek.querySelector("select.inp").value || "")
          : n((sek.querySelector(".jw-knopf .jw-wert") || {}).innerText),
        rundungOptionen: sek.querySelector("select.inp") ? [...sek.querySelector("select.inp").options].map((x) => x.value) : null,
        zielStundenWoche: zahl ? String(zahl.value) : null,
        hinweis: n((sek.querySelector(".hint") || {}).innerText),
      };
    });

    const vorher = await lesen();
    if (!vorher) return { statut: "BLOCKED", lu: null, grund: "la section « AUTOMATISCHER LOHN — REGELN » est absente de l onglet Konditionen (aucune section dont le .sec-n porte « ⚙ »)" };
    if (vorher.zielStundenWoche == null) {
      return { statut: "BLOCKED", lu: { vorher }, grund: "la section « AUTOMATISCHER LOHN » n offre pas le champ « Ziel-Wochenstunden » (input[type=number])" };
    }

    const holen = { art: "konfig" };

    const original = String(vorher.zielStundenWoche || "40");
    const PROBE = String((Number(original) || 40) + 1);
    const setzen = await feldSetzen(page, holen, PROBE);
    if (!setzen.ok) return { statut: "BLOCKED", lu: { vorher }, grund: `le champ « Ziel-Wochenstunden » ne se pose pas : ${setzen.grund}` };

    await warten(1200);
    const toastsNachSetzen = await toastsLesen(page);
    const fehler = fehlerToast(toastsNachSetzen)
      || (toastsNachSetzen || []).find((t) => /nicht gespeichert/i.test(t.text));

    const wieder = await neuLadenUndZurueck(page, o, "konditionen");
    const flug = flugHindernis(wieder, "la survie de « Ziel-Wochenstunden » au rechargement");
    if (flug) return mitLu(flug, { vorher, gesetzt: PROBE, toasts: toastsNachSetzen });
    if (!wieder.zurueck.ok) return { statut: "BLOCKED", lu: { vorher, setzen, toasts: toastsNachSetzen }, grund: `apres le rechargement : ${wieder.zurueck.grund}` };
    const nachLaden = await bisWahr(lesen, (x) => !!x, 20);
    const gelesen = (nachLaden.wert || {}).zielStundenWoche;

    if (Number(gelesen) !== Number(PROBE)) {
      return {
        statut: "FAIL",
        lu: { vorher, gesetzt: PROBE, nach_dem_neuladen: nachLaden.wert, toasts: toastsNachSetzen },
        grund: `« Ziel-Wochenstunden » ne survit pas au rechargement : l ecran rend « ${gelesen} » au lieu de « ${PROBE} »${fehler ? ` — l ecran a dit : « ${fehler.text} »` : " — aucun toast d erreur visible"}`,
      };
    }

    // ON REPOSE — ET ON RELIT. Le rapport disait « repose » parce qu il avait
    // appele la fonction, pas parce que l ecran l avait redit.
    const zurueck = await feldSetzen(page, holen, original);
    await warten(1200);
    const toastsNachZurueck = await toastsLesen(page);
    const wieder2 = await neuLadenUndZurueck(page, o, "konditionen");
    const bleibt = `« Ziel-Wochenstunden » a ${PROBE} au lieu de ${original} dans les regles du Lohn automatique, a remettre a la main`;
    const flug2 = flugHindernis(wieder2, "la relecture du retour");
    if (flug2) {
      return mitLu({ ...flug2, statut: "FAIL" },
        { vorher, gesetzt: PROBE, nach_dem_neuladen: gelesen, toasts_nach_dem_zuruecksetzen: toastsNachZurueck });
    }
    if (!zurueck.ok || !wieder2.zurueck.ok) {
      return {
        statut: "FAIL",
        lu: { vorher, gesetzt: PROBE, nach_dem_neuladen: gelesen, toasts_nach_dem_zuruecksetzen: toastsNachZurueck },
        grund: `la valeur d essai n a pas pu etre reprise : ${zurueck.ok ? `l onglet n a pas ete regagne (${wieder2.zurueck.grund})` : zurueck.grund}. Reste dans le monde : ${bleibt}`,
      };
    }
    const n2 = await bisWahr(lesen, (x) => !!x, 20);
    const nachher = n2.wert;
    if (Number((nachher || {}).zielStundenWoche) !== Number(original)) {
      return {
        statut: "FAIL",
        lu: { vorher, gesetzt: PROBE, nach_dem_neuladen: gelesen, wieder_gelesen: (nachher || {}).zielStundenWoche, toasts_nach_dem_zuruecksetzen: toastsNachZurueck },
        grund: `valeur d essai non reprise : l ecran rend « ${(nachher || {}).zielStundenWoche} » au lieu de « ${original} ». Reste dans le monde : ${bleibt}`,
      };
    }

    return {
      statut: "PASS",
      lu: {
        titel: vorher.titel,
        gelesen_ohne_zu_beruehren: {
          kaesten: vorher.kaesten,
          rundung: vorher.rundung,
          rundungOptionen: vorher.rundungOptionen,
          warum: "les deux cases et l arrondi changent le brut de tous les hommes du mois ouvert : ils sont lus, jamais bascules",
        },
        zielStundenWoche_vorher: original,
        gesetzt: PROBE,
        nach_dem_neuladen: gelesen,
        wieder_gelesen: (nachher || {}).zielStundenWoche,
        toasts: toastsNachSetzen,
      },
      grund: "",
    };
  },

  // ------------------------------------------------------------
  //  S71 · Konditionen › Nachweis-Sätze (ÜZ/NZ/SZ/FZ imprimés)
  //
  //  FICHE : section « ZUSCHLÄGE ÜZ · NZ · SZ · FZ (% DES GRUNDLOHNS) ».
  //  NZ, SZ et FZ ecrivent DIRECTEMENT la regle de Zuschlag correspondante
  //  (une seule source, decision le propriétaire du 07.08) ; ÜZ vit a part, dans
  //  sd.nachweisSaetze.uez. Champ vide = standard de la maison.
  //
  //  LA LECTURE EST LE VERDICT, et elle porte sa preuve : les trois taux
  //  NZ/SZ/FZ sont confrontes aux POURCENTAGES lus dans la table des regles de
  //  Zuschlag du meme ecran. On joue en plus l aller retour d ecriture sur ÜZ,
  //  le seul des quatre qui ne gouverne pas la paie.
  //
  //  ============================================================
  //  COMMENT ON APPARIE — ET POURQUOI PAS PAR LE NOM.
  //
  //  L ecran ne choisit pas la regle par son nom : `satzWert(k)` passe par
  //  `regelFuer(k)` (LohnBereich.jsx), qui prend la PREMIERE regle dont le
  //  `typ` correspond (nacht / tag+dimanche / feiertag) ET qui est ACTIVE. La
  //  sonde appariait, elle, « Nachtzuschlag », « Sonntagszuschlag »,
  //  « Feiertagszuschlag » par leur Bezeichnung. Deux ruines :
  //   · une regle DESACTIVEE laisse le champ vide pendant que sa ligne montre
  //     encore son pourcentage — la sonde criait « une seule source ne tient
  //     pas », sur un comportement que la fiche documente comme VOULU (G10,
  //     tranche le 08.08) ;
  //   · une regle renommee a l ecran (le champ Bezeichnung est libre) rendait
  //     l appariement `null`, la comparaison sautait en silence, et le geste
  //     rendait PASS sur la seule chose qu il pretend mesurer.
  //
  //  CE QUE LA TABLE REND, ET CE QU ELLE NE REND PAS. Ses colonnes sont Aktiv,
  //  Bezeichnung, Prozent, Typ, von, bis, gültig ab, Lohnart. Le `typ` n y
  //  parait que TRADUIT (tt()), et les `tage` n y paraissent pas du tout : le
  //  dimanche d une regle « tag » ne se lit nulle part. Un seul type se
  //  reconnait sans un mot : « nacht », la seule ligne qui rende des champs
  //  d heure `input.w-zeit` en « von » et « bis ».
  //
  //  DONC, TROIS REGLES DE JUGEMENT, et aucune supposition :
  //   · NZ est confronte a la PREMIERE regle ACTIVE a fenetre horaire — c est
  //     exactement ce que `regelFuer("nz")` choisit ;
  //   · SZ et FZ, qu on ne sait pas distinguer structurellement, sont juges
  //     par l invariant que `satzWert` garantit quand meme : un champ NON VIDE
  //     porte forcement le pourcentage d une regle ACTIVE de la table. S il ne
  //     correspond a aucune, l ecran se contredit : FAIL ;
  //   · un champ VIDE n est jamais un FAIL — c est « aucune regle active de ce
  //     type », que la fiche annonce. Il est nomme dans `lu`, pas puni.
  //  ============================================================
  // ------------------------------------------------------------
  "lohn-nachweis-saetze": async (page, o) => {
    const nav = await zuKonditionen(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu: null, grund: nav.grund };

    const lesen = () => page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sekt = [...document.querySelectorAll(".kf-lt.stk section.sec")];
      // La section des quatre taux : elle porte « % » au numero et n a PAS de
      // table (la table « ZUSCHLAG-SÄTZE » porte le meme numero).
      const sek = sekt.find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "%" && !s.querySelector("table"));
      if (!sek) return null;
      const felder = [...sek.querySelectorAll("label")].map((l) => {
        const i = l.querySelector("input");
        return { etikett: n(l.innerText), wert: i ? String(i.value) : null, platzhalter: i ? String(i.placeholder || "") : null };
      });
      // La table des regles, pour la confrontation. `nachtFenster` est le SEUL
      // marqueur de type que la table rende sans un mot traduit : les champs
      // d heure « von »/« bis » n existent que sur une regle de type « nacht »
      // (LohnBereich.jsx : r.typ === "nacht" ? <input .w-zeit …/> : "—").
      const tab = sekt.find((s) => s.querySelector("input.inp.cell.w-kurz"));
      const regeln = tab ? [...tab.querySelectorAll("tbody tr")].map((tr, i) => {
        const menge = [...tr.querySelectorAll("input.w-menge")];
        return {
          i,
          aktiv: !!(tr.querySelector("input[type=\"checkbox\"]") || {}).checked,
          name: String((tr.querySelector("input.w-kurz") || {}).value || ""),
          prozent: String((menge[0] || {}).value || ""),
          nachtFenster: !!tr.querySelector("input.w-zeit"),
          typLabelUebersetzt: n((tr.querySelectorAll("td")[3] || {}).innerText),
        };
      }) : null;
      return { titel: n((sek.querySelector(".sec-t") || {}).innerText), hinweis: n((sek.querySelector(".hint") || {}).innerText), felder, regeln };
    });

    const gelesen = await lesen();
    if (!gelesen) return { statut: "BLOCKED", lu: null, grund: "la section « ZUSCHLÄGE ÜZ · NZ · SZ · FZ » est absente de l onglet Konditionen (aucune section « % » sans table)" };
    if ((gelesen.felder || []).length < 4) {
      return { statut: "BLOCKED", lu: gelesen, grund: `la section ne porte que ${(gelesen.felder || []).length} champ(s) : les quatre taux ÜZ, NZ, SZ et FZ sont attendus` };
    }

    // Les quatre champs sont, dans l ordre du composant, ÜZ, NZ, SZ, FZ.
    const [fUez, fNz, fSz, fFz] = gelesen.felder;
    const aktive = (gelesen.regeln || []).filter((r) => r.aktiv);
    const leer = (v) => v == null || String(v).trim() === "";

    // NZ : la selection de l ecran se reproduit ici — la PREMIERE regle ACTIVE
    // a fenetre horaire, c est-a-dire de type « nacht » (regelFuer("nz")).
    const nachtRegel = aktive.find((r) => r.nachtFenster) || null;
    // SZ et FZ : le type ne se lit pas sans traduction, mais l invariant tient
    // quand meme — un champ non vide porte le pourcentage d une regle ACTIVE.
    const passtZuAktiver = (wert) => aktive.find((r) => String(r.prozent) === String(wert)) || null;

    const paare = [
      {
        satz: "NZ", feldWert: (fNz || {}).wert,
        wie: "regle ACTIVE a fenetre horaire (typ « nacht »), la premiere de la table — la selection meme de regelFuer(\"nz\")",
        regel: nachtRegel,
        stimmt: leer((fNz || {}).wert)
          ? null
          : !!(nachtRegel && String(nachtRegel.prozent) === String((fNz || {}).wert)),
      },
      ...[["SZ", fSz], ["FZ", fFz]].map(([satz, feld]) => {
        const treffer = leer((feld || {}).wert) ? null : passtZuAktiver((feld || {}).wert);
        return {
          satz, feldWert: (feld || {}).wert,
          wie: "aucune colonne de la table ne rend le typ ni les tage sans traduction : le champ non vide doit porter le pourcentage d une regle ACTIVE, ce que satzWert garantit",
          regel: treffer,
          stimmt: leer((feld || {}).wert) ? null : !!treffer,
        };
      }),
    ];

    const bruch = paare.find((p) => p.stimmt === false);
    if (bruch) {
      return {
        statut: "FAIL",
        lu: { section: gelesen, aktive_regeln: aktive, paare },
        grund: bruch.satz === "NZ" && nachtRegel
          ? `« une seule source » ne tient pas a l ecran : le taux NZ imprime sur le Nachweis vaut « ${bruch.feldWert} » alors que la regle de nuit active « ${nachtRegel.name || "sans nom"} » de la table des Zuschlag-Sätze porte « ${nachtRegel.prozent} »`
          : `« une seule source » ne tient pas a l ecran : le taux ${bruch.satz} imprime sur le Nachweis vaut « ${bruch.feldWert} », un pourcentage qu aucune regle ACTIVE de la table des Zuschlag-Sätze ne porte (actives : ${aktive.map((r) => `${r.name || "sans nom"} ${r.prozent} %`).join(", ") || "aucune"})`,
      };
    }

    // L aller retour sur ÜZ — le seul des quatre qui ne gouverne pas la paie.
    const holen = { art: "uez" };
    const original = String((fUez || {}).wert || "");
    const PROBE = String((Number(original) || 25) + 5);
    const setzen = await feldSetzen(page, holen, PROBE);
    if (!setzen.ok) {
      return {
        statut: "BLOCKED",
        lu: { section: gelesen, aktive_regeln: aktive, paare },
        grund: `les quatre taux sont lus et concordent, mais le champ ÜZ ne se pose pas : ${setzen.grund}`,
      };
    }
    await warten(1200);
    const toastsNachSetzen = await toastsLesen(page);

    const wieder = await neuLadenUndZurueck(page, o, "konditionen");
    const flug = flugHindernis(wieder, "la survie du taux ÜZ au rechargement");
    if (flug) return mitLu(flug, { section: gelesen, paare, gesetzt: PROBE, toasts_nach_dem_setzen: toastsNachSetzen });
    if (!wieder.zurueck.ok) {
      return {
        statut: "BLOCKED",
        lu: { section: gelesen, paare, gesetzt: PROBE, toasts_nach_dem_setzen: toastsNachSetzen },
        grund: `apres le rechargement : ${wieder.zurueck.grund}`,
      };
    }
    const g = await bisWahr(() => feldLesen(page, holen), (v) => v != null, 20);
    if (Number(g.wert) !== Number(PROBE)) {
      const err = fehlerToast(toastsNachSetzen);
      return {
        statut: "FAIL",
        lu: { section: gelesen, paare, gesetzt: PROBE, nach_dem_neuladen: g.wert, toasts_nach_dem_setzen: toastsNachSetzen },
        grund: `le taux ÜZ pose ne survit pas au rechargement : l ecran rend « ${g.wert} » au lieu de « ${PROBE} »${err ? ` — l ecran avait dit : « ${err.text} »` : " — aucun toast d erreur au moment de la pose"}`,
      };
    }

    // ON REPOSE — ET ON RELIT. Le taux ÜZ s imprime sur le Stundenzettel remis
    // au salarie : le laisser a 30 % en rendant PASS est exactement ce que
    // cette recette ne doit plus faire.
    const zurueck = await feldSetzen(page, holen, original);
    await warten(1200);
    const toastsNachZurueck = await toastsLesen(page);
    const wieder2 = await neuLadenUndZurueck(page, o, "konditionen");
    const bleibt = `le taux ÜZ a ${PROBE} % au lieu de « ${original || "(vide — standard de la maison)"} » sur le Stundenzettel remis au salarie, a remettre a la main`;
    const flug2 = flugHindernis(wieder2, "la relecture du retour");
    if (flug2) {
      return mitLu({ ...flug2, statut: "FAIL" },
        { section: gelesen, paare, gesetzt: PROBE, nach_dem_neuladen: g.wert, toasts_nach_dem_zuruecksetzen: toastsNachZurueck });
    }
    if (!zurueck.ok || !wieder2.zurueck.ok) {
      return {
        statut: "FAIL",
        lu: { section: gelesen, paare, gesetzt: PROBE, nach_dem_neuladen: g.wert, toasts_nach_dem_zuruecksetzen: toastsNachZurueck },
        grund: `la valeur d essai n a pas pu etre reprise : ${zurueck.ok ? `l onglet n a pas ete regagne (${wieder2.zurueck.grund})` : zurueck.grund}. Reste dans le monde : ${bleibt}`,
      };
    }
    const g2 = await bisWahr(() => feldLesen(page, holen), (v) => v != null, 20);
    const wieRueck = String(g2.wert == null ? "" : g2.wert);
    if (wieRueck !== original && !(leer(wieRueck) && leer(original)) && Number(wieRueck) !== Number(original)) {
      return {
        statut: "FAIL",
        lu: { section: gelesen, paare, gesetzt: PROBE, nach_dem_neuladen: g.wert, wieder_gelesen: g2.wert, toasts_nach_dem_zuruecksetzen: toastsNachZurueck },
        grund: `valeur d essai non reprise : l ecran rend « ${g2.wert} » au lieu de « ${original || "(vide)"} ». Reste dans le monde : ${bleibt}`,
      };
    }

    return {
      statut: "PASS",
      lu: {
        titel: gelesen.titel,
        hinweis: gelesen.hinweis,
        saetze: gelesen.felder.map((f) => ({ etikett: f.etikett, wert: f.wert, platzhalter: f.platzhalter })),
        aktive_regeln: aktive.map((r) => ({ name: r.name, prozent: r.prozent, nachtFenster: r.nachtFenster, typ_uebersetzt: r.typLabelUebersetzt })),
        eine_quelle: paare.map((p) => ({
          satz: p.satz,
          feld: p.feldWert,
          gepruefte_regel: p.regel ? { name: p.regel.name, prozent: p.regel.prozent } : null,
          wie_gewaehlt: p.wie,
          urteil: p.stimmt === null
            ? "champ vide : aucune regle active de ce type — comportement documente (Bords de la fiche), pas un ecart"
            : "le champ porte le pourcentage de la regle active",
        })),
        uez_schreibprobe: { vorher: original, gesetzt: PROBE, nach_dem_neuladen: g.wert, wieder_gelesen: g2.wert, toasts_nach_dem_setzen: toastsNachSetzen },
      },
      grund: "",
    };
  },
};
