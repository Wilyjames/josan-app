// ============================================================
//  BLOC BE · fahrgemeinschaft · lot 1 — 10 fonction(s) du document.
//
//  Chaque cle de GESTE est une ANCRE du document d Abbildung. La fonction
//  joue cette fonction-la a l ecran, RELIT ce qu elle vient de poser, et
//  rend { statut, lu, grund } : PASS seulement quand l ecran redit le fait,
//  FAIL quand il le contredit, BLOCKED quand l ecran n offre pas le geste.
//
//   S142  fg-analyse  Vorschläge › Analyse aktualisieren (calcul des propositions)
//   S143  fg-bestaetigen  Vorschläge › ✓ Bestätigen
//   S143  fg-ablehnen  Vorschläge › ✗ Ablehnen
//   S143  fg-bestaetigung-aufheben  Vorschläge › ↩ Bestätigung zurücknehmen
//   S144  fg-ablehnung-aufheben  Vorschläge › ↩ Ablehnung aufheben
//   S144  fg-fahrer-wechseln  Vorschläge › 🔁 Fahrer wechseln
//   S144  fg-treffpunkt-aendern  Vorschläge › ✏ ändern (Treffpunkt / Abfahrtszeit)
//   S145  fg-problem-melden-vorschlaege  Vorschläge › ⚠ Problem melden
//   S145  fg-durchgefuehrt  Vorschläge › ✓ durchgeführt / ↩ Durchführung zurücknehmen
//   S145  fg-fahrt-anlegen  Fahrten › + Fahrt anlegen (manuelle)
// ============================================================
//
//  CE LOT NE TOUCHE QUE CE QU IL FABRIQUE, ET IL LE FABRIQUE PAR L ECRAN.
//
//  Ordre du 13.09 : « ne pas effacer les donnees de test ». Le staging porte
//  la campagne VT2609 jouee jusqu au 07.10, et huit des dix fonctions de ce
//  lot changent l etat d une Fahrgemeinschaft DECIDEE. Aucune d elles n a le
//  droit de prendre un equipage de la campagne : elles travaillent toutes sur
//  UN equipage que la recette a forme elle meme, par la porte normale
//  (analyse, puis ✓ Bestätigen), et qui porte dans son TREFFPUNKT une marque
//  qui n appartient qu a elle : « BE-FG1 <jour> #<n> ». Le refus de la
//  fonction fg-ablehnen porte la sienne dans son MOTIF : « BE-FG1-ABL <jour>
//  #<n> ». La Fahrt manuelle porte la sienne dans son NOM DE CHANTIER :
//  « BE-FG1 Probefahrt <jour> », un nom que le monde VT2609 ne connait pas.
//
// ------------------------------------------------------------
//  17.09.2026 — L ANALYSE EST UNE ECRITURE, ET ELLE REMPLACE.
//
//  L en-tete de ce fichier promettait, avant ce jour, qu aucun Vorschlag
//  d un chantier que la recette n a pas recalcule n etait refuse — et se
//  taisait sur le RECALCUL, qui est deja une ecriture destructrice :
//  `fgVorschlagRepository.speichern` REMPLACE tous les Vorschläge du couple
//  jour × chantier (repository.js l.520-556), et une analyse qui ne trouve
//  personne ecrit une LISTE VIDE, qui NETTOIE (la fiche fg-analyse le dit
//  dans ses Bords : « liste vide qui nettoie l ancien calcul »). Relancer
//  l analyse sur un chantier qui porte deja des propositions, c est donc
//  accepter de les effacer.
//
//  LA REGLE EST DONC : LA RECETTE N ANALYSE QUE DES CHANTIERS VIERGES —
//  ceux dont AUCUNE proposition n est a l ecran ce jour la. Ce qu elle
//  ecrase alors est ce qu elle vient elle meme de faire naitre. Quand aucun
//  chantier du jour n est vierge, le verdict est BLOCKED et il NOMME la
//  precondition manquante. Le repli « a defaut, on prend les autres »
//  (l ancien `|| namen[0]`) a disparu : il n y a pas de defaut qui vaille
//  une ligne de la campagne.
//
//  CONSEQUENCE ASSUMEE : un jour n a que sept chantiers, et chaque lauf en
//  consomme jusqu a quatre. Au deuxieme lauf du MEME jour, le lot rend
//  BLOCKED. C est le prix, et c est le bon : la recette ne sait pas
//  distinguer a l ecran une proposition qu elle a posee d une proposition
//  de la campagne (les identifiants sont deterministes,
//  `fgv:<datum>:<baustelle>:<fahrer>`, et rien ne porte sa marque). Un jour
//  neuf (`g.tag`) rend le lot rejouable.
// ------------------------------------------------------------
//
//  CE QUE LA RECETTE S INTERDIT, MEME QUAND CELA COUTE UN VERT :
//   · aucun equipage TROUVE n est repris, refuse, defait, termine ni marque
//     durchgefuehrt. Les gestes ne visent QUE la carte qui porte la marque,
//     ou — quand la marque disparait avec le geste (fg-ablehnung-aufheben) —
//     la carte dont la SIGNATURE relevee avant le geste est unique a l ecran ;
//   · aucun chantier qui porte deja des propositions n est recalcule ;
//   · quand la precondition manque et qu elle ne peut pas se fabriquer sans
//     toucher au monde, le verdict est BLOCKED et le motif la NOMME.
//
//  CE QUE LA RECETTE DEFAIT, ET C EST TOUJOURS SON PROPRE OUVRAGE :
//   · son equipage d un lauf precedent, reconnu a sa marque, ferme par ⏹
//     avec son motif (la ligne reste au Verlauf, rien n est efface) ;
//   · l equipage ne au refus qu elle a pose puis leve : il tient des hommes
//     de la campagne des qu il est « Bestätigt », et il perd sa marque en
//     etant leve. Il est donc ferme par ⏹ DANS LE MEME GESTE, pendant que
//     la recette sait encore le designer ;
//   · ses Fahrten manuelles, mises au Papierkorb par le 🗑 de l ecran, avec
//     leur motif, sur TOUS les chemins de sortie de fg-fahrt-anlegen.
//
//  CE QUI EST LU DANS LE CODE, JAMAIS DEVINE :
//   · FahrgemeinschaftBereich.jsx : la coquille `.fg-bereich`, les cinq
//     segments `.seg2.wide button` prefixes de leur pictogramme (🎯 🚗 🧐 ⚠ 📊,
//     l.262-268), le champ de jour `.kf-lt-akt input[type=date]` (l.281-284) ;
//   · FgVorschlaege.jsx : les DEUX sections se distinguent par leur `.sec-n`,
//     « 🎯 » pour les propositions (l.203) et « ✓ » pour les FG decidees du
//     jour (l.377) ; la carte est une `.uk-karte`, le STATUT se lit a la
//     CLASSE de sa premiere `.wchip` (STATUS_FARBE l.35 : Bestätigt → green,
//     Abgelehnt → red, « Änderung erforderlich » → amber, Problem → red,
//     Beendet → slate), jamais au mot ; le formulaire de confirmation porte
//     `input.w-kurz` (Treffpunkt) et `input.w-zeit` (Abfahrt), le bouton qui
//     l ouvre est `.btn-dark` et celui qui valide `.btn-prim` (l.317-331) ;
//     les neuf boutons de la carte decidee sont tous `.btn-ghost.sm` et ne se
//     distinguent QUE par leur pictogramme de tete (↩ ↺ 🔁 ✓ ✏ ⚠ ⏹) ;
//   · Bestaetigen.jsx : la boite de la maison, `.frage-box`, son titre
//     `.modal-h b`, ses champs `input.frage-voll` / `textarea.frage-voll`, et
//     son bouton primaire `.m-actions button.btn-prim`, DESACTIVE tant qu un
//     champ Pflicht est vide (l.145). Un geste arrete sur cette boite ne rend
//     ni erreur ni compte : c est la 10e forme du faux vert, et SIX des dix
//     fonctions de ce lot passent par la ;
//
//  23.09.2026 — LA BOITE PEUT PORTER DEUX CHAMPS, ET ILS SE RESSEMBLENT.
//  Les gestes destructeurs de la maison exigent desormais un MOTIF Pflicht
//  (Bestaetigen.jsx l.98-113, `eingabe`), et certaines boites gardent EN PLUS
//  le MOT a taper (l.115-126, `wort`). Les deux sont des `.inp.frage-voll` :
//  rien dans leur libelle ne les separe, il passe par tt() et la maison parle
//  six langues (de, tr, fr, en, ro, pl). Le discriminateur de ce fichier est
//  donc STRUCTUREL, et lui seul :
//    · le champ du MOT est toujours un `input` avec
//      `autocapitalize="characters"` (l.121), et son `placeholder` EST le mot
//      a taper (l.124) — on le relit a l ecran, on ne le devine pas ;
//    · le champ du MOTIF est un `textarea` (quand `mehrzeilig`), ou un
//      `input` qui n a PAS cet attribut ; dans le DOM son bloc vient toujours
//      AVANT celui du mot.
//  Le bouton primaire n ouvre que lorsque les DEUX sont satisfaits
//  (`frei = wortStimmt(...) && textOk`, l.47). Quand il reste ferme apres que
//  la recette a rempli tout ce que la boite offre, ce n est pas un cas a
//  contourner : c est un FAIT, dit en nommant le champ resté vide et le titre
//  du bouton ferme. On ne force jamais un clic sur un bouton `disabled`, et on
//  n appelle jamais la porte du magasin par dessus l ecran.
//
//  CE LOT NE TOUCHE AUCUNE DES QUATRE BOITES NOUVELLES. La « Bestätigung
//  zurücknehmen? » qui apparait sur le PLAN (legacy/App.jsx `toggleConf`,
//  l.7966) vit dans l ecran de la Disposition ; ce lot n entre jamais que
//  dans « UNTERKUNFT & FAHRTEN › Fahrgemeinschaft » (`zumBereich`). Le
//  « ↩ Bestätigung zurücknehmen » de fg-bestaetigung-aufheben est celui de la
//  CARTE (FgVorschlaege.jsx l.427) : il portait deja son motif Pflicht.
//   · la ligne de l economie est la SEULE `.drow` d une carte decidee
//     (FgVorschlaege.jsx l.407-412) et sa pastille est `green` quand
//     `f.durchgefuehrt`, `slate` sinon. Elle n existe que si `kmErsparnis`
//     n est pas nul : son absence se dit, elle ne se juge pas ;
//   · FgProbleme.jsx : un cas OUVERT est une `.drow` a pastille `red` avec
//     son bouton `.linkbtn` « ✓ klären » ; un cas clos est une `.drow.dim` a
//     pastille `green`. Le retour de fg-durchgefuehrt POSE un cas ouvert
//     (`fgProblemRepository.melden`, typ « sonstiges ») : la recette le lit,
//     puis le referme, parce que ce cas est le sien ;
//   · FahrgemeinschaftBereich.jsx l.395-427 : la Fahrt manuelle porte un
//     bouton « 🗑 » qui la met au PAPIERKORB avec un motif Pflicht — elle se
//     restaure (`wiederherstellen`), rien n est efface. Le droit est le meme
//     que celui de la creation (`fahrgemeinschaftRechtFehler`, repository.js
//     l.98 et l.211) : une Fahrt que la recette a pu creer, elle peut la
//     retirer ;
//   · welt.js l.196-212 : les permis ne sont poses QUE pour les huit hommes
//     qui ont une Zuordnung de vehicule. Les candidats conducteurs sortent
//     donc de `DATENSATZ.fahrzeugZuordnung`, jamais d un nom ecrit en dur ;
//     les SEPT autres sont le BORD de fg-fahrer-wechseln, et leur refus
//     nomme (« Kein Fahrer ohne Führerschein im Dossier », logic.js l.638)
//     est la seule preuve que la porte du permis existe.
//
//  DEUX ↩ SUR LA MEME CARTE. Quand l equipage est marque « durchgeführt », la
//  rangee porte ↩ « Durchführung zurücknehmen » AVANT ↩ « Bestätigung
//  zurücknehmen » (FgVorschlaege.jsx l.416 puis l.427). Les libelles sont
//  traduits ; l ordre du document, lui, ne l est pas. Chaque geste compte donc
//  les ↩ offerts, verifie que ce compte est bien celui que l etat de la carte
//  annonce, et DIT dans sa mesure lequel il a choisi.
// ============================================================
import { DATENSATZ, maName, norm, warten, schreibungenAbwarten } from "../_vt2609-kampagne.mjs";
import { naviZu } from "../_a9-navi.mjs";
import { tagSetzen, segmentZu, baustellenAngeboten, analysieren, warumNichts,
  bestaetigen as vorschlagBestaetigen, toasts, KOLLISION } from "../_rz-fg-gemeinsam.mjs";

// ------------------------------------------------------------
//  LES CONSTANTES DU LOT.
// ------------------------------------------------------------
const STANDARD_TAG = "2026-10-07";
const tagVon = (g) => (g && g.tag) || STANDARD_TAG;
/** La marque de MON equipage, dans son Treffpunkt. Le numero de serie evite
 *  qu un equipage laisse par un lauf precedent (termine, donc gris) se fasse
 *  prendre pour celui que le geste vient de poser. */
const MARKE = (g) => `BE-FG1 ${tagVon(g)}`;
/** La marque de MON refus, dans le motif de l Ablehnung (le seul champ que
 *  l ecran d un Vorschlag refuse rend ensuite lisible, FgVorschlaege.jsx
 *  l.390 : « ✗ Grund der Ablehnung: … »). */
const ABL_MARKE = (g) => `BE-FG1-ABL ${tagVon(g)}`;
/** Le chantier de MA Fahrt manuelle : un nom que le monde VT2609 ne porte
 *  pas, donc une Fahrt qui ne croise aucune Fahrt de la campagne. */
const FAHRT_BAUSTELLE = (g) => `BE-FG1 Probefahrt ${tagVon(g)}`;
const FAHRT_ORT = (g) => `BE-FG1 Abfahrt ${tagVon(g)}`;
/** 23.09.2026 — LA TRACE QUE LE MOTIF OBLIGATOIRE NOUS OFFRE.
 *  Les gestes destructeurs de la maison exigent desormais un motif Pflicht.
 *  Ce champ n est pas une corvee : c est le SEUL endroit ou la recette peut
 *  signer son propre geste dans un texte que le Verlauf et les cartes
 *  redonnent ensuite. On y met donc la marque du lot, l ANCRE du geste et le
 *  JOUR joue. Au tour suivant, la recette retrouve SON ecriture au lieu d en
 *  poser une seconde — c est exactement l idempotence que ce lot vient de
 *  recevoir. La trace ne remplace jamais le motif : elle le suffixe. */
const SPUR = (g, anker) => `[BE-FG1/${anker} ${tagVon(g)}]`;

/** Les huit hommes qui ont un permis AU DOSSIER (welt.js : `fuehrerscheinSetzen`
 *  n est appele que pour les Zuordnungen). `fuehrerscheinPruefen` refuse tous
 *  les autres, et ce refus est la regle, pas un defaut. */
const FAHRER_IDS = [...new Set((DATENSATZ.fahrzeugZuordnung || []).map((z) => z.maId).filter(Boolean))];
const FAHRER_NAMEN = FAHRER_IDS.map(maName);
/** LES SEPT AUTRES : dans la Stammliste, donc apparies par `gleicherName`
 *  (FgVorschlaege.jsx l.459) et porteurs d une `maId` — mais SANS permis au
 *  dossier. Ce sont eux qui font tomber `fuehrerscheinPruefen` (logic.js
 *  l.638). Leur refus est le bord de fg-fahrer-wechseln, et il prouve deux
 *  choses d un coup : que la porte du permis se ferme, et que le nom tape a
 *  bien ete apparie a un homme (un nom NON apparie donne `fahrerId = null`,
 *  et `fuehrerscheinPruefen` rend `null` sans rien refuser). */
const OHNE_SCHEIN_IDS = (DATENSATZ.mitarbeiter || []).map((m) => m && m.id)
  .filter((id) => id && !FAHRER_IDS.includes(id));
const OHNE_SCHEIN_NAMEN = OHNE_SCHEIN_IDS.map(maName);
/** Le refus que la fiche fg-fahrer-wechseln annonce comme « categorique ». */
const OHNE_SCHEIN_REFUS = /ohne Führerschein im Dossier|abgelaufenem Führerschein/i;
/** Le refus du deuxieme vehicule, mot pour mot (repository.js l.64-65). */
const MEHRFAHRZEUG_REFUS = /schon ein Fahrzeug/i;

const N = (s) => norm(s);
const KUERZEN = (s, n = 260) => String(s == null ? "" : s).slice(0, n);

// ------------------------------------------------------------
//  L APPROCHE : la maison, l ecran, le jour, le segment.
// ------------------------------------------------------------
async function zumBereich(page, o) {
  //  11.09.2026 (LAUF 2) : la barre laterale se dessine encore quand naviZu
  //  regarde, et l ecran passe pour absent. On lui laisse le temps.
  let nav = null;
  for (let essai = 0; essai < 3; essai++) {
    nav = await naviZu(page, o, "UNTERKUNFT & FAHRTEN", "Fahrgemeinschaft");
    if (nav && nav.ok) break;
    await warten(4000);
  }
  if (!nav || !nav.ok) {
    return { ok: false, grund: `ecran Fahrgemeinschaft non atteint : ${(nav && (nav.grund || nav.aktiv)) || "naviZu a refuse"}` };
  }
  for (let i = 0; i < 40; i++) {
    if (await page.evaluate(() => !!document.querySelector(".fg-bereich"))) return { ok: true };
    await warten(500);
  }
  return { ok: false, grund: "l entree « Fahrgemeinschaft » est active mais la coquille `.fg-bereich` ne se rend pas en 20 s" };
}

/** L ecran, le JOUR du geste, puis le segment demande (par son pictogramme,
 *  jamais par son mot). */
async function zumTag(page, o, g, picto = "🎯") {
  const auf = await zumBereich(page, o);
  if (!auf.ok) return auf;
  if (!(await tagSetzen(page, tagVon(g)))) {
    return { ok: false, grund: `le champ de jour de l ecran n accepte pas ${tagVon(g)} (aucun \`input[type=date]\` dans \`.kf-lt-akt\`)` };
  }
  if (!(await segmentZu(page, picto))) {
    return { ok: false, grund: `le segment « ${picto} » n est pas offert par la barre \`.seg2.wide\`` };
  }
  return { ok: true };
}

/** Recharge, attend que les ecritures soient PARTIES (REZEPTE §7.16), et
 *  revient a l ecran. C est lui qui fait la difference entre « React affiche »
 *  et « le magasin a garde ». */
async function neuLaden(page, o, g, picto = "🎯") {
  const schreibungen = await schreibungenAbwarten(page, 240);
  await page.reload({ waitUntil: "networkidle2" });
  let nav = false;
  for (let i = 0; i < 80; i++) {
    nav = await page.evaluate(() => !!document.querySelector(".side-nav"));
    if (nav) break;
    await warten(500);
  }
  if (!nav) return { ok: false, grund: "aucune barre laterale apres le rechargement", schreibungen };
  const auf = await zumTag(page, o, g, picto);
  return { ok: auf.ok, grund: auf.grund, schreibungen };
}

// ------------------------------------------------------------
//  CE QUE LES CARTES DISENT. Un lecteur a moi : celui du module partage
//  coupe le texte a 500 caracteres, et le Treffpunkt d un equipage a quatre
//  hommes tombe au dela.
// ------------------------------------------------------------
const kartenLesen = (page, picto) => page.evaluate((p) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === p);
  if (!sec) return null;
  return [...sec.querySelectorAll(".uk-karte")].map((c, i) => ({
    i,
    name: n((c.querySelector(".uk-name") || {}).innerText),
    chips: [...c.querySelectorAll(".uk-kopf .wchip")].map((x) => ({ klasse: String(x.className || ""), text: n(x.innerText) })),
    fakten: [...c.querySelectorAll(".uk-fakten > span")].map((x) => n(x.innerText)),
    warnzeilen: [...c.querySelectorAll(".warnrow, .warn-gross")].map((x) => n(x.innerText)),
    zeilen: [...c.querySelectorAll(".drow")].map((x) => ({
      klassen: [...x.querySelectorAll(".wchip")].map((y) => String(y.className || "")),
      text: n(x.innerText),
    })),
    knoepfe: [...c.querySelectorAll(".uk-akt button")].map((x) => ({
      klasse: String(x.className || ""), text: n(x.innerText),
      titel: n(x.getAttribute("title")), aus: !!x.disabled,
    })),
    texte: n(c.innerText).slice(0, 1200),
  }));
}, picto);

