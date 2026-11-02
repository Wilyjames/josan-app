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
//  24.09.2026 — LE LOT CHANGE DE JOUR ET DE CHANTIER, ET CHAQUE PASS DEPEND
//  DESORMAIS DE LA RELECTURE DE SON RETRAIT.
//
//  CE QUE LE TROISIEME TOUR (23.09) A MESURE. Les dix rouges disaient deux
//  choses. (1) Le 07.10, jour de l horloge, ne produit plus rien de
//  confirmable : les quatre chantiers vierges tombent tous sur « UNTERWEGS …
//  fährt an diesem Tag schon mit » (M01 et M02 sont dans des Fahrten et des
//  Fahrgemeinschaften de la campagne et du lot 2 ce jour la), et les deux
//  autres portent des propositions de la campagne, qu on ne recalcule pas.
//  (2) fg-analyse lisait le selecteur de chantier AVANT que le plan soit
//  arrive : « baustellen_angeboten: [] » a 18:32:12, quand fg-bestaetigen,
//  dans la meme seconde du meme tour, en lisait six. Une lecture unique
//  d une liste chargee en tache de fond ne dit pas « vide ».
//
//  LA FICHE N EXIGE PAS LE JOUR DE L HORLOGE. « Chaque matin (ou apres un
//  changement de plan), pour un chantier donne » : le jour est un champ de
//  l ecran (`.kf-lt-akt input[type=date]`), le chantier un selecteur. Le lot
//  joue donc le JEUDI 08.10, hors de la fenetre de la campagne (24.09 au
//  07.10), sur le Kasten « BE-EL2 Probekasten 2026-10-07 » que pose
//  einsatzleiter-2 (contrat du bloc BE) : M01 Jonas Weber, conducteur
//  (vt2609-fz-05, DA-VT 2605, permis au dossier), et M02 Emre Kaya, passager
//  (ni Zuordnung ni permis dans datensatz.json : il ne conduit pas), meme
//  depart 64293 Darmstadt. Un Vorschlag de CE chantier est un objet du bloc
//  BE, jamais de la campagne : le recalculer ne peut effacer aucune ligne de
//  la campagne, et la regle « chantier vierge ou rien » du 17.09 ne s y
//  applique plus. Aucun autre chantier n est jamais analyse par ce lot.
//
//  CE DONT LE LOT DEPEND, ET QU IL NOMME QUAND CELA MANQUE :
//   · le Kasten BE-EL2 le 08.10 avec M01 et M02 (einsatzleiter-2). Le
//     selecteur est ATTENDU (240 s), jamais lu une seule fois ;
//   · les deux Schichten CONFIRMEES. Sans quoi la proposition est une
//     SIMULATION (§4), son « ✓ Bestätigen » est desactive, et le motif le
//     dit (mesure du tour 4 : M01 « 2 offen » apres la validation, M02 dont la
//     Rückmeldung est verworfen — les deux Schichten du 08.10 attendent) ;
//   · aucune Fahrgemeinschaft « Bestätigt » d un AUTRE lot qui tiendrait M01
//     ou M02 ce jour la (einsatzleiter-4 confirme le Vorschlag du 08.10 au
//     Treffpunkt « VT2609-BE-EL4 Treffpunkt ») : les regles 9/10 refuseraient
//     tout autre equipage, et ce lot ne defait pas l objet d un voisin.
//
//  LE RETRAIT. Chaque geste qui pose un fait le RETIRE par la porte de
//  l ecran, et le verdict se prononce sur la relecture de ce retrait :
//   · fg-bestaetigen  → « ↩ Bestätigung zurücknehmen » (Änderung
//     erforderlich : les deux hommes redeviennent libres, repository.js
//     `bestaetigungAufheben`) ;
//   · fg-ablehnen     → « ↩ Ablehnung aufheben », puis « ↩ Bestätigung
//     zurücknehmen » sur l equipage que la levee fait renaitre ;
//   · les cinq gestes sur un equipage confirme (fg-bestaetigung-aufheben,
//     fg-fahrer-wechseln, fg-treffpunkt-aendern, fg-problem-melden-vorschlaege,
//     fg-durchgefuehrt) reprennent LEUR carte par « ↺ wieder aktivieren »,
//     jouent, defont leur effet par la porte inverse, et rendent la carte au
//     REPOS : jamais « Bestätigt » en sortant (↩, ou ⏹ depuis Problem) ;
//   · fg-fahrt-anlegen → 🗑 vers le Papierkorb, relu dans la corbeille.
//  LE REPOS DU LOT : ses cartes du 08.10 sont « Änderung erforderlich »
//  (ambre) ou « Beendet » (gris) ; aucune ne tient un homme. C est ce qui
//  laisse einsatzleiter-4 confirmer au tour suivant, et ce lot rejouer.
//
//  LA PORTE DE RETOUR SE CONSTATE AVANT LA POSE, SANS RIEN POSER. Tous les
//  retours de la carte decidee vivent sous `darfIchSchreiben` (FgVorschlaege.jsx)
//  et sous le verrou du mois (`monatSperrePruefen`, repository.js) — le MEME
//  verrou que la pose : une pose acceptee prouve que le mois laisse passer le
//  retour. Le droit, lui, se VOIT : un bouton `[data-geste]` d une carte
//  decidee du jour, ou, a defaut, « ↩ Wiederherstellen » de la corbeille des
//  Fahrten (FahrgemeinschaftBereich.jsx), rendus sous la meme garde. Quand
//  la pose passe par « ↺ wieder aktivieren », c est ce bouton meme qui la
//  prouve. Rien de visible : BLOCKED, et le motif le dit.
//
//  LA MESURE. Chaque effet est attendu 240 s au plus SANS recharger ; le
//  guetteur de toasts (`toastsHorchen`, _rz-el-gemeinsam.mjs) est arme avant
//  chaque clic, et un refus nomme arrete l attente. A la fin du geste :
//  `schreibungenAbwarten(page, 240)`, UN rechargement, la relecture de l etat
//  final. Les boutons d une carte decidee se visent par leur `data-geste`
//  (FgVorschlaege.jsx, 17.09), qui ne se traduit pas ; une carte dont le
//  geste efface la marque se suit par sa CLE React (`key={f.id}`,
//  l identifiant de la Fahrgemeinschaft), jamais par une signature que deux
//  cartes du meme chantier et du meme conducteur partagent le 08.10.
//
//  CE QUI RESTE DANS LE MONDE, ET C EST TOUJOURS L OUVRAGE DE CE LOT :
//   · ses cartes du 08.10 au repos, marquees « VT2609-BE-FG1 2026-10-08 #n »
//     dans leur Treffpunkt, ou « VT2609-BE-FG1-ABL 2026-10-08 #n » dans la
//     ligne « ↩ Bestätigung zurückgenommen » ;
//   · la proposition du 08.10 × BE-EL2 que fg-analyse calcule : une
//     proposition se TRANCHE, elle ne se supprime pas (aucune porte a
//     l ecran), et un recalcul la redonne identique (id deterministe
//     `fgv:<jour>:<chantier>:<conducteur>`, repository.js `speichern`, qui
//     n ecrit plus rien quand le calcul ne change pas) ; fg-bestaetigen et
//     fg-ablehnen la consomment ;
//   · ses cas « sonstiges » de l onglet ⚠, clos par « ✓ klären » (lisibles
//     sous « Geklärt ») ; ses Fahrten d essai au Papierkorb, restaurables ;
//   · les cloches que la maison sonne a chaque geste (M01, M02, les deux
//     profils) : elles appartiennent au geste, pas a la recette.
//
// ------------------------------------------------------------
//  17.09.2026 — L ANALYSE EST UNE ECRITURE, ET ELLE REMPLACE.
//
//  `fgVorschlagRepository.speichern` REMPLACE tous les Vorschläge du couple
//  jour × chantier (repository.js l.631-672), et une analyse qui ne trouve
//  personne ecrit une LISTE VIDE, qui NETTOIE. Sur un chantier de la
//  campagne, relancer l analyse, c etait accepter d effacer ses propositions.
//  Depuis le 24.09 ce lot n analyse plus QUE le Kasten BE-EL2 du 08.10 : ce
//  qu il remplace est ce que le bloc BE a lui meme fait naitre.
// ------------------------------------------------------------
//
//  CE QUE LA RECETTE S INTERDIT, MEME QUAND CELA COUTE UN VERT :
//   · aucun equipage TROUVE n est repris, refuse, defait, termine ni marque
//     durchgefuehrt. Les gestes ne visent QUE la carte qui porte la marque du
//     lot, ou — quand le geste efface la marque (fg-ablehnung-aufheben) — la
//     carte dont la CLE React a ete relevee avant le geste ;
//   · aucun chantier autre que le Kasten BE-EL2 du 08.10 n est analyse ;
//   · quand la precondition manque et qu elle ne peut pas se fabriquer sans
//     toucher au monde ou a un voisin, le verdict est BLOCKED et le motif la
//     NOMME.
//
//  CE QUI EST LU DANS LE CODE, JAMAIS DEVINE :
//   · FahrgemeinschaftBereich.jsx : la coquille `.fg-bereich`, les cinq
//     segments `.seg2.wide button` prefixes de leur pictogramme (🎯 🚗 🧐 ⚠ 📊),
//     le champ de jour `.kf-lt-akt input[type=date]` ; `unterwegsFahrten`
//     (Fahrten manuelles + FG « Bestätigt ») est ce que l analyse ecarte ;
//   · FgVorschlaege.jsx : les DEUX sections se distinguent par leur `.sec-n`,
//     « 🎯 » pour les propositions et « ✓ » pour les FG decidees du jour ; la
//     carte est une `.uk-karte` a `key={id}`, le STATUT se lit a la CLASSE de
//     sa premiere `.wchip` (STATUS_FARBE : Bestätigt → green, Abgelehnt →
//     red, « Änderung erforderlich » → amber, Problem → red, Beendet →
//     slate), jamais au mot ; le formulaire de confirmation porte
//     `input.w-kurz` (Treffpunkt) et `input.w-zeit` (Abfahrt) ; une
//     proposition « Simulation » (§4) a son `.btn-dark` DESACTIVE ; les neuf
//     boutons de la carte decidee portent un `data-geste`
//     (durchfuehrung-zuruecknehmen, bestaetigung-zuruecknehmen,
//     ablehnung-aufheben, wieder-aktivieren, fahrer-wechseln, durchgefuehrt,
//     treffpunkt-aendern, problem-melden, beenden) ;
//   · Bestaetigen.jsx : la boite de la maison, `.frage-box`, son titre
//     `.modal-h b`, ses champs `input.frage-voll` / `textarea.frage-voll`, et
//     son bouton primaire `.m-actions button.btn-prim`, DESACTIVE tant qu un
//     champ Pflicht est vide. Un geste arrete sur cette boite ne rend ni
//     erreur ni compte : c est la 10e forme du faux vert.
//
//  23.09.2026 — LA BOITE PEUT PORTER DEUX CHAMPS, ET ILS SE RESSEMBLENT.
//  Les gestes destructeurs exigent un MOTIF Pflicht (`eingabe`), et certaines
//  boites gardent EN PLUS le MOT a taper (`wort`). Les deux sont des
//  `.inp.frage-voll`. Le discriminateur est STRUCTUREL : le champ du MOT est
//  un `input` avec `autocapitalize="characters"`, et son `placeholder` EST le
//  mot a taper ; le champ du MOTIF est un `textarea`, ou un `input` sans cet
//  attribut. On ne force jamais un clic sur un bouton `disabled`, et on
//  n appelle jamais la porte du magasin par dessus l ecran.
//
//   · FgProbleme.jsx : un cas OUVERT est une `.drow` a pastille `red` avec son
//     bouton `.linkbtn` « ✓ klären » ; un cas clos est une `.drow.dim` a
//     pastille `green` (les huit derniers seulement). Le retour de
//     fg-durchgefuehrt et le geste de fg-problem-melden-vorschlaege POSENT un
//     cas ouvert (`fgProblemRepository.melden`, typ « sonstiges ») : la
//     recette le lit, puis le referme, parce que ce cas est le sien ;
//   · repository.js `aktualitaetPruefen` : a l ouverture du jour, toute FG
//     « Bestätigt » dont le conducteur n est plus planifie sur le chantier
//     passe en « Problem ». fg-fahrer-wechseln ne recharge donc JAMAIS la page
//     et ne change pas de jour tant que le conducteur d origine n est pas
//     rendu ;
//   · welt.js : les permis ne sont poses QUE pour les huit hommes qui ont une
//     Zuordnung de vehicule. Les candidats conducteurs sortent donc de
//     `DATENSATZ.fahrzeugZuordnung`, jamais d un nom ecrit en dur ; les SEPT
//     autres sont le BORD de fg-fahrer-wechseln (« Kein Fahrer ohne
//     Führerschein im Dossier », logic.js `fuehrerscheinPruefen`).
// ============================================================
import { DATENSATZ, maName, norm, warten, schreibungenAbwarten } from "../_vt2609-kampagne.mjs";
import { naviZu } from "../_a9-navi.mjs";
import { tagSetzen, segmentZu, baustellenAngeboten, analysieren, warumNichts,
  bestaetigen as vorschlagBestaetigen, toasts, KOLLISION } from "../_rz-fg-gemeinsam.mjs";
import { toastsHorchen, toastsHolen } from "../_rz-el-gemeinsam.mjs";
import { waehlen, wahlOptionenLesen } from "../_hauswahl.mjs";

// ------------------------------------------------------------
//  LES CONSTANTES DU LOT.
// ------------------------------------------------------------
/** L horloge du lanceur (be-lauf, `--tag`) : la page vit ce jour la. */
const UHR_TAG = "2026-10-07";
/** Le jour de l equipage du lot : le jeudi 08.10, hors de la campagne. */
const EQUIPAGE_TAG = "2026-10-08";
const tagVon = () => EQUIPAGE_TAG;
/** Le chantier du lot : le Kasten d einsatzleiter-2. Le prefixe est une
 *  DONNEE du contrat du bloc BE, jamais un libelle traduit. */
const LOT_BAUSTELLE = /^BE-EL2\b/;
const LOT_BAUSTELLE_NOM = "BE-EL2 Probekasten 2026-10-07";
/** Les deux hommes que le contrat pose sur ce Kasten le 08.10. */
const EQUIPAGE_NAMEN = ["m01", "m02"].map(maName);
/** La marque de MON equipage, dans son Treffpunkt : « VT2609-BE-FG1
 *  2026-10-08 #n ». */
const MARKE = () => `VT2609-BE-FG1 ${EQUIPAGE_TAG}`;
/** La marque de MON refus, dans son motif (« ✗ Grund der Ablehnung: … »),
 *  puis dans celui du retour (« ↩ Bestätigung zurückgenommen: … »). */
const ABL_MARKE = () => `VT2609-BE-FG1-ABL ${EQUIPAGE_TAG}`;
/** Le chantier de MA Fahrt manuelle : un nom que le monde ne porte pas. */
const FAHRT_BAUSTELLE = () => `VT2609-BE-FG1 Probefahrt ${EQUIPAGE_TAG}`;
const FAHRT_ORT = () => `VT2609-BE-FG1 Abfahrt ${EQUIPAGE_TAG}`;
/** L empreinte de CE lauf : elle distingue, dans la corbeille et dans les
 *  motifs, ce que ce passage a pose de ce que les precedents ont laisse. */
const LAUF = new Date().toISOString().slice(0, 16).replace(/[-:]/g, "");
/** La trace du lot, suffixee a chaque motif (jamais a une donnee). */
const SPUR = (anker) => `[BE-FG1/${anker} ${EQUIPAGE_TAG} · ${LAUF}]`;
/** Ce qu un geste apprend au suivant dans le meme lauf. */
const ETAT = { kastenFehlt: false };

/** Les huit hommes qui ont un permis AU DOSSIER (welt.js : `fuehrerscheinSetzen`
 *  n est appele que pour les Zuordnungen). */
const FAHRER_IDS = [...new Set((DATENSATZ.fahrzeugZuordnung || []).map((z) => z.maId).filter(Boolean))];
const FAHRER_NAMEN = FAHRER_IDS.map(maName);
/** LES SEPT AUTRES : dans la Stammliste, donc apparies par `gleicherName`,
 *  mais SANS permis au dossier. Leur refus est le bord de fg-fahrer-wechseln,
 *  et il prouve deux choses d un coup : la porte du permis se ferme, et le nom
 *  tape a bien ete apparie a un homme (sans appariement, `fahrerId = null` et
 *  `fuehrerscheinPruefen` ne refuse rien). */
const OHNE_SCHEIN_IDS = (DATENSATZ.mitarbeiter || []).map((m) => m && m.id)
  .filter((id) => id && !FAHRER_IDS.includes(id));
const OHNE_SCHEIN_NAMEN = OHNE_SCHEIN_IDS.map(maName);
const OHNE_SCHEIN_REFUS = /ohne Führerschein im Dossier|abgelaufenem Führerschein/i;
/** Le refus du deuxieme vehicule, mot pour mot (repository.js MEHRFAHRZEUG_PFLICHT). */
const MEHRFAHRZEUG_REFUS = /schon ein Fahrzeug/i;
const MONAT_SPERRE = /geschlossen|Monatsabschluss/i;
const KOLLISION_REGEL = /Schon in einer bestätigten/i;

const N = (s) => norm(s);
const KUERZEN = (s, n = 260) => String(s == null ? "" : s).slice(0, n);
const RE_ESC = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** « … #1 » ne doit jamais mordre sur « … #10 ». */
const punktQuelle = (punkt) => RE_ESC(punkt) + "(?!\\d)";

// ------------------------------------------------------------
//  L APPROCHE : la maison, l ecran, le jour, le segment.
// ------------------------------------------------------------
async function zumBereich(page, o) {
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
    if (await page.evaluate(() => !!document.querySelector(".fg-bereich"))) {
      //  Le guetteur de toasts, pose AVANT tout geste, et reposé a chaque
      //  document neuf (toastsHorchen l inscrit aussi pour les rechargements).
      try { await toastsHorchen(page); } catch { /* l armement direct suffira au prochain appel */ }
      return { ok: true };
    }
    await warten(500);
  }
  return { ok: false, grund: "l entree « Fahrgemeinschaft » est active mais la coquille `.fg-bereich` ne se rend pas en 20 s" };
}

/** L ecran, le JOUR de l equipage, puis le segment demande (par son
 *  pictogramme, jamais par son mot). */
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

/** Attend que les ecritures soient PARTIES (240 s), recharge UNE fois, et
 *  revient au jour. C est lui qui distingue « React affiche » de « le magasin
 *  a garde ». */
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
//  CE QUE LES CARTES DISENT. `id` est la CLE React de la carte
//  (`key={f.id}` / `key={v.id}`) : l identifiant de la piece, qui ne bouge
//  pas quand son statut change et que l ecran ne traduit pas.
// ------------------------------------------------------------
const kartenLesen = (page, picto) => page.evaluate((p) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const schluessel = (el) => {
    const k = Object.keys(el).find((x) => x.startsWith("__reactFiber"));
    const f = k ? el[k] : null;
    return f && f.key != null ? String(f.key) : null;
  };
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === p);
  if (!sec) return null;
  return [...sec.querySelectorAll(".uk-karte")].map((c, i) => ({
    i,
    id: schluessel(c),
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
      titel: n(x.getAttribute("title")), aus: !!x.disabled, geste: x.getAttribute("data-geste") || "",
    })),
    texte: n(c.innerText).slice(0, 1200),
  }));
}, picto);

const statusChip = (k) => ((k && k.chips) || [])[0] || { klasse: "", text: "" };
const istGruen = (k) => /\bgreen\b/.test(statusChip(k).klasse);
const istBernstein = (k) => /\bamber\b/.test(statusChip(k).klasse);
const istRot = (k) => /\bred\b/.test(statusChip(k).klasse);
const istGrau = (k) => /\bslate\b/.test(statusChip(k).klasse);
/** La ligne du refus, « ✗ Grund der Ablehnung: … » (warnrow). */
const hatAblZeile = (k) => ((k && k.warnzeilen) || []).some((z) => z.startsWith("✗"));
/** « Problem » : rouge SANS ligne de refus (Abgelehnt est rouge AVEC). */
const istProblem = (k) => istRot(k) && !hatAblZeile(k);
/** L equipage tient ses hommes : seul « Bestätigt » compte (unterwegsFahrten,
 *  pruefeKollision). */
