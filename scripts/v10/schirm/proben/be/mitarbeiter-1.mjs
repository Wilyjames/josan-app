// ============================================================
//  BLOC BE · mitarbeiter · lot 1 — 10 fonction(s) du document.
//
//  Chaque cle de GESTE est une ANCRE du document d Abbildung. La fonction
//  joue cette fonction-la a l ecran, RELIT ce qu elle vient de poser, et
//  rend { statut, lu, grund } : PASS seulement quand l ecran redit le fait,
//  FAIL quand il le contredit, BLOCKED quand l ecran n offre pas le geste.
//
//   S11  mitarbeiter-schicht-bestaetigen  Plan › Schicht bestätigen / unsicher / ablehnen
//   S11  mitarbeiter-ganze-woche  Plan › Ganze Woche bestätigen
//   S11  mitarbeiter-ist-zeit  Plan › Ist-Zeit erfassen (et sa correction après clôture)
//   S12  mitarbeiter-ln  Plan › Leistungsnachweis hochladen / digital erfasst / entfernen
//   S12  mitarbeiter-anwesenheit  Plan › Anwesenheit melden (unterwegs / vor Ort / Feierabend)
//   S12  mitarbeiter-sakra-team  Plan › Team melden (Sakra)
//   S12  mitarbeiter-problem-melden  Plan › Problem auf dieser Baustelle melden
//   S13  mitarbeiter-kann-nicht  Plan › « Kann nicht — Einsatzleitung informieren » (Absage)
//   S13  mitarbeiter-psa  Plan › PSA & Kleidung — case « vollständig »
//   S13  mitarbeiter-notfall  Plan › Notfall (112, GF anrufen, Standort senden)
// ============================================================
//  CE QUE LE CODE DIT, LU DANS src/legacy/App.jsx (jamais devine). Le
//  document d Abbildung date du 05.09 et ses numeros de ligne ont bouge ;
//  les CLASSES, elles, n ont pas bouge, et ce sont elles qu on vise.
//
//   . La coquille du Mitarbeiter est `.maapp` avec `nav.tabbar` (six
//     onglets : Plan, Stunden, Chat, Material, Anträge, Profil). Pas de
//     barre laterale : ni naviZu ni assurerAdministrator n ont de sens ici.
//     L onglet Plan est le PREMIER bouton de la barre, et il est actif au
//     chargement (useState("plan")).
//   . La semaine se choisit par `.wp select` (une option par semaine, la
//     valeur est l index). La colonne du jour porte `.mday.today` ; chaque
//     Schicht y est une `.mcard` (`.mc-t b` = Baustelle, `.mc-time` =
//     horaire, `.tagfn` = fonction, `.mc-sakra`, `.mc-kollegen`).
//   . Le tri-etat est SchichtBestaetigung.jsx : pastille `.bst-pill`
//     (« ✓ · ✕ · ⏳ · ⚠ » en tete, le MOT qui suit est traduit),
//     `.bst-row button.bst-ok` (✓), `.bst-row button.bst-nein` (✕, qui
//     n est qu une BASCULE), et, une fois la bascule ouverte, `.bst-form`
//     avec son `textarea`, `button.bst-nein.solid` (le vrai refus, ferme
//     tant que le motif est vide : c est le Pflicht) et `button.bst-later`
//     (⏳ unsicher). Le motif relu vit dans `.bst-grund`.
//   . « Ganze Woche » a DEUX portes qui appellent le meme `wocheOk()` :
//     le bandeau `.bst-woche` (GanzeWocheLeiste, qui ne parait qu a partir
//     de DEUX Schichten dues : `sammel = anzahl >= 2`) et le bouton
//     `.cbar button.cbtn` (« Wochenplan bestätigen (N) »), qui parait des
//     UNE Schicht due. C est ce dernier que la fiche nomme dans ses Etapes,
//     et son libelle porte N entre parentheses : le NOMBRE de Schichten que
//     le geste va signer (`best.faellige.length`, App.jsx:14524).
//   . `.cok` (« ✓ Plan bestätigt ») n est PAS l effet de ce geste. La barre
//     ne le rend que sous `best.alleGruen` (App.jsx:14522), c est-a-dire
//     quand TOUTE la semaine est verte (legacyProjektion : chaque Schicht
//     comptante « bestaetigt »). La porte, elle, ne signe que les `faellige`
//     (offen/pendeln, non retroactives). Une seule Schicht abgelehnt,
//     geaendert, ou offen et deja passee, et `.cok` ne parait JAMAIS alors
//     que la porte a parfaitement travaille. L effet du geste se mesure donc
//     sur les pastilles des Schichten dues ; `.cok` est une mesure seconde.
//   . La carte porte DEUX lignes `.mc-ln` : le Leistungsnachweis (« 📄 »)
//     et l Ist-Zeit (« 🕒 »). On les separe par leur pictogramme, jamais
//     par leur rang, car la ligne LN disparait quand un autre homme est
//     Sakra, et la ligne Ist quand la Schicht ne compte pas encore.
//   . La ligne Ist n existe que si `dd <= now && e.wirk.zaehlt` : tant que
//     la Schicht n est pas CONFIRMEE, `wirk.zaehlt` est faux (porte de
//     confirmation, woche.js:440) et la ligne n est pas rendue. La
//     precondition de « Ist-Zeit erfassen » est donc une Bestätigung, et
//     elle se fabrique a l ecran (contrat du lot) — SAUF si la Schicht porte
//     un refus : voir ci-dessous, on ne traverse pas une pastille « ✕ ».
//   . `saveIst` n ecrit QUE si la saisie est un fait neuf : `istMeldung`
//     (durchfuehrung/differenz.js:118) rend `neu:false` quand von ET bis
//     sont deja ceux du magasin. Reposer les heures deja declarees ne fait
//     ni `setIst`, ni `logEreignis`, ni cloche — seul le toast part. Une
//     ligne qui porte deja une Ist ne peut donc rien prouver : ce geste s y
//     arrete (BLOCKED) au lieu de relire ce qui etait deja la.
//   . Presence : `.mc-actions .anw-btns button.anw`, trois boutons dans
//     l ordre unterwegs / vorort / feierabend, marques par la classe `on`.
//     Ils n existent QUE le jour meme (isToday).
//   . Sakra : `.mc-team-meldung` avec une `.mc-team-row` par coequipier,
//     visible seulement si isToday ET que l homme est le Sakra de CE
//     Kasten (fonction 150 SA ou 175 SA W, lohn.js#isSakraFn) ET que le
//     Kasten porte au moins un autre homme.
//   . Problem et Absage sont deux `button.btn-problem` de la meme carte,
//     dans cet ordre : le premier ouvre un modal libre (`.modal-bg` avec
//     `textarea.inp.ta` et « Jetzt melden »), le second ouvre la boite de
//     la maison (`.frage-box`) avec motif Pflicht.
//   . PSA : `.mc-acc button.acc` (le premier des deux volets) puis
//     `.mc-acc label.chk input[type=checkbox]`. La coche est persistee
//     (`spiegelSchreiben("state:psaq")`), donc elle se relit apres un
//     rechargement : c est la preuve qu on prend.
//   . Notfall : `.notfall` en bas du Plan, avec `a[href="tel:112"]`, le
//     lien du chefTel et `button.btn-ghost` (« 📍 Meinen Standort senden »).
//
//  CE QUE CETTE RECETTE NE FAIT JAMAIS (ordre du 13.09 : « ne pas effacer
//  les donnees de test »). Elle ne defait, n ecrase et ne supprime aucun
//  objet TROUVE dans le monde VT2609 ; elle ne defait que ce qu elle a
//  fabrique elle-meme, sous sa propre marque. Trois regles concretes :
//   . elle ne traverse pas une pastille « ✕ » pour se fabriquer une
//     precondition. SchichtBestaetigung.jsx:119 ne rend la bascule du refus
//     que si `st !== "abgelehnt"` : depuis un refus, le seul chemin passe
//     par « ✓ Bestätigen », qui efface le motif (seul texte que `.bst-grund`
//     montre et sur lequel la Disposition cherche un remplacant), previent
//     l Einsatzleitung et fait bouger les « bestätigte Minuten » de la paie.
//   . elle ne retire aucun Leistungsnachweis qu elle n a pas depose, et ne
//     recouvre aucun LN refuse par le LN-Management : `entfernen` efface le
//     fichier « endgültig », et `upLn` ayant ecrit le MEME fileId sur tous
//     les jours de la periode, une seule suppression les vide tous.
//   . elle ne recouvre aucune Ist-Zeit deja declaree.
//  Quand la precondition ne peut pas se fabriquer sans toucher au monde, le
//  geste rend BLOCKED en NOMMANT ce qui manque. Un BLOCKED honnete vaut
//  mieux qu un vert paye par une donnee detruite.
//
//  LA LANGUE N EST PAS TOUJOURS L ALLEMAND. Chaque compte mNN porte sa
//  langue (datensatz.json) et tt() traduit chaque mot. Cette recette ne
//  cherche donc AUCUN libelle : elle vise des classes, des rangs et des
//  pictogrammes (litteraux dans le JSX, jamais passes a tt()).
//
//  L HORLOGE. Le lauf BE se joue au 2026-10-07 a 10:00 (Berlin). Ce jour
//  la, le Drehbuch pose une Schicht d Ausgleich pour M01 a M14 (M01 :
//  VT2609-B05 Darmstadt, 100 SI, 08:00-12:58) et AUCUN geste « ma-tag »
//  n a ete joue : la Schicht du jour est donc encore ouverte, et elle
//  finit a 12:58, donc apres l heure du lauf — `selbstAntwortErlaubt` dit
//  oui. Cette recette ne deplace jamais l horloge : tous ses gestes
//  tiennent dans la meme heure.
// ============================================================
import { writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { warten, schreibungenAbwarten } from "../_vt2609-kampagne.mjs";

const NORM = (s) => String(s || "").replace(/\s+/g, " ").trim();

/** Le pictogramme de tete d une pastille de Bestätigung. LABEL (App.jsx:32,
 *  SchichtBestaetigung.jsx) : bestaetigt « ✓ », abgelehnt « ✕ », pendeln
 *  « ⏳ », geaendert « ⚠ », offen « · ». Le MOT qui suit est traduit, le
 *  pictogramme jamais : c est lui, et lui seul, qui dit le statut. */
const PILLE = { bestaetigt: "✓", abgelehnt: "✕", pendeln: "⏳", geaendert: "⚠", offen: "·" };
const pilleIst = (texte, zustand) => NORM(texte).startsWith(PILLE[zustand] || "###");

/** Un PNG 1x1 ecrit dans le dossier temporaire du systeme, jamais un fichier
 *  du depot, jamais un secret (contrat §4.3). Meme geste que rz-ma-tankbeleg. */
const PNG_1PX = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=", "base64");
function pngSchreiben(nom) {
  const p = join(tmpdir(), `vt2609-be-${nom}-${Date.now()}.png`);
  writeFileSync(p, PNG_1PX);
  return p;
}

/** Un marqueur unique par lancement : sans lui, un rejeu relit le message du
 *  tour precedent et se croit vert (11e forme du faux vert, REZEPTE §7.17). */
const marke = (quoi) => `BE-${quoi}-${Date.now().toString(36).toUpperCase()}`;

// ------------------------------------------------------------
//  ATTEINDRE L ECRAN
// ------------------------------------------------------------

/** Le plan est-il rendu ? Une lecture faite pendant le chargement rend
 *  « carte introuvable » sur un plan parfaitement rempli une seconde plus
 *  tard (lecon du 13.09, rz-ma-schicht). On attend le FAIT. */
async function planAbwarten(page, sekunden = 30) {
  for (let i = 0; i < sekunden * 2; i++) {
    let pret = false;
    try { pret = await page.evaluate(() => document.querySelectorAll(".mday").length > 0 || !!document.querySelector(".maapp")); } catch { pret = false; }
    if (pret) return true;
    await warten(500);
  }
  return false;
}

/** Le modal d accueil du premier login (`.fl-skip`) : un vrai Mitarbeiter le
 *  fermerait avant de toucher son ecran. Une seule fois, sans rien saisir. */
const erstLoginSchliessen = (page) => page.evaluate(() => {
  const b = document.querySelector(".fl-skip");
  if (!b) return { da: false };
  b.click();
  return { da: true };
});

/** L onglet Plan : le PREMIER bouton de `nav.tabbar` (son libelle est
 *  traduit, son rang non). */
const aufPlan = (page) => page.evaluate(() => {
  const b = document.querySelectorAll("nav.tabbar button")[0];
  if (!b) return { ok: false, grund: "aucune barre d onglets (nav.tabbar) : ce n est pas la coquille du Mitarbeiter" };
  if (!b.classList.contains("on")) b.click();
  return { ok: true };
});

/** La colonne du jour. Si la semaine affichee ne la porte pas, on parcourt
 *  le selecteur de semaines (`.wp select`) jusqu a la trouver : le plan
 *  s ouvre sur la semaine courante, mais un rechargement ou une autre
 *  recette ont pu le laisser ailleurs. */
async function heuteSpalteSichern(page, sekunden = 30) {
  if (!(await planAbwarten(page, sekunden))) return { ok: false, grund: "aucune colonne de jour (.mday) et aucune coquille .maapp apres 30 s" };
  const da = () => page.evaluate(() => !!document.querySelector(".mday.today"));
  if (await da()) return { ok: true, wo: "semaine deja affichee" };
  const anzahl = await page.evaluate(() => document.querySelectorAll(".wp select option").length);
  for (let i = 0; i < anzahl; i++) {
    const gesetzt = await page.evaluate((k) => {
      const s = document.querySelector(".wp select");
      if (!s) return false;
      const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set;
      setter.call(s, String(k));
      s.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    }, i);
    if (!gesetzt) break;
    await warten(900);
    if (await da()) return { ok: true, wo: `semaine n° ${i} du selecteur` };
  }
  const wochen = await page.evaluate(() => [...document.querySelectorAll(".wp select option")].map((o) => (o.textContent || "").trim()));
  return { ok: false, grund: `aucune des ${anzahl} semaine(s) du selecteur ne porte la colonne du jour (.mday.today) : l horloge de la page et le plan ne se rencontrent pas`, wochen };
}

/** Le prealable de CHAQUE geste : la coquille, l onglet Plan, la colonne du
 *  jour. Idempotent et bon marche, il se rejoue apres chaque rechargement. */
async function vorbereiten(page) {
  const erst = await erstLoginSchliessen(page).catch(() => ({ da: false }));
  if (erst && erst.da) await warten(1200);
  const plan = await aufPlan(page);
  if (!plan.ok) return plan;
  await warten(400);
  return heuteSpalteSichern(page);
}

// ------------------------------------------------------------
//  LIRE ET AGIR DANS LA CARTE DU JOUR
// ------------------------------------------------------------

/** Tout ce que la carte du jour montre, en un seul releve. C est cette
 *  lecture qui sert de `lu` : elle dit l ecran, pas le clic. */
const karteLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const txt = (el) => (el ? n(el.innerText || el.textContent) : null);
  const kopf = {
    cbar: txt(document.querySelector(".cbar")),
    cok: txt(document.querySelector(".cbar .cok")),
    cbtn: (() => { const b = document.querySelector(".cbar button.cbtn"); return b ? { text: n(b.innerText), aus: !!b.disabled } : null; })(),
    woche_leiste: txt(document.querySelector(".bst-woche")),
    notfall: txt(document.querySelector(".notfall")),
    toasts: [...document.querySelectorAll(".toasts .toast")].map((t) => n(t.innerText)).slice(0, 4),
  };
  const sp = document.querySelector(".mday.today");
  if (!sp) return { gefunden: false, grund: "aucune colonne « .mday.today » a l ecran", spalten: [...document.querySelectorAll(".mday .mday-date b")].map((b) => n(b.textContent)), ...kopf };
  const karten = [...sp.querySelectorAll(".mcard")];
  if (!karten.length) return { gefunden: false, grund: "la colonne du jour ne porte aucune carte de Schicht (.mcard)", tag: txt(sp.querySelector(".mday-h")), ...kopf };
  const k = karten[0];
  const zeilen = [...k.querySelectorAll(".mc-ln")];
  const lnZeile = zeilen.find((z) => /📄/.test(z.innerText || "")) || null;
  const istZeile = zeilen.find((z) => /🕒/.test(z.innerText || "")) || null;
  const chip = (z) => { const c = z && z.querySelector(".wchip"); return c ? { text: n(c.textContent), klassen: String(c.className || "") } : null; };
  return {
    gefunden: true,
    tag: txt(sp.querySelector(".mday-h")),
    karten_heute: karten.length,
    baustelle: txt(k.querySelector(".mc-t b")),
    uhrzeit: txt(k.querySelector(".mc-time")),
    funktion: txt(k.querySelector(".tagfn")),
    sakra: txt(k.querySelector(".mc-sakra")),
    kollegen: txt(k.querySelector(".mc-kollegen")),
    bst_pille: txt(k.querySelector(".bst-pill")),
    bst_grund: txt(k.querySelector(".bst-grund")),
    bst_knoepfe: [...k.querySelectorAll(".bst-row button")].map((b) => ({ text: n(b.innerText), aus: !!b.disabled, klassen: String(b.className || "") })),
    bst_form: (() => {
      const f = k.querySelector(".bst-form");
      if (!f) return null;
      const solid = f.querySelector("button.bst-nein.solid");
      const ta = f.querySelector("textarea");
      return { solid_zu: !!(solid && solid.disabled), hinweis: txt(f.querySelector(".bst-hint")), text: ta ? ta.value : null, later: !!f.querySelector("button.bst-later") };
    })(),
    anw: [...k.querySelectorAll(".mc-actions .anw-btns button.anw")].map((b) => ({ text: n(b.innerText), on: b.classList.contains("on"), aus: !!b.disabled })),
    team_meldung: !!k.querySelector(".mc-team-meldung"),
    team_zeilen: [...k.querySelectorAll(".mc-team-row")].map((r) => ({
      wer: n((r.querySelector("span") || {}).innerText),
      knoepfe: [...r.querySelectorAll("button.anw")].map((b) => ({ text: n(b.innerText), on: b.classList.contains("on") })),
    })),
    ln: lnZeile ? { text: n(lnZeile.innerText), chip: chip(lnZeile), knoepfe: [...lnZeile.querySelectorAll("button")].map((b) => n(b.innerText)) } : null,
    ist: istZeile ? { text: n(istZeile.innerText), chip: chip(istZeile), felder: istZeile.querySelectorAll("input.w-zeit").length, knoepfe: [...istZeile.querySelectorAll("button")].map((b) => n(b.innerText)) } : null,
    problem_knoepfe: [...k.querySelectorAll("button.btn-problem")].map((b) => ({ text: n(b.innerText), aus: !!b.disabled })),
    psa: (() => {
      const acc = [...k.querySelectorAll(".mc-acc button.acc")];
      const box = k.querySelector(".mc-acc label.chk input[type=checkbox]");
      return { volets: acc.map((b) => ({ text: n(b.innerText), offen: b.classList.contains("open") })), haken: box ? { da: true, an: !!box.checked, aus: !!box.disabled, label: n((box.closest("label") || {}).innerText) } : { da: false } };
    })(),
    ...kopf,
  };
});