const statusChip = (k) => ((k && k.chips) || [])[0] || { klasse: "", text: "" };
const istGruen = (k) => /\bgreen\b/.test(statusChip(k).klasse);
const istBernstein = (k) => /\bamber\b/.test(statusChip(k).klasse);
const istRot = (k) => /\bred\b/.test(statusChip(k).klasse);
const istGrau = (k) => /\bslate\b/.test(statusChip(k).klasse);
/** Le jeton « ✓ durchgeführt » : vert, et le SEUL de la carte dont le texte
 *  commence par un ✓ (le jeton de statut, lui, porte un mot traduit). */
const istDurchgefuehrt = (k) => ((k && k.chips) || []).some((c) => /\bgreen\b/.test(c.klasse) && /^✓/.test(c.text));
/** Le nombre de personnes, lu dans le jeton « n 👥 ». */
const personenVon = (k) => {
  const t = ((k && k.chips) || []).map((c) => c.text).find((x) => /👥/.test(x)) || "";
  return Number((t.match(/(\d+)/) || [])[1] || 0);
};
/** Le Treffpunkt marque de la carte, tel que l ecran l ecrit (« BE-FG1
 *  2026-10-07 #3 »), avec les suffixes que fg-treffpunkt-aendern lui ajoute. */
const marktePunkt = (k, marke) => {
  const m = String((k && k.texte) || "").match(new RegExp(marke.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\s*#\\d+"));
  return m ? m[0] : null;
};
/** Le nom du conducteur, lu dans le fait « 👤 … : <nom> ».
 *  LA PLAQUE EST COLLEE AU NOM. FgVorschlaege.jsx l.395 ecrit
 *  « 👤 Fahrer: <nom> · 🚐 <kennzeichen> » : garder tout ce qui suit les deux
 *  points aurait compare « M01 Jonas Weber · 🚐 DA-VT 2605 » au nom attendu,
 *  et le changement de conducteur serait sorti FAIL alors qu il a eu lieu. */
const fahrerVon = (k) => {
  const f = ((k && k.fakten) || []).find((x) => x.startsWith("👤")) || "";
  const i = f.indexOf(":");
  return i >= 0 ? N(f.slice(i + 1).split(" · ")[0]) : null;
};
const treffpunktVon = (k) => {
  const f = ((k && k.fakten) || []).find((x) => x.startsWith("📍")) || "";
  const i = f.indexOf(":");
  return i >= 0 ? N(f.slice(i + 1)) : null;
};
const uhrzeitVon = (k) => N((((k && k.chips) || []).map((c) => c.text).find((x) => /🕓/.test(x)) || "").replace("🕓", ""));

/** LA SIGNATURE D UNE CARTE DECIDEE : ce qui ne bouge pas quand son STATUT
 *  change. Le chantier, le conducteur, l heure de depart, le nombre de
 *  personnes — ni la puce de statut, ni la ligne du motif n en font partie.
 *
 *  Pourquoi elle existe (17.09.2026). fg-ablehnung-aufheben visait sa carte
 *  par la marque de son REFUS, « BE-FG1-ABL <jour> #<n> », qui ne vit que
 *  dans la ligne « ✗ Grund der Ablehnung » — et `ablehnungAufheben` met
 *  `ablehnGrund` a `null` (repository.js l.799). La marque disparaissait donc
 *  AVEC le succes du geste : la relecture ne trouvait plus rien, et la
 *  fonction sortait FAIL a chaque lauf pendant que l ecran faisait exactement
 *  ce que la fiche annonce. Une sonde ne s ancre jamais sur ce que son geste
 *  efface. */
const signaturVon = (k) => [k && k.name, fahrerVon(k) || "", uhrzeitVon(k), personenVon(k)].join(" | ");
/** La signature est un moyen de designation HONNETE seulement si elle ne
 *  designe qu une carte. Deux cartes jumelles rendent la mesure impossible :
 *  on le DIT, on ne tire pas au sort. */
const signaturEindeutig = (karten, sig) => karten.filter((k) => signaturVon(k) === sig).length === 1;
const nachSignatur = (sig) => (karten) => (karten || []).find((k) => signaturVon(k) === sig) || null;


/** MES cartes de la section « ✓ », classees par etat : un equipage VIVANT
 *  passe avant un equipage que la recette a termine dans un lauf precedent. */
async function meineKarten(page, marke) {
  const alle = (await kartenLesen(page, "✓")) || [];
  const rang = (k) => (istGruen(k) ? 0 : istBernstein(k) ? 1 : istRot(k) ? 2 : 3);
  return alle.filter((k) => k.texte.includes(marke)).sort((a, b) => rang(a) - rang(b));
}
async function meineKarte(page, marke) {
  return (await meineKarten(page, marke))[0] || null;
}

// ------------------------------------------------------------
//  LE CLIC : il vise MA carte, la FEUILLE (jamais l emballage), et il DIT
//  ou il est tombe. Un element hors cadre reste « clique » sans effet.
// ------------------------------------------------------------
const karteKnopf = (page, marke, picto, nth = 0) => page.evaluate(({ marke, picto, nth }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "✓");
  if (!sec) return { ok: false, grund: "aucune section « ✓ » (FG decidees du jour) a l ecran" };
  const cartes = [...sec.querySelectorAll(".uk-karte")].filter((x) => n(x.innerText).includes(marke));
  if (!cartes.length) return { ok: false, grund: `aucune carte ne porte la marque « ${marke} »` };
  const rang = (c) => {
    const ch = c.querySelector(".uk-kopf .wchip");
    const k = ch ? String(ch.className || "") : "";
    return /\bgreen\b/.test(k) ? 0 : /\bamber\b/.test(k) ? 1 : /\bred\b/.test(k) ? 2 : 3;
  };
  const c = cartes.sort((a, b) => rang(a) - rang(b))[0];
  const alle = [...c.querySelectorAll(".uk-akt button")];
  const beschreibung = alle.map((b) => ({ text: n(b.innerText), titel: n(b.getAttribute("title")), aus: !!b.disabled }));
  const passend = alle.filter((b) => n(b.innerText).startsWith(picto));
  const b = passend[nth];
  if (!b) {
    return { ok: false, grund: `la carte n offre pas de bouton « ${picto} » n° ${nth + 1}`,
      knoepfe: beschreibung, gleiche: passend.length };
  }
  if (b.disabled) {
    return { ok: false, grund: `le bouton « ${n(b.innerText)} » est desactive (${n(b.getAttribute("title")) || "sans titre"})`,
      knoepfe: beschreibung, gleiche: passend.length };
  }
  b.scrollIntoView({ block: "center", behavior: "instant" });
  const r = b.getBoundingClientRect();
  const sichtbar = r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < (window.innerHeight || 0);
  b.click();
  return { ok: true, gewaehlt: { text: n(b.innerText), titel: n(b.getAttribute("title")) },
    gleiche: passend.length, knoepfe: beschreibung,
    rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }, sichtbar };
}, { marke, picto, nth });

/** LE MEME CLIC, MAIS SUR LA CARTE DESIGNEE PAR SA SIGNATURE — pour les
 *  gestes qui viennent d effacer la marque par laquelle la recette
 *  reconnaissait son objet. Il REFUSE de cliquer si la signature ne designe
 *  pas exactement une carte : une carte choisie au hasard parmi deux
 *  jumelles serait un geste pose sur le monde. */
const karteKnopfNachSignatur = (page, signatur, picto, nth = 0) => page.evaluate(({ signatur, picto, nth }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sig = (c) => {
    const nm = n((c.querySelector(".uk-name") || {}).innerText);
    const fk = [...c.querySelectorAll(".uk-fakten > span")].map((x) => n(x.innerText));
    const f = fk.find((x) => x.startsWith("👤")) || "";
    const i = f.indexOf(":");
    const fahrer = i >= 0 ? n(f.slice(i + 1).split(" · ")[0]) : "";
    const ch = [...c.querySelectorAll(".uk-kopf .wchip")].map((x) => n(x.innerText));
    const zeit = n((ch.find((x) => /🕓/.test(x)) || "").replace("🕓", ""));
    const pers = Number(((ch.find((x) => /👥/.test(x)) || "").match(/(\d+)/) || [])[1] || 0);
    return [nm, fahrer, zeit, pers].join(" | ");
  };
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "✓");
  if (!sec) return { ok: false, grund: "aucune section « ✓ » (FG decidees du jour) a l ecran" };
  const alleKarten = [...sec.querySelectorAll(".uk-karte")];
  const treffer = alleKarten.filter((x) => sig(x) === signatur);
  if (!treffer.length) return { ok: false, grund: `aucune carte ne porte la signature « ${signatur} »`, gefunden: alleKarten.map(sig) };
  if (treffer.length > 1) return { ok: false, grund: `${treffer.length} cartes portent la signature « ${signatur} » : la recette refuse de choisir` };
  const c = treffer[0];
  const alle = [...c.querySelectorAll(".uk-akt button")];
  const beschreibung = alle.map((b) => ({ text: n(b.innerText), titel: n(b.getAttribute("title")), aus: !!b.disabled }));
  const passend = alle.filter((b) => n(b.innerText).startsWith(picto));
  const b = passend[nth];
  if (!b) return { ok: false, grund: `la carte n offre pas de bouton « ${picto} » n° ${nth + 1}`, knoepfe: beschreibung, gleiche: passend.length };
  if (b.disabled) return { ok: false, grund: `le bouton « ${n(b.innerText)} » est desactive`, knoepfe: beschreibung, gleiche: passend.length };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  const r = b.getBoundingClientRect();
  const sichtbar = r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < (window.innerHeight || 0);
  b.click();
  return { ok: true, gewaehlt: { text: n(b.innerText), titel: n(b.getAttribute("title")) },
    gleiche: passend.length, knoepfe: beschreibung, sichtbar };
}, { signatur, picto, nth });

// ------------------------------------------------------------
//  LA BOITE DE LA MAISON. Six fonctions de ce lot passent par elle : tant
//  qu elle n est pas remplie ET refermee, RIEN n est ecrit, et le geste ne
//  rend ni erreur ni compte.
// ------------------------------------------------------------
//  DEUX CHAMPS PEUVENT COEXISTER, ET ILS PORTENT LA MEME CLASSE.
//  Bestaetigen.jsx rend le champ du MOTIF (`eingabe`, l.104-112) en
//  `textarea.inp.frage-voll` quand `mehrzeilig`, sinon en
//  `input.inp.frage-voll` — et le champ du MOT (`wort`, l.120-124) en
//  `input.inp.frage-voll` lui aussi. Aucun libelle ne les separe : tout le
//  texte de la boite passe par tt() et la maison parle six langues. Le seul
//  discriminateur sur, parce qu il est STRUCTUREL : le champ du mot est
//  toujours un `input` porteur de `autocapitalize="characters"` ; le champ
//  du motif est un `textarea`, ou un `input` qui n a PAS cet attribut. Et
//  dans le DOM, le bloc du motif vient toujours avant celui du mot.
const boxLesen = (page) => page.evaluate(() => {
  const m = document.querySelector(".frage-box");
  if (!m) return null;
  const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  const prim = m.querySelector(".m-actions button.btn-prim");
  const istWort = (el) => el.tagName === "INPUT"
    && String(el.getAttribute("autocapitalize") || "").toLowerCase() === "characters";
  const felder = [...m.querySelectorAll("textarea.frage-voll, input.frage-voll")];
  const feld = felder.find((el) => !istWort(el)) || null;
  const wf = felder.find(istWort) || null;
  return {
    titel: n(m.querySelector(".modal-h b")),
    text: n(m.querySelector(".frage-t")),
    label: n(m.querySelector(".frage-lbl")),
    feld: !!feld,
    mehrzeilig: !!(feld && feld.tagName === "TEXTAREA"),
    vorgabe: feld ? String(feld.value || "") : null,
    //  Le mot a taper se LIT dans le `placeholder` du champ (l.124) : il ne
    //  se devine pas, et il ne depend d aucune langue.
    wortFeld: !!wf,
    wort: wf ? String(wf.getAttribute("placeholder") || "") : null,
    wortVorgabe: wf ? String(wf.value || "") : null,
    okLabel: n(prim),
    okGesperrt: !!(prim && prim.disabled),
    okTitel: prim ? String(prim.getAttribute("title") || "") : null,
  };
});

async function boxAbwarten(page, sekunden = 12) {
  const fin = Date.now() + sekunden * 1000;
  for (;;) {
    const b = await boxLesen(page);
    if (b) return b;
    if (Date.now() > fin) return null;
    await warten(300);
  }
}

/** Repond a la boite : pose TOUT ce qu elle demande (le motif, et le mot
 *  quand elle en exige un), verifie que le bouton primaire s ouvre (c est la
 *  preuve que les champs Pflicht sont satisfaits), clique, et attend que la
 *  boite parte ou qu une AUTRE prenne sa place (le changement de conducteur
 *  en enchaine deux).
 *
 *  `spur` — la signature du lot a suffixer au motif (voir SPUR). Elle n est
 *  posee QUE sur le champ du motif, et jamais sur une boite dont le champ
 *  porte une DONNEE (le Treffpunkt, l heure de depart, le nom du nouveau
 *  conducteur) : on ne salit pas un Treffpunkt avec une trace de recette.
 *
 *  Ce qui ne se fait JAMAIS ici : forcer un clic sur un bouton `disabled`,
 *  ou appeler la porte du magasin par dessus l ecran. Quand le bouton reste
 *  ferme apres qu on a rempli tout ce que la boite demande, c est un FAIT :
 *  on le DIT, en nommant le champ resté vide et le titre du bouton ferme. */
async function boxAntworten(page, wert, { sekunden = 12, spur = null } = {}) {
  const vor = await boxAbwarten(page, sekunden);
  if (!vor) return { ok: false, grund: "aucune boite de question ne s est ouverte apres le clic" };
  const basis = wert == null ? "" : String(wert);
  const text = !spur || basis.includes(spur) ? basis : (basis ? `${basis} ${spur}` : spur);
  const schreibGrund = vor.feld && (wert != null || !!spur);
  if (schreibGrund || vor.wortFeld) {
    const gesetzt = await page.evaluate(({ t, schreibGrund }) => {
      const m = document.querySelector(".frage-box");
      if (!m) return null;
      const istWort = (el) => el.tagName === "INPUT"
        && String(el.getAttribute("autocapitalize") || "").toLowerCase() === "characters";
      const felder = [...m.querySelectorAll("textarea.frage-voll, input.frage-voll")];
      //  Champs CONTROLES par React : poser `.value` ne suffit pas, il faut
      //  le setter natif du prototype puis un `input` qui bouillonne.
      const poser = (el, v) => {
        const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
        el.scrollIntoView({ block: "center", behavior: "instant" });
        el.focus();
        Object.getOwnPropertyDescriptor(proto, "value").set.call(el, String(v));
        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.dispatchEvent(new Event("change", { bubbles: true }));
        return String(el.value || "");
      };
      const res = { grund: null, wort: null };
      const gf = felder.find((el) => !istWort(el)) || null;
      if (gf && schreibGrund) res.grund = poser(gf, t);
      const wf = felder.find(istWort) || null;
      if (wf) res.wort = poser(wf, String(wf.getAttribute("placeholder") || ""));
      return res;
    }, { t: text, schreibGrund });
    if (!gesetzt) return { ok: false, grund: "la boite a disparu avant d avoir ete remplie", box: vor };
    if (schreibGrund && gesetzt.grund == null) {
      return { ok: false, grund: "le champ du motif de la boite n est pas atteignable", box: vor };
    }
    if (vor.wortFeld && gesetzt.wort == null) {
      return { ok: false, grund: `le champ du mot (« ${vor.wort} ») de la boite n est pas atteignable`, box: vor };
    }
    await warten(400);
  }
  const nach = await boxLesen(page);
  if (nach && nach.okGesperrt) {
    const leer = [];
    if (nach.feld && !String(nach.vorgabe || "").trim()) leer.push("le champ du motif est reste vide");
    if (nach.wortFeld && String(nach.wortVorgabe || "") !== String(nach.wort || "")) {
      leer.push(`le champ du mot n a pas pris « ${nach.wort} »`);
    }
    return { ok: false, box: vor, nach, offen_nach_eingabe: true,
      grund: `le bouton « ${nach.okLabel} » reste ferme apres la saisie de la boite « ${nach.titel} » : `
        + (leer.length ? leer.join(" ; ") : "tous les champs offerts sont remplis, la boite veut autre chose")
        + (nach.okTitel ? ` — le bouton dit : « ${nach.okTitel} »` : "") };
  }
  const geklickt = await page.evaluate(() => {
    const b = document.querySelector(".frage-box .m-actions button.btn-prim");
    if (!b || b.disabled) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" });
    b.click();
    return true;
  });
  if (!geklickt) return { ok: false, grund: "le bouton primaire de la boite n est pas cliquable", box: vor };
  for (let i = 0; i < 60; i++) {
    const jetzt = await boxLesen(page);
    if (!jetzt || jetzt.titel !== vor.titel) {
      return { ok: true, box: vor, gesetzt: text, wort_gesetzt: vor.wortFeld ? vor.wort : null,
        folgebox: jetzt ? jetzt.titel : null };
    }
    await warten(400);
  }
  return { ok: false, grund: "la boite ne se referme pas apres le clic (24 s)", box: vor };
}

/** Ferme une boite sans rien commettre (quand une lecture en a ouvert une). */
const boxAbbrechen = (page) => page.evaluate(() => {
  const b = document.querySelector(".frage-box .m-actions button.btn-ghost") || document.querySelector(".frage-box .m-x");
  if (!b) return false;
  b.click();
  return true;
});

// ------------------------------------------------------------
//  ON MESURE L EFFET, JAMAIS LE CLIC. Et on releve les toasts EN CHEMIN :
//  un toast « ok » ne vit que 2 600 ms (App.jsx TOAST_MS), une lecture unique
//  faite apres coup les manque tous et ne prouve plus rien.
// ------------------------------------------------------------
/** `such` est SOIT la marque de la recette (une chaine que la carte porte),
 *  SOIT un chercheur `(cartes de la section ✓) => carte|null` — pour les
 *  gestes qui effacent leur propre marque en reussissant. */
async function wirkungAbwarten(page, such, pruef, { sekunden = 45 } = {}) {
  const vus = new Map();
  const t0 = Date.now();
  const fin = t0 + sekunden * 1000;
  let karte = null, erfuellt = false;
  for (;;) {
    try { for (const t of await toasts(page)) if (t && t.text) vus.set(t.typ + "|" + t.text, t); } catch { /* page occupee */ }
    try {
      karte = typeof such === "function" ? such((await kartenLesen(page, "✓")) || []) : await meineKarte(page, such);
    } catch { karte = null; }
    try { erfuellt = !!(karte && pruef(karte)); } catch { erfuellt = false; }
    if (erfuellt || Date.now() > fin) break;
    await warten(350);
  }
  try { for (const t of await toasts(page)) if (t && t.text) vus.set(t.typ + "|" + t.text, t); } catch { /* page occupee */ }
  return { ok: erfuellt, karte, toasts: [...vus.values()], dauer_s: Math.round((Date.now() - t0) / 100) / 10 };
}

async function toastsSammeln(page, ms = 3000) {
  const vus = new Map();
  const fin = Date.now() + ms;
  while (Date.now() < fin) {
    try { for (const t of await toasts(page)) if (t && t.text) vus.set(t.typ + "|" + t.text, t); } catch { /* page occupee */ }
    await warten(350);
  }
  return [...vus.values()];
}

// ------------------------------------------------------------
//  L ONGLET « ⚠ Probleme ». Un cas OUVERT est une `.drow` a pastille rouge
//  avec son `.linkbtn` « ✓ klären » ; un cas clos est une `.drow.dim` a
//  pastille verte (FgProbleme.jsx l.68-77 et l.96-106). L etat se lit a la
//  CLASSE de la rangee et a la couleur de sa pastille, jamais au mot.
// ------------------------------------------------------------
const problemeLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "⚠");
  if (!sec) return null;
  return [...sec.querySelectorAll(".sec-b .drow")].map((r, i) => ({
    i, text: n(r.innerText),
    klassen: [...r.querySelectorAll(".wchip")].map((y) => String(y.className || "")),
    offen: !r.classList.contains("dim") && !!r.querySelector(".wchip.red"),
    knopf: !!r.querySelector(".linkbtn"),
  }));
});

