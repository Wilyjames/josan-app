// ============================================================
//  BLOC BE · gf · lot 4 — 3 fonction(s) du document.
//
//  Chaque cle de GESTE est une ANCRE du document d Abbildung. La fonction
//  joue cette fonction-la a l ecran, RELIT ce qu elle vient de poser, et
//  rend { statut, lu, grund } : PASS seulement quand l ecran redit le fait,
//  FAIL quand il le contredit, BLOCKED quand l ecran n offre pas le geste.
//
//   S50  chefin-ma-ansicht  Mitarbeiter-Ansicht › regarder par les yeux d'un salarié
//   S50  chefin-kosten-zuordnung  Kosten-Zuordnung / Kostenmodell — lire et corriger la répartition
//   S51  chefin-rentab-defizit  Rentabilität je Baustelle / Defizit-Analyse — lecture
// ============================================================
//
//  LA REGLE QUI COMMANDE TOUT CE FICHIER (ordre de le propriétaire du 13.09 : « ne pas
//  effacer les donnees de test »). Le staging porte la campagne VT2609 jouee
//  sur quatorze jours. Une recette a le droit de defaire CE QU ELLE A FABRIQUE
//  ELLE-MEME. Elle n a PAS le droit de decider, defaire, ecraser ni rouvrir un
//  objet TROUVE dans le monde — ni pour jouer la fonction, ni pour se fabriquer
//  une precondition. Quand la precondition ne peut pas naitre sans toucher au
//  monde, ce lot rend BLOCKED en nommant ce qui manque. Un BLOCKED honnete vaut
//  mieux qu un vert paye par une donnee detruite.
//
//  CE QUE CE LOT MESURE, ET POURQUOI DE CETTE FACON.
//
//  1) « chefin-ma-ansicht » ne se prouve pas par un clic sur un nom. La fiche
//     nomme quatre faits : le groupe « Mitarbeiter-Ansicht » existe pour la GF
//     (`.side-grp.mvs-grp`), la vue montee porte le mot de la maison
//     (`.ma-nurlesen`, MA_ANSICHT_SPERRWORT), les commandes d ecriture sont
//     INERTES, et la sortie REND LA MAIN a la Disposition au lieu de
//     deconnecter (n°297). L inertie est relue sur DEUX temoins : le selecteur
//     de langue de l en-tete (`select.ma-lang[disabled]` ; grep « ma-lang » dans src/legacy/App.jsx) et
//     le bouton de depot d un Antrag libre
//     (`[data-testid=antrag-sonstige][disabled]` ; grep « antrag-sonstige » dans src/legacy/App.jsx) — la fiche
//     nomme les Anträge parmi les ~60 commandes desarmees.
//
//     LE N°302 SE MESURE SANS RIEN ECRIRE. Le fait est « ouvrir la vue n ecrit
//     AUCUN accuse de lecture ». Le drapeau qui le porte est UNIQUE :
//     `quittiert = maAnsichtLesequittung(viewAs).quittiert` (grep « maAnsichtLesequittung » dans src/legacy/App.jsx).
//     Ce meme drapeau commande deux choses — l effet qui marque les messages
//     « lus » au passage sur le segment « dispo » (meme grep) ET la
//     presence des boutons de signature du Schwarzes Brett
//     (grep « ma-an-f » dans src/modules/anschlaege/components/MaAnschlaege.jsx). Le premier chemin ECRIT, et il ecrit sur un
//     homme de la campagne, sans retour possible : ce lot n y touche jamais.
//     Le second ne fait que RENDRE : ouvrir l onglet Chat sans TOUCHER au
//     segment n appelle aucune ecriture. Le fait exact, verifie au fichier et
//     non recite de memoire (lecon « un verdict ne parle pas au nom de l app ») :
//     MaChat ouvre sur `const[seg,setSeg]=useState("team")` (grep
//     « const[seg,setSeg]=useState » dans src/legacy/App.jsx) — c est la VALEUR
//     « team » qui est l etat de depart ; le bouton qui porte alors la classe
//     `on` est celui dont le libelle traduit est « 👥 Schichten », d ou la
//     confusion. L effet qui marque les messages « lus » est garde par
//     `if(seg!=="dispo"||!me||!quittiert)return` (meme grep) : sur « team » il
//     ne part pas. Et `chatRepository.alsGelesen` de MaChatSchichten est garde
//     par `nurLesen` et par l ouverture d une conversation. Le Schwarzes Brett,
//     lui, est monte hors du segment (`<MaAnschlaege … quittiert={quittiert}/>`
//     est rendu apres le `.seg2`, sans condition de segment) : il se lit donc
//     sans rien changer. On lit le drapeau la ou il se voit sans cout : sous
//     `quittiert === false`, AUCUN `.ma-an-f .linkbtn` n existe dans les
//     annonces. Sans annonce affichee, le fait n est pas mesurable sur cet
//     homme : le lot rend BLOCKED au lieu de rendre un vert.
//
//  2) « chefin-kosten-zuordnung » porte DEUX gestes dans la fiche : le reglage
//     du Kostenmodell (les deux boites « Kostenmodell ändern? » et « Auf
//     Standard zurücksetzen? ») et la decision sur un Vorschlag.
//
//     A. LE KOSTENMODELL est joue, parce qu il se joue sans detruire : le
//        reglage d une categorie s ecrit dans `einstellungen.kostenmodell` et
//        le retour au standard EFFACE la clef (grep « delete modell[kategorie] »
//        dans src/modules/statistik/repository.js), donc la categorie retrouve
//        exactement l etat d avant. Mais le montant affiche par `.ki-betrag`
//        ne vaut QUE pour la periode affichee (grep « export function
//        kostenInventar » dans src/modules/statistik/logic.js : la liste est
//        filtree par `inPeriode` avant tout comptage) alors que le reglage
//        porte sur TOUS LES TEMPS : un « 0,00 € » lu sur « Tag » ou « Woche »
//        ne protege rien. La periode est donc posee explicitement sur « Jahr »
//        AVANT de lire l inventaire, et la ligne n est retenue que si elle ne
//        porte AUCUNE position sur cette annee (sous-ligne `.ki-kat-sub` sans
//        le moindre chiffre — grep « ki-kat-sub » dans KostenInventar.jsx).
//        Sans une telle ligne, BLOCKED. Le retour au standard est tente SUR
//        TOUS LES CHEMINS DE SORTIE, y compris les FAIL.
//        CE QUE CET ARGUMENT NE COUVRE PAS, ET IL FAUT LE DIRE. « Jahr » est la
//        fenetre la plus large que l ecran sache montrer : les quatre periodes
//        sont [tag, woche, monat, jahr], il n y a pas de « tout le temps ».
//        « Vide » se prouve donc pour l ANNEE AFFICHEE seulement, alors que le
//        reglage, lui, porte sur toutes les dates. Une categorie sans position
//        en 2026 mais porteuse de positions anterieures serait rebasculee le
//        temps de la mesure. Trois choses bornent le risque, et aucune ne
//        l annule : la campagne VT2609 vit entierement en 2026 (quatorze jours
//        du 24.09 au 07.10, horloge de test au 07.10.2026), l annee lue est
//        RAPPORTEE dans `lu.kostenmodell.leer_geprueft_fuer`, et la VALEUR
//        revient integralement puisque le retour efface la clef. Ce qui est
//        expose est une fenetre de quelques minutes, pas un etat durable.
//        17.09 · LE SEUL ROUGE DE CE LOT VENAIT DE CETTE PERIODE, ET IL ETAIT
//        FAUX. La periode etait declaree posee ou non d apres la clef
//        `sessionStorage["statistik:periode"]`. Or cette clef n existe QUE si
//        quelqu un a change de periode dans l onglet : `setPeriode` seul ecrit
//        (StatistikBereich.jsx l.1822), l ouverture, elle, passe par
//        `gemerktePeriode`, qui rend « jahr » pour une clef ABSENTE
//        (logic.js l.70-72, l.1821). Sur un onglet neuf, l ecran ouvre donc
//        sur « Jahr » et la clef reste vide : le quatrieme bouton portait deja
//        « on », la recette ne cliquait rien — et rendait pourtant BLOCKED en
//        disant « le quatrieme bouton a ete clique et l onglet porte toujours
//        rien ». Deux mensonges dans une phrase. La periode se lit desormais
//        LA OU ELLE SE VOIT : le bouton `on` de `.st-period` par sa PLACE la
//        ou la barre existe, et sur `statzuord`, qui n en a pas, la pastille
//        que KostenInventar ecrit lui-meme (grep « periodenTitel » dans
//        KostenInventar.jsx) a partir du `periode` dont il se sert pour
//        filtrer. 23.09 : la memoire de l onglet n est meme plus un dernier
//        recours — elle est RAPPORTEE, jamais opposee a l ecran ; sinon
//        l etape qui pose la periode rendait vert sans rien poser.
//        CE QUI NE REVIENT PAS EN ARRIERE, ET QU IL FAUT SAVOIR : les deux
//        ecritures laissent chacune leur ligne au Verlauf, et
//        `herkunftFelder(akteur)` repose sur `einstellungen` le nom de la sonde
//        et l heure du jour (grep « herkunftFelder » dans repository.js). Le
//        REGLAGE ressort identique ; le tampon « qui a touche ces reglages en
//        dernier », non. Ce fichier ne promet donc pas une maison intacte : il
//        promet un reglage rendu, et il nomme ce qui reste.
//        23.09 · ET C EST ASSUME, PARCE QUE LA PORTE REPARE FAIT TOURNER CETTE
//        PARTIE A POUR LA PREMIERE FOIS. Jusqu ici le geste s arretait toujours
//        a la porte de periode : rien n etait jamais ecrit. Il ecrira. Les deux
//        traces ont ete pesees une par une :
//         · LES DEUX LIGNES DE VERLAUF ne sont pas un degat, c est le Verlauf
//           qui fait son travail. Il est une CHRONIQUE D ACTIVITE, pas un etat :
//           il ne fait que croitre, chaque geste joue de la campagne y laisse la
//           sienne, et les retirer demanderait d effacer des lignes trouvees
//           dans le monde — precisement ce que la regle du 13.09 interdit. Une
//           ligne qui dit « la sonde a regle puis deregle cette categorie » est
//           vraie : c est exactement ce qui s est passe.
//         · LE TAMPON D ORIGINE sur `einstellungen` est, lui, un ECRASEMENT :
//           il remplace « qui a touche ces reglages en dernier » et l ancienne
//           valeur n est pas recuperable. Il n est pas evitable : `setzen`
//           comme `zuruecksetzen` etalent `...herkunftFelder(akteur)` sans
//           condition, et aucune porte de la maison ne permet de reposer un
//           tampon choisi. Le choix est donc binaire : ou la fonction n est
//           JAMAIS jouee (un BLOCKED eternel sur une fonction que la fiche
//           demande de jouer), ou le tampon bouge. Il bouge — parce qu il ne
//           porte aucun fait metier (ni paie, ni Rentabilität, ni dossier d un
//           homme), parce qu il sera de toute facon repose par le prochain
//           reglage legitime, et parce qu il est ANNONCE : le geste le declare
//           dans `lu.kostenmodell.weltspur`, avec la ligne de Verlauf, pour que
//           le pupitre le lise sans relire le code.
//        23.09 · LE MOTIF DEVENU OBLIGATOIRE N EST PAS UN OBSTACLE, C EST LA
//        TRACE QUI MANQUAIT. La boite « Auf Standard zurücksetzen? » exige
//        desormais un Grund, et ce texte voyage jusqu a la porte
//        (`zuruecksetzen({ …, grund })`). La recette y ecrit sa marque —
//        « BE2609 · <ancre> · <geste> · Tag 07.10.2026 » — de sorte que la
//        ligne de Verlauf laissee par la sonde se distingue a l oeil d un
//        retour pose par un humain, et qu un tour suivant retrouve SON propre
//        geste au lieu d en poser un second. Le champ n est jamais contourne :
//        s il reste vide, le bouton reste ferme, et ce lot le DIT.
//        CE QUI RESTERAIT UN DEFAUT, LUI : une categorie laissee hors standard.
//        Ce cas-la n est pas annonce, il est JUGE — le retour est retente sur
//        tous les chemins de sortie, et s il echoue le geste est FAIL, avec la
//        categorie nommee (voir `standardWiederherstellen`).
//     B. LA FILE DES VORSCHLAEGE N EST PAS JOUEE, ET C EST LA REPARATION.
//        « Vorschlag annehmen » sur une carte trouvee colle definitivement le
//        montant sur la Baustelle du Vorschlag (repository.js l.243-248, puis
//        la RPC `kosten_zuordnung_bestaetigen`) : la Rentabilität, la
//        Defizit-Analyse et le Gewinn de ce chantier changent pour de bon — les
//        trois ecrans que « chefin-rentab-defizit » relit dans le meme lot. Et
//        « Zurücksetzen » n est pas un retour : il fait `delete
//        zuordnungen[kostenId]` (l.240-241), donc il DETRUIT le `ts` et les
//        `herkunftFelder` que le Wortlaut 24.07 impose, et un second clic les
//        recree au nom de la sonde. Aucun de ces deux chemins n appartient a
//        un instrument. La file est donc LUE (comptes, pastilles par leur
//        classe, boutons armes), et le geste rend BLOCKED : la recette n a
//        fabrique aucune Kostenposition qu elle aurait le droit de trancher.
//     NOTE POUR LE PUPITRE : la fiche place les deux boites sur l ecran
//     « Kostenmodell (statkosten) ». Au code, elles vivent dans
//     KostenInventar.jsx, qui n est rendu QUE sur `statzuord`
//     (StatistikBereich.jsx l.1838) ; `statkosten` rend KostenTab, qui n a ni
//     l une ni l autre. La recette va donc la ou le geste existe.
//
//  3) « chefin-rentab-defizit » est une LECTURE : on relit ce que la fiche
//     annonce (erloes, kosten, marge, le drapeau defizit porte par `tr.st-neg`)
//     puis on ouvre l analyse d un chantier. Deux assertions tranchent, la ou
//     le lot se contentait de relever. D abord la CIBLE : `analyse(r)` passe la
//     Baustelle par `sessionStorage` dans un try/catch muet, et DefizitTab
//     retombe sur `zeilen.find(r => r.defizit)` ou `zeilen[0]` des que la clef
//     manque (StatistikBereich.jsx l.1605-1614) — un `.st-verdict` existe donc
//     SANS aucun clic. Le nom lu dans le selecteur de la Defizit-Analyse doit
//     redire la ligne cliquee, sinon FAIL. Ensuite le TROISIEME ETAT du n°46
//     que la fiche nomme dans ses « Bords » : la classe de `.st-verdict` doit
//     valoir `neg` quand la ligne portait `st-neg`, `warn` quand l Erlös relu
//     vaut 0,00 € avec des couts (`erloesFehlt`, logic.js l.1240-1242), `pos`
//     sinon. Le Zahlen-Cockpit est relu en prime, parce que la fiche nomme le
//     double calcul historique du n°46 ; il est MESURE, il ne tranche pas (il
//     ne filtre aucune periode et ne compte ni Material ni Pauschal-Umlage :
//     un ecart y serait legitime).
//
//  AUCUN LIBELLE TRADUIT NE SERT DE CIBLE. Les ecrans se visent par
//  `data-view`, les pastilles par leur CLASSE (`gruen`/`grau`/`gold`), les
//  boutons d une carte de Zuordnung par leur classe (`btn ok`, `btn ghost`),
//  les sections par leur pictogramme (`📥`, `✅`, `🧮`), la periode par sa
//  PLACE dans PERIODEN et par la valeur ecrite dans `sessionStorage`, une
//  categorie vide par l ABSENCE DE CHIFFRE dans sa sous-ligne. Aucune date
//  ecrite n est comparee a un gabarit : `dateLabel` passe par
//  `toLocaleDateString(activeLocale())` (src/lib/dates.js l.9) et change de
//  separateur et d ordre avec la langue. La GF joue en allemand, mais
//  l instrument n en depend pas.
// ============================================================
import { maName, warten, zahl, schreibungenAbwarten } from "../_vt2609-kampagne.mjs";
import { naviZu } from "../_a9-navi.mjs";
// 24.09.2026 — LA SEQUENCE FINALE (JOSAN_V10_SCHLUSSSEQUENZ=spielen) : la
// phase vient de verwaltung-1/-2, la garde d hote des lots master. Voir le
// bloc « SEQUENCE FINALE » de `chefin-kosten-zuordnung`.
import { SCHLUSS_PHASE } from "./_verwaltung-gemeinsam.mjs";
import { stagingWache } from "./_master-gemeinsam.mjs";
import { waehlen } from "../_hauswahl.mjs";