/** Le clic sur un element PRECIS de la carte du jour. On vise la feuille par
 *  son selecteur (jamais un texte, jamais un emballage), on refuse un bouton
 *  ferme, et on MESURE ou le clic tombe : un element hors ecran ou couvert
 *  reste « clique » sans effet (7e forme du faux vert). */
const karteKlick = (page, sel, nth = 0) => page.evaluate(({ sel, nth }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const k = document.querySelector(".mday.today .mcard");
  if (!k) return { ok: false, grund: "aucune carte de Schicht dans la colonne du jour (.mday.today .mcard)" };
  const els = [...k.querySelectorAll(sel)];
  const el = els[nth];
  if (!el) return { ok: false, grund: `aucun « ${sel} » de rang ${nth} dans la carte du jour (${els.length} trouve(s) : ${els.map((x) => n(x.innerText)).join(" | ") || "aucun"})` };
  if (el.disabled || el.getAttribute("aria-disabled") === "true") return { ok: false, grund: `« ${sel} » de rang ${nth} est desactive (« ${n(el.innerText)} »)` };
  el.scrollIntoView({ block: "center" });
  const r = el.getBoundingClientRect();
  if (!(r.width > 0 && r.height > 0)) return { ok: false, grund: `« ${sel} » n a aucune surface a l ecran (l=${Math.round(r.width)} h=${Math.round(r.height)})` };
  const oben = document.elementFromPoint(Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2));
  const getroffen = !!oben && (oben === el || el.contains(oben) || oben.contains(el));
  el.click();
  return { ok: true, text: n(el.innerText).slice(0, 60), getroffen, deckel: getroffen ? null : n(oben && oben.className) };
}, { sel, nth });

/** Le clic hors de la carte (barre du bas, Notfall, boite de la maison). */
const seiteKlick = (page, sel, nth = 0) => page.evaluate(({ sel, nth }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const els = [...document.querySelectorAll(sel)];
  const el = els[nth];
  if (!el) return { ok: false, grund: `aucun « ${sel} » de rang ${nth} a l ecran` };
  if (el.disabled || el.getAttribute("aria-disabled") === "true") return { ok: false, grund: `« ${sel} » est desactive (« ${n(el.innerText)} »)` };
  el.scrollIntoView({ block: "center" });
  const r = el.getBoundingClientRect();
  if (!(r.width > 0 && r.height > 0)) return { ok: false, grund: `« ${sel} » n a aucune surface a l ecran` };
  el.click();
  return { ok: true, text: n(el.innerText).slice(0, 60) };
}, { sel, nth });

/** Les memes clics, PATIENTS. Le tri-etat grise ses boutons le temps d une
 *  reponse (`bstBusy`), et un volet qui vient de s ouvrir rend son bouton un
 *  instant apres son titre : un clic unique tombe dans ce creux et rend
 *  « absent ou desactive » sur un ecran parfaitement sain (lecon du 11.09,
 *  klickGeduldig). La patience ne force rien : un bouton ferme reste ferme,
 *  et le dernier refus garde son motif. */
async function geduldig(fn, sekunden = 6, pas = 500) {
  const fin = Date.now() + sekunden * 1000;
  for (;;) {
    const r = await fn();
    if (r.ok) return r;
    if (Date.now() >= fin) return r;
    await warten(pas);
  }
}
const karteKlickG = (page, sel, nth = 0, sekunden = 6) => geduldig(() => karteKlick(page, sel, nth), sekunden);
const seiteKlickG = (page, sel, nth = 0, sekunden = 6) => geduldig(() => seiteKlick(page, sel, nth), sekunden);

/** Tout le tri-etat de la SEMAINE affichee, plus la barre du bas. Le geste de
 *  la semaine ne touche pas qu a la carte du jour : son effet se mesure sur
 *  toutes les cartes. Chaque carte se repere par sa colonne et son rang, et
 *  se RECONNAIT par sa Baustelle et son horaire (un rang seul mentirait si
 *  la semaine se reordonnait entre deux releves). */
const wocheLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const spalten = [...document.querySelectorAll(".mday")];
  const karten = [];
  spalten.forEach((sp, i) => {
    [...sp.querySelectorAll(".mcard")].forEach((k, j) => {
      const p = k.querySelector(".bst-pill");
      karten.push({
        schluessel: `${i}|${j}`,
        heute: sp.classList.contains("today"),
        tag: n((sp.querySelector(".mday-h") || {}).innerText),
        baustelle: n((k.querySelector(".mc-t b") || {}).textContent),
        uhrzeit: n((k.querySelector(".mc-time") || {}).textContent),
        pille: p ? n(p.innerText) : null,
        grund: n((k.querySelector(".bst-grund") || {}).innerText) || null,
      });
    });
  });
  const b = document.querySelector(".cbar button.cbtn");
  return {
    karten,
    spalten: spalten.length,
    cbar: n((document.querySelector(".cbar") || {}).innerText) || null,
    cbtn: b ? { text: n(b.innerText), aus: !!b.disabled } : null,
    cok: n((document.querySelector(".cbar .cok") || {}).innerText) || null,
    hinweise: [...document.querySelectorAll(".cbar .cbar-hint")].map((h) => n(h.innerText)),
    woche_leiste: n((document.querySelector(".bst-woche") || {}).innerText) || null,
  };
});

/** Le compteur du bouton de la semaine : « Wochenplan bestätigen (3) ». Les
 *  parentheses et le chiffre sont litteraux dans le JSX (App.jsx:14524), tout
 *  le reste du libelle passe par tt() : ce morceau-la est le seul lisible. */
const anzahlAusKnopf = (k) => {
  const m = /\((\d+)\)/.exec(String((k && k.text) || ""));
  return m ? Number(m[1]) : null;
};

/** Une Schicht encore DUE au sens de `offeneVon` : offen (« · ») ou pendeln
 *  (« ⏳ »). C est sur celles-la, et seulement celles-la, que la porte de la
 *  semaine travaille. */
const istFaellig = (k) => !!k && !!k.pille && (pilleIst(k.pille, "offen") || pilleIst(k.pille, "pendeln"));

/** Les cartes qui etaient dues AVANT et portent « ✓ » APRES. C est l effet
 *  propre du geste de la semaine — ni plus (`.cok` demande toute la semaine),
 *  ni moins (un clic sans erreur ne prouve rien). */
const neuGruen = (vorher, nachher) => {
  const alt = new Map((vorher.karten || []).map((k) => [k.schluessel, k]));
  return (nachher.karten || []).filter((k) => {
    const a = alt.get(k.schluessel);
    return !!a && a.baustelle === k.baustelle && a.uhrzeit === k.uhrzeit
      && istFaellig(a) && pilleIst(k.pille, "bestaetigt");
  });
};

/** Relire JUSQU A ce que le fait soit la. Un seul releve apres un clic mesure
 *  surtout le reseau du jour ; la doctrine B dit d attendre l ECRITURE, puis
 *  de relire, et de ne recharger qu ensuite. */
async function abwarten(page, lese, pruefe, ms = 15000, pas = 500) {
  const fin = Date.now() + ms;
  let lu = await lese(page);
  while (!pruefe(lu) && Date.now() < fin) {
    await warten(pas);
    lu = await lese(page);
  }
  return lu;
}
const karteAbwarten = (page, pruefe, ms = 15000, pas = 500) => abwarten(page, karteLesen, pruefe, ms, pas);
const wocheAbwarten = (page, pruefe, ms = 20000, pas = 500) => abwarten(page, wocheLesen, pruefe, ms, pas);

