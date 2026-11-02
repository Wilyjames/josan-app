// ============================================================
//  BLOC BE · lnb · lot 1 — 10 fonction(s) du document.
//
//  Chaque cle de GESTE est une ANCRE du document d Abbildung. La fonction
//  joue cette fonction-la a l ecran, RELIT ce qu elle vient de poser, et
//  rend { statut, lu, grund } : PASS seulement quand l ecran redit le fait,
//  FAIL quand il le contredit, BLOCKED quand l ecran n offre pas le geste.
//
//   S163  lnb-liste-travail  Leistungsnachweise › Liste de travail (« Nach Baustellenbox » / « Nach Tag »)
//   S163  lnb-ouvrir-avant-decider  Leistungsnachweise › Ouvrir le fichier avant de pouvoir décider
//   S164  lnb-akzeptieren  Leistungsnachweise › ✓ Akzeptieren
//   S164  lnb-ablehnen  Leistungsnachweise › ✕ Ablehnen (motif + note, escalade dès le 1ᵉʳ refus)
//   S165  lnb-akzeptanz-zurueck  Leistungsnachweise › Akzeptanz zurücknehmen
//   S165  lnb-entkoppeln  Leistungsnachweise › Entkoppeln (le chantier a disparu)
//   S165  lnb-neu-zuordnen  Leistungsnachweise › Re-Zuordnung (jour → jour, LN mal affecté)
//   S166  lnb-box-akzeptieren  Leistungsnachweise › Vorschlag akzeptieren (Leistungszeitraum d'une Baustellenbox)
//   S166  lnb-box-manuell  Leistungsnachweise › Zuordnung manuelle (période ajustée à la main)
//   S166  lnb-zeitraum-multi  Leistungsnachweise › Un LN sur PLUSIEURS chantiers (par période ou par A-Nummer)
// ============================================================
//
//  CE QUI GUIDE CE LOT, ecrit une fois pour les dix gestes.
//
//  1. UN SEUL ECRAN, DEUX ANGLES, DIX ONGLETS. Tout vit dans la vue « ln »
//     (menu PLANUNG › « Leistungsnachweise », LnManagementView.jsx). Sa
//     racine est `.ln-mgmt` ; sa barre `.plan-toolbar .seg2` porte dix
//     boutons dans un ordre FIXE, et c est ce RANG qu on vise, jamais leur
//     libelle, qui passe par tt() :
//       0 « Ohne LN (Zeitraum) »  → la vue par Baustellenbox, section « 06 »
//       1 « Nach Tag »            → la vue par Baustellen-Tag, section « 07 »
//       2 Praesenz (⚖) · 3 Rechnungen · 4 Tankbelege · 5 Sakra-Kanal
//       6 Sakra-Qualitaet (★) · 7 Dateien (💾) · 8 Verlauf (⟲)
//     Un onglet clique n est pas un onglet atteint : on attend la MARQUE de
//     l ecran vise, le numero de sa section (`.sec .sec-n`), qu aucune langue
//     ne traduit.
//
//  2. UN STATUT SE LIT DANS SA PASTILLE, ET C EST LA PREMIERE. L en-tete
//     d une carte (`.ln-card-h`) porte, dans cet ordre : la pastille de
//     STATUT (`<span className={"wchip " + chip}>`), puis la pastille de
//     provenance (QuelleChip, un `.wchip` SANS classe de couleur), puis
//     « ohne LN » (rouge) et « ohne RE » (ambre). La couleur de la PREMIERE
//     dit l etat, et elle seule :
//       green → akzeptiert · blue → eingereicht · red → abgelehnt ·
//       amber → angefordert
//     Chercher « Abgelehnt » dans le texte de la carte attraperait le
//     bandeau de rejet ET le bouton qui PROPOSE le rejet ; chercher un
//     `.wchip.red` n importe ou attraperait « ohne LN ». On prend le rang.
//
//  3. LES EMOJIS NE SE TRADUISENT PAS, LES LIBELLES SI. Les comptes de la
//     campagne peuvent rendre l ecran dans une autre langue (`josan:anzeige`,
//     n°208). Les boutons de carte se visent donc par leur pictogramme, et
//     TOUJOURS dans le territoire de leur carte (`.ln-card-actions`), jamais
//     dans la page entiere :
//       ✓ (btn-mini green) Akzeptieren · ✕ (btn-mini red) Ablehnen ·
//       ↔ Neu zuordnen · ↩ Entscheidung zurücknehmen · ⛓ entkoppeln ·
//       📨 Sakra anschreiben · 📱 per WhatsApp erhalten · € RE setzen ·
//       ❓ Einsatzleitung fragen · 🗑 Datei löschen
//     Les panneaux inline (`.ln-panel`) se reconnaissent de meme par le
//     pictogramme de leur titre (`.ln-panel-t`).
//
//  4. ON MESURE L EFFET, JAMAIS LE CLIC. Deux des dix gestes passent par la
//     boite de la maison (`frage()`, `.modal-bg .modal.frage-box`) :
//     l acceptation et le refus. Le clic sur le bouton de la carte n ouvre
//     qu une QUESTION, et un geste arrete sur une boite de dialogue ne rend
//     ni erreur ni compte. L acceptation repond donc DANS la boite, puis
//     relit la carte jusqu a ce que le fait paraisse. Le REFUS, lui, s arrete
//     a la boite et l annule : son ecriture est indelebile sur un dossier de
//     la campagne (point 7), et ce qu il peut prouver sans ecrire — le
//     verrou, la liste fermee des motifs, le Pflicht de la note — se lit
//     entierement AVANT la confirmation. Les panneaux inline a motif
//     obligatoire se relisent de meme : le bouton reste FERME tant que le
//     motif est vide, et c est la preuve du Pflicht — un Pflicht deja ouvert
//     est une porte percee, donc un FAIL, jamais une note dans `lu`.
//
//  5. LA SECONDE PREUVE EST LE VERLAUF, ET ELLE NE PARLE AUCUNE LANGUE.
//     Chaque porte de ce module journalise dans le domaine « ln »
//     (managementRepository.js#logEreignis) et l onglet ⟲ rend ces lignes,
//     la plus recente EN TETE (`verlaufListe` renverse la liste). Une ligne
//     porte un pictogramme (`.wchip` + sa couleur), un libelle, et le NOM DE
//     LA BAUSTELLE quand `details.baustelle` existe. On prouve donc chaque
//     ecriture deux fois : la carte a l ecran, et la ligne en tete du
//     Verlauf. Quand une carte quitte la file de travail apres le geste (elle
//     n a plus ni « ohne LN » ni « ohne RE »), le Verlauf reste la preuve.
//
//  6. SIX ACTIONS DE CE MODULE N ONT PAS DE LIBELLE AU VERLAUF. `VERLAUF_LABEL`
//     (management.js:877-901) ignore `ln_akzeptanz_zurueckgenommen`,
//     `ln_entkoppelt`, `ln_zeitraum_aufgehoben`, `datei_wiederhergestellt` et
//     les deux `tankbeleg_zuordnung_*` : `verlaufMeta` rend alors le NOM BRUT
//     de l action et une puce « • » ambre. C est un defaut d affichage
//     (classe C, consigne au rapport) — on ne le corrige pas ici, et on s en
//     sert : le nom brut est un ancrage sur lequel aucune traduction ne pese.
//
//  7. LES PRECONDITIONS SE FABRIQUENT SUR NOTRE OBJET, JAMAIS SUR LE MONDE.
//     Ce lot a besoin, selon le geste, d un LN « eingereicht » avec fichier,
//     d un LN « akzeptiert », ou d une Baustellenbox qui offre son panneau
//     « Vorschlag Leistungszeitraum ». La campagne VT2609 n en offre aucun :
//     chaque box porte son LN, la seule carte du 07.10 est « geprüft ». Le lot
//     FABRIQUE donc les trois, d une seule facon, reversible et idempotente :
//       · LE DEPOT D UN TEMOIN A NOUS. « 🗂 LN selbst hochladen » ne fait que
//         cliquer un `<input type=file>` cache (LnManagementView.jsx:401 et
//         968). Puppeteer INTERCEPTE ce selecteur (`page.waitForFileChooser`,
//         meme patron que lnb-2 et fuhrpark-3 : aucune fenetre native ne
//         s ouvre) et lui sert un PNG 1x1 ecrit dans le dossier temporaire du
//         systeme, jamais un fichier du depot. La porte `lnHochladen`
//         (managementRepository.js:649-695) ecrit un rec `quelle:"ln_manager"`,
//         `st:"hochgeladen"` : la carte du jour est « eingereicht » avec un
//         fichier, et la box offre son Vorschlag (`boxHatUpload`). Le nom du
//         fichier (`prepFile` garde `file.name`, lib/files.js:16) se relit
//         dans le bouton « 📎 … » de la carte (LnManagementView.jsx:476) :
//         c est la MARQUE BE-LNB, et c est par elle que le tour suivant
//         reconnait SA carte au lieu d en deposer une seconde.
//       · OU DEPOSER. D abord le Kasten « BE-EL2 Probekasten … » que le lot
//         einsatzleiter-2 pose le jeudi de la semaine ouverte, sans LN ; a
//         defaut, une box « ohne LN » de la semaine SANS AUCUN depot. Jamais
//         une box qui porte un LN ; jamais une box qui porte le depot d un
//         Sakra (`lnHochladen` REMPLACE le rec de la cle) ; jamais une box dont
//         une jumelle de meme nom porte un depot etranger (`lnSelbstHochladen`
//         propage le rec aux boxes de meme nom et meme A-Nummer, hooks.js:641).
//       · « akzeptiert » : SEULEMENT notre carte, acceptee par ce lot
//         (`SPUR.akzeptiertTitel`, ou la marque BE-LNB quand le lancement est
//         neuf). Une carte verte de la campagne porte la decision de son
//         controleur : la reprendre efface `pruefer`/`pruefTs` et decoche le
//         haken du jour (managementRepository.js:290-299, hooks.js:281) — on
//         ne la reprend pas, on ne la decouple pas.
//       · « box avec Vorschlag » : notre Kasten d abord ; s il est deja
//         zugeordnet, on retire NOTRE Zuordnung (« ↩ », qui ne decoche que
//         des jours que nous avions coches) ; s il est vide ou que notre carte
//         est « akzeptiert », on repasse par la carte ; a defaut une box qui
//         offre le panneau d elle-meme.
//     NOTRE CARTE PEUT ETRE DANS TROIS ETATS quand un geste commence, et
//     chaque etat a son retour a « eingereicht » : « akzeptiert » → reprise de
//     NOTRE acceptation ; « abgelehnt » → redepot du temoin sur SA box (la
//     porte remplace notre rec et garde l ancienne piece au Papierkorb) ;
//     absente → depot. C est `eigeneKarteSichern`, et tous les gestes passent
//     par elle. Rien de la campagne n est defait pour se donner une ancre.
//
//  8. CE QUE CE LOT ECRIT, ET CE QU IL N ECRIT PAS.
//     · Il ECRIT, sur SON objet seulement : le depot d un temoin ; une
//       acceptation ; sa reprise et son decouplage ; UN REFUS, sur la carte du
//       Kasten BE-EL2 et sur aucune autre — le refus sonne le Sakra de la carte
//       (`ma:<id>`), ouvre une entree de Koordination deterministe
//       (`ln-abgelehnt:<cle>`, managementRepository.js:182-218) et entre dans
//       la Sakra-Qualitaet de l homme nomme (management.js:790) : sur un
//       chantier de la campagne, ce serait condamner un des quinze
//       Mitarbeiter pour une piece qu il n a pas deposee ; une reaffectation
//       jour → jour SEULEMENT vers un second Baustellen-Tag BE-EL2 — la porte
//       SUPPRIME le rec du jour de depart et ECRASE celui du jour d arrivee
//       (managementRepository.js:488-513) : un jour de la campagne en
//       sortirait fausse a jamais ; une Zuordnung de Leistungszeitraum sur
//       notre box ; un geste de masse dont TOUS les chantiers annonces sont
//       encore « ohne LN ».
//     · Il N ECRIT PAS : aucun refus, aucune reprise, aucun decouplage, aucune
//       reaffectation d un LN de la campagne ; aucun depot par-dessus la piece
//       d un Sakra ; aucun retrait d une Zuordnung qu il n a pas posee ; aucun
//       geste de masse sur une box deja servie, dont il ecraserait le box rec
//       (hooks.js:417-423).
//     · LES FENETRES DE ZEITRAUM SE POSENT SUR CE QUE L ECRAN PROPOSE :
//       von = le PREMIER jour de la box, bis = le DERNIER. Une fenetre plus
//       etroite ferait decocher par le hook tous les jours laisses dehors
//       (`entfernen`, hooks.js:373-385) — des journees de la campagne qui
//       perdraient leur haken LN. La preuve du « manuell » se prend donc sur
//       la marque bleue de l en-tete (LnManagementView.jsx:686) et sur les
//       pastilles qui BASCULENT vers le vert, jamais sur des pastilles qu on
//       eteint.
//     · Aucune donnee de la campagne n est effacee (ordre du 13.09). Tous les
//       motifs ecrits par ce lot portent le tampon du lancement.
//
//  9. SEPTEMBRE EST PROBABLEMENT CLOS. Quatre portes de ce module refusent un
//     mois ferme (`lnMonatVerriegelt` : reprise, decouplage, reaffectation,
//     retrait de Zeitraum) avec le mot exact « Der Monat … ist geschlossen.
//     Monat wieder öffnen ». Le lauf se pose au 07.10.2026 et l application
//     ouvre d elle-meme la semaine du jour (App.jsx:912) : tous les gestes
//     travaillent donc dans OCTOBRE. Le lot verifie la semaine choisie et ne
//     recule jamais dans le selecteur ; s il rencontre malgre tout le refus du
//     mois clos, il rend BLOCKED en le nommant mot pour mot.
//
//  10. UN REFUS SE LIT PENDANT QU IL VIT. Un toast d erreur dure NEUF secondes
//     (`TOAST_MS.err`, App.jsx:2289 ; la purge est posee a App.jsx:681), et
//     une porte qui refuse refuse tout de suite. Attendre quarante-cinq
//     secondes une pastille qui ne viendra jamais, PUIS aller chercher le
//     toast, c est arriver trente secondes trop tard : le mot exact de la
//     porte a expire, et le lot rend « la carte ne change pas » a la place.
//     La Monatssperre du point 9 ne se declenchait donc JAMAIS. Toutes les
//     attentes d apres-ecriture passent desormais par `bisWahrOderFehler`,
//     qui regarde le FAIT et les TOASTS dans la meme boucle et sort au
//     premier des deux.
//
//  11. SOUS LE BALAYAGE, UNE PORTE MET UNE A TROIS MINUTES A RENDRE LA MAIN
//     (magasin serialise par cle, Verlauf et cloches enchaines), et un
//     rechargement pendant ce temps tue la file. Apres CHAQUE ecriture : on
//     attend la reponse de la porte — le fait a l ecran ou le toast d erreur,
//     lus par element dans la meme boucle (`bisWahrOderFehler`, borne a
//     `SCHREIB_WARTE_S`) — SANS recharger, puis `schreibungenAbwarten(page,
//     120)`, et UN seul rechargement la ou le geste l exige (armer le verrou
//     de lecture, point « ouvrir-avant-decider »). Tous les defilements de ce
//     fichier sont `behavior:"instant"` (html{scroll-behavior:smooth} faisait
//     lire le rectangle d avant le mouvement) ; ce lot ne mesure d ailleurs
//     aucun rectangle : il clique, puis relit une pastille ou un panneau.
// ============================================================
import { tmpdir } from "node:os";
import { writeFileSync } from "node:fs";
import { join, basename } from "node:path";
import { warten, schreibungenAbwarten, DATENSATZ } from "../_vt2609-kampagne.mjs";
import { naviZu, evaluateGeduldig } from "../_a9-navi.mjs";
// CLAUSE 459 — le selecteur de la maison : il lit la FORME de la liste de
// choix et joue le geste de cette forme, en le NOMMANT dans son verdict.
import { wocheLesen as hwWocheLesen, wocheSetzen, waehlen, wahlOptionenLesen } from "../_hauswahl.mjs";
// 24.09.2026 — LES BOXES DE LA FAMILLE lnb (tour 6c : 1/15 PASS, dix BLOCKED
// « aucune box ou deposer un temoin »). Chaque ancre qui CONSOMME une box a
// desormais la sienne, « BE-EL2 LNB-<role> <jour> », posee neuve a chaque tour
// par le semoir SAAT « lnb-boxen » d einsatzleiter-2 (contrat : _lnb-boxen.mjs).
// Ici : lnb-akzeptieren, lnb-akzeptanz-zurueck, lnb-entkoppeln et
// lnb-neu-zuordnen (depart ET arrivee). Les ancres du Probekasten (ouvrir,
// ablehnen, box-akzeptieren, box-manuell, zeitraum-multi) restent sur lui et
// ne touchent JAMAIS une box de la famille (`istLnbKasten`).
import { LNB_ROLLE, istLnbKasten, istLnbBox, lnbTitel, lnbVoraussetzung } from "./_lnb-boxen.mjs";

/** Le tampon de CE lancement : les motifs ecrits par ce lot le portent, et se
 *  relisent donc sans se confondre avec ceux d hier. */
const LAUF = new Date().toISOString().slice(5, 19).replace(/[-:T]/g, "");
const MARKE = `BE-LNB ${LAUF}`;
/** Le temps qu on laisse a une porte pour repondre sous le balayage (point
 *  11) : une commande met une a trois minutes a rendre la main. On sort bien
 *  avant si le fait parait ou si un toast d erreur parle. */
const SCHREIB_WARTE_S = 240; // 24.09 : 240 s par element, la regle du lot BE (etait 180)
/** Le Kasten que le lot einsatzleiter-2 pose le jeudi de la semaine ouverte,
 *  sans LN : « BE-EL2 Probekasten <jour du geste> ». C est la box a viser
 *  d abord, et la seule ou un refus se joue (point 8). */
const EIGENE_BOX = "BE-EL2";
/** 24.09.2026 — L A-Nummer que le moyeu du lot einsatzleiter-2 pose sur le
 *  jeudi du Probekasten (contrat de noms ; roles des Kasten : voir
 *  PROBE_KASTEN, ZIEL_KASTEN, ANFORDERUNGS_KASTEN plus bas). */
const HUB_ANR = "BE-EL2-A1";
/** Le prefixe des fichiers temoins des lots lnb. Il contient « be-lnb » :
 *  c est la marque BE-LNB, lue a l ecran dans le nom du fichier. On garde le
 *  prefixe de lnb-2 (`vt2609-be-lnb-`) pour que l autre lot reconnaisse ce
 *  depot comme un depot de la famille, et non comme un fichier etranger qui
 *  lui interdirait la box. */
const DATEI_PRAEFIX = "vt2609-be-lnb-";
const traegtMarke = (t) => /be-lnb/i.test(String(t || ""));
/** Un PNG 1x1 ecrit dans le dossier temporaire du systeme — jamais un
 *  fichier du depot, jamais un secret. Memes octets que les autres lots BE
 *  (mitarbeiter-2, rz-ma-tankbeleg) : une seule piece de test. Le nom porte
 *  le prefixe de la famille, le numero du lot, l ancre et le tampon. */
const PNG_1PX = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=", "base64");
function pngSchreiben(anker) {
  const p = join(tmpdir(), `${DATEI_PRAEFIX}1-${String(anker).replace(/[^a-z0-9]+/gi, "-")}-${LAUF}.png`);
  writeFileSync(p, PNG_1PX);
  return p;
}
/** Le jour du lauf BE : l horloge de la page y est posee par le lanceur. */
const TAG_ISO = "2026-10-07";
/** Les sept Baustellen du monde joue — pour dire, dans `lu`, laquelle des
 *  chantiers de la campagne l ecran porte reellement. */
const WELT_BAUSTELLEN = (DATENSATZ.baustellen || []).map((b) => b.name);

// ------------------------------------------------------------
//  LES OUTILS DE CE LOT. Tout ce qui lit vise une classe ou un rang.
// ------------------------------------------------------------

/** Une lecture de page qui survit a une navigation (REZEPTE, lecon du 11.09 :
 *  « Execution context was destroyed » n est pas un defaut de l app). */
const ev = (page, fn, ...args) => evaluateGeduldig(page, fn, ...args);

/** Attend qu une lecture de page devienne vraie ; rend la derniere valeur lue.
 *  §7.7 du contrat : on attend le FAIT, jamais une duree. */
async function bisWahr(lire, pruefen, sekunden = 20, pas = 400) {
  const fin = Date.now() + sekunden * 1000;
  let letzte = null;
  for (;;) {
    try { letzte = await lire(); } catch { letzte = null; }
    if (letzte != null && pruefen(letzte)) return { ok: true, wert: letzte };
    if (Date.now() > fin) return { ok: false, wert: letzte };
    await warten(pas);
  }
}

/** Les toasts visibles (App.jsx l.1917 : `.toasts` > `[data-testid=toast]`). */
const toastsLesen = (page) => ev(page, () => [...document.querySelectorAll('[data-testid="toast"]')]
  .map((t) => ({ text: (t.innerText || "").replace(/\s+/g, " ").trim(), typ: t.getAttribute("data-typ") || "" })));

/** Guette les toasts jusqu a `sekunden` : rend TOUS ceux vus (dedoublonnes) et
 *  dit si l un d eux est une erreur. Un toast ne dure que quelques secondes :
 *  une lecture unique trop tard ne voit rien, et ce silence n est pas une
 *  preuve. */
async function toastsSammeln(page, sekunden = 6) {
  const fin = Date.now() + sekunden * 1000;
  const vus = new Map();
  for (;;) {
    let l = [];
    try { l = await toastsLesen(page); } catch { l = []; }
    for (const t of l) if (t.text) vus.set(t.typ + "|" + t.text, t);
    if (Date.now() > fin) break;
    await warten(350);
  }
  const alle = [...vus.values()];
  return { alle, fehler: alle.filter((t) => t.typ === "err"), kurz: alle.map((t) => `${t.typ}:${t.text}`) };
}

/** Attend un FAIT **ou** un refus, dans la MEME boucle, et sort au premier des
 *  deux. C est la seule facon de lire le mot de la porte : un toast d erreur ne
 *  vit que neuf secondes (`TOAST_MS.err`, App.jsx:2289) et la porte refuse
 *  tout de suite, alors que la pastille attendue, elle, peut mettre des
 *  dizaines de secondes a venir — ou ne jamais venir. Guetter le fait d abord
 *  et le toast ensuite, c est le lire quand il n existe plus (point 10).
 *
 *  L ordre des tests compte : le fait est examine AVANT l erreur, pour qu un
 *  toast d erreur reste d un geste precedent ne vole pas un succes reel. */
async function bisWahrOderFehler(page, lire, pruefen, sekunden = SCHREIB_WARTE_S, pas = 700) {
  const fin = Date.now() + sekunden * 1000;
  const gesehen = new Map();
  let letzte = null;
  for (;;) {
    let t = [];
    try { t = await toastsLesen(page); } catch { t = []; }
    for (const x of t) if (x.text) gesehen.set(x.typ + "|" + x.text, x);
    try { letzte = await lire(); } catch { letzte = null; }
    const alle = [...gesehen.values()];
    const fehler = alle.filter((x) => x.typ === "err");
    const kurz = alle.map((x) => `${x.typ}:${x.text}`);
    if (letzte != null && pruefen(letzte)) return { ok: true, wert: letzte, fehler: "", toasts: kurz };
    if (fehler.length) return { ok: false, wert: letzte, fehler: fehler[0].text, toasts: kurz, abgebrochen: "refus" };
    if (Date.now() > fin) return { ok: false, wert: letzte, fehler: "", toasts: kurz, abgebrochen: "temps" };
    await warten(pas);
  }
}

/** Le mot exact du refus « mois clos » (managementRepository.js#lnMonatVerriegelt). */
const istMonatssperre = (txt) => /Monat.*(geschlossen|wieder öffnen)/i.test(String(txt || ""));

// --- La boite de la maison (Bestaetigen.jsx). « dialog », jamais « box » :
//     dans CE module, « box » veut dire Baustellenbox. ---

// LES DEUX CHAMPS DE LA BOITE, DISTINGUES SANS UN MOT DE LANGUE.
//   Bestaetigen.jsx rend jusqu a DEUX champs qui portent la meme classe
//   `.inp.frage-voll`, et aucun libelle n est lisible : tout passe par `tt()`
//   et la maison parle six langues (de, tr, fr, en, ro, pl).
//     · LE MOTIF (`eingabe`, l. 98-114) : un <textarea> quand
//       `eingabe.mehrzeilig`, sinon un <input> SANS `autocapitalize` ;
//     · LE MOT (`wort`, l. 115-126) : TOUJOURS un <input> AVEC
//       `autocapitalize="characters"`, et son `placeholder` EST le mot.
//   Le bloc du motif vient toujours AVANT celui du mot dans le DOM, mais on
//   ne s appuie pas sur l ordre : le discriminateur est l attribut.
//   `frei` (l. 47) exige les DEUX : `wortStimmt(wort, saisie)` ET
//   `textOk = !eingabe.pflicht || freitext.trim()`.
//   (Le predicat est recopie dans chaque `evaluate` : une fonction ne
//    traverse pas le pont vers la page, et `new Function` la-bas tomberait
//    sous la CSP.)
const dialogLesen = (page) => ev(page, () => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const m = document.querySelector(".modal-bg .modal.frage-box");
  if (!m) return null;
  const ok = m.querySelector(".m-actions .btn-prim");
  const istWort = (el) => el.tagName === "INPUT"
    && String(el.getAttribute("autocapitalize") || "").toLowerCase() === "characters";
  const felder = [...m.querySelectorAll(".frage-voll")];
  const motivFeld = felder.find((x) => !istWort(x)) || null;
  const wortFeld = felder.find(istWort) || null;
  return {
    kopf: n((m.querySelector(".modal-h") || {}).innerText),
    text: n((m.querySelector(".frage-t") || {}).innerText),
    details: n((m.querySelector(".frage-det") || {}).innerText).slice(0, 360),
    okLabel: n((ok || {}).innerText),
    okFrei: !!ok && !ok.disabled,
    okTitel: ok ? n(ok.getAttribute("title")) : "",
    // `hatEingabe` ne parle QUE du motif : avant le 23.09 il disait « oui »
    // devant une boite qui ne portait que le mot, et le Pflicht se jugeait
    // alors sur le mauvais champ.
    hatEingabe: !!motivFeld,
    eingabeArt: motivFeld ? motivFeld.tagName.toLowerCase() : null,
    eingabeWert: motivFeld ? String(motivFeld.value || "") : null,
    hatWort: !!wortFeld,
    wort: wortFeld ? String(wortFeld.getAttribute("placeholder") || "") : null,
  };
});

/** REMPLIT CE QUE LA BOITE DEMANDE, et rend ce qu elle portait.
 *
 *  Les champs sont CONTROLES par React : poser `.value` ne suffit pas, il
 *  faut le setter natif du prototype puis un `input` qui bouillonne.
 *
 *  LE MOTIF RECOIT LA MARQUE DU LOT. Ce champ obligatoire devient ainsi une
 *  TRACE : le geste destructeur se reconnait ensuite dans le Verlauf et sur
 *  les cartes, et le tour suivant retrouve SON propre geste au lieu d en
 *  poser un second (idempotence).
 *
 *  UNE VALEUR DEJA ECRITE N EST JAMAIS ECRASEE (`eingabe.vorgabe`, n°124 :
 *  la boite sait pre-remplir le Treffpunkt ou le montant du). On la relit et
 *  on le DIT ; ecraser degraderait la saisie que l ecran propose. */
