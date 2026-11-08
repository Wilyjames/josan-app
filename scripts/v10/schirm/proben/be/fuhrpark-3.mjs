// ============================================================
//  BLOC BE · fuhrpark · lot 3 — 10 fonction(s) du document.
//
//  Chaque cle de GESTE est une ANCRE du document d Abbildung. La fonction
//  joue cette fonction-la a l ecran, RELIT ce qu elle vient de poser, et
//  rend { statut, lu, grund } : PASS seulement quand l ecran redit le fait,
//  FAIL quand il le contredit, BLOCKED quand l ecran n offre pas le geste.
//
//   S116  fuhrpark-tuev-radar  TÜV & Wartung › TÜV FÄLLIG / DEMNÄCHST (radar)
//   S116  fuhrpark-tuev-waechter  TÜV & Wartung › cloches automatiques (FuhrparkWaechter)
//   S116  fuhrpark-ereignis-anlegen  Ereignisse › ＋ Ereignis (Panne/Unfall/Wartung/TÜV/Sonstiges)
//   S117  fuhrpark-ereignis-loeschen  Ereignisse › 🗑 Ereignis entfernen
//   S117  fuhrpark-panne-schaetzen  Ereignisse › 💶 Kosten schätzen (cycle Panne)
//   S117  fuhrpark-panne-leitung  Ereignisse › ➡ Rechnung an die Leitung senden
//   S117  fuhrpark-panne-erledigt  Ereignisse › ✓ Erledigt (Panne réparée)
//   S118  fuhrpark-fahrten  Fahrten je Fahrzeug (Tag/Woche/Monat/Alle)
//   S118  fuhrpark-versicherung-anlegen  Versicherung › ＋ Versicherung / ✎ Bearbeiten
//   S118  fuhrpark-versicherung-loeschen  Versicherung › 🗑 Vertrag löschen
// ============================================================
//
//  CE QUE CE LOT A LU AVANT D ECRIRE (jamais devine) :
//   . src/modules/fuhrpark/components/FuhrparkBereich.jsx — WartungTab
//     (l.1353-1487), EreignisseTab (l.1492-1686), FahrtenTab (l.1691-1792),
//     VersicherungTab (l.1797-1842) et l injection des droits (l.1973-2024).
//   . src/modules/fuhrpark/logic.js — wartungFaellig / tuevWartungInfo
//     (l.464-489), EREIGNIS_TYPEN (l.494), ereignisFehler (l.536-544),
//     panneStatusInfo (l.1042-1050), tuevMeldungStufen (l.1027-1035).
//   . src/modules/fuhrpark/repository.js — ereignisSpeichern (l.542) et son
//     ouverture de cycle (l.582), ereignisLoeschen, versicherungSpeichern
//     (l.682), versicherungLoeschen (l.850), panneStatusSetzen (l.1210).
//   . src/modules/fuhrpark/components/FuhrparkWaechter.jsx et
//     src/modules/notifications/components/{NotificationBell,
//     NotificationCenter}.jsx pour la cloche.
//   . src/components/Bestaetigen.jsx — la boite frage() est
//     « .modal-bg .frage-box », son OK « .m-actions button.btn-prim ».
//     DEPUIS LE 17.09 les deux boites de ce lot (« Ereignis wirklich
//     entfernen? », « Versicherungsvertrag wirklich löschen? ») portent un
//     champ « Grund (Pflicht) » : `textOk` (l.46) garde le bouton FERME tant
//     qu il est vide. Le remplisseur `frageFuellen` ecrit la marque du lot,
//     l ancre et le jour — voir `motivText`.
//   . src/legacy/App.jsx l.2046 — le groupe de menu FUHRPARK et ses entrees
//     « TÜV & Wartung », « Ereignisse », « Fahrten je Fahrzeug »,
//     « Versicherung ».
//
//  LES HUIT PRECAUTIONS QUE CE LOT APPLIQUE, ET POURQUOI :
//   1. ON MESURE L EFFET, JAMAIS LE CLIC. Toutes les suppressions passent par
//      frage() : la boite est LUE (elle doit nommer l objet et son montant),
//      confirmee, puis la liste est RELUE. Un clic sur 🗑 seul ne prouve rien.
//      Et un statut ne se lit jamais dans le libelle du bouton qui PROPOSE
//      l action : la piece jointe se relit par l apparition du « 👁 », le
//      cycle par la COULEUR de sa pastille, la suppression par la disparition
//      de la ligne ET par la baisse du compteur et du total.
//   2. UN STATUT SE LIT DANS SA PASTILLE, ET ICI DANS SA CLASSE. Le cycle
//      Panne affiche `.kf-lt-akt .kf-chip` dont la COULEUR est le fait :
//      gemeldet=rot, geschaetzt=blau, an_leitung=orange, erledigt=gruen
//      (logic.js#panneStatusInfo). La classe ne se traduit pas, le libelle si
//      (tt) et le CSS le met parfois en capitales : le verdict porte sur la
//      classe, le libelle n est que consigne dans `lu`.
//   3. ON VISE LA FEUILLE. Chaque clic est porte par un `page.evaluate` qui
//      part de la CARTE (ou de la LIGNE) visee, descend dans sa barre
//      d actions, et choisit le plus court des boutons qui portent le
//      pictogramme. Le rectangle du bouton clique est consigne : un clic hors
//      ecran reste « clique » sans effet, et `lu` doit permettre de le voir.
//   4. AUCUN LIBELLE TRADUIT N EST CHERCHE. Les boutons se visent par leur
//      pictogramme (＋, 💶, ➡, ✓, ✎, 🗑, 👁, 📎) ou par leur CLASSE
//      (btn-prim, linkbtn, nbell, seg2, nc-item), jamais par un mot allemand.
//      Les valeurs de <select> sont les cles brutes du catalogue (« panne »),
//      elles ne se traduisent pas non plus.
//   5. LES FORMATS. Les montants passent par `hatBetrag` (espace insecable
//      possible) ; les dates par `tagLabelsVon` — l ecran du Fuhrpark ecrit
//      l annee sur DEUX chiffres (`dateLabel`, lib/dates.js:9, year 2-digit :
//      « 07.10.26 »), et « 07.10.2026 ».includes(« 07.10.26 ») est FAUX.
//   6. L IDEMPOTENCE PAR LE REJEU, PAS PAR LE COURT-CIRCUIT. Chaque objet
//      pose porte une MARQUE qui n appartient qu a cette recette (MARKE_PANNE,
//      MARKE_LOESCH, POLICE). Un rejeu ne se contente PAS de relire l objet du
//      lauf precedent en rendant PASS — ce serait un vert gratuit a vie : il
//      DEFAIT SON PROPRE objet (par le meme 🗑 que l ancre de suppression) et
//      le repose, pour que la porte de creation et les trois etapes du cycle
//      Panne soient reellement jouees a chaque lauf. Quand ce menage de son
//      propre objet echoue, le geste rend BLOCKED, jamais PASS.
//   7. ON NE TOUCHE JAMAIS A UN OBJET TROUVE. Aucune de ces fonctions ne
//      cherche plus une Ereignis « panne » QUELCONQUE pour se fabriquer une
//      precondition. Chiffrer, facturer ou clore la panne d un M01..M15 de la
//      campagne ecraserait son montant (repository.js#panneStatusSetzen :
//      `..."kosten" in patch ? { kosten: +patch.kosten } : {}`), remplacerait
//      la facture du garage par le PNG d un pixel, et enverrait de fausses
//      cloches au Mitarbeiter, a dispo:chefin, a dispo:einsatzleiter et a
//      dispo:kraftstoff (« Fahrzeug ist repariert und kann wieder eingeplant
//      werden ») — aucune de ces ecritures ne revient en arriere depuis un
//      ecran. Quand la precondition ne peut pas se fabriquer SUR L OBJET
//      MARQUE, le geste rend BLOCKED en nommant ce qui manque.
//   8. ON N ECRIT PAS PENDANT QU ON ECRIT. `schreibungenAbwarten` precede
//      tout rechargement, et chaque relecture boucle jusqu a 30 s au lieu de
//      conclure sur un delai devine.
//
//  DEFAUTS DE L APPLICATION VUS EN CHEMIN (non corriges ici, voir le rapport) :
//   . repository.js#versicherungLoeschen (l.859-862) trace `alt.gesellschaft`,
//     `alt.nummer`, `alt.gueltigBis` — trois champs que `versicherungSpeichern`
//     (l.690-693) n ecrit JAMAIS (elle ecrit `versicherungsnummer`, `von`,
//     `bis`). La ligne du Verlauf d un contrat supprime est donc vide de tout
//     ce qui l identifierait. Ce lot ne juge donc PAS la suppression sur le
//     Verlauf : il la juge sur la disparition de la ligne et sur le total.
// ============================================================
import {
  warten, hatBetrag, schreibungenAbwarten, tagLabelsVon,
} from "../_vt2609-kampagne.mjs";
import { naviZu } from "../_a9-navi.mjs";
import { waehlen } from "../_hauswahl.mjs";

/** Les marques de ce lot. Elles sont FIXES : un rejeu retrouve ses propres
 *  objets au lieu d en semer de nouveaux (Rejouer ecrase et duplique, 12.09). */
const MARKE_PANNE = "VT2609-BE-FP3 Panne";
const MARKE_LOESCH = "VT2609-BE-FP3 Loeschprobe";
const POLICE = "VT2609-BE-FP3-001";

/** Le jour du lauf BE — l horloge de la page y est posee par le lanceur. */
const TAG = "2026-10-07";
const TAG_LABELS = tagLabelsVon(TAG);

// ------------------------------------------------------------
//  Atteindre un ecran du groupe FUHRPARK
// ------------------------------------------------------------
async function zumSchirm(page, o, eintrag) {
  const nav = await naviZu(page, o, "FUHRPARK", eintrag);
  if (!nav.ok) return nav;
  // 7.7 : on attend le FAIT (une section rendue), jamais une duree devinee.
  for (let i = 0; i < 40; i++) {
    const da = await page.evaluate(() => !!document.querySelector(".content section.sec, section.sec"));
    if (da) break;
    await warten(400);
  }
  await warten(600);
  return nav;
}

const aktiveEintrag = (page) => page.evaluate(() => {
  const b = document.querySelector(".side-grp-items button.on");
  return b ? (b.innerText || "").replace(/\s+/g, " ").trim() : null;
});

/** Les toasts visibles — c est la seule voix de l application quand une porte
 *  refuse (FuhrparkBereich : `toast(tt(e.message), "err")`). */
const toasts = (page) => page.evaluate(() => [...document.querySelectorAll('[data-testid="toast"]')]
  .map((t) => ({ typ: t.getAttribute("data-typ") || "", text: (t.innerText || "").replace(/\s+/g, " ").trim() })));

// ------------------------------------------------------------
//  La boite frage() — Bestaetigen.jsx
// ------------------------------------------------------------
/** `gefahr` NE SE LIT PAS dans la PRESENCE de « .antrag-ic » : ce pictogramme
 *  est rendu SANS CONDITION (Bestaetigen.jsx l.74) et seuls son GLYPHE et sa
 *  couleur changent (`gefahr ? "🗑" : "?"`, `background: gefahr ? C.red : C.prim`).
 *  Une presence valait donc `true` pour TOUTE boite, y compris les boites de
 *  LECTURE que la fiche du radar exige explicitement non dangereuses : la
 *  mesure disait le contraire de la verite. On lit le GLYPHE, qui ne se
 *  traduit pas, et on consigne la couleur calculee a cote. */
const frageLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const b = document.querySelector(".modal-bg .frage-box");
  if (!b) return null;
  const ok = b.querySelector(".m-actions button.btn-prim");
  const ic = b.querySelector(".antrag-ic");
  // LES CHAMPS QUE LA BOITE EXIGE (Bestaetigen.jsx l.98-126). Les deux blocs
  // portent la MEME classe « .inp.frage-voll » : le seul discriminateur qui ne
  // depende d aucune langue est la NATURE du champ — le mot est toujours un
  // <input autocapitalize="characters"> (l.121) et son placeholder EST le mot ;
  // le motif est un <textarea> (eingabe.mehrzeilig) ou un <input> SANS cet
  // attribut. Le bloc du motif vient toujours en premier dans le DOM.
  const felder = [...b.querySelectorAll(".frage-blk .inp.frage-voll")];
  const istWort = (el) => el.tagName === "INPUT"
    && String(el.getAttribute("autocapitalize") || "").toLowerCase() === "characters";
  const motiv = felder.find((el) => !istWort(el)) || null;
  const wort = felder.find(istWort) || null;
  return {
    titel: n((b.querySelector(".modal-h b") || {}).innerText),
    text: n(b.innerText),
    details: n((b.querySelector(".frage-det") || {}).innerText),
    okLabel: ok ? n(ok.innerText) : null,
    okGesperrt: ok ? !!ok.disabled : null,
    okTitel: ok ? n(ok.getAttribute("title")) : null,
    ic: ic ? n(ic.innerText) : null,
    icFarbe: ic ? getComputedStyle(ic).backgroundColor : null,
    gefahr: ic ? n(ic.innerText) === "🗑" : null,
    motivFeld: motiv ? { tag: motiv.tagName.toLowerCase(), label: n(motiv.getAttribute("aria-label")), wert: motiv.value || "" } : null,
    wortFeld: wort ? { wort: wort.getAttribute("placeholder") || "", label: n(wort.getAttribute("aria-label")), wert: wort.value || "" } : null,
  };
});

