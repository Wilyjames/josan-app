// ============================================================
//  BLOC BE · lohn · lot 4 — 9 fonction(s) du document.
//
//  Chaque cle de GESTE est une ANCRE du document d Abbildung. La fonction
//  joue cette fonction-la a l ecran, RELIT ce qu elle vient de poser, et
//  rend { statut, lu, grund } : PASS seulement quand l ecran redit le fait,
//  FAIL quand il le contredit, BLOCKED quand l ecran n offre pas le geste.
//
//   S75  lohn-buero-abschluss  Büro › fermer / rouvrir le mois (photo + DATEV Büro)
//   S75  lohn-abzuege-vorschuss  Abzüge › couper un Vorschuss au 15 (abziehen)
//   S75  lohn-abzuege-vorschuss-storno  Abzüge › reprendre une coupe de Vorschuss (abzugStornieren)
//   S76  lohn-abzuege-kraftstoff-decide  Abzüge › décider une retenue carburant (bestätigen/ablehnen)
//   S76  lohn-abzuege-kraftstoff-storno  Abzüge › reprendre une retenue carburant confirmée (lohnabzugStornieren)
//   S76  lohn-abschluss-schliessen  Monatsabschluss › fermer le mois (photo)
//   S77  lohn-abschluss-erzwungen  Monatsabschluss › fermer malgré des points ouverts (trotzdem schließen)
//   S77  lohn-abschluss-oeffnen  Monatsabschluss › rouvrir le mois (motif, point de restauration)
//   S77  lohn-suche-globale  Recherche globale › « Mitarbeiter suchen … »
// ============================================================
//
//  CE QUE CE LOT MESURE, ET POURQUOI DE CETTE FACON.
//
//  ①  LES NEUF FONCTIONS VIVENT DANS DEUX ECRANS, ET UN SEUL COMPTE : le
//     Lohn (automatisch) du menu VERWALTUNG (`lohnauto`, LohnBereich.jsx).
//     Sa barre `.seg2` porte SEPT onglets pour ce profil, dans cet ordre
//     fixe : 0 Lohn-Monat, 1 Mitarbeiter-Verlauf, 2 Nachweis, 3 Büro,
//     4 Abzüge, 5 Klärung, 6 Konditionen (LohnBereich.jsx l.2113-2124).
//     ON LES VISE PAR LEUR PLACE, jamais par leur libelle : `tt()` rend le
//     turc, le roumain ou le polonais selon le poste, et un lot qui
//     s accroche a « Abzüge » devient aveugle des qu un autre agent a
//     change la langue de ce profil Chrome (Wortlaut n°208, `josan:anzeige`).
//
//  ②  LE MOIS SE CHOISIT PAR SA CLEF, PAS PAR SON NOM. La barre des mois
//     (`.mp`) ecrit « Oktober 2026 » dans `.mp-l`, mais porte « 2026-10 »
//     dans son `title` (LohnBereich.jsx l.840). Le titre ne se traduit pas,
//     et il ne depend d aucun Intl : c est lui qu on lit et qu on vise.
//
//  ③  UN STATUT SE LIT DANS SA PASTILLE, JAMAIS DANS UN BOUTON. La colonne
//     Status des VORSCHÜSSE porte « ✂ abgezogen » dans une `.kf-chip.blau`,
//     et la MEME fleche « ↩ » se lit sur le BOUTON qui propose la reprise.
//     Chercher « ↩ » dans la ligne attrape le bouton (11.09, « le faux vert
//     du pictogramme »). On lit donc la CLASSE de la pastille (`blau`,
//     `gruen`, `rot`, `amber`) et, pour la trace d une reprise, le
//     `span.fns` — un SPAN, jamais un BUTTON.
//
//  ④  LES DEUX BOUTONS DE CLOTURE S EXCLUENT. MonatsAbschluss.jsx l.312-317
//     rend « 🔒 Monat schließen » (`button.btn-prim`) QUAND `pruefung.bereit`,
//     et « 🔒 Trotzdem schließen » (`button.btn-ghost`) SINON. Un mois ne
//     peut donc pas jouer les deux ancres : `lohn-abschluss-schliessen`
//     cherche un mois PRET, `lohn-abschluss-erzwungen` un mois qui ne l est
//     pas, et celle qui ne trouve pas son mois rend BLOCKED en NOMMANT les
//     points ouverts qu elle a lus — c est un resultat honnete, pas un
//     silence.
//
//  ⑤  CE QUE CE LOT S INTERDIT (ordre de le propriétaire du 13.09, « ne pas effacer
//     les donnees de test »). Le staging porte la campagne VT2609 : quinze
//     Mitarbeiter, sept Baustellen, des Schichten, des Leistungsnachweise et
//     des DECISIONS DE PAIE jouees sur quatorze jours. Une recette a le droit
//     de defaire CE QU ELLE A FABRIQUE ELLE-MEME, sous une marque qui
//     n appartient qu a elle. Elle n a PAS le droit de supprimer, annuler,
//     defaire, ecraser ou rouvrir un objet TROUVE dans le monde — ni pour
//     jouer la fonction, ni pour se fabriquer une precondition, ni pour faire
//     le menage. QUAND LA PRECONDITION NE PEUT PAS ETRE FABRIQUEE SANS
//     TOUCHER AU MONDE, CE LOT REND BLOCKED EN NOMMANT CE QUI MANQUE.
//     En clair, et c est la revue du 17.09 qui l a impose :
//       · la coupe du 15 ne se fabrique PLUS sa precondition en reprenant une
//         coupe existante (`abzugStornieren` reporte l echeance au 15 suivant
//         et l application refuse de la remettre dans son mois d origine —
//         deux mois de paie de la campagne changeaient d Auszahlung) ;
//       · aucune ancre ne reprend une coupe, une retenue ou une clôture que
//         CE lauf n a pas posee : plus aucun repli « la plus petite du monde » ;
//       · aucune proposition carburant TROUVEE n est refusee : `ablehnen` est
//         un cul-de-sac (ni `bestaetigen` ni `stornieren` n acceptent ensuite
//         le statut `abgelehnt`) et le profil Lohn ne peut pas en refabriquer
//         une — le chemin du refus reste donc BLOCKED, nomme dans `lu` ;
//       · un mois de bureau ou de paie TROUVE clos n est jamais rouvert.
//
//  ⑥  CE QUE LE LOT CHANGE AU MONDE, ET COMMENT IL LE REMET. Trois ancres
//     ecrivent vraiment, et chacune DEFAIT SON PROPRE OUVRAGE DANS SA PROPRE
//     EXECUTION — jamais en s en remettant a une ancre voisine qui peut ne pas
//     etre jouee :
//       · `lohn-buero-abschluss` ne joue le couple fermer / exporter / rouvrir
//         que sur un mois de bureau trouve OUVERT. Sur un mois trouve clos il
//         rend BLOCKED : `buero.js#monatSchliessen` porte « La photo de CETTE
//         pose remplace celle d avant » — rouvrir puis refermer DETRUIRAIT le
//         montant fige par le Drehbuch ;
//       · `lohn-abschluss-schliessen`, `lohn-abschluss-erzwungen` et
//         `lohn-abschluss-oeffnen` ferment chacune un mois OUVERT et le
//         rouvrent AVANT de rendre leur verdict, y compris sur un FAIL ;
//       · `lohn-abzuege-kraftstoff-decide` confirme une proposition (la seule
//         decision que `lohnabzugStornieren` sait defaire) et
//         `lohn-abzuege-kraftstoff-storno` ne reprend QUE celle-la.
//     CE QUI RESTE, ET QUI EST DIT PLUTOT QUE PROMIS : si la reouverture
//     echoue, le mois RESTE CLOS. Aucune ancre ne pretend ici que la maison
//     finit toujours dans l etat ou elle est entree — elle le dit dans `grund`
//     et laisse l entree dans `zustand.geschlossen`, pour que le pupitre le
//     lise. Une confirmation de retenue carburant reprise laisse en outre la
//     proposition au statut `storniert` (elle ne redevient pas
//     `vorgeschlagen`) : l argent est rendu, la ligne garde sa cicatrice.
//
//  ⑦  UNE PRECONDITION HORS DE PORTEE SE NOMME. Le profil Lohn atteint bien
//     l ecran `fuel`, mais `KraftstoffFuelView` ne monte le Leitstand que
//     pour master/chefin/kraftstoff (App.jsx l.9645) : il ne peut PAS
//     proposer une retenue carburant. Quand aucune proposition n attend,
//     `lohn-abzuege-kraftstoff-decide` rend BLOCKED en nommant l ancre du
//     bloc BE qui la fabrique — `kraftstoff-lohnabzug-vorschlagen`
//     (BE-PLAN, page 126, profil kraftstoff). Meme regime pour la coupe du
//     15 : sans Vorschuss « genehmigt », c est `gf-antrag-vorschuss` (profil
//     chefin) qui doit passer d abord.
//
//  ⑧  UN REFUS DE PORTE SE LIT PENDANT L ATTENTE, PAS APRES. Un toast
//     d erreur vit NEUF secondes (`TOAST_MS = {ok:2600, warn:7000, err:9000}`,
//     App.jsx l.2289). Une relecture qui ne regarde les toasts qu apres un cap
//     de 45 ou 60 s cherche une fenetre refermee depuis longtemps : la branche
//     BLOCKED etait du code mort et chaque refus legitime sortait en FAIL avec
//     un motif faux. `abwartenOderRefus` releve donc les toasts A CHAQUE TOUR
//     et s arrete au premier « err » qui n etait pas deja a l ecran.
//
//  ⑨  UNE CLEF DE RELECTURE NE CONTIENT QUE CE QUE LE GESTE NE PEUT PAS
//     BOUGER. `lohnabzugBestaetigen` PLAFONNE le montant au disponible reel
//     (kraftstoff/repository.js l.1484 : `rund2(Math.min(alt.betrag, schuld))`)
//     — une clef qui porte le montant ne retrouve plus sa ligne des que le
//     plafond mord. La clef carburant est donc `nom|mois|motif|trace de la
//     PROPOSITION` (le premier `.kf-bew-d`, que la decision n ecrase pas).
// ============================================================
import { writeFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { warten, schreibungenAbwarten, zahl } from "../_vt2609-kampagne.mjs";
import { naviZu } from "../_a9-navi.mjs";
import { waehlen } from "../_hauswahl.mjs";
// 24.09.2026 — LEÇON B (gf-3.mjs, S49 « Monat wieder öffnen », l.2218-2260) :
// le bouton « Öffnen » reste `disabled={busy || !grund.trim()}` tant que
// l ECRITURE de la porte n a pas fini de repondre (magasin serialise par clef,
// Verlauf, cloches — plusieurs minutes sous le balayage). `aufFaktWarten`
// existe deja pour ce role exact (gf-3.mjs en depend deja) ; on en depend
// aussi, sans le modifier ni en recopier une seconde version locale.
import { aufFaktWarten } from "../rz-frei-f1-gemeinsam.mjs";
// 24.09.2026 — LA SEQUENCE FINALE (JOSAN_V10_SCHLUSSSEQUENZ=spielen) : la
// phase et le carnet de verwaltung-1/-2, la garde d hote et la lecture des
// heures de carte des lots master. Voir le bloc « SEQUENCE FINALE » en fin de
// fichier.
import { SCHLUSS_PHASE, schlussNotizSchreiben, schlussNotizLesen } from "./_verwaltung-gemeinsam.mjs";
import { stagingWache, seitenMinute, zeileMinute } from "./_master-gemeinsam.mjs";

// ------------------------------------------------------------
//  LES OUTILS DE CE LOT (locaux expres : un lot ne modifie aucun fichier
//  partage, et n en depend que pour ce qui existe deja).
// ------------------------------------------------------------

/** Le mois de paie que ce lauf vise quand il a le choix. Le pupitre pose
 *  l horloge de la page au 07.10.2026 : octobre est le mois COURANT, il est
 *  ouvert, et septembre est clos par le Drehbuch du 04.10. La consigne du
 *  pupitre est d agir sur octobre chaque fois que le choix existe. */
const ZIEL_MONAT = "2026-10";

/** LA MARQUE DE CE LOT, ET POURQUOI ELLE EST PORTEE PAR CHAQUE MOTIF.
 *
 *  Les boites de confirmation des gestes destructeurs exigent desormais un
 *  MOTIF OBLIGATOIRE (`eingabe.pflicht`, Bestaetigen.jsx l.46 : le bouton
 *  reste ferme tant que `freitext.trim()` est vide). Ce champ n est pas une
 *  formalite a franchir : c est une TRACE. Ce que la recette y ecrit se relit
 *  ensuite dans le Verlauf et sur les cartes, et un tour suivant reconnait SON
 *  propre geste au lieu d en poser un second — l idempotence que ces lots
 *  viennent de recevoir se prouve par ce texte-la.
 *
 *  La marque porte donc trois choses, et rien qui se traduise : le lot
 *  (BE2609 / lohn-4), l ANCRE du document jouee au moment du geste, et le JOUR
 *  joue par la campagne (l horloge de test est posee au 07.10.2026). */
const BE_MARKE = "BE2609 · bloc BE · lot lohn-4";
const SPIELTAG = "2026-10-07";

/** Le motif que les portes de ce module exigent. Il nomme le lauf : un
 *  Verlauf relu dans six mois doit dire QUI a ecrit et POURQUOI. */
const GRUND = `${BE_MARKE} · ${SPIELTAG} — Nachweis der Funktion an der Oberfläche (VT2609)`;

/** Le motif d UN geste, marque par l ancre qui le joue. */
const grundMarke = (anker) =>
  `${BE_MARKE} · ${anker} · ${SPIELTAG} — Nachweis der Funktion an der Oberfläche (VT2609)`;

/** Relit la page jusqu a ce que `fn` rende quelque chose de vrai, ou jusqu au
 *  cap. Une navigation en cours tue un evaluate (« Execution context was
 *  destroyed ») : ce n est pas un resultat, c est une page qui bouge — on
 *  reessaie au lieu de conclure (11.09, « une navigation tue la recette »). */
async function abwarten(page, fn, arg = null, sekunden = 20) {
  const fin = Date.now() + sekunden * 1000;
  for (;;) {
    let r = null;
    try { r = await page.evaluate(fn, arg); } catch { r = null; }
    if (r) return r;
    if (Date.now() > fin) return null;
    await warten(400);
  }
}

/** Ce que les toasts de la maison disent en ce moment (App.jsx l.1892). Un
 *  refus de porte (mois clos, droit retire, motif manquant) passe par la, et
 *  par rien d autre : sans cette lecture, un geste refuse se lit « rien ne
 *  s est passe ». */
const toastsLesen = (page) => page.evaluate(() => [...document.querySelectorAll(".toasts [data-testid=toast]")]
  .map((t) => ({ typ: t.getAttribute("data-typ") || "", text: (t.innerText || "").replace(/\s+/g, " ").trim().slice(0, 240) })));

// `fehlerToast(await toastsLesen(page))` a ete RETIRE : il n etait appele que
// sur le chemin d echec d une attente de 45, 60 ou 90 s, alors qu un toast
// d erreur vit neuf secondes (⑧). La branche BLOCKED qu il commandait etait du
// code mort, et chaque refus legitime de l application sortait en FAIL avec un
// motif faux. Le refus se lit desormais PENDANT l attente, par
// `abwartenOderRefus`, et nulle part ailleurs.

/** Ce qui est DEJA a l ecran juste avant un geste. Un toast encore visible
 *  d une etape precedente ne doit jamais passer pour la reponse du geste
 *  suivant (11.09, « rejouer ecrase et duplique »). */
const toastMarke = async (page) => {
  try { return new Set((await toastsLesen(page)).map((t) => `${t.typ}|${t.text}`)); }
  catch { return new Set(); }
};

/** ⑧ — attendre un fait SANS perdre les toasts. On relit la page ET les
 *  toasts a chaque tour ; un « err » qui n etait pas deja a l ecran arrete
 *  l attente et devient le motif. Rend
 *  `{ ok, wert, toasts, refus, neu }` : `toasts` ne porte que ce qui est
 *  APPARU pendant l attente. */
async function abwartenOderRefus(page, fn, arg = null, sekunden = 60, marke = null) {
  const alt = marke instanceof Set ? marke : new Set();
  const fin = Date.now() + sekunden * 1000;
  const neu = new Map();
  for (;;) {
    let r = null;
    try { r = await page.evaluate(fn, arg); } catch { r = null; }
    let liste = [];
    try { liste = await toastsLesen(page); } catch { liste = []; }
    for (const t of liste) {
      const k = `${t.typ}|${t.text}`;
      if (!alt.has(k)) neu.set(k, t);
    }
    const toasts = [...neu.values()];
    if (r) return { ok: true, wert: r, toasts, refus: null };
    const refus = toasts.find((t) => t.typ === "err") || null;
    if (refus) return { ok: false, wert: null, toasts, refus };
    if (Date.now() > fin) return { ok: false, wert: null, toasts, refus: null };
    await warten(400);
  }
}

/** Le premier toast APPARU apres un geste, quel que soit son type. Sert aux
 *  gestes dont la seule preuve d ecran est le toast (l export DATEV). */
async function neuerToast(page, marke, sekunden = 20) {
  const alt = marke instanceof Set ? marke : new Set();
  const fin = Date.now() + sekunden * 1000;
  const gesehen = new Map();
  for (;;) {
    let liste = [];
    try { liste = await toastsLesen(page); } catch { liste = []; }
    for (const t of liste) {
      const k = `${t.typ}|${t.text}`;
      if (!alt.has(k)) gesehen.set(k, t);
    }
    if (gesehen.size) return { ok: true, toasts: [...gesehen.values()] };
    if (Date.now() > fin) return { ok: false, toasts: [] };
    await warten(300);
  }
}

/** La boite de la maison (components/Bestaetigen.jsx), ouverte par `frage()`.
 *
 *  ELLE PORTE JUSQU A DEUX CHAMPS, ET ILS ONT LA MEME CLASSE. Le mot de
 *  securite (`wort`, « SCHLIESSEN ») et le MOTIF libre (`eingabe`) sont tous
 *  les deux des `.inp.frage-voll`, dans deux `.frage-blk` voisins. Le motif
 *  vient TOUJOURS avant le mot dans le DOM (Bestaetigen.jsx l.98-126), mais
 *  l ordre seul ne suffit pas quand un seul des deux est la.
 *
 *  LE DISCRIMINATEUR EST STRUCTUREL, ET IL NE DEPEND D AUCUNE LANGUE :
 *    · `textarea.inp.frage-voll`                        → le MOTIF
 *      (c est `eingabe.mehrzeilig`, l.104-108) ;
 *    · `input.inp.frage-voll` SANS autocapitalize       → le MOTIF
 *      (`eingabe` d une ligne, l.109-112) ;
 *    · `input.inp.frage-voll` AVEC autocapitalize="characters" → le MOT
 *      (l.120-124, avec autocomplete="off" et spellcheck="false").
 *  L ancien discriminateur — « le bloc du MOT porte un `<b>` dans son
 *  `.frage-lbl` » — tenait par accident : `labelZusatz()` ne rend qu une
 *  CHAINE (« * » ou « (optional) »), jamais un element. Il suffisait qu un
 *  appelant passe un `eingabe.label` contenant du gras pour que la marque du
 *  lot parte dans le champ du mot et le mot dans celui du motif : deux champs
 *  remplis, bouton ferme, et un rouge qui n aurait nomme ni l un ni l autre.
 *
 *  LE MOT SE LIT DANS LE `placeholder`, PAS DANS LE LIBELLE. Bestaetigen.jsx
 *  l.124 ecrit `placeholder={wort}` : c est le mot EXACT, il ne passe par
 *  aucun `tt()`. Le `<b>` du libelle ne sert plus que de repli.
 *
 *  ON NE CONTOURNE JAMAIS LE CHAMP. Si le bouton reste ferme APRES qu on a
 *  rempli tout ce que la boite demande, c est un FAIT et il se dit : on rend
 *  le `title` du bouton ferme (Bestaetigen.jsx l.146-149) ET la liste des
 *  champs restes vides, nommes par leur role et leur libelle. On ne clique pas
 *  un bouton `disabled`, et on n appelle pas la porte du magasin par-dessus
 *  l ecran.
 *
 *  ON LIT AVANT DE CONFIRMER, JAMAIS APRES. `pruefen(boite)` recoit ce qui a
 *  ete lu et rend un motif quand la boite ne nomme pas la cible attendue ; on
 *  ABANDONNE alors par le bouton de gauche (`.m-actions button.btn-ghost`,
 *  Bestaetigen.jsx l.130-133) et rien n est ecrit. Verifier l identite APRES
 *  la confirmation ne protege personne : le salaire est deja coupe. */
async function frageBestaetigen(page, grund = null, sekunden = 10, pruefen = null) {
  const offen = await abwarten(page, () => {
    const b = document.querySelector(".modal-bg .modal.frage-box") || document.querySelector(".frage-box");
    if (!b) return null;
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    // Le discriminateur structurel, sans un mot de langue (voir l en-tete).
    const rolleVon = (f) => (f.tagName === "TEXTAREA" ? "grund"
      : String(f.getAttribute("autocapitalize") || "").toLowerCase() === "characters" ? "wort" : "grund");
    const bloecke = [...b.querySelectorAll(".frage-blk")].map((k, platz) => {
      const lab = k.querySelector(".frage-lbl");
      const fett = lab ? lab.querySelector("b") : null;
      const f = k.querySelector(".frage-voll");
      return {
        platz,
        wort: fett ? n(fett.innerText) : null,
        feld: !!f,
        art: f ? f.tagName.toLowerCase() : null,
        rolle: f ? rolleVon(f) : null,
        // `placeholder={wort}` (l.124) : le mot exact, hors `tt()`.
        platzhalter: f ? String(f.getAttribute("placeholder") || "") : null,
        pflicht_stern: lab ? /\*/.test(n(lab.innerText)) : false,
        label: lab ? n(lab.innerText).slice(0, 120) : null,
      };
    });
    const knopf = b.querySelector(".m-actions button.btn-prim");
    return {
      titel: n((b.querySelector(".modal-h") || {}).innerText).slice(0, 180),
      text: n((b.querySelector(".frage-t") || {}).innerText).slice(0, 240),
      details: n((b.querySelector(".frage-det") || {}).innerText).slice(0, 320),
      bloecke,
      // Ce que la boite EXIGE, mesure avant la moindre frappe.
      grundfeld: bloecke.some((x) => x.rolle === "grund"),
      wortfeld: bloecke.some((x) => x.rolle === "wort"),
      ok_zu_vor_eingabe: !!(knopf && knopf.disabled),
      ok_titel_vor_eingabe: knopf ? String(knopf.getAttribute("title") || "") : null,
    };
  }, null, sekunden);
  if (!offen) return { boite: null, valide: false, grund: "aucune boite frage() ne s est ouverte" };

  // LA VERIFICATION D IDENTITE PASSE AVANT L IRREVERSIBLE.
  const einwand = typeof pruefen === "function" ? pruefen(offen) : null;
  if (einwand) {
    const weg = await page.evaluate(() => {
      const b = document.querySelector(".modal-bg .m-actions button.btn-ghost")
        || document.querySelector(".frage-box .m-actions button.btn-ghost");
      if (!b) return false;
      b.click(); return true;
    });
    await warten(600);
    const reste = await page.evaluate(() => !!document.querySelector(".modal-bg"));
    return { boite: offen, valide: false, abgebrochen: true, abbruch_geklickt: weg,
      boite_reste: reste, grund: einwand };
  }

  // ON REMPLIT TOUT CE QUE LA BOITE DEMANDE, DANS L ORDRE DU DOM (le motif
  // avant le mot), et on RELIT chaque champ apres la frappe. Ces champs sont
  // CONTROLES par React : poser `.value` ne suffit pas, il faut le setter
  // natif du prototype puis un `input` qui bouillonne — c est le geste de
  // `feldSetzen` (scripts/v10/schirm/proben/_rz-el-gemeinsam.mjs l.177-200).
  const felder = await page.evaluate((g) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const setz = (el, v) => {
      const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
      el.scrollIntoView({ block: "center", behavior: "instant" });
      el.focus(); setter.call(el, String(v));
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    };
    const rolleVon = (f) => (f.tagName === "TEXTAREA" ? "grund"
      : String(f.getAttribute("autocapitalize") || "").toLowerCase() === "characters" ? "wort" : "grund");
    const b = document.querySelector(".modal-bg .modal.frage-box") || document.querySelector(".frage-box");
    if (!b) return [];
    const aus = [];
    for (const k of b.querySelectorAll(".frage-blk")) {
      const f = k.querySelector(".frage-voll");
      if (!f) continue;
      const rolle = rolleVon(f);
      const lab = k.querySelector(".frage-lbl");
      const fett = lab ? lab.querySelector("b") : null;
      // Le MOT vient du `placeholder` (le mot lui-meme) ; le `<b>` du libelle
      // n est qu un repli. Le MOTIF recoit la marque du lot.
      const wert = rolle === "wort"
        ? (String(f.getAttribute("placeholder") || "") || (fett ? n(fett.innerText) : ""))
        : String(g || "");
      setz(f, wert);
      aus.push({ rolle, art: f.tagName.toLowerCase(),
        geschrieben: String(wert).slice(0, 160),
        gelesen: String(f.value || "").slice(0, 160) });
    }
    return aus;
  }, grund || GRUND);
  await warten(500);

  // Le bouton de droite porte un libelle traduit ; sa PLACE et sa classe ne
  // le sont pas. UN BOUTON FERME N EST JAMAIS « CLIQUE » : il dit pourquoi
  // dans son `title` (Bestaetigen.jsx l.146-149), et on rapporte EN PLUS les
  // champs restes vides apres la frappe — « le bouton est ferme » sans dire
  // quel champ manque est un rouge qui n aide personne.
  const valide = await page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const b = document.querySelector(".modal-bg .modal.frage-box") || document.querySelector(".frage-box");
    const knopf = b && b.querySelector(".m-actions button.btn-prim");
    if (!knopf) return { ok: false, grund: "aucun bouton .btn-prim dans la boite frage()" };
    if (knopf.disabled) {
      const rolleVon = (f) => (f.tagName === "TEXTAREA" ? "grund"
        : String(f.getAttribute("autocapitalize") || "").toLowerCase() === "characters" ? "wort" : "grund");
      const leer = [...b.querySelectorAll(".frage-blk")].map((k) => {
        const f = k.querySelector(".frage-voll");
        if (!f || String(f.value || "").trim()) return null;
        const lab = k.querySelector(".frage-lbl");
        return `${rolleVon(f)} (${f.tagName.toLowerCase()}.frage-voll, libelle « ${lab ? n(lab.innerText).slice(0, 70) : "—"} »)`;
      }).filter(Boolean);
      return { ok: false, leer,
        grund: `le bouton de validation (.m-actions button.btn-prim) est reste FERME apres remplissage — son titre : `
          + `« ${knopf.getAttribute("title") || "sans motif"} »`
          + (leer.length
            ? ` ; champ(s) reste(s) vide(s) : ${leer.join(" ; ")}`
            : " ; tous les champs de la boite portent pourtant une valeur relue") };
    }
    knopf.click(); return { ok: true };
  });
  await warten(700);
  const reste = await page.evaluate(() => !!document.querySelector(".modal-bg"));
  return { boite: offen, felder, valide: !!valide.ok, leere_felder: valide.leer || null,
    grund: valide.ok ? "" : valide.grund, boite_reste: reste };
}

