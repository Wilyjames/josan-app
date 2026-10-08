// ============================================================
//  BLOC BE · projektmanager · lot 2 — 4 fonction(s) du document.
//
//  Chaque cle de GESTE est une ANCRE du document d Abbildung. La fonction
//  joue cette fonction-la a l ecran, RELIT ce qu elle vient de poser, et
//  rend { statut, lu, grund } : PASS seulement quand l ecran redit le fait,
//  FAIL quand il le contredit, BLOCKED quand l ecran n offre pas le geste.
//
//   S177  pm-aushang-veroeffentlichen  Schwarzes Brett › Veröffentlichen (publier un Aushang)
//   S177  pm-aushang-suivi  Schwarzes Brett › Ändern / Löschen / Lesung zurücknehmen / Erinnern
//   S177  pm-postfach-lecture  Baustellen-Postfach › Consulter (sans écrire)
//   S178  pm-rentabilitaet  Rentabilität je Baustelle (lecture, écran partagé avec le Statistiker)
// ============================================================
//
//  CE QUI GUIDE CE LOT, ecrit une fois pour les quatre gestes.
//
//  1. DEUX GESTES QUI ECRIVENT, DEUX LECTURES PURES. Les deux premieres
//     ancres vivent au SCHWARZEN BRETT (section `section.sec.anschlaege` de
//     l ecran KOMMUNIKATION > Mitteilungen, App.jsx l.8700) et ecrivent
//     vraiment : un Aushang nait, se corrige, recoit puis perd une signature,
//     relance ses retardataires, et finit efface. Les deux dernieres ne
//     touchent a rien : le Baustellen-Postfach et la Rentabilität se LISENT,
//     et le lot prouve qu il a atteint l ecran ET relu ce que la fiche
//     annonce, jamais qu il a clique quelque part.
//
//  2. TOUT CE QUI ECRIT ICI PORTE LE TAMPON DU LANCEMENT, ET CE QUI RESTE EST
//     NOMME. L Aushang fabrique s appelle « BE-PM Aushang <LAUF> » : deux
//     lancements ne se marchent pas dessus, et les deux gestes d ecriture ne
//     touchent QUE l objet qui porte cette marque — aucun Aushang de la
//     campagne n est corrige ni efface. Le geste de suivi retire le sien sur
//     TOUS ses chemins de sortie, FAIL et BLOCKED compris : son corps est
//     enveloppe d un `finally` qui appelle `aushangAufraeumen`.
//     CE LOT NE PROMET PAS QUE LE MONDE FINIT COMME IL A COMMENCE. Ce qu il
//     laisse derriere lui — les cloches, et l annonce du premier geste quand
//     le second n est pas joue — est ecrit sans detour au point 6 et rendu
//     dans le `lu.rest` de chaque geste.
//
//  3. LA CIBLE EST « dispo », JAMAIS « alle », ET CELA SE VERIFIE. Le selecteur
//     de Zielgruppe n offre que quatre valeurs (anschlaege/logic.js,
//     ZIELGRUPPEN) : alle, mitarbeiter, sakra, dispo. « dispo » est la plus
//     etroite qui vise ENCORE celui qui publie : `leserTokens({istDispo:true,
//     drole})` rend ["dispo", "projektmanager"], donc le Projektmanager voit
//     sur SON propre Aushang le bouton « gelesen & verstanden ✓ » dont le geste
//     de suivi a besoin pour jouer « Lesung zurücknehmen ».
//     MAIS LE FORMULAIRE S OUVRE SUR « alle » (SchwarzesBrett l.36), et
//     `anschlagEmpfaenger` (logic.js l.71-93) rend alors `ma:<id>` pour CHACUN
//     des quinze Mitarbeiter du monde VT2609. Une pose ratee du selecteur ferait
//     donc sonner quinze telephones, trois fois. La publication est pour cette
//     raison REFUSEE si `feldSetzen` ne rend pas exactement `true`, ou si le
//     selecteur ne se relit pas sur « dispo » ; et apres coup la pastille de
//     l annonce est comparee au LIBELLE de l option « dispo » releve AVANT le
//     clic — si elle differe, c est un FAIL qui nomme les cloches parties.
//
//  4. UN STATUT SE LIT DANS SA PASTILLE, PAS DANS UN BOUTON. La signature
//     personnelle se prouve par `.an-item-f .wchip.green` (SchwarzesBrett
//     l.404), jamais par le libelle du bouton d a cote, qui PROPOSE l acte au
//     lieu de le constater. Le compteur du pied (« 0/14 Disposition ») est le
//     SECOND `.fns` du pied : le PREMIER porte l auteur et sa date et ne bouge
//     jamais (SchwarzesBrett l.389-401). On le vise donc par `.grow ~ .fns`, et
//     on EXIGE qu il bouge a la signature puis revienne a la reprise — sans
//     cette comparaison, il ne serait qu une decoration dans le rapport.
//
//  5. LA LANGUE DE L ECRAN N EST PAS UNE PREUVE. Tous les libelles passent par
//     tt() : un poste laisse en francais rendrait « Publier » la ou l allemand
//     dit « Veröffentlichen », et la Zielgruppe se relit traduite. Chaque
//     lecture vise donc une CLASSE ou une VALEUR d option :
//       · le Brett            → section.sec.anschlaege, .an-form, .an-liste
//       · une annonce         → .an-item, .an-item-titel, .an-item-text,
//                               .an-item-f, .an-geaendert
//       · ses deux boutons    → .an-item-h button.btn-ghost.sm (✎) et
//                               .an-item-h button.edp-del (×)
//       · la cible            → la VALEUR « dispo » de l option, pas son mot
//       · la boite            → .modal-bg .modal.frage-box, .m-actions .btn-prim
//       · le Postfach         → .ln-mgmt, .ln-card-t, les emojis de .sec-n
//       · la Rentabilität     → table.tbl.st-rent, tfoot tr.st-sum
//     Les seuls textes compares sont ceux que NOUS venons d ecrire (le tampon
//     du lancement) et les dates, que l app rend en JJ.MM.AAAA (revDatum,
//     SchwarzesBrett l.24).
//
//  6. CE QUE LE LOT LAISSE DERRIERE LUI, ET POURQUOI ON LE JOUE QUAND MEME.
//     TROIS vagues de cloches partent, pas une : la publication
//     (`anschlagNotif`, hooks.js l.134), la correction
//     (« anschlag_geaendert:<id>:<adresse> », hooks.js l.179-180) et la relance
//     (« anschlag_erinnerung:<id>:<adresse> », hooks.js l.45-46). Aucune n est
//     retractee par `loeschen` (repository.js l.251-307) et aucun ecran n offre
//     de les retirer ; l id de l annonce changeant a chaque lancement, elles ne
//     se REMPLACENT pas, elles s EMPILENT et deplacent les badges de non-lus que
//     d autres sondes mesurent. C est un residu CONNU, borne a la Disposition
//     (jamais un Mitarbeiter, tant que la cible « dispo » a bien ete posee —
//     point 3), et il est nomme dans `lu.rest` : la fiche du document fait de la
//     relance nommee le coeur de cette fonction (R7, 04.09 : « NOMME les
//     retardataires »), on ne peut pas la jouer sans l envoyer.
//     SECOND RESIDU : « pm-aushang-veroeffentlichen » LAISSE son annonce debout
//     — c est l objet que « pm-aushang-suivi » corrige, signe, relance puis
//     efface. Un lancement partiel qui ne joue que le premier geste laisse donc
//     un Aushang au Schwarzen Brett de la campagne ; ce geste le dit dans son
//     `lu.rest` au lieu de laisser croire qu il a fait le menage.
//
//  7. LE CADRE. Rien de ce lot ne touche septembre : ni paie, ni Schicht, ni
//     position de couts. La Monatssperre n a donc aucune prise ici, et aucun
//     geste n a besoin de deplacer l horloge, posee par le lanceur au
//     2026-10-07 a 10:00 (Berlin).
// ============================================================
import { warten, schreibungenAbwarten, DATENSATZ } from "../_vt2609-kampagne.mjs";
import { feldSetzen, klickSelektor, toastsHorchen, toastsHolen } from "../_rz-el-gemeinsam.mjs";
import { naviZu } from "../_a9-navi.mjs";
import { waehlen, lireWahl, wahlOptionenLesen } from "../_hauswahl.mjs";

// ------------------------------------------------------------
//  LE TAMPON DE CE LANCEMENT, ET CE QUE LE LOT FABRIQUE.
// ------------------------------------------------------------
const LAUF = new Date().toISOString().slice(5, 19).replace(/[-:T]/g, "");
/** Le marqueur present dans TOUS les titres de ce lancement : il survit au
 *  changement de titre que joue « Ändern », donc c est LUI qu on cherche pour
 *  retrouver notre annonce, jamais le titre entier (11e forme du faux vert :
 *  un rejeu qui relit l ecriture du tour precedent se croit vert). */
const MARKE = `BE-PM-${LAUF}`;
const AUSHANG_TITEL = `BE-PM Aushang ${MARKE}`;
const AUSHANG_TITEL_KORR = `${AUSHANG_TITEL} (korrigiert)`;
const AUSHANG_TEXT = `Prueflauf BE ${MARKE} : dieser Aushang gehoert zur Bildschirmpruefung und wird vom selben Lauf wieder entfernt.`;
const AUSHANG_TEXT_KORR = `${AUSHANG_TEXT} Korrigierte Fassung.`;
/** La cible : voir le point 3 de l en-tete. « dispo » est la VALEUR de
 *  l option (anschlaege/logic.js, ZIELGRUPPEN), pas son libelle traduit. */
const ZIELGRUPPE = "dispo";
// 09.10.2026, audit lot 1 : la Zielgruppe est une JosanWahl
// (SchwarzesBrett.jsx l.254) depuis la clause 459. Ses valeurs ne sont plus
// dans le DOM : `select.inp` n existait plus, le poseur partage rendait FAUX
// et le geste restait BLOCKED. Le RANG porte la valeur, dans l ordre de
// `ZIELGRUPPEN` (anschlaege/logic.js l.26 a l.31), et les libelles traduits
// se lisent dans la feuille.
const ZIELGRUPPEN_IDS = ["alle", "mitarbeiter", "sakra", "dispo"];
const AN_FORM = "section.sec.anschlaege .an-form:not(.an-bearb)";
const ZIEL_WAHL = { innerhalb: AN_FORM, index: 0 };
/** Les options de la Zielgruppe, `{ wert, text }`, la valeur prise au rang. */
async function zielgruppeOptionen(page) {
  const r = await wahlOptionenLesen(page, ZIEL_WAHL);
  if (!r.ok) return [];
  if (r.art === "nativ") return (r.optionen || []).map((x) => ({ wert: x.wert, text: x.text }));
  return (r.optionen || []).map((x, i) => ({ wert: ZIELGRUPPEN_IDS[i] || null, text: x.text }));
}
/** Une validite qui couvre la fenetre du lauf (horloge posee au 07.10.2026) :
 *  `istGueltig` compare a minuit du jour courant, l annonce reste donc visible
 *  et l accuse de lecture reste reclamable. */
const GUELTIG_BIS = "2026-10-31";
const AENDER_GRUND = `Datum korrigiert (Prueflauf ${MARKE})`;
const ZURUECK_GRUND = `Unterschrift versehentlich gegeben (Prueflauf ${MARKE})`;
const LOESCH_GRUND = `Prueflauf ${MARKE} beendet`;

/** Les sept chantiers du monde, dans l ordre : le Postfach en choisit un.
 *  Les noms viennent du sol, jamais ecrits en dur. */
const BAUSTELLEN = (DATENSATZ.baustellen || []).map((b) => b.name).filter(Boolean);

const nn = (s) => String(s || "").replace(/\s+/g, " ").trim();

/** CE QUE LE LOT LAISSE DEBOUT, dit une fois et rendu dans `lu.rest` (point 6
 *  de l en-tete). Il n y a pas de variable « ce que ce lancement a publie » :
 *  l annonce se retrouve par sa MARKE, la seule chose qui survive au changement
 *  de titre que joue « Ändern ». */
const REST_GLOCKEN = "de chaque acte d ecriture REELLEMENT joue, une vague de cloches survit a l annonce effacee — il y en a "
  + "trois en tout, une par acte : la publication (anschlagNotif, hooks.js l.134), "
  + "la correction (anschlag_geaendert:<id>:<adresse>, hooks.js l.179-180) et la relance "
  + "(anschlag_erinnerung:<id>:<adresse>, hooks.js l.45-46). `loeschen` (repository.js l.251-307) n en retracte aucune et "
  + "l id change a chaque lancement : elles s empilent au lieu de se remplacer. Residu borne a la Disposition, aucun "
  + "Mitarbeiter touche — la cible « dispo » a ete posee ET relue (voir zielgruppe_chip)";
