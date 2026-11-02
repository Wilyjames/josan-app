// ============================================================
//  BLOC BE · lnb · lot 2 — 10 fonction(s) du document.
//
//  Chaque cle de GESTE est une ANCRE du document d Abbildung. La fonction
//  joue cette fonction-la a l ecran, RELIT ce qu elle vient de poser, et
//  rend { statut, lu, grund } : PASS seulement quand l ecran redit le fait,
//  FAIL quand il le contredit, BLOCKED quand l ecran n offre pas le geste.
//
//   S167  lnb-box-zuordnung-aufheben  Leistungsnachweise › Zuordnung zurücknehmen (Leistungszeitraum confirmé, retiré)
//   S167  lnb-box-neu-zuordnen  Leistungsnachweise › Réassignation d'une Baustellenbox à une AUTRE box
//   S167  lnb-ln-hochladen  Leistungsnachweise › Uploader lui-même un LN (3ᵉ source)
//   S167  lnb-als-erhalten  Leistungsnachweise › « per WhatsApp / analog erhalten »
//   S168  lnb-sakra-anschreiben  Leistungsnachweise › Écrire au Sakra / Relancer tous les manquants
//   S168  lnb-ln-anfordern  Leistungsnachweise › LN anfordern (réclamation formelle, avec suivi)
//   S168  lnb-datei-loeschen  Leistungsnachweise › 🗑 Datei löschen / Wiederherstellen (corbeille)
//   S169  lnb-klaerung-fragen  Klärung › Poser une question à l'Einsatzleitung
//   S169  lnb-klaerung-reponse-cloture  Klärung › Lire la réponse et clore par une décision
//   S169  lnb-sakra-kanal  Sakra-Kanal › Message de groupe / annonce épinglée
// ============================================================
//
//  UN SEUL ECRAN, NEUF ONGLETS, ET DEUX FAMILLES DE CARTES QU IL NE FAUT
//  JAMAIS CONFONDRE.
//
//  Les dix fonctions vivent dans `src/modules/ln/components/
//  LnManagementView.jsx`, atteint par le menu PLANUNG › « Leistungsnachweise »
//  (data-view « ln », src/legacy/App.jsx l.2059). La barre d onglets `.seg2`
//  (l.956-972) porte, dans cet ordre : « Ohne LN (Zeitraum) », « Nach Tag »,
//  « Präsenz », « Rechnungen », « Tankbelege », « Sakra-Kanal »,
//  « Sakra-Qualität », « Dateien », « Verlauf ».
//
//  DEUX CARTES PORTENT LA MEME CLASSE `.ln-card`, et ce sont deux objets
//  metier differents :
//   · `BoxCard` (l.646) ne se rend que sous « Ohne LN (Zeitraum) ». C est la
//     BAUSTELLENBOX — un Leistungszeitraum von→bis, un seul LN pour toute la
//     periode. Son `.ln-card-tag` commence par « 🗓 ».
//   · `EintragCard` (l.383) ne se rend que sous « Nach Tag ». C est le
//     BAUSTELLEN-TAG. Son `.ln-card-tag` est « Mo 05.10.26 ».
//  L onglet actif suffit donc a trancher, et ce lot ne lit jamais les deux
//  ensemble.
//
//  CE QUI A ETE LU DANS LE CODE, JAMAIS DEVINE :
//   · LnManagementView l.755-800 : une box « ohne LN » rend DEUX panneaux
//     EXCLUSIFS. Sans aucun depot (`boxHatUpload` faux, l.351) elle rend
//     « ⏳ Wartet auf den Leistungsnachweis des Sakra » avec TROIS portes :
//     « ⭐ Sakra anschreiben », « 📨 LN anfordern » (ou « Erneut erinnern »,
//     l.773-774, depuis 40508e75) et « 🗂 LN selbst hochladen ». Des qu un LN
//     est depose, elle rend « 🗓 Vorschlag Leistungszeitraum » avec sept
//     boutons, dont « ✓ Vorschlag akzeptieren », « 🗓 Manuell zuordnen »,
//     « 🗂 LN selbst hochladen » et le meme « 📨 LN anfordern ». Seuls les
//     boutons du SECOND panneau prouvent donc un depot ; « LN anfordern » ne
//     prouve rien, il est dans les deux. Le second tour (17.09) lisait un
//     depot sur sept boxes qui n offraient que les trois portes du premier
//     panneau, et quatre ancres rendaient BLOCKED « aucune box VIDE » devant
//     sept boxes vides : c etait la recette, pas l ecran.
//   · l.855-891 : une box DEJA zugeordnet (`!needsLn`) sort de la file de
//     travail et se range dans le `<details class="ln-done">` « Bereits
//     zugeordnete Boxen anzeigen » (l.986-989). C est la, et seulement la,
//     que vivent « ↔ Anderer Baustelle zuordnen » et « ↩ Zeitraum-Zuordnung
//     aufheben ». Un `<details>` ferme cache ses enfants : ce lot l ouvre
//     avant de lire, comme un homme le ferait.
//   · l.140-150 : les deux 🗑 de cet ecran passent par `dateiLoeschenFragen`,
//     donc par la boite de la maison (`frage`, gefahr, motif OBLIGATOIRE).
//     Un clic sur 🗑 ne fait RIEN tant que la boite n a pas ete remplie et
//     validee : mesurer le clic serait le dixieme faux vert.
//   · l.1075-1089 : le PAPIERKORB de l onglet « Dateien » — la seule fenetre
//     de l app sur la retention posee par `dateiLoeschen`. Il porte le nom du
//     fichier, le MOTIF entre guillemets bas, et l auteur. C est la relecture
//     exacte du geste, et elle survit au rechargement.
//   · l.578-629 : le fil de Klärung est rendu SUR la carte du jour, pour les
//     seules `klaerungenFuer(week.tag, bi, tag)`. Le champ « Finale
//     Entscheidung … » et le bouton « Abschließen » n apparaissent que sur un
//     fil `beantwortet`, ou sur un fil `abgeschlossen` qu on a d abord rouvert
//     par « ↩ Korrigieren » (l.606-608, reserve a `darfEntscheidungZurueck`).
//   · SakraKanal.jsx l.44-57 et 59-62 : le champ, l envoi par Ctrl/⌘+Entree,
//     et la bascule « 📌 » de l epinglage. Les annonces epinglees remontent
//     dans `.kanal-pins` (l.104-122) — c est la relecture de `pinnen`.
//   · managementRepository.js l.588-611 (`boxZuordnungAufheben` : role
//     habilite, motif obligatoire, mois clos, et refus explicite « Für diese
//     Baustelle ist kein Leistungszeitraum bestätigt »), l.621-641
//     (`boxNeuZuordnen`), l.648-663 (`lnHochladen`, quelle « ln_manager »),
//     l.667-676 (`alsErhalten`, st « whatsapp » → lu « akzeptiert »),
//     l.702-717 (`dateiLoeschen`) et l.721-736 (`dateiWiederherstellen`).
//   · roles.js l.126-134 : `lnEntscheider` rend `["master","chefin","lnb"]`
//     par defaut — le compte de ce lauf a donc le droit des reprises.
//
//  LE MONDE AU MOMENT DU LAUF (`src/__tests__/vt2609/welt/datensatz.json`,
//  jamais recopie en dur). L horloge est au 07.10.2026 ; la semaine affichee
//  est celle du 05 au 11.10. Elle porte huit jours de Schicht : B01 le 05.10,
//  puis B02, B03, B04, B05, B06 et B07 le 06.10. Sept Baustellenboxen, donc,
//  et aucune Schicht le 07.10 lui-meme. Ce lot repartit ses ancres sur des
//  Baustellen DIFFERENTES pour qu aucune n abime la precondition d une autre,
//  mais il ne se fie a aucune : chaque ancre RELIT l ecran et prend ce qui s y
//  trouve, la Baustelle preferee d abord, une autre ensuite, et rend BLOCKED
//  en nommant ce qui manque plutot que de fabriquer un vert.
//
//  CE QU AUCUNE ANCRE DE CE LOT N A LE DROIT DE FAIRE, ET LA PORTE QUI
//  L EN EMPECHE. `managementRepository.lnHochladen` (l.648-698) ecrit un rec
//  NEUF a la cle : il ne fusionne rien. Depuis le 17.09 la piece remplacee
//  part au `dateiPapierkorb` du rec et `ersetzt` en garde le statut et le
//  Sakra (l.667-690) — mais le Nachweis de la campagne cesse d etre CELUI de
//  la box, sa Prüfung est perdue, et rien ne le remet a l ecran. Le meme
//  trou, sans corbeille, existe dans `boxNeuZuordnen` (l.621-641 :
//  `neu[zielBoxKey] = moved`, sans regarder ce qui s y trouvait). La regle du
//  17.09 est donc sans exception : NE JAMAIS TOUCHER UNE BOX DE LA CAMPAGNE
//  QUI PORTE DEJA UN LN. Les ancres qui deposent, et celle qui deplace, ne
//  travaillent que sur des boxes dont l ecran prouve qu elles ne portent
//  aucun depot (`boxOhneDepot`) — ou dont l onglet « Dateien » prouve que le
//  seul depot est le TEMOIN DE CE LOT (`eigeneBox`, plus bas) ; le garde-fou
//  est repose une seconde fois DANS `lnHochladenAufBox`, pour qu aucun
//  appelant futur ne puisse le contourner. Quand il ne reste aucune box
//  libre, l ancre rend BLOCKED en nommant la precondition et le lot qui la
//  pose : un BLOCKED honnete vaut infiniment mieux qu un vert paye par un
//  Leistungsnachweis de la campagne detruit.
//
//  LA BOX VIDE QUE CES GESTES ATTENDENT, ET QUI LA POSE. La campagne porte un
//  LN sur chacune de ses boxes. Le lot `einsatzleiter-2`, joue AVANT lnb dans
//  le balayage, pose un Kasten « BE-EL2 Probekasten 2026-10-07 » le JEUDI
//  08.10 (semaine du 05 au 11.10, donc APRES le jour du geste) avec des hommes
//  du monde, un horaire, et SANS LN. `lnBaustellenboxen` (management.js
//  l.390-397) fait une box de tout bloc qui porte un horaire, sans regarder
//  la date : cette box est dans la liste « Ohne LN (Zeitraum) » de la semaine
//  du geste, et c est elle que les ancres de depot cherchent D ABORD
//  (`depotBoxWaehlen`). Elle n a ni A-Nummer ni jumelle : le depot ne se
//  propage a rien. Le temoin qu on y pose porte le prefixe du lot
//  (`vt2609-be-lnb-`, BE-LNB), et c est ce prefixe, lu dans l onglet
//  « Dateien » (le seul endroit ou l ecran rend le NOM du fichier), qui
//  permet a une ancre suivante — ou a un rejeu — de reconnaitre SON temoin
//  d hier et de le reprendre au lieu d exiger une seconde box vide.
//
//  CE QUE CE LOT LAISSE DERRIERE LUI, ET QUI EST DIT AU PUPITRE. Chaque ancre
//  qui touche le monde le REPETE dans `lu.welt_veraendert` : la liste
//  ci-dessous est ce que le pupitre doit attendre, le champ est ce qui a
//  vraiment eu lieu.
//   · des Leistungsnachweise temoins deposes par le LN-Management lui-meme
//     (fichiers `vt2609-be-lnb-*.png`, un pixel) sur des Baustellenboxen SANS
//     depot : c est l objet meme de l ancre `lnb-ln-hochladen`, et la
//     precondition des trois ancres qui exigent un depot ;
//   · CE DEPOT PEUT SE PROPAGER. `lnSelbstHochladen` (hooks.js l.616-650)
//     appelle `gleicheBaustellenLnRec` : toutes les Baustellenboxen de MEME
//     nom et MEME A-Nummer dont les jours tombent dans le von→bis recoivent le
//     MEME rec, toutes semaines confondues, par le meme `lnHochladen`
//     remplacant. L ecran ne dit le rayon qu APRES coup, dans le toast
//     (« → N Baustellen »). Aucune des quatre ancres ne peut donc le borner
//     d avance : elles LISENT ce toast, en tirent N, et quand N > 1 elles
//     nomment les boxes soeurs dans `lu.welt_veraendert` au lieu de rendre un
//     PASS muet ;
//   · un Leistungszeitraum DEPLACE d une box vers une autre
//     (`lnb-box-neu-zuordnen`). Depuis le 17.09 le rec deplace est celui que
//     l ancre vient de fabriquer, et la cible est une box dont l ecran prouve
//     qu elle ne portait rien ; le document decrit un aller simple et le lot ne
//     le remet pas ;
//   · une Schicht de la campagne marquee « LN per WhatsApp erhalten »
//     (`lnb-als-erhalten`). Ce geste NE PEUT PAS se jouer sur un objet
//     fabrique : la fiche le pose sur un Baustellen-Tag trouve. Il ecrit
//     st:"whatsapp", pose le haken LN, inscrit le LN-Management comme
//     `pruefer`, previent le Sakra, rend la journee facturable et deplace la
//     statistique Sakra-Qualität. AUCUN ecran ne le defait. Il est joue, et il
//     est DECLARE ;
//   · une decision finale ECRITE sur un fil de Klärung de la campagne
//     (`lnb-klaerung-reponse-cloture`). La fiche decrit une decision metier
//     posee au nom du LN-Management sur un fil que l Einsatzleitung a repondu ;
//     ce profil ne peut pas fabriquer cette reponse. L ancre ne ROUVRE JAMAIS
//     un fil deja clos — ce chemin, que « ↩ Korrigieren » rendait possible,
//     ecrasait la decision d un autre ; il a ete retire le 17.09 ;
//   · une reclamation de LN ouverte (`lnb-ln-anfordern`) et une Klärung
//     ouverte adressee a l Einsatzleitung (`lnb-klaerung-fragen`) ;
//   · un message epingle au Sakra-Kanal (`lnb-sakra-kanal`) ;
//   · des messages de relance dans les fils de chat des Sakras
//     (`lnb-sakra-anschreiben`, dont la relance groupee, qui ecrit a TOUTE la
//     liste ouverte de l ecran, pas seulement a la Baustelle choisie).
//  AUCUN FICHIER TROUVE N EST MIS A LA CORBEILLE : `lnb-datei-loeschen` ne
//  jette que le temoin prefixe `vt2609-be-lnb-` que ce lot a lui-meme depose,
//  et le REPREND par « ↩ Wiederherstellen » dans la meme ancre. Si la reprise
//  echoue, le temoin RESTE a la corbeille et l ancre le dit en toutes lettres
//  au lieu de pretendre que la maison a retrouve son etat.
//
//  UN CLIC N EST JAMAIS UNE PREUVE. Chaque ancre relit apres coup : la
//  pastille de la carte (jamais le libelle d un bouton qui PROPOSE l acte),
//  la ligne dans la liste, le motif dans la corbeille, la ligne du Verlauf,
//  la bulle du canal. Et, la ou l ecrit doit avoir atteint le serveur, elle
//  attend la fin des ecritures puis RECHARGE la page avant de conclure.
// ============================================================
import { mkdirSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { warten, schreibungenAbwarten, baustelleName } from "../_vt2609-kampagne.mjs";
import { toastsHorchen, toastsHolen } from "../_rz-el-gemeinsam.mjs";
import { naviZu } from "../_a9-navi.mjs";
import { waehlen, wahlOptionenLesen, wocheLesen as hwWocheLesen } from "../_hauswahl.mjs";
// 24.09.2026 — LES BOXES DE LA FAMILLE lnb (tour 6c : ln-hochladen,
// als-erhalten, box-zuordnung-aufheben et box-neu-zuordnen BLOCKED « il manque
// une Baustellenbox ohne LN sans depot etranger »). Chacune de ces ancres a
// desormais SA box, « BE-EL2 LNB-<role> <jour> », posee neuve a chaque tour par
// le semoir SAAT « lnb-boxen » d einsatzleiter-2 (contrat : _lnb-boxen.mjs) ;
// box-neu-zuordnen en a deux (depart et arrivee). Les autres ancres du lot ne
// prennent JAMAIS une box de la famille (`karteWaehlen`, `istLnbKasten`).
import { LNB_ROLLE, istLnbKasten, lnbTitel, lnbVoraussetzung } from "./_lnb-boxen.mjs";

// ------------------------------------------------------------
//  LE MONDE, LU DANS LE SOL — jamais recopie en dur.
// ------------------------------------------------------------
/** Le jour du lauf BE, et donc la semaine que l ecran doit afficher. */
const TAG = "2026-10-07";
/** Le repli : la semaine precedente porte les Schichten du 29.09 au 04.10.
 *  On n y descend que si la semaine du lauf n offre rien du tout, et on le
 *  DIT dans `lu` — une preuve prise ailleurs n est pas la meme preuve. */
const TAGE_KANDIDATEN = [TAG, "2026-09-30"];

/** LE KASTEN DU LOT VOISIN, ET LE LOT QUI LE POSE. `einsatzleiter-2` (joue
 *  avant lnb) pose « BE-EL2 Probekasten <jour du geste> » le jeudi 08.10, sans
 *  LN : c est la box vide que les ancres de depot cherchent d abord, et celle
 *  que les autres ancres preferent pour ne pas ecrire sur un objet de la
 *  campagne quand elles ont le choix. Le titre se reconnait par son prefixe. */
const EIGENE_BOX = "BE-EL2";
const EL2_KASTEN = `BE-EL2 Probekasten ${TAG}`;
/** 24.09.2026 — LES KASTEN BE-EL2 ONT CHACUN UN ROLE. `includes(EIGENE_BOX)`
 *  reste la garde « objet de la suite BE, pas de la campagne » ; il ne choisit
 *  plus. Le lot des chaines pose, a cote du Probekasten, un « Zielkasten »
 *  (cible d un deplacement : doit rester SANS depot) et un
 *  « Anforderungskasten » (la box reclamee : doit rester « ohne LN »).
 *  `depotBoxWaehlen` preferant une box VIDE a notre temoin, et
 *  `karteWaehlen` prenant « la premiere carte BE-EL2 », le depot et le
 *  « per WhatsApp erhalten » auraient consomme ces deux boxes avant les
 *  ancres qui les attendent. Titres compares sans pictogramme ni casse. */
const PROBE_KASTEN = "BE-EL2 Probekasten";
const ZIEL_KASTEN = "BE-EL2 Zielkasten";
const ANFORDERUNGS_KASTEN = "BE-EL2 Anforderungskasten";
const istKasten = (titel, name) => String(titel || "").replace(/^[^\p{L}\p{N}]+/u, "").replace(/\s+/g, " ").trim()
  .toLowerCase().startsWith(name.toLowerCase());
const EL2_LOT = "einsatzleiter-2";
/** La precondition que les ancres de depot nomment quand elle manque. */
const VORAUSSETZUNG_LEERE_BOX = "il manque une Baustellenbox « ohne LN » sans depot etranger dans la semaine du geste "
  + "(05.10-11.10, jours APRES le 07.10 compris). Cette precondition est posee par le lot "
  + `${EL2_LOT}, joue AVANT lnb : le Kasten « ${EL2_KASTEN} », jeudi 08.10, avec des hommes du monde et sans LN. `
  + "Le lot ne depose jamais sur une box de la campagne qui porte deja un LN";

/** La Baustelle preferee de chaque ancre. Aucune n est obligatoire : c est un
 *  ordre de preference qui evite que deux ancres du meme lauf se disputent la
 *  meme carte. `baustelleName` lit le nom d affichage dans le datensatz.
 *  Depuis le 17.09 le Kasten BE-EL2 passe AVANT cette preference partout ou
 *  la carte se choisit (`karteWaehlen`, `depotBoxWaehlen`). */
const BEVORZUGT = {
  aufheben: "B07",
  neuZuordnen: "B03",
  neuZuordnenZiel: "B02",
  hochladen: "B06",
  erhalten: "B05",
  anschreiben: "B01",
  anfordern: "B04",
  datei: "B06",
  klaerung: "B02",
};
const bName = (k) => baustelleName(k);

// ------------------------------------------------------------
//  LE FICHIER TEMOIN — un PNG d un pixel, ecrit dans `scripts/v10/tmp/`.
//  L app le reconnait et l annonce comme une image de remplacement : c est
//  justement ce qui rend le depot LISIBLE a l ecran. `prepFile` (lib/files.js
//  l.13) le passe par `compressImage` puisque son type commence par « image/ ».
// ------------------------------------------------------------
const ICI = dirname(fileURLToPath(import.meta.url));
const TMP = resolve(ICI, "..", "..", "..", "tmp");
const PNG_1PX = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
  "base64");
const PRAEFIX = "vt2609-be-lnb-";
function temoinSchreiben(name) {
  mkdirSync(TMP, { recursive: true });
  const p = join(TMP, name);
  writeFileSync(p, PNG_1PX);
  return p;
}

// ------------------------------------------------------------
//  LES OUTILS DE BASE
// ------------------------------------------------------------
const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
/** Les pastilles `.wchip` sont mises en CAPITALES par la feuille de style
 *  (styles.js l.261) et `innerText` rend le texte TEL QU IL EST PEINT : « ✓
 *  Akzeptiert » se lit « ✓ AKZEPTIERT ». Toute comparaison de pastille passe
 *  donc par ici. */
const bas = (s) => n(s).toLowerCase();
/** LE TITRE D UNE CARTE PORTE UN PICTOGRAMME EN TETE, LE VERLAUF NON. La
 *  carte rend « 🛠 VT2609-B01 Frankfurt » (LnManagementView l.433 et l.715) ;
 *  la ligne du Verlauf rend `details.baustelle` NU (l.1197) ; l onglet
 *  « Dateien » rend `e.title` nu lui aussi (l.1116). Chercher le titre de la
 *  carte dans le Verlauf ne trouvait donc JAMAIS rien : « 0 avant, 0 apres »
 *  sur un geste parfaitement trace (second tour, lnb-sakra-anschreiben, la
 *  ligne « Sakra angeschrieben · VT2609-B01 Frankfurt » etait sous les yeux
 *  de la recette). Toute comparaison titre ↔ Verlauf ↔ Dateien passe par ici.
 *  Une chaine faite du seul pictogramme (« → ») est rendue telle quelle. */
const ohneBild = (t) => { const s = n(t); const r = s.replace(/^[^\p{L}\p{N}]+/u, ""); return r || s; };
/** Une marque unique par lauf : elle distingue CE qu on vient d ecrire de ce
 *  que quatorze jours de campagne ont depose avant nous.
 *
 *  L HEURE EST EN TETE, ET CE N EST PAS UN DETAIL. Elle etait en queue, et
 *  toutes les relectures comparaient sur `texte.slice(0, 40)` : un message ou
 *  une annonce laisses par un lauf PRECEDENT de ce meme lot satisfaisaient
 *  chaque test, et le lauf suivant pouvait echouer a ecrire en rendant PASS.
 *  En tete, les quarante premiers caracteres portent la seule chose qui
 *  distingue ce lauf-ci. Les relectures, elles, comparent desormais la chaine
 *  ENTIERE partout ou la lecture n est pas tronquee. */
const marke = (was) => `VT2609-BE-LNB ${new Date().toISOString().slice(11, 19)} ${was}`;

/** Ce que ce geste a change dans le monde, dit au pupitre et non enfoui dans
 *  le detail d une mesure. L en-tete annonce la liste, ce champ dit ce qui a
 *  vraiment eu lieu. */
function weltNotiz(lu, satz) {
  if (!Array.isArray(lu.welt_veraendert)) lu.welt_veraendert = [];
  lu.welt_veraendert.push(satz);
  return lu.welt_veraendert;
}

/** Recharge, mais seulement APRES que la page a fini d ecrire (REZEPTE §7.16).
 *  C est ce rechargement qui fait la difference entre « React affiche » et
 *  « le serveur a garde » (doctrine B). */
async function neuLaden(page) {
  // 17.09.2026 — SOUS LE BALAYAGE, HUIT PROFILS ECRIVENT EN MEME TEMPS. Le
  // magasin serialise par cle (storage.js l.1233-1240) et chaque commande
  // enchaine Verlauf (state:eventlog) et cloches : une commande met une a
  // trois minutes a rendre la main, et un rechargement pendant ce temps TUE
  // la file — le fait n est jamais ecrit, et l ecran est accuse a tort. Deux
  // minutes, comme les autres lots ; et l appelant lit `schreibungen.ok`
  // avant de juger un Verlauf muet.
  const schreibungen = await schreibungenAbwarten(page, 120);
  await page.reload({ waitUntil: "networkidle2" });
  for (let i = 0; i < 80; i++) {
    const da = await page.evaluate(() => !!document.querySelector(".side-nav"));
    if (da) { await toastsHorchen(page); return { ok: true, schreibungen }; }
    await warten(500);
  }
  return { ok: false, grund: "aucune barre laterale apres le rechargement", schreibungen };
}

/** LA REPONSE DE LA PORTE, ATTENDUE PAR ELEMENT, AVANT TOUTE RELECTURE.
 *  Sous le balayage, une commande met une a trois minutes a rendre la main
 *  (file du magasin, Verlauf, cloches). Les vues de cet ecran n emettent leur
 *  toast qu APRES `await logEreignis(...)` (hooks.js l.672-675, l.702-705,
 *  l.657-660) : le toast de succes est donc la preuve que le Verlauf est
 *  ecrit, et un toast « err »/« warn » est un refus, cite mot pour mot. On
 *  guette les deux dans la MEME boucle, jusqu a `sekunden`, et on rend TOUT
 *  ce qui a ete attrape. Une attente a duree fixe de 2,5 s, comme avant,
 *  lisait un ecran qui n avait pas encore repondu — puis rechargeait
 *  par-dessus l ecriture. */
async function porteAbwarten(page, { erfolg, sekunden = 180 } = {}) {
  const t0 = Date.now();
  const alle = [];
  for (;;) {
    let neu = [];
    try { neu = await toastsHolen(page); } catch { neu = []; }
    for (const t of neu) if (t && t.text) alle.push(t);
    const treffer = erfolg ? alle.find((t) => erfolg.test(t.text)) : null;
    const fehler = alle.find((t) => /^(err|warn)$/.test(t.typ) && !(erfolg && erfolg.test(t.text)));
    if (treffer || fehler) {
      // Une courte fenetre au second toast : la maison en emet parfois deux.
      await warten(400);
      try { for (const t of await toastsHolen(page)) if (t && t.text) alle.push(t); } catch { /* rien */ }
      return { ok: !!treffer, treffer: treffer || null, fehler: fehler || null,
        toasts: alle, gewartet_s: Math.round((Date.now() - t0) / 100) / 10 };
    }
    if (Date.now() - t0 > sekunden * 1000) {
      return { ok: false, treffer: null, fehler: null, toasts: alle, ausgelaufen: true,
        gewartet_s: Math.round((Date.now() - t0) / 100) / 10 };
    }
    await warten(400);
  }
}

/** L ecran « Leistungsnachweise », atteint et MESURE actif.
 *
 *  `naviZu` tranche sur le LIBELLE de l entree active, et ce libelle est
 *  traduit (un poste laisse en francais rendrait ok=false sur un ecran
 *  parfaitement atteint). On se fie donc a `data-view`, le seul nom UNIQUE du
 *  menu, qu aucune langue ne touche. */
async function zumLnSchirm(page, o) {
  const nav = await naviZu(page, o, "PLANUNG", "Leistungsnachweise", { vue: "ln" });
  for (let i = 0; i < 45; i++) {
    const aktiv = await page.evaluate(() =>
      !!document.querySelector('.side-grp-items button[data-view="ln"].on')
      || !!document.querySelector(".ln-mgmt"));
    if (aktiv) { await warten(900); await toastsHorchen(page); return { ok: true, navi: nav.ok, aktiv: nav.aktiv }; }
    await warten(400);
  }
  return { ok: false,
    grund: "l ecran « Leistungsnachweise » (menu PLANUNG, data-view « ln ») n est pas actif apres 18 s : "
      + ((nav && nav.grund) || `entree active « ${nav && nav.aktiv} »`) };
}

/** Bascule sur un onglet `.seg2` par son libelle. Le badge de compte
 *  (`.seg-badge`) entre dans `innerText` — « Ohne LN (Zeitraum) 3 » : on le
 *  retire en queue avant de comparer, comme le fait `naviZu` pour le menu.
 *
 *  L ONGLET EST MESURE, PAS SEULEMENT CLIQUE. L etat `on` etait lu dans LE
 *  MEME bloc synchrone que le clic — donc toujours l etat d AVANT — puis jete.
 *  L onglet etait tenu pour atteint sur la seule foi du clic, et tout le lot
 *  repose sur lui : les deux familles de cartes portent la MEME classe
 *  `.ln-card`, et seul l onglet actif les distingue. Une bascule qui n aurait
 *  pas pris faisait rendre BLOCKED aux dix ancres en accusant l application
 *  pour un defaut d instrument. On relit donc `.seg2 button.on` APRES le
 *  re-rendu, et on exige que ce soit bien celui qu on visait. */
async function reiter(page, label) {
  const r = await page.evaluate((lab) => {
    const nn = (s) => String(s || "").replace(/\s+/g, " ").trim();
    // 17.09.2026 — LE BADGE EST COLLE AU LIBELLE, SANS ESPACE. Mesure du
    // premier tour des 469 : l ecran offrait « Ohne LN (Zeitraum)52 » et
    // « Rechnungen52 », et cette fonction ne retirait le compteur que s il
    // etait precede d un espace (\s+). Cinq fonctions du lot sont sorties
    // BLOCKED « aucun onglet » alors que l onglet etait sous leurs yeux : la
    // forme connue « un format qui ne colle pas se lit comme une absence ».
    // Aucun libelle d onglet de cet ecran ne finit par un chiffre, donc les
    // chiffres de queue sont TOUJOURS le badge, avec ou sans espace.
    const ohneBadge = (s) => nn(s).replace(/\s*\d+$/, "");
    const b = [...document.querySelectorAll(".seg2 button")]
      .find((x) => ohneBadge(x.innerText) === nn(lab));
    if (!b) {
      return { ok: false, angeboten: [...document.querySelectorAll(".seg2 button")].map((x) => nn(x.innerText)) };
    }
    b.scrollIntoView({ block: "center", behavior: "instant" });
    b.click();
    return { ok: true };
  }, label);
  if (!r.ok) {
    return { ok: false,
      grund: `aucun onglet « ${label} » dans la barre .seg2 (offerts : ${(r.angeboten || []).join(" · ")})`
        + " — si les libelles lus ne sont pas allemands, c est la langue du compte qui parle, pas l ecran",
      angeboten: r.angeboten || [] };
  }
  let aktiv = null;
  for (let i = 0; i < 24; i++) {
    await warten(400);
    aktiv = await page.evaluate(() => {
      const nn = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const on = document.querySelector(".seg2 button.on");
      // 17.09.2026 — meme badge colle sans espace que dans `ohneBadge` : \s*.
      return on ? nn(on.innerText).replace(/\s*\d+$/, "") : null;
    });
    if (aktiv && aktiv === n(label)) { await warten(800); return { ok: true, aktiv }; }
  }
  return { ok: false, aktiv,
    grund: `l onglet « ${label} » a ete clique mais « ${aktiv || "aucun"} » reste actif apres 9 s : `
      + "les cartes lues seraient celles d une AUTRE famille (BoxCard vs EintragCard, meme classe .ln-card)" };
}

