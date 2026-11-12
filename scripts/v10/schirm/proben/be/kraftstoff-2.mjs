// ============================================================
//  BLOC BE · kraftstoff · lot 2 — 10 fonction(s) du document.
//
//  Chaque cle de GESTE est une ANCRE du document d Abbildung. La fonction
//  joue cette fonction-la a l ecran, RELIT ce qu elle vient de poser, et
//  rend { statut, lu, grund } : PASS seulement quand l ecran redit le fait,
//  FAIL quand il le contredit, BLOCKED quand l ecran n offre pas le geste.
//
//   S126  kraftstoff-aufrechnung  Leitstand › Belege › Aufrechnung (case à cocher par Mitarbeiter)
//   S126  kraftstoff-lohnabzug-vorschlagen  Leitstand › Belege › 💶 Vom Lohn abziehen (proposer une retenue sur salaire)
//   S127  kraftstoff-tankbeleg-papierkorb  Leitstand › Belege › Papierkorb — Tankbeleg wiederherstellen
//   S127  kraftstoff-rueckzahlung-anfordern  Leitstand › Rückzahlungen › ↩ Rückzahlung anfordern
//   S127  kraftstoff-rueckzahlung-erledigen  Leitstand › Rückzahlungen › ✓ Zurückgezahlt / ⚖ Mit Lohn aufgerechnet
//   S128  kraftstoff-nicht-zurueckgezahlt  Leitstand › Rückzahlungen › ✗ Nicht zurückgezahlt → fehlendes Geld
//   S128  kraftstoff-rueckzahlung-wieder-oeffnen  Leitstand › Rückzahlungen › ↩ Rückzahlung wieder öffnen
//   S128  kraftstoff-zuordnung-manuell  Leitstand › Zuordnung › 🛠 Zuordnen (rattacher un Tankbeleg à un chantier)
//   S129  kraftstoff-zuordnung-auto  Leitstand › Zuordnung › 🔗 Vorschlag übernehmen / Alle automatischen Vorschläge übernehmen
//   S129  kraftstoff-zuordnung-aufheben  Leitstand › Zuordnung › ✕ Zuordnung aufheben
// ============================================================
//
//  OU VIVENT CES DIX FONCTIONS. Trois volets du meme ecran, et rien d autre :
//   · « 🧾 Belege & Konten » porte la corbeille des Tankbelege et la section
//     « € MITARBEITER-KONTEN — SALDEN & AUFRECHNUNG » (la case Aufrechnung et
//     le bouton « 💶 Vom Lohn abziehen ») ;
//   · « ↩ Rückzahlungen » porte les quatre sections du cycle de la creance ;
//   · « 🛠 Zuordnung » porte les quatre groupes de Tankbelege.
//
//  LE PIEGE DES DEUX BARRES D ONGLETS. L entree « Kraftstoff » du menu rend
//  `KraftstoffFuelView` (src/legacy/App.jsx l.9691-9713) qui porte SA barre
//  `.seg2.wide` (« ⛽ Leitstand … » / « 📊 Auswertung … »). Dedans,
//  `KraftstoffLeitstand` rend une SECONDE barre `.seg2.wide`, celle des cinq
//  volets. Seule la barre INTERIEURE porte `role="tablist"` et des boutons
//  `role="tab"` avec `aria-selected` : ce lot ne choisit et ne verifie son
//  volet que par la. Lire l onglet actif par `.seg2.wide button.on` rend
//  toujours le bouton de la barre du dessus, et une recette qui s y fie
//  conclut « le volet n est pas devenu actif » sur un volet qui l est.
//
//  CE QU ON LIT, ET CE QU ON NE LIT JAMAIS.
//   · Un statut se lit dans sa PASTILLE, jamais dans le libelle d un bouton
//     qui PROPOSE l action. Au volet Zuordnung, `STATUS_META`
//     (LeitstandZuordnung.jsx l.20-25) donne la couleur de la pastille :
//     gruen = manuell, blau = auto (un simple Vorschlag), orange = pauschal,
//     rot = ohne Zuordnung. Le MOT de la pastille passe par `tt()` — il change
//     de langue, la classe non.
//   · Au volet Rückzahlungen, les quatre sections se distinguent par le SIGNE
//     de leur en-tete (`.sec-n`) : « 🔎 » les cas reconnus, « 🧾 » les ecarts
//     de Beleg (sans aucun bouton, par decision n°7 du 05.09), « ⏳ » les
//     remboursements ouverts, « ✓ » les remboursements soldes. Les titres,
//     eux, sont traduits.
//   · Les trois boutons d une creance ouverte se visent par leur signe de
//     tete — « ✓ », « ⚖ », « ✗ » — jamais par leur phrase.
//   · La ligne d un compte (`.kf-saldozeile`) existe AUSSI dans la section
//     « ⛽ TATSÄCHLICHER VERBRAUCH » juste au-dessus : toute lecture de compte
//     de ce lot est bornee a la section dont le `.sec-n` vaut « € ».
//
//  IDENTIFIER LA MEME CARTE APRES UN RE-RENDU. Aucune carte ne porte d id.
//  On fabrique une CLEF avec les trois textes qui ne bougent pas quand le
//  statut change : `.kf-item-t` (le nom), `.kf-item-g` (la mission ou le
//  trajet) et `.kf-item-d` (l horodatage, ou le montant au volet Zuordnung).
//  Au volet Rückzahlungen, une carte n a pas de `.kf-item-g` : on la suit par
//  son nom ET son montant, et on COMPTE combien de cartes de ce nom et de ce
//  montant se tiennent dans chaque section avant et apres (REZEPTE §7.13 :
//  « deja traitee » se prouve en comptant, jamais en supposant).
//
//  CE QU UNE RECETTE A LE DROIT DE DEFAIRE, ET CE QU ELLE N A PAS.
//  Ordre de le propriétaire du 13.09 : ne pas effacer les donnees de test. Le staging
//  porte quatorze jours de campagne VT2609. Une recette peut defaire CE QU ELLE
//  A FAIT ELLE-MEME ; elle ne supprime, n annule, ne reclot ni ne rouvre AUCUN
//  objet TROUVE dans le monde — ni pour jouer la fonction, ni pour se fabriquer
//  une precondition, ni pour faire le menage. Quand la precondition ne se
//  fabrique pas sans toucher au monde, le geste rend BLOCKED en nommant ce qui
//  manque : un BLOCKED honnete vaut mieux qu un vert paye par une donnee
//  detruite. Ce qui suit dit, objet par objet, ou passe la frontiere.
//
//   · CREANCE OUVERTE. Elle est PRISE telle qu elle se tient dans « ⏳ OFFENE
//     RÜCKZAHLUNGEN » : c est l objet meme de ces portes. Elle n est FABRIQUEE
//     que par « ✓ Zurückgezahlt / ⚖ Mit Lohn aufgerechnet », qui rouvre une
//     quittance et la RECLOT avec le MEME mot — la ligne retrouve alors son
//     etat exact, et le geste rend FAIL s il n y arrive pas. « ✗ fehlendes
//     Geld » et « 💶 Vom Lohn abziehen » ne rouvrent RIEN : ils reclosent
//     autrement, et ce profil n a aucune porte de retour (la seule, « Buchung
//     zurücknehmen », est un autre article) ; sans creance deja ouverte, ils
//     rendent BLOCKED. Un cas NEUF (« ERKANNTE FÄLLE ») nait d une Schicht
//     Storniert / Ausfall ou d un homme retire du plan, c est-a-dire d un geste
//     de l Einsatzleitung : le Wochenplan n est ouvert au profil kraftstoff
//     qu en LECTURE (roles.js l.60 et l.233).
//   · QUITTANCE A ROUVRIR. Elle est PRISE dans « ✓ ERLEDIGTE ». Elle n est
//     jamais fabriquee en soldant une creance ouverte du monde : solder, c est
//     dire qu un argent est rentre, et le salarie recoit le remerciement.
//   · PIECE AU PAPIERKORB. Elle n est PLUS fabriquee. Le retrait depuis le
//     Baustellen-Postfach coupe la Zuordnung du chantier en DERNIER, pour les
//     deux formes de Beleg (BaustellenPostfach.jsx l.975), et
//     `tankbelegWiederherstellen` (repository.js l.808-850) ne rattache que le
//     FICHIER : la piece reviendrait sans chantier, hors des Kosten. Et le volet
//     « 🛠 Zuordnung » ne peut pas la rattacher : `tankbelegeLeitstand`
//     (logic.js l.1073-1076) ne parcourt que les Anfragen, un Beleg `direkt` du
//     Postfach n y figure jamais. Le retablissement n etant prouvable par AUCUN
//     chemin, une corbeille vide rend BLOCKED.
//   · ZUORDNUNG. Ce lot ne touche qu une carte qu il a lui-meme rattachee (sa
//     note porte le prefixe) ou une carte LIBRE (« ohne Zuordnung », « auto »,
//     « pauschal ») qu il rattache puis DETACHE pour la rendre a son statut de
//     depart. Un rattachement humain n est ni corrige ni defait : sa note et son
//     `herkunft` ne se recopient pas — BLOCKED. Le geste de masse « 🔗 Alle
//     automatischen Vorschläge übernehmen » n est JAMAIS joue : il libererait
//     d un coup N propositions du monde, et Wortlaut 25.07 (34) veut un homme
//     derriere chacune.
//   · COMPTE NEGATIF. « 💶 Vom Lohn abziehen » ne vise JAMAIS un compte deja
//     negatif du monde : la proposition part a la Lohnbuchhaltung et ce profil
//     ne peut plus la retirer. Il fabrique sa propre dette, ou rend BLOCKED.
//   · Chaque ancre rend sa fabrication dans `lu.vorbedingung` et ce qu elle a
//     remis dans `lu.wieder_hergestellt` : une ancre se rejoue donc SEULE, et
//     le pupitre lit ce que le monde a encaisse.
//
//  UNE LISTE TRONQUEE, ET CE QU ON EN DEDUIT. « ✓ ERLEDIGTE RÜCKZAHLUNGEN »
//  n affiche que les DOUZE plus recentes (LeitstandRueckzahlungen.jsx l.80-81) :
//  un delta de compteur sur cette liste ment des que le staging porte plus de
//  douze quittances — une carte pousse une autre dehors. Toute mesure de ce lot
//  s appuie donc sur « ⏳ OFFENE », qui n est pas tronquee, et ne demande a
//  « ✓ » que la PRESENCE d une carte qu on vient d y envoyer : celle-la est
//  forcement la plus recente, donc jamais coupee.
//
//  UN FAIT DE L APPLICATION RELEVE EN CHEMIN, NON CORRIGE ICI (il est au
//  rapport) : la bewegung de l argent manquant s affiche en clef brute.
//  `BEWEGUNG_LABEL` (LeitstandBelege.jsx l.22-32) ne connait pas
//  `storno_vorschuss` — la ligne du compte du Mitarbeiter porte le mot machine,
//  exactement le defaut repare le 04.09 pour `lohnabzug_storno`. Ce lot s en
//  sert comme repere de lecture, et le signale.
// ============================================================
import { warten, eur, hatBetrag } from "../_vt2609-kampagne.mjs";
import { toastsHorchen, toastsHolen } from "../_rz-el-gemeinsam.mjs";
import { naviZu } from "../_a9-navi.mjs";
import { waehlen } from "../_hauswahl.mjs";
// 24.09.2026 — la fenetre de la sequence finale : le montant de la chaine S
// vient du carnet de la fenetre (SEQUENZ-STAND.json), jamais d une constante.
import { fensterPruefen, ketteSLesen, KETTE_S } from "./_schluss-fenster.mjs";

// ------------------------------------------------------------
//  LES CONSTANTES DU LOT. Tout ce que ce lot ecrit porte le prefixe
//  `BE-KS2`, le jour du lauf et un JETON D EXECUTION.
//
//  Le jeton n est pas un ornement. La preuve d un rattachement est « la note
//  de ce geste se relit sur la carte » ; `warteAuf` interroge l ecran une
//  PREMIERE fois avant d attendre quoi que ce soit. Sans jeton, deux laufs du
//  meme jour ecrivent le meme texte : au rejeu, la note etait deja la AVANT le
//  clic, le predicat etait vrai a la premiere lecture, et le PASS ne prouvait
//  plus qu une porte ait ete franchie (9e forme du faux vert). `PRAEFIX` seul
//  reste la marque du LOT — c est par lui qu on reconnait « une carte que ce
//  lot a rattachee », a travers les laufs.
// ------------------------------------------------------------
const PRAEFIX = "BE-KS2";
const STANDARD_TAG = "2026-10-07";
/** Unique par processus : deux gestes du meme lauf le partagent, deux laufs
 *  ne le partagent jamais. */
const LAUF = `${Date.now().toString(36).slice(-5)}${Math.floor(Math.random() * 46656).toString(36).padStart(3, "0")}`;
let ZAEHLER = 0;
const tagVon = (g) => (g && g.tag) || STANDARD_TAG;
/** Le motif de CE geste, de CE jour, de CETTE execution, de CET appel. Il se
 *  relit sur la carte, sur la ligne du compte ou dans la note de Zuordnung, et
 *  ne ressemble a aucun texte du monde joue — ni a celui d un lauf precedent,
 *  ni a celui d un geste voisin du meme lauf. Deux appels n ont jamais le meme
 *  motif : c est la condition pour qu une relecture prouve quelque chose. */
const motiv = (g, was) => `${PRAEFIX} ${was} ${tagVon(g)} #${LAUF}-${++ZAEHLER}`;

/** Les cinq volets du Leitstand, par leur signe (jamais par leur mot). */
const VOLET = { anfragen: "⛽", belege: "🧾", zuordnung: "🛠", rueckzahlungen: "↩", bericht: "Σ" };

/** Les quatre sections du volet Rückzahlungen, par le signe de leur en-tete. */
const RZ = { faelle: "🔎", differenzen: "🧾", offen: "⏳", erledigt: "✓" };

/** Le statut de rattachement, lu dans la COULEUR de la pastille. */
const ZUORD_STATUS = { gruen: "manuell", blau: "auto", orange: "pauschal", rot: "offen" };

/** Le premier montant d un texte, en nombre. « 50,00 € » → 50.
 *  On ne se sert PAS de `zahl()` du module commun : elle retire toutes les
 *  lettres de la chaine entiere et recolle les chiffres de ce qui reste, ce
 *  qui melange un montant avec la date d un motif. */
function betragAus(txt) {
  const m = String(txt || "").replace(/[−–]/g, "-").match(/(-?\d[\d.]*,\d{2})/);
  if (!m) return null;
  const v = Number(m[1].replace(/\./g, "").replace(",", "."));
  return Number.isFinite(v) ? v : null;
}

const gleich = (a, b) => a != null && b != null && Math.abs(Number(a) - Number(b)) < 0.005;

/** LA CHAINE « S » (BE-KS1-S) — DANGER CONNU DU 24.09.2026, PAS ENCORE SEMEE.
 *
 *  `sorgeFuerOffeneRueckzahlung` (frei[0], puis soldees[0] en repli) et
 *  « ↩ Rückzahlung anfordern » (faelle[0]) prenaient JUSQU ICI la premiere
 *  creance, la premiere quittance ou le premier cas trouve a l ecran, SANS
 *  filtrer par proprietaire : ce sont des objets de la campagne VT2609, donc
 *  de l argent reel (un Vorschuss verse, une retenue proposee, un
 *  remboursement deja encaisse). Une carte de la campagne s y trouve aussi
 *  souvent qu une carte de ce lot, et rien ne les distinguait.
 *
 *  La semence prevue (hors de ce lot, plan a le propriétaire) est la chaine
 *  « BE-KS1-S » : un Vorschlag non nul sur la Schicht BE-EL2 du 09.10 de m01,
 *  accepte, puis la Schicht passee « Storniert » par l einsatzleiter
 *  (`.k2-foot select.st-sel`) — ce Storno fait naitre le « cas reconnu », donc
 *  la creance. Tant qu elle n est pas posee, AUCUNE carte ne doit passer ce
 *  filtre : `S_BETRAG` reste `null` et `nurKetteS` rend toujours faux, ce qui
 *  BLOQUE plutot que de saisir un objet trouve. */
const S_MITARBEITER = KETTE_S.mitarbeiter;
// 24.09.2026 — LE MONTANT ET LE NOM NE SONT PLUS DES CONSTANTES. La chaine S
// n existe que dans la FENETRE de la sequence finale : `kraftstoff-annehmen`
// (arme, lot 1) ecrit au carnet de la fenetre le montant LIBERE et le nom
// d affichage de l homme (« M01 Jonas Weber » : c est `a.name` que les cartes
// du volet Rückzahlungen rendent dans `.kf-item-t`, jamais l id « m01 » — la
// comparaison a « m01 » d avant ne pouvait JAMAIS correspondre). Chaque ancre
// qui vise la chaine S appelle `ketteSLaden(page)` en tete : hors fenetre
// (variable absente, autre hote, photo A absente) `S_STAND` reste nul et
// `nurKetteS` rend toujours faux — le verdict d aujourd hui ne change pas.
let S_STAND = null;
/** Charge la chaine S de la fenetre courante. Rend { armiert, ok, grund }. */
function ketteSLaden(page) {
  S_STAND = null;
  const fenster = fensterPruefen(page);
  if (!fenster.armiert) return { armiert: false, ok: false, grund: fenster.grund };
  if (!fenster.ok) return { armiert: true, ok: false, grund: fenster.grund };
  const n = ketteSLesen(fenster.sha);
  if (!n || !n.name || !(n.betrag > 0)) {
    return { armiert: true, ok: false, carnet: n,
      grund: "sequence finale : la chaine S n est pas encore liberee dans cette fenetre (carnet schluss_be.kette_s sans nom ni montant) — "
        + "a jouer avant : mitarbeiter SAAT « kraftstoff-saat-s », puis kraftstoff-annehmen (arme), puis einsatzleiter SAAT « kette-s-storno »" };
  }
  S_STAND = { name: n.name, betrag: n.betrag, sha: fenster.sha };
  return { armiert: true, ok: true, name: n.name, betrag: n.betrag, sha: fenster.sha };
}
/** Une carte (creance, quittance ou cas reconnu) est-elle CELLE de la chaine
 *  S, et elle seule ? Nom ET montant, tous les deux : un homonyme ou un
 *  montant qui coincide par hasard ne suffit pas. */
const nurKetteS = (c) => !!c && !!S_STAND && c.name === S_STAND.name && gleich(c.betrag, S_STAND.betrag);

/** Relit en boucle jusqu a ce que `pruefung` soit vraie, ou jusqu au cap. Une
 *  ecriture Kraftstoff passe par le journal puis l archive : la carte peut
 *  mettre des dizaines de secondes a bouger (REZEPTE §7.14). */
async function warteAuf(leser, pruefung, { sekunden = 45, pas = 700 } = {}) {
  const depart = Date.now();
  let wert = null;
  for (;;) {
    wert = await leser();
    if (pruefung(wert)) return { ok: true, wert, dauer_s: Math.round((Date.now() - depart) / 100) / 10 };
    if (Date.now() - depart > sekunden * 1000) break;
    await warten(pas);
  }
  return { ok: false, wert, dauer_s: Math.round((Date.now() - depart) / 100) / 10 };
}

// ============================================================
//  1. ATTEINDRE L ECRAN, ET LE BON VOLET
// ============================================================

/** La barre interieure des cinq volets est-elle rendue ? */
const voletBarreDa = (page) => page.evaluate(
  () => !!document.querySelector(".seg2.wide[role=tablist] button[role=tab]"));

/** Clique, dans la barre EXTERIEURE, le bouton « ⛽ Leitstand … ». */
const zurueckZumLeitstandKnopf = (page) => page.evaluate(() => {
  const barres = [...document.querySelectorAll(".seg2.wide")]
    .filter((s) => s.getAttribute("role") !== "tablist");
  for (const s of barres) {
    const b = [...s.querySelectorAll("button")]
      .find((x) => String(x.innerText || "").trim().startsWith("⛽"));
    if (b) { b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true; }
  }
  return false;
});

/** Le Leitstand Kraftstoff, quel que soit l ecran d ou l on vient. */
async function zumLeitstand(page, o) {
  if (await voletBarreDa(page)) return { ok: true, wo: "deja sur le Leitstand" };

  // La barre EXTERIEURE a pu rester sur « 📊 Auswertung » : on revient sur
  // « ⛽ Leitstand … » sans repasser par le menu (moins de rechargement).
  if (await zurueckZumLeitstandKnopf(page)) {
    for (let i = 0; i < 20; i++) {
      if (await voletBarreDa(page)) return { ok: true, wo: "barre exterieure" };
      await warten(400);
    }
  }

  const nav = (await naviZu(page, o, "PLANUNG", "Kraftstoff")).ok
    || (await naviZu(page, o, "KRAFTSTOFF", "Kraftstoff")).ok;
  if (!nav) return { ok: false, grund: "l entree « Kraftstoff » du menu lateral n a pas ete atteinte (groupes PLANUNG et KRAFTSTOFF essayes)" };
  for (let i = 0; i < 40; i++) {
    if (await voletBarreDa(page)) return { ok: true, wo: "menu lateral" };
    if (i === 10) await zurueckZumLeitstandKnopf(page);
    await warten(500);
  }
  return { ok: false, grund: "l ecran Kraftstoff est atteint mais la barre des cinq volets (.seg2.wide[role=tablist]) ne s est pas rendue en 20 s" };
}

/** Choisit un volet par son signe et ATTEND qu il soit reellement actif.
 *  Un clic d onglet n est pas une bascule : React refait la liste apres. */
async function volet(page, zeichen, sekunden = 12) {
  const lire = () => page.evaluate(() => {
    const bs = [...document.querySelectorAll(".seg2.wide[role=tablist] button[role=tab]")];
    const aktiv = bs.find((b) => b.getAttribute("aria-selected") === "true");
    return {
      volets: bs.length,
      aktiv: aktiv ? String(aktiv.innerText || "").replace(/\s+/g, " ").trim() : null,
      alle: bs.map((b) => String(b.innerText || "").replace(/\s+/g, " ").trim()),
    };
  });
  const cliquer = () => page.evaluate((z) => {
    const b = [...document.querySelectorAll(".seg2.wide[role=tablist] button[role=tab]")]
      .find((x) => String(x.innerText || "").trim().startsWith(z));
    if (!b) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
  }, zeichen);

  let etat = await lire();
  if (etat.aktiv && etat.aktiv.startsWith(zeichen)) return { ok: true, ...etat };
  if (!(await cliquer()))
    return { ok: false, ...etat, grund: `aucun volet dont le libelle commence par « ${zeichen} » dans la barre interieure (volets vus : ${JSON.stringify(etat.alle)})` };
  const fin = Date.now() + sekunden * 1000;
  for (;;) {
    etat = await lire();
    if (etat.aktiv && etat.aktiv.startsWith(zeichen)) { await warten(900); return { ok: true, ...etat }; }
    if (Date.now() >= fin) break;
    await warten(400);
    await cliquer();
  }
  return { ok: false, ...etat, grund: `le volet « ${zeichen} » n est pas devenu actif en ${sekunden} s (actif : « ${etat.aktiv || "aucun"} »)` };
}