const haeltMaenner = (k) => istGruen(k);
/** Le jeton « ✓ durchgeführt » : vert, et le SEUL dont le texte commence par ✓. */
const istDurchgefuehrt = (k) => ((k && k.chips) || []).some((c) => /\bgreen\b/.test(c.klasse) && /^✓/.test(c.text));
const personenVon = (k) => {
  const t = ((k && k.chips) || []).map((c) => c.text).find((x) => /👥/.test(x)) || "";
  return Number((t.match(/(\d+)/) || [])[1] || 0);
};
const marktePunkt = (k, marke) => {
  const m = String((k && k.texte) || "").match(new RegExp(RE_ESC(marke) + "\\s*#\\d+"));
  return m ? m[0] : null;
};
/** « 👤 Fahrer: <nom> · 🚐 <kennzeichen> » : le nom seul. */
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
const mitfahrerVon = (k) => ((k && k.fakten) || []).filter((f) => f.startsWith("👷")).map((f) => N(f.replace("👷", "")));
const uhrzeitVon = (k) => N((((k && k.chips) || []).map((c) => c.text).find((x) => /🕓/.test(x)) || "").replace("🕓", ""));
const rang = (k) => (istGruen(k) ? 0 : istBernstein(k) ? 1 : istRot(k) ? 2 : 3);
const kurzKarte = (k) => (k ? { id: k.id, status: statusChip(k), fahrer: fahrerVon(k), treffpunkt: treffpunktVon(k),
  abfahrt: uhrzeitVon(k), personen: personenVon(k), warnzeilen: k.warnzeilen,
  gesten: (k.knoepfe || []).map((x) => x.geste).filter(Boolean) } : null);

/** La designation d une carte : `{ id }` (sa cle), ou `{ re }` (la source
 *  d une expression qui doit mordre sur son texte). Avec `re`, une carte
 *  VIVANTE passe avant une carte au repos. */
const findeKarte = (karten, sel) => {
  if (!karten || !sel) return null;
  if (sel.id) return karten.find((k) => k.id === sel.id) || null;
  const re = new RegExp(sel.re);
  return karten.filter((k) => re.test(k.texte)).sort((a, b) => rang(a) - rang(b))[0] || null;
};
const selVon = (k, punkt) => (k && k.id ? { id: k.id } : { re: punktQuelle(punkt) });

async function karteAbwarten(page, sel, sekunden = 240) {
  const t0 = Date.now();
  for (;;) {
    let k = null;
    try { k = findeKarte(await kartenLesen(page, "✓"), sel); } catch { k = null; }
    if (k || Date.now() - t0 > sekunden * 1000) return k;
    await warten(500);
  }
}

// ------------------------------------------------------------
//  LE CLIC : il vise LA carte designee, le bouton par son `data-geste`, la
//  FEUILLE (jamais l emballage), et il DIT ou il est tombe.
// ------------------------------------------------------------
const karteKnopf = (page, sel, geste) => page.evaluate(({ sel, geste }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const schluessel = (el) => {
    const k = Object.keys(el).find((x) => x.startsWith("__reactFiber"));
    const f = k ? el[k] : null;
    return f && f.key != null ? String(f.key) : null;
  };
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "✓");
  if (!sec) return { ok: false, grund: "aucune section « ✓ » (FG decidees du jour) a l ecran" };
  const alle = [...sec.querySelectorAll(".uk-karte")];
  let c = null;
  if (sel.id) {
    const t = alle.filter((x) => schluessel(x) === sel.id);
    if (t.length !== 1) return { ok: false, grund: `${t.length} carte(s) portent l identifiant « ${sel.id} » dans la section « ✓ »` };
    c = t[0];
  } else {
    const re = new RegExp(sel.re);
    const t = alle.filter((x) => re.test(n(x.innerText)));
    if (!t.length) return { ok: false, grund: `aucune carte ne repond a « ${sel.re} »` };
    const rg = (x) => {
      const ch = x.querySelector(".uk-kopf .wchip");
      const k = ch ? String(ch.className || "") : "";
      return /\bgreen\b/.test(k) ? 0 : /\bamber\b/.test(k) ? 1 : /\bred\b/.test(k) ? 2 : 3;
    };
    c = t.sort((a, b) => rg(a) - rg(b))[0];
  }
  const alleKn = [...c.querySelectorAll(".uk-akt button")];
  const beschreibung = alleKn.map((b) => ({ geste: b.getAttribute("data-geste") || "", text: n(b.innerText), aus: !!b.disabled }));
  const b = alleKn.find((x) => x.getAttribute("data-geste") === geste);
  if (!b) return { ok: false, grund: `la carte n offre pas le geste « ${geste} » (data-geste)`, knoepfe: beschreibung };
  if (b.disabled) return { ok: false, grund: `le bouton « ${geste} » est desactive (${n(b.getAttribute("title")) || "sans titre"})`, knoepfe: beschreibung };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  const r = b.getBoundingClientRect();
  const sichtbar = r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < (window.innerHeight || 0);
  b.click();
  return { ok: true, id: schluessel(c), gewaehlt: { geste, text: n(b.innerText) }, knoepfe: beschreibung,
    rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }, sichtbar };
}, { sel, geste });

// ------------------------------------------------------------
//  LA BOITE DE LA MAISON (Bestaetigen.jsx). Tant qu elle n est pas remplie
//  ET refermee, RIEN n est ecrit.
// ------------------------------------------------------------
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
 *  quand elle en exige un), verifie que le bouton primaire s ouvre, clique,
 *  et attend que la boite parte ou qu une AUTRE prenne sa place (le
 *  changement de conducteur en enchaine deux). `spur` n est suffixee QU au
 *  champ d un motif, jamais a une donnee (Treffpunkt, heure, nom). */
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
    if (schreibGrund && gesetzt.grund == null) return { ok: false, grund: "le champ du motif de la boite n est pas atteignable", box: vor };
    if (vor.wortFeld && gesetzt.wort == null) return { ok: false, grund: `le champ du mot (« ${vor.wort} ») de la boite n est pas atteignable`, box: vor };
    await warten(400);
  }
  const nach = await boxLesen(page);
  if (nach && nach.okGesperrt) {
    const leer = [];
    if (nach.feld && !String(nach.vorgabe || "").trim()) leer.push("le champ du motif est reste vide");
    if (nach.wortFeld && String(nach.wortVorgabe || "") !== String(nach.wort || "")) leer.push(`le champ du mot n a pas pris « ${nach.wort} »`);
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
      return { ok: true, box: vor, gesetzt: text, wort_gesetzt: vor.wortFeld ? vor.wort : null, folgebox: jetzt ? jetzt.titel : null };
    }
    await warten(400);
  }
  return { ok: false, grund: "la boite ne se referme pas apres le clic (24 s)", box: vor };
}

const boxAbbrechen = (page) => page.evaluate(() => {
  const b = document.querySelector(".frage-box .m-actions button.btn-ghost") || document.querySelector(".frage-box .m-x");
  if (!b) return false;
  b.click();
  return true;
});

// ------------------------------------------------------------
//  ON MESURE L EFFET, JAMAIS LE CLIC. Le guetteur est ARME AVANT le clic :
//  un toast « ok » ne vit que 2 600 ms, et une lecture faite apres coup les
//  manque. Un refus (`data-typ="err"`) vu par le guetteur arrete l attente :
//  une porte qui a refuse n ecrira rien.
// ------------------------------------------------------------
async function guetteur(page) {
  try { await toastsHorchen(page); await toastsHolen(page); } catch { /* la page se pose encore */ }
}
async function toastsEinsammeln(page, vus, neu) {
  try { for (const t of await toasts(page)) if (t && t.text) vus.set(t.typ + "|" + t.text, t); } catch { /* page occupee */ }
  try {
    for (const t of await toastsHolen(page)) {
      if (!t || !t.text) continue;
      vus.set(t.typ + "|" + t.text, t);
      if (neu) neu.push(t);
    }
  } catch { /* page occupee */ }
}
async function wirkungAbwarten(page, sel, pruef, { sekunden = 240, fehlerStopp = true } = {}) {
  const vus = new Map();
  const neu = [];
  const t0 = Date.now();
  let karte = null, erfuellt = false, fehler = null;
  for (;;) {
    await toastsEinsammeln(page, vus, neu);
    try { karte = findeKarte(await kartenLesen(page, "✓"), sel); } catch { karte = null; }
    try { erfuellt = !!(karte && pruef(karte)); } catch { erfuellt = false; }
    fehler = neu.find((t) => t.typ === "err") || null;
    if (erfuellt || (fehlerStopp && fehler) || Date.now() - t0 > sekunden * 1000) break;
    await warten(400);
  }
  await toastsEinsammeln(page, vus, neu);
  if (!fehler) fehler = neu.find((t) => t.typ === "err") || null;
  return { ok: erfuellt, karte, toasts: [...vus.values()], fehler, dauer_s: Math.round((Date.now() - t0) / 100) / 10 };
}
async function toastsSammeln(page, ms = 3000) {
  const vus = new Map();
  const fin = Date.now() + ms;
  do {
    await toastsEinsammeln(page, vus, null);
    await warten(350);
  } while (Date.now() < fin);
  return [...vus.values()];
}
const fehlerToast = (ts) => (ts || []).find((t) => t.typ === "err") || null;
const istKollision = (ts) => (ts || []).some((t) => KOLLISION.test(t.text));

/** UN geste sur une carte decidee : le guetteur, le clic par `data-geste`,
 *  les boites dans l ordre (`motif: true` pour le champ qui recoit la trace),
 *  puis l EFFET attendu sur la carte designee. Rend la mesure entiere. */
async function gesteSpielen(page, sel, geste, { boxen = [], pruef, anker, sekunden = 240 } = {}) {
  await guetteur(page);
  const klick = await karteKnopf(page, sel, geste);
  if (!klick.ok) return { ok: false, gespielt: false, geste, klick, grund: klick.grund };
  if (klick.sichtbar === false) return { ok: false, gespielt: false, geste, klick, grund: `le bouton « ${geste} » a ete clique hors cadre : un clic hors ecran reste vert` };
  const antworten = [];
  for (const bx of boxen) {
    const a = await boxAntworten(page, bx.wert, { spur: bx.motif ? SPUR(anker) : null });
    antworten.push({ titel: a.box && a.box.titel, ok: a.ok, grund: a.grund || "", folgebox: a.folgebox || null });
    if (!a.ok) {
      await boxAbbrechen(page);
      return { ok: false, gespielt: false, geste, klick, antworten, grund: `la boite « ${(a.box && a.box.titel) || "?"} » : ${a.grund}` };
    }
  }
  const w = await wirkungAbwarten(page, sel, pruef, { sekunden });
  return { ok: w.ok, gespielt: true, geste, klick: { gewaehlt: klick.gewaehlt, rect: klick.rect }, antworten,
    karte: w.karte, toasts: w.toasts, fehler: w.fehler ? w.fehler.text : null, dauer_s: w.dauer_s,
    grund: w.ok ? "" : (w.fehler ? `l application refuse « ${geste} » : « ${w.fehler.text} »`
      : `l effet de « ${geste} » n est pas lu sur la carte apres ${w.dauer_s} s`) };
}
const kurz = (r) => (r ? { geste: r.geste, ok: r.ok, gespielt: r.gespielt, dauer_s: r.dauer_s, fehler: r.fehler || null,
  boites: (r.antworten || []).map((a) => a.titel), grund: r.grund || "", karte: kurzKarte(r.karte) } : null);

// ------------------------------------------------------------
//  L ONGLET « ⚠ Probleme ». L etat se lit a la CLASSE de la rangee et a la
//  couleur de sa pastille, jamais au mot.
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
    geklaert: r.classList.contains("dim") && !!r.querySelector(".wchip.green"),
    knopf: !!r.querySelector(".linkbtn"),
  }));
});

async function problemeAbwarten(page, marke, pruef, sekunden = 240) {
  const t0 = Date.now();
  let zeilen = null, meins = null;
  for (;;) {
    try { zeilen = await problemeLesen(page); } catch { zeilen = null; }
    meins = (zeilen || []).find((z) => z.text.includes(marke)) || null;
    if ((meins && pruef(meins)) || Date.now() - t0 > sekunden * 1000) break;
    await warten(500);
  }
  return { zeilen, meins, ok: !!(meins && pruef(meins)), dauer_s: Math.round((Date.now() - t0) / 100) / 10 };
}

/** Referme UN cas que la recette a elle meme ouvert, reconnu au texte
 *  qu elle y a ecrit. Il reste lisible sous « Geklärt » : rien n est efface. */
async function problemKlaeren(page, marke, loesung, anker) {
  await guetteur(page);
  const klick = await page.evaluate((m) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sec = [...document.querySelectorAll("section.sec")]
      .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "⚠");
    if (!sec) return { ok: false, grund: "l onglet « ⚠ Probleme » n est pas ouvert" };
    const r = [...sec.querySelectorAll(".sec-b .drow")]
      .find((x) => !x.classList.contains("dim") && n(x.innerText).includes(m));
    if (!r) return { ok: false, grund: `aucun cas OUVERT ne porte « ${m} »` };
    const b = r.querySelector(".linkbtn");
    if (!b) return { ok: false, grund: "le cas n offre pas de bouton « ✓ klären »" };
    b.scrollIntoView({ block: "center", behavior: "instant" });
    b.click();
    return { ok: true, text: n(r.innerText).slice(0, 200) };
  }, marke);
  if (!klick.ok) return { ok: false, grund: klick.grund };
  const box = await boxAntworten(page, loesung, { spur: SPUR(anker) });
  if (!box.ok) { await boxAbbrechen(page); return { ok: false, grund: `la boite de la solution n a pas ete remplie : ${box.grund}`, klick }; }
  const w = await problemeAbwarten(page, marke, (z) => z.geklaert, 240);
  if (w.ok) return { ok: true, klick, zeile: KUERZEN(w.meins.text, 200), dauer_s: w.dauer_s };
  return { ok: false, klick, grund: w.meins ? `le cas est reste OUVERT ${w.dauer_s} s apres « ✓ klären »`
    : "le cas a disparu de l onglet au lieu de passer sous « Geklärt »" };
}

// ------------------------------------------------------------
//  LE CHANTIER DU LOT, ATTENDU. `baustellenMitBedarf` se calcule sur
//  `weeks`, qui arrive en tache de fond : tant qu il manque, le selecteur dit
//  « niemand zu zweit », exactement comme un jour vide. On attend donc
//  l option BE-EL2, borne ; une absence apres l attente se DIT. Quand un
//  geste precedent du meme lauf a deja attendu en vain, les suivants ne
//  reattendent que 30 s.
// ------------------------------------------------------------
async function lotBaustelle(page) {
  const t0 = Date.now();
  const max = ETAT.kastenFehlt ? 30 : 240;
  let angeboten = [];
  for (;;) {
    try { angeboten = await baustellenAngeboten(page); } catch { angeboten = []; }
    const b = angeboten.find((x) => LOT_BAUSTELLE.test(x.text));
    const gewartet_s = Math.round((Date.now() - t0) / 100) / 10;
    if (b) {
      ETAT.kastenFehlt = false;
      return { ok: true, text: b.text, name: N(b.text.replace(/\s*\(\d+\s*👷\)\s*$/, "")),
        anzahl: Number((b.text.match(/\((\d+)\s*👷\)/) || [])[1] || 0), angeboten: angeboten.map((x) => x.text), gewartet_s };
    }
    if (Date.now() - t0 > max * 1000) {
      ETAT.kastenFehlt = true;
      return { ok: false, angeboten: angeboten.map((x) => x.text), gewartet_s,
        grund: `le selecteur de chantier du ${EQUIPAGE_TAG} n offre pas le Kasten « ${LOT_BAUSTELLE_NOM} » apres ${gewartet_s} s `
          + `(offert : ${angeboten.map((x) => `« ${x.text} »`).join(", ") || "rien — « niemand zu zweit »"}). L equipage du lot `
          + "(M01 Jonas Weber conducteur, M02 Emre Kaya passager, meme depart 64293 Darmstadt, tous deux confirmes) est pose "
          + "par einsatzleiter-2, qui joue avant ce profil (contrat du bloc BE) : sans ce Kasten le 08.10, ce lot n a aucun "
          + "objet a lui, et il ne recalcule aucun chantier de la campagne." };
    }
    await warten(1000);
  }
}

/** Qui TIENT M01 ou M02 le 08.10 : les FG « Bestätigt » ou ils sont
 *  conducteur ou passager. Les miennes portent ma marque ; les autres
 *  appartiennent a un voisin. */
async function halterLesen(page) {
  const karten = (await kartenLesen(page, "✓")) || [];
  const unsere = (nm) => EQUIPAGE_NAMEN.some((x) => N(x) === N(nm));
  const haelt = (k) => haeltMaenner(k) && (unsere(fahrerVon(k)) || mitfahrerVon(k).some(unsere));
  const gruen = karten.filter(haelt);
  const meine = gruen.filter((k) => k.texte.includes(MARKE()) || k.texte.includes(ABL_MARKE()));
  const fremd = gruen.filter((k) => !meine.includes(k));
  return { karten, meine, fremd };
}
const fremdGrund = (fremd) => `M01 et/ou M02 sont tenus le ${EQUIPAGE_TAG} par ${fremd.length} Fahrgemeinschaft(en) « Bestätigt » `
  + "qui ne portent PAS la marque de ce lot : "
  + fremd.map((k) => `« ${k.name} · 👤 ${fahrerVon(k) || "?"} · 📍 ${treffpunktVon(k) || "sans Treffpunkt"} »`).join(" ; ")
  + ". Les regles 9/10 (pruefeKollision, repository.js) refusent alors tout autre equipage de ces hommes ce jour la, et "
  + "l analyse les ecarte (« fährt an diesem Tag schon mit »). Ce lot ne defait pas l objet d un autre lot : celui qui "
  + "l a pose (einsatzleiter-4 confirme le Vorschlag du 08.10 au Treffpunkt « VT2609-BE-EL4 Treffpunkt ») doit le rendre "
  + "par « ↩ Bestätigung zurücknehmen » apres sa relecture. Une carte « Bestätigt » SANS Treffpunkt peut aussi etre "
  + "l equipage ne d un refus leve par un lauf interrompu de ce lot : le FAIL de ce lauf-la le nomme par son identifiant.";

// ------------------------------------------------------------
//  LA PORTE DE RETOUR, CONSTATEE AVANT LA POSE, SANS RIEN POSER.
// ------------------------------------------------------------
async function rueckwegRecht(page, zurueck = "🎯") {
  const hier = await page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sec = [...document.querySelectorAll("section.sec")]
      .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "✓");
    const b = sec ? sec.querySelector(".uk-akt button[data-geste]") : null;
    return b ? { geste: b.getAttribute("data-geste"), text: n(b.innerText) } : null;
  });
  if (hier) {
    return { ok: true, wie: `bouton [data-geste=${hier.geste}] d une carte decidee du ${EQUIPAGE_TAG}, rendu sous `
      + "`darfIchSchreiben` (FgVorschlaege.jsx) : la garde meme des retours de la carte" };
  }
  const seg = await segmentZu(page, "🚗");
  const dort = seg ? await page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sec = [...document.querySelectorAll("section.sec")]
      .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🚗");
    if (!sec) return null;
    //  Sous un <details> ferme, innerText est vide : on compte les NOEUDS.
    return {
      wiederherstellen: sec.querySelectorAll("details .linkbtn").length,
      bearbeiten: [...sec.querySelectorAll(".uk-akt button")].filter((b) => (b.textContent || "").trim().startsWith("✎")).length,
    };
  }) : null;
  if (zurueck && zurueck !== "🚗") await segmentZu(page, zurueck);
  if (dort && (dort.wiederherstellen || dort.bearbeiten)) {
    return { ok: true, wie: `${dort.wiederherstellen} bouton(s) « ↩ Wiederherstellen » de la corbeille et ${dort.bearbeiten} `
      + "« ✎ Fahrt bearbeiten », rendus sous `darfIchSchreiben` (FahrgemeinschaftBereich.jsx) — la meme matrice "
      + "`darfSchreiben(\"fahrgemeinschaft\", drole, schreibRechte)` que les retours" };
  }
  return { ok: false, lu: dort,
    grund: "la porte de retour n est constatable NULLE PART avant la pose : aucune carte decidee du jour ne porte un "
      + "bouton `data-geste`, et ni la corbeille des Fahrten ni une Fahrt du jour n offrent un geste rendu sous "
      + "`darfIchSchreiben`. Poser sans l avoir vue, c est risquer un fait sans retour (regle du bloc BE)." };
}

// ------------------------------------------------------------
//  UNE PROPOSITION FRAICHE DU KASTEN BE-EL2, CALCULEE PAR LA RECETTE.
// ------------------------------------------------------------
/** Le nombre de propositions que l application ANNONCE au bout du calcul
 *  (« Analyse aktualisiert ✓ — n Vorschlag/Vorschläge », FgVorschlaege.jsx) :
 *  le chiffre ne se traduit pas. L annonce compte ce que fgAnalyse a CALCULE,
 *  pas ce que `speichern` a GARDE — et `speichern` rend [] sans un mot quand le
 *  mois est clos (repository.js, Gate Sweep ④). Une annonce que l ecran ne
 *  redit pas est donc un fait a nommer, jamais une preuve. */
const angekuendigt = (ts) => {
  const t = (ts || []).find((x) => x.typ !== "err" && /✓\s*—\s*\d+/.test(x.text));
  return t ? Number((t.text.match(/✓\s*—\s*(\d+)/) || [])[1]) : null;
};
const STILLE_SPERRE = (n, bs) => `l application annonce ${n} proposition(s) calculee(s) pour ${bs} le ${EQUIPAGE_TAG}, et l ecran `
  + "n en montre AUCUNE : `fgVorschlagRepository.speichern` rend [] sans rien ecrire quand le mois est clos (repository.js, "
  + "« un mois clos ne reçoit plus de propositions »), et l annonce compte le calcul, pas l ecriture. Le mois 2026-10 doit "
  + "etre rouvert (Vorspiel de be-treiben, chefin-monat-oeffnen)";