/** Le selecteur de semaine, amene sur la semaine qui couvre `tagISO`. Le
 *  libelle est LU (« KW NN · DD.MM-DD.MM.YY »), jamais devine. Meme geste que
 *  `rz-lnb-ln` et `rz-lnb-rechnung` — duplique a dessein, chaque recette de
 *  campagne reste autonome (REZEPTE §4.6). */
/** …et le selecteur est vise par sa STRUCTURE, pas par son nom.
 *  `aria-label={tt("Woche wählen")}` (App.jsx l.2028) est TRADUIT : sous un
 *  compte francais, anglais, turc ou polonais le selecteur n etait pas trouve
 *  et les DIX ancres rendaient BLOCKED sur un ecran parfaitement sain. La
 *  classe `wp` du conteneur (l.2025), elle, n est traduite par rien : le
 *  premier bouton y est « semaine precedente », le dernier « semaine
 *  suivante », et le `<select>` est entre les deux.
 *  Le libelle, lui, vient de `toLocaleDateString(activeLocale())`
 *  (lib/dates.js l.42) : « 05.10-11.10.26 » en allemand, « 05/10-11/10/26 »
 *  en francais. On accepte les deux separateurs, et quand rien ne se lit on
 *  REND LES LIBELLES pour que le rapport nomme la langue au lieu d accuser
 *  l ecran. */
async function wocheSetzen(page, tagISO) {
  const ziel = new Date(tagISO + "T12:00:00");
  for (let essai = 0; essai < 12; essai++) {
    let info = await page.evaluate(() => {
      const nn = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const wp = document.querySelector(".wp");
      const sel = (wp && wp.querySelector("select"))
        || document.querySelector('select[aria-label="Woche wählen"]');
      if (!sel) return wp && wp.querySelector(".jw-knopf") ? { hauswahl: true } : null;
      const opt = sel.options[sel.selectedIndex];
      return { texte: nn(opt ? opt.text : ""), index: sel.selectedIndex, total: sel.options.length,
        alle: [...sel.options].map((o) => nn(o.text)) };
    });
    // AUDIT DU 08.10.2026 (lot 1) : le selecteur de semaine est une JosanWahl
    // (App.jsx l.3342) ; le libelle, le rang et la liste se lisent par
    // wocheLesen (_hauswahl). Les chevrons restent le premier et le dernier
    // bouton de `.wp` (celui de la liste est au milieu).
    if (info && info.hauswahl) {
      const w = await hwWocheLesen(page);
      info = w.da ? { texte: w.aktuell, index: w.gewaehlt == null ? -1 : w.gewaehlt, total: w.optionen.length,
        alle: w.optionen.map((x) => x.text) } : null;
    }
    if (!info) {
      return { ok: false,
        grund: "aucun selecteur de semaine dans le bandeau `.wp` de l ecran (App.jsx l.2025-2032)" };
    }
    const m = info.texte.match(/(\d{2})[./](\d{2})\s*[-–]\s*(\d{2})[./](\d{2})[./](\d{2})/);
    if (!m) {
      return { ok: false, libellen: info.alle,
        grund: `libelle de semaine illisible : « ${info.texte} » — le format vient de la LOCALE du compte `
          + `(lib/dates.js l.42) ; libelles offerts : ${(info.alle || []).slice(0, 6).join(" · ")}` };
    }
    const [, jd, jm, ed, em, ey] = m;
    const jahrEnde = 2000 + Number(ey);
    const ende = new Date(jahrEnde, Number(em) - 1, Number(ed), 12);
    const anfang = new Date(Number(jm) > Number(em) ? jahrEnde - 1 : jahrEnde, Number(jm) - 1, Number(jd), 12);
    if (ziel >= anfang && ziel <= ende) return { ok: true, woche: info.texte, essais: essai };
    const vorwaerts = ziel > ende;
    if (vorwaerts && info.index >= info.total - 1) return { ok: false, grund: `derniere semaine (${info.texte}) encore avant ${tagISO}` };
    if (!vorwaerts && info.index <= 0) return { ok: false, grund: `premiere semaine (${info.texte}) encore apres ${tagISO}` };
    const geklickt = await page.evaluate((v) => {
      const wp = document.querySelector(".wp");
      const bs = wp ? [...wp.querySelectorAll("button")] : [];
      const b = (v ? bs[bs.length - 1] : bs[0])
        || document.querySelector(`button[aria-label="${v ? "Nächste Woche" : "Vorherige Woche"}"]`);
      if (!b || b.disabled) return false;
      b.click(); return true;
    }, vorwaerts);
    if (!geklickt) {
      return { ok: false,
        grund: `la fleche « semaine ${vorwaerts ? "suivante" : "precedente"} » du bandeau .wp est absente ou fermee` };
    }
    await warten(1100);
  }
  return { ok: false, grund: "douze essais sans converger sur la bonne semaine" };
}

/** Le prealable commun : l ecran, la semaine, l onglet. */
async function aufstellen(page, o, { reiterName, tagISO = TAG }) {
  const schirm = await zumLnSchirm(page, o);
  if (!schirm.ok) return { ok: false, grund: schirm.grund, schirm };
  const woche = await wocheSetzen(page, tagISO);
  if (!woche.ok) return { ok: false, grund: `semaine du ${tagISO} inatteignable — ${woche.grund}`, schirm, woche };
  const r = await reiter(page, reiterName);
  if (!r.ok) return { ok: false, grund: r.grund, schirm, woche };
  return { ok: true, schirm, woche, reiter: reiterName, tag: tagISO };
}

/** Ouvre le repli « Bereits zugeordnete Boxen anzeigen ». Un `<details>` ferme
 *  ne rend pas ses enfants a la mesure : c est le geste qu un homme fait
 *  avant de voir les boxes deja attribuees. */
const zugeordneteZeigen = (page) => page.evaluate(() => {
  const l = [...document.querySelectorAll("details.ln-done")];
  l.forEach((d) => { d.open = true; });
  return l.length;
});

// ------------------------------------------------------------
//  LA LECTURE DES CARTES
// ------------------------------------------------------------
/** Toutes les cartes `.ln-card` de l onglet courant, avec ce qui tranche :
 *  le titre, la periode ou le jour, les pastilles (en minuscules), les
 *  boutons offerts et leur etat, et le texte complet borne. */
const kartenLesen = (page) => page.evaluate(() => {
  const nn = (s) => String(s || "").replace(/\s+/g, " ").trim();
  return [...document.querySelectorAll(".ln-card")].map((c, i) => {
    const chips = [...c.querySelectorAll(".wchip")].map((x) => nn(x.innerText));
    const r = c.getBoundingClientRect();
    return {
      i,
      titel: nn((c.querySelector(".ln-card-t") || {}).innerText),
      tag: nn((c.querySelector(".ln-card-tag") || {}).innerText),
      chips,
      // Le statut ne se lit que dans l EN-TETE. Les pastilles de jour du
      // Zeitraum (`.ln-card-z`, l.703-708) portent elles aussi la classe
      // `.wchip` et le caractere « ✓ » : les melanger au bandeau de statut,
      // c est lire « akzeptiert » sur une box qui ne l est pas.
      kopf_chips: [...c.querySelectorAll(".ln-card-h .wchip")].map((x) => nn(x.innerText)),
      tag_chips: [...c.querySelectorAll(".ln-card-z .wchip")].map((x) => ({
        text: nn(x.innerText), klasse: x.className })),
      knoepfe: [...c.querySelectorAll("button, a.linkbtn")]
        .map((b) => ({ text: nn(b.innerText), aus: !!b.disabled })),
      // 420 caracteres SUFFISENT pour reconnaitre une carte dans un rapport et
      // NE SUFFISENT PAS pour y chercher une preuve : le fil de Klärung est
      // rendu bien au-dela (l.577). Ce qui doit se relire mot pour mot passe
      // par `klaerungLesen`, qui ne tronque rien.
      text: nn(c.innerText).slice(0, 420),
      im_bild: r.width > 0 && r.height > 0,
    };
  });
});

/** La carte qui porte ce titre (le nom de la Baustelle). `nth` sert quand la
 *  meme Baustelle revient deux fois — deuxieme jour sous « Nach Tag »,
 *  deuxieme box de la semaine, ou la MEME box presente a la fois dans la file
 *  de travail et dans le repli `<details class="ln-done">`. Le parametre etait
 *  documente et absent : il existe. */
const karteVon = (karten, titel, nth = 0) =>
  (karten || []).filter((k) => k.titel.includes(titel))[nth] || null;

/** Toutes les cartes de ce titre — ce qui permet de DIRE qu il y en a
 *  plusieurs au lieu de prendre la premiere en silence. */
const kartenVon = (karten, titel) => (karten || []).filter((k) => k.titel.includes(titel));

/** L INDICE DOM de la carte a viser, recalcule sur un ecran relu. `passt`
 *  tranche entre plusieurs cartes du meme nom (par exemple : celle qui offre
 *  vraiment le bouton attendu). Sans lui, `karteWaehlen` pouvait retenir la
 *  deuxieme carte et `karteKnopf` cliquer la premiere. */
async function karteIndex(page, titel, passt = null) {
  const karten = await kartenLesen(page);
  const treffer = kartenVon(karten, titel);
  if (!treffer.length) {
    return { ok: false, karten, anzahl: 0,
      grund: `aucune carte ne porte le titre « ${titel} » a l ecran relu` };
  }
  const k = passt ? treffer.find(passt) : treffer[0];
  if (!k) {
    return { ok: false, karten, anzahl: treffer.length, treffer,
      grund: `les ${treffer.length} carte(s) « ${titel} » lues n offrent pas ce qui etait attendu `
        + `(boutons de la premiere : ${(treffer[0].knoepfe || []).map((b) => b.text).join(" · ")})` };
  }
  return { ok: true, i: k.i, karte: k, mehrere: treffer.length > 1, anzahl: treffer.length, karten };
}

/** Le statut LU DANS SA PASTILLE D EN-TETE, jamais dans un bouton qui propose
 *  l acte. On lit d abord le PICTOGRAMME (`LN_STATUS_META`, logic.js l.91-96 :
 *  📄 ⏳ ✕ ✓), qu aucune langue ne traduit, et le mot seulement en second. */
function statusVon(karte) {
  if (!karte) return null;
  const kopf = (karte.kopf_chips && karte.kopf_chips.length) ? karte.kopf_chips : (karte.chips || []);
  const IC = [["⏳", "eingereicht"], ["✓", "akzeptiert"], ["✕", "abgelehnt"], ["📄", "angefordert"]];
  for (const chip of kopf) {
    const t = n(chip);
    const treffer = IC.find(([ic]) => t.startsWith(ic));
    if (treffer) return treffer[1];
  }
  const c = kopf.map(bas);
  if (c.some((x) => x.includes("akzeptiert"))) return "akzeptiert";
  if (c.some((x) => x.includes("eingereicht"))) return "eingereicht";
  if (c.some((x) => x.includes("abgelehnt"))) return "abgelehnt";
  if (c.some((x) => x.includes("angefordert"))) return "angefordert";
  return null;
}

/** La pastille de source, lue par son PICTOGRAMME : « Quelle » et le nom de la
 *  source passent par `tt()` (QuelleChip, l.66-71), le 🗂 non. */
const quelleChipVon = (karte) => ((karte && karte.kopf_chips) || (karte && karte.chips) || [])
  .find((c) => /[🗂🦺👷]/.test(c)) || null;
const ohneLn = (karte) => !!karte && (karte.chips || []).some((x) => bas(x) === "ohne ln");
const hatKnopf = (karte, muster) => !!karte
  && (karte.knoepfe || []).some((b) => b.text.includes(muster) && !b.aus);

/** UNE BOX PORTE-T-ELLE DEJA UN DEPOT ? Le temoin d ecran est exact et
 *  gratuit. Une box « ohne LN » rend DEUX panneaux EXCLUSIFS
 *  (LnManagementView l.716-748) : sans depot, « ⏳ Wartet auf den
 *  Leistungsnachweis des Sakra », avec pour seules portes « ⭐ Sakra
 *  anschreiben » et « 🗂 LN selbst hochladen » ; des qu un Nachweis est la
 *  (`boxHatUpload`, l.325 : un jour en « eingereicht » ou « abgelehnt »), le
 *  panneau « 🗓 Vorschlag Leistungszeitraum » et ses sept boutons. La presence
 *  de « ✓ Vorschlag akzeptieren », « 🗓 Manuell zuordnen » ou « 📨 LN
 *  anfordern / Erneut erinnern » DIT donc qu un depot existe. */
// 17.09.2026, second tour — « 📨 LN anfordern / Erneut erinnern » NE PROUVE
// RIEN : depuis 40508e75 il vit dans les DEUX panneaux (LnManagementView
// l.773-774 pour la box sans depot, l.792-793 pour la box avec depot). Le
// tenir pour un signe de depot faisait lire `depot:true` sur sept boxes qui
// n offraient que « ⭐ Sakra anschreiben · 📨 LN anfordern · 🗂 LN selbst
// hochladen », et quatre ancres rendaient BLOCKED « aucune box VIDE ». Seuls
// les boutons du panneau « 🗓 Vorschlag Leistungszeitraum » comptent.
const hatDepot = (karte) => hatKnopf(karte, "Vorschlag akzeptieren")
  || hatKnopf(karte, "Manuell zuordnen")
  || hatKnopf(karte, "Zeitraum auf alle Baustellen")
  || hatKnopf(karte, "Aus Datencenter zuordnen");

/** Une box sur laquelle ce lot a le droit de deposer : encore « ohne LN », et
 *  SANS aucun Nachweis. Y deposer n ecrase rien, parce qu il n y a rien. */
const boxOhneDepot = (karte) => !!karte && !hatDepot(karte)
  && (hatKnopf(karte, "LN selbst hochladen") || hatKnopf(karte, "🗂"));

/** LES TEMOINS DU LOT, LUS DANS L ONGLET « DATEIEN ». Une box qui porte un
 *  depot n est pas forcement une box de la campagne : ce lot y a peut-etre
 *  pose SON temoin a l ancre precedente du meme tour (le Kasten BE-EL2 est
 *  unique, et trois ancres en ont besoin), ou au tour d hier. L onglet
 *  « Dateien » (LnManagementView l.1113-1121) rend, jour par jour, le titre NU
 *  et le NOM du fichier — la seule fenetre de l ecran sur ce nom. Une box est
 *  au lot quand au moins une de ses lignes porte le prefixe `vt2609-be-lnb-`
 *  et qu AUCUNE ne porte un fichier etranger. Rend { ok, eigen, fremd }
 *  (deux Set de titres nus), et revient sur l onglet de travail. */
async function zeugenLesen(page, { zurueck = "Ohne LN (Zeitraum)" } = {}) {
  const hin = await reiter(page, "Dateien");
  if (!hin.ok) return { ok: false, grund: `l onglet « Dateien » n est pas atteint — ${hin.grund}`, eigen: new Set(), fremd: new Set() };
  await warten(800);
  const d = await dateienLesen(page);
  const eigen = new Set(), fremd = new Set();
  for (const z of (d && d.nachweise) || []) {
    const t = ohneBild(z.titel);
    if (z.text.includes(PRAEFIX)) eigen.add(t); else fremd.add(t);
  }
  for (const t of fremd) eigen.delete(t);
  const zur = await reiter(page, zurueck);
  if (!zur.ok) return { ok: false, grund: `retour sur « ${zurueck} » impossible — ${zur.grund}`, eigen, fremd };
  return { ok: true, eigen, fremd,
    zeilen: ((d && d.nachweise) || []).map((z) => z.text.slice(0, 140)) };
}

/** Une box dont le SEUL depot est le temoin de ce lot : elle porte un depot,
 *  la pastille de source « 🗂 LN-Management », le statut « eingereicht », et
 *  l onglet « Dateien » ne lui connait que des fichiers au prefixe du lot.
 *  Reprendre un tel depot (le remplacer, accepter son Vorschlag) ne touche
 *  aucun Leistungsnachweis de la campagne. */
const eigeneBox = (karte, zeugen) => !!karte && !!zeugen && hatDepot(karte)
  && statusVon(karte) === "eingereicht"
  && String(quelleChipVon(karte) || "").includes("🗂")
  && zeugen.eigen.has(ohneBild(karte.titel)) && !zeugen.fremd.has(ohneBild(karte.titel));

/** LA BOX D UN DEPOT, CHOISIE DANS CET ORDRE : (1) une box du Kasten BE-EL2
 *  (celui que le lot einsatzleiter-2 pose le jeudi 08.10 sans LN), vide
 *  d abord, portant le seul temoin de ce lot ensuite ; (2) la Baustelle
 *  preferee de l ancre si elle est libre ; (3) la premiere box libre. Libre
 *  veut dire : encore « ohne LN », sans depot (ou avec le seul temoin du lot),
 *  et sans JUMELLE de meme nom dans la semaine qui porte un depot etranger ou
 *  un Zeitraum confirme — `lnSelbstHochladen` (hooks.js l.616-650) propage le
 *  rec aux boxes de meme nom et meme A-Nummer sur les memes jours, et l ecran
 *  ne dit ce rayon qu apres coup. `nurLeer` exige une box sans AUCUN depot
 *  (la cible d un deplacement : `boxNeuZuordnen` ecrase la cle, l.621-641) ;
 *  `ausser` ecarte un titre (la box de depart). */
function depotBoxWaehlen(karten, bevorzugt, zeugen, { nurLeer = false, ausser = null, kasten = PROBE_KASTEN } = {}) {
  const alle = karten || [];
  const gleich = (a, b) => ohneBild(a) === ohneBild(b);
  const fremdBelegt = (x) => (hatDepot(x) && !eigeneBox(x, zeugen))
    || (statusVon(x) === "akzeptiert" && !ohneLn(x) && !(zeugen && zeugen.eigen.has(ohneBild(x.titel))));
  const zwillinge = (k) => alle.filter((x) => x !== k && gleich(x.titel, k.titel));
  const frei = (k) => ohneLn(k) && !fremdBelegt(k)
    && (boxOhneDepot(k) || (!nurLeer && eigeneBox(k, zeugen)))
    && !zwillinge(k).some(fremdBelegt)
    && !(ausser && gleich(k.titel, ausser));
  const kand = alle.filter(frei);
  const art = (k) => (boxOhneDepot(k) ? "vide" : "portant le seul temoin de ce lot");
  // 24.09.2026 — LE KASTEN DU ROLE, ET LUI SEUL : le Probekasten pour un
  // depot, le Zielkasten pour la cible d un deplacement (`kasten`).
  const el2 = kand.find((k) => istKasten(k.titel, kasten) && boxOhneDepot(k))
    || kand.find((k) => istKasten(k.titel, kasten));
  if (el2) return { karte: el2, weg: `Kasten ${kasten} (${art(el2)})`, kandidaten: kand.length };
  // 23.09.2026 — LES REPLIS (2) ET (3) SONT SUPPRIMES : la Baustelle preferee
  // (B06) et « la premiere box libre » sont des boxes de la CAMPAGNE. Y
  // deposer est destructeur — `hooks.js#lnSelbstHochladen` ferme la
  // reclamation de la campagne (`lnAnfrageRepository.erledigen`), et
  // `lnHochladen` reecrit par `gleicheBaustellenLnRec` les boxes de meme nom
  // et meme A-Nummer, y compris celles qui portent un LN de Sakra (`ersetzt`,
  // Papierkorb : la Prüfung est perdue) ; aucune porte ne retire un
  // enregistrement `state:ln`. Seul le Kasten BE-EL2 convient : s il manque,
  // c est une precondition (einsatzleiter-2 le pose), pas une box a emprunter.
  // `bevorzugt` reste dans la signature pour les appelants, il ne choisit plus.
  void bName; void bevorzugt;
  // 24.09.2026 : la box d une ancre de la famille lnb — sa precondition a un nom.
  if (istLnbKasten(kasten)) {
    return { karte: null, kandidaten: kand.length,
      grund: `la box « ${kasten} » n est pas libre a l ecran (absente, ou portant un depot etranger ou une Zuordnung) — ${lnbVoraussetzung(String(kasten).replace(/^BE-EL2 LNB-/, "").replace(/ \d{4}-\d{2}-\d{2}$/, ""))}`,
      angeboten: alle.filter((k) => istLnbKasten(k.titel)).map((k) => ({ titel: k.titel, tag: k.tag, chips: k.chips, depot: hatDepot(k),
        eigen: eigeneBox(k, zeugen), knoepfe: (k.knoepfe || []).map((b) => b.text) })) };
  }
  return { karte: null, kandidaten: kand.length,
    grund: `aucune box du Kasten « ${kasten} … » libre dans la semaine (${kand.length} box(es) libres ailleurs, mais on n emprunte plus une box de la campagne depuis le 23.09 — y deposer fermerait sa reclamation et reecrirait ses jumelles — ni un Kasten BE-EL2 d un autre role)`,
    angeboten: alle.map((k) => ({ titel: k.titel, tag: k.tag, chips: k.chips, depot: hatDepot(k),
      eigen: eigeneBox(k, zeugen), knoepfe: (k.knoepfe || []).map((b) => b.text) })) };
}

/** Clique un bouton DE CETTE carte. On vise la carte d abord, le bouton
 *  ensuite : sept Baustellen portent les memes libelles, et un clic qui tombe
 *  sur la mauvaise carte est un faux vert parfait. Dans la carte, on garde la
 *  FEUILLE — le candidat qui n en contient aucun autre (REZEPTE §7.12). */
const karteKnopf = (page, titel, muster, idx = null) => page.evaluate((a) => {
  const nn = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const alleKarten = [...document.querySelectorAll(".ln-card")];
  const passt = (x) => !!x && nn((x.querySelector(".ln-card-t") || {}).innerText).includes(a.titel);
  // L indice est un REPERE, pas une foi : il vient d une lecture qui peut
  // dater d un re-rendu. On ne le suit que s il porte encore le bon nom.
  const c = (a.idx != null && passt(alleKarten[a.idx])) ? alleKarten[a.idx] : alleKarten.find(passt);
  if (!c) return { ok: false, grund: `aucune carte ne porte le titre « ${a.titel} »` };
  const alle = [...c.querySelectorAll("button, a.linkbtn, [role=button]")];
  const cands = alle.filter((b) => nn(b.innerText).includes(a.muster)
    && b.getClientRects().length > 0 && !b.disabled && b.getAttribute("aria-disabled") !== "true");
  const feuilles = cands.filter((b) => !cands.some((x) => x !== b && b.contains(x)));
  const b = (feuilles.length ? feuilles : cands)[0];
  if (!b) {
    return { ok: false,
      grund: `la carte « ${a.titel} » n offre aucun bouton actif contenant « ${a.muster} »`,
      angeboten: alle.map((x) => ({ text: nn(x.innerText), aus: !!x.disabled })) };
  }
  // LE RECTANGLE SE LIT APRES LE MOUVEMENT, ET IL SE RE-MESURE.
  // html{scroll-behavior:smooth} (styles.js l.1006) animait scrollIntoView :
  // le rectangle lu juste apres etait celui d AVANT le defilement, et la
  // garde rendait « HORS de la fenetre (466,1794 dans 1280x900) » sur un
  // bouton parfaitement atteignable (second tour : als-erhalten, anfordern,
  // klaerung-fragen). Le defilement est instantane depuis ca9757c7, donc
  // synchrone : la premiere lecture est deja celle d apres. Si malgre tout le
  // point n est pas dans la fenetre (un conteneur qui defile a part, une
  // animation encore en cours), on force le defilement du premier ancetre
  // defilable ET de la page, de la distance qui manque, et on RELIT. La garde
  // ne s affaiblit pas : sans point dans la fenetre apres cette seconde
  // mesure, il n y a pas de clic, et le BLOCKED le dit.
  b.scrollIntoView({ block: "center", behavior: "instant" });
  const imFenster = (r) => r.x + r.width / 2 > 0 && r.y + r.height / 2 > 0
    && r.x + r.width / 2 < window.innerWidth && r.y + r.height / 2 < window.innerHeight;
  let r = b.getBoundingClientRect();
  let nachgeholt = false;
  if (!imFenster(r)) {
    nachgeholt = true;
    const dy = r.y + r.height / 2 - window.innerHeight / 2;
    // `scrollTop += dy` serait ANIME lui aussi par html{scroll-behavior:smooth}
    // (la propriete s applique a tout defilement programme) : seul un
    // `scrollTo({ behavior: "instant" })` est synchrone, et lisible aussitot.
    let el = b.parentElement;
    while (el && el !== document.body) {
      const st = getComputedStyle(el);
      if (/(auto|scroll)/.test(st.overflowY) && el.scrollHeight > el.clientHeight + 1) {
        el.scrollTo({ top: el.scrollTop + dy, left: el.scrollLeft, behavior: "instant" }); break;
      }
      el = el.parentElement;
    }
    r = b.getBoundingClientRect();
    if (!imFenster(r)) {
      window.scrollTo({ top: window.scrollY + r.y + r.height / 2 - window.innerHeight / 2, left: window.scrollX, behavior: "instant" });
      r = b.getBoundingClientRect();
    }
  }
  if (!imFenster(r)) {
    return { ok: false, nachgeholt,
      grund: `le bouton « ${nn(b.innerText)} » de « ${a.titel} » est HORS de la fenetre `
        + `(${Math.round(r.x)},${Math.round(r.y)} dans ${window.innerWidth}x${window.innerHeight}, mesure apres `
        + "defilement instantane puis defilement force) : un clic hors ecran reste vert sans rien faire" };
  }
  b.click();
  return { ok: true, text: nn(b.innerText), tag: b.tagName.toLowerCase(), nachgeholt,
    karte_index: alleKarten.indexOf(c) };
}, { titel, muster, idx });

/** Pose une valeur dans un champ D UNE carte (le panneau inline vit DANS la
 *  carte). Le setter natif puis les evenements React : un `value =` nu ne
 *  traverse pas un champ controle. */
const karteFeld = (page, titel, selektor, wert, idx = null) => page.evaluate((a) => {
  const nn = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const alleKarten = [...document.querySelectorAll(".ln-card")];
  const passt = (x) => !!x && nn((x.querySelector(".ln-card-t") || {}).innerText).includes(a.titel);
  const c = (a.idx != null && passt(alleKarten[a.idx])) ? alleKarten[a.idx] : alleKarten.find(passt);
  if (!c) return { ok: false, grund: `aucune carte « ${a.titel} »` };
  const el = c.querySelector(a.selektor);
  if (!el) return { ok: false, grund: `la carte « ${a.titel} » ne porte aucun « ${a.selektor} »` };
  el.scrollIntoView({ block: "center", behavior: "instant" });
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
  const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
  if (el.tagName === "SELECT") {
    const opts = [...el.options];
    const opt = a.wert === null ? opts.find((x) => x.value) : opts.find((x) => x.value === String(a.wert) || nn(x.text).includes(String(a.wert)));
    if (!opt) return { ok: false, grund: "aucune option", optionen: opts.map((x) => nn(x.text)) };
    setter.call(el, opt.value);
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true, gewaehlt: nn(opt.text), wert: opt.value, optionen: opts.map((x) => nn(x.text)) };
  }
  el.focus();
  setter.call(el, String(a.wert));
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true, laenge: String(el.value || "").length };
}, { titel, selektor, wert, idx });

// ------------------------------------------------------------
//  LA BOITE DE LA MAISON (`lib/frage.js` + `components/Bestaetigen.jsx`)
//
//  Un geste garde par une question ne rend NI erreur NI compte tant que la
//  boite est ouverte : c est le dixieme faux vert de la maison. On attend
//  donc la boite, on lit ce qu elle DIT (titre, texte, details), on remplit
//  son champ obligatoire, et on ne valide que si le bouton est ouvert.
// ------------------------------------------------------------
//  23.09.2026 — LA BOITE PEUT PORTER DEUX CHAMPS, ET ILS SE RESSEMBLENT.
//  `Bestaetigen.jsx` rend deux `.inp.frage-voll` dans deux `.frage-blk` : le
//  MOTIF (`eingabe`, textarea si `mehrzeilig`, sinon input) d abord, puis le
//  MOT a retaper (`wort`, toujours un input, avec `autocapitalize="characters"`,
//  `autocomplete="off"`, `spellcheck="false"` et le mot en `placeholder`).
//  L ancien remplisseur prenait « le premier .frage-voll » : devant une boite
//  qui ne demande QUE le mot, il y ecrivait le motif du lot, le mot ne
//  correspondait pas, et le bouton restait ferme sans que rien ne le dise.
//  Le discriminateur ci-dessous ne lit AUCUN libelle — la maison parle six
//  langues et `tt()` traduit tout ce que la boite affiche.
const frageLesen = (page) => page.evaluate(() => {
  const nn = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const b = document.querySelector(".modal-bg .frage-box");
  if (!b) return null;
  const felder = [...b.querySelectorAll(".frage-blk .frage-voll")];
  const istWort = (el) => el.tagName === "INPUT"
    && String(el.getAttribute("autocapitalize") || "").toLowerCase() === "characters";
  const motivEl = felder.find((el) => !istWort(el)) || null;
  const wortEl = felder.find(istWort) || null;
  const lbl = (el) => {
    const blk = el && el.closest(".frage-blk");
    return blk ? nn((blk.querySelector(".frage-lbl") || {}).innerText) : null;
  };
  const ok = [...b.querySelectorAll(".m-actions button")].find((x) => x.className.includes("btn-prim"));
  return {
    titel: nn((b.querySelector(".modal-h b") || {}).innerText),
    text: nn((b.querySelector(".frage-t") || {}).innerText),
    details: nn((b.querySelector(".frage-det") || {}).innerText),
    felder: felder.length,
    hat_eingabe: !!motivEl,
    eingabe_label: lbl(motivEl),
    eingabe_mehrzeilig: !!motivEl && motivEl.tagName === "TEXTAREA",
    eingabe_wert: motivEl ? nn(motivEl.value) : null,
    hat_wort: !!wortEl,
    wort: wortEl ? nn(wortEl.getAttribute("placeholder")) : null,
    wort_wert: wortEl ? nn(wortEl.value) : null,
    ok_text: ok ? nn(ok.innerText) : null,
    ok_aus: ok ? !!ok.disabled : null,
    // Le titre du bouton ferme NOMME ce qui manque (Bestaetigen.jsx l.146-149) :
    // c est la phrase que l ecran donne, on la rend telle quelle dans le grund.
    ok_titel: ok ? nn(ok.getAttribute("title")) : null,
  };
});

/** Pose une valeur dans UN des deux champs de la boite. Ces champs sont
 *  CONTROLES par React : `.value = x` ne change rien tant que le setter natif
 *  du prototype n a pas ete appele et qu un `input` n a pas bouillonne. */