/** Le debut de CHAQUE geste : ecouter les toasts, atteindre l ecran, ouvrir
 *  le volet. Rend { ok } ou { grund } — jamais un demi-etat. */
async function vorbereiten(page, o, zeichen) {
  await toastsHorchen(page);
  // Soupape : une boite restee ouverte par un geste precedent couvre l ecran
  // et rendrait TOUS les clics suivants sans effet, en silence.
  if (await frageLesen(page)) await frageAbbrechen(page);
  const ecran = await zumLeitstand(page, o);
  if (!ecran.ok) return { grund: ecran.grund };
  const v = await volet(page, zeichen);
  if (!v.ok) return { grund: v.grund };
  return { ok: true, wo: ecran.wo };
}

/** Les toasts depuis le dernier releve, en une phrase lisible. Un refus du
 *  magasin ne laisse rien dans le champ : il ne vit QUE la. */
async function toastsWort(page) {
  const l = await toastsHolen(page);
  return (l || []).map((t) => `${t.typ}: ${t.text}`).join(" | ");
}

// ============================================================
//  2. LA BOITE DE LA MAISON (Bestaetigen.jsx)
//
//  Un geste arrete sur une boite de dialogue ne rend ni erreur ni compte :
//  c est la que se perdent les faux verts. On mesure l EFFET du clic (la
//  boite se referme), jamais le clic.
// ============================================================
//  DEUX CHAMPS PORTENT LA MEME CLASSE `.frage-voll`, et les confondre remplit
//  le mauvais en silence. Le discriminateur ne depend d AUCUNE langue (la
//  maison en parle six) et ne regarde aucun libelle, qui passe tout entier par
//  `tt()` :
//   · le champ du MOTIF est un `textarea` quand `eingabe.mehrzeilig`, sinon un
//     `input` SANS `autocapitalize` (Bestaetigen.jsx l.104-112) ;
//   · le champ du MOT est TOUJOURS un `input` AVEC
//     `autocapitalize="characters"` (l.120-124), et son `placeholder` EST le
//     mot a taper : on lit donc le mot dans le DOM, jamais dans la phrase
//     traduite « Zum Bestätigen dieses Wort eingeben: » ;
//   · dans le DOM, le bloc du motif vient TOUJOURS avant celui du mot.
const frageLesen = (page) => page.evaluate(() => {
  const m = document.querySelector(".modal.frage-box");
  if (!m) return null;
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const istWort = (el) => el.tagName === "INPUT"
    && String(el.getAttribute("autocapitalize") || "").toLowerCase() === "characters";
  const felder = [...m.querySelectorAll(".frage-voll")];
  const grundFeld = felder.find((e) => !istWort(e)) || null;
  const wortFeld = felder.find((e) => istWort(e)) || null;
  const ok = m.querySelector(".m-actions .btn-prim");
  return {
    txt: n(m.innerText).slice(0, 700),
    details: n((m.querySelector(".frage-det") || {}).innerText),
    // `hatEingabe` a toujours voulu dire « cette boite reclame un MOTIF » :
    // il ne compte plus un champ de mot pour un champ de texte.
    hatEingabe: !!grundFeld,
    grundLabel: grundFeld ? n(grundFeld.getAttribute("aria-label")) : null,
    grundMehrzeilig: grundFeld ? grundFeld.tagName === "TEXTAREA" : null,
    grundLeer: grundFeld ? !String(grundFeld.value || "").trim() : null,
    hatWort: !!wortFeld,
    wort: wortFeld ? String(wortFeld.placeholder || "") : null,
    wortLeer: wortFeld ? !String(wortFeld.value || "").trim() : null,
    okOffen: !!ok && !ok.disabled,
    okLabel: ok ? n(ok.innerText) : null,
    // Le bouton ferme DIT ce qui manque (Bestaetigen.jsx l.146-149) : c est la
    // phrase que le rapport doit porter, pas une supposition de la recette.
    okTitel: ok ? n(ok.getAttribute("title")) : null,
  };
});

/** Remplit TOUT ce que la boite demande : le motif — qui porte la marque du
 *  lot — et, quand elle garde AUSSI un mot, le mot lui-meme, lu dans le
 *  `placeholder` de son champ.
 *
 *  Ces champs sont CONTROLES par React : poser `.value` ne suffit pas, la vue
 *  ne le verrait jamais et le bouton resterait ferme. On passe par le setter
 *  natif du prototype puis un `input` qui bouillonne — le geste de
 *  `feldSetzen` (_rz-el-gemeinsam.mjs l.177-199). */
const frageFuellen = (page, text) => page.evaluate((t) => {
  const m = document.querySelector(".modal.frage-box");
  if (!m) return { ok: false, grund: "la boite n est plus a l ecran" };
  const istWort = (el) => el.tagName === "INPUT"
    && String(el.getAttribute("autocapitalize") || "").toLowerCase() === "characters";
  const schreiben = (el, wert) => {
    const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    el.focus();
    Object.getOwnPropertyDescriptor(proto, "value").set.call(el, String(wert));
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
  };
  const felder = [...m.querySelectorAll(".frage-voll")];
  const grundFeld = felder.find((e) => !istWort(e)) || null;
  const wortFeld = felder.find((e) => istWort(e)) || null;
  if (!grundFeld && !wortFeld)
    return { ok: false, grund: "la boite ne porte aucun champ `.frage-voll`" };
  const gesetzt = {};
  if (grundFeld) { schreiben(grundFeld, t || ""); gesetzt.grund = String(grundFeld.value || ""); }
  if (wortFeld) {
    const wort = String(wortFeld.placeholder || "");
    if (!wort)
      return { ok: false, grund: "la boite garde un champ de MOT dont le `placeholder` est vide :"
        + " le mot a taper n est lisible nulle part sans passer par un libelle traduit" };
    schreiben(wortFeld, wort);
    gesetzt.wort = String(wortFeld.value || "");
  }
  return { ok: true, ...gesetzt };
}, text);

/** Attend la boite et rend ce qu elle dit, sans rien confirmer. */
async function frageAbwarten(page, sekunden = 15) {
  const fin = Date.now() + sekunden * 1000;
  for (;;) {
    const b = await frageLesen(page);
    if (b) return b;
    if (Date.now() >= fin) return null;
    await warten(300);
  }
}

/** Ferme la boite par « Abbrechen » — le choix sans consequence. */
async function frageAbbrechen(page) {
  await page.evaluate(() => {
    const b = document.querySelector(".modal.frage-box .m-actions .btn-ghost");
    if (b) b.click();
  });
  for (let i = 0; i < 20; i++) {
    await warten(250);
    if (!(await frageLesen(page))) return true;
  }
  return false;
}

/** Ecrit le motif ET le mot si la boite les demande, puis CONFIRME, et attend
 *  que la boite se referme.
 *
 *  ON NE CONTOURNE JAMAIS LE CHAMP. Si le bouton reste ferme APRES qu on a
 *  rempli tout ce que la boite reclame, c est un FAIT : on le dit, en nommant
 *  le champ reste vide et le titre du bouton ferme. On ne clique pas un bouton
 *  `disabled`, et on n appelle pas la porte du magasin par-dessus l ecran. */
async function frageBestaetigen(page, { text = null, sekunden = 15 } = {}) {
  const boite = await frageAbwarten(page, sekunden);
  if (!boite) return { ok: false, grund: "la boite de la maison (.modal.frage-box) ne s est pas ouverte" };
  const fin = Date.now() + sekunden * 1000;
  if (boite.hatEingabe || boite.hatWort) {
    const pose = await frageFuellen(page, text || "");
    if (!pose.ok) return { ok: false, boite, grund: `la boite reclame une saisie mais elle n a pas pu etre posee : ${pose.grund}` };
    await warten(300);
  }
  // UNE BOITE QUI DISPARAIT N EST PAS UNE BOITE CONFIRMEE. Echap, le clic sur
  // le fond et le « × » appellent tous `onAbbrechen` (Bestaetigen.jsx l.58, 71
  // et 77) : `frage()` rend alors `{ ok:false }` et l appelant SORT sans rien
  // ecrire. Rendre `ok:true` ici faisait annoncer une precondition que
  // personne n avait posee (4e forme du faux vert).
  let dernier = boite;
  for (;;) {
    dernier = await frageLesen(page);
    if (!dernier)
      return { ok: false, boite,
        grund: "la boite s est refermee AVANT le clic de confirmation : Echap, le clic sur le fond et le « × » valent tous annulation (Bestaetigen.jsx l.58,71,77) et `frage()` rend alors ok:false — rien n a ete ecrit" };
    if (dernier.okOffen) break;
    if (Date.now() >= fin) {
      const leer = [
        dernier.grundLeer ? `le champ du MOTIF (« ${dernier.grundLabel || "?"} ») est reste VIDE` : null,
        dernier.wortLeer ? `le champ du MOT (« ${dernier.wort || "?"} ») est reste VIDE` : null,
      ].filter(Boolean).join(" et ");
      return { ok: false, boite: dernier,
        grund: `le bouton d action de la boite reste ferme (« ${dernier.okLabel || "?"} »`
          + `${dernier.okTitel ? `, titre : « ${dernier.okTitel} »` : ""})`
          + (leer ? ` : ${leer}` : " alors que tout ce que la boite demande a ete rempli") };
    }
    await warten(300);
  }
  const clique = await page.evaluate(() => {
    const b = document.querySelector(".modal.frage-box .m-actions .btn-prim");
    if (!b || b.disabled) return false;
    b.click(); return true;
  });
  if (!clique) return { ok: false, boite: dernier, grund: "le bouton d action de la boite n a pas pu etre clique" };
  for (let i = 0; i < 60; i++) {
    await warten(300);
    if (!(await frageLesen(page))) return { ok: true, boite };
  }
  return { ok: false, boite, grund: "la boite est restee ouverte apres le clic de confirmation" };
}

// ============================================================
//  3. LIRE ET AGIR — VOLET « 🧾 BELEGE & KONTEN »
// ============================================================

/** Les comptes des Mitarbeiter, BORNES a la section dont le signe est « € ».
 *  La section « ⛽ TATSÄCHLICHER VERBRAUCH » emprunte la meme classe de ligne
 *  juste au-dessus : sans cette borne, on compterait des vehicules pour des
 *  hommes. */
const saldenLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const betrag = (t) => {
    const m = n(t).replace(/[−–]/g, "-").match(/(-?\d[\d.]*,\d{2})/);
    if (!m) return null;
    const v = Number(m[1].replace(/\./g, "").replace(",", "."));
    return Number.isFinite(v) ? v : null;
  };
  const sek = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "€");
  if (!sek) return null;
  return [...sek.querySelectorAll(".kf-saldozeile")].map((z) => {
    const tgl = z.querySelector("label.kf-frei-tgl");
    const box = tgl ? tgl.querySelector("input[type=checkbox]") : null;
    const chip = z.querySelector(".kf-chip.amber");
    const knoepfe = [...z.querySelectorAll("button")].map((b) => n(b.innerText));
    return {
      name: n((z.querySelector(".kf-saldozeile-n") || {}).innerText),
      saldo: betrag((z.querySelector(".kf-bew-b") || {}).innerText),
      // L etat de la case se lit DEUX FOIS : la classe `on` du label (posee
      // par le modele) et la coche du champ. Les deux doivent s accorder.
      aufrechnung: !!(tgl && tgl.classList.contains("on")),
      kaestchen: !!(box && box.checked),
      hatSchalter: !!box,
      lohnabzugChip: chip ? n(chip.innerText) : null,
      lohnabzugBetrag: chip ? betrag(chip.innerText) : null,
      hatAbzugKnopf: knoepfe.some((t) => t.startsWith("💶")),
      verlaufOffen: !!z.querySelector(".kf-saldozeile-verlauf"),
      bewegungen: [...z.querySelectorAll(".kf-saldozeile-verlauf .kf-bew")].map((b) => ({
        grund: n((b.querySelector(".kf-bew-g") || {}).innerText),
        notiz: n((b.querySelector(".kf-bew-n") || {}).innerText),
        zeit: n((b.querySelector(".kf-bew-d") || {}).innerText),
        betrag: betrag((b.querySelector(".kf-bew-b") || {}).innerText),
      })),
      txt: n(z.innerText).slice(0, 400),
    };
  }).filter((x) => x.name);
});

const saldoVon = (liste, name) => (liste || []).find((s) => s.name === name) || null;

/** Clique un element de la ligne de compte de `name`, dans la section « € ».
 *  On vise la FEUILLE : un `label` contient son `input`, et c est l `input`
 *  qui porte la bascule. */
const saldoKlick = (page, name, selektor, { text = null } = {}) =>
  page.evaluate(({ name, selektor, text }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sek = [...document.querySelectorAll("section.sec")]
      .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "€");
    if (!sek) return { ok: false, grund: "la section « € MITARBEITER-KONTEN » n est pas rendue" };
    const z = [...sek.querySelectorAll(".kf-saldozeile")]
      .find((x) => n((x.querySelector(".kf-saldozeile-n") || {}).innerText) === name);
    if (!z) return { ok: false, grund: `aucune ligne de compte au nom de « ${name} »` };
    let els = [...z.querySelectorAll(selektor)]
      .filter((e) => e.getClientRects().length > 0 && !e.disabled && e.getAttribute("aria-disabled") !== "true");
    if (text) els = els.filter((e) => n(e.innerText).startsWith(text));
    const feuilles = els.filter((e) => !els.some((o) => o !== e && e.contains(o)));
    const el = (feuilles.length ? feuilles : els)[0];
    if (!el) return { ok: false, grund: `aucun « ${selektor} »${text ? ` commencant par « ${text} »` : ""} ouvert sur la ligne de « ${name} »`,
      gesehen: [...z.querySelectorAll("button, input")].map((e) => ({ t: n(e.innerText).slice(0, 40), typ: e.type || e.tagName, zu: !!e.disabled })).slice(0, 8) };
    el.scrollIntoView({ block: "center", behavior: "instant" });
    const r = el.getBoundingClientRect();
    el.click();
    return { ok: true, libelle: n(el.innerText).slice(0, 60),
      rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) } };
  }, { name, selektor, text });

/** Ouvre le Verlauf d une ligne de compte (le bouton « Verlauf (n) ▾ »), et
 *  attend que les bewegungen soient rendues. */
async function saldoVerlaufOeffnen(page, name) {
  const liste = await saldenLesen(page);
  const s = saldoVon(liste, name);
  if (!s) return { ok: false, grund: `aucune ligne de compte au nom de « ${name} »` };
  if (s.verlaufOffen) return { ok: true, schon: true, bewegungen: s.bewegungen };
  const k = await saldoKlick(page, name, "button.linkbtn");
  if (!k.ok) return { ok: false, grund: `le bouton « Verlauf (n) » de « ${name} » est introuvable : ${k.grund}` };
  const r = await warteAuf(async () => saldoVon(await saldenLesen(page), name),
    (x) => !!(x && x.verlaufOffen), { sekunden: 12, pas: 400 });
  if (!r.ok) return { ok: false, grund: `le Verlauf du compte de « ${name} » ne s est pas deplie en ${r.dauer_s} s` };
  return { ok: true, bewegungen: r.wert.bewegungen };
}

/** Les pieces de la corbeille des Tankbelege (section « 🗑 », rendue seulement
 *  si elle porte au moins une piece). */
const papierkorbLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const q = (c, s) => { const e = c.querySelector(s); return e ? n(e.innerText) : ""; };
  return [...document.querySelectorAll(".kf-item.kf-papierkorb")].map((c) => ({
    schluessel: [q(c, ".kf-item-t"), q(c, ".kf-item-g"), q(c, ".kf-item-d")].join(" ¦ "),
    betragWort: q(c, ".kf-item-t"),
    note: q(c, ".kf-item-g"),
    zeit: q(c, ".kf-item-d"),
    txt: n(c.innerText).slice(0, 400),
    knoepfe: [...c.querySelectorAll(".kf-lt-akt button")].map((b) => n(b.innerText)),
    formOffen: !!c.querySelector(".kf-revision"),
  }));
});

/** Clique dans une piece de la corbeille, visee par sa CLEF. */
const papierkorbKlick = (page, schluessel, selektor, { text = null } = {}) =>
  page.evaluate(({ schluessel, selektor, text }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const q = (c, s) => { const e = c.querySelector(s); return e ? n(e.innerText) : ""; };
    const c = [...document.querySelectorAll(".kf-item.kf-papierkorb")]
      .find((x) => [q(x, ".kf-item-t"), q(x, ".kf-item-g"), q(x, ".kf-item-d")].join(" ¦ ") === schluessel);
    if (!c) return { ok: false, grund: "la piece n est plus dans la corbeille" };
    let els = [...c.querySelectorAll(selektor)]
      .filter((e) => e.getClientRects().length > 0 && !e.disabled && e.getAttribute("aria-disabled") !== "true");
    if (text) els = els.filter((e) => n(e.innerText).startsWith(text));
    const feuilles = els.filter((e) => !els.some((o) => o !== e && e.contains(o)));
    const el = (feuilles.length ? feuilles : els)[0];
    if (!el) return { ok: false, grund: `aucun « ${selektor} »${text ? ` commencant par « ${text} »` : ""} ouvert dans la piece`,
      gesehen: [...c.querySelectorAll("button")].map((e) => ({ t: n(e.innerText).slice(0, 50), zu: !!e.disabled })) };
    el.scrollIntoView({ block: "center", behavior: "instant" });
    el.click();
    return { ok: true, libelle: n(el.innerText).slice(0, 60) };
  }, { schluessel, selektor, text });

/** Ecrit dans le champ de motif du RevisionKnopf d une piece de la corbeille. */
const papierkorbSchreiben = (page, schluessel, wert) =>
  page.evaluate(({ schluessel, wert }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const q = (c, s) => { const e = c.querySelector(s); return e ? n(e.innerText) : ""; };
    const c = [...document.querySelectorAll(".kf-item.kf-papierkorb")]
      .find((x) => [q(x, ".kf-item-t"), q(x, ".kf-item-g"), q(x, ".kf-item-d")].join(" ¦ ") === schluessel);
    if (!c) return { ok: false, grund: "la piece n est plus dans la corbeille" };
    const el = c.querySelector(".kf-revision textarea");
    if (!el) return { ok: false, grund: "le champ « Grund (Pflicht) » du RevisionKnopf ne s est pas ouvert" };
    el.scrollIntoView({ block: "center", behavior: "instant" });
    el.focus();
    Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set.call(el, String(wert));
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true };
  }, { schluessel, wert });

// ============================================================
//  4. LIRE ET AGIR — VOLET « ↩ RÜCKZAHLUNGEN »
// ============================================================

/** Les cartes d une section, choisie par le SIGNE de son en-tete. Rend null
 *  si la section n est pas rendue (« ✓ ERLEDIGTE » n existe pas quand elle
 *  est vide, LeitstandRueckzahlungen.jsx l.205). */
const rueckLesen = (page, zeichen) => page.evaluate((z) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const betrag = (t) => {
    const m = n(t).replace(/[−–]/g, "-").match(/(-?\d[\d.]*,\d{2})/);
    if (!m) return null;
    const v = Number(m[1].replace(/\./g, "").replace(",", "."));
    return Number.isFinite(v) ? v : null;
  };
  const sek = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === z);
  if (!sek) return null;
  return [...sek.querySelectorAll(".kf-item")].map((c, i) => {
    const chips = [...c.querySelectorAll(".kf-chip")].map((x) => ({
      txt: n(x.innerText), gruen: x.classList.contains("gruen"), rot: x.classList.contains("rot"),
      orange: x.classList.contains("orange"), grau: x.classList.contains("grau"),
    }));
    const gruen = chips.find((x) => x.gruen) || null;
    return {
      i,
      name: n((c.querySelector(".kf-item-t") || {}).innerText).replace(/^[^\p{L}]+/u, ""),
      rohName: n((c.querySelector(".kf-item-t") || {}).innerText),
      // Le montant est la PREMIERE pastille rouge (cas et creances) ou le
      // debut de la pastille verte (« 24,00 € · zurückgezahlt »).
      betrag: betrag((chips.find((x) => x.rot) || gruen || { txt: "" }).txt),
      // La MANIERE, sur une creance soldee : ce qui suit le montant.
      art: gruen ? n(gruen.txt.replace(/^[^·]*·\s*/, "")) : null,
      chips: chips.map((x) => x.txt),
      knoepfe: [...c.querySelectorAll(".kf-lt-akt button")]
        .map((b) => ({ txt: n(b.innerText), zu: !!b.disabled })),
      // Les lignes d historique du RevisionKnopf, sous une creance soldee.
      historie: [...c.querySelectorAll(".hint")].map((h) => n(h.innerText)).filter((t) => t.startsWith("↩")),
      formOffen: !!c.querySelector(".kf-revision"),
      txt: n(c.innerText).slice(0, 500),
    };
  });
}, zeichen);

/** Toutes les sections d un coup, pour COMPTER avant et apres. */
async function rueckAlles(page) {
  return {
    faelle: await rueckLesen(page, RZ.faelle),
    offen: await rueckLesen(page, RZ.offen),
    erledigt: await rueckLesen(page, RZ.erledigt),
  };
}

/** Combien de cartes de ce nom et de ce montant se tiennent dans `liste` ?
 *  Le fait est la ligne, le compteur n est qu une mesure (REZEPTE §7.13/§7.17) :
 *  on compte, on ne suppose pas. */
const zaehle = (liste, name, betrag) =>
  (liste || []).filter((c) => c.name === name && gleich(c.betrag, betrag)).length;

/** Le noyau comparable d une MANIERE (`erledigtArt`) : minuscules, sans signe
 *  de tete, douze lettres. La maniere compte autant que le montant — six mois
 *  plus tard on ne discute pas de la meme facon un remboursement en main et
 *  une paie amputee (fiche `kraftstoff-rueckzahlung-erledigen`). */
const artKernVon = (art) => String(art || "").toLowerCase().replace(/^[^\p{L}]+/u, "").slice(0, 12);

/** Parmi les boutons d une creance OUVERTE, celui qui la recloira avec la
 *  maniere `art`. SEULS « ✓ » et « ⚖ » sont candidats : le troisieme bouton
 *  porte dans son propre libelle les DEUX autres mots (« ✗ Nicht zurückgezahlt
 *  → fehlendes Geld »), et il ouvre une boite a motif que ces chemins-la ne
 *  remplissent pas — la page resterait bloquee dessus. */
const knopfFuerArt = (knoepfe, art) => {
  const kern = artKernVon(art);
  if (!kern) return null;
  return (knoepfe || []).find((k) => !k.zu && ["✓", "⚖"].includes(k.txt.slice(0, 1))
    && k.txt.toLowerCase().includes(kern)) || null;
};

/** Clique un bouton d une carte, visee par le signe de sa section, son nom et
 *  son montant ; le bouton est choisi par son SIGNE de tete. */