/** Referme UN cas que la recette a elle meme ouvert, reconnu au texte qu elle
 *  y a ecrit. Le cas reste lisible sous « Geklärt » : rien n est efface. */
async function problemKlaeren(page, marke, loesung, spur = null) {
  const klick = await page.evaluate((m) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sec = [...document.querySelectorAll("section.sec")]
      .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "⚠");
    if (!sec) return { ok: false, grund: "l onglet « ⚠ Probleme » n est pas ouvert" };
    const r = [...sec.querySelectorAll(".sec-b .drow")]
      .find((x) => !x.classList.contains("dim") && n(x.innerText).includes(m));
    if (!r) return { ok: false, grund: `aucun cas OUVERT ne porte « ${m} »` };
    const b = r.querySelector(".linkbtn");
    if (!b) return { ok: false, grund: "le cas n offre pas de bouton « ✓ klären » (droit d ecriture ?)" };
    b.scrollIntoView({ block: "center", behavior: "instant" });
    b.click();
    return { ok: true, text: n(r.innerText).slice(0, 200) };
  }, marke);
  if (!klick.ok) return { ok: false, grund: klick.grund };
  const box = await boxAntworten(page, loesung, { spur });
  if (!box.ok) { await boxAbbrechen(page); return { ok: false, grund: `la boite de la solution n a pas ete remplie : ${box.grund}`, klick }; }
  for (let i = 0; i < 60; i++) {
    const zeilen = await problemeLesen(page);
    const meins = (zeilen || []).find((z) => z.text.includes(marke));
    if (meins && !meins.offen) return { ok: true, klick, zeile: KUERZEN(meins.text, 200) };
    if (!meins) return { ok: false, klick, grund: "le cas a disparu de l onglet au lieu de passer sous « Geklärt »" };
    await warten(400);
  }
  return { ok: false, klick, grund: "le cas est reste OUVERT 24 s apres « ✓ klären »" };
}

const fehlerToast = (ts) => (ts || []).find((t) => t.typ === "err") || null;
const istKollision = (ts) => (ts || []).some((t) => KOLLISION.test(t.text));
const istMonatSperre = (ts) => (ts || []).some((t) => /geschlossen|Monatsabschluss/i.test(t.text));

// ------------------------------------------------------------
//  UNE PROPOSITION FRAICHE, CALCULEE PAR LA RECETTE ELLE MEME.
//
//  L analyse REMPLACE les Vorschläge du jour x chantier (repository.js
//  l.520-556) et une analyse sans resultat ecrit une LISTE VIDE, qui nettoie
//  l ancien calcul. ON N ANALYSE DONC QUE DES CHANTIERS VIERGES : ceux dont
//  aucune proposition n est a l ecran. Ce qu on ecrase alors est ce qu on
//  vient de faire naitre.
//
//  17.09.2026 — LE REPLI QUI COUTAIT UNE LIGNE DE LA CAMPAGNE. Cette
//  fonction bouclait sur TOUS les chantiers offerts (`[...unberuehrt,
//  ...les autres]`) : des que les chantiers vierges ne donnaient rien, elle
//  recalculait par dessus les propositions du monde. L argument « les
//  identifiants sont deterministes, un plan inchange redonne les memes
//  lignes » ne tient pas : le lot fabrique lui meme le changement de plan
//  (une FG confirmee retire ses hommes de l analyse suivante), et un homme
//  qui manque suffit pour que `speichern` ecrive la liste vide. Le repli est
//  supprime ; quand aucun chantier n est vierge, la precondition est NOMMEE.
// ------------------------------------------------------------
async function frischerVorschlag(page, o, g) {
  const angeboten = await baustellenAngeboten(page);
  if (!angeboten.length) {
    return { ok: false, angeboten: [], analysen: [],
      grund: `le selecteur n offre aucune Baustelle le ${tagVon(g)} : personne n est a deux au meme endroit ce jour la (baustellenMitBedarf)` };
  }
  const namen = angeboten.map((x) => ({ ...x, bName: N(x.text.replace(/\s*\(\d+\s*👷\)\s*$/, "")) }));
  const vorher = (await kartenLesen(page, "🎯")) || [];
  const reihenfolge = namen.filter((x) => !vorher.some((v) => v.name.includes(x.bName)));
  if (!reihenfolge.length) {
    return { ok: false, analysen: [], angeboten: namen.map((x) => x.text), unberuehrt: 0,
      grund: `aucune des ${namen.length} Baustelle(s) offertes le ${tagVon(g)} n est VIERGE de propositions `
        + `(${vorher.length} proposition(s) a l ecran). Relancer l analyse sur un chantier qui en porte deja les `
        + "REMPLACE (fgVorschlagRepository.speichern, repository.js l.520-556) et une analyse sans resultat les "
        + "efface : la recette ne peut pas fabriquer sa precondition sans risquer une ligne de la campagne. "
        + "Ce qui manque : un chantier du jour sans Vorschlag, ou un jour neuf." };
  }
  const analysen = [];
  for (const b of reihenfolge) {
    const an = await analysieren(page, b.bName);
    analysen.push({ baustelle: b.bName, lauf: an.lauf, fertig: an.fertig !== false, grund: an.grund || "" });
    if (!an.lauf || an.fertig === false) continue;
    const nach = (await kartenLesen(page, "🎯")) || [];
    const mein = nach.filter((v) => v.name.includes(b.bName)
      && v.knoepfe.some((x) => /btn-dark/.test(x.klasse) && !x.aus));
    if (mein.length) {
      return { ok: true, i: mein[0].i, karte: mein[0], bName: b.bName, analysen,
        angeboten: namen.map((x) => x.text) };
    }
  }
  const warum = await warumNichts(page);
  return { ok: false, analysen, angeboten: namen.map((x) => x.text), warum, unberuehrt: reihenfolge.length,
    grund: `aucune des ${reihenfolge.length} Baustelle(s) VIERGES du ${tagVon(g)} ne produit une proposition CONFIRMABLE `
      + `(sur ${namen.length} offertes ; les autres portent deja des propositions et ne seront pas recalculees)`
      + (warum.vide ? ` : l ecran dit « ${KUERZEN(warum.vide, 160)} »` : "")
      + (warum.panel ? ` ; non proposes : « ${KUERZEN(warum.panel, 300)} »` : "") };
}

/** Le prochain numero de serie de ma marque : on compte les cartes du jour qui
 *  la portent deja (celles des laufs precedents comprises). */
async function naechsteMarke(page, marke) {
  const alle = (await kartenLesen(page, "✓")) || [];
  return `${marke} #${alle.filter((k) => k.texte.includes(marke)).length + 1}`;
}

// ------------------------------------------------------------
//  TERMINER MON PROPRE EQUIPAGE. Le seul objet que ce lot defait, et il l a
//  fabrique lui meme. La porte est celle de l application (⏹), le motif le
//  dit, et la ligne reste au Verlauf : on n efface rien.
// ------------------------------------------------------------
async function meinenBeenden(page, o, g, punkt) {
  const klick = await karteKnopf(page, punkt, "⏹");
  if (!klick.ok) return { ok: false, grund: `impossible de terminer mon propre equipage : ${klick.grund}`, klick };
  const box = await boxAntworten(page, `BE-FG1 : equipage fabrique par la recette BE, termine pour rejouer la fonction. Aucun equipage de la campagne n est touche.`,
    { spur: SPUR(g, "vorlauf") });
  if (!box.ok) return { ok: false, grund: `la boite de ⏹ n a pas ete remplie : ${box.grund}`, klick, box };
  const w = await wirkungAbwarten(page, punkt, (k) => istGrau(k), { sekunden: 45 });
  return { ok: w.ok, klick, box, toasts: w.toasts, dauer_s: w.dauer_s,
    grund: w.ok ? "" : "la puce de mon equipage n est pas passee au gris apres ⏹" };
}

/** Ramene MA carte a « Bestätigt » par ses propres portes. Les trois chemins
 *  sont ceux de l ecran : ↺ depuis « Änderung erforderlich » et « Beendet »,
 *  et ⏹ puis ↺ depuis « Problem » (l ecran n offre rien d autre sur Problem,
 *  FgVorschlaege.jsx l.444 et l.527). */
async function aufBestaetigtBringen(page, o, g, punkt) {
  const schritte = [];
  for (let tour = 0; tour < 4; tour++) {
    const k = await meineKarte(page, punkt);
    if (!k) return { ok: false, schritte, grund: `ma carte « ${punkt} » a disparu de la section « ✓ »` };
    if (istGruen(k)) return { ok: true, schritte, karte: k };
    if (istRot(k) && !k.warnzeilen.some((z) => z.startsWith("✗"))) {
      const b = await karteKnopf(page, punkt, "⏹");
      if (!b.ok) return { ok: false, schritte, grund: `carte en « Problem » et aucun ⏹ pour la fermer : ${b.grund}` };
      const box = await boxAntworten(page, "BE-FG1 : fermeture du Problem pose par la recette, pour revenir a l etat de depart.",
        { spur: SPUR(g, "vorlauf") });
      schritte.push({ geste: "⏹", ok: box.ok, grund: box.grund || "" });
      if (!box.ok) return { ok: false, schritte, grund: box.grund };
      await wirkungAbwarten(page, punkt, (x) => istGrau(x), { sekunden: 40 });
      continue;
    }
    const b = await karteKnopf(page, punkt, "↺");
    if (!b.ok) return { ok: false, schritte, grund: `aucune remise en service offerte sur ma carte : ${b.grund}` };
    const box = await boxAntworten(page, "BE-FG1 : remise en service de l equipage fabrique par la recette (les regles 9/10 sont rejouees).",
      { spur: SPUR(g, "vorlauf") });
    schritte.push({ geste: "↺", ok: box.ok, grund: box.grund || "" });
    if (!box.ok) return { ok: false, schritte, grund: box.grund };
    const w = await wirkungAbwarten(page, punkt, (x) => istGruen(x), { sekunden: 45 });
    if (w.ok) return { ok: true, schritte, karte: w.karte };
    const err = fehlerToast(w.toasts);
    if (err) return { ok: false, schritte, grund: `la remise en service est refusee : « ${err.text} »` };
  }
  return { ok: false, schritte, grund: "ma carte n est pas revenue a « Bestätigt » en quatre tours" };
}

// ------------------------------------------------------------
//  MON EQUIPAGE, POSE S IL MANQUE. Precondition de cinq ancres.
// ------------------------------------------------------------
async function fgAnlegen(page, o, g) {
  const punkt = await naechsteMarke(page, MARKE(g));
  const frisch = await frischerVorschlag(page, o, g);
  if (!frisch.ok) return { ok: false, grund: frisch.grund, analysen: frisch.analysen, angeboten: frisch.angeboten };
  const b = await vorschlagBestaetigen(page, frisch.i, { treffpunkt: punkt,
    beweis: { name: frisch.bName, treffpunkt: punkt } });
  if (!b.ok) return { ok: false, grund: `la confirmation ne s ouvre pas : ${b.grund}`, bestaetigung: b, punkt };
  if (b.formular === false || !b.bestaetigt) {
    return { ok: false, grund: b.grund || "le formulaire Treffpunkt ne se remplit pas", bestaetigung: b, punkt };
  }
  const err = fehlerToast(b.toasts);
  if (err) return { ok: false, grund: `l application refuse la confirmation : « ${err.text} »`, bestaetigung: b, punkt };
  const w = await wirkungAbwarten(page, punkt, (k) => istGruen(k), { sekunden: 60 });
  if (!w.ok) {
    return { ok: false, punkt, bestaetigung: b, toasts: w.toasts,
      grund: `l equipage confirme au Treffpunkt « ${punkt} » ne parait pas en vert dans la section « ✓ » (${w.dauer_s} s)` };
  }
  return { ok: true, karte: w.karte, punkt, baustelle: frisch.bName, bestaetigung: b, toasts: w.toasts,
    wie: `equipage fabrique sur ${frisch.bName} par l analyse, puis confirme au Treffpunkt « ${punkt} »` };
}

/** MA carte, presente et verte. Rend aussi `punkt`, la marque exacte de CETTE
 *  carte : tous les gestes suivants ne visent qu elle. */
async function fgSichern(page, o, g) {
  const auf = await zumTag(page, o, g, "🎯");
  if (!auf.ok) return { ok: false, grund: auf.grund };
  const marke = MARKE(g);
  let k = await meineKarte(page, marke);
  if (k && !istGruen(k) && !istGrau(k)) {
    const punkt = marktePunkt(k, marke) || marke;
    const hoch = await aufBestaetigtBringen(page, o, g, punkt);
    if (hoch.ok) return { ok: true, karte: hoch.karte, punkt, wie: "carte de la recette ramenee a « Bestätigt »", schritte: hoch.schritte };
    k = await meineKarte(page, marke);
  }
  if (k && istGrau(k)) {
    //  Une carte grise est un equipage que la recette a termine : on le
    //  remet en service plutot que d en fabriquer un de plus.
    const punkt = marktePunkt(k, marke) || marke;
    const hoch = await aufBestaetigtBringen(page, o, g, punkt);
    if (hoch.ok) return { ok: true, karte: hoch.karte, punkt, wie: "equipage termine par un lauf precedent, remis en service", schritte: hoch.schritte };
  }
  if (k && istGruen(k)) {
    return { ok: true, karte: k, punkt: marktePunkt(k, marke) || marke, wie: "equipage de la recette deja en place" };
  }
  const neu = await fgAnlegen(page, o, g);
  if (!neu.ok) {
    return { ok: false, grund: `mon equipage manque et ne peut pas etre fabrique : ${neu.grund}`,
      analysen: neu.analysen, angeboten: neu.angeboten, bestaetigung: neu.bestaetigung };
  }
  return { ok: true, karte: neu.karte, punkt: neu.punkt, wie: neu.wie, baustelle: neu.baustelle };
}

// ------------------------------------------------------------
//  LE REFUS D UNE PROPOSITION : servi par fg-ablehnen ET par
//  fg-ablehnung-aufheben, qui a besoin d un refus pour avoir quelque chose a
//  lever. Le Vorschlag refuse est TOUJOURS celui que l analyse vient de
//  calculer dans la meme seconde.
// ------------------------------------------------------------
const ablehnenKlick = (page, i) => page.evaluate((idx) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🎯");
  const c = sec && [...sec.querySelectorAll(".uk-karte")][idx];
  if (!c) return { ok: false, grund: `aucune proposition n° ${idx + 1} dans la section « 🎯 »` };
  //  Sur une proposition NON ouverte en confirmation, la rangee ne porte que
  //  deux boutons : `.btn-dark` (✓ Bestätigen) et `.btn-ghost` (✗ Ablehnen).
  //  On vise la classe, jamais le mot.
  const b = c.querySelector(".uk-akt button.btn-ghost");
  const alle = [...c.querySelectorAll(".uk-akt button")].map((x) => ({ text: n(x.innerText), klasse: String(x.className || ""), aus: !!x.disabled }));
  if (!b) return { ok: false, grund: "la proposition n offre pas de bouton de refus (`.uk-akt button.btn-ghost`)", knoepfe: alle };
  if (b.disabled) return { ok: false, grund: `le bouton de refus est desactive (${n(b.getAttribute("title")) || "sans titre"})`, knoepfe: alle };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  const r = b.getBoundingClientRect();
  b.click();
  return { ok: true, gewaehlt: n(b.innerText), knoepfe: alle,
    sichtbar: r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < (window.innerHeight || 0),
    karte: n((c.querySelector(".uk-name") || {}).innerText) };
}, i);

/** Pose un refus sur une proposition fraiche et le RELIT. `marke` est le
 *  motif complet : c est lui que l ecran redonne (« ✗ Grund der Ablehnung: »)
 *  et c est par lui que la carte se retrouve. */
async function ablehnungPosten(page, o, g) {
  const marke = ABL_MARKE(g);
  const serie = await naechsteMarke(page, marke);
  const frisch = await frischerVorschlag(page, o, g);
  if (!frisch.ok) return { ok: false, grund: frisch.grund, analysen: frisch.analysen, angeboten: frisch.angeboten };
  const vorher = (await kartenLesen(page, "🎯")) || [];
  const zielKarte = vorher.find((v) => v.i === frisch.i) || frisch.karte;
  const klick = await ablehnenKlick(page, frisch.i);
  if (!klick.ok) return { ok: false, grund: klick.grund, klick, punkt: serie };
  const grundText = `${serie} : refus pose par la recette BE sur une proposition qu elle vient de calculer.`;
  const box = await boxAntworten(page, grundText, { spur: SPUR(g, "fg-ablehnen") });
  if (!box.ok) return { ok: false, grund: `la boite du motif de refus n a pas ete remplie : ${box.grund}`, klick, box, punkt: serie };
  const w = await wirkungAbwarten(page, serie, (k) => istRot(k), { sekunden: 45 });
  if (!w.ok) {
    const err = fehlerToast(w.toasts);
    return { ok: false, punkt: serie, klick, box, toasts: w.toasts,
      grund: err ? `l application refuse le refus : « ${err.text} »`
        : `aucune carte rouge portant « ${serie} » dans la section « ✓ » apres ${w.dauer_s} s` };
  }
  const nachher = (await kartenLesen(page, "🎯")) || [];
  return { ok: true, punkt: serie, grundText, karte: w.karte, klick, box, toasts: w.toasts,
    baustelle: frisch.bName, vorschlag_vorher: zielKarte ? KUERZEN(zielKarte.texte, 300) : null,
    vorschlaege_vorher: vorher.length, vorschlaege_nachher: nachher.length,
    vorschlag_weg: !nachher.some((v) => zielKarte && v.texte === zielKarte.texte) };
}