/** LA BOITE QUI PEUT NE PAS ETRE LA — le cas dangereux de la bascule du motif
 *  obligatoire. Certains gestes de ce lot ecrivent encore DIRECTEMENT, sans
 *  question : la reouverture du mois de BUREAU le dit en toutes lettres
 *  (BueroTab.jsx l.703-711, « celle du BUREAU part toujours au premier clic,
 *  gardée par le seul motif non vide »). Le jour ou une question s y ajoute,
 *  une recette qui ne repond a aucune boite reste PLANTEE devant elle et rend
 *  un rouge qui accuse l ecran de n avoir rien fait.
 *
 *  On SONDE donc brievement, et on ne conclut RIEN quand il n y a rien :
 *  `null` veut dire « aucune boite ne s est ouverte », jamais « echec ». */
async function frageFallsOffen(page, grund, sekunden = 3) {
  const da = await abwarten(page, () => (document.querySelector(".modal-bg .modal.frage-box")
    || document.querySelector(".frage-box") ? { da: true } : null), null, sekunden);
  if (!da) return null;
  return frageBestaetigen(page, grund, 3);
}

/** Atteindre un ecran du menu lateral. `naviZu` conclut sur l EGALITE du
 *  libelle actif, qui est traduit ; quand il refuse, on relit `data-view`, le
 *  seul nom unique du menu (App.jsx l.3072) — un rouge d instrument ne doit
 *  pas se lire comme un ecran absent. */
async function zumBereich(page, o, gruppe, eintrag, vue) {
  const r = await naviZu(page, o, gruppe, eintrag, { vue });
  if (r.ok) return { ok: true, wie: "libelle actif", aktiv: r.aktiv };
  const parVue = await abwarten(page, (v) => {
    const b = document.querySelector(".side-grp-items button.on");
    if (!b) return null;
    return b.getAttribute("data-view") === v ? { view: v } : null;
  }, vue, 10);
  if (parVue) return { ok: true, wie: "data-view", aktiv: r.aktiv, hinweis: r.grund || "" };
  return { ok: false, grund: r.grund || `entree « ${eintrag} » (vue ${vue}) non atteinte`, aktiv: r.aktiv };
}

/** L ecran de la paie calculee, et sa barre d onglets rendue. */
async function zumLohn(page, o) {
  const nav = await zumBereich(page, o, "VERWALTUNG", "Lohn (automatisch)", "lohnauto");
  if (!nav.ok) return { ok: false, grund: `ecran « Lohn (automatisch) » (lohnauto) non atteint : ${nav.grund}` };
  const bereit = await abwarten(page, () => {
    const b = [...document.querySelectorAll(".plan-toolbar.lohn-bar .seg2 button")];
    return b.length ? { onglets: b.length } : null;
  }, null, 30);
  if (!bereit) {
    return { ok: false, grund: "l ecran lohnauto est actif mais sa barre d onglets (.plan-toolbar.lohn-bar .seg2 button) n est pas rendue en 30 s" };
  }
  return { ok: true, wie: nav.wie, onglets: bereit.onglets };
}

/** LES ONGLETS SE VISENT PAR LEUR PLACE. Voir ① de l en-tete. */
const SEG = { monat: 0, verlauf: 1, nachweis: 2, buero: 3, abzuege: 4, klaerung: 5, konditionen: 6 };

async function segWaehlen(page, i) {
  const da = await page.evaluate((k) => {
    const b = [...document.querySelectorAll(".plan-toolbar.lohn-bar .seg2 button")][k];
    if (!b) return false;
    if (!/\bon\b/.test(b.className)) { b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); }
    return true;
  }, i);
  if (!da) return { ok: false, grund: `aucun onglet a la place ${i} dans .plan-toolbar.lohn-bar .seg2` };
  const aktiv = await abwarten(page, (k) => {
    const b = [...document.querySelectorAll(".plan-toolbar.lohn-bar .seg2 button")][k];
    return b && /\bon\b/.test(b.className)
      ? { titel: String(b.innerText || "").replace(/\s+/g, " ").trim() } : null;
  }, i, 20);
  if (!aktiv) return { ok: false, grund: `l onglet de place ${i} a ete clique et ne porte pas la classe « on » en 20 s` };
  return { ok: true, titel: aktiv.titel };
}

/** LA BARRE DES MOIS DU LOHN-MONAT. `.mp-l` porte le LIBELLE traduit dans son
 *  texte et la CLEF « AAAA-MM » dans son `title` (LohnBereich.jsx l.840) : on
 *  lit la clef. Plusieurs `.mp` peuvent exister dans la page ; seule celle qui
 *  porte une clef de mois nous concerne. */
const monatsLeiste = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const barres = [...document.querySelectorAll(".mp")].filter((m) => {
    const l = m.querySelector(".mp-l");
    return l && /^\d{4}-\d{2}$/.test(String(l.getAttribute("title") || "").trim());
  });
  const mp = barres.find((b) => b.querySelector("button")) || barres[0] || null;
  if (!mp) return null;
  const l = mp.querySelector(".mp-l");
  const bs = [...mp.querySelectorAll("button")];
  return {
    schluessel: String(l.getAttribute("title") || "").trim(),
    label: n(l.innerText),
    zurueck: !!bs[0] && !bs[0].disabled,
    vor: !!bs[1] && !bs[1].disabled,
  };
});

const einenMonat = (page, vor) => page.evaluate((v) => {
  const barres = [...document.querySelectorAll(".mp")].filter((m) => {
    const l = m.querySelector(".mp-l");
    return l && /^\d{4}-\d{2}$/.test(String(l.getAttribute("title") || "").trim());
  });
  const mp = barres.find((b) => b.querySelector("button"));
  if (!mp) return false;
  const b = [...mp.querySelectorAll("button")][v ? 1 : 0];
  if (!b || b.disabled) return false;
  b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
}, !!vor);

/** Amener la barre sur le mois `ziel`. Les clefs « AAAA-MM » se comparent
 *  comme des chaines : l ordre du texte est l ordre du calendrier. On mesure
 *  les mois VISITES — un echec doit dire OU il a cherche, jamais accuser
 *  l application de sa propre cecite (lecon K-1414). */
async function monatStellen(page, ziel, { max = 16 } = {}) {
  let e = await monatsLeiste(page);
  if (!e) return { ok: false, grund: "aucune barre des mois (.mp avec une clef AAAA-MM) sur cet ecran", besucht: [] };
  const besucht = [e.schluessel];
  for (let i = 0; i < max && e.schluessel !== ziel; i++) {
    const vor = e.schluessel < ziel;
    if (vor ? !e.vor : !e.zurueck) break;
    const avant = e.schluessel;
    if (!(await einenMonat(page, vor))) break;
    const neu = await abwarten(page, (a) => {
      const barres = [...document.querySelectorAll(".mp")].filter((m) => {
        const l = m.querySelector(".mp-l");
        return l && /^\d{4}-\d{2}$/.test(String(l.getAttribute("title") || "").trim());
      });
      const mp = barres.find((b) => b.querySelector("button")) || barres[0];
      const l = mp && mp.querySelector(".mp-l");
      const k = l ? String(l.getAttribute("title") || "").trim() : null;
      return k && k !== a ? { k } : null;
    }, avant, 15);
    if (!neu) return { ok: false, grund: `la barre des mois n a pas bouge apres le clic (restee sur ${avant}) : cecite d instrument, aucun verdict sur l application`, besucht };
    e = await monatsLeiste(page);
    besucht.push(e.schluessel);
  }
  return { ok: e.schluessel === ziel, ist: e.schluessel, label: e.label, besucht,
    grund: e.schluessel === ziel ? "" : `le mois ${ziel} n est pas dans la barre — visites : ${besucht.join(" → ")}` };
}

/** LE PANNEAU MONATSABSCHLUSS, tel que l ecran le rend (MonatsAbschluss.jsx).
 *
 *  LE TITRE DE LA SECTION NE SERT PLUS A LA TROUVER. `<span className="sec-t">
 *  {tt("MONATSABSCHLUSS")} — {monatLabel}</span>` (l.244) PASSE PAR `tt()` :
 *  « RELEVÉS MENSUELS » en francais, « MONTHLY STATEMENTS » en anglais,
 *  « AYLIK AÇIKLAMALAR » en turc, « ZESTAWY MIESIĘCZNE » en polonais,
 *  « DECLARAȚII LUNARE » en roumain (i18n.auto.js). Des que la langue du profil
 *  Chrome n etait pas l allemand, ce selecteur rendait null et les TROIS ancres
 *  `lohn-abschluss-*` rendaient BLOCKED « aucun mois pret / aucun mois clos » —
 *  quatre faux rouges muets, pour la raison meme que ① dit vouloir eviter.
 *
 *  LE PICTOGRAMME SUFFIT, ET IL NE SE TRADUIT PAS. Sur l ecran `lohnauto` les
 *  autres sections portent 🔎 (Prüfassistent), € , 💸, 💶, 🏢, ⚖, 📄, 📈, %,
 *  🏖, ⚙, €/h, 🍽, ⏸, M — aucune ne porte 🔒 ni 📋. `.sec-n` vaut donc a lui
 *  seul l identite du panneau, et l etat s y lit (`🔒` ferme, `📋` ouvert).
 *
 *  LE COMPTE DES POINTS OUVERTS EST CELUI DE L APPLICATION, PAS LE MIEN.
 *  `p.offen` est un NOMBRE, pas un booleen (`offenGesamt = punkte.reduce((s,p)
 *  => s + (+p.offen||0), 0)`, abschluss/logic.js) : trois points ouverts a 4, 7
 *  et 12 cas font 23 pour l ecran et 3 pour qui compte les pastilles. On garde
 *  donc `offen_gesamt` (le nombre de PASTILLES ambre, utile pour dire « il
 *  reste des points ») ET `offen_app`, le total que l ecran ecrit lui-meme dans
 *  la puce de l en-tete (`${pruefung.offenGesamt} offen`, l.256) — c est lui,
 *  et lui seul, qui sert de reference a la clôture forcee. */
const abschlussPanel = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")].find((s) => {
    const ic = n((s.querySelector(".sec-n") || {}).innerText);
    return ic === "🔒" || ic === "📋";
  });
  if (!sec) return null;
  const ic = n((sec.querySelector(".sec-n") || {}).innerText);
  const zahlAus = (t) => { const m = String(t || "").match(/\d+/); return m ? +m[0] : null; };
  const punkte = [...sec.querySelectorAll(".drow")].map((d) => {
    const p = d.querySelector(".ma-punkt");
    // Le nombre est LA OU L ECRAN LE POSE : `button.linkbtn` quand le point
    // s ouvre, `<b>` sinon — « N offen » dans les deux cas (l.294-299).
    const z = d.querySelector("button.linkbtn") || d.querySelector("b:not(.w150)");
    return {
      label: n((d.querySelector(".b.w150") || {}).innerText),
      offen: !!(p && /amber/.test(String(p.className))),
      zahl: p && /amber/.test(String(p.className)) ? zahlAus(z ? n(z.innerText) : "") : 0,
      text: n(d.innerText).slice(0, 160),
    };
  });
  const foto = [...sec.querySelectorAll(".kf-lt-betraege .kf-lt-b")].map((b) => n(b.innerText));
  const kopf = n((sec.querySelector(".sec-h .wchip") || {}).innerText);
  return {
    da: true,
    geschlossen: ic === "🔒",
    kopf_chip: kopf,
    // Le total ECRIT par l application dans la puce « N offen ». Absent quand
    // le mois est pret (la puce dit « bereit ») ou clos (elle dit « ✓ … »).
    offen_app: ic === "📋" ? zahlAus(kopf) : null,
    punkte,
    offen_gesamt: punkte.filter((p) => p.offen).length,
    offen_summe: punkte.reduce((s, p) => s + (p.zahl || 0), 0),
    schliessen_bereit: !!sec.querySelector(".kf-beleg-row button.btn-prim"),
    // 24.09.2026 — CONTRE-VERIFICATION : « Trotzdem schließen » ET « Öffnen »
    // portent TOUS LES DEUX la classe `.btn-ghost` (MonatsAbschluss.jsx l.315
    // et l.432, ce dernier avec `sm` en plus). Sur un mois CLOS dont le
    // formulaire de reouverture est deja ouvert (second temps de la porte,
    // `oeffnenOffen` vrai), ce selecteur retombait SUR LE BOUTON « Öffnen » et
    // affirmait a tort qu une clôture forcee restait offerte. `:not(.sm)` est
    // la SEULE difference de classe entre les deux boutons.
    schliessen_trotzdem: !!sec.querySelector(".kf-beleg-row button.btn-ghost:not(.sm)"),
    oeffnen_link: !!sec.querySelector("button.linkbtn"),
    oeffnen_offen: !!sec.querySelector(".kf-beleg-row textarea.inp.ta"),
    foto,
    hinweise: [...sec.querySelectorAll(".sec-b .hint")].map((h) => n(h.innerText).slice(0, 220)),
    fns: [...sec.querySelectorAll(".sec-b .fns")].map((h) => n(h.innerText).slice(0, 200)),
  };
});

/** Clique un bouton du panneau MONATSABSCHLUSS, vise par sa CLASSE. */
const abschlussKlick = (page, wahl) => page.evaluate((w) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")].find((s) => {
    const ic = n((s.querySelector(".sec-n") || {}).innerText);
    return ic === "🔒" || ic === "📋";
  });
  if (!sec) return false;
  const el = w === "bereit" ? sec.querySelector(".kf-beleg-row button.btn-prim")
    // Meme correction que `schliessen_trotzdem` ci-dessus : `.btn-ghost` seul
    // clique aussi bien le bouton « Öffnen » (`.btn-ghost.sm`) des qu il est
    // rendu dans la MEME `.kf-beleg-row` sur un mois clos.
    : w === "trotzdem" ? sec.querySelector(".kf-beleg-row button.btn-ghost:not(.sm)")
    : w === "oeffnen-link" ? sec.querySelector("button.linkbtn")
    : w === "oeffnen-ok" ? sec.querySelector(".kf-beleg-row button.btn-ghost.sm")
    : null;
  if (!el || el.disabled) return false;
  el.scrollIntoView({ block: "center", behavior: "instant" }); el.click(); return true;
}, wahl);

/** Le motif de reouverture : un vrai champ de la page (pas la boite frage). */
const abschlussGrundSchreiben = (page, grund) => page.evaluate((g) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")].find((s) => {
    const ic = n((s.querySelector(".sec-n") || {}).innerText);
    return ic === "🔒" || ic === "📋";
  });
  const t = sec && sec.querySelector(".kf-beleg-row textarea.inp.ta");
  if (!t) return false;
  const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set;
  t.focus(); setter.call(t, String(g));
  t.dispatchEvent(new Event("input", { bubbles: true }));
  t.dispatchEvent(new Event("change", { bubbles: true }));
  return true;
}, grund);

/** Les mois que la barre offre, avec l etat de leur clôture. On marche la
 *  barre a fond a gauche puis a fond a droite : un mois qu on n a pas regarde
 *  n est pas un mois absent (K-1417 — l atterrissage tombe au milieu).
 *
 *  ON ATTEND LE PANNEAU, ON NE DEVINE PAS SON ABSENCE. `MonatsAbschluss` rend
 *  `null` tant que `useQuery(["abschluss", monat])` n a pas repondu (l.238,
 *  `if (laedt) return null`) : la section n existe pas PENDANT le chargement.
 *  Le repli d avant cherchait `table.tbl` ou `.hint` DANS TOUTE LA PAGE pour
 *  conclure « pas de panneau » — or le Lohn-Monat en porte en permanence, et
 *  la condition etait donc vraie des la PREMIERE sonde : chaque mois etait
 *  note `panel: null` avant meme que sa requete ait repondu, et les trois
 *  ancres `lohn-abschluss-*` concluaient BLOCKED sur des mois qu elles
 *  n avaient pas attendus. Faux rouge dependant de la vitesse du reseau.
 *  Desormais : on attend le panneau jusqu au cap COMPLET ; le cap atteint sans
 *  panneau vaut « pas de panneau », et c est le fait honnete (mois du FUTUR
 *  encore vide, DECISION 43, LohnBereich.jsx l.1009-1010). */
async function monateScannen(page, { max = 8, kap = 12 } = {}) {
  const gesehen = new Map();
  const notieren = async () => {
    const l = await monatsLeiste(page);
    if (!l) return null;
    const p = await abwarten(page, () => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      return [...document.querySelectorAll("section.sec")].some((s) => {
        const ic = n((s.querySelector(".sec-n") || {}).innerText);
        return ic === "🔒" || ic === "📋";
      }) ? { da: true } : null;
    }, null, kap);
    const panel = p ? await abschlussPanel(page) : null;
    // Ce que l ecran dit A LA PLACE du panneau : une MESURE, pas un verdict.
    const stattdessen = p ? null : await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const c = document.querySelector(".content") || document.body;
      return [...c.querySelectorAll(".hint")].map((h) => n(h.innerText).slice(0, 160))
        .filter((t) => t.startsWith("🔒")).slice(0, 3);
    });
    gesehen.set(l.schluessel, {
      monat: l.schluessel, label: l.label,
      panel: panel ? {
        geschlossen: panel.geschlossen, offen_gesamt: panel.offen_gesamt,
        offen_summe: panel.offen_summe, offen_app: panel.offen_app,
        bereit: panel.schliessen_bereit, trotzdem: panel.schliessen_trotzdem,
        kopf_chip: panel.kopf_chip,
        offene_punkte: panel.punkte.filter((x) => x.offen).map((x) => x.label),
      } : null,
      ohne_panel: panel ? null : {
        grund: `aucune section 🔒/📋 sur ce mois apres ${kap} s d attente`,
        hinweise: stattdessen || [],
      },
    });
    return l;
  };
  let l = await notieren();
  if (!l) return [];
  for (let i = 0; i < max && l && l.zurueck; i++) {
    const avant = l.schluessel;
    if (!(await einenMonat(page, false))) break;
    await abwarten(page, (a) => {
      const b = [...document.querySelectorAll(".mp .mp-l")].find((x) => /^\d{4}-\d{2}$/.test(String(x.getAttribute("title") || "")));
      const k = b ? String(b.getAttribute("title")) : null;
      return k && k !== a ? { k } : null;
    }, avant, 15);
    l = await notieren();
  }
  for (let i = 0; i < max * 2 && l && l.vor; i++) {
    const avant = l.schluessel;
    if (!(await einenMonat(page, true))) break;
    await abwarten(page, (a) => {
      const b = [...document.querySelectorAll(".mp .mp-l")].find((x) => /^\d{4}-\d{2}$/.test(String(x.getAttribute("title") || "")));
      const k = b ? String(b.getAttribute("title")) : null;
      return k && k !== a ? { k } : null;
    }, avant, 15);
    l = await notieren();
  }
  return [...gesehen.values()].sort((a, b) => String(a.monat).localeCompare(String(b.monat)));
}

/** ROUVRIR LE MOIS QUI EST A L ECRAN. Le geste complet de la fiche
 *  `lohn-abschluss-oeffnen` : lien, motif obligatoire, question, puis le
 *  panneau qui repasse a 📋. Il sert DEUX fois — comme fonction a prouver, et
 *  comme remise en etat des deux ancres de clôture, qui defont ainsi leur
 *  propre ouvrage dans leur propre execution (⑥). */
async function abschlussOeffnenSpielen(page, monat, grundText, anker = "lohn-abschluss-oeffnen") {
  const schritte = {};
  const vorher = await abschlussPanel(page);
  schritte.vorher = vorher;
  if (!vorher || !vorher.geschlossen) {
    return { ok: false, schritte, grund: `le panneau de ${monat} n est pas ferme au moment de la reouverture (etat relu : ${vorher ? vorher.kopf_chip : "panneau absent"})` };
  }
  // 24.09.2026 — LEÇON gf-3 (S49, « la porte de reouverture est en DEUX
  // temps, et le premier efface le second ») : `MonatsAbschluss.jsx` l.419-421
  // ne rend le lien QUE tant que `oeffnenOffen` est faux ; des qu il est
  // clique (l.422-434) le lien DISPARAIT et cede la place au formulaire du
  // motif. Cet etat est de la memoire de COMPOSANT : il survit a une tentative
  // de reouverture precedente qui a echoue APRES le clic (motif jamais
  // accepte, bouton jamais allume). N accepter que `oeffnen_link` fait donc
  // manquer EXACTEMENT le mois qu une ancre soeur a laisse au second temps —
  // celui que cette fonction est censee reparer.
  if (!vorher.oeffnen_link && !vorher.oeffnen_offen) {
    return { ok: false, schritte,
      grund: `le mois clos ${monat} ne porte NI le lien « Monat wieder öffnen » NI le formulaire de motif deja ouvert : darfSchliessen est faux pour ce compte (domaine « abschluss », MonatsAbschluss.jsx l.419-421)` };
  }
  if (!vorher.oeffnen_offen) {
    if (!(await abschlussKlick(page, "oeffnen-link"))) {
      return { ok: false, schritte, grund: "le lien « Monat wieder öffnen » etait relu et n a pas pu etre clique" };
    }
  } else {
    schritte.formulaire_deja_ouvert = "second temps laisse par une tentative precedente (le lien avait deja disparu) : on ne le recherche pas, on reprend au formulaire";
  }
  const feldDa = await abwarten(page, () => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sec = [...document.querySelectorAll("section.sec")].find((s) => {
      const ic = n((s.querySelector(".sec-n") || {}).innerText);
      return ic === "🔒" || ic === "📋";
    });
    const t = sec && sec.querySelector(".kf-beleg-row textarea.inp.ta");
    if (!t) return null;
    const b = sec.querySelector(".kf-beleg-row button.btn-ghost.sm");
    return { da: true, ok_zu: !!(b && b.disabled), texte: String(t.value || "") };
  }, null, 12);
  if (!feldDa) return { ok: false, schritte, grund: "aucun champ de motif (textarea.inp.ta) ne s est monte en 12 s" };
  // LE MOTIF EST OBLIGATOIRE : le bouton doit etre FERME avant la frappe (sauf
  // si un texte du LOT y est deja, laisse par une tentative precedente).
  schritte.ohne_grund = { ok_zu: feldDa.ok_zu, texte_deja_present: feldDa.texte || null };
  if (!String(feldDa.texte || "").trim() && !(await abschlussGrundSchreiben(page, grundText))) {
    return { ok: false, schritte, grund: "le champ de motif etait relu et n a pas accepte de texte" };
  }
  // ============================================================
  //  24.09.2026 — LEÇON B (gf-3.mjs, S49 « Monat wieder öffnen », commentaire
  //  du 17.09 « CE GESTE A CASSE LE MONDE, ET IL LE REPARE », l.2218-2260).
  //
  //  CE QUI ETAIT MESURE (contre-verification du tour 4) : le bouton « Öffnen »
  //  est `disabled={busy || !grund.trim()}` (MonatsAbschluss.jsx l.432) —
  //  `busy` reste VRAI pendant TOUTE la duree de l ECRITURE en cours (la
  //  clôture qui vient d etre posee, ou une reouverture precedente), pas
  //  seulement le temps du clic. Une attente FIXE de 500 ms apres la frappe du
  //  motif mesurait l ecran PENDANT qu il ecrivait encore : le bouton se lisait
  //  ferme, la fonction rendait FAIL, et le mois restait clos — c est
  //  exactement la faute que gf-3 a nommee « lecon B, mot pour mot ». Sous le
  //  balayage (huit profils, un magasin serialise par clef, le Verlauf et les
  //  cloches a la suite), une ecriture peut mettre plusieurs minutes.
  //
  //  ON ATTEND DONC QUE LE BOUTON S ALLUME, JUSQU A 240 s (regle absolue :
  //  240 s par element), au lieu de deviner qu il l est apres un delai fixe.
  // ============================================================
  const allume = await aufFaktWarten(page, async (p) => p.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sec = [...document.querySelectorAll("section.sec")].find((s) => {
      const ic = n((s.querySelector(".sec-n") || {}).innerText);
      return ic === "🔒" || ic === "📋";
    });
    const bt = sec && sec.querySelector(".kf-beleg-row button.btn-ghost.sm");
    if (!bt) return null;
    return bt.disabled ? null : { da: true, titel: bt.getAttribute("title") || "" };
  }), 240, 1000);
  schritte.allumage = { ok: allume.ok, sekunden: allume.sekunden };
  if (!allume.ok) {
    return { ok: false, schritte,
      grund: `le bouton « Öffnen » est reste FERME ${allume.sekunden} s apres la frappe du motif : l ecriture n a pas fini de repondre (magasin serialise, sous le balayage) — ce n est pas un refus, le pupitre doit rejouer cette ancre` };
  }
  const marke = await toastMarke(page);
  if (!(await abschlussKlick(page, "oeffnen-ok"))) {
    return { ok: false, schritte, grund: "le bouton « Öffnen » etait relu ALLUME et n a pourtant pas pu etre clique (course avec un rendu)" };
  }
  const boite = await frageBestaetigen(page, grundMarke(anker));
  schritte.frage = boite.boite;
  schritte.frage_felder = boite.felder;
  if (!boite.boite) {
    return { ok: false, schritte,
      grund: "rouvrir un mois de paie n a ouvert AUCUNE boite frage() : la question du 05.09 (S79, MonatsAbschluss.jsx l.218-225) n est plus posee" };
  }
  schritte.frage_nennt_grund = !!(boite.boite.text && boite.boite.text.includes(String(grundText).slice(0, 24)));
  if (!boite.valide) return { ok: false, schritte, grund: `la boite « Monat wieder öffnen » n a pas pu etre confirmee : ${boite.grund}` };

  const auf = await abwartenOderRefus(page, () => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sec = [...document.querySelectorAll("section.sec")].find((s) => {
      const ic = n((s.querySelector(".sec-n") || {}).innerText);
      return ic === "🔒" || ic === "📋";
    });
    if (!sec || n((sec.querySelector(".sec-n") || {}).innerText) !== "📋") return null;
    return {
      kopf_chip: n((sec.querySelector(".sec-h .wchip") || {}).innerText),
      punkte: sec.querySelectorAll(".drow").length,
      fns: [...sec.querySelectorAll(".sec-b .fns")].map((x) => n(x.innerText).slice(0, 220)),
      schliessen_wieder_da: !!sec.querySelector(".kf-beleg-row button"),
    };
  }, null, 150, marke);
  schritte.toasts = auf.toasts;
  if (!auf.ok) {
    return { ok: false, schritte, refus: auf.refus,
      grund: auf.refus ? `la porte a refuse la reouverture : « ${auf.refus.text} »`
        : `le panneau de ${monat} porte toujours le cadenas 🔒 150 s apres « Öffnen » : le mois ne s est pas rouvert (etat INCONNU, pas « inchange »)` };
  }
  schritte.relu = auf.wert;
  // Le filet : « ↶ Stand vom … · Wiederherstellen: System-Health ». Il se
  // MESURE (le depot ecrit `sicherungFehler` quand il n a pas pu se poser).
  schritte.sicherung = (auf.wert.fns || []).find((x) => x.startsWith("↶")) || null;
  if (!schritte.sicherung) {
    schritte.sicherung_hinweis = "aucune ligne « ↶ Stand vom … » sous le panneau rouvert : ou bien le point de restauration n a pas pu se poser (sicherungFehler, MonatsAbschluss.jsx l.452), ou bien la ligne ne se rend qu apres un rechargement — mesure, pas verdict";
  }
  return { ok: true, schritte };
}

