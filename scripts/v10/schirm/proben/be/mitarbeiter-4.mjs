// ============================================================
//  BLOC BE · mitarbeiter · lot 4 — 10 fonction(s) du document.
//
//  Chaque cle de GESTE est une ANCRE du document d Abbildung. La fonction
//  joue cette fonction-la a l ecran, RELIT ce qu elle vient de poser, et
//  rend { statut, lu, grund } : PASS seulement quand l ecran redit le fait,
//  FAIL quand il le contredit, BLOCKED quand l ecran n offre pas le geste.
//
//   S19  mitarbeiter-meine-daten  Profil › Meine Daten — Startpunkt (adresse) & Telefon
//   S19  mitarbeiter-nachweise  Profil › Nachweise (Sehtest, Tauglichkeit …) — réponse à un document demandé
//   S19  mitarbeiter-sprache-notfall  Profil › Sprache, Geburtstag & Notfallkontakt
//   S20  mitarbeiter-verfuegbarkeit  Profil › Meine Verfügbarkeit — 21 prochains jours
//   S20  mitarbeiter-push  Profil › Benachrichtigungen (Push)
//   S20  mitarbeiter-passwort  Profil › Passwort ändern
//   S20  mitarbeiter-fahrzeug  Profil › Mein Fahrzeug — Übernahme/Rückgabe, Panne, Fahrzeug anfragen
//   S21  mitarbeiter-unterkunft  Profil › Meine Unterkunft — Problem melden
//   S21  mitarbeiter-fahrgemeinschaft  Profil › Meine Fahrgemeinschaft — Ich komme / Doch nicht / Kann nicht / Problem
//   S21  mitarbeiter-cloche  Cloche › Bestätigen/Ablehnen directement depuis la notification
// ============================================================
//
//  ─────────────────────────────────────────────────────────────
//  CE LOT NE LIT PAS UN SEUL MOT D'ÉCRAN, ET VOICI POURQUOI.
//
//  Les quinze Mitarbeiter du monde portent CHACUN sa langue (datensatz.json :
//  m01 de, m02 tr, m03 fr, m04 en, m06 ro, m07 pl …) et tout libellé de cet
//  écran passe par `tt()`. Le joueur par défaut du profil « mitarbeiter » est
//  m01 (be-lauf.mjs, SPIELER_VON_PROFIL), mais `--spieler m07` est une ligne
//  de commande : une recette qui s'accrocherait à « Speichern » serait juste
//  aujourd'hui et fausse demain. On ne vise donc que :
//   · l ANCRE de l onglet du tabbar (`data-anker="ma-tab-profil"`, MA_TAB_PROFIL ;
//     01.10.2026 : la position ne tenait plus, « Heute » est entre en tete le 30.09) ;
//   · le PICTOGRAMME de chaque section, rendu par `Sec` dans `.sec-n` À CÔTÉ
//     du titre traduit (App.jsx l.455-458) : ☰ 🎓 🌐 📅 🔔 ✱ 🚗 🏠 ;
//   · le PICTOGRAMME en tête de chaque bouton, posé par le code et jamais
//     traduit : ✓ ↩ ⚠ ✗ 🙋 📝 👁 🙈 ;
//   · les CLASSES de la maison : `.kf-item`, `.kf-chip`, `.st-chip.genehmigt`,
//     `.verf-day.vp|.vx`, `.drow`, `.nc-akt-bestaetigen`, `.frage-box`,
//     `[data-testid=toast]` avec son `data-typ`, `#ma-anfrage-grund`.
//
//  DEUX SECTIONS PORTENT « 🚗 » SUR CE MÊME ONGLET (MEIN FAHRZEUG, rendue en
//  premier, puis MEINE FAHRGEMEINSCHAFT — App.jsx l.13623 et l.13631). On ne
//  les départage PAS par leur rang : celle du véhicule est la seule des deux
//  qui porte, dans les deux branches de son rendu, un bouton « 🙋 » (l.13909
//  et l.13914). Un ordre de rendu se change ; ce bouton-là est la fonction.
//
//  LE TOAST SE GUETTE, IL NE SE CUEILLE PAS. Un toast de succès vit 2 600 ms
//  (App.jsx, TOAST_MS.ok) et l'écriture qui le précède peut en prendre plus
//  sur le staging. Une lecture faite « après le clic » rate donc le seul mot
//  que l'écran dise du geste. On pose un MutationObserver AVANT le geste
//  (`toastWache`) et on relit ce qu'il a retenu : la 9e forme de faux vert
//  (« la sonde rend sa valeur trop tôt ») ne se joue pas ici.
//
//  CE QUI EST POSÉ, CE QUI EST REMIS, ET CE QUI RESTE. Trois catégories, et
//  aucune ne se confond avec une autre.
//
//   ① REMIS, ET LA REMISE EST JUGÉE. Les Stammdaten écrites par `updMe`
//      (Startpunkt, Telefon, langue, Geburtstag, Notfallkontakt) et les
//      disponibilités : chaque geste relit son fait APRÈS RECHARGEMENT, puis
//      REMET la valeur d'origine et la relit elle aussi. La remise n'est pas
//      seulement mesurée, elle est JUGÉE : une remise en état ratée fait
//      échouer le geste et nomme au pupitre ce qu'il doit rétablir. Un PASS
//      au-dessus d'un monde laissé déplacé serait un faux vert de plus.
//      `lu` porte les deux mesures, champ par champ (`gesetzt` et
//      `wiederhergestellt`).
//
//   ② POSÉ ET LAISSÉ, PARCE QU'IL NE SE RETIRE PAS. « mitarbeiter-nachweise »
//      dépose une ligne dans la Personalakte du salarié, sous un libellé
//      « VT2609 BE Nachweis <horodatage> » qui n'appartient qu'à ce lauf-là.
//      Une recette ne SUPPRIME rien d'un dossier du personnel : la ligne
//      reste, et chaque lauf pose la sienne. Le fichier ne prétend donc pas
//      que ce geste laisse le monde intact — il dit ce qu'il y ajoute.
//
//   ③ NON POSÉ, ET LE MOTIF EST ÉCRIT. « ✗ Kann nicht mitfahren » efface un
//      `empfangen` et prévient tout l'équipage : c'est une destruction dans un
//      objet que la recette n'a pas fabriqué. Elle ne le joue JAMAIS sur une
//      Fahrgemeinschaft du monde, quel que soit son statut, et rend BLOCKED
//      en nommant ce qui manque. Idem pour le Protokoll signé. Un BLOCKED
//      honnête vaut mieux qu'un vert payé d'une donnée détruite.
//
//   ④ LE MOT DE PASSE, SOUS L'EXCEPTION DU 24.09.2026. REZEPTE §1.3 tient
//      par défaut : sans JOSAN_BE_PASSWORT_AUSNAHME=1, « mitarbeiter-passwort »
//      rend BLOCKED comme avant. Avec elle, et sur le staging seulement, le
//      geste se joue en entier et REMET l'ancien secret ; la recette ne voit
//      jamais un secret, tout vit dans oeil/vt2609-passwort-ausnahme.mjs.
//
//  UNE ÉCRITURE NE SE COUPE PAS PAR UN RECHARGEMENT. `__josanInFlight` ne
//  compte que les `storage.set` DÉJÀ partis : entre le `onBlur` et le `set`,
//  la file peut tenir la valeur pendant que le tour précédent se termine, et
//  le compteur vaut 0 alors que rien n'est écrit. Tout rechargement qui suit
//  une écriture passe donc par `schreibungenRuhen` : un temps mort, puis DEUX
//  relevés à zéro séparés de 700 ms.
//  ─────────────────────────────────────────────────────────────
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { warten, schreibungenAbwarten } from "../_vt2609-kampagne.mjs";
import { maTabZu, MA_TAB_ANTRAEGE } from "../_vt2609-antraege-gemeinsam.mjs";
import { MA_TAB_PROFIL, frageBoxAusfuellen } from "../_rz-fg-gemeinsam.mjs";
// 24.09.2026 — la Freigabe-Probe (semoirs SAAT en fin de fichier) : la
// modale AntragModal du Mitarbeiter, visee par position et par valeur.
import { MA_TAB, modalDatum, modalTextarea, modalSenden } from "../_vt2609-frei-gemeinsam.mjs";
// 09.10.2026, audit lot 1 : `modalSelect` cherche un `select` natif ; l Art
// de l AntragModal est une JosanWahl (App.jsx l.21328) et le poseur rendait
// FAUX sans que personne le lise. L Art se pose par son RANG (« Urlaub » est
// la premiere des quatre, l.21329, et son libelle passe par tt()).
import { waehlen } from "../_hauswahl.mjs";
const ANTRAG_ART_WAHL = { innerhalb: ".modal-bg .modal:not(.frage-box)", index: 0 };
// 24.09.2026 — la sequence finale : garde d hote, photo A et fichier d etat
// vivent chez le master, une seule fois (be/_master-gemeinsam.mjs).
import { stagingWache, photoAusStand, standLesen, standSchreiben, standSchritt } from "./_master-gemeinsam.mjs";
// 24.09.2026 — l exception au §1.3 (decision de le propriétaire) : la porte et la
// sequence du mot de passe. Aucun secret ne traverse ce lot.
import { ausnahmeTor, passwortWechselProbe, AUSNAHME_VAR } from "../../../oeil/vt2609-passwort-ausnahme.mjs";

// ------------------------------------------------------------
//  24.09.2026 — LA SEQUENCE FINALE (be-schluss.mjs, fragment
//  docs/AUTOPILOT/VT2609/BE-SCHLUSS.d/mitarbeiter.json). Une ancre de ce lot
//  s y joue pour de vrai : mitarbeiter-fahrgemeinschaft (« ✗ Kann nicht
//  mitfahren » sur une Fahrgemeinschaft de rebut que la restauration de A
//  reprend). mitarbeiter-passwort n y est PAS, et n a pas a y etre : son
//  exception au §1.3 (le propriétaire, 24.09.2026) se remet elle-meme en etat
//  (ancien secret remis ET prouve) et ne depend d aucune photo A. Elle se
//  joue par be-lauf sous JOSAN_BE_PASSWORT_AUSNAHME=1 (voir le geste).
// ------------------------------------------------------------
const SCHLUSS_PHASE = (() => {
  const v = String(process.env.JOSAN_V10_SCHLUSSSEQUENZ || "").trim().toLowerCase();
  return ["spielen", "nachlesen"].includes(v) ? v : null;
})();
/** L empreinte de la photo A de CETTE sequence (be-schluss.mjs l inscrit sous
 *  `schluss.photo_sha` ; a defaut, celle du fichier d etat). */
const sequenzSha = (stand) => String((stand && stand.schluss && stand.schluss.photo_sha) || (stand && stand.sha256) || "");
/** L heure de la restauration de A inscrite APRES `iso`, ou null. */
function restauriertNach(stand, iso) {
  const l = (Array.isArray(stand && stand.schritte) ? stand.schritte : [])
    .filter((s) => s && s.anker === "master-backup-restaurer" && String(s.am || "") > String(iso || ""))
    .map((s) => String(s.am));
  const s = stand && stand.schluss;
  if (s && s.restauriert === true && String(s.restauriert_am || "") > String(iso || "")) l.push(String(s.restauriert_am));
  return l.length ? l.sort()[l.length - 1] : null;
}

// ------------------------------------------------------------
//  ①  L'INSTRUMENT : un seul `page.evaluate`, côté page, pour lire,
//     écrire et cliquer DANS une section repérée par son pictogramme.
//
//  Une fonction passée à `page.evaluate` ne porte pas sa fermeture : dix
//  helpers auraient été dix copies du même repérage de section, donc dix
//  occasions de diverger. Tout le travail côté page tient ici, et chaque
//  geste ne fait que lui dicter un ordre.
// ------------------------------------------------------------
const am = (page, b) => page.evaluate((b) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const secs = [...document.querySelectorAll("section.sec")];
  const nSec = (s) => n((s.querySelector(".sec-n") || {}).innerText);
  let cands = secs.filter((s) => nSec(s) === b.picto);
  if (b.enthaelt) cands = cands.filter((s) => n(s.innerText).includes(b.enthaelt));
  if (b.ohne) cands = cands.filter((s) => !n(s.innerText).includes(b.ohne));
  const s = cands[b.nth || 0];
  if (!s) {
    return { ok: false, grund: `aucune section « ${b.picto} »`
      + (b.enthaelt ? ` contenant « ${b.enthaelt} »` : "")
      + (b.ohne ? ` sans « ${b.ohne} »` : ""),
      sektionen: secs.map(nSec).filter(Boolean) };
  }

  //  La lecture complète d'une section : ce que l'écran MONTRE, sans un mot
  //  interprété. Elle sert de preuve `lu` à presque tous les gestes.
  const lesen = () => ({
    titel: n((s.querySelector(".sec-t") || {}).innerText),
    laedt: !!s.querySelector(".skel-karte"),
    text: n(s.innerText).slice(0, 700),
    felder: [...s.querySelectorAll("input, select, textarea")].map((e) => ({
      tag: e.tagName, typ: e.type || "", wert: String(e.value == null ? "" : e.value),
      klasse: String(e.className || ""), aus: !!e.disabled })),
    //  `[...texte][0]` et non `slice(0,1)` : « 🙋 » et « 📝 » sont des paires
    //  de substitution UTF-16, et un demi-caractère au registre est illisible.
    knoepfe: [...s.querySelectorAll("button")].map((x) => ({
      text: n(x.innerText).slice(0, 60), picto: [...n(x.innerText)][0] || "",
      klasse: String(x.className || ""), aus: !!x.disabled })),
    chips: [...s.querySelectorAll(".kf-chip, .st-chip, .wchip")].map((c) => ({
      text: n(c.innerText), klasse: String(c.className || "") })),
    hinweise: [...s.querySelectorAll(".hint")].map((h) => n(h.innerText).slice(0, 220)),
    zeilen: [...s.querySelectorAll(".drow")].map((d) => n(d.innerText).slice(0, 180)),
    tage: [...s.querySelectorAll(".verf-day")].map((d) => ({
      text: n(d.innerText), klasse: String(d.className || "") })),
  });

  if (b.tun === "lesen") return { ok: true, ...lesen() };

  const liste = b.sel ? [...s.querySelectorAll(b.sel)] : [];

  if (b.tun === "schreiben") {
    const el = liste[b.index || 0];
    if (!el) return { ok: false, grund: `aucun « ${b.sel} » (n° ${b.index || 0}) dans la section « ${b.picto} »`, ...lesen() };
    if (el.disabled || el.readOnly) return { ok: false, grund: `le champ « ${b.sel} » n° ${b.index || 0} est inerte (disabled/readOnly)`, ...lesen() };
    const vorher = String(el.value == null ? "" : el.value);
    // CLAUSE 459 — une JosanWahl est un BOUTON : le setter de
    // HTMLInputElement y poserait une propriete "value" que personne ne lit,
    // et ce poseur rendrait VRAI pour un geste qui n a rien fait. On LEVE,
    // avec le motif et le bon outil (_hauswahl.mjs).
    if (el.classList && (el.classList.contains("jw-knopf") || el.classList.contains("jw"))) {
      throw new Error("CLAUSE 459 : l element vise est une liste de choix de la maison (JosanWahl), pas un champ. "
        + "Sa valeur ne se pose pas par un setter : il faut ouvrir sa feuille et cliquer une option. "
        + "Appeler waehlen()/lireWahl() de scripts/v10/schirm/proben/_hauswahl.mjs.");
    }
    const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype
      : el.tagName === "SELECT" ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
    el.scrollIntoView({ block: "center", behavior: "instant" });
    el.focus();
    setter.call(el, String(b.wert));
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    //  L'écriture des Stammdaten part au `onBlur` (App.jsx l.15026, l.15029,
    //  l.15071, l.15073, l.15075) : sans ce blur, la valeur est tapée et
    //  jamais enregistrée. React écoute `focusout`, que `blur()` émet.
    if (b.blur !== false) el.blur();
    return { ok: true, vorher, gesetzt: String(el.value == null ? "" : el.value) };
  }

  if (b.tun === "klicken") {
    let el = null;
    if (b.beginnt) el = liste.find((x) => n(x.innerText).startsWith(b.beginnt));
    else el = liste[b.index || 0];
    if (!el) {
      return { ok: false,
        grund: b.beginnt
          ? `aucun « ${b.sel} » commençant par « ${b.beginnt} » dans la section « ${b.picto} »`
          : `aucun « ${b.sel} » (n° ${b.index || 0}) dans la section « ${b.picto} »`,
        angeboten: liste.map((x) => n(x.innerText).slice(0, 40)) };
    }
    if (el.disabled || el.getAttribute("aria-disabled") === "true") {
      return { ok: false, grund: `le bouton « ${n(el.innerText).slice(0, 40)} » est désactivé`,
        titel: el.getAttribute("title") || "" };
    }
    //  4e forme du faux vert : un élément hors écran reste « cliqué ». On
    //  mesure le rectangle APRÈS l'avoir amené au centre, et on le rend.
    el.scrollIntoView({ block: "center", behavior: "instant" });
    const r = el.getBoundingClientRect();
    const sichtbar = r.width > 0 && r.height > 0
      && r.top >= 0 && r.left >= 0
      && r.bottom <= (window.innerHeight || 0) && r.right <= (window.innerWidth || 0);
    el.click();
    return { ok: true, text: n(el.innerText).slice(0, 60), sichtbar,
      rechteck: { x: Math.round(r.x), y: Math.round(r.y), b: Math.round(r.width), h: Math.round(r.height) } };
  }

  return { ok: false, grund: `ordre inconnu : « ${b.tun} »` };
}, b);

/** La section est là ET elle a fini de charger (le squelette `.skel-karte`
 *  des trois fiches Fahrzeug/Unterkunft/Fahrgemeinschaft a disparu). */
async function sekAbwarten(page, b, sekunden = 20) {
  const fin = Date.now() + sekunden * 1000;
  let r = null;
  for (;;) {
    r = await am(page, { ...b, tun: "lesen" });
    if (r.ok && !r.laedt) return r;
    if (Date.now() > fin) return r;
    await warten(600);
  }
}

// ------------------------------------------------------------
//  ②  LA GUETTE DES TOASTS. Un toast de succès vit 2 600 ms ; l'écriture
//      qui le précède peut en prendre davantage. On observe le DOM au lieu
//      de le photographier.
// ------------------------------------------------------------
async function toastWache(page) {
  return page.evaluate(() => {
    if (window.__beToastWache) return (window.__beToasts || []).length;
    window.__beToasts = [];
    //  UN TOAST SE COMPTE PAR ÉLÉMENT, PAS PAR TEXTE. La guette dédoublonnait
    //  autrefois sur (texte, type) pour toute la vie de la page : le second
    //  « ✓ Bestätigt — gute Fahrt! » d'un même lauf (la paire ✓/↩ puis sa
    //  remise en état) ou un signalement rejoué dans la même page étaient
    //  retenus une fois pour toutes, et le geste suivant lisait « aucun toast »
    //  devant un toast bien réel. Chaque `div[data-testid=toast]` que React
    //  monte est un nœud neuf (clé = id du toast, App.jsx l.1920) : on le
    //  retient UNE fois, par identité, et deux toasts identiques à deux
    //  instants différents comptent pour deux.
    window.__beToastGesehen = new WeakSet();
    const sammeln = () => {
      for (const t of document.querySelectorAll("[data-testid=toast]")) {
        if (window.__beToastGesehen.has(t)) continue;
        const o = { typ: t.getAttribute("data-typ") || "",
          text: String(t.innerText || "").replace(/\s+/g, " ").trim().slice(0, 240),
          zeit: Date.now() };
        if (!o.text) continue;
        window.__beToastGesehen.add(t);
        window.__beToasts.push(o);
      }
    };
    window.__beToastWache = new MutationObserver(sammeln);
    window.__beToastWache.observe(document.body, { childList: true, subtree: true, characterData: true });
    sammeln();
    return window.__beToasts.length;
  });
}

/** Les toasts apparus depuis la marque, en attendant qu'il en vienne au
 *  moins un (jusqu'à `sekunden`). Rend toujours une liste, jamais null. */
async function toastSeit(page, marke, sekunden = 12) {
  const fin = Date.now() + sekunden * 1000;
  for (;;) {
    const l = await page.evaluate((m) => (window.__beToasts || []).slice(m), marke);
    if (l.length || Date.now() > fin) return l;
    await warten(300);
  }
}

/** LA MÊME GUETTE, MAIS ELLE NE SE CLÔT QUE SUR LE TOAST DU GESTE. `toastSeit`
 *  rend au PREMIER toast venu : un avis de sentinelle ou de version aurait
 *  clos l'attente avant la réponse de la porte. Ici on attend jusqu'à ce
 *  qu'un toast satisfasse `passt` (ou que le délai tombe), et on rend AUSSI
 *  le temps mis : sur un staging où trois voies écrivent en même temps, la
 *  chaîne « Verlauf + cloches » qui précède un toast dure des dizaines de
 *  secondes (voir ⑦ ci-dessous), et cette durée est une mesure, pas un
 *  hasard. Rend { toasts, nach_s }. */
async function toastAbwarten(page, marke, sekunden, passt) {
  const t0 = Date.now();
  const fin = t0 + sekunden * 1000;
  for (;;) {
    const l = await page.evaluate((m) => (window.__beToasts || []).slice(m), marke);
    if (l.some(passt) || Date.now() > fin) return { toasts: l, nach_s: Math.round((Date.now() - t0) / 1000) };
    await warten(400);
  }
}

/** Le toast qu'un geste attend : la réponse de sa porte, en bien (« ✓ … »)
 *  ou en mal (`data-typ` err/warn). Rien d'autre ne clôt la guette. */
const toastAntwort = (t) => t.typ === "err" || t.typ === "warn" || t.text.startsWith("✓");

/** Un toast que le CODE a préfixé d'un « ✓ » : c'est le seul morceau de ces
 *  messages que `tt()` ne traduit pas (App.jsx l.13679, l.13749, l.13783,
 *  l.13865, l.13892, l.13547). `data-typ` distingue l'échec sans un mot. */
const toastErfolg = (l) => (l || []).find((t) => t.typ !== "err" && t.typ !== "warn" && t.text.startsWith("✓"));
const toastFehler = (l) => (l || []).find((t) => t.typ === "err" || t.typ === "warn");

// ------------------------------------------------------------
//  ③  ALLER À L'ÉCRAN, ET Y REVENIR APRÈS UN RECHARGEMENT.
// ------------------------------------------------------------
/** La coquille du Mitarbeiter est montée : `nav.tabbar` porte ses six entrées
 *  (App.jsx l.13569). Sans cette attente, un `maTabZu` lancé dans le creux qui
 *  suit un rechargement clique dans le vide et rend `false` — et le geste
 *  suivant lit l'onglet Plan en croyant lire le Profil. */
async function tabbarAbwarten(page, sekunden = 30) {
  const fin = Date.now() + sekunden * 1000;
  for (;;) {
    let n = 0;
    try { n = await page.evaluate(() => document.querySelectorAll("nav.tabbar button").length); } catch { n = 0; }
    if (n >= 6) return n;
    if (Date.now() > fin) return n;
    await warten(500);
  }
}

/** ON NE SE CONTENTE PAS D'AVOIR CLIQUÉ L'ONGLET : on vérifie qu'il est LÀ.
 *  « MEINE DATEN » (☰) n'existe que sur l'onglet Profil ; tant qu'elle n'est
 *  pas rendue, on n'est pas arrivé, et on réessaie. Mesurer l'effet, jamais
 *  le clic — y compris pour un simple déplacement d'écran. */
async function zumProfil(page, versuche = 3) {
  let letzte = null;
  for (let i = 0; i < versuche; i++) {
    await tabbarAbwarten(page);
    await maTabZu(page, MA_TAB_PROFIL);
    await warten(1200);
    await toastWache(page);
    letzte = await am(page, { picto: "☰", tun: "lesen" });
    if (letzte.ok) return letzte;
    await warten(1200);
  }
  return letzte || { ok: false, grund: "l'onglet Profil n'a pas été atteint" };
}

/** REZEPTE §7.16 : on n'abandonne jamais une écriture en vol avec la page.
 *  On attend `__josanInFlight = 0`, PUIS on recharge, PUIS on revient sur
 *  l'onglet Profil et on réarme la guette (le rechargement l'a effacée). */
async function neuLaden(page) {
  const schreib = await schreibungenAbwarten(page, 60);
  try { await page.reload({ waitUntil: "networkidle2" }); }
  catch (e) { return { schreib, neu: false, grund: String((e && e.message) || e).slice(0, 120) }; }
  //  7e piège : une navigation pendant une lecture tue la mesure. On attend la
  //  coquille AVANT de toucher quoi que ce soit, jamais un délai à l'aveugle.
  const tabs = await tabbarAbwarten(page, 40);
  const zurueck = await zumProfil(page);
  return { schreib, neu: true, tabs, profil_erreicht: !!(zurueck && zurueck.ok) };
}

/** LE COMPTEUR D'ÉCRITURES RETOMBE À ZÉRO ENTRE DEUX ÉCRITURES COALESCÉES.
 *  `schreibungenAbwarten` lit `window.__josanInFlight`, qui ne compte que les
 *  `window.storage.set` DÉJÀ partis (scripts/v10/gemeinsam.mjs l.899-907).
 *  Entre le `onBlur` d'un champ et le `set` correspondant, `letzteSchreibfolge
 *  .plane()` peut tenir la valeur dans `wartend` pendant que le tour précédent
 *  se termine, et `stammdatenSchreiben` peut faire un `await sGet(...)` (le cas
 *  après chaque rechargement, quand `letzterBlob` est nul). Pendant tout cet
 *  intervalle le compteur vaut 0 : un rechargement lancé là-dessus coupe
 *  l'écriture, et le geste rend FAIL pour un défaut qui n'existe pas.
 *  On pose donc un temps mort, puis on exige DEUX relevés à zéro séparés de
 *  700 ms — un creux passager ne se lit plus comme « rien en vol ». */