const frageFeldFuellen = (page, welches, wert) => page.evaluate((a) => {
  const b = document.querySelector(".modal-bg .frage-box");
  if (!b) return { ok: false, grund: "la boite n est plus a l ecran au moment de la saisie" };
  const felder = [...b.querySelectorAll(".frage-blk .frage-voll")];
  const istWort = (el) => el.tagName === "INPUT"
    && String(el.getAttribute("autocapitalize") || "").toLowerCase() === "characters";
  const el = a.welches === "wort" ? felder.find(istWort) : felder.find((x) => !istWort(x));
  if (!el) return { ok: false, grund: `la boite n offre pas de champ « ${a.welches} »` };
  const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  el.scrollIntoView({ block: "center", behavior: "instant" });
  el.focus();
  Object.getOwnPropertyDescriptor(proto, "value").set.call(el, String(a.wert));
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: String(el.value || "") === String(a.wert), tag: el.tagName.toLowerCase(),
    laenge: String(el.value || "").length };
}, { welches, wert });

async function frageBeantworten(page, { text = null, anker = null, sekunden = 20 } = {}) {
  let box = null;
  const fin = Date.now() + sekunden * 1000;
  for (;;) {
    box = await frageLesen(page);
    if (box) break;
    if (Date.now() > fin) return { ok: false, grund: `aucune boite de confirmation (.frage-box) en ${sekunden} s` };
    await warten(300);
  }
  const gefuellt = [];
  // LE MOTIF EST UNE TRACE, PAS UNE FORMALITE. On y met la marque du lauf, son
  // ancre et le jour joue : le geste se reconnait ensuite dans le Verlauf et
  // sur la carte, et le tour suivant retrouve SON propre geste au lieu d en
  // poser un second.
  if (box.hat_eingabe) {
    const motiv = text === null
      ? marke(`${anker || "lnb"} ${TAG} · ${box.titel || "Bestaetigung"}`)
      : text;
    const pose = await frageFeldFuellen(page, "motiv", motiv);
    if (!pose.ok) {
      return { ok: false, box, grund: `le champ « ${box.eingabe_label} » de la boite « ${box.titel} » n a pas pris `
        + `le motif — ${pose.grund || `relu ${pose.laenge} caractere(s)`}` };
    }
    gefuellt.push({ feld: "motiv", label: box.eingabe_label, tag: pose.tag, wert: motiv });
  }
  // Le mot d irreversibilite : il ne s invente pas, il se RELIT dans le
  // placeholder du champ (le meme mot que la boite affiche en gras).
  if (box.hat_wort) {
    if (!box.wort) {
      return { ok: false, box, grund: `la boite « ${box.titel} » exige un mot a retaper mais son champ ne porte `
        + "aucun placeholder : impossible de savoir quel mot l ecran attend" };
    }
    const pose = await frageFeldFuellen(page, "wort", box.wort);
    if (!pose.ok) {
      return { ok: false, box, grund: `le champ du mot « ${box.wort} » de la boite « ${box.titel} » n a pas pris `
        + `la saisie — ${pose.grund || `relu ${pose.laenge} caractere(s)`}` };
    }
    gefuellt.push({ feld: "wort", wert: box.wort, tag: pose.tag });
  }
  if (gefuellt.length) {
    const wieder = await frageLesen(page);
    if (!wieder) return { ok: false, box, gefuellt, grund: "la boite s est refermee pendant la saisie de ses champs" };
    box = wieder;
  }
  if (box.ok_aus) {
    // ON NE FORCE PAS UN BOUTON FERME, ET ON NE PASSE PAS PAR LA PORTE DU
    // MAGASIN : on dit quel champ est reste vide, et ce que l ecran donne
    // lui-meme comme raison (le `title` du bouton).
    const leer = [
      box.hat_eingabe && !box.eingabe_wert ? `le motif « ${box.eingabe_label} » est reste vide` : "",
      box.hat_wort && box.wort_wert !== box.wort
        ? `le mot attendu « ${box.wort} » n est pas celui relu « ${box.wort_wert} »` : "",
    ].filter(Boolean).join(" ; ");
    return { ok: false, box, gefuellt,
      grund: `le bouton « ${box.ok_text} » de la boite « ${box.titel} » reste ferme apres la saisie de ses `
        + `${box.felder} champ(s)` + (leer ? ` : ${leer}` : "")
        + (box.ok_titel ? ` — l ecran dit « ${box.ok_titel} »` : "") };
  }
  const geklickt = await page.evaluate(() => {
    const b = document.querySelector(".modal-bg .frage-box .m-actions button.btn-prim");
    if (!b || b.disabled) return false;
    b.click(); return true;
  });
  if (!geklickt) {
    return { ok: false, box, gefuellt,
      grund: "le bouton de confirmation de la boite est introuvable au moment du clic" };
  }
  // L EFFET, jamais le clic : la boite doit se refermer.
  for (let i = 0; i < 40; i++) {
    if (!(await frageLesen(page))) return { ok: true, box, gefuellt };
    await warten(250);
  }
  return { ok: false, box, gefuellt, grund: "la boite de confirmation ne s est pas refermee apres la validation" };
}

// ------------------------------------------------------------
//  LE VERLAUF ET L ONGLET « DATEIEN »
// ------------------------------------------------------------
/** Les lignes du Verlauf LN (`.ln-vrow`), la plus recente d abord. Chaque
 *  ligne porte son libelle (ou, faute de libelle, le nom technique de
 *  l action), la Baustelle, le detail, l acteur et l horodatage. */
const verlaufLesen = (page, max = 40) => page.evaluate((m) => {
  const nn = (s) => String(s || "").replace(/\s+/g, " ").trim();
  return [...document.querySelectorAll(".ln-verlauf .ln-vrow")].slice(0, m).map((r) => ({
    text: nn(r.innerText).slice(0, 220),
    titel: nn((r.querySelector("b") || {}).innerText),
    detail: nn((r.querySelector(".grow .fns") || {}).innerText),
    wer: nn((r.querySelector(":scope > .fns") || {}).innerText),
  }));
}, max);

/** Le Verlauf, atteint et relu apres rechargement : c est le serveur qui
 *  parle, plus l etat local d avant. */
async function verlaufNachLaden(page, o, { tagISO = TAG } = {}) {
  const geladen = await neuLaden(page);
  const auf = await aufstellen(page, o, { reiterName: "Verlauf", tagISO });
  if (!auf.ok) return { ok: false, grund: auf.grund, geladen };
  await warten(900);
  return { ok: true, geladen, zeilen: await verlaufLesen(page) };
}

/** Une ligne du Verlauf porte-t-elle a la fois `aktion` et `stueck` ? */
const imVerlauf = (zeilen, aktion, stueck) => (zeilen || [])
  .find((z) => bas(z.text).includes(bas(aktion)) && (!stueck || z.text.includes(ohneBild(stueck)))) || null;

// ------------------------------------------------------------
//  UN COMPTE SE MESURE, UNE PRESENCE NE SE MESURE PAS.
//
//  La campagne a pose des dizaines de fois les memes actes sur les memes
//  Baustellen. Chercher « une ligne qui dit X quelque part dans le Verlauf »
//  revient donc a relire le travail de quatorze jours et a l attribuer a son
//  propre clic : c est vrai AVANT le geste, et cela ne prouve rien. On compte
//  donc la meme chose avant et apres, et on exige que le compte ait monte.
//
//  Le comptage lit TOUTES les lignes rendues (la vue ne tronque pas, l.1115
//  rend `verlauf.map`) : une lecture bornee laisserait tomber par le bas
//  exactement autant de lignes que le geste en ajoute par le haut.
// ------------------------------------------------------------
const verlaufZaehlen = (page, aktion, stueck = null) => page.evaluate((a) => {
  const nn = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const klein = (s) => nn(s).toLowerCase();
  // Le titre d une carte arrive avec son pictogramme (« 🛠 … ») ; la ligne du
  // Verlauf rend la Baustelle nue (LnManagementView l.1197). On compare sur le
  // titre NU, sinon le compte est 0 avant et 0 apres quoi qu il arrive.
  const s0 = nn(a.stueck || "");
  const stueck = s0 ? (s0.replace(/^[^\p{L}\p{N}]+/u, "") || s0) : null;
  const rows = [...document.querySelectorAll(".ln-verlauf .ln-vrow")];
  const treffer = rows.filter((r) => klein(r.innerText).includes(klein(a.aktion))
    && (!stueck || nn(r.innerText).includes(stueck)));
  return { gesamt: rows.length, anzahl: treffer.length, stueck,
    neueste: treffer.slice(0, 3).map((r) => nn(r.innerText).slice(0, 220)) };
}, { aktion, stueck });

/** Le point zero, pris sans quitter l ecran : on bascule sur « Verlauf », on
 *  compte, et on revient sur l onglet de travail. */
async function verlaufStand(page, { aktion, stueck = null, zurueck = null }) {
  const hin = await reiter(page, "Verlauf");
  if (!hin.ok) return { ok: false, grund: `le Verlauf n est pas atteint pour le point zero — ${hin.grund}` };
  await warten(900);
  const z = await verlaufZaehlen(page, aktion, stueck);
  if (zurueck) {
    const zur = await reiter(page, zurueck);
    if (!zur.ok) return { ok: false, ...z, grund: `retour sur « ${zurueck} » impossible — ${zur.grund}` };
  }
  return { ok: true, ...z };
}

/** L onglet « Dateien » : les trois listes, separees par leurs `<h4>`. */
const dateienLesen = (page) => page.evaluate(() => {
  const nn = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => /EMPFANGENE DATEIEN/i.test(nn((s.querySelector(".sec-t") || {}).innerText)));
  if (!sec) return null;
  const body = sec.querySelector(".sec-b") || sec;
  const out = { koepfe: [], nachweise: [], papierkorb: [], tankbelege: [] };
  let kopf = "";
  for (const kind of body.children) {
    if (kind.tagName === "H4") { kopf = nn(kind.innerText); out.koepfe.push(kopf); continue; }
    if (!kind.classList || !kind.classList.contains("drow")) continue;
    const zeile = {
      text: nn(kind.innerText).slice(0, 260),
      titel: nn((kind.querySelector(".b.w150") || {}).innerText),
      knoepfe: [...kind.querySelectorAll("button")].map((b) => nn(b.innerText)),
    };
    if (/PAPIERKORB/i.test(kopf)) out.papierkorb.push(zeile);
    else if (/TANKBELEG/i.test(kopf)) out.tankbelege.push(zeile);
    else out.nachweise.push(zeile);
  }
  return out;
});

/** Clique le bouton d UNE ligne de l onglet « Dateien », reperee par un
 *  morceau de son texte (le nom du fichier). */
const dateiZeileKnopf = (page, stueck, muster) => page.evaluate((a) => {
  const nn = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const zeile = [...document.querySelectorAll(".drow")].find((z) => nn(z.innerText).includes(a.stueck));
  if (!zeile) return { ok: false, grund: `aucune ligne « ${a.stueck} » dans l onglet Dateien` };
  const cands = [...zeile.querySelectorAll("button")]
    .filter((b) => nn(b.innerText).includes(a.muster) && !b.disabled && b.getClientRects().length > 0);
  const b = cands[0];
  if (!b) {
    return { ok: false, grund: `la ligne « ${a.stueck} » n offre aucun bouton « ${a.muster} »`,
      angeboten: [...zeile.querySelectorAll("button")].map((x) => nn(x.innerText)) };
  }
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, text: nn(b.innerText), zeile: nn(zeile.innerText).slice(0, 200) };
}, { stueck, muster });

// ------------------------------------------------------------
//  LE FIL DE KLÄRUNG — LU SANS BORNE, ET FIL PAR FIL.
//
//  DEUX DEFAUTS VIVAIENT ICI, ET ILS SE CACHAIENT L UN L AUTRE.
//
//  1. LA PREUVE ETAIT CHERCHEE LA OU ELLE N ARRIVE JAMAIS. Les deux ancres de
//     Klärung relisaient la question et la decision dans le `text` de
//     `kartenLesen`, borne a 420 caracteres. Or le fil est rendu APRES
//     l en-tete, la ligne Sakra, l Ansprechpartner, les fichiers et les six
//     boutons d action de l EintragCard (LnManagementView l.395-502, puis
//     l.577) : la carte a depense ses 420 caracteres bien avant d atteindre la
//     question. Les ancres rendaient FAIL sur une question parfaitement
//     ecrite. On lit donc ici, dans le panneau, sans borne.
//
//  2. LE FIL VISE N ETAIT JAMAIS IDENTIFIE. `klaerungenFuer` rend TOUS les
//     fils de la Schicht, et chaque fil « beantwortet » rend SON champ et SON
//     « Abschließen » — tous lies au MEME etat React `entschTxt` (l.596-600).
//     Remplir « le premier champ » et cliquer « le premier bouton » de la
//     carte pouvait donc clore un AUTRE fil de la campagne avec une decision
//     qui ne le concernait pas, pendant que la relecture, cherchant le texte
//     n importe ou sur la carte, le trouvait et rendait PASS. Chaque fil est
//     un `div.fns` ENFANT DIRECT du panneau : son indice est le seul moyen de
//     viser celui-la.
//
//  LE PANNEAU SE RECONNAIT SANS UN MOT D ALLEMAND : c est le SEUL `.ln-panel`
//  de l EintragCard qui n a pas de `.ln-panel-t` (l.581-631 face a l.506,
//  l.524, l.543, l.558 et l.633). On prefere malgre tout celui qui porte « ❓ »
//  quand un fil existe deja.
// ------------------------------------------------------------
/** Les fils de Klärung de cette carte, dans l ordre du panneau, texte ENTIER.
 *  Le prologue « carte puis panneau puis fils » est recopie dans les trois
 *  fonctions : `page.evaluate` n emporte aucune fermeture, et une recette de
 *  campagne reste autonome (REZEPTE §4.6). */
const klaerungLesen = (page, titel, idx = null) => page.evaluate((a) => {
  const nn = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const alleKarten = [...document.querySelectorAll(".ln-card")];
  const passtTitel = (x) => !!x && nn((x.querySelector(".ln-card-t") || {}).innerText).includes(a.titel);
  const c = (a.idx != null && passtTitel(alleKarten[a.idx])) ? alleKarten[a.idx] : alleKarten.find(passtTitel);
  if (!c) return { ok: false, grund: `aucune carte « ${a.titel} »` };
  const panels = [...c.querySelectorAll(".ln-panel")];
  const panel = panels.find((p) => nn(p.innerText).includes("❓"))
    || panels.find((p) => !p.querySelector(".ln-panel-t"));
  if (!panel) return { ok: false, grund: `la carte « ${a.titel} » ne rend aucun panneau de Klärung` };
  const faeden = [...panel.children].filter((x) => x.classList && x.classList.contains("fns"));
  return { ok: true, anzahl: faeden.length, faeden: faeden.map((f, i) => ({
    i,
    text: nn(f.innerText),
    chips: [...f.querySelectorAll(".wchip")].map((x) => nn(x.innerText)),
    hat_feld: !!f.querySelector("input.w-text"),
    hat_abschliessen: [...f.querySelectorAll("button, a.linkbtn")]
      .some((b) => nn(b.innerText).includes("Abschließen")),
    hat_korrigieren: [...f.querySelectorAll("button, a.linkbtn")]
      .some((b) => nn(b.innerText).includes("Korrigieren")),
  })) };
}, { titel, idx });

/** Pose la decision dans le champ DE CE FIL — jamais « le premier de la
 *  carte ». Setter natif puis evenements React, comme partout ailleurs. */
const klaerungFeld = (page, titel, faden, wert, idx = null) => page.evaluate((a) => {
  const nn = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const alleKarten = [...document.querySelectorAll(".ln-card")];
  const passtTitel = (x) => !!x && nn((x.querySelector(".ln-card-t") || {}).innerText).includes(a.titel);
  const c = (a.idx != null && passtTitel(alleKarten[a.idx])) ? alleKarten[a.idx] : alleKarten.find(passtTitel);
  if (!c) return { ok: false, grund: `aucune carte « ${a.titel} »` };
  const panels = [...c.querySelectorAll(".ln-panel")];
  const panel = panels.find((p) => nn(p.innerText).includes("❓"))
    || panels.find((p) => !p.querySelector(".ln-panel-t"));
  if (!panel) return { ok: false, grund: `la carte « ${a.titel} » ne rend aucun panneau de Klärung` };
  const faeden = [...panel.children].filter((x) => x.classList && x.classList.contains("fns"));
  const f = faeden[a.faden];
  if (!f) return { ok: false, grund: `le fil n° ${a.faden} n est plus rendu sur la carte` };
  const el = f.querySelector("input.w-text");
  if (!el) return { ok: false, grund: `le fil n° ${a.faden} n offre pas le champ « Finale Entscheidung … »` };
  el.scrollIntoView({ block: "center", behavior: "instant" });
  el.focus();
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, String(a.wert));
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true, laenge: String(el.value || "").length };
}, { titel, faden, wert, idx });

/** Clique un bouton DU FIL `faden` (`faden: null` = la zone de saisie du
 *  panneau, qui porte « Fragen »). On garde la FEUILLE et on refuse un clic
 *  hors fenetre, comme `karteKnopf`. */
const klaerungKnopf = (page, titel, faden, muster, idx = null) => page.evaluate((a) => {
  const nn = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const alleKarten = [...document.querySelectorAll(".ln-card")];
  const passtTitel = (x) => !!x && nn((x.querySelector(".ln-card-t") || {}).innerText).includes(a.titel);
  const c = (a.idx != null && passtTitel(alleKarten[a.idx])) ? alleKarten[a.idx] : alleKarten.find(passtTitel);
  if (!c) return { ok: false, grund: `aucune carte « ${a.titel} »` };
  const panels = [...c.querySelectorAll(".ln-panel")];
  const panel = panels.find((p) => nn(p.innerText).includes("❓"))
    || panels.find((p) => !p.querySelector(".ln-panel-t"));
  if (!panel) return { ok: false, grund: `la carte « ${a.titel} » ne rend aucun panneau de Klärung` };
  const faeden = [...panel.children].filter((x) => x.classList && x.classList.contains("fns"));
  const wo = a.faden == null ? panel : faeden[a.faden];
  if (!wo) return { ok: false, grund: `le fil n° ${a.faden} n est plus rendu sur la carte` };
  const alle = [...wo.querySelectorAll("button, a.linkbtn, [role=button]")];
  const cands = alle.filter((b) => nn(b.innerText).includes(a.muster)
    && b.getClientRects().length > 0 && !b.disabled && b.getAttribute("aria-disabled") !== "true");
  const feuilles = cands.filter((b) => !cands.some((x) => x !== b && b.contains(x)));
  const b = (feuilles.length ? feuilles : cands)[0];
  if (!b) {
    return { ok: false,
      grund: `le fil vise n offre aucun bouton actif contenant « ${a.muster} »`,
      angeboten: alle.map((x) => nn(x.innerText)) };
  }
  // Meme garde, meme lecon que `karteKnopf` : le rectangle se lit APRES le
  // defilement instantane, et se re-mesure apres un defilement force avant de
  // refuser (second tour : « Abschließen HORS de la fenetre (314,2482) »).
  b.scrollIntoView({ block: "center", behavior: "instant" });
  const imFenster = (r) => r.x + r.width / 2 > 0 && r.y + r.height / 2 > 0
    && r.x + r.width / 2 < window.innerWidth && r.y + r.height / 2 < window.innerHeight;
  let r = b.getBoundingClientRect();
  let nachgeholt = false;
  if (!imFenster(r)) {
    nachgeholt = true;
    const dy = r.y + r.height / 2 - window.innerHeight / 2;
    // Meme raison que dans `karteKnopf` : `scrollTop +=` serait anime, seul
    // `scrollTo({ behavior: "instant" })` se lit aussitot.
    let el = b.parentElement;
    while (el && el !== document.body) {
      const st = getComputedStyle(el);
      if (/(auto|scroll)/.test(st.overflowY) && el.scrollHeight > el.clientHeight + 1) {
        el.scrollTo({ top: el.scrollTop + dy, left: el.scrollLeft, behavior: "instant" }); break;
      }
      el = el.parentElement;
    }
    r = b.getBoundingClientRect();
    if (!imFenster(r)) {
      window.scrollTo({ top: window.scrollY + r.y + r.height / 2 - window.innerHeight / 2, left: window.scrollX, behavior: "instant" });
      r = b.getBoundingClientRect();
    }
  }
  if (!imFenster(r)) {
    return { ok: false, nachgeholt,
      grund: `le bouton « ${nn(b.innerText)} » est HORS de la fenetre `
        + `(${Math.round(r.x)},${Math.round(r.y)} dans ${window.innerWidth}x${window.innerHeight}, mesure apres `
        + "defilement instantane puis defilement force) : un clic hors ecran reste vert sans rien faire" };
  }
  b.click();
  return { ok: true, text: nn(b.innerText), nachgeholt };
}, { titel, faden, muster, idx });

/** Le fil reconnu par sa QUESTION — un indice ne survit pas forcement a un
 *  rechargement, la question si. */
const fadenMitFrage = (lesung, stueck) => ((lesung && lesung.faeden) || [])
  .find((f) => f.text.includes(stueck)) || null;

// ------------------------------------------------------------
//  LE DEPOT D UN LN PAR LE LN-MANAGEMENT — la precondition de trois ancres.
//
//  Le bouton « 🗂 LN selbst hochladen » ne fait QUE declencher le
//  `<input type="file">` cache (LnManagementView l.372 et l.922). Puppeteer
//  INTERCEPTE ce selecteur des l appel de `waitForFileChooser` : aucune
//  fenetre native ne s ouvre sur la machine du pupitre. On ne peut pas servir
//  l input directement — `onFilePicked` (l.373-380) rend la main sans rien
//  faire quand `uploadBox.current` est vide, et seul le clic sur le bouton la
//  remplit.
// ------------------------------------------------------------
async function lnHochladenAufBox(page, boxTitel, dateiName, idx = null, { eigen = false } = {}) {
  const suche = await karteIndex(page, boxTitel, (k) => hatKnopf(k, "LN selbst hochladen") || hatKnopf(k, "🗂"));
  const karte = suche.ok ? suche.karte : karteVon(await kartenLesen(page), boxTitel);
  const i = suche.ok ? suche.i : idx;
  if (!karte) return { ok: false, grund: `aucune Baustellenbox « ${boxTitel} » dans l onglet « Ohne LN (Zeitraum) »` };
  if (!hatKnopf(karte, "LN selbst hochladen") && !hatKnopf(karte, "🗂")) {
    return { ok: false, karte,
      grund: `la box « ${boxTitel} » n offre pas « 🗂 LN selbst hochladen » : ce bouton n existe que sur une box « ohne LN » `
        + `(LnManagementView l.776 et l.789) et celle-ci porte « ${(karte.chips || []).join(" · ")} »` };
  }
  // ==========================================================
  //  LE GARDE-FOU, REPOSE ICI ET PAS SEULEMENT CHEZ L APPELANT.
  //  `lnHochladen` (managementRepository l.648-698) ecrit un rec NEUF a la
  //  cle : le Leistungsnachweis present cesse d etre celui de la box, sa
  //  Prüfung disparait, et seule une corbeille de rec en garde la trace
  //  (l.667-690). Ce refus est donc definitif pour tout depot ETRANGER : on
  //  ne depose jamais par-dessus, et l appelant rend BLOCKED. La seule
  //  exception est un depot dont l onglet « Dateien » prouve qu il est le
  //  temoin de CE lot (`eigen`, etabli par `eigeneBox`) : le remplacer ne
  //  touche que nous, et l ancienne piece part au Papierkorb du rec.
  // ==========================================================
  if (hatDepot(karte) && !eigen) {
    return { ok: false, karte, verweigert: true,
      grund: `la box « ${boxTitel} » porte DEJA un Leistungsnachweis (elle offre `
        + `${(karte.knoepfe || []).map((b) => b.text).filter((t) => /Vorschlag akzeptieren|Manuell zuordnen|Zeitraum auf alle|Aus Datencenter/.test(t)).join(" · ")}) : `
        + "deposer par-dessus remplacerait le Nachweis du Sakra — `lnHochladen` ecrit un rec neuf. La recette refuse" };
  }
  const vorherQuelle = quelleChipVon(karte);
  const pfad = temoinSchreiben(dateiName);
  let angenommen = null;
  try {
    const [chooser] = await Promise.all([
      page.waitForFileChooser({ timeout: 20000 }),
      karteKnopf(page, boxTitel, hatKnopf(karte, "LN selbst hochladen") ? "LN selbst hochladen" : "🗂", i),
    ]);
    await chooser.accept([pfad]);
    angenommen = true;
  } catch (e) {
    return { ok: false, karte, grund: `le selecteur de fichier ne s est pas ouvert : ${String((e && e.message) || e).slice(0, 160)}` };
  }
  // LA PORTE D ABORD, L ECRAN ENSUITE. `lnSelbstHochladen` (hooks.js
  // l.616-650) n emet son toast « LN hochgeladen · <box> … » qu apres le rec,
  // le Verlauf, la fermeture de la reclamation et la propagation : sous le
  // balayage cela prend jusqu a trois minutes, et une boucle de 35 s lisait
  // un ecran qui n avait pas encore repondu. On attend donc le toast (ou un
  // refus, cite), et seulement alors on relit la carte.
  const porte = await porteAbwarten(page, { erfolg: /LN hochgeladen/i, sekunden: 180 });
  const toasts = porte.toasts.map((t) => t.text);
  if (porte.fehler) {
    return { ok: false, pfad, datei: dateiName, angenommen, toasts, porte,
      grund: `la porte a refuse le depot : « ${porte.fehler.text} »` };
  }
  // L EFFET, ET C EST UN FAIT NOUVEAU, PAS UN ETAT. La boucle attendait
  // « eingereicht ou le mot Vorschlag » — vrai des le premier tour sur une box
  // qui portait deja un depot, donc AVANT que notre fichier soit ecrit ; elle
  // rendait alors l etat d AVANT, et l ancre echouait sur une ecriture reussie.
  // On exige ce qui n existait pas : la pastille de source « 🗂 »
  // (QuelleChip, l.66-71 · LN_QUELLE_META.ln_manager), absente tant qu aucun
  // LN n est arrive. Sur une box qui portait deja le temoin du lot (`eigen`),
  // la pastille etait deja la : c est alors le toast de la porte qui fait foi,
  // et le Verlauf de l appelant qui compte.
  let nach = null, quelle = null;
  for (let i2 = 0; i2 < 60; i2++) {
    nach = karteVon(await kartenLesen(page), boxTitel);
    quelle = quelleChipVon(nach);
    if (nach && statusVon(nach) === "eingereicht" && quelle && quelle.includes("🗂")
      && (eigen || porte.ok || quelle !== vorherQuelle)) break;
    await warten(500);
  }
  if (!nach || statusVon(nach) !== "eingereicht" || !quelle || !quelle.includes("🗂")) {
    // `ok:true` etait rendu inconditionnellement : `boxBestaetigen` et
    // `lnb-datei-loeschen` enchainaient sur un depot qui n avait peut-etre pas
    // eu lieu.
    return { ok: false, pfad, datei: dateiName, angenommen, karte_nachher: nach, toasts, porte,
      quelle_chip: quelle, status: statusVon(nach),
      grund: `le fichier a ete servi au selecteur (porte : ${porte.ok ? "toast « LN hochgeladen » recu" : "aucun toast en " + porte.gewartet_s + " s"}), `
        + `mais la box « ${boxTitel} » ne relit ni la pastille « ⏳ Eingereicht » ni la source « Quelle: 🗂 LN-Management » `
        + `(lues : ${(nach && nach.kopf_chips || []).join(" · ") || "aucune carte"})` };
  }
  // LE RAYON DU DEPOT, LU DANS LE TOAST. `lnSelbstHochladen` (hooks.js
  // l.616-650) propage le MEME rec a toutes les boxes de meme nom et meme
  // A-Nummer sur le von→bis, par le meme `lnHochladen` remplacant. L ecran ne
  // le dit qu ici : « LN hochgeladen · <box> → N Baustellen (<anr>) ✓ ».
  const gruppeToast = toasts.find((t) => /→\s*\d+\s+/.test(t) && /LN/i.test(t)) || null;
  const m = gruppeToast && gruppeToast.match(/→\s*(\d+)\s+/);
  const gruppe = m ? Number(m[1]) : 1;
  return { ok: true, pfad, datei: dateiName, angenommen, karte_nachher: nach,
    quelle_chip: quelle, status: statusVon(nach), toasts, porte_ok: porte.ok, porte_s: porte.gewartet_s,
    eigen_ersetzt: !!eigen, gruppe_anzahl: gruppe, gruppe_toast: gruppeToast };
}

/** « ✓ Vorschlag akzeptieren » : le Leistungszeitraum de la box est confirme,
 *  et les haken tombent sur tous ses jours. La box QUITTE alors la file de
 *  travail et se range dans le repli des boxes attribuees. */
async function vorschlagAkzeptieren(page, boxTitel) {
  const wo = await karteIndex(page, boxTitel, (k) => hatKnopf(k, "Vorschlag akzeptieren"));
  if (!wo.ok) return { ok: false, grund: wo.grund };
  const klick = await karteKnopf(page, boxTitel, "Vorschlag akzeptieren", wo.i);
  if (!klick.ok) return { ok: false, ...klick };
  // Un FAIT, attendu jusqu a trois minutes : sous le balayage la porte met ce
  // temps a rendre la main, et 35 s accusaient l ecran d une ecriture en cours.
  let fehler = null;
  for (let i = 0; i < 360; i++) {
    await warten(500);
    const toasts = (await toastsHolen(page)).filter((t) => /^(err|warn)$/.test(t.typ));
    if (toasts.length) { fehler = toasts[0]; break; }
    await zugeordneteZeigen(page);
    const alle = await kartenLesen(page);
    const k = kartenVon(alle, boxTitel).find((x) => statusVon(x) === "akzeptiert" && !ohneLn(x));
    if (k) return { ok: true, klick, karte: k, index: k.i };
  }
  const k = karteVon(await kartenLesen(page), boxTitel);
  return { ok: false, klick, karte: k, fehler,
    grund: fehler
      ? `la porte a refuse « ✓ Vorschlag akzeptieren » : « ${fehler.text} »`
      : `apres « ✓ Vorschlag akzeptieren », la box « ${boxTitel} » ne relit pas la pastille « Akzeptiert » en 3 min `
        + `(pastilles lues : ${(k && k.chips || []).join(" · ") || "aucune carte"})` };
}

/** Fabrique une box CONFIRMEE : on depose un LN si la box n en a pas, puis on
 *  accepte le Vorschlag. Rend la box telle que l ecran la redit. */
/** Fabrique une box CONFIRMEE, ET SEULEMENT SUR CE QU ELLE A FABRIQUE. La
 *  version precedente acceptait volontiers le « Vorschlag » d une box qui
 *  portait deja le Nachweis d un Sakra : elle confirmait donc, au nom du banc,
 *  un Leistungszeitraum trouve dans le monde, et le retrait qui suit pouvait
 *  echouer sans que rien ne le remette. On exige desormais une box SANS depot,
 *  on y pose notre propre temoin, et on accepte CE temoin. */
