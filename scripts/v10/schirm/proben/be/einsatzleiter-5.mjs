// ============================================================
//  BLOC BE · einsatzleiter · lot 5 — 4 fonction(s) du document.
//
//  Chaque cle de GESTE est une ANCRE du document d Abbildung. La fonction
//  joue cette fonction-la a l ecran, RELIT ce qu elle vient de poser, et
//  rend { statut, lu, grund } : PASS seulement quand l ecran redit le fait,
//  FAIL quand il le contredit, BLOCKED quand l ecran n offre pas le geste.
//
//   S38  einsatzleiter-lohn-suivi-lecture  Lohn (automatisch) — suivi Büro/Baustelle, en lecture, jamais le taux (Q23)
//   S38  einsatzleiter-postfach-foto  Baustellen-Postfach — ajouter/valider une photo de chantier
//   S39  einsatzleiter-todos-meine-aufgaben  Meine Aufgaben — le coin todo (trois sources, répondre avec Frist)
//   S39  einsatzleiter-todos-ziele-bericht  Meine Aufgaben › Ziele & Bericht — lire ses objectifs, signaler un fait accompli, rendre compte
// ============================================================
//
//  CE QUE CE LOT A APPRIS DES SOURCES, ET QUI COMMANDE CHAQUE GESTE.
//
//  1. LA LANGUE N EST PAS UNE PREUVE. Tout libelle de ces quatre ecrans passe
//     par `tt()` et l affichage est propre au POSTE (`josan:anzeige`). On vise
//     donc des CLASSES (`kf-chip`, `pf-foto`, `uk-name`, `frage-box`), des
//     PICTOGRAMMES de section (`.sec-n` porte « 🗒️ », « 🎯 », « 📤 », « ➕ »,
//     « 📷 » — jamais traduits) et des `data-testid` quand l app en pose
//     (`meine-berichte`). Aucun mot allemand ne tranche un verdict ici.
//
//  2. UN STATUT SE LIT DANS SA PASTILLE, JAMAIS DANS UN BOUTON. La carte d une
//     Aufgabe porte sa couleur sur elle-meme (`"kf-item " + statusInfo(status)
//     .farbe`, TodoEcke.jsx) : `blau` = en travail, `gruen` = erledigt. Le
//     bouton « ✓ Erledigt », lui, PROPOSE le geste et reste ecrit sur la carte
//     tant qu elle n est pas close. On lit donc la classe de la carte.
//
//  3. UN CLIC QUI OUVRE UNE QUESTION NE REND NI ERREUR NI COMPTE. Deux gestes
//     de ce lot passent par `frage()` (`lib/frage.js` → `Bestaetigen.jsx`) :
//     la Rückmeldung d un Ziel, la corbeille d une Aufgabe. On attend la boite
//     `.modal.frage-box`, on REMPLIT TOUT CE QU ELLE DEMANDE, on clique son
//     `.m-actions button.btn-prim`, on attend que la boite PARTE, et seulement
//     ensuite on relit la liste.
//
//     « TOUT CE QU ELLE DEMANDE » vaut DEUX champs depuis que le motif est
//     obligatoire sur les gestes destructeurs, et ils portent la MEME classe
//     `.frage-voll` (Bestaetigen.jsx:105-124). Un seul discriminateur ne depend
//     d aucune langue : le champ du MOT est toujours un `input` portant
//     `autocapitalize="characters"` ; le champ du MOTIF est un `textarea`, ou
//     un `input` SANS cet attribut — et dans le DOM il vient TOUJOURS en
//     premier. Le mot a taper se lit dans le `placeholder` de son champ
//     (l.124), jamais dans le libelle, qui passe par `tt()`.
//
//     ET LE MOTIF DEVIENT UNE TRACE. On y ecrit la marque du lot, l ancre
//     jouee et le jour de la page : `onOk(freitext)` (l.150) porte ce texte
//     jusqu au Verlauf et aux cartes, si bien qu au tour suivant la recette
//     reconnait SON propre geste au lieu d en poser un second.
//
//     ENFIN, ON NE FORCE JAMAIS. Le bouton porte `disabled` tant que `frei`
//     est faux (l.145), et son `title` nomme CE QUI MANQUE (l.146-149). Si,
//     apres avoir rempli, il reste ferme, c est un FAIT : on rend le motif,
//     les champs restes vides et ce titre — jamais un clic force, jamais un
//     appel a la porte du magasin par-dessus l ecran.
//
//  4. ON MESURE L EFFET APRES UN AUTRE APPEL. Armer et lire dans le meme bloc
//     synchrone mesure l etat d AVANT : chaque clic est suivi d une relecture
//     separee, en boucle, jusqu a ce que l ecran ait fini d ecrire.
//
//  5. LE MOT DE L APP SE RAMASSE PENDANT L ATTENTE, JAMAIS APRES (second
//     tour, 17.09). Un toast « ok » vit 2,6 s (TOAST_MS, App.jsx:2292) : le
//     lire une fois l effet manque, 30 s plus tard, c est lire un ecran muet.
//     Quand une ecriture ne se relit pas, ce mot-la est le seul qui separe
//     « la porte a refuse » (le message de l erreur, `wrap` TodoEcke.jsx:510-
//     513) de « la porte a ecrit et l ecran n a pas relu » (« ✓ … »). On le
//     ramasse donc a chaque tour de la boucle qui attend l effet.
// ============================================================
import { writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  warten, baustelleName, schreibungenAbwarten, DATENSATZ,
} from "../_vt2609-kampagne.mjs";
import { naviZu, evaluateGeduldig } from "../_a9-navi.mjs";
import { waehlen, wahlOptionenLesen } from "../_hauswahl.mjs";

// ------------------------------------------------------------
//  AUDIT DU 08.10.2026 (lot 1) · TROIS LISTES DE CE LOT SONT DES JOSANWAHL
//  (clause 459), et leurs gestes cherchaient la balise `select` :
//   · la Baustelle du Baustellen-Postfach (BaustellenPostfach.jsx l.1056,
//     dans le `label` « 🗂 Baustelle » de `.plan-toolbar`) ;
//   · le « Stand » d une ligne du Datencenter (DatencenterView.jsx l.600) :
//     ses options suivent BEARB_STATUS (datencenter/logic.js l.141, neu,
//     in_bearbeitung, bearbeitet, archiviert), libelle « <ic> <label> »
//     traduit ; « bearbeitet » est donc le RANG 2, et seul « ✓ » le dit
//     sans dependre de la langue (BEARB_META l.145) ;
//   · la Prioritaet du formulaire de Ziel (voir plus bas).
//  Les options n existent que feuille ouverte, leur valeur jamais : le rang
//  et le libelle relu sur le bouton remplacent la valeur.
// ------------------------------------------------------------
const POSTFACH_BST = { sel: ".ln-mgmt .plan-toolbar label", hat: "select, .jw-knopf", text: "Baustelle", genau: false, selbst: true };
const DC_STAND_RANG = { neu: 0, in_bearbeitung: 1, bearbeitet: 2, archiviert: 3 };
const DC_STAND_ICON = { neu: "●", in_bearbeitung: "◐", bearbeitet: "✓", archiviert: "📦" };

/** Pose un repere sur LA ligne du Datencenter qui porte `datei`, pour que la
 *  liste « Stand » se vise dans cette ligne et nulle part ailleurs. */
const dcZeileMarkieren = (page, datei) => evaluateGeduldig(page, (d) => {
  const n2 = (s) => String(s || "").replace(/\s+/g, " ").trim();
  document.querySelectorAll("[data-be-ziel=\"dc-zeile\"]").forEach((x) => x.removeAttribute("data-be-ziel"));
  const tr = [...document.querySelectorAll("table.tbl tbody tr")].find((r) => n2(r.innerText).includes(d));
  if (!tr) return false;
  tr.setAttribute("data-be-ziel", "dc-zeile");
  return true;
}, datei);

// ------------------------------------------------------------
//  LES OUTILS DE CE LOT — ecrits ici, parce qu ils appartiennent a ces quatre
//  ecrans-la. Aucun fichier partage n est touche.
// ------------------------------------------------------------

/** Attend qu une lecture rende quelque chose de vrai, ou rend null au cap.
 *  Doctrine B : la saisie reste et attend, le serveur converge — une ligne
 *  peut n arriver que quelques secondes apres le clic (REZEPTE §7.7). */
async function bisWahr(lire, sekunden = 30, pas = 700) {
  const fin = Date.now() + sekunden * 1000;
  for (;;) {
    let v = null;
    try { v = await lire(); } catch { v = null; }
    if (v) return v;
    if (Date.now() >= fin) return null;
    await warten(pas);
  }
}

/** Le clic sur UNE feuille designee par un chemin CSS. Rend ce qui a ete
 *  clique (balise, texte, position), ou null. On refuse un element desactive
 *  ou de taille nulle : un clic qui ne peut rien faire n est pas un clic. */
const klickSel = (page, sel, nth = 0) => evaluateGeduldig(page, ({ sel, nth }) => {
  const els = [...document.querySelectorAll(sel)].filter((e) => {
    if (e.disabled || e.getAttribute("aria-disabled") === "true") return false;
    const r = e.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  });
  const feuilles = els.filter((e) => !els.some((o) => o !== e && e.contains(o)));
  const el = (feuilles.length ? feuilles : els)[nth];
  if (!el) return null;
  el.scrollIntoView({ block: "center", behavior: "instant" });
  const r = el.getBoundingClientRect();
  el.click();
  return {
    tag: el.tagName, text: (el.innerText || "").replace(/\s+/g, " ").trim().slice(0, 90),
    x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2),
    im_bild: r.top >= 0 && r.left >= 0 && r.bottom <= window.innerHeight && r.right <= window.innerWidth,
  };
}, { sel, nth });

/** Le meme clic, mais BORNE A UNE SECTION reperee par le pictogramme de son
 *  `.sec-n` — le seul repere d une section que l i18n ne touche pas.
 *  `enthaelt` : un des selecteurs que la section doit contenir pour etre la
 *  bonne quand deux sections partagent le meme pictogramme (le Postfach en a
 *  deux qui portent « 📷 » : MATERIAL VOR ORT et FOTOS). */
const klickInSektion = (page, ic, sel, { txt = null, enthaelt = null, nth = 0 } = {}) =>
  evaluateGeduldig(page, ({ ic, sel, txt, enthaelt, nth }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    let secs = [...document.querySelectorAll("section.sec")]
      .filter((s) => n((s.querySelector(".sec-n") || {}).innerText) === ic);
    if (enthaelt) {
      const mieux = secs.filter((s) => s.querySelector(enthaelt));
      if (mieux.length) secs = mieux; else secs = secs.slice(-1);
    }
    const sec = secs[0];
    if (!sec) return { ok: false, grund: `aucune section dont .sec-n vaut « ${ic} »` };
    const els = [...sec.querySelectorAll(sel)].filter((e) => {
      if (e.disabled || e.getAttribute("aria-disabled") === "true") return false;
      if (txt && !n(e.innerText).includes(txt)) return false;
      const r = e.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    });
    const feuilles = els.filter((e) => !els.some((o) => o !== e && e.contains(o)));
    const el = (feuilles.length ? feuilles : els)[nth];
    if (!el) return { ok: false, grund: `aucun « ${sel} »${txt ? ` portant « ${txt} »` : ""} dans la section « ${ic} »` };
    el.scrollIntoView({ block: "center", behavior: "instant" });
    el.click();
    return { ok: true, tag: el.tagName, text: n(el.innerText).slice(0, 90) };
  }, { ic, sel, txt, enthaelt, nth });

/** Pose une valeur dans un champ (input / textarea / select) par les setters
 *  natifs, pour que React la voie. Rend la valeur posee, ou false. */
const wertSetzen = (page, sel, wert, nth = 0) => evaluateGeduldig(page, ({ sel, wert, nth }) => {
  const el = [...document.querySelectorAll(sel)]
    .filter((e) => e.getBoundingClientRect().height > 0 || e.type === "file")[nth];
  if (!el) return false;
  el.scrollIntoView({ block: "center", behavior: "instant" });
  // CLAUSE 459 — une JosanWahl est un BOUTON : le setter de
  // HTMLInputElement y poserait une propriete "value" que personne ne lit,
  // et ce poseur rendrait VRAI pour un geste qui n a rien fait. On LEVE,
  // avec le motif et le bon outil (_hauswahl.mjs).
  if (el.classList && (el.classList.contains("jw-knopf") || el.classList.contains("jw"))) {
    throw new Error("CLAUSE 459 : l element vise est une liste de choix de la maison (JosanWahl), pas un champ. "
      + "Sa valeur ne se pose pas par un setter : il faut ouvrir sa feuille et cliquer une option. "
      + "Appeler waehlen()/lireWahl() de scripts/v10/schirm/proben/_hauswahl.mjs.");
  }
  const proto = el.tagName === "SELECT" ? HTMLSelectElement.prototype
    : el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
  if (el.tagName === "SELECT") {
    const o = [...el.options].find((x) => x.value === String(wert))
      || [...el.options].find((x) => (x.text || "").includes(String(wert)));
    if (!o) return false;
    setter.call(el, o.value);
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return o.value;
  }
  el.focus();
  setter.call(el, String(wert));
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  return String(wert);
}, { sel, wert, nth });