const REST_AUSHANG = "l annonce publiee RESTE au Schwarzen Brett : c est l objet que « pm-aushang-suivi » corrige puis "
  + "efface. Si ce geste-la n est pas joue (lancement partiel), l Aushang « " + AUSHANG_TITEL + " » demeure et doit etre "
  + "retire a la main. Une vague de cloches de publication est deja partie vers les profils de la Disposition";

// ------------------------------------------------------------
//  LES OUTILS COMMUNS.
// ------------------------------------------------------------

/** Relit la page jusqu a ce que `pruefen` accepte ce que `script` rend.
 *  Une navigation en cours ne vaut pas « faux » : elle vaut « pas encore »
 *  (12.09 : « Execution context was destroyed » a tue dix-neuf mesures). */
async function bis(page, script, arg, pruefen, sekunden = 20, pas = 400) {
  const fin = Date.now() + sekunden * 1000;
  let lu = null;
  for (;;) {
    try { lu = await page.evaluate(script, arg); }
    catch (e) { lu = { __fehler: String((e && e.message) || e).slice(0, 140) }; }
    if (lu && !lu.__fehler) { try { if (pruefen(lu)) return { ok: true, lu }; } catch { /* lecture partielle */ } }
    if (Date.now() > fin) return { ok: false, lu };
    await warten(pas);
  }
}

/** Les toasts VUS depuis le dernier releve. Le TEXTE est traduit, le TYPE
 *  (ok / warn / err) ne l est pas : c est lui qui tranche un refus. */
async function toasts(page) {
  try { return await toastsHolen(page); } catch { return []; }
}
const fehlerToast = (liste) => (liste || []).find((t) => t.typ === "err") || null;
/** REZEPTE §6.4 : la collision d ecriture n est pas un defaut de l app. */
const istKollision = (liste) => (liste || []).some((t) => /zwischenzeitlich|geändert|geandert/i.test(String(t && t.text)));

// ============================================================
//  ATTEINDRE UN ECRAN — par l id de la vue, jamais par son libelle.
//
//  `naviZu` conclut en comparant le texte de l entree active au libelle
//  allemand : sous un poste laisse en francais ou en turc, ce verdict est
//  faux vingt secondes durant alors que l ecran EST atteint. L id de la vue
//  (`data-view`, App.jsx l.3097) est unique et qu aucune langue ne traduit.
//  On clique donc l id et on lit la classe `on` ; `naviZu` reste le repli si
//  le build servi n a pas l attribut.
// ============================================================
async function zurAnsicht(page, o, vue, gruppe, eintrag) {
  const etat = await page.evaluate((v) => {
    const b = document.querySelector(`.side-grp-items button[data-view="${v}"]`);
    return { nav: !!document.querySelector("nav.side-nav"), da: !!b, on: !!(b && b.classList.contains("on")) };
  }, vue);
  if (!etat.nav) {
    return { ok: false, grund: "aucune barre laterale `nav.side-nav` : cet ecran vit dans la coquille Disposition" };
  }
  if (etat.da && etat.on) return { ok: true, wie: "deja active" };
  if (!etat.da) {
    const r = await naviZu(page, o, gruppe, eintrag, { vue });
    return { ok: !!r.ok, wie: "naviZu (repli : aucun data-view dans ce build)", grund: r.grund, aktiv: r.aktiv };
  }
  // Le groupe d abord, comme une main le ferait : une entree dont le groupe est
  // replie reste dans le DOM, mais on ne joue pas un geste qu un homme ne
  // pourrait pas jouer.
  await page.evaluate(() => {
    for (const h of document.querySelectorAll(".side-grp:not(.mvs-grp) .side-grp-h")) {
      const items = h.nextElementSibling && h.nextElementSibling.querySelector("button");
      if (!items || items.getClientRects().length === 0) h.click();
    }
  });
  await warten(600);
  const clic = await page.evaluate((v) => {
    const b = document.querySelector(`.side-grp-items button[data-view="${v}"]`);
    if (!b) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
  }, vue);
  if (!clic) return { ok: false, grund: `aucune entree de menu ne porte data-view="${vue}"` };
  const r = await bis(page, (v) => {
    const b = document.querySelector(`.side-grp-items button[data-view="${v}"]`);
    return { on: !!(b && b.classList.contains("on")) };
  }, vue, (x) => x.on, 25);
  return { ok: r.ok, wie: "data-view",
    grund: r.ok ? undefined : `l entree « ${eintrag} » (data-view="${vue}") ne devient pas active en 25 s` };
}

/** Recharge la page APRES avoir attendu que les ecritures en vol soient
 *  parties (REZEPTE §7.16), puis attend le retour de la barre laterale.
 *  C est LUI qui fait la difference entre « React affiche » et « le serveur a
 *  garde » : la doctrine B laisse une saisie a l ecran pendant que son
 *  ecriture attend encore dans la file.
 *
 *  ET IL REFUSE DE RECHARGER PAR-DESSUS UNE ECRITURE. `schreibungenAbwarten`
 *  dit explicitement qu il a renonce (`ok:false`, avec le compte reste en vol
 *  et le cap atteint) — page gelee, ou file qui ne se vide pas. Recharger la
 *  dessus COUPE l ecriture : la preuve qu on allait prendre serait detruite par
 *  la sonde elle-meme, et le geste accuserait ensuite l app de « n avoir jamais
 *  ecrit ». On rend `gesperrt:true`, et l appelant conclut BLOCKED. */
async function neuLaden(page, o, vue, gruppe, eintrag) {
  const schreibungen = await schreibungenAbwarten(page, 240);
  if (!schreibungen.ok) {
    return { ok: false, gesperrt: true, schreibungen,
      grund: `${schreibungen.inFlight} ecriture(s) encore en vol (ou page sans reponse) apres ${schreibungen.sekunden} s : `
        + "rechargement REFUSE. La preuve du serveur ne peut pas etre prise sans detruire l ecriture qui l aurait fournie" };
  }
  await page.reload({ waitUntil: "networkidle2" });
  const da = await bis(page, () => ({ nav: !!document.querySelector("nav.side-nav") }), null, (x) => x.nav, 60);
  if (!da.ok) return { ok: false, grund: "aucune barre laterale 60 s apres le rechargement", schreibungen };
  await toastsHorchen(page);
  const nav = await zurAnsicht(page, o, vue, gruppe, eintrag);
  return { ok: !!nav.ok, grund: nav.grund, schreibungen, nav };
}

// ------------------------------------------------------------
//  LA BOITE DE LA MAISON (Bestaetigen.jsx). Un geste arrete sur une question
//  ne rend ni erreur ni compte : c est la premiere forme du faux vert de ce
//  lot (« Löschen » et « Lesung zurücknehmen » passent tous deux par elle).
//  On LIT la boite, on repond, et on attend qu elle DISPARAISSE.
// ------------------------------------------------------------
const modalLesen = (page) => page.evaluate(() => {
  const bg = document.querySelector(".modal-bg");
  const box = bg && bg.querySelector(".modal.frage-box");
  if (!box) return null;
  const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  const wort = box.querySelector("input.frage-voll[autocapitalize=characters]");
  const frei = [...box.querySelectorAll(".frage-blk input.frage-voll, .frage-blk textarea.frage-voll")].filter((e) => e !== wort)[0] || null;
  const prim = box.querySelector(".m-actions button.btn-prim");
  return {
    titel: n(box.querySelector(".modal-h b")),
    text: n(box.querySelector(".frage-t")),
    details: n(box.querySelector(".frage-det")),
    etikett: n(box.querySelector(".frage-blk .frage-lbl")),
    wortVerlangt: wort ? (wort.placeholder || "") : null,
    freitext: !!frei,
    okLabel: n(prim),
    okGesperrt: !!(prim && prim.disabled),
  };
});

async function modalAbwarten(page, sekunden = 12) {
  const fin = Date.now() + sekunden * 1000;
  for (;;) {
    const m = await modalLesen(page);
    if (m) return m;
    if (Date.now() > fin) return null;
    await warten(300);
  }
}

/** Repond OUI — A UNE BOITE IDENTIFIEE, et a aucune autre.
 *
 *  `erwartet` est obligatoire dans ce lot : `modalAbwarten` prend la PREMIERE
 *  `.modal-bg` du document, et rien ne dit que c est celle que ce geste vient
 *  d ouvrir. Une boite `gefahr:true` laissee ouverte par un geste anterieur ou
 *  par un autre onglet serait remplie de NOTRE motif et confirmee au bouton
 *  rouge : l objet detruit serait un objet TROUVE dans le monde, ce que l ordre
 *  du 13.09 interdit. Les deux boites de ce lot portent le TITRE de l annonce
 *  dans leur `.frage-t` (SchwarzesBrett l.82 et l.147 : `text: a && a.titel`),
 *  donc la MARKE du lancement : on l exige, sinon on ANNULE et on rend faux.
 *
 *  Le motif est ecrit dans le champ libre quand la boite en offre un ; le mot a
 *  retaper est relu dans son placeholder, jamais ecrit en dur (tt le traduit).
 *  Rend ce que la boite DISAIT : c est une piece du verdict, pas un detail. */
async function modalJa(page, { freitext = null, erwartet = null, sekunden = 12 } = {}) {
  const gelesen = await modalAbwarten(page, sekunden);
  if (!gelesen) return { ok: false, grund: "aucune boite de confirmation ne s est ouverte" };
  if (erwartet) {
    const saitEs = [gelesen.titel, gelesen.text, gelesen.details].some((s) => String(s || "").includes(erwartet));
    if (!saitEs) {
      const zu = await modalNein(page);
      return { ok: false, gelesen, fremd: true, abgebrochen: zu.ok,
        grund: `la boite ouverte ne parle pas de « ${erwartet} » mais de « ${gelesen.titel} / ${gelesen.text} » : `
          + "elle porte sur un objet que ce geste n a pas ouvert. Rien n a ete confirme"
          + (zu.ok ? " (la boite a ete refermee par « Abbrechen », sans rien commettre)" : " ; ELLE EST RESTEE OUVERTE") };
    }
  }
  // Le bouton FERME avant la saisie est un fait du document (« motif Pflicht »).
  const vorEingabe = { okGesperrt: gelesen.okGesperrt, okLabel: gelesen.okLabel };
  if (gelesen.wortVerlangt) {
    await page.evaluate((wort) => {
      const el = document.querySelector(".modal-bg input.frage-voll[autocapitalize=characters]");
      if (!el) return;
      el.focus();
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, String(wort));
      el.dispatchEvent(new Event("input", { bubbles: true }));
    }, gelesen.wortVerlangt);
    await warten(400);
  }
  if (gelesen.freitext && freitext != null) {
    await page.evaluate((txt) => {
      const wort = document.querySelector(".modal-bg input.frage-voll[autocapitalize=characters]");
      const el = [...document.querySelectorAll(".modal-bg .frage-blk input.frage-voll, .modal-bg .frage-blk textarea.frage-voll")].filter((e) => e !== wort)[0];
      if (!el) return;
      const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      el.focus();
      Object.getOwnPropertyDescriptor(proto, "value").set.call(el, String(txt));
      el.dispatchEvent(new Event("input", { bubbles: true }));
    }, freitext);
    await warten(300);
  }
  const nach = await modalLesen(page);
  if (nach && nach.okGesperrt) {
    return { ok: false, grund: `le bouton « ${nach.okLabel} » reste ferme apres la saisie exigee`, gelesen, vorEingabe };
  }
  const geklickt = await page.evaluate(() => {
    const b = document.querySelector(".modal-bg .m-actions button.btn-prim");
    if (!b || b.disabled) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
  });
  if (!geklickt) return { ok: false, grund: "le bouton primaire de la boite n est pas cliquable", gelesen, vorEingabe };
  for (let i = 0; i < 60; i++) {
    await warten(400);
    const nochDa = await page.evaluate(() => !!document.querySelector(".modal-bg .modal.frage-box"));
    if (!nochDa) return { ok: true, gelesen, vorEingabe };
  }
  return { ok: false, grund: "la boite ne se referme pas apres le clic (24 s)", gelesen, vorEingabe };
}

/** Referme une boite SANS rien commettre : le geste qu on fait quand on a
 *  voulu LIRE une porte sans la franchir. */
async function modalNein(page) {
  const gelesen = await modalLesen(page);
  await page.evaluate(() => {
    const b = document.querySelector(".modal-bg .m-actions button.btn-ghost") || document.querySelector(".modal-bg .m-x");
    if (b) b.click();
  });
  await warten(600);
  return { ok: await page.evaluate(() => !document.querySelector(".modal-bg .modal.frage-box")), gelesen };
}

// ============================================================
//  LES OUTILS DU SCHWARZEN BRETT
// ============================================================