async function boxBestaetigen(page, boxTitel, dateiName, { eigen = false } = {}) {
  const karten = await kartenLesen(page);
  const karte = karteVon(karten, boxTitel);
  if (!karte) return { ok: false, grund: `aucune Baustellenbox « ${boxTitel} » dans la semaine affichee` };
  if (statusVon(karte) === "akzeptiert" && !ohneLn(karte)) return { ok: true, schon: true, karte };
  if (hatDepot(karte) && !eigen) {
    return { ok: false, karte,
      grund: `la box « ${boxTitel} » porte deja un Leistungsnachweis : la confirmer reviendrait a prendre une `
        + "decision de Prüfung au nom du banc sur un document de la campagne, et le retrait qui suit ne peut "
        + "etre garanti dans tous les chemins de sortie. La recette refuse et cherche une box vide" };
  }
  // Le temoin est deja la (ancre precedente du meme tour, ou tour d hier) et
  // l onglet « Dateien » a prouve qu il est a nous : on accepte SON Vorschlag,
  // sans en deposer un second.
  let hochgeladen = null;
  if (hatDepot(karte) && eigen) {
    hochgeladen = { ok: true, uebernommen: true, karte, gruppe_anzahl: 1 };
  } else {
    hochgeladen = await lnHochladenAufBox(page, boxTitel, dateiName, null, { eigen });
    if (!hochgeladen.ok) return { ok: false, hochgeladen, grund: hochgeladen.grund };
  }
  const akzeptiert = await vorschlagAkzeptieren(page, boxTitel);
  if (!akzeptiert.ok) return { ok: false, hochgeladen, akzeptiert, grund: akzeptiert.grund };
  return { ok: true, hochgeladen, akzeptiert, karte: akzeptiert.karte, index: akzeptiert.index };
}

/** La premiere Baustelle de la liste de preference dont la carte satisfait
 *  `passt`, sinon la premiere carte qui la satisfait. Rend aussi ce qui a ete
 *  ecarte, pour qu un BLOCKED nomme ce que l ecran offrait vraiment. */
function karteWaehlen(karten, bevorzugt, passt, { kasten = null, meiden = [], nurEigen = false } = {}) {
  // 24.09.2026 — UNE BOX DE LA FAMILLE lnb NE SERT QUE SON ANCRE. Demandee
  // (`kasten` = son titre), elle est la seule candidate ; non demandee, elle
  // n est jamais prise (le « premier Kasten BE-EL2 » l aurait ete).
  if (kasten && istLnbKasten(kasten)) {
    const eigene = (karten || []).find((k) => istKasten(k.titel, kasten) && passt(k));
    if (eigene) return { karte: eigene, bevorzugt: true, weg: `box ${kasten}` };
    const da = (karten || []).filter((k) => istKasten(k.titel, kasten));
    return { karte: null, bevorzugt: false, nurEigen: true, lnbBox: kasten,
      grund: da.length
        ? `la box « ${kasten} » est a l ecran (${da.length} carte(s)) mais n offre pas le geste (pastilles : ${da.map((k) => (k.chips || []).join(" · ")).join(" | ")})`
        : `la box « ${kasten} » n est pas a l ecran`,
      angeboten: (karten || []).filter((k) => istLnbKasten(k.titel)).map((k) => ({ titel: k.titel, tag: k.tag, chips: k.chips })) };
  }
  // 17.09.2026 — LE KASTEN DU LOT VOISIN D ABORD. Quand une carte du Kasten
  // « BE-EL2 Probekasten » (pose par einsatzleiter-2, sans LN, hommes du
  // monde) offre le geste, on la prend AVANT toute Baustelle de la campagne :
  // un « per WhatsApp erhalten », une Klärung ou une relance y touchent un
  // objet fabrique pour le balayage, pas l oracle VT2609. La preference par
  // Baustelle reste le second choix, et n importe quelle carte le troisieme.
  // 24.09.2026 — ET LE KASTEN DU ROLE : `kasten` passe en tete (le
  // Anforderungskasten pour la reclamation), `meiden` ecarte les Kasten dont
  // un autre geste a besoin intacts, et `nurEigen` interdit la campagne
  // (geste irreversible : aucune porte ne le defait).
  const el2Kand = (karten || []).filter((k) => k.titel.includes(EIGENE_BOX) && !istLnbKasten(k.titel) && passt(k)
    && !meiden.some((m) => istKasten(k.titel, m)));
  const el2 = (kasten && el2Kand.find((k) => istKasten(k.titel, kasten)))
    || el2Kand.find((k) => istKasten(k.titel, PROBE_KASTEN)) || el2Kand[0];
  if (el2) return { karte: el2, bevorzugt: true, weg: `Kasten ${EIGENE_BOX}` };
  if (nurEigen) {
    // 24.09.2026 — les cartes de la campagne qui auraient offert le geste
    // sont NOMMEES, jamais touchees (tour 4 : Klärung ouverte sur B01).
    const kampagne = (karten || []).filter((k) => !k.titel.includes(EIGENE_BOX) && passt(k));
    return { karte: null, bevorzugt: false, nurEigen: true,
      grund: `aucune carte d un Kasten « ${EIGENE_BOX} » n offre le geste${meiden.length ? ` (hors ${meiden.join(", ")})` : ""}`
        + (kampagne.length ? ` ; ${kampagne.length} carte(s) de la campagne l offrent (${kampagne.slice(0, 4).map((k) => k.titel).join(" · ")}) et ne sont PAS touchees : ce lot n ecrit rien de neuf sur un objet de la campagne` : "")
        + ". Precondition : le moyeu BE-EL2 (semoir « be-hub » du lot einsatzleiter-2)",
      angeboten: (karten || []).map((k) => ({ titel: k.titel, tag: k.tag, chips: k.chips })) };
  }
  const bevorzugtName = bName(bevorzugt);
  const erste = (karten || []).find((k) => k.titel.includes(bevorzugtName) && passt(k));
  if (erste) return { karte: erste, bevorzugt: true, weg: `Baustelle preferee ${bevorzugtName}` };
  const andere = (karten || []).find((k) => passt(k));
  if (andere) return { karte: andere, bevorzugt: false, weg: "premiere carte qui offre le geste" };
  return { karte: null, bevorzugt: false,
    angeboten: (karten || []).map((k) => ({ titel: k.titel, tag: k.tag, chips: k.chips })) };
}