// ============================================================
//  LA TABLE DES GESTES. L ordre est celui des pages du document (S142 a
//  S145), et c est aussi celui dans lequel be-lauf les joue.
// ============================================================
export const GESTE = {

  // ----------------------------------------------------------
  //  S142 · Vorschläge › Analyse aktualisieren.
  //  Fiche : le bouton « Analyse aktualisieren », fgAnalyse qui croise le plan
  //  du jour, les points de depart, les permis et la flotte, puis
  //  fgVorschlagRepository.speichern qui REMPLACE les Vorschläge du jour x
  //  chantier. Bord : « un chantier sans besoin ne produit rien ».
  //
  //  LE CHANTIER EST VIERGE, OU IL N Y A PAS DE GESTE. Le recalcul REMPLACE
  //  (repository.js l.520-556) et un calcul sans resultat ecrit la liste vide,
  //  qui nettoie. La fonction ne se joue donc que sur un chantier dont AUCUNE
  //  proposition n est a l ecran ; sinon elle rend BLOCKED en nommant ce qui
  //  manque. L ancien repli `|| namen[0]` visait, lui, un chantier dont les
  //  propositions etaient a l ecran : il pouvait effacer la campagne.
  //
  //  CE QUI PROUVE QUE LE CALCUL A EU LIEU — et chacune des trois preuves ne
  //  POUVAIT PAS etre vraie avant le geste :
  //   ① des propositions NEUVES a l ecran (le chantier etant vierge, TOUTE
  //      proposition qui le nomme est neuve), et qui SURVIVENT au rechargement
  //      (c est le magasin, pas la memoire de React) ;
  //   ② le panneau « Nicht vorgeschlagen, et pourquoi » : il vit dans l etat
  //      `letzteAnalyse` (FgVorschlaege.jsx l.343), donc il n existe QUE si
  //      une analyse a tourne dans CETTE page ;
  //   ③ le message de l application releve PENDANT le calcul.
  //
  //  17.09.2026 — POURQUOI CE N EST PLUS « a defaut ». La branche des
  //  propositions se contentait de les RELIRE apres rechargement, en
  //  s excusant par « identifiants deterministes : un plan inchange redonne
  //  les memes lignes ». Une analyse dont l ecriture n est jamais partie
  //  rendait alors PASS, portee par des lignes que la campagne avait posees,
  //  et ② et ③ n etaient consultes que dans la branche ou il n y a AUCUNE
  //  proposition. Desormais il faut AU MOINS UNE preuve fraiche, quelle que
  //  soit la branche, et le verdict DIT laquelle l a porte.
  // ----------------------------------------------------------
  "fg-analyse": async (page, o, g) => {
    const auf = await zumTag(page, o, g, "🎯");
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };
    const angeboten = await baustellenAngeboten(page);
    const lu = { tag: tagVon(g), baustellen_angeboten: angeboten.map((x) => x.text) };
    if (!angeboten.length) {
      const warum = await warumNichts(page);
      return { statut: "BLOCKED", lu: { ...lu, warum },
        grund: `le selecteur de chantier n offre rien le ${tagVon(g)} : aucune Baustelle ne reunit deux hommes ce jour la `
          + "(baustellenMitBedarf). Sans chantier choisi le bouton d analyse reste ferme (S38) : la fonction n a pas d objet, "
          + "et la precondition est le PLAN du jour, pose par l Einsatzleitung." };
    }
    const namen = angeboten.map((x) => N(x.text.replace(/\s*\(\d+\s*👷\)\s*$/, "")));
    const vorher = (await kartenLesen(page, "🎯")) || [];
    const panelVorher = await warumNichts(page);
    //  UN CHANTIER VIERGE, OU RIEN. Le recalcul remplace ; il n y a pas de
    //  repli qui vaille les propositions du monde.
    const bName = namen.find((n2) => !vorher.some((v) => v.name.includes(n2)));
    lu.vorschlaege_vorher = vorher.map((v) => v.name);
    lu.panel_vorher = !!panelVorher.panel;
    if (!bName) {
      return { statut: "BLOCKED", lu,
        grund: `aucune des ${namen.length} Baustelle(s) offertes le ${tagVon(g)} n est vierge de propositions `
          + `(${vorher.length} proposition(s) a l ecran). L analyse REMPLACE les Vorschläge du couple jour × chantier `
          + "(fgVorschlagRepository.speichern, repository.js l.520-556) et une analyse sans resultat ecrit la liste "
          + "vide, qui nettoie : la jouer ici effacerait des lignes que la recette n a pas posees. Ce qui manque : "
          + "un chantier du jour sans Vorschlag, ou un jour neuf." };
    }
    lu.baustelle = bName;
    lu.unberuehrt = true;

    const an = await analysieren(page, bName);
    lu.analyse = { lauf: an.lauf, fertig: an.fertig !== false, gesehen: !!an.gesehen, grund: an.grund || "" };
    lu.toasts = await toastsSammeln(page, 2500);
    if (!an.gewaehlt) {
      return { statut: "BLOCKED", lu, grund: `le selecteur refuse « ${bName} » : ${an.grund || "option absente"}` };
    }
    if (!an.lauf) {
      return { statut: "BLOCKED", lu, grund: `le bouton « 🔄 Analyse aktualisieren » n a pas pu etre actionne : ${an.grund || "cause inconnue"}` };
    }
    if (an.fertig === false) {
      return { statut: "FAIL", lu, grund: `l analyse du ${tagVon(g)} sur ${bName} tournait encore au bout du delai : ${an.grund || ""}` };
    }

    const nachher = (await kartenLesen(page, "🎯")) || [];
    const panelNachher = await warumNichts(page);
    const meine = nachher.filter((v) => v.name.includes(bName));
    const neu = meine.filter((v) => !vorher.some((w) => w.name === v.name && w.texte === v.texte));
    lu.vorschlaege_nachher = nachher.map((v) => v.name);
    lu.vorschlaege_des_chantiers = meine.map((v) => KUERZEN(v.texte, 220));
    lu.neu_erschienen = neu.length;
    lu.panel_nachher = panelNachher.panel ? KUERZEN(panelNachher.panel, 500) : null;
    lu.leer_text = panelNachher.vide ? KUERZEN(panelNachher.vide, 200) : null;

    //  LES PREUVES FRAICHES : celles qui ne POUVAIENT PAS etre vraies avant
    //  le clic. Aucune d elles ne se deduit d une lecture qui etait deja
    //  vraie, et le verdict nomme celles qui ont porte.
    const frisch = [];
    if (neu.length) frisch.push(`${neu.length} proposition(s) neuve(s) sur un chantier qui n en portait aucune`);
    if (!panelVorher.panel && panelNachher.panel) {
      frisch.push("le panneau « Nicht vorgeschlagen » a paru : il vit dans l etat `letzteAnalyse` (FgVorschlaege.jsx l.343), "
        + "donc le calcul a tourne dans CETTE page");
    }
    const antwort = (lu.toasts || []).find((t) => t.typ !== "err");
    if (antwort) frisch.push(`l application a repondu pendant le calcul : « ${KUERZEN(antwort.text, 160)} »`);
    lu.frische_beweise = frisch;
    const err = fehlerToast(lu.toasts);

    //  Le magasin, pas la memoire : on recharge et on relit.
    if (meine.length) {
      const rl = await neuLaden(page, o, g, "🎯");
      lu.rechargement = { ok: rl.ok, grund: rl.grund || "", schreibungen: rl.schreibungen };
      if (rl.ok) {
        const nachLaden = ((await kartenLesen(page, "🎯")) || []).filter((v) => v.name.includes(bName));
        lu.nach_neuladen = nachLaden.map((v) => KUERZEN(v.texte, 220));
        lu.im_speicher = nachLaden.length;
        if (!nachLaden.length) {
          return { statut: "FAIL", lu,
            grund: `les ${meine.length} proposition(s) calculees pour ${bName} ne survivent pas au rechargement : `
              + "fgVorschlagRepository.speichern n a rien garde" };
        }
        if (!frisch.length) {
          return { statut: "FAIL", lu,
            grund: `${nachLaden.length} proposition(s) sont relues apres rechargement, mais AUCUNE preuve ne dit que `
              + `le calcul du ${tagVon(g)} sur ${bName} a eu lieu maintenant : aucune ligne neuve sur un chantier qui `
              + "n en portait pourtant aucune, aucun panneau « Nicht vorgeschlagen », aucun message. Une analyse dont "
              + "l ecriture n est jamais partie rendrait exactement cet ecran." };
        }
        return { statut: "PASS", lu: { ...lu,
          beweis: `${frisch.join(" ; ")} — et ${nachLaden.length} proposition(s) relue(s) apres rechargement` } };
      }
      if (!frisch.length) {
        return { statut: "BLOCKED", lu,
          grund: `${meine.length} proposition(s) a l ecran, mais aucune preuve fraiche que le calcul vient d avoir lieu, `
            + `et le rechargement n a pas pu etre fait (${rl.grund}) : rien ne distingue une ecriture partie d un ecran heritee` };
      }
      return { statut: "BLOCKED", lu,
        grund: `${frisch.join(" ; ")}, mais le rechargement n a pas pu etre fait (${rl.grund}) : le magasin n a pas ete interroge` };
    }
    if (frisch.length) {
      return { statut: "PASS", lu: { ...lu,
        beweis: `aucune proposition possible sur ${bName} ce jour la, et ${frisch.join(" ; ")}` } };
    }
    if (err) return { statut: "FAIL", lu, grund: `l analyse rend une erreur : « ${err.text} »` };
    return { statut: "FAIL", lu,
      grund: `l analyse du ${tagVon(g)} sur ${bName} est allee au bout et l ecran ne montre RIEN : `
        + "ni proposition, ni panneau « Nicht vorgeschlagen », ni message" };
  },

  // ----------------------------------------------------------
  //  S143 · Vorschläge › ✓ Bestätigen.
  //  Fiche : mini formulaire Treffpunkt + heure, commande
  //  fahrgemeinschaftBestaetigen, refus si Simulation (§4), si le vehicule ne
  //  peut pas rouler, si le Vorschlag est perime, si collision (regles 9/10).
  //  Le Vorschlag source quitte la file, la FG parait « Bestätigt », et §12 :
  //  la carte ne transporte plus QUE le Treffpunkt.
  //
  //  Le Treffpunkt pose est la MARQUE de la recette : c est lui qui fait que
  //  les six fonctions suivantes ne toucheront jamais un equipage du monde.
  // ----------------------------------------------------------
  "fg-bestaetigen": async (page, o, g) => {
    const auf = await zumTag(page, o, g, "🎯");
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };
    const lu = { tag: tagVon(g) };
    let frisch = await frischerVorschlag(page, o, g);
    lu.analysen = frisch.analysen;
    lu.baustellen_angeboten = frisch.angeboten;

    //  REJEU : mon propre equipage du lauf precedent tient encore ses hommes,
    //  et l analyse ne peut plus les reproposer. On le termine, c est MON
    //  objet, reconnu a MA marque, ferme par la porte de l application.
    if (!frisch.ok) {
      const alt = await meineKarte(page, MARKE(g));
      if (alt && istGruen(alt)) {
        const punkt = marktePunkt(alt, MARKE(g)) || MARKE(g);
        const beendet = await meinenBeenden(page, o, g, punkt);
        lu.vorlauf = { geste: "⏹ sur mon propre equipage", punkt, ...beendet };
        if (beendet.ok) {
          frisch = await frischerVorschlag(page, o, g);
          lu.analysen = [...(lu.analysen || []), ...(frisch.analysen || [])];
        }
      }
    }
    if (!frisch.ok) {
      return { statut: "BLOCKED", lu: { ...lu, warum: frisch.warum || null },
        grund: `rien a confirmer : ${frisch.grund}. La recette ne reprend JAMAIS une proposition qu elle n a pas calculee elle meme `
          + "dans la seconde, et elle ne defait aucun equipage du monde pour se fabriquer une precondition." };
    }

    const punkt = await naechsteMarke(page, MARKE(g));
    lu.baustelle = frisch.bName;
    lu.treffpunkt = punkt;
    lu.vorschlag = KUERZEN(frisch.karte.texte, 400);
    const b = await vorschlagBestaetigen(page, frisch.i, { treffpunkt: punkt,
      beweis: { name: frisch.bName, treffpunkt: punkt } });
    lu.formular = b.felder || null;
    lu.klick = (b.klick || []).join(" > ");
    lu.toasts = b.toasts || [];
    if (!b.ok) return { statut: "BLOCKED", lu, grund: `le formulaire de confirmation ne s ouvre pas : ${b.grund}` };
    if (b.formular === false) return { statut: "FAIL", lu, grund: b.grund };
    if (!b.bestaetigt) return { statut: "FAIL", lu, grund: b.grund || "le bouton de validation du formulaire est absent ou inactif" };
    const err = fehlerToast(b.toasts);
    if (err) {
      const bord = /Simulation|unbestätigte|Nicht mehr aktuell|Schon in einer|Werkstatt|stillgelegt|TÜV|Führerschein/i.test(err.text);
      return { statut: "BLOCKED", lu,
        grund: `${bord ? "l application refuse la confirmation par une de ses regles" : "l application refuse la confirmation"} : « ${err.text} »` };
    }
    if (istKollision(b.toasts)) {
      return { statut: "BLOCKED", lu, grund: "collision d ecriture (REZEPTE §6.4) : un autre ecrivain tenait la meme clef, le geste se rejoue" };
    }
    if (!(b.klick || []).includes("react:onClick")) {
      return { statut: "FAIL", lu, grund: `le clic de validation n a pas atteint le gestionnaire de l application (clic : ${lu.klick || "aucune trace"})` };
    }

    const w = await wirkungAbwarten(page, punkt, (k) => istGruen(k), { sekunden: 60 });
    lu.dauer_s = w.dauer_s;
    lu.toasts = w.toasts;
    if (!w.ok) {
      return { statut: "FAIL", lu, grund: `aucune carte verte portant « ${punkt} » dans la section « ✓ » apres ${w.dauer_s} s` };
    }
    //  Le magasin, pas la memoire.
    const rl = await neuLaden(page, o, g, "🎯");
    lu.rechargement = { ok: rl.ok, grund: rl.grund || "", schreibungen: rl.schreibungen };
    const nach = rl.ok ? await meineKarte(page, punkt) : null;
    if (!nach) {
      return { statut: rl.ok ? "FAIL" : "BLOCKED", lu,
        grund: rl.ok ? `apres rechargement, aucune Fahrgemeinschaft ne porte « ${punkt} » : l ecriture n a pas tenu`
          : `l ecran n a pas ete ratteint apres le rechargement (${rl.grund}) : le fait pose n a pas pu etre relu` };
    }
    lu.nach_neuladen = { status: statusChip(nach), personen: personenVon(nach),
      treffpunkt: treffpunktVon(nach), fahrer: fahrerVon(nach), fakten: nach.fakten };
    if (!istGruen(nach)) {
      return { statut: "FAIL", lu, grund: `la carte est relue mais sa puce de statut n est pas verte (« ${statusChip(nach).text} »)` };
    }
    if (!(nach.fakten || []).some((f) => f.startsWith("📍") && f.includes(punkt))) {
      return { statut: "FAIL", lu, grund: `la carte relue ne redit pas « 📍 Treffpunkt: ${punkt} »` };
    }
    if (personenVon(nach) < 2) {
      return { statut: "FAIL", lu, grund: `la carte relue ne porte que ${personenVon(nach)} personne(s) : un covoiturage en compte au moins deux` };
    }
    return { statut: "PASS", lu: { ...lu,
      beweis: `equipage confirme sur ${frisch.bName}, relu vert apres rechargement avec son Treffpunkt et ses ${personenVon(nach)} personnes` } };
  },

  // ----------------------------------------------------------
  //  S143 · Vorschläge › ✗ Ablehnen.
  //  Fiche : boite frage() « Grund der Ablehnung? (Pflicht) », commande
  //  fahrgemeinschaftAblehnen, statut « Abgelehnt », le Vorschlag source
  //  quitte la file, trace « Abgelehnt », cloche aux deux profils.
  //
  //  LE VORSCHLAG REFUSE EST CELUI QUE LA RECETTE VIENT DE CALCULER. Refuser
  //  une proposition trouvee a l ecran reviendrait a trancher pour la
  //  campagne : on ne le fait pas.
  // ----------------------------------------------------------
  "fg-ablehnen": async (page, o, g) => {
    const auf = await zumTag(page, o, g, "🎯");
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };
    const lu = { tag: tagVon(g) };
    let r = await ablehnungPosten(page, o, g);
    if (!r.ok && !r.klick) {
      //  Aucune proposition fraiche : si c est MON equipage qui tient les
      //  hommes, on le termine (objet de la recette) et on recommence.
      const alt = await meineKarte(page, MARKE(g));
      if (alt && istGruen(alt)) {
        const punkt = marktePunkt(alt, MARKE(g)) || MARKE(g);
        const beendet = await meinenBeenden(page, o, g, punkt);
        lu.vorlauf = { geste: "⏹ sur mon propre equipage", punkt, ...beendet };
        if (beendet.ok) r = await ablehnungPosten(page, o, g);
      }
    }
    lu.analysen = r.analysen || null;
    lu.baustellen_angeboten = r.angeboten || null;
    lu.punkt = r.punkt || null;
    lu.klick = r.klick || null;
    lu.box = r.box ? { titel: r.box.box && r.box.box.titel, label: r.box.box && r.box.box.label, ok: r.box.ok } : null;
    lu.toasts = r.toasts || null;
    if (!r.ok) {
      if (!r.klick) {
        return { statut: "BLOCKED", lu,
          grund: `rien a refuser : ${r.grund}. La recette ne refuse QUE des propositions qu elle vient de calculer elle meme.` };
      }
      const err = fehlerToast(r.toasts);
      return { statut: err ? "BLOCKED" : "FAIL", lu, grund: r.grund };
    }
    lu.vorschlag_vorher = r.vorschlag_vorher;
    lu.vorschlaege = { vorher: r.vorschlaege_vorher, nachher: r.vorschlaege_nachher, quelle_weg: r.vorschlag_weg };
    lu.karte = { status: statusChip(r.karte), warnzeilen: r.karte.warnzeilen, fakten: r.karte.fakten };

    const rl = await neuLaden(page, o, g, "🎯");
    lu.rechargement = { ok: rl.ok, grund: rl.grund || "", schreibungen: rl.schreibungen };
    const nach = rl.ok ? await meineKarte(page, r.punkt) : null;
    if (!nach) {
      return { statut: rl.ok ? "FAIL" : "BLOCKED", lu,
        grund: rl.ok ? `apres rechargement, aucune carte ne porte le motif « ${r.punkt} » : le refus n a pas tenu`
          : `l ecran n a pas ete ratteint apres le rechargement (${rl.grund}) : le refus n a pas pu etre relu` };
    }
    lu.nach_neuladen = { status: statusChip(nach), warnzeilen: nach.warnzeilen };
    if (!istRot(nach)) {
      return { statut: "FAIL", lu, grund: `la carte refusee est relue mais sa puce n est pas rouge (« ${statusChip(nach).text} »)` };
    }
    if (!(nach.warnzeilen || []).some((z) => z.startsWith("✗") && z.includes(r.punkt))) {
      return { statut: "FAIL", lu, grund: `la carte relue ne redit pas le motif du refus (« ✗ … ${r.punkt} »)` };
    }
    if (!r.vorschlag_weg) {
      return { statut: "FAIL", lu, grund: "le refus est ecrit mais la proposition source est restee dans la file des Vorschläge" };
    }
    return { statut: "PASS", lu: { ...lu,
      beweis: `refus pose sur une proposition calculee a l instant sur ${r.baustelle}, relu rouge apres rechargement avec son motif, `
        + "et la proposition source a quitte la file" } };
  },

  // ----------------------------------------------------------
  //  S143 · Vorschläge › ↩ Bestätigung zurücknehmen.
  //  Fiche : boite « Bestätigung zurücknehmen — warum? (Pflicht) », porte
  //  bestaetigungAufheben, statut qui REDESCEND a « Änderung erforderlich »
  //  (jamais « Vorschlag »), participants prevenus. Bords : refus si la FG
  //  n est pas « Bestätigt », refus si le mois est clos.
  //
  //  DEUX ↩ POSSIBLES sur la rangee : on compte, on choisit par l ordre du
  //  document, et on le dit.
  // ----------------------------------------------------------
  "fg-bestaetigung-aufheben": async (page, o, g) => {
    const sicher = await fgSichern(page, o, g);
    if (!sicher.ok) return { statut: "BLOCKED", lu: sicher, grund: sicher.grund };
    const punkt = sicher.punkt;
    const vor = sicher.karte;
    const lu = { tag: tagVon(g), punkt, vorbedingung: sicher.wie,
      vorher: { status: statusChip(vor), durchgefuehrt: istDurchgefuehrt(vor), knoepfe: vor.knoepfe.map((x) => x.text) } };
    const rueckKnoepfe = vor.knoepfe.filter((x) => x.text.startsWith("↩"));
    const erwartet = istDurchgefuehrt(vor) ? 2 : 1;
    lu.rueck_knoepfe = rueckKnoepfe.map((x) => x.text);
    if (rueckKnoepfe.length !== erwartet) {
      return { statut: "BLOCKED", lu,
        grund: `la carte offre ${rueckKnoepfe.length} bouton(s) « ↩ » alors que son etat en annonce ${erwartet} `
          + `(durchgeführt: ${istDurchgefuehrt(vor)}) : impossible de designer « Bestätigung zurücknehmen » sans lire un libelle traduit` };
    }
    const nth = istDurchgefuehrt(vor) ? 1 : 0;
    const klick = await karteKnopf(page, punkt, "↩", nth);
    lu.klick = klick;
    if (!klick.ok) return { statut: "BLOCKED", lu, grund: klick.grund };
    if (klick.sichtbar === false) return { statut: "FAIL", lu, grund: "le bouton « ↩ » a ete clique hors cadre : un clic hors ecran reste vert" };
    const motif = `BE-FG1 : reprise de la confirmation posee par la recette BE sur son propre equipage (${punkt}).`;
    const box = await boxAntworten(page, motif, { spur: SPUR(g, "fg-bestaetigung-aufheben") });
    lu.box = box.box || null;
    if (!box.ok) return { statut: "BLOCKED", lu, grund: `la boite du motif n a pas ete remplie : ${box.grund}` };
    const w = await wirkungAbwarten(page, punkt, (k) => istBernstein(k), { sekunden: 45 });
    lu.dauer_s = w.dauer_s;
    lu.toasts = w.toasts;
    if (!w.ok) {
      const err = fehlerToast(w.toasts);
      if (err && istMonatSperre(w.toasts)) {
        return { statut: "BLOCKED", lu, grund: `le mois du ${tagVon(g)} est clos : « ${err.text} » (Monatssperre, bord de la fiche)` };
      }
      return { statut: "FAIL", lu,
        grund: err ? `l application refuse la reprise : « ${err.text} »`
          : `la puce de mon equipage n est pas passee a l ambre (« Änderung erforderlich ») apres ${w.dauer_s} s` };
    }
    lu.nachher = { status: statusChip(w.karte), warnzeilen: w.karte.warnzeilen, knoepfe: w.karte.knoepfe.map((x) => x.text) };
    const motivGelesen = (w.karte.warnzeilen || []).some((z) => z.includes(motif));
    lu.motiv_gelesen = motivGelesen;

    const rl = await neuLaden(page, o, g, "🎯");
    lu.rechargement = { ok: rl.ok, grund: rl.grund || "", schreibungen: rl.schreibungen };
    const nach = rl.ok ? await meineKarte(page, punkt) : null;
    if (!nach) {
      return { statut: rl.ok ? "FAIL" : "BLOCKED", lu,
        grund: rl.ok ? `apres rechargement, ma carte « ${punkt} » a disparu` : `ecran non ratteint : ${rl.grund}` };
    }
    lu.nach_neuladen = { status: statusChip(nach), warnzeilen: nach.warnzeilen };
    const bernsteinNach = istBernstein(nach);

    //  REMISE EN ETAT DE MON PROPRE OBJET : la carte revient a « Bestätigt »
    //  par la porte ↺ de l ecran, pour que le rejeu retrouve sa precondition.
    const zurueck = await aufBestaetigtBringen(page, o, g, punkt);
    lu.wiederhergestellt = { ok: zurueck.ok, grund: zurueck.grund || "", schritte: zurueck.schritte };

    if (!bernsteinNach) {
      return { statut: "FAIL", lu, grund: `apres rechargement la puce n est pas ambre (« ${statusChip(nach).text} ») : la reprise n a pas tenu` };
    }
    if (!motivGelesen && !(nach.warnzeilen || []).some((z) => z.includes(motif))) {
      return { statut: "FAIL", lu, grund: "la carte ne redit pas le motif de la reprise (ligne « ↩ Bestätigung zurückgenommen: … »)" };
    }
    return { statut: "PASS", lu: { ...lu,
      beweis: "la puce est passee de vert a ambre (« Änderung erforderlich »), la carte redit le motif, et le fait survit au rechargement" } };
  },

  // ----------------------------------------------------------
  //  S144 · Vorschläge › ↩ Ablehnung aufheben.
  //  Fiche : boite « Ablehnung aufheben — warum? (Pflicht) », porte
  //  ablehnungAufheben, qui REJOUE pruefeKollision avant d ecrire
  //  « Bestätigt ». Bords : refus si collision, refus si la FG n est pas
  //  « Abgelehnt », refus si mois clos.
  //
  //  Le refus a lever est CELUI QUE LA RECETTE POSE ELLE MEME : jamais un
  //  refus trouve dans le monde, qui appartient a une decision humaine.
  //
  //  ============================================================
  //  17.09.2026 — LA MARQUE QUE LE GESTE EFFACE, ET L EQUIPAGE ORPHELIN.
  //
  //  ① LE FAUX ROUGE. La relecture visait `punkt`, la marque « BE-FG1-ABL
  //  <jour> #<n> », qui n est a l ecran que dans la ligne « ✗ Grund der
  //  Ablehnung » — et `ablehnungAufheben` met `ablehnGrund` a `null`
  //  (repository.js l.799). Des que la levee REUSSISSAIT, la carte perdait la
  //  marque, `meineKarte` rendait null, la boucle epuisait ses 45 s et la
  //  fonction sortait FAIL en disant « la puce n est pas passee au vert » —
  //  alors que l ecran faisait exactement ce que la fiche annonce. La
  //  relecture s ancre desormais sur la SIGNATURE relevee AVANT le geste
  //  (chantier, conducteur, heure, nombre de personnes), qui ne bouge pas
  //  quand le statut change ; la disparition de la ligne « ✗ » est verifiee
  //  SEPAREMENT, comme un second effet, et non comme le moyen de retrouver
  //  la carte.
  //
  //  ② L EQUIPAGE ORPHELIN. Une fois le refus leve, la FG est « Bestätigt » :
  //  elle TIENT des hommes de la campagne (`unterwegsFahrten`,
  //  FahrgemeinschaftBereich.jsx l.124-131, ne compte que les FG
  //  « Bestätigt »), et elle n a plus aucune marque de la recette. Le menage
  //  du lauf suivant la cherchait par cette marque : il ne la trouvait
  //  jamais, et chaque lauf en laissait une de plus. La recette ferme donc
  //  SON equipage a la fin du geste, par le ⏹ de l application et avec son
  //  motif, pendant qu elle sait encore le designer — la ligne reste au
  //  Verlauf, rien n est efface, et les hommes de la campagne sont rendus.
  //  ============================================================
  "fg-ablehnung-aufheben": async (page, o, g) => {
    const auf = await zumTag(page, o, g, "🎯");
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };
    const lu = { tag: tagVon(g) };
    const marke = ABL_MARKE(g);
    let karte = null, punkt = null;
    const meine = await meineKarten(page, marke);
    const abgelehnt = meine.find((k) => istRot(k) && (k.warnzeilen || []).some((z) => z.startsWith("✗")));
    if (abgelehnt) {
      karte = abgelehnt;
      punkt = marktePunkt(abgelehnt, marke) || marke;
      lu.vorbedingung = "refus pose par un lauf precedent de cette recette, retrouve a sa marque";
    } else {
      const r = await ablehnungPosten(page, o, g);
      lu.fabrication = { ok: r.ok, grund: r.grund || "", baustelle: r.baustelle || null, analysen: r.analysen || null };
      if (!r.ok) {
        return { statut: "BLOCKED", lu,
          grund: `aucun refus de la recette a lever, et impossible d en poser un : ${r.grund}. `
            + "La recette ne leve JAMAIS un refus trouve dans le monde : c est une decision humaine de la campagne." };
      }
      karte = r.karte;
      punkt = r.punkt;
      lu.vorbedingung = `refus pose par la recette a l instant sur ${r.baustelle}`;
    }
    lu.punkt = punkt;
    lu.vorher = { status: statusChip(karte), warnzeilen: karte.warnzeilen, knoepfe: karte.knoepfe.map((x) => x.text) };

    //  LA SIGNATURE, RELEVEE AVANT LE GESTE. Elle doit designer UNE carte et
    //  une seule : sinon la mesure d apres ne prouverait rien, et le ⏹ de la
    //  fin tomberait peut-etre sur un equipage du monde.
    const alleVorher = (await kartenLesen(page, "✓")) || [];
    const signatur = signaturVon(karte);
    lu.signatur = signatur;
    if (!signaturEindeutig(alleVorher, signatur)) {
      const wieviele = alleVorher.filter((k) => signaturVon(k) === signatur).length;
      return { statut: "BLOCKED", lu: { ...lu, signaturen: alleVorher.map(signaturVon) },
        grund: `${wieviele === 0 ? "aucune carte du" : `${wieviele} cartes du`} ${tagVon(g)} ne porte(nt) la signature `
          + `« ${signatur} » de facon unique. La levee efface la marque du refus (ablehnGrund → null, repository.js `
          + "l.799) : sans signature unique, la recette ne pourrait plus retrouver SA carte apres le geste, ni la "
          + "refermer sans risquer un equipage du monde." };
    }

    const rueck = karte.knoepfe.filter((x) => x.text.startsWith("↩"));
    if (rueck.length !== 1) {
      return { statut: "BLOCKED", lu,
        grund: `la carte refusee offre ${rueck.length} bouton(s) « ↩ » au lieu d un seul : impossible de designer `
          + "« Ablehnung aufheben » sans lire un libelle traduit" };
    }
    const klick = await karteKnopfNachSignatur(page, signatur, "↩", 0);
    lu.klick = klick;
    if (!klick.ok) return { statut: "BLOCKED", lu, grund: klick.grund };
    if (klick.sichtbar === false) return { statut: "FAIL", lu, grund: "le bouton « ↩ » a ete clique hors cadre : un clic hors ecran reste vert" };
    const motif = `BE-FG1 : le refus pose par la recette est leve pour jouer la fonction (${punkt}).`;
    const box = await boxAntworten(page, motif, { spur: SPUR(g, "fg-ablehnung-aufheben") });
    lu.box = box.box || null;
    if (!box.ok) return { statut: "BLOCKED", lu, grund: `la boite du motif n a pas ete remplie : ${box.grund}` };
    const w = await wirkungAbwarten(page, nachSignatur(signatur), (k) => istGruen(k), { sekunden: 45 });
    lu.dauer_s = w.dauer_s;
    lu.toasts = w.toasts;
    if (!w.ok) {
      const err = fehlerToast(w.toasts);
      if (err && /Schon in einer bestätigten/i.test(err.text)) {
        return { statut: "BLOCKED", lu,
          grund: `les regles 9/10 refusent la levee : « ${err.text} ». C est le bord que la fiche annonce, et la recette `
            + "ne retire personne d un equipage du monde pour le contourner." };
      }
      if (err && istMonatSperre(w.toasts)) {
        return { statut: "BLOCKED", lu, grund: `le mois du ${tagVon(g)} est clos : « ${err.text} »` };
      }
      //  Rien n est passe au vert : la FG est restee « Abgelehnt », et une FG
      //  refusee ne tient personne. Il n y a rien a refermer.
      return { statut: "FAIL", lu,
        grund: err ? `l application refuse la levee : « ${err.text} »`
          : `la puce du refus leve n est pas passee au vert apres ${w.dauer_s} s` };
    }
    lu.nachher = { status: statusChip(w.karte), warnzeilen: w.karte.warnzeilen };
    lu.ablehnzeile_weg_sofort = !(w.karte.warnzeilen || []).some((z) => z.startsWith("✗"));

    //  A PARTIR D ICI, L EQUIPAGE EST VIVANT ET IL TIENT DES HOMMES : tous
    //  les chemins de sortie passent par `schliessen()`.
    const schliessen = async () => {
      const k = await karteKnopfNachSignatur(page, signatur, "⏹");
      if (!k.ok) return { ok: false, grund: `le ⏹ n a pas pu etre atteint : ${k.grund}` };
      const b = await boxAntworten(page, `BE-FG1 : equipage ne du refus pose puis leve par la recette BE (${punkt}), `
        + "referme aussitot la mesure faite. Aucun equipage de la campagne n est touche.",
      { spur: SPUR(g, "fg-ablehnung-aufheben") });
      if (!b.ok) return { ok: false, grund: `la boite de ⏹ n a pas ete remplie : ${b.grund}` };
      const f = await wirkungAbwarten(page, nachSignatur(signatur), (x) => istGrau(x), { sekunden: 45 });
      return { ok: f.ok, grund: f.ok ? "" : "la puce n est pas passee au gris apres ⏹", toasts: f.toasts };
    };
    const mitSchluss = async (erg) => {
      lu.aufgeraeumt = await schliessen();
      if (lu.aufgeraeumt.ok) return { ...erg, lu };
      //  UN RESIDU SE NOMME. L equipage reste « Bestätigt » dans le monde, il
      //  tient un conducteur et ses passagers de la campagne, et il n a plus
      //  de marque : la seule prise qui reste est sa signature. On la donne.
      return { statut: "FAIL", lu,
        grund: `${erg.grund || erg.beweis || "la fonction a ete jouee"} — MAIS l equipage ne du refus leve n a pas pu etre `
          + `referme (${lu.aufgeraeumt.grund}). Il reste « Bestätigt » le ${tagVon(g)} et tient des hommes de la campagne ; `
          + `il se retrouve par sa signature « ${signatur} » et se ferme par ⏹.` };
    };

    const rl = await neuLaden(page, o, g, "🎯");
    lu.rechargement = { ok: rl.ok, grund: rl.grund || "", schreibungen: rl.schreibungen };
    const nach = rl.ok ? nachSignatur(signatur)((await kartenLesen(page, "✓")) || []) : null;
    if (!nach) {
      return mitSchluss({ statut: rl.ok ? "FAIL" : "BLOCKED",
        grund: rl.ok ? `apres rechargement, aucune carte ne porte la signature « ${signatur} »` : `ecran non ratteint : ${rl.grund}` });
    }
    lu.nach_neuladen = { status: statusChip(nach), warnzeilen: nach.warnzeilen, fakten: nach.fakten };
    if (!istGruen(nach)) {
      return mitSchluss({ statut: "FAIL", grund: `apres rechargement la puce n est pas verte (« ${statusChip(nach).text} ») : la levee n a pas tenu` });
    }
    if ((nach.warnzeilen || []).some((z) => z.startsWith("✗"))) {
      return mitSchluss({ statut: "FAIL", grund: "la carte est verte mais elle porte encore la ligne du refus (« ✗ Grund der Ablehnung »)" });
    }
    lu.beweis = "la puce est passee de rouge a verte, la ligne du refus a disparu, et le fait survit au rechargement";
    return mitSchluss({ statut: "PASS", beweis: lu.beweis });
  },

  // ----------------------------------------------------------
  //  S144 · Vorschläge › 🔁 Fahrer wechseln.
  //  Fiche : deux boites (nouveau conducteur, puis motif Pflicht), porte
  //  fahrerWechseln, fuehrerscheinPruefen a la DATE du trajet, pruefeKollision
  //  si la FG est « Bestätigt ». Bord : refus categorique sans permis valide.
  //
  //  Les candidats sortent du monde : les HUIT hommes qui ont une Zuordnung
  //  ont un permis au dossier (welt.js), les sept autres n en ont pas et
  //  seraient refuses, ce qui est la regle. On essaie les candidats a la
  //  suite : un refus n est pas un defaut, il se garde dans la mesure.
  //
  //  ============================================================
  //  17.09.2026 — LE NOM QUE J AI TAPE N EST PAS UNE PREUVE, ET LE BORD
  //  N ETAIT JAMAIS FRANCHI.
  //
  //  La mesure n avait qu un critere : la carte affiche-t-elle le nom que la
  //  recette vient de dicter dans la boite. Or c est exactement la chaine
  //  posee — et l ecran ecrit `fahrerName` tel quel. Un nom que la Stammliste
  //  n apparie pas (`gleicherName`, FgVorschlaege.jsx l.459) donne
  //  `fahrerId = null` ; `fuehrerscheinPruefen` commence par
  //  `if (!fahrerId) return null` (logic.js l.606) et ne refuse alors RIEN.
  //  On obtenait donc un conducteur ECRIT, un nom relu identique, un PASS —
  //  et un equipage dont le conducteur n a plus de `maId` : aucune cloche ne
  //  lui parvient, et la regle maitresse de la fiche (« refus categorique
  //  sans permis valide au dossier ») n avait jamais ete exercee.
  //
  //  LE BORD SE JOUE DONC D ABORD, ET IL EST LA PREUVE DU LIEN. Un des SEPT
  //  hommes sans permis au dossier est propose : s il est refuse par
  //  « Kein Fahrer ohne Führerschein im Dossier », alors (a) la porte du
  //  permis se ferme bien, et (b) le nom a ete apparie a un homme — sans
  //  appariement, il n y aurait eu aucun refus. Un refus qui ne vient PAS est
  //  un FAIL : c est le seul endroit ou l absence de refus est un defaut.
  //  Le geste refuse n ecrit rien (repository.js l.831 : le controle precede
  //  le `sSet`), donc le bord ne coute rien au monde.
  //  ============================================================
  "fg-fahrer-wechseln": async (page, o, g) => {
    const sicher = await fgSichern(page, o, g);
    if (!sicher.ok) return { statut: "BLOCKED", lu: sicher, grund: sicher.grund };
    const punkt = sicher.punkt;
    let karte = sicher.karte;
    const alterFahrer = fahrerVon(karte);
    const mitfahrer = (karte.fakten || []).filter((f) => f.startsWith("👷")).map((f) => N(f.replace("👷", "")));
    const lu = { tag: tagVon(g), punkt, vorbedingung: sicher.wie, alter_fahrer: alterFahrer,
      mitfahrer, kandidaten_moeglich: FAHRER_NAMEN, ohne_schein_moeglich: OHNE_SCHEIN_NAMEN };

    // ---- ⓪ LE BORD : un homme sans permis AU DOSSIER doit etre refuse ----
    const ohne = OHNE_SCHEIN_NAMEN.find((nm) => nm && nm !== alterFahrer && !mitfahrer.some((m) => m.includes(nm)));
    if (!ohne) {
      return { statut: "BLOCKED", lu,
        grund: "aucun des sept hommes SANS permis au dossier n est disponible pour cet equipage : le bord de la fiche "
          + "(« refus categorique sans permis valide au dossier ») ne peut pas etre exerce, et un changement qui reussit "
          + "ne prouve pas que la porte existe." };
    }
    const bordKlick = await karteKnopf(page, punkt, "🔁");
    lu.bord = { kandidat: ohne, klick: bordKlick };
    if (!bordKlick.ok) return { statut: "BLOCKED", lu, grund: `le bouton « 🔁 » n est pas offert : ${bordKlick.grund}` };
    const bordBox1 = await boxAntworten(page, ohne);
    lu.bord.box1 = bordBox1.box || null;
    if (!bordBox1.ok) { await boxAbbrechen(page); return { statut: "BLOCKED", lu, grund: `la boite du nom (bord) : ${bordBox1.grund}` }; }
    const bordBox2 = await boxAntworten(page, `BE-FG1 : bord de la fiche — un homme sans permis au dossier est propose, le refus est attendu (${punkt}).`,
      { spur: SPUR(g, "fg-fahrer-wechseln") });
    lu.bord.box2 = bordBox2.box || null;
    if (!bordBox2.ok) { await boxAbbrechen(page); return { statut: "BLOCKED", lu, grund: `la boite du motif (bord) : ${bordBox2.grund}` }; }
    //  On attend que l ecran CHANGE de conducteur — et on espere qu il ne le
    //  fait pas. La mesure est donc le contraire d un `ok`.
    const bordW = await wirkungAbwarten(page, punkt, (k) => fahrerVon(k) === ohne, { sekunden: 25 });
    const bordErr = fehlerToast(bordW.toasts);
    lu.bord.toasts = bordW.toasts;
    lu.bord.gewechselt = bordW.ok;
    lu.bord.refus = bordErr ? bordErr.text : null;
    if (bordW.ok) {
      return { statut: "FAIL", lu,
        grund: `le conducteur est passe a « ${ohne} », qui n a PAS de permis au dossier (aucune Zuordnung dans `
          + "`DATENSATZ.fahrzeugZuordnung`, donc aucun `fuehrerscheinSetzen` dans welt.js). La fiche annonce un refus "
          + "categorique : la porte ne s est pas fermee." };
    }
    if (!bordErr) {
      return { statut: "FAIL", lu,
        grund: `la proposition de « ${ohne} » (sans permis au dossier) n a produit NI changement NI refus nomme. `
          + "Le geste s est perdu en silence : ni la porte du permis ni l appariement du nom a la Stammliste ne sont prouves." };
    }
    if (istMonatSperre(bordW.toasts)) {
      return { statut: "BLOCKED", lu, grund: `le mois du ${tagVon(g)} est clos : « ${bordErr.text} »` };
    }
    if (!OHNE_SCHEIN_REFUS.test(bordErr.text)) {
      return { statut: "FAIL", lu,
        grund: `« ${ohne} » a bien ete refuse, mais pas par la regle du permis : « ${bordErr.text} ». La fiche annonce `
          + "« Kein Fahrer ohne Führerschein im Dossier » (logic.js l.638)." };
    }
    lu.bord.beweis = `« ${ohne} » refuse par « ${KUERZEN(bordErr.text, 160)} » : la porte du permis se ferme, et le nom `
      + "a bien ete apparie a un homme de la Stammliste (sans appariement, `fahrerId` serait nul et rien n aurait ete refuse)";

    // ---- ① LE GESTE : un conducteur qui, lui, a son permis ----
    const kandidaten = FAHRER_NAMEN.filter((nm) => nm && nm !== alterFahrer
      && !mitfahrer.some((m) => m.includes(nm))).slice(0, 4);
    if (!kandidaten.length) {
      return { statut: "BLOCKED", lu,
        grund: "aucun autre homme du monde ne porte un permis au dossier et n est libre pour cet equipage : "
          + "les permis ne sont poses que pour les huit Zuordnungen du Fuhrpark (welt.js)" };
    }
    const versuche = [];
    let neuerFahrer = null;
    for (const nm of kandidaten) {
      const klick = await karteKnopf(page, punkt, "🔁");
      if (!klick.ok) { versuche.push({ kandidat: nm, grund: klick.grund }); break; }
      const box1 = await boxAntworten(page, nm);
      if (!box1.ok) { versuche.push({ kandidat: nm, grund: `boite du nom : ${box1.grund}` }); await boxAbbrechen(page); continue; }
      const motif = `BE-FG1 : changement de conducteur joue par la recette sur son propre equipage (${punkt}).`;
      const box2 = await boxAntworten(page, motif, { spur: SPUR(g, "fg-fahrer-wechseln") });
      if (!box2.ok) { versuche.push({ kandidat: nm, grund: `boite du motif : ${box2.grund}`, box1: box1.box }); await boxAbbrechen(page); continue; }
      const w = await wirkungAbwarten(page, punkt, (k) => fahrerVon(k) === nm, { sekunden: 45 });
      const err = fehlerToast(w.toasts);
      versuche.push({ kandidat: nm, ok: w.ok, dauer_s: w.dauer_s, titel_box1: box1.box && box1.box.titel,
        titel_box2: box2.box && box2.box.titel, fehler: err ? err.text : null });
      if (w.ok) { neuerFahrer = nm; karte = w.karte; break; }
      if (err && istMonatSperre(w.toasts)) {
        return { statut: "BLOCKED", lu: { ...lu, versuche }, grund: `le mois du ${tagVon(g)} est clos : « ${err.text} »` };
      }
    }
    lu.versuche = versuche;
    if (!neuerFahrer) {
      const refus = versuche.map((v) => `${v.kandidat} : ${v.fehler || v.grund || "aucun changement lu a l ecran"}`).join(" | ");
      return { statut: "FAIL", lu, grund: `aucun des ${versuche.length} conducteurs essayes n a ete pose : ${refus}` };
    }
    lu.neuer_fahrer = neuerFahrer;
    lu.nachher = { fahrer: fahrerVon(karte), status: statusChip(karte), fakten: karte.fakten };

    const rl = await neuLaden(page, o, g, "🎯");
    lu.rechargement = { ok: rl.ok, grund: rl.grund || "", schreibungen: rl.schreibungen };
    const nach = rl.ok ? await meineKarte(page, punkt) : null;
    lu.nach_neuladen = nach ? { fahrer: fahrerVon(nach), status: statusChip(nach) } : null;
    const gehalten = !!nach && fahrerVon(nach) === neuerFahrer;

    //  REMISE EN ETAT DE MON PROPRE OBJET : l ancien conducteur revient par la
    //  meme porte, pour que le rejeu retrouve exactement sa precondition.
    let zurueck = { versucht: false };
    if (gehalten && alterFahrer) {
      const k2 = await karteKnopf(page, punkt, "🔁");
      if (k2.ok) {
        const b1 = await boxAntworten(page, alterFahrer);
        const b2 = b1.ok ? await boxAntworten(page, `BE-FG1 : le conducteur d origine est remis en place apres la mesure (${punkt}).`,
          { spur: SPUR(g, "fg-fahrer-wechseln") }) : { ok: false, grund: b1.grund };
        const w2 = b2.ok ? await wirkungAbwarten(page, punkt, (k) => fahrerVon(k) === alterFahrer, { sekunden: 40 }) : { ok: false };
        zurueck = { versucht: true, ok: !!w2.ok, grund: b2.grund || (w2.ok ? "" : "l ancien conducteur n est pas revenu a l ecran") };
        if (!b2.ok) await boxAbbrechen(page);
      } else zurueck = { versucht: true, ok: false, grund: k2.grund };
    }
    lu.wiederhergestellt = zurueck;

    if (!nach) {
      return { statut: rl.ok ? "FAIL" : "BLOCKED", lu,
        grund: rl.ok ? `apres rechargement, ma carte « ${punkt} » a disparu` : `ecran non ratteint : ${rl.grund}` };
    }
    if (!gehalten) {
      return { statut: "FAIL", lu, grund: `apres rechargement le conducteur est « ${fahrerVon(nach)} » et non « ${neuerFahrer} » : le changement n a pas tenu` };
    }
    return { statut: "PASS", lu: { ...lu,
      beweis: `${lu.bord.beweis} ; puis conducteur passe de « ${alterFahrer} » a « ${neuerFahrer} » sans dissoudre `
        + "l equipage, relu apres rechargement" } };
  },

  // ----------------------------------------------------------
  //  S144 · Vorschläge › ✏ ändern (Treffpunkt / Abfahrtszeit).
  //  Fiche : deux boites frage() successives, porte aendern, trace
  //  « Geändert » avec avant et apres, cloche a tous les participants.
  //
  //  LES DEUX VALEURS ALTERNENT d un lauf a l autre (suffixe ·A / ·B, deux
  //  heures) : sans cela, un rejeu reecrirait la valeur deja en place et le
  //  vert se poserait sur une lecture qui etait vraie AVANT le geste.
  // ----------------------------------------------------------
  "fg-treffpunkt-aendern": async (page, o, g) => {
    const sicher = await fgSichern(page, o, g);
    if (!sicher.ok) return { statut: "BLOCKED", lu: sicher, grund: sicher.grund };
    const punkt = sicher.punkt;
    const karte = sicher.karte;
    const altTp = treffpunktVon(karte) || punkt;
    const altZeit = uhrzeitVon(karte);
    const neuTp = `${punkt} ${String(altTp).endsWith("·A") ? "·B" : "·A"}`;
    const neuZeit = altZeit === "04:45" ? "04:50" : "04:45";
    const lu = { tag: tagVon(g), punkt, vorbedingung: sicher.wie,
      vorher: { treffpunkt: altTp, abfahrt: altZeit, status: statusChip(karte) },
      gesetzt: { treffpunkt: neuTp, abfahrt: neuZeit } };
    const klick = await karteKnopf(page, punkt, "✏");
    lu.klick = klick;
    if (!klick.ok) return { statut: "BLOCKED", lu, grund: klick.grund };
    const box1 = await boxAntworten(page, neuTp);
    lu.box_treffpunkt = box1.box || null;
    if (!box1.ok) { await boxAbbrechen(page); return { statut: "BLOCKED", lu, grund: `la boite du Treffpunkt n a pas ete remplie : ${box1.grund}` }; }
    const box2 = await boxAntworten(page, neuZeit);
    lu.box_abfahrt = box2.box || null;
    if (!box2.ok) { await boxAbbrechen(page); return { statut: "BLOCKED", lu, grund: `la boite de l heure de depart n a pas ete remplie : ${box2.grund}` }; }
    const w = await wirkungAbwarten(page, punkt, (k) => treffpunktVon(k) === neuTp && uhrzeitVon(k) === neuZeit, { sekunden: 45 });
    lu.dauer_s = w.dauer_s;
    lu.toasts = w.toasts;
    if (!w.ok) {
      const err = fehlerToast(w.toasts);
      const jetzt = await meineKarte(page, punkt);
      lu.nachher = jetzt ? { treffpunkt: treffpunktVon(jetzt), abfahrt: uhrzeitVon(jetzt) } : null;
      return { statut: "FAIL", lu,
        grund: err ? `l application refuse le changement : « ${err.text} »`
          : `la carte ne redit pas le nouveau Treffpunkt et la nouvelle heure apres ${w.dauer_s} s` };
    }
    lu.nachher = { treffpunkt: treffpunktVon(w.karte), abfahrt: uhrzeitVon(w.karte), status: statusChip(w.karte) };
    const rl = await neuLaden(page, o, g, "🎯");
    lu.rechargement = { ok: rl.ok, grund: rl.grund || "", schreibungen: rl.schreibungen };
    const nach = rl.ok ? await meineKarte(page, punkt) : null;
    if (!nach) {
      return { statut: rl.ok ? "FAIL" : "BLOCKED", lu,
        grund: rl.ok ? `apres rechargement, ma carte « ${punkt} » a disparu` : `ecran non ratteint : ${rl.grund}` };
    }
    lu.nach_neuladen = { treffpunkt: treffpunktVon(nach), abfahrt: uhrzeitVon(nach), fakten: nach.fakten };
    if (treffpunktVon(nach) !== neuTp) {
      return { statut: "FAIL", lu, grund: `apres rechargement le Treffpunkt est « ${treffpunktVon(nach)} » et non « ${neuTp} »` };
    }
    if (uhrzeitVon(nach) !== neuZeit) {
      return { statut: "FAIL", lu, grund: `apres rechargement l heure de depart est « ${uhrzeitVon(nach)} » et non « ${neuZeit} »` };
    }
    return { statut: "PASS", lu: { ...lu,
      beweis: `Treffpunkt « ${altTp} » devenu « ${neuTp} » et depart « ${altZeit} » devenu « ${neuZeit} », relus apres rechargement` } };
  },

  // ----------------------------------------------------------
  //  S145 · Vorschläge › ⚠ Problem melden.
  //  Fiche : boite « Was ist das Problem? (Pflicht) », DEUX ecritures
  //  (fgProblemRepository.melden ET statusSetzen(…, "Problem")), cloche aux
  //  deux profils, « le trajet bascule visuellement en rouge », et le cas
  //  « apparait dans l onglet Probleme ».
  //
  //  Les deux ecritures se relisent a DEUX endroits : la puce de la carte, et
  //  la ligne de l onglet ⚠ Probleme. Une seule des deux ne prouverait que la
  //  moitie de la fonction.
  // ----------------------------------------------------------
  "fg-problem-melden-vorschlaege": async (page, o, g) => {
    const sicher = await fgSichern(page, o, g);
    if (!sicher.ok) return { statut: "BLOCKED", lu: sicher, grund: sicher.grund };
    const punkt = sicher.punkt;
    const lu = { tag: tagVon(g), punkt, vorbedingung: sicher.wie, vorher: { status: statusChip(sicher.karte) } };
    const klick = await karteKnopf(page, punkt, "⚠");
    lu.klick = klick;
    if (!klick.ok) return { statut: "BLOCKED", lu, grund: klick.grund };
    const text = `${punkt} : probleme releve par la recette BE sur son propre equipage, pour jouer la fonction.`;
    lu.problem_text = text;
    const box = await boxAntworten(page, text, { spur: SPUR(g, "fg-problem-melden-vorschlaege") });
    lu.box = box.box || null;
    if (!box.ok) { await boxAbbrechen(page); return { statut: "BLOCKED", lu, grund: `la boite du probleme n a pas ete remplie : ${box.grund}` }; }
    const w = await wirkungAbwarten(page, punkt, (k) => istRot(k), { sekunden: 45 });
    lu.dauer_s = w.dauer_s;
    lu.toasts = w.toasts;
    if (!w.ok) {
      const err = fehlerToast(w.toasts);
      return { statut: "FAIL", lu,
        grund: err ? `l application refuse le signalement : « ${err.text} »`
          : `la puce de mon equipage n est pas passee au rouge apres ${w.dauer_s} s` };
    }
    lu.nachher = { status: statusChip(w.karte) };

    //  La SECONDE ecriture : le cas dans l onglet ⚠ Probleme.
    const segOk = await segmentZu(page, "⚠");
    lu.segment_probleme = segOk;
    let zeilen = null;
    if (segOk) {
      zeilen = await page.evaluate(() => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sec = [...document.querySelectorAll("section.sec")]
          .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "⚠");
        if (!sec) return null;
        return { titel: n(sec.querySelector(".sec-t") ? sec.querySelector(".sec-t").innerText : ""),
          zeilen: [...sec.querySelectorAll(".sec-b .drow")].map((r) => ({
            klassen: [...r.querySelectorAll(".wchip")].map((y) => String(y.className || "")), text: n(r.innerText) })) };
      });
    }
    lu.probleme_tab = zeilen ? { titel: zeilen.titel, anzahl: zeilen.zeilen.length,
      meine: zeilen.zeilen.filter((z) => z.text.includes(punkt)).map((z) => KUERZEN(z.text, 220)) } : null;
    const imTab = !!(zeilen && zeilen.zeilen.some((z) => z.text.includes(punkt)));

    await segmentZu(page, "🎯");
    const rl = await neuLaden(page, o, g, "🎯");
    lu.rechargement = { ok: rl.ok, grund: rl.grund || "", schreibungen: rl.schreibungen };
    const nach = rl.ok ? await meineKarte(page, punkt) : null;
    lu.nach_neuladen = nach ? { status: statusChip(nach) } : null;
    const rotNach = !!nach && istRot(nach);

    //  REMISE EN ETAT DE MON PROPRE OBJET : l ecran n offre, sur « Problem »,
    //  que ⏹ ; on referme donc puis on remet en service par ↺.
    const zurueck = await aufBestaetigtBringen(page, o, g, punkt);
    lu.wiederhergestellt = { ok: zurueck.ok, grund: zurueck.grund || "", schritte: zurueck.schritte };

    if (!nach) {
      return { statut: rl.ok ? "FAIL" : "BLOCKED", lu,
        grund: rl.ok ? `apres rechargement, ma carte « ${punkt} » a disparu` : `ecran non ratteint : ${rl.grund}` };
    }
    if (!rotNach) {
      return { statut: "FAIL", lu, grund: `apres rechargement la puce n est pas rouge (« ${statusChip(nach).text} ») : le statut Problem n a pas tenu` };
    }
    if (!imTab) {
      return { statut: "FAIL", lu,
        grund: "le statut est bien passe a « Problem » mais le cas ne parait pas dans l onglet ⚠ Probleme : "
          + "des DEUX ecritures de la fiche (melden + statusSetzen), seule la seconde se relit" };
    }
    return { statut: "PASS", lu: { ...lu,
      beweis: "les deux ecritures se relisent : la puce de la carte est rouge apres rechargement, et le cas porte mon texte dans l onglet ⚠ Probleme" } };
  },

  // ----------------------------------------------------------
  //  S145 · Vorschläge › ✓ durchgeführt / ↩ Durchführung zurücknehmen.
  //  Fiche : le bouton ✓ n a pas de boite, le RETOUR exige un motif
  //  (correction R6 du 04.09) et pose un probleme « sonstiges ». Bord :
  //  refus categorique si la Schicht du jour est « Ausfall » ou « Storno ».
  //
  //  Le titre de la fiche nomme les DEUX gestes : on les joue tous les deux,
  //  et la carte revient exactement a son etat de depart.
  //
  //  ============================================================
  //  17.09.2026 — LA MOITIE DE LA FONCTION N ETAIT PAS MESUREE.
  //
  //  ① `ersparnis_gruen` etait RELEVE puis jete : jamais compare, jamais
  //  cause d un FAIL. C est pourtant l effet que la fiche designe comme
  //  visible pour le Statistiker (« la ligne Ersparnis geschätzt (slate)
  //  devient Ersparnis real (vert) — et inversement au retour »). Il est
  //  desormais exige DES DEUX COTES : vert apres ①, non-vert apres ②. La
  //  ligne est la SEULE `.drow` d une carte decidee et sa pastille est
  //  `f.durchgefuehrt ? "green" : "slate"` (FgVorschlaege.jsx l.407-409) ;
  //  quand `kmErsparnis` est nul la ligne n existe pas : on le DIT, on ne
  //  juge pas une absence.
  //
  //  ② Le retour ecrit DEUX fois — `durchgefuehrtSetzen(id, false)` ET
  //  `fgProblemRepository.melden({typ:"sonstiges"})` avec le motif
  //  (FgVorschlaege.jsx l.423-426). Seule la premiere etait relue : le motif
  //  du retour pouvait disparaitre du seul endroit ou un humain le lit, et
  //  la fonction sortait quand meme PASS. On ouvre donc l onglet ⚠ et on
  //  exige la ligne qui porte le motif.
  //
  //  ③ Ce cas « sonstiges » reste OUVERT dans le monde. Il est ne du geste
  //  de la recette sur l equipage de la recette : elle le referme par
  //  « ✓ klären » (FgProbleme.jsx l.27-35) avec son motif, et le dit dans sa
  //  mesure. Un cas clos reste lisible sous « Geklärt » : rien n est efface.
  //  ============================================================
  "fg-durchgefuehrt": async (page, o, g) => {
    const sicher = await fgSichern(page, o, g);
    if (!sicher.ok) return { statut: "BLOCKED", lu: sicher, grund: sicher.grund };
    const punkt = sicher.punkt;
    let karte = sicher.karte;
    const lu = { tag: tagVon(g), punkt, vorbedingung: sicher.wie,
      vorher: { status: statusChip(karte), durchgefuehrt: istDurchgefuehrt(karte),
        ersparnis_zeilen: karte.zeilen, knoepfe: karte.knoepfe.map((x) => x.text) } };

    //  Si un lauf precedent a laisse la carte « durchgeführt », on joue
    //  d abord le RETOUR : le geste doit changer quelque chose.
    if (istDurchgefuehrt(karte)) {
      const k0 = await karteKnopf(page, punkt, "↩", 0);
      lu.vorlauf = { geste: "↩ Durchführung zurücknehmen (etat laisse par un lauf precedent)", klick: k0 };
      if (k0.ok) {
        const b0 = await boxAntworten(page, `BE-FG1 : retour a l etat de depart avant de rejouer la fonction (${punkt}).`,
          { spur: SPUR(g, "vorlauf") });
        lu.vorlauf.box = b0.box || null;
        if (!b0.ok) await boxAbbrechen(page);
        const w0 = await wirkungAbwarten(page, punkt, (k) => !istDurchgefuehrt(k), { sekunden: 40 });
        lu.vorlauf.ok = w0.ok;
        if (w0.ok) karte = w0.karte;
      }
      if (istDurchgefuehrt(karte)) {
        return { statut: "BLOCKED", lu, grund: "la carte est deja « durchgeführt » et le retour n a pas pu etre joue : le geste ne mesurerait rien" };
      }
      lu.vorher.durchgefuehrt = false;
    }

    // ---- ① ✓ durchgeführt (sans boite) ----
    const klick = await karteKnopf(page, punkt, "✓");
    lu.klick_durchgefuehrt = klick;
    if (!klick.ok) return { statut: "BLOCKED", lu, grund: klick.grund };
    const w1 = await wirkungAbwarten(page, punkt, (k) => istDurchgefuehrt(k), { sekunden: 45 });
    lu.dauer_1_s = w1.dauer_s;
    lu.toasts_1 = w1.toasts;
    if (!w1.ok) {
      const err = fehlerToast(w1.toasts);
      if (err && /Schicht ist|Ersparnis|§15/i.test(err.text)) {
        return { statut: "BLOCKED", lu,
          grund: `la Schicht du jour interdit l economie reelle : « ${err.text} » (bord §15 de la fiche : ni Ausfall ni Storno)` };
      }
      return { statut: "FAIL", lu,
        grund: err ? `l application refuse le constat : « ${err.text} »`
          : `le jeton vert « ✓ durchgeführt » ne parait pas sur la carte apres ${w1.dauer_s} s` };
    }
    lu.nach_durchgefuehrt = { chips: w1.karte.chips, ersparnis_zeilen: w1.karte.zeilen,
      knoepfe: w1.karte.knoepfe.map((x) => x.text) };
    //  LA LIGNE DE L ECONOMIE, JUGEE. Une carte decidee n a qu une `.drow` :
    //  celle de l economie, et elle n existe que si `kmErsparnis` n est pas
    //  nul. Sa pastille est `green` quand `durchgefuehrt`, `slate` sinon
    //  (FgVorschlaege.jsx l.407-409). Une absence se DIT, elle ne se juge pas.
    const ersparnisGruen = (k) => ((k && k.zeilen) || []).some((z) => (z.klassen || []).some((c) => /\bgreen\b/.test(c)));
    lu.ersparnis_zeile_da = !!(w1.karte.zeilen || []).length;
    lu.ersparnis_gruen_nach_1 = ersparnisGruen(w1.karte);
    if (lu.ersparnis_zeile_da && !lu.ersparnis_gruen_nach_1) {
      return { statut: "FAIL", lu,
        grund: "le jeton « ✓ durchgeführt » est apparu mais la ligne de l economie est restee grise : la fiche annonce "
          + "que « Ersparnis geschätzt (slate) devient Ersparnis real (vert) », et c est ce que le Statistiker lit" };
    }

    // ---- ② ↩ Durchführung zurücknehmen (motif Pflicht) ----
    const rueck = (w1.karte.knoepfe || []).filter((x) => x.text.startsWith("↩"));
    lu.rueck_knoepfe = rueck.map((x) => x.text);
    if (rueck.length !== 2) {
      return { statut: "FAIL", lu,
        grund: `la carte « durchgeführt » offre ${rueck.length} bouton(s) « ↩ » au lieu de deux `
          + "(Durchführung puis Bestätigung, FgVorschlaege.jsx l.416 et l.427) : le retour ne peut pas etre designe sans lire un libelle traduit" };
    }
    const klick2 = await karteKnopf(page, punkt, "↩", 0);
    lu.klick_zuruecknehmen = klick2;
    if (!klick2.ok) return { statut: "FAIL", lu, grund: `le retour n est pas offert : ${klick2.grund}` };
    const motif = `BE-FG1 : le constat pose par la recette est repris (${punkt}).`;
    const box = await boxAntworten(page, motif, { spur: SPUR(g, "fg-durchgefuehrt") });
    lu.box_zuruecknehmen = box.box || null;
    if (!box.ok) { await boxAbbrechen(page); return { statut: "FAIL", lu, grund: `la boite du motif du retour n a pas ete remplie : ${box.grund}` }; }
    const w2 = await wirkungAbwarten(page, punkt, (k) => !istDurchgefuehrt(k), { sekunden: 45 });
    lu.dauer_2_s = w2.dauer_s;
    lu.toasts_2 = w2.toasts;
    if (!w2.ok) {
      const err = fehlerToast(w2.toasts);
      return { statut: "FAIL", lu,
        grund: err ? `l application refuse le retour : « ${err.text} »`
          : `le jeton « ✓ durchgeführt » est encore sur la carte ${w2.dauer_s} s apres le retour` };
    }
    lu.nach_zuruecknehmen = { chips: w2.karte.chips, ersparnis_zeilen: w2.karte.zeilen };
    lu.ersparnis_gruen_nach_2 = ersparnisGruen(w2.karte);
    if (lu.ersparnis_zeile_da && lu.ersparnis_gruen_nach_2) {
      return { statut: "FAIL", lu,
        grund: "le jeton « ✓ durchgeführt » a disparu mais la ligne de l economie est restee VERTE : la fiche annonce "
          + "l inverse au retour (« Ersparnis real » redevient « Ersparnis geschätzt »), et le Statistiker compterait "
          + "encore une economie reelle sur un trajet repris" };
    }

    //  LA SECONDE ECRITURE DU RETOUR : le probleme « sonstiges » qui porte le
    //  motif (FgVorschlaege.jsx l.423-426). Sans elle, le motif du retour
    //  n existe nulle part pour un humain.
    const segOk = await segmentZu(page, "⚠");
    lu.segment_probleme = segOk;
    const problemZeilen = segOk ? await problemeLesen(page) : null;
    lu.probleme_tab = problemZeilen ? { anzahl: problemZeilen.length,
      meine: problemZeilen.filter((z) => z.text.includes(motif)).map((z) => KUERZEN(z.text, 220)) } : null;
    const meinFall = problemZeilen ? problemZeilen.find((z) => z.text.includes(motif)) : null;

    //  ③ LE CAS EST LE MIEN, ET IL RESTE OUVERT : je le referme, avec son
    //  motif. Il demeure lisible sous « Geklärt » — rien n est efface.
    if (meinFall && meinFall.offen) {
      lu.fall_geklaert = await problemKlaeren(page, motif,
        `BE-FG1 : cas ouvert par le retour que la recette vient de jouer sur son propre equipage, referme aussitot la mesure faite.`,
        SPUR(g, "fg-durchgefuehrt"));
    } else if (meinFall) {
      lu.fall_geklaert = { ok: true, grund: "le cas n etait deja plus ouvert" };
    }

    await segmentZu(page, "🎯");
    const rl = await neuLaden(page, o, g, "🎯");
    lu.rechargement = { ok: rl.ok, grund: rl.grund || "", schreibungen: rl.schreibungen };
    const nach = rl.ok ? await meineKarte(page, punkt) : null;
    if (!nach) {
      return { statut: rl.ok ? "FAIL" : "BLOCKED", lu,
        grund: rl.ok ? `apres rechargement, ma carte « ${punkt} » a disparu` : `ecran non ratteint : ${rl.grund}` };
    }
    lu.nach_neuladen = { status: statusChip(nach), durchgefuehrt: istDurchgefuehrt(nach) };
    if (istDurchgefuehrt(nach)) {
      return { statut: "FAIL", lu, grund: "apres rechargement la carte est de nouveau « durchgeführt » : le retour n a pas tenu" };
    }
    if (!segOk || !problemZeilen) {
      return { statut: "BLOCKED", lu,
        grund: "le retour a bien retire le jeton, mais l onglet « ⚠ Probleme » n a pas pu etre ouvert : la SECONDE "
          + "ecriture du retour (fgProblemRepository.melden, le motif) n a pas pu etre relue" };
    }
    if (!meinFall) {
      return { statut: "FAIL", lu,
        grund: "le retour a retire le jeton, mais aucun cas de l onglet ⚠ ne porte le motif du retour : des DEUX ecritures "
          + "de la fiche (durchgefuehrtSetzen(false) ET melden « sonstiges »), seule la premiere se relit — le motif du "
          + "retour n existe alors nulle part pour un humain" };
    }
    const aufraeumOk = !lu.fall_geklaert || lu.fall_geklaert.ok;
    return { statut: "PASS", lu: { ...lu,
      beweis: "le jeton vert « ✓ durchgeführt » est apparu et la ligne de l economie est passee au vert, puis le retour "
        + "avec motif a retire le jeton, rendu la ligne au gris et pose son cas dans l onglet ⚠ ; la carte revient a son "
        + "etat de depart apres rechargement"
        + (aufraeumOk ? " (le cas ouvert par la recette a ete referme par « ✓ klären »)"
          : ` (ATTENTION : le cas ouvert par la recette n a PAS pu etre referme — ${lu.fall_geklaert.grund} — il reste `
            + "ouvert dans l onglet ⚠ avec son motif « BE-FG1 »)") } };
  },

  // ----------------------------------------------------------
  //  S145 · Fahrten › + Fahrt anlegen (manuelle).
  //  Fiche : formulaire (baustelle, abfahrtOrt/Zeit, zielOrt, fahrer,
  //  fahrzeug, plätze, mehrfahrzeugGrund), porte anlegen, fahrtFehler,
  //  fahrzeugPruefen, fuehrerscheinPruefen, controle du deuxieme vehicule.
  //  Bord : aucune notification, silencieux jusqu a un embarquement.
  //
  //  ============================================================
  //  17.09.2026 — « RIEN DU MONDE N EST ENGAGE » ETAIT FAUX.
  //
  //  L en-tete de cette fonction ecrivait : « la regle du deuxieme vehicule
  //  compare des NOMS de Baustelle (repository.js l.61) : sous un nom que le
  //  monde ne porte pas, aucune Fahrt de la campagne n est jamais comptee
  //  avec la mienne, et rien du monde n est engage. » La premiere moitie est
  //  vraie, la conclusion ne l est pas. Le nom du chantier ne protege QUE
  //  `schonUnterwegs` du repository (repository.js l.59-62), la regle du
  //  deuxieme vehicule. La regle qui compte pour le monde est ailleurs et
  //  elle IGNORE le chantier : `schonUnterwegs(fahrten, datumIso)` de
  //  logic.js l.318-329 met dans un seul Set le conducteur ET les passagers
  //  de TOUTE Fahrt du jour, et `fgAnalyse` (l.752, l.778) ecarte quiconque
  //  s y trouve, sur TOUS les chantiers. Poser une Fahrt avec un des huit
  //  conducteurs de la campagne, c est donc le rendre « fährt an diesem Tag
  //  schon mit » pour la JOURNEE ENTIERE — et, combine a `speichern` qui
  //  remplace, un chantier dont il etait le seul conducteur possible rendrait
  //  zero proposition au lauf suivant.
  //
  //  Les sept hommes sans permis ne peuvent pas servir de rechange :
  //  `fuehrerscheinPruefen` garde la porte de la creation (repository.js
  //  l.120). LA RECETTE DEFAIT DONC CE QU ELLE A FAIT : chaque Fahrt qu elle
  //  pose part au Papierkorb par le 🗑 de l ecran, avec son motif, SUR TOUS
  //  LES CHEMINS DE SORTIE — y compris les FAIL et les ruptures. La piece
  //  reste restaurable, rien n est efface, et l homme est rendu au jour.
  //
  //  ET LA REGLE DU DEUXIEME VEHICULE EST ENFIN JUGEE. Elle etait relevee
  //  (`erwartet` a cote de `gelesen`) puis abandonnee, avec un seuil invente
  //  (`texte.length >= 5`). Desormais : le nombre de champs libres est
  //  compare au formulaire AU REPOS, la presence du champ doit suivre la
  //  regle (FAIL sinon), et la regle est EXERCEE — la deuxieme Fahrt est
  //  d abord tentee SANS motif, et le refus « Für diese Baustelle fährt an
  //  dem Tag schon ein Fahrzeug … » est exige avant que le motif ne soit
  //  rempli.
  //  ============================================================
  "fg-fahrt-anlegen": async (page, o, g) => {
    const auf = await zumTag(page, o, g, "🚗");
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };
    const bs = FAHRT_BAUSTELLE(g);
    const zeit = "05:15";
    const lu = { tag: tagVon(g), baustelle: bs, abfahrt: zeit };
    let erg;
    try { erg = await fahrtLauf(page, o, g, bs, zeit, lu); }
    catch (e) {
      erg = { statut: "FAIL", grund: `la recette a rompu pendant la mesure : ${String((e && e.message) || e).slice(0, 200)}` };
    }
    //  CE QUE LA RECETTE A POSE, ELLE LE RETIRE — quel que soit le verdict.
    lu.aufraeumen = await meineFahrtenLoeschen(page, bs, tagVon(g));
    if (!lu.aufraeumen.ok) {
      return { statut: "FAIL", lu,
        grund: `${erg.grund || erg.beweis || "la fonction a ete jouee"} — MAIS ${lu.aufraeumen.offen} Fahrt(en) posee(s) `
          + `par la recette n ont pas pu etre retirees (${lu.aufraeumen.grund}). Elles restent le ${tagVon(g)} sur le `
          + `chantier « ${bs} », et leur conducteur est « fährt an diesem Tag schon mit » pour la journee entiere `
          + "(logic.js l.318-329) : toute analyse du jour l ecartera. Elles se retirent par le 🗑 de la carte." };
    }
    return { ...erg, lu };
  },
};