/** Tout ce que la section du Brett montre : le formulaire de publication (il
 *  n existe que sous `darfVerwalten`), et chaque annonce avec son en-tete, sa
 *  ligne « ✎ Geändert am … », son pied (le compteur et la signature
 *  personnelle) et les boutons qu elle offre.
 *
 *  `gelesen` se lit sur `.wchip.green` du PIED, jamais sur un bouton : le
 *  bouton « gelesen & verstanden ✓ » PROPOSE l acte, la pastille le CONSTATE
 *  (2e forme du faux vert, 11.09).
 *
 *  `zaehler` VISE LE SECOND `.fns` DU PIED. Le pied en porte deux
 *  (SchwarzesBrett l.389-401) : d abord l auteur et sa date
 *  (« Lena Krüger · 07.10 »), puis, apres l espaceur `.grow` et sous
 *  `darfVerwalten`, le compteur (« 0/14 Disposition »). Un `querySelector(".fns")`
 *  rendait donc le nom de l auteur — une chaine immobile par construction, que
 *  le lot presentait comme la preuve qu une signature etait entree puis
 *  ressortie. `.grow ~ .fns` vise le bon. */
const brettLesen = (page) => page.evaluate(() => {
  const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  const sec = document.querySelector("section.sec.anschlaege");
  if (!sec) return { da: false };
  const form = sec.querySelector(".an-form:not(.an-bearb)");
  return {
    da: true,
    titel: n(sec.querySelector(".sec-t")),
    formular: !!form,
    felder: form ? {
      titel: !!form.querySelector("input.inp"),
      text: !!form.querySelector("textarea.inp"),
      zielgruppe: [...(form.querySelector("select.inp") || { options: [] }).options].map((o) => o.value),
      // Le LIBELLE de chaque option, releve AVANT toute ecriture : c est lui
      // qu on comparera a la pastille de l annonce publiee, puisque la pastille
      // rend `zielgruppeLabel(a.zielgruppe)`, c est-a-dire le meme tt() que
      // l option (SchwarzesBrett l.19-23 et l.236-237).
      zielgruppeOptionen: [...(form.querySelector("select.inp") || { options: [] }).options]
        // `o.text` et non `innerText` : une option d un <select> ferme n est pas
        // rendue, et `innerText` y revient vide (le faux vert de la lecture nulle).
        .map((o) => ({ wert: o.value, text: String(o.text || "").replace(/\s+/g, " ").trim() })),
      zielgruppeWert: (form.querySelector("select.inp") || {}).value || null,
      datum: !!form.querySelector(".datum-feld input[type=date]"),
      anhang: !!form.querySelector("button.btn-ghost.sm"),
      veroeffentlichen: !!form.querySelector("button.btn-prim"),
    } : null,
    leer: !!sec.querySelector(".an-liste .empty"),
    anzahl: sec.querySelectorAll(".an-liste .an-item").length,
    eintraege: [...sec.querySelectorAll(".an-liste .an-item")].map((a) => {
      const h = a.querySelector(".an-item-h");
      const f = a.querySelector(".an-item-f");
      const offen = a.querySelector(".an-offene");
      return {
        titel: n(a.querySelector(".an-item-titel")),
        zielgruppe: n(h && h.querySelector(".wchip")),
        gueltig: n(h && h.querySelector(".fns")),
        text: n(a.querySelector(".an-item-text")),
        geaendert: n(a.querySelector(".an-geaendert")) || null,
        // Le pied : le compteur de lecture, puis MA signature.
        fuss: n(f),
        autorZeile: n(f && f.querySelector(".fns")),
        zaehler: n(f && f.querySelector(".grow ~ .fns")),
        gelesen: !!(f && f.querySelector(".wchip.green")),
        zurueckKnopf: !!(f && f.querySelector(".wchip.green + button.linkbtn")),
        lesenKnopf: !!(f && !f.querySelector(".wchip.green") && f.querySelector("button.linkbtn")),
        bearbeiten: !!(h && h.querySelector("button.btn-ghost.sm")),
        loeschen: !!(h && h.querySelector("button.edp-del")),
        // La relance : elle n existe que s il reste des retardataires.
        offeneZeile: n(offen && offen.querySelector("button.linkbtn")) || null,
        erinnernKnopf: !!(offen && offen.querySelector("button.btn-ghost.sm")),
        offeneNamen: n(a.querySelector(".an-offene-namen")) || null,
      };
    }),
  };
});

const eintragVon = (brett, marke) => ((brett && brett.eintraege) || []).find((e) => String(e.titel).includes(marke)) || null;

/** Le Brett, atteint et rendu. On attend la SECTION, pas un titre traduit. */
async function zumBrett(page, o) {
  const nav = await zurAnsicht(page, o, "msgs", "KOMMUNIKATION", "Mitteilungen");
  const da = await bis(page, () => ({ sec: !!document.querySelector("section.sec.anschlaege") }), null, (x) => x.sec, 30);
  if (!da.ok) {
    return { ok: false, nav,
      grund: `ecran Mitteilungen non atteint : ${(nav && nav.grund) || "aucune `section.sec.anschlaege` apres 30 s"}` };
  }
  await toastsHorchen(page);
  return { ok: true, nav };
}

/** Clique « ✎ » ou « × » de l annonce dont le titre porte `marke`. On vise la
 *  FEUILLE (le bouton lui-meme), dans l en-tete de CETTE annonce : un `div`
 *  parent au meme texte recevrait le clic sans que React appelle rien
 *  (REZEPTE §7.12). */
async function brettAktion(page, marke, was) {
  return page.evaluate(({ marke, was }) => {
    const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
    const a = [...document.querySelectorAll("section.sec.anschlaege .an-item")]
      .find((x) => n(x.querySelector(".an-item-titel")).includes(marke));
    if (!a) return { ok: false, grund: `aucune annonce ne porte « ${marke} »` };
    const h = a.querySelector(".an-item-h");
    const b = was === "bearbeiten" ? h.querySelector("button.btn-ghost.sm") : h.querySelector("button.edp-del");
    if (!b) return { ok: false, grund: `l annonce ne porte pas le bouton « ${was === "bearbeiten" ? "✎" : "×"} »` };
    if (b.disabled) return { ok: false, grund: `le bouton « ${was} » est desactive` };
    const r = b.getBoundingClientRect();
    if (!(r.width > 0 && r.height > 0)) return { ok: false, grund: `le bouton « ${was} » est rendu hors ecran (${Math.round(r.width)}x${Math.round(r.height)})` };
    b.scrollIntoView({ block: "center", behavior: "instant" });
    b.click();
    return { ok: true };
  }, { marke, was });
}

/** Clique un bouton du PIED de l annonce : `lesen` (gelesen & verstanden ✓),
 *  `zurueck` (↩ apres la signature) ou `erinnern` / `offene` (la relance).
 *  Chaque cible est designee par sa POSITION dans le pied, jamais par son mot. */
async function brettFussAktion(page, marke, was) {
  return page.evaluate(({ marke, was }) => {
    const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
    const a = [...document.querySelectorAll("section.sec.anschlaege .an-item")]
      .find((x) => n(x.querySelector(".an-item-titel")).includes(marke));
    if (!a) return { ok: false, grund: `aucune annonce ne porte « ${marke} »` };
    const f = a.querySelector(".an-item-f");
    const offen = a.querySelector(".an-offene");
    let b = null;
    if (was === "lesen") b = f && !f.querySelector(".wchip.green") ? f.querySelector("button.linkbtn") : null;
    if (was === "zurueck") b = f ? f.querySelector(".wchip.green + button.linkbtn") : null;
    if (was === "offene") b = offen ? offen.querySelector("button.linkbtn") : null;
    if (was === "erinnern") b = offen ? offen.querySelector("button.btn-ghost.sm") : null;
    if (!b) return { ok: false, grund: `le bouton « ${was} » n est pas offert sur cette annonce` };
    if (b.disabled) return { ok: false, grund: `le bouton « ${was} » est desactive` };
    const r = b.getBoundingClientRect();
    if (!(r.width > 0 && r.height > 0)) return { ok: false, grund: `le bouton « ${was} » est rendu hors ecran` };
    b.scrollIntoView({ block: "center", behavior: "instant" });
    b.click();
    return { ok: true, text: n(b) };
  }, { marke, was });
}

/** PUBLIER : les quatre champs, puis « Veröffentlichen », puis la relecture de
 *  la liste. Les champs sont CONTROLES par React : chacun se pose dans son
 *  propre appel, avec une respiration, sinon les gestionnaires partagent la
 *  meme fermeture et seul le dernier survit.
 *
 *  AUCUN CHAMP N A LE DROIT D ECHOUER EN SILENCE. `feldSetzen` rend TROIS
 *  valeurs (_rz-el-gemeinsam.mjs l.147-170) : `true`, `false` quand l element
 *  est absent, et « option-absente » pour un <select> sans cette valeur. Ne
 *  tester que « option-absente » laissait passer le `false` — et le selecteur
 *  reste alors sur son etat de depart, « alle » (SchwarzesBrett l.36), ce qui
 *  fait partir l avis vers les quinze Mitarbeiter de la campagne. Toute valeur
 *  autre que `true` est donc FATALE, pour les quatre champs. */
async function aushangVeroeffentlichen(page, { titel, text }) {
  const F = "section.sec.anschlaege .an-form:not(.an-bearb)";
  const gesetzt = {};
  gesetzt.titel = await feldSetzen(page, `${F} input.inp`, titel);
  await warten(350);
  gesetzt.text = await feldSetzen(page, `${F} textarea.inp`, text);
  await warten(350);
  {
    const r = await waehlen(page, null, ZIEL_WAHL, ZIELGRUPPEN_IDS.indexOf(ZIELGRUPPE), { marke: "pm-zielgruppe" });
    gesetzt.zielgruppe = r.ok ? true : (r.grund || false);
  }
  await warten(350);
  gesetzt.gueltigBis = await feldSetzen(page, `${F} .datum-feld input[type=date]`, GUELTIG_BIS);
  await warten(350);
  if (gesetzt.titel !== true || gesetzt.text !== true) {
    return { ok: false, gesetzt, grund: "le champ « Titel » ou « Text » du formulaire de publication ne se laisse pas remplir" };
  }
  if (gesetzt.zielgruppe === "option-absente") {
    return { ok: false, gesetzt, grund: `le selecteur de Zielgruppe n offre aucune option de valeur « ${ZIELGRUPPE} »` };
  }
  if (gesetzt.zielgruppe !== true) {
    return { ok: false, gesetzt,
      grund: `le selecteur de Zielgruppe ne se laisse pas poser sur « ${ZIELGRUPPE} » (feldSetzen a rendu `
        + `${JSON.stringify(gesetzt.zielgruppe)}) : publier maintenant enverrait l avis a « alle », donc une cloche a `
        + "chacun des quinze Mitarbeiter du monde VT2609. Rien n a ete publie" };
  }
  if (gesetzt.gueltigBis !== true) {
    return { ok: false, gesetzt,
      grund: `le champ « Gültig bis » (${F} .datum-feld input[type=date]) n est pas rendu ou ne se laisse pas remplir `
        + `(feldSetzen a rendu ${JSON.stringify(gesetzt.gueltigBis)}) : la fonction ne peut pas etre jouee entiere` };
  }
  // LA DERNIERE PORTE AVANT LE MONDE. Ici on ne mesure pas un verdict — un
  // <select> controle par React redit la valeur qu on vient d y poser, la
  // doctrine le dit — on PROTEGE : si le selecteur ne porte meme pas « dispo »
  // dans le DOM, il est certain que l avis partirait ailleurs.
  // 09.10.2026 : le bouton de la JosanWahl dit le LIBELLE ; la valeur se
  // retrouve par le rang de ce libelle dans la feuille.
  const ziel = await (async () => {
    const w = await lireWahl(page, ZIEL_WAHL);
    if (!w.ok) return null;
    if (w.art === "nativ") return { wert: w.wert, label: w.text };
    const opts = await zielgruppeOptionen(page);
    const t = opts.find((x) => x.text === w.text);
    return { wert: t ? t.wert : null, label: w.text };
  })();
  if (!ziel || ziel.wert !== ZIELGRUPPE) {
    return { ok: false, gesetzt, ziel,
      grund: `le selecteur de Zielgruppe porte « ${ziel ? ziel.wert : "aucun selecteur"} » et non « ${ZIELGRUPPE} » : `
        + "publication refusee, une cloche serait partie vers les quinze Mitarbeiter de la campagne" };
  }
  gesetzt.zielgruppeLabel = ziel.label;
  await toasts(page);
  const geklickt = await klickSelektor(page, `${F} button.btn-prim`);
  if (!geklickt) return { ok: false, gesetzt, grund: "le bouton « Veröffentlichen » (.an-form button.btn-prim) n est pas cliquable" };
  // On mesure l EFFET : l annonce parait-elle dans la liste ?
  const da = await bis(page, (m) => {
    const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
    const items = [...document.querySelectorAll("section.sec.anschlaege .an-liste .an-item")];
    const a = items.find((x) => n(x.querySelector(".an-item-titel")).includes(m));
    return { da: !!a, anzahl: items.length };
  }, MARKE, (x) => x.da, 30);
  const gesehen = await toasts(page);
  if (!da.ok) {
    return { ok: false, gesetzt, toasts: gesehen,
      grund: istKollision(gesehen)
        ? "collision d ecriture au Schwarzen Brett (REZEPTE §6.4) : l annonce n est pas parue en 30 s"
        : `l annonce « ${titel} » ne parait pas dans « .an-liste » 30 s apres « Veröffentlichen »`
          + (fehlerToast(gesehen) ? ` · toast err : « ${fehlerToast(gesehen).text} »` : "") };
  }
  return { ok: true, gesetzt, toasts: gesehen };
}