// ============================================================
//  LES DIX GESTES
// ============================================================
export const GESTE = {

  // ----------------------------------------------------------
  //  S167 · Leistungsnachweise › Uploader lui-meme un LN (3ᵉ source).
  //
  //  La fiche : « Écran → sélecteur de fichier sur une case "ohne LN" ou une
  //  box. Porte lnHochladen(...). Écrit st:"hochgeladen", quelle:"ln_manager"
  //  (distinct de "sakra", traçable). Trace : ln_hochgeladen. » Et « Et
  //  ensuite : reste à prüfen/zuordnen ».
  //
  //  LA RELECTURE TIENT EN TROIS FAITS, tous a l ecran :
  //   1. la pastille de la box passe « ⏳ EINGEREICHT » — c est `mapStatus`
  //      (logic.js l.122 : « hochgeladen » → « eingereicht »), donc le
  //      depot n est PAS la Prüfung, exactement ce que dit la fiche ;
  //   2. la carte porte la pastille de source « QUELLE: 🗂 LN-MANAGEMENT »
  //      (QuelleChip, l.66-71) : c est ce qui distingue cette 3ᵉ source des
  //      deux autres, et c est le coeur de la fonction ;
  //   3. apres rechargement, le Verlauf porte UNE LIGNE DE PLUS
  //      « LN vom LN-Management hochgeladen » sur cette Baustelle
  //      (VERLAUF_LABEL.ln_hochgeladen) — un COMPTE avant et apres, jamais une
  //      presence : la campagne a depose sur ces memes Baustellen pendant
  //      quatorze jours, et une ligne deja la etait vraie avant le clic.
  //  Le premier fait vient de React, le troisieme du serveur : on prend les
  //  deux, jamais le premier seul.
  //
  //  ET LA BOX EST VIDE. Le bouton existe aussi sur une box qui porte deja son
  //  Nachweis ; y deposer le detruirait. L ancre ne choisit que des boxes que
  //  l ecran dit vides, et rend BLOCKED quand il n en reste aucune.
  // ----------------------------------------------------------
  "lnb-ln-hochladen": async (page, o) => {
    const lu = { anker: "lnb-ln-hochladen", bevorzugt: bName(BEVORZUGT.hochladen), tag: TAG };
    await toastsHorchen(page);
    // LA SEMAINE DU GESTE, ET ELLE SEULE. Le repli sur la semaine du 29.09 ne
    // menait qu a des boxes de la campagne qui portent leur LN ; la box vide
    // que ce geste attend vit dans la semaine du 05.10 (jeudi 08.10, Kasten
    // BE-EL2), et `lnBaustellenboxen` la liste sans regarder la date.
    const auf = await aufstellen(page, o, { reiterName: "Ohne LN (Zeitraum)" });
    lu.aufstellung = auf;
    if (!auf.ok) return { statut: "BLOCKED", lu, grund: auf.grund };
    lu.woche = auf.woche;
    // Les temoins deja poses par ce lot, lus dans « Dateien » AVANT de choisir.
    const zeugen = await zeugenLesen(page);
    lu.zeugen = { ok: zeugen.ok, eigen: [...zeugen.eigen], fremd: [...zeugen.fremd], grund: zeugen.grund };
    if (!zeugen.ok) return { statut: "BLOCKED", lu, grund: zeugen.grund };
    await zugeordneteZeigen(page);
    const karten = await kartenLesen(page);
    lu.karten = karten.map((k) => ({ titel: k.titel, tag: k.tag, chips: k.chips,
      depot: hatDepot(k), eigen: eigeneBox(k, zeugen), knoepfe: (k.knoepfe || []).map((b) => b.text) }));
    // LE FILTRE PORTE LE REFUS. « 🗂 LN selbst hochladen » existe dans LES
    // DEUX panneaux : le prendre seul, c est deposer aussi bien sur une box
    // vide que sur une box qui porte le Nachweis d un Sakra. `depotBoxWaehlen`
    // ne retient qu une box vide ou une box dont le seul depot est le temoin
    // de ce lot, le Kasten BE-EL2 d abord.
    // 24.09.2026 — SA box : « BE-EL2 LNB-Hochladen <jour> » (semoir lnb-boxen).
    const wahl = depotBoxWaehlen(karten, BEVORZUGT.hochladen, zeugen, { kasten: lnbTitel(LNB_ROLLE.HOCHLADEN, TAG) });
    lu.box_wahl = { weg: wahl.weg, kandidaten: wahl.kandidaten, grund: wahl.grund || null };
    if (!wahl.karte) {
      lu.angeboten = wahl.angeboten;
      return { statut: "BLOCKED", lu,
        grund: `aucune Baustellenbox libre pour ce geste dans la semaine « ${(auf.woche && auf.woche.woche) || "?"} » : ${wahl.grund}` };
    }
    lu.box = wahl.karte.titel;
    lu.box_eigen = eigeneBox(wahl.karte, zeugen);
    lu.box_index = wahl.karte.i;
    lu.karte_vorher = wahl.karte;

    const stand = await verlaufStand(page, { aktion: "LN vom LN-Management hochgeladen",
      stueck: wahl.karte.titel, zurueck: "Ohne LN (Zeitraum)" });
    lu.verlauf_vorher = stand;
    if (!stand.ok) return { statut: "BLOCKED", lu, grund: stand.grund };
    await zugeordneteZeigen(page);

    const datei = `${PRAEFIX}hochladen-${Date.now()}.png`;
    const hoch = await lnHochladenAufBox(page, wahl.karte.titel, datei, lu.box_index, { eigen: lu.box_eigen });
    lu.hochladen = hoch;
    lu.toasts = hoch.toasts || [];
    if (!hoch.ok) {
      return { statut: hoch.verweigert ? "BLOCKED" : (hoch.karte ? "FAIL" : "BLOCKED"), lu, grund: hoch.grund };
    }
    weltNotiz(lu, `Leistungsnachweis temoin « ${datei} » (BE-LNB) depose sur la Baustellenbox « ${wahl.karte.titel} » `
      + (lu.box_eigen
        ? "(elle ne portait que le temoin precedent de ce lot, parti au Papierkorb du rec, managementRepository l.667-690)"
        : "(box qui n en portait aucun)")
      + " — il reste en place : la fiche ne connait aucune porte qui le retire, seule « 🗑 Datei löschen » (S168) "
      + "l enverrait a la corbeille, et c est l objet d une autre ancre");

    // LE RAYON DU DEPOT, DECLARE. Un seul depot peut reecrire N recs : toutes
    // les boxes de meme nom et meme A-Nummer sur le von→bis
    // (`gleicheBaustellenLnRec`, hooks.js l.549-570). L ecran ne le dit
    // qu apres coup ; on le lit, et on ne rend pas un PASS muet.
    lu.gruppe_anzahl = hoch.gruppe_anzahl;
    if ((hoch.gruppe_anzahl || 1) > 1) {
      weltNotiz(lu, `ATTENTION PUPITRE : le depot s est propage a ${hoch.gruppe_anzahl} Baustellenboxen de meme nom `
        + `et meme A-Nummer (toast lu : « ${hoch.gruppe_toast} »). Les boxes soeurs ont recu le MEME rec par le meme `
        + "`lnHochladen` remplacant : celles qui portaient un Nachweis ne le portent plus (la piece part au Papierkorb "
        + "du rec, managementRepository l.667-690, sa Prüfung est perdue). La recette ne peut pas borner ce rayon "
        + "d avance, l ecran ne le dit qu ici — le Kasten BE-EL2 n a ni A-Nummer ni jumelle, ce cas ne le concerne pas");
    }

    const nach = hoch.karte_nachher;
    lu.status_nachher = statusVon(nach);
    lu.chips_nachher = (nach && nach.kopf_chips) || [];
    lu.quelle_chip = hoch.quelle_chip;

    // RELIRE SANS RECHARGER D ABORD : le toast est venu apres `logEreignis`,
    // le Verlauf refetche doit deja porter la ligne. Puis la file, puis UN
    // rechargement, et seulement alors le jugement.
    const ohneReload = await verlaufStand(page, { aktion: "LN vom LN-Management hochgeladen",
      stueck: wahl.karte.titel, zurueck: null });
    lu.verlauf_ohne_reload = ohneReload;
    const verl = await verlaufNachLaden(page, o, { tagISO: lu.tag });
    lu.verlauf = verl;
    if (!verl.ok) return { statut: "FAIL", lu, grund: `le depot se relit a l ecran mais le Verlauf n est pas atteint : ${verl.grund}` };
    const nachher = await verlaufZaehlen(page, "LN vom LN-Management hochgeladen", wahl.karte.titel);
    lu.verlauf_nachher = nachher;
    lu.verlauf_delta = nachher.anzahl - stand.anzahl;
    lu.verlauf_zeile = imVerlauf(verl.zeilen, "LN vom LN-Management hochgeladen", wahl.karte.titel);
    if (lu.verlauf_delta < 1) {
      const inFlight = verl.geladen && verl.geladen.schreibungen && !verl.geladen.schreibungen.ok;
      return { statut: inFlight ? "BLOCKED" : "FAIL", lu,
        grund: `apres rechargement, le Verlauf ne porte AUCUNE ligne « LN vom LN-Management hochgeladen » DE PLUS `
          + `pour « ${ohneBild(wahl.karte.titel)} » (${stand.anzahl} avant, ${ohneReload.ok ? ohneReload.anzahl : "?"} sans rechargement, `
          + `${nachher.anzahl} apres)`
          + (inFlight
            ? ` : la page ecrivait encore au rechargement (${verl.geladen.schreibungen.inFlight} en vol apres 120 s) — `
              + "le fait n a peut-etre jamais atteint le serveur, et l ecran ne peut pas en etre accuse"
            : " : le depot n a pas ete garde par le serveur. Une ligne deja presente ne prouve rien, la campagne "
              + "en a pose avant nous") };
    }
    return { statut: "PASS", lu };
  },

  // ----------------------------------------------------------
  //  S167 · Leistungsnachweise › « per WhatsApp / analog erhalten ».
  //
  //  La fiche : « Écran → "Als erhalten markieren". Porte alsErhalten(...).
  //  Écrit st:"whatsapp" — statut qui se mappe déjà en "akzeptiert" côté
  //  lecture. Le chantier passe directement "akzeptiert" — pas d'étape de
  //  Prüfung supplémentaire. »
  //
  //  LE BOUTON EST SUR LA CARTE DU JOUR, pas sur la box : LnManagementView
  //  l.475, « 📱 per WhatsApp erhalten ✓ », rendu quand `e.needsLn` et que le
  //  LN n est PAS deja « eingereicht ». On joue donc sous « Nach Tag ».
  //
  //  CE GESTE TOUCHE LE MONDE ET NE SE DEFAIT PAS. Il ne peut pas se jouer sur
  //  un objet fabrique : la fiche le pose sur un Baustellen-Tag TROUVE. Il
  //  ecrit st:"whatsapp", pose le haken LN, inscrit le LN-Management comme
  //  `pruefer`, previent le Sakra, rend la journee facturable et deplace la
  //  statistique Sakra-Qualität — sur un Nachweis que personne n a jamais vu.
  //  Aucun ecran ne le defait. Il est donc DECLARE : dans l en-tete du
  //  fichier, et dans `lu.welt_veraendert`, pour que le rapport le porte au
  //  pupitre au lieu de le laisser dans le detail d une mesure.
  //
  //  LA RELECTURE, ET ELLE EST CONTRAIGNANTE. Le hook pose aussi le haken
  //  (`setHaken(e,"ln",true)`, hooks.js l.654) : la carte du jour QUITTE la
  //  file « ohne LN/RE » si elle n avait plus que le LN a rendre — c est le cas
  //  ATTENDU. Le repli etait donc la mesure principale, et il etait calcule
  //  puis abandonne : `status_nachher` valait null et le test etait saute. On
  //  exige desormais l un des deux temoins d ecran :
  //   · la carte du jour relit « ✓ AKZEPTIERT », ou
  //   · la pastille de CE JOUR dans la box du chantier passe de « LN? » (ambre)
  //     a « ✓ » (verte) — `.ln-card-z .wchip`, l.703-708 : c est exactement le
  //     haken pose, lu la ou l ecran le peint.
  //  Et, cote serveur, UNE LIGNE DE PLUS « LN als erhalten markiert » sur cette
  //  Baustelle : un compte avant / apres, jamais une presence.
  // ----------------------------------------------------------
  "lnb-als-erhalten": async (page, o) => {
    const lu = { anker: "lnb-als-erhalten", bevorzugt: bName(BEVORZUGT.erhalten) };
    await toastsHorchen(page);
    let auf = null, karten = [], wahl = null;
    for (const tagISO of TAGE_KANDIDATEN) {
      auf = await aufstellen(page, o, { reiterName: "Nach Tag", tagISO });
      if (!auf.ok) continue;
      karten = await kartenLesen(page);
      // 24.09.2026 (tour 4) — PLUS SUR LA CAMPAGNE (`nurEigen`). Le Probekasten
      // porte notre temoin des les premieres ancres : son jour n offre plus le
      // bouton, et `karteWaehlen` retombait sur la Baustelle preferee. Au tour
      // 4, « 🛠 VT2609-B05 Darmstadt » du Di 06.10.26 a ete marque ainsi
      // (Verlauf +1, toast « LN als erhalten markiert — Haken gesetzt ✓ ») :
      // st « whatsapp », pruefer LN-Management, cloche au Sakra — et AUCUNE
      // porte ne le defait (managementRepository.alsErhalten, hooks.js
      // alsErhalten). Meme classe que le depot supprime le 23.09. Le
      // Zielkasten et l Anforderungskasten sont ecartes : le haken les sortirait
      // de « ohne LN ». Sans jour BE-EL2 qui offre le bouton : BLOCKED.
      // 24.09.2026 — SA box : « BE-EL2 LNB-Erhalten <jour> », neuve a chaque tour
      // (le geste est irreversible : c est le semis qui rend le jour « ohne LN »).
      wahl = karteWaehlen(karten, BEVORZUGT.erhalten, (k) => hatKnopf(k, "per WhatsApp erhalten"),
        { kasten: lnbTitel(LNB_ROLLE.ERHALTEN, TAG), meiden: [ZIEL_KASTEN, ANFORDERUNGS_KASTEN], nurEigen: true });
      if (wahl.karte) { lu.woche = auf.woche; lu.tag = tagISO; break; }
    }
    lu.aufstellung = auf;
    if (!auf || !auf.ok) return { statut: "BLOCKED", lu, grund: (auf && auf.grund) || "ecran inatteignable" };
    lu.karten = karten.map((k) => ({ titel: k.titel, tag: k.tag, chips: k.chips }));
    if (wahl && !wahl.karte && wahl.nurEigen) {
      return { statut: "BLOCKED", lu,
        grund: `aucun Baustellen-Tag de la box « ${lnbTitel(LNB_ROLLE.ERHALTEN, TAG)} » n offre `
          + "« 📱 per WhatsApp erhalten ✓ » : le geste est irreversible (st « whatsapp », haken, pruefer ; "
          + "aucune porte ne le defait) et ne se joue que sur SA box, jamais sur un jour de la campagne ni du moyeu"
          + `${wahl.grund ? ` (${wahl.grund})` : ""}. Precondition : ce jour « ohne LN », sans Nachweis « eingereicht » — ${lnbVoraussetzung(LNB_ROLLE.ERHALTEN, TAG)}` };
    }
    if (!wahl || !wahl.karte) {
      return { statut: "BLOCKED", lu,
        grund: "aucune carte de l onglet « Nach Tag » n offre « 📱 per WhatsApp erhalten ✓ » : ce bouton n existe que sur "
          + "un Baustellen-Tag encore « ohne LN » dont le Nachweis n est pas deja « eingereicht » (LnManagementView l.466-476)" };
    }
    lu.baustelle = wahl.karte.titel;
    lu.jour = wahl.karte.tag;
    lu.bevorzugt_genommen = wahl.bevorzugt;
    lu.karte_vorher = wahl.karte;
    lu.karte_index = wahl.karte.i;
    // Le jour, tel que l ecran l ECRIT (« Mo 05.10.26 ») : son premier mot est
    // la meme abreviation que la pastille de jour de la box (`tt(DAYS_S[d])`),
    // dans la meme langue. C est par lui qu on retrouvera CE jour-la.
    lu.tag_kuerzel = n(wahl.karte.tag).split(" ")[0] || null;

    const stand = await verlaufStand(page, { aktion: "LN als erhalten markiert",
      stueck: wahl.karte.titel, zurueck: "Nach Tag" });
    lu.verlauf_vorher = stand;
    if (!stand.ok) return { statut: "BLOCKED", lu, grund: stand.grund };

    const wo = await karteIndex(page, wahl.karte.titel, (k) => hatKnopf(k, "per WhatsApp erhalten"));
    if (!wo.ok) return { statut: "BLOCKED", lu, grund: wo.grund };
    lu.karte_index = wo.i;
    const klick = await karteKnopf(page, wahl.karte.titel, "per WhatsApp erhalten", wo.i);
    lu.klick = klick;
    if (!klick.ok) return { statut: "BLOCKED", lu, grund: klick.grund };
    weltNotiz(lu, `Schicht « ${wahl.karte.titel} » du ${wahl.karte.tag} marquee « LN per WhatsApp erhalten » `
      + "(st:whatsapp, haken LN pose, LN-Management inscrit comme pruefer, Sakra prevenu, journee facturable) — "
      + (wahl.karte.titel.includes(EIGENE_BOX)
        ? `objet du Kasten ${EIGENE_BOX} pose par ${EL2_LOT} pour le balayage, pas de la campagne`
        : "objet TROUVE dans le monde") + ", et AUCUN ecran ne defait ce geste");

    // LA PORTE D ABORD : `alsErhalten` (hooks.js l.652-660) n emet « LN als
    // erhalten markiert — Haken gesetzt ✓ » qu apres le rec, le haken, la
    // cloche au Sakra et le Verlauf. Sous le balayage cela prend des minutes ;
    // la carte, elle, quitte la file des que React a pose le haken, ce qui ne
    // dit rien du serveur. On attend le toast (ou le refus), puis on relit.
    const porte = await porteAbwarten(page, { erfolg: /als erhalten markiert/i, sekunden: 180 });
    lu.porte = { ok: porte.ok, gewartet_s: porte.gewartet_s, ausgelaufen: !!porte.ausgelaufen,
      fehler: porte.fehler && porte.fehler.text };
    lu.toasts = porte.toasts.map((t) => t.text);
    if (porte.fehler) return { statut: "BLOCKED", lu, grund: `la porte a refuse le marquage : « ${porte.fehler.text} »` };

    let nach = null;
    for (let i = 0; i < 20; i++) {
      // 24.09.2026 (tour 4, S167) — MEME BAUSTELLE, DEUX JOURS : « VT2609-B05
      // Darmstadt » revient a la fois le Di 06.10.26 (la carte marquee) et le
      // Mi 07.10.26 (une carte voisine, jamais touchee). `karteVon(..., titel)`
      // seul rend la PREMIERE carte de ce titre dans la liste RELUE — et des
      // que le Di06 passe « akzeptiert » il quitte la file « ohne LN » et
      // change de rang (rangOf, management.js), si bien que la premiere carte
      // « VT2609-B05 Darmstadt » de la liste redevient celle du Mi07, encore
      // « angefordert ». Le FAIL relu (« la carte du jour relit encore
      // angefordert ») mesurait cette DEUXIEME carte, pas celle qui avait ete
      // cliquee. On revise donc au jour exact que `wahl.karte.tag` a nomme
      // avant le clic (meme idiome que kartenVon(...).find(...) plus bas dans
      // ce fichier, l.2121-2122), et seulement a defaut de ce jour precis on
      // retombe sur la premiere carte de ce titre.
      const alle = await kartenLesen(page);
      nach = kartenVon(alle, wahl.karte.titel).find((k) => k.tag === wahl.karte.tag)
        || karteVon(alle, wahl.karte.titel);
      if (!nach || statusVon(nach) === "akzeptiert") break;
      await warten(500);
    }
    lu.karte_nachher = nach;
    lu.status_nachher = statusVon(nach);

    // Le serveur, pas React : on recharge et on compte.
    const verl = await verlaufNachLaden(page, o, { tagISO: lu.tag });
    lu.verlauf = verl;
    if (!verl.ok) return { statut: "FAIL", lu, grund: `le marquage est pose mais le Verlauf n est pas atteint : ${verl.grund}` };
    const nachher = await verlaufZaehlen(page, "LN als erhalten markiert", wahl.karte.titel);
    lu.verlauf_nachher = nachher;
    lu.verlauf_delta = nachher.anzahl - stand.anzahl;
    lu.verlauf_zeile = imVerlauf(verl.zeilen, "LN als erhalten markiert", wahl.karte.titel);

    // LE TEMOIN D ECRAN, EXIGE ET NON PLUS COLLECTE.
    const aufBox = await aufstellen(page, o, { reiterName: "Ohne LN (Zeitraum)", tagISO: lu.tag });
    lu.aufstellung_box = aufBox;
    if (aufBox.ok) {
      await zugeordneteZeigen(page);
      const box = karteVon(await kartenLesen(page), wahl.karte.titel);
      lu.box_nachher = box ? { titel: box.titel, kopf_chips: box.kopf_chips, tag_chips: box.tag_chips } : null;
      lu.box_status = statusVon(box);
      lu.tag_chip = lu.tag_kuerzel && box
        ? ((box.tag_chips || []).find((c) => n(c.text).startsWith(lu.tag_kuerzel)) || null)
        : null;
      lu.haken_gesetzt = !!(lu.tag_chip && /✓/.test(lu.tag_chip.text));
    }

    if (lu.verlauf_delta < 1) {
      const inFlight = verl.geladen && verl.geladen.schreibungen && !verl.geladen.schreibungen.ok;
      return { statut: inFlight ? "BLOCKED" : "FAIL", lu,
        grund: `apres rechargement, le Verlauf ne porte aucune ligne « LN als erhalten markiert » DE PLUS pour `
          + `« ${ohneBild(wahl.karte.titel)} » (${stand.anzahl} avant, ${nachher.anzahl} apres)`
          + (inFlight
            ? ` : la page ecrivait encore au rechargement (${verl.geladen.schreibungen.inFlight} en vol apres 120 s), `
              + "le fait n a peut-etre jamais atteint le serveur"
            : ` : le marquage n a pas ete garde (porte : ${lu.porte.ok ? "toast de succes recu" : "aucun toast en " + lu.porte.gewartet_s + " s"})`) };
    }
    if (lu.status_nachher && lu.status_nachher !== "akzeptiert") {
      return { statut: "FAIL", lu,
        grund: `le Verlauf porte le marquage mais la carte du jour relit encore « ${lu.status_nachher} » : `
          + "« whatsapp » doit se lire « akzeptiert » (mapStatus, logic.js l.130-132)" };
    }
    if (lu.status_nachher !== "akzeptiert" && !lu.haken_gesetzt && lu.box_status !== "akzeptiert") {
      return { statut: "FAIL", lu,
        grund: `le Verlauf a garde le marquage, mais AUCUN temoin d ecran ne le redit : la carte du jour a quitte la `
          + `file (attendu) et la box « ${wahl.karte.titel} » ne montre ni la pastille « ✓ » sur le jour `
          + `« ${lu.tag_kuerzel || "?"} » (lue : « ${(lu.tag_chip && lu.tag_chip.text) || "aucune"} ») ni le statut `
          + `« ✓ Akzeptiert » (lu : « ${lu.box_status || "aucun"} »). Un geste avale par la file et un geste pose `
          + "se ressemblent : c est ce temoin qui les separe" };
    }
    return { statut: "PASS", lu };
  },

  // ----------------------------------------------------------
  //  S167 · Leistungsnachweise › Zuordnung zurücknehmen (Leistungszeitraum
  //  confirmé, retiré).
  //
  //  La fiche : « la box doit être actuellement confirmée ("Für diese
  //  Baustelle ist kein Leistungszeitraum bestätigt" sinon) ; motif
  //  obligatoire ; remet bestaetigt:false, tage:[] ; le hook décoche le haken
  //  LN sur tous les jours qui l'avaient reçu ; les jours redeviennent "ohne
  //  LN" ; trace ln_zeitraum_aufgehoben ; mois clos → refus. »
  //
  //  LA PRECONDITION SE FABRIQUE A L ECRAN. Une box « confirmee » au sens de
  //  la PORTE est une box dont le `boxRec` porte `bestaetigt:true` — ce qui
  //  n arrive que par « ✓ Vorschlag akzeptieren » ou « 🗓 Manuell zuordnen ».
  //  L ECRAN, lui, offre aussi le bouton quand les seuls haken du plan
  //  suffisent a rendre la box « akzeptiert » (`bestaetigt` de
  //  management.js l.474 est un OU), et la porte refuse alors net. On ne
  //  prend donc pas une box trouvee confirmee : on en CONFIRME une
  //  soi-meme (depot + Vorschlag), et le retrait porte sur celle-la.
  //  ET CETTE BOX-LA EST VIDE. Accepter le « Vorschlag » d une box qui porte
  //  deja le Nachweis d un Sakra, c est prendre a sa place la decision de
  //  Prüfung ; si le retrait echouait ensuite, le document resterait confirme
  //  et rien, dans aucun chemin de sortie, ne le remettrait. Le lot depose
  //  donc son propre temoin sur une box sans Nachweis, et rend BLOCKED quand
  //  il n en trouve aucune.
  //
  //  LA RELECTURE : la box redescend dans la file de travail, reprend la
  //  pastille rouge « OHNE LN », ses pastilles de jour repassent de « ✓ » a
  //  « LN? », et le Verlauf porte `ln_zeitraum_aufgehoben` — une action SANS
  //  libelle dans VERLAUF_LABEL, donc rendue par son nom technique (voir le
  //  rapport de ce lot).
  // ----------------------------------------------------------
  "lnb-box-zuordnung-aufheben": async (page, o) => {
    const lu = { anker: "lnb-box-zuordnung-aufheben", bevorzugt: bName(BEVORZUGT.aufheben) };
    await toastsHorchen(page);
    const auf = await aufstellen(page, o, { reiterName: "Ohne LN (Zeitraum)" });
    lu.aufstellung = auf;
    if (!auf.ok) return { statut: "BLOCKED", lu, grund: auf.grund };
    lu.woche = auf.woche;
    // Les temoins deja poses par ce lot, lus dans « Dateien » AVANT de choisir :
    // trois ancres de ce lot se partagent l unique Kasten BE-EL2, et un rejeu
    // doit reconnaitre son fait d hier au lieu d exiger une seconde box vide.
    const zeugen = await zeugenLesen(page);
    lu.zeugen = { ok: zeugen.ok, eigen: [...zeugen.eigen], fremd: [...zeugen.fremd], grund: zeugen.grund };
    if (!zeugen.ok) return { statut: "BLOCKED", lu, grund: zeugen.grund };
    await zugeordneteZeigen(page);
    const karten = await kartenLesen(page);
    lu.karten = karten.map((k) => ({ titel: k.titel, tag: k.tag, chips: k.chips,
      depot: hatDepot(k), eigen: eigeneBox(k, zeugen) }));

    // ON NE CONFIRME QUE CE QU ON A FABRIQUE. Le filtre acceptait une box qui
    // offrait deja « ✓ Vorschlag akzeptieren » : la precondition se fabriquait
    // alors en prenant une DECISION de Prüfung, au nom du banc, sur le
    // Leistungsnachweis d un Sakra — et si le retrait echouait ensuite, rien
    // ne le remettait. On exige une box SANS depot etranger : le temoin, le
    // Zeitraum et le retrait portent tous sur un objet de ce lot — vide, ou
    // portant le seul temoin que ce lot y a deja pose.
    // 24.09.2026 — SA box : « BE-EL2 LNB-Aufheben <jour> » (semoir lnb-boxen).
    const wahl = depotBoxWaehlen(karten, BEVORZUGT.aufheben, zeugen, { kasten: lnbTitel(LNB_ROLLE.AUFHEBEN, TAG) });
    lu.box_wahl = { weg: wahl.weg, kandidaten: wahl.kandidaten, grund: wahl.grund || null };
    if (!wahl.karte) {
      lu.angeboten = wahl.angeboten;
      return { statut: "BLOCKED", lu,
        grund: "aucune Baustellenbox libre pour ce geste : la precondition — un Leistungszeitraum "
          + "confirme PAR LA PORTE — ne se fabrique que sur une box sans Nachweis etranger, en y deposant un temoin "
          + "puis en acceptant SON Vorschlag. Confirmer une box qui porte le document d un Sakra serait decider a sa "
          + `place. ${wahl.grund}` };
    }
    lu.box = wahl.karte.titel;
    lu.box_eigen = eigeneBox(wahl.karte, zeugen);

    // Le Verlauf rend le LIBELLE (management.js l.919 : « LN-Zeitraum
    // aufgehoben »), plus le nom technique : compter « ln_zeitraum_aufgehoben »
    // donnait 0 avant et 0 apres sur un retrait parfaitement trace.
    const stand = await verlaufStand(page, { aktion: "LN-Zeitraum aufgehoben",
      stueck: wahl.karte.titel, zurueck: "Ohne LN (Zeitraum)" });
    lu.verlauf_vorher = stand;
    if (!stand.ok) return { statut: "BLOCKED", lu, grund: stand.grund };
    await zugeordneteZeigen(page);

    const bereit = await boxBestaetigen(page, wahl.karte.titel, `${PRAEFIX}aufheben-${Date.now()}.png`, { eigen: lu.box_eigen });
    lu.vorbereitung = bereit;
    if (!bereit.ok) return { statut: "BLOCKED", lu, grund: `precondition non obtenue — ${bereit.grund}` };
    weltNotiz(lu, (bereit.hochgeladen && bereit.hochgeladen.uebernommen
      ? "Le temoin (BE-LNB) deja present de ce lot a ete repris, puis son Leistungszeitraum confirme, sur la Baustellenbox "
      : "Leistungsnachweis temoin (BE-LNB) depose puis Leistungszeitraum confirme sur la Baustellenbox ")
      + `« ${wahl.karte.titel} » (${wahl.weg}), pour pouvoir jouer le retrait sur un objet de ce lot ; le retrait `
      + "qui suit est la sortie que la fiche connait, le temoin lui-meme reste (aucune porte de cette fiche ne le retire)");
    if (bereit.hochgeladen && (bereit.hochgeladen.gruppe_anzahl || 1) > 1) {
      weltNotiz(lu, `ATTENTION PUPITRE : ce depot temoin s est propage a ${bereit.hochgeladen.gruppe_anzahl} `
        + `Baustellenboxen de meme nom et meme A-Nummer (toast : « ${bereit.hochgeladen.gruppe_toast} »)`);
    }

    // LA CARTE SE DESIGNE PAR SA PLACE ET SON NOM. Une fois confirmee, la box
    // QUITTE la file de travail et descend dans le repli `<details
    // class="ln-done">` (l.986-989) — et la file du haut peut porter une
    // AUTRE carte du meme nom. Chercher « la premiere carte de ce titre »
    // rendait alors le BLOCKED trompeur « la box est confirmee mais n offre
    // pas ↩ Zeitraum-Zuordnung aufheben ». On relit, et on prend celle qui
    // offre vraiment le bouton.
    //
    // 24.09.2026 (tour 5, 02:14) — LE BOUTON ATTEND LA PORTE, PAS LA CARTE.
    // « ✓ Vorschlag akzeptieren » (ln/hooks.js:361-372) coche d abord les
    // haken du plan : la carte passe « ✓ Akzeptiert » TOUT DE SUITE
    // (management.js:381-382, `alleGecoched`) — c est ce que `vorschlagAkzeptieren`
    // attend. Le box rec `{ bestaetigt: true }` n arrive dans l etat de l ecran
    // qu au `sync(r.ln)`, APRES `setRec` et la trace `logEreignis` (une a trois
    // minutes sous le balayage), et c est lui seul qui rend « ↩ Zeitraum-
    // Zuordnung aufheben » (`box.bestaetigt && darfEntscheidungZurueck`,
    // LnManagementView.jsx:924). Le tour 5 lisait les cartes UNE fois, dans la
    // seconde : les deux rendus de la box (file et repli des boxes servies)
    // n offraient que « ↔ ». On attend donc le bouton, par element, 240 s, et
    // un refus de la porte (toast `err`) arrete l attente.
    const debut = Date.now();
    const gesehen = [];
    let wo = null;
    for (;;) {
      await zugeordneteZeigen(page);
      wo = await karteIndex(page, wahl.karte.titel, (k) => hatKnopf(k, "Zeitraum-Zuordnung aufheben"));
      if (wo.ok) break;
      let neu = [];
      try { neu = await toastsHolen(page); } catch { neu = []; }
      gesehen.push(...neu.map((t) => `${t.typ}:${t.text}`));
      if (neu.some((t) => t.typ === "err") || Date.now() - debut > 240000) break;
      await warten(1000);
    }
    lu.karte_gesucht = { mehrere: wo.mehrere, anzahl: wo.anzahl, gewartet_s: Math.round((Date.now() - debut) / 1000), toasts: gesehen };
    if (!wo.ok) {
      const alle = kartenVon(await kartenLesen(page), wahl.karte.titel);
      lu.karten_gleichen_namens = alle.map((k) => ({ i: k.i, chips: k.chips,
        knoepfe: (k.knoepfe || []).map((b) => b.text) }));
      const schonGekocht = bereit.schon
        ? " La box etait deja « Akzeptiert » a l arrivee (`boxBestaetigen` : schon) : si ce statut ne vient que des haken du plan, aucun box rec ne le porte, et la porte comme l ecran refusent le retrait." : "";
      return { statut: "BLOCKED", lu,
        grund: `aucune des ${alle.length} carte(s) « ${wahl.karte.titel} » n offre « ↩ Zeitraum-Zuordnung aufheben » `
          + `${lu.karte_gesucht.gewartet_s} s apres la confirmation : ce bouton exige \`box.bestaetigt\` ET un role habilite (lnEntscheider = master, `
          + `chefin, lnb — LnManagementView l.924).${schonGekocht} ${wo.grund}${gesehen.length ? ` · toasts : ${gesehen.join(" · ").slice(0, 240)}` : ""}` };
    }
    lu.karte_index = wo.i;
    lu.karte_vorher = wo.karte;

    const oeffnen = await karteKnopf(page, wahl.karte.titel, "Zeitraum-Zuordnung aufheben", wo.i);
    lu.oeffnen = oeffnen;
    if (!oeffnen.ok) return { statut: "BLOCKED", lu, grund: oeffnen.grund };
    await warten(600);

    const grund = marke("Zeitraum-Zuordnung aufheben : ce LN ne couvre pas cette periode");
    lu.motiv = grund;
    const feld = await karteFeld(page, wahl.karte.titel, ".ln-panel input.inp", grund, wo.i);
    lu.motiv_gesetzt = feld;
    if (!feld.ok) return { statut: "FAIL", lu, grund: `le champ « Grund (Pflicht) » du panneau ne s est pas rempli — ${feld.grund}` };

    const senden = await karteKnopf(page, wahl.karte.titel, "Zurücknehmen", wo.i);
    lu.senden = senden;
    if (!senden.ok) {
      return { statut: "FAIL", lu,
        grund: `le bouton « Zurücknehmen » est absent ou ferme apres la saisie du motif — ${senden.grund}` };
    }

    // LE FAIT OU LE REFUS, DANS LA MEME BOUCLE, JUSQU A TROIS MINUTES : la
    // porte serialisee met ce temps sous le balayage, et un toast d erreur ne
    // vit que quelques secondes — le guetter apres coup, c est le lire quand il
    // n existe plus.
    let nach = null, fehler = null;
    lu.toasts = [];
    for (let i = 0; i < 360; i++) {
      await warten(500);
      const neu = await toastsHolen(page);
      lu.toasts.push(...neu.map((t) => t.text));
      fehler = neu.find((t) => /^(err|warn)$/.test(t.typ) || /geschlossen|Nur |Pflicht|bestätigt/i.test(t.text)) || null;
      if (fehler) break;
      await zugeordneteZeigen(page);
      nach = kartenVon(await kartenLesen(page), wahl.karte.titel).find((k) => ohneLn(k)) || null;
      if (nach) break;
    }
    lu.karte_nachher = nach;
    if (fehler) {
      const zu = /geschlossen/i.test(fehler.text);
      return { statut: "BLOCKED", lu,
        grund: `la porte a refuse le retrait : « ${fehler.text} »`
          + (zu ? " (Monatssperre — ce geste touche un mois clos)" : "") };
    }
    if (!nach || !ohneLn(nach)) {
      return { statut: "FAIL", lu,
        grund: `apres « Zurücknehmen », la box « ${wahl.karte.titel} » ne redescend pas en « ohne LN » en 3 min `
          + `(pastilles lues : ${(nach && nach.chips || []).join(" · ") || "plus aucune carte"})` };
    }
    lu.tage_nachher = (nach.chips || []).filter((c) => bas(c).includes("ln?") || /✓/.test(c));

    const ohneReload = await verlaufStand(page, { aktion: "LN-Zeitraum aufgehoben", stueck: wahl.karte.titel, zurueck: null });
    lu.verlauf_ohne_reload = ohneReload;
    const verl = await verlaufNachLaden(page, o);
    lu.verlauf = verl;
    if (!verl.ok) return { statut: "FAIL", lu, grund: `le retrait est pose mais le Verlauf n est pas atteint : ${verl.grund}` };
    const nachher = await verlaufZaehlen(page, "LN-Zeitraum aufgehoben", wahl.karte.titel);
    lu.verlauf_nachher = nachher;
    lu.verlauf_delta = nachher.anzahl - stand.anzahl;
    lu.verlauf_zeile = imVerlauf(verl.zeilen, "LN-Zeitraum aufgehoben", wahl.karte.titel);
    if (lu.verlauf_delta < 1) {
      const inFlight = verl.geladen && verl.geladen.schreibungen && !verl.geladen.schreibungen.ok;
      return { statut: inFlight ? "BLOCKED" : "FAIL", lu,
        grund: `les jours sont bien redevenus « ohne LN » a l ecran, mais apres rechargement le Verlauf ne porte aucune `
          + `ligne « LN-Zeitraum aufgehoben » (management.js l.919) DE PLUS pour « ${ohneBild(wahl.karte.titel)} » `
          + `(${stand.anzahl} avant, ${ohneReload.ok ? ohneReload.anzahl : "?"} sans rechargement, ${nachher.anzahl} apres)`
          + (inFlight
            ? ` : la page ecrivait encore au rechargement (${verl.geladen.schreibungen.inFlight} en vol apres 120 s)`
            : " : le retrait n a pas atteint le serveur") };
    }
    return { statut: "PASS", lu };
  },

  // ----------------------------------------------------------
  //  S167 · Leistungsnachweise › Réassignation d'une Baustellenbox à une
  //  AUTRE box.
  //
  //  La fiche : « Écran → sélection de la box cible. Porte boxNeuZuordnen(...).
  //  Déplace le rec entier (typ:"manuell", bestaetigt:true), marque
  //  umgehaengtVon / umgehaengtAm. Une semaine de haken décochés d'un côté,
  //  recochés de l'autre — un seul geste. Trace : ln_neu_zugeordnet avec
  //  art:"box". »
  //
  //  LA CIBLE EST UNE BOX VIDE, ET C EST LE COEUR DE CETTE ANCRE.
  //  `boxNeuZuordnen` (managementRepository l.621-641) fait `delete
  //  neu[vonBoxKey]` puis `neu[zielBoxKey] = moved` : un ECRASEMENT DE CLE.
  //  Si la cible portait son propre Leistungszeitraum et son Leistungsnachweis
  //  de campagne, ce rec disparait — pas de corbeille, pas de
  //  `zuordnungZurueck`, et le Verlauf `ln_neu_zugeordnet` ne nomme que von et
  //  ziel, jamais ce qui a ete perdu. `updateWeek` pose ensuite `ln = "X"` sur
  //  tous les jours de la cible. Le lot laisse ce deplacement en place : la
  //  destruction ne serait jamais defaite. La cible est donc choisie deux fois
  //  plutot qu une : dans la LISTE des cartes (une box sans aucun depot), et
  //  dans le `<select>` du panneau, ou l on n accepte qu une option dont le
  //  libelle NE se termine PAS par « ✓ » — ce suffixe est exactement
  //  `!z.needsLn` (l.903). Et le depart aussi est une box vide : le rec
  //  deplace est celui que l ancre vient de fabriquer, pas celui d un Sakra.
  //
  //  DEUX FAITS SE RELISENT, ET IL FAUT LES DEUX : la box de DEPART redevient
  //  « ohne LN », la box d ARRIVEE PASSE de « ohne LN » a « akzeptiert ».
  //  « Passe » et non « est » : « la cible est akzeptiert » etait exactement
  //  l etat d une box qui portait DEJA son LN — le cas ou le geste vient d en
  //  detruire un. La boucle d attente pouvait sortir des le premier tour, avant
  //  meme que l ecriture soit parvenue, et le FAIL ne se declenchait jamais.
  //  On garde donc la cible AVANT, et on n accepte que la TRANSITION.
  //
  //  UN DEFAUT DE L APPLICATION EST NOMME ICI, PAS CORRIGE :
  //  `boxZuordnenSenden` (LnManagementView l.365-370) n enveloppe PAS son
  //  `await mgmt.boxNeuZuordnen` dans un try/catch, la ou ses six voisines le
  //  font. Un refus de la porte (mois clos) part donc en rejet de promesse non
  //  capte : aucun toast, aucun mot, rien ne bouge. La recette ne peut pas lire
  //  un motif qui n est pas ecrit : elle rend FAIL en le disant.
  // ----------------------------------------------------------
  "lnb-box-neu-zuordnen": async (page, o) => {
    const lu = { anker: "lnb-box-neu-zuordnen", bevorzugt_quelle: bName(BEVORZUGT.neuZuordnen),
      bevorzugt_ziel: bName(BEVORZUGT.neuZuordnenZiel) };
    await toastsHorchen(page);
    const auf = await aufstellen(page, o, { reiterName: "Ohne LN (Zeitraum)" });
    lu.aufstellung = auf;
    if (!auf.ok) return { statut: "BLOCKED", lu, grund: auf.grund };
    lu.woche = auf.woche;
    const zeugen = await zeugenLesen(page);
    lu.zeugen = { ok: zeugen.ok, eigen: [...zeugen.eigen], fremd: [...zeugen.fremd], grund: zeugen.grund };
    if (!zeugen.ok) return { statut: "BLOCKED", lu, grund: zeugen.grund };
    await zugeordneteZeigen(page);
    const karten = await kartenLesen(page);
    lu.karten = karten.map((k) => ({ titel: k.titel, tag: k.tag, chips: k.chips,
      depot: hatDepot(k), eigen: eigeneBox(k, zeugen) }));
    if (karten.length < 2) {
      return { statut: "BLOCKED", lu,
        grund: `la semaine n affiche que ${karten.length} Baustellenbox : une reassignation exige une box de depart ET `
          + "une box d arrivee (LnManagementView l.896 : les cibles sont les autres boxes zaehlend de la semaine)" };
    }

    // LE DEPART EST UNE BOX DU LOT : vide (le rec deplace sera celui que cette
    // ancre fabrique) ou portant le seul temoin que ce lot y a deja pose (le
    // Kasten BE-EL2 est unique et trois ancres se le partagent). Deplacer le
    // Leistungszeitraum d un Sakra hors de sa Baustelle, sans jamais l y
    // remettre, serait la destruction vue de l autre bout.
    // 24.09.2026 — DEPART ET ARRIVEE : « BE-EL2 LNB-Box-Quelle <jour> » et
    // « BE-EL2 LNB-Box-Ziel <jour> » (semoir lnb-boxen). Le Zielkasten du moyeu
    // n est plus la cible : consomme au premier tour, il ne se reposait pas.
    const ZIEL_BOX = lnbTitel(LNB_ROLLE.BOX_ZIEL, TAG);
    const wahl = depotBoxWaehlen(karten, BEVORZUGT.neuZuordnen, zeugen, { kasten: lnbTitel(LNB_ROLLE.BOX_QUELLE, TAG) });
    lu.quelle_wahl = { weg: wahl.weg, kandidaten: wahl.kandidaten, grund: wahl.grund || null };
    if (!wahl.karte) {
      lu.angeboten = wahl.angeboten;
      return { statut: "BLOCKED", lu,
        grund: "aucune Baustellenbox du lot ne peut porter le Leistungszeitraum de depart : le lot ne deplace que ce "
          + `qu il a lui-meme fabrique. ${wahl.grund}` };
    }
    lu.quelle = wahl.karte.titel;
    lu.quelle_eigen = eigeneBox(wahl.karte, zeugen);

    // LA CIBLE, CHOISIE AVANT LE GESTE ET GARDEE. Une AUTRE box, sans AUCUN
    // depot (`nurLeer`) : `boxNeuZuordnen` ecrase la cle de la cible, et
    // l ecrasement n emportera rien puisqu il n y a rien — pas meme un temoin
    // de ce lot.
    const zielWahl = depotBoxWaehlen(karten, BEVORZUGT.neuZuordnenZiel, zeugen,
      { nurLeer: true, ausser: wahl.karte.titel, kasten: ZIEL_BOX });
    lu.ziel_wahl = { weg: zielWahl.weg, kandidaten: zielWahl.kandidaten };
    lu.karte_ziel_vorher = zielWahl.karte;
    if (!zielWahl.karte) {
      return { statut: "BLOCKED", lu,
        grund: `aucune box « ${ZIEL_BOX} » vide dans la semaine pour recevoir le Leistungszeitraum de `
          + `« ${wahl.karte.titel} » : `
          + "`boxNeuZuordnen` ECRASE la cle de la cible (managementRepository l.621-641), sans corbeille et sans "
          + "trace de ce qui a ete perdu, et le lot ne defait pas ce deplacement. Une cible qui porte deja un "
          + `Leistungszeitraum ou un depot ne se joue pas ; aucune box de la campagne ni aucun autre Kasten BE-EL2 n est prise a sa place. ${zielWahl.grund || lnbVoraussetzung(LNB_ROLLE.BOX_ZIEL, TAG)}` };
    }
    lu.ziel_vorgesehen = zielWahl.karte.titel;
    lu.ziel_vorher_ohne_ln = ohneLn(zielWahl.karte);

    const stand = await verlaufStand(page, { aktion: "LN neu zugeordnet",
      stueck: zielWahl.karte.titel, zurueck: "Ohne LN (Zeitraum)" });
    lu.verlauf_vorher = stand;
    if (!stand.ok) return { statut: "BLOCKED", lu, grund: stand.grund };
    await zugeordneteZeigen(page);

    const bereit = await boxBestaetigen(page, wahl.karte.titel, `${PRAEFIX}neu-zuordnen-${Date.now()}.png`, { eigen: lu.quelle_eigen });
    lu.vorbereitung = bereit;
    if (!bereit.ok) return { statut: "BLOCKED", lu, grund: `precondition non obtenue — ${bereit.grund}` };
    weltNotiz(lu, (bereit.hochgeladen && bereit.hochgeladen.uebernommen
      ? "Le temoin (BE-LNB) deja present de ce lot a ete repris et son Leistungszeitraum confirme sur "
      : "Leistungsnachweis temoin (BE-LNB) depose et Leistungszeitraum confirme sur ")
      + `« ${wahl.karte.titel} » (${wahl.weg}), pour avoir quelque chose a deplacer qui n appartienne qu a ce lot`);

    await zugeordneteZeigen(page);
    const woQ = await karteIndex(page, wahl.karte.titel, (k) => hatKnopf(k, "Anderer Baustelle zuordnen"));
    if (!woQ.ok) {
      const alle = kartenVon(await kartenLesen(page), wahl.karte.titel);
      lu.karten_gleichen_namens = alle.map((k) => ({ i: k.i, chips: k.chips,
        knoepfe: (k.knoepfe || []).map((b) => b.text) }));
      return { statut: "BLOCKED", lu,
        grund: `aucune des ${alle.length} carte(s) « ${wahl.karte.titel} » n offre « ↔ Anderer Baustelle zuordnen » `
          + `apres la confirmation (LnManagementView l.859). ${woQ.grund}` };
    }
    lu.quelle_index = woQ.i;
    lu.karte_quelle_vorher = woQ.karte;

    const oeffnen = await karteKnopf(page, wahl.karte.titel, "Anderer Baustelle zuordnen", woQ.i);
    lu.oeffnen = oeffnen;
    if (!oeffnen.ok) return { statut: "BLOCKED", lu, grund: oeffnen.grund };
    await warten(700);

    // LA CIBLE DANS LE <select>, ET LE SUFFIXE QUI TRANCHE. `karteFeld(…, null)`
    // prenait « la premiere option, quelle qu elle soit » — donc peut-etre une
    // box deja attribuee. La liste n en exclut aucune (l.896) ; c est le
    // libelle qui le dit : « ✓ » en queue vaut exactement `!z.needsLn`
    // (l.903). On ne retient que les options SANS ce suffixe.
    const ziel = await page.evaluate((a) => {
      const nn = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const alleKarten = [...document.querySelectorAll(".ln-card")];
      const passt = (x) => !!x && nn((x.querySelector(".ln-card-t") || {}).innerText).includes(a.titel);
      const c = (a.idx != null && passt(alleKarten[a.idx])) ? alleKarten[a.idx] : alleKarten.find(passt);
      if (!c) return { ok: false, grund: `aucune carte « ${a.titel} »` };
      const el = c.querySelector(".ln-panel select.inp");
      // Audit lot 1 : la liste est une JosanWahl (LnManagementView.jsx
      // l.1039) ; la carte recoit un repere, la suite se joue hors d ici.
      if (!el && c.querySelector(".ln-panel .jw-knopf")) {
        document.querySelectorAll("[data-be-ziel=\"lnb2-karte\"]").forEach((x) => x.removeAttribute("data-be-ziel"));
        c.setAttribute("data-be-ziel", "lnb2-karte");
        return { ok: false, hauswahl: true };
      }
      if (!el) return { ok: false, grund: "le panneau « ↔ An welche Baustelle gehört dieser LN? » n offre aucun selecteur" };
      const opts = [...el.options].map((o) => ({ value: o.value, text: nn(o.text) }));
      const frei = opts.filter((o) => !/✓$/.test(o.text));
      // 24.09.2026 — LA CIBLE CHOISIE, OU RIEN. `a.ziel` est le titre de la
      // CARTE (« 🛠 BE-EL2 … », `.ln-card-t`, LnManagementView l.715) ; le
      // libelle de l option n a pas de pictogramme (`${z.title} · …`, l.948).
      // `o.text.includes(a.ziel)` ne trouvait donc JAMAIS la cible choisie, et
      // `|| frei[0]` prenait la premiere box « sans ✓ » de la liste — une box de
      // la campagne des qu elle vient avant — sur laquelle `boxNeuZuordnen`
      // ecrit `neu[zielBoxKey] = moved` (managementRepository l.700-708). On
      // compare sans pictogramme, et il n y a plus de repli.
      const zielNu = nn(a.ziel).replace(/^[^\p{L}\p{N}]+/u, "");
      const opt = frei.find((o) => o.text.startsWith(zielNu + " ·") || o.text === zielNu);
      if (!opt) {
        return { ok: false, optionen: opts.map((o) => o.text),
          grund: `la cible choisie « ${zielNu} » n est pas offerte sans « ✓ » par le selecteur (suffixe « ✓ » = !needsLn, l.903) : `
            + "aucune autre box ne la remplace — `boxNeuZuordnen` ecrase la cle de la cible" };
      }
      el.scrollIntoView({ block: "center", behavior: "instant" });
      Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(el, opt.value);
      el.dispatchEvent(new Event("change", { bubbles: true }));
      return { ok: true, gewaehlt: opt.text, wert: opt.value,
        optionen: opts.map((o) => o.text), frei: frei.map((o) => o.text) };
    }, { titel: wahl.karte.titel, idx: woQ.i, ziel: zielWahl.karte.titel });
    if (ziel.hauswahl) {
      // Audit lot 1 : MEME LOI sur la liste de la maison. Les options se lisent
      // feuille ouverte ; on ne garde que celles SANS « ✓ » en queue, on
      // cherche la cible par le DEBUT « <titre> · », et sans elle rien ne part.
      const W = { innerhalb: "[data-be-ziel=\"lnb2-karte\"] .ln-panel", index: 0 };
      const o = await wahlOptionenLesen(page, W);
      const opts = o.ok ? o.optionen.map((x, j) => ({ rang: j, text: n(x.text) })) : [];
      const frei = opts.filter((x) => !/✓$/.test(x.text));
      const zielNu = n(zielWahl.karte.titel).replace(/^[^\p{L}\p{N}]+/u, "");
      const opt = frei.find((x) => x.text.startsWith(zielNu + " ·") || x.text === zielNu);
      if (!opt) {
        Object.assign(ziel, { ok: false, optionen: opts.map((x) => x.text),
          grund: o.ok ? `la cible choisie « ${zielNu} » n est pas offerte sans « ✓ » par le selecteur (suffixe « ✓ » = !needsLn, l.903) : `
            + "aucune autre box ne la remplace — `boxNeuZuordnen` ecrase la cle de la cible"
            : `le panneau « ↔ » ne se lit pas : ${o.grund}` });
      } else {
        const r = await waehlen(page, null, W, opt.rang, { marke: "lnb2-box-ziel" });
        if (r.ok && n(r.text) === opt.text) {
          Object.assign(ziel, { ok: true, gewaehlt: r.text, wert: null, optionen: opts.map((x) => x.text), frei: frei.map((x) => x.text) });
        } else {
          Object.assign(ziel, { ok: false, grund: `la cible « ${opt.text} » ne se pose pas : ${r.grund || `relu « ${r.text} »`}` });
        }
      }
    }
    lu.ziel_gewaehlt = ziel;
    if (!ziel.ok) {
      return { statut: "BLOCKED", lu,
        grund: `${ziel.grund} (l ecran affiche « Keine andere Baustelle in dieser Woche. » quand la liste est vide)` };
    }
    lu.ziel = n(String(ziel.gewaehlt || "").split("·")[0]);

    // DERNIERE VERIFICATION AVANT L IRREVERSIBLE : la cible reellement retenue
    // par le <select> doit etre, SUR SA CARTE, encore « ohne LN » et sans
    // depot. Le suffixe du libelle et la carte doivent dire la meme chose.
    const zielKarte = karteVon(await kartenLesen(page), lu.ziel);
    lu.karte_ziel_vorher = zielKarte;
    if (!zielKarte || !istKasten(zielKarte.titel, ZIEL_BOX)) {
      return { statut: "BLOCKED", lu,
        grund: `la cible retenue par le selecteur « ${lu.ziel} » n est pas la box « ${ZIEL_BOX} » choisie `
          + `(« ${zielWahl.karte.titel} ») : « Verschieben » ecraserait la cle d une box qui n est pas au lot. Le geste n est pas joue` };
    }
    if (!ohneLn(zielKarte) || hatDepot(zielKarte)) {
      return { statut: "BLOCKED", lu,
        grund: `la cible retenue « ${lu.ziel} » n est pas une box vide a l ecran `
          + `(pastilles : ${(zielKarte && zielKarte.kopf_chips || []).join(" · ") || "carte introuvable"}) : `
          + "« Verschieben » ECRASERAIT son rec sans corbeille ni trace. Le geste n est pas joue" };
    }

    const verschieben = await karteKnopf(page, wahl.karte.titel, "Verschieben", woQ.i);
    lu.verschieben = verschieben;
    if (!verschieben.ok) return { statut: "FAIL", lu, grund: `le bouton « Verschieben » est absent ou ferme — ${verschieben.grund}` };
    weltNotiz(lu, `Leistungszeitraum (temoin de ce lauf) DEPLACE de « ${wahl.karte.titel} » vers « ${lu.ziel} » — `
      + "le document le decrit comme un aller simple et le lot ne le remet pas");

    // Le fait ou le refus, dans la meme boucle, jusqu a trois minutes (porte
    // serialisee sous le balayage) ; un toast « err » est un refus cite.
    let quelleNach = null, zielNach = null, fehler = null;
    lu.toasts = [];
    for (let i = 0; i < 360; i++) {
      await warten(500);
      const neu = await toastsHolen(page);
      lu.toasts.push(...neu.map((t) => t.text));
      fehler = neu.find((t) => /^(err|warn)$/.test(t.typ)) || null;
      if (fehler) break;
      await zugeordneteZeigen(page);
      const alle = await kartenLesen(page);
      quelleNach = kartenVon(alle, wahl.karte.titel).find((k) => ohneLn(k)) || karteVon(alle, wahl.karte.titel);
      zielNach = lu.ziel ? (kartenVon(alle, lu.ziel).find((k) => statusVon(k) === "akzeptiert") || karteVon(alle, lu.ziel)) : null;
      if (quelleNach && ohneLn(quelleNach) && zielNach && statusVon(zielNach) === "akzeptiert" && !ohneLn(zielNach)) break;
    }
    lu.karte_quelle_nachher = quelleNach;
    lu.karte_ziel_nachher = zielNach;
    if (fehler) {
      return { statut: "BLOCKED", lu, grund: `la porte a refuse le deplacement : « ${fehler.text} »` };
    }

    if (!quelleNach || !ohneLn(quelleNach)) {
      return { statut: "FAIL", lu,
        grund: `apres « Verschieben », la box de depart « ${wahl.karte.titel} » ne redevient pas « ohne LN » `
          + `(pastilles lues : ${(quelleNach && quelleNach.chips || []).join(" · ") || "plus aucune carte"})`
          + (lu.toasts.length ? ` — toast : « ${lu.toasts.join(" | ")} »` : " — et l ecran n a rien dit du tout, "
            + "ce qui est attendu : boxZuordnenSenden (LnManagementView l.365) n enveloppe pas son appel dans un try/catch") };
    }
    // LA TRANSITION, PAS L ETAT. La cible etait « ohne LN » avant (mesure et
    // gardee) ; elle doit etre « akzeptiert » et ne plus l etre apres.
    if (!lu.ziel_vorher_ohne_ln && !ohneLn(lu.karte_ziel_vorher)) {
      return { statut: "BLOCKED", lu,
        grund: `la box d arrivee « ${lu.ziel} » n etait pas « ohne LN » AVANT le geste : la voir « Akzeptiert » `
          + "apres ne prouverait rien, c etait deja son etat" };
    }
    if (!zielNach || statusVon(zielNach) !== "akzeptiert" || ohneLn(zielNach)) {
      return { statut: "FAIL", lu,
        grund: `la box de depart s est bien liberee, mais la box d arrivee « ${lu.ziel} », qui etait « ohne LN », `
          + `ne relit pas « ✓ Akzeptiert » (pastilles : `
          + `${(zielNach && zielNach.kopf_chips || []).join(" · ") || "carte introuvable"}) : le rec n a pas suivi` };
    }

    const verl = await verlaufNachLaden(page, o);
    lu.verlauf = verl;
    if (!verl.ok) return { statut: "FAIL", lu, grund: `le deplacement est pose mais le Verlauf n est pas atteint : ${verl.grund}` };
    const nachher = await verlaufZaehlen(page, "LN neu zugeordnet", lu.ziel);
    lu.verlauf_nachher = nachher;
    lu.verlauf_delta = nachher.anzahl - stand.anzahl;
    lu.verlauf_zeile = imVerlauf(verl.zeilen, "LN neu zugeordnet", lu.ziel);
    if (lu.verlauf_delta < 1) {
      const inFlight = verl.geladen && verl.geladen.schreibungen && !verl.geladen.schreibungen.ok;
      return { statut: inFlight ? "BLOCKED" : "FAIL", lu,
        grund: `les deux boxes ont change a l ecran, mais apres rechargement le Verlauf ne porte aucune ligne `
          + `« LN neu zugeordnet » DE PLUS nommant « ${lu.ziel} » (${stand.anzahl} avant, ${nachher.anzahl} apres)`
          + (inFlight
            ? ` : la page ecrivait encore au rechargement (${verl.geladen.schreibungen.inFlight} en vol apres 120 s)`
            : " : le deplacement n a pas atteint le serveur. Une reassignation de la campagne vers la meme Baustelle "
              + "aurait suffi a satisfaire une simple presence") };
    }
    return { statut: "PASS", lu };
  },

  // ----------------------------------------------------------
  //  S168 · Leistungsnachweise › Écrire au Sakra / Relancer tous les
  //  manquants.
  //
  //  La fiche nomme DEUX gestes et ce lot les joue TOUS LES DEUX :
  //   · « Sakra anschreiben » (mono-chantier, panneau texte) — EintragCard
  //     l.471 : le bouton ouvre un panneau, on ecrit, on envoie ;
  //   · « ⏰ Fehlende anmahnen » (l.973) — la relance de TOUTE la liste ouverte
  //     d un coup.
  //  La fiche insiste sur la trace : « sakra_angeschrieben, avec le détail
  //  EXACT des destinataires réellement atteints — jamais un simple
  //  compteur » (n°198/n°199). C est donc le VERLAUF qui prouve, et on y lit
  //  les deux lignes : celle du chantier unique (« Sakra angeschrieben ·
  //  <Baustelle> ») et celle de la relance groupee, qui porte en plus « N× »,
  //  la liste des Baustellen et « → » les destinataires.
  //
  //  LES DEUX SONT EXIGES, PAS COLLECTES. `verlauf_sammel` etait calcule et
  //  jamais teste, et `grupp.ok` non plus : un bouton « ⏰ Fehlende anmahnen »
  //  absent ou ferme, ou une relance groupee qui ne tracait rien, laissaient
  //  l ancre rendre PASS pour la moitie d une fiche. Et les deux lignes sont
  //  COMPTEES avant et apres : la campagne a ecrit des dizaines de fois aux
  //  memes Sakras sur les memes Baustellen, et une presence quelque part dans
  //  le Verlauf etait vraie avant le clic.
  //
  //  LE BOUTON FERME EST UN FAIT, PAS UN ECHEC : quand personne n est
  //  planifie sur la Baustelle, l ecran ferme le bouton et ecrit « Niemand ist
  //  für diese Baustelle eingeplant » (l.470-474). On ecarte ces cartes AVANT
  //  de cliquer, et on le dit.
  // ----------------------------------------------------------
  "lnb-sakra-anschreiben": async (page, o) => {
    const lu = { anker: "lnb-sakra-anschreiben", bevorzugt: bName(BEVORZUGT.anschreiben) };
    await toastsHorchen(page);
    let auf = null, karten = [], wahl = null;
    for (const tagISO of TAGE_KANDIDATEN) {
      auf = await aufstellen(page, o, { reiterName: "Nach Tag", tagISO });
      if (!auf.ok) continue;
      karten = await kartenLesen(page);
      wahl = karteWaehlen(karten, BEVORZUGT.anschreiben,
        (k) => hatKnopf(k, "Sakra anschreiben") || hatKnopf(k, "Team anschreiben"), { nurEigen: true });
      if (wahl.karte) { lu.woche = auf.woche; lu.tag = tagISO; break; }
    }
    lu.aufstellung = auf;
    if (!auf || !auf.ok) return { statut: "BLOCKED", lu, grund: (auf && auf.grund) || "ecran inatteignable" };
    lu.karten = karten.map((k) => ({ titel: k.titel, tag: k.tag, chips: k.chips,
      knoepfe: k.knoepfe.map((b) => b.text + (b.aus ? " (ferme)" : "")) }));
    if (!wahl || !wahl.karte) {
      return { statut: "BLOCKED", lu,
        grund: (wahl && wahl.grund ? `${wahl.grund} — ` : "") + "aucune carte de « Nach Tag » n offre un bouton « 📨 Sakra anschreiben » / « 📨 Team anschreiben » ACTIF : "
          + "soit plus aucun Baustellen-Tag n attend son LN, soit personne n est planifie dessus et l ecran ferme le "
          + "bouton en disant « Niemand ist für diese Baustelle eingeplant » (LnManagementView l.469-474)" };
    }
    lu.baustelle = wahl.karte.titel;
    lu.bevorzugt_genommen = wahl.bevorzugt;
    lu.karte_index = wahl.karte.i;

    // LES DEUX POINTS ZERO, pris pendant qu on est sur le Verlauf : l acte
    // unitaire nomme sa Baustelle, la relance groupee porte « → » (les
    // destinataires reellement atteints, hooks.js l.700-703).
    const hin = await reiter(page, "Verlauf");
    if (!hin.ok) return { statut: "BLOCKED", lu, grund: `le Verlauf n est pas atteint pour le point zero — ${hin.grund}` };
    await warten(900);
    const stand = await verlaufZaehlen(page, "Sakra angeschrieben", wahl.karte.titel);
    const standSammel = await verlaufZaehlen(page, "Sakra angeschrieben", "→");
    lu.verlauf_vorher_einzeln = stand;
    lu.verlauf_vorher_sammel = standSammel;
    const zur = await reiter(page, "Nach Tag");
    if (!zur.ok) return { statut: "BLOCKED", lu, grund: `retour sur « Nach Tag » impossible — ${zur.grund}` };

    const welcher = hatKnopf(wahl.karte, "Sakra anschreiben") ? "Sakra anschreiben" : "Team anschreiben";
    lu.knopf = welcher;
    const oeffnen = await karteKnopf(page, wahl.karte.titel, welcher, wahl.karte.i);
    lu.oeffnen = oeffnen;
    if (!oeffnen.ok) return { statut: "BLOCKED", lu, grund: oeffnen.grund };
    await warten(700);
    lu.empfaenger_panel = await page.evaluate((t) => {
      const nn = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const c = [...document.querySelectorAll(".ln-card")]
        .find((x) => nn((x.querySelector(".ln-card-t") || {}).innerText).includes(t));
      const p = c && [...c.querySelectorAll(".ln-panel .ln-panel-t")].find((x) => nn(x.innerText).includes("📨"));
      return p ? nn(p.innerText) : null;
    }, wahl.karte.titel);

    const text = marke("LN fehlt, bitte heute hochladen");
    lu.nachricht = text;
    const feld = await karteFeld(page, wahl.karte.titel, ".ln-panel textarea.inp", text, wahl.karte.i);
    lu.text_gesetzt = feld;
    if (!feld.ok) return { statut: "FAIL", lu, grund: `le champ du panneau « 📨 Nachricht » ne s est pas rempli — ${feld.grund}` };

    const senden = await karteKnopf(page, wahl.karte.titel, "Senden", wahl.karte.i);
    lu.senden = senden;
    if (!senden.ok) return { statut: "FAIL", lu, grund: `le bouton « Senden » du panneau est introuvable — ${senden.grund}` };
    // LA PORTE D ABORD (lecon B du 17.09). `sakraAnschreiben` (hooks.js
    // l.667-676) ecrit les messages, ATTEND `logEreignis` — la file serialisee
    // de state:eventlog, une a trois minutes sous le balayage — puis seulement
    // emet « Nachricht gesendet an … » ; un « Kein Mitarbeiter gefunden »
    // (warn) est son refus. Le second tour attendait 2,5 s, cliquait la relance
    // groupee, attendait 3 s, puis rechargeait par-dessus la file : rien
    // n etait ecrit, et l ecran etait accuse (« 0 avant, 0 apres » — d autant
    // que le compte cherchait le titre AVEC son pictogramme, voir `ohneBild`).
    const porteEinzeln = await porteAbwarten(page, { erfolg: /Nachricht gesendet/i, sekunden: 180 });
    lu.porte_einzeln = { ok: porteEinzeln.ok, gewartet_s: porteEinzeln.gewartet_s, ausgelaufen: !!porteEinzeln.ausgelaufen,
      fehler: porteEinzeln.fehler && porteEinzeln.fehler.text };
    lu.toasts_einzeln = porteEinzeln.toasts.map((t) => t.text);
    if (porteEinzeln.fehler) {
      return { statut: "BLOCKED", lu,
        grund: `la porte a refuse l envoi unitaire : « ${porteEinzeln.fehler.text} » (hooks.js l.671 : aucun destinataire `
          + "construit par `sendMitteilung`, un nom absent des Stammdaten ne produit aucun message)" };
    }
    weltNotiz(lu, `Message de relance envoye au(x) Sakra(s) de « ${wahl.karte.titel} » dans leur fil de chat`
      + (porteEinzeln.ok ? ` (porte : « ${porteEinzeln.treffer.text} » apres ${porteEinzeln.gewartet_s} s)` : " (la porte n a rien dit en 3 min)"));
    // RELIRE SANS RECHARGER : le toast vient apres `logEreignis` et
    // `verlaufQ.refetch()` ; l onglet Verlauf doit deja porter la ligne.
    const ohneReloadEinzeln = await verlaufStand(page, { aktion: "Sakra angeschrieben",
      stueck: wahl.karte.titel, zurueck: "Nach Tag" });
    lu.verlauf_ohne_reload_einzeln = ohneReloadEinzeln;
    if (!ohneReloadEinzeln.ok) return { statut: "BLOCKED", lu, grund: ohneReloadEinzeln.grund };

    // Le second geste de la meme fiche : la relance GROUPEE.
    const grupp = await page.evaluate(() => {
      const nn = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const b = [...document.querySelectorAll(".plan-toolbar button")].find((x) => nn(x.innerText).includes("Fehlende anmahnen"));
      if (!b || b.disabled) return { ok: false, grund: "le bouton « ⏰ Fehlende anmahnen » de la barre d outils est absent ou ferme" };
      b.scrollIntoView({ block: "center", behavior: "instant" });
      b.click();
      return { ok: true, text: nn(b.innerText) };
    });
    lu.anmahnen = grupp;
    if (!grupp.ok) {
      return { statut: "BLOCKED", lu,
        grund: `la moitie de la fiche n est pas jouable : ${grupp.grund}. L envoi unitaire, lui, est parti et se lit `
          + "dans `lu` — mais la relance groupee « ⏰ Fehlende anmahnen » est nommee par la meme fiche, et un PASS qui "
          + "ne la juge pas serait un demi-geste rendu pour un geste entier" };
    }
    // `anmahnen` (hooks.js l.685-708) : « N Erinnerung(en) gesendet » apres le
    // Verlauf, ou « Nichts anzumahnen » (warn) quand personne n est trouvable.
    const porteSammel = await porteAbwarten(page, { erfolg: /Erinnerung\(en\) gesendet|Erinnerung gesendet/i, sekunden: 180 });
    lu.porte_sammel = { ok: porteSammel.ok, gewartet_s: porteSammel.gewartet_s, ausgelaufen: !!porteSammel.ausgelaufen,
      fehler: porteSammel.fehler && porteSammel.fehler.text };
    lu.toasts_sammel = porteSammel.toasts.map((t) => t.text);
    weltNotiz(lu, "Relance GROUPEE declenchee : « ⏰ Fehlende anmahnen » ecrit a TOUTE la liste ouverte de l ecran, "
      + `pas seulement a « ${wahl.karte.titel} » (toast : « ${(lu.toasts_sammel || []).join(" | ") || "aucun"} »)`);
    const nichts = (lu.toasts_sammel || []).find((t) => /Nichts anzumahnen/i.test(t));
    if (nichts) {
      return { statut: "BLOCKED", lu,
        grund: `la relance groupee n a trouve aucun destinataire (« ${nichts} ») : la fiche le prevoit — « si personne `
          + "n est trouvable, rien n est trace » — mais alors la seconde moitie de cette fonction ne se joue pas dans "
          + "cette fenetre. Il manque un Baustellen-Tag « ohne LN » avec un Sakra identifiable" };
    }
    if (porteSammel.fehler) {
      return { statut: "BLOCKED", lu, grund: `la porte a refuse la relance groupee : « ${porteSammel.fehler.text} »` };
    }
    const ohneReloadSammel = await verlaufStand(page, { aktion: "Sakra angeschrieben", stueck: "→", zurueck: null });
    lu.verlauf_ohne_reload_sammel = ohneReloadSammel;

    // PUIS LA FILE, PUIS UN RECHARGEMENT, ET SEULEMENT ALORS LE JUGEMENT.
    const verl = await verlaufNachLaden(page, o, { tagISO: lu.tag });
    lu.verlauf = verl;
    if (!verl.ok) return { statut: "FAIL", lu, grund: `les envois sont partis mais le Verlauf n est pas atteint : ${verl.grund}` };
    const inFlight = verl.geladen && verl.geladen.schreibungen && !verl.geladen.schreibungen.ok;
    const nachEinzeln = await verlaufZaehlen(page, "Sakra angeschrieben", wahl.karte.titel);
    const nachSammel = await verlaufZaehlen(page, "Sakra angeschrieben", "→");
    lu.verlauf_nachher_einzeln = nachEinzeln;
    lu.verlauf_nachher_sammel = nachSammel;
    lu.delta_einzeln = nachEinzeln.anzahl - stand.anzahl;
    lu.delta_sammel = nachSammel.anzahl - standSammel.anzahl;
    lu.verlauf_einzeln = imVerlauf(verl.zeilen, "Sakra angeschrieben", wahl.karte.titel);
    lu.verlauf_sammel = (verl.zeilen || []).find((z) => bas(z.text).includes("sakra angeschrieben") && /→/.test(z.text)) || null;
    if (lu.delta_einzeln < 1) {
      return { statut: inFlight ? "BLOCKED" : "FAIL", lu,
        grund: `apres rechargement, le Verlauf ne porte aucune ligne « Sakra angeschrieben » DE PLUS pour `
          + `« ${ohneBild(wahl.karte.titel)} » (${stand.anzahl} avant, ${ohneReloadEinzeln.anzahl} sans rechargement, `
          + `${nachEinzeln.anzahl} apres ; porte : ${lu.porte_einzeln.ok ? "toast de succes recu" : "aucun toast en " + lu.porte_einzeln.gewartet_s + " s"})`
          + (inFlight
            ? ` : la page ecrivait encore au rechargement (${verl.geladen.schreibungen.inFlight} en vol apres 120 s), le fait n a peut-etre jamais atteint le serveur`
            : " : le message n a pas ete trace (hooks.js l.672 le journalise pourtant a chaque envoi). La campagne a ecrit "
              + "des dizaines de fois aux memes Sakras : une ligne deja presente n aurait rien prouve") };
    }
    if (lu.delta_sammel < 1) {
      return { statut: inFlight ? "BLOCKED" : "FAIL", lu,
        grund: `la relance groupee a ete declenchee, mais le Verlauf ne porte aucune ligne « Sakra angeschrieben » `
          + `portant « → » DE PLUS (${standSammel.anzahl} avant, ${ohneReloadSammel.ok ? ohneReloadSammel.anzahl : "?"} sans rechargement, `
          + `${nachSammel.anzahl} apres ; porte : ${lu.porte_sammel.ok ? "toast de succes recu" : "aucun toast en " + lu.porte_sammel.gewartet_s + " s"})`
          + (inFlight
            ? ` : la page ecrivait encore au rechargement (${verl.geladen.schreibungen.inFlight} en vol apres 120 s)`
            : " : c est justement la preuve que la fiche reclame — « le detail EXACT des destinataires reellement "
              + "atteints, jamais un simple compteur » (n°198/n°199, hooks.js l.700-703)") };
    }
    return { statut: "PASS", lu };
  },

  // ----------------------------------------------------------
  //  S168 · Leistungsnachweise › LN anfordern (réclamation formelle, avec
  //  suivi).
  //
  //  La fiche : « Écran → "📨 LN anfordern" (ou "Erneut erinnern" si déjà
  //  ouverte, LnManagementView.jsx:733). Porte lnAnfrageRepository.anfordern.
  //  Une réclamation OUVERTE sur la même box est RELANCÉE (compteur
  //  mahnungen++) plutôt que dupliquée. » Et en bords : « Réclamer deux fois
  //  de suite = une seule entrée, un compteur qui monte, jamais un doublon. »
  //
  //  CE BOUTON N EXISTE QUE DANS LE PANNEAU « 🗓 Vorschlag Leistungszeitraum »
  //  (l.743), donc sur une box QUI A DEJA UN DEPOT. On depose donc d abord si
  //  besoin — c est la meme porte que l ancre `lnb-ln-hochladen`.
  //
  //  LA RELECTURE SE COMPTE, ELLE NE SE CONSTATE PAS. Le libelle du bouton ne
  //  prouve rien a lui seul — et le second temoin etait meme deja vrai AVANT
  //  le geste : si la box portait une reclamation ouverte de la campagne, le
  //  bouton disait « 📨 Erneut erinnern » avant le clic et une ligne
  //  `ln_angefordert` de la campagne dormait dans le Verlauf. `knopf_vorher`
  //  contenait exactement le fait qui invalidait la preuve, et n etait jamais
  //  confronte a `knopf_nach_reload` (lequel, valant null, passait en silence).
  //  On compte donc, dans le Verlauf relu APRES rechargement, les lignes
  //  `ln_angefordert` et `ln_anfrage_erinnert` qui nomment cette Baustelle,
  //  avant et apres, et on exige le delta que la fiche annonce :
  //   · si le bouton disait « LN anfordern » : EXACTEMENT UNE `ln_angefordert`
  //     de plus — deux seraient le doublon que la fiche interdit ;
  //   · s il disait deja « Erneut erinnern » : ZERO `ln_angefordert` de plus ;
  //   · et dans les deux cas au moins une `ln_anfrage_erinnert` de plus, posee
  //     par la seconde reclamation. « Reclamer deux fois de suite = une seule
  //     entree, un compteur qui monte, jamais un doublon » : c est ce bord-la
  //     qui se mesure ici, et lui seul.
  //  Le basculement du libelle vers « Erneut erinnern », relu apres
  //  rechargement, reste exige — mais comme CONFIRMATION d un etat serveur
  //  (`offeneAnfrage`, l.184-185), jamais comme la preuve principale.
  // ----------------------------------------------------------
  "lnb-ln-anfordern": async (page, o) => {
    const lu = { anker: "lnb-ln-anfordern", bevorzugt: bName(BEVORZUGT.anfordern) };
    await toastsHorchen(page);
    const auf = await aufstellen(page, o, { reiterName: "Ohne LN (Zeitraum)" });
    lu.aufstellung = auf;
    if (!auf.ok) return { statut: "BLOCKED", lu, grund: auf.grund };
    const karten = await kartenLesen(page);
    lu.karten = karten.map((k) => ({ titel: k.titel, tag: k.tag, chips: k.chips }));

    // « 📨 LN anfordern » / « Erneut erinnern » vit dans LES DEUX panneaux
    // d une box « ohne LN » depuis 40508e75 (LnManagementView l.773-774 et
    // l.792-793) : aucun depot n est plus a fabriquer, la reclamation se joue
    // sur une box vide comme sur une box qui attend sa Zuordnung. On prend le
    // Kasten BE-EL2 d abord (ses hommes sont des hommes du monde, la porte a
    // donc qui reclamer), la Baustelle preferee ensuite, n importe quelle box
    // « ohne LN » enfin.
    const wahl = karteWaehlen(karten, BEVORZUGT.anfordern,
      (k) => hatKnopf(k, "LN anfordern") || hatKnopf(k, "Erneut erinnern"), { kasten: ANFORDERUNGS_KASTEN, nurEigen: true });
    lu.box_wahl = wahl.weg;
    if (!wahl.karte) {
      return { statut: "BLOCKED", lu,
        grund: (wahl.grund ? `${wahl.grund} — ` : "") + "aucune Baustellenbox « ohne LN » de la semaine n offre « 📨 LN anfordern » / « Erneut erinnern » "
          + "(LnManagementView l.773-774 et l.792-793 : le bouton vit sur toute box qui attend encore son LN). "
          + VORAUSSETZUNG_LEERE_BOX };
    }
    lu.box = wahl.karte.titel;
    lu.box_bevorzugt = wahl.bevorzugt;
    lu.box_index = wahl.karte.i;

    const vorher = karteVon(await kartenLesen(page), wahl.karte.titel);
    lu.karte_vorher = vorher;
    lu.knopf_vorher = ((vorher && vorher.knoepfe) || [])
      .map((b) => b.text).find((t) => t.includes("LN anfordern") || t.includes("Erneut erinnern")) || null;
    if (!lu.knopf_vorher) {
      return { statut: "BLOCKED", lu,
        grund: `la box « ${wahl.karte.titel} » porte un depot mais n offre ni « 📨 LN anfordern » ni « Erneut erinnern » ; `
          + `boutons lus : ${((vorher && vorher.knoepfe) || []).map((b) => b.text).join(" · ")}` };
    }
    // LE FAIT QUI INVALIDE LA PREUVE, DIT AVANT LE GESTE. Si le libelle
    // annonce deja une relance, une reclamation de la campagne est ouverte sur
    // cette box : le libelle ne pourra plus servir de temoin, seuls les
    // comptes parleront.
    lu.reklamation_war_offen = lu.knopf_vorher.includes("Erneut");

    // Le Verlauf rend les LIBELLES (management.js l.913-914 : « Leistungsnachweis
    // angefordert », « An den Leistungsnachweis erinnert »), plus les noms
    // techniques : compter « ln_angefordert » donnait 0 avant et 0 apres.
    const standA = await verlaufStand(page, { aktion: "Leistungsnachweis angefordert",
      stueck: wahl.karte.titel, zurueck: null });
    if (!standA.ok) return { statut: "BLOCKED", lu, grund: standA.grund };
    const standE = await verlaufZaehlen(page, "An den Leistungsnachweis erinnert", wahl.karte.titel);
    lu.verlauf_vorher = { angefordert: standA.anzahl, erinnert: standE.anzahl, gesamt: standA.gesamt };
    const zurueck = await reiter(page, "Ohne LN (Zeitraum)");
    if (!zurueck.ok) return { statut: "BLOCKED", lu, grund: `retour sur « Ohne LN (Zeitraum) » impossible — ${zurueck.grund}` };

    const wo = await karteIndex(page, wahl.karte.titel,
      (k) => hatKnopf(k, "LN anfordern") || hatKnopf(k, "Erneut erinnern"));
    if (!wo.ok) return { statut: "BLOCKED", lu, grund: wo.grund };
    lu.box_index = wo.i;
    const klick = await karteKnopf(page, wahl.karte.titel,
      lu.knopf_vorher.includes("Erneut") ? "Erneut erinnern" : "LN anfordern", wo.i);
    lu.klick = klick;
    if (!klick.ok) return { statut: "BLOCKED", lu, grund: klick.grund };
    // LA PORTE D ABORD : `lnAnfordern` (hooks.js l.575-595) n emet « LN
    // angefordert → … » ou « Erinnerung gesendet → … » qu apres la porte et la
    // cloche ; « Kein Team … » (warn) est son refus. Trois secondes fixes
    // lisaient un ecran qui n avait pas encore repondu.
    const porte1 = await porteAbwarten(page, { erfolg: /LN angefordert|Erinnerung gesendet/i, sekunden: 180 });
    lu.porte_erste = { ok: porte1.ok, gewartet_s: porte1.gewartet_s, ausgelaufen: !!porte1.ausgelaufen,
      fehler: porte1.fehler && porte1.fehler.text };
    lu.toasts = porte1.toasts.map((t) => t.text);
    const keinTeam = (lu.toasts || []).find((t) => /Kein Team/i.test(t));
    if (keinTeam) {
      return { statut: "BLOCKED", lu,
        grund: `la porte refuse : « ${keinTeam} » — la box « ${wahl.karte.titel} » n a personne a reclamer `
          + "(hooks.js l.579-582 : sans `verantwortlicheDerBox`, aucune Anfrage n est creee)" };
    }
    if (porte1.fehler) return { statut: "BLOCKED", lu, grund: `la porte a refuse la reclamation : « ${porte1.fehler.text} »` };

    weltNotiz(lu, `Reclamation de Leistungsnachweis ouverte sur « ${wahl.karte.titel} » (${wahl.weg}) : les destinataires `
      + "la voient dans LEURS Anträge, onglet « ln », et une cloche leur est posee");

    // Le bord de la fiche : une SECONDE reclamation relance, elle ne duplique pas.
    let zweite = null;
    let nachEins = null;
    for (let i = 0; i < 40; i++) {
      nachEins = karteVon(await kartenLesen(page), wahl.karte.titel);
      if (nachEins && (nachEins.knoepfe || []).some((b) => b.text.includes("Erneut erinnern"))) break;
      await warten(500);
    }
    lu.knopf_nachher = ((nachEins && nachEins.knoepfe) || [])
      .map((b) => b.text).find((t) => t.includes("LN anfordern") || t.includes("Erneut erinnern")) || null;
    if (lu.knopf_nachher && lu.knopf_nachher.includes("Erneut")) {
      const wo2 = await karteIndex(page, wahl.karte.titel, (k) => hatKnopf(k, "Erneut erinnern"));
      zweite = wo2.ok
        ? await karteKnopf(page, wahl.karte.titel, "Erneut erinnern", wo2.i)
        : { ok: false, grund: wo2.grund };
      if (zweite.ok) {
        const porte2 = await porteAbwarten(page, { erfolg: /Erinnerung gesendet/i, sekunden: 180 });
        lu.porte_zweite = { ok: porte2.ok, gewartet_s: porte2.gewartet_s, ausgelaufen: !!porte2.ausgelaufen,
          fehler: porte2.fehler && porte2.fehler.text };
        lu.toasts_erinnerung = porte2.toasts.map((t) => t.text);
        if (porte2.fehler) return { statut: "BLOCKED", lu, grund: `la porte a refuse la relance : « ${porte2.fehler.text} »` };
      }
    }
    lu.zweite_mahnung = zweite;
    if (!zweite || !zweite.ok) {
      return { statut: "FAIL", lu,
        grund: `apres la premiere reclamation, la box « ${wahl.karte.titel} » n a pas offert « 📨 Erneut erinnern » `
          + `(libelle lu : « ${lu.knopf_nachher || "aucun"} ») : le bord que la fiche demande de prouver — « reclamer `
          + "deux fois de suite = une seule entree, un compteur qui monte, jamais un doublon » — n a pas pu etre joue" };
    }

    const verl = await verlaufNachLaden(page, o);
    lu.verlauf = verl;
    if (!verl.ok) return { statut: "FAIL", lu, grund: `la reclamation est partie mais le Verlauf n est pas atteint : ${verl.grund}` };
    const inFlight = verl.geladen && verl.geladen.schreibungen && !verl.geladen.schreibungen.ok;
    const nachA = await verlaufZaehlen(page, "Leistungsnachweis angefordert", wahl.karte.titel);
    const nachE = await verlaufZaehlen(page, "An den Leistungsnachweis erinnert", wahl.karte.titel);
    lu.verlauf_nachher = { angefordert: nachA.anzahl, erinnert: nachE.anzahl, gesamt: nachA.gesamt };
    lu.delta_angefordert = nachA.anzahl - standA.anzahl;
    lu.delta_erinnert = nachE.anzahl - standE.anzahl;
    lu.verlauf_anfrage = imVerlauf(verl.zeilen, "Leistungsnachweis angefordert", wahl.karte.titel)
      || imVerlauf(verl.zeilen, "An den Leistungsnachweis erinnert", wahl.karte.titel);
    lu.verlauf_erinnerung = imVerlauf(verl.zeilen, "An den Leistungsnachweis erinnert", wahl.karte.titel);

    const erwarteteAnfragen = lu.reklamation_war_offen ? 0 : 1;
    if (lu.delta_angefordert !== erwarteteAnfragen) {
      return { statut: (inFlight && lu.delta_angefordert < erwarteteAnfragen) ? "BLOCKED" : "FAIL", lu,
        grund: `le Verlauf compte ${lu.delta_angefordert} ligne(s) « Leistungsnachweis angefordert » (ln_angefordert, `
          + `management.js l.913) de plus pour « ${ohneBild(wahl.karte.titel)} » (${standA.anzahl} avant, ${nachA.anzahl} apres), `
          + `la ou la fiche en attend exactement ${erwarteteAnfragen} : `
          + (inFlight && lu.delta_angefordert < erwarteteAnfragen
            ? `la page ecrivait encore au rechargement (${verl.geladen.schreibungen.inFlight} en vol apres 120 s)`
            : lu.reklamation_war_offen
              ? "une reclamation etait DEJA ouverte sur cette box avant le geste, les deux clics ne devaient donc "
                + "produire que des relances"
              : "deux clics ne doivent jamais produire deux entrees — « une seule entree, un compteur qui monte, "
                + "jamais un doublon » (anfrageRepository.js l.44-57)") };
    }
    if (lu.delta_erinnert < 1) {
      return { statut: inFlight ? "BLOCKED" : "FAIL", lu,
        grund: `la seconde reclamation a ete cliquee, mais le Verlauf ne porte aucune ligne « An den Leistungsnachweis `
          + `erinnert » (ln_anfrage_erinnert, management.js l.914) DE PLUS pour « ${ohneBild(wahl.karte.titel)} » `
          + `(${standE.anzahl} avant, ${nachE.anzahl} apres)`
          + (inFlight
            ? ` : la page ecrivait encore au rechargement (${verl.geladen.schreibungen.inFlight} en vol apres 120 s)`
            : " : la relance n a pas ete tracee, et le compteur `mahnungen` que la fiche annonce ne se prouve nulle part") };
    }

    // Confirmation, et non preuve : le libelle relu apres rechargement est
    // derive de la LISTE des reclamations relue du serveur (`offeneAnfrage`,
    // l.184-185). Absent, il ne « passe » plus en silence.
    const auf2 = await aufstellen(page, o, { reiterName: "Ohne LN (Zeitraum)" });
    lu.aufstellung_relecture = auf2;
    if (auf2.ok) {
      const spaet = karteVon(await kartenLesen(page), wahl.karte.titel);
      lu.karte_nach_reload = spaet;
      lu.knopf_nach_reload = ((spaet && spaet.knoepfe) || [])
        .map((b) => b.text).find((t) => t.includes("LN anfordern") || t.includes("Erneut erinnern")) || null;
    }
    if (!lu.knopf_nach_reload || !lu.knopf_nach_reload.includes("Erneut")) {
      return { statut: "FAIL", lu,
        grund: `le Verlauf porte la reclamation et sa relance, mais apres rechargement la box propose `
          + `« ${lu.knopf_nach_reload || "aucun bouton de reclamation"} » au lieu de « Erneut erinnern » : l entree `
          + "`offen` de state:lnanfragen ne se relit pas a l ecran (offeneAnfrage, l.184)" };
    }
    return { statut: "PASS", lu };
  },

  // ----------------------------------------------------------
  //  S168 · Leistungsnachweise › 🗑 Datei löschen / Wiederherstellen
  //  (corbeille).
  //
  //  La fiche : « Écran → 🗑 → dateiLoeschenFragen(e) : frage({gefahr:true,
  //  titel:"Datei löschen?", details:"Die Datei wandert in den Papierkorb…",
  //  eingabe:{label:"Grund (Pflicht)", pflicht:true}}). Porte dateiLoeschen :
  //  le fileId du rec est mis à null, MAIS le binaire n'est jamais purgé — il
  //  est noté dans dateiPapierkorb. Retour possible : dateiWiederherstellen. »
  //
  //  LE GESTE PASSE PAR UNE QUESTION : un clic sur 🗑 ne fait RIEN tant que la
  //  boite n a pas ete remplie et validee. On lit donc ce que la boite DIT
  //  (elle doit annoncer la corbeille et exiger un motif), on la remplit, on
  //  valide, puis on relit — d abord la disparition de la ligne dans
  //  « LEISTUNGSNACHWEISE », ensuite son APPARITION sous « 🗑 PAPIERKORB »
  //  avec le motif que l on vient d ecrire. Le motif porte une marque unique :
  //  il ne peut venir de personne d autre.
  //
  //  ON NE TOUCHE QUE NOTRE PROPRE TEMOIN, AUX DEUX BOUTS. Le fichier mis a la
  //  corbeille est celui que ce lot a lui-meme depose (prefixe
  //  `vt2609-be-lnb-`), jamais un Leistungsnachweis de la campagne — et le
  //  depot qui le fabrique ne se fait que sur une Baustellenbox que l ecran
  //  dit VIDE, faute de quoi il ecraserait le Nachweis d un Sakra sans que
  //  rien ne parte a la corbeille.
  //
  //  IL EST REMIS EN PLACE, ET SI LA REPRISE ECHOUE, C EST DIT. La corbeille
  //  se prouve dans les deux sens : « ↩ Wiederherstellen » raccroche le
  //  fileId dans la meme ancre. Mais rien ne garantit ce retour dans TOUS les
  //  chemins de sortie : si le bouton manque ou si le fichier ne revient pas,
  //  l ancre rend FAIL en disant que le temoin RESTE a la corbeille, au lieu
  //  de laisser croire que la maison a retrouve son etat.
  // ----------------------------------------------------------
  "lnb-datei-loeschen": async (page, o) => {
    const lu = { anker: "lnb-datei-loeschen", praefix: PRAEFIX };
    await toastsHorchen(page);
    const auf = await aufstellen(page, o, { reiterName: "Dateien" });
    lu.aufstellung = auf;
    if (!auf.ok) return { statut: "BLOCKED", lu, grund: auf.grund };
    await warten(800);
    let dateien = await dateienLesen(page);
    lu.dateien_vorher = dateien;
    if (!dateien) {
      return { statut: "BLOCKED", lu,
        grund: "l onglet « Dateien » ne rend pas sa section « EMPFANGENE DATEIEN — BEARBEITEN & LÖSCHEN »" };
    }

    // Notre propre temoin, ou on le depose : on ne met a la corbeille que ce
    // que ce lot a lui-meme mis dans l app.
    let zeile = (dateien.nachweise || []).find((z) => z.text.includes(PRAEFIX)) || null;
    if (!zeile) {
      const aufBox = await aufstellen(page, o, { reiterName: "Ohne LN (Zeitraum)" });
      if (!aufBox.ok) return { statut: "BLOCKED", lu, grund: aufBox.grund };
      await zugeordneteZeigen(page);
      const karten = await kartenLesen(page);
      // LA PRECAUTION ETAIT A LA SORTIE ET LE TROU A L ENTREE. Cette ancre se
      // donne beaucoup de mal pour ne jeter QUE son propre temoin — et elle
      // fabriquait ce temoin en deposant, peut-etre, par-dessus le
      // Leistungsnachweis d un Sakra. On arrive ici SANS aucune ligne au
      // prefixe du lot dans « Dateien » : aucune box ne porte donc notre
      // temoin, et seule une box sans AUCUN depot convient (`nurLeer`), le
      // Kasten BE-EL2 d abord.
      const zeugen = { ok: true, eigen: new Set(), fremd: new Set(dateien.nachweise.map((z) => ohneBild(z.titel))) };
      const wahl = depotBoxWaehlen(karten, BEVORZUGT.datei, zeugen, { nurLeer: true });
      lu.box_wahl = { weg: wahl.weg, kandidaten: wahl.kandidaten, grund: wahl.grund || null };
      if (!wahl.karte) {
        return { statut: "BLOCKED", lu,
          karten: karten.map((k) => ({ titel: k.titel, chips: k.chips, depot: hatDepot(k),
            knoepfe: (k.knoepfe || []).map((b) => b.text) })),
          grund: "aucun fichier temoin de ce lot dans l onglet « Dateien », et aucune Baustellenbox VIDE pour en "
            + "deposer un : la recette refuse de mettre a la corbeille — et d ecraser — un Leistungsnachweis de la "
            + `campagne. ${VORAUSSETZUNG_LEERE_BOX}` };
      }
      const hoch = await lnHochladenAufBox(page, wahl.karte.titel, `${PRAEFIX}korb-${Date.now()}.png`, wahl.karte.i);
      lu.vorbereitung = hoch;
      if (!hoch.ok) return { statut: "BLOCKED", lu, grund: `precondition non obtenue — ${hoch.grund}` };
      weltNotiz(lu, `Leistungsnachweis temoin (BE-LNB) depose sur « ${wahl.karte.titel} » (${wahl.weg}) pour avoir un `
        + "fichier a mettre a la corbeille qui n appartienne qu a ce lot");
      if ((hoch.gruppe_anzahl || 1) > 1) {
        weltNotiz(lu, `ATTENTION PUPITRE : ce depot s est propage a ${hoch.gruppe_anzahl} Baustellenboxen de meme nom `
          + `et meme A-Nummer (toast : « ${hoch.gruppe_toast} »)`);
      }
      const auf2 = await aufstellen(page, o, { reiterName: "Dateien" });
      if (!auf2.ok) return { statut: "BLOCKED", lu, grund: auf2.grund };
      await warten(900);
      dateien = await dateienLesen(page);
      lu.dateien_nach_vorbereitung = dateien;
      zeile = (dateien && dateien.nachweise || []).find((z) => z.text.includes(PRAEFIX)) || null;
      if (!zeile) {
        return { statut: "FAIL", lu,
          grund: "le LN temoin vient d etre depose et se relit sur sa box, mais l onglet « Dateien » ne porte aucune "
            + "ligne a son nom (LnManagementView l.1059 : la liste est `mgmt.liste.filter(e => e.fileId)`)" };
      }
    }
    const name = (zeile.text.match(/vt2609-be-lnb-[\w.-]+/) || [])[0] || PRAEFIX;
    lu.datei = name;
    lu.zeile_vorher = zeile;

    const klick = await dateiZeileKnopf(page, name, "löschen");
    lu.klick = klick;
    if (!klick.ok) return { statut: "BLOCKED", lu, grund: klick.grund };

    // LE MOTIF EST LA TRACE DU LOT. La ligne de corbeille porte ce texte tel
    // quel (`dateiPapierkorb.grund`) : marque du lauf, ancre, jour joue. Le nom
    // du fichier n y est PAS repete — la ligne le porte deja, et la lecture de
    // `dateienLesen` coupe a 260 caracteres.
    const motiv = marke(`lnb-datei-loeschen ${TAG} · doppelter Upload`);
    lu.motiv = motiv;
    const box = await frageBeantworten(page, { text: motiv, anker: "lnb-datei-loeschen" });
    lu.frage = box;
    if (!box.ok) {
      return { statut: box.box ? "FAIL" : "BLOCKED", lu,
        grund: box.box
          ? box.grund
          : "aucune boite de confirmation apres le clic sur 🗑 : depuis le 04.09 ce geste est garde par `frage` "
            + "(LnManagementView l.140-150) et un clic seul ne doit RIEN faire" };
    }
    if (box.box && !/Papierkorb/i.test(box.box.details || "")) {
      return { statut: "FAIL", lu,
        grund: `la boite de confirmation ne dit pas que le fichier part a la CORBEILLE : details lus « ${box.box.details} »` };
    }

    // L effet, relu du serveur : la ligne quitte « LEISTUNGSNACHWEISE » et
    // apparait sous « 🗑 PAPIERKORB » avec NOTRE motif. Le fait ou le refus,
    // dans la meme boucle, jusqu a trois minutes (porte serialisee sous le
    // balayage) ; `dateiLoeschen` (hooks.js l.712-719) n emet « Datei gelöscht
    // — Nachweis bleibt erhalten » qu apres le rec et le Verlauf.
    let nach = null, fehler = null;
    lu.toasts = [];
    for (let i = 0; i < 360; i++) {
      await warten(500);
      const neu = await toastsHolen(page);
      lu.toasts.push(...neu.map((t) => t.text));
      fehler = neu.find((t) => /^(err|warn)$/.test(t.typ)) || null;
      if (fehler) break;
      nach = await dateienLesen(page);
      if (nach && (nach.papierkorb || []).some((z) => z.text.includes(name))) break;
    }
    lu.dateien_nachher = nach;
    if (fehler) return { statut: "BLOCKED", lu, grund: `la porte a refuse la mise a la corbeille : « ${fehler.text} »` };
    const korbZeile = (nach && nach.papierkorb || []).find((z) => z.text.includes(name)) || null;
    lu.korb_zeile = korbZeile;
    if (!korbZeile) {
      return { statut: "FAIL", lu,
        grund: `apres la confirmation, « ${name} » n apparait pas sous « 🗑 PAPIERKORB » : sans cette liste, la `
          + "retention posee par la porte serait invisible (LnManagementView l.1070-1089)" };
    }
    if (!korbZeile.text.includes(motiv)) {
      return { statut: "FAIL", lu,
        grund: `la ligne de corbeille existe mais ne porte pas le motif saisi : lue « ${korbZeile.text} », `
          + `attendu le motif « ${motiv} » (dateiPapierkorb.grund, managementRepository.js l.707-709)` };
    }
    lu.noch_in_nachweisen = (nach.nachweise || []).some((z) => z.text.includes(name));

    // Le retour : la corbeille n en est une que si un bouton la vide a
    // l envers (managementRepository.js l.719-736).
    const zurueck = await dateiZeileKnopf(page, name, "Wiederherstellen");
    lu.wiederherstellen = zurueck;
    if (zurueck.ok) {
      // Meme regle : le fait, jusqu a trois minutes, ou un refus cite.
      let wieder = null;
      for (let i = 0; i < 360; i++) {
        await warten(500);
        const neu = await toastsHolen(page);
        lu.toasts.push(...neu.map((t) => t.text));
        const f = neu.find((t) => /^(err|warn)$/.test(t.typ)) || null;
        if (f) { lu.wiederherstellen_fehler = f.text; break; }
        wieder = await dateienLesen(page);
        if (wieder && (wieder.nachweise || []).some((z) => z.text.includes(name))) break;
      }
      lu.dateien_nach_rueckgabe = wieder;
      lu.wieder_da = !!(wieder && (wieder.nachweise || []).some((z) => z.text.includes(name)));
      lu.korb_leer = !(wieder && (wieder.papierkorb || []).some((z) => z.text.includes(name)));
    }

    const geladen = await neuLaden(page);
    lu.neu_geladen = geladen;
    const auf3 = await aufstellen(page, o, { reiterName: "Dateien" });
    if (auf3.ok) { await warten(900); lu.dateien_nach_reload = await dateienLesen(page); }
    lu.bestaendig = !!(lu.dateien_nach_reload
      && (lu.dateien_nach_reload.nachweise || []).some((z) => z.text.includes(name)) === !!lu.wieder_da);

    if (!zurueck.ok) {
      weltNotiz(lu, `Le temoin « ${name} » RESTE a la corbeille : « ↩ Wiederherstellen » n a pas ete offert`);
      return { statut: "FAIL", lu,
        grund: `la mise a la corbeille est prouvee (ligne et motif relus), mais la ligne de corbeille n offre pas `
          + `« ↩ Wiederherstellen » — ${zurueck.grund}. Le temoin ${name} reste donc a la corbeille` };
    }
    if (!lu.wieder_da) {
      weltNotiz(lu, `Le temoin « ${name} » RESTE a la corbeille : « ↩ Wiederherstellen » a ete clique et le fichier `
        + "n est pas revenu dans la liste « LEISTUNGSNACHWEISE »");
      return { statut: "FAIL", lu,
        grund: `apres « ↩ Wiederherstellen », « ${name} » ne revient pas dans la liste « LEISTUNGSNACHWEISE » : `
          + "le binaire n a jamais ete purge (l.692) et le fileId doit se raccrocher" };
    }
    return { statut: "PASS", lu };
  },

  // ----------------------------------------------------------
  //  S169 · Klärung › Poser une question à l'Einsatzleitung.
  //
  //  La fiche : « Écran Leistungsnachweise → "?" lien "Frage an die
  //  Einsatzleitung" (title exact), possibilité de joindre des fichiers.
  //  Porte klaerungRepository.fragen. Crée l'entrée status:"offen" dans
  //  state:lnklaerung. Trace : klaerung_gefragt. Cloche :
  //  dispo:einsatzleiter. » Bords : « Sans ref complète → "Schicht-Bezug
  //  fehlt". Sans texte → "Die Frage ist Pflicht". »
  //
  //  LE LIEN PORTE SON `title`, PAS SON TEXTE : LnManagementView l.500-501
  //  rend « ❓ Einsatzleitung fragen » avec le title « Frage an die
  //  Einsatzleitung — … ». La fiche nomme le title ; l ecran, lui, ne montre
  //  que le libelle. On vise le libelle, qui est ce qu un homme lit.
  //
  //  LA RELECTURE : le fil de clarification s ouvre SUR la carte, avec la
  //  question prefixee « ❓ » et la pastille ambre « WARTET AUF DIE
  //  EINSATZLEITUNG » (l.609) — une pastille, pas un bouton. La question
  //  porte une marque unique de ce lauf, et elle doit survivre au
  //  rechargement.
  //
  //  ET ELLE EST LUE LA OU ELLE ARRIVE. Elle etait cherchee dans le `text` de
  //  `kartenLesen`, borne a 420 caracteres — or le fil est rendu APRES
  //  l en-tete, la ligne Sakra, l Ansprechpartner, les fichiers et les six
  //  boutons d action (l.395-502, puis l.577) : la carte a depense ses 420
  //  caracteres avant d atteindre la question, et l ancre rendait FAIL sur une
  //  question parfaitement ecrite. On passe par `klaerungLesen`, qui ne tronque
  //  rien, et on compare la marque ENTIERE.
  // ----------------------------------------------------------
  "lnb-klaerung-fragen": async (page, o) => {
    const lu = { anker: "lnb-klaerung-fragen", bevorzugt: bName(BEVORZUGT.klaerung) };
    await toastsHorchen(page);
    let auf = null, karten = [], wahl = null;
    for (const tagISO of TAGE_KANDIDATEN) {
      auf = await aufstellen(page, o, { reiterName: "Nach Tag", tagISO });
      if (!auf.ok) continue;
      karten = await kartenLesen(page);
      wahl = karteWaehlen(karten, BEVORZUGT.klaerung, (k) => hatKnopf(k, "Einsatzleitung fragen"), { nurEigen: true });
      if (wahl.karte) { lu.woche = auf.woche; lu.tag = tagISO; break; }
    }
    lu.aufstellung = auf;
    if (!auf || !auf.ok) return { statut: "BLOCKED", lu, grund: (auf && auf.grund) || "ecran inatteignable" };
    lu.karten = karten.map((k) => ({ titel: k.titel, tag: k.tag, chips: k.chips }));
    if (!wahl || !wahl.karte) {
      return { statut: "BLOCKED", lu,
        grund: (wahl && wahl.grund ? `${wahl.grund} — ` : "") + "aucune carte dans l onglet « Nach Tag » : le lien « ❓ Einsatzleitung fragen » vit sur une EintragCard "
          + "(LnManagementView l.500), et cette liste ne porte que les Baustellen-Tage encore sans LN et/ou sans RE "
          + "(arbeitsliste, management.js l.293). Une semaine entierement traitee n offre donc aucune porte de Klärung" };
    }
    lu.baustelle = wahl.karte.titel;
    lu.jour = wahl.karte.tag;
    lu.bevorzugt_genommen = wahl.bevorzugt;
    lu.karte_index = wahl.karte.i;

    const oeffnen = await karteKnopf(page, wahl.karte.titel, "Einsatzleitung fragen", wahl.karte.i);
    lu.oeffnen = oeffnen;
    if (!oeffnen.ok) return { statut: "BLOCKED", lu, grund: oeffnen.grund };
    await warten(700);

    const frageText = marke(`Laut LN mehr Mann als geplant auf ${wahl.karte.titel} — wer war zusaetzlich da?`);
    lu.frage = frageText;
    // LA MARQUE N EST PAS DEJA LA. Un lauf precedent de ce lot laisse ses fils
    // en place : on verifie AVANT d ecrire que cette question-ci n existe pas,
    // sinon la relecture pourrait saluer le travail d hier.
    const vorLesung = await klaerungLesen(page, wahl.karte.titel, wahl.karte.i);
    lu.faeden_vorher = vorLesung;
    if (fadenMitFrage(vorLesung, frageText)) {
      return { statut: "BLOCKED", lu,
        grund: "la marque de ce lauf est DEJA sur la carte avant le geste : la relecture ne pourrait rien prouver" };
    }

    const feld = await karteFeld(page, wahl.karte.titel, ".ln-panel textarea.inp", frageText, wahl.karte.i);
    lu.frage_gesetzt = feld;
    if (!feld.ok) {
      return { statut: "FAIL", lu,
        grund: `le champ « Frage an die Einsatzleitung » ne s est pas rempli — ${feld.grund}. Sans texte, la porte `
          + "refuse net (« Die Frage ist Pflicht », klaerung.js l.54) et le rouge accuserait la relecture d un echec d ecriture" };
    }

    const senden = await karteKnopf(page, wahl.karte.titel, "Fragen", wahl.karte.i);
    lu.senden = senden;
    if (!senden.ok) return { statut: "FAIL", lu, grund: `le bouton « Fragen » est introuvable apres la saisie — ${senden.grund}` };
    weltNotiz(lu, `Klärung ouverte sur la Schicht « ${wahl.karte.titel} » du ${wahl.karte.tag}, adressee a `
      + "l Einsatzleitung, qui recoit une cloche sur son ecran Durchführung");

    // LA PREUVE EST LUE LA OU ELLE ARRIVE. Le fil vit dans le panneau de
    // Klärung, bien au-dela des 420 caracteres de `kartenLesen` : on le lit
    // par `klaerungLesen`, sans borne, et on compare la marque ENTIERE.
    // Le fil n est rendu qu apres `klaerungRepository.fragen` et le refetch :
    // sous le balayage, jusqu a trois minutes. Le fait ou le refus (toast
    // « err »/« warn », cite) dans la meme boucle.
    let lesung = null, faden = null, fehler = null;
    lu.toasts = [];
    for (let i = 0; i < 360; i++) {
      await warten(500);
      const neu = await toastsHolen(page);
      lu.toasts.push(...neu.map((t) => t.text));
      fehler = neu.find((t) => /^(err|warn)$/.test(t.typ)) || null;
      if (fehler) break;
      lesung = await klaerungLesen(page, wahl.karte.titel, wahl.karte.i);
      faden = fadenMitFrage(lesung, frageText);
      if (faden) break;
    }
    lu.faeden_nachher = lesung;
    lu.faden = faden;
    if (fehler) return { statut: "BLOCKED", lu, grund: `la porte a refuse la question : « ${fehler.text} »` };
    lu.pastille_wartet = !!faden && (faden.chips || []).some((c) => bas(c).includes("wartet auf die einsatzleitung"));

    if (!faden) {
      return { statut: "FAIL", lu,
        grund: `la question posee ne se relit dans aucun fil de Klärung de la carte « ${wahl.karte.titel} » `
          + `(${(lesung && lesung.anzahl) || 0} fil(s) lus, texte entier)`
          + (lu.toasts.length ? ` — la porte a repondu : « ${lu.toasts.join(" | ")} »` : " — et la porte n a rien repondu du tout") };
    }

    // Le serveur : apres rechargement, le fil doit encore etre la.
    const geladen = await neuLaden(page);
    lu.neu_geladen = geladen;
    const auf2 = await aufstellen(page, o, { reiterName: "Nach Tag", tagISO: lu.tag });
    lu.aufstellung_relecture = auf2;
    if (!auf2.ok) return { statut: "FAIL", lu, grund: `la question est posee mais l ecran n est pas retrouve apres rechargement : ${auf2.grund}` };
    // 24.09.2026 (tour 4, meme defaut que lnb-klaerung-reponse-cloture plus
    // bas) — l indice de la carte visait AVANT le rechargement (l.2828, l.2863)
    // et se perdait APRES : sur un titre qui revient plusieurs fois a l ecran
    // (plusieurs jours ou plusieurs Schichten sous « Nach Tag »), `find(passtTitel)`
    // sans indice peut relire une AUTRE carte du meme nom. On revise donc au
    // meme indice qu avant le rechargement.
    const spaetLesung = await klaerungLesen(page, wahl.karte.titel, wahl.karte.i);
    const spaetFaden = fadenMitFrage(spaetLesung, frageText);
    lu.faeden_nach_reload = spaetLesung;
    lu.faden_nach_reload = spaetFaden;
    lu.bestaendig = !!spaetFaden;
    lu.pastille_nach_reload = !!spaetFaden
      && (spaetFaden.chips || []).some((c) => bas(c).includes("wartet auf die einsatzleitung"));
    if (!lu.bestaendig) {
      return { statut: "FAIL", lu,
        grund: `la question s affichait apres le clic, mais apres rechargement aucun fil de « ${wahl.karte.titel} » ne `
          + "la porte plus : l entree n a pas ete gardee dans state:lnklaerung" };
    }
    if (!lu.pastille_nach_reload) {
      return { statut: "FAIL", lu,
        grund: "le fil est garde mais ne porte pas la pastille « wartet auf die Einsatzleitung » : le statut « offen » "
          + `ne se lit pas a l ecran (LnManagementView l.609 ; pastilles lues : `
          + `${((spaetFaden && spaetFaden.chips) || []).join(" · ") || "aucune"})` };
    }
    return { statut: "PASS", lu };
  },

  // ----------------------------------------------------------
  //  S169 · Klärung › Lire la réponse et clore par une décision.
  //
  //  La fiche : « L'Einsatzleitung a répondu (depuis SON écran, hors ce
  //  profil) ; Kemal referme le fil par une décision documentée. Porte
  //  klaerungRepository.abschliessen(id, entscheidung, akteur) :
  //  status:"abgeschlossen", entschiedenVon, abschlussTs. Trace :
  //  klaerung_abgeschlossen. » Bords : « Entscheidung vide → "Die
  //  Entscheidung ist Pflicht". »
  //
  //  CE GESTE DECIDE, ET IL DECIDE SUR UN FIL DE LA CAMPAGNE. Le profil lnb ne
  //  peut pas fabriquer la reponse : `klaerungRepository.antworten` vit sur
  //  l ecran « Durchführung », et `DISPO_ALLOW.lnb` (roles.js l.268) ne
  //  contient pas cette vue. Le fil est donc un objet TROUVE, et la decision
  //  ecrite ici est une decision metier posee au nom du LN-Management. Elle
  //  est declaree dans l en-tete et dans `lu.welt_veraendert`.
  //
  //  UN SEUL CHEMIN, ET LE SECOND A ETE RETIRE. Le lot prenait, a defaut d un
  //  fil « beantwortet », un fil « abgeschlossen » qu il ROUVRAIT par
  //  « ↩ Korrigieren » (l.606-608) — la porte `abschliessen` n ayant jamais eu
  //  de garde de statut, elle acceptait. Ce repli remplacait la DECISION
  //  FINALE d un autre, sur un differend d un Leistungsnachweis de la
  //  campagne, par une phrase de banc : l ancienne decision n est conservee
  //  nulle part dans l entree, elle ne survit que dans une ligne
  //  `klaerung_abgeschlossen` du journal. Que la porte le permette n autorise
  //  pas la recette a le faire. Le repli a donc disparu le 17.09 : sans fil
  //  « beantwortet », l ancre rend BLOCKED en nommant ce qui manque — une
  //  reponse de l Einsatzleitung sur une Schicht de la fenetre.
  //
  //  LE FIL EST NOMME, PAS DEVINE. `klaerungenFuer` rend TOUS les fils de la
  //  Schicht, et chaque fil « beantwortet » rend SON champ et SON
  //  « Abschließen », tous lies au MEME etat React `entschTxt` (l.596-600).
  //  Remplir « le premier champ de la carte » et cliquer « le premier bouton »
  //  pouvait clore un AUTRE fil avec une decision qui ne le concernait pas,
  //  pendant que la relecture, cherchant le texte n importe ou sur la carte,
  //  le trouvait et rendait PASS. On vise par INDICE de fil, et on exige que
  //  la decision se relise dans le bloc de CE fil-la.
  //
  //  LA RELECTURE : la ligne « ✓ <auteur>: <decision> » de CE fil, avec la
  //  decision que l on vient d ecrire, apres rechargement — texte entier, le
  //  fil etant retrouve par sa QUESTION, qu un rechargement ne deplace pas.
  // ----------------------------------------------------------
  "lnb-klaerung-reponse-cloture": async (page, o) => {
    const lu = { anker: "lnb-klaerung-reponse-cloture" };
    await toastsHorchen(page);

    /** Tous les fils de Klärung de la semaine affichee, carte par carte et fil
     *  par fil, texte ENTIER. Un drapeau par CARTE ne disait pas quel fil
     *  portait le champ : c est ce qui permettait de clore le mauvais. */
    const suchen = async () => {
      const karten = await kartenLesen(page);
      const out = [];
      for (const k of karten) {
        const lesung = await klaerungLesen(page, k.titel, k.i);
        if (!lesung || !lesung.ok || !lesung.faeden.length) continue;
        for (const f of lesung.faeden) out.push({ titel: k.titel, karte_index: k.i, ...f });
      }
      return out;
    };

    let auf = null, gefunden = null, wo = null;
    for (const tagISO of TAGE_KANDIDATEN) {
      auf = await aufstellen(page, o, { reiterName: "Nach Tag", tagISO });
      if (!auf.ok) continue;
      const faeden = await suchen();
      lu[`faeden_${tagISO}`] = faeden.map((f) => ({ titel: f.titel, i: f.i,
        hat_feld: f.hat_feld, hat_abschliessen: f.hat_abschliessen, hat_korrigieren: f.hat_korrigieren,
        text: f.text.slice(0, 200) }));
      // UN FIL « BEANTWORTET », ET RIEN D AUTRE. Le repli qui rouvrait un fil
      // deja clos par « ↩ Korrigieren » a ete retire : il ecrasait la decision
      // finale d un autre sur un differend de la campagne.
      // 24.09.2026 — ET SUR UN KASTEN BE-EL2 SEULEMENT. Tour 4 : la decision
      // finale a ete ecrite sur un fil de « VT2609-B01 », un differend de la
      // campagne. Les fils des autres cartes sont lus et nommes, jamais clos.
      lu[`faeden_kampagne_${tagISO}`] = faeden.filter((f) => !f.titel.includes(EIGENE_BOX) && f.hat_feld && f.hat_abschliessen).map((f) => f.titel);
      gefunden = faeden.find((f) => f.titel.includes(EIGENE_BOX) && f.hat_feld && f.hat_abschliessen) || null;
      if (gefunden) { wo = tagISO; lu.woche = auf.woche; break; }
    }
    lu.aufstellung = auf;
    if (!auf || !auf.ok) return { statut: "BLOCKED", lu, grund: (auf && auf.grund) || "ecran inatteignable" };
    if (!gefunden) {
      return { statut: "BLOCKED", lu,
        grund: `aucun fil de Klärung d un Kasten « ${EIGENE_BOX} » (semaine du 05.10 ou du 29.09) n est « beantwortet » ; les fils « beantwortet » de la campagne ne sont pas clos par ce lot. Precondition : lnb-klaerung-fragen sur un Kasten BE-EL2, puis la reponse de l Einsatzleitung. ` + "(champ « Finale "
          + "Entscheidung … » + « Abschließen »). La reponse ne peut pas etre fabriquee sous ce profil : "
          + "`klaerungRepository.antworten` vit sur l ecran « Durchführung » et `DISPO_ALLOW.lnb` (roles.js l.268) ne "
          + "contient pas cette vue. Et un fil DEJA CLOS ne sera pas rouvert par « ↩ Korrigieren » pour s en servir : "
          + "cela remplacerait la decision finale d un autre, sur un differend d un Leistungsnachweis de la campagne, "
          + "par une phrase de banc. Il manque une reponse de l Einsatzleitung sur une Schicht de la fenetre" };
    }
    lu.tag = wo;
    lu.baustelle = gefunden.titel;
    lu.fil_vorher = { i: gefunden.i, text: gefunden.text };
    lu.karte_index = gefunden.karte_index;
    lu.weg = "fil « beantwortet » : le champ de decision et « Abschließen » sont offerts d emblee";
    // L EMPREINTE DU FIL : sa question, qui ne bouge pas. Un indice peut se
    // decaler d un rechargement a l autre, la question non.
    const abdruck = n(gefunden.text).slice(0, 90);
    lu.faden_abdruck = abdruck;

    const entscheidung = marke("Klärung abgeschlossen : Einsatz bestaetigt, LN gilt wie gemeldet");
    lu.entscheidung = entscheidung;
    const feld = await klaerungFeld(page, gefunden.titel, gefunden.i, entscheidung, gefunden.karte_index);
    lu.entscheidung_gesetzt = feld;
    if (!feld.ok) {
      return { statut: "FAIL", lu,
        grund: `le champ « Finale Entscheidung … » du fil n° ${gefunden.i} ne s est pas rempli — ${feld.grund}. Vide, `
          + "la porte refuse (« Die Entscheidung ist Pflicht », klaerung.js l.118)" };
    }

    const senden = await klaerungKnopf(page, gefunden.titel, gefunden.i, "Abschließen", gefunden.karte_index);
    lu.senden = senden;
    if (!senden.ok) {
      return { statut: "FAIL", lu,
        grund: `le bouton « Abschließen » du fil n° ${gefunden.i} est introuvable — ${senden.grund}` };
    }
    weltNotiz(lu, `Decision finale ECRITE sur un fil de Klärung d un Kasten BE-EL2, Schicht « ${gefunden.titel} » : `
      + `« ${entscheidung} ». Le fil etait « beantwortet » ; la decision est posee au nom du LN-Management et rien `
      + "ne la retire depuis l ecran");

    // LA DECISION SE RELIT DANS LE BLOC DE CE FIL, pas n importe ou sur la
    // carte : chercher le texte dans toute la carte rendait PASS alors qu un
    // SECOND fil venait d etre clos par une decision qui ne le concernait pas.
    // LA PORTE D ABORD : la vue n emet « Klärung abgeschlossen ✓ »
    // (LnManagementView l.637) qu apres `klaerungRepository.abschliessen`, et
    // rend l erreur de la porte en toast « err ». Puis le fait, dans le fil.
    const porte = await porteAbwarten(page, { erfolg: /Klärung abgeschlossen/i, sekunden: 180 });
    lu.porte = { ok: porte.ok, gewartet_s: porte.gewartet_s, ausgelaufen: !!porte.ausgelaufen,
      fehler: porte.fehler && porte.fehler.text };
    lu.toasts = porte.toasts.map((t) => t.text);
    if (porte.fehler) return { statut: "BLOCKED", lu, grund: `la porte a refuse la cloture : « ${porte.fehler.text} »` };
    let lesung = null, faden = null;
    for (let i = 0; i < 60; i++) {
      lesung = await klaerungLesen(page, gefunden.titel, gefunden.karte_index);
      faden = fadenMitFrage(lesung, abdruck);
      if (faden && faden.text.includes(entscheidung)) break;
      faden = null;
      await warten(500);
    }
    lu.faeden_nachher = lesung;
    lu.faden_nachher = faden;
    if (!faden) {
      return { statut: "FAIL", lu,
        grund: `la decision ne se relit pas DANS LE FIL vise de « ${gefunden.titel} » (celui qui porte `
          + `« ${abdruck} »)`
          + (lu.toasts.length ? ` — la porte a repondu : « ${lu.toasts.join(" | ")} »` : " — et la porte n a rien repondu du tout") };
    }
    // Aucun AUTRE fil de la carte ne doit porter cette decision : un seul
    // `entschTxt` pour toute la carte, et un clic mal vise se verrait ici.
    lu.andere_faeden_betroffen = ((lesung && lesung.faeden) || [])
      .filter((f) => f.i !== faden.i && f.text.includes(entscheidung))
      .map((f) => ({ i: f.i, text: f.text.slice(0, 200) }));
    if (lu.andere_faeden_betroffen.length) {
      return { statut: "FAIL", lu,
        grund: `la decision de ce lauf se relit aussi dans ${lu.andere_faeden_betroffen.length} AUTRE(S) fil(s) de `
          + `« ${gefunden.titel} » : un fil de Klärung de la campagne a ete clos par une decision qui ne le concerne pas` };
    }

    const geladen = await neuLaden(page);
    lu.neu_geladen = geladen;
    const auf2 = await aufstellen(page, o, { reiterName: "Nach Tag", tagISO: lu.tag });
    if (!auf2.ok) return { statut: "FAIL", lu, grund: `la decision est posee mais l ecran n est pas retrouve : ${auf2.grund}` };
    // 24.09.2026 (tour 4) — MEME BAUSTELLE, PLUSIEURS FILS : trois cartes
    // « VT2609-B01 Frankfurt » coexistent le 07.10.26 sous « Nach Tag »
    // (`lu.faeden_2026-10-07`, i=0,1,2 — des Schichten distinctes du meme
    // chantier). `klaerungLesen(page, titel)` SANS indice retombe sur
    // `alleKarten.find(passtTitel)` (l.1121) : la PREMIERE carte de ce titre
    // dans le DOM RELU, pas forcement celle qui porte NOTRE fil — d ou le FAIL
    // mesure (« la carte ne rend aucun panneau de Klärung »), alors que la
    // decision etait bien gardee sur la bonne carte. On revise donc au meme
    // `karte_index` qu avant le clic, exactement comme au l.3034 ci-dessus.
    const spaetLesung = await klaerungLesen(page, gefunden.titel, gefunden.karte_index);
    const spaetFaden = fadenMitFrage(spaetLesung, abdruck);
    lu.faeden_nach_reload = spaetLesung;
    lu.faden_nach_reload = spaetFaden;
    lu.bestaendig = !!spaetFaden && spaetFaden.text.includes(entscheidung);
    if (!lu.bestaendig) {
      return { statut: "FAIL", lu,
        grund: `la decision s affichait apres le clic, mais apres rechargement le fil de « ${gefunden.titel} » ne la `
          + "porte plus : `status:\"abgeschlossen\"` n a pas ete garde dans state:lnklaerung" };
    }
    return { statut: "PASS", lu };
  },

  // ----------------------------------------------------------
  //  S169 · Sakra-Kanal › Message de groupe / annonce épinglée.
  //
  //  La fiche : « Écran → composant SakraKanal, champ texte, Ctrl/⌘+Entrée
  //  pour envoyer (SakraKanal.jsx:44-57). Porte kanalRepository.senden(...).
  //  Épingler une annonce ("📌" toggle, SakraKanal.jsx:60, 138-139) :
  //  kanalRepository.pinnen({id, on}). » Bords : « Aucun texte ET aucune pièce
  //  jointe → renvoyé leer:true, rien n'est écrit. »
  //
  //  ON JOUE L ENVOI PAR CTRL+ENTREE, comme la fiche le nomme : c est le
  //  chemin `onKey` (l.57), et il appelle la MEME fonction que le bouton. Si
  //  le raccourci ne produit rien, on retombe sur « Senden » et on le DIT —
  //  un repli mesure vaut mieux qu un vert fabrique.
  //
  //  LA RELECTURE SE FAIT EN DEUX TEMPS, tous deux a l ecran :
  //   1. la bulle `.kanal-b` porte le texte, l auteur et son role
  //      (« ✅ … · LN-Management », ROLLE_IC/ROLLE_LABEL l.18-20) ;
  //   2. apres « 📌 », la MEME annonce remonte dans `.kanal-pins` — c est la
  //      seule lecture de `gepinnt` qu offre l ecran (l.104-122).
  //  Puis on recharge : une annonce epinglee qui ne survit pas au serveur
  //  n est pas une annonce.
  //
  //  ET LA MARQUE EST COMPAREE ENTIERE. Ce lot laisse son message et son
  //  annonce epinglee en place d un lauf a l autre, et les relectures
  //  comparaient sur quarante caracteres — c est-a-dire sur la partie FIXE de
  //  la marque, l heure etant alors en queue. Le travail d hier satisfaisait
  //  donc chaque test : un lauf pouvait echouer a envoyer, echouer a
  //  epingler, et rendre PASS. L heure est passee en tete, les bulles et les
  //  pins sont lus sur 400 caracteres, la comparaison porte sur la chaine
  //  entiere, et l ancre verifie AVANT le geste que sa marque n est pas deja
  //  la.
  // ----------------------------------------------------------
  "lnb-sakra-kanal": async (page, o) => {
    const lu = { anker: "lnb-sakra-kanal" };
    await toastsHorchen(page);
    const auf = await aufstellen(page, o, { reiterName: "Sakra-Kanal" });
    lu.aufstellung = auf;
    if (!auf.ok) return { statut: "BLOCKED", lu, grund: auf.grund };
    await warten(1200);

    const kanalLesen = () => page.evaluate(() => {
      const nn = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const k = document.querySelector(".kanal");
      if (!k) return null;
      return {
        kopf: nn((k.querySelector(".kanal-head") || {}).innerText).slice(0, 160),
        mitglieder: nn((k.querySelector(".kanal-head b") || {}).innerText),
        // 400 caracteres, et non 200 : la marque de ce lauf doit tenir en
        // ENTIER dans ce qu on relit, sinon on compare des moities.
        pins: [...k.querySelectorAll(".kanal-pins .kanal-pin")].map((p) => nn(p.innerText).slice(0, 400)),
        nachrichten: [...k.querySelectorAll(".kanal-msgs .kanal-b")].map((b) => ({
          text: nn(b.innerText).slice(0, 400),
          von: nn((b.querySelector(".kanal-b-von") || {}).innerText),
          klassen: b.className,
        })).slice(-12),
        // Les puces de destinataire deja choisies : le bloc de saisie en
        // contient, et elles portent chacune un bouton « ✕ » AVANT « Senden ».
        ziele: [...k.querySelectorAll(".kanal-compose .wchip")].map((z) => nn(z.innerText)),
        hat_feld: !!k.querySelector(".kanal-compose textarea"),
      };
    });

    lu.kanal_vorher = await kanalLesen(page);
    if (!lu.kanal_vorher) {
      return { statut: "BLOCKED", lu,
        grund: "l onglet « Sakra-Kanal » ne rend aucun composant `.kanal` (SakraKanal.jsx l.73)" };
    }
    if (!lu.kanal_vorher.hat_feld) {
      return { statut: "BLOCKED", lu,
        grund: "le canal est rendu mais n offre aucun champ de saisie `.kanal-compose textarea` : ce profil ne peut pas ecrire" };
    }

    const text = marke("Erinnerung an alle Sakras und BÜPs: Leistungsnachweise bitte am Einsatztag hochladen");
    lu.nachricht = text;
    lu.ziele_vorher = lu.kanal_vorher.ziele;
    // LA MARQUE N EST PAS DEJA LA. Ce lot laisse ses messages et son annonce
    // epinglee en place d un lauf a l autre : on verifie AVANT d ecrire, et on
    // comparera ensuite sur la chaine ENTIERE.
    const schonDa = (lu.kanal_vorher.nachrichten || []).some((m) => m.text.includes(text))
      || (lu.kanal_vorher.pins || []).some((p) => p.includes(text));
    if (schonDa) {
      return { statut: "BLOCKED", lu,
        grund: "la marque de ce lauf est DEJA dans le canal avant le geste : la relecture ne pourrait rien prouver" };
    }
    const pose = await page.evaluate((t) => {
      const el = document.querySelector(".kanal-compose textarea");
      if (!el) return 0;
      el.focus();
      Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set.call(el, t);
      el.dispatchEvent(new Event("input", { bubbles: true }));
      return String(el.value || "").length;
    }, text);
    lu.feld_laenge = pose;
    if (!pose) return { statut: "FAIL", lu, grund: "le champ du Sakra-Kanal n a pas pris le texte" };

    // Le chemin que la fiche nomme : Ctrl/⌘ + Entree (SakraKanal.jsx l.57).
    await page.keyboard.down("Control");
    await page.keyboard.press("Enter");
    await page.keyboard.up("Control");
    lu.weg = "Ctrl+Enter";
    let kanal = null, da = false;
    for (let i = 0; i < 30; i++) {
      await warten(500);
      kanal = await kanalLesen(page);
      da = !!kanal && (kanal.nachrichten || []).some((m) => m.text.includes(text));
      if (da) break;
    }
    if (!da) {
      // REPLI MESURE : le bouton « Senden », VISE PAR SON TEXTE. Il etait
      // choisi comme « le premier bouton actif de .kanal-compose » — or ce
      // bloc porte aussi, AVANT lui, un bouton « ✕ » par puce de destinataire
      // (SakraKanal.jsx l.165-168). Des qu un destinataire etait present — un
      // etat que la recette ne controle pas — le repli RETIRAIT un
      // destinataire au lieu d envoyer, puis rendait FAIL « le message ne se
      // relit dans aucune bulle ». Un repli mesure vise ce qu il veut.
      const wieder = await page.evaluate((t) => {
        const nn = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const el = document.querySelector(".kanal-compose textarea");
        if (el && !String(el.value || "").trim()) {
          el.focus();
          Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set.call(el, t);
          el.dispatchEvent(new Event("input", { bubbles: true }));
        }
        const b = [...document.querySelectorAll(".kanal-compose button")]
          .find((x) => nn(x.innerText).includes("Senden") && !x.disabled && x.getClientRects().length > 0);
        if (!b) {
          return { ok: false,
            angeboten: [...document.querySelectorAll(".kanal-compose button")]
              .map((x) => ({ text: nn(x.innerText), aus: !!x.disabled })) };
        }
        b.scrollIntoView({ block: "center", behavior: "instant" });
        b.click();
        return { ok: true, text: nn(b.innerText) };
      }, text);
      lu.senden_knopf = wieder;
      lu.weg = `Ctrl+Enter sans effet, repli sur le bouton « Senden » (${wieder.ok ? "clique" : "introuvable"})`;
      for (let i = 0; i < 30 && wieder.ok; i++) {
        await warten(500);
        kanal = await kanalLesen(page);
        da = !!kanal && (kanal.nachrichten || []).some((m) => m.text.includes(text));
        if (da) break;
      }
    }
    lu.kanal_nachher = kanal;
    lu.ziele_nachher = (kanal && kanal.ziele) || [];
    lu.toasts = (await toastsHolen(page)).map((t) => t.text);
    if (!da) {
      return { statut: "FAIL", lu,
        grund: "le message ne se relit dans aucune bulle `.kanal-b` du fil, ni par Ctrl+Enter ni par le bouton « Senden »"
          + ` (destinataires choisis dans le bloc de saisie : ${(lu.ziele_vorher || []).join(" · ") || "aucun"})`
          + (lu.toasts.length ? ` — toast : « ${lu.toasts.join(" | ")} »` : "") };
    }
    weltNotiz(lu, "Message envoye au Sakra-Kanal (tous les Sakras, BÜP et roles Dispo membres du canal le voient)");
    lu.bulle = (kanal.nachrichten || []).find((m) => m.text.includes(text)) || null;
    lu.als_lnb_gezeichnet = !!lu.bulle && /LN-Management/.test(lu.bulle.text + " " + lu.bulle.von);

    // L annonce epinglee : la bascule « 📌 » de CETTE bulle.
    const pin = await page.evaluate((t) => {
      const nn = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const b = [...document.querySelectorAll(".kanal-msgs .kanal-b")].find((x) => nn(x.innerText).includes(t));
      if (!b) return { ok: false, grund: "la bulle du message n est plus dans le fil au moment de l epinglage" };
      const k = b.querySelector("button.kanal-pinbtn");
      if (!k) return { ok: false, grund: "la bulle n offre aucun bouton « 📌 » : le role n a pas le droit d epingler (darfPinnen)" };
      k.scrollIntoView({ block: "center", behavior: "instant" });
      k.click();
      return { ok: true, text: nn(k.innerText) };
    }, text);
    lu.pin = pin;
    if (!pin.ok) {
      return { statut: "FAIL", lu,
        grund: `le message est bien au fil mais l epinglage n est pas offert — ${pin.grund}. `
          + "L annonce epinglee est la seconde moitie de cette fonction (SakraKanal.jsx l.59-62, 138-139)" };
    }

    let angepinnt = false;
    for (let i = 0; i < 40; i++) {
      await warten(500);
      kanal = await kanalLesen(page);
      angepinnt = !!kanal && (kanal.pins || []).some((p) => p.includes(text));
      if (angepinnt) break;
    }
    lu.kanal_nach_pin = kanal;
    if (!angepinnt) {
      return { statut: "FAIL", lu,
        grund: "apres « 📌 », l annonce ne remonte pas dans le bandeau `.kanal-pins` : `gepinnt` n a pas ete pose "
          + "(kanalRepository.pinnen, l.55-70)" };
    }
    weltNotiz(lu, "Annonce EPINGLEE au Sakra-Kanal : elle reste en tete du canal pour tous ses membres, "
      + "et ce lot ne la depingle pas");

    const geladen = await neuLaden(page);
    lu.neu_geladen = geladen;
    const auf2 = await aufstellen(page, o, { reiterName: "Sakra-Kanal" });
    lu.aufstellung_relecture = auf2;
    if (!auf2.ok) return { statut: "FAIL", lu, grund: `l annonce est epinglee mais l ecran n est pas retrouve : ${auf2.grund}` };
    await warten(1200);
    const spaet = await kanalLesen(page);
    lu.kanal_nach_reload = spaet;
    lu.bestaendig_nachricht = !!spaet && (spaet.nachrichten || []).some((m) => m.text.includes(text));
    lu.bestaendig_pin = !!spaet && (spaet.pins || []).some((p) => p.includes(text));
    if (!lu.bestaendig_nachricht || !lu.bestaendig_pin) {
      return { statut: "FAIL", lu,
        grund: `apres rechargement, le canal ne redit plus l annonce (message : ${lu.bestaendig_nachricht ? "oui" : "non"}, `
          + `epingle : ${lu.bestaendig_pin ? "oui" : "non"}) : l ecriture n a pas atteint state:sakrakanal` };
    }
    return { statut: "PASS", lu };
  },
};

