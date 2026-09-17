// ============================================================
//  BLOC BE · gf · lot 3 — 10 fonction(s) du document.
//
//  Chaque cle de GESTE est une ANCRE du document d Abbildung. La fonction
//  joue cette fonction-la a l ecran, RELIT ce qu elle vient de poser, et
//  rend { statut, lu, grund } : PASS seulement quand l ecran redit le fait,
//  FAIL quand il le contredit, BLOCKED quand l ecran n offre pas le geste.
//
//   S47  chefin-durchfuehrung  Durchführung › corriger le constat d'une Schicht
//   S48  chefin-lohn-freigeben  Lohn (automatisch) › Lohn freigeben
//   S48  chefin-lohn-freigabe-zurueck  Lohn (automatisch) › Lohn-Freigabe zurücknehmen
//   S48  chefin-lohn-export  Lohn-Monat › Export (CSV / DATEV / PDF / Excel)
//   S48  chefin-lohn-abzuege  Lohnabrechnungen › Lohnabzüge — inscrire une retenue
//   S49  chefin-monat-schliessen  Monat & Statistik › Monat endgültig schließen
//   S49  chefin-monat-oeffnen  Monat & Statistik › Monat wieder öffnen
//   S49  chefin-schreibrechte  Stammdaten › Schreibrechte — régler la matrice des droits
//   S50  chefin-material-admin  Material-QR › Administrator-Werkzeuge (Storno, Suppression, Audit)
//   S50  chefin-bestaetigung-stellvertretend  Bestätigungen › répondre stellvertretend (à la place du Mitarbeiter)
// ============================================================
//
//  CE QUE CE LOT A DECIDE, ET POURQUOI.
//
//  ① ON LIT LA CLASSE, JAMAIS LE MOT TRADUIT. Le compte de la
//     Geschaeftsfuehrung peut rendre l ecran dans une autre langue que l
//     allemand (Wortlaut n°208 : la langue se regle aussi par POSTE). Chaque
//     etat se lit donc sur une CLASSE ou sur un pictogramme que rien ne
//     traduit : `.kf-chip green|red|slate` pour le constat, `.kf-chip
//     amber|gruen|rot|blau` pour une retenue (LohnabzuegeTab.jsx l.41-50),
//     `.sec-n` (🔒/📋) pour l etat du mois, `.wchip.green` pour la Freigabe,
//     `.mv-storno` pour le Storno du Journal, `tr.storniert` pour la ligne
//     annulee. Le libelle lu est porte dans `lu`, il ne tranche jamais.
//
//  ② LE MOIS SE CHOISIT A L ECRAN, JAMAIS A L HORLOGE. La barre des mois porte
//     sa clef dans le `title` du libelle (`span.mp-l`, LohnBereich.jsx l.840) :
//     « 2026-10 ». On la PARCOURT et on retient le mois qui porte l etat que la
//     fonction exige — un mois de paie ouvert avec des lignes libres pour la
//     Freigabe, un mois clos pour la reouverture. Deduire le mois de
//     `new Date()` etait le defaut du 17.09 : la machine disait « 2026-09 », la
//     campagne vivait ailleurs, et les cinq fonctions du mois rougissaient
//     toutes sans que l ecran soit en cause. Le mois retenu et TOUS les mois
//     visites sont dans `lu`, pour qu un refus dise ou il a cherche.
//
//  ③ CE QUE CE LOT REND AU MONDE, ET CE QU IL NE REND PAS.
//     Cinq fonctions ecrivent un fait. Chacune le defait ELLE-MEME, a
//     l ecran, sur l objet QU ELLE A FABRIQUE, et le statut de la fonction
//     DEPEND de ce retour : un retour rate rend FAIL, avec un `grund` qui
//     nomme ce qui reste pose. Un drapeau `wiederhergestellt` a cote d un
//     PASS inconditionnel etait, jusqu au 17.09, un mensonge de plus.
//       · la Freigabe posee (chefin-lohn-freigeben) est reprise par la
//         fonction elle-meme, sur le MEME homme ;
//       · chefin-lohn-freigabe-zurueck pose TOUJOURS sa propre Freigabe avant
//         de la reprendre : il ne touche JAMAIS a une Freigabe trouvee dans le
//         monde (la reprendre rouvre les heures et les taux d un homme, envoie
//         sa cloche, et rien ne la repose) ;
//       · le constat retire (chefin-durchfuehrung) est repose aussitot, et le
//         bouton du FORMULAIRE de correction est vise nommement ;
//       · le mois ferme (chefin-monat-schliessen) est rouvert, le mois rouvert
//         (chefin-monat-oeffnen) est referme ;
//       · le droit d ecriture ajoute (chefin-schreibrechte) est rendu au
//         standard par le bouton « Standard » de sa propre ligne ;
//       · le Storno du Journal (chefin-material-admin) est leve par
//         « ↺ Storno aufheben ».
//     CE QUI RESTE, ET QUE LE PUPITRE DOIT SAVOIR — la maison ne finit PAS
//     exactement comme elle a commence :
//       · les lignes de Verlauf et les cloches de chaque aller-retour (elles
//         sont le journal, il est en ajout seul) ;
//       · une retenue Kraftstoff inscrite puis reprise finit « storniert » et
//         non « vorgeschlagen » : l argent revient, la proposition non ;
//       · un mois ferme puis rouvert garde une photo de cloture et une ligne
//         de reouverture qu il n avait pas, et sa Dokumentation du mois a ete
//         archivee (abschluss/repository.js#schliessen) ;
//       · un mois rouvert puis referme voit sa PHOTO DE CLOTURE REMPLACEE par
//         les chiffres du jour (`schnappschuss: schnappschuss || …`, l.227) et
//         sa `notiz` repartir a null. C est pour cela que
//         chefin-monat-schliessen ne rouvre JAMAIS un mois clos trouve : il
//         rend BLOCKED ;
//       · la Rueckmeldung stellvertretend attend sa validation par l
//         Einsatzleitung — et ce lot NOMME dans `lu` la Schicht exacte qu il a
//         mise dans la file, parce que c est un AUTRE lot qui la visera.
//
//  ④ CE QUE CE LOT NE FAIT PAS. Il ne pose aucun « nicht durchgeführt » sur
//     une Schicht du monde (§7.10 : un geste qui retire un fait que le sol
//     porte detruit de l argent que l oracle attend) ; il ne refuse aucune
//     retenue (« Ablehnen » n a pas de porte de retour) ; il ne touche PAS au
//     « 🗑 » du Journal ni au bouton « Material-Dashboard zurücksetzen » du
//     panneau Administrator : les deux effacent sans retour. La fiche du
//     document offre « ↩ Storno SUR UNE LIGNE, OU 🗑 pour l effacer » — le
//     Storno, lui, se releve, et c est celui-la qui se joue.
//
//  ⑤ ON N ADRESSE RIEN PAR SON RANG. Le Storno du Journal AJOUTE un mouvement
//     de retour horodate maintenant (material/repository.js l.955-958) et le
//     Journal se trie du plus recent au plus ancien
//     (MaterialVerfolgung.jsx l.343) : tous les index glissent de +1 des le
//     premier clic. Les lignes, les cartes et les retenues se retrouvent donc
//     par une SIGNATURE stable de leur contenu, jamais par `[i]`.
// ============================================================
import { warten, schreibungenAbwarten } from "../_vt2609-kampagne.mjs";
import { naviZu } from "../_a9-navi.mjs";
import { sektionsTitel, knoepfe, schirmText, aufFaktWarten, frageLesen } from "../rz-frei-f1-gemeinsam.mjs";

// ============================================================
//  LES OUTILS DE CE LOT — rien ici n est propre a un ecran.
// ============================================================

/** Les toasts affiches (App.jsx l.1892 : `data-testid="toast"`, `data-typ`). */
const toasts = (page) => page.evaluate(() => [...document.querySelectorAll('[data-testid="toast"]')]
  .map((t) => ({ text: String(t.innerText || "").replace(/\s+/g, " ").trim(), typ: t.getAttribute("data-typ") || "" })));

/** Attend un toast QUE L ON N AVAIT PAS ENCORE VU. Le toast est la phrase par
 *  laquelle l ecran redit le fait ; il ne remplace jamais la relecture de la
 *  ligne, et il ne prouve pas davantage un DEPART : plusieurs portes de cette
 *  maison avalent leur echec dans un toast neutre (`toast(tt("Export
 *  fehlgeschlagen"))` sans second argument porte `data-typ="ok"`). */
async function neuerToast(page, vorher, sekunden = 30) {
  const deja = new Set((vorher || []).map((t) => t.text));
  const r = await aufFaktWarten(page, async (p) => {
    const jetzt = await toasts(p);
    const neu = jetzt.filter((t) => !deja.has(t.text));
    return neu.length ? neu : null;
  }, sekunden, 400);
  return r.ok ? r.wert : [];
}

/** La boite `frage()` de la maison est-elle ouverte ? */
const frageDa = (page) => page.evaluate(() => !!document.querySelector(".frage-box"));

/**
 * Les CHAMPS de la boite `frage()`, distingues par ce qui les NOMME.
 *
 * `Bestaetigen.jsx` l.98-125 peut rendre DEUX champs portant `.frage-voll` :
 * celui du motif (`eingabe`, dont le `placeholder` est souvent vide) puis
 * celui du mot de securite (`wort`, dont le `placeholder` EST le mot exige et
 * dont l etiquette porte ce mot dans un `<b>`). Les separer par leur RANG
 * (« le premier », « le dernier ») marchait tant qu une seule des deux formes
 * paraissait : le jour ou une porte exigera les deux, le motif irait dans le
 * champ du mot. On les separe donc par la presence du `<b>` dans l etiquette
 * de leur `.frage-blk` — c est ce qui les nomme, et aucune langue ne le
 * traduit.
 */
const frageFelder = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const box = document.querySelector(".frage-box");
  if (!box) return null;
  const blocks = [...box.querySelectorAll(".frage-blk")];
  let wort = null, eingabe = null;
  blocks.forEach((blk, i) => {
    const feld = blk.querySelector(".frage-voll");
    if (!feld) return;
    const b = blk.querySelector(".frage-lbl b");
    const rec = { i, mehrzeilig: feld.tagName === "TEXTAREA",
      platzhalter: String(feld.placeholder || ""), etikett: n((blk.querySelector(".frage-lbl") || {}).innerText || ""),
      wortAusEtikett: b ? n(b.innerText) : null };
    if (b) { if (!wort) wort = rec; } else if (!eingabe) eingabe = rec;
  });
  return { wort, eingabe, bloecke: blocks.length };
});

/** Ecrit `text` dans le `.frage-voll` du bloc d index `i`. */
const frageFeldSetzen = (page, i, text) => page.evaluate(({ i, text }) => {
  const box = document.querySelector(".frage-box");
  const blk = box ? [...box.querySelectorAll(".frage-blk")][i] : null;
  const el = blk ? blk.querySelector(".frage-voll") : null;
  if (!el) return false;
  const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
  el.scrollIntoView({ block: "center", behavior: "instant" }); el.focus();
  setter.call(el, String(text));
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  return true;
}, { i, text });

/**
 * Repond OUI a la boite `frage()` ouverte (ou qui s ouvre).
 *
 * `eingabe` : le texte du motif, pose dans le champ du MOTIF.
 * `wortAusPlatzhalter` : le mot de securite n est jamais ecrit en dur ici — il
 * se lit dans le `placeholder` du champ du MOT (ou, a defaut, dans le `<b>` de
 * son etiquette) et se pose dans CE champ-la. Les deux peuvent etre demandes
 * en meme temps : depuis le 17.09 ils ne se marchent plus dessus.
 *
 * Rend { ok, frage, felder, geschlossen, grund } — `frage` porte ce que la
 * boite DISAIT, pour qu un refus nomme l ecran qu il a lu.
 */
async function frageJa(page, { eingabe = null, wortAusPlatzhalter = false, sekunden = 15 } = {}) {
  const da = await aufFaktWarten(page, frageDa, sekunden, 300);
  if (!da.ok) return { ok: false, grund: "aucune boite frage() ne s est ouverte en " + sekunden + " s" };
  const box = await frageLesen(page);
  const felder = await frageFelder(page);
  if (!felder) return { ok: false, frage: box, grund: "la boite s est refermee avant d avoir pu etre lue" };

  if (eingabe != null && eingabe !== "") {
    if (!felder.eingabe) {
      return { ok: false, frage: box, felder,
        grund: `la boite n offre aucun champ de MOTIF (.frage-blk sans <b> d etiquette portant un .frage-voll) : ${felder.wort ? "elle ne demande qu un mot de securite" : "elle ne demande aucune saisie"}` };
    }
    if (!(await frageFeldSetzen(page, felder.eingabe.i, eingabe))) {
      return { ok: false, frage: box, felder, grund: "le champ de motif a disparu entre la lecture et la frappe" };
    }
    await warten(350);
  }
  if (wortAusPlatzhalter) {
    if (!felder.wort) {
      return { ok: false, frage: box, felder, grund: "la boite ne porte aucun champ de mot de securite (aucun .frage-blk dont l etiquette porte le mot dans un <b>)" };
    }
    const mot = felder.wort.platzhalter || felder.wort.wortAusEtikett || "";
    if (!mot) return { ok: false, frage: box, felder, grund: "le champ du mot de securite ne dit pas quel mot il attend (ni placeholder, ni <b> d etiquette)" };
    if (!(await frageFeldSetzen(page, felder.wort.i, mot))) {
      return { ok: false, frage: box, felder, grund: "le champ du mot de securite a disparu entre la lecture et la frappe" };
    }
    await warten(350);
  }

  const clic = await page.evaluate(() => {
    const b = document.querySelector(".frage-box .m-actions button.btn-prim");
    if (!b) return { ok: false, grund: "la boite n a pas de bouton de validation (.m-actions .btn-prim)" };
    const lbl = String(b.innerText || "").replace(/\s+/g, " ").trim();
    if (b.disabled || b.getAttribute("aria-disabled") === "true") {
      return { ok: false, grund: `le bouton « ${lbl} » reste ferme : ${b.title || "sans motif affiche"}` };
    }
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
    return { ok: true, label: lbl };
  });
  if (!clic.ok) return { ok: false, frage: box, felder, grund: clic.grund };
  // On mesure l EFFET du oui : la boite se referme. Une boite restee ouverte
  // veut dire que rien n est parti.
  const zu = await aufFaktWarten(page, async (p) => !(await frageDa(p)), 20, 300);
  return { ok: true, frage: box, felder, bestaetigt: clic.label, geschlossen: !!zu.ok };
}

/** Atteindre un ecran par le menu lateral. Le verdict de `naviZu` compare des
 *  LIBELLES ; sous une autre langue ce verdict se trompe alors que le clic a
 *  reussi. On relit donc l entree active par son `data-view`, qu aucune langue
 *  ne traduit (App.jsx l.3072). */
async function zuAnsicht(page, o, gruppe, eintrag, vue) {
  const r = await naviZu(page, o, gruppe, eintrag, { vue });
  const aktiv = await page.evaluate(() => {
    const b = document.querySelector(".side-grp-items button.on");
    return b ? { vue: b.getAttribute("data-view"), text: String(b.innerText || "").replace(/\s+/g, " ").trim() } : null;
  });
  if (r.ok || (aktiv && aktiv.vue === vue)) { await warten(1500); return { ok: true, aktiv, wie: r.ok ? "libelle" : "data-view" }; }
  return { ok: false, aktiv, grund: r.grund || `ecran « ${eintrag} » (${vue}) non atteint` };
}

/** La clef du mois de l HORLOGE. Elle ne sert PLUS a choisir le mois joue
 *  (② ci-dessus) : uniquement a savoir ce qui est l avenir, parce que la porte
 *  de cloture le refuse avec la MEME horloge (`zukunftFehler`, abschluss). */
const monatJetzt = (page) => page.evaluate(() => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
});

/** L etat de la barre des mois (`.mp`) — celle qui SAIT BOUGER : l app en rend
 *  plusieurs, et l une d elles n a pas de bouton (lecon de lohn-monat-suchen). */
const monatsLage = (page) => page.evaluate(() => {
  const barres = [...document.querySelectorAll(".mp")];
  const mp = barres.find((b) => b.querySelector("button")) || barres[0] || null;
  const lab = mp ? mp.querySelector(".mp-l") : null;
  const bs = mp ? [...mp.querySelectorAll("button")] : [];
  return {
    da: !!mp,
    schluessel: lab ? String(lab.getAttribute("title") || "") : null,
    text: lab ? String(lab.innerText || "").trim() : null,
    zurueck: !!bs[0] && !bs[0].disabled,
    vor: !!bs[1] && !bs[1].disabled,
  };
});