// AUDIT DU 08.10.2026 (lot 1) · LA WIRKUNG EST UNE JOSANWAHL.
// KostenInventar.jsx l.165 : `<JosanWahl className="inp ki-wahl">`, options
// KOSTEN_WIRKUNG (statistik/logic.js l.186) ecrites « <ic> <libelle
// traduit> » (WIRKUNG_META l.188). `select.ki-wahl` ne trouvait plus rien :
// aucune ligne n etait « offen zum Stellen » et le geste sortait BLOCKED sur
// un ecran sain. La valeur n est pas dans le DOM ; le PICTOGRAMME, lui, ne se
// traduit pas et nomme la Wirkung. Recopie des deux tables :
const KOSTEN_WIRKUNG = ["pauschal_tage", "pauschal_umsatz", "pauschal_schichten", "pauschal_gleich", "direkt", "aufteilen", "nicht_umlegen"];
const WIRKUNG_IC = { pauschal_tage: "⚖", pauschal_umsatz: "📊", pauschal_schichten: "🔢", pauschal_gleich: "🟰", direkt: "🎯", aufteilen: "✂", nicht_umlegen: "∅" };

// ------------------------------------------------------------
//  LES OUTILS DE CE LOT (locaux exprès : un lot ne modifie aucun fichier
//  partage, et n en depend que pour ce qui existe deja).
// ------------------------------------------------------------

/** Relit la page jusqu a ce que `fn` rende quelque chose de vrai, ou jusqu au
 *  cap. Une navigation en cours tue un evaluate (« Execution context was
 *  destroyed ») : ce n est pas un resultat, c est une page qui bouge — on
 *  reessaie au lieu de conclure. */
async function abwarten(page, fn, arg = null, sekunden = 15) {
  const fin = Date.now() + sekunden * 1000;
  for (;;) {
    let r = null;
    try { r = await page.evaluate(fn, arg); } catch { r = null; }
    if (r) return r;
    if (Date.now() > fin) return null;
    await warten(400);
  }
}

/** Ce que les toasts de la maison disent en ce moment (grep « data-testid="toasts" » dans src/legacy/App.jsx). Un
 *  refus de porte (mois clos, droit retire) passe par la, et par rien d autre. */
const toastsLesen = (page) => page.evaluate(() => [...document.querySelectorAll(".toasts [data-testid=toast]")]
  .map((t) => ({ typ: t.getAttribute("data-typ") || "", text: (t.innerText || "").replace(/\s+/g, " ").trim().slice(0, 240) })));

/** Le jour que la campagne VT2609 joue (horloge de test posee au
 *  07.10.2026T10:00+02:00). Il n est PAS lu a l ecran : c est la marque qu on
 *  ECRIT, pas un fait qu on mesure. */
const TAG_GESPIELT = "07.10.2026";

/** Ce qu on ecrit dans un motif obligatoire : la marque du bloc, l ANCRE du
 *  document que la recette est en train de jouer, le geste precis, et le jour
 *  joue. Le champ obligatoire cesse alors d etre un peage : il devient une
 *  TRACE. Au tour suivant, le Verlauf et les cartes disent quel geste de
 *  quelle recette a pose quoi — c est exactement ce dont l idempotence de ces
 *  lots a besoin pour retrouver SON propre geste au lieu d en poser un
 *  second. */
const boxNotiz = (anker, was) => `BE2609 · ${anker} · ${was} · Tag ${TAG_GESPIELT}`;

/** La boite de la maison (components/Bestaetigen.jsx) : son titre, ses champs,
 *  et sa validation. On rend ce qu on a LU dans la boite : un geste qui passe
 *  par une question ne se prouve pas sans elle.
 *
 *  23.09.2026 — LA PORTE EXIGE DESORMAIS UN MOTIF SUR LES GESTES DESTRUCTEURS,
 *  ET DEUX CHAMPS PORTENT LA MEME CLASSE. Ce helper prenait le PREMIER
 *  `.frage-voll` venu. Tant qu une seule boite portait un champ, cela passait ;
 *  devant une boite a deux champs (le MOT a taper ET le motif), le premier
 *  `.frage-voll` visé au hasard du markup aurait fait ecrire la marque du lot
 *  dans le champ du mot — donc un mot faux, un bouton qui reste ferme, et un
 *  rapport qui aurait accuse la boite. Les deux champs se separent par ce que
 *  le markup dit d eux, jamais par un libelle (tout passe par `tt()`, la
 *  maison parle six langues) ni par un rang :
 *    · le champ du MOT est TOUJOURS un `input` avec autocapitalize="characters"
 *      (Bestaetigen.jsx, bloc `wort`), et son `placeholder` EST le mot exige —
 *      on le relit au lieu de l inventer ;
 *    · le champ du MOTIF est un `textarea` (eingabe.mehrzeilig) ou un `input`
 *      SANS cet attribut, et son bloc vient toujours avant celui du mot.
 *  Le bouton `.btn-prim` n est jamais force : `frei` exige a la fois le bon mot
 *  et le motif non vide, et un bouton ferme apres remplissage est un FAIT a
 *  rapporter — avec le champ reste vide et le `title` que le bouton porte
 *  lui-meme. */
async function frageBestaetigen(page, notiz = null) {
  const offen = await abwarten(page, () => {
    const b = document.querySelector(".modal-bg .modal.frage-box") || document.querySelector(".frage-box");
    if (!b) return null;
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const alle = [...b.querySelectorAll("textarea.frage-voll, input.frage-voll")];
    const istWort = (f) => f.tagName === "INPUT"
      && String(f.getAttribute("autocapitalize") || "").toLowerCase() === "characters";
    const motiv = alle.find((f) => !istWort(f)) || null;
    const wort = alle.find(istWort) || null;
    return {
      titel: n((b.querySelector(".modal-h") || {}).innerText).slice(0, 160),
      text: n((b.querySelector(".frage-t") || {}).innerText).slice(0, 200),
      detail: n((b.querySelector(".hint.frage-det") || {}).innerText).slice(0, 240) || null,
      felder: alle.length,
      motiv_feld: motiv ? `${motiv.tagName.toLowerCase()}.frage-voll` : null,
      motiv_label: motiv ? n(motiv.getAttribute("aria-label")) : null,
      wort_feld: wort ? "input.frage-voll[autocapitalize=characters]" : null,
      wort_verlangt: wort ? n(wort.getAttribute("placeholder")) : null,
      // Ancienne clef gardee pour les rapports deja ecrits : « la boite
      // demande un motif ». Elle ne dit plus « un champ quelconque existe ».
      eingabe: !!motiv,
    };
  }, null, 8);
  if (!offen) return { boite: null, valide: false, grund: "aucune boite frage() ne s est ouverte" };

  if (offen.motiv_feld || offen.wort_feld) {
    // Champs CONTROLES par React : poser `.value` ne suffit pas, le setter
    // natif du prototype puis un `input` qui bouillonne, si. (Le geste du
    // depot : `feldSetzen` dans scripts/v10/schirm/proben/_rz-el-gemeinsam.mjs.)
    offen.gefuellt = await page.evaluate((g) => {
      const b = document.querySelector(".modal-bg .modal.frage-box") || document.querySelector(".frage-box");
      if (!b) return { motiv: false, wort: false, grund: "la boite s est refermee avant d avoir ete remplie" };
      const alle = [...b.querySelectorAll("textarea.frage-voll, input.frage-voll")];
      const istWort = (f) => f.tagName === "INPUT"
        && String(f.getAttribute("autocapitalize") || "").toLowerCase() === "characters";
      const setzen = (f, wert) => {
        const proto = f.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
        const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
        f.scrollIntoView({ block: "center", behavior: "instant" });
        f.focus();
        setter.call(f, String(wert));
        f.dispatchEvent(new Event("input", { bubbles: true }));
        f.dispatchEvent(new Event("change", { bubbles: true }));
        return f.value === String(wert);
      };
      const out = { motiv: false, wort: false, motiv_text: null, wort_verlangt: null };
      const motiv = alle.find((f) => !istWort(f));
      if (motiv) { out.motiv = setzen(motiv, g); out.motiv_text = String(motiv.value || "").slice(0, 160); }
      const w = alle.find(istWort);
      if (w) {
        // Le mot exige est celui que la boite AFFICHE elle-meme : on ne le
        // devine pas, on le relit sur son placeholder.
        const mot = String(w.getAttribute("placeholder") || "");
        out.wort_verlangt = mot;
        out.wort = mot ? setzen(w, mot) : false;
        if (!mot) out.grund = "le champ du mot ne porte aucun placeholder : le mot exige n est pas lisible, ce lot ne le devine pas";
      }
      return out;
    }, String(notiz || boxNotiz("bloc BE", "geste sans ancre")));
    await warten(500);
  }

  // Le bouton de droite (`.btn-prim`) porte un libelle traduit ; sa PLACE et sa
  // classe, elles, ne le sont pas. Un bouton ferme n est jamais « clique » :
  // on relit CE QUI MANQUE dans la boite, plus le `title` que le bouton porte.
  const valide = await page.evaluate(() => {
    const box = document.querySelector(".modal-bg .modal.frage-box") || document.querySelector(".frage-box");
    const b = document.querySelector(".modal-bg .m-actions button.btn-prim") || document.querySelector(".frage-box .m-actions button.btn-prim");
    if (!b) return { ok: false, grund: "aucun bouton .btn-prim dans la boite" };
    if (b.disabled || b.getAttribute("aria-disabled") === "true") {
      const alle = box ? [...box.querySelectorAll("textarea.frage-voll, input.frage-voll")] : [];
      const istWort = (f) => f.tagName === "INPUT"
        && String(f.getAttribute("autocapitalize") || "").toLowerCase() === "characters";
      const leer = alle.filter((f) => !String(f.value || "").trim())
        .map((f) => (istWort(f) ? `champ du mot (${f.getAttribute("placeholder") || "sans placeholder"})` : `champ du motif (${f.tagName.toLowerCase()}.frage-voll)`));
      return { ok: false,
        grund: `le bouton de validation est reste FERME apres remplissage — champ(s) encore vide(s) : ${leer.length ? leer.join(" · ") : "aucun (les deux champs portent une valeur)"} ; le bouton dit : « ${b.getAttribute("title") || "sans titre"} ». Ce lot ne force pas un bouton ferme et n appelle pas la porte du magasin par-dessus l ecran` };
    }
    b.click(); return { ok: true };
  });
  await warten(900);
  const reste = await page.evaluate(() => !!document.querySelector(".modal-bg"));
  return { boite: offen, valide: !!valide.ok, grund: valide.ok ? "" : valide.grund, boite_reste: reste };
}

/** Atteindre un ecran du menu lateral. `naviZu` conclut sur l EGALITE du
 *  libelle actif, qui est traduit ; quand il refuse, on relit `data-view`, le
 *  seul nom unique du menu (grep « data-view » dans src/legacy/App.jsx) — un rouge d instrument ne doit
 *  pas se lire comme un ecran absent. */
async function zumBereich(page, o, gruppe, eintrag, vue) {
  const r = await naviZu(page, o, gruppe, eintrag, { vue });
  if (r.ok) return { ok: true, wie: "libelle actif", aktiv: r.aktiv };
  const parVue = await abwarten(page, (v) => {
    const b = document.querySelector(".side-grp-items button.on");
    if (!b) return null;
    return b.getAttribute("data-view") === v ? { view: v } : null;
  }, vue, 8);
  if (parVue) return { ok: true, wie: "data-view", aktiv: r.aktiv, hinweis: r.grund || "" };
  return { ok: false, grund: r.grund || `entree « ${eintrag} » (vue ${vue}) non atteinte`, aktiv: r.aktiv };
}

/** La vue empruntee couvre toute l app : tant qu elle est montee, il n y a pas
 *  de barre laterale. Les gestes suivants commencent donc par en sortir. */
async function zurDisposition(page) {
  const etat = await page.evaluate(() => ({ ma: !!document.querySelector(".maapp"), nav: !!document.querySelector(".side-nav") }));
  if (etat.nav) return { wo: "disposition" };
  if (!etat.ma) return { wo: "inconnu" };
  await page.evaluate(() => {
    const b = [...document.querySelectorAll(".mahead-r button.iconbtn")].pop();
    if (b) b.click();
  });
  const revenu = await abwarten(page, () => (document.querySelector(".side-nav") ? { nav: true } : null), null, 15);
  return { wo: revenu ? "disposition" : "vue empruntee, sortie sans effet" };
}

/** Les quatre periodes DANS L ORDRE des boutons — PERIODEN, statistik/logic.js
 *  l.56. C est cet ordre, et lui seul, qui donne son sens a la PLACE d un
 *  bouton de `.st-period .seg` (StatistikBereich.jsx l.205-208). */
const PERIODEN_ORDNUNG = ["tag", "woche", "monat", "jahr"];

/** La memoire de l ONGLET (`PERIODE_MERK_KEY = "statistik:periode"`,
 *  logic.js l.65), rendue BRUTE — y compris `null`.
 *
 *  17.09 — CE QUI A FAIT LE ROUGE, ET POURQUOI IL ETAIT FAUX. Cette clef
 *  n existe QUE si quelqu un a change de periode dans cet onglet : l ecran
 *  s ouvre sur `periodeLesen(tabSpeicher())` (StatistikBereich.jsx l.1821) et
 *  `gemerktePeriode` rend « jahr » pour tout ce qui n est pas une des quatre
 *  periodes, `null` compris (logic.js l.70-72) ; seul `setPeriode` ecrit
 *  (l.1822). Sur un onglet neuf, l ecran EST donc sur « Jahr » et la clef est
 *  ABSENTE. La juger « rien, donc pas jahr » etait lire une absence de
 *  memoire comme une absence de periode. La memoire ne tranche plus rien ici :
 *  elle est rapportee, l ECRAN decide. */
const periodeMerkLesen = (page) => page.evaluate(() => {
  try { return sessionStorage.getItem("statistik:periode"); } catch { return null; }
});

/** LA PERIODE QUE L ECRAN PORTE, lue la ou elle se voit, et NULLE PART
 *  AILLEURS :
 *   1) la barre `.st-period` quand l onglet en rend une (rentab, defizit) : le
 *      bouton `on`, par sa PLACE dans PERIODEN — jamais par son mot, qui est
 *      traduit (grep « st-period » dans StatistikBereich.jsx) ;
 *   2) sinon la pastille de l inventaire, sur `statzuord`, qui n a PAS de
 *      barre : KostenInventar ecrit `periodenTitel(periodenKey(anker, periode),
 *      periode)` dans un `.wchip.slate` de son `.sec-h` (grep « periodenTitel »
 *      dans KostenInventar.jsx), a partir du `periode` dont il se sert pour
 *      filtrer. Le second `.wchip.slate` est le total en euros : il porte en
 *      plus la classe `ki-summe`, on l ecarte par elle.
 *  Rend `{ periode, quelle, roh, merk }`. `periode` vaut `null` quand l ecran
 *  courant ne porte AUCUN marqueur ; `quelle` dit d ou vient la lecture, pour
 *  qu un motif ne puisse jamais faire passer une deduction pour un regard.
 *
 *  23.09.2026 — LA MEMOIRE DE L ONGLET NE TRANCHE PLUS RIEN, PAS MEME EN
 *  DERNIER RECOURS. Elle le faisait, normalisee comme `gemerktePeriode` le
 *  normalise (clef absente = « jahr »), et cela vidait de sa substance l etape
 *  qui POSE la periode : appelee depuis la Disposition, qui ne porte ni barre
 *  ni inventaire, `periodeAufJahr` rendait `ok:true` sans naviguer et sans
 *  cliquer — une deduction vendue comme un geste. Pire sur le chemin de
 *  rattrapage : `setPeriode` venait d ecrire « jahr » dans l onglet, si bien
 *  que la memoire redisait « jahr » sur un ecran ou plus rien n etait monte,
 *  et le lot accusait ensuite KostenInventar de n etre pas la. La memoire
 *  reste RAPPORTEE dans `merk`, avec la lecture que la maison en ferait ; elle
 *  n est jamais le verdict. */
