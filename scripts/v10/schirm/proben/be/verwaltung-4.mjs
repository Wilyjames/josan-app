// ============================================================
//  BLOC BE · verwaltung · lot 4 — 5 fonction(s) du document.
//
//  Chaque cle de GESTE est une ANCRE du document d Abbildung. La fonction
//  joue cette fonction-la a l ecran, RELIT ce qu elle vient de poser, et
//  rend { statut, lu, grund } : PASS seulement quand l ecran redit le fait,
//  FAIL quand il le contredit, BLOCKED quand l ecran n offre pas le geste.
//
//   S89  verwaltung-psa-bestellung-loeschen-retour  PSA & Kleidung › 🗑 entfernen et ↩ wiederherstellen la Bestellung
//   S90  verwaltung-datencenter-pruefen  Datencenter › « Dokument prüfen » — Bearbeitungsstand & Notiz
//   S90  verwaltung-datencenter-anfordern  Datencenter › « 📨 Dokument anfordern » — réclamer la pièce à celui qui l'a
//   S90  verwaltung-bestaetigungen  Bestätigungen › « WER HAT FÜR WEN BESTÄTIGT » — Personalakte, lecture seule
//   S91  verwaltung-unterkunft-vertrag  Unterkunft › contrats & paiements — co-écriture
// ============================================================
//
//  CE QUE CE LOT A DECIDE, ET POURQUOI. (Revu le 17.09.2026, revue BE 2-3 :
//  cinq constats destructifs, deux faux verts, deux faux rouges, quatre
//  fragilites. Ce qui suit dit ce que le code fait MAINTENANT.)
//
//  ① ON NE TOUCHE JAMAIS A UNE PIECE DU MONDE. La campagne VT2609 vit dans ce
//     staging ; une recette a le droit de defaire CE QU ELLE A FABRIQUE, sous
//     une marque qui n appartient qu a elle, et rien d autre. Quand la
//     precondition ne peut pas se fabriquer sans toucher au monde, le geste
//     rend BLOCKED en nommant ce qui manque. Un BLOCKED honnete vaut mieux
//     qu un vert paye par une donnee detruite.
//     · S89 (PSA) cree SA commande, statut « offen », montant 0,00 €, sans
//       livraison : elle n ecrit ni stock ni Kostenposition. Avant d en creer
//       une, elle cherche celle d un lauf precedent — dans la corbeille
//       d abord, puis dans la liste — et la reprend : un rejeu ne fabrique
//       jamais une seconde commande. Sa DATE se choisit dans un mois OUVERT
//       (voir ⑦) : c est la date, et elle seule, qui decide des trois portes.
//     · S90 (pruefen) ne joue QUE sur une piece qui porte la marque de la
//       recette dans son nom. Le 3e tour avait elargi le geste a « une piece
//       du monde que l ecran montre vierge » ; la relecture du 23.09 l a
//       ramene, parce que cette vacuite n est PAS lisible a l ecran (⑧) et
//       que la remise en etat y ecrit des donnees NEUVES. Sans piece de la
//       recette : BLOCKED, en nommant ce que la precondition exigerait.
//       Cet ecran ne sait pas deposer de piece (DatencenterView ne rend que
//       👁, 🔍, ✎ et 🗑) : la semence vient d ailleurs, elle est nommee.
//     · S90 (anfordern) ne reclame QUE ce que la fiche dit de reclamer : une
//       piece dont la validite est passee ou proche (`gueltigBis`, lue en
//       JJ.MM.AAAA dans la boite) — parce que la cloche qui part porte un
//       TITRE ECRIT EN DUR, « Dokument läuft ab — bitte neues Dokument
//       hochladen » (chercher ce titre dans datencenter/repository.js). Sur un papier valide
//       jusqu en 2027, cette phrase est fausse, et rien ne l efface. Pour ne
//       plus chercher a l aveugle, la recette lit la liste que la maison tient
//       deja : l onglet « ⏳ N abgelaufen » de la section PRÜFUNG
//       (chercher `abgelaufen` dans DokumentPruefung, le plus anciennement echu d abord),
//       puis la barre de recherche du centre pour amener la ligne.
//     · S91 (Unterkunft) ne pose un contrat que la ou elle peut en COPIER un :
//       une maison qui porte deja un contrat actif couvrant le jour. Elle en
//       copie le MONTANT (Miete = le total lu, Nebenkosten et Kaution a 0,
//       donc la meme somme), LE DEBUT (`von`) ET LE TERME (`bis`), et pose une
//       Kuendigungsfrist de 0 jour pour ne fabriquer aucune pastille
//       « ✂ kündbar bis ». Elu ou non par `vertragAktivAm`, il rend donc le
//       meme euro, le meme debut et la meme fin d engagement que l autorite
//       qu il double — c est `vertragsZeitraum` qui lit les deux dates, et le
//       `von` manquait jusqu au 23.09.
//
//  ② UN STATUT SE LIT DANS SA PASTILLE, UN ETAT DE PIECE DANS SON `<select>`.
//     Le Bearbeitungsstand du Datencenter n est pas un mot dans une phrase :
//     c est la valeur du `<select>` de la colonne « Stand » (DatencenterView,
//     chercher `value={d.bearbStatus || "neu"}`) et la ligne `[data-testid="stand-notiz-<id>"]` juste dessous. Et
//     quand il faut la valeur EXACTE d une note — un texte libre multi-ligne —
//     on la lit dans le champ de la boite (`dialog.notiz`, la `value` brute),
//     jamais dans la ligne : `innerText` normalise ecrase les retours a la
//     ligne et reposerait la note d un collegue MUTILEE.
//     De meme pour le Vertrag : `.wchip.green` / `.wchip.slate` sur la carte,
//     et la classe `.uk-karte-dim` que la clotûre ajoute.
//
//  ③ LA LANGUE DE L ECRAN N EST PAS UNE PRISE. Les comptes de la campagne
//     peuvent rendre une autre langue (Wortlaut n°208). Chaque prise de ce lot
//     est donc soit un `data-testid` (`pruefen-`, `pruef-status`,
//     `pruef-notiz`, `pruef-speichern`, `pruef-anfordern-`, `pruef-gueltig`,
//     `stand-notiz-`, `bestaetigungen-ma`, `bestaetigungen-vertreten`,
//     `psa-bestellung-zurueck-`),
//     soit une CLASSE (`.frage-box`, `.uk-karte`, `.kf-chip`, `.wchip`,
//     `.dz-leiste`), soit un PICTOGRAMME d en-tete de section (`.sec-n` :
//     🛒 pour les Bestellungen, 🗄 pour le Datencenter, ✍ pour les
//     Bestaetigungen, 📄 pour les Vertraege), soit l INDEX d un onglet dont
//     l ordre est fixe dans le composant. Les libelles lus sont portes dans
//     `lu` : ils racontent, ils ne tranchent pas. Un choix dans un `<select>`
//     se fait par la VALEUR quand l ecran la porte, sinon par l EGALITE
//     STRICTE du nom — jamais par inclusion, qui elit un homonyme.
//     Et une ECRITURE se cantonne a sa section : sur l ecran PSA le
//     formulaire d ARTICLE porte les memes prises que celui des Bestellungen
//     et se rend AVANT lui, donc `feldSetzen`/`selectSetzen` recoivent le
//     pictogramme de la section ou ils ont le droit d ecrire.
//
//  ④ CE QUE CE LOT LAISSE AU MONDE, ET CE QU IL REND.
//     · S89 laisse UNE Bestellung « offen » a 0,00 €, nommee VT2609 BE, qui
//       ne devient jamais un cout (seule `psaBestellungLiefern` ecrit une
//       Kostenposition). C est l etat final que la fiche decrit : « la
//       commande revient a l identique ».
//       CE QUI RESTE HORS DE SA MAIN : une commande d un lauf PASSE, datee
//       d un mois qui a ete clos DEPUIS, ne revient plus du Papierkorb — la
//       porte du retour le refuse et ce profil n a pas le droit `abschluss`
//       (roles.js, chercher `abschluss: { label: "Monatsabschluss"` : master, chefin, lohn). La recette la NOMME, dit qui
//       la delivre et par quel geste, et joue son cycle sur une commande d un
//       mois ouvert au lieu de s arreter. Voir ⑦.
//     · S90 (pruefen) ne touche qu une piece de la recette, repose l etat ET
//       la note d origine lus dans la boite, RELIT les deux, et rend FAIL si
//       la remise en etat n aboutit pas — jamais PASS. Le chemin qui sort AVANT
//       la remise en etat (l ecran qui ne redit pas le cran) la tente quand
//       meme, et NOMME la piece restee sale avec le geste qui la nettoie.
//     · S90 (anfordern) laisse une cloche chez le Mitarbeiter et une ligne au
//       Verlauf : c est le fait meme de la fonction, il est en ajout seul, et
//       il ne part que sur une piece dont l echeance le justifie.
//       L id de la cloche est deterministe (`unterlage-angefordert:<dokId>`),
//       un rejeu n en fait donc pas deux.
//     · S91 termine son Vertrag aussitot apres l avoir relu : « Beendet » le
//       sort de `vertragAktivAm` ET de `vertragsZeitraum` (unterkunft/logic.js),
//       donc la maison retrouve exactement l autorite d avant. Entre la
//       creation et la clotûre il n existe AUCUN chemin qui rende la main :
//       la clotûre est retentee jusqu a trois fois, et son echec sort en FAIL
//       avec, en tete du rapport, le contrat reste actif. Meme reste actif, il
//       dit le meme euro et le meme terme que le contrat qu il double — c est
//       la raison de la copie, pas une consolation. La regle 13 du module
//       interdit de supprimer un contrat ; celui-ci reste documente.
//     · S90 (bestaetigungen) n ecrit rien du tout : la fiche le dit, l ecran
//       est en lecture seule. Et l absence de vacation confirmee pour les
//       quinze hommes du cahier est une PRECONDITION MANQUANTE (BLOCKED), pas
//       un defaut de l ecran (FAIL) : la fiche ne promet de ligne pour
//       personne.
//
//  ⑤ CE QUE CE COMPTE NE PEUT PAS RELIRE, ET QU ON N INVENTE PAS.
//     `DISPO_ALLOW.verwaltung` (src/lib/roles.js, chercher `DISPO_ALLOW`) ne porte NI `verlauf`,
//     NI les ecrans du Mitarbeiter : la trace n°158 et la cloche
//     « ma:<maId> » de « Dokument anfordern » existent, mais aucune porte de
//     cette session ne les montre. La preuve d ecran de cette fonction est
//     donc celle que l ecran offre vraiment : le toast de la boite (qui
//     distingue « envoye » d un refus silencieux de la porte,
//     DokumentPruefDialog, chercher `if (!r) { ` puis `setNotiz(grund)`) ET la note que le dialogue REMET dans son
//     champ apres un envoi reussi — cette ligne-la n est atteinte que si la
//     porte a rendu une Meldung. Ce qui reste hors de portee est nomme dans
//     `lu.nicht_lesbar`.
//
//  ⑥ UN REFUS SE LIT QUAND IL EST A L ECRAN. Un toast part a la seconde qui
//     suit le clic et disparait bien avant la fin d une attente de 45 s :
//     le chercher APRES, c est ne jamais le voir, et rendre FAIL (« l ecran ne
//     redit rien ») la ou la verite est BLOCKED (« la porte a refuse »).
//     `faktOderRefus` releve donc les toasts A CHAQUE TOUR, en meme temps
//     qu il cherche le fait, et sort des que l un des deux parait.
//
//  ⑦ LE MOIS EST UNE LECTURE, PAS UNE DEVINETTE (corrige le 17.09, 3e tour).
//     Ce qui etait ecrit ici hier — « ce compte n a PAS l ecran Monatsabschluss
//     a son menu » — etait FAUX, et c est cette phrase qui laissait S89
//     injouable. `monat` est dans STATS_BASE (chercher `STATS_BASE` dans roles.js), et
//     `DISPO_ALLOW.verwaltung` (roles.js, chercher `DISPO_ALLOW`) etale STATS_BASE : les quatorze profils
//     ont l ecran. MonatView y monte `MonatsAbschluss` en `nurZustand`
//     (App.jsx, chercher `nurZustand`) parce que, dit le composant, « l etat d un mois est
//     deja un fait de bureau » ; seuls les BOUTONS sont sous
//     `rechteDienst.darf("abschluss", …)`. La recette LIT donc les mois clos,
//     sans rien ecrire, par DEUX prises de forme et non de langue :
//     le `title` du `span.mp-l` (la clef du mois affiche, « 2026-10 »,
//     App.jsx, chercher `className="mp-l"`) et le `title` du `div.hint` qui nomme les AUTRES mois
//     clos (`andereGeschlossen.join(" · ")`, MonatsAbschluss, chercher `andereGeschlossen`).
//     Les TROIS portes du geste S89 se decident sur la meme date — la
//     creation (chercher `await monatsWache(b && b.datum)` dans verwaltung/repository.js), le retrait et le
//     retour (chercher les trois `monatsWache(` de verwaltung/repository.js) appellent toutes `monatsWache`. La recette date donc sa
//     commande dans un mois ouvert. Et si la lecture manque, la CREATION
//     elle-meme est la sonde : elle refuse AVANT d ecrire quoi que ce soit, en
//     nommant le mois — on lit ce nom et on essaie le suivant.
//
//  ⑨ LA PORTE DE RETOUR SE CONSTATE AVANT LE GESTE (relecture du 23.09,
//     lecon G du 17.09). Deux recettes ont casse le monde ce jour-la en posant
//     un fait dont elles n avaient pas verifie le retour, et dont le motif
//     accusait ensuite un droit qui existait pourtant. Les deux gestes de ce
//     lot qui posent un fait A DEFAIRE le constatent donc AVANT :
//     · S89 regarde les corbeilles du volet PSA. `RueckwegKnopf` ne rend RIEN
//       sans le droit, et les deux corbeilles du volet partagent le meme
//       drapeau (`const darfRueckweg = VERWALTUNG_RUECKWEG_ROLLEN.includes(...)`) :
//       des corbeilles PEUPLEES sans un seul ↩ disent l absence du droit avant
//       qu aucun 🗑 ne soit presse. Corbeilles vides, le droit n est pas
//       observable — on le dit dans `lu`, et l objet reste celui de la recette.
//     · S91 regarde le ⏹ sur la carte de l autorite qu il va doubler : meme
//       drapeau que la carte de saisie, donc il DOIT etre la. Absent, rien
//       n est cree sur une maison du monde.
//
//  ⑧ « VIERGE A L ECRAN » NE VEUT PAS DIRE « SANS ENREGISTREMENT » — et c est
//     ce qui a fait reculer S90 (pruefen) a la relecture du 23.09.
//     Le tour precedent tenait ce raisonnement : une piece sans suivi se
//     reconnait a TROIS absences simultanees (le `<select>` « Stand » sur
//     « neu », aucune ligne `[data-testid="stand-notiz-<id>"]`, aucun bouton
//     `[data-testid="stand-weg-<id>"]`), donc elle n a rien a perdre. LES
//     TROIS ABSENCES NE PROUVENT RIEN DE TEL, et les deux lignes qui le
//     disent se greppent :
//      · DatencenterView, chercher `value={d.bearbStatus || "neu"}` : une piece
//        SANS entree et une piece dont l entree porte `status:"neu"` affichent
//        le MEME « neu » ;
//      · DatencenterView, chercher `d.bearbStatus && d.bearbStatus !== "neu"` :
//        le bouton « ✕ Stand entfernen » est cache dans LES DEUX cas.
//     Or une entree `status:"neu"` est un fait de quelqu un : `wiederherstellen`
//     (dateien/repository.js, chercher `return this.statusSetzen(dateiId, "neu"`)
//     en pose une, signee du nom de celui qui a ramene la piece et datee.
//     Aucun ecran de ce profil ne rend ce `bearbeiter` ni ce `ts` — ni la
//     ligne, ni la boite (DokumentPruefDialog n affiche que la pastille,
//     l echeance, le `<select>` et la note).
//     ET LA REMISE EN ETAT ECRIT DU NEUF. `statusSetzen` (chercher
//     `const neu = { ...S, [dateiId]: { status, ts: new Date().toISOString(), bearbeiter`)
//     remplace l enregistrement entier des que le statut change : reposer
//     « neu » apres « in_bearbeitung » n est donc pas un retour, c est une
//     TROISIEME ecriture, qui pose le `ts` de l instant et le `bearbeiter` du
//     compte de controle par-dessus ceux d un autre, plus deux lignes de
//     Verlauf. Defaire puis refaire n est pas une remise en etat quand le
//     refaire ecrit des donnees neuves.
//     ET IL N Y A PAS DE SORTIE PAR LE BAS : « ✕ Stand entfernen » EFFACE
//     l entree (`statusEntfernen`) ; sur une piece qui en portait deja une, il
//     detruirait ce que l on cherchait justement a preserver.
//     DONC : la recette ne joue ce cycle que sur une piece qui porte SA marque,
//     dont l enregistrement lui appartient. Sur toute autre, elle rend BLOCKED
//     sans rien poser, et dit ce que la precondition exigerait.
//
// ============================================================
import { warten, schreibungenAbwarten, maName, eur, hatBetrag, zahl, DATENSATZ } from "../_vt2609-kampagne.mjs";
import { naviZu } from "../_a9-navi.mjs";
import { sektionsTitel, knoepfe, schirmText, aufFaktWarten, frageLesen } from "../rz-frei-f1-gemeinsam.mjs";

// ============================================================
//  LES OUTILS DE CE LOT — rien ici n est propre a un seul ecran.
// ============================================================

const N = (s) => String(s || "").replace(/\s+/g, " ").trim();

/** Le mot de passage des motifs et des noms de ce lot : le Verlauf du staging
 *  doit se relire sans deviner qui a ecrit quoi. */
const MARKE = "VT2609 BE verwaltung";
/** 24.09.2026 — LA DECISION N°33 DU PUPITRE, NOMMEE LA OU ELLE BLOQUE. Semer une
 *  piece a echeance proche (m15, « VT2609-BE-DOK4 ») rendrait la fonction
 *  jouable, mais la cloche « Dokument läuft ab — bitte neues Dokument
 *  hochladen » (id `unterlage-angefordert:<dokId>`) resterait pour toujours
 *  dans la messagerie d un homme reel : rien ne l efface. Rien n est seme ni
 *  reclame ici avant la decision. */
const ENTSCHEIDUNG_33 = "DECISION DU PUPITRE n°33 (rapport de conception) : semer une piece BE a echeance proche sur m15 laisserait dans sa messagerie une cloche « Dokument läuft ab » que rien n efface — a trancher par Wilfrid";
const MOTIF = (quoi) => `${MARKE} — ${quoi}`;

/** Les toasts affiches (App.jsx : `data-testid="toast"`, `data-typ`). */
const toasts = (page) => page.evaluate(() => [...document.querySelectorAll('[data-testid="toast"]')]
  .map((t) => ({ text: String(t.innerText || "").replace(/\s+/g, " ").trim(), typ: t.getAttribute("data-typ") || "" })));

/** Attend un toast QUE L ON N AVAIT PAS ENCORE VU. Le toast ne remplace jamais
 *  la relecture de la ligne ; il NOMME en revanche un refus (`typ: "err"` ou
 *  `"warn"`) que la ligne, elle, tairait. */
async function neuerToast(page, vorher, sekunden = 25) {
  const deja = new Set((vorher || []).map((t) => t.text));
  const r = await aufFaktWarten(page, async (p) => {
    const jetzt = await toasts(p);
    const neu = jetzt.filter((t) => !deja.has(t.text));
    return neu.length ? neu : null;
  }, sekunden, 400);
  return r.ok ? r.wert : [];
}

/**
 * ⑥ LE FAIT OU LE REFUS, CELUI QUI PARAIT LE PREMIER.
 *
 * `aufFaktWarten` ne rend la main qu au bout de son delai ; un toast d erreur,
 * lui, vit quelques secondes. Chercher le toast APRES l attente, c est ne
 * jamais le voir : le refus de la porte sortait alors en FAIL (« l ecran ne
 * redit rien ») au lieu de BLOCKED (« la porte a refuse »).
 *
 * Ici les deux sont releves dans le MEME tour : d abord le fait attendu
 * (une ecriture qui a reussi ne doit pas etre enterree par un toast voisin),
 * puis les toasts nouveaux. Rend { ok, wert, refus, toasts, sekunden }.
 */
async function faktOderRefus(page, vorher, lire, sekunden = 45, pas = 1000) {
  const deja = new Set((vorher || []).map((t) => t.text));
  const gesehen = [];
  const t0 = Date.now();
  const s = () => Math.round((Date.now() - t0) / 100) / 10;
  for (;;) {
    let w = null;
    try { w = await lire(page); } catch { w = null; }
    if (w) return { ok: true, wert: w, refus: [], toasts: gesehen, sekunden: s() };
    let jetzt = [];
    try { jetzt = await toasts(page); } catch { jetzt = []; }
    for (const t of jetzt) { if (!deja.has(t.text)) { deja.add(t.text); gesehen.push(t); } }
    const refus = gesehen.filter((t) => t.typ === "err" || t.typ === "warn");
    if (refus.length) return { ok: false, wert: null, refus, toasts: gesehen, sekunden: s() };
    if (Date.now() - t0 > sekunden * 1000) return { ok: false, wert: null, refus: [], toasts: gesehen, sekunden };
    await warten(pas);
  }
}

/** La phrase d un refus, telle que l ecran l a dite. */
const refusText = (r) => (r && r.refus ? r.refus : []).map((t) => `${t.typ}: ${t.text}`).join(" · ");