// ------------------------------------------------------------
//  LES DEUX TABLES DE L ONGLET ABZÜGE (LohnabzuegeTab.jsx).
// ------------------------------------------------------------

/** Les VORSCHÜSSE, une ligne par demande. Les colonnes se lisent par leur
 *  PLACE (l.449-452 : 0 Mitarbeiter, 1 Betrag, 2 Beantragt, 3 Genehmigt,
 *  4 Abzug fällig, 5 Grund, 6 Entschieden von, 7 Status, 8 actions) — les
 *  `data-lbl` passent par `tt()` et changent de langue.
 *
 *  `storno_knoepfe` compte les BOUTONS ↩ (une coupe ecrite = un bouton,
 *  l.561-579) ; `storno_zeilen` compte les SPANS ↩ (les reprises deja
 *  faites, l.580-582). Les deux portent la meme fleche : c est exactement le
 *  piege du 11.09, et c est la raison de ces deux champs separes. */
const vorschuesseLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "💸");
  if (!sec) return null;
  const tr = [...sec.querySelectorAll("table.tbl tbody tr")];
  return {
    kopf: n((sec.querySelector(".sec-t") || {}).innerText),
    chips: [...sec.querySelectorAll(".sec-h .kf-chip")].map((c) => ({ text: n(c.innerText), klasse: String(c.className) })),
    leer: n((sec.querySelector(".lohn-leer") || {}).innerText) || null,
    zeilen: tr.map((r, i) => {
      const td = [...r.querySelectorAll("td")];
      const akt = td[8] || null;
      const chip = td[7] ? td[7].querySelector(".kf-chip") : null;
      return {
        i,
        name: n((td[0] || {}).innerText),
        betrag: n((td[1] || {}).innerText),
        beantragt: n((td[2] || {}).innerText),
        genehmigt: n((td[3] || {}).innerText),
        faellig: n((td[4] || {}).innerText),
        grund: n((td[5] || {}).innerText),
        entschieden_von: n((td[6] || {}).innerText),
        status_text: n((td[7] || {}).innerText),
        status_klasse: chip ? String(chip.className) : null,
        abziehbar: !!(akt && akt.querySelector("button.btn-prim.sm")),
        storno_knoepfe: akt ? akt.querySelectorAll("button.btn-ghost.sm").length : 0,
        storno_zeilen: akt ? [...akt.querySelectorAll("span.fns")]
          .map((x) => n(x.innerText)).filter((x) => x.startsWith("↩")) : [],
        recht_hinweis: akt && akt.querySelector("[data-recht]")
          ? n(akt.querySelector("[data-recht]").innerText).slice(0, 160) : null,
      };
    }),
  };
});

/** Les KRAFTSTOFF-ABZÜGE (`.kf-saldozeile` de la section « 💶 »). Le statut
 *  se lit dans la CLASSE de la pastille (amber = vorgeschlagen, gruen =
 *  bestaetigt, rot = abgelehnt, blau = storniert — STATUS_CHIP l.41-50). */
const ksAbzuegeLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "💶");
  if (!sec) return null;
  const zeilen = [...sec.querySelectorAll(".kf-saldozeile")];
  return {
    kopf: n((sec.querySelector(".sec-t") || {}).innerText),
    chips: [...sec.querySelectorAll(".sec-h .kf-chip")].map((c) => ({ text: n(c.innerText), klasse: String(c.className) })),
    laedt: !!sec.querySelector(".skel-karte"),
    leer: n((sec.querySelector(".lohn-leer") || {}).innerText) || null,
    zeilen: zeilen.map((z, i) => {
      const chip = z.querySelector(".kf-chip");
      const fns = [...z.querySelectorAll("span.fns")].map((x) => n(x.innerText));
      return {
        i,
        name: n((z.querySelector(".kf-saldozeile-n") || {}).innerText),
        betrag: n((z.querySelector(".kf-bew-b.neg") || {}).innerText),
        monat: fns[0] || null,
        grund: fns[1] || null,
        status_text: chip ? n(chip.innerText) : null,
        status_klasse: chip ? String(chip.className) : null,
        bestaetigen: !!z.querySelector("button.btn-prim.sm"),
        ghost_knoepfe: z.querySelectorAll("button.btn-ghost.sm").length,
        formular: !!z.querySelector(".kf-beleg-row textarea.inp.ta"),
        notizen: [...z.querySelectorAll(".kf-bew-n")].map((x) => n(x.innerText).slice(0, 200)),
        spuren: [...z.querySelectorAll(".kf-bew-d")].map((x) => n(x.innerText).slice(0, 160)),
        recht_hinweis: z.querySelector("[data-recht]")
          ? n(z.querySelector("[data-recht]").innerText).slice(0, 160) : null,
      };
    }),
  };
});

/** Relire UNE retenue carburant par sa clef (⑨) jusqu a ce que sa PASTILLE
 *  porte la classe attendue — jamais le libelle d un bouton. Les toasts sont
 *  releves pendant l attente (⑧) : un refus de porte arrete la boucle et
 *  devient le motif. */
const ksZeileAbwarten = (page, { key, klasse }, sekunden, marke) => abwartenOderRefus(page, ({ k, kl }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "💶");
  if (!sec) return null;
  for (const z of sec.querySelectorAll(".kf-saldozeile")) {
    const fns = [...z.querySelectorAll("span.fns")].map((x) => n(x.innerText));
    const sp = [...z.querySelectorAll(".kf-bew-d")].map((x) => n(x.innerText).slice(0, 160));
    const cle = [n((z.querySelector(".kf-saldozeile-n") || {}).innerText), fns[0] || "", fns[1] || "", sp[0] || ""].join("|");
    if (cle !== k) continue;
    const chip = z.querySelector(".kf-chip");
    const cls = chip ? String(chip.className) : "";
    if (kl && !new RegExp(kl).test(cls)) return null;
    return {
      status_text: chip ? n(chip.innerText) : null,
      status_klasse: cls,
      betrag: n((z.querySelector(".kf-bew-b.neg") || {}).innerText),
      spuren: sp,
      notizen: [...z.querySelectorAll(".kf-bew-n")].map((x) => n(x.innerText).slice(0, 200)),
      ghost_knoepfe: z.querySelectorAll("button.btn-ghost.sm").length,
      knoepfe: z.querySelectorAll("button").length,
    };
  }
  return null;
}, { k: key, kl: klasse }, sekunden, marke);

/** Un clic dans UNE ligne de l une des deux tables, vise par sa CLEF et par la
 *  classe du bouton — jamais par son texte, et JAMAIS PAR SON INDEX.
 *
 *  L INDEX ETAIT UNE ADRESSE QUI BOUGE. La table des Vorschüsse se retrie a
 *  chaque rafraichissement (`rang(x) = ueberfaellig 0 / offen 1 / sinon 2`,
 *  LohnabzuegeTab.jsx l.238-241) : toute ecriture qui change l etat d une
 *  echeance fait REMONTER une ligne et decale toutes les autres. Un clic
 *  adresse par `i` releve avant le rafraichissement de `useQuery` pouvait
 *  tomber sur la ligne d un AUTRE homme — et couper son salaire.
 *
 *  `feuille` : on descend au BOUTON, l element qu un doigt toucherait, jamais
 *  son emballage (11.09, « le clic tombait sur l emballage »). */
const zeilenKlick = (page, { sektion, key, wahl }) => page.evaluate(({ sektion, key, wahl }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === sektion);
  if (!sec) return { ok: false, grund: `section « ${sektion} » absente` };
  const clef = (el) => {
    if (sektion === "💸") {
      const td = [...el.querySelectorAll("td")];
      return `${n((td[0] || {}).innerText)}|${n((td[1] || {}).innerText)}|${n((td[2] || {}).innerText)}`;
    }
    const fns = [...el.querySelectorAll("span.fns")].map((x) => n(x.innerText));
    const sp = [...el.querySelectorAll(".kf-bew-d")].map((x) => n(x.innerText).slice(0, 160));
    return [n((el.querySelector(".kf-saldozeile-n") || {}).innerText), fns[0] || "", fns[1] || "", sp[0] || ""].join("|");
  };
  const alle = sektion === "💸"
    ? [...sec.querySelectorAll("table.tbl tbody tr")]
    : [...sec.querySelectorAll(".kf-saldozeile")];
  const treffer = alle.filter((x) => clef(x) === key);
  if (!treffer.length) return { ok: false, grund: `aucune ligne « ${key} » dans la section ${sektion} au moment du clic (la table s est retriee ou rafraichie)` };
  if (treffer.length > 1) return { ok: false, grund: `${treffer.length} lignes portent la clef « ${key} » dans ${sektion} : la cible n est pas unique, on ne clique pas` };
  const wurzel = treffer[0];
  const zone = sektion === "💸" ? ([...wurzel.querySelectorAll("td")][8] || wurzel) : wurzel;
  let el = null;
  if (wahl === "abziehen") el = zone.querySelector("button.btn-prim.sm");
  else if (wahl === "storno-oeffnen") el = zone.querySelector("button.btn-ghost.sm");
  else if (wahl === "formular-ok") {
    const t = zone.querySelector("textarea.inp.ta");
    const box = t ? (t.closest("span") || t.closest(".kf-beleg-row") || zone) : null;
    el = box ? box.querySelector("button.btn-ghost.sm") : null;
  }
  if (!el) return { ok: false, grund: `aucun bouton « ${wahl} » dans la ligne « ${key} » de ${sektion}` };
  if (el.disabled) return { ok: false, grund: `bouton « ${wahl} » ferme : ${el.getAttribute("title") || "sans motif"}` };
  el.scrollIntoView({ block: "center", behavior: "instant" }); el.click();
  return { ok: true };
}, { sektion, key, wahl });

/** Le champ de motif d une LIGNE (pas la boite frage), adresse par la CLEF.
 *  Rend `{ ok, gelesen }` : `gelesen` est ce que le champ porte APRES la
 *  frappe. Le retour de cette fonction se TESTE — quand la ligne a change de
 *  place entre l ouverture du formulaire et la frappe, rien n est ecrit, le
 *  bouton reste ferme sur « Grund ist Pflicht », et la recette accusait alors
 *  l ecran de ne pas offrir le geste. */
const zeilenGrund = (page, { sektion, key, grund }) => page.evaluate(({ sektion, key, grund }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === sektion);
  if (!sec) return { ok: false, grund: `section « ${sektion} » absente` };
  const clef = (el) => {
    if (sektion === "💸") {
      const td = [...el.querySelectorAll("td")];
      return `${n((td[0] || {}).innerText)}|${n((td[1] || {}).innerText)}|${n((td[2] || {}).innerText)}`;
    }
    const fns = [...el.querySelectorAll("span.fns")].map((x) => n(x.innerText));
    const sp = [...el.querySelectorAll(".kf-bew-d")].map((x) => n(x.innerText).slice(0, 160));
    return [n((el.querySelector(".kf-saldozeile-n") || {}).innerText), fns[0] || "", fns[1] || "", sp[0] || ""].join("|");
  };
  const alle = sektion === "💸"
    ? [...sec.querySelectorAll("table.tbl tbody tr")]
    : [...sec.querySelectorAll(".kf-saldozeile")];
  const wurzel = alle.find((x) => clef(x) === key);
  if (!wurzel) return { ok: false, grund: `aucune ligne « ${key} » dans ${sektion} au moment de la frappe` };
  const t = wurzel.querySelector("textarea.inp.ta");
  if (!t) return { ok: false, grund: `la ligne « ${key} » ne porte aucun champ « Grund (Pflicht) » (textarea.inp.ta)` };
  const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set;
  t.focus(); setter.call(t, String(grund));
  t.dispatchEvent(new Event("input", { bubbles: true }));
  t.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true, gelesen: String(t.value || "").slice(0, 120) };
}, { sektion, key, grund });

/** La clef d une ligne de Vorschuss : deux demandes du meme homme peuvent
 *  porter le meme montant — la date de demande tranche (REZEPTE §7.13 :
 *  « déjà traitée » se prouve en comptant, jamais en supposant). Ni le montant
 *  (`euro(a.betrag)`, la demande) ni la date de demande ne bougent quand la
 *  coupe est posee : la clef survit au geste. */
const vKey = (z) => `${z.name}|${z.betrag}|${z.beantragt}`;

/** ⑨ — la clef d une retenue carburant NE PORTE PAS SON MONTANT.
 *  `lohnabzugBestaetigen` ecrit `betrag = rund2(Math.min(alt.betrag, schuld))`
 *  (kraftstoff/repository.js l.1484) : des que le plafond mord, le `euro()` de
 *  `.kf-bew-b.neg` CHANGE et une clef qui le porte ne retrouve plus aucune
 *  ligne — la relecture tournait 60 s et rendait FAIL « pas de pastille
 *  verte » alors que `lu.nachher` montrait la ligne VERTE. On ne garde donc
 *  que ce que la decision ne touche pas : le nom, le mois, le motif, et la
 *  trace de la PROPOSITION (le premier `.kf-bew-d`, ecrit par le Kraftstoff ;
 *  la decision en AJOUTE un second, elle ne remplace pas le premier). */
const ksKey = (z) => [z.name, z.monat || "", z.grund || "", (z.spuren || [])[0] || ""].join("|");

/** Ce que ce lauf a pose, pour que l ancre suivante reprenne SON propre
 *  ouvrage plutot qu un fait du monde. Un module se charge une fois par
 *  lancement : cet etat ne survit pas au lauf, et c est voulu.
 *
 *  24.09.2026 — LE CHAMP `geschlossen` (ET SES TROIS ACCESSEURS, `nochZu`,
 *  `zuMerken`, `zuVergessen`) A ETE RETIRE D ICI. Il gardait la liste des
 *  mois que CE lauf avait fermes pour les rouvrir ensuite dans la MEME
 *  execution — or aucune ancre de ce module ne ferme plus de mois pour de
 *  vrai (voir l en-tete de `lohn-abschluss-schliessen` : fermer un mois
 *  archive « endgueltig » le livre de chaque Abteilung, ce qu aucune
 *  reouverture ne defait). Le meme sort que chez le lot gf, et pour la meme
 *  raison (gf-3.mjs, « abschlussSchliessenAusfuehren A ETE RETIREE DE CE
 *  FICHIER ») : un outil d ecriture dormant dans une recette que le
 *  conducteur rejoue finit par etre rebranche — on ne le garde pas. */
const zustand = { vorschuss: null, ksAbzug: null };

// ------------------------------------------------------------

