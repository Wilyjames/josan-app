// ============================================================
//  BLOC BE · fuhrpark · lot 4 — 5 fonction(s) du document.
//
//  Chaque cle de GESTE est une ANCRE du document d Abbildung. La fonction
//  joue cette fonction-la a l ecran, RELIT ce qu elle vient de poser, et
//  rend { statut, lu, grund } : PASS seulement quand l ecran redit le fait,
//  FAIL quand il le contredit, BLOCKED quand l ecran n offre pas le geste.
//
//   S118  fuhrpark-kfzkosten-erfassen  Kfz-Kosten › ＋ Kfz-Kosten
//   S119  fuhrpark-kfzkosten-loeschen  Kfz-Kosten › 🗑 Kostenposition entfernen
//   S119  fuhrpark-panne-melden-ma  (côté Mitarbeiter) Mein Fahrzeug › ⚠ Panne melden
//   S119  fuhrpark-anfrage-ma  (côté Mitarbeiter) Mein Fahrzeug › 🙋 Fahrzeug anfragen
//   S119  fuhrpark-qr-selfservice-ma  (côté Mitarbeiter) QR self-service › Übernahme / Rückgabe sans Manager
// ============================================================
//
//  DEUX COQUILLES, ET C EST LA PREMIERE CHOSE A SAVOIR DE CE LOT.
//
//   1. LA COQUILLE DISPOSITION (`nav.side-nav`), jouee sous le profil Chrome
//      `fuhrpark`. Elle porte les deux ancres « Kfz-Kosten », qui vivent dans
//      `KfzKostenTab` (FuhrparkBereich.jsx l.1847-1945), entree de menu
//      « Kfz-Kosten » du groupe FUHRPARK (`data-view="fzkosten"`,
//      App.jsx l.2071).
//   2. LA COQUILLE MITARBEITER (`.maapp`, `nav.tabbar`, six onglets). Les
//      TROIS autres ancres y vivent (`MaFahrzeugPanel`, App.jsx l.13872-13990)
//      et elles NE SONT PAS ATTEIGNABLES sous le profil `fuhrpark` : la seule
//      porte d une coquille Disposition vers l ecran d un salarie est
//      `MaViewSwitch`, rendue sous `istAdmin(drole)` (App.jsx l.3101), donc
//      master ou chefin seulement — et meme empruntee, cette vue est
//      `nurLesen` : chaque bouton de `MaFahrzeugPanel` y porte `disabled` et
//      le mot `MA_ANSICHT_SPERRWORT` (l.13875, l.13938-13940). Ces trois
//      gestes sont donc ECRITS POUR LA VRAIE COQUILLE, et le pupitre les joue
//      avec `--spieler` :
//
//        node scripts/v10/kampagne/be-lauf.mjs --profil fuhrpark --spieler m15 \
//          --anker fuhrpark-anfrage-ma
//        node scripts/v10/kampagne/be-lauf.mjs --profil fuhrpark --saat fp-pruefwagen-uebergabe
//        node scripts/v10/kampagne/be-lauf.mjs --profil fuhrpark --spieler m02 \
//          --anker fuhrpark-panne-melden-ma,fuhrpark-qr-selfservice-ma
//        node scripts/v10/kampagne/be-lauf.mjs --profil fuhrpark --saat fp-pruefwagen-rueckgabe
//
//      (le conducteur be-treiben joue ces quatre etapes dans cet ordre apres
//      le profil fuhrpark : be-lauf.mjs, UMSPIELER.fuhrpark). Sous tout autre
//      compte, chacune rend BLOCKED en nommant exactement la coquille
//      manquante et la commande du rejeu. C est un resultat honnete, pas un
//      echec.
//
//  24.09.2026 — CE QUI SUIT SUR M15 N EST PLUS VRAI QUE POUR L ANFRAGE. Le
//  lot 1 ne choisit plus m15 (`fahrerWaehlen`, fuhrpark-1 : son austritt du
//  2026-10-05 precede le jour du lauf) : il n a ni permis ni vehicule, et la
//  Panne comme le QR rendaient BLOCKED sous lui au tour 5 (« aucun vehicule
//  n est attribue a ce compte », « Kayıtlı ehliyet yok »). Ces deux ancres se
//  jouent sous m02, le conducteur du lot 1, a qui le semoir
//  `fp-pruefwagen-uebergabe` (lot 2) remet « BE-FP1 A » par un proces-verbal
//  signe au pupitre du Fuhrpark ; `fp-pruefwagen-rueckgabe` la reprend apres.
//  Le QR suit alors son chemin « le scanneur tient deja ce vehicule » :
//  Rückgabe, puis Übernahme, sur le plancher que ce proces-verbal a ecrit.
//
//  POURQUOI M15 ET PAS M01 (fait lu dans le sol, jamais choisi par confort).
//  Le monde VT2609 (`src/__tests__/vt2609/welt/datensatz.json`) attribue ses
//  huit vehicules a huit hommes (`fahrzeugZuordnung`) et ne seme AUCUN
//  Führerschein. M15 est le seul des quinze qui ne tient aucun vehicule du
//  monde, et c est a lui que le lot 1 de ce meme bloc pose un permis valide
//  (`fuhrpark-fuehrerschein-datenbank`, FS jusqu au 31.12.2029) et fabrique le
//  vehicule « BE-FP1 A ». L ancre du QR a besoin des TROIS : un vehicule que
//  ce bloc a lui-meme fabrique (plaque « BE- »), un permis `fahrbereit` sans
//  lequel le bouton de l Übernahme reste ferme (FahrzeugProtokollSheet l.182),
//  et un PREMIER proces-verbal sur ce vehicule — sans lui, la fiche n ecrit
//  aucun plancher de compteur, rien ne dit que la voiture est libre, et
//  l ancre rend BLOCKED plutot que d inventer un kilometrage.
//
//  ------------------------------------------------------------
//  CE QUE CE LOT NE FAIT JAMAIS — la regle qui prime sur le vert.
//
//  « Ne pas effacer les donnees de test » (le propriétaire, 13.09). Ce lot ecrit
//  quatre fois et n efface qu une seule chose : la ligne de cout qu il vient
//  lui-meme de poser sous son propre nom.
//   · les deux ancres Kfz-Kosten travaillent sur des positions dont la
//     Bezeichnung porte « VT2609-BE-FP4 … ». Le 🗑 est clique DANS la ligne
//     qui porte cette marque, jamais ailleurs ; aucune autre ligne du ledger
//     n est ni ouverte, ni modifiee, ni comptee comme preuve.
//   · UN FORMULAIRE TROUVE OUVERT N EST JAMAIS LE NOTRE. « ＋ » et « ✎ »
//     rendent le MEME `.kf-item.blau`, et celui de « ✎ » porte l `id` d une
//     ligne existante : l enregistrer l ECRASERAIT. `plusOeffnen` desarme
//     donc par « Abbrechen » (qui n ecrit rien) tout formulaire trouve en
//     arrivant, reclique « ＋ », et EXIGE que le formulaire obtenu soit
//     vierge ; sinon il rend BLOCKED. Et un « Speichern » qui laisse le
//     formulaire ouvert (= la porte a refuse) arrete l ancre et referme le
//     formulaire, pour ne rien laisser d arme derriere soi.
//   · l ancre de la Panne et celle de l Anfrage n AJOUTENT chacune qu un
//     objet neuf (un Ereignis `panne`, une `fahrzeugAnfrage` `offen`) : elles
//     ne defont rien.
//   · l ancre du QR ne signe un proces-verbal QUE sur un vehicule dont la
//     plaque commence par « BE- » — une voiture que le bloc BE a lui-meme
//     fabriquee — et jamais sur une des huit du monde ni sur le reste du parc
//     de staging : la plaque ne dit pas qui tient la voiture, et
//     `protokollAnlegen` n a AUCUNE garde de detenteur sur l Übernahme (elle
//     ecrase `mitarbeiterId` sans un mot ; la clause Q58 ne protege que la
//     Rückgabe).
//   · et avant de signer quoi que ce soit, elle LIT l etat de depart sur la
//     fiche : quand le scanneur ne tient rien, elle n accepte le vehicule que
//     si la fiche s ouvre sur l Übernahme (`startArt`, l.26) ET que le dernier
//     vermerk de `.fz-prot-kmvor` dit « ↩ Rückgabe ». Une voiture qui est dans
//     une main rend BLOCKED, nommee. Une voiture SANS aucun proces-verbal rend
//     BLOCKED aussi : il n y a alors ni plancher de compteur a lire, ni preuve
//     qu elle est libre.
//   · elle rend ensuite l etat de depart : un vehicule trouve dans la main du
//     scanneur est rendu puis REPRIS ; un vehicule trouve libre est pris puis
//     RENDU. Avant de rendre une voiture, elle verifie qu elle pourra la
//     reprendre (le permis et le TÜV sont LUS sur le segment Übernahme) : sans
//     cette certitude, elle ne touche a rien et rend BLOCKED.
//   · si le scanneur tient un vehicule DU MONDE, l ancre rend BLOCKED en le
//     nommant : signer sa Rückgabe retirerait a cet homme la voiture que la
//     campagne lui confie, et aucune porte de la coquille Mitarbeiter ne
//     permettrait de la lui rendre (l Übernahme y est fermee par le permis).
//   · UN COMPTEUR NE SE DEVINE PAS. Le kilometrage signe est TOUJOURS le
//     plancher LU sur la fiche, plus un increment. Il n y a aucun repli : un
//     nombre invente dans un proces-verbal signe devient le plancher de tous
//     les releves suivants, pour tous les conducteurs de ce vehicule, et seul
//     un `protokollWiderrufen` le defait.
//
//  CE QUI RESTE HORS DE PORTEE, ET QUI EST DIT AU PUPITRE : une attribution
//  posee par le Fuhrpark SANS proces-verbal (`zuordnen`) ne se lit nulle part
//  dans la coquille du salarie. Le garde ci-dessus la couvre indirectement
//  (un vehicule dont le dernier PV est une Rückgabe a ete rendu), mais il ne
//  peut pas la voir. C est la raison de plus pour ne jouer ce geste que sur
//  les voitures « BE- » que ce bloc fabrique et tient.
//
//  ------------------------------------------------------------
//  CE QUI A ETE LU DANS LE CODE, JAMAIS DEVINE (build du jour) :
//   · `KfzKostenTab` (FuhrparkBereich.jsx l.1847) : le titre de section
//     « KFZ-KOSTEN (n) », la bande de totaux `.kf-lt-betraege` (le premier
//     `.kf-lt-b` porte la classe `frei` et c est le « Gesamt »), le bouton
//     « ＋ Kfz-Kosten » rendu SEULEMENT quand aucun formulaire n est ouvert,
//     le formulaire `.kf-item.blau > .fp-form` — DEUX selects dans l ordre
//     Kostenart puis Fahrzeug, un `input` de texte (Bezeichnung), un
//     `input[type=number]` (Betrag), un `input[type=date]` dans `.datum-feld`
//     (DatumFeld.jsx l.72) — son bouton `button.btn-prim.fp-einst-btn`, et le
//     tableau `table.tbl` a SIX colonnes (Kostenart · Fahrzeug · Bezeichnung ·
//     Datum · Betrag · Aktionen), dont la derniere cellule porte deux
//     `button.linkbtn` : « ✎ » et « 🗑 ».
//   · les cles brutes du catalogue : `KFZ_KOSTEN_ART` (logic.js l.569) vaut
//     `kfz_steuer, versicherung, leasing, reparatur, sonstiges`. Ce sont les
//     VALEURS des options ; leurs libelles passent par `tt()`.
//   · `repository.js#kfzKostenSpeichern` (l.629) et `#kfzKostenLoeschen`
//     (l.666) : les traces `kfz_kosten_erfasst` / `_geaendert` /
//     `_geloescht`, et le fait que `felder` ne recopie PAS de `kennzeichen`.
//   · la boite de la maison (`Bestaetigen.jsx`) : `.modal-bg > .modal.frage-box`,
//     titre `.modal-h b`, texte `.frage-t`, details `.frage-det`, saisie libre
//     `.frage-blk textarea.frage-voll` (ou `input`), et les deux boutons de
//     `.m-actions` — `.btn-ghost` = Abbrechen, `.btn-prim` = le oui, FERME
//     tant qu un champ obligatoire est vide (son `title` dit alors
//     « Bitte das Pflichtfeld ausfüllen »).
//     ET DEPUIS LE 23.09, DEUX CHAMPS PEUVENT COEXISTER SOUS LA MEME CLASSE :
//     le MOTIF (`eingabe`, l.104-112) et le MOT a retaper (`wort`, l.120-124).
//     `frei` (l.47) exige les DEUX. Le motif est un `textarea` quand
//     `mehrzeilig`, sinon un `input` ; le mot est TOUJOURS un `input` portant
//     `autocapitalize="characters"` et le mot lui-meme en `placeholder`. Le
//     bloc du motif precede celui du mot dans le DOM. Ce lot discrimine par
//     cette STRUCTURE, jamais par le libelle (qui passe par `tt()` et parle
//     six langues), et il ne force JAMAIS un clic sur un bouton `disabled`.
//   · `KfzKostenTab#loeschen` (FuhrparkBereich.jsx l.1889) : sa boite porte
//     desormais `eingabe { label:"Grund (Pflicht)", pflicht:true }` et le
//     texte saisi part dans `kfzKostenLoeschen({ id, grund })`.
//   · `MaFahrzeugPanel` (App.jsx l.13872) : la section `Sec` dont le
//     pictogramme `.sec-n` est « 🚗 », la carte `.kf-item.blau` avec son titre
//     `.kf-item-t` (« 🚗 <Kennzeichen> · <Nom> ») et sa pastille `.kf-chip.blau`,
//     les trois boutons « 📝 », « ⚠ », « 🙋 », et — quand aucun vehicule n est
//     attribue — le seul bouton « 🙋 » en `btn-prim`.
//   · la boite « Fahrzeug anfragen » (l.13949-13982) : elle n est PAS un
//     `frage()`. Elle porte deux identifiants HTML qu aucune langue ne
//     traduit — `#ma-anfrage-fz` (le select, dont la premiere option est le
//     vide) et `#ma-anfrage-grund` (le motif obligatoire) — et son bouton
//     d envoi reste ferme tant que le motif est vide.
//   · le deep-link du QR (l.13336-13340) : `?fz=<id>` est lu UNE FOIS, a
//     l initialisation de l etat (`useState(() => …)`), puis efface de la
//     barre d adresse. Il faut donc un VRAI chargement de page (`page.goto`),
//     jamais un `history.pushState`.
//   · `FahrzeugProtokollSheet.jsx` : `.modal.ma-mat-sheet`, le `.seg2` dont le
//     PREMIER bouton est l Übernahme et le SECOND la Rückgabe, la ligne ⛔ du
//     TÜV et la ligne 🪪 du permis (`.okrow`, classe `warte` quand elles
//     bloquent), le plancher du compteur `.fz-prot-kmvor`, les deux cases
//     `.fz-prot-check`, le canvas `.signatur-pad`, le bouton contraignant
//     `.kf-lt-akt button.btn-prim` et son `title`, et le motif du refus qui
//     RESTE ecrit dans `.fp-form-fehler` (S11).
//   · `repository.js#protokollAnlegen` (l.1021) : l ordre des serrures de
//     l Übernahme (TÜV d abord, permis ensuite), la clause Q58 de la Rückgabe
//     (« Nur der aktuelle Fahrer oder der Fuhrpark … », le flux QR n envoyant
//     aucun `rolle`), `selbstAbholung:true` et la cloche `prioritaet:"hoch"`
//     suffixee « — Protokoll prüfen ».
//   · `logic.js#protokollFehler` : le compteur ne recule pas, le Zustand est
//     obligatoire, et l Übernahme exige les DEUX cases cochees.
//
//  ------------------------------------------------------------
//  LES FORMES DU FAUX VERT QUI MENACENT CE LOT, ET CE QU ON FAIT :
//   1. UN CLIC N EST PAS UN EFFET. Chaque geste est suivi d une RELECTURE :
//      la ligne du tableau et la bande de totaux pour les Kfz-Kosten, la carte
//      « MEIN FAHRZEUG » (apres rechargement) pour le QR.
//   2. UN STATUT SE LIT DANS SA PASTILLE, JAMAIS DANS UN BOUTON. « 🗑 » ne dit
//      pas qu une position est partie : c est son ABSENCE dans le tableau, et
//      la baisse du total, qui le disent. « ⚠ Panne melden » ne dit pas
//      qu une panne est declaree.
//   3. LE CLIC SUR L EMBALLAGE. Aucun clic n est porte par un texte de page :
//      chacun part de la LIGNE ou de la SECTION visee, descend jusqu au
//      bouton, et le rectangle du bouton clique est consigne dans `lu`.
//   4. LA BOITE AVALEE. « 🗑 » et « ⚠ » passent par `frage()` : la boite est
//      LUE (elle doit nommer l objet), remplie quand elle exige un motif,
//      confirmee, et on ATTEND qu elle se referme.
//   5. LE CLIC HORS ECRAN. Le canvas de la signature est mesure face a la
//      fenetre avant qu un seul mouvement de souris ne parte.
//   6. LE FORMAT, ET L ORDRE DES CHAMPS. Les montants passent par `hatBetrag`
//      (espace insecable). Les dates ne se comparent PLUS par chaine : la
//      cellule vient de `dateLabel` = `toLocaleDateString(activeLocale(),
//      {day:"2-digit", month:"2-digit", year:"2-digit"})`, donc son format
//      depend de la LANGUE DU COMPTE — « 07.10.26 » en de, « 10/07/26 » en en
//      (mois d abord), « 26. 10. 07. » en hu. On voyait la moitie du probleme
//      (deux chiffres contre quatre) et pas l autre (l ORDRE). `datumsPruefung`
//      releve les NOMBRES et exige que le quantieme, le mois et l annee y
//      soient, sans presumer de l ordre ni du separateur ; quand la cellule ne
//      porte pas trois nombres, elle rend `null` et le lot RELEVE au lieu de
//      trancher.
//   7. LA LANGUE. Aucun libelle allemand ne sert de preuve : on vise des
//      CLASSES (`.kf-item.blau`, `.kf-chip`, `.fp-form-fehler`), des
//      IDENTIFIANTS (`#ma-anfrage-grund`), des PICTOGRAMMES (＋ ✎ 🗑 ⚠ 🙋 📝
//      🚗 ⛔ 🪪) et des VALEURS d option (`sonstiges`), jamais des mots.
//   8. LA SONDE QUI EFFACE SA PREUVE. Toute relecture BOUCLE (jusqu a 30 s ou
//      45 s) au lieu de conclure sur un delai devine, et `schreibungenAbwarten`
//      precede chaque rechargement.
//   9. LE VERDICT QUI NE MESURE RIEN. La ligne de cout est cherchee par une
//      marque que ce lot est seul a ecrire ; le montant relu est celui de
//      CETTE ecriture, jamais celui d avant (le geste de rejeu bascule le
//      montant d une valeur a l autre, pour qu une relecture identique a
//      l etat precedent soit impossible). Le compteur de l en-tete est
//      MESURE, il ne tranche jamais (REZEPTE §7.17).
//  10. LE MENU PRIS POUR LA PAGE. L ecran Kfz-Kosten n est declare atteint que
//      lorsque sa bande de totaux ET son tableau de SIX colonnes sont rendus
//      (celui de la Versicherung en a sept) : l entree active du menu ne
//      suffit pas.
//
//  ------------------------------------------------------------
//  CE QUE CE LOT LAISSE DERRIERE LUI, ET QUI EST DIT AU PUPITRE :
//   · UNE ligne de Kfz-Kosten, « VT2609-BE-FP4 Kostenerfassung », qui est la
//     preuve meme de l ancre S118. Un rejeu ne la duplique pas : il en change
//     le montant (et exerce alors la trace `kfz_kosten_geaendert`, que la
//     fiche nomme aussi).
//   · RIEN de l ancre S119 « entfernen » : la position temoin qu elle cree est
//     celle qu elle efface.
//   · un Ereignis `panne` et une `fahrzeugAnfrage` `offen` au nom du scanneur,
//     tous deux marques « VT2609-BE-FP4 » — ce sont les objets que les ancres
//     du lot 3 (cycle Panne) et du lot 2 (« ✓ Beantworten ») savent instruire.
//   · quand l ancre du QR va jusqu au bout : deux proces-verbaux sur le
//     vehicule « BE- » du bloc, et le vehicule dans la main ou il etait. Le
//     compteur de ce vehicule monte de 16 km par lancement, et c est ecrit
//     ici parce que c est vrai : un proces-verbal signe ne se defait pas.
//     Quand elle ne va PAS jusqu au bout, elle s arrete AVANT d avoir signe
//     quoi que ce soit — sauf si la seconde moitie echoue, cas ou son `grund`
//     dit en toutes lettres dans quelle main la voiture est restee.
//
//  UNE LIMITE DE MESURE, DITE ET NON MASQUEE. La coquille du Mitarbeiter
//  n offre AUCUN ecran ou relire une Panne declaree ou une Anfrage envoyee :
//  ni liste, ni statut, ni cloche (les deux notifications partent a
//  `dispo:fuhrpark`, jamais a `ma:<id>`). Pour ces deux ancres, la preuve
//  disponible sous le compte du salarie est donc : le toast de succes — qui
//  n est emis qu APRES le `await` de la porte — a ete capte APRES que la boite
//  a toasts a ete VIDEE juste avant le clic decisif, aucun toast d erreur n a
//  ete emis, et la file d ecriture est retombee a zero avant le rechargement.
//
//  ET CE QUI N EST PAS UNE PREUVE, BIEN QU ON L AIT ECRIT ICI PENDANT
//  LONGTEMPS : la fermeture d une boite `frage()`. `FrageHost.jsx#antworten`
//  fait `setListe(l => l.slice(1))` PUIS `aktuelle.aufloesen(...)` : la boite
//  est demontee AVANT que la promesse soit resolue, et l appelant n appelle la
//  porte qu APRES. Elle se referme donc de la meme facon que la porte prenne
//  ou refuse. Cela vaut pour « ⚠ Panne melden » et pour le « 🗑 » des
//  Kfz-Kosten. La boite « Fahrzeug anfragen », elle, N EST PAS un `frage()` :
//  `setAnfrage(null)` est bien derriere le `await`, et sa fermeture est un
//  vrai temoin — c est pourquoi cette ancre-la s en sert, et l autre non.
//
//  La carte que le Fuhrpark voit de l autre cote est hors d atteinte sous ce
//  compte : `lu.relecture_grenze` le dit mot pour mot, et le rapport du lot en
//  fait un constat. Les traces du Verlauf que les fiches nomment
//  (`kfz_kosten_erfasst` / `_geaendert` / `_geloescht`, `panne_gemeldet`,
//  `fahrzeug_anfrage_gestellt`) ne sont relisibles par AUCUN des deux comptes
//  de ce lot : « verlauf » n est pas dans DISPO_ALLOW.fuhrpark (src/lib/roles.js
//  l.241) et la coquille du salarie n a pas cet ecran du tout.
// ============================================================
import {
  warten, hatBetrag, schreibungenAbwarten, DATENSATZ,
} from "../_vt2609-kampagne.mjs";
import { naviZu } from "../_a9-navi.mjs";
import { toastsHorchen, toastsHolen } from "../_rz-el-gemeinsam.mjs";
import { waehlen } from "../_hauswahl.mjs";