/** La fenetre de la fiche : « abgelaufen (ou proche de l etre) ». */
const ABLAUF_FENSTER_TAGE = 30;

/**
 * L echeance d une piece, telle que la BOITE l ecrit : JJ.MM.AAAA, parce que
 * `berlinDatum` est la seule autorite de format de la maison (S48). La
 * comparer comme une chaine ISO donnerait n importe quoi — on la ramene donc
 * en jours. Une piece sans date (« ohne Ablaufdatum ») n est jamais faellig :
 * elle ne se perime pas, et la reclamer serait dire a un homme une chose
 * fausse.
 * Rend { faellig, tage, iso } — `tage` negatif quand c est deja fini.
 */
function ablaufLage(text, heuteIso) {
  const m = String(text || "").match(/(\d{2})\.(\d{2})\.(\d{4})/);
  if (!m) return { faellig: false, tage: null, iso: null };
  const iso = `${m[3]}-${m[2]}-${m[1]}`;
  const a = new Date(`${iso}T00:00:00`).getTime();
  const b = new Date(`${String(heuteIso)}T00:00:00`).getTime();
  if (!isFinite(a) || !isFinite(b)) return { faellig: false, tage: null, iso };
  const tage = Math.round((a - b) / 86400000);
  return { faellig: tage <= ABLAUF_FENSTER_TAGE, tage, iso };
}

// ============================================================
//  ⑦ LE MOIS — LU, PAS DEVINE.
// ============================================================

/** Le mois (`YYYY-MM`) qu une phrase de refus NOMME. `monatsWache`
 *  (chercher `async function monatsWache` dans verwaltung/repository.js) ecrit toujours
 *  « Monat 2026-10 ist abgeschlossen — erst den Monat wieder öffnen » : la
 *  clef est une FORME, elle survit a la langue du reste de la phrase. */
const monatAusText = (t) => { const m = String(t || "").match(/\b(\d{4})-(\d{2})\b/); return m ? `${m[1]}-${m[2]}` : null; };

/** `YYYY-MM-DD` decale de `n` mois. Le jour retombe au dernier jour du mois
 *  d arrivee quand celui-ci est plus court (31.01 + 1 mois → 28.02) : une
 *  date impossible serait refusee par l input, pas par la porte. */
function monatVerschieben(iso, n) {
  const m = String(iso || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return null;
  const j = +m[1], mo = +m[2] - 1 + n, t = +m[3];
  const jahr = j + Math.floor(mo / 12), monat = ((mo % 12) + 12) % 12;
  const letzter = new Date(jahr, monat + 1, 0).getDate();
  const p = (x) => String(x).padStart(2, "0");
  return `${jahr}-${p(monat + 1)}-${p(Math.min(t, letzter))}`;
}

/**
 * LES MOIS CLOS, LUS A L ECRAN DU PROFIL (voir ⑦ en tete).
 *
 * `monat` est au menu des quatorze profils (chercher `STATS_BASE` dans roles.js) et
 * MonatView y monte `MonatsAbschluss` en `nurZustand` (App.jsx, chercher `nurZustand`) : l etat
 * d un mois est un fait de bureau, seuls les BOUTONS sont sous le droit
 * `abschluss`. Rien n est ecrit ici — deux `title` sont lus :
 *  · `span.mp-l[title]` = la clef du mois AFFICHE (App.jsx, chercher `className="mp-l"`) ;
 *  · `div.hint[title]` = les AUTRES mois clos, `2026-10 · 2026-09`
 *    (MonatsAbschluss, chercher `andereGeschlossen`).
 * Le pictogramme d en-tete (`.sec-n` = 🔒 ou 📋) dit si le mois affiche, lui,
 * est clos. Aucun mot traduit n entre dans cette lecture.
 *
 * Rend { ok, geschlossen:[...], angezeigt, ikone, grund } — un echec n est
 * JAMAIS fatal : la creation de la commande reste la sonde de dernier recours.
 */
async function monateGeschlossen(page, o) {
  const nav = await zuAnsicht(page, o, "STEUERUNG", "Monat & Statistik", "monat");
  if (!nav.ok) return { ok: false, geschlossen: [], grund: `ecran « Monat & Statistik » non atteint : ${nav.grund}` };
  //  (C) MonatView agrege toutes les semaines : la barre des mois peut mettre
  //  du temps a paraitre. 40 s, et on dit ce qu on a vu si elle manque.
  const da = await aufFaktWarten(page, (p) => p.evaluate(() => {
    const mp = document.querySelector(".mp .mp-l");
    return !!(mp && /^\d{4}-\d{2}$/.test(String(mp.getAttribute("title") || "")));
  }), 40, 900);
  if (!da.ok) {
    return { ok: false, geschlossen: [],
      grund: "l ecran « Monat & Statistik » ne rend pas la barre des mois (span.mp-l[title=\"YYYY-MM\"]) en 40 s" };
  }
  const lu = await page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const mp = document.querySelector(".mp .mp-l");
    const angezeigt = mp ? String(mp.getAttribute("title") || "") : null;
    //  Le panneau du Monatsabschluss : en-tete 🔒 (clos) ou 📋 (ouvert), ET
    //  une pastille d etat dans le meme en-tete. Les deux ensemble ne se
    //  confondent avec aucune autre section de cet ecran.
    const sekten = [...document.querySelectorAll(".sec")].filter((s) => {
      const ic = s.querySelector(".sec-h > .sec-n");
      return ic && ["🔒", "📋"].includes(n(ic.innerText)) && s.querySelector(".sec-h .wchip");
    });
    const sec = sekten[sekten.length - 1] || null;
    const ikone = sec ? n(sec.querySelector(".sec-h > .sec-n").innerText) : null;
    let andere = [];
    for (const h of (sec || document).querySelectorAll(".hint[title]")) {
      const t = String(h.getAttribute("title") || "").trim();
      if (/^\d{4}-\d{2}( · \d{4}-\d{2})*$/.test(t)) { andere = t.split(" · "); break; }
    }
    return { angezeigt, ikone, andere, panel: !!sec, kandidaten: sekten.length,
      kopf: sec ? n((sec.querySelector(".sec-t") || {}).innerText || "") : null };
  });
  if (!lu.panel) {
    return { ok: false, geschlossen: [], ...lu,
      grund: "l ecran « Monat & Statistik » ne rend aucun panneau MONATSABSCHLUSS (.sec-n = 🔒/📋 avec sa pastille)" };
  }
  const menge = new Set(lu.andere);
  if (lu.ikone === "🔒" && lu.angezeigt) menge.add(lu.angezeigt);
  return { ok: true, geschlossen: [...menge].sort(), ...lu };
}

/** La boite `frage()` de la maison est-elle ouverte ? */
const frageDa = (page) => page.evaluate(() => !!document.querySelector(".frage-box"));

/** Referme une boite `frage()` restee ouverte, SANS rien valider : une boite
 *  ouverte bloque le geste suivant, et l annulation n ecrit rien. */
async function frageAbbrechen(page) {
  if (!(await frageDa(page))) return false;
  await page.evaluate(() => {
    const b = document.querySelector(".frage-box .m-actions button.btn-ghost")
      || document.querySelector(".frage-box .m-x");
    if (b) b.click();
  });
  await aufFaktWarten(page, async (p) => !(await frageDa(p)), 8, 300);
  return true;
}

/**
 * Repond OUI a la boite `frage()` ouverte (ou qui s ouvre), en posant le
 * motif quand la boite en demande un. Rend { ok, frage, geschlossen, grund } —
 * `frage` porte ce que la boite DISAIT, pour qu un refus nomme l ecran lu.
 *
 * On mesure l EFFET du oui : la boite se referme. Une boite restee ouverte
 * veut dire que rien n est parti (REZEPTE, 10e faux vert).
 */
async function frageJa(page, { eingabe = null, sekunden = 15 } = {}) {
  const da = await aufFaktWarten(page, frageDa, sekunden, 300);
  if (!da.ok) return { ok: false, grund: `aucune boite frage() ne s est ouverte en ${sekunden} s` };
  const box = await frageLesen(page);
  if (eingabe != null && eingabe !== "") {
    const pose = await page.evaluate((v) => {
      const els = [...document.querySelectorAll(".frage-box .frage-voll")];
      const el = els[els.length - 1];
      if (!el) return false;
      const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
      el.focus(); setter.call(el, String(v));
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    }, eingabe);
    if (!pose) return { ok: false, frage: box, grund: "la boite n offre aucun champ .frage-voll pour le motif" };
    await warten(300);
  }
  const clic = await page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const b = document.querySelector(".frage-box .m-actions button.btn-prim");
    if (!b) return { ok: false, grund: "la boite n a pas de bouton de validation (.m-actions .btn-prim)" };
    const lbl = n(b.innerText);
    if (b.disabled || b.getAttribute("aria-disabled") === "true")
      return { ok: false, grund: `le bouton « ${lbl} » reste ferme : ${b.title || "sans motif affiche"}` };
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
    return { ok: true, label: lbl };
  });
  if (!clic.ok) return { ok: false, frage: box, grund: clic.grund };
  const zu = await aufFaktWarten(page, async (p) => !(await frageDa(p)), 20, 300);
  return { ok: true, frage: box, bestaetigt: clic.label, geschlossen: !!zu.ok };
}

/** Atteindre un ecran par le menu lateral. Le verdict de `naviZu` compare des
 *  LIBELLES ; sous une autre langue ce verdict se trompe alors que le clic a
 *  reussi. On relit donc l entree active par son `data-view`, qu aucune langue
 *  ne traduit (App.jsx, chercher `data-view`). `vue` sert aussi a departager les deux entrees
 *  homonymes « Bestätigungen » (unbest sous KOMMUNIKATION, bestaetigungen sous
 *  PERSONAL & KOSTEN) : sans elle, le clic tombe sur la premiere. */
async function zuAnsicht(page, o, gruppe, eintrag, vue) {
  const r = await naviZu(page, o, gruppe, eintrag, { vue });
  const aktiv = await page.evaluate(() => {
    const b = document.querySelector(".side-grp-items button.on");
    return b ? { vue: b.getAttribute("data-view"), text: String(b.innerText || "").replace(/\s+/g, " ").trim() } : null;
  });
  if (r.ok || (aktiv && aktiv.vue === vue)) { await warten(1200); return { ok: true, aktiv, wie: r.ok ? "libelle" : "data-view" }; }
  return { ok: false, aktiv, grund: r.grund || `ecran « ${eintrag} » (${vue}) non atteint` };
}

/** Le jour courant TEL QUE LA PAGE LE VOIT. Le lanceur remplace `window.Date`
 *  quand il recoit une horloge de lauf (`--uhr` / `JOSAN_V10_UHR`,
 *  schirm.mjs) ; sans horloge, c est le jour REEL. Dans les deux cas c est la
 *  meme date que l application elle-meme ecrira dans la saisie — donc la
 *  bonne a poser, et une date ecrite en dur ici mentirait. Ce qu elle ne dit
 *  PAS : si le mois de ce jour est ouvert ou clos (voir ④). */
const heuteAmSchirm = (page) => page.evaluate(() => {
  const d = new Date(); const p = (x) => String(x).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
});

/** Pose la valeur d un champ (input/textarea) avec les evenements que React
 *  attend. `wo` est un selecteur de CONTENEUR, `was` un selecteur de champ,
 *  `nth` l index parmi les champs visibles de ce conteneur.
 *
 *  `sek` est le PICTOGRAMME de la section dans laquelle l ecriture a le droit
 *  de tomber (③). Sur l ecran PSA & Kleidung le formulaire d ARTICLE porte
 *  exactement les memes prises que celui des Bestellungen et se rend AVANT
 *  lui : sans cette racine, `document.querySelector` elit l article et la
 *  recette ecrirait dans le stock du monde. */
const feldSetzen = (page, wo, was, nth, wert, sek = null) => page.evaluate(({ wo, was, nth, wert, sek }) => {
  const nn = (s) => String(s || "").replace(/\s+/g, " ").trim();
  let wurzel = document;
  if (sek) {
    wurzel = [...document.querySelectorAll(".sec")].find((s) => {
      const ic = s.querySelector(".sec-h > .sec-n");
      return ic && nn(ic.innerText) === sek;
    }) || null;
    if (!wurzel) return { ok: false, grund: `aucune section dont l en-tete porte « ${sek} »` };
  }
  const c = wurzel.querySelector(wo);
  if (!c) return { ok: false, grund: `conteneur « ${wo} » absent${sek ? ` dans la section « ${sek} »` : ""}` };
  const els = [...c.querySelectorAll(was)].filter((e) => e.getBoundingClientRect().height > 0);
  const el = els[nth];
  if (!el) return { ok: false, grund: `champ « ${was} » #${nth} absent (${els.length} vu(s)) dans « ${wo} »` };
  const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
  el.scrollIntoView({ block: "center", behavior: "instant" }); el.focus();
  setter.call(el, String(wert));
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true, gelesen: el.value };
}, { wo, was, nth, wert, sek });

/** Pose la valeur d un `<select>` par la VALEUR d une option, ou a defaut par
 *  le TEXTE d une option. Rend les options lues : un refus doit dire ce que
 *  l ecran offrait.
 *
 *  `wo` est un CONTENEUR et `nth` l index du select en son sein ; quand la
 *  maison donne au champ son propre `data-testid`, on vise ce champ-la
 *  directement (`wo` = le selecteur du select, `nth` = null) — c est toujours
 *  la prise la plus sure.
 *
 *  `genau` INTERDIT le repli par inclusion. Deux noms dont l un contient
 *  l autre font sinon choisir le mauvais — et un verdict qui nomme alors
 *  quelqu un d autre ment deux fois. `sek` cantonne la recherche a une
 *  section, comme pour `feldSetzen`. */
const selectSetzen = (page, wo, nth, { wert = null, text = null, genau = false, sek = null } = {}) => page.evaluate(({ wo, nth, wert, text, genau, sek }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim().toLowerCase();
  const nn = (s) => String(s || "").replace(/\s+/g, " ").trim();
  let wurzel = document;
  if (sek) {
    wurzel = [...document.querySelectorAll(".sec")].find((s) => {
      const ic = s.querySelector(".sec-h > .sec-n");
      return ic && nn(ic.innerText) === sek;
    }) || null;
    if (!wurzel) return { ok: false, grund: `aucune section dont l en-tete porte « ${sek} »` };
  }
  const direkt = nth == null;
  const c = direkt ? wurzel : wurzel.querySelector(wo);
  if (!c) return { ok: false, grund: `conteneur « ${wo} » absent${sek ? ` dans la section « ${sek} »` : ""}` };
  const els = direkt
    ? [...wurzel.querySelectorAll(wo)].filter((e) => e.tagName === "SELECT" && e.getBoundingClientRect().height > 0)
    : [...c.querySelectorAll("select")].filter((e) => e.getBoundingClientRect().height > 0);
  const el = direkt ? els[0] : els[nth];
  if (!el) return { ok: false, grund: direkt
    ? `aucun select visible pour « ${wo} »`
    : `select #${nth} absent (${els.length} vu(s)) dans « ${wo} »` };
  const optionen = [...el.options].map((x) => ({ wert: x.value, text: String(x.text || "").trim() }));
  //  UN PICTOGRAMME N EST PAS UN NOM (17.09, 3e tour — le faux rouge de S91).
  //  `UnterkunftVertraege` ecrit (chercher `🏠 {u.name}`) `<option value={u.id}>🏠 {u.name}</option>`.
  //  L egalite stricte contre le nom du cahier (« VT2609-U01 Mannheim »)
  //  echouait donc sur le seul 🏠, et le refus disait « aucune option nommee
  //  exactement … » : un format qui ne colle pas se lit comme une absence.
  //  On compare AUSSI le texte prive de son pictogramme de tete. C est
  //  toujours une EGALITE ENTIERE — un homonyme n y passe pas plus qu avant.
  const ohne = (s) => n(s).replace(/^[^\p{L}\p{N}]+/u, "").trim();
  let opt = null;
  if (wert != null) opt = [...el.options].find((x) => x.value === String(wert));
  if (!opt && text != null) {
    opt = [...el.options].find((x) => n(x.text) === n(text) || ohne(x.text) === ohne(text));
    if (!opt && !genau) opt = [...el.options].find((x) => n(x.text).includes(n(text)));
  }
  if (!opt) return { ok: false, grund: `aucune option ${wert != null ? `de valeur « ${wert} »` : ""}${wert != null && text != null ? " ni " : ""}${text != null ? `nommee exactement « ${text} »` : ""}`, optionen };
  const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set;
  el.scrollIntoView({ block: "center", behavior: "instant" });
  setter.call(el, opt.value);
  el.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true, gewaehlt: String(opt.text || "").trim(), gelesen: el.value, optionen };
}, { wo, nth, wert, text, genau, sek });