/** L annonce de CE lancement, publiee si elle manque : un lancement partiel
 *  (be-lauf --anker pm-aushang-suivi) doit pouvoir jouer son geste seul. */
async function aushangSicherstellen(page, o) {
  const brett = await zumBrett(page, o);
  if (!brett.ok) return { ok: false, grund: brett.grund };
  let lu = await brettLesen(page);
  if (eintragVon(lu, MARKE)) return { ok: true, brett: lu, wie: "deja publie par ce lancement" };
  if (!lu.formular) {
    return { ok: false, brett: lu,
      grund: "le formulaire de publication n est pas rendu : impossible de fabriquer l annonce d essai que ce geste corrige" };
  }
  const pub = await aushangVeroeffentlichen(page, { titel: AUSHANG_TITEL, text: AUSHANG_TEXT });
  if (!pub.ok) return { ok: false, grund: pub.grund, pub };
  lu = await brettLesen(page);
  return { ok: true, brett: lu, wie: "publie a l instant pour ce geste" };
}

/** RETIRE L ANNONCE DE CE LANCEMENT — et elle seule.
 *
 *  Le seul objet que ce lot ait le droit de defaire est celui qu il a
 *  fabrique : il se reconnait a sa MARKE, qui survit au changement de titre de
 *  « Ändern ». Aucune annonce de la campagne ne porte cette marque, donc aucune
 *  ne peut etre atteinte ici — et la boite de confirmation est en plus exigee
 *  sur cette marque (`erwartet`), de sorte qu une boite ouverte sur un AUTRE
 *  objet est annulee au lieu d etre confirmee.
 *
 *  S il n y a rien a retirer, c est un succes, pas une erreur : un lancement
 *  qui s est arrete avant de publier n a rien laisse. */
async function aushangAufraeumen(page, o) {
  try {
    const b = await zumBrett(page, o);
    if (!b.ok) return { ok: false, grund: `Brett non atteint pour le retrait : ${b.grund}` };
    if (!eintragVon(await brettLesen(page), MARKE)) return { ok: true, wie: "rien a retirer" };
    const k = await brettAktion(page, MARKE, "loeschen");
    if (!k.ok) return { ok: false, grund: `« × » : ${k.grund}` };
    const box = await modalJa(page, { freitext: LOESCH_GRUND, erwartet: MARKE, sekunden: 15 });
    if (!box.ok) {
      await modalNein(page);
      return { ok: false, grund: `la boite « Diesen Anschlag löschen? » : ${box.grund}` };
    }
    const fort = await bis(page, (m) => {
      const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
      const items = [...document.querySelectorAll("section.sec.anschlaege .an-liste .an-item")];
      return { da: items.some((x) => n(x.querySelector(".an-item-titel")).includes(m)), anzahl: items.length };
    }, MARKE, (x) => !x.da, 30);
    if (!fort.ok) return { ok: false, grund: "l annonce est toujours au Brett 30 s apres la confirmation du retrait", gelesen: fort.lu };
    return { ok: true, wie: "retiree", anzahl_nachher: fort.lu && fort.lu.anzahl };
  } catch (e) {
    return { ok: false, grund: `le retrait a leve une exception : ${String((e && e.message) || e).slice(0, 180)}` };
  }
}

/** Joue `fn`, PUIS retire l annonce de ce lancement — sur tous les chemins de
 *  sortie, y compris les FAIL, les BLOCKED et une exception. L en-tete promet
 *  que le geste de suivi retire ce qu il a publie : sans cette enveloppe, la
 *  promesse ne valait que pour le chemin heureux, et neuf sorties anticipees
 *  laissaient un Aushang definitif au Brett de la campagne. */
async function mitAufraeumen(page, o, fn) {
  let ergebnis;
  try {
    ergebnis = await fn();
  } catch (e) {
    ergebnis = { statut: "FAIL", lu: null, grund: `exception dans la recette : ${String((e && e.message) || e).slice(0, 200)}` };
  }
  if (!ergebnis || typeof ergebnis !== "object") ergebnis = { statut: "FAIL", lu: null, grund: "la recette n a rien rendu" };
  const weg = await aushangAufraeumen(page, o);
  const basis = ergebnis.lu && typeof ergebnis.lu === "object" && !Array.isArray(ergebnis.lu) ? ergebnis.lu : { gelesen: ergebnis.lu };
  basis.aufraeumen = weg;
  basis.rest = weg.ok
    ? REST_GLOCKEN
    : `LE RETRAIT N A PAS PU ETRE CONFIRME (${weg.grund}). Si ce lancement a publie, « ${AUSHANG_TITEL} » ou sa version `
      + "« (korrigiert) » reste au Schwarzen Brett de la campagne et doit etre effacee a la main ; si la publication n a "
      + `jamais eu lieu, il n y a rien a retirer — la sonde ne peut pas le dire d ici. · ${REST_GLOCKEN}`;
  return { ...ergebnis, lu: basis };
}

// ============================================================
//  LES OUTILS DU BAUSTELLEN-POSTFACH
// ============================================================

/** L ecran du Postfach, tel qu il se donne a une LECTRICE : le Kasten choisi,
 *  ses sections (par leur EMOJI, que tt() ne traduit pas), le panneau
 *  d ecriture (qui ne doit pas etre la), et la matiere du dossier. */
const postfachLesen = (page) => page.evaluate(() => {
  const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  const wurzel = document.querySelector(".ln-mgmt");
  if (!wurzel) return { da: false };
  const sel = wurzel.querySelector(".plan-toolbar select.inp");
  const karte = wurzel.querySelector(".ln-card");
  const sektionen = [...wurzel.querySelectorAll("section.sec")].map((s) => ({
    ic: n(s.querySelector(".sec-n")), t: n(s.querySelector(".sec-t")), chip: n(s.querySelector(".sec-act")),
  }));
  const sek = (ic) => sektionen.find((s) => s.ic === ic) || null;
  const tabelle = (ic) => {
    const s = [...wurzel.querySelectorAll("section.sec")].find((x) => n(x.querySelector(".sec-n")) === ic);
    const t = s && s.querySelector("table");
    if (!t) return null;
    return {
      kopf: [...t.querySelectorAll("thead th")].map((th) => n(th)),
      zeilen: [...t.querySelectorAll("tbody tr")].slice(0, 8).map((tr) => [...tr.querySelectorAll("td,th")].map((td) => n(td))),
      gesamt: t.querySelectorAll("tbody tr").length,
    };
  };
  return {
    da: true,
    leer: n(wurzel.querySelector(":scope > .empty")) || null,
    // 09.10.2026 : sous la JosanWahl, le libelle seul (le nombre d options
    // n est pas dans le DOM ferme).
    auswahl: sel ? { wert: sel.value, text: n([...sel.options].find((o) => o.value === sel.value)), anzahl: sel.options.length }
      : (wurzel.querySelector(".plan-toolbar .jw-knopf .jw-wert")
        ? { wert: null, text: n(wurzel.querySelector(".plan-toolbar .jw-knopf .jw-wert")), anzahl: null } : null),
    kasten: karte ? {
      titel: n(karte.querySelector(".ln-card-t")),
      kopfzeile: n(karte.querySelector(".ln-card-g")),
      chips: [...karte.querySelectorAll(".ln-card-h .wchip")].map((c) => n(c)),
      nummern: [...karte.querySelectorAll(".wchip.blue, .wchip.amber")].map((c) => n(c)).slice(0, 8),
      team: [...karte.querySelectorAll(".team-pill")].map((p) => n(p)).slice(0, 12),
      download: !!karte.querySelector(".kf-lt-akt button"),
    } : null,
    // Ce qui NE DOIT PAS etre la : le panneau d ajout de pieces.
    dokumentHinzufuegen: sektionen.some((s) => s.ic === "➕"),
    schreibKnopfe: wurzel.querySelectorAll("input[type=file]").length,
    sektionen,
    ln: tabelle("✅"),
    kraftstoff: tabelle("⛽"),
    material: sek("📦"),
    fotos: sek("📷"),
    ereignisse: sek("⟲"),
    kommunikation: sek("💬"),
  };
});

/** Choisit dans le selecteur la premiere Baustelle dont le libelle contient
 *  l un des noms donnes. L option porte « <titre> · <date> · <client> » : on
 *  compare donc en SOUS-CHAINE, jamais a l egalite. */
async function postfachWaehlen(page, namen) {
  // 09.10.2026, audit lot 1 : le choix de la Baustelle est une JosanWahl
  // (clause 459), dans le label « 🗂 Baustelle » de `.plan-toolbar` ; la
  // voie native ci dessous ne trouvait plus rien et le geste restait
  // BLOCKED. Meme loi qu avant : la premiere option qui CONTIENT un nom.
  const PF_BST = { innerhalb: { sel: ".ln-mgmt .plan-toolbar label", hat: "select, .jw-knopf", text: "🗂", genau: false, selbst: true }, index: 0 };
  const jw = await page.evaluate(() => !document.querySelector(".ln-mgmt .plan-toolbar select.inp") && !!document.querySelector(".ln-mgmt .plan-toolbar .jw-knopf"));
  if (jw) {
    const alle = await wahlOptionenLesen(page, PF_BST);
    if (!alle.ok) return { ok: false, grund: `le selecteur de Baustelle ne se lit pas : ${alle.grund}` };
    const optionen = (alle.optionen || []).map((x) => ({ wert: null, text: nn(x.text) }));
    const vorher = await lireWahl(page, PF_BST);
    for (const gesucht of namen) {
      const i = optionen.findIndex((x) => x.text.includes(gesucht));
      if (i < 0) continue;
      if (vorher.ok && nn(vorher.text) === optionen[i].text) return { ok: true, gewaehlt: optionen[i], wie: "deja choisie" };
      const r = await waehlen(page, null, PF_BST, i, { marke: "pm-postfach-baustelle" });
      if (!r.ok) return { ok: false, grund: r.grund };
      return { ok: true, gewaehlt: { wert: null, text: nn(r.text) }, wie: "choisie" };
    }
    return { ok: false, grund: "aucune des Baustellen du monde VT2609 n est dans le selecteur",
      optionen: optionen.slice(0, 10).map((x) => x.text) };
  }
  return page.evaluate((liste) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sel = document.querySelector(".ln-mgmt .plan-toolbar select.inp");
    if (!sel) return { ok: false, grund: "aucun selecteur de Baustelle sur l ecran Baustellen-Postfach" };
    const optionen = [...sel.options].map((o) => ({ wert: o.value, text: n(o.text) }));
    for (const gesucht of liste) {
      const treffer = optionen.find((o) => o.text.includes(gesucht));
      if (!treffer) continue;
      if (sel.value === treffer.wert) return { ok: true, gewaehlt: treffer, wie: "deja choisie" };
      Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(sel, treffer.wert);
      sel.dispatchEvent(new Event("change", { bubbles: true }));
      return { ok: true, gewaehlt: treffer, wie: "choisie" };
    }
    return { ok: false, grund: "aucune des Baustellen du monde VT2609 n est dans le selecteur",
      optionen: optionen.slice(0, 10).map((o) => o.text) };
  }, namen);
}

// ============================================================
//  LES OUTILS DE LA RENTABILITAET
// ============================================================

/** La table des chantiers, son pied de somme, et ce que l ecran DIT autour :
 *  la periode active, la pastille du carburant, les deux bandeaux qui avouent
 *  une paie inconnue (13.09, classe A). Les montants sont rendus TELS QUELS,
 *  avec leur espace insecable : on ne les compare a rien, on les relit. */