// ------------------------------------------------------------
//  LES CONSTANTES DU LOT
// ------------------------------------------------------------
/** Le jour du lauf BE — l horloge de la page y est posee par le lanceur. */
const STANDARD_TAG = "2026-10-07";
const tagVon = (g) => (g && g.tag) || STANDARD_TAG;

/** Les marques de ce lot. Elles sont FIXES pour que `--anker <une ancre>`
 *  retrouve son propre objet au lieu d en semer un nouveau (« Rejouer ecrase
 *  et duplique », 12.09) ; le stempel du lancement ne sert qu aux objets qui
 *  ne sont PAS relisibles a l ecran (Panne, Anfrage), pour qu un rejeu ne
 *  puisse jamais se lire dans la trace du tour precedent. */
const MARKE_KOSTEN = "VT2609-BE-FP4 Kostenerfassung";
const MARKE_LOESCH = "VT2609-BE-FP4 Loeschprobe";
const MARKE_MA = "VT2609-BE-FP4";
const STEMPEL = Date.now().toString(36).slice(-5).toUpperCase();

/** Les deux montants de l ancre S118. Un rejeu bascule de l un a l autre :
 *  la relecture ne peut donc JAMAIS etre vraie avant le geste. */
const BETRAG_A = 128.4;
const BETRAG_B = 141.6;
/** Le montant de la position temoin que l ancre S119 cree puis efface. */
const BETRAG_LOESCH = 96.3;
/** La cle brute du catalogue (logic.js#KFZ_KOSTEN_ART), jamais un libelle. */
const ART_WERT = "sonstiges";

/** Les huit plaques du monde VT2609. Rien de ce que ce lot signe ne les
 *  touche : elles sont lues dans le sol, jamais recopiees en dur. */
const WELT_KENNZEICHEN = (DATENSATZ.fahrzeuge || [])
  .map((f) => String(f.kennzeichen || "").trim()).filter(Boolean);
const istWeltFahrzeug = (kz) => WELT_KENNZEICHEN.some((w) => String(kz || "").trim() === w);

const nn = (s) => String(s || "").replace(/\s+/g, " ").trim();

// ------------------------------------------------------------
//  LA COQUILLE : ou sommes-nous ?
// ------------------------------------------------------------
/** Disposition (`nav.side-nav`) ou Mitarbeiter (`nav.tabbar` / `.maapp`) ?
 *  On vise des CLASSES : aucune langue ne les traduit. `nurLesen` dit si la
 *  coquille du salarie est empruntee par un Administrator (`.ma-nurlesen`,
 *  App.jsx l.13611) — la, tout bouton d ecriture est inerte. */
const schaleLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  return {
    dispo: !!document.querySelector("nav.side-nav"),
    mitarbeiter: !!document.querySelector("nav.tabbar") || !!document.querySelector(".maapp"),
    nurLesen: !!document.querySelector(".ma-nurlesen"),
    mvs: !!document.querySelector(".side-grp.mvs-grp"),
    tabs: [...document.querySelectorAll("nav.tabbar button")].map((b) => n(b.innerText)),
    wer: n((document.querySelector(".maapp header .maname, .maapp header b") || {}).innerText) || null,
  };
});

/** 24.09.2026 — LE COMPTE QUI JOUE CHAQUE ANCRE DU SALARIE. La MEME table que
 *  `UMSPIELER.fuhrpark` de scripts/v10/kampagne/be-lauf.mjs (le banc
 *  v10.be-semoire les compare ; un lot n importe pas le lanceur, qui le
 *  charge). m15 ne tient ni vehicule ni permis (austritt 2026-10-05 :
 *  `fahrerWaehlen`, lot 1, ne lui en pose plus) : il garde la seule ancre qui
 *  demande un compte SANS vehicule. La Panne et le QR se jouent sous m02, le
 *  conducteur du lot 1, a qui le semoir `fp-pruefwagen-uebergabe` (lot 2)
 *  remet « BE-FP1 A » par un proces-verbal avant le rejeu. */
const SPIELER_FUER = {
  "fuhrpark-anfrage-ma": "m15",
  "fuhrpark-panne-melden-ma": "m02",
  "fuhrpark-qr-selfservice-ma": "m02",
};

/** La phrase d un BLOCKED de coquille : elle nomme ce qui manque ET la
 *  commande du rejeu. Un refus exige son motif (09.08). */
const fehlendeMaSchale = (schale, anker) =>
  "coquille Mitarbeiter absente (`nav.tabbar` / `.maapp`)"
  + (schale.dispo ? " : la session ouverte est une coquille Disposition (`nav.side-nav`)" : "")
  + (schale.mvs ? ", qui offre bien « Mitarbeiter-Ansicht » — mais cette vue est `nurLesen` "
    + "(roles.js#maAnsichtSchreibrecht) et tout bouton de MEIN FAHRZEUG y est `disabled`" : "")
  + ". Cet ecran n appartient qu au salarie. Rejouer avec : "
  + `be-lauf.mjs --profil fuhrpark --spieler ${SPIELER_FUER[anker] || "m02"} --anker ${anker}`
  + (SPIELER_FUER[anker] === "m02" ? " (apres le semoir « be-lauf.mjs --profil fuhrpark --saat fp-pruefwagen-uebergabe »)" : "");

/** Recharge la page et attend qu une des deux coquilles revienne. C est LUI
 *  qui fait la difference entre « React affiche » et « le serveur a garde ».
 *  L attente des ecritures en vol precede le rechargement (REZEPTE §7.16). */
async function neuLaden(page) {
  const schreibungen = await schreibungenAbwarten(page, 240);
  await page.reload({ waitUntil: "networkidle2" });
  for (let i = 0; i < 90; i++) {
    const s = await schaleLesen(page);
    if (s.dispo || s.mitarbeiter) { await toastsHorchen(page); return { ok: true, schreibungen, schale: s }; }
    await warten(500);
  }
  return { ok: false, schreibungen,
    grund: "aucune coquille (ni `nav.side-nav` ni `nav.tabbar`) 45 s apres le rechargement" };
}

// ------------------------------------------------------------
//  LA BOITE DE LA MAISON — Bestaetigen.jsx
// ------------------------------------------------------------
const frageLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const b = document.querySelector(".modal-bg .frage-box");
  if (!b) return null;
  const ok = b.querySelector(".m-actions button.btn-prim");
  // DEUX CHAMPS PORTENT LA MEME CLASSE, ET ILS NE DEMANDENT PAS LA MEME
  // CHOSE. `Bestaetigen.jsx` rend `.frage-voll` DEUX fois : le MOTIF
  // (`eingabe`, l.104-112 — un `textarea` quand `mehrzeilig`, sinon un
  // `input`) et le MOT a retaper (`wort`, l.120-124 — toujours un `input`
  // portant `autocapitalize="characters"`, `autocomplete="off"`,
  // `spellcheck="false"` et le mot en `placeholder`). Ecrire la marque du lot
  // dans le champ du MOT laisserait le bouton ferme en silence. Le
  // discriminateur est donc STRUCTUREL — aucune langue ne le traduit : le mot
  // est l input a `autocapitalize="characters"`, le motif est tout le reste,
  // et dans le DOM le bloc du motif vient TOUJOURS avant celui du mot.
  const felder = [...b.querySelectorAll(".frage-blk .frage-voll")];
  const istWort = (el) => el.tagName === "INPUT"
    && String(el.getAttribute("autocapitalize") || "").toLowerCase() === "characters";
  const grundFeld = felder.find((el) => !istWort(el)) || null;
  const wortFeld = felder.find(istWort) || null;
  return {
    titel: n((b.querySelector(".modal-h b") || {}).innerText),
    text: n((b.querySelector(".frage-t") || {}).innerText),
    details: n((b.querySelector(".frage-det") || {}).innerText),
    ganz: n(b.innerText),
    eingabe: grundFeld
      ? { tag: grundFeld.tagName, mehrzeilig: grundFeld.tagName === "TEXTAREA",
        label: n(grundFeld.getAttribute("aria-label")), wert: n(grundFeld.value) }
      : null,
    wort: wortFeld ? { platzhalter: n(wortFeld.placeholder), wert: n(wortFeld.value) } : null,
    felder: felder.length,
    okLabel: ok ? n(ok.innerText) : null,
    okGesperrt: ok ? !!ok.disabled : null,
    okTitel: ok ? n(ok.title) : null,
    // `gefahr` ne se lit PAS a la presence de `.antrag-ic` : cette pastille est
    // rendue dans les deux cas. C est son CONTENU qui tranche — « 🗑 » pour un
    // geste destructeur, « ? » pour une question (Bestaetigen.jsx l.76).
    gefahr: n((b.querySelector(".antrag-ic") || {}).innerText) === "🗑",
    ic: n((b.querySelector(".antrag-ic") || {}).innerText) || null,
  };
});

/** REMPLIT TOUT CE QUE LA BOITE DEMANDE — le MOTIF et, s il est la, le MOT.
 *
 *  Depuis le 23.09 les boites des gestes destructeurs du Fuhrpark portent un
 *  `eingabe { label:"Grund (Pflicht)", pflicht:true }` : `frei` de
 *  Bestaetigen.jsx (l.47) exige alors le bon mot ET un motif non vide, sans
 *  quoi `.btn-prim` reste `disabled`. Un champ non rempli n est donc plus un
 *  detail de confort, c est la porte.
 *
 *  CES CHAMPS SONT CONTROLES PAR REACT : poser `.value` ne se voit pas. On
 *  passe par le setter natif du prototype puis un `input` qui bouillonne —
 *  le geste de `feldSetzen` (_rz-el-gemeinsam.mjs l.177).
 *
 *  LE MOT NE S INVENTE PAS : il est lu dans le `placeholder` du champ, que
 *  `Bestaetigen.jsx` l.124 remplit avec `wort` lui-meme. Aucune langue n y
 *  touche, et `wortStimmt` (frage.js l.91) compare en majuscules apres
 *  `trim()`, donc le placeholder recopie tel quel suffit toujours.
 *
 *  `nurLeere` protege le texte qu un appelant a deja pose : on n ecrase
 *  jamais une description que l ancre a voulue. */
const frageFuellen = (page, text, nurLeere = false) => page.evaluate(({ text, nurLeere }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const b = document.querySelector(".modal-bg .frage-box");
  if (!b) return { ok: false, grund: "aucune boite « .modal-bg .frage-box » n est ouverte" };
  const felder = [...b.querySelectorAll(".frage-blk .frage-voll")];
  const istWort = (el) => el.tagName === "INPUT"
    && String(el.getAttribute("autocapitalize") || "").toLowerCase() === "characters";
  const grundFeld = felder.find((el) => !istWort(el)) || null;
  const wortFeld = felder.find(istWort) || null;
  if (!grundFeld && !wortFeld) {
    return { ok: false, felder: felder.length,
      grund: "aucune saisie libre « .frage-voll » dans la boite" };
  }
  const setzen = (el, wert) => {
    const proto = el.tagName === "TEXTAREA"
      ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
    el.scrollIntoView({ block: "center", behavior: "instant" });
    el.focus();
    Object.getOwnPropertyDescriptor(proto, "value").set.call(el, String(wert));
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return n(el.value);
  };
  const res = { ok: true, felder: felder.length, grund_feld: null, wort_feld: null };
  if (grundFeld) {
    const vorher = n(grundFeld.value);
    res.grund_feld = { tag: grundFeld.tagName, label: n(grundFeld.getAttribute("aria-label")),
      vorher, geschrieben: !(nurLeere && vorher) };
    res.grund_feld.wert = res.grund_feld.geschrieben ? setzen(grundFeld, text) : vorher;
  }
  if (wortFeld) {
    const wort = n(wortFeld.placeholder);
    const stimmt = (x) => n(x).toUpperCase() === wort.toUpperCase();
    res.wort_feld = { wort: wort || null, vorher: n(wortFeld.value) };
    if (!wort) {
      res.ok = false;
      res.grund = "la boite exige un MOT a retaper mais son champ ne porte aucun `placeholder` : "
        + "le mot ne se devine pas, et ce lot n en invente aucun";
    } else {
      res.wort_feld.geschrieben = !stimmt(wortFeld.value);
      res.wort_feld.wert = res.wort_feld.geschrieben ? setzen(wortFeld, wort) : n(wortFeld.value);
    }
  }
  return res;
}, { text: String(text), nurLeere: !!nurLeere });

/** La phrase d un bouton reste ferme : elle NOMME le champ encore vide et
 *  recopie le titre que le bouton donne lui-meme (Bestaetigen.jsx l.146-149).
 *  On ne force jamais un clic sur un `disabled`, et on n appelle jamais la
 *  porte du magasin par-dessus l ecran : un champ qui ne se remplit pas est
 *  un FAIT du produit, pas un obstacle a contourner. */
const gesperrterKnopfGrund = (box) => {
  const fehlt = [];
  if (box && box.eingabe && !box.eingabe.wert) fehlt.push(`le motif « ${box.eingabe.label || "?"} » est vide`);
  if (box && box.wort && box.wort.wert.toUpperCase() !== String(box.wort.platzhalter || "").toUpperCase()) {
    fehlt.push(`le mot a retaper (« ${box.wort.platzhalter || "?"} ») n est pas saisi`);
  }
  return (fehlt.length ? ` — ${fehlt.join(" et ")}` : "")
    + (box && box.okTitel ? ` (son titre dit : « ${box.okTitel} »)` : "");
};

/** Confirme la boite ouverte et ATTEND qu elle se referme. Rend ce qu elle
 *  disait : un refus doit pouvoir nommer ce qu il a lu.
 *
 *  `marke` est LA TRACE DU LOT. Le motif obligatoire n est pas une formalite
 *  a expedier : ecrit avec la marque, l ancre et le jour joue, il se retrouve
 *  ensuite dans le Verlauf et sur les cartes, et c est ainsi qu un rejeu
 *  reconnait SON propre geste au lieu d en poser un second. */
async function frageBestaetigen(page, marke = null) {
  const gelesen = await frageLesen(page);
  if (!gelesen) return { ok: false, grund: "aucune boite « .modal-bg .frage-box » n est ouverte apres le clic" };
  let gefuellt = null;
  let box = gelesen;
  if (gelesen.eingabe || gelesen.wort) {
    gefuellt = await frageFuellen(page, marke || `${MARKE_MA} ${STEMPEL}`, true);
    await warten(400);
    box = (await frageLesen(page)) || gelesen;
  }
  const geklickt = await page.evaluate(() => {
    const b = document.querySelector(".modal-bg .frage-box .m-actions button.btn-prim");
    if (!b || b.disabled) return null;
    b.scrollIntoView({ block: "center", behavior: "instant" });
    const r = b.getBoundingClientRect();
    b.click();
    return { x: Math.round(r.x), y: Math.round(r.y), b: Math.round(r.width), h: Math.round(r.height) };
  });
  if (!geklickt) {
    return { ok: false, gelesen: box, gefuellt,
      grund: `le bouton de confirmation « ${box.okLabel || "?"} » est absent ou ferme`
        + (gefuellt ? " APRES que la boite a ete remplie" : "")
        + gesperrterKnopfGrund(box)
        + ((gefuellt && gefuellt.grund) ? ` — ${gefuellt.grund}` : "") };
  }
  for (let i = 0; i < 80; i++) {
    if (!(await frageLesen(page))) return { ok: true, gelesen: box, gefuellt, rect: geklickt };
    await warten(250);
  }
  return { ok: false, gelesen: box, gefuellt, rect: geklickt,
    grund: "la boite ne s est pas refermee 20 s apres la confirmation" };
}

/** Referme une boite SANS rien confirmer (le bouton gris de gauche). */
const frageAbbrechen = (page) => page.evaluate(() => {
  const b = document.querySelector(".modal-bg .frage-box .m-actions button.btn-ghost");
  if (!b) return false;
  b.click();
  return true;
});

// ============================================================
//  ECRAN « Kfz-Kosten » (coquille Disposition)
// ============================================================
/** L ecran est atteint quand sa bande de totaux ET son tableau de SIX
 *  colonnes sont rendus. Six, parce que celui de la Versicherung en a SEPT :
 *  l entree active du menu ne suffirait pas a les distinguer (forme n°10). */
async function zumKosten(page, o) {
  const schale = await schaleLesen(page);
  if (!schale.dispo) {
    return { ok: false, schale,
      grund: "aucune barre laterale `nav.side-nav` : cette session n est pas une coquille Disposition"
        + (schale.mitarbeiter ? " (c est la coquille Mitarbeiter, `nav.tabbar`)" : "") };
  }
  const nav = await naviZu(page, o, "FUHRPARK", "Kfz-Kosten", { vue: "fzkosten" });
  for (let i = 0; i < 40; i++) {
    const signatur = await page.evaluate(() => {
      const W = document.querySelector(".content") || document;
      const totaux = !!W.querySelector(".kf-lt-betraege");
      const t = W.querySelector("section.sec table.tbl");
      const spalten = t ? t.querySelectorAll("thead th").length : 0;
      return { totaux, spalten };
    });
    if (signatur.totaux && signatur.spalten === 6) {
      await toastsHorchen(page);
      return { ok: true, nav: nav.ok, aktiv: nav.aktiv, signatur };
    }
    await warten(500);
  }
  const signatur = await page.evaluate(() => {
    const W = document.querySelector(".content") || document;
    const t = W.querySelector("section.sec table.tbl");
    return { totaux: !!W.querySelector(".kf-lt-betraege"), spalten: t ? t.querySelectorAll("thead th").length : 0 };
  });
  return { ok: false, signatur,
    grund: `ecran « Kfz-Kosten » non atteint : ${(nav && nav.grund)
      || `la page ne rend pas la signature attendue (bande de totaux ${signatur.totaux ? "oui" : "non"}, `
      + `${signatur.spalten} colonne(s) au tableau, 6 attendues)`}` };
}

/** Le titre de section et la bande de totaux. §7.17 : LE FAIT EST LA LIGNE,
 *  LE COMPTEUR N EST QU UNE MESURE — on les lit, ils ne tranchent jamais. */
const kostenKopf = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const W = document.querySelector(".content") || document;
  const t = n((W.querySelector("section.sec .sec-t") || {}).innerText);
  const m = t.match(/\((\d+)\)/);
  const bande = [...W.querySelectorAll(".kf-lt-betraege .kf-lt-b")].map((b) => ({
    frei: b.classList.contains("frei"),
    label: n((b.querySelector(".lbl") || {}).innerText),
    wert: n((b.querySelector("b") || {}).innerText),
  }));
  const gesamt = bande.find((b) => b.frei) || null;
  return { sektion: t, zaehler: m ? Number(m[1]) : null, bande, gesamt: gesamt ? gesamt.wert : null };
});

/** Un montant lu a l ecran, en nombre. « 1.284,40 € » vaut 1284,4. */
const betragZahl = (t) => {
  const s = nn(t).replace(/[−–]/g, "-").replace(/[^0-9,.\-]/g, "");
  if (!s) return null;
  const x = s.includes(",") ? s.replace(/\./g, "").replace(",", ".") : s;
  const z = Number(x);
  return Number.isFinite(z) ? z : null;
};

/** LA DATE NE SE COMPARE PAS PAR CHAINE. La cellule est ecrite par
 *  `tagLbl(p.datum)` = `dateLabel()` = `toLocaleDateString(activeLocale(),
 *  {day:"2-digit", month:"2-digit", year:"2-digit"})` : le format depend de la
 *  LANGUE DU COMPTE. `tagLabelsVon` ne produit que quatre formes
 *  allemandes/francaises — sous `en` la cellule dit « 10/07/26 » (mois
 *  d abord) et sous `hu` « 26. 10. 07. » : aucune ne passait, et l ancre
 *  rendait FAIL sur une position parfaitement posee. On releve donc les
 *  NOMBRES et on demande que le quantieme, le mois et l annee y soient, sans
 *  presumer ni de leur ordre ni du separateur.
 *  Rend `stimmt: true | false | null` — `null` quand la cellule ne porte pas
 *  trois nombres et que la date n y est donc PAS mesurable : on releve, on ne
 *  tranche pas. */
const datumsPruefung = (text, iso) => {
  const zahlen = (nn(text).match(/\d+/g) || []);
  const [y, m, d] = String(iso || "").split("-");
  if (!d) return { zahlen, stimmt: null };
  if (zahlen.length < 3) return { zahlen, stimmt: null };
  const hat = (w) => zahlen.includes(w) || zahlen.includes(String(Number(w)));
  return { zahlen, stimmt: hat(d) && hat(m) && (zahlen.includes(y) || zahlen.includes(String(y).slice(2))) };
};

/** La plaque d un libelle d option ou de cellule : « BE-FP1 A · Pritsche »,
 *  « BE-FP1 A — ⚠ TÜV abgelaufen » → « BE-FP1 A ». Le point median et le
 *  tiret cadratin sont du code (`fahrzeugAuswahlLabel`, logic.js l.81), pas
 *  de la langue. */