export const GESTE = {
  // ============================================================
  //  S75 · Büro › fermer / rouvrir le mois (photo + DATEV Büro).
  //
  //  La fiche nomme TROIS faits, et ce lot les joue tous les trois :
  //   A. `bueroRepository.monatSchliessen` — le mot « SCHLIESSEN » a taper,
  //      la photo du calcul FOI (bueroLohnMonat), la puce verte « Monat
  //      geschlossen » et la carte 🔒 qui apparait (BueroTab.jsx l.678) ;
  //   B. l export DATEV Büro, separe de celui du chantier (n°143), qui lit
  //      l etat du mois au moment d ecrire (n°238) — on le declenche APRES
  //      la clôture, pour que le vermerk porte le mois clos, et on relit son
  //      toast : le fichier part vers le disque du poste, le TOAST est la
  //      seule preuve d ecran ;
  //   C. `bueroRepository.monatOeffnen` — motif obligatoire, aucune boite
  //      frage() (l ecran ecrit directement), la puce verte disparait.
  //
  //  UN MOIS DE BUREAU TROUVE CLOS N EST PAS TOUCHE, ET C EST LA REGLE LA
  //  PLUS IMPORTANTE DE CETTE ANCRE. Elle jouait la reouverture puis la
  //  refermeture « pour rendre le monde tel qu il est entre » ; c est FAUX.
  //  `buero.js#monatSchliessen` porte, en toutes lettres : « La photo de
  //  CETTE pose remplace celle d avant. » Rouvrir puis refermer remplace donc
  //  `schnappschuss`, `von` et `ts` du Büro-Abschluss par une photo prise
  //  MAINTENANT sous le nom de la recette — le montant fige par le Drehbuch,
  //  le temoin meme que tout ce module existe pour garder (« le verrou fige
  //  une VALEUR, pas un drapeau », K-1675), etait DETRUIT, et le mois
  //  traverse par deux ecritures de Verlauf qui ne sont pas les siennes.
  //  Sur un mois trouve CLOS, l ancre rend donc BLOCKED en RELISANT ce qui
  //  est deja en place (photo, puce verte, carte 🔒) et en nommant la
  //  precondition : un mois de bureau OUVERT.
  //
  //  SUR UN MOIS TROUVE OUVERT : fermer, exporter, rouvrir — l ouvrage est
  //  celui de la recette, elle a le droit de le defaire. L ORDRE DES SORTIES
  //  SUIT CETTE REGLE : une fois le mois ferme, TOUTES les sorties passent
  //  d abord par la reouverture ; le verdict de l export n est rendu qu APRES
  //  elle. Si la reouverture echoue, le mois RESTE CLOS et l ancre le dit.
  // ============================================================
  "lohn-buero-abschluss": async (page, o) => {
    const nav = await zumLohn(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu: { nav }, grund: nav.grund };
    const seg = await segWaehlen(page, SEG.buero);
    if (!seg.ok) return { statut: "BLOCKED", lu: { nav, seg }, grund: `onglet Büro non atteint : ${seg.grund}` };

    const sektion = await abwarten(page, () => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")]
        .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🏢");
      return sec ? { da: true } : null;
    }, null, 30);
    if (!sektion) {
      return { statut: "BLOCKED", lu: { nav, seg },
        grund: "l onglet Büro est actif et ne rend aucune section « 🏢 BÜRO-STUNDEN » en 30 s (BueroTab.jsx l.369)" };
    }

    // Le mois du Büro a son PROPRE selecteur : un `input[type=month]` dans
    // l en-tete de la section (BueroTab.jsx l.410), sans etiquette ni nom.
    const monatStellenBuero = async (m) => page.evaluate((mm) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")]
        .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🏢");
      const inp = sec && sec.querySelector("input[type=month]");
      if (!inp) return false;
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
      inp.focus(); setter.call(inp, mm);
      inp.dispatchEvent(new Event("input", { bubbles: true }));
      inp.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    }, m);

    const bueroLesen = () => page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")]
        .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🏢");
      if (!sec) return null;
      const inp = sec.querySelector("input[type=month]");
      const karte = [...sec.querySelectorAll(".uk-karte")]
        .find((k) => n((k.querySelector(".uk-name") || {}).innerText).startsWith("🔒")) || null;
      return {
        monat: inp ? inp.value : null,
        kopf: n((sec.querySelector(".sec-t") || {}).innerText),
        // La puce verte « Monat geschlossen » de l en-tete (l.371) : on la
        // vise par sa CLASSE, le mot qu elle porte etant traduit.
        geschlossen_chip: !!sec.querySelector(".sec-h .wchip.green"),
        chip_text: n((sec.querySelector(".sec-h .wchip.green") || {}).innerText),
        karte_geschlossen: !!karte,
        karte_text: karte ? n((karte.querySelector(".uk-name") || {}).innerText).slice(0, 180) : null,
        karte_verlauf: karte ? n((karte.querySelector(".fns") || {}).innerText).slice(0, 180) : null,
        oeffnen_link: !!(karte && karte.querySelector("button.linkbtn")),
        oeffnen_formular: !!(karte && karte.querySelector("textarea.inp.ta")),
        // Le bouton de clôture : un `.btn-mini` qui porte le cadenas. Les
        // autres `.btn-mini` de l ecran portent « ✓ » ou « ↩ ».
        schliessen: [...sec.querySelectorAll("button.btn-mini")]
          .some((b) => n(b.innerText).includes("🔒")),
        datev: !!sec.querySelector(".sec-h button.btn-ghost.sm"),
        eintraege: sec.querySelectorAll("table.tbl tbody tr").length,
        ventilation: n((sec.querySelector(".ln-panel-t") || {}).innerText).slice(0, 160),
      };
    });

    const gestellt = await monatStellenBuero(ZIEL_MONAT);
    if (!gestellt) {
      return { statut: "BLOCKED", lu: { nav, seg },
        grund: "aucun selecteur de mois (input[type=month]) dans l en-tete de la section « 🏢 BÜRO-STUNDEN »" };
    }
    await warten(1500);
    const etat = await abwarten(page, () => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")]
        .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🏢");
      const inp = sec && sec.querySelector("input[type=month]");
      return inp ? { m: inp.value } : null;
    }, null, 15) ? await bueroLesen() : null;
    if (!etat) return { statut: "FAIL", lu: { nav, seg }, grund: "la section Büro ne se relit plus apres le changement de mois" };

    const lu = { nav: nav.wie, onglet: seg.titel, monat: etat.monat, anfang: etat, schritte: [] };
    if (etat.monat !== ZIEL_MONAT) {
      return { statut: "FAIL", lu, grund: `le selecteur de mois du Büro n a pas pris ${ZIEL_MONAT} : il porte « ${etat.monat} »` };
    }

    const schliessenSpielen = async () => {
      const frisch = await bueroLesen();
      if (!frisch.schliessen) {
        return { ok: false, grund: `aucun bouton « 🔒 Monat schließen » sur le Büro de ${ZIEL_MONAT}`
          + ` (BueroTab.jsx l.709 : il exige darfBuchen ET darfSchliessen ET au moins une ecriture dans le mois — lignes lues : ${frisch.eintraege})` };
      }
      const marke = await toastMarke(page);
      const geklickt = await page.evaluate(() => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sec = [...document.querySelectorAll("section.sec")]
          .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🏢");
        const b = [...sec.querySelectorAll("button.btn-mini")].find((x) => n(x.innerText).includes("🔒"));
        if (!b || b.disabled) return false;
        b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
      });
      if (!geklickt) return { ok: false, grund: "le bouton « 🔒 Monat schließen » etait relu et n a pas pu etre clique" };
      const boite = await frageBestaetigen(page, grundMarke("lohn-buero-abschluss"));
      if (!boite.boite) {
        return { ok: false, grund: "fermer le mois de bureau n a ouvert AUCUNE boite frage() : le mot « SCHLIESSEN » n est plus demande (BueroTab.jsx l.722-735)" };
      }
      if (!boite.valide) return { ok: false, grund: `la boite « Büro-Monat schließen? » n a pas pu etre confirmee : ${boite.grund}`, boite: boite.boite, felder: boite.felder };
      const zu = await abwartenOderRefus(page, () => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sec = [...document.querySelectorAll("section.sec")]
          .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🏢");
        if (!sec || !sec.querySelector(".sec-h .wchip.green")) return null;
        const karte = [...sec.querySelectorAll(".uk-karte")]
          .find((k) => n((k.querySelector(".uk-name") || {}).innerText).startsWith("🔒"));
        return karte ? { chip: n(sec.querySelector(".sec-h .wchip.green").innerText), karte: n(karte.innerText).slice(0, 200) } : null;
      }, null, 45, marke);
      if (!zu.ok) {
        return { ok: false, toasts: zu.toasts, refus: !!zu.refus,
          grund: zu.refus ? `la porte a refuse la clôture du Büro : « ${zu.refus.text} »`
            : "le mois de bureau n a pas relu sa puce « Monat geschlossen » ni sa carte 🔒 en 45 s apres la confirmation" };
      }
      return { ok: true, boite: boite.boite, relu: zu.wert, toasts: zu.toasts };
    };

    const oeffnenSpielen = async () => {
      // Chaque geste releve SA propre marque de toasts : celle du voisin
      // appartient au voisin (⑧).
      const marke = await toastMarke(page);
      const auf = await page.evaluate(() => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sec = [...document.querySelectorAll("section.sec")]
          .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🏢");
        const karte = sec && [...sec.querySelectorAll(".uk-karte")]
          .find((k) => n((k.querySelector(".uk-name") || {}).innerText).startsWith("🔒"));
        const b = karte && karte.querySelector("button.linkbtn");
        if (!b) return false;
        b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
      });
      if (!auf) {
        return { ok: false, grund: "la carte « 🔒 Monat geschlossen » ne porte aucun lien « Monat wieder öffnen » (BueroTab.jsx l.682) : darfSchliessen est faux pour ce compte" };
      }
      const feldDa = await abwarten(page, () => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sec = [...document.querySelectorAll("section.sec")]
          .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🏢");
        const t = sec && sec.querySelector(".uk-karte textarea.inp.ta");
        if (!t) return null;
        const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set;
        // La marque du lot, telle que `grundMarke()` la compose — ecrite en
        // clair parce qu un `page.evaluate` ne voit pas les closures du module.
        t.focus(); setter.call(t, "BE2609 · bloc BE · lot lohn-4 · lohn-buero-abschluss · 2026-10-07 — Büro-Monat wieder geöffnet, Funktionsnachweis (VT2609)");
        t.dispatchEvent(new Event("input", { bubbles: true }));
        t.dispatchEvent(new Event("change", { bubbles: true }));
        return { da: true };
      }, null, 12);
      if (!feldDa) return { ok: false, grund: "le lien « Monat wieder öffnen » a ete clique et aucun champ de motif (textarea.inp.ta) ne s est ouvert en 12 s" };
      await warten(500);
      const ok = await page.evaluate(() => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sec = [...document.querySelectorAll("section.sec")]
          .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🏢");
        const karte = sec && [...sec.querySelectorAll(".uk-karte")]
          .find((k) => k.querySelector("textarea.inp.ta"));
        const b = karte && karte.querySelector("button.btn-mini");
        if (!b) return { ok: false, grund: "aucun bouton « Öffnen » (.btn-mini) dans la carte" };
        if (b.disabled) return { ok: false, grund: `bouton « Öffnen » ferme : ${b.getAttribute("title") || "motif vide ?"}` };
        b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return { ok: true };
      });
      if (!ok.ok) return { ok: false, grund: ok.grund };
      // CE GESTE ECRIT DIRECTEMENT AUJOURD HUI (BueroTab.jsx l.703-711). Si la
      // maison lui donne une question, on y repond au lieu de rester plante
      // devant elle pendant 45 s et d accuser l ecran.
      const frage = await frageFallsOffen(page, grundMarke("lohn-buero-abschluss · Monat wieder öffnen"));
      if (frage && !frage.valide) {
        return { ok: false, frage: frage.boite, felder: frage.felder,
          grund: `la reouverture du mois de bureau a ouvert une boite de confirmation qui n a pas pu etre validee : ${frage.grund}` };
      }
      const offen = await abwartenOderRefus(page, () => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sec = [...document.querySelectorAll("section.sec")]
          .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🏢");
        if (!sec || sec.querySelector(".sec-h .wchip.green")) return null;
        const b = [...sec.querySelectorAll("button.btn-mini")].some((x) => n(x.innerText).includes("🔒"));
        return { chip_weg: true, schliessen_wieder_da: b };
      }, null, 45, marke);
      if (!offen.ok) {
        return { ok: false, toasts: offen.toasts, refus: !!offen.refus,
          grund: offen.refus ? `la porte a refuse la reouverture du Büro : « ${offen.refus.text} »`
            : "la puce « Monat geschlossen » est toujours la 45 s apres « Öffnen » : le mois de bureau ne s est pas rouvert" };
      }
      return { ok: true, relu: offen.wert, toasts: offen.toasts };
    };

    // L EXPORT NE SE PROUVE PAS PAR « UN TOAST EXISTE ».
    //
    // La condition d avant etait `l.length` : le « Monat geschlossen ✓ » que
    // la clôture venait de declencher vit 2 600 ms (TOAST_MS, App.jsx l.2289)
    // et la sonde partait des la premiere iteration — le toast de la CLOTURE
    // comptait comme preuve de l EXPORT. Et le retour n etait meme pas lu :
    // `d.ok` n influencait ni le statut ni le motif. On releve donc ce qui est
    // deja a l ecran AVANT le clic, on attend un toast NOUVEAU, et on exige
    // qu il soit un `ok` — un `warn` « Keine validierten Bürostunden in diesem
    // Monat » (sortie anticipee a zero ligne, BueroTab.jsx l.389) est une
    // reponse honnete de l application, pas un export : c est une precondition
    // qui manque, et elle se nomme.
    const datevSpielen = async () => {
      const marke = await toastMarke(page);
      const geklickt = await page.evaluate(() => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sec = [...document.querySelectorAll("section.sec")]
          .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🏢");
        const b = sec && sec.querySelector(".sec-h button.btn-ghost.sm");
        if (!b || b.disabled) return false;
        b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
      });
      if (!geklickt) return { ok: false, grund: "aucun bouton « ⬇ DATEV (Büro) » dans l en-tete de la section" };
      const neu = await neuerToast(page, marke, 20);
      if (!neu.ok) {
        return { ok: false, toasts: [],
          grund: "l export DATEV Büro n a rendu AUCUN toast nouveau en 20 s : le clic n a produit aucun effet lisible a l ecran" };
      }
      const gut = neu.toasts.find((t) => t.typ === "ok");
      const warn = neu.toasts.find((t) => t.typ === "warn");
      const err = neu.toasts.find((t) => t.typ === "err");
      if (gut) return { ok: true, toasts: neu.toasts, toast: gut.text };
      return { ok: false, toasts: neu.toasts, blockiert: !!warn && !err,
        grund: err ? `l export DATEV Büro a ete refuse : « ${err.text} »`
          : warn ? `l export DATEV Büro n a rien fait sortir : « ${warn.text} » — precondition a fabriquer par le pupitre (des heures de bureau VALIDEES dans ${ZIEL_MONAT})`
            : `l export DATEV Büro n a rendu aucun toast « ok » : ${JSON.stringify(neu.toasts.slice(0, 3))}` };
    };

    // ⑥ — UN MOIS TROUVE CLOS NE SE TOUCHE PAS. On RELIT ce qui est en place
    // (la fiche se prouve par la lecture) et on rend BLOCKED en nommant la
    // precondition : la clôture et la reouverture du Büro ne se jouent que sur
    // un mois trouve OUVERT, sous peine d ecraser la photo d origine.
    if (etat.geschlossen_chip) {
      lu.weg = "le mois de bureau etait DEJA clos : la recette ne le touche pas";
      lu.gelesen = {
        chip: etat.chip_text, karte: etat.karte_text, karte_verlauf: etat.karte_verlauf,
        oeffnen_link: etat.oeffnen_link, eintraege: etat.eintraege, ventilation: etat.ventilation,
      };
      return { statut: "BLOCKED", lu,
        grund: `le mois de bureau ${ZIEL_MONAT} est trouve CLOS (« ${etat.chip_text || "Monat geschlossen"} »).`
          + " Rouvrir puis refermer prouverait bien les deux moities de la fiche, mais buero.js#monatSchliessen ecrit"
          + " « La photo de CETTE pose remplace celle d avant » : la photo figee par le Drehbuch serait DETRUITE et remplacee"
          + " par une photo prise sous le nom de la recette, et le mois traverse par deux ecritures de Verlauf qui ne sont pas"
          + " les siennes. Ordre du 13.09 : on ne defait pas un fait TROUVE dans le monde."
          + " Precondition pour jouer cette ancre : un mois de bureau OUVERT (le pupitre rouvre lui-meme, avec son motif,"
          + " ou pose la campagne sur un mois de bureau non encore arrete)." };
    }

    lu.weg = "le mois de bureau etait OUVERT : on ferme, on exporte, puis on rouvre — l ouvrage est celui de la recette";
    const b = await schliessenSpielen();
    lu.schritte.push({ geste: "monatSchliessen", ...b });
    if (!b.ok) return { statut: b.refus ? "BLOCKED" : "FAIL", lu, grund: b.grund };

    // A partir d ici le mois est CLOS PAR LA RECETTE : toutes les sorties
    // passent d abord par la reouverture, y compris celle de l export.
    const d = await datevSpielen();
    lu.schritte.push({ geste: "bueroCsvDatev", ...d });
    const a = await oeffnenSpielen();
    lu.schritte.push({ geste: "monatOeffnen", ...a });
    if (!a.ok) {
      return { statut: a.refus ? "BLOCKED" : "FAIL", lu,
        grund: `${a.grund} — ATTENTION : le mois de bureau ${ZIEL_MONAT} a ete ferme par cette recette et RESTE CLOS,`
          + " il faut le rouvrir a la main (Büro › carte « 🔒 Monat geschlossen » › « Monat wieder öffnen »)" };
    }
    if (!d.ok) {
      return { statut: d.blockiert ? "BLOCKED" : "FAIL", lu,
        grund: `${d.grund} — le mois a bien ete ferme puis rouvert, mais le fait B de la fiche (« Export séparé : bueroCsvDatev ») n est pas prouve` };
    }

    await schreibungenAbwarten(page, 30);
    lu.ende = await bueroLesen();
    return { statut: "PASS", lu };
  },

  // ============================================================
  //  S75 · Abzüge › couper un Vorschuss au 15 (abziehen).
  //
  //  LA PRECONDITION NE SE FABRIQUE PLUS — ELLE SE NOMME. La coupe n existe
  //  que pour une demande au statut « genehmigt » (vorschussAbzugFehler ①).
  //  Les cinq Vorschüsse du monde sont retenus le 07.10 par le Drehbuch : le
  //  filtre `abziehbar` ne rend alors RIEN. L ancienne version s en fabriquait
  //  une en REPRENANT une coupe existante (`abzugStornieren`) : la fiche dit
  //  ce que cela fait — « retire la ligne de `abzuege`, rouvre le statut,
  //  REPORTE L ECHEANCE AU 15 SUIVANT » — et l application refuse ensuite de
  //  remettre la coupe dans son mois d origine (`vorschussAbzugFehler` ③
  //  refuse `m < faellig`). La retenue d octobre d un Mitarbeiter de la
  //  campagne disparaissait donc du Lohn-Monat d octobre et reparaissait en
  //  novembre : DEUX mois de paie changeaient d Auszahlung, definitivement, et
  //  `lu.weltaenderung` le DECRIVAIT apres coup sans rien reparer. Cette
  //  branche est supprimee. Sans ligne « genehmigt », l ancre rend BLOCKED et
  //  nomme l ancre qui fabrique la precondition : `gf-antrag-vorschuss`
  //  (profil chefin), qui CREE un Vorschuss neuf au lieu d en defaire un.
  //
  //  ON LIT LA BOITE AVANT DE CONFIRMER, ET ON VISE PAR LA CLEF. La table se
  //  retrie par l etat de l echeance (LohnabzuegeTab.jsx l.238-241) : un clic
  //  adresse par l INDEX releve avant le rafraichissement de `useQuery` peut
  //  tomber sur la ligne d un autre homme. La cible est donc re-localisee par
  //  `vKey` juste avant le clic, et la question `frage()` — qui NOMME la
  //  victime et le montant — est LUE avant d etre confirmee : si elle ne
  //  nomme pas la bonne ligne, on ABANDONNE par le bouton de gauche.
  //
  //  LA PREUVE : la pastille de la colonne Status passe en `blau` avec le
  //  ciseau, et un bouton ↩ apparait dans la cellule d actions. On lit la
  //  CLASSE de la pastille, jamais le bouton qui propose la reprise.
  // ============================================================
  "lohn-abzuege-vorschuss": async (page, o) => {
    const nav = await zumLohn(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu: { nav }, grund: nav.grund };
    const seg = await segWaehlen(page, SEG.abzuege);
    if (!seg.ok) return { statut: "BLOCKED", lu: { nav, seg }, grund: `onglet Abzüge non atteint : ${seg.grund}` };

    const t0 = await abwarten(page, () => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      return [...document.querySelectorAll("section.sec")]
        .some((s) => n((s.querySelector(".sec-n") || {}).innerText) === "💸") ? { da: true } : null;
    }, null, 30);
    if (!t0) {
      return { statut: "BLOCKED", lu: { nav, seg },
        grund: "l onglet Abzüge est actif et ne rend aucune section « 💸 VORSCHÜSSE — ÜBERSICHT & ABZUG AM 15. » en 30 s (LohnabzuegeTab.jsx l.428-430)" };
    }
    // 24.09.2026 — LA LISTE ARRIVE APRES LA SECTION. Tour 5 : « Keine
    // Vorschuss-Anträge. » lu a l ouverture, alors que
    // lohn-abzuege-vorschuss-storno, joue juste apres dans le MEME lauf, lisait
    // cinq lignes. La section est rendue avant que
    // `useQuery(["sonstige_antraege", "lohn"])` ait repondu : `vq.data` vaut
    // undefined, la liste vaut [] et la phrase du vide s affiche PENDANT le
    // chargement (LohnabzuegeTab.jsx, `const vorschuesse`). On attend donc des
    // LIGNES, 30 s ; a defaut, on laisse retomber la file d ecriture avant de
    // relire — le vide qui reste alors est un fait, pas un chargement.
    const lignesDa = await abwarten(page, () => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")]
        .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "💸");
      return sec && sec.querySelector("table.tbl tbody tr") ? { da: true } : null;
    }, null, 30);
    if (!lignesDa) await schreibungenAbwarten(page, 30);
    const tab = await vorschuesseLesen(page);
    const lu = { nav: nav.wie, onglet: seg.titel, anfang: tab, schritte: [] };
    if (!tab || !tab.zeilen.length) {
      return { statut: "BLOCKED", lu,
        grund: `la section VORSCHÜSSE ne porte aucune ligne (${(tab && tab.leer) || "table vide"}) : aucun Vorschuss a couper, la demande vient du Mitarbeiter et l accord de la Geschäftsführung` };
    }
    if (tab.zeilen.some((z) => z.recht_hinweis)) {
      return { statut: "BLOCKED", lu,
        grund: `l ecran refuse la coupe et NOMME le droit : « ${tab.zeilen.find((z) => z.recht_hinweis).recht_hinweis} » (domaine lohn_abzuege, LohnabzuegeTab.jsx l.504-505)` };
    }

    const kleinste = (liste) => liste.slice().sort((a, b) => (zahl(a.betrag) || 0) - (zahl(b.betrag) || 0))[0] || null;

    // ---------- 1. LA PRECONDITION NE SE FABRIQUE PAS : ELLE SE NOMME ----------
    const ziel = kleinste(tab.zeilen.filter((z) => z.abziehbar));
    if (!ziel) {
      const mitStorno = tab.zeilen.filter((z) => z.storno_knoepfe > 0);
      return { statut: "BLOCKED", lu,
        grund: "aucune ligne « genehmigt » ne porte le bouton « ✂ am 15. abgezogen » (button.btn-prim.sm) :"
          + " la coupe du 15 n a pas d objet sur cet ecran."
          + (mitStorno.length
            ? ` ${mitStorno.length} coupe(s) deja ecrite(s) portent un bouton ↩, et cette recette N Y TOUCHE PAS :`
              + " reprendre une coupe du monde rouvrirait l engagement ET reporterait l echeance au 15 du mois SUIVANT"
              + " (antraege/repository.js, naechsteFaelligkeit), sans que l application permette de la remettre dans son"
              + " mois d origine (vorschussAbzugFehler ③) — deux mois de paie de la campagne changeraient d Auszahlung."
            : "")
          + " Precondition a fabriquer par le pupitre, et par une ancre qui CREE au lieu de defaire : un Antrag Vorschuss"
          + " du Mitarbeiter accorde par la Geschäftsführung — ancre gf-antrag-vorschuss (profil chefin)."
          + ` Etat lu : ${JSON.stringify(tab.zeilen.map((z) => ({ n: z.name, s: z.status_text, k: z.status_klasse })).slice(0, 8))}` };
    }

    // ---------- 2. LE GESTE : LA COUPE DU 15 ----------
    lu.ziel = { name: ziel.name, betrag: ziel.betrag, faellig: ziel.faellig, status_vorher: ziel.status_text, klasse_vorher: ziel.status_klasse };
    const marke = await toastMarke(page);
    // La ligne se re-localise par sa CLEF au moment du clic : son index a pu
    // bouger depuis la lecture (la table se retrie, l.238-241).
    const klick = await zeilenKlick(page, { sektion: "💸", key: vKey(ziel), wahl: "abziehen" });
    if (!klick.ok) return { statut: "FAIL", lu, grund: `le bouton « ✂ am 15. abgezogen » de « ${ziel.name} » etait relu et n a pas pu etre clique : ${klick.grund}` };

    // ON LIT LA QUESTION AVANT DE LA CONFIRMER. `frage()` NOMME l homme et le
    // montant qui va reellement partir (`${a.name} · ${euro(...)}`,
    // LohnabzuegeTab.jsx l.340) : c est la DERNIERE porte avant l irreversible.
    const boite = await frageBestaetigen(page, grundMarke("lohn-abzuege-vorschuss"), 10, (b) => {
      const txt = String((b && b.text) || "");
      if (!txt) return `la boite « Vom Lohn abziehen? » ne porte aucun texte : impossible de verifier qu elle vise « ${ziel.name} »`;
      if (!txt.includes(ziel.name)) return `la boite nomme « ${txt} » et non « ${ziel.name} » : le clic est tombe sur une AUTRE ligne (la table s est retriee) — on abandonne`;
      // Le montant ne se compare que s il EST un montant : la cellule rend
      // « — » quand la demande n en porte pas, et un tiret ne prouve rien.
      if (/\d/.test(String(ziel.betrag || "")) && !txt.includes(ziel.betrag)) {
        return `la boite vise « ${ziel.name} » mais porte « ${txt} » au lieu du montant lu « ${ziel.betrag} » — on abandonne`;
      }
      return null;
    });
    lu.frage = boite.boite;
    lu.frage_felder = boite.felder;
    if (!boite.boite) {
      return { statut: "FAIL", lu,
        grund: "couper un salaire n a ouvert AUCUNE boite « Vom Lohn abziehen? » : la regle (1) de le propriétaire du 04.09 (LohnabzuegeTab.jsx l.336-349) n est plus tenue" };
    }
    if (boite.abgebrochen) {
      return { statut: "FAIL", lu, grund: `${boite.grund} (rien n a ete ecrit : la boite a ete fermee par « Abbrechen »)` };
    }
    if (!boite.valide) return { statut: "FAIL", lu, grund: `la boite « Vom Lohn abziehen? » s est ouverte et n a pas pu etre confirmee : ${boite.grund}` };

    const relu = await abwartenOderRefus(page, (k) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")]
        .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "💸");
      if (!sec) return null;
      for (const tr of sec.querySelectorAll("table.tbl tbody tr")) {
        const td = [...tr.querySelectorAll("td")];
        if (`${n((td[0] || {}).innerText)}|${n((td[1] || {}).innerText)}|${n((td[2] || {}).innerText)}` !== k) continue;
        const chip = td[7] ? td[7].querySelector(".kf-chip") : null;
        const kl = chip ? String(chip.className) : "";
        // ③ : la pastille, jamais le bouton. « blau » = abgezogen.
        if (!/blau/.test(kl)) return null;
        const akt = td[8];
        return {
          status_text: n(chip.innerText),
          status_klasse: kl,
          storno_knoepfe: akt ? akt.querySelectorAll("button.btn-ghost.sm").length : 0,
          abgezogen_von: akt ? n((akt.querySelector("span.fns") || {}).innerText) : null,
        };
      }
      return null;
    }, vKey(ziel), 60, marke);

    lu.toasts = relu.toasts;
    if (!relu.ok) {
      lu.nachher = await vorschuesseLesen(page);
      return { statut: relu.refus ? "BLOCKED" : "FAIL", lu,
        grund: relu.refus ? `la porte a refuse la coupe : « ${relu.refus.text} » (mois de paie clos, plafond du mois, ou droit lohn_abzuege retire)`
          : `la ligne « ${ziel.name} » ne porte pas de pastille « ✂ abgezogen » (.kf-chip.blau) 60 s apres la confirmation` };
    }
    lu.relu = relu.wert;
    if (!relu.wert.storno_knoepfe) {
      return { statut: "FAIL", lu,
        grund: `la coupe de « ${ziel.name} » est relue mais aucun bouton ↩ n est apparu : l argent est parti sans chemin de retour (LohnabzuegeTab.jsx l.561-579)` };
    }
    await schreibungenAbwarten(page, 30);
    lu.ende = await vorschuesseLesen(page);
    zustand.vorschuss = { key: vKey(ziel), name: ziel.name, betrag: ziel.betrag };
    lu.weltaenderung = `la coupe du 15 de « ${ziel.name} » (${ziel.betrag}) a ete POSEE par ce lauf sur un Vorschuss trouve « genehmigt ».`
      + " Elle est reprise par l ancre lohn-abzuege-vorschuss-storno, qui ne touche QUE cette coupe-la ;"
      + " si cette ancre n est pas jouee dans le MEME lancement, la coupe reste sur la paie et le pupitre doit la reprendre a la main.";
    return { statut: "PASS", lu };
  },

  // ============================================================
  //  S75 · Abzüge › reprendre une coupe de Vorschuss (abzugStornieren).
  //
  //  ELLE NE VISE QUE LA COUPE QUE L ANCRE PRECEDENTE A POSEE DANS CE MEME
  //  LANCEMENT. Il n y a PLUS de repli « a defaut, la plus petite coupe
  //  ecrite » : `zustand` ne survit pas au lauf, et des que
  //  `lohn-abzuege-vorschuss` rendait BLOCKED — ou que cette ancre etait jouee
  //  seule — ce repli annulait la coupe d un Mitarbeiter de la campagne et
  //  reportait son echeance au mois suivant, sans retour possible. Sans coupe
  //  propre, la reponse honnete est BLOCKED.
  //
  //  LA PREUVE TIENT EN TROIS FAITS RELUS : un bouton ↩ de MOINS dans la
  //  cellule, une ligne ↩ de PLUS dans les `span.fns` (`abzugStornos`, l.580)
  //  — un SPAN, pas un BUTTON — et le statut qui rouvre l engagement (la
  //  pastille quitte le `blau` de « abgezogen »).
  // ============================================================
  "lohn-abzuege-vorschuss-storno": async (page, o) => {
    const nav = await zumLohn(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu: { nav }, grund: nav.grund };
    const seg = await segWaehlen(page, SEG.abzuege);
    if (!seg.ok) return { statut: "BLOCKED", lu: { nav, seg }, grund: `onglet Abzüge non atteint : ${seg.grund}` };
    await abwarten(page, () => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      return [...document.querySelectorAll("section.sec")]
        .some((s) => n((s.querySelector(".sec-n") || {}).innerText) === "💸") ? { da: true } : null;
    }, null, 30);
    const tab = await vorschuesseLesen(page);
    const lu = { nav: nav.wie, onglet: seg.titel, anfang: tab };
    if (!tab || !tab.zeilen.length) {
      return { statut: "BLOCKED", lu, grund: "la section « 💸 VORSCHÜSSE » ne rend aucune ligne : aucune coupe a reprendre" };
    }
    const mitStorno = tab.zeilen.filter((z) => z.storno_knoepfe > 0);
    if (!mitStorno.length) {
      return { statut: "BLOCKED", lu,
        grund: "aucune ligne ne porte de bouton ↩ : aucune coupe de Vorschuss n est ecrite dans ce registre."
          + (tab.zeilen.some((z) => z.recht_hinweis)
            ? ` L ecran nomme le droit qui manque : « ${tab.zeilen.find((z) => z.recht_hinweis).recht_hinweis} ».`
            : " Precondition : jouer d abord l ancre lohn-abzuege-vorschuss (la coupe du 15).") };
    }
    // ON NE REPREND QUE CE QUE CE LAUF A POSE. Le repli d avant (« a defaut,
    // la plus petite coupe ecrite ») prenait une coupe DU MONDE des que
    // `zustand.vorschuss` etait null — ce qui est le cas nominal : module
    // charge une fois par lancement, ancre jouee seule, ou ancre precedente
    // BLOCKED. La coupe d un Mitarbeiter de la campagne etait alors annulee et
    // son echeance reportee au mois suivant, sans retour possible.
    if (!zustand.vorschuss) {
      return { statut: "BLOCKED", lu,
        grund: "aucune coupe de Vorschuss n a ete posee par CE lauf, et cette recette ne reprend pas une coupe trouvee dans le monde :"
          + " `abzugStornieren` retire la ligne de `abzuege`, rouvre le statut et REPORTE L ECHEANCE AU 15 SUIVANT, sans que l application"
          + " permette de la remettre dans son mois d origine (vorschussAbzugFehler ③) — le mois de paie qui la porte changerait."
          + ` Precondition : jouer lohn-abzuege-vorschuss dans le MEME lancement. ${mitStorno.length} ligne(s) portent un bouton ↩ et ne sont pas touchees.` };
    }
    const ziel = mitStorno.find((z) => vKey(z) === zustand.vorschuss.key);
    if (!ziel) {
      return { statut: "FAIL", lu,
        grund: `la coupe posee par ce lauf (« ${zustand.vorschuss.name} », ${zustand.vorschuss.betrag}) ne porte plus de bouton ↩ dans la table :`
          + ` clef cherchee « ${zustand.vorschuss.key} », clefs lues ${JSON.stringify(mitStorno.map((z) => vKey(z)).slice(0, 8))}` };
    }
    lu.ziel = { name: ziel.name, betrag: ziel.betrag, status_vorher: ziel.status_text,
      klasse_vorher: ziel.status_klasse, storno_knoepfe_vorher: ziel.storno_knoepfe,
      storno_zeilen_vorher: ziel.storno_zeilen, eigene_coupe: true };

    const auf = await zeilenKlick(page, { sektion: "💸", key: vKey(ziel), wahl: "storno-oeffnen" });
    if (!auf.ok) return { statut: "FAIL", lu, grund: `le bouton ↩ de « ${ziel.name} » etait relu et n a pas pu etre clique : ${auf.grund}` };
    const feldDa = await abwarten(page, (k) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")]
        .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "💸");
      if (!sec) return null;
      for (const tr of sec.querySelectorAll("table.tbl tbody tr")) {
        const td = [...tr.querySelectorAll("td")];
        if (`${n((td[0] || {}).innerText)}|${n((td[1] || {}).innerText)}|${n((td[2] || {}).innerText)}` !== k) continue;
        return tr.querySelector("textarea.inp.ta") ? { da: true } : null;
      }
      return null;
    }, vKey(ziel), 12);
    if (!feldDa) {
      return { statut: "FAIL", lu,
        grund: "le bouton ↩ a ete clique et aucun champ « Grund (Pflicht) » (textarea.inp.ta) ne s est ouvert dans la ligne en 12 s" };
    }
    // Le bouton de validation reste FERME tant que le motif est vide : on le
    // mesure avant de remplir, c est la preuve du « motif obligatoire ».
    lu.ohne_grund = await page.evaluate((k) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")]
        .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "💸");
      if (!sec) return null;
      for (const tr of sec.querySelectorAll("table.tbl tbody tr")) {
        const td = [...tr.querySelectorAll("td")];
        if (`${n((td[0] || {}).innerText)}|${n((td[1] || {}).innerText)}|${n((td[2] || {}).innerText)}` !== k) continue;
        const t = tr.querySelector("textarea.inp.ta");
        const box = t ? (t.closest("span") || tr) : null;
        const b = box ? box.querySelector("button.btn-ghost.sm") : null;
        return b ? { zu: !!b.disabled, titel: b.getAttribute("title") || null } : null;
      }
      return null;
    }, vKey(ziel));
    // LE RETOUR DE LA FRAPPE SE TESTE. Quand la table s est retriee entre
    // l ouverture du formulaire et la frappe, rien n est ecrit : le bouton
    // reste ferme sur « Grund ist Pflicht » et la recette rapportait « le
    // bouton n a pas pu etre clique » — un rouge qui accuse l ecran alors que
    // c est la sonde qui n avait pas ecrit.
    const geschrieben = await zeilenGrund(page, { sektion: "💸", key: vKey(ziel), grund: GRUND });
    lu.grund_geschrieben = geschrieben;
    if (!geschrieben.ok || !String(geschrieben.gelesen || "").trim()) {
      return { statut: "FAIL", lu,
        grund: `le champ « Grund (Pflicht) » de la ligne « ${ziel.name} » n a pas pu etre rempli : ${geschrieben.grund || "le champ est reste vide apres la frappe"}`
          + " — la ligne a change de place entre l ouverture du formulaire et la frappe ; ce n est PAS un refus de l ecran" };
    }
    await warten(400);
    const marke = await toastMarke(page);
    const senden = await zeilenKlick(page, { sektion: "💸", key: vKey(ziel), wahl: "formular-ok" });
    if (!senden.ok) return { statut: "FAIL", lu, grund: `le bouton « Zurücknehmen » n a pas pu etre clique : ${senden.grund}` };

    const relu = await abwartenOderRefus(page, ({ k, vorher }) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")]
        .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "💸");
      if (!sec) return null;
      for (const tr of sec.querySelectorAll("table.tbl tbody tr")) {
        const td = [...tr.querySelectorAll("td")];
        if (`${n((td[0] || {}).innerText)}|${n((td[1] || {}).innerText)}|${n((td[2] || {}).innerText)}` !== k) continue;
        const akt = td[8];
        if (!akt) return null;
        const knoepfe = akt.querySelectorAll("button.btn-ghost.sm").length;
        // LA TRACE EST UN SPAN, LE BOUTON EN EST UN AUTRE : les deux portent
        // « ↩ ». On ne lit que les SPANS (abzugStornos, l.580-582).
        const spuren = [...akt.querySelectorAll("span.fns")].map((x) => n(x.innerText)).filter((x) => x.startsWith("↩"));
        if (knoepfe >= vorher || !spuren.length) return null;
        const chip = td[7] ? td[7].querySelector(".kf-chip") : null;
        return {
          storno_knoepfe: knoepfe, storno_zeilen: spuren,
          status_text: chip ? n(chip.innerText) : null,
          status_klasse: chip ? String(chip.className) : null,
          faellig: n((td[4] || {}).innerText),
        };
      }
      return null;
    }, { k: vKey(ziel), vorher: ziel.storno_knoepfe }, 60, marke);

    lu.toasts = relu.toasts;
    if (!relu.ok) {
      lu.nachher = await vorschuesseLesen(page);
      return { statut: relu.refus ? "BLOCKED" : "FAIL", lu,
        grund: relu.refus ? `la porte a refuse la reprise : « ${relu.refus.text} » (mois de la coupe clos, motif manquant, ou droit lohn_abzuege retire)`
          : `la ligne « ${ziel.name} » porte toujours ${ziel.storno_knoepfe} bouton(s) ↩ et aucune trace « ↩ … » en span.fns 60 s apres « Zurücknehmen »` };
    }
    lu.relu = relu.wert;
    if (/blau/.test(String(relu.wert.status_klasse || ""))) {
      return { statut: "FAIL", lu,
        grund: `la coupe de « ${ziel.name} » a ete reprise et la pastille reste « ✂ abgezogen » (${relu.wert.status_klasse}) : l engagement ne s est pas rouvert (repository.js l.1012 doit rendre le statut a « genehmigt »)` };
    }
    await schreibungenAbwarten(page, 30);
    lu.ende = await vorschuesseLesen(page);
    zustand.vorschuss = null;
    // L echeance repart au 15 SUIVANT — c est la fiche qui le dit, et c est
    // la raison pour laquelle cette recette ne reprend jamais qu une coupe
    // qu elle a posee elle-meme dans le meme lancement.
    lu.weltaenderung = `la coupe posee par ce lauf sur « ${ziel.name} » (${ziel.betrag}) a ete reprise : l engagement redevient « genehmigt »`
      + ` et l echeance passe au 15 suivant (relu : « ${relu.wert.faellig} »). Aucune coupe trouvee dans le monde n a ete touchee.`;
    return { statut: "PASS", lu };
  },

  // ============================================================
  //  S76 · Abzüge › décider une retenue carburant (bestätigen / ablehnen).
  //
  //  Ce n est pas le domaine du Kraftstoff de trancher : il PROPOSE. La
  //  fiche demande donc une proposition au statut « vorgeschlagen ». Le
  //  profil Lohn ne peut PAS en fabriquer une (⑦ de l en-tete) : sans
  //  proposition, la reponse honnete est BLOCKED, et elle NOMME l ancre qui
  //  la fabrique.
  //
  //  UN SEUL CHEMIN EST JOUE : LA CONFIRMATION. Le refus n en est pas un
  //  second — c est un CUL-DE-SAC. La fiche le dit (« une proposition deja
  //  tranchee refuse une seconde decision : Lohnabzug bereits bearbeitet ») et
  //  le depot le confirme : `lohnabzugBestaetigen` exige `vorgeschlagen`
  //  (kraftstoff/repository.js l.1475) et `lohnabzugStornieren` n accepte que
  //  `bestaetigt` (l.1585). Une proposition du Kraftstoff-Manager refusee ici
  //  ne peut donc plus etre ni confirmee ni reprise, la dette carburant de
  //  l homme reste ouverte POUR TOUJOURS, sa ligne 2000 disparait du mois, et
  //  le profil Lohn ne peut pas en refabriquer une. L ancienne version savait
  //  le danger — elle l ecrivait — et le commettait des qu il y avait deux
  //  propositions. Elle ne le commet plus : le chemin du refus reste BLOCKED,
  //  nomme dans `lu.ablehnen`, jusqu a ce qu une proposition fabriquee par le
  //  lauf lui-meme (ancre kraftstoff-lohnabzug-vorschlagen) lui soit offerte.
  //
  //  LA CONFIRMATION, ELLE, EST LE SEUL GESTE QUE `lohnabzugStornieren` SAIT
  //  DEFAIRE : la pastille passe de `amber` a `gruen`, et l ancre suivante
  //  repose la dette. Ce qui ne revient pas, et qui est dit : la proposition
  //  finit `storniert`, jamais de nouveau `vorgeschlagen`.
  // ============================================================
  "lohn-abzuege-kraftstoff-decide": async (page, o) => {
    const nav = await zumLohn(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu: { nav }, grund: nav.grund };
    const seg = await segWaehlen(page, SEG.abzuege);
    if (!seg.ok) return { statut: "BLOCKED", lu: { nav, seg }, grund: `onglet Abzüge non atteint : ${seg.grund}` };
    const da = await abwarten(page, () => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")]
        .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "💶");
      return sec && !sec.querySelector(".skel-karte") ? { da: true } : null;
    }, null, 30);
    if (!da) {
      return { statut: "BLOCKED", lu: { nav, seg },
        grund: "la section « 💶 KRAFTSTOFF-ABZÜGE » ne se rend pas (ou reste en squelette .skel-karte) apres 30 s" };
    }
    const tab = await ksAbzuegeLesen(page);
    const lu = { nav: nav.wie, onglet: seg.titel, anfang: tab, entscheidungen: [] };
    if (!tab || !tab.zeilen.length) {
      return { statut: "BLOCKED", lu,
        grund: `la section KRAFTSTOFF-ABZÜGE ne porte aucune ligne (${(tab && tab.leer) || "liste vide"}) :`
          + " aucune retenue a decider. Precondition hors de portee du profil Lohn — le Leitstand du Kraftstoff ne se monte que pour master/chefin/kraftstoff (App.jsx l.9645)."
          + " A jouer d abord : l ancre kraftstoff-lohnabzug-vorschlagen (BE-PLAN, page 126, profil kraftstoff)." };
    }
    const offen = tab.zeilen.filter((z) => /amber/.test(String(z.status_klasse || "")));
    if (!offen.length) {
      return { statut: "BLOCKED", lu,
        grund: `les ${tab.zeilen.length} retenue(s) de la section sont deja tranchees (pastilles : ${tab.zeilen.map((z) => z.status_klasse).join(", ")}) :`
          + " aucune proposition « vorgeschlagen » a decider. A jouer d abord : kraftstoff-lohnabzug-vorschlagen (BE-PLAN p126, profil kraftstoff)." };
    }
    if (offen.some((z) => z.recht_hinweis)) {
      return { statut: "BLOCKED", lu,
        grund: `l ecran refuse la decision et NOMME le droit : « ${offen.find((z) => z.recht_hinweis).recht_hinweis} » (domaine lohn_abzuege, LohnabzuegeTab.jsx l.149-151)` };
    }

    // ---------- A. CONFIRMER — LE SEUL CHEMIN QUE LA RECETTE JOUE ----------
    const ja = offen[0];
    lu.entscheidungen.push({ geste: "lohnabzugBestaetigen", ziel: { name: ja.name, betrag: ja.betrag, monat: ja.monat, grund: ja.grund }, key: ksKey(ja) });
    const marke = await toastMarke(page);
    const klick = await zeilenKlick(page, { sektion: "💶", key: ksKey(ja), wahl: "abziehen" });
    if (!klick.ok) return { statut: "FAIL", lu, grund: `le bouton « 💶 Abzug bestätigen » de « ${ja.name} » n a pas pu etre clique : ${klick.grund}` };
    // La boite NOMME l homme, le montant et le motif (LohnabzuegeTab.jsx
    // l.84) : on le verifie AVANT de confirmer, jamais apres.
    const boite = await frageBestaetigen(page, grundMarke("lohn-abzuege-kraftstoff-decide"), 10, (b) => {
      const txt = String((b && b.text) || "");
      if (!txt) return `la boite « Abzug vom Lohn bestätigen? » ne porte aucun texte : impossible de verifier qu elle vise « ${ja.name} »`;
      if (!txt.includes(ja.name)) return `la boite nomme « ${txt} » et non « ${ja.name} » : le clic est tombe sur une AUTRE ligne — on abandonne`;
      return null;
    });
    lu.entscheidungen[0].frage = boite.boite;
    lu.entscheidungen[0].frage_felder = boite.felder;
    if (!boite.boite) {
      return { statut: "FAIL", lu,
        grund: "confirmer une retenue sur salaire n a ouvert AUCUNE boite « Abzug vom Lohn bestätigen? » : la regle (1) du 04.09 (LohnabzuegeTab.jsx l.81-88) n est plus tenue" };
    }
    if (boite.abgebrochen) return { statut: "FAIL", lu, grund: `${boite.grund} (rien n a ete ecrit)` };
    if (!boite.valide) return { statut: "FAIL", lu, grund: `la boite « Abzug vom Lohn bestätigen? » n a pas pu etre confirmee : ${boite.grund}` };

    // ⑨ — la clef ne porte PAS le montant : `lohnabzugBestaetigen` le plafonne
    // au disponible reel, et une clef qui le portait ne retrouvait plus la
    // ligne des que le plafond mordait (60 s d attente, FAIL « pas de pastille
    // verte », et `lu.nachher` qui montrait la ligne VERTE juste a cote).
    const gruen = await ksZeileAbwarten(page, { key: ksKey(ja), klasse: "gruen" }, 60, marke);
    lu.toasts = gruen.toasts;
    if (!gruen.ok) {
      lu.nachher = await ksAbzuegeLesen(page);
      return { statut: gruen.refus ? "BLOCKED" : "FAIL", lu,
        grund: gruen.refus ? `la porte a refuse la confirmation : « ${gruen.refus.text} » (mois de paie clos — kraftstoff#monatsTor — ou dette deja soldee)`
          : `la retenue de « ${ja.name} » ne porte pas de pastille verte (.kf-chip.gruen) 60 s apres la confirmation` };
    }
    lu.entscheidungen[0].relu = gruen.wert;
    // Le plafond, quand il a mordu : l ecran l ecrit (« gekürzt von … »).
    if (gruen.wert.betrag && gruen.wert.betrag !== ja.betrag) {
      lu.entscheidungen[0].gekuerzt = `propose ${ja.betrag}, retenu ${gruen.wert.betrag} : le plafond du disponible reel a mordu (kraftstoff/repository.js l.1484)`;
    }
    zustand.ksAbzug = { key: ksKey(ja), name: ja.name, betrag: gruen.wert.betrag || ja.betrag, monat: ja.monat };

    // ---------- B. LE REFUS NE SE JOUE PAS SUR UNE PROPOSITION TROUVEE ----------
    // `lohnabzugAblehnen` est irreversible : ni `bestaetigen` (qui exige
    // `vorgeschlagen`) ni `stornieren` (qui exige `bestaetigt`) n acceptent
    // ensuite le statut `abgelehnt`. Refuser une proposition du monde laisserait
    // la dette carburant de l homme ouverte pour toujours et ferait disparaitre
    // sa ligne 2000 — et le profil Lohn ne peut pas en refabriquer une.
    lu.ablehnen = {
      statut: "BLOCKED",
      offene_vorschlaege: offen.length,
      grund: "le chemin du REFUS (lohnabzugAblehnen) n est PAS joue : il est irreversible, et cette recette ne refuse pas une proposition"
        + " qu elle n a pas fabriquee (kraftstoff/repository.js l.1475 et l.1585 : ni bestaetigen ni stornieren n acceptent le statut « abgelehnt »)."
        + " Precondition pour l exercer : une proposition fabriquee par le lauf lui-meme — ancre kraftstoff-lohnabzug-vorschlagen"
        + " (BE-PLAN p126, profil kraftstoff), a jouer avant celle-ci.",
    };

    await schreibungenAbwarten(page, 30);
    lu.ende = await ksAbzuegeLesen(page);
    lu.weltaenderung = `la retenue de « ${ja.name} » (${gruen.wert.betrag || ja.betrag}, ${ja.monat}) a ete CONFIRMEE :`
      + " son compte carburant est remis a zero et la ligne 2000 entre dans le Lohn-Monat."
      + " L ancre lohn-abzuege-kraftstoff-storno la reprend (contre-ecriture, la dette redevient ouverte) ;"
      + " la proposition finit alors « storniert » et non de nouveau « vorgeschlagen » — c est la cicatrice que ce lot laisse,"
      + " et le Kraftstoff-Manager doit reproposer s il veut la retenue.";
    return { statut: "PASS", lu };
  },

  // ============================================================
  //  S76 · Abzüge › reprendre une retenue carburant confirmée.
  //
  //  ELLE NE VISE QUE LA RETENUE QUE L ANCRE PRECEDENTE A CONFIRMEE DANS CE
  //  MEME LANCEMENT. Le repli « a defaut, la plus petite retenue bestaetigt »
  //  est supprime : des que `lohn-abzuege-kraftstoff-decide` rendait BLOCKED —
  //  et c est le cas NOMINAL, le profil Lohn ne pouvant pas fabriquer de
  //  proposition (⑦) — il stornait une retenue du monde. Elle ne pouvait pas
  //  etre reposee (reproposer exige le profil kraftstoff) : la ligne 2000
  //  sortait du Lohn-Monat de la campagne et la dette carburant redevenait
  //  ouverte, sans retour. Sans retenue propre, la reponse honnete est BLOCKED.
  //
  //  LA PREUVE : la pastille passe au `blau` de STATUS_CHIP.storniert
  //  (l.49) et la ligne porte son motif dans un `.kf-bew-n` (l.179-180).
  //  Le bouton ↩ disparait — mais c est la PASTILLE qui tranche.
  // ============================================================
  "lohn-abzuege-kraftstoff-storno": async (page, o) => {
    const nav = await zumLohn(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu: { nav }, grund: nav.grund };
    const seg = await segWaehlen(page, SEG.abzuege);
    if (!seg.ok) return { statut: "BLOCKED", lu: { nav, seg }, grund: `onglet Abzüge non atteint : ${seg.grund}` };
    const da = await abwarten(page, () => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")]
        .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "💶");
      return sec && !sec.querySelector(".skel-karte") ? { da: true } : null;
    }, null, 30);
    if (!da) return { statut: "BLOCKED", lu: { nav, seg }, grund: "la section « 💶 KRAFTSTOFF-ABZÜGE » ne se rend pas apres 30 s" };

    const tab = await ksAbzuegeLesen(page);
    const lu = { nav: nav.wie, onglet: seg.titel, anfang: tab };
    const bestaetigt = (tab.zeilen || []).filter((z) => /gruen/.test(String(z.status_klasse || "")) && z.ghost_knoepfe > 0);
    if (!bestaetigt.length) {
      const ohneKnopf = (tab.zeilen || []).filter((z) => /gruen/.test(String(z.status_klasse || "")));
      return { statut: "BLOCKED", lu,
        grund: ohneKnopf.length
          ? `les ${ohneKnopf.length} retenue(s) confirmee(s) ne portent AUCUN bouton « ↩ Entscheidung zurücknehmen » : darfZurueck est faux pour ce compte (domaine « abschluss », LohnabzuegeTab.jsx l.205 et l.163)`
          : `aucune retenue au statut « bestaetigt » dans la section (pastilles lues : ${(tab.zeilen || []).map((z) => z.status_klasse).join(", ") || "aucune ligne"}) :`
            + " la reprise n a pas d objet. Precondition : jouer d abord lohn-abzuege-kraftstoff-decide (qui a lui-meme besoin d une proposition du Kraftstoff-Manager)." };
    }
    // ON NE REPREND QUE CE QUE CE LAUF A CONFIRME.
    if (!zustand.ksAbzug) {
      return { statut: "BLOCKED", lu,
        grund: `${bestaetigt.length} retenue(s) confirmee(s) portent un bouton « ↩ Entscheidung zurücknehmen » et cette recette N Y TOUCHE PAS :`
          + " aucune retenue n a ete confirmee par CE lauf. Reprendre une retenue du monde ferait sortir sa ligne 2000 du Lohn-Monat"
          + " de la campagne et rouvrirait la dette carburant, sans que le profil Lohn puisse la reposer (reproposer exige le profil kraftstoff)."
          + " Precondition : jouer lohn-abzuege-kraftstoff-decide dans le MEME lancement, qui a lui-meme besoin d une proposition"
          + " « vorgeschlagen » (ancre kraftstoff-lohnabzug-vorschlagen, BE-PLAN p126)." };
    }
    const ziel = bestaetigt.find((z) => ksKey(z) === zustand.ksAbzug.key);
    if (!ziel) {
      return { statut: "FAIL", lu,
        grund: `la retenue confirmee par ce lauf (« ${zustand.ksAbzug.name} », ${zustand.ksAbzug.monat}) ne se retrouve plus parmi les lignes reprenables :`
          + ` clef cherchee « ${zustand.ksAbzug.key} », clefs lues ${JSON.stringify(bestaetigt.map((z) => ksKey(z)).slice(0, 6))}` };
    }
    lu.ziel = { name: ziel.name, betrag: ziel.betrag, monat: ziel.monat,
      status_vorher: ziel.status_text, klasse_vorher: ziel.status_klasse,
      eigene_entscheidung: true };

    const auf = await zeilenKlick(page, { sektion: "💶", key: ksKey(ziel), wahl: "storno-oeffnen" });
    if (!auf.ok) return { statut: "FAIL", lu, grund: `le bouton « ↩ Entscheidung zurücknehmen » de « ${ziel.name} » n a pas pu etre clique : ${auf.grund}` };
    const feldDa = await abwarten(page, (k) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")]
        .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "💶");
      if (!sec) return null;
      for (const z of sec.querySelectorAll(".kf-saldozeile")) {
        const fns = [...z.querySelectorAll("span.fns")].map((x) => n(x.innerText));
        const sp = [...z.querySelectorAll(".kf-bew-d")].map((x) => n(x.innerText).slice(0, 160));
        const cle = [n((z.querySelector(".kf-saldozeile-n") || {}).innerText), fns[0] || "", fns[1] || "", sp[0] || ""].join("|");
        if (cle !== k) continue;
        return z.querySelector(".kf-beleg-row textarea.inp.ta") ? { da: true } : null;
      }
      return null;
    }, ksKey(ziel), 12);
    if (!feldDa) {
      return { statut: "FAIL", lu,
        grund: "le bouton ↩ a ete clique et aucun champ « Grund (Pflicht) » ne s est ouvert dans la ligne en 12 s (LohnabzuegeTab.jsx l.167-178)" };
    }
    lu.ohne_grund = await page.evaluate((k) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")]
        .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "💶");
      if (!sec) return null;
      for (const z of sec.querySelectorAll(".kf-saldozeile")) {
        const fns = [...z.querySelectorAll("span.fns")].map((x) => n(x.innerText));
        const sp = [...z.querySelectorAll(".kf-bew-d")].map((x) => n(x.innerText).slice(0, 160));
        const cle = [n((z.querySelector(".kf-saldozeile-n") || {}).innerText), fns[0] || "", fns[1] || "", sp[0] || ""].join("|");
        if (cle !== k) continue;
        const b = z.querySelector(".kf-beleg-row button.btn-ghost.sm");
        return b ? { zu: !!b.disabled, titel: b.getAttribute("title") || null } : null;
      }
      return null;
    }, ksKey(ziel));
    const geschrieben = await zeilenGrund(page, { sektion: "💶", key: ksKey(ziel), grund: GRUND });
    lu.grund_geschrieben = geschrieben;
    if (!geschrieben.ok || !String(geschrieben.gelesen || "").trim()) {
      return { statut: "FAIL", lu,
        grund: `le champ « Grund (Pflicht) » de la ligne « ${ziel.name} » n a pas pu etre rempli : ${geschrieben.grund || "le champ est reste vide apres la frappe"}`
          + " — ce n est PAS un refus de l ecran, c est la sonde qui n a pas ecrit" };
    }
    await warten(400);
    const marke = await toastMarke(page);
    const senden = await zeilenKlick(page, { sektion: "💶", key: ksKey(ziel), wahl: "formular-ok" });
    if (!senden.ok) return { statut: "FAIL", lu, grund: `le bouton « Zurücknehmen » n a pas pu etre clique : ${senden.grund}` };

    const relu = await ksZeileAbwarten(page, { key: ksKey(ziel), klasse: "blau" }, 60, marke);
    lu.toasts = relu.toasts;
    if (!relu.ok) {
      lu.nachher = await ksAbzuegeLesen(page);
      return { statut: relu.refus ? "BLOCKED" : "FAIL", lu,
        grund: relu.refus ? `la porte a refuse la reprise : « ${relu.refus.text} » (mois de la retenue clos, motif manquant, ou droit lohn_abzuege retire)`
          : `la retenue de « ${ziel.name} » ne porte pas la pastille « ↩ Zurückgenommen » (.kf-chip.blau) 60 s apres « Zurücknehmen »` };
    }
    lu.relu = relu.wert;
    if (!relu.wert.notizen.some((x) => x.includes("↩"))) {
      lu.warnung = "la pastille est bien passee a « zurückgenommen » et la ligne ne rend pas le motif (.kf-bew-n avec ↩, LohnabzuegeTab.jsx l.179-180)";
    }
    await schreibungenAbwarten(page, 30);
    lu.ende = await ksAbzuegeLesen(page);
    zustand.ksAbzug = null;
    lu.weltaenderung = `la retenue confirmee par ce lauf sur « ${ziel.name} » (${ziel.betrag}) a ete reprise : la contre-ecriture`
      + " (lohnabzug_storno) retablit exactement la dette d origine et la ligne 2000 sort du Lohn-Monat."
      + " La proposition reste au statut « storniert » — elle ne redevient pas « vorgeschlagen » :"
      + " pour la reposer, ancre kraftstoff-lohnabzug-vorschlagen (profil kraftstoff), puis lohn-abzuege-kraftstoff-decide.";
    return { statut: "PASS", lu };
  },

  // ============================================================
  //  S76 · Monatsabschluss › fermer le mois (photo).
  //
  //  24.09.2026 — CONTRE-VERIFICATION DU TOUR 4 : CETTE ANCRE NE FERME PLUS
  //  AUCUN MOIS POUR DE VRAI, ET C EST TRANCHE.
  //
  //  CE QUI S EST PASSE AU TOUR 4. Cette ancre a ferme 2026-10 (le mois de
  //  l HORLOGE), sa propre reouverture a echoue — la recette mesurait le
  //  bouton « Öffnen » 500 ms apres la frappe du motif, alors qu il reste
  //  `disabled={busy}` pendant TOUTE la duree de l ECRITURE de la clôture qui
  //  venait d avoir lieu (magasin serialise par clef, sous le balayage) —, et
  //  le mois est RESTE CLOS pour le reste du lauf : material a joue derriere
  //  ce verrou. `abschlussOeffnenSpielen` attend desormais que le bouton
  //  s ALLUME (jusqu a 240 s) au lieu de deviner un delai fixe — mais une
  //  seconde faute, plus grave, restait entiere, et elle n est pas affaire de
  //  delai :
  //
  //  FERMER UN MOIS N EST PAS REVERSIBLE, MEME QUAND LA REOUVERTURE REUSSIT.
  //  `abschluss/repository.js#schliessen` appelle TOUJOURS
  //  `dokumentationRepository.monatArchivieren({ monat, akteur, drole })` :
  //  la clôture produit et archive « endgueltig » le livre du mois de CHAQUE
  //  Abteilung, avec un numero et une version au registre, et sonne deux
  //  cloches deterministes (`dispo:chefin`, `dispo:lohn`). `oeffnen`
  //  (repository.js l.302-391) NE DESARCHIVE RIEN : il pose un point de
  //  restauration, GARDE la photo, et ramene le seul STATUT a « offen » — la
  //  Dokumentation, elle, reste archivee. Fermer PUIS rouvrir n est donc pas
  //  un retour a l etat trouve : c est une ecriture NEUVE et irreversible sur
  //  un objet de la CAMPAGNE (2026-10 est le mois de l HORLOGE, ecrit par la
  //  campagne jusqu au 07.10) — exactement ce que la regle absolue interdit.
  //  Le lot gf a tranche la MEME question le 23.09 pour
  //  `chefin-monat-schliessen` (gf-3.mjs, chercher « ON NE ROUVRE JAMAIS UN
  //  MOIS CLOS DU MONDE ») : deux mesures pour la meme question dans deux
  //  lots seraient une de trop.
  //
  //  CE QUE CETTE ANCRE FAIT DESORMAIS. Elle MESURE toujours la barre des
  //  mois et dit, mois par mois, lequel serait « bereit » — c est la fiche du
  //  document. Mais elle NE CLIQUE PLUS « 🔒 Monat schließen », meme quand un
  //  mois pret existe : (a) CE QUE LE « REFAIRE » ECRIRAIT DE NEUF, c est cet
  //  archivage irreversible et les deux cloches ; (b) PRECONDITION QUI
  //  RENDRAIT LE GESTE JOUABLE : un mois marque par CE lot dans un texte
  //  VISIBLE de l ecran — elle n est pas atteignable, la boite de clôture ne
  //  demande QUE le mot « SCHLIESSEN » (`wort: "SCHLIESSEN"`,
  //  MonatsAbschluss.jsx l.171-186), aucun motif, et la clôture n ecrit donc
  //  NULLE PART le nom du lot qui l a posee ; (c) QUI POSERAIT CETTE
  //  PRECONDITION : personne aujourd hui — il faudrait que la clôture accepte
  //  un motif (comme la reouverture l exige deja), ou qu un mois de rebut,
  //  sans consequence sur la campagne, soit designe. La decision appartient a
  //  le propriétaire (docs/AUTOPILOT/VT2609/BE-BEFUNDE/offene-anker.json).
  //
  //  ET SI LE MOIS DE L HORLOGE EST TROUVE DEJA CLOS (une cloture posee par
  //  une recette — la campagne, elle, n arrete jamais le mois courant), cette
  //  ancre le REPARE : elle le rouvre (ce geste-la ne detruit rien : il ajoute
  //  un point de restauration et garde la photo), SANS s en attribuer un
  //  PASS — reparer n est pas prouver la fonction « fermer ».
  // ============================================================
  "lohn-abschluss-schliessen": async (page, o) => {
    const nav = await zumLohn(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu: { nav }, grund: nav.grund };
    const seg = await segWaehlen(page, SEG.monat);
    if (!seg.ok) return { statut: "BLOCKED", lu: { nav, seg }, grund: `onglet Lohn-Monat non atteint : ${seg.grund}` };
    await abwarten(page, () => (document.querySelector(".mp .mp-l") ? { da: true } : null), null, 30);

    const monate = await monateScannen(page);
    const lu = { nav: nav.wie, onglet: seg.titel, monate };
    if (!monate.length) {
      return { statut: "BLOCKED", lu, grund: "la barre des mois (.mp) du Lohn-Monat ne rend aucun mois : l ecran n offre pas de clôture" };
    }

    // ---------- 0. LA REPARATION D ABORD : le mois de l HORLOGE trouve clos. ----------
    // Meme geste, meme raison que chez `lohn-abschluss-erzwungen` : les deux
    // savent reparer pour que le monde soit rendu meme si le conducteur ne
    // joue qu une des deux ancres.
    const horloge = monate.find((m) => m.monat === ZIEL_MONAT);
    if (horloge && horloge.panel && horloge.panel.geschlossen) {
      const gestelltR = await monatStellen(page, ZIEL_MONAT);
      lu.reparatur_monat_gestellt = gestelltR;
      if (gestelltR.ok) {
        const auf = await abschlussOeffnenSpielen(page, ZIEL_MONAT,
          `${GRUND} — Monat ${ZIEL_MONAT} war geschlossen vorgefunden (nicht von dieser Funktion) und wird repariert, die Kampagne schreibt noch hinein`,
          "lohn-abschluss-schliessen · Reparatur");
        lu.reparatur = { versucht: true, ok: auf.ok, grund: auf.ok ? null : auf.grund, schritte: auf.schritte };
      } else {
        lu.reparatur = { versucht: false, grund: `le mois ${ZIEL_MONAT} a ete lu clos au balayage et n a pas pu etre rappele a l ecran : ${gestelltR.grund}` };
      }
    }

    const kandidaten = monate.filter((m) => m.panel && !m.panel.geschlossen && m.panel.bereit);
    if (kandidaten.length) {
      return { statut: "BLOCKED", lu,
        grund: `${kandidaten.length} mois offre(nt) « 🔒 Monat schließen » (${kandidaten.map((m) => m.monat).join(", ")}), ET AUCUN N EST TOUCHE. `
          + "(a) CE QUE LE « REFAIRE » ECRIRAIT DE NEUF : `abschluss/repository.js#schliessen` archive « endgueltig » le livre du mois de CHAQUE Abteilung (`dokumentationRepository.monatArchivieren`) et sonne deux cloches (`dispo:chefin`, `dispo:lohn`) ; `oeffnen` ne desarchive rien. Fermer PUIS rouvrir n est donc pas un retour, c est une ecriture NEUVE et irreversible sur un objet de la CAMPAGNE. "
          + "(b) PRECONDITION QUI RENDRAIT LE GESTE JOUABLE : un mois marque par ce lot dans un texte VISIBLE — elle n est pas atteignable, la boite de clôture ne demande que le mot « SCHLIESSEN » (MonatsAbschluss.jsx l.171-186), aucun motif, la clôture n ecrit donc NULLE PART le nom du lot. "
          + "(c) QUI POSERAIT CETTE PRECONDITION : personne aujourd hui — decision de le propriétaire (docs/AUTOPILOT/VT2609/BE-BEFUNDE/offene-anker.json). RIEN N A ETE FERME PAR CETTE EXECUTION." };
    }
    const offen = monate.filter((m) => m.panel && !m.panel.geschlossen);
    return { statut: "BLOCKED", lu,
      grund: "aucun mois ouvert n est PRET : l ecran n offre nulle part « 🔒 Monat schließen » (.kf-beleg-row button.btn-prim). "
        + (offen.length
          ? offen.map((m) => `${m.monat} : ${m.panel.offen_gesamt} point(s) ouvert(s) [${m.panel.offene_punkte.join(", ")}]`
            + `${m.panel.trotzdem ? " — seul « Trotzdem schließen » est offert (ancre lohn-abschluss-erzwungen, meme politique de non-clôture)" : ""}`).join(" · ")
          : "aucun mois ouvert dans la barre : " + monate.map((m) => `${m.monat}=${m.panel ? (m.panel.geschlossen ? "geschlossen" : "offen") : "sans panneau"}`).join(", "))
        + ". Les points ouverts se traitent hors du Lohn (Bestätigungen, Cockpit Ist-Zeiten, Kraftstoff, Leistungsnachweise, Kosten-Zuordnung) : le pupitre fabrique la precondition. "
        + "ET MEME UN MOIS PRET NE SERAIT PAS FERME PAR CETTE ANCRE : voir le motif rendu quand un mois « bereit » existe (archivage « endgueltig » de la Dokumentation, irreversible)." };
  },

  // ============================================================
  //  S77 · Monatsabschluss › fermer malgré des points ouverts.
  //
  //  24.09.2026 — MEME POLITIQUE QUE `lohn-abschluss-schliessen`, ET POUR LA
  //  MEME RAISON (chercher « CONTRE-VERIFICATION DU TOUR 4 » juste au-dessus
  //  dans ce fichier) : forcer la clôture d un mois qui porte encore des
  //  points ouverts est EXACTEMENT le geste qui a laisse 2026-10 clos au
  //  tour 4, et l archivage « endgueltig » de la Dokumentation de chaque
  //  Abteilung qu il declenche (`dokumentationRepository.monatArchivieren`,
  //  abschluss/repository.js#schliessen) n est pas plus reversible ici qu au
  //  geste voisin — au contraire : « 🔒 Trotzdem schließen » existe
  //  PRECISEMENT pour les mois qui portent encore des points ouverts, donc le
  //  plus souvent pour le mois de l HORLOGE lui-meme.
  //
  //  CETTE ANCRE MESURE TOUJOURS ce que l ecran offre — le mois « trotzdem »,
  //  le compte de points ouverts que sa propre question va nommer, c est la
  //  fiche du document — mais elle NE CLIQUE PLUS « 🔒 Trotzdem schließen » :
  //  (a) CE QUE LE « REFAIRE » ECRIRAIT DE NEUF : le meme archivage
  //  irreversible que l ancre voisine, PLUS le drapeau `erzwungen: true` et
  //  la note « ⚠ Beim Schließen waren noch N Punkte offen » qu aucune
  //  reouverture n efface de la photo gardee (repository.js l.302-391,
  //  « La photo RESTE ») ; (b) PRECONDITION : un mois marque par ce lot dans
  //  un texte VISIBLE — meme constat que l ancre voisine, la boite ne
  //  demande que le mot « SCHLIESSEN », aucun motif ; (c) DECISION : le propriétaire
  //  (docs/AUTOPILOT/VT2609/BE-BEFUNDE/offene-anker.json).
  //
  //  ET SI LE MOIS DE L HORLOGE EST TROUVE DEJA CLOS, elle le REPARE (le
  //  rouvre) sans s en attribuer de PASS — meme geste, meme raison que chez
  //  l ancre voisine ; les deux savent le faire pour que le monde soit rendu
  //  meme si le conducteur ne joue qu une des deux dans un `--anker` reduit.
  // ============================================================
  "lohn-abschluss-erzwungen": async (page, o) => {
    const nav = await zumLohn(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu: { nav }, grund: nav.grund };
    const seg = await segWaehlen(page, SEG.monat);
    if (!seg.ok) return { statut: "BLOCKED", lu: { nav, seg }, grund: `onglet Lohn-Monat non atteint : ${seg.grund}` };
    await abwarten(page, () => (document.querySelector(".mp .mp-l") ? { da: true } : null), null, 30);

    const monate = await monateScannen(page);
    const lu = { nav: nav.wie, onglet: seg.titel, monate };

    // ---------- 0. LA REPARATION D ABORD : le mois de l HORLOGE trouve clos. ----------
    const horloge = monate.find((m) => m.monat === ZIEL_MONAT);
    if (horloge && horloge.panel && horloge.panel.geschlossen) {
      const gestelltR = await monatStellen(page, ZIEL_MONAT);
      lu.reparatur_monat_gestellt = gestelltR;
      if (gestelltR.ok) {
        const auf = await abschlussOeffnenSpielen(page, ZIEL_MONAT,
          `${GRUND} — Monat ${ZIEL_MONAT} war geschlossen vorgefunden (nicht von dieser Funktion) und wird repariert, die Kampagne schreibt noch hinein`,
          "lohn-abschluss-erzwungen · Reparatur");
        lu.reparatur = { versucht: true, ok: auf.ok, grund: auf.ok ? null : auf.grund, schritte: auf.schritte };
      } else {
        lu.reparatur = { versucht: false, grund: `le mois ${ZIEL_MONAT} a ete lu clos au balayage et n a pas pu etre rappele a l ecran : ${gestelltR.grund}` };
      }
    }

    const kandidaten = monate.filter((m) => m.panel && !m.panel.geschlossen && m.panel.trotzdem && m.panel.offen_gesamt > 0);
    if (kandidaten.length) {
      return { statut: "BLOCKED", lu,
        grund: `${kandidaten.length} mois offre(nt) « 🔒 Trotzdem schließen » (${kandidaten.map((m) => `${m.monat} : ${m.panel.offen_gesamt} point(s) ouvert(s) [${m.panel.offene_punkte.join(", ")}]`).join(" · ")}), ET AUCUN N EST TOUCHE. `
          + "(a) CE QUE LE « REFAIRE » ECRIRAIT DE NEUF : `abschluss/repository.js#schliessen` archive « endgueltig » le livre du mois de CHAQUE Abteilung (`dokumentationRepository.monatArchivieren`), pose `erzwungen: true` et la note « ⚠ Beim Schließen waren noch N Punkte offen », et sonne deux cloches — `oeffnen` ne desarchive rien, ne retire pas la note de la photo gardee, et remet seulement le statut a « offen ». "
          + "(b) PRECONDITION QUI RENDRAIT LE GESTE JOUABLE : un mois marque par ce lot dans un texte VISIBLE — la boite « Trotzdem schließen » ne demande que le mot « SCHLIESSEN » (MonatsAbschluss.jsx l.171-186), aucun motif. "
          + "(c) QUI POSERAIT CETTE PRECONDITION : personne aujourd hui — decision de le propriétaire (docs/AUTOPILOT/VT2609/BE-BEFUNDE/offene-anker.json). RIEN N A ETE FERME PAR CETTE EXECUTION." };
    }
    return { statut: "BLOCKED", lu,
      grund: "aucun mois ouvert ne porte de point reste ouvert : l ecran n offre nulle part « 🔒 Trotzdem schließen » (.kf-beleg-row button.btn-ghost:not(.sm)). "
        + monate.map((m) => `${m.monat}=${m.panel ? (m.panel.geschlossen ? "geschlossen" : `offen, puce « ${m.panel.kopf_chip} », ${m.panel.offen_gesamt} pastille(s) ambre${m.panel.bereit ? ", PRET (ancre lohn-abschluss-schliessen, meme politique de non-clôture)" : ""}`) : `sans panneau (${(m.ohne_panel || {}).grund || "non rendu"})`}`).join(" · ")
        + ". ET MEME UN MOIS « TROTZDEM » NE SERAIT PAS FERME PAR CETTE ANCRE : voir le motif rendu quand un tel mois existe (archivage « endgueltig » de la Dokumentation, irreversible)." };
  },

  // ============================================================
  //  S77 · Monatsabschluss › rouvrir le mois (motif, point de restauration).
  //
  //  24.09.2026 — REVISION APRES CONTRE-VERIFICATION DU TOUR 4. Deux fautes
  //  vivaient ici, et les deux sont corrigees.
  //
  //  ①  LEÇON B (chercher `abschlussOeffnenSpielen` plus haut dans ce
  //     fichier) : le bouton « Öffnen » reste `disabled={busy}` pendant
  //     TOUTE la duree de l ECRITURE en cours, pas seulement le temps du
  //     clic. La fonction partagee attend desormais qu il s ALLUME, jusqu a
  //     240 s, au lieu d un delai fixe de 500 ms qui la mesurait PENDANT
  //     qu elle ecrivait encore.
  //
  //  ②  CETTE ANCRE NE FERME PLUS AUCUN MOIS POUR SE FABRIQUER SA PROPRE
  //     PRECONDITION. L ancienne version, « aucun mois ferme par ce lauf : on
  //     en FABRIQUE un, en fermant un mois ouvert — et c est nous qui le
  //     rouvrirons juste apres », posait EXACTEMENT le geste que
  //     `lohn-abschluss-schliessen` et `lohn-abschluss-erzwungen` se sont vu
  //     retirer le meme jour, et pour la MEME raison : fermer un mois
  //     archive « endgueltig » le livre de chaque Abteilung
  //     (`dokumentationRepository.monatArchivieren`,
  //     abschluss/repository.js#schliessen) et sonne deux cloches, et
  //     `oeffnen` (l.302-391) ne desarchive rien — la reouverture qui suit
  //     n annule donc pas cet archivage, meme quand elle reussit. Trois
  //     mesures pour la meme question dans un seul lot etaient deux de trop.
  //
  //  CE QUI RESTE JOUABLE, ET C EST LE SEUL CAS : LE MOIS DE L HORLOGE
  //  (2026-10) TROUVE CLOS. La campagne y ecrit encore (quatorze jours joues
  //  jusqu au 07.10) ; l y trouver clos, c est y lire le depot d une recette
  //  — la sienne (une reouverture precedente qui a echoue) ou celle d une
  //  ancre soeur —, jamais un fait de la campagne. La reouverture, ELLE, ne
  //  detruit rien : elle pose un point de restauration, GARDE la photo, et
  //  rend au lauf les ecritures datees de ce mois. On ne referme donc JAMAIS
  //  apres avoir rouvert : refermer rendrait le verrou qu on vient de
  //  retirer.
  //
  //  TOUT AUTRE MOIS CLOS (2026-09, ferme par le Drehbuch) : BLOCKED, cette
  //  ancre n y touche pas — ce n est pas le mois de l horloge, sa clôture est
  //  un fait de la campagne, et cette famille d ancres ne referme plus rien.
  //
  //  ET LE MOIS DE L HORLOGE EST LE PLUS SOUVENT DEJA OUVERT, ET C EST
  //  L ETAT SAIN : `lohn-abschluss-schliessen` et `lohn-abschluss-erzwungen`
  //  le reparent chacune en tete de leur propre execution si elles le
  //  trouvent clos. Cette ancre rend alors BLOCKED, RIEN A ROUVRIR — un
  //  resultat honnete, pas un silence.
  //
  //  TROIS FAITS A RELIRE quand une vraie reouverture a lieu, tous nommes par
  //  la fiche : le motif est OBLIGATOIRE (le bouton reste ferme tant qu il
  //  est vide), le panneau repasse a 📋 avec ses points de controle, et la
  //  ligne « ↶ Stand vom … · Wiederherstellen: System-Health » dit ou vit le
  //  filet (l.452-461). Cette derniere ligne peut manquer sans que la
  //  reouverture soit fautive — le depot l ECRIT quand le filet n a pas pu se
  //  poser (`sicherungFehler`) : on la MESURE, elle ne tranche pas.
  // ============================================================
  "lohn-abschluss-oeffnen": async (page, o) => {
    const nav = await zumLohn(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu: { nav }, grund: nav.grund };
    const seg = await segWaehlen(page, SEG.monat);
    if (!seg.ok) return { statut: "BLOCKED", lu: { nav, seg }, grund: `onglet Lohn-Monat non atteint : ${seg.grund}` };
    await abwarten(page, () => (document.querySelector(".mp .mp-l") ? { da: true } : null), null, 30);

    const monate = await monateScannen(page);
    const lu = { nav: nav.wie, onglet: seg.titel, monate };
    const horloge = monate.find((m) => m.monat === ZIEL_MONAT);
    if (!horloge || !horloge.panel) {
      return { statut: "BLOCKED", lu,
        grund: `le mois de l horloge (${ZIEL_MONAT}) n apparait pas dans la barre avec un panneau lisible : `
          + (horloge ? ((horloge.ohne_panel || {}).grund || "panneau absent") : "absent du balayage des mois") };
    }
    if (!horloge.panel.geschlossen) {
      const autresClos = monate.filter((m) => m.monat !== ZIEL_MONAT && m.panel && m.panel.geschlossen);
      return { statut: "BLOCKED", lu,
        grund: `${ZIEL_MONAT} (mois de l horloge) est OUVERT (📋) — rien a rouvrir. C est l etat sain : « lohn-abschluss-schliessen » `
          + "et « lohn-abschluss-erzwungen » reparent ce mois en tete de leur propre execution des qu elles le trouvent clos, et "
          + "cette ancre ne ferme plus aucun mois pour se fabriquer sa propre precondition (fermer archive « endgueltig » le livre "
          + "de chaque Abteilung — `dokumentationRepository.monatArchivieren`, abschluss/repository.js#schliessen — ce qu aucune "
          + "reouverture ne defait). "
          + (autresClos.length
            ? `Mois clos par ailleurs : ${autresClos.map((m) => m.monat).join(", ")} — ce n est PAS le mois de l horloge, leur `
              + "clôture est un fait de la campagne (2026-09 est ferme par le Drehbuch et ne se rouvre pas) : cette ancre n y touche pas."
            : "Aucun autre mois clos dans la barre.") };
    }

    // ---------- LE MOIS DE L HORLOGE EST CLOS : LA VRAIE REOUVERTURE. ----------
    lu.monat = ZIEL_MONAT;
    const gestellt = await monatStellen(page, ZIEL_MONAT);
    lu.monat_gestellt = gestellt;
    if (!gestellt.ok) return { statut: "FAIL", lu, grund: `le mois ${ZIEL_MONAT} a ete lu clos au balayage et n a pas pu etre rappele : ${gestellt.grund}` };
    const auf = await abschlussOeffnenSpielen(page, ZIEL_MONAT, `${GRUND} — Monat ${ZIEL_MONAT} wieder geöffnet`,
      "lohn-abschluss-oeffnen");
    lu.vorher = auf.schritte.vorher;
    lu.ohne_grund = auf.schritte.ohne_grund || null;
    lu.allumage = auf.schritte.allumage || null;
    lu.frage = auf.schritte.frage || null;
    lu.frage_felder = auf.schritte.frage_felder || null;
    lu.frage_nennt_grund = auf.schritte.frage_nennt_grund || false;
    lu.toasts = auf.schritte.toasts || [];
    if (!auf.ok) {
      lu.nachher = await abschlussPanel(page);
      return { statut: auf.refus ? "BLOCKED" : "FAIL", lu,
        grund: `${auf.grund} — LE MOIS ${ZIEL_MONAT} RESTE CLOS alors qu il est le mois de l HORLOGE : toutes les ecritures `
          + `datees de ${ZIEL_MONAT} sont verrouillees pour les autres lots du lauf. Le pupitre doit le rouvrir a la main `
          + "(Lohn (automatisch) › Lohn-Monat › panneau MONATSABSCHLUSS › « Monat wieder öffnen »)." };
    }
    lu.relu = auf.schritte.relu;
    lu.sicherung = auf.schritte.sicherung;
    if (auf.schritte.sicherung_hinweis) lu.sicherung_hinweis = auf.schritte.sicherung_hinweis;
    await schreibungenAbwarten(page, 30);
    lu.weltaenderung = `le mois ${ZIEL_MONAT} a ete trouve CLOS (pas par cette execution) et a ete rouvert : c est l etat que `
      + "la campagne lui connait, elle ecrit encore dedans jusqu au 07.10.";
    return { statut: "PASS", lu };
  },

  // ============================================================
  //  S77 · Recherche globale › « Mitarbeiter suchen … ».
  //
  //  UN SEUL CHAMP POUR SEPT ONGLETS (LohnBereich.jsx l.2126-2128) : c est
  //  exactement ce que la fiche affirme, et c est ce qu on prouve. On tape
  //  un nom, et on relit sur QUATRE onglets que la liste s est retrecie a cet
  //  homme-la : le Lohn-Monat (`tr.lm-row`), le Mitarbeiter-Verlauf, les
  //  Abzüge et la Klärung. Puis on efface, et on relit que tout revient.
  //
  //  ON COMPTE AVANT, ET ON COMPTE APRES. Le PASS de cette ancre reposait, sur
  //  trois onglets sur quatre, sur ZERO mesure : elle ne verifiait que le fait
  //  que l input GARDE la valeur qu elle venait d y taper — or `suche` est un
  //  state du parent `LohnBereich` que le changement d onglet ne demonte pas,
  //  et ce test ne pouvait donc pas echouer, meme si aucun des trois onglets
  //  ne filtrait rien. Le contenu, lui, etait capture et JAMAIS compare. On
  //  releve desormais le contenu de chaque onglet CHAMP VIDE, puis champ
  //  rempli, et on exige soit une baisse stricte, soit que toutes les lignes
  //  restantes nomment l homme cherche. Un onglet qui n avait rien a
  //  retrancher (zero ligne, ou deja uniquement cet homme) n est pas un
  //  defaut : il est note « nicht_entscheidbar », une mesure, pas un verdict.
  //
  //  LE NOM VIENT DE L ECRAN, PAS D UNE LISTE ECRITE ICI, ET IL EST LU LA OU
  //  IL EST SEUL : les noeuds de TEXTE de la cellule, jamais son `innerText`,
  //  qui colle les pastilles `.wchip` au nom sans le moindre espace.
  //
  //  Le second fait de la fiche — `zielOeffnen()`, le clic du Prüfassistent
  //  qui bascule l onglet ET pose le nom — se MESURE (les boutons
  //  `.kf-item-z-klick` sont comptes) sans etre declenche : une partie de
  //  ces cibles porte `{view}` et quitte l ecran du Lohn, ce qui ferait
  //  sortir le lauf de sa page au dernier geste.
  // ============================================================
  "lohn-suche-globale": async (page, o) => {
    const nav = await zumLohn(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu: { nav }, grund: nav.grund };
    const seg = await segWaehlen(page, SEG.monat);
    if (!seg.ok) return { statut: "BLOCKED", lu: { nav, seg }, grund: `onglet Lohn-Monat non atteint : ${seg.grund}` };

    const feldDa = await abwarten(page, () => {
      const i = document.querySelector(".plan-toolbar.lohn-bar input.inp.search");
      return i ? { platzhalter: i.placeholder || null, titel: i.title || null } : null;
    }, null, 30);
    if (!feldDa) {
      return { statut: "BLOCKED", lu: { nav, seg },
        grund: "aucun champ de recherche (.plan-toolbar.lohn-bar input.inp.search) sur l ecran Lohn : la recherche globale du Bloc 11 n est pas rendue (LohnBereich.jsx l.2126)" };
    }
    // LE NOM SE LIT LA OU IL EST SEUL. La premiere cellule est
    // `<td className="b">{A.name}{austritt && <span className="wchip">…</span>}
    // {A.ohneSatz>0 && <span className="wchip amber">…</span>}…</td>`
    // (LohnBereich.jsx l.1023-1040) : les `.wchip` sont des SPANS en display
    // INLINE (styles.js l.261, aucune regle `display`) et JSX ne laisse aucun
    // noeud de texte entre eux — `innerText` rendait « Hans
    // MüllerAUSGESCHIEDEN 12.08.2026 », majuscules par `text-transform`. Le
    // morceau cherche devenait « Hans MüllerAUSGESCHIEDEN », que
    // `sucheTrifft` (qui compare au NOM SEUL, l.111-112) ne trouvait nulle
    // part : la table se vidait et l ancre rendait FAIL « le Lohn-Monat rend
    // toujours des lignes d autres hommes : [] ». Sur une campagne de
    // quatorze jours, la premiere ligne porte presque toujours une pastille.
    // On prend donc les NOEUDS DE TEXTE de la cellule, jamais son innerText.
    const zeilenDa = await abwarten(page, () => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const nurName = (td) => {
        const direkt = [...td.childNodes].filter((x) => x.nodeType === 3)
          .map((x) => x.textContent).join("");
        if (n(direkt)) return n(direkt);
        const kopie = td.cloneNode(true);
        kopie.querySelectorAll(".wchip").forEach((x) => x.remove());
        return n(kopie.textContent);
      };
      const r = [...document.querySelectorAll("tr.lm-row")];
      return r.length ? {
        namen: r.map((x) => (x.querySelector("td") ? nurName(x.querySelector("td")) : "")),
        roh: r.map((x) => n((x.querySelector("td") || {}).innerText)),
      } : null;
    }, null, 45);
    if (!zeilenDa) {
      return { statut: "BLOCKED", lu: { nav, seg, feld: feldDa },
        grund: "le Lohn-Monat ne rend aucune ligne « tr.lm-row » en 45 s : rien a filtrer sur ce mois, la recherche ne se prouve pas ici" };
    }

    const name = String(zeilenDa.namen[0] || "").trim();
    const teil = name.split(" ").slice(0, 2).join(" ").trim() || name;
    const lu = { nav: nav.wie, feld: feldDa, zeilen_vorher: zeilenDa.namen.length,
      name_gelesen: name, roh_gelesen: zeilenDa.roh[0], gesucht: teil, onglets: [] };
    // ON NE CHERCHE PAS UN MORCEAU QU ON N A PAS VERIFIE. Si le nom n a pas pu
    // etre isole, la recette ne fabrique pas un terme : elle le dit.
    if (!name || !teil || !name.toLowerCase().includes(teil.toLowerCase())) {
      return { statut: "BLOCKED", lu,
        grund: `le nom de la premiere ligne n a pas pu etre isole de ses pastilles : cellule brute « ${zeilenDa.roh[0]} », nom lu « ${name} », morceau « ${teil} ».`
          + " Sans terme verifie, un FAIL sur le filtre parlerait de la sonde et non de l ecran." };
    }

    const schreiben = async (wert) => page.evaluate((w) => {
      const i = document.querySelector(".plan-toolbar.lohn-bar input.inp.search");
      if (!i) return false;
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
      i.focus(); setter.call(i, String(w));
      i.dispatchEvent(new Event("input", { bubbles: true }));
      i.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    }, wert);

    /** LE CONTENU D UN ONGLET, tel qu il se compte. On releve les TEXTES, pas
     *  seulement des nombres : un filtre se prouve par une baisse stricte OU
     *  par le fait que toutes les lignes restantes nomment l homme cherche. */
    const inhaltLesen = () => page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const c = document.querySelector(".content") || document.body;
      const zeilen = [...c.querySelectorAll("table.tbl tbody tr")].map((x) => n(x.innerText).slice(0, 160));
      const karten = [...c.querySelectorAll(".kf-item")].map((x) => n(x.innerText).slice(0, 160));
      return {
        tabellen_zeilen: zeilen.length, karten: karten.length,
        gesamt: zeilen.length + karten.length,
        texte: [...zeilen, ...karten],
        leer: n((c.querySelector(".lohn-leer") || {}).innerText).slice(0, 120) || null,
      };
    });

    // ---------- 1. CE QUE CHAQUE ONGLET PORTE AVANT LA FRAPPE ----------
    // Sans cette mesure, le seul « test » des trois autres onglets etait que
    // l input garde la valeur qu on venait d y taper — or `suche` est un state
    // du parent que le changement d onglet ne demonte pas : ce test ne POUVAIT
    // pas echouer, meme si aucun des trois onglets ne filtrait quoi que ce soit.
    await schreiben("");
    await warten(800);
    const vorherProTab = {};
    for (const platz of [SEG.verlauf, SEG.abzuege, SEG.klaerung]) {
      const s = await segWaehlen(page, platz);
      if (!s.ok) { vorherProTab[platz] = { fehler: s.grund }; continue; }
      await warten(900);
      vorherProTab[platz] = { titel: s.titel, ...(await inhaltLesen()) };
    }
    const zurueck = await segWaehlen(page, SEG.monat);
    if (!zurueck.ok) return { statut: "FAIL", lu, grund: `retour sur l onglet Lohn-Monat impossible : ${zurueck.grund}` };
    lu.vorher_pro_onglet = Object.fromEntries(Object.entries(vorherProTab)
      .map(([k, v]) => [k, { titel: v.titel, gesamt: v.gesamt, leer: v.leer, fehler: v.fehler }]));

    if (!(await schreiben(teil))) return { statut: "FAIL", lu, grund: "le champ de recherche etait relu et n a pas accepte de texte" };

    const gefiltert = await abwarten(page, (t) => {
      const r = [...document.querySelectorAll("tr.lm-row")]
        .map((x) => String((x.querySelector("td") || {}).innerText || "").replace(/\s+/g, " ").trim());
      if (!r.length) return null;
      const passt = r.every((x) => x.toLowerCase().includes(String(t).toLowerCase()));
      return passt ? { zeilen: r } : null;
    }, teil, 25);
    if (!gefiltert) {
      const jetzt = await page.evaluate(() => [...document.querySelectorAll("tr.lm-row")]
        .map((x) => String((x.querySelector("td") || {}).innerText || "").replace(/\s+/g, " ").trim()).slice(0, 8));
      lu.nach_eingabe = jetzt;
      return { statut: "FAIL", lu,
        grund: `le champ porte « ${teil} » et le Lohn-Monat rend toujours des lignes d autres hommes : ${JSON.stringify(jetzt)} — le filtre du Bloc 11 ne mord pas sur cet onglet` };
    }
    lu.onglets.push({ platz: SEG.monat, titel: seg.titel, zeilen: gefiltert.zeilen.length, alle_passen: true, gefiltert: true });

    // ---------- 2. LE MEME CHAMP, ET LE MEME EFFET, SUR LES AUTRES ONGLETS ----------
    // Deux faits par onglet : le champ GARDE sa valeur (mesure faible, le
    // state vit chez le parent), et le contenu a REELLEMENT change. Le second
    // est le seul qui prouve quelque chose : baisse stricte du nombre de
    // lignes, ou toutes les lignes restantes nomment l homme cherche.
    for (const platz of [SEG.verlauf, SEG.abzuege, SEG.klaerung]) {
      const v = vorherProTab[platz] || {};
      const s = await segWaehlen(page, platz);
      if (!s.ok) { lu.onglets.push({ platz, fehler: s.grund }); continue; }
      const gehalten = await abwarten(page, (t) => {
        const i = document.querySelector(".plan-toolbar.lohn-bar input.inp.search");
        if (!i) return null;
        return String(i.value) === String(t) ? { wert: i.value } : null;
      }, teil, 15);
      await warten(900);
      const nach = await inhaltLesen();
      const passt = (x) => String(x).toLowerCase().includes(teil.toLowerCase());
      const alleNennen = nach.gesamt > 0 && nach.texte.every(passt);
      const weniger = v.gesamt != null && nach.gesamt < v.gesamt;
      const nichtsZuFiltern = v.gesamt === 0
        || (v.gesamt != null && v.texte && v.texte.every(passt));
      lu.onglets.push({
        platz, titel: s.titel,
        suche_gehalten: !!gehalten, wert: gehalten ? gehalten.wert : null,
        vorher_gesamt: v.gesamt != null ? v.gesamt : null,
        nachher_gesamt: nach.gesamt, leer: nach.leer,
        gefiltert: !!(weniger || alleNennen),
        nichts_zu_filtern: !!nichtsZuFiltern,
        beispiel: nach.texte.slice(0, 3),
      });
    }
    const verlorenFeld = lu.onglets.filter((x) => x.platz !== SEG.monat && !x.fehler && !x.suche_gehalten);
    if (verlorenFeld.length) {
      return { statut: "FAIL", lu,
        grund: `la recherche ne vaut PAS pour les sept onglets : le champ s est vide en passant sur ${verlorenFeld.map((x) => x.titel || x.platz).join(", ")}`
          + " — la fiche affirme « un seul champ valable pour LES SEPT onglets » (LohnBereich.jsx l.2126-2128)" };
    }
    const verloren = lu.onglets.filter((x) => x.platz !== SEG.monat && !x.fehler && !x.gefiltert && !x.nichts_zu_filtern);
    if (verloren.length) {
      return { statut: "FAIL", lu,
        grund: "le champ garde bien sa valeur sur tous les onglets, et il ne FILTRE pas partout : "
          + verloren.map((x) => `${x.titel || x.platz} porte ${x.nachher_gesamt} ligne(s) avec « ${teil} » dans le champ contre ${x.vorher_gesamt} sans lui,`
            + ` et toutes ne nomment pas cet homme — exemple ${JSON.stringify(x.beispiel)}`).join(" · ")
          + ". La fiche affirme « un seul champ valable pour LES SEPT onglets » (LohnBereich.jsx l.2126-2128)." };
    }
    lu.nicht_entscheidbar = lu.onglets.filter((x) => x.nichts_zu_filtern && !x.gefiltert)
      .map((x) => `${x.titel || x.platz} : ${x.vorher_gesamt} ligne(s) avant la frappe, rien a retrancher — mesure, pas verdict`);

    // Le second fait de la fiche : les cibles cliquables du Prüfassistent.
    await segWaehlen(page, SEG.monat);
    lu.pruefassistent = await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec.lohn-pruef")][0] || null;
      if (!sec) return { da: false };
      return {
        da: true,
        kopf: n((sec.querySelector(".sec-t") || {}).innerText),
        chip: n((sec.querySelector(".sec-h .kf-chip") || {}).innerText),
        klickbare_ziele: sec.querySelectorAll(".kf-item-z-klick").length,
        erste: n((sec.querySelector(".kf-item-z-klick") || {}).innerText).slice(0, 160) || null,
      };
    });

    // On rend l ecran comme on l a trouve : le champ vide.
    await schreiben("");
    lu.ende = await abwarten(page, (n0) => {
      const i = document.querySelector(".plan-toolbar.lohn-bar input.inp.search");
      const r = [...document.querySelectorAll("tr.lm-row")].length;
      return i && String(i.value) === "" && r >= n0 ? { zeilen: r, feld_leer: true } : null;
    }, zeilenDa.namen.length, 25) || { zeilen: null, feld_leer: false,
      hinweis: "le champ a ete vide et le Lohn-Monat n a pas retrouve son compte de lignes en 25 s" };
    return { statut: "PASS", lu };
  },
};