const rentabLesen = (page) => page.evaluate(() => {
  const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  const t = document.querySelector("table.tbl.st-rent");
  const period = document.querySelector(".st-period");
  return {
    // La section 📈 porte le tableau ; le cockpit 🎛 la coiffe sur la meme vue.
    sektionen: [...document.querySelectorAll("section.sec .sec-h")].map((h) => ({
      ic: n(h.querySelector(".sec-n")), t: n(h.querySelector(".sec-t")),
    })).slice(0, 12),
    periode: period ? {
      knoepfe: [...period.querySelectorAll(".seg button")].map((b) => n(b)),
      aktivIndex: [...period.querySelectorAll(".seg button")].findIndex((b) => b.classList.contains("on")),
      titel: n(period.querySelector(".st-nav b")),
    } : null,
    pauschal: n(document.querySelector(".st-pausch")) || null,
    ohneLohn: n(document.querySelector('[data-testid="renta-ohne-lohn"]')) || null,
    ausAgregat: n(document.querySelector('[data-testid="renta-aus-agregat"]')) || null,
    leer: n(document.querySelector(".st-rent")) ? null : n([...document.querySelectorAll(".empty")].find((e) => (e.innerText || "").length > 5)),
    tabelle: t ? {
      kopf: [...t.querySelectorAll("thead th")].map((th) => n(th)),
      zeilen: [...t.querySelectorAll("tbody tr")].map((tr) => [...tr.querySelectorAll("td")].map((td) => n(td))),
      summe: [...(t.querySelector("tfoot tr.st-sum") || { children: [] }).children].map((td) => n(td)),
    } : null,
  };
});

/** Bascule la periode sur son n-ieme bouton (PERIODEN = tag, woche, monat,
 *  jahr : l ORDRE est du code, le LIBELLE est traduit). */
async function periodeWaehlen(page, index) {
  return page.evaluate((i) => {
    const b = [...document.querySelectorAll(".st-period .seg button")][i];
    if (!b) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
  }, index);
}