const kennzeichenAusLabel = (txt) => {
  const s = nn(txt);
  if (!s) return null;
  const kz = nn(s.split("·")[0].split("—")[0]);
  return kz || null;
};

/** Les lignes du ledger. `marke` filtre sur la colonne Bezeichnung SEULE :
 *  chercher la marque dans toute la ligne attraperait aussi le libelle d un
 *  bouton (le faux vert du pictogramme, 11.09). */
const kostenZeilen = (page, marke) => page.evaluate((marke) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const W = document.querySelector(".content") || document;
  const t = W.querySelector("section.sec table.tbl");
  if (!t) return null;
  const alle = [...t.querySelectorAll("tbody tr")].map((tr, idx) => {
    const td = [...tr.querySelectorAll("td")];
    return {
      idx,
      art: n((td[0] || {}).innerText),
      fahrzeug: n((td[1] || {}).innerText),
      bezeichnung: n((td[2] || {}).innerText),
      datum: n((td[3] || {}).innerText),
      betrag: n((td[4] || {}).innerText),
      knoepfe: [...tr.querySelectorAll("button")].map((b) => n(b.innerText)),
      text: n(tr.innerText),
    };
  });
  return { alle, treffer: marke ? alle.filter((z) => z.bezeichnung.includes(marke)) : alle };
}, marke || null);

/** Relit le tableau EN BOUCLE jusqu a ce que `praedikat` y trouve la ligne
 *  marquee (ou jusqu au plafond). Doctrine B : le serveur converge. */
async function zeileAbwarten(page, marke, praedikat, sekunden = 30) {
  const depart = Date.now();
  let lu = null;
  for (;;) {
    lu = await kostenZeilen(page, marke);
    const treffer = (lu ? lu.treffer : []).filter(praedikat || (() => true));
    if (treffer.length || Date.now() - depart > sekunden * 1000) {
      return { zeile: treffer[0] || null, treffer, alle: lu ? lu.alle.length : null,
        gewartet_s: Math.round((Date.now() - depart) / 100) / 10 };
    }
    await warten(1000);
  }
}

/** Attend qu AUCUNE ligne ne porte plus la marque. C est la seule preuve
 *  d une suppression : le bouton 🗑 ne dit rien, il PROPOSE. */
async function zeileVerschwindenAbwarten(page, marke, sekunden = 45) {
  const depart = Date.now();
  let lu = null;
  for (;;) {
    lu = await kostenZeilen(page, marke);
    if (!lu || !lu.treffer.length || Date.now() - depart > sekunden * 1000) {
      return { weg: !!lu && !lu.treffer.length, rest: lu ? lu.treffer : null,
        alle: lu ? lu.alle.length : null, gewartet_s: Math.round((Date.now() - depart) / 100) / 10 };
    }
    await warten(1000);
  }
}

/** Clique, DANS la ligne dont la Bezeichnung porte `marke`, le bouton qui
 *  porte `pikto`. On vise la feuille et on consigne son rectangle : un clic
 *  hors ecran reste « clique » sans effet (forme n°5). */
const zeileKnopf = (page, marke, pikto) => page.evaluate(({ marke, pikto }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const W = document.querySelector(".content") || document;
  const t = W.querySelector("section.sec table.tbl");
  if (!t) return { ok: false, grund: "aucun tableau sur cet ecran" };
  const zeilen = [...t.querySelectorAll("tbody tr")]
    .filter((tr) => n(([...tr.querySelectorAll("td")][2] || {}).innerText).includes(marke));
  if (!zeilen.length) return { ok: false, grund: `aucune ligne dont la Bezeichnung porte « ${marke} »` };
  if (zeilen.length > 1) {
    return { ok: false, anzahl: zeilen.length,
      grund: `${zeilen.length} lignes portent « ${marke} » : le lot refuse de choisir a l aveugle `
        + "entre deux positions de cout, un 🗑 se pose sur une ligne nommee" };
  }
  const tr = zeilen[0];
  const b = [...tr.querySelectorAll("button")]
    .filter((x) => n(x.innerText).includes(pikto) && !x.disabled && x.getBoundingClientRect().width > 0)
    .sort((a, b2) => n(a.innerText).length - n(b2.innerText).length)[0];
  if (!b) {
    return { ok: false, grund: `aucun bouton « ${pikto} » sur la ligne « ${marke} »`,
      knoepfe: [...tr.querySelectorAll("button")].map((x) => n(x.innerText)) };
  }
  b.scrollIntoView({ block: "center", behavior: "instant" });
  const r = b.getBoundingClientRect();
  const drin = r.top >= 0 && r.bottom <= window.innerHeight && r.width > 0;
  b.click();
  return { ok: true, text: n(b.innerText), im_fenster: drin,
    rect: { x: Math.round(r.x), y: Math.round(r.y), b: Math.round(r.width), h: Math.round(r.height) },
    fenster: { b: window.innerWidth, h: window.innerHeight } };
}, { marke, pikto });

/** Referme le formulaire ouvert par son bouton gris (`Abbrechen`). Ce bouton
 *  ne fait que `setForm(null)` : il n ecrit RIEN, il desarme. */
const formularAbbrechen = (page) => page.evaluate(() => {
  const b = document.querySelector(".kf-item.blau .kf-lt-akt button.btn-ghost");
  if (!b) return false;
  b.click();
  return true;
});

/** L etat du formulaire ouvert, tel que l ecran le porte. Il sert a repondre
 *  a UNE question : ce `.kf-item.blau` est-il un formulaire de CREATION
 *  (vierge) ou le formulaire d EDITION d une ligne existante ? */
const formularZustand = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const box = document.querySelector(".kf-item.blau");
  if (!box) return { offen: false };
  const inputs = [...box.querySelectorAll(".fp-form input")];
  const txt = inputs.filter((i) => i.type === "text")[0] || null;
  const zahl = inputs.filter((i) => i.type === "number")[0] || null;
  return { offen: true,
    bezeichnung: txt ? n(txt.value) : null,
    betrag: zahl ? n(zahl.value) : null,
    // `setForm({art:…, bezeichnung:"", betrag:"", …})` du « ＋ » laisse les
    // deux champs VIDES ; `setForm({...p, betrag:p.betrag})` du « ✎ » y pose
    // le libelle et le montant de la ligne (FuhrparkBereich.jsx l.1936).
    vierge: (txt ? !n(txt.value) : true) && (zahl ? !n(zahl.value) : true) };
});

/** Ouvre le formulaire d AJOUT, et JAMAIS autre chose.
 *
 *  LA FAUTE QUI VIVAIT ICI, ET CE QU ELLE COUTAIT. `.kf-item.blau` EST le
 *  formulaire de KfzKostenTab, et il a deux origines : « ＋ » le pose vierge,
 *  SANS `id` ; « ✎ » le pose avec l `id` de la ligne cliquee. Cette fonction
 *  rendait « ok » pour un formulaire trouve deja ouvert (`return "deja"`) :
 *  quand l ancre precedente sortait en FAIL en laissant un formulaire d
 *  edition arme sur la MEME page (be-montieren.mjs ne joue qu une seule
 *  `page`, et `naviZu` sur une entree deja active ne demonte pas l onglet),
 *  la suite y ecrivait sa marque, son montant et son vehicule — et
 *  `kfzKostenSpeichern` ECRASAIT une ligne de cout TROUVEE dans le monde,
 *  que l ancre S119 faisait ensuite disparaitre par son 🗑.
 *
 *  DESORMAIS : un formulaire trouve ouvert est d abord DESARME par son bouton
 *  gris (qui n ecrit rien), puis « ＋ » est clique, et le formulaire obtenu
 *  doit etre VIERGE. S il ne l est pas, on rend BLOCKED en le nommant : ce
 *  lot n ecrit pas dans un formulaire dont il ne sait pas ce qu il porte.
 *  Le « ＋ » est cherche dans l en-tete de la section (`.sec-h`), pas dans
 *  tout le document. */
async function plusOeffnen(page, o) {
  const klickPlus = () => page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const W = document.querySelector(".content") || document;
    const kopf = W.querySelector("section.sec .sec-h");
    if (!kopf) return { ok: false, grund: "l en-tete de section (`.sec-h`) n est pas rendu" };
    const b = [...kopf.querySelectorAll("button")]
      .find((el) => n(el.innerText).startsWith("＋") && !el.disabled && el.getBoundingClientRect().width > 0);
    if (!b) return { ok: false, grund: "aucun bouton « ＋ » dans l en-tete de la section Kfz-Kosten" };
    b.scrollIntoView({ block: "center", behavior: "instant" });
    b.click();
    return { ok: true };
  });

  const versuch = async (wie) => {
    const vorher = await formularZustand(page);
    if (vorher.offen) {
      // Un formulaire trouve ouvert n appartient PAS a ce lot : on le desarme
      // avant tout, sans jamais l enregistrer.
      await formularAbbrechen(page);
      for (let i = 0; i < 20; i++) {
        if (!(await page.evaluate(() => !!document.querySelector(".kf-item.blau")))) break;
        await warten(300);
      }
      const nochOffen = await page.evaluate(() => !!document.querySelector(".kf-item.blau"));
      if (nochOffen) {
        return { ok: false, gefunden: vorher,
          grund: "un formulaire Kfz-Kosten etait DEJA ouvert a l arrivee et son bouton « Abbrechen » ne "
            + "le referme pas. Ce lot n ecrit pas dans un formulaire qu il n a pas ouvert : « ✎ » et « ＋ » "
            + "rendent le MEME `.kf-item.blau`, et celui de « ✎ » porte l `id` d une ligne existante, "
            + "qu un enregistrement ECRASERAIT" };
      }
    }
    const kl = await klickPlus();
    if (!kl.ok) return { ok: false, gefunden: vorher.offen ? vorher : null, grund: kl.grund };
    await warten(800);
    const nachher = await formularZustand(page);
    if (!nachher.offen) return { ok: false, zustand: nachher, grund: "« ＋ » a ete clique et aucun formulaire ne s est ouvert" };
    if (!nachher.vierge) {
      return { ok: false, zustand: nachher,
        grund: `le formulaire ouvert par « ＋ » n est PAS vierge (Bezeichnung « ${nachher.bezeichnung} », `
          + `Betrag « ${nachher.betrag} ») : c est le formulaire d EDITION d une position existante, et `
          + "l enregistrer l ecraserait. Ce lot ne touche a aucune ligne de cout trouvee dans le monde" };
    }
    return { ok: true, wie, zustand: nachher, vorher_offen: !!vorher.offen };
  };

  const erste = await versuch("direkt");
  if (erste.ok) return erste;
  // Un seul rattrapage : on remet l ecran a zero (rechargement) et on
  // recommence. Au-dela, c est un BLOCKED qui nomme ce qu il a lu.
  await schreibungenAbwarten(page, 60);
  const neu = await neuLaden(page);
  if (!neu.ok) return { ok: false, grund: `${erste.grund} — et le rechargement n a pas rendu la main : ${neu.grund}` };
  const wieder = await zumKosten(page, o);
  if (!wieder.ok) return { ok: false, grund: `${erste.grund} — et l ecran n est pas revenu : ${wieder.grund}` };
  const zweite = await versuch("nach-neuladen");
  if (zweite.ok) return { ...zweite, nachNeuladen: true };
  return { ok: false, grund: zweite.grund, erster_versuch: erste.grund };
}

/** Remplit le formulaire ouvert, scope a sa boite `.kf-item.blau`. Chaque
 *  champ est FACULTATIF ici : l edition (✎) ne doit toucher QUE le montant —
 *  reposer le select du vehicule deplacerait la depense d une voiture a
 *  l autre sans que personne ne l ait demande. */
//  AUDIT DU 08.10.2026 (lot 1) : Kostenart et Fahrzeug sont des JosanWahl
//  (FuhrparkBereich.jsx l.1965 et l.1969) ; « 0 select(s) » refusait meme
//  l EDITION qui ne touche que le montant. La Kostenart se pose par son rang
//  dans KFZ_KOSTEN_ART (fuhrpark/logic.js l.569) ; le Fahrzeug « flotte » est
//  le rang 0 (« — kein Fahrzeug (Flotte) — »), « erstes » le rang 1 (la
//  premiere plaque). Les champs texte suivent dans l ancien poseur.
const KFZ_KOSTEN_ART = ["kfz_steuer", "versicherung", "leasing", "reparatur", "sonstiges"];
async function kostenFormularFuellen(page, w) {
  const form = await page.evaluate(() => {
    const box = document.querySelector(".kf-item.blau");
    return box ? { da: true, nativ: box.querySelectorAll(".fp-form select").length, hauswahl: box.querySelectorAll(".fp-form .jw-knopf").length } : { da: false };
  });
  if (!form.da) return { ok: false, grund: "formulaire introuvable (.kf-item.blau absent)" };
  if (form.nativ >= 2 || form.hauswahl < 2) return kostenFormularFuellenRoh(page, w);
  const res = {};
  const manque = [];
  if (w.art != null) {
    const rang = KFZ_KOSTEN_ART.indexOf(String(w.art));
    const a = rang < 0 ? { ok: false } : await waehlen(page, null, { innerhalb: ".kf-item.blau .fp-form", index: 0 }, rang, { marke: "fp-kosten-art" });
    res.art = a.ok ? { wert: String(w.art), text: a.text } : null;
    if (!res.art) manque.push("art");
  }
  if (w.fahrzeug === "erstes" || w.fahrzeug === "flotte") {
    const f = await waehlen(page, null, { innerhalb: ".kf-item.blau .fp-form", index: 1 }, w.fahrzeug === "flotte" ? 0 : 1, { marke: "fp-kosten-fahrzeug" });
    res.fahrzeug = f.ok ? { wert: w.fahrzeug === "flotte" ? "" : null, text: f.text } : null;
    if (!res.fahrzeug) manque.push("fahrzeug");
  }
  const t = await kostenFormularFuellenRoh(page, { ...w, art: undefined, fahrzeug: undefined, ohneListen: true });
  if (!t.ok && t.grund) manque.push(t.grund);
  return { ...t, ...res, ok: !manque.length,
    grund: manque.length ? `champ(s) que le formulaire n offre pas : ${manque.join(", ")}` : undefined };
}

const kostenFormularFuellenRoh = (page, w) => page.evaluate((w) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const box = document.querySelector(".kf-item.blau");
  if (!box) return { ok: false, grund: "formulaire introuvable (.kf-item.blau absent)" };
  const setTxt = (el, wert) => {
    if (!el) return false;
    const proto = el.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
    el.focus();
    Object.getOwnPropertyDescriptor(proto, "value").set.call(el, String(wert));
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  };
  const setSel = (sel, pred) => {
    if (!sel) return null;
    const opt = [...sel.options].find(pred);
    if (!opt) return null;
    Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set.call(sel, opt.value);
    sel.dispatchEvent(new Event("change", { bubbles: true }));
    return { wert: opt.value, text: n(opt.textContent) };
  };
  const selects = [...box.querySelectorAll(".fp-form select")];
  if (!w.ohneListen && selects.length < 2) {
    return { ok: false, grund: `${selects.length} select(s) dans le formulaire, 2 attendus (Kostenart, Fahrzeug)` };
  }
  const inputs = [...box.querySelectorAll(".fp-form input")];
  const bezFeld = inputs.filter((i) => i.type === "text")[0] || null;
  const betragFeld = inputs.filter((i) => i.type === "number")[0] || null;
  const datumFeld = inputs.filter((i) => i.type === "date")[0] || null;

  const res = { felder: { text: inputs.filter((i) => i.type === "text").length,
    zahl: inputs.filter((i) => i.type === "number").length,
    datum: inputs.filter((i) => i.type === "date").length } };
  const manque = [];
  // La VALEUR de l option est la cle brute du catalogue, jamais un libelle.
  if (w.art != null) { res.art = setSel(selects[0], (o) => o.value === w.art); if (!res.art) manque.push("art"); }
  if (w.fahrzeug === "erstes") {
    // On prend la PREMIERE option QUI PORTE UN ID et on relit son libelle :
    // le parc du staging bouge, une plaque gravee ici serait un faux rouge.
    res.fahrzeug = setSel(selects[1], (o) => !!o.value);
    if (!res.fahrzeug) manque.push("fahrzeug");
  } else if (w.fahrzeug === "flotte") {
    res.fahrzeug = setSel(selects[1], (o) => !o.value);
    if (!res.fahrzeug) manque.push("fahrzeug");
  }
  if (w.bezeichnung != null && !setTxt(bezFeld, w.bezeichnung)) manque.push("bezeichnung");
  if (w.betrag != null && !setTxt(betragFeld, w.betrag)) manque.push("betrag");
  if (w.datum != null && !setTxt(datumFeld, w.datum)) manque.push("datum");
  return { ...res, ok: !manque.length,
    grund: manque.length ? `champ(s) que le formulaire n offre pas : ${manque.join(", ")}` : undefined };
}, w);

/** « Speichern » du formulaire ouvert : `.kf-item.blau .kf-lt-akt
 *  button.btn-prim` (une CLASSE, jamais le mot). */
const formularSpeichern = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const b = document.querySelector(".kf-item.blau .kf-lt-akt button.btn-prim")
    || document.querySelector(".kf-item.blau button.btn-prim.fp-einst-btn");
  if (!b || b.disabled) return { ok: false, grund: "bouton d enregistrement absent ou ferme dans le formulaire" };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  const r = b.getBoundingClientRect();
  b.click();
  return { ok: true, text: n(b.innerText),
    rect: { x: Math.round(r.x), y: Math.round(r.y), b: Math.round(r.width), h: Math.round(r.height) } };
});

/** Le formulaire se referme quand l ecriture a ete acceptee (`setForm(null)`
 *  n est appele qu APRES le `await`) ; un refus le laisse ouvert avec son
 *  toast. C est donc un fait, pas un delai. */
async function formularGeschlossen(page, sekunden = 45) {
  for (let i = 0; i < sekunden * 4; i++) {
    const offen = await page.evaluate(() => !!document.querySelector(".kf-item.blau"));
    if (!offen) return true;
    await warten(250);
  }
  return false;
}

// ============================================================
//  COQUILLE MITARBEITER — MEIN FAHRZEUG
// ============================================================
/** L onglet `id` de `nav.tabbar` (heute · plan · stunden · chat · material ·
 *  antr · profil), vise par son ANCRE `data-anker="ma-tab-<id>"` (App.jsx
 *  l.17086-17091). 01.10.2026 (clause 310) : on le visait par son rang (« le
 *  libelle est traduit, le rang non ») ; le 30.09 « Heute » est entre en tete
 *  et le rang 5 ouvrait les Anträge au lieu du Profil. L ancre vient de l ID
 *  de l onglet, jamais de son libelle. On mesure l EFFET : « on ». */
async function maReiter(page, id) {
  const r = await page.evaluate((id) => {
    const b = document.querySelector(`nav.tabbar button[data-anker="ma-tab-${id}"]`);
    if (!b) return { ok: false, grund: `aucun onglet d ancre « ma-tab-${id} » dans \`nav.tabbar\`` };
    if (!b.classList.contains("on")) { b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); }
    return { ok: true };
  }, id);
  if (!r.ok) return r;
  for (let k = 0; k < 40; k++) {
    const an = await page.evaluate((id) => {
      const b = document.querySelector(`nav.tabbar button[data-anker="ma-tab-${id}"]`);
      return !!(b && b.classList.contains("on"));
    }, id);
    if (an) return { ok: true };
    await warten(400);
  }
  return { ok: false, grund: `l onglet « ma-tab-${id} » ne devient pas actif (la classe « on » reste ailleurs)` };
}

/** La section « MEIN FAHRZEUG », reconnue a son PICTOGRAMME `.sec-n` (« 🚗 »)
 *  et jamais a son titre, qui est traduit. Rend la carte du vehicule attribue,
 *  la pastille, les boutons offerts, et le squelette de chargement — car tant
 *  que le Fuhrpark charge, l ecran ne dit PAS encore « aucun vehicule ». */
const maFahrzeugLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🚗");
  if (!sec) return { sektion: false };
  const karte = sec.querySelector(".kf-item.blau");
  const titel = karte ? n((karte.querySelector(".kf-item-t") || {}).innerText) : null;
  return {
    sektion: true,
    laedt: !!sec.querySelector(".skel-karte"),
    hat_fahrzeug: !!karte,
    titel,
    // « 🚗 BE-FP1 A · Pritsche » → « BE-FP1 A ». Le pictogramme et le point
    // median sont du code, pas de la langue.
    kennzeichen: titel ? n(titel.replace(/^🚗\s*/, "").split("·")[0]) : null,
    chip: karte ? n((karte.querySelector(".kf-chip") || {}).innerText) : null,
    hinweis: n((sec.querySelector(".hint") || {}).innerText),
    knoepfe: [...sec.querySelectorAll("button")].map((b) => ({
      text: n(b.innerText), aus: !!b.disabled, titel: n(b.title),
    })),
  };
});

/** Attend que la section ait FINI de charger (le squelette part) : sans cela
 *  on lirait « aucun vehicule » pendant que le magasin arrive encore.
 *
 *  L EXPIRATION EST UN FAIT, PAS UNE REPONSE. Cette fonction rendait la meme
 *  chose dans les deux cas — et aucun appelant ne regardait `laedt`. Apres
 *  45 s d attente vaine elle rendait `{sektion:true, laedt:true,
 *  hat_fahrzeug:false}` : le squelette `.skel-karte` etait encore la, et
 *  « aucun vehicule » passait pour un fait. `MaFahrzeugPanel` rend ce
 *  squelette PRECISEMENT pour empecher cette lecture (App.jsx l.13931-13933).
 *  `abgelaufen` distingue desormais les deux, et chaque appelant s arrete
 *  dessus AVANT de comparer `hat_fahrzeug`. */
async function maFahrzeugAbwarten(page, sekunden = 45) {
  const depart = Date.now();
  for (;;) {
    const lu = await maFahrzeugLesen(page);
    const fertig = !!lu.sektion && !lu.laedt;
    if (fertig || Date.now() - depart > sekunden * 1000) {
      return { ...lu, abgelaufen: !fertig, wartefrist_s: sekunden,
        gewartet_s: Math.round((Date.now() - depart) / 100) / 10 };
    }
    await warten(500);
  }
}