const dialogFuellen = (page, motiv) => ev(page, (m) => {
  const box = document.querySelector(".modal-bg .modal.frage-box");
  if (!box) return { da: false };
  const istWort = (el) => el.tagName === "INPUT"
    && String(el.getAttribute("autocapitalize") || "").toLowerCase() === "characters";
  const felder = [...box.querySelectorAll(".frage-voll")];
  const motivFeld = felder.find((x) => !istWort(x)) || null;
  const wortFeld = felder.find(istWort) || null;
  const schreiben = (el, wert) => {
    const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    el.focus();
    Object.getOwnPropertyDescriptor(proto, "value").set.call(el, String(wert));
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return el.value === String(wert);
  };
  const r = {
    da: true,
    motivFeld: motivFeld ? motivFeld.tagName.toLowerCase() : null,
    wortFeld: wortFeld ? wortFeld.tagName.toLowerCase() : null,
    wort: wortFeld ? String(wortFeld.getAttribute("placeholder") || "") : null,
    motiv: null, motivOk: null, motivVorgabe: null, wortOk: null,
  };
  if (motivFeld) {
    const schon = String(motivFeld.value || "").trim();
    if (schon) { r.motivVorgabe = schon; r.motiv = schon; r.motivOk = true; }
    else { r.motiv = String(m); r.motivOk = schreiben(motivFeld, String(m)); }
  }
  // Le placeholder EST le mot (Bestaetigen.jsx l. 124) et `wortStimmt`
  // compare des mots normalises (lib/frage.js l. 91) : le recopier suffit.
  if (wortFeld) r.wortOk = r.wort ? schreiben(wortFeld, r.wort) : false;
  return r;
}, motiv);

const dialogOk = (page) => ev(page, () => {
  const b = document.querySelector(".modal-bg .modal.frage-box .m-actions .btn-prim");
  if (!b || b.disabled) return false;
  b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
});

const dialogAbbrechen = (page) => ev(page, () => {
  const b = document.querySelector(".modal-bg .modal.frage-box .m-actions .btn-ghost");
  if (!b) return false;
  b.click(); return true;
});

const dialogOffen = (page) => ev(page, () => !!document.querySelector(".modal-bg .modal.frage-box"));

/** La boite nait apres un `await` de React : on la guette, on ne la suppose
 *  ni presente ni absente. */
const dialogAbwarten = (page, sekunden = 10) =>
  bisWahr(() => dialogOffen(page), (x) => x === true, sekunden, 300);

/** LA REPONSE COMPLETE A UNE BOITE : lire, remplir TOUT ce qu elle demande
 *  (le motif a la marque du lot, le mot recopie de son placeholder), relire,
 *  puis seulement confirmer.
 *
 *  ON NE CONTOURNE PAS LE CHAMP. Le bouton `disabled` n est jamais force, et
 *  la porte du magasin n est jamais appelee par-dessus l ecran : si le bouton
 *  reste ferme APRES le remplissage, on rend un refus qui NOMME le champ
 *  reste vide et le titre que le bouton ferme affiche (Bestaetigen.jsx
 *  l. 146-149 : « Zum Bestätigen dieses Wort eingeben » ou « Bitte das
 *  Pflichtfeld ausfüllen »). C est a l appelante d en faire un FAIL. */
async function dialogBestaetigen(page, motiv) {
  const vor = await dialogLesen(page);
  if (!vor) return { ok: false, grund: "la boite de la maison n est plus a l ecran au moment de repondre" };
  const gefuellt = await dialogFuellen(page, motiv);
  const etwas = !!(gefuellt && gefuellt.da && (gefuellt.motivFeld || gefuellt.wortFeld));
  // React re-rend apres l evenement : on laisse le bouton se rouvrir.
  if (etwas) await warten(300);
  const nach = await dialogLesen(page);
  if (!nach) return { ok: false, frage: vor, gefuellt, grund: "la boite s est refermee seule avant la confirmation" };
  if (!nach.okFrei) {
    const dit = (art, ok) => (art ? (ok ? "rempli" : "REFUSE l ecriture") : "aucun champ");
    return { ok: false, frage: vor, nachher: nach, gefuellt,
      grund: `la question « ${vor.kopf} » a ouvert et son bouton « ${nach.okLabel} » reste ferme apres avoir rempli`
        + ` ce qu elle demande — motif (${nach.eingabeArt || "—"}) : ${dit(gefuellt.motivFeld, gefuellt.motivOk)},`
        + ` mot « ${nach.wort || "—"} » : ${dit(gefuellt.wortFeld, gefuellt.wortOk)} ;`
        + ` le bouton ferme annonce : « ${nach.okTitel || "aucun titre"} »` };
  }
  const geklickt = await dialogOk(page);
  if (!geklickt) {
    return { ok: false, frage: vor, nachher: nach, gefuellt,
      grund: `le bouton « ${nach.okLabel} » de la question « ${vor.kopf} » s est rouvert puis n a pas pu etre clique` };
  }
  return { ok: true, frage: vor, nachher: nach, gefuellt };
}

// ------------------------------------------------------------
//  ATTEINDRE L ECRAN, PUIS L ONGLET.
// ------------------------------------------------------------

/** L ecran « Leistungsnachweise » (vue `ln`), racine `.ln-mgmt` rendue et sa
 *  barre d onglets peuplee. */
async function zumLn(page, o) {
  const schon = await ev(page, () => !!document.querySelector(".ln-mgmt .plan-toolbar .seg2 button"));
  if (!schon) {
    const nav = await naviZu(page, o, "PLANUNG", "Leistungsnachweise", { vue: "ln" });
    if (!nav.ok) return { ok: false, grund: `ecran « Leistungsnachweise » non atteint : ${nav.grund || "?"}`, nav };
  }
  const wurzel = await bisWahr(
    () => ev(page, () => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const b = [...document.querySelectorAll(".ln-mgmt .plan-toolbar .seg2 button")];
      return {
        da: !!document.querySelector(".ln-mgmt"),
        anzahl: b.length,
        labels: b.map((x) => n(x.innerText)),
        aktiv: n((b.find((x) => x.classList.contains("on")) || {}).innerText),
      };
    }),
    (x) => x.da && x.anzahl > 0, 30);
  if (!wurzel.ok) {
    return { ok: false, lu: wurzel.wert,
      grund: "la racine `.ln-mgmt` ou sa barre d onglets `.plan-toolbar .seg2` ne se rend pas" };
  }
  return { ok: true, leiste: wurzel.wert };
}

/** Un onglet par son RANG, puis la MARQUE de son ecran (le numero de section,
 *  qu aucune langue ne traduit). Un onglet clique n est pas un onglet atteint. */
async function segWaehlen(page, o, rang, secN) {
  const la = await zumLn(page, o);
  if (!la.ok) return la;
  const clic = await ev(page, (r) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const b = [...document.querySelectorAll(".ln-mgmt .plan-toolbar .seg2 button")];
    const el = b[r];
    if (!el) return { ok: false, grund: `aucun onglet au rang ${r} (la barre en porte ${b.length})`, labels: b.map((x) => n(x.innerText)) };
    el.scrollIntoView({ block: "center", behavior: "instant" }); el.click();
    return { ok: true, label: n(el.innerText), anzahl: b.length };
  }, rang);
  if (!clic.ok) return { ok: false, grund: clic.grund, lu: clic };
  const da = await bisWahr(
    () => ev(page, (m) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const ns = [...document.querySelectorAll(".ln-mgmt .sec .sec-n")].map((x) => n(x.innerText));
      return { marke: ns.includes(m), ns, aktiv: n((document.querySelector(".ln-mgmt .plan-toolbar .seg2 button.on") || {}).innerText) };
    }, secN),
    (x) => x.marke, 25);
  if (!da.ok) {
    return { ok: false, lu: { ...clic, ...(da.wert || {}) },
      grund: `l onglet de rang ${rang} (« ${clic.label} ») a ete clique mais la section « ${secN} » de son ecran ne parait pas` };
  }
  return { ok: true, ...clic, sektionen: da.wert.ns, aktiv: da.wert.aktiv };
}

const zuBoxen = (page, o) => segWaehlen(page, o, 0, "06");   // « Ohne LN (Zeitraum) »
const zuTagen = (page, o) => segWaehlen(page, o, 1, "07");   // « Nach Tag »
const zumVerlauf = (page, o) => segWaehlen(page, o, 8, "⟲"); // « Verlauf »

/** Le selecteur de semaine (WeekPicker, App.jsx l.2018 — `.wp`). On LIT la
 *  semaine ouverte ; on ne la deplace que vers l avant, et seulement quand le
 *  libelle se laisse lire. L application ouvre d elle-meme la semaine du jour
 *  de l horloge : dans un lauf sain, rien ne bouge ici. */
async function wocheLesen(page) {
  // CLAUSE 459 — `.wp select` est une JosanWahl (App.jsx l.3339) : le libelle
  // se lit sur le BOUTON, et les semaines dans sa feuille, qu il faut ouvrir.
  const w = hwWocheLesen ? await hwWocheLesen(page) : null;
  if (!w || !w.da) return { da: false, grund: w ? w.grund : "lecture impossible" };
  return { da: true, art: w.art, text: w.aktuell, index: w.gewaehlt, anzahl: w.optionen.length,
    alle: w.optionen.map((x) => x.text).slice(0, 30) };
}

/** « KW 41 · 05.10-11.10.26 » → la fenetre [debut, fin] en ISO, ou null. */
function wochenFenster(text) {
  const m = String(text || "").match(/(\d{2})\.(\d{2})-(\d{2})\.(\d{2})\.(\d{2})/);
  if (!m) return null;
  const [, jd, jm, ed, em, ey] = m;
  const jahrEnde = 2000 + Number(ey);
  const jahrAnfang = Number(jm) > Number(em) ? jahrEnde - 1 : jahrEnde;
  const iso = (y, mo, d) => `${y}-${mo}-${d}`;
  return { von: iso(jahrAnfang, jm, jd), bis: iso(jahrEnde, em, ed) };
}

/** La semaine ouverte couvre-t-elle le jour du lauf ? Rend ce qu on a lu : ce
 *  lot ne recule JAMAIS dans le temps (une semaine de septembre porterait la
 *  Monatssperre), il constate et le dit. */
async function wochePruefen(page) {
  const w = await wocheLesen(page);
  if (!w.da) return { ...w, deckt: null, grund: `le selecteur de semaine (.wp) n est pas lisible : ${w.grund}` };
  const f = wochenFenster(w.text);
  if (!f) return { ...w, deckt: null, grund: `libelle de semaine illisible dans cette langue : « ${w.text} »` };
  return { ...w, fenster: f, deckt: TAG_ISO >= f.von && TAG_ISO <= f.bis };
}

// ------------------------------------------------------------
//  LIRE LES CARTES.
// ------------------------------------------------------------

/** L etat d une carte, lu dans sa PREMIERE pastille d en-tete (point 2 de
 *  l en-tete). Sert aux deux vues : EintragCard et BoxCard partagent
 *  `.ln-card` et `.ln-card-h`. */
const KARTEN_LESER = function () {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const farbeVon = (kl) => (/\bgreen\b/.test(kl) ? "green" : /\bblue\b/.test(kl) ? "blue"
    : /\bred\b/.test(kl) ? "red" : /\bamber\b/.test(kl) ? "amber" : "");
  const STATUS = { green: "akzeptiert", blue: "eingereicht", red: "abgelehnt", amber: "angefordert" };
  const wurzel = document.querySelector(".ln-mgmt");
  if (!wurzel) return { da: false, karten: [] };
  // Les boxes deja zugeordnet vivent dans un <details> replie : on l ouvre,
  // sinon la moitie de l ecran reste invisible et « absente » se dirait a
  // tort. Ouvrir un <details> ne change rien au monde.
  for (const d of wurzel.querySelectorAll("details.ln-done")) d.open = true;
  const karten = [...wurzel.querySelectorAll(".ln-card")].map((el, i) => {
    const h = el.querySelector(".ln-card-h");
    const chips = h ? [...h.querySelectorAll(".wchip")].map((c) => ({ text: n(c.innerText), klasse: c.className })) : [];
    const farbe = chips[0] ? farbeVon(chips[0].klasse) : "";
    const dateiZeile = [...el.querySelectorAll(".ln-card-z")]
      .find((z) => [...z.querySelectorAll("button.linkbtn")].some((b) => /^(📎|✓)/.test(n(b.innerText))));
    const akt = el.querySelector(".ln-card-actions");
    const panel = [...el.querySelectorAll(".ln-panel")].map((p, pi) => ({
      pi,
      titel: n((p.querySelector(".ln-panel-t") || {}).innerText),
      // Audit lot 1 : le bouton d une liste de la maison n est pas un bouton
      // d action du panneau, et la liste se compte sous ses deux formes.
      knoepfe: [...p.querySelectorAll("button:not(.jw-knopf)")].map((b) => ({ text: n(b.innerText), klasse: b.className, zu: !!b.disabled })),
      selects: p.querySelectorAll("select, .jw-knopf").length,
      wchips: [...p.querySelectorAll(".wchip")].map((c) => n(c.innerText)),
      text: n(p.innerText).slice(0, 300),
    }));
    // Les pastilles PAR JOUR d une Baustellenbox (`.ln-card-z` en flex) :
    // vert = le haken LN est pose ce jour-la, ambre = pas encore.
    const tagZeile = [...el.querySelectorAll(".ln-card-z")]
      .find((z) => z.querySelectorAll(".wchip").length > 0 && !z.querySelector("button"));
    const tage = tagZeile ? [...tagZeile.querySelectorAll(".wchip")]
      .map((c) => ({ text: n(c.innerText), gruen: /\bgreen\b/.test(c.className) })) : [];
    return {
      i,
      tag: n((el.querySelector(".ln-card-tag") || {}).innerText),
      titel: n((el.querySelector(".ln-card-t") || {}).innerText).replace(/^🛠\s*/, ""),
      farbe, status: STATUS[farbe] || "?",
      statusText: chips[0] ? chips[0].text : "",
      // La pastille de PROVENANCE (QuelleChip, LnManagementView.jsx:66-71) :
      // un `.wchip` SANS classe de couleur, apres la pastille de statut.
      // « 🗂 » y dit que le LN vient du LN-Management — donc d un lot lnb.
      quelle: (chips.slice(1).find((c) => !/\b(green|blue|red|amber)\b/.test(c.klasse)) || {}).text || "",
      // La ligne Sakra / equipe (le premier `.ln-card-z`) : c est elle qui
      // nomme qui recevrait la cloche d un refus.
      sakraZeile: n((el.querySelector(".ln-card-z") || {}).innerText).slice(0, 160),
      ohneLn: chips.slice(1).some((c) => /\bred\b/.test(c.klasse)),
      ohneRe: chips.slice(1).some((c) => /\bamber\b/.test(c.klasse)),
      manuellMarke: chips.slice(1).some((c) => /\bblue\b/.test(c.klasse)),
      grau: n((el.querySelector(".ln-card-g") || {}).innerText),
      sakra: n((el.querySelector(".ln-sakra") || {}).innerText),
      dateien: dateiZeile ? [...dateiZeile.querySelectorAll("button.linkbtn")]
        .map((b, j) => ({ j, text: n(b.innerText), gelesen: /^✓/.test(n(b.innerText)) })) : [],
      dateiHinweis: dateiZeile ? n((dateiZeile.querySelector("span.fns") || {}).innerText) : "",
      ablBanner: n((el.querySelector(".ln-abl") || {}).innerText).slice(0, 240),
      aktionen: akt ? [...akt.querySelectorAll("button")].map((b) => ({
        text: n(b.innerText), klasse: b.className, zu: !!b.disabled, titel: n(b.getAttribute("title")) })) : [],
      panel, tage,
      text: n(el.innerText).slice(0, 420),
    };
  });
  const pille = document.querySelector(".ln-mgmt .plan-toolbar .conf-pill");
  return {
    da: true, anzahl: karten.length, karten,
    pille: pille ? n(pille.innerText) : null,
    okzeile: n((wurzel.querySelector(".okrow") || {}).innerText) || null,
    kpi: [...wurzel.querySelectorAll(".kpis .kpi")].map((k) => ({
      wert: n((k.querySelector(".kv") || {}).innerText), label: n((k.querySelector(".kl") || {}).innerText) })),
    banner: [...wurzel.querySelectorAll(".warn-gross")].map((b) => n(b.innerText).slice(0, 280)),
  };
};
const kartenLesen = (page) => ev(page, KARTEN_LESER);

/** LA FILE, PAS LA RACINE. `da` ne dit que « `.ln-mgmt` est montee » — c est
 *  vrai avec ZERO carte, pendant que React Query charge encore `state:ln` et la
 *  semaine, et `segWaehlen` n attend que le NUMERO de section, jamais la file.
 *  Une lecture prise une image trop tot conclut « aucune carte eingereicht » ou
 *  « aucune box n offre de Vorschlag » — et c est sur ce mensonge que
 *  s enchainaient les fabriques de precondition.
 *
 *  L ecran dit lui-meme quand la file est VIDE : il imprime une ligne `.okrow`
 *  (LnManagementView.jsx:984 et 998). Tant que ni carte ni `.okrow` ne parait,
 *  rien n a ete lu — on attend. */
const kartenAbwarten = async (page, sekunden = 25) => {
  const r = await bisWahr(() => kartenLesen(page), (x) => x.da && (x.anzahl > 0 || !!x.okzeile), sekunden);
  const w = r.wert || { da: false, anzahl: 0, karten: [] };
  return { ...w, geladen: r.ok };
};

/** Une carte que l application tient pour NON ZAEHLEND. `rangOf` commence par
 *  `if (!e.zaehlt) return 6` (management.js:82) et la trie donc EN DERNIER,
 *  alors que `arbeitsliste` la garde dans la file : `nachweisPflichtig` vaut
 *  « tout sauf Storniert » (management.js:178), si bien qu un Ausfallschicht
 *  reste du. Une telle carte, LN « eingereicht », est derniere chez l app et
 *  serait lue premiere par un tri naif — d ou un FAIL sur une liste
 *  parfaitement triee.
 *
 *  L ecran ne rend pas `zaehlt`, mais il imprime `statusLabel` dans
 *  `.ln-card-g` (LnManagementView.jsx:408-411), SANS le passer par tt(). Les
 *  trois libelles non zaehlenden viennent en clair de `statusWirkung`
 *  (lib/lohn.js:66-71) : « Storniert », « Ausfall · unbezahlt » et
 *  « Ausfall · Entscheidung offen ». Storniert ne parait jamais dans cette
 *  file ; « Ausfall · bezahlt », lui, COMPTE — et « unbezahlt » contient
 *  « bezahlt », donc il se teste en premier. */
const nichtZaehlend = (k) => {
  const g = String((k && k.grau) || "");
  return /Ausfall\s*·\s*unbezahlt/i.test(g) || /Ausfall\s*·\s*Entscheidung/i.test(g) || /\bStorniert\b/i.test(g);
};

// --- CE QUI EST A NOUS, lu a l ecran et a rien d autre (point 7). ---

/** Le Kasten du lot einsatzleiter-2 : un objet de la suite BE, jamais de la
 *  campagne. Tout ce qu il porte en LN vient d un lot lnb. */
const istEigenerKasten = (k) => !!k && String(k.titel || "").includes(EIGENE_BOX);

/** 24.09.2026 — LES KASTEN BE-EL2 ONT CHACUN UN ROLE. `includes("BE-EL2")`
 *  dit « objet de la suite BE, pas de la campagne » et reste la garde de
 *  propriete. Il ne CHOISIT plus : le lot des chaines pose, a cote du
 *  « Probekasten », un « Zielkasten » (la cible d un deplacement, qui doit
 *  rester SANS LN) et un « Anforderungskasten » (la box qu on reclame, qui
 *  doit rester « ohne LN »). Un depot sur l un d eux — et le depot prefere
 *  une box VIDE a notre propre temoin — detruirait la precondition de
 *  l ancre qui l attend. Le depot et les decisions vont au Probekasten ; la
 *  cible d un deplacement au Zielkasten ; l Anforderungskasten a personne. */
const PROBE_KASTEN = "BE-EL2 Probekasten";
const ZIEL_KASTEN = "BE-EL2 Zielkasten";
const ANFORDERUNGS_KASTEN = "BE-EL2 Anforderungskasten";
const istKasten = (titel, name) => String(titel || "").replace(/^[^\p{L}\p{N}]+/u, "").toLowerCase()
  .startsWith(name.toLowerCase());
const istProbeKasten = (k) => !!k && istKasten(k.titel, PROBE_KASTEN);

/** Une carte de JOUR est a nous quand elle vit sur un Kasten BE-EL2 ET que
 *  son fichier porte la marque (le nom du fichier se lit dans le bouton
 *  « 📎 … ») ou sa provenance est « 🗂 LN-Management ».
 *
 *  24.09.2026 (tour 4) — LA MARQUE SEULE NE SUFFIT PLUS. Le tour 3 (23.09,
 *  18:38, avant 79084441) a depose « vt2609-be-lnb-1-ouvrir-avant-decider-
 *  0923183847.png » sur la box de CAMPAGNE « VT2609-B01 Frankfurt » (repli
 *  « box ohne LN sans depot », supprime depuis). Au tour 4, cette carte du
 *  05.10 a ete reconnue « a nous » par sa seule marque, et « lnb-akzeptieren »
 *  l a ACCEPTEE (Verlauf : « ✓ LN akzeptiert · VT2609-B01 Frankfurt Sakra: M03
 *  Camille Perrin ») — st « geprueft », pruefer LN-Management, cloche au
 *  Sakra de la campagne. Un fichier a notre marque sur un jour de la campagne
 *  est un RESIDU a signaler au pupitre, jamais une carte a nous. */
const istEigeneKarte = (k) => !!k && istEigenerKasten(k) && (
  (k.dateien || []).some((d) => traegtMarke(d.text))
  || String(k.quelle || "").includes("🗂"));

/** Le rang du panneau d une box qui offre « 🗂 LN selbst hochladen »
 *  (le panneau « ⏳ Wartet… » d une box vide, ou le panneau de Vorschlag). */
const hochladenPanel = (k) => (k && k.panel || []).findIndex((p) => p.knoepfe.some((b) => b.text.includes("🗂") && !b.zu));

/** Une box SANS AUCUN depot : encore « ohne LN », pas de panneau de Vorschlag
 *  (donc aucun jour « eingereicht »/« abgelehnt », `boxHatUpload` faux), et
 *  la porte de depot offerte. Y deposer n ecrase rien, parce qu il n y a rien. */
const boxOhneDepot = (k) => !!k && k.ohneLn && vorschlagRang(k) < 0 && hochladenPanel(k) >= 0;

/** Une box dont le depot est LE NOTRE : encore « ohne LN », un depot present
 *  (panneau de Vorschlag), la provenance « 🗂 » (seuls les lots lnb deposent
 *  ainsi), et le titre du Kasten BE-EL2 ou d une carte que la file par jour
 *  vient de reconnaitre comme notre (`eigeneTitel`). Y redeposer remplace
 *  NOTRE rec — la porte garde l ancienne piece au `dateiPapierkorb`. */
const boxMitEigenemDepot = (k, eigeneTitel = new Set()) => !!k && k.ohneLn && vorschlagRang(k) >= 0
  && String(k.quelle || "").includes("🗂")
  && (istEigenerKasten(k) || eigeneTitel.has(k.titel));

/** Clique un bouton DANS la carte `i` : d abord dans sa barre d actions
 *  (`.ln-card-actions`), sinon dans son panneau `pi`. On vise le
 *  pictogramme (point 3) et, quand il est donne, la classe. Un bouton
 *  desactive n est jamais « clique » : le refus porte sa cause. */
const karteKlick = (page, { i, muster, klasse = null, pi = null, rang = null }) => ev(page, ({ i, muster, klasse, pi, rang }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const el = [...document.querySelectorAll(".ln-mgmt .ln-card")][i];
  if (!el) return { ok: false, grund: `aucune carte au rang ${i} a l ecran` };
  const wurzel = pi == null ? el.querySelector(".ln-card-actions") : [...el.querySelectorAll(".ln-panel")][pi];
  if (!wurzel) return { ok: false, grund: pi == null ? "la carte ne porte aucune barre d actions (.ln-card-actions)" : `la carte ne porte aucun panneau au rang ${pi}` };
  let kand = [...wurzel.querySelectorAll("button")];
  if (klasse) kand = kand.filter((b) => b.classList.contains(klasse));
  if (muster) kand = kand.filter((b) => n(b.innerText).includes(muster));
  if (rang != null) kand = kand.slice(rang, rang + 1);
  const alle = [...wurzel.querySelectorAll("button")].map((b) => n(b.innerText) + (b.disabled ? " [zu]" : ""));
  const b = kand[0];
  if (!b) return { ok: false, grund: `aucun bouton « ${muster || klasse || rang} » dans ce territoire`, knoepfe: alle };
  if (b.disabled) return { ok: false, zu: true, grund: `le bouton « ${n(b.innerText)} » est eteint`, titel: n(b.getAttribute("title")), knoepfe: alle };
  b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
  return { ok: true, text: n(b.innerText), knoepfe: alle };
}, { i, muster, klasse, pi, rang });

/** Ecrit dans le champ de motif d un panneau inline (`input.inp` ou
 *  `textarea.inp`), et rend l etat du bouton de validation AVANT et APRES :
 *  c est la preuve du « Grund ist Pflicht » que l ecran promet. */
const panelSchreiben = (page, { i, pi, wert, feldRang = 0 }) => ev(page, ({ i, pi, wert, feldRang }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const el = [...document.querySelectorAll(".ln-mgmt .ln-card")][i];
  const p = el ? [...el.querySelectorAll(".ln-panel")][pi] : null;
  if (!p) return { ok: false, grund: `aucun panneau au rang ${pi} de la carte ${i}` };
  const knopf = p.querySelector(".rowbtns button.btn-mini");
  const vorher = knopf ? { text: n(knopf.innerText), zu: !!knopf.disabled } : null;
  const felder = [...p.querySelectorAll("input.inp, textarea.inp")].filter((x) => x.type !== "checkbox");
  const f = felder[feldRang];
  if (!f) return { ok: false, vorher, grund: "le panneau ne porte aucun champ de motif (input.inp / textarea.inp)" };
  const proto = f.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, "value").set.call(f, String(wert));
  f.dispatchEvent(new Event("input", { bubbles: true }));
  f.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true, vorher, platzhalter: n(f.placeholder) };
}, { i, pi, wert, feldRang });

/** Pose la valeur d un `<select>` d un panneau PAR SA VALEUR (l identifiant
 *  du motif, la cle d une cible, une A-Nummer) : le LIBELLE des options
 *  passe par tt(), la valeur non.
 *
 *  `optionRang` compte a partir de la fin quand il est NEGATIF (-1 = la
 *  derniere option offerte) : c est ainsi qu on pose « bis = le dernier jour
 *  de la box » sans jamais avoir a deviner combien elle en porte. */
//
//  AUDIT DU 08.10.2026 (lot 1) · LES LISTES DES PANNEAUX SONT DES JOSANWAHL
//  (LnManagementView.jsx l.654 Ablehnungsgrund, l.670 cible ↔, l.898
//  A-Nummer, l.909-914 et l.946-951 Von/Bis). `p.querySelectorAll("select")`
//  ne trouvait plus rien. Sur la forme de la maison, le panneau recoit un
//  repere, les options se lisent feuille ouverte, et la VALEUR, absente du
//  DOM, se remplace ainsi :
//   · `wert` « #<rang> » : le rang lui-meme (c est ce que `panelListe` rend
//     pour une liste de la maison) ;
//   · `wert` d un motif de refus : son rang dans ABLEHNUNG_GRUENDE
//     (ln/management.js l.50, recopie ci-dessous) ;
//   · `optionRang` et `text` : sur les options UTILES, c est-a-dire hors de
//     la ligne d invite « — … — » (la valeur vide d avant).
const LN_ABLEHNUNG_IDS = ["unleserlich", "unvollstaendig", "unterschrift_fehlt", "falsches_datum", "falsche_baustelle", "falsches_formular", "sonstiges"];
const lnbPanelMarkieren = (page, i, pi) => ev(page, ({ i, pi }) => {
  const el = [...document.querySelectorAll(".ln-mgmt .ln-card")][i];
  const p = el ? [...el.querySelectorAll(".ln-panel")][pi] : null;
  document.querySelectorAll("[data-be-ziel=\"lnb-panel\"]").forEach((x) => x.removeAttribute("data-be-ziel"));
  if (!p) return { da: false };
  p.setAttribute("data-be-ziel", "lnb-panel");
  return { da: true, nativ: p.querySelectorAll("select").length, hauswahl: p.querySelectorAll(".jw-knopf").length };
}, { i, pi });
const LNB_PANEL = "[data-be-ziel=\"lnb-panel\"]";

/** Les options d une liste de panneau, sous la forme de la maison :
 *  `{ wert: "#<rang>", text, rang, invite }`. */
async function lnbPanelOptionen(page, rang) {
  const o = await wahlOptionenLesen(page, { innerhalb: LNB_PANEL, index: rang });
  if (!o.ok) return { ok: false, grund: o.grund };
  return { ok: true, optionen: o.optionen.map((x, j) => ({ wert: /^—/.test(x.text) ? "" : `#${j}`, text: x.text, rang: j, gesperrt: x.gesperrt })) };
}