// ------------------------------------------------------------
//  LE CORPS DE fg-fahrt-anlegen, SEPARE POUR QUE LE MENAGE SOIT TOUJOURS
//  FAIT. Tant qu il vivait dans la fonction du geste, chaque `return`
//  precoce laissait une Fahrt dans le monde ; ici, un seul appelant, un seul
//  chemin de retour, et le retrait derriere.
// ------------------------------------------------------------
const anlegenKlick = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")].find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🚗");
  const c = sec && [...sec.querySelectorAll(".uk-karte")].find((x) => n((x.querySelector(".uk-name") || {}).innerText).startsWith("+"));
  const b = c && c.querySelector(".fakt button.btn-prim");
  if (!b) return { ok: false, grund: "le bouton « Anlegen » n est pas rendu" };
  if (b.disabled) return { ok: false, grund: "le bouton « Anlegen » est desactive" };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  const r = b.getBoundingClientRect();
  b.click();
  return { ok: true, text: n(b.innerText), sichtbar: r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < (window.innerHeight || 0) };
});

/** Les Fahrten du jour a l ecran, la carte « + Neue Fahrt » exclue. */
async function fahrtenDesTages(page) {
  return ((await kartenLesen(page, "🚗")) || []).filter((k) => !k.name.startsWith("+"));
}