/** La phrase d un arret sur une carte qui n a rien affirme. */
const ladeGrund = (lu) =>
  `la carte « MEIN FAHRZEUG » charge encore ${lu.wartefrist_s} s apres le rechargement `
  + `(squelette « .skel-karte » ${lu.laedt ? "toujours rendu" : "absent, mais la section n est pas montee"}) : `
  + "rien n y est lisible, et « aucun vehicule » n y serait pas un fait mais un chargement inacheve";

/** Clique un bouton de la section « MEIN FAHRZEUG » par son PICTOGRAMME
 *  (⚠, 🙋, 📝). On part de la section, on descend au bouton, on mesure le
 *  rectangle : jamais un clic pose sur un texte de page. */
const maFahrzeugKnopf = (page, pikto) => page.evaluate((pikto) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🚗");
  if (!sec) return { ok: false, grund: "la section « MEIN FAHRZEUG » (pictogramme 🚗) n est pas rendue" };
  const kandidaten = [...sec.querySelectorAll("button")].filter((b) => n(b.innerText).includes(pikto));
  if (!kandidaten.length) {
    return { ok: false, grund: `aucun bouton « ${pikto} » dans la section « MEIN FAHRZEUG »`,
      knoepfe: [...sec.querySelectorAll("button")].map((b) => n(b.innerText)) };
  }
  const b = kandidaten.filter((x) => !x.disabled && x.getBoundingClientRect().width > 0)
    .sort((a, b2) => n(a.innerText).length - n(b2.innerText).length)[0];
  if (!b) {
    return { ok: false, gesperrt: true,
      grund: `le bouton « ${pikto} » est present mais FERME : ${n(kandidaten[0].title) || "sans motif affiche"}`,
      titel: n(kandidaten[0].title) };
  }
  b.scrollIntoView({ block: "center", behavior: "instant" });
  const r = b.getBoundingClientRect();
  const drin = r.top >= 0 && r.bottom <= window.innerHeight && r.width > 0;
  b.click();
  return { ok: true, text: n(b.innerText), im_fenster: drin,
    rect: { x: Math.round(r.x), y: Math.round(r.y), b: Math.round(r.width), h: Math.round(r.height) } };
}, pikto);

// ------------------------------------------------------------
//  La boite « Fahrzeug anfragen » — ce n est PAS un frage()
// ------------------------------------------------------------
/** Elle porte deux identifiants HTML qu aucune langue ne traduit :
 *  `#ma-anfrage-fz` (le select facultatif) et `#ma-anfrage-grund` (le motif
 *  obligatoire). Le select donne en outre la LISTE DES VEHICULES avec leur
 *  ID — c est par lui que l ancre du QR apprend le `?fz=<id>` a scanner,
 *  sans jamais lire la base. */
const anfrageBoxLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const ta = document.getElementById("ma-anfrage-grund");
  if (!ta) return null;
  const box = ta.closest(".modal") || ta.closest(".modal-bg");
  // AUDIT DU 08.10.2026 (lot 1) : `#ma-anfrage-fz` est une JosanWahl
  // (App.jsx l.19790) ; l `id` est passe a son BOUTON, qui n a pas
  // d `options` : `sel.options.length` levait une TypeError et toute la
  // lecture tombait. Sur cette forme, les options (libelles seulement, la
  // valeur f.id n est pas dans le DOM) ne se lisent que feuille ouverte.
  const el = document.getElementById("ma-anfrage-fz");
  const sel = el && el.tagName === "SELECT" ? el : null;
  const jw = el && !sel ? el : null;
  const ok = box ? box.querySelector(".m-actions button.btn-prim") : null;
  const abbr = box ? box.querySelector(".m-actions button.btn-ghost") : null;
  return {
    titel: n(((box || document).querySelector(".modal-h b") || {}).innerText),
    select_da: !!(sel || jw),
    form: sel ? "nativ" : (jw ? "hauswahl" : null),
    gewaehlt_text: jw ? n((jw.querySelector(".jw-wert") || {}).innerText) : null,
    erste_option_leer: sel && sel.options.length ? !sel.options[0].value : null,
    optionen: sel ? [...sel.options].map((o) => ({ wert: o.value, text: n(o.textContent) })) : [],
    grund_wert: ta.value || "",
    ok: ok ? { text: n(ok.innerText), aus: !!ok.disabled, titel: n(ok.title) } : null,
    abbrechen_da: !!abbr,
  };
});

const anfrageGrundSetzen = (page, text) => page.evaluate((text) => {
  const ta = document.getElementById("ma-anfrage-grund");
  if (!ta) return { ok: false, grund: "la boite « Fahrzeug anfragen » n est pas ouverte (#ma-anfrage-grund absent)" };
  ta.focus();
  Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, "value").set.call(ta, String(text));
  ta.dispatchEvent(new Event("input", { bubbles: true }));
  ta.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true };
}, text);

const anfrageFahrzeugSetzen = (page, fahrzeugId) => page.evaluate((id) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sel = document.getElementById("ma-anfrage-fz");
  if (!sel) return { ok: false, grund: "le select « ma-anfrage-fz » est absent de la boite" };
  const opt = [...sel.options].find((o) => o.value === id);
  if (!opt) return { ok: false, grund: `aucune option dont l id soit « ${id} »` };
  Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set.call(sel, opt.value);
  sel.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true, text: n(opt.textContent) };
}, fahrzeugId);

const anfrageSenden = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const ta = document.getElementById("ma-anfrage-grund");
  const box = ta ? ta.closest(".modal") : null;
  const b = box ? box.querySelector(".m-actions button.btn-prim") : null;
  if (!b) return { ok: false, grund: "la boite n offre pas son bouton d envoi" };
  if (b.disabled) return { ok: false, grund: `le bouton « ${n(b.innerText)} » est ferme : ${n(b.title) || "sans motif affiche"}` };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  const r = b.getBoundingClientRect();
  b.click();
  return { ok: true, text: n(b.innerText),
    rect: { x: Math.round(r.x), y: Math.round(r.y), b: Math.round(r.width), h: Math.round(r.height) } };
});

const anfrageBoxAbbrechen = (page) => page.evaluate(() => {
  const ta = document.getElementById("ma-anfrage-grund");
  const box = ta ? ta.closest(".modal") : null;
  const b = box ? box.querySelector(".m-actions button.btn-ghost") : null;
  if (!b) return false;
  b.click();
  return true;
});

/** Ouvre la boite « 🙋 » et rend ce qu elle montre. Elle est le SEUL endroit
 *  de la coquille du salarie ou la liste des vehicules (id compris) se lit. */
async function anfrageBoxOeffnen(page) {
  const klick = await maFahrzeugKnopf(page, "🙋");
  if (!klick.ok) return { ok: false, klick, grund: klick.grund };
  for (let i = 0; i < 40; i++) {
    const box = await anfrageBoxLesen(page);
    if (box) return { ok: true, klick, box };
    await warten(300);
  }
  return { ok: false, klick, grund: "la boite « Fahrzeug anfragen » ne s est pas montee 12 s apres le clic (#ma-anfrage-grund absent)" };
}

// ------------------------------------------------------------
//  Le QR et sa fiche — FahrzeugProtokollSheet
// ------------------------------------------------------------
/** Le scan : `?fz=<id>` est lu UNE FOIS, a l initialisation de l etat
 *  (App.jsx l.13337), puis efface de la barre d adresse. Un `pushState` ne
 *  declencherait rien : il faut un VRAI chargement. */
async function qrScannen(page, o, fahrzeugId, { sheetErwartet = true, sekunden = 45 } = {}) {
  const ziel = `${String(o.base).replace(/\/$/, "")}/?fz=${encodeURIComponent(fahrzeugId)}`;
  await page.goto(ziel, { waitUntil: "networkidle2" });
  // On arme l ecoute des toasts AVANT que le Fuhrpark ait fini de charger :
  // « Fahrzeug nicht gefunden » part dans le meme effet que l ouverture.
  for (let i = 0; i < 60; i++) {
    const s = await schaleLesen(page);
    if (s.mitarbeiter || s.dispo) break;
    await warten(500);
  }
  await toastsHorchen(page);
  const depart = Date.now();
  for (;;) {
    const da = await page.evaluate(() => !!document.querySelector(".modal.ma-mat-sheet"));
    if (da) return { ok: true, ziel, sheet: true, gewartet_s: Math.round((Date.now() - depart) / 100) / 10 };
    if (Date.now() - depart > sekunden * 1000) {
      return { ok: !sheetErwartet, ziel, sheet: false,
        gewartet_s: Math.round((Date.now() - depart) / 100) / 10,
        grund: sheetErwartet ? `aucune fiche « .modal.ma-mat-sheet » ${sekunden} s apres le scan de ${fahrzeugId}` : undefined };
    }
    await warten(500);
  }
}

/** Ce que la fiche du proces-verbal montre : les deux segments, les serrures
 *  (TÜV et permis, `.okrow`), le plancher du compteur, l etat du bouton
 *  contraignant et le motif ecrit d un refus. */
const sheetLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const m = document.querySelector(".modal.ma-mat-sheet");
  if (!m) return null;
  const knopf = [...m.querySelectorAll(".kf-lt-akt button.btn-prim")][0];
  const kmvor = m.querySelector(".fz-prot-kmvor");
  return {
    titel: n((m.querySelector(".modal-h") || {}).innerText),
    seg: [...m.querySelectorAll(".seg2 button")].map((b) => ({ text: n(b.innerText), gewaehlt: b.classList.contains("on") })),
    // Un `<input list=…>` « Mitarbeiter » n existe QUE si le sheet n a pas
    // recu de `maVorgabe` : son absence EST la preuve du mode self-service,
    // ou l identite du signataire est celle du scanneur et ne se tape pas.
    ma_feld_da: !!m.querySelector('input[list="fz-prot-ma"]'),
    okrows: [...m.querySelectorAll(".okrow")].map((e) => ({ text: n(e.innerText), warnt: e.classList.contains("warte") })),
    km_plancher: kmvor ? n(kmvor.innerText) : null,
    checks: [...m.querySelectorAll(".fz-prot-check input[type=checkbox]")].map((c) => !!c.checked),
    signatur_fuss: n((m.querySelector(".signatur-fuss") || {}).innerText) || null,
    knopf: knopf ? { text: n(knopf.innerText), aus: !!knopf.disabled, titel: n(knopf.title) } : null,
    fehler: n((m.querySelector(".fp-form-fehler") || {}).innerText) || null,
  };
});

/** Choisit un segment (0 = Übernahme, 1 = Rückgabe : l ORDRE du code n est
 *  pas traduit) et MESURE l effet — la classe « on » a-t-elle bouge ? */
async function sheetSegment(page, idx) {
  const vor = await sheetLesen(page);
  if (!vor) return { ok: false, grund: "la fiche du proces-verbal n est pas ouverte" };
  if (vor.seg.length < 2) return { ok: false, grund: `la fiche porte ${vor.seg.length} segment(s), 2 attendus` };
  if (vor.seg[idx].gewaehlt) return { ok: true, wie: "deja choisi", text: vor.seg[idx].text };
  await page.evaluate((i) => {
    const m = document.querySelector(".modal.ma-mat-sheet");
    const b = m ? [...m.querySelectorAll(".seg2 button")][i] : null;
    if (b) b.click();
  }, idx);
  for (let i = 0; i < 30; i++) {
    await warten(300);
    const s = await sheetLesen(page);
    if (s && s.seg[idx] && s.seg[idx].gewaehlt) return { ok: true, wie: "clic", text: s.seg[idx].text };
  }
  return { ok: false, grund: `le segment n° ${idx} ne devient pas actif (la classe « on » reste ailleurs)` };
}

/** Pose un champ de la fiche. On vise le TYPE et le RANG dans `.fp-form`,
 *  jamais un label traduit : `input[type=number]` = Kilometerstand,
 *  `select` = Tankstand, `textarea` n° 0 = Zustand, n° 1 = Mängel. */
//  AUDIT DU 08.10.2026 (lot 1) : le Tankstand est une JosanWahl
//  (FahrzeugProtokollSheet.jsx l.147, options TANKSTAND dont le libelle EST la
//  valeur) ; `form.querySelector("select")` ne la trouvait plus et toute fiche
//  rendait « manque: tank ». Il se choisit apres les autres champs, en
//  egalite, et se relit sur le bouton.
async function sheetFelder(page, w) {
  const hauswahl = await page.evaluate(() => {
    const m = document.querySelector(".modal.ma-mat-sheet");
    const form = m ? (m.querySelector(".fp-form") || m) : null;
    return !!(form && !form.querySelector("select") && form.querySelector(".jw-knopf"));
  });
  if (!hauswahl || w.tank == null) return sheetFelderRoh(page, w);
  const r = await sheetFelderRoh(page, { ...w, tank: null });
  const t = await waehlen(page, null, { innerhalb: ".modal.ma-mat-sheet", index: 0 }, String(w.tank), { genau: true, marke: "fp-tank" });
  if (t.ok) return { ...r, tank: t.text };
  const grund = [r.grund, `tank (${t.grund})`].filter(Boolean).join(" ; ");
  return { ...r, ok: false, grund: `champ(s) que la fiche n offre pas : ${grund}` };
}

const sheetFelderRoh = (page, { km, tank, zustand, maengel, checks }) => page.evaluate(
  ({ km, tank, zustand, maengel, checks }) => {
    const m = document.querySelector(".modal.ma-mat-sheet");
    if (!m) return { ok: false, grund: "la fiche n est pas ouverte" };
    const form = m.querySelector(".fp-form") || m;
    const setTxt = (el, w) => {
      if (!el) return false;
      const proto = el.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
      el.focus();
      Object.getOwnPropertyDescriptor(proto, "value").set.call(el, String(w));
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    };
    const manque = [];
    const kmFeld = [...form.querySelectorAll("input")].filter((i) => i.type === "number")[0];
    if (km != null && !setTxt(kmFeld, km)) manque.push("km");
    const tankFeld = form.querySelector("select");
    if (tank != null) {
      const opt = tankFeld ? [...tankFeld.options].find((o) => o.value === tank) : null;
      if (!opt) manque.push("tank");
      else {
        Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set.call(tankFeld, opt.value);
        tankFeld.dispatchEvent(new Event("change", { bubbles: true }));
      }
    }
    const tas = [...form.querySelectorAll("textarea")];
    if (zustand != null && !setTxt(tas[0], zustand)) manque.push("zustand");
    if (maengel != null && !setTxt(tas[1], maengel)) manque.push("maengel");
    let gesetzt = null;
    if (checks) {
      const cs = [...form.querySelectorAll(".fz-prot-check input[type=checkbox]")];
      // Les DEUX cases sont obligatoires pour une Übernahme
      // (logic.js#protokollFehler) : les conditions ecrites, et la reprise
      // des degats et des amendes.
      if (cs.length < 2) manque.push(`cases (${cs.length} au lieu de 2)`);
      for (const c of cs) if (!c.checked) c.click();
      gesetzt = cs.map((c) => !!c.checked);
    }
    return { ok: !manque.length, checks: gesetzt,
      grund: manque.length ? `champ(s) que la fiche n offre pas : ${manque.join(", ")}` : undefined };
  }, { km, tank, zustand, maengel, checks });

/** Le plancher du compteur, LU sur la fiche (« 📍 Zuletzt eingetragen: N km »).
 *  Le deviner serait une invention ; l app l ecrit, on le lit.
 *
 *  24.09.2026 — LA LIGNE EST RENDUE EN CAPITALES, ET CETTE LECTURE NE LE
 *  SAVAIT PAS. `.fz-prot-kmvor` vit DANS le `<label class="lbl">` du
 *  Kilometerstand (FahrzeugProtokollSheet.jsx l.143) et `.lbl` porte
 *  `text-transform: uppercase` (styles.js l.97) : `innerText` rend le texte
 *  TRANSFORME. La fiche du tour 6c disait mot pour mot « 📍 SON GİRİLEN:
 *  10000 KM · ➡ DEVRALMA · 07.10.26 » — le « İ » de « GİRİLEN » est la
 *  signature de la transformation, faite par le navigateur dans la langue de
 *  la page. L expression exigeait un « km » MINUSCULE, sans `i` : elle ne
 *  collait dans AUCUNE des cinq langues, et son `null` se lisait plus bas
 *  comme « ce vehicule ne porte AUCUN proces-verbal anterieur ».
 *  CE QU ELLE A COUTE : fuhrpark-qr-selfservice-ma restait BLOCKED sur un
 *  plancher que la fiche ecrivait noir sur blanc (« hat_plancher: true » deux
 *  lignes plus haut dans le MEME registre, lu par `sheetLesen`, lui sans
 *  regex) ; et les deux semoirs du lot fuhrpark-2 signaient TOUS leurs
 *  proces-verbaux au releve DECLARE (`kmOhnePlancher` = PRUEFWAGEN_START_KM)
 *  au lieu du releve LU plus 7 — l inverse de ce que leur propre regle
 *  annonce (« ensuite, toujours le plancher LU sur la fiche plus 7 »).
 *  Famille « un format qui ne colle pas se lit comme une absence ».
 *  CE QUI NE BOUGE PAS : aucune garde n est allegee. L unite reste EXIGEE —
 *  elle vaut « km » dans les cinq langues (i18n.auto.js) —, un texte sans
 *  nombre reste `null`, et une fiche sans ligne reste `null` : le refus de
 *  signer sans plancher, lui, tient toujours. Seule la CASSE est apprise.
 *  Banc : src/__tests__/v10.be-km-plancher-in-kapitaelchen.test.js. */
const kmPlancher = (sheet) => {
  const t = (sheet && sheet.km_plancher) || "";
  const m = /([\d][\d . ]*)\s*km\b/i.exec(t);
  if (!m) return null;
  const z = Number(String(m[1]).replace(/[ .]/g, ""));
  return Number.isFinite(z) ? z : null;
};

/** Signe dans le pad : de VRAIS mouvements de pointeur. `SignaturPad`
 *  n ecoute que `pointerdown/move/up` — un evenement fabrique en JS n y
 *  suffirait pas et `onChange` ne partirait jamais. Le canvas est mesure face
 *  a la fenetre AVANT le premier mouvement (forme n°5). */
async function unterschreiben(page) {
  const b = await page.evaluate(() => {
    const c = document.querySelector(".signatur-pad");
    if (!c) return null;
    c.scrollIntoView({ block: "center", behavior: "instant" });
    return true;
  });
  if (!b) return { ok: false, grund: "le canvas `.signatur-pad` est absent de la fiche" };
  await warten(500);
  const r = await page.evaluate(() => {
    const c = document.querySelector(".signatur-pad");
    if (!c) return null;
    const x = c.getBoundingClientRect();
    return { x: x.x, y: x.y, b: x.width, h: x.height, fw: window.innerWidth, fh: window.innerHeight };
  });
  if (!r) return { ok: false, grund: "le canvas a disparu entre la mise en vue et la mesure" };
  if (r.y < 0 || r.y + r.h > r.fh || r.b <= 0) {
    return { ok: false,
      grund: `le canvas est hors de la fenetre (${Math.round(r.x)}/${Math.round(r.y)}, `
        + `${Math.round(r.b)}×${Math.round(r.h)} dans ${r.fw}×${r.fh}) : un trait tombe a cote ne signe rien` };
  }
  const y0 = r.y + r.h / 2;
  await page.mouse.move(r.x + 20, y0);
  await page.mouse.down();
  for (let i = 1; i <= 12; i++) await page.mouse.move(r.x + 20 + (i * (r.b - 50)) / 12, y0 + (i % 2 ? -18 : 18));
  await page.mouse.up();
  await warten(600);
  // L EFFET, jamais le geste : le pied du pad passe de « ✍ … » a « ✓ … ».
  // Les mots sont traduits, le pictogramme non.
  const fuss = await page.evaluate(() => {
    const f = document.querySelector(".signatur-fuss");
    return f ? (f.innerText || "").replace(/\s+/g, " ").trim() : null;
  });
  return { ok: !!fuss && fuss.includes("✓"), fuss,
    rect: { x: Math.round(r.x), y: Math.round(r.y), b: Math.round(r.b), h: Math.round(r.h) } };
}

/** Remplit et SIGNE le proces-verbal ouvert, du cote `art`. Rend tout ce que
 *  la fiche a dit, refus compris. Ne clique JAMAIS un bouton ferme : son
 *  `title` devient le motif du verdict.
 *
 *  24.09.2026 — deux options, pour le lot fuhrpark-2 SEUL (ses deux ancres du
 *  proces-verbal et ses deux semoirs, sur « BE-FP1 A », vehicule que le lot 1
 *  a fabrique) : `kmOhnePlancher`, le releve de DEPART que ce lot declare pour
 *  sa propre voiture quand elle ne porte encore aucun proces-verbal valide
 *  (jamais pour une autre : les ancres de ce lot-ci ne le passent pas), et
 *  `maengel`, la ligne des defauts signee a la marque de l appelant.
 *  `kmOhnePlancher` ne sert QUE lorsque la fiche n ecrit AUCUNE ligne de
 *  plancher : une ligne presente prouve qu un proces-verbal valide existe, et
 *  le declare n a alors plus cours, meme si son chiffre ne se lit pas. */