/** LE MOTIF QUE CE LOT ECRIT. Depuis le 17.09 les boites des gestes
 *  destructeurs du Fuhrpark portent un « Grund (Pflicht) » : le bouton reste
 *  FERME tant qu il est vide (Bestaetigen.jsx l.46-47, `textOk`). Ce champ
 *  n est pas une formalite a franchir, c est une TRACE : on y ecrit la marque
 *  du lot, l ancre jouee et le jour du lauf, si bien que chaque suppression de
 *  cette recette se reconnait ensuite dans le Verlauf et dans les cartes — ce
 *  qui sert l idempotence que ce lot vient de recevoir (au tour suivant, on
 *  retrouve SON propre geste au lieu d en poser un second). */
const MARKE_LOT = "VT2609-BE-FP3";
const motivText = (anker) => `${MARKE_LOT} · ${anker || "geste"} · ${TAG}`;

/** Remplit CE QUE LA BOITE DEMANDE, et rien d autre. Les champs sont React
 *  CONTROLES : poser `.value` ne suffit pas, il faut le setter natif du
 *  prototype puis un `input` qui bouillonne (meme geste que `feldSetzen`,
 *  scripts/v10/schirm/proben/_rz-el-gemeinsam.mjs l.177). Le mot a taper se
 *  lit dans le PLACEHOLDER du champ (Bestaetigen.jsx l.124), jamais dans le
 *  libelle du bloc, qui passe par tt() et parle six langues. */
const frageFuellen = (page, motiv) => page.evaluate((motiv) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const b = document.querySelector(".modal-bg .frage-box");
  if (!b) return { ok: false, grund: "aucune boite « .modal-bg .frage-box » ouverte a remplir" };
  const felder = [...b.querySelectorAll(".frage-blk .inp.frage-voll")];
  const istWort = (el) => el.tagName === "INPUT"
    && String(el.getAttribute("autocapitalize") || "").toLowerCase() === "characters";
  const setzen = (el, wert) => {
    const proto = el.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
    el.scrollIntoView({ block: "center", behavior: "instant" });
    el.focus();
    setter.call(el, String(wert));
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return el.value;
  };
  const motivFeld = felder.find((el) => !istWort(el)) || null;
  const wortFeld = felder.find(istWort) || null;
  const res = { ok: true, felder: felder.length, motiv: null, wort: null };
  if (motivFeld) {
    res.motiv = { tag: motivFeld.tagName.toLowerCase(), label: n(motivFeld.getAttribute("aria-label")),
      geschrieben: setzen(motivFeld, motiv) };
  }
  if (wortFeld) {
    const wort = wortFeld.getAttribute("placeholder") || "";
    if (!wort) {
      return { ok: false, felder: felder.length, motiv: res.motiv,
        grund: "la boite exige un mot a taper et son champ ne porte AUCUN placeholder : le mot n est pas lisible a l ecran, on ne le devine pas" };
    }
    res.wort = { wort, label: n(wortFeld.getAttribute("aria-label")), geschrieben: setzen(wortFeld, wort) };
  }
  return res;
}, motiv);

/** Confirme la boite ouverte et ATTEND qu elle se referme. Rend ce qu elle
 *  disait : un refus de suppression doit pouvoir nommer ce qu il a lu.
 *
 *  ON NE CONTOURNE JAMAIS LE CHAMP. Si le bouton reste ferme APRES avoir
 *  rempli tout ce que la boite demande, c est un FAIT : la fonction le dit, en
 *  nommant le champ reste vide et le titre que le bouton ferme affiche
 *  lui-meme (Bestaetigen.jsx l.146-149, qui nomme CE QUI MANQUE). Aucun clic
 *  n est force sur un bouton `disabled`, et la porte du magasin n est jamais
 *  appelee par-dessus l ecran. */
async function frageBestaetigen(page, anker) {
  const gelesen = await frageLesen(page);
  if (!gelesen) return { ok: false, grund: "aucune boite « .modal-bg .frage-box » n est ouverte apres le clic" };

  let gefuellt = null;
  if (gelesen.motivFeld || gelesen.wortFeld) {
    gefuellt = await frageFuellen(page, motivText(anker));
    if (!gefuellt.ok) return { ok: false, gelesen, gefuellt, grund: gefuellt.grund };
    // On attend le FAIT (le bouton s ouvre), jamais une duree devinee : React
    // rend a son rythme, et `frei` se recalcule au re-rendu.
    for (let i = 0; i < 24; i++) {
      const z = await frageLesen(page);
      if (!z || z.okGesperrt === false) break;
      await warten(250);
    }
  }

  const bereit = await frageLesen(page);
  if (bereit && bereit.okGesperrt) {
    const leer = [];
    if (bereit.motivFeld && !String(bereit.motivFeld.wert || "").trim()) leer.push(`le motif « ${bereit.motivFeld.label || "Grund"} »`);
    if (bereit.wortFeld && !String(bereit.wortFeld.wert || "").trim()) leer.push(`le mot « ${bereit.wortFeld.wort || "?"} »`);
    return { ok: false, gelesen, gefuellt, nachFuellen: bereit,
      grund: `le bouton de confirmation « ${bereit.okLabel || "?"} » reste FERME apres avoir rempli ce que la boite demande — ${leer.length ? "champ(s) reste(s) vide(s) : " + leer.join(", ") : "tous les champs de la boite portent une valeur"} ; le bouton ferme dit lui-meme « ${bereit.okTitel || "aucun titre"} »` };
  }

  const geklickt = await page.evaluate(() => {
    const b = document.querySelector(".modal-bg .frage-box .m-actions button.btn-prim");
    if (!b || b.disabled) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" });
    b.click();
    return true;
  });
  if (!geklickt) return { ok: false, gelesen, gefuellt, grund: `le bouton de confirmation « ${gelesen.okLabel || "?"} » est absent ou ferme` };
  for (let i = 0; i < 60; i++) {
    if (!(await frageLesen(page))) return { ok: true, gelesen, gefuellt };
    await warten(250);
  }
  return { ok: false, gelesen, gefuellt, grund: "la boite ne s est pas refermee apres la confirmation" };
}

/** Ferme une boite de LECTURE (gefahr:false, « Schließen ») : meme bouton, et
 *  aucun champ a remplir — le remplisseur ne touche que ce qui est rendu. */
async function frageSchliessen(page, anker) {
  return frageBestaetigen(page, anker);
}

// ------------------------------------------------------------
//  Ecran « Ereignisse »
// ------------------------------------------------------------
/** Toutes les cartes de la liste (jamais le formulaire : celui-ci est un
 *  `.kf-item.blau` POSE HORS de `.kf-liste`, FuhrparkBereich.jsx l.1601). */
const ereignisKarten = (page, marke) => page.evaluate((marke) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  return [...document.querySelectorAll(".kf-liste .kf-item")].map((c, idx) => {
    const bar = c.querySelector(".kf-lt-akt");
    const pastille = bar ? bar.querySelector(".kf-chip") : null;
    return {
      idx,
      titel: n((c.querySelector(".kf-item-t") || {}).innerText),
      text: n(c.innerText).slice(0, 400),
      chips: [...c.querySelectorAll(".kf-item-h .kf-chip")].map((x) => ({ text: n(x.innerText), klasse: x.className })),
      zyklus: pastille ? { text: n(pastille.innerText).toLowerCase(), klasse: pastille.className } : null,
      knoepfe: bar ? [...bar.querySelectorAll("button")].map((b) => n(b.innerText)) : [],
    };
  }).filter((k) => !marke || k.text.includes(marke));
}, marke || null);

/** Le compteur « EREIGNISSE (n) » et la pastille « Kosten gesamt ».
 *  §7.17 : LE FAIT EST LA LIGNE, LE COMPTEUR N EST QU UNE MESURE — on le lit,
 *  il ne tranche jamais. Et on le lit dans le TITRE DE LA SECTION, jamais dans
 *  le texte de la page : le premier « (n) » du corps pourrait venir d ailleurs. */
const ereignisKopf = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const wurzel = document.querySelector(".content") || document;
  const t = n((wurzel.querySelector("section.sec .sec-t") || {}).innerText);
  const m = t.match(/\((\d+)\)/);
  const pille = n((wurzel.querySelector(".conf-pill") || {}).innerText);
  return { sektion: t, zaehler: m ? Number(m[1]) : null, kostenPille: pille };
});

/** Ouvre le formulaire d ajout. Le bouton est le SEUL « ＋ » de l ecran
 *  (sec-h), et il n est rendu que si aucun formulaire n est deja ouvert
 *  (« {!form && … } ») : un enregistrement refuse laisse la boite ouverte et
 *  le geste suivant ne trouverait plus rien. On recupere au lieu de renoncer. */
async function plusOeffnen(page, o, eintrag) {
  const klick = () => page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    if (document.querySelector(".kf-item.blau")) return "deja";
    const b = [...document.querySelectorAll("button")]
      .find((el) => !el.closest(".side-nav") && n(el.innerText).startsWith("＋")
        && !el.disabled && el.getBoundingClientRect().width > 0);
    if (!b) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" });
    b.click();
    return true;
  });
  let r = await klick();
  if (r) { await warten(700); return { ok: true, wie: r }; }
  // Le formulaire d un geste precedent est peut-etre reste ouvert : on remet
  // l ecran a zero (apres avoir laisse partir les ecritures en vol) et on
  // revient par le menu, sinon le bouton manque pour une AUTRE raison.
  await schreibungenAbwarten(page, 60);
  await page.reload({ waitUntil: "domcontentloaded" });
  await warten(2500);
  await zumSchirm(page, o, eintrag);
  r = await klick();
  if (r) { await warten(700); return { ok: true, wie: r, nachNeuladen: true }; }
  return { ok: false, grund: "aucun bouton commencant par « ＋ » hors du menu lateral sur cet ecran" };
}

/** Remplit le formulaire d Ereignis, scope a sa boite `.kf-item.blau` — jamais
 *  le « Filter Fahrzeug » qui vit a cote (meme piege que rz-fp-ereignis). */
//
//  AUDIT DU 08.10.2026 (lot 1) : Fahrzeug et Ereignistyp sont des JosanWahl
//  (FuhrparkBereich.jsx l.1660 et l.1664) ; « 0 select(s) » et le
//  formulaire n etait jamais rempli. Le Fahrzeug se prend au RANG 0 (la
//  premiere plaque offerte, comme avant : la liste n a pas d invite), le Typ
//  par son rang dans EREIGNIS_TYPEN (fuhrpark/logic.js l.495), libelles
//  traduits ; les deux se relisent sur leur bouton, puis les champs texte.
const EREIGNIS_TYPEN = ["panne", "unfall", "wartung", "tuev", "sonstiges"];
async function ereignisFormularFuellen(page, w) {
  const form = await page.evaluate(() => {
    const box = document.querySelector(".kf-item.blau");
    return box ? { da: true, nativ: box.querySelectorAll("select").length, hauswahl: box.querySelectorAll(".jw-knopf").length } : { da: false };
  });
  if (!form.da) return { ok: false, grund: "formulaire introuvable (.kf-item.blau absent)" };
  if (form.nativ >= 2 || form.hauswahl < 2) return ereignisFormularFuellenRoh(page, w);
  const rang = EREIGNIS_TYPEN.indexOf(String(w.typWert));
  const fz = await waehlen(page, null, { innerhalb: ".kf-item.blau", index: 0 }, 0, { marke: "fp-ereignis-fahrzeug" });
  const ty = rang < 0 ? { ok: false, grund: `« ${w.typWert} » n est pas dans EREIGNIS_TYPEN` }
    : await waehlen(page, null, { innerhalb: ".kf-item.blau", index: 1 }, rang, { marke: "fp-ereignis-typ" });
  const t = await ereignisFormularFuellenRoh(page, { ...w, ohneListen: true });
  const fahrzeug = fz.ok ? fz.text : null;
  const typ = ty.ok ? ty.text : null;
  return { ...t, ok: !!fahrzeug && !!typ && !!t.ok, fahrzeug, typ,
    grund: !fahrzeug ? `aucune option de vehicule dans la liste${fz.grund ? " : " + fz.grund : ""}`
      : !typ ? `aucune option de type de rang « ${w.typWert} »${ty.grund ? " : " + ty.grund : ""}` : t.grund };
}

const ereignisFormularFuellenRoh = (page, { typWert, datum, kosten, beschreibung, ohneListen = false }) => page.evaluate(
  ({ typWert, datum, kosten, beschreibung, ohneListen }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const box = document.querySelector(".kf-item.blau");
    if (!box) return { ok: false, grund: "formulaire introuvable (.kf-item.blau absent)" };
    const setSel = (sel, pred) => {
      const opt = [...sel.options].find(pred);
      if (!opt) return null;
      const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
      setter.call(sel, opt.value);
      sel.dispatchEvent(new Event("change", { bubbles: true }));
      return n(opt.textContent);
    };
    const setTxt = (el, w) => {
      if (!el) return false;
      const proto = el.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
      const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
      el.focus();
      setter.call(el, String(w));
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    };
    const selects = [...box.querySelectorAll("select")];
    if (!ohneListen && selects.length < 2) return { ok: false, grund: `${selects.length} select(s) dans le formulaire, 2 attendus (Fahrzeug, Ereignistyp)` };
    // Le vehicule n est pas ecrit en dur : on prend la PREMIERE option offerte
    // et on relit son libelle — le parc du staging bouge (un autre lot efface
    // des vehicules), un Kennzeichen grave ici serait un faux rouge.
    const fahrzeug = ohneListen ? "(liste de la maison)" : setSel(selects[0], (o) => !!o.value);
    // La valeur d une option de type est la CLE brute du catalogue
    // (logic.js#EREIGNIS_TYPEN) : elle ne se traduit jamais.
    const typ = ohneListen ? "(liste de la maison)" : setSel(selects[1], (o) => o.value === typWert);
    const datumFeld = box.querySelector('input[type="date"]');
    const okDatum = datum ? setTxt(datumFeld, datum) : true;
    const kostenFeld = box.querySelector('input[type="number"]');
    const okKosten = (kosten === null || kosten === undefined || kosten === "")
      ? true : setTxt(kostenFeld, kosten);
    const okText = setTxt(box.querySelector("textarea"), beschreibung);
    return {
      ok: !!fahrzeug && !!typ && okDatum && okKosten && okText,
      fahrzeug, typ,
      detail: { okDatum, okKosten, okText, aDatumFeld: !!datumFeld, aKostenFeld: !!kostenFeld },
      grund: !fahrzeug ? "aucune option de vehicule dans le select"
        : !typ ? `aucune option de type dont la valeur soit « ${typWert} »`
          : !okText ? "aucun textarea « Beschreibung » dans le formulaire" : undefined,
    };
  }, { typWert, datum, kosten, beschreibung, ohneListen });