async function periodeAmSchirm(page) {
  const vomSchirm = await page.evaluate((ordnung) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const kn = [...document.querySelectorAll(".st-period .seg button")];
    if (kn.length >= 4) {
      // `classList.contains` et non un motif : `\b` traite le tiret comme une
      // frontiere, si bien qu une classe « seg-on » repondrait « oui ».
      const i = kn.findIndex((b) => b.classList.contains("on"));
      if (i >= 0) return { periode: ordnung[i] || null, quelle: "barre .st-period", roh: `bouton n°${i + 1} « ${n(kn[i].innerText)} »` };
      return { periode: null, quelle: "barre .st-period", roh: "aucun bouton ne porte la classe « on »" };
    }
    for (const sec of document.querySelectorAll("section.sec")) {
      if (n((sec.querySelector(".sec-n") || {}).innerText) !== "🧮") continue;
      const chip = [...sec.querySelectorAll(".sec-h .wchip.slate")].find((w) => !w.classList.contains("ki-summe"));
      if (!chip) return { periode: null, quelle: "pastille 🧮", roh: "la section 🧮 ne rend aucune pastille de periode" };
      const t = n(chip.innerText);
      // LES QUATRE TITRES DE `periodenTitel`, RECONNUS PAR LEUR FORME ET PAR
      // RIEN D AUTRE (grep « export function periodenTitel » dans
      // src/modules/statistik/logic.js) : l annee rend la clef nue (quatre
      // chiffres), la semaine `KW ${w}/${y}` ou « KW » est ecrit EN DUR par la
      // maison, le jour `${t}.${m}.${y}` de meme, et le mois — LUI SEUL —
      // passe par `toLocaleDateString(activeLocale(), {month:"long"})`, donc il
      // s ecrit « Oktober », « octobre », « Ekim », « październik »,
      // « octombrie » ou « October » selon la langue du compte.
      // 23.09.2026 — UNE LISTE DE MOIS ALLEMANDS EST AVEUGLE POUR CINQ DES SIX
      // LANGUES DE LA MAISON. Le mois ne se reconnait donc pas a son nom mais
      // a sa STRUCTURE : une annee a quatre chiffres accompagnee d au moins
      // une lettre, ce qu aucun des trois autres titres ne produit jamais.
      if (/^\d{4}$/.test(t)) return { periode: "jahr", quelle: "pastille 🧮", roh: t };
      if (/^KW\s*\d{1,2}\/\d{4}$/.test(t)) return { periode: "woche", quelle: "pastille 🧮", roh: t };
      if (/^\d{1,2}\.\d{1,2}\.\d{4}$/.test(t)) return { periode: "tag", quelle: "pastille 🧮", roh: t };
      if (/\d{4}/.test(t) && /\p{L}/u.test(t)) return { periode: "monat", quelle: "pastille 🧮", roh: t };
      // ON NE NOMME PAS UNE PERIODE QU ON N A PAS LUE : un texte qui ne colle
      // a aucune des quatre formes se dit inconnu, avec le texte lu. C est le
      // cas du « — » que `periodenTitel` rend sur une clef nulle.
      return { periode: null, quelle: "pastille 🧮", roh: `texte de periode non reconnu : « ${t} »` };
    }
    return null;
  }, PERIODEN_ORDNUNG);
  const roh = await periodeMerkLesen(page);
  const merk = { roh: roh === null ? "clef absente" : roh, wie_das_haus_sie_liest: PERIODEN_ORDNUNG.includes(roh) ? roh : "jahr (gemerktePeriode retombe la)" };
  if (vomSchirm) return { ...vomSchirm, merk };
  return { periode: null, quelle: "aucun marqueur de periode sur cet ecran", roh: "ni barre .st-period ni section 🧮", merk };
}

/** Poser la periode sur « Jahr » — la seule fenetre qui couvre les quatorze
 *  jours de la campagne d un seul regard, donc la seule ou « 0,00 € » et
 *  « aucune position » veulent dire quelque chose. La barre de periode ne vit
 *  pas sur `statzuord` : elle est rendue par RentabilitaetTab et par DefizitTab
 *  (StatistikBereich.jsx l.1059, l.1687), et le choix voyage par l onglet. On
 *  va donc la poser la ou elle existe, puis on revient. La periode se choisit
 *  par la PLACE du bouton : PERIODEN = [tag, woche, monat, jahr].
 *
 *  17.09 — LE VERDICT SE PREND SUR L ECRAN, PAS SUR LA MEMOIRE. Le succes,
 *  c est le quatrieme bouton qui porte `on` ; on l attend au lieu de dormir un
 *  temps fixe, et on ne pretend plus avoir clique un bouton deja actif.
 *
 *  23.09 — ET CETTE FONCTION POSE VRAIMENT QUELQUE CHOSE. Tant que
 *  `periodeAmSchirm` retombait sur la memoire de l onglet, le raccourci
 *  « deja sur Jahr » se declenchait depuis la Disposition, qui ne porte ni
 *  barre ni inventaire : elle rendait `ok:true` sans naviguer ni cliquer. Le
 *  raccourci ne joue plus que sur une periode VUE (un bouton `on`, une
 *  pastille) ; partout ailleurs, on va jusqu a rentab et on regarde. */
async function periodeAufJahr(page, o) {
  const vorher = await periodeAmSchirm(page);
  if (vorher.periode === "jahr") return { ok: true, wie: `deja sur « Jahr » (${vorher.quelle} : ${vorher.roh})`, vorher };
  const nav = await zumBereich(page, o, "STATISTIK", "Rentabilität je Baustelle", "rentab");
  if (!nav.ok) return { ok: false, vorher, grund: `ecran Rentabilität (rentab) non atteint pour y poser la periode : ${nav.grund}` };
  // 40 s : RentabilitaetTab arrive par un morceau a la demande, et un squelette
  // `.skel-lade` tient sa place le temps du chargement (App.jsx, faul()).
  const barre = await abwarten(page, () => (document.querySelectorAll(".st-period .seg button").length >= 4 ? { da: true } : null), null, 40);
  if (!barre) {
    const skel = await page.evaluate(() => !!document.querySelector(".skel-lade, .skel-karte"));
    return { ok: false, vorher, grund: `l ecran rentab ne rend pas la barre de periode (.st-period .seg button) en 40 s${skel ? " — le squelette de chargement y est encore" : ""}` };
  }
  const geklickt = await page.evaluate(() => {
    const b = [...document.querySelectorAll(".st-period .seg button")][3];
    if (!b) return { ok: false, grund: "la barre ne porte pas de quatrieme bouton" };
    if (b.classList.contains("on")) return { ok: true, geklickt: false };
    b.scrollIntoView({ block: "center", behavior: "instant" });
    b.click();
    return { ok: true, geklickt: true };
  });
  if (!geklickt.ok) return { ok: false, vorher, grund: geklickt.grund };
  // Le rendu suit un `setState` : on attend que l ECRAN le dise, jusqu a 25 s.
  const fertig = await abwarten(page, () => {
    const kn = [...document.querySelectorAll(".st-period .seg button")];
    return kn.length >= 4 && kn[3].classList.contains("on") ? { da: true } : null;
  }, null, 25);
  const nachher = await periodeAmSchirm(page);
  if (!fertig || nachher.periode !== "jahr") {
    return { ok: false, vorher, nachher,
      grund: geklickt.geklickt
        ? `le quatrieme bouton de periode a ete clique et l ecran porte toujours « ${nachher.periode || "aucune"} » (${nachher.quelle} : ${nachher.roh}) au lieu de « jahr »`
        : `le quatrieme bouton portait deja « on » mais l ecran relit « ${nachher.periode || "aucune"} » (${nachher.quelle} : ${nachher.roh})` };
  }
  return { ok: true, wie: geklickt.geklickt ? "posee depuis rentab" : "deja active sur la barre de rentab", vorher, nachher, merk: await periodeMerkLesen(page) };
}

/** Les lignes de l inventaire des couts (KostenInventar.jsx).
 *  `leer` : la sous-ligne ne porte AUCUN chiffre. Le composant y ecrit
 *  « {anzahl} Position(en) » ou « noch keine Position » (l.147-151) — la
 *  presence d un chiffre dit `anzahl > 0` dans toutes les langues. */
const inventarLesen = (page) => page.evaluate(({ reihe, ic }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const vonIc = (t) => { const s = n(t); return reihe.find((w) => s.startsWith(ic[w] + " ")) || null; };
  return [...document.querySelectorAll(".ki-zeile")].map((z, i) => {
    const sel = z.querySelector("select.ki-wahl");
    const jw = sel ? null : z.querySelector(".ki-wahl .jw-knopf, .ki-wahl-z .jw-knopf");
    const sub = n((z.querySelector(".ki-kat-sub") || {}).innerText);
    return {
      i,
      kategorie: n((z.querySelector(".ki-kat b") || {}).innerText),
      positionen: sub,
      leer: !/\d/.test(sub),
      betrag: n((z.querySelector(".ki-betrag") || {}).innerText),
      wirkung: sel ? sel.value : (jw ? vonIc((jw.querySelector(".jw-wert") || {}).innerText) : null),
      optionen: sel ? [...sel.options].map((x) => x.value) : (jw ? reihe.slice() : []),
      gesperrt: sel ? !!sel.disabled : (jw ? !!jw.disabled : null),
      wahl_art: sel ? "nativ" : (jw ? "hauswahl" : null),
      standard: !z.querySelector("button.ki-reset"),
      eigene_regel: !!z.querySelector(".ki-status .wchip.amber"),
      // 01.10.2026 (clause 310, PLAN-42 fiche 6) : les DEUX nombres, pas un
      // drapeau. La pastille ambre dit « {n}× eigene Regel » (KostenInventar.jsx
      // l.186 a 190) : `n` positions de la categorie ECHAPPENT a son reglage
      // (logic.js l.324, `wirkungFuer` : une position qui nomme sa Baustelle
      // part en direct). La sous-ligne dit « {anzahl} Position(en) ».
      eigene_regel_anzahl: (() => { const m = n((z.querySelector(".ki-status .wchip.amber") || {}).innerText).match(/\d+/); return m ? Number(m[0]) : 0; })(),
      positionen_anzahl: (() => { const m = sub.match(/\d+/); return m ? Number(m[0]) : 0; })(),
      ergebnis: n((z.querySelector(".ki-wirkt-t") || {}).innerText),
    };
  });
}, { reihe: KOSTEN_WIRKUNG, ic: WIRKUNG_IC });

/** Audit lot 1 : la Wirkung lue sur le bouton de la ligne, par son pictogramme. */
const wirkungVonText = (t) => {
  const s = String(t || "").replace(/\s+/g, " ").trim();
  return KOSTEN_WIRKUNG.find((w) => s.startsWith(WIRKUNG_IC[w] + " ")) || null;
};

/** 01.10.2026 (clause 310, PLAN-42 fiche 6) : LE CHOIX DE LA FENETRE, SANS LE
 *  FILTRE QUI EXCLUAIT TOUT.
 *
 *  MESURE (fenetre du 26.09, sortie 12-gf-chefin-kosten-zuordnung.json) : les
 *  onze categories lues portaient TOUTES `eigene_regel: true`, et la branche de
 *  fenetre exigeait `!z.eigene_regel` : elle ne pouvait jamais choisir. La
 *  lecture n etait pas fausse : dans la campagne, chaque position nomme sa
 *  Baustelle, donc part en direct et echappe au reglage de sa categorie.
 *  Or une position qui echappe au reglage est precisement une position que le
 *  geste NE DEPLACE PAS. Le filtre ecartait donc les categories les plus sures.
 *  On le leve, et on range : d abord les categories dont TOUTES les positions
 *  echappent (aucun euro ne bouge pendant la mesure), puis le moins de
 *  positions qui suivent le reglage, puis le plus petit montant. Les autres
 *  conditions restent : un libelle lu, au standard, une Wirkung sans cible a
 *  offrir. Pur, pour le banc. */
export function fensterZeileWaehlen(offenZumStellen, zahlVon) {
  const folgen = (z) => Math.max(0, (Number(z.positionen_anzahl) || 0) - (Number(z.eigene_regel_anzahl) || 0));
  return offenZumStellen
    .filter((z) => z.kategorie && z.standard
      && z.optionen.some((w) => w !== z.wirkung && !["direkt", "aufteilen"].includes(w)))
    .sort((a, b) => folgen(a) - folgen(b) || ((zahlVon(a.betrag) || 0) - (zahlVon(b.betrag) || 0)))[0] || null;
}

/** COMBIEN de categories s ecartent du standard, selon la maison elle-meme.
 *  La pastille `.wchip.gold` de l en-tete de l inventaire porte `geregelt`
 *  (KostenInventar.jsx l.253-254) : un compte que la sonde n a pas ecrit, et
 *  qui ne depend d aucune valeur posee sur un `<select>`. Rend `null` quand la
 *  section 🧮 n est pas montee, `0` quand aucune categorie n est reglee. */
const angepasstLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  for (const sec of document.querySelectorAll("section.sec")) {
    if (n((sec.querySelector(".sec-n") || {}).innerText) !== "🧮") continue;
    const g = sec.querySelector(".sec-h .wchip.gold");
    if (!g) return 0;
    const m = n(g.innerText).match(/\d+/);
    return m ? +m[0] : 0;
  }
  return null;
});

/** Les cartes de la Kosten-Zuordnung, rangees par la SECTION qui les porte.
 *  Les deux sections se reconnaissent a leur pictogramme (`📥` la file des
 *  Vorschläge, `✅` ce qui est deja decide) : le titre, lui, est traduit.
 *  LECTURE SEULE — ce lot ne tranche aucune de ces cartes (voir l en-tete). */
const zuordnungLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const carte = (k) => {
    const chip = k.querySelector(".kf-item-h .kf-chip");
    const z = [...k.querySelectorAll(".kf-item-z span")].map((x) => n(x.innerText));
    return {
      titel: n((k.querySelector(".kf-item-t") || {}).innerText),
      chip_text: chip ? n(chip.innerText) : null,
      chip_klasse: chip ? String(chip.className) : null,
      // La LISTE des classes, pas une chaine : un tri se fait sur
      // `classList`, jamais sur un motif qui confondrait « grau » et
      // « grau-hell ». La chaine reste pour le dossier.
      chip_klassen: chip ? [...chip.classList] : null,
      karte_klasse: String(k.className),
      betrag: z[0] || null,
      kategorie: z[1] || null,
      datum: z[2] || null,
      quelle: z[3] || null,
      vorschlag: n((k.querySelector(".kf-item-g") || {}).innerText).slice(0, 200),
      knoepfe: [...k.querySelectorAll(".st-actions button")].map((b) => ({ klasse: String(b.className), klassen: [...b.classList], text: n(b.innerText), zu: !!b.disabled })),
    };
  };
  const out = { offen: [], erledigt: [], kopf: {} };
  for (const sec of document.querySelectorAll("section.sec")) {
    const ic = n((sec.querySelector(".sec-n") || {}).innerText);
    const titel = n((sec.querySelector(".sec-t") || {}).innerText);
    const cartes = [...sec.querySelectorAll(".kf-liste .kf-item")].map(carte);
    if (ic === "📥") { out.offen = cartes; out.kopf.vorschlaege = titel; }
    if (ic === "✅") { out.erledigt = cartes; out.kopf.erledigt = titel; }
    if (ic === "🧮") { out.kopf.inventar = titel; out.kopf.inventar_chips = [...sec.querySelectorAll(".sec-h .wchip")].map((w) => n(w.innerText)); }
  }
  return out;
});