// ============================================================
//  LE SEMOIR DU LOT (24.09.2026, tour 6c) — table SAAT, jamais comptee dans
//  les 469 (registre SAAT-BE-lnb.jsonl).
//
//  « klaerung-el » : UNE Klärung OUVERTE du LN-Management sur le moyeu
//  BE-EL2, posee sous le compte lnb AVANT le profil einsatzleiter, pour
//  einsatzleiter-durch-klaerung-ln.
//
//  POURQUOI. La section « KLÄRUNGEN DES LN-MANAGEMENTS » de la Durchführung
//  ne se rend que sous `darf && offeneFragen.length > 0`
//  (DurchfuehrungBoard.jsx:383), `offeneFragen` gardant les Klärungen au
//  statut « offen » (l.73), toutes semaines confondues. La seule porte qui en
//  POSE une est `klaerungRepository.fragen` (ln/klaerung.js:54), sur l ecran
//  du LN-Management (« ❓ Einsatzleitung fragen »), que l Einsatzleitung n a
//  pas. L ancre de ce lot qui la pose (lnb-klaerung-fragen) se joue APRES le
//  profil einsatzleiter dans le tour, et une fois PASS elle ne se rejoue
//  plus : au tour 6c (05:27Z) il n y avait plus aucune Klärung « offen » —
//  celle de 02:11 avait deja recu sa reponse — et la suivante n a ete posee
//  qu a 05:34, par le lnb du meme tour.
//
//  LE RETOUR EST LA REPONSE ELLE-MEME. L ancre consommatrice repond
//  (`klaerungRepository.antworten`, klaerung.js:104-111) : le fil passe
//  « beantwortet » et quitte la section ; lnb-klaerung-reponse-cloture le
//  clot comme tout fil repondu d un Kasten BE-EL2, et le retrait du moyeu
//  (be-hub-abbau, cascade `baustellenLoeschplan`,
//  lib/baustelleCascade.js:797-812) l emporte avec le Kasten.
//
//  IDEMPOTENT. Consommateur deja PASS au registre : rien n est pose. Un fil
//  du lot (marque « VT2609-BE-LNB ») encore « offen » (pastille « WARTET AUF
//  DIE EINSATZLEITUNG ») sur une carte BE-EL2 : relu, rien d ecrit. Sinon une
//  question neuve, marquee « BE-LNB-SAAT klaerung-el », relue dans son fil
//  (texte entier) puis apres UN rechargement, pastille comprise.
// ============================================================
const KLAERUNG_EL_KONSUMENT = { profil: "einsatzleiter", anker: "einsatzleiter-durch-klaerung-ln" };
const KLAERUNG_EL_ZEICHEN = "BE-LNB-SAAT klaerung-el";
const KLAERUNG_SEK = 240;
/** La pastille d un fil « offen » (LnManagementView), lue en minuscules. */
const wartetAufEl = (f) => ((f && f.chips) || []).some((c) => bas(c).includes("wartet auf die einsatzleitung"));