async function panelSelect(page, args) {
  const { i, pi, rang = 0, wert = null, optionRang = null, text = null } = args;
  const m = await lnbPanelMarkieren(page, i, pi);
  if (!m.da) return { ok: false, grund: `aucun panneau au rang ${pi} de la carte ${i}` };
  if (m.nativ || !m.hauswahl) return panelSelectRoh(page, args);
  const l = await lnbPanelOptionen(page, rang);
  if (!l.ok) return { ok: false, grund: `le panneau ne porte pas de liste lisible au rang ${rang} : ${l.grund}` };
  const optionen = l.optionen;
  const frei = optionen.filter((x) => x.wert !== "");
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  let opt = null;
  if (wert != null) {
    const w = String(wert);
    if (w.startsWith("#")) opt = optionen[Number(w.slice(1))] || null;
    else if (LN_ABLEHNUNG_IDS.includes(w)) opt = optionen[LN_ABLEHNUNG_IDS.indexOf(w)] || null;
  } else if (text != null) opt = frei.find((x) => n(x.text).includes(n(text))) || null;
  else {
    const r = optionRang == null ? 0 : (optionRang < 0 ? frei.length + optionRang : optionRang);
    opt = frei[r] || null;
  }
  if (!opt) {
    return { ok: false, optionen,
      grund: wert != null ? `la valeur « ${wert} » n est pas offerte (ou ne se retrouve pas sur la liste de la maison, dont la valeur n est pas dans le DOM)`
        : text != null ? `aucune option ne porte « ${text} » (${frei.map((x) => n(x.text)).join(" | ") || "liste vide"})`
          : `la liste n offre pas d option au rang ${optionRang} (${frei.length} option(s) utile(s))` };
  }
  const r = await waehlen(page, null, { innerhalb: LNB_PANEL, index: rang }, opt.rang, { marke: `lnb-panel-${rang}` });
  if (!r.ok) return { ok: false, optionen, grund: r.grund };
  return { ok: true, gewaehlt: { wert: wert != null ? String(wert) : opt.wert, text: r.text }, optionen, art: r.art };
}

const panelSelectRoh = (page, { i, pi, rang = 0, wert = null, optionRang = null, text = null }) => ev(page, ({ i, pi, rang, wert, optionRang, text }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const el = [...document.querySelectorAll(".ln-mgmt .ln-card")][i];
  const p = el ? [...el.querySelectorAll(".ln-panel")][pi] : null;
  if (!p) return { ok: false, grund: `aucun panneau au rang ${pi} de la carte ${i}` };
  const sel = [...p.querySelectorAll("select")][rang];
  if (!sel) return { ok: false, grund: `le panneau ne porte pas de liste au rang ${rang}` };
  const optionen = [...sel.options].map((x) => ({ wert: x.value, text: n(x.text) }));
  const frei = [...sel.options].filter((x) => x.value !== "");
  const r = optionRang == null ? 0 : (optionRang < 0 ? frei.length + optionRang : optionRang);
  // 24.09.2026 — `text` : l option qui PORTE ce texte (l A-Nummer du moyeu),
  // jamais « la premiere venue », qui pouvait etre une A-Nummer de la campagne.
  const opt = wert != null
    ? [...sel.options].find((x) => x.value === String(wert))
    : text != null ? frei.find((x) => n(x.text).includes(n(text)))
      : frei[r];
  if (!opt) {
    return { ok: false, optionen,
      grund: wert != null ? `la valeur « ${wert} » n est pas offerte`
        : text != null ? `aucune option ne porte « ${text} » (${frei.map((x) => n(x.text)).join(" | ") || "liste vide"})`
          : `la liste n offre pas d option au rang ${optionRang} (${frei.length} option(s) utile(s))` };
  }
  Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(sel, opt.value);
  sel.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true, gewaehlt: { wert: opt.value, text: n(opt.text) }, optionen };
}, { i, pi, rang, wert, optionRang, text });

/** Coche (ou decoche) la case a cocher d un panneau — « Nur im
 *  Einsatzzeitraum » du panneau A-Nummer. */
const panelHaken = (page, { i, pi, an = true }) => ev(page, ({ i, pi, an }) => {
  const el = [...document.querySelectorAll(".ln-mgmt .ln-card")][i];
  const p = el ? [...el.querySelectorAll(".ln-panel")][pi] : null;
  const c = p ? p.querySelector('input[type="checkbox"]') : null;
  if (!c) return { ok: false, grund: "le panneau ne porte aucune case a cocher" };
  if (!!c.checked !== !!an) c.click();
  return { ok: true, gesetzt: !!c.checked };
}, { i, pi, an });

/** Referme tous les panneaux ouverts d une carte. Trois etats de panneau sont
 *  INDEPENDANTS dans le composant (anrZiel, alleZiel, zeitraumZiel) : ouvrir
 *  le second sans fermer le premier laisserait deux panneaux jumeaux a
 *  l ecran, et le rang d un panneau ne voudrait plus rien dire.
 *
 *  ON NE CLIQUE QUE « Abbrechen », ET ON LE RECONNAIT A CE QU IL N A PAS DE
 *  PICTOGRAMME. Prendre « le dernier linkbtn de la rangee » aurait declenche
 *  « 🗂 LN selbst hochladen » du panneau de Vorschlag et du panneau
 *  « ⏳ Wartet auf den Leistungsnachweis » : un `<input type=file>` cache,
 *  donc la boite de fichiers du systeme, que rien ne sait refermer. Tous les
 *  boutons de cet ecran portent un pictogramme SAUF celui qui annule. */
const panelsSchliessen = (page, i) => ev(page, (i) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const BILD = /[←-➿€⬀-⯿]|[\uD83C-\uDBFF][\uDC00-\uDFFF]/;
  const el = [...document.querySelectorAll(".ln-mgmt .ln-card")][i];
  if (!el) return { zu: 0 };
  let zu = 0; const gemieden = [];
  for (const p of [...el.querySelectorAll(".ln-panel")]) {
    for (const b of [...p.querySelectorAll(".rowbtns button.linkbtn")]) {
      const t = n(b.innerText);
      if (!t || BILD.test(t)) { gemieden.push(t); continue; }
      b.click(); zu++;
    }
  }
  return { zu, gemieden };
}, i);

/** Le rang du panneau dont le titre porte `muster` (le pictogramme). */
const panelRang = (karte, muster) => (karte.panel || []).findIndex((p) => p.titel.includes(muster));

/** Le panneau « Vorschlag Leistungszeitraum » d une Baustellenbox : le seul
 *  qui porte un `btn-mini green` ET au moins cinq boutons (le panneau
 *  « ⏳ Wartet auf den Leistungsnachweis » n en a que deux, et pas de vert). */
const vorschlagRang = (karte) => (karte.panel || []).findIndex((p) =>
  p.knoepfe.length >= 5 && p.knoepfe.some((k) => /btn-mini/.test(k.klasse) && /green/.test(k.klasse)));

// ------------------------------------------------------------
//  LE VERLAUF — la seconde preuve (point 5 de l en-tete).
// ------------------------------------------------------------

const verlaufLesen = (page) => ev(page, () => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sek = [...document.querySelectorAll(".ln-mgmt .sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "⟲");
  if (!sek) return { da: false, anzahl: 0, zeilen: [] };
  const zeilen = [...sek.querySelectorAll(".ln-vrow")].map((r) => {
    const c = r.querySelector(".wchip");
    return {
      ic: n(c && c.innerText), klasse: c ? c.className : "",
      titel: n((r.querySelector("b") || {}).innerText),
      text: n(r.innerText).slice(0, 240),
    };
  });
  return { da: true, anzahl: zeilen.length, kopf: n((sek.querySelector(".sec-t") || {}).innerText),
    zeilen: zeilen.slice(0, 8), leer: !!sek.querySelector(".empty") };
});

/** L etat du Verlauf AVANT un geste : son compte ET le texte de sa ligne de
 *  tete. Le COMPTE seul ne suffit pas — le journal est borne a 500 entrees
 *  (EVENTLOG_MAX) : au plafond, une ecriture neuve en chasse une ancienne et
 *  le compte ne bouge pas. On garde donc les deux, et « quelque chose a
 *  change » vaut : le compte a monte OU la tete a change de texte. */
async function verlaufStand(page, o) {
  const nav = await zumVerlauf(page, o);
  if (!nav.ok) return { ok: false, grund: nav.grund };
  const l = await bisWahr(() => verlaufLesen(page), (x) => x.da, 20);
  const w = l.wert || {};
  return { ok: !!w.da, anzahl: w.anzahl == null ? null : w.anzahl,
    kopfText: w.zeilen && w.zeilen[0] ? w.zeilen[0].text : null, kopf: w.zeilen ? w.zeilen[0] : null };
}

/** Apres un geste : la ligne EN TETE du Verlauf porte-t-elle ce qu on vient
 *  de poser ? `muster` est ce qui doit s y lire (le nom de la Baustelle, ou
 *  le nom brut de l action quand elle n a pas de libelle — point 6) ; `ic` le
 *  pictogramme de sa puce, qu aucune langue ne traduit ; `stand` l etat lu
 *  avant le geste, qui sert a exiger que la tete ait REELLEMENT bouge. */
async function verlaufPruefen(page, o, { muster = null, ic = null, stand = null, sekunden = 45 }) {
  const nav = await zumVerlauf(page, o);
  if (!nav.ok) return { ok: false, grund: nav.grund };
  const treffer = (v) => {
    if (!v || !v.da || !v.zeilen.length) return false;
    const kopf = v.zeilen[0];
    if (muster && !kopf.text.includes(muster)) return false;
    if (ic && kopf.ic !== ic) return false;
    if (stand && stand.ok) {
      const gewachsen = stand.anzahl != null && v.anzahl > stand.anzahl;
      const anders = stand.kopfText != null && kopf.text !== stand.kopfText;
      if (!gewachsen && !anders) return false;
    }
    return true;
  };
  const r = await bisWahr(() => verlaufLesen(page), treffer, sekunden, 1200);
  return {
    ok: r.ok, gesucht: { muster, ic, vorher: stand ? { anzahl: stand.anzahl, kopfText: stand.kopfText } : null },
    kopf: r.wert && r.wert.zeilen && r.wert.zeilen[0] ? r.wert.zeilen[0] : null,
    anzahl: r.wert ? r.wert.anzahl : null,
    ersteZeilen: r.wert ? (r.wert.zeilen || []).slice(0, 3) : null,
    ...(r.ok ? {} : { grund: `aucune ligne neuve en tete du Verlauf ne porte ${muster ? `« ${muster} »` : "le geste"}${ic ? ` (pictogramme « ${ic} »)` : ""} en ${sekunden} s` }),
  };
}

// ------------------------------------------------------------
//  LES PRECONDITIONS (point 7 de l en-tete). Aucune ne DEFAIT le monde :
//  elles cherchent ce que l ecran offre deja, et rendent la main quand il
//  n offre rien.
// ------------------------------------------------------------

/** La memoire de ce lancement. Elle sert a une seule chose : savoir ce que CE
 *  lot a pose lui-meme, pour n autoriser a le defaire que cela.
 *   · `akzeptiertTitel/Tag` : la carte que le lot a acceptee. Seule celle-la
 *     peut etre reprise (`lnb-akzeptanz-zurueck`) ou decouplee
 *     (`lnb-entkoppeln`) — on connait alors son `st` (« geprueft »), et on ne
 *     defait qu une decision qui n existait pas avant le lauf.
 *   · `eigeneBoxen` : les Baustellenboxen dont CE lancement a pose la
 *     Zuordnung de Leistungszeitraum. Seules celles-la peuvent etre rouvertes
 *     pour se refaire un panneau de Vorschlag. */
const SPUR = { akzeptiertTitel: null, akzeptiertTag: null, eingereichtTitel: null, eingereichtTag: null, eigeneBoxen: [] };

const gleicheKarte = (k, titel, tag) => !!k && !!titel && k.titel === titel && (!tag || k.tag === tag);

/** Retrouve une carte par son nom (et sa journee) APRES un aller-retour a un
 *  autre onglet ou apres une ecriture : les deux files se RETRIENT a chaque
 *  changement d etat (`rangOf`, management.js:82), et un rang garde en memoire
 *  ne designe alors plus la meme carte. Rend le rang, ou le repli donne. */
async function karteWiederfinden(page, titel, tag, repli) {
  const e = await kartenLesen(page);
  const i = e.karten.findIndex((k) => gleicheKarte(k, titel, tag));
  return { i: i >= 0 ? i : repli, gefunden: i >= 0, etat: e };
}

/** Ouvre TOUS les fichiers d une carte et rend ce que l ecran dit du verrou
 *  avant et apres. C est le geste `lnb-ouvrir-avant-decider`, isole ici parce
 *  que trois autres gestes en ont besoin pour pouvoir decider. */
async function dateienOeffnen(page, karteIdx) {
  const vorher = await kartenLesen(page);
  const k = vorher.karten[karteIdx];
  if (!k) return { ok: false, grund: `aucune carte au rang ${karteIdx}` };
  if (!k.dateien.length) {
    return { ok: false, karte: k,
      grund: `la carte « ${k.titel} · ${k.tag} » ne porte aucun fichier : le verrou « zuerst öffnen » ne peut pas s y exercer` };
  }
  const toasts = [];
  for (let j = 0; j < k.dateien.length; j++) {
    const clic = await ev(page, ({ i, j }) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const el = [...document.querySelectorAll(".ln-mgmt .ln-card")][i];
      if (!el) return { ok: false, grund: "carte disparue" };
      const zeile = [...el.querySelectorAll(".ln-card-z")]
        .find((z) => [...z.querySelectorAll("button.linkbtn")].some((b) => /^(📎|✓)/.test(n(b.innerText))));
      const b = zeile ? [...zeile.querySelectorAll("button.linkbtn")][j] : null;
      if (!b) return { ok: false, grund: `aucun bouton de fichier au rang ${j}` };
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
      return { ok: true, text: n(b.innerText) };
    }, { i: karteIdx, j });
    if (!clic.ok) return { ok: false, karte: k, grund: clic.grund };
    // L ouverture marque le FICHIER lu (LnManagementView.jsx:238-245) : on
    // attend que sa puce passe de 📎 a ✓, jamais un delai devine.
    await bisWahr(
      () => ev(page, ({ i, j }) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const el = [...document.querySelectorAll(".ln-mgmt .ln-card")][i];
        const zeile = el ? [...el.querySelectorAll(".ln-card-z")]
          .find((z) => [...z.querySelectorAll("button.linkbtn")].some((b) => /^(📎|✓)/.test(n(b.innerText)))) : null;
        const b = zeile ? [...zeile.querySelectorAll("button.linkbtn")][j] : null;
        return b ? /^✓/.test(n(b.innerText)) : null;
      }, { i: karteIdx, j }),
      (x) => x === true, 12, 300);
    const t = await toastsSammeln(page, 2);
    toasts.push(...t.kurz);
  }
  const nach = await kartenLesen(page);
  const k2 = nach.karten[karteIdx];
  return {
    ok: !!k2 && k2.dateien.every((d) => d.gelesen),
    vorher: { dateien: k.dateien, hinweis: k.dateiHinweis, aktionen: k.aktionen },
    nachher: k2 ? { dateien: k2.dateien, hinweis: k2.dateiHinweis, aktionen: k2.aktionen } : null,
    toasts: [...new Set(toasts)],
    ...(k2 && k2.dateien.every((d) => d.gelesen) ? {} : { grund: "un fichier au moins reste marque « 📎 » (non lu) apres son ouverture" }),
  };
}

/** LE DEPOT DE NOTRE TEMOIN SUR UNE BOX (point 7). Vue par Baustellenbox.
 *
 *  Le bouton « 🗂 LN selbst hochladen » ne fait que cliquer l `<input
 *  type=file>` cache ; on arme `page.waitForFileChooser` AVANT le clic, dans
 *  le meme `Promise.all`, et on sert le PNG au selecteur intercepte. Aucune
 *  fenetre native ne s ouvre. `onFilePicked` (LnManagementView.jsx:402-412)
 *  ne fait rien quand `uploadBox.current` est vide : seul le clic sur LE
 *  bouton de LA box la remplit — servir l input directement ne deposerait
 *  rien, et c est pour cela qu on passe par le selecteur.
 *
 *  LES GARDES SONT ICI, PAS SEULEMENT CHEZ L APPELANTE : jamais une box qui
 *  porte un LN, jamais une box qui porte le depot d un autre (la porte
 *  REMPLACE le rec de la cle — la piece du Sakra partirait au Papierkorb sans
 *  que rien ne la rende a la campagne).
 *
 *  L EFFET SE LIT SUR LA BOX, ET C EST UN FAIT NOUVEAU : « Eingereicht », la
 *  provenance « 🗂 » et le panneau de Vorschlag — absents tant qu aucun LN
 *  n est arrive. Le refus se lit dans la meme boucle (point 10) ; le seul
 *  mot de refus qui n est PAS un toast d erreur est le warn « Keine Schicht
 *  zum Zuordnen » (hooks.js:619), qu on cherche apres coup. */
async function boxHochladen(page, o, { titel, anker, eigeneTitel = new Set() }) {
  const nav = await zuBoxen(page, o);
  if (!nav.ok) return { ok: false, grund: nav.grund };
  const vor = await kartenAbwarten(page);
  const i = vor.karten.findIndex((k) => k.titel === titel);
  const k = vor.karten[i];
  if (!k) return { ok: false, grund: `la box « ${titel} » n est plus a l ecran dans « Ohne LN (Zeitraum) »` };
  if (!k.ohneLn) {
    return { ok: false, karte: k, grund: `la box « ${titel} » porte deja un LN (« ${k.statusText} », sans pastille « ohne LN ») : ce lot n y depose rien` };
  }
  if (vorschlagRang(k) >= 0 && !boxMitEigenemDepot(k, eigeneTitel)) {
    return { ok: false, karte: k,
      grund: `la box « ${titel} » porte deja le depot d un autre (provenance « ${k.quelle || "?"} ») : deposer par-dessus remplacerait son rec et emporterait sa piece` };
  }
  const pi = hochladenPanel(k);
  if (pi < 0) {
    return { ok: false, karte: k, grund: `la box « ${titel} » n offre pas « 🗂 LN selbst hochladen »`,
      panels: k.panel.map((p) => ({ titel: p.titel, knoepfe: p.knoepfe.map((b) => b.text) })) };
  }
  const pfad = pngSchreiben(anker);
  const datei = basename(pfad);
  let chooser = null;
  try {
    const [ch, clic] = await Promise.all([
      page.waitForFileChooser({ timeout: 20000 }),
      karteKlick(page, { i, pi, muster: "🗂", klasse: "linkbtn" }),
    ]);
    if (!clic.ok) { try { await ch.cancel(); } catch { /* rien a refermer */ } return { ok: false, karte: k, grund: clic.grund, knoepfe: clic.knoepfe }; }
    chooser = ch;
  } catch (e) {
    return { ok: false, karte: k, pfad, datei, grund: `le selecteur de fichier ne s est pas ouvert apres « 🗂 LN selbst hochladen » : ${String((e && e.message) || e).slice(0, 160)}` };
  }
  try { await chooser.accept([pfad]); }
  catch (e) { return { ok: false, karte: k, pfad, datei, grund: `le selecteur n a pas pris le fichier : ${String((e && e.message) || e).slice(0, 160)}` }; }

  const nach = await bisWahrOderFehler(page, async () => {
    const e = await kartenLesen(page);
    return e.karten.find((x) => x.titel === titel) || null;
  }, (x) => x && x.status === "eingereicht" && String(x.quelle || "").includes("🗂") && vorschlagRang(x) >= 0, SCHREIB_WARTE_S, 900);
  const schreib = await schreibungenAbwarten(page, 120);
  if (!nach.ok) {
    const warn = (nach.toasts || []).find((t) => /Keine Schicht zum Zuordnen/i.test(t)) || null;
    return { ok: false, pfad, datei, toasts: nach.toasts, schreib, nachher: nach.wert,
      grund: nach.fehler ? `la porte a refuse : « ${nach.fehler} »`
        : warn ? `l ecran a refuse : « ${warn} » (la box n a aucun jour zaehlend a servir)`
        : `le fichier a ete servi au selecteur mais la box « ${titel} » ne relit ni « Eingereicht », ni la provenance « 🗂 », ni le panneau de Vorschlag en ${SCHREIB_WARTE_S} s (lue : « ${nach.wert ? `${nach.wert.statusText} · ${nach.wert.quelle}` : "aucune carte"} »)` };
  }
  return { ok: true, pfad, datei, toasts: nach.toasts, schreib, box: nach.wert };
}

/** LA BOX D UN DEPOT, choisie dans cet ordre : (1) le Kasten BE-EL2 vide ;
 *  (2) le Kasten BE-EL2 qui ne porte que NOTRE depot (redepot apres un refus) ;
 *  (3) a defaut, une box « ohne LN » de la semaine SANS AUCUN depot — la
 *  seule ou deposer n ecrase rien. Jamais une box qui porte un LN, jamais le
 *  depot d un Sakra, jamais une box dont une JUMELLE de meme nom porte un
 *  depot etranger ou un LN : `lnSelbstHochladen` (hooks.js:641-645) propage
 *  le rec aux boxes de meme nom et meme A-Nummer, et l ecran ne dit ce rayon
 *  qu apres coup. `nurEigenerKasten` n admet que (1) et (2). */
function depotBoxWaehlen(etat, { eigeneTitel = new Set(), nurEigenerKasten = false, kasten = null } = {}) {
  const alle = etat.karten || [];
  const fremdBelegt = (x) => !x.ohneLn || (vorschlagRang(x) >= 0 && !boxMitEigenemDepot(x, eigeneTitel));
  const zwillingBelegt = (k) => alle.some((x) => x !== k && x.titel === k.titel && fremdBelegt(x));
  const leer = alle.filter((k) => boxOhneDepot(k) && !zwillingBelegt(k));
  const eigen = alle.filter((k) => boxMitEigenemDepot(k, eigeneTitel) && !zwillingBelegt(k));
  // 24.09.2026 — LE PROBEKASTEN SEUL. `istEigenerKasten` attrape aussi le
  // Zielkasten et l Anforderungskasten ; et `leer` passant AVANT `eigen`, le
  // depot aurait pris une de ces boxes vides plutot que le Probekasten qui
  // porte deja notre temoin — detruisant la precondition de l ancre qui l attend.
  // 24.09.2026 — LA BOX DE L ANCRE, QUAND ELLE EN A UNE (`kasten` = son role
  // dans la famille lnb) : elle seule, vide d abord, portant notre seul depot
  // ensuite. Jamais le Probekasten, jamais la box d une autre ancre.
  if (kasten) {
    const lnbLeer = leer.find((k) => istLnbBox(k.titel, kasten));
    if (lnbLeer) return { karte: lnbLeer, weg: `box « ${lnbTitel(kasten)} », sans aucun depot` };
    const lnbEigen = eigen.find((k) => istLnbBox(k.titel, kasten));
    if (lnbEigen) return { karte: lnbEigen, weg: `box « ${lnbTitel(kasten)} », portant deja notre seul depot (redepot)` };
    return {
      karte: null,
      grund: `la box « ${lnbTitel(kasten)} » n est pas a l ecran, ou n est ni vide ni porteuse de notre seul depot — ${lnbVoraussetzung(kasten)}`,
      angeboten: alle.filter((k) => istLnbKasten(k.titel)).slice(0, 14).map((k) => ({ titel: k.titel, tag: k.tag, status: k.status, ohneLn: k.ohneLn, quelle: k.quelle, vorschlag: vorschlagRang(k) >= 0 })),
    };
  }
  const el2Leer = leer.find(istProbeKasten);
  if (el2Leer) return { karte: el2Leer, weg: `Kasten ${PROBE_KASTEN}, sans aucun depot` };
  const el2Eigen = eigen.find(istProbeKasten);
  if (el2Eigen) return { karte: el2Eigen, weg: `Kasten ${PROBE_KASTEN}, portant deja notre seul depot (redepot)` };
  // 23.09.2026 — PLUS AUCUN REPLI SUR UNE BOX DE LA CAMPAGNE. Le cas (3) posait
  // le temoin sur « une box ohne LN de la semaine, sans depot » quand BE-EL2
  // manquait. C est DESTRUCTEUR : `hooks.js#lnSelbstHochladen` ferme la
  // reclamation de la campagne (`lnAnfrageRepository.erledigen` : status
  // erledigt, erledigtAm, erledigtGrund), et `lnHochladen` reecrit par
  // `gleicheBaustellenLnRec` toutes les boxes de meme nom et meme A-Nummer, y
  // compris celles qui portent un LN de Sakra (`ersetzt`, Papierkorb : la
  // Prüfung est perdue). Aucune porte ne retire un enregistrement `state:ln`.
  // Seul le Kasten BE-EL2 convient ; s il manque, c est une precondition
  // (einsatzleiter-2 le pose), jamais une box a emprunter. `nurEigenerKasten`
  // ne change plus rien : il est toujours vrai.
  void leer; void nurEigenerKasten;
  return {
    karte: null,
    grund: `aucun Kasten « ${PROBE_KASTEN} … » vide ou portant notre seul depot dans la semaine ouverte — precondition : le Kasten « ${PROBE_KASTEN} … » que le lot einsatzleiter-2 pose le jeudi de la semaine ouverte, sans LN. Aucune box de la campagne n est empruntee (repli supprime le 23.09) : y deposer fermerait sa reclamation et reecrirait ses jumelles (hooks.js#lnSelbstHochladen, gleicheBaustellenLnRec) ; le Zielkasten et l Anforderungskasten gardent leur role`,
    angeboten: alle.slice(0, 12).map((k) => ({ titel: k.titel, tag: k.tag, status: k.status, ohneLn: k.ohneLn, quelle: k.quelle, vorschlag: vorschlagRang(k) >= 0 })),
  };
}

/** NOTRE CARTE « eingereicht » AVEC FICHIER, fabriquee s il le faut — toujours
 *  de facon reversible et idempotente (point 7). Vue par jour a l arrivee.
 *   1. elle existe deja (marque BE-LNB dans le nom du fichier, ou Kasten BE-EL2
 *      de provenance 🗂) et elle est « eingereicht » → on la prend ;
 *   2. elle existe en « akzeptiert » → on reprend NOTRE acceptation (« ↩ ») :
 *      la porte n efface que notre propre pruefer, et elle redevient
 *      « eingereicht » ;
 *   3. elle existe en « abgelehnt » → on redepose le temoin sur SA box ;
 *   4. elle n existe pas → on depose sur le Kasten BE-EL2 vide, a defaut sur
 *      une box « ohne LN » sans aucun depot.
 *  `nurEigenerKasten` : la carte doit vivre sur le Kasten BE-EL2 (le refus).
 *  Rend { ok, i, karte, etat, vorbedingung } ; `vorbedingung` dit ce qui a
 *  ete fabrique et par quel chemin, pour que `lu` le redise. */