async function vorschlaegeDesLots(page, name) {
  return ((await kartenLesen(page, "🎯")) || []).filter((v) => v.name.includes(name));
}
/** La proposition source quitte la file APRES la carte decidee : `bestaetigen`
 *  et `ablehnen` ecrivent la Fahrgemeinschaft (la carte parait des ce blob),
 *  PUIS `fgVorschlagRepository.entfernen`. Une lecture unique au moment ou la
 *  carte parait dirait « restee dans la file » pour une file qui se vide. On
 *  attend donc le fait, borne. */
async function quelleWegAbwarten(page, name, id, sekunden = 240) {
  if (!id) return false;
  const t0 = Date.now();
  for (;;) {
    let weg = false;
    try { weg = !(await vorschlaegeDesLots(page, name)).some((v) => v.id === id); } catch { weg = false; }
    if (weg) return true;
    if (Date.now() - t0 > sekunden * 1000) return false;
    await warten(500);
  }
}
async function frischerVorschlag(page) {
  const bs = await lotBaustelle(page);
  if (!bs.ok) return { ok: false, grund: bs.grund, angeboten: bs.angeboten, analysen: [] };
  const halter = await halterLesen(page);
  if (halter.fremd.length) return { ok: false, fremd: true, angeboten: bs.angeboten, analysen: [], grund: fremdGrund(halter.fremd) };
  if (halter.meine.length) {
    return { ok: false, meinGruen: true, angeboten: bs.angeboten, analysen: [],
      grund: `${halter.meine.length} equipage(s) de ce lot tiennent encore M01/M02 (${halter.meine.map((k) => k.id).join(", ")}) : ils devaient etre rendus au repos avant l analyse` };
  }
  await guetteur(page);
  const an = await analysieren(page, bs.name, { sekunden: 240 });
  const ts = await toastsSammeln(page, 1500);
  const analysen = [{ baustelle: bs.name, lauf: an.lauf, fertig: an.fertig !== false, grund: an.grund || "",
    toasts: ts.map((t) => `${t.typ}: ${KUERZEN(t.text, 120)}`) }];
  if (!an.gewaehlt || !an.lauf || an.fertig === false) {
    return { ok: false, analysen, angeboten: bs.angeboten, grund: `l analyse du ${EQUIPAGE_TAG} sur ${bs.name} n a pas abouti : ${an.grund || "cause non rendue"}` };
  }
  const nach = await vorschlaegeDesLots(page, bs.name);
  const conf = nach.find((v) => v.knoepfe.some((x) => /btn-dark/.test(x.klasse) && !x.aus));
  if (conf) return { ok: true, i: conf.i, karte: conf, bName: bs.name, analysen, angeboten: bs.angeboten };
  const n = angekuendigt(ts);
  if (n && !nach.length) return { ok: false, stille: true, analysen, angeboten: bs.angeboten, grund: STILLE_SPERRE(n, bs.name) };
  const warum = await warumNichts(page);
  const sim = nach.find((v) => v.knoepfe.some((x) => /btn-dark/.test(x.klasse) && x.aus));
  if (sim) {
    const titel = (sim.knoepfe.find((x) => /btn-dark/.test(x.klasse)) || {}).titel || "";
    return { ok: false, simulation: true, analysen, angeboten: bs.angeboten, warum,
      grund: `la proposition calculee pour ${bs.name} le ${EQUIPAGE_TAG} (« ${KUERZEN(sim.texte, 160)} ») n est PAS confirmable : `
        + `son « ✓ Bestätigen » est desactive (title « ${titel} ») — §4, une Schicht NON confirmee fait une SIMULATION `
        + "(FgVorschlaege.jsx : `disabled={!!v.simulation}` ; repository.js `bestaetigen` refuse de meme). La precondition "
        + "est la confirmation des Schichten de M01 ET de M02 du 08.10 sur ce Kasten (contrat einsatzleiter-2 : « tous deux "
        + "CONFIRMES » ; mesure du tour 4 : einsatzleiter-unbest-valider FAIL, la Schicht BE-EL2 de M01 reste en attente, et "
        + "la Rückmeldung de M02 est verworfen). Confirmer une Schicht n est pas le domaine de ce profil." };
  }
  return { ok: false, analysen, angeboten: bs.angeboten, warum,
    grund: `l analyse du ${EQUIPAGE_TAG} sur ${bs.name} ne produit aucune proposition`
      + (warum.panel ? ` ; l ecran dit : « ${KUERZEN(warum.panel, 300)} »` : "")
      + (warum.vide ? ` ; etat vide : « ${KUERZEN(warum.vide, 160)} »` : "") };
}

/** Le prochain numero de ma marque : le plus grand deja pose, plus un. */
async function naechsteMarke(page, marke) {
  const alle = (await kartenLesen(page, "✓")) || [];
  const re = new RegExp(RE_ESC(marke) + "\\s*#(\\d+)", "g");
  let max = 0;
  for (const k of alle) for (const m of k.texte.matchAll(re)) max = Math.max(max, Number(m[1]) || 0);
  return `${marke} #${max + 1}`;
}

// ------------------------------------------------------------
//  LE REPOS ET LA REPRISE DE MA CARTE — ses propres portes, toujours.
// ------------------------------------------------------------
/** Rend MA carte au repos : « Bestätigt » → ↩ Bestätigung zurücknehmen
 *  (ambre) ; « Problem » → ⏹ (gris). Ambre, gris et « Abgelehnt » ne tiennent
 *  personne : c est le repos. */
async function zurRuhe(page, sel, anker, motif) {
  const schritte = [];
  for (let tour = 0; tour < 3; tour++) {
    const k = findeKarte(await kartenLesen(page, "✓"), sel);
    if (!k) return { ok: false, schritte, grund: "la carte a disparu de la section « ✓ »" };
    if (!istGruen(k) && !istProblem(k)) return { ok: true, schritte, karte: k, zustand: statusChip(k).text };
    const geste = istGruen(k) ? "bestaetigung-zuruecknehmen" : "beenden";
    const r = await gesteSpielen(page, sel, geste, { boxen: [{ wert: motif, motif: true }], anker,
      pruef: geste === "beenden" ? istGrau : istBernstein });
    schritte.push(kurz(r));
    if (!r.ok) return { ok: false, schritte, grund: r.grund };
  }
  return { ok: false, schritte, grund: "trois tours sans atteindre l etat de repos" };
}

/** Reprend MA carte au repos : ambre ou gris → ↺ (vert) ; Problem → ⏹ puis ↺.
 *  ↺ vit sous la meme garde que ↩ : le bouton meme est la preuve que la porte
 *  de retour existe pour ce profil. */
async function reaktivieren(page, sel, anker, punkt) {
  const schritte = [];
  for (let tour = 0; tour < 3; tour++) {
    const k = findeKarte(await kartenLesen(page, "✓"), sel);
    if (!k) return { ok: false, schritte, grund: `ma carte « ${punkt} » a disparu de la section « ✓ »` };
    if (istGruen(k)) return { ok: true, schritte, karte: k };
    if (istRot(k) && hatAblZeile(k)) return { ok: false, schritte, grund: "ma carte est « Abgelehnt » : elle ne se reprend pas par ↺" };
    const geste = istProblem(k) ? "beenden" : "wieder-aktivieren";
    const motif = geste === "beenden"
      ? `${punkt} : le Problem pose par la recette est ferme avant la reprise.`
      : `${punkt} : l equipage de la recette est repris pour jouer ${anker} (les regles 9/10 sont rejouees).`;
    const r = await gesteSpielen(page, sel, geste, { boxen: [{ wert: motif, motif: true }], anker,
      pruef: geste === "beenden" ? istGrau : istGruen });
    schritte.push(kurz(r));
    if (!r.ok) {
      const kollision = r.fehler && KOLLISION_REGEL.test(r.fehler);
      return { ok: false, kollision, monat: !!(r.fehler && MONAT_SPERRE.test(r.fehler)), schritte,
        grund: kollision ? `la reprise de ma carte est refusee par les regles 9/10 : « ${r.fehler} » — un autre equipage tient M01/M02 le ${EQUIPAGE_TAG}` : r.grund };
    }
  }
  return { ok: false, schritte, grund: "ma carte n est pas revenue a « Bestätigt » en trois tours" };
}

/** Un lauf interrompu a pu laisser MON equipage « Bestätigt » : il tient
 *  les deux hommes, on le rend au repos (c est MON objet, reconnu a MA marque). */
async function meineGruenenZurRuhe(page, anker) {
  const halter = await halterLesen(page);
  const schritte = [];
  for (const k of halter.meine) {
    const punkt = marktePunkt(k, MARKE()) || marktePunkt(k, ABL_MARKE()) || MARKE();
    const r = await zurRuhe(page, selVon(k, punkt), anker, `${punkt} : equipage de la recette laisse « Bestätigt » par un lauf interrompu, rendu au repos.`);
    schritte.push({ id: k.id, punkt, ok: r.ok, grund: r.grund || "" });
    if (!r.ok) return { ok: false, schritte, grund: `mon equipage « ${punkt} » tient encore M01/M02 et ne se rend pas au repos : ${r.grund}` };
  }
  return { ok: true, schritte };
}

/** Une confirmation qui ne s est pas lue verte dans le delai peut encore
 *  aboutir : si la carte marquee parait « Bestätigt », elle est rendue au
 *  repos avant le verdict, pour ne jamais sortir en tenant les deux hommes. */
async function nachsorgen(page, punkt, anker) {
  let k = null;
  try { k = findeKarte(await kartenLesen(page, "✓"), { re: punktQuelle(punkt) }); } catch { k = null; }
  if (!k || !istGruen(k)) return { noetig: false };
  const r = await zurRuhe(page, selVon(k, punkt), anker, `${punkt} : equipage de la recette dont la confirmation a ete lue en retard, rendu au repos.`);
  return { noetig: true, ok: r.ok, grund: r.grund || "" };
}

// ------------------------------------------------------------
//  MON EQUIPAGE, POSE S IL MANQUE (analyse du Kasten BE-EL2, puis ✓).
// ------------------------------------------------------------
async function fgAnlegen(page) {
  const frisch = await frischerVorschlag(page);
  if (!frisch.ok) return { ok: false, grund: frisch.grund, analysen: frisch.analysen, angeboten: frisch.angeboten };
  const punkt = await naechsteMarke(page, MARKE());
  await guetteur(page);
  const b = await vorschlagBestaetigen(page, frisch.i, { treffpunkt: punkt, beweis: { name: frisch.bName, treffpunkt: punkt }, sekunden: 240 });
  if (!b.ok) return { ok: false, grund: `la confirmation ne s ouvre pas : ${b.grund}`, bestaetigung: b, punkt };
  if (b.formular === false || !b.bestaetigt) return { ok: false, grund: b.grund || "le formulaire Treffpunkt ne se remplit pas", bestaetigung: b, punkt };
  const err = fehlerToast(b.toasts);
  if (err) return { ok: false, grund: `l application refuse la confirmation : « ${err.text} »`, bestaetigung: b, punkt };
  const w = await wirkungAbwarten(page, { re: punktQuelle(punkt) }, (k) => istGruen(k));
  if (!w.ok) {
    const nach = w.fehler ? { noetig: false } : await nachsorgen(page, punkt, "vorlauf");
    return { ok: false, punkt, toasts: w.toasts, nachsorge: nach,
      grund: w.fehler ? `l application refuse la confirmation : « ${w.fehler.text} »`
        : `l equipage confirme au Treffpunkt « ${punkt} » ne parait pas en vert dans la section « ✓ » (${w.dauer_s} s)`
          + (nach.noetig ? ` ; paru ensuite, il a ${nach.ok ? "ete rendu au repos" : `PAS pu etre rendu au repos (${nach.grund})`}` : "") };
  }
  return { ok: true, karte: w.karte, punkt, baustelle: frisch.bName, toasts: w.toasts,
    wie: `equipage fabrique sur ${frisch.bName} le ${EQUIPAGE_TAG} par l analyse, puis confirme au Treffpunkt « ${punkt} »` };
}

/** MA carte, presente et VERTE, pour les cinq gestes qui travaillent sur un
 *  equipage confirme. `vorher` est l etat trouve : le geste y rendra sa carte
 *  (au repos), jamais « Bestätigt ». */
async function fgSichern(page, o, g, anker) {
  const auf = await zumTag(page, o, g, "🎯");
  if (!auf.ok) return { ok: false, grund: auf.grund };
  const bs = await lotBaustelle(page);
  if (!bs.ok) return { ok: false, grund: bs.grund, angeboten: bs.angeboten };
  const halter = await halterLesen(page);
  if (halter.fremd.length) return { ok: false, grund: fremdGrund(halter.fremd) };
  const re = new RegExp(RE_ESC(MARKE()) + "\\s*#\\d+");
  const meine = halter.karten.filter((k) => re.test(treffpunktVon(k) || "")).sort((a, b) => rang(a) - rang(b));
  const k = meine[0] || null;
  if (k) {
    const punkt = marktePunkt(k, MARKE()) || MARKE();
    const sel = selVon(k, punkt);
    const vorher = statusChip(k);
    if (istGruen(k)) {
      return { ok: true, karte: k, punkt, sel, vorher, baustelle: bs.name,
        wie: "equipage de la recette trouve « Bestätigt » (un lauf interrompu l a laisse) : le geste le rendra au repos" };
    }
    const hoch = await reaktivieren(page, sel, anker, punkt);
    if (!hoch.ok) return { ok: false, grund: `ma carte « ${punkt} » ne se reprend pas : ${hoch.grund}`, schritte: hoch.schritte };
    return { ok: true, karte: hoch.karte, punkt, sel, vorher, baustelle: bs.name, schritte: hoch.schritte,
      wie: `carte de la recette « ${punkt} » reprise de « ${vorher.text} » par ses propres portes (${hoch.schritte.map((s) => s.geste).join(" puis ")}) ; `
        + "la porte de retour est prouvee par le bouton ↺ lui meme (meme garde `darfIchSchreiben`, meme verrou du mois que ↩)" };
  }
  const rw = await rueckwegRecht(page, "🎯");
  if (!rw.ok) return { ok: false, grund: rw.grund };
  const neu = await fgAnlegen(page);
  if (!neu.ok) return { ok: false, grund: `mon equipage manque et ne peut pas etre fabrique : ${neu.grund}`, analysen: neu.analysen, angeboten: neu.angeboten };
  return { ok: true, karte: neu.karte, punkt: neu.punkt, sel: selVon(neu.karte, neu.punkt), vorher: null,
    baustelle: neu.baustelle, wie: `${neu.wie} ; porte de retour constatee avant : ${rw.wie}` };
}

/** Rend la carte au repos a la fin d un geste, puis UN rechargement et la
 *  relecture de l etat final. Commun aux cinq gestes sur equipage confirme. */
async function abschliessen(page, o, g, sel, anker, punkt, lu) {
  const ruhe = await zurRuhe(page, sel, anker, `${punkt} : equipage de la recette rendu au repos apres ${anker} (les deux hommes redeviennent libres).`);
  lu.repos = { ok: ruhe.ok, grund: ruhe.grund || "", schritte: ruhe.schritte, zustand: ruhe.zustand || null };
  const rl = await neuLaden(page, o, g, "🎯");
  lu.rechargement = { ok: rl.ok, grund: rl.grund || "", schreibungen: rl.schreibungen };
  const nach = rl.ok ? await karteAbwarten(page, sel, 240) : null;
  lu.nach_neuladen = kurzKarte(nach);
  return { ruhe, rl, nach };
}
/** Le residu, dit pour qu un humain le retrouve et le rende. */
const restText = (punkt, ruhe) => `la carte « ${punkt} » n a pas pu etre rendue au repos (${ruhe ? ruhe.grund : "non tente"}) : `
  + `RESIDU, elle n est pas au repos le ${EQUIPAGE_TAG} (encore « Bestätigt », qui tient M01/M02, ou « Problem ») ; `
  + `« ↩ Bestätigung zurücknehmen » (ou ⏹ depuis « Problem ») sur la carte au Treffpunkt « ${punkt} » l y rend`;
const restGrund = (punkt, ruhe) => (ruhe && ruhe.ok ? "" : ` — ET ${restText(punkt, ruhe)}`);
const gruenRest = (punkt) => `. RESIDU : l equipage « ${punkt} » reste « Bestätigt » le ${EQUIPAGE_TAG} et tient M01/M02 ; `
  + "il se rend par « ↩ Bestätigung zurücknehmen » sur sa carte";