const rueckKlick = (page, zeichen, name, betrag, knopfZeichen) =>
  page.evaluate(({ z, name, betrag, k }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const zahl = (t) => {
      const m = n(t).replace(/[−–]/g, "-").match(/(-?\d[\d.]*,\d{2})/);
      if (!m) return null;
      const v = Number(m[1].replace(/\./g, "").replace(",", "."));
      return Number.isFinite(v) ? v : null;
    };
    const sek = [...document.querySelectorAll("section.sec")]
      .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === z);
    if (!sek) return { ok: false, grund: `la section « ${z} » n est pas rendue` };
    const c = [...sek.querySelectorAll(".kf-item")].find((x) => {
      const t = n((x.querySelector(".kf-item-t") || {}).innerText);
      if (!t.includes(name)) return false;
      const chips = [...x.querySelectorAll(".kf-chip")];
      return chips.some((ch) => { const v = zahl(ch.innerText); return v != null && Math.abs(v - betrag) < 0.005; });
    });
    if (!c) return { ok: false, grund: `aucune carte « ${name} » a ${betrag} dans la section « ${z} »` };
    const bs = [...c.querySelectorAll(".kf-lt-akt button")]
      .filter((x) => x.getClientRects().length > 0 && !x.disabled);
    const b = bs.find((x) => n(x.innerText).startsWith(k));
    if (!b) return { ok: false, grund: `aucun bouton ouvert commencant par « ${k} » sur cette carte`,
      gesehen: [...c.querySelectorAll(".kf-lt-akt button")].map((x) => ({ t: n(x.innerText).slice(0, 60), zu: !!x.disabled })) };
    b.scrollIntoView({ block: "center", behavior: "instant" });
    const r = b.getBoundingClientRect();
    b.click();
    return { ok: true, libelle: n(b.innerText).slice(0, 70),
      rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) } };
  }, { z: zeichen, name, betrag, k: knopfZeichen });

/** Ecrit dans le champ de motif du RevisionKnopf d une creance soldee. */
const rueckSchreiben = (page, name, betrag, wert) =>
  page.evaluate(({ name, betrag, wert }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const zahl = (t) => {
      const m = n(t).replace(/[−–]/g, "-").match(/(-?\d[\d.]*,\d{2})/);
      if (!m) return null;
      const v = Number(m[1].replace(/\./g, "").replace(",", "."));
      return Number.isFinite(v) ? v : null;
    };
    const sek = [...document.querySelectorAll("section.sec")]
      .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "✓");
    if (!sek) return { ok: false, grund: "la section « ✓ ERLEDIGTE RÜCKZAHLUNGEN » n est pas rendue" };
    const c = [...sek.querySelectorAll(".kf-item")].find((x) => {
      const t = n((x.querySelector(".kf-item-t") || {}).innerText);
      if (!t.includes(name)) return false;
      return [...x.querySelectorAll(".kf-chip")].some((ch) => {
        const v = zahl(ch.innerText); return v != null && Math.abs(v - betrag) < 0.005; });
    });
    if (!c) return { ok: false, grund: `aucune creance soldee « ${name} » a ${betrag}` };
    const el = c.querySelector(".kf-revision textarea");
    if (!el) return { ok: false, grund: "le champ « Grund (Pflicht) » du RevisionKnopf ne s est pas ouvert" };
    el.scrollIntoView({ block: "center", behavior: "instant" });
    el.focus();
    Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set.call(el, String(wert));
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true };
  }, { name, betrag, wert });

/** Le geste « ↩ Rückzahlung wieder öffnen », isole : il sert aussi de
 *  precondition a « erledigen » et a « fehlendes Geld ». */
async function wiederOeffnenTun(page, o, karte, grundText) {
  const vorher = await rueckAlles(page);
  const ouvre = await rueckKlick(page, RZ.erledigt, karte.name, karte.betrag, "↩");
  if (!ouvre.ok) return { ok: false, grund: `le bouton « ↩ Rückzahlung wieder öffnen » est introuvable ou ferme (${ouvre.grund}${ouvre.gesehen ? " ; vus : " + JSON.stringify(ouvre.gesehen) : ""})` };
  await warten(600);
  const pose = await rueckSchreiben(page, karte.name, karte.betrag, grundText);
  if (!pose.ok) return { ok: false, grund: pose.grund };
  await warten(400);
  const envoi = await rueckKlick(page, RZ.erledigt, karte.name, karte.betrag, "↩");
  if (!envoi.ok) return { ok: false, grund: `le bouton de confirmation du RevisionKnopf est introuvable ou ferme (${envoi.grund})` };

  // LA MESURE PORTE SUR « ⏳ OFFENE », JAMAIS SUR « ✓ ERLEDIGTE ». La seconde
  // est coupee aux douze plus recentes : la carte peut la quitter parce qu une
  // AUTRE quittance l a poussee dehors, et un « −1 » sur ce compteur ne dit
  // donc rien. « ⏳ » est rendue entiere : le « +1 » y est un fait.
  const attendu = await warteAuf(() => rueckAlles(page),
    (a) => zaehle(a.offen, karte.name, karte.betrag) === zaehle(vorher.offen, karte.name, karte.betrag) + 1,
    { sekunden: 45 });
  const toast = await toastsWort(page);
  if (!attendu.ok)
    return { ok: false, toast, vorher, nachher: attendu.wert, dauer_s: attendu.dauer_s,
      grund: `la creance de « ${karte.name} » (${eur(karte.betrag)}) ne rejoint pas « ⏳ OFFENE RÜCKZAHLUNGEN » en ${attendu.dauer_s} s`
        + ` (offen ${zaehle(vorher.offen, karte.name, karte.betrag)} → ${zaehle(attendu.wert.offen, karte.name, karte.betrag)})`
        + `${toast ? ` ; toasts : ${toast}` : ""}` };
  return { ok: true, toast, vorher, nachher: attendu.wert, dauer_s: attendu.dauer_s,
    // Mesure d appoint, jamais un critere : « ✓ » est plafonnee a douze.
    erledigt_delta: zaehle(attendu.wert.erledigt, karte.name, karte.betrag)
      - zaehle(vorher.erledigt, karte.name, karte.betrag) };
}

/** Une creance OUVERTE.
 *
 *  ELLE EST D ABORD CHERCHEE TELLE QU ELLE EST : une creance qui se tient dans
 *  « ⏳ OFFENE RÜCKZAHLUNGEN » est l objet meme de ces portes, et s en servir
 *  ne defait rien.
 *
 *  ELLE N EST FABRIQUEE QUE PAR UN APPELANT QUI SAIT LA REMETTRE. Rouvrir une
 *  quittance du monde, c est rappeler un salarie pour un argent deja rentre
 *  (cloche `kritisch` « Kraftstoff zurückzahlen ») : ce n est tolerable que si
 *  la ligne est RECLOSE avec le MEME `erledigtArt` juste apres, ce que seul
 *  « ✓ / ⚖ » sait faire. « ✗ fehlendes Geld » et « 💶 Vom Lohn abziehen »
 *  reclosent autrement et n ont aucune porte de retour dans ce profil : ils
 *  passent `darfWiederOeffnen: false` et rendent BLOCKED. Quand une quittance
 *  porte deja la marque de ce lot, elle passe devant les autres : le lot
 *  revient sur SON propre objet plutot que d en toucher un neuf.
 *
 *  Rend { ok, karte, artAlt, vorbedingung, grund }. */
async function sorgeFuerOffeneRueckzahlung(page, o, g, { was = "Vorbedingung", ausser = [], darfWiederOeffnen = false } = {}) {
  const alles = await rueckAlles(page);
  // 24.09.2026 — LE FILTRE PAR PROPRIETAIRE, AVANT TOUTE AUTRE CHOSE. Une
  // creance ouverte de la campagne n est PAS un objet que ce lot peut
  // trancher au hasard : c est de l argent reel d un salarie que ce lot n a
  // pas seme. Seule la creance de la chaine S (nom + montant de la Freigabe
  // marquee) est prise ; s il y en a plusieurs, c est une ambiguite qui
  // refuse aussi (unicite exigee) plutot qu un choix au hasard.
  const brut = (alles.offen || []).filter((c) => !ausser.includes(`${c.name}|${c.betrag}`));
  const frei = brut.filter(nurKetteS);
  if (frei.length > 1)
    return { ok: false, alles,
      grund: `${frei.length} creance(s) ouverte(s) portent A LA FOIS le nom « ${S_MITARBEITER} » et le montant de la chaine S :`
        + " l unicite exigee par ce filtre n est pas respectee, et ce lot ne devine pas laquelle est la sienne — BLOCKED plutot qu un choix au hasard" };
  if (frei.length)
    return { ok: true, karte: frei[0], artAlt: null, gefertigt: false,
      vorbedingung: "aucune : la creance de la chaine « BE-KS1-S » (nom + montant de la Freigabe marquee) etait deja ouverte" };

  const manque = `aucune creance ouverte DE LA CHAINE « BE-KS1-S » (« ⏳ OFFENE RÜCKZAHLUNGEN » : ${brut.length} carte(s), toutes du monde ou d une autre chaine)`
    + ` : un cas NEUF nait d une Schicht Storniert/Ausfall ou d un homme retire du plan, c est-a-dire d un geste de l Einsatzleitung,`
    + ` et le profil kraftstoff n a le Wochenplan qu en LECTURE (roles.js l.60, l.233). Ce lot ne prend plus JAMAIS la premiere creance trouvee :`
    + ` une creance de la campagne est de l argent reel qu il n a pas seme (danger releve le 24.09.2026)`;

  // 24.09.2026 — DANS LA FENETRE (S_STAND charge), la quittance de la chaine S
  // se rouvre pour tout appelant : c est l objet de la chaine, et la
  // restauration de la photo A rend son etat. Hors fenetre, rien ne change.
  if (!darfWiederOeffnen && !S_STAND)
    return { ok: false, alles,
      grund: `${manque}. Ce geste NE FABRIQUE PAS sa creance : rouvrir une quittance de « ✓ ERLEDIGTE »`
        + ` (${alles.erledigt === null ? "section absente" : alles.erledigt.length + " carte(s)"}) la reclorait ensuite`
        + ` d une AUTRE maniere que celle qu elle portait, et ce profil n a pas de porte de retour (« Buchung zurücknehmen » est un autre article)`
        + ` — la campagne VT2609 y perdrait une decision d argent, sans remise en etat possible` };

  // Candidates : une quittance rouvrable ET reclosable a l identique. Sans
  // mot de maniere lisible sur la pastille verte, on ne saurait pas quel
  // bouton rejouer : la carte est ecartee plutot que deplacee au hasard.
  const soldees = (alles.erledigt || [])
    .filter((c) => c.betrag != null && c.knoepfe.some((k) => k.txt.startsWith("↩")) && String(c.art || "").trim())
    .filter((c) => !ausser.includes(`${c.name}|${c.betrag}`));
  if (!soldees.length)
    return { ok: false, alles,
      grund: `${manque}, et aucune quittance rouvrable ET reclosable a l identique dans « ✓ ERLEDIGTE »`
        + ` (${alles.erledigt === null ? "section absente, donc aucune creance soldee" : alles.erledigt.length + " carte(s), sans bouton « ↩ » ou sans maniere lisible sur la pastille verte"})` };

  // La marque du lot d abord : revenir sur son propre objet. 24.09.2026 —
  // A DEFAUT, JAMAIS soldees[0] : rouvrir une quittance de la campagne
  // rappelle un salarie pour un argent deja rentre. Seule la chaine S est un
  // repli acceptable ; sans elle, BLOCKED.
  const meine = soldees.filter((c) => (c.historie || []).some((h) => h.includes(PRAEFIX)));
  // DANS LA FENETRE, la chaine S SEULE, et unique : une quittance d un tour
  // d avant qui porte « BE-KS2 » dans son historique est une quittance de la
  // CAMPAGNE rouverte puis reclose avant le filtre du 24.09 — elle n est pas
  // l objet de la chaine.
  const sQuittungen = S_STAND ? soldees.filter(nurKetteS) : [];
  if (S_STAND && sQuittungen.length > 1)
    return { ok: false, alles, grund: `${sQuittungen.length} quittances portent le nom et le montant de la chaine S : ambigu, BLOCKED plutot qu un choix au hasard` };
  const cible = S_STAND ? (sQuittungen[0] || null) : (meine[0] || soldees.find(nurKetteS) || null);
  if (!cible)
    return { ok: false, alles,
      grund: `${manque}, et aucune quittance DE CE LOT NI DE LA CHAINE « BE-KS1-S » n est rouvrable ET reclosable a l identique`
        + ` dans « ✓ ERLEDIGTE » (${soldees.length} quittance(s) rouvrable(s) au total, toutes du monde ou d une autre chaine —`
        + " danger releve le 24.09.2026 : ce lot ne rouvre plus une quittance au hasard)" };
  const grundText = motiv(g, `${was} wieder geoeffnet`);
  const r = await wiederOeffnenTun(page, o, cible, grundText);
  if (!r.ok) return { ok: false, grund: `la porte « ↩ Rückzahlung wieder öffnen » n a pas rendu la creance de « ${cible.name} » a la file : ${r.grund}` };
  const neu = (await rueckLesen(page, RZ.offen) || []).find((c) => c.name === cible.name && gleich(c.betrag, cible.betrag));
  if (!neu) return { ok: false, grund: `la creance de « ${cible.name} » est bien passee en « ⏳ OFFENE » mais n y est plus relisible` };
  return { ok: true, karte: neu, artAlt: cible.art, gefertigt: true,
    vorbedingung: `la quittance${meine.length ? " DE CE LOT" : ""} de « ${cible.name} » (${eur(cible.betrag)} · ${cible.art || "?"}) a ete ROUVERTE pour offrir une creance ouverte`
      + ` (motif « ${grundText} ») — elle doit etre RECLOSE avec le meme mot` };
}

/** Le geste « ✗ Nicht zurückgezahlt → fehlendes Geld », isole : il sert aussi
 *  a fabriquer une DETTE au compte carburant (precondition du Lohnabzug). */
async function alsFehlendTun(page, o, karte, grundText) {
  const vorher = await rueckAlles(page);
  const klick = await rueckKlick(page, RZ.offen, karte.name, karte.betrag, "✗");
  if (!klick.ok)
    return { ok: false, grund: `le bouton « ✗ Nicht zurückgezahlt → fehlendes Geld » est absent ou ferme sur la carte de « ${karte.name} » (${klick.grund})`
      + ` — il n est rendu que pour drole « kraftstoff » ou « master » (LeitstandRueckzahlungen.jsx l.195-197)` };

  const boite = await frageAbwarten(page, 15);
  if (!boite) {
    const toast = await toastsWort(page);
    return { ok: false, toast,
      grund: `le clic n a ouvert aucune boite « Als fehlendes Geld festhalten? »${toast ? ` ; toasts : ${toast}` : " et aucun toast n est venu"}`
        + ` — l ecran refuse quand aucune transaction n est retrouvee (« Keine Transaktion zu diesem Fall gefunden »)` };
  }
  if (!boite.hatEingabe) {
    await frageAbbrechen(page);
    return { ok: false, boite, grund: "la boite ne porte pas le champ « Grund (Pflicht) » exige depuis le 04.09 (A1-6) : le geste n a pas ete confirme" };
  }
  const conf = await frageBestaetigen(page, { text: grundText });
  if (!conf.ok) {
    // Une boite laissee ouverte couvre l ecran et tue TOUS les gestes qui
    // suivent : on la referme avant de rendre le motif.
    await frageAbbrechen(page);
    return { ok: false, boite: conf.boite, grund: `la boite « Als fehlendes Geld festhalten? » : ${conf.grund}` };
  }

  // DEUX FAITS POSITIFS, aucun delta sur « ✓ » : le depart de « ⏳ » (liste
  // entiere, donc un « −1 » y est un fait) et la PRESENCE de la carte dans
  // « ✓ » — une quittance qu on vient d ecrire est la plus recente, donc
  // jamais coupee par le `slice(0, 12)` de LeitstandRueckzahlungen.jsx l.81.
  const attendu = await warteAuf(() => rueckAlles(page),
    (a) => zaehle(a.offen, karte.name, karte.betrag) === zaehle(vorher.offen, karte.name, karte.betrag) - 1
      && zaehle(a.erledigt, karte.name, karte.betrag) >= 1,
    { sekunden: 45 });
  const toast = await toastsWort(page);
  if (!attendu.ok)
    return { ok: false, toast, boite, vorher, nachher: attendu.wert, dauer_s: attendu.dauer_s,
      grund: `la creance de « ${karte.name} » (${eur(karte.betrag)}) ne quitte pas « ⏳ OFFENE » pour « ✓ ERLEDIGTE » en ${attendu.dauer_s} s`
        + ` (offen ${zaehle(vorher.offen, karte.name, karte.betrag)} → ${zaehle(attendu.wert.offen, karte.name, karte.betrag)},`
        + ` presente dans « ✓ » : ${zaehle(attendu.wert.erledigt, karte.name, karte.betrag) >= 1})`
        + `${toast ? ` ; toasts : ${toast}` : ""}` };
  return { ok: true, toast, boite, vorher, nachher: attendu.wert, dauer_s: attendu.dauer_s };
}

// ============================================================
//  5. LIRE ET AGIR — VOLET « 🛠 ZUORDNUNG »
// ============================================================

/** Les cartes de Tankbeleg, tous groupes confondus. Le statut vient de la
 *  COULEUR de la pastille (STATUS_META), jamais de son mot. */
const zuordLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const q = (c, s) => { const e = c.querySelector(s); return e ? n(e.innerText) : ""; };
  const FARBEN = ["gruen", "blau", "orange", "rot", "grau"];
  return [...document.querySelectorAll(".kf-item")].map((c) => {
    const kopf = c.querySelector(".kf-item-h");
    const chip = kopf ? kopf.querySelector(".kf-chip") : null;
    const name = q(c, ".kf-item-t"), fahrt = q(c, ".kf-item-g"), betrag = q(c, ".kf-item-d");
    const akt = c.querySelector(".kf-lt-akt.no-print");
    return {
      schluessel: [name, fahrt, betrag].join(" ¦ "),
      name, fahrt, betragWort: betrag,
      farbe: chip ? (FARBEN.find((f) => chip.classList.contains(f)) || "") : "",
      chipWort: chip ? n(chip.innerText) : "",
      zeile: q(c, ".kf-item-z"),
      knoepfe: akt ? [...akt.querySelectorAll("button")].map((b) => ({ txt: n(b.innerText), zu: !!b.disabled, klasse: String(b.className || "") })) : [],
      formOffen: !!c.querySelector(".kf-lt-form"),
      // Audit lot 1 : la liste du panneau peut etre une JosanWahl.
      hatAuswahl: !!c.querySelector(".kf-lt-form select, .kf-lt-form .jw-knopf"),
      gewaehlt: (() => {
        const s = c.querySelector(".kf-lt-form select");
        if (s) return s.selectedOptions[0] ? n(s.selectedOptions[0].text) : null;
        const j = c.querySelector(".kf-lt-form .jw-knopf .jw-wert");
        return j ? n(j.innerText) : null;
      })(),
      optionen: [...c.querySelectorAll(".kf-lt-form select option")].map((op) => n(op.text)),
      txt: n(c.innerText).slice(0, 600),
    };
  });
});

const zuordVon = (liste, schluessel) => (liste || []).find((c) => c.schluessel === schluessel) || null;
const zuordStatus = (c) => (c ? (ZUORD_STATUS[c.farbe] || "") : "");

/** 23.09.2026 · LES DEUX MARQUES DU BLOC BE DESIGNENT LE MEME MONDE.
 *  « BE-KS1 » (be/kraftstoff-1.mjs et les semences de be/mitarbeiter-2.mjs,
 *  « … · BE-KS1-A » dans la Besonderheit) et « BE-KS2 » (ce lot) sont deux
 *  prefixes d objets de la SUITE : la ligne de mission d un Tankbeleg de
 *  semence (`.kf-item-g`, lue ici dans `fahrt`) porte « BE-KS1-A ». */
//  24.09.2026 — ET LE PROBEKASTEN DU MOYEU BE-EL2 : une Anfrage sur une
//  Schicht de ce Kasten ne peut etre que la chaine S (la seule Schicht de m01
//  qui ne soit pas de la campagne), et elle n existe que dans la FENETRE de
//  la sequence finale. Sa carte « auto » n a aucun enregistrement : la
//  rattacher puis la detacher la rend exactement (zuordnung-manuell,
//  zuordnung-aufheben).
const MARKEN_DER_SUITE = /BE-KS[12](?:-[A-Z])?(?![\w])|BE-EL2 Probekasten/;
const vonDerSuite = (c) => !!c && MARKEN_DER_SUITE.test(`${c.fahrt || ""} ${c.zeile || ""}`);

/** Les cartes LIBRES qu un rattachement puis un detachement rendent
 *  EXACTEMENT : celles de la suite d abord (quel que soit leur statut libre),
 *  puis les cartes « offen » de la campagne, qui n ont aucun enregistrement.
 *  Jamais une carte « auto » ou « pauschal » de la campagne : leur
 *  enregistrement serait ecrase par `tankbelegZuordnen` puis supprime par
 *  `tankbelegAufheben` (ln/managementRepository.js). */
const freiOhneZerstoerung = (liste) => {
  const libre = (c) => ["offen", "auto", "pauschal"].includes(zuordStatus(c));
  return [
    ...(liste || []).filter((c) => libre(c) && vonDerSuite(c)),
    ...(liste || []).filter((c) => zuordStatus(c) === "offen" && !vonDerSuite(c)),
  ];
};

/** La carte est-elle SEULE a porter cette clef ? Deux pleins du meme homme, du
 *  meme trajet et du meme montant partagent `.kf-item-t` + `.kf-item-g` +
 *  `.kf-item-d` ; `zuordVon` rendrait alors la premiere, et le geste mesurerait
 *  une carte qu il n a pas touchee. Aucune carte ne porte d id : quand la clef
 *  est double, le geste rend BLOCKED. */
const zuordEindeutig = (liste, schluessel) =>
  (liste || []).filter((c) => c.schluessel === schluessel).length === 1;

/** Le chantier PROPOSE, lu dans la ligne d une carte « auto » :
 *  `Vorschlag: 🛠 <b>NOM</b> — aus der Schicht …` (LeitstandZuordnung.jsx
 *  l.136-137). Le mot « Vorschlag » passe par tt() ; le signe et le tiret
 *  cadratin, non : on lit entre les deux. */
const autoBaustelleAus = (zeile) => {
  const m = String(zeile || "").match(/🛠\s*(.+?)\s*—/);
  return m ? m[1].trim() : "";
};

/** Le chantier d une carte « manuell » : `🛠 <b>NOM</b> · 📝 „note“ · herkunft`
 *  (LeitstandZuordnung.jsx l.133-135). La ligne continue avec les spans
 *  voisins (`🧾 Beleg: …`, le lien de piece jointe) quand il n y a ni note ni
 *  herkunft : on s arrete a leurs signes autant qu au point median.
 *  A n employer que sur une carte verte. */