// ============================================================
//  24.09.2026 — LES SEMOIRS DE CE LOT (table SAAT, be-montieren : jamais
//  comptes dans les 469, joues par le conducteur `be-lauf --profil lohn
//  --saat <nom>`).
//
//  LE BULLETIN QUE LE MITARBEITER TELECHARGE. L ancre « mitarbeiter-
//  lohnabrechnung » (be/mitarbeiter-3.mjs) n a rien a telecharger : aucun
//  bulletin n est depose pour M01 dans le monde. L ecran « Lohnabrechnungen »
//  (vue `lohn`, LohnView dans src/legacy/App.jsx) en depose un — un PDF
//  TEMOIN d une page, fabrique ici dans le dossier temporaire de la machine,
//  dont le NOM porte la marque « BE-LOHN4-M01 » : ce nom est rendu tel quel
//  des deux cotes (`.fns` de la ligne, `a[download]` du telechargement), et
//  c est lui seul que l ancre du Mitarbeiter vise.
//
//  LE MOIS : octobre, le mois que la consigne du pupitre vise quand le choix
//  existe (ZIEL_MONAT). Le depot n ecrit que `state:lohn` et le fichier : il
//  ne touche ni la paie calculee, ni le Nachweis, ni le Monatsabschluss.
//  Il sonne UNE cloche chez M01 (« Deine Lohnabrechnung ist da »).
//
//  LA PORTE DE RETOUR se mesure avant de poser quand l ecran porte deja une
//  ligne (la croix `.edp-del` de chaque ligne, rendue sans condition de
//  droit) et, dans tous les cas, sur NOTRE ligne avant de rendre PASS.
//
//  « Speicher › freigeben » (ancre master-speicher-freigeben) viderait le
//  fichier de TOUS les bulletins : cette ancre ne franchit jamais la porte
//  (voir be/master-3.mjs) ; le retrait de ce semoir est la croix de SA ligne,
//  `SAAT["lohnabrechnung-m01-zurueck"]`, a jouer quand l ancre du
//  Mitarbeiter est PASS.
// ============================================================
const LOHN_SAAT_MARKE = "BE-LOHN4-M01";
const LOHN_SAAT_DATEI = `${LOHN_SAAT_MARKE}-Probe-${ZIEL_MONAT}.pdf`;
const LOHN_SAAT_MA = "Jonas Weber";
const LOHN_SAAT_WARTE_S = 240;
/** Un PDF d une page, valide et minuscule : il ne dit rien d autre que ce
 *  qu il est. Ecrit dans le dossier temporaire, jamais dans le depot. */