// ------------------------------------------------------------
//  LE REFUS : pose sur une proposition que la recette vient de calculer, et
//  son retour (↩ Ablehnung aufheben, puis ↩ Bestätigung zurücknehmen sur
//  l equipage que la levee fait renaitre).
// ------------------------------------------------------------
const ablehnenKlick = (page, i) => page.evaluate((idx) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🎯");
  const c = sec && [...sec.querySelectorAll(".uk-karte")][idx];
  if (!c) return { ok: false, grund: `aucune proposition n° ${idx + 1} dans la section « 🎯 »` };
  //  Sur une proposition NON ouverte en confirmation, la rangee ne porte que
  //  deux boutons : `.btn-dark` (✓ Bestätigen) et `.btn-ghost` (✗ Ablehnen).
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

async function ablehnungPosten(page, anker) {
  const frisch = await frischerVorschlag(page);
  if (!frisch.ok) return { ok: false, grund: frisch.grund, analysen: frisch.analysen, angeboten: frisch.angeboten, simulation: !!frisch.simulation, fremd: !!frisch.fremd };
  const serie = await naechsteMarke(page, ABL_MARKE());
  const quelleId = frisch.karte.id;
  await guetteur(page);
  const klick = await ablehnenKlick(page, frisch.i);
  if (!klick.ok) return { ok: false, grund: klick.grund, klick, serie };
  if (klick.sichtbar === false) return { ok: false, grund: "le bouton de refus a ete clique hors cadre", klick, serie };
  const grundText = `${serie} : refus pose par la recette BE sur une proposition qu elle vient de calculer.`;
  const box = await boxAntworten(page, grundText, { spur: SPUR(anker) });
  if (!box.ok) { await boxAbbrechen(page); return { ok: false, grund: `la boite du motif de refus n a pas ete remplie : ${box.grund}`, klick, box, serie }; }
  const w = await wirkungAbwarten(page, { re: punktQuelle(serie) }, (k) => istRot(k) && hatAblZeile(k));
  if (!w.ok) {
    return { ok: false, serie, klick, box, toasts: w.toasts, fehler: w.fehler ? w.fehler.text : null,
      grund: w.fehler ? `l application refuse le refus : « ${w.fehler.text} »`
        : `aucune carte rouge portant « ${serie} » dans la section « ✓ » apres ${w.dauer_s} s` };
  }
  const weg = await quelleWegAbwarten(page, frisch.bName, quelleId);
  const nachher = await vorschlaegeDesLots(page, frisch.bName);
  return { ok: true, serie, grundText, karte: w.karte, sel: selVon(w.karte, serie), klick, box, toasts: w.toasts,
    baustelle: frisch.bName, quelle_id: quelleId, vorschlag_vorher: KUERZEN(frisch.karte.texte, 300),
    vorschlag_weg: weg, vorschlaege_nachher: nachher.map((v) => v.id) };
}

async function ablehnungZurueck(page, sel, serie, anker) {
  const auf = await gesteSpielen(page, sel, "ablehnung-aufheben", {
    boxen: [{ wert: `${serie} : le refus pose par la recette BE est leve (porte de retour de fg-ablehnen).`, motif: true }],
    anker, pruef: (k) => istGruen(k) && !hatAblZeile(k) });
  if (!auf.ok) {
    const kollision = !!(auf.fehler && KOLLISION_REGEL.test(auf.fehler));
    const monat = !!(auf.fehler && MONAT_SPERRE.test(auf.fehler));
    return { ok: false, blockiert: kollision || monat || !auf.gespielt, schritt: "ablehnung-aufheben", auf: kurz(auf),
      grund: `${auf.grund}${kollision ? " (regles 9/10 : un autre equipage tient M01/M02 ce jour la)" : ""}. `
        + `La carte « ${serie} » reste « Abgelehnt » : elle ne tient personne.` };
  }
  const zu = await gesteSpielen(page, sel, "bestaetigung-zuruecknehmen", {
    boxen: [{ wert: `${serie} : equipage ne du refus leve, rendu au repos aussitot (les deux hommes redeviennent libres).`, motif: true }],
    anker, pruef: istBernstein });
  if (!zu.ok) {
    return { ok: false, blockiert: false, schritt: "bestaetigung-zuruecknehmen", auf: kurz(auf), zu: kurz(zu),
      grund: `${zu.grund}. RESIDU : la Fahrgemeinschaft ${sel.id || sel.re} reste « Bestätigt » le ${EQUIPAGE_TAG}, sans marque `
        + "visible (la levee efface la ligne du refus), et tient M01/M02 ; elle se rend par « ↩ Bestätigung zurücknehmen »" };
  }
  return { ok: true, auf: kurz(auf), zu: kurz(zu) };
}

// ============================================================
//  LA TABLE DES GESTES. L ordre est celui des pages du document (S142 a
//  S145), et c est aussi celui dans lequel be-lauf les joue.
// ============================================================
export const GESTE = {

  // ----------------------------------------------------------
  //  S142 · Vorschläge › Analyse aktualisieren.
  //  Fiche : le bouton, fgAnalyse qui croise le plan du jour, les points de
  //  depart, les permis et la flotte, puis fgVorschlagRepository.speichern
  //  qui REMPLACE les Vorschläge du jour × chantier.
  //
  //  LE CHANTIER EST LE KASTEN BE-EL2 DU 08.10, ET LUI SEUL. Il est ATTENDU
  //  dans le selecteur (la lecture unique du 23.09 disait « vide » pour un
  //  plan encore en route).
  //
  //  CE QUI PROUVE QUE LE CALCUL A EU LIEU — et aucune de ces preuves ne
  //  POUVAIT etre vraie avant le clic :
  //   ① une proposition NEUVE (identifiant ou texte absent avant) ;
  //   ② le panneau « Nicht vorgeschlagen » paru (etat `letzteAnalyse`, qui
  //      n existe que si une analyse a tourne dans CETTE page) ;
  //   ③ la reponse de l application au calcul, vue par le guetteur arme
  //      AVANT le clic (« Analyse aktualisiert ✓ — n … »).
  //  Puis UN rechargement : les propositions relues sont celles du magasin.
  //
  //  PAS DE RETRAIT A L ECRAN : une proposition se tranche (fg-bestaetigen,
  //  fg-ablehnen, qui la consomment), elle ne se supprime pas ; un recalcul
  //  la redonne identique (id deterministe) et n ecrit alors plus rien.
  // ----------------------------------------------------------
  "fg-analyse": async (page, o, g) => {
    const auf = await zumTag(page, o, g, "🎯");
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };
    const lu = { tag: tagVon(g), uhr: UHR_TAG };
    const bs = await lotBaustelle(page);
    lu.baustellen_angeboten = bs.angeboten;
    lu.selektor_gewartet_s = bs.gewartet_s;
    if (!bs.ok) return { statut: "BLOCKED", lu: { ...lu, warum: await warumNichts(page) }, grund: bs.grund };
    lu.baustelle = bs.name;
    lu.personen_im_selektor = bs.anzahl;
    const vorher = await vorschlaegeDesLots(page, bs.name);
    const panelVorher = await warumNichts(page);
    lu.vorschlaege_vorher = vorher.map((v) => ({ id: v.id, text: KUERZEN(v.texte, 200) }));
    lu.panel_vorher = !!panelVorher.panel;

    await guetteur(page);
    const an = await analysieren(page, bs.name, { sekunden: 240 });
    lu.analyse = { lauf: an.lauf, fertig: an.fertig !== false, gesehen: !!an.gesehen, grund: an.grund || "" };
    lu.toasts = await toastsSammeln(page, 2500);
    if (!an.gewaehlt) return { statut: "BLOCKED", lu, grund: `le selecteur refuse « ${bs.name} » : ${an.grund || "option absente"}` };
    if (!an.lauf) return { statut: "BLOCKED", lu, grund: `le bouton « 🔄 Analyse aktualisieren » n a pas pu etre actionne : ${an.grund || "cause inconnue"}` };
    if (an.fertig === false) return { statut: "FAIL", lu, grund: `l analyse du ${tagVon(g)} sur ${bs.name} tournait encore au bout de 240 s : ${an.grund || ""}` };

    const nachher = await vorschlaegeDesLots(page, bs.name);
    const panelNachher = await warumNichts(page);
    const neu = nachher.filter((v) => !vorher.some((w) => w.id === v.id && w.texte === v.texte));
    lu.vorschlaege_nachher = nachher.map((v) => ({ id: v.id, text: KUERZEN(v.texte, 220),
      bestaetigbar: v.knoepfe.some((x) => /btn-dark/.test(x.klasse) && !x.aus) }));
    lu.neu_erschienen = neu.length;
    lu.panel_nachher = panelNachher.panel ? KUERZEN(panelNachher.panel, 500) : null;
    lu.leer_text = panelNachher.vide ? KUERZEN(panelNachher.vide, 200) : null;

    const frisch = [];
    if (neu.length) frisch.push(`${neu.length} proposition(s) neuve(s) sur ${bs.name}`);
    if (!panelVorher.panel && panelNachher.panel) {
      frisch.push("le panneau « Nicht vorgeschlagen » a paru : il vit dans l etat `letzteAnalyse`, donc le calcul a tourne dans CETTE page");
    }
    const antwort = (lu.toasts || []).find((t) => t.typ !== "err");
    if (antwort) frisch.push(`l application a repondu au calcul : « ${KUERZEN(antwort.text, 160)} »`);
    lu.frische_beweise = frisch;
    const err = fehlerToast(lu.toasts);
    if (err) return { statut: "FAIL", lu, grund: `l analyse rend une erreur : « ${err.text} »` };
    //  L ANNONCE N EST PAS L ECRAN. Mesure du simulateur du 24.09 : mois clos,
    //  « … ✓ — 1 Vorschlag » et aucune carte — un vert porte par le seul toast.
    lu.angekuendigt = angekuendigt(lu.toasts);
    if (lu.angekuendigt && lu.angekuendigt > nachher.length) {
      return { statut: "BLOCKED", lu, grund: STILLE_SPERRE(lu.angekuendigt, bs.name) + ` (l ecran en montre ${nachher.length})` };
    }
    if (!frisch.length) {
      return { statut: "FAIL", lu,
        grund: `l analyse du ${tagVon(g)} sur ${bs.name} est allee au bout et RIEN ne dit qu elle a eu lieu : `
          + "ni proposition neuve, ni panneau « Nicht vorgeschlagen », ni reponse de l application vue par le guetteur" };
    }

    //  UN rechargement : le magasin, pas la memoire.
    const rl = await neuLaden(page, o, g, "🎯");
    lu.rechargement = { ok: rl.ok, grund: rl.grund || "", schreibungen: rl.schreibungen };
    if (!rl.ok) return { statut: "BLOCKED", lu, grund: `${frisch.join(" ; ")}, mais l ecran n a pas ete ratteint apres le rechargement (${rl.grund})` };
    let nachLaden = [];
    const t0 = Date.now();
    while (Date.now() - t0 < (nachher.length ? 240 : 15) * 1000) {
      nachLaden = await vorschlaegeDesLots(page, bs.name);
      if (!nachher.length || nachher.every((v) => nachLaden.some((w) => w.id === v.id))) break;
      await warten(700);
    }
    lu.nach_neuladen = nachLaden.map((v) => ({ id: v.id, text: KUERZEN(v.texte, 220) }));
    const fehlt = nachher.filter((v) => !nachLaden.some((w) => w.id === v.id));
    if (fehlt.length) {
      return { statut: "FAIL", lu,
        grund: `${fehlt.length} des ${nachher.length} proposition(s) calculees pour ${bs.name} ne survivent pas au rechargement : `
          + "fgVorschlagRepository.speichern n a rien garde" };
    }
    lu.reste = nachher.length
      ? `la proposition du ${tagVon(g)} × ${bs.name} reste dans la file : fg-bestaetigen et fg-ablehnen la consomment, et un recalcul la redonne identique`
      : "aucune proposition : la file du chantier reste vide";
    return { statut: "PASS", lu: { ...lu,
      beweis: nachher.length
        ? `${frisch.join(" ; ")} — et les ${nachher.length} proposition(s) de ${bs.name} relue(s) apres rechargement, par leur identifiant`
        : `aucune proposition possible sur ${bs.name} le ${tagVon(g)}, et ${frisch.join(" ; ")}` } };
  },

  // ----------------------------------------------------------
  //  S143 · Vorschläge › ✓ Bestätigen.
  //  Fiche : mini formulaire Treffpunkt + heure, commande
  //  fahrgemeinschaftBestaetigen ; le Vorschlag source quitte la file, la FG
  //  parait « Bestätigt », et §12 : la carte ne transporte plus QUE le
  //  Treffpunkt. Le Treffpunkt pose est la MARQUE du lot.
  //
  //  LE RETRAIT : « ↩ Bestätigung zurücknehmen » (la porte de
  //  fg-bestaetigung-aufheben). Le verdict se prononce sur la carte relue
  //  apres rechargement : ambre, Treffpunkt marque, motif du retour.
  // ----------------------------------------------------------
  "fg-bestaetigen": async (page, o, g) => {
    const auf = await zumTag(page, o, g, "🎯");
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };
    const lu = { tag: tagVon(g), uhr: UHR_TAG };
    const bs = await lotBaustelle(page);
    lu.baustellen_angeboten = bs.angeboten;
    if (!bs.ok) return { statut: "BLOCKED", lu, grund: bs.grund };
    //  ⓪ LA PORTE DE RETOUR, constatee avant la pose.
    const rw = await rueckwegRecht(page, "🎯");
    lu.porte_de_retour = rw.ok ? rw.wie : rw.grund;
    if (!rw.ok) return { statut: "BLOCKED", lu, grund: rw.grund };
    //  ① un lauf interrompu a pu laisser MON equipage « Bestätigt ».
    const vorlauf = await meineGruenenZurRuhe(page, "vorlauf");
    lu.vorlauf = vorlauf;
    if (!vorlauf.ok) return { statut: "BLOCKED", lu, grund: vorlauf.grund };
    const frisch = await frischerVorschlag(page);
    lu.analysen = frisch.analysen;
    if (!frisch.ok) {
      return { statut: "BLOCKED", lu: { ...lu, warum: frisch.warum || null },
        grund: `rien a confirmer : ${frisch.grund}` };
    }
    const punkt = await naechsteMarke(page, MARKE());
    lu.baustelle = frisch.bName;
    lu.treffpunkt = punkt;
    lu.vorschlag = { id: frisch.karte.id, text: KUERZEN(frisch.karte.texte, 400) };
    await guetteur(page);
    const b = await vorschlagBestaetigen(page, frisch.i, { treffpunkt: punkt, beweis: { name: frisch.bName, treffpunkt: punkt }, sekunden: 240 });
    lu.formular = b.felder || null;
    lu.klick = (b.klick || []).join(" > ");
    lu.toasts = b.toasts || [];
    if (!b.ok) return { statut: "BLOCKED", lu, grund: `le formulaire de confirmation ne s ouvre pas : ${b.grund}` };
    if (b.formular === false) return { statut: "FAIL", lu, grund: b.grund };
    if (!b.bestaetigt) return { statut: "FAIL", lu, grund: b.grund || "le bouton de validation du formulaire est absent ou inactif" };
    const err = fehlerToast(b.toasts);
    if (err) {
      const bord = /Simulation|unbestätigte|Nicht mehr aktuell|Schon in einer|Werkstatt|stillgelegt|TÜV|Führerschein|geschlossen/i.test(err.text);
      return { statut: "BLOCKED", lu,
        grund: `${bord ? "l application refuse la confirmation par une de ses regles" : "l application refuse la confirmation"} : « ${err.text} »` };
    }
    if (istKollision(b.toasts)) return { statut: "BLOCKED", lu, grund: "collision d ecriture (REZEPTE §6.4) : un autre ecrivain tenait la meme clef, le geste se rejoue" };
    if (!(b.klick || []).includes("react:onClick")) {
      return { statut: "FAIL", lu, grund: `le clic de validation n a pas atteint le gestionnaire de l application (clic : ${lu.klick || "aucune trace"})` };
    }
    const w = await wirkungAbwarten(page, { re: punktQuelle(punkt) }, (k) => istGruen(k));
    lu.dauer_s = w.dauer_s;
    if (!w.ok) {
      if (!w.fehler) lu.nachsorge = await nachsorgen(page, punkt, "fg-bestaetigen");
      return { statut: w.fehler ? "BLOCKED" : "FAIL", lu,
        grund: w.fehler ? `l application refuse la confirmation : « ${w.fehler.text} »`
          : `aucune carte verte portant « ${punkt} » dans la section « ✓ » apres ${w.dauer_s} s`
            + (lu.nachsorge && lu.nachsorge.noetig ? ` (parue ensuite : ${lu.nachsorge.ok ? "rendue au repos" : `PAS rendue au repos, ${lu.nachsorge.grund}`})` : "") };
    }
    const sel = selVon(w.karte, punkt);
    lu.gesetzt = kurzKarte(w.karte);
    const quelleWeg = await quelleWegAbwarten(page, frisch.bName, frisch.karte.id);
    lu.vorschlag_quitte_la_file = quelleWeg;
    const fehlerGesetzt = !treffpunktVon(w.karte) || !treffpunktVon(w.karte).includes(punkt)
      ? `la carte confirmee ne redit pas « 📍 Treffpunkt: ${punkt} »`
      : personenVon(w.karte) < 2 ? `la carte confirmee ne porte que ${personenVon(w.karte)} personne(s)`
        : !quelleWeg ? "la proposition source est restee dans la file des Vorschläge" : null;

    //  ② LE RETRAIT : ↩ Bestätigung zurücknehmen.
    const motif = `${punkt} : retour de la confirmation posee par la recette BE (porte de fg-bestaetigung-aufheben).`;
    const r = await gesteSpielen(page, sel, "bestaetigung-zuruecknehmen", { boxen: [{ wert: motif, motif: true }], anker: "fg-bestaetigen", pruef: istBernstein });
    lu.retrait = kurz(r);
    if (!r.ok) {
      return { statut: r.fehler && MONAT_SPERRE.test(r.fehler) ? "BLOCKED" : "FAIL", lu,
        grund: `la confirmation est posee et relue verte, mais son retrait n a pas pu etre joue : ${r.grund}${gruenRest(punkt)}` };
    }
    //  ③ UN rechargement, puis la relecture de l etat final.
    const rl = await neuLaden(page, o, g, "🎯");
    lu.rechargement = { ok: rl.ok, grund: rl.grund || "", schreibungen: rl.schreibungen };
    const nach = rl.ok ? await karteAbwarten(page, sel, 240) : null;
    lu.nach_neuladen = kurzKarte(nach);
    if (!nach) {
      return { statut: rl.ok ? "FAIL" : "BLOCKED", lu,
        grund: rl.ok ? `apres rechargement, aucune Fahrgemeinschaft ne porte « ${punkt} » : l ecriture n a pas tenu` : `ecran non ratteint : ${rl.grund}` };
    }
    if (!istBernstein(nach)) return { statut: "FAIL", lu, grund: `apres rechargement la puce n est pas ambre (« ${statusChip(nach).text} ») : le retrait n a pas tenu` };
    if (!(treffpunktVon(nach) || "").includes(punkt)) return { statut: "FAIL", lu, grund: `la carte relue ne redit pas « 📍 Treffpunkt: ${punkt} »` };
    if (!(nach.warnzeilen || []).some((z) => z.startsWith("↩") && z.includes(punkt))) {
      return { statut: "FAIL", lu, grund: "la carte relue ne redit pas le motif du retrait (ligne « ↩ Bestätigung zurückgenommen: … »)" };
    }
    if (fehlerGesetzt) return { statut: "FAIL", lu, grund: fehlerGesetzt };
    return { statut: "PASS", lu: { ...lu,
      beweis: `equipage confirme sur ${frisch.bName} le ${tagVon(g)}, lu vert avec son Treffpunkt « ${punkt} » et ses `
        + `${personenVon(w.karte)} personnes, proposition source sortie de la file ; puis rendu par « ↩ Bestätigung zurücknehmen », `
        + "relu ambre apres rechargement avec son Treffpunkt et le motif du retrait" } };
  },

  // ----------------------------------------------------------
  //  S143 · Vorschläge › ✗ Ablehnen.
  //  Fiche : boite « Grund der Ablehnung? (Pflicht) », statut « Abgelehnt »,
  //  le Vorschlag source quitte la file. Le Vorschlag refuse est CELUI QUE LA
  //  RECETTE VIENT DE CALCULER sur le Kasten BE-EL2.
  //
  //  LE RETRAIT : « ↩ Ablehnung aufheben » (la porte de fg-ablehnung-aufheben),
  //  puis « ↩ Bestätigung zurücknehmen » : la levee fait renaitre un equipage
  //  « Bestätigt » qui tient les deux hommes, et il ne sort jamais ainsi.
  // ----------------------------------------------------------
  "fg-ablehnen": async (page, o, g) => {
    const auf = await zumTag(page, o, g, "🎯");
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };
    const lu = { tag: tagVon(g), uhr: UHR_TAG };
    const bs = await lotBaustelle(page);
    lu.baustellen_angeboten = bs.angeboten;
    if (!bs.ok) return { statut: "BLOCKED", lu, grund: bs.grund };
    const rw = await rueckwegRecht(page, "🎯");
    lu.porte_de_retour = rw.ok ? rw.wie : rw.grund;
    if (!rw.ok) return { statut: "BLOCKED", lu, grund: rw.grund };
    const vorlauf = await meineGruenenZurRuhe(page, "vorlauf");
    lu.vorlauf = vorlauf;
    if (!vorlauf.ok) return { statut: "BLOCKED", lu, grund: vorlauf.grund };

    const r = await ablehnungPosten(page, "fg-ablehnen");
    lu.analysen = r.analysen || null;
    lu.serie = r.serie || null;
    lu.klick = r.klick || null;
    lu.box = r.box ? { titel: r.box.box && r.box.box.titel, ok: r.box.ok } : null;
    if (!r.ok) {
      if (!r.klick) return { statut: "BLOCKED", lu, grund: `rien a refuser : ${r.grund}. La recette ne refuse QUE des propositions qu elle vient de calculer.` };
      return { statut: r.fehler ? "BLOCKED" : "FAIL", lu, grund: r.grund };
    }
    lu.refus = { ...kurzKarte(r.karte), vorschlag_quitte_la_file: r.vorschlag_weg, quelle: r.quelle_id };

    const z = await ablehnungZurueck(page, r.sel, r.serie, "fg-ablehnen");
    lu.retrait = z;
    if (!z.ok) {
      return { statut: z.blockiert ? "BLOCKED" : "FAIL", lu,
        grund: `le refus « ${r.serie} » est pose et relu rouge avec son motif, mais son retrait n a pas pu etre joue jusqu au bout : ${z.grund}` };
    }
    const rl = await neuLaden(page, o, g, "🎯");
    lu.rechargement = { ok: rl.ok, grund: rl.grund || "", schreibungen: rl.schreibungen };
    const nach = rl.ok ? await karteAbwarten(page, r.sel, 240) : null;
    lu.nach_neuladen = kurzKarte(nach);
    if (!nach) {
      return { statut: rl.ok ? "FAIL" : "BLOCKED", lu,
        grund: rl.ok ? `apres rechargement, la carte ${r.sel.id || r.serie} a disparu de la section « ✓ »` : `ecran non ratteint : ${rl.grund}` };
    }
    if (!istBernstein(nach)) return { statut: "FAIL", lu, grund: `apres rechargement la puce n est pas ambre (« ${statusChip(nach).text} ») : le retrait n a pas tenu` };
    if (hatAblZeile(nach)) return { statut: "FAIL", lu, grund: "la carte relue porte encore la ligne du refus alors que la levee l efface" };
    if (!(nach.warnzeilen || []).some((z2) => z2.startsWith("↩") && z2.includes(r.serie))) {
      return { statut: "FAIL", lu, grund: `la carte relue ne redit pas le motif du retrait (« ↩ … ${r.serie} … »)` };
    }
    if (!r.vorschlag_weg) return { statut: "FAIL", lu, grund: "le refus est ecrit mais la proposition source est restee dans la file des Vorschläge" };
    return { statut: "PASS", lu: { ...lu,
      beweis: `refus pose sur la proposition calculee a l instant sur ${r.baustelle} le ${tagVon(g)}, lu rouge avec son motif `
        + `« ${r.serie} », proposition source sortie de la file ; puis leve et rendu au repos, relu ambre apres rechargement `
        + "sans ligne de refus et avec le motif du retrait" } };
  },

  // ----------------------------------------------------------
  //  S143 · Vorschläge › ↩ Bestätigung zurücknehmen.
  //  Fiche : boite « Bestätigung zurücknehmen — warum? (Pflicht) », statut
  //  qui REDESCEND a « Änderung erforderlich », participants prevenus. Bords :
  //  refus si la FG n est pas « Bestätigt », refus si le mois est clos.
  //
  //  La carte est reprise (↺) puis rendue par CE geste : il EST le retrait de
  //  sa propre pose, et la carte finit ou elle etait, au repos.
  // ----------------------------------------------------------
  "fg-bestaetigung-aufheben": async (page, o, g) => {
    const anker = "fg-bestaetigung-aufheben";
    const sicher = await fgSichern(page, o, g, anker);
    if (!sicher.ok) return { statut: "BLOCKED", lu: sicher, grund: sicher.grund };
    const { punkt, sel } = sicher;
    const lu = { tag: tagVon(g), punkt, vorbedingung: sicher.wie, trouvee: sicher.vorher, gesetzt: kurzKarte(sicher.karte) };
    const motif = `${punkt} : la confirmation posee par la recette BE est reprise (fg-bestaetigung-aufheben).`;
    const r = await gesteSpielen(page, sel, "bestaetigung-zuruecknehmen", { boxen: [{ wert: motif, motif: true }], anker, pruef: istBernstein });
    lu.geste = kurz(r);
    if (!r.ok) {
      const monat = r.fehler && MONAT_SPERRE.test(r.fehler);
      return { statut: monat || !r.gespielt ? "BLOCKED" : "FAIL", lu,
        grund: `${monat ? `le mois du ${tagVon(g)} est clos (Monatssperre, bord de la fiche) : ` : ""}${r.grund}${gruenRest(punkt)}` };
    }
    lu.motif_lu_sans_recharger = (r.karte.warnzeilen || []).some((z) => z.includes(punkt));
    const rl = await neuLaden(page, o, g, "🎯");
    lu.rechargement = { ok: rl.ok, grund: rl.grund || "", schreibungen: rl.schreibungen };
    const nach = rl.ok ? await karteAbwarten(page, sel, 240) : null;
    lu.nach_neuladen = kurzKarte(nach);
    if (!nach) return { statut: rl.ok ? "FAIL" : "BLOCKED", lu, grund: rl.ok ? `apres rechargement, ma carte « ${punkt} » a disparu` : `ecran non ratteint : ${rl.grund}` };
    if (!istBernstein(nach)) return { statut: "FAIL", lu, grund: `apres rechargement la puce n est pas ambre (« ${statusChip(nach).text} ») : la reprise n a pas tenu` };
    if (!(nach.warnzeilen || []).some((z) => z.startsWith("↩") && z.includes(punkt))) {
      return { statut: "FAIL", lu, grund: "la carte relue ne redit pas le motif de la reprise (ligne « ↩ Bestätigung zurückgenommen: … »)" };
    }
    return { statut: "PASS", lu: { ...lu,
      beweis: "la puce est passee de vert a ambre (« Änderung erforderlich »), la carte redit le motif, et le fait survit au "
        + `rechargement ; la carte finit au repos (trouvee « ${sicher.vorher ? sicher.vorher.text : "absente, fabriquee"} »)` } };
  },

  // ----------------------------------------------------------
  //  S144 · Vorschläge › ↩ Ablehnung aufheben.
  //  Fiche : boite « Ablehnung aufheben — warum? (Pflicht) », porte
  //  ablehnungAufheben, qui REJOUE pruefeKollision avant d ecrire
  //  « Bestätigt ». Le refus a lever est CELUI QUE LA RECETTE POSE : jamais un
  //  refus trouve dans le monde.
  //
  //  LA MARQUE QUE LE GESTE EFFACE. La levee met `ablehnGrund` a null : la
  //  carte perd la ligne « ✗ … VT2609-BE-FG1-ABL … ». Elle se suit donc par
  //  sa CLE React, relevee avant le geste. LE RETRAIT : l equipage renait
  //  « Bestätigt » et tient les deux hommes ; « ↩ Bestätigung zurücknehmen »
  //  le rend au repos, et son motif remet la marque sur la carte.
  // ----------------------------------------------------------
  "fg-ablehnung-aufheben": async (page, o, g) => {
    const anker = "fg-ablehnung-aufheben";
    const auf = await zumTag(page, o, g, "🎯");
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };
    const lu = { tag: tagVon(g), uhr: UHR_TAG };
    const bs = await lotBaustelle(page);
    lu.baustellen_angeboten = bs.angeboten;
    if (!bs.ok) return { statut: "BLOCKED", lu, grund: bs.grund };
    const karten = (await kartenLesen(page, "✓")) || [];
    const reAbl = new RegExp(RE_ESC(ABL_MARKE()) + "\\s*#\\d+");
    const offen = karten.find((k) => istRot(k) && hatAblZeile(k) && (k.warnzeilen || []).some((z) => z.startsWith("✗") && reAbl.test(z)));
    let serie = null, sel = null, vorKarte = null;
    if (offen) {
      serie = marktePunkt(offen, ABL_MARKE());
      sel = selVon(offen, serie);
      vorKarte = offen;
      lu.vorbedingung = `refus « ${serie} » laisse par un lauf interrompu de cette recette, retrouve a sa marque`;
    } else {
      const rw = await rueckwegRecht(page, "🎯");
      lu.porte_de_retour = rw.ok ? rw.wie : rw.grund;
      if (!rw.ok) return { statut: "BLOCKED", lu, grund: rw.grund };
      const vorlauf = await meineGruenenZurRuhe(page, "vorlauf");
      lu.vorlauf = vorlauf;
      if (!vorlauf.ok) return { statut: "BLOCKED", lu, grund: vorlauf.grund };
      const r = await ablehnungPosten(page, anker);
      lu.fabrication = { ok: r.ok, grund: r.grund || "", serie: r.serie || null, analysen: r.analysen || null };
      if (!r.ok) {
        return { statut: !r.klick || r.fehler ? "BLOCKED" : "FAIL", lu,
          grund: `aucun refus de la recette a lever, et impossible d en poser un : ${r.grund}. La recette ne leve JAMAIS un refus trouve dans le monde.` };
      }
      serie = r.serie; sel = r.sel; vorKarte = r.karte;
      lu.vorbedingung = `refus « ${serie} » pose par la recette a l instant sur ${r.baustelle}`;
    }
    lu.serie = serie;
    lu.vorher = kurzKarte(vorKarte);
    if (!sel.id) {
      return { statut: "BLOCKED", lu,
        grund: "la cle React de la carte refusee n est pas lisible : la levee efface la marque du refus, et sans identifiant "
          + "la recette ne pourrait plus designer SA carte apres le geste, ni la rendre au repos sans risquer celle d un voisin" };
    }

    //  LE GESTE : ↩ Ablehnung aufheben.
    const aufh = await gesteSpielen(page, sel, "ablehnung-aufheben", {
      boxen: [{ wert: `${serie} : le refus pose par la recette BE est leve pour jouer la fonction.`, motif: true }],
      anker, pruef: (k) => istGruen(k) && !hatAblZeile(k) });
    lu.geste = kurz(aufh);
    if (!aufh.ok) {
      const kollision = !!(aufh.fehler && KOLLISION_REGEL.test(aufh.fehler));
      const monat = !!(aufh.fehler && MONAT_SPERRE.test(aufh.fehler));
      return { statut: kollision || monat || !aufh.gespielt ? "BLOCKED" : "FAIL", lu,
        grund: `${aufh.grund}${kollision ? " — le bord que la fiche annonce (regles 9/10) : un autre equipage tient M01/M02 ce jour la, et la recette ne le defait pas" : ""}. `
          + `La carte « ${serie} » reste « Abgelehnt » : elle ne tient personne.` };
    }
    //  LE RETRAIT : l equipage renait « Bestätigt » ; il est rendu au repos.
    const zu = await gesteSpielen(page, sel, "bestaetigung-zuruecknehmen", {
      boxen: [{ wert: `${serie} : equipage ne du refus leve, rendu au repos aussitot la mesure faite.`, motif: true }],
      anker, pruef: istBernstein });
    lu.retrait = kurz(zu);
    if (!zu.ok) {
      return { statut: "FAIL", lu,
        grund: `la levee a ete jouee et relue verte, mais le retrait n a pas pu etre joue : ${zu.grund}. RESIDU : la Fahrgemeinschaft `
          + `${sel.id} reste « Bestätigt » le ${tagVon(g)}, sans marque visible, et tient M01/M02 ; elle se rend par « ↩ Bestätigung zurücknehmen »` };
    }
    const rl = await neuLaden(page, o, g, "🎯");
    lu.rechargement = { ok: rl.ok, grund: rl.grund || "", schreibungen: rl.schreibungen };
    const nach = rl.ok ? await karteAbwarten(page, sel, 240) : null;
    lu.nach_neuladen = kurzKarte(nach);
    if (!nach) return { statut: rl.ok ? "FAIL" : "BLOCKED", lu, grund: rl.ok ? `apres rechargement, la carte ${sel.id} a disparu` : `ecran non ratteint : ${rl.grund}` };
    if (!istBernstein(nach)) return { statut: "FAIL", lu, grund: `apres rechargement la puce n est pas ambre (« ${statusChip(nach).text} ») : le retrait n a pas tenu` };
    if (hatAblZeile(nach)) return { statut: "FAIL", lu, grund: "la carte relue porte encore la ligne du refus : la levee n a pas tenu" };
    if (!(nach.warnzeilen || []).some((z) => z.startsWith("↩") && z.includes(serie))) {
      return { statut: "FAIL", lu, grund: `la carte relue ne redit pas le motif du retrait (« ↩ … ${serie} … »)` };
    }
    return { statut: "PASS", lu: { ...lu,
      beweis: `la puce est passee de rouge a verte et la ligne du refus « ${serie} » a disparu (lu sans recharger, carte suivie `
        + "par sa cle) ; puis l equipage renait a ete rendu au repos, relu ambre apres rechargement, sans ligne de refus et avec "
        + "le motif du retrait" } };
  },

  // ----------------------------------------------------------
  //  S144 · Vorschläge › 🔁 Fahrer wechseln.
  //  Fiche : deux boites (nouveau conducteur, puis motif Pflicht), porte
  //  fahrerWechseln, fuehrerscheinPruefen a la DATE du trajet,
  //  pruefeKollision si « Bestätigt ». Bord : refus categorique sans permis.
  //
  //  LE BORD SE JOUE D ABORD (un des sept sans permis au dossier) : son refus
  //  prouve la porte du permis ET l appariement du nom. Puis le geste, vers
  //  un homme qui a son permis ; puis LE RETRAIT : le conducteur d origine
  //  revient par la meme porte.
  //
  //  NI RECHARGEMENT NI CHANGEMENT DE JOUR ENTRE LE GESTE ET SON RETRAIT : le
  //  nouveau conducteur n est pas planifie sur le Kasten BE-EL2, et
  //  `aktualitaetPruefen` (a l ouverture du jour) ferait passer l equipage en
  //  « Problem » — ou 🔁 n est plus offert.
  // ----------------------------------------------------------
  "fg-fahrer-wechseln": async (page, o, g) => {
    const anker = "fg-fahrer-wechseln";
    const sicher = await fgSichern(page, o, g, anker);
    if (!sicher.ok) return { statut: "BLOCKED", lu: sicher, grund: sicher.grund };
    const { punkt, sel } = sicher;
    const karte = sicher.karte;
    const alterFahrer = fahrerVon(karte);
    const mitfahrer = mitfahrerVon(karte);
    const lu = { tag: tagVon(g), punkt, vorbedingung: sicher.wie, trouvee: sicher.vorher, alter_fahrer: alterFahrer,
      mitfahrer, kandidaten_moeglich: FAHRER_NAMEN, ohne_schein_moeglich: OHNE_SCHEIN_NAMEN };
    //  UNE SEULE SORTIE : le repos, UN rechargement, la relecture. Aucun
    //  chemin (FAIL ou BLOCKED compris) ne laisse la carte « Bestätigt ».
    const ende = async (erg) => {
      const a = await abschliessen(page, o, g, sel, anker, punkt, lu);
      if (erg.statut !== "PASS") return { statut: erg.statut, lu, grund: `${erg.grund}${restGrund(punkt, a.ruhe)}` };
      if (!a.ruhe.ok) return { statut: "FAIL", lu, grund: `le geste et son retrait sont joues, mais ${restText(punkt, a.ruhe)}` };
      if (!a.nach) return { statut: a.rl.ok ? "FAIL" : "BLOCKED", lu, grund: a.rl.ok ? `apres rechargement, ma carte « ${punkt} » a disparu` : `ecran non ratteint : ${a.rl.grund}` };
      if (fahrerVon(a.nach) !== alterFahrer) return { statut: "FAIL", lu, grund: `apres rechargement le conducteur est « ${fahrerVon(a.nach)} » et non « ${alterFahrer} » : le retrait n a pas tenu` };
      if (istGruen(a.nach)) return { statut: "FAIL", lu, grund: "apres rechargement la carte est encore « Bestätigt » : le repos n a pas tenu" };
      return { statut: "PASS", lu: { ...lu, beweis: erg.beweis } };
    };

    // ---- ⓪ LE BORD : un homme sans permis AU DOSSIER doit etre refuse ----
    const ohne = OHNE_SCHEIN_NAMEN.find((nm) => nm && N(nm) !== alterFahrer && !mitfahrer.some((m) => m.includes(N(nm))));
    if (!ohne) {
      return ende({ statut: "BLOCKED", grund: "aucun des sept hommes SANS permis au dossier n est disponible pour cet equipage : le bord "
        + "de la fiche ne peut pas etre exerce, et un changement qui reussit ne prouve pas que la porte existe." });
    }
    const bord = await gesteSpielen(page, sel, "fahrer-wechseln", {
      boxen: [{ wert: ohne }, { wert: `${punkt} : bord de la fiche, un homme sans permis au dossier est propose, le refus est attendu.`, motif: true }],
      anker, pruef: (k) => fahrerVon(k) === N(ohne) });
    lu.bord = { kandidat: ohne, ...kurz(bord) };
    if (!bord.gespielt) return ende({ statut: "BLOCKED", grund: `le bord n a pas pu etre joue : ${bord.grund}` });
    if (bord.ok) {
      //  La porte ne s est pas fermee : le conducteur d origine revient AVANT tout verdict.
      const z = await gesteSpielen(page, sel, "fahrer-wechseln", {
        boxen: [{ wert: alterFahrer }, { wert: `${punkt} : le conducteur d origine est remis en place apres un changement qui devait etre refuse.`, motif: true }],
        anker, pruef: (k) => fahrerVon(k) === alterFahrer });
      lu.bord.retour = kurz(z);
      return ende({ statut: "FAIL", grund: `le conducteur est passe a « ${ohne} », qui n a PAS de permis au dossier. La fiche annonce un refus `
        + "categorique : la porte ne s est pas fermee" + (z.ok ? " (le conducteur d origine a ete remis)" : ` (ET le conducteur d origine n a pas pu etre remis : ${z.grund})`) });
    }
    if (!bord.fehler) return ende({ statut: "FAIL", grund: `la proposition de « ${ohne} » (sans permis au dossier) n a produit NI changement NI refus nomme en ${bord.dauer_s} s` });
    if (MONAT_SPERRE.test(bord.fehler)) return ende({ statut: "BLOCKED", grund: `le mois du ${tagVon(g)} est clos : « ${bord.fehler} »` });
    if (!OHNE_SCHEIN_REFUS.test(bord.fehler)) {
      return ende({ statut: "FAIL", grund: `« ${ohne} » a bien ete refuse, mais pas par la regle du permis : « ${bord.fehler} » (attendu « Kein Fahrer ohne Führerschein im Dossier »)` });
    }
    lu.bord.beweis = `« ${ohne} » refuse par « ${KUERZEN(bord.fehler, 160)} » : la porte du permis se ferme, et le nom a bien ete apparie`;

    // ---- ① LE GESTE : un conducteur qui a son permis ----
    const kandidaten = FAHRER_NAMEN.filter((nm) => nm && N(nm) !== alterFahrer && !mitfahrer.some((m) => m.includes(N(nm)))).slice(0, 4);
    if (!kandidaten.length) return ende({ statut: "BLOCKED", grund: "aucun autre homme du monde ne porte un permis au dossier et n est libre pour cet equipage" });
    const versuche = [];
    let neuerFahrer = null, gesetzt = null;
    for (const nm of kandidaten) {
      const r = await gesteSpielen(page, sel, "fahrer-wechseln", {
        boxen: [{ wert: nm }, { wert: `${punkt} : changement de conducteur joue par la recette sur son propre equipage.`, motif: true }],
        anker, pruef: (k) => fahrerVon(k) === N(nm) });
      versuche.push({ kandidat: nm, ...kurz(r) });
      if (r.ok) { neuerFahrer = N(nm); gesetzt = r.karte; break; }
      if (!r.gespielt) break;
      if (r.fehler && MONAT_SPERRE.test(r.fehler)) { lu.versuche = versuche; return ende({ statut: "BLOCKED", grund: `le mois du ${tagVon(g)} est clos : « ${r.fehler} »` }); }
    }
    lu.versuche = versuche;
    if (!neuerFahrer) {
      return ende({ statut: "FAIL", grund: `aucun des ${versuche.length} conducteurs essayes n a ete pose : `
        + versuche.map((v) => `${v.kandidat} : ${v.fehler || v.grund || "aucun changement lu"}`).join(" | ") });
    }
    lu.gesetzt = kurzKarte(gesetzt);
    lu.equipage_intact = personenVon(gesetzt) === personenVon(karte) && mitfahrerVon(gesetzt).join("|") === mitfahrer.join("|");

    // ---- ② LE RETRAIT : le conducteur d origine revient ----
    const z = await gesteSpielen(page, sel, "fahrer-wechseln", {
      boxen: [{ wert: alterFahrer }, { wert: `${punkt} : le conducteur d origine est remis en place (retrait de fg-fahrer-wechseln).`, motif: true }],
      anker, pruef: (k) => fahrerVon(k) === alterFahrer });
    lu.retrait = kurz(z);
    if (!z.ok) {
      return ende({ statut: "FAIL", grund: `le conducteur est passe de « ${alterFahrer} » a « ${neuerFahrer} », mais le retrait n a pas pu `
        + `le rendre : ${z.grund}. RESIDU : l equipage « ${punkt} » roule avec « ${neuerFahrer} », qui n est pas planifie sur le Kasten` });
    }
    if (!lu.equipage_intact) return ende({ statut: "FAIL", grund: "le changement de conducteur a touche aux passagers : la fiche promet de ne pas dissoudre le groupe" });
    return ende({ statut: "PASS",
      beweis: `${lu.bord.beweis} ; puis conducteur passe de « ${alterFahrer} » a « ${neuerFahrer} » sans toucher aux passagers `
        + "(lu sans recharger), rendu par la meme porte ; la carte au repos est relue apres rechargement avec son conducteur d origine" });
  },

  // ----------------------------------------------------------
  //  S144 · Vorschläge › ✏ ändern (Treffpunkt / Abfahrtszeit).
  //  Fiche : deux boites frage() successives, porte aendern, trace
  //  « Geändert » avec avant et apres, cloche a tous les participants.
  //
  //  LE RETRAIT : les deux valeurs d origine reviennent par la meme porte.
  //  Le geste change donc TOUJOURS quelque chose (il part de la valeur
  //  d origine, que le lauf precedent a rendue).
  // ----------------------------------------------------------
  "fg-treffpunkt-aendern": async (page, o, g) => {
    const anker = "fg-treffpunkt-aendern";
    const sicher = await fgSichern(page, o, g, anker);
    if (!sicher.ok) return { statut: "BLOCKED", lu: sicher, grund: sicher.grund };
    const { punkt, sel } = sicher;
    const karte = sicher.karte;
    const altTp = treffpunktVon(karte) || punkt;
    const altZeit = uhrzeitVon(karte);
    //  Un lauf interrompu a pu laisser « ·A » : la valeur posee doit TOUJOURS
    //  differer de celle trouvee, sinon le vert se lirait sur un etat d avant.
    const neuTp = `${punkt} ${String(altTp).endsWith("·A") ? "·B" : "·A"}`;
    const neuZeit = altZeit === "04:45" ? "04:50" : "04:45";
    const lu = { tag: tagVon(g), punkt, vorbedingung: sicher.wie, trouvee: sicher.vorher,
      vorher: { treffpunkt: altTp, abfahrt: altZeit }, gesetzt: { treffpunkt: neuTp, abfahrt: neuZeit } };
    const r = await gesteSpielen(page, sel, "treffpunkt-aendern", { boxen: [{ wert: neuTp }, { wert: neuZeit }], anker,
      pruef: (k) => treffpunktVon(k) === neuTp && uhrzeitVon(k) === neuZeit });
    lu.geste = kurz(r);
    let erg = null;
    if (!r.ok) {
      erg = { statut: r.gespielt ? (r.fehler && MONAT_SPERRE.test(r.fehler) ? "BLOCKED" : "FAIL") : "BLOCKED",
        grund: r.gespielt ? r.grund : `la boite du changement n a pas ete remplie : ${r.grund}` };
    }
    //  LE RETRAIT (seulement si quelque chose a change).
    const jetzt = findeKarte(await kartenLesen(page, "✓"), sel);
    if (jetzt && (treffpunktVon(jetzt) !== altTp || uhrzeitVon(jetzt) !== altZeit)) {
      const z = await gesteSpielen(page, sel, "treffpunkt-aendern", { boxen: [{ wert: altTp }, { wert: altZeit }], anker,
        pruef: (k) => treffpunktVon(k) === altTp && uhrzeitVon(k) === altZeit });
      lu.retrait = kurz(z);
      if (!z.ok && !erg) erg = { statut: "FAIL", grund: `le changement est lu, mais son retrait n a pas rendu « ${altTp} » / « ${altZeit} » : ${z.grund}` };
    }
    const a = await abschliessen(page, o, g, sel, anker, punkt, lu);
    if (erg) return { ...erg, lu, grund: `${erg.grund}${restGrund(punkt, a.ruhe)}` };
    if (!a.ruhe.ok) return { statut: "FAIL", lu, grund: `le geste et son retrait sont joues, mais ${restText(punkt, a.ruhe)}` };
    if (!a.nach) return { statut: a.rl.ok ? "FAIL" : "BLOCKED", lu, grund: a.rl.ok ? `apres rechargement, ma carte « ${punkt} » a disparu` : `ecran non ratteint : ${a.rl.grund}` };
    if (treffpunktVon(a.nach) !== altTp || uhrzeitVon(a.nach) !== altZeit) {
      return { statut: "FAIL", lu, grund: `apres rechargement la carte dit « ${treffpunktVon(a.nach)} » / « ${uhrzeitVon(a.nach)} » et non les valeurs d origine « ${altTp} » / « ${altZeit} » : le retrait n a pas tenu` };
    }
    if (istGruen(a.nach)) return { statut: "FAIL", lu, grund: "apres rechargement la carte est encore « Bestätigt » : le repos n a pas tenu" };
    return { statut: "PASS", lu: { ...lu,
      beweis: `Treffpunkt « ${altTp} » devenu « ${neuTp} » et depart « ${altZeit} » devenu « ${neuZeit} » (lus sans recharger), `
        + "puis rendus par la meme porte ; la carte au repos est relue apres rechargement avec ses valeurs d origine" } };
  },

  // ----------------------------------------------------------
  //  S145 · Vorschläge › ⚠ Problem melden.
  //  Fiche : boite « Was ist das Problem? (Pflicht) », DEUX ecritures
  //  (fgProblemRepository.melden ET statusSetzen(…, "Problem")), et le cas
  //  « apparait dans l onglet Probleme ». Les deux se relisent : la puce de la
  //  carte, et la ligne de l onglet ⚠.
  //
  //  LE RETRAIT : le cas est MON cas, il est clos par « ✓ klären » ; la carte
  //  en « Problem » n offre que ⏹ : elle finit « Beendet » (gris), au repos.
  // ----------------------------------------------------------
  "fg-problem-melden-vorschlaege": async (page, o, g) => {
    const anker = "fg-problem-melden-vorschlaege";
    const sicher = await fgSichern(page, o, g, anker);
    if (!sicher.ok) return { statut: "BLOCKED", lu: sicher, grund: sicher.grund };
    const { punkt, sel } = sicher;
    const text = `${punkt} · ${LAUF} : probleme releve par la recette BE sur son propre equipage, pour jouer la fonction.`;
    const lu = { tag: tagVon(g), punkt, vorbedingung: sicher.wie, trouvee: sicher.vorher, problem_text: text };
    const r = await gesteSpielen(page, sel, "problem-melden", { boxen: [{ wert: text, motif: true }], anker, pruef: istProblem });
    lu.geste = kurz(r);
    let erg = null, imTab = null;
    if (!r.ok) {
      erg = { statut: r.gespielt ? "FAIL" : "BLOCKED", grund: r.gespielt ? r.grund : `la boite du probleme n a pas ete remplie : ${r.grund}` };
    }
    //  La SECONDE ecriture : le cas dans l onglet ⚠, OUVERT ; puis je le clos.
    const segOk = await segmentZu(page, "⚠");
    lu.segment_probleme = segOk;
    if (segOk) {
      imTab = await problemeAbwarten(page, `${punkt} · ${LAUF}`, (z) => z.offen, r.ok ? 240 : 10);
      lu.fall = imTab.meins ? { text: KUERZEN(imTab.meins.text, 220), offen: imTab.meins.offen } : null;
      if (imTab.meins && imTab.meins.offen) {
        lu.fall_geklaert = await problemKlaeren(page, `${punkt} · ${LAUF}`,
          `${punkt} : cas ouvert par la recette sur son propre equipage, referme aussitot la mesure faite.`, anker);
      }
    }
    await segmentZu(page, "🎯");
    if (!erg && (!segOk || !imTab || !imTab.ok)) {
      erg = { statut: segOk ? "FAIL" : "BLOCKED",
        grund: segOk ? "le statut est bien passe a « Problem » mais le cas ne parait pas OUVERT dans l onglet ⚠ Probleme : des DEUX ecritures de la fiche, seule la seconde se relit"
          : "l onglet « ⚠ Probleme » n a pas pu etre ouvert : la premiere ecriture (melden) ne peut pas etre relue" };
    }
    if (!erg && lu.fall_geklaert && !lu.fall_geklaert.ok) {
      erg = { statut: "FAIL", grund: `les deux ecritures se relisent, mais mon cas n a pas pu etre clos : ${lu.fall_geklaert.grund}. RESIDU : il reste OUVERT dans l onglet ⚠ avec « ${punkt} · ${LAUF} »` };
    }
    const a = await abschliessen(page, o, g, sel, anker, punkt, lu);
    if (erg) return { ...erg, lu, grund: `${erg.grund}${restGrund(punkt, a.ruhe)}` };
    if (!a.ruhe.ok) return { statut: "FAIL", lu, grund: `le geste et son retrait sont joues, mais ${restText(punkt, a.ruhe)}` };
    if (!a.nach) return { statut: a.rl.ok ? "FAIL" : "BLOCKED", lu, grund: a.rl.ok ? `apres rechargement, ma carte « ${punkt} » a disparu` : `ecran non ratteint : ${a.rl.grund}` };
    if (!istGrau(a.nach)) return { statut: "FAIL", lu, grund: `apres rechargement la puce n est pas grise (« ${statusChip(a.nach).text} ») : la carte en « Problem » devait finir « Beendet »` };
    //  Le cas, relu apres rechargement : clos, sous « Geklärt ».
    const seg2 = await segmentZu(page, "⚠");
    const relu = seg2 ? await problemeAbwarten(page, `${punkt} · ${LAUF}`, (z) => z.geklaert, 240) : null;
    await segmentZu(page, "🎯");
    lu.fall_nach_neuladen = relu && relu.meins ? { text: KUERZEN(relu.meins.text, 220), geklaert: relu.meins.geklaert } : null;
    if (!relu || !relu.ok) return { statut: "FAIL", lu, grund: "apres rechargement, mon cas n est pas lu sous « Geklärt » dans l onglet ⚠ : le retrait du cas n a pas tenu" };
    return { statut: "PASS", lu: { ...lu,
      beweis: "les deux ecritures se relisent sans recharger : la puce de la carte passe au rouge, et le cas porte mon texte, "
        + "OUVERT, dans l onglet ⚠ ; puis le cas est clos par « ✓ klären » et la carte fermee par ⏹ — apres rechargement, carte "
        + "grise (« Beendet ») et cas sous « Geklärt »" } };
  },

  // ----------------------------------------------------------
  //  S145 · Vorschläge › ✓ durchgeführt / ↩ Durchführung zurücknehmen.
  //  Fiche : le ✓ n a pas de boite, le RETOUR exige un motif et pose un
  //  probleme « sonstiges ». Bord : refus si la Schicht est « Ausfall » ou
  //  « Storno ». Les DEUX gestes sont joues ; le second est le retrait du
  //  premier, et le cas qu il ouvre est clos par la recette (c est le sien).
  //  La ligne de l economie n existe que si `kmErsparnis` n est pas nul (le
  //  Kasten BE-EL2 sans adresse n en a pas) : son absence se DIT, elle ne se
  //  juge pas.
  // ----------------------------------------------------------
  "fg-durchgefuehrt": async (page, o, g) => {
    const anker = "fg-durchgefuehrt";
    const sicher = await fgSichern(page, o, g, anker);
    if (!sicher.ok) return { statut: "BLOCKED", lu: sicher, grund: sicher.grund };
    const { punkt, sel } = sicher;
    let karte = sicher.karte;
    const lu = { tag: tagVon(g), punkt, vorbedingung: sicher.wie, trouvee: sicher.vorher,
      vorher: { status: statusChip(karte), durchgefuehrt: istDurchgefuehrt(karte), ersparnis_zeilen: karte.zeilen } };
    const ersparnisGruen = (k) => ((k && k.zeilen) || []).some((z) => (z.klassen || []).some((c) => /\bgreen\b/.test(c)));
    const motif = `${punkt} · ${LAUF} : le constat pose par la recette est repris.`;
    const vorlaufMotif = `${punkt} · ${LAUF} : retour a l etat de depart avant de rejouer la fonction.`;
    let erg = null;

    //  Un lauf interrompu a pu laisser la carte « durchgeführt » : le RETOUR
    //  d abord. Il pose lui aussi un cas « sonstiges » : il sera clos avec
    //  celui du geste.
    if (istDurchgefuehrt(karte)) {
      const v = await gesteSpielen(page, sel, "durchfuehrung-zuruecknehmen", {
        boxen: [{ wert: vorlaufMotif, motif: true }], anker, pruef: (k) => !istDurchgefuehrt(k) });
      lu.vorlauf = kurz(v);
      if (!v.ok) erg = { statut: "BLOCKED", grund: `la carte est deja « durchgeführt » et le retour n a pas pu etre joue : ${v.grund}` };
      else karte = v.karte;
    }

    // ---- ① ✓ durchgeführt (sans boite) ----
    if (!erg) {
      const r1 = await gesteSpielen(page, sel, "durchgefuehrt", { boxen: [], anker, pruef: istDurchgefuehrt });
      lu.geste_1 = kurz(r1);
      if (!r1.ok) {
        const bord = r1.fehler && /Schicht ist|Ersparnis|§15/i.test(r1.fehler);
        erg = { statut: bord || !r1.gespielt ? "BLOCKED" : "FAIL",
          grund: bord ? `la Schicht du jour interdit l economie reelle : « ${r1.fehler} » (bord §15 de la fiche)` : r1.grund };
      } else {
        lu.ersparnis_zeile_da = !!(r1.karte.zeilen || []).length;
        lu.ersparnis_gruen_nach_1 = ersparnisGruen(r1.karte);
        if (lu.ersparnis_zeile_da && !lu.ersparnis_gruen_nach_1) {
          erg = { statut: "FAIL", grund: "le jeton « ✓ durchgeführt » est apparu mais la ligne de l economie est restee grise (« Ersparnis geschätzt » devait devenir « Ersparnis real »)" };
        }
      }
    }
    // ---- ② ↩ Durchführung zurücknehmen (motif Pflicht) : le retrait de ① ----
    const jetzt = findeKarte(await kartenLesen(page, "✓"), sel);
    if (jetzt && istDurchgefuehrt(jetzt)) {
      const r2 = await gesteSpielen(page, sel, "durchfuehrung-zuruecknehmen", { boxen: [{ wert: motif, motif: true }], anker, pruef: (k) => !istDurchgefuehrt(k) });
      lu.geste_2 = kurz(r2);
      if (!r2.ok && !erg) erg = { statut: "FAIL", grund: `le retour n a pas retire le jeton : ${r2.grund}` };
      if (r2.ok) {
        lu.ersparnis_gruen_nach_2 = ersparnisGruen(r2.karte);
        if (lu.ersparnis_zeile_da && lu.ersparnis_gruen_nach_2 && !erg) {
          erg = { statut: "FAIL", grund: "le jeton a disparu mais la ligne de l economie est restee VERTE apres le retour" };
        }
      }
    }
    //  LA SECONDE ECRITURE DU RETOUR : le cas « sonstiges » qui porte le
    //  motif ; il est le mien, je le clos.
    let fall = null;
    if ((lu.geste_2 && lu.geste_2.ok) || (lu.vorlauf && lu.vorlauf.ok)) {
      const segOk = await segmentZu(page, "⚠");
      lu.segment_probleme = segOk;
      if (segOk && lu.vorlauf && lu.vorlauf.ok) {
        const vf = await problemeAbwarten(page, vorlaufMotif, (z) => z.offen || z.geklaert, 60);
        lu.vorlauf_fall = vf.meins && vf.meins.offen
          ? await problemKlaeren(page, vorlaufMotif, `${punkt} : cas ouvert par le retour prealable de la recette, referme aussitot.`, anker)
          : { ok: true, grund: vf.meins ? "deja clos" : "non lu" };
      }
      if (lu.geste_2 && lu.geste_2.ok) {
        fall = segOk ? await problemeAbwarten(page, motif, (z) => z.offen || z.geklaert, 240) : null;
        lu.fall = fall && fall.meins ? { text: KUERZEN(fall.meins.text, 220), offen: fall.meins.offen } : null;
        if (fall && fall.meins && fall.meins.offen) {
          lu.fall_geklaert = await problemKlaeren(page, motif,
            `${punkt} : cas ouvert par le retour que la recette vient de jouer sur son propre equipage, referme aussitot la mesure faite.`, anker);
        }
      }
      await segmentZu(page, "🎯");
    }
    if (lu.geste_2 && lu.geste_2.ok) {
      const segOk = lu.segment_probleme;
      if (!erg && (!fall || !fall.meins)) {
        erg = { statut: segOk ? "FAIL" : "BLOCKED",
          grund: segOk ? "le retour a retire le jeton, mais aucun cas de l onglet ⚠ ne porte son motif : des DEUX ecritures de la fiche, seule la premiere se relit"
            : "l onglet « ⚠ Probleme » n a pas pu etre ouvert : la seconde ecriture du retour ne peut pas etre relue" };
      }
      if (!erg && lu.fall_geklaert && !lu.fall_geklaert.ok) {
        erg = { statut: "FAIL", grund: `mon cas « Durchführung zurückgenommen » n a pas pu etre clos : ${lu.fall_geklaert.grund}. RESIDU : il reste OUVERT dans l onglet ⚠` };
      }
    }
    const a = await abschliessen(page, o, g, sel, anker, punkt, lu);
    if (erg) return { ...erg, lu, grund: `${erg.grund}${restGrund(punkt, a.ruhe)}` };
    if (!a.ruhe.ok) return { statut: "FAIL", lu, grund: `les deux gestes sont joues, mais ${restText(punkt, a.ruhe)}` };
    if (!a.nach) return { statut: a.rl.ok ? "FAIL" : "BLOCKED", lu, grund: a.rl.ok ? `apres rechargement, ma carte « ${punkt} » a disparu` : `ecran non ratteint : ${a.rl.grund}` };
    if (istDurchgefuehrt(a.nach)) return { statut: "FAIL", lu, grund: "apres rechargement la carte est de nouveau « durchgeführt » : le retour n a pas tenu" };
    if (istGruen(a.nach)) return { statut: "FAIL", lu, grund: "apres rechargement la carte est encore « Bestätigt » : le repos n a pas tenu" };
    const seg2 = await segmentZu(page, "⚠");
    const relu = seg2 ? await problemeAbwarten(page, motif, (z) => z.geklaert, 240) : null;
    await segmentZu(page, "🎯");
    lu.fall_nach_neuladen = relu && relu.meins ? { text: KUERZEN(relu.meins.text, 220), geklaert: relu.meins.geklaert } : null;
    if (!relu || !relu.ok) return { statut: "FAIL", lu, grund: "apres rechargement, le cas du retour n est pas lu sous « Geklärt » dans l onglet ⚠" };
    return { statut: "PASS", lu: { ...lu,
      beweis: "le jeton vert « ✓ durchgeführt » est apparu" + (lu.ersparnis_zeile_da ? " et la ligne de l economie est passee au vert" : " (aucune ligne d economie : `kmErsparnis` nul, le Kasten n a pas d adresse)")
        + ", puis le retour avec motif l a retire et a pose son cas dans l onglet ⚠, clos par la recette ; apres rechargement, "
        + "carte au repos sans jeton, cas sous « Geklärt »" } };
  },

  // ----------------------------------------------------------
  //  S145 · Fahrten › + Fahrt anlegen (manuelle).
  //  Fiche : formulaire (baustelle, abfahrtOrt/Zeit, zielOrt, fahrer,
  //  fahrzeug, plätze, mehrfahrzeugGrund), porte anlegen, fahrtFehler,
  //  fahrzeugPruefen, fuehrerscheinPruefen, controle du deuxieme vehicule.
  //
  //  LE JOUR EST LE 08.10, HORS CAMPAGNE. Une Fahrt rend son conducteur
  //  « fährt an diesem Tag schon mit » pour la JOURNEE ENTIERE, sur tous les
  //  chantiers (logic.js `schonUnterwegs`) : posee le 07.10, elle aurait
  //  retire un homme a toute analyse de la campagne le temps de la mesure.
  //  Le 08.10, les conducteurs essayes (M03, M09, M11, M13) ne sont planifies
  //  nulle part, et M01/M02 ne sont jamais pris.
  //
  //  LE RETRAIT : 🗑 vers le Papierkorb, avec un motif qui porte l empreinte
  //  de CE lauf ; le verdict relit, apres UN rechargement, que les deux
  //  Fahrten ont quitte le jour ET qu elles sont dans la corbeille, avec leur
  //  conducteur et ce motif.
  // ----------------------------------------------------------
  "fg-fahrt-anlegen": async (page, o, g) => {
    const auf = await zumTag(page, o, g, "🚗");
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };
    const bs = FAHRT_BAUSTELLE();
    const zeit = "05:15";
    const lu = { tag: tagVon(g), uhr: UHR_TAG, baustelle: bs, abfahrt: zeit, lauf: LAUF };
    const rw = await rueckwegRecht(page, "🚗");
    lu.porte_de_retour = rw.ok ? rw.wie : rw.grund;
    if (!rw.ok) return { statut: "BLOCKED", lu, grund: rw.grund };
    let erg;
    try { erg = await fahrtLauf(page, o, g, bs, zeit, lu); }
    catch (e) { erg = { statut: "FAIL", grund: `la recette a rompu pendant la mesure : ${String((e && e.message) || e).slice(0, 200)}` }; }
    //  CE QUE LA RECETTE A POSE, ELLE LE RETIRE — quel que soit le verdict.
    lu.aufraeumen = await meineFahrtenLoeschen(page, bs, tagVon(g), "retrait");
    if (!lu.aufraeumen.ok) {
      return { statut: "FAIL", lu,
        grund: `${erg.grund || erg.beweis || "la fonction a ete jouee"} — MAIS ${lu.aufraeumen.offen} Fahrt(en) posee(s) par la recette `
          + `n ont pas pu etre retirees (${lu.aufraeumen.grund}). Elles restent le ${tagVon(g)} sur « ${bs} », et leur conducteur est `
          + "« fährt an diesem Tag schon mit » pour la journee entiere. Elles se retirent par le 🗑 de la carte." };
    }
    if (erg.statut !== "PASS") return { ...erg, lu };
    //  UN rechargement : le jour ne porte plus mes Fahrten, la corbeille oui.
    const rl = await neuLaden(page, o, g, "🚗");
    lu.rechargement = { ok: rl.ok, grund: rl.grund || "", schreibungen: rl.schreibungen };
    if (!rl.ok) return { statut: "BLOCKED", lu, grund: `ecran non ratteint apres le rechargement : ${rl.grund}` };
    let amTag = [], imKorb = [];
    const t0 = Date.now();
    while (Date.now() - t0 < 240 * 1000) {
      amTag = (await fahrtenDesTages(page)).filter((k) => k.name.includes(bs));
      imKorb = ((await papierkorbLesen(page)) || []).filter((z) => z.includes(bs) && z.includes(`${LAUF} · retrait`));
      if (!amTag.length && imKorb.length >= 2) break;
      await warten(700);
    }
    lu.nach_neuladen = { am_tag: amTag.map((k) => k.name), im_papierkorb: imKorb.map((z) => KUERZEN(z, 220)) };
    if (amTag.length) return { statut: "FAIL", lu, grund: `apres rechargement, ${amTag.length} Fahrt(en) « ${bs} » sont encore au ${tagVon(g)} : le retrait n a pas tenu` };
    if (imKorb.length < 2) return { statut: "FAIL", lu, grund: `apres rechargement, la corbeille ne porte que ${imKorb.length} Fahrt(en) « ${bs} » de ce lauf (${LAUF}) au lieu de deux : la creation ou le retrait n a pas tenu` };
    for (const f of lu.fahrer || []) {
      if (!imKorb.some((z) => z.includes(f))) return { statut: "FAIL", lu, grund: `la corbeille ne redit pas le conducteur « ${f} » d une des Fahrten de ce lauf` };
    }
    return { statut: "PASS", lu: { ...lu,
      beweis: `${erg.beweis} ; puis les deux Fahrten sont parties au Papierkorb par le 🗑, et, apres rechargement, le ${tagVon(g)} `
        + `n en porte plus aucune et la corbeille les redit avec leur conducteur et le motif de ce lauf (${LAUF})` } };
  },
};