const manuellBaustelleAus = (zeile) => {
  const m = String(zeile || "").match(/🛠\s*([^·🧾📎⭐]+)/);
  return m ? m[1].trim() : "";
};

/** La note explicative d une carte « manuell », entre « 📝 „ » et « “ ».
 *  Chaine vide quand la carte n en porte pas. */
const notizAus = (zeile) => {
  const m = String(zeile || "").match(/📝\s*„([^“]*)“/);
  return m ? m[1].trim() : "";
};

/** Le geste de masse, en tete de l onglet : sa presence et son compte. Il est
 *  LU, jamais clique — il libere en boucle TOUTES les propositions bleues de
 *  l ecran (LeitstandZuordnung.jsx l.78-87), c est-a-dire N rattachements de la
 *  campagne que ce lot ne pourrait pas defaire un a un a coup sur. Le compteur
 *  du bouton part donc au rapport, et rien d autre. */
const massenKnopfLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const b = [...document.querySelectorAll("button.btn-prim")]
    .find((x) => n(x.innerText).startsWith("🔗"));
  if (!b) return null;
  const m = n(b.innerText).match(/\((\d+)\)\s*$/);
  return { txt: n(b.innerText), anzahl: m ? Number(m[1]) : null, zu: !!b.disabled };
});

/** Clique dans une carte du volet Zuordnung, visee par sa CLEF. */
const zuordKlick = (page, schluessel, selektor, { text = null } = {}) =>
  page.evaluate(({ schluessel, selektor, text }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const q = (c, s) => { const e = c.querySelector(s); return e ? n(e.innerText) : ""; };
    const c = [...document.querySelectorAll(".kf-item")]
      .find((x) => [q(x, ".kf-item-t"), q(x, ".kf-item-g"), q(x, ".kf-item-d")].join(" ¦ ") === schluessel);
    if (!c) return { ok: false, grund: "carte absente de l ecran" };
    let els = [...c.querySelectorAll(selektor)]
      .filter((e) => e.getClientRects().length > 0 && !e.disabled && e.getAttribute("aria-disabled") !== "true");
    if (text) els = els.filter((e) => n(e.innerText).startsWith(text));
    const feuilles = els.filter((e) => !els.some((other) => other !== e && e.contains(other)));
    const el = (feuilles.length ? feuilles : els)[0];
    if (!el) return { ok: false, grund: `aucun « ${selektor} »${text ? ` commencant par « ${text} »` : ""} ouvert dans la carte`,
      gesehen: [...c.querySelectorAll("button")].map((e) => ({ t: n(e.innerText).slice(0, 50), zu: !!e.disabled })) };
    el.scrollIntoView({ block: "center", behavior: "instant" });
    const r = el.getBoundingClientRect();
    el.click();
    return { ok: true, libelle: n(el.innerText).slice(0, 70),
      rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) } };
  }, { schluessel, selektor, text });

/** Pose le Baustellenkasten et la note dans le panneau ouvert d une carte.
 *  `ziel` vaut null pour GARDER l option pre-selectionnee (celle du chantier
 *  deja rattache, ou celle du Vorschlag) : c est ainsi qu on corrige une
 *  Zuordnung sans deplacer un seul euro. */
// AUDIT DU 08.10.2026 (lot 1) : le Baustellenkasten du panneau est une
// JosanWahl (clause 459) ; `form.querySelector("select")` ne la trouvait
// plus et TOUT rattachement sortait BLOCKED « aucun selecteur ». Sur la forme
// de la maison, la carte recoit un repere, le Kasten se choisit par waehlen()
// (texte exact, sinon contenu, comme avant), et le libelle choisi se relit
// sur le bouton ; `ziel` null garde toujours la ligne pre-selectionnee.
async function zuordFormular(page, schluessel, opts) {
  const r = await zuordFormularRoh(page, schluessel, opts);
  if (!r.ok || !r.hauswahl) return r;
  if (opts && opts.ziel) {
    const w = await waehlen(page, null, { innerhalb: "[data-be-ziel=\"ks-karte\"] .kf-lt-form", index: 0 }, String(opts.ziel), { marke: "ks-zuord-kasten" });
    if (!w.ok) return { ok: false, grund: `le Baustellenkasten « ${opts.ziel} » n est pas dans le selecteur : ${w.grund}`, optionen: w.optionen || null };
    return { ...r, gewaehlt: w.text };
  }
  return r;
}

const zuordFormularRoh = (page, schluessel, { ziel = null, note = "" }) =>
  page.evaluate(({ schluessel, ziel, note }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const q = (c, s) => { const e = c.querySelector(s); return e ? n(e.innerText) : ""; };
    const c = [...document.querySelectorAll(".kf-item")]
      .find((x) => [q(x, ".kf-item-t"), q(x, ".kf-item-g"), q(x, ".kf-item-d")].join(" ¦ ") === schluessel);
    if (!c) return { ok: false, grund: "carte absente de l ecran" };
    const form = c.querySelector(".kf-lt-form");
    if (!form) return { ok: false, grund: "le panneau de Zuordnung ne s est pas ouvert dans la carte" };
    const sel = form.querySelector("select");
    const jw = sel ? null : form.querySelector(".jw-knopf");
    if (jw) {
      document.querySelectorAll("[data-be-ziel=\"ks-karte\"]").forEach((x) => x.removeAttribute("data-be-ziel"));
      c.setAttribute("data-be-ziel", "ks-karte");
      const ta = form.querySelector("textarea");
      if (!ta) return { ok: false, grund: "aucun champ de note dans le panneau" };
      ta.focus();
      Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set.call(ta, String(note));
      ta.dispatchEvent(new Event("input", { bubbles: true }));
      ta.dispatchEvent(new Event("change", { bubbles: true }));
      return { ok: true, hauswahl: true, gewaehlt: n((jw.querySelector(".jw-wert") || {}).innerText) || null, optionen: null };
    }
    if (!sel) return { ok: false, grund: "aucun selecteur de Baustellenkasten dans le panneau (l ecran dit alors « Keine Baustelle in den geladenen Wochen. »)",
      hinweis: n((form.querySelector(".hint") || {}).innerText) };
    if (ziel) {
      const op = [...sel.options].find((x) => n(x.text) === n(ziel)) || [...sel.options].find((x) => n(x.text).includes(n(ziel)));
      if (!op) return { ok: false, grund: `le Baustellenkasten « ${ziel} » n est pas dans le selecteur`,
        optionen: [...sel.options].map((x) => n(x.text)).slice(0, 20) };
      Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(sel, op.value);
      sel.dispatchEvent(new Event("change", { bubbles: true }));
    }
    const ta = form.querySelector("textarea");
    if (!ta) return { ok: false, grund: "aucun champ de note dans le panneau" };
    ta.focus();
    Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set.call(ta, String(note));
    ta.dispatchEvent(new Event("input", { bubbles: true }));
    ta.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true, gewaehlt: sel.selectedOptions[0] ? n(sel.selectedOptions[0].text) : null,
      optionen: [...sel.options].map((x) => n(x.text)).length };
  }, { schluessel, ziel, note });

/** Le geste complet « ouvrir le panneau, choisir, noter, ✓ Zuordnen », isole :
 *  il sert aussi de precondition a « ✕ Zuordnung aufheben ». */
async function zuordnenTun(page, karte, { ziel = null, note }) {
  // LA PREUVE NE DOIT PAS ETRE VRAIE AVANT LE GESTE. `warteAuf` interroge
  // l ecran une premiere fois AVANT d attendre : si la note se lisait deja sur
  // la ligne, le predicat serait satisfait sans qu aucune porte ait ete
  // franchie. `motiv()` la rend unique par appel — ce garde le verifie.
  const vorher = zuordVon(await zuordLesen(page), karte.schluessel);
  if (vorher && vorher.zeile.includes(note))
    return { ok: false, schonDa: true, karte: vorher,
      grund: `la note « ${note} » se lit DEJA sur la ligne de la carte avant le geste : la relecture qui suit ne prouverait rien (defaut d instrument, pas d ecran)` };

  const auf = await zuordKlick(page, karte.schluessel, ".kf-lt-akt.no-print > button.btn-ghost.sm", { text: "" });
  if (!auf.ok) return { ok: false, grund: `le bouton d ouverture du panneau (« 🛠 Andere Baustelle wählen » / « ✎ Zuordnung ändern » / « 🛠 Doch einer Baustelle zuordnen ») est introuvable ou ferme (${auf.grund}${auf.gesehen ? " ; vus : " + JSON.stringify(auf.gesehen) : ""})` };
  await warten(700);
  const form = await zuordFormular(page, karte.schluessel, { ziel, note });
  if (!form.ok) return { ok: false, grund: form.grund, hinweis: form.hinweis, optionen: form.optionen };
  await warten(400);
  // La boite aux toasts se VIDE juste avant le clic decisif : un refus laisse
  // par un geste precedent se lirait sinon comme la reponse de celui-ci.
  await toastsHolen(page).catch(() => null);
  const envoi = await zuordKlick(page, karte.schluessel, ".kf-lt-form button.bst-ok");
  if (!envoi.ok) return { ok: false, gewaehlt: form.gewaehlt,
    grund: `le bouton « ✓ Zuordnen » est introuvable ou ferme (${envoi.grund}) — il reste ferme quand aucun Baustellenkasten n est charge` };

  // 24.09.2026 (tour 6c) — 240 S JUGES PAR LE FAIT, ET UN REFUS ARRETE TOUT
  // DE SUITE. La confirmation passe par l ecriture puis le journal (1 a 3 min
  // sous le balayage, meme famille que lnb-box-manuell) : 45 s coupaient
  // avant le fait. Et un toast d erreur ne se lisait qu APRES ces 45 s, par
  // l appelant : le tour 6c a attendu 45,3 s une carte que la porte avait
  // refusee des la premiere seconde (« Keine Berechtigung … »). Les toasts sont
  // donc releves DANS la boucle (`toastsHolen` vide la boite : ce qui est lu
  // ici est rendu dans `toasts`, et l appelant le cite), et le premier toast
  // « err » rend la main avec son texte mot pour mot.
  //  LA PASTILLE EST CELLE DE LA CARTE VISEE, PAR SA CLEF (nom, ligne de
  //  mission avec la marque de la semence, heure) : `zuordVon` ne prend
  //  jamais la premiere carte venue, et `zuordEindeutig` a ete verifie par
  //  l appelant.
  const vus = [];
  let fehler = null;
  const attendu = await warteAuf(async () => {
    const l = await toastsHolen(page).catch(() => []);
    for (const t of l || []) {
      vus.push(`${t.typ}: ${t.text}`);
      if (!fehler && t.typ === "err") fehler = t.text;
    }
    return zuordVon(await zuordLesen(page), karte.schluessel);
  }, (c) => !!fehler || (!!c && zuordStatus(c) === "manuell" && c.zeile.includes(note)), { sekunden: 240 });
  const toasts = vus.join(" | ");
  const gelesen = `pastille lue sur la carte visee : « ${attendu.wert ? attendu.wert.farbe + " / " + attendu.wert.chipWort : "carte absente"} », ligne : « ${attendu.wert ? attendu.wert.zeile : "-"} »`;
  if (fehler)
    return { ok: false, verweigert: fehler, gewaehlt: form.gewaehlt, karte: attendu.wert, dauer_s: attendu.dauer_s, toasts,
      grund: `la porte a REFUSE la Zuordnung apres ${attendu.dauer_s} s, mot pour mot : « ${fehler} » (${gelesen})` };
  if (!attendu.ok)
    return { ok: false, gewaehlt: form.gewaehlt, karte: attendu.wert, dauer_s: attendu.dauer_s, toasts,
      grund: `la carte ne devient pas « manuell » avec la note « ${note} » en ${attendu.dauer_s} s (${gelesen})` };
  return { ok: true, gewaehlt: form.gewaehlt, karte: attendu.wert, dauer_s: attendu.dauer_s, toasts };
}

/** 24.09.2026 (tour 6c) — UN REFUS DE DROIT SUR UNE PORTE QUE L ECRAN OFFRE.
 *  « Keine Berechtigung: Rolle „Kraftstoff“ darf im Bereich
 *  „Leistungsnachweise“ nicht schreiben » : le volet « 🛠 Zuordnung » du
 *  Leitstand rend « ✓ Zuordnen », « ✓ Vorschlag übernehmen » et « 🛠 Doch
 *  einer Baustelle zuordnen » des qu il recoit `onZuordnen`
 *  (KraftstoffLeitstand.jsx, `kannZuordnen`), et App.jsx le lui passe
 *  (`tbZuordnen` → `lnManagementRepository.tankbelegZuordnen`) ; mais la
 *  garde du depot (`torWache("ln", { je: … })`, managementRepository.js)
 *  ne met que `tankbelegAufheben` et les portes du Postfach sous `dateien` :
 *  `tankbelegZuordnen` reste sous `ln` (master, chefin, lnb). L ecran promet
 *  un geste que la porte refuse : c est un defaut de l application, et le
 *  sens de sa correction (ouvrir la porte au Kraftstoff, ou retirer les
 *  boutons) est une decision de droit, pas de recette. Le verdict reste FAIL
 *  et le dit.
 *
 *  24.09.2026, LA DECISION EST PRISE (le propriétaire : « corrige et fait selon ton
 *  vorschlag ») : la porte s ouvre, les boutons restent. `tankbelegZuordnen`
 *  prend le domaine etroit `tankbeleg_zuordnung` (src/lib/roles.js : master,
 *  chefin, lnb, kraftstoff ; managementRepository.js, `je`). Le garde-fou
 *  reste : un refus de droit sur ce geste n est plus une question ouverte,
 *  c est un ECART que le motif nomme — un paquet servi plus ancien que le
 *  correctif, une surcharge des Stammdaten qui a retire le Kraftstoff du
 *  domaine « Tankbeleg zuordnen », ou une regression. Toujours FAIL. */
const istRechtsAbsage = (t) => /Keine Berechtigung/i.test(String(t || ""));
const rechtsGrund = (fehler) => `la porte refuse le droit, mot pour mot : « ${fehler} ». `
  + "DEFAUT D APPLICATION, PAS DE RECETTE : le volet « 🛠 Zuordnung » offre le geste au profil kraftstoff "
  + "(KraftstoffLeitstand.jsx, `kannZuordnen` ; App.jsx, `tbZuordnen` → `lnManagementRepository.tankbelegZuordnen`), "
  + "et depuis la decision de le propriétaire du 24.09 la porte le lui ouvre : `tankbelegZuordnen` est sous `tankbeleg_zuordnung` "
  + "(master, chefin, lnb, kraftstoff ; src/lib/roles.js et src/modules/ln/managementRepository.js, `je`). "
  + (/Leistungsnachweise/.test(String(fehler || ""))
    ? "Le refus nomme encore « Leistungsnachweise » : le paquet servi est ANTERIEUR au correctif (comparer BE-BUILD.txt au commit)"
    : /Tankbeleg zuordnen/.test(String(fehler || ""))
      ? "Le refus nomme « Tankbeleg zuordnen » : la surcharge des Stammdaten (Schreibrechte) a retire le Kraftstoff de ce domaine, a relire au tableau des droits"
      : "Le refus nomme un autre domaine : regression de la garde du depot, a relire dans managementRepository.js");

/** Le geste « ✕ Zuordnung aufheben », boite comprise.
 *
 *  Le clic ne suffit plus : la maison ouvre desormais « Zuordnung des
 *  Tankbelegs aufheben? » avec un motif OBLIGATOIRE. Une recette qui se
 *  contente de cliquer reste plantee sur cette boite, et le rouge qu elle rend
 *  accuse un changement qui n y est pour rien.
 *
 *  LE MOTIF QU ON Y ECRIT EST UN GAIN, pas une formalite : il porte la marque
 *  du lot, son ancre et le jour joue, il part dans le Verlauf et se relit sur
 *  la carte. Un tour suivant retrouve ainsi SON propre detachement au lieu
 *  d en poser un second — l idempotence que ces lots viennent de recevoir.
 *
 *  TANT QUE LA BASCULE N EST PAS EN LIGNE, `aufheben` (LeitstandZuordnung.jsx
 *  l.89-94) agit DIRECTEMENT et aucune boite ne s ouvre : on ne l exige donc
 *  pas, on la sert quand elle est la. Le verdict, lui, ne bouge pas d un
 *  pouce — il reste la pastille relue sur la carte, jamais le clic, jamais la
 *  boite. */
async function aufhebenTun(page, karte, grundText) {
  const klick = await zuordKlick(page, karte.schluessel, ".kf-lt-akt.no-print > button.linkbtn.del", { text: "✕" });
  if (!klick.ok)
    return { ok: false, knopfFehlt: true, klick,
      grund: `le bouton « ✕ Zuordnung aufheben » est introuvable ou ferme (${klick.grund}${klick.gesehen ? " ; vus : " + JSON.stringify(klick.gesehen) : ""})` };

  // Quatre secondes : une boite de la maison est rendue par le MEME cycle de
  // React que le clic, elle est la tout de suite ou elle n existe pas.
  const boite = await frageAbwarten(page, 4);
  if (!boite) return { ok: true, klick, boite: null, motiv: null };

  const conf = await frageBestaetigen(page, { text: grundText });
  if (!conf.ok) {
    // Une boite laissee ouverte couvre l ecran et tue TOUS les gestes suivants.
    await frageAbbrechen(page);
    return { ok: false, klick, boite: conf.boite || boite,
      grund: `la boite ouverte par « ✕ Zuordnung aufheben » n a pas ete confirmee : ${conf.grund}` };
  }
  return { ok: true, klick, boite: conf.boite, motiv: grundText };
}