const LOHN_SAAT_PDF = "%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 200 80]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>endobj\n4 0 obj<</Length 60>>stream\nBT /F1 10 Tf 10 40 Td (BE-LOHN4-M01 Probe - kein Lohn) Tj ET\nendstream endobj\n5 0 obj<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF\n";
function lohnSaatPdf() {
  const dir = join(tmpdir(), "vt2609-be-lohn-4");
  mkdirSync(dir, { recursive: true });
  const p = join(dir, LOHN_SAAT_DATEI);
  writeFileSync(p, LOHN_SAAT_PDF, "latin1");
  return p;
}

/** L ecran « Lohnabrechnungen » : le formulaire de depot et les lignes
 *  deposees, groupees par homme (`.dayblk` > `.dayname` + `.drow`). */
const lohnViewLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const form = document.querySelector(".lohn-form");
  const bloecke = [...document.querySelectorAll(".dayblk")].map((b) => ({
    name: n((b.querySelector(".dayname") || {}).textContent || ""),
    zeilen: [...b.querySelectorAll(".drow")].map((d) => ({
      monat: n((d.querySelector(".b") || {}).textContent || ""),
      datei: n((d.querySelector(".fns") || {}).textContent || ""),
      laden: !!d.querySelector("button.linkbtn"),
      kreuz: (() => { const x = d.querySelector("button.edp-del"); return x ? { da: true, aus: !!x.disabled } : { da: false }; })(),
    })),
  }));
  // Le compte que l ecran ecrit lui-meme dans le titre de la liste (« ≡ »,
  // `ABGELEGTE ABRECHNUNGEN (N)`) : un NOMBRE, lisible dans toutes les langues.
  const liste = [...document.querySelectorAll("section.sec")].find((x) => n((x.querySelector(".sec-n") || {}).textContent) === "≡");
  const m = liste ? /\((\d+)\)\s*$/.exec(n((liste.querySelector(".sec-t") || {}).textContent)) : null;
  const anzahl = m ? Number(m[1]) : null;
  // Audit lot 1 : le Mitarbeiter du depot est une JosanWahl (App.jsx
  // l.13363) ; ses options ne sont dans le DOM que feuille ouverte.
  const hauswahl = form ? (!form.querySelector("select") && !!form.querySelector(".jw-knopf")) : false;
  return form ? { form: true, anzahl, hauswahl, maOptionen: [...(form.querySelector("select") || { options: [] }).options].map((o) => ({ v: o.value, t: n(o.text) })), bloecke } : null;
}).catch(() => null);