// ------------------------------------------------------------
//  LE CORPS DE fg-fahrt-anlegen, SEPARE POUR QUE LE RETRAIT SOIT TOUJOURS
//  FAIT : un seul appelant, un seul chemin de retour, le 🗑 derriere.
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

/** La corbeille des Fahrten : elle vit sous un <details> FERME, ou
 *  innerText est vide. On lit le textContent de chaque rangee. */
const papierkorbLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")].find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🚗");
  if (!sec) return null;
  const d = sec.querySelector("details");
  if (!d) return [];
  return [...d.querySelectorAll(".drow")].map((r) => n(r.textContent));
});

/** Remplit le formulaire (sans le motif du 2e vehicule) et rend ce qui a ete
 *  pose, plus la lecture du formulaire AU REPOS et APRES le chantier. */
async function fahrtFormularFuellen(page, bs, ort, zeit, sekunden = 8) {
  const form = await neueFahrtLesen(page, { optionen: true });
  if (!form.da) return { ok: false, grund: form.grund, form };
  if (form.selects.length < 2 || form.texte.length < 4) {
    return { ok: false, form,
      grund: `le formulaire « + Neue Fahrt » ne rend pas les champs attendus `
        + `(${form.selects.length} selecteur(s), ${form.texte.length} champ(s) texte au lieu de 2 et 4 au moins)` };
  }
  //  LE REPOS N EN EST UN QUE SI LE CHANTIER Y EST VIDE (mesure du 17.09).
  const ruheBaustelle = String(((form.texte.find((x) => x.liste === "fg-baustellen") || form.texte[0]) || {}).wert || "").trim();
  if (ruheBaustelle) {
    return { ok: false, form,
      grund: `le formulaire « + Neue Fahrt » n est pas au repos : le champ du chantier porte deja « ${ruheBaustelle} » — le nombre de `
        + "champs libres lu maintenant ne serait pas une reference" };
  }
  //  Le vehicule : la premiere option qui n est pas fermee (une voiture au
  //  garage ou au TÜV perime reste VISIBLE et desactivee).
  const fzSelect = form.selects.find((s) => s.optionen.some((x) => /-\s?VT\s?\d/i.test(x.text))) || form.selects[1];
  const fzFrei = (fzSelect.optionen || []).filter((x) => x.wert && x.wert !== "privat" && !x.aus);
  const gesetzt = { baustelle: await fahrtFeldSetzen(page, "baustelle", bs) };
  gesetzt.plaetze = await fahrtFeldSetzen(page, "plaetze", "3");
  gesetzt.abfahrt = await fahrtFeldSetzen(page, "text", zeit, 1);
  gesetzt.abfahrtsort = await fahrtFeldSetzen(page, "text", ort, 2);
  if (fzFrei.length) gesetzt.fahrzeug = await fahrtFeldSetzen(page, "option", fzFrei[0].text);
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
    mehrfeld: nachBaustelle.da && nachBaustelle.texte.length === form.texte.length + 1,
    felder_ruhe: form.texte.length, felder_nach: nachBaustelle.da ? nachBaustelle.texte.length : null };
}