/** Le retour au standard d une categorie, tente sur TOUS les chemins de
 *  sortie. Un changement reussi dont le retour a echoue laisse le monde
 *  change : la sortie de secours reessaie, et DIT ce qu elle a obtenu.
 *
 *  23.09.2026 — LA LIGNE SE VISE PAR SON LIBELLE, PAS PAR SA PLACE. Tout ce
 *  bloc visait `.ki-zeile[i]`. L ordre de l inventaire est celui de
 *  `[...new Set([...Object.keys(KOSTENMODELL_STANDARD), ...Object.keys(modell),
 *  ...positions])]` (grep « export function kostenInventar » dans
 *  src/modules/statistik/logic.js) : il bouge des qu une categorie entre dans
 *  le jeu. Huit profils ecrivent en meme temps sur ce monde ; un rang qui
 *  glisse entre la lecture et le clic ferait tomber un geste D ECRITURE sur
 *  une categorie que la recette n a pas choisie — exactement ce que la regle
 *  du 13.09 interdit. Le libelle compare ici a ete LU a l ecran quelques
 *  instants plus tot, dans la langue du compte : aucun mot allemand n est
 *  ecrit en dur, la comparaison vaut dans les six langues. (Le detour passe
 *  par des fonctions ecrites en clair, jamais par `new Function` compile DANS
 *  la page : la maison sert un `script-src` sans `'unsafe-eval'`.)
 *
 *  23.09.2026 · SECONDE PASSE — LE REPLI SILENCIEUX SUR LE RANG EST FERME.
 *  La visee s ecrivait `(alle[i] && lab(alle[i]) === kat) ? alle[i] : alle.find(…)`.
 *  Tant que `kat` porte un mot, elle vise bien le libelle. Mais `kat` vient de
 *  `innerText`, qui rend « » des que l element n est pas rendu : avec `kat`
 *  vide, `lab(alle[i]) === ""` devenait VRAI sur toute ligne muette et le geste
 *  — un geste d ECRITURE — retombait sur le RANG, c est-a-dire exactement ce
 *  que ce bloc pretendait avoir supprime. Le rang ne sert plus du tout :
 *   · un libelle vide n est pas une cible, c est une lecture ratee → on refuse ;
 *   · la ligne doit correspondre a UNE SEULE `.ki-zeile` ; zero (elle est
 *     partie) comme deux (deux libelles identiques, possible si une position
 *     ancienne porte une clef que `katLabel` rend comme une autre — grep
 *     « const katLabel » dans KostenInventar.jsx : repli sur la clef
 *     debarrassee de ses soulignes) font refuser le geste au lieu de le poser
 *     au hasard. */
//  Les six lignes de visee sont RECOPIEES a chaque appel plutot que partagees :
//  le corps d un `page.evaluate` est serialise vers la page, il ne voit aucune
//  variable de ce fichier. On ne passe pas non plus par `new Function` (ni ici
//  ni dans la page) — une fonction ecrite en clair se relit et se greppe.
async function standardWiederherstellen(page, kategorie, anker = "chefin-kosten-zuordnung") {
  // PREMIERE PORTE — ON NE VISE RIEN SANS NOM. Sans elle, un libelle non lu
  // ferait cliquer « ↺ Standard » sur une categorie que la recette n a jamais
  // choisie, donc une ecriture sur un objet trouve dans le monde.
  if (!String(kategorie || "").trim()) {
    return { noetig: null, ok: false,
      grund: "la categorie a remettre au standard n a pas de libelle lisible (.ki-kat b rend du vide) : ce lot refuse de cliquer « ↺ Standard » sur une ligne qu il ne sait pas nommer. Si une categorie est restee hors standard, elle se retrouve a l oeil sur Statistik › Kosten-Zuordnung — c est la seule ligne qui porte encore un bouton « ↺ Standard »" };
  }
  const noetig = await page.evaluate((a) => {
    const nn = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const alle = [...document.querySelectorAll(".ki-zeile")];
    const lab = (z) => nn((z.querySelector(".ki-kat b") || {}).innerText);
    const kat = nn(a.kat);
    const treffer = kat ? alle.filter((x) => lab(x) === kat) : [];
    const z = treffer.length === 1 ? treffer[0] : null;
    if (!z) return { zeile: false, zeilen: alle.length, treffer: treffer.length };
    return { zeile: true, reset_da: !!z.querySelector("button.ki-reset") };
  }, { kat: kategorie });
  if (!noetig.zeile) {
    return { noetig: null, ok: false,
      grund: `la ligne « ${kategorie} » n est pas visable dans l inventaire (${noetig.treffer} ligne(s) portent ce libelle sur ${noetig.zeilen} lues ; il en faut exactement une) : impossible de verifier le retour au standard` };
  }
  if (!noetig.reset_da) return { noetig: false, ok: true, grund: "la categorie est deja au standard (aucun bouton ↺)" };
  const geklickt = await page.evaluate((a) => {
    const nn = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const alle = [...document.querySelectorAll(".ki-zeile")];
    const lab = (z) => nn((z.querySelector(".ki-kat b") || {}).innerText);
    const kat = nn(a.kat);
    const treffer = kat ? alle.filter((x) => lab(x) === kat) : [];
    const z = treffer.length === 1 ? treffer[0] : null;
    const b = z && z.querySelector("button.ki-reset");
    if (!b || b.disabled) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
  }, { kat: kategorie });
  if (!geklickt) return { noetig: true, ok: false, grund: "le bouton ↺ Standard n a pas pu etre clique" };
  // Le motif de la SORTIE DE SECOURS se distingue de celui du geste nominal :
  // relu dans le Verlauf, il dit que la categorie est revenue au standard par
  // le rattrapage, et non par le retour prevu.
  const boite = await frageBestaetigen(page, boxNotiz(anker, `Notreparatur ↺ Standard · ${kategorie}`));
  if (!boite.valide) return { noetig: true, ok: false, boite: boite.boite, grund: `la boite « Auf Standard zurücksetzen? » n a pas pu etre confirmee : ${boite.grund}` };
  // Lecon B : on laisse la file d ecritures se vider avant de juger, puis on
  // guette 60 s. Un cap trop court ferait dire « le magasin porte encore un
  // reglage » d une ecriture qui est simplement en route.
  const fluss = await schreibungenAbwarten(page, 240);
  const weg = await abwarten(page, (a) => {
    const nn = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const alle = [...document.querySelectorAll(".ki-zeile")];
    const lab = (z) => nn((z.querySelector(".ki-kat b") || {}).innerText);
    const kat = nn(a.kat);
    const treffer = kat ? alle.filter((x) => lab(x) === kat) : [];
    // Une ligne INTROUVABLE n est pas une ligne revenue au standard : on rend
    // `null`, donc on continue a guetter, et au cap le verdict sera FAIL.
    const z = treffer.length === 1 ? treffer[0] : null;
    if (!z) return null;
    return z.querySelector("button.ki-reset") ? null : { standard: true };
  }, { kat: kategorie }, 60);
  return weg
    ? { noetig: true, ok: true, grund: "le bouton ↺ a disparu : la categorie est revenue au standard" }
    : { noetig: true, ok: false, fluss, grund: `le bouton ↺ Standard est toujours sur la ligne « ${kategorie} » apres la confirmation (file d ecritures ${fluss.ok ? "vidée" : `encore chargee, ${fluss.inFlight} en vol`}, puis 60 s de guet) : le magasin porte encore un reglage, A REMETTRE A LA MAIN` };
}