const lohnUnsere = (v) => ((v && v.bloecke) || []).filter((b) => b.name === LOHN_SAAT_MA)
  .flatMap((b) => b.zeilen).filter((z) => z.datei.includes(LOHN_SAAT_MARKE));

/** 24.09.2026 — APRES LE RECHARGEMENT, LA BARRE D ABORD. Tour 5 (44 s en
 *  tout) : le depot a eu lieu, la ligne s est relue, la file s est videe,
 *  puis `page.reload` et `zurLohnView` AUSSITOT — « entree « Lohnabrechnungen »
 *  absente du groupe « VERWALTUNG » » : l app n etait pas encore posee (plus
 *  de 40 s sous le balayage), le menu n existait pas. DISPO_ALLOW.lohn porte
 *  bien « lohn » (roles.js) et VERWALTUNG la range (App.jsx, NAVG). La barre
 *  est desormais attendue par `naviZu` lui-meme (240 s, _a9-navi.mjs), et
 *  le formulaire l est ici par element, 240 s, au lieu de 30. */
async function zurLohnView(page, o) {
  const nav = await zumBereich(page, o, "VERWALTUNG", "Lohnabrechnungen", "lohn");
  if (!nav.ok) return { ok: false, grund: `ecran « Lohnabrechnungen » (lohn) non atteint : ${nav.grund}` };
  const v = await abwarten(page, () => (document.querySelector(".lohn-form") ? { ok: true } : null), null, LOHN_SAAT_WARTE_S);
  return v ? { ok: true } : { ok: false, grund: `le formulaire « LOHNABRECHNUNG HOCHLADEN » (.lohn-form) ne se rend pas en ${LOHN_SAAT_WARTE_S} s` };
}

export const SAAT = {
  "lohnabrechnung-m01": async (page, o, g) => {
    const auf = await zurLohnView(page, o);
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };
    const vorher = await lohnViewLesen(page);
    if (!vorher) return { statut: "BLOCKED", grund: "l ecran « Lohnabrechnungen » ne se lit pas" };

    // ⓪ le bulletin d un tour precedent : on le relit, on ne le redepose pas
    const schon = lohnUnsere(vorher);
    if (schon.length) {
      const z = schon[0];
      if (!z.kreuz.da || z.kreuz.aus) return { statut: "BLOCKED", lu: z, grund: "le bulletin marque est la, mais sa croix de retrait n est pas offerte : on ne le laisse pas pour un tour de plus sans retour mesure" };
      return { statut: "PASS", lu: { ausTourVorher: true, zeile: z, hinweis: "bulletin d un tour precedent : rien n a ete redepose" } };
    }

    // ① la porte de retour, avant de poser : une ligne deposee porte sa croix
    const alle = (vorher.bloecke || []).flatMap((b) => b.zeilen);
    if (alle.length && !alle.some((z) => z.kreuz.da && !z.kreuz.aus)) {
      return { statut: "BLOCKED", lu: { zeilen: alle.length }, grund: "les bulletins deposes ne portent aucune croix de retrait libre (`.edp-del`) : la porte de retour du semoir n est pas prouvee, on ne depose rien" };
    }
    // AUDIT DU 08.10.2026 (lot 1) : sur la JosanWahl, l homme se choisit par
    // son NOM en egalite (les options s ecrivent `m.name`), et se relit sur le
    // bouton ; plus de valeur (id) a comparer.
    const hauswahl = !!vorher.hauswahl;
    const ma = hauswahl ? { v: null, t: LOHN_SAAT_MA } : (vorher.maOptionen || []).find((x) => x.t === LOHN_SAAT_MA);
    if (!ma) return { statut: "BLOCKED", lu: { optionen: (vorher.maOptionen || []).map((x) => x.t) }, grund: `« ${LOHN_SAAT_MA} » n est pas offert par le selecteur « Mitarbeiter » du depot` };
    if (hauswahl) {
      const w = await waehlen(page, null, { innerhalb: ".lohn-form", index: 0 }, LOHN_SAAT_MA, { genau: true, marke: "lohn-depot-ma" });
      if (!w.ok) return { statut: "BLOCKED", lu: { wahl: w.grund }, grund: `« ${LOHN_SAAT_MA} » n est pas offert par le selecteur « Mitarbeiter » du depot : ${w.grund}` };
      await warten(300);
    }

    // ② le formulaire : l homme, le mois, le fichier temoin
    const gesetzt = await page.evaluate(({ v, monat }) => {
      const form = document.querySelector(".lohn-form");
      if (!form) return "formulaire_absent";
      const sel = form.querySelector("select");
      const mon = form.querySelector("input[type=month]");
      if ((v != null && !sel) || !mon) return "champs_absents";
      if (sel && v != null) {
        Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(sel, v);
        sel.dispatchEvent(new Event("change", { bubbles: true }));
      }
      mon.focus();
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(mon, monat);
      mon.dispatchEvent(new Event("input", { bubbles: true }));
      mon.dispatchEvent(new Event("change", { bubbles: true }));
      return "ok";
    }, { v: ma.v, monat: ZIEL_MONAT });
    if (gesetzt !== "ok") return { statut: "BLOCKED", grund: `formulaire du depot : ${gesetzt}` };
    await warten(400);
    const eingabe = await page.$(".lohn-form input[type=file]");
    if (!eingabe) return { statut: "BLOCKED", grund: "aucun champ de fichier dans le formulaire du depot" };
    await eingabe.uploadFile(lohnSaatPdf());
    const bereit = await abwarten(page, (d) => {
      const form = document.querySelector(".lohn-form");
      const sel = form && form.querySelector("select");
      const jw = form && !sel ? form.querySelector(".jw-knopf .jw-wert") : null;
      const mon = form && form.querySelector("input[type=month]");
      const lbl = form && form.querySelector("label.filebtn span");
      const txt = String((lbl || {}).textContent || "").trim();
      return form && txt === d ? { ma: sel ? sel.value : null, maText: jw ? String(jw.textContent || "").replace(/\s+/g, " ").trim() : null,
        monat: mon && mon.value, datei: txt } : null;
    }, LOHN_SAAT_DATEI, 12);
    if (!bereit) return { statut: "BLOCKED", grund: `le fichier temoin « ${LOHN_SAAT_DATEI} » n a pas ete pris par le formulaire (son nom ne parait pas dans le bouton de fichier)` };
    const maTenu = hauswahl ? bereit.maText === LOHN_SAAT_MA : bereit.ma === ma.v;
    if (!maTenu || bereit.monat !== ZIEL_MONAT) return { statut: "BLOCKED", lu: bereit, grund: `le formulaire n a pas tenu l homme ou le mois (lu : ${JSON.stringify(bereit)}) : rien n a ete depose` };

    // ③ le depot, guetteur arme avant le clic ; l effet : NOTRE ligne sous M01
    const vorToasts = await toastsLesen(page).catch(() => []);
    const klick = await page.evaluate(() => {
      const b = document.querySelector(".lohn-form button.lohn-up");
      if (!b) return "bouton_absent";
      if (b.disabled) return "bouton_ferme";
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
      return "ok";
    });
    if (klick !== "ok") return { statut: "BLOCKED", grund: `« Hochladen » : ${klick}` };
    const nach = await abwarten(page, (m) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const err = [...document.querySelectorAll(".toasts [data-testid=toast]")].find((t) => t.getAttribute("data-typ") === "err");
      if (err) return { err: n(err.textContent) };
      const b = [...document.querySelectorAll(".dayblk")].find((x) => n((x.querySelector(".dayname") || {}).textContent) === m.name);
      const d = b && [...b.querySelectorAll(".drow")].find((x) => n((x.querySelector(".fns") || {}).textContent).includes(m.marke));
      return d ? { ok: true } : null;
    }, { name: LOHN_SAAT_MA, marke: LOHN_SAAT_MARKE }, LOHN_SAAT_WARTE_S);
    if (!nach) return { statut: "FAIL", lu: { vorToasts, toasts: await toastsLesen(page).catch(() => []) }, grund: `aucune ligne « ${LOHN_SAAT_DATEI} » sous « ${LOHN_SAAT_MA} » ${LOHN_SAAT_WARTE_S} s apres « Hochladen »` };
    if (nach.err) return { statut: "BLOCKED", lu: { toast: nach.err }, grund: `le depot est refuse et l ecran le dit : « ${nach.err} »` };
    const toasts = await toastsLesen(page).catch(() => []);

    // ④ UN rechargement, file videe d abord : la ligne ET sa croix se relisent
    const w = await schreibungenAbwarten(page, LOHN_SAAT_WARTE_S);
    if (!w.ok) return { statut: "BLOCKED", lu: { schreibungen: w }, grund: `la ligne marquee se relit, mais ${w.inFlight} ecriture(s) sont encore en vol apres ${LOHN_SAAT_WARTE_S} s : pas de rechargement par-dessus, le tour suivant relira` };
    try { await page.reload({ waitUntil: "networkidle2" }); } catch { /* la relecture tranche */ }
    const auf2 = await zurLohnView(page, o);
    if (!auf2.ok) return { statut: "BLOCKED", grund: `apres le rechargement : ${auf2.grund}` };
    let relu = null;
    for (let i = 0; i < 60 && !relu; i++) {
      const u = lohnUnsere(await lohnViewLesen(page));
      if (u.length) relu = u[0]; else await warten(1000);
    }
    if (!relu) return { statut: "FAIL", lu: { toasts }, grund: `la ligne « ${LOHN_SAAT_DATEI} » se relisait avant le rechargement, plus apres : le depot n a pas tenu` };
    if (!relu.kreuz.da || relu.kreuz.aus) return { statut: "FAIL", lu: { zeile: relu }, grund: "le bulletin marque est depose, mais sa croix de retrait (`.edp-del`) n est pas offerte : l objet ne se retirerait pas" };
    return { statut: "PASS", lu: { zeile: relu, datei: LOHN_SAAT_DATEI, monat: ZIEL_MONAT, toasts, schreibungen: w,
      rueckstand: `un bulletin temoin « ${LOHN_SAAT_DATEI} » (octobre) chez ${LOHN_SAAT_MA}, et une cloche « Deine Lohnabrechnung ist da », jusqu au retrait lohnabrechnung-m01-zurueck` } };
  },

  // ------------------------------------------------------------
  //  « lohnabrechnung-m01-zurueck » — LE RETRAIT, a jouer quand l ancre
  //  mitarbeiter-lohnabrechnung est PASS : la croix de NOTRE ligne (le nom
  //  de fichier marque est verifie DANS le meme evaluate que le clic), la
  //  boite « Diese Lohnabrechnung löschen? » remplie de ce qu elle demande,
  //  puis relecture APRES un rechargement : plus aucune ligne marquee.
  //  Aucune ligne a nous : PASS par relecture (rien a retirer).
  // ------------------------------------------------------------
  "lohnabrechnung-m01-zurueck": async (page, o, g) => {
    const auf = await zurLohnView(page, o);
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };
    const vorher = await lohnViewLesen(page);
    const unsere = lohnUnsere(vorher);
    if (!unsere.length) return { statut: "PASS", lu: { hinweis: "aucun bulletin marque « BE-LOHN4-M01 » : rien a retirer" } };
    const geloescht = [];
    for (let n = 0; n < unsere.length; n++) {
      const klick = await page.evaluate((m) => {
        const q = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const b = [...document.querySelectorAll(".dayblk")].find((x) => q((x.querySelector(".dayname") || {}).textContent) === m.name);
        const d = b && [...b.querySelectorAll(".drow")].find((x) => q((x.querySelector(".fns") || {}).textContent).includes(m.marke));
        if (!d) return { ok: false, grund: "ligne marquee absente" };
        const x = d.querySelector("button.edp-del");
        if (!x || x.disabled) return { ok: false, grund: "croix de retrait absente ou fermee" };
        x.scrollIntoView({ block: "center", behavior: "instant" }); x.click();
        return { ok: true, datei: q((d.querySelector(".fns") || {}).textContent) };
      }, { name: LOHN_SAAT_MA, marke: LOHN_SAAT_MARKE });
      if (!klick.ok) return { statut: "FAIL", lu: { geloescht }, grund: `retrait du bulletin marque : ${klick.grund}` };
      const box = await frageBestaetigen(page, grundMarke("lohnabrechnung-m01-zurueck"), 12,
        (b) => (String(`${b.titel} ${b.text}`).includes(LOHN_SAAT_MA) || String(b.text || "").includes("M01")) ? null : `la boite ne nomme pas ${LOHN_SAAT_MA} : « ${b.titel} · ${b.text} » — annulee`);
      if (!box.valide) return { statut: box.abgebrochen ? "BLOCKED" : "FAIL", lu: { geloescht, boite: box.boite }, grund: `boite « Diese Lohnabrechnung löschen? » : ${box.grund}` };
      const weg = await abwarten(page, (m) => {
        const q = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const rest = [...document.querySelectorAll(".dayblk")].filter((x) => q((x.querySelector(".dayname") || {}).textContent) === m.name)
          .flatMap((x) => [...x.querySelectorAll(".drow")]).filter((x) => q((x.querySelector(".fns") || {}).textContent).includes(m.marke)).length;
        return rest < m.vorher ? { rest } : null;
      }, { name: LOHN_SAAT_MA, marke: LOHN_SAAT_MARKE, vorher: unsere.length - n }, 45);
      geloescht.push({ datei: klick.datei, relu: !!weg });
      if (!weg) return { statut: "FAIL", lu: { geloescht }, grund: `la ligne « ${klick.datei} » est toujours la 45 s apres la confirmation` };
    }
    const w = await schreibungenAbwarten(page, LOHN_SAAT_WARTE_S);
    if (!w.ok) return { statut: "BLOCKED", lu: { geloescht, schreibungen: w }, grund: `${w.inFlight} ecriture(s) encore en vol apres ${LOHN_SAAT_WARTE_S} s : pas de rechargement par-dessus` };
    try { await page.reload({ waitUntil: "networkidle2" }); } catch { /* la relecture tranche */ }
    const auf2 = await zurLohnView(page, o);
    if (!auf2.ok) return { statut: "BLOCKED", lu: { geloescht }, grund: `apres le rechargement : ${auf2.grund}` };
    // UNE ABSENCE NE PROUVE RIEN tant que la liste n est pas la : on attend
    // le FAIT POSITIF, le compte du titre revenu a (avant − retires).
    const soll = vorher.anzahl != null ? vorher.anzahl - geloescht.length : null;
    let nach = null;
    for (let i = 0; i < 60; i++) {
      nach = await lohnViewLesen(page);
      if (nach && nach.anzahl != null && (soll == null || nach.anzahl === soll)) break;
      await warten(1000);
    }
    const rest = lohnUnsere(nach);
    if (!nach || nach.anzahl == null) return { statut: "BLOCKED", lu: { geloescht, nach }, grund: "apres le rechargement, le titre de la liste (« ≡ … (N) ») ne se lit pas : l absence de la ligne ne peut pas etre jugee" };
    if (rest.length || (soll != null && nach.anzahl !== soll)) return { statut: "FAIL", lu: { geloescht, rest, anzahl: nach.anzahl, soll }, grund: `apres le rechargement, ${rest.length} bulletin(s) marque(s) se relisent encore chez ${LOHN_SAAT_MA} (compte ${nach.anzahl}, attendu ${soll}) : le retrait n a pas tenu` };
    return { statut: "PASS", lu: { geloescht, anzahl_vorher: vorher.anzahl, anzahl_nachher: nach.anzahl, schreibungen: w } };
  },
};

// ============================================================
//  24.09.2026 — LA SEQUENCE FINALE (JOSAN_V10_SCHLUSSSEQUENZ=spielen).
//
//  ORDRE DE LE PROPRIÉTAIRE (24.09) : « fais tout pour avoir 100 % ». L ordre du
//  13.09 est leve pour UNE fenetre, staging seulement : photo A, gestes
//  irreversibles, restauration de A (be-schluss.mjs, BE-SCHLUSS.md). Dans
//  cette fenetre, ce que ce lot refusait « par conception » devient jouable,
//  parce que la restauration rend tout ce qui vit dans le magasin
//  (BACKUP_KEYS, src/lib/backup.js) : `state:sonstige_antraege` (Vorschüsse et
//  leurs coupes), `state:fuelreq` (retenues carburant et comptes),
//  `state:monatsabschluss`, `state:dokumentationen`, `file:*` +
//  `state:fileindex`, `state:notifv2`, `state:eventlog`. Le PASS tombe sur la
//  relecture du fait, SANS retrait : le retrait, c est la restauration.
//
//  CHAQUE ETAPE DE LA FENETRE EST UN `be-lauf` SEPARE (une ancre, un
//  processus) : `zustand`, qui liait l aller et le retour dans UN lauf, ne
//  survit pas d une etape a l autre. Le lien passe donc par le carnet de la
//  sequence (`scripts/v10/tmp/schluss-<ancre>.json`, _verwaltung-gemeinsam).
//
//  CHAQUE ENVELOPPE : ne joue sa branche que sous SCHLUSS_PHASE === "spielen"
//  (sinon le Kern joue seul, verdict inchange), refuse de jouer hors du
//  staging (`stagingWache`), releve les toasts deja affiches AVANT le clic et
//  lit chaque nouveau toast PENDANT l attente (`abwartenOderRefus`, 400 ms),
//  240 s par element, aucun rechargement, statuts lus sur les CLASSES
//  (`blau`, `gruen`, `amber`) et les pictogrammes (🔒, 📋, ⚠, ↩).
//
//  CE QUE LA RESTAURATION NE REND PAS, POUR CE LOT :
//   · `backup:vor_monat_oeffnen:latest` (hors BACKUP_KEYS) : la reouverture de
//     lohn-abschluss-oeffnen le reecrit ; master-mois-reouvrir, joue apres
//     les gestes, le reprend pour septembre ;
//   · un fichier DATEV / PDF telecharge pendant la fenetre (aucune ancre de ce
//     fragment n en sort) ;
//   · le journal du navigateur (localStorage).
// ============================================================
const SCHLUSS_S = 240;

/** La garde de toute branche armee : l hote de la PAGE, puis le mode
 *  d ecriture du profil (le miroir `v2:write_to` = « tables » ecrirait des
 *  lignes serveur que la restauration du magasin ne rend pas). Rend null
 *  quand la branche peut jouer, sinon le BLOCKED tout fait. */