/** Attend que le formulaire « + Neue Fahrt » soit VIDE : c est le signe que
 *  « Anlegen » a rendu la main (FahrgemeinschaftBereich.jsx, `setForm`). */
async function formularLeerAbwarten(page, sekunden = 30) {
  const vus = new Map();
  const t0 = Date.now();
  let form = null;
  let leer = false;
  for (;;) {
    await toastsEinsammeln(page, vus, null);
    try { form = await neueFahrtLesen(page); } catch { form = null; }
    leer = !!(form && form.da && form.texte.every((x) => !String(x.wert || "").trim()));
    if (leer || Date.now() - t0 > sekunden * 1000) break;
    await warten(350);
  }
  return { ok: leer, werte: form && form.da ? form.texte.map((x) => x.wert) : null,
    toasts: [...vus.values()], dauer_s: Math.round((Date.now() - t0) / 100) / 10 };
}

/** Pose le conducteur puis clique « Anlegen » (guetteur arme avant), et
 *  attend MA ligne. Un refus est une mesure, pas une panne. */
async function fahrtVersuchen(page, bs, ort, kandidaten, sekunden = 240) {
  const versuche = [];
  for (const nm of kandidaten) {
    const ok = await fahrtFeldSetzen(page, "option", nm);
    if (!ok.ok) { versuche.push({ fahrer: nm, grund: ok.grund }); continue; }
    await guetteur(page);
    const klick = await anlegenKlick(page);
    if (!klick.ok) { versuche.push({ fahrer: nm, grund: klick.grund }); break; }
    const w = await fahrtAbwarten(page, bs, ort, sekunden);
    const err = w.fehler || fehlerToast(w.toasts);
    versuche.push({ fahrer: nm, ok: w.ok, dauer_s: w.dauer_s, fehler: err ? err.text : null, klick, toasts: w.toasts });
    if (w.ok) return { ok: true, fahrer: nm, karte: w.karte, klick, toasts: w.toasts, versuche };
    if (err && /Führerschein/i.test(err.text)) continue;
    return { ok: false, versuche, toasts: w.toasts };
  }
  return { ok: false, versuche, toasts: [] };
}