/** Le dernier verdict d une ancre, lu dans le registre append-only de son
 *  profil (docs/AUTOPILOT/VT2609/PROBE/BEWEIS-BE-<profil>.jsonl). Rend null
 *  quand le registre manque ou ne nomme pas l ancre. Lecture seule (meme
 *  lecture que teamleiter-2 `letzterVerdikt`). */
function letzterVerdikt(profil, anker) {
  try {
    const datei = fileURLToPath(new URL(`../../../../../docs/AUTOPILOT/VT2609/PROBE/BEWEIS-BE-${profil}.jsonl`, import.meta.url));
    if (!existsSync(datei)) return null;
    let letzte = null;
    for (const zeile of readFileSync(datei, "utf8").split("\n")) {
      if (!zeile.trim()) continue;
      let x = null;
      try { x = JSON.parse(zeile); } catch { continue; }
      const a = (x && ((x.ref && x.ref.anker) || x.anker)) || null;
      if (a === anker) letzte = x.statut || null;
    }
    return letzte;
  } catch { return null; }
}

/** Les fils de Klärung du LOT (marque de `marke`) encore « offen », sur les
 *  cartes BE-EL2 de l onglet affiche, texte entier. */
async function offeneEigeneFaeden(page) {
  const karten = await kartenLesen(page);
  const offen = [];
  for (const k of karten.filter((x) => x.titel.includes(EIGENE_BOX))) {
    const lesung = await klaerungLesen(page, k.titel, k.i);
    if (!lesung || !lesung.ok) continue;
    for (const f of lesung.faeden) {
      if (f.text.includes("VT2609-BE-LNB") && wartetAufEl(f)) offen.push({ titel: k.titel, karte_index: k.i, i: f.i, text: f.text });
    }
  }
  return { karten, offen };
}