// ============================================================
//  LA TABLE DES GESTES — dans l ordre des pages du document. Chaque geste est
//  AUTONOME : il atteint son ecran lui-meme et fabrique sa propre precondition,
//  parce que le pupitre peut les jouer dans n importe quel ordre.
// ============================================================
export const GESTE = {

  // ==========================================================
  //  S89 · PSA & Kleidung › 🗑 entfernen et ↩ wiederherstellen la Bestellung
  //
  //  La fiche : « 🗑 → frage(), texte « article · quantite · fournisseur ·
  //  montant », detail « War sie geliefert, gehen Bestand und Kostenposition
  //  zurück » … Retour : « ↩ Wiederherstellen » → psaBestellungWiederherstellen
  //  ({id, grund, akteur, drole}) : rend la commande, recredite le stock,
  //  reinjecte la Kostenposition EXACTEMENT comme elle etait classee. » Et le
  //  bord, mot pour mot : « mois clos refuse au retour, sur la date de la
  //  Kostenposition en priorite, sinon sur la date de la commande ».
  //
  //  LA COMMANDE JOUEE EST CELLE DE LA RECETTE (voir ① en tete) : jamais une
  //  commande du monde. Elle n est pas livree, donc ni stock ni Kostenposition
  //  ne bougent, et le verrou du mois ne porte que sur le jour que la recette
  //  a pose elle-meme.
  //
  //  LE MOIS SE CHOISIT, IL NE SE SUBIT PAS (corrige le 17.09, 3e tour).
  //  Les TROIS portes du geste appellent `monatsWache` sur cette meme date :
  //  la creation (chercher `await monatsWache(b && b.datum)` dans verwaltung/repository.js), le retrait et le
  //  retour (les trois appels `monatsWache(` de verwaltung/repository.js). Le 2e tour a rendu BLOCKED — « Monat 2026-10 ist
  //  abgeschlossen » — parce que la commande etait datee du jour de l horloge
  //  et que le mois de ce jour a ete clos par un autre lot pendant le
  //  balayage. Ce n est pas un defaut de l app ; ce n est pas non plus une
  //  fatalite : le profil LIT les mois clos (⑦ en tete) et date sa commande
  //  dans un mois OUVERT. Une commande d un lauf passe restee au Papierkorb
  //  dans un mois clos, elle, ne reviendra plus : elle est NOMMEE avec le
  //  profil et le geste qui la delivrent — chefin, master ou lohn (domaine
  //  `abschluss` : chercher `abschluss: { label: "Monatsabschluss"` dans
  //  roles.js), STEUERUNG › Monat & Statistik › « Monat wieder öffnen » puis
  //  un motif obligatoire (chercher ce libelle dans MonatsAbschluss) — et elle
  //  n arrete plus le geste.
  //
  //  RIEN NE SE DUPLIQUE (regle E). Chaque commande de la recette porte SA
  //  date dans son nom (« VT2609 BE verwaltung 2026-11-07 ») : c est cette
  //  clef-la, entiere, qui la retrouve. La marque seule les attraperait
  //  toutes, et le 🗑 d une ligne se relirait alors sur l absence d une autre.
  // ==========================================================
  "verwaltung-psa-bestellung-loeschen-retour": async (page, o) => {
    //  ⑦ LA LECTURE DES MOIS CLOS, AVANT TOUTE ECRITURE. Elle ne pose rien et
    //  elle decide de tout ce qui suit. Un echec n est pas fatal : la
    //  CREATION reste la sonde de dernier recours (elle refuse avant d ecrire).
    const monate = await monateGeschlossen(page, o);
    const zu = new Set(monate.geschlossen || []);
    const istZu = (d) => zu.has(String(d || "").slice(0, 7));

    const nav = await zuAnsicht(page, o, "PERSONAL & KOSTEN", "PSA & Kleidung", "psakleidung");
    if (!nav.ok) return { statut: "BLOCKED", lu: { aktiv: nav.aktiv, monate }, grund: nav.grund };

    //  La section des Bestellungen se repere par le pictogramme de son
    //  en-tete (`.sec-n` = 🛒 ; chercher `setBestForm({ artikelId: ""` dans VerwaltungBereich, c est le bouton de cet en-tete) : aucune langue ne le
    //  traduit, alors que son titre, lui, l est.
    const lesen = () => page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll(".sec")].find((s) => {
        const ic = s.querySelector(".sec-h > .sec-n");
        return ic && n(ic.innerText) === "🛒";
      });
      if (!sec) return null;
      const zeilen = [...sec.querySelectorAll("table tbody tr")].map((tr, i) => {
        const tds = [...tr.querySelectorAll("td")];
        const chip = tr.querySelector("td .kf-chip");
        return {
          i,
          artikel: n((tds[0] || {}).innerText || ""),
          menge: n((tds[1] || {}).innerText || ""),
          lieferant: n((tds[2] || {}).innerText || ""),
          datum: n((tds[3] || {}).innerText || ""),
          betrag: n((tds[4] || {}).innerText || ""),
          stand: chip ? n(chip.innerText) : null,
          standKlasse: chip ? String(chip.className || "") : null,
        };
      });
      const korb = [...sec.querySelectorAll("details.vw-korb")].map((d) => ({
        titel: n((d.querySelector("summary") || {}).innerText || ""),
        offen: !!d.open,
        eintraege: [...d.querySelectorAll(".kf-item")].map((it) => ({
          titel: n((it.querySelector(".kf-item-t") || {}).innerText || ""),
          chip: n((it.querySelector(".kf-chip") || {}).innerText || ""),
          hinweis: n((it.querySelector(".hint") || {}).innerText || ""),
          zurueck: !!it.querySelector('button[data-testid^="psa-bestellung-zurueck-"]'),
          //  ⑨ LA PORTE DE RETOUR SE CONSTATE AVANT LE 🗑 (lecon G, 17.09).
          //  `RueckwegKnopf` ne rend RIEN sans le droit (RueckwegKnopf.jsx,
          //  `if (!darf) return null`) et les DEUX corbeilles du volet PSA
          //  (psa-artikel-zurueck-, psa-bestellung-zurueck-) recoivent le MEME
          //  drapeau `darfRueckweg = VERWALTUNG_RUECKWEG_ROLLEN.includes(rolle)`
          //  (VerwaltungBereich, chercher « const darfRueckweg = »). Un seul ↩
          //  vu dans n importe quelle corbeille prouve donc le droit pour les
          //  deux ; aucun ↩ sur des corbeilles PEUPLEES prouve son absence.
          rueckweg: !!it.querySelector('button[data-testid*="zurueck-"]'),
        })),
      }));
      return {
        titel: n((sec.querySelector(".sec-t") || {}).innerText || ""),
        anzahl: zeilen.length,
        summen: [...sec.querySelectorAll(".kf-lt-b")].map((x) => n(x.innerText)),
        zeilen, korb,
        formularOffen: !!sec.querySelector(".kf-item.blau .fp-form"),
        kopfKnopf: !!sec.querySelector(".sec-h button"),
      };
    });

    const vorher = await lesen();
    if (!vorher) {
      return { statut: "BLOCKED",
        lu: { monate, sektionen: await sektionsTitel(page), knoepfe: await knoepfe(page, 24) },
        grund: "l ecran PSA & Kleidung ne rend aucune section dont l en-tete porte le pictogramme 🛒 (BESTELLUNGEN)" };
    }

    //  La corbeille est un `<details>` : ferme, son contenu n a aucune taille,
    //  rien ne s y lit et un bouton « clique » n a aucun effet (7e faux vert).
    //  On l ouvre AVANT tout le reste — c est la que dort un reste de lauf.
    const korbOeffnen = () => page.evaluate(() => {
      for (const d of document.querySelectorAll("details.vw-korb")) d.open = true;
    });
    await korbOeffnen();
    await warten(600);
    const stand = (await lesen()) || vorher;

    const heute = await heuteAmSchirm(page);
    const lieferant = `${MARKE} (Probe)`;
    //  LA DATE PORTE LA CLEF. Le jour de l horloge d abord — c est celui que
    //  la fiche decrit — puis le meme jour des trois mois suivants : un mois a
    //  venir n a jamais ete photographie par un Monatsabschluss.
    const alleKandidaten = [heute, monatVerschieben(heute, 1), monatVerschieben(heute, 2), monatVerschieben(heute, 3)].filter(Boolean);
    const offene = alleKandidaten.filter((d) => !istZu(d));
    const kandidaten = offene.length ? offene : alleKandidaten;
    const schluesselVon = (datum) => `${MARKE} ${datum}`;
    const datumAusName = (s) => { const m = String(s || "").match(/(\d{4}-\d{2}-\d{2})/); return m ? m[1] : null; };
    //  La phrase que ce lot repete pour toute commande prisonniere d un mois
    //  clos : elle NOMME le profil et le geste qui la delivrent.
    const wiederOeffnenSatz = (m) => `le mois ${m} est clos : la porte refuse (chercher \`async function monatsWache\` dans verwaltung/repository.js). Le rouvrir n appartient pas a ce profil — le domaine « abschluss » nomme master, chefin et lohn (roles.js, chercher \`abschluss: { label: "Monatsabschluss"\`) : STEUERUNG › Monat & Statistik › « Monat wieder öffnen », puis un motif obligatoire avant que « Öffnen » ne s active (MonatsAbschluss, chercher le motif obligatoire de « Monat wieder öffnen »)`;

    /** Le retour d une fiche de la corbeille : ↩, motif, puis la ligne RELUE
     *  dans la table. Le refus de la porte est releve PENDANT l attente (⑥). */
    const zurueckHolen = async (txt, motiv) => {
      await korbOeffnen();
      await warten(400);
      const t = await toasts(page);
      const clic = await page.evaluate((s) => {
        const n = (x) => String(x || "").replace(/\s+/g, " ").trim();
        const it = [...document.querySelectorAll("details.vw-korb .kf-item")]
          .find((x) => n((x.querySelector(".kf-item-t") || {}).innerText || "").includes(s));
        if (!it) return { ok: false, grund: `aucune fiche de la corbeille ne porte la clef « ${s} »` };
        const b = it.querySelector('button[data-testid^="psa-bestellung-zurueck-"]');
        if (!b || b.disabled) return { ok: false, grund: "le bouton ↩ de cette fiche est absent ou ferme : VERWALTUNG_RUECKWEG_ROLLEN (master, chefin, verwaltung) ne reconnait pas le role de cette session" };
        const r = b.getBoundingClientRect();
        if (!(r.width > 0 && r.height > 0)) return { ok: false, grund: "le bouton ↩ n a aucune surface a l ecran (corbeille repliee)" };
        b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
        return { ok: true, label: n(b.innerText), testid: b.getAttribute("data-testid") };
      }, txt);
      if (!clic.ok) return { ok: false, grund: clic.grund, refus: [] };
      const ja = await frageJa(page, { eingabe: motiv });
      if (!ja.ok) {
        await frageAbbrechen(page);
        return { ok: false, frage: ja.frage, refus: [],
          grund: `la question du retour n a pas abouti : ${ja.grund}` };
      }
      const r = await faktOderRefus(page, t, async () => {
        const jetzt = await lesen();
        const z = jetzt && jetzt.zeilen.find((x) => x.artikel.includes(txt));
        return z ? { zeile: z, jetzt } : null;
      }, 45, 1000);
      if (!r.ok) {
        return { ok: false, frage: ja.frage, refus: r.refus, toasts: r.toasts, sekunden: r.sekunden,
          grund: r.refus.length
            ? `la porte a refuse le retour : ${refusText(r)}`
            : `la commande n est pas revenue dans la table ${r.sekunden} s apres le oui du retour` };
      }
      return { ok: true, zeile: r.wert.zeile, jetzt: r.wert.jetzt, frage: ja.frage, toasts: r.toasts, sekunden: r.sekunden };
    };

    // ---------- ① l objet de la recette : repris, jamais duplique ----------
    let meine = null, herkunft = null, schluessel = null, frageZurueckVorab = null;
    //  ⑨ LE RETOUR DEJA PROUVE EST UN DRAPEAU, PAS UNE PHRASE. Il servait de
    //  garde en testant le mot « Papierkorb » dans `herkunft`, qui est de la
    //  prose francaise ecrite par la recette elle-meme : la reformuler
    //  desarmait la garde sans que rien ne le dise.
    let retourSchonBewiesen = false;
    const gesperrt = [];
    const korbVersuche = [];

    //  (a) LA CORBEILLE. Chaque reste porte sa date dans son nom : un reste
    //  d un mois clos ne reviendra pas, et l essayer n ajouterait qu un refus
    //  au rapport. On le NOMME, avec ce qui le delivre, et on passe.
    const resteImKorb = [];
    for (const d of stand.korb || []) {
      for (const e of d.eintraege || []) {
        if (e.titel.includes(MARKE)) resteImKorb.push({ korb: d.titel, titel: e.titel, datum: datumAusName(e.titel), zurueck: e.zurueck });
      }
    }
    for (const r of resteImKorb) {
      if (meine) break;
      if (r.datum && istZu(r.datum)) {
        gesperrt.push({ wo: "Papierkorb", titel: r.titel, datum: r.datum, fehlt: wiederOeffnenSatz(r.datum.slice(0, 7)) });
        continue;
      }
      const clef = r.datum ? schluesselVon(r.datum) : MARKE;
      const holen = await zurueckHolen(clef, MOTIF("reprise de la commande de controle restee au Papierkorb d un lauf precedent"));
      korbVersuche.push({ titel: r.titel, datum: r.datum, ok: !!holen.ok, grund: holen.grund || null });
      if (holen.ok) {
        meine = holen.zeile; schluessel = clef; frageZurueckVorab = holen.frage;
        retourSchonBewiesen = true;
        herkunft = "reprise du Papierkorb d un lauf precedent (le retour a abouti : le mois de cette commande est ouvert)";
        await schreibungenAbwarten(page, 240);
        continue;
      }
      //  Le refus NOMME son mois : on l ajoute a ce qu on sait, pour que les
      //  candidats suivants ne retombent pas dedans.
      const m = monatAusText((holen.refus || []).map((t) => t.text).join(" "));
      if (m) zu.add(m);
      gesperrt.push({ wo: "Papierkorb", titel: r.titel, datum: r.datum,
        fehlt: m ? wiederOeffnenSatz(m) : holen.grund });
    }

    //  (b) LA LISTE. Une commande de la recette deja revenue s y trouve : on
    //  la reprend au lieu d en creer une seconde (regle E). Celle dont le mois
    //  est clos reste ou elle est — le 🗑 lui-meme serait refuse (`monatsWache`).
    if (!meine) {
      const schon = (await lesen()) || stand;
      const markierte = (schon.zeilen || []).filter((x) => x.artikel.includes(MARKE))
        .map((x) => ({ zeile: x, datum: datumAusName(x.artikel) }));
      const brauchbar = markierte.find((x) => x.datum && !istZu(x.datum)) || null;
      if (brauchbar) {
        meine = brauchbar.zeile; schluessel = schluesselVon(brauchbar.datum);
        herkunft = "reprise de la commande de controle deja presente dans la liste (son mois est ouvert)";
      }
      for (const x of markierte) {
        if (brauchbar && x === brauchbar) continue;
        if (x.datum && istZu(x.datum)) {
          gesperrt.push({ wo: "Liste", titel: x.zeile.artikel, datum: x.datum, fehlt: wiederOeffnenSatz(x.datum.slice(0, 7)) });
        }
      }
    }

    //  (c) SINON, ON EN CREE UNE — dans le premier mois que la porte accepte.
    const toastAnlegen = [];
    let angelegtS = null, anlegenVersuche = [], gewaehltesDatum = null;
    if (!meine) {
      const neu = await bestellungAnlegen(page, { lesen, marke: MARKE, lieferant, kandidaten });
      anlegenVersuche = neu.versuche || [];
      if (!neu.ok) {
        const e = neu.ergebnis;
        return { ...e, lu: { ...(e.lu || {}), monate, kandidaten, anlegen_versuche: anlegenVersuche,
          korb_versuche: korbVersuche, reste_gesperrt: gesperrt } };
      }
      meine = neu.zeile; schluessel = neu.bezeichnung; gewaehltesDatum = neu.datum;
      herkunft = `commande creee par ce lauf, datee du ${neu.datum}`;
      angelegtS = neu.sekunden;
      toastAnlegen.push(...(neu.toasts || []));
    }
    if (!gewaehltesDatum) gewaehltesDatum = datumAusName(schluessel);
    const betragOk = hatBetrag(meine.betrag, 0);

    //  DEUX LIGNES SOUS LA MEME CLEF : le 🗑 en viserait une, et la relecture
    //  (« plus aucune ligne sous cette clef ») verrait l autre. Ce serait un
    //  FAIL d instrument, pas un defaut de l ecran — on le dit.
    const marken = (((await lesen()) || stand).zeilen || []).filter((x) => x.artikel.includes(schluessel));
    if (marken.length > 1) {
      return { statut: "BLOCKED",
        lu: { meine, herkunft, schluessel, marken, monate, reste_gesperrt: gesperrt },
        grund: `${marken.length} commandes de la recette portent la MEME clef « ${schluessel} » dans la table (${marken.map((x) => x.artikel).join(" · ")}) : le geste 🗑/↩ se relit sur l ABSENCE de cette clef, et deux lignes rendraient cette lecture fausse. Ce sont des objets de la recette, pas du monde : ils se retirent du staging sans rien detruire, et le geste se rejoue ensuite` };
    }

    //  ⑨ ON CONSTATE LA PORTE DE RETOUR AVANT DE POSER LE FAIT A DEFAIRE.
    //  Le 17.09, deux recettes ont casse le monde en posant un acte dont elles
    //  n avaient pas verifie le retour. Ici le retour est un BOUTON, et un
    //  bouton se regarde : `RueckwegKnopf` ne rend rien sans le droit, et le
    //  volet PSA donne le MEME droit a ses deux corbeilles. Des corbeilles
    //  peuplees dont AUCUNE fiche n offre de ↩ disent donc, avant tout 🗑,
    //  que ce profil ne ramenera pas ce qu il aura retire.
    //  Un retour deja reussi plus haut (reprise du Papierkorb) vaut mieux que
    //  cette lecture : on ne la refait pas.
    const korbJetzt = (((await lesen()) || stand).korb || []);
    const korbAlle = korbJetzt.flatMap((d) => d.eintraege || []);
    const rueckwegBezeugt = korbAlle.some((e) => e.rueckweg);
    if (!retourSchonBewiesen && korbAlle.length && !rueckwegBezeugt) {
      return { statut: "BLOCKED",
        lu: { meine, herkunft, schluessel, monate, korb: korbJetzt,
          rest: "RIEN N A ETE RETIRE : le 🗑 n a pas ete presse" },
        grund: `les ${korbAlle.length} fiche(s) des corbeilles du volet PSA n offrent AUCUN bouton de retour (aucun [data-testid*="zurueck-"]) : RueckwegKnopf ne rend rien sans le droit, et les deux corbeilles de ce volet partagent le meme drapeau (chercher « const darfRueckweg = » dans VerwaltungBereich, VERWALTUNG_RUECKWEG_ROLLEN = master, chefin, verwaltung). Le retour du geste 🗑/↩ n est donc pas offert a ce role, et on ne retire pas un objet qu on ne saura pas ramener` };
    }

    // ---------- ② 🗑 entfernen (motif Pflicht) ----------
    await schreibungenAbwarten(page, 240);
    const t1 = await toasts(page);
    const klickWeg = await page.evaluate((txt) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll(".sec")].find((s) => {
        const ic = s.querySelector(".sec-h > .sec-n");
        return ic && n(ic.innerText) === "🛒";
      });
      const tr = sec && [...sec.querySelectorAll("table tbody tr")].find((x) => n(x.innerText).includes(txt));
      if (!tr) return { ok: false, grund: "la ligne de la recette a disparu de la table avant le retrait" };
      //  On vise la FEUILLE : le bouton lui-meme, jamais la cellule qui le
      //  contient (REZEPTE §7.12). Le 🗑 de cette ligne est le seul bouton
      //  dont le texte est exactement « 🗑 ».
      const b = [...tr.querySelectorAll("button")].find((x) => n(x.innerText) === "🗑" && !x.disabled);
      if (!b) return { ok: false, grund: "la ligne n offre aucun bouton « 🗑 » actif",
        gesehen: [...tr.querySelectorAll("button")].map((x) => n(x.innerText)) };
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
      return { ok: true };
    }, schluessel);
    if (!klickWeg.ok) return { statut: "BLOCKED", lu: { meine, herkunft, schluessel, monate, gesehen: klickWeg.gesehen }, grund: klickWeg.grund };

    const grundWeg = MOTIF("retrait de la commande de controle, aller du geste 🗑/↩");
    const ja1 = await frageJa(page, { eingabe: grundWeg });
    if (!ja1.ok) {
      await frageAbbrechen(page);
      return { statut: "BLOCKED", lu: { meine, herkunft, schluessel, monate, frage: ja1.frage }, grund: `la question du retrait n a pas abouti : ${ja1.grund}` };
    }

    //  L EFFET : la ligne quitte la table ET parait dans la corbeille, avec
    //  son motif. Une ligne partie sans corbeille serait une perte seche.
    const weg = await faktOderRefus(page, t1, async () => {
      const jetzt = await lesen();
      if (!jetzt) return null;
      if (jetzt.zeilen.some((x) => x.artikel.includes(schluessel))) return null;
      return jetzt;
    }, 45, 1000);
    if (!weg.ok) {
      const m = monatAusText(weg.refus.map((t) => t.text).join(" "));
      return { statut: weg.refus.length ? "BLOCKED" : "FAIL",
        lu: { meine, herkunft, schluessel, monate, frage_loeschen: ja1.frage,
          toasts: weg.toasts.map((t) => `${t.typ || "info"}: ${t.text}`), nachher: await lesen() },
        grund: weg.refus.length
          ? `la porte a refuse le retrait : ${refusText(weg)}${m ? `. ${wiederOeffnenSatz(m)}` : ""}`
          : `la ligne de la recette est toujours dans la table ${weg.sekunden} s apres le oui : le retrait ne s est pas produit` };
    }

    await korbOeffnen();
    await warten(600);
    const imKorb = await aufFaktWarten(page, async () => {
      const jetzt = await lesen();
      const k = jetzt && jetzt.korb.map((d) => ({ titel: d.titel, e: d.eintraege.find((x) => x.titel.includes(schluessel)) }))
        .find((x) => x.e);
      return k ? k : null;
    }, 20, 800);
    if (!imKorb.ok) {
      return { statut: "FAIL",
        lu: { meine, herkunft, schluessel, monate, frage_loeschen: ja1.frage, nachher: await lesen() },
        grund: "la commande de la recette a quitte la table mais ne parait dans AUCUNE corbeille (details.vw-korb) : le retrait l a detruite au lieu de la ranger" };
    }
    const korbEintrag = imKorb.wert.e;

    // ---------- ③ ↩ wiederherstellen (role + motif) ----------
    if (!korbEintrag.zurueck) {
      return { statut: "BLOCKED",
        lu: { meine, herkunft, schluessel, monate, korb: imKorb.wert,
          rest: `LA COMMANDE « ${schluessel} » RESTE DANS LA CORBEILLE du volet PSA. Elle n en sortira que sous un compte qui porte le droit de retour — master ou chefin (chercher « VERWALTUNG_RUECKWEG_ROLLEN ») : PERSONAL & KOSTEN › PSA & Kleidung › section 🛒 BESTELLUNGEN › Papierkorb › sa fiche › ↩ Wiederherstellen, motif obligatoire` },
        grund: "la fiche de la corbeille ne rend aucun bouton [data-testid^=\"psa-bestellung-zurueck-\"] : le drapeau de RueckwegKnopf (chercher « const darfRueckweg = » dans VerwaltungBereich, et « VERWALTUNG_RUECKWEG_ROLLEN ») ne reconnait pas le role de cette session, et le retour n est pas offert. Les corbeilles etaient VIDES avant le 🗑 : le droit n etait pas observable, c est la seule fenetre par laquelle ce cas passe encore" };
    }
    const zurueck = await zurueckHolen(schluessel, MOTIF("retour de la commande de controle, retour du geste 🗑/↩"));

    const lu = {
      bestellung: meine.artikel, schluessel, herkunft, lieferant, datum: gewaehltesDatum,
      //  POURQUOI CETTE DATE-LA, ET PAS CELLE DE L HORLOGE : la lecture des
      //  mois, et ce qu elle a trouve ferme.
      monate_geschlossen: monate.geschlossen || [], monate_gelesen: !!monate.ok,
      monate_grund: monate.ok ? null : monate.grund,
      kandidaten, anlegen_versuche: anlegenVersuche, korb_versuche: korbVersuche,
      reste_gesperrt: gesperrt,
      vorher: { anzahl: vorher.anzahl, summen: vorher.summen },
      //  ⑨ la porte de retour, constatee AVANT le 🗑 (lecon G).
      rueckweg_vorab: retourSchonBewiesen
        ? "prouve par le retour deja reussi d un reste du Papierkorb"
        : (korbAlle.length ? `${korbAlle.filter((e) => e.rueckweg).length}/${korbAlle.length} fiche(s) de corbeille offrent un ↩` : "corbeilles vides : le droit n etait pas observable avant le 🗑"),
      angelegt: meine, betrag_null_gelesen: betragOk,
      frage_zurueck_vorab: frageZurueckVorab,
      frage_loeschen: ja1.frage, frage_zurueck: zurueck.frage,
      im_papierkorb: korbEintrag,
      wieder_in_der_liste: zurueck.ok ? zurueck.zeile : null,
      anzahl_nachher: zurueck.ok ? zurueck.jetzt.anzahl : null,
      summen_nachher: zurueck.ok ? zurueck.jetzt.summen : null,
      toasts: [...toastAnlegen, ...weg.toasts, ...(zurueck.toasts || [])].map((t) => `${t.typ || "info"}: ${t.text}`),
      gewartet_s: { anlegen: angelegtS, loeschen: weg.sekunden, zurueck: zurueck.sekunden },
      rest: "la commande de controle reste dans la liste, statut « offen », 0,00 € : sans livraison elle n ecrit ni stock ni Kostenposition",
      nicht_lesbar: "le Verlauf n est pas au menu du profil verwaltung (DISPO_ALLOW) : la trace psa_bestellung_geloescht / _wiederhergestellt existe mais ne se relit pas depuis ce compte",
    };
    if (!zurueck.ok) {
      const m = monatAusText((zurueck.refus || []).map((t) => t.text).join(" "));
      //  UN DOUTE NE PREND PAS L ETIQUETTE LA PLUS DOUCE. BLOCKED ne vaut que
      //  si la porte a PARLE : `zurueckHolen` echoue aussi quand la ligne n est
      //  jamais revenue 45 s apres le oui, sans aucun toast — la, l ecran ne
      //  redit pas le fait, et c est un FAIL. Les deux autres portes de ce
      //  fichier tranchaient deja ainsi (chercher `weg.refus.length ? "BLOCKED" : "FAIL"`
      //  et `angelegt.refus.length ? "BLOCKED" : "FAIL"`) ; celle-ci etait la
      //  seule ou la distinction se perdait.
      return { statut: (zurueck.refus || []).length ? "BLOCKED" : "FAIL",
        lu: { ...lu, nachher: await lesen(),
          rest: `LA COMMANDE « ${schluessel} » RESTE DANS LA CORBEILLE du volet PSA de ce staging. Le lauf suivant commencera par retenter ce retour-la, il n en creera pas une seconde ; a la main : PERSONAL & KOSTEN › PSA & Kleidung › section 🛒 BESTELLUNGEN › Papierkorb (le replier ouvre le details) › sa fiche › ↩ Wiederherstellen, motif obligatoire${m ? ` — mais le mois ${m} doit d abord etre rouvert` : ""}` },
        grund: m
          ? `${zurueck.grund}. Le mois ${m} a ete clos ENTRE le retrait et le retour — la commande etait pourtant datee d un mois ouvert au depart (${gewaehltesDatum}). ${wiederOeffnenSatz(m)}`
          : `${zurueck.grund}` };
    }
    //  Elle revient A L IDENTIQUE : c est ce que la fiche promet.
    const gleich = zurueck.zeile.menge === meine.menge
      && zurueck.zeile.lieferant === meine.lieferant
      && zurueck.zeile.betrag === meine.betrag
      && zurueck.zeile.stand === meine.stand;
    if (!gleich) {
      return { statut: "FAIL", lu,
        grund: `la commande est revenue MODIFIEE : avant ${JSON.stringify(meine)} · apres ${JSON.stringify(zurueck.zeile)}` };
    }
    return { statut: "PASS", lu: { ...lu, identisch: true } };
  },
  // ==========================================================
  //  S90 · Datencenter › « Dokument prüfen » — Bearbeitungsstand & Notiz
  //
  //  La fiche : « Quand elle croise, dans le Datencenter, une piece QUI LA
  //  CONCERNE — une categorie « Mitarbeiter-Dokumente » ou « Krank- &
  //  Urlaubsnachweise » lui est reservee — et veut noter ou en est son
  //  traitement. Champ « Bearbeitungsstand » — cycle BEARB_STATUS : neu →
  //  in_bearbeitung → bearbeitet → archiviert ; champ « Notiz zur Prüfung ».
  //  « Speichern » → onStand(dok.id, status, akteur, notiz) →
  //  dz.bearbStatusSetzen → dateienRepository.statusSetzen. » Et le bord :
  //  « rien d autre cote module verwaltung — c est une note interne au cycle
  //  de vie de la piece ».
  //
  //  LA PIECE JOUEE EST CELLE DE LA FICHE (corrige le 17.09, 3e tour). Le 2e
  //  tour exigeait qu elle porte la marque de la recette dans son nom, et
  //  rendait BLOCKED parce que cet ecran n offre aucun depot a ce compte.
  //  C etait une condition que la recette s etait donnee a elle-meme : la
  //  fiche, elle, dit « une piece qui la concerne », c est a dire une piece du
  //  MONDE dans le domaine de la Verwaltung — donc la portee « Mein Bereich »,
  //  celle sur laquelle le centre s ouvre.
  //
  //  CE QUI REND LE GESTE SUR : LE CHOIX DE LA PIECE (⑧ en tete). On ne joue
  //  que sur une piece que l ecran montre VIERGE de tout suivi — Stand
  //  « neu », aucune ligne `stand-notiz-<id>`, aucun bouton `stand-weg-<id>` —
  //  et la boite le CONFIRME avant qu on ecrive (`pruef-status` = "neu",
  //  `pruef-notiz` vide). Sur une telle piece, `statusSetzen` n ecrase aucun
  //  `bearbeiter` ni aucun `ts` : il n y en avait pas.
  //
  //  LA PREUVE EST DANS LA COLONNE, PAS DANS LA BOITE. Apres « Speichern » la
  //  boite se ferme ; ce qui doit avoir change, c est le `<select>` de la
  //  colonne « Stand » de la ligne ET la ligne de note
  //  `[data-testid="stand-notiz-<id>"]` que S68 a posee « pour que la raison
  //  ne soit pas a aller chercher ». On relit les deux.
  //
  //  ON REPOSE ENSUITE « neu » ET LA NOTE VIDE, ON LES RELIT TOUS LES DEUX
  //  dans la boite rouverte, et une remise en etat qui n aboutit pas rend
  //  FAIL : un vert paye par une piece laissee sale n est pas un vert. Ce qui
  //  reste alors au monde est dit mot pour mot dans `lu.rest`.
  // ==========================================================
  "verwaltung-datencenter-pruefen": async (page, o) => {
    const dz = await datencenterOeffnen(page, o);
    if (!dz.ok) return { statut: "BLOCKED", lu: dz.lu, grund: dz.grund };

    if (!dz.zeilen.length) {
      return { statut: "BLOCKED",
        lu: { bilanz: dz.bilanz, leiste: dz.leiste, text: await schirmText(page, 700) },
        grund: "le Datencenter ne rend aucune ligne de document (ni « Mein Bereich » ni « Ganzes Haus ») : la boite « Dokument prüfen » ne s ouvre sur rien" };
    }

    //  ⑧ LA SEULE PIECE SUR LAQUELLE CE CYCLE SE JOUE : une piece qui porte la
    //  MARQUE de la recette. « Vierge a l ecran » ne veut pas dire « sans
    //  enregistrement » — la demonstration, et les deux ancres qui la portent,
    //  sont en tete sous ⑧. Sur une piece du monde, « Speichern » puis
    //  « Speichern » ecrirait le `ts` de l instant et le `bearbeiter` du
    //  controle par-dessus ceux d un autre, et rien dans cet ecran ne les
    //  rendrait. On ne joue donc pas : on rend BLOCKED, et on dit quoi semer.
    const unberuehrt = dz.zeilen.filter((z) => (z.stand || "neu") === "neu" && !z.notiz && !z.standWeg);
    const reihe = unberuehrt.filter((z) => String(z.name || "").includes(MARKE)).slice(0, 6);
    if (!reihe.length) {
      const staende = {};
      for (const z of dz.zeilen) { const k = z.stand || "neu"; staende[k] = (staende[k] || 0) + 1; }
      //  LA PREUVE QUE LE GESTE EXISTE, SANS LE JOUER. Ouvrir la boite n ecrit
      //  rien (`setPruefen(d)` n est qu un etat de composant) : on en ouvre UNE
      //  sur une piece du monde, on releve ce qu elle offre — les quatre
      //  BEARB_STATUS, le champ de note, « Speichern » — et on la referme sans
      //  toucher a quoi que ce soit. Un BLOCKED doit dire ce que l ecran
      //  rendait, sinon il se lit comme un ecran absent.
      let angebot = null;
      if (unberuehrt.length) {
        const auf = await pruefDialogOeffnen(page, unberuehrt[0].id);
        if (auf.ok) {
          const d = auf.dialog || {};
          angebot = { auf: unberuehrt[0].name, status: d.status, notiz_leer: N(d.notiz || "") === "",
            stand_chip: d.standChip, knoepfe: d.knoepfe, gueltig_bis: d.gueltigBis };
          await pruefDialogSchliessen(page);
        } else angebot = { auf: unberuehrt[0].name, grund: auf.grund };
      }
      return { statut: "BLOCKED",
        lu: { zeilen_gesamt: dz.zeilen.length, staende,
          ohne_sichtbares_suivi: unberuehrt.length,
          mit_marke: dz.zeilen.filter((z) => String(z.name || "").includes(MARKE)).length,
          mit_notiz: dz.zeilen.filter((z) => z.notiz).length,
          mit_stand_weg: dz.zeilen.filter((z) => z.standWeg).length,
          gesehen: dz.zeilen.slice(0, 12).map((z) => ({ kategorie: z.kategorie, name: z.name, stand: z.stand, notiz: z.notiz, standWeg: z.standWeg })),
          boite_ouverte_sans_ecrire: angebot,
          bilanz: dz.bilanz, leiste: dz.leiste,
          schreibend: false,
          rest: "RIEN N A ETE ECRIT : aucune boite n a ete enregistree, aucun Bearbeitungsstand n a ete pose" },
        grund: `${dz.zeilen.filter((z) => String(z.name || "").includes(MARKE)).length
            ? `les pieces du Datencenter qui portent la marque « ${MARKE} » portent DEJA un suivi (un Stand autre que « neu », une note, ou le bouton « ✕ Stand entfernen ») : le cycle ne se rejoue pas par-dessus`
            : `aucune des ${dz.zeilen.length} pieces du Datencenter ne porte la marque « ${MARKE} »`}. Le cycle neu → in_bearbeitung → neu ne se joue que sur une piece VIERGE dont l enregistrement appartient a la recette. `
          + `POURQUOI PAS SUR UNE PIECE DU MONDE, alors que ${unberuehrt.length} d entre elles paraissent vierges : l ecran ne sait pas distinguer une piece SANS entree dans state:dateien_status d une piece dont l entree porte deja status:"neu" — meme « neu » affiche (chercher \`value={d.bearbStatus || "neu"}\` dans DatencenterView) et meme absence du bouton de retrait (chercher \`d.bearbStatus && d.bearbStatus !== "neu"\`). Or reposer « neu » apres « in_bearbeitung » n est pas un retour : \`statusSetzen\` remplace l enregistrement entier (chercher \`const neu = { ...S, [dateiId]: { status, ts: new Date().toISOString(), bearbeiter\` dans dateien/repository.js), donc il poserait le ts de l instant et le bearbeiter du controle par-dessus ceux de celui qui a ramene la piece (\`wiederherstellen\` pose justement une entree « neu » signee), plus deux lignes de Verlauf. Et « ✕ Stand entfernen » (\`statusEntfernen\`), le seul effaceur, detruirait cette entree au lieu de la rendre. `
          + `CE QUE LA PRECONDITION EXIGERAIT : une piece deposee au Datencenter sous un nom portant « ${MARKE} ». Cet ecran ne sait pas en deposer (il ne rend que 👁, 🔍, ✎ et 🗑) ; elle se seme par PERSONAL & KOSTEN › Personalakte › Dokumente & Scheine › ＋ Dokument, ou par un depot de Nachweis, sous un compte qui a ce droit` };
    }

    //  Le cycle de la fiche, un seul cran, et seulement celui qui AVANCE :
    //  neu → in_bearbeitung. On ne ramene jamais une piece en arriere, et on
    //  n archive rien (archiviert la sort du travail courant).
    const neuerStand = "in_bearbeitung";
    const notiz = MOTIF(`controle d ecran du ${await heuteAmSchirm(page)}`);

    //  On ouvre les candidates l une apres l autre : la BOITE est la seule a
    //  rendre la `value` brute des deux champs, et c est elle qui confirme que
    //  la piece est bien vierge (l ecran pourrait mentir par un format).
    const gepruefte = [];
    let ziel = null, dialogVorher = null;
    for (const z of reihe) {
      const auf = await pruefDialogOeffnen(page, z.id);
      if (!auf.ok) { gepruefte.push({ name: z.name, grund: auf.grund }); continue; }
      const d = auf.dialog || {};
      const rein = String(d.status || "") === "neu" && N(d.notiz || "") === "";
      gepruefte.push({ name: z.name, kategorie: z.kategorie, status: d.status, notiz_leer: N(d.notiz || "") === "" });
      if (rein) { ziel = z; dialogVorher = d; break; }
      await pruefDialogSchliessen(page);
    }
    if (!ziel) {
      return { statut: "BLOCKED",
        lu: { gepruefte, kandidaten: reihe.length, zeilen_gesamt: dz.zeilen.length, bilanz: dz.bilanz },
        grund: `les ${gepruefte.length} piece(s) de la recette que la colonne « Stand » annoncait vierges portent, dans leur boite, un etat ou une note : ${gepruefte.map((g) => `${g.name} → ${g.status || g.grund}`).join(" · ")}. On n ecrase pas un suivi pose par quelqu un, fut-ce sur une piece de la recette` };
    }
    if (dialogVorher == null || dialogVorher.status == null) {
      await pruefDialogSchliessen(page);
      return { statut: "BLOCKED", lu: { ziel: { id: ziel.id, name: ziel.name }, dialog: dialogVorher },
        grund: "la boite « Dokument prüfen » ne rend pas [data-testid=\"pruef-status\"] : l etat d origine de la piece est illisible, et on n en INVENTE pas un (« neu ») pour pouvoir le reposer" };
    }
    const vorher = { id: ziel.id, name: ziel.name,
      stand: dialogVorher.status, notiz: dialogVorher.notiz == null ? "" : dialogVorher.notiz,
      zeile_stand: ziel.stand, zeile_notiz: ziel.notiz, zeile_stand_weg: ziel.standWeg };

    const setzen = {
      stand: await selectSetzen(page, '[data-testid="pruef-status"]', null, { wert: neuerStand }),
      notiz: await feldSetzen(page, ".modal-bg", '[data-testid="pruef-notiz"]', 0, notiz),
    };
    if (!setzen.stand.ok || !setzen.notiz.ok) {
      await pruefDialogSchliessen(page);
      return { statut: "BLOCKED", lu: { ziel: vorher, dialog: dialogVorher, setzen },
        grund: `la boite « Dokument prüfen » n offre pas ses deux champs : ${[setzen.stand.grund, setzen.notiz.grund].filter(Boolean).join(" · ")}` };
    }
    const t0 = await toasts(page);
    const clic = await page.evaluate(() => {
      const b = document.querySelector('[data-testid="pruef-speichern"]');
      if (!b || b.disabled) return { ok: false, grund: "le bouton [data-testid=\"pruef-speichern\"] est absent ou ferme" };
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
      return { ok: true, label: String(b.innerText || "").trim() };
    });
    if (!clic.ok) {
      await pruefDialogSchliessen(page);
      return { statut: "BLOCKED", lu: { ziel: vorher, dialog: dialogVorher }, grund: clic.grund };
    }

    //  La boite se referme d elle-meme apres l ecriture (DokumentPruefDialog, chercher
    //  `onClose()` apres `onStand(`) : une boite restee ouverte dit que rien n est parti.
    const zu = await aufFaktWarten(page, (p) => p.evaluate(() => !document.querySelector(".modal-bg")), 30, 500);

    const gelesen = await faktOderRefus(page, t0, async () => {
      const jetzt = await datencenterLesen(page);
      const z = jetzt && jetzt.zeilen.find((x) => x.id === ziel.id);
      return z && z.stand === neuerStand && String(z.notiz || "").includes(notiz) ? { zeile: z, bilanz: jetzt.bilanz } : null;
    }, 45, 1000);

    const lu = {
      dokument: { id: ziel.id, name: ziel.name, kategorie: ziel.kategorie, bezug: ziel.bezug },
      dialog: dialogVorher, gepruefte,
      vorher, gesetzt: { stand: neuerStand, notiz },
      zeile_nachher: gelesen.ok ? gelesen.wert.zeile : (await datencenterLesen(page) || {}).zeilen,
      bilanz_vorher: dz.bilanz, bilanz_nachher: gelesen.ok ? gelesen.wert.bilanz : null,
      dialog_geschlossen: !!zu.ok,
      toasts: gelesen.toasts.map((t) => `${t.typ || "info"}: ${t.text}`),
      gewartet_s: gelesen.sekunden,
    };
    if (!gelesen.ok) {
      //  ON NE SORT PAS EN LAISSANT LA PIECE SALE. Ce chemin-la est le pire :
      //  l ecran ne redit pas le cran, mais l ecriture a tres bien pu passer
      //  (sous le balayage, une ecriture met une a trois minutes a se rendre
      //  visible). Le tour precedent rendait FAIL et s en allait — la piece
      //  restait « in_bearbeitung » avec la note de controle, sans que personne
      //  le sache. On REGARDE donc d abord ce que la boite porte vraiment :
      //  si elle est deja a son etat d origine, il n y a rien a defaire et on
      //  n ecrit pas (une ecriture pour rien reposerait un ts et un bearbeiter,
      //  chercher `const neu = { ...S, [dateiId]` dans dateien/repository.js) ;
      //  sinon on repose l origine, et le motif NOMME ce qui reste si le menage
      //  echoue.
      const aufraeumen = await standAufraeumen(page, ziel.id, vorher);
      await schreibungenAbwarten(page, 240);
      const dreck = aufraeumen.noetig && !aufraeumen.ok;
      const luR = { ...lu, aufraeumen,
        rest: dreck
          ? `LA PIECE « ${ziel.name} » (${ziel.id}) RESTE sur l etat « ${neuerStand} » avec la note de controle « ${notiz} ». Elle se nettoie a la main : PLANUNG › Datencenter › sa ligne › 🔍 Prüfen › Bearbeitungsstand « ${vorher.stand} » et champ « Notiz zur Prüfung » remis a « ${vorher.notiz || "(vide)"} » › Speichern`
          : (aufraeumen.noetig
            ? "la piece est revenue a son etat d origine apres coup : rien ne reste sur elle"
            : "la boite porte deja l etat d origine : l ecriture n a jamais pris, rien n a ete defait et rien n a ete repose") };
      //  Un refus de la porte reste BLOCKED — mais seulement si le menage n a
      //  rien trouve a defaire. Une piece laissee sale n est plus une porte qui
      //  refuse : c est un defaut, et il se rend en FAIL.
      return { statut: (gelesen.refus.length && !dreck) ? "BLOCKED" : "FAIL", lu: luR,
        grund: (gelesen.refus.length && !dreck)
          ? `la porte a refuse le Bearbeitungsstand : ${refusText(gelesen)}`
          : `la ligne « ${ziel.name} » ne redit ni l etat « ${neuerStand} » ni la note posee ${gelesen.sekunden} s apres « Speichern » (select de la colonne Stand et [data-testid="stand-notiz-${ziel.id}"])${dreck ? `. ET LA PIECE EST RESTEE SALE : ${aufraeumen.grund}` : ""}${gelesen.refus.length ? `. L ecran avait dit : ${refusText(gelesen)}` : ""}` };
    }

    // ---------- on repose l etat ET la note d origine, et on RELIT ----------
    const wiederhergestellt = await standZuruecklegen(page, ziel.id, vorher);
    await schreibungenAbwarten(page, 240);
    if (!wiederhergestellt.ok) {
      return { statut: "FAIL",
        lu: { ...lu, wiederhergestellt,
          rest: `la piece « ${ziel.name} » (${ziel.id}) RESTE sur l etat « ${neuerStand} » avec la note de controle « ${notiz} » : la remise en etat n a pas abouti` },
        grund: `le cran s est bien joue et s est bien relu, mais la piece n est PAS revenue a son etat d origine (« ${vorher.stand} » · note « ${vorher.notiz} ») : ${wiederhergestellt.grund}` };
    }
    return { statut: "PASS",
      lu: { ...lu, wiederhergestellt,
        rest: `⑧ la piece jouee porte la marque « ${MARKE} » : son enregistrement appartient a la recette, aucun suivi de quelqu un n a ete recouvert. L ecran redit exactement ce qu il disait avant : Stand « neu », aucune note, aucun « ✕ Stand entfernen ». CE QUI RESTE : une entree { status:"neu" } dans state:dateien_status et deux lignes de Verlauf (datei_status_in_bearbeitung puis datei_status_neu) signees du controle, sur cette piece de la recette et sur elle seule. On n a PAS presse « ✕ Stand entfernen » : ce bouton EFFACE l entree (chercher statusEntfernen dans dateien/repository.js), et il n est de toute facon pas rendu sur une piece revenue a « neu »` } };
  },

  // ==========================================================
  //  S90 · Datencenter › « 📨 Dokument anfordern »
  //
  //  La fiche : « Quand un Schein constate « abgelaufen » (ou proche de
  //  l etre) au Datencenter doit etre redemande au salarie qui en est le
  //  porteur. Boite « Dokument prüfen » → « 📨 Dokument anfordern » → frage()
  //  « Dokument beim Mitarbeiter anfordern? », champ « Grund / Hinweis
  //  (optional) ». Porte unterlageAnfordern(dok, {akteur, drole, notiz}) :
  //  refuse en silence sans porteur, ou sans droit. Cloche « ma:<maId> », id
  //  deterministe unterlage-angefordert:<dokId>, titre « Dokument läuft ab —
  //  bitte neues Dokument hochladen ». Trace unterlage_angefordert au
  //  Verlauf. » Et le bord : « l ecran ne dit jamais « envoye » quand rien
  //  n est parti ».
  //
  //  LE BOUTON N EXISTE QUE POUR UNE PIECE QUI A UN PORTEUR : `traegerVon(dok)`
  //  n est vrai que pour `herkunft.view === "stamm"`, c est a dire les
  //  Mitarbeiter-Dokumente de la Personalakte (chercher `export function traegerVon` dans datencenter/logic.js).
  //  Les Nachweise portent `view: "dokumente"` et n offrent donc PAS ce
  //  bouton : ce n est pas un defaut, c est la regle de la fiche. On ouvre donc
  //  le centre en portee « Ganzes Haus » — le porteur vit dans une categorie
  //  qui n est pas forcement celle de ce profil.
  //
  //  ET UN PORTEUR NE SUFFIT PAS : LE « QUAND » DE LA FICHE EST UNE ECHEANCE.
  //  Le titre de la cloche est ECRIT EN DUR — « Dokument läuft ab — bitte
  //  neues Dokument hochladen » (chercher ce titre dans datencenter/repository.js). Sur un
  //  papier valide jusqu au 31.12.2027, cette phrase est FAUSSE, elle part
  //  dans la messagerie d un homme reel, et rien ne l efface (l id est
  //  deterministe : elle ne se rejoue pas, elle ne se retire pas non plus).
  //
  //  OU LA CHERCHER, SANS OUVRIR DEUX CENTS BOITES (corrige le 17.09, 3e tour).
  //  Le 2e tour n ouvrait que les DOUZE premieres lignes de deux cent
  //  vingt-six et concluait « toutes valides ». La maison tient pourtant deja
  //  la liste : la section PRÜFUNG (`.sec-n` = 🔍) et son onglet
  //  « ⏳ N abgelaufen » nomment les pieces dont le jour de validite est passe,
  //  la plus anciennement echue d abord (chercher `abgelaufen` dans DokumentPruefung). On
  //  lit cette liste, on amene chaque ligne par la barre de recherche du
  //  centre, et on ouvre SA boite. Le repli — une piece qui expire dans les
  //  trente jours — garde le balayage de boites, elargi et compte.
  //
  //  LA PREUVE, ICI, EST CELLE QUE L ECRAN OFFRE VRAIMENT. Ni la cloche
  //  « ma:<maId> » ni la trace n°158 ne sont lisibles depuis ce compte (voir ⑤
  //  en tete). Restent DEUX faits d ecran, et ils suffisent a distinguer un
  //  envoi d un refus silencieux : le toast de succes, et la note que le
  //  dialogue REPOSE dans son champ — cette ligne (`if (grund) setNotiz(grund)`,
  //  DokumentPruefDialog, chercher `setNotiz(grund)`) n est atteinte que si la porte a rendu une
  //  Meldung ; un refus sort avant, par `if (!r) { … return; }`.
  // ==========================================================
  "verwaltung-datencenter-anfordern": async (page, o) => {
    const dz = await datencenterOeffnen(page, o, { ganzesHaus: true });
    if (!dz.ok) return { statut: "BLOCKED", lu: dz.lu, grund: dz.grund };
    if (!dz.zeilen.length) {
      return { statut: "BLOCKED", lu: { bilanz: dz.bilanz, leiste: dz.leiste },
        grund: "le Datencenter ne rend aucune ligne de document : la boite « Dokument prüfen » ne s ouvre sur rien" };
    }

    const heute = await heuteAmSchirm(page);
    const geprueft = [];
    let ziel = null, dialog = null, faelligkeit = null, wieGefunden = null;
    let mitTraeger = 0;

    /** Ouvre la boite d une ligne, releve porteur + echeance, et rend la piece
     *  quand les DEUX conditions de la fiche sont reunies. Chaque essai est
     *  referme proprement — une boite restee ouverte bloque le geste suivant. */
    const pruefen = async (z, woher) => {
      const auf = await pruefDialogOeffnen(page, z.id);
      if (!auf.ok) { geprueft.push({ woher, name: z.name, grund: auf.grund }); return false; }
      const f = ablaufLage(auf.dialog.gueltigBis, heute);
      if (auf.dialog.anfordern) mitTraeger += 1;
      geprueft.push({ woher, name: z.name, kategorie: z.kategorie, bezug: z.bezug,
        traeger: !!auf.dialog.anfordern, gueltig_bis: auf.dialog.gueltigBis, tage: f.tage });
      if (auf.dialog.anfordern && f.faellig) { ziel = z; dialog = auf.dialog; faelligkeit = f; wieGefunden = woher; return true; }
      await pruefDialogSchliessen(page);
      return false;
    };

    // ---------- ① la liste que la maison tient deja : ⏳ abgelaufen ----------
    const abgelaufen = await abgelaufeneLesen(page);
    for (const e of (abgelaufen.eintraege || []).slice(0, 8)) {
      if (ziel) break;
      const such = await sucheSetzen(page, e.name);
      if (!such.ok) break;
      const gefiltert = await datencenterLesen(page);
      const treffer = ((gefiltert && gefiltert.zeilen) || []).slice(0, 4);
      for (const z of treffer) { if (await pruefen(z, "⏳ abgelaufen")) break; }
    }
    //  L ecran est rendu comme il a ete trouve, quoi qu il arrive ensuite.
    await sucheSetzen(page, "");

    // ---------- ② le repli : ce qui expire dans les trente jours ----------
    if (!ziel) {
      const jetzt = await datencenterLesen(page);
      for (const z of ((jetzt && jetzt.zeilen) || dz.zeilen).slice(0, 24)) {
        if (ziel) break;
        if (geprueft.some((g) => g.name === z.name)) continue;
        await pruefen(z, "balayage");
      }
    }

    if (!ziel) {
      const mitDatum = geprueft.filter((g) => g.traeger);
      return { statut: "BLOCKED",
        lu: { geprueft, zeilen: dz.zeilen.length, mit_traeger: mitTraeger, heute,
          fenster_tage: ABLAUF_FENSTER_TAGE, bilanz: dz.bilanz,
          pruefung_reiter: abgelaufen.reiter ? abgelaufen.label : null,
          abgelaufen_gelistet: (abgelaufen.eintraege || []).map((e) => `${e.name} · ${e.zeile}`) },
        grund: `${ENTSCHEIDUNG_33}. ` + (mitTraeger
          ? `les ${mitTraeger} piece(s) a porteur ouvertes ici sont toutes VALIDES (echeances lues : ${mitDatum.map((g) => g.gueltig_bis || "ohne Ablaufdatum").join(", ")}) : reclamer l une d elles enverrait a un homme reel la cloche « Dokument läuft ab — bitte neues Dokument hochladen » (titre ecrit en dur ; chercher ce titre dans datencenter/repository.js) sur un papier qui ne se perime pas encore. Le « Quand » de la fiche est une echeance passee ou proche (${ABLAUF_FENSTER_TAGE} jours). ${abgelaufen.reiter ? `L onglet « ${abgelaufen.label} » de la section PRÜFUNG nomme ${(abgelaufen.eintraege || []).length} piece(s) echue(s), mais aucune d elles n a de porteur (traegerVon exige herkunft.view === "stamm")` : "La section PRÜFUNG ne rend AUCUN onglet « ⏳ abgelaufen » : aucune piece de la maison n est echue"}. La precondition — un Schein echu ou proche de l etre, PORTE par un Mitarbeiter — n existe pas dans ce monde ; elle se seme dans la Personalakte (Dokumente & Scheine › ＋ Dokument, champ « Ablaufdatum »), et ce lot ne la fabrique pas : un document non controle BLOQUE la planification et la liberation du salaire de cet homme (chercher la garde des documents manquants dans VerwaltungBereich), donc il casserait la campagne pour les autres lots`
          : `aucune des ${geprueft.length} pieces ouvertes ne rend le bouton [data-testid^="pruef-anfordern-"] : le centre ne montre, sous ce compte et en portee « Ganzes Haus », aucune piece dont l origine soit la Personalakte (traegerVon exige herkunft.view === "stamm") — sans porteur, le bouton n existe pas`) };
    }

    // 24.09.2026 — DECISION N°33 EN ATTENTE : aucune reclamation sur une piece
    // qui n est pas un objet du bloc BE. Une piece de la campagne arrivee a
    // echeance ferait partir la cloche ineffacable chez son porteur reel.
    if (!/BE-DOK/.test(`${JSON.stringify(ziel)} ${JSON.stringify(dialog || {})}`)) {
      await pruefDialogSchliessen(page);
      return { statut: "BLOCKED", lu: { ziel, dialog, faelligkeit, wie_gefunden: wieGefunden },
        grund: `${ENTSCHEIDUNG_33}. La piece a echeance trouvee (« ${ziel.name} », ${faelligkeit && faelligkeit.tage != null ? `${faelligkeit.tage} jour(s)` : "echeance lue"}) n est pas un objet du bloc BE : elle n est pas reclamee.` };
    }
    const grund = MOTIF("reclamation de la piece a son porteur, controle d ecran");
    const t0 = await toasts(page);
    const clic = await page.evaluate(() => {
      const b = document.querySelector('[data-testid^="pruef-anfordern-"]');
      if (!b || b.disabled) return { ok: false, grund: "le bouton [data-testid^=\"pruef-anfordern-\"] est absent ou ferme" };
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
      return { ok: true, label: String(b.innerText || "").replace(/\s+/g, " ").trim(), testid: b.getAttribute("data-testid") };
    });
    if (!clic.ok) {
      await pruefDialogSchliessen(page);
      return { statut: "BLOCKED", lu: { ziel, dialog }, grund: clic.grund };
    }

    const ja = await frageJa(page, { eingabe: grund });
    if (!ja.ok) {
      await frageAbbrechen(page);
      await pruefDialogSchliessen(page);
      return { statut: "BLOCKED", lu: { ziel, dialog, frage: ja.frage }, grund: `la question « Dokument beim Mitarbeiter anfordern? » n a pas abouti : ${ja.grund}` };
    }

    //  L EFFET, deux fois : le toast, et la note reposee dans le champ.
    const neu = await neuerToast(page, t0, 30);
    const notizZurueck = await aufFaktWarten(page, (p) => p.evaluate((g) => {
      const el = document.querySelector('[data-testid="pruef-notiz"]');
      return el && String(el.value || "").includes(g) ? String(el.value) : null;
    }, grund), 25, 700);

    const refus = neu.filter((t) => t.typ === "err" || t.typ === "warn");
    const lu = {
      dokument: { id: ziel.id, name: ziel.name, kategorie: ziel.kategorie, bezug: ziel.bezug },
      dialog, geprueft, knopf: clic.label, testid: clic.testid,
      //  POURQUOI CETTE PIECE-LA : son echeance, et elle seule, fait de la
      //  reclamation le geste de la fiche — et par quel chemin on l a trouvee.
      gefunden_durch: wieGefunden,
      pruefung_reiter: abgelaufen.reiter ? abgelaufen.label : null,
      gueltig_bis: dialog.gueltigBis, tage_bis_ablauf: faelligkeit.tage,
      lage: faelligkeit.tage != null && faelligkeit.tage < 0 ? "abgelaufen" : "laeuft bald ab",
      heute, fenster_tage: ABLAUF_FENSTER_TAGE,
      frage: ja.frage, grund,
      notiz_zurueck: notizZurueck.ok ? notizZurueck.wert : null,
      toasts: neu.map((t) => `${t.typ || "info"}: ${t.text}`),
      gewartet_s: notizZurueck.sekunden,
      rest: "un ajout seul : une cloche chez le porteur (id deterministe unterlage-angefordert:<dokId> — un rejeu n en fait pas deux) et une ligne au Verlauf. Le fichier n est pas touche, la boite est refermee SANS « Speichern » : la note de reclamation n est pas ecrite sur la piece",
      nicht_lesbar: "la cloche « ma:<maId> » (prioritaet wichtig) et la trace unterlage_angefordert vivent chez le Mitarbeiter et au Verlauf : ni l un ni l autre n est au menu du profil verwaltung (DISPO_ALLOW)",
    };
    //  On referme sans « Speichern » : la note de reclamation n est pas le
    //  sujet de CETTE fonction, et l ecrire changerait l etat de la piece.
    await pruefDialogSchliessen(page);

    if (refus.length) {
      return { statut: "BLOCKED", lu,
        grund: `l ecran dit que rien n est parti : ${refus.map((t) => t.text).join(" · ")} (la porte unterlageAnfordern refuse en silence sans porteur ou sans droit ; l ecran, lui, le nomme)` };
    }
    if (!notizZurueck.ok) {
      return { statut: "FAIL", lu,
        grund: `ni refus ni preuve : le champ « Notiz zur Prüfung » ne porte pas le motif ${notizZurueck.sekunden} s apres l envoi, alors que le dialogue le repose (setNotiz) des que la porte rend une Meldung` };
    }
    return { statut: "PASS", lu };
  },

  // ==========================================================
  //  S90 · Bestätigungen › « WER HAT FÜR WEN BESTÄTIGT »
  //
  //  La fiche : « Choisir un Mitarbeiter dans le selecteur. Lecture pure de
  //  state:conf2 … Lecture pure de state:warueck … Tableau « Tag · Baustelle ·
  //  Stand · Kanal · wer hat bestatigt · wann », plus le compteur
  //  « Stellvertretend bestatigt ». » Aucune ecriture, aucune porte.
  //
  //  UNE LECTURE SE JOUE : on va a l ecran, on choisit un homme du monde, et
  //  on relit ce que la fiche annonce. Le selecteur porte les ids internes de
  //  l app en valeur et le NOM en texte : on choisit par le nom du monde
  //  (`maName`) et par son EGALITE STRICTE, jamais par un id devine ni par une
  //  inclusion, qui elit un homonyme.
  //
  //  ET L ABSENCE DE LIGNE N EST PAS UN ROUGE. La fiche ne promet de vacation
  //  confirmee pour personne ; elle demande au contraire a l ecran de DIRE
  //  l absence plutot que de la simuler. Les quinze hommes du cahier sont donc
  //  essayes, et si aucun ne porte de reponse en `state:conf2`, c est la
  //  precondition qui manque : BLOCKED, jamais FAIL.
  //
  //  DEUX ENTREES DE MENU PORTENT LE MEME LIBELLE : `unbest` (le board de
  //  KOMMUNIKATION) et `bestaetigungen` (la Personalakte). On navigue par
  //  `data-view`, sinon le clic tombe sur la premiere (lecon S02).
  // ==========================================================
  "verwaltung-bestaetigungen": async (page, o) => {
    const nav = await zuAnsicht(page, o, "PERSONAL & KOSTEN", "Bestätigungen", "bestaetigungen");
    if (!nav.ok) return { statut: "BLOCKED", lu: { aktiv: nav.aktiv }, grund: nav.grund };

    const da = await aufFaktWarten(page, (p) => p.evaluate(() => !!document.querySelector('[data-testid="bestaetigungen-ma"]')), 25, 500);
    if (!da.ok) {
      return { statut: "BLOCKED",
        lu: { aktiv: nav.aktiv, sektionen: await sektionsTitel(page), text: await schirmText(page, 700) },
        grund: "l ecran atteint ne rend pas le selecteur [data-testid=\"bestaetigungen-ma\"] : ce n est pas l onglet Bestätigungen de la Personalakte" };
    }

    const lesen = () => page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll(".sec")].find((s) => s.querySelector('[data-testid="bestaetigungen-ma"]'));
      if (!sec) return null;
      const t = [...sec.querySelectorAll("table")][0] || null;
      const kopf = t ? [...t.querySelectorAll("thead th")].map((th) => n(th.innerText)) : [];
      const zeilen = t ? [...t.querySelectorAll("tbody tr")].map((tr) => {
        const tds = [...tr.querySelectorAll("td")];
        if (tds.length < 6) return { leer: n(tr.innerText) };
        const chip = tds[2].querySelector(".kf-chip");
        const vertretung = !!tds[4].querySelector(".kf-chip.orange");
        return {
          tag: n(tds[0].innerText), baustelle: n(tds[1].innerText),
          stand: chip ? n(chip.innerText) : n(tds[2].innerText),
          standKlasse: chip ? String(chip.className || "") : null,
          kanal: n(tds[3].innerText), wer: n(tds[4].innerText), stellvertretend: vertretung,
          wann: n(tds[5].innerText),
        };
      }) : [];
      const zaehler = sec.querySelector('[data-testid="bestaetigungen-vertreten"]');
      const rueck = [...sec.querySelectorAll(".kf-liste .kf-item")].map((it) => ({
        titel: n((it.querySelector(".kf-item-t") || {}).innerText || ""),
        quelle: n((it.querySelector(".kf-chip") || {}).innerText || ""),
        hinweis: n((it.querySelector(".hint") || {}).innerText || ""),
      }));
      return {
        titel: n((sec.querySelector(".sec-t") || {}).innerText || ""),
        untertitel: [...sec.querySelectorAll(".sec-t")].map((x) => n(x.innerText)),
        kopf, zeilen, stellvertretend_zaehler: zaehler ? n(zaehler.innerText) : null,
        rueckmeldungen: rueck,
        leer: n((sec.querySelector(".empty") || {}).innerText || "") || null,
        laedt: !!sec.querySelector(".vw-skel"),
      };
    });

    //  On essaie LES QUINZE hommes du monde jusqu a en trouver un dont la
    //  campagne a laisse des reponses : l ecran doit REDIRE un fait, pas
    //  seulement se peindre. Quatre ne suffisaient pas — et quatre hommes sans
    //  confirmation enregistree peignaient en rouge un ecran sain.
    //
    //  LE NOM SE COMPARE EN ENTIER (`genau`). Le repli par inclusion de
    //  `selectSetzen` elit un homonyme — et un verdict qui nomme alors
    //  quelqu un d autre ment sur la personne autant que sur l ecran. Le
    //  `<select>` porte l id INTERNE de l app en valeur (BestaetigungenTab,
    //  chercher `value={m.id}`), pas la clef du cahier : le nom du monde
    //  (« M01 Jonas Weber ») est ici la seule prise sure, et il est unique.
    const kandidaten = (DATENSATZ.mitarbeiter || []).map((m) => m.id);
    const versuche = [];
    let treffer = null;
    for (const maId of kandidaten) {
      const name = maName(maId);
      const wahl = await selectSetzen(page, '[data-testid="bestaetigungen-ma"]', null, { text: name, genau: true });
      if (!wahl.ok) {
        //  Le selecteur de cet ecran porte son propre `data-testid` ; s il ne
        //  propose pas exactement le nom du monde, on le dit avec ses options.
        versuche.push({ maId, name, grund: wahl.grund, optionen: (wahl.optionen || []).slice(0, 20).map((x) => x.text) });
        continue;
      }
      await warten(900);
      const geladen = await aufFaktWarten(page, async () => {
        const s = await lesen();
        return s && !s.laedt ? s : null;
      }, 25, 700);
      const stand = geladen.ok ? geladen.wert : await lesen();
      versuche.push({ maId, name, zeilen: (stand && stand.zeilen.length) || 0,
        rueckmeldungen: (stand && stand.rueckmeldungen.length) || 0,
        stellvertretend: (stand && stand.stellvertretend_zaehler) || null });
      const echte = (stand && stand.zeilen.filter((z) => !z.leer)) || [];
      if (echte.length) { treffer = { maId, name, stand, zeilen: echte }; break; }
    }

    if (!treffer) {
      //  CE N EST PAS UN DEFAUT DE L ECRAN. La fiche ne promet de ligne pour
      //  personne : elle decrit une lecture pure de state:conf2, et dit que
      //  l ecran DIT l absence au lieu de la simuler — ce qu il fait
      //  (« Keine erfasste Bestätigung für diesen Mitarbeiter. »), et ce que
      //  la recette lit correctement. Quinze hommes sans confirmation
      //  enregistree, c est une precondition qui manque, pas un rouge.
      const abgelehnt = versuche.filter((v) => v.grund);
      return { statut: "BLOCKED",
        lu: { versuche, gefragt: versuche.length, letzter_schirm: await lesen(), aktiv: nav.aktiv,
          schreibend: false },
        grund: abgelehnt.length === versuche.length && versuche.length
          ? `le selecteur [data-testid="bestaetigungen-ma"] ne propose exactement AUCUN des ${versuche.length} noms du cahier : ${(versuche[0].optionen || []).slice(0, 6).join(" · ") || "aucune option lue"}`
          : `l ecran s ouvre, le selecteur accepte les ${versuche.length} hommes du monde, et aucun ne porte de vacation confirmee dans state:conf2 : la precondition de cette lecture — au moins une Bestätigung enregistree — n existe pas sous ce compte. L ecran le DIT lui-meme au lieu de peindre une liste vide, ce que la fiche lui demande` };
    }

    //  La signature en vertretung est la raison d etre de cet onglet : on la
    //  nomme quand elle est la, on dit qu elle n y est pas sinon.
    const vertreten = treffer.zeilen.filter((z) => z.stellvertretend);
    return { statut: "PASS",
      lu: {
        mitarbeiter: treffer.name, versuche,
        titel: treffer.stand.titel, abschnitte: treffer.stand.untertitel,
        kopf: treffer.stand.kopf,
        zeilen_gesamt: treffer.zeilen.length,
        zeilen: treffer.zeilen.slice(0, 6),
        stellvertretend_zaehler: treffer.stand.stellvertretend_zaehler,
        stellvertretend_zeilen: vertreten.slice(0, 3),
        rueckmeldungen: treffer.stand.rueckmeldungen.slice(0, 4),
        rueckmeldungen_gesamt: treffer.stand.rueckmeldungen.length,
        schreibend: false,
        rest: "lecture seule : cet onglet n offre aucun bouton, aucune porte d ecriture (chercher `BestaetigungenTab`, aucun `btn-prim` n y est rendu) — rien n a ete ecrit",
      } };
  },

  // ==========================================================
  //  S91 · Unterkunft › contrats & paiements — co-ecriture
  //
  //  La fiche : « Ecran Unterkunft (vue unterkunft) → portes du module …
  //  Avant : droit darfSchreiben("unterkunft", drole, schreibRechte) —
  //  SCHREIB_BEREICHE.unterkunft.standard = ["master","chefin","einsatzleiter",
  //  "verwaltung","unterkunft"] … « les anciens detenteurs restent : … la
  //  Verwaltung tient les CONTRATS » … Chaque ecriture est nommee et datee. »
  //  Et le bord : « le detail complet de ce module appartient a la fiche du
  //  profil dedie ; ici, seule la part que la Verwaltung PARTAGE est decrite. »
  //
  //  CE QUE LA VERWALTUNG PARTAGE, C EST LE CONTRAT : c est donc le contrat
  //  qui se joue, du cote ecriture, sous CE compte. On cree un Vertrag et on
  //  le termine — les deux gestes que la carte offre a un role habilite — et
  //  la relecture se fait sur la carte elle-meme.
  //
  //  POURQUOI L AUTORITE EST COPIEE EN ENTIER, ET POURQUOI ON TERMINE AUSSITOT.
  //  Depuis le n°253, le contrat fait AUTORITE sur la maison — et pas
  //  seulement sur son loyer. `vertragAktivAm` (unterkunft/logic.js) trie par
  //  `von` DECROISSANT et prend le premier : un contrat pose aujourd hui
  //  devient donc l autorite. Copier le seul montant ne suffisait pas :
  //  `vertragsZeitraum` rend AUSSI le TERME, d ou sortent `vertragsEndeAm`,
  //  l alerte « endet_bald / abgelaufen » (`vertragsHinweis`) et la fin de vie
  //  de `monatsKostenAm` (`if (ende && mois > ende) return 0`). Un `bis` laisse
  //  vide effacait donc, pour une maison reelle, la fin de son engagement et
  //  son alarme — et la Kuendigungsfrist de 30 jours posee par la recette
  //  fabriquait en prime une pastille « ✂ kündbar bis » qui n appartenait a
  //  personne.
  //
  //  DONC : la recette ne pose un contrat QUE la ou elle peut en copier un.
  //  Elle cherche la maison du cahier dont une carte porte un contrat ACTIF
  //  qui COUVRE le jour — c est a dire, a l ecran, ce que `vertragAktivAm`
  //  elirait — et elle en copie le total (Miete = betrag + nebenkosten lu dans
  //  la pastille, Nebenkosten et Kaution a 0 : meme somme), son `von` ET son
  //  `bis`, avec une Kuendigungsfrist de 0 jour (`kuendigungsDeadline` rend
  //  alors null : aucune pastille inventee). Elu ou non, son contrat rend le
  //  meme euro, le meme DEBUT et le meme terme que celui qu il double — les
  //  trois se relisent sur la carte, et une divergence sort en FAIL. Sans une
  //  telle maison : BLOCKED.
  //
  //  ET IL N EXISTE AUCUN CHEMIN QUI RENDE LA MAIN ENTRE LA CREATION ET LA
  //  CLOTURE. « Beendet » sort le contrat des DEUX lectures (`vertragAktivAm`
  //  et `vertragsZeitraum` ecartent le statut Beendet) : la clotûre est donc
  //  retentee jusqu a trois fois, et son echec sort en FAIL avec le contrat
  //  reste actif nomme en tete du rapport — jamais en un BLOCKED qui s en
  //  remettrait au pupitre. La regle 13 du module interdit de supprimer un
  //  contrat — il reste documente, et c est ce que la fiche dit.
  //
  //  LA PORTE DE RETOUR SE REGARDE AVANT (lecon G, ajoutee a la relecture du
  //  23.09). Le ⏹ est rendu sous `darfIchSchreiben && !beendet`, le meme
  //  drapeau que la carte « + Neuer Vertrag » : la carte de l autorite, qui est
  //  active, doit donc le porter. On le CONSTATE sur elle avant d ecrire quoi
  //  que ce soit ; s il manque, rien n est cree et le verdict est BLOCKED.
  //
  //  ET UN TOUR PRECEDENT SE RAMASSE AVANT D EN OUVRIR UN NOUVEAU (regle E).
  //  Deux cartes peuvent porter le meme nom : celle du jour et celle, terminee,
  //  d un tour passe. Le code d avant creait puis cherchait « la premiere carte
  //  qui porte ce nom » — il retombait sur la TERMINEE, n y trouvait pas de ⏹,
  //  tournait trois fois a vide et rendait FAIL, pendant que le contrat NEUF
  //  restait actif sur une maison du monde. Desormais :
  //   · une carte marquee encore ACTIVE est terminee, et c est tout le geste ;
  //   · une carte du JOUR deja terminee est RELUE, et rien n est ecrit ;
  //   · la carte creee et la carte a fermer sont cherchees par leur ETAT
  //     (active pour la relecture de la creation, porteuse d un ⏹ pour la
  //     clotûre), jamais par le seul nom.
  // ==========================================================
  "verwaltung-unterkunft-vertrag": async (page, o) => {
    const nav = await zuAnsicht(page, o, "UNTERKUNFT & FAHRTEN", "Unterkunft", "unterkunft");
    if (!nav.ok) return { statut: "BLOCKED", lu: { aktiv: nav.aktiv }, grund: nav.grund };

    //  Les quatre onglets du cockpit sont dans un ordre FIXE (UnterkunftBereich,
    //  chercher la table des quatre onglets : Übersicht, Unterkünfte, Baustellen, Verträge & Zahlungen).
    //  On vise l index 3 et on rend le libelle lu, quel qu il soit.
    const reiterDa = await aufFaktWarten(page, (p) => p.evaluate(() => document.querySelectorAll(".uk-bereich .seg2 button").length >= 4), 30, 700);
    if (!reiterDa.ok) {
      return { statut: "BLOCKED",
        lu: { aktiv: nav.aktiv, knoepfe: await knoepfe(page, 20), text: await schirmText(page, 600) },
        grund: "l ecran Unterkunft ne rend pas ses quatre onglets (.uk-bereich .seg2 button) en 30 s" };
    }
    const reiter = await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const bs = [...document.querySelectorAll(".uk-bereich .seg2 button")];
      const b = bs[3];
      if (!b) return { ok: false, grund: "l onglet d index 3 (Verträge & Zahlungen) n existe pas", reiter: bs.map((x) => n(x.innerText)) };
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
      return { ok: true, label: n(b.innerText), reiter: bs.map((x) => n(x.innerText)) };
    });
    if (!reiter.ok) return { statut: "BLOCKED", lu: { aktiv: nav.aktiv, reiter: reiter.reiter }, grund: reiter.grund };
    await warten(1500);

    //  La vue des contrats se repere par le pictogramme 📄 de son en-tete.
    const lesen = () => page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll(".sec")].find((s) => {
        const ic = s.querySelector(".sec-h > .sec-n");
        return ic && n(ic.innerText) === "📄";
      });
      if (!sec) return null;
      const karten = [...sec.querySelectorAll(".uk-karte")].map((k, i) => {
        const name = n((k.querySelector(".uk-name") || {}).innerText || "");
        const chips = [...k.querySelectorAll(".uk-kopf .wchip")].map((c) => ({ text: n(c.innerText), klasse: String(c.className || "") }));
        const fakten = [...k.querySelectorAll(".uk-fakten span")].map((x) => n(x.innerText));
        //  Le titre est `📄 ${haus.name} · ${v.partner}` (vertragBezeichnung,
        //  unterkunft/logic.js) : un `includes` sur lui attrape aussi un
        //  contrat d une AUTRE maison dont le partenaire porte le nom
        //  cherche. Seul le PREMIER SEGMENT est le nom de la maison.
        const ohneIc = name.replace(/^📄\s*/, "");
        const hausName = ohneIc.split(" · ")[0];
        //  `📆 {v.von} → {v.bis || "offen"}` : les dates y sont en ISO brut
        //  (le mot « offen », lui, est traduit — on ne le lit jamais). Une
        //  date se reconnait donc a sa FORME, pas a la langue d a cote.
        const zeit = fakten.find((t) => t.indexOf("📆") === 0) || "";
        const daten = zeit.match(/\d{4}-\d{2}-\d{2}/g) || [];
        const pfeil = zeit.split("→");
        const bisRoh = (pfeil[1] || "").match(/\d{4}-\d{2}-\d{2}/);
        return {
          i, name, hausName, chips, fakten,
          zeitraum: zeit,
          von: (pfeil[0] || "").match(/\d{4}-\d{2}-\d{2}/) ? (pfeil[0].match(/\d{4}-\d{2}-\d{2}/))[0] : (daten[0] || null),
          bis: bisRoh ? bisRoh[0] : null,
          beendet: chips.some((c) => c.klasse.includes("slate")) || String(k.className || "").includes("uk-karte-dim"),
          geld: chips.map((c) => c.text).find((t) => /€/.test(t)) || null,
          dim: String(k.className || "").includes("uk-karte-dim"),
          formular: !!k.querySelector(".fgrid"),
          aktionen: [...k.querySelectorAll(".uk-akt button")].map((b) => n(b.innerText)),
          hinweis: n((k.querySelector(".uk-akt .hint") || {}).innerText || ""),
        };
      });
      return {
        titel: n((sec.querySelector(".sec-t") || {}).innerText || ""),
        karten,
        formularKarte: karten.findIndex((k) => k.formular),
        leer: n((sec.querySelector(".empty") || {}).innerText || "") || null,
      };
    });

    const vorher = await lesen();
    if (!vorher) {
      return { statut: "BLOCKED",
        lu: { reiter: reiter.reiter, gewaehlt: reiter.label, sektionen: await sektionsTitel(page) },
        grund: "l onglet ouvert ne rend aucune section dont l en-tete porte le pictogramme 📄 (VERTRÄGE)" };
    }
    if (vorher.formularKarte < 0) {
      const nurLesen = vorher.karten.map((k) => k.hinweis).filter(Boolean)[0] || null;
      return { statut: "BLOCKED",
        lu: { reiter: reiter.reiter, gewaehlt: reiter.label, karten: vorher.karten.slice(0, 6), hinweis: nurLesen },
        grund: `l ecran n offre PAS la carte « + Neuer Vertrag » : darfSchreiben("unterkunft", <role de cette session>) refuse la co-ecriture des contrats (chercher \`darfIchSchreiben\` dans UnterkunftVertraege)${nurLesen ? ` — l ecran dit : « ${nurLesen} »` : ""}` };
    }

    const heute = await heuteAmSchirm(page);
    const partner = `${MARKE} ${heute}`;

    /**
     * ⏹ LA CLOTURE, ECRITE UNE SEULE FOIS — parce qu elle sert a DEUX endroits :
     * apres la creation du tour courant, et pour ramasser un contrat qu un tour
     * precedent a laisse actif. Trois essais, l etat lu dans la PASTILLE
     * (`.wchip.slate`) et dans `uk-karte-dim`, jamais dans le bouton.
     *
     * LA CARTE VISEE EST CELLE QUI PORTE ENCORE LE ⏹ : deux cartes peuvent
     * porter le meme nom (celle d aujourd hui et celle, terminee, d un tour
     * precedent), et `includes` seul elirait la terminee — le geste tournerait
     * alors trois fois a vide pendant qu un contrat VIVANT reste sur une maison
     * du monde. Une carte terminee n a plus de ⏹ (`darfIchSchreiben && !beendet`
     * dans UnterkunftVertraege) : c est la prise qui les separe.
     */
    const beendenSchleife = async (suchtext) => {
      const endeVersuche = [];
      let beendet = null;
      for (let i = 0; i < 3 && !beendet; i++) {
        const t1 = await toasts(page);
        const klickEnde = await page.evaluate((txt) => {
          const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
          const passend = [...document.querySelectorAll(".uk-karte")]
            .filter((x) => n((x.querySelector(".uk-name") || {}).innerText || "").includes(txt));
          if (!passend.length) return { ok: false, grund: "la carte du contrat de la recette a disparu avant la clotûre" };
          //  ⏹ n est traduit par aucune langue — il suffit. PAS DE REPLI PAR
          //  RANG : `bs[1]` pressait `📅 Zahlungsplan bis heute` le jour ou
          //  l ordre des boutons changerait, c est a dire fabriquait un
          //  echeancier de loyers REELS sur une maison du monde, que la garde
          //  G8 interdit ensuite de retirer sans motif.
          const mitEnde = passend
            .map((k) => ({ k, b: [...k.querySelectorAll(".uk-akt button")].filter((x) => !x.disabled).find((x) => n(x.innerText).startsWith("⏹")) }))
            .find((x) => x.b);
          if (!mitEnde) return { ok: false, grund: `aucune des ${passend.length} carte(s) portant ce nom n offre de bouton de clotûre (⏹ Vertrag beenden)`,
            gesehen: passend.map((k) => [...k.querySelectorAll(".uk-akt button")].map((x) => n(x.innerText))) };
          mitEnde.b.scrollIntoView({ block: "center", behavior: "instant" }); mitEnde.b.click();
          return { ok: true, label: n(mitEnde.b.innerText) };
        }, suchtext);
        if (!klickEnde.ok) { endeVersuche.push({ i, grund: klickEnde.grund, gesehen: klickEnde.gesehen }); await warten(2500); continue; }

        const grundEnde = MOTIF("clotûre du contrat de controle, la maison retrouve son autorite d avant");
        const ja = await frageJa(page, { eingabe: grundEnde });
        if (!ja.ok) {
          await frageAbbrechen(page);
          endeVersuche.push({ i, grund: `la question « Vertrag beenden? » n a pas abouti : ${ja.grund}`, frage: ja.frage });
          await warten(2500); continue;
        }
        const gelesen = await faktOderRefus(page, t1, async () => {
          const jetzt = await lesen();
          const k = jetzt && jetzt.karten.find((x) => x.name.includes(suchtext) && x.beendet);
          return k ? { karte: k, anzahl: jetzt.karten.length } : null;
        }, 45, 1000);
        if (gelesen.ok) { beendet = { karte: gelesen.wert.karte, anzahl: gelesen.wert.anzahl, frage: ja.frage, toasts: gelesen.toasts, sekunden: gelesen.sekunden }; break; }
        endeVersuche.push({ i, frage: ja.frage, sekunden: gelesen.sekunden,
          grund: gelesen.refus.length
            ? `la porte a refuse la clotûre : ${refusText(gelesen)}`
            : `la carte ne porte pas la pastille « Beendet » (.wchip.slate) ${gelesen.sekunden} s apres le oui`,
          toasts: gelesen.toasts.map((t) => `${t.typ || "info"}: ${t.text}`) });
        await warten(2500);
      }
      return { beendet, endeVersuche };
    };

    // ---------- E · CE QUE CE LOT A DEJA POSE, AVANT D EN POSER UN AUTRE ----
    //  REJOUER NE DUPLIQUE PAS, ET NE LAISSE RIEN DERRIERE. Le nom du contrat
    //  porte la marque du lot ET le jour (« <marque> 2026-10-07 ») :
    //   · une carte marquee ENCORE ACTIVE est un contrat qu un tour precedent
    //     n a pas su terminer — sur une maison du MONDE. On ne fabrique surtout
    //     pas le second : on termine celui-la, et le verdict porte sur cette
    //     clotûre. C est le ramassage que la version precedente ne faisait pas :
    //     elle recreait, puis sa recherche par `includes` retombait sur la vieille
    //     carte terminee, tournait trois fois a vide et rendait FAIL — pendant
    //     que le contrat neuf restait actif sur la maison.
    //   · une carte du JOUR deja terminee est le geste complet du tour
    //     precedent : on la RELIT et on rend PASS sur cette relecture. Rien
    //     n est ecrit.
    const eigeneKarten = vorher.karten.filter((k) => !k.formular && k.name.includes(MARKE));
    const nochAktiv = eigeneKarten.find((k) => !k.beendet) || null;
    if (nochAktiv) {
      //  Le nom de la carte est `📄 {maison} · {partenaire}` : le PARTENAIRE
      //  (« <marque> <jour> ») est ce qui n appartient qu a ce lot. Sans lui,
      //  la marque seule sert de prise — elle ne nomme, elle non plus, que des
      //  contrats de la recette.
      const eigenerSuchtext = nochAktiv.name.replace(/^📄\s*/, "").split(" · ").slice(1).join(" · ") || MARKE;
      const { beendet, endeVersuche } = await beendenSchleife(eigenerSuchtext);
      await schreibungenAbwarten(page, 45);
      const luR = { ausTourVorher: true, herkunft: "un tour precedent avait laisse ce contrat de controle ACTIF : on le termine au lieu d en creer un second",
        haus: nochAktiv.hausName, angelegt: { name: nochAktiv.name, chips: nochAktiv.chips, fakten: nochAktiv.fakten },
        bis_am_schirm: nochAktiv.bis || null, betrag_am_schirm: nochAktiv.geld || null,
        beenden_versuche: endeVersuche, beendet: beendet ? beendet.karte : null,
        reiter: reiter.reiter, gewaehlt: reiter.label, schreibend: true };
      if (!beendet) {
        return { statut: "FAIL",
          lu: { ...luR, karten: (await lesen() || {}).karten,
            rest: `LE CONTRAT « ${nochAktiv.name} » EST TOUJOURS ACTIF sur ${nochAktiv.hausName} apres ${endeVersuche.length} tentative(s). Il reste a le terminer A LA MAIN : UNTERKUNFT & FAHRTEN › Unterkunft › onglet « Verträge & Zahlungen » › sa carte › ⏹ Vertrag beenden, motif obligatoire. La regle 13 du module interdit de le supprimer` },
          grund: `la clotûre du contrat de controle laisse par un tour precedent n a pas abouti : ${endeVersuche.map((v) => v.grund).join(" · ")}` };
      }
      return { statut: "PASS",
        lu: { ...luR,
          rest: "le contrat de controle d un tour precedent est ferme : Beendet, il sort de vertragAktivAm ET de vertragsZeitraum, et la maison retrouve exactement l autorite d avant. Il reste DOCUMENTE (regle 13). Ce tour n a RIEN CREE" } };
    }
    const schonBeendet = eigeneKarten.find((k) => k.beendet && k.name.includes(partner)) || null;
    if (schonBeendet) {
      return { statut: "PASS",
        lu: { ausTourVorher: true, partner, haus: schonBeendet.hausName,
          herkunft: "le geste a deja ete joue en entier aujourd hui : la carte du jour porte deja la pastille Beendet. On la RELIT, on n en pose pas une seconde",
          angelegt: { name: schonBeendet.name, chips: schonBeendet.chips, fakten: schonBeendet.fakten, aktionen: schonBeendet.aktionen },
          bis_am_schirm: schonBeendet.bis || null, betrag_am_schirm: schonBeendet.geld || null,
          beendet: schonBeendet, reiter: reiter.reiter, gewaehlt: reiter.label, schreibend: false,
          rest: "rien n a ete ecrit par ce tour : le contrat de controle du jour etait deja cree ET termine, et il reste documente (regle 13)" } };
    }

    // ---------- l autorite a DOUBLER, copiee en entier ----------
    const haeuser = DATENSATZ.unterkuenfte || [];
    //  Ce que `vertragAktivAm` elirait, lu a l ecran : parmi les cartes de
    //  CETTE maison (premier segment du titre, jamais une inclusion), celles
    //  qui ne sont pas Beendet et dont la periode couvre le jour ; la plus
    //  recente par `von` gagne, exactement comme le tri du module.
    const moegliche = [];
    const gesehene = vorher.karten.filter((x) => !x.formular)
      .map((x) => ({ haus: x.hausName, von: x.von, bis: x.bis, beendet: x.beendet, geld: x.geld }));
    for (const h of haeuser) {
      const deckend = vorher.karten.filter((x) => !x.formular && !x.beendet
        && x.hausName === h.name
        && x.von && x.von <= heute && (!x.bis || x.bis >= heute));
      if (!deckend.length) continue;
      const a = deckend.sort((p, q) => String(q.von || "").localeCompare(String(p.von || "")))[0];
      const z = a.geld ? zahl(a.geld) : null;
      if (z == null) continue;
      moegliche.push({ haus: h, autoritaet: a, betrag: z,
        quelle: `vertrag_am_schirm (« ${a.geld} », von ${a.von} → ${a.bis || "offen"})` });
    }
    let haus = null, autoritaet = null, betrag = null, quelle = null;
    if (moegliche.length) ({ haus, autoritaet, betrag, quelle } = moegliche[0]);
    if (!haus) {
      return { statut: "BLOCKED",
        lu: { heute, haeuser: haeuser.map((h) => h.name), karten: gesehene.slice(0, 10) },
        grund: `aucune maison du cahier ne porte, a l ecran, un contrat ACTIF qui couvre le ${heute} et dont le montant se lise. La recette ne pose un contrat que la ou elle peut en COPIER un — montant ET terme : sur une maison sans contrat, le sien deviendrait l autorite de `
          + `\`vertragsZeitraum\`, ferait naitre un terme la ou la fiche en donnait un autre (ou aucun), et \`monatsKostenAm\` tomberait a 0 des le mois suivant ce terme invente. La precondition manque` };
    }

    //  La carte « + Neuer Vertrag » est la SEULE de la section 📄 qui porte une
    //  grille de saisie. La section REGELN (⚙) en porte une AUSSI des que le
    //  formulaire des seuils est ouvert — ce lot ne l ouvre jamais, mais une
    //  ecriture ne se cantonne pas par une promesse de composant (③) : la
    //  racine 📄 rend impossible d ecrire les seuils du module a la place du
    //  contrat, comme la racine 🛒 le fait sur l ecran PSA.
    const VERTRAG_SEK = "📄";
    const formSel = ".fgrid";

    //  Le `<select>` porte l IDENTIFIANT en valeur (`<option value={u.id}>`,
    //  UnterkunftVertraege, chercher `🏠 {u.name}`) et le cahier en connait un — mais l app a le
    //  sien, et ce n est PAS celui du cahier. Restait le nom, et c est la que
    //  le 2e tour s est casse : l option s ecrit `🏠 {u.name}`, l egalite
    //  stricte contre « VT2609-U01 Mannheim » echouait sur le seul
    //  pictogramme, et le refus disait « aucune option nommee exactement … ».
    //  Un format qui ne colle pas se lit comme une absence. `selectSetzen`
    //  compare desormais AUSSI le texte prive de son pictogramme de tete —
    //  toujours en egalite ENTIERE, donc aucun homonyme ne passe.
    //  Et si cette maison-la n est pas proposee, on essaie les AUTRES maisons
    //  qui portent une autorite a copier, au lieu de s arreter a la premiere.
    let hausWahl = null, gewaehlt = null, optionen = [];
    const wahlVersuche = [];
    for (const m of moegliche) {
      const r = await selectSetzen(page, formSel, 0, { wert: m.haus.id, text: m.haus.name, genau: true, sek: VERTRAG_SEK });
      if (r.optionen) optionen = r.optionen;
      wahlVersuche.push({ haus: m.haus.name, haus_id: m.haus.id, ok: !!r.ok, grund: r.grund || null });
      if (r.ok) { hausWahl = r; gewaehlt = m; break; }
    }
    if (!gewaehlt) {
      return { statut: "BLOCKED",
        lu: { versuche: wahlVersuche, optionen: optionen.map((x) => `${x.wert} · ${x.text}`).slice(0, 20),
          karten: gesehene.slice(0, 10) },
        grund: `le select « Unterkunft » du formulaire ne propose aucune des ${moegliche.length} maison(s) qui portent, a l ecran, une autorite a copier : ${wahlVersuche.map((v) => `${v.haus} → ${v.grund}`).join(" · ")}. Ce que le select offre vraiment : ${optionen.map((x) => x.text).slice(0, 8).join(" · ") || "aucune option lue"}` };
    }
    ({ haus, autoritaet, betrag, quelle } = gewaehlt);

    //  ⑨ LA PORTE DE RETOUR, CONSTATEE AVANT DE POSER (lecon G du 17.09).
    //  Poser un `<select>` n ecrit rien — on est donc encore AVANT le seul
    //  geste qui touche le monde, et c est ici, sur la carte EXACTEMENT
    //  doublee, que la porte du retour se regarde. `UnterkunftVertraege` rend
    //  le ⏹ sous `darfIchSchreiben && !beendet`, le drapeau meme qui rend la
    //  carte de saisie : une carte active DOIT donc le porter. On le REGARDE
    //  au lieu de le deduire, et s il manque, on ne cree rien du tout sur une
    //  maison du monde plutot que de decouvrir apres coup qu on ne saura pas
    //  refermer (c est exactement le Storno du 17.09, en plus cher).
    if (!(autoritaet.aktionen || []).some((a) => String(a).startsWith("⏹"))) {
      return { statut: "BLOCKED",
        lu: { haus: haus.name, autoritaet: { name: autoritaet.name, aktionen: autoritaet.aktionen, hinweis: autoritaet.hinweis },
          karten: gesehene.slice(0, 10), schreibend: false,
          rest: "RIEN N A ETE CREE : aucun contrat n a ete pose sur une maison du monde" },
        grund: `la carte active « ${autoritaet.name} » n offre PAS le bouton de clotûre ⏹ (boutons lus : ${(autoritaet.aktionen || []).join(" · ") || "aucun"}${autoritaet.hinweis ? ` — l ecran dit : « ${autoritaet.hinweis} »` : ""}) : la porte de RETOUR du geste n est pas rendue a ce profil, et on ne pose pas un contrat sur une maison du monde sans savoir le terminer (chercher « ⏹ » et « darfIchSchreiben && !beendet » dans UnterkunftVertraege)` };
    }

    //  LE TERME SE COPIE COMME LE MONTANT. `bis` vide voudrait dire « offen »
    //  et effacerait la fin d engagement de la maison des que ce contrat
    //  serait elu. Et la Kuendigungsfrist reste a 0 : `kuendigungsDeadline`
    //  rend alors null, donc aucune pastille « ✂ kündbar bis » inventee.
    //
    //  ET LE DEBUT SE COPIE AUSSI (ajoute le 23.09). Le tour precedent posait
    //  `von = heute`. Or `vertragsZeitraum` (chercher `export function vertragsZeitraum`
    //  dans unterkunft/logic.js) rend le { von, bis } du contrat ELU : pendant
    //  toute la vie du contrat de controle, la maison annoncait donc un debut
    //  d engagement qui n etait pas le sien — lu par `aktivAb` / `monateVon`,
    //  affiche par UnterkunftHaeuser (chercher `const zeitraum = vertragsZeitraum(`).
    //  Sur un contrat reste actif parce que la clotûre a echoue, ce faux debut
    //  survit. En copiant `von`, le double rend EXACTEMENT le meme
    //  { von, bis, euro } que l autorite : elu ou non, la maison lit la meme
    //  chose. Le tri de `vertragAktivAm` est `von` DECROISSANT — a `von` egal,
    //  quel que soit celui des deux qui gagne, la lecture est identique.
    const vonKopiert = autoritaet.von || heute;
    const posen = {
      partner: await feldSetzen(page, formSel, 'input:not([type="number"]):not([type="date"])', 0, partner, VERTRAG_SEK),
      von: await feldSetzen(page, formSel, 'input[type="date"]', 0, vonKopiert, VERTRAG_SEK),
      bis: await feldSetzen(page, formSel, 'input[type="date"]', 1, autoritaet.bis || "", VERTRAG_SEK),
      miete: await feldSetzen(page, formSel, 'input[type="number"]', 0, String(betrag), VERTRAG_SEK),
      nebenkosten: await feldSetzen(page, formSel, 'input[type="number"]', 1, "0", VERTRAG_SEK),
      kaution: await feldSetzen(page, formSel, 'input[type="number"]', 2, "0", VERTRAG_SEK),
      frist: await feldSetzen(page, formSel, 'input[type="number"]', 3, "0", VERTRAG_SEK),
    };
    const fehlend = Object.entries(posen).filter(([, r]) => !r.ok).map(([k, r]) => `${k}: ${r.grund}`);
    if (fehlend.length) {
      return { statut: "BLOCKED", lu: { posen, karten: vorher.karten.slice(0, 6) },
        grund: `le formulaire « + Neuer Vertrag » n offre pas ${fehlend.join(" · ")}` };
    }

    const t0 = await toasts(page);
    //  Le clic aussi se cantonne a la section 📄 : hors d elle, `button.btn-prim`
    //  d une carte a grille est le « Speichern » des REGELN du module.
    const anlegen = await page.evaluate((sek) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll(".sec")].find((s) => {
        const ic = s.querySelector(".sec-h > .sec-n");
        return ic && n(ic.innerText) === sek;
      });
      if (!sec) return { ok: false, grund: `la section « ${sek} » (VERTRÄGE) a disparu avant l enregistrement` };
      const k = [...sec.querySelectorAll(".uk-karte")].find((x) => x.querySelector(".fgrid"));
      const b = k && k.querySelector("button.btn-prim");
      if (!b || b.disabled) return { ok: false, grund: "le bouton « Anlegen » de la carte « + Neuer Vertrag » est absent ou ferme" };
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
      return { ok: true, label: n(b.innerText) };
    }, VERTRAG_SEK);
    if (!anlegen.ok) return { statut: "BLOCKED", lu: { posen }, grund: anlegen.grund };

    //  La carte ATTENDUE est celle qui vient de naitre, donc ACTIVE. Prendre la
    //  premiere qui porte le nom eliraint une carte terminee d un tour
    //  precedent, et le geste se relirait alors sur le mauvais contrat.
    const angelegt = await faktOderRefus(page, t0, async () => {
      const jetzt = await lesen();
      const k = jetzt && jetzt.karten.find((x) => x.name.includes(partner) && !x.beendet);
      return k ? { karte: k, anzahl: jetzt.karten.length } : null;
    }, 45, 1000);
    if (!angelegt.ok) {
      //  RIEN N A ETE CREE : c est le seul endroit ou la fonction peut encore
      //  rendre la main sans avoir a terminer quoi que ce soit.
      return { statut: angelegt.refus.length ? "BLOCKED" : "FAIL",
        lu: { haus: haus.name, partner, betrag, betrag_quelle: quelle,
          toasts: angelegt.toasts.map((t) => `${t.typ || "info"}: ${t.text}`), karten: (await lesen() || {}).karten },
        grund: angelegt.refus.length
          ? `la porte a refuse le Vertrag : ${refusText(angelegt)}`
          : `aucune carte « ${haus.name} · ${partner} » ${angelegt.sekunden} s apres « Anlegen » : l ecriture de la Verwaltung dans le domaine unterkunft ne se relit pas` };
    }
    const meine = angelegt.wert.karte;
    const aktivChip = meine.chips.find((c) => c.klasse.includes("green"));
    const geldChip = meine.geld;
    const betragOk = hatBetrag(geldChip || "", betrag);
    //  LA COPIE SE RELIT, ELLE AUSSI : meme somme, meme terme que l autorite
    //  doublee. Sans cela, « le loyer ne bouge pas » ne serait qu une
    //  intention ecrite en commentaire.
    const termOk = String(meine.bis || "") === String(autoritaet.bis || "");
    //  Le debut copie se relit dans la meme pastille `📆 von → bis`, en ISO
    //  brut. Un `von` qui ne serait pas celui de l autorite ferait dire a la
    //  maison, tant que ce contrat vit, un debut d engagement invente.
    const vonOk = String(meine.von || "") === String(vonKopiert || "");

    // ---------- ⏹ Vertrag beenden — le second geste de la carte ----------
    //  A PARTIR D ICI, AUCUN RETOUR ANTICIPE. Un contrat existe sur une maison
    //  du monde ; tant qu il n est pas Beendet, la fonction ne rend pas la
    //  main. La clotûre est donc une boucle, et son echec un FAIL qui NOMME ce
    //  qui reste — pas un BLOCKED qui s en remet a la lecture d un rapport.
    await schreibungenAbwarten(page, 45);
    const { beendet, endeVersuche } = await beendenSchleife(partner);
    await schreibungenAbwarten(page, 45);

    const lu = {
      haus: haus.name, haus_id: haus.id, partner, von: vonKopiert,
      autoritaet_kopiert: { name: autoritaet.name, von: autoritaet.von, bis: autoritaet.bis, geld: autoritaet.geld },
      betrag, betrag_quelle: quelle, betrag_am_schirm: geldChip, betrag_gelesen: betragOk,
      bis_gesetzt: autoritaet.bis || null, bis_am_schirm: meine.bis || null, term_gelesen: termOk,
      von_gesetzt: vonKopiert, von_am_schirm: meine.von || null, von_gelesen: vonOk,
      kuendigungsfrist_tage: 0,
      reiter: reiter.reiter, gewaehlt: reiter.label,
      karten_vorher: vorher.karten.length,
      angelegt: { name: meine.name, chips: meine.chips, fakten: meine.fakten, aktionen: meine.aktionen },
      aktiv_chip: aktivChip ? aktivChip.text : null,
      beenden_versuche: endeVersuche,
      frage_beenden: beendet ? beendet.frage : null,
      beendet: beendet ? beendet.karte : null,
      toasts: [...angelegt.toasts, ...(beendet ? beendet.toasts : [])].map((t) => `${t.typ || "info"}: ${t.text}`),
      gewartet_s: { anlegen: angelegt.sekunden, beenden: beendet ? beendet.sekunden : null },
      rest: "le contrat reste DOCUMENTE (regle 13 du module : un Vertrag ne se supprime pas). Beendet, il sort de vertragAktivAm ET de vertragsZeitraum : la maison retrouve exactement l autorite d avant, montant ET terme. Aucun Zahlungsplan n a ete engendre, donc aucune echeance, aucun euro.",
      nicht_lesbar: "les cloches « unterkunft_vertrag_beendet » partent aux profils UNTERKUNFT_VERTRAG_EMPFAENGER ; ce compte ne les relit pas",
    };
    if (!beendet) {
      return { statut: "FAIL",
        lu: { ...lu, karten: (await lesen() || {}).karten,
          rest: `LE CONTRAT « ${partner} » EST RESTE ACTIF sur ${haus.name} apres ${endeVersuche.length} tentative(s) de clotûre. Il a ete pose en COPIE de l autorite en place (${quelle}) : montant identique, debut identique (von ${vonKopiert}), terme identique (bis ${autoritaet.bis || "offen"}), Kuendigungsfrist 0 — la maison lit donc, par vertragAktivAm ET par vertragsZeitraum, le meme euro, le meme debut et le meme terme qu avant. CE QUE L ECRAN A VRAIMENT RELU sur la carte : von « ${meine.von || "?"} » (attendu « ${vonKopiert} », ${vonOk ? "conforme" : "DIVERGENT"}), bis « ${meine.bis || "offen"} » (${termOk ? "conforme" : "DIVERGENT"}), montant « ${geldChip || "aucun"} » (${betragOk ? "conforme" : "DIVERGENT"}) — une divergence ici veut dire que la maison annonce, tant que ce contrat vit, une donnee que personne n avait ecrite. Il reste a le terminer A LA MAIN : UNTERKUNFT & FAHRTEN › Unterkunft › onglet « Verträge & Zahlungen » › sa carte › ⏹ Vertrag beenden, motif obligatoire ; la regle 13 interdit de le supprimer` },
        grund: `la clotûre n a pas abouti : ${endeVersuche.map((v) => v.grund).join(" · ")}` };
    }
    if (!betragOk) {
      return { statut: "FAIL", lu,
        grund: `le contrat cree et relu ne porte pas le montant pose : attendu ${eur(betrag)}, la carte a rendu « ${geldChip || "aucun montant"} »` };
    }
    if (!termOk) {
      return { statut: "FAIL", lu,
        grund: `le contrat cree et relu ne porte pas le TERME copie : attendu « ${autoritaet.bis || "offen"} », la carte a rendu « ${meine.bis || "offen"} » — pendant sa vie, ce contrat aurait dit de la maison une fin d engagement que personne n avait ecrite` };
    }
    if (!vonOk) {
      return { statut: "FAIL", lu,
        grund: `le contrat cree et relu ne porte pas le DEBUT copie : attendu « ${vonKopiert} », la carte a rendu « ${meine.von || "aucune date"} » — `
          + `\`vertragsZeitraum\` rend le { von, bis } du contrat elu, donc pendant sa vie ce contrat aurait fait annoncer a la maison un debut d engagement que personne n avait ecrit` };
    }
    return { statut: "PASS", lu };
  },
};