/** Remplit le formulaire (sans le motif du 2e vehicule) et rend ce qui a ete
 *  pose, plus la lecture du formulaire AU REPOS et APRES le chantier.
 *  `sekunden` borne l attente du champ du motif apres le remplissage. */
async function fahrtFormularFuellen(page, bs, ort, zeit, sekunden = 8) {
  const form = await neueFahrtLesen(page);
  if (!form.da) return { ok: false, grund: form.grund, form };
  if (form.selects.length < 2 || form.texte.length < 4) {
    return { ok: false, form,
      grund: `le formulaire « + Neue Fahrt » ne rend pas les champs attendus `
        + `(${form.selects.length} selecteur(s), ${form.texte.length} champ(s) texte au lieu de 2 et 4 au moins)` };
  }
  //  LE REPOS N EN EST UN QUE SI LE CHANTIER Y EST VIDE. Mesure du 17.09
  //  (staging, index-CIuEkZ8H) : la carte de la premiere Fahrt parait des
  //  l ecriture du blob (broadcast → invalidation), AVANT que `anlegen` ait
  //  fini d ecrire le Verlauf et vide le formulaire (FahrgemeinschaftBereich.jsx
  //  l.250). Lu a cet instant, le formulaire portait encore le chantier ET,
  //  deja, le champ du motif : CINQ champs pris pour « le repos », cinq apres
  //  le remplissage, et un FAIL qui accusait l application d un champ qu elle
  //  montrait. Un repos qui porte deja le chantier n est pas une reference.
  const ruheBaustelle = String(((form.texte.find((x) => x.liste === "fg-baustellen") || form.texte[0]) || {}).wert || "").trim();
  if (ruheBaustelle) {
    return { ok: false, form,
      grund: `le formulaire « + Neue Fahrt » n est pas au repos : le champ du chantier porte deja « ${ruheBaustelle} » `
        + "(il ne s est pas vide apres la Fahrt precedente, FahrgemeinschaftBereich.jsx l.250) — le nombre de champs "
        + "libres lu maintenant ne serait pas une reference" };
  }
  //  Le vehicule : la premiere option qui n est pas fermee. Une voiture au
  //  garage ou au TÜV perime reste VISIBLE et desactivee
  //  (FahrgemeinschaftBereich.jsx l.528-535) : on la note, on ne la choisit pas.
  const fzSelect = form.selects.find((s) => s.optionen.some((x) => /-\s?VT\s?\d/i.test(x.text))) || form.selects[1];
  const fzFrei = (fzSelect.optionen || []).filter((x) => x.wert && !x.aus);
  const gesetzt = { baustelle: await fahrtFeldSetzen(page, "baustelle", bs) };
  gesetzt.plaetze = await fahrtFeldSetzen(page, "plaetze", "3");
  gesetzt.abfahrt = await fahrtFeldSetzen(page, "text", zeit, 1);
  gesetzt.abfahrtsort = await fahrtFeldSetzen(page, "text", ort, 2);
  if (fzFrei.length) gesetzt.fahrzeug = await fahrtFeldSetzen(page, "option", fzFrei[0].text);
  //  LE CHAMP DU MOTIF SUIT UN RENDU, PAS LE `dispatchEvent`. Il vient du
  //  `setForm` du chantier puis d un rendu React : on relit, borne, tant que
  //  le compte des champs libres n a pas bouge. Passe le delai, l absence est
  //  la mesure — le verdict ne s en trouve pas affaibli, seulement lu apres
  //  le rendu et non avant.
  const t0 = Date.now();
  let nachBaustelle = await neueFahrtLesen(page);
  while (nachBaustelle.da && nachBaustelle.texte.length === form.texte.length && Date.now() - t0 < sekunden * 1000) {
    await warten(300);
    nachBaustelle = await neueFahrtLesen(page);
  }
  return { ok: true, form, gesetzt, nachBaustelle,
    gewartet_s: Math.round((Date.now() - t0) / 100) / 10,
    fahrzeuge_offen: fzFrei.map((x) => x.text),
    fahrzeuge_gesperrt: (fzSelect.optionen || []).filter((x) => x.wert && x.aus).map((x) => x.text),
    //  LE CHAMP DU MOTIF : le formulaire porte QUATRE champs libres au repos
    //  et CINQ quand le motif du deuxieme vehicule parait
    //  (FahrgemeinschaftBereich.jsx l.557-563). On compte, on n invente pas
    //  de seuil : la reference est le formulaire au repos (chantier vide,
    //  verifie plus haut), lu a l instant.
    mehrfeld: nachBaustelle.da && nachBaustelle.texte.length === form.texte.length + 1,
    felder_ruhe: form.texte.length, felder_nach: nachBaustelle.da ? nachBaustelle.texte.length : null };
}