/** Retire les Fahrten que la recette a posees — reconnues a SON chantier.
 *  Le 🗑 les met au Papierkorb avec un motif Pflicht qui porte l empreinte du
 *  lauf : elles restent restaurables. */
async function meineFahrtenLoeschen(page, bs, tag, zweck = "retrait") {
  const schritte = [];
  let amTag = false;
  for (let essai = 0; essai < 3 && !amTag; essai++) {
    try { amTag = await tagSetzen(page, tag); } catch { amTag = false; }
    if (!amTag) await warten(700);
  }
  if (!amTag) {
    return { ok: false, offen: "?", schritte,
      grund: `le champ de jour n accepte plus ${tag} : la liste des Fahrten ne peut pas etre lue sur le bon jour, et une liste vide ne prouverait rien` };
  }
  let sichtbar = null;
  for (let essai = 0; essai < 3 && !sichtbar; essai++) {
    try { sichtbar = await kartenLesen(page, "🚗"); } catch { sichtbar = null; }
    if (!sichtbar) { await segmentZu(page, "🚗"); await warten(700); }
  }
  if (!sichtbar) {
    return { ok: false, offen: "?", schritte,
      grund: `la section « 🚗 Fahrten » ne revient pas a l ecran : impossible de savoir si des Fahrten « ${bs} » restent, et impossible de les retirer` };
  }
  for (let tour = 0; tour < 6; tour++) {
    let meine;
    try { meine = (await fahrtenDesTages(page)).filter((k) => k.name.includes(bs)); }
    catch (e) { return { ok: false, offen: "?", schritte, grund: `la liste des Fahrten n est pas lisible : ${String((e && e.message) || e).slice(0, 120)}` }; }
    if (!meine.length) return { ok: true, offen: 0, schritte, entfernt: schritte.length };
    await guetteur(page);
    const klick = await page.evaluate(({ b }) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")].find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🚗");
      if (!sec) return { ok: false, grund: "le segment « 🚗 Fahrten » n est pas ouvert" };
      const c = [...sec.querySelectorAll(".uk-karte")]
        .filter((x) => !n((x.querySelector(".uk-name") || {}).innerText).startsWith("+"))
        .find((x) => n((x.querySelector(".uk-name") || {}).innerText).includes(b));
      if (!c) return { ok: false, grund: `aucune Fahrt « ${b} » a l ecran` };
      const t = [...c.querySelectorAll(".uk-akt button")].find((x) => n(x.innerText) === "🗑");
      if (!t) return { ok: false, grund: "la carte n offre pas le bouton « 🗑 »" };
      if (t.disabled) return { ok: false, grund: "le bouton « 🗑 » est desactive" };
      t.scrollIntoView({ block: "center", behavior: "instant" });
      t.click();
      return { ok: true, karte: n((c.querySelector(".uk-name") || {}).innerText) };
    }, { b: bs });
    if (!klick.ok) return { ok: false, offen: meine.length, schritte, grund: klick.grund };
    const box = await boxAntworten(page, `${bs} · ${LAUF} · ${zweck} : Fahrt d essai posee par la recette BE le ${tag} sur son propre chantier, `
      + "retiree aussitot la mesure faite. Elle reste au Papierkorb et se restaure.", { spur: SPUR("fg-fahrt-anlegen") });
    if (!box.ok) { await boxAbbrechen(page); return { ok: false, offen: meine.length, schritte, grund: `la boite du motif du 🗑 : ${box.grund}` }; }
    const vus = new Map();
    const neu = [];
    let weg = false;
    const t0 = Date.now();
    while (!weg && Date.now() - t0 < 240 * 1000) {
      await warten(400);
      await toastsEinsammeln(page, vus, neu);
      try { weg = (await fahrtenDesTages(page)).filter((k) => k.name.includes(bs)).length < meine.length; } catch { weg = false; }
      if (neu.some((t) => t.typ === "err")) break;
    }
    const err = neu.find((t) => t.typ === "err");
    schritte.push({ karte: klick.karte, weg, fehler: err ? err.text : null });
    if (!weg) return { ok: false, offen: meine.length, schritte, grund: err ? `le 🗑 est refuse : « ${err.text} »` : "la Fahrt est encore a l ecran 240 s apres le 🗑" };
  }
  const reste = (await fahrtenDesTages(page)).filter((k) => k.name.includes(bs));
  return { ok: !reste.length, offen: reste.length, schritte, grund: reste.length ? `${reste.length} Fahrt(en) restent apres six retraits` : "" };
}

async function fahrtLauf(page, o, g, bs, zeit, lu) {
  const tag = tagVon(g);
  //  ⓪ CE QU UN LAUF PRECEDENT A LAISSE : MES Fahrten (mon chantier d essai)
  //  partent au Papierkorb avant la mesure, pour que la regle du deuxieme
  //  vehicule soit jugee sur un etat connu.
  const alt = (await fahrtenDesTages(page)).filter((k) => k.name.includes(bs));
  if (alt.length) {
    lu.vorlauf = { geste: "🗑 sur les Fahrten d essai laissees par un lauf precedent", anzahl: alt.length, ...(await meineFahrtenLoeschen(page, bs, tag, "vorlauf")) };
    if (!lu.vorlauf.ok) {
      return { statut: "BLOCKED",
        grund: `${alt.length} Fahrt(en) d essai d un lauf precedent sont encore la et n ont pas pu etre retirees (${lu.vorlauf.grund}) : `
          + "la regle du deuxieme vehicule ne peut pas etre jugee sur un etat inconnu" };
    }
  }
  const vorher = await fahrtenDesTages(page);
  lu.fahrten_vorher = vorher.map((k) => k.name);
  if (vorher.some((k) => k.name.includes(bs))) return { statut: "BLOCKED", grund: `le chantier d essai « ${bs} » porte encore des Fahrten apres le menage` };

  // ---- ① LA PREMIERE FAHRT : le motif du 2e vehicule ne doit PAS paraitre ----
  const ort1 = `${FAHRT_ORT()} #1`;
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
      grund: `aucune Fahrt du ${tag} ne dessert « ${bs} », et le formulaire montre pourtant le champ du motif du deuxieme vehicule `
        + "(Bloc 25 : il est reserve au cas ou un autre vehicule dessert deja la Baustelle ce jour la)" };
  }
  const v1 = await fahrtVersuchen(page, bs, ort1, FAHRER_NAMEN.slice(0, 4));
  lu.erste.versuche = v1.versuche;
  if (!v1.ok) {
    const refus = (v1.versuche || []).map((v) => `${v.fahrer} : ${v.fehler || v.grund || "aucune ligne a l ecran"}`).join(" | ");
    const err = (v1.versuche || []).map((v) => v.fehler).filter(Boolean)[0];
    return { statut: err ? "BLOCKED" : "FAIL", grund: err ? `l application refuse la creation : ${refus}` : `aucune Fahrt n est apparue a l ecran : ${refus}` };
  }
  lu.erste.angelegt = { fahrer: v1.fahrer, name: v1.karte.name, chips: v1.karte.chips, fakten: v1.karte.fakten };
  const zurueck = await formularLeerAbwarten(page, 30);
  lu.erste.formular_zurueckgesetzt = zurueck.werte;
  lu.erste.formular_leer_nach_s = zurueck.dauer_s;
  if (!zurueck.ok) {
    return { statut: "FAIL",
      grund: `la Fahrt vers « ${bs} » est a l ecran, mais le formulaire « + Neue Fahrt » garde ses valeurs ${zurueck.dauer_s} s apres `
        + `(${(zurueck.werte || []).filter(Boolean).map((x) => `« ${x} »`).join(", ") || "?"}) : « Anlegen » n a pas rendu la main` };
  }

  // ---- ② LA SECONDE : le champ DOIT paraitre, et le refus DOIT venir ----
  const ort2 = `${FAHRT_ORT()} #2`;
  lu.zweite = { abfahrtsort: ort2 };
  const f2 = await fahrtFormularFuellen(page, bs, ort2, zeit);
  lu.zweite.formular = { felder_ruhe: f2.felder_ruhe, felder_nach: f2.felder_nach, gewartet_s: f2.gewartet_s, ok: f2.ok };
  if (!f2.ok) return { statut: "FAIL", grund: `le formulaire n est plus lisible pour la seconde Fahrt : ${f2.grund}` };
  lu.zweite.gesetzt = f2.gesetzt;
  lu.zweite.mehrfahrzeug_feld = { erwartet: true, gelesen: f2.mehrfeld };
  if (!f2.mehrfeld) {
    return { statut: "FAIL",
      grund: `une Fahrt du ${tag} dessert deja « ${bs} », et le champ « Warum ein weiteres Fahrzeug? (Pflicht) » ne parait pas `
        + `(${f2.felder_nach} champ(s) libre(s) ${f2.gewartet_s} s apres le remplissage, contre ${f2.felder_ruhe} au repos, chantier vide)` };
  }
  const ohneGrund = await fahrtVersuchen(page, bs, ort2, [v1.fahrer === FAHRER_NAMEN[0] ? (FAHRER_NAMEN[1] || FAHRER_NAMEN[0]) : FAHRER_NAMEN[0]], 60);
  lu.zweite.ohne_grund = ohneGrund.versuche;
  const bordErr = (ohneGrund.versuche || []).map((v) => v.fehler).filter(Boolean)[0] || null;
  lu.zweite.refus_ohne_grund = bordErr;
  if (ohneGrund.ok) {
    return { statut: "FAIL",
      grund: `la seconde Fahrt vers « ${bs} » a ete creee SANS motif de deuxieme vehicule : la porte du Bloc 25 ne s est pas fermee` };
  }
  if (!bordErr) return { statut: "FAIL", grund: "la seconde Fahrt sans motif n a produit NI ligne NI refus nomme : le controle du deuxieme vehicule s est perdu en silence" };
  if (!MEHRFAHRZEUG_REFUS.test(bordErr)) return { statut: "FAIL", grund: `la seconde Fahrt sans motif a bien ete refusee, mais pas par la regle du deuxieme vehicule : « ${KUERZEN(bordErr, 200)} »` };
  const jetzt = await neueFahrtLesen(page);
  lu.zweite.felder_vor_grund = jetzt.da ? jetzt.texte.length : null;
  if (!jetzt.da || jetzt.texte.length !== f2.felder_ruhe + 1) {
    return { statut: "FAIL",
      grund: `apres le refus, le formulaire ne porte plus ${f2.felder_ruhe + 1} champs libres mais ${jetzt.da ? jetzt.texte.length : "aucun"} : le champ du motif ne peut pas etre designe par sa place` };
  }
  lu.zweite.grund_gesetzt = await fahrtFeldSetzen(page, "text", `${bs} · ${LAUF} : deuxieme voiture de la recette sur son propre chantier d essai.`, jetzt.texte.length - 1);
  const v2 = await fahrtVersuchen(page, bs, ort2, FAHRER_NAMEN.slice(0, 4));
  lu.zweite.versuche = v2.versuche;
  if (!v2.ok) {
    const refus = (v2.versuche || []).map((v) => `${v.fahrer} : ${v.fehler || v.grund || "aucune ligne a l ecran"}`).join(" | ");
    return { statut: "FAIL", grund: `le motif du deuxieme vehicule est rempli et la seconde Fahrt n est toujours pas creee : ${refus}` };
  }
  lu.zweite.angelegt = { fahrer: v2.fahrer, name: v2.karte.name, chips: v2.karte.chips, fakten: v2.karte.fakten };
  //  Lues SANS recharger : conducteur et heure de chacune.
  for (const [nr, karte, fahrer] of [[1, v1.karte, v1.fahrer], [2, v2.karte, v2.fahrer]]) {
    if (!(karte.fakten || []).some((f) => f.startsWith("👤") && f.includes(fahrer))) return { statut: "FAIL", grund: `la Fahrt n° ${nr} ne porte pas « 👤 Fahrer: ${fahrer} »` };
    if (!(karte.chips || []).some((c) => c.text.includes(zeit))) return { statut: "FAIL", grund: `la Fahrt n° ${nr} ne porte pas l heure de depart « ${zeit} »` };
  }
  lu.fahrer = [v1.fahrer, v2.fahrer];
  const beweis = `deux Fahrten manuelles posees le ${tag} sur le chantier d essai de la recette, lues avec leur conducteur, leur heure `
    + "et leur point de depart ; le champ du motif du deuxieme vehicule est absent a la premiere et present a la seconde, et "
    + `« Anlegen » sans motif a bien ete refuse par « ${KUERZEN(bordErr, 120)} »`;
  return { statut: "PASS", beweis };
}

// ------------------------------------------------------------
//  LE FORMULAIRE « + NEUE FAHRT ». On ne vise AUCUN libelle : le champ du
//  chantier se reconnait a son `list="fg-baustellen"`, les places a leur
//  `type=number`, les deux selecteurs a ce que leurs OPTIONS contiennent, et
//  les champs libres a leur ordre dans le document.
// ------------------------------------------------------------
// AUDIT DU 08.10.2026 (lot 1) · FAHRER ET FAHRZEUG SONT DES JOSANWAHL
// (FahrgemeinschaftBereich.jsx l.522 et l.527, clause 459). `.fgrid select`
// ne trouvait plus rien : « 0 selecteur(s) » et le formulaire sortait
// BLOCKED sur un ecran sain. Les deux listes se comptent par leur bouton
// `.jw-knopf` ; leurs options ne se lisent que feuille ouverte (sur demande,
// `optionen: true`, pas dans les attentes qui relisent en boucle). Leur
// valeur n est pas dans le DOM : sur la liste Fahrzeug, le rang 0 est
// « — Fahrzeug — » (valeur vide), le rang 1 « Privatauto » (valeur
// `privat`), les plaques suivent ; sur la liste Fahrer, le rang 0 est
// « — Fahrer — ». C est ce que `wert` rend, pour que les filtres d avant
// gardent leur sens.
const neueFahrtLesenRoh = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🚗");
  if (!sec) return { da: false, grund: "aucune section « 🚗 » a l ecran : le segment Fahrten n est pas ouvert" };
  const c = [...sec.querySelectorAll(".uk-karte")].find((x) => n((x.querySelector(".uk-name") || {}).innerText).startsWith("+"));
  if (!c) return { da: false, grund: "la carte « + Neue Fahrt » n est pas rendue (droit d ecriture du domaine ?)" };
  document.querySelectorAll("[data-be-ziel=\"fg-neue-fahrt\"]").forEach((x) => x.removeAttribute("data-be-ziel"));
  c.setAttribute("data-be-ziel", "fg-neue-fahrt");
  const lab = (el) => { const l = el.closest("label"); return l ? n(l.innerText).split(" ").slice(0, 6).join(" ") : ""; };
  const knopf = c.querySelector(".fakt button.btn-prim");
  const nativ = [...c.querySelectorAll(".fgrid select")];
  return {
    da: true,
    titel: n((c.querySelector(".uk-name") || {}).innerText),
    selects: nativ.length
      ? nativ.map((s, i) => ({ i, art: "nativ", label: lab(s),
        optionen: [...s.options].map((op) => ({ wert: op.value, text: n(op.text), aus: !!op.disabled })) }))
      : [...c.querySelectorAll(".fgrid .jw-knopf")].map((k, i) => ({ i, art: "hauswahl", label: lab(k),
        gewaehlt: n((k.querySelector(".jw-wert") || {}).innerText), optionen: [] })),
    texte: [...c.querySelectorAll('.fgrid input:not([type="number"])')].map((x, i) => ({ i, label: lab(x),
      liste: x.getAttribute("list") || "", wert: String(x.value || "") })),
    zahlen: [...c.querySelectorAll('.fgrid input[type="number"]')].map((x, i) => ({ i, label: lab(x), wert: String(x.value || "") })),
    knopf: knopf ? { text: n(knopf.innerText), aus: !!knopf.disabled } : null,
  };
});

const FG_WAHL_WURZEL = "[data-be-ziel=\"fg-neue-fahrt\"] .fgrid";

/** Le formulaire, et, sur demande, les options des deux listes de la maison
 *  (feuille ouverte puis refermee, liste par liste). */