// ============================================================
//  LA COMMANDE DE LA RECETTE — fabriquer l objet du geste S89, et lui seul.
// ============================================================

/** La section 🛒 de l ecran PSA, telle qu un `evaluate` la retrouve. */
const BESTELL_SEK = "🛒";
const bestellFormularDa = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll(".sec")].find((s) => {
    const ic = s.querySelector(".sec-h > .sec-n");
    return ic && n(ic.innerText) === "🛒";
  });
  return !!(sec && sec.querySelector(".kf-item.blau .fp-form"));
});

/**
 * Ouvre le formulaire des Bestellungen et y depose LA commande de controle :
 * article LIBRE (aucun stock ne bouge), 1 piece, 0,00 €, statut « offen ».
 * Sans livraison, elle n ecrit ni stock ni Kostenposition — rien que l oracle
 * attende.
 *
 * ③ TOUTE ECRITURE EST CANTONNEE A LA SECTION 🛒. Le formulaire d ARTICLE de
 * cet ecran porte exactement les memes prises (`.kf-item.blau .fp-form`,
 * `button.btn-prim`) et se rend AVANT celui des Bestellungen
 * (chercher dans VerwaltungBereich `value={artForm.` puis `value={bestForm.` : le formulaire d ARTICLE se rend AVANT celui des Bestellungen) : vise globalement, un ✎ laisse
 * ouvert sur une ligne de stock suffit pour que la recette ecrive un ARTICLE
 * DU MONDE, avec un bestand pris pour une menge. La racine 🛒 le rend
 * impossible, au lieu de s en remettre au hasard d un `<select>` manquant.
 *
 * ⑦ LA CREATION EST AUSSI LA SONDE DU MOIS. `psaBestellungSpeichern` appelle
 * `monatsWache(b.datum)` AVANT d ecrire quoi que ce soit (verwaltung/
 * repository.js, chercher `await monatsWache(b && b.datum)`) : un mois clos fait un toast `err` qui NOMME le mois,
 * et le magasin reste intact — le formulaire, lui, reste ouvert avec ses
 * valeurs (chercher `setBestForm(null); }` : il n arrive qu au succes). On essaie donc
 * les dates l une apres l autre, et chaque refus enseigne un mois de plus.
 * La date CHOISIE devient la clef du nom (« <marque> <date> ») : c est elle
 * qui distinguera cette commande de celles des laufs precedents.
 *
 * Rend { ok, zeile, datum, bezeichnung, versuche, toasts, sekunden } ou
 * { ok:false, ergebnis, versuche } — le verdict tout fait, parce qu un refus
 * doit nommer ce que l ecran offrait.
 */