async function schreibungenRuhen(page, sekunden = 60) {
  await warten(1200);
  const a = await schreibungenAbwarten(page, sekunden);
  await warten(700);
  const b = await schreibungenAbwarten(page, sekunden);
  return { erster: a, zweiter: b, ok: !!(a && a.ok && b && b.ok) };
}

/** Le rechargement qui suit une écriture : jamais sans le plancher ci-dessus. */
async function neuLadenNachSchreiben(page) {
  const ruhe = await schreibungenRuhen(page, 60);
  const r = await neuLaden(page);
  return { ...r, ruhe };
}

/** La boîte `frage()` de la maison est-elle ouverte ? (7e forme du faux
 *  vert : un geste arrêté sur une question ne rend ni erreur ni compte.) */
async function frageAbwarten(page, sekunden = 10) {
  const fin = Date.now() + sekunden * 1000;
  for (;;) {
    const da = await page.evaluate(() => {
      const b = document.querySelector(".frage-box");
      if (!b) return null;
      return { titel: String((b.querySelector(".modal-h") || {}).innerText || "").replace(/\s+/g, " ").trim().slice(0, 120),
        feld: !!b.querySelector("textarea.frage-voll, input.frage-voll"),
        prim: !!b.querySelector(".m-actions button.btn-prim") };
    });
    if (da) return da;
    if (Date.now() > fin) return null;
    await warten(300);
  }
}

/** Le motif que ce lot écrit partout : il se reconnaît dans n'importe quel
 *  journal, et il dit d'où il vient. */
const MOTIF = (quoi) => `VT2609 · bloc BE (recette d'écran, 07.10.2026) : ${quoi}. Aucune action attendue.`;

/** LA MARQUE DE REBUT : le seul laissez-passer pour un geste DESTRUCTIF.
 *  Une recette a le droit de défaire ce qu'elle a fabriqué, sous une marque
 *  qui n'appartient qu'à elle ; elle n'a pas le droit de défaire un objet
 *  TROUVÉ dans le monde. « ✗ Kann nicht mitfahren » efface un `empfangen` et
 *  prévient tout l'équipage sans retour possible : il ne se pose que sur une
 *  Fahrgemeinschaft dont le titre — « 🚗 {baustelle} · {datum} » — porte cette
 *  marque, c'est-à-dire une FG que le pupitre a créée POUR être détruite. */
const FG_AUSSCHUSS_MARKE = "VT2609 BE AUSSCHUSS";

//  LA VALEUR D'ORIGINE SE LIT À L'ÉCRAN, JAMAIS DANS `datensatz.json`. Le sol
//  décrit le monde SEMÉ ; quatorze jours de campagne ont pu le déplacer. Ce
//  qu'un geste doit remettre, c'est ce que l'écran portait à la seconde où il
//  l'a lu — sinon la « remise en état » écrirait une valeur périmée.

// ------------------------------------------------------------
//  ④  LES CARTES DE « MEINE FAHRGEMEINSCHAFT », sans un mot.
//      Une carte est un `.kf-item` dont le titre porte « 🚗 » ET une date
//      ISO (App.jsx l.13762 : « 🚗 {baustelle} · {datum} »). Celle de
//      MEIN FAHRZEUG porte « 🚗 {kennzeichen} » et AUCUNE date.
// ------------------------------------------------------------
const fgKarten = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  return [...document.querySelectorAll(".kf-item")]
    .map((c, i) => ({ c, i, t: n((c.querySelector(".kf-item-t") || {}).innerText) }))
    .filter((x) => x.t.includes("🚗") && /\d{4}-\d{2}-\d{2}/.test(x.t))
    .map((x) => ({
      i: x.i, titel: x.t,
      chip: (() => { const y = x.c.querySelector(".kf-item-h .kf-chip"); return y ? { klasse: String(y.className || ""), text: n(y.innerText) } : null; })(),
      fakten: [...x.c.querySelectorAll(".uk-fakten > span")].map((y) => n(y.innerText)),
      pictos: [...x.c.querySelectorAll(".kf-lt-akt button")].map((y) => [...n(y.innerText)][0] || ""),
      knoepfe: [...x.c.querySelectorAll(".kf-lt-akt button")].map((y) => ({ text: n(y.innerText).slice(0, 40), aus: !!y.disabled })),
    }));
});

const fgKlick = (page, karteIndex, picto) => page.evaluate(({ i, p }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const c = [...document.querySelectorAll(".kf-item")][i];
  if (!c) return { ok: false, grund: "la carte a disparu de l'écran entre la lecture et le clic" };
  const b = [...c.querySelectorAll(".kf-lt-akt button")].find((x) => n(x.innerText).startsWith(p));
  if (!b) return { ok: false, grund: `aucun bouton « ${p} » sur cette carte`,
    angeboten: [...c.querySelectorAll(".kf-lt-akt button")].map((x) => [...n(x.innerText)][0] || "") };
  if (b.disabled) return { ok: false, grund: `le bouton « ${p} » est désactivé` };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, text: n(b.innerText).slice(0, 40) };
}, { i: karteIndex, p: picto });

/** Attend qu'une carte satisfasse `pruefung` (exprimée côté Node sur l'objet
 *  rendu par `fgKarten`), en la retrouvant par son TITRE : l'index peut
 *  bouger quand une autre carte se rafraîchit.
 *
 *  `neuLaden: false` — NE PAS RECHARGER AU BOUT DU DÉLAI. Un rechargement
 *  coupe tout ce que la page a encore en main : la file `sSeriell` de la
 *  clé (storage.js l.1233-1241), les cloches en cours d'envoi, le toast qui
 *  n'est pas encore venu. Le second tour l'a mesuré : le ✓ attendait dans
 *  la file derrière le ↩, le rechargement à 75 s a tué la file, et l'écran a
 *  été accusé de ne pas relire un fait qui n'avait jamais pu s'écrire. Un
 *  appelant qui n'a pas encore lu ses toasts ni vu retomber les écritures
 *  passe donc `neuLaden: false`, et recharge lui-même, après. */
async function fgAbwarten(page, titel, pruefung, sekunden = 60, { neuLaden: darfNeuLaden = true } = {}) {
  const t0 = Date.now();
  const fin = t0 + sekunden * 1000;
  let k = null;
  for (;;) {
    const l = await fgKarten(page);
    k = l.find((x) => x.titel === titel) || null;
    if (k && pruefung(k)) return { ok: true, karte: k, dauer_s: Math.round((Date.now() - t0) / 1000), neu: false };
    if (Date.now() > fin) break;
    await warten(900);
  }
  if (!darfNeuLaden) return { ok: false, karte: k, dauer_s: Math.round((Date.now() - t0) / 1000), neu: false };
  //  REZEPTE §7.14 : un rafraîchissement manqué se MESURE, il ne se confond
  //  pas avec un fait absent. On recharge une fois, et on le dit.
  await neuLaden(page);
  const l = await fgKarten(page);
  k = l.find((x) => x.titel === titel) || null;
  return { ok: !!(k && pruefung(k)), karte: k, dauer_s: Math.round((Date.now() - t0) / 1000), neu: true };
}

/** UN PICTO DE LA PAIRE, DU CLIC À LA RELECTURE, SANS RIEN COUPER. La porte
 *  d'un picto ne rend la main qu'après TOUTE sa chaîne : `empfangZurueckziehen`
 *  (repository.js l.1077-1104) écrit, journalise, invalide (la carte change
 *  ICI, à 3 s), puis `meldeTeilnehmer` (l.559-580) envoie jusqu'à cinq
 *  cloches, chacune relisant et réécrivant toute la liste `state:notifv2`
 *  (notifications/repository.js l.771-790) sous les collisions des autres
 *  voies ; le toast (App.jsx l.13953, l.13924) ne vient qu'après. Et la porte
 *  suivante sur la même clé ATTEND dans la file `seriellesRepository(FAHRGN_KEY)`
 *  (repository.js l.1232-1233). Donc, dans l'ordre : ① le toast de la porte,
 *  jusqu'à 90 s ; ② la carte, sans recharger ; ③ les écritures retombées ;
 *  ④ seulement alors, si la carte n'a pas suivi, UN rechargement et une
 *  dernière lecture. Rend tout ce qui a été mesuré. */
async function fgPictoRelesen(page, titel, picto, marke) {
  const ziel = picto === "✓" ? "↩" : "✓";
  const pruefung = (x) => x.pictos.includes(ziel) && !x.pictos.includes(picto);
  const t = await toastAbwarten(page, marke, 90, toastAntwort);
  const bon = toastErfolg(t.toasts), mauvais = toastFehler(t.toasts);
  let r = await fgAbwarten(page, titel, pruefung, bon ? 20 : 30, { neuLaden: false });
  const ruhe = await schreibungenRuhen(page, 90);
  let neu = false;
  if (!r.ok && !mauvais) {
    neu = true;
    await neuLaden(page);
    r = await fgAbwarten(page, titel, pruefung, 12, { neuLaden: false });
  }
  return { ok: r.ok, bon, mauvais, toasts: t.toasts, toast_nach_s: t.nach_s, karte: r.karte,
    dauer_s: r.dauer_s, neu_geladen: neu, ruhe,
    pictos_nachher: r.karte ? r.karte.pictos : null, chip_nachher: r.karte ? r.karte.chip : null };
}

/** Ce que les pictogrammes d'une carte disent, pour un `grund` lisible : « ⚠ »
 *  est le bouton « Problem melden », TOUJOURS rendu (App.jsx l.13955-13956) ;
 *  il n'est ni un conflit ni un état. Le seul état lisible est ✓ (aucune
 *  Zusage de cet homme) contre ↩ (sa Zusage est posée). */
const pictosWort = (p) => `${(p || []).join(" ") || "aucun"} (⚠ = le bouton « Problem melden », toujours présent ; ✓ = pas de Zusage, ↩ = Zusage posée)`;

// ------------------------------------------------------------
//  ⑤  LA CLOCHE, sans un mot non plus (NotificationCenter.jsx l.253-258 :
//      la classe du bouton PORTE le `kind` de l'action).
// ------------------------------------------------------------
const glockeOeffnen = (page) => page.evaluate(() => {
  const b = document.querySelector("button.nbell");
  if (!b) return { ok: false, grund: "aucun bouton `button.nbell` dans l'en-tête du Mitarbeiter" };
  if (!document.querySelector(".nbell-panel")) { b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); }
  return { ok: true, badge: String(((b.querySelector(".nbell-badge") || {}).innerText) || "0").trim() };
});

const glockeLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const panel = document.querySelector(".nbell-panel");
  if (!panel) return { offen: false };
  const items = [...panel.querySelectorAll(".nc-item")].map((it, i) => ({
    i,
    titel: n((it.querySelector(".nc-t") || {}).innerText).slice(0, 120),
    klasse: String(it.className || ""),
    erledigt: /(^|\s)erledigt(\s|$)/.test(String(it.className || "")),
    vergangen: !!it.querySelector(".nc-vergangen"),
    bestaetigen: !!it.querySelector("button.nc-akt-bestaetigen"),
    ablehnen: !!it.querySelector("button.nc-akt-ablehnen"),
    grundfeld: !!it.querySelector("input.nc-grund"),
    //  Une ligne peut vivre DANS un groupe (voir `glockeEntfalten`) : on le dit.
    in_gruppe: !!it.closest(".nc-gruppe"),
  }));
  const gruppen = [...panel.querySelectorAll(".nc-gruppe")];
  return { offen: true, anzahl: items.length, items,
    leer: !!panel.querySelector(".nc-leer"),
    //  Ce que le panneau annonce lui-même : le compte « Zu erledigen »
    //  (NotificationCenter.jsx l.464, `<i>`), le nombre de groupes rendus et
    //  ceux encore repliés (un groupe replié n'a AUCUN `.nc-item` sous lui).
    zu_erledigen: n(((panel.querySelector(".nc-sec i") || {}).innerText) || ""),
    gruppen: gruppen.length,
    gruppen_zu: gruppen.filter((g) => !g.querySelector(".nc-item")).length,
    periode: n(((panel.querySelector(".nc-filter button.on") || {}).innerText) || "") };
});

/** LE PANNEAU CACHE CE QU'IL REGROUPE, ET LA RECETTE NE LE VOYAIT PAS.
 *  Le second tour lisait 15 `.nc-item`, tous « erledigt », sous un badge à
 *  47 : les quinze étaient la section « Infos ». La section « Zu erledigen »
 *  — celle où vit une Zuweisung non lue, `wichtig` (repository.js l.117,
 *  logic.js l.216-222) — n'avait AUCUN `.nc-item` dans le DOM : à partir de
 *  six lignes (GRUPPE_AB, NotificationCenter.jsx l.30, l.330-331) la cloche
 *  rend des `.nc-gruppe` REPLIÉS, dont les lignes ne se montent qu'une fois
 *  l'en-tête cliqué (l.285-304 : `offen && g.meldungen.map(...)`). Et la
 *  période par défaut est « woche » (l.314) ; `ergaenzeOffene` (logic.js
 *  l.408-413) y remet bien les non-lues, mais on ne joue pas un geste sur une
 *  fenêtre qu'on n'a pas ouverte en entier.
 *  On pose donc la période « Alle » — le 4e onglet du `.nc-filter`, par
 *  POSITION (PERIODEN l.28 : tag, woche, monat, alle ; le libellé est
 *  traduit) —, puis « einzeln zeigen » (`.nc-modus`, l.465-469) et, s'il
 *  restait un groupe replié, son en-tête `.nc-gruppe-h`. Et on MESURE
 *  l'effet : plus aucun groupe replié, des lignes en plus. */
async function glockeEntfalten(page) {
  const schritt = (was) => page.evaluate((was) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const panel = document.querySelector(".nbell-panel");
    if (!panel) return { ok: false, grund: "le panneau `.nbell-panel` s'est refermé pendant le dépliage" };
    const zaehlung = () => ({
      items: panel.querySelectorAll(".nc-item").length,
      gruppen: panel.querySelectorAll(".nc-gruppe").length,
      gruppen_zu: [...panel.querySelectorAll(".nc-gruppe")].filter((g) => !g.querySelector(".nc-item")).length,
      zu_erledigen: n(((panel.querySelector(".nc-sec i") || {}).innerText) || ""),
      periode: n(((panel.querySelector(".nc-filter button.on") || {}).innerText) || ""),
    });
    if (was === "periode") {
      const tabs = [...panel.querySelectorAll(".nc-filter button")];
      const alle = tabs[3] || null;
      if (!alle) return { ok: false, grund: `le filtre de période ne porte que ${tabs.length} onglet(s), le 4e (« Alle ») est attendu`, ...zaehlung() };
      const war = /\bon\b/.test(String(alle.className || ""));
      if (!war) alle.click();
      return { ok: true, geklickt: !war, ...zaehlung() };
    }
    if (was === "modus") {
      const b = panel.querySelector(".nc-modus");
      if (b && panel.querySelector(".nc-gruppe")) { b.click(); return { ok: true, geklickt: true, ...zaehlung() }; }
      return { ok: true, geklickt: false, ...zaehlung() };
    }
    if (was === "gruppen") {
      let k = 0;
      for (const g of panel.querySelectorAll(".nc-gruppe")) {
        if (g.querySelector(".nc-item")) continue;
        const h = g.querySelector(".nc-gruppe-h");
        if (h) { h.click(); k++; }
      }
      return { ok: true, geoeffnet: k, ...zaehlung() };
    }
    return { ok: true, ...zaehlung() };
  }, was);
  const periode = await schritt("periode");
  if (!periode.ok) return { ok: false, grund: periode.grund, periode };
  await warten(700);
  const modus = await schritt("modus");
  await warten(700);
  const gruppen = await schritt("gruppen");
  await warten(700);
  const nachher = await schritt("lesen");
  if (!nachher.ok) return { ok: false, grund: nachher.grund, periode, modus, gruppen };
  //  L'effet, jamais le clic : il ne reste aucun groupe replié.
  return { ok: nachher.gruppen_zu === 0, periode, modus, gruppen, nachher,
    grund: nachher.gruppen_zu === 0 ? null : `${nachher.gruppen_zu} groupe(s) encore replié(s) après le dépliage` };
}

const glockeKlick = (page, i, kind) => page.evaluate(({ i, kind }) => {
  const panel = document.querySelector(".nbell-panel");
  if (!panel) return { ok: false, grund: "le panneau de la cloche s'est refermé" };
  const it = [...panel.querySelectorAll(".nc-item")][i];
  if (!it) return { ok: false, grund: "la notification a disparu du panneau" };
  const b = it.querySelector(`button.nc-akt-${kind}`);
  if (!b) return { ok: false, grund: `cette notification ne porte pas de bouton « ${kind} »` };
  if (b.disabled) return { ok: false, grund: `le bouton « ${kind} » est désactivé` };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, text: String(b.innerText || "").replace(/\s+/g, " ").trim().slice(0, 40) };
}, { i, kind });

// ------------------------------------------------------------
//  24.09.2026 — LE SECOND TEMPS DE mitarbeiter-fahrgemeinschaft (sequence
//  finale, JOSAN_V10_SCHLUSSSEQUENZ=nachlesen, --spieler m02). Apres la
//  restauration de A inscrite au fichier d etat, le rebut de la sequence ne
//  doit plus paraitre a l ecran du salarie : aucune carte ne porte la marque
//  « VT2609 BE AUSSCHUSS ». Le desistement, le cas ⚠ et le statut
//  « Problem » vivaient dans le magasin (state:fahrgemeinschaften,
//  state:fahrgemeinschaft_probleme) : la photo A les a repris. Le PASS porte
//  le carnet du premier temps (quatre portes posees et relues).
// ------------------------------------------------------------
async function fgNachlesen(page) {
  const stand = standLesen() || {};
  const notiz = stand.schluss_ma_fg || null;
  const lu = { fenster: notiz };
  if (!notiz || notiz.photo_sha !== sequenzSha(stand)) {
    return { statut: "BLOCKED", lu, grund: "SEQUENCE FINALE, SECOND TEMPS : le premier temps (quatre portes sur le rebut) n est pas inscrit au fichier d etat pour CETTE sequence : il n y a rien a relire" };
  }
  const wann = restauriertNach(stand, notiz.gespielt_am);
  if (!wann) return { statut: "BLOCKED", lu, grund: "SEQUENCE FINALE, SECOND TEMPS : aucune restauration de la photo A n est inscrite APRES le premier temps : relire maintenant ne prouverait pas le retour" };
  const wache = stagingWache(page);
  if (!wache.ok) return { statut: "BLOCKED", lu, grund: wache.grund };
  await zumProfil(page);
  const sek = await sekAbwarten(page, { picto: "🚗", ohne: "🙋" }, 25);
  if (!sek.ok) return { statut: "BLOCKED", lu, grund: `la section « 🚗 MEINE FAHRGEMEINSCHAFT » n'est pas rendue : ${sek.grund}` };
  const karten = await fgKarten(page);
  const markiert = karten.filter((k) => k.titel.includes(FG_AUSSCHUSS_MARKE) || (k.fakten || []).some((f) => f.includes(FG_AUSSCHUSS_MARKE)));
  lu.nachher = { restauriert_am: wann, karten: karten.map((k) => ({ titel: k.titel, chip: k.chip, pictos: k.pictos })) };
  if (markiert.length) {
    return { statut: "FAIL", lu,
      grund: `apres la restauration de A, ${markiert.length} carte(s) portent encore la marque de rebut « ${FG_AUSSCHUSS_MARKE} » (${markiert.map((k) => k.titel).join(", ")}) : la photo n a pas repris la Fahrgemeinschaft de la sequence` };
  }
  standSchreiben({ schluss_ma_fg: { ...notiz, nachgelesen_am: new Date().toISOString() } });
  standSchritt({ anker: "mitarbeiter-fahrgemeinschaft", phase: "nachlesen" });
  return { statut: "PASS", lu };
}

// ------------------------------------------------------------
//  24.09.2026 — S20 PUSH, LE JOUR OU LA CLE EST SERVIE (decision de le propriétaire :
//  paire VAPID posee par scripts/v10/balayage/push-schluessel-setzen.mjs, cle
//  PUBLIQUE dans .env, build unique). Trois outils pour la recette, et chacun
//  mesure un fait que la puce « aktiv » ne dit pas a elle seule.
//
//  ① L ABONNEMENT DU NAVIGATEUR, LU DANS LA PAGE. La puce est calculee par
//     getPushStatus (push.js) a partir de `pushManager.getSubscription()` :
//     on relit ce meme objet directement, avant et apres chaque geste. Rien
//     de l adresse n est retenu que son HOTE (l endpoint entier est une
//     capacite : quiconque le connait peut pousser vers l appareil), et de la
//     cle d application que son EMPREINTE.
//
//  ② LA CLE SERVIE EST CELLE DE .env. Le script de pose a verifie que
//     sha256(cle publique de .env) est l empreinte du secret VAPID_PUBLIC_KEY
//     de chaque monde ; la recette ferme la boucle : la cle avec laquelle le
//     navigateur s est abonne (cuite dans le build servi) est la meme. Un
//     build servi avec une autre cle signerait des pushes que le service push
//     refuserait : FAIL, et le geste qui repare est un build + deploiement.
//
//  ③ LA PERMISSION, POSEE PAR L INSTRUMENT ET RENDUE APRES. subscribeToPush
//     commence par `Notification.requestPermission()`. Sur un profil de mesure
//     qui n a jamais repondu (« default »), Chrome ouvre une question que
//     personne ne clique : la promesse ne rend jamais, le bouton reste « … »
//     et la recette lirait « rien ne s est passe » (dixieme forme du faux
//     vert, la question qui s ouvre). On accorde donc « notifications » a
//     l origine par le protocole, comme mitarbeiter-1 accorde la geolocalisation
//     au Notfall, SEULEMENT quand l ecran offre le geste (aktiv ou inaktiv :
//     une permission deja « denied » rend « verweigert » avant, BLOCKED).
//     `setPermission` ne touche que cette permission-la ; `overridePermissions`
//     refuse toutes celles qu il ne nomme pas (puppeteer-core 25.5,
//     Browser.grantPermissions), et c est ainsi que mitarbeiter-1 refusait les
//     notifications a tout le reste du lauf apres le Notfall (S13 passe avant
//     S20), corrige le meme jour. L etat d avant est rendu a la fin. Et c est
//     le FAIT qui est juge, pas la tentative : si la permission relue dans la
//     page n est pas « granted », on ne clique pas.
//
//  ④ L ENREGISTREMENT SERVEUR, MESURE AU RESEAU. La fiche dit « enregistre
//     l appareil ». Ni la puce ni l abonnement du navigateur ne le prouvent :
//     en backend notifications « kv » (le staging du 24.09), savePushSubscription
//     et deletePushSubscription sont des no-op (repository.js, backend kv), et
//     l ecran dit « aktiv » d un appareil que le serveur ne connait pas. On
//     ecoute donc les reponses de /rest/v1/push_subscriptions autour de chaque
//     clic, la METHODE et le STATUT seulement (l URL du DELETE porte l endpoint,
//     qui est une capacite). PASS seulement si « aktivieren » a produit un POST
//     2xx et « deaktivieren » un DELETE 2xx.
// ------------------------------------------------------------
const VAPID_ENV = new URL("../../../../../.env", import.meta.url);
/** La cle PUBLIQUE de .env (une seule ligne, sinon rien : on ne compare pas
 *  contre une ligne ambigue). Elle ne sort jamais de ce processus que par son
 *  empreinte. */