/** Attend que le formulaire « + Neue Fahrt » soit VIDE (aucun champ libre
 *  avec une valeur), borne, en ramassant les toasts en chemin : c est le
 *  signe que « Anlegen » a rendu la main (FahrgemeinschaftBereich.jsx l.250),
 *  et « Fahrt angelegt ✓ » arrive au meme moment. */
async function formularLeerAbwarten(page, sekunden = 30) {
  const vus = new Map();
  const t0 = Date.now();
  let form = null;
  let leer = false;
  for (;;) {
    try { for (const t of await toasts(page)) if (t && t.text) vus.set(t.typ + "|" + t.text, t); } catch { /* page occupee */ }
    try { form = await neueFahrtLesen(page); } catch { form = null; }
    leer = !!(form && form.da && form.texte.every((x) => !String(x.wert || "").trim()));
    if (leer || Date.now() - t0 > sekunden * 1000) break;
    await warten(350);
  }
  return { ok: leer, werte: form && form.da ? form.texte.map((x) => x.wert) : null,
    toasts: [...vus.values()], dauer_s: Math.round((Date.now() - t0) / 100) / 10 };
}

/** Pose le conducteur puis clique « Anlegen », et attend MA ligne. Rend aussi
 *  les toasts : un refus est une mesure, pas une panne. */
async function fahrtVersuchen(page, bs, ort, kandidaten, sekunden = 45) {
  const versuche = [];
  for (const nm of kandidaten) {
    const ok = await fahrtFeldSetzen(page, "option", nm);
    if (!ok.ok) { versuche.push({ fahrer: nm, grund: ok.grund }); continue; }
    const klick = await anlegenKlick(page);
    if (!klick.ok) { versuche.push({ fahrer: nm, grund: klick.grund }); break; }
    const w = await fahrtAbwarten(page, bs, ort, sekunden);
    const err = fehlerToast(w.toasts);
    versuche.push({ fahrer: nm, ok: w.ok, dauer_s: w.dauer_s, fehler: err ? err.text : null, klick, toasts: w.toasts });
    if (w.ok) return { ok: true, fahrer: nm, karte: w.karte, klick, toasts: w.toasts, versuche };
    if (err && /Führerschein/i.test(err.text)) continue;   // la regle refuse cet homme : on essaie le suivant
    return { ok: false, versuche, toasts: w.toasts };
  }
  return { ok: false, versuche, toasts: [] };
}

/** Retire les Fahrten que la recette a posees — reconnues a SON chantier, un
 *  nom que le monde VT2609 ne porte pas. Le 🗑 de l ecran les met au
 *  Papierkorb avec un motif Pflicht : elles restent restaurables. */