// ============================================================
//  LA TABLE DES GESTES
//
//  L ORDRE COMPTE : « Veröffentlichen » fabrique l objet que le suivi corrige,
//  signe, desigme, relance et efface. Les deux lectures qui suivent ne
//  dependent de rien.
// ============================================================
export const GESTE = {

  // ----------------------------------------------------------
  //  S177 · Schwarzes Brett › Veröffentlichen.
  //
  //  Fiche : ecran SchwarzesBrett, formulaire titre / texte / Zielgruppe /
  //  date de fin / piece jointe, puis la porte `anschlaegeRepository.erstellen`
  //  (repository.js l.71-111) dont `rollenSperre` revalide le droit COTE
  //  SERVEUR (l.59-64, correction S72). Le droit du Projektmanager est ecrit
  //  dans la matrice depuis le 05.09 (roles.js, SCHREIB_BEREICHE.anschlaege,
  //  scenario S92 nomme en toutes lettres) et l ecran pose la MEME question
  //  (App.jsx l.8706 : darfVerwalten={darfSchreiben("anschlaege", drole,
  //  brettRechte)}).
  //
  //  CE QU ON RELIT, ET DANS QUEL ORDRE :
  //   ① l annonce parait dans `.an-liste` avec le titre ET le texte saisis ;
  //   ② sa date de fin se relit « bis 31.10.2026 », en JJ.MM.AAAA (revDatum) ;
  //   ③ le compteur du pied existe : la Zielgruppe « dispo » a bien produit un
  //      denominateur, donc l avis VISE quelqu un (n°61 : un denominateur nul
  //      fait disparaitre le rapport) ;
  //   ④ et surtout, APRES RECHARGEMENT elle est toujours la : c est la seule
  //      preuve que l ecriture est partie du navigateur (doctrine B).
  //
  //  LA ZIELGRUPPE SE JUGE SANS ECRIRE UN SEUL MOT ALLEMAND. `zielgruppeLabel`
  //  passe par tt() et sort traduit : on ne peut pas le comparer a « Disposition
  //  (alle Profile) ». Mais le LIBELLE de l option « dispo » est releve dans le
  //  selecteur AVANT toute ecriture, et la pastille de l annonce rend le MEME
  //  tt() (SchwarzesBrett l.19-23 et l.300) : les deux se comparent l un a
  //  l autre, dans la langue du poste, quelle qu elle soit. C est la seule
  //  lecture qui dise ou l avis est REELLEMENT parti — et le formulaire s ouvre
  //  sur « alle », c est-a-dire sur les quinze Mitarbeiter du monde.
  //
  //  CE GESTE LAISSE SON ANNONCE DEBOUT : « pm-aushang-suivi » la corrige, la
  //  signe, la relance puis l efface. Un lancement partiel qui ne joue que
  //  celui-ci laisse donc un Aushang au Brett ; `lu.rest` le dit.
  // ----------------------------------------------------------
  "pm-aushang-veroeffentlichen": async (page, o) => {
    const brett = await zumBrett(page, o);
    if (!brett.ok) return { statut: "BLOCKED", lu: { nav: brett.nav }, grund: brett.grund };

    const vorher = await brettLesen(page);
    if (!vorher.da) return { statut: "BLOCKED", lu: null, grund: "aucune `section.sec.anschlaege` sur l ecran Mitteilungen" };
    // Les options de la JosanWahl ne sont pas dans le DOM ferme : on les lit
    // dans sa feuille, AVANT toute ecriture, comme le faisait la lecture native.
    if (vorher.felder && !(vorher.felder.zielgruppe || []).length) {
      const z = await zielgruppeOptionen(page);
      vorher.felder.zielgruppe = z.map((x) => x.wert);
      vorher.felder.zielgruppeOptionen = z;
    }
    if (!vorher.formular) {
      return { statut: "BLOCKED", lu: vorher,
        grund: "le formulaire de publication (`.an-form`, « Titel des Anschlags » + « Veröffentlichen ») n est pas rendu. "
          + "Il l est sous darfVerwalten = darfSchreiben(\"anschlaege\", drole, brettRechte) (App.jsx l.8706) ; le profil "
          + "`projektmanager` est dans le standard du domaine depuis le 05.09 (roles.js, S92). S il manque ici, la matrice "
          + "des Schreibrechte a ete reglee autrement dans les Stammdaten" };
    }
    if (!vorher.felder || !vorher.felder.veroeffentlichen) {
      return { statut: "BLOCKED", lu: vorher, grund: "le formulaire est rendu mais ne porte aucun bouton primaire « Veröffentlichen »" };
    }

    const pub = await aushangVeroeffentlichen(page, { titel: AUSHANG_TITEL, text: AUSHANG_TEXT });
    if (!pub.ok) {
      // Un formulaire qui ne se laisse pas remplir est une panne d instrument,
      // pas un refus de l app : rien n a ete publie, rien n a ete detruit.
      const instrument = /ne se laisse pas (remplir|poser)|n est pas rendu|publication refusee|n offre aucune option/.test(String(pub.grund));
      const statut = /collision/.test(String(pub.grund)) || instrument ? "BLOCKED" : "FAIL";
      return { statut, lu: { vorher, pub }, grund: pub.grund };
    }

    const nach = await brettLesen(page);
    const eintrag = eintragVon(nach, MARKE);
    if (!eintrag) {
      return { statut: "FAIL", lu: { vorher, nach }, grund: `l annonce « ${AUSHANG_TITEL} » a paru puis a disparu de la liste avant la relecture` };
    }
    if (!String(eintrag.text).includes(MARKE)) {
      return { statut: "FAIL", lu: { eintrag },
        grund: `l annonce parait mais son texte n est pas celui qui a ete saisi : « ${eintrag.text} »` };
    }
    // ② la date de fin, en JJ.MM.AAAA (revDatum, SchwarzesBrett l.24) et jamais
    //    sur deux chiffres d annee : « 31.10.2026 ».includes(« 31.10.26 ») est
    //    FAUX, et c est ainsi qu on lit une absence la ou il y a une date.
    //    La comparaison est INCONDITIONNELLE : la garde
    //    `pub.gesetzt.gueltigBis === true` faisait de l echec du champ une
    //    PORTE DE SORTIE — un champ non ecrit sautait son propre controle et le
    //    geste sortait en PASS avec `gueltig_bis_stimmt: false` dans son
    //    rapport, un vert qui contenait son dementi. Le champ est desormais
    //    juge dans `aushangVeroeffentlichen`, avec les trois autres.
    const datumErwartet = "31.10.2026";
    const datumDa = String(eintrag.gueltig).includes(datumErwartet);
    if (!datumDa) {
      return { statut: "FAIL", lu: { eintrag, gesetzt: pub.gesetzt },
        grund: `le champ « Gültig bis » a accepte ${GUELTIG_BIS} mais l en-tete de l annonce ne le redit pas : `
          + `lu « ${eintrag.gueltig || "rien"} », attendu « bis ${datumErwartet} »` };
    }

    // ②bis LA CIBLE, RELUE DANS LA PASTILLE. Le libelle de l option « dispo »
    //    a ete releve AVANT toute ecriture (`vorher.felder.zielgruppeOptionen`)
    //    et la pastille rend le MEME tt() (SchwarzesBrett l.19-23, l.300). Les
    //    comparer est la seule lecture qui dise ou l avis est REELLEMENT parti :
    //    si la pastille dit « Alle », quinze Mitarbeiter viennent de recevoir
    //    une cloche, et cela doit rougir, fort.
    //    La pastille passe par un CSS en capitales (« DISPOSITION (ALLE
    //    PROFILE) ») et innerText rend ce que le CSS montre : on compare sans
    //    la casse, un autre MOT reste un FAIL (forme connue : un format qui ne
    //    colle pas se lit comme une absence).
    const zielOption = ((vorher.felder && vorher.felder.zielgruppeOptionen) || []).find((x) => x.wert === ZIELGRUPPE) || null;
    const zielChip = nn(eintrag.zielgruppe);
    const ohneKasse = (s) => nn(s).toLocaleLowerCase("de");
    if (zielOption && zielOption.text && zielChip && ohneKasse(zielChip) !== ohneKasse(zielOption.text)) {
      return { statut: "FAIL", lu: { eintrag, zielgruppe_erwartet: zielOption, zielgruppe_chip: zielChip, gesetzt: pub.gesetzt },
        grund: `l annonce est parue avec la Zielgruppe « ${zielChip} » alors que « ${ZIELGRUPPE} » avait ete pose `
          + `(libelle attendu « ${zielOption.text} »). L avis vise donc une population plus large que voulu : si c est `
          + "« Alle » ou « Alle Mitarbeiter », une cloche vient de partir vers chacun des quinze Mitarbeiter du monde "
          + "VT2609 (anschlagEmpfaenger, logic.js l.71-93), et rien ne la retracte" };
    }

    // ④ LA PREUVE QUI COMPTE : apres rechargement, l annonce est toujours la.
    const retour = await neuLaden(page, o, "msgs", "KOMMUNIKATION", "Mitteilungen");
    if (retour.gesperrt) {
      // Le rechargement a ete REFUSE : la file d ecriture n etait pas vide. Ce
      // n est pas un defaut de l app — c est la preuve du serveur qu on ne peut
      // pas prendre sans detruire l ecriture. L annonce est a l ecran, publiee
      // et relue ; ce qui manque, c est le tour de vis.
      return { statut: "BLOCKED", lu: { eintrag, retour, rest: REST_AUSHANG },
        grund: `la preuve « apres rechargement » n a pas pu etre prise : ${retour.grund}` };
    }
    if (!retour.ok) {
      return { statut: "BLOCKED", lu: { eintrag, retour, rest: REST_AUSHANG },
        grund: `apres rechargement, l ecran Mitteilungen n est pas revenu : ${retour.grund}. C est la sonde qui n a pas `
          + "retrouve son ecran, pas l app qui a perdu l annonce : le verdict sur l ecriture reste a prendre" };
    }
    const dauerhaft = await bis(page, (m) => {
      const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
      const items = [...document.querySelectorAll("section.sec.anschlaege .an-liste .an-item")];
      const a = items.find((x) => n(x.querySelector(".an-item-titel")).includes(m));
      return { da: !!a, anzahl: items.length };
    }, MARKE, (x) => x.da, 30);
    if (!dauerhaft.ok) {
      return { statut: "FAIL", lu: { eintrag, nach_neuladen: dauerhaft.lu, schreibungen: retour.schreibungen },
        grund: `l annonce « ${AUSHANG_TITEL} » n est plus au Brett apres rechargement : l ecriture n est jamais partie du navigateur` };
    }
    const endlich = eintragVon(await brettLesen(page), MARKE) || eintrag;

    return { statut: "PASS", lu: {
      titel: AUSHANG_TITEL,
      text_gesetzt: AUSHANG_TEXT,
      zielgruppe_wert: ZIELGRUPPE,
      zielgruppe_optionen: vorher.felder.zielgruppe,
      zielgruppe_label_erwartet: zielOption && zielOption.text,
      zielgruppe_selector_vor_klick: pub.gesetzt.zielgruppeLabel,
      zielgruppe_chip: endlich.zielgruppe,
      gueltig_bis_gesetzt: GUELTIG_BIS,
      gueltig_bis_gelesen: endlich.gueltig,
      gueltig_bis_stimmt: datumDa,
      text_gelesen: endlich.text,
      zaehler: endlich.zaehler,
      angesprochen: endlich.lesenKnopf || endlich.gelesen,
      anzahl_vorher: vorher.anzahl,
      anzahl_nach_neuladen: dauerhaft.lu && dauerhaft.lu.anzahl,
      nach_neuladen_da: true,
      schreibungen: retour.schreibungen,
      toasts: pub.toasts,
      // CE GESTE NE FAIT PAS LE MENAGE, ET IL LE DIT.
      rest: REST_AUSHANG,
    } };
  },

  // ----------------------------------------------------------
  //  S177 · Schwarzes Brett › Ändern / Löschen / Lesung zurücknehmen /
  //  Erinnern. QUATRE actes, joues dans l ordre qui les rend tous possibles.
  //
  //  Fiche :
  //   · Ändern (motif Pflicht, repository.js l.143-214) : les signatures
  //     RESTENT, mais si le FOND bouge, `inhaltGeaendertAm` se pose et les
  //     signatures anterieures cessent d etre COMPTEES (logic.js l.216-235).
  //   · Lesung zurücknehmen : frage() « Lesebestätigung zurücknehmen? »
  //     (SchwarzesBrett l.81-82) puis lesungZuruecknehmen (repository.js
  //     l.226-244) : une signature fausse est pire qu une absence de preuve.
  //   · Erinnern : « 🔔 Erinnern » (l.422) sur offeneLeser(anschlag)
  //     (logic.js l.351-366), qui NOMME les retardataires.
  //   · Löschen : frage() « Diesen Anschlag löschen? » (l.145-146) puis
  //     loeschen (repository.js l.251-307) : l avis part, ses signatures
  //     restent, sa piece jointe passe « archiviert ».
  //
  //  L ORDRE EST DICTE PAR LA REGLE ELLE-MEME. On corrige le FOND d abord,
  //  SIGNE ensuite : une signature posee avant la correction serait aussitot
  //  decomptee, et le « ↩ » ne porterait plus sur rien de compte. On relance
  //  avant d effacer, et on efface en dernier.
  //
  //  CE QU ON MESURE, ACTE PAR ACTE, ET JAMAIS UN CLIC :
  //   ① le bouton « Änderung speichern » est FERME tant que le motif est vide
  //      (« Ohne Begründung ist keine Änderung möglich ») ;
  //   ② apres la correction, la ligne « ✎ Geändert am … » parait AVEC le motif ;
  //   ③ la signature se lit dans la PASTILLE `.wchip.green` du pied, et le
  //      compteur du pied bouge ;
  //   ④ la reprise fait DISPARAITRE la pastille et ramene le compteur ;
  //   ⑤ la relance NOMME les retardataires (la liste `.an-offene-namen`) ;
  //   ⑥ la suppression fait quitter la liste a l annonce, et la boite a dit
  //      ce qui part et ce qui reste.
  // ----------------------------------------------------------
  //  ET LE MENAGE N EST PLUS DANS LA SEQUENCE. Le retrait de l annonce vivait
  //  a l avant-derniere ligne du chemin heureux : les neuf sorties anticipees
  //  laissaient un Aushang definitif au Brett de la campagne. Le corps du geste
  //  est desormais enveloppe dans `mitAufraeumen`, qui appelle
  //  `aushangAufraeumen` sur TOUTES les sorties — PASS, FAIL, BLOCKED et
  //  exception — et ecrit dans `lu.aufraeumen` ce que le retrait a donne. Ce
  //  qui ne se retire pas (les cloches) est nomme dans `lu.rest`.
  // ----------------------------------------------------------
  "pm-aushang-suivi": async (page, o) => mitAufraeumen(page, o, async () => {
    const bereit = await aushangSicherstellen(page, o);
    if (!bereit.ok) return { statut: "BLOCKED", lu: bereit.brett || null, grund: bereit.grund };
    const lu = { vorbereitung: bereit.wie };

    let eintrag = eintragVon(bereit.brett, MARKE);
    if (!eintrag) return { statut: "FAIL", lu: bereit.brett, grund: `l annonce d essai « ${MARKE} » n est pas dans la liste` };
    if (!eintrag.bearbeiten || !eintrag.loeschen) {
      return { statut: "BLOCKED", lu: eintrag,
        grund: "l annonce ne porte pas ses boutons « ✎ » et/ou « × » : ils sont rendus sous le MEME `darfVerwalten` que le "
          + "formulaire de publication (SchwarzesBrett l.303-305)" };
    }
    lu.vor_allem = { titel: eintrag.titel, zaehler: eintrag.zaehler, gelesen: eintrag.gelesen };

    // ---------- ① ANDERN : le motif est Pflicht ----------
    const auf = await brettAktion(page, MARKE, "bearbeiten");
    if (!auf.ok) return { statut: "FAIL", lu, grund: `« ✎ » : ${auf.grund}` };
    const formDa = await bis(page, () => ({ da: !!document.querySelector(".an-form.an-bearb") }), null, (x) => x.da, 12);
    if (!formDa.ok) return { statut: "FAIL", lu, grund: "le formulaire de correction `.an-form.an-bearb` ne s ouvre pas apres « ✎ »" };

    // LES TROIS ECRITURES SONT CAPTUREES ET JUGEES, comme dans
    // `aushangVeroeffentlichen`. Les jeter revenait a dire plus bas « malgre le
    // motif saisi » sans avoir jamais verifie qu il l etait, et a attendre
    // « (korrigiert) » pendant 30 s avant d accuser l app d une panne
    // d instrument. Un champ qui ne se laisse pas remplir est un BLOCKED.
    const bearbGesetzt = {};
    bearbGesetzt.titel = await feldSetzen(page, ".an-form.an-bearb input.inp:not(.an-grund)", AUSHANG_TITEL_KORR);
    await warten(350);
    bearbGesetzt.text = await feldSetzen(page, ".an-form.an-bearb textarea.inp", AUSHANG_TEXT_KORR);
    await warten(350);
    if (bearbGesetzt.titel !== true || bearbGesetzt.text !== true) {
      return { statut: "BLOCKED", lu: { ...lu, bearbGesetzt },
        grund: `un champ du formulaire de correction ne se laisse pas remplir : ${JSON.stringify(bearbGesetzt)}. `
          + "« Ändern » ne peut pas etre joue, et rien ne doit etre conclu sur l app" };
    }
    // Le verrou du motif : on le LIT avant de le lever.
    lu.aendern_ohne_grund = await page.evaluate(() => {
      const b = document.querySelector(".an-form.an-bearb button.btn-prim");
      return b ? { gesperrt: !!b.disabled, titel: b.title || "" } : null;
    });
    if (lu.aendern_ohne_grund && lu.aendern_ohne_grund.gesperrt === false) {
      // Ce n est pas une raison d arreter : on le NOMME et on continue, le
      // pupitre tranchera (le refus vient aussi de la porte, repository l.147).
      lu.befund_motif_non_verrouille = true;
    }
    bearbGesetzt.grund = await feldSetzen(page, ".an-form.an-bearb input.an-grund", AENDER_GRUND);
    await warten(400);
    lu.bearbGesetzt = bearbGesetzt;
    if (bearbGesetzt.grund !== true) {
      return { statut: "BLOCKED", lu,
        grund: `le champ « Grund (Pflicht) » (.an-form.an-bearb input.an-grund) ne se laisse pas remplir `
          + `(feldSetzen a rendu ${JSON.stringify(bearbGesetzt.grund)}) : sans motif pose, « Änderung speichern » ne `
          + "peut pas s ouvrir et rien ne se juge" };
    }
    // Le motif est RELU dans le champ avant qu on parle de « motif saisi ».
    lu.aendern_mit_grund = await page.evaluate(() => {
      const f = document.querySelector(".an-form.an-bearb input.an-grund");
      const b = document.querySelector(".an-form.an-bearb button.btn-prim");
      return { grund_im_feld: f ? f.value : null, gesperrt: b ? !!b.disabled : null, titel: b ? (b.title || "") : null };
    });
    await toasts(page);
    const gespeichert = await klickSelektor(page, ".an-form.an-bearb button.btn-prim");
    if (!gespeichert) {
      const motifDa = lu.aendern_mit_grund && String(lu.aendern_mit_grund.grund_im_feld || "").includes(AENDER_GRUND);
      return { statut: motifDa ? "FAIL" : "BLOCKED", lu,
        grund: motifDa
          ? `le bouton « Änderung speichern » reste ferme alors que le motif est bien dans son champ `
            + `(« ${lu.aendern_mit_grund.grund_im_feld} », titre du bouton : « ${lu.aendern_mit_grund.titel} »)`
          : "le bouton « Änderung speichern » n est pas cliquable et le motif ne se relit PAS dans son champ "
            + `(lu : ${JSON.stringify(lu.aendern_mit_grund)}) : c est la saisie de la sonde qui n a pas pris, pas l app qui refuse` };
    }
    const korr = await bis(page, (m) => {
      const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
      const a = [...document.querySelectorAll("section.sec.anschlaege .an-item")]
        .find((x) => n(x.querySelector(".an-item-titel")).includes(m));
      if (!a) return { da: false };
      return { da: true, titel: n(a.querySelector(".an-item-titel")), geaendert: n(a.querySelector(".an-geaendert")) || null };
    }, MARKE, (x) => x.da && x.titel.includes("(korrigiert)") && !!x.geaendert, 30);
    if (!korr.ok) {
      const t = await toasts(page);
      return { statut: istKollision(t) ? "BLOCKED" : "FAIL", lu: { ...lu, nach_aendern: korr.lu, toasts: t },
        grund: istKollision(t)
          ? "collision d ecriture sur `state:anschlaege` (REZEPTE §6.4) : la correction n est pas relue en 30 s"
          : "le titre corrige et/ou la ligne « ✎ Geändert am … » ne paraissent pas 30 s apres « Änderung speichern »" };
    }
    if (!String(korr.lu.geaendert).includes(AENDER_GRUND)) {
      return { statut: "FAIL", lu: { ...lu, geaendert: korr.lu.geaendert },
        grund: `la ligne « ✎ Geändert am … » ne porte pas le motif obligatoire, lue : « ${korr.lu.geaendert} »` };
    }
    lu.aendern = { titel: korr.lu.titel, zeile: korr.lu.geaendert };

    // ---------- ② SIGNER : il faut une signature pour pouvoir la reprendre ----------
    let jetzt = eintragVon(await brettLesen(page), MARKE);
    lu.zaehler_vor_unterschrift = jetzt ? jetzt.zaehler : null;
    if (!jetzt || (!jetzt.lesenKnopf && !jetzt.gelesen)) {
      return { statut: "BLOCKED", lu: { ...lu, eintrag: jetzt },
        grund: "l annonce n offre aucun bouton « gelesen & verstanden ✓ » a celui qui la publie : la Zielgruppe « dispo » "
          + "devrait pourtant le viser (leserTokens rend [\"dispo\", drole], SchwarzesBrett l.66-70). Sans signature, "
          + "« Lesung zurücknehmen » n a pas d objet" };
    }
    // `selbst_unterschrieben` dit si c est CE geste qui a pose la signature :
    // sans lui, le compteur « avant » d une annonce deja signee serait compare
    // au mauvais etat, et le lot rougirait pour rien.
    let selbstUnterschrieben = false;
    if (!jetzt.gelesen) {
      const sign = await brettFussAktion(page, MARKE, "lesen");
      if (!sign.ok) return { statut: "FAIL", lu, grund: `« gelesen & verstanden ✓ » : ${sign.grund}` };
      const signiert = await bis(page, (m) => {
        const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
        const a = [...document.querySelectorAll("section.sec.anschlaege .an-item")]
          .find((x) => n(x.querySelector(".an-item-titel")).includes(m));
        const f = a && a.querySelector(".an-item-f");
        // Le SECOND `.fns` : le premier porte l auteur et sa date, et ne bouge
        // jamais — le comparer a lui-meme ne prouvait rien (voir brettLesen).
        return { gruen: !!(f && f.querySelector(".wchip.green")), zaehler: n(f && f.querySelector(".grow ~ .fns")) };
      }, MARKE, (x) => x.gruen, 30);
      if (!signiert.ok) {
        return { statut: "FAIL", lu: { ...lu, nach_unterschrift: signiert.lu },
          grund: "la pastille verte « gelesen ✓ » (.an-item-f .wchip.green) ne parait pas 30 s apres le clic : la signature "
            + "n a pas ete enregistree (on lit la pastille, jamais le bouton qui propose l acte)" };
      }
      selbstUnterschrieben = true;
      lu.unterschrift = { pastille_verte: true, zaehler_vorher: lu.zaehler_vor_unterschrift, zaehler: signiert.lu.zaehler };
      // ③ LE COMPTEUR DOIT BOUGER. La pastille prouve MA signature ; le
      //    compteur prouve qu elle est ENTREE dans le bilan de l annonce
      //    (« 0/14 Disposition » → « 1/14 Disposition », lesungenBilanz
      //    l.256-263). Deux preuves annoncees, deux preuves tenues.
      if (nn(signiert.lu.zaehler) === nn(lu.zaehler_vor_unterschrift)) {
        return { statut: "FAIL", lu: { ...lu, nach_unterschrift: signiert.lu },
          grund: `la pastille verte est la, mais le compteur du pied n a pas bouge : « ${lu.zaehler_vor_unterschrift} » `
            + "avant comme apres. La signature ne compte donc pas dans le bilan de l annonce, celui-la meme qui decide "
            + "qui sera relance (lesungenBilanz, logic.js l.256-263)" };
      }
    } else {
      lu.unterschrift = { pastille_verte: true, wie: "deja signee", zaehler: lu.zaehler_vor_unterschrift };
    }

    // ---------- ③ LESUNG ZURUCKNEHMEN : frage() + motif Pflicht ----------
    const zurueck = await brettFussAktion(page, MARKE, "zurueck");
    if (!zurueck.ok) {
      return { statut: "BLOCKED", lu, grund: `« ↩ Lesebestätigung zurücknehmen » : ${zurueck.grund}` };
    }
    // `erwartet: MARKE` : la boite DOIT parler de notre annonce. `frage()` lui
    // passe le titre de l Aushang (SchwarzesBrett l.82, `text: a && a.titel`),
    // qui porte la marque du lancement. Une boite ouverte sur un autre objet
    // serait annulee, jamais confirmee.
    const box1 = await modalJa(page, { freitext: ZURUECK_GRUND, erwartet: MARKE, sekunden: 15 });
    if (!box1.ok) {
      if (!box1.fremd) await modalNein(page);
      return { statut: box1.fremd ? "BLOCKED" : "FAIL", lu: { ...lu, boite: box1.gelesen },
        grund: `la boite « Lesebestätigung zurücknehmen? » : ${box1.grund}` };
    }
    const weg = await bis(page, (m) => {
      const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
      const a = [...document.querySelectorAll("section.sec.anschlaege .an-item")]
        .find((x) => n(x.querySelector(".an-item-titel")).includes(m));
      const f = a && a.querySelector(".an-item-f");
      return { gruen: !!(f && f.querySelector(".wchip.green")), zaehler: n(f && f.querySelector(".grow ~ .fns")) };
    }, MARKE, (x) => !x.gruen, 30);
    if (!weg.ok) {
      return { statut: "FAIL", lu: { ...lu, nach_ruecknahme: weg.lu },
        grund: "la pastille verte « gelesen ✓ » est toujours la 30 s apres la confirmation : la signature n a pas ete retiree" };
    }
    lu.ruecknahme = {
      boite_titel: box1.gelesen.titel, boite_details: box1.gelesen.details,
      grund_pflicht: box1.gelesen.freitext, ok_gesperrt_vor_grund: box1.vorEingabe && box1.vorEingabe.okGesperrt,
      pastille_verte_apres: false,
      zaehler_vor_unterschrift: lu.zaehler_vor_unterschrift,
      zaehler_mit_unterschrift: lu.unterschrift && lu.unterschrift.zaehler,
      zaehler_apres: weg.lu.zaehler,
    };
    // ④ LE COMPTEUR REVIENT. Si c est nous qui avons signe, il doit retomber
    //    EXACTEMENT sur la valeur d avant ; si l annonce etait deja signee, il
    //    doit au moins avoir bouge. Sans cette comparaison, « la signature est
    //    entree puis ressortie » ne serait qu une phrase.
    if (selbstUnterschrieben) {
      if (nn(weg.lu.zaehler) !== nn(lu.zaehler_vor_unterschrift)) {
        return { statut: "FAIL", lu: { ...lu, nach_ruecknahme: weg.lu },
          grund: `la pastille verte a disparu mais le compteur du pied ne revient pas a son etat d avant : `
            + `« ${lu.zaehler_vor_unterschrift} » avant la signature, « ${weg.lu.zaehler} » apres la reprise. `
            + "Une signature retiree qui continue d etre comptee est pire qu une absence de preuve" };
      }
    } else if (nn(weg.lu.zaehler) === nn(lu.zaehler_vor_unterschrift)) {
      return { statut: "FAIL", lu: { ...lu, nach_ruecknahme: weg.lu },
        grund: `la pastille verte a disparu mais le compteur du pied n a pas bouge : « ${weg.lu.zaehler} » avant comme `
          + "apres la reprise. La signature retiree est donc toujours comptee dans le bilan de l annonce" };
    }

    // ---------- ④ ERINNERN : nommer les retardataires, puis relancer ----------
    jetzt = eintragVon(await brettLesen(page), MARKE);
    if (!jetzt || !jetzt.erinnernKnopf) {
      lu.erinnern = { angeboten: false, zeile: jetzt ? jetzt.offeneZeile : null };
      return { statut: "BLOCKED", lu,
        grund: "le bouton « 🔔 Erinnern » n est pas offert : il vit dans `.an-offene`, rendu seulement quand "
          + "offeneLeser(anschlag) n est pas vide (SchwarzesBrett l.416-422). Les trois autres actes de cette fonction "
          + "ont ete joues et relus, mais la relance nommee n a pas pu l etre" };
    }
    // D abord la LISTE des noms : la fiche en fait le coeur de la fonction
    // (« NOMME les retardataires, ne se contente jamais d un ratio 2/6 »).
    const namen = await brettFussAktion(page, MARKE, "offene");
    let offeneNamen = null;
    if (namen.ok) {
      const gel = await bis(page, (m) => {
        const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
        const a = [...document.querySelectorAll("section.sec.anschlaege .an-item")]
          .find((x) => n(x.querySelector(".an-item-titel")).includes(m));
        return { namen: n(a && a.querySelector(".an-offene-namen")) || null };
      }, MARKE, (x) => !!x.namen, 12);
      offeneNamen = gel.ok ? gel.lu.namen : null;
    }
    await toasts(page);
    const relance = await brettFussAktion(page, MARKE, "erinnern");
    if (!relance.ok) return { statut: "FAIL", lu, grund: `« 🔔 Erinnern » : ${relance.grund}` };
    // L effet visible d une relance est son toast : le TEXTE est traduit, le
    // TYPE ne l est pas. On attend un toast, quel qu il soit, et on le rend.
    let relanceToasts = [];
    for (let i = 0; i < 24 && !relanceToasts.length; i++) { await warten(500); relanceToasts = await toasts(page); }
    if (fehlerToast(relanceToasts)) {
      return { statut: "FAIL", lu: { ...lu, toasts: relanceToasts },
        grund: `« Erinnern » a rendu une erreur : « ${fehlerToast(relanceToasts).text} »` };
    }
    lu.erinnern = {
      angeboten: true, zeile_offene: jetzt.offeneZeile, namen: offeneNamen,
      ohne_namen: !offeneNamen, toasts: relanceToasts,
    };
    if (!offeneNamen) {
      return { statut: "FAIL", lu,
        grund: "la relance a ete envoyee mais l ecran n a NOMME personne : `.an-offene-namen` reste vide apres le clic sur "
          + "« ▸ N ohne Lesebestätigung ». Un constat qui ne nomme personne ne se repare jamais (R7, 04.09)" };
    }

    // ---------- ⑤ LOSCHEN : la boite dit ce qui part ET ce qui reste ----------
    const loeschKlick = await brettAktion(page, MARKE, "loeschen");
    if (!loeschKlick.ok) return { statut: "FAIL", lu, grund: `« × » : ${loeschKlick.grund}` };
    // `erwartet: MARKE` : sans elle, ce « OK, löschen » rouge partait sur la
    // PREMIERE `.modal-bg` du document, quelle qu elle soit — et l objet
    // detruit pouvait etre un objet TROUVE dans le monde (ordre du 13.09).
    const box2 = await modalJa(page, { freitext: LOESCH_GRUND, erwartet: MARKE, sekunden: 15 });
    if (!box2.ok) {
      if (!box2.fremd) await modalNein(page);
      return { statut: box2.fremd ? "BLOCKED" : "FAIL", lu: { ...lu, boite: box2.gelesen },
        grund: `la boite « Diesen Anschlag löschen? » : ${box2.grund}` };
    }
    const fort = await bis(page, (m) => {
      const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
      const items = [...document.querySelectorAll("section.sec.anschlaege .an-liste .an-item")];
      return { da: items.some((x) => n(x.querySelector(".an-item-titel")).includes(m)), anzahl: items.length };
    }, MARKE, (x) => !x.da, 30);
    if (!fort.ok) {
      return { statut: "FAIL", lu: { ...lu, nach_loeschen: fort.lu },
        grund: "l annonce est toujours au Brett 30 s apres la confirmation de la suppression" };
    }
    lu.loeschen = {
      boite_titel: box2.gelesen.titel, boite_text: box2.gelesen.text, boite_details: box2.gelesen.details,
      grund_pflicht: box2.gelesen.freitext, aus_der_liste: true, anzahl_nachher: fort.lu.anzahl,
    };

    // La preuve du serveur : apres rechargement, elle ne revient pas. Un
    // rechargement REFUSE (file d ecriture non vide) n est pas une preuve
    // manquante de l app : c est une mesure qu on s est interdit de prendre.
    const retour = await neuLaden(page, o, "msgs", "KOMMUNIKATION", "Mitteilungen");
    if (retour.ok) {
      const wieder = await brettLesen(page);
      lu.nach_neuladen_abwesend = !eintragVon(wieder, MARKE);
      lu.anzahl_nach_neuladen = wieder.anzahl;
      if (!lu.nach_neuladen_abwesend) {
        return { statut: "FAIL", lu, grund: `l annonce « ${MARKE} » revient apres rechargement : la suppression n a pas ete ecrite` };
      }
    } else {
      lu.nach_neuladen_abwesend = null;
      lu.neuladen_grund = retour.grund;
      lu.neuladen_gesperrt = !!retour.gesperrt;
      lu.neuladen_schreibungen = retour.schreibungen;
    }
    // Le retrait de l annonce n est PAS ici : il vit dans `mitAufraeumen`, qui
    // l applique aussi aux sorties anticipees. Ce qui reste debout est ecrit
    // par lui dans `lu.rest`.
    return { statut: "PASS", lu };
  }),

  // ----------------------------------------------------------
  //  S177 · Baustellen-Postfach › Consulter (sans écrire).
  //
  //  Fiche : la vue `postfach` est dans STATS_BASE (roles.js l.135, 264), donc
  //  ouverte a tous les profils Dispo EN LECTURE. En ECRITURE, le Projektmanager
  //  n est dans AUCUNE des quatre listes DARF_LN / DARF_RECH / DARF_TANK /
  //  DARF_FOTO (BaustellenPostfach.jsx l.62-70), et le commentaire du 03.09 le
  //  nomme parmi « les cinq profils qui VOIENT le Postfach sans y ecrire
  //  aujourd hui » (roles.js l.807-809). Consequence a l ecran : le panneau
  //  « Dokument hinzufügen » NE S AFFICHE MEME PAS (l.296, et le garde
  //  `kannSchreiben` = darfSchreiben("dateien", drole) l.541).
  //
  //  CETTE FONCTION EST UNE LECTURE : on l atteint, on choisit un Kasten du
  //  monde VT2609, et on relit ce que la fiche annonce, volet par volet (LN,
  //  Kraftstoff, Material, Ereignisse, Team). Le verdict porte sur DEUX faits :
  //  le dossier est lisible, et la porte d ecriture est absente.
  //
  //  SI LE PANNEAU D ECRITURE ETAIT LA, ce serait un FAIL, et son motif nomme
  //  les deux explications possibles : la Geschaeftsfuehrung a ajoute le profil
  //  au domaine `dateien` (le document dit qu elle le peut « d un clic », mais
  //  que « ce n est PAS encore le cas aujourd hui »), ou le garde est tombe.
  // ----------------------------------------------------------
  "pm-postfach-lecture": async (page, o) => {
    const nav = await zurAnsicht(page, o, "postfach", "PLANUNG", "Baustellen-Postfach");
    if (!nav.ok) return { statut: "BLOCKED", lu: nav, grund: `ecran Baustellen-Postfach non atteint : ${nav.grund}` };
    const da = await bis(page, () => ({ mgmt: !!document.querySelector(".ln-mgmt"), leer: !!document.querySelector(".content .empty") }), null, (x) => x.mgmt, 30);
    if (!da.ok) {
      return { statut: "BLOCKED", lu: { nav, gelesen: da.lu },
        grund: "l entree de menu est active mais aucun `.ln-mgmt` n est rendu en 30 s : l ecran du Postfach ne se monte pas" };
    }

    const gewaehlt = await postfachWaehlen(page, BAUSTELLEN);
    if (!gewaehlt.ok) {
      return { statut: "BLOCKED", lu: gewaehlt,
        grund: `impossible d ouvrir un Kasten du monde VT2609 : ${gewaehlt.grund}` };
    }
    // Une navigation interne n est pas instantanee : on attend que la carte du
    // Kasten CHOISI soit rendue, jamais une duree devinee.
    const bereit = await bis(page, (txt) => {
      const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
      const k = document.querySelector(".ln-mgmt .ln-card .ln-card-t");
      return { titel: n(k), passt: !!k && txt.split(" · ").some((p) => p && n(k).includes(p)) };
    }, gewaehlt.gewaehlt.text, (x) => x.passt, 25);
    if (!bereit.ok) {
      return { statut: "FAIL", lu: { gewaehlt, karte: bereit.lu },
        grund: `le selecteur porte « ${gewaehlt.gewaehlt.text} » mais la carte du Kasten ne le reprend pas en 25 s `
          + `(lu : « ${bereit.lu && bereit.lu.titel} »)` };
    }

    const pf = await postfachLesen(page);
    if (!pf.da || !pf.kasten) {
      return { statut: "FAIL", lu: pf, grund: "l ecran est monte mais aucune carte de Kasten (`.ln-card`) n est lisible" };
    }
    if (pf.dokumentHinzufuegen) {
      return { statut: "FAIL", lu: pf,
        grund: "le panneau « ➕ DOKUMENT HINZUFÜGEN » est rendu pour le Projektmanager. La fiche et le code disent qu il ne "
          + "doit pas l etre : `kannSchreiben` = darfSchreiben(\"dateien\", drole) (BaustellenPostfach.jsx l.541) et le profil "
          + "n est dans aucune des quatre listes DARF_* (l.62-70). Deux explications possibles, a trancher par le pupitre : la "
          + "Geschaeftsfuehrung a ajoute `projektmanager` au domaine `dateien` dans les Stammdaten (le document dit qu elle le "
          + "peut « d un clic », mais que « ce n est PAS encore le cas aujourd hui »), ou le garde est tombe" };
    }
    // Ce que la fiche nomme : les volets du dossier. Un volet vide reste un
    // volet LU ; c est son ABSENCE qui serait un manque.
    const fehlend = ["✅", "⛽", "📦", "📷", "⟲", "💬"].filter((ic) => !pf.sektionen.some((s) => s.ic === ic));
    if (fehlend.length) {
      return { statut: "FAIL", lu: pf,
        grund: `le dossier du chantier ne porte pas tous ses volets : manquent ${fehlend.join(" ")} `
          + `(lus : ${pf.sektionen.map((s) => s.ic).join(" ")})` };
    }

    return { statut: "PASS", lu: {
      kasten: pf.kasten.titel,
      auswahl: gewaehlt.gewaehlt.text,
      baustellen_im_waehler: pf.auswahl && pf.auswahl.anzahl,
      kopfzeile: pf.kasten.kopfzeile,
      chips: pf.kasten.chips,
      nummern: pf.kasten.nummern,
      team: pf.kasten.team,
      volets: pf.sektionen.map((s) => `${s.ic} ${s.t}${s.chip ? " · " + s.chip : ""}`),
      ln_kopf: pf.ln && pf.ln.kopf,
      ln_zeilen: pf.ln && pf.ln.zeilen.slice(0, 4),
      ln_anzahl: pf.ln && pf.ln.gesamt,
      kraftstoff_kopf: pf.kraftstoff && pf.kraftstoff.kopf,
      kraftstoff_zeilen: pf.kraftstoff && pf.kraftstoff.zeilen.slice(0, 4),
      material: pf.material && pf.material.chip,
      fotos: pf.fotos && pf.fotos.chip,
      ereignisse: pf.ereignisse && pf.ereignisse.chip,
      // LES DEUX FAITS QUI FONT LE VERDICT.
      dokument_hinzufuegen_sichtbar: false,
      datei_eingaben: pf.schreibKnopfe,
      download_angeboten: pf.kasten.download,
    } };
  },

  // ----------------------------------------------------------
  //  S178 · Rentabilität je Baustelle (lecture, ecran partage avec le
  //  Statistiker).
  //
  //  Fiche : la vue `rentab` est dans le menu du Projektmanager (roles.js
  //  l.264) ; c est le SEUL ecran du bloc STATISTIK qu il porte (les trois
  //  autres, Kosten-Zuordnung / Kostenmodell / Defizit-Analyse, appartiennent
  //  au Statistiker seul). Lecture des couts consolides (Lohn, Kraftstoff,
  //  Material, Kosten) rapproches du chiffre d affaires du chantier.
  //
  //  CE QU ON RELIT : la table `table.tbl.st-rent`, ses onze colonnes, ses
  //  lignes de chantiers et sa ligne « Summe » (tfoot tr.st-sum). La periode
  //  s ouvre sur le dernier choix de l onglet (« Jahr » tant que personne n a
  //  choisi, logic.js l.58-60) : si la table est vide, on bascule sur « Jahr »
  //  (4e bouton du segment, PERIODEN = tag/woche/monat/jahr : l ORDRE est du
  //  code, le LIBELLE est traduit) et on relit — apres avoir VERIFIE que la
  //  bascule a eu lieu (la classe `on` sur le 4e bouton), sinon on rendrait un
  //  rouge sur l annee sans jamais avoir ouvert l annee.
  //
  //  ET LE VERT EXIGE CE QUE LE ROUGE EXIGE : au moins une des Baustellen du
  //  monde VT2609 dans la premiere colonne. Une table pleine de lignes qui ne
  //  sont pas celles de la campagne n est pas une lecture de cette campagne.
  //
  //  UNE COLONNE QUI SE TAIT N EST PAS UN DEFAUT ICI. Depuis le 13.09, quand
  //  ce profil n a pas de quoi chiffrer la main d oeuvre, la colonne « Lohn »
  //  rend « ? » et l ecran DIT pourquoi (bandeau data-testid="renta-ohne-lohn").
  //  On le relit et on le rend dans `lu` : c est un fait de l ecran, pas un
  //  rouge.
  //
  //  ON NE VERIFIE PAS CES MONTANTS CONTRE L ORACLE. La fiche decrit une
  //  LECTURE ; l exactitude des chiffres de la rentabilite se juge ailleurs
  //  (les sondes statistiques de la campagne), et la juger ici ferait rougir
  //  cette fonction pour un defaut qui n est pas le sien.
  // ----------------------------------------------------------
  "pm-rentabilitaet": async (page, o) => {
    const nav = await zurAnsicht(page, o, "rentab", "STATISTIK", "Rentabilität je Baustelle");
    if (!nav.ok) {
      return { statut: "BLOCKED", lu: nav,
        grund: `ecran « Rentabilität je Baustelle » non atteint : ${nav.grund}. La vue `
          + "`rentab` est dans DISPO_ALLOW.projektmanager (roles.js l.264) : si l entree manque, le menu a ete restreint" };
    }
    // L ecran charge en squelette (`.skel-karte`) : on attend la table OU le
    // mot de l ecran vide, jamais une duree.
    const geladen = await bis(page, () => ({
      tab: !!document.querySelector("table.tbl.st-rent"),
      leer: !!document.querySelector(".st-period") && !document.querySelector(".skel-karte"),
      skel: !!document.querySelector(".skel-karte"),
    }), null, (x) => x.tab || x.leer, 45);
    if (!geladen.ok) {
      return { statut: "BLOCKED", lu: { nav, gelesen: geladen.lu },
        grund: "l entree de menu est active mais ni la table `table.tbl.st-rent` ni la barre de periode `.st-period` ne "
          + "paraissent en 45 s (l ecran reste en squelette)" };
    }

    let r = await rentabLesen(page);
    const versuche = [{ periode: r.periode && r.periode.aktivIndex, zeilen: r.tabelle ? r.tabelle.zeilen.length : 0 }];
    // Si rien n est compte dans la periode ouverte, on demande l ANNEE : la
    // fenetre de la campagne (24.09 au 07.10.2026) y tombe en entier.
    if (!r.tabelle || !r.tabelle.zeilen.length) {
      if (await periodeWaehlen(page, 3)) {
        // UN BOUTON CLIQUE N EST PAS UNE PERIODE CHANGEE. On attend que le 4e
        // bouton du segment porte la classe `on` (StatistikBereich l.203-209) :
        // sans cela, la seconde lecture serait celle de la MEME periode que la
        // premiere, et le rouge d en bas affirmerait « ni sur l annee » alors
        // que l annee n aurait jamais ete demandee.
        const um = await bis(page, () => ({
          i: [...document.querySelectorAll(".st-period .seg button")].findIndex((b) => b.classList.contains("on")),
          skel: !!document.querySelector(".skel-karte"),
        }), null, (x) => x.i === 3 && !x.skel, 30);
        if (!um.ok) {
          return { statut: "BLOCKED", lu: { versuche, gelesen: r, um: um.lu },
            grund: "le 4e bouton du segment (« Jahr », PERIODEN = tag/woche/monat/jahr) a ete clique mais la periode "
              + `active ne devient pas la quatrieme en 30 s (lue : ${um.lu ? um.lu.i : "?"}) : impossible de juger l annee` };
        }
        await warten(800);
        r = await rentabLesen(page);
        versuche.push({ periode: r.periode && r.periode.aktivIndex, zeilen: r.tabelle ? r.tabelle.zeilen.length : 0 });
      }
    }

    if (!r.tabelle || !r.tabelle.zeilen.length) {
      return { statut: "FAIL", lu: { versuche, gelesen: r },
        grund: "l ecran est atteint et rendu, mais la table de rentabilite ne porte AUCUNE ligne, ni dans la periode "
          + `ouverte ni sur l annee : le monde VT2609 compte pourtant ${BAUSTELLEN.length} chantiers avec de l activite `
          + `dans la fenetre du 24.09 au 07.10.2026 (ecran vide lu : « ${r.leer || "sans mot"} »)` };
    }
    if (!r.tabelle.summe || !r.tabelle.summe.length) {
      return { statut: "FAIL", lu: { versuche, gelesen: r },
        grund: "la table porte des lignes mais aucun pied de somme (`tfoot tr.st-sum`) : un tableau de couts dont les "
          + "colonnes ne font pas le total ne se verifie pas (n°77)" };
    }
    // Les chantiers du monde qui paraissent : on NOMME ce qu on a lu.
    const gelesene = r.tabelle.zeilen.map((z) => z[0]).filter(Boolean);
    const ausDerWelt = BAUSTELLEN.filter((b) => gelesene.some((g) => String(g).includes(b)));
    // LE MEME SEUIL DES DEUX COTES. Le rouge d au-dessus fonde son accusation
    // sur les sept chantiers du monde VT2609 ; le vert se contentait d une
    // ligne quelconque, si bien qu une table pleine de residus d un autre monde
    // passait. `ausDerWelt` etait calcule, rendu dans le rapport, et n entrait
    // dans aucun verdict. Il en fait partie maintenant.
    if (!ausDerWelt.length) {
      return { statut: "FAIL", lu: { versuche, gelesene: gelesene.slice(0, 12), gelesen: r },
        grund: `la table de rentabilite porte ${r.tabelle.zeilen.length} ligne(s) mais AUCUNE des ${BAUSTELLEN.length} `
          + `Baustellen du monde VT2609 : lues « ${gelesene.slice(0, 6).join(" · ")} ». La fonction ne lit donc pas les `
          + "couts consolides des chantiers de la campagne, qui sont pourtant sa matiere" };
    }

    return { statut: "PASS", lu: {
      sektionen: r.sektionen.map((s) => `${s.ic} ${s.t}`).slice(0, 8),
      periode_knoepfe: r.periode && r.periode.knoepfe,
      periode_aktiv_index: r.periode && r.periode.aktivIndex,
      periode_titel: r.periode && r.periode.titel,
      versuche,
      spalten: r.tabelle.kopf,
      zeilen_gesamt: r.tabelle.zeilen.length,
      baustellen_gelesen: gelesene.slice(0, 10),
      baustellen_aus_der_welt: ausDerWelt,
      erste_zeile: r.tabelle.zeilen[0],
      summe: r.tabelle.summe,
      pauschal_umlage: r.pauschal,
      // Les deux aveux de l ecran (13.09, classe A) : un fait, pas un rouge.
      ohne_lohnkosten: r.ohneLohn,
      aus_agregat: r.ausAgregat,
    } };
  },
};