/** « Speichern » du formulaire ouvert : `.kf-item.blau .kf-lt-akt button.btn-prim`
 *  (classe, jamais le mot). Rend le rectangle du bouton : un bouton hors ecran
 *  reste « clique » sans effet, et on doit pouvoir le lire dans `lu`. */
const formularSpeichern = (page) => page.evaluate(() => {
  const b = document.querySelector(".kf-item.blau .kf-lt-akt button.btn-prim");
  if (!b || b.disabled) return { ok: false, grund: "bouton d enregistrement absent ou ferme" };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  const r = b.getBoundingClientRect();
  b.click();
  return { ok: true, text: (b.innerText || "").replace(/\s+/g, " ").trim(),
    rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) } };
});

/** Attend que le formulaire se referme — c est le seul signe local que
 *  l ecriture a ete acceptee (un refus le laisse ouvert avec son toast). */
async function formularGeschlossen(page, sekunden = 30) {
  for (let i = 0; i < sekunden * 4; i++) {
    const offen = await page.evaluate(() => !!document.querySelector(".kf-item.blau"));
    if (!offen) return true;
    await warten(250);
  }
  return false;
}

/** Relit la liste jusqu a y trouver la carte marquee, au plus `sekunden`. */
async function karteAbwarten(page, marke, praedikat, sekunden = 30) {
  const depart = Date.now();
  let karten = [];
  for (;;) {
    karten = await ereignisKarten(page, marke);
    const treffer = karten.filter(praedikat || (() => true));
    if (treffer.length || Date.now() - depart > sekunden * 1000) {
      return { karte: treffer[0] || null, karten, gewartet_s: Math.round((Date.now() - depart) / 100) / 10 };
    }
    await warten(1000);
  }
}

/** Clique, DANS la carte marquee, le bouton de la barre du cycle qui porte
 *  `pikto`. `imZyklus:false` vise toute la carte (les ✎ / 🗑 de l en-tete). */
const karteKnopf = (page, marke, pikto, { imZyklus = true } = {}) => page.evaluate(
  ({ marke, pikto, imZyklus }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const karten = [...document.querySelectorAll(".kf-liste .kf-item")].filter((c) => n(c.innerText).includes(marke));
    if (!karten.length) return { ok: false, grund: `aucune carte ne porte la marque « ${marke} »` };
    for (const c of karten) {
      const wurzel = imZyklus ? c.querySelector(".kf-lt-akt") : c;
      if (!wurzel) continue;
      const b = [...wurzel.querySelectorAll("button")]
        .filter((x) => n(x.innerText).includes(pikto) && !x.disabled && x.getBoundingClientRect().width > 0)
        .sort((a, b2) => n(a.innerText).length - n(b2.innerText).length)[0];
      if (!b) continue;
      b.scrollIntoView({ block: "center", behavior: "instant" });
      const r = b.getBoundingClientRect();
      b.click();
      return { ok: true, text: n(b.innerText),
        rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) } };
    }
    return { ok: false,
      grund: `aucun bouton « ${pikto} » ${imZyklus ? "dans la barre du cycle (.kf-lt-akt)" : "dans la carte"} de « ${marke} »`,
      knoepfe: karten.map((c) => [...c.querySelectorAll("button")].map((b) => n(b.innerText))) };
  }, { marke, pikto, imZyklus });

/** Pose le montant dans le champ « Kosten € » du cycle (`input.inp.w-betrag`,
 *  FuhrparkBereich.jsx l.1660-1663) de la carte marquee. */
const kostenPosen = (page, marke, betrag) => page.evaluate(({ marke, betrag }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const karten = [...document.querySelectorAll(".kf-liste .kf-item")].filter((c) => n(c.innerText).includes(marke));
  for (const c of karten) {
    const inp = c.querySelector("input.inp.w-betrag");
    if (!inp) continue;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    inp.focus();
    setter.call(inp, String(betrag));
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    inp.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true, wert: inp.value };
  }
  return { ok: false, grund: "aucun champ « input.inp.w-betrag » (Kosten €) dans la carte : le cycle n est pas au stade « gemeldet »" };
}, { marke, betrag });

/** La COULEUR de la pastille du cycle est le fait (logic.js#panneStatusInfo) :
 *  gemeldet=rot, geschaetzt=blau, an_leitung=orange, erledigt=gruen. */
const STUFE = { rot: "gemeldet", blau: "geschaetzt", orange: "an_leitung", gruen: "erledigt" };
const stufeVon = (zyklus) => {
  if (!zyklus) return null;
  for (const farbe of ["gruen", "orange", "blau", "rot"]) {
    if (new RegExp("(^|\\s)" + farbe + "(\\s|$)").test(zyklus.klasse || "")) return STUFE[farbe];
  }
  return null;
};

/** Attend que la pastille du cycle atteigne `stufe` (par sa COULEUR). */
async function stufeAbwarten(page, marke, stufe, sekunden = 45) {
  const depart = Date.now();
  let karte = null;
  for (;;) {
    const r = await ereignisKarten(page, marke);
    karte = r[0] || null;
    const jetzt = karte ? stufeVon(karte.zyklus) : null;
    if (jetzt === stufe || Date.now() - depart > sekunden * 1000) {
      return { karte, stufe: jetzt, gewartet_s: Math.round((Date.now() - depart) / 100) / 10 };
    }
    await warten(1000);
  }
}

/** La precondition du cycle : une Ereignis « panne » marquee, existante ou
 *  creee A L ECRAN par le meme formulaire que l ancre `fuhrpark-ereignis-anlegen`.
 *  Rend { ok, karte, erzeugt } ou { ok:false, grund }. */
async function panneSichern(page, o) {
  const nav = await zumSchirm(page, o, "Ereignisse");
  if (!nav.ok) return { ok: false, grund: `ecran « Ereignisse » hors d atteinte : ${nav.grund || nav.aktiv}` };
  let da = (await ereignisKarten(page, MARKE_PANNE))[0] || null;
  if (da) return { ok: true, karte: da, erzeugt: false };

  const offen = await plusOeffnen(page, o, "Ereignisse");
  if (!offen.ok) return { ok: false, grund: offen.grund };
  const rempli = await ereignisFormularFuellen(page, {
    typWert: "panne", datum: TAG, kosten: "",
    beschreibung: `${MARKE_PANNE} — Getriebeschaden auf der Rückfahrt, Werkstatttermin offen.`,
  });
  if (!rempli.ok) return { ok: false, grund: `formulaire Ereignis : ${rempli.grund || "un champ n a pas pu etre pose"}`, rempli };
  const speichern = await formularSpeichern(page);
  if (!speichern.ok) return { ok: false, grund: speichern.grund };
  const zu = await formularGeschlossen(page);
  const nachrichten = await toasts(page);
  const gefunden = await karteAbwarten(page, MARKE_PANNE, null, 30);
  if (!gefunden.karte) {
    return { ok: false, rempli, speichern, formularZu: zu, toasts: nachrichten,
      grund: `l Ereignis marquee « ${MARKE_PANNE} » ne se relit pas dans la liste apres enregistrement${nachrichten.length ? " (toast : " + nachrichten.map((t) => t.text).join(" | ") + ")" : ""}` };
  }
  return { ok: true, karte: gefunden.karte, erzeugt: true, fahrzeug: rempli.fahrzeug, gewartet_s: gefunden.gewartet_s };
}

/** DEFAIT UN OBJET DE CETTE RECETTE, ET RIEN D AUTRE. `marke` doit etre une
 *  des marques declarees en tete de ce fichier : ce sont des chaines qui
 *  n appartiennent qu a ce lot, et une carte qui les porte a ete fabriquee
 *  ici. On ne passe JAMAIS a cette fonction une carte trouvee dans le monde.
 *  La suppression passe par le 🗑 de l en-tete et sa boite frage(), et n est
 *  declaree faite que lorsque la carte a DISPARU de la liste. */
async function ereignisEntfernen(page, marke, anker = "fuhrpark-ereignis-loeschen") {
  if (marke !== MARKE_PANNE && marke !== MARKE_LOESCH) {
    return { ok: false, grund: `refus : « ${marke} » n est pas une marque de cette recette, on ne supprime pas un objet du monde` };
  }
  const klick = await karteKnopf(page, marke, "🗑", { imZyklus: false });
  if (!klick.ok) return { ok: false, grund: klick.grund, klick };
  let box = null;
  for (let i = 0; i < 40 && !box; i++) { box = await frageLesen(page); if (!box) await warten(250); }
  if (!box) return { ok: false, klick, grund: "le clic sur 🗑 n a ouvert aucune boite de confirmation" };
  const bestaetigt = await frageBestaetigen(page, anker);
  if (!bestaetigt.ok) return { ok: false, klick, box, grund: bestaetigt.grund };
  const depart = Date.now();
  for (;;) {
    const reste = await ereignisKarten(page, marke);
    if (!reste.length) return { ok: true, klick, box, gewartet_s: Math.round((Date.now() - depart) / 100) / 10 };
    if (Date.now() - depart > 30000) {
      return { ok: false, klick, box, grund: `la carte marquee « ${marke} » est toujours dans la liste 30 s apres la confirmation` };
    }
    await warten(1000);
  }
}

/** Rend la panne MARQUEE au stade « gemeldet », en defaisant au besoin ce que
 *  cette recette a elle-meme pose — jamais autre chose.
 *
 *  POURQUOI CE DETOUR. MARKE_PANNE est fixe : des le deuxieme lauf, la carte
 *  d hier est au stade « erledigt ». Rendre PASS sur cette lecture serait un
 *  vert gratuit a vie (les trois portes du cycle ne seraient plus jamais
 *  ouvertes) ; aller chercher une AUTRE panne du parc pour avoir un
 *  « gemeldet » sous la main serait pire encore : on chiffrerait, facturerait
 *  et clorait la panne d un homme de la campagne, sans retour possible. La
 *  seule voie honnete est de retirer NOTRE carte et de la reposer.
 *
 *  Rend { ok, karte, erzeugt, zurueckgesetzt } ou { ok:false, grund }. */
async function panneGemeldetSichern(page, o) {
  const r = await panneSichern(page, o);
  if (!r.ok) return r;
  const stufe = stufeVon(r.karte.zyklus);
  if (stufe === "gemeldet") return { ...r, zurueckgesetzt: false, stufe };
  if (r.erzeugt) {
    // Elle vient d etre creee et ne porte pas « gemeldet » : la porte du cycle
    // manque au build servi. On ne fabrique rien d autre, on nomme le manque.
    return { ok: false, karte: r.karte, stufe,
      grund: `l Ereignis « panne » creee a l ecran ne porte pas de pastille « gemeldet » (lue « ${stufe || "aucune"} ») : le cycle ne s ouvre que par repository.js#ereignisSpeichern (l.582, oeffnetZyklus, correctif du 13.09) ou par panneMelden, reserve au Mitarbeiter proprietaire (App.jsx#MaFahrzeugPanel) — le build servi ne porte peut-etre pas ce correctif` };
  }
  const weg = await ereignisEntfernen(page, MARKE_PANNE, "fuhrpark-ereignis-anlegen (rejeu : retrait de son propre exemplaire)");
  if (!weg.ok) {
    return { ok: false, karte: r.karte, stufe, weg,
      grund: `la panne marquee d un lauf precedent est au stade « ${stufe || "sans cycle"} » et n a pas pu etre retiree pour etre rejouee : ${weg.grund}` };
  }
  const neu = await panneSichern(page, o);
  if (!neu.ok) return neu;
  const stufeNeu = stufeVon(neu.karte.zyklus);
  if (stufeNeu !== "gemeldet") {
    return { ok: false, karte: neu.karte, stufe: stufeNeu,
      grund: `l Ereignis « panne » reposee a l ecran ne porte pas de pastille « gemeldet » (lue « ${stufeNeu || "aucune"} ») : le cycle ne s ouvre que par repository.js#ereignisSpeichern (l.582, oeffnetZyklus, correctif du 13.09) — le build servi ne porte peut-etre pas ce correctif` };
  }
  return { ...neu, zurueckgesetzt: true, stufe: stufeNeu, altStufe: stufe };
}

// ------------------------------------------------------------
//  Ecran « Versicherung »
// ------------------------------------------------------------
const versTabelle = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const W = document.querySelector(".content") || document;
  const t = W.querySelector("section.sec table.tbl");
  const kopfT = n((W.querySelector("section.sec .sec-t") || {}).innerText);
  const summe = n((W.querySelector(".kf-lt-betraege") || {}).innerText);
  if (!t) return { kopfT, summe, kopf: null, zeilen: [] };
  return {
    kopfT, summe,
    kopf: [...t.querySelectorAll("thead th")].map((th) => n(th.innerText)),
    zeilen: [...t.querySelectorAll("tbody tr")].map((tr) => ({
      zellen: [...tr.querySelectorAll("td")].map((td) => n(td.innerText)),
      text: n(tr.innerText),
    })),
  };
});