async function neueFahrtLesen(page, { optionen = false } = {}) {
  const r = await neueFahrtLesenRoh(page);
  if (!r.da || !optionen) return r;
  for (const s of r.selects) {
    if (s.art !== "hauswahl") continue;
    const o = await wahlOptionenLesen(page, { innerhalb: FG_WAHL_WURZEL, index: s.i });
    if (!o.ok) { s.grund = o.grund; continue; }
    // Rang 0 = l invite (valeur vide) ; sur la liste Fahrzeug, rang 1 = Privatauto.
    s.optionen = o.optionen.map((op, j) => ({
      wert: j === 0 ? "" : (s.i === 1 && j === 1 ? "privat" : op.text), text: op.text, aus: !!op.gesperrt, rang: j }));
  }
  return r;
}

/** Pose une valeur dans le formulaire de la Fahrt neuve.
 *   · "baustelle" : l input qui porte `list="fg-baustellen"` ;
 *   · "plaetze"   : l unique `input[type=number]` ;
 *   · "text"      : le n-ieme champ libre (0 = chantier, 1 = Abfahrt,
 *                   2 = Abfahrtsort, 3 = Ziel-Adresse, 4 = motif du 2e
 *                   vehicule quand il parait) ;
 *   · "option"    : l option qui porte EXACTEMENT ce texte, dans celui des
 *                   deux selecteurs qui la possede. */
async function fahrtFeldSetzen(page, was, wert, idx = 0) {
  if (was !== "option") return fahrtFeldSetzenRoh(page, was, wert, idx);
  // Audit lot 1 : sur la forme de la maison, l option se cherche dans les
  // deux listes (texte EXACT, ou debut de texte comme avant), puis se pose par
  // son rang et se relit sur le bouton.
  const form = await neueFahrtLesen(page, { optionen: true });
  if (!form.da) return { ok: false, grund: form.grund };
  if (!form.selects.length || form.selects[0].art !== "hauswahl") return fahrtFeldSetzenRoh(page, was, wert, idx);
  const nn = (s) => String(s || "").replace(/\s+/g, " ").trim();
  for (const s of form.selects) {
    const op = (s.optionen || []).find((x) => nn(x.text) === nn(wert)) || (s.optionen || []).find((x) => nn(x.text).startsWith(nn(wert)));
    if (!op) continue;
    if (op.aus) return { ok: false, grund: `l option « ${op.text} » est fermee` };
    const r = await waehlen(page, null, { innerhalb: FG_WAHL_WURZEL, index: s.i }, op.rang, { marke: `fg-neue-fahrt-${s.i}` });
    return r.ok ? { ok: true, gelesen: r.text, art: r.art } : { ok: false, grund: r.grund };
  }
  return { ok: false, grund: `aucun selecteur du formulaire n offre « ${wert} »` };
}

const fahrtFeldSetzenRoh = (page, was, wert, idx = 0) => page.evaluate(({ was, wert, idx }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🚗");
  const c = sec && [...sec.querySelectorAll(".uk-karte")].find((x) => n((x.querySelector(".uk-name") || {}).innerText).startsWith("+"));
  if (!c) return { ok: false, grund: "la carte « + Neue Fahrt » n est pas rendue" };
  const poser = (el, v) => {
    el.scrollIntoView({ block: "center", behavior: "instant" });
    el.focus();
    // CLAUSE 459 — une JosanWahl est un BOUTON : le setter de
    // HTMLInputElement y poserait une propriete "value" que personne ne lit,
    // et ce poseur rendrait VRAI pour un geste qui n a rien fait. On LEVE,
    // avec le motif et le bon outil (_hauswahl.mjs).
    if (el.classList && (el.classList.contains("jw-knopf") || el.classList.contains("jw"))) {
      throw new Error("CLAUSE 459 : l element vise est une liste de choix de la maison (JosanWahl), pas un champ. "
        + "Sa valeur ne se pose pas par un setter : il faut ouvrir sa feuille et cliquer une option. "
        + "Appeler waehlen()/lireWahl() de scripts/v10/schirm/proben/_hauswahl.mjs.");
    }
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
      if (op.disabled) return { ok: false, grund: `l option « ${n(op.text)} » est fermee` };
      return poser(s, op.value);
    }
    return { ok: false, grund: `aucun selecteur du formulaire n offre « ${wert} »` };
  }
  return { ok: false, grund: `champ inconnu : ${was}` };
}, { was, wert, idx });

/** Attend que MA Fahrt paraisse dans la liste du jour, en relevant les
 *  toasts en chemin ; un refus vu par le guetteur arrete l attente. */
async function fahrtAbwarten(page, baustelle, ort, sekunden = 240) {
  const vus = new Map();
  const neu = [];
  const t0 = Date.now();
  let karte = null;
  for (;;) {
    await toastsEinsammeln(page, vus, neu);
    try {
      const alle = (await kartenLesen(page, "🚗")) || [];
      karte = alle.find((k) => !k.name.startsWith("+") && k.name.includes(baustelle) && k.texte.includes(ort)) || null;
    } catch { karte = null; }
    if (karte || neu.some((t) => t.typ === "err") || Date.now() - t0 > sekunden * 1000) break;
    await warten(350);
  }
  await toastsEinsammeln(page, vus, neu);
  return { ok: !!karte, karte, toasts: [...vus.values()], fehler: neu.find((t) => t.typ === "err") || null,
    dauer_s: Math.round((Date.now() - t0) / 100) / 10 };
}

// ============================================================
//  24.09.2026 — LE SEMOIR DE MENAGE « fg-reste-abbau » : HORS DES ANCRES,
//  JOUE PAR LE CONDUCTEUR, AVANT LE PROFIL (BE-SEMOIRE.json, cle « saat »,
//  fuer: ["fahrgemeinschaft"]).
//
//  POURQUOI. Les tours d avant la regle « chaque lot retire ce qu il pose »
//  ont laisse, sur le JOUR DE L HORLOGE (07.10, jamais le 08.10 ou joue
//  l equipage de ce lot), trois residus marques BE qui faussent toute
//  analyse de covoiturage de ce jour-la (ils tenaient M01, M03, M04, M05,
//  M07, M09, M13 « unterwegs ») ou bloquent une case du Vorschlag :
//   · cinq Fahrten manuelles « BE-FG2 … » (posees par le lot 2, PASS
//     anterieur au retrait) : deja mises a la corbeille par une autre
//     fenetre le 24.09 a 02h00 (motif « BE Reparatur 24.09 », 0 Fahrt
//     active relue, Papierkorb 7 — contre-verifie par le pupitre). Ce
//     sous-geste RELIT seulement l absence (par `meineFahrtenLoeschen`, deja
//     ecrite plus haut pour les Fahrten d essai de ce lot), et ne pose rien
//     de nouveau s il n en retrouve plus aucune ;
//   · la Fahrgemeinschaft « VT2609-B06 Nürnberg » (M14 Stefan Huber
//     conducteur, M07 Kamil Nowak passager), confirmee par l ANCIEN lot
//     einsatzleiter-4 au Treffpunkt « VT2609-BE-EL4 Treffpunkt », restee
//     « Bestätigt » : exactement le cas que `halterLesen`/`fremdGrund`
//     nomment deja plus haut (« celui qui l a posee … doit le rendre par
//     ↩ Bestätigung zurücknehmen »). Ce lot n a jamais le droit de poser ni
//     de reprendre l objet d un autre lot pour son PROPRE geste — mais ici
//     c est NOTRE degat (elle empeche toute analyse BE-EL2 du 07.10 et tient
//     deux hommes du monde pour toute la journee) : le menage la reprend par
//     la MEME porte que ce fichier utilise pour rendre SES propres cartes au
//     repos (`bestaetigung-zuruecknehmen`, data-geste), reconnue SEULEMENT a
//     son Treffpunkt BE-EL4 (la preuve exigee), jamais a une carte sans
//     marque ;
//   · le probleme ⚠ ouvert dont le motif COMMENCE PAR « VT2609 · bloc BE
//     (recette d'écran, 07.10.2026) » (pose par le lot mitarbeiter, motif
//     marque VT2609-BE, be/mitarbeiter-4.mjs), toujours OUVERT : ferme par
//     « ✓ klären », l unique porte de l onglet ⚠ (`problemKlaeren`, deja
//     ecrite plus haut pour les cas « sonstiges » de ce lot).
//
//  IDEMPOTENT. Les trois sous-gestes RELISENT l absence avant d agir (aucune
//  Fahrt « BE-FG2 », aucune carte au Treffpunkt BE-EL4/nommee B06, aucun cas
//  ⚠ ouvert a ce motif) et rendent PASS sans rien reposer ni reprendre une
//  seconde fois. LE JOUR EST TOUJOURS CELUI DE L HORLOGE (`tagSetzen`,
//  jamais `zumTag`, qui vivrait sur le 08.10 de l equipage du lot).
//
//  CE QU IL NE TOUCHE JAMAIS : un objet SANS la marque BE, sauf la seule
//  carte nommee ici (B06), dont le Treffpunkt BE-EL4 est la preuve exigee
//  par l ordre du 24.09.
//
//  24.09.2026 (tours 5 et 6) — « ✓ » N EST PAS UN SEGMENT. Les deux tours
//  ont rendu BLOCKED « le segment « ✓ » (FG decidees du jour) n est pas offert
//  par la barre », le second sur un profil dont le service worker etait pose :
//  un defaut de la recette, pas de l ecran. La barre `.seg2.wide` porte CINQ
//  segments (🎯 🚗 🧐 ⚠ 📊 — FahrgemeinschaftBereich.jsx, l.262-270, et l en-tete
//  de ce fichier le disait deja) ; « ✓ ENTSCHIEDEN AN DIESEM TAG » est une
//  SECTION du segment 🎯 (FgVorschlaege.jsx l.379-382), rendue SEULEMENT
//  quand au moins une FG est decidee ce jour (`tagesFgs.length > 0`) — c est
//  la que `kartenLesen(page, "✓")` et `karteKnopf` la cherchent partout
//  ailleurs dans ce lot. Le menage choisit donc 🎯, attend que sa section
//  « 🎯 » soit rendue (l ecran est pret : 240 s par element), puis lit la
//  section « ✓ ».
//
//  L ABSENCE SE LIT, ELLE NE SE DEVINE PAS. Les FG decidees viennent d une
//  requete a part (`qF`, FahrgemeinschaftBereich.jsx l.75) et aucun marqueur
//  de chargement n est rendu : la section « ✓ » absente ne vaut « aucune FG
//  decidee ce jour » qu apres FG_ABSENZ_S secondes d un ecran 🎯 rendu. Meme
//  regle pour ⚠ (requete `qP`) : une ligne quelconque rendue prouve que la
//  liste a parle ; sans aucune ligne, l absence de NOTRE cas se lit apres la
//  meme patience. Un menage qui ne trouve rien a menager rend PASS par cette
//  relecture, apres UN rechargement — jamais BLOCKED.
// ============================================================
const FG_SEK = 240;
const FG_ABSENZ_S = 60;
const sektionDa = (page, p) => page.evaluate((x) => [...document.querySelectorAll(".fg-bereich section.sec")]
  .some((s) => String((s.querySelector(".sec-n") || {}).innerText || "").replace(/\s+/g, " ").trim() === x), p).catch(() => false);

/** Choisit le segment dont le libelle commence par `picto` ET attend que la
 *  section `.sec-n` du meme pictogramme soit rendue (par element, 240 s). */
async function segmentMitSektion(page, picto, sekunden = FG_SEK) {
  const t0 = Date.now();
  const s = () => Math.round((Date.now() - t0) / 100) / 10;
  let geklickt = false;
  for (;;) {
    if (!(await sektionDa(page, picto))) geklickt = (await segmentZu(page, picto)) || geklickt;
    if (await sektionDa(page, picto)) return { ok: true, s: s() };
    if (Date.now() - t0 > sekunden * 1000) {
      return { ok: false, s: s(), grund: geklickt
        ? `le segment « ${picto} » a ete choisi mais sa section « ${picto} » ne se rend pas en ${s()} s`
        : `le segment « ${picto} » n est pas offert par la barre \`.seg2.wide\` en ${s()} s` };
    }
    await warten(500);
  }
}

/** Les cartes de la section « ✓ » d un ecran 🎯 RENDU. `sektion: false`
 *  (aucune FG decidee ce jour, `karten: []`) seulement apres FG_ABSENZ_S
 *  secondes sans la section. */
async function entschiedeneLesen(page) {
  const t0 = Date.now();
  for (;;) {
    const karten = await kartenLesen(page, "✓").catch(() => null);
    if (karten) return { karten, sektion: true, s: Math.round((Date.now() - t0) / 100) / 10 };
    if (Date.now() - t0 > FG_ABSENZ_S * 1000) return { karten: [], sektion: false, s: Math.round((Date.now() - t0) / 100) / 10 };
    await warten(1000);
  }
}

/** Les lignes de la section « ⚠ » d un ecran ⚠ RENDU, apres que la liste a
 *  parle (une ligne au moins) ou apres FG_ABSENZ_S secondes sans ligne. */
async function problemeGelesen(page) {
  const t0 = Date.now();
  for (;;) {
    const zeilen = await problemeLesen(page).catch(() => null);
    if (zeilen && zeilen.length) return { zeilen, gesprochen: true, s: Math.round((Date.now() - t0) / 100) / 10 };
    if (Date.now() - t0 > FG_ABSENZ_S * 1000) return { zeilen: zeilen || [], gesprochen: false, s: Math.round((Date.now() - t0) / 100) / 10 };
    await warten(1000);
  }
}

export const SAAT = {
  "fg-reste-abbau": async (page, o, g) => {
    const anker = "fg-reste-abbau";
    const TAG = "2026-10-07";
    const EL4 = "VT2609-BE-EL4 Treffpunkt";
    const B06 = "VT2609-B06";
    const PROBLEM_MARKE = "VT2609 · bloc BE (recette d'écran, 07.10.2026)";
    const lu = {};

    // ---- ecran, jour de l horloge (jamais celui de l equipage du lot) ----
    const auf = await zumBereich(page, o);
    if (!auf.ok) return { statut: "BLOCKED", grund: `ecran Fahrgemeinschaft non atteint : ${auf.grund}` };
    if (!(await tagSetzen(page, TAG))) {
      return { statut: "BLOCKED", grund: `le champ de jour de l ecran n accepte pas ${TAG}` };
    }

    // ---- ① les cinq Fahrten « BE-FG2 … » : deja a la corbeille (24.09
    //      02h00) — relecture, retrait si il en reparaissait une ----
    if (!(await segmentZu(page, "🚗"))) {
      return { statut: "BLOCKED", grund: "le segment « 🚗 Fahrten » n est pas offert par la barre" };
    }
    const fahrten = await meineFahrtenLoeschen(page, "BE-FG2", TAG, "fg-reste-abbau");
    lu.fahrten_be_fg2 = { ok: fahrten.ok, offen_avant: fahrten.offen, retirees: fahrten.entfernt || 0, grund: fahrten.grund || "" };
    if (!fahrten.ok) return { statut: "FAIL", lu, grund: `Fahrten « BE-FG2 » du ${TAG} : ${fahrten.grund}` };

    // ---- ② la FG « VT2609-B06 Nürnberg » au Treffpunkt BE-EL4, toujours
    //      « Bestätigt » : reprise par sa propre porte. Elle vit dans la
    //      section « ✓ » du segment 🎯 (voir l en-tete : « ✓ » n est pas un
    //      segment). ----
    const vs = await segmentMitSektion(page, "🎯");
    if (!vs.ok) return { statut: "BLOCKED", lu, grund: `Vorschläge (🎯) : ${vs.grund}` };
    const ent = await entschiedeneLesen(page);
    let karten = ent.karten;
    lu.entschieden = { sektion: ent.sektion, karten: karten.length, gelesen_nach_s: ent.s };
    let cible = (karten || []).find((k) => istGruen(k) && ((treffpunktVon(k) || "").includes(EL4) || k.name.includes(B06)));
    if (!cible) {
      lu.fg_b06 = { ok: true, deja_absente: true,
        wie: ent.sektion ? `section « ✓ » rendue (${karten.length} carte(s)), aucune « Bestätigt » au Treffpunkt « ${EL4} » ni nommee « ${B06} »`
          : `aucune section « ✓ » ${FG_ABSENZ_S} s apres le rendu de 🎯 : aucune FG decidee le ${TAG}` };
    } else {
      const sel = selVon(cible, EL4);
      const motif = `${B06} Nürnberg · ${EL4} : Vorschlag confirme par l ancien lot einsatzleiter-4, residu du `
        + `${TAG} qui empeche toute analyse de covoiturage du jour ; rendu au repos par le menage BE (fg-reste-abbau).`;
      const r = await gesteSpielen(page, sel, "bestaetigung-zuruecknehmen", { boxen: [{ wert: motif, motif: true }], anker, pruef: istBernstein });
      lu.fg_b06 = { avant: kurzKarte(cible), geste: kurz(r) };
      if (!r.ok) return { statut: "FAIL", lu, grund: `« ${B06} » au Treffpunkt « ${EL4} » : ${r.grund}` };
    }

    // ---- ③ le probleme ⚠ ouvert du 07.10, motif marque ----
    const ps = await segmentMitSektion(page, "⚠");
    if (!ps.ok) return { statut: "BLOCKED", lu, grund: `Probleme (⚠) : ${ps.grund}` };
    const pv = await problemeGelesen(page);
    const zeilesAvant = pv.zeilen;
    const ouvert = (zeilesAvant || []).find((z) => z.offen && !z.geklaert && z.text.includes(PROBLEM_MARKE));
    if (!ouvert) {
      lu.probleme_be = { ok: true, deja_absent: true, zeilen: zeilesAvant.length,
        wie: pv.gesprochen ? `${zeilesAvant.length} ligne(s) rendue(s), aucune OUVERTE a ce motif`
          : `aucune ligne dans la section « ⚠ » ${FG_ABSENZ_S} s apres son rendu` };
    } else {
      const kl = await problemKlaeren(page, PROBLEM_MARKE,
        `${SPUR(anker)} : cas de recette du ${TAG} referme par le menage BE (fg-reste-abbau), lisible sous « Geklärt ».`, anker);
      lu.probleme_be = kl;
      if (!kl.ok) return { statut: "FAIL", lu, grund: `probleme ⚠ « ${PROBLEM_MARKE} » : ${kl.grund}` };
    }

    // ---- UN rechargement, relecture finale des trois portes (jamais
    //      `neuLaden`/`zumTag`, qui reviendraient au 08.10 de l equipage) ----
    const schreibungen = await schreibungenAbwarten(page, 240);
    lu.rechargement = { schreibungen };
    try { await page.reload({ waitUntil: "networkidle2" }); }
    catch (e) { return { statut: "FAIL", lu, grund: `rechargement final : ${String((e && e.message) || e).slice(0, 160)}` }; }
    // 24.09.2026 : 240 s par element (l app met plus de 40 s a se poser sous
    // le balayage), une lecture tuee par la navigation vaut « pas encore ».
    let sideNav = false;
    for (let i = 0; i < FG_SEK * 2; i++) {
      sideNav = await page.evaluate(() => !!document.querySelector(".side-nav")).catch(() => false);
      if (sideNav) break;
      await warten(500);
    }
    if (!sideNav) return { statut: "FAIL", lu, grund: `aucune barre laterale ${FG_SEK} s apres le rechargement final` };
    const auf2 = await zumBereich(page, o);
    if (!auf2.ok) return { statut: "FAIL", lu, grund: `apres rechargement, ecran Fahrgemeinschaft non atteint : ${auf2.grund}` };
    if (!(await tagSetzen(page, TAG))) return { statut: "FAIL", lu, grund: `apres rechargement, le champ de jour n accepte plus ${TAG}` };
    const vs2 = await segmentMitSektion(page, "🎯");
    if (!vs2.ok) return { statut: "FAIL", lu, grund: `apres rechargement, Vorschläge (🎯) : ${vs2.grund}` };
    const ent2 = await entschiedeneLesen(page);
    karten = ent2.karten;
    lu.nach_neuladen = { entschieden: { sektion: ent2.sektion, karten: karten.length, gelesen_nach_s: ent2.s } };
    const resteFremd = (karten || []).find((k) => istGruen(k) && ((treffpunktVon(k) || "").includes(EL4) || k.name.includes(B06)));
    if (resteFremd) return { statut: "FAIL", lu, grund: `apres rechargement, « ${B06} » reste « Bestätigt » au Treffpunkt « ${EL4} »` };
    const ps2 = await segmentMitSektion(page, "⚠");
    if (!ps2.ok) return { statut: "FAIL", lu, grund: `apres rechargement, Probleme (⚠) : ${ps2.grund}` };
    const pv2 = await problemeGelesen(page);
    const zeilesApres = pv2.zeilen;
    lu.nach_neuladen.probleme = { zeilen: zeilesApres.length, gesprochen: pv2.gesprochen, gelesen_nach_s: pv2.s };
    const resteOuvert = (zeilesApres || []).find((z) => z.offen && !z.geklaert && z.text.includes(PROBLEM_MARKE));
    if (resteOuvert) return { statut: "FAIL", lu, grund: `apres rechargement, le cas « ${PROBLEM_MARKE} » reste OUVERT` };

    return { statut: "PASS", lu: { ...lu, jour: TAG } };
  },
};