export const GESTE = {
  // ============================================================
  //  S50 · Mitarbeiter-Ansicht : regarder par les yeux d un salarie.
  //
  //  Le geste complet de la fiche : ouvrir le groupe, choisir l homme NOMME
  //  (jamais un autre), lire la vue montee (le mot, deux temoins d inertie),
  //  lire le drapeau du n°302 la ou il se voit SANS ECRIRE, puis SORTIR — et
  //  prouver que la sortie est un retour, pas une deconnexion.
  // ============================================================
  "chefin-ma-ansicht": async (page, o) => {
    await zurDisposition(page);

    // 1. LE PREALABLE DE LA FICHE : le groupe n existe que pour master/chefin,
    //    et seulement s il y a des Mitarbeiter en Stammdaten.
    const gruppe = await page.evaluate(() => {
      const grp = document.querySelector(".side-grp.mvs-grp");
      if (!grp) return { da: false };
      const h = grp.querySelector(".side-grp-h");
      const sichtbar = () => [...grp.querySelectorAll(".side-grp-items button")].some((b) => b.getClientRects().length > 0);
      if (!sichtbar() && h) { h.scrollIntoView({ block: "center", behavior: "instant" }); h.click(); }
      return { da: true, kopf: String((h && h.innerText) || "").replace(/\s+/g, " ").trim() };
    });
    if (!gruppe || !gruppe.da) {
      return { statut: "BLOCKED", lu: { gruppe: null },
        grund: "aucun groupe « Mitarbeiter-Ansicht » dans la barre laterale (.side-grp.mvs-grp absent) : istAdmin(drole) faux pour ce compte, ou aucun Mitarbeiter en Stammdaten (grep « mvs-grp » dans src/legacy/App.jsx)" };
    }
    await warten(700);
    const namen = await page.evaluate(() => [...document.querySelectorAll(".side-grp.mvs-grp .side-grp-items button")]
      .map((b) => String(b.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean));
    if (!namen.length) {
      return { statut: "BLOCKED", lu: { gruppe }, grund: "le groupe « Mitarbeiter-Ansicht » est la mais ne rend aucun nom (.side-grp.mvs-grp .side-grp-items button) : le groupe ne s est pas deplie, ou la liste des Mitarbeiter est vide" };
    }
    // AUCUN REPLI SUR `namen[0]`. Emprunter l identite d un salarie que la
    // recette n a pas choisi, c est ouvrir le dossier d un homme de la
    // campagne au hasard — et le rapport nommerait alors un autre que celui
    // qu il croit nommer. Sans l homme demande, on le DIT.
    const gewollt = maName("m01");
    const ziel = namen.find((x) => x.includes(gewollt)) || null;
    if (!ziel) {
      return { statut: "BLOCKED", lu: { gruppe, namen, angefragt: gewollt },
        grund: `l homme « ${gewollt} » n est pas dans le groupe « Mitarbeiter-Ansicht » ; entrees trouvees : ${namen.slice(0, 12).join(" · ")}${namen.length > 12 ? " …" : ""}. Ce lot n emprunte pas l identite d un autre salarie a sa place` };
    }

    // 2. LE GESTE : onPick(name) → setViewAsMa(name).
    const geklickt = await page.evaluate((z) => {
      const b = [...document.querySelectorAll(".side-grp.mvs-grp .side-grp-items button")]
        .find((x) => String(x.innerText || "").replace(/\s+/g, " ").trim() === z);
      if (!b) return false;
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
    }, ziel);
    if (!geklickt) return { statut: "FAIL", lu: { namen, ziel }, grund: `le nom « ${ziel} » etait dans la liste et n a plus ete trouve au clic` };

    // 3. LA RELECTURE : la coquille du Mitarbeiter, montee en vue empruntee.
    const ansicht = await abwarten(page, () => {
      const app = document.querySelector(".maapp");
      if (!app) return null;
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const austritt = [...document.querySelectorAll(".mahead-r button.iconbtn")].pop() || null;
      const tabs = [...document.querySelectorAll("nav.tabbar button")];
      // 01.10.2026 (clause 310) : par l ANCRE, le rang 2 est « Stunden »
      // depuis que « Heute » est entre en tete (30.09).
      const chat = document.querySelector('nav.tabbar button[data-anker="ma-tab-chat"]');
      const band = app.querySelector(".ma-nurlesen");
      // AUDIT DU 08.10.2026 (lot 1) : la langue est une JosanWahl (App.jsx
      // l.19220, `className="lang-sel ma-lang"` sur l enveloppe, `disabled` et
      // `title` sur son BOUTON). `select.ma-lang` ne trouvait plus rien : le
      // geste rendait FAIL « n est pas ferme » sur une vue parfaitement fermee.
      const lang = app.querySelector("select.ma-lang") || app.querySelector(".ma-lang > .jw-knopf");
      return {
        name: n((app.querySelector(".ma-name") || {}).innerText),
        nurlesen_band: !!band,
        nurlesen_text: band ? n(band.innerText).slice(0, 220) : null,
        sprache_gesperrt: !!(lang && lang.disabled),
        // Le mot qui dit POURQUOI (n°303) : sous nurLesen le `title` du
        // selecteur porte MA_ANSICHT_SPERRWORT, sinon « Sprache / Language ».
        // On releve qu il n est pas vide ; sa langue ne nous regarde pas.
        sprache_titel: lang ? String(lang.getAttribute("title") || "") : null,
        inerte_bedienelemente: app.querySelectorAll("[disabled]").length,
        austritt_titel: austritt ? austritt.getAttribute("title") : null,
        tabs: tabs.map((b) => n(b.innerText)),
        chat_glocke: chat && chat.querySelector(".tab-badge") ? n(chat.querySelector(".tab-badge").innerText) : null,
      };
    }, null, 20);
    if (!ansicht) {
      return { statut: "FAIL", lu: { namen, ziel }, grund: `le nom « ${ziel} » a ete clique et aucune coquille Mitarbeiter (.maapp) ne s est montee en 20 s` };
    }

    // 4. LE SECOND TEMOIN D INERTIE. Le selecteur de langue vit dans l en-tete
    //    et pourrait etre le seul controle desarme de la maison. La fiche nomme
    //    les Anträge parmi les ~60 commandes : l onglet est ouvert (lecture
    //    pure — MaAntraege ne lit que ses propres demandes) et le bouton du
    //    huitieme depot, vise par son `data-testid`, doit etre ferme.
    //    01.10.2026 (clause 310) : l onglet par son ANCRE `ma-tab-antr` ; le rang 4
    //    ouvre « Material » depuis que « Heute » est entre en tete (30.09).
    await page.evaluate(() => { const t = document.querySelector('nav.tabbar button[data-anker="ma-tab-antr"]'); if (t) t.click(); });
    const antraege = await abwarten(page, () => {
      const b = document.querySelector("[data-testid=antrag-sonstige]");
      if (!b) return null;
      return { da: true, zu: !!b.disabled, titel: String(b.getAttribute("title") || "") };
    }, null, 20) || { da: false, zu: null, titel: null };

    // 5. LE N°302, MESURE SANS RIEN ECRIRE. `quittiert` est UN seul drapeau :
    //    il commande l effet qui marque les messages « lus » sur le segment
    //    « Disposition » ET la presence des boutons de signature du Schwarzes
    //    Brett. Le premier chemin ECRIT sur un homme de la campagne, sans
    //    retour : ce lot n y va jamais. Le second ne fait que rendre. On ouvre
    //    donc l onglet Chat et on NE TOUCHE PAS au segment : MaChat ouvre sur
    //    `useState("team")` (grep « const[seg,setSeg]=useState » dans
    //    src/legacy/App.jsx), et l effet qui marque les messages sort par
    //    `if(seg!=="dispo"||!me||!quittiert)return`. Le Schwarzes Brett est
    //    monte hors du segment, on compte donc ses boutons `.ma-an-f` : sous
    //    `quittiert === false` il n y en a AUCUN (grep « ma-an-f » dans MaAnschlaege.jsx).
    await page.evaluate(() => { const t = document.querySelector('nav.tabbar button[data-anker="ma-tab-chat"]'); if (t) t.click(); });
    const brett = await abwarten(page, () => {
      const w = document.querySelector(".ma-anschlaege");
      if (!w) return null;
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      return {
        anschlaege: w.querySelectorAll(".ma-an-item").length,
        signaturknoepfe: w.querySelectorAll(".ma-an-item .ma-an-f .linkbtn").length,
        kopf: n((w.querySelector(".ma-an-head") || {}).innerText).slice(0, 120),
      };
    }, null, 12);
    const glockeNachher = await page.evaluate(() => {
      const t = document.querySelector('nav.tabbar button[data-anker="ma-tab-chat"]');
      const b = t && t.querySelector(".tab-badge");
      return b ? String(b.innerText).replace(/\s+/g, " ").trim() : null;
    });
    const quittung = brett && brett.anschlaege > 0
      ? { messbar: true, anschlaege: brett.anschlaege, signaturknoepfe: brett.signaturknoepfe,
        glocke_vorher: ansicht.chat_glocke, glocke_nachher: glockeNachher,
        glocke_unveraendert: glockeNachher === ansicht.chat_glocke }
      : { messbar: false, glocke_vorher: ansicht.chat_glocke, glocke_nachher: glockeNachher,
        glocke_unveraendert: glockeNachher === ansicht.chat_glocke,
        grund: brett
          ? "le Schwarzes Brett est monte mais ne porte aucune annonce pour cet homme (.ma-an-item = 0)"
          : "aucun Schwarzes Brett (.ma-anschlaege) sur l onglet Chat de cet homme : aucune annonce ne le vise" };

    // 6. LA SORTIE (n°297) : « Zurück zur Disposition », pas une deconnexion.
    const raus = await page.evaluate(() => {
      const b = [...document.querySelectorAll(".mahead-r button.iconbtn")].pop();
      if (!b) return false; b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
    });
    const zurueck = await abwarten(page, () => {
      const nav = !!document.querySelector(".side-nav");
      const ma = !!document.querySelector(".maapp");
      const pw = !!document.querySelector("input[type=password]");
      return (nav && !ma) || pw ? { nav, ma, passwortfeld: pw } : null;
    }, null, 20);

    const lu = { gewaehlt: ziel, angefragt: gewollt, namen_im_menue: namen.length, ansicht,
      antraege_gesperrt: antraege, quittung, austritt: { geklickt: raus, zurueck } };
    if (!raus || !zurueck) {
      return { statut: "FAIL", lu, grund: "la vue empruntee ne s est pas refermee : aucune barre laterale relue en 20 s apres le clic sur la sortie (.mahead-r .iconbtn)" };
    }
    if (zurueck.passwortfeld) {
      return { statut: "FAIL", lu, grund: "la sortie de la vue empruntee a rendu un formulaire de mot de passe : elle DECONNECTE au lieu de rendre la main a la Disposition (n°297, maAnsichtAustritt)" };
    }
    if (!ansicht.nurlesen_band) {
      return { statut: "FAIL", lu, grund: "la vue empruntee ne porte pas le bandeau « 👁 Nur-Ansicht » (.ma-nurlesen) : le mot qui dit pourquoi les commandes sont inertes manque (n°303, MA_ANSICHT_SPERRWORT)" };
    }
    if (!ansicht.sprache_gesperrt) {
      return { statut: "FAIL", lu, grund: "le selecteur de langue de la vue empruntee (select.ma-lang) n est pas ferme : une commande ecrit encore au nom du salarie (maAnsichtSchreibrecht(true).darfSchreiben doit etre faux)" };
    }
    if (antraege.da && antraege.zu === false) {
      return { statut: "FAIL", lu, grund: "le bouton « Sonstiger Antrag » ([data-testid=antrag-sonstige]) est ARME dans la vue empruntee : la fiche nomme les Anträge parmi les commandes desarmees, et deux des huit portes touchent de l argent (Vorschuss, Kraftstoff)" };
    }
    if (quittung.messbar && quittung.signaturknoepfe > 0) {
      return { statut: "FAIL", lu, grund: `la vue empruntee offre ${quittung.signaturknoepfe} bouton(s) de signature sur le Schwarzes Brett (.ma-an-f .linkbtn) alors que ${quittung.anschlaege} annonce(s) sont affichees : maAnsichtLesequittung(true).quittiert n est pas faux — des yeux etrangers peuvent signer « il l a lu » (n°302), et c est le MEME drapeau qui marque les messages non lus au passage sur le segment « Disposition »` };
    }
    if (!quittung.glocke_unveraendert) {
      return { statut: "FAIL", lu, grund: `ouvrir les onglets de la vue empruntee a change la cloche du chat du salarie : elle est passee de ${quittung.glocke_vorher} a ${quittung.glocke_nachher}, alors qu aucun geste d ecriture n a ete pose (n°302)` };
    }
    if (!antraege.da) {
      return { statut: "BLOCKED", lu, grund: "le second temoin d inertie n a pas pu etre lu : l onglet « Anträge » de cet homme ne rend pas [data-testid=antrag-sonstige] en 20 s. Le bandeau et le selecteur de langue, eux, sont relus corrects" };
    }
    if (!quittung.messbar) {
      return { statut: "BLOCKED", lu, grund: `le n°302 n est pas mesurable sur cet homme : ${quittung.grund}. Le seul autre chemin qui porte ce drapeau est le segment « Disposition » du chat, et il ECRIT — il marquerait « lus » les messages non lus d un salarie de la campagne, sans retour possible (grep « maAnsichtLesequittung » dans src/legacy/App.jsx : le meme drapeau commande l effet qui marque les messages au passage sur le segment « dispo »). Ce lot n y va pas : il faut un compte de sonde portant une annonce, ou un homme fabrique par la recette` };
    }
    return { statut: "PASS", lu };
  },

  // ============================================================
  //  S50 · Kosten-Zuordnung / Kostenmodell : lire et corriger la repartition.
  //
  //   A. le Kostenmodell d une categorie VIDE sur l annee : on change, on relit,
  //      on remet au standard — les deux boites que la fiche nomme sont
  //      ouvertes et confirmees, et le reglage ressort tel qu il est entre (ce
  //      qui NE revient pas : deux lignes de Verlauf et le tampon d herkunft
  //      pose sur `einstellungen`) ;
  //   B. la file des Vorschläge est LUE, jamais tranchee : trancher une carte
  //      trouvee collerait un montant sur la Baustelle d un chantier de la
  //      campagne, et « Zurücksetzen » detruirait l auteur et la date de la
  //      decision d un autre. Le geste rend donc BLOCKED en nommant ce qui
  //      manque : une Kostenposition fabriquee par la recette.
  // ============================================================
  "chefin-kosten-zuordnung": async (page, o) => {
    await zurDisposition(page);

    // 24.09.2026 — LA SEQUENCE FINALE (JOSAN_V10_SCHLUSSSEQUENZ=spielen).
    // Dans la fenetre photo A → restauration de A, les deux refus de ce geste
    // tombent : `state:statistik` (kostenmodell ET zuordnungen) est dans
    // STATE_KEYS, donc la restauration rend la Rentabilität de la campagne.
    // A se joue alors sur une categorie REELLE (qui porte des positions), et
    // B tranche un Vorschlag du monde (voir `kostenVorschlagImFenster`, en fin
    // de fichier). La garde d hote passe AVANT tout clic.
    const fensterWache = SCHLUSS_PHASE === "spielen" ? stagingWache(page) : null;
    if (fensterWache && !fensterWache.ok) {
      return { statut: "BLOCKED", lu: { schluss: { phase: SCHLUSS_PHASE, wache: fensterWache } },
        grund: `chefin-kosten-zuordnung · SEQUENCE FINALE REFUSEE, RIEN N A ETE TOUCHE : ${fensterWache.grund}` };
    }
    const imFenster = !!(fensterWache && fensterWache.ok);

    // La periode AVANT tout : un montant lu sur « Tag » ou « Woche » ne dit
    // rien de ce que le reglage va deplacer, qui porte sur tous les temps.
    const per = await periodeAufJahr(page, o);
    if (!per.ok) return { statut: "BLOCKED", lu: { periode: per }, grund: `la periode n a pas pu etre posee sur « Jahr » : ${per.grund}. Sans elle, « 0,00 € » ne protege aucune Baustelle` };

    const nav = await zumBereich(page, o, "STATISTIK", "Kosten-Zuordnung", "statzuord");
    if (!nav.ok) return { statut: "BLOCKED", lu: { periode: per, nav }, grund: `ecran Kosten-Zuordnung (statzuord) non atteint : ${nav.grund}` };
    // 40 s : StatistikBereich arrive par un morceau a la demande, et `st.laedt`
    // rend d abord un `.skel-karte` a la place de l ecran (grep « st.laedt »
    // dans src/modules/statistik/components/StatistikBereich.jsx).
    const bereit = await abwarten(page, () => (document.querySelector(".ki-zeile") || document.querySelector("section.sec .kf-liste") ? { da: true } : null), null, 40);
    if (!bereit) {
      const skel = await page.evaluate(() => !!document.querySelector(".skel-karte, .skel-lade"));
      return { statut: "BLOCKED", lu: { periode: per, nav }, grund: `l ecran statzuord est actif mais ne rend ni ligne d inventaire (.ki-zeile) ni liste de cartes en 40 s${skel ? " — le squelette de chargement y est encore" : ""}` };
    }
    // LA PERIODE SE RELIT ICI, SUR CET ECRAN-CI. `statzuord` n a pas de barre :
    // la seule trace visible de la periode est la pastille de l inventaire
    // (KostenInventar.jsx l.250-251), et c est le composant lui-meme qui
    // l ecrit a partir du `periode` dont il se sert pour filtrer. Lire la
    // memoire de l onglet ne prouverait rien : elle reste vide tant que
    // personne n a change de periode (voir periodeMerkLesen).
    let periodeHier = await periodeAmSchirm(page);
    let nachbesserung = null;
    if (periodeHier.periode !== "jahr") {
      // La pastille contredit ce que la memoire laissait croire : on va POSER
      // la periode la ou la barre existe, puis on revient. Une seule fois — un
      // second desaccord n est plus un instrument mal regle.
      nachbesserung = await periodeAufJahr(page, o);
      if (nachbesserung.ok) {
        // 23.09.2026 — ON NE RELIT LA PERIODE QUE SI ON EST REVENU. Le retour
        // etait tente, son echec ignore, et la periode relue quand meme : sur
        // rentab, ou la barre porte « on » sur le quatrieme bouton, la porte
        // PASSAIT, puis l inventaire ne rendait aucune .ki-zeile et le lot
        // rendait « KostenInventar n est pas monte sur cet ecran » — un motif
        // qui accuse l application d un defaut dont la vraie cause est une
        // navigation de retour ratee.
        const zurueck = await zumBereich(page, o, "STATISTIK", "Kosten-Zuordnung", "statzuord");
        if (!zurueck.ok) {
          return { statut: "BLOCKED", lu: { periode: { ...per, nachbesserung, zurueck } },
            grund: `la periode a ete reposee sur « Jahr » depuis rentab, mais le retour vers l ecran « Kosten-Zuordnung » (statzuord) a echoue : ${zurueck.grund || "sans motif"}. On ne juge pas la periode d un ecran sur la barre d un autre.` };
        }
        await abwarten(page, () => (document.querySelector(".ki-zeile") || document.querySelector("section.sec .kf-liste") ? { da: true } : null), null, 40);
        periodeHier = await periodeAmSchirm(page);
      }
    }
    if (periodeHier.periode !== "jahr") {
      // 23.09.2026 — QUAND L ECRAN NE PORTE AUCUN MARQUEUR, CE N EST PAS LA
      // PERIODE QUI MANQUE, C EST L INVENTAIRE. La pastille de periode est
      // ecrite PAR KostenInventar : la ou il n est pas monte, il n y a pas de
      // pastille a lire, et accuser la periode ferait porter le rouge au
      // mauvais fait. Les deux cas se separent par le compte des `.ki-zeile`.
      const kiZeilen = await page.evaluate(() => document.querySelectorAll(".ki-zeile").length);
      const ohneMarke = periodeHier.periode === null && !kiZeilen;
      const reparaturHinweis = nachbesserung && !nachbesserung.ok ? `, et poser « Jahr » depuis rentab a echoue : ${nachbesserung.grund}` : "";
      return { statut: "BLOCKED", lu: { periode: { ...per, auf_statzuord: periodeHier, nachbesserung }, ki_zeilen: kiZeilen },
        grund: ohneMarke
          ? `l ecran statzuord est actif mais ne rend AUCUNE ligne d inventaire (.ki-zeile = 0), donc aucune pastille de periode — c est KostenInventar lui-meme qui l ecrit (grep « periodenTitel » dans src/modules/statistik/components/KostenInventar.jsx)${reparaturHinweis}. La periode n est pas en cause : il n y a rien a lire sur cet ecran`
          : `l ecran statzuord porte la periode « ${periodeHier.periode || "aucune"} » (${periodeHier.quelle} : ${periodeHier.roh}) et non « jahr »${reparaturHinweis} : les montants de l inventaire ne couvrent pas les quatorze jours de la campagne, aucune ligne ne peut etre declaree sans risque` };
    }

    const lu = { periode: { ...per, auf_statzuord: periodeHier, nachbesserung }, nav: nav.wie, kostenmodell: null, zuordnung: null };

    // ---------- A. LE KOSTENMODELL D UNE CATEGORIE ----------
    const inventar0 = await inventarLesen(page);
    const angepasst0 = await angepasstLesen(page);
    lu.kostenmodell = { zeilen: inventar0.length, angepasst_vorher: angepasst0, kopf: (await zuordnungLesen(page)).kopf };
    if (!inventar0.length) {
      return { statut: "BLOCKED", lu, grund: "l inventaire des couts ne rend aucune ligne (.ki-zeile) : KostenInventar n est pas monte sur cet ecran" };
    }
    const offenZumStellen = inventar0.filter((z) => z.wirkung && !z.gesperrt);
    if (!offenZumStellen.length) {
      lu.kostenmodell.beispiel = inventar0[0];
      return { statut: "BLOCKED", lu, grund: "tous les selecteurs .ki-wahl de l inventaire sont fermes : darfSchreiben(\"kosten\", chefin, schreibRechte) a dit non, alors que SCHREIB_BEREICHE.kosten nomme chefin" };
    }
    // LA SEULE LIGNE QU ON A LE DROIT DE TOUCHER : deja au standard (la
    // remettre au standard la rend a son etat d avant), VIDE sur l annee
    // affichee (aucune position, donc aucun euro a deplacer) et sans position a
    // regle propre. `betrag === 0` seul ne suffisait pas : il ne parle que de
    // la periode affichee, alors que le reglage porte sur tous les temps.
    //
    // ET ELLE DOIT AVOIR UN NOM LU. `kategorie` vient de `innerText` sur
    // `.ki-kat b`, qui rend « » des que l element n est pas rendu : une ligne
    // sans libelle n est pas une categorie anonyme (grep « const katLabel »
    // dans KostenInventar.jsx : le repli rend toujours un mot pour une clef non
    // vide), c est une LECTURE RATEE. La retenir ferait poser un reglage sur
    // une ligne que la recette ne sait pas nommer — et ni le rapport ni la
    // remise en etat ne pourraient la designer ensuite.
    const ohneLabel = inventar0.filter((z) => !z.kategorie).length;
    const zeileLeer = offenZumStellen.find((z) => z.kategorie && z.standard && z.leer && zahl(z.betrag) === 0 && !z.eigene_regel) || null;
    // SEQUENCE FINALE : sans categorie vide, une categorie REELLE — au
    // standard, sans regle propre, avec une Wirkung sans cible a offrir — et,
    // parmi elles, celle qui porte le PLUS PETIT montant sur l annee : la
    // Rentabilität de la campagne bouge (c est ce que la fenetre permet), le
    // moins possible pendant les minutes de la mesure.
    const zeileFenster = !zeileLeer && imFenster ? fensterZeileWaehlen(offenZumStellen, zahl) : null;
    const zeile = zeileLeer || zeileFenster;
    if (zeileFenster) {
      lu.kostenmodell.schluss = { phase: SCHLUSS_PHASE, kategorie_real: zeileFenster.kategorie, positionen: zeileFenster.positionen, betrag: zeileFenster.betrag,
        eigene_regel: zeileFenster.eigene_regel_anzahl, folgen_dem_reglage: Math.max(0, zeileFenster.positionen_anzahl - zeileFenster.eigene_regel_anzahl),
        warum: "aucune categorie n est a la fois au standard ET vide sur l annee : dans la fenetre, une categorie qui porte des positions est reglee puis rendue au standard ; ses positions rebasculent le temps de la mesure, et la restauration de la photo A rend state:statistik tel quel" };
    }
    if (!zeile) {
      lu.kostenmodell.kandidaten = offenZumStellen.map((z) => ({ kategorie: z.kategorie, wirkung: z.wirkung, standard: z.standard, leer: z.leer, betrag: z.betrag,
        eigene_regel: z.eigene_regel, eigene_regel_anzahl: z.eigene_regel_anzahl, positionen_anzahl: z.positionen_anzahl }));
      lu.kostenmodell.zeilen_ohne_label = ohneLabel;
      return { statut: "BLOCKED", lu,
        grund: `${ohneLabel ? `${ohneLabel} ligne(s) de l inventaire ne rendent aucun libelle (.ki-kat b vide) et sont ecartees d office : ce lot ne regle pas une categorie qu il ne sait pas nommer. ` : ""}aucune categorie de l inventaire n est a la fois au standard ET vide sur l annee (sous-ligne sans chiffre, 0,00 €, sans position a regle propre). Regler une categorie qui porte des positions rebascule TOUTES ses positions, toutes dates confondues (grep « kostenmodell: { ...(S.einstellungen.kostenmodell » dans src/modules/statistik/repository.js) : la Rentabilität de chantiers de la campagne changerait le temps de la mesure, et le verrou du mois clos ne l arreterait pas — il est inerte hors periode « monat » (grep « const monat = periode === » dans src/modules/statistik/components/KostenInventar.jsx : le « monat » passe a monatsWache vaut null partout ailleurs)` };
    }
    // « direkt » et « aufteilen » reclament une cible (A-Nr. ou Baustelle) :
    // on regle sur une clef pauschale, qui ne demande rien.
    const neu = zeile.optionen.find((w) => w !== zeile.wirkung && !["direkt", "aufteilen"].includes(w));
    if (!neu) {
      return { statut: "BLOCKED", lu, grund: `la ligne « ${zeile.kategorie} » n offre aucune autre Wirkung sans cible dans son selecteur (${zeile.optionen.join(", ")})` };
    }
    lu.kostenmodell.ziel = { kategorie: zeile.kategorie, betrag: zeile.betrag, positionen: zeile.positionen, von: zeile.wirkung, nach: neu };
    // LA PORTEE EXACTE DE LA PREUVE DE VACUITE, rapportee au lieu d etre
    // sous-entendue : « aucune position » vaut pour l annee que la pastille de
    // l inventaire affiche, pas pour tous les temps. Voir l en-tete, 2.A.
    lu.kostenmodell.leer_geprueft_fuer = { periode: periodeHier.periode, fenster: periodeHier.roh, quelle: periodeHier.quelle,
      vorbehalt: "l ecran ne sait pas montrer « tout le temps » : des positions d une AUTRE annee ne se voient pas ici et seraient rebasculees le temps de la mesure (la valeur, elle, revient — le retour efface la clef)" };

    // LE LIBELLE DOIT DESIGNER UNE SEULE LIGNE. C est lui, et lui seul, qui
    // vise le geste d ecriture ET la remise en etat : deux lignes du meme mot
    // et la recette reglerait l une pour remettre l autre au standard. Le cas
    // est rare mais possible — `katLabel` retombe sur la clef debarrassee de
    // ses soulignes (grep « const katLabel » dans KostenInventar.jsx), donc
    // une position ancienne portant « Material » et la clef « material »
    // s ecriraient pareil. On le constate AVANT de toucher quoi que ce soit.
    const gleichnamig = inventar0.filter((z) => z.kategorie === zeile.kategorie).length;
    if (gleichnamig !== 1) {
      lu.kostenmodell.gleichnamige_zeilen = gleichnamig;
      return { statut: "BLOCKED", lu,
        grund: `${gleichnamig} lignes de l inventaire portent le libelle « ${zeile.kategorie} » : ce lot vise ses ecritures par le libelle (le rang bouge, l ordre venant d un Set de clefs — grep « export function kostenInventar » dans src/modules/statistik/logic.js), et un libelle partage ne designe rien. Rien n a ete pose` };
    }

    // ----- LECON G : LA PORTE DE RETOUR, CONSTATEE AVANT DE POSER -----
    // Ici elle ne peut pas se VOIR a l avance : le bouton « ↺ Standard » n est
    // rendu qu une fois la categorie sortie du standard (`{!z.istStandard &&
    // darf && <button className="wchip ki-reset" …>}`). Ce qui se constate,
    // c est qu elle n est pas une porte en DEUX TEMPS :
    //  · MEME DROIT des deux cotes — le `<select>` porte `disabled={busy ||
    //    !darf}` et le bouton ↺ est rendu sous ce meme `darf`, qui vaut
    //    `darfSchreiben("kosten", drole, schreibRechte)` (grep « ki-wahl »,
    //    « ki-reset » et « const darf » dans
    //    src/modules/statistik/components/KostenInventar.jsx). Le selecteur
    //    ouvert que ce lot vient de relire prouve donc aussi le retour ;
    //  · MEME SERRURE DE MOIS — `setzen` et `zuruecksetzen` appellent chacun
    //    `monatsWache(monat …)` avec le MEME `monat` (grep « monatsWache »
    //    dans src/modules/statistik/repository.js), et ce `monat` ne vaut
    //    quelque chose que sur la periode « monat » (grep « const monat =
    //    periode === » dans KostenInventar.jsx). Sur « Jahr » il est nul : le
    //    verrou du Monatsabschluss est inerte DANS LES DEUX SENS. Aucun des
    //    deux gestes ne peut donc se faire refuser par un mois clos pendant
    //    que l autre passerait — le piege du 17.09 n existe pas ici.
    lu.kostenmodell.rueckweg = {
      gleiches_recht: "select .ki-wahl et bouton .ki-reset sous le meme darfSchreiben(\"kosten\", …)",
      gleiche_monatswache: "setzen et zuruecksetzen appellent monatsWache(monat) ; monat est nul hors periode « monat », donc inerte sur « Jahr »",
      sichtbar_vor_le_geste: false,
    };

    // ----- CE QUE CE GESTE LAISSE DANS LE MONDE, ET QUI N EN SORT PAS -----
    // Il est joue en connaissance de cause, et le dossier le PORTE au lieu de
    // le taire : le pupitre doit pouvoir lire la trace sans relire le code.
    // La VALEUR revient (le retour au standard efface la clef) ; deux choses
    // restent : les lignes de Verlauf, et le tampon d origine sur
    // `statistik.einstellungen`. Voir l en-tete du fichier pour le pourquoi.
    lu.kostenmodell.weltspur = {
      verlauf: "2 lignes ajoutees au Verlauf, une par geste : « kostenmodell_gesetzt » a l aller, « kostenmodell_zurueckgesetzt » au retour (les deux se greppent dans src/modules/statistik/repository.js, chacune dans son logEreignis). Qui relit la trace doit chercher LES DEUX : une seule des deux ancres n en montre que la moitie",
      // 23.09.2026 — LE MOTIF OBLIGATOIRE EST UN GAIN POUR LE PUPITRE. Le
      // retour au standard exige desormais un Grund, et ce texte voyage
      // jusqu a la porte (`zuruecksetzen({ …, grund: a.text })`). La recette y
      // ecrit sa marque : la ligne de Verlauf se reconnait donc a l oeil, et
      // au tour suivant elle distingue SON propre geste de celui d un humain.
      marke: `le motif ecrit dans la boite « Auf Standard zurücksetzen? » porte « ${boxNotiz("chefin-kosten-zuordnung", `↺ Standard · ${zeile.kategorie} (retour du reglage ${neu})`)} » : c est par ce texte que la ligne de Verlauf de la sonde se distingue d un retour pose par un humain`,
      herkunft_stempel: "statistik.einstellungen porte desormais le nom de la sonde et l heure du jour — zugeordnetVon / zugeordnetAm (grep « export function herkunftFelder » dans src/lib/herkunft.js) ; le nom d avant n est pas recuperable et aucune porte ne le repose",
      wert: "le Kostenmodell de la categorie revient exactement a son etat d avant : la clef est effacee, pas reecrite (grep « delete modell[kategorie] » dans repository.js)",
      // 23.09.2026 — L ANCRE ETAIT MORTE. Ce champ citait « setKostenmodell »,
      // qui ne se greppe nulle part (0 occurrence dans src/). Une ancre
      // introuvable ne vaut pas mieux qu un numero de ligne, et c est
      // precisement le champ qui avoue l ecrasement au pupitre : il doit
      // pouvoir aller le verifier. Les deux vraies portes sont nommees.
      unvermeidbar: "aucun chemin ne joue la fonction sans ces deux traces : les deux portes de la maison — grep « async kostenmodellSetzen » et « async kostenmodellZuruecksetzen » dans src/modules/statistik/repository.js — etalent chacune « ...herkunftFelder(akteur) » dans l objet einstellungen et appellent logEreignis, sans aucune condition",
      was_der_stempel_zeigt: "aucun ecran ne le relit : « grep -rn einstellungen.zugeordnetVon src/ » rend zero, et herkunftText n est jamais appele sur einstellungen. Le tampon ne porte donc aucun fait metier visible — il reste un ecrasement, et c est au pupitre de l accepter",
    };

    // Le corps de la partie A rend un verdict OU rien ; quoi qu il rende, la
    // sortie de secours ci-dessous reessaie le retour au standard. C est la
    // seule facon de tenir la promesse sur TOUS les chemins, FAIL compris.
    let geaendert = false;
    // 23.09.2026 — CE QUI COMMANDE LA REMISE EN ETAT, C EST LA CONFIRMATION,
    // PAS LA RELECTURE. `geaendert` ne passait a vrai qu une fois le bouton ↺
    // relu, si bien qu une ecriture CONFIRMEE mais encore en file (lecon B :
    // huit profils ecrivent en meme temps, le magasin serialise par clef, une
    // ecriture met une a trois minutes) laissait le lot sortir SANS retenter
    // le retour : la categorie serait restee hors standard dans le monde de la
    // campagne, et le rapport aurait dit « rien n a ete pris ». Des que la
    // boite est confirmee, le retour est du, meme si l ecran n a encore rien
    // montre.
    let bestaetigt = false;
    let verdikt = null;
    {
      // La ligne est retrouvee par son LIBELLE (voir standardWiederherstellen) :
      // un rang qui glisse ferait poser ce reglage sur une AUTRE categorie,
      // c est-a-dire une ecriture sur un objet que la recette n a pas choisi.
      let gestellt = await page.evaluate((a) => {
        const nn = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const alle = [...document.querySelectorAll(".ki-zeile")];
        const lab = (z) => nn((z.querySelector(".ki-kat b") || {}).innerText);
        const kat = nn(a.kat);
        const treffer = kat ? alle.filter((x) => lab(x) === kat) : [];
        const z = treffer.length === 1 ? treffer[0] : null;
        if (!z) return { ok: false, grund: `la ligne n est plus visable par son libelle entre sa lecture et le geste (${treffer.length} ligne(s) de ce libelle sur ${alle.length} lues ; il en faut exactement une). Rien n a ete pose` };
        const sel = z.querySelector("select.ki-wahl");
        // Audit lot 1 : sur la JosanWahl, la ligne recoit un repere et le
        // choix se fait hors de cet appel, par waehlen().
        const jw = sel ? null : z.querySelector(".jw-knopf");
        if (jw) {
          if (jw.disabled) return { ok: false, grund: "la liste .ki-wahl s est fermee entre la lecture et le geste" };
          document.querySelectorAll("[data-be-ziel=\"ki-zeile\"]").forEach((x) => x.removeAttribute("data-be-ziel"));
          z.setAttribute("data-be-ziel", "ki-zeile");
          return { ok: true, hauswahl: true };
        }
        if (!sel || sel.disabled) return { ok: false, grund: sel ? "le selecteur .ki-wahl s est ferme entre la lecture et le geste" : "la ligne ne porte plus de selecteur .ki-wahl" };
        sel.scrollIntoView({ block: "center", behavior: "instant" });
        const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set;
        setter.call(sel, a.w);
        sel.dispatchEvent(new Event("change", { bubbles: true }));
        return { ok: true };
      }, { kat: zeile.kategorie, w: neu });
      if (gestellt.ok && gestellt.hauswahl) {
        // Le choix ouvre la boite de confirmation (`aendern`) : le bouton ne
        // montre la nouvelle Wirkung qu apres elle. Un clic parti sur la bonne
        // ligne de la feuille vaut donc pose ; le FAIT se juge plus bas.
        const r = await waehlen(page, null, { innerhalb: "[data-be-ziel=\"ki-zeile\"]", index: 0 }, KOSTEN_WIRKUNG.indexOf(neu), { marke: "ki-wahl" });
        const geklickt = r.ok ? r.text : r.gewollt;
        gestellt = geklickt && wirkungVonText(geklickt) === neu
          ? { ok: true, hauswahl: true, text: geklickt }
          : { ok: false, grund: r.grund || `la ligne choisie (« ${geklickt} ») n est pas « ${neu} »` };
      }
      if (!gestellt.ok) {
        verdikt = { statut: "FAIL", grund: `le selecteur .ki-wahl de « ${zeile.kategorie} » n a pas accepte la valeur ${neu} : ${gestellt.grund}` };
      } else {
        // DES QUE LE `change` EST PARTI, LE RETOUR EST DU. Le pose au moment de
        // la confirmation aurait laisse un trou : si la boite n ouvrait PAS et
        // que la maison ecrivait quand meme — le defaut que cette partie A
        // cherche justement — la categorie serait restee hors standard sans que
        // personne ne retente rien. La remise en etat ne coute rien quand il n y
        // a rien a remettre : elle relit, ne voit pas de bouton ↺, et le dit.
        bestaetigt = true;
      }

      if (!verdikt) {
        // La boite « Kostenmodell ändern? » ne demande aujourd hui aucun
        // motif (KostenInventar.jsx, `aendern` : pas d `eingabe`). On lui
        // tend quand meme la marque du lot : le jour ou elle gagne un champ,
        // la recette n a rien a reapprendre, et le helper n ecrit que dans un
        // champ qui existe.
        const boite1 = await frageBestaetigen(page, boxNotiz("chefin-kosten-zuordnung", `Kostenmodell ${zeile.kategorie} → ${neu}`));
        lu.kostenmodell.aendern = { boite: boite1.boite, valide: boite1.valide };
        if (!boite1.boite) {
          verdikt = { statut: "FAIL", grund: "changer le Kostenmodell d une categorie n a ouvert AUCUNE boite « Kostenmodell ändern? » : le seul select de l app qui deplace de l argent au onChange ne demande plus rien (KostenInventar.jsx, aendern)" };
        } else if (!boite1.valide) {
          verdikt = { statut: "FAIL", grund: `la boite « Kostenmodell ändern? » s est ouverte et n a pas pu etre confirmee : ${boite1.grund}` };
        }
      }

      if (!verdikt) {
        // LA PREUVE DU CHANGEMENT N EST PAS LA VALEUR DU `<select>` : c est la
        // sonde qui l a posee, et KostenInventar la repose lui-meme sur le
        // champ en cas de refus — deux fois, au « non » de la boite et au refus
        // de la porte (grep « if (feld) feld.value = gestellt » dans
        // src/modules/statistik/components/KostenInventar.jsx : deux
        // occurrences). Ce que React seul peut rendre,
        // c est le bouton « ↺ Standard » (il n existe que si `!istStandard`)
        // et le compte de la pastille `.wchip.gold`.
        // LECON B — UNE ECRITURE MET UNE A TROIS MINUTES. On attend d abord que
        // la page ait VIDE sa file (`window.__josanInFlight`), puis on relit ;
        // 25 s de guet seules faisaient un faux rouge sur une ecriture encore
        // en vol, et surtout laissaient partir le lot en croyant que rien
        // n avait ete pris.
        const fluss = await schreibungenAbwarten(page, 240);
        lu.kostenmodell.schreibfluss = fluss;
        const nachAenderung = await abwarten(page, (a) => {
          const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
          const alle = [...document.querySelectorAll(".ki-zeile")];
          const lab = (z) => n((z.querySelector(".ki-kat b") || {}).innerText);
          const kat = n(a.kat);
          const treffer = kat ? alle.filter((x) => lab(x) === kat) : [];
          const z = treffer.length === 1 ? treffer[0] : null;
          if (!z || !z.querySelector("button.ki-reset")) return null;
          const sel = z.querySelector("select.ki-wahl");
          const jw = sel ? null : z.querySelector(".jw-knopf .jw-wert");   // audit lot 1 : le libelle de la maison
          return { wirkung: sel ? sel.value : (jw ? n(jw.innerText) : null), reset_da: true, ergebnis: n((z.querySelector(".ki-wirkt-t") || {}).innerText) };
        }, { kat: zeile.kategorie }, 60);
        if (!nachAenderung) {
          const t = await toastsLesen(page);
          lu.kostenmodell.toasts = t;
          const refus = t.find((x) => x.typ === "err");
          verdikt = { statut: refus ? "BLOCKED" : "FAIL",
            grund: refus ? `la porte a refuse le reglage du Kostenmodell : « ${refus.text} »` : `la categorie « ${zeile.kategorie} » a ete confirmee a ${neu} et aucun bouton « ↺ Standard » (.ki-reset) n est apparu — file d ecritures ${fluss.ok ? "vidée" : `encore chargee (${fluss.inFlight} en vol au cap de ${fluss.sekunden} s)`}, puis 60 s de guet : l ecran ne dit pas qu elle s ecarte du standard. Si le magasin a pris le reglage malgre tout, la categorie « ${zeile.kategorie} » est A REMETTRE A LA MAIN sur Statistik › Kosten-Zuordnung (bouton « ↺ Standard » de sa ligne) ; la remise en etat est retentee ci-dessous et son resultat est dans lu.kostenmodell.endkontrolle` };
        } else {
          geaendert = true;
          lu.kostenmodell.nach_aenderung = nachAenderung;
          const angepasst1 = await angepasstLesen(page);
          lu.kostenmodell.angepasst_nach_aenderung = angepasst1;
          if (angepasst0 != null && angepasst1 !== angepasst0 + 1) {
            verdikt = { statut: "FAIL", grund: `la pastille « angepasst » de l inventaire comptait ${angepasst0} categorie(s) hors standard et en compte ${angepasst1} apres le reglage, au lieu de ${angepasst0 + 1} : l ecran et le magasin ne disent pas la meme chose` };
          }
        }
      }

      if (!verdikt && geaendert) {
        // Le retour au standard, c est-a-dire la SECONDE boite de la fiche.
        const resetGeklickt = await page.evaluate((a) => {
          const nn = (s) => String(s || "").replace(/\s+/g, " ").trim();
          const alle = [...document.querySelectorAll(".ki-zeile")];
          const lab = (z) => nn((z.querySelector(".ki-kat b") || {}).innerText);
          const kat = nn(a.kat);
          const treffer = kat ? alle.filter((x) => lab(x) === kat) : [];
          const z = treffer.length === 1 ? treffer[0] : null;
          const b = z && z.querySelector("button.ki-reset");
          if (!b || b.disabled) return false;
          b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
        }, { kat: zeile.kategorie });
        if (!resetGeklickt) {
          verdikt = { statut: "FAIL", grund: "le bouton « ↺ Standard » (.ki-reset) etait relu et n a pas pu etre clique" };
        } else {
          // ICI LE MOTIF EST OBLIGATOIRE (KostenInventar.jsx, `aufStandard` :
          // `eingabe: { label: tt("Grund (Pflicht)"), pflicht: true }`, et le
          // texte part a `zuruecksetzen({ …, grund: a.text })`). Le bouton
          // reste ferme tant que le champ est vide : la marque du lot est donc
          // la condition du geste, et elle reste ensuite dans le Verlauf.
          const boite2 = await frageBestaetigen(page, boxNotiz("chefin-kosten-zuordnung", `↺ Standard · ${zeile.kategorie} (retour du reglage ${neu})`));
          lu.kostenmodell.zuruecksetzen = { boite: boite2.boite, valide: boite2.valide };
          if (!boite2.boite || !boite2.valide) {
            verdikt = { statut: "FAIL", grund: `la boite « Auf Standard zurücksetzen? » n a pas pu etre confirmee : ${boite2.grund || "aucune boite ouverte"}` };
          } else {
            // LE RETOUR SE PROUVE PAR LA DISPARITION DU BOUTON, pas par la
            // valeur du `<select>`.
            // Meme lecon B qu a l aller : on laisse la file se vider avant de
            // juger, sinon on declare « le magasin garde le reglage » d une
            // ecriture qui est simplement en train de partir.
            const flussZurueck = await schreibungenAbwarten(page, 240);
            lu.kostenmodell.schreibfluss_zurueck = flussZurueck;
            const nachReset = await abwarten(page, (a) => {
              const nn = (s) => String(s || "").replace(/\s+/g, " ").trim();
              const alle = [...document.querySelectorAll(".ki-zeile")];
              const lab = (z) => nn((z.querySelector(".ki-kat b") || {}).innerText);
              const kat = nn(a.kat);
              const treffer = kat ? alle.filter((x) => lab(x) === kat) : [];
              // Une ligne qu on ne sait plus viser n est PAS une ligne revenue
              // au standard : on rend `null`, on continue a guetter, et au cap
              // c est FAIL — jamais un vert paye par une lecture ratee.
              const z = treffer.length === 1 ? treffer[0] : null;
              if (!z || z.querySelector("button.ki-reset")) return null;
              const sel = z.querySelector("select.ki-wahl");
              const jw = sel ? null : z.querySelector(".jw-knopf .jw-wert");   // audit lot 1
              return { reset_da: false, wirkung: sel ? sel.value : (jw ? n(jw.innerText) : null) };
            }, { kat: zeile.kategorie }, 60);
            if (!nachReset) {
              lu.kostenmodell.toasts = await toastsLesen(page);
              verdikt = { statut: "FAIL", grund: `« ${zeile.kategorie} » porte encore son bouton « ↺ Standard » apres la confirmation (file d ecritures ${flussZurueck.ok ? "vidée" : `encore chargee, ${flussZurueck.inFlight} en vol`}, puis 60 s de guet) : le magasin garde le reglage pose par la sonde` };
            } else {
              geaendert = false;
              lu.kostenmodell.nach_reset = nachReset;
              const angepasst2 = await angepasstLesen(page);
              lu.kostenmodell.angepasst_nachher = angepasst2;
              if (angepasst0 != null && angepasst2 !== angepasst0) {
                verdikt = { statut: "FAIL", grund: `la pastille « angepasst » comptait ${angepasst0} categorie(s) hors standard avant la mesure et en compte ${angepasst2} apres le retour au standard : le lot laisse un reglage derriere lui` };
              }
            }
          }
        }
      }
    }
    // SORTIE DE SECOURS ET CONTROLE FINAL — sur TOUS les chemins, FAIL et
    // BLOCKED compris, et des que la boite a ete CONFIRMEE : une ecriture
    // confirmee peut n avoir pas encore paru a l ecran (lecon B), et c est
    // justement ce cas-la qui laissait autrefois la categorie hors standard
    // sans que personne ne retente rien.
    if (bestaetigt) {
      await schreibungenAbwarten(page, 240);
      const heil = await standardWiederherstellen(page, zeile.kategorie);
      // Le controle final est rendu dans tous les cas ; il ne prend le nom de
      // « notreparatur » que s il a eu quelque chose a reparer.
      lu.kostenmodell.endkontrolle = heil;
      if (heil.noetig) lu.kostenmodell.notreparatur = heil;
      lu.kostenmodell.angepasst_nachher = await angepasstLesen(page);
      // LECON H — UNE REMISE EN ETAT RATEE NE SE COMMENTE PAS, ELLE SE JUGE.
      // Un statut vert (ou meme un BLOCKED) assorti d un avertissement
      // laisserait le monde ampute et le dossier tranquille. Un doute compte
      // pour un echec : si l ecran ne peut plus dire que la categorie est
      // revenue au standard, c est FAIL, et le motif NOMME l objet reste
      // casse, sa valeur d origine, et le geste qui le repare a la main.
      if (!heil.ok) {
        const vorher = verdikt ? ` Le defaut qui a mene la : ${verdikt.grund}` : "";
        verdikt = { statut: "FAIL",
          grund: `LA REMISE EN ETAT A ECHOUE. La categorie « ${zeile.kategorie} » a ete sortie du standard par cette sonde (${zeile.wirkung} → ${neu}) et l ecran ne dit pas qu elle y est revenue : ${heil.grund}. A REMETTRE A LA MAIN, sous un compte habilite « kosten » : Statistik › Kosten-Zuordnung, ligne « ${zeile.kategorie} », bouton « ↺ Standard », puis confirmer la boite ; la valeur d origine etait « ${zeile.wirkung} ».${vorher}` };
      }
    }
    if (verdikt) return { statut: verdikt.statut, lu, grund: verdikt.grund };

    // ---------- B. LA FILE DES VORSCHLAEGE : LECTURE SEULE ----------
    const z0 = await zuordnungLesen(page);
    // Une pastille se reconnait a SA classe et un bouton a la sienne, par
    // appartenance a la liste — pas par un motif dans une chaine.
    const grau = z0.offen.filter((c) => (c.chip_klassen || []).includes("grau") && c.knoepfe.some((b) => (b.klassen || []).includes("ok") && !b.zu));
    lu.zuordnung = {
      offen: z0.offen.length,
      erledigt: z0.erledigt.length,
      entscheidbar: grau.length,
      kopf: z0.kopf,
      entscheidung: "non jouee — voir le motif du BLOCKED",
      proben: z0.offen.slice(0, 3).concat(z0.erledigt.slice(0, 3)),
    };
    // SEQUENCE FINALE : B se joue — un Vorschlag du monde est tranche
    // (« Vorschlag annehmen »), et le PASS tombe sur sa carte relue VERTE
    // dans ✅. Aucun retrait : « Zurücksetzen » detruirait `ts` et
    // `herkunftFelder`, la restauration, elle, rend `state:statistik` entier.
    if (imFenster) return kostenVorschlagImFenster(page, lu, z0);
    return { statut: "BLOCKED", lu,
      grund: `aucune position fabriquee par la recette : trancher un Vorschlag trouve dans le monde changerait la Rentabilität d une Baustelle de la campagne. Les deux chemins passent par la meme porte, « zuordnungSetzen » (grep « async zuordnungSetzen » dans src/modules/statistik/repository.js) : « Vorschlag annehmen » y ecrit zuordnungen[kostenId] = {status:"bestaetigt", ts, …herkunftFelder} puis appelle la RPC « kosten_zuordnung_bestaetigen », sans retour ; et « Zurücksetzen » y prend la branche status === "vorschlag", qui fait delete zuordnungen[kostenId] — elle DETRUIT le ts et les herkunftFelder que le Wortlaut 24.07 impose sur toute Zuordnung, et un second clic les recreerait au nom de la sonde. L ecran est relu et rendu dans « lu » : ${z0.offen.length} Vorschlag(s) ouvert(s) dont ${grau.length} decidable(s), ${z0.erledigt.length} decision(s) deja prise(s). Le reglage du Kostenmodell, lui, a ete joue et rendu. Pour jouer la decision il faut une Kostenposition creee par la recette sous une marque qui n appartient qu a elle` };
  },

  // ============================================================
  //  S51 · Rentabilität je Baustelle / Defizit-Analyse : lecture.
  //
  //  Une fonction de LECTURE se joue comme les autres : on va a l ecran, on
  //  relit ce que la fiche annonce, et `lu` porte ce qu on a lu. Deux choses
  //  sont ASSERTEES, pas seulement relevees : que l analyse ouverte porte bien
  //  sur la ligne cliquee, et que le verdict rend le BON des trois etats du
  //  n°46 (neg / warn / pos).
  // ============================================================
  "chefin-rentab-defizit": async (page, o) => {
    await zurDisposition(page);
    const nav = await zumBereich(page, o, "STATISTIK", "Rentabilität je Baustelle", "rentab");
    if (!nav.ok) return { statut: "BLOCKED", lu: { nav }, grund: `ecran Rentabilität je Baustelle (rentab) non atteint : ${nav.grund}` };
    const bereit = await abwarten(page, () => (document.querySelector("table.tbl.st-rent") || document.querySelector(".sec-b .empty") ? { da: true } : null), null, 30);
    if (!bereit) return { statut: "BLOCKED", lu: { nav }, grund: "l ecran rentab est actif mais ne rend ni tableau (table.tbl.st-rent) ni etat vide en 30 s" };

    // La periode se choisit par la PLACE du bouton, jamais par son mot :
    // PERIODEN = [tag, woche, monat, jahr] (grep « export const PERIODEN »
    // dans src/modules/statistik/logic.js). L annee couvre les quatorze jours
    // de la campagne d un seul regard.
    // 23.09 — ET L ETAT SE LIT PAR `classList`, PAS PAR UN MOTIF : `\b` traite
    // le tiret comme une frontiere, donc « seg-on » repondrait « oui ». On
    // attend ensuite que l ECRAN dise « on » au lieu de dormir un temps fixe.
    const perDa = await page.evaluate(() => {
      const b = [...document.querySelectorAll(".st-period .seg button")][3];
      if (!b) return false;
      if (!b.classList.contains("on")) { b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); }
      return true;
    });
    if (perDa) {
      await abwarten(page, () => {
        const kn = [...document.querySelectorAll(".st-period .seg button")];
        return kn.length >= 4 && kn[3].classList.contains("on") ? { da: true } : null;
      }, null, 25);
    }
    // Le tableau se recalcule apres le changement de periode : on laisse le
    // rendu suivre le bouton avant de le photographier.
    await warten(1200);

    const rent = await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const t = document.querySelector("table.tbl.st-rent");
      const per = [...document.querySelectorAll(".st-period .seg button")].find((b) => b.classList.contains("on"));
      const zeitraum = document.querySelector(".st-nav b");
      const hinweise = [...document.querySelectorAll("section.sec .sec-b .hint")].map((h) => n(h.innerText)).filter(Boolean);
      const pausch = document.querySelector(".st-pausch");
      if (!t) return { tabelle: null, periode: per ? n(per.innerText) : null, zeitraum: zeitraum ? n(zeitraum.innerText) : null, hinweise, leer: n((document.querySelector(".sec-b .empty") || {}).innerText) };
      const kopf = [...t.querySelectorAll("thead th")].map((th) => n(th.innerText));
      const zeilen = [...t.querySelectorAll("tbody tr")].map((tr) => {
        const td = [...tr.querySelectorAll("td")].map((x) => n(x.innerText));
        return { baustelle: td[0], kunde: td[1], erloes: td[2], lohn: td[3], kosten: td[8], gewinn: td[9], marge: td[10], defizit: tr.classList.contains("st-neg") };
      });
      return {
        periode: per ? n(per.innerText) : null,
        zeitraum: zeitraum ? n(zeitraum.innerText) : null,
        tabelle: { kopf, spalten: kopf.length, zeilen },
        summe: [...t.querySelectorAll("tfoot td")].map((x) => n(x.innerText)),
        pauschal_umlage: pausch ? n(pausch.innerText).slice(0, 300) : null,
        hinweise,
      };
    });
    const lu = { nav: nav.wie, rentabilitaet: rent };
    if (!rent.tabelle || !rent.tabelle.zeilen.length) {
      return { statut: "BLOCKED", lu, grund: `l ecran Rentabilität ne rend aucune ligne de chantier sur la periode « ${rent.periode || "?"} » (${rent.zeitraum || "?"}) : rien a lire, le monde n a aucune Baustelle avec activite comptante dans cette fenetre` };
    }
    lu.rentabilitaet.defizitaer = rent.tabelle.zeilen.filter((z) => z.defizit).map((z) => z.baustelle);

    // Ouvrir l analyse : un chantier defizitaire d abord (c est le cas que la
    // fiche nomme), sinon le premier — `defizitAnalyse` se rend pour toute
    // ligne, et le verdict dit alors lequel des TROIS etats s applique.
    const idx = rent.tabelle.zeilen.findIndex((z) => z.defizit);
    const zeile = idx >= 0 ? idx : 0;
    // Le nom est relu DANS LA LIGNE AU MOMENT DU CLIC : entre la photo du
    // tableau et le clic, un rendu peut avoir reordonne les lignes, et le
    // rapport nommerait alors un chantier que personne n a ouvert.
    const geoeffnet = await page.evaluate((i) => {
      const tr = [...document.querySelectorAll("table.tbl.st-rent tbody tr")][i];
      const b = tr && tr.querySelector("td:last-child button");
      if (!b || b.disabled) return null;
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const td = [...tr.querySelectorAll("td")].map((x) => n(x.innerText));
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
      return { baustelle: td[0], erloes: td[2], kosten: td[8], defizit: tr.classList.contains("st-neg") };
    }, zeile);
    if (!geoeffnet) {
      return { statut: "FAIL", lu, grund: `la ligne n°${zeile + 1} (« ${rent.tabelle.zeilen[zeile].baustelle} ») ne porte aucun bouton d analyse arme dans sa derniere colonne (« Analysieren » / « Details »)` };
    }
    lu.analysiert = geoeffnet.baustelle;
    lu.geklickte_zeile = geoeffnet;

    const an = await abwarten(page, () => {
      const v = document.querySelector(".st-verdict");
      if (!v) return null;
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const t = document.querySelector("table.tbl.tbl-karten");
      // `.w-text` est la classe du SEUL selecteur de la Defizit-Analyse (grep
      // « select className="inp w-text" » dans StatistikBereich.jsx) ; sans
      // elle, `section.sec .sec-act select.inp` attrape aussi le selecteur de
      // tri de la Rentabilität, qui porte le meme `.sec-act select.inp`.
      const sel = document.querySelector("section.sec .sec-act select.inp.w-text");
      // AUDIT DU 08.10.2026 (lot 1) : ce selecteur est une JosanWahl
      // (StatistikBereich.jsx l.1713, `className="inp w-text"` sur l enveloppe).
      // Sa VALEUR n est plus dans le DOM : la Baustelle nue se retrouve dans le
      // libelle, ecrit « <▼|◻|▲> <Baustelle> (<eur>) » (l.1718), en retirant
      // le signe de tete et la DERNIERE parenthese.
      const jw = sel ? null : document.querySelector("section.sec .sec-act .jw.w-text > .jw-knopf .jw-wert");
      const jwText = jw ? n(jw.innerText) : null;
      return {
        verdikt: n(v.innerText).slice(0, 300),
        verdikt_klasse: String(v.className),
        // La liste, pour juger par appartenance plutot que par motif.
        verdikt_klassen: [...v.classList],
        // Le TEXTE de l option est habille (« ▼ … (-3 348,26 €) ») : il sert au
        // dossier. La VALEUR, elle, est la Baustelle nue — `<option
        // value={r.baustelle}>` — et c est elle qui tranche.
        gewaehlt: sel && sel.options[sel.selectedIndex] ? n(sel.options[sel.selectedIndex].text) : jwText,
        gewaehlt_wert: sel ? n(sel.value) : (jwText ? jwText.replace(/^[▼◻▲]\s*/u, "").replace(/\s*\([^()]*\)$/, "").trim() : null),
        kopfchips: [...document.querySelectorAll(".st-defz-kopf .kf-chip")].map((c) => n(c.innerText)),
        verlust_karten: document.querySelectorAll(".kf-item-btn.rot").length,
        posten_kopf: t ? [...t.querySelectorAll("thead th")].map((th) => n(th.innerText)) : null,
        posten: t ? [...t.querySelectorAll("tbody tr")].map((tr) => {
          const td = [...tr.querySelectorAll("td")].map((x) => n(x.innerText));
          return { posten: td[0], betrag: td[1], anteil: td[2], median: td[3], abweichung: td[4], ueber_median: tr.classList.contains("st-neg") };
        }) : [],
        massnahmen: [...document.querySelectorAll(".kf-item.orange .kf-item-t")].map((m) => n(m.innerText)).slice(0, 6),
      };
    }, null, 30);
    if (!an) {
      return { statut: "FAIL", lu, grund: `le bouton d analyse de « ${lu.analysiert} » a ete clique et l ecran Defizit-Analyse n a rendu aucun verdict (.st-verdict) en 30 s` };
    }
    lu.defizit_analyse = an;

    // LA CIBLE. `analyse(r)` ecrit la Baustelle dans sessionStorage puis change
    // de vue, le tout dans un try/catch qui avale l echec ; DefizitTab retombe
    // alors sur `zeilen.find(r => r.defizit)` ou `zeilen[0]`. Un `.st-verdict`
    // existe donc SANS aucun clic : sans cette assertion, le lot publierait le
    // verdict d un chantier et le NOM d un autre.
    //
    // 23.09.2026 — UN `includes` N EST PAS UNE EGALITE. L assertion s ecrivait
    // `String(an.gewaehlt).includes(lu.analysiert)`, sur le TEXTE de l option
    // (« ▼ VT2609-B01 Frankfurt (-3 348,26 €) ») : un chantier dont le nom est
    // le prefixe d un autre passait, et un `lu.analysiert` VIDE passait
    // toujours, `"".includes("")` valant vrai. Or c est justement la garde qui
    // empeche ce lot de publier le verdict d un chantier sous le nom d un
    // autre. On compare desormais la VALEUR de l option, qui est la Baustelle
    // nue (`<option key={r.baustelle} value={r.baustelle}>` — grep
    // « zeilen.map((r) => <option » dans StatistikBereich.jsx), a la cellule
    // relue dans la ligne cliquee, qui est elle aussi la Baustelle nue (grep
    // « <td data-lbl={tt("Baustelle")}><b> » : la cellule ne contient que
    // `r.baustelle`, l etiquette repliee passant par `data-lbl`, donc hors
    // d innerText). Deux fois la meme chaine, sans habillage : egalite stricte.
    if (!lu.analysiert) {
      return { statut: "FAIL", lu, grund: `la ligne n°${zeile + 1} du tableau Rentabilität ne rend aucun nom de chantier dans sa premiere cellule, alors que la maison l ecrit sans condition (grep « <td data-lbl={tt("Baustelle")}><b> » dans src/modules/statistik/components/StatistikBereich.jsx) : ou la Baustelle est anonyme dans le monde, ou la cellule n etait pas rendue au moment de la lecture. Dans les deux cas ce lot refuse de publier un verdict sous un nom qu il n a pas lu` };
    }
    if (!an.gewaehlt_wert || an.gewaehlt_wert !== lu.analysiert) {
      return { statut: "FAIL", lu, grund: `l analyse ouverte porte sur « ${an.gewaehlt_wert || "?"} » (option affichee : « ${an.gewaehlt || "?"} ») et non sur la ligne cliquee « ${lu.analysiert} » : le passage de la Baustelle (grep « DEFIZIT_SEL » dans src/modules/statistik/components/StatistikBereich.jsx : la fonction analyse(r) ecrit la Baustelle dans sessionStorage puis change de vue, dans un try/catch muet) n a pas abouti et l ecran est retombe sur sa cible par defaut` };
    }

    // LES TROIS ETATS DU N°46, que la fiche nomme dans ses « Bords ». La classe
    // du verdict est calculee par `row.defizit ? "neg" : row.erloesFehlt ?
    // "warn" : "pos"` (l.1711), et `erloesFehlt = erloesCt === 0 && kostenCt > 0`
    // (logic.js l.1242) : un chantier sans AUCUNE recette n est ni + ni −.
    const erl = zahl(geoeffnet.erloes);
    const kos = zahl(geoeffnet.kosten);
    const erwartet = geoeffnet.defizit ? "neg" : (erl === 0 && kos > 0) ? "warn" : "pos";
    lu.verdikt_erwartet = { klasse: erwartet, erloes: geoeffnet.erloes, kosten: geoeffnet.kosten, defizit_flagge: geoeffnet.defizit };
    if (!(an.verdikt_klassen || []).includes(erwartet)) {
      return { statut: "FAIL", lu, grund: `le verdict de « ${lu.analysiert} » porte la classe « ${an.verdikt_klasse} » alors que sa ligne annonce ${erwartet} (Erlös ${geoeffnet.erloes}, Kosten ${geoeffnet.kosten}, drapeau defizit ${geoeffnet.defizit}) : le troisieme etat du n°46 — un chantier sans recette saisie n est ni « + » ni « − » — n est pas rendu` };
    }

    if (!an.posten || !an.posten.length) {
      return { statut: "FAIL", lu, grund: `la Defizit-Analyse de « ${lu.analysiert} » rend son verdict mais aucune ligne de decomposition par poste (table.tbl.tbl-karten) : la part de chaque poste et son ecart a la mediane sont introuvables` };
    }

    // EN PRIME, ET JAMAIS COMME VERDICT : le Zahlen-Cockpit de la GF, ou le
    // n°46 a ete corrige une SECONDE fois. Il ne filtre aucune periode et ne
    // compte ni Material ni Pauschal-Umlage : un ecart avec le tableau
    // ci-dessus serait legitime. On le LIT, on ne le juge pas.
    try {
      const navC = await zumBereich(page, o, "GESCHÄFTSFÜHRUNG", "Zahlen-Cockpit", "gfcockpit");
      if (navC.ok) {
        lu.zahlen_cockpit = await abwarten(page, () => {
          const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
          const k = [...document.querySelectorAll(".kf-item")].find((x) => n((x.querySelector(".kf-item-t") || {}).innerText).startsWith("📊"));
          if (!k) return null;
          return {
            titel: n((k.querySelector(".kf-item-t") || {}).innerText),
            haupt: n((k.querySelector(".gf-kachel-haupt") || {}).innerText),
            metriken: [...k.querySelectorAll(".gf-metrik")].map((m) => n(m.innerText)),
          };
        }, null, 20) || { grund: "aucune carte « 📊 » sur le Zahlen-Cockpit en 20 s" };
      } else {
        lu.zahlen_cockpit = { grund: `Zahlen-Cockpit non atteint : ${navC.grund}` };
      }
    } catch (e) {
      lu.zahlen_cockpit = { grund: `lecture du Zahlen-Cockpit interrompue : ${String((e && e.message) || e).slice(0, 120)}` };
    }

    return { statut: "PASS", lu };
  },
};