async function protokollSchreiben(page, { art, notiz, kmPlus = 7, kmOhnePlancher = null, maengel = null }) {
  const out = { art };
  const seg = await sheetSegment(page, art === "uebernahme" ? 0 : 1);
  out.segment = seg;
  if (!seg.ok) return { ...out, ok: false, grund: seg.grund };
  await warten(600);

  let sheet = await sheetLesen(page);
  out.sheet_vorher = sheet;
  if (!sheet) return { ...out, ok: false, grund: "la fiche du proces-verbal ne s est pas montee" };
  if (sheet.knopf && sheet.knopf.aus) {
    return { ...out, ok: false, gesperrt: true,
      grund: `le bouton « ${sheet.knopf.text} » est FERME : ${sheet.knopf.titel || "sans motif affiche"}` };
  }
  // LE COMPTEUR SE LIT, IL NE SE DEVINE PAS. Un repli « 100 000 » vivait ici :
  // sur un vehicule sans proces-verbal anterieur, il gravait 100 007 km dans un
  // PV SIGNE, et `logic.js#protokollFehler` refusait ensuite TOUT releve
  // inferieur, pour tous les conducteurs de cette voiture — un fourgon a
  // 45 000 km reels devenait inutilisable en saisie honnete, et seul un
  // `protokollWiderrufen` le defaisait. Il n y a plus de repli : sans plancher
  // ecrit par la fiche, le geste s arrete AVANT de signer.
  const plancher = kmPlancher(sheet);
  out.km_plancher = plancher;
  // LA LIGNE DU PLANCHER, TELLE QUE LA FICHE LA REND — et c est sa PRESENCE,
  // pas le chiffre qu on y lit, qui decide si le releve DECLARE a encore le
  // droit de servir. Le span `.fz-prot-kmvor` n est ecrit que lorsqu un
  // proces-verbal VALIDE existe (FahrzeugProtokollSheet.jsx l.142 :
  // `letzte && Number(letzte.km) >= 0`, ou `letzte` = `letztesProtokoll`,
  // revoques exclus). Or `kmOhnePlancher` ne vaut, par sa propre regle
  // (fuhrpark-2.mjs l.850-853), QUE « tant qu elle ne porte aucun
  // proces-verbal VALIDE ; ensuite, toujours le plancher LU sur la fiche plus
  // 7 ». Une ligne PRESENTE est donc, a elle seule, la preuve que le declare
  // n a plus cours : l employer la serait l employer CONTRE sa regle.
  // CE QUE LE PREMIER CORRECTIF LAISSAIT PASSER : le refus « ligne presente,
  // chiffre illisible » n atteignait que l appelant SANS `kmOhnePlancher`
  // (l ancre). `pvSignieren` (fuhrpark-2.mjs l.901-902) en passe TOUJOURS un,
  // pour ses deux ancres ET ses deux semoirs — c est-a-dire exactement le
  // chemin qui a grave les trois proces-verbaux de « BE-FP1 A » au meme
  // 10 000 km declare. Il retombait donc, en silence, sur le declare : une
  // fois le monde monte au-dessus de ce nombre, `protokollFehler` aurait
  // refuse le RECUL, et le tour aurait rougi sur « Kilometerstand kann nicht
  // zurückgehen » — un motif qui accuse la porte au lieu de la lecture.
  // Le repli declare est desormais reserve a la ligne ABSENTE, et les deux
  // appelants tombent dans le meme refus quand elle est presente.
  const plancherZeile = nn(sheet && sheet.km_plancher);
  if (plancher == null && !plancherZeile && Number.isFinite(Number(kmOhnePlancher)) && kmOhnePlancher != null) {
    out.km_depart_declare = Number(kmOhnePlancher);
  } else if (plancher == null) {
    // 24.09.2026 — DEUX REFUS, ET PLUS UN SEUL. Une ligne ABSENTE et une ligne
    // PRESENTE dont le chiffre ne se lit pas ne disent pas le meme fait : le
    // premier est un vehicule sans dossier, le second un defaut de LECTURE de
    // cette recette (la casse, l unite, le separateur). Les avoir confondus a
    // coute un tour entier a fuhrpark-qr-selfservice-ma, dont le registre
    // portait « hat_plancher: true » a trois lignes du refus « aucun plancher
    // … ce vehicule ne porte aucun proces-verbal anterieur ». Le pupitre lit
    // desormais LEQUEL des deux est arrive, et la ligne telle qu elle est
    // rendue avec elle.
    if (plancherZeile) {
      return { ...out, ok: false, gesperrt: true, km_plancher_zeile: plancherZeile,
        grund: `la fiche ECRIT bien sa ligne de plancher — « ${plancherZeile} » — mais aucun compteur ne s y lit : `
          + "c est la LECTURE de cette recette (`kmPlancher`) qui ne colle pas a ce que l ecran rend, et "
          + "non le dossier du vehicule. Rien n est signe — et un releve DECLARE ne prend pas sa place : "
          + "la ligne est presente, donc un proces-verbal valide existe" };
    }
    return { ...out, ok: false, gesperrt: true,
      grund: "la fiche n ecrit aucun plancher de compteur (`.fz-prot-kmvor` absent : ce vehicule ne porte "
        + "aucun proces-verbal anterieur). Ce lot ne grave pas un kilometrage devine dans le dossier d un "
        + "vehicule reel — un nombre invente y devient le plancher de tous les releves suivants. Il manque "
        + "un PREMIER proces-verbal portant le vrai releve, pose au pupitre sous le profil fuhrpark "
        + "(ecran « Übergabe-Protokolle »)" };
  }
  const km = plancher == null ? Number(kmOhnePlancher) : plancher + kmPlus;
  out.km = km;
  out.felder = await sheetFelder(page, {
    km: String(km), tank: "voll", zustand: notiz,
    maengel: maengel || `${MARKE_MA} ${STEMPEL} — keine neuen Schäden festgestellt`,
    checks: art === "uebernahme",
  });
  if (!out.felder.ok) return { ...out, ok: false, grund: out.felder.grund };
  await warten(400);
  out.signatur = await unterschreiben(page);
  if (!out.signatur.ok) return { ...out, ok: false, grund: out.signatur.grund };
  await warten(400);

  sheet = await sheetLesen(page);
  out.sheet_vor_klick = sheet;
  if (!sheet || !sheet.knopf) return { ...out, ok: false, grund: "la fiche ne porte pas son bouton contraignant" };
  if (sheet.knopf.aus) {
    return { ...out, ok: false, gesperrt: true,
      grund: `le bouton « ${sheet.knopf.text} » est FERME : ${sheet.knopf.titel || "sans motif affiche"}` };
  }
  out.klick = await page.evaluate(() => {
    const m = document.querySelector(".modal.ma-mat-sheet");
    const b = m ? [...m.querySelectorAll(".kf-lt-akt button.btn-prim")][0] : null;
    if (!b) return { ok: false };
    b.scrollIntoView({ block: "center", behavior: "instant" });
    const r = b.getBoundingClientRect();
    const drin = r.top >= 0 && r.bottom <= window.innerHeight;
    b.click();
    return { ok: true, im_fenster: drin,
      rect: { x: Math.round(r.x), y: Math.round(r.y), b: Math.round(r.width), h: Math.round(r.height) } };
  });
  // L EFFET : la fiche se referme quand la porte a pris (`onClose` l.76) et
  // reste ouverte AVEC son motif ecrit quand elle refuse (S11).
  const fin = Date.now() + 45000;
  for (;;) {
    const s2 = await sheetLesen(page);
    if (!s2) { out.sheet_zu = true; break; }
    if (s2.fehler) { out.fehler = s2.fehler; out.sheet_zu = false; break; }
    if (Date.now() > fin) { out.sheet_zu = false; out.sheet_nachher = s2; break; }
    await warten(600);
  }
  out.toasts = await toastsHolen(page).catch(() => []);
  if (out.fehler) return { ...out, ok: false, grund: `la porte a refuse et l a ecrit sous le formulaire : « ${out.fehler} »` };
  if (!out.sheet_zu) return { ...out, ok: false, grund: "la fiche ne s est ni refermee ni expliquee en 45 s" };
  return { ...out, ok: true };
}

/** La fiche est-elle en mode self-service ? Deux faits, tous deux structurels :
 *  aucun champ « Mitarbeiter » a taper (le sheet a recu `maVorgabe`), et le
 *  titre porte la plaque du vehicule scanne. */
const selbstBedienung = (sheet, kennzeichen) => ({
  ohne_ma_feld: sheet ? !sheet.ma_feld_da : null,
  titel_traegt_kennzeichen: !!(sheet && kennzeichen && sheet.titel.includes(kennzeichen)),
});