// ============================================================
//  6. LA TABLE DES GESTES
//
//  L ordre de la table suit l ordre du document (c est aussi celui dans
//  lequel le pupitre les joue). Chaque fonction reste toutefois AUTONOME :
//  elle fabrique a l ecran ce qu il lui faut, et le dit dans `lu`.
// ============================================================
export const GESTE = {

  // ------------------------------------------------------------
  //  S126 · Leitstand › Belege › Aufrechnung (case a cocher par Mitarbeiter)
  //
  //  Un reglage de compte, pas une ecriture d argent : la case autorise la
  //  PROCHAINE Freigabe a compenser la dette. La porte est jouee ALLER et
  //  RETOUR, pour que le monde finisse comme il a commence.
  //
  //  UN SEUL TEMOIN, ET IL EST NOMME. La classe `on` du label et la coche du
  //  champ viennent du MEME etat (LeitstandBelege.jsx l.472-474 :
  //  `className={… (s.aufrechnung ? " on" : "")}` et `checked={s.aufrechnung}`).
  //  Une case React controlee ne peut pas contredire sa classe : les annoncer
  //  comme deux preuves etait une preuve comptee deux fois. Le temoin retenu est
  //  la classe `on`, posee par le modele ; `kaestchen` est conserve dans `lu`
  //  comme simple releve, jamais comme second fait.
  //
  //  SI LE RETOUR NE PASSE PAS, LE MONDE RESTE MODIFIE. Le geste retente une
  //  fois, puis le DIT en tete de son motif : un salarie garderait sinon une
  //  Aufrechnung qu il n avait pas, et la prochaine Freigabe serait compensee
  //  sans que personne l ait decide.
  //
  //  On prefere un compte au solde POSITIF OU NUL : sur un solde negatif, une
  //  Aufrechnung laissee ouverte partirait avec la prochaine Freigabe.
  // ------------------------------------------------------------
  "kraftstoff-aufrechnung": async (page, o, g) => {
    const prep = await vorbereiten(page, o, VOLET.belege);
    if (!prep.ok) return { statut: "BLOCKED", grund: prep.grund };

    const salden = await saldenLesen(page);
    if (salden === null)
      return { statut: "BLOCKED", grund: "la section « € MITARBEITER-KONTEN — SALDEN & AUFRECHNUNG » n est pas rendue au volet « 🧾 Belege & Konten »" };
    const mitSchalter = salden.filter((s) => s.hatSchalter);
    if (!mitSchalter.length)
      return { statut: "BLOCKED", lu: { konten: salden.length, namen: salden.map((s) => s.name).slice(0, 10) },
        grund: `aucune ligne de compte ne porte la case « Aufrechnung » (${salden.length} ligne(s) lue(s) ; l ecran dit « Noch keine Konten oder Bewegungen. » quand il n y a aucun compte)` };

    const cible = mitSchalter.find((s) => s.saldo != null && s.saldo >= 0) || mitSchalter[0];
    const avant = cible.aufrechnung;

    // ---- Aller : la case bascule a l oppose.
    const k1 = await saldoKlick(page, cible.name, "label.kf-frei-tgl input[type=checkbox]");
    if (!k1.ok) return { statut: "BLOCKED", lu: { ligne: cible.txt }, grund: `la case « Aufrechnung » de « ${cible.name} » n a pas pu etre cliquee : ${k1.grund}` };
    // 17.09 : 240 s, pas 30 — la case ne se relit qu au retour de la
    // commande (magasin serialise par cle, une a trois minutes sous le
    // balayage) ; un rouge qui survit a 240 s est celui de l app.
    const hin = await warteAuf(async () => saldoVon(await saldenLesen(page), cible.name),
      (s) => !!s && s.aufrechnung === !avant, { sekunden: 240 });
    const toastHin = await toastsWort(page);
    if (!hin.ok)
      return { statut: "FAIL", lu: { mitarbeiter: cible.name, vorher: avant, gelesen: hin.wert ? { on: hin.wert.aufrechnung, kaestchen: hin.wert.kaestchen } : null, toasts: toastHin, rect: k1.rect },
        grund: `la case « Aufrechnung » de « ${cible.name} » ne passe pas de ${avant} a ${!avant} en ${hin.dauer_s} s${toastHin ? ` ; toasts : ${toastHin}` : ""}`
          + " — le monde n a PAS bouge, la bascule n a pas pris" };

    // ---- Retour : le monde revient a son etat d origine, par la meme porte.
    //  Deux essais : une bascule perdue laisserait un reglage d argent inverse
    //  sur le compte d un salarie de la campagne.
    let her = null, toastHer = "", versuche = 0, klickFehler = null;
    for (versuche = 1; versuche <= 2; versuche++) {
      const k2 = await saldoKlick(page, cible.name, "label.kf-frei-tgl input[type=checkbox]");
      if (!k2.ok) { klickFehler = k2.grund; break; }
      her = await warteAuf(async () => saldoVon(await saldenLesen(page), cible.name),
        (s) => !!s && s.aufrechnung === avant, { sekunden: 30 });
      toastHer = [toastHer, await toastsWort(page)].filter(Boolean).join(" || ");
      if (her.ok) break;
      // Relire avant de recliquer : si la case est deja revenue, un second clic
      // la renverrait de l autre cote.
      const jetzt = saldoVon(await saldenLesen(page), cible.name);
      if (jetzt && jetzt.aufrechnung === avant) { her = { ok: true, wert: jetzt, dauer_s: 0 }; break; }
    }
    if (!her || !her.ok)
      return { statut: "FAIL", lu: { mitarbeiter: cible.name, vorher: avant, versuche,
          gelesen: her && her.wert ? { on: her.wert.aufrechnung, kaestchen: her.wert.kaestchen } : null, toasts: toastHer },
        grund: `LE MONDE EST RESTE MODIFIE : la case « Aufrechnung » de « ${cible.name} » est sur ${!avant} au lieu de ${avant},`
          + ` apres ${versuche} tentative(s) de retour${klickFehler ? ` (dernier essai : ${klickFehler})` : ""}.`
          + ` La PROCHAINE Freigabe carburant sera ${avant ? "non " : ""}compensee sans que personne l ait decide`
          + `${toastHer ? ` ; toasts : ${toastHer}` : ""}` };

    return { statut: "PASS", lu: {
      vorbedingung: "aucune : le compte existait au volet « 🧾 Belege & Konten »",
      mitarbeiter: cible.name,
      saldo: cible.saldo == null ? null : eur(cible.saldo),
      aufrechnung_vorher: avant,
      nach_dem_umschalten: { on: hin.wert.aufrechnung, dauer_s: hin.dauer_s },
      wieder_hergestellt: { on: her.wert.aufrechnung, versuche, dauer_s: her.dauer_s },
      // Releve, pas preuve : la coche et la classe `on` lisent le MEME champ.
      kaestchen_releve: { nach_dem_umschalten: hin.wert.kaestchen, wieder_hergestellt: her.wert.kaestchen },
      toasts: [toastHin, toastHer].filter(Boolean).join(" || "),
      zeile: her.wert.txt,
      bemerkung: "la porte est jouee dans les DEUX sens et le retour est MESURE ; le temoin est la classe « on » du label, seule source du modele",
    } };
  },

  // ------------------------------------------------------------
  //  S126 · Leitstand › Belege › 💶 Vom Lohn abziehen
  //
  //  Le gestionnaire PROPOSE, il ne coupe pas : le montant n est pas saisi, il
  //  EST la dette du moment (`schuldVon` = le solde negatif, en positif). La
  //  preuve se lit dans la pastille ambre qui REMPLACE le bouton sur la ligne
  //  du compte, et son montant doit valoir le solde lu avant le geste.
  //
  //  CE GESTE NE VISE JAMAIS UN COMPTE NEGATIF DU MONDE. Une proposition part
  //  a la Lohnbuchhaltung, y attend dans une file, et un lot `lohn-*` joue plus
  //  tard peut la confirmer : le compte revient a zero et le salaire est
  //  ampute. Aucune porte de CE profil ne la reprend — la fiche le dit :
  //  « Kraftstoff ne peut ni confirmer, ni refuser lui-meme ». Proposer une
  //  coupe de salaire sur une dette que la campagne a posee pour de vraies
  //  raisons serait une decision de paie que personne n a voulue.
  //
  //  Il FABRIQUE donc sa propre dette, par la seule porte de ce profil qui en
  //  ecrit une — « ✗ Nicht zurückgezahlt → fehlendes Geld » sur une creance
  //  DEJA OUVERTE — et rend BLOCKED quand il n y en a pas. Cette porte-la ne
  //  rouvre aucune quittance du monde (`darfWiederOeffnen: false`).
  // ------------------------------------------------------------
  "kraftstoff-lohnabzug-vorschlagen": async (page, o, g) => {
    const prep = await vorbereiten(page, o, VOLET.belege);
    if (!prep.ok) return { statut: "BLOCKED", grund: prep.grund };

    let salden = await saldenLesen(page);
    if (salden === null)
      return { statut: "BLOCKED", grund: "la section « € MITARBEITER-KONTEN — SALDEN & AUFRECHNUNG » n est pas rendue au volet « 🧾 Belege & Konten »" };
    const negatifs = salden.filter((s) => s.saldo != null && s.saldo < 0);
    const welt = negatifs.map((s) => ({ name: s.name, saldo: eur(s.saldo), chip: s.lohnabzugChip }));

    // ------------------------------------------------------------
    //  24.09.2026 — SEQUENCE FINALE. La dette de la chaine S existe deja :
    //  « ✗ Nicht zurückgezahlt » (ancre precedente de la fenetre, S128) l a
    //  posee au compte de l homme, avec le motif du lot (`BE-KS2 … Nicht
    //  zurueckgezahlt`). On la PROPOSE telle quelle — le montant propose EST
    //  la dette du moment (`schuldVon`), dette de la campagne comprise si ce
    //  compte en portait une : dans la fenetre, la restauration de la photo A
    //  rend state:fuelreq.lohnabzuege et le compte. Sans cette dette, on
    //  retombe sur le chemin d aujourd hui (creance S ouverte → « ✗ »).
    // ------------------------------------------------------------
    const kette = ketteSLaden(page);
    if (kette.armiert && !kette.ok) return { statut: "BLOCKED", lu: { kette: "S", carnet: kette.carnet || null }, grund: kette.grund };
    if (kette.ok) {
      const zS = saldoVon(salden, S_STAND.name);
      const vS = zS && zS.saldo != null && zS.saldo < 0 ? await saldoVerlaufOeffnen(page, S_STAND.name) : null;
      // La ligne de CETTE dette : negative, du montant de la Freigabe S, et
      // portant le motif du lot — une dette « BE-KS2 » d un tour d avant (sur
      // une creance de la campagne) n a pas ce montant.
      const bewS = vS && vS.ok ? (vS.bewegungen || []).find((b) => b.betrag != null && b.betrag < 0
        && gleich(Math.abs(b.betrag), S_STAND.betrag) && String(b.notiz || "").includes(PRAEFIX)) : null;
      if (bewS) {
        const zeile = saldoVon(await saldenLesen(page), S_STAND.name) || zS;
        if (zeile.lohnabzugChip)
          return { statut: "BLOCKED", lu: { kette: "S", ligne: zeile.txt },
            grund: `le compte de « ${S_STAND.name} » porte DEJA une proposition en cours (« ${zeile.lohnabzugChip} ») : le magasin refuserait une seconde (« Lohnabzug bereits vorgeschlagen »)` };
        const saldoVorherS = zeile.saldo;
        const klickS = await saldoKlick(page, S_STAND.name, "button", { text: "💶" });
        if (!klickS.ok)
          return { statut: "BLOCKED", lu: { kette: "S", ligne: zeile.txt }, grund: `le bouton « 💶 Vom Lohn abziehen » est introuvable ou ferme sur la ligne de « ${S_STAND.name} » : ${klickS.grund}` };
        const apresS = await warteAuf(async () => saldoVon(await saldenLesen(page), S_STAND.name),
          (s) => !!s && !!s.lohnabzugChip && s.lohnabzugBetrag != null, { sekunden: 240 });
        const toastS = await toastsWort(page);
        if (!apresS.ok)
          return { statut: "FAIL", lu: { kette: "S", saldo: eur(saldoVorherS), ligne: apresS.wert ? apresS.wert.txt : null, toasts: toastS, rect: klickS.rect },
            grund: `la ligne de « ${S_STAND.name} » ne porte aucune pastille ambre « Lohnabzug vorgeschlagen » avec son montant en ${apresS.dauer_s} s${toastS ? ` ; toasts : ${toastS}` : ""}` };
        if (!gleich(apresS.wert.lohnabzugBetrag, Math.abs(saldoVorherS)))
          return { statut: "FAIL", lu: { kette: "S", saldo_vorher: eur(saldoVorherS), chip: apresS.wert.lohnabzugChip, toasts: toastS },
            grund: `la proposition porte ${eur(apresS.wert.lohnabzugBetrag)} alors que la dette lue valait ${eur(Math.abs(saldoVorherS))} — le montant propose EST la dette du moment (schuldVon)` };
        return { statut: "PASS", lu: {
          kette: "S", vorbedingung: `la dette de la chaine S etait deja au compte (« ✗ » de la fenetre : ${bewS.notiz}, ${eur(bewS.betrag)})`,
          mitarbeiter: S_STAND.name, saldo_vorher: eur(saldoVorherS), pastille: apresS.wert.lohnabzugChip,
          betrag_vorgeschlagen: eur(apresS.wert.lohnabzugBetrag), montant_bien_ecrit: hatBetrag(apresS.wert.txt, apresS.wert.lohnabzugBetrag),
          knopf_verschwunden: !apresS.wert.hatAbzugKnopf, toasts: toastS, zeile: apresS.wert.txt, dauer_s: apresS.dauer_s,
          suite: "lohn-abzuege-kraftstoff-decide puis -storno (profil lohn, MEME be-lauf) ; la restauration de la photo A rend state:fuelreq.lohnabzuege et les cloches dispo:lohn / ma:<id>",
        } };
      }
    }

    const rz = await volet(page, VOLET.rueckzahlungen);
    if (!rz.ok)
      return { statut: "BLOCKED", lu: { negative_konten_der_welt: welt },
        grund: `le volet « ↩ Rückzahlungen » n a pas pu etre ouvert pour fabriquer la dette de ce geste : ${rz.grund}` };

    const offen = await sorgeFuerOffeneRueckzahlung(page, o, g, { was: "Vorbedingung Lohnabzug", darfWiederOeffnen: false });
    if (!offen.ok)
      return { statut: "BLOCKED", lu: { negative_konten_der_welt: welt },
        grund: `aucune dette fabricable par ce lot, et les ${negatifs.length} compte(s) negatif(s) lus a l ecran appartiennent au MONDE :`
          + " une proposition de retenue s y deposerait dans la file de la Lohnbuchhaltung, et ce profil ne pourrait plus l en retirer."
          + ` ${offen.grund}` };

    // Une seconde proposition sur le meme homme est refusee par le magasin
    // (« Lohnabzug bereits vorgeschlagen ») : on le voit AVANT d ecrire la dette.
    const schon = saldoVon(salden, offen.karte.name);
    if (schon && schon.lohnabzugChip)
      return { statut: "BLOCKED", lu: { negative_konten_der_welt: welt, ligne: schon.txt },
        grund: `la seule creance ouverte appartient a « ${offen.karte.name} », dont le compte porte DEJA une proposition en cours`
          + ` (« ${schon.lohnabzugChip} ») : le magasin refuserait, et ce lot ne retire pas une proposition du monde pour se faire de la place` };

    const grundText = motiv(g, "Vorbedingung fehlendes Geld");
    const fehl = await alsFehlendTun(page, o, offen.karte, grundText);
    if (!fehl.ok)
      return { statut: fehl.boite ? "FAIL" : "BLOCKED", lu: { negative_konten_der_welt: welt, vorbedingung: offen.vorbedingung },
        grund: `impossible de fabriquer une dette au compte carburant : ${fehl.grund}` };
    const vorbedingung = `${offen.vorbedingung} ; puis la creance de « ${offen.karte.name} » (${eur(offen.karte.betrag)}) a ete portee en « fehlendes Geld »`
      + ` (motif « ${grundText} ») pour ouvrir une dette au compte — la proposition qui suit porte donc SUR CETTE dette-la, pas sur une dette du monde`;

    const zurueck = await volet(page, VOLET.belege);
    if (!zurueck.ok) return { statut: "FAIL", lu: { vorbedingung }, grund: `la dette a ete posee mais le volet « 🧾 Belege & Konten » n a pas pu etre rouvert : ${zurueck.grund}` };
    const gefunden = await warteAuf(async () => saldoVon(await saldenLesen(page), offen.karte.name),
      (s) => !!s && s.saldo != null && s.saldo < 0 && s.hatAbzugKnopf && !s.lohnabzugChip, { sekunden: 45 });
    if (!gefunden.ok)
      return { statut: "FAIL", lu: { vorbedingung, ligne: gefunden.wert ? gefunden.wert.txt : null },
        grund: `la dette de « ${offen.karte.name} » ne se relit pas comme un solde negatif offrant « 💶 Vom Lohn abziehen » en ${gefunden.dauer_s} s` };
    const cible = gefunden.wert;
    salden = await saldenLesen(page);

    const saldoVorher = cible.saldo;
    const klick = await saldoKlick(page, cible.name, "button", { text: "💶" });
    if (!klick.ok)
      return { statut: "BLOCKED", lu: { vorbedingung, ligne: cible.txt }, grund: `le bouton « 💶 Vom Lohn abziehen » est introuvable ou ferme sur la ligne de « ${cible.name} » : ${klick.grund}` };

    const apres = await warteAuf(async () => saldoVon(await saldenLesen(page), cible.name),
      (s) => !!s && !!s.lohnabzugChip && s.lohnabzugBetrag != null, { sekunden: 45 });
    const toast = await toastsWort(page);
    if (!apres.ok)
      return { statut: "FAIL", lu: { vorbedingung, mitarbeiter: cible.name, saldo: eur(saldoVorher), ligne: apres.wert ? apres.wert.txt : null, toasts: toast, rect: klick.rect },
        grund: `la ligne de « ${cible.name} » ne porte aucune pastille ambre « Lohnabzug vorgeschlagen » avec son montant en ${apres.dauer_s} s`
          + `${toast ? ` ; toasts : ${toast}` : " et aucun toast n est venu"}` };

    const chipBetrag = apres.wert.lohnabzugBetrag;
    if (!gleich(chipBetrag, Math.abs(saldoVorher)))
      return { statut: "FAIL", lu: { vorbedingung, mitarbeiter: cible.name, saldo_vorher: eur(saldoVorher), chip: apres.wert.lohnabzugChip, toasts: toast },
        grund: `la proposition porte ${eur(chipBetrag)} alors que la dette lue sur la ligne valait ${eur(Math.abs(saldoVorher))} — le montant propose EST la dette du moment (repository.js, schuldVon)` };

    return { statut: "PASS", lu: {
      vorbedingung,
      mitarbeiter: cible.name,
      saldo_vorher: eur(saldoVorher),
      pastille: apres.wert.lohnabzugChip,
      betrag_vorgeschlagen: eur(chipBetrag),
      montant_bien_ecrit: hatBetrag(apres.wert.txt, chipBetrag),
      knopf_verschwunden: !apres.wert.hatAbzugKnopf,
      toasts: toast,
      zeile: apres.wert.txt,
      dauer_s: apres.dauer_s,
      bemerkung: "la suite appartient au Lohn-Manager : ce profil ne peut ni confirmer ni refuser sa propre proposition",
    } };
  },

  // ------------------------------------------------------------
  //  S127 · Leitstand › Belege › Papierkorb — Tankbeleg wiederherstellen
  //
  //  La section « 🗑 PAPIERKORB — TANKBELEGE » n existe que si elle porte une
  //  piece. QUAND ELLE EST VIDE, CE GESTE REND BLOCKED — il ne la remplit pas.
  //
  //  Il la remplissait, depuis le Baustellen-Postfach, et c etait une donnee
  //  de la campagne detruite a chaque lauf : `delTankbeleg`
  //  (BaustellenPostfach.jsx l.946-983) appelle `tankbelegAufheben` EN DERNIER
  //  pour les DEUX formes de Beleg, y compris celle qu on croyait sans risque,
  //  et `tankbelegWiederherstellen` (repository.js l.808-850) ne raccroche que
  //  le FICHIER. Le Tankbeleg revenait donc SANS son chantier, hors des Kosten
  //  du Baustellenkasten, hors de `kraftstoffProBaustelle` que le Statistiker
  //  lit pour la rentabilite. Et il ne pouvait pas etre rattache a la main :
  //  `tankbelegeLeitstand` (logic.js l.1073-1076) ne parcourt que les Anfragen,
  //  un Beleg `direkt` du Postfach n apparait JAMAIS au volet « 🛠 Zuordnung ».
  //  Aucun chemin ne remet la piece en place : la fabrication est retiree.
  //
  //  LA PREUVE DU RETOUR N EST PAS UNE ABSENCE. Une liste vide satisferait
  //  « la piece n y est plus » aussi bien qu un volet demonte ou une requete
  //  en vol. On exige donc : la piece visee a disparu, le compte a baisse
  //  d EXACTEMENT un, les AUTRES pieces sont toujours lisibles (preuve que la
  //  liste est rendue), le depart TIENT a une seconde lecture, et le toast du
  //  RevisionKnopf n a pas ete une erreur. Quand la corbeille ne portait qu une
  //  piece, la section disparait pour de bon : le temoin de liste n existe plus,
  //  et c est le toast plus la stabilite du depart qui portent la mesure — le
  //  geste le DIT dans `lu.beweisform`.
  // ------------------------------------------------------------
  "kraftstoff-tankbeleg-papierkorb": async (page, o, g) => {
    const prep = await vorbereiten(page, o, VOLET.belege);
    if (!prep.ok) return { statut: "BLOCKED", grund: prep.grund };

    const korb = await papierkorbLesen(page);
    const vorbedingung = "aucune : la corbeille portait deja une piece — ce geste n en fabrique pas";

    if (!korb.length)
      return { statut: "BLOCKED", lu: { papierkorb: 0 },
        grund: "la section « 🗑 PAPIERKORB — TANKBELEGE » n est pas rendue : elle n existe que si une piece y est, et ce lot ne la remplit PAS."
          + " Y mettre une piece depuis le Baustellen-Postfach couperait sa Zuordnung au chantier (BaustellenPostfach.jsx l.975, les deux formes de Beleg),"
          + " que la restauration ne retablit pas (repository.js l.808-850, le fichier seul) et que le volet « 🛠 Zuordnung » ne peut pas reparer"
          + " (logic.js l.1073-1076 : un Beleg `direkt` du Postfach n y figure jamais). Ce qui manque : une piece deja au Papierkorb, retiree par la Verwaltung" };

    const cible = korb.find((c) => c.knoepfe.some((t) => t.startsWith("↩"))) || korb[0];
    if (!cible.knoepfe.some((t) => t.startsWith("↩")))
      return { statut: "BLOCKED", lu: { vorbedingung, piece: cible.txt, knoepfe: cible.knoepfe },
        grund: `la piece de la corbeille ne porte aucun bouton « ↩ Tankbeleg wiederherstellen » : le RevisionKnopf ne se rend que si le droit d ecriture du domaine « kraftstoff » est accorde (darfSchreiben, LeitstandBelege.jsx l.404)` };

    const avant = korb.length;
    const andere = korb.filter((c) => c.schluessel !== cible.schluessel).map((c) => c.schluessel);
    const auf = await papierkorbKlick(page, cible.schluessel, "button.btn-ghost.sm", { text: "↩" });
    if (!auf.ok) return { statut: "BLOCKED", lu: { vorbedingung, piece: cible.txt }, grund: `le bouton « ↩ Tankbeleg wiederherstellen » est introuvable ou ferme (${auf.grund}${auf.gesehen ? " ; vus : " + JSON.stringify(auf.gesehen) : ""})` };
    await warten(600);
    const grundText = motiv(g, "Tankbeleg wiederhergestellt");
    const pose = await papierkorbSchreiben(page, cible.schluessel, grundText);
    if (!pose.ok) return { statut: "FAIL", lu: { vorbedingung, piece: cible.txt }, grund: pose.grund };
    await warten(400);
    const envoi = await papierkorbKlick(page, cible.schluessel, ".kf-revision button.bst-ok");
    if (!envoi.ok) return { statut: "FAIL", lu: { vorbedingung, piece: cible.txt }, grund: `le bouton « ↩ Wiederherstellen » du formulaire est introuvable ou ferme (${envoi.grund}) — il reste ferme tant que le motif est vide` };

    // LE DEPART, ET LA PREUVE QUE LA LISTE EST TOUJOURS LA. Quand d autres
    // pieces restent, leur presence prouve que la section est rendue : une
    // liste vide ne peut alors plus se faire passer pour une restauration.
    // 17.09 : 240 s, pas 45 — la corbeille ne se relit qu au retour de la
    // commande (le toast « ✓ » etait deja la, la liste pas encore).
    const apres = await warteAuf(() => papierkorbLesen(page),
      (l) => !l.some((c) => c.schluessel === cible.schluessel)
        && l.length === avant - 1
        && andere.every((s) => l.some((c) => c.schluessel === s)),
      { sekunden: 240 });
    const toast = await toastsWort(page);
    const fehlerToast = /(^|\| )err:/.test(toast || "");
    if (!apres.ok)
      return { statut: "FAIL", lu: { vorbedingung, piece: cible.txt, papierkorb_vorher: avant,
          papierkorb_nachher: apres.wert ? apres.wert.length : null,
          andere_noch_lesbar: apres.wert ? andere.filter((s) => apres.wert.some((c) => c.schluessel === s)).length : null,
          andere_vorher: andere.length, toasts: toast },
        grund: `la corbeille ne montre pas le depart de CETTE piece apres « ↩ Wiederherstellen » en ${apres.dauer_s} s`
          + ` (${avant} piece(s) avant, ${apres.wert ? apres.wert.length : "?"} apres, ${andere.length} temoin(s) attendu(s))`
          + `${toast ? ` ; toasts : ${toast}` : " et aucun toast n est venu"}` };
    if (fehlerToast)
      return { statut: "FAIL", lu: { vorbedingung, piece: cible.txt, toasts: toast },
        grund: `le magasin a refuse : la corbeille a bien change d etat mais un toast d erreur est venu — « ${toast} »` };
    if (!toast)
      return { statut: "FAIL", lu: { vorbedingung, piece: cible.txt, papierkorb_vorher: avant, papierkorb_nachher: apres.wert.length },
        grund: "la piece a quitte la liste mais AUCUN toast n est venu : le RevisionKnopf en emet un a chaque issue (succes comme erreur, RevisionKnopf.jsx l.34-38),"
          + " son silence dit que la liste a bouge pour une autre raison que le geste" };

    // Le depart TIENT-il ? Une liste demontee le temps d une requete revient.
    await warten(2500);
    const spaeter = await papierkorbLesen(page);
    if (spaeter.some((c) => c.schluessel === cible.schluessel))
      return { statut: "FAIL", lu: { vorbedingung, piece: cible.txt, papierkorb_vorher: avant, toasts: toast },
        grund: "la piece a disparu de la corbeille puis y est REVENUE a la relecture : le depart n etait qu un re-rendu, pas une restauration" };

    return { statut: "PASS", lu: {
      vorbedingung,
      piece: cible.txt,
      motif_relu: grundText,
      papierkorb_vorher: avant,
      papierkorb_nachher: apres.wert.length,
      papierkorb_stabil: spaeter.length,
      section_verschwunden: spaeter.length === 0,
      beweisform: andere.length
        ? `${andere.length} autre(s) piece(s) toujours lisible(s) apres le geste : la liste etait bien rendue, l absence de la piece visee est un FAIT`
        : "la corbeille ne portait que cette piece : la section disparait avec elle, et la mesure repose sur le toast du RevisionKnopf plus la stabilite du depart a la relecture",
      toasts: toast,
      dauer_s: apres.dauer_s,
      // Fait de l application, mesure ailleurs et non corrige ici : la fiche
      // annonce que la piece « redevient comptee dans les Kosten du
      // Baustellenkasten auquel elle etait liee ». `tankbelegWiederherstellen`
      // (repository.js l.808-850) ne raccroche que le FICHIER. Ce lot ne le
      // mesure plus : il faudrait avoir coupe la Zuordnung soi-meme, et c est
      // exactement le geste qu il s interdit.
      zuordnung_nach_wiederherstellung: "non mesuree : la piece etait deja dans la corbeille avant ce lauf, et ce geste ne coupe plus de Zuordnung pour se fabriquer une precondition",
    } };
  },

  // ------------------------------------------------------------
  //  S127 · Leitstand › Rückzahlungen › ↩ Rückzahlung anfordern
  //
  //  Le cas n est jamais declenche ici : il est DETECTE en comparant chaque
  //  Anfrage genehmigt liee a une Schicht au plan reel (`rueckzahlungsFaelle`).
  //  Sans cas reconnu, la porte n existe pas — et la precondition (Schicht
  //  Storniert/Ausfall, homme retire du plan, Schicht non executee) appartient
  //  a l Einsatzleitung, hors de portee de ce profil. C est alors un BLOCKED
  //  honnete, jamais un vert fabrique.
  // ------------------------------------------------------------
  "kraftstoff-rueckzahlung-anfordern": async (page, o, g) => {
    // 24.09.2026 — la chaine S de la fenetre (nul hors sequence finale).
    const kette = ketteSLaden(page);
    if (kette.armiert && !kette.ok) return { statut: "BLOCKED", lu: { kette: "S", carnet: kette.carnet || null }, grund: kette.grund };
    const prep = await vorbereiten(page, o, VOLET.rueckzahlungen);
    if (!prep.ok) return { statut: "BLOCKED", grund: prep.grund };

    const vorher = await rueckAlles(page);
    const tousLesFaelle = vorher.faelle || [];
    // 24.09.2026 — MEME DANGER, MEME FILTRE que sorgeFuerOffeneRueckzahlung.
    // « faelle[0] » (ou « octobre d abord ») prenait N IMPORTE QUEL cas
    // reconnu, y compris ceux de la campagne VT2609 : declencher « ↩
    // Rückzahlung anfordern » dessus fabrique une demande de remboursement
    // contre un salarie que rien de ce lot n a decide. Seul le cas de la
    // chaine S est vise ; ambigu ou absent, BLOCKED.
    const faelle = tousLesFaelle.filter(nurKetteS);
    if (faelle.length > 1)
      return { statut: "BLOCKED", lu: { erkannte_faelle_gesamt: tousLesFaelle.length, erkannte_faelle_chaine_s: faelle.length },
        grund: `${faelle.length} cas reconnus portent A LA FOIS le nom « ${S_MITARBEITER} » et le montant de la chaine S :`
          + " l unicite exigee par ce filtre n est pas respectee — BLOCKED plutot qu un choix au hasard sur un cas de la campagne" };
    if (!faelle.length)
      return { statut: "BLOCKED", lu: { erkannte_faelle: tousLesFaelle.length, erkannte_faelle_chaine_s: 0, offene: (vorher.offen || []).length, erledigte: vorher.erledigt === null ? null : vorher.erledigt.length },
        grund: `aucun cas reconnu DE LA CHAINE « BE-KS1-S » (${tousLesFaelle.length} cas au total, tous du monde ou d une autre chaine) :`
          + " un cas nait d une Schicht Storniert / Ausfallschicht, d un homme retire du plan, d un Kasten supprime ou d une Schicht « nicht durchgeführt »,"
          + " c est-a-dire d un geste de l Einsatzleitung ou de la Durchführung — le profil kraftstoff n a le Wochenplan qu en LECTURE (roles.js l.60, l.233)."
          + " Ce lot ne prend plus JAMAIS le premier cas trouve : un cas de la campagne est de l argent reel qu il n a pas seme (danger releve le 24.09.2026)."
          + " Un cas deja demande ou deja solde ne reapparait jamais ici (logic.js l.1283)" };

    const cible = faelle[0];
    if (cible.betrag == null)
      return { statut: "FAIL", lu: { carte: cible.txt }, grund: "la carte du cas reconnu ne porte aucun montant lisible dans sa pastille rouge" };

    const klick = await rueckKlick(page, RZ.faelle, cible.name, cible.betrag, "↩");
    if (!klick.ok)
      return { statut: "BLOCKED", lu: { carte: cible.txt }, grund: `le bouton « ↩ Rückzahlung anfordern » est introuvable ou ferme (${klick.grund}${klick.gesehen ? " ; vus : " + JSON.stringify(klick.gesehen) : ""})` };

    const apres = await warteAuf(() => rueckAlles(page),
      (a) => zaehle(a.offen, cible.name, cible.betrag) === zaehle(vorher.offen, cible.name, cible.betrag) + 1
        && (a.faelle || []).length === faelle.length - 1,
      { sekunden: 45 });
    const toast = await toastsWort(page);
    if (!apres.ok)
      return { statut: "FAIL", lu: { carte: cible.txt, toasts: toast, rect: klick.rect,
          faelle_vorher: faelle.length, faelle_nachher: (apres.wert.faelle || []).length,
          offene_vorher: zaehle(vorher.offen, cible.name, cible.betrag), offene_nachher: zaehle(apres.wert.offen, cible.name, cible.betrag) },
        grund: `le cas de « ${cible.name} » (${eur(cible.betrag)}) ne rejoint pas « ⏳ OFFENE RÜCKZAHLUNGEN » en ${apres.dauer_s} s`
          + `${toast ? ` ; toasts : ${toast}` : " et aucun toast n est venu"}` };

    const neue = (apres.wert.offen || []).find((c) => c.name === cible.name && gleich(c.betrag, cible.betrag));
    return { statut: "PASS", lu: {
      vorbedingung: "aucune : le cas etait deja reconnu par l ecran",
      mitarbeiter: cible.name,
      motif_du_cas: cible.chips.filter(Boolean).join(" · "),
      betrag: eur(cible.betrag),
      montant_bien_ecrit: hatBetrag(neue ? neue.txt : "", cible.betrag),
      carte_avant: cible.txt,
      carte_apres: neue ? neue.txt : null,
      erkannte_faelle: { vorher: faelle.length, nachher: (apres.wert.faelle || []).length },
      offene: { vorher: zaehle(vorher.offen, cible.name, cible.betrag), nachher: zaehle(apres.wert.offen, cible.name, cible.betrag) },
      toasts: toast,
      dauer_s: apres.dauer_s,
    } };
  },

  // ------------------------------------------------------------
  //  S127 · Leitstand › Rückzahlungen › ✓ Zurückgezahlt / ⚖ Mit Lohn aufgerechnet
  //
  //  DEUX boutons pour une meme porte, et la MANIERE compte autant que le
  //  montant : `erledigtArt` garde le mot choisi.
  //
  //  LE MOT NE SE REMPLACE PAS. Quand la creance a ete FABRIQUEE en rouvrant
  //  une quittance, elle est reclose avec le MEME mot qu elle portait : jouer
  //  « ✓ Zurückgezahlt » sur une ligne qui disait « mit Lohn aufgerechnet »
  //  effacerait une decision de paie de la campagne et la remplacerait par une
  //  quittance en liquide, sans trace ailleurs qu une ligne de `revisionen[]`.
  //  Le geste relit donc la maniere APRES coup et rend FAIL si elle a change.
  //  « ✓ » n est employe d office que sur une creance TROUVEE ouverte, qui n a
  //  pas d ancienne maniere.
  //
  //  LA SECONDE MANIERE N EST PLUS JOUEE SUR UNE CREANCE DU MONDE. Le geste
  //  cherchait une AUTRE creance ouverte a l ecran et la tranchait en « ⚖ Mit
  //  Lohn aufgerechnet » : une compensation de salaire jamais convenue, sur une
  //  ligne que cette recette n avait pas ouverte. Le bloc est retire ; `lu` dit
  //  pourquoi.
  //
  //  LA PREUVE : la carte QUITTE « ⏳ OFFENE » (liste entiere, un « −1 » y est
  //  un fait) et se RELIT dans « ✓ ERLEDIGTE » avec son montant et son mot —
  //  une presence, jamais un delta, puisque « ✓ » est coupee a douze.
  // ------------------------------------------------------------
  "kraftstoff-rueckzahlung-erledigen": async (page, o, g) => {
    // 24.09.2026 — la chaine S de la fenetre (nul hors sequence finale).
    const kette = ketteSLaden(page);
    if (kette.armiert && !kette.ok) return { statut: "BLOCKED", lu: { kette: "S", carnet: kette.carnet || null }, grund: kette.grund };
    const prep = await vorbereiten(page, o, VOLET.rueckzahlungen);
    if (!prep.ok) return { statut: "BLOCKED", grund: prep.grund };

    // Ce geste-ci SAIT remettre : il reclot avec le meme mot. C est le seul du
    // lot a qui la reouverture d une quittance est ouverte.
    const pret = await sorgeFuerOffeneRueckzahlung(page, o, g, { was: "Vorbedingung Quittung", darfWiederOeffnen: true });
    if (!pret.ok) return { statut: "BLOCKED", lu: pret.alles ? { sektionen: { offen: (pret.alles.offen || []).length, erledigt: pret.alles.erledigt === null ? null : pret.alles.erledigt.length } } : null, grund: pret.grund };

    const karte = pret.karte;
    const artAlt = pret.artAlt || null;
    // Quel bouton ? Celui de l ancienne maniere quand il y en a une.
    const knopf = artAlt ? knopfFuerArt(karte.knoepfe, artAlt) : null;
    if (artAlt && !knopf)
      return { statut: "FAIL", lu: { vorbedingung: pret.vorbedingung, art_vorher: artAlt, carte: karte.txt,
          knoepfe: (karte.knoepfe || []).map((k) => k.txt) },
        grund: `LA CREANCE RESTE OUVERTE : elle a ete rouverte pour ce geste, mais aucun bouton « ✓ » ou « ⚖ » de la carte ne porte son ancienne maniere`
          + ` « ${artAlt} » — la reclore autrement remplacerait la decision d origine, ce que ce geste s interdit.`
          + ` Le salarie de « ${karte.name} » porte donc une cloche « Kraftstoff zurückzahlen » que ce lauf n a pas su retirer` };
    const zeichen = knopf ? knopf.txt.slice(0, 1) : "✓";

    const vorher = await rueckAlles(page);
    const klick = await rueckKlick(page, RZ.offen, karte.name, karte.betrag, zeichen);
    if (!klick.ok)
      return { statut: artAlt ? "FAIL" : "BLOCKED", lu: { vorbedingung: pret.vorbedingung, carte: karte.txt, art_vorher: artAlt },
        grund: `le bouton « ${zeichen} » de la creance est introuvable ou ferme (${klick.grund}${klick.gesehen ? " ; vus : " + JSON.stringify(klick.gesehen) : ""})`
          + `${artAlt ? " — et la creance rouverte par ce geste RESTE OUVERTE" : ""}` };

    const apres = await warteAuf(() => rueckAlles(page),
      (a) => zaehle(a.offen, karte.name, karte.betrag) === zaehle(vorher.offen, karte.name, karte.betrag) - 1
        && zaehle(a.erledigt, karte.name, karte.betrag) >= 1,
      { sekunden: 45 });
    const toast = await toastsWort(page);
    if (!apres.ok)
      return { statut: "FAIL", lu: { vorbedingung: pret.vorbedingung, carte: karte.txt, toasts: toast, rect: klick.rect, art_vorher: artAlt,
          offen: { vorher: zaehle(vorher.offen, karte.name, karte.betrag), nachher: zaehle(apres.wert.offen, karte.name, karte.betrag) },
          in_erledigte: zaehle(apres.wert.erledigt, karte.name, karte.betrag) >= 1 },
        grund: `la creance de « ${karte.name} » (${eur(karte.betrag)}) ne quitte pas « ⏳ OFFENE RÜCKZAHLUNGEN » pour « ✓ ERLEDIGTE » en ${apres.dauer_s} s`
          + `${toast ? ` ; toasts : ${toast}` : " et aucun toast n est venu"}`
          + " — le magasin refuse quand le mois de la Schicht d origine est clos (S99, 05.09)"
          + `${artAlt ? ". LA CREANCE ROUVERTE PAR CE GESTE RESTE OUVERTE" : ""}` };

    const quittance = (apres.wert.erledigt || []).find((c) => c.name === karte.name && gleich(c.betrag, karte.betrag)) || null;
    if (!quittance || !hatBetrag(quittance.txt, karte.betrag))
      return { statut: "FAIL", lu: { vorbedingung: pret.vorbedingung, quittance: quittance ? quittance.txt : null },
        grund: `la quittance de « ${karte.name} » ne relit pas ${eur(karte.betrag)} dans sa pastille verte` };

    // ---- LA MANIERE EST-ELLE CELLE D AVANT ? Le mot se lit sur la pastille
    // verte, apres le montant (`{euro(r.betrag)} · {r.erledigtArt}`).
    if (artAlt && artKernVon(quittance.art) !== artKernVon(artAlt))
      return { statut: "FAIL", lu: { vorbedingung: pret.vorbedingung, art_vorher: artAlt, art_nachher: quittance.art,
          knopf: klick.libelle, quittance: quittance.txt, toasts: toast },
        grund: `LA MANIERE A CHANGE : la quittance de « ${karte.name} » disait « ${artAlt} » avant ce geste et dit « ${quittance.art} » apres.`
          + " La decision d origine de la campagne a ete remplacee ; ce lot ne sait pas la remettre depuis ce profil" };

    return { statut: "PASS", lu: {
      vorbedingung: pret.vorbedingung,
      mitarbeiter: karte.name,
      betrag: eur(karte.betrag),
      knopf: klick.libelle,
      art_vorher: artAlt,
      art_relue: quittance.art,
      art_unveraendert: artAlt ? artKernVon(quittance.art) === artKernVon(artAlt) : "sans objet : la creance a ete TROUVEE ouverte, elle n avait pas de maniere anterieure",
      quittance: quittance.txt,
      offen: { vorher: zaehle(vorher.offen, karte.name, karte.betrag), nachher: zaehle(apres.wert.offen, karte.name, karte.betrag) },
      in_erledigte: zaehle(apres.wert.erledigt, karte.name, karte.betrag),
      wieder_hergestellt: artAlt
        ? `oui : la quittance rouverte pour ce geste a ete RECLOSE avec le meme mot (« ${quittance.art} »)`
        : "sans objet : rien n a ete fabrique, la creance se tenait deja dans « ⏳ OFFENE »",
      zweite_manier: "« ⚖ Mit Lohn aufgerechnet » non jouee : la seule facon de la montrer serait de trancher une creance ouverte que ce lot n a pas ouverte,"
        + " c est-a-dire de convenir a la place de la Lohnbuchhaltung une compensation de salaire sur un salarie de la campagne",
      toasts: toast,
      dauer_s: apres.dauer_s,
    } };
  },

  // ------------------------------------------------------------
  //  S128 · Leitstand › Rückzahlungen › ✗ Nicht zurückgezahlt → fehlendes Geld
  //
  //  Ce bouton transforme une CREANCE en DETTE au compte carburant du
  //  Mitarbeiter. Depuis le 04.09 (A1-6) il passe par une boite qui EXIGE un
  //  motif : un geste arrete sur cette boite ne rend ni erreur ni compte.
  //
  //  IL NE FABRIQUE PAS SA CREANCE. Rouvrir une quittance de la campagne pour
  //  la reclore ici en « fehlendes Geld gebucht », c est transformer un
  //  remboursement DEJA ENCAISSE en dette ouverte : deux cloches `kritisch` au
  //  salarie, un compte en negatif, et le canal de la retenue sur salaire qui
  //  s ouvre derriere. La fiche dit elle-meme que la seule sortie est « Buchung
  //  zurücknehmen », un autre article, hors de ce lot. Sans creance DEJA
  //  ouverte a l ecran, ce geste rend BLOCKED.
  //
  //  La preuve est DOUBLE, et la seconde est la vraie : la creance quitte
  //  « ⏳ » pour « ✓ », ET la ligne du compte du Mitarbeiter porte une
  //  bewegung NEGATIVE de ce montant, avec le motif saisi en toutes lettres.
  // ------------------------------------------------------------
  "kraftstoff-nicht-zurueckgezahlt": async (page, o, g) => {
    // 24.09.2026 — la chaine S de la fenetre (nul hors sequence finale).
    const kette = ketteSLaden(page);
    if (kette.armiert && !kette.ok) return { statut: "BLOCKED", lu: { kette: "S", carnet: kette.carnet || null }, grund: kette.grund };
    const prep = await vorbereiten(page, o, VOLET.rueckzahlungen);
    if (!prep.ok) return { statut: "BLOCKED", grund: prep.grund };

    const pret = await sorgeFuerOffeneRueckzahlung(page, o, g, { was: "Vorbedingung fehlendes Geld", darfWiederOeffnen: false });
    if (!pret.ok) return { statut: "BLOCKED", grund: pret.grund };

    const karte = pret.karte;
    const grundText = motiv(g, "Nicht zurueckgezahlt");
    const fehl = await alsFehlendTun(page, o, karte, grundText);
    if (!fehl.ok)
      return { statut: fehl.boite ? "FAIL" : "BLOCKED", lu: { vorbedingung: pret.vorbedingung, carte: karte.txt, boite: fehl.boite || null, toasts: fehl.toast || null },
        grund: fehl.grund };

    const quittance = (fehl.nachher.erledigt || []).find((c) => c.name === karte.name && gleich(c.betrag, karte.betrag)) || null;

    // ---- La dette au COMPTE : c est la que l argent vit desormais.
    const zurueck = await volet(page, VOLET.belege);
    if (!zurueck.ok)
      return { statut: "FAIL", lu: { vorbedingung: pret.vorbedingung, quittance: quittance ? quittance.txt : null },
        grund: `la creance est bien soldee en « fehlendes Geld » mais le volet « 🧾 Belege & Konten » n a pas pu etre ouvert pour relire le compte : ${zurueck.grund}` };

    const verlauf = await saldoVerlaufOeffnen(page, karte.name);
    if (!verlauf.ok)
      return { statut: "FAIL", lu: { vorbedingung: pret.vorbedingung, quittance: quittance ? quittance.txt : null },
        grund: `la dette ne se relit pas au compte de « ${karte.name} » : ${verlauf.grund}` };

    const bewegung = await warteAuf(async () => saldoVon(await saldenLesen(page), karte.name),
      (s) => !!s && s.bewegungen.some((b) => b.notiz.includes(grundText) && b.betrag != null && b.betrag < 0),
      { sekunden: 45 });
    if (!bewegung.ok)
      return { statut: "FAIL", lu: { vorbedingung: pret.vorbedingung, quittance: quittance ? quittance.txt : null,
          bewegungen: bewegung.wert ? bewegung.wert.bewegungen.slice(0, 6) : null, saldo: bewegung.wert ? eur(bewegung.wert.saldo) : null },
        grund: `aucune bewegung negative portant le motif « ${grundText} » sur le compte de « ${karte.name} » en ${bewegung.dauer_s} s`
          + " — la porte `vorschussFehlend` est idempotente : une dette deja actee pour la meme transaction ne se reecrit pas (repository.js l.1162)" };

    const ligne = bewegung.wert.bewegungen.find((b) => b.notiz.includes(grundText) && b.betrag < 0);
    return { statut: "PASS", lu: {
      vorbedingung: pret.vorbedingung,
      mitarbeiter: karte.name,
      betrag: eur(karte.betrag),
      motif_relu: grundText,
      quittance: quittance ? quittance.txt : null,
      art_relue: quittance ? quittance.art : null,
      konto_bewegung: ligne,
      konto_bewegung_negativ: ligne.betrag < 0,
      betrag_stimmt: gleich(Math.abs(ligne.betrag), karte.betrag),
      saldo_nachher: eur(bewegung.wert.saldo),
      boite: fehl.boite,
      toasts: fehl.toast,
      dauer_s: fehl.dauer_s,
      // Fait mesure, non corrige : BEWEGUNG_LABEL (LeitstandBelege.jsx l.22-32)
      // ne connait pas `storno_vorschuss` — la ligne du compte du Mitarbeiter
      // porte donc la clef machine, comme `lohnabzug_storno` avant le 04.09.
      label_der_bewegung: ligne.grund,
      label_roh: /storno_vorschuss/i.test(ligne.grund),
    } };
  },

  // ------------------------------------------------------------
  //  S128 · Leitstand › Rückzahlungen › ↩ Rückzahlung wieder öffnen
  //
  //  La quittance se rouvre : cochee sur la mauvaise ligne, ou pour un
  //  virement jamais arrive. Motif Pflicht, et rien n est efface — une entree
  //  descend dans `revisionen[]` et reste lisible sous la carte pour toujours.
  //
  //  La preuve est l ARRIVEE de la carte dans « ⏳ OFFENE » — la seule des deux
  //  listes qui soit rendue entiere. La creance est ensuite REFERMEE avec le
  //  MEME mot qu avant, pour que le monde retrouve son etat.
  //
  //  SI ELLE NE SE REFERME PAS, C EST UN FAIL. Le geste rendait PASS en le
  //  disant seulement dans `lu` : une creance de la campagne restait ouverte
  //  pour toujours, le salarie gardait une cloche `kritisch` « Kraftstoff
  //  zurückzahlen », et le pupitre lisait un vert. Un geste qui a pose sur le
  //  monde un fait qu il ne sait pas defaire ne rend pas PASS.
  //
  //  ET IL NE FABRIQUE PAS SA QUITTANCE. Il soldait pour cela une creance
  //  OUVERTE trouvee a l ecran, en « ✓ Zurückgezahlt » : dire qu un argent est
  //  rentre quand rien n est rentre, envoyer au salarie « Rückzahlung verbucht
  //  … Danke! », et sortir la creance de la file de recouvrement. Sans
  //  quittance a rouvrir, c est BLOCKED.
  // ------------------------------------------------------------
  "kraftstoff-rueckzahlung-wieder-oeffnen": async (page, o, g) => {
    // 24.09.2026 — la chaine S de la fenetre (nul hors sequence finale).
    const kette = ketteSLaden(page);
    if (kette.armiert && !kette.ok) return { statut: "BLOCKED", lu: { kette: "S", carnet: kette.carnet || null }, grund: kette.grund };
    const prep = await vorbereiten(page, o, VOLET.rueckzahlungen);
    if (!prep.ok) return { statut: "BLOCKED", grund: prep.grund };

    const alles = await rueckAlles(page);
    const vorbedingung = "aucune : une creance soldee attendait deja sa porte de retour — ce geste n en fabrique pas";
    const soldees = (alles.erledigt || [])
      .filter((c) => c.betrag != null && c.knoepfe.some((k) => k.txt.startsWith("↩")) && String(c.art || "").trim());

    if (!soldees.length)
      return { statut: "BLOCKED", lu: { offen: (alles.offen || []).length, erledigt: alles.erledigt === null ? null : alles.erledigt.length },
        grund: `aucune quittance rouvrable ET reclosable a l identique (« ✓ ERLEDIGTE RÜCKZAHLUNGEN » : ${alles.erledigt === null ? "section absente, donc aucune" : alles.erledigt.length + " carte(s), sans bouton « ↩ » ou sans maniere lisible sur la pastille verte"}).`
          + ` Ce geste NE FABRIQUE PAS sa quittance : solder une des ${(alles.offen || []).length} creance(s) ouverte(s) de l ecran ferait dire a l application qu un argent est rentre,`
          + ` enverrait au salarie « Rückzahlung verbucht … Danke! » et sortirait la creance de la file de recouvrement — un cas de la campagne perdu pour rien.`
          + ` Ce qui manque : une Rückzahlung deja soldee, c est-a-dire un cycle mene a son terme par la Verwaltung` };

    // La marque du lot d abord : revenir sur son propre objet plutot que d en
    // toucher un neuf. 24.09.2026 — A DEFAUT, JAMAIS soldees[0] : rouvrir une
    // quittance de la campagne rappelle un salarie pour un argent deja
    // rentre. Seule la chaine S est un repli acceptable ; sans elle, BLOCKED.
    const meine = soldees.filter((c) => (c.historie || []).some((h) => h.includes(PRAEFIX)));
    // 24.09.2026 — DANS LA FENETRE : la quittance de la chaine S, unique, et
    // AUCUNE autre (une quittance « BE-KS2 » d un tour d avant est une piece
    // de la campagne). Elle est rouverte et LAISSEE OUVERTE : c est l etat que
    // « ✗ Nicht zurückgezahlt » (ancre suivante de la fenetre) attend, et la
    // restauration de la photo A rend la quittance d origine.
    if (S_STAND) {
      const sQ = soldees.filter(nurKetteS);
      if (sQ.length !== 1)
        return { statut: "BLOCKED", lu: { kette: "S", quittances_s: sQ.length, soldees: soldees.length },
          grund: `sequence finale : ${sQ.length} quittance(s) de la chaine S (« ${S_STAND.name} », ${eur(S_STAND.betrag)}) rouvrable(s) dans « ✓ ERLEDIGTE » (attendu : exactement une — kraftstoff-rueckzahlung-erledigen passe avant cette ancre dans la fenetre)` };
      const cS = sQ[0];
      const motivS = motiv(g, "Rueckzahlung wieder geoeffnet (Kette S)");
      const rS = await wiederOeffnenTun(page, o, cS, motivS);
      if (!rS.ok) return { statut: rS.nachher ? "FAIL" : "BLOCKED", lu: { kette: "S", carte: cS.txt, toasts: rS.toast || null }, grund: rS.grund };
      const oS = (rS.nachher.offen || []).find((c) => nurKetteS(c)) || null;
      if (!oS || !hatBetrag(oS.txt, cS.betrag))
        return { statut: "FAIL", lu: { kette: "S", carte_apres: oS ? oS.txt : null },
          grund: `la quittance S rouverte ne se relit pas avec ${eur(cS.betrag)} dans « ⏳ OFFENE RÜCKZAHLUNGEN »` };
      return { statut: "PASS", lu: {
        kette: "S", mitarbeiter: cS.name, betrag: eur(cS.betrag), art_vorher: cS.art, motif_relu: motivS,
        carte_vorher: cS.txt, carte_nachher: oS.txt,
        offen: { vorher: zaehle(rS.vorher.offen, cS.name, cS.betrag), nachher: zaehle(rS.nachher.offen, cS.name, cS.betrag) },
        laisse_ouverte: "oui, deliberement : « ✗ Nicht zurückgezahlt → fehlendes Geld » la prend a l ancre suivante de la fenetre ; la restauration de la photo A rend la quittance d origine (state:fuelreq.rueckzahlungen, revisionen[] comprise)",
        toasts: rS.toast, dauer_s: rS.dauer_s,
      } };
    }
    const cible = meine[0] || soldees.find(nurKetteS) || null;
    if (!cible)
      return { statut: "BLOCKED", lu: { offen: (alles.offen || []).length, erledigt: alles.erledigt === null ? null : alles.erledigt.length, soldees_rouvrables: soldees.length },
        grund: `aucune quittance DE CE LOT NI DE LA CHAINE « BE-KS1-S » n est rouvrable ET reclosable a l identique`
          + ` (${soldees.length} quittance(s) rouvrable(s) au total dans « ✓ ERLEDIGTE », toutes du monde ou d une autre chaine —`
          + " danger releve le 24.09.2026 : ce lot ne rouvre plus une quittance au hasard, une reouverture rappelle un salarie pour un argent deja rentre)" };
    const artAlt = cible.art;
    const historieVorher = cible.historie.length;
    const grundText = motiv(g, "Rueckzahlung wieder geoeffnet");
    const r = await wiederOeffnenTun(page, o, cible, grundText);
    if (!r.ok)
      return { statut: r.nachher ? "FAIL" : "BLOCKED", lu: { vorbedingung, carte: cible.txt, toasts: r.toast || null }, grund: r.grund };

    const offene = (r.nachher.offen || []).find((c) => c.name === cible.name && gleich(c.betrag, cible.betrag)) || null;
    if (!offene || !hatBetrag(offene.txt, cible.betrag))
      return { statut: "FAIL", lu: { vorbedingung, carte_apres: offene ? offene.txt : null },
        grund: `la creance rouverte de « ${cible.name} » ne relit pas ${eur(cible.betrag)} dans « ⏳ OFFENE RÜCKZAHLUNGEN »` };

    // ---- Le monde revient a son etat : on referme avec le MEME mot qu avant.
    //  Un echec ici n est pas une remarque : la creance reste OUVERTE, le
    //  salarie garde sa cloche `kritisch`, et le verdict doit le voir.
    let wiedergeschlossen = null;
    const knopf = knopfFuerArt(offene.knoepfe, artAlt);
    if (!knopf)
      return { statut: "FAIL", lu: { vorbedingung, mitarbeiter: cible.name, betrag: eur(cible.betrag), art_vorher: artAlt,
          motif_relu: grundText, carte_nachher: offene.txt, knoepfe: (offene.knoepfe || []).map((k) => k.txt), toasts: r.toast },
        grund: `LA CREANCE RESTE OUVERTE : la reouverture a bien eu lieu, mais aucun bouton « ✓ » ou « ⚖ » de la carte ne porte l ancienne maniere`
          + ` « ${artAlt || "?"} » (« ✗ fehlendes Geld » demande une boite et un motif, et recloirait AUTREMENT : on ne la rejoue pas).`
          + ` Le salarie de « ${cible.name} » porte une cloche « Kraftstoff zurückzahlen » que ce lauf n a pas su retirer` };

    const zeichen = knopf.txt.slice(0, 1);
    const v = await rueckAlles(page);
    const k = await rueckKlick(page, RZ.offen, cible.name, cible.betrag, zeichen);
    if (!k.ok)
      return { statut: "FAIL", lu: { vorbedingung, mitarbeiter: cible.name, betrag: eur(cible.betrag), art_vorher: artAlt,
          motif_relu: grundText, carte_nachher: offene.txt, toasts: r.toast },
        grund: `LA CREANCE RESTE OUVERTE : le bouton « ${zeichen} » de la carte rouverte n a pas pu etre clique (${k.grund})` };

    const a = await warteAuf(() => rueckAlles(page),
      (x) => zaehle(x.offen, cible.name, cible.betrag) === zaehle(v.offen, cible.name, cible.betrag) - 1
        && zaehle(x.erledigt, cible.name, cible.betrag) >= 1, { sekunden: 45 });
    const toastZu = await toastsWort(page);
    const q = a.ok ? (a.wert.erledigt || []).find((c) => c.name === cible.name && gleich(c.betrag, cible.betrag)) : null;
    if (!a.ok || !q)
      return { statut: "FAIL", lu: { vorbedingung, mitarbeiter: cible.name, betrag: eur(cible.betrag), art_vorher: artAlt,
          motif_relu: grundText, knopf: k.libelle, toasts: [r.toast, toastZu].filter(Boolean).join(" || ") },
        grund: `LA CREANCE RESTE OUVERTE : « ${k.libelle} » a ete clique mais la carte de « ${cible.name} » n a pas quitte « ⏳ OFFENE » en ${a.dauer_s} s`
          + " (le magasin refuse quand le mois de la Schicht d origine est clos, S99 du 05.09)" };
    if (artKernVon(q.art) !== artKernVon(artAlt))
      return { statut: "FAIL", lu: { vorbedingung, mitarbeiter: cible.name, art_vorher: artAlt, art_nachher: q.art,
          knopf: k.libelle, quittance: q.txt },
        grund: `LA MANIERE A CHANGE : la quittance disait « ${artAlt} » avant ce geste et dit « ${q.art} » apres sa refermeture` };
    wiedergeschlossen = { knopf: k.libelle, art_alt: artAlt, art_neu: q.art, gelungen: true,
      historie: q.historie, dauer_s: a.dauer_s };

    return { statut: "PASS", lu: {
      vorbedingung,
      mitarbeiter: cible.name,
      betrag: eur(cible.betrag),
      art_vorher: artAlt,
      motif_relu: grundText,
      carte_vorher: cible.txt,
      carte_nachher: offene.txt,
      offen: { vorher: zaehle(r.vorher.offen, cible.name, cible.betrag), nachher: zaehle(r.nachher.offen, cible.name, cible.betrag) },
      // Releve d appoint : « ✓ ERLEDIGTE » n affiche que les douze plus
      // recentes, son compteur ne prouve rien (LeitstandRueckzahlungen.jsx l.81).
      erledigt_zaehler_hinweis: { vorher: zaehle(r.vorher.erledigt, cible.name, cible.betrag), nachher: zaehle(r.nachher.erledigt, cible.name, cible.betrag),
        bemerkung: "compteur d une liste plafonnee a 12 — releve, pas preuve" },
      historie_vorher: historieVorher,
      historie_der_quittung: wiedergeschlossen.historie,
      wieder_geschlossen: wiedergeschlossen,
      wieder_hergestellt: `oui : la quittance a ete REFERMEE avec le meme mot (« ${q.art} ») — le monde retrouve son etat, aux lignes de revisionen[] pres, qui ne s effacent jamais`,
      toasts: [r.toast, toastZu].filter(Boolean).join(" || "),
      dauer_s: r.dauer_s,
    } };
  },

  // ------------------------------------------------------------
  //  S128 · Leitstand › Zuordnung › 🛠 Zuordnen
  //
  //  Le panneau (selecteur de Baustellenkasten + note) puis « ✓ Zuordnen ».
  //  La preuve : la pastille passe au VERT (manuell), la ligne nomme le
  //  chantier, et la note de CE lauf s y relit mot pour mot — motif porteur du
  //  jeton d execution, sans quoi un rejeu du meme jour trouverait la note deja
  //  posee avant d avoir clique.
  //
  //  UNE ZUORDNUNG HUMAINE NE SE CORRIGE PAS ICI. Le geste visait d abord une
  //  carte deja rattachee et « gardait le meme Kasten : aucun euro ne bouge ».
  //  Un euro n est pas la seule chose qu on perd : le panneau ECRASE la note
  //  (`start(t)` la pre-remplit, LeitstandZuordnung.jsx l.55-58, et le geste la
  //  remplace) et `herkunft` est reecrit avec le nom et l heure du banc. Le
  //  commentaire d un humain — « Diesel Materialfahrt Lager → Baustelle » — et
  //  la trace de QUI a rattache disparaissent, et rien ne les recopie.
  //
  //  CE QU IL VISE, DANS L ORDRE :
  //   ① une carte que CE LOT a deja rattachee (sa note porte le prefixe) : la
  //     corriger ne perd rien, la note remplacee est la sienne ;
  //   ② une carte LIBRE (« ohne Zuordnung », « auto », « pauschal ») : il la
  //     rattache, MESURE, puis la DETACHE pour la rendre a son statut de
  //     depart. Le chantier pre-selectionne y est arbitraire (`start(t)` retombe
  //     sur `kaesten[0]` quand la carte n a ni Kasten ni Vorschlag) : c est
  //     pourquoi le rattachement ne reste pas ;
  //   ③ sinon BLOCKED — il ne reste que des rattachements humains.
  // ------------------------------------------------------------
  "kraftstoff-zuordnung-manuell": async (page, o, g) => {
    const prep = await vorbereiten(page, o, VOLET.zuordnung);
    if (!prep.ok) return { statut: "BLOCKED", grund: prep.grund };

    const liste = await zuordLesen(page);
    if (!liste.length)
      return { statut: "BLOCKED", lu: { karten: 0 },
        grund: "aucune carte au volet « 🛠 Zuordnung » (« Noch keine genehmigten Tankbelege zum Zuordnen. ») : il faut au moins une Anfrage genehmigt portant son Tankbeleg" };

    const manuelles = liste.filter((c) => zuordStatus(c) === "manuell");
    const meine = manuelles.filter((c) => c.zeile.includes(PRAEFIX));
    // ① la mienne, ② une libre — « offen » d abord, c est le cas que la fiche
    // nomme (« OHNE ZUORDNUNG — BITTE ZUORDNEN »).
    // 23.09.2026 : ② se restreint. Le Tankbeleg d une SEMENCE de la suite
    // (`freiDerSuite` : Besonderheit « … BE-KS1-A », ou un objet BE-KS2) passe
    // avant tout, puis une carte « offen » de la campagne SEULEMENT : elle n a
    // aucun enregistrement dans state:tankbelegzuordnung, le rattachement en
    // pose un et `tankbelegAufheben` le SUPPRIME — l etat revient exactement.
    // Une carte « auto » ou « pauschal » de la campagne porte, elle, un
    // enregistrement (la proposition de `belegAutoZuordnen`, ou le rec
    // multi-cibles de `tankbelegMehrfachZuordnen`) que `tankbelegZuordnen`
    // ECRASE et que `tankbelegAufheben` SUPPRIME : la couleur peut revenir, la
    // donnee non. Elle n est plus visee.
    const frei = freiOhneZerstoerung(liste);
    const cible = meine[0] || frei[0] || null;
    if (!cible)
      return { statut: "BLOCKED", lu: { karten: liste.length, status: liste.map((c) => zuordStatus(c)),
          fremde_manuelle: manuelles.map((c) => c.zeile).slice(0, 5) },
        grund: `les ${manuelles.length} carte(s) rattachee(s) de l ecran l ont ete par des humains, et aucune carte libre n attend son rattachement.`
          + " Corriger un rattachement etranger ecraserait sa note explicative et son `herkunft` (qui, quand), que rien ne recopie."
          + " Ce qui manque : le Tankbeleg d une semence de la suite (« BE-KS1-A »), un Tankbeleg « ohne Zuordnung » de la campagne (jamais « auto » ni « pauschal » : leur enregistrement serait ecrase puis supprime), ou un rattachement pose par ce lot" };

    // Deux pleins du meme homme, meme trajet, meme montant : la clef ne
    // distingue plus les cartes, et la mesure porterait sur la mauvaise.
    if (!zuordEindeutig(liste, cible.schluessel))
      return { statut: "BLOCKED", lu: { schluessel: cible.schluessel,
          gleiche_karten: liste.filter((c) => c.schluessel === cible.schluessel).length },
        grund: `plusieurs cartes portent la meme clef « ${cible.schluessel} » (nom + trajet + montant) et aucune ne porte d id :`
          + " la relecture apres le geste ne saurait pas laquelle a bouge" };

    const status = zuordStatus(cible);
    const eigene = !!meine[0];
    const note = motiv(g, "Zuordnung");

    const r = await zuordnenTun(page, cible, { ziel: null, note });
    // Les toasts releves PENDANT l attente (`r.toasts`), puis ce qui reste.
    const toast = [r.toasts, await toastsWort(page)].filter(Boolean).join(" | ");
    if (!r.ok) {
      // Un refus de DROIT sur une porte que l ecran offre : FAIL, et le motif
      // dit que c est l application (voir `rechtsGrund`).
      if (r.verweigert && istRechtsAbsage(r.verweigert))
        return { statut: "FAIL",
          lu: { carte: cible.txt, status_vorher: status, gewaehlt: r.gewaehlt || null, verweigert: r.verweigert, dauer_s: r.dauer_s, toasts: toast, befund: "app" },
          grund: rechtsGrund(r.verweigert) };
      return { statut: r.schonDa ? "BLOCKED" : (r.karte ? "FAIL" : "BLOCKED"),
        lu: { carte: cible.txt, status_vorher: status, gewaehlt: r.gewaehlt || null, optionen: r.optionen || null, hinweis: r.hinweis || null, toasts: toast },
        grund: `${r.grund}${r.hinweis ? ` ; l ecran dit : « ${r.hinweis} »` : ""}${toast ? ` ; toasts : ${toast}` : ""}` };
    }

    // ---- La carte LIBRE est rendue a son statut de depart.
    let zurueckgegeben = eigene
      ? "sans objet : la carte etait deja rattachee PAR CE LOT, elle le reste — c est son etat d origine"
      : null;
    if (!eigene) {
      // Le retour passe lui aussi par la boite a motif : la marque du lot dit
      // dans le Verlauf que ce detachement est celui d une REPRISE de recette.
      const wegGrund = motiv(g, "Zuordnung der Vorbedingung aufgehoben");
      const weg = await aufhebenTun(page, cible, wegGrund);
      if (!weg.ok)
        return { statut: "FAIL", lu: { carte: r.karte.txt, status_vorher: status, baustellenkasten: r.gewaehlt, note_relue: note,
            aufheben_motiv: wegGrund, boite: weg.boite || null, toasts: toast },
          grund: `LE MONDE EST RESTE MODIFIE : le rattachement de fabrication a ete mesure, mais « ✕ Zuordnung aufheben » qui devait le defaire`
            + ` n a pas abouti (${weg.grund}). Le Tankbeleg de « ${cible.name} » (${cible.betragWort}) reste dans les Kosten de « ${r.gewaehlt} »` };
      // 24.09.2026 (relecture) — LE RETOUR PASSE PAR LA MEME FILE SERIELLE que
      // la pose (`tankbelegAufheben`, meme depot LN_KEY) : 240 s juges par le
      // fait, pas 45, et un toast « err » lu DANS la boucle arrete et se cite.
      // Au rang 12.2 de la fenetre, un faux « LE MONDE EST RESTE MODIFIE »
      // arreterait la sequence.
      const vusWeg = [];
      let fehlerWeg = null;
      const zurueck = await warteAuf(async () => {
        const l = await toastsHolen(page).catch(() => []);
        for (const t of l || []) {
          vusWeg.push(`${t.typ}: ${t.text}`);
          if (!fehlerWeg && t.typ === "err") fehlerWeg = t.text;
        }
        return zuordVon(await zuordLesen(page), cible.schluessel);
      }, (c) => !!fehlerWeg || (!!c && zuordStatus(c) === status), { sekunden: 240 });
      const toastWeg = [vusWeg.join(" | "), await toastsWort(page)].filter(Boolean).join(" | ");
      if (fehlerWeg && !(zurueck.wert && zuordStatus(zurueck.wert) === status))
        return { statut: "FAIL", lu: { carte: r.karte.txt, status_vorher: status, baustellenkasten: r.gewaehlt, note_relue: note,
            verweigert: fehlerWeg, dauer_s: zurueck.dauer_s, toasts: [toast, toastWeg].filter(Boolean).join(" || ") },
          grund: `LE MONDE EST RESTE MODIFIE : « ✕ Zuordnung aufheben » a ete REFUSE apres ${zurueck.dauer_s} s, mot pour mot : « ${fehlerWeg} ».`
            + ` Le Tankbeleg de « ${cible.name} » (${cible.betragWort}) reste dans les Kosten de « ${r.gewaehlt} »` };
      if (!zurueck.ok)
        return { statut: "FAIL", lu: { carte: r.karte.txt, status_vorher: status, baustellenkasten: r.gewaehlt, note_relue: note,
            gelesen: zurueck.wert ? `${zurueck.wert.farbe} (${zurueck.wert.chipWort})` : "carte absente", toasts: [toast, toastWeg].filter(Boolean).join(" || ") },
          grund: `LE MONDE EST RESTE MODIFIE : apres « ✕ Zuordnung aufheben », la carte de « ${cible.name} » n est pas revenue a son statut de depart`
            + ` « ${status} » en ${zurueck.dauer_s} s (lu : « ${zurueck.wert ? zurueck.wert.farbe : "?"} »).`
            + ` ${cible.betragWort} peuvent etre restes dans les Kosten de « ${r.gewaehlt} »` };
      zurueckgegeben = `oui : la carte a ete DETACHEE apres la mesure et retrouve son statut « ${status} » en ${zurueck.dauer_s} s`
        + (weg.motiv ? ` (motif du detachement : « ${weg.motiv} »)` : "");
    }

    return { statut: "PASS", lu: {
      vorbedingung: eigene
        ? `aucune : ce lot avait deja rattache ce Tankbeleg (note « ${PRAEFIX} … ») — la note remplacee est la sienne, rien d humain n a ete ecrase`
        : `aucune : une carte LIBRE au statut « ${status} » attendait son rattachement ; elle est detachee apres la mesure`,
      tankbeleg: cible.name,
      fahrt: cible.fahrt,
      betrag: cible.betragWort,
      status_vorher: `${cible.farbe} (${cible.chipWort})`,
      status_nach_dem_zuordnen: `${r.karte.farbe} (${r.karte.chipWort})`,
      baustellenkasten: r.gewaehlt,
      ziel_beibehalten: true,
      note_relue: note,
      note_vorher: notizAus(cible.zeile) || null,
      zeile: r.karte.zeile,
      carte: r.karte.txt,
      kosten_bewegt: eigene
        ? "non : meme chantier qu avant, et le rattachement etait deja celui de ce lot"
        : `le temps de la mesure seulement : ${cible.betragWort} sont entres dans les Kosten de « ${r.gewaehlt} », puis en sont ressortis`,
      wieder_hergestellt: zurueckgegeben,
      toasts: toast,
      dauer_s: r.dauer_s,
    } };
  },

  // ------------------------------------------------------------
  //  S129 · Leitstand › Zuordnung › 🔗 Vorschlag übernehmen
  //
  //  Wortlaut 25.07 (34) : une proposition automatique ne pese dans AUCUN
  //  chiffre tant qu un homme ne l a pas liberee. La fiche nomme deux formes du
  //  meme geste : le bouton de la carte, et le geste de masse en tete de
  //  l onglet. CE GESTE NE JOUE QUE LE PREMIER.
  //
  //  POURQUOI LE GESTE DE MASSE N EST PLUS JOUE. « 🔗 Alle automatischen
  //  Vorschläge übernehmen (N) » appelle `onZuordnen` en boucle sur TOUTES les
  //  cartes bleues (LeitstandZuordnung.jsx l.78-87). Le banc jouait alors
  //  l homme pour N propositions de la campagne d un seul clic : N montants
  //  entraient dans `kraftstoffProBaustelle`, sortaient du pot « Σ Pauschale »,
  //  et la rentabilite de plusieurs chantiers bougeait — pendant que le rapport
  //  n en gardait que des compteurs et restait vert. Le bouton est LU (sa
  //  presence et son compte sont au rapport), il n est pas clique.
  //
  //  LA PREUVE PORTE SUR LE CHANTIER PROPOSE, PAS SEULEMENT SUR LA COULEUR.
  //  L entete promettait « la Baustelle PROPOSEE » et le code ne testait que le
  //  vert : n importe quel autre chemin rendant la carte verte aurait donne un
  //  PASS. Le nom se lit dans la ligne de la carte bleue (`Vorschlag: 🛠 <b>NOM</b>
  //  — …`, LeitstandZuordnung.jsx l.136-137) et doit se relire dans celle de la
  //  carte verte. On n asserte RIEN sur le mot « Automatisch übernommen » : il
  //  passe par tt().
  // ------------------------------------------------------------
  "kraftstoff-zuordnung-auto": async (page, o, g) => {
    // 24.09.2026 — SEQUENCE FINALE : la carte « auto » est celle de la chaine
    // S. Liberee par kraftstoff-annehmen (arme), son Beleg « fehlt » existe
    // (`annehmen` le cree) et sa Schicht tient au Probekasten : la carte est
    // « auto » (tankbelegAutoBaustelle, par `schichtId`), sans enregistrement.
    // « ✓ Vorschlag übernehmen » ecrit state:tankbelegzuordnung[<beleg S>] ;
    // la restauration de la photo A l ote. Hors fenetre : chemin d aujourd hui.
    const kette = ketteSLaden(page);
    if (kette.armiert && !kette.ok) return { statut: "BLOCKED", lu: { kette: "S", carnet: kette.carnet || null }, grund: kette.grund };
    const prep = await vorbereiten(page, o, VOLET.zuordnung);
    if (!prep.ok) return { statut: "BLOCKED", grund: prep.grund };

    const liste = await zuordLesen(page);
    const alleAutos = liste.filter((c) => zuordStatus(c) === "auto");
    const autos = S_STAND
      ? alleAutos.filter((c) => String(c.name || "").includes(S_STAND.name) && String(c.fahrt || "").includes(KETTE_S.kasten))
      : alleAutos;
    const massen = await massenKnopfLesen(page);
    if (S_STAND && autos.length !== 1)
      return { statut: "BLOCKED", lu: { kette: "S", autos_gesamt: alleAutos.length, autos_s: autos.length, karten: liste.map((c) => `${c.name} · ${c.fahrt} · ${zuordStatus(c)}`).slice(0, 12) },
        grund: `sequence finale : ${autos.length} carte(s) « auto » de « ${S_STAND.name} » sur « ${KETTE_S.kasten} » au volet Zuordnung (attendu : exactement une, le Beleg « fehlt » de la Freigabe S). `
          + "Elle nait de kraftstoff-annehmen (arme) ; si elle est deja verte, un rattachement l a precedee dans la fenetre" };
    if (!autos.length)
      return { statut: "BLOCKED", lu: { karten: liste.length, status: liste.map((c) => zuordStatus(c)), massenknopf: massen },
        grund: "aucune carte au statut « auto » (pastille bleue) : la section « 🔗 AUTOMATISCH ZUORDENBAR (SCHICHT · MITARBEITER MIT AUTO) » n existe que si un Tankbeleg"
          + " se rattache par la Schicht du Mitarbeiter mit Auto ou par le nom/adresse d un Baustellenkasten charge (logic.js, tankbelegAutoBaustelle)" };

    const cible = autos[0];
    if (!zuordEindeutig(liste, cible.schluessel))
      return { statut: "BLOCKED", lu: { schluessel: cible.schluessel,
          gleiche_karten: liste.filter((c) => c.schluessel === cible.schluessel).length },
        grund: `plusieurs cartes portent la meme clef « ${cible.schluessel} » (nom + trajet + montant) et aucune ne porte d id : la relecture apres le geste ne saurait pas laquelle a bouge` };

    // Le chantier PROPOSE, tel que la carte le nomme : c est lui que la
    // reprise doit ecrire, et personne d autre.
    const vorschlag = cible.zeile;
    const autoBaustelle = autoBaustelleAus(vorschlag);
    if (!autoBaustelle)
      return { statut: "BLOCKED", lu: { carte: cible.txt, zeile: vorschlag },
        grund: "le nom du chantier propose ne se lit pas dans la ligne de la carte bleue (attendu « 🛠 <nom> — … ») :"
          + " sans lui, la reprise ne pourrait etre verifiee que sur la couleur, et un PASS ne dirait plus sur QUEL chantier l argent est alle" };

    // 24.09.2026 (decision de le propriétaire) — LA MEME ATTENTE ET LE MEME GARDE-FOU
    // QUE `zuordnenTun`. « ✓ Vorschlag übernehmen » passe par la MEME porte
    // que « ✓ Zuordnen » (`onZuordnen` → App.jsx `tbZuordnen` →
    // `lnManagementRepository.tankbelegZuordnen`) : sa confirmation traverse
    // l ecriture puis le journal (240 s, pas 45 — 45 s coupaient avant le fait
    // sur le geste frere), et un refus de droit se lit DANS la boucle, arrete
    // tout de suite et se cite (`rechtsGrund`). Au rang 12.4 de la fenetre,
    // un FAIL arrete la sequence : il doit etre juste, et dire pourquoi.
    // La boite aux toasts se vide juste avant le clic decisif.
    await toastsHolen(page).catch(() => null);
    const klick = await zuordKlick(page, cible.schluessel, ".kf-lt-akt.no-print > button.bst-ok", { text: "✓" });
    if (!klick.ok)
      return { statut: "BLOCKED", lu: { carte: cible.txt },
        grund: `le bouton « ✓ Vorschlag übernehmen » est introuvable ou ferme sur la carte (${klick.grund}${klick.gesehen ? " ; vus : " + JSON.stringify(klick.gesehen) : ""})` };

    const vus = [];
    let fehler = null;
    const apres = await warteAuf(async () => {
      const l = await toastsHolen(page).catch(() => []);
      for (const t of l || []) {
        vus.push(`${t.typ}: ${t.text}`);
        if (!fehler && t.typ === "err") fehler = t.text;
      }
      return zuordVon(await zuordLesen(page), cible.schluessel);
    }, (c) => !!fehler || (!!c && zuordStatus(c) === "manuell" && c.zeile.includes(autoBaustelle)), { sekunden: 240 });
    const toast = [vus.join(" | "), await toastsWort(page)].filter(Boolean).join(" | ");
    if (fehler) {
      const lu = { carte: cible.txt, vorschlag, vorgeschlagene_baustelle: autoBaustelle, verweigert: fehler,
        dauer_s: apres.dauer_s, toasts: toast, rect: klick.rect };
      if (istRechtsAbsage(fehler))
        return { statut: "FAIL", lu: { ...lu, befund: "app" }, grund: rechtsGrund(fehler) };
      return { statut: "FAIL", lu,
        grund: `la porte a REFUSE la reprise du Vorschlag apres ${apres.dauer_s} s, mot pour mot : « ${fehler} »` };
    }
    if (!apres.ok) {
      const vert = !!(apres.wert && zuordStatus(apres.wert) === "manuell");
      return { statut: "FAIL", lu: { carte: cible.txt, vorschlag, vorgeschlagene_baustelle: autoBaustelle,
          gelesene_baustelle: apres.wert ? manuellBaustelleAus(apres.wert.zeile) : null,
          gelesen: apres.wert ? apres.wert.txt : null, toasts: toast, rect: klick.rect },
        grund: vert
          ? `la carte est bien passee au vert mais sur « ${manuellBaustelleAus(apres.wert.zeile)} », pas sur la Baustelle PROPOSEE « ${autoBaustelle} » :`
            + " l argent d un Tankbeleg est entre dans les Kosten d un autre chantier que celui que l ecran annoncait"
          : `la carte ne passe pas au vert (« manuell zugeordnet ») sur « ${autoBaustelle} » en ${apres.dauer_s} s`
            + ` (pastille lue : « ${apres.wert ? apres.wert.farbe + " / " + apres.wert.chipWort : "carte absente"} »)` };
    }

    return { statut: "PASS", lu: {
      vorbedingung: "aucune : une proposition automatique attendait sa liberation",
      tankbeleg: cible.name,
      fahrt: cible.fahrt,
      betrag: cible.betragWort,
      vorschlag_gelesen: vorschlag,
      vorgeschlagene_baustelle: autoBaustelle,
      baustelle_nachher: manuellBaustelleAus(apres.wert.zeile),
      baustelle_stimmt: apres.wert.zeile.includes(autoBaustelle),
      status_vorher: `${cible.farbe} (${cible.chipWort})`,
      status_nachher: `${apres.wert.farbe} (${apres.wert.chipWort})`,
      zeile_nachher: apres.wert.zeile,
      // Releve seulement : le texte de la note passe par tt(), il change de
      // langue — on n en fait pas un critere.
      note_automatisch_releve: /Automatisch/i.test(apres.wert.zeile),
      massengeste: {
        gespielt: false,
        knopf: massen,
        grund: "non joue DELIBEREMENT : « 🔗 Alle automatischen Vorschläge übernehmen » libere en une boucle TOUTES les propositions bleues de l ecran"
          + " (LeitstandZuordnung.jsx l.78-87). Ce sont des propositions de la campagne VT2609 : leurs montants entreraient d un coup dans les Kosten de plusieurs"
          + " chantiers et sortiraient du pot « Σ Pauschale », et Wortlaut 25.07 (34) veut un homme derriere chacune. Ce lot ne peut pas prouver qu il les remettrait"
          + " toutes en place sur tous les chemins de sortie : il ne le fait pas",
      },
      toasts: toast,
      dauer_s: apres.dauer_s,
      bemerkung: "la reprise est reversible carte par carte : chaque carte garde son bouton « 🛠 Andere Baustelle wählen »",
    } };
  },

  // ------------------------------------------------------------
  //  S129 · Leitstand › Zuordnung › ✕ Zuordnung aufheben
  //
  //  Le bouton n existe que sur une carte « manuell » : une proposition non
  //  liberee ne s aufhebt pas, elle se remplace.
  //
  //  UNE ZUORDNUNG ETRANGERE N EST PAS UN BROUILLON, ET ELLE NE SE RETABLIT
  //  PAS. Ce geste touchait un rattachement humain « a defaut », en le
  //  « remettant » ensuite par `zuordnenTun(..., { ziel: null })`. Or `ziel:
  //  null` garde l option PRE-SELECTIONNEE, et sur une carte qu on vient de
  //  detacher `start(t)` (LeitstandZuordnung.jsx l.54-58) retombe sur
  //  `t.autoKey` ou sur `kaesten[0]` : le montant repartait vers un AUTRE
  //  chantier, en silence, avec `gelungen: true` et un statut PASS. La
  //  rentabilite lue par le Statistiker etait faussee sur deux chantiers a la
  //  fois. La branche est retiree : sans carte libre, c est BLOCKED.
  //
  //  IL TRAVAILLE DONC SUR : ① une carte que CE lot a rattachee (note
  //  prefixee) — la detacher rend le monde a son etat ; ② a defaut une carte
  //  LIBRE qu il rattache pour se fabriquer un rattachement a defaire, et le
  //  monde revient au meme statut qu au depart.
  // ------------------------------------------------------------
  "kraftstoff-zuordnung-aufheben": async (page, o, g) => {
    const prep = await vorbereiten(page, o, VOLET.zuordnung);
    if (!prep.ok) return { statut: "BLOCKED", grund: prep.grund };

    const liste = await zuordLesen(page);
    if (!liste.length)
      return { statut: "BLOCKED", lu: { karten: 0 }, grund: "aucune carte au volet « 🛠 Zuordnung » (« Noch keine genehmigten Tankbelege zum Zuordnen. »)" };

    const manuelles = liste.filter((c) => zuordStatus(c) === "manuell");
    const meine = manuelles.filter((c) => c.zeile.includes(PRAEFIX));
    let cible = meine[0] || null;
    let vorbedingung = cible ? `aucune : ce lot avait deja rattache ce Tankbeleg (note « ${PRAEFIX} … ») — le detacher remet le monde comme il etait` : null;
    // Le statut auquel le monde doit revenir. Pour une carte de ce lot, c est
    // « manuell » : elle etait deja rattachee, et le detachement EST le geste.
    let heimatStatus = null;

    if (!cible) {
      // Fabriquer proprement : on rattache une carte qui ne l est PAS, on la
      // detache ensuite, et le monde revient exactement a son etat — ce qui
      // n est vrai que pour une carte SANS enregistrement (voir
      // `freiOhneZerstoerung`, 23.09.2026) : la semence de la suite d abord,
      // une carte « offen » de la campagne ensuite, jamais « auto » ni
      // « pauschal ».
      const frei = freiOhneZerstoerung(liste);
      if (!frei.length)
        return { statut: "BLOCKED", lu: { karten: liste.length, status: liste.map((c) => zuordStatus(c)),
            fremde_manuelle: manuelles.map((c) => c.zeile).slice(0, 5) },
          grund: manuelles.length
            ? `aucune carte libre a rattacher, et les ${manuelles.length} carte(s) verte(s) de l ecran portent des rattachements HUMAINS.`
              + " Detacher l un d eux sortirait son montant des Kosten d un chantier de la campagne, et le remettre est impossible :"
              + " le panneau ne pre-selectionne plus le chantier d origine une fois la Zuordnung levee (LeitstandZuordnung.jsx l.54-58),"
              + " et ni la note ni le `herkunft` ne se recopient. Ce qui manque : le Tankbeleg d une semence de la suite (« BE-KS1-A ») ou un Tankbeleg « ohne Zuordnung » de la campagne (jamais « auto » ni « pauschal » : leur enregistrement serait ecrase puis supprime)"
            : "aucune carte « manuell » (pastille verte) et aucune carte libre a rattacher pour en fabriquer une : le bouton « ✕ Zuordnung aufheben » ne se rend que sur un rattachement" };
      const quelle = frei[0];
      if (!zuordEindeutig(liste, quelle.schluessel))
        return { statut: "BLOCKED", lu: { schluessel: quelle.schluessel },
          grund: `plusieurs cartes portent la meme clef « ${quelle.schluessel} » et aucune ne porte d id : la relecture apres le geste ne saurait pas laquelle a bouge` };
      heimatStatus = zuordStatus(quelle);
      const note = motiv(g, "Vorbedingung Zuordnung");
      const r = await zuordnenTun(page, quelle, { ziel: null, note });
      if (!r.ok)
        return { statut: "BLOCKED", lu: { carte: quelle.txt, hinweis: r.hinweis || null, toasts: r.toasts || null,
            befund: r.verweigert && istRechtsAbsage(r.verweigert) ? "app" : null },
          grund: `aucune carte « manuell » posee par ce lot, et le rattachement de fabrication a echoue : `
            + (r.verweigert && istRechtsAbsage(r.verweigert) ? rechtsGrund(r.verweigert) : r.grund) };
      cible = r.karte;
      vorbedingung = `le Tankbeleg de « ${quelle.name} » (statut « ${heimatStatus} ») a ete rattache a « ${r.gewaehlt} » (note « ${note} ») pour offrir un rattachement a defaire ;`
        + ` le detacher le rend a son statut « ${heimatStatus} »`;
    }

    const vorZeile = cible.zeile;
    // LE GESTE MESURE, ET SON MOTIF. Depuis la bascule, « ✕ Zuordnung
    // aufheben » ouvre « Zuordnung des Tankbelegs aufheben? » avec un Grund
    // obligatoire : `aufhebenTun` le remplit de la marque du lot, de son ancre
    // et du jour joue. Le motif se relit ensuite dans le Verlauf — c est par
    // lui qu un tour suivant reconnait SON propre detachement.
    const aufGrund = motiv(g, "Zuordnung aufgehoben");
    // 24.09.2026 (relecture) — la boite aux toasts se vide avant le geste : un
    // refus laisse par un geste precedent se lirait sinon comme sa reponse.
    await toastsHolen(page).catch(() => null);
    const klick = await aufhebenTun(page, cible, aufGrund);
    if (!klick.ok)
      return { statut: heimatStatus ? "FAIL" : "BLOCKED",
        lu: { vorbedingung, carte: cible.txt, aufheben_motiv: aufGrund, boite: klick.boite || null },
        grund: `« ✕ Zuordnung aufheben » n a pas abouti : ${klick.grund}`
          + `${heimatStatus ? ` — LE MONDE EST RESTE MODIFIE : le rattachement de fabrication tient toujours sur « ${manuellBaustelleAus(vorZeile)} »` : ""}` };

    // 24.09.2026 (relecture) — MEME FILE SERIELLE que la pose (`tankbelegAufheben`,
    // depot LN_KEY) : 240 s juges par le fait, pas 45, et un toast « err » lu
    // DANS la boucle arrete et se cite. Au rang 12.3 de la fenetre, un faux FAIL
    // arreterait la sequence.
    const vus = [];
    let fehler = null;
    const apres = await warteAuf(async () => {
      const l = await toastsHolen(page).catch(() => []);
      for (const t of l || []) {
        vus.push(`${t.typ}: ${t.text}`);
        if (!fehler && t.typ === "err") fehler = t.text;
      }
      return zuordVon(await zuordLesen(page), cible.schluessel);
    }, (c) => !!fehler || (!!c && zuordStatus(c) !== "manuell"), { sekunden: 240 });
    const toast = [vus.join(" | "), await toastsWort(page)].filter(Boolean).join(" | ");
    if (fehler && !(apres.wert && zuordStatus(apres.wert) !== "manuell"))
      return { statut: "FAIL", lu: { vorbedingung, carte: cible.txt, verweigert: fehler, dauer_s: apres.dauer_s, toasts: toast,
          aufheben_motiv: klick.motiv, boite: klick.boite || null, rect: klick.klick ? klick.klick.rect : null },
        grund: `« ✕ Zuordnung aufheben » a ete REFUSE apres ${apres.dauer_s} s, mot pour mot : « ${fehler} »`
          + `${heimatStatus ? ` — LE MONDE EST RESTE MODIFIE : le rattachement de fabrication tient toujours sur « ${manuellBaustelleAus(vorZeile)} »` : ""}` };
    if (!apres.ok)
      return { statut: "FAIL", lu: { vorbedingung, carte: cible.txt, gelesen: apres.wert ? apres.wert.txt : null, toasts: toast,
          aufheben_motiv: klick.motiv, boite: klick.boite || null, rect: klick.klick ? klick.klick.rect : null },
        grund: `la carte reste « manuell » ${apres.dauer_s} s apres « ✕ Zuordnung aufheben » (pastille lue : « ${apres.wert ? apres.wert.farbe + " / " + apres.wert.chipWort : "carte absente"} »)`
          + `${heimatStatus ? ` — LE MONDE EST RESTE MODIFIE : le rattachement de fabrication tient toujours sur « ${manuellBaustelleAus(vorZeile)} »` : ""}` };

    // Le monde est-il revenu ou il etait ? Pour une carte fabriquee, c est son
    // statut de depart ; pour une carte de ce lot, le detachement EST le geste.
    const zurueck = heimatStatus
      ? zuordStatus(apres.wert) === heimatStatus
      : true;
    if (heimatStatus && !zurueck)
      return { statut: "FAIL", lu: { vorbedingung, carte: cible.txt, zeile_vorher: vorZeile,
          status_nachher: `${apres.wert.farbe} (${apres.wert.chipWort}) = ${zuordStatus(apres.wert) || "inconnu"}`, toasts: toast },
        grund: `le detachement a bien eu lieu, mais la carte de « ${cible.name} » ne retrouve pas son statut de depart « ${heimatStatus} »`
          + ` (elle est « ${zuordStatus(apres.wert) || "inconnu"} ») : le monde ne se relit pas comme avant la fabrication` };

    return { statut: "PASS", lu: {
      vorbedingung,
      tankbeleg: cible.name,
      fahrt: cible.fahrt,
      betrag: cible.betragWort,
      zeile_vorher: vorZeile,
      status_vorher: `${cible.farbe} (${cible.chipWort})`,
      status_nachher: `${apres.wert.farbe} (${apres.wert.chipWort}) = ${zuordStatus(apres.wert) || "inconnu"}`,
      zeile_nachher: apres.wert.zeile,
      aufheben_motiv: klick.motiv
        ? `« ${klick.motiv} » — pose dans le Grund obligatoire de « Zuordnung des Tankbelegs aufheben? », il se relit dans le Verlauf`
        : "aucun : le clic a agi directement, sans boite (ecran d avant la bascule du motif obligatoire)",
      fremde_zuordnung: "non : ce geste ne touche JAMAIS un rattachement humain — il ne saurait pas le remettre (ni le chantier, ni la note, ni le herkunft)",
      wieder_hergestellt: heimatStatus
        ? `oui : la carte fabriquee est revenue a son statut de depart « ${heimatStatus} »`
        : "sans objet : le rattachement defait avait ete pose par ce lot, et le defaire EST le geste",
      toasts: toast,
      dauer_s: apres.dauer_s,
      bemerkung: "le Tankbeleg redevient « ohne Zuordnung » ou « automatisch zuordenbar » selon ce que le trajet permet encore de deduire",
    } };
  },
};