/** L attente complete : le fait, puis la file d ecriture, puis, en dernier
 *  ressort, un rechargement. Un fait relu SEULEMENT apres rechargement est
 *  un defaut d ecran : il se mesure, il ne se tait pas. */
async function faktAbwarten(page, o, etikett, pruefe, { ms = 15000, lese = karteLesen } = {}) {
  let lu = await abwarten(page, lese, pruefe, ms);
  if (pruefe(lu)) return { ok: true, lu, wie: "a l ecran" };
  const w = await schreibungenAbwarten(page, 60);
  if (o && o.mesure) o.mesure(`be:${etikett}:schreibungen`, w);
  lu = await abwarten(page, lese, pruefe, 8000);
  if (pruefe(lu)) return { ok: true, lu, wie: "apres la file d ecriture" };
  try { await page.reload({ waitUntil: "networkidle2" }); } catch { /* le rechargement est un dernier recours */ }
  await warten(1500);
  const vor = await vorbereiten(page);
  if (!vor.ok) return { ok: false, lu, wie: "rechargement", grund: vor.grund };
  lu = await abwarten(page, lese, pruefe, 10000);
  const nachReload = pruefe(lu);
  // Un fait relu SEULEMENT apres rechargement dit quelque chose de l ecran :
  // l ecriture a pris, mais la page ne s est pas rafraichie seule. On le
  // mesure a part, on ne le tait pas, et on ne le compte pas comme un rouge.
  if (nachReload && o && o.mesure) o.mesure(`be:${etikett}:nur_nach_reload`, "le fait ne s est relu qu apres un rechargement de la page");
  return { ok: nachReload, lu, wie: "apres rechargement", rafraichissement_manque: nachReload };
}

// ------------------------------------------------------------
//  LA BOITE DE LA MAISON (frage / Bestaetigen.jsx)
// ------------------------------------------------------------

const frageLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const b = document.querySelector(".modal.frage-box");
  if (!b) return null;
  const ok = b.querySelector(".m-actions .btn-prim");
  return {
    titel: n((b.querySelector(".modal-h b") || {}).textContent),
    text: n((b.querySelector(".frage-t") || {}).textContent),
    details: n((b.querySelector(".frage-det") || {}).textContent),
    felder: [...b.querySelectorAll(".frage-voll")].map((f) => ({
      tag: f.tagName,
      wort: !!(f.closest(".frage-blk") && f.closest(".frage-blk").querySelector(".frage-lbl b")),
      label: n((f.closest(".frage-blk") && f.closest(".frage-blk").querySelector(".frage-lbl") || {}).textContent),
    })),
    ok_text: n(ok && ok.innerText),
    ok_zu: !!(ok && ok.disabled),
  };
});

async function frageAbwarten(page, sekunden = 8) {
  const fin = Date.now() + sekunden * 1000;
  for (;;) {
    const f = await frageLesen(page);
    if (f) return f;
    if (Date.now() > fin) return null;
    await warten(300);
  }
}

/** Remplir la boite : le champ du MOT recoit le mot lui-meme (son libelle le
 *  porte en gras, et son placeholder aussi : on ne devine donc ni la langue
 *  ni le mot), les autres champs recoivent le texte donne. */
const frageFuellen = (page, text) => page.evaluate(({ text }) => {
  const b = document.querySelector(".modal.frage-box");
  if (!b) return { ok: false, grund: "la boite de la maison (.frage-box) n est plus a l ecran" };
  const setzen = (el, v) => {
    const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
    el.focus(); setter.call(el, v);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
  };
  const gefuellt = [];
  for (const f of [...b.querySelectorAll(".frage-voll")]) {
    const blk = f.closest(".frage-blk");
    // Le SEUL gras d un libelle de cette boite est le mot a taper
    // (Bestaetigen.jsx) : `labelZusatz` ne rend qu une chaine nue. Le mot est
    // traduit, on ne le devine donc pas : on le RECOPIE de l ecran.
    const fett = blk && blk.querySelector(".frage-lbl b");
    const wort = fett ? String(fett.textContent || "").trim() : null;
    const wert = wort || text;
    setzen(f, wert);
    gefuellt.push({ wort: !!wort, wert: String(wert).slice(0, 40) });
  }
  return { ok: true, gefuellt };
}, { text });

const frageOk = (page) => seiteKlickG(page, ".modal.frage-box .m-actions .btn-prim");
const frageAbbrechen = (page) => seiteKlick(page, ".modal.frage-box .m-actions .btn-ghost");

/** AUCUN verdict ne se rend sous une boite restee ouverte. Un `.modal-bg`
 *  oublie avale les clics de TOUS les gestes suivants du lot, et le lot part
 *  en rouges de cascade sans que rien ne nomme la vraie cause. On regarde, on
 *  annule ce qui s annule (le bouton fantome d une boite est son « Abbrechen »
 *  : il n ecrit rien), et on le DIT dans le rapport. */
async function modalRaeumen(page) {
  const da = await page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const bg = document.querySelector(".modal-bg");
    if (!bg) return null;
    const m = bg.querySelector(".modal");
    return {
      frage: !!(m && m.classList.contains("frage-box")),
      titel: n((m && m.querySelector(".modal-h b") || {}).textContent) || null,
      abbrechen_da: !!(m && m.querySelector(".m-actions .btn-ghost")),
    };
  }).catch(() => null);
  if (!da) return null;
  let ab = { ok: false, grund: "aucun bouton « Abbrechen » dans cette boite" };
  if (da.abbrechen_da) ab = await seiteKlick(page, ".modal-bg .modal .m-actions .btn-ghost").catch((e) => ({ ok: false, grund: String((e && e.message) || e).slice(0, 120) }));
  await warten(500);
  const bleibt = await page.evaluate(() => !!document.querySelector(".modal-bg")).catch(() => true);
  return { gefunden: da, abgebrochen: ab.ok, bleibt };
}

// ------------------------------------------------------------
//  LE FIL DE LA DISPOSITION (relecture des messages)
// ------------------------------------------------------------

/** Trois messages de ce lot ne laissent AUCUNE trace sur la carte : ils
 *  partent dans `state:msgs`. Leur seule relecture cote Mitarbeiter est le
 *  fil « Disposition » de l onglet Chat, et c est la qu on va la chercher :
 *  un toast n est pas une preuve, il passe. */
async function dispoFilOeffnen(page) {
  const ok = await page.evaluate(() => {
    const t = document.querySelectorAll("nav.tabbar button")[2];
    if (!t) return { ok: false, grund: "aucun onglet Chat (nav.tabbar, rang 2)" };
    if (!t.classList.contains("on")) t.click();
    return { ok: true };
  });
  if (!ok.ok) return ok;
  await warten(900);
  const seg = await page.evaluate(() => {
    const b = [...document.querySelectorAll(".seg2.wide button")];
    if (b.length < 2) return { ok: false, grund: `le fil de la Disposition n est pas offert (${b.length} segment(s) dans .seg2.wide)` };
    if (!b[1].classList.contains("on")) b[1].click();
    return { ok: true };
  });
  if (!seg.ok) return seg;
  await warten(700);
  return { ok: true };
}

/** La bulle qui porte `marqueur`, attendue jusqu au plafond. Rend la bulle
 *  ET les dernieres bulles du fil, pour qu un rouge dise ce qu il a vu. */
async function blaseAbwarten(page, marqueur, sekunden = 20) {
  const fin = Date.now() + sekunden * 1000;
  for (;;) {
    const lu = await page.evaluate((m) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const alle = [...document.querySelectorAll(".bubbles .bub")].map((b) => ({
        text: n((b.querySelector(".bub-t") || {}).innerText),
        marke: n((b.querySelector(".bub-m") || {}).innerText),
        meins: b.classList.contains("me"),
      }));
      return { treffer: alle.find((b) => b.text.includes(m)) || null, letzte: alle.slice(-4), anzahl: alle.length };
    }, marqueur);
    if (lu.treffer) return { ok: true, ...lu };
    if (Date.now() > fin) return { ok: false, ...lu };
    await warten(600);
  }
}

/** Poser le message, puis le relire dans le fil, puis revenir au Plan. */
async function imFilPruefen(page, marqueur, sekunden = 20) {
  const fil = await dispoFilOeffnen(page);
  if (!fil.ok) return { ok: false, letzte: [], anzahl: 0, grund: fil.grund };
  const b = await blaseAbwarten(page, marqueur, sekunden);
  // On revient au Plan par le meme chemin que les autres gestes : l onglet
  // seul ne suffit pas si la semaine affichee a bouge entre temps.
  await vorbereiten(page);
  return b;
}

// ------------------------------------------------------------
//  LES PRECONDITIONS QUI SE FABRIQUENT A L ECRAN
//
//  « A l ecran » ne veut pas dire « a tout prix » : une precondition ne se
//  fabrique que tant qu elle n efface rien. Ce qui ne peut pas s obtenir sans
//  defaire une reponse du monde ne se fabrique PAS, et le geste rend BLOCKED.
// ------------------------------------------------------------

/** Mettre la Schicht du jour dans l etat voulu par le tri-etat, en passant
 *  par les memes boutons qu un homme. C est la regle du lot : une
 *  precondition se fabrique A L ECRAN, jamais par la base.
 *
 *  UNE SEULE PORTE EST FERMEE : sortir d une pastille « ✕ ». Le tri-etat ne
 *  rend la bascule du refus que si `st !== "abgelehnt"` (SchichtBestaetigung
 *  .jsx:119), donc TOUT chemin qui quitte un refus passe par « ✓ Bestätigen »
 *  et efface son motif — le seul texte que `.bst-grund` montre, celui sur
 *  lequel la Disposition cherche un remplacant — en prevenant l Einsatzleitung
 *  et en faisant bouger les « bestätigte Minuten » de la paie. On ne quitte
 *  donc un refus que si c est le NOTRE : `meineAblehnung` porte la marque de
 *  ce lancement, et elle doit se relire dans `.bst-grund`. Sinon : refus net,
 *  avec son motif, et l appelant rend BLOCKED.
 */
async function tristatSetzen(page, o, zustand, { grund = null, meineAblehnung = null } = {}) {
  const schritte = [];
  let lu = await karteLesen(page);
  if (!lu.gefunden) return { ok: false, grund: lu.grund, lu };
  if (pilleIst(lu.bst_pille, zustand)) return { ok: true, schon: true, lu };

  if (pilleIst(lu.bst_pille, "abgelehnt")) {
    const meins = !!(meineAblehnung && String(lu.bst_grund || "").includes(meineAblehnung));
    if (!meins) {
      return {
        ok: false, lu, fremd: true,
        grund: `la Schicht du jour porte un REFUS qui n est pas celui de ce lancement (pastille « ${lu.bst_pille} », motif « ${lu.bst_grund} »). En sortir passerait obligatoirement par « ✓ Bestätigen » (la bascule « ✕ » n est pas rendue sur un refus) : le motif serait efface, l Einsatzleitung prevenue, et les « bestätigte Minuten » de la paie changees. Cette recette ne defait pas une reponse du monde`,
      };
    }
  }

  // Notre propre refus : on en sort par « ✓ », seul chemin offert.
  if (pilleIst(lu.bst_pille, "abgelehnt") && zustand !== "bestaetigt") {
    const c = await karteKlickG(page, ".bst-row button.bst-ok");
    schritte.push({ was: "sortir du refus par ✓", ...c });
    if (!c.ok) return { ok: false, grund: c.grund, schritte, lu };
    const r = await faktAbwarten(page, o, "tristat-aus-abgelehnt", (x) => pilleIst(x.bst_pille, "bestaetigt"));
    lu = r.lu;
    if (!r.ok) return { ok: false, grund: "la pastille ne repasse pas a « ✓ » apres le clic de sortie du refus", schritte, lu };
    if (zustand === "bestaetigt") return { ok: true, schritte, lu };
  }

  if (zustand === "bestaetigt") {
    const c = await karteKlickG(page, ".bst-row button.bst-ok");
    schritte.push({ was: "✓ Bestätigen", ...c });
    if (!c.ok) return { ok: false, grund: c.grund, schritte, lu };
  } else {
    // ⏳ et ✕ vivent tous deux dans le volet que la bascule « ✕ » ouvre.
    if (!lu.bst_form) {
      const b = await karteKlickG(page, ".bst-row button.bst-nein");
      schritte.push({ was: "ouvrir le volet du refus", ...b });
      if (!b.ok) return { ok: false, grund: b.grund, schritte, lu };
      await warten(400);
    }
    if (zustand === "pendeln") {
      const c = await karteKlickG(page, ".bst-form button.bst-later");
      schritte.push({ was: "⏳ Noch unsicher", ...c });
      if (!c.ok) return { ok: false, grund: c.grund, schritte, lu };
    } else {
      const f = await page.evaluate((txt) => {
        const ta = document.querySelector(".mday.today .mcard .bst-form textarea");
        if (!ta) return { ok: false, grund: "aucun champ de motif dans le volet du refus (.bst-form textarea)" };
        const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set;
        ta.focus(); setter.call(ta, txt);
        ta.dispatchEvent(new Event("input", { bubbles: true }));
        ta.dispatchEvent(new Event("change", { bubbles: true }));
        return { ok: true };
      }, grund || "BE motif");
      schritte.push({ was: "saisir le motif", ...f });
      if (!f.ok) return { ok: false, grund: f.grund, schritte, lu };
      await warten(300);
      const c = await karteKlickG(page, ".bst-form button.bst-nein.solid");
      schritte.push({ was: "✕ Ablehnen (le vrai)", ...c });
      if (!c.ok) return { ok: false, grund: c.grund, schritte, lu };
    }
  }
  const r = await faktAbwarten(page, o, `tristat-${zustand}`, (x) => pilleIst(x.bst_pille, zustand));
  return { ok: r.ok, schritte, lu: r.lu, wie: r.wie, grund: r.ok ? undefined : `la pastille ne relit pas « ${PILLE[zustand]} » (lue : « ${r.lu && r.lu.bst_pille} »)` };
}