async function bestellungAnlegen(page, { lesen, marke, lieferant, kandidaten }) {
  const vorher = await lesen();
  const versuche = [];
  const raus = (statut, lu, grund) => ({ ok: false, versuche, ergebnis: { statut, lu: { ...lu, versuche }, grund } });

  const formularOeffnen = async () => {
    if (await bestellFormularDa(page)) return { ok: true, schon: true };
    const auf = await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll(".sec")].find((s) => {
        const ic = s.querySelector(".sec-h > .sec-n");
        return ic && n(ic.innerText) === "🛒";
      });
      const b = sec && [...sec.querySelectorAll(".sec-h button")].find((x) => !x.disabled);
      if (!b) return { ok: false, grund: "aucun bouton actif dans l en-tete de la section 🛒 (« ＋ Bestellung »)" };
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
      return { ok: true, label: n(b.innerText) };
    });
    if (!auf.ok) return auf;
    const da = await aufFaktWarten(page, bestellFormularDa, 15, 400);
    return da.ok ? { ok: true }
      : { ok: false, grund: "le formulaire de Bestellung (.kf-item.blau .fp-form DANS la section 🛒) ne s est pas ouvert en 15 s" };
  };

  const auf = await formularOeffnen();
  if (!auf.ok) return raus("BLOCKED", { vorher }, auf.grund);

  const FORM = ".kf-item.blau .fp-form";
  //  17.09 : le formulaire ne s ouvre PLUS pre-regle sur le premier article du
  //  stock — le bouton « ＋ Bestellung » pose `artikelId: ""` (chercher
  //  « setBestForm({ artikelId: "" » dans VerwaltungBereich). On pose quand
  //  meme la valeur "" (« — frei (ohne Bestandsbuchung) — ») : c est ce qui
  //  fait paraitre le champ « Bezeichnung (frei) », et une recette ne se repose
  //  pas sur l etat initial d un composant qu une autre fenetre reecrit.
  const artikelFrei = await selectSetzen(page, FORM, 0, { wert: "", sek: BESTELL_SEK });
  if (!artikelFrei.ok) {
    return raus("BLOCKED", { vorher, artikelFrei },
      `le select « Artikel » du formulaire des Bestellungen refuse la valeur libre : ${artikelFrei.grund}`);
  }
  await warten(400);

  for (const datum of kandidaten) {
    //  Un refus precedent a pu refermer le formulaire (il ne le fait pas
    //  aujourd hui, mais on ne pose pas un geste sur une promesse de composant).
    const wieder = await formularOeffnen();
    if (!wieder.ok) return raus("BLOCKED", { vorher, datum }, wieder.grund);
    if (wieder.schon !== true) await selectSetzen(page, FORM, 0, { wert: "", sek: BESTELL_SEK });

    const bezeichnung = `${marke} ${datum}`;
    //  Les champs se visent par leur TYPE dans le formulaire, jamais par leur
    //  libelle : l ordre est fixe dans le composant (Bezeichnung, Lieferant
    //  pour le texte ; Menge, Betrag pour les nombres ; Datum pour la date) et
    //  aucune langue ne le deplace.
    const posen = {
      bezeichnung: await feldSetzen(page, FORM, 'input:not([type="number"]):not([type="date"])', 0, bezeichnung, BESTELL_SEK),
      menge: await feldSetzen(page, FORM, 'input[type="number"]', 0, "1", BESTELL_SEK),
      lieferant: await feldSetzen(page, FORM, 'input:not([type="number"]):not([type="date"])', 1, lieferant, BESTELL_SEK),
      betrag: await feldSetzen(page, FORM, 'input[type="number"]', 1, "0", BESTELL_SEK),
      datum: await feldSetzen(page, FORM, 'input[type="date"]', 0, datum, BESTELL_SEK),
      status: await selectSetzen(page, FORM, 1, { wert: "offen", sek: BESTELL_SEK }),
    };
    const fehlend = Object.entries(posen).filter(([, r]) => !r.ok).map(([k, r]) => `${k}: ${r.grund}`);
    if (fehlend.length) {
      return raus("BLOCKED", { vorher, posen, datum }, `le formulaire de Bestellung n offre pas ${fehlend.join(" · ")}`);
    }

    const t0 = await toasts(page);
    const speichern = await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll(".sec")].find((s) => {
        const ic = s.querySelector(".sec-h > .sec-n");
        return ic && n(ic.innerText) === "🛒";
      });
      if (!sec) return { ok: false, grund: "la section 🛒 a disparu avant l enregistrement" };
      const b = sec.querySelector(".kf-item.blau button.btn-prim");
      if (!b || b.disabled) return { ok: false, grund: "le bouton « Speichern » du formulaire des Bestellungen est absent ou ferme" };
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
      return { ok: true, label: n(b.innerText) };
    });
    if (!speichern.ok) return raus("BLOCKED", { vorher, posen, datum }, speichern.grund);

    //  LE FAIT, C EST LA LIGNE — pas le clic, pas le compteur d en-tete
    //  (REZEPTE §7.17). Et le refus de la porte se releve PENDANT l attente
    //  (⑥), pas 45 s plus tard quand le toast a disparu.
    const angelegt = await faktOderRefus(page, t0, async () => {
      const jetzt = await lesen();
      const z = jetzt && jetzt.zeilen.find((x) => x.artikel.includes(bezeichnung));
      return z ? { zeile: z, anzahl: jetzt.anzahl } : null;
    }, 45, 1000);
    if (angelegt.ok) {
      versuche.push({ datum, ok: true });
      return { ok: true, zeile: angelegt.wert.zeile, datum, bezeichnung,
        versuche, toasts: angelegt.toasts, sekunden: angelegt.sekunden };
    }
    const monat = monatAusText(angelegt.refus.map((t) => t.text).join(" "));
    versuche.push({ datum, ok: false, monat,
      grund: angelegt.refus.length ? refusText(angelegt) : `aucune ligne « ${bezeichnung} » apres ${angelegt.sekunden} s` });
    //  Un refus qui NOMME un mois est la sonde qui a parle : on passe au
    //  candidat suivant. Tout autre refus est un vrai defaut — on sort.
    if (!monat) {
      return raus(angelegt.refus.length ? "BLOCKED" : "FAIL",
        { vorher, bezeichnung, datum, toasts: angelegt.toasts.map((t) => `${t.typ || "info"}: ${t.text}`), nachher: await lesen() },
        angelegt.refus.length
          ? `la porte a refuse la Bestellung de la recette : ${refusText(angelegt)}`
          : `aucune ligne « ${bezeichnung} » dans la table des Bestellungen apres ${angelegt.sekunden} s — la precondition du geste 🗑/↩ n existe pas`);
    }
    await warten(1500);
  }

  return raus("BLOCKED", { vorher, kandidaten },
    `aucune des ${kandidaten.length} dates essayees (${kandidaten.join(", ")}) ne tombe dans un mois ouvert : la porte refuse la CREATION elle-meme (chercher \`await monatsWache(b && b.datum)\` dans verwaltung/repository.js) en nommant ${versuche.map((v) => v.monat).filter(Boolean).join(", ") || "son mois"}. Rouvrir un mois n appartient pas a ce profil — le domaine « abschluss » nomme master, chefin et lohn (roles.js, chercher \`abschluss: { label: "Monatsabschluss"\`) : STEUERUNG › Monat & Statistik › « Monat wieder öffnen », puis un motif obligatoire avant que « Öffnen » ne s active (MonatsAbschluss, chercher le motif obligatoire de « Monat wieder öffnen »)`);
}