/** LA MARQUE DE CE LOT. Elle est deja le prefixe de tout ce que la recette
 *  fabrique (« BE-EL5 Kontrollgang Baustelle », « be-el5-foto-… ») : le motif
 *  la reprend, pour que le geste destructeur se retrouve dans le Verlauf sous
 *  le meme nom que l objet qu il retire. */
const MARKE = "BE-EL5";

/** Le texte a poser dans le champ « Grund » : marque, ancre jouee, jour de la
 *  page. Le jour est LU dans la page (`heuteDerSeite`) et jamais ecrit en dur —
 *  l horloge du lauf est la seule autorite du temps ici. */
async function motivText(page, anker, zusatz = null) {
  let tag = null;
  try { tag = await heuteDerSeite(page); } catch { tag = null; }
  return [zusatz, MARKE, anker, tag].filter(Boolean).join(" · ");
}

/** La boite de la maison, repondue OUI. Un geste arrete sur une question ne
 *  rend ni erreur ni compte : on attend la boite, on remplit TOUT ce qu elle
 *  demande (le motif obligatoire, et le mot de securite quand elle en exige
 *  un), on mesure le bouton dans un APPEL SEPARE — armer et lire dans le meme
 *  bloc synchrone mesurerait l etat d avant —, on confirme, et on attend qu
 *  elle PARTE avant de relire quoi que ce soit.
 *
 *  `anker` : l ancre du geste, qui entre dans le motif et en fait une trace.
 *  `text`  : un motif propre au geste, place devant la marque quand la boite
 *            capture une VRAIE phrase (la Rückmeldung d un Ziel). */
async function frageJa(page, { text = null, anker = null, sekunden = 12 } = {}) {
  // CE QUE LA BOITE DEMANDE, releve par sa STRUCTURE — aucun mot allemand ne
  // tranche ici (tout libelle passe par `tt()`, la maison parle six langues).
  // Les deux champs partagent `.frage-voll` : le champ du MOT est l `input`
  // qui porte `autocapitalize="characters"` (Bestaetigen.jsx:121), le champ du
  // MOTIF est l autre — `textarea` (l.105) ou `input` sans cet attribut
  // (l.109) — et dans le DOM il vient TOUJOURS avant.
  const da = await bisWahr(() => evaluateGeduldig(page, () => {
    const n2 = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const b = document.querySelector(".modal.frage-box");
    if (!b) return null;
    const ok = b.querySelector(".m-actions button.btn-prim");
    const voll = [...b.querySelectorAll(".frage-voll")];
    const wortFeld = voll.find((e) => e.tagName === "INPUT"
      && String(e.getAttribute("autocapitalize") || "").toLowerCase() === "characters");
    const grundFeld = voll.find((e) => e !== wortFeld);
    return {
      titel: n2((b.querySelector(".modal-h b") || {}).innerText).slice(0, 90),
      frage: n2((b.querySelector("p.frage-t") || {}).innerText).slice(0, 140),
      felder: voll.length,
      eingabe: !!grundFeld,
      grund_feld: grundFeld ? { tag: grundFeld.tagName, label: grundFeld.getAttribute("aria-label") || null } : null,
      wort_feld: wortFeld ? { verlangt: wortFeld.getAttribute("placeholder") || null } : null,
      ok_offen: !!ok && !ok.disabled && ok.getAttribute("aria-disabled") !== "true",
      ok_titel: ok ? (ok.getAttribute("title") || null) : null,
    };
  }), sekunden, 400);
  if (!da) return { ok: false, grund: "aucune boîte « .modal.frage-box » n'est apparue après le clic" };

  // ---- ① REMPLIR. Le motif d abord, le mot ensuite : c est l ordre du DOM,
  //      et le mot se lit dans le `placeholder` de son propre champ.
  const motiv = await motivText(page, anker, text);
  let gefuellt = null;
  if (da.felder) {
    gefuellt = await evaluateGeduldig(page, ({ motiv: mt }) => {
      const b = document.querySelector(".modal.frage-box");
      if (!b) return { ok: false, grund: "la boîte a disparu avant d'avoir pu être remplie" };
      const voll = [...b.querySelectorAll(".frage-voll")];
      const wortFeld = voll.find((e) => e.tagName === "INPUT"
        && String(e.getAttribute("autocapitalize") || "").toLowerCase() === "characters");
      const grundFeld = voll.find((e) => e !== wortFeld);
      const pose = (el, v) => {
        const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
        const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
        el.scrollIntoView({ block: "center", behavior: "instant" });
        el.focus();
        setter.call(el, String(v));
        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.dispatchEvent(new Event("change", { bubbles: true }));
        return el.value;
      };
      const out = { ok: true, grund_gesetzt: null, wort_verlangt: null, wort_gesetzt: null };
      if (grundFeld) out.grund_gesetzt = pose(grundFeld, mt);
      if (wortFeld) {
        const w = wortFeld.getAttribute("placeholder") || "";
        out.wort_verlangt = w;
        if (!w) {
          out.ok = false;
          out.grund = "la boîte exige un mot de sécurité mais son champ ne porte aucun `placeholder` : le mot attendu n'est lisible nulle part à l'écran";
          return out;
        }
        out.wort_gesetzt = pose(wortFeld, w);
      }
      return out;
    }, { motiv });
    if (!gefuellt || !gefuellt.ok) {
      return { ok: false, boite: da, gefuellt,
        grund: (gefuellt && gefuellt.grund) || "les champs de la boîte n'ont pas pu être remplis" };
    }
    // Les champs sont CONTROLES : on laisse React reprendre la main avant de
    // juger le bouton, dans un appel separe (leçon 4 en tête de fichier).
    await warten(400);
  }

  // ---- ② MESURER LE BOUTON. `frei` exige le bon mot ET le motif non vide
  //      (Bestaetigen.jsx:46-47) ; le `title` du bouton nomme ce qui manque.
  const knopf = await evaluateGeduldig(page, () => {
    const n2 = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const b = document.querySelector(".modal.frage-box");
    if (!b) return { box_weg: true };
    const ok = b.querySelector(".m-actions button.btn-prim");
    return {
      da: !!ok,
      offen: !!ok && !ok.disabled && ok.getAttribute("aria-disabled") !== "true",
      titel: ok ? (ok.getAttribute("title") || null) : null,
      beschriftung: n2(ok ? ok.innerText : "").slice(0, 60),
      leere_felder: [...b.querySelectorAll(".frage-voll")]
        .filter((e) => !String(e.value || "").trim())
        .map((e) => ({ tag: e.tagName, label: e.getAttribute("aria-label") || null })),
    };
  });
  if (knopf && knopf.box_weg) {
    return { ok: false, boite: da, gefuellt, grund: "la boîte a disparu pendant le remplissage, avant toute confirmation" };
  }
  if (!knopf || !knopf.da) {
    return { ok: false, boite: da, gefuellt, knopf, grund: "la boîte ne rend aucun bouton « .m-actions button.btn-prim » : elle n'offre pas la confirmation" };
  }
  if (!knopf.offen) {
    // ON NE FORCE PAS. Le bouton fermé est un FAIT, et on le dit avec ce que
    // l'écran en dit lui-même : le champ resté vide, et le titre du bouton.
    const vides = (knopf.leere_felder || []).map((f) => `${f.tag}${f.label ? ` « ${f.label} »` : ""}`);
    return { ok: false, boite: da, gefuellt, knopf,
      grund: `le bouton de confirmation de la boîte « ${da.titel} » reste FERMÉ après avoir rempli tout ce qu'elle demande`
        + ` (${da.felder} champ(s) « .frage-voll », motif posé « ${motiv} »`
        + (da.wort_feld ? `, mot de sécurité « ${da.wort_feld.verlangt} » saisi` : "")
        + `) — champ(s) encore vide(s) : ${vides.length ? vides.join(", ") : "aucun"} ; titre du bouton : ${knopf.titel ? `« ${knopf.titel} »` : "aucun"}` };
  }

  const clique = await klickSel(page, ".modal.frage-box .m-actions button.btn-prim");
  if (!clique) return { ok: false, boite: da, gefuellt, knopf, grund: "le bouton de confirmation de la boîte est absent ou fermé au moment du clic" };
  const partie = await bisWahr(() => evaluateGeduldig(page, () => (document.querySelector(".modal.frage-box") ? null : true)), 20, 400);
  return { ok: !!partie, boite: da, gefuellt, motiv, bouton: clique.text,
    grund: partie ? "" : "la boîte est restée ouverte après la confirmation" };
}

/** La liste des sections de l ecran, par pictogramme et titre : le releve qui
 *  dit OU l on est quand un geste rend BLOCKED. */
const sektionen = (page) => evaluateGeduldig(page, () => [...document.querySelectorAll("section.sec")].map((s) => ({
  ic: ((s.querySelector(".sec-n") || {}).innerText || "").trim(),
  t: ((s.querySelector(".sec-t") || {}).innerText || "").replace(/\s+/g, " ").trim().slice(0, 70),
})).slice(0, 40));

/** Un PNG 1x1 ecrit dans le dossier temporaire du systeme — jamais un fichier
 *  du depot, jamais un secret (contrat §4.3). */
const PNG_1PX = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=", "base64");
function fotoPngSchreiben(name) {
  const p = join(tmpdir(), name);
  writeFileSync(p, PNG_1PX);
  return p;
}

/** Le jour de la page, en ISO local — LU dans la page, jamais ecrit en dur :
 *  l horloge du lauf (`JOSAN_V10_UHR`) est la seule autorite du temps ici. */
const heuteDerSeite = (page) => evaluateGeduldig(page, () => {
  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
});

/** Les toasts a l ecran, tels que l App les rend (App.jsx:1920 :
 *  `<div class="toast <typ>" data-testid="toast" data-typ="ok|warn|err">`).
 *  Le pictogramme « ✓ » de `wrap` n est pas traduit ; le TYPE non plus. */
const toastsLesen = (page) => evaluateGeduldig(page, () =>
  [...document.querySelectorAll('[data-testid="toasts"] .toast, .toasts .toast')].map((t) => ({
    typ: t.getAttribute("data-typ") || [...t.classList].find((c) => c !== "toast") || null,
    text: (t.innerText || "").replace(/\s+/g, " ").trim().slice(0, 160),
  })).filter((t) => t.text));

/** Le magasin `state:koordination`, LU par le client de l app elle-meme —
 *  `window.storage.get` (supabase.js:171-183), une lecture, la MEME instance
 *  que l ecran ; jamais un import('/src/…'), qui monterait une seconde app et
 *  ecrirait dans le vrai KV. On y compte les taches qui portent le titre de la
 *  sonde, et on releve si une ecriture de cette cle attend dans la file locale
 *  (`ausstand:schreiben`, storage.js:528) — `sGet` sert cette file AVANT le
 *  serveur (storage.js:279-280), l ecran devrait donc la relire.
 *  `key_da` distingue « cle absente » (mode demo : la cle porte un prefixe,
 *  echteKey storage.js:177) de « cle lue et tache absente » : sans lui, un
 *  magasin qu on ne lit pas au bon endroit passerait pour un magasin vide. */
const koordSpeicherLesen = (page, titel) => evaluateGeduldig(page, async ({ titel: tl, key }) => {
  const out = { erreichbar: false, key, key_da: null, version: null, todos_gesamt: null, mit_titel: null, warteschlange: null };
  try {
    const q = JSON.parse(localStorage.getItem("ausstand:schreiben") || "{}")[key];
    out.warteschlange = q ? { da: true, grund: q.grund || null } : { da: false };
  } catch { out.warteschlange = null; }
  try {
    const st = window.storage;
    if (!st || typeof st.get !== "function") return out;
    const r = await st.get(key);
    out.erreichbar = true;
    out.key_da = !!(r && r.da);
    if (!r || r.value == null) return out;
    const S = typeof r.value === "string" ? JSON.parse(r.value) : r.value;
    out.version = r.version == null ? null : r.version;
    const todos = Array.isArray(S && S.todos) ? S.todos : [];
    out.todos_gesamt = todos.length;
    out.mit_titel = todos.filter((t) => t && t.titel === tl).map((t) => ({ id: t.id, status: t.status, quelle: t.quelle }));
    return out;
  } catch (e) { out.fehler = String((e && e.message) || e).slice(0, 120); return out; }
}, { titel, key: "state:koordination" });

/** L ecran « Meine Aufgaben » — la seule vue que les quatorze profils ont tous
 *  (TodoEcke.jsx:19-22). Deux ancres de ce lot y vivent. */
async function zuMeineAufgaben(page, o) {
  const n = await naviZu(page, o, "MEINE AUFGABEN", "Meine Aufgaben");
  if (!n.ok) return n;
  const pret = await bisWahr(() => evaluateGeduldig(page, () => {
    const ics = [...document.querySelectorAll("section.sec .sec-n")].map((x) => (x.innerText || "").trim());
    return ics.includes("🗒️") ? ics : null;
  }), 25, 600);
  if (!pret) return { ok: false, grund: "l'entrée « Meine Aufgaben » est active mais aucune section « 🗒️ » ne se rend en 25 s" };
  return { ok: true, ics: pret };
}