// ============================================================
//  7. CE QUI VIVAIT ICI, ET POURQUOI IL N Y VIT PLUS
//
//  Une fonction `papierkorbFuellen` occupait la fin du fichier : elle quittait
//  l ecran Kraftstoff, parcourait les Baustellenkasten du Baustellen-Postfach
//  et cliquait le 🗑 d un Tankbeleg TROUVE, pour que
//  « kraftstoff-tankbeleg-papierkorb » ait une piece a restaurer.
//
//  TROIS RAISONS DE L AVOIR RETIREE, ET NON REPAREE :
//   ① Elle detruisait une donnee de la campagne. `delTankbeleg`
//     (BaustellenPostfach.jsx l.946-983) appelle `tankbelegAufheben` EN
//     DERNIER, pour les DEUX formes de Beleg : le montant sortait des Kosten de
//     sa Baustelle VT2609, de `kraftstoffProBaustelle` que le Statistiker lit,
//     du Baustellenkasten et du LN-Management. La restauration
//     (`tankbelegWiederherstellen`, repository.js l.808-850) ne raccroche que
//     le FICHIER : le rattachement ne revenait jamais.
//   ② Aucun chemin ne pouvait le remettre. Un Beleg `direkt` du Postfach ne
//     figure pas au volet « 🛠 Zuordnung » : `tankbelegeLeitstand`
//     (logic.js l.1073-1076) ne parcourt que les Anfragen. Il n y avait donc
//     pas de « remise en place » a ecrire, sur aucun chemin de sortie.
//   ③ Son tri entre les deux formes du 🗑 lisait le mot allemand
//     « Papierkorb » dans une boite dont le texte passe par `tt()`
//     (BaustellenPostfach.jsx l.954-958) : hors d une session allemande, toutes
//     les pieces etaient annulees et le rapport concluait « aucun Tankbeleg
//     direkt trouve » — un trou de donnees imaginaire, la ou il n y avait qu un
//     defaut d instrument.
//
//  La corbeille vide rend desormais BLOCKED, en nommant ce qui manque : une
//  piece deja retiree par la Verwaltung.
// ============================================================