// ============================================================
//  LE DATENCENTER — ce que les deux fonctions S90 partagent : atteindre
//  l ecran, lire ses lignes, ouvrir et refermer la boite de controle.
//  Ecrit ici, en bas, pour que la table des gestes se lise d abord.
// ============================================================

/** Les lignes du centre, telles que l ecran les rend. L id du document se lit
 *  sur le bouton « 🔍 Prüfen » (`data-testid="pruefen-<id>"`), l etat dans le
 *  `<select>` de la colonne « Stand », la note dans
 *  `[data-testid="stand-notiz-<id>"]`. Aucun mot traduit n entre ici. */
const datencenterLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll(".sec")].find((s) => {
    const ic = s.querySelector(".sec-h > .sec-n");
    return ic && n(ic.innerText) === "🗄";
  });
  if (!sec) return null;
  const zeilen = [];
  for (const tr of sec.querySelectorAll("table tbody tr")) {
    const knopf = tr.querySelector('button[data-testid^="pruefen-"]');
    if (!knopf) continue;
    const id = String(knopf.getAttribute("data-testid") || "").replace(/^pruefen-/, "");
    const tds = [...tr.querySelectorAll("td")];
    const sel = tr.querySelector("td select");
    const notiz = tr.querySelector('[data-testid^="stand-notiz-"]');
    zeilen.push({
      id,
      kategorie: n((tds[0] || {}).innerText || ""),
      name: n((tds[1] || {}).innerText || ""),
      bezug: n((tds[2] || {}).innerText || ""),
      datum: n((tds[3] || {}).innerText || ""),
      von: n((tds[4] || {}).innerText || ""),
      stand: sel ? String(sel.value || "") : null,
      standText: sel && sel.options[sel.selectedIndex] ? n(sel.options[sel.selectedIndex].text) : null,
      notiz: notiz ? n(notiz.innerText).replace(/^✎\s*/, "") : "",
      //  ⑧ LA TROISIEME ABSENCE. `[data-testid="stand-weg-<id>"]` (« ✕ Stand
      //  entfernen ») n est rendu que sous `d.bearbStatus && d.bearbStatus
      //  !== "neu"` (chercher cette garde dans DatencenterView). ATTENTION : son
      //  absence NE PROUVE PAS qu aucune entree n existe — une entree
      //  `status:"neu"` la cache aussi. Voir ⑧ en tete : c est pour cela que
      //  S90 (pruefen) ne joue que sur une piece de la recette.
      standWeg: !!tr.querySelector('[data-testid^="stand-weg-"]'),
    });
  }
  const leiste = [...sec.querySelectorAll(".dz-leiste")][0];
  return {
    titel: n((sec.querySelector(".sec-t") || {}).innerText || ""),
    bilanz: [...sec.querySelectorAll(".kpi")].map((k) => ({
      wert: n((k.querySelector(".kv") || {}).innerText || ""),
      label: n((k.querySelector(".kl") || {}).innerText || ""),
    })),
    leiste: leiste ? [...leiste.querySelectorAll("button")].map((b) => ({ text: n(b.innerText), gedrueckt: b.getAttribute("aria-pressed") === "true" })) : [],
    zeilen,
    leer: n((sec.querySelector(".empty") || {}).innerText || "") || null,
    laedt: !!sec.querySelector(".vw-skel"),
  };
});