export const GESTE = {

  // ==========================================================
  //  S38 · Lohn (automatisch) — LE SUIVI, ET RIEN QUE LE SUIVI.
  //
  //  C est une LECTURE, et la fiche en fait sa substance : « elle LIT le Lohn
  //  calcule du suivi Büro/Baustelle, elle n ecrit RIEN ». Un ecran atteint et
  //  relu est un PASS ; ce qui se prouve ici, ce sont CINQ faits d ecran,
  //  tous lus dans le DOM et aucun devine :
  //   ① la barre de segments ne porte qu UN bouton, et il est actif
  //      (`nurSuivi = drole === "einsatzleiter"`, LohnBereich.jsx:1997-1998 —
  //      « Lohn-Monat », « Mitarbeiter-Verlauf », « Nachweis », « Abzüge »,
  //      « Klärung », « Konditionen » sont sous `{!nurSuivi && …}`, l.2114 et
  //      l.2120, donc ABSENTS du DOM, pas seulement grises) ;
  //   ② les deux cartes de SAISIE du Büro (« ⚙ Büro-Konditionen » et
  //      « 🕐 Büro-Tag erfassen », BueroTab.jsx) sont absentes : elles vivent
  //      sous `darfBuchen = darfSchreiben("buero", drole)` et le domaine
  //      `buero` n a que master/chefin/lohn (roles.js:779) ;
  //   ③ la VENTILATION Baustelle | Büro est la : six colonnes, avec ses euros.
  //      C est litteralement « le suivi Büro/Baustelle » du Bloc 15 ;
  //   ④ le verrou des TAUX est ecrit en clair (`saetzeLesbar` faux → la ligne
  //      « 🔒 … » du n°392). C est la reponse a Q23, visible a l ecran.
  //   ⑤ AUCUN BOUTON D EXPORT dans l en-tete « 🏢 BÜRO-STUNDEN ». La fiche
  //      ecrit, en Etapes : « SANS AUCUN bouton d ecriture — les quatre
  //      boutons d export (CSV/DATEV/PDF/Excel) … reserves a [master, chefin,
  //      lohn] — elle n y figure pas ». Or « ⬇ DATEV (Büro) » est rendu dans
  //      le `.sec-h` de cette section SANS aucune garde de role
  //      (BueroTab.jsx:376-409), alors que les deux cartes juste en dessous
  //      en ont une (`darfBuchen`) : il fabrique un CSV de paie et ecrit
  //      `{domaene:"lohn", aktion:"export_datev"}` au Verlauf.
  //
  //  On lit le cadenas par son PICTOGRAMME « 🔒 » et non par sa phrase, et
  //  l export par son « ⬇ » : la phrase est traduite, le pictogramme non.
  // ==========================================================
  "einsatzleiter-lohn-suivi-lecture": async (page, o) => {
    const n = await naviZu(page, o, "VERWALTUNG", "Lohn (automatisch)");
    if (!n.ok) return { statut: "BLOCKED", lu: { navi: n, sektionen: await sektionen(page) }, grund: `l'écran « Lohn (automatisch) » n'est pas atteint : ${n.grund || "motif non rendu"}` };

    const pret = await bisWahr(() => evaluateGeduldig(page, () =>
      (document.querySelector(".plan-toolbar.lohn-bar .seg2 button") ? true : null)), 30, 600);
    if (!pret) return { statut: "BLOCKED", lu: { sektionen: await sektionen(page) }, grund: "l'entrée est active mais la barre « .plan-toolbar.lohn-bar .seg2 » ne rend aucun bouton en 30 s (module Lohn non monté)" };

    const lu = await evaluateGeduldig(page, () => {
      const n2 = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const bar = document.querySelector(".plan-toolbar.lohn-bar .seg2");
      const segmente = [...bar.querySelectorAll("button")]
        .map((b) => ({ t: n2(b.innerText), aktiv: b.classList.contains("on") }));
      // Les cartes de SAISIE se reconnaissent a leur pictogramme de titre.
      const karten = [...document.querySelectorAll(".uk-karte .uk-name")].map((x) => n2(x.innerText).slice(0, 50));
      const schreibKarten = karten.filter((t) => t.startsWith("⚙") || t.startsWith("🕐"));
      // La ventilation : le tableau du panneau `.ln-panel`, six colonnes.
      const panel = document.querySelector(".ln-panel");
      const tab = panel && panel.querySelector("table.tbl");
      const kopf = tab ? [...tab.querySelectorAll("thead th")].map((th) => n2(th.innerText)) : null;
      const zeilen = tab ? [...tab.querySelectorAll("tbody tr")].map((tr) =>
        [...tr.querySelectorAll("td")].map((td) => n2(td.innerText))) : [];
      const hinweise = panel ? [...panel.querySelectorAll(".hint")].map((h) => n2(h.innerText).slice(0, 120)) : [];
      const sec = [...document.querySelectorAll("section.sec")].map((s) => ({
        ic: n2((s.querySelector(".sec-n") || {}).innerText),
        t: n2((s.querySelector(".sec-t") || {}).innerText).slice(0, 60) }));
      const monat = (document.querySelector('input[type="month"]') || {}).value || null;
      // CE QUI SORT DE LA MAISON, ET QUI EST JUGE PLUS BAS (fait ⑤) : le
      // bouton « ⬇ DATEV (Büro) » de l en-tete « 🏢 BÜRO-STUNDEN » n a AUCUNE
      // garde de role (BueroTab.jsx:376-409), alors que les deux cartes de
      // saisie juste en dessous en ont une. Le relever sans le juger ferait un
      // PASS sur un ecran qui contredit la phrase de la fiche : personne ne
      // rouvre le `lu` d une ligne verte. Il entre donc dans `manque`.
      const kopfKnoepfe = [...document.querySelectorAll("section.sec")]
        .filter((s) => n2((s.querySelector(".sec-n") || {}).innerText) === "🏢")
        .flatMap((s) => [...s.querySelectorAll(".sec-h button")].map((b) => n2(b.innerText)));
      return {
        kopf_knoepfe: kopfKnoepfe,
        segmente, aktives_segment: (segmente.find((s) => s.aktiv) || {}).t || null,
        schreib_karten: schreibKarten, alle_karten: karten,
        ventilation_kopf: kopf, ventilation_zeilen: zeilen.slice(0, 6), ventilation_zahl: zeilen.length,
        hinweise, taux_verrouille: hinweise.some((h) => h.startsWith("🔒")),
        sektionen: sec, monat,
      };
    });

    const manque = [];
    if (lu.segmente.length !== 1) manque.push(`la barre de segments porte ${lu.segmente.length} boutons au lieu du seul « Büro » du suivi (${JSON.stringify(lu.segmente.map((s) => s.t))})`);
    if (!lu.aktives_segment) manque.push("aucun segment n'est actif");
    if (lu.schreib_karten.length) manque.push(`des cartes de SAISIE du Büro sont rendues sous ce profil : ${JSON.stringify(lu.schreib_karten)}`);
    if (!lu.ventilation_kopf || lu.ventilation_kopf.length < 6) manque.push(`le panneau de ventilation Baustelle/Büro ne rend pas ses six colonnes (${JSON.stringify(lu.ventilation_kopf)})`);
    if (!lu.taux_verrouille) manque.push("le panneau ne porte aucune ligne « 🔒 » : le verrou des taux nominatifs (Q23) ne se lit pas à l'écran");
    // ⑤ — le pictogramme tranche, la phrase est traduite.
    if ((lu.kopf_knoepfe || []).some((t) => t.startsWith("⬇"))) {
      manque.push(`l'en-tête « 🏢 BÜRO-STUNDEN » offre à ce profil un bouton d'export (${JSON.stringify(lu.kopf_knoepfe)}) alors que la fiche écrit « SANS AUCUN bouton d'écriture — les quatre boutons d'export (CSV/DATEV/PDF/Excel) […] réservés à ["master","chefin","lohn"] — elle n'y figure pas » : « ⬇ DATEV (Büro) » (BueroTab.jsx:376-409) n'a aucune garde de rôle, il fabrique un CSV de paie et écrit { domaene:"lohn", aktion:"export_datev" } au Verlauf`);
    }

    if (manque.length) return { statut: "FAIL", lu, grund: manque.join(" ; ") };
    return { statut: "PASS", lu };
  },

  // ==========================================================
  //  S38 · Baustellen-Postfach — LA PHOTO, PUIS SON SUIVI DE STATUT.
  //
  //  DEUX FAITS, et l ancre les nomme tous les deux (« ajouter/valider ») :
  //   ① le DEPOT. `DARF_FOTO = ["master","chefin","teamleiter","einsatzleiter"]`
  //      (BaustellenPostfach.jsx:81) — et comme `DARF_LN`, `DARF_RECH`,
  //      `DARF_TANK` ne la contiennent pas, l ecran lui offre UN SEUL segment,
  //      « 📷 ». C est la meme ligne de code qui ouvre la photo et ferme les
  //      trois autres : on relit donc la liste des segments, et un segment de
  //      plus serait un FAIL (l ecran contredirait la matrice).
  //      La photo ne suit PAS la logique des `ziele` : elle va au dossier
  //      ouvert, et a lui seul (addFoto, l.342-367). On la relit donc dans la
  //      section « 📷 FOTOS » de CE dossier.
  //   ② le SUIVI DE STATUT. Le Datencenter declare l Einsatzleitung seule
  //      proprietaire de la categorie (`{ id:"foto", label:"Baustellen-Fotos",
  //      rollen:["einsatzleiter"] }`, datencenter/logic.js:45) et la photo y
  //      entre comme document (logic.js:522-531). Le `<select class="inp sm">`
  //      de la colonne « Stand » porte `BEARB_STATUS` : on pose « bearbeitet »,
  //      puis on QUITTE l ecran et on y revient avant de relire. Le select est
  //      CONTROLE et la porte (`dateien/repository.js`, `statusSetzen`) refuse
  //      EN SILENCE : sans ce remontage, la relecture ne lirait que le setter
  //      natif de la sonde. Un second temoin, lui, ne peut venir que du
  //      magasin — « ✕ Stand entfernen » (`[data-testid="stand-weg-<id>"]`,
  //      DatencenterView.jsx:370-374), absent tant que le Stand vaut « neu ».
  //
  //  L input de la photo se distingue des deux autres par son `accept` : la
  //  photo n accepte QUE des images (`accept="image/*"`), le LN et le Tankbeleg
  //  acceptent aussi le PDF. On sert le fichier a l input (uploadFile), ce que
  //  le bouton « 📷 Foto hochladen » ne fait que declencher.
  // ==========================================================
  "einsatzleiter-postfach-foto": async (page, o) => {
    const n = await naviZu(page, o, "PLANUNG", "Baustellen-Postfach");
    if (!n.ok) return { statut: "BLOCKED", lu: { navi: n, sektionen: await sektionen(page) }, grund: `l'écran « Baustellen-Postfach » n'est pas atteint : ${n.grund || "motif non rendu"}` };

    // Audit lot 1 : la liste « 🗂 Baustelle » est une JosanWahl (voir en tête).
    const pret = await bisWahr(() => evaluateGeduldig(page, () =>
      (document.querySelector(".ln-mgmt .plan-toolbar select.inp, .ln-mgmt .plan-toolbar .jw-knopf") ? true : null)), 30, 600);
    if (!pret) return { statut: "BLOCKED", lu: { sektionen: await sektionen(page) }, grund: "le sélecteur de Baustelle de « .ln-mgmt .plan-toolbar » ne se rend pas en 30 s" };

    // Le dossier vise : une Baustelle du monde de la campagne, jamais un nom
    // ecrit en dur (`baustelleName` lit datensatz.json).
    const gewollt = (DATENSATZ.baustellen || []).map((b) => baustelleName(b.key));
    const wahl = await (async () => {
      const alle = await wahlOptionenLesen(page, { innerhalb: POSTFACH_BST, index: 0 });
      if (!alle.ok) return { ok: false, grund: alle.grund };
      const opts = alle.optionen.map((x, i) => ({ i, t: x.text, gesperrt: x.gesperrt }));
      const ziel = gewollt.map((nm) => opts.find((x) => nm && x.t.includes(nm))).find(Boolean) || opts[0];
      // « Keine Treffer » est la seule ligne d une liste vide : ce n est pas une Baustelle.
      if (!ziel || (opts.length === 1 && /Keine Treffer/i.test(ziel.t))) return { ok: false, opts: opts.slice(0, 10).map((x) => x.t) };
      const r = await waehlen(page, null, { innerhalb: POSTFACH_BST, index: 0 }, ziel.i, { marke: "postfach-baustelle" });
      return r.ok ? { ok: true, gewaehlt: r.text, rang: ziel.i, anzahl: opts.length, art: r.art }
        : { ok: false, grund: r.grund, opts: opts.slice(0, 10).map((x) => x.t) };
    })();
    if (!wahl || !wahl.ok) return { statut: "BLOCKED", lu: { wahl }, grund: `aucune Baustelle sélectionnable dans le Postfach (le sélecteur n'offre aucune option valide)${wahl && wahl.grund ? " : " + wahl.grund : ""}` };
    await warten(1500);

    // ① Le panneau « ➕ DOKUMENT HINZUFÜGEN » et ce qu il offre a CE profil.
    const panel = await bisWahr(() => evaluateGeduldig(page, () => {
      const n2 = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")]
        .find((s) => n2((s.querySelector(".sec-n") || {}).innerText) === "➕");
      if (!sec) return null;
      const segs = [...sec.querySelectorAll(".seg button")].map((b) => ({ t: n2(b.innerText), aktiv: b.classList.contains("on") }));
      return { segmente: segs, foto_input: !!sec.querySelector('input[type="file"][accept="image/*"]') };
    }), 20, 600);
    if (!panel) {
      return { statut: "BLOCKED", lu: { baustelle: wahl.gewaehlt, sektionen: await sektionen(page) },
        grund: "le panneau « ➕ DOKUMENT HINZUFÜGEN » n'est pas rendu : `kannSchreiben` (updateWeek + darfSchreiben(\"dateien\", drole)) est faux pour ce profil sur cet écran" };
    }
    if (!panel.segmente.some((s) => s.t.includes("📷"))) {
      return { statut: "FAIL", lu: { baustelle: wahl.gewaehlt, panel }, grund: `le panneau n'offre aucun segment « 📷 Foto » alors que DARF_FOTO contient einsatzleiter — segments lus : ${JSON.stringify(panel.segmente.map((s) => s.t))}` };
    }
    const deTrop = panel.segmente.filter((s) => !s.t.includes("📷")).map((s) => s.t);
    if (deTrop.length) {
      return { statut: "FAIL", lu: { baustelle: wahl.gewaehlt, panel },
        grund: `le panneau offre ${deTrop.length} segment(s) que la matrice ferme à ce profil (DARF_LN / DARF_RECH / DARF_TANK ne contiennent pas einsatzleiter) : ${JSON.stringify(deTrop)}` };
    }
    // Le segment « 📷 » est le seul : on le pose quand meme, pour que l etat
    // du panneau soit celui du geste et non celui d un rendu precedent.
    await klickInSektion(page, "➕", ".seg button", { txt: "📷" });
    await warten(600);

    // ② La note et la piece. La note est le TEMOIN qui rendra la photo
    //    identifiable a la relecture : rien d autre ne la distingue.
    const stempel = Date.now().toString(36).slice(-6).toUpperCase();
    const notiz = `BE-EL5 Baustellen-Foto ${stempel}`;
    const dateiName = `be-el5-foto-${stempel}.png`;
    const notizGesetzt = await evaluateGeduldig(page, ({ wert }) => {
      const n2 = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")]
        .find((s) => n2((s.querySelector(".sec-n") || {}).innerText) === "➕");
      const el = sec && sec.querySelector('input.inp.w-text:not([type="file"])');
      if (!el) return false;
      el.scrollIntoView({ block: "center", behavior: "instant" });
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
      el.focus(); setter.call(el, wert);
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    }, { wert: notiz });
    if (!notizGesetzt) return { statut: "BLOCKED", lu: { baustelle: wahl.gewaehlt, panel }, grund: "le champ « Notiz » du segment Foto (input.inp.w-text du panneau ➕) est introuvable" };
    await warten(400);

    const eingabe = await page.$('section.sec input[type="file"][accept="image/*"]');
    if (!eingabe) return { statut: "BLOCKED", lu: { baustelle: wahl.gewaehlt, panel, notiz }, grund: "aucun `input[type=file][accept=\"image/*\"]` dans le panneau : la porte de dépôt de la photo n'existe pas à l'écran" };
    await eingabe.uploadFile(fotoPngSchreiben(dateiName));

    // ③ L EFFET, relu dans la section « 📷 FOTOS » du dossier ouvert. Deux
    //    sections du Postfach portent « 📷 » (MATERIAL VOR ORT et FOTOS) :
    //    celle des photos est celle qui contient `.pf-fotos`.
    const relu = await bisWahr(() => evaluateGeduldig(page, ({ notiz: nz, datei }) => {
      const n2 = (s) => String(s || "").replace(/\s+/g, " ").trim();
      let secs = [...document.querySelectorAll("section.sec")]
        .filter((s) => n2((s.querySelector(".sec-n") || {}).innerText) === "📷");
      const mieux = secs.filter((s) => s.querySelector(".pf-fotos"));
      secs = mieux.length ? mieux : secs.slice(-1);
      const sec = secs[0];
      if (!sec) return null;
      const vignette = [...sec.querySelectorAll(".pf-foto")].find((b) => (b.getAttribute("title") || "") === datei);
      if (!vignette) return null;
      const bloc = vignette.parentElement;
      const texte = bloc ? n2(bloc.innerText) : n2(vignette.innerText);
      if (!texte.includes(nz)) return null;
      return {
        vignette_titel: vignette.getAttribute("title"),
        bloc_text: texte.slice(0, 200),
        zaehler: n2((sec.querySelector(".sec-h .wchip") || {}).innerText),
        fotos_gesamt: sec.querySelectorAll(".pf-fotos > div").length,
      };
    }, { notiz, datei: dateiName }), 45, 1200);
    if (!relu) {
      const etat = await evaluateGeduldig(page, () => {
        const n2 = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const t = [...document.querySelectorAll(".toast, .toast-err, .tst")].map((x) => n2(x.innerText)).slice(0, 4);
        return { toasts: t, fotos: [...document.querySelectorAll(".pf-foto")].map((b) => b.getAttribute("title")).slice(0, 12) };
      });
      return { statut: "FAIL", lu: { baustelle: wahl.gewaehlt, notiz, datei: dateiName, panel, etat },
        grund: `45 s après le dépôt, aucune vignette « ${dateiName} » portant la note « ${notiz} » ne se lit dans la section 📷 FOTOS du dossier ${wahl.gewaehlt}` };
    }
    await schreibungenAbwarten(page);

    // ④ LE SUIVI DE STATUT, au Datencenter — la moitie « valider » de l ancre.
    const nd = await naviZu(page, o, "PLANUNG", "Datencenter");
    if (!nd.ok) {
      return { statut: "BLOCKED", lu: { baustelle: wahl.gewaehlt, foto: relu, notiz, datei: dateiName },
        grund: `la photo est déposée et relue, mais l'écran « Datencenter » (où vit le suivi neu → bearbeitet → archiviert de la catégorie « Baustellen-Fotos ») n'est pas atteint : ${nd.grund || "motif non rendu"}` };
    }
    await bisWahr(() => evaluateGeduldig(page, () => (document.querySelector(".inp.search") ? true : null)), 25, 600);
    await wertSetzen(page, "input.inp.search", dateiName);
    await warten(1500);

    const zeile = await bisWahr(() => evaluateGeduldig(page, (datei) => {
      const n2 = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const tr = [...document.querySelectorAll("table.tbl tbody tr")]
        .find((r) => n2(r.innerText).includes(datei));
      if (!tr) return null;
      const sel = tr.querySelector("select.inp.sm");
      const jw = tr.querySelector(".jw-knopf .jw-wert");
      // L identite de la piece, lue dans un `data-testid` que l app pose
      // elle-meme : « 🔍 Prüfen » est rendu sur toute ligne hors corbeille.
      const pruef = tr.querySelector('[data-testid^="pruefen-"]');
      const id = pruef ? pruef.getAttribute("data-testid").slice("pruefen-".length) : null;
      return {
        id,
        zellen: [...tr.querySelectorAll("td")].map((td) => n2(td.innerText).slice(0, 60)),
        stand: sel ? sel.value : (jw ? n2(jw.innerText) : null),
        stand_art: sel ? "nativ" : (jw ? "hauswahl" : null),
        stand_optionen: sel ? [...sel.options].map((o2) => o2.value) : null,
        // TEMOIN DU MAGASIN, releve AVANT l ecriture : « ✕ Stand entfernen »
        // n est rendu que si `d.bearbStatus && d.bearbStatus !== "neu"`
        // (DatencenterView.jsx:370-374) — il vient du magasin, pas du champ.
        stand_weg: id ? !!tr.querySelector(`[data-testid="stand-weg-${id}"]`) : null,
      };
    }, dateiName), 30, 1000);
    if (!zeile) {
      return { statut: "BLOCKED", lu: { baustelle: wahl.gewaehlt, foto: relu, notiz, datei: dateiName },
        grund: `la photo est déposée et relue au Postfach, mais aucune ligne « ${dateiName} » ne paraît au Datencenter : le suivi de statut de la catégorie « Baustellen-Fotos » n'a pas d'objet sur lequel se poser` };
    }
    // Audit lot 1 : sur la JosanWahl, les options se lisent feuille ouverte
    // dans LA ligne reperee ; « bearbeitet » est celle du rang 2, et son
    // libelle commence par « ✓ ».
    if (zeile.stand_art === "hauswahl") {
      const markiert = await dcZeileMarkieren(page, dateiName);
      const opts = markiert ? await wahlOptionenLesen(page, { innerhalb: "[data-be-ziel=\"dc-zeile\"]", index: 0 }) : { ok: false };
      zeile.stand_optionen_texte = opts.ok ? opts.optionen.map((x) => x.text) : null;
      const r2 = opts.ok ? opts.optionen[DC_STAND_RANG.bearbeitet] : null;
      zeile.stand_optionen = r2 && r2.text.startsWith(DC_STAND_ICON.bearbeitet) ? [...Object.keys(DC_STAND_RANG)] : null;
    }
    if (!zeile.stand_optionen || !zeile.stand_optionen.includes("bearbeitet")) {
      return { statut: "BLOCKED", lu: { baustelle: wahl.gewaehlt, foto: relu, datencenter: zeile },
        grund: `la ligne du Datencenter n'offre pas de sélecteur « Stand » portant « bearbeitet » (lu : ${JSON.stringify(zeile.stand_optionen_texte || zeile.stand_optionen)})` };
    }

    let gesetzt;
    if (zeile.stand_art === "hauswahl") {
      const markiert = await dcZeileMarkieren(page, dateiName);
      // `standSetzen` ecrit au magasin et le bouton ne change qu a son retour :
      // 15 s de relecture ; un clic parti sur la bonne ligne que le bouton ne
      // montre pas encore se juge plus bas, apres l aller-retour.
      const r = markiert ? await waehlen(page, null, { innerhalb: "[data-be-ziel=\"dc-zeile\"]", index: 0 }, DC_STAND_RANG.bearbeitet, { marke: "dc-stand", ms: 15000 }) : { ok: false };
      gesetzt = !!((r.ok && String(r.text || "").startsWith(DC_STAND_ICON.bearbeitet))
        || (r.gewollt && String(r.gewollt).startsWith(DC_STAND_ICON.bearbeitet)));
    } else {
      gesetzt = await evaluateGeduldig(page, ({ datei, wert }) => {
        const n2 = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const tr = [...document.querySelectorAll("table.tbl tbody tr")].find((r) => n2(r.innerText).includes(datei));
        const sel = tr && tr.querySelector("select.inp.sm");
        if (!sel) return false;
        sel.scrollIntoView({ block: "center", behavior: "instant" });
        const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set;
        setter.call(sel, wert);
        sel.dispatchEvent(new Event("change", { bubbles: true }));
        return true;
      }, { datei: dateiName, wert: "bearbeitet" });
    }
    if (!gesetzt) return { statut: "FAIL", lu: { foto: relu, datencenter: zeile }, grund: "le sélecteur « Stand » de la ligne n'a pas pu recevoir « bearbeitet »" };

    await schreibungenAbwarten(page);

    // ⑤ RELIRE AILLEURS QUE DANS LE CHAMP QU ON VIENT D ECRIRE. Le `<select>`
    //    est CONTROLE (`value={d.bearbStatus || "neu"}`, DatencenterView.jsx:334)
    //    et la porte refuse EN SILENCE (`dateien/repository.js` :
    //    `if (!darfDateien(drole)) return;` — aucune exception, aucun rendu).
    //    Relire `sel.value` juste apres la pose, c est relire le setter natif
    //    de la sonde. On QUITTE donc l ecran et on y revient : le tableau se
    //    remonte et le champ reprend la valeur du MAGASIN. Et on exige en
    //    appui un fait que la sonde n a pas pu ecrire — le bouton
    //    « ✕ Stand entfernen » (`[data-testid="stand-weg-<id>"]`), rendu
    //    seulement si `bearbStatus !== "neu"`.
    const zurueckWeg = await naviZu(page, o, "PLANUNG", "Baustellen-Postfach");
    await warten(1200);
    const zurueckHin = await naviZu(page, o, "PLANUNG", "Datencenter");
    if (!zurueckHin.ok) {
      return { statut: "BLOCKED", lu: { foto: relu, datencenter: zeile, navi_weg: zurueckWeg, navi_hin: zurueckHin },
        grund: `« bearbeitet » est posé sur la ligne, mais l'écran « Datencenter » n'est pas ré-atteint pour relire la valeur depuis le magasin : ${zurueckHin.grund || "motif non rendu"} — sans ce retour, la relecture ne lirait que l'écriture de la sonde elle-même` };
    }
    await bisWahr(() => evaluateGeduldig(page, () => (document.querySelector(".inp.search") ? true : null)), 25, 600);
    await wertSetzen(page, "input.inp.search", dateiName);
    await warten(1500);

    // Audit lot 1 : sur la JosanWahl la valeur n est pas lisible ; le Stand se
    // relit par le pictogramme de son libelle (« ✓ » = bearbeitet, BEARB_META).
    const nachher = await bisWahr(() => evaluateGeduldig(page, ({ datei, wert, id, ic }) => {
      const n2 = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const tr = [...document.querySelectorAll("table.tbl tbody tr")].find((r) => n2(r.innerText).includes(datei));
      if (!tr) return null;
      const sel = tr.querySelector("select.inp.sm");
      const jw = tr.querySelector(".jw-knopf .jw-wert");
      const weg = id ? !!tr.querySelector(`[data-testid="stand-weg-${id}"]`) : null;
      const stand = sel ? sel.value : (jw ? n2(jw.innerText) : null);
      const gut = sel ? sel.value === wert : !!(stand && stand.startsWith(ic));
      if (!gut) return null;
      // Le second temoin n est exige que si l app nous a donne l identifiant de
      // la piece : sans lui, on ne saurait pas quel bouton chercher, et exiger
      // un `false` ferait un ROUGE D INSTRUMENT sur une ecriture reussie.
      if (id && weg !== true) return null;
      return { stand, stand_weg: weg, zeile: n2(tr.innerText).slice(0, 160) };
    }, { datei: dateiName, wert: "bearbeitet", id: zeile.id, ic: DC_STAND_ICON.bearbeitet }), 40, 1200);
    if (!nachher) {
      const jetzt = await evaluateGeduldig(page, ({ datei, id }) => {
        const n2 = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const tr = [...document.querySelectorAll("table.tbl tbody tr")].find((r) => n2(r.innerText).includes(datei));
        if (!tr) return { zeile_da: false };
        const sel = tr.querySelector("select.inp.sm");
        const jw = tr.querySelector(".jw-knopf .jw-wert");
        return { zeile_da: true, stand: sel ? sel.value : (jw ? n2(jw.innerText) : null),
          stand_weg: id ? !!tr.querySelector(`[data-testid="stand-weg-${id}"]`) : null };
      }, { datei: dateiName, id: zeile.id });
      return { statut: "FAIL", lu: { foto: relu, datencenter_vorher: zeile, datencenter_jetzt: jetzt },
        grund: `après un aller-retour hors de l'écran, le Stand de « ${dateiName} » ne se relit pas « bearbeitet » depuis le magasin (lu : ${JSON.stringify(jetzt)}) : la porte `
          + "`dateien.statusSetzen` sort en silence quand `darfDateien(drole)` est faux — rien n'a été écrit, la moitié « valider » de l'ancre n'a rien validé" };
    }

    return { statut: "PASS", lu: {
      baustelle: wahl.gewaehlt,
      segmente_angeboten: panel.segmente.map((s) => s.t),
      notiz, datei: dateiName,
      foto_im_postfach: relu,
      datencenter_vorher: zeile.stand,
      datencenter_nachher: nachher,
    } };
  },

  // ==========================================================
  //  S39 · Meine Aufgaben — LE COIN TODO, DE BOUT EN BOUT.
  //
  //  On joue le CYCLE ENTIER d une tache « ✍️ selbst » — c est la seule des
  //  trois sources que ce profil peut CREER lui-meme, et la fiche en nomme
  //  chaque marche : elle nait, elle passe « ▶ In Arbeit », elle passe
  //  « ✓ Erledigt », et elle est la seule a porter une corbeille, gardee par
  //  une question (`aufgabeLoeschenMitFrage`, TodoEcke.jsx:402-417).
  //
  //  LE STATUT SE LIT SUR LA CARTE, PAS SUR LE BOUTON. `AufgabeKarte` rend
  //  `<div className={"kf-item " + statusInfo(t.status).farbe}>` : `blau` pour
  //  « in Bearbeitung », `gruen` pour « erledigt » (koordination/logic.js:74-86).
  //  Le bouton « ✓ Erledigt », lui, reste ecrit sur la carte tant qu elle n est
  //  pas close — le chercher serait attraper la PROPOSITION du geste.
  //
  //  LES DEUX AUTRES SOURCES SE RELEVENT, ELLES NE SE FABRIQUENT PAS. Le
  //  « 🤖 System-Vorschlag » nait d une anomalie (`useVorschlaege`), le
  //  « 📌 Zugewiesen » d un Teamleiter ou de la GF — deux profils, deux
  //  sessions. La fiche NOMME pourtant la marche de la tache assignee
  //  (« proposer une Organisation … → 📤 An Auftraggeber:in melden ») : quand
  //  l ecran n en porte aucune, cette Etape n a pas d objet et ce lot ne peut
  //  PAS la fabriquer sans une autre session. Le verdict est alors BLOCKED en
  //  nommant qui peut poser la precondition — jamais PASS avec une note dans
  //  `lu` (REZEPTE §8.4 : on n inscrit PASS que si tout ce que la phrase nomme
  //  a ete pose et relu, la meme regle que l ancre voisine de ce lot).
  //
  //  ET L EFFET DE CETTE MARCHE SE MESURE SUR LA CARTE QU ON A TOUCHEE.
  //  `AufgabeKarte` rend « 🗂 Organisation: … » sur TOUTE carte qui porte deja
  //  un `organisationStatus` (TodoEcke.jsx:532-533) : « une carte porte 🗂 »
  //  serait vrai avant meme le clic. On releve donc le titre ENTIER de la
  //  carte visee et ce que sa ligne `.kf-item-z` disait AVANT, et on exige
  //  apres coup que CETTE carte-la porte « 🗂 » avec une ligne qui a CHANGE.
  //
  //  IDEMPOTENCE (REZEPTE, rejeu) : la tache porte un titre fixe. Si un
  //  lancement precedent l a laissee, on la REPREND, et on la remet d abord
  //  dans l etat de depart : un lauf mort entre ③ et ⑤ la laisse « erledigt »,
  //  et `AufgabeKarte` ne rend alors plus « ✓ Erledigt » mais « ↺ Wieder
  //  öffnen » (TodoEcke.jsx:574) — sans cette remise a zero, le rejeu
  //  s inscrirait BLOCKED en accusant l app d un residu de la sonde. La carte
  //  part a la corbeille des que le cycle est joue — y compris quand le
  //  verdict final sera BLOCKED faute de tache assignee. UN ARRET PLUS TOT LA
  //  LAISSE A L ECRAN : la recette ne promet donc pas de rendre la maison
  //  intacte en toute circonstance, elle promet que le rejeu REPREND ce
  //  residu-la au lieu d en empiler un second. C est un objet FABRIQUE par
  //  cette recette, sous un titre qui n appartient qu a elle, et rien du monde
  //  VT2609 n est jamais supprime, annule ni rouvert.
  // ==========================================================
  "einsatzleiter-todos-meine-aufgaben": async (page, o) => {
    const nav = await zuMeineAufgaben(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu: { navi: nav, sektionen: await sektionen(page) }, grund: `l'écran « Meine Aufgaben » n'est pas atteint : ${nav.grund || "motif non rendu"}` };

    const TITEL = "BE-EL5 Kontrollgang Baustelle";
    const FRIST_TAGE = 2;

    /** Le releve des trois sources, et la carte du geste si elle existe. */
    const lesen = () => evaluateGeduldig(page, (titel) => {
      const n2 = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const secIc = (s) => n2((s.querySelector(".sec-n") || {}).innerText);
      const secs = [...document.querySelectorAll("section.sec")];
      const vorschlaege = secs.filter((s) => secIc(s) === "🤖");
      const karten = [...document.querySelectorAll(".kf-item")].filter((k) => k.querySelector(".kf-item-t"));
      const titelVon = (k) => n2((k.querySelector(".kf-item-t") || {}).innerText);
      const quelle = (k) => { const t = titelVon(k); return t.startsWith("📌") ? "zugewiesen" : t.startsWith("🤖") ? "auto" : t.startsWith("✍️") ? "selbst" : "andere"; };
      const meine = karten.find((k) => titelVon(k).includes(titel));
      const zone = (k) => { const s = k.closest("section.sec"); return s ? secIc(s) + " " + n2((s.querySelector(".sec-t") || {}).innerText).slice(0, 40) : null; };
      return {
        quellen: {
          system_vorschlaege: vorschlaege.length ? n2((vorschlaege[0].querySelector(".sec-t") || {}).innerText) : null,
          system_karten: vorschlaege.length ? vorschlaege[0].querySelectorAll(".kf-item").length : 0,
          zugewiesen: karten.filter((k) => quelle(k) === "zugewiesen").length,
          selbst: karten.filter((k) => quelle(k) === "selbst").length,
        },
        zaehler: [...document.querySelectorAll(".kf-lt-betraege .kf-lt-b")].map((b) => n2(b.innerText)),
        bereiche: [...document.querySelectorAll(".seg2.wide button")].map((b) => ({ t: n2(b.innerText), aktiv: b.classList.contains("on") })),
        zonen: secs.map((s) => secIc(s) + " " + n2((s.querySelector(".sec-t") || {}).innerText).slice(0, 44)),
        karte: meine ? {
          titel: titelVon(meine),
          klassen: meine.className,
          farbe: ["blau", "gruen", "rot", "orange", "grau"].find((c) => meine.classList.contains(c)) || null,
          chips: [...meine.querySelectorAll(".kf-item-h .kf-chip")].map((c) => n2(c.innerText)),
          meta: n2((meine.querySelector(".kf-item-z") || {}).innerText).slice(0, 140),
          zone: zone(meine),
          knoepfe: [...meine.querySelectorAll(".kf-lt-akt button")].map((b) => n2(b.innerText)),
          korb: !![...meine.querySelectorAll(".kf-lt-akt button.linkbtn")].find((b) => n2(b.innerText).includes("🗑")),
        } : null,
      };
    }, TITEL);

    /** Le clic sur un bouton de LA carte du geste, vise par le debut de son
     *  texte (les pictogrammes « ▶ », « ✓ », « 🗑 » ne sont pas traduits). */
    const karteKlick = (marke) => evaluateGeduldig(page, ({ titel, marke: m }) => {
      const n2 = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const k = [...document.querySelectorAll(".kf-item")]
        .find((x) => n2((x.querySelector(".kf-item-t") || {}).innerText).includes(titel));
      if (!k) return { ok: false, grund: "la carte du geste n'est plus à l'écran" };
      const b = [...k.querySelectorAll(".kf-lt-akt button")]
        .filter((x) => !x.disabled && x.getBoundingClientRect().height > 0)
        .find((x) => n2(x.innerText).startsWith(m));
      if (!b) return { ok: false, grund: `aucun bouton « ${m}… » sur la carte`, knoepfe: [...k.querySelectorAll(".kf-lt-akt button")].map((x) => n2(x.innerText)) };
      b.scrollIntoView({ block: "center", behavior: "instant" });
      const r = b.getBoundingClientRect();
      b.click();
      return { ok: true, text: n2(b.innerText), im_bild: r.top >= 0 && r.bottom <= window.innerHeight };
    }, { titel: TITEL, marke });

    const vorher = await lesen();
    const schritte = {};

    // ---- ① la tache « ✍️ selbst » : la creer, ou reprendre celle d un rejeu.
    if (vorher.karte) {
      schritte.anlegen = { wiederverwendet: true, karte: vorher.karte };
      // LA REPRISE EST UNE REMISE A L ETAT DE DEPART, pas seulement un constat
      // d existence. Verte, la carte n offre plus « ✓ Erledigt » : on la
      // rouvre d abord, et on attend qu elle ait QUITTE le vert.
      if (vorher.karte.farbe === "gruen") {
        const wieder = await karteKlick("↺");
        if (!wieder.ok) {
          return { statut: "BLOCKED", lu: { vorher },
            grund: `un lancement précédent a laissé la tâche « ${TITEL} » en « erledigt » et la carte n'offre pas « ↺ Wieder öffnen » pour la remettre dans l'état de départ : ${wieder.grund}` };
        }
        const geoeffnet = await bisWahr(async () => { const l = await lesen(); return l.karte && l.karte.farbe !== "gruen" ? l.karte : null; }, 30, 1000);
        if (!geoeffnet) {
          return { statut: "FAIL", lu: { vorher, karte: (await lesen()).karte },
            grund: "30 s après « ↺ Wieder öffnen », la carte reprise porte toujours la couleur « gruen » : la réouverture n'a pas pris" };
        }
        schritte.anlegen.wieder_geoeffnet = geoeffnet;
      }
    } else {
      const auf = await klickInSektion(page, "🗒️", ".sec-h button.btn-ghost.sm");
      if (!auf.ok) return { statut: "BLOCKED", lu: { vorher }, grund: `le bouton « ＋ Aufgabe » de l'en-tête « 🗒️ » est absent : ${auf.grund}` };
      const form = await bisWahr(() => evaluateGeduldig(page, () => {
        const n2 = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sec = [...document.querySelectorAll("section.sec")].find((s) => n2((s.querySelector(".sec-n") || {}).innerText) === "🗒️");
        const f = sec && sec.querySelector(".kf-item.blau .fp-form");
        return f ? true : null;
      }), 15, 500);
      if (!form) return { statut: "BLOCKED", lu: { vorher }, grund: "le formulaire « ✍️ Eigene Aufgabe » ne s'ouvre pas après le clic sur « ＋ Aufgabe »" };

      const frist = await evaluateGeduldig(page, (tage) => {
        const d = new Date(); d.setDate(d.getDate() + tage);
        const p = (x) => String(x).padStart(2, "0");
        return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
      }, FRIST_TAGE);
      const gefuellt = await evaluateGeduldig(page, ({ titel, frist: fr }) => {
        const n2 = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sec = [...document.querySelectorAll("section.sec")].find((s) => n2((s.querySelector(".sec-n") || {}).innerText) === "🗒️");
        const f = sec && sec.querySelector(".kf-item.blau .fp-form");
        if (!f) return null;
        const pose = (el, v, proto) => {
          const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
          el.scrollIntoView({ block: "center", behavior: "instant" }); el.focus(); setter.call(el, v);
          el.dispatchEvent(new Event("input", { bubbles: true }));
          el.dispatchEvent(new Event("change", { bubbles: true }));
        };
        const titelFeld = [...f.querySelectorAll("input.inp")].find((i) => i.type !== "file" && i.type !== "date");
        const datum = f.querySelector(".datum-feld input[type=date]");
        const text = f.querySelector("textarea.inp");
        const prio = f.querySelector("select.inp");
        if (!titelFeld) return null;
        pose(titelFeld, titel, HTMLInputElement.prototype);
        if (datum) pose(datum, fr, HTMLInputElement.prototype);
        if (text) pose(text, "Vom Bloc BE gesetzt: Kontrollgang, Frist beachten.", HTMLTextAreaElement.prototype);
        return { titel: titelFeld.value, frist: datum ? datum.value : null,
          // Audit lot 1 : la Prioritaet est une JosanWahl, son libelle se lit sur le bouton.
          prio: prio ? prio.value : (n2((f.querySelector(".jw-knopf .jw-wert") || {}).innerText) || null),
          text: text ? text.value.slice(0, 60) : null };
      }, { titel: TITEL, frist });
      if (!gefuellt) return { statut: "BLOCKED", lu: { vorher }, grund: "le champ « Titel » du formulaire « Eigene Aufgabe » est introuvable" };
      await warten(400);

      const speichern = await klickInSektion(page, "🗒️", ".kf-item.blau .kf-lt-akt button.btn-prim");
      if (!speichern.ok) return { statut: "BLOCKED", lu: { vorher, gefuellt }, grund: `le bouton « Hinzufügen » du formulaire est absent ou fermé : ${speichern.grund}` };

      const geboren = await bisWahr(async () => { const l = await lesen(); return l.karte ? l : null; }, 45, 1200);
      if (!geboren) return { statut: "FAIL", lu: { vorher, gefuellt, nachher: await lesen() }, grund: `45 s après « Hinzufügen », aucune carte « ${TITEL} » ne se lit dans les zones de l'écran` };
      schritte.anlegen = { wiederverwendet: false, gefuellt, karte: geboren.karte };
    }

    // ---- ② « ▶ In Arbeit » — l EFFET est la couleur de la carte, pas le clic.
    const standJetzt = (await lesen()).karte;
    if (standJetzt && standJetzt.farbe !== "blau" && standJetzt.farbe !== "gruen") {
      const k1 = await karteKlick("▶");
      if (!k1.ok) return { statut: "BLOCKED", lu: { schritte, karte: standJetzt }, grund: `le geste « ▶ In Arbeit » n'est pas offert sur la carte : ${k1.grund}` };
      const blau = await bisWahr(async () => { const l = await lesen(); return l.karte && l.karte.farbe === "blau" ? l.karte : null; }, 30, 1000);
      if (!blau) return { statut: "FAIL", lu: { schritte, karte: (await lesen()).karte }, grund: "30 s après « ▶ In Arbeit », la carte ne porte pas la couleur « blau » de l'état « in Bearbeitung »" };
      schritte.in_arbeit = blau;
    } else {
      schritte.in_arbeit = { uebersprungen: true, farbe: standJetzt && standJetzt.farbe };
    }

    // ---- ③ « ✓ Erledigt » — Rückmeldung : la carte passe « gruen ».
    const k2 = await karteKlick("✓");
    if (!k2.ok) return { statut: "BLOCKED", lu: { schritte }, grund: `le geste « ✓ Erledigt » n'est pas offert sur la carte : ${k2.grund}` };
    const gruen = await bisWahr(async () => { const l = await lesen(); return l.karte && l.karte.farbe === "gruen" ? l.karte : null; }, 30, 1000);
    if (!gruen) return { statut: "FAIL", lu: { schritte, karte: (await lesen()).karte }, grund: "30 s après « ✓ Erledigt », la carte ne porte pas la couleur « gruen » de l'état « erledigt »" };
    schritte.erledigt = gruen;

    // ---- ④ La marche de la tache ASSIGNEE — sur UNE carte nommee, et
    //         mesuree contre ce que cette carte disait AVANT le clic.
    const kandidaten = await evaluateGeduldig(page, () => {
      const n2 = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const alle = [...document.querySelectorAll(".kf-item")];
      const tv = (k) => n2((k.querySelector(".kf-item-t") || {}).innerText);
      return alle.map((k, i) => ({ k, i })).filter(({ k }) => k.querySelector(".td-org")).map(({ k, i }) => {
        const titel = tv(k);
        const meta = n2((k.querySelector(".kf-item-z") || {}).innerText);
        const feld = k.querySelector(".td-org .datum-feld input[type=date]");
        return {
          titel,
          // Le RANG parmi les cartes qui portent EXACTEMENT ce titre : deux
          // cartes peuvent le partager, et un titre seul ne designe alors rien.
          rang: alle.slice(0, i).filter((x) => tv(x) === titel).length,
          meta_vorher: meta,
          hat_org_vorher: meta.includes("🗂"),
          datum_vorher: feld ? feld.value : null,
          feld_da: !!feld,
          knopf_da: !!k.querySelector(".td-org button"),
        };
      });
    });

    if (!kandidaten.length) {
      schritte.organisation = { ergebnis: "blockiert", gespielt: false,
        grund: "aucune tâche « 📌 Zugewiesen » encore ouverte sur cet écran : la marche « Organisation vorschlagen (wie & bis wann) → 📤 An Auftraggeber:in melden », que la fiche nomme comme Étape, n'a pas d'objet. Elle se pose depuis KOORDINATION › Alle Aufgaben (profils teamleiter/chefin/master), vue absente du menu de ce profil — ce lot ne peut pas la fabriquer" };
    } else {
      // On prefere une carte qui n a PAS encore de ligne « 🗂 » : l effet y est
      // sans ambiguite (la ligne APPARAIT). A defaut, on prend la premiere et
      // on exige que sa ligne CHANGE — avec une Frist differente de celle que
      // le champ porte deja, sinon il n y aurait rien a changer.
      const ziel = kandidaten.find((k) => !k.hat_org_vorher) || kandidaten[0];
      if (!ziel.feld_da || !ziel.knopf_da) {
        schritte.organisation = { ergebnis: "blockiert", gespielt: false, aufgabe: ziel.titel,
          grund: `la carte assignée « ${ziel.titel} » ne rend pas le bloc « .td-org » complet (champ de Frist : ${ziel.feld_da}, bouton « 📤 » : ${ziel.knopf_da})` };
      } else {
        const frist = await evaluateGeduldig(page, (schon) => {
          const mk = (n) => {
            const d = new Date(); d.setDate(d.getDate() + n);
            const p = (x) => String(x).padStart(2, "0");
            return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
          };
          const a = mk(3);
          return a === schon ? mk(4) : a;
        }, ziel.datum_vorher);

        const pose = await evaluateGeduldig(page, ({ titel, rang, fr }) => {
          const n2 = (s) => String(s || "").replace(/\s+/g, " ").trim();
          const tv = (k) => n2((k.querySelector(".kf-item-t") || {}).innerText);
          const k = [...document.querySelectorAll(".kf-item")].filter((x) => tv(x) === titel)[rang];
          const i = k && k.querySelector(".td-org .datum-feld input[type=date]");
          if (!i) return false;
          const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
          i.scrollIntoView({ block: "center", behavior: "instant" }); i.focus(); setter.call(i, fr);
          i.dispatchEvent(new Event("input", { bubbles: true }));
          i.dispatchEvent(new Event("change", { bubbles: true }));
          return true;
        }, { titel: ziel.titel, rang: ziel.rang, fr: frist });

        if (!pose) {
          schritte.organisation = { ergebnis: "blockiert", gespielt: false, aufgabe: ziel.titel,
            grund: "le champ de Frist du bloc « .td-org » de la carte visée n'est plus atteignable au moment de le remplir" };
        } else {
          await warten(400);
          const melden = await evaluateGeduldig(page, ({ titel, rang }) => {
            const n2 = (s) => String(s || "").replace(/\s+/g, " ").trim();
            const tv = (k) => n2((k.querySelector(".kf-item-t") || {}).innerText);
            const k = [...document.querySelectorAll(".kf-item")].filter((x) => tv(x) === titel)[rang];
            const b = k && [...k.querySelectorAll(".td-org button")]
              .find((x) => !x.disabled && x.getBoundingClientRect().height > 0);
            if (!b) return { ok: false };
            b.scrollIntoView({ block: "center", behavior: "instant" });
            const r = b.getBoundingClientRect();
            b.click();
            return { ok: true, text: n2(b.innerText), im_bild: r.top >= 0 && r.bottom <= window.innerHeight };
          }, { titel: ziel.titel, rang: ziel.rang });

          if (!melden.ok) {
            schritte.organisation = { ergebnis: "blockiert", gespielt: false, aufgabe: ziel.titel,
              grund: "le bouton « 📤 An Auftraggeber:in melden » de la carte visée est absent ou fermé" };
          } else {
            // L EFFET : CETTE carte, et une ligne « 🗂 » qui a CHANGE.
            const zurueck = await bisWahr(() => evaluateGeduldig(page, ({ titel, rang, vorher: mv }) => {
              const n2 = (s) => String(s || "").replace(/\s+/g, " ").trim();
              const tv = (k) => n2((k.querySelector(".kf-item-t") || {}).innerText);
              const k = [...document.querySelectorAll(".kf-item")].filter((x) => tv(x) === titel)[rang];
              if (!k) return null;
              const meta = n2((k.querySelector(".kf-item-z") || {}).innerText);
              if (!meta.includes("🗂")) return null;
              if (meta === mv) return null;
              return { meta: meta.slice(0, 200) };
            }, { titel: ziel.titel, rang: ziel.rang, vorher: ziel.meta_vorher }), 30, 1000);

            schritte.organisation = zurueck
              ? { ergebnis: "ok", gespielt: true, frist, aufgabe: ziel.titel, bouton: melden.text,
                meta_vorher: ziel.meta_vorher, meta_nachher: zurueck.meta }
              : { ergebnis: "fehler", gespielt: true, frist, aufgabe: ziel.titel, bouton: melden.text,
                meta_vorher: ziel.meta_vorher,
                grund: `30 s après « 📤 An Auftraggeber:in melden », la ligne « .kf-item-z » de la carte « ${ziel.titel} » ne porte pas « 🗂 Organisation » avec un contenu différent de celui d'avant le clic (avant : « ${ziel.meta_vorher} »)` };
          }
        }
      }
    }

    // ---- ⑤ La corbeille, gardee par sa question — et l ecran rendu propre.
    //
    //  SECOND TOUR (17.09) : ce pas rendait « la carte est toujours a l ecran :
    //  la suppression n a pas pris » sans dire POURQUOI. Or le OUI etait vrai
    //  — la boite ne part que par `antworten` (FrageHost.jsx:30-33) et le
    //  bouton clique etait « OK, löschen », le `.btn-prim` de Bestaetigen.jsx:
    //  143-151 — et la porte ne DEPLACE rien : `todoLoeschen` retire la tache
    //  du magasin (koordination/repository.js:565), sans corbeille ni etat
    //  « archiv » a relire. Apres un OUI vrai, trois chemins de l app peuvent
    //  laisser la carte, et deux temoins de plus les separent :
    //   · LE MOT DE L APP. `wrap` (TodoEcke.jsx:510-513) dit « ✓ Aufgabe
    //     gelöscht » quand la porte a rendu, et le message de l erreur quand
    //     elle a jete — et sur une erreur, `aktion` (todo/hooks.js:24-28)
    //     n appelle PAS `refresh()`, la carte reste. Ramasse dans la boucle,
    //     a 500 ms (lecon 5 en tete de fichier).
    //   · LE MAGASIN, lu par le client de l app (`koordSpeicherLesen`). Tache
    //     absente + carte presente = l ecran n a pas relu ; tache presente =
    //     l ecriture n est jamais arrivee au serveur.
    //  Le verdict garde sa nature : seule la carte PARTIE fait un PASS. Ce
    //  qui change, c est que le FAIL nomme le chemin et sa ligne.
    const k3 = await karteKlick("🗑");
    if (!k3.ok) return { statut: "FAIL", lu: { schritte }, grund: `la carte « selbst » ne porte aucune corbeille : ${k3.grund}` };
    // La boîte de la corbeille exige désormais un MOTIF (Pflicht) : sans lui
    // le `.btn-prim` reste `disabled` et le geste resterait planté sur la
    // question. `frageJa` le remplit de la marque du lot, de l'ancre et du
    // jour — ce qui fait de ce champ la TRACE de la suppression au Verlauf.
    const frage = await frageJa(page, { anker: "einsatzleiter-todos-meine-aufgaben · 🗑 Aufgabe" });
    if (!frage.ok) return { statut: "FAIL", lu: { schritte, frage }, grund: `la corbeille n'a pas posé sa question, ou la question n'a pas abouti : ${frage.grund}` };

    const gesehen = new Map();
    const toastsSammeln = async () => {
      let jetzt = [];
      try { jetzt = (await toastsLesen(page)) || []; } catch { jetzt = []; }
      for (const t of jetzt) { const k = `${t.typ}|${t.text}`; if (!gesehen.has(k)) gesehen.set(k, t); }
    };
    const weg = await bisWahr(async () => { await toastsSammeln(); const l = await lesen(); return l.karte ? null : l; }, 30, 500);
    const inFlight = await schreibungenAbwarten(page);
    await toastsSammeln();
    const toasts = [...gesehen.values()];

    if (!weg) {
      const speicher = await koordSpeicherLesen(page, TITEL);
      const nachher = await lesen();
      // Le chemin de l app, nomme par ce que les deux temoins disent.
      const okWort = toasts.find((t) => t.typ === "ok" || t.text.startsWith("✓"));
      const errWort = toasts.find((t) => t.typ === "err" || t.typ === "warn");
      const sp = speicher || {};
      const gelesen = !!sp.erreichbar && sp.key_da === true && Array.isArray(sp.mit_titel);
      const nochDa = gelesen ? sp.mit_titel.length > 0 : null;
      const vol = inFlight && !inFlight.ok ? ` ; ${inFlight.inFlight} écriture(s) encore en vol après ${inFlight.sekunden} s` : "";
      const kopf = "30 s après le OUI de la boîte « Wirklich löschen? » (bouton « OK, löschen », le .btn-prim de Bestaetigen.jsx:143-151 — la boîte ne part que par `antworten`, FrageHost.jsx:30-33), la carte est toujours à l'écran";
      let grund;
      if (errWort) {
        grund = `${kopf} et l'app a REFUSÉ en le disant : « ${errWort.text} » — sur une erreur, \`wrap\` (TodoEcke.jsx:510-513) n'appelle pas \`refresh()\` (todo/hooks.js:24-28) et la carte reste ; la phrase désigne la porte : « Aufgabe nicht gefunden » = koordination/repository.js:553, « Kollision » = storage.js:417 / 1220-1231, un refus du serveur = storage.js:495`
          + (nochDa === false ? " — et pourtant le magasin ne porte plus la tâche" : "") + vol;
      } else if (okWort && nochDa === false) {
        grund = `${kopf} alors que l'app a dit « ${okWort.text} » et que le magasin \`state:koordination\` ne porte plus la tâche : l'écriture a eu lieu (koordination/repository.js:565) et l'ÉCRAN N'A PAS RELU — \`aktion\` (todo/hooks.js:24-28) invalide ["koordination"], la liste vient de \`useQuery(["koordination","uebersicht"])\` (hooks.js:16-19) puis de \`td.meine\` (TodoEcke.jsx:649-674)${vol}`;
      } else if (okWort && nochDa === true) {
        grund = `${kopf} alors que l'app a dit « ${okWort.text} » : \`sSet\` (storage.js:398-504) a rendu sans erreur, mais le magasin \`state:koordination\` porte ENCORE la tâche (${sp.mit_titel.length}, statut ${JSON.stringify(sp.mit_titel.map((t) => t.status))})`
          + (sp.warteschlange && sp.warteschlange.da
            ? ` — l'écriture attend dans la file locale \`ausstand:schreiben\` (grund « ${sp.warteschlange.grund} », storage.js:485), que \`sGet\` sert pourtant avant le serveur (storage.js:279-280)`
            : " — sans entrée dans la file locale") + vol;
      } else if (!okWort && nochDa === true) {
        grund = `${kopf}, l'app n'a rien dit en 30 s (ni « ✓ … » ni erreur) et le magasin porte encore la tâche : le OUI a dénoué \`frage()\` (lib/frage.js:54-74) mais \`td.todoLoeschen\` n'a pas atteint \`sSet\` — la file sérielle de \`state:koordination\` (\`sSeriell\`, storage.js:1233-1241) retient une mutation précédente qui ne rend pas la main, ou \`wrap\` (TodoEcke.jsx:510-513) attend encore${vol}`;
      } else if (!okWort && nochDa === false) {
        grund = `${kopf}, l'app n'a rien dit et le magasin ne porte plus la tâche : l'écriture est passée (koordination/repository.js:565) sans que \`wrap\` (TodoEcke.jsx:510-513) rende la main ni que \`refresh()\` (todo/hooks.js:24-28) fasse relire l'écran${vol}`;
      } else {
        grund = `${kopf} ; l'app ${okWort ? `a dit « ${okWort.text} »` : "n'a rien dit en 30 s"} et le magasin \`state:koordination\` n'a pas pu être lu depuis la page (${sp.fehler || (sp.erreichbar ? "clé absente à cet endroit" : "window.storage absent")}) : la suppression n'a pas pris, et ce lancement ne peut pas dire si l'écriture a eu lieu${vol}`;
      }
      return { statut: "FAIL", lu: { schritte, frage, toasts, speicher, in_flight: inFlight, nachher }, grund };
    }
    schritte.korb = { frage_titel: frage.boite && frage.boite.titel, bouton: frage.bouton, karte_weg: true, toasts, in_flight: inFlight };

    // ---- LE VERDICT. La fiche porte QUATRE Etapes, et la marche de la tache
    //      assignee en est une. Le cycle « selbst » joue et relu ne suffit pas
    //      a l inscrire : PASS ne s ecrit que si TOUT ce que la phrase nomme a
    //      ete pose et relu. La corbeille est passee avant ce verdict, pour
    //      qu un BLOCKED ne laisse pas la carte de la sonde a l ecran.
    const lu = {
      quellen_vorher: vorher.quellen,
      bereiche: vorher.bereiche,
      zaehler_vorher: vorher.zaehler,
      zonen: vorher.zonen,
      zyklus: schritte,
      quellen_nachher: weg.quellen,
    };
    if (schritte.organisation.ergebnis === "fehler") {
      return { statut: "FAIL", lu, grund: schritte.organisation.grund };
    }
    if (schritte.organisation.ergebnis !== "ok") {
      return { statut: "BLOCKED", lu,
        grund: `le cycle « ✍️ selbst » est joué et relu de bout en bout (voir lu.zyklus), mais l'Étape « une tâche ASSIGNÉE lui impose un premier geste : proposer une Organisation → 📤 An Auftraggeber:in melden » n'a pas pu être jouée : ${schritte.organisation.grund}` };
    }
    return { statut: "PASS", lu };
  },

  // ==========================================================
  //  S39 · Meine Aufgaben › Ziele & Bericht — LIRE, SIGNALER, RENDRE COMPTE.
  //
  //  TROIS FAITS, et l ancre les nomme tous les trois.
  //
  //  ① LIRE SES OBJECTIFS. La vue `ziele` n est PAS dans le menu de ce profil
  //     (roles.js:184) : le bloc `<MeineZiele/>` est monte DANS « Meine
  //     Aufgaben » parce que c est le seul endroit commun aux huit Abteilungen
  //     (MeineZiele.jsx:14-28). On relit donc, sur CET ecran, les trois
  //     sections « 🎯 » — l entete, les TAGESZIELE et les WOCHENZIELE, avec
  //     leur compteur d atteinte (`zielFortschritt` : la pastille
  //     « n/m · q% », gruen/orange/rot).
  //
  //  ② SIGNALER UN FAIT ACCOMPLI. Une seule porte, `zielRueckmelden` : le
  //     bouton « ✓ Erledigt melden » ne parait que si `darfZielMelden(z, drole)
  //     && ZIEL_MELDBAR.includes(status)` — donc seulement sur un Ziel qui VISE
  //     cette Abteilung et qui est encore « offen » ou « unzureichend ». Le
  //     verdict, lui, reste entier chez le poseur : apres la Rückmeldung le
  //     statut devient « gemeldet » (pastille BLAUE, `zielStatusInfo`) et le
  //     bouton DISPARAIT (« gemeldet » n est pas dans ZIEL_MELDBAR). On mesure
  //     donc DEUX effets — une pastille bleue de plus, un bouton de moins —
  //     jamais le clic.
  //
  //  ③ RENDRE COMPTE. Le formulaire « 📤 BERICHT AN DIE LEITUNG » : periode
  //     (Tag ou Woche), jour, titre obligatoire (`berichtFehler`), puis
  //     « Senden ». L accuse se relit chez l AUTEUR, dans la liste
  //     `[data-testid="meine-berichte"]` — le seul selecteur stable que l app
  //     pose ici, et il est fait pour ca.
  //
  //  CE QUI EST HORS DE PORTEE, ET POURQUOI LE VERDICT LE DIT. Un Ziel se pose
  //  depuis KOORDINATION › Ziele, vue absente de ce profil : si le monde n en
  //  porte aucun pour « einsatzleiter », la marche ② n a pas d objet et ce lot
  //  ne peut PAS la fabriquer. Le geste rend alors BLOCKED en nommant
  //  exactement ce qui manque et qui peut le poser — le Bericht envoye et relu
  //  reste dans `lu`, pour que le pupitre n ait a rejouer que la moitie qui
  //  manque (REZEPTE §8.4 : on n inscrit PASS que si tout ce que la phrase
  //  nomme a ete pose et relu).
  // ==========================================================
  "einsatzleiter-todos-ziele-bericht": async (page, o) => {
    const nav = await zuMeineAufgaben(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu: { navi: nav, sektionen: await sektionen(page) }, grund: `l'écran « Meine Aufgaben » n'est pas atteint : ${nav.grund || "motif non rendu"}` };

    /** Les trois sections « 🎯 » et leurs tuiles — par la classe, jamais par
     *  le mot : `kf-chip blau` est la pastille d un Ziel « gemeldet », et
     *  `.kf-lt-akt button.btn-ghost` le bouton « ✓ Erledigt melden ». */
    const zieleLesen = () => evaluateGeduldig(page, () => {
      const n2 = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const secs = [...document.querySelectorAll("section.sec")]
        .filter((s) => n2((s.querySelector(".sec-n") || {}).innerText) === "🎯");
      const bloecke = secs.map((s) => ({
        titel: n2((s.querySelector(".sec-t") || {}).innerText),
        quote: n2((s.querySelector(".sec-h .kf-chip") || {}).innerText) || null,
        leer: !!s.querySelector(".empty"),
        hinweis: n2((s.querySelector(".sec-b .hint") || {}).innerText).slice(0, 160) || null,
        kacheln: [...s.querySelectorAll(".kf-liste .kf-item")].map((k) => ({
          titel: n2((k.querySelector(".kf-item-t") || {}).innerText).slice(0, 80),
          chips: [...k.querySelectorAll(".kf-item-h .kf-chip")].map((c) => ({ t: n2(c.innerText), klasse: c.className })),
          blaue_chips: k.querySelectorAll(".kf-item-h .kf-chip.blau").length,
          datum: n2((k.querySelector(".kf-item-z") || {}).innerText),
          melden: !![...k.querySelectorAll(".kf-lt-akt button.btn-ghost")].length,
          klickbar: k.classList.contains("klickbar"),
        })),
      }));
      const meldbar = [];
      for (const s of secs)
        for (const k of s.querySelectorAll(".kf-liste .kf-item"))
          if (k.querySelector(".kf-lt-akt button.btn-ghost"))
            meldbar.push(n2((k.querySelector(".kf-item-t") || {}).innerText).slice(0, 80));
      return { bloecke, meldbar, kacheln_gesamt: bloecke.reduce((a, b) => a + b.kacheln.length, 0) };
    });

    const ziele = await zieleLesen();
    if (!ziele.bloecke.length) {
      return { statut: "BLOCKED", lu: { sektionen: await sektionen(page) },
        grund: "aucune section « 🎯 » sur l'écran « Meine Aufgaben » : le bloc <MeineZiele/> n'est pas monté, l'Abteilung n'a nulle part où lire sa propre cible" };
    }

    // ---- ③ D ABORD LE BERICHT : il ne depend d aucune precondition, et son
    //        resultat reste utile meme si la Rückmeldung n a pas d objet.
    const heute = await heuteDerSeite(page);
    const berichtTitel = `BE-EL5 Lage des Tages ${heute}`;

    const berichteLesen = () => evaluateGeduldig(page, (titel) => {
      const n2 = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const liste = document.querySelector('[data-testid="meine-berichte"]');
      const zeilen = liste ? [...liste.querySelectorAll(".kf-item")].map((k) => ({
        titel: n2((k.querySelector(".kf-item-t") || {}).innerText),
        chips: [...k.querySelectorAll(".kf-chip")].map((c) => n2(c.innerText)),
        text: n2(k.innerText).slice(0, 220),
      })) : null;
      return { liste_da: !!liste, zeilen, meiner: zeilen ? zeilen.find((z) => z.titel.includes(titel)) || null : null };
    }, berichtTitel);

    let bericht = await berichteLesen();
    if (!bericht.meiner) {
      const auf = await klickInSektion(page, "📤", ".sec-h button.btn-ghost.sm");
      if (!auf.ok) return { statut: "BLOCKED", lu: { ziele, bericht }, grund: `le bouton « ＋ Bericht » de l'en-tête « 📤 BERICHT AN DIE LEITUNG » est absent : ${auf.grund}` };
      const formDa = await bisWahr(() => evaluateGeduldig(page, () => {
        const n2 = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sec = [...document.querySelectorAll("section.sec")].find((s) => n2((s.querySelector(".sec-n") || {}).innerText) === "📤");
        return sec && sec.querySelector(".kf-item.blau .fp-form") ? true : null;
      }), 15, 500);
      if (!formDa) return { statut: "BLOCKED", lu: { ziele, bericht }, grund: "le formulaire du Bericht ne s'ouvre pas après le clic sur « ＋ Bericht »" };

      // La periode : « ☀ » = Tagesbericht, « 🗓 » = Wochenbericht. Le
      // pictogramme tranche, la phrase est traduite.
      await klickInSektion(page, "📤", ".kf-item.blau .seg2 button", { txt: "☀" });
      await warten(500);

      const gefuellt = await evaluateGeduldig(page, ({ titel, tag }) => {
        const n2 = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sec = [...document.querySelectorAll("section.sec")].find((s) => n2((s.querySelector(".sec-n") || {}).innerText) === "📤");
        const f = sec && sec.querySelector(".kf-item.blau .fp-form");
        if (!f) return null;
        const pose = (el, v, proto) => {
          const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
          el.scrollIntoView({ block: "center", behavior: "instant" }); el.focus(); setter.call(el, v);
          el.dispatchEvent(new Event("input", { bubbles: true }));
          el.dispatchEvent(new Event("change", { bubbles: true }));
        };
        const datum = f.querySelector(".datum-feld input[type=date]");
        const titelFeld = [...f.querySelectorAll("input.inp")].find((i) => i.type !== "file" && i.type !== "date");
        const text = f.querySelector("textarea.inp");
        if (!titelFeld) return null;
        if (datum) pose(datum, tag, HTMLInputElement.prototype);
        pose(titelFeld, titel, HTMLInputElement.prototype);
        if (text) pose(text, "Einsatzleitung: Lage des Tages an die Leitung gemeldet (Bloc BE).", HTMLTextAreaElement.prototype);
        return { titel: titelFeld.value, datum: datum ? datum.value : null,
          periode: [...f.querySelectorAll(".seg2 button")].map((b) => ({ t: n2(b.innerText), aktiv: b.classList.contains("on") })) };
      }, { titel: berichtTitel, tag: heute });
      if (!gefuellt) return { statut: "BLOCKED", lu: { ziele, bericht }, grund: "le champ « Titel » du formulaire de Bericht est introuvable" };
      await warten(400);

      const senden = await klickInSektion(page, "📤", ".kf-item.blau .kf-lt-akt button.btn-prim");
      if (!senden.ok) return { statut: "BLOCKED", lu: { ziele, gefuellt }, grund: `le bouton « Senden » du Bericht est absent ou fermé : ${senden.grund}` };

      const relu = await bisWahr(async () => { const b = await berichteLesen(); return b.meiner ? b : null; }, 45, 1200);
      if (!relu) {
        const etat = await evaluateGeduldig(page, () => [...document.querySelectorAll(".toast, .toast-err, .tst")]
          .map((x) => (x.innerText || "").replace(/\s+/g, " ").trim()).slice(0, 4));
        return { statut: "FAIL", lu: { ziele, gefuellt, berichte: await berichteLesen(), toasts: etat },
          grund: `45 s après « Senden », le Bericht « ${berichtTitel} » ne se relit pas dans la liste « Meine Berichte » de son auteur` };
      }
      bericht = { ...relu, gesendet: true, gefuellt };
      await schreibungenAbwarten(page);
    } else {
      bericht = { ...bericht, gesendet: false, wiederverwendet: true };
    }

    // ---- ② LA RÜCKMELDUNG, sur le SEUL Ziel du bloc BE.
    //
    // 24.09.2026 — LE PREMIER BOUTON N EST PLUS UNE CIBLE. La recette cliquait
    // le premier « ✓ Erledigt melden » de l ecran : un Ziel de la campagne
    // aurait recu une Rückmeldung que ce profil ne peut pas reprendre (aucune
    // porte de retrait cote Abteilung : `zielRueckmelden` n a pas d inverse,
    // seul le poseur tranche). La cible est desormais le Ziel que le lot
    // teamleiter-2 seme pour cette Abteilung sous un nom fixe, « BE-TL Ziel
    // EL » (contrat du 24.09) ; son RETRAIT appartient au poseur, qui le
    // supprime a son tour suivant quand cette ancre est PASS.
    const ZIEL_MARKE = "BE-TL Ziel EL";
    const unsere = (ziele.meldbar || []).filter((t) => t.includes(ZIEL_MARKE));
    if (!unsere.length) {
      return { statut: "BLOCKED", lu: { ziele, bericht },
        grund: "les blocs « 🎯 » sont lus et le Bericht est envoyé puis relu (voir lu.bericht), mais aucun Ziel « " + ZIEL_MARKE + " » n'offre « ✓ Erledigt melden » : "
          + `${ziele.kacheln_gesamt} tuile(s) au total, ${(ziele.meldbar || []).length} meldbar dont aucune du bloc BE (les Ziele de la campagne ne sont pas touches). `
          + "Précondition : le semoir SAAT « ziel-el » du lot teamleiter-2 (`zielAnlegen(page, o, « BE-TL Ziel EL <jour> », { rolle: \"einsatzleiter\" })`, KOORDINATION › Ziele), à jouer sous le compte teamleiter AVANT le profil einsatzleiter" };
    }

    const avant = ziele.bloecke;
    const clic = await evaluateGeduldig(page, (marke) => {
      const n2 = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const secs = [...document.querySelectorAll("section.sec")]
        .filter((s) => n2((s.querySelector(".sec-n") || {}).innerText) === "🎯");
      for (const s of secs)
        for (const k of s.querySelectorAll(".kf-liste .kf-item")) {
          if (!n2((k.querySelector(".kf-item-t") || {}).innerText).includes(marke)) continue;
          const b = [...k.querySelectorAll(".kf-lt-akt button.btn-ghost")]
            .find((x) => !x.disabled && x.getBoundingClientRect().height > 0);
          if (!b) continue;
          const titel = n2((k.querySelector(".kf-item-t") || {}).innerText).slice(0, 80);
          b.scrollIntoView({ block: "center", behavior: "instant" });
          const r = b.getBoundingClientRect();
          b.click();
          return { ok: true, ziel: titel, bouton: n2(b.innerText),
            blaue_chips_vorher: k.querySelectorAll(".kf-item-h .kf-chip.blau").length,
            im_bild: r.top >= 0 && r.bottom <= window.innerHeight };
        }
      return { ok: false };
    }, ZIEL_MARKE);
    if (!clic.ok) return { statut: "FAIL", lu: { ziele, bericht }, grund: "le bouton « ✓ Erledigt melden » était lu sur une tuile et n'a pas pu être cliqué au geste suivant" };

    const frage = await frageJa(page, {
      text: "Erledigt — zur Prüfung durch die Leitung.",
      anker: "einsatzleiter-todos-ziele-bericht · ✓ Erledigt melden",
    });
    if (!frage.ok) return { statut: "FAIL", lu: { ziele, bericht, clic, frage }, grund: `la boîte « Ziel als erledigt melden? » n'a pas abouti : ${frage.grund}` };

    /** DEUX TITRES DE TUILE NE SE COMPARENT QU APRES AVOIR PERDU LEUR
     *  PICTOGRAMME DE STATUT, ET EN TOLERANT LA TRONCATURE. Les deux relevés
     *  viennent du même `n2(...).slice(0, 80)` et valent « <ic> <titel> ».
     *  `zielStatusInfo` (koordination/logic.js:395-405) donne « ○ » (offen) ou
     *  « ↩ » (unzureichend) AVANT — un seul code UTF-16 — et « 📩 » (gemeldet)
     *  APRÈS — deux codes. La chaîne d'avant garde donc 78 caractères de titre,
     *  celle d'après 77 : un `includes` est faux pour tout Ziel dont le titre
     *  atteint 78 caractères, et la sonde peindrait rouge une Rückmeldung
     *  réussie. On dépouille les DEUX côtés et on accepte qu'une des deux
     *  chaînes soit le début de l'autre. */
    const nu = (s) => String(s || "").replace(/^\S+\s+/u, "");
    const gleicherTitel = (a, b) => {
      const x = nu(a); const y = nu(b);
      return !!x && !!y && (x.startsWith(y) || y.startsWith(x));
    };

    // L EFFET, et il est double : une pastille bleue de plus, et le bouton qui
    // disparait (« gemeldet » n est pas dans ZIEL_MELDBAR).
    const nachher = await bisWahr(async () => {
      const z = await zieleLesen();
      for (const b of z.bloecke)
        for (const k of b.kacheln)
          if (gleicherTitel(k.titel, clic.ziel))
            if (!k.melden && k.blaue_chips > clic.blaue_chips_vorher) return { z, kachel: k };
      return null;
    }, 240, 1200);
    await schreibungenAbwarten(page, 240);
    if (!nachher) {
      return { statut: "FAIL", lu: { ziele_vorher: avant, ziele_nachher: await zieleLesen(), bericht, clic, frage },
        grund: `240 s après la Rückmeldung, la tuile « ${clic.ziel} » n'a pas perdu son bouton « Erledigt melden » et gagné sa pastille bleue « Rückmeldung: erledigt / wartet auf Prüfung »` };
    }
    // 24.09.2026 — UN seul rechargement, apres que les ecritures sont parties :
    // la Rückmeldung doit se relire cote serveur (pastille bleue, bouton parti).
    await page.reload({ waitUntil: "domcontentloaded" });
    const seite = await bisWahr(() => evaluateGeduldig(page, () => (document.querySelector(".side-nav") ? true : null)), 60, 500);
    const nav2 = seite ? await zuMeineAufgaben(page, o) : { ok: false, grund: "aucune barre laterale apres le rechargement" };
    const gehalten = nav2.ok ? await bisWahr(async () => {
      const z = await zieleLesen();
      for (const b of z.bloecke)
        for (const k of b.kacheln)
          if (gleicherTitel(k.titel, clic.ziel) && !k.melden && k.blaue_chips > clic.blaue_chips_vorher) return { z, kachel: k };
      return null;
    }, 240, 1200) : null;
    if (!gehalten) {
      return { statut: "FAIL", lu: { ziele_vorher: avant, kachel_vor_neuladen: nachher.kachel, navi: nav2, bericht, clic },
        grund: `apres rechargement, la tuile « ${clic.ziel} » ne porte plus la Rückmeldung (pastille bleue, bouton parti) : le serveur ne l a pas gardee${nav2.ok ? "" : ` (${nav2.grund || "ecran non atteint"})`}` };
    }

    return { statut: "PASS", lu: {
      ziele_vorher: avant,
      rueckmeldung: { ziel: clic.ziel, bouton: clic.bouton, frage_titel: frage.boite && frage.boite.titel,
        kachel_nachher: nachher.kachel },
      ziele_nachher: nachher.z.bloecke,
      bericht: { titel: berichtTitel, tag: heute, gesendet: bericht.gesendet,
        wiederverwendet: !!bericht.wiederverwendet, zeile: bericht.meiner },
      // Le retrait n est pas a ce profil : la Rückmeldung n a pas d inverse
      // cote Abteilung. Le Ziel « BE-TL Ziel EL » est supprime par son poseur
      // (teamleiter-2, SAAT « ziel-el-abbau ») des que cette ancre est PASS.
      nach_neuladen: gehalten.kachel,
      rueckweg: "Ziel « BE-TL Ziel EL » : supprime par son poseur, semoir SAAT « ziel-el-abbau » du lot teamleiter-2, joue quand cette ancre est PASS. Le Bericht « BE-EL5 Lage des Tages <jour> » reste dans « Meine Berichte » et chez la Leitung (reutilise au rejeu, jamais double)",
    } };
  },
};