async function eigeneKarteSichern(page, o, { anker = "lnb", nurEigenerKasten = false, kasten = null } = {}) {
  const vorbedingung = { fabriziert: false, wie: null, schritte: [] };
  // 24.09.2026 : `kasten` (un role de la famille lnb) borne la carte a SA box ;
  // sans lui, la carte est celle du Probekasten et jamais une box de la famille.
  const passt = (k) => istEigeneKarte(k) && (kasten ? istLnbBox(k.titel, kasten) : !istLnbKasten(k.titel))
    && (!nurEigenerKasten || istEigenerKasten(k));
  const fertig = (x) => x.k.status === "eingereicht" && x.k.dateien.length > 0;
  const suchen = async () => {
    const nav = await zuTagen(page, o);
    if (!nav.ok) return { ok: false, grund: nav.grund };
    const etat = await kartenAbwarten(page);
    if (!etat.geladen) {
      return { ok: false, etat, grund: "la file par jour ne s est pas chargee : ni carte ni ligne « Alle Baustellen dieser Woche haben LN und RE » en 25 s" };
    }
    return { ok: true, etat, eigene: etat.karten.map((k, i) => ({ k, i })).filter((x) => passt(x.k)) };
  };
  const gefunden = (s, titel = null) => {
    const t = (titel && s.eigene.find((x) => fertig(x) && x.k.titel === titel)) || s.eigene.find(fertig);
    return t ? { ok: true, i: t.i, karte: t.k, etat: s.etat, vorbedingung } : null;
  };

  let s = await suchen();
  if (!s.ok) return { ...s, vorbedingung };
  const schon = gefunden(s);
  if (schon) {
    vorbedingung.wie = "eine eigene Karte « eingereicht » mit Datei lag schon vor (Marke BE-LNB, Idempotenz) — nichts wurde geschrieben";
    return schon;
  }

  // 2. Notre carte est « akzeptiert » : on reprend NOTRE acceptation.
  const gruen = s.eigene.find((x) => x.k.status === "akzeptiert" && x.k.dateien.length > 0
    && x.k.aktionen.some((a) => a.text.includes("↩") && !a.zu));
  if (gruen) {
    const r = await akzeptanzZurueckPosieren(page, gruen.i, `${MARKE} · Vorbedingung ${anker}: eigene Annahme zurücknehmen`);
    vorbedingung.schritte.push({ schritt: "eigene Annahme zurückgenommen", karte: `${gruen.k.titel} · ${gruen.k.tag}`, ok: r.ok, grund: r.grund || null, toasts: r.toasts || null });
    if (!r.ok) {
      return { ok: false, etat: s.etat, vorbedingung, monatssperre: !!r.monatssperre,
        grund: `notre carte « ${gruen.k.titel} · ${gruen.k.tag} » est « akzeptiert » et la reprise de notre acceptation n aboutit pas : ${r.grund}` };
    }
    vorbedingung.fabriziert = true;
    vorbedingung.wie = `die eigene Annahme auf « ${gruen.k.titel} · ${gruen.k.tag} » wurde zurückgenommen — die Karte ist wieder « eingereicht »`;
    s = await suchen();
    if (!s.ok) return { ...s, vorbedingung };
    const wieder = gefunden(s, gruen.k.titel);
    if (wieder) return wieder;
    return { ok: false, etat: s.etat, vorbedingung,
      grund: `la reprise a ete confirmee, mais « ${gruen.k.titel} · ${gruen.k.tag} » ne se relit pas « eingereicht » avec son fichier dans la file par jour` };
  }

  // 3./4. Depot du temoin — sur la box de notre carte refusee, sinon sur une box libre.
  const eigeneTitel = new Set(s.eigene.map((x) => x.k.titel));
  const rot = s.eigene.find((x) => x.k.status === "abgelehnt");
  const boxNav = await zuBoxen(page, o);
  if (!boxNav.ok) return { ok: false, vorbedingung, grund: boxNav.grund };
  const boxen = await kartenAbwarten(page);
  if (!boxen.geladen) {
    return { ok: false, etat: boxen, vorbedingung, grund: "la vue par Baustellenbox ne s est pas chargee : ni box ni ligne « Alle Baustellenboxen dieser Woche haben ihren LN-Zeitraum zugeordnet » en 25 s" };
  }
  let wahl = null;
  if (rot) {
    const b = boxen.karten.find((k) => k.titel === rot.k.titel && boxMitEigenemDepot(k, eigeneTitel));
    if (b) wahl = { karte: b, weg: `la box de notre carte refusee « ${rot.k.titel} » (redepot par-dessus NOTRE rec)` };
  }
  if (!wahl) wahl = depotBoxWaehlen(boxen, { eigeneTitel, nurEigenerKasten, kasten });
  if (!wahl.karte) {
    return { ok: false, etat: boxen, vorbedingung, angeboten: wahl.angeboten,
      grund: `aucune carte a nous dans la file par jour (marque BE-LNB) et aucune box ou deposer un temoin : ${wahl.grund}` };
  }
  const up = await boxHochladen(page, o, { titel: wahl.karte.titel, anker, eigeneTitel });
  vorbedingung.schritte.push({ schritt: "eigener Zeuge hochgeladen", box: wahl.karte.titel, weg: wahl.weg, datei: up.datei || null,
    ok: up.ok, grund: up.grund || null, toasts: up.toasts || null, schreibungen: up.schreib || null });
  if (!up.ok) {
    return { ok: false, etat: boxen, vorbedingung, grund: `le depot du temoin sur « ${wahl.karte.titel} » (${wahl.weg}) n aboutit pas : ${up.grund}` };
  }
  vorbedingung.fabriziert = true;
  vorbedingung.wie = `ein eigener Zeuge (PNG 1×1, « ${up.datei} ») wurde per « 🗂 LN selbst hochladen » auf « ${wahl.karte.titel} » abgelegt (${wahl.weg})`;
  s = await suchen();
  if (!s.ok) return { ...s, vorbedingung };
  const neu = gefunden(s, wahl.karte.titel);
  if (neu) return neu;
  return { ok: false, etat: s.etat, vorbedingung,
    grund: `le temoin est depose (la box « ${wahl.karte.titel} » relit « Eingereicht · 🗂 »), mais la file par jour ne rend aucune carte « eingereicht » avec un fichier a la marque BE-LNB sur ce titre — cartes lues : ${s.etat.karten.map((x) => `${x.titel}/${x.status}/${x.dateien.length} Datei(en)`).slice(0, 8).join(", ")}` };
}

/** UNE CARTE « eingereicht » AVEC FICHIER : la notre d abord, fabriquee s il
 *  le faut (`eigeneKarteSichern`) ; a defaut, et seulement si `nurEigen` ne
 *  l interdit pas, une carte que l ecran donne deja ainsi — on la prend, on
 *  n en fabrique JAMAIS une en reprenant une acceptation de la campagne (la
 *  porte effacerait `pruefer`/`pruefTs` du controleur de VT2609 et decocherait
 *  le haken LN du jour, managementRepository.js:290-299, hooks.js:281).
 *
 *  On attend d abord que la file soit REELLEMENT chargee (`kartenAbwarten`) :
 *  conclure « aucune carte eingereicht » sur une lecture prise une image trop
 *  tot etait precisement ce qui declenchait autrefois une fabrique. */
async function eingereichtSichern(page, o, { anker = "lnb", nurEigen = false, kasten = null } = {}) {
  const eigen = await eigeneKarteSichern(page, o, { anker, kasten });
  if (eigen.ok) return { ...eigen, neu: !!eigen.vorbedingung.fabriziert, eigen: true };
  if (nurEigen) return { ok: false, etat: eigen.etat, vorbedingung: eigen.vorbedingung, grund: eigen.grund };

  const nav = await zuTagen(page, o);
  if (!nav.ok) return { ok: false, grund: nav.grund };
  const etat = await kartenAbwarten(page);
  if (!etat.geladen) {
    return { ok: false, etat, vorbedingung: eigen.vorbedingung,
      grund: "la file par jour ne s est pas chargee : ni carte ni ligne « Alle Baustellen dieser Woche haben LN und RE » en 25 s" };
  }
  // 24.09.2026 : jamais la carte d une box de la famille lnb (chacune sert SON ancre).
  const passt = (k) => k.status === "eingereicht" && k.dateien.length > 0 && !istLnbKasten(k.titel);
  const schon = etat.karten.findIndex(passt);
  if (schon >= 0) {
    return { ok: true, i: schon, karte: etat.karten[schon], neu: false, eigen: false, etat,
      vorbedingung: { fabriziert: false, wie: "eine vorhandene Karte « eingereicht » der Kampagne — keine eigene Karte ließ sich anlegen: " + (eigen.grund || "?"), schritte: eigen.vorbedingung.schritte } };
  }
  const ohneDatei = etat.karten.filter((k) => k.status === "eingereicht" && !k.dateien.length).length;
  return {
    ok: false, etat, refus: null, vorbedingung: eigen.vorbedingung,
    grund: `notre carte n a pas pu etre fabriquee (${eigen.grund || "?"})`
      + " · et aucune carte « eingereicht » avec fichier dans la semaine ouverte"
      + (ohneDatei ? `, ${ohneDatei} carte(s) « eingereicht » sans fichier` : "")
      + ` — ce lot ne s en fabrique pas une en reprenant une acceptation de la campagne (elle effacerait le contrôleur et son horodatage, et décocherait le haken LN du jour)`
      + ` · ${etat.anzahl} carte(s) a l ecran : ${etat.karten.map((x) => `${x.titel}/${x.status}`).slice(0, 8).join(", ")}`,
  };
}

/** La reprise d acceptation, isolee. Elle ne sert plus qu au geste
 *  `lnb-akzeptanz-zurueck`, et SEULEMENT sur la carte que ce lot a acceptee
 *  lui-meme : elle efface `pruefer`/`pruefTs` et decoche le haken du jour, ce
 *  qui n est admissible que sur une acceptation nee dans ce lauf. */
async function akzeptanzZurueckPosieren(page, i, grund) {
  const vor = await kartenLesen(page);
  const ziel = vor.karten[i];
  if (!ziel) return { ok: false, grund: `aucune carte au rang ${i}` };
  const clic = await karteKlick(page, { i, muster: "↩", klasse: "linkbtn" });
  if (!clic.ok) return { ok: false, grund: `le bouton « ↩ Entscheidung zurücknehmen » n est pas cliquable : ${clic.grund}`, knoepfe: clic.knoepfe };
  const auf = await bisWahr(async () => {
    const e = await kartenLesen(page);
    const k = e.karten[i];
    return k ? panelRang(k, "↩") : -1;
  }, (x) => x >= 0, 12, 300);
  if (!auf.ok) return { ok: false, grund: "le panneau « ↩ Entscheidung zurücknehmen » ne s ouvre pas apres le clic" };
  const pi = auf.wert;
  const schrieb = await panelSchreiben(page, { i, pi, wert: grund });
  if (!schrieb.ok) return { ok: false, grund: schrieb.grund };
  const nachSchrift = await kartenLesen(page);
  const knopfNach = ((nachSchrift.karten[i] || {}).panel || [])[pi];
  const ab = await karteKlick(page, { i, pi, klasse: "btn-mini" });
  if (!ab.ok) return { ok: false, grund: `le bouton de validation du panneau reste inatteignable : ${ab.grund}` };
  // La file se RETRIE des que le statut change (rangOf) : on suit la carte par
  // son nom et sa journee, jamais par le rang qu elle occupait avant. Le refus
  // eventuel se lit DANS la meme boucle (point 10) : sinon son toast a expire.
  const blau = await bisWahrOderFehler(page, async () => {
    const e = await kartenLesen(page);
    return e.karten.find((x) => gleicheKarte(x, ziel.titel, ziel.tag)) || null;
  }, (k) => k && k.status === "eingereicht", SCHREIB_WARTE_S, 900);
  const schreib = await schreibungenAbwarten(page, 120);
  if (!blau.ok) {
    return {
      ok: false, toasts: blau.toasts, schreib,
      monatssperre: istMonatssperre(blau.fehler),
      pflicht: { vorher: schrieb.vorher, nachher: knopfNach ? knopfNach.knoepfe[0] : null },
      grund: blau.fehler
        ? `la porte a refuse : « ${blau.fehler} »`
        : `le motif a ete confirme mais la carte ne passe pas a « eingereicht » (pastille bleue) en ${SCHREIB_WARTE_S} s`,
    };
  }
  return {
    ok: true, toasts: blau.toasts, schreib, karte: blau.wert,
    pflicht: { vorher: schrieb.vorher, nachher: knopfNach ? knopfNach.knoepfe[0] : null },
  };
}

/** Accepte la carte `i` : ouvre ses fichiers si le verrou tient, clique
 *  « ✓ Akzeptieren », REPOND A LA QUESTION, puis relit. Sert au geste
 *  `lnb-akzeptieren` et aux preconditions de `lnb-entkoppeln`. */
async function akzeptierenPosieren(page, i, anker = "akzeptieren") {
  let etat = await kartenLesen(page);
  let k = etat.karten[i];
  if (!k) return { ok: false, grund: `aucune carte au rang ${i}` };
  const gesperrt = k.aktionen.some((a) => /btn-mini/.test(a.klasse) && /green/.test(a.klasse) && a.zu);
  let oeffnung = null;
  if (gesperrt) {
    oeffnung = await dateienOeffnen(page, i);
    if (!oeffnung.ok) return { ok: false, grund: `le verrou « zuerst öffnen » ne se leve pas : ${oeffnung.grund}`, oeffnung };
    etat = await kartenLesen(page);
    k = etat.karten[i];
  }
  const clic = await karteKlick(page, { i, muster: "✓", klasse: "btn-mini" });
  if (!clic.ok) return { ok: false, karte: k, oeffnung, grund: `« ✓ Akzeptieren » n est pas cliquable : ${clic.grund}`, knoepfe: clic.knoepfe };

  const auf = await dialogAbwarten(page, 10);
  if (!auf.ok) {
    const t = await toastsSammeln(page, 5);
    return { ok: false, karte: k, oeffnung, toasts: t.kurz,
      grund: t.fehler.length ? `l ecran a refuse sans poser la question : « ${t.fehler[0].text} »`
        : "ni question ni message apres le clic sur « ✓ Akzeptieren »" };
  }
  // 23.09 — LA BOITE PEUT AVOIR GAGNE UN CHAMP. « Nachweis akzeptieren? »
  // n en demandait aucun ; on ne le suppose plus. `dialogBestaetigen` remplit
  // ce qu il TROUVE (le motif prend la marque du lot, l ancre et le jour joue,
  // et se relit ensuite dans le Verlauf), et ne force jamais un bouton ferme.
  const antwort = await dialogBestaetigen(page, `${MARKE} · ${anker} · ${TAG_ISO} · ${k.titel} ${k.tag}`);
  const frage = antwort.frage || null;
  if (!antwort.ok) {
    await dialogAbbrechen(page);
    return { ok: false, karte: k, frage, felder: antwort.gefuellt || null, grund: antwort.grund };
  }

  // LA CARTE PEUT QUITTER LA FILE : « Nach Tag » ne montre que ce qui reste a
  // traiter, et un jour dont le LN ET le RE sont poses en sort. On attend donc
  // d abord la pastille verte ; si elle ne vient pas, on regarde si la carte a
  // simplement disparu — et c est alors le Verlauf, chez l appelante, qui
  // tranche. Une disparition immediate n est jamais prise pour une preuve.
  const gruen = await bisWahrOderFehler(page, async () => {
    const e = await kartenLesen(page);
    const same = e.karten.findIndex((x) => gleicheKarte(x, k.titel, k.tag));
    return { e, same, karte: same >= 0 ? e.karten[same] : null };
  }, (x) => x.e && x.e.da && x.karte && x.karte.status === "akzeptiert", SCHREIB_WARTE_S, 900);
  const schreib = await schreibungenAbwarten(page, 120);
  const nachKarte = gruen.wert ? gruen.wert.karte : null;
  const verschwunden = !!(gruen.wert && gruen.wert.same < 0);
  // UNE DISPARITION NE COUVRE PAS UN REFUS. La carte acceptee peut quitter la
  // file (§ ci-dessus) — mais si la porte a parle, c est elle qui tranche :
  // sans cette garde, un refus double d une file qui se vide sortirait vert.
  if (gruen.fehler || (!verschwunden && (!nachKarte || nachKarte.status !== "akzeptiert"))) {
    return { ok: false, karte: k, frage, toasts: gruen.toasts, schreib, nachher: nachKarte,
      monatssperre: istMonatssperre(gruen.fehler),
      grund: gruen.fehler ? `la porte a refuse : « ${gruen.fehler} »`
        : `la question a ete confirmee mais la carte ne porte pas la pastille verte « Akzeptiert » en ${SCHREIB_WARTE_S} s` };
  }
  return { ok: true, karte: k, frage, oeffnung, toasts: gruen.toasts, schreib,
    nachher: nachKarte, verschwunden, titel: k.titel, tag: k.tag };
}

/** Une Baustellenbox qui offre son panneau « Vorschlag Leistungszeitraum »
 *  (donc : needsLn ET au moins un depot sur un de ses jours, n°61).
 *
 *  QUAND AUCUNE N EN OFFRE, ON NE VA PLUS EN CHERCHER UNE CHEZ LES AUTRES.
 *  Cette fonction retirait la Zuordnung confirmee de n importe quelle box qui
 *  montrait « ↩ Zeitraum-Zuordnung aufheben » — un bouton qui n existe QUE sur
 *  une box dont le Leistungszeitraum est confirme (LnManagementView.jsx:855,
 *  `box.bestaetigt`), donc une box de la campagne. La porte remet
 *  `bestaetigt:false` et `tage:[]`, et le hook fait `setHakenTage(bi, [], tage)`
 *  (hooks.js:452) : TOUS les jours que la confirmation couvrait perdent leur
 *  haken LN. Sur la branche ou la box n offrait ensuite aucun Vorschlag (faute
 *  de depot, n°61), elle restait DEPOUILLEE pour toujours — rien ne reposait
 *  rien. Jusqu a vingt Zuordnungen pouvaient tomber sur les sept Baustellen de
 *  VT2609 pour un seul lot.
 *
 *  DEUX BOXES PEUVENT ETRE ROUVERTES : celle dont CE lancement a pose la
 *  Zuordnung (`SPUR.eigeneBoxen`), et le Kasten BE-EL2, dont toute Zuordnung
 *  vient d un lot lnb (hier ou aujourd hui). Les retirer ne decoche que des
 *  jours que le lot avait coches lui-meme. Et quand notre Kasten n offre
 *  toujours rien — il est vide, ou notre carte y est « akzeptiert » et le
 *  haken masque le besoin — on repasse par la carte (`eigeneKarteSichern`,
 *  point 7) : un depot, ou la reprise de NOTRE acceptation, et la box offre
 *  son Vorschlag (`needsLn && boxHatUpload`). Pour toutes les autres, la
 *  precondition manque, et on le DIT. */
async function vorschlagBoxSichern(page, o, { bevorzugt = null, anker = "box" } = {}) {
  const nav = await zuBoxen(page, o);
  if (!nav.ok) return { ok: false, grund: nav.grund };
  let etat = await kartenAbwarten(page);
  if (!etat.geladen) {
    return { ok: false, etat,
      grund: "la vue par Baustellenbox ne s est pas chargee : ni box ni ligne « Alle Baustellenboxen dieser Woche haben ihren LN-Zeitraum zugeordnet » en 25 s" };
  }

  // Notre Kasten d abord, la Baustelle preferee ensuite, puis ce que l ecran offre.
  const mitPanelVon = (e) => e.karten
    .map((k, i) => ({ k, i, pi: vorschlagRang(k) }))
    .filter((x) => x.pi >= 0);
  // 24.09.2026 (tour 4) — PLUS NI « BAUSTELLE PREFEREE » NI « PREMIERE BOX ».
  // `eigen || gewollt || mitPanel[0]` prenait, des que notre Kasten n offrait
  // plus de Vorschlag, la box preferee (SPUR.eingereichtTitel, qui peut nommer
  // un chantier de la campagne) ou la premiere box qui en offre un. Au tour 4,
  // « lnb-box-manuell » est parti ainsi sur « VT2609-B01 Frankfurt »
  // (vorbedingung `eigen:false`) et la porte a repondu « LN-Zeitraum manuell
  // zugeordnet · VT2609-B01 Frankfurt (1 Tage) ✓ » : box rec {typ:"manuell",
  // bestaetigt:true} et haken sur un jour de la campagne
  // (hooks.js#boxManuellZuordnen). Seules nos boxes (Kasten BE-EL2) se
  // prennent ; la preference ne departage qu elles.
  // 24.09.2026 : ni les boxes de la famille lnb — chacune sert SON ancre, et
  // `SPUR.eingereichtTitel` peut nommer l une d elles (akzeptanz-zurueck,
  // neu-zuordnen) : le Vorschlag d une box de la famille n est pas a nous ici.
  const mitPanel = mitPanelVon(etat).filter((x) => istEigenerKasten(x.k) && !istKasten(x.k.titel, ANFORDERUNGS_KASTEN)
    && !istLnbKasten(x.k.titel));
  if (mitPanel.length) {
    const gewollt = bevorzugt ? mitPanel.find((x) => x.k.titel === bevorzugt) : null;
    const w = gewollt || mitPanel.find((x) => istProbeKasten(x.k)) || mitPanel[0];
    return { ok: true, i: w.i, pi: w.pi, karte: w.k, neu: false, etat };
  }

  // Les candidates a rouvrir : les box zugeordnet par ce lancement, et notre Kasten.
  const eigene = etat.karten.filter((k) => (SPUR.eigeneBoxen.includes(k.titel) || istEigenerKasten(k))
    && !istLnbKasten(k.titel)
    && k.aktionen.some((a) => a.text.includes("↩") && !a.zu));
  const refus = [];
  for (const k of eigene.slice(0, 3)) {
    const r = await zeitraumAufhebenPosieren(page, k.titel, `${MARKE} · Vorbedingung: eigene Zuordnung wieder öffnen`);
    if (r.ok) {
      const nach = await kartenLesen(page);
      const idx = nach.karten.findIndex((x) => x.titel === k.titel);
      const pi = idx >= 0 ? vorschlagRang(nach.karten[idx]) : -1;
      if (pi >= 0) {
        SPUR.eigeneBoxen = SPUR.eigeneBoxen.filter((t) => t !== k.titel);
        return { ok: true, i: idx, pi, karte: nach.karten[idx], neu: true, etat: nach, herkunft: r };
      }
      refus.push(`${k.titel} : la Zuordnung posee par ce lot a bien ete retiree, mais la box n offre pas de Vorschlag — aucun LN n a ete depose sur ses jours (n°61)`);
      SPUR.eigeneBoxen = SPUR.eigeneBoxen.filter((t) => t !== k.titel);
      etat = nach;
      continue;
    }
    refus.push(`${k.titel} : ${r.grund}`);
    const wieder = await karteWiederfinden(page, k.titel, null, -1);
    if (wieder.gefunden) await panelsSchliessen(page, wieder.i);
    etat = await kartenLesen(page);
  }

  // Notre Kasten n offre toujours rien : on repasse par NOTRE carte. Un depot
  // (Kasten vide) ou la reprise de notre acceptation (haken retire) suffit :
  // la box est alors « ohne LN » AVEC un depot, et le panneau parait.
  const karte = await eigeneKarteSichern(page, o, { anker, nurEigenerKasten: true });
  if (karte.ok) {
    const zur = await zuBoxen(page, o);
    if (!zur.ok) return { ok: false, grund: zur.grund };
    const nach = await bisWahr(() => kartenLesen(page), (e) => e.da && mitPanelVon(e).some((x) => x.k.titel === karte.karte.titel), 30);
    etat = nach.wert || etat;
    const w = mitPanelVon(etat).find((x) => x.k.titel === karte.karte.titel);
    if (w) return { ok: true, i: w.i, pi: w.pi, karte: w.k, neu: true, etat, herkunft: { ueberKarte: karte.vorbedingung } };
    refus.push(`${karte.karte.titel} : notre carte y est « eingereicht » (${karte.vorbedingung.wie || "vorhanden"}) et la box n offre pourtant pas de Vorschlag`);
  } else {
    refus.push(`Kasten ${EIGENE_BOX} : ${karte.grund}`);
  }
  const fremde = etat.karten.filter((k) => k.aktionen.some((a) => a.text.includes("↩") && !a.zu)).length;
  return {
    ok: false, etat, refus,
    grund: "aucune Baustellenbox de la semaine ouverte n offre le panneau « Vorschlag Leistungszeitraum »"
      + (refus.length ? ` (${refus.join(" · ")})` : "")
      + (fremde ? ` — ${fremde} box offre(nt) « ↩ Zeitraum-Zuordnung aufheben », mais leur Leistungszeitraum a ete confirme par la campagne : le retirer decocherait le haken LN de tous les jours qu il couvre, et ce lot ne defait que ce qu il a pose lui-meme` : "")
      + ` · ${etat.anzahl} box a l ecran`,
  };
}

/** Retire une Zuordnung de Zeitraum — UNIQUEMENT une que ce lot a posee.
 *
 *  ON VISE LA BOX PAR SON TITRE, A CHAQUE PAS. Cette fonction gardait le rang
 *  recu pendant toute sa vie. Or des que la Zuordnung est retiree, la box quitte
 *  le `<details class="ln-done">` des box deja zugeordnet et rejoint `boxArbeit`,
 *  EN TETE de l ecran (LnManagementView.jsx:981-990) : l ordre du DOM change
 *  entierement. Le verdict etait alors relu sur une carte etrangere — et s il
 *  tombait sur une box non « akzeptiert », la fonction rendait ok:true sans
 *  avoir rien verifie. Pire, le tour de boucle suivant cliquait « ↩ » sur une
 *  box qui n etait pas candidate et lui retirait SA Zuordnung confirmee. */
async function zeitraumAufhebenPosieren(page, titel, grund) {
  const rang = async () => {
    const e = await kartenLesen(page);
    const i = e.karten.findIndex((x) => x.titel === titel);
    return { i, etat: e, karte: i >= 0 ? e.karten[i] : null };
  };
  const vor = await rang();
  if (vor.i < 0) return { ok: false, grund: `la box « ${titel} » n est plus a l ecran` };
  const clic = await karteKlick(page, { i: vor.i, muster: "↩", klasse: "linkbtn" });
  if (!clic.ok) return { ok: false, grund: `le bouton « ↩ Zeitraum-Zuordnung aufheben » n est pas cliquable : ${clic.grund}` };
  const auf = await bisWahr(async () => {
    const r = await rang();
    return r.karte ? { i: r.i, pi: panelRang(r.karte, "↩") } : null;
  }, (x) => x && x.pi >= 0, 12, 300);
  if (!auf.ok) return { ok: false, grund: "le panneau « ↩ Zeitraum-Zuordnung aufheben » ne s ouvre pas" };
  const { i, pi } = auf.wert;
  const schrieb = await panelSchreiben(page, { i, pi, wert: grund });
  if (!schrieb.ok) return { ok: false, grund: schrieb.grund };
  const ab = await karteKlick(page, { i, pi, klasse: "btn-mini" });
  if (!ab.ok) return { ok: false, grund: ab.grund };
  // La box change de territoire dans le DOM : on la retrouve par son TITRE a
  // chaque relecture, et le refus se lit dans la meme boucle (point 10).
  const weg = await bisWahrOderFehler(page, async () => {
    const r = await rang();
    return r.karte ? { status: r.karte.status, pi: vorschlagRang(r.karte), ohneLn: r.karte.ohneLn } : null;
  }, (x) => x && (x.pi >= 0 || x.ohneLn), SCHREIB_WARTE_S, 900);
  const schreib = await schreibungenAbwarten(page, 120);
  if (!weg.ok) {
    return { ok: false, toasts: weg.toasts, schreib, monatssperre: istMonatssperre(weg.fehler),
      grund: weg.fehler ? `la porte a refuse : « ${weg.fehler} »`
        : `le motif a ete confirme mais la box ne redevient pas « ohne LN » et n offre aucun Vorschlag en ${SCHREIB_WARTE_S} s` };
  }
  return { ok: true, toasts: weg.toasts, schreib, nachher: weg.wert, pflicht: schrieb.vorher };
}