/** Le prologue commun a tous les gestes : la carte du jour, ou le motif exact
 *  qui explique qu il n y en ait pas. */
async function karteHolen(page) {
  const vor = await vorbereiten(page);
  if (!vor.ok) return { ok: false, lu: null, grund: `l ecran du Plan n est pas atteint : ${vor.grund}` };
  const lu = await karteLesen(page);
  if (!lu.gefunden) {
    return {
      ok: false, lu,
      grund: `aucune Schicht sur la colonne du jour : ${lu.grund}. Le Drehbuch du 07.10 pose pourtant une Schicht d Ausgleich pour M01 a M14 ; si elle manque, c est la voie 1 (rz-el-schicht) qui n a pas abouti ce jour la`,
    };
  }
  return { ok: true, lu };
}

// ============================================================
//  LA TABLE DES GESTES
//
//  L ordre d execution est celui du plan (par page du PDF) : bestätigen,
//  ganze Woche, Ist-Zeit, LN, Anwesenheit, Sakra, Problem, Absage, PSA,
//  Notfall. Chaque geste fabrique lui-meme ce dont il a besoin QUAND cela ne
//  coute rien au monde, pour qu un rejeu d une seule ancre (`--anker`) reste
//  jouable ; quand la precondition ne s obtient qu en defaisant une donnee
//  trouvee (une reponse au tri-etat, un Leistungsnachweis, une Ist-Zeit deja
//  declaree), le geste ne la fabrique pas et rend BLOCKED en la nommant.
//  Trois gestes sont donc, par construction, non rejouables a l identique :
//  `mitarbeiter-ganze-woche` (il faut une Schicht encore due),
//  `mitarbeiter-ist-zeit` (il faut une Ist non encore saisie) et
//  `mitarbeiter-ln` (il faut une ligne « fehlt »). C est le prix honnete de
//  l ordre du 13.09, et il se lit dans le motif du BLOCKED.
// ============================================================
export const GESTE = {

  // ------------------------------------------------------------
  //  Plan › Schicht bestätigen / unsicher / ablehnen
  //
  //  Les TROIS reponses du tri-etat se jouent et se relisent, dans l ordre
  //  qui les rend toutes atteignables : ⏳ (le volet du refus l offre), puis
  //  ✕ (avec son motif Pflicht, dont on prouve d abord qu il ferme le
  //  bouton), puis ✓ (qui remet la Schicht dans son etat juste). Sur le
  //  chemin vert la carte finit donc « bestätigt », comme la journee d un
  //  homme qui a repondu ; un FAIL apres l etape (2) la laisse sur le refus
  //  que CETTE recette vient de poser, motif marque a son nom — c est sa
  //  propre trace, pas une reponse du monde effacee.
  //
  //  Le refus pose ici porte la marque du lancement, et c est elle qui
  //  autorise l etape (3) a en sortir : un refus TROUVE sur la carte, lui,
  //  arrete le geste des l arrivee (BLOCKED), parce qu on ne quitte un refus
  //  qu en passant par « ✓ », donc en effacant son motif.
  // ------------------------------------------------------------
  "mitarbeiter-schicht-bestaetigen": async (page, o) => {
    const start = await karteHolen(page);
    if (!start.ok) return { statut: "BLOCKED", lu: start.lu, grund: start.grund };
    if (pilleIst(start.lu.bst_pille, "abgelehnt")) {
      return {
        statut: "BLOCKED", lu: start.lu,
        grund: `la Schicht du jour porte deja un REFUS du monde (pastille « ${start.lu.bst_pille} », motif « ${start.lu.bst_grund} »). Jouer les trois reponses obligerait a en sortir par « ✓ Bestätigen » — la bascule « ✕ » n est pas rendue sur un refus (SchichtBestaetigung.jsx:119) — ce qui effacerait ce motif, previendrait l Einsatzleitung et ferait bouger les « bestätigte Minuten » de la paie. Ce geste demande une Schicht encore ouverte (« · »), « ⏳ » ou « ⚠ »`,
      };
    }
    const schritte = [];
    const zeichen = marke("ABL");
    const motif = `${zeichen} · Kundentermin verschoben`;

    // (1) ⏳ unsicher.
    const pendeln = await tristatSetzen(page, o, "pendeln");
    schritte.push({ etappe: "unsicher", ok: pendeln.ok, pille: pendeln.lu && pendeln.lu.bst_pille, schritte: pendeln.schritte });
    if (!pendeln.ok) return { statut: "FAIL", lu: { start: start.lu, schritte }, grund: `l etat « unsicher » n est pas relu : ${pendeln.grund}` };

    // (2) ✕ ablehnen, motif Pflicht. On PROUVE d abord le Pflicht : le volet
    //     ouvert, le bouton solide doit etre FERME tant que le motif est vide.
    //     On le mesure, on ne le clique pas : un refus sans motif n existe pas.
    let lu = await karteLesen(page);
    if (!lu.bst_form) {
      const b = await karteKlickG(page, ".bst-row button.bst-nein");
      if (!b.ok) return { statut: "FAIL", lu: { start: start.lu, schritte }, grund: `le volet du refus ne s ouvre pas : ${b.grund}` };
      await warten(400);
      lu = await karteLesen(page);
    }
    const pflicht = { volet: !!lu.bst_form, bouton_ferme_sans_motif: !!(lu.bst_form && lu.bst_form.solid_zu), phrase: lu.bst_form && lu.bst_form.hinweis };
    schritte.push({ etappe: "pflicht du motif", ...pflicht });
    const abgelehnt = await tristatSetzen(page, o, "abgelehnt", { grund: motif });
    schritte.push({ etappe: "ablehnen", ok: abgelehnt.ok, pille: abgelehnt.lu && abgelehnt.lu.bst_pille, motiv_gelesen: abgelehnt.lu && abgelehnt.lu.bst_grund, schritte: abgelehnt.schritte });
    if (!abgelehnt.ok) return { statut: "FAIL", lu: { start: start.lu, schritte }, grund: `le refus n est pas relu : ${abgelehnt.grund}` };
    const motivRelu = String((abgelehnt.lu && abgelehnt.lu.bst_grund) || "").includes(zeichen);
    if (!motivRelu) {
      return { statut: "FAIL", lu: { start: start.lu, schritte }, grund: `la pastille dit « ✕ » mais le motif saisi ne se relit pas dans « .bst-grund » (lu : « ${abgelehnt.lu && abgelehnt.lu.bst_grund} »)` };
    }

    // (3) ✓ bestätigen : l etat juste, et celui que la suite du lot attend.
    //     La marque du lancement est relue a l instant dans « .bst-grund » :
    //     c est NOTRE refus, et c est la seule raison qui autorise a en sortir.
    const best = await tristatSetzen(page, o, "bestaetigt", { meineAblehnung: zeichen });
    schritte.push({ etappe: "bestätigen", ok: best.ok, pille: best.lu && best.lu.bst_pille, schritte: best.schritte });
    if (!best.ok) return { statut: "FAIL", lu: { start: start.lu, schritte }, grund: `la confirmation n est pas relue : ${best.grund}` };

    const w = await schreibungenAbwarten(page, 60);
    return {
      statut: "PASS",
      lu: {
        schicht: { baustelle: start.lu.baustelle, uhrzeit: start.lu.uhrzeit, funktion: start.lu.funktion, tag: start.lu.tag },
        pille_am_anfang: start.lu.bst_pille,
        drei_antworten: schritte,
        pflicht_des_motivs: pflicht,
        motiv_relu: abgelehnt.lu.bst_grund,
        pille_am_ende: best.lu.bst_pille,
        cbar: best.lu.cbar,
        schreibungen: w,
      },
    };
  },

  // ------------------------------------------------------------
  //  Plan › Ganze Woche bestätigen
  //
  //  Deux portes appellent le meme `wocheOk()`. Le bandeau `.bst-woche` ne
  //  parait qu a partir de DEUX Schichten dues (GanzeWocheLeiste : `sammel =
  //  anzahl >= 2`) ; le bouton de la barre du bas parait des une. La fiche
  //  nomme ce dernier dans ses Etapes, et c est lui qu on joue ; l absence du
  //  bandeau se MESURE avec le nombre de Schichten dues de la semaine, elle
  //  ne se devine pas.
  //
  //  AUCUNE PRECONDITION N EST FABRIQUEE. Rendre une Schicht « due » voudrait
  //  dire defaire une reponse deja donnee : depuis « ✕ » le seul chemin passe
  //  par « ✓ » et efface le motif du refus ; depuis « ✓ » un retour a « ⏳ »
  //  ne serait remis en place que sur le chemin vert, et un FAIL laisserait
  //  la semaine defaite. Si la semaine ne porte aucun travail pour ce bouton,
  //  le geste rend BLOCKED en nommant l etat de chaque carte.
  //
  //  L EFFET SE MESURE SUR LES SCHICHTEN DUES, pas sur `.cok` : la barre ne
  //  rend `.cok` que sous `alleGruen` (TOUTE la semaine verte), alors que la
  //  porte ne signe que les `faellige`. Le compteur du bouton — « (N) », le
  //  seul morceau non traduit de son libelle — dit combien de pastilles
  //  doivent passer au vert. `.cok` reste releve, en mesure seconde.
  // ------------------------------------------------------------
  "mitarbeiter-ganze-woche": async (page, o) => {
    const start = await karteHolen(page);
    if (!start.ok) return { statut: "BLOCKED", lu: start.lu, grund: start.grund };

    const vor = await wocheLesen(page);
    const n = anzahlAusKnopf(vor.cbtn);
    if (!vor.cbtn || vor.cbtn.aus) {
      const etats = vor.karten.map((k) => `${k.tag} · ${k.baustelle} ${k.uhrzeit} → « ${k.pille} »`);
      return {
        statut: "BLOCKED", lu: { woche: vor },
        grund: `la barre du bas n offre aucun bouton « Wochenplan bestätigen » actif (lu : ${vor.cbtn ? `« ${vor.cbtn.text} » desactive` : "aucun .cbar button.cbtn"}). Aucune Schicht de la semaine affichee n est donc due, et cette recette ne defait pas une reponse deja donnee pour s en fabriquer une. Cartes lues : ${etats.join(" ; ") || "aucune"}. Barre : « ${vor.cbar} »${vor.hinweise.length ? ` ; avis : ${vor.hinweise.join(" | ")}` : ""}`,
      };
    }
    if (!n) {
      return {
        statut: "BLOCKED", lu: { woche: vor },
        grund: `le compteur du bouton de la semaine ne se lit pas dans « ${vor.cbtn.text} » : sans lui, on ne sait pas combien de pastilles doivent passer au vert, et le verdict ne mesurerait rien`,
      };
    }
    const faelligeVorher = vor.karten.filter(istFaellig);

    const clic = await seiteKlickG(page, ".cbar button.cbtn");
    if (!clic.ok) return { statut: "FAIL", lu: { woche: vor }, grund: `le bouton de la semaine ne se clique pas : ${clic.grund}` };

    // L effet, jamais le clic : les N Schichten dues doivent porter « ✓ ».
    const r = await faktAbwarten(page, o, "ganze-woche", (x) => neuGruen(vor, x).length >= n, { ms: 20000, lese: wocheLesen });
    const gruen = neuGruen(vor, r.lu);
    if (!r.ok) {
      const bleiben = faelligeVorher.filter((a) => !gruen.some((g) => g.schluessel === a.schluessel));
      return {
        statut: "FAIL", lu: { woche_vorher: vor, woche_nachher: r.lu, clic, neu_gruen: gruen },
        grund: `le bouton annoncait ${n} Schicht(en) a signer, ${gruen.length} pastille(s) seulement sont passees a « ✓ ». Restent dues : ${bleiben.map((k) => `${k.tag} · ${k.baustelle} ${k.uhrzeit}`).join(" ; ") || "aucune"}. Barre du bas : « ${r.lu && r.lu.cbar} »`,
      };
    }
    const w = await schreibungenAbwarten(page, 60);
    const nichtGruen = (r.lu.karten || []).filter((k) => k.pille && !pilleIst(k.pille, "bestaetigt"));
    return {
      statut: "PASS",
      lu: {
        schicht: { baustelle: start.lu.baustelle, uhrzeit: start.lu.uhrzeit, tag: start.lu.tag },
        bouton_avant: vor.cbtn,
        angekuendigt: n,
        faellige_vorher: faelligeVorher,
        neu_gruen: gruen,
        barre_apres: r.lu.cbar,
        // Mesure SECONDE : `.cok` demande toute la semaine verte (alleGruen),
        // pas seulement les Schichten que ce geste a signees.
        plan_bestaetigt: r.lu.cok,
        cok_fehlt_wegen: r.lu.cok ? null : (nichtGruen.length
          ? `la semaine porte encore ${nichtGruen.length} Schicht(en) non verte(s) — ${nichtGruen.map((k) => `${k.tag} · ${k.baustelle} ${k.uhrzeit} « ${k.pille} »`).join(" ; ")} — et « ✓ Plan bestätigt » ne parait que sous alleGruen`
          : "aucune carte non verte lue, et pourtant pas de « ✓ Plan bestätigt » : a verifier a l ecran"),
        cbar_hinweise: r.lu.hinweise,
        bandeau_ganze_woche: r.lu.woche_leiste,
        bandeau_absent_parce_que: r.lu.woche_leiste ? null
          : `GanzeWocheLeiste ne parait qu a partir de deux Schichten dues (sammel = anzahl >= 2) ; ${faelligeVorher.length} due(s) lue(s) sur la semaine affichee`,
        relu: r.wie,
        schreibungen: w,
      },
    };
  },

  // ------------------------------------------------------------
  //  Plan › Ist-Zeit erfassen
  //
  //  La ligne « 🕒 Ist » n existe que si la Schicht COMPTE (wirk.zaehlt),
  //  donc seulement une fois confirmee : la precondition se fabrique ici —
  //  sauf sur une Schicht refusee, qu on ne traverse pas (voir tristatSetzen).
  //  Les heures posees sont celles du PLAN, lues sur la carte (decision du
  //  pupitre, REZEPTE §7.2) : l ecart vaut zero, la paie ne bouge pas, et
  //  l Ampel de cloture est servie. Si la boite « Monat abgeschlossen »
  //  s ouvre, on l ANNULE et on rend BLOCKED en nommant la serrure : une
  //  recette n ouvre pas une Klärung de paie sans qu on le lui demande.
  //
  //  UNE IST DEJA DECLAREE ARRETE LE GESTE. Deux raisons, chacune suffisante.
  //  (1) Elle appartient au monde : la recouvrir effacerait une declaration
  //  d heures qui part au Lohn. (2) Si elle vaut deja von–bis du plan,
  //  `istMeldung` rend `neu:false` et `saveIst` n ecrit RIEN (ni setIst, ni
  //  « ist_gemeldet », ni cloche) — seul le toast part. La ligne relirait
  //  alors exactement ce qu elle portait AVANT le geste, et le PASS serait
  //  paye par une ecriture qui n a pas eu lieu (9e forme du faux vert). La
  //  preuve exigee ici est donc double : les heures posees, ET une ligne qui
  //  a CHANGE.
  // ------------------------------------------------------------
  "mitarbeiter-ist-zeit": async (page, o) => {
    const start = await karteHolen(page);
    if (!start.ok) return { statut: "BLOCKED", lu: start.lu, grund: start.grund };
    const best = await tristatSetzen(page, o, "bestaetigt");
    if (!best.ok) {
      return { statut: "BLOCKED", lu: { start: start.lu, best }, grund: `la ligne « 🕒 Ist » ne parait que sur une Schicht confirmee (wirk.zaehlt), et la confirmation n a pas abouti : ${best.grund}` };
    }
    let lu = await karteAbwarten(page, (x) => !!x.ist, 10000);
    if (!lu.ist) {
      return {
        statut: "BLOCKED", lu,
        grund: `aucune ligne « 🕒 Ist » sur la carte du jour (pastille « ${lu.bst_pille} », horaire « ${lu.uhrzeit} ») : la ligne demande une Schicht passee ou en cours ET comptee (dd <= now && e.wirk.zaehlt)`,
      };
    }
    const m = /(\d{1,2}:\d{2})\s*[-–]\s*(\d{1,2}:\d{2})/.exec(String(lu.uhrzeit || ""));
    if (!m) return { statut: "BLOCKED", lu, grund: `l horaire de la carte ne se lit pas (« ${lu.uhrzeit} ») : impossible de poser une Ist egale au plan` };
    const [, von, bis] = m;

    const istVorher = lu.ist.text;
    // Une Ist deja declaree se reconnait par sa STRUCTURE : la ligne porte un
    // couple d heures (`rec.von–rec.bis`) la ou une ligne vierge n affiche que
    // le mot « wie geplant », qui est traduit et ne se cherche donc pas.
    const schonDa = /(\d{1,2}:\d{2})\s*[-–]\s*(\d{1,2}:\d{2})/.exec(String(istVorher || ""));
    if (schonDa) {
      const gleich = String(istVorher).includes(von) && String(istVorher).includes(bis);
      return {
        statut: "BLOCKED",
        lu: { ist_zeile: lu.ist, plan: `${von}-${bis}`, schon_erfasst: `${schonDa[1]}-${schonDa[2]}` },
        grund: `la Schicht du jour porte deja une Ist-Zeit declaree (${schonDa[1]}–${schonDa[2]}) : « ${istVorher} ». Cette recette ne recouvre pas une declaration d heures qui part au Lohn.${gleich ? " Et elle vaut exactement les heures du plan : saveIst n ecrirait rien du tout (istMeldung.neu = false), si bien qu aucune relecture ne pourrait prouver quoi que ce soit." : ""} Pour rejouer cette fonction il faut une Schicht confirmee dont l Ist n a pas encore ete saisie`,
      };
    }
    // ATTENTION : DEUX lignes portent la classe `.mc-ln` (le LN et l Ist).
    // Un `.mc-ln button.linkbtn` de rang 0 tombe sur le bouton du LN, pas sur
    // « Zeiten erfassen » : on s enferme donc d abord dans la ligne « 🕒 ».
    const oeffnen2 = await page.evaluate(() => {
      const k = document.querySelector(".mday.today .mcard");
      const z = [...k.querySelectorAll(".mc-ln")].find((x) => /🕒/.test(x.innerText || ""));
      const b = z && z.querySelector("button.linkbtn");
      if (!b) return { ok: false, grund: "aucun bouton « Zeiten erfassen » dans la ligne Ist" };
      b.scrollIntoView({ block: "center" }); b.click();
      return { ok: true, text: (b.innerText || "").trim() };
    });
    if (!oeffnen2.ok) return { statut: "BLOCKED", lu, grund: `le formulaire des heures ne s ouvre pas : ${oeffnen2.grund}` };
    lu = await karteAbwarten(page, (x) => !!(x.ist && x.ist.felder >= 2), 8000);
    if (!(lu.ist && lu.ist.felder >= 2)) {
      // Ce bouton est une BASCULE : trouve deja ouvert par un tour precedent,
      // le premier clic l a referme. On le rouvre une fois, sans rien conclure.
      await page.evaluate(() => {
        const k = document.querySelector(".mday.today .mcard");
        const z = k && [...k.querySelectorAll(".mc-ln")].find((x) => /🕒/.test(x.innerText || ""));
        const b = z && z.querySelector("button.linkbtn");
        if (b) b.click();
      });
      lu = await karteAbwarten(page, (x) => !!(x.ist && x.ist.felder >= 2), 8000);
    }
    if (!(lu.ist && lu.ist.felder >= 2)) {
      return { statut: "FAIL", lu, grund: `le clic sur « Zeiten erfassen » n a pas ouvert les deux champs von/bis (champs lus : ${lu.ist && lu.ist.felder})` };
    }

    const gesetzt = await page.evaluate(({ von, bis }) => {
      const k = document.querySelector(".mday.today .mcard");
      const z = [...k.querySelectorAll(".mc-ln")].find((x) => /🕒/.test(x.innerText || ""));
      const f = z ? [...z.querySelectorAll("input.w-zeit")] : [];
      if (f.length < 2) return { ok: false, grund: `${f.length} champ(s) d heure au lieu de deux` };
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
      [[f[0], von], [f[1], bis]].forEach(([el, v]) => {
        el.focus(); setter.call(el, v);
        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.dispatchEvent(new Event("change", { bubbles: true }));
      });
      return { ok: true, von: f[0].value, bis: f[1].value };
    }, { von, bis });
    if (!gesetzt.ok) return { statut: "FAIL", lu, grund: `les heures ne se saisissent pas : ${gesetzt.grund}` };

    const speichern = await page.evaluate(() => {
      const k = document.querySelector(".mday.today .mcard");
      const z = [...k.querySelectorAll(".mc-ln")].find((x) => /🕒/.test(x.innerText || ""));
      const b = z && z.querySelector(".ist-form button.linkbtn");
      if (!b) return { ok: false, grund: "aucun bouton « speichern » dans le formulaire des heures" };
      b.scrollIntoView({ block: "center" }); b.click();
      return { ok: true, text: (b.innerText || "").trim() };
    });
    if (!speichern.ok) return { statut: "FAIL", lu, grund: speichern.grund };

    // La ligne relit « 08:00–12:58 · <statut> » une fois le formulaire ferme.
    // Le tiret de l ecran est un demi-cadratin : on compare sur des chiffres.
    // Et la ligne doit avoir CHANGE : une relecture identique a l avant-geste
    // ne mesure rien (elle etait deja vraie avant le clic).
    const traegt = (x) => !!(x && x.ist && x.ist.felder === 0
      && String(x.ist.text).includes(von) && String(x.ist.text).includes(bis)
      && NORM(x.ist.text) !== NORM(istVorher));

    // DEUX sorties possibles apres « speichern », et on attend l ALTERNATIVE,
    // jamais un delai : la boite « Monat abgeschlossen » ne s ouvre qu APRES
    // un aller-retour serveur (abschlussRepository.istGeschlossen), et sur un
    // bord lent elle arrive bien au-dela de trois secondes. Une attente trop
    // courte la laissait s ouvrir DERRIERE le verdict, et le geste suivant du
    // lot commencait sous un « .modal-bg » qui avale tous ses clics.
    const ausgang = await (async () => {
      const fin = Date.now() + 30000;
      for (;;) {
        const b = await frageLesen(page);
        if (b) return { was: "frage", boite: b };
        const x = await karteLesen(page);
        if (traegt(x)) return { was: "zeile", lu: x };
        if (Date.now() >= fin) return { was: "nichts", lu: x };
        await warten(500);
      }
    })();

    // La branche du mois clos : la boite demande un motif et ouvre une
    // Klärung au Lohn. On ne la joue pas de notre propre chef.
    if (ausgang.was === "frage") {
      await frageAbbrechen(page);
      const rest = await modalRaeumen(page);
      return {
        statut: "BLOCKED", lu: { ist_zeile: lu.ist, boite: ausgang.boite, modal_geraeumt: rest },
        grund: `le mois de cette Schicht est CLOS (Monatssperre) : l ecran ouvre « ${ausgang.boite.titel} » avec motif obligatoire et ouvrirait une Klärung chez le Lohn. La boite a ete annulee, rien n a ete ecrit ; la branche « correction apres cloture » attend une decision du pupitre${rest && rest.bleibt ? ". ATTENTION : une boite reste ouverte a l ecran, les gestes suivants du lot sont a lire avec cette reserve" : ""}`,
      };
    }

    const r = ausgang.was === "zeile"
      ? { ok: true, lu: ausgang.lu, wie: "a l ecran" }
      : await faktAbwarten(page, o, "ist-zeit", traegt, { ms: 15000 });
    const zeile = r.lu && r.lu.ist ? r.lu.ist : null;
    const relu = traegt(r.lu);
    if (!relu) {
      const rest = await modalRaeumen(page);
      return {
        statut: "FAIL", lu: { ist_zeile: zeile, ist_zeile_vorher: istVorher, plan: `${von}-${bis}`, modal_geraeumt: rest },
        grund: `la ligne « 🕒 Ist » ne relit pas les heures posees (${von}-${bis}) : « ${zeile && zeile.text} » (avant le geste : « ${istVorher} »)${rest ? `. Une boite etait restee ouverte a l ecran (${JSON.stringify(rest.gefunden)}) : elle a ${rest.bleibt ? "resiste a" : "cede a"} l annulation` : ""}`,
      };
    }
    const offen = await modalRaeumen(page);
    const w = await schreibungenAbwarten(page, 60);
    return {
      statut: "PASS",
      lu: {
        schicht: { baustelle: start.lu.baustelle, uhrzeit: start.lu.uhrzeit, tag: start.lu.tag },
        plan_gelesen: `${von}-${bis}`,
        ist_zeile_vorher: istVorher,
        ist_zeile: zeile,
        zeile_hat_sich_geaendert: NORM(zeile && zeile.text) !== NORM(istVorher),
        differenz_chip: zeile.chip,
        modal_am_ende: offen || "aucune boite restee ouverte",
        korrektur_nach_abschluss: "non jouee : le mois de la Schicht du jour est ouvert, et la branche close ouvrirait une Klärung chez le Lohn",
        relu: r.wie,
        schreibungen: w,
      },
    };
  },

  // ------------------------------------------------------------
  //  Plan › Leistungsnachweis hochladen / digital erfasst / entfernen
  //
  //  Les TROIS gestes de la fiche, dans l ordre qui les rend tous jouables :
  //  « digital erfasst ✓ » (l alternative sans piece), « entfernen » (la
  //  boite de danger avec son mot a taper), puis « hochladen » avec une
  //  vraie piece jointe. Sur le chemin vert, la carte finit avec son LN
  //  depose : c est l etat juste apres une Schicht faite, et le grand bandeau
  //  rouge s eteint.
  //
  //  LE GESTE EXIGE UNE LIGNE « fehlt » A L ARRIVEE et rend BLOCKED sinon.
  //  Il ne retire QUE le rec « digital » qu il vient de poser lui-meme : un
  //  LN trouve sur la Schicht est une piece du monde, et « entfernen »
  //  l efface definitivement — pour tous les jours de la periode a la fois,
  //  puisque `upLn` a ecrit le meme fileId sur chacun.
  //
  //  Les etats du LN se lisent par la STRUCTURE, jamais par le mot (traduit) :
  //  pas de `.wchip` et deux boutons = « fehlt » ; un `.wchip.amber` =
  //  « hochgeladen » ; un `.wchip` sans amber ni red et UN bouton = « digital
  //  erfasst » ; un `.wchip.red` avec les deux portes de depot = « abgelehnt »
  //  (un refus du LN-Management, qui ne se recouvre pas) ; une pastille sans
  //  aucun bouton = « geprüft ».
  // ------------------------------------------------------------
  "mitarbeiter-ln": async (page, o) => {
    const start = await karteHolen(page);
    if (!start.ok) return { statut: "BLOCKED", lu: start.lu, grund: start.grund };
    if (!start.lu.ln) {
      return {
        statut: "BLOCKED", lu: start.lu,
        grund: `aucune ligne « 📄 LN » sur la carte du jour. Elle demande que l homme REPONDE du LN (darfLn : etre le Sakra de la Schicht, ou faire partie d une equipe sans Sakra) et que la Schicht soit planifiee. Lu sur la carte : Sakra « ${start.lu.sakra} », collegues « ${start.lu.kollegen} »`,
      };
    }
    const etappen = [];
    // Les etats du LN, lus par la STRUCTURE : « fehlt » (aucune pastille, deux
    // boutons), « hochgeladen » (pastille amber, un seul bouton : entfernen),
    // « digital » (pastille sans amber ni red, un seul bouton), « abgelehnt »
    // (pastille red, et les DEUX boutons de depot reviennent — App.jsx:14436,
    // `(!rec || rec.st === "abgelehnt")`), « geprüft » (pastille, aucun bouton :
    // plus rien a faire cote Mitarbeiter).
    const leer = (x) => !!(x && x.ln) && !x.ln.chip && x.ln.knoepfe.length >= 2;
    const amber = (x) => !!(x && x.ln && x.ln.chip && /amber/.test(x.ln.chip.klassen));

    // (0) L ETAT DE DEPART, et rien d autre. Cette recette ne retire que le
    //     rec « digital » qu elle pose elle-meme a l etape (1) — c est ce que
    //     fait l etape (2), et cela suffit a jouer les trois gestes de la
    //     fiche. Un LN TROUVE sur la Schicht appartient au monde VT2609 :
    //     c est la piece qui commande la facturation du chantier (fiche, « Et
    //     ensuite »), « entfernen » la detruit « endgültig », et `upLn` ayant
    //     ecrit le MEME fileId sur tous les jours de la periode, une seule
    //     suppression les vide tous. Un refus du LN-Management, lui, porte
    //     une pastille rouge ET les deux portes de depot : le recouvrir par
    //     « digital erfasst » remplacerait le rec en bloc (motif et fileId
    //     compris, le blob restant orphelin). Dans tous ces cas : on NOMME et
    //     on s arrete.
    const lu = await karteLesen(page);
    if (!leer(lu)) {
      const z = lu.ln || {};
      const chip = z.chip || null;
      const klassen = String((chip && chip.klassen) || "");
      const anzahl = (z.knoepfe || []).length;
      const was = !chip
        ? `un etat inattendu : aucune pastille, mais ${anzahl} bouton(s) au lieu des deux portes de depot`
        : /red/.test(klassen)
          ? "un REFUS du LN-Management (pastille rouge, avec son motif). Le recouvrir par « digital erfasst » remplacerait le rec en bloc : le motif du refus et le fileId de la piece deposee disparaitraient, et le fichier resterait orphelin"
          : anzahl === 0
            ? "un LN deja VERIFIE (pastille, plus aucun bouton cote Mitarbeiter) : le retirer appartient au LN-Management"
            : /amber/.test(klassen)
              ? "un LN DEJA DEPOSE que cette recette n a pas fabrique (pastille amber). Le retirer effacerait le fichier definitivement, et pour TOUS les jours de la periode a la fois"
              : "un LN deja marque « digital erfasst » que cette recette n a pas fabrique : le retirer effacerait la declaration d un autre";
      return {
        statut: "BLOCKED", lu,
        grund: `la ligne « 📄 LN » de la Schicht du jour porte ${was}. Lu : « ${z.text} », pastille ${JSON.stringify(chip)}, ${anzahl} bouton(s). Les trois gestes de la fiche demandent une ligne « fehlt » ; les jouer ici detruirait une piece du monde VT2609 (ordre du 13.09)`,
      };
    }

    // (1) « digital erfasst ✓ » : le second des deux boutons de la ligne.
    const digital = await page.evaluate(() => {
      const k = document.querySelector(".mday.today .mcard");
      const z = [...k.querySelectorAll(".mc-ln")].find((x) => /📄/.test(x.innerText || ""));
      const b = z ? [...z.querySelectorAll("button")] : [];
      if (b.length < 2) return { ok: false, grund: `la ligne LN porte ${b.length} bouton(s) au lieu de deux (hochladen, digital erfasst)` };
      b[1].scrollIntoView({ block: "center" }); b[1].click();
      return { ok: true, text: (b[1].innerText || "").trim() };
    });
    etappen.push({ etappe: "digital erfasst", ...digital });
    if (!digital.ok) return { statut: "FAIL", lu: { etappen, ln: lu.ln }, grund: digital.grund };
    // Un LN « abgelehnt » porte DEJA une pastille (rouge) : exiger « une
    // pastille » rendrait vert un ecran qui n a pas bouge. L etat « digital »
    // se reconnait a sa pastille NON rouge et a la porte de depot qui se
    // referme, ne laissant que « entfernen ».
    const rDigital = await faktAbwarten(page, o, "ln-digital",
      (x) => !!(x && x.ln && x.ln.chip && !/red/.test(x.ln.chip.klassen) && x.ln.knoepfe.length === 1), { ms: 15000 });
    if (!rDigital.ok) return { statut: "FAIL", lu: { etappen, ln: rDigital.lu && rDigital.lu.ln }, grund: `la ligne LN ne relit pas l etat « digital erfasst » (lu : « ${rDigital.lu && rDigital.lu.ln && rDigital.lu.ln.text} », pastille ${JSON.stringify(rDigital.lu && rDigital.lu.ln && rDigital.lu.ln.chip)})` };
    const chipDigital = rDigital.lu.ln.chip;

    // (2) « entfernen », protege par la boite de danger et son mot a taper.
    const entf = await page.evaluate(() => {
      const k = document.querySelector(".mday.today .mcard");
      const z = [...k.querySelectorAll(".mc-ln")].find((x) => /📄/.test(x.innerText || ""));
      const b = z ? [...z.querySelectorAll("button")] : [];
      if (!b.length) return { ok: false, grund: "aucun bouton « entfernen » dans la ligne LN" };
      b[0].scrollIntoView({ block: "center" }); b[0].click();
      return { ok: true, text: (b[0].innerText || "").trim() };
    });
    etappen.push({ etappe: "entfernen", ...entf });
    if (!entf.ok) return { statut: "FAIL", lu: { etappen }, grund: entf.grund };
    const boite = await frageAbwarten(page, 8);
    if (!boite) return { statut: "FAIL", lu: { etappen }, grund: "« entfernen » n ouvre aucune boite de la maison : la suppression d une piece de paie doit demander le mot a taper" };
    const mot_ferme_le_bouton = boite.ok_zu;
    const f = await frageFuellen(page, "BE");
    await warten(300);
    const nachFuellen = await frageLesen(page);
    const ok = await frageOk(page);
    etappen.push({ etappe: "boite de danger", titel: boite.titel, mot_ferme_le_bouton, apres_saisie_ferme: nachFuellen && nachFuellen.ok_zu, rempli: f.gefuellt, clic_ok: ok.ok });
    if (!ok.ok) return { statut: "FAIL", lu: { etappen, boite }, grund: `le bouton de la boite ne se clique pas : ${ok.grund}` };
    const rEntf = await faktAbwarten(page, o, "ln-entfernen", leer, { ms: 15000 });
    if (!rEntf.ok) return { statut: "FAIL", lu: { etappen, ln: rEntf.lu && rEntf.lu.ln }, grund: `la ligne LN ne revient pas a « fehlt » apres la suppression (lu : « ${rEntf.lu && rEntf.lu.ln && rEntf.lu.ln.text} »)` };

    // (3) « hochladen » : le formulaire, puis une vraie piece jointe.
    const hoch = await page.evaluate(() => {
      const k = document.querySelector(".mday.today .mcard");
      const z = [...k.querySelectorAll(".mc-ln")].find((x) => /📄/.test(x.innerText || ""));
      const b = z ? [...z.querySelectorAll("button")] : [];
      if (b.length < 2) return { ok: false, grund: `la ligne LN porte ${b.length} bouton(s) au lieu de deux` };
      b[0].scrollIntoView({ block: "center" }); b[0].click();
      return { ok: true, text: (b[0].innerText || "").trim() };
    });
    etappen.push({ etappe: "hochladen", ...hoch });
    if (!hoch.ok) return { statut: "FAIL", lu: { etappen }, grund: hoch.grund };
    let formular = null;
    for (let i = 0; i < 20 && !formular; i++) {
      formular = await page.evaluate(() => {
        const m = [...document.querySelectorAll(".modal-bg .modal")].find((x) => !x.classList.contains("frage-box"));
        if (!m) return null;
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        return {
          titel: n((m.querySelector(".modal-h b") || {}).textContent),
          felder: [...m.querySelectorAll("input")].map((i2) => ({ wert: i2.value, nurlesen: !!i2.readOnly })),
          knoepfe: [...m.querySelectorAll(".m-actions button")].map((b) => n(b.innerText)),
        };
      });
      if (!formular) await warten(400);
    }
    if (!formular) return { statut: "FAIL", lu: { etappen }, grund: "« hochladen » n ouvre pas le formulaire (Baustelle, A-Nummer, Leistungszeitraum)" };
    etappen.push({ etappe: "formulaire du LN", ...formular });

    const eingabe = await page.$("input[type=file][accept*='pdf']") || await page.$("input[type=file]");
    if (!eingabe) return { statut: "FAIL", lu: { etappen, formular }, grund: "aucun champ de fichier (input[type=file]) dans l ecran du Plan : la piece ne peut pas etre jointe" };
    const datei = pngSchreiben("ln");
    await eingabe.uploadFile(datei);
    const rHoch = await faktAbwarten(page, o, "ln-hochladen", amber, { ms: 25000 });
    if (!rHoch.ok) {
      return {
        statut: "FAIL", lu: { etappen, ln: rHoch.lu && rHoch.lu.ln, toasts: rHoch.lu && rHoch.lu.toasts },
        grund: `la piece est jointe mais la ligne LN ne relit pas « hochgeladen » (pastille lue : ${JSON.stringify(rHoch.lu && rHoch.lu.ln && rHoch.lu.ln.chip)})`,
      };
    }
    const w = await schreibungenAbwarten(page, 90);
    return {
      statut: "PASS",
      lu: {
        schicht: { baustelle: start.lu.baustelle, uhrzeit: start.lu.uhrzeit, tag: start.lu.tag },
        etappen,
        chip_digital: chipDigital,
        chip_hochgeladen: rHoch.lu.ln.chip,
        ln_zeile_am_ende: rHoch.lu.ln.text,
        relu: rHoch.wie,
        schreibungen: w,
      },
    };
  },

  // ------------------------------------------------------------
  //  Plan › Anwesenheit melden (unterwegs / vor Ort / Feierabend)
  //
  //  Les trois boutons n existent que le jour meme. Chacun ECRASE le
  //  precedent (un seul etat a la fois) : la preuve est donc la classe
  //  « on » qui se deplace, relue apres chaque clic, et non trois etats
  //  cumules. On finit sur « 🏁 Feierabend », l etat de fin de journee.
  // ------------------------------------------------------------
  "mitarbeiter-anwesenheit": async (page, o) => {
    const start = await karteHolen(page);
    if (!start.ok) return { statut: "BLOCKED", lu: start.lu, grund: start.grund };
    if (!start.lu.anw || start.lu.anw.length < 3) {
      return {
        statut: "BLOCKED", lu: start.lu,
        grund: `la zone de presence (.anw-btns) n est pas sur la carte du jour (${start.lu.anw ? start.lu.anw.length : 0} bouton(s)) : elle n existe que le jour meme (isToday). Jour lu : « ${start.lu.tag} »`,
      };
    }
    const etappen = [];
    const pictos = ["🚗", "🟢", "🏁"];
    for (let i = 0; i < 3; i++) {
      const clic = await karteKlickG(page, ".mc-actions .anw-btns button.anw", i);
      if (!clic.ok) return { statut: "FAIL", lu: { etappen }, grund: `le bouton de presence n° ${i} ne se clique pas : ${clic.grund}` };
      const r = await faktAbwarten(page, o, `anwesenheit-${i}`, (x) => !!(x.anw && x.anw[i] && x.anw[i].on && x.anw.filter((b) => b.on).length === 1), { ms: 12000 });
      etappen.push({ rang: i, picto_attendu: pictos[i], bouton: clic.text, tombe_sur_le_bouton: clic.getroffen, etat_relu: r.lu && r.lu.anw, ok: r.ok, relu: r.wie });
      if (!r.ok) {
        return {
          statut: "FAIL", lu: { etappen },
          grund: `l etat « ${pictos[i]} » ne se relit pas sur la carte apres le clic (boutons lus : ${JSON.stringify(r.lu && r.lu.anw)})`,
        };
      }
    }
    const w = await schreibungenAbwarten(page, 60);
    const fin = await karteLesen(page);
    return {
      statut: "PASS",
      lu: {
        schicht: { baustelle: start.lu.baustelle, uhrzeit: start.lu.uhrzeit, tag: start.lu.tag },
        drei_meldungen: etappen,
        etat_final: fin.anw,
        schreibungen: w,
      },
    };
  },

  // ------------------------------------------------------------
  //  Plan › Team melden (Sakra)
  //
  //  Trois conditions, toutes dans le code : isToday, etre le Sakra DESIGNE
  //  de ce Kasten (une fonction 150 SA ou 175 SA W dans le meme bloc et le
  //  meme jour, lohn.js#isSakraFn), et que le Kasten porte au moins un autre
  //  homme. On cherche le bloc sur TOUTES les cartes du jour, pas seulement
  //  la premiere ; s il manque, le refus NOMME laquelle des trois conditions
  //  tombe, avec ce que la carte dit d elle-meme.
  // ------------------------------------------------------------
  "mitarbeiter-sakra-team": async (page, o) => {
    const vor = await vorbereiten(page);
    if (!vor.ok) return { statut: "BLOCKED", lu: null, grund: `l ecran du Plan n est pas atteint : ${vor.grund}` };
    const lage = await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sp = document.querySelector(".mday.today");
      if (!sp) return { karten: [], tag: null, grund: "aucune colonne du jour" };
      return {
        tag: n((sp.querySelector(".mday-h") || {}).innerText),
        karten: [...sp.querySelectorAll(".mcard")].map((k, i) => ({
          i,
          baustelle: n((k.querySelector(".mc-t b") || {}).textContent),
          uhrzeit: n((k.querySelector(".mc-time") || {}).textContent),
          funktion: n((k.querySelector(".tagfn") || {}).textContent),
          sakra: n((k.querySelector(".mc-sakra") || {}).innerText) || null,
          ich_bin_sakra: !!k.querySelector(".mc-sakra.self"),
          kollegen: n((k.querySelector(".mc-kollegen") || {}).innerText) || null,
          team_block: !!k.querySelector(".mc-team-meldung"),
          zeilen: [...k.querySelectorAll(".mc-team-row")].length,
        })),
      };
    });
    const ziel = lage.karten.find((k) => k.team_block && k.zeilen > 0);
    if (!ziel) {
      const warum = lage.karten.map((k) => {
        if (!k.sakra) return `carte « ${k.baustelle} ${k.uhrzeit} » (fonction ${k.funktion}) : aucun Sakra designe dans ce Kasten (aucune fonction 150 SA ni 175 SA W ce jour la dans ce bloc)`;
        if (!k.ich_bin_sakra) return `carte « ${k.baustelle} ${k.uhrzeit} » : le Sakra est un autre (« ${k.sakra} »), le bloc appartient a lui seul`;
        if (!k.kollegen) return `carte « ${k.baustelle} ${k.uhrzeit} » : Sakra oui, mais le Kasten ne porte aucun autre homme (l equipe est vide, le bloc ne se rend pas)`;
        return `carte « ${k.baustelle} ${k.uhrzeit} » : Sakra et collegues presents, et pourtant aucun « .mc-team-meldung »`;
      });
      return {
        statut: "BLOCKED",
        lu: lage,
        grund: `aucun bloc « ⭐ Team melden (Sakra) » sur les ${lage.karten.length} carte(s) du jour (« ${lage.tag} »). ${warum.join(" ; ") || "aucune carte du jour"}. Pour jouer cette fonction il faut, LE JOUR DU LAUF, un Kasten (meme Baustelle et memes heures) portant au moins deux hommes dont celui qui joue, avec la fonction 150 SA ou 175 SA W`,
      };
    }

    const etappen = [];
    // ATTENTION : `karteLesen` ne lit que la PREMIERE carte du jour ; le bloc
    // d equipe peut vivre sur une autre. On relit donc la ligne d equipe de
    // LA carte trouvee, par son rang, et jamais par le releve general.
    const teamZeileLesen = (i) => page.evaluate((k2) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const k = [...document.querySelectorAll(".mday.today .mcard")][k2];
      const r = k && k.querySelector(".mc-team-row");
      if (!r) return null;
      return {
        wer: n((r.querySelector("span") || {}).innerText),
        knoepfe: [...r.querySelectorAll("button.anw")].map((b) => ({ text: n(b.innerText), on: b.classList.contains("on") })),
      };
    }, i);
    const teamAbwarten = async (i, rang, ms = 12000) => {
      const fin = Date.now() + ms;
      let z = await teamZeileLesen(i);
      const gut = (x) => !!(x && x.knoepfe[rang] && x.knoepfe[rang].on);
      while (!gut(z) && Date.now() < fin) { await warten(500); z = await teamZeileLesen(i); }
      return { ok: gut(z), zeile: z };
    };
    // On finit sur « 🟢 anwesend » : le Sakra MELDE, et l etat juste d un
    // coequipier present est celui-la. « 🔴 abwesend » se joue d abord.
    for (const [rang, picto] of [[1, "🔴"], [0, "🟢"]]) {
      const clic = await page.evaluate(({ i, rang }) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const k = [...document.querySelectorAll(".mday.today .mcard")][i];
        const r = k && k.querySelector(".mc-team-row");
        const b = r ? [...r.querySelectorAll("button.anw")][rang] : null;
        if (!b) return { ok: false, grund: `aucun bouton de rang ${rang} dans la premiere ligne d equipe` };
        if (b.disabled) return { ok: false, grund: `le bouton de rang ${rang} est desactive` };
        b.scrollIntoView({ block: "center" }); b.click();
        return { ok: true, text: n(b.innerText) };
      }, { i: ziel.i, rang });
      if (!clic.ok) return { statut: "FAIL", lu: { lage, etappen }, grund: clic.grund };
      let r = await teamAbwarten(ziel.i, rang, 12000);
      if (!r.ok) {
        // Meme discipline qu ailleurs : la file d ecriture d abord, le
        // verdict ensuite. Ici la Meldung ecrit AUSSI une ligne de Verlauf
        // (durchfuehrungRepository.sakraMeldung), donc elle prend son temps.
        const attente = await schreibungenAbwarten(page, 60);
        if (o && o.mesure) o.mesure(`be:sakra-team-${rang}:schreibungen`, attente);
        r = await teamAbwarten(ziel.i, rang, 8000);
      }
      etappen.push({ rang, picto, bouton: clic.text, ligne_relue: r.zeile, ok: r.ok });
      if (!r.ok) {
        return { statut: "FAIL", lu: { lage, etappen }, grund: `la ligne d equipe ne relit pas l etat « ${picto} » apres le clic (lu : ${JSON.stringify(r.zeile)})` };
      }
    }
    const w = await schreibungenAbwarten(page, 60);
    const fin = await teamZeileLesen(ziel.i);
    return { statut: "PASS", lu: { carte: ziel, deux_meldungen: etappen, equipe_relue: fin, schreibungen: w } };
  },

  // ------------------------------------------------------------
  //  Plan › Problem auf dieser Baustelle melden
  //
  //  Le message n a AUCUNE trace sur la carte : il part dans `state:msgs`
  //  avec le theme « problem ». Sa seule relecture cote Mitarbeiter est le
  //  fil « Disposition » de l onglet Chat, et c est la qu on va la chercher.
  //  Le texte porte un marqueur unique : un rejeu ne relit pas le message du
  //  tour precedent.
  // ------------------------------------------------------------
  "mitarbeiter-problem-melden": async (page, o) => {
    const start = await karteHolen(page);
    if (!start.ok) return { statut: "BLOCKED", lu: start.lu, grund: start.grund };
    if (!start.lu.problem_knoepfe.length) {
      return { statut: "BLOCKED", lu: start.lu, grund: "aucun bouton « .btn-problem » sur la carte du jour : ces deux portes ne paraissent que sur une Schicht qui a reellement lieu (geplanteSchicht)" };
    }
    const m = marke("PROBLEM");
    const text = `${m} · Absperrmaterial defekt, Zufahrt halbseitig blockiert`;
    const clic = await karteKlickG(page, "button.btn-problem", 0);
    if (!clic.ok) return { statut: "FAIL", lu: start.lu, grund: `le bouton « Problem melden » ne se clique pas : ${clic.grund}` };

    let modal = null;
    for (let i = 0; i < 20 && !modal; i++) {
      modal = await page.evaluate(() => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const mm = [...document.querySelectorAll(".modal-bg .modal")].find((x) => !x.classList.contains("frage-box") && x.querySelector("textarea"));
        if (!mm) return null;
        return { titel: n((mm.querySelector(".modal-h b") || {}).textContent), label: n((mm.querySelector(".lbl") || {}).textContent), knoepfe: [...mm.querySelectorAll(".m-actions button")].map((b) => n(b.innerText)) };
      });
      if (!modal) await warten(400);
    }
    if (!modal) {
      const boite = await frageLesen(page);
      if (boite) await frageAbbrechen(page);
      return { statut: "FAIL", lu: { clic, boite }, grund: `le premier « .btn-problem » n a pas ouvert le modal libre du Problem${boite ? ` mais la boite « ${boite.titel} » (annulee)` : ""}` };
    }
    const gefuellt = await page.evaluate((t) => {
      const mm = [...document.querySelectorAll(".modal-bg .modal")].find((x) => !x.classList.contains("frage-box") && x.querySelector("textarea"));
      const ta = mm && mm.querySelector("textarea");
      if (!ta) return { ok: false, grund: "aucun champ de texte dans le modal du Problem" };
      const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set;
      ta.focus(); setter.call(ta, t);
      ta.dispatchEvent(new Event("input", { bubbles: true }));
      ta.dispatchEvent(new Event("change", { bubbles: true }));
      return { ok: true };
    }, text);
    if (!gefuellt.ok) return { statut: "FAIL", lu: { modal }, grund: gefuellt.grund };
    await warten(300);
    const senden = await seiteKlickG(page, ".modal-bg .modal .m-actions .btn-prim");
    if (!senden.ok) return { statut: "FAIL", lu: { modal }, grund: `le bouton « Jetzt melden » ne se clique pas : ${senden.grund}` };

    const zu = await page.evaluate(() => !document.querySelector(".modal-bg")).catch(() => false);
    const w = await schreibungenAbwarten(page, 60);
    const blase = await imFilPruefen(page, m, 25);
    if (!blase.ok) {
      return {
        statut: "FAIL", lu: { modal, envoye: senden, modal_ferme: zu, dernieres_bulles: blase.letzte },
        grund: `le message ne se relit pas dans le fil « Disposition » du Mitarbeiter (${blase.anzahl} bulle(s) lues) : le marqueur « ${m} » est introuvable`,
      };
    }
    return {
      statut: "PASS",
      lu: {
        schicht: { baustelle: start.lu.baustelle, uhrzeit: start.lu.uhrzeit, tag: start.lu.tag },
        modal, texte_pose: text, bulle_relue: blase.treffer, schreibungen: w,
      },
    };
  },

  // ------------------------------------------------------------
  //  Plan › « Kann nicht — Einsatzleitung informieren » (Absage)
  //
  //  Le second « .btn-problem » de la carte. Motif Pflicht : on PROUVE que
  //  le bouton reste ferme tant que le champ est vide, puis on saisit, puis
  //  on envoie. Et on relit deux faits, pas un : le message dans le fil, ET
  //  la pastille de la Schicht INCHANGEE, puisque la fiche dit que ce geste
  //  n ecrit rien dans state:conf2.
  // ------------------------------------------------------------
  "mitarbeiter-kann-nicht": async (page, o) => {
    const start = await karteHolen(page);
    if (!start.ok) return { statut: "BLOCKED", lu: start.lu, grund: start.grund };
    if (start.lu.problem_knoepfe.length < 2) {
      return {
        statut: "BLOCKED", lu: start.lu,
        grund: `la carte du jour ne porte que ${start.lu.problem_knoepfe.length} bouton « .btn-problem » : « Kann nicht » est le second, et il ne parait que sur une Schicht qui a reellement lieu`,
      };
    }
    const pilleVorher = start.lu.bst_pille;
    const m = marke("ABSAGE");
    const clic = await karteKlickG(page, "button.btn-problem", 1);
    if (!clic.ok) return { statut: "FAIL", lu: start.lu, grund: `le bouton « Kann nicht » ne se clique pas : ${clic.grund}` };
    const boite = await frageAbwarten(page, 10);
    if (!boite) {
      return { statut: "FAIL", lu: { clic }, grund: "« Kann nicht » n ouvre aucune boite de la maison : le motif est pourtant obligatoire (frage + eingabe.pflicht)" };
    }
    const pflicht = { titel: boite.titel, bouton_ferme_sans_motif: boite.ok_zu, champs: boite.felder };
    await frageFuellen(page, `${m} · Auto in der Werkstatt, ich schaffe es nicht bis zur Baustelle`);
    await warten(300);
    const nach = await frageLesen(page);
    const ok = await frageOk(page);
    if (!ok.ok) return { statut: "FAIL", lu: { pflicht, apres_saisie: nach }, grund: `le bouton « Absagen » ne se clique pas : ${ok.grund}` };
    const w = await schreibungenAbwarten(page, 60);
    const blase = await imFilPruefen(page, m, 25);
    if (!blase.ok) {
      return {
        statut: "FAIL", lu: { pflicht, apres_saisie: nach, dernieres_bulles: blase.letzte },
        grund: `l Absage ne se relit pas dans le fil « Disposition » (${blase.anzahl} bulle(s)) : le marqueur « ${m} » est introuvable`,
      };
    }
    // La carte, relue APRES le retour du fil : une lecture faite sur un plan
    // pas encore rendu dirait « pastille vide » et accuserait l app d avoir
    // change un statut qu elle n a pas touche.
    const fin = await karteAbwarten(page, (x) => !!x.gefunden, 10000);
    if (!fin.gefunden) {
      return {
        statut: "BLOCKED",
        lu: { pflicht_du_motif: pflicht, bulle_relue: blase.treffer, carte: fin },
        grund: `l Absage se relit dans le fil, mais la carte du jour n est plus lisible pour verifier que le statut de la Schicht n a PAS bouge : ${fin.grund}`,
      };
    }
    const pilleGleich = NORM(fin.bst_pille) === NORM(pilleVorher);
    return {
      statut: pilleGleich ? "PASS" : "FAIL",
      lu: {
        schicht: { baustelle: start.lu.baustelle, uhrzeit: start.lu.uhrzeit, tag: start.lu.tag },
        pflicht_du_motif: pflicht,
        bouton_apres_saisie: nach && { ok_text: nach.ok_text, ok_zu: nach.ok_zu },
        bulle_relue: blase.treffer,
        pille_avant: pilleVorher,
        pille_apres: fin.bst_pille,
        schreibungen: w,
      },
      grund: pilleGleich ? undefined : `l Absage a change le statut de la Schicht (« ${pilleVorher} » puis « ${fin.bst_pille} ») : la fiche dit que ce geste n ecrit PAS dans state:conf2, c est une alerte texte`,
    };
  },

  // ------------------------------------------------------------
  //  Plan › PSA & Kleidung, case « vollständig »
  //
  //  La coche est persistee (state:psaq) : la preuve n est donc pas la case
  //  qui devient noire, c est la case qui est ENCORE noire apres un
  //  rechargement de la page, volet rouvert. C est la seule lecture qui
  //  distingue une ecriture partie d un etat local qui n a jamais quitte le
  //  navigateur.
  // ------------------------------------------------------------
  "mitarbeiter-psa": async (page, o) => {
    const start = await karteHolen(page);
    if (!start.ok) return { statut: "BLOCKED", lu: start.lu, grund: start.grund };
    if (!start.lu.psa.volets.length) {
      return { statut: "BLOCKED", lu: start.lu, grund: "aucun volet « .mc-acc button.acc » sur la carte du jour : le volet PSA & Kleidung n est pas rendu" };
    }
    const oeffnen = async () => {
      const auf = await page.evaluate(() => {
        const k = document.querySelector(".mday.today .mcard");
        const b = k && k.querySelector(".mc-acc button.acc");
        if (!b) return { ok: false, grund: "aucun volet PSA" };
        if (!b.classList.contains("open")) { b.scrollIntoView({ block: "center" }); b.click(); }
        return { ok: true, text: (b.innerText || "").replace(/\s+/g, " ").trim() };
      });
      await warten(600);
      return auf;
    };
    const auf = await oeffnen();
    if (!auf.ok) return { statut: "BLOCKED", lu: start.lu, grund: auf.grund };
    let lu = await karteAbwarten(page, (x) => !!(x.psa && x.psa.haken.da), 8000);
    if (!(lu.psa && lu.psa.haken.da)) {
      return { statut: "FAIL", lu: { psa: lu.psa }, grund: "le volet PSA s ouvre mais ne porte aucune case « PSA vollständig » (.mc-acc label.chk input[type=checkbox])" };
    }
    const liste = await page.evaluate(() => {
      const k = document.querySelector(".mday.today .mcard");
      return [...k.querySelectorAll(".mc-acc .acc-list li")].map((l) => (l.innerText || "").replace(/\s+/g, " ").trim()).slice(0, 20);
    });

    // Un rejeu retrouve la case deja cochee : on la decoche, on relit, puis
    // on la recoche. Le geste de la fiche est le meme, et la preuve devient
    // un CHANGEMENT relu, jamais un etat trouve tel quel.
    const etappen = [];
    if (lu.psa.haken.an) {
      const c = await karteKlickG(page, ".mc-acc label.chk input[type=checkbox]");
      etappen.push({ etappe: "decocher (rejeu)", ...c });
      lu = await karteAbwarten(page, (x) => !!(x.psa && x.psa.haken.da && !x.psa.haken.an), 8000);
      if (!lu.psa || lu.psa.haken.an) return { statut: "FAIL", lu: { psa: lu.psa, etappen }, grund: "la case cochee ne se decoche pas" };
    }
    const c = await karteKlickG(page, ".mc-acc label.chk input[type=checkbox]");
    etappen.push({ etappe: "cocher", ...c });
    if (!c.ok) return { statut: "FAIL", lu: { psa: lu.psa, etappen }, grund: c.grund };
    const r = await faktAbwarten(page, o, "psa", (x) => !!(x.psa && x.psa.haken.da && x.psa.haken.an), { ms: 12000 });
    if (!r.ok) return { statut: "FAIL", lu: { psa: r.lu && r.lu.psa, etappen }, grund: "la case ne se relit pas cochee apres le clic" };
    const labelMitHaken = r.lu.psa.haken.label;
    const w = await schreibungenAbwarten(page, 60);

    // La preuve de persistance : rechargement, volet rouvert, case relue.
    let nachReload = null;
    try {
      await page.reload({ waitUntil: "networkidle2" });
      await warten(1500);
      const v = await vorbereiten(page);
      if (v.ok) { await oeffnen(); nachReload = (await karteAbwarten(page, (x) => !!(x.psa && x.psa.haken.da), 10000)).psa; }
      else nachReload = { fehler: v.grund };
    } catch (e) { nachReload = { fehler: String((e && e.message) || e).slice(0, 120) }; }

    const bleibt = !!(nachReload && nachReload.haken && nachReload.haken.an);
    return {
      statut: bleibt ? "PASS" : "FAIL",
      lu: {
        schicht: { baustelle: start.lu.baustelle, uhrzeit: start.lu.uhrzeit, tag: start.lu.tag },
        volet: auf.text,
        psa_liste: liste,
        etappen,
        case_apres_clic: r.lu.psa.haken,
        label_avec_haken: labelMitHaken,
        case_apres_rechargement: nachReload,
        schreibungen: w,
      },
      grund: bleibt ? undefined : `la case est cochee a l ecran mais ne se relit pas apres rechargement (lu : ${JSON.stringify(nachReload)}) : l ecriture de state:psaq n a pas pris`,
    };
  },

  // ------------------------------------------------------------
  //  Plan › Notfall (112, GF anrufen, Standort senden)
  //
  //  Les deux numeros sont des LIENS : on les relit, on ne les compose pas
  //  (un « tel: » ouvrirait un programme hors de l app). Le troisieme geste,
  //  lui, ecrit : il demande la position au navigateur et envoie un message
  //  « problem » avec un lien de carte. On donne donc une position au
  //  navigateur de mesure (Emulation, jamais l app), on clique, et on relit
  //  le message dans le fil de la Disposition. Sans position accordee, le
  //  geste rend BLOCKED en nommant ce qui manque, jamais un vert.
  //
  //  PRUDENCE SUR LES DONNEES : le numero de la Geschäftsführung n est pas
  //  recopie dans le rapport ; on note sa PRESENCE et rien d autre.
  // ------------------------------------------------------------
  "mitarbeiter-notfall": async (page, o) => {
    const vor = await vorbereiten(page);
    if (!vor.ok) return { statut: "BLOCKED", lu: null, grund: `l ecran du Plan n est pas atteint : ${vor.grund}` };
    const bloc = await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const b = document.querySelector(".notfall");
      if (!b) return null;
      const liens = [...b.querySelectorAll("a")].map((a) => ({ href: String(a.getAttribute("href") || ""), text: n(a.innerText) }));
      const knopf = b.querySelector("button");
      return {
        titel: n((b.querySelector("b") || {}).innerText),
        notruf: liens.find((l) => l.href === "tel:112") || null,
        gf_link_vorhanden: liens.some((l) => /^tel:\+/.test(l.href)),
        gf_link_text: n((liens.find((l) => /^tel:\+/.test(l.href)) || {}).text) || null,
        knopf: knopf ? { text: n(knopf.innerText), aus: !!knopf.disabled } : null,
      };
    });
    if (!bloc) return { statut: "BLOCKED", lu: null, grund: "aucune section « .notfall » en bas de l onglet Plan" };
    if (!bloc.notruf) {
      return { statut: "FAIL", lu: bloc, grund: "la section Notfall ne porte aucun lien « tel:112 » : le numero d urgence n est pas composable" };
    }
    if (!bloc.knopf) {
      return { statut: "BLOCKED", lu: bloc, grund: "la section Notfall ne porte aucun bouton « 📍 Meinen Standort senden »" };
    }
    if (bloc.knopf.aus) {
      return { statut: "BLOCKED", lu: bloc, grund: `le bouton d envoi de position est desactive (« ${bloc.knopf.text} ») : c est le verrou de la vue empruntee (n°303), le compte joue n est pas le sien` };
    }

    // La position vient du navigateur de mesure, pas de l application. Elle
    // porte un dernier chiffre qui change a chaque lancement : c est lui qui
    // distingue CE message du « NOTFALL-STANDORT » d un tour precedent.
    // `String(lat)` et non `toFixed` : l app ecrit la coordonnee telle que JS
    // l imprime, et « 49.87400 » ne se lirait pas dans « 49.874 ».
    const lat = Number((49.8728 + (Date.now() % 900) / 100000).toFixed(5));
    const lon = 8.6512;
    const latText = String(lat);
    const koordinaten = `${latText},${lon}`;
    let position = { ok: false };
    try {
      const ctx = page.browserContext();
      const origine = new URL(o.base).origin;
      if (ctx && ctx.overridePermissions) await ctx.overridePermissions(origine, ["geolocation"]);
      await page.setGeolocation({ latitude: lat, longitude: lon, accuracy: 20 });
      position = { ok: true, lat: latText, lon };
    } catch (e) {
      position = { ok: false, fehler: String((e && e.message) || e).slice(0, 140) };
    }

    const clic = await seiteKlickG(page, ".notfall button");
    if (!clic.ok) return { statut: "FAIL", lu: { bloc, position }, grund: `le bouton d envoi de position ne se clique pas : ${clic.grund}` };
    await warten(1500);
    const toasts = await page.evaluate(() => [...document.querySelectorAll(".toasts .toast")].map((t) => ({ text: (t.innerText || "").replace(/\s+/g, " ").trim(), typ: t.getAttribute("data-typ") })));
    const w = await schreibungenAbwarten(page, 60);
    // On cherche la bulle par les COORDONNEES de ce lancement, pas par le mot
    // « NOTFALL-STANDORT » : celui-la, un tour precedent l a peut-etre deja
    // ecrit, et la recette relirait son propre passe (REZEPTE §7.17).
    const blase = await imFilPruefen(page, koordinaten, 25);
    const juste = blase.ok && /NOTFALL-STANDORT/.test(String(blase.treffer.text));
    if (!juste) {
      if (!position.ok || toasts.some((t) => t.typ === "warn")) {
        return {
          statut: "BLOCKED",
          lu: { bloc, position, toasts, dernieres_bulles: blase.letzte },
          grund: `le navigateur de mesure n a pas rendu de position au geste (${position.ok ? "position posee par Emulation" : "position refusee : " + position.fehler}) ; l ecran a repondu ${JSON.stringify(toasts)}. Les deux numeros sont relus, l envoi de position reste a jouer sur un navigateur qui accorde la geolocalisation`,
        };
      }
      return {
        statut: "FAIL",
        lu: { bloc, position, toasts, dernieres_bulles: blase.letzte },
        grund: `la position a ete accordee et le clic pose, mais aucun message « NOTFALL-STANDORT » portant ${latText} ne se relit dans le fil de la Disposition (${blase.anzahl} bulle(s))`,
      };
    }
    return {
      statut: "PASS",
      lu: {
        titre: bloc.titel,
        notruf_112: bloc.notruf,
        gf_anrufen: { lien_present: bloc.gf_link_vorhanden, libelle: bloc.gf_link_text, numero: "non recopie (donnee de la maison)" },
        bouton_position: bloc.knopf,
        position_posee: position,
        bulle_relue: blase.treffer,
        toasts,
        schreibungen: w,
      },
    };
  },
};
