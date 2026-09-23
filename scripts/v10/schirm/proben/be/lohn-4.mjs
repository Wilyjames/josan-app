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
//  ⑤  CE QUE CE LOT S INTERDIT (ordre de Wilfrid du 13.09, « ne pas effacer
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
import { warten, schreibungenAbwarten, zahl } from "../_vt2609-kampagne.mjs";
import { naviZu } from "../_a9-navi.mjs";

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
    schliessen_trotzdem: !!sec.querySelector(".kf-beleg-row button.btn-ghost"),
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
    : w === "trotzdem" ? sec.querySelector(".kf-beleg-row button.btn-ghost")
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
  if (!vorher.oeffnen_link) {
    return { ok: false, schritte,
      grund: `le mois clos ${monat} ne porte aucun lien « Monat wieder öffnen » (button.linkbtn) : darfSchliessen est faux pour ce compte (domaine « abschluss », MonatsAbschluss.jsx l.419-421)` };
  }
  if (!(await abschlussKlick(page, "oeffnen-link"))) {
    return { ok: false, schritte, grund: "le lien « Monat wieder öffnen » etait relu et n a pas pu etre clique" };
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
    return { da: true, ok_zu: !!(b && b.disabled) };
  }, null, 12);
  if (!feldDa) return { ok: false, schritte, grund: "le lien « Monat wieder öffnen » a ete clique et aucun champ de motif (textarea.inp.ta) ne s est ouvert en 12 s" };
  // LE MOTIF EST OBLIGATOIRE : le bouton doit etre FERME avant la frappe.
  schritte.ohne_grund = { ok_zu: feldDa.ok_zu };
  if (!(await abschlussGrundSchreiben(page, grundText))) {
    return { ok: false, schritte, grund: "le champ de motif etait relu et n a pas accepte de texte" };
  }
  await warten(500);
  const marke = await toastMarke(page);
  if (!(await abschlussKlick(page, "oeffnen-ok"))) {
    return { ok: false, schritte, grund: "le bouton « Öffnen » est reste ferme alors que le motif venait d etre saisi" };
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
  }, null, 90, marke);
  schritte.toasts = auf.toasts;
  if (!auf.ok) {
    return { ok: false, schritte, refus: auf.refus,
      grund: auf.refus ? `la porte a refuse la reouverture : « ${auf.refus.text} »`
        : `le panneau de ${monat} porte toujours le cadenas 🔒 90 s apres « Öffnen » : le mois ne s est pas rouvert` };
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
 *  `geschlossen` est une LISTE, pas une case. Deux ancres peuvent fermer deux
 *  mois differents ; une case unique perdait le premier et laissait un mois de
 *  paie de la campagne CLOS — or un mois clos verrouille toute ecriture datee
 *  dedans, et toutes les ancres suivantes heurtaient une porte fermee en
 *  rendant des rouges qui ne parlaient pas d elles. On pousse a la clôture, on
 *  retire a la reouverture, et ce qui reste dans la liste est dit dans `grund`. */
const zustand = { vorschuss: null, ksAbzug: null, geschlossen: [] };

/** La liste des mois que CE lauf a fermes et n a pas encore rouverts. Ce qui y
 *  reste a la sortie d une ancre est ECRIT dans son `grund` : la recette ne
 *  promet pas que la maison finit dans l etat ou elle est entree, elle dit ce
 *  qu elle a laisse. */
const nochZu = () => zustand.geschlossen.map((x) => `${x.monat} (${x.wie})`).join(", ");
const zuMerken = (monat, wie, extra = {}) => { zustand.geschlossen.push({ monat, wie, ...extra }); };
const zuVergessen = (monat) => { zustand.geschlossen = zustand.geschlossen.filter((x) => x.monat !== monat); };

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
        grund: "couper un salaire n a ouvert AUCUNE boite « Vom Lohn abziehen? » : la regle (1) de Wilfrid du 04.09 (LohnabzuegeTab.jsx l.336-349) n est plus tenue" };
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
  //  CETTE ANCRE EXIGE UN MOIS PRET. Les deux boutons s excluent (④) : tant
  //  que `pruefung.bereit` est faux, l ecran n offre QUE « Trotzdem
  //  schließen », qui est l ancre suivante. Le lot balaie donc la barre des
  //  mois, lit le panneau de chacun, et ne ferme que celui qui est pret.
  //  S il n y en a aucun, il rend BLOCKED en NOMMANT, mois par mois, les
  //  points restes ouverts — ce sont eux la precondition, et ils
  //  appartiennent a d autres ecrans (Bestätigungen, Cockpit Ist-Zeiten,
  //  Kraftstoff, Leistungsnachweise, Kosten-Zuordnung).
  //
  //  LA PREUVE : le pictogramme de la section passe de 📋 a 🔒, la puce de
  //  l en-tete porte le nom de qui a ferme, et la PHOTO paraît (Mitarbeiter,
  //  Netto-Stunden, Brutto, Auszahlung) — c est elle que la fiche nomme.
  //
  //  ELLE ROUVRE LE MOIS ELLE-MEME, AVANT DE RENDRE SON VERDICT. Elle le
  //  confiait a `lohn-abschluss-oeffnen`, qui pouvait ne pas etre jouee, ou
  //  rouvrir un AUTRE mois : un mois de paie ouvert avant le lauf restait
  //  alors CLOS — or un mois clos verrouille TOUTE ecriture datee dedans (Ist,
  //  Vorschuss-Abzug, couts Lohn), et toutes les ancres suivantes heurtaient
  //  une porte fermee en rendant des rouges qui ne parlaient pas d elles.
  //  Depuis la revue du 17.09, toute sortie posterieure a la clôture passe par
  //  `fertig()`, qui tente d abord la reouverture et le dit dans `grund`.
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
    const kandidaten = monate.filter((m) => m.panel && !m.panel.geschlossen && m.panel.bereit);
    const ziel = kandidaten.find((m) => m.monat === ZIEL_MONAT) || kandidaten[0] || null;
    if (!ziel) {
      const offen = monate.filter((m) => m.panel && !m.panel.geschlossen);
      return { statut: "BLOCKED", lu,
        grund: "aucun mois ouvert n est PRET : l ecran n offre nulle part « 🔒 Monat schließen » (.kf-beleg-row button.btn-prim). "
          + (offen.length
            ? offen.map((m) => `${m.monat} : ${m.panel.offen_gesamt} point(s) ouvert(s) [${m.panel.offene_punkte.join(", ")}]`
              + `${m.panel.trotzdem ? " — seul « Trotzdem schließen » est offert (ancre lohn-abschluss-erzwungen)" : ""}`).join(" · ")
            : "aucun mois ouvert dans la barre : " + monate.map((m) => `${m.monat}=${m.panel ? (m.panel.geschlossen ? "geschlossen" : "offen") : "sans panneau"}`).join(", "))
          + ". Les points ouverts se traitent hors du Lohn (Bestätigungen, Cockpit Ist-Zeiten, Kraftstoff, Leistungsnachweise, Kosten-Zuordnung) : le pupitre fabrique la precondition." };
    }

    const gestellt = await monatStellen(page, ziel.monat);
    lu.monat = ziel.monat;
    lu.monat_gestellt = gestellt;
    if (!gestellt.ok) return { statut: "FAIL", lu, grund: `le mois ${ziel.monat} a ete lu au balayage et n a pas pu etre rappele : ${gestellt.grund}` };
    const vorher = await abschlussPanel(page);
    lu.vorher = vorher;
    if (!vorher || !vorher.schliessen_bereit) {
      return { statut: "BLOCKED", lu,
        grund: `le panneau MONATSABSCHLUSS de ${ziel.monat} n offre plus « 🔒 Monat schließen » au moment du geste (etat relu : ${vorher ? vorher.kopf_chip : "panneau absent"})` };
    }

    const marke = await toastMarke(page);
    if (!(await abschlussKlick(page, "bereit"))) {
      return { statut: "FAIL", lu, grund: "le bouton « 🔒 Monat schließen » etait relu et n a pas pu etre clique" };
    }
    const boite = await frageBestaetigen(page, grundMarke("lohn-abschluss-schliessen"));
    lu.frage = boite.boite;
    lu.frage_felder = boite.felder;
    if (!boite.boite) {
      return { statut: "FAIL", lu,
        grund: "fermer un mois de paie n a ouvert AUCUNE boite frage() : le mot « SCHLIESSEN » n est plus demande (MonatsAbschluss.jsx l.171-186)" };
    }
    if (!(boite.boite.bloecke || []).some((b) => b.wort)) {
      lu.frage_warnung = "la boite s est ouverte SANS champ de mot a taper : `wort: \"SCHLIESSEN\"` a disparu de la question";
    }
    if (!boite.valide) return { statut: "FAIL", lu, grund: `la boite de clôture n a pas pu etre confirmee : ${boite.grund}` };

    const zu = await abwartenOderRefus(page, () => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")].find((s) => {
        const ic = n((s.querySelector(".sec-n") || {}).innerText);
        return ic === "🔒" || ic === "📋";
      });
      if (!sec || n((sec.querySelector(".sec-n") || {}).innerText) !== "🔒") return null;
      return {
        kopf_chip: n((sec.querySelector(".sec-h .wchip") || {}).innerText),
        foto: [...sec.querySelectorAll(".kf-lt-betraege .kf-lt-b")].map((b) => n(b.innerText)),
        oeffnen_link: !!sec.querySelector("button.linkbtn"),
        fns: [...sec.querySelectorAll(".sec-b .fns")].map((x) => n(x.innerText).slice(0, 200)),
      };
    }, null, 60, marke);
    lu.toasts = zu.toasts;
    if (!zu.ok) {
      lu.nachher = await abschlussPanel(page);
      return { statut: zu.refus ? "BLOCKED" : "FAIL", lu,
        grund: zu.refus ? `la porte a refuse la clôture : « ${zu.refus.text} »`
          : `le panneau de ${ziel.monat} ne porte pas le cadenas 🔒 60 s apres la confirmation : le mois ne s est pas ferme` };
    }
    // LE MOIS EST CLOS PAR CETTE RECETTE : on l inscrit, et toute sortie passe
    // desormais par `fertig()`, qui le rouvre avant de rendre le verdict.
    zuMerken(ziel.monat, "bereit");
    lu.relu = zu.wert;
    await schreibungenAbwarten(page, 30);

    const fertig = async (statut, grund) => {
      const auf = await abschlussOeffnenSpielen(page, ziel.monat,
        `${GRUND} — Monat ${ziel.monat} nach dem Funktionsnachweis wieder geöffnet`,
        "lohn-abschluss-schliessen · Rückbau");
      lu.wieder_geoeffnet = auf;
      if (auf.ok) {
        zuVergessen(ziel.monat);
        return { statut, lu, grund };
      }
      return { statut: statut === "PASS" ? "FAIL" : statut, lu,
        grund: `${grund ? grund + " — " : ""}ATTENTION : le mois de paie ${ziel.monat} a ete ferme par cette recette et RESTE CLOS`
          + ` (${auf.grund}). Un mois clos verrouille toute ecriture datee dedans : le pupitre doit le rouvrir a la main`
          + ` (Lohn-Monat › panneau MONATSABSCHLUSS › « Monat wieder öffnen »). Mois encore fermes par ce lauf : ${nochZu() || "—"}.` };
    };

    if (!zu.wert.foto.length) {
      return fertig("FAIL", `le mois ${ziel.monat} est ferme et le panneau ne rend AUCUNE photo (.kf-lt-betraege .kf-lt-b) : la clôture n a rien fige, c est exactement ce que la fiche interdit`);
    }
    return fertig("PASS", "");
  },

  // ============================================================
  //  S77 · Monatsabschluss › fermer malgré des points ouverts.
  //
  //  Le pendant exact de l ancre precedente : le bouton « 🔒 Trotzdem
  //  schließen » (`button.btn-ghost` du meme `.kf-beleg-row`) n existe que
  //  quand `pruefung.bereit` est faux. La fiche nomme DEUX faits a relire :
  //  le compte de points nomme dans le DETAIL de la question, et
  //  l avertissement ambre du mois clos, « Beim Schließen waren noch N
  //  Punkte offen » (MonatsAbschluss.jsx l.383-387).
  //
  //  LE NOMBRE N EST PAS RECALCULE PAR LA SONDE — C EST LE MEME DES DEUX
  //  COTES, ET C EST EXACTEMENT CE QUE LA FICHE AFFIRME. L ancienne version
  //  comptait les PASTILLES ambre et cherchait ce compte dans l avertissement ;
  //  or `p.offen` est un NOMBRE (abschluss/logic.js : `offenGesamt =
  //  punkte.reduce((s,p) => s + (+p.offen||0), 0)`) et l ecran ecrit
  //  `ab.schnappschuss.offenBeimSchliessen`, c est-a-dire ce total-la. Trois
  //  points ouverts a 4, 7 et 12 cas donnaient 3 cote recette et 23 cote
  //  ecran : `\b3\b` ne mordait pas sur « waren noch 23 Punkte offen » et
  //  l ancre rendait FAIL — sur un mois DEJA FERME. On prend donc le nombre LA
  //  OU L APPLICATION LE POSE : dans le detail de sa propre question, et on
  //  exige que l avertissement du mois clos porte LE MEME. Le compte des
  //  pastilles et la somme des points sont conserves comme MESURES, jamais
  //  comme verdict.
  //
  //  ELLE ROUVRE LE MOIS ELLE-MEME. Elle le confiait a l ancre suivante, qui
  //  peut ne pas etre jouee : sur un FAIL, le mois restait clos pour de bon.
  // ============================================================
  "lohn-abschluss-erzwungen": async (page, o) => {
    const nav = await zumLohn(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu: { nav }, grund: nav.grund };
    const seg = await segWaehlen(page, SEG.monat);
    if (!seg.ok) return { statut: "BLOCKED", lu: { nav, seg }, grund: `onglet Lohn-Monat non atteint : ${seg.grund}` };
    await abwarten(page, () => (document.querySelector(".mp .mp-l") ? { da: true } : null), null, 30);

    const monate = await monateScannen(page);
    const lu = { nav: nav.wie, onglet: seg.titel, monate };
    const kandidaten = monate.filter((m) => m.panel && !m.panel.geschlossen && m.panel.trotzdem && m.panel.offen_gesamt > 0);
    const ziel = kandidaten.find((m) => m.monat === ZIEL_MONAT) || kandidaten[0] || null;
    if (!ziel) {
      return { statut: "BLOCKED", lu,
        grund: "aucun mois ouvert ne porte de point reste ouvert : l ecran n offre nulle part « 🔒 Trotzdem schließen » (.kf-beleg-row button.btn-ghost). "
          + monate.map((m) => `${m.monat}=${m.panel ? (m.panel.geschlossen ? "geschlossen" : `offen, puce « ${m.panel.kopf_chip} », ${m.panel.offen_gesamt} pastille(s) ambre${m.panel.bereit ? ", PRET (ancre lohn-abschluss-schliessen)" : ""}`) : `sans panneau (${(m.ohne_panel || {}).grund || "non rendu"})`}`).join(" · ") };
    }

    const gestellt = await monatStellen(page, ziel.monat);
    lu.monat = ziel.monat;
    lu.monat_gestellt = gestellt;
    if (!gestellt.ok) return { statut: "FAIL", lu, grund: `le mois ${ziel.monat} a ete lu au balayage et n a pas pu etre rappele : ${gestellt.grund}` };
    const vorher = await abschlussPanel(page);
    lu.vorher = vorher;
    lu.offene_punkte = vorher ? vorher.punkte.filter((p) => p.offen).map((p) => p.label) : [];
    if (!vorher || !vorher.schliessen_trotzdem) {
      return { statut: "BLOCKED", lu,
        grund: `le panneau MONATSABSCHLUSS de ${ziel.monat} n offre plus « 🔒 Trotzdem schließen » au moment du geste (etat relu : ${vorher ? vorher.kopf_chip : "panneau absent"})` };
    }

    const marke = await toastMarke(page);
    if (!(await abschlussKlick(page, "trotzdem"))) {
      return { statut: "FAIL", lu, grund: "le bouton « 🔒 Trotzdem schließen » etait relu et n a pas pu etre clique" };
    }
    const boite = await frageBestaetigen(page, grundMarke("lohn-abschluss-erzwungen"));
    lu.frage = boite.boite;
    lu.frage_felder = boite.felder;
    if (!boite.boite) {
      return { statut: "FAIL", lu,
        grund: "fermer malgre des points ouverts n a ouvert AUCUNE boite frage() : le choix n est plus fait les yeux ouverts (MonatsAbschluss.jsx l.171-186)" };
    }
    // LE COMPTE VIENT DE L APPLICATION. Le detail de la question porte
    // `${tt("Es sind noch")} ${pruefung.offenGesamt} ${tt("Punkte offen — …")}`
    // (MonatsAbschluss.jsx l.176-182) et c est le SEUL nombre du detail : les
    // deux autres lignes n en portent aucun.
    const ziffern = String((boite.boite && boite.boite.details) || "").match(/\d+/g) || [];
    const eindeutig = [...new Set(ziffern)];
    const anzahl = eindeutig.length === 1 ? eindeutig[0] : null;
    lu.punkte_messung = {
      frage_ziffern: ziffern,
      app_zahl: anzahl,
      kopf_chip_vorher: vorher.kopf_chip,
      kopf_zahl_vorher: vorher.offen_app,
      pastillen_ambre: vorher.offen_gesamt,
      summe_der_punkte: vorher.offen_summe,
      hinweis: "le verdict ne porte QUE sur `app_zahl` — les pastilles et la somme sont des mesures, pas des references",
    };
    lu.frage_nennt_punkte = anzahl != null;
    if (!boite.valide) return { statut: "FAIL", lu, grund: `la boite « Trotzdem schließen » n a pas pu etre confirmee : ${boite.grund}` };

    const zu = await abwartenOderRefus(page, () => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")].find((s) => {
        const ic = n((s.querySelector(".sec-n") || {}).innerText);
        return ic === "🔒" || ic === "📋";
      });
      if (!sec || n((sec.querySelector(".sec-n") || {}).innerText) !== "🔒") return null;
      return {
        kopf_chip: n((sec.querySelector(".sec-h .wchip") || {}).innerText),
        foto: [...sec.querySelectorAll(".kf-lt-betraege .kf-lt-b")].map((b) => n(b.innerText)),
        hinweise: [...sec.querySelectorAll(".sec-b .hint")].map((h) => n(h.innerText).slice(0, 220)),
        oeffnen_link: !!sec.querySelector("button.linkbtn"),
      };
    }, null, 60, marke);
    lu.toasts = zu.toasts;
    if (!zu.ok) {
      lu.nachher = await abschlussPanel(page);
      return { statut: zu.refus ? "BLOCKED" : "FAIL", lu,
        grund: zu.refus ? `la porte a refuse la clôture forcee : « ${zu.refus.text} »`
          : `le panneau de ${ziel.monat} ne porte pas le cadenas 🔒 60 s apres la confirmation` };
    }
    zuMerken(ziel.monat, "erzwungen", { offen: anzahl });
    lu.relu = zu.wert;
    await schreibungenAbwarten(page, 30);

    const fertig = async (statut, grund) => {
      const auf = await abschlussOeffnenSpielen(page, ziel.monat,
        `${GRUND} — Monat ${ziel.monat} nach dem Nachweis der erzwungenen Schließung wieder geöffnet`,
        "lohn-abschluss-erzwungen · Rückbau");
      lu.wieder_geoeffnet = auf;
      if (auf.ok) {
        zuVergessen(ziel.monat);
        return { statut, lu, grund };
      }
      return { statut: statut === "PASS" ? "FAIL" : statut, lu,
        grund: `${grund ? grund + " — " : ""}ATTENTION : le mois de paie ${ziel.monat} a ete ferme par cette recette et RESTE CLOS`
          + ` (${auf.grund}). Le pupitre doit le rouvrir a la main. Mois encore fermes par ce lauf : ${nochZu() || "—"}.` };
    };

    // L AVERTISSEMENT AMBRE EST LE FAIT PROPRE DE CETTE ANCRE : il dit que la
    // clôture a ete FORCEE, et avec combien de points ouverts (l.383-387). On
    // ecarte les deux avertissements d ECART (n°240), qui portent « → » entre
    // deux montants et ne parlent pas de points ouverts.
    const kandidatenHinweise = (zu.wert.hinweise || []).filter((h) => h.includes("⚠") && !h.includes("→"));
    lu.erzwungen_kandidaten = kandidatenHinweise;
    if (!kandidatenHinweise.length) {
      return fertig("FAIL", `le mois ${ziel.monat} est ferme et le panneau ne porte AUCUN avertissement « ⚠ Beim Schließen waren noch N Punkte offen » :`
        + ` la clôture forcee ne se distingue plus d une clôture normale (MonatsAbschluss.jsx l.383-387). Lu : ${JSON.stringify((zu.wert.hinweise || []).slice(0, 3))}`);
    }
    const warnung = kandidatenHinweise[0];
    lu.erzwungen_hinweis = warnung;
    if (anzahl == null) {
      // L application n a pas nomme son compte dans la question : on ne
      // fabrique pas un nombre a sa place, on le dit.
      return fertig("FAIL", `la question « Trotzdem schließen » n a pas nomme UN compte de points ouverts dans son detail`
        + ` (ziffres lues : ${JSON.stringify(ziffern)}) : la fiche exige « Es sind noch N Punkte offen » (MonatsAbschluss.jsx l.176-182).`
        + ` Avertissement relu sur le mois clos : « ${warnung} ».`);
    }
    if (!new RegExp(`(^|\\D)${anzahl}(\\D|$)`).test(warnung)) {
      return fertig("FAIL", `la question annoncait ${anzahl} point(s) ouvert(s) et l avertissement du mois clos ne porte pas ce nombre :`
        + ` « ${warnung} ». Le compte fige (ab.schnappschuss.offenBeimSchliessen) ne correspond pas a celui qui a ete montre avant le clic.`);
    }
    lu.punkte_stimmen = `la question et l avertissement portent le meme compte : ${anzahl}`;
    return fertig("PASS", "");
  },

  // ============================================================
  //  S77 · Monatsabschluss › rouvrir le mois (motif, point de restauration).
  //
  //  ELLE NE ROUVRE JAMAIS UN MOIS TROUVE CLOS. L ancienne version visait,
  //  a defaut du mois que le lauf avait ferme, « octobre s il est clos », puis
  //  « n importe quel mois clos sauf septembre ». Le seul garde etait un motif
  //  litteral : tout mois arrete par le Drehbuch ou par un lauf precedent
  //  etait rouvert. Or `abschlussRepository.oeffnen` efface
  //  `geschlossenVon/Am/erzwungen` et REND LE MOIS ECRIVABLE : les heures et
  //  les taux de quinze hommes redevenaient modifiables, et rien ne refermait
  //  derriere. Ordre du 13.09 : on ne defait pas un fait TROUVE dans le monde.
  //
  //  ELLE FABRIQUE DONC SA PROPRE PRECONDITION, EN FERMANT ELLE-MEME UN MOIS
  //  OUVERT — un ouvrage qui lui appartient, qu elle a le droit de defaire, et
  //  qu elle defait dans la MEME execution. Si une ancre soeur a laisse un
  //  mois ferme derriere elle (sa reouverture a echoue), c est celui-la qu on
  //  rouvre en premier : c est encore l ouvrage de ce lauf.
  //  Aucun mois ouvert a fermer, et rien a reprendre : BLOCKED.
  //
  //  TROIS FAITS A RELIRE, tous nommes par la fiche : le motif est
  //  OBLIGATOIRE (le bouton reste ferme tant qu il est vide), le panneau
  //  repasse a 📋 avec ses points de controle, et la ligne « ↶ Stand vom … ·
  //  Wiederherstellen: System-Health » dit ou vit le filet (l.452-461). Cette
  //  derniere ligne peut manquer sans que la reouverture soit fautive — le
  //  depot l ECRIT quand le filet n a pas pu se poser (`sicherungFehler`) :
  //  on la MESURE, elle ne tranche pas.
  // ============================================================
  "lohn-abschluss-oeffnen": async (page, o) => {
    const nav = await zumLohn(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu: { nav }, grund: nav.grund };
    const seg = await segWaehlen(page, SEG.monat);
    if (!seg.ok) return { statut: "BLOCKED", lu: { nav, seg }, grund: `onglet Lohn-Monat non atteint : ${seg.grund}` };
    await abwarten(page, () => (document.querySelector(".mp .mp-l") ? { da: true } : null), null, 30);

    const monate = await monateScannen(page);
    const lu = { nav: nav.wie, onglet: seg.titel, monate, eigene_schliessung: null };
    const zuGefunden = monate.filter((m) => m.panel && m.panel.geschlossen);

    // ---------- 1. LA CIBLE : UN MOIS QUE CE LAUF A FERME, OU AUCUNE ----------
    let ziel = null;
    let selbstGeschlossen = false;
    const rest = zustand.geschlossen.find((x) => zuGefunden.some((m) => m.monat === x.monat));
    if (rest) {
      ziel = zuGefunden.find((m) => m.monat === rest.monat);
      lu.eigene_schliessung = { weg: "une ancre soeur a laisse ce mois ferme (sa reouverture avait echoue) : c est l ouvrage de ce lauf", ...rest };
    } else {
      // Aucun mois ferme par ce lauf : on en FABRIQUE un, en fermant un mois
      // ouvert — et c est nous qui le rouvrirons juste apres.
      const offen = monate.filter((m) => m.panel && !m.panel.geschlossen && (m.panel.bereit || m.panel.trotzdem));
      const kandidat = offen.find((m) => m.monat === ZIEL_MONAT) || offen[0] || null;
      if (!kandidat) {
        return { statut: "BLOCKED", lu,
          grund: (zuGefunden.length
            ? `les ${zuGefunden.length} mois clos de la barre (${zuGefunden.map((m) => m.monat).join(", ")}) n ont PAS ete fermes par ce lauf, et cette recette ne les rouvre pas :`
              + " `abschlussRepository.oeffnen` rend le mois ECRIVABLE — les heures et les taux de quinze hommes redeviendraient modifiables,"
              + " et toute ancre ulterieure passerait une porte qui aurait du refuser. Ordre du 13.09."
            : "aucun mois clos dans la barre.")
            + " Et aucun mois OUVERT n offre de porte de clôture (« 🔒 Monat schließen » ou « 🔒 Trotzdem schließen ») :"
            + ` la recette ne peut pas fabriquer sa propre precondition. Etat lu : ${monate.map((m) => `${m.monat}=${m.panel ? (m.panel.geschlossen ? "geschlossen" : `offen${m.panel.bereit ? ", bereit" : ""}${m.panel.trotzdem ? ", trotzdem" : ""}`) : "sans panneau"}`).join(", ")}.`
            + " Precondition : un mois de paie ouvert, atteignable par ce compte (domaine « abschluss »)." };
      }
      const gestelltV = await monatStellen(page, kandidat.monat);
      lu.monat_gestellt_vor_schliessung = gestelltV;
      if (!gestelltV.ok) return { statut: "FAIL", lu, grund: `le mois ${kandidat.monat} a ete lu au balayage et n a pas pu etre rappele : ${gestelltV.grund}` };
      const pan = await abschlussPanel(page);
      const wahl = pan && pan.schliessen_bereit ? "bereit" : pan && pan.schliessen_trotzdem ? "trotzdem" : null;
      if (!wahl) {
        return { statut: "BLOCKED", lu,
          grund: `le panneau de ${kandidat.monat} n offre plus de porte de clôture au moment du geste (etat relu : ${pan ? pan.kopf_chip : "panneau absent"})` };
      }
      const marke0 = await toastMarke(page);
      if (!(await abschlussKlick(page, wahl))) {
        return { statut: "FAIL", lu, grund: `le bouton de clôture (« ${wahl} ») etait relu et n a pas pu etre clique sur ${kandidat.monat}` };
      }
      const b0 = await frageBestaetigen(page, grundMarke("lohn-abschluss-oeffnen · Vorbedingung"));
      lu.frage_vorbedingung_felder = b0.felder;
      if (!b0.boite) return { statut: "FAIL", lu, grund: "la clôture de precondition n a ouvert AUCUNE boite frage()" };
      if (!b0.valide) return { statut: "FAIL", lu, grund: `la clôture de precondition n a pas pu etre confirmee : ${b0.grund}` };
      const zu0 = await abwartenOderRefus(page, () => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sec = [...document.querySelectorAll("section.sec")].find((s) => {
          const ic = n((s.querySelector(".sec-n") || {}).innerText);
          return ic === "🔒" || ic === "📋";
        });
        if (!sec || n((sec.querySelector(".sec-n") || {}).innerText) !== "🔒") return null;
        return { kopf_chip: n((sec.querySelector(".sec-h .wchip") || {}).innerText) };
      }, null, 60, marke0);
      lu.eigene_schliessung = { weg: `la recette a ferme elle-meme ${kandidat.monat} (« ${wahl} ») pour se fabriquer sa precondition`,
        monat: kandidat.monat, wie: wahl, frage: b0.boite, toasts: zu0.toasts, relu: zu0.wert };
      if (!zu0.ok) {
        return { statut: zu0.refus ? "BLOCKED" : "FAIL", lu,
          grund: zu0.refus ? `la porte a refuse la clôture de precondition : « ${zu0.refus.text} »`
            : `le panneau de ${kandidat.monat} ne porte pas le cadenas 🔒 60 s apres la confirmation : la precondition n a pas ete fabriquee` };
      }
      zuMerken(kandidat.monat, `${wahl} (precondition de lohn-abschluss-oeffnen)`);
      selbstGeschlossen = true;
      await schreibungenAbwarten(page, 30);
      ziel = { monat: kandidat.monat };
    }

    // ---------- 2. LE GESTE : LA REOUVERTURE ----------
    lu.monat = ziel.monat;
    lu.eigener_abschluss = true;
    if (!selbstGeschlossen) {
      const gestellt = await monatStellen(page, ziel.monat);
      lu.monat_gestellt = gestellt;
      if (!gestellt.ok) return { statut: "FAIL", lu, grund: `le mois ${ziel.monat} a ete lu au balayage et n a pas pu etre rappele : ${gestellt.grund}` };
    }
    const auf = await abschlussOeffnenSpielen(page, ziel.monat, `${GRUND} — Monat ${ziel.monat} wieder geöffnet`,
      "lohn-abschluss-oeffnen");
    lu.vorher = auf.schritte.vorher;
    lu.ohne_grund = auf.schritte.ohne_grund || null;
    lu.frage = auf.schritte.frage || null;
    lu.frage_felder = auf.schritte.frage_felder || null;
    lu.frage_nennt_grund = auf.schritte.frage_nennt_grund || false;
    lu.toasts = auf.schritte.toasts || [];
    if (!auf.ok) {
      lu.nachher = await abschlussPanel(page);
      return { statut: auf.refus ? "BLOCKED" : "FAIL", lu,
        grund: `${auf.grund}${selbstGeschlossen
          ? ` — ATTENTION : le mois ${ziel.monat} a ete ferme par cette recette et RESTE CLOS, le pupitre doit le rouvrir a la main`
          : ""}. Mois encore fermes par ce lauf : ${nochZu() || "—"}.` };
    }
    zuVergessen(ziel.monat);
    lu.relu = auf.schritte.relu;
    lu.sicherung = auf.schritte.sicherung;
    if (auf.schritte.sicherung_hinweis) lu.sicherung_hinweis = auf.schritte.sicherung_hinweis;
    await schreibungenAbwarten(page, 30);
    lu.weltaenderung = `le mois ${ziel.monat} a ete ferme puis rouvert par ce lauf : il ressort OUVERT, comme il est entre.`
      + " Aucun mois trouve clos n a ete touche."
      + (nochZu() ? ` Restent fermes par ce lauf : ${nochZu()} — a rouvrir a la main.` : "");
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