/** Un pas de la barre des mois. Rend faux quand la fleche est eteinte : la
 *  barre borne elle-meme les mois qui existent (`monate`, LohnBereich l.837). */
const monatSchritt = (page, vor) => page.evaluate((v) => {
  const barres = [...document.querySelectorAll(".mp")];
  const mp = barres.find((b) => b.querySelector("button"));
  if (!mp) return false;
  const bs = [...mp.querySelectorAll("button")];
  const b = v ? bs[1] : bs[0];
  if (!b || b.disabled) return false;
  b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
  return true;
}, !!vor);

/** Amene la barre des mois sur la clef demandee : en arriere d abord (le cas
 *  courant), en avant ensuite (K-1417 : le mois courant est toujours dans la
 *  barre, l atterrissage peut tomber au milieu). Rend les mois visites — un
 *  echec doit dire OU il a cherche. */
async function monatWaehlen(page, cle, { max = 24, pas = 700 } = {}) {
  let e = await monatsLage(page);
  const besucht = [e.schluessel];
  if (!e.da) return { ok: false, grund: "aucune barre des mois (.mp) sur cet ecran", besucht };
  for (const vor of [false, true]) {
    for (let i = 0; i < max && e.schluessel !== cle; i++) {
      const avant = e.schluessel;
      if (!(await monatSchritt(page, vor))) break;
      await warten(pas);
      e = await monatsLage(page);
      besucht.push(e.schluessel);
      if (e.schluessel === avant) break;   // la barre n a pas bouge : cecite d instrument
    }
    if (e.schluessel === cle) break;
  }
  return { ok: e.schluessel === cle, schluessel: e.schluessel, text: e.text, besucht };
}

/** Les onglets du module Lohn (`.lohn-bar .seg2 button`). On vise l INDEX —
 *  l ordre est fixe dans LohnBereich.jsx (monat, verlauf, nachweis, buero,
 *  abzuege, klaerung, konditionen) — et on rend le libelle lu, quel qu il
 *  soit. Le libelle ne sert qu au rapport. */
async function lohnReiter(page, index) {
  const r = await page.evaluate((i) => {
    const bs = [...document.querySelectorAll(".lohn-bar .seg2 button")];
    if (!bs.length) return { ok: false, grund: "aucune barre d onglets .lohn-bar .seg2" };
    const b = bs[i];
    if (!b) return { ok: false, grund: `l onglet d index ${i} n existe pas`, reiter: bs.map((x) => String(x.innerText || "").trim()) };
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
    return { ok: true, label: String(b.innerText || "").trim(), reiter: bs.map((x) => String(x.innerText || "").trim()) };
  }, index);
  if (r.ok) await warten(1600);
  return r;
}

/** La section du Monatsabschluss, reperee par son PICTOGRAMME d etat :
 *  `.sec-n` vaut 🔒 quand le mois est clos, 📋 quand il est ouvert
 *  (MonatsAbschluss.jsx l.243). Aucune langue ne traduit cela. */
const abschlussLage = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll(".sec")].find((s) => {
    const ic = s.querySelector(".sec-h > .sec-n");
    return ic && ["🔒", "📋"].includes(n(ic.innerText));
  });
  if (!sec) return null;
  const ic = n(sec.querySelector(".sec-h > .sec-n").innerText);
  const zuKnopf = [...sec.querySelectorAll("button")].find((b) => n(b.innerText).startsWith("🔒") && !b.disabled);
  const link = [...sec.querySelectorAll("button.linkbtn")].filter((b) => !b.disabled);
  return {
    titel: n((sec.querySelector(".sec-t") || {}).innerText || ""),
    geschlossen: ic === "🔒",
    chip: n((sec.querySelector(".sec-h .wchip") || {}).innerText || ""),
    text: n(sec.innerText).slice(0, 900),
    schliessbar: !!zuKnopf,
    schliessKnopf: zuKnopf ? n(zuKnopf.innerText) : null,
    oeffnenKnopf: link.length ? n(link[0].innerText) : null,
    formular: !!sec.querySelector(".kf-beleg-row textarea"),
  };
});

/** Clic dans la section du Monatsabschluss, sur le bouton designe par son role
 *  (jamais par son mot) : `zu` = le bouton qui commence par 🔒, `oeffnen` = le
 *  premier `.linkbtn` (sur un mois CLOS la liste des Prüfpunkte, seule autre
 *  source de `.linkbtn`, n est pas rendue — MonatsAbschluss.jsx l.270),
 *  `oeffnenAb` = le bouton du formulaire de reouverture. */
const abschlussKlick = (page, rolle) => page.evaluate((rolle) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll(".sec")].find((s) => {
    const ic = s.querySelector(".sec-h > .sec-n");
    return ic && ["🔒", "📋"].includes(n(ic.innerText));
  });
  if (!sec) return { ok: false, grund: "la section Monatsabschluss est absente de cet ecran" };
  let b = null;
  if (rolle === "zu") b = [...sec.querySelectorAll("button")].find((x) => n(x.innerText).startsWith("🔒") && !x.disabled);
  if (rolle === "oeffnen") b = [...sec.querySelectorAll("button.linkbtn")].find((x) => !x.disabled);
  if (rolle === "oeffnenAb") b = [...sec.querySelectorAll(".kf-beleg-row button")].find((x) => !x.disabled && !x.classList.contains("linkbtn"));
  if (!b) return { ok: false, grund: `aucun bouton actif « ${rolle} » dans la section Monatsabschluss`, gesehen: [...sec.querySelectorAll("button")].map((x) => n(x.innerText)).slice(0, 12) };
  b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
  return { ok: true, label: n(b.innerText) };
}, rolle);

/** Le motif de la reouverture se tape dans le champ de la section (et non dans
 *  la boite) : `label` + `textarea` (MonatsAbschluss.jsx l.427-430). */
const abschlussGrundSetzen = (page, grund) => page.evaluate((g) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll(".sec")].find((s) => {
    const ic = s.querySelector(".sec-h > .sec-n");
    return ic && ["🔒", "📋"].includes(n(ic.innerText));
  });
  const el = sec && sec.querySelector(".kf-beleg-row textarea");
  if (!el) return false;
  const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set;
  el.scrollIntoView({ block: "center", behavior: "instant" }); el.focus();
  setter.call(el, String(g));
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  return true;
}, grund);

/** Le mot de passage des motifs de ce lot : il nomme le lauf, pour que le
 *  Verlauf du staging se relise sans deviner qui a ecrit quoi. */
const MOTIF = (quoi) => `VT2609 · bloc BE (gf) — ${quoi}`;

// ============================================================
//  LE LOHN-MONAT : LIRE UNE LIGNE, SES DEUX PORTES DE FREIGABE, ET CHOISIR
//  LE MOIS A L ECRAN.
// ============================================================

/** Les lignes du Lohn-Monat (`tr.lm-row`) avec, pour chacune, ce que la
 *  CELLULE D ACTION porte vraiment : le jeton vert de la Freigabe
 *  (`.wchip.green`), le cadenas documentaire (`.wchip.red`), le bouton qui
 *  libere (`button.btn-prim.sm`) et celui qui reprend (`button.btn-ghost.sm`).
 *  Le statut se lit sur le JETON, jamais sur le bouton qui PROPOSE l acte. */
const lohnZeilen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  return [...document.querySelectorAll("tr.lm-row")].map((tr, i) => {
    const tds = [...tr.querySelectorAll("td")];
    const akt = tr.querySelector("td.lohn-zeile-akt");
    const frei = akt ? akt.querySelector("span.wchip.green") : null;
    const sperre = akt ? akt.querySelector("span.wchip.red") : null;
    return {
      i,
      name: n((tds[0] || {}).innerText || "").split("\n")[0],
      brutto: n((tds[5] || {}).innerText || ""),
      abzuege: n((tds[6] || {}).innerText || ""),
      auszahlung: n((tds[7] || {}).innerText || ""),
      freigegeben: !!frei,
      freiChip: frei ? n(frei.innerText) : null,
      dokumentSperre: sperre ? (sperre.getAttribute("title") || n(sperre.innerText)) : null,
      kannFreigeben: !!(akt && akt.querySelector("button.btn-prim.sm")),
      kannZurueck: !!(akt && akt.querySelector("button.btn-ghost.sm")),
    };
  });
});

/** Clique, sur la ligne de l homme NOMME (jamais sur un rang), le bouton de la
 *  cellule d action : `frei` = liberer (btn-prim), `zurueck` = reprendre
 *  (btn-ghost). */
const lohnZeileKlick = (page, name, rolle) => page.evaluate(({ name, rolle }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const trs = [...document.querySelectorAll("tr.lm-row")].filter((tr) => {
    const td = tr.querySelector("td");
    return n((td || {}).innerText || "").split("\n")[0] === name;
  });
  if (!trs.length) return { ok: false, grund: `aucune ligne « ${name} » dans le tableau du mois` };
  if (trs.length > 1) return { ok: false, grund: `${trs.length} lignes portent le nom « ${name} » : la cible ne se designe pas sans ambiguite` };
  const akt = trs[0].querySelector("td.lohn-zeile-akt");
  const b = akt ? akt.querySelector(rolle === "frei" ? "button.btn-prim.sm" : "button.btn-ghost.sm") : null;
  if (!b || b.disabled) return { ok: false, grund: `la ligne « ${name} » n offre pas le bouton « ${rolle} »` };
  b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
  return { ok: true, label: n(b.innerText) };
}, { name, rolle });

/** La barre du Lohn-Monat : les quatre boutons d export, dans l ordre du JSX
 *  (LohnBereich.jsx l.866-869 : PDF, Excel, CSV, DATEV — le `.mp` du selecteur
 *  de mois vit dans la meme barre mais ses fleches ne portent pas `.btn`), et
 *  la phrase du refus quand le domaine `lohn_export` manque (`span.hint`). */
const exportLeiste = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const b = document.querySelector(".sec-act.kf-lt-akt");
  if (!b) return null;
  return {
    knoepfe: [...b.querySelectorAll("button.btn")].map((x) => ({ label: n(x.innerText), zu: !!x.disabled, titel: x.title || "" })),
    hinweis: n((b.querySelector("span.hint") || {}).innerText || ""),
  };
});

/** L ordre des quatre exports, et la clef que chacun laisse au Verlauf
 *  (`exportSpur`, LohnBereich.jsx l.219 → `logEreignis({aktion: "export_…"})`). */
const EXPORT_ART = ["pdf", "excel", "csv", "datev"];
/** Les deux seuls dont le TOAST prouve encore le depart : `csv` et `datev`
 *  n ont aucun `try/catch` — leur phrase ne parait qu apres `ladeCsv` et
 *  `exportSpur`. Le PDF et l Excel, eux, attrapent leur echec et le disent
 *  dans un toast NEUTRE (`toast(tt("Export fehlgeschlagen"))`, l.758 et l.785,
 *  sans second argument, donc `data-typ="ok"`) : leur toast ne prouve rien. */
const TOAST_BEWEIST = new Set(["csv", "datev"]);

/** Amene l ecran « Lohn (automatisch) » sur son onglet Lohn-Monat, et sur le
 *  mois demande quand une clef est donnee (`cle === null` : on reste ou la
 *  barre a atterri). Rend { ok, ... } — un echec nomme ce qu il a vu. */
async function lohnMonatOeffnen(page, o, cle) {
  const nav = await zuAnsicht(page, o, "VERWALTUNG", "Lohn (automatisch)", "lohnauto");
  if (!nav.ok) return { ok: false, grund: nav.grund, aktiv: nav.aktiv };
  const reiter = await lohnReiter(page, 0);          // 0 = Lohn-Monat
  if (!reiter.ok) return { ok: false, grund: reiter.grund, reiter: reiter.reiter };
  const tab = await aufFaktWarten(page, (p) => p.evaluate(() => !!document.querySelector(".mp .mp-l")), 30, 700);
  if (!tab.ok) return { ok: false, grund: "l onglet Lohn-Monat ne rend pas sa barre des mois (.mp) en 30 s" };
  if (cle == null) { await warten(1200); return { ok: true, reiter: reiter.label, mois: await monatsLage(page) }; }
  const mois = await monatWaehlen(page, cle);
  if (!mois.ok) {
    return { ok: false, grund: `le mois ${cle} n apparait pas dans la barre des mois — visites : ${(mois.besucht || []).filter(Boolean).join(" → ") || "aucun"} (ouvert : ${mois.schluessel || "?"})`, mois };
  }
  await warten(1200);
  return { ok: true, reiter: reiter.label, mois };
}

/** Tout ce qu un mois de paie dit de lui-meme, sur son ecran. */
async function monatsStand(page) {
  const lage = await monatsLage(page);
  return {
    monat: lage.schluessel, label: lage.text,
    zeilen: await lohnZeilen(page),
    abschluss: await abschlussLage(page),
    leiste: await exportLeiste(page),
  };
}

/**
 * CHOISIR LE MOIS A L ECRAN (② de l en-tete).
 *
 * Parcourt la barre des mois depuis l endroit ou elle atterrit : d abord en
 * arriere (`rueck` pas), puis en avant en retraversant le point de depart
 * (`rueck + vor` pas), et retient le PREMIER mois pour lequel `pruefen(stand)`
 * rend `{ ok: true }`. Partir du point d atterrissage et descendre donne le
 * mois le plus RECENT qui convienne.
 *
 * `pruefen` recoit le stand complet du mois et rend `{ ok }` ou
 * `{ ok: false, grund }` — ce `grund` est garde pour chaque mois visite, pour
 * qu un BLOCKED dise ce qu il a vu mois par mois.
 */
async function lohnMonatSuchen(page, o, pruefen, { rueck = 13, vor = 3, pas = 900 } = {}) {
  const auf = await lohnMonatOeffnen(page, o, null);
  if (!auf.ok) return { ok: false, grund: auf.grund, aktiv: auf.aktiv, reiter: auf.reiter };

  const besucht = [];
  const gesehen = new Set();
  const hier = async () => {
    const stand = await monatsStand(page);
    if (!stand.monat) return { fertig: false };
    if (gesehen.has(stand.monat)) return { fertig: false };
    gesehen.add(stand.monat);
    const u = pruefen(stand) || {};
    besucht.push({ monat: stand.monat, warum: u.ok ? "retenu" : (u.grund || "ne convient pas") });
    return u.ok ? { fertig: true, stand } : { fertig: false };
  };

  let r = await hier();
  if (r.fertig) return { ok: true, stand: r.stand, besucht };

  for (const [richtung, schritte] of [[false, rueck], [true, rueck + vor]]) {
    let voriger = (await monatsLage(page)).schluessel;
    for (let i = 0; i < schritte; i++) {
      if (!(await monatSchritt(page, richtung))) break;
      await warten(pas);
      const jetzt = (await monatsLage(page)).schluessel;
      if (jetzt === voriger) break;            // la barre n a pas bouge
      voriger = jetzt;
      r = await hier();
      if (r.fertig) return { ok: true, stand: r.stand, besucht };
    }
  }
  return { ok: false, besucht };
}

/** La phrase qui nomme les mois visites, pour le `grund` d un BLOCKED. */
const besuchtText = (besucht) => (besucht || []).length
  ? (besucht || []).map((b) => `${b.monat} : ${b.warum}`).join(" · ")
  : "aucun mois lisible dans la barre";

// ============================================================
//  LE VERLAUF COMME SECONDE LECTURE — pour ce qui QUITTE la maison.
//
//  `verlaufSuchen` (lib/konsequenzen.js l.191-196) cherche le texte dans
//  `e.aktion`, c est-a-dire dans la CLEF BRUTE (`export_pdf`), pas dans le
//  libelle que `aktionLabel` traduit a l ecran. Une recherche « export_pdf »
//  compte donc des lignes sans dependre de la langue du compte.
// ============================================================
async function verlaufZaehlen(page, o, schluessel) {
  const nav = await zuAnsicht(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)", "verlauf");
  if (!nav.ok) return { ok: false, grund: nav.grund, aktiv: nav.aktiv };
  const da = await aufFaktWarten(page, (p) => p.evaluate(() => !!document.querySelector("input.vlf-such")), 30, 500);
  if (!da.ok) return { ok: false, grund: "l ecran Verlauf ne rend pas son champ de recherche (input.vlf-such) en 30 s" };
  const zahl = {};
  for (const s of schluessel) {
    const pose = await page.evaluate((v) => {
      const i = document.querySelector("input.vlf-such");
      if (!i) return false;
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
      i.scrollIntoView({ block: "center", behavior: "instant" }); i.focus();
      setter.call(i, String(v));
      i.dispatchEvent(new Event("input", { bubbles: true }));
      i.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    }, s);
    if (!pose) return { ok: false, grund: "le champ de recherche du Verlauf a disparu en cours de lecture" };
    await warten(1000);
    zahl[s] = await page.evaluate(() => {
      const n = (x) => String(x || "").replace(/\s+/g, " ").trim();
      const b = document.querySelector(".vlf-zahl b");
      const txt = b ? n(b.innerText) : "";
      // « 500+ » : la fenetre vive est pleine, le compte n est qu un plancher.
      const genau = /^\d+$/.test(txt) ? Number(txt) : null;
      return { genau, gezeigt: txt, zeilen: document.querySelectorAll(".vlf-liste .vlf-e").length };
    });
  }
  return { ok: true, zahl };
}