/** Presse un bouton de la barre `.dz-leiste` du centre par son RANG — l ordre
 *  des trois est fixe dans le composant (Mein Bereich, Ganzes Haus, Nur
 *  unerledigte ; chercher `dz-leiste` dans DatencenterView) et aucune langue
 *  ne le deplace. */
const leisteKlicken = (page, rang) => page.evaluate((r) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll(".sec")].find((s) => {
    const ic = s.querySelector(".sec-h > .sec-n");
    return ic && n(ic.innerText) === "🗄";
  });
  const b = sec && [...sec.querySelectorAll(".dz-leiste")][0].querySelectorAll("button")[r];
  if (!b) return false;
  b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
  return true;
}, rang);

/** Atteint le Datencenter, ouvre la portee la plus large qui donne des lignes,
 *  et rend { ok, zeilen, bilanz, leiste }. Un echec nomme ce qu il a vu.
 *  `ganzesHaus` force la portee large des le depart : S90 (anfordern) cherche
 *  une piece a porteur, et le porteur vit dans la Personalakte — une categorie
 *  qui n est pas forcement du domaine de ce profil. */
async function datencenterOeffnen(page, o, { ganzesHaus = false } = {}) {
  const nav = await zuAnsicht(page, o, "PLANUNG", "Datencenter", "datencenter");
  if (!nav.ok) return { ok: false, lu: { aktiv: nav.aktiv }, grund: nav.grund };

  const da = await aufFaktWarten(page, async () => {
    const s = await datencenterLesen(page);
    return s && !s.laedt ? s : null;
  }, 30, 700);
  if (!da.ok) {
    return { ok: false,
      lu: { aktiv: nav.aktiv, sektionen: await sektionsTitel(page), text: await schirmText(page, 700) },
      grund: "l ecran atteint ne rend aucune section dont l en-tete porte le pictogramme 🗄 (DATENCENTER) en 30 s" };
  }
  let stand = da.wert;

  //  Le filtre « Nur unerledigte » cacherait la ligne des qu on la passe en
  //  « bearbeitet » : on le releve d abord, pour ne pas prendre une ligne
  //  filtree pour une ligne perdue. Les trois boutons de cette barre sont dans
  //  un ordre fixe (Mein Bereich, Ganzes Haus, Nur unerledigte).
  if (stand.leiste[2] && stand.leiste[2].gedrueckt) {
    await leisteKlicken(page, 2);
    await warten(900);
    stand = (await datencenterLesen(page)) || stand;
  }
  //  « Mein Bereich » d abord — c est la portee de la fiche (les categories
  //  reservees a la Verwaltung). Vide, ou quand l appelant demande la maison
  //  entiere, on ouvre « Ganzes Haus » plutot que de conclure a une absence.
  const breiter = ganzesHaus ? !(stand.leiste[1] && stand.leiste[1].gedrueckt) : !stand.zeilen.length;
  if (breiter) {
    await leisteKlicken(page, 1);
    await warten(1200);
    const weiter = await aufFaktWarten(page, async () => {
      const s = await datencenterLesen(page);
      return s && !s.laedt && s.zeilen.length ? s : null;
    }, 25, 800);
    stand = weiter.ok ? weiter.wert : ((await datencenterLesen(page)) || stand);
  }
  return { ok: true, zeilen: stand.zeilen, bilanz: stand.bilanz, leiste: stand.leiste, titel: stand.titel };
}