// AUDIT DU 08.10.2026 (lot 1) : le Fahrzeug du contrat est une JosanWahl
// (FuhrparkBereich.jsx l.1883, sans invite : le rang 0 est la premiere
// plaque, comme la premiere option a valeur d avant). A la CREATION il se
// choisit d abord par waehlen() ; les champs suivent dans l ancien poseur,
// qui ne touche plus la liste.
async function versFormularFuellen(page, werte) {
  const w = werte || {};
  if (!w.fahrzeugWaehlen) return versFormularFuellenRoh(page, w);
  const hauswahl = await page.evaluate(() => {
    const box = document.querySelector(".kf-item.blau");
    return !!(box && !box.querySelector("select") && box.querySelector(".jw-knopf"));
  });
  if (!hauswahl) return versFormularFuellenRoh(page, w);
  const fz = await waehlen(page, null, { innerhalb: ".kf-item.blau", index: 0 }, 0, { marke: "fp-vers-fahrzeug" });
  const r = await versFormularFuellenRoh(page, { ...w, fahrzeugWaehlen: false });
  if (!fz.ok) return { ...r, ok: false, fahrzeug: null, grund: `aucune option de vehicule dans la liste : ${fz.grund}` };
  return { ...r, fahrzeug: fz.text };
}

const versFormularFuellenRoh = (page, werte) => page.evaluate((w) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const box = document.querySelector(".kf-item.blau");
  if (!box) return { ok: false, grund: "formulaire introuvable (.kf-item.blau absent)" };
  const setTxt = (el, wert) => {
    if (!el) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    el.focus();
    setter.call(el, String(wert));
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  };
  // Le vehicule ne se (re)choisit QU A LA CREATION : une edition qui
  // repositionnerait le select sur la premiere option DEPLACERAIT le contrat
  // d un vehicule a l autre sans que personne ne l ait demande.
  const sel = w.fahrzeugWaehlen ? box.querySelector("select") : null;
  let fahrzeug = null;
  if (sel) {
    const opt = [...sel.options].find((o) => !!o.value);
    if (opt) {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
      setter.call(sel, opt.value);
      sel.dispatchEvent(new Event("change", { bubbles: true }));
      fahrzeug = n(opt.textContent);
    }
  }
  const alle = [...box.querySelectorAll("input")];
  // Ordre du JSX (VersicherungTab, l.1825-1831) : Versicherungsnummer (texte),
  // Von (date), Bis (date), Beitrag (number), Beitrag bis Januar (number),
  // Status (texte). On trie par TYPE, jamais par un label traduit.
  const texte = alle.filter((i) => !i.type || i.type === "text");
  const daten = alle.filter((i) => i.type === "date");
  const zahlen = alle.filter((i) => i.type === "number");
  const res = {
    fahrzeug,
    nummer: w.nummer != null ? setTxt(texte[0], w.nummer) : null,
    von: w.von != null ? setTxt(daten[0], w.von) : null,
    bis: w.bis != null ? setTxt(daten[1], w.bis) : null,
    beitrag: w.beitrag != null ? setTxt(zahlen[0], w.beitrag) : null,
    bisJanuar: w.bisJanuar != null ? setTxt(zahlen[1], w.bisJanuar) : null,
    status: w.status != null ? setTxt(texte[1], w.status) : null,
    felder: { texte: texte.length, daten: daten.length, zahlen: zahlen.length },
  };
  const manque = Object.entries(res).filter((e) => e[1] === false).map((e) => e[0]);
  const fahrzeugFehlt = !!w.fahrzeugWaehlen && !fahrzeug;
  return { ok: !fahrzeugFehlt && !manque.length, ...res,
    grund: fahrzeugFehlt ? "aucune option de vehicule dans le select"
      : manque.length ? `champ(s) introuvable(s) : ${manque.join(", ")}` : undefined };
}, werte);

const versZeileKnopf = (page, nummer, pikto) => page.evaluate(({ nummer, pikto }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const tr = [...document.querySelectorAll("table tbody tr")].find((r) => n(r.innerText).includes(nummer));
  if (!tr) return { ok: false, grund: `aucune ligne du tableau ne porte « ${nummer} »` };
  const b = [...tr.querySelectorAll("button")]
    .filter((x) => n(x.innerText).includes(pikto) && !x.disabled && x.getBoundingClientRect().width > 0)
    .sort((a, b2) => n(a.innerText).length - n(b2.innerText).length)[0];
  if (!b) return { ok: false, grund: `aucun bouton « ${pikto} » sur la ligne « ${nummer} »`,
    knoepfe: [...tr.querySelectorAll("button")].map((x) => n(x.innerText)) };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  const r = b.getBoundingClientRect();
  b.click();
  return { ok: true, rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) } };
}, { nummer, pikto });

async function versZeileAbwarten(page, nummer, praedikat, sekunden = 30) {
  const depart = Date.now();
  let t = null;
  for (;;) {
    t = await versTabelle(page);
    const z = t.zeilen.filter((x) => x.text.includes(nummer)).filter(praedikat || (() => true));
    if (z.length || Date.now() - depart > sekunden * 1000) {
      return { zeile: z[0] || null, tabelle: t, gewartet_s: Math.round((Date.now() - depart) / 100) / 10 };
    }
    await warten(1000);
  }
}

/** La precondition de la suppression : un contrat marque, existant ou cree
 *  A L ECRAN par le meme formulaire que l ancre `fuhrpark-versicherung-anlegen`. */
async function versicherungSichern(page, o) {
  const nav = await zumSchirm(page, o, "Versicherung");
  if (!nav.ok) return { ok: false, grund: `ecran « Versicherung » hors d atteinte : ${nav.grund || nav.aktiv}` };
  let t = await versTabelle(page);
  const da = t.zeilen.find((z) => z.text.includes(POLICE));
  if (da) return { ok: true, zeile: da, erzeugt: false };

  const offen = await plusOeffnen(page, o, "Versicherung");
  if (!offen.ok) return { ok: false, grund: offen.grund };
  const rempli = await versFormularFuellen(page, {
    fahrzeugWaehlen: true, nummer: POLICE, von: "2026-10-01", bis: "2027-09-30",
    beitrag: "840", bisJanuar: "210", status: "aktiv",
  });
  if (!rempli.ok) return { ok: false, grund: `formulaire Versicherung : ${rempli.grund || "un champ n a pas pu etre pose"}`, rempli };
  const speichern = await formularSpeichern(page);
  if (!speichern.ok) return { ok: false, grund: speichern.grund };
  const zu = await formularGeschlossen(page);
  const nachrichten = await toasts(page);
  const gefunden = await versZeileAbwarten(page, POLICE, null, 30);
  if (!gefunden.zeile) {
    return { ok: false, rempli, formularZu: zu, toasts: nachrichten,
      grund: `le contrat « ${POLICE} » ne se relit pas dans le tableau apres enregistrement${nachrichten.length ? " (toast : " + nachrichten.map((x) => x.text).join(" | ") + ")" : ""}` };
  }
  return { ok: true, zeile: gefunden.zeile, erzeugt: true, fahrzeug: rempli.fahrzeug,
    tabelle: gefunden.tabelle, gewartet_s: gefunden.gewartet_s };
}

/** Retire LE contrat de cette recette — celui dont le numero de police est
 *  POLICE, une chaine qui n appartient qu a ce lot. Aucun autre contrat du
 *  parc n est atteignable par cette fonction. */
async function versicherungEntfernen(page, anker = "fuhrpark-versicherung-loeschen") {
  const klick = await versZeileKnopf(page, POLICE, "🗑");
  if (!klick.ok) return { ok: false, grund: klick.grund, klick };
  let box = null;
  for (let i = 0; i < 40 && !box; i++) { box = await frageLesen(page); if (!box) await warten(250); }
  if (!box) return { ok: false, klick, grund: "le clic sur 🗑 n a ouvert aucune boite de confirmation" };
  const bestaetigt = await frageBestaetigen(page, anker);
  if (!bestaetigt.ok) return { ok: false, klick, box, grund: bestaetigt.grund };
  const depart = Date.now();
  for (;;) {
    const t = await versTabelle(page);
    if (!t.zeilen.some((z) => z.text.includes(POLICE))) {
      return { ok: true, klick, box, tabelle: t, gewartet_s: Math.round((Date.now() - depart) / 100) / 10 };
    }
    if (Date.now() - depart > 30000) {
      return { ok: false, klick, box, grund: `la ligne « ${POLICE} » est toujours dans le tableau 30 s apres la confirmation` };
    }
    await warten(1000);
  }
}