// ============================================================
//  24.09.2026 — LA SEQUENCE FINALE, PARTIE B DE chefin-kosten-zuordnung :
//  TRANCHER UN VORSCHLAG DU MONDE (« Vorschlag annehmen »).
//
//  Hors fenetre, B rend BLOCKED : trancher une carte trouvee colle un montant
//  sur la Baustelle d un chantier de la campagne, et « Zurücksetzen » n est
//  pas un retour (`delete zuordnungen[kostenId]` detruit `ts` et les
//  `herkunftFelder`). Dans la fenetre photo A → restauration de A, les deux
//  objections tombent : `zuordnungSetzen` ecrit dans `state:statistik`
//  (STATE_KEYS), rendu entier par la restauration. La RPC serveur
//  `kosten_zuordnung_bestaetigen` n est appelee que sous `dualSchreiben()`
//  (localStorage `v2:write_to` = « tables », coupe par defaut) : la recette le
//  LIT dans la page et refuse de jouer s il est arme, parce que la table
//  serveur, elle, ne serait pas rendue.
//
//  LA CARTE : une carte GRISE de 📥 (« Vorschlag offen ») dont le bouton
//  `button.btn.ok` est ouvert, reconnue par sa SIGNATURE (titre, montant,
//  categorie, date, source) — jamais par son rang. Une porte qui refuse (mois
//  du cout clos : `monatsWache(kp.datum)`, septembre l est) fait passer a la
//  carte suivante, trois au plus. LE FAIT : une carte de plus a cette
//  signature dans ✅, pastille `gruen`, et une de moins dans 📥 — relues dans
//  la MEME lecture, 240 s au plus. Aucun retrait.
// ============================================================
async function kostenVorschlagImFenster(page, lu, z0) {
  lu.schluss = {
    phase: SCHLUSS_PHASE,
    schreibt: "state:statistik (zuordnungen[kostenId] = { status: « bestaetigt », ts, zugeordnetVon/Am }) — et avant, pour A : state:statistik.einstellungen.kostenmodell (pose puis efface) ; state:eventlog (kosten_zuordnung, kostenmodell_gesetzt/zurueckgesetzt) ; state:notifv2 si la porte sonne",
    backup_keys: ["state:statistik", "state:eventlog", "state:notifv2"],
    retrait: "aucun dans la recette : la restauration de la photo A (master-backup-restaurer) rend la Zuordnung et la Rentabilität d avant",
    nicht_rueckgaengig: "rien du magasin ; seule une RPC serveur (mode tables) ne le serait pas — la recette refuse de jouer quand il est arme",
  };
  const tabellen = await page.evaluate(() => { try { return localStorage.getItem("v2:write_to"); } catch { return null; } }).catch(() => null);
  if (tabellen === "tables") {
    return { statut: "BLOCKED", lu,
      grund: "SEQUENCE FINALE · ce profil Chrome ecrit AUSSI dans les tables serveur (localStorage v2:write_to = « tables ») : « Vorschlag annehmen » appellerait la RPC kosten_zuordnung_bestaetigen, que la restauration de la photo A ne rend pas. Rien n a ete tranche" };
  }
  const sig = (c) => [c.titel, c.betrag, c.kategorie, c.datum, c.quelle].map((x) => String(x || "").replace(/\s+/g, " ").trim()).join(" ¦ ");
  const grau = (z0.offen || []).filter((c) => (c.chip_klassen || []).includes("grau")
    && c.knoepfe.some((b) => (b.klassen || []).includes("ok") && !b.zu));
  if (!grau.length) {
    return { statut: "BLOCKED", lu,
      grund: `SEQUENCE FINALE · le Kostenmodell a ete joue et rendu (A), mais la file 📥 ne porte aucun Vorschlag decidable (pastille grise et bouton « ok » ouvert) : ${(z0.offen || []).length} carte(s) ouverte(s). Precondition : un Vorschlag ouvert — l ordre du fragment place cette ancre AVANT statistiker-alle-annehmen, qui les ferme tous` };
  }
  const versuche = [];
  const gesehen = new Set();
  for (const ziel of grau) {
    const s = sig(ziel);
    if (gesehen.has(s)) continue;
    gesehen.add(s);
    if (versuche.length >= 3) break;
    const vorherGruen = (z0.erledigt || []).filter((c) => sig(c) === s && (c.chip_klassen || []).includes("gruen")).length;
    const vorherOffen = (z0.offen || []).filter((c) => sig(c) === s).length;
    const alteToasts = new Set((await toastsLesen(page).catch(() => [])).map((t) => `${t.typ}|${t.text}`));
    const clic = await page.evaluate((sg) => {
      const n = (x) => String(x || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")].find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "📥");
      if (!sec) return { ok: false, grund: "la section 📥 n est plus rendue" };
      const karte = [...sec.querySelectorAll(".kf-liste .kf-item")].find((k) => {
        const z = [...k.querySelectorAll(".kf-item-z span")].map((x) => n(x.innerText));
        const t = n((k.querySelector(".kf-item-t") || {}).innerText);
        return [t, z[0] || "", z[1] || "", z[2] || "", z[3] || ""].join(" ¦ ") === sg;
      });
      const b = karte && karte.querySelector(".st-actions button.btn.ok");
      if (!b || b.disabled) return { ok: false, grund: "la carte n offre plus « Vorschlag annehmen » (button.btn.ok)" };
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
      return { ok: true, label: n(b.innerText) };
    }, s);
    if (!clic.ok) { versuche.push({ karte: s, grund: clic.grund }); continue; }
    // Une boite eventuelle (aujourd hui : aucune, `entscheide` ecrit au clic)
    // recoit la marque du lot : on ne la contourne pas, on la remplit.
    const boite = await abwarten(page, () => (document.querySelector(".frage-box") ? { da: true } : null), null, 3);
    if (boite) {
      const b = await frageBestaetigen(page, boxNotiz("chefin-kosten-zuordnung", `Schlusssequenz · Vorschlag annehmen · ${ziel.titel}`));
      if (!b.valide) { versuche.push({ karte: s, grund: `la boite n a pas pu etre confirmee : ${b.grund}` }); continue; }
    }
    const fin = Date.now() + 240 * 1000;
    let relu = null, refus = null;
    for (;;) {
      const z1 = await zuordnungLesen(page).catch(() => null);
      if (z1) {
        const gruen = (z1.erledigt || []).filter((c) => sig(c) === s && (c.chip_klassen || []).includes("gruen")).length;
        const offen = (z1.offen || []).filter((c) => sig(c) === s).length;
        if (gruen > vorherGruen && offen < vorherOffen) { relu = { gruen_vorher: vorherGruen, gruen_nachher: gruen, offen_vorher: vorherOffen, offen_nachher: offen, kopf: z1.kopf }; break; }
      }
      const t = (await toastsLesen(page).catch(() => [])).filter((x) => !alteToasts.has(`${x.typ}|${x.text}`));
      refus = t.find((x) => x.typ === "err") || null;
      if (refus || Date.now() > fin) break;
      await warten(1000);
    }
    if (relu) {
      lu.zuordnung.entscheidung = "jouee dans la fenetre — voir lu.zuordnung.gespielt";
      lu.zuordnung.gespielt = { karte: { titel: ziel.titel, betrag: ziel.betrag, kategorie: ziel.kategorie, datum: ziel.datum, quelle: ziel.quelle, vorschlag: ziel.vorschlag },
        knopf: clic.label, relu, versuche };
      return { statut: "PASS", lu };
    }
    versuche.push({ karte: s, grund: refus ? `la porte refuse : « ${refus.text} »` : "la carte ne se relit pas verte dans ✅ en 240 s" });
    // Un silence n est pas un refus : la decision a PEUT-ETRE ete ecrite, on
    // ne tranche pas une seconde carte par-dessus un doute.
    if (!refus) break;
  }
  lu.zuordnung.versuche = versuche;
  const alleRefus = versuche.length && versuche.every((v) => /refuse/.test(v.grund));
  return { statut: alleRefus ? "BLOCKED" : "FAIL", lu,
    grund: `SEQUENCE FINALE · le Kostenmodell a ete joue et rendu (A), mais aucun Vorschlag ne se relit « bestätigt » : ${versuche.map((v) => `${v.karte} — ${v.grund}`).join(" · ")}` };
}