/**
 * LA BARRE DE RECHERCHE DU CENTRE (`.dz-leiste .inp.search` ; chercher
 * `input.search` dans DatencenterView). Elle REDUIT `dz.sichtbar` : `filtereDokumente` compare la saisie
 * au nom, a la Zuordnung, au « Von » et au libelle de categorie
 * (chercher `filtereDokumente` dans datencenter/logic.js). C est la seule facon d amener une piece du
 * fond d une liste de deux cents sans ouvrir deux cents boites.
 * Une chaine vide la remet a zero — l ecran doit etre rendu comme trouve.
 */
async function sucheSetzen(page, wert) {
  const r = await page.evaluate((v) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sec = [...document.querySelectorAll(".sec")].find((s) => {
      const ic = s.querySelector(".sec-h > .sec-n");
      return ic && n(ic.innerText) === "🗄";
    });
    const el = sec && sec.querySelector(".dz-leiste input.search");
    if (!el) return { ok: false, grund: "le Datencenter ne rend pas son champ de recherche (.dz-leiste input.search)" };
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
    el.scrollIntoView({ block: "center", behavior: "instant" }); el.focus();
    setter.call(el, String(v));
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true, gelesen: el.value };
  }, wert);
  if (r.ok) await warten(900);
  return r;
}

/**
 * LES PIECES ECHUES, NOMMEES PAR LA MAISON ELLE-MEME.
 *
 * `DokumentPruefung` (section `.sec-n` = 🔍, « PRÜFUNG ») tient l onglet
 * « ⏳ N abgelaufen » : la liste des pieces dont le jour de validite est passe,
 * LE PLUS ANCIENNEMENT ECHU D ABORD (chercher `abgelaufen` dans DokumentPruefung), avec
 * leur « gültig bis » en JJ.MM.AAAA et leur Zuordnung. Le verdict n y est pas
 * recalcule — c est `vollstaendigkeit` qui tranche, la seule autorite de date
 * de la maison. La lire vaut mieux que d ouvrir les boites au hasard : le 2e
 * tour n avait examine que les douze premieres lignes de deux cent vingt-six.
 *
 * Rend { ok, reiter, eintraege:[{ name, zeile }] } — `reiter:false` quand
 * l onglet n existe pas, c est a dire quand AUCUNE piece n est echue.
 */
async function abgelaufeneLesen(page) {
  const auf = await page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sec = [...document.querySelectorAll(".sec")].find((s) => {
      const ic = s.querySelector(".sec-h > .sec-n");
      return ic && n(ic.innerText) === "🔍";
    });
    if (!sec) return { ok: true, sektion: false, reiter: false };
    const b = [...sec.querySelectorAll(".sec-h button")].find((x) => n(x.innerText).startsWith("⏳"));
    if (!b) return { ok: true, sektion: true, reiter: false,
      reiter_gesehen: [...sec.querySelectorAll(".sec-h button")].map((x) => n(x.innerText)) };
    const label = n(b.innerText);
    if (b.getAttribute("aria-pressed") !== "true") {
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
    }
    return { ok: true, sektion: true, reiter: true, label };
  });
  if (!auf.reiter) return { ok: true, reiter: false, eintraege: [], ...auf };
  //  (C) l onglet peint sa liste au rendu suivant ; on l attend au lieu de
  //  conclure a une liste vide.
  const da = await aufFaktWarten(page, (p) => p.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sec = [...document.querySelectorAll(".sec")].find((s) => {
      const ic = s.querySelector(".sec-h > .sec-n");
      return ic && n(ic.innerText) === "🔍";
    });
    const items = sec ? [...sec.querySelectorAll(".sec-b .kf-item.rot")] : [];
    if (!items.length) return null;
    return items.map((it) => ({
      titel: n((it.querySelector(".kf-item-t") || {}).innerText || ""),
      //  Le titre est `{katMeta(d.kategorie).ic} {d.name}` : le pictogramme de
      //  la CATEGORIE n appartient pas au nom, et la recherche du centre
      //  compare des noms.
      name: n((it.querySelector(".kf-item-t") || {}).innerText || "").replace(/^[^\p{L}\p{N}]+/u, "").trim(),
      zeile: n((it.querySelector(".kf-item-z") || {}).innerText || ""),
    }));
  }), 25, 700);
  return { ok: true, reiter: true, label: auf.label, eintraege: da.ok ? da.wert : [] };
}

/** Ouvre la boite « Dokument prüfen » d une piece et rend ce qu elle porte. */
async function pruefDialogOeffnen(page, dokId) {
  const clic = await page.evaluate((id) => {
    const b = document.querySelector(`button[data-testid="pruefen-${CSS.escape(id)}"]`);
    if (!b || b.disabled) return { ok: false, grund: `aucun bouton actif [data-testid="pruefen-${id}"] sur la ligne` };
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
    return { ok: true };
  }, dokId);
  if (!clic.ok) return { ok: false, grund: clic.grund };
  const auf = await aufFaktWarten(page, (p) => p.evaluate(() => !!document.querySelector('[data-testid="pruef-status"]')), 20, 400);
  if (!auf.ok) return { ok: false, grund: "la boite « Dokument prüfen » ne s est pas ouverte en 20 s ([data-testid=\"pruef-status\"] absent)" };
  const dialog = await page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const m = document.querySelector(".modal-bg");
    if (!m) return null;
    const st = m.querySelector('[data-testid="pruef-status"]');
    const no = m.querySelector('[data-testid="pruef-notiz"]');
    const an = m.querySelector('[data-testid^="pruef-anfordern-"]');
    const gu = m.querySelector('[data-testid="pruef-gueltig"]');
    const chip = m.querySelector(".wchip");
    return {
      titel: n((m.querySelector(".modal-h b") || {}).innerText || ""),
      text: n(m.innerText).slice(0, 500),
      gueltigBis: gu ? n(gu.innerText) : null,
      standChip: chip ? { text: n(chip.innerText), klasse: String(chip.className || "") } : null,
      status: st ? String(st.value || "") : null,
      notiz: no ? String(no.value || "") : null,
      anfordern: !!an,
      anfordernTestId: an ? an.getAttribute("data-testid") : null,
      knoepfe: [...m.querySelectorAll(".m-actions button")].map((b) => n(b.innerText)),
    };
  });
  return { ok: true, dialog };
}

/**
 * Repose l etat ET la note d origine d une piece, puis LES RELIT dans la boite.
 *
 * DEUX REGLES, APPRISES A LA REVUE DU 17.09 :
 *  ① la mesure se fait sur la `value` BRUTE des deux champs, jamais sur le
 *    texte de la ligne : un `innerText` normalise a deja perdu les retours a
 *    la ligne d une note libre, et « reposer » cette version aplatie serait
 *    encore une ecriture — `statusSetzen` la journalise comme un changement ;
 *  ② la NOTE compte autant que l etat. Une remise en etat qui ne verifie que
 *    le Bearbeitungsstand laisse la note de controle sur la piece et se dit
 *    quand meme reussie : c est le clic pris pour l effet, applique au menage.
 *
 * Rend { ok, grund, gelesen, soll, versuche }.
 */
async function standZuruecklegen(page, dokId, vorher, versuche = 2) {
  const sollNotiz = String(vorher.notiz || "");
  let letzter = "aucune tentative";
  for (let i = 0; i < versuche; i++) {
    const auf = await pruefDialogOeffnen(page, dokId);
    if (!auf.ok) { letzter = auf.grund; await warten(1500); continue; }
    const st = await selectSetzen(page, '[data-testid="pruef-status"]', null, { wert: vorher.stand });
    const no = await feldSetzen(page, ".modal-bg", '[data-testid="pruef-notiz"]', 0, sollNotiz);
    if (!st.ok || !no.ok) {
      letzter = [st.grund, no.grund].filter(Boolean).join(" · ");
      await pruefDialogSchliessen(page); await warten(1200); continue;
    }
    const clic = await page.evaluate(() => {
      const b = document.querySelector('[data-testid="pruef-speichern"]');
      if (!b || b.disabled) return false;
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
      return true;
    });
    if (!clic) {
      letzter = "le bouton [data-testid=\"pruef-speichern\"] est absent ou ferme";
      await pruefDialogSchliessen(page); await warten(1200); continue;
    }
    await aufFaktWarten(page, (p) => p.evaluate(() => !document.querySelector(".modal-bg")), 20, 400);
    await schreibungenAbwarten(page, 45);

    //  LA PREUVE : on ROUVRE la boite et on relit les deux champs bruts.
    const kontrolle = await pruefDialogOeffnen(page, dokId);
    if (!kontrolle.ok) { letzter = `la boite ne se rouvre pas pour la relecture : ${kontrolle.grund}`; await warten(1200); continue; }
    const d = kontrolle.dialog || {};
    const gelesen = { stand: d.status == null ? null : String(d.status),
      notiz: d.notiz == null ? "" : String(d.notiz) };
    await pruefDialogSchliessen(page);
    if (gelesen.stand === String(vorher.stand) && gelesen.notiz === sollNotiz) {
      return { ok: true, versuche: i + 1, gelesen, soll: { stand: vorher.stand, notiz: sollNotiz } };
    }
    letzter = `la boite relit « ${gelesen.stand} » · note « ${gelesen.notiz} » la ou l origine disait « ${vorher.stand} » · note « ${sollNotiz} »`;
    await warten(1200);
  }
  return { ok: false, grund: letzter, soll: { stand: vorher.stand, notiz: sollNotiz } };
}

/**
 * LE MENAGE D UN CHEMIN QUI SORT AVANT LA REMISE EN ETAT.
 *
 * Quand l ecran n a pas redit le cran, on ne sait pas si l ecriture est passee
 * ou non : le refus de la porte et la lenteur du balayage se ressemblent. Deux
 * fautes symetriques guettent, et celle-ci les evite toutes les deux :
 *  · s en aller sans regarder laisse une piece « in_bearbeitung » avec la note
 *    de controle, que personne ne saura jamais nettoyer ;
 *  · reposer l origine sans regarder ECRIT pour rien — `statusSetzen` court-
 *    circuite le no-op (chercher `if (vorher === status && notizVorher === notizNachher) return S;`),
 *    mais seulement si l on repose EXACTEMENT ce qui est deja la, ce qu on ne
 *    sait pas avant d avoir lu.
 * On LIT donc d abord la boite. Rend { ok, noetig, gelesen, grund } :
 * `noetig:false` veut dire que rien n avait bouge, et rien n a ete ecrit.
 */
async function standAufraeumen(page, dokId, vorher) {
  //  UNE BOITE RESTEE OUVERTE PORTE CE QU ON A TAPE, PAS CE QUI EST ENREGISTRE.
  //  `pruefDialogOeffnen` rend la main aussitot si `pruef-status` est deja la :
  //  sans ce « Abbrechen », le constat lirait la saisie du controle et croirait
  //  la piece sale alors que rien n est peut-etre parti. Annuler n ecrit rien.
  await pruefDialogSchliessen(page);
  const auf = await pruefDialogOeffnen(page, dokId);
  if (!auf.ok) {
    return { ok: false, noetig: true, grund: `la boite de « ${vorher.name} » ne s ouvre pas pour le constat : ${auf.grund} — l etat de la piece n a pas pu etre relu, et s il a change rien ne l a defait` };
  }
  const d = auf.dialog || {};
  const jetzt = { stand: d.status == null ? null : String(d.status), notiz: d.notiz == null ? "" : String(d.notiz) };
  await pruefDialogSchliessen(page);
  if (jetzt.stand === String(vorher.stand) && jetzt.notiz === String(vorher.notiz || "")) {
    return { ok: true, noetig: false, gelesen: jetzt };
  }
  const zurueck = await standZuruecklegen(page, dokId, vorher);
  return { ...zurueck, noetig: true, vorgefunden: jetzt };
}

/** Referme la boite sans rien ecrire : le premier bouton de `.m-actions` est
 *  « Abbrechen » (chercher `btn-ghost` dans DokumentPruefDialog) ; a defaut la croix `.m-x`. */
async function pruefDialogSchliessen(page) {
  await page.evaluate(() => {
    const m = document.querySelector(".modal-bg");
    if (!m) return;
    const b = m.querySelector(".m-actions button.btn-ghost") || m.querySelector(".m-x");
    if (b) b.click();
  });
  await aufFaktWarten(page, (p) => p.evaluate(() => !document.querySelector(".modal-bg")), 10, 300);
  await warten(300);
}