/** Le delta d une clef entre deux comptes du Verlauf. Rend `null` quand l un
 *  des deux comptes n est pas EXACT (fenetre pleine) : on ne conclut pas
 *  d un plancher. */
function spurDelta(vorher, nachher, key) {
  const a = vorher && vorher[key], b = nachher && nachher[key];
  if (!a || !b) return null;
  if (a.genau != null && b.genau != null) return b.genau - a.genau;
  return null;
}

// ============================================================
//  LA TABLE DES GESTES — dans l ordre des pages du document, qui est aussi
//  l ordre utile : ce qui CREE precede ce qui DEFAIT.
// ============================================================
export const GESTE = {

  // ==========================================================
  //  S47 · Durchführung › corriger le constat d une Schicht
  //
  //  La fiche : « Écran Durchführung → ligne de la Schicht → constat
  //  positif/négatif. » CORRIGER, c est revenir sur un constat deja tranche.
  //  On prend donc une Schicht deja constatee « durchgeführt », on RETIRE le
  //  constat (« ↩ Feststellung zurücknehmen », motif obligatoire — la paie de
  //  cette Schicht redevient indecise), on relit que le jeton est retombe au
  //  gris, puis on REPOSE le constat et on relit le jeton vert.
  //
  //  LE FILTRE D ABORD, SINON LA CIBLE N EXISTE PAS. `DurchfuehrungBoard.jsx`
  //  ouvre l ecran sur `useState("offen")` (l.69) et ne rend alors que les
  //  Schichten `offen`, dont le jeton vaut `.kf-chip slate` (logic.js l.41) :
  //  AUCUNE carte verte dans le DOM, jamais. On bascule donc le filtre sur
  //  « Alle » et on VERIFIE que le `.on` a change de bouton avant de lire.
  //  Le filtre choisi est dans `lu`.
  //
  //  LE REPOS DU CONSTAT VISE LE BOUTON DU FORMULAIRE. Sur un mois clos, le
  //  premier « ✓ Durchgeführt 🔒 » n ecrit rien : il BASCULE le formulaire de
  //  correction (l.520-525). Le bouton qui enregistre est
  //  `.kf-lt-form .kf-lt-akt button.bst-ok` — chercher « ✓ » dans la carte
  //  entiere retombait sur le bouton des ACTIONS, qui refermait le
  //  formulaire, et la Schicht restait ouverte sans que rien ne le dise.
  //
  //  ON NE POSE JAMAIS « nicht durchgeführt » SUR UNE SCHICHT DU MONDE : ce
  //  constat retire la paie de la journee, et l oracle de la campagne compte
  //  cet argent (REZEPTE §7.10, la lecon de M13 le 03.10).
  // ==========================================================
  "chefin-durchfuehrung": async (page, o) => {
    const nav = await zuAnsicht(page, o, "KOMMUNIKATION", "Durchführung", "durchfuehrung");
    if (!nav.ok) return { statut: "BLOCKED", lu: { aktiv: nav.aktiv }, grund: nav.grund };

    // ① LE FILTRE. La rangee se reconnait a sa FORME : un `.sec-h > .sec-act`
    //    qui porte exactement deux `.btn-ghost.sm` dont un seul est `.on`.
    const filterLage = () => page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const act = [...document.querySelectorAll(".sec .sec-h .sec-act")].find((s) => {
        const bs = [...s.querySelectorAll("button.btn-ghost.sm")];
        return bs.length === 2 && bs.filter((b) => b.classList.contains("on")).length === 1;
      });
      if (!act) return null;
      const bs = [...act.querySelectorAll("button.btn-ghost.sm")];
      return { knoepfe: bs.map((b) => n(b.innerText)), an: bs.findIndex((b) => b.classList.contains("on")) };
    });
    const vorFilter = await filterLage();
    if (!vorFilter) {
      return { statut: "BLOCKED",
        lu: { sektionen: await sektionsTitel(page), knoepfe: await knoepfe(page, 30) },
        grund: "l ecran Durchführung ne rend pas sa rangee de filtre (un .sec-h .sec-act avec deux .btn-ghost.sm dont un .on) : impossible de savoir dans quelle liste on cherche" };
    }
    if (vorFilter.an !== 1) {
      await page.evaluate(() => {
        const act = [...document.querySelectorAll(".sec .sec-h .sec-act")].find((s) => {
          const bs = [...s.querySelectorAll("button.btn-ghost.sm")];
          return bs.length === 2 && bs.filter((b) => b.classList.contains("on")).length === 1;
        });
        const bs = act ? [...act.querySelectorAll("button.btn-ghost.sm")] : [];
        if (bs[1]) { bs[1].scrollIntoView({ block: "center", behavior: "instant" }); bs[1].click(); }
      });
      const um = await aufFaktWarten(page, async (p) => {
        const l = await p.evaluate(() => {
          const act = [...document.querySelectorAll(".sec .sec-h .sec-act")].find((s) => {
            const bs = [...s.querySelectorAll("button.btn-ghost.sm")];
            return bs.length === 2 && bs.filter((b) => b.classList.contains("on")).length === 1;
          });
          const bs = act ? [...act.querySelectorAll("button.btn-ghost.sm")] : [];
          return bs.length === 2 ? bs.findIndex((b) => b.classList.contains("on")) : -1;
        });
        return l === 1 ? l : null;
      }, 15, 400);
      if (!um.ok) {
        return { statut: "BLOCKED", lu: { filter: await filterLage() },
          grund: `le second bouton du filtre (« ${vorFilter.knoepfe[1]} ») a ete clique mais le jeton « .on » n a pas change de bouton en ${um.sekunden} s : la liste lue reste celle des Schichten ouvertes` };
      }
      await warten(1200);
    }
    const filter = await filterLage();
    const filterGewaehlt = filter ? filter.knoepfe[filter.an] : null;

    // ② LES CARTES, avec leur SIGNATURE. Un constat pose ou retire change le
    //    contenu de la carte et peut deplacer les cartes : on ne retient
    //    jamais un rang.
    const posten = () => page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      return [...document.querySelectorAll(".kf-item")].map((el, i) => {
        const chip = el.querySelector(".kf-item-h .kf-chip");
        const kl = chip ? [...chip.classList].filter((c) => c !== "kf-chip").join(" ") : "";
        const name = n((el.querySelector(".kf-item-t") || {}).innerText || "");
        const wann = n((el.querySelector(".kf-item-g") || {}).innerText || "");
        const knoepfe = [...el.querySelectorAll(".kf-lt-akt button")].filter((b) => !b.disabled)
          .map((b) => n(b.innerText));
        return {
          i, name, wann, sig: name + " ⟂ " + wann,
          kopf: n((el.querySelector(".kf-item-h") || {}).innerText || ""),
          chipKlasse: kl,
          chipText: chip ? n(chip.innerText) : null,
          knoepfe,
          hatZurueck: knoepfe.some((t) => t.startsWith("↩")),
          hatDurch: knoepfe.some((t) => t.startsWith("✓")),
          formular: !!el.querySelector(".kf-lt-form textarea"),
        };
      });
    });

    const vorher = await posten();
    if (!vorher.length) {
      return { statut: "BLOCKED",
        lu: { filter: filterGewaehlt, sektionen: await sektionsTitel(page), schirm: await schirmText(page, 900) },
        grund: `l ecran Durchführung ne rend aucune carte de Schicht (.kf-item) dans la liste « ${filterGewaehlt || "?"} » : aucune Schicht de la semaine affichee n est terminee, il n y a pas de constat a corriger` };
    }

    // Une carte deja constatee « durchgeführt » (jeton .kf-chip green) et qui
    // offre la reprise. C est la SEULE qui permette de corriger sans detruire.
    // Et sa signature doit etre UNIQUE : deux cartes identiques ne se
    // distinguent pas apres le premier clic.
    const kandidaten = vorher.filter((z) => /(^|\s)green(\s|$)/.test(z.chipKlasse) && z.hatZurueck);
    const ziel = kandidaten.find((z) => vorher.filter((x) => x.sig === z.sig).length === 1);
    if (!ziel) {
      return { statut: "BLOCKED",
        lu: { filter: filterGewaehlt, posten: vorher.slice(0, 12), gruene: kandidaten.length },
        grund: kandidaten.length
          ? `les ${kandidaten.length} carte(s) constatees « durchgeführt » portent toutes une signature (nom + jour + chantier) partagee par une autre carte : la cible ne se retrouverait pas apres le clic`
          : `aucune carte de la liste « ${filterGewaehlt || "?"} » ne porte a la fois le jeton « .kf-chip green » (constat positif) et le bouton « ↩ » (Feststellung zurücknehmen) : il n y a pas de constat deja tranche a corriger sans poser un « nicht durchgeführt », ce que ce lot s interdit (§7.10)` };
    }

    /** Le clic dans la carte retrouvee par sa SIGNATURE. `wo` vaut `akt`
     *  (la rangee des actions) ou `form` (le formulaire de correction). */
    const klickIn = (sig, wo, prefixe) => page.evaluate(({ sig, wo, prefixe }) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const els = [...document.querySelectorAll(".kf-item")].filter((el) =>
        n((el.querySelector(".kf-item-t") || {}).innerText || "") + " ⟂ "
        + n((el.querySelector(".kf-item-g") || {}).innerText || "") === sig);
      if (!els.length) return { ok: false, grund: `la carte « ${sig} » a disparu de la liste` };
      if (els.length > 1) return { ok: false, grund: `${els.length} cartes portent la signature « ${sig} »` };
      const el = els[0];
      const wurzel = wo === "form" ? el.querySelector(".kf-lt-form .kf-lt-akt") : el.querySelector(".kf-lt-akt");
      if (!wurzel) return { ok: false, grund: wo === "form" ? "la carte n a pas ouvert son formulaire de correction (.kf-lt-form .kf-lt-akt)" : "la carte n a pas de rangee d actions (.kf-lt-akt)" };
      const bs = [...wurzel.querySelectorAll("button")].filter((x) => !x.disabled);
      const b = prefixe ? bs.find((x) => n(x.innerText).startsWith(prefixe)) : bs.find((x) => x.classList.contains("bst-ok"));
      if (!b) return { ok: false, grund: `la carte « ${sig} » n offre aucun bouton actif ${prefixe ? `commencant par « ${prefixe} »` : "« bst-ok »"} dans ${wo === "form" ? "son formulaire" : "sa rangee d actions"}`, gesehen: bs.map((x) => n(x.innerText)) };
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
      return { ok: true, label: n(b.innerText) };
    }, { sig, wo, prefixe });

    const karte = async (sig) => (await posten()).find((z) => z.sig === sig) || null;
    const chipKlasseVon = (sig) => page.evaluate((sig) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const el = [...document.querySelectorAll(".kf-item")].find((x) =>
        n((x.querySelector(".kf-item-t") || {}).innerText || "") + " ⟂ "
        + n((x.querySelector(".kf-item-g") || {}).innerText || "") === sig);
      const c = el ? el.querySelector(".kf-item-h .kf-chip") : null;
      return c ? [...c.classList].join(" ") : null;
    }, sig);

    // ③ RETIRER le constat — motif obligatoire dans la boite de la maison.
    const t0 = await toasts(page);
    const clicZurueck = await klickIn(ziel.sig, "akt", "↩");
    if (!clicZurueck.ok) return { statut: "BLOCKED", lu: { filter: filterGewaehlt, ziel }, grund: clicZurueck.grund };
    const f1 = await frageJa(page, { eingabe: MOTIF("Feststellung zurückgenommen, um die Korrektur zu prüfen") });
    if (!f1.ok) return { statut: "BLOCKED", lu: { filter: filterGewaehlt, ziel, frage: f1.frage }, grund: `la reprise du constat n a pas pu etre confirmee : ${f1.grund}` };

    const offen = await aufFaktWarten(page, async () => {
      const l = await chipKlasseVon(ziel.sig);
      return l && !/green/.test(l) ? l : null;
    }, 45, 1000);
    const nachZurueck = await karte(ziel.sig);
    const toastsZurueck = await neuerToast(page, t0, 5);
    if (!offen.ok) {
      return { statut: "FAIL",
        lu: { filter: filterGewaehlt, ziel, nachZurueck, toasts: toastsZurueck, gewartet_s: offen.sekunden },
        grund: `le constat de « ${ziel.name} » (${ziel.wann}) n est pas retombe : le jeton porte encore « ${nachZurueck && nachZurueck.chipKlasse} » apres ${offen.sekunden} s` };
    }

    // ④ REPOSER le constat — le monde revient ou il etait. Sur un mois clos,
    //    le premier clic n ecrit rien : il OUVRE le formulaire de correction,
    //    et c est le bouton DU FORMULAIRE qui enregistre. On essaie jusqu a
    //    trois fois : laisser une Schicht sans constat retire sa journee de la
    //    paie, et l oracle compte cet argent.
    const t1 = await toasts(page);
    const versuche = [];
    let wieder = { ok: false, sekunden: 0 };
    let korrekturformular = false;
    for (let essai = 1; essai <= 3 && !wieder.ok; essai++) {
      const v = { nr: essai };
      const clicDurch = await klickIn(ziel.sig, "akt", "✓");
      v.akt = clicDurch;
      if (clicDurch.ok) {
        await warten(500);
        const k = await karte(ziel.sig);
        v.formular = !!(k && k.formular);
        if (k && k.formular) {
          korrekturformular = true;
          const pose = await page.evaluate(({ sig, g }) => {
            const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
            const el = [...document.querySelectorAll(".kf-item")].find((x) =>
              n((x.querySelector(".kf-item-t") || {}).innerText || "") + " ⟂ "
              + n((x.querySelector(".kf-item-g") || {}).innerText || "") === sig);
            const t = el && el.querySelector(".kf-lt-form textarea");
            if (!t) return false;
            const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set;
            t.scrollIntoView({ block: "center", behavior: "instant" }); t.focus();
            setter.call(t, String(g));
            t.dispatchEvent(new Event("input", { bubbles: true }));
            t.dispatchEvent(new Event("change", { bubbles: true }));
            return true;
          }, { sig: ziel.sig, g: MOTIF("Korrektur: der Vorbefund wird unverändert wiederhergestellt") });
          v.motif = !!pose;
          if (pose) {
            await warten(400);
            // LE BOUTON DU FORMULAIRE, nommement : `.kf-lt-form .kf-lt-akt
            // button.bst-ok`. Le « ✓ » de la rangee d actions refermerait le
            // formulaire sans rien enregistrer.
            v.speichern = await klickIn(ziel.sig, "form", null);
          }
        }
      }
      versuche.push(v);
      wieder = await aufFaktWarten(page, async () => {
        const l = await chipKlasseVon(ziel.sig);
        return l && /green/.test(l) ? l : null;
      }, essai < 3 ? 20 : 45, 1000);
      if (!wieder.ok) await warten(1200);
    }
    const nachDurch = await karte(ziel.sig);

    const lu = {
      filter: filterGewaehlt,
      schicht: { name: ziel.name, wann: ziel.wann },
      vorher: { chip: ziel.chipText, klasse: ziel.chipKlasse },
      nach_ruecknahme: nachZurueck && { chip: nachZurueck.chipText, klasse: nachZurueck.chipKlasse },
      nach_neuem_befund: nachDurch && { chip: nachDurch.chipText, klasse: nachDurch.chipKlasse },
      toasts: [...toastsZurueck, ...(await neuerToast(page, t1, 5))],
      korrekturformular, versuche,
      wiederhergestellt: !!wieder.ok,
    };
    if (!wieder.ok) {
      return { statut: "FAIL", lu,
        grund: `LE CONSTAT N A PAS PU ETRE REPOSE APRES ${versuche.length} TENTATIVES : la Schicht de « ${ziel.name} » — ${ziel.wann} — reste SANS CONSTAT (jeton « ${nachDurch && nachDurch.chipKlasse}»). Sa journee sort de la paie tant que le pupitre ne la reconstate pas a la main sur l ecran Durchführung.` };
    }
    return { statut: "PASS", lu };
  },

  // ==========================================================
  //  S48 · Lohn (automatisch) › Lohn freigeben
  //
  //  La fiche : ligne du Mitarbeiter → « 💶 Lohn freigeben » → frage() →
  //  `lohnRepository.freigeben`. Le fait se relit sur le JETON de la ligne
  //  (`span.wchip.green`, LohnBereich.jsx l.1072), jamais sur le bouton.
  //
  //  LE MOIS SE CHERCHE A L ECRAN : le mois de paie VIVANT, c est-a-dire le
  //  plus recent dont le panneau MonatsAbschluss porte 📋 (un mois clos refuse
  //  la Freigabe, et ce refus n est pas la fonction demandee) et dont le
  //  tableau offre au moins une ligne encore libre.
  //
  //  ET ELLE SE REPREND ICI MEME, SUR LE MEME HOMME. La laisser au geste
  //  suivant faisait deux ecritures du monde sur deux personnes differentes,
  //  dans deux sens opposes. Le statut DEPEND de ce retour.
  // ==========================================================
  "chefin-lohn-freigeben": async (page, o) => {
    const suche = await lohnMonatSuchen(page, o, (st) => {
      if (!st.zeilen.length) return { ok: false, grund: "aucune ligne (tr.lm-row)" };
      if (!st.abschluss) return { ok: false, grund: "aucun panneau MonatsAbschluss" };
      if (st.abschluss.geschlossen) return { ok: false, grund: "mois clos (🔒) — la porte refuse la Freigabe" };
      if (!st.zeilen.some((z) => !z.freigegeben && z.kannFreigeben)) return { ok: false, grund: "aucune ligne libre a liberer" };
      return { ok: true };
    });
    if (!suche.ok) {
      if (suche.grund) return { statut: "BLOCKED", lu: suche, grund: suche.grund };
      return { statut: "BLOCKED", lu: { besucht: suche.besucht },
        grund: `aucun mois de la barre n est un mois de paie vivant (panneau 📋 + au moins une ligne offrant « 💶 Lohn freigeben ») — ${besuchtText(suche.besucht)}` };
    }
    const cle = suche.stand.monat;
    const vorher = suche.stand.zeilen;
    const ziel = vorher.find((z) => !z.freigegeben && z.kannFreigeben);

    const t0 = await toasts(page);
    const clic = await lohnZeileKlick(page, ziel.name, "frei");
    if (!clic.ok) return { statut: "BLOCKED", lu: { monat: cle, ziel, besucht: suche.besucht }, grund: clic.grund };
    const f = await frageJa(page, {});
    if (!f.ok) return { statut: "BLOCKED", lu: { monat: cle, ziel, frage: f.frage }, grund: `la question « Lohn für … freigeben? » n a pas pu etre confirmee : ${f.grund}` };

    const da = await aufFaktWarten(page, async (p) => {
      const z = (await lohnZeilen(p)).find((x) => x.name === ziel.name);
      return z && z.freigegeben ? z : null;
    }, 60, 1000);
    const neu = await neuerToast(page, t0, 5);
    const nach = (await lohnZeilen(page)).find((z) => z.name === ziel.name) || null;
    const lu = {
      monat: cle, monatLabel: suche.stand.label, besucht: suche.besucht,
      mitarbeiter: ziel.name, brutto: ziel.brutto, auszahlung: ziel.auszahlung,
      frage: f.frage, bestaetigt: f.bestaetigt,
      vorher: { freigegeben: ziel.freigegeben, kannFreigeben: ziel.kannFreigeben },
      nachher: nach && { freigegeben: nach.freigegeben, jeton: nach.freiChip, kannZurueck: nach.kannZurueck },
      toasts: neu, gewartet_s: da.sekunden,
    };
    if (!da.ok) {
      const fehler = neu.filter((t) => t.typ === "err").map((t) => t.text).join(" · ");
      return { statut: fehler ? "BLOCKED" : "FAIL", lu,
        grund: fehler
          ? `la porte a refuse la Freigabe de ${ziel.name} : ${fehler}`
          : `la ligne de ${ziel.name} ne porte pas le jeton « 🔒 freigegeben » (span.wchip.green) apres ${da.sekunden} s` };
    }

    // LE RETOUR, SUR LE MEME HOMME. La Freigabe rouvre la paie du mois pour
    // lui ; la laisser posee changerait le monde que la campagne a laisse.
    let zurueck = { ok: false, grund: "la ligne n offre pas « ↩ Freigabe zurücknehmen » apres la liberation" };
    const t1 = await toasts(page);
    const cz = await lohnZeileKlick(page, ziel.name, "zurueck");
    if (cz.ok) {
      const fz = await frageJa(page, { eingabe: MOTIF("Freigabe nur zur Prüfung gesetzt — sofort wieder aufgehoben") });
      if (fz.ok) {
        const weg = await aufFaktWarten(page, async (p) => {
          const z = (await lohnZeilen(p)).find((x) => x.name === ziel.name);
          return z && !z.freigegeben ? z : null;
        }, 60, 1000);
        zurueck = { ok: !!weg.ok, jeton: weg.wert && weg.wert.freiChip, gewartet_s: weg.sekunden, toasts: await neuerToast(page, t1, 5) };
      } else zurueck = { ok: false, grund: fz.grund, frage: fz.frage };
    } else zurueck = { ok: false, grund: cz.grund };
    lu.freigabe_zurueckgenommen = zurueck;
    lu.wiederhergestellt = !!zurueck.ok;

    if (!zurueck.ok) {
      return { statut: "FAIL", lu,
        grund: `la Freigabe a bien ete posee et relue, MAIS ELLE N A PAS PU ETRE REPRISE : ${zurueck.grund || "le jeton vert est reste sur la ligne"}. La paie de ${ziel.name} pour ${cle} reste FREIGEGEBEN — le pupitre doit la reprendre a la main (Lohn (automatisch) › Lohn-Monat › ↩ Freigabe zurücknehmen).` };
    }
    return { statut: "PASS", lu };
  },

  // ==========================================================
  //  S48 · Lohn (automatisch) › Lohn-Freigabe zurücknehmen
  //
  //  La fiche : « ↩ Freigabe zurücknehmen » → frage() AVEC MOTIF OBLIGATOIRE
  //  → `lohnRepository.freigabeZuruecknehmen`. Le fait se relit sur la
  //  DISPARITION du jeton vert et le retour du bouton qui libere.
  //
  //  ON NE REPREND JAMAIS UNE FREIGABE TROUVEE. Prendre « la premiere ligne
  //  freigegeben » attrapait une Freigabe du MONDE, posee par un autre acteur
  //  sur un autre homme : la reprendre rouvre ses heures et ses taux, lui
  //  envoie sa cloche, laisse la trace `lohn_freigabe_zurueckgenommen` — et
  //  rien, dans tout le lot, ne la reposait. Cette fonction pose donc
  //  TOUJOURS sa propre Freigabe d abord, sur une ligne encore libre, et ne
  //  reprend QUE celle-la. Sans ligne libre : BLOCKED.
  // ==========================================================
  "chefin-lohn-freigabe-zurueck": async (page, o) => {
    const suche = await lohnMonatSuchen(page, o, (st) => {
      if (!st.zeilen.length) return { ok: false, grund: "aucune ligne (tr.lm-row)" };
      if (!st.abschluss) return { ok: false, grund: "aucun panneau MonatsAbschluss" };
      if (st.abschluss.geschlossen) return { ok: false, grund: "mois clos (🔒) — la porte refuse la Freigabe" };
      if (!st.zeilen.some((z) => !z.freigegeben && z.kannFreigeben)) return { ok: false, grund: "aucune ligne LIBRE : la precondition ne se fabrique pas sans toucher a une Freigabe du monde" };
      return { ok: true };
    });
    if (!suche.ok) {
      if (suche.grund) return { statut: "BLOCKED", lu: suche, grund: suche.grund };
      return { statut: "BLOCKED", lu: { besucht: suche.besucht },
        grund: `aucun mois de la barre n offre une ligne ENCORE LIBRE a liberer. Cette fonction ne reprend jamais une Freigabe trouvee dans le monde (la reprendre rouvre les heures et les taux d un homme et lui envoie sa cloche, sans retour) : sans ligne libre, elle n est pas jouable — ${besuchtText(suche.besucht)}` };
    }
    const cle = suche.stand.monat;
    const kandidat = suche.stand.zeilen.find((z) => !z.freigegeben && z.kannFreigeben);

    // ① LA PRECONDITION, FABRIQUEE PAR LA RECETTE ELLE-MEME.
    const cv = await lohnZeileKlick(page, kandidat.name, "frei");
    if (!cv.ok) return { statut: "BLOCKED", lu: { monat: cle, kandidat, besucht: suche.besucht }, grund: `precondition impossible : ${cv.grund}` };
    const fv = await frageJa(page, {});
    if (!fv.ok) return { statut: "BLOCKED", lu: { monat: cle, kandidat, frage: fv.frage }, grund: `precondition impossible : ${fv.grund}` };
    const posee = await aufFaktWarten(page, async (p) => {
      const z = (await lohnZeilen(p)).find((x) => x.name === kandidat.name);
      return z && z.freigegeben ? z : null;
    }, 60, 1000);
    if (!posee.ok) {
      return { statut: "BLOCKED", lu: { monat: cle, kandidat, toasts: await toasts(page) },
        grund: `precondition impossible : la Freigabe de ${kandidat.name} n a pas paru en ${posee.sekunden} s` };
    }
    const vorbedingung = `Freigabe posee a l ecran par CETTE recette pour ${kandidat.name} (${cle}), afin de pouvoir la reprendre — aucune Freigabe du monde n est touchee`;
    const ziel = posee.wert;

    // ② LE GESTE : la reprendre.
    const t0 = await toasts(page);
    const clic = await lohnZeileKlick(page, ziel.name, "zurueck");
    if (!clic.ok) return { statut: "FAIL", lu: { monat: cle, ziel, vorbedingung }, grund: `${clic.grund} — LA FREIGABE POSEE PAR CETTE RECETTE RESTE SUR ${ziel.name} (${cle}) : le pupitre doit la reprendre a la main` };
    const grund = MOTIF("Freigabe zur Prüfung der Rücknahme wieder aufgehoben");
    const f = await frageJa(page, { eingabe: grund });
    if (!f.ok) return { statut: "FAIL", lu: { monat: cle, ziel, vorbedingung, frage: f.frage }, grund: `la question « Lohn-Freigabe zurücknehmen » n a pas pu etre confirmee : ${f.grund} — LA FREIGABE POSEE PAR CETTE RECETTE RESTE SUR ${ziel.name} (${cle})` };

    const weg = await aufFaktWarten(page, async (p) => {
      const z = (await lohnZeilen(p)).find((x) => x.name === ziel.name);
      return z && !z.freigegeben ? z : null;
    }, 60, 1000);
    const neu = await neuerToast(page, t0, 5);
    const nach = (await lohnZeilen(page)).find((z) => z.name === ziel.name) || null;
    const lu = {
      monat: cle, monatLabel: suche.stand.label, besucht: suche.besucht, mitarbeiter: ziel.name,
      vorbedingung, motif: grund, frage: f.frage, bestaetigt: f.bestaetigt,
      vorher: { freigegeben: ziel.freigegeben, jeton: ziel.freiChip },
      nachher: nach && { freigegeben: nach.freigegeben, jeton: nach.freiChip, kannFreigeben: nach.kannFreigeben },
      toasts: neu, gewartet_s: weg.sekunden,
      wiederhergestellt: !!(nach && !nach.freigegeben),
    };
    if (!weg.ok) {
      const fehler = neu.filter((t) => t.typ === "err").map((t) => t.text).join(" · ");
      return { statut: fehler ? "BLOCKED" : "FAIL", lu,
        grund: (fehler
          ? `la porte a refuse la reprise de la Freigabe de ${ziel.name} : ${fehler}`
          : `le jeton « 🔒 freigegeben » est toujours sur la ligne de ${ziel.name} apres ${weg.sekunden} s`)
          + ` — LA FREIGABE POSEE PAR CETTE RECETTE RESTE SUR ${ziel.name} (${cle}) : le pupitre doit la reprendre a la main` };
    }
    return { statut: "PASS", lu };
  },

  // ==========================================================
  //  S48 · Lohn-Monat › Export (CSV / DATEV / PDF / Excel)
  //
  //  La fiche : « quatre boutons d export », chacun garde par
  //  darfLohn("lohn_export", …). Le refus se LIT : sans le droit, la barre
  //  rend un `span.hint` a la place des quatre boutons (LohnBereich l.865).
  //
  //  LE TOAST NE PROUVE PAS LE DEPART. Le PDF et l Excel attrapent leur echec
  //  et le disent dans un toast NEUTRE : `catch { toast(tt("Export
  //  fehlgeschlagen")); }` (l.758, l.785) — sans second argument, donc
  //  `data-typ="ok"` (App.jsx l.679). Compter ces deux-la comme « exportiert »
  //  rendait PASS sur des fichiers qui ne sont jamais sortis de la maison.
  //
  //  CE QUI PROUVE : LA TRACE. `exportSpur` (l.219) n est appele que sur le
  //  chemin qui a REUSSI, et il ecrit `export_pdf` / `export_excel` /
  //  `export_csv` / `export_datev` au Verlauf. La recherche du Verlauf
  //  (`verlaufSuchen`, konsequenzen.js l.192) porte sur la CLEF BRUTE, que
  //  rien ne traduit. On compte AVANT, on exporte, on recompte APRES.
  //  · CSV et DATEV n ont aucun try/catch : leur toast reste une preuve
  //    valable si le Verlauf n est pas atteignable sous ce profil.
  //  · PDF et Excel sans trace lisible restent INDECIDABLES, et un indecidable
  //    rend BLOCKED, jamais PASS.
  // ==========================================================
  "chefin-lohn-export": async (page, o) => {
    const spurVorher = await verlaufZaehlen(page, o, EXPORT_ART.map((a) => `export_${a}`));

    const suche = await lohnMonatSuchen(page, o, (st) => {
      if (!st.leiste) return { ok: false, grund: "aucune barre .sec-act.kf-lt-akt" };
      if (!st.leiste.knoepfe.length) return { ok: false, grund: `aucun bouton d export : « ${st.leiste.hinweis || "sans phrase"} »` };
      if (!st.leiste.knoepfe.some((k) => !k.zu)) return { ok: false, grund: "les quatre boutons d export sont eteints (mois sans Einsätze)" };
      return { ok: true };
    });
    if (!suche.ok) {
      if (suche.grund) return { statut: "BLOCKED", lu: suche, grund: suche.grund };
      const letzte = (suche.besucht || [])[0];
      return { statut: "BLOCKED", lu: { besucht: suche.besucht, spurVorher },
        grund: `aucun mois de la barre n offre un bouton d export allume — ${besuchtText(suche.besucht)}${letzte && /aucun bouton/.test(letzte.warum) ? " (le domaine lohn_export est refuse a ce profil)" : ""}` };
    }
    const cle = suche.stand.monat;
    const barre = suche.stand.leiste;

    const gemacht = [];
    for (let i = 0; i < barre.knoepfe.length; i++) {
      const art = EXPORT_ART[i] || `knopf${i}`;
      if (barre.knoepfe[i].zu) { gemacht.push({ art, knopf: barre.knoepfe[i].label, statut: "eteint", titel: barre.knoepfe[i].titel }); continue; }
      const t0 = await toasts(page);
      const clic = await page.evaluate((i) => {
        const b = document.querySelector(".sec-act.kf-lt-akt");
        const x = b ? [...b.querySelectorAll("button.btn")][i] : null;
        if (!x || x.disabled) return false;
        x.scrollIntoView({ block: "center", behavior: "instant" }); x.click();
        return true;
      }, i);
      if (!clic) { gemacht.push({ art, knopf: barre.knoepfe[i].label, statut: "introuvable" }); continue; }
      // Le DATEV pose une question quand des lignes n ont pas de Freigabe :
      // « Zeilen ohne Lohn-Freigabe bleiben draußen. » On repond oui — le
      // fichier nomme leur nombre, c est la fonction meme de la porte.
      let frage = null;
      if (await aufFaktWarten(page, frageDa, 4, 300).then((r) => r.ok)) {
        const f = await frageJa(page, {});
        frage = f.frage;
        if (!f.ok) { gemacht.push({ art, knopf: barre.knoepfe[i].label, statut: "boite non confirmee", frage, grund: f.grund }); continue; }
      }
      // Le PDF et l Excel se fabriquent dans la bibliotheque premium : on
      // laisse a la page le temps d ecrire le fichier avant de lire son mot.
      const neu = await neuerToast(page, t0, 90);
      gemacht.push({
        art, knopf: barre.knoepfe[i].label, frage, toasts: neu,
        wort: neu.length ? (neu.some((t) => t.typ === "err") ? "err" : "neutral") : "stumm",
      });
      await warten(800);
    }

    const spurNachher = await verlaufZaehlen(page, o, EXPORT_ART.map((a) => `export_${a}`));

    // LE VERDICT, UN BOUTON A LA FOIS.
    for (const g of gemacht) {
      if (g.statut) continue;                               // eteint / introuvable / boite
      const delta = (spurVorher.ok && spurNachher.ok)
        ? spurDelta(spurVorher.zahl, spurNachher.zahl, `export_${g.art}`) : null;
      g.spur_delta = delta;
      if (g.wort === "err") { g.statut = "refuse"; continue; }
      if (g.wort === "stumm") { g.statut = "muet"; continue; }
      if (delta != null) { g.statut = delta > 0 ? "exportiert" : "ohne Spur"; continue; }
      g.statut = TOAST_BEWEIST.has(g.art) ? "exportiert" : "unbeweisbar";
    }

    const geklickt = gemacht.filter((g) => g.statut !== "eteint");
    const partis = gemacht.filter((g) => g.statut === "exportiert");
    const gescheitert = gemacht.filter((g) => ["refuse", "muet", "ohne Spur", "introuvable", "boite non confirmee"].includes(g.statut));
    const unbeweisbar = gemacht.filter((g) => g.statut === "unbeweisbar");
    // Deux boutons premium qui rendent LE MEME mot : c est le texte unique de
    // l echec (les quatre phrases de reussite sont distinctes).
    const woerter = gemacht.filter((g) => (g.toasts || []).length).map((g) => ({ art: g.art, text: g.toasts.map((t) => t.text).join(" · ") }));
    const gleicheWorte = woerter.filter((w, i) => woerter.some((x, j) => j !== i && x.text === w.text)).map((w) => w.art);

    const lu = {
      monat: cle, monatLabel: suche.stand.label, besucht: suche.besucht, barre,
      exporte: gemacht, anzahl_exportiert: partis.length,
      spur: { vorher: spurVorher.ok ? spurVorher.zahl : { fehler: spurVorher.grund },
        nachher: spurNachher.ok ? spurNachher.zahl : { fehler: spurNachher.grund } },
      gleiche_toast_texte: gleicheWorte,
    };
    if (gescheitert.length) {
      return { statut: "FAIL", lu,
        grund: `${gescheitert.length} export(s) sur ${geklickt.length} ne sont pas sortis de la maison : ${gescheitert.map((g) => `${g.knopf} → ${g.statut}${g.spur_delta === 0 ? " (aucune ligne export_" + g.art + " neuve au Verlauf)" : ""}`).join(" · ")}` };
    }
    if (unbeweisbar.length) {
      return { statut: "BLOCKED", lu,
        grund: `${unbeweisbar.map((g) => g.knopf).join(", ")} : leur toast NEUTRE ne distingue pas le depart de l echec (LohnBereich.jsx l.758 et l.785 : « Export fehlgeschlagen » part sans data-typ) et le Verlauf n a pas pu etre relu sous ce profil (${(spurNachher.grund || spurVorher.grund || "compte non exact")}) — il n existe aucune seconde lecture pour prouver ces fichiers` };
    }
    if (!partis.length) {
      return { statut: "BLOCKED", lu, grund: "aucun bouton d export n a pu etre juge : la barre n a laisse ni mot ni trace" };
    }
    return { statut: "PASS", lu };
  },

  // ==========================================================
  //  S48 · Lohnabrechnungen › Lohnabzüge — inscrire une retenue
  //
  //  La fiche : onglet Abzüge, ou darfLohn("lohn_abzuege", …) gouverne l acces
  //  EN ECRITURE ; le refus, lui, s ecrit a la place du controle
  //  (`rechtEntzogenText`, porte par `span[data-recht="lohn_abzuege"]`).
  //
  //  INSCRIRE une retenue, c est confirmer la coupe que le Kraftstoff propose
  //  (« 💶 Abzug bestätigen ») : « Erst deine Bestätigung zieht den Betrag ab
  //  UND setzt das Kraftstoff-Konto des Mitarbeiters auf 0. »
  //
  //  ON MESURE L ARRIVEE, PAS L ABSENCE. Le statut `vorgeschlagen` porte la
  //  classe `amber` (LohnabzuegeTab.jsx l.41) ; attendre « une classe qui ne
  //  contient ni vorgeschlagen ni grau ni slate » etait donc vrai DES LE
  //  PREMIER TOUR, avant que l app ait ecrit quoi que ce soit (aufFaktWarten
  //  lit avant d attendre). On attend la classe de `bestaetigt` : `gruen`.
  //
  //  ET LE RETOUR VISE SON BOUTON PAR SON NOM. Sur une ligne encore
  //  `vorgeschlagen` il y a DEUX `button.btn-ghost.sm` : « Ablehnen » (l.141)
  //  et rien d autre ; « ↩ Entscheidung zurücknehmen » (l.165) n existe que
  //  sur une ligne `bestaetigt`. Un `querySelector` nu attrapait « Ablehnen »
  //  et REJETAIT definitivement la proposition du Kraftstoff — sans retour.
  //  On filtre donc sur le prefixe « ↩ », et le PASS depend du retour.
  // ==========================================================
  "chefin-lohn-abzuege": async (page, o) => {
    const nav = await zuAnsicht(page, o, "VERWALTUNG", "Lohn (automatisch)", "lohnauto");
    if (!nav.ok) return { statut: "BLOCKED", lu: { aktiv: nav.aktiv }, grund: nav.grund };
    const reiter = await lohnReiter(page, 4);          // 4 = Abzüge
    if (!reiter.ok) return { statut: "BLOCKED", lu: reiter, grund: reiter.grund };

    // La ligne se retrouve par une SIGNATURE que le statut ne change pas :
    // le nom, le montant, le mois et le motif de la dette.
    const lesen = () => page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const zeilen = [...document.querySelectorAll(".kf-saldozeile")].map((el, i) => {
        const chip = el.querySelector(".kf-chip");
        const kl = chip ? [...chip.classList].filter((c) => c !== "kf-chip").join(" ") : "";
        const fns = [...el.querySelectorAll("span.fns")].map((x) => n(x.innerText));
        const name = n((el.querySelector(".kf-saldozeile-n") || {}).innerText || "");
        const betrag = n((el.querySelector(".kf-bew-b") || {}).innerText || "");
        return {
          i, name, betrag,
          monat: fns[0] || "", anlass: fns[1] || "",
          sig: [name, betrag, fns[0] || "", fns[1] || ""].join(" ⟂ "),
          chipKlasse: kl,
          chipText: chip ? n(chip.innerText) : null,
          kannBestaetigen: !!el.querySelector("button.btn-prim.sm"),
          ghost: [...el.querySelectorAll("button.btn-ghost.sm")].map((x) => n(x.innerText)),
          rechtEntzogen: (() => { const s = el.querySelector('[data-recht="lohn_abzuege"]'); return s ? n(s.innerText) : null; })(),
        };
      });
      const sektionen = [...document.querySelectorAll(".sec")].map((s) => n((s.querySelector(".sec-t") || {}).innerText || "")).filter(Boolean);
      return { zeilen, sektionen };
    });

    /** Clic dans la ligne retrouvee par sa signature. `rolle` : `bestaetigen`
     *  (btn-prim), `zurueck` (le SEUL ghost commencant par « ↩ »), `senden`
     *  (le bouton du formulaire de motif, jamais le `.linkbtn` d annulation). */
    const zeileKlick = (sig, rolle) => page.evaluate(({ sig, rolle }) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const els = [...document.querySelectorAll(".kf-saldozeile")].filter((el) => {
        const fns = [...el.querySelectorAll("span.fns")].map((x) => n(x.innerText));
        return [n((el.querySelector(".kf-saldozeile-n") || {}).innerText || ""),
          n((el.querySelector(".kf-bew-b") || {}).innerText || ""), fns[0] || "", fns[1] || ""].join(" ⟂ ") === sig;
      });
      if (!els.length) return { ok: false, grund: `la ligne « ${sig} » a disparu de l onglet Abzüge` };
      if (els.length > 1) return { ok: false, grund: `${els.length} lignes portent la signature « ${sig} »` };
      const el = els[0];
      let b = null;
      if (rolle === "bestaetigen") b = el.querySelector("button.btn-prim.sm");
      if (rolle === "zurueck") b = [...el.querySelectorAll("button.btn-ghost.sm")].find((x) => n(x.innerText).startsWith("↩"));
      if (rolle === "senden") b = [...el.querySelectorAll(".kf-beleg-row button")].find((x) => !x.classList.contains("linkbtn"));
      if (!b || b.disabled) {
        return { ok: false, grund: `la ligne n offre aucun bouton actif « ${rolle} »`,
          gesehen: [...el.querySelectorAll("button")].map((x) => `${n(x.innerText)}${x.disabled ? " (eteint)" : ""}`) };
      }
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
      return { ok: true, label: n(b.innerText) };
    }, { sig, rolle });

    const chipVon = (sig) => page.evaluate((sig) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const el = [...document.querySelectorAll(".kf-saldozeile")].find((x) => {
        const fns = [...x.querySelectorAll("span.fns")].map((y) => n(y.innerText));
        return [n((x.querySelector(".kf-saldozeile-n") || {}).innerText || ""),
          n((x.querySelector(".kf-bew-b") || {}).innerText || ""), fns[0] || "", fns[1] || ""].join(" ⟂ ") === sig;
      });
      const c = el ? el.querySelector(".kf-chip") : null;
      return c ? { klasse: [...c.classList].join(" "), text: n(c.innerText) } : null;
    }, sig);

    const vorher = await lesen();
    const refus = vorher.zeilen.filter((z) => z.rechtEntzogen);
    if (refus.length) {
      return { statut: "BLOCKED", lu: { ...vorher, refus: refus.map((z) => z.rechtEntzogen) },
        grund: `l onglet Abzüge refuse l ecriture a ce profil : « ${refus[0].rechtEntzogen} » (span[data-recht="lohn_abzuege"]) — le domaine lohn_abzuege ne porte pas la Geschäftsführung` };
    }
    const kandidaten = vorher.zeilen.filter((z) => z.kannBestaetigen);
    const ziel = kandidaten.find((z) => vorher.zeilen.filter((x) => x.sig === z.sig).length === 1);
    if (!ziel) {
      return { statut: "BLOCKED", lu: vorher,
        grund: kandidaten.length
          ? `les ${kandidaten.length} retenue(s) proposees portent une signature (nom + montant + mois + motif) partagee : la cible ne se retrouverait pas apres le clic`
          : `aucune ligne de KRAFTSTOFF-ABZÜGE n offre « 💶 Abzug bestätigen » : ${vorher.zeilen.length} ligne(s) lues, statuts « ${vorher.zeilen.map((z) => z.chipText).join(" · ") || "aucun"} » — il n y a aucune retenue proposee a inscrire` };
    }

    const t0 = await toasts(page);
    const clic = await zeileKlick(ziel.sig, "bestaetigen");
    if (!clic.ok) return { statut: "BLOCKED", lu: { ziel }, grund: clic.grund };
    const f = await frageJa(page, {});
    if (!f.ok) return { statut: "BLOCKED", lu: { ziel, frage: f.frage }, grund: `la question « Abzug vom Lohn bestätigen? » n a pas pu etre confirmee : ${f.grund}` };

    await schreibungenAbwarten(page, 45);
    // L ARRIVEE : la classe de `bestaetigt`, c est-a-dire `gruen`.
    const posee = await aufFaktWarten(page, async () => {
      const c = await chipVon(ziel.sig);
      return c && /\bgruen\b/.test(c.klasse) ? c : null;
    }, 60, 1000);
    const neu = await neuerToast(page, t0, 5);
    const nach = (await lesen()).zeilen.find((z) => z.sig === ziel.sig) || null;
    if (!posee.ok) {
      const fehler = neu.filter((t) => t.typ === "err").map((t) => t.text).join(" · ");
      return { statut: fehler ? "BLOCKED" : "FAIL",
        lu: { ziel, nachher: nach, toasts: neu, gewartet_s: posee.sekunden },
        grund: fehler
          ? `la porte a refuse la retenue de ${ziel.name} : ${fehler}`
          : `le jeton de la ligne de ${ziel.name} n est pas passe au vert (« kf-chip gruen », classe de bestaetigt) apres ${posee.sekunden} s : lu « ${nach && nach.chipKlasse}/${nach && nach.chipText} »` };
    }

    // ON REND CE QU ON VIENT DE PRENDRE — « ↩ Entscheidung zurücknehmen »,
    // motif obligatoire. Jamais « Ablehnen », qui n a pas de porte de retour.
    let zurueck = { ok: false, grund: "la ligne confirmee n offre aucun bouton « ↩ » (le domaine « abschluss » ne porte pas ce profil : seul lui peut reprendre une retenue)" };
    const t1 = await toasts(page);
    const cz = await zeileKlick(ziel.sig, "zurueck");
    if (cz.ok) {
      await warten(600);
      const pose = await page.evaluate(({ sig, g }) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const el = [...document.querySelectorAll(".kf-saldozeile")].find((x) => {
          const fns = [...x.querySelectorAll("span.fns")].map((y) => n(y.innerText));
          return [n((x.querySelector(".kf-saldozeile-n") || {}).innerText || ""),
            n((x.querySelector(".kf-bew-b") || {}).innerText || ""), fns[0] || "", fns[1] || ""].join(" ⟂ ") === sig;
        });
        const t = el ? el.querySelector(".kf-beleg-row textarea") : null;
        if (!t) return false;
        const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set;
        t.scrollIntoView({ block: "center", behavior: "instant" }); t.focus();
        setter.call(t, String(g));
        t.dispatchEvent(new Event("input", { bubbles: true }));
        t.dispatchEvent(new Event("change", { bubbles: true }));
        return true;
      }, { sig: ziel.sig, g: MOTIF("Abzug nur zur Prüfung gesetzt — Betrag und Kraftstoff-Konto werden zurückgegeben") });
      if (!pose) {
        zurueck = { ok: false, grund: "le champ de motif de la reprise (.kf-beleg-row textarea) n a pas paru", knopf: cz.label };
      } else {
        await warten(400);
        const cs = await zeileKlick(ziel.sig, "senden");
        if (!cs.ok) zurueck = { ok: false, grund: cs.grund, knopf: cz.label };
        else {
          await schreibungenAbwarten(page, 45);
          // `storniert` porte la classe `blau` (LohnabzuegeTab.jsx l.49).
          const r = await aufFaktWarten(page, async () => {
            const c = await chipVon(ziel.sig);
            return c && /\bblau\b/.test(c.klasse) ? c : null;
          }, 60, 1000);
          zurueck = { ok: !!r.ok, jeton: r.wert, gewartet_s: r.sekunden, knopf: cz.label,
            gesendet: cs.label, toasts: await neuerToast(page, t1, 5) };
        }
      }
    } else zurueck = { ok: false, grund: cz.grund };

    const lu = {
      mitarbeiter: ziel.name, betrag: ziel.betrag, monat: ziel.monat, anlass: ziel.anlass,
      vorher: { jeton: ziel.chipText, klasse: ziel.chipKlasse },
      nachher: nach && { jeton: nach.chipText, klasse: nach.chipKlasse },
      frage: f.frage, toasts: neu,
      zurueckgenommen: zurueck,
      wiederhergestellt: !!zurueck.ok,
      anmerkung: "la retenue inscrite puis reprise finit « storniert » (jeton blau) et non « vorgeschlagen » : l argent et le compte carburant reviennent, la proposition du Kraftstoff, elle, ne revient pas",
    };
    if (!zurueck.ok) {
      return { statut: "FAIL", lu,
        grund: `la retenue a bien ete inscrite et relue au vert, MAIS ELLE N A PAS PU ETRE REPRISE : ${zurueck.grund || "le jeton n est pas passe au bleu (storniert)"}. ${ziel.betrag} RESTENT RETENUS SUR LE SALAIRE DE ${ziel.name} (${ziel.monat}) et son compte carburant est a zero — le pupitre doit reprendre la decision a la main (Lohn › Abzüge › ↩ Entscheidung zurücknehmen).` };
    }
    return { statut: "PASS", lu };
  },

  // ==========================================================
  //  S49 · Monat & Statistik › Monat endgültig schließen
  //
  //  La fiche : le panneau MonatsAbschluss, deux boutons (fermeture normale ou
  //  « Trotzdem schließen »), une question qui exige le MOT « SCHLIESSEN ».
  //  On ne recopie pas ce mot ici : on le lit dans le champ que Bestaetigen
  //  remplit avec le mot exige.
  //
  //  ON NE ROUVRE JAMAIS UN MOIS CLOS POUR POUVOIR LE REFERMER. L aller-retour
  //  n est PAS neutre : `MonatsAbschluss.jsx` l.194 envoie TOUJOURS une photo
  //  neuve, et `abschluss/repository.js` l.227 ecrit alors
  //  `schnappschuss: schnappschuss || …` — la photo que la campagne avait
  //  figee, seule preuve de l ecart que `abweichungZumSchnappschuss` compare,
  //  serait remplacee par les chiffres du jour, et l ecran dirait
  //  « ✓ Unverändert seit dem Abschluss » a tous les lecteurs a venir. La
  //  `notiz` d origine repartirait a `null`, et la Dokumentation du mois serait
  //  rearchivee. Un mois deja clos rend donc BLOCKED, en le disant.
  //
  //  LE MOIS SE CHERCHE A L ECRAN : le plus recent qui soit OUVERT (📋), qui
  //  offre un bouton de fermeture, et qui ne soit pas dans l avenir — la porte
  //  le refuse avec la MEME horloge (`zukunftFehler`). Le mois ferme ici est
  //  ROUVERT aussitot : le laisser clos verrouillerait toutes les ecritures de
  //  ce mois pour les autres lots du meme lauf. Le statut depend du retour.
  // ==========================================================
  "chefin-monat-schliessen": async (page, o) => {
    const jetzt = await monatJetzt(page);
    const suche = await lohnMonatSuchen(page, o, (st) => {
      if (!st.abschluss) return { ok: false, grund: "aucun panneau MonatsAbschluss (mois en lecture seule, aucun Einsatz)" };
      if (st.abschluss.geschlossen) return { ok: false, grund: "deja clos (🔒) — le rouvrir pour le refermer ecraserait sa photo de cloture" };
      if (st.monat > jetzt) return { ok: false, grund: `dans l avenir (horloge : ${jetzt}) — la porte refuse (zukunftFehler)` };
      if (!st.abschluss.schliessbar) return { ok: false, grund: "aucun bouton de fermeture (🔒) : le domaine « abschluss » ne porte pas ce profil, ou le mois est en lecture seule" };
      return { ok: true };
    });
    if (!suche.ok) {
      if (suche.grund) return { statut: "BLOCKED", lu: suche, grund: suche.grund };
      return { statut: "BLOCKED", lu: { horloge: jetzt, besucht: suche.besucht },
        grund: `aucun mois de la barre n est FERMABLE sans detruire : ${besuchtText(suche.besucht)}. Cette fonction ne rouvre jamais un mois clos trouve pour se fabriquer une precondition — refermer ensuite remplacerait la photo de cloture de la campagne par les chiffres du jour, et l ecart deviendrait invisible pour tous les lecteurs a venir.` };
    }
    const cle = suche.stand.monat;
    const lage = suche.stand.abschluss;

    const t0 = await toasts(page);
    const clic = await abschlussKlick(page, "zu");
    if (!clic.ok) return { statut: "BLOCKED", lu: { monat: cle, lage, besucht: suche.besucht }, grund: clic.grund };
    const f = await frageJa(page, { wortAusPlatzhalter: true });
    if (!f.ok) return { statut: "BLOCKED", lu: { monat: cle, lage, frage: f.frage }, grund: `la question « Monat … endgültig schließen? » n a pas pu etre confirmee : ${f.grund}` };

    const zu = await aufFaktWarten(page, async (p) => {
      const l = await abschlussLage(p);
      return l && l.geschlossen ? l : null;
    }, 60, 1000);
    const neu = await neuerToast(page, t0, 5);
    const lu = {
      monat: cle, monatLabel: suche.stand.label, besucht: suche.besucht, horloge: jetzt,
      vorher: { geschlossen: lage.geschlossen, chip: lage.chip, titel: lage.titel },
      knopf: clic.label, frage: f.frage, bestaetigt: f.bestaetigt,
      nachher: zu.wert && { geschlossen: zu.wert.geschlossen, chip: zu.wert.chip, text: zu.wert.text.slice(0, 400) },
      toasts: neu, gewartet_s: zu.sekunden,
    };
    if (!zu.ok) {
      const fehler = neu.filter((t) => t.typ === "err").map((t) => t.text).join(" · ");
      lu.wiederhergestellt = true;   // rien n a ete ferme : le mois est reste ouvert
      return { statut: fehler ? "BLOCKED" : "FAIL", lu,
        grund: fehler
          ? `la porte a refuse la fermeture de ${cle} : ${fehler}`
          : `le panneau de ${cle} porte toujours 📋 (mois ouvert) apres ${zu.sekunden} s` };
    }

    // ON ROUVRE CE QUE NOUS VENONS DE FERMER. Un mois clos verrouille toutes
    // les ecritures datees de ce mois pour les autres lots du meme lauf.
    let wieder = { ok: false, grund: "le panneau ferme n offre pas « Monat wieder öffnen »" };
    const t1 = await toasts(page);
    const ouvre = await abschlussKlick(page, "oeffnen");
    if (ouvre.ok) {
      await warten(700);
      if (!(await abschlussGrundSetzen(page, MOTIF("Schließung geprüft — der Monat wird sofort wieder geöffnet")))) {
        wieder = { ok: false, grund: "le champ de motif de la reouverture (.kf-beleg-row textarea) n a pas paru" };
      } else {
        await warten(400);
        const ab = await abschlussKlick(page, "oeffnenAb");
        if (!ab.ok) wieder = { ok: false, grund: ab.grund };
        else {
          const fo = await frageJa(page, {});
          if (!fo.ok) wieder = { ok: false, grund: fo.grund };
          else {
            const r = await aufFaktWarten(page, async (p) => {
              const l = await abschlussLage(p);
              return l && !l.geschlossen ? l : null;
            }, 60, 1000);
            wieder = { ok: !!r.ok, chip: r.wert && r.wert.chip, gewartet_s: r.sekunden, toasts: await neuerToast(page, t1, 5) };
          }
        }
      }
    } else wieder = { ok: false, grund: ouvre.grund };
    lu.wieder_geoeffnet = wieder;
    lu.wiederhergestellt = !!wieder.ok;
    lu.rest = `${cle} n avait AUCUNE cloture avant ce geste : il porte desormais une photo de cloture, une ligne de reouverture et la Dokumentation du mois archivee (abschluss/repository.js#schliessen). Le journal est en ajout seul, cela ne se defait pas.`;

    if (!wieder.ok) {
      return { statut: "FAIL", lu,
        grund: `${cle} a bien ete ferme et relu (🔒), MAIS IL N A PAS PU ETRE ROUVERT : ${wieder.grund || "le panneau porte toujours 🔒"}. LE MOIS ${cle} RESTE CLOS alors qu il etait OUVERT avant ce geste : toutes les ecritures datees de ${cle} sont verrouillees pour les autres lots du lauf, le pupitre doit le rouvrir a la main (Lohn-Monat › MonatsAbschluss › Monat wieder öffnen).` };
    }
    return { statut: "PASS", lu };
  },

  // ==========================================================
  //  S49 · Monat & Statistik › Monat wieder öffnen
  //
  //  La fiche : « Monat wieder öffnen » → motif OBLIGATOIRE (« Grund ist
  //  Pflicht ») → un point de restauration est pose AVANT d ecrire
  //  (`monatOeffnenSicherung`) → la PHOTO reste, les champs de fermeture sont
  //  remis a zero. La ligne « ↶ Stand vom … » est la trace de ce filet, et
  //  l ecran la rend : on la relit.
  //
  //  LE MOIS SE CHERCHE A L ECRAN : le plus recent qui porte 🔒 et qui offre
  //  « Monat wieder öffnen ». Il est REFERME aussitot — la campagne le laisse
  //  clos, et le geste du 06.10 (Unterkunft) le suppose clos.
  //
  //  CE QUE CE RETOUR COUTE, ET QUI DOIT LE SAVOIR. Refermer envoie une photo
  //  NEUVE (MonatsAbschluss.jsx l.194) et le depot l ecrit par-dessus
  //  l ancienne (repository.js l.227) : la photo de cloture d origine du mois
  //  est REMPLACEE par les chiffres du jour, et sa `notiz` repart a `null`.
  //  C est dit dans `lu.rest`. Le statut depend du retour : un mois laisse
  //  OUVERT est bien pire encore.
  // ==========================================================
  "chefin-monat-oeffnen": async (page, o) => {
    const suche = await lohnMonatSuchen(page, o, (st) => {
      if (!st.abschluss) return { ok: false, grund: "aucun panneau MonatsAbschluss" };
      if (!st.abschluss.geschlossen) return { ok: false, grund: "mois ouvert (📋) — rien a rouvrir" };
      if (!st.abschluss.oeffnenKnopf) return { ok: false, grund: "clos mais sans « Monat wieder öffnen » : le domaine « abschluss » ne porte pas ce profil" };
      return { ok: true };
    });
    if (!suche.ok) {
      if (suche.grund) return { statut: "BLOCKED", lu: suche, grund: suche.grund };
      return { statut: "BLOCKED", lu: { besucht: suche.besucht },
        grund: `aucun mois CLOS offrant « Monat wieder öffnen » dans la barre — ${besuchtText(suche.besucht)}. Cette fonction ne ferme pas un mois ouvert pour se fabriquer sa precondition : la fermeture verrouillerait les ecritures du mois pour les autres lots du lauf.` };
    }
    const cle = suche.stand.monat;
    const lage = suche.stand.abschluss;

    const t0 = await toasts(page);
    const ouvre = await abschlussKlick(page, "oeffnen");
    if (!ouvre.ok) {
      return { statut: "BLOCKED", lu: { monat: cle, lage, besucht: suche.besucht },
        grund: `le panneau de ${cle} clos n offre pas « Monat wieder öffnen » : ${ouvre.grund}` };
    }
    await warten(700);
    const grund = MOTIF("Wiedereröffnung geprüft — eine Korrektur am geschlossenen Monat");
    if (!(await abschlussGrundSetzen(page, grund))) {
      return { statut: "FAIL", lu: { monat: cle, lage, schirm: await schirmText(page, 800) },
        grund: "le bouton de reouverture a ete clique, mais aucun champ de motif (.kf-beleg-row textarea) n a paru : le motif est pourtant Pflicht" };
    }
    await warten(400);
    const ab = await abschlussKlick(page, "oeffnenAb");
    if (!ab.ok) return { statut: "FAIL", lu: { monat: cle, lage }, grund: `le motif est pose mais le bouton « Öffnen » reste ferme : ${ab.grund}` };
    const f = await frageJa(page, {});
    if (!f.ok) return { statut: "BLOCKED", lu: { monat: cle, lage, frage: f.frage }, grund: `la question « Monat wieder öffnen » n a pas pu etre confirmee : ${f.grund}` };

    const offen = await aufFaktWarten(page, async (p) => {
      const l = await abschlussLage(p);
      return l && !l.geschlossen ? l : null;
    }, 60, 1000);
    const neu = await neuerToast(page, t0, 5);
    const lu = {
      monat: cle, monatLabel: suche.stand.label, besucht: suche.besucht, motif: grund,
      vorher: { geschlossen: lage.geschlossen, chip: lage.chip, titel: lage.titel },
      frage: f.frage, bestaetigt: f.bestaetigt,
      nachher: offen.wert && { geschlossen: offen.wert.geschlossen, chip: offen.wert.chip, text: offen.wert.text.slice(0, 500) },
      // Le filet automatique se DIT a l ecran : « ↶ Stand vom … · Wiederherstellen: System-Health ».
      sicherung: offen.wert ? /↶/.test(offen.wert.text) : null,
      toasts: neu, gewartet_s: offen.sekunden,
    };
    if (!offen.ok) {
      const fehler = neu.filter((t) => t.typ === "err").map((t) => t.text).join(" · ");
      lu.wiederhergestellt = true;   // rien n a ete rouvert : le mois est reste clos
      return { statut: fehler ? "BLOCKED" : "FAIL", lu,
        grund: fehler
          ? `la porte a refuse la reouverture de ${cle} : ${fehler}`
          : `le panneau de ${cle} porte toujours 🔒 apres ${offen.sekunden} s` };
    }

    // ON REFERME. La campagne laisse ce mois clos, et la fiche le decrit
    // elle-meme (« la GF corrige, puis referme le mois »).
    let wieder = { ok: false, grund: "le panneau rouvert n offre aucun bouton de fermeture" };
    const t1 = await toasts(page);
    const l2 = await abschlussLage(page);
    if (l2 && l2.schliessbar) {
      const cz = await abschlussKlick(page, "zu");
      if (cz.ok) {
        const fz = await frageJa(page, { wortAusPlatzhalter: true });
        if (fz.ok) {
          const r = await aufFaktWarten(page, async (p) => {
            const l = await abschlussLage(p);
            return l && l.geschlossen ? l : null;
          }, 60, 1000);
          wieder = { ok: !!r.ok, chip: r.wert && r.wert.chip, gewartet_s: r.sekunden, toasts: await neuerToast(page, t1, 5) };
        } else wieder = { ok: false, grund: fz.grund, frage: fz.frage };
      } else wieder = { ok: false, grund: cz.grund };
    }
    lu.wieder_geschlossen = wieder;
    lu.wiederhergestellt = !!wieder.ok;
    lu.rest = `refermer ${cle} envoie une photo NEUVE (MonatsAbschluss.jsx l.194) que le depot ecrit par-dessus l ancienne (abschluss/repository.js l.227) : la photo de cloture d origine de ${cle} est remplacee par les chiffres du jour et sa « notiz » repart a null. La ligne de reouverture et les cloches restent au journal, qui est en ajout seul.`;

    if (!wieder.ok) {
      return { statut: "FAIL", lu,
        grund: `${cle} a bien ete rouvert et relu (📋), MAIS IL N A PAS PU ETRE REFERME : ${wieder.grund || "le panneau porte toujours 📋"}. LE MOIS ${cle} RESTE OUVERT alors que la campagne le laissait CLOS : les heures et les taux de tous les hommes de ${cle} sont a nouveau modifiables, le pupitre doit le refermer a la main (Lohn-Monat › MonatsAbschluss › 🔒).` };
    }
    return { statut: "PASS", lu };
  },

  // ==========================================================
  //  S49 · Stammdaten › Schreibrechte — regler la matrice des droits
  //
  //  La fiche : Stammdaten → section SCHREIBRECHTE → une case a cocher par
  //  profil × domaine ; `rechteSetzen` passe par `schreibRechteFehler` AVANT
  //  d ecrire, et le bouton « Standard » de la ligne rend le domaine a la
  //  regle du Wortlaut. L Administrator (et tout profil `unentziehbar`) a sa
  //  case DESACTIVEE : on ne la touche pas.
  //
  //  LE GESTE, ET SON RETOUR. On choisit une ligne QUI N A PAS ENCORE DE
  //  SURCHARGE (aucun bouton « Standard » dans sa derniere cellule), on AJOUTE
  //  un profil (on n en retire jamais : retirer ferme une porte a un autre lot
  //  du meme lauf), on relit que la case est cochee ET que le bouton
  //  « Standard » a paru — c est lui qui PROUVE que la matrice porte desormais
  //  une surcharge. Puis on clique « Standard », et on relit que la case est
  //  redevenue ce qu elle etait et que le bouton a disparu.
  //
  //  ET LE STATUT DEPEND DE CE RETOUR. Une case cochee qui reste cochee n est
  //  pas un detail : « Ein Haken ersetzt die Standard-Liste dieses Bereichs »
  //  — la surcharge REMPLACE la regle du Wortlaut pour ce domaine, et tous les
  //  gestes de refus de droit joues ensuite mesureraient une matrice truquee.
  // ==========================================================
  "chefin-schreibrechte": async (page, o) => {
    const nav = await zuAnsicht(page, o, "VERWALTUNG", "Stammdaten", "stamm");
    if (!nav.ok) return { statut: "BLOCKED", lu: { aktiv: nav.aktiv }, grund: nav.grund };

    // La table des droits : trois colonnes, une case par profil, vingt et un
    // domaines. On la reconnait a sa FORME, jamais a son titre traduit.
    const matrix = () => page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const t = [...document.querySelectorAll("table.tbl")].find((x) =>
        x.querySelectorAll("tbody tr").length >= 10
        && x.querySelectorAll('tbody tr input[type="checkbox"]').length >= 30);
      if (!t) return null;
      const sec = t.closest(".sec");
      return {
        titel: sec ? n((sec.querySelector(".sec-t") || {}).innerText || "") : "",
        zeilen: [...t.querySelectorAll("tbody tr")].map((tr, i) => {
          const tds = [...tr.querySelectorAll("td")];
          return {
            i,
            bereich: n((tds[0] || {}).innerText || ""),
            eigen: !!(tds[2] && tds[2].querySelector("button.linkbtn")),
            kaesten: [...tr.querySelectorAll('input[type="checkbox"]')].map((c, j) => ({
              j,
              rolle: n((c.closest("label") || {}).innerText || ""),
              an: !!c.checked,
              gesperrt: !!c.disabled,
            })),
          };
        }),
      };
    });

    const vorher = await matrix();
    if (!vorher) {
      return { statut: "BLOCKED", lu: { sektionen: await sektionsTitel(page) },
        grund: "l ecran Stammdaten ne rend aucune table de droits (aucune table.tbl avec au moins 10 lignes et 30 cases a cocher) : la section SCHREIBRECHTE n apparait que si darfRegelnAendern, elle est donc refusee a ce profil" };
    }
    const ziel = vorher.zeilen.find((z) => !z.eigen && z.kaesten.some((k) => !k.an && !k.gesperrt));
    if (!ziel) {
      return { statut: "BLOCKED", lu: { titel: vorher.titel, zeilen: vorher.zeilen.map((z) => ({ bereich: z.bereich, eigen: z.eigen })) },
        grund: "aucun domaine ne reunit les deux conditions du geste sans risque : etre encore au STANDARD (pas de bouton « Standard » dans sa ligne, donc retour exact possible) et offrir une case libre et non verrouillee" };
    }
    const kasten = ziel.kaesten.find((k) => !k.an && !k.gesperrt);

    const kastenKlick = (i, j) => page.evaluate(({ i, j }) => {
      const t = [...document.querySelectorAll("table.tbl")].find((x) =>
        x.querySelectorAll("tbody tr").length >= 10
        && x.querySelectorAll('tbody tr input[type="checkbox"]').length >= 30);
      const tr = t ? [...t.querySelectorAll("tbody tr")][i] : null;
      const c = tr ? [...tr.querySelectorAll('input[type="checkbox"]')][j] : null;
      if (!c || c.disabled) return false;
      c.scrollIntoView({ block: "center", behavior: "instant" }); c.click();
      return true;
    }, { i, j });

    const t0 = await toasts(page);
    if (!(await kastenKlick(ziel.i, kasten.j))) {
      return { statut: "BLOCKED", lu: { bereich: ziel.bereich, rolle: kasten.rolle }, grund: "la case visee a disparu ou s est verrouillee entre la lecture et le clic" };
    }
    const posee = await aufFaktWarten(page, async (p) => {
      const m = await p.evaluate(({ i, j }) => {
        const t = [...document.querySelectorAll("table.tbl")].find((x) =>
          x.querySelectorAll("tbody tr").length >= 10
          && x.querySelectorAll('tbody tr input[type="checkbox"]').length >= 30);
        const tr = t ? [...t.querySelectorAll("tbody tr")][i] : null;
        const tds = tr ? [...tr.querySelectorAll("td")] : [];
        const c = tr ? [...tr.querySelectorAll('input[type="checkbox"]')][j] : null;
        return c ? { an: !!c.checked, eigen: !!(tds[2] && tds[2].querySelector("button.linkbtn")) } : null;
      }, { i: ziel.i, j: kasten.j });
      return m && m.an && m.eigen ? m : null;
    }, 45, 1000);
    const neu = await neuerToast(page, t0, 5);
    const zwischen = (await matrix()).zeilen[ziel.i];

    if (!posee.ok) {
      const fehler = neu.filter((t) => t.typ !== "").map((t) => `${t.typ}: ${t.text}`).join(" · ");
      return { statut: fehler ? "BLOCKED" : "FAIL",
        lu: { bereich: ziel.bereich, rolle: kasten.rolle, nachher: zwischen, toasts: neu, gewartet_s: posee.sekunden },
        grund: fehler
          ? `la matrice a refuse l ajout de « ${kasten.rolle} » sur « ${ziel.bereich} » : ${fehler}`
          : `la case « ${kasten.rolle} » du domaine « ${ziel.bereich} » n est pas cochee ou le bouton « Standard » n a pas paru apres ${posee.sekunden} s — sans lui, rien ne prouve qu une surcharge a ete ecrite` };
    }

    // Retour au standard : le bouton de la ligne, celui-la meme que la fiche nomme.
    const retour = await page.evaluate((i) => {
      const t = [...document.querySelectorAll("table.tbl")].find((x) =>
        x.querySelectorAll("tbody tr").length >= 10
        && x.querySelectorAll('tbody tr input[type="checkbox"]').length >= 30);
      const tr = t ? [...t.querySelectorAll("tbody tr")][i] : null;
      const tds = tr ? [...tr.querySelectorAll("td")] : [];
      const b = tds[2] ? tds[2].querySelector("button.linkbtn") : null;
      if (!b) return false;
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
      return true;
    }, ziel.i);
    let zurueck = { ok: false, grund: "le bouton « Standard » n a pas ete trouve apres l ajout" };
    if (retour) {
      const r = await aufFaktWarten(page, async (p) => {
        const m = await p.evaluate(({ i, j }) => {
          const t = [...document.querySelectorAll("table.tbl")].find((x) =>
            x.querySelectorAll("tbody tr").length >= 10
            && x.querySelectorAll('tbody tr input[type="checkbox"]').length >= 30);
          const tr = t ? [...t.querySelectorAll("tbody tr")][i] : null;
          const tds = tr ? [...tr.querySelectorAll("td")] : [];
          const c = tr ? [...tr.querySelectorAll('input[type="checkbox"]')][j] : null;
          return c ? { an: !!c.checked, eigen: !!(tds[2] && tds[2].querySelector("button.linkbtn")) } : null;
        }, { i: ziel.i, j: kasten.j });
        return m && !m.an && !m.eigen ? m : null;
      }, 45, 1000);
      zurueck = { ok: !!r.ok, lu: r.wert, gewartet_s: r.sekunden };
    }
    await schreibungenAbwarten(page, 45);

    const lu = {
      matrix_titel: vorher.titel,
      bereich: ziel.bereich, rolle_hinzugefuegt: kasten.rolle,
      vorher: { an: kasten.an, eigen: ziel.eigen },
      nachher: { an: posee.wert.an, eigen: posee.wert.eigen, rollen: zwischen && zwischen.kaesten.filter((k) => k.an).map((k) => k.rolle) },
      standard_zurueck: zurueck,
      wiederhergestellt: !!zurueck.ok,
      toasts: neu,
    };
    if (!zurueck.ok) {
      return { statut: "FAIL", lu,
        grund: `la surcharge a bien ete ecrite et relue, MAIS LA LIGNE N EST PAS REVENUE AU STANDARD : ${zurueck.grund || "la case reste cochee ou le bouton « Standard » est reste"}. LE DOMAINE « ${ziel.bereich} » PORTE DESORMAIS UNE LISTE EXPLICITE QUI REMPLACE LA REGLE DU WORTLAUT, avec « ${kasten.rolle} » ajoute : tout geste de refus de droit joue ensuite sur ce domaine mesurera une matrice truquee. Le pupitre doit cliquer « Standard » sur la ligne « ${ziel.bereich} » (Stammdaten › SCHREIBRECHTE).` };
    }
    return { statut: "PASS", lu };
  },

  // ==========================================================
  //  S50 · Material-QR › Administrator-Werkzeuge (Storno, Suppression, Audit)
  //
  //  La fiche : onglet « 🕓 Journal » → panneau « Administrator-Werkzeuge »
  //  VISIBLE SI istAdmin(drole) — vrai pour master ET chefin depuis la
  //  correction du 21.08 (n°304) — puis « ↩ Storno » sur une ligne, OU « 🗑 »
  //  pour l effacer.
  //
  //  ON JOUE LE STORNO, PAS LA SUPPRESSION. Le « 🗑 » efface une ligne du
  //  journal sans retour, et le bouton rouge du panneau remet tout le tableau
  //  de bord Material a zero : ni l un ni l autre ne se defait. Le Storno, si
  //  — « ↺ Storno aufheben » vit deux boutons plus loin.
  //
  //  LA LIGNE NE S ADRESSE PLUS PAR SON RANG. `material/repository.js`
  //  l.955-958 n ecrit pas seulement `storniert: true` : il AJOUTE un
  //  mouvement de retour horodate `new Date()`, et `MaterialVerfolgung.jsx`
  //  l.343 trie le journal du plus recent au plus ancien. La ligne neuve se
  //  pose EN TETE et tous les index glissent de +1 : `tbody tr[i]` designait
  //  alors la VOISINE. Ou bien la sonde attendait 60 s pour rien en laissant
  //  une Ausgabe du monde stornee sans retour, ou bien la voisine portait deja
  //  `.mv-storno` — la campagne en a — et le « ↺ » levait le Storno de CETTE
  //  voisine, un Storno du monde que personne n avait le droit de defaire.
  //  La ligne se retrouve donc par une SIGNATURE de son contenu, unique, et le
  //  statut depend de la levee du Storno.
  // ==========================================================
  "chefin-material-admin": async (page, o) => {
    const nav = await zuAnsicht(page, o, "PLANUNG", "Material-QR", "matverfolgung");
    if (!nav.ok) return { statut: "BLOCKED", lu: { aktiv: nav.aktiv }, grund: nav.grund };

    // L onglet Journal : son pictogramme 🕓 ne se traduit pas.
    const reiter = await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const bs = [...document.querySelectorAll(".plan-toolbar .seg2 button")];
      const b = bs.find((x) => n(x.innerText).startsWith("🕓"));
      if (!b) return { ok: false, reiter: bs.map((x) => n(x.innerText)) };
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
      return { ok: true, label: n(b.innerText), reiter: bs.map((x) => n(x.innerText)) };
    });
    if (!reiter.ok) {
      return { statut: "BLOCKED", lu: reiter, grund: `l ecran Material-QR n offre aucun onglet « 🕓 Journal » — onglets lus : ${(reiter.reiter || []).join(" · ")}` };
    }
    await warten(1800);

    // La SIGNATURE d une ligne : ce que le Storno NE change pas. Il ajoute le
    // jeton `.mv-storno` dans la cellule Aktion — on ne met donc pas le texte
    // de l Aktion dans la signature, seulement son pictogramme de tete.
    const lesen = () => page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const t = document.querySelector("table.tbl.mv-journal");
      const panneau = [...document.querySelectorAll(".mat-admin-danger")];
      const audit = [...document.querySelectorAll("details.hint")].find((d) => /\(\d+\)/.test(n((d.querySelector("summary") || {}).innerText || "")));
      return {
        werkzeuge: panneau.length ? n(panneau[0].innerText).slice(0, 300) : null,
        audit_summary: audit ? n(audit.querySelector("summary").innerText) : null,
        audit_offen: audit ? !!audit.open : null,
        zeilen: t ? [...t.querySelectorAll("tbody tr")].map((tr, i) => {
          const tds = [...tr.querySelectorAll("td")];
          const akt = tds[tds.length - 1];
          const feld = (k) => n((tds[k] || {}).innerText || "");
          const aktion = feld(1);
          return {
            i,
            klassen: [...tr.classList].join(" "),
            storniert: tr.classList.contains("storniert") || !!tr.querySelector(".mv-storno"),
            fehlgeschlagen: tr.classList.contains("fehlgeschlagen"),
            wann: feld(0), aktion,
            piktogramm: aktion.slice(0, 1),
            material: feld(2), menge: feld(3), baustelle: feld(4), empfaenger: feld(5),
            sig: [feld(0), aktion.slice(0, 1), feld(2), feld(3), feld(4), feld(5)].join(" ⟂ "),
            knoepfe: akt ? [...akt.querySelectorAll("button.linkbtn")].filter((b) => !b.disabled).map((b) => n(b.innerText)) : [],
          };
        }) : null,
      };
    });

    const vorher = await lesen();
    if (!vorher.werkzeuge) {
      return { statut: "BLOCKED", lu: { sektionen: await sektionsTitel(page), journal_zeilen: vorher.zeilen ? vorher.zeilen.length : 0 },
        grund: "le panneau « 🔐 Administrator-Werkzeuge » (.mat-admin-danger) n est pas rendu sous ce profil : istAdmin(drole) vaut faux pour la Geschäftsführung, ce que le n°304 avait justement corrige" };
    }
    if (!vorher.zeilen || !vorher.zeilen.length) {
      return { statut: "BLOCKED", lu: vorher, grund: "le Journal des mouvements de materiel est vide (aucune ligne de table.tbl.mv-journal) : il n y a rien a stornier" };
    }

    // Une Ausgabe (➡) encore vive, qui offre le Storno (↩), ET dont la
    // signature est UNIQUE : deux lignes jumelles ne se distinguent plus une
    // fois le Journal redecale par le mouvement de retour.
    const kandidaten = vorher.zeilen.filter((z) => !z.storniert && !z.fehlgeschlagen
      && z.aktion.startsWith("➡") && z.knoepfe.some((k) => k.startsWith("↩"))
      && vorher.zeilen.filter((x) => x.sig === z.sig).length === 1);
    if (!kandidaten.length) {
      return { statut: "BLOCKED",
        lu: { werkzeuge: vorher.werkzeuge, zeilen: vorher.zeilen.slice(0, 12) },
        grund: `aucune ligne « ➡ Ausgabe » vive du Journal n offre le bouton « ↩ Storno » avec une signature unique (${vorher.zeilen.length} ligne(s) lues) : tout est deja storniert, fehlgeschlagen, rentre au Lager, ou porte une signature partagee par une ligne jumelle` };
    }

    /** Clic sur la ligne retrouvee par sa SIGNATURE, jamais par son rang. */
    const stornoKlick = (sig, prefixe) => page.evaluate(({ sig, prefixe }) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const t = document.querySelector("table.tbl.mv-journal");
      if (!t) return { ok: false, grund: "le Journal (table.tbl.mv-journal) a disparu de l ecran" };
      const trs = [...t.querySelectorAll("tbody tr")].filter((tr) => {
        const tds = [...tr.querySelectorAll("td")];
        const f = (k) => n((tds[k] || {}).innerText || "");
        return [f(0), f(1).slice(0, 1), f(2), f(3), f(4), f(5)].join(" ⟂ ") === sig;
      });
      if (!trs.length) return { ok: false, grund: `la ligne « ${sig} » a disparu du Journal` };
      if (trs.length > 1) return { ok: false, grund: `${trs.length} lignes du Journal portent la signature « ${sig} »` };
      const tds = [...trs[0].querySelectorAll("td")];
      const akt = tds[tds.length - 1];
      const b = akt ? [...akt.querySelectorAll("button.linkbtn")].find((x) => !x.disabled && n(x.innerText).startsWith(prefixe)) : null;
      if (!b) return { ok: false, grund: `la ligne ne porte aucun bouton actif commencant par « ${prefixe} »`, gesehen: akt ? [...akt.querySelectorAll("button")].map((x) => n(x.innerText)) : [] };
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
      return { ok: true, label: n(b.innerText) };
    }, { sig, prefixe });

    const zeileVon = (sig) => page.evaluate((sig) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const t = document.querySelector("table.tbl.mv-journal");
      const trs = t ? [...t.querySelectorAll("tbody tr")].filter((tr) => {
        const tds = [...tr.querySelectorAll("td")];
        const f = (k) => n((tds[k] || {}).innerText || "");
        return [f(0), f(1).slice(0, 1), f(2), f(3), f(4), f(5)].join(" ⟂ ") === sig;
      }) : [];
      if (trs.length !== 1) return null;
      return { klassen: [...trs[0].classList].join(" "), chip: !!trs[0].querySelector(".mv-storno") };
    }, sig);

    // Le bouton peut refuser AVANT la question (« Nichts mehr draußen ») : on
    // essaie les candidats l un apres l autre, jusqu a ce qu une boite s ouvre.
    let ziel = null; const refus = [];
    for (const k of kandidaten.slice(0, 5)) {
      const t0 = await toasts(page);
      const c = await stornoKlick(k.sig, "↩");
      if (!c.ok) { refus.push({ zeile: k.material, grund: c.grund }); continue; }
      if ((await aufFaktWarten(page, frageDa, 5, 300)).ok) { ziel = k; break; }
      refus.push({ zeile: k.material, toasts: await neuerToast(page, t0, 3) });
    }
    if (!ziel) {
      return { statut: "BLOCKED", lu: { werkzeuge: vorher.werkzeuge, versuche: refus },
        grund: `aucun des ${Math.min(5, kandidaten.length)} boutons « ↩ Storno » essayes n a ouvert sa question : la porte refuse avant (rien ne serait rendu au Lager)` };
    }

    const t0 = await toasts(page);
    const f = await frageJa(page, { eingabe: MOTIF("Storno zur Prüfung der Administrator-Werkzeuge — wird sofort wieder aufgehoben") });
    if (!f.ok) return { statut: "BLOCKED", lu: { ziel, frage: f.frage }, grund: `la question « Diese Ausgabe wirklich stornieren? » n a pas pu etre confirmee : ${f.grund}` };

    const storniert = await aufFaktWarten(page, async () => {
      const l = await zeileVon(ziel.sig);
      return l && l.chip ? l : null;
    }, 60, 1000);
    const neuStorno = await neuerToast(page, t0, 5);
    if (!storniert.ok) {
      const fehler = neuStorno.filter((t) => t.typ === "err").map((t) => t.text).join(" · ");
      return { statut: fehler ? "BLOCKED" : "FAIL",
        lu: { ziel, toasts: neuStorno, gewartet_s: storniert.sekunden, zeile_jetzt: await zeileVon(ziel.sig) },
        grund: fehler
          ? `la porte a refuse le Storno : ${fehler}`
          : `la ligne « ${ziel.material} · ${ziel.baustelle} » (${ziel.wann}) ne porte pas le jeton « storniert » (.mv-storno) apres ${storniert.sekunden} s` };
    }

    // On leve le Storno : le materiel repart sur la Baustelle, le monde revient.
    const t1 = await toasts(page);
    let aufheben = { ok: false, grund: "aucun bouton « ↺ » sur la ligne stornierte" };
    const cAuf = await stornoKlick(ziel.sig, "↺");
    if (cAuf.ok) {
      const fa = await frageJa(page, { eingabe: MOTIF("Storno aufgehoben — der Vorbefund wird unverändert wiederhergestellt") });
      if (fa.ok) {
        const r = await aufFaktWarten(page, async () => {
          const l = await zeileVon(ziel.sig);
          return l && !l.chip ? l : null;
        }, 60, 1000);
        aufheben = { ok: !!r.ok, lu: r.wert, gewartet_s: r.sekunden, toasts: await neuerToast(page, t1, 5) };
      } else aufheben = { ok: false, grund: fa.grund, frage: fa.frage };
    } else aufheben = { ok: false, grund: cAuf.grund };

    // L Audit des actions administratives — il n existe que pour l admin.
    const audit = await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const d = [...document.querySelectorAll("details.hint")].find((x) => /\(\d+\)/.test(n((x.querySelector("summary") || {}).innerText || "")));
      if (!d) return null;
      d.open = true;
      const s = d.querySelector("summary");
      if (s) s.scrollIntoView({ block: "center", behavior: "instant" });
      return { summary: n(s ? s.innerText : ""), zeilen: [...d.querySelectorAll(".fns")].map((x) => n(x.innerText)).slice(0, 8) };
    });

    const lu = {
      werkzeuge: vorher.werkzeuge,
      zeile: { material: ziel.material, menge: ziel.menge, baustelle: ziel.baustelle, empfaenger: ziel.empfaenger, wann: ziel.wann },
      nach_storno: storniert.wert,
      toasts_storno: neuStorno,
      storno_aufgehoben: aufheben,
      wiederhergestellt: !!aufheben.ok,
      audit,
      rest: "le mouvement de retour que le Storno a ajoute au Journal, et celui que sa levee y ajoute, restent : le Journal est en ajout seul (material/repository.js#ausgabeStornieren)",
      nicht_gespielt: "« 🗑 » (suppression d une ligne du Journal) et « Material-Dashboard zurücksetzen » : deux effacements sans retour, que ce lot s interdit — la fiche offre « ↩ Storno SUR UNE LIGNE, OU 🗑 »",
    };
    if (!aufheben.ok) {
      return { statut: "FAIL", lu,
        grund: `le Storno a bien ete pose et relu, MAIS IL N A PAS PU ETRE LEVE : ${aufheben.grund || "la ligne porte toujours le jeton storniert"}. L AUSGABE « ${ziel.material} · ${ziel.menge} · ${ziel.baustelle} · ${ziel.empfaenger} » DU ${ziel.wann} RESTE STORNEE : le materiel est compte au Lager alors qu il est sur la Baustelle. Le pupitre doit cliquer « ↺ Storno aufheben » sur cette ligne (Material-QR › 🕓 Journal).` };
    }
    return { statut: "PASS", lu };
  },

  // ==========================================================
  //  S50 · Bestätigungen › repondre stellvertretend
  //
  //  La fiche : ecran Bestätigungen (unbest) → carte du Mitarbeiter → reponse
  //  tri-etat a sa place ; motif ET source requis sur le chemin
  //  « stellvertretend » (tauschAntwortFehler, App.jsx l.2277-2294).
  //
  //  CE QUE L ECRAN FAIT VRAIMENT. « Rückmeldung erfassen » n applique RIEN au
  //  plan : elle depose la reponse dans la file « WHATSAPP-RÜCKMELDUNGEN —
  //  VALIDIERUNG EINSATZLEITUNG », qui attend le visa de l Einsatzleitung.
  //  C est donc LA que le fait se relit : une carte `.ub-rk` de plus.
  //
  //  LA SCHICHT SE CHOISIT PAR SON ETAT, PAS PAR SON RANG. `UnbestaetigtBoard`
  //  l.430 rend une ligne `.ub-erf-s` pour CHAQUE Schicht de la semaine de
  //  l homme (`alleVon(z.name)`), confirmee ou non : prendre `mini[0]` posait
  //  une Rückmeldung sur une Schicht arbitraire, et c est un AUTRE lot qui
  //  viserait cette carte-la. Les Schichten REELLEMENT en attente sont
  //  nommees, une par ligne « • », dans le texte pre-rempli du lien WhatsApp
  //  de la carte (`erinnerText`, l.164-166 : `[...offen, ...pendeln,
  //  ...geaendert]`) — le meme `schichtLabel` des deux cotes, et rien a
  //  traduire. On croise, et sans croisement on rend BLOCKED.
  //
  //  ON NE POSE QU UNE REPONSE POSITIVE : un refus stellvertretend retirerait
  //  un homme d une Schicht que le sol du monde lui donne (§7.10).
  // ==========================================================
  "chefin-bestaetigung-stellvertretend": async (page, o) => {
    const nav = await zuAnsicht(page, o, "KOMMUNIKATION", "Bestätigungen", "unbest");
    if (!nav.ok) return { statut: "BLOCKED", lu: { aktiv: nav.aktiv }, grund: nav.grund };

    const lesen = () => page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      return {
        refus: (() => { const h = [...document.querySelectorAll(".ub .hint")].find((x) => n(x.innerText).startsWith("⛔")); return h ? n(h.innerText) : null; })(),
        zeilen: [...document.querySelectorAll(".ub-row")].map((el, i) => {
          // Les Schichten encore EN ATTENTE, telles que la carte les nomme
          // elle-meme dans le texte pre-rempli de son lien WhatsApp.
          const wa = el.querySelector("a.btn-wa");
          let offene = [];
          try {
            const h = wa ? String(wa.getAttribute("href") || "") : "";
            const q = h.includes("?") ? h.slice(h.indexOf("?") + 1) : "";
            const txt = decodeURIComponent((new URLSearchParams(q).get("text") || "").replace(/\+/g, " "));
            offene = txt.split("\n").map((l) => n(l)).filter((l) => l.startsWith("•")).map((l) => n(l.slice(1)));
          } catch { offene = []; }
          return {
            i,
            name: n((el.querySelector(".ub-name b") || {}).innerText || ""),
            kopf: n((el.querySelector(".ub-name") || {}).innerText || ""),
            chips: [...el.querySelectorAll(".ub-name .ub-chip")].map((x) => n(x.innerText)),
            meta: n((el.querySelector(".ub-meta") || {}).innerText || "").slice(0, 200),
            offene_schichten: offene,
            kannErfassen: !!(el.querySelector(".ub-btns button.btn-ghost.sm") && !el.querySelector(".ub-btns button.btn-ghost.sm").disabled),
          };
        }),
        rueckmeldungen: [...document.querySelectorAll(".ub-rk")].map((el) => n(el.innerText).slice(0, 220)),
        sektionen: [...document.querySelectorAll(".sec-t")].map((x) => n(x.innerText)).slice(0, 10),
      };
    });

    const vorher = await lesen();
    if (!vorher.zeilen.length) {
      return { statut: "BLOCKED", lu: vorher,
        grund: `l ecran Bestätigungen ne rend aucune carte de Mitarbeiter (.ub-row)${vorher.refus ? ` — l ecran dit : « ${vorher.refus} »` : " : tous les hommes planifies ont confirme leur semaine, il n y a personne a qui repondre stellvertretend"}` };
    }
    const ziel = vorher.zeilen.find((z) => z.kannErfassen && z.offene_schichten.length);
    if (!ziel) {
      const erfassbar = vorher.zeilen.filter((z) => z.kannErfassen);
      return { statut: "BLOCKED", lu: vorher,
        grund: !erfassbar.length
          ? `aucune des ${vorher.zeilen.length} cartes n offre « 💬 Rückmeldung erfassen » actif${vorher.refus ? ` — l ecran dit : « ${vorher.refus} »` : " : le domaine « bestaetigung » ne porte pas ce profil"}`
          : `les ${erfassbar.length} carte(s) ouvertes a la saisie ne NOMMENT aucune Schicht en attente (aucun lien WhatsApp, donc wartend = 0 : elles ne sont la que pour un refus deja recu). Poser une Rückmeldung sur une Schicht prise au rang armerait le visa d un autre lot sur une Schicht arbitraire : ce lot s y refuse.` };
    }

    const ouvre = await page.evaluate((i) => {
      const el = [...document.querySelectorAll(".ub-row")][i];
      const b = el ? el.querySelector(".ub-btns button.btn-ghost.sm") : null;
      if (!b || b.disabled) return false;
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
      return true;
    }, ziel.i);
    if (!ouvre) return { statut: "BLOCKED", lu: { ziel }, grund: "le bouton « 💬 Rückmeldung erfassen » a disparu entre la lecture et le clic" };

    const panneau = await aufFaktWarten(page, (p) => p.evaluate((i) => {
      const el = [...document.querySelectorAll(".ub-row")][i];
      return !!(el && el.querySelector(".ub-erf"));
    }, ziel.i), 15, 400);
    if (!panneau.ok) {
      return { statut: "FAIL", lu: { ziel, schirm: await schirmText(page, 800) },
        grund: `le panneau de saisie (.ub-erf) ne s ouvre pas sur la carte de ${ziel.name}` };
    }

    // Source et motif : les deux que la porte exige sur le chemin stellvertretend.
    const grund = MOTIF("stellvertretend erfasst, Rückmeldung des Mitarbeiters");
    const felder = await page.evaluate(({ i, g }) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const el = [...document.querySelectorAll(".ub-row")][i];
      const erf = el ? el.querySelector(".ub-erf") : null;
      if (!erf) return { ok: false, grund: "panneau .ub-erf absent" };
      const sel = erf.querySelector("select.inp");
      const ta = erf.querySelector("textarea.inp");
      if (!ta) return { ok: false, grund: "le champ de motif (textarea) est absent du panneau" };
      const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set;
      ta.focus(); setter.call(ta, String(g));
      ta.dispatchEvent(new Event("input", { bubbles: true }));
      ta.dispatchEvent(new Event("change", { bubbles: true }));
      return { ok: true, quelle: sel ? n(sel.options[sel.selectedIndex] ? sel.options[sel.selectedIndex].text : "") : null,
        quellen: sel ? [...sel.options].map((x) => n(x.text)) : [] };
    }, { i: ziel.i, g: grund });
    if (!felder.ok) return { statut: "FAIL", lu: { ziel, panneau: await schirmText(page, 600) }, grund: felder.grund };
    await warten(400);

    // LA SCHICHT NOMMEE PAR LA CARTE, et elle seule. Effet le plus etroit :
    // une seule Schicht, celle que l homme doit encore confirmer.
    const t0 = await toasts(page);
    const clic = await page.evaluate(({ i, offene }) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const el = [...document.querySelectorAll(".ub-row")][i];
      const erf = el ? el.querySelector(".ub-erf") : null;
      if (!erf) return { ok: false, grund: "panneau .ub-erf absent" };
      const reihen = [...erf.querySelectorAll(".ub-erf-s")].map((r) => ({
        r, text: n((r.querySelector("span") || {}).innerText || ""),
        knopf: r.querySelector("button.bst-ok.mini"),
      }));
      // Le libelle de la ligne est `schichtLabel(e)`, eventuellement suivi de
      // « · vorbei » — la MEME fonction que le texte de la relance.
      const treffer = reihen.filter((x) => offene.some((o) => x.text === o || x.text.startsWith(o + " ·")));
      const gut = treffer.find((x) => x.knopf && !x.knopf.disabled);
      if (!gut) {
        return { ok: false,
          grund: treffer.length
            ? `les ${treffer.length} Schicht(en) que la carte annonce en attente ont leur bouton « ✓ » eteint (le motif manque, ou la saisie est en cours)`
            : "aucune ligne .ub-erf-s du panneau ne correspond a une Schicht que la carte annonce en attente",
          gelesen: reihen.map((x) => x.text), erwartet: offene };
      }
      gut.knopf.scrollIntoView({ block: "center", behavior: "instant" }); gut.knopf.click();
      return { ok: true, umfang: "schicht", schicht: gut.text, label: n(gut.knopf.innerText),
        gelesen: reihen.map((x) => x.text) };
    }, { i: ziel.i, offene: ziel.offene_schichten });
    if (!clic.ok) {
      return { statut: "BLOCKED", lu: { ziel, panneau: clic.gelesen, erwartet: clic.erwartet }, grund: clic.grund };
    }

    // Le FAIT, ce n est pas le clic : c est la carte de plus dans la file de
    // validation. On attend qu elle paraisse, et qu elle soit NOUVELLE.
    const deja = vorher.rueckmeldungen.length;
    const eingetragen = await aufFaktWarten(page, async (p) => {
      const jetzt = await p.evaluate(() => [...document.querySelectorAll(".ub-rk")]
        .map((el) => String(el.innerText || "").replace(/\s+/g, " ").trim().slice(0, 220)));
      const neuf = jetzt.filter((t) => !vorher.rueckmeldungen.includes(t));
      return jetzt.length > deja && neuf.length ? neuf : null;
    }, 60, 1000);
    const neu = await neuerToast(page, t0, 5);
    const nach = await lesen();

    const lu = {
      mitarbeiter: ziel.name, karte: ziel.kopf, chips: ziel.chips, meta: ziel.meta,
      offene_schichten: ziel.offene_schichten,
      quelle: felder.quelle, quellen: felder.quellen, motif: grund,
      umfang: clic.umfang, schicht: clic.schicht, knopf: clic.label, panneau: clic.gelesen,
      rueckmeldungen_vorher: deja, rueckmeldungen_nachher: nach.rueckmeldungen.length,
      neue_rueckmeldung: eingetragen.ok ? eingetragen.wert : null,
      toasts: neu, gewartet_s: eingetragen.sekunden,
      rest: `la Rückmeldung reste EN ATTENTE du visa de l Einsatzleitung (section « VALIDIERUNG EINSATZLEITUNG »). Ce visa est le geste d un AUTRE profil et ce lot ne le pose pas : la carte laissee dans la file est « ${ziel.name} · ${clic.schicht} », positive. Le lot einsatzleiter du meme lauf peut la viser — c est la seule ecriture que ce geste arme sans la faire.`,
    };
    if (!eingetragen.ok) {
      const fehler = neu.filter((t) => t.typ === "err").map((t) => t.text).join(" · ");
      return { statut: fehler ? "BLOCKED" : "FAIL", lu,
        grund: fehler
          ? `la porte a refuse la reponse stellvertretend pour ${ziel.name} : ${fehler}`
          : `aucune carte nouvelle dans la file de validation (.ub-rk) apres ${eingetragen.sekunden} s — la reponse posee au nom de ${ziel.name} pour « ${clic.schicht} » ne se relit nulle part` };
    }
    return { statut: "PASS", lu };
  },
};