// ============================================================
//  LA TABLE DES GESTES
//  Chaque geste est AUTONOME : il atteint son ecran, fabrique lui-meme sa
//  precondition quand il le peut sans toucher au monde, et rend BLOCKED en
//  la NOMMANT quand il ne le peut pas.
// ============================================================
export const GESTE = {

  // ----------------------------------------------------------
  //  S118 · Kfz-Kosten › ＋ Kfz-Kosten
  //
  //  LA FICHE : « une depense flotte tombe (Steuer, Versicherung, Leasing,
  //  Reparatur, Sonstiges) — soit sur un vehicule precis, soit « Flotte »
  //  generale. […] « ＋ Kfz-Kosten » → Kostenart*, vehicule, Bezeichnung,
  //  Betrag (€)*, Datum. « Speichern » → kfzKostenSpeichern(k). Trace :
  //  kfz_kosten_erfasst / _geaendert. […] Alimente le total « Gesamt » et la
  //  repartition par art de l ecran. »
  //
  //  CE QUE L ANCRE POSE, ET POURQUOI DE CETTE FACON. Une position de cout
  //  RESTE : c est elle qui prouve la fonction. Un rejeu ne doit donc ni la
  //  dupliquer (§7.17) ni se contenter de la relire (forme n°9 : un PASS pose
  //  sur une lecture qui aurait ete vraie AVANT le geste). Le geste fait donc
  //  l un ou l autre, et les deux sont des ECRITURES de ce lancement :
  //   · la position marquee n existe pas → on la CREE par « ＋ » ;
  //   · elle existe → on l OUVRE par « ✎ » et on BASCULE son montant de
  //     128,40 € a 141,60 € (ou l inverse). La relecture ne peut alors pas
  //     etre vraie avant le geste, et c est la seconde trace que la fiche
  //     nomme, `kfz_kosten_geaendert`, qui est exercee.
  //  Le vehicule n est choisi qu a la CREATION (premiere option qui porte un
  //  id, libelle relu) : le repositionner a l edition deplacerait la depense
  //  d une voiture a l autre sans que personne ne l ait demande.
  // ----------------------------------------------------------
  "fuhrpark-kfzkosten-erfassen": async (page, o, g) => {
    const TAG = tagVon(g);
    const lu = { anker: "fuhrpark-kfzkosten-erfassen", marke: MARKE_KOSTEN, tag: TAG };
    const schirm = await zumKosten(page, o);
    lu.navigation = schirm;
    if (!schirm.ok) return { statut: "BLOCKED", lu, grund: schirm.grund };

    lu.kopf_vorher = await kostenKopf(page);
    const vorher = await kostenZeilen(page, MARKE_KOSTEN);
    if (!vorher) return { statut: "FAIL", lu, grund: "l ecran Kfz-Kosten ne rend aucun tableau" };
    lu.zeilen_gesamt_vorher = vorher.alle.length;
    lu.marke_vorher = vorher.treffer;

    if (vorher.treffer.length > 1) {
      return { statut: "BLOCKED", lu,
        grund: `${vorher.treffer.length} positions portent deja la marque « ${MARKE_KOSTEN} » : `
          + "ce lot n en pose qu une et ne choisit pas a l aveugle entre deux lignes d argent. "
          + "Le pupitre tranche laquelle garder" };
    }

    const gesamtVorher = betragZahl(lu.kopf_vorher.gesamt);
    const alt = vorher.treffer[0] || null;
    let betrag = BETRAG_A;
    let weg = "anlegen";

    if (alt) {
      // Le montant BASCULE : une relecture identique a l etat d avant est
      // ainsi impossible (forme n°9).
      const altBetrag = betragZahl(alt.betrag);
      betrag = (altBetrag != null && Math.abs(altBetrag - BETRAG_A) < 0.005) ? BETRAG_B : BETRAG_A;
      weg = "bearbeiten";
      lu.alter_betrag = alt.betrag;
      const auf = await zeileKnopf(page, MARKE_KOSTEN, "✎");
      lu.oeffnen = auf;
      if (!auf.ok) return { statut: "FAIL", lu, grund: auf.grund };
      await warten(900);
      const formOffen = await page.evaluate(() => !!document.querySelector(".kf-item.blau"));
      if (!formOffen) {
        return { statut: "FAIL", lu,
          grund: "« ✎ » a ete clique sur la ligne marquee et AUCUN formulaire (.kf-item.blau) ne s est ouvert" };
      }
      lu.formular = await kostenFormularFuellen(page, { betrag: String(betrag) });
    } else {
      const auf = await plusOeffnen(page, o);
      lu.oeffnen = auf;
      if (!auf.ok) return { statut: "BLOCKED", lu, grund: auf.grund };
      lu.formular = await kostenFormularFuellen(page, {
        art: ART_WERT, fahrzeug: "erstes", bezeichnung: MARKE_KOSTEN,
        betrag: String(betrag), datum: TAG,
      });
    }
    lu.weg = weg;
    lu.betrag = betrag;
    if (!lu.formular.ok) return { statut: "FAIL", lu, grund: `formulaire Kfz-Kosten : ${lu.formular.grund}` };

    lu.speichern = await formularSpeichern(page);
    if (!lu.speichern.ok) return { statut: "FAIL", lu, grund: lu.speichern.grund };
    lu.formular_geschlossen = await formularGeschlossen(page);
    lu.toasts = await toastsHolen(page).catch(() => []);
    // ARRET DUR. `setForm(null)` n est appele qu APRES le `await` de la porte :
    // un formulaire encore ouvert veut dire que l ecriture a ete refusee. On ne
    // continue pas, et surtout on ne LAISSE PAS ce formulaire arme derriere
    // soi — le geste suivant le prendrait pour le sien et ecraserait la ligne
    // qu il porte.
    if (!lu.formular_geschlossen) {
      lu.formular_entwaffnet = await formularAbbrechen(page);
      return { statut: "FAIL", lu,
        grund: "« Speichern » a ete clique et le formulaire Kfz-Kosten est TOUJOURS ouvert : la porte a "
          + "refuse l ecriture"
          + (lu.toasts.length ? ` — toast : ${lu.toasts.map((t) => t.text).join(" | ")}` : " sans un mot")
          + ". Le formulaire a ete referme sans rien enregistrer" };
    }

    // LA RELECTURE : la ligne doit porter le montant de CETTE ecriture.
    const gefunden = await zeileAbwarten(page, MARKE_KOSTEN,
      (z) => hatBetrag(z.betrag, betrag), 45);
    lu.zeile = gefunden.zeile;
    lu.gewartet_s = gefunden.gewartet_s;
    if (!gefunden.zeile) {
      lu.alle_marken_zeilen = gefunden.treffer;
      return { statut: "FAIL", lu,
        grund: `la position « ${MARKE_KOSTEN} » ne se relit pas au tableau avec ${betrag.toFixed(2).replace(".", ",")} €`
          + ` apres « Speichern » (formulaire ${lu.formular_geschlossen ? "referme" : "TOUJOURS OUVERT"})`
          + (lu.toasts.length ? ` — toast : ${lu.toasts.map((t) => t.text).join(" | ")}` : "") };
    }

    // La ligne redit-elle TOUT ce qui a ete pose ? date, vehicule, marque.
    // TOUT SE LIT DANS LA CELLULE, JAMAIS DANS LE FORMULAIRE. Un
    // `|| !!lu.formular.fahrzeug` vivait ici : il etait TOUJOURS vrai sur le
    // chemin « anlegen », la branche qui regarde l ecran n etait donc jamais
    // evaluee, et la depense pouvait glisser du vehicule vers la flotte
    // (`fahrzeugId: k.fahrzeugId || null` ⇒ la cellule dit « Flotte » au lieu
    // de « 🚗 <plaque> ») sans que l ancre bronche.
    const datum = datumsPruefung(gefunden.zeile.datum, TAG);
    lu.datum_zelle = gefunden.zeile.datum;
    lu.datum_zahlen = datum.zahlen;
    lu.datum_stimmt = datum.stimmt;
    lu.fahrzeug_zelle = gefunden.zeile.fahrzeug;
    const kzSoll = kennzeichenAusLabel(lu.formular && lu.formular.fahrzeug ? lu.formular.fahrzeug.text : null);
    lu.fahrzeug_soll = kzSoll;
    if (datum.stimmt === false) {
      return { statut: "FAIL", lu,
        grund: `la position est au tableau mais sa colonne Datum dit « ${gefunden.zeile.datum} » `
          + `(nombres lus : ${datum.zahlen.join(", ")}) alors que le formulaire a ete enregistre au ${TAG}` };
    }
    if (datum.stimmt === null) {
      lu.datum_unlesbar = `la colonne Datum dit « ${gefunden.zeile.datum} » : moins de trois nombres, la `
        + "date n y est pas mesurable dans la langue de ce compte. Releve, non tranche";
    }
    if (!gefunden.zeile.fahrzeug.includes("🚗")) {
      return { statut: "FAIL", lu,
        grund: `la colonne Fahrzeug de la position dit « ${gefunden.zeile.fahrzeug} » : le pictogramme 🚗 `
          + "est absent, donc la ligne ne porte AUCUN vehicule (« Flotte ») alors qu un vehicule a ete "
          + "choisi dans le formulaire — la depense a glisse sur la flotte generale" };
    }
    if (kzSoll && !gefunden.zeile.fahrzeug.includes(kzSoll)) {
      return { statut: "FAIL", lu,
        grund: `la colonne Fahrzeug de la position dit « ${gefunden.zeile.fahrzeug} » alors que le vehicule `
          + `choisi dans le formulaire etait « ${kzSoll} » : la depense n est pas sur la voiture visee` };
    }

    // §7.17 : le total est MESURE, il ne tranche pas — une autre voie peut
    // avoir pose sa propre ligne entre les deux lectures.
    lu.kopf_nachher = await kostenKopf(page);
    const gesamtNachher = betragZahl(lu.kopf_nachher.gesamt);
    const erwartet = weg === "anlegen"
      ? (gesamtVorher == null ? null : gesamtVorher + betrag)
      : (gesamtVorher == null || betragZahl(lu.alter_betrag) == null
        ? null : gesamtVorher - betragZahl(lu.alter_betrag) + betrag);
    lu.gesamt = { vorher: lu.kopf_vorher.gesamt, nachher: lu.kopf_nachher.gesamt,
      erwartet: erwartet == null ? null : Number(erwartet.toFixed(2)),
      stimmt: erwartet != null && gesamtNachher != null && Math.abs(gesamtNachher - erwartet) < 0.005 };
    lu.bande_nachher = lu.kopf_nachher.bande;

    // Le serveur, pas seulement React : on laisse partir l ecriture, on
    // recharge, et la ligne doit revenir d elle-meme.
    const neu = await neuLaden(page);
    lu.neu_geladen = { ok: neu.ok, schreibungen: neu.schreibungen };
    if (neu.ok) {
      const wieder = await zumKosten(page, o);
      lu.navigation_relecture = wieder.ok;
      if (wieder.ok) {
        const nach = await zeileAbwarten(page, MARKE_KOSTEN, (z) => hatBetrag(z.betrag, betrag), 30);
        lu.zeile_nach_neuladen = nach.zeile;
        if (!nach.zeile) {
          return { statut: "FAIL", lu,
            grund: `la position a ete relue a l ecran puis n est plus la apres rechargement : `
              + "l ecriture n a pas ete gardee par le serveur" };
        }
      }
    }
    lu.relecture_grenze = "les traces `kfz_kosten_erfasst` / `_geaendert` que la fiche nomme ne sont PAS "
      + "relisibles sous ce profil : « verlauf » n est pas dans DISPO_ALLOW.fuhrpark (src/lib/roles.js "
      + "l.241), et `go()` filtre sur cette liste — l ecran Verlauf est hors d atteinte ici. Ce que ce "
      + "profil voit du fait, il le voit : la ligne du ledger, sa cellule Fahrzeug, sa date et le total.";
    return { statut: "PASS", lu };
  },

  // ----------------------------------------------------------
  //  S119 · Kfz-Kosten › 🗑 Kostenposition entfernen
  //
  //  LA FICHE : « 🗑 → boite nommant art, vehicule, montant et date, « Der
  //  Betrag zählt danach in keiner Kfz-Kosten-Summe mehr mit »,
  //  « unwiderruflich ». Confirme → kfzKostenLoeschen(id). Trace :
  //  kfz_kosten_geloescht. […] Disparait immediatement des totaux affiches. »
  //
  //  CE QUE L ANCRE EFFACE, ET RIEN D AUTRE. Elle cree D ABORD sa propre
  //  position temoin — « VT2609-BE-FP4 Loeschprobe <stempel> », un stempel par
  //  lancement — puis elle efface CELLE-LA. Le 🗑 est clique DANS la ligne qui
  //  porte cette Bezeichnung ; si deux lignes la portaient, le geste s arrete
  //  et rend BLOCKED plutot que de choisir a l aveugle entre deux positions
  //  d argent. Aucune position du monde n est jamais ouverte.
  //
  //  LA BOITE EST LUE AVANT D ETRE CONFIRMEE : la fiche promet qu elle NOMME
  //  l objet (art, vehicule, montant, date) et qu elle dit les deux phrases
  //  de consequence. Un 🗑 qui effacerait sans nommer serait un defaut, et le
  //  verdict le dirait.
  // ----------------------------------------------------------
  "fuhrpark-kfzkosten-loeschen": async (page, o, g) => {
    const TAG = tagVon(g);
    const marke = `${MARKE_LOESCH} ${STEMPEL}`;
    const lu = { anker: "fuhrpark-kfzkosten-loeschen", marke, tag: TAG, betrag: BETRAG_LOESCH };
    const schirm = await zumKosten(page, o);
    lu.navigation = schirm;
    if (!schirm.ok) return { statut: "BLOCKED", lu, grund: schirm.grund };

    // ---- 1. La precondition, FABRIQUEE par le geste lui-meme ----
    let zeile = (await kostenZeilen(page, marke) || { treffer: [] }).treffer[0] || null;
    lu.schon_da = !!zeile;
    if (!zeile) {
      const auf = await plusOeffnen(page, o);
      lu.oeffnen = auf;
      if (!auf.ok) return { statut: "BLOCKED", lu, grund: auf.grund };
      lu.formular = await kostenFormularFuellen(page, {
        art: ART_WERT, fahrzeug: "erstes", bezeichnung: marke,
        betrag: String(BETRAG_LOESCH), datum: TAG,
      });
      if (!lu.formular.ok) return { statut: "BLOCKED", lu, grund: `formulaire Kfz-Kosten : ${lu.formular.grund}` };
      lu.speichern = await formularSpeichern(page);
      if (!lu.speichern.ok) return { statut: "BLOCKED", lu, grund: lu.speichern.grund };
      lu.formular_geschlossen = await formularGeschlossen(page);
      if (!lu.formular_geschlossen) {
        lu.toasts = await toastsHolen(page).catch(() => []);
        lu.formular_entwaffnet = await formularAbbrechen(page);
        return { statut: "BLOCKED", lu,
          grund: "la position temoin n a pas pu etre posee : le formulaire est TOUJOURS ouvert apres "
            + "« Speichern », donc la porte a refuse"
            + (lu.toasts.length ? ` — toast : ${lu.toasts.map((t) => t.text).join(" | ")}` : " sans un mot")
            + ". Le formulaire a ete referme sans rien enregistrer, et ce geste n efface jamais une "
            + "position trouvee dans le monde" };
      }
      const gefunden = await zeileAbwarten(page, marke, (z) => hatBetrag(z.betrag, BETRAG_LOESCH), 45);
      zeile = gefunden.zeile;
      lu.temoin = zeile;
      lu.temoin_gewartet_s = gefunden.gewartet_s;
      if (!zeile) {
        lu.toasts = await toastsHolen(page).catch(() => []);
        return { statut: "BLOCKED", lu,
          grund: `la position temoin « ${marke} » ne s est pas posee : sans objet a moi, ce geste ne peut `
            + "PAS s exercer, et il n effacera jamais une position trouvee dans le monde"
            + (lu.toasts.length ? ` — toast : ${lu.toasts.map((t) => t.text).join(" | ")}` : "") };
      }
    } else {
      lu.temoin = zeile;
    }

    lu.kopf_vorher = await kostenKopf(page);
    const gesamtVorher = betragZahl(lu.kopf_vorher.gesamt);

    // ---- 2. Le 🗑, DANS la ligne temoin ----
    const klick = await zeileKnopf(page, marke, "🗑");
    lu.klick = klick;
    if (!klick.ok) return { statut: klick.anzahl ? "BLOCKED" : "FAIL", lu, grund: klick.grund };

    // ---- 3. La boite : on la LIT avant de la confirmer ----
    let box = null;
    for (let i = 0; i < 40 && !box; i++) { box = await frageLesen(page); if (!box) await warten(300); }
    lu.box = box;
    if (!box) {
      return { statut: "FAIL", lu,
        grund: "« 🗑 » a ete clique sur la ligne temoin et AUCUNE boite de confirmation ne s est ouverte : "
          + "une position de cout partirait donc sur un simple clic" };
    }
    // LA FICHE EXIGE QUATRE CHOSES DE CETTE BOITE — « art, vehicule, montant
    // et date » — plus ses deux phrases de consequence. Les quatre etaient
    // CALCULEES puis jetees : seuls le bloc de consequence et le montant
    // arretaient le geste. Elles arretent toutes, desormais, et la boite est
    // ANNULEE avant chaque refus : rien n est efface quand la boite ment.
    // `text` de `frage()` vaut `<art> · <kennzeichen ou —> · <montant> [· <date>]`
    // (FuhrparkBereich.jsx#loeschen) : on le lit segment par segment, jamais
    // par un mot traduit.
    const teile = nn(box.text).split("·").map((s) => nn(s));
    const nenntBetrag = hatBetrag(box.ganz, BETRAG_LOESCH);
    const datumTeil = teile.length > 3 ? teile[teile.length - 1] : "";
    const datum = datumsPruefung(datumTeil, TAG);
    const kzZeile = zeile.fahrzeug.includes("🚗")
      ? kennzeichenAusLabel(zeile.fahrzeug.replace(/^🚗\s*/, "")) : null;
    const fzTeil = teile[1] || "";
    const nenntFahrzeug = kzZeile ? fzTeil.includes(kzZeile) : (fzTeil === "—" || !!fzTeil);
    lu.box_nennt = { art: teile[0] || null, fahrzeug_teil: fzTeil || null, kennzeichen_zeile: kzZeile,
      betrag: nenntBetrag, datum: datum.stimmt, datum_zahlen: datum.zahlen, fahrzeug: nenntFahrzeug,
      gefahr: box.gefahr, ic: box.ic, details: box.details };
    if (!box.details) {
      await frageAbbrechen(page);
      return { statut: "FAIL", lu,
        grund: "la boite de suppression ne porte AUCUN bloc de consequence (.frage-det) : la fiche exige "
          + "« Der Betrag zählt danach in keiner Kfz-Kosten-Summe mehr mit » et « unwiderruflich ». "
          + "Rien n a ete efface" };
    }
    if (!box.gefahr) {
      await frageAbbrechen(page);
      return { statut: "FAIL", lu,
        grund: `la boite de suppression n est PAS marquee comme destructrice : sa pastille « .antrag-ic » `
          + `dit « ${box.ic || "(rien)"} » au lieu de « 🗑 » (Bestaetigen.jsx l.74-75 : « 🗑 » sur fond rouge `
          + "quand `gefahr`, « ? » sur fond bleu sinon). Une position de cout partirait derriere un bouton "
          + "de simple question. Rien n a ete efface" };
    }
    if (!nenntBetrag) {
      await frageAbbrechen(page);
      return { statut: "FAIL", lu,
        grund: `la boite de suppression ne nomme PAS le montant (${BETRAG_LOESCH.toFixed(2).replace(".", ",")} € `
          + `absent de « ${box.ganz.slice(0, 200)} ») : la fiche exige qu elle nomme art, vehicule, montant et date. `
          + "Rien n a ete efface" };
    }
    if (!nenntFahrzeug) {
      await frageAbbrechen(page);
      return { statut: "FAIL", lu,
        grund: `la boite de suppression ne nomme PAS le vehicule : son deuxieme segment dit `
          + `« ${fzTeil || "(rien)"} » alors que la ligne du tableau porte « ${zeile.fahrzeug} ». `
          + "Rien n a ete efface" };
    }
    const zeileHatDatum = !!nn(zeile.datum) && nn(zeile.datum) !== "—";
    if (zeileHatDatum && !datumTeil) {
      await frageAbbrechen(page);
      return { statut: "FAIL", lu,
        grund: `la boite de suppression ne nomme AUCUNE date (« ${box.text} ») alors que la ligne du tableau `
          + `est datee du « ${zeile.datum} » : la fiche exige qu elle nomme art, vehicule, montant ET date. `
          + "Rien n a ete efface" };
    }
    if (datum.stimmt === false) {
      await frageAbbrechen(page);
      return { statut: "FAIL", lu,
        grund: `la boite de suppression nomme une date qui n est pas celle de la position : son dernier `
          + `segment dit « ${datumTeil} » (nombres ${datum.zahlen.join(", ")}) et la position `
          + `est au ${TAG}. Rien n a ete efface` };
    }
    if (datumTeil && datum.stimmt === null) {
      lu.box_datum_unlesbar = `le dernier segment de la boite (« ${datumTeil} ») ne porte pas trois nombres : `
        + "la date n y est pas mesurable dans la langue de ce compte. Releve, non tranche";
    }

    // LE MOTIF OBLIGATOIRE (23.09) — et ce qu on en fait.
    // `loeschen` de KfzKostenTab (FuhrparkBereich.jsx l.1889) passe desormais
    // `eingabe { label:"Grund (Pflicht)", pflicht:true }` et transmet le texte
    // a `kfzKostenLoeschen({ id, grund })`. Tant qu il est vide, `frei`
    // (Bestaetigen.jsx l.47) tient `.btn-prim` FERME. On MESURE ce bord — il
    // ne tranche pas, la boite d avant la bascule n a pas ce champ — puis on
    // ecrit la marque du lot : la suppression se reconnaitra ensuite a son
    // motif, dans le Verlauf comme sur la carte.
    lu.pflichtfeld = box.eingabe
      ? { da: true, label: box.eingabe.label, mehrzeilig: box.eingabe.mehrzeilig,
        ok_gesperrt_leer: box.okGesperrt, titel: box.okTitel,
        wort: box.wort ? box.wort.platzhalter : null }
      : { da: false, hinweis: "cette boite ne demande aucun motif (ecran d avant le 23.09)" };
    if (box.eingabe && box.okGesperrt === false) {
      lu.warnung_pflicht = "la boite de suppression porte un motif annonce obligatoire et son bouton "
        + "est POURTANT deja ouvert alors que le champ est vide : un motif que l on peut sauter n en "
        + "est pas un (n°19). Releve, non tranche — la position temoin appartient a ce lot";
    }
    const grundText = `${marke} · fuhrpark-kfzkosten-loeschen · ${TAG}`;
    lu.grund_text = grundText;

    const bestaetigt = await frageBestaetigen(page, grundText);
    lu.bestaetigt = bestaetigt;
    if (!bestaetigt.ok) return { statut: "FAIL", lu, grund: bestaetigt.grund };

    // ---- 4. LA RELECTURE : l absence de la ligne, et la baisse du total ----
    const weg = await zeileVerschwindenAbwarten(page, marke, 45);
    lu.verschwunden = weg;
    lu.toasts = await toastsHolen(page).catch(() => []);
    if (!weg.weg) {
      return { statut: "FAIL", lu,
        grund: `la boite a ete confirmee et la position « ${marke} » est TOUJOURS au tableau 45 s apres`
          + (lu.toasts.length ? ` — toast : ${lu.toasts.map((t) => t.text).join(" | ")}` : "") };
    }
    lu.kopf_nachher = await kostenKopf(page);
    const gesamtNachher = betragZahl(lu.kopf_nachher.gesamt);
    const erwartet = gesamtVorher == null ? null : gesamtVorher - BETRAG_LOESCH;
    // §7.17 — LE TOTAL EST MESURE, IL NE TRANCHE PAS, et c est le contraire
    // qui se faisait ici. « Gesamt » est la somme de TOUT le ledger
    // (`kfzKostenSumme(fp.kfzKosten)`) : un agregat que ce lot ne possede pas.
    // Une autre voie (JOSAN_V10_VOIES=3), un autre lot ou un humain au pupitre
    // qui pose 96,30 € ou plus entre les deux lectures faisait rendre FAIL a
    // une suppression parfaitement prouvee par ses deux preuves solides — la
    // disparition de la ligne marquee, et son absence apres rechargement.
    lu.gesamt = { vorher: lu.kopf_vorher.gesamt, nachher: lu.kopf_nachher.gesamt,
      erwartet: erwartet == null ? null : Number(erwartet.toFixed(2)),
      stimmt: erwartet != null && gesamtNachher != null && Math.abs(gesamtNachher - erwartet) < 0.005 };
    if (lu.gesamt.erwartet != null && !lu.gesamt.stimmt) {
      lu.gesamt.hinweis = `le total « Gesamt » est passe de ${lu.kopf_vorher.gesamt} a `
        + `${lu.kopf_nachher.gesamt} au lieu des ${lu.gesamt.erwartet} attendus. Ce n est PAS un verdict : `
        + "ce total additionne tout le ledger, et une ecriture concurrente entre les deux lectures suffit a "
        + "l expliquer. La preuve de la suppression est la disparition de la ligne marquee, puis son "
        + "absence apres rechargement";
    }

    // Le serveur, pas seulement React.
    const neu = await neuLaden(page);
    lu.neu_geladen = { ok: neu.ok, schreibungen: neu.schreibungen };
    if (neu.ok) {
      const wieder = await zumKosten(page, o);
      lu.navigation_relecture = wieder.ok;
      if (wieder.ok) {
        const nach = await kostenZeilen(page, marke);
        lu.zeilen_nach_neuladen = nach ? nach.treffer.length : null;
        if (nach && nach.treffer.length) {
          return { statut: "FAIL", lu,
            grund: "la position avait disparu de l ecran et elle est REVENUE apres rechargement : "
              + "la suppression n a pas ete gardee par le serveur" };
        }
      }
    }
    lu.relecture_grenze = "la trace `kfz_kosten_geloescht` que la fiche nomme n est PAS relisible sous ce "
      + "profil : « verlauf » n est pas dans DISPO_ALLOW.fuhrpark (src/lib/roles.js l.241). Le « ce que voit "
      + "l autre cote » de la fiche (Verwaltung, Statistiker) l est encore moins : ce sont d autres profils. "
      + "Ce qui est prouve ici : la boite nomme art, vehicule, montant et date, elle est marquee « 🗑 », la "
      + "ligne disparait, et elle ne revient pas apres rechargement.";
    return { statut: "PASS", lu };
  },

  // ----------------------------------------------------------
  //  S119 · (cote Mitarbeiter) Mein Fahrzeug › ⚠ Panne melden
  //
  //  LA FICHE : « un chauffeur constate une panne sur le vehicule qui LUI est
  //  affecte […] Avant : un vehicule doit lui etre affecte
  //  (fp.fahrzeuge.find(f => f.mitarbeiterId === me.id)) ; description
  //  obligatoire. […] Bords : sans vehicule affecte, le Mitarbeiter ne voit
  //  que « Fahrzeug anfragen », pas « Panne melden ». »
  //
  //  CE GESTE N AJOUTE QUE. `panneMelden` cree un Ereignis neuf
  //  (`panneStatus:"gemeldet"`) et une cloche a `dispo:fuhrpark` : il ne defait
  //  rien, il ne touche a aucune Schicht, a aucun cout, a aucune attribution.
  //  Il est donc joue en entier.
  //
  //  LES DEUX BORDS SONT MESURES, PAS SUPPOSES : sans vehicule attribue, la
  //  section ne doit offrir QUE « 🙋 » ; et la boite doit garder son bouton
  //  FERME tant que la description est vide (`eingabe.pflicht`).
  //
  //  LA LIMITE DE RELECTURE EST DITE. Aucun ecran de la coquille du salarie ne
  //  porte la liste de ses Ereignisse, et la cloche de la panne part a
  //  `dispo:fuhrpark`, jamais a `ma:<id>`.
  //
  //  ET CE QUI NE COMPTE PAS COMME PREUVE, PARCE QUE CE N EN EST PAS UNE : la
  //  fermeture de la boite. `FrageHost.jsx#antworten` demonte la boite AVANT
  //  de resoudre la promesse, et `panneMelden` n appelle la porte qu apres —
  //  elle se referme donc aussi bien sur un succes que sur un refus. Ce
  //  commentaire affirmait le contraire ; il etait faux.
  //  La preuve disponible ici est donc : le toast de succes (emis a la ligne
  //  suivant le `await` de la porte) a ete capte APRES que la boite a toasts a
  //  ete VIDEE juste avant la confirmation, aucun toast d erreur n est venu, et
  //  la file d ecriture est retombee a zero. La carte que le Fuhrpark voit de
  //  l autre cote est instruite par le lot 3.
  // ----------------------------------------------------------
  "fuhrpark-panne-melden-ma": async (page, o, g) => {
    const lu = { anker: "fuhrpark-panne-melden-ma", stempel: STEMPEL };
    const schale = await schaleLesen(page);
    lu.schale = schale;
    if (!schale.mitarbeiter) {
      return { statut: "BLOCKED", lu, grund: fehlendeMaSchale(schale, "fuhrpark-panne-melden-ma") };
    }
    if (schale.nurLesen) {
      return { statut: "BLOCKED", lu,
        grund: "la coquille est ouverte en « Nur-Ansicht » (`.ma-nurlesen`) : un Administrator regarde "
          + "l app avec les yeux du salarie, et tout bouton de MEIN FAHRZEUG y est `disabled` "
          + "(MA_ANSICHT_SPERRWORT). Rejouer sous la vraie session d un Mitarbeiter" };
    }
    await toastsHorchen(page);
    const reiter = await maReiter(page, "profil");
    lu.reiter_profil = reiter;
    if (!reiter.ok) return { statut: "BLOCKED", lu, grund: `onglet Profil hors d atteinte : ${reiter.grund}` };

    const sektion = await maFahrzeugAbwarten(page);
    lu.mein_fahrzeug = sektion;
    if (!sektion.sektion) {
      return { statut: "BLOCKED", lu,
        grund: "la section « MEIN FAHRZEUG » (pictogramme 🚗) n est pas rendue sur l onglet Profil" };
    }
    // Le chargement AVANT la lecture : « aucun vehicule » lu sous le squelette
    // serait un faux rouge, et le BLOCKED qui suit s appuie dessus.
    if (sektion.laedt || sektion.abgelaufen) {
      return { statut: "BLOCKED", lu, grund: ladeGrund(sektion) };
    }
    if (!sektion.hat_fahrzeug) {
      // Le BORD que la fiche annonce, mesure au lieu d etre suppose.
      const nurAnfrage = sektion.knoepfe.every((k) => !k.text.includes("⚠"));
      lu.bord_ohne_fahrzeug = { nur_anfrage: nurAnfrage, knoepfe: sektion.knoepfe.map((k) => k.text) };
      return { statut: "BLOCKED", lu,
        grund: "aucun vehicule n est attribue a ce compte : la fiche exige « un vehicule doit lui etre affecte » "
          + `et l ecran se comporte comme elle le dit (« ⚠ Panne melden » ${nurAnfrage ? "est bien absent" : "est POURTANT la"}). `
          + `Cette ancre se joue sous ${SPIELER_FUER["fuhrpark-panne-melden-ma"]}, APRES le semoir SAAT `
          + "fuhrpark:fp-pruefwagen-uebergabe (lot fuhrpark-2) qui lui remet « BE-FP1 A » par un proces-verbal "
          + "(be-lauf.mjs, UMSPIELER.fuhrpark) : son registre SAAT-BE-fuhrpark.jsonl dit s il a ete joue" };
    }

    const klick = await maFahrzeugKnopf(page, "⚠");
    lu.klick = klick;
    if (!klick.ok) return { statut: klick.gesperrt ? "BLOCKED" : "FAIL", lu, grund: klick.grund };

    let box = null;
    for (let i = 0; i < 40 && !box; i++) { box = await frageLesen(page); if (!box) await warten(300); }
    lu.box = box;
    if (!box) {
      return { statut: "FAIL", lu,
        grund: "« ⚠ Panne melden » a ete clique et aucune boite « .frage-box » ne s est ouverte : "
          + "la description obligatoire ne peut donc pas etre saisie" };
    }
    if (!box.eingabe) {
      return { statut: "FAIL", lu,
        grund: "la boite de la panne n offre AUCUNE saisie libre (.frage-voll) alors que la fiche exige "
          + "une description obligatoire multi-lignes" };
    }
    // LE BORD : le bouton doit etre FERME tant que rien n est ecrit.
    lu.pflicht_bord = { ok_gesperrt_leer: box.okGesperrt, titel: box.okTitel };
    if (box.okGesperrt === false) {
      lu.warnung_pflicht = "la boite accepte d etre confirmee alors que la description est vide";
    }
    // ----------------------------------------------------------
    //  LA BOITE DOIT NOMMER LA VOITURE ENTIERE — ET C EST UN VERDICT.
    //
    //  CE QUI ETAIT ECRIT ICI NE JUGEAIT RIEN. Cette ligne posait un booleen
    //  dans le registre et AUCUN chemin ne s y arretait : elle a donc laisse
    //  passer, tour apres tour, une boite qui ne nommait que la PLAQUE. Son
    //  commentaire annoncait meme le defaut sans le voir — « elle recoit
    //  `kennzeichen · modell` » — alors que `modell` n existe NULLE PART dans
    //  le modele du vehicule (fuhrpark/repository.js, l objet `felder` :
    //  kennzeichen, name, typ, verbrauch, tuevBis, status, notiz, adac,
    //  adacNummer, adacBis). Le ternaire d App.jsx rendait donc toujours la
    //  chaine vide, EN SILENCE : c est le garde-fou qui cache le manque, et le
    //  registre du tour rouge le montre tel quel — carte « 🚗 BE-FP1 A ·
    //  BE-FP1 Pruefwagen », boite « BE-FP1 A ». Une mesure qu on releve sans
    //  jamais la juger est un banc vert qui ne prouve pas le fait.
    //
    //  LE SOLL EST LU SUR L ECRAN, JAMAIS ECRIT ICI. Le nom exige est celui
    //  que LA CARTE affiche a cet instant (`titel`, apres le point median) :
    //  un vehicule sans nom n a rien a exiger de plus que sa plaque, et la
    //  maison ne nomme une voiture que d UNE facon — `kennzeichen · name`
    //  (fuhrpark/repository.js#meldeZuordnung). On mesure sur `.frage-t`
    //  (`box.text`), la cellule meme que `frage({text})` remplit, et non sur
    //  tout le corps de la boite : la plaque y figure aussi dans la
    //  description que NOUS venons d ecrire, et lire `ganz` serait se relire.
    //
    //  ET C EST L HOMME QUI EN A BESOIN : celui qui signale une panne engage
    //  une reparation sur SA voiture ; cette cellule est le seul endroit ou
    //  elle lui est renommee avant qu il confirme.
    //
    //  UN ROUGE ICI SE LIT « LE PAQUET SERVI EST ANTERIEUR AU CORRECTIF » :
    //  l ecran doit porter `fz.name`. Le motif ci-dessous le dit avec les deux
    //  chaines, pour qu il ne se confonde jamais avec un silence de la porte.
    // ----------------------------------------------------------
    const nameAufDerKarte = sektion.titel && sektion.titel.includes("·")
      ? nn(sektion.titel.replace(/^🚗\s*/, "").split("·").slice(1).join("·"))
      : null;
    lu.box_nennt_fahrzeug = {
      karte: sektion.titel,
      kennzeichen: sektion.kennzeichen,
      name_auf_der_karte: nameAufDerKarte,
      box_text: box.text,
      nennt_kennzeichen: !!(sektion.kennzeichen && nn(box.text).includes(sektion.kennzeichen)),
      // `null` = la carte elle-meme ne porte pas de nom : il n y a rien a exiger.
      nennt_name: nameAufDerKarte ? nn(box.text).includes(nameAufDerKarte) : null,
    };
    if (!lu.box_nennt_fahrzeug.nennt_kennzeichen || lu.box_nennt_fahrzeug.nennt_name === false) {
      const fehlt = [
        lu.box_nennt_fahrzeug.nennt_kennzeichen ? null : `la plaque « ${sektion.kennzeichen} »`,
        lu.box_nennt_fahrzeug.nennt_name === false ? `le nom « ${nameAufDerKarte} »` : null,
      ].filter(Boolean).join(" ni ");
      return { statut: "FAIL", lu,
        grund: `la boite de la panne ne nomme pas la voiture que la carte annonce : la carte dit `
          + `« ${sektion.titel} », et la cellule « .frage-t » de la boite ne porte ${fehlt} `
          + `(elle dit « ${nn(box.text) || "— rien du tout —"} »). L homme confirme donc une `
          + "reparation sur une voiture a moitie nommee. Si la moitie qui manque est le NOM, le "
          + "paquet servi bat encore son titre sur `fz.modell` (App.jsx, MaFahrzeugPanel#panneMelden) "
          + "— un champ absent du modele du Fuhrpark, dont le ternaire rend la chaine vide sans rien "
          + "dire : deployer le correctif `fz.name` avant de rejouer" };
    }

    const text = `${MARKE_MA} ${STEMPEL} — Getriebe schlägt beim Anfahren, Werkstatt noch nicht verständigt.`;
    lu.text = text;
    const gefuellt = await frageFuellen(page, text);
    if (!gefuellt.ok) return { statut: "FAIL", lu, grund: gefuellt.grund };
    await warten(400);
    lu.box_nach_eingabe = await frageLesen(page);
    if (lu.box_nach_eingabe && lu.box_nach_eingabe.okGesperrt) {
      return { statut: "FAIL", lu,
        grund: `la description a ete saisie et le bouton « ${lu.box_nach_eingabe.okLabel} » reste FERME`
          + gesperrterKnopfGrund(lu.box_nach_eingabe) };
    }

    // LA BOITE A TOASTS EST VIDEE ICI, JUSTE AVANT LE CLIC DECISIF.
    // `toastsHorchen` ne reinitialise PAS `window.__rzToasts` quand l ecoute
    // est deja armee (`if (window.__rzToastsAn) return true`), et
    // `be-montieren.mjs` joue toutes les ancres du profil sur UNE seule page,
    // sans rechargement entre elles : un « ✓ » reste de l ancre precedente
    // valait confirmation de la panne, un « err » reste valait refus. Ce qui
    // suit ne compte donc QUE ce qui arrive apres ce point.
    await toastsHorchen(page);
    lu.toasts_vorher_geleert = await toastsHolen(page).catch(() => []);

    // La description est deja ecrite : `frageBestaetigen` ne la reecrit pas
    // (il ne remplit que ce qui est VIDE), mais il comblerait un champ apparu
    // entre-temps plutot que de buter dessus.
    const bestaetigt = await frageBestaetigen(page, text);
    lu.bestaetigt = bestaetigt;
    if (!bestaetigt.ok) return { statut: "FAIL", lu, grund: bestaetigt.grund };

    // L EFFET, ET LUI SEUL : LA REPONSE DE LA PORTE.
    //
    //  CE QUI NE PROUVE RIEN, ET QUI ETAIT ECRIT ICI COMME UNE PREUVE : la
    //  fermeture de la boite. `FrageHost.jsx#antworten` fait
    //  `setListe(l => l.slice(1))` PUIS `aktuelle.aufloesen(...)` — la boite
    //  est demontee AVANT meme que la promesse soit resolue, et
    //  `panneMelden` (App.jsx l.13887-13897) n appelle `fp.panneMelden` qu
    //  APRES. Une boite `frage()` refermee ne dit donc rien de la porte. (La
    //  boite « Fahrzeug anfragen » de l ancre voisine, elle, est un vrai
    //  temoin : `setAnfrage(null)` est bien derriere le `await`.)
    //  Le toast de succes, lui, est emis a la ligne suivant ce meme `await`,
    //  et un refus emet un toast « err ».
    //
    // ----------------------------------------------------------
    //  24.09.2026 — POURQUOI CETTE ANCRE-LA, ET ELLE SEULE, LISAIT TROP TOT.
    //
    //  La phrase ci-dessus etait juste, et c est elle qui a fait le trou :
    //  toutes les AUTRES boites de ce lot se referment DERRIERE le `await` de
    //  leur porte, si bien que l attente de leur fermeture (24 s pour
    //  « Fahrzeug anfragen ») paye deja la chaine d ecritures, et les dix
    //  secondes de toast qui suivent ne sont qu un supplement. Ici la boite
    //  `frage()` est demontee AVANT la resolution : elle ne fait gagner AUCUNE
    //  seconde, et tout le budget de la reponse tenait dans ces dix secondes.
    //  Mesure du tour 6c (13:09:59Z, sous m02) : bouton ouvert, boite remplie,
    //  boite refermee, `toasts: []` — et l ancre a conclu « l app n a rien
    //  dit » au bout de 10 s.
    //
    //  OR DERRIERE CE TOAST IL Y A UNE CHAINE, ET ELLE EST LONGUE SOUS CHARGE.
    //  `panneMelden` (fuhrpark/repository.js l.1268-1308) enchaine, dans la
    //  file serielle de `state:fuhrpark` : sGet(state:fuhrpark) → la garde du
    //  mois (`monatsWache`, une lecture de l abschluss) → sSet(state:fuhrpark)
    //  → la cloche `dispo:fuhrpark`, ATTENDUE (l.1289-1298), qui relit et
    //  reecrit TOUTE la liste `state:notifv2` de l entreprise derriere sa
    //  propre file `kvSendeKette` (notifications/repository.js l.782-848) et y
    //  pose SA ligne de Verlauf → puis `spure` (l.1299-1304), une SECONDE
    //  relecture-reecriture complete de `state:eventlog`. Trois clefs que
    //  toutes les voies du balayage se disputent, chacune en file serielle,
    //  avec dix reprises par collision (storage.js). La maison avait deja
    //  mesure et ecrit cette lecon pour le geste JUMEAU du salarie — « ⚠
    //  Problem melden » du logement, meme `frage()` a motif obligatoire, meme
    //  coquille (be/mitarbeiter-4.mjs l.1520 « ⑦ ») : « le second tour
    //  attendait 25 s et a accuse l app de silence ».
    //
    //  ON ATTEND DONC LA REPONSE, PUIS LA FILE, PUIS ENCORE UN PEU — et un
    //  silence qui survit a tout cela, ecritures retombees a zero, est alors
    //  un vrai refus muet de l app, nomme AVEC SES CHIFFRES (« un refus exige
    //  son motif », 09.08).
    //
    //  ET UN TOAST QUELCONQUE NE VAUT PLUS CONFIRMATION. La boucle d avant
    //  rendait au PREMIER toast venu : un avis de sentinelle tombe dans la
    //  fenetre aurait valu « la panne est passee ». Seule la REPONSE de la
    //  porte ferme l attente — un refus (`err` / `warn`), ou le « ✓ » que le
    //  CODE prefixe lui-meme (App.jsx l.14109) et qu aucune des cinq langues
    //  ne traduit : c est exactement ce que lit le lot du Mitarbeiter, et
    //  c est ce que l ancre voisine a relu en turc (« ✓ Araç talebi
    //  gönderildi … »).
    // ----------------------------------------------------------
    const istRefus = (t) => (t.typ || "").includes("err") || (t.typ || "").includes("warn");
    const istErfolg = (t) => String(t.text || "").startsWith("✓");
    const istAntwort = (t) => istRefus(t) || istErfolg(t);
    const t0 = Date.now();
    let toasts = [];
    /** Ramasse ce que la guette a vu depuis le dernier passage (elle VIDE sa
     *  boite a chaque lecture : on cumule, on ne remplace jamais). */
    const sammeln = async () => {
      toasts = toasts.concat(await toastsHolen(page).catch(() => []));
      return toasts.some(istAntwort);
    };
    for (let i = 0; i < 150 && !(await sammeln()); i++) await warten(400);   // ① 60 s
    let schreibungenNachDerGeste = null;
    if (!toasts.some(istAntwort)) {
      // ② La page ECRIT-ELLE ENCORE ? Tant qu elle ecrit, la reponse peut
      //   venir ; ce n est pas un delai devine, c est le fait qu on attend.
      schreibungenNachDerGeste = await schreibungenAbwarten(page, 240);
      for (let i = 0; i < 50 && !(await sammeln()); i++) await warten(400);  // ③ 20 s
    }
    lu.toasts = toasts;
    lu.toast_nach_s = Math.round((Date.now() - t0) / 1000);
    lu.schreibungen_nach_der_geste = schreibungenNachDerGeste;
    const fehlerToast = toasts.find(istRefus);
    if (fehlerToast) {
      return { statut: "FAIL", lu,
        grund: `la porte a refuse la panne : « ${fehlerToast.text} » (toast ${fehlerToast.typ})` };
    }
    const erfolgToast = toasts.find(istErfolg);
    if (!erfolgToast) {
      return { statut: "FAIL", lu,
        grund: `la boite s est refermee et l app n a rien dit en ${lu.toast_nach_s} s : ni le « ✓ » `
          + "que `panneMelden` emet quand la porte a rendu la main (App.jsx l.14109), ni le toast "
          + "d erreur qu elle emet quand la porte a jete (l.14110). Or la fermeture d une boite "
          + "`frage()` ne prouve rien (elle est demontee avant que la promesse soit resolue) : rien "
          + "ne permet d affirmer que l Ereignis a ete ecrit"
          + (schreibungenNachDerGeste
            ? ` ; ecritures en vol a la fin de l attente : ${schreibungenNachDerGeste.ok
              ? "aucune (retombees a zero)"
              : `${schreibungenNachDerGeste.inFlight} encore en vol apres ${schreibungenNachDerGeste.sekunden} s`}`
            : "")
          + ` ; toasts lus entre-temps : ${JSON.stringify(toasts).slice(0, 220) || "aucun"}` };
    }
    lu.antwort_toast = erfolgToast;

    // Le serveur : la file d ecriture doit etre retombee a zero, et la page
    // rechargee doit revenir sans perdre la session ni le vehicule.
    //
    //  L ORDRE DES DEUX GARDES COMPTE. Ils etaient tous deux sous `neu.ok`, et
    //  `neuLaden` releve TOUJOURS `schreibungen` (avant le reload) mais rend
    //  `ok:false` quand aucune coquille ne revient : le seul controle serveur
    //  que cette ancre possede sautait donc exactement quand la page etait en
    //  difficulte, et l ancre concluait PASS.
    const neu = await neuLaden(page);
    lu.neu_geladen = { ok: neu.ok, schreibungen: neu.schreibungen };
    if (neu.schreibungen && neu.schreibungen.ok === false) {
      return { statut: "FAIL", lu,
        grund: `des ecritures etaient encore en vol ${neu.schreibungen.sekunden} s apres le geste `
          + `(${neu.schreibungen.inFlight} en attente) : la panne n est peut-etre pas arrivee au serveur` };
    }
    if (!neu.ok) return { statut: "FAIL", lu, grund: neu.grund };
    await maReiter(page, "profil");
    lu.mein_fahrzeug_nachher = await maFahrzeugAbwarten(page);
    lu.relecture_grenze = "aucun ecran de la coquille du Mitarbeiter ne relit un Ereignis pose : ni liste, "
      + "ni statut, ni cloche (panneMelden notifie `dispo:fuhrpark`, jamais `ma:<id>`). La carte du cycle "
      + "Panne se relit sous le profil fuhrpark, ecran « Ereignisse » (lot 3).";
    return { statut: "PASS", lu };
  },

  // ----------------------------------------------------------
  //  S119 · (cote Mitarbeiter) Mein Fahrzeug › 🙋 Fahrzeug anfragen
  //
  //  LA FICHE : « un Mitarbeiter sans vehicule affecte a besoin d une
  //  voiture. Avant : motif obligatoire […] Porte fahrzeugAnfrageStellen
  //  ({maId, maName, grund}) → status:"offen". Trace :
  //  fahrzeug_anfrage_gestellt. Cloche a dispo:fuhrpark […] Bords : sans
  //  motif : « Grund ist Pflicht ». »
  //
  //  LE BORD SE MESURE A L ECRAN, ET AVANT LE GESTE. Depuis K036/S46 cette
  //  boite n est plus un `frage()` : c est une modale a elle (App.jsx
  //  l.13949-13982) avec un select de vehicule FACULTATIF dont la premiere
  //  option est le vide, et un motif obligatoire. Le bouton d envoi est ferme
  //  tant que le motif est vide — c est exactement le bord « Grund ist
  //  Pflicht », et on le lit avant d ecrire quoi que ce soit.
  //
  //  CE GESTE N AJOUTE QUE : une demande `offen` de plus, au nom du compte
  //  connecte. Elle ne retire rien a personne, et c est elle que l ancre
  //  « ✓ Beantworten » du lot 2 sait refermer.
  // ----------------------------------------------------------
  "fuhrpark-anfrage-ma": async (page, o, g) => {
    const lu = { anker: "fuhrpark-anfrage-ma", stempel: STEMPEL };
    const schale = await schaleLesen(page);
    lu.schale = schale;
    if (!schale.mitarbeiter) {
      return { statut: "BLOCKED", lu, grund: fehlendeMaSchale(schale, "fuhrpark-anfrage-ma") };
    }
    if (schale.nurLesen) {
      return { statut: "BLOCKED", lu,
        grund: "la coquille est ouverte en « Nur-Ansicht » (`.ma-nurlesen`) : les boutons de MEIN FAHRZEUG "
          + "y sont `disabled` (MA_ANSICHT_SPERRWORT). Rejouer sous la vraie session d un Mitarbeiter" };
    }
    await toastsHorchen(page);
    const reiter = await maReiter(page, "profil");
    lu.reiter_profil = reiter;
    if (!reiter.ok) return { statut: "BLOCKED", lu, grund: `onglet Profil hors d atteinte : ${reiter.grund}` };

    const sektion = await maFahrzeugAbwarten(page);
    lu.mein_fahrzeug = sektion;
    if (!sektion.sektion) {
      return { statut: "BLOCKED", lu,
        grund: "la section « MEIN FAHRZEUG » (pictogramme 🚗) n est pas rendue sur l onglet Profil" };
    }
    if (sektion.laedt || sektion.abgelaufen) {
      return { statut: "BLOCKED", lu, grund: ladeGrund(sektion) };
    }

    const auf = await anfrageBoxOeffnen(page);
    lu.oeffnen = auf;
    if (!auf.ok) return { statut: auf.klick && auf.klick.gesperrt ? "BLOCKED" : "FAIL", lu, grund: auf.grund };
    lu.box_leer = auf.box;

    // ---- LE BORD « Grund ist Pflicht », lu AVANT d ecrire ----
    lu.pflicht_bord = {
      ok_gesperrt_leer: auf.box.ok ? auf.box.ok.aus : null,
      titel: auf.box.ok ? auf.box.ok.titel : null,
      select_da: auf.box.select_da,
      erste_option_leer: auf.box.erste_option_leer,
      fahrzeuge_in_der_liste: auf.box.optionen.length,
    };
    if (auf.box.ok && auf.box.ok.aus === false) {
      lu.warnung_pflicht = "le bouton d envoi est OUVERT alors que le motif est vide : le bord "
        + "« Grund ist Pflicht » ne tiendrait plus qu a la porte";
    }
    if (!auf.box.select_da) {
      lu.warnung_select = "la boite n offre pas le select « ma-anfrage-fz » : la demande ne peut plus "
        + "nommer le vehicule qu elle vise (K036 / S46)";
    }

    // ---- Le geste ----
    // Le vehicule est FACULTATIF. On nomme celui du salarie quand il en tient
    // un (« Ersatz dafür », le cas meme de S46) ; sinon on laisse le vide,
    // qui est la premiere option et la valeur par defaut.
    if (sektion.hat_fahrzeug && sektion.kennzeichen) {
      if (auf.box.form === "hauswahl") {
        // Audit lot 1 : la plaque se cherche dans le LIBELLE de l option
        // (« <plaque> · <nom> · <modell> », App.jsx l.19798).
        const r = await waehlen(page, null, "#ma-anfrage-fz", [sektion.kennzeichen], { marke: "ma-anfrage-fz" });
        lu.fahrzeug_gewaehlt = r.ok ? { ok: true, text: r.text, art: r.art } : { ok: false, grund: r.grund };
        lu.fahrzeug_gewaehlt_text = r.ok ? r.text : null;
      } else {
        const opt = auf.box.optionen.find((x) => x.wert && x.text.includes(sektion.kennzeichen));
        if (opt) {
          lu.fahrzeug_gewaehlt = await anfrageFahrzeugSetzen(page, opt.wert);
          lu.fahrzeug_gewaehlt_text = opt.text;
        }
      }
    }
    const grund = `${MARKE_MA} ${STEMPEL} — Ersatzfahrzeug für die Fahrt zur Baustelle, `
      + "Montag bis Freitag, Werkstatttermin läuft.";
    lu.grund = grund;
    const gesetzt = await anfrageGrundSetzen(page, grund);
    if (!gesetzt.ok) return { statut: "FAIL", lu, grund: gesetzt.grund };
    await warten(500);
    lu.box_gefuellt = await anfrageBoxLesen(page);
    if (lu.box_gefuellt && lu.box_gefuellt.ok && lu.box_gefuellt.ok.aus) {
      return { statut: "FAIL", lu,
        grund: `le motif a ete saisi et le bouton « ${lu.box_gefuellt.ok.text} » reste FERME : `
          + (lu.box_gefuellt.ok.titel || "sans motif affiche") };
    }

    // La boite a toasts est videe juste avant le clic decisif : `toastsHorchen`
    // ne reinitialise pas `window.__rzToasts` quand l ecoute est deja armee, et
    // toutes les ancres du profil jouent sur la MEME page.
    await toastsHorchen(page);
    lu.toasts_vorher_geleert = await toastsHolen(page).catch(() => []);

    const senden = await anfrageSenden(page);
    lu.senden = senden;
    if (!senden.ok) return { statut: "FAIL", lu, grund: senden.grund };

    // L EFFET : `setAnfrage(null)` n est appele qu APRES le `await` de la
    // porte ; un refus laisse la boite OUVERTE (busy:false) avec son toast.
    let zu = false;
    for (let i = 0; i < 80; i++) {
      const b = await anfrageBoxLesen(page);
      if (!b) { zu = true; break; }
      await warten(300);
    }
    lu.box_geschlossen = zu;
    let toasts = [];
    for (let i = 0; i < 25; i++) {
      toasts = toasts.concat(await toastsHolen(page).catch(() => []));
      if (toasts.length) break;
      await warten(400);
    }
    lu.toasts = toasts;
    const fehlerToast = toasts.find((t) => (t.typ || "").includes("err"));
    if (!zu) {
      await anfrageBoxAbbrechen(page).catch(() => false);
      return { statut: "FAIL", lu,
        grund: "la boite « Fahrzeug anfragen » est restee ouverte 24 s apres l envoi"
          + (fehlerToast ? ` — la porte a refuse : « ${fehlerToast.text} »` : " et rien n a ete dit") };
    }
    if (fehlerToast) {
      return { statut: "FAIL", lu, grund: `la porte a refuse la demande : « ${fehlerToast.text} »` };
    }
    if (!toasts.length) {
      return { statut: "FAIL", lu,
        grund: "la boite s est refermee et l app n a rien dit : ni confirmation ni refus" };
    }

    // LES DEUX GARDES SONT SEPARES, ET DANS CET ORDRE. Ils etaient tous deux
    // sous `neu.ok` : quand la page ne revenait pas — c est-a-dire quand on
    // savait le MOINS de choses — le seul controle serveur de cette ancre
    // sautait, et elle concluait PASS.
    const neu = await neuLaden(page);
    lu.neu_geladen = { ok: neu.ok, schreibungen: neu.schreibungen };
    if (neu.schreibungen && neu.schreibungen.ok === false) {
      return { statut: "FAIL", lu,
        grund: `des ecritures etaient encore en vol ${neu.schreibungen.sekunden} s apres l envoi `
          + `(${neu.schreibungen.inFlight} en attente) : la demande n est peut-etre pas arrivee au serveur` };
    }
    if (!neu.ok) return { statut: "FAIL", lu, grund: neu.grund };
    lu.relecture_grenze = "aucun ecran de la coquille du Mitarbeiter ne relit une Fahrzeug-Anfrage envoyee : "
      + "la cloche part a `dispo:fuhrpark` (ziel fzprotokoll) et rien ne revient a `ma:<id>` avant la reponse. "
      + "La carte se relit sous le profil fuhrpark, ecran « Übergabe-Protokolle », section "
      + "« FAHRZEUG-ANFRAGEN DER MITARBEITER » (lot 2).";
    return { statut: "PASS", lu };
  },

  // ----------------------------------------------------------
  //  S119 · (cote Mitarbeiter) QR self-service › Übernahme / Rückgabe sans
  //  Manager.
  //
  //  LA FICHE : « Scan du QR → ?fz=<id> → cote MA, ouvre directement l onglet
  //  Profil et FahrzeugProtokollSheet en mode selbst, maVorgabe = l identite
  //  du scanneur. Memes champs et memes gardes que la signature cote Manager,
  //  MAIS sans rolle […] Une fois signe → protokollAnlegen({…,
  //  selbstAbholung:true}). […] Bords : QR scanne pour un vehicule
  //  introuvable : toast « Fahrzeug nicht gefunden » ; le bouton de signature
  //  reste grise tant que le TÜV est expire ou que le permis n est pas
  //  fahrbereit. »
  //
  //  ------------------------------------------------------------
  //  CE QUE CE GESTE REFUSE DE FAIRE, ET C EST LE COEUR DE L AFFAIRE.
  //
  //  DEUX GESTES DEFONT UNE ATTRIBUTION, PAS UN SEUL.
  //   ① Signer une Rückgabe LIBERE le vehicule (`mitarbeiterId → null`,
  //     repository.js l.1066).
  //   ② Signer une ÜBERNAHME sur une voiture deja prise la RETIRE a son
  //     conducteur : `protokollAnlegen` n a de ce cote-la que la serrure du
  //     TÜV et celle du permis — aucune garde de DETENTEUR (la clause Q58 ne
  //     protege que la Rückgabe) — et la ligne `fahrzeuge: …mitarbeiterId:
  //     p.maId…` ecrase l attribution pendant que `zuordnungenAktualisiert`
  //     referme la periode de l ancien conducteur.
  //  Ce second geste n etait garde par rien : le seul filtre etait la plaque
  //  du monde VT2609, qui ne dit pas qui tient la voiture.
  //
  //  Sur une des huit voitures du monde VT2609, ce serait defaire une
  //  attribution de la campagne — et rien, dans la coquille du salarie, ne
  //  permettrait de la rendre : l Übernahme y est fermee des que le permis
  //  n est pas `fahrbereit`, et le monde ne seme aucun permis. Le geste ne
  //  touche donc QU a un vehicule que le bloc BE a fabrique lui-meme (plaque
  //  « BE- »), DONT LA FICHE DIT QU IL EST LIBRE — `startArt === "uebernahme"`
  //  (le segment pre-choisi, l.26) et un dernier vermerk « ↩ Rückgabe » dans
  //  `.fz-prot-kmvor` — et dont elle ecrit le plancher du compteur. Sans ces
  //  trois faits LUS, il rend BLOCKED en les nommant. Puis il rend l etat de
  //  depart :
  //   · le scanneur tient deja ce vehicule → Rückgabe, puis Übernahme (il le
  //     reprend) ;
  //   · il n en tient aucun → Übernahme, puis Rückgabe (il le rend).
  //  Dans les deux cas les DEUX moities de la fonction sont jouees, et le parc
  //  finit comme il a commence.
  //
  //  ET L ORDRE DES DEUX MOITIES N EST PAS INDIFFERENT. Avant de RENDRE une
  //  voiture, on lit le segment Übernahme : si son bouton est ferme (TÜV
  //  expire, permis manquant), la reprendre serait impossible et le geste
  //  s arrete AVANT d avoir rien defait. C est ce controle qui rend ce lot sur
  //  ce point.
  //  ------------------------------------------------------------
  // ----------------------------------------------------------
  "fuhrpark-qr-selfservice-ma": async (page, o, g) => {
    const lu = { anker: "fuhrpark-qr-selfservice-ma", stempel: STEMPEL, welt_kennzeichen: WELT_KENNZEICHEN };
    const schale = await schaleLesen(page);
    lu.schale = schale;
    if (!schale.mitarbeiter) {
      return { statut: "BLOCKED", lu, grund: fehlendeMaSchale(schale, "fuhrpark-qr-selfservice-ma") };
    }
    if (schale.nurLesen) {
      return { statut: "BLOCKED", lu,
        grund: "la coquille est ouverte en « Nur-Ansicht » (`.ma-nurlesen`) : le scan n ouvre meme pas la "
          + "fiche (`if(!fzDeepId||fp.laedt||nurLesen)return`, App.jsx l.13879). Rejouer sous la vraie "
          + "session d un Mitarbeiter" };
    }
    await toastsHorchen(page);
    const reiter = await maReiter(page, "profil");
    lu.reiter_profil = reiter;
    if (!reiter.ok) return { statut: "BLOCKED", lu, grund: `onglet Profil hors d atteinte : ${reiter.grund}` };

    const sektion = await maFahrzeugAbwarten(page);
    lu.mein_fahrzeug_vorher = sektion;
    if (!sektion.sektion) {
      return { statut: "BLOCKED", lu,
        grund: "la section « MEIN FAHRZEUG » (pictogramme 🚗) n est pas rendue sur l onglet Profil" };
    }
    // TOUT ce geste repose sur `meins` : la carte doit avoir FINI de charger
    // avant qu on decide si le scanneur tient une voiture ou non.
    if (sektion.laedt || sektion.abgelaufen) {
      return { statut: "BLOCKED", lu, grund: ladeGrund(sektion) };
    }

    // ---- 1. LES IDENTIFIANTS DES VEHICULES, lus a l ECRAN ----
    // Le seul endroit de la coquille du salarie qui porte la liste des
    // vehicules AVEC leur id est le select de la boite « 🙋 » (option value =
    // f.id). On l ouvre, on lit, on ANNULE : aucune demande n est envoyee.
    const auf = await anfrageBoxOeffnen(page);
    lu.fahrzeugliste = auf.ok ? { anzahl: auf.box.optionen.length, optionen: auf.box.optionen.slice(0, 20) } : null;
    if (!auf.ok) {
      return { statut: "BLOCKED", lu, klick: auf.klick,
        grund: `la liste des vehicules n est pas lisible : ${auf.grund}. Sans elle, l identifiant du `
          + "QR (`?fz=<id>`) ne peut pas etre connu depuis l ecran du salarie" };
    }
    // AUDIT DU 08.10.2026 (lot 1) : la liste est une JosanWahl, et la VALEUR
    // de ses options (f.id) n existe plus dans le DOM (clause 459). L id du QR
    // ne se lit donc plus a l ecran du salarie : le geste ne devine pas, il
    // sort BLOCKED en nommant la dette de l app (BEFUNDE-AUDIT-1).
    if (auf.box.form === "hauswahl") {
      await anfrageBoxAbbrechen(page);
      return { statut: "BLOCKED", lu,
        grund: "la liste des vehicules de la boite « Fahrzeug anfragen » est une JosanWahl (App.jsx l.19790) : ses "
          + "options ne portent que leur libelle, la valeur f.id que le QR exige (`?fz=<id>`) n est plus lisible dans le "
          + "DOM depuis la clause 459. Dette de l app, nommee dans BEFUNDE-AUDIT-1 : que l option de JosanWahl porte sa "
          + "valeur (`data-wert`) rendrait ce geste jouable" };
    }
    const optionen = auf.box.optionen.filter((x) => x.wert);
    await anfrageBoxAbbrechen(page);
    await warten(600);
    lu.box_abgebrochen = !(await anfrageBoxLesen(page));

    // ---- 2. LE BORD « Fahrzeug nicht gefunden », joue en premier ----
    // Il ne touche a rien et prouve que le deep-link est bien branche.
    const erfunden = `vt2609-be-fp4-kein-fahrzeug-${STEMPEL}`;
    const scanLeer = await qrScannen(page, o, erfunden, { sheetErwartet: false, sekunden: 25 });
    let toastsLeer = [];
    for (let i = 0; i < 20; i++) {
      toastsLeer = toastsLeer.concat(await toastsHolen(page).catch(() => []));
      if (toastsLeer.length) break;
      await warten(500);
    }
    lu.bord_unbekanntes_fahrzeug = {
      gescannt: erfunden, sheet: scanLeer.sheet, toasts: toastsLeer,
      fehler_toast: toastsLeer.some((t) => (t.typ || "").includes("err")),
    };
    if (scanLeer.sheet) {
      return { statut: "FAIL", lu,
        grund: `le QR d un vehicule inexistant (« ${erfunden} ») a OUVERT une fiche de proces-verbal : `
          + "la fiche promet un toast « Fahrzeug nicht gefunden » et aucune fiche" };
    }

    // ---- 3. LE VEHICULE DU GESTE ----
    const meins = sektion.hat_fahrzeug ? sektion.kennzeichen : null;
    lu.meins = meins;
    if (meins && istWeltFahrzeug(meins)) {
      return { statut: "BLOCKED", lu,
        grund: `ce compte tient « ${meins} », une des huit voitures du monde VT2609 : signer sa Rückgabe `
          + "par le QR la retirerait a l homme que la campagne a mis dessus, et aucune porte de la coquille "
          + "du salarie ne permettrait de la lui rendre (l Übernahme y est fermee sans permis `fahrbereit`). "
          + "Ce geste ne defait pas un objet trouve dans le monde. Rejouer avec --spieler "
          + `${SPIELER_FUER["fuhrpark-qr-selfservice-ma"]}, le conducteur du lot 1 (fahrerWaehlen : aucun vehicule du monde, `
          + "un Führerschein pose par le lot), a qui le semoir fp-pruefwagen-uebergabe (lot 2) remet « BE-FP1 A »" };
    }

    let ziel = null;
    if (meins) {
      ziel = optionen.find((x) => x.text.includes(meins)) || null;
      lu.weg = "rueckgabe-dann-uebernahme";
    } else {
      // SEULES les plaques que le bloc BE a lui-meme fabriquees (« BE-… »,
      // lot 1). Le repli « n importe quelle plaque hors des huit du sol » qui
      // vivait ici ouvrait le geste sur TOUT le parc de staging : la plaque ne
      // dit pas qui tient la voiture, et `protokollAnlegen` n a AUCUNE garde
      // de detenteur sur l Übernahme — elle ecrase `mitarbeiterId` sans un
      // mot et referme la periode de l ancien conducteur. Une voiture prise a
      // un tiers ne lui serait rendue par aucune porte de la coquille du
      // salarie. On ne signe donc que sur ce que ce bloc a cree.
      const beEigene = optionen.filter((x) => {
        const kz = nn(x.text.split("·")[0]);
        return kz && !istWeltFahrzeug(kz) && kz.startsWith("BE-");
      });
      lu.be_kandidaten = beEigene.map((x) => nn(x.text.split("·")[0]));
      ziel = beEigene[0] || null;
      lu.weg = "uebernahme-dann-rueckgabe";
    }
    lu.ziel = ziel;
    if (!ziel) {
      return { statut: "BLOCKED", lu,
        grund: "aucun vehicule fabrique par le bloc BE (plaque « BE-… ») dans la liste du salarie : ce geste "
          + "signe un proces-verbal, et il ne le signe que sur une voiture que ce bloc a lui-meme creee. "
          + `Les huit du sol VT2609 (${WELT_KENNZEICHEN.join(", ")}) sont exclues, et le reste du parc de `
          + "staging aussi : rien a l ecran du salarie ne dit qui tient ces voitures-la. Jouer d abord "
          + "`be-lauf.mjs --profil fuhrpark --anker fuhrpark-fahrzeug-anlegen`, qui cree « BE-FP1 A »" };
    }
    const kennzeichen = nn(ziel.text.split("·")[0]);
    lu.kennzeichen = kennzeichen;

    // ---- 4. LE SCAN ----
    const scan = await qrScannen(page, o, ziel.wert);
    lu.scan = scan;
    if (!scan.ok) return { statut: "FAIL", lu, grund: scan.grund };
    let sheet = await sheetLesen(page);
    lu.sheet_beim_scan = sheet;
    lu.selbstbedienung = selbstBedienung(sheet, kennzeichen);
    if (!lu.selbstbedienung.ohne_ma_feld) {
      return { statut: "FAIL", lu,
        grund: "la fiche ouverte par le QR porte un champ « Mitarbeiter » a taper : le mode self-service "
          + "doit recevoir `maVorgabe` (l identite du scanneur) et ne jamais laisser choisir le signataire "
          + "(App.jsx l.13985, FahrzeugProtokollSheet l.113)" };
    }
    if (!lu.selbstbedienung.titel_traegt_kennzeichen) {
      return { statut: "FAIL", lu,
        grund: `la fiche ouverte par le QR ne porte pas la plaque du vehicule scanne : son titre dit `
          + `« ${sheet.titel} », et le QR visait « ${kennzeichen} »` };
    }

    // ---- 4 bis. L ETAT DE DEPART DU VEHICULE, LU AVANT TOUT SEGMENT ----
    //
    //  CE QUE LA FICHE DIT SANS QU ON LE LUI DEMANDE. `FahrzeugProtokollSheet`
    //  calcule `startArt = letzte && letzte.art === "uebernahme" ? "rueckgabe"
    //  : "uebernahme"` (l.26) et `.fz-prot-kmvor` ecrit le dernier releve avec
    //  son sens : « ➡ Übernahme » ou « ↩ Rückgabe ». Le segment pre-choisi et
    //  cette ligne disent donc, ENSEMBLE, si la voiture est dans une main.
    //
    //  POURQUOI C EST LE GARDE LE PLUS IMPORTANT DE L ANCRE. Une Übernahme
    //  signee sur une voiture DEJA prise la RETIRE a son conducteur :
    //  `protokollAnlegen` n a aucune garde de detenteur de ce cote-la (seules
    //  la serrure TÜV et celle du permis y pesent ; la clause Q58 ne protege
    //  que la Rückgabe), la ligne `fahrzeuge: …mitarbeiterId: p.maId…` ecrase
    //  l attribution et `zuordnungenAktualisiert` referme la periode de l
    //  ancien conducteur. La seconde moitie du geste la libere ensuite : l
    //  homme a perdu sa voiture pour de bon. Ce lot ne defait pas ce qu il n a
    //  pas fabrique : ici, il refuse et il le NOMME.
    const startUebernahme = !!(sheet && sheet.seg && sheet.seg[0] && sheet.seg[0].gewaehlt);
    const letzterVermerk = nn(sheet && sheet.km_plancher);
    lu.ausgangslage = { start_segment_uebernahme: startUebernahme, letzter_vermerk: letzterVermerk || null,
      hat_plancher: !!letzterVermerk };
    if (!meins) {
      if (!letzterVermerk) {
        return { statut: "BLOCKED", lu,
          grund: `« ${kennzeichen} » ne porte AUCUN proces-verbal anterieur (la fiche n ecrit pas sa ligne `
            + "`.fz-prot-kmvor`). Deux choses manquent alors d un coup : le plancher du compteur, qu il "
            + "faudrait inventer — et un nombre invente devient le plancher de tous les releves suivants — "
            + "et la preuve que la voiture n est dans la main de personne (une attribution posee par le "
            + "Fuhrpark sans proces-verbal ne se lit nulle part sur l ecran du salarie). Il manque un "
            + "PREMIER proces-verbal portant le releve, pose sous le profil fuhrpark : c est le semoir SAAT "
            + "fuhrpark:fp-pruefwagen-uebergabe (lot fuhrpark-2), joue par le conducteur juste avant ce rejeu "
            + `sous ${SPIELER_FUER["fuhrpark-qr-selfservice-ma"]} (be-lauf.mjs, UMSPIELER.fuhrpark)` };
      }
      if (!startUebernahme || letzterVermerk.includes("➡")) {
        return { statut: "BLOCKED", lu,
          grund: `« ${kennzeichen} » est DANS UNE MAIN : la fiche s ouvre sur la Rückgabe et son dernier `
            + `vermerk dit « ${letzterVermerk} ». Signer l Übernahme la retirerait a son conducteur — `
            + "`protokollAnlegen` ecrase `mitarbeiterId` sans poser de question de ce cote-la — et aucune "
            + "porte de la coquille du salarie ne permettrait de la lui rendre. Ce geste ne defait pas une "
            + "attribution trouvee dans le monde. Rejouer quand cette voiture est libre, ou apres qu un "
            + "autre vehicule « BE-… » a ete fabrique par le lot 1" };
      }
    }

    // ---- 5. LES DEUX SERRURES DE L ÜBERNAHME, LUES AVANT TOUT ----
    // C est ce controle qui interdit de rendre une voiture qu on ne pourrait
    // pas reprendre.
    const segU = await sheetSegment(page, 0);
    lu.segment_uebernahme = segU;
    if (!segU.ok) return { statut: "FAIL", lu, grund: segU.grund };
    await warten(600);
    const sheetU = await sheetLesen(page);
    lu.uebernahme_serrures = sheetU ? {
      okrows: sheetU.okrows, knopf: sheetU.knopf,
      // La fiche dit l ordre : le TÜV a l entree (S44), le permis juste apres
      // (S48). Les deux lignes sont des `.okrow` ; la premiere qui alerte est
      // celle qui commande.
      tuev_zuerst: sheetU.okrows.length ? sheetU.okrows[0].text.includes("⛔") : null,
      permis_zeile: (sheetU.okrows.find((r) => r.text.includes("🪪")) || {}).text || null,
    } : null;
    if (!sheetU || !sheetU.knopf) return { statut: "FAIL", lu, grund: "la fiche ne porte pas son bouton contraignant" };
    if (sheetU.knopf.aus) {
      // On n a RIEN touche : le refus est lu, il est nomme, et le parc reste
      // exactement comme il etait.
      await page.evaluate(() => {
        const m = document.querySelector(".modal.ma-mat-sheet");
        const b = m ? m.querySelector(".m-x") : null;
        if (b) b.click();
      });
      return { statut: "BLOCKED", lu,
        grund: `le bouton de l Übernahme est ferme sur « ${kennzeichen} » : ${sheetU.knopf.titel || "sans motif affiche"}. `
          + "Le geste s arrete ICI et ne signe aucune Rückgabe : rendre une voiture qu on ne pourrait pas "
          + "reprendre la laisserait sans conducteur. Il manque un permis `fahrbereit` pour ce compte "
          + "(lot 1, ancre `fuhrpark-fuehrerschein-datenbank`) ou un TÜV valide sur ce vehicule" };
    }

    // ---- 6. LA PREMIERE MOITIE ----
    const ersteArt = meins ? "rueckgabe" : "uebernahme";
    const zweiteArt = meins ? "uebernahme" : "rueckgabe";
    lu.erste = await protokollSchreiben(page, {
      art: ersteArt, kmPlus: 7,
      notiz: `${MARKE_MA} ${STEMPEL} — QR-Selbstbedienung, ${ersteArt}, Fahrzeug sauber, Warnweste vorhanden`,
    });
    if (!lu.erste.ok) {
      return { statut: lu.erste.gesperrt ? "BLOCKED" : "FAIL", lu,
        grund: `${ersteArt} par le QR : ${lu.erste.grund}` };
    }

    // LA RELECTURE de la premiere moitie, APRES rechargement : la carte
    // « MEIN FAHRZEUG » du salarie est le seul ecran qui redit qui tient la
    // voiture, et c est le serveur qui la remplit.
    const neu1 = await neuLaden(page);
    lu.neu_geladen_1 = { ok: neu1.ok, schreibungen: neu1.schreibungen };
    if (!neu1.ok) return { statut: "FAIL", lu, grund: neu1.grund };
    await maReiter(page, "profil");
    const nach1 = await maFahrzeugAbwarten(page);
    lu.mein_fahrzeug_nach_1 = nach1;
    if (nach1.laedt || nach1.abgelaufen) {
      return { statut: "FAIL", lu,
        grund: `${ladeGrund(nach1)}. La ${ersteArt} est POSEE et « ${kennzeichen} » ne peut pas etre relu : `
          + "le pupitre doit verifier lui-meme dans quelle main est la voiture" };
    }
    const halt1 = nach1.hat_fahrzeug && nach1.kennzeichen === kennzeichen;
    const erwartet1 = ersteArt === "uebernahme";
    if (halt1 !== erwartet1) {
      return { statut: "FAIL", lu,
        grund: `apres la ${ersteArt} signee par le QR, la carte « MEIN FAHRZEUG » dit `
          + `${halt1 ? `« ${nach1.kennzeichen} » est chez lui` : "aucun vehicule"}, `
          + `alors qu on attend ${erwartet1 ? "la voiture dans sa main" : "la voiture rendue"}` };
    }

    // ---- 7. LA SECONDE MOITIE : le parc est rendu tel qu on l a pris ----
    const scan2 = await qrScannen(page, o, ziel.wert);
    lu.scan_2 = scan2;
    if (!scan2.ok) {
      return { statut: "FAIL", lu,
        grund: `le second scan n ouvre pas la fiche : ${scan2.grund}. L etat du parc n a PAS ete rendu `
          + `(« ${kennzeichen} » est ${halt1 ? "dans la main du scanneur" : "libre"}) — le pupitre doit le savoir` };
    }
    lu.zweite = await protokollSchreiben(page, {
      art: zweiteArt, kmPlus: 9,
      notiz: `${MARKE_MA} ${STEMPEL} — QR-Selbstbedienung, ${zweiteArt}, Zustand unverändert`,
    });
    if (!lu.zweite.ok) {
      return { statut: "FAIL", lu,
        grund: `${zweiteArt} par le QR : ${lu.zweite.grund}. ATTENTION : la premiere moitie est posee, `
          + `« ${kennzeichen} » reste ${halt1 ? "dans la main du scanneur" : "libre"}` };
    }

    const neu2 = await neuLaden(page);
    lu.neu_geladen_2 = { ok: neu2.ok, schreibungen: neu2.schreibungen };
    if (!neu2.ok) return { statut: "FAIL", lu, grund: neu2.grund };
    await maReiter(page, "profil");
    const nach2 = await maFahrzeugAbwarten(page);
    lu.mein_fahrzeug_nach_2 = nach2;
    if (nach2.laedt || nach2.abgelaufen) {
      return { statut: "FAIL", lu,
        grund: `${ladeGrund(nach2)}. Les DEUX moities sont posees et l etat final de « ${kennzeichen} » `
          + "n a pas pu etre relu" };
    }
    const halt2 = nach2.hat_fahrzeug && nach2.kennzeichen === kennzeichen;
    const erwartet2 = zweiteArt === "uebernahme";
    if (halt2 !== erwartet2) {
      return { statut: "FAIL", lu,
        grund: `apres la ${zweiteArt} signee par le QR, la carte « MEIN FAHRZEUG » dit `
          + `${halt2 ? `« ${nach2.kennzeichen} » est chez lui` : "aucun vehicule"}, `
          + `alors qu on attend ${erwartet2 ? "la voiture dans sa main" : "la voiture rendue"}` };
    }
    // Le parc est-il revenu a son etat de depart ?
    lu.parc_wie_vorher = (!!sektion.hat_fahrzeug === !!nach2.hat_fahrzeug)
      && (sektion.kennzeichen || null) === (nach2.kennzeichen || null);
    lu.relecture_grenze = "la marque « QR » (chip orange) et la cloche « — Protokoll prüfen » se relisent "
      + "sous le profil fuhrpark, ecran « Übergabe-Protokolle » (ProtokollListe l.1099) : elles sont hors "
      + "d atteinte sous le compte du salarie, qui n a que sa carte « MEIN FAHRZEUG ».";
    return { statut: "PASS", lu };
  },
};

// ============================================================
//  24.09.2026 — LA FICHE DU PROCES-VERBAL, PRETEE AU LOT fuhrpark-2 : ses
//  deux ancres (S113 signer, S114 revoquer) et ses deux semoirs
//  (fp-pruefwagen-uebergabe / -rueckgabe) signent sur « BE-FP1 A » avec les
//  MEMES gestes que ce lot (segment, champs vises par leur type, signature au
//  pointeur mesuree face a la fenetre, bouton jamais force). Un seul code.
// ============================================================
export { sheetLesen, sheetSegment, sheetFelder, kmPlancher, unterschreiben, protokollSchreiben, SPIELER_FUER };