/** Le fil qui porte `stueck`, cherche sur TOUTES les cartes BE-EL2 : un
 *  rechargement peut deplacer l indice d une carte, pas la question. */
async function eigenerFaden(page, stueck) {
  for (const k of (await kartenLesen(page)).filter((x) => x.titel.includes(EIGENE_BOX))) {
    const f = fadenMitFrage(await klaerungLesen(page, k.titel, k.i), stueck);
    if (f) return { titel: k.titel, karte_index: k.i, ...f };
  }
  return null;
}

async function klaerungElSaeen(page, o) {
  const verdikt = letzterVerdikt(KLAERUNG_EL_KONSUMENT.profil, KLAERUNG_EL_KONSUMENT.anker);
  const lu = { konsument: `${KLAERUNG_EL_KONSUMENT.profil}/${KLAERUNG_EL_KONSUMENT.anker} : ${verdikt || "sans verdict"}` };
  if (verdikt === "PASS") return { statut: "PASS", lu: { ...lu, wie: "consommateur deja PASS : rien n est pose" } };
  await toastsHorchen(page);
  let auf = null, wahl = null;
  lu.gelesen = [];
  for (const tagISO of TAGE_KANDIDATEN) {
    auf = await aufstellen(page, o, { reiterName: "Nach Tag", tagISO });
    if (!auf.ok) { lu.gelesen.push({ tag: tagISO, grund: auf.grund }); continue; }
    const r = await offeneEigeneFaeden(page);
    lu.gelesen.push({ tag: tagISO, woche: auf.woche,
      be_el2: r.karten.filter((k) => k.titel.includes(EIGENE_BOX)).map((k) => `${k.titel} · ${k.tag}`), offen: r.offen.length });
    if (r.offen.length) {
      return { statut: "PASS", lu: { ...lu, tag: tagISO,
        offen: r.offen.map((f) => ({ titel: f.titel, text: f.text.slice(0, 240) })),
        wie: "une Klärung du lot est deja ouverte sur le moyeu : relue, rien d ecrit" } };
    }
    wahl = karteWaehlen(r.karten, BEVORZUGT.klaerung, (k) => hatKnopf(k, "Einsatzleitung fragen"), { nurEigen: true });
    if (wahl.karte) { lu.tag = tagISO; lu.woche = auf.woche; break; }
  }
  lu.aufstellung = auf;
  if (!auf || !auf.ok) return { statut: "BLOCKED", lu, grund: (auf && auf.grund) || "ecran du LN-Management inatteignable" };
  if (!wahl || !wahl.karte) {
    return { statut: "BLOCKED", lu,
      grund: `${(wahl && wahl.grund) || "aucune carte BE-EL2 n offre « ❓ Einsatzleitung fragen »"} — la question se pose sur le moyeu BE-EL2 (SAAT einsatzleiter:be-hub), dont la carte doit etre dans l onglet « Nach Tag » (Baustellen-Tage sans LN et/ou sans RE)` };
  }
  lu.baustelle = wahl.karte.titel;
  lu.jour = wahl.karte.tag;
  lu.karte_index = wahl.karte.i;

  const oeffnen = await karteKnopf(page, wahl.karte.titel, "Einsatzleitung fragen", wahl.karte.i);
  lu.oeffnen = oeffnen;
  if (!oeffnen.ok) return { statut: "BLOCKED", lu, grund: `« ❓ Einsatzleitung fragen » : ${oeffnen.grund}` };
  await warten(700);
  const frageText = marke(`${KLAERUNG_EL_ZEICHEN} · Laut LN mehr Mann als geplant auf ${wahl.karte.titel} — wer war zusaetzlich da?`);
  lu.frage = frageText;
  const feld = await karteFeld(page, wahl.karte.titel, ".ln-panel textarea.inp", frageText, wahl.karte.i);
  lu.frage_gesetzt = feld;
  if (!feld.ok) {
    return { statut: "FAIL", lu,
      grund: `le champ « Frage an die Einsatzleitung » ne se remplit pas — ${feld.grund} (vide, la porte refuse : « Die Frage ist Pflicht », klaerung.js:57)` };
  }
  const senden = await karteKnopf(page, wahl.karte.titel, "Fragen", wahl.karte.i);
  lu.senden = senden;
  if (!senden.ok) return { statut: "FAIL", lu, grund: `le bouton « Fragen » est introuvable apres la saisie — ${senden.grund}` };

  // Le fait, dans SON fil (texte entier), ou le refus de la porte (toast), par
  // element, 240 s au plus.
  let faden = null, fehler = null;
  lu.toasts = [];
  const t0 = Date.now();
  while (!faden && !fehler && Date.now() - t0 < KLAERUNG_SEK * 1000) {
    await warten(500);
    const neu = await toastsHolen(page);
    lu.toasts.push(...neu.map((t) => t.text));
    fehler = neu.find((t) => /^(err|warn)$/.test(t.typ)) || null;
    if (!fehler) faden = fadenMitFrage(await klaerungLesen(page, wahl.karte.titel, wahl.karte.i), frageText);
  }
  if (fehler) return { statut: "BLOCKED", lu, grund: `la porte refuse la question : « ${fehler.text} »` };
  if (!faden) {
    return { statut: "FAIL", lu,
      grund: `la question posee ne se relit dans aucun fil de « ${wahl.karte.titel} » en ${KLAERUNG_SEK} s`
        + (lu.toasts.length ? ` — la porte a repondu : « ${lu.toasts.join(" | ")} »` : " — et la porte n a rien repondu") };
  }
  lu.faden = { text: faden.text, chips: faden.chips };
  weltNotiz(lu, `Klärung OUVERTE sur « ${wahl.karte.titel} » (${wahl.karte.tag}), adressee a l Einsatzleitung, `
    + "qui recoit une cloche ; elle quitte les « offen » par la reponse de einsatzleiter-durch-klaerung-ln");

  // Le serveur : apres UN rechargement, le fil est encore la, et encore « offen ».
  lu.neu_geladen = await neuLaden(page);
  const auf2 = await aufstellen(page, o, { reiterName: "Nach Tag", tagISO: lu.tag });
  lu.aufstellung_relecture = auf2;
  if (!auf2.ok) return { statut: "FAIL", lu, grund: `la question est posee mais l ecran n est pas retrouve apres le rechargement : ${auf2.grund}` };
  let spaet = null;
  const t1 = Date.now();
  while (!spaet && Date.now() - t1 < KLAERUNG_SEK * 1000) {
    spaet = await eigenerFaden(page, frageText);
    if (!spaet) await warten(1000);
  }
  lu.faden_nach_reload = spaet ? { titel: spaet.titel, text: spaet.text, chips: spaet.chips } : null;
  if (!spaet) {
    return { statut: "FAIL", lu,
      grund: "la question s affichait apres le clic, mais apres rechargement aucun fil BE-EL2 ne la porte : l entree n a pas ete gardee dans state:lnklaerung" };
  }
  if (!wartetAufEl(spaet)) {
    return { statut: "FAIL", lu,
      grund: `le fil est garde mais ne porte pas la pastille « wartet auf die Einsatzleitung » (lu : ${(spaet.chips || []).join(" · ") || "aucune"}) : le statut « offen » ne se lit pas` };
  }
  return { statut: "PASS", lu: { ...lu, wie: "question posee sur le moyeu BE-EL2, relue « offen » apres rechargement" } };
}

export const SAAT = {
  "klaerung-el": async (page, o) => {
    try { return await klaerungElSaeen(page, o); }
    catch (e) { return { statut: "FAIL", lu: null, grund: String((e && e.message) || e).slice(0, 220) }; }
  },
};