function vapidAusEnv() {
  try {
    const zeilen = readFileSync(VAPID_ENV, "utf8").split(/\r?\n/)
      .filter((l) => /^\s*VITE_VAPID_PUBLIC_KEY\s*=/.test(l));
    if (zeilen.length !== 1) return null;
    const wert = zeilen[0].replace(/^\s*VITE_VAPID_PUBLIC_KEY\s*=\s*/, "").trim().replace(/^["']|["']$/g, "");
    return wert || null;
  } catch { return null; }
}
const abdruck = (s) => (s ? createHash("sha256").update(String(s)).digest("hex").slice(0, 12) : null);

/** L abonnement push du navigateur, tel que getPushStatus le lit. */
const pushAboLesen = (page) => page.evaluate(async () => {
  try {
    const reg = navigator.serviceWorker ? await navigator.serviceWorker.getRegistration() : null;
    if (!reg) return { registriert: false, abo: null };
    const s = await reg.pushManager.getSubscription();
    if (!s) return { registriert: true, abo: null };
    const k = s.options && s.options.applicationServerKey;
    let schluessel = null;
    if (k) {
      let bin = "";
      for (const x of new Uint8Array(k)) bin += String.fromCharCode(x);
      schluessel = btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    }
    let dienst = null;
    try { dienst = new URL(s.endpoint).host; } catch { dienst = "?"; }
    return { registriert: true, abo: { dienst, schluessel } };
  } catch (e) { return { fehler: String((e && e.message) || e).slice(0, 160) }; }
}).catch((e) => ({ fehler: String((e && e.message) || e).slice(0, 160) }));

/** L abonnement pour le registre : l hote, l empreinte de la cle, et si elle
 *  est celle de .env. Jamais l endpoint, jamais la cle. */
function aboFuerLu(gelesen, envSchluessel) {
  if (!gelesen || gelesen.fehler) return { lesbar: false, fehler: gelesen && gelesen.fehler };
  if (!gelesen.abo) return { lesbar: true, registriert: gelesen.registriert, abo: null };
  const s = gelesen.abo.schluessel;
  return { lesbar: true, registriert: true, abo: { dienst: gelesen.abo.dienst, schluessel_abdruck: abdruck(s),
    wie_env: envSchluessel && s ? s === envSchluessel : null } };
}

/** ③ La permission « notifications » de l origine : lue, accordee, rendue. */
async function pushErlaubnisSetzen(page) {
  const origine = new URL(page.url()).origin;
  const vorher = await page.evaluate(async () => {
    const abfrage = await (async () => {
      try { return (await navigator.permissions.query({ name: "notifications" })).state; } catch { return null; }
    })();
    return { notification: typeof Notification !== "undefined" ? Notification.permission : null, abfrage };
  }).catch(() => ({ notification: null, abfrage: null }));
  const e = { origine, vorher, gesetzt: false, weg: null };
  try {
    const ctx = page.browserContext();
    if (ctx && typeof ctx.setPermission === "function") {
      await ctx.setPermission(origine, { permission: { name: "notifications" }, state: "granted" });
      e.gesetzt = true; e.weg = "setPermission";
    } else if (ctx && typeof ctx.overridePermissions === "function") {
      await ctx.overridePermissions(origine, ["notifications"]);
      e.gesetzt = true; e.weg = "overridePermissions";
    } else e.fehler = "ce puppeteer n offre ni setPermission ni overridePermissions";
  } catch (err) { e.fehler = String((err && err.message) || err).slice(0, 160); }
  e.danach = await page.evaluate(() => (typeof Notification !== "undefined" ? Notification.permission : null)).catch(() => null);
  return e;
}

async function pushErlaubnisZurueck(page, e) {
  if (!e || !e.gesetzt) return { noetig: false };
  try {
    const ctx = page.browserContext();
    const alt = e.vorher && e.vorher.abfrage;
    if (e.weg === "setPermission" && ["granted", "denied", "prompt"].includes(alt)) {
      await ctx.setPermission(e.origine, { permission: { name: "notifications" }, state: alt });
      return { ok: true, rendu: alt };
    }
    await ctx.clearPermissionOverrides();
    return { ok: true, rendu: "overrides effaces" };
  } catch (err) { return { ok: false, fehler: String((err && err.message) || err).slice(0, 160) }; }
}

/** Le motif d un refus rendu en toast par PushOptIn. On juge le TOAST ENTIER
 *  et le FAIT, jamais le seul texte (24.09.2026, relecture : un refus de la
 *  permission se rend aussi en toast `warn` « Vom Browser blockiert… », passe
 *  par tt() donc dans la langue du joueur, et une porte de base de donnees
 *  dit « permission denied for table » sans que le navigateur y soit pour
 *  rien). Dans cet ordre :
 *   · « push_subscriptions… » : la porte de l application a refuse
 *     (repository.js, backend tables). C est l application ;
 *   · la permission Notification RELUE dans la page n est pas « granted » :
 *     c est elle, quelle que soit la langue du toast ;
 *   · « push service » / « push server » (Chromium : « Registration failed -
 *     push service not available », « push service error », « could not
 *     connect to push server ») : le service push de CE Chrome, l instrument ;
 *   · le reste : l application ou la cle (« applicationServerKey is not
 *     valid »), FAIL qui cite le toast. */
async function pushRefus(page, fehler) {
  const t = String((fehler && fehler.text) || "");
  if (/push_geraet|push_subscriptions/i.test(t)) return { art: "porte" };
  const erlaubnis = await page.evaluate(() => (typeof Notification !== "undefined" ? Notification.permission : null)).catch(() => null);
  if (erlaubnis !== "granted") return { art: "erlaubnis", erlaubnis };
  if (/push service|push server/i.test(t)) return { art: "dienst", erlaubnis };
  return { art: "anderes", erlaubnis };
}

/** ④ L ecoute du reseau de la page pendant un geste. 24.09.2026 (chaine push
 *  « horloge ») : l appareil ne s ecrit plus dans /rest/v1/push_subscriptions
 *  (la table ne laisse plus que LIRE ses lignes) mais par les portes serveur
 *  /rest/v1/rpc/push_geraet_eintragen et /rest/v1/rpc/push_geraet_austragen,
 *  et la sonde par /rest/v1/rpc/push_probe_anfordern. On retient la PORTE, la
 *  METHODE et le STATUT ; jamais le corps de la requete (il porte l adresse de
 *  l appareil, qui est une capacite). De la reponse de la sonde, seuls `ok`,
 *  `grund` et l `id` de l avis (un identifiant, pas une capacite). Les
 *  pre-vols CORS (OPTIONS) ne comptent pas. `stop` laisse 800 ms a une
 *  reponse arrivee avec le toast, puis se detache. */
const PUSH_RPC = /\/rest\/v1\/rpc\/(push_geraet_eintragen|push_geraet_austragen|push_probe_anfordern)(?:[?#]|$)/;
function pushNetzWache(page) {
  const netz = [];
  if (!page || typeof page.on !== "function" || typeof page.off !== "function") {
    return { netz, messbar: false, stop: async () => netz };
  }
  const auf = (r) => {
    try {
      const m = r.request().method();
      const tr = PUSH_RPC.exec(r.url());
      if (m === "OPTIONS" || !tr) return;
      const e = { porte: tr[1], methode: m, status: r.status() };
      netz.push(e);
      if (tr[1] === "push_probe_anfordern") {
        r.json().then((j) => { e.antwort = { ok: !!(j && j.ok), grund: (j && j.grund) || null, id: (j && j.id) || null }; }, () => {});
      }
    } catch { /* une reponse illisible ne se compte pas */ }
  };
  const fehl = (q) => {
    try {
      const m = q.method();
      const tr = PUSH_RPC.exec(q.url());
      if (m !== "OPTIONS" && tr) {
        netz.push({ porte: tr[1], methode: m, status: 0, fehler: String((q.failure() && q.failure().errorText) || "requestfailed").slice(0, 80) });
      }
    } catch { /* idem */ }
  };
  page.on("response", auf);
  page.on("requestfailed", fehl);
  return { netz, messbar: true,
    stop: async () => { await warten(800); page.off("response", auf); page.off("requestfailed", fehl); return netz; } };
}
/** Les six formes du HINWEIS « nicht_bereit » de PushOptIn : l allemand, et
 *  ses cinq traductions lues dans src/i18n.auto.js (jamais recopiees ici). */
const NICHT_BEREIT_DE = "Push-Benachrichtigungen sind auf diesem Server gerade nicht in Betrieb — die Glocke in der App zeigt weiterhin alles.";
let nichtBereitCache = null;
async function nichtBereitTexte() {
  if (nichtBereitCache) return nichtBereitCache;
  const s = new Set([NICHT_BEREIT_DE]);
  try {
    const auto = (await import("../../../../../src/i18n.auto.js")).default || {};
    for (const lang of Object.keys(auto)) if (auto[lang] && auto[lang][NICHT_BEREIT_DE]) s.add(auto[lang][NICHT_BEREIT_DE]);
  } catch { /* dictionnaire illisible : l allemand seul */ }
  nichtBereitCache = s;
  return s;
}
const netzOk = (netz, porte) => (netz || []).some((x) => x.porte === porte && x.methode === "POST" && x.status >= 200 && x.status < 300);
const netzText = (netz) => (netz && netz.length ? netz.map((x) => `${x.porte} ${x.methode} ${x.status}${x.fehler ? " " + x.fehler : ""}`).join(", ") : "aucune requête");

/** ⑤ LA SONDE, RECUE PAR LE SERVICE WORKER. Le bouton « Testbenachrichtigung
 *  senden » de la carte « aktiv » demande a la base UN avis pour CE compte et
 *  CET appareil seul (push_probe_anfordern verifie que l adresse est la sienne ;
 *  push-dispatch ne la livre qu a cet abonnement). L horloge le prend a la
 *  minute suivante. On lit alors, dans la page, les notifications que le
 *  service worker a AFFICHEES (`registration.getNotifications`), et l on cherche
 *  celle dont le `tag` est « josan-<id> ». Elle est refermee aussitot : le
 *  telephone sort comme il a ete trouve. Personne d autre n est touche. */
async function pushProbe(page) {
  const m = await toastWache(page);
  const wache = pushNetzWache(page);
  let klick = null, toasts = [];
  try {
    klick = await am(page, { picto: "🔔", tun: "klicken", sel: "button.linkbtn" });
    if (klick.ok) toasts = await toastSeit(page, m, 15);
  } finally {
    await wache.stop();
  }
  const netz = wache.netz;
  const antwort = ((netz || []).find((x) => x.porte === "push_probe_anfordern" && x.antwort) || {}).antwort || null;
  const r = { klick, toasts, netz, antwort, empfangen: null, wartezeit_s: null };
  if (!klick || !klick.ok || !antwort || !antwort.ok || !antwort.id) return r;
  const tag = "josan-" + antwort.id;
  const debut = Date.now();
  for (let i = 0; i < 50 && !r.empfangen; i++) {
    await warten(2000);
    r.empfangen = await page.evaluate(async (t) => {
      const reg = navigator.serviceWorker ? await navigator.serviceWorker.getRegistration() : null;
      if (!reg || typeof reg.getNotifications !== "function") return null;
      const liste = await reg.getNotifications({ tag: t });
      const n = liste.find((x) => x.tag === t);
      if (!n) return null;
      const lu = { tag: n.tag, titel: n.title, text_da: !!n.body };
      n.close();
      return lu;
    }, tag).catch(() => null);
  }
  r.wartezeit_s = Math.round((Date.now() - debut) / 1000);
  return r;
}

/** Le jugement de la sonde. null quand un envoi a ete RECU par le service worker. */
export function pushProbeUrteil(p) {
  if (!p) return { statut: "FAIL", grund: "la sonde n'a pas été jouée" };
  if (!p.klick || !p.klick.ok) return { statut: "FAIL", grund: `la carte « aktiv » n'offre pas « Testbenachrichtigung senden » (${(p.klick && p.klick.grund) || "?"})` };
  if (!netzOk(p.netz, "push_probe_anfordern")) return { statut: "FAIL", grund: `« Testbenachrichtigung senden » n'a pas atteint la porte serveur (réseau : ${netzText(p.netz)})` };
  if (!p.antwort) return { statut: "BLOCKED", grund: "la réponse de la porte de la sonde n'a pas pu être lue par l'instrument" };
  if (!p.antwort.ok && p.antwort.grund === "zu_oft") return { statut: "BLOCKED", grund: "une sonde a déjà été demandée pour ce compte il y a moins d'une minute (garde « zu_oft » de push_probe_anfordern) : rejouer l'ancre une minute plus tard" };
  if (!p.antwort.ok) return { statut: "FAIL", grund: `la base refuse la sonde (« ${p.antwort.grund} ») alors que la carte dit « aktiv » : ${p.antwort.grund === "kein_abo" ? "le serveur ne connaît pas cet appareil pour ce compte" : "motif inattendu"}` };
  if (!p.empfangen) return { statut: "FAIL", grund: `la sonde (avis ${p.antwort.id}) a été acceptée par la base, et le service worker n'a rien affiché en ${p.wartezeit_s} s : la chaîne de ce monde ne livre pas (horloge, push-dispatch, clés VAPID). Lire le pouls : node scripts/v10/balayage/push-uhr-stellen.mjs staging` };
  return null;
}

/** Clique « aktivieren » et attend que l ecran TRANCHE : un toast d erreur, ou
 *  la puce « aktiv ». Le bouton reste « … » tant que subscribeToPush est en
 *  vol ; 45 s sans l un ni l autre, c est un abonnement reste en vol, et on le
 *  dit tel quel. Le reseau est ecoute du clic a la conclusion (④). */
async function pushAnschalten(page) {
  const m = await toastWache(page);
  const wache = pushNetzWache(page);
  let r = null;
  try {
    const klick = await am(page, { picto: "🔔", tun: "klicken", sel: "button.btn-prim" });
    if (!klick.ok) r = { klick, entschieden: false, geklickt: false };
    else {
      const fin = Date.now() + 45000;
      let toasts = [];
      for (;;) {
        await warten(1000);
        toasts = await page.evaluate((mm) => (window.__beToasts || []).slice(mm), m).catch(() => toasts);
        const sek = await am(page, { picto: "🔔", tun: "lesen" });
        const fehler = toastFehler(toasts);
        const aktiv = (sek.chips || []).some((c) => /\bgenehmigt\b/.test(c.klasse));
        if (fehler || aktiv) { r = { klick, geklickt: true, entschieden: true, toasts, fehler: fehler || null, aktiv, sek }; break; }
        if (Date.now() > fin) { r = { klick, geklickt: true, entschieden: false, toasts, fehler: null, aktiv: false, sek }; break; }
      }
    }
  } finally {
    const netz = await wache.stop();
    r = { ...(r || {}), netz, messbar: wache.messbar };
  }
  return r;
}

/** Clique « deaktivieren » et attend le bouton d activation, puce partie.
 *  24.09.2026 (relecture) — LE TOAST DU RETRAIT SE JUGE. unsubscribeFromPush
 *  (push.js) desabonne le navigateur AVANT de retirer la ligne serveur : une
 *  porte qui refuse la suppression rend un toast `err`
 *  « push_subscriptions (löschen): … », et la carte revient pourtant
 *  « inaktiv ». Les toasts se relisent donc APRES que la carte a conclu
 *  (PushOptIn pose son toast avant `lade()`), tous, et le premier `err` ou
 *  `warn` est rendu en `fehler`. */
async function pushAusschalten(page) {
  const m = await toastWache(page);
  const wache = pushNetzWache(page);
  let r = null;
  try {
    const klick = await am(page, { picto: "🔔", tun: "klicken", sel: "button.btn-ghost" });
    if (!klick.ok) r = { klick, ok: false, toasts: [], fehler: null };
    else {
      await toastSeit(page, m, 20);
      let inaktiv = null;
      for (let i = 0; i < 40 && !inaktiv; i++) {
        await warten(1000);
        const x = await am(page, { picto: "🔔", tun: "lesen" });
        if ((x.knoepfe || []).some((kn) => /\bbtn-prim\b/.test(kn.klasse) && !kn.aus)
          && !(x.chips || []).some((c) => /\bgenehmigt\b/.test(c.klasse))) inaktiv = x;
      }
      const toasts = await page.evaluate((mm) => (window.__beToasts || []).slice(mm), m).catch(() => []);
      r = { klick, toasts, fehler: toastFehler(toasts) || null, ok: !!inaktiv,
        nachher: inaktiv ? { knoepfe: inaktiv.knoepfe, text: inaktiv.text } : null };
    }
  } finally {
    const netz = await wache.stop();
    r = { ...(r || {}), netz, messbar: wache.messbar };
  }
  return r;
}

const schluesselFalschGrund = (abo, env) =>
  `le navigateur s'est abonné avec la clé que le build servi embarque (empreinte ${abo.schluessel_abdruck}), et ce n'est PAS la clé publique de .env (empreinte ${abdruck(env)}) dont le script de pose a vérifié l'empreinte dans les secrets : un push signé par la clé privée des secrets serait refusé par le service push. Geste : build depuis le .env courant, déploiement, BE-BUILD refixé`;

/** ④ Le jugement de l enregistrement serveur, une fois l appareil rendu tel
 *  qu il a ete trouve. null quand l aller ET le retour sont prouves. */
export function pushServerUrteil(an, aus) {
  if (!an.messbar || !aus.messbar) {
    return { statut: "BLOCKED", grund: "l'instrument n'a pas pu écouter le réseau de la page (page.on absent) : l'enregistrement serveur de l'appareil, que la fiche nomme, n'est pas mesuré" };
  }
  const netzAn = an.netz || [], netzAus = aus.netz || [];
  if (!netzAn.length && !netzAus.length) {
    return { statut: "FAIL",
      grund: "la carte a dit « aktiv » (« du wirst sofort informiert, wenn sich dein Plan ändert ») et l'appareil n'est enregistré NULLE PART : ni « aktivieren » ni « deaktivieren » n'ont appelé la porte serveur de l'appareil (rpc/push_geraet_eintragen, rpc/push_geraet_austragen ; réseau de la page écouté autour des deux clics). Un build servi d'AVANT la chaîne push (24.09) faisait exactement cela en backend « kv » : comparer le build servi au commit (BE-BUILD.txt). BEFUND classe B (l'écran rend un état faux)" };
  }
  if (!netzOk(netzAn, "push_geraet_eintragen")) {
    return { statut: "FAIL", grund: `la carte a dit « aktiv » et la porte push_geraet_eintragen n'a pas répondu 2xx au clic « aktivieren » (réseau : ${netzText(netzAn)}) : l'appareil n'est pas enregistré comme l'écran le dit` };
  }
  if (!netzOk(netzAus, "push_geraet_austragen")) {
    return { statut: "FAIL", grund: `la carte a rendu le bouton d'activation et la porte push_geraet_austragen n'a pas répondu 2xx au clic « deaktivieren » (réseau : ${netzText(netzAus)}) : la ligne serveur de l'appareil n'est pas prouvée retirée` };
  }
  return null;
}

/** La paire dans le sens de l arrivee « inaktiv » : aktivieren, relu (puce,
 *  abonnement du navigateur, POST push_subscriptions), puis deaktivieren,
 *  relu (bouton, plus aucun abonnement, DELETE push_subscriptions, aucun
 *  toast d erreur). Le PASS depend de toutes ces relectures : l appareil sort
 *  comme il a ete trouve, desabonne. */
async function pushPaar(page, sek, env) {
  const lu = { vorher: { zustand: "inaktiv", text: sek.text, abo: aboFuerLu(await pushAboLesen(page), env) } };
  const an = await pushAnschalten(page);
  lu.an = { klick: an.klick, toasts: an.toasts, aktiv: an.aktiv, entschieden: an.entschieden, netz: an.netz };
  if (!an.geklickt) return { statut: "BLOCKED", lu, grund: `le bouton d'activation n'est pas actionnable : ${an.klick.grund}` };
  const aboAn = aboFuerLu(await pushAboLesen(page), env);
  lu.an.abo = aboAn;
  const abonniert = !!(aboAn.lesbar && aboAn.abo);

  if (an.fehler) {
    if (abonniert) {
      //  Le navigateur s est abonne, puis l application a refuse (une porte
      //  push_subscriptions, par exemple) : l ecran reviendra « aktiv » sur un
      //  appareil que le serveur ne connait pas. On retire l abonnement pose
      //  ICI, et le verdict reste rouge : c est l acte qui a echoue.
      const aus = await pushAusschalten(page);
      const aboAus = aboFuerLu(await pushAboLesen(page), env);
      lu.retrait = { klick: aus.klick, ok: aus.ok, toasts: aus.toasts, netz: aus.netz, abo: aboAus };
      const rendu = aus.ok && aboAus.lesbar && !aboAus.abo;
      return { statut: "FAIL", lu,
        grund: `le navigateur s'est abonné, puis l'application a rendu « ${an.fehler.text} » (toast ${an.fehler.typ}) : l'appareil n'est pas enregistré comme l'écran le dit. ${rendu ? "L'abonnement posé par la recette a été retiré et relu absent" + (aus.fehler ? ` (le retrait a lui aussi rendu « ${aus.fehler.text} », toast ${aus.fehler.typ})` : "") + "." : "L'ABONNEMENT DU NAVIGATEUR RESTE POSÉ : « Benachrichtigungen deaktivieren » à la main dans ce profil."}` };
    }
    const refus = await pushRefus(page, an.fehler);
    lu.an.refus = refus;
    if (refus.art === "dienst") {
      //  24.09.2026 — CHROME SANS SERVICE PUSH. `pushManager.subscribe` a
      //  besoin du service push du navigateur ; un Chrome qui n en a pas (ou
      //  qui ne le joint pas) rejette par « Registration failed - push service
      //  … » ou « … could not connect to push server », que PushOptIn rend tel
      //  quel en toast `err`. Ce n est ni l app ni la cle : c est l instrument.
      //  Et RIEN n a change : aucun abonnement (relu ci-dessus), aucune ligne,
      //  et la permission est rendue a la sortie.
      return { statut: "BLOCKED", lu,
        grund: `Chrome sans service push : l'activation a été demandée (clé servie, permission relue « granted ») et CE navigateur n'a pas de service push joignable (« ${an.fehler.text} », toast ${an.fehler.typ}). Rien n'a changé : aucun abonnement relu dans le navigateur, réseau push_subscriptions : ${netzText(an.netz)}, permission rendue à son état d'avant. L'acte se joue dans une fenêtre réelle du profil du joueur` };
    }
    if (refus.art === "erlaubnis") {
      return { statut: "BLOCKED", lu,
        grund: `l'activation a été refusée (« ${an.fehler.text} », toast ${an.fehler.typ}) et la permission Notification relue dans la page est « ${refus.erlaubnis} », pas « granted » : l'accord posé par l'instrument n'a pas tenu jusqu'à requestPermission. Aucun abonnement n'a été posé, permission rendue à son état d'avant` };
    }
    return { statut: "FAIL", lu,
      grund: `l'écran offrait l'activation, la clé est servie et la permission relue « granted », et l'abonnement a échoué : « ${an.fehler.text} » (toast ${an.fehler.typ}). Aucun abonnement n'est resté posé. ${refus.art === "porte" ? "C'est la porte push_subscriptions de l'application qui refuse" : "Un « applicationServerKey is not valid » désigne la clé de .env"}` };
  }

  if (!an.entschieden) {
    if (abonniert) {
      return { statut: "FAIL", lu,
        grund: "le navigateur s'est abonné et l'écran n'a pas conclu en 45 s (ni puce « aktiv » ni toast) : l'enregistrement reste en vol. L'ABONNEMENT DU NAVIGATEUR EST POSÉ : relire la carte et « Benachrichtigungen deaktivieren » à la main dans ce profil" };
    }
    return { statut: "BLOCKED", lu,
      grund: "après le clic, l'écran n'a pas conclu en 45 s (bouton « … », ni puce « aktiv » ni toast) et le navigateur ne porte aucun abonnement : `pushManager.subscribe` n'a pas rendu, service push de ce Chrome muet. Rien n'a changé" };
  }

  if (!abonniert) {
    return { statut: "FAIL", lu,
      grund: `la carte dit « aktiv » et le navigateur ne porte aucun abonnement (${aboAn.lesbar ? "getSubscription() rend null" : "abonnement illisible : " + (aboAn.fehler || "?")}) : la puce affirme un fait qui n'existe pas` };
  }

  //  ⑤ LA SONDE, tant que l appareil est abonne : un envoi RECU par le service
  //  worker, pas seulement une ligne en base.
  lu.probe = await pushProbe(page);

  //  LE RETRAIT, RELU. L abonnement pose ICI se reprend par « Benachrichtigungen
  //  deaktivieren » : le bouton d activation revient ET le navigateur ne porte
  //  plus d abonnement, sans toast d erreur. Le PASS depend de cette relecture.
  const aus = await pushAusschalten(page);
  const aboAus = aboFuerLu(await pushAboLesen(page), env);
  lu.retrait = { klick: aus.klick, toasts: aus.toasts, netz: aus.netz, nachher: aus.nachher, abo: aboAus };
  if (!aus.klick.ok) return { statut: "FAIL", lu, grund: `l'abonnement est posé et relu « aktiv », mais « Benachrichtigungen deaktivieren » ne se clique pas (${aus.klick.grund}) : l'appareil reste abonné` };
  if (!aus.ok) return { statut: "FAIL", lu, grund: "l'abonnement est posé et relu « aktiv », mais après « deaktivieren » la carte ne rend pas le bouton d'activation en 40 s : le retrait ne se relit pas" };
  if (!aboAus.lesbar || aboAus.abo) {
    return { statut: "FAIL", lu, grund: `la carte rend le bouton d'activation, mais le navigateur ${aboAus.lesbar ? "porte ENCORE son abonnement" : "ne se laisse pas relire (" + (aboAus.fehler || "?") + ")"} : le retrait n'est pas prouvé` };
  }
  if (aus.fehler) {
    return { statut: "FAIL", lu,
      grund: `« Benachrichtigungen deaktivieren » a rendu « ${aus.fehler.text} » (toast ${aus.fehler.typ}) : le navigateur est désabonné (relu), mais le retrait de la ligne serveur de l'appareil n'est pas prouvé ; la carte dit « inaktiv » quand même` };
  }
  if (aboAn.abo.wie_env === false) return { statut: "FAIL", lu, grund: schluesselFalschGrund(aboAn.abo, env) + ". L'appareil est rendu désabonné" };
  const server = pushServerUrteil(an, aus);
  if (server) return { statut: server.statut, lu, grund: `${server.grund}. L'appareil est rendu désabonné, comme il a été trouvé` };
  const sonde = pushProbeUrteil(lu.probe);
  if (sonde) return { statut: sonde.statut, lu, grund: `${sonde.grund}. L'appareil est rendu désabonné, comme il a été trouvé` };
  return { statut: "PASS", lu };
}

/** 24.09.2026 — UN ETAT TROUVE N EST PAS UN GESTE JOUE. L arrivee « aktiv »
 *  rendait PASS sur un abonnement pose AVANT la recette : la neuvieme forme du
 *  faux vert. La paire se joue donc A L ENVERS : deaktivieren, relu, puis
 *  aktivieren, relu. L appareil sort abonne, comme il a ete trouve ; chaque
 *  echec apres le retrait le laisse desabonne, et c est un FAIL qui le dit.
 *  Un toast d erreur du retrait ne coupe pas la paire : l appareil est
 *  d abord rendu abonne, puis le verdict cite ce toast. */
async function pushPaarUmgekehrt(page, sek, env) {
  const lu = { vorher: { zustand: "aktiv", chip: (sek.chips || [])[0], text: sek.text, abo: aboFuerLu(await pushAboLesen(page), env) } };
  const aus = await pushAusschalten(page);
  const aboAus = aboFuerLu(await pushAboLesen(page), env);
  lu.aus = { klick: aus.klick, toasts: aus.toasts, fehler: aus.fehler, netz: aus.netz, nachher: aus.nachher, abo: aboAus };
  if (!aus.klick.ok) return { statut: "BLOCKED", lu, grund: `l'abonnement est « aktiv » à l'arrivée, et « Benachrichtigungen deaktivieren » ne se clique pas : ${aus.klick.grund}` };
  if (!aus.ok) return { statut: "FAIL", lu, grund: "« deaktivieren » est cliqué et la carte ne rend pas le bouton d'activation en 40 s : le retrait ne se relit pas" };
  if (!aboAus.lesbar || aboAus.abo) {
    return { statut: "FAIL", lu, grund: `la carte rend le bouton d'activation, mais le navigateur ${aboAus.lesbar ? "porte ENCORE son abonnement" : "ne se laisse pas relire (" + (aboAus.fehler || "?") + ")"} : le retrait n'est pas prouvé` };
  }
  const RESTE = "IL RESTE DÉSABONNÉ : « Benachrichtigungen aktivieren » à la main dans une fenêtre réelle de ce profil";
  const ausFehler = aus.fehler ? ` Le retrait avait rendu « ${aus.fehler.text} » (toast ${aus.fehler.typ}).` : "";
  const an = await pushAnschalten(page);
  const aboAn = aboFuerLu(await pushAboLesen(page), env);
  lu.an = { klick: an.klick, toasts: an.toasts, aktiv: an.aktiv, entschieden: an.entschieden, netz: an.netz, abo: aboAn };
  if (!an.geklickt) return { statut: "FAIL", lu, grund: `l'appareil a été désabonné et « aktivieren » ne se clique pas (${an.klick.grund}) : ${RESTE}.${ausFehler}` };
  if (an.fehler) {
    const refus = await pushRefus(page, an.fehler);
    lu.an.refus = refus;
    const quoi = refus.art === "dienst" ? "CE Chrome n'a pas de service push joignable (il en avait un quand l'appareil s'est abonné)"
      : refus.art === "erlaubnis" ? `la permission Notification relue dans la page est « ${refus.erlaubnis} » malgré l'accord posé par l'instrument`
        : refus.art === "porte" ? "la porte push_subscriptions de l'application refuse l'enregistrement"
          : "l'abonnement a échoué";
    return { statut: "FAIL", lu, grund: `l'appareil, trouvé abonné, a été désabonné puis « aktivieren » cliqué : ${quoi} (« ${an.fehler.text} », toast ${an.fehler.typ}). ${aboAn.lesbar && aboAn.abo ? "Le navigateur porte un abonnement que l'application a refusé d'enregistrer" : RESTE}.${ausFehler}` };
  }
  if (!an.entschieden) return { statut: "FAIL", lu, grund: `l'appareil a été désabonné puis « aktivieren » cliqué, et la puce « aktiv » ne revient pas en 45 s : ${RESTE}.${ausFehler}` };
  if (!aboAn.lesbar || !aboAn.abo) return { statut: "FAIL", lu, grund: `la puce « aktiv » revient et le navigateur ne porte aucun abonnement : ${RESTE}.${ausFehler}` };
  lu.nachher = { abo: aboAn };
  lu.probe = await pushProbe(page);
  if (aus.fehler) {
    return { statut: "FAIL", lu,
      grund: `« Benachrichtigungen deaktivieren » a rendu « ${aus.fehler.text} » (toast ${aus.fehler.typ}) : le navigateur a été désabonné, mais le retrait de la ligne serveur de l'appareil n'est pas prouvé, et la carte a dit « inaktiv » quand même. L'appareil a été réabonné (puce « aktiv » et abonnement relus), comme il a été trouvé` };
  }
  if (aboAn.abo.wie_env === false) return { statut: "FAIL", lu, grund: schluesselFalschGrund(aboAn.abo, env) };
  const server = pushServerUrteil(an, aus);
  if (server) return { statut: server.statut, lu, grund: `${server.grund}. L'appareil est rendu abonné, comme il a été trouvé` };
  const sonde = pushProbeUrteil(lu.probe);
  if (sonde) return { statut: sonde.statut, lu, grund: `${sonde.grund}. L'appareil est rendu abonné, comme il a été trouvé` };
  return { statut: "PASS", lu };
}

// ============================================================
//  LA TABLE DES GESTES. L'ordre du lauf est celui des pages du document
//  (be-lauf.mjs trie par `pdf`) ; aucun geste de ce lot n'en présuppose
//  un autre, chacun se rend sur l'onglet Profil et lit ce qu'il y trouve.
// ============================================================
export const GESTE = {

  // ----------------------------------------------------------
  //  S19 · Profil › Meine Daten — Startpunkt (adresse) & Telefon
  //
  //  Fiche : « Champ Startpunkt/Adresse ou Telefon → onBlur → updMe({start|tel})
  //  → écrit data.stammdaten.mitarbeiter. » Aucune validation d'adresse ici,
  //  écriture directe des Stammdaten (contrairement à la Kraftstoff-Anfrage).
  //
  //  PREUVE : la valeur SURVIT AU RECHARGEMENT. Les deux champs sont rendus en
  //  `defaultValue` (App.jsx l.15025 et l.15028) : après un rechargement, ce
  //  que l'input affiche vient des Stammdaten relues, pas de la frappe. C'est
  //  la seule lecture qui prouve l'écriture.
  //  Le téléphone se compare en CHIFFRES : `normTel` range « 49151… » et
  //  `formatTel` affiche « +49 151 … » (lib/format.js l.196-208) ; comparer
  //  les deux écritures au caractère serait la 5e forme du faux rouge.
  // ----------------------------------------------------------
  "mitarbeiter-meine-daten": async (page) => {
    const sek = await zumProfil(page);
    if (!sek.ok) return { statut: "BLOCKED", lu: sek, grund: `la section « ☰ MEINE DATEN » n'est pas rendue sur l'onglet Profil : ${sek.grund}` };
    const zif = (s) => String(s || "").replace(/\D/g, "");

    const felder = sek.felder.filter((f) => f.tag === "INPUT");
    if (felder.length < 2) return { statut: "BLOCKED", lu: sek, grund: `la section « ☰ » ne porte que ${felder.length} champ(s) : « Startpunkt / Adresse » et « Telefon » sont attendus (App.jsx l.15024-15029)` };
    if (felder.some((f) => f.aus)) return { statut: "BLOCKED", lu: sek, grund: "les champs sont inertes : c'est la vue empruntée (`nurLesenFeld`, n°303), pas la session du salarié" };

    const startVorher = felder[0].wert;
    const telVorher = felder[1].wert;
    const startNeu = `${startVorher || "Rheinstr. 5, 64293 Darmstadt"} · BE`;
    const telNeu = "+49 1511 2609070";

    const m1 = await toastWache(page);
    const w1 = await am(page, { picto: "☰", tun: "schreiben", sel: "input.inp", index: 0, wert: startNeu });
    if (!w1.ok) return { statut: "BLOCKED", lu: { sek, w1 }, grund: `le champ Startpunkt n'a pas pu être rempli : ${w1.grund}` };
    await warten(900);
    const w2 = await am(page, { picto: "☰", tun: "schreiben", sel: "input.inp", index: 1, wert: telNeu });
    if (!w2.ok) return { statut: "BLOCKED", lu: { sek, w1, w2 }, grund: `le champ Telefon n'a pas pu être rempli : ${w2.grund}` };
    const toasts = await toastSeit(page, m1, 15);

    //  `toastSeit` rend au PREMIER tour (le toast du Startpunkt est déjà dans
    //  la guette) : sans le plancher, le rechargement tomberait quelques
    //  millisecondes après le blur du Telefon, par-dessus son écriture.
    const lade = await neuLadenNachSchreiben(page);
    const nach = await am(page, { picto: "☰", tun: "lesen" });
    const nf = (nach.felder || []).filter((f) => f.tag === "INPUT");
    const gesetzt = {
      start: nf[0] ? nf[0].wert : null,
      tel: nf[1] ? nf[1].wert : null,
      start_ok: !!(nf[0] && nf[0].wert === startNeu),
      tel_ok: !!(nf[1] && zif(nf[1].wert) === zif(telNeu)),
    };

    //  On remet le monde comme on l'a trouvé : deux écritures de plus, relues.
    await am(page, { picto: "☰", tun: "schreiben", sel: "input.inp", index: 0, wert: startVorher });
    await warten(900);
    await am(page, { picto: "☰", tun: "schreiben", sel: "input.inp", index: 1, wert: telVorher });
    const ladeZurueck = await neuLadenNachSchreiben(page);
    const zurueck = await am(page, { picto: "☰", tun: "lesen" });
    const zf = (zurueck.felder || []).filter((f) => f.tag === "INPUT");
    const wieder = {
      start: zf[0] ? zf[0].wert : null,
      tel: zf[1] ? zf[1].wert : null,
      start_ok: !!(zf[0] && zf[0].wert === startVorher),
      tel_ok: !!(zf[1] && zif(zf[1].wert) === zif(telVorher)),
    };

    const lu = { vorher: { start: startVorher, tel: telVorher }, geschrieben: { start: startNeu, tel: telNeu },
      gesetzt, wiederhergestellt: wieder, toasts, schreibungen: lade.schreib,
      ruhe_vor_dem_neuladen: lade.ruhe, ruhe_vor_der_ruecknahme: ladeZurueck.ruhe,
      meine_angaben: (sek.text || "").slice(0, 300) };

    if (!gesetzt.start_ok && !gesetzt.tel_ok) {
      return { statut: "FAIL", lu, grund: `après rechargement l'écran ne relit NI la nouvelle adresse (« ${gesetzt.start} » au lieu de « ${startNeu} ») NI le nouveau téléphone (« ${gesetzt.tel} ») : les Stammdaten n'ont pas reçu l'écriture du onBlur` };
    }
    if (!gesetzt.start_ok) return { statut: "FAIL", lu, grund: `le téléphone est relu, l'adresse non : l'écran rend « ${gesetzt.start} » au lieu de « ${startNeu} »` };
    if (!gesetzt.tel_ok) return { statut: "FAIL", lu, grund: `l'adresse est relue, le téléphone non : l'écran rend « ${gesetzt.tel} » (chiffres « ${zif(gesetzt.tel)} ») au lieu de « ${telNeu} » (chiffres « ${zif(telNeu)} »)` };
    //  LA REMISE EN ÉTAT SE JUGE, elle ne se contente pas d'être mesurée.
    //  Le Startpunkt est « la seule adresse que le salarié pilote lui-même,
    //  base du calcul carburant » : la laisser sur « … · BE » ferait partir la
    //  prochaine Kraftstoff-Anfrage du monde VT2609 de l'adresse de la sonde.
    if (!wieder.start_ok || !wieder.tel_ok) {
      return { statut: "FAIL", lu,
        grund: `les deux faits ont été posés et relus, mais la valeur d'origine n'a PAS pu être remise : `
          + `adresse relue « ${wieder.start} » au lieu de « ${startVorher} », téléphone relu « ${wieder.tel} » (chiffres « ${zif(wieder.tel)} ») au lieu de « ${telVorher} » (chiffres « ${zif(telVorher)} »). `
          + `Le pupitre doit rétablir ces deux champs dans les Stammdaten de ce salarié avant tout autre lauf : le Startpunkt est la base du calcul carburant` };
    }
    return { statut: "PASS", lu };
  },

  // ----------------------------------------------------------
  //  S19 · Profil › Nachweise — réponse à un document demandé
  //
  //  Fiche : « Bezeichnung + date d'expiration optionnelle + fichier optionnel
  //  → Speichern → addQuali() → ajoute une entrée qualis. »
  //
  //  PREUVE : la ligne `.drow` du Nachweis, avec sa date d'expiration en
  //  `.mono`, relue APRÈS RECHARGEMENT (App.jsx l.15032-15038).
  //
  //  CHAQUE LAUF POSE SON PROPRE FAIT, ET C'EST LA SEULE FAÇON DE MESURER.
  //  Le libellé portait autrefois un nom fixe et le geste se court-circuitait
  //  quand la ligne du lauf précédent était là : dès le deuxième lauf, il
  //  rendait PASS sans écrire « Bezeichnung », sans cliquer « Speichern »,
  //  sans appeler `addQuali` et sans recharger — un vert acquis pour toujours
  //  au-dessus d'une lecture qui aurait été vraie AVANT le geste. Une
  //  régression d'`addQuali` (App.jsx l.14916-14922) n'aurait plus jamais été
  //  vue. Le libellé porte donc l'HORODATAGE du lauf : ce qui est relu après
  //  rechargement ne peut venir que de l'écriture de CE lauf-là.
  //
  //  CE GESTE AJOUTE AU MONDE, ET NE LE REPREND PAS. Une recette ne supprime
  //  rien d'une Personalakte : les lignes des laufs précédents restent au
  //  dossier, sous leur horodatage, et sont relevées dans `lu.frueheres` pour
  //  que le pupitre voie exactement ce que la campagne y a déposé.
  //  Le fichier reste facultatif et n'est PAS joint : une recette ne dépose
  //  pas de pièce jointe dans un dossier du personnel.
  // ----------------------------------------------------------
  "mitarbeiter-nachweise": async (page) => {
    const MARKE = "VT2609 BE Nachweis";
    const BEZ = `${MARKE} ${new Date().toISOString().slice(0, 19)}`;
    const ABLAUF = "2027-12-31";
    await zumProfil(page);
    const sek = await am(page, { picto: "🎓", tun: "lesen" });
    if (!sek.ok) return { statut: "BLOCKED", lu: sek, grund: `la section « 🎓 MEINE NACHWEISE » n'est pas rendue : ${sek.grund}` };

    //  Ce que les laufs précédents ont laissé : relevé, jamais retiré, et
    //  jamais compté comme une preuve de CE lauf.
    const frueheres = (sek.zeilen || []).filter((z) => z.includes(MARKE));

    const texte = (sek.felder || []).filter((f) => f.tag === "INPUT" && f.typ === "text");
    const daten = (sek.felder || []).filter((f) => f.typ === "date");
    if (!texte.length) return { statut: "BLOCKED", lu: sek, grund: "le formulaire `.fin-form` de la section « 🎓 » ne porte aucun champ texte « Bezeichnung » (App.jsx l.15041)" };
    if (texte[0].aus) return { statut: "BLOCKED", lu: sek, grund: "le champ « Bezeichnung » est inerte : vue empruntée (`nurLesenFeld`), pas la session du salarié" };

    const m = await toastWache(page);
    //  `input[type=text]` NE MATCHE PAS ce champ : React ne rend pas
    //  d'attribut `type` quand l'appelant n'en passe pas (App.jsx l.15041), et
    //  un sélecteur d'attribut lit l'ATTRIBUT, pas la valeur par défaut de
    //  l'IDL. On exclut donc ce qu'on ne veut pas (la date, le fichier) au
    //  lieu d'exiger ce que le DOM n'écrit pas.
    const w1 = await am(page, { picto: "🎓", tun: "schreiben", sel: ".fin-form input.inp:not([type=date]):not([type=file])", index: 0, wert: BEZ, blur: false });
    if (!w1.ok) return { statut: "BLOCKED", lu: { sek, w1 }, grund: `« Bezeichnung » n'a pas pu être rempli : ${w1.grund}` };
    if (daten.length) await am(page, { picto: "🎓", tun: "schreiben", sel: ".fin-form input[type=date]", index: 0, wert: ABLAUF, blur: false });
    await warten(400);
    const klick = await am(page, { picto: "🎓", tun: "klicken", sel: "button.btn-prim" });
    if (!klick.ok) return { statut: "BLOCKED", lu: { sek, w1, klick }, grund: `le bouton « Speichern » (`+"`button.btn-prim`"+`) de la section « 🎓 » n'est pas actionnable : ${klick.grund}` };
    const toasts = await toastSeit(page, m, 15);
    const fehler = toastFehler(toasts);

    const lade = await neuLadenNachSchreiben(page);
    const nach = await am(page, { picto: "🎓", tun: "lesen" });
    const zeile = (nach.zeilen || []).find((z) => z.includes(BEZ)) || null;
    const lu = { bezeichnung: BEZ, ablauf: ABLAUF, klick, toasts, zeile,
      frueheres, zeilen: nach.zeilen, schreibungen: lade.schreib, ruhe: lade.ruhe,
      wo: "le libellé porte l'horodatage de CE lauf : la ligne relue après rechargement ne peut venir d'aucun lauf précédent. Les lignes des laufs précédents restent au dossier (`frueheres`) — une recette ne supprime rien d'une Personalakte" };

    if (!zeile) {
      return { statut: "FAIL", lu,
        grund: fehler
          ? `l'écran refuse le dépôt : « ${fehler.text} » (toast ${fehler.typ})`
          : `après rechargement, la liste des Nachweise ne porte pas « ${BEZ} » ; lignes lues : ${(nach.zeilen || []).slice(0, 6).join(" | ") || "aucune"}` };
    }
    if (!zeile.includes(ABLAUF)) {
      return { statut: "FAIL", lu, grund: `la ligne existe mais ne porte pas la date d'expiration posée : lue « ${zeile} », attendue avec « ${ABLAUF} »` };
    }
    return { statut: "PASS", lu };
  },

  // ----------------------------------------------------------
  //  S19 · Profil › Sprache, Geburtstag & Notfallkontakt
  //
  //  Fiche : sélecteur de langue → applique tt() immédiatement ; Geburtstag et
  //  Notfallkontakt (Name + Telefon) → onBlur → updMe.
  //
  //  PREUVE DE LA LANGUE : ce n'est PAS la valeur du `<select>` (elle ne dit
  //  que ce qu'on vient d'y poser), c'est le TITRE TRADUIT de la section, lu
  //  dans `.sec-t` avant et après. Si le titre ne change pas, `tt()` n'a pas
  //  suivi, et c'est un défaut, pas un succès.
  //  ET ON REMET LES QUATRE VALEURS D'ORIGINE, ET ON JUGE LES QUATRE. La
  //  langue décide de tout l'écran du salarié ET de ses cloches (`ttFor`,
  //  canal du Mitarbeiter, App.jsx l.13171 note S21) : la laisser déplacée
  //  abîmerait tous les gestes suivants du lauf. Le Geburtstag et le contact
  //  d'urgence comptent tout autant : un « VT2609 BE Notfallkontakt » resté au
  //  dossier est le numéro qu'on appellera « für den Ernstfall ». La remise en
  //  état est donc relue champ par champ, et un champ non remis fait échouer
  //  le geste en nommant au pupitre ce qu'il doit rétablir.
  // ----------------------------------------------------------
  "mitarbeiter-sprache-notfall": async (page) => {
    await zumProfil(page);
    const sek = await am(page, { picto: "🌐", tun: "lesen" });
    if (!sek.ok) return { statut: "BLOCKED", lu: sek, grund: `la section « 🌐 SPRACHE, GEBURTSTAG & NOTFALLKONTAKT » n'est pas rendue : ${sek.grund}` };

    const sel = (sek.felder || []).find((f) => f.tag === "SELECT");
    const datum = (sek.felder || []).find((f) => f.typ === "date");
    const texte = (sek.felder || []).filter((f) => f.tag === "INPUT" && f.typ !== "date");
    if (!sel) return { statut: "BLOCKED", lu: sek, grund: "la section « 🌐 » ne porte aucun sélecteur de langue (App.jsx l.15066-15068)" };
    if (sel.aus) return { statut: "BLOCKED", lu: sek, grund: "le sélecteur de langue est inerte : vue empruntée, pas la session du salarié" };
    if (texte.length < 2) return { statut: "BLOCKED", lu: sek, grund: `la section ne porte que ${texte.length} champ(s) texte : « Notfallkontakt — Name » et « — Telefon » sont attendus` };

    const spracheVorher = sel.wert || "de";
    const spracheNeu = spracheVorher === "de" ? "fr" : "de";
    const titelVorher = sek.titel;
    const gebVorher = datum ? datum.wert : null;
    const nfNameVorher = texte[0].wert;
    const nfTelVorher = texte[1].wert;
    const GEB = "1990-05-14";           // loin du 07.10 : aucun message 🎂 ne se déclenche
    const NF_NAME = "VT2609 BE Notfallkontakt";
    const NF_TEL = "+49 1511 2609071";
    const zif = (s) => String(s || "").replace(/\D/g, "");

    const m = await toastWache(page);

    //  ① Le contact d'urgence et l'anniversaire (onBlur → updMe).
    if (datum) await am(page, { picto: "🌐", tun: "schreiben", sel: "input[type=date]", index: 0, wert: GEB });
    await warten(700);
    await am(page, { picto: "🌐", tun: "schreiben", sel: "input.inp:not([type=date])", index: 0, wert: NF_NAME });
    await warten(700);
    await am(page, { picto: "🌐", tun: "schreiben", sel: "input.inp:not([type=date])", index: 1, wert: NF_TEL });
    await warten(700);

    //  ② La langue. Elle se pose en DERNIER : dès qu'elle change, tout l'écran
    //     se réaffiche, et on ne veut pas écrire dans un champ en plein remontage.
    const ws = await am(page, { picto: "🌐", tun: "schreiben", sel: "select.inp", index: 0, wert: spracheNeu, blur: false });
    await warten(2000);
    const toasts = await toastSeit(page, m, 15);
    const nachSprache = await am(page, { picto: "🌐", tun: "lesen" });
    const titelNeu = nachSprache.ok ? nachSprache.titel : null;

    const lade = await neuLadenNachSchreiben(page);
    const nach = await am(page, { picto: "🌐", tun: "lesen" });
    const nSel = (nach.felder || []).find((f) => f.tag === "SELECT");
    const nDat = (nach.felder || []).find((f) => f.typ === "date");
    const nTxt = (nach.felder || []).filter((f) => f.tag === "INPUT" && f.typ !== "date");
    const gesetzt = {
      sprache: nSel ? nSel.wert : null,
      sprache_ok: !!(nSel && nSel.wert === spracheNeu),
      titel_vorher: titelVorher, titel_nachher: titelNeu,
      titel_hat_gewechselt: !!(titelNeu && titelVorher && titelNeu !== titelVorher),
      geburtstag: nDat ? nDat.wert : null,
      geburtstag_ok: !datum || !!(nDat && nDat.wert === GEB),
      notfall_name: nTxt[0] ? nTxt[0].wert : null,
      notfall_name_ok: !!(nTxt[0] && nTxt[0].wert === NF_NAME),
      notfall_tel: nTxt[1] ? nTxt[1].wert : null,
      notfall_tel_ok: !!(nTxt[1] && zif(nTxt[1].wert) === zif(NF_TEL)),
    };

    //  ③ Tout remettre : la langue d'abord (sinon l'écran change sous les
    //     champs qu'on est en train de rendre), puis les trois champs.
    await am(page, { picto: "🌐", tun: "schreiben", sel: "select.inp", index: 0, wert: spracheVorher, blur: false });
    await warten(2000);
    if (datum) await am(page, { picto: "🌐", tun: "schreiben", sel: "input[type=date]", index: 0, wert: gebVorher || "" });
    await warten(700);
    await am(page, { picto: "🌐", tun: "schreiben", sel: "input.inp:not([type=date])", index: 0, wert: nfNameVorher });
    await warten(700);
    await am(page, { picto: "🌐", tun: "schreiben", sel: "input.inp:not([type=date])", index: 1, wert: nfTelVorher });
    const ladeZurueck = await neuLadenNachSchreiben(page);
    const zurueck = await am(page, { picto: "🌐", tun: "lesen" });
    //  LES QUATRE CHAMPS SE RELISENT, PAS SEULEMENT LA LANGUE. Un contact
    //  d'urgence laissé sur « VT2609 BE Notfallkontakt » est un faux numéro
    //  dans le dossier d'un homme, que la Geschäftsführung, l'Einsatzleitung
    //  et l'Administrator liront « für den Ernstfall ». Il se juge comme la
    //  langue, champ par champ.
    const zSel = (zurueck.felder || []).find((f) => f.tag === "SELECT");
    const zDat = (zurueck.felder || []).find((f) => f.typ === "date");
    const zTxt = (zurueck.felder || []).filter((f) => f.tag === "INPUT" && f.typ !== "date");
    const wieder = {
      sprache: zSel ? zSel.wert : null,
      sprache_ok: !!(zSel && zSel.wert === spracheVorher),
      titel: zurueck.titel,
      geburtstag: zDat ? zDat.wert : null,
      geburtstag_ok: !datum || !!(zDat && zDat.wert === (gebVorher || "")),
      notfall_name: zTxt[0] ? zTxt[0].wert : null,
      notfall_name_ok: !!(zTxt[0] && zTxt[0].wert === nfNameVorher),
      notfall_tel: zTxt[1] ? zTxt[1].wert : null,
      notfall_tel_ok: !!(zTxt[1] && zif(zTxt[1].wert) === zif(nfTelVorher)),
    };

    const lu = { vorher: { sprache: spracheVorher, titel: titelVorher, geburtstag: gebVorher, notfall_name: nfNameVorher, notfall_tel: nfTelVorher },
      sprache_gesetzt: ws, gesetzt, wiederhergestellt: wieder, toasts, schreibungen: lade.schreib,
      ruhe_vor_dem_neuladen: lade.ruhe, ruhe_vor_der_ruecknahme: ladeZurueck.ruhe,
      hinweis_notfallkontakt: (sek.hinweise || [])[0] || null };

    const fehlend = [];
    if (!gesetzt.sprache_ok) fehlend.push(`la langue relue est « ${gesetzt.sprache} » et non « ${spracheNeu} »`);
    if (!gesetzt.titel_hat_gewechselt) fehlend.push(`le titre de la section n'a pas suivi la langue : « ${titelVorher} » avant, « ${titelNeu} » après (tt() ne s'est pas appliqué)`);
    if (!gesetzt.geburtstag_ok) fehlend.push(`le Geburtstag relu est « ${gesetzt.geburtstag} » et non « ${GEB} »`);
    if (!gesetzt.notfall_name_ok) fehlend.push(`le nom du contact d'urgence relu est « ${gesetzt.notfall_name} » et non « ${NF_NAME} »`);
    if (!gesetzt.notfall_tel_ok) fehlend.push(`le téléphone du contact d'urgence relu est « ${gesetzt.notfall_tel} » et non « ${NF_TEL} »`);
    if (fehlend.length) return { statut: "FAIL", lu, grund: `après rechargement, ${fehlend.join(" ; ")}` };

    const nichtZurueck = [];
    if (!wieder.sprache_ok) nichtZurueck.push(`la langue d'origine « ${spracheVorher} » (relue « ${wieder.sprache} ») — elle décide de tout l'écran du salarié ET de ses cloches`);
    if (!wieder.geburtstag_ok) nichtZurueck.push(`le Geburtstag d'origine « ${gebVorher || ""} » (relu « ${wieder.geburtstag} »)`);
    if (!wieder.notfall_name_ok) nichtZurueck.push(`le nom du contact d'urgence « ${nfNameVorher} » (relu « ${wieder.notfall_name} ») — un contact d'urgence faux se lit « für den Ernstfall »`);
    if (!wieder.notfall_tel_ok) nichtZurueck.push(`le téléphone du contact d'urgence « ${nfTelVorher} » (relu « ${wieder.notfall_tel} »)`);
    if (nichtZurueck.length) {
      return { statut: "FAIL", lu,
        grund: `les quatre faits ont été posés et relus, mais ${nichtZurueck.length} valeur(s) d'origine n'ont PAS pu être remises : ${nichtZurueck.join(" ; ")}. Le pupitre doit les rétablir avant tout autre lauf sous ce compte` };
    }
    return { statut: "PASS", lu };
  },

  // ----------------------------------------------------------
  //  S20 · Profil › Meine Verfügbarkeit — 21 prochains jours
  //
  //  Fiche : « Tap sur un jour → cycVerf(iso) fait tourner : libre → ✚ möchte
  //  gern arbeiten → ✕ nicht verfügbar → libre. »
  //
  //  PREUVE : la CLASSE de la tuile (`verf-day` seule = libre, ` vp` = ✚,
  //  ` vx` = ✕, App.jsx l.15082), relue après rechargement. Le caractère
  //  ✓/✚/✕ visible est posé par le même code, mais une classe ne se traduit
  //  ni ne se met en capitales : c'est elle qui tranche.
  //  On joue le CYCLE ENTIER sur une tuile, et on la rend à son état de
  //  départ : trois taps au plus, le monde ressort comme il est entré.
  //  La tuile choisie est celle du 8e jour (14.10.2026) : hors de la fenêtre
  //  de la campagne, elle ne peut croiser aucune Schicht de l'oracle.
  // ----------------------------------------------------------
  "mitarbeiter-verfuegbarkeit": async (page) => {
    await zumProfil(page);
    const sek = await am(page, { picto: "📅", tun: "lesen" });
    if (!sek.ok) return { statut: "BLOCKED", lu: sek, grund: `la section « 📅 MEINE VERFÜGBARKEIT » n'est pas rendue : ${sek.grund}` };
    const tage = sek.tage || [];
    if (tage.length !== 21) return { statut: tage.length ? "FAIL" : "BLOCKED", lu: sek, grund: `la grille porte ${tage.length} tuile(s) `+"`.verf-day`"+` au lieu des 21 jours annoncés par la fiche (App.jsx l.15080)` };
    const I = 7;
    if (sek.knoepfe.some((k) => k.klasse.includes("verf-day") && k.aus)) {
      return { statut: "BLOCKED", lu: sek, grund: "les tuiles sont désactivées : vue empruntée (`gesperrt`), pas la session du salarié" };
    }

    const stand = (k) => (/\bvp\b/.test(k) ? "plus" : /\bvx\b/.test(k) ? "nein" : "frei");
    const anfang = stand(tage[I].klasse);
    const gelesen = [];
    const erwartet = { frei: "plus", plus: "nein", nein: "frei" };

    let jetzt = anfang;
    for (let i = 0; i < 3; i++) {
      const soll = erwartet[jetzt];
      const k = await am(page, { picto: "📅", tun: "klicken", sel: ".verf-day", index: I });
      if (!k.ok) return { statut: "BLOCKED", lu: { sek, gelesen, klick: k }, grund: `la tuile n° ${I} n'est pas actionnable : ${k.grund}` };
      await warten(900);
      const nach = await am(page, { picto: "📅", tun: "lesen" });
      const ist = stand(((nach.tage || [])[I] || {}).klasse || "");
      gelesen.push({ tuile: (tage[I] || {}).text, von: jetzt, geklickt: k.text, soll, ist, sichtbar: k.sichtbar });
      if (ist !== soll) {
        return { statut: "FAIL", lu: { sek, gelesen }, grund: `le cycle ne suit pas la fiche : depuis « ${jetzt} » l'écran devait rendre « ${soll} », il rend « ${ist} » (classe lue : « ${((nach.tage || [])[I] || {}).klasse} »)` };
      }
      jetzt = ist;
      if (jetzt === anfang) break;
    }

    //  La preuve que l'état SURVIT : on repose une fois le cycle sur « plus »,
    //  on recharge, on relit, puis on revient à l'état de départ.
    await am(page, { picto: "📅", tun: "klicken", sel: ".verf-day", index: I });
    await warten(900);
    const lade = await neuLaden(page);
    const nachLaden = await am(page, { picto: "📅", tun: "lesen" });
    const nachStand = stand((((nachLaden.tage || [])[I]) || {}).klasse || "");
    const soll2 = erwartet[anfang];

    //  Retour à l'état d'origine : on fait tourner jusqu'à le retrouver.
    let zurueck = nachStand;
    for (let i = 0; i < 3 && zurueck !== anfang; i++) {
      await am(page, { picto: "📅", tun: "klicken", sel: ".verf-day", index: I });
      await warten(900);
      const r = await am(page, { picto: "📅", tun: "lesen" });
      zurueck = stand((((r.tage || [])[I]) || {}).klasse || "");
    }
    await schreibungenAbwarten(page, 45);

    const lu = { tuile: (tage[I] || {}).text, anfang, zyklus: gelesen,
      nach_dem_neuladen: nachStand, erwartet_nach_dem_neuladen: soll2,
      wiederhergestellt: zurueck, hinweis: (sek.hinweise || []).slice(0, 2),
      schreibungen: lade.schreib };

    if (nachStand !== soll2) {
      return { statut: "FAIL", lu, grund: `la disponibilité ne survit pas au rechargement : posée sur « ${soll2} », relue « ${nachStand} »` };
    }
    if (zurueck !== anfang) {
      return { statut: "FAIL", lu, grund: `le cycle a été joué et relu, mais la tuile n'a PAS pu être remise sur « ${anfang} » (elle reste sur « ${zurueck} ») : le pupitre doit la rendre à son état d'origine` };
    }
    return { statut: "PASS", lu };
  },

  // ----------------------------------------------------------
  //  S20 · Profil › Benachrichtigungen (Push)
  //
  //  Fiche : « Active le composant PushOptIn qui enregistre l'appareil ».
  //  « Avant : permission navigateur/OS. » « N'apparaît jamais sous vue
  //  empruntée. »
  //
  //  CE GESTE NE PEUT PAS FABRIQUER SA PROPRE PRÉCONDITION. PushOptIn rend
  //  SIX états (push.js#getPushStatus) : aktiv, inaktiv, verweigert,
  //  unsupported, kein_schluessel, kein_sw. Quatre d'entre eux sont des faits
  //  du NAVIGATEUR ou du SERVEUR, pas de l'application : l'écran les DIT, et
  //  les dire est tout ce qu'il peut faire. On lit l'état, on pose le geste
  //  quand l'écran l'offre (« inaktiv » → bouton `.btn-prim`), et on rend
  //  BLOCKED en NOMMANT l'état lu quand il ne l'offre pas. Un « activé » écrit
  //  sur un navigateur qui refuse serait le plus creux des verts.
  //
  //  MAIS ON ATTEND QUE L'ÉCRAN AIT TRANCHÉ. PushOptIn part en
  //  `useState("laedt")` et rend alors, pour tout contenu, `<div class="hint">
  //  …</div>` (PushOptIn.jsx l.22 et l.48) : pendant que `getPushStatus()` est
  //  en vol (service worker prêt + `pushManager.getSubscription()`), la
  //  section ne porte NI `.st-chip.genehmigt` NI `button.btn-prim`. Lire là
  //  et conclure « le navigateur refuse » serait accuser une cause qu'on n'a
  //  pas mesurée — et le motif se lisait littéralement « PushOptIn ne rend
  //  qu'un message d'état : « … » », trois points de suspension pour tout
  //  diagnostic. Ce composant ne pose pas de `.skel-karte` : son squelette à
  //  lui, c'est ce « … », et c'est lui qu'on guette.
  // ----------------------------------------------------------
  "mitarbeiter-push": async (page) => {
    //  L'écran a TRANCHÉ quand il porte l'une des trois marques : la puce
    //  « aktiv », le bouton d'activation, ou un hint qui n'est plus « … »
    //  (l'un des quatre HINWEIS de PushOptIn.jsx l.15-19). Le `sub` de la
    //  section est un `.sec-sub`, jamais un `.hint` (App.jsx l.458) : aucun
    //  autre `.hint` ne vit dans cette section.
    const pushEntschieden = (r) => {
      if (!r || !r.ok) return false;
      if ((r.chips || []).some((c) => /\bgenehmigt\b/.test(c.klasse))) return true;
      if ((r.knoepfe || []).some((k) => /\bbtn-prim\b/.test(k.klasse) && !k.aus)) return true;
      return (r.hinweise || []).some((h) => h && h !== "…" && h !== "...");
    };
    const pushAbwarten = async (sekunden = 20) => {
      const fin = Date.now() + sekunden * 1000;
      let r = null;
      for (;;) {
        r = await am(page, { picto: "🔔", tun: "lesen" });
        if (pushEntschieden(r)) return { ...r, entschieden: true };
        if (Date.now() > fin) return { ...(r || {}), entschieden: false };
        await warten(600);
      }
    };

    await zumProfil(page);
    const sek = await pushAbwarten(20);
    if (!sek.ok) {
      return { statut: "BLOCKED", lu: sek,
        grund: `la section « 🔔 BENACHRICHTIGUNGEN » n'est pas rendue. Elle est masquée sous vue empruntée (App.jsx l.15088, `+"`!viewAs`"+`) : si le lauf tourne sous « Ansicht als Mitarbeiter », c'est attendu ; sinon PushOptIn n'a pas monté. Sections lues : ${(sek.sektionen || []).join(" ")}` };
    }
    const aktiv = (sek.chips || []).some((c) => /\bgenehmigt\b/.test(c.klasse));
    const anKnopf = (sek.knoepfe || []).find((k) => /\bbtn-prim\b/.test(k.klasse) && !k.aus);
    const hinweis = (sek.hinweise || [])[0] || null;

    //  L arrivee « aktiv » se joue plus bas, a l envers (pushPaarUmgekehrt) :
    //  ici on ne trie que ce que l ecran OFFRE, ou ne l offre pas.
    if (!aktiv && !anKnopf) {
      const lu0 = { zustand: "ni chip actif ni bouton d'activation", entschieden: !!sek.entschieden,
        chips: sek.chips, knoepfe: sek.knoepfe, hinweis, text: sek.text };
      //  DEUX CAUSES, ET ON NE LES CONFOND PAS. Tant que `entschieden` est
      //  faux, l'écran n'a RIEN dit : il est encore en « … ». L'accuser de
      //  refuser l'abonnement serait inventer un motif.
      if (!sek.entschieden) {
        return { statut: "BLOCKED", lu: lu0,
          grund: `PushOptIn n'a pas tranché en 20 s : il rend toujours son message d'attente (« … », PushOptIn.jsx l.48, état \`laedt\`) et ne porte ni « aktiv » ni bouton d'activation ni aucun des quatre HINWEIS. \`getPushStatus()\` n'a pas rendu — service worker qui ne devient pas \`ready\`, ou \`pushManager.getSubscription()\` resté en vol. RIEN n'a été cliqué et AUCUNE cause n'est affirmée : le pupitre doit dire pourquoi le service worker ne se prépare pas sur ce navigateur` };
      }
      //  24.09.2026 — LEQUEL DES QUATRE ? kein_schluessel et kein_sw rendent le
      //  MEME texte (PushOptIn.jsx, HINWEIS) : on MESURE dans la page ce que
      //  getPushStatus (push.js) teste, dans son ordre — support (serviceWorker,
      //  PushManager, Notification), permission, enregistrement du service
      //  worker —, et ce qui reste est la cle VAPID, cuite dans le build
      //  (`import.meta.env.VITE_VAPID_PUBLIC_KEY`), illisible depuis la page.
      const diag = await page.evaluate(async () => {
        const d = { serviceWorker: "serviceWorker" in navigator, pushManager: "PushManager" in window,
          notification: "Notification" in window,
          permission: typeof Notification !== "undefined" ? Notification.permission : null, registriert: null };
        try { const reg = navigator.serviceWorker ? await navigator.serviceWorker.getRegistration() : null; d.registriert = !!reg; } catch (e) { d.registriert = null; }
        return d;
      }).catch(() => null);
      //  24.09.2026 (chaine push) — UN CINQUIEME ETAT, QUI A SON PROPRE TEXTE.
      //  « nicht_bereit » : la cle est servie, mais la chaine de CE monde ne peut
      //  rien livrer (push_kette_bereit). Il se reconnait a son HINWEIS, dans
      //  n importe laquelle des six langues (lu dans src/i18n.auto.js).
      const nichtBereit = await nichtBereitTexte();
      const etat = !diag ? "illisible"
        : (!diag.serviceWorker || !diag.pushManager || !diag.notification) ? "unsupported"
          : diag.permission === "denied" ? "verweigert"
            : diag.registriert === false ? "kein_sw"
              : (diag.registriert === true && nichtBereit.has(String(hinweis || "").trim())) ? "nicht_bereit"
                : diag.registriert === true ? "kein_schluessel" : "illisible";
      const MANQUE = {
        //  24.09.2026 — LA PROCEDURE ETAIT FAUSSE SUR UN POINT. « npm run
        //  build:staging » EST « npm run build » (package.json) : `vite build`,
        //  mode production, qui lit .env et .env.local, JAMAIS .env.staging
        //  (lu par `vite --mode staging`, le dev local seul). Et le build est
        //  UNIQUE pour les deux mondes (docs/EIN-BUILD-ZWEI-WELTEN.md) : une
        //  cle posee dans .env part aussi en production au prochain deploiement.
        //  24.09.2026 (decision de le propriétaire) : la pose a son outil,
        //  scripts/v10/balayage/push-schluessel-setzen.mjs ; le motif dit
        //  lequel des deux gestes manque, selon que .env porte deja la cle.
        kein_schluessel: "le build servi par le staging n'embarque AUCUNE clé VITE_VAPID_PUBLIC_KEY (support complet, permission non refusée, service worker enregistré : il ne reste que la clé, lue par push.js dans `import.meta.env`). "
          + (vapidAusEnv()
            ? "Or .env la porte : le build servi est ANTÉRIEUR à la pose. Geste : `npm run build` depuis ce .env (le build unique ne lit pas .env.staging et sert les deux mondes), déploiement, BE-BUILD.txt refixé"
            : "Et .env ne la porte pas non plus. Geste : `node scripts/v10/balayage/push-schluessel-setzen.mjs beide --anwenden` (paire VAPID générée dans le processus, secrets VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT des deux mondes, clé PUBLIQUE dans .env), puis `npm run build`, déploiement, BE-BUILD.txt refixé. Le build est unique : la clé part aussi en production"),
        nicht_bereit: "la clé est servie, mais la chaîne push de ce monde n'est pas prête (push_kette_bereit().bereit faux : interrupteur bas, adresse de push-dispatch absente, horloge non planifiée, secret Vault absent, ou dernier tour de push-dispatch en échec). La carte le dit, et c'est juste. Geste : `node scripts/v10/balayage/push-uhr-stellen.mjs staging` (lecture : il nomme ce qui manque), puis `--anwenden`",
        kein_sw: "le service worker (/sw.js) n'est pas enregistré dans ce navigateur : l'app ne l'enregistre qu'en build de production (main.jsx)",
        //  24.09.2026 (relecture) : un « denied » n est pas toujours celui du
        //  profil. Une surcharge du protocole posee plus tot dans le MEME lauf
        //  (un `overridePermissions(origine, [...])` refuse tout ce qu il ne
        //  nomme pas) le produit aussi ; mitarbeiter-1 le faisait au Notfall
        //  (S13, joue avant S20) jusqu a ce jour.
        verweigert: "la permission Notification de ce navigateur est « denied ». Deux causes possibles, que la page ne distingue pas : le profil Chrome du joueur la refuse (paramètres du site du staging › Notifications › Autoriser, geste de le propriétaire, jamais une recette), ou une surcharge du protocole laissée par une recette précédente du même lauf (`overridePermissions` refuse tout ce qu'il ne nomme pas ; mitarbeiter-1 le faisait au Notfall jusqu'au 24.09). Rejouer l'ancre seule dans un Chrome neuf tranche : si le refus survit, il est au profil",
        unsupported: "ce navigateur n'offre pas serviceWorker / PushManager / Notification",
        illisible: "l'état n'a pas pu être mesuré dans la page",
      };
      lu0.diagnostic = { ...(diag || {}), etat };
      return { statut: "BLOCKED", lu: lu0,
        grund: `PushOptIn a tranché et rend un message d'état, pas un geste : « ${hinweis || sek.text} ». État mesuré : ${etat} — ${MANQUE[etat]}. L'application le dit correctement ; l'acte (s'abonner, puis se désabonner) ne se joue qu'une fois ce manque levé` };
    }

    //  24.09.2026 — L ECRAN OFFRE LE GESTE (« aktiv » ou « inaktiv ») : on le
    //  joue. La permission est posee par l instrument (③ plus haut), la paire
    //  se joue dans le sens qui rend l appareil tel qu il a ete trouve, et
    //  l etat d avant de la permission est rendu quoi qu il arrive.
    const env = vapidAusEnv();
    const erlaubnis = await pushErlaubnisSetzen(page);
    //  24.09.2026 (relecture) — LE FAIT, PAS LA TENTATIVE. `setPermission`
    //  peut rendre sans erreur et laisser la page lire « default » : cliquer
    //  alors ouvrirait la question que personne ne clique (BLOCKED au bout de
    //  45 s, sous une fausse cause), ou rendrait un refus traduit que la
    //  recette classerait mal. On relit donc la permission dans la page.
    if (erlaubnis.danach !== "granted") {
      erlaubnis.zurueck = await pushErlaubnisZurueck(page, erlaubnis);
      return { statut: "BLOCKED", lu: { sek: { chips: sek.chips, knoepfe: sek.knoepfe, text: sek.text }, erlaubnis },
        grund: `l'écran offre le geste (${aktiv ? "« aktiv »" : "« inaktiv »"}), mais la permission Notification relue dans la page à ${erlaubnis.origine} est « ${erlaubnis.danach} », pas « granted » : l'instrument ${erlaubnis.gesetzt ? `l'a posée par ${erlaubnis.weg}, sans effet sur la page` : `n'a pas pu la poser (${erlaubnis.fehler || "raison non rendue"})`}. Un clic ouvrirait une question que personne ne clique. RIEN n'a été cliqué ; permission ${erlaubnis.zurueck && erlaubnis.zurueck.ok ? `rendue (${erlaubnis.zurueck.rendu})` : erlaubnis.zurueck && erlaubnis.zurueck.noetig === false ? "non touchée" : `NON rendue (${(erlaubnis.zurueck && erlaubnis.zurueck.fehler) || "?"})`}` };
    }
    let res;
    try {
      res = aktiv ? await pushPaarUmgekehrt(page, sek, env) : await pushPaar(page, sek, env);
    } finally {
      erlaubnis.zurueck = await pushErlaubnisZurueck(page, erlaubnis);
    }
    //  La permission rendue est un reglage de l INSTRUMENT (une surcharge du
    //  protocole, qui vit ce que vit ce Chrome), pas une donnee du monde : son
    //  echec se dit dans `lu.erlaubnis.zurueck` et ne touche pas le verdict.
    //  C est la distinction du 23.09 : remettre le MONDE garde le verdict,
    //  ranger son propre outil ne le garde pas. L appareil, lui, est juge :
    //  chaque chemin de pushPaar / pushPaarUmgekehrt relit son abonnement.
    res.lu = { ...(res.lu || {}), erlaubnis, cle_env: env ? { abdruck: abdruck(env) } : "absente de .env : la cle servie n'est pas comparee" };
    return res;
  },

  // ----------------------------------------------------------
  //  S20 · Profil › Passwort ändern
  //
  //  PAR DÉFAUT CE GESTE NE SE JOUE PAS, ET C'EST UNE RÈGLE ÉCRITE.
  //  REZEPTE §1.3 : « Aucun mot de passe n'est jamais tapé, lu ni écrit par
  //  une recette. » §4.3 : « Jamais un mot de passe, un jeton ou une clé dans
  //  un fichier, un rapport, un registre ou une sortie. » Or ce geste EST une
  //  frappe de mot de passe : `savePassword()` appelle
  //  `supabase.auth.updateUser({password})` (App.jsx, savePassword) et change
  //  le mot de passe du compte mNN de la campagne, celui-là même dont les
  //  profils Chrome portent la session.
  //
  //  L'EXCEPTION DU 24.09.2026 (le propriétaire : « corrige et fait selon ton
  //  vorschlag », REZEPTE §1.3). Sous JOSAN_BE_PASSWORT_AUSNAHME=1, et la page
  //  sur le staging (garde d'hôte AVANT tout clic), le geste se joue en entier
  //  par `passwortWechselProbe` : nouveau secret écrit au coffre DPAPI puis
  //  posé par cet écran, prouvé par une connexion dans un contexte NEUF,
  //  ancien secret remis par le même écran et prouvé à son tour, entrée
  //  temporaire effacée. Ce corps ne voit, ne tape et ne lit aucun secret :
  //  il ouvre la porte, va à l'onglet Profil, et rend le verdict du module.
  //
  //  SANS LA VARIABLE, rien ne change : la section est atteinte, ses deux
  //  champs sont bien de type `password`, et le bouton « 👁 Passwort
  //  anzeigen » les fait passer en `text` puis les y ramène. Un pictogramme,
  //  pas un mot ; un effet, pas un clic. Et le verdict reste BLOCKED.
  // ----------------------------------------------------------
  "mitarbeiter-passwort": async (page, o) => {
    //  ⓪ LA PORTE DE L'EXCEPTION, AVANT TOUT CLIC : la variable, puis l'hôte
    //  de la PAGE. Un hôte qui n'est pas le staging s'arrête ici, sans
    //  même aller à l'onglet Profil.
    const tor = ausnahmeTor({ env: process.env, url: page.url() });
    if (tor.offen) {
      await zumProfil(page);
      return passwortWechselProbe(page, { o });
    }
    if (tor.code !== "keine_variable") return { statut: "BLOCKED", lu: { tor: { code: tor.code, host: tor.host || null } }, grund: tor.grund };
    await zumProfil(page);
    const sek = await am(page, { picto: "✱", tun: "lesen" });
    if (!sek.ok) {
      return { statut: "BLOCKED", lu: sek,
        grund: `la section « ✱ Passwort ändern » n'est pas rendue. Elle est masquée sous vue empruntée (App.jsx l.15091, `+"`!viewAs`"+`). Sections lues : ${(sek.sektionen || []).join(" ")}` };
    }
    const pw = (sek.felder || []).filter((f) => f.typ === "password");
    const vorher = (sek.felder || []).map((f) => f.typ);
    const auge = await am(page, { picto: "✱", tun: "klicken", sel: "button.linkbtn", beginnt: "👁" });
    let nachher = null, zurueck = null, augeZurueck = null;
    if (auge.ok) {
      await warten(600);
      const n1 = await am(page, { picto: "✱", tun: "lesen" });
      nachher = (n1.felder || []).map((f) => f.typ);
      augeZurueck = await am(page, { picto: "✱", tun: "klicken", sel: "button.linkbtn", beginnt: "🙈" });
      await warten(600);
      const n2 = await am(page, { picto: "✱", tun: "lesen" });
      zurueck = (n2.felder || []).map((f) => f.typ);
    }
    const speichern = (sek.knoepfe || []).find((k) => /\bbtn-prim\b/.test(k.klasse)) || null;
    const lu = {
      felder_vorher: vorher, felder_sichtbar: nachher, felder_wieder: zurueck,
      auge: auge, auge_zurueck: augeZurueck,
      zwei_passwortfelder: pw.length === 2,
      speichern_knopf: speichern,
      hinweis: (sek.hinweise || [])[0] || null,
      gespielt: ["la section est atteinte et lue", "le bouton 👁/🙈 bascule les deux champs password ↔ text et les ramène"],
      nicht_gespielt: ["la frappe d'un mot de passe", "les deux gardes (6 caractères, saisies identiques)", "supabase.auth.updateUser"],
    };
    return { statut: "BLOCKED", lu,
      grund: `geste non joué : REZEPTE §1.3 (« aucun mot de passe n'est jamais tapé, lu ni écrit par une recette ») et §4.3 tiennent sans ${AUSNAHME_VAR}=1. L'exception accordée par le propriétaire le 24.09.2026 joue le geste en entier sur le staging et remet l'ancien secret : be-lauf --profil mitarbeiter --anker mitarbeiter-passwort sous ${AUSNAHME_VAR}=1. La section, ses deux champs \`type=password\`, son bouton 👁 (basculé et remis, effet relu) et son bouton « Passwort speichern » sont relevés dans \`lu\`` };
  },

  // ----------------------------------------------------------
  //  S20 · Profil › Mein Fahrzeug — Übernahme/Rückgabe, Panne, Fahrzeug anfragen
  //
  //  Fiche, trois portes : « 📝 Rückgabe / Protokoll » → FahrzeugProtokollSheet ;
  //  « ⚠ Panne melden » → frage({eingabe:{pflicht:true}}) → fp.panneMelden() ;
  //  « 🙋 Fahrzeug anfragen » → fp.fahrzeugAnfrageStellen().
  //
  //  DEUX PORTES SE POSENT ENTIÈREMENT ; LA TROISIÈME SE LIT ET NE SE SIGNE
  //  PAS. Le Protokoll est un acte SIGNÉ au doigt qui engage l'homme sur les
  //  dégâts et les amendes (FahrzeugProtokollSheet.jsx l.163-165), et une
  //  Rückgabe est « le seul geste qui sort la voiture de la circulation »
  //  (l.54-56). Une recette ne signe pas au nom d'un salarié et ne retire pas
  //  un véhicule du monde du 07.10. La fiche est donc OUVERTE, LUE (ses deux
  //  segments ➡/↩, son compteur, son pavé de signature, son bouton
  //  contraignant et son état) et REFERMÉE par « × ».
  //
  //  PREUVE des deux portes posées : le toast « ✓ … » guetté (le Mitarbeiter
  //  n'a, par doctrine, aucun écran qui relise une panne ou une demande : les
  //  deux vivent chez le Fuhrpark).
  // ----------------------------------------------------------
  "mitarbeiter-fahrzeug": async (page) => {
    await zumProfil(page);
    //  Des deux sections « 🚗 », celle du véhicule est la seule qui porte un
    //  bouton « 🙋 » dans ses DEUX branches de rendu (App.jsx l.13909, l.13914).
    const sek = await sekAbwarten(page, { picto: "🚗", enthaelt: "🙋" }, 25);
    if (!sek.ok) return { statut: "BLOCKED", lu: sek, grund: `la section « 🚗 MEIN FAHRZEUG » n'est pas rendue sur l'onglet Profil : ${sek.grund}` };
    if (sek.laedt) return { statut: "BLOCKED", lu: sek, grund: "le Fuhrpark charge encore (`.skel-karte`) après 25 s : l'écran n'a pas fini de dire s'il y a un véhicule" };

    const hatFahrzeug = (sek.chips || []).length > 0;
    const lu = { fahrzeug_zugeordnet: hatFahrzeug, karte: sek.text.slice(0, 260), knoepfe: (sek.knoepfe || []).map((k) => k.text) };
    const gespielt = [], offen = [];

    // ── ① 🙋 Fahrzeug anfragen (toujours offert, avec ou sans véhicule) ──
    {
      const m = await toastWache(page);
      const k = await am(page, { picto: "🚗", enthaelt: "🙋", tun: "klicken", sel: "button", beginnt: "🙋" });
      if (!k.ok) { offen.push(`🙋 Fahrzeug anfragen : ${k.grund}`); }
      else {
        //  La boîte n'est PAS un `frage()` : c'est une modale à elle, avec son
        //  select de véhicule et son motif Pflicht (App.jsx l.13923-13951).
        const boite = await (async () => {
          const fin = Date.now() + 10000;
          for (;;) {
            const b = await page.evaluate(() => {
              const g = document.querySelector("#ma-anfrage-grund");
              if (!g) return null;
              const fz = document.querySelector("#ma-anfrage-fz");
              const prim = document.querySelector(".modal-bg .m-actions button.btn-prim");
              return { grundfeld: true, select: !!fz,
                // 09.10.2026, audit lot 1 : `#ma-anfrage-fz` est le BOUTON
                // d une JosanWahl (App.jsx l.19790) ; `[...fz.options]` levait
                // une TypeError et la boite passait pour jamais ouverte. Le
                // nombre d options n est plus dans le DOM ferme : null.
                optionen: fz ? (fz.options ? [...fz.options].length : null) : 0,
                liste: fz ? (fz.tagName === "SELECT" ? "nativ" : "hauswahl") : null,
                prim_aus: prim ? !!prim.disabled : null,
                prim_titel: prim ? (prim.getAttribute("title") || "") : null };
            });
            if (b) return b;
            if (Date.now() > fin) return null;
            await warten(300);
          }
        })();
        if (!boite) { offen.push("🙋 Fahrzeug anfragen : la modale ne s'est pas ouverte (aucun `#ma-anfrage-grund` en 10 s)"); }
        else {
          lu.anfrage_boite = boite;
          await page.evaluate((txt) => {
            const g = document.querySelector("#ma-anfrage-grund");
            const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set;
            g.focus(); setter.call(g, txt);
            g.dispatchEvent(new Event("input", { bubbles: true }));
          }, MOTIF("demande de véhicule, recette d'écran du bloc BE"));
          await warten(500);
          const senden = await page.evaluate(() => {
            const b = document.querySelector(".modal-bg .m-actions button.btn-prim");
            if (!b) return { ok: false, grund: "aucun bouton d'envoi dans la modale" };
            if (b.disabled) return { ok: false, grund: "le bouton d'envoi reste fermé : le motif Pflicht n'a pas été reçu" };
            b.click(); return { ok: true };
          });
          lu.anfrage_senden = senden;
          if (!senden.ok) offen.push(`🙋 Fahrzeug anfragen : ${senden.grund}`);
          else {
            const t = await toastSeit(page, m, 20);
            lu.anfrage_toasts = t;
            const bon = toastErfolg(t), mauvais = toastFehler(t);
            //  Preuve complémentaire, sans un mot : la modale s'est refermée
            //  (App.jsx l.13891, `setAnfrage(null)` n'arrive qu'après la porte).
            const zu = await page.evaluate(() => !document.querySelector("#ma-anfrage-grund"));
            lu.anfrage_modale_geschlossen = zu;
            if (bon && zu) gespielt.push("🙋 Fahrzeug anfragen (toast ✓ et modale refermée par la porte)");
            else if (mauvais) offen.push(`🙋 Fahrzeug anfragen : l'écran refuse — « ${mauvais.text} »`);
            else offen.push(`🙋 Fahrzeug anfragen : ni toast « ✓ » ni fermeture de la modale en 20 s (modale ${zu ? "fermée" : "toujours ouverte"})`);
          }
        }
      }
    }

    // ── ② ⚠ Panne melden (seulement si un véhicule est attribué) ──
    if (!hatFahrzeug) {
      offen.push("⚠ Panne melden : aucun véhicule attribué à ce salarié au 07.10, et l'app ne propose alors que « 🙋 Fahrzeug anfragen » (App.jsx l.13911-13915). Ce n'est pas un défaut, c'est le bord que la fiche nomme");
      offen.push("📝 Rückgabe / Protokoll : même raison, le bouton n'existe que sur une carte de véhicule");
    } else {
      await zumProfil(page);
      const m = await toastWache(page);
      const k = await am(page, { picto: "🚗", enthaelt: "🙋", tun: "klicken", sel: "button", beginnt: "⚠" });
      if (!k.ok) offen.push(`⚠ Panne melden : ${k.grund}`);
      else {
        const box = await frageAbwarten(page, 10);
        lu.panne_frage = box;
        if (!box) offen.push("⚠ Panne melden : la boîte `frage()` ne s'est pas ouverte en 10 s (le motif est Pflicht, App.jsx l.13858-13861)");
        else {
          const f = await frageBoxAusfuellen(page, MOTIF("déclaration de panne pour éprouver la porte fp.panneMelden"));
          lu.panne_box = f;
          if (!f.ok || !f.valide) offen.push(`⚠ Panne melden : la boîte de motif ne s'est pas validée (${f.grund || "bouton principal absent ou fermé"})`);
          else {
            const t = await toastSeit(page, m, 25);
            lu.panne_toasts = t;
            const bon = toastErfolg(t), mauvais = toastFehler(t);
            if (bon) gespielt.push("⚠ Panne melden (toast ✓ relu)");
            else if (mauvais) offen.push(`⚠ Panne melden : l'écran refuse — « ${mauvais.text} »`);
            else offen.push("⚠ Panne melden : aucun toast en 25 s après la validation du motif");
          }
        }
      }

      // ── ③ 📝 Rückgabe / Protokoll : ouvert, lu, refermé sans signer ──
      await zumProfil(page);
      const kp = await am(page, { picto: "🚗", enthaelt: "🙋", tun: "klicken", sel: "button", beginnt: "📝" });
      if (!kp.ok) offen.push(`📝 Rückgabe / Protokoll : ${kp.grund}`);
      else {
        const sheet = await (async () => {
          const fin = Date.now() + 12000;
          for (;;) {
            const s = await page.evaluate(() => {
              const m2 = document.querySelector(".modal.ma-mat-sheet");
              if (!m2) return null;
              const n = (x) => String(x || "").replace(/\s+/g, " ").trim();
              const prim = m2.querySelector("button.btn-prim");
              return {
                kopf: n((m2.querySelector(".modal-h") || {}).innerText).slice(0, 90),
                segmente: [...m2.querySelectorAll(".seg2 button")].map((b) => ({ text: n(b.innerText).slice(0, 40), an: /\bon\b/.test(String(b.className || "")) })),
                felder: [...m2.querySelectorAll("input, textarea, select")].map((e) => ({ typ: e.type || e.tagName, wert: String(e.value == null ? "" : e.value).slice(0, 20) })),
                unterschrift: !!m2.querySelector("canvas"),
                sperren: [...m2.querySelectorAll(".okrow")].map((x) => n(x.innerText).slice(0, 160)),
                bindend: prim ? { text: n(prim.innerText).slice(0, 70), aus: !!prim.disabled, titel: prim.getAttribute("title") || "" } : null,
              };
            });
            if (s) return s;
            if (Date.now() > fin) return null;
            await warten(300);
          }
        })();
        if (!sheet) offen.push("📝 Rückgabe / Protokoll : la fiche `.modal.ma-mat-sheet` ne s'est pas ouverte en 12 s");
        else {
          lu.protokoll_sheet = sheet;
          lu.protokoll_nicht_unterschrieben = "acte SIGNÉ au doigt qui engage le salarié sur les dégâts et les amendes (FahrzeugProtokollSheet.jsx l.163-165) ; une Rückgabe sort le véhicule de la circulation (l.54-56). Une recette ne signe pas au nom d'un homme : la fiche est ouverte, lue et refermée";
          await page.evaluate(() => { const x = document.querySelector(".modal.ma-mat-sheet .m-x"); if (x) x.click(); });
          await warten(800);
          lu.protokoll_geschlossen = await page.evaluate(() => !document.querySelector(".modal.ma-mat-sheet"));
          gespielt.push("📝 Rückgabe / Protokoll (fiche ouverte et relue : deux segments ➡/↩, compteur, pavé de signature, bouton contraignant ; NON signée)");
          offen.push("📝 Rückgabe / Protokoll : la signature et l'enregistrement du protocole ne sont pas posés (voir `protokoll_nicht_unterschrieben`)");
        }
      }
    }

    lu.gespielt = gespielt;
    lu.nicht_gespielt = offen;
    //  Le verdict ne se prononce que sur ce qui a été POSÉ ET RELU.
    const posiert = gespielt.filter((x) => x.startsWith("🙋") || x.startsWith("⚠")).length;
    if (posiert >= 2) return { statut: "PASS", lu };
    if (posiert === 1) {
      return { statut: hatFahrzeug ? "FAIL" : "BLOCKED", lu,
        grund: hatFahrzeug
          ? `une seule des deux portes d'écriture a été posée et relue ; l'autre a échoué : ${offen.join(" ; ")}`
          : `seule « 🙋 Fahrzeug anfragen » est offerte : aucun véhicule n'est attribué à ce salarié au 07.10, donc ni « ⚠ Panne melden » ni « 📝 Rückgabe / Protokoll » n'existent à l'écran (bord nommé par la fiche). Le pupitre doit attribuer un véhicule à ce compte pour jouer la fonction entière` };
    }
    return { statut: "FAIL", lu, grund: `aucune porte de cette fonction n'a été posée ni relue : ${offen.join(" ; ")}` };
  },

  // ----------------------------------------------------------
  //  S21 · Profil › Meine Unterkunft — Problem melden
  //
  //  Fiche : « ⚠ Problem melden → frage({eingabe:{pflicht:true}}) →
  //  unterkunftProblemMelden() → écrit sous son nom. » Bord : « Sans logement
  //  attribué, le bouton reste disponible quand même. »
  //
  //  LA PREUVE N'A QU'UN ENDROIT, ET CE N'EST PAS UN OUBLI : le toast nomme
  //  EXACTEMENT les destinataires prévenus (App.jsx l.13820-13821, la liste
  //  UNTERKUNFT_PROBLEM_EMPFAENGER lue DANS la liste, jamais recopiée). Le
  //  Mitarbeiter n'a aucun écran qui relise les problèmes signalés : le
  //  traitement vit chez le profil Unterkunft, et §10 interdit de montrer ici
  //  quoi que ce soit de plus. On lit donc le toast, et on lit aussi que la
  //  boîte s'est bien fermée (le geste est allé au bout).
  //
  //  ⑦ LE TOAST VIENT APRÈS UNE CHAÎNE, ET LA CHAÎNE EST LONGUE SOUS CHARGE.
  //  Après un motif validé, `problemMelden` (App.jsx l.13805-13822) n'a que
  //  deux voix : « ✓ Gemeldet — informiert: … » quand `unterkunftProblemMelden`
  //  a rendu (l.13820), un toast `err` quand elle a jeté (l.13822). Or cette
  //  porte (unterkunft/repository.js l.1479-1489) enchaîne une lecture, une
  //  ligne de Verlauf — `logEreignis` relit et réécrit TOUT `state:eventlog`
  //  dans sa file `sSeriell` (verlauf.js l.120-146) — puis TROIS cloches,
  //  chacune relisant et réécrivant toute la liste `state:notifv2` de
  //  l'entreprise (notifications/repository.js l.771-790) ; deux clés que
  //  chaque voie du balayage écrit sans cesse, avec dix reprises par
  //  collision (storage.js l.1219-1231). Le second tour attendait 25 s et a
  //  accusé l'app de silence : la mesure s'arrêtait avant la réponse.
  //  On attend donc la RÉPONSE de la porte (bonne ou mauvaise), longtemps ;
  //  si elle tarde encore, on regarde si la page ÉCRIT toujours
  //  (`__josanInFlight`) et on prolonge tant qu'elle écrit. Un silence qui
  //  survit à tout cela, écritures retombées, est alors un vrai défaut de
  //  l'app — « un refus exige son motif » (09.08) — et il est nommé avec ses
  //  chiffres.
  //  Et le signalement d'hier n'y change rien : `kv.sende` ne dédoublonne que
  //  sur un `id` fourni par l'émetteur (l.782-786), et `unterkunftProblemMelden`
  //  n'en donne aucun — chaque signalement est une cloche neuve et un toast
  //  neuf. Il n'y a pas de « déjà dit » silencieux à relire ici.
  // ----------------------------------------------------------
  "mitarbeiter-unterkunft": async (page) => {
    await zumProfil(page);
    const sek = await sekAbwarten(page, { picto: "🏠" }, 25);
    if (!sek.ok) return { statut: "BLOCKED", lu: sek, grund: `la section « 🏠 MEINE UNTERKUNFT » n'est pas rendue sur l'onglet Profil : ${sek.grund}` };
    if (sek.laedt) return { statut: "BLOCKED", lu: sek, grund: "la fiche du logement charge encore (`.skel-karte`) après 25 s" };

    const zugeordnet = (sek.chips || []).length > 0;
    const m = await toastWache(page);
    const k = await am(page, { picto: "🏠", tun: "klicken", sel: "button", beginnt: "⚠" });
    if (!k.ok) {
      return { statut: "BLOCKED", lu: { sek, klick: k },
        grund: `le bouton « ⚠ Problem melden » n'est pas actionnable : ${k.grund}. Il devrait exister avec OU sans logement attribué (App.jsx l.13844 et l.13850)` };
    }
    const box = await frageAbwarten(page, 10);
    if (!box) return { statut: "FAIL", lu: { sek, klick: k }, grund: "le clic sur « ⚠ » n'a ouvert aucune boîte `frage()` en 10 s ; le motif est pourtant Pflicht (App.jsx l.13807-13810)" };
    const f = await frageBoxAusfuellen(page, MOTIF("signalement de problème d'hébergement (chauffage, clés, place, propreté)"));
    if (!f.ok || !f.valide) {
      return { statut: "FAIL", lu: { sek, klick: k, box, f },
        grund: `la boîte de motif ne s'est pas validée : ${f.grund || "le bouton principal `.frage-box .m-actions button.btn-prim` est absent ou resté fermé"}` };
    }
    //  ① la réponse de la porte, jusqu'à 60 s ; ② si rien, tant que la page
    //  écrit encore, on prolonge (jusqu'à 90 s d'écritures), puis 20 s de plus.
    const t0 = Date.now();
    let antwort = await toastAbwarten(page, m, 60, toastAntwort);
    let schreib = null;
    if (!antwort.toasts.some(toastAntwort)) {
      schreib = await schreibungenAbwarten(page, 240);
      antwort = await toastAbwarten(page, m, 20, toastAntwort);
    }
    const toasts = antwort.toasts;
    const toastNachS = Math.round((Date.now() - t0) / 1000);
    const bon = toastErfolg(toasts), mauvais = toastFehler(toasts);
    const zu = await page.evaluate(() => !document.querySelector(".frage-box"));
    const lu = { unterkunft_zugeordnet: zugeordnet, karte: sek.text.slice(0, 260),
      klick: k, frage: box, motif_validiert: f, toasts, toast_nach_s: toastNachS,
      schreibungen_nach_dem_motiv: schreib, frage_geschlossen: zu,
      empfaenger_aus_dem_toast: bon ? bon.text : null,
      wo: "le Mitarbeiter n'a par doctrine (§10) aucun écran qui relise un problème signalé : le toast qui NOMME les destinataires est la seule relecture que l'app lui offre" };

    if (mauvais) return { statut: "FAIL", lu, grund: `l'écran refuse le signalement : « ${mauvais.text} » (toast ${mauvais.typ})` };
    if (!bon) {
      return { statut: "FAIL", lu,
        grund: `après la validation du motif (boîte ${zu ? "refermée" : "ENCORE ouverte"}), l'écran n'a rien dit en ${toastNachS} s : ni « ✓ Gemeldet — informiert: … » (App.jsx l.13820) ni un toast d'erreur (l.13822)`
          + (schreib ? ` ; écritures en vol à la fin de l'attente : ${schreib.ok ? "aucune (retombées à zéro)" : `${schreib.inFlight} encore en vol après ${schreib.sekunden} s`}` : "")
          + ` ; toasts lus entre-temps : ${JSON.stringify(toasts).slice(0, 220) || "aucun"}. `
          + `La porte unterkunftProblemMelden (unterkunft/repository.js l.1479-1489) doit rendre ou jeter ; un silence qui survit aux écritures retombées est un défaut de l'app (« un refus exige son motif », 09.08)` };
    }
    return { statut: "PASS", lu };
  },

  // ----------------------------------------------------------
  //  S21 · Profil › Meine Fahrgemeinschaft
  //        ✓ Ich komme / ↩ Doch nicht / ✗ Kann nicht / ⚠ Problem
  //
  //  DEUX DES QUATRE PORTES FORMENT UNE PAIRE RÉVERSIBLE, ET C'EST ELLE QUI
  //  PORTE LA PREUVE LA PLUS FORTE. « ✓ Ich komme » écrit `empfangen[<lui>]`
  //  et fait disparaître le bouton ✓ au profit du ↩ (App.jsx l.13779 et
  //  l.13801 : les deux conditions sont exclusives) ; « ↩ Doch nicht
  //  mitfahren » le reprend, avec motif Pflicht, et le ✓ revient. On joue les
  //  deux dans l'ordre utile selon l'état trouvé.
  //
  //  ET LA PAIRE SE REFERME, OU BIEN LE PUPITRE L'APPREND. La paire n'est
  //  réversible que si les DEUX portes existent : « ↩ Doch nicht mitfahren »
  //  ne se monte que si `fahrgemeinschaftenRepository.empfangZurueckziehen`
  //  est une fonction (App.jsx l.13802). Si le premier picto part et que le
  //  second échoue, le salarié ressort ENGAGÉ (ou désengagé) sur un
  //  covoiturage où il ne l'était pas, et le conducteur a reçu la cloche. On
  //  relit donc les pictogrammes de la carte APRÈS la boucle, on rejoue le
  //  picto manquant, et si l'état ne revient toujours pas, le `grund` nomme
  //  au pupitre l'engagement qu'il doit remettre — comme la langue de
  //  « mitarbeiter-sprache-notfall ».
  //
  //  « ⚠ Problem melden » n'écrit qu'un fgProblem (App.jsx l.13955-13956,
  //  `melden` l.13875-13892) : le statut ne bouge pas, donc la carte non
  //  plus. Sa seule relecture est le toast, qui NOMME les destinataires
  //  (FG_PROBLEM_EMPFAENGER, l.13890-13891). Et son picto est TOUJOURS là :
  //  « ✓ ⚠ » sur une carte ne dit pas un conflit, il dit « pas de Zusage »
  //  plus le bouton du signalement (voir `pictosWort`).
  //
  //  LA PAIRE SE JOUE AU RYTHME DE LA PORTE, PAS DU CLIC. Le second tour a
  //  cliqué ✓ six secondes après ↩ : le ↩ envoyait encore ses cloches, le ✓
  //  attendait derrière lui dans la file de la clé, et le rechargement à
  //  75 s a tout coupé. Le détail et les lignes sont dans `fgPictoRelesen`.
  //
  //  « ✗ KANN NICHT MITFAHREN » NE SE JOUE JAMAIS SUR UN ÉQUIPAGE DU MONDE.
  //  Le bouton appelle `fgProblemRepository.melden()` PUIS
  //  `fahrgemeinschaftenRepository.mitfahrtAbsagen()` (App.jsx l.13857-13864),
  //  qui fait `delete empfangen[wer]`, écrit `absagen[wer]`, force
  //  `status:"Problem"` et appelle `meldeTeilnehmer(...)` : tout l'équipage
  //  reçoit une cloche (repository.js l.1116-1137). C'EST UNE DESTRUCTION,
  //  et aucune porte de l'écran du salarié ne la défait.
  //  La garde d'autrefois — « seulement sur une carte DÉJÀ en Problem, rien de
  //  plus ne peut lui arriver » — était fausse : elle ne protégeait que le
  //  STATUT. Une carte en « Problem » porte parfaitement encore des
  //  `empfangen`, et ce sont EUX qui sont effacés, sans retour.
  //  La règle n'est donc pas « déjà en Problem » mais « fabriquée pour la
  //  recette » : le geste ne se pose que sur une Fahrgemeinschaft dont le
  //  TITRE porte la marque de rebut (`FG_AUSSCHUSS_MARKE`), c'est-à-dire une
  //  FG que le pupitre a créée exprès pour être détruite. Sans elle, on ne
  //  clique RIEN et on rend la porte non éprouvée, en nommant ce qui manque.
  //
  //  24.09.2026 — LA VERSION HONNETE (ordre du pupitre). Le PASS du 23.09 a
  //  19:48 etait acquis sur DEUX portes seulement, et sur une Fahrgemeinschaft
  //  de la CAMPAGNE (« VT2609-B05 Darmstadt · 2026-10-07 », M01 conducteur) ; il
  //  y a laisse un cas ⚠ OUVERT (motif « VT2609 · bloc BE (recette d'écran,
  //  07.10.2026) … »), que le semoir de menage fg-reste-abbau
  //  (be/fahrgemeinschaft-1.mjs) ferme desormais par « ✓ klären ». Trois
  //  regles, et le PASS les exige toutes :
  //   ① JAMAIS UNE FG DE LA CAMPAGNE. Seules comptent les cartes du bloc BE :
  //      l equipage du moyeu (titre « 🚗 BE-EL2 … · 2026-10-08 », relisible
  //      des le 07.10 puisque le panneau montre toute FG datee d aujourd hui ou
  //      apres) ou une carte de rebut.
  //   ② LA FONCTION ENTIERE : ✓, ↩, ⚠ ET ✗, chacune posee et relue. Deux
  //      portes ne sont pas la fonction.
  //   ③ ⚠ ET ✗ SEULEMENT SUR UN REBUT. ⚠ laisse un cas ouvert, ✗ efface un
  //      `empfangen`, force « Problem » et sonne tout l equipage : rien, a
  //      l ecran du salarie, ne les defait. Une carte est un REBUT quand son
  //      titre OU son Treffpunkt porte « VT2609 BE AUSSCHUSS » (FG_AUSSCHUSS_MARKE) :
  //      le titre est le nom de la Baustelle, que le moyeu fixe (« BE-EL2
  //      Probekasten … ») ; le Treffpunkt, lui, est pose par qui confirme
  //      l equipage. Hors sequence, un tel rebut doit avoir ete fabrique pour
  //      etre detruit ; DANS la sequence finale (JOSAN_V10_SCHLUSSSEQUENZ=spielen,
  //      photo A qui couvre la destruction, staging), l equipage BE-EL2 du
  //      08.10 confirme au Treffpunkt « VT2609 BE AUSSCHUSS 2026-10-08 » par le
  //      profil fahrgemeinschaft (etape de rang 5 du fragment) est le rebut, et
  //      la restauration de A le reprend en entier : `empfangen`, `absagen`,
  //      statut, cas ⚠, cloches (state:fahrgemeinschaften,
  //      state:fahrgemeinschaft_probleme, state:notifv2 sont dans la photo).
  //  Le joueur est M02 (--spieler m02) : ✗ n existe que pour un PASSAGER
  //  (`!binFahrer`), et M02 est le passager de l equipage BE-EL2. Dans la
  //  sequence, le premier temps rend BLOCKED en disant les quatre portes
  //  posees et relues ; le second temps (nachlesen) relit, apres la
  //  restauration, que le rebut a quitte l ecran du salarie, et rend PASS.
  // ----------------------------------------------------------
  "mitarbeiter-fahrgemeinschaft": async (page, o) => {
    if (SCHLUSS_PHASE === "nachlesen") return fgNachlesen(page);
    // LA FENETRE : armee seulement sur le staging, sous une photo A qui couvre la destruction.
    let fenster = null;
    if (SCHLUSS_PHASE === "spielen") {
      const wache = stagingWache(page);
      if (!wache.ok) return { statut: "BLOCKED", grund: wache.grund };
      const photo = photoAusStand({ fuerZerstoerung: true });
      if (!photo.ok) return { statut: "BLOCKED", grund: `SEQUENCE FINALE : la photo A ne couvre pas la destruction du rebut : ${photo.grund}. Rien n a ete touche` };
      fenster = { photo_sha: sequenzSha(standLesen() || {}) };
    }
    await zumProfil(page);
    const sek = await sekAbwarten(page, { picto: "🚗", ohne: "🙋" }, 25);
    if (!sek.ok) return { statut: "BLOCKED", lu: sek, grund: `la section « 🚗 MEINE FAHRGEMEINSCHAFT » n'est pas rendue : ${sek.grund}` };
    let karten = await fgKarten(page);
    const rot = (k) => !!(k.chip && /\brot\b/.test(k.chip.klasse));
    const rebut = (k) => k.titel.includes(FG_AUSSCHUSS_MARKE) || (k.fakten || []).some((f) => f.includes(FG_AUSSCHUSS_MARKE));
    const vomBlock = (k) => /\bBE-EL2\b/.test(k.titel) || rebut(k);
    const unsere = karten.filter(vomBlock);
    const lu = { karten: karten.map((k) => ({ titel: k.titel, chip: k.chip, pictos: k.pictos, bloc: vomBlock(k), rebut: rebut(k) })),
      fenster: fenster ? "sequence finale (photo A)" : null };
    if (!unsere.length) {
      return { statut: "BLOCKED", lu,
        grund: `aucune Fahrgemeinschaft du bloc BE sur l ecran de ce salarie (${karten.length} carte(s) de la campagne, JAMAIS touchees) : le panneau ne montre que les FG « Bestätigt » ou « Problem » datees d aujourd hui ou apres. `
          + "PRECONDITION : l equipage BE-EL2 du 08.10 (M01 conducteur, M02 passager) confirme par le profil fahrgemeinschaft au Treffpunkt « VT2609 BE AUSSCHUSS 2026-10-08 », "
          + "dans la sequence finale (fragment BE-SCHLUSS.d, etape de rang 5), joue sous --spieler m02" };
    }
    const haupt = unsere.find(rebut) || unsere[0];
    lu.gewaehlt = haupt.titel;
    lu.rebut = rebut(haupt);
    if (fenster && !lu.rebut) {
      return { statut: "BLOCKED", lu,
        grund: `SEQUENCE FINALE : la carte du bloc « ${haupt.titel} » ne porte pas la marque de rebut « ${FG_AUSSCHUSS_MARKE} » (titre ni Treffpunkt) : ⚠ et ✗ ne se posent pas sur elle. Rien n a ete touche` };
    }
    const gespielt = [], offen = [];
    let paarWiderspruch = null;
    const pictosVorher = (haupt.pictos || []).join(" ");
    lu.pictos_vorher = haupt.pictos;
    lu.chip_vorher = haupt.chip;
    lu.zusage_vorher = haupt.pictos.includes("↩") ? "posée — l'écran la relit par le ↩ offert"
      : haupt.pictos.includes("✓") ? "absente — l'écran offre le ✓" : "illisible : ni ✓ ni ↩";

    // ── ① / ② la paire ✓ / ↩, dans l ordre que l etat impose ──
    if (rot(haupt)) {
      offen.push(`✓ Ich komme et ↩ Doch nicht mitfahren : la carte « ${haupt.titel} » est déjà en « Problem » (puce ${haupt.chip.klasse}) ; l'app n'offre alors NI ✓ NI ↩ (les deux exigent status === "Bestätigt")`);
    } else {
      const reihe = haupt.pictos.includes("✓") ? ["✓", "↩"] : haupt.pictos.includes("↩") ? ["↩", "✓"] : [];
      if (!reihe.length) offen.push(`✓ / ↩ : la carte « ${haupt.titel} » ne porte ni ✓ ni ↩ ; pictogrammes lus : ${pictosWort(haupt.pictos)}`);
      for (const picto of reihe) {
        const m = await toastWache(page);
        const aktuell = (await fgKarten(page)).find((x) => x.titel === haupt.titel);
        if (!aktuell) { offen.push(`${picto} : la carte « ${haupt.titel} » a disparu de l'écran`); break; }
        const k = await fgKlick(page, aktuell.i, picto);
        if (!k.ok) { offen.push(`${picto} : ${k.grund}`); continue; }
        if (picto === "↩") {
          const box = await frageAbwarten(page, 10);
          if (!box) { offen.push("↩ : aucune boîte `frage()` en 10 s alors que le motif est Pflicht"); continue; }
          const f = await frageBoxAusfuellen(page, MOTIF("retrait d'engagement au covoiturage, immédiatement suivi d'un nouvel engagement"));
          if (!f.ok || !f.valide) { offen.push(`↩ : la boîte de motif ne s'est pas validée (${f.grund || "bouton principal fermé"})`); continue; }
        }
        const r = await fgPictoRelesen(page, haupt.titel, picto, m);
        (lu.paar = lu.paar || []).push({ picto, klick: k, toasts: r.toasts, toast_nach_s: r.toast_nach_s,
          dauer_s: r.dauer_s, neu_geladen: r.neu_geladen, ruhe: r.ruhe, pictos_nachher: r.pictos_nachher, chip_nachher: r.chip_nachher });
        if (r.mauvais) offen.push(`${picto} : l'écran refuse — « ${r.mauvais.text} » (toast ${r.mauvais.typ})`);
        else if (r.ok) gespielt.push(picto === "✓" ? "✓ Ich komme (le ✓ a cédé la place au ↩)" : "↩ Doch nicht mitfahren (le ↩ a cédé la place au ✓)");
        else {
          const wort = `${picto} : ${r.bon ? `le toast « ${r.bon.text} » est venu après ${r.toast_nach_s} s` : `aucun toast de la porte en ${r.toast_nach_s} s`}, `
            + `les écritures ${r.ruhe.ok ? "sont retombées à zéro" : "n'étaient PAS retombées"}, et après ${r.dauer_s} s${r.neu_geladen ? " et un rechargement" : ""} l'écran ne relit pas le changement ; pictogrammes = ${r.karte ? pictosWort(r.karte.pictos) : "carte disparue"}`;
          offen.push(wort);
          if (r.bon || r.ruhe.ok) paarWiderspruch = paarWiderspruch || wort;
        }
        await zumProfil(page);
      }
      // LA PAIRE S EST-ELLE REFERMEE ? (meme regle qu avant : un monde laisse
      // deplace ne rend pas PASS.)
      if (lu.paar && lu.paar.length) {
        await zumProfil(page);
        let jetzt = (await fgKarten(page)).find((x) => x.titel === haupt.titel) || null;
        const heimkehr = { pictos_vorher: haupt.pictos, pictos_jetzt: jetzt ? jetzt.pictos : null, nachgespielt: null };
        if (jetzt && jetzt.pictos.join(" ") !== pictosVorher) {
          const wiederPicto = ["✓", "↩"].find((p) => jetzt.pictos.includes(p) && !haupt.pictos.includes(p)) || null;
          heimkehr.nachgespielt = wiederPicto;
          if (wiederPicto) {
            const mw = await toastWache(page);
            const kw = await fgKlick(page, jetzt.i, wiederPicto);
            heimkehr.klick = kw;
            if (kw.ok && wiederPicto === "↩") {
              const box = await frageAbwarten(page, 10);
              if (box) heimkehr.motif = await frageBoxAusfuellen(page, MOTIF("remise en état de l'engagement au covoiturage après un pas de recette resté à mi-chemin"));
            }
            const r = await fgPictoRelesen(page, haupt.titel, wiederPicto, mw);
            jetzt = r.karte || jetzt;
            heimkehr.pictos_jetzt = jetzt ? jetzt.pictos : null;
          }
          heimkehr.zurueck = !!(jetzt && jetzt.pictos.join(" ") === pictosVorher);
        } else heimkehr.zurueck = !!jetzt;
        lu.paar_heimkehr = heimkehr;
        if (!heimkehr.zurueck) {
          lu.paar_nicht_zurueck = `l'engagement au covoiturage n'est PAS revenu à son état de départ sur « ${haupt.titel} » : pictogrammes « ${pictosVorher || "aucun"} » au départ, « ${(heimkehr.pictos_jetzt || []).join(" ") || "carte disparue"} » maintenant`;
          offen.push(lu.paar_nicht_zurueck);
        }
      }
    }

    // ── ③ ⚠ Problem melden : SEULEMENT sur un rebut (il laisse un cas ouvert) ──
    if (!lu.rebut) {
      offen.push(`⚠ Problem melden : NON POSÉ sur « ${haupt.titel} », qui n'est pas un rebut : le cas resterait ouvert (aucune porte du salarié ne le ferme)`);
    } else {
      await zumProfil(page);
      const m = await toastWache(page);
      const aktuell = (await fgKarten(page)).find((x) => x.titel === haupt.titel) || null;
      if (!aktuell) offen.push("⚠ Problem melden : la carte de rebut a disparu de l'écran");
      else {
        const k = await fgKlick(page, aktuell.i, "⚠");
        if (!k.ok) offen.push(`⚠ Problem melden : ${k.grund}`);
        else {
          const box = await frageAbwarten(page, 10);
          if (!box) offen.push("⚠ Problem melden : aucune boîte `frage()` en 10 s (motif Pflicht)");
          else {
            const f = await frageBoxAusfuellen(page, MOTIF("signalement sur la Fahrgemeinschaft de rebut de la recette"));
            if (!f.ok || !f.valide) offen.push(`⚠ Problem melden : la boîte de motif ne s'est pas validée (${f.grund || "bouton principal fermé"})`);
            else {
              const a = await toastAbwarten(page, m, 60, toastAntwort);
              lu.problem_toasts = a.toasts; lu.problem_toast_nach_s = a.nach_s;
              const bon = toastErfolg(a.toasts), mauvais = toastFehler(a.toasts);
              if (bon) gespielt.push("⚠ Problem melden (toast ✓ nommant les destinataires)");
              else if (mauvais) offen.push(`⚠ Problem melden : l'écran refuse — « ${mauvais.text} »`);
              else offen.push(`⚠ Problem melden : aucun toast de la porte en ${a.nach_s} s après le motif validé`);
            }
          }
        }
      }
    }

    // ── ④ ✗ Kann nicht mitfahren : SEULEMENT sur le rebut, et en dernier ──
    {
      await zumProfil(page);
      karten = await fgKarten(page);
      const ziel = karten.find((k) => k.titel === haupt.titel) || null;
      lu.absage_kandidat = ziel ? { titel: ziel.titel, pictos: ziel.pictos, rebut: rebut(ziel) } : null;
      if (!ziel) offen.push("✗ Kann nicht mitfahren : la carte a disparu de l'écran");
      else if (!ziel.pictos.includes("✗")) offen.push("✗ Kann nicht mitfahren : la carte ne porte pas ce bouton ; il n'existe que pour un PASSAGER (`!binFahrer`) : jouer sous le passager de l'équipage (--spieler m02)");
      else if (!rebut(ziel)) offen.push(`✗ Kann nicht mitfahren : PORTE NON ÉPROUVÉE sur « ${ziel.titel} », qui ne porte pas la marque de rebut « ${FG_AUSSCHUSS_MARKE} » (titre ni Treffpunkt) : AUCUN CLIC`);
      else {
        const vorherPictos = (ziel.pictos || []).join(" ");
        const vorherRot = rot(ziel);
        const m = await toastWache(page);
        const k = await fgKlick(page, ziel.i, "✗");
        if (!k.ok) offen.push(`✗ Kann nicht mitfahren : ${k.grund}`);
        else {
          const box = await frageAbwarten(page, 10);
          if (!box) offen.push("✗ Kann nicht mitfahren : aucune boîte `frage()` en 10 s (motif Pflicht)");
          else {
            const f = await frageBoxAusfuellen(page, MOTIF("désistement de passager sur la Fahrgemeinschaft de rebut de la recette"));
            if (!f.ok || !f.valide) offen.push(`✗ Kann nicht mitfahren : la boîte de motif ne s'est pas validée (${f.grund || "bouton principal fermé"})`);
            else {
              const t = await toastSeit(page, m, 25);
              const r = await fgAbwarten(page, ziel.titel,
                (x) => (!vorherRot && rot(x)) || (x.pictos || []).join(" ") !== vorherPictos, 45);
              lu.absage = { karte: ziel.titel, pictos_vorher: ziel.pictos, chip_vorher: ziel.chip,
                pictos_nachher: r.karte ? r.karte.pictos : null, chip_nachher: r.karte ? r.karte.chip : null,
                toasts: t, dauer_s: r.dauer_s, neu_geladen: r.neu };
              const bon = toastErfolg(t), mauvais = toastFehler(t);
              if (bon && r.ok) gespielt.push("✗ Kann nicht mitfahren (toast ✓ ET un fait CHANGÉ à l'écran : statut « Problem » et/ou ✓/↩ retirés ; §13 : la Schicht ne bouge pas)");
              else if (mauvais) offen.push(`✗ Kann nicht mitfahren : l'écran refuse — « ${mauvais.text} »`);
              else if (bon) offen.push(`✗ Kann nicht mitfahren : le toast « ✓ » est venu, mais la carte ne rend AUCUN changement mesurable en ${r.dauer_s} s`);
              else offen.push(`✗ Kann nicht mitfahren : aucun toast « ✓ » et aucun changement de la carte en ${r.dauer_s} s`);
            }
          }
        }
      }
    }

    lu.gespielt = gespielt;
    lu.nicht_gespielt = offen;
    const hat = (p) => gespielt.some((x) => x.startsWith(p));
    const alle = hat("✓") && hat("↩") && hat("⚠") && hat("✗");
    if (lu.paar_nicht_zurueck && !fenster) return { statut: "FAIL", lu, grund: lu.paar_nicht_zurueck };
    if (paarWiderspruch) return { statut: "FAIL", lu, grund: `la paire ✓/↩ a été posée et l'écran ne l'a pas relue : ${paarWiderspruch}` };
    if (!alle) {
      return { statut: "BLOCKED", lu,
        grund: `${gespielt.length} porte(s) sur quatre posée(s) et relue(s) sur « ${haupt.titel} » ; la fonction exige les quatre : ${offen.join(" ; ")}` };
    }
    if (fenster) {
      // PREMIER TEMPS : le carnet, lie a la photo A de cette sequence.
      standSchreiben({ schluss_ma_fg: { photo_sha: fenster.photo_sha, karte: haupt.titel, gespielt_am: new Date().toISOString(),
        pictos_vorher: haupt.pictos, chip_vorher: haupt.chip, gespielt: gespielt.map((x) => [...x][0]) } });
      standSchritt({ anker: "mitarbeiter-fahrgemeinschaft", phase: "spielen" });
      return { statut: "BLOCKED", lu,
        grund: "SEQUENCE FINALE, PREMIER TEMPS JOUE ET RELU : ✓, ↩, ⚠ et ✗ posés et relus sur la Fahrgemeinschaft de rebut de l'équipage BE-EL2. "
          + "Le verdict attend le second temps (JOSAN_V10_SCHLUSSSEQUENZ=nachlesen) : la restauration de A doit reprendre le désistement, le cas ⚠ et le statut « Problem »" };
    }
    return { statut: "PASS", lu };
  },

  // ----------------------------------------------------------
  //  S21 · Cloche › Bestätigen/Ablehnen directement depuis la notification
  //
  //  Fiche : « Bouton direct sur la notification → onEntscheidung() résout la
  //  Schicht ciblée par ziel → même porte bestaetigungRepository.antwort() que
  //  le Plan. » « Avant : Schicht déjà passée → refus « nachträglich bestätigt
  //  nur die Einsatzleitung ». »
  //
  //  UN SIGNE SANS UN MOT POUR RECONNAÎTRE LA BONNE NOTIFICATION : seules
  //  `schicht_zuweisung` et `schicht_aenderung` portent À LA FOIS un bouton
  //  `.nc-akt-bestaetigen`, un bouton `.nc-akt-ablehnen` ET le champ
  //  `input.nc-grund` (logic.js#AKTIONEN_REGISTRY, NotificationCenter.jsx
  //  l.248-258). Les accusés génériques (« Zur Kenntnis », §5 d'une notif
  //  kritisch) n'ont que le premier : les confondre écrirait un accusé de
  //  lecture et l'appellerait « Schicht bestätigt ».
  //
  //  ET UN MUR DE CALENDRIER : `aktionenFuer` RETIRE bestaetigen/ablehnen dès
  //  que le jour de la Schicht est révolu (logic.js#schichtVergangen). Au
  //  07.10, seules les Schichten du 07.10 ou après gardent leurs boutons. Si
  //  aucune notification ne porte les trois marques, on ne clique RIEN : on
  //  rend BLOCKED en disant exactement ce que la cloche portait.
  //
  //  « ERLEDIGT » N'EST PAS UN CRITÈRE D'ÉLIGIBILITÉ, ET L'AVOIR CRU ÉCARTAIT
  //  EXACTEMENT LE CAS DE LA FICHE. La classe vient de `istOffen(n)`
  //  (NotificationCenter.jsx l.196 ; logic.js l.216-222) : pour la priorité
  //  `wichtig` — celle de `schicht_zuweisung` (repository.js l.117) — elle ne
  //  dit QUE `!n.gelesen_am`. Or `aktionenFuer` ne retire ✓/✕ que sur
  //  `schichtVergangen`, jamais sur la lecture. Une Zuweisung LUE mais NON
  //  CONFIRMÉE, pour une Schicht du 07.10 ou après, porte donc à la fois ses
  //  trois marques ET la classe `erledigt` — après quatorze jours de
  //  campagne, c'est le cas le plus probable de tous. La sauter en accusant
  //  le mur de calendrier, c'était nommer une cause jamais mesurée. On mesure
  //  donc `erledigt` AVANT et APRÈS, et on préfère seulement, à marques
  //  égales, une ligne encore ouverte : sa bascule est une preuve de plus.
  //
  //  LA PREUVE EST LE TOAST, ET PAS LA BASCULE SEULE. `onEntscheidung`
  //  (App.jsx l.13528-13581) n'émet « ✓ Schicht bestätigt » qu'APRÈS
  //  `bestaetigungRepository.antwort()`. Mais quand la notification ne porte
  //  pas de Schicht précise (`ziel.block == null || ziel.tag == null` — le cas
  //  des seeds, App.jsx l.13540), elle rend `true` SANS rien écrire et sans
  //  toast, et la cloche pose quand même son accusé : la ligne passe
  //  `erledigt`. Compter cela pour un PASS, ce serait écrire un accusé de
  //  lecture et l'appeler « Schicht bestätigt » — précisément ce que ce geste
  //  s'interdit. Le toast « ✓ » est donc exigé ; la bascule ne fait que
  //  l'accompagner.
  //
  //  ET LA LIGNE SE RETROUVE PAR SON RANG, PAS PAR SON LIBELLÉ. `.nc-t` rend
  //  `{tt(n.titel)}` : deux Zuweisungen portent très souvent le même titre
  //  traduit, et chercher par le texte relisait la PREMIÈRE, pas la nôtre.
  // ----------------------------------------------------------
  "mitarbeiter-cloche": async (page) => {
    await zumProfil(page);
    const auf = await glockeOeffnen(page);
    if (!auf.ok) return { statut: "BLOCKED", lu: auf, grund: auf.grund };
    await warten(1800);
    let g = await glockeLesen(page);
    if (!g.offen) {
      await glockeOeffnen(page); await warten(2000); g = await glockeLesen(page);
    }
    if (!g.offen) return { statut: "BLOCKED", lu: { badge: auf.badge, g }, grund: "le panneau `.nbell-panel` ne s'est pas ouvert après deux clics sur `button.nbell`" };

    //  LE PANNEAU SE DÉPLIE AVANT DE SE LIRE. Le second tour comptait 15
    //  lignes sous un badge à 47 : la section « Zu erledigen » était rendue
    //  en groupes repliés, sans un `.nc-item` dans le DOM, et la recette a
    //  conclu « aucune notification de Schicht » sur la seule section
    //  « Infos ». Période « Alle », « einzeln zeigen », en-têtes ouverts —
    //  puis on relit (voir `glockeEntfalten`).
    const vorDemEntfalten = { anzahl: g.anzahl, gruppen: g.gruppen, gruppen_zu: g.gruppen_zu, zu_erledigen: g.zu_erledigen, periode: g.periode };
    const entfaltet = await glockeEntfalten(page);
    g = await glockeLesen(page);
    if (!g.offen) return { statut: "BLOCKED", lu: { badge: auf.badge, vorDemEntfalten, entfaltet }, grund: "le panneau `.nbell-panel` s'est refermé pendant le dépliage des groupes" };

    //  LES TROIS MARQUES, ET RIEN D'AUTRE : elles suffisent à distinguer une
    //  Schicht d'un accusé générique (seuls `schicht_zuweisung` et
    //  `schicht_aenderung` portent un `ablehnen` au registre, logic.js
    //  l.264-273). `erledigt` ne filtre plus rien — il se mesure.
    const schicht = (g.items || []).filter((it) => it.bestaetigen && it.ablehnen && it.grundfeld);
    const lu = { badge: auf.badge, anzahl: g.anzahl, leer: g.leer,
      vor_dem_entfalten: vorDemEntfalten, entfaltet,
      zu_erledigen: g.zu_erledigen, gruppen: g.gruppen, gruppen_zu: g.gruppen_zu, periode: g.periode,
      items: (g.items || []).map((it) => ({ titel: it.titel, erledigt: it.erledigt, vergangen: it.vergangen,
        bestaetigen: it.bestaetigen, ablehnen: it.ablehnen, grundfeld: it.grundfeld, in_gruppe: it.in_gruppe })) };

    if (!schicht.length) {
      const nurAck = (g.items || []).filter((it) => it.bestaetigen && !it.ablehnen);
      //  Le dépliage a-t-il vraiment tout montré ? S'il reste un groupe replié,
      //  on ne peut pas dire « aucune » : on dit ce qui reste caché.
      const rest = entfaltet.ok ? "" : ` DÉPLIAGE INCOMPLET : ${entfaltet.grund || "?"} — une Zuweisung peut encore y vivre, cette lecture ne vaut pas « aucune ».`;
      return { statut: "BLOCKED", lu,
        grund: `aucune notification de Schicht ne porte le couple ✓/✕ au 07.10 10:00 (ni ouverte, ni déjà lue), après dépliage du panneau : période « ${g.periode || "?"} », ${g.gruppen} groupe(s) dont ${g.gruppen_zu} replié(s), « Zu erledigen » = ${g.zu_erledigen || "0"}, ${g.anzahl} ligne(s) lues (${vorDemEntfalten.anzahl} avant le dépliage, badge ${auf.badge}).${rest} `
          + `Parmi elles, ${(g.items || []).filter((x) => x.vergangen).length} marquée(s) « Schicht liegt in der Vergangenheit » et ${nurAck.length} portant un simple accusé (« Zur Kenntnis », sans ✕ ni champ de motif) : `
          + `logic.js#aktionenFuer retire les gestes bestaetigen/ablehnen dès que le jour de la Schicht est révolu (schichtVergangen, l.332-341 et l.358-359). `
          + `Pour jouer l'acte il faut une notification schicht_zuweisung ou schicht_aenderung adressée à ce salarié pour une Schicht du 07.10 ou après — elle naît d'une affectation posée par l'Einsatzleitung dans le Wochenplan, un objet de la campagne que ce compte ne peut pas fabriquer. `
          + `Aucun clic n'a été posé : accuser une notification générique aurait écrit un accusé de lecture et l'aurait appelé « Schicht bestätigt »` };
    }

    //  À marques égales, on prend d'abord une ligne encore ouverte : sa
    //  bascule « erledigt » fera une mesure de plus. Sinon on joue quand même
    //  une ligne déjà lue — le geste est là, à l'écran, et la fiche le décrit.
    const cible = schicht.find((it) => !it.erledigt) || schicht[0];
    const erledigtVorher = !!cible.erledigt;
    const m = await toastWache(page);
    const k = await glockeKlick(page, cible.i, "bestaetigen");
    if (!k.ok) return { statut: "BLOCKED", lu: { ...lu, ziel: cible, klick: k }, grund: `le bouton « ✓ » de la notification « ${cible.titel} » n'est pas actionnable : ${k.grund}` };
    const toasts = await toastSeit(page, m, 30);
    await warten(1500);

    //  L'EFFET, jamais le clic : la ligne passe « erledigt » (bestaetigt_am
    //  posé, NotificationCenter.jsx l.196) et un toast « ✓ » est émis par
    //  onEntscheidung (App.jsx l.13547).
    let nach = await glockeLesen(page);
    if (!nach.offen) {
      //  Un panneau rouvert est un NotificationCenter remonté : période et
      //  regroupement reviennent à leur défaut. On redéplie avant de relire,
      //  sinon la ligne se cherche par son rang dans une autre liste.
      await glockeOeffnen(page); await warten(1500);
      lu.wieder_entfaltet = await glockeEntfalten(page);
      nach = await glockeLesen(page);
    }
    //  ON RETROUVE LA LIGNE PAR SON RANG. Le titre est traduit et rarement
    //  unique : `find(x => x.titel === cible.titel)` relisait la première
    //  ligne de ce libellé, pas forcément la nôtre — faux vert si elle était
    //  déjà erledigt, faux rouge si la bonne avait bien basculé. On ne
    //  retombe sur le titre que si le panneau a changé de longueur.
    const sameLaenge = (nach.items || []).length === (g.items || []).length;
    const parRang = sameLaenge ? (nach.items || [])[cible.i] : null;
    const zeile = (parRang && parRang.titel === cible.titel)
      ? parRang
      : ((nach.items || []).find((x) => x.titel === cible.titel) || null);
    const bon = toastErfolg(toasts), mauvais = toastFehler(toasts);
    lu.ziel = cible; lu.klick = k; lu.toasts = toasts;
    lu.erledigt_vorher = erledigtVorher;
    lu.zeile_nachher = zeile;
    lu.zeile_wiedergefunden = (parRang && parRang.titel === cible.titel) ? "par son rang" : (zeile ? "par son titre (le panneau a changé de longueur)" : "introuvable");

    if (mauvais) {
      return { statut: "BLOCKED", lu,
        grund: `la cloche a refusé la décision et l'a dit : « ${mauvais.text} » (toast ${mauvais.typ}). C'est exactement la garde que la fiche nomme (selbstAntwortErlaubt, App.jsx l.13520-13522, ou « Diese Schicht steht nicht mehr im Plan »). Le refus est juste ; l'acte demande une Schicht encore ouverte` };
    }
    //  LE TOAST « ✓ » EST LA PREUVE. La bascule « erledigt » seule ne l'est
    //  pas : la cloche la pose aussi quand `onEntscheidung` a rendu `true`
    //  sans rien écrire (notification sans Schicht précise).
    lu.umgeschaltet = !!(zeile && zeile.erledigt && !erledigtVorher);
    if (!bon) {
      return { statut: "FAIL", lu,
        grund: `après le clic sur « ✓ », aucun toast « ✓ Schicht bestätigt » en 30 s`
          + (lu.umgeschaltet
            ? ` ; la ligne « ${cible.titel} » est pourtant passée à « erledigt » — c'est l'accusé de la NOTIFICATION, pas une Bestätigung : \`onEntscheidung\` rend \`true\` sans rien écrire quand la notification ne porte pas de Schicht précise (ziel.block/tag absents, App.jsx l.13540)`
            : ` ; la ligne « ${cible.titel} » reste « ${zeile ? zeile.klasse : "introuvable"} » (erledigt avant le clic : ${erledigtVorher})`) };
    }
    return { statut: "PASS", lu };
  },
};

// ============================================================
//  24.09.2026 — LA FREIGABE-PROBE, COTE m01 (decision n°5 : « fais tout pour
//  avoir 100 % », variante SANS PAIE). Deux semoirs SAAT, jamais comptes dans
//  les 469 : be-lauf les joue par `--saat <nom>` sous m01 et les inscrit dans
//  SAAT-BE-mitarbeiter.jsonl.
//
//  « urlaub-samstag » (nach-vorspiel, APRES be-hub, AVANT l accord de la
//  chefin et le profil einsatzleiter) : m01 demande un Urlaub pour le SAMEDI
//  10.10, jour ou le moyeu le pose seul sur le Probekasten BE-EL2. L Anmerkung
//  porte la marque « BE-EL2 Freigabe-Probe » : c est elle, avec le 10.10 et le
//  nom, que gf-2 cherche pour accorder, et rien d autre.
//   · LE FORMULAIRE ACCEPTE UN SAMEDI (lu dans le code) : AntragModal.ok
//     (App.jsx:15406-15453) n exige qu une date presente et bien FORMEE
//     (`abwesenheitDatumFehler`, abwesenheit/logic.js:539-548) ; `submit`
//     (App.jsx:13504-13611) et `abwesenheitTor.erfassen`
//     (abwesenheit/repository.js:92-117) ne jugent que la forme, le
//     chevauchement de MEME type et le doublon. Aucun jour de la semaine
//     n est refuse ; le DatumFeld ne borne rien (components/DatumFeld.jsx).
//   · LE DEPOT SEUL NE CHANGE RIEN : ni jour decompte ni Freigabe tant que
//     personne n accorde (`urlaubGenehmigtWirkung` n est appelee qu a
//     l accord, App.jsx:8433-8434), et accorder un samedi ne decompte rien
//     (`urlaubstage`, verwaltung/logic.js:974-985).
//   · LA PORTE DE RETOUR N EST PAS CHEZ LE SALARIE : son ecran n a ni retrait
//     ni suppression (MaAntraege, App.jsx:15078-15088, la liste seule). Le
//     retour est la decision du bureau — « Ablehnen » tant que la demande est
//     ouverte, « → stornieren » une fois accordee (App.jsx:8554-8602) —, et
//     c est gf-2 qui la mesure avant d accorder (les deux portes de decision
//     sur la ligne prouvent la troisieme, meme `darfEntscheiden`).
//   · IDEMPOTENT : une demande marquee encore vivante (eingereicht,
//     in_pruefung, rueckfrage, genehmigt — la CLASSE de sa pastille
//     `.st-chip`, App.jsx:15087) se relit, rien n est repose. Une demande
//     « storniert » ou « abgelehnt » d une pose precedente n empeche pas une
//     pose neuve : la garde du chevauchement ne compte que les absences en
//     vigueur ou demandees (abwesenheit/logic.js:448-475).
//
//  « urlaub-samstag-quittung » (fin de tour, RETRAIT, apres
//  gf:urlaub-samstag-storno) : m01 relit le retour de son cote — sa demande
//  « storniert » et plus aucune vivante, le samedi de son plan sans la
//  pastille d absence, la cloche « Urlaub storniert » que `urlaubStornieren`
//  lui envoie (verwaltung/repository.js:2336-2341, texte « 2026-10-10 →
//  2026-10-10 — <motif> ») ; puis un rechargement, et la demande relue.
// ============================================================
const FP_MARKE = "BE-EL2 Freigabe-Probe";
const FP_TAG = "2026-10-10";
/** Le quantieme du samedi, tel que `.mday-date b` l ecrit (App.jsx:14454). */
const FP_QUANTIEME = "10";
/** Le debut du nom du Kasten du moyeu (einsatzleiter-2, `titelVon`). */
const FP_KASTEN = "BE-EL2 Probekasten";
/** Les etats d une demande qui TIENNENT la pose (classe de `.st-chip`). */
const FP_LEBEND = ["eingereicht", "in_pruefung", "rueckfrage", "genehmigt"];
const FP_SEK = 240;

/** SES demandes de la Freigabe-Probe : la marque et le 10.10 dans la MEME
 *  ligne ; le statut est la CLASSE de la pastille, jamais son mot traduit. */
const fpMeineLesen = (page) => page.evaluate(({ marke, tag }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const zeilen = [...document.querySelectorAll(".antr-list .antr-item")].map((it) => {
    const t = n(it.innerText);
    const kl = String(((it.querySelector(".st-chip") || {}).className) || "").split(/\s+/).filter((k) => k && k !== "st-chip");
    return { texte: t.slice(0, 260), status: kl[0] || "", unser: t.includes(marke) && t.includes(tag) };
  });
  return { grille: !!document.querySelector(".antr-btns"), alle: zeilen.length, zeilen: zeilen.filter((z) => z.unser) };
}, { marke: FP_MARKE, tag: FP_TAG });

/** Le samedi de SON plan : la colonne dont le quantieme est « 10 » (jamais le
 *  repli sur « aujourd hui »), ses cartes, et la pastille d absence
 *  (`.mday-h .wchip.blue`, App.jsx:14456). `null` tant que le plan n a rendu
 *  aucune colonne. */
const fpPlanSamstag = (page) => page.evaluate(({ q, kasten }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const tage = [...document.querySelectorAll(".mday")];
  if (!tage.length) return null;
  const tag = tage.find((d) => n((d.querySelector(".mday-date b") || {}).textContent).replace(/^0/, "") === q);
  if (!tag) return { tag: false, tage: tage.map((d) => n((d.querySelector(".mday-date b") || {}).textContent)) };
  const karten = [...tag.querySelectorAll(".mcard")].map((k) => ({
    baustelle: n((k.querySelector(".mc-t b") || {}).textContent), uhrzeit: n((k.querySelector(".mc-time") || {}).textContent),
    pille: n((k.querySelector(".bst-pill") || {}).textContent), klasse: String(k.className || "") }));
  return { tag: true, karten, unsere: karten.filter((k) => k.baustelle.startsWith(kasten)),
    abwesend: !!tag.querySelector(".mday-h .wchip.blue") };
}, { q: FP_QUANTIEME, kasten: FP_KASTEN });

/** La file locale d ecritures de `state:antraege` (voir mitarbeiter-2,
 *  `ausstandLesen`) : une entree restee apres que la page a fini d ecrire
 *  dit que le serveur n a pas garde ce que l ecran montre. */
const fpAusstand = (page) => page.evaluate(() => {
  let o;
  try { o = JSON.parse(localStorage.getItem("ausstand:schreiben") || "{}") || {}; } catch { return { lesbar: false, eintraege: [] }; }
  return { lesbar: true, eintraege: Object.entries(o).filter(([k]) => /state:antraege$/.test(k)).map(([k, v]) => ({ key: k, grund: (v && v.grund) || "netz" })) };
}).catch(() => ({ lesbar: false, eintraege: [] }));

/** L onglet voulu, et la PREUVE qu on y est (la grille des Anträge, ou les
 *  colonnes du plan). Quitte d abord un sous-ecran de MaAntraege (« ‹ »). */
async function fpTab(page, idx) {
  await tabbarAbwarten(page, 40);
  await maTabZu(page, idx);
  const fin = Date.now() + 60000;
  for (;;) {
    const etat = await page.evaluate((plan) => {
      if (plan) return { ok: document.querySelectorAll(".mday, .mdays").length > 0 };
      if (document.querySelector(".antr-btns")) return { ok: true };
      const z = [...document.querySelectorAll(".kf-head .linkbtn")].find((b) => String(b.innerText || "").trim().startsWith("‹"));
      if (z && !z.disabled) { z.click(); return { ok: false, zurueck: true }; }
      return { ok: false };
    }, idx === MA_TAB.plan).catch(() => ({ ok: false }));
    if (etat.ok) return { ok: true };
    if (Date.now() > fin) return { ok: false, grund: `l onglet n° ${idx + 1} du tabbar ne rend pas son ecran en 60 s` };
    await warten(600);
  }
}

/** Ses demandes, lues deux fois (une liste vide peut etre une liste pas
 *  encore montee), attendues jusqu a `pruefen` ou `sekunden`. */
async function fpMeineAbwarten(page, pruefen = () => true, sekunden = 20) {
  const t0 = Date.now();
  let r = null;
  for (;;) {
    r = await fpMeineLesen(page).catch(() => null);
    if (r && r.grille && pruefen(r) && Date.now() - t0 > 1200) return { ok: true, lu: r, s: Math.round((Date.now() - t0) / 1000) };
    if (Date.now() - t0 > sekunden * 1000) return { ok: false, lu: r, s: Math.round((Date.now() - t0) / 1000) };
    await warten(800);
  }
}

/** Un rechargement, UN SEUL, apres DEUX releves d ecritures a zero. */
async function fpNeuLaden(page, idx) {
  const ruhe = await schreibungenRuhen(page, FP_SEK);
  if (!ruhe.ok) return { ok: false, ruhe, grund: `la page ecrit encore apres ${FP_SEK} s : on ne recharge pas par-dessus une ecriture` };
  try { await page.reload({ waitUntil: "networkidle2" }); } catch (e) { return { ok: false, ruhe, grund: `rechargement : ${String((e && e.message) || e).slice(0, 120)}` }; }
  const tab = await fpTab(page, idx);
  return tab.ok ? { ok: true, ruhe } : { ok: false, ruhe, grund: tab.grund };
}

/** Les lignes de la cloche qui portent la periode du storno (`.nc-x` rend
 *  `tt(n.text)`, NotificationCenter.jsx:210 ; le texte est
 *  « 2026-10-10 → 2026-10-10 — <motif> », des chiffres ISO). */
const fpGlockeLesen = (page) => page.evaluate((tag) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const panel = document.querySelector(".nbell-panel");
  if (!panel) return { offen: false, treffer: [] };
  const periode = `${tag} → ${tag}`;
  const treffer = [...panel.querySelectorAll(".nc-item")].map((it) => ({
    x: [...it.querySelectorAll(".nc-x")].map((e) => n(e.innerText)).join(" · "),
    klasse: String(it.className || "") })).filter((z) => z.x.includes(periode));
  return { offen: true, anzahl: panel.querySelectorAll(".nc-item").length, treffer: treffer.map((z) => ({ x: z.x.slice(0, 200), klasse: z.klasse })) };
}, FP_TAG);

export const SAAT = {
  "urlaub-samstag": async (page, o, g) => {
    const lu = { marke: FP_MARKE, tag: FP_TAG };
    // ① LA PRECONDITION : le samedi du moyeu dans SON plan (be-hub, avant).
    const p = await fpTab(page, MA_TAB.plan);
    if (!p.ok) return { statut: "BLOCKED", lu, grund: p.grund };
    let plan = null;
    const tp = Date.now();
    for (;;) {
      plan = await fpPlanSamstag(page).catch(() => null);
      if (plan && plan.tag && plan.unsere.length) break;
      if (Date.now() - tp > 60000) break;
      await warten(1000);
    }
    lu.plan_samstag = plan;
    if (!plan || !plan.tag || !plan.unsere.length) {
      return { statut: "BLOCKED", lu,
        grund: `aucune Schicht « ${FP_KASTEN} … » le samedi ${FP_QUANTIEME} dans le plan de ce Mitarbeiter (${plan ? (plan.tag ? `${plan.karten.length} carte(s) ce jour-la` : `jours rendus : ${(plan.tage || []).join(", ")}`) : "plan non rendu"}) — precondition : le semoir SAAT einsatzleiter:be-hub (samedi du Probekasten, m01 seul), joue avant celui-ci` };
    }

    // ② SES DEMANDES : une demande marquee encore vivante se RELIT.
    const a = await fpTab(page, MA_TAB_ANTRAEGE);
    if (!a.ok) return { statut: "BLOCKED", lu, grund: a.grund };
    const vor = await fpMeineAbwarten(page);
    lu.vorher = vor.lu;
    const lebend = ((vor.lu && vor.lu.zeilen) || []).find((z) => FP_LEBEND.includes(z.status)) || null;
    if (lebend) {
      const file = await fpAusstand(page);
      if (!file.lesbar || file.eintraege.length) {
        return { statut: "BLOCKED", lu: { ...lu, ausstand: file },
          grund: "la demande marquee se relit, mais la file locale d ecritures de state:antraege n est pas vide (ou illisible) : ce que l ecran montre peut ne venir que du navigateur" };
      }
      return { statut: "PASS", lu: { ...lu, wiedergelesen: true, zeile: lebend,
        hinweis: "la demande de la Freigabe-Probe d un tour precedent est encore vivante : relue, rien n est repose" } };
    }

    // ③ LA PORTE DE DEPOT, lue avant d etre poussee (une vue empruntee la
    //    desarme, n°303) : `[data-testid=antrag-urlaub]`, App.jsx:15052.
    const tuer = await page.evaluate(() => {
      const b = document.querySelector('.antr-btns [data-testid="antrag-urlaub"]');
      return b ? { da: true, aus: !!b.disabled, titel: String(b.title || "") } : { da: false };
    });
    if (!tuer.da) return { statut: "BLOCKED", lu, grund: "aucune porte 🏖 ([data-testid=antrag-urlaub]) dans .antr-btns" };
    if (tuer.aus) return { statut: "BLOCKED", lu, grund: `la porte 🏖 est DESARMEE${tuer.titel ? ` — « ${tuer.titel} »` : ""} : vue empruntee, le depot n est pas offert a ce lecteur` };
    await page.evaluate(() => { const b = document.querySelector('.antr-btns [data-testid="antrag-urlaub"]'); b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); });
    const t0 = Date.now();
    let modal = false;
    while (!modal && Date.now() - t0 < 15000) {
      modal = await page.evaluate(() => !!document.querySelector(".modal-bg .modal:not(.frage-box)"));
      if (!modal) await warten(400);
    }
    if (!modal) return { statut: "FAIL", lu, grund: "la porte 🏖 a ete cliquee mais la modale AntragModal (.modal-bg .modal, hors boite) ne s est pas ouverte en 15 s" };
    const felder = {
      art: (await waehlen(page, o, ANTRAG_ART_WAHL, 0, { marke: "antrag-art" })).ok,
      von: await modalDatum(page, 0, FP_TAG),
      bis: await modalDatum(page, 1, FP_TAG),
      anmerkung: await modalTextarea(page, 0, `${FP_MARKE} · Samstag ${FP_TAG} · Probe der Einsatz-Freigabe (BE-Lauf, kein Urlaubstag)`),
    };
    lu.felder = felder;
    if (!felder.art) return { statut: "FAIL", lu, grund: "l Art « Urlaub » (1re liste de la modale, rang 0) n a pas pu etre posee" };
    if (!felder.von || !felder.anmerkung) return { statut: "FAIL", lu, grund: `la modale ne prend pas ses champs (Von=${felder.von}, Anmerkung=${felder.anmerkung})` };
    await warten(400);
    const wache = await toastWache(page);
    if (!await modalSenden(page)) return { statut: "FAIL", lu, grund: "le bouton d envoi de la modale (.m-actions button.btn-prim) est absent ou ferme" };

    // ④ L EFFET : la modale se ferme sans refus, puis la ligne « eingereicht ».
    const t1 = Date.now();
    let schluss = null;
    for (;;) {
      const toasts = await page.evaluate((m) => (window.__beToasts || []).slice(m), wache).catch(() => []);
      const err = toasts.find((t) => t.typ === "err");
      const zu = await page.evaluate(() => !document.querySelector(".modal-bg .modal:not(.frage-box)")).catch(() => false);
      if (err) { schluss = { refus: err.text, toasts }; break; }
      if (zu) { schluss = { zu: true, toasts }; break; }
      if (Date.now() - t1 > FP_SEK * 1000) { schluss = { toasts }; break; }
      await warten(500);
    }
    lu.senden = schluss;
    if (schluss.refus) {
      // Le chevauchement nomme sa periode (« 10.10.26 — … », gabarit de
      // `ueberschneidungZeitraum`) : un fait du monde, pas un defaut.
      return { statut: /\d{2}[./]\d{2}[./]\d{2}/.test(schluss.refus) ? "BLOCKED" : "FAIL", lu, grund: `l ecran refuse le depot : « ${schluss.refus} »` };
    }
    if (!schluss.zu) return { statut: "FAIL", lu, grund: `la modale reste ouverte ${FP_SEK} s apres « Senden », sans refus lisible` };
    const neu = await fpMeineAbwarten(page, (r) => r.zeilen.some((z) => z.status === "eingereicht"), FP_SEK);
    lu.nachher = neu.lu;
    if (!neu.ok) return { statut: "FAIL", lu, grund: `la modale s est fermee mais aucune ligne « ${FP_MARKE} » du ${FP_TAG} ne se relit « eingereicht » (classe de .st-chip) en ${neu.s} s` };

    // ⑤ UN rechargement, puis la ligne relue, et la file locale vide.
    const nl = await fpNeuLaden(page, MA_TAB_ANTRAEGE);
    lu.neuladen = nl;
    if (!nl.ok) return { statut: "BLOCKED", lu, grund: nl.grund };
    const wieder = await fpMeineAbwarten(page, (r) => r.zeilen.some((z) => z.status === "eingereicht"), FP_SEK);
    lu.nach_neuladen = wieder.lu;
    if (!wieder.ok) return { statut: "FAIL", lu, grund: "apres le rechargement, la demande de la Freigabe-Probe ne se relit plus « eingereicht »" };
    const file = await fpAusstand(page);
    lu.ausstand = file;
    if (!file.lesbar || file.eintraege.length) {
      return { statut: file.eintraege.some((e) => e.grund === "verweigert" || e.grund === "kollision") ? "FAIL" : "BLOCKED", lu,
        grund: "la demande se relit apres le rechargement, mais la file locale d ecritures de state:antraege n est pas vide : le serveur ne l a pas gardee (src/lib/storage.js : sGet sert la file)" };
    }
    return { statut: "PASS", lu };
  },

  "urlaub-samstag-quittung": async (page) => {
    const lu = { marke: FP_MARKE, tag: FP_TAG };
    // ① SES demandes : « storniert », et plus aucune vivante.
    const a = await fpTab(page, MA_TAB_ANTRAEGE);
    if (!a.ok) return { statut: "BLOCKED", lu, grund: a.grund };
    const r = await fpMeineAbwarten(page, (x) => x.zeilen.some((z) => z.status === "storniert") && !x.zeilen.some((z) => FP_LEBEND.includes(z.status)), FP_SEK);
    lu.antraege = r.lu;
    if (!r.ok) {
      const lebend = ((r.lu && r.lu.zeilen) || []).filter((z) => FP_LEBEND.includes(z.status));
      return { statut: lebend.length ? "BLOCKED" : "FAIL", lu,
        grund: lebend.length
          ? `la demande de la Freigabe-Probe est encore « ${lebend.map((z) => z.status).join(", ")} » : le retrait gf:urlaub-samstag-storno n a pas eu lieu (il se joue avant celui-ci, en fin de tour)`
          : "aucune demande de la Freigabe-Probe ne se relit « storniert »" };
    }
    // ② SON plan : le samedi n est plus absent (la pastille bleue est partie).
    const p = await fpTab(page, MA_TAB.plan);
    const plan = p.ok ? await fpPlanSamstag(page).catch(() => null) : null;
    lu.plan_samstag = plan;
    if (plan && plan.tag && plan.abwesend) return { statut: "FAIL", lu, grund: `le samedi ${FP_QUANTIEME} porte encore la pastille d absence (.mday-h .wchip.blue) alors que la demande est « storniert »` };
    // ③ LA cloche du storno.
    const auf = await glockeOeffnen(page);
    if (!auf.ok) return { statut: "BLOCKED", lu, grund: auf.grund };
    await warten(1500);
    lu.entfaltet = await glockeEntfalten(page);
    const gl = await (async () => {
      const t0 = Date.now();
      for (;;) {
        const x = await fpGlockeLesen(page).catch(() => null);
        if (x && x.treffer.length) return { ok: true, lu: x };
        if (Date.now() - t0 > FP_SEK * 1000) return { ok: false, lu: x };
        if (x && !x.offen) { await glockeOeffnen(page); await warten(1200); await glockeEntfalten(page); }
        await warten(1500);
      }
    })();
    lu.glocke = gl.lu;
    if (!gl.ok) return { statut: "FAIL", lu, grund: `aucune cloche « ${FP_TAG} → ${FP_TAG} » chez ce Mitarbeiter ${FP_SEK} s apres le storno : \`urlaubStornieren\` la lui envoie (verwaltung/repository.js:2336-2341)` };
    // ④ UN rechargement, la demande relue « storniert ».
    const nl = await fpNeuLaden(page, MA_TAB_ANTRAEGE);
    lu.neuladen = nl;
    if (!nl.ok) return { statut: "BLOCKED", lu, grund: nl.grund };
    const w = await fpMeineAbwarten(page, (x) => x.zeilen.some((z) => z.status === "storniert") && !x.zeilen.some((z) => FP_LEBEND.includes(z.status)), FP_SEK);
    lu.nach_neuladen = w.lu;
    if (!w.ok) return { statut: "FAIL", lu, grund: "apres le rechargement, la demande de la Freigabe-Probe ne se relit plus « storniert » seule" };
    return { statut: "PASS", lu };
  },
};