async function schlussTorLohn(page, anker) {
  const w = stagingWache(page);
  if (!w.ok) {
    return { statut: "BLOCKED", lu: { schluss: { phase: SCHLUSS_PHASE, wache: w } },
      grund: `${anker} · SEQUENCE FINALE REFUSEE, RIEN N A ETE TOUCHE : ${w.grund}` };
  }
  const ziel = await page.evaluate(() => { try { return localStorage.getItem("v2:write_to"); } catch { return null; } }).catch(() => null);
  if (ziel === "tables") {
    return { statut: "BLOCKED", lu: { schluss: { phase: SCHLUSS_PHASE, wache: w, write_to: ziel } },
      grund: `${anker} · SEQUENCE FINALE REFUSEE, RIEN N A ETE TOUCHE : ce profil Chrome ecrit aussi dans les tables serveur (localStorage v2:write_to = « tables ») — ces lignes ne seraient pas rendues par la restauration de la photo A` };
  }
  return null;
}
const schlussLuLohn = (schreibt, backupKeys, bleibt) => ({
  phase: SCHLUSS_PHASE, schreibt, backup_keys: backupKeys,
  retrait: "aucun dans la recette : la restauration de la photo A (master-backup-restaurer) rend l etat d avant",
  nicht_rueckgaengig: bleibt,
});

/** L onglet Abzüge, et la section `sigel` (💸 ou 💶) avec ses LIGNES : la
 *  section se rend avant que sa requete ait repondu (voir lohn-abzuege-
 *  vorschuss), on attend donc des lignes, 40 s, puis la file d ecriture. */
async function abzuegeOeffnen(page, o, sigel) {
  const nav = await zumLohn(page, o);
  if (!nav.ok) return { ok: false, grund: nav.grund };
  const seg = await segWaehlen(page, SEG.abzuege);
  if (!seg.ok) return { ok: false, grund: `onglet Abzüge non atteint : ${seg.grund}` };
  const da = await abwarten(page, (s) => {
    const n = (x) => String(x || "").replace(/\s+/g, " ").trim();
    const sec = [...document.querySelectorAll("section.sec")].find((y) => n((y.querySelector(".sec-n") || {}).innerText) === s);
    if (!sec || sec.querySelector(".skel-karte")) return null;
    return sec.querySelector(s === "💸" ? "table.tbl tbody tr" : ".kf-saldozeile") ? { da: true } : null;
  }, sigel, 40);
  if (!da) await schreibungenAbwarten(page, 30);
  return { ok: true };
}

// ------------------------------------------------------------
//  S75 · lohn-abzuege-vorschuss — DANS LA FENETRE.
//  Le Kern joue d abord (avec la correction du chargement ci-dessus) : une
//  ligne « genehmigt » coupable, et il coupe au 15. Il ne rend la main a la
//  branche armee que sur son BLOCKED « aucune ligne genehmigt » : la branche
//  REPREND alors une coupe du monde (`abzugStornieren` : l engagement redevient
//  « genehmigt », l echeance passe au 15 suivant — ce que la restauration
//  rend), puis rejoue le Kern, qui coupe ce Vorschuss-la. La coupe posee est
//  notee au carnet pour lohn-abzuege-vorschuss-storno (autre lauf).
//  Ecrit : state:sonstige_antraege (abzuege, status, abzugFaellig,
//  abzugStornos), state:notifv2 (cloches au Mitarbeiter), state:eventlog.
// ------------------------------------------------------------
const kernVorschussAbzug = GESTE["lohn-abzuege-vorschuss"];
const kernVorschussStorno = GESTE["lohn-abzuege-vorschuss-storno"];
const schlussVorschussLu = () => schlussLuLohn(
  "state:sonstige_antraege (coupe du 15 : abzuege[], status, abzugMonat/Betrag, abzugFaellig ; reprise eventuelle : abzugStornos), state:notifv2 (cloches au Mitarbeiter), state:eventlog (vorschuss_abgezogen, vorschuss_abzug_storniert)",
  ["state:sonstige_antraege", "state:notifv2", "state:eventlog"], "rien du magasin");

GESTE["lohn-abzuege-vorschuss"] = async (page, o, g) => {
  if (SCHLUSS_PHASE !== "spielen") return kernVorschussAbzug(page, o, g);
  const tor = await schlussTorLohn(page, "lohn-abzuege-vorschuss");
  if (tor) return tor;
  const schluss = schlussVorschussLu();
  const kern = await kernVorschussAbzug(page, o, g);
  if (kern && kern.statut === "PASS") {
    if (zustand.vorschuss) schlussNotizSchreiben("lohn-abzuege-vorschuss", { gespielt: true, ...zustand.vorschuss });
    return { ...kern, lu: { ...(kern.lu || {}), schluss } };
  }
  if (!kern || kern.statut !== "BLOCKED") return kern ? { ...kern, lu: { ...(kern.lu || {}), schluss } } : kern;
  const auf = await abzuegeOeffnen(page, o, "💸");
  if (!auf.ok) return { statut: "BLOCKED", lu: { kern, schluss }, grund: `SEQUENCE FINALE · ${auf.grund}` };
  const tab = await vorschuesseLesen(page);
  const coupes = ((tab && tab.zeilen) || []).filter((z) => z.storno_knoepfe > 0 && !z.abziehbar)
    .sort((a, b) => (zahl(a.betrag) || 0) - (zahl(b.betrag) || 0));
  if (!coupes.length) {
    return { ...kern, lu: { ...(kern.lu || {}), schluss },
      grund: `${kern.grund} — SEQUENCE FINALE : aucune coupe ecrite (bouton ↩) a reprendre pour s en fabriquer une. Precondition : un Vorschuss « genehmigt » — mitarbeiter-vorschuss (rang 29 du fragment gf) en depose un neuf, chefin-vorschuss (rang 30) l accorde` };
  }
  const versuche = [];
  for (const k of coupes.slice(0, 3)) {
    zustand.vorschuss = { key: vKey(k), name: k.name, betrag: k.betrag };
    const vor = (await kernVorschussStorno(page, o, g)) || {};
    zustand.vorschuss = null;
    versuche.push({ name: k.name, betrag: k.betrag, statut: vor.statut, grund: vor.grund || null, faellig: vor.lu && vor.lu.relu ? vor.lu.relu.faellig : null });
    if (vor.statut !== "PASS") continue;
    const r = (await kernVorschussAbzug(page, o, g)) || {};
    if (r.statut === "PASS" && zustand.vorschuss) schlussNotizSchreiben("lohn-abzuege-vorschuss", { gespielt: true, ...zustand.vorschuss });
    return { ...r, lu: { ...(r.lu || {}), vorbereitung: { was: "coupe du monde reprise dans la fenetre pour rendre un Vorschuss « genehmigt » coupable", versuche }, schluss },
      grund: r.statut === "PASS" ? (r.grund || "") : `SEQUENCE FINALE · la coupe de « ${k.name} » a ete reprise (Vorbereitung) puis : ${r.grund || "aucun statut"}` };
  }
  return { statut: "BLOCKED", lu: { kern, vorbereitung: { versuche }, schluss },
    grund: `SEQUENCE FINALE · aucune ligne « genehmigt » a couper, et aucune des ${versuche.length} coupe(s) du monde essayee(s) n a pu etre reprise pour s en fabriquer une : ${versuche.map((v) => `${v.name} — ${v.grund}`).join(" · ")}` };
};

// ------------------------------------------------------------
//  S75 · lohn-abzuege-vorschuss-storno — DANS LA FENETRE.
//  Sans coupe de CE lauf, la cible est, dans l ordre : la coupe que
//  lohn-abzuege-vorschuss a posee dans la fenetre (carnet), sinon la plus
//  petite coupe du monde. `abzugStornieren` reporte son echeance au 15
//  suivant : c est l ecriture que la restauration defait.
// ------------------------------------------------------------
GESTE["lohn-abzuege-vorschuss-storno"] = async (page, o, g) => {
  if (SCHLUSS_PHASE !== "spielen" || zustand.vorschuss) return kernVorschussStorno(page, o, g);
  const tor = await schlussTorLohn(page, "lohn-abzuege-vorschuss-storno");
  if (tor) return tor;
  const schluss = schlussVorschussLu();
  const auf = await abzuegeOeffnen(page, o, "💸");
  if (!auf.ok) return { statut: "BLOCKED", lu: { schluss }, grund: `SEQUENCE FINALE · ${auf.grund}` };
  const tab = await vorschuesseLesen(page);
  const coupes = ((tab && tab.zeilen) || []).filter((z) => z.storno_knoepfe > 0);
  const notiz = schlussNotizLesen("lohn-abzuege-vorschuss");
  let ziel = notiz && notiz.gespielt ? coupes.find((z) => vKey(z) === notiz.key) : null;
  const herkunft = ziel ? "la coupe posee par lohn-abzuege-vorschuss dans la meme fenetre (carnet)" : "la plus petite coupe du monde, reprise dans la fenetre";
  if (!ziel) ziel = coupes.slice().sort((a, b) => (zahl(a.betrag) || 0) - (zahl(b.betrag) || 0))[0] || null;
  if (!ziel) return { ...(await kernVorschussStorno(page, o, g)), lu: { schluss } };
  zustand.vorschuss = { key: vKey(ziel), name: ziel.name, betrag: ziel.betrag };
  const r = (await kernVorschussStorno(page, o, g)) || {};
  zustand.vorschuss = null;
  return { ...r, lu: { ...(r.lu || {}), herkunft, schluss } };
};

// ------------------------------------------------------------
//  S76 · lohn-abzuege-kraftstoff-decide — DANS LA FENETRE.
//  Le Kern tranche la premiere proposition « vorgeschlagen » (bestätigen) ;
//  l enveloppe n ajoute que la garde d hote et le carnet (la retenue confirmee
//  reste posee : la restauration la rend). La proposition vient du profil
//  kraftstoff (kraftstoff-lohnabzug-vorschlagen, fragment kraftstoff).
// ------------------------------------------------------------
const kernKsDecide = GESTE["lohn-abzuege-kraftstoff-decide"];
const kernKsStorno = GESTE["lohn-abzuege-kraftstoff-storno"];
const schlussKsLu = () => schlussLuLohn(
  "state:fuelreq (retenue : status bestaetigt ou storniert, bestaetigtVon/Am, storniertVon/Am, stornoGrund ; bewegungen lohnabzug / lohnabzug_storno au compte carburant), state:notifv2 (cloche ks-lohnabzug-ma:<id>), state:eventlog",
  ["state:fuelreq", "state:notifv2", "state:eventlog"], "rien du magasin");

GESTE["lohn-abzuege-kraftstoff-decide"] = async (page, o, g) => {
  if (SCHLUSS_PHASE !== "spielen") return kernKsDecide(page, o, g);
  const tor = await schlussTorLohn(page, "lohn-abzuege-kraftstoff-decide");
  if (tor) return tor;
  const r = (await kernKsDecide(page, o, g)) || {};
  if (r.statut === "PASS" && zustand.ksAbzug) schlussNotizSchreiben("lohn-abzuege-kraftstoff-decide", { gespielt: true, ...zustand.ksAbzug });
  return { ...r, lu: { ...(r.lu || {}), schluss: schlussKsLu() } };
};

// ------------------------------------------------------------
//  S76 · lohn-abzuege-kraftstoff-storno — DANS LA FENETRE.
//  Sans retenue confirmee par CE lauf, la cible est, dans l ordre : celle que
//  lohn-abzuege-kraftstoff-decide a confirmee dans la fenetre (carnet), sinon
//  la retenue confirmee du monde la PLUS RECENTE (heure de sa trace
//  « ✓ … · <heure> », `tsLabel`) ; une porte qui refuse (mois de la retenue
//  clos, `monatsTor`) fait passer a la suivante, trois au plus.
//  LA CHAINE DE LA FENETRE (une seule proposition, trois consommateurs) :
//  la semence S du profil kraftstoff fait naitre UNE proposition ;
//  lohn-abzuege-kraftstoff-decide (rang 20) la confirme et la note au
//  carnet ; cette ancre (rang 21) la reprend par ce carnet — la contre-
//  ecriture `lohnabzug_storno` rouvre la dette de l homme — et
//  chefin-lohn-abzuege (rang 22) y propose puis y inscrit SA retenue.
// ------------------------------------------------------------
async function ksStornoKandidaten(page, o) {
  const auf = await abzuegeOeffnen(page, o, "💶");
  if (!auf.ok) return { ok: false, grund: auf.grund, liste: [] };
  const tab = await ksAbzuegeLesen(page);
  const bestaetigt = ((tab && tab.zeilen) || []).filter((z) => /gruen/.test(String(z.status_klasse || "")) && z.ghost_knoepfe > 0);
  const uhr = await seitenMinute(page).catch(() => null);
  const minute = (z) => {
    if (!uhr) return null;
    const t = (z.spuren || []).map((s) => zeileMinute(s, uhr.tag)).filter((x) => x != null);
    return t.length ? Math.max(...t) : null;
  };
  const liste = bestaetigt.map((z) => ({ z, t: minute(z) }))
    .sort((a, b) => (b.t == null ? -1 : b.t) - (a.t == null ? -1 : a.t)).map((x) => x.z);
  return { ok: true, liste };
}

GESTE["lohn-abzuege-kraftstoff-storno"] = async (page, o, g) => {
  if (SCHLUSS_PHASE !== "spielen" || zustand.ksAbzug) return kernKsStorno(page, o, g);
  const tor = await schlussTorLohn(page, "lohn-abzuege-kraftstoff-storno");
  if (tor) return tor;
  const schluss = schlussKsLu();
  const k = await ksStornoKandidaten(page, o);
  if (!k.ok) return { statut: "BLOCKED", lu: { schluss }, grund: `SEQUENCE FINALE · ${k.grund}` };
  const notiz = schlussNotizLesen("lohn-abzuege-kraftstoff-decide");
  const eigen = notiz && notiz.gespielt ? k.liste.find((z) => ksKey(z) === notiz.key) : null;
  const reihe = eigen ? [eigen, ...k.liste.filter((z) => z !== eigen)] : k.liste;
  if (!reihe.length) return { ...(await kernKsStorno(page, o, g)), lu: { schluss } };
  const versuche = [];
  let pass = null, ziel = null;
  for (const z of reihe.slice(0, 3)) {
    zustand.ksAbzug = { key: ksKey(z), name: z.name, betrag: z.betrag, monat: z.monat };
    const r = (await kernKsStorno(page, o, g)) || {};
    zustand.ksAbzug = null;
    versuche.push({ name: z.name, betrag: z.betrag, monat: z.monat, statut: r.statut, grund: r.grund || null });
    if (r.statut === "PASS") { pass = r; ziel = z; break; }
    if (r.statut === "FAIL") return { ...r, lu: { ...(r.lu || {}), versuche, schluss } };
  }
  if (!pass) {
    return { statut: "BLOCKED", lu: { versuche, schluss },
      grund: `SEQUENCE FINALE · aucune des ${versuche.length} retenue(s) confirmee(s) essayee(s) n a pu etre reprise : ${versuche.map((v) => `${v.name} (${v.monat}) — ${v.grund}`).join(" · ")}` };
  }
  // La dette rouverte est dite au carnet : chefin-lohn-abzuege (rang 22) y
  // propose elle-meme sa retenue quand aucune proposition n attend.
  schlussNotizSchreiben("lohn-abzuege-kraftstoff-storno", { gespielt: true, dette_rouverte: ziel.name, betrag: ziel.betrag, monat: ziel.monat });
  return { ...pass, lu: { ...(pass.lu || {}), herkunft: eigen && ziel === eigen ? "la retenue confirmee par lohn-abzuege-kraftstoff-decide dans la fenetre (carnet)" : "la retenue confirmee du monde la plus recente", versuche,
    dette_rouverte: `la contre-ecriture lohnabzug_storno rouvre la dette carburant de ${ziel.name} : chefin-lohn-abzuege (rang 22) peut y proposer puis inscrire sa retenue`, schluss } };
};

// ------------------------------------------------------------
//  S76 / S77 · LA CLOTURE DE 2026-10, POUR DE VRAI.
//
//  Hors fenetre, les deux ancres de cloture mesurent et ne ferment rien :
//  fermer archive « endgueltig » le livre du mois de chaque Abteilung
//  (`dokumentationRepository.monatArchivieren`) et sonne deux cloches, et la
//  reouverture n en defait rien. DANS LA FENETRE, tout cela vit dans le
//  magasin (state:monatsabschluss, state:dokumentationen, file:* +
//  state:fileindex, state:notifv2, state:eventlog) et la restauration le rend.
//
//  LA PAIRE, ET L ORDRE (fragments gf et lohn, rangs 89 a 94) :
//   89 lohn-abschluss-schliessen — « 🔒 Monat schließen » exige un mois PRET
//      (`pruefung.bereit`) : 2026-10 porte 162 points ouverts (tour 5), et
//      2026-09 a ete clos « Trotzdem » (59 ouverts) et n est rouvert que par
//      master-mois-reouvrir, APRES les gestes. Attendu : BLOCKED, precondition
//      nommee ; il joue pour de vrai si un mois pret existe ;
//   90 chefin-monat-schliessen (gf) ferme 2026-10 ;
//   91 chefin-monat-oeffnen (gf) le rouvre ;
//   92 lohn-abschluss-erzwungen ferme 2026-10 par « 🔒 Trotzdem schließen » ;
//   93 lohn-abschluss-oeffnen le rouvre.
//  Chaque ancre de cloture trouve le mois OUVERT a son arrivee : un mois deja
//  clos veut dire que l ordre n a pas ete tenu — BLOCKED, et JAMAIS la
//  « reparation » du Kern (elle volerait sa reouverture a l ancre qui suit).
// ------------------------------------------------------------
const panelLesenSchluss = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")].find((s) => ["🔒", "📋"].includes(n((s.querySelector(".sec-n") || {}).innerText)));
  if (!sec) return null;
  return { geschlossen: n((sec.querySelector(".sec-n") || {}).innerText) === "🔒",
    chip: n((sec.querySelector(".sec-h .wchip") || {}).innerText),
    hinweise: [...sec.querySelectorAll(".sec-b .hint")].map((h) => n(h.innerText).slice(0, 220)),
    foto: [...sec.querySelectorAll(".kf-lt-betraege .kf-lt-b")].map((b) => n(b.innerText)) };
});

async function schlussMonatSchliessen(page, o, anker, wahl, monat) {
  const nav = await zumLohn(page, o);
  if (!nav.ok) return { statut: "BLOCKED", grund: nav.grund };
  const seg = await segWaehlen(page, SEG.monat);
  if (!seg.ok) return { statut: "BLOCKED", grund: `onglet Lohn-Monat non atteint : ${seg.grund}` };
  await abwarten(page, () => (document.querySelector(".mp .mp-l") ? { da: true } : null), null, 30);
  const gestellt = await monatStellen(page, monat);
  if (!gestellt.ok) return { statut: "BLOCKED", lu: { gestellt }, grund: gestellt.grund };
  const da = await abwarten(page, () => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    return [...document.querySelectorAll("section.sec")].some((s) => ["🔒", "📋"].includes(n((s.querySelector(".sec-n") || {}).innerText))) ? { da: true } : null;
  }, null, 40);
  const vorher = da ? await abschlussPanel(page) : null;
  if (!vorher) return { statut: "BLOCKED", grund: `le panneau MONATSABSCHLUSS de ${monat} ne se rend pas en 40 s` };
  const lu = { monat, vorher: { geschlossen: vorher.geschlossen, kopf_chip: vorher.kopf_chip, offen_app: vorher.offen_app,
    offene_punkte: (vorher.punkte || []).filter((p) => p.offen).map((p) => p.label), bereit: vorher.schliessen_bereit, trotzdem: vorher.schliessen_trotzdem } };
  if (vorher.geschlossen) {
    return { statut: "BLOCKED", lu, grund: `${monat} est DEJA clos (🔒, « ${vorher.kopf_chip} ») : l ordre de la fenetre veut ce mois OUVERT a l arrivee de ${anker} (la reouverture de l ancre precedente d abord). Rien n est rouvert ici` };
  }
  const offert = wahl === "bereit" ? vorher.schliessen_bereit : vorher.schliessen_trotzdem;
  if (!offert) {
    return { statut: "BLOCKED", lu, grund: wahl === "bereit"
      ? `${monat} n est pas PRET (${vorher.offen_app} point(s) ouvert(s) selon la puce) : « 🔒 Monat schließen » n est pas rendu`
      : `${monat} n offre pas « 🔒 Trotzdem schließen » (le mois est pret : c est la fonction de lohn-abschluss-schliessen)` };
  }
  const marke = await toastMarke(page);
  if (!(await abschlussKlick(page, wahl))) return { statut: "FAIL", lu, grund: `le bouton de cloture (« ${wahl} ») etait relu et ne se clique pas` };
  const boite = await frageBestaetigen(page, grundMarke(anker), 15);
  lu.frage = boite.boite;
  lu.frage_felder = boite.felder;
  if (!boite.boite) return { statut: "FAIL", lu, grund: "fermer un mois de paie n a ouvert AUCUNE boite « Monat … endgültig schließen? » (mot SCHLIESSEN)" };
  if (!boite.valide) return { statut: "FAIL", lu, grund: `la boite de cloture n a pas pu etre confirmee : ${boite.grund}` };
  const zu = await abwartenOderRefus(page, () => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sec = [...document.querySelectorAll("section.sec")].find((s) => ["🔒", "📋"].includes(n((s.querySelector(".sec-n") || {}).innerText)));
    return sec && n((sec.querySelector(".sec-n") || {}).innerText) === "🔒" ? { da: true } : null;
  }, null, SCHLUSS_S, marke);
  lu.toasts = zu.toasts;
  const nachher = await panelLesenSchluss(page);
  lu.nachher = nachher;
  if (!zu.ok) {
    return { statut: zu.refus ? "BLOCKED" : "FAIL", lu,
      grund: zu.refus ? `la porte refuse la cloture de ${monat} : « ${zu.refus.text} »` : `le panneau de ${monat} porte toujours 📋 ${SCHLUSS_S} s apres la confirmation` };
  }
  if (wahl === "trotzdem" && !((nachher && nachher.hinweise) || []).some((h) => h.startsWith("⚠"))) {
    return { statut: "FAIL", lu, grund: `${monat} est clos, mais le panneau ne porte pas la signature d une cloture FORCEE (« ⚠ … Punkte offen ») : erzwungen n est pas ecrit` };
  }
  schlussNotizSchreiben(anker, { gespielt: true, monat, wahl });
  return { statut: "PASS", lu };
}

const schlussMonatLu = (bleibt) => schlussLuLohn(
  "state:monatsabschluss (cloture : status, geschlossenVon/Am, erzwungen, schnappschuss, verlauf), state:dokumentationen (livres du mois « endgueltig », numeros), file:<id> + state:fileindex (PDF des livres), state:notifv2 (cloches lohn-monat-geschlossen:<mois>:dispo:chefin|lohn), state:eventlog",
  ["state:monatsabschluss", "state:dokumentationen", "state:fileindex", "file:<id>", "state:notifv2", "state:eventlog"], bleibt);

const kernAbschlussSchliessen = GESTE["lohn-abschluss-schliessen"];
GESTE["lohn-abschluss-schliessen"] = async (page, o, g) => {
  if (SCHLUSS_PHASE !== "spielen") return kernAbschlussSchliessen(page, o, g);
  const tor = await schlussTorLohn(page, "lohn-abschluss-schliessen");
  if (tor) return tor;
  const schluss = schlussMonatLu("rien du magasin ; le mois reste clos jusqu a la restauration (aucune ancre de ce fragment ne rouvre un mois PRET ferme ici)");
  const nav = await zumLohn(page, o);
  if (!nav.ok) return { statut: "BLOCKED", lu: { schluss }, grund: `SEQUENCE FINALE · ${nav.grund}` };
  const seg = await segWaehlen(page, SEG.monat);
  if (!seg.ok) return { statut: "BLOCKED", lu: { schluss }, grund: `SEQUENCE FINALE · onglet Lohn-Monat non atteint : ${seg.grund}` };
  await abwarten(page, () => (document.querySelector(".mp .mp-l") ? { da: true } : null), null, 30);
  const monate = await monateScannen(page);
  const bereit = monate.filter((m) => m.panel && !m.panel.geschlossen && m.panel.bereit);
  if (!bereit.length) {
    return { statut: "BLOCKED", lu: { monate, schluss },
      grund: "SEQUENCE FINALE · aucun mois ouvert n est PRET, meme dans la fenetre : « 🔒 Monat schließen » n est rendu que sous `pruefung.bereit` (tous les points « in Ordnung »). "
        + monate.map((m) => `${m.monat}=${m.panel ? (m.panel.geschlossen ? "clos" : `${m.panel.offen_app} point(s) ouvert(s) [${(m.panel.offene_punkte || []).join(", ")}]`) : "sans panneau"}`).join(" · ")
        + ". PRECONDITION NON FABRICABLE PAR UNE RECETTE : confirmer toutes les heures, completer tous les LN, lever les anomalies de paie et regler les Klärungen d un mois entier. 2026-09 a ete clos « Trotzdem » (59 ouverts) et ne serait pas pret non plus. La fonction « fermer malgre les points » est jouee par lohn-abschluss-erzwungen" };
  }
  const r = await schlussMonatSchliessen(page, o, "lohn-abschluss-schliessen", "bereit", bereit[0].monat);
  return { ...r, lu: { ...(r.lu || {}), schluss }, grund: r.statut === "PASS" ? "" : `SEQUENCE FINALE · ${r.grund}` };
};

const kernAbschlussErzwungen = GESTE["lohn-abschluss-erzwungen"];
GESTE["lohn-abschluss-erzwungen"] = async (page, o, g) => {
  if (SCHLUSS_PHASE !== "spielen") return kernAbschlussErzwungen(page, o, g);
  const tor = await schlussTorLohn(page, "lohn-abschluss-erzwungen");
  if (tor) return tor;
  const schluss = schlussMonatLu("rien du magasin — 2026-10 RESTE CLOS jusqu a lohn-abschluss-oeffnen (rang 93), qui le rouvre ; a defaut, jusqu a la restauration");
  const r = await schlussMonatSchliessen(page, o, "lohn-abschluss-erzwungen", "trotzdem", ZIEL_MONAT);
  return { ...r, lu: { ...(r.lu || {}), schluss, fuer: "lohn-abschluss-oeffnen rouvre ce mois a l etape suivante" },
    grund: r.statut === "PASS" ? "" : `SEQUENCE FINALE · ${r.grund}` };
};

const kernAbschlussOeffnen = GESTE["lohn-abschluss-oeffnen"];
GESTE["lohn-abschluss-oeffnen"] = async (page, o, g) => {
  if (SCHLUSS_PHASE !== "spielen") return kernAbschlussOeffnen(page, o, g);
  const tor = await schlussTorLohn(page, "lohn-abschluss-oeffnen");
  if (tor) return tor;
  const notiz = schlussNotizLesen("lohn-abschluss-erzwungen");
  const r = (await kernAbschlussOeffnen(page, o, g)) || {};
  return { ...r, lu: { ...(r.lu || {}),
    schluss: schlussLuLohn("state:monatsabschluss (reouverture : status offen, wiedergeoeffnetVon/Am/Grund, sicherungVorOeffnenVom), state:eventlog (lohn_monat_wieder_geoeffnet), state:notifv2 (cloches remplacees)",
      ["state:monatsabschluss", "state:eventlog", "state:notifv2"],
      "backup:vor_monat_oeffnen:latest (hors BACKUP_KEYS) : reecrit par cette reouverture, repris ensuite par master-mois-reouvrir"),
    paire: notiz ? `cloture « ${notiz.wahl} » de ${notiz.monat} jouee par lohn-abschluss-erzwungen dans la meme fenetre` : "aucun carnet de lohn-abschluss-erzwungen" } };
};