// ============================================================
//  LA TABLE DES GESTES — creation avant modification avant suppression.
//  Chaque geste reste toutefois AUTONOME : il fabrique lui-meme sa
//  precondition a l ecran si l ordre du pupitre ne la lui donne pas.
// ============================================================
export const GESTE = {

  // ----------------------------------------------------------
  //  S116 · TÜV & Wartung › TÜV FÄLLIG / DEMNÄCHST (radar)
  //  Lecture pure (fiche : « Avant : lecture pure »). Trois sections lues,
  //  puis la tuile ouverte : la fiche exige qu un clic ouvre une BOITE DE
  //  LECTURE (frage() non dangereuse) et « n ouvre JAMAIS un formulaire »
  //  (04.09, regle 2, audit C-8/C-9). On mesure donc QUATRE choses : la boite
  //  s ouvre, aucun formulaire n apparait, la boite N EST PAS dangereuse (son
  //  pictogramme est « ? » et non « 🗑 » — Bestaetigen.jsx l.74), et elle
  //  porte un bloc de DETAILS : c est lui qui nomme l ecran ou corriger
  //  l objet (« Das TÜV-Datum wird im Menü „Fahrzeugliste“ … »,
  //  FuhrparkBereich.jsx#fahrzeugLesen). La PHRASE ne se cherche pas en dur —
  //  elle passe par `tt` — mais son ABSENCE, elle, se mesure.
  // ----------------------------------------------------------
  "fuhrpark-tuev-radar": async (page, o) => {
    const nav = await zumSchirm(page, o, "TÜV & Wartung");
    if (!nav.ok) return { statut: "BLOCKED", grund: `ecran « TÜV & Wartung » hors d atteinte (groupe FUHRPARK) : ${nav.grund || nav.aktiv}` };

    const abschnitte = await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const W = document.querySelector(".content") || document;
      return [...W.querySelectorAll("section.sec")].map((s) => ({
        titel: n((s.querySelector(".sec-t") || {}).innerText),
        hinweis: n((s.querySelector(".hint") || {}).innerText).slice(0, 160),
        kacheln: [...s.querySelectorAll(".kf-liste .kf-item")].map((k) => ({
          titel: n((k.querySelector(".kf-item-t") || {}).innerText),
          klickbar: k.classList.contains("klickbar"),
          klasse: k.className,
          chips: [...k.querySelectorAll(".kf-chip")].map((c) => ({ text: n(c.innerText), klasse: c.className })),
        })),
        zeilen: [...s.querySelectorAll("table tbody tr")].map((r) => [...r.querySelectorAll("td")].map((d) => n(d.innerText))),
      }));
    });
    if (abschnitte.length < 3) {
      return { statut: "FAIL", lu: { abschnitte },
        grund: `l ecran ne rend que ${abschnitte.length} section(s) ; la fiche en annonce trois (TÜV FÄLLIG/DEMNÄCHST, ALLE TÜV-TERMINE, WARTUNGEN & TÜV-EREIGNISSE)` };
    }
    const radar = abschnitte[0], tabelle = abschnitte[1], ereignisse = abschnitte[2];
    if (!tabelle.zeilen.length && !radar.kacheln.length) {
      return { statut: "FAIL", lu: { abschnitte },
        grund: "ni le radar ni « ALLE TÜV-TERMINE » ne portent une seule ligne : aucun vehicule du parc n a de date de TÜV lisible a l ecran" };
    }

    // La tuile s ouvre-t-elle, et sur QUOI ? (le fait, jamais le clic)
    let kachel = null;
    if (radar.kacheln.length) {
      const geklickt = await page.evaluate(() => {
        const W = document.querySelector(".content") || document;
        const s = W.querySelectorAll("section.sec")[0];
        const k = s && s.querySelector(".kf-liste .kf-item.klickbar");
        if (!k) return { ok: false, grund: "la premiere tuile du radar ne porte pas la classe « klickbar »" };
        k.scrollIntoView({ block: "center", behavior: "instant" });
        const r = k.getBoundingClientRect();
        k.click();
        return { ok: true, text: (k.innerText || "").replace(/\s+/g, " ").trim(),
          rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) } };
      });
      if (!geklickt.ok) return { statut: "FAIL", lu: { abschnitte, geklickt }, grund: geklickt.grund };
      let box = null;
      for (let i = 0; i < 40 && !box; i++) { box = await frageLesen(page); if (!box) await warten(250); }
      if (!box) {
        return { statut: "FAIL", lu: { abschnitte, geklickt },
          grund: "la tuile du radar a ete cliquee et AUCUNE boite de lecture ne s est ouverte (defaut C-8/C-9 du 04.09 : une tuile qui nomme un probleme et ne s ouvre sur rien)" };
      }
      const formularDanach = await page.evaluate(() => !!document.querySelector(".kf-item.blau"));
      const zu = await frageSchliessen(page, "fuhrpark-tuev-radar");
      kachel = { geklickt, box, formularDanach, geschlossen: zu.ok, grundZu: zu.grund };
      if (formularDanach) {
        return { statut: "FAIL", lu: { abschnitte, kachel },
          grund: "la tuile a ouvert un FORMULAIRE : la fiche dit « le clic n ouvre jamais un formulaire » (04.09, regle 2)" };
      }
      if (!zu.ok) return { statut: "FAIL", lu: { abschnitte, kachel }, grund: zu.grund };
      const kz = (radar.kacheln[0].titel || "").replace(/^[^A-Z0-9]*/, "");
      if (kz && !box.text.includes(kz.split(" ·")[0])) {
        return { statut: "FAIL", lu: { abschnitte, kachel },
          grund: `la boite de lecture ne repete pas le vehicule de la tuile (« ${kz.split(" ·")[0]} » absent de « ${box.text.slice(0, 160)} »)` };
      }
      if (box.gefahr !== false) {
        return { statut: "FAIL", lu: { abschnitte, kachel },
          grund: `la tuile du radar ouvre une boite DANGEREUSE (pictogramme « ${box.ic || "?"} », fond ${box.icFarbe || "?"}) : la fiche exige une boite de LECTURE, frage() non dangereuse` };
      }
      if (!box.details) {
        return { statut: "FAIL", lu: { abschnitte, kachel },
          grund: "la boite de lecture ne porte AUCUN bloc de details (« .frage-det ») : c est lui qui nomme l ecran ou corriger l objet, et la fiche l exige (04.09, C-8/C-9)" };
      }
    }

    // La troisieme section s ouvre de la meme facon (ereignisLesen).
    let ereignisKachel = null;
    if (ereignisse.kacheln.length) {
      const geklickt = await page.evaluate(() => {
        const W = document.querySelector(".content") || document;
        const s = W.querySelectorAll("section.sec")[2];
        const k = s && s.querySelector(".kf-liste .kf-item.klickbar");
        if (!k) return { ok: false };
        k.scrollIntoView({ block: "center", behavior: "instant" });
        k.click();
        return { ok: true, text: (k.innerText || "").replace(/\s+/g, " ").trim() };
      });
      if (geklickt.ok) {
        let box = null;
        for (let i = 0; i < 30 && !box; i++) { box = await frageLesen(page); if (!box) await warten(250); }
        const zu = box ? await frageSchliessen(page, "fuhrpark-tuev-radar") : { ok: false, grund: "aucune boite" };
        ereignisKachel = { geklickt, box, geschlossen: zu.ok };
      }
    }

    return { statut: "PASS", lu: {
      eintrag: await aktiveEintrag(page),
      radar: { titel: radar.titel, hinweis: radar.hinweis, kacheln: radar.kacheln.length, erste: radar.kacheln.slice(0, 3) },
      alleTermine: { titel: tabelle.titel, zeilen: tabelle.zeilen.length, erste: tabelle.zeilen.slice(0, 4) },
      wartungen: { titel: ereignisse.titel, kacheln: ereignisse.kacheln.length, erste: ereignisse.kacheln.slice(0, 2) },
      lesekasten: kachel, ereignisKasten: ereignisKachel,
    } };
  },

  // ----------------------------------------------------------
  //  S116 · TÜV & Wartung › cloches automatiques (FuhrparkWaechter)
  //  EFFET AUTOMATIQUE, sans clic : la sentinelle envoie a dispo:fuhrpark ET
  //  dispo:chefin. Ce profil EST dispo:fuhrpark — la preuve est donc dans SA
  //  propre cloche. On relit d abord le radar (quels vehicules la regle
  //  designe), puis la cloche doit nommer l un d eux ; et l ouverture de la
  //  cloche doit ramener a l ecran « fzwartung » (ziel de la notification).
  //
  //  DEUX PIEGES QUE CE GESTE EVITE MAINTENANT.
  //   a) « une cloche quelconque nomme un vehicule du radar » ne mesure PAS la
  //      sentinelle : le meme profil recoit aussi fz_anfrage, fz_protokoll et
  //      fz_panne, qui portent tous le Kennzeichen en clair (repository.js).
  //      Sur quatorze jours de campagne il y en a forcement une. On exige donc
  //      le Kennzeichen ET le mot « TÜV », qui n appartient qu au corps ecrit
  //      par FuhrparkWaechter (« … — TÜV ist ABGELAUFEN (…) ») et ne se
  //      traduit pas. Le `.nc-item` ne porte aucun attribut d identite dans le
  //      DOM : l id deterministe `fz-tuev:<fzId>:<stufe>` n est pas lisible a
  //      l ecran, sinon ce serait lui qu on lirait.
  //   b) mesurer la cible du clic depuis l ecran « TÜV & Wartung » ne mesure
  //      rien non plus : on y est deja, et « rien ne s est passe » se lit
  //      exactement comme « la cible a fonctionne ». On part donc d un AUTRE
  //      ecran du meme groupe, et on exige le RETOUR sur l entree du TÜV — son
  //      libelle est celui que le menu a rendu lui-meme, jamais un mot ecrit
  //      en dur ici (il est traduit).
  // ----------------------------------------------------------
  "fuhrpark-tuev-waechter": async (page, o) => {
    const nav = await zumSchirm(page, o, "TÜV & Wartung");
    if (!nav.ok) return { statut: "BLOCKED", grund: `ecran « TÜV & Wartung » hors d atteinte : ${nav.grund || nav.aktiv}` };
    const tuevEintrag = await aktiveEintrag(page);

    // Les Kennzeichen que la regle (tuevMeldungStufen) doit avoir signales :
    // ceux du radar, c est-a-dire TÜV expire ou a moins de 60 jours.
    const faellig = await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const W = document.querySelector(".content") || document;
      const s = W.querySelectorAll("section.sec")[0];
      if (!s) return [];
      return [...s.querySelectorAll(".kf-liste .kf-item")].map((k) => {
        const t = n((k.querySelector(".kf-item-t") || {}).innerText);
        return { titel: t, kennzeichen: t.replace(/^[^A-Za-z0-9]+/, "").split(" ·")[0].trim(),
          chip: n((k.querySelector(".kf-chip") || {}).innerText) };
      });
    });
    if (!faellig.length) {
      return { statut: "BLOCKED", lu: { faellig },
        grund: "aucun vehicule dans la fenetre J-60/J-30 : la sentinelle n a rien a envoyer, et la cloche ne peut pas etre relue pour ce fait (il faudrait un vehicule dont le TÜV expire dans moins de 60 jours)" };
    }

    // (b) On QUITTE l ecran vise avant d ouvrir la cloche : sans cela, la
    // cible {view:"fzwartung"} ne se distingue pas d un clic sans effet.
    const abfahrt = await zumSchirm(page, o, "Fahrzeugliste");
    const vorher = await aktiveEintrag(page);
    if (!abfahrt.ok || !vorher || !tuevEintrag || vorher === tuevEintrag) {
      return { statut: "BLOCKED", lu: { faellig, tuevEintrag, vorher, abfahrt },
        grund: `impossible de quitter l ecran « TÜV & Wartung » avant d ouvrir la cloche (entree active « ${vorher || "aucune"} ») : la cible de la notification ne serait pas mesurable, un clic sans effet se lirait comme un succes` };
    }

    const glocke = await page.evaluate(() => {
      const b = document.querySelector("button.nbell");
      if (!b) return { ok: false };
      b.scrollIntoView({ block: "center", behavior: "instant" });
      b.click();
      return { ok: true, badge: (b.innerText || "").replace(/\s+/g, " ").trim() };
    });
    if (!glocke.ok) {
      return { statut: "BLOCKED", lu: { faellig, vorher },
        grund: "aucun bouton de cloche « button.nbell » dans la barre : le centre de notifications n est pas atteignable depuis ce profil" };
    }
    let panel = false;
    for (let i = 0; i < 40 && !panel; i++) {
      panel = await page.evaluate(() => !!document.querySelector(".nbell-panel .ncenter"));
      if (!panel) await warten(300);
    }
    if (!panel) {
      return { statut: "FAIL", lu: { faellig, glocke, vorher },
        grund: "la cloche a ete cliquee et le panneau « .nbell-panel .ncenter » ne s est pas rendu" };
    }
    // §11.1 : les cloches actionnables sont GROUPEES — on deplie tout avant de lire.
    await page.evaluate(() => { for (const h of document.querySelectorAll(".nbell-panel .nc-gruppe-h")) h.click(); });
    await warten(700);
    const eintraege = await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const p = document.querySelector(".nbell-panel");
      return [...p.querySelectorAll(".nc-item")].map((e, idx) => ({
        idx,
        titel: n((e.querySelector(".nc-t") || {}).innerText),
        text: [...e.querySelectorAll(".nc-x")].map((x) => n(x.innerText)).join(" "),
        klasse: e.className,
      }));
    });
    // (a) Le titre est traduit (tt) ; le CORPS est une chaine fabriquee par
    // FuhrparkWaechter (`${kennzeichen} … — TÜV ist ABGELAUFEN (…)`) qu aucune
    // table de traduction ne porte. Il faut LES DEUX : le vehicule du radar ET
    // le mot « TÜV » — le seul Kennzeichen attraperait une fz_anfrage, une
    // fz_protokoll ou une fz_panne du meme vehicule.
    const mitKennzeichen = eintraege.filter((e) => faellig.some((f) => f.kennzeichen && (e.text + " " + e.titel).includes(f.kennzeichen)));
    const treffer = mitKennzeichen.find((e) => (e.text + " " + e.titel).includes("TÜV"));
    if (!treffer) {
      await page.evaluate(() => { const b = document.querySelector("button.nbell"); if (b) b.click(); });
      return { statut: "FAIL", lu: { faellig, vorher, anzahl: eintraege.length,
        mitKennzeichenOhneTuev: mitKennzeichen.slice(0, 6).map((e) => ({ titel: e.titel, text: e.text.slice(0, 160) })),
        eintraege: eintraege.slice(0, 12) },
        grund: `aucune cloche du profil fuhrpark ne porte a la fois un vehicule du radar (${faellig.map((f) => f.kennzeichen).join(", ")}) et le mot « TÜV »${mitKennzeichen.length ? ` — ${mitKennzeichen.length} cloche(s) nomment bien le vehicule, mais aucune ne vient de la sentinelle` : ""} : FuhrparkWaechter devrait envoyer a dispo:fuhrpark ET dispo:chefin (notificationsRepository.sendeAlle)` };
    }

    // L effet du clic : la cloche referme et ouvre l ecran vise ({view:"fzwartung"}).
    await page.evaluate((idx) => {
      const e = document.querySelectorAll(".nbell-panel .nc-item")[idx];
      if (e) { e.scrollIntoView({ block: "center", behavior: "instant" }); e.click(); }
    }, treffer.idx);
    // On attend le FAIT (l entree du TÜV redevient active), pas une duree.
    let nachher = null;
    for (let i = 0; i < 30; i++) {
      nachher = await aktiveEintrag(page);
      if (nachher === tuevEintrag) break;
      await warten(400);
    }
    const aufWartung = await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const W = document.querySelector(".content") || document;
      return [...W.querySelectorAll("section.sec .sec-t")].map((s) => n(s.innerText)).slice(0, 3);
    });
    if (nachher !== tuevEintrag) {
      return { statut: "FAIL", lu: { faellig, badge: glocke.badge, cloches: eintraege.length,
        cloche: { titel: treffer.titel, text: treffer.text.slice(0, 200), klasse: treffer.klasse },
        zielEintragVorher: vorher, zielEintragNachher: nachher, zielEintragErwartet: tuevEintrag,
        sektionenNachKlick: aufWartung },
        grund: `la cloche a ete ouverte et l ecran n est pas celui que la notification vise ({view:"fzwartung"}) : entree active « ${nachher || "aucune"} », attendue « ${tuevEintrag} » (depart « ${vorher} »)` };
    }

    return { statut: "PASS", lu: {
      faellig, badge: glocke.badge, cloches: eintraege.length,
      cloche: { titel: treffer.titel, text: treffer.text.slice(0, 200), klasse: treffer.klasse },
      zielEintragVorher: vorher, zielEintragNachher: nachher, zielEintragErwartet: tuevEintrag,
      sektionenNachKlick: aufWartung,
    } };
  },

  // ----------------------------------------------------------
  //  S116 · Ereignisse › ＋ Ereignis
  //  On pose une Ereignis de type « panne » (la valeur brute du catalogue,
  //  jamais un libelle traduit), datee du jour du lauf, sans cout — le
  //  chiffrage est le geste SUIVANT du cycle. La relecture : la carte porte
  //  le type, le vehicule, la date et la description marquee.
  //
  //  LA PORTE DOIT ETRE REELLEMENT OUVERTE A CHAQUE LAUF. MARKE_PANNE est fixe :
  //  relire la carte d hier et rendre PASS laisserait `ereignisSpeichern`
  //  inexerce a vie, et le geste resterait vert meme si la porte cassait. On
  //  retire donc d abord NOTRE carte du lauf precedent (marque de cette
  //  recette, par son propre 🗑) et on la repose. Si ce menage echoue, BLOCKED.
  // ----------------------------------------------------------
  "fuhrpark-ereignis-anlegen": async (page, o) => {
    const nav = await zumSchirm(page, o, "Ereignisse");
    if (!nav.ok) return { statut: "BLOCKED", grund: `ecran « Ereignisse » hors d atteinte (groupe FUHRPARK) : ${nav.grund || nav.aktiv}` };
    const vorher = await ereignisKopf(page);
    const schon = (await ereignisKarten(page, MARKE_PANNE))[0] || null;

    let entfernt = null;
    if (schon) {
      entfernt = await ereignisEntfernen(page, MARKE_PANNE, "fuhrpark-ereignis-anlegen (rejeu : retrait de son propre exemplaire)");
      if (!entfernt.ok) {
        return { statut: "BLOCKED", lu: { vorher, schon, entfernt },
          grund: `l Ereignis marquee d un lauf precedent n a pas pu etre retiree, la porte de creation ne peut donc pas etre jouee : ${entfernt.grund}` };
      }
    }

    const r = await panneSichern(page, o);
    if (!r.ok) return { statut: "FAIL", lu: { vorher, schon, entfernt, detail: r }, grund: r.grund };
    if (!r.erzeugt) {
      return { statut: "BLOCKED", lu: { vorher, schon, entfernt, detail: r },
        grund: "l objet marque etait deja la apres le menage : la porte « ＋ Ereignis » n a pas ete jouee, aucun verdict ne peut porter sur elle" };
    }

    const nachher = await ereignisKopf(page);
    const karte = r.karte;
    // La carte redit-elle CE QUI A ETE POSE ? type, vehicule, date, description.
    const datumDa = TAG_LABELS.some((d) => karte.text.includes(d));
    const beschreibungDa = karte.text.includes(MARKE_PANNE);
    const fahrzeugDa = /[A-ZÄÖÜ]{1,3}-[A-ZÄÖÜ]{1,2}\s?\d/.test(karte.titel);
    if (!datumDa || !beschreibungDa || !fahrzeugDa) {
      return { statut: "FAIL", lu: { vorher, nachher, karte, datumDa, beschreibungDa, fahrzeugDa, datumVarianten: TAG_LABELS },
        grund: `la carte existe mais ne redit pas tout : date ${datumDa ? "ok" : "absente"}, description marquee ${beschreibungDa ? "ok" : "absente"}, vehicule ${fahrzeugDa ? "ok" : "absent du titre"}` };
    }
    return { statut: "PASS", lu: {
      erzeugt: r.erzeugt, altesExemplarEntfernt: entfernt ? entfernt.ok : false,
      fahrzeug: r.fahrzeug || null,
      zaehlerVorher: vorher.zaehler, zaehlerNachher: nachher.zaehler,
      kostenPille: nachher.kostenPille, karte, gewartet_s: r.gewartet_s || null,
    } };
  },

  // ----------------------------------------------------------
  //  S117 · Ereignisse › 💶 Kosten schätzen (cycle Panne)
  //  Le cycle n existe que si l Ereignis porte un `panneStatus` : depuis le
  //  13.09 c est `ereignisSpeichern` (repository.js l.582, `oeffnetZyklus`)
  //  qui l ouvre pour toute panne NEUVE, la ou seul `panneMelden` (ecran du
  //  Mitarbeiter) le faisait avant. Si le build servi est anterieur a ce
  //  correctif, la pastille manque : le geste rend alors BLOCKED en nommant la
  //  porte manquante — jamais un faux vert, et SURTOUT pas un repli sur une
  //  panne trouvee dans le monde. Chiffrer la panne d un M01..M15 ecraserait
  //  le montant du gestionnaire (panneStatusSetzen l.1231) et enverrait a
  //  l homme qui l a signalee une cloche « Kosten geschätzt: 480,00 € » que
  //  rien ne rattrape : precaution 7 de l en-tete.
  //  LA PRECONDITION SE FABRIQUE SUR NOTRE PROPRE OBJET (panneGemeldetSichern
  //  retire et repose la carte marquee si son cycle est deja engage) — sans
  //  quoi, des le deuxieme lauf, le geste rendrait PASS sans rien toucher.
  //  LE VERDICT SE LIT DANS LA COULEUR DE LA PASTILLE, jamais dans le bouton
  //  qui PROPOSE l estimation (il porte le meme mot).
  // ----------------------------------------------------------
  "fuhrpark-panne-schaetzen": async (page, o) => {
    const r = await panneGemeldetSichern(page, o);
    if (!r.ok) return { statut: "BLOCKED", lu: r, grund: r.grund };
    const karte = r.karte;
    const marke = MARKE_PANNE;

    const BETRAG = 480;
    const pose = await kostenPosen(page, marke, BETRAG);
    if (!pose.ok) return { statut: "FAIL", lu: { karte, pose }, grund: pose.grund };
    const klick = await karteKnopf(page, marke, "💶");
    if (!klick.ok) return { statut: "FAIL", lu: { karte, pose, klick }, grund: klick.grund };
    const nach = await stufeAbwarten(page, marke, "geschaetzt", 45);
    const nachrichten = await toasts(page);
    if (nach.stufe !== "geschaetzt") {
      return { statut: "FAIL", lu: { pose, klick, nach, toasts: nachrichten },
        grund: `la pastille du cycle n a pas pris la couleur « blau » (geschaetzt) apres l estimation : lue « ${nach.stufe || "aucune"} »${nachrichten.length ? " — toast : " + nachrichten.map((t) => t.text).join(" | ") : ""}` };
    }
    const betragDa = hatBetrag(nach.karte.text, BETRAG);
    if (!betragDa) {
      return { statut: "FAIL", lu: { klick, nach, betrag: BETRAG },
        grund: `le statut est passe a « geschaetzt » mais la carte ne relit pas le montant estime (${BETRAG},00 €) : ${nach.karte.chips.map((c) => c.text).join(" | ")}` };
    }
    return { statut: "PASS", lu: {
      marke, betrag: BETRAG, klick, stufe: nach.stufe, pastille: nach.karte.zyklus,
      vorstufe: r.altStufe || null, eigenesExemplarZurueckgesetzt: !!r.zurueckgesetzt,
      chips: nach.karte.chips, knoepfe: nach.karte.knoepfe, gewartet_s: nach.gewartet_s,
    } };
  },

  // ----------------------------------------------------------
  //  S117 · Ereignisse › ➡ Rechnung an die Leitung senden
  //  La fiche enchaine « 📎 Rechnung anhängen » (input file DETACHE du DOM,
  //  FuhrparkBereich.jsx l.1563-1579 : `document.createElement("input")` —
  //  d ou `page.waitForFileChooser`, meme patron que rz-fp-panne) puis
  //  l envoi. La piece jointe se RELIT par l apparition du bouton « 👁 » — et
  //  c est un VERDICT, pas une note : `panneStatusSetzen` accepte `an_leitung`
  //  sans aucune facture (seul le montant est exige, repository.js l.1229), si
  //  bien qu une piece jointe qui ne s attache plus laisserait la pastille
  //  passer a l orange et le geste vert. On exige donc les deux.
  //  L envoi se relit dans la COULEUR de la pastille (orange = an_leitung).
  //
  //  ON N ATTACHE RIEN SUR UNE FACTURE EXISTANTE. Au stade « geschaetzt » le
  //  bouton est `📎 {rechnungDateiName || "Rechnung anhängen"}` : le MEME
  //  bouton remplace le pointeur (panneStatusSetzen l.1233). Le geste ne
  //  travaille que sur SA panne marquee, et il refuse encore de cliquer 📎 si
  //  un « 👁 » est deja la — une vraie facture de garage ne se recouvre pas
  //  d un PNG d un pixel.
  // ----------------------------------------------------------
  "fuhrpark-panne-leitung": async (page, o) => {
    const r = await panneGemeldetSichern(page, o);
    if (!r.ok) return { statut: "BLOCKED", lu: r, grund: r.grund };
    const marke = MARKE_PANNE;

    // Precondition de la fiche : « un montant chiffre existe deja (sinon
    // "Zuerst die Kosten schätzen") » — fabriquee SUR NOTRE PROPRE objet.
    const pose = await kostenPosen(page, marke, 480);
    const klickS = pose.ok && await karteKnopf(page, marke, "💶");
    const vor = await stufeAbwarten(page, marke, "geschaetzt", 45);
    if (vor.stufe !== "geschaetzt") {
      return { statut: "BLOCKED", lu: { pose, klick: klickS, nach: vor },
        grund: `precondition non obtenue : l estimation prealable (« 💶 ») n a pas fait passer la pastille en « geschaetzt » (lue « ${vor.stufe || "aucune"} »)` };
    }

    // Les boutons du cycle AVANT la piece jointe : s il y a deja un « 👁 »,
    // une facture est attachee et 📎 la remplacerait — on ne clique pas.
    const zyklusKnoepfe = (marke) => page.evaluate((marke) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const c = [...document.querySelectorAll(".kf-liste .kf-item")].find((x) => n(x.innerText).includes(marke));
      if (!c) return null;
      const bar = c.querySelector(".kf-lt-akt");
      return bar ? [...bar.querySelectorAll("button")].map((b) => n(b.innerText)) : null;
    }, marke);
    const augeVorher = await zyklusKnoepfe(marke);
    if (augeVorher && augeVorher.some((t) => t.includes("👁"))) {
      return { statut: "BLOCKED", lu: { knoepfeVorAnhang: augeVorher },
        grund: "la panne marquee porte DEJA une facture (bouton « 👁 » present) : cliquer 📎 la remplacerait, et ce geste ne recouvre jamais une piece jointe existante" };
    }

    // La piece jointe. Le chooser est INTERCEPTE par Puppeteer des l appel de
    // waitForFileChooser : aucune fenetre native ne s ouvre sur la machine.
    const { writeFileSync } = await import("node:fs");
    const { tmpdir } = await import("node:os");
    const { join } = await import("node:path");
    const datei = join(tmpdir(), `vt2609-be-fp3-rechnung-${Date.now()}.png`);
    writeFileSync(datei, Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=", "base64"));
    let anhang = false;
    try {
      const [chooser] = await Promise.all([
        page.waitForFileChooser({ timeout: 15000 }),
        karteKnopf(page, marke, "📎"),
      ]);
      await chooser.accept([datei]);
      anhang = true;
    } catch (e) { anhang = String((e && e.message) || e).slice(0, 160); }

    // On attend le FAIT — l apparition du « 👁 » — au lieu d un delai devine :
    // prepFile + saveFile + panneStatusSetzen s enchainent, et 2 s fixes
    // tombaient parfois avant que la porte ait rendu la main.
    let augeDa = null, augeSichtbar = false;
    const wartenAufAuge = Date.now();
    for (let i = 0; i < 80; i++) {
      augeDa = await zyklusKnoepfe(marke);
      augeSichtbar = !!(augeDa && augeDa.some((t) => t.includes("👁")));
      if (augeSichtbar) break;
      await warten(500);
    }
    const anhangToasts = await toasts(page);
    if (anhang !== true || !augeSichtbar) {
      return { statut: "FAIL", lu: { rechnungAngehaengt: anhang, knoepfeNachAnhang: augeDa,
        toasts: anhangToasts.map((t) => t.text), gewartet_s: Math.round((Date.now() - wartenAufAuge) / 100) / 10 },
        grund: anhang !== true
          ? `la facture n a pas pu etre attachee (« 📎 Rechnung anhängen ») : ${anhang}`
          : `la facture a ete remise au selecteur de fichier mais le bouton « 👁 » n apparait pas dans la barre du cycle apres 40 s : rien ne prouve que panneStatusSetzen a enregistre rechnungDateiId (boutons lus : ${(augeDa || []).join(" | ") || "aucun"})${anhangToasts.length ? " — toast : " + anhangToasts.map((t) => t.text).join(" | ") : ""}` };
    }

    const klick = await karteKnopf(page, marke, "➡");
    if (!klick.ok) return { statut: "FAIL", lu: { anhang, augeDa, klick }, grund: klick.grund };
    const nach = await stufeAbwarten(page, marke, "an_leitung", 45);
    const nachrichten = await toasts(page);
    if (nach.stufe !== "an_leitung") {
      return { statut: "FAIL", lu: { anhang, augeDa, klick, nach, toasts: nachrichten },
        grund: `la pastille du cycle n a pas pris la couleur « orange » (an_leitung) apres l envoi : lue « ${nach.stufe || "aucune"} »${nachrichten.length ? " — toast : " + nachrichten.map((t) => t.text).join(" | ") : ""}` };
    }
    return { statut: "PASS", lu: {
      marke, rechnungAngehaengt: anhang, knoepfeVorAnhang: augeVorher,
      knoepfeNachAnhang: augeDa, augeSichtbar, klick,
      stufe: nach.stufe, pastille: nach.karte.zyklus, knoepfe: nach.karte.knoepfe,
      eigenesExemplarZurueckgesetzt: !!r.zurueckgesetzt,
      toasts: nachrichten.map((t) => t.text), gewartet_s: nach.gewartet_s,
    } };
  },

  // ----------------------------------------------------------
  //  S117 · Ereignisse › ✓ Erledigt (Panne reparee)
  //  Le bouton n est rendu qu au stade « an_leitung » : la precondition se
  //  fabrique a l ecran (estimation puis envoi) SUR LA PANNE MARQUEE, jamais
  //  sur une panne trouvee. C est ici que le repli d avant etait le plus large
  //  et le plus grave : il acceptait n importe quelle panne du parc, a
  //  n importe quel stade, et la poussait jusqu a « erledigt » — 480 € ecrases,
  //  facture inventee a dispo:chefin, puis trois cloches declarant a
  //  l Einsatzleitung et au Kraftstoff qu un vehicule encore a l atelier est
  //  « wieder einsatzbereit ». Rien de tout cela ne se defait a l ecran.
  //  Le fait se relit dans la couleur « gruen » de la pastille.
  // ----------------------------------------------------------
  "fuhrpark-panne-erledigt": async (page, o) => {
    const r = await panneGemeldetSichern(page, o);
    if (!r.ok) return { statut: "BLOCKED", lu: r, grund: r.grund };
    const marke = MARKE_PANNE;
    const etappen = [];
    {
      const pose = await kostenPosen(page, marke, 480);
      const k = pose.ok && await karteKnopf(page, marke, "💶");
      const n1 = await stufeAbwarten(page, marke, "geschaetzt", 45);
      etappen.push({ etappe: "schaetzen", pose, klick: k, stufe: n1.stufe });
      if (n1.stufe !== "geschaetzt") {
        return { statut: "BLOCKED", lu: { etappen },
          grund: `precondition non obtenue : l estimation prealable n a pas abouti (pastille « ${n1.stufe || "aucune"} »)` };
      }
    }
    {
      const k = await karteKnopf(page, marke, "➡");
      const n2 = await stufeAbwarten(page, marke, "an_leitung", 45);
      etappen.push({ etappe: "leitung", klick: k, stufe: n2.stufe });
      if (n2.stufe !== "an_leitung") {
        return { statut: "BLOCKED", lu: { etappen },
          grund: `precondition non obtenue : l envoi a la Leitung n a pas abouti (pastille « ${n2.stufe || "aucune"} »)` };
      }
    }

    const klick = await karteKnopf(page, marke, "✓");
    if (!klick.ok) return { statut: "FAIL", lu: { etappen, klick }, grund: klick.grund };
    const nach = await stufeAbwarten(page, marke, "erledigt", 45);
    const nachrichten = await toasts(page);
    if (nach.stufe !== "erledigt") {
      return { statut: "FAIL", lu: { etappen, klick, nach, toasts: nachrichten },
        grund: `la pastille du cycle n a pas pris la couleur « gruen » (erledigt) : lue « ${nach.stufe || "aucune"} »${nachrichten.length ? " — toast : " + nachrichten.map((t) => t.text).join(" | ") : ""}` };
    }
    return { statut: "PASS", lu: {
      marke, etappen, klick, stufe: nach.stufe, pastille: nach.karte.zyklus,
      eigenesExemplarZurueckgesetzt: !!r.zurueckgesetzt,
      knoepfe: nach.karte.knoepfe, gewartet_s: nach.gewartet_s,
    } };
  },

  // ----------------------------------------------------------
  //  S117 · Ereignisse › 🗑 Ereignis entfernen
  //  On ne detruit pas un fait du monde joue : le geste CREE son propre
  //  Ereignis a supprimer (avec un cout, pour que la boite le nomme et que
  //  « Kosten gesamt » bouge des deux cotes), puis le supprime.
  //
  //  CE QUE LE VERDICT MESURE VRAIMENT, ET CE QU IL NE MESURE PAS. La fiche
  //  exige que la boite nomme le TYPE, le VEHICULE, la DATE, le MONTANT, la
  //  phrase sur la statistique et « unwiderruflich ». Les deux phrases
  //  passent par `tt` (FuhrparkBereich.jsx l.1512-1518) : les chercher en dur
  //  fabriquerait un faux rouge des qu une autre langue est posee, elles
  //  restent donc CONSIGNEES dans `lu.box` sans entrer au verdict. Le type
  //  non plus : son libelle est traduit. Entrent au verdict le montant
  //  (hatBetrag, espace insecable compris), la date, le KENNZEICHEN — lu
  //  dans le titre de la carte, donc exactement tel que l ecran l ecrit, sans
  //  gabarit de plaque devine — puis l EFFET : la ligne disparait, le
  //  compteur de la section perd un, et « Kosten gesamt » retrouve la valeur
  //  qu il avait avant la creation (quand c est ce geste qui a cree la
  //  victime : sinon le total d avant contenait deja son montant).
  // ----------------------------------------------------------
  "fuhrpark-ereignis-loeschen": async (page, o) => {
    const nav = await zumSchirm(page, o, "Ereignisse");
    if (!nav.ok) return { statut: "BLOCKED", grund: `ecran « Ereignisse » hors d atteinte : ${nav.grund || nav.aktiv}` };
    const BETRAG = 125.5;

    // 1. La precondition, fabriquee a l ecran (idempotente).
    let opfer = (await ereignisKarten(page, MARKE_LOESCH))[0] || null;
    const kopfVor = await ereignisKopf(page);
    const selbstAngelegt = !opfer;
    if (!opfer) {
      const offen = await plusOeffnen(page, o, "Ereignisse");
      if (!offen.ok) return { statut: "BLOCKED", grund: `precondition impossible : ${offen.grund}` };
      const rempli = await ereignisFormularFuellen(page, {
        typWert: "sonstiges", datum: TAG, kosten: String(BETRAG),
        beschreibung: `${MARKE_LOESCH} — Eintrag zum Entfernen (Fehlerfassung).`,
      });
      if (!rempli.ok) return { statut: "BLOCKED", lu: { rempli }, grund: `precondition impossible : ${rempli.grund}` };
      const sp = await formularSpeichern(page);
      if (!sp.ok) return { statut: "BLOCKED", lu: { sp }, grund: `precondition impossible : ${sp.grund}` };
      await formularGeschlossen(page);
      const g = await karteAbwarten(page, MARKE_LOESCH, null, 30);
      if (!g.karte) {
        return { statut: "BLOCKED", lu: { toasts: await toasts(page) },
          grund: `precondition impossible : l Ereignis « ${MARKE_LOESCH} » ne se relit pas apres enregistrement` };
      }
      opfer = g.karte;
    }
    const kopfNachAnlage = await ereignisKopf(page);

    // 2. Le geste : 🗑 dans l en-tete de la carte (jamais la barre du cycle).
    const klick = await karteKnopf(page, MARKE_LOESCH, "🗑", { imZyklus: false });
    if (!klick.ok) return { statut: "FAIL", lu: { opfer, klick }, grund: klick.grund };

    // 3. La boite — on MESURE ce qu elle dit avant de confirmer.
    let box = null;
    for (let i = 0; i < 40 && !box; i++) { box = await frageLesen(page); if (!box) await warten(250); }
    if (!box) {
      return { statut: "FAIL", lu: { opfer, klick },
        grund: "le clic sur 🗑 n a ouvert AUCUNE boite de confirmation : la fiche exige une question qui nomme type, vehicule, date et montant" };
    }
    const nenntBetrag = hatBetrag(box.text, BETRAG);
    const nenntDatum = TAG_LABELS.some((d) => box.text.includes(d));
    // Le titre de la carte s ecrit « <ic> <type> · <kennzeichen>[ · <name>] »
    // (FuhrparkBereich.jsx l.1637) et la boite « <type> · <kennzeichen> · <date> »
    // (l.1514) : le deuxieme segment est le MEME texte des deux cotes. On ne
    // devine donc aucun gabarit de plaque. Quand le vehicule n a pas de
    // Kennzeichen a l ecran, le critere ne s applique pas (`null`).
    const kennzeichen = (String(opfer.titel || "").split(" · ")[1] || "").trim() || null;
    const nenntKennzeichen = kennzeichen ? box.text.includes(kennzeichen) : null;
    const bestaetigt = await frageBestaetigen(page, "fuhrpark-ereignis-loeschen");
    if (!bestaetigt.ok) return { statut: "FAIL", lu: { opfer, klick, box }, grund: bestaetigt.grund };

    // 4. L effet : la carte disparait, le compteur et le total redescendent.
    let weg = false, kopfNach = null;
    const depart = Date.now();
    for (;;) {
      const reste = await ereignisKarten(page, MARKE_LOESCH);
      kopfNach = await ereignisKopf(page);
      weg = reste.length === 0;
      if (weg || Date.now() - depart > 30000) break;
      await warten(1000);
    }
    if (!weg) {
      return { statut: "FAIL", lu: { opfer, box, kopfVor, kopfNachAnlage, kopfNach },
        grund: "la boite a ete confirmee et la carte marquee est TOUJOURS dans la liste apres 30 s" };
    }
    if (!nenntBetrag || !nenntDatum || nenntKennzeichen === false) {
      return { statut: "FAIL", lu: { box, nenntBetrag, nenntDatum, nenntKennzeichen, kennzeichen, datumVarianten: TAG_LABELS, kopfVor, kopfNach },
        grund: `la suppression a eu lieu mais la boite ne nommait pas tout : montant ${nenntBetrag ? "ok" : `absent (attendu ${BETRAG.toFixed(2).replace(".", ",")} €)`}, date ${nenntDatum ? "ok" : "absente"}, vehicule ${nenntKennzeichen === null ? "sans Kennzeichen a l ecran (non juge)" : nenntKennzeichen ? "ok" : `absent (attendu « ${kennzeichen} »)`}` };
    }
    // L EFFET ANNONCE PAR LA FICHE : « Disparaît du total Kosten gesamt ».
    // Le compteur n est qu une mesure (§7.17) mais il se compare a LUI-MEME :
    // une ligne de moins doit se voir. Les deux ne tranchent que lorsqu ils
    // sont lisibles des deux cotes — un titre sans « (n) » ne fait pas rougir.
    const zaehlerFaellt = (typeof kopfNachAnlage.zaehler === "number" && typeof kopfNach.zaehler === "number")
      ? kopfNach.zaehler === kopfNachAnlage.zaehler - 1 : null;
    if (zaehlerFaellt === false) {
      return { statut: "FAIL", lu: { box, kopfVor, kopfNachAnlage, kopfNach, nenntBetrag, nenntDatum, nenntKennzeichen },
        grund: `la carte a disparu mais le compteur de la section n a pas perdu une unite : ${kopfNachAnlage.zaehler} avant la suppression, ${kopfNach.zaehler} apres (attendu ${kopfNachAnlage.zaehler - 1})` };
    }
    // Le total ne se compare qu au total d AVANT LA CREATION, et seulement
    // quand c est ce geste qui a cree la victime — sinon le total de depart
    // portait deja son montant et l egalite n aurait aucun sens.
    const pilleZurueck = (selbstAngelegt && kopfVor.kostenPille && kopfNach.kostenPille)
      ? kopfNach.kostenPille === kopfVor.kostenPille : null;
    if (pilleZurueck === false) {
      return { statut: "FAIL", lu: { box, kopfVor, kopfNachAnlage, kopfNach, betrag: BETRAG },
        grund: `« Kosten gesamt » ne revient pas a sa valeur d avant la creation : « ${kopfVor.kostenPille} » avant, « ${kopfNachAnlage.kostenPille} » apres la creation, « ${kopfNach.kostenPille} » apres la suppression — les ${BETRAG.toFixed(2).replace(".", ",")} € de l Ereignis retiree comptent encore dans la statistique du parc` };
    }
    return { statut: "PASS", lu: {
      opfer: { titel: opfer.titel, text: opfer.text.slice(0, 160) },
      box, gefuellt: bestaetigt.gefuellt || null,
      nenntBetrag, nenntDatum, nenntKennzeichen, kennzeichen, klick,
      selbstAngelegt, zaehlerFaellt, pilleZurueck,
      zaehler: { vorAnlage: kopfVor.zaehler, nachAnlage: kopfNachAnlage.zaehler, nachLoeschen: kopfNach.zaehler },
      kostenPille: { vorAnlage: kopfVor.kostenPille, nachAnlage: kopfNachAnlage.kostenPille, nachLoeschen: kopfNach.kostenPille },
      gewartet_s: Math.round((Date.now() - depart) / 100) / 10,
    } };
  },

  // ----------------------------------------------------------
  //  S118 · Fahrten je Fahrzeug (Tag/Woche/Monat/Alle)
  //  Lecture pure. Les quatre filtres se cliquent par leur POSITION dans
  //  `.seg2` (jamais par leur mot, qui est traduit), et l ecran doit REPONDRE :
  //  l etiquette de periode change, l onglet actif porte la classe « on ».
  //
  //  MAIS L ETIQUETTE NE PROUVE PAS LE FILTRE. `zeitraumLabel` se calcule a
  //  partir de `periode` SEULE (FuhrparkBereich.jsx l.1716) : elle change meme
  //  quand `fahrtenJeFahrzeug` ne rend rien, et le geste rendait donc PASS sur
  //  un ecran entierement vide. La fiche annonce deux sources reconstituees
  //  (Kraftstoff-Anfragen approuvees portant un vehicule + Einsätze « mit
  //  Auto ») ; son bord ne couvre qu un Mitarbeiter inconnu ou sans vehicule
  //  affecte, pas un ecran muet. Zero ligne sur « Alle » rend donc BLOCKED en
  //  nommant l absence : la lecture n a rien eu a filtrer, et ce lot n a pas
  //  le droit de semer des Anfragen ni des Einsätze pour s en fabriquer.
  // ----------------------------------------------------------
  "fuhrpark-fahrten": async (page, o) => {
    const nav = await zumSchirm(page, o, "Fahrten je Fahrzeug");
    if (!nav.ok) return { statut: "BLOCKED", grund: `ecran « Fahrten je Fahrzeug » hors d atteinte (groupe FUHRPARK) : ${nav.grund || nav.aktiv}` };

    const lesen = () => page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const W = document.querySelector(".content") || document;
      const kopf = W.querySelectorAll("section.sec")[0];
      const seg = kopf ? [...kopf.querySelectorAll(".seg2 button")] : [];
      return {
        sektionTitel: kopf ? n((kopf.querySelector(".sec-t") || {}).innerText) : null,
        zeitraum: kopf ? n((kopf.querySelector(".sec-h .kf-chip") || {}).innerText) : null,
        knoepfe: seg.map((b) => ({ text: n(b.innerText), aktiv: b.classList.contains("on") })),
        summen: kopf ? [...kopf.querySelectorAll(".kf-lt-betraege .kf-lt-b")].map((d) => n(d.innerText)) : [],
        ankerFeld: !!W.querySelector('.kf-lt-form input[type="date"]'),
        fahrzeuge: [...W.querySelectorAll("section.sec")].slice(1).map((s) => ({
          titel: n((s.querySelector(".sec-t") || {}).innerText),
          chips: [...s.querySelectorAll(".sec-h .kf-chip")].map((c) => n(c.innerText)),
          zeilen: [...s.querySelectorAll("table tbody tr")].length,
          erste: [...s.querySelectorAll("table tbody tr")].slice(0, 2).map((r) => [...r.querySelectorAll("td")].map((d) => n(d.innerText))),
        })),
      };
    });

    const start = await lesen();
    if (!start.knoepfe.length) {
      return { statut: "FAIL", lu: { start },
        grund: "l ecran est atteint mais ne rend aucun filtre « .seg2 button » : la fiche annonce Tag / Woche / Monat / Alle" };
    }
    if (start.knoepfe.length !== 4) {
      return { statut: "FAIL", lu: { start },
        grund: `l ecran rend ${start.knoepfe.length} filtre(s) au lieu des quatre annonces (Tag, Woche, Monat, Alle)` };
    }

    const stufen = [];
    for (let i = 0; i < 4; i++) {
      await page.evaluate((idx) => {
        const W = document.querySelector(".content") || document;
        const b = W.querySelectorAll("section.sec .seg2 button")[idx];
        if (b) { b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); }
      }, i);
      // On attend le FAIT : l onglet visé devient actif.
      let etat = null;
      for (let k = 0; k < 40; k++) {
        etat = await lesen();
        if (etat.knoepfe[i] && etat.knoepfe[i].aktiv) break;
        await warten(300);
      }
      const zeilen = etat.fahrzeuge.reduce((s, f) => s + f.zeilen, 0);
      stufen.push({ index: i, label: etat.knoepfe[i] ? etat.knoepfe[i].text : null,
        aktiv: !!(etat.knoepfe[i] && etat.knoepfe[i].aktiv), zeitraum: etat.zeitraum,
        ankerFeld: etat.ankerFeld, summen: etat.summen, fahrzeuge: etat.fahrzeuge.length, zeilen });
    }

    const traege = stufen.filter((s) => !s.aktiv);
    if (traege.length) {
      return { statut: "FAIL", lu: { start, stufen },
        grund: `le(s) filtre(s) d index ${traege.map((s) => s.index).join(", ")} ne deviennent pas actifs apres le clic (classe « on » absente)` };
    }
    const etiketten = new Set(stufen.map((s) => s.zeitraum));
    if (etiketten.size < 2) {
      return { statut: "FAIL", lu: { start, stufen },
        grund: `l etiquette de periode ne change jamais (« ${stufen[0].zeitraum} » pour les quatre filtres) : le filtre ne mord pas sur la lecture` };
    }
    const alle = stufen[3];
    if (!alle.zeilen) {
      return { statut: "BLOCKED", lu: {
        eintrag: await aktiveEintrag(page), sektionTitel: start.sektionTitel,
        stufen, gesamtZeilenAlle: alle.zeilen, fahrzeugeAlle: alle.fahrzeuge, summenAlle: alle.summen },
        grund: `le filtre « Alle » ne rend AUCUNE Fahrt sur ${alle.fahrzeuge} vehicule(s) (totaux lus : ${alle.summen.join(" | ") || "aucun"}) : ni Kraftstoff-Anfrage approuvee portant un vehicule, ni Einsatz « mit Auto » rattachable a une Zuordnung. Le filtre n a donc rien a filtrer et l etiquette de periode, qui se calcule sur la seule periode, ne prouverait rien. Il manque au monde une Anfrage approuvee avec vehicule, ou un Einsatz « mit Auto » sur un Mitarbeiter ayant une Zuordnung a la date` };
    }
    return { statut: "PASS", lu: {
      eintrag: await aktiveEintrag(page), sektionTitel: start.sektionTitel,
      stufen, gesamtZeilenAlle: alle.zeilen, fahrzeugeAlle: alle.fahrzeuge,
      summenAlle: alle.summen,
    } };
  },

  // ----------------------------------------------------------
  //  S118 · Versicherung › ＋ Versicherung / ✎ Bearbeiten
  //  L ancre nomme DEUX portes : on les joue toutes les deux. Creation
  //  (par le numero de police marque) puis EDITION du Beitrag, chacune relue
  //  dans la ligne du tableau et dans le total de l ecran.
  //  Les montants restent sous 1000 : `euro()` (lib/format.js) groupe les milliers
  //  depuis AUD-D17-301 (04.11.2026), et aucune sonde ne doit dependre de ce
  //  detail — et `hatBetrag` lit l espace insecable.
  //
  //  POURQUOI LE CONTRAT MARQUE EST D ABORD RETIRE. Ce geste finit par porter
  //  le Beitrag a 860 €, et seule l ancre `fuhrpark-versicherung-loeschen`
  //  retire la ligne. Des que celle-ci ne tourne pas — rejeu d une seule
  //  ancre, geste BLOCKED, arret en cours de lot — le lauf suivant retrouvait
  //  la police a 860 € et rougissait « la creation n a pas relu tout ce qui a
  //  ete pose : Beitrag 840,00 € absent » sur une application parfaitement
  //  saine. Et relire sans avoir rien pose ne prouvait rien non plus. On
  //  retire donc NOTRE contrat (POLICE n appartient qu a cette recette, par
  //  son propre 🗑) avant de le reposer : les 840 € et les 210 € mesures sont
  //  ceux que CE lauf vient d ecrire.
  // ----------------------------------------------------------
  "fuhrpark-versicherung-anlegen": async (page, o) => {
    const nav = await zumSchirm(page, o, "Versicherung");
    if (!nav.ok) return { statut: "BLOCKED", grund: `ecran « Versicherung » hors d atteinte (groupe FUHRPARK) : ${nav.grund || nav.aktiv}` };
    const vorTabelle = await versTabelle(page);
    let entfernt = null;
    if (vorTabelle.zeilen.some((z) => z.text.includes(POLICE))) {
      entfernt = await versicherungEntfernen(page, "fuhrpark-versicherung-anlegen (rejeu : retrait de son propre contrat)");
      if (!entfernt.ok) {
        return { statut: "BLOCKED", lu: { tabelle: vorTabelle, entfernt },
          grund: `le contrat marque d un lauf precedent n a pas pu etre retire, la porte de creation ne peut donc pas etre jouee sur des valeurs connues : ${entfernt.grund}` };
      }
    }

    const r = await versicherungSichern(page, o);
    if (!r.ok) return { statut: "FAIL", lu: { entfernt, detail: r }, grund: r.grund };
    if (!r.erzeugt) {
      return { statut: "BLOCKED", lu: { entfernt, detail: r },
        grund: "le contrat marque etait deja la apres le menage : la porte « ＋ Versicherung » n a pas ete jouee, aucun verdict ne peut porter sur elle" };
    }
    const nachAnlage = await versTabelle(page);
    const zeileAnlage = nachAnlage.zeilen.find((z) => z.text.includes(POLICE)) || r.zeile;
    if (!zeileAnlage) {
      return { statut: "FAIL", lu: { tabelle: nachAnlage },
        grund: `le contrat « ${POLICE} » n est pas dans le tableau apres enregistrement` };
    }
    // Les deux montants sont ceux que CE lauf vient de poser (le contrat a ete
    // retire puis recree juste au-dessus) : la creation se juge donc AVANT
    // l edition, sur une ligne dont on connait le contenu attendu.
    const beitragDa = hatBetrag(zeileAnlage.text, 840);
    const januarDa = hatBetrag(zeileAnlage.text, 210);
    if (!beitragDa || !januarDa) {
      return { statut: "FAIL", lu: { zeileAnlage, beitragDa, januarDa, entfernt, tabelle: nachAnlage },
        grund: `la creation n a pas relu tout ce qui a ete pose : Beitrag 840,00 € ${beitragDa ? "ok" : "absent"}, Beitrag bis Januar 210,00 € ${januarDa ? "ok" : "absent"} (ligne lue : ${zeileAnlage.zellen.join(" | ")})` };
    }

    // ✎ Bearbeiten — la seconde porte de la meme ancre.
    const NEU = 860;
    const klick = await versZeileKnopf(page, POLICE, "✎");
    if (!klick.ok) return { statut: "FAIL", lu: { zeileAnlage, beitragDa, januarDa, klick }, grund: klick.grund };
    await warten(900);
    const rempli = await versFormularFuellen(page, { beitrag: String(NEU) });
    if (!rempli.ok) {
      return { statut: "FAIL", lu: { zeileAnlage, klick, rempli },
        grund: `le formulaire d edition ne s est pas laisse remplir : ${rempli.grund || "champ introuvable"}` };
    }
    const sp = await formularSpeichern(page);
    if (!sp.ok) return { statut: "FAIL", lu: { zeileAnlage, klick, sp }, grund: sp.grund };
    await formularGeschlossen(page);
    const nach = await versZeileAbwarten(page, POLICE, (z) => hatBetrag(z.text, NEU), 30);
    const nachrichten = await toasts(page);
    if (!nach.zeile) {
      return { statut: "FAIL", lu: { zeileAnlage, klick, sp, tabelle: nach.tabelle, toasts: nachrichten },
        grund: `apres « Speichern », la ligne « ${POLICE} » ne relit pas le nouveau Beitrag (${NEU},00 €)${nachrichten.length ? " — toast : " + nachrichten.map((t) => t.text).join(" | ") : ""}` };
    }
    return { statut: "PASS", lu: {
      erzeugt: r.erzeugt, altesExemplarEntfernt: entfernt ? entfernt.ok : false,
      beitragDa, januarDa, fahrzeug: r.fahrzeug || null, police: POLICE,
      kopf: nach.tabelle.kopfT, summe: nach.tabelle.summe,
      zeileNachAnlage: zeileAnlage.zellen, zeileNachEdition: nach.zeile.zellen,
      beitragNeu: NEU, gewartet_s: nach.gewartet_s,
    } };
  },

  // ----------------------------------------------------------
  //  S118 · Versicherung › 🗑 Vertrag löschen
  //  La boite doit nommer vehicule, numero de police et cotisation totale,
  //  puis la ligne disparait et « Gesamte Versicherungsbeiträge » redescend.
  //  ON NE JUGE PAS SUR LE VERLAUF : repository.js#versicherungLoeschen
  //  (l.859-862) trace des champs que versicherungSpeichern n ecrit jamais
  //  (gesellschaft, nummer, gueltigBis) — voir l en-tete de ce fichier.
  // ----------------------------------------------------------
  "fuhrpark-versicherung-loeschen": async (page, o) => {
    const r = await versicherungSichern(page, o);
    if (!r.ok) return { statut: "BLOCKED", lu: r, grund: `precondition impossible : ${r.grund}` };
    const vor = await versTabelle(page);
    const zeile = vor.zeilen.find((z) => z.text.includes(POLICE));
    if (!zeile) {
      return { statut: "BLOCKED", lu: { tabelle: vor },
        grund: `aucune ligne « ${POLICE} » a supprimer : la precondition n a pas tenu` };
    }

    const klick = await versZeileKnopf(page, POLICE, "🗑");
    if (!klick.ok) return { statut: "FAIL", lu: { zeile, klick }, grund: klick.grund };
    let box = null;
    for (let i = 0; i < 40 && !box; i++) { box = await frageLesen(page); if (!box) await warten(250); }
    if (!box) {
      return { statut: "FAIL", lu: { zeile, klick },
        grund: "le clic sur 🗑 n a ouvert AUCUNE boite de confirmation : la fiche exige une question qui nomme vehicule, numero de police et cotisation totale" };
    }
    const nenntPolice = box.text.includes(POLICE);
    // La somme nommee par la boite est beitrag + beitragBisJanuar. Selon que
    // l edition de l ancre precedente a eu lieu ou non, c est 1050 ou 1070 :
    // on accepte les deux et on consigne lequel a ete lu.
    const summen = [1050, 1070].filter((s) => hatBetrag(box.text, s));
    const bestaetigt = await frageBestaetigen(page, "fuhrpark-versicherung-loeschen");
    if (!bestaetigt.ok) return { statut: "FAIL", lu: { zeile, klick, box }, grund: bestaetigt.grund };

    let weg = false, nach = null;
    const depart = Date.now();
    for (;;) {
      nach = await versTabelle(page);
      weg = !nach.zeilen.some((z) => z.text.includes(POLICE));
      if (weg || Date.now() - depart > 30000) break;
      await warten(1000);
    }
    if (!weg) {
      return { statut: "FAIL", lu: { zeile, box, vorSumme: vor.summe, nachSumme: nach.summe },
        grund: `la boite a ete confirmee et la ligne « ${POLICE} » est toujours dans le tableau apres 30 s` };
    }
    if (!nenntPolice || !summen.length) {
      return { statut: "FAIL", lu: { box, nenntPolice, summen, vorSumme: vor.summe, nachSumme: nach.summe },
        grund: `la suppression a eu lieu mais la boite ne nommait pas tout : numero de police ${nenntPolice ? "ok" : "absent"}, cotisation totale ${summen.length ? "ok" : "absente (ni 1050,00 € ni 1070,00 €)"}` };
    }
    return { statut: "PASS", lu: {
      police: POLICE, zeileVorLoeschen: zeile.zellen, box, summeInBox: summen,
      gefuellt: bestaetigt.gefuellt || null,
      summeVor: vor.summe, summeNach: nach.summe,
      zeilenVor: vor.zeilen.length, zeilenNach: nach.zeilen.length,
      gewartet_s: Math.round((Date.now() - depart) / 100) / 10,
    } };
  },
};