async function meineFahrtenLoeschen(page, bs, tag) {
  const schritte = [];
  //  LE MENAGE SE FAIT SUR TOUS LES CHEMINS, Y COMPRIS CEUX QUI ONT QUITTE
  //  L ONGLET. Une section « 🚗 » absente n est PAS « rien a retirer » : on
  //  la rouvre, et si elle ne revient pas on le dit — ne pas voir n est pas
  //  une preuve d absence.
  //  ET SUR LE BON JOUR : une liste vide lue sur un autre jour dirait « rien
  //  a retirer » alors que la Fahrt est toujours la.
  let amTag = false;
  for (let essai = 0; essai < 3 && !amTag; essai++) {
    try { amTag = await tagSetzen(page, tag); } catch { amTag = false; }
    if (!amTag) await warten(700);
  }
  if (!amTag) {
    return { ok: false, offen: "?", schritte,
      grund: `le champ de jour n accepte plus ${tag} : la liste des Fahrten ne peut pas etre lue sur le bon jour, `
        + `et une liste vide ne prouverait rien` };
  }
  let sichtbar = null;
  for (let essai = 0; essai < 3 && !sichtbar; essai++) {
    try { sichtbar = await kartenLesen(page, "🚗"); } catch { sichtbar = null; }
    if (!sichtbar) { await segmentZu(page, "🚗"); await warten(700); }
  }
  if (!sichtbar) {
    return { ok: false, offen: "?", schritte,
      grund: `la section « 🚗 Fahrten » ne revient pas a l ecran : impossible de savoir si des Fahrten « ${bs} » restent, `
        + "et impossible de les retirer" };
  }
  for (let tour = 0; tour < 6; tour++) {
    let meine;
    try { meine = (await fahrtenDesTages(page)).filter((k) => k.name.includes(bs)); }
    catch (e) { return { ok: false, offen: "?", schritte, grund: `la liste des Fahrten n est pas lisible : ${String((e && e.message) || e).slice(0, 120)}` }; }
    if (!meine.length) return { ok: true, offen: 0, schritte, entfernt: schritte.length };
    const klick = await page.evaluate(({ b, idx }) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")].find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🚗");
      if (!sec) return { ok: false, grund: "le segment « 🚗 Fahrten » n est pas ouvert" };
      const c = [...sec.querySelectorAll(".uk-karte")]
        .filter((x) => !n((x.querySelector(".uk-name") || {}).innerText).startsWith("+"))
        .filter((x) => n((x.querySelector(".uk-name") || {}).innerText).includes(b))[idx];
      if (!c) return { ok: false, grund: `aucune Fahrt « ${b} » n° ${idx + 1} a l ecran` };
      const t = [...c.querySelectorAll(".uk-akt button")].find((x) => n(x.innerText) === "🗑");
      if (!t) return { ok: false, grund: "la carte n offre pas le bouton « 🗑 » (droit d ecriture du domaine ?)" };
      if (t.disabled) return { ok: false, grund: "le bouton « 🗑 » est desactive" };
      t.scrollIntoView({ block: "center", behavior: "instant" });
      t.click();
      return { ok: true, karte: n((c.querySelector(".uk-name") || {}).innerText) };
    }, { b: bs, idx: 0 });
    if (!klick.ok) return { ok: false, offen: meine.length, schritte, grund: klick.grund };
    const box = await boxAntworten(page, `BE-FG1 : Fahrt d essai posee par la recette BE le ${tag} sur son propre chantier, `
      + "retiree aussitot la mesure faite. Elle reste au Papierkorb et se restaure.",
    { spur: `[BE-FG1/fg-fahrt-anlegen ${tag}]` });
    if (!box.ok) { await boxAbbrechen(page); return { ok: false, offen: meine.length, schritte, grund: `la boite du motif du 🗑 : ${box.grund}` }; }
    let weg = false;
    for (let i = 0; i < 60 && !weg; i++) {
      await warten(400);
      try { weg = (await fahrtenDesTages(page)).filter((k) => k.name.includes(bs)).length < meine.length; } catch { weg = false; }
    }
    schritte.push({ karte: klick.karte, weg });
    if (!weg) return { ok: false, offen: meine.length, schritte, grund: "la Fahrt est encore a l ecran 24 s apres le 🗑" };
  }
  const reste = (await fahrtenDesTages(page)).filter((k) => k.name.includes(bs));
  return { ok: !reste.length, offen: reste.length, schritte,
    grund: reste.length ? `${reste.length} Fahrt(en) restent apres six retraits` : "" };
}

async function fahrtLauf(page, o, g, bs, zeit, lu) {
  const tag = tagVon(g);
  //  ⓪ CE QU UN LAUF PRECEDENT A LAISSE. Ce sont MES Fahrten (mon chantier
  //  d essai, un nom que le monde ne porte pas) : elles partent au Papierkorb
  //  avant la mesure, pour que la regle du deuxieme vehicule soit jugee sur
  //  un etat connu.
  const alt = (await fahrtenDesTages(page)).filter((k) => k.name.includes(bs));
  if (alt.length) {
    lu.vorlauf = { geste: "🗑 sur les Fahrten d essai laissees par un lauf precedent", anzahl: alt.length,
      ...(await meineFahrtenLoeschen(page, bs, tag)) };
    if (!lu.vorlauf.ok) {
      return { statut: "BLOCKED",
        grund: `${alt.length} Fahrt(en) d essai d un lauf precedent sont encore la et n ont pas pu etre retirees `
          + `(${lu.vorlauf.grund}) : la regle du deuxieme vehicule ne peut pas etre jugee sur un etat inconnu` };
    }
  }

  const vorher = await fahrtenDesTages(page);
  lu.fahrten_vorher = vorher.map((k) => k.name);
  if (vorher.some((k) => k.name.includes(bs))) {
    return { statut: "BLOCKED", grund: `le chantier d essai « ${bs} » porte encore des Fahrten apres le menage` };
  }

  // ---- ① LA PREMIERE FAHRT : le motif du 2e vehicule ne doit PAS paraitre ----
  const ort1 = `${FAHRT_ORT(g)} #1`;
  lu.erste = { abfahrtsort: ort1 };
  const f1 = await fahrtFormularFuellen(page, bs, ort1, zeit);
  lu.erste.formular = { felder_ruhe: f1.felder_ruhe, felder_nach: f1.felder_nach, ok: f1.ok };
  if (!f1.ok) return { statut: "BLOCKED", grund: f1.grund };
  lu.fahrzeuge_offen = f1.fahrzeuge_offen;
  lu.fahrzeuge_gesperrt = f1.fahrzeuge_gesperrt;
  lu.erste.gesetzt = f1.gesetzt;
  lu.erste.mehrfahrzeug_feld = { erwartet: false, gelesen: f1.mehrfeld };
  if (f1.mehrfeld) {
    return { statut: "FAIL",
      grund: `aucune Fahrt du ${tag} ne dessert « ${bs} », et le formulaire montre pourtant le champ du motif du `
        + "deuxieme vehicule (5 champs libres au lieu de 4). La regle du Bloc 25 le reserve au cas ou un autre "
        + "vehicule dessert deja la Baustelle ce jour la (FahrgemeinschaftBereich.jsx l.555-559)" };
  }
  const v1 = await fahrtVersuchen(page, bs, ort1, FAHRER_NAMEN.slice(0, 4));
  lu.erste.versuche = v1.versuche;
  if (!v1.ok) {
    const refus = (v1.versuche || []).map((v) => `${v.fahrer} : ${v.fehler || v.grund || "aucune ligne a l ecran"}`).join(" | ");
    const err = (v1.versuche || []).map((v) => v.fehler).filter(Boolean)[0];
    return { statut: err ? "BLOCKED" : "FAIL",
      grund: err ? `l application refuse la creation : ${refus}` : `aucune Fahrt n est apparue a l ecran : ${refus}` };
  }
  lu.erste.angelegt = { fahrer: v1.fahrer, name: v1.karte.name, chips: v1.karte.chips, fakten: v1.karte.fakten };
  //  Le formulaire doit s etre vide (FahrgemeinschaftBereich.jsx l.250) — et
  //  il se vide APRES la carte, pas avec elle : la carte parait des
  //  l ecriture du blob, le `setForm` vient quand `anlegen` a aussi ecrit le
  //  Verlauf. Mesure du 17.09 : lu a 1,1 s, le formulaire portait encore le
  //  chantier, et le champ du motif avec lui — la seconde Fahrt se mesurait
  //  contre un « repos » qui n en etait pas un. On attend le vide, borne ;
  //  s il ne vient pas, « Anlegen » n a pas rendu la main, et on le dit.
  const zurueck = await formularLeerAbwarten(page, 30);
  lu.erste.formular_zurueckgesetzt = zurueck.werte;
  lu.erste.formular_leer_nach_s = zurueck.dauer_s;
  lu.erste.toasts_nach_anlage = zurueck.toasts.map((t) => t.text);
  if (!zurueck.ok) {
    return { statut: "FAIL",
      grund: `la Fahrt vers « ${bs} » est a l ecran, mais le formulaire « + Neue Fahrt » garde ses valeurs `
        + `${zurueck.dauer_s} s apres (${(zurueck.werte || []).filter(Boolean).map((x) => `« ${x} »`).join(", ") || "?"}) : `
        + "le vidage de FahrgemeinschaftBereich.jsx l.250 n est pas venu — « Anlegen » n a pas rendu la main ou a jete "
        + `apres l ecriture (toasts vus : ${zurueck.toasts.map((t) => `« ${KUERZEN(t.text, 80)} »`).join(", ") || "aucun"})` };
  }

  // ---- ② LA SECONDE : le champ DOIT paraitre, et le refus DOIT venir ----
  const ort2 = `${FAHRT_ORT(g)} #2`;
  lu.zweite = { abfahrtsort: ort2 };
  const f2 = await fahrtFormularFuellen(page, bs, ort2, zeit);
  lu.zweite.formular = { felder_ruhe: f2.felder_ruhe, felder_nach: f2.felder_nach, gewartet_s: f2.gewartet_s, ok: f2.ok };
  if (!f2.ok) return { statut: "FAIL", grund: `le formulaire n est plus lisible pour la seconde Fahrt : ${f2.grund}` };
  lu.zweite.gesetzt = f2.gesetzt;
  lu.zweite.mehrfahrzeug_feld = { erwartet: true, gelesen: f2.mehrfeld };
  if (!f2.mehrfeld) {
    return { statut: "FAIL",
      grund: `une Fahrt du ${tag} dessert deja « ${bs} », et le champ « Warum ein weiteres Fahrzeug? (Pflicht) » ne `
        + `parait pas (${f2.felder_nach} champ(s) libre(s) ${f2.gewartet_s} s apres le remplissage, contre `
        + `${f2.felder_ruhe} au repos, chantier vide). Le controle du deuxieme vehicule que la fiche place dans ses `
        + "Etapes n a alors aucun moyen d etre rempli a l ecran" };
  }
  //  LE BORD, JOUE DANS LE VRAI SENS : « Anlegen » SANS le motif doit etre
  //  refuse, mot pour mot (repository.js l.64-65).
  const ohneGrund = await fahrtVersuchen(page, bs, ort2, [v1.fahrer === FAHRER_NAMEN[0] ? (FAHRER_NAMEN[1] || FAHRER_NAMEN[0]) : FAHRER_NAMEN[0]], 15);
  lu.zweite.ohne_grund = ohneGrund.versuche;
  const bordErr = (ohneGrund.versuche || []).map((v) => v.fehler).filter(Boolean)[0] || null;
  lu.zweite.refus_ohne_grund = bordErr;
  if (ohneGrund.ok) {
    return { statut: "FAIL",
      grund: `la seconde Fahrt vers « ${bs} » a ete creee SANS motif de deuxieme vehicule. Le Bloc 25 l exige `
        + "(« Für diese Baustelle fährt an dem Tag schon ein Fahrzeug — Grund für das weitere Fahrzeug ist Pflicht », "
        + "repository.js l.64-65) : la porte ne s est pas fermee" };
  }
  if (!bordErr) {
    return { statut: "FAIL",
      grund: "la seconde Fahrt sans motif n a produit NI ligne NI refus nomme : le controle du deuxieme vehicule "
        + "s est perdu en silence" };
  }
  if (!MEHRFAHRZEUG_REFUS.test(bordErr)) {
    return { statut: "FAIL",
      grund: `la seconde Fahrt sans motif a bien ete refusee, mais pas par la regle du deuxieme vehicule : `
        + `« ${KUERZEN(bordErr, 200)} »` };
  }
  //  Le motif est le DERNIER champ libre, et on ne le pose qu apres avoir
  //  COMPTE qu il y en a bien cinq.
  const jetzt = await neueFahrtLesen(page);
  lu.zweite.felder_vor_grund = jetzt.da ? jetzt.texte.length : null;
  if (!jetzt.da || jetzt.texte.length !== f2.felder_ruhe + 1) {
    return { statut: "FAIL",
      grund: `apres le refus, le formulaire ne porte plus ${f2.felder_ruhe + 1} champs libres mais `
        + `${jetzt.da ? jetzt.texte.length : "aucun"} : le champ du motif ne peut pas etre designe par sa place` };
  }
  lu.zweite.grund_gesetzt = await fahrtFeldSetzen(page, "text",
    "BE-FG1 : deuxieme voiture de la recette sur son propre chantier d essai.", jetzt.texte.length - 1);
  const v2 = await fahrtVersuchen(page, bs, ort2, FAHRER_NAMEN.slice(0, 4));
  lu.zweite.versuche = v2.versuche;
  if (!v2.ok) {
    const refus = (v2.versuche || []).map((v) => `${v.fahrer} : ${v.fehler || v.grund || "aucune ligne a l ecran"}`).join(" | ");
    return { statut: "FAIL",
      grund: `le motif du deuxieme vehicule est rempli et la seconde Fahrt n est toujours pas creee : ${refus}` };
  }
  lu.zweite.angelegt = { fahrer: v2.fahrer, name: v2.karte.name, chips: v2.karte.chips, fakten: v2.karte.fakten };

  // ---- ③ LE MAGASIN, PAS LA MEMOIRE ----
  const rl = await neuLaden(page, o, g, "🚗");
  lu.rechargement = { ok: rl.ok, grund: rl.grund || "", schreibungen: rl.schreibungen };
  if (!rl.ok) return { statut: "BLOCKED", grund: `ecran non ratteint apres le rechargement : ${rl.grund}` };
  const nachAlle = await fahrtenDesTages(page);
  lu.fahrten_nachher = nachAlle.map((k) => k.name);
  for (const [nr, ort, fahrer] of [[1, ort1, v1.fahrer], [2, ort2, v2.fahrer]]) {
    const nach = nachAlle.find((k) => k.name.includes(bs) && k.texte.includes(ort));
    if (!nach) {
      return { statut: "FAIL",
        grund: `apres rechargement, aucune Fahrt « ${bs} » ne porte « ${ort} » : la creation n° ${nr} n a pas tenu` };
    }
    lu[`nach_neuladen_${nr}`] = { name: nach.name, chips: nach.chips, fakten: nach.fakten };
    if (!(nach.fakten || []).some((f) => f.startsWith("👤") && f.includes(fahrer))) {
      return { statut: "FAIL", grund: `la Fahrt n° ${nr} relue ne porte pas « 👤 Fahrer: ${fahrer} »` };
    }
    if (!(nach.chips || []).some((c) => c.text.includes(zeit))) {
      return { statut: "FAIL", grund: `la Fahrt n° ${nr} relue ne porte pas l heure de depart « ${zeit} »` };
    }
  }
  lu.beweis = `deux Fahrten manuelles posees sur le chantier d essai de la recette et relues apres rechargement avec `
    + `leur conducteur, leur heure et leur point de depart ; le champ du motif du deuxieme vehicule est absent a la `
    + `premiere et present a la seconde, et « Anlegen » sans motif a bien ete refuse par « ${KUERZEN(bordErr, 120)} »`;
  return { statut: "PASS", beweis: lu.beweis };
}

// ------------------------------------------------------------
//  LE FORMULAIRE « + NEUE FAHRT ». On ne vise AUCUN libelle : le champ du
//  chantier se reconnait a son `list="fg-baustellen"`, les places a leur
//  `type=number`, les deux selecteurs a ce que leurs OPTIONS contiennent
//  (des noms d hommes pour l un, des immatriculations pour l autre), et les
//  trois champs libres a leur ordre dans le document, qui ne se traduit pas.
// ------------------------------------------------------------
const neueFahrtLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🚗");
  if (!sec) return { da: false, grund: "aucune section « 🚗 » a l ecran : le segment Fahrten n est pas ouvert" };
  const c = [...sec.querySelectorAll(".uk-karte")].find((x) => n((x.querySelector(".uk-name") || {}).innerText).startsWith("+"));
  if (!c) return { da: false, grund: "la carte « + Neue Fahrt » n est pas rendue (droit d ecriture du domaine ?)" };
  const lab = (el) => { const l = el.closest("label"); return l ? n(l.innerText).split(" ").slice(0, 6).join(" ") : ""; };
  const knopf = c.querySelector(".fakt button.btn-prim");
  return {
    da: true,
    titel: n((c.querySelector(".uk-name") || {}).innerText),
    selects: [...c.querySelectorAll(".fgrid select")].map((s, i) => ({ i, label: lab(s),
      optionen: [...s.options].map((op) => ({ wert: op.value, text: n(op.text), aus: !!op.disabled })) })),
    texte: [...c.querySelectorAll('.fgrid input:not([type="number"])')].map((x, i) => ({ i, label: lab(x),
      liste: x.getAttribute("list") || "", wert: String(x.value || "") })),
    zahlen: [...c.querySelectorAll('.fgrid input[type="number"]')].map((x, i) => ({ i, label: lab(x), wert: String(x.value || "") })),
    knopf: knopf ? { text: n(knopf.innerText), aus: !!knopf.disabled } : null,
  };
});

/** Pose une valeur dans le formulaire de la Fahrt neuve.
 *   · "baustelle" : l input qui porte `list="fg-baustellen"` ;
 *   · "plaetze"   : l unique `input[type=number]` ;
 *   · "text"      : le n-ieme champ libre (0 = chantier, 1 = Abfahrt,
 *                   2 = Abfahrtsort, 3 = Ziel-Adresse, 4 = motif du 2e
 *                   vehicule quand il parait) ;
 *   · "option"    : l option qui porte EXACTEMENT ce texte, dans celui des
 *                   deux selecteurs qui la possede (un nom d homme et une
 *                   immatriculation ne se confondent pas). */
const fahrtFeldSetzen = (page, was, wert, idx = 0) => page.evaluate(({ was, wert, idx }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🚗");
  const c = sec && [...sec.querySelectorAll(".uk-karte")].find((x) => n((x.querySelector(".uk-name") || {}).innerText).startsWith("+"));
  if (!c) return { ok: false, grund: "la carte « + Neue Fahrt » n est pas rendue" };
  const poser = (el, v) => {
    el.scrollIntoView({ block: "center", behavior: "instant" });
    el.focus();
    const proto = el.tagName === "SELECT" ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, "value").set.call(el, String(v));
    if (el.tagName !== "SELECT") el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true, gelesen: String(el.value || "") };
  };
  if (was === "baustelle") {
    const el = c.querySelector('.fgrid input[list="fg-baustellen"]');
    if (!el) return { ok: false, grund: "le champ « Ziel (Baustelle) » (input[list=fg-baustellen]) manque au formulaire" };
    return poser(el, wert);
  }
  if (was === "plaetze") {
    const el = c.querySelector('.fgrid input[type="number"]');
    if (!el) return { ok: false, grund: "le champ des places (input[type=number]) manque au formulaire" };
    return poser(el, wert);
  }
  if (was === "text") {
    const els = [...c.querySelectorAll('.fgrid input:not([type="number"])')];
    const el = els[idx];
    if (!el) return { ok: false, grund: `le formulaire ne porte que ${els.length} champ(s) libre(s), pas de n° ${idx + 1}` };
    return poser(el, wert);
  }
  if (was === "option") {
    for (const s of [...c.querySelectorAll(".fgrid select")]) {
      const op = [...s.options].find((x) => n(x.text) === n(wert) || n(x.text).startsWith(n(wert)));
      if (!op) continue;
      if (op.disabled) return { ok: false, grund: `l option « ${n(op.text)} » est fermee : ${n(op.text)}` };
      return poser(s, op.value);
    }
    return { ok: false, grund: `aucun selecteur du formulaire n offre « ${wert} »` };
  }
  return { ok: false, grund: `champ inconnu : ${was}` };
}, { was, wert, idx });

/** Attend que MA Fahrt paraisse dans la liste du jour, en relevant les
 *  toasts en chemin. On mesure la LIGNE, jamais le compteur de l en tete
 *  (REZEPTE §7.17). */
async function fahrtAbwarten(page, baustelle, ort, sekunden = 45) {
  const vus = new Map();
  const t0 = Date.now();
  const fin = t0 + sekunden * 1000;
  let karte = null;
  for (;;) {
    try { for (const t of await toasts(page)) if (t && t.text) vus.set(t.typ + "|" + t.text, t); } catch { /* page occupee */ }
    try {
      const alle = (await kartenLesen(page, "🚗")) || [];
      karte = alle.find((k) => !k.name.startsWith("+") && k.name.includes(baustelle) && k.texte.includes(ort)) || null;
    } catch { karte = null; }
    if (karte || Date.now() > fin) break;
    await warten(350);
  }
  try { for (const t of await toasts(page)) if (t && t.text) vus.set(t.typ + "|" + t.text, t); } catch { /* page occupee */ }
  return { ok: !!karte, karte, toasts: [...vus.values()], dauer_s: Math.round((Date.now() - t0) / 100) / 10 };
}