// ============================================================
//  LA TABLE DES GESTES. L ordre est celui des pages du document (S163 →
//  S166), et il compte : chaque geste prepare le suivant.
// ============================================================
export const GESTE = {

  // ----------------------------------------------------------
  //  S163 · Leistungsnachweise › Liste de travail
  //
  //  Fiche : LECTURE pure (« Rien ne change pour personne »). Elle promet
  //  quatre choses qu on relit donc a l ecran :
  //   (1) DEUX ANGLES du meme travail — la file par Baustellenbox
  //       (lnBaustellenboxen, section « 06 ») et la file par Baustellen-Tag
  //       (lnManagementListe, section « 07 ») — et le bouton qui bascule de
  //       l une a l autre ;
  //   (2) LE RANG DE TRI « a traiter d abord » : Pruefung en attente (0),
  //       rejets a relancer (1), LN manquant (2), RE manquant (3), complet (5).
  //       On ne juge QUE le point dur, celui qui se lit sans ambiguite dans
  //       les pastilles : aucune carte « eingereicht » ne doit paraitre APRES
  //       une carte qui n est ni « eingereicht » ni « abgelehnt » ;
  //   (3) LA BANNIERE DES AUTRES SEMAINES (n°110b, lnFehltGesamt) : elle
  //       balaie TOUTES les semaines, pas seulement celle affichee ;
  //   (4) LES QUATRE KPI et la pastille de completude de chaque angle.
  //  Aucune ecriture : ce geste ne touche rien.
  // ----------------------------------------------------------
  "lnb-liste-travail": async (page, o) => {
    const la = await zumLn(page, o);
    if (!la.ok) return { statut: "BLOCKED", lu: la.lu || la, grund: la.grund };
    const woche = await wochePruefen(page);

    // ON ATTEND LA FILE, PAS LA RACINE : `segWaehlen` n exige que le numero de
    // la section, et une lecture prise une image trop tot rendrait « ni carte
    // ni ligne de completude » — un FAIL sur un ecran qui chargeait encore.
    const boxen = await zuBoxen(page, o);
    if (!boxen.ok) return { statut: "BLOCKED", lu: { woche, nav: boxen.lu || boxen }, grund: boxen.grund };
    const bLese = await kartenAbwarten(page);

    const tage = await zuTagen(page, o);
    if (!tage.ok) return { statut: "BLOCKED", lu: { woche, boxen: bLese, nav: tage.lu || tage }, grund: tage.grund };
    const tLese = await kartenAbwarten(page);

    // (2) le point dur du tri, lu dans les pastilles.
    //
    // LA PREMIERE LIGNE DE `rangOf` NE S OUBLIE PAS. Elle commence par
    // `if (!e.zaehlt) return 6` (management.js:82) — le rang le PLUS BAS,
    // donc la derniere place. Or `arbeitsliste` garde les entrees
    // `nachweisPflichtig` meme non zaehlendes (management.js:293-294), et
    // `nachweisPflichtig` vaut « tout sauf Storniert » (management.js:178) :
    // un Ausfallschicht reste du. Une telle carte, LN « eingereicht », est
    // triee EN DERNIER par l application — et etait lue rang 0 ici. La
    // rupture se declenchait, et lnb-liste-travail rendait FAIL sur une liste
    // parfaitement triee. La fiche nomme elle-meme ce rang (« non zählend (6) »).
    const ausgeschlossen = [];
    const raenge = tLese.karten.map((k) => {
      if (nichtZaehlend(k)) { ausgeschlossen.push({ titel: k.titel, tag: k.tag, grau: k.grau, status: k.status }); return 6; }
      return k.status === "eingereicht" ? 0
        : k.status === "abgelehnt" ? 1 : k.ohneLn ? 2 : k.ohneRe ? 3 : 5;
    });
    let bruch = null;
    for (let i = 1; i < raenge.length; i++) {
      if (raenge[i] === 0 && raenge[i - 1] > 1) { bruch = { i, vorher: tLese.karten[i - 1], hier: tLese.karten[i] }; break; }
    }

    const lu = {
      woche: { text: woche.text, deckt: woche.deckt, fenster: woche.fenster || null, index: woche.index, anzahl: woche.anzahl },
      onglets: la.leiste.labels,
      kpi: tLese.kpi,
      banner: tLese.banner,
      nachBox: { sektion: "06", anzahl: bLese.anzahl, pille: bLese.pille, okzeile: bLese.okzeile,
        karten: bLese.karten.slice(0, 8).map((k) => ({ titel: k.titel, tag: k.tag, status: k.status, ohneLn: k.ohneLn, ohneRe: k.ohneRe, tage: k.tage.map((t) => t.text) })) },
      nachTag: { sektion: "07", anzahl: tLese.anzahl, pille: tLese.pille, okzeile: tLese.okzeile,
        karten: tLese.karten.slice(0, 10).map((k) => ({ titel: k.titel, tag: k.tag, status: k.status, ohneLn: k.ohneLn, ohneRe: k.ohneRe, sakra: k.sakra })) },
      sortierung: {
        raenge,
        nichtZaehlend: { anzahl: ausgeschlossen.length, karten: ausgeschlossen.slice(0, 6),
          warum: "l application les place au rang 6 (`rangOf`, management.js:82) tout en les gardant dans la file : un Ausfallschicht reste nachweispflichtig. Elles portent ici le rang 6, jamais le rang de leur pastille." },
        bruch: bruch ? `« ${bruch.hier.titel} · ${bruch.hier.tag} » (eingereicht) vient apres « ${bruch.vorher.titel} · ${bruch.vorher.tag} » (${bruch.vorher.status})` : null,
      },
      weltBaustellenAufDemSchirm: WELT_BAUSTELLEN.filter((nom) =>
        bLese.karten.some((k) => k.titel === nom) || tLese.karten.some((k) => k.titel === nom)),
    };

    if (!bLese.da || !tLese.da) {
      return { statut: "FAIL", lu, grund: "l une des deux files ne rend ni carte ni ligne « tout est complet »" };
    }
    if (!bLese.anzahl && !bLese.okzeile) {
      return { statut: "FAIL", lu, grund: "la file par Baustellenbox ne montre ni box a traiter ni la ligne « Alle Baustellenboxen dieser Woche haben ihren LN-Zeitraum zugeordnet »" };
    }
    if (!tLese.anzahl && !tLese.okzeile) {
      return { statut: "FAIL", lu, grund: "la file par jour ne montre ni carte a traiter ni la ligne « Alle Baustellen dieser Woche haben LN und RE »" };
    }
    if (bruch) {
      return { statut: "FAIL", lu, grund: `le tri « a traiter d abord » est rompu : ${lu.sortierung.bruch}` };
    }
    return { statut: "PASS", lu };
  },

  // ----------------------------------------------------------
  //  S163 · Leistungsnachweise › Ouvrir le fichier avant de pouvoir décider
  //
  //  Fiche : un VERROU TECHNIQUE, pas un droit. `entscheidungGesperrt`
  //  (management.js:278) exige que TOUS les fichiers du Nachweis aient ete
  //  ouverts au moins une fois ; tant que non, « ✓ » et « ✕ » restent gris
  //  et l ecran affiche « zuerst öffnen » (ou « n/m noch ungelesen »).
  //
  //  LE VERROU EST EN MEMOIRE, ET LA FICHE LE DIT : « un F5 remet le verrou,
  //  par prudence ». Ce geste s en sert pour l ARMER : il recharge la page
  //  AVANT de mesurer. Mais la carte doit EXISTER avant le rechargement — et
  //  la fabriquer est une ecriture (point 7 : le depot de notre temoin).
  //  L ordre est donc : la carte (fabriquee ou retrouvee), la reponse de la
  //  porte lue a l ecran, `schreibungenAbwarten(120)`, puis UN rechargement
  //  (point 11 : recharger pendant qu une commande est en vol tue la file).
  //  Sans ce rechargement, un lauf qui a deja ouvert ce fichier plus tot
  //  mesurerait un verrou deja leve et ne prouverait rien.
  //
  //  La preuve est en trois temps : les deux boutons ETEINTS et leur
  //  infobulle, la puce du fichier qui passe de « 📎 » a « ✓ », puis les deux
  //  boutons ALLUMES. Une absence seule ne prouverait rien.
  // ----------------------------------------------------------
  "lnb-ouvrir-avant-decider": async (page, o) => {
    const nav0 = await zuTagen(page, o);
    if (!nav0.ok) return { statut: "BLOCKED", lu: nav0.lu || nav0, grund: nav0.grund };
    const woche = await wochePruefen(page);

    // 1. La carte — la notre, fabriquee s il le faut ; a defaut une carte
    //    « eingereicht » que l ecran donne deja.
    const ziel0 = await eingereichtSichern(page, o, { anker: "ouvrir-avant-decider" });
    if (!ziel0.ok) {
      return { statut: "BLOCKED", lu: { woche, vorbedingung: ziel0.vorbedingung || null, etat: ziel0.etat ? ziel0.etat.karten.slice(0, 8) : null, refus: ziel0.refus || null },
        grund: ziel0.grund };
    }

    // 2. Armer le verrou : les fichiers lus ne vivent que dans la session.
    //    Les ecritures de la precondition se posent d abord, puis UN F5.
    const vorSchreib = await schreibungenAbwarten(page, 120);
    try { await page.reload({ waitUntil: "networkidle2" }); } catch { /* le rechargement se relit plus bas */ }
    await warten(1500);
    const nav = await zuTagen(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu: { woche, vorSchreib, vorbedingung: ziel0.vorbedingung, nav: nav.lu || nav }, grund: nav.grund };
    const etat = await kartenAbwarten(page);
    const i = etat.karten.findIndex((x) => gleicheKarte(x, ziel0.karte.titel, ziel0.karte.tag));
    const k = i >= 0 ? etat.karten[i] : null;
    if (!k || k.status !== "eingereicht" || !k.dateien.length) {
      return { statut: "BLOCKED", lu: { woche, vorSchreib, vorbedingung: ziel0.vorbedingung, gesucht: `${ziel0.karte.titel} · ${ziel0.karte.tag}`, gelesen: k ? { status: k.status, dateien: k.dateien } : null },
        grund: `apres le rechargement, la carte « ${ziel0.karte.titel} · ${ziel0.karte.tag} » ${k ? `est « ${k.status} » avec ${k.dateien.length} fichier(s)` : "n est plus dans la file par jour"}` };
    }

    // 3. L ecran refuse-t-il de decider ? On lit les DEUX boutons, pas un.
    const akz = k.aktionen.find((a) => /btn-mini/.test(a.klasse) && /green/.test(a.klasse));
    const abl = k.aktionen.find((a) => /btn-mini/.test(a.klasse) && /red/.test(a.klasse));
    const vorher = {
      karte: `${k.titel} · ${k.tag}`, status: k.status, eigen: istEigeneKarte(k),
      dateien: k.dateien, hinweis: k.dateiHinweis,
      akzeptieren: akz || null, ablehnen: abl || null,
    };
    if (!akz || !abl) {
      return { statut: "BLOCKED", lu: { woche, vorher, aktionen: k.aktionen, vorbedingung: ziel0.vorbedingung },
        grund: `la carte « ${k.titel} · ${k.tag} » est « ${k.status} » mais n offre pas les deux boutons de decision (btn-mini green / btn-mini red)` };
    }
    if (!akz.zu || !abl.zu) {
      return { statut: "FAIL", lu: { woche, vorher, vorbedingung: ziel0.vorbedingung },
        grund: `apres un rechargement, le verrou n est pas arme : « ${akz.text} » ${akz.zu ? "est eteint" : "est allume"} et « ${abl.text} » ${abl.zu ? "est eteint" : "est allume"}, alors que ${k.dateien.length} fichier(s) n ont pas ete rouverts` };
    }

    // 4. Ouvrir chaque fichier, puis relire le verrou.
    const oeffnung = await dateienOeffnen(page, i);
    const nach = await kartenLesen(page);
    const k2 = nach.karten[i];
    const akz2 = k2 ? k2.aktionen.find((a) => /btn-mini/.test(a.klasse) && /green/.test(a.klasse)) : null;
    const abl2 = k2 ? k2.aktionen.find((a) => /btn-mini/.test(a.klasse) && /red/.test(a.klasse)) : null;
    const lu = {
      woche: { text: woche.text, deckt: woche.deckt },
      vorbedingung: ziel0.vorbedingung,
      vorher,
      geoeffnet: oeffnung.toasts,
      nachher: k2 ? { dateien: k2.dateien, hinweis: k2.dateiHinweis, akzeptieren: akz2 || null, ablehnen: abl2 || null } : null,
    };
    if (!oeffnung.ok) return { statut: "FAIL", lu, grund: oeffnung.grund };
    if (!k2 || !akz2 || !abl2) return { statut: "FAIL", lu, grund: "la carte ne porte plus ses deux boutons de decision apres l ouverture des fichiers" };
    if (akz2.zu || abl2.zu) {
      return { statut: "FAIL", lu,
        grund: `tous les fichiers portent « ✓ » (lus) mais les boutons restent eteints : « ${akz2.text} »${akz2.zu ? " [zu]" : ""}, « ${abl2.text} »${abl2.zu ? " [zu]" : ""}${akz2.titel ? ` — infobulle : « ${akz2.titel} »` : ""}` };
    }
    if (k2.dateiHinweis) {
      return { statut: "FAIL", lu, grund: `la mention de lecture reste affichee apres l ouverture : « ${k2.dateiHinweis} »` };
    }
    SPUR.eingereichtTitel = k.titel; SPUR.eingereichtTag = k.tag;
    return { statut: "PASS", lu };
  },

  // ----------------------------------------------------------
  //  S164 · Leistungsnachweise › ✓ Akzeptieren
  //
  //  Fiche : le fichier doit avoir ete ouvert ; la boite de la maison NOMME
  //  la Baustelle, la PERIODE reellement couverte et l auteur (§F) ; la porte
  //  `lnManagementRepository.akzeptieren` ecrit `st:"geprueft"` ; le hook pose
  //  le haken sur le plan ; le Verlauf recoit « LN akzeptiert ».
  //
  //  DEUX PREUVES, PARCE QU UNE CARTE ACCEPTEE PEUT QUITTER LA FILE. La file
  //  « Nach Tag » ne montre que ce qui reste a traiter (`arbeitsliste`) : une
  //  carte dont le LN ET le RE sont poses en SORT. On relit donc d abord la
  //  pastille de la carte quand elle est encore la, et TOUJOURS la ligne en
  //  tete du Verlauf, qui porte le nom de la Baustelle.
  // ----------------------------------------------------------
  "lnb-akzeptieren": async (page, o) => {
    const nav = await zuTagen(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu: nav.lu || nav, grund: nav.grund };
    const woche = await wochePruefen(page);
    // Notre carte (fabriquee s il le faut, point 7) : c est SON acceptation
    // que « akzeptanz-zurueck » et « entkoppeln » reprendront.
    // 24.09.2026 — ET ELLE SEULE (`nurEigen`). Sans ce drapeau,
    // `eingereichtSichern` retombait sur « la premiere carte « eingereicht »
    // avec fichier » de la CAMPAGNE, et l ACCEPTAIT : st « geprueft », le
    // LN-Management inscrit comme pruefer, le haken du jour, une cloche au
    // Sakra (hooks.js#akzeptieren → managementRepository.akzeptieren,
    // notifySakra) — la Prüfung d un Nachweis que personne n a ouvert, sur un
    // objet de l oracle VT2609. Sans carte a nous : BLOCKED qui nomme le Kasten.
    // 24.09.2026 — SUR SA BOX : « BE-EL2 LNB-Akzeptieren <jour> » (semoir lnb-boxen).
    const ziel = await eingereichtSichern(page, o, { anker: "akzeptieren", nurEigen: true, kasten: LNB_ROLLE.AKZEPTIEREN });
    if (!ziel.ok) {
      return { statut: "BLOCKED", lu: { woche, vorbedingung: ziel.vorbedingung || null, etat: ziel.etat ? ziel.etat.karten.slice(0, 8) : null, refus: ziel.refus || null }, grund: ziel.grund };
    }
    // Le Verlauf se photographie APRES la precondition : son eventuel depot
    // y a deja ecrit sa ligne, et la tete doit bouger pour l acceptation seule.
    const stand = await verlaufStand(page, o);
    const zurueck = await zuTagen(page, o);
    if (!zurueck.ok) return { statut: "BLOCKED", lu: { woche, stand }, grund: zurueck.grund };
    // L aller-retour par le Verlauf a refait le rendu de la file : on
    // retrouve la carte par son NOM, jamais par le rang d avant.
    const wieder = await karteWiederfinden(page, ziel.karte.titel, ziel.karte.tag, ziel.i);

    const r = await akzeptierenPosieren(page, wieder.i, "lnb-akzeptieren");
    const lu = {
      woche: { text: woche.text, deckt: woche.deckt },
      karte: r.karte ? `${r.karte.titel} · ${r.karte.tag}` : null,
      eigen: !!ziel.eigen,
      vorbedingung: ziel.vorbedingung,
      frage: r.frage || null,
      nachher: r.nachher ? { status: r.nachher.status, statusText: r.nachher.statusText, ohneLn: r.nachher.ohneLn, ohneRe: r.nachher.ohneRe, aktionen: r.nachher.aktionen.map((a) => a.text) } : null,
      ausDerListe: !!r.verschwunden,
      toasts: r.toasts || null, schreibungen: r.schreib || null,
    };
    if (!r.ok) {
      if (r.toasts && r.toasts.some((t) => istMonatssperre(t))) {
        return { statut: "BLOCKED", lu, grund: `la porte oppose la Monatssperre : ${r.toasts.filter(istMonatssperre).join(" · ")}` };
      }
      return { statut: r.frage ? "FAIL" : "BLOCKED", lu, grund: r.grund };
    }
    // La question doit NOMMER l objet de la decision (§F).
    const nenntBaustelle = !!(r.frage && r.frage.text && r.frage.text.includes(r.karte.titel));
    lu.frageNenntBaustelle = nenntBaustelle;

    const v = await verlaufPruefen(page, o, { muster: r.karte.titel, ic: "✓", stand });
    lu.verlauf = v;
    if (!v.ok) return { statut: "FAIL", lu, grund: `l acceptation ne se relit pas au Verlauf : ${v.grund}` };
    if (!nenntBaustelle) {
      return { statut: "FAIL", lu, grund: `la question de la maison ne nomme pas la Baustelle « ${r.karte.titel} » : « ${(r.frage && r.frage.text) || ""} »` };
    }
    SPUR.akzeptiertTitel = r.karte.titel; SPUR.akzeptiertTag = r.karte.tag;
    return { statut: "PASS", lu };
  },

  // ----------------------------------------------------------
  //  S164 · Leistungsnachweise › ✕ Ablehnen (motif + note)
  //
  //  LE REFUS SE JOUE, ET SUR UNE SEULE CARTE : LA NOTRE, SUR LE KASTEN BE-EL2.
  //
  //  Un refus est l ecriture la plus lourde de ce module : la porte ecrit
  //  `st:"abgelehnt"`, incremente `anzahlAblehnungen`, sonne le Sakra de la
  //  carte (`ma:<id>`, id deterministe `ln-abgelehnt:<cle>`), et depuis S06
  //  escalade DES LE PREMIER refus — deux cloches `dispo:einsatzleiter` et
  //  `dispo:projektmanager`, et une entree OUVERTE de Koordination
  //  (`ln-abgelehnt:<cle>`, managementRepository.js:182-218). Le taux de
  //  l onglet « Sakra-Qualitaet » (★) est calcule en direct par `e.sakra`
  //  (management.js:790-796) : il compte ce refus tant que la carte reste
  //  rouge. Sur un LN de la campagne VT2609, depose par l un des quinze
  //  M01-M15, ce lot n a pas le droit de condamner un homme pour se donner
  //  une ancre — et sur une box de la campagne ou il aurait depose lui-meme,
  //  la cloche tomberait encore chez le Sakra de cette box, pour une piece
  //  qu il n a pas fournie.
  //
  //  D ou la regle : `eigeneKarteSichern(nurEigenerKasten)` — notre temoin,
  //  sur le Kasten « BE-EL2 Probekasten … » du lot einsatzleiter-2 et sur
  //  aucune autre box. Tout ce que le refus ecrit y reste sur un objet de la
  //  suite BE, et les identifiants deterministes font qu un rejeu remet a
  //  jour la meme cloche et la meme entree, jamais une seconde. Sans ce
  //  Kasten, l ancre rend BLOCKED en le nommant.
  //
  //  CE QUI SE MESURE, dans l ordre de la fiche : le verrou de lecture
  //  (`mussOeffnen`) ; la LISTE FERMEE des sept motifs ; la boite qui EXIGE
  //  la note (`eingabe:{pflicht:true}`, bouton ferme les mains vides —
  //  Bestaetigen.jsx:46, `textOk`) ; la confirmation ; puis la pastille rouge
  //  de la carte, le bandeau « ✕ Abgelehnt: <motif> „<note>“ » qui porte
  //  NOTRE note, et la ligne « ✕ » en tete du Verlauf. Un Pflicht deja ouvert
  //  le champ vide est un FAIL, pas une note dans `lu`.
  //
  //  LA CARTE RESTE ROUGE a la fin : c est la notre, et l ancre suivante qui
  //  a besoin d elle « eingereicht » la redepose sur sa box (point 7).
  // ----------------------------------------------------------
  "lnb-ablehnen": async (page, o) => {
    const nav = await zuTagen(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu: nav.lu || nav, grund: nav.grund };
    const woche = await wochePruefen(page);
    const WARUM = `le refus ne se joue que sur NOTRE carte du Kasten ${EIGENE_BOX} : il sonne le Sakra de la carte (ma:<id>), ouvre une entree de Koordination « ln-abgelehnt:<cle> » et entre dans la Sakra-Qualitaet de l homme nomme — sur un chantier de la campagne, ce serait condamner un des quinze Mitarbeiter pour une piece qu il n a pas deposee`;

    const ziel = await eigeneKarteSichern(page, o, { anker: "ablehnen", nurEigenerKasten: true });
    if (!ziel.ok) {
      return { statut: "BLOCKED", lu: { woche, vorbedingung: ziel.vorbedingung || null, etat: ziel.etat ? ziel.etat.karten.slice(0, 8).map((k) => ({ titel: k.titel, tag: k.tag, status: k.status, quelle: k.quelle, dateien: k.dateien.map((d) => d.text) })) : null },
        grund: `${WARUM} · precondition : le Kasten « ${EIGENE_BOX} Probekasten … » que le lot einsatzleiter-2 pose le jeudi de la semaine ouverte, sans LN — ${ziel.grund}` };
    }
    // Le Verlauf se photographie APRES la precondition, AVANT d ouvrir les
    // fichiers : le marquage « lu » vit dans le composant, qui reste monte
    // d un onglet a l autre, mais on ne joue pas cet ordre-la au hasard.
    const stand = await verlaufStand(page, o);
    const zurueck = await zuTagen(page, o);
    if (!zurueck.ok) return { statut: "BLOCKED", lu: { woche, stand }, grund: zurueck.grund };
    const wieder = await karteWiederfinden(page, ziel.karte.titel, ziel.karte.tag, ziel.i);
    const i = wieder.i;
    let etat = wieder.etat;
    let k = etat.karten[i];
    if (!k || !gleicheKarte(k, ziel.karte.titel, ziel.karte.tag)) {
      return { statut: "BLOCKED", lu: { woche, vorbedingung: ziel.vorbedingung }, grund: `notre carte « ${ziel.karte.titel} · ${ziel.karte.tag} » a disparu de la file avant le geste` };
    }

    // Le verrou de lecture s applique aussi au refus. Ouvrir un fichier ne vit
    // que dans la session : rien n est ecrit dans le monde.
    const abl = k.aktionen.find((a) => /btn-mini/.test(a.klasse) && /red/.test(a.klasse));
    let oeffnung = null;
    if (abl && abl.zu) {
      oeffnung = await dateienOeffnen(page, i);
      if (!oeffnung.ok) {
        return { statut: "BLOCKED", lu: { woche, karte: `${k.titel} · ${k.tag}`, oeffnung, vorbedingung: ziel.vorbedingung },
          grund: `le verrou « zuerst öffnen » ne se leve pas : ${oeffnung.grund}` };
      }
      etat = await kartenLesen(page); k = etat.karten[i] || k;
    }

    const lu = {
      woche: { text: woche.text, deckt: woche.deckt },
      karte: `${k.titel} · ${k.tag}`,
      vorbedingung: ziel.vorbedingung,
      empfaenger: { sakra: k.sakra || null, zeile: k.sakraZeile, koordination: "ln-abgelehnt:<cle du jour> (id deterministe, besitzerRolle einsatzleiter)" },
      verriegelung: { warZu: !!(abl && abl.zu), nachOeffnung: oeffnung ? oeffnung.nachher : null },
    };

    // 1. Le panneau inline et sa liste fermee de motifs. `ablehnenStart`
    //    (LnManagementView.jsx:283) ne fait que poser trois useState.
    const clic = await karteKlick(page, { i, muster: "✕", klasse: "btn-mini" });
    if (!clic.ok) return { statut: "BLOCKED", lu: { ...lu, knoepfe: clic.knoepfe }, grund: `« ✕ Ablehnen » n est pas cliquable : ${clic.grund}` };
    const auf = await bisWahr(async () => {
      const e = await kartenLesen(page);
      const kk = e.karten[i];
      return kk ? panelRang(kk, "✕") : -1;
    }, (x) => x >= 0, 12, 300);
    if (!auf.ok) return { statut: "FAIL", lu, grund: "le panneau « ✕ Ablehnungsgrund wählen » ne s ouvre pas apres le clic" };
    const pi = auf.wert;

    const grund = await panelSelect(page, { i, pi, rang: 0, wert: "unvollstaendig" });
    lu.motivListe = (grund.optionen || []).map((x) => x.wert);
    if (!grund.ok) {
      await panelsSchliessen(page, i);
      return { statut: "FAIL", lu, grund: `le motif standardise « unvollstaendig » n est pas offert par la liste fermee : ${grund.grund}` };
    }
    lu.motiv = grund.gewaehlt;

    // 2. La boite de la maison. Le clic l OUVRE ; il n ecrit rien, la porte
    //    n etant appelee qu apres la reponse (LnManagementView.jsx:308).
    const senden = await karteKlick(page, { i, pi, klasse: "btn-mini" });
    if (!senden.ok) {
      await panelsSchliessen(page, i);
      return { statut: "FAIL", lu, grund: `le bouton « Ablehnen & benachrichtigen » du panneau n est pas cliquable : ${senden.grund}` };
    }
    const dial = await dialogAbwarten(page, 10);
    if (!dial.ok) {
      const t = await toastsSammeln(page, 5);
      lu.toasts = t.kurz;
      await panelsSchliessen(page, i);
      return { statut: "FAIL", lu, grund: "aucune question de la maison apres « Ablehnen & benachrichtigen »" };
    }

    // 3. LE PFLICHT : les mains vides, puis la note ecrite. Un Pflicht perce
    //    se juge AVANT de confirmer : on annule alors, on n ecrit pas.
    const vorText = await dialogLesen(page);
    const notiz = `${MARKE} · ablehnen · ${TAG_ISO} · Zeiten fehlen, bitte Blatt 2 nachreichen`;
    // `dialogFuellen` sert le MOTIF (textarea, `eingabe.mehrzeilig`) et, si un
    // jour la boite gagne un mot, le recopie aussi — sans jamais confondre les
    // deux champs qui portent la meme classe `.frage-voll`.
    const gefuellt = await dialogFuellen(page, notiz);
    await warten(300);
    const nachText = await dialogLesen(page);
    lu.frage = vorText;
    lu.notiz = notiz;
    lu.felder = gefuellt;
    lu.pflicht = {
      ohneNotiz: vorText ? { hatEingabe: vorText.hatEingabe, hatWort: vorText.hatWort, okFrei: vorText.okFrei, okTitel: vorText.okTitel } : null,
      mitNotiz: nachText ? { okFrei: nachText.okFrei, okTitel: nachText.okTitel } : null,
    };
    lu.frageNenntBaustelle = !!(vorText && vorText.text && vorText.text.includes(k.titel));
    if (vorText && vorText.hatEingabe && vorText.okFrei) {
      await dialogAbbrechen(page);
      await bisWahr(() => dialogOffen(page), (x) => x === false, 10, 300);
      await panelsSchliessen(page, i);
      return { statut: "FAIL", lu,
        grund: "la boite demande une note obligatoire (`eingabe.pflicht`, LnManagementView.jsx:302-304) et son bouton « Ja, ablehnen » est pourtant deja ouvert avec le champ vide : le Pflicht que Bestaetigen.jsx:46 promet (`textOk`) ne tient pas" };
    }
    if (vorText && vorText.hatEingabe && nachText && !nachText.okFrei) {
      await dialogAbbrechen(page);
      await bisWahr(() => dialogOffen(page), (x) => x === false, 10, 300);
      await panelsSchliessen(page, i);
      return { statut: "FAIL", lu,
        grund: "la note obligatoire a ete ecrite (champ du motif : "
          + `${gefuellt.motivFeld || "aucun"}, ecriture ${gefuellt.motivOk ? "acceptee" : "REFUSEE"}`
          + `${nachText.hatWort ? `, mot « ${nachText.wort} » ${gefuellt.wortOk ? "recopie" : "NON recopie"}` : ""})`
          + ` et le bouton « Ja, ablehnen » reste ferme — il annonce : « ${nachText.okTitel || "aucun titre"} »` };
    }

    // 4. ON CONFIRME, sur notre carte. La porte n est appelee qu ici.
    const ok = await dialogOk(page);
    if (!ok) {
      await dialogAbbrechen(page);
      await panelsSchliessen(page, i);
      return { statut: "FAIL", lu, grund: "le bouton « Ja, ablehnen » n a pas pu etre clique bien que la note soit ecrite" };
    }
    // La file se RETRIE des que le statut change : on suit la carte par son
    // nom et sa journee. Le refus de la porte se lit dans la meme boucle.
    const rot = await bisWahrOderFehler(page, async () => {
      const e = await kartenLesen(page);
      return e.karten.find((x) => gleicheKarte(x, k.titel, k.tag)) || null;
    }, (x) => x && x.status === "abgelehnt", SCHREIB_WARTE_S, 900);
    const schreib = await schreibungenAbwarten(page, 120);
    lu.toasts = rot.toasts; lu.schreibungen = schreib;
    lu.nachher = rot.wert ? { status: rot.wert.status, statusText: rot.wert.statusText, ohneLn: rot.wert.ohneLn, ablBanner: rot.wert.ablBanner, aktionen: rot.wert.aktionen.map((a) => a.text) } : null;
    if (!rot.ok) {
      if (istMonatssperre(rot.fehler)) return { statut: "BLOCKED", lu, grund: `la porte oppose la Monatssperre : « ${rot.fehler} »` };
      return { statut: "FAIL", lu, grund: rot.fehler ? `la porte a refuse : « ${rot.fehler} »`
        : `la question a ete confirmee mais la carte « ${k.titel} · ${k.tag} » ne porte pas la pastille rouge « Abgelehnt » en ${SCHREIB_WARTE_S} s` };
    }
    // Le bandeau de rejet porte le motif ET la note (LnManagementView.jsx:463-466).
    const banner = String(rot.wert.ablBanner || "");
    if (!banner.includes(MARKE)) {
      return { statut: "FAIL", lu, grund: `la carte est « Abgelehnt » mais son bandeau ne porte pas la note ecrite (« ${MARKE} … ») : « ${banner || "aucun bandeau"} »` };
    }
    const v = await verlaufPruefen(page, o, { muster: k.titel, ic: "✕", stand });
    lu.verlauf = v;
    if (!v.ok) return { statut: "FAIL", lu, grund: `le refus ne se relit pas au Verlauf : ${v.grund}` };
    if (!lu.frageNenntBaustelle) {
      return { statut: "FAIL", lu, grund: `la question de la maison ne nomme pas la Baustelle « ${k.titel} » : « ${(vorText && vorText.text) || ""} »` };
    }
    // Notre carte est rouge : l acceptation posee plus tot n existe plus.
    if (gleicheKarte(k, SPUR.akzeptiertTitel, SPUR.akzeptiertTag)) { SPUR.akzeptiertTitel = null; SPUR.akzeptiertTag = null; }
    SPUR.eingereichtTitel = null; SPUR.eingereichtTag = null;
    return { statut: "PASS", lu };
  },

  // ----------------------------------------------------------
  //  S165 · Leistungsnachweise › Akzeptanz zurücknehmen
  //
  //  Fiche : droit `lnEntscheider` (master, chefin, lnb — le profil de ce
  //  lauf en est), mois non clos, LN actuellement accepte, motif obligatoire.
  //  La porte repose `st:"hochgeladen"` (donc « eingereicht » a l ecran),
  //  efface `pruefer`/`pruefTs`, ecrit `akzeptanzZurueck` et sonne le Sakra.
  //
  //  ON NE REPREND QUE L ACCEPTATION DE CE LOT. La carte visee est celle que
  //  `lnb-akzeptieren` vient de poser (`SPUR.akzeptiertTitel`), ou — quand le
  //  lancement est neuf — notre carte reconnue a sa marque BE-LNB, verte avec
  //  son bouton « ↩ » : toute acceptation sur elle vient d un lot lnb, on
  //  connait son `st` (« geprueft ») et on ne defait qu une decision nee dans
  //  la suite BE. Il n y a PAS de repli sur « n importe quelle carte acceptee
  //  qui offre le bouton » : une carte verte de la campagne porte la Pruefung
  //  d un controleur, que cette porte EFFACE (`pruefer`/`pruefTs`,
  //  managementRepository.js:290-299) en decochant le haken LN du jour.
  //
  //  SANS ACCEPTATION PROPRE, ON LA FABRIQUE : notre carte « eingereicht »
  //  (`eigeneKarteSichern`, point 7 — deposee s il le faut) est acceptee par
  //  ce geste lui-meme, puis reprise. Les deux ecritures restent sur notre
  //  objet. Sans carte a nous, l ancre rend BLOCKED en nommant le Kasten.
  //
  //  DEUX REFUS SE LISENT ET SE DISENT : la Monatssperre (« Der Monat … ist
  //  geschlossen ») rend BLOCKED, et « Dieser LN ist nicht akzeptiert » sur
  //  une carte que l ecran donne pourtant pour acceptee est un defaut
  //  d application, consigne tel quel.
  // ----------------------------------------------------------
  "lnb-akzeptanz-zurueck": async (page, o) => {
    const nav = await zuTagen(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu: nav.lu || nav, grund: nav.grund };
    const woche = await wochePruefen(page);
    let etat = await kartenAbwarten(page);
    if (!etat.geladen) return { statut: "BLOCKED", lu: { woche }, grund: "la file par jour ne s est pas chargee : ni carte ni ligne « Alle Baustellen dieser Woche haben LN und RE » en 25 s" };

    const hatKnopf = (k) => k.aktionen.some((a) => a.text.includes("↩") && !a.zu);
    // Notre carte verte : celle que ce lancement a acceptee, ou celle que la
    // marque BE-LNB designe (elle a alors ete acceptee par un lot lnb hier).
    // 24.09.2026 — SUR SA BOX : « BE-EL2 LNB-Zuruecknehmen <jour> ». La carte
    // acceptee par lnb-akzeptieren vit sur une AUTRE box et n est plus reprise ici.
    const eigenGruen = (k) => k.status === "akzeptiert" && hatKnopf(k) && istLnbBox(k.titel, LNB_ROLLE.ZURUECK)
      && (gleicheKarte(k, SPUR.akzeptiertTitel, SPUR.akzeptiertTag) || (istEigeneKarte(k) && k.dateien.length > 0));
    let i = etat.karten.findIndex(eigenGruen);
    let vorbedingung = { fabriziert: false,
      wie: i >= 0 && gleicheKarte(etat.karten[i], SPUR.akzeptiertTitel, SPUR.akzeptiertTag)
        ? "die von DIESEM Lauf akzeptierte Karte" : "eine eigene Karte (Marke BE-LNB) in « Akzeptiert » mit « ↩ »" };
    if (i < 0) {
      // Fabriquer : notre carte « eingereicht », acceptee par ce geste.
      const ziel = await eigeneKarteSichern(page, o, { anker: "akzeptanz-zurueck", kasten: LNB_ROLLE.ZURUECK });
      if (!ziel.ok) {
        const gruen = etat.karten.filter((k) => k.status === "akzeptiert");
        return {
          statut: "BLOCKED",
          lu: { woche, anzahl: etat.anzahl, vorbedingung: ziel.vorbedingung || null,
            akzeptierte: gruen.map((k) => ({ titel: k.titel, tag: k.tag, aktionen: k.aktionen.map((a) => a.text) })) },
          grund: `aucune acceptation a nous a reprendre, et notre carte n a pas pu etre fabriquee (${ziel.grund}). ${gruen.length} carte(s) « Akzeptiert » sont a l ecran, mais elles appartiennent a la campagne : les reprendre effacerait leur controleur et leur horodatage et decocherait le haken LN de leur journee`,
        };
      }
      const wiederZ = await karteWiederfinden(page, ziel.karte.titel, ziel.karte.tag, ziel.i);
      const akz = await akzeptierenPosieren(page, wiederZ.i, "Vorbedingung akzeptanz-zurueck");
      vorbedingung = { fabriziert: true,
        wie: `notre carte « ${ziel.karte.titel} · ${ziel.karte.tag} » a ete acceptee par ce geste (st: geprueft) pour pouvoir etre reprise`,
        karte: ziel.vorbedingung, annahme: { ok: akz.ok, grund: akz.grund || null, toasts: akz.toasts || null, ausDerListe: !!akz.verschwunden } };
      if (!akz.ok) {
        if (akz.monatssperre) return { statut: "BLOCKED", lu: { woche, vorbedingung }, grund: `la porte oppose la Monatssperre a l acceptation prealable : ${akz.grund}` };
        return { statut: "BLOCKED", lu: { woche, vorbedingung }, grund: `l acceptation prealable de notre carte « ${ziel.karte.titel} · ${ziel.karte.tag} » n aboutit pas : ${akz.grund}` };
      }
      SPUR.akzeptiertTitel = akz.titel; SPUR.akzeptiertTag = akz.tag;
      etat = await kartenAbwarten(page);
      i = etat.karten.findIndex(eigenGruen);
      if (i < 0) {
        return { statut: "BLOCKED", lu: { woche, vorbedingung, karten: etat.karten.slice(0, 8).map((k) => ({ titel: k.titel, tag: k.tag, status: k.status, aktionen: k.aktionen.map((a) => a.text) })) },
          grund: `notre carte « ${akz.titel} · ${akz.tag} » vient d etre acceptee mais ne se relit pas « Akzeptiert » avec « ↩ Entscheidung zurücknehmen » dans la file par jour` };
      }
    }
    const k = etat.karten[i];
    const stand = await verlaufStand(page, o);
    //  24.09.2026 — UNE COPIE FRAICHE DE LA SEMAINE AVANT LA REPRISE.
    //  Le ↩ decoche le haken LN du jour, donc il ECRIT la semaine, et la
    //  garde serveur du lnb (planRechtFehler) n admet que les differences de
    //  la colonne LN (`blocks.N.rechnr`, `days.N.re`, `ln`). La page, elle,
    //  compare a SA copie de la semaine : quand huit profils ecrivent en meme
    //  temps sur le staging (et l acceptation prealable ci-dessus en est une),
    //  cette copie a vieilli, la difference porte des champs d autres
    //  colonnes, et la porte refuse avec le motif « Einsatztabelle » — un rouge
    //  qui n est pas celui du geste. On laisse d abord la file se vider (point
    //  11 : recharger pendant qu une commande est en vol la tue), puis UN
    //  rechargement, et la carte est retrouvee par son nom et son jour.
    const vorSchreib = await schreibungenAbwarten(page, 120);
    try { await page.reload({ waitUntil: "networkidle2" }); } catch { /* le rechargement se relit plus bas */ }
    await warten(1500);
    const zurueck = await zuTagen(page, o);
    if (!zurueck.ok) return { statut: "BLOCKED", lu: { woche, stand, vorSchreib }, grund: zurueck.grund };
    const nachLaden = await kartenAbwarten(page);
    if (!nachLaden.geladen) return { statut: "BLOCKED", lu: { woche, stand, vorSchreib }, grund: "apres le rechargement, la file par jour ne se recharge pas en 25 s" };
    const wieder = await karteWiederfinden(page, k.titel, k.tag, i);
    if (!wieder.gefunden) {
      return { statut: "BLOCKED", lu: { woche, stand, vorSchreib, gesucht: `${k.titel} · ${k.tag}` },
        grund: `apres le rechargement, la carte « ${k.titel} · ${k.tag} » ne se retrouve plus dans la file par jour` };
    }

    const r = await akzeptanzZurueckPosieren(page, wieder.i, `${MARKE} · eine Seite des Nachweises fehlt, erneut prüfen`);
    const lu = {
      woche: { text: woche.text, deckt: woche.deckt },
      karte: `${k.titel} · ${k.tag}`,
      vorbedingung,
      ausDiesemLauf: gleicheKarte(k, SPUR.akzeptiertTitel, SPUR.akzeptiertTag),
      eigen: istEigeneKarte(k),
      vorher: { status: k.status, statusText: k.statusText, aktionen: k.aktionen.map((a) => a.text) },
      pflicht: r.pflicht || null,
      nachher: r.karte ? { status: r.karte.status, statusText: r.karte.statusText, ohneLn: r.karte.ohneLn, aktionen: r.karte.aktionen.map((a) => a.text) } : null,
      toasts: r.toasts || null, schreibungen: r.schreib || null,
    };
    if (!r.ok) {
      if (r.monatssperre) return { statut: "BLOCKED", lu, grund: `la porte oppose la Monatssperre : ${r.grund}` };
      if (/nicht akzeptiert/i.test(r.grund || "")) {
        lu.befund = "l ecran offre « ↩ Entscheidung zurücknehmen » sur une carte que la porte tient pour non acceptee (une box acceptee par son Leistungszeitraum n a pas de rec de jour « geprueft »)";
      }
      return { statut: "FAIL", lu, grund: r.grund };
    }
    // LE PFLICHT EST UNE PORTE, PAS UNE NOTE DE BAS DE PAGE. La fiche promet
    // « motif obligatoire (Grund ist Pflicht si vide) » et
    // LnManagementView.jsx:881 le cable (`disabled={!zrZurueckGrund.trim()}`,
    // meme regle pour ce panneau-ci). Un bouton deja ouvert le champ vide est
    // l application qui contredit sa fiche : cela se juge, cela ne se range
    // pas dans `lu`.
    if (r.pflicht && r.pflicht.vorher && r.pflicht.vorher.zu === false) {
      return { statut: "FAIL", lu,
        grund: `le bouton « ${(r.pflicht.vorher.text || "Zurücknehmen")} » etait deja ouvert avec le champ de motif VIDE : le « Grund ist Pflicht » que la fiche promet ne se voit pas a l ecran` };
    }
    const v = await verlaufPruefen(page, o, { muster: k.titel, stand });
    lu.verlauf = v;
    if (v.kopf && v.kopf.titel === "ln_akzeptanz_zurueckgenommen") {
      lu.befund = (lu.befund ? lu.befund + " · " : "")
        + "le Verlauf rend le nom brut « ln_akzeptanz_zurueckgenommen » : cette action n a pas de libelle dans VERLAUF_LABEL (management.js:877)";
    }
    if (!v.ok) return { statut: "FAIL", lu, grund: `la reprise ne se relit pas au Verlauf : ${v.grund}` };
    SPUR.eingereichtTitel = k.titel; SPUR.eingereichtTag = k.tag;
    SPUR.akzeptiertTitel = null; SPUR.akzeptiertTag = null;
    return { statut: "PASS", lu };
  },

  // ----------------------------------------------------------
  //  S165 · Leistungsnachweise › Entkoppeln (le chantier a disparu)
  //
  //  Fiche : meme trilogie que la reprise (role, mois, LN accepte) — mais un
  //  AUTRE bouton, un AUTRE panneau et d AUTRES mots : « le document est BON,
  //  c est le chantier qui n existe plus », et `anzahlAblehnungen` n est PAS
  //  touche. La porte est plus stricte que sa voisine : elle n accepte QUE
  //  `st === "geprueft"`.
  //
  //  ON DECOUPLE UNIQUEMENT UNE ACCEPTATION DE CE LOT, SUR NOTRE CARTE. Le
  //  geste part de notre carte « eingereicht » (`eigeneKarteSichern`, point 7
  //  — deposee, redeposee ou reprise s il le faut), l ACCEPTE — ce qui ecrit
  //  `geprueft`, l etat exact que la porte exige — puis decouple CETTE
  //  carte-la. Il n y a pas de repli sur « une carte deja verte » ni sur une
  //  carte « eingereicht » de la campagne : le decouplage repose le LN a
  //  « eingereicht » et decoche le haken LN du jour (`setHaken(e,"ln",false)`,
  //  hooks.js:302), et la porte n accepte ni « whatsapp » ni « excel » — sur
  //  une carte trouvee, ce serait defaire la Pruefung d un controleur de la
  //  campagne ou courir un refus. Sans carte a nous, l ancre rend BLOCKED en
  //  nommant le Kasten.
  // ----------------------------------------------------------
  "lnb-entkoppeln": async (page, o) => {
    const nav = await zuTagen(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu: nav.lu || nav, grund: nav.grund };
    const woche = await wochePruefen(page);

    // 1. NOTRE CARTE, ACCEPTEE PAR CE GESTE, DONT ON CONNAIT LE `st`. La
    //    porte d entkoppeln est plus stricte que sa voisine : elle n accepte
    //    QUE `st === "geprueft"`, alors que l ecran offre son bouton a tout
    //    ce qu il rend « Akzeptiert » — y compris un LN recu « per WhatsApp »
    //    ou une box acceptee par son Leistungszeitraum. On ACCEPTE donc
    //    d abord notre carte « eingereicht » : son `st` est alors « geprueft »,
    //    et le decouplage ne defera qu une decision nee dans la suite BE.
    // 24.09.2026 — SUR SA BOX : « BE-EL2 LNB-Entkoppeln <jour> ».
    const ziel = await eigeneKarteSichern(page, o, { anker: "entkoppeln", kasten: LNB_ROLLE.ENTKOPPELN });
    let vorbereitung = null;
    let etat = await kartenAbwarten(page);
    let i = -1;
    if (ziel.ok) {
      const wieder = await karteWiederfinden(page, ziel.karte.titel, ziel.karte.tag, ziel.i);
      const akz = await akzeptierenPosieren(page, wieder.i, "Vorbedingung entkoppeln");
      vorbereitung = { wie: "unsere Karte wurde von DIESEM Lauf akzeptiert (st: geprueft)", karte: ziel.vorbedingung, ok: akz.ok,
        grund: akz.grund || null, akzeptiert: akz.karte ? `${akz.karte.titel} · ${akz.karte.tag}` : null,
        toasts: akz.toasts || null, ausDerListe: !!akz.verschwunden };
      if (akz.ok && akz.titel) { SPUR.akzeptiertTitel = akz.titel; SPUR.akzeptiertTag = akz.tag; }
      etat = await kartenAbwarten(page);
      if (akz.ok && akz.titel) {
        const idx = etat.karten.findIndex((x) => gleicheKarte(x, akz.titel, akz.tag));
        if (idx >= 0 && etat.karten[idx].aktionen.some((a) => a.text.includes("⛓") && !a.zu)) i = idx;
      }
    } else {
      vorbereitung = { wie: "keine eigene Karte « eingereicht » — und keine ließ sich anlegen", ok: false, grund: ziel.grund, karte: ziel.vorbedingung || null };
    }
    if (!etat.da) return { statut: "BLOCKED", lu: { woche, vorbereitung }, grund: "la file par jour ne rend aucune carte" };
    if (i < 0) {
      const fremde = etat.karten.filter((k) => k.status === "akzeptiert"
        && k.aktionen.some((a) => a.text.includes("⛓") && !a.zu)).length;
      return {
        statut: "BLOCKED",
        lu: { woche, vorbereitung, karten: etat.karten.slice(0, 8).map((k) => ({ titel: k.titel, tag: k.tag, status: k.status, aktionen: k.aktionen.map((a) => a.text) })) },
        grund: "ce lot n a pas pu accepter sa propre carte, et il ne decouple aucune acceptation trouvee"
          + (fremde ? ` — ${fremde} carte(s) « Akzeptiert » offrent pourtant « ⛓ Baustelle entfallen — entkoppeln », mais leur Pruefung appartient a la campagne : le decouplage la reposerait a « eingereicht » et decocherait le haken LN de leur journee` : " — et aucune carte de la semaine ouverte n offre « ⛓ Baustelle entfallen — entkoppeln »")
          + (vorbereitung && vorbereitung.grund ? ` · precondition : ${vorbereitung.grund}` : ""),
      };
    }
    const k = etat.karten[i];
    const stand = await verlaufStand(page, o);
    const zurueck = await zuTagen(page, o);
    if (!zurueck.ok) return { statut: "BLOCKED", lu: { woche, stand }, grund: zurueck.grund };
    const wiederK = await karteWiederfinden(page, k.titel, k.tag, i);
    i = wiederK.i;
    etat = wiederK.etat;

    // 2. Le panneau « ⛓ », son motif obligatoire, sa validation.
    const clic = await karteKlick(page, { i, muster: "⛓", klasse: "linkbtn" });
    if (!clic.ok) return { statut: "BLOCKED", lu: { woche, karte: `${k.titel} · ${k.tag}`, knoepfe: clic.knoepfe }, grund: `le bouton « ⛓ » n est pas cliquable : ${clic.grund}` };
    const auf = await bisWahr(async () => {
      const e = await kartenLesen(page);
      const kk = e.karten[i];
      return kk ? panelRang(kk, "⛓") : -1;
    }, (x) => x >= 0, 12, 300);
    if (!auf.ok) return { statut: "FAIL", lu: { woche, karte: `${k.titel} · ${k.tag}` }, grund: "le panneau « ⛓ Baustelle entfallen — entkoppeln » ne s ouvre pas" };
    const pi = auf.wert;
    const panelVorher = (etat.karten[i].panel || [])[pi] || null;
    const schrieb = await panelSchreiben(page, { i, pi, wert: `${MARKE} · Baustelle wurde aus dem Plan genommen` });
    if (!schrieb.ok) return { statut: "FAIL", lu: { woche, karte: `${k.titel} · ${k.tag}` }, grund: schrieb.grund };
    const ab = await karteKlick(page, { i, pi, klasse: "btn-mini" });
    if (!ab.ok) return { statut: "FAIL", lu: { woche, karte: `${k.titel} · ${k.tag}`, pflicht: schrieb.vorher }, grund: `le bouton « Entkoppeln » reste inatteignable : ${ab.grund}` };

    const blau = await bisWahrOderFehler(page, async () => {
      const e = await kartenLesen(page);
      const same = e.karten.findIndex((x) => gleicheKarte(x, k.titel, k.tag));
      return same >= 0 ? e.karten[same] : null;
    }, (x) => x && x.status === "eingereicht", SCHREIB_WARTE_S, 900);
    const toasts = { kurz: blau.toasts, fehler: blau.fehler ? [{ text: blau.fehler }] : [] };
    const schreib = await schreibungenAbwarten(page, 120);

    const lu = {
      woche: { text: woche.text, deckt: woche.deckt },
      karte: `${k.titel} · ${k.tag}`,
      vorbereitung,
      panel: panelVorher ? { titel: panelVorher.titel, text: panelVorher.text } : null,
      pflicht: schrieb.vorher,
      nachher: blau.wert ? { status: blau.wert.status, statusText: blau.wert.statusText, ohneLn: blau.wert.ohneLn, ablBanner: blau.wert.ablBanner, aktionen: blau.wert.aktionen.map((a) => a.text) } : null,
      toasts: toasts.kurz, schreibungen: schreib,
    };
    if (!blau.ok) {
      const fehler = toasts.fehler[0] ? toasts.fehler[0].text : "";
      if (istMonatssperre(fehler)) return { statut: "BLOCKED", lu, grund: `la porte oppose la Monatssperre : « ${fehler} »` };
      if (/nicht akzeptiert/i.test(fehler)) {
        lu.befund = "l ecran offre « ⛓ entkoppeln » sur une carte que la porte tient pour non acceptee (entkoppeln n accepte que st « geprueft », pas « whatsapp » ni « excel », contrairement a sa voisine)";
      }
      return { statut: "FAIL", lu, grund: fehler ? `la porte a refuse : « ${fehler} »` : `le motif a ete confirme mais la carte ne redevient pas « Eingereicht » en ${SCHREIB_WARTE_S} s` };
    }
    // Decoupler n est PAS refuser : le bandeau de rejet ne doit pas paraitre.
    if (lu.nachher.ablBanner) {
      lu.befund = `la carte decouplee porte un bandeau de rejet : « ${lu.nachher.ablBanner} »`;
    }
    const v = await verlaufPruefen(page, o, { muster: k.titel, stand });
    lu.verlauf = v;
    if (v.kopf && v.kopf.titel === "ln_entkoppelt") {
      lu.befund = (lu.befund ? lu.befund + " · " : "")
        + "le Verlauf rend le nom brut « ln_entkoppelt » : cette action n a pas de libelle dans VERLAUF_LABEL (management.js:877)";
    }
    if (!v.ok) return { statut: "FAIL", lu, grund: `le decouplage ne se relit pas au Verlauf : ${v.grund}` };
    SPUR.eingereichtTitel = k.titel; SPUR.eingereichtTag = k.tag;
    // L acceptation posee par ce lot vient d etre defaite : elle n est plus
    // disponible pour un geste suivant, et on ne la laisse pas croire le
    // contraire.
    SPUR.akzeptiertTitel = null; SPUR.akzeptiertTag = null;
    return { statut: "PASS", lu };
  },

  // ----------------------------------------------------------
  //  S165 · Leistungsnachweise › Re-Zuordnung (jour → jour)
  //
  //  LE LN DEPLACE EST LE NOTRE, ET LE JOUR D ARRIVEE AUSSI — OU RIEN.
  //
  //  La porte `neuZuordnen` (managementRepository.js:488-513) SUPPRIME le rec
  //  de `vonKey` et ECRASE `zielKey` (`neu[zielKey] = moved`), et le hook
  //  decoche le haken du jour de depart (hooks.js:333). Sur un jour de la
  //  campagne, le depart perdrait le Nachweis de son Sakra, et l arrivee —
  //  qu on choisirait PRECISEMENT parce qu elle n a pas de LN — recevrait le
  //  document d un autre chantier par-dessus son rec (une Anfrage
  //  « angefordert », par exemple), que l ecran ne montre pas. Un retour
  //  serait une SECONDE reaffectation (deux mois a verifier, S99), pas une
  //  annulation, et ne rendrait pas le rec ecrase.
  //
  //  D ou la regle : le LN de depart est NOTRE carte (`eigeneKarteSichern`,
  //  point 7), et la cible est un second Baustellen-Tag du Kasten BE-EL2 —
  //  un jour de la suite BE, sans LN (`reZuordnungZiele`, management.js:753,
  //  marque d un « ✓ » final celles qui en ont un). Le panneau annonce ses
  //  cibles ; on ne prend que celles qui portent « BE-EL2 » et pas de « ✓ ».
  //  S il n y en a aucune, on referme et on rend BLOCKED en nommant la
  //  precondition : un second Baustellen-Tag BE-EL2 zaehlend dans la semaine
  //  ouverte, pose par le lot einsatzleiter-2. On ne s elargit jamais a une
  //  cible de la campagne pour obtenir un vert.
  //
  //  LA PREUVE, quand la cible existe : la carte de depart n a plus notre
  //  fichier (ou a quitte la file), la carte du jour d arrivee porte notre
  //  fichier en « eingereicht », et la ligne « ↔ » en tete du Verlauf nomme
  //  la Baustelle d arrivee. Le LN reste le notre : la marque voyage avec le
  //  rec (`fname`), et le tour suivant le retrouve ou qu il soit.
  // ----------------------------------------------------------
  "lnb-neu-zuordnen": async (page, o) => {
    const nav = await zuTagen(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu: nav.lu || nav, grund: nav.grund };
    const woche = await wochePruefen(page);
    const WARUM = `la porte supprime le rec du jour de depart et ECRASE celui du jour d arrivee : ce lot ne deplace que SON LN, et seulement vers un second Baustellen-Tag « ${EIGENE_BOX} » sans LN`;

    // 24.09.2026 — DEPART ET ARRIVEE : deux boxes de la famille, « BE-EL2
    // LNB-Tag-Quelle <jour> » (notre temoin) et « BE-EL2 LNB-Tag-Ziel <jour> »
    // (vide). Le second jour du Probekasten n est plus une cible.
    const ziel = await eigeneKarteSichern(page, o, { anker: "neu-zuordnen", kasten: LNB_ROLLE.TAG_QUELLE });
    if (!ziel.ok) {
      return { statut: "BLOCKED", lu: { woche, vorbedingung: ziel.vorbedingung || null, etat: ziel.etat ? ziel.etat.karten.slice(0, 8).map((k) => ({ titel: k.titel, tag: k.tag, status: k.status })) : null },
        grund: `${WARUM} · notre carte n a pas pu etre fabriquee : ${ziel.grund}` };
    }
    const stand = await verlaufStand(page, o);
    const zurueck = await zuTagen(page, o);
    if (!zurueck.ok) return { statut: "BLOCKED", lu: { woche, stand }, grund: zurueck.grund };
    const wieder = await karteWiederfinden(page, ziel.karte.titel, ziel.karte.tag, ziel.i);
    const i = wieder.i;
    const k = wieder.etat.karten[i];
    if (!k || !gleicheKarte(k, ziel.karte.titel, ziel.karte.tag)) {
      return { statut: "BLOCKED", lu: { woche, vorbedingung: ziel.vorbedingung }, grund: `notre carte « ${ziel.karte.titel} · ${ziel.karte.tag} » a disparu de la file avant le geste` };
    }

    const lu = {
      woche: { text: woche.text, deckt: woche.deckt },
      vonKarte: `${k.titel} · ${k.tag}`,
      vonStatus: k.status,
      vonDateien: k.dateien.map((d) => d.text),
      vorbedingung: ziel.vorbedingung,
    };

    // Le bouton « ↔ » n existe que sur un LN « eingereicht » : c est deja une
    // moitie de la fiche, et elle se lit sans ecrire.
    const clic = await karteKlick(page, { i, muster: "↔", klasse: "linkbtn" });
    if (!clic.ok) return { statut: "BLOCKED", lu: { ...lu, knoepfe: clic.knoepfe }, grund: `le bouton « ↔ Neu zuordnen » n est pas cliquable : ${clic.grund}` };
    const auf = await bisWahr(async () => {
      const e = await kartenLesen(page);
      const kk = e.karten[i];
      return kk ? panelRang(kk, "↔") : -1;
    }, (x) => x >= 0, 12, 300);
    if (!auf.ok) return { statut: "FAIL", lu, grund: "le panneau « ↔ An welche Baustelle gehört dieser LN? » ne s ouvre pas" };
    const pi = auf.wert;

    // On LIT la liste des cibles avant d en poser une.
    const cibles = await ev(page, ({ i, pi }) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const el = [...document.querySelectorAll(".ln-mgmt .ln-card")][i];
      const p = el ? [...el.querySelectorAll(".ln-panel")][pi] : null;
      if (!p) return null;
      const sel = p.querySelector("select");
      return {
        titel: n((p.querySelector(".ln-panel-t") || {}).innerText),
        text: n(p.innerText).slice(0, 300),
        optionen: sel ? [...sel.options].map((x) => ({ wert: x.value, text: n(x.text) })) : null,
        hauswahl: !sel && !!p.querySelector(".jw-knopf"),
      };
    }, { i, pi });
    // Audit lot 1 : la liste des cibles est une JosanWahl (LnManagementView.jsx
    // l.670) ; ses options se lisent feuille ouverte, `wert` = « #<rang> ».
    if (cibles && cibles.hauswahl) {
      const m = await lnbPanelMarkieren(page, i, pi);
      const l = m.da ? await lnbPanelOptionen(page, 0) : { ok: false };
      cibles.optionen = l.ok ? l.optionen : null;
    }
    lu.panel = cibles;
    const echte = cibles && cibles.optionen ? cibles.optionen.filter((x) => x.wert) : [];
    lu.zieleAngeboten = echte.map((x) => x.text).slice(0, 10);
    lu.zieleOhneLn = echte.filter((x) => !/✓\s*$/.test(x.text)).map((x) => x.text).slice(0, 10);
    // Les cibles A NOUS : « <jour> · <titre> » avec « BE-EL2 » et sans « ✓ ».
    // Le « ✓ » de `reZuordnungZiele` ne marque que les cibles ACCEPTEES
    // (`hatLn: lnStatus === "akzeptiert"`, management.js:758) : un jour qui
    // porte un LN seulement « eingereicht » ou « abgelehnt » passerait pour
    // libre, et la porte ecraserait son rec. On relit donc la carte de la
    // cible dans la file par jour : elle doit etre absente ou « angefordert »
    // sans fichier.
    const zerlegen = (text) => {
      const [tag, ...rest] = String(text).split("·").map((s) => s.trim());
      return { tag, titel: rest.join(" · ").replace(/\s*✓\s*$/, "").trim() };
    };
    const belegt = (x) => {
      const z = zerlegen(x.text);
      const c = wieder.etat.karten.find((y) => gleicheKarte(y, z.titel, z.tag));
      return !!c && (c.dateien.length > 0 || c.status !== "angefordert");
    };
    // 24.09.2026 — LA CIBLE EST LE SECOND JOUR DU PROBEKASTEN (vendredi,
    // m01 : contrat du moyeu). Ni l Anforderungskasten (lnb-2
    // « lnb-ln-anfordern » et teamleiter-ln-anfordern perdraient la seule box
    // BE-EL2 « ohne LN » qu on leur pose), ni le Zielkasten : il est la cible
    // de lnb-2 « lnb-box-neu-zuordnen » et doit rester SANS LN jusqu a elle ;
    // y deplacer notre LN ici lui oterait sa precondition.
    const eigene = echte.filter((x) => x.text.includes(EIGENE_BOX) && !/✓\s*$/.test(x.text) && !belegt(x)
      && istLnbBox(zerlegen(x.text).titel, LNB_ROLLE.TAG_ZIEL));
    lu.zieleEigen = eigene.map((x) => x.text);
    lu.zieleEigenBelegt = echte.filter((x) => x.text.includes(EIGENE_BOX) && !eigene.includes(x)).map((x) => x.text);

    if (!cibles || !cibles.optionen) {
      await panelsSchliessen(page, i);
      return { statut: "FAIL", lu, grund: "le panneau « ↔ » s ouvre mais ne porte aucune liste de cibles (l ecran dit « Keine andere Baustelle in dieser Woche » quand la semaine n en porte qu une)" };
    }
    if (!eigene.length) {
      await panelsSchliessen(page, i);
      const nachher = await kartenLesen(page);
      const kk = nachher.karten.find((x) => gleicheKarte(x, k.titel, k.tag)) || null;
      lu.nachAbbruch = kk ? { status: kk.status, statusText: kk.statusText } : "die Karte hat die Arbeitsliste verlassen";
      if (kk && kk.status !== k.status) {
        return { statut: "FAIL", lu,
          grund: `le panneau a seulement ete ouvert puis referme, et la carte « ${k.titel} · ${k.tag} » a change d etat : « ${k.status} » → « ${kk.status} »` };
      }
      return {
        statut: "BLOCKED", lu,
        grund: `${WARUM} — le panneau annonce ${echte.length} cible(s), dont ${lu.zieleOhneLn.length} sans LN accepte, mais aucune cible « ${EIGENE_BOX} » libre${lu.zieleEigenBelegt.length ? ` (${lu.zieleEigenBelegt.length} cible(s) « ${EIGENE_BOX} » portent deja un LN ou un fichier, ou ne sont pas la box d arrivee de ce geste)` : " : toutes sont des Baustellen-Tage de la campagne"}. Cible attendue : « ${lnbTitel(LNB_ROLLE.TAG_ZIEL)} », zaehlend, sans LN ni fichier — ${lnbVoraussetzung(LNB_ROLLE.TAG_ZIEL)}. Ce qui s est relu sans ecrire est dans « lu » : le bouton « ↔ » n existe que sur ce LN « eingereicht », et la liste des cibles.`,
      };
    }

    // La cible : notre second jour. Son libelle « <jour> · <titre> » se
    // decoupe en la journee (le `.ln-card-tag` de la carte d arrivee) et le
    // titre — c est ainsi qu on la retrouve apres le geste.
    const zielOpt = eigene[0];
    const { tag: zielTag, titel: zielTitel } = zerlegen(zielOpt.text);
    const wahl = await panelSelect(page, { i, pi, rang: 0, wert: zielOpt.wert });
    if (!wahl.ok) { await panelsSchliessen(page, i); return { statut: "FAIL", lu, grund: `la cible « ${zielOpt.text} » ne se pose pas dans la liste : ${wahl.grund}` }; }
    lu.ziel = { text: zielOpt.text, tag: zielTag, titel: zielTitel };
    const senden = await karteKlick(page, { i, pi, klasse: "btn-mini" });
    if (!senden.ok) { await panelsSchliessen(page, i); return { statut: "FAIL", lu, grund: `le bouton « Verschieben » n est pas cliquable : ${senden.grund}` }; }

    // LE FAIT SE LIT SUR LES DEUX JOURS : le depart n a plus notre fichier,
    // l arrivee le porte en « eingereicht ». Le refus se lit dans la meme boucle.
    const nach = await bisWahrOderFehler(page, async () => {
      const e = await kartenLesen(page);
      const von = e.karten.find((x) => gleicheKarte(x, k.titel, k.tag)) || null;
      const an = e.karten.find((x) => gleicheKarte(x, zielTitel, zielTag)) || null;
      return { von, an };
    }, (x) => x.an && x.an.status === "eingereicht" && x.an.dateien.some((d) => traegtMarke(d.text))
      && (!x.von || !x.von.dateien.some((d) => traegtMarke(d.text))), SCHREIB_WARTE_S, 900);
    const schreib = await schreibungenAbwarten(page, 120);
    lu.toasts = nach.toasts; lu.schreibungen = schreib;
    lu.nachher = nach.wert ? {
      von: nach.wert.von ? { status: nach.wert.von.status, dateien: nach.wert.von.dateien.map((d) => d.text) } : "die Karte hat die Arbeitsliste verlassen",
      an: nach.wert.an ? { status: nach.wert.an.status, statusText: nach.wert.an.statusText, dateien: nach.wert.an.dateien.map((d) => d.text) } : null,
    } : null;
    if (!nach.ok) {
      if (istMonatssperre(nach.fehler)) return { statut: "BLOCKED", lu, grund: `la porte oppose la Monatssperre : « ${nach.fehler} »` };
      return { statut: "FAIL", lu, grund: nach.fehler ? `la porte a refuse : « ${nach.fehler} »`
        : `« Verschieben » a ete clique mais, en ${SCHREIB_WARTE_S} s, la carte d arrivee « ${zielTitel} · ${zielTag} » ne porte pas notre fichier en « eingereicht » ou la carte de depart le porte encore` };
    }
    const v = await verlaufPruefen(page, o, { muster: zielTitel, ic: "↔", stand });
    lu.verlauf = v;
    if (!v.ok) return { statut: "FAIL", lu, grund: `la reaffectation ne se relit pas au Verlauf : ${v.grund}` };
    SPUR.eingereichtTitel = zielTitel; SPUR.eingereichtTag = zielTag;
    return { statut: "PASS", lu };
  },

  // ----------------------------------------------------------
  //  S166 · Leistungsnachweise › Vorschlag akzeptieren (Leistungszeitraum)
  //
  //  Fiche : la vue « Ohne LN (Zeitraum) » propose, pour chaque Baustellenbox
  //  qui a DEJA recu un depot (n°61 : sans upload, aucun Vorschlag), la
  //  periode von→bis de ses jours zählenden. « ✓ Vorschlag akzeptieren »
  //  ecrit le rec de box `${tag}|${bi}|box` et le hook coche le haken LN sur
  //  TOUS les jours du span d un coup.
  //
  //  LA PREUVE EST DANS LES PASTILLES PAR JOUR. La carte de box porte une
  //  pastille par jour du Zeitraum : ambre tant que le haken manque, VERTE
  //  quand il est pose. Un Vorschlag accepte les fait toutes basculer en une
  //  fois — c est exactement ce que la fiche promet, et cela se lit sans un
  //  mot de langue. La pastille de statut de la box passe au vert, et le
  //  panneau de Vorschlag disparait au profit de la ligne « geprüft? ».
  // ----------------------------------------------------------
  "lnb-box-akzeptieren": async (page, o) => {
    const ziel = await vorschlagBoxSichern(page, o, { bevorzugt: SPUR.eingereichtTitel, anker: "box-akzeptieren" });
    if (!ziel.ok) {
      return { statut: "BLOCKED", lu: { etat: ziel.etat ? ziel.etat.karten.slice(0, 8).map((k) => ({ titel: k.titel, tag: k.tag, status: k.status, panels: k.panel.map((p) => p.titel) })) : null, refus: ziel.refus || null }, grund: ziel.grund };
    }
    const woche = await wochePruefen(page);
    const stand = await verlaufStand(page, o);
    const zurueck = await zuBoxen(page, o);
    if (!zurueck.ok) return { statut: "BLOCKED", lu: { woche, stand }, grund: zurueck.grund };

    let etat = await kartenLesen(page);
    let i = etat.karten.findIndex((x) => x.titel === ziel.karte.titel && vorschlagRang(x) >= 0);
    if (i < 0) i = ziel.i;
    const k = etat.karten[i];
    const pi = vorschlagRang(k);
    if (!k || pi < 0) return { statut: "BLOCKED", lu: { woche, karte: k ? k.titel : null }, grund: "le panneau « Vorschlag Leistungszeitraum » a disparu entre la preparation et le geste" };

    const vorher = { titel: k.titel, tag: k.tag, status: k.status, tage: k.tage, panelTitel: k.panel[pi].titel, knoepfe: k.panel[pi].knoepfe.map((x) => x.text) };
    const clic = await karteKlick(page, { i, pi, muster: "✓", klasse: "btn-mini" });
    if (!clic.ok) return { statut: "BLOCKED", lu: { woche, vorher }, grund: `« ✓ Vorschlag akzeptieren » n est pas cliquable : ${clic.grund}` };

    const gruen = await bisWahrOderFehler(page, async () => {
      const e = await kartenLesen(page);
      const kk = e.karten.find((x) => x.titel === k.titel);
      return kk || null;
    }, (x) => x && x.status === "akzeptiert" && vorschlagRang(x) < 0, SCHREIB_WARTE_S, 900);
    const toasts = { kurz: gruen.toasts, fehler: gruen.fehler ? [{ text: gruen.fehler }] : [] };
    const schreib = await schreibungenAbwarten(page, 120);

    const lu = {
      woche: { text: woche.text, deckt: woche.deckt },
      vorbedingung: ziel.neu ? { fabriziert: true, wie: ziel.herkunft && ziel.herkunft.ueberKarte ? "unsere Box bot kein Vorschlag — über die eigene Karte (Zeuge abgelegt oder eigene Annahme zurückgenommen) wieder geöffnet" : "eine Zuordnung, die ein lnb-Los selbst gesetzt hatte, wurde wieder aufgehoben", herkunft: ziel.herkunft } : { fabriziert: false, eigen: istEigenerKasten(k) },
      vorher,
      nachher: gruen.wert ? { status: gruen.wert.status, statusText: gruen.wert.statusText, tage: gruen.wert.tage, ohneLn: gruen.wert.ohneLn, ohneRe: gruen.wert.ohneRe, aktionen: gruen.wert.aktionen.map((a) => a.text) } : null,
      toasts: toasts.kurz, schreibungen: schreib,
    };
    if (!gruen.ok) {
      const fehler = toasts.fehler[0] ? toasts.fehler[0].text : "";
      if (istMonatssperre(fehler)) return { statut: "BLOCKED", lu, grund: `la porte oppose la Monatssperre : « ${fehler} »` };
      return { statut: "FAIL", lu, grund: fehler ? `la porte a refuse : « ${fehler} »`
        : `le Vorschlag a ete accepte mais la box ne passe pas a « Akzeptiert » sans panneau de Vorschlag en ${SCHREIB_WARTE_S} s` };
    }
    const ambre = (lu.nachher.tage || []).filter((t) => !t.gruen);
    if (ambre.length) {
      return { statut: "FAIL", lu, grund: `le Zeitraum est accepte mais ${ambre.length} jour(s) du span ne portent pas le haken LN : ${ambre.map((t) => t.text).join(", ")}` };
    }
    const v = await verlaufPruefen(page, o, { muster: k.titel, ic: "✓", stand });
    lu.verlauf = v;
    if (!v.ok) return { statut: "FAIL", lu, grund: `l acceptation du Zeitraum ne se relit pas au Verlauf : ${v.grund}` };
    // CE LOT VIENT DE POSER CETTE ZUORDNUNG. C est la seule box qu il aura le
    // droit de rouvrir plus tard pour se refaire un panneau de Vorschlag
    // (point 7) : la retirer ne decochera que des jours qu il a coches ici.
    if (!SPUR.eigeneBoxen.includes(k.titel)) SPUR.eigeneBoxen.push(k.titel);
    return { statut: "PASS", lu };
  },

  // ----------------------------------------------------------
  //  S166 · Leistungsnachweise › Zuordnung manuelle (période ajustée)
  //
  //  Fiche : quand le Vorschlag ne colle pas, le LN-Manager fixe lui-meme
  //  von/bis. La porte ecrit `typ:"manuell", bestaetigt:true` d emblee ; le
  //  hook coche les jours retenus et DECOCHE les autres jours zählenden de la
  //  box (hooks.js:373-391).
  //
  //  ON NE PROUVE PAS LE « DECOCHE LES AUTRES », ET ON DIT POURQUOI. Ce geste
  //  posait von = bis = le PREMIER jour, pour voir les autres pastilles
  //  s eteindre. Mais `entfernen` (hooks.js:373-385) decoche alors des jours
  //  de la CAMPAGNE : une Baustellenbox qui couvrait cinq journees n en
  //  couvrait plus qu une, et quatre journees de VT2609 perdaient leur haken
  //  LN et leur justificatif, sans que rien ne les rende. La preuve etait
  //  prise sur des jours qui ne lui appartenaient pas.
  //
  //  LA FENETRE EST DONC CELLE QUE L ECRAN PROPOSE : von = le PREMIER jour
  //  offert, bis = le DERNIER. `zeitraumManuellStart` ouvre d ailleurs deja
  //  les deux listes ainsi (`box.vonD` / `box.bisD`,
  //  LnManagementView.jsx:331) et les options sont exactement les jours
  //  zaehlenden de la box (`tageOpts`, l.653) : `entfernen` est vide, aucun
  //  jour ne s eteint. Le lot pose malgre tout les deux bornes explicitement,
  //  pour que la fenetre jouee soit ECRITE et non supposee.
  //
  //  CE QUI PROUVE ALORS LE GESTE, et le distingue du Vorschlag accepte :
  //  la porte ecrit `typ:"manuell"`, et l en-tete rend pour cela une pastille
  //  bleue « manuell » (LnManagementView.jsx:686, `box.bestaetigt &&
  //  box.zuordnungTyp === "manuell"`) ; les pastilles par jour BASCULENT vers
  //  le vert ; le Verlauf le redit. Si aucune pastille ne change d etat,
  //  l ecran n a rien pose, et c est un FAIL.
  //
  //  Le panneau « 🗓 Leistungszeitraum anpassen » et le panneau voisin
  //  « 🗓 Leistungszeitraum einstellen → auf alle Baustellen » portent le MEME
  //  pictogramme : on les distingue par ce qu ils contiennent — seul le second
  //  affiche des pastilles de chantiers couverts, et son bouton est vert.
  // ----------------------------------------------------------
  "lnb-box-manuell": async (page, o) => {
    const ziel = await vorschlagBoxSichern(page, o, { anker: "box-manuell" });
    if (!ziel.ok) {
      return { statut: "BLOCKED", lu: { etat: ziel.etat ? ziel.etat.karten.slice(0, 8).map((k) => ({ titel: k.titel, status: k.status, panels: k.panel.map((p) => p.titel) })) : null, refus: ziel.refus || null }, grund: ziel.grund };
    }
    const woche = await wochePruefen(page);
    const stand = await verlaufStand(page, o);
    const zurueck = await zuBoxen(page, o);
    if (!zurueck.ok) return { statut: "BLOCKED", lu: { woche, stand }, grund: zurueck.grund };

    let etat = await kartenLesen(page);
    let i = etat.karten.findIndex((x) => x.titel === ziel.karte.titel && vorschlagRang(x) >= 0);
    if (i < 0) i = ziel.i;
    const k = etat.karten[i];
    const vorschlag = vorschlagRang(k);
    if (!k || vorschlag < 0) return { statut: "BLOCKED", lu: { woche, karte: k ? k.titel : null }, grund: "le panneau « Vorschlag Leistungszeitraum » a disparu entre la preparation et le geste" };
    await panelsSchliessen(page, i);

    // Le deuxieme bouton de la rangee du Vorschlag : « 🗓 Manuell zuordnen ».
    const clic = await karteKlick(page, { i, pi: vorschlag, klasse: "btn-mini", rang: 1 });
    if (!clic.ok) return { statut: "BLOCKED", lu: { woche, karte: k.titel, knoepfe: clic.knoepfe }, grund: `« 🗓 Manuell zuordnen » n est pas cliquable : ${clic.grund}` };
    if (!clic.text.includes("🗓")) {
      return { statut: "FAIL", lu: { woche, karte: k.titel, geklickt: clic.text, knoepfe: clic.knoepfe },
        grund: `le deuxieme bouton du panneau de Vorschlag n est pas celui de la Zuordnung manuelle : « ${clic.text} »` };
    }

    // Le panneau qui s ouvre : deux listes, AUCUNE pastille de chantier.
    const auf = await bisWahr(async () => {
      const e = await kartenLesen(page);
      const kk = e.karten[i];
      if (!kk) return -1;
      return (kk.panel || []).findIndex((p, pi2) => pi2 !== vorschlag && p.selects === 2 && p.wchips.length === 0);
    }, (x) => x >= 0, 12, 300);
    if (!auf.ok) {
      const e = await kartenLesen(page);
      return { statut: "FAIL", lu: { woche, karte: k.titel, panels: ((e.karten[i] || {}).panel || []).map((p) => ({ titel: p.titel, selects: p.selects, wchips: p.wchips.length })) },
        grund: "le panneau « 🗓 Leistungszeitraum anpassen » (deux listes, sans pastilles de chantiers) ne s ouvre pas" };
    }
    const pi = auf.wert;

    // LA FENETRE LA PLUS LARGE QUE LA BOX OFFRE, et c est voulu : von = le
    // premier jour, bis = le DERNIER. Toute fenetre plus courte ferait
    // decocher au hook les jours laisses dehors — des journees de la campagne.
    const von = await panelSelect(page, { i, pi, rang: 0, optionRang: 0 });
    const bis = await panelSelect(page, { i, pi, rang: 1, optionRang: -1 });
    if (!von.ok || !bis.ok) {
      return { statut: "FAIL", lu: { woche, karte: k.titel, von, bis }, grund: `les listes Von/Bis ne se posent pas : ${(von.grund || "") + " " + (bis.grund || "")}`.trim() };
    }
    const tageVorher = k.tage;
    const zuordnen = await karteKlick(page, { i, pi, klasse: "btn-mini" });
    if (!zuordnen.ok) return { statut: "FAIL", lu: { woche, karte: k.titel, von: von.gewaehlt, bis: bis.gewaehlt }, grund: `le bouton « Zuordnen » reste inatteignable : ${zuordnen.grund}` };

    // 24.09.2026 (tour 4, S166) — MEME TITRE, DEUX BOX : « VT2609-B01
    // Frankfurt » porte plusieurs Baustellenbox distinctes (une par fenetre de
    // jours), et `x.titel === k.titel` seul, sans le `tag` (la fenetre), rend
    // la PREMIERE carte de ce titre dans la liste RELUE — pas forcement CELLE
    // que ce geste vient de poser. Mesure : `tageVorher` portait « MO LN? »
    // (la box visee), `nachher.tage` relisait « DI LN? » (une AUTRE box
    // « VT2609-B01 Frankfurt », jamais touchee) — d ou le FAIL (« la box ne
    // passe pas a Akzeptiert »). Meme idiome que `schluessel` plus bas dans ce
    // fichier (l.2769 : `${x.titel}|${x.tag}`) : on revise a la fenetre exacte
    // avant de retomber, a defaut, sur le premier titre.
    //
    // 24.09.2026 (tour 5, 02:14) — CE QUE LA CARTE DIT D ABORD N EST PAS LE
    // FAIT. `boxManuellZuordnen` (ln/hooks.js:375-386) coche les haken du plan
    // AVANT d attendre la porte : la carte passe « ✓ Akzeptiert » tout de suite
    // (management.js:381-382, `alleGecoched`), puis seulement, au retour de
    // `setRec` ET de la trace (`logEreignis`, la reecriture du journal), le
    // `sync(r.ln)` pose le box rec `{ typ: "manuell", bestaetigt: true }` que
    // rend la pastille bleue « manuell » (LnManagementView.jsx:729). Le geste
    // prenait la premiere image : « akzeptiert », sans la marque. On attend
    // donc le FAIT DE LA PORTE : une carte de cette box (meme titre, meme
    // fenetre — la box se rend DEUX fois, dans la file et dans le repli des
    // boxes servies) portant la marque bleue, ses jours tous verts, et le
    // nombre de ces cartes marquees plus grand qu avant le clic. 240 s par
    // element (regle du lot BE), un refus de la porte arrete l attente.
    const gleicheBox = (x) => x && x.titel === k.titel && x.tag === k.tag;
    const manuellVorher = etat.karten.filter((x) => gleicheBox(x) && x.manuellMarke).length;
    const fertig = await bisWahrOderFehler(page, async () => {
      const e = await kartenLesen(page);
      const gleiche = e.karten.filter(gleicheBox);
      const markiert = gleiche.filter((x) => x.manuellMarke);
      const wert = markiert.find((x) => x.status === "akzeptiert" && vorschlagRang(x) < 0) || gleiche[0]
        || e.karten.find((x) => x.titel === k.titel) || null;
      return wert ? { ...wert, markiert: markiert.length } : null;
    }, (x) => x && x.status === "akzeptiert" && vorschlagRang(x) < 0 && x.manuellMarke
      && x.markiert > manuellVorher && x.tage.length > 0 && x.tage.every((t) => t.gruen), 240, 900);
    const toasts = { kurz: fertig.toasts, fehler: fertig.fehler ? [{ text: fertig.fehler }] : [] };
    const schreib = await schreibungenAbwarten(page, 120);

    const lu = {
      woche: { text: woche.text, deckt: woche.deckt },
      vorbedingung: ziel.neu ? { fabriziert: true, wie: ziel.herkunft && ziel.herkunft.ueberKarte ? "unsere Box bot kein Vorschlag — über die eigene Karte (Zeuge abgelegt oder eigene Annahme zurückgenommen) wieder geöffnet" : "eine Zuordnung, die ein lnb-Los selbst gesetzt hatte, wurde wieder aufgehoben", herkunft: ziel.herkunft } : { fabriziert: false, eigen: istEigenerKasten(k) },
      karte: k.titel,
      gewaehlt: { von: von.gewaehlt, bis: bis.gewaehlt, angeboten: (von.optionen || []).map((x) => x.text) },
      tageVorher,
      nachher: fertig.wert ? { status: fertig.wert.status, statusText: fertig.wert.statusText, manuellMarke: fertig.wert.manuellMarke, tage: fertig.wert.tage, aktionen: fertig.wert.aktionen.map((a) => a.text),
        karten_markiert: fertig.wert.markiert, karten_markiert_vorher: manuellVorher } : null,
      toasts: toasts.kurz, schreibungen: schreib,
    };
    if (!fertig.ok) {
      const fehler = toasts.fehler[0] ? toasts.fehler[0].text : "";
      if (istMonatssperre(fehler)) return { statut: "BLOCKED", lu, grund: `la porte oppose la Monatssperre : « ${fehler} »` };
      return { statut: "FAIL", lu, grund: fehler ? `la porte a refuse : « ${fehler} »`
        : `la periode a ete posee mais aucune carte de la box « ${k.titel} » (${k.tag}) ne relit, en 240 s, « Akzeptiert » sans panneau de Vorschlag AVEC la marque bleue « manuell » et tous ses jours verts (cartes marquees : ${fertig.wert ? fertig.wert.markiert : "?"}, ${manuellVorher} avant le clic)` };
    }

    // LA PREUVE SE JUGE, ELLE NE SE RANGE PAS DANS `lu`.
    // 1. Les pastilles par jour ont-elles BASCULE ? Une pastille relue
    //    identique a celle d avant ne prouve rien : l ecran n aurait rien
    //    pose. On compare jour par jour, PAR LE RANG de la pastille dans sa
    //    rangee (`tageOpts`, LnManagementView.jsx:747-751 : les jours de la box,
    //    dans l ordre) — jamais par son TEXTE : « DO LN? » devient « DO ✓ »,
    //    le texte change AVEC l etat, et une cle de texte ne retrouvait aucun
    //    jour (tour 5 : « DO LN?, FR LN? » → « DO ✓, FR ✓ » lu « aucune
    //    pastille n a change »).
    const tage = lu.nachher.tage || [];
    const vorherTage = tageVorher || [];
    const gewechselt = vorherTage.length === tage.length
      ? tage.filter((t, j) => !!vorherTage[j].gruen !== !!t.gruen) : [];
    const ambre = tage.filter((t) => !t.gruen);
    lu.pastillen = {
      vorher: (tageVorher || []).map((t) => `${t.text}${t.gruen ? " ✓" : ""}`),
      nachher: tage.map((t) => `${t.text}${t.gruen ? " ✓" : ""}`),
      gewechselt: gewechselt.map((t) => t.text),
      fensterDeckteAlleTage: true,
    };
    if (ambre.length) {
      return { statut: "FAIL", lu,
        grund: `la periode posee couvre TOUS les jours de la box (von « ${von.gewaehlt.text} » → bis « ${bis.gewaehlt.text} ») et ${ambre.length} jour(s) ne portent pourtant pas le haken LN : ${ambre.map((t) => t.text).join(", ")}` };
    }
    if (vorherTage.length !== tage.length) {
      return { statut: "FAIL", lu,
        grund: `la box portait ${vorherTage.length} pastille(s) de jour avant le geste et en porte ${tage.length} apres (${lu.pastillen.vorher.join(", ")} → ${lu.pastillen.nachher.join(", ")}) : la fenetre posee couvrait tous ses jours, aucun ne devait ni naitre ni disparaitre` };
    }
    if (tage.length && !gewechselt.length) {
      return { statut: "FAIL", lu,
        grund: `la Zuordnung manuelle a ete confirmee et AUCUNE pastille de jour n a change d etat (${lu.pastillen.vorher.join(", ")}) : l ecran n a rien pose` };
    }
    // 2. `typ:"manuell"` se lit dans la marque bleue de l en-tete — c est ce
    //    qui distingue ce geste du Vorschlag simplement accepte.
    if (!lu.nachher.manuellMarke) {
      return { statut: "FAIL", lu,
        grund: "la box est « Akzeptiert » mais son en-tete ne porte pas la marque bleue « manuell » : rien ne dit que la porte a ecrit `typ:\"manuell\"` (LnManagementView.jsx:686)" };
    }
    lu.beweisart = "la marque bleue « manuell » de l en-tete, les pastilles par jour qui basculent, et le Verlauf";
    const v = await verlaufPruefen(page, o, { muster: k.titel, ic: "🗓", stand });
    lu.verlauf = v;
    if (!v.ok) return { statut: "FAIL", lu, grund: `la Zuordnung manuelle ne se relit pas au Verlauf : ${v.grund}` };
    if (!SPUR.eigeneBoxen.includes(k.titel)) SPUR.eigeneBoxen.push(k.titel);
    return { statut: "PASS", lu };
  },

  // ----------------------------------------------------------
  //  S166 · Leistungsnachweise › Un LN sur PLUSIEURS chantiers
  //
  //  Fiche : le meme LN couvre plusieurs Baustellen — par PERIODE (§86,
  //  `boxenImZeitraum`) ou par A-NUMMER (§139, `boxenNachAnr`, « la cle
  //  universelle du chantier »). Les deux panneaux appellent la MEME porte,
  //  `zeitraumAlleZuordnen`, qui ecrit tous les rec de box en une passe et
  //  journalise `ln_zeitraum_alle` ou `ln_anr_zugeordnet`.
  //
  //  DEUX MODES, DEUX PASSAGES, ET UN SEUL VERDICT. Ce geste joue d abord la
  //  periode, puis l A-Nummer. Il suffit qu UN des deux aboutisse et se relise
  //  pour que l ancre soit tenue ; ce qui a empeche l autre est nomme dans
  //  `lu`, jamais tu.
  //
  //  UNE PORTEE NE S ELARGIT JAMAIS POUR OBTENIR UN VERT. Quand l A-Nummer
  //  bornee au Einsatzzeitraum ne couvrait aucune box, ce geste DECOCHAIT la
  //  borne « Nur im Einsatzzeitraum » et rejouait. L ecran passait alors a
  //  `lnAnrAnwenden(anrVal, null, null)` (LnManagementView.jsx:357), donc a
  //  `zeitraumAufAlleAnwenden(null, null, A)` sans bornes : `b.days[d].ln="X"`
  //  sur chaque jour couvert et un box rec `{typ:"manuell", bestaetigt:true}`
  //  ECRIT pour chaque box `vollGedeckt` (hooks.js:393-430) — des
  //  Baustellenboxen de la campagne que la recette n avait jamais ouvertes,
  //  dont le rec precedent (`typ:"vorschlag"`, une autre fenetre, un autre
  //  akteur) etait ecrase. Ce relachement est supprime : la borne reste
  //  posee, le mode n aboutit pas, et l infobulle de l ecran dit pourquoi.
  //
  //  ET LE GESTE NE S APPLIQUE QU A DES BOXES ENCORE « OHNE LN ». Les deux
  //  panneaux annoncent eux-memes leur portee — une pastille par chantier
  //  couvert. Avant de cliquer, on verifie que CHACUN de ces chantiers porte
  //  encore la pastille rouge « ohne LN » : une box deja servie verrait son
  //  box rec ecrase par la passe de masse, et ce lot n ecrase pas ce qu il
  //  n a pas pose. Si un seul chantier annonce est deja servi, le mode
  //  n aboutit pas et le nomme.
  //
  //  UN GESTE DE MASSE NE SE JUGE PAS SUR UN SEUL OBJET. Ce geste ne relisait
  //  que la box de depart : il rendait PASS en ayant touche cinq chantiers et
  //  relu un. On PHOTOGRAPHIE donc, avant le clic, l etat de TOUTES les cartes
  //  de l ecran (statut + pastilles par jour), et on exige APRES les deux
  //  moities de la preuve : chaque chantier ANNONCE a bascule, et chaque
  //  chantier NON annonce est identique a sa photo. Le compte entre
  //  parentheses du bouton vert (« ✓ Auf alle anwenden (n) »,
  //  LnManagementView.jsx:830) donne le nombre attendu, et se compare au
  //  nombre de cartes qui ont reellement change.
  // ----------------------------------------------------------
  "lnb-zeitraum-multi": async (page, o) => {
    const lu = { modi: {} };

    /** Un des deux panneaux de masse. `rang` = son rang parmi les `btn-mini`
     *  du panneau de Vorschlag (2 = Zeitraum, 3 = A-Nummer). */
    const modusSpielen = async (rang, art) => {
      const ziel = await vorschlagBoxSichern(page, o, { anker: `zeitraum-multi-${art}` });
      if (!ziel.ok) return { ok: false, grund: ziel.grund, refus: ziel.refus || null };
      const stand = await verlaufStand(page, o);
      const zurueck = await zuBoxen(page, o);
      if (!zurueck.ok) return { ok: false, grund: zurueck.grund };

      const etat = await kartenLesen(page);
      let i = etat.karten.findIndex((x) => x.titel === ziel.karte.titel && vorschlagRang(x) >= 0);
      if (i < 0) i = ziel.i;
      const k = etat.karten[i];
      const vorschlag = k ? vorschlagRang(k) : -1;
      if (!k || vorschlag < 0) return { ok: false, grund: "le panneau « Vorschlag Leistungszeitraum » a disparu entre la preparation et le geste" };
      await panelsSchliessen(page, i);

      const clic = await karteKlick(page, { i, pi: vorschlag, klasse: "btn-mini", rang });
      if (!clic.ok) return { ok: false, grund: `le bouton de rang ${rang} du panneau de Vorschlag n est pas cliquable : ${clic.grund}`, knoepfe: clic.knoepfe };
      const bild = art === "anr" ? "🔑" : "🗓";
      if (!clic.text.includes(bild)) {
        return { ok: false, geklickt: clic.text, knoepfe: clic.knoepfe,
          grund: `le bouton de rang ${rang} du panneau de Vorschlag n est pas celui attendu (« ${bild} ») : « ${clic.text} »` };
      }

      // Le panneau de masse est le seul a porter des pastilles de chantiers
      // couverts ET un bouton vert de validation.
      const auf = await bisWahr(async () => {
        const e = await kartenLesen(page);
        const kk = e.karten[i];
        if (!kk) return -1;
        return (kk.panel || []).findIndex((p, pi2) => pi2 !== vorschlag
          && p.knoepfe.some((b) => /btn-mini/.test(b.klasse) && /green/.test(b.klasse)) && p.knoepfe.length <= 3);
      }, (x) => x >= 0, 12, 300);
      if (!auf.ok) {
        const e = await kartenLesen(page);
        return { ok: false, geklickt: clic.text,
          panels: ((e.karten[i] || {}).panel || []).map((p) => ({ titel: p.titel, selects: p.selects, knoepfe: p.knoepfe.map((b) => b.text) })),
          grund: `le panneau de masse (« ${art} ») ne s ouvre pas apres le clic sur « ${clic.text} »` };
      }
      const pi = auf.wert;

      // ON NE TOUCHE PAS AUX DEUX LISTES Von/Bis, ET C EST VOULU. Le composant
      // les ouvre DEJA sur la periode de la box elle-meme (`alleStart` et
      // `anrStart` posent `box.vonD`/`box.bisD`). C est la fenetre la plus
      // etroite qui couvre encore quelque chose : la deplacer sur le premier
      // jour de la SEMAINE, qui n appartient pas forcement a cette box, rendrait
      // « 0 Baustelle », le bouton s eteindrait, et le geste mourrait sans
      // prouver quoi que ce soit. On LIT donc ce que l ecran propose, on ne le
      // reecrit pas.
      const gewaehlt = { modus: art };
      if (art === "anr") {
        // 24.09.2026 — l A-Nummer du MOYEU, choisie par son texte. La premiere
        // option de la liste pouvait etre une A-Nummer de la campagne : la
        // passe de masse aurait vise ses boxes.
        const liste = await panelSelect(page, { i, pi, rang: 0, text: HUB_ANR });
        if (!liste.ok) {
          return { ok: false, optionen: liste.optionen || null,
            grund: `le panneau « 🔑 LN nach A-Nummer zuordnen » n offre pas l A-Nummer du moyeu « ${HUB_ANR} » : ${liste.grund}. Precondition : le moyeu du lot einsatzleiter-2 pose « ${HUB_ANR} » sur le jeudi du Probekasten (voir sa mesure « be_el2_hub »)` };
        }
        gewaehlt.anr = liste.gewaehlt;
        gewaehlt.angebotene = (liste.optionen || []).map((x) => x.text).slice(0, 8);
        // « Nur im Einsatzzeitraum » borne l A-Nummer a la periode de la box :
        // une portee plus petite pour la meme preuve.
        const haken = await panelHaken(page, { i, pi, an: true });
        gewaehlt.imZeitraum = haken.ok ? haken.gesetzt : null;
      }
      await warten(600);

      /** Ce que le panneau ANNONCE qu il va toucher, avant le geste. */
      const annonceLesen = () => ev(page, ({ i, pi }) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const el = [...document.querySelectorAll(".ln-mgmt .ln-card")][i];
        const p = el ? [...el.querySelectorAll(".ln-panel")][pi] : null;
        if (!p) return null;
        const b = [...p.querySelectorAll("button.btn-mini")].find((x) => /green/.test(x.className));
        return {
          titel: n((p.querySelector(".ln-panel-t") || {}).innerText),
          // Audit lot 1 : les listes du panneau sont des JosanWahl ; leur
          // choix se lit sur le bouton.
          fenster: [...p.querySelectorAll("select, .jw-knopf")].map((s) => {
            if (s.tagName !== "SELECT") return n((s.querySelector(".jw-wert") || {}).innerText);
            const o2 = s.options[s.selectedIndex];
            return o2 ? n(o2.text) : "";
          }),
          // 24.09.2026 — textContent, pas innerText : `.wchip` porte
          // text-transform:uppercase (styles.js:261), et innerText rend le texte
          // TRANSFORME (« BE-EL2 PROBEKASTEN … »). Tour 4 : aucun nom annonce
          // ne se retrouvait plus parmi les cartes, et le geste concluait
          // « absent de l ecran ». textContent rend le nom tel qu il est ecrit.
          chantiers: [...p.querySelectorAll(".wchip")].map((c) => n(c.textContent)),
          knopf: b ? { text: n(b.innerText), zu: !!b.disabled, titel: n(b.getAttribute("title")) } : null,
        };
      }, { i, pi });

      const angekuendigt = await annonceLesen();
      if (!angekuendigt || !angekuendigt.knopf) return { ok: false, grund: "le panneau de masse ne porte pas son bouton vert de validation" };
      // UNE PORTEE NE S ELARGIT PAS POUR OBTENIR UN VERT. Une A-Nummer bornee
      // au Einsatzzeitraum peut ne couvrir aucune box : l ecran eteint alors
      // son bouton et le dit dans son infobulle. Ce geste retirait la borne et
      // rejouait — ce qui fait passer l ecran a `lnAnrAnwenden(anrVal,null,null)`
      // (LnManagementView.jsx:357) et ecrit un box rec sur chaque box
      // `vollGedeckt` de la semaine, en ecrasant le leur. On renonce au mode,
      // et on rend le mot de l ecran comme motif.
      if (angekuendigt.knopf.zu) {
        return { ok: false, angekuendigt, gewaehlt,
          grund: `le bouton « ${angekuendigt.knopf.text} » est eteint${angekuendigt.knopf.titel ? ` — l ecran dit : « ${angekuendigt.knopf.titel} »` : ""}`
            + (art === "anr" && gewaehlt.imZeitraum ? " · la borne « Nur im Einsatzzeitraum » reste posee : la retirer etendrait le geste a toutes les Baustellen portant cette A-Nummer, dont les box recs seraient ecrases" : "") };
      }
      // Les titres annonces : « 🛠 VT2609-B01 Frankfurt · 3 Tage » → le nom.
      // 24.09.2026 (tour 4) — EN CAPITALES. Les pastilles `.wchip` sont
      // peintes en capitales par la feuille de style, et `innerText` rend ce
      // qui est peint : le tour 4 a lu « BE-EL2 PROBEKASTEN 2026-10-07 », que
      // `x.titel === nom` ne retrouvait jamais sur la carte « BE-EL2
      // Probekasten 2026-10-07 » — d ou « absent de l ecran » et un FAIL
      // d instrument. Toute comparaison nom ↔ titre passe par `gleicherName`.
      const gleicherName = (a, b) => String(a || "").toLowerCase() === String(b || "").toLowerCase();
      const namen = (angekuendigt.chantiers || [])
        .map((t) => t.replace(/^🛠\s*/, "").split("·")[0].trim())
        .filter(Boolean);
      const angekuendigtVon = (titel) => namen.some((nom) => gleicherName(nom, titel));
      // UN GESTE DE MASSE NE PART QUE SUR NOS BOXES. « Ohne LN » ne suffit pas :
      // une box de la campagne sans LN recevrait un box rec
      // {typ:"manuell", bestaetigt:true} et le haken LN sur ses jours
      // (hooks.js#zeitraumAufAlleAnwenden) — une journee de VT2609 declaree
      // couverte par un Nachweis que personne n a fourni.
      const fremdAngekuendigt = [...new Set(namen)].filter((nom) => !nom.toUpperCase().includes(EIGENE_BOX));
      if (fremdAngekuendigt.length) {
        return { ok: false, angekuendigt, gewaehlt,
          grund: `la portee annoncee contient ${fremdAngekuendigt.length} chantier(s) qui ne sont pas des Kasten « ${EIGENE_BOX} » : ${fremdAngekuendigt.join(", ")}. La passe de masse y poserait un box rec confirme et le haken LN : ce lot n ecrit pas sur la campagne` };
      }
      // 24.09.2026 — ET PAS LES DEUX AUTRES KASTEN DU MOYEU. Le Zielkasten doit
      // rester SANS LN pour lnb-2 « lnb-box-neu-zuordnen », l Anforderungskasten
      // « ohne LN » pour « lnb-ln-anfordern » et teamleiter-ln-anfordern : une
      // passe de masse qui les couvrirait leur poserait un box rec confirme.
      const nichtProbe = [...new Set(namen)].filter((nom) => !istKasten(nom, PROBE_KASTEN));
      if (nichtProbe.length) {
        return { ok: false, angekuendigt, gewaehlt,
          grund: `la portee annoncee (${namen.length} chantier(s)) deborde du Probekasten : ${nichtProbe.join(" · ")}. La passe de masse y ecrirait un box rec {typ:"manuell"} — le geste n est pas joue` };
      }
      // Le compte que le bouton annonce entre parentheses : « ✓ Auf alle
      // anwenden (n) » (LnManagementView.jsx:830). C est le nombre de boxes
      // que la porte va toucher, dit par l ecran lui-meme.
      const angesagt = (() => {
        const m = String(angekuendigt.knopf.text || "").match(/\((\d+)\)\s*$/);
        return m ? Number(m[1]) : null;
      })();

      // LA PHOTO D AVANT, DE TOUTES LES CARTES — pas seulement des annoncees.
      // C est le seul controle qui distingue une attribution de masse correcte
      // d une attribution qui a ecrase ses voisines.
      const foto = await kartenLesen(page);
      const schluessel = (x) => `${x.titel}|${x.tag}`;
      const vorherAlle = new Map(foto.karten.map((x) => [schluessel(x), {
        titel: x.titel, tag: x.tag, status: x.status, ohneLn: x.ohneLn, ohneRe: x.ohneRe,
        tage: x.tage.map((t) => `${t.text}${t.gruen ? " ✓" : ""}`).join(" "),
      }]));

      // ON N ECRIT QUE SUR DES BOXES ENCORE « OHNE LN ». Une box deja servie
      // verrait son box rec ecrase par la passe de masse (hooks.js:417-423) :
      // ce lot n ecrase pas ce qu il n a pas pose.
      const schonBedient = [];
      for (const nom of [...new Set(namen)]) {
        const karten = foto.karten.filter((x) => gleicherName(x.titel, nom));
        if (!karten.length) { schonBedient.push(`${nom} (annonce par le panneau, absent de l ecran : son etat ne peut pas etre verifie)`); continue; }
        for (const x of karten) if (!x.ohneLn) schonBedient.push(`${nom} · ${x.tag} (« ${x.statusText || x.status} », deja servie)`);
      }
      const vorherStatus = [...vorherAlle.values()].filter((x) => angekuendigtVon(x.titel));
      if (schonBedient.length) {
        return { ok: false, angekuendigt, gewaehlt, vorher: vorherStatus,
          grund: `la portee annoncee (${namen.length} chantier(s)) contient ${schonBedient.length} box qui n est plus « ohne LN » : ${schonBedient.join(" · ")}. La passe de masse ecrirait un box rec {typ:"manuell", bestaetigt:true} par-dessus le leur, et ce lot n ecrase pas une Zuordnung qu il n a pas posee.` };
      }

      const anwenden = await karteKlick(page, { i, pi, klasse: "btn-mini" });
      if (!anwenden.ok) return { ok: false, angekuendigt, vorher: vorherStatus, grund: `le bouton de validation reste inatteignable : ${anwenden.grund}` };

      // LE FAIT SE LIT SUR TOUT L ECRAN. La box de depart est toujours dans la
      // portee : les jours que le panneau lui ANNONCE doivent porter le haken.
      // Mais c est la moitie de la preuve seulement — l autre moitie est que
      // les chantiers annonces aient bouge, et que les AUTRES n aient pas bouge
      // du tout.
      //
      // 24.09.2026 (tour 5, 02:14) — COMBIEN DE JOURS, C EST LE PANNEAU QUI LE
      // DIT, PAS LA BOX. Le geste exigeait « tous les jours de la box de depart
      // verts, et son Vorschlag disparu ». Or la porte ne coche que les jours
      // COUVERTS : par A-Nummer, ceux qui PORTENT l A-Nummer (`boxenNachAnr`,
      // ln/management.js ; hooks.js `zeitraumAufAlleAnwenden` : haken jour par
      // jour, box rec confirme seulement pour une box `vollGedeckt`). Le moyeu
      // ne pose « BE-EL2-A1 » que sur le JEUDI du Probekasten : le panneau
      // l annoncait lui-meme, « 🛠 BE-EL2 Probekasten 2026-10-07 · 1 Tage ⚠ »,
      // la porte a coche le jeudi (« DO ✓ »), laisse le vendredi (« FR LN? »),
      // toaste « LN per A-Nummer BE-EL2-A1 → 1 Baustellen ✓ » et trace « 🗓 LN
      // per A-Nummer zugeordnet » (BEWEIS-BE-lnb.jsonl, lnb-zeitraum-multi,
      // 24.09 02:14) — et le geste a rendu FAIL « ne porte pas le haken LN sur
      // tous ses jours en 180 s ». L application avait fait exactement ce que
      // son panneau promettait. On attend donc, sur la box de depart, AU MOINS
      // autant de jours verts de plus que le panneau lui en annonce ; et son
      // Vorschlag ne doit disparaitre que quand TOUS ses jours sont couverts.
      const tageAngesagt = (() => {
        const chip = (angekuendigt.chantiers || []).find((t) => gleicherName(t.replace(/^🛠\s*/, "").split("·")[0].trim(), k.titel));
        const m = chip ? /·\s*(\d+)\s/.exec(`${chip} `) : null;
        return m ? Number(m[1]) : null;
      })();
      const gruenVorher = (k.tage || []).filter((t) => t.gruen).length;
      const startGehalten = (s) => {
        if (!s || !s.tage.length) return false;
        const gruen = s.tage.filter((t) => t.gruen).length;
        const soll = tageAngesagt == null ? s.tage.length : Math.min(s.tage.length, gruenVorher + tageAngesagt);
        if (gruen < soll) return false;
        return gruen < s.tage.length || vorschlagRang(s) < 0;
      };
      const nach = await bisWahrOderFehler(page, async () => {
        const e = await kartenLesen(page);
        const start = e.karten.find((x) => x.titel === k.titel && x.tag === k.tag) || e.karten.find((x) => x.titel === k.titel) || null;
        const betroffen = e.karten.filter((x) => angekuendigtVon(x.titel));
        return { e, start, betroffen };
      }, (x) => startGehalten(x.start), 240, 900);
      const toasts = { kurz: nach.toasts, fehler: nach.fehler ? [{ text: nach.fehler }] : [] };
      const schreib = await schreibungenAbwarten(page, 120);
      const v = await verlaufPruefen(page, o, { ic: "🗓", stand });

      const res = {
        ok: false, art, ausgangsBox: k.titel,
        gewaehlt,
        angekuendigt: { titel: angekuendigt.titel, knopf: angekuendigt.knopf.text, fenster: angekuendigt.fenster,
          chantiers: angekuendigt.chantiers, angesagteAnzahl: angesagt,
          tage_der_startbox: tageAngesagt, gruen_vorher: gruenVorher },
        vorher: vorherStatus,
        nachher: nach.wert ? (nach.wert.betroffen || []).map((x) => ({ titel: x.titel, status: x.status, tage: x.tage })) : null,
        verlauf: v, toasts: toasts.kurz, schreibungen: schreib,
      };
      if (!namen.length) return { ...res, grund: "le panneau n annonce aucun chantier couvert : il n y a rien a appliquer" };
      if (!nach.ok) {
        const fehler = toasts.fehler[0] ? toasts.fehler[0].text : "";
        if (istMonatssperre(fehler)) return { ...res, monatssperre: true, grund: `la porte oppose la Monatssperre : « ${fehler} »` };
        return { ...res, grund: fehler ? `la porte a refuse : « ${fehler} »`
          : `la box de depart « ${k.titel} », annoncee dans la portee avec ${namen.length - 1} autre(s) chantier(s) et ${tageAngesagt == null ? "tous ses jours" : `${tageAngesagt} jour(s)`}, ne porte pas ce haken LN en 240 s (${gruenVorher} jour(s) vert(s) avant le geste)` };
      }

      // LA RELECTURE DES DEUX MOITIES.
      const nachAlle = new Map((nach.wert.e.karten || []).map((x) => [schluessel(x), {
        titel: x.titel, tag: x.tag, status: x.status, ohneLn: x.ohneLn, ohneRe: x.ohneRe,
        tage: x.tage.map((t) => `${t.text}${t.gruen ? " ✓" : ""}`).join(" "),
      }]));
      const anders = (a, b) => !a || !b || a.status !== b.status || a.tage !== b.tage || a.ohneLn !== b.ohneLn;
      const nichtAngesagt = [];
      const geaendert = [];
      for (const [key, alt] of vorherAlle) {
        const neu = nachAlle.get(key);
        if (!neu) { if (!angekuendigtVon(alt.titel)) nichtAngesagt.push(`${alt.titel} · ${alt.tag} : la carte a quitte l ecran`); continue; }
        if (!anders(alt, neu)) continue;
        geaendert.push({ titel: alt.titel, tag: alt.tag, vorher: `${alt.status} [${alt.tage}]`, nachher: `${neu.status} [${neu.tage}]` });
        if (!angekuendigtVon(alt.titel)) nichtAngesagt.push(`${alt.titel} · ${alt.tag} : « ${alt.status} [${alt.tage}] » → « ${neu.status} [${neu.tage}] »`);
      }
      const unberuehrt = [...new Set(namen)].filter((nom) => {
        const betroffen = [...vorherAlle.values()].filter((x) => gleicherName(x.titel, nom));
        return betroffen.length > 0 && betroffen.every((alt) => !anders(alt, nachAlle.get(`${alt.titel}|${alt.tag}`)));
      });
      res.wirkung = {
        angesagteAnzahl: angesagt, geaenderteKarten: geaendert.length, geaendert: geaendert.slice(0, 10),
        angekuendigtOhneWirkung: unberuehrt, nichtAngekuendigtVeraendert: nichtAngesagt,
      };
      if (nichtAngesagt.length) {
        return { ...res, grund: `${nichtAngesagt.length} carte(s) que le panneau n avait PAS annoncees ont change : ${nichtAngesagt.slice(0, 5).join(" · ")}. Un geste de masse qui deborde sa propre annonce a touche des chantiers que personne n avait ouverts.` };
      }
      if (unberuehrt.length) {
        return { ...res, grund: `${unberuehrt.length} chantier(s) annonce(s) dans la portee n ont pourtant rien change : ${unberuehrt.join(", ")}. Le panneau promet plus que la porte ne tient.` };
      }
      if (angesagt != null && geaendert.length !== angesagt) {
        return { ...res, grund: `le bouton annoncait « ${angekuendigt.knopf.text} » (${angesagt} chantier(s)) et ${geaendert.length} carte(s) ont change a l ecran : le compte de l ecran et l effet de la porte ne coincident pas` };
      }
      if (!v.ok) return { ...res, grund: `le geste de masse ne se relit pas au Verlauf : ${v.grund}` };
      // Les boxes que CE lot vient de servir : les seules qu il pourra rouvrir.
      // Le TITRE de la carte, pas le nom en capitales de la pastille :
      // `vorschlagBoxSichern` compare `SPUR.eigeneBoxen` a `k.titel`.
      for (const nom of new Set(namen)) {
        const t = (foto.karten.find((x) => gleicherName(x.titel, nom)) || {}).titel || nom;
        if (!SPUR.eigeneBoxen.includes(t)) SPUR.eigeneBoxen.push(t);
      }
      return { ...res, ok: true };
    };

    // Les deux modes se jouent TOUS LES DEUX, meme quand le premier a tenu :
    // l ancre nomme « par periode OU par A-Nummer », et les deux chemins
    // meritent d etre vus. Il suffit qu un des deux aboutisse pour la tenir.
    const zeitraum = await modusSpielen(2, "zeitraum");
    lu.modi.zeitraum = zeitraum;
    const anrRes = await modusSpielen(3, "anr");
    lu.modi.anr = anrRes;

    if (zeitraum.ok || (anrRes && anrRes.ok)) {
      lu.gehalten = zeitraum.ok && anrRes && anrRes.ok ? "beide Modi" : (zeitraum.ok ? "Zeitraum" : "A-Nummer");
      return { statut: "PASS", lu };
    }
    const zGrund = zeitraum.grund || "?";
    const aGrund = (anrRes && anrRes.grund) || "?";
    // UN MODE QUI N A PAS ETE JOUE N EST PAS UN MODE QUI A ECHOUE. Trois
    // empechements ne disent rien de l application : le panneau de Vorschlag
    // qui manque, le bouton que l ecran eteint lui-meme (il a alors dit
    // pourquoi dans son infobulle), et la portee que ce lot refuse parce
    // qu elle deborderait sur des boxes deja servies. Dans ces cas l ancre
    // n est pas tenue — elle n est pas contredite non plus.
    const nichtGespielt = (g) => /Vorschlag Leistungszeitraum|aucune Baustellenbox|est eteint|deja servie|Monatssperre|n annonce aucun chantier|ne sont pas des Kasten|deborde du Probekasten|A-Nummer du moyeu/.test(g);
    const beide = nichtGespielt(zGrund) && nichtGespielt(aGrund);
    return {
      statut: beide ? "BLOCKED" : "FAIL", lu,
      grund: `aucun des deux modes n a abouti — par periode : ${zGrund} · par A-Nummer : ${aGrund}`,
    };
  },
};
