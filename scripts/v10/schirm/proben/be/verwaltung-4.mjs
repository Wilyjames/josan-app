// ============================================================
//  BLOC BE · verwaltung · lot 4 — 5 fonction(s) du document.
//
//  Chaque cle de GESTE est une ANCRE du document d Abbildung. La fonction
//  joue cette fonction-la a l ecran, RELIT ce qu elle vient de poser, et
//  rend { statut, lu, grund } : PASS seulement quand l ecran redit le fait,
//  FAIL quand il le contredit, BLOCKED quand l ecran n offre pas le geste.
//
//   S89  verwaltung-psa-bestellung-loeschen-retour  PSA & Kleidung › 🗑 entfernen et ↩ wiederherstellen la Bestellung
//   S90  verwaltung-datencenter-pruefen  Datencenter › « Dokument prüfen » — Bearbeitungsstand & Notiz
//   S90  verwaltung-datencenter-anfordern  Datencenter › « 📨 Dokument anfordern » — réclamer la pièce à celui qui l'a
//   S90  verwaltung-bestaetigungen  Bestätigungen › « WER HAT FÜR WEN BESTÄTIGT » — Personalakte, lecture seule
//   S91  verwaltung-unterkunft-vertrag  Unterkunft › contrats & paiements — co-écriture
// ============================================================
//
//  CE QUE CE LOT A DECIDE, ET POURQUOI. (Revu le 17.09.2026, revue BE 2-3 :
//  cinq constats destructifs, deux faux verts, deux faux rouges, quatre
//  fragilites. Ce qui suit dit ce que le code fait MAINTENANT.)
//
//  ① ON NE TOUCHE JAMAIS A UNE PIECE DU MONDE. La campagne VT2609 vit dans ce
//     staging ; une recette a le droit de defaire CE QU ELLE A FABRIQUE, sous
//     une marque qui n appartient qu a elle, et rien d autre. Quand la
//     precondition ne peut pas se fabriquer sans toucher au monde, le geste
//     rend BLOCKED en nommant ce qui manque. Un BLOCKED honnete vaut mieux
//     qu un vert paye par une donnee detruite.
//     · S89 (PSA) cree SA commande, statut « offen », montant 0,00 €, datee
//       du jour que la PAGE voit : sans livraison elle n ecrit ni stock ni
//       Kostenposition. Avant d en creer une, elle cherche celle d un lauf
//       precedent — dans la corbeille d abord, puis dans la liste — et la
//       reprend : un rejeu ne fabrique jamais une seconde commande.
//     · S90 (pruefen) NE JOUE PLUS SUR `dz.zeilen[0]`. `statusSetzen`
//       (src/modules/dateien/repository.js) REMPLACE l enregistrement entier :
//       `bearbeiter` (qui avait pose l etat) et `ts` (quand) sont perdus pour
//       toujours, et aucun geste de l application ne les rend. La piece jouee
//       doit donc porter la marque de la recette dans son NOM. Le Datencenter
//       n offre aucun depot a ce compte (DatencenterView ne rend que 👁, 🔍,
//       ✎ et 🗑) : sans piece marquee, le geste rend BLOCKED, et c est la
//       reponse juste.
//     · S90 (anfordern) ne reclame QUE ce que la fiche dit de reclamer : une
//       piece dont la validite est passee ou proche (`gueltigBis`, lue en
//       JJ.MM.AAAA dans la boite). Reclamer un papier valide enverrait a un
//       homme reel une cloche fausse que rien n efface.
//     · S91 (Unterkunft) ne pose un contrat que la ou elle peut en COPIER un :
//       une maison qui porte deja un contrat actif couvrant le jour. Elle en
//       copie le MONTANT (Miete = le total lu, Nebenkosten et Kaution a 0,
//       donc la meme somme) ET LE TERME (`bis`), et pose une Kuendigungsfrist
//       de 0 jour pour ne fabriquer aucune pastille « ✂ kündbar bis ».
//       Elu ou non par `vertragAktivAm`, il rend donc le meme euro ET la meme
//       fin d engagement que l autorite qu il double.
//
//  ② UN STATUT SE LIT DANS SA PASTILLE, UN ETAT DE PIECE DANS SON `<select>`.
//     Le Bearbeitungsstand du Datencenter n est pas un mot dans une phrase :
//     c est la valeur du `<select>` de la colonne « Stand » (DatencenterView
//     l.334) et la ligne `[data-testid="stand-notiz-<id>"]` juste dessous. Et
//     quand il faut la valeur EXACTE d une note — un texte libre multi-ligne —
//     on la lit dans le champ de la boite (`dialog.notiz`, la `value` brute),
//     jamais dans la ligne : `innerText` normalise ecrase les retours a la
//     ligne et reposerait la note d un collegue MUTILEE.
//     De meme pour le Vertrag : `.wchip.green` / `.wchip.slate` sur la carte,
//     et la classe `.uk-karte-dim` que la clotûre ajoute.
//
//  ③ LA LANGUE DE L ECRAN N EST PAS UNE PRISE. Les comptes de la campagne
//     peuvent rendre une autre langue (Wortlaut n°208). Chaque prise de ce lot
//     est donc soit un `data-testid` (`pruefen-`, `pruef-status`,
//     `pruef-notiz`, `pruef-speichern`, `pruef-anfordern-`, `pruef-gueltig`,
//     `stand-notiz-`, `bestaetigungen-ma`, `bestaetigungen-vertreten`,
//     `psa-bestellung-zurueck-`),
//     soit une CLASSE (`.frage-box`, `.uk-karte`, `.kf-chip`, `.wchip`,
//     `.dz-leiste`), soit un PICTOGRAMME d en-tete de section (`.sec-n` :
//     🛒 pour les Bestellungen, 🗄 pour le Datencenter, ✍ pour les
//     Bestaetigungen, 📄 pour les Vertraege), soit l INDEX d un onglet dont
//     l ordre est fixe dans le composant. Les libelles lus sont portes dans
//     `lu` : ils racontent, ils ne tranchent pas. Un choix dans un `<select>`
//     se fait par la VALEUR quand l ecran la porte, sinon par l EGALITE
//     STRICTE du nom — jamais par inclusion, qui elit un homonyme.
//     Et une ECRITURE se cantonne a sa section : sur l ecran PSA le
//     formulaire d ARTICLE porte les memes prises que celui des Bestellungen
//     et se rend AVANT lui, donc `feldSetzen`/`selectSetzen` recoivent le
//     pictogramme de la section ou ils ont le droit d ecrire.
//
//  ④ CE QUE CE LOT LAISSE AU MONDE, ET CE QU IL REND.
//     · S89 laisse UNE Bestellung « offen » a 0,00 €, nommee VT2609 BE, qui
//       ne devient jamais un cout (seule `psaBestellungLiefern` ecrit une
//       Kostenposition). C est l etat final que la fiche decrit : « la
//       commande revient a l identique ».
//       CE QUE LA RECETTE NE PEUT PAS PROMETTRE : le retour (↩) verifie le
//       mois (`monatsWache` sur la date de la Kostenposition, a defaut sur
//       celle de la commande), et ce compte n a PAS l ecran Monatsabschluss
//       a son menu (`DISPO_ALLOW.verwaltung` ne porte pas « monat ») : la
//       recette ne peut donc pas savoir AVANT le 🗑 si le mois du jour est
//       clos. Si le retour est refuse, sa commande — la sienne, jamais celle
//       du monde — reste dans le Papierkorb, le verdict est BLOCKED et le dit,
//       et le lauf SUIVANT commence par retenter ce retour-la au lieu d en
//       creer une seconde.
//     · S90 (pruefen) ne touche qu une piece portant sa marque, repose l etat
//       ET la note d origine lus dans la boite, RELIT les deux, et rend FAIL
//       si la remise en etat n aboutit pas — jamais PASS.
//     · S90 (anfordern) laisse une cloche chez le Mitarbeiter et une ligne au
//       Verlauf : c est le fait meme de la fonction, il est en ajout seul, et
//       il ne part que sur une piece dont l echeance le justifie.
//       L id de la cloche est deterministe (`unterlage-angefordert:<dokId>`),
//       un rejeu n en fait donc pas deux.
//     · S91 termine son Vertrag aussitot apres l avoir relu : « Beendet » le
//       sort de `vertragAktivAm` ET de `vertragsZeitraum` (unterkunft/logic.js),
//       donc la maison retrouve exactement l autorite d avant. Entre la
//       creation et la clotûre il n existe AUCUN chemin qui rende la main :
//       la clotûre est retentee jusqu a trois fois, et son echec sort en FAIL
//       avec, en tete du rapport, le contrat reste actif. Meme reste actif, il
//       dit le meme euro et le meme terme que le contrat qu il double — c est
//       la raison de la copie, pas une consolation. La regle 13 du module
//       interdit de supprimer un contrat ; celui-ci reste documente.
//     · S90 (bestaetigungen) n ecrit rien du tout : la fiche le dit, l ecran
//       est en lecture seule. Et l absence de vacation confirmee pour les
//       quinze hommes du cahier est une PRECONDITION MANQUANTE (BLOCKED), pas
//       un defaut de l ecran (FAIL) : la fiche ne promet de ligne pour
//       personne.
//
//  ⑤ CE QUE CE COMPTE NE PEUT PAS RELIRE, ET QU ON N INVENTE PAS.
//     `DISPO_ALLOW.verwaltung` (src/lib/roles.js) ne porte NI `verlauf`, NI
//     `monat`, NI les ecrans du Mitarbeiter : la trace n°158 et la cloche
//     « ma:<maId> » de « Dokument anfordern » existent, mais aucune porte de
//     cette session ne les montre. La preuve d ecran de cette fonction est
//     donc celle que l ecran offre vraiment : le toast de la boite (qui
//     distingue « envoye » d un refus silencieux de la porte,
//     DokumentPruefDialog l.86-88) ET la note que le dialogue REMET dans son
//     champ apres un envoi reussi — cette ligne-la n est atteinte que si la
//     porte a rendu une Meldung. Ce qui reste hors de portee est nomme dans
//     `lu.nicht_lesbar`.
//
//  ⑥ UN REFUS SE LIT QUAND IL EST A L ECRAN. Un toast part a la seconde qui
//     suit le clic et disparait bien avant la fin d une attente de 45 s :
//     le chercher APRES, c est ne jamais le voir, et rendre FAIL (« l ecran ne
//     redit rien ») la ou la verite est BLOCKED (« la porte a refuse »).
//     `faktOderRefus` releve donc les toasts A CHAQUE TOUR, en meme temps
//     qu il cherche le fait, et sort des que l un des deux parait.
// ============================================================
import { warten, schreibungenAbwarten, maName, eur, hatBetrag, zahl, DATENSATZ } from "../_vt2609-kampagne.mjs";
import { naviZu } from "../_a9-navi.mjs";
import { sektionsTitel, knoepfe, schirmText, aufFaktWarten, frageLesen } from "../rz-frei-f1-gemeinsam.mjs";

// ============================================================
//  LES OUTILS DE CE LOT — rien ici n est propre a un seul ecran.
// ============================================================

const N = (s) => String(s || "").replace(/\s+/g, " ").trim();

/** Le mot de passage des motifs et des noms de ce lot : le Verlauf du staging
 *  doit se relire sans deviner qui a ecrit quoi. */
const MARKE = "VT2609 BE verwaltung";
const MOTIF = (quoi) => `${MARKE} — ${quoi}`;

/** Les toasts affiches (App.jsx : `data-testid="toast"`, `data-typ`). */
const toasts = (page) => page.evaluate(() => [...document.querySelectorAll('[data-testid="toast"]')]
  .map((t) => ({ text: String(t.innerText || "").replace(/\s+/g, " ").trim(), typ: t.getAttribute("data-typ") || "" })));

/** Attend un toast QUE L ON N AVAIT PAS ENCORE VU. Le toast ne remplace jamais
 *  la relecture de la ligne ; il NOMME en revanche un refus (`typ: "err"` ou
 *  `"warn"`) que la ligne, elle, tairait. */
async function neuerToast(page, vorher, sekunden = 25) {
  const deja = new Set((vorher || []).map((t) => t.text));
  const r = await aufFaktWarten(page, async (p) => {
    const jetzt = await toasts(p);
    const neu = jetzt.filter((t) => !deja.has(t.text));
    return neu.length ? neu : null;
  }, sekunden, 400);
  return r.ok ? r.wert : [];
}

/**
 * ⑥ LE FAIT OU LE REFUS, CELUI QUI PARAIT LE PREMIER.
 *
 * `aufFaktWarten` ne rend la main qu au bout de son delai ; un toast d erreur,
 * lui, vit quelques secondes. Chercher le toast APRES l attente, c est ne
 * jamais le voir : le refus de la porte sortait alors en FAIL (« l ecran ne
 * redit rien ») au lieu de BLOCKED (« la porte a refuse »).
 *
 * Ici les deux sont releves dans le MEME tour : d abord le fait attendu
 * (une ecriture qui a reussi ne doit pas etre enterree par un toast voisin),
 * puis les toasts nouveaux. Rend { ok, wert, refus, toasts, sekunden }.
 */
async function faktOderRefus(page, vorher, lire, sekunden = 45, pas = 1000) {
  const deja = new Set((vorher || []).map((t) => t.text));
  const gesehen = [];
  const t0 = Date.now();
  const s = () => Math.round((Date.now() - t0) / 100) / 10;
  for (;;) {
    let w = null;
    try { w = await lire(page); } catch { w = null; }
    if (w) return { ok: true, wert: w, refus: [], toasts: gesehen, sekunden: s() };
    let jetzt = [];
    try { jetzt = await toasts(page); } catch { jetzt = []; }
    for (const t of jetzt) { if (!deja.has(t.text)) { deja.add(t.text); gesehen.push(t); } }
    const refus = gesehen.filter((t) => t.typ === "err" || t.typ === "warn");
    if (refus.length) return { ok: false, wert: null, refus, toasts: gesehen, sekunden: s() };
    if (Date.now() - t0 > sekunden * 1000) return { ok: false, wert: null, refus: [], toasts: gesehen, sekunden };
    await warten(pas);
  }
}

/** La phrase d un refus, telle que l ecran l a dite. */
const refusText = (r) => (r && r.refus ? r.refus : []).map((t) => `${t.typ}: ${t.text}`).join(" · ");

/** La fenetre de la fiche : « abgelaufen (ou proche de l etre) ». */
const ABLAUF_FENSTER_TAGE = 30;

/**
 * L echeance d une piece, telle que la BOITE l ecrit : JJ.MM.AAAA, parce que
 * `berlinDatum` est la seule autorite de format de la maison (S48). La
 * comparer comme une chaine ISO donnerait n importe quoi — on la ramene donc
 * en jours. Une piece sans date (« ohne Ablaufdatum ») n est jamais faellig :
 * elle ne se perime pas, et la reclamer serait dire a un homme une chose
 * fausse.
 * Rend { faellig, tage, iso } — `tage` negatif quand c est deja fini.
 */
function ablaufLage(text, heuteIso) {
  const m = String(text || "").match(/(\d{2})\.(\d{2})\.(\d{4})/);
  if (!m) return { faellig: false, tage: null, iso: null };
  const iso = `${m[3]}-${m[2]}-${m[1]}`;
  const a = new Date(`${iso}T00:00:00`).getTime();
  const b = new Date(`${String(heuteIso)}T00:00:00`).getTime();
  if (!isFinite(a) || !isFinite(b)) return { faellig: false, tage: null, iso };
  const tage = Math.round((a - b) / 86400000);
  return { faellig: tage <= ABLAUF_FENSTER_TAGE, tage, iso };
}

/** La boite `frage()` de la maison est-elle ouverte ? */
const frageDa = (page) => page.evaluate(() => !!document.querySelector(".frage-box"));

/** Referme une boite `frage()` restee ouverte, SANS rien valider : une boite
 *  ouverte bloque le geste suivant, et l annulation n ecrit rien. */
async function frageAbbrechen(page) {
  if (!(await frageDa(page))) return false;
  await page.evaluate(() => {
    const b = document.querySelector(".frage-box .m-actions button.btn-ghost")
      || document.querySelector(".frage-box .m-x");
    if (b) b.click();
  });
  await aufFaktWarten(page, async (p) => !(await frageDa(p)), 8, 300);
  return true;
}

/**
 * Repond OUI a la boite `frage()` ouverte (ou qui s ouvre), en posant le
 * motif quand la boite en demande un. Rend { ok, frage, geschlossen, grund } —
 * `frage` porte ce que la boite DISAIT, pour qu un refus nomme l ecran lu.
 *
 * On mesure l EFFET du oui : la boite se referme. Une boite restee ouverte
 * veut dire que rien n est parti (REZEPTE, 10e faux vert).
 */
async function frageJa(page, { eingabe = null, sekunden = 15 } = {}) {
  const da = await aufFaktWarten(page, frageDa, sekunden, 300);
  if (!da.ok) return { ok: false, grund: `aucune boite frage() ne s est ouverte en ${sekunden} s` };
  const box = await frageLesen(page);
  if (eingabe != null && eingabe !== "") {
    const pose = await page.evaluate((v) => {
      const els = [...document.querySelectorAll(".frage-box .frage-voll")];
      const el = els[els.length - 1];
      if (!el) return false;
      const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
      el.focus(); setter.call(el, String(v));
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    }, eingabe);
    if (!pose) return { ok: false, frage: box, grund: "la boite n offre aucun champ .frage-voll pour le motif" };
    await warten(300);
  }
  const clic = await page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const b = document.querySelector(".frage-box .m-actions button.btn-prim");
    if (!b) return { ok: false, grund: "la boite n a pas de bouton de validation (.m-actions .btn-prim)" };
    const lbl = n(b.innerText);
    if (b.disabled || b.getAttribute("aria-disabled") === "true")
      return { ok: false, grund: `le bouton « ${lbl} » reste ferme : ${b.title || "sans motif affiche"}` };
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
    return { ok: true, label: lbl };
  });
  if (!clic.ok) return { ok: false, frage: box, grund: clic.grund };
  const zu = await aufFaktWarten(page, async (p) => !(await frageDa(p)), 20, 300);
  return { ok: true, frage: box, bestaetigt: clic.label, geschlossen: !!zu.ok };
}

/** Atteindre un ecran par le menu lateral. Le verdict de `naviZu` compare des
 *  LIBELLES ; sous une autre langue ce verdict se trompe alors que le clic a
 *  reussi. On relit donc l entree active par son `data-view`, qu aucune langue
 *  ne traduit (App.jsx l.3072). `vue` sert aussi a departager les deux entrees
 *  homonymes « Bestätigungen » (unbest sous KOMMUNIKATION, bestaetigungen sous
 *  PERSONAL & KOSTEN) : sans elle, le clic tombe sur la premiere. */
async function zuAnsicht(page, o, gruppe, eintrag, vue) {
  const r = await naviZu(page, o, gruppe, eintrag, { vue });
  const aktiv = await page.evaluate(() => {
    const b = document.querySelector(".side-grp-items button.on");
    return b ? { vue: b.getAttribute("data-view"), text: String(b.innerText || "").replace(/\s+/g, " ").trim() } : null;
  });
  if (r.ok || (aktiv && aktiv.vue === vue)) { await warten(1200); return { ok: true, aktiv, wie: r.ok ? "libelle" : "data-view" }; }
  return { ok: false, aktiv, grund: r.grund || `ecran « ${eintrag} » (${vue}) non atteint` };
}

/** Le jour courant TEL QUE LA PAGE LE VOIT. Le lanceur remplace `window.Date`
 *  quand il recoit une horloge de lauf (`--uhr` / `JOSAN_V10_UHR`,
 *  schirm.mjs) ; sans horloge, c est le jour REEL. Dans les deux cas c est la
 *  meme date que l application elle-meme ecrira dans la saisie — donc la
 *  bonne a poser, et une date ecrite en dur ici mentirait. Ce qu elle ne dit
 *  PAS : si le mois de ce jour est ouvert ou clos (voir ④). */
const heuteAmSchirm = (page) => page.evaluate(() => {
  const d = new Date(); const p = (x) => String(x).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
});

/** Pose la valeur d un champ (input/textarea) avec les evenements que React
 *  attend. `wo` est un selecteur de CONTENEUR, `was` un selecteur de champ,
 *  `nth` l index parmi les champs visibles de ce conteneur.
 *
 *  `sek` est le PICTOGRAMME de la section dans laquelle l ecriture a le droit
 *  de tomber (③). Sur l ecran PSA & Kleidung le formulaire d ARTICLE porte
 *  exactement les memes prises que celui des Bestellungen et se rend AVANT
 *  lui : sans cette racine, `document.querySelector` elit l article et la
 *  recette ecrirait dans le stock du monde. */
const feldSetzen = (page, wo, was, nth, wert, sek = null) => page.evaluate(({ wo, was, nth, wert, sek }) => {
  const nn = (s) => String(s || "").replace(/\s+/g, " ").trim();
  let wurzel = document;
  if (sek) {
    wurzel = [...document.querySelectorAll(".sec")].find((s) => {
      const ic = s.querySelector(".sec-h > .sec-n");
      return ic && nn(ic.innerText) === sek;
    }) || null;
    if (!wurzel) return { ok: false, grund: `aucune section dont l en-tete porte « ${sek} »` };
  }
  const c = wurzel.querySelector(wo);
  if (!c) return { ok: false, grund: `conteneur « ${wo} » absent${sek ? ` dans la section « ${sek} »` : ""}` };
  const els = [...c.querySelectorAll(was)].filter((e) => e.getBoundingClientRect().height > 0);
  const el = els[nth];
  if (!el) return { ok: false, grund: `champ « ${was} » #${nth} absent (${els.length} vu(s)) dans « ${wo} »` };
  const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
  el.scrollIntoView({ block: "center", behavior: "instant" }); el.focus();
  setter.call(el, String(wert));
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true, gelesen: el.value };
}, { wo, was, nth, wert, sek });

/** Pose la valeur d un `<select>` par la VALEUR d une option, ou a defaut par
 *  le TEXTE d une option. Rend les options lues : un refus doit dire ce que
 *  l ecran offrait.
 *
 *  `wo` est un CONTENEUR et `nth` l index du select en son sein ; quand la
 *  maison donne au champ son propre `data-testid`, on vise ce champ-la
 *  directement (`wo` = le selecteur du select, `nth` = null) — c est toujours
 *  la prise la plus sure.
 *
 *  `genau` INTERDIT le repli par inclusion. Deux noms dont l un contient
 *  l autre font sinon choisir le mauvais — et un verdict qui nomme alors
 *  quelqu un d autre ment deux fois. `sek` cantonne la recherche a une
 *  section, comme pour `feldSetzen`. */
const selectSetzen = (page, wo, nth, { wert = null, text = null, genau = false, sek = null } = {}) => page.evaluate(({ wo, nth, wert, text, genau, sek }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim().toLowerCase();
  const nn = (s) => String(s || "").replace(/\s+/g, " ").trim();
  let wurzel = document;
  if (sek) {
    wurzel = [...document.querySelectorAll(".sec")].find((s) => {
      const ic = s.querySelector(".sec-h > .sec-n");
      return ic && nn(ic.innerText) === sek;
    }) || null;
    if (!wurzel) return { ok: false, grund: `aucune section dont l en-tete porte « ${sek} »` };
  }
  const direkt = nth == null;
  const c = direkt ? wurzel : wurzel.querySelector(wo);
  if (!c) return { ok: false, grund: `conteneur « ${wo} » absent${sek ? ` dans la section « ${sek} »` : ""}` };
  const els = direkt
    ? [...wurzel.querySelectorAll(wo)].filter((e) => e.tagName === "SELECT" && e.getBoundingClientRect().height > 0)
    : [...c.querySelectorAll("select")].filter((e) => e.getBoundingClientRect().height > 0);
  const el = direkt ? els[0] : els[nth];
  if (!el) return { ok: false, grund: direkt
    ? `aucun select visible pour « ${wo} »`
    : `select #${nth} absent (${els.length} vu(s)) dans « ${wo} »` };
  const optionen = [...el.options].map((x) => ({ wert: x.value, text: String(x.text || "").trim() }));
  let opt = null;
  if (wert != null) opt = [...el.options].find((x) => x.value === String(wert));
  if (!opt && text != null) {
    opt = [...el.options].find((x) => n(x.text) === n(text));
    if (!opt && !genau) opt = [...el.options].find((x) => n(x.text).includes(n(text)));
  }
  if (!opt) return { ok: false, grund: `aucune option ${wert != null ? `de valeur « ${wert} »` : ""}${wert != null && text != null ? " ni " : ""}${text != null ? `nommee exactement « ${text} »` : ""}`, optionen };
  const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set;
  el.scrollIntoView({ block: "center", behavior: "instant" });
  setter.call(el, opt.value);
  el.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true, gewaehlt: String(opt.text || "").trim(), gelesen: el.value, optionen };
}, { wo, nth, wert, text, genau, sek });

// ============================================================
//  LA TABLE DES GESTES — dans l ordre des pages du document. Chaque geste est
//  AUTONOME : il atteint son ecran lui-meme et fabrique sa propre precondition,
//  parce que le pupitre peut les jouer dans n importe quel ordre.
// ============================================================
export const GESTE = {

  // ==========================================================
  //  S89 · PSA & Kleidung › 🗑 entfernen et ↩ wiederherstellen la Bestellung
  //
  //  La fiche : « 🗑 → frage(), texte « article · quantite · fournisseur ·
  //  montant », detail « War sie geliefert, gehen Bestand und Kostenposition
  //  zurück » … Retour : « ↩ Wiederherstellen » → psaBestellungWiederherstellen
  //  ({id, grund, akteur, drole}) : rend la commande, recredite le stock,
  //  reinjecte la Kostenposition EXACTEMENT comme elle etait classee. »
  //
  //  LA COMMANDE JOUEE EST CELLE DE LA RECETTE (voir ① en tete) : jamais une
  //  commande du monde. Elle n est pas livree, donc ni stock ni Kostenposition
  //  ne bougent, et le verrou de mois du retour (`monatsWache` sur la date de
  //  la Kostenposition, a defaut sur celle de la commande) ne porte que sur le
  //  jour que la recette a pose elle-meme.
  //
  //  CE QUE CE GESTE NE PEUT PAS PROMETTRE, ET COMMENT IL NE L AGGRAVE PAS.
  //  Ce compte n a pas « monat » a son menu (DISPO_ALLOW.verwaltung) : la
  //  recette ne peut pas savoir, AVANT le 🗑, si le mois du jour est clos —
  //  et si le retour est alors refuse, sa commande reste au Papierkorb. Elle
  //  commence donc par y chercher un reste d un lauf precedent et par le
  //  ramener ; un retour qui aboutit prouve que le mois de CET objet est
  //  ouvert, et c est sur cet objet-la que le 🗑/↩ se joue ensuite. Un rejeu
  //  ne fabrique jamais une seconde commande.
  // ==========================================================
  "verwaltung-psa-bestellung-loeschen-retour": async (page, o) => {
    const nav = await zuAnsicht(page, o, "PERSONAL & KOSTEN", "PSA & Kleidung", "psakleidung");
    if (!nav.ok) return { statut: "BLOCKED", lu: { aktiv: nav.aktiv }, grund: nav.grund };

    //  La section des Bestellungen se repere par le pictogramme de son
    //  en-tete (`.sec-n` = 🛒, VerwaltungBereich l.2162) : aucune langue ne le
    //  traduit, alors que son titre, lui, l est.
    const lesen = () => page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll(".sec")].find((s) => {
        const ic = s.querySelector(".sec-h > .sec-n");
        return ic && n(ic.innerText) === "🛒";
      });
      if (!sec) return null;
      const zeilen = [...sec.querySelectorAll("table tbody tr")].map((tr, i) => {
        const tds = [...tr.querySelectorAll("td")];
        const chip = tr.querySelector("td .kf-chip");
        return {
          i,
          artikel: n((tds[0] || {}).innerText || ""),
          menge: n((tds[1] || {}).innerText || ""),
          lieferant: n((tds[2] || {}).innerText || ""),
          datum: n((tds[3] || {}).innerText || ""),
          betrag: n((tds[4] || {}).innerText || ""),
          stand: chip ? n(chip.innerText) : null,
          standKlasse: chip ? String(chip.className || "") : null,
        };
      });
      const korb = [...sec.querySelectorAll("details.vw-korb")].map((d) => ({
        titel: n((d.querySelector("summary") || {}).innerText || ""),
        offen: !!d.open,
        eintraege: [...d.querySelectorAll(".kf-item")].map((it) => ({
          titel: n((it.querySelector(".kf-item-t") || {}).innerText || ""),
          chip: n((it.querySelector(".kf-chip") || {}).innerText || ""),
          hinweis: n((it.querySelector(".hint") || {}).innerText || ""),
          zurueck: !!it.querySelector('button[data-testid^="psa-bestellung-zurueck-"]'),
        })),
      }));
      return {
        titel: n((sec.querySelector(".sec-t") || {}).innerText || ""),
        anzahl: zeilen.length,
        summen: [...sec.querySelectorAll(".kf-lt-b")].map((x) => n(x.innerText)),
        zeilen, korb,
        formularOffen: !!sec.querySelector(".kf-item.blau .fp-form"),
        kopfKnopf: !!sec.querySelector(".sec-h button"),
      };
    });

    const vorher = await lesen();
    if (!vorher) {
      return { statut: "BLOCKED",
        lu: { sektionen: await sektionsTitel(page), knoepfe: await knoepfe(page, 24) },
        grund: "l ecran PSA & Kleidung ne rend aucune section dont l en-tete porte le pictogramme 🛒 (BESTELLUNGEN)" };
    }

    //  La corbeille est un `<details>` : ferme, son contenu n a aucune taille,
    //  rien ne s y lit et un bouton « clique » n a aucun effet (7e faux vert).
    //  On l ouvre AVANT tout le reste — c est la que dort un reste de lauf.
    const korbOeffnen = () => page.evaluate(() => {
      for (const d of document.querySelectorAll("details.vw-korb")) d.open = true;
    });
    await korbOeffnen();
    await warten(600);
    const stand = (await lesen()) || vorher;

    const heute = await heuteAmSchirm(page);
    const bezeichnung = `${MARKE} ${heute}`;
    const lieferant = `${MARKE} (Probe)`;
    //  Une seule chose au monde porte cette marque : les commandes de cette
    //  recette. C est par elle qu on les retrouve, jamais par un libelle.
    const SCHLUESSEL = MARKE;

    /** Le retour d une fiche de la corbeille : ↩, motif, puis la ligne RELUE
     *  dans la table. Le refus de la porte est releve PENDANT l attente (⑥). */
    const zurueckHolen = async (txt, motiv) => {
      await korbOeffnen();
      await warten(400);
      const t = await toasts(page);
      const clic = await page.evaluate((s) => {
        const n = (x) => String(x || "").replace(/\s+/g, " ").trim();
        const it = [...document.querySelectorAll("details.vw-korb .kf-item")]
          .find((x) => n((x.querySelector(".kf-item-t") || {}).innerText || "").includes(s));
        if (!it) return { ok: false, grund: "aucune fiche de la corbeille ne porte la marque de la recette" };
        const b = it.querySelector('button[data-testid^="psa-bestellung-zurueck-"]');
        if (!b || b.disabled) return { ok: false, grund: "le bouton ↩ de cette fiche est absent ou ferme : VERWALTUNG_RUECKWEG_ROLLEN (master, chefin, verwaltung) ne reconnait pas le role de cette session" };
        const r = b.getBoundingClientRect();
        if (!(r.width > 0 && r.height > 0)) return { ok: false, grund: "le bouton ↩ n a aucune surface a l ecran (corbeille repliee)" };
        b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
        return { ok: true, label: n(b.innerText), testid: b.getAttribute("data-testid") };
      }, txt);
      if (!clic.ok) return { ok: false, grund: clic.grund };
      const ja = await frageJa(page, { eingabe: motiv });
      if (!ja.ok) {
        await frageAbbrechen(page);
        return { ok: false, frage: ja.frage, grund: `la question du retour n a pas abouti : ${ja.grund}` };
      }
      const r = await faktOderRefus(page, t, async () => {
        const jetzt = await lesen();
        const z = jetzt && jetzt.zeilen.find((x) => x.artikel.includes(txt));
        return z ? { zeile: z, jetzt } : null;
      }, 45, 1000);
      if (!r.ok) {
        return { ok: false, frage: ja.frage, refus: r.refus, toasts: r.toasts, sekunden: r.sekunden,
          grund: r.refus.length
            ? `la porte a refuse le retour : ${refusText(r)}`
            : `la commande n est pas revenue dans la table ${r.sekunden} s apres le oui du retour` };
      }
      return { ok: true, zeile: r.wert.zeile, jetzt: r.wert.jetzt, frage: ja.frage, toasts: r.toasts, sekunden: r.sekunden };
    };

    // ---------- ① l objet de la recette : repris, jamais duplique ----------
    let meine = null;
    let herkunft = null;
    let frageZurueckVorab = null;
    const restKorb = (stand.korb || [])
      .map((d) => ({ titel: d.titel, e: (d.eintraege || []).find((x) => x.titel.includes(SCHLUESSEL)) }))
      .find((x) => x.e);
    if (restKorb) {
      const holen = await zurueckHolen(SCHLUESSEL, MOTIF("reprise de la commande de controle restee au Papierkorb d un lauf precedent"));
      if (!holen.ok) {
        return { statut: "BLOCKED",
          lu: { rest_im_korb: restKorb.e, korb: restKorb.titel, frage: holen.frage,
            toasts: (holen.toasts || []).map((t) => `${t.typ || "info"}: ${t.text}`),
            rest: `la commande « ${restKorb.e.titel} » RESTE dans la corbeille de ce staging` },
          grund: `la commande de controle d un lauf precedent ne revient pas du Papierkorb : ${holen.grund}. Le geste 🗑/↩ ne se rejoue pas tant qu elle n en revient pas — en jouer un second en fabriquerait une seconde au meme endroit. Ce compte n a pas « monat » a son menu (DISPO_ALLOW.verwaltung) : la recette ne peut pas lire ici l etat du Monatsabschluss, elle peut seulement ne pas aggraver` };
      }
      meine = holen.zeile;
      herkunft = "reprise du Papierkorb d un lauf precedent (le retour a abouti : le mois de cette commande est ouvert)";
      frageZurueckVorab = holen.frage;
      await schreibungenAbwarten(page, 45);
    }

    if (!meine) {
      const schon = (await lesen()) || stand;
      const z = schon.zeilen.find((x) => x.artikel.includes(SCHLUESSEL));
      if (z) { meine = z; herkunft = "reprise de la commande de controle deja presente dans la liste"; }
    }

    const toastAnlegen = [];
    let angelegtS = null;
    if (!meine) {
      const neu = await bestellungAnlegen(page, { lesen, bezeichnung, lieferant, heute });
      if (!neu.ok) return neu.ergebnis;
      meine = neu.zeile;
      herkunft = "commande creee par ce lauf";
      angelegtS = neu.sekunden;
      toastAnlegen.push(...(neu.toasts || []));
    }
    const betragOk = hatBetrag(meine.betrag, 0);

    //  DEUX OBJETS MARQUES A LA FOIS : le 🗑 en viserait un, et la relecture
    //  (« plus aucune ligne marquee dans la table ») verrait l autre. Ce
    //  serait un FAIL d instrument, pas un defaut de l ecran — on le dit.
    const marken = (((await lesen()) || stand).zeilen || []).filter((x) => x.artikel.includes(SCHLUESSEL));
    if (marken.length > 1) {
      return { statut: "BLOCKED",
        lu: { meine, herkunft, marken },
        grund: `${marken.length} commandes de la recette coexistent dans la table (${marken.map((x) => x.artikel).join(" · ")}) : le geste 🗑/↩ se relit sur l ABSENCE de la ligne marquee, et deux marques rendraient cette lecture fausse. Ce sont des objets de la recette, pas du monde : ils se retirent du staging sans rien detruire, et le geste se rejoue ensuite` };
    }

    // ---------- ② 🗑 entfernen (motif Pflicht) ----------
    await schreibungenAbwarten(page, 45);
    const t1 = await toasts(page);
    const klickWeg = await page.evaluate((txt) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll(".sec")].find((s) => {
        const ic = s.querySelector(".sec-h > .sec-n");
        return ic && n(ic.innerText) === "🛒";
      });
      const tr = sec && [...sec.querySelectorAll("table tbody tr")].find((x) => n(x.innerText).includes(txt));
      if (!tr) return { ok: false, grund: "la ligne de la recette a disparu de la table avant le retrait" };
      //  On vise la FEUILLE : le bouton lui-meme, jamais la cellule qui le
      //  contient (REZEPTE §7.12). Le 🗑 de cette ligne est le seul bouton
      //  dont le texte est exactement « 🗑 ».
      const b = [...tr.querySelectorAll("button")].find((x) => n(x.innerText) === "🗑" && !x.disabled);
      if (!b) return { ok: false, grund: "la ligne n offre aucun bouton « 🗑 » actif",
        gesehen: [...tr.querySelectorAll("button")].map((x) => n(x.innerText)) };
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
      return { ok: true };
    }, SCHLUESSEL);
    if (!klickWeg.ok) return { statut: "BLOCKED", lu: { meine, herkunft, gesehen: klickWeg.gesehen }, grund: klickWeg.grund };

    const grundWeg = MOTIF("retrait de la commande de controle, aller du geste 🗑/↩");
    const ja1 = await frageJa(page, { eingabe: grundWeg });
    if (!ja1.ok) {
      await frageAbbrechen(page);
      return { statut: "BLOCKED", lu: { meine, herkunft, frage: ja1.frage }, grund: `la question du retrait n a pas abouti : ${ja1.grund}` };
    }

    //  L EFFET : la ligne quitte la table ET parait dans la corbeille, avec
    //  son motif. Une ligne partie sans corbeille serait une perte seche.
    const weg = await faktOderRefus(page, t1, async () => {
      const jetzt = await lesen();
      if (!jetzt) return null;
      if (jetzt.zeilen.some((x) => x.artikel.includes(SCHLUESSEL))) return null;
      return jetzt;
    }, 45, 1000);
    if (!weg.ok) {
      return { statut: weg.refus.length ? "BLOCKED" : "FAIL",
        lu: { meine, herkunft, frage_loeschen: ja1.frage,
          toasts: weg.toasts.map((t) => `${t.typ || "info"}: ${t.text}`), nachher: await lesen() },
        grund: weg.refus.length
          ? `la porte a refuse le retrait : ${refusText(weg)}`
          : `la ligne de la recette est toujours dans la table ${weg.sekunden} s apres le oui : le retrait ne s est pas produit` };
    }

    await korbOeffnen();
    await warten(600);
    const imKorb = await aufFaktWarten(page, async () => {
      const jetzt = await lesen();
      const k = jetzt && jetzt.korb.map((d) => ({ titel: d.titel, e: d.eintraege.find((x) => x.titel.includes(SCHLUESSEL)) }))
        .find((x) => x.e);
      return k ? k : null;
    }, 20, 800);
    if (!imKorb.ok) {
      return { statut: "FAIL",
        lu: { meine, herkunft, frage_loeschen: ja1.frage, nachher: await lesen() },
        grund: "la commande de la recette a quitte la table mais ne parait dans AUCUNE corbeille (details.vw-korb) : le retrait l a detruite au lieu de la ranger" };
    }
    const korbEintrag = imKorb.wert.e;

    // ---------- ③ ↩ wiederherstellen (role + motif) ----------
    if (!korbEintrag.zurueck) {
      return { statut: "BLOCKED",
        lu: { meine, herkunft, korb: imKorb.wert, rest: "la commande de controle RESTE dans la corbeille de ce staging" },
        grund: "la fiche de la corbeille ne rend aucun bouton [data-testid^=\"psa-bestellung-zurueck-\"] : VERWALTUNG_RUECKWEG_ROLLEN (master, chefin, verwaltung) ne reconnait pas le role de cette session, et le retour n est pas offert" };
    }
    const zurueck = await zurueckHolen(SCHLUESSEL, MOTIF("retour de la commande de controle, retour du geste 🗑/↩"));

    const lu = {
      bestellung: meine.artikel, herkunft, lieferant, datum: heute,
      vorher: { anzahl: vorher.anzahl, summen: vorher.summen },
      angelegt: meine, betrag_null_gelesen: betragOk,
      frage_zurueck_vorab: frageZurueckVorab,
      frage_loeschen: ja1.frage, frage_zurueck: zurueck.frage,
      im_papierkorb: korbEintrag,
      wieder_in_der_liste: zurueck.ok ? zurueck.zeile : null,
      anzahl_nachher: zurueck.ok ? zurueck.jetzt.anzahl : null,
      summen_nachher: zurueck.ok ? zurueck.jetzt.summen : null,
      toasts: [...toastAnlegen, ...weg.toasts, ...(zurueck.toasts || [])].map((t) => `${t.typ || "info"}: ${t.text}`),
      gewartet_s: { anlegen: angelegtS, loeschen: weg.sekunden, zurueck: zurueck.sekunden },
      rest: "la commande de controle reste dans la liste, statut « offen », 0,00 € : sans livraison elle n ecrit ni stock ni Kostenposition",
      nicht_lesbar: "le Verlauf n est pas au menu du profil verwaltung (DISPO_ALLOW) : la trace psa_bestellung_geloescht / _wiederhergestellt existe mais ne se relit pas depuis ce compte",
    };
    if (!zurueck.ok) {
      return { statut: "BLOCKED",
        lu: { ...lu, nachher: await lesen(),
          rest: "la commande de controle RESTE dans la corbeille de ce staging ; le lauf suivant commencera par retenter ce retour-la, il n en creera pas une seconde" },
        grund: `${zurueck.grund}. Le mois de la commande est probablement clos (monatsWache, verwaltung/repository.js psaBestellungWiederherstellen) et ce compte n a pas « monat » a son menu pour le lire` };
    }
    //  Elle revient A L IDENTIQUE : c est ce que la fiche promet.
    const gleich = zurueck.zeile.menge === meine.menge
      && zurueck.zeile.lieferant === meine.lieferant
      && zurueck.zeile.betrag === meine.betrag
      && zurueck.zeile.stand === meine.stand;
    if (!gleich) {
      return { statut: "FAIL", lu,
        grund: `la commande est revenue MODIFIEE : avant ${JSON.stringify(meine)} · apres ${JSON.stringify(zurueck.zeile)}` };
    }
    return { statut: "PASS", lu: { ...lu, identisch: true } };
  },
  // ==========================================================
  //  S90 · Datencenter › « Dokument prüfen » — Bearbeitungsstand & Notiz
  //
  //  La fiche : « Datencenter → clic sur une piece → boite « Dokument
  //  prüfen ». Champ « Bearbeitungsstand » — cycle BEARB_STATUS : neu →
  //  in_bearbeitung → bearbeitet → archiviert ; champ « Notiz zur Prüfung ».
  //  « Speichern » → onStand(dok.id, status, akteur, notiz) →
  //  dz.bearbStatusSetzen → dateienRepository.statusSetzen. »
  //
  //  LA PREUVE EST DANS LA COLONNE, PAS DANS LA BOITE. Apres « Speichern » la
  //  boite se ferme ; ce qui doit avoir change, c est le `<select>` de la
  //  colonne « Stand » de la ligne ET la ligne de note
  //  `[data-testid="stand-notiz-<id>"]` que S68 a posee « pour que la raison
  //  ne soit pas a aller chercher ». On relit les deux.
  //
  //  POURQUOI CE GESTE NE JOUE QUE SUR UNE PIECE DE LA RECETTE (① en tete).
  //  La porte reellement appelee est `dateienRepository.statusSetzen`
  //  (src/modules/dateien/repository.js) et elle REMPLACE l enregistrement
  //  entier : `{ status, ts: new Date().toISOString(), bearbeiter, … }`. Meme
  //  une remise en etat parfaite ecrase donc pour toujours QUI avait pose
  //  l etat et QUAND — la piece dirait desormais que le compte de la sonde l a
  //  traitee aujourd hui — et aucun geste de l application ne rend ces deux
  //  champs. Sur une piece de la campagne (un Führerschein, un Nachweis, un
  //  Lohn-Export d un homme reel) ce serait une destruction silencieuse. Et
  //  comme le Datencenter n offre AUCUN depot a ce compte (DatencenterView ne
  //  rend que 👁 Ansehen, 🔍 Prüfen, ✎ Bearbeiten et 🗑), la recette ne peut
  //  pas se fabriquer la sienne : sans piece marquee, elle rend BLOCKED.
  //
  //  L ETAT D ORIGINE SE LIT DANS LA BOITE, PAS DANS LA LIGNE. Le champ rend
  //  la `value` BRUTE (`dialog.notiz`, `dialog.status`) ; la ligne, elle, rend
  //  un `innerText` normalise qui a perdu les retours a la ligne et les
  //  espaces multiples d un texte libre. Reposer la ligne reposerait la note
  //  MUTILEE — et `statusSetzen` la journaliserait comme un changement.
  //
  //  On REPOSE ensuite l etat et la note d origine, ON LES RELIT TOUS LES DEUX
  //  dans la boite, et une remise en etat qui n aboutit pas rend FAIL : un
  //  vert paye par une piece laissee sale n est pas un vert.
  // ==========================================================
  "verwaltung-datencenter-pruefen": async (page, o) => {
    const dz = await datencenterOeffnen(page, o);
    if (!dz.ok) return { statut: "BLOCKED", lu: dz.lu, grund: dz.grund };

    if (!dz.zeilen.length) {
      return { statut: "BLOCKED",
        lu: { bilanz: dz.bilanz, leiste: dz.leiste, text: await schirmText(page, 700) },
        grund: "le Datencenter ne rend aucune ligne de document (ni « Mein Bereich » ni « Ganzes Haus ») : la boite « Dokument prüfen » ne s ouvre sur rien" };
    }

    //  ① LA PIECE JOUEE EST LA NOTRE, ou il n y en a pas. On ne la reconnait
    //  qu a sa MARQUE dans le nom du document — jamais a une note, qu un lauf
    //  precedent aurait pu y laisser.
    const meine = dz.zeilen.filter((z) => String(z.name || "").includes(MARKE));
    const ziel = meine.find((z) => z.stand === "neu") || null;
    if (!ziel) {
      return { statut: "BLOCKED",
        lu: {
          zeilen_gesamt: dz.zeilen.length,
          marke: MARKE,
          eigene: meine.map((z) => ({ id: z.id, name: z.name, stand: z.stand })),
          gesehen: dz.zeilen.slice(0, 12).map((z) => ({ kategorie: z.kategorie, name: z.name, stand: z.stand })),
          bilanz: dz.bilanz, leiste: dz.leiste,
        },
        grund: meine.length
          ? `les ${meine.length} piece(s) de la recette presentes au Datencenter ne sont plus « neu » (${meine.map((z) => z.stand).join(", ")}) : le cran de la fiche (neu → in_bearbeitung) ne se joue pas, et on ne DEGRADE ni ne ROUVRE un etat deja pose`
          : `aucune des ${dz.zeilen.length} pieces du Datencenter ne porte la marque « ${MARKE} », et cet ecran n offre aucun depot a ce compte (DatencenterView ne rend que 👁 Ansehen, 🔍 Prüfen, ✎ Bearbeiten et 🗑). Poser un Bearbeitungsstand sur une piece TROUVEE ecrase pour toujours « bearbeiter » et « ts » de son enregistrement (dateien/repository.js statusSetzen remplace l entree entiere) et rouvrirait au travail une piece archivee : la precondition — une piece appartenant a la recette — n existe pas` };
    }

    //  Le cycle de la fiche, un seul cran, et seulement celui qui AVANCE :
    //  neu → in_bearbeitung. On ne ramene jamais une piece en arriere, et on
    //  n archive rien (archiviert la sort du travail courant).
    const neuerStand = "in_bearbeitung";
    const notiz = MOTIF(`controle d ecran du ${await heuteAmSchirm(page)}`);

    const auf1 = await pruefDialogOeffnen(page, ziel.id);
    if (!auf1.ok) return { statut: "BLOCKED", lu: { ziel: { id: ziel.id, name: ziel.name } }, grund: auf1.grund };
    //  ② L ORIGINE, LUE DANS SES CHAMPS — la `value` brute, jamais le texte
    //  de la ligne (qui a perdu les retours a la ligne de la note).
    if (auf1.dialog == null || auf1.dialog.status == null) {
      await pruefDialogSchliessen(page);
      return { statut: "BLOCKED", lu: { ziel: { id: ziel.id, name: ziel.name }, dialog: auf1.dialog },
        grund: "la boite « Dokument prüfen » ne rend pas [data-testid=\"pruef-status\"] : l etat d origine de la piece est illisible, et on n en INVENTE pas un (« neu ») pour pouvoir le reposer" };
    }
    const vorher = { id: ziel.id, name: ziel.name,
      stand: auf1.dialog.status, notiz: auf1.dialog.notiz == null ? "" : auf1.dialog.notiz,
      zeile_stand: ziel.stand, zeile_notiz: ziel.notiz };

    const setzen = {
      stand: await selectSetzen(page, '[data-testid="pruef-status"]', null, { wert: neuerStand }),
      notiz: await feldSetzen(page, ".modal-bg", '[data-testid="pruef-notiz"]', 0, notiz),
    };
    if (!setzen.stand.ok || !setzen.notiz.ok) {
      await pruefDialogSchliessen(page);
      return { statut: "BLOCKED", lu: { ziel: vorher, dialog: auf1.dialog, setzen },
        grund: `la boite « Dokument prüfen » n offre pas ses deux champs : ${[setzen.stand.grund, setzen.notiz.grund].filter(Boolean).join(" · ")}` };
    }
    const t0 = await toasts(page);
    const clic = await page.evaluate(() => {
      const b = document.querySelector('[data-testid="pruef-speichern"]');
      if (!b || b.disabled) return { ok: false, grund: "le bouton [data-testid=\"pruef-speichern\"] est absent ou ferme" };
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
      return { ok: true, label: String(b.innerText || "").trim() };
    });
    if (!clic.ok) {
      await pruefDialogSchliessen(page);
      return { statut: "BLOCKED", lu: { ziel: vorher, dialog: auf1.dialog }, grund: clic.grund };
    }

    //  La boite se referme d elle-meme apres l ecriture (DokumentPruefDialog
    //  l.58) : une boite restee ouverte dit que rien n est parti.
    const zu = await aufFaktWarten(page, (p) => p.evaluate(() => !document.querySelector(".modal-bg")), 30, 500);

    const gelesen = await faktOderRefus(page, t0, async () => {
      const jetzt = await datencenterLesen(page);
      const z = jetzt && jetzt.zeilen.find((x) => x.id === ziel.id);
      return z && z.stand === neuerStand && String(z.notiz || "").includes(notiz) ? { zeile: z, bilanz: jetzt.bilanz } : null;
    }, 45, 1000);

    const lu = {
      dokument: { id: ziel.id, name: ziel.name, kategorie: ziel.kategorie, bezug: ziel.bezug },
      dialog: auf1.dialog,
      vorher, gesetzt: { stand: neuerStand, notiz },
      zeile_nachher: gelesen.ok ? gelesen.wert.zeile : (await datencenterLesen(page) || {}).zeilen,
      bilanz_vorher: dz.bilanz, bilanz_nachher: gelesen.ok ? gelesen.wert.bilanz : null,
      dialog_geschlossen: !!zu.ok,
      toasts: gelesen.toasts.map((t) => `${t.typ || "info"}: ${t.text}`),
      gewartet_s: gelesen.sekunden,
    };
    if (!gelesen.ok) {
      return { statut: gelesen.refus.length ? "BLOCKED" : "FAIL", lu,
        grund: gelesen.refus.length
          ? `la porte a refuse le Bearbeitungsstand : ${refusText(gelesen)}`
          : `la ligne « ${ziel.name} » ne redit ni l etat « ${neuerStand} » ni la note posee ${gelesen.sekunden} s apres « Speichern » (select de la colonne Stand et [data-testid="stand-notiz-${ziel.id}"])` };
    }

    // ---------- on repose l etat ET la note d origine, et on RELIT ----------
    const wiederhergestellt = await standZuruecklegen(page, ziel.id, vorher);
    await schreibungenAbwarten(page, 45);
    if (!wiederhergestellt.ok) {
      return { statut: "FAIL",
        lu: { ...lu, wiederhergestellt,
          rest: `la piece « ${ziel.name} » (${ziel.id}) RESTE sur l etat « ${neuerStand} » avec la note de controle « ${notiz} » : la remise en etat n a pas abouti` },
        grund: `le cran s est bien joue et s est bien relu, mais la piece n est PAS revenue a son etat d origine (« ${vorher.stand} » · note « ${vorher.notiz} ») : ${wiederhergestellt.grund}` };
    }
    return { statut: "PASS", lu: { ...lu, wiederhergestellt } };
  },

  // ==========================================================
  //  S90 · Datencenter › « 📨 Dokument anfordern »
  //
  //  La fiche : « Boite « Dokument prüfen » → « 📨 Dokument anfordern » →
  //  frage() « Dokument beim Mitarbeiter anfordern? », champ « Grund / Hinweis
  //  (optional) ». Porte unterlageAnfordern(dok, {akteur, drole, notiz}) :
  //  refuse en silence sans porteur, ou sans droit. Cloche « ma:<maId> » …
  //  Trace unterlage_angefordert au Verlauf. » Et le bord : « l ecran ne dit
  //  jamais « envoye » quand rien n est parti ».
  //
  //  LE BOUTON N EXISTE QUE POUR UNE PIECE QUI A UN PORTEUR : `traegerVon(dok)`
  //  n est vrai que pour `herkunft.view === "stamm"`, c est a dire les
  //  Mitarbeiter-Dokumente de la Personalakte (datencenter/logic.js §6). Les
  //  Nachweise (§8) portent `view: "dokumente"` et n offrent donc PAS ce
  //  bouton : ce n est pas un defaut, c est la regle de la fiche.
  //
  //  MAIS UN PORTEUR NE SUFFIT PAS : LE « QUAND » DE LA FICHE EST UNE
  //  ECHEANCE. « Un Schein constaté abgelaufen (ou proche de l être) au
  //  Datencenter doit être redemandé au salarié qui en est le porteur. » Prise
  //  sur la premiere piece qui PORTE le bouton, la recette envoyait a un
  //  Mitarbeiter reel une cloche « Dokument läuft ab — bitte neues Dokument
  //  hochladen » sur un papier parfaitement valide : une phrase fausse, dans
  //  sa messagerie, que rien n efface (l id est deterministe, donc elle ne se
  //  rejoue pas — elle ne se retire pas non plus). La boite rend pourtant
  //  l echeance, `[data-testid="pruef-gueltig"]`, en JJ.MM.AAAA (berlinDatum,
  //  DokumentPruefDialog) : on la lit, et sans piece expirante ou proche de
  //  l etre, on rend BLOCKED en nommant les echeances vues.
  //
  //  LA PREUVE, ICI, EST CELLE QUE L ECRAN OFFRE VRAIMENT. Ni la cloche
  //  « ma:<maId> » ni la trace n°158 ne sont lisibles depuis ce compte (voir ⑤
  //  en tete). Restent DEUX faits d ecran, et ils suffisent a distinguer un
  //  envoi d un refus silencieux : le toast de succes, et la note que le
  //  dialogue REPOSE dans son champ — cette ligne (`if (grund) setNotiz(grund)`,
  //  DokumentPruefDialog l.87) n est atteinte que si la porte a rendu une
  //  Meldung ; un refus sort avant, par `if (!r) { … return; }`.
  // ==========================================================
  "verwaltung-datencenter-anfordern": async (page, o) => {
    const dz = await datencenterOeffnen(page, o);
    if (!dz.ok) return { statut: "BLOCKED", lu: dz.lu, grund: dz.grund };
    if (!dz.zeilen.length) {
      return { statut: "BLOCKED", lu: { bilanz: dz.bilanz, leiste: dz.leiste },
        grund: "le Datencenter ne rend aucune ligne de document : la boite « Dokument prüfen » ne s ouvre sur rien" };
    }

    //  On ouvre les pieces l une apres l autre jusqu a en trouver une qui
    //  porte le bouton 📨 ET dont l echeance justifie la reclamation. Chaque
    //  essai est referme proprement.
    const heute = await heuteAmSchirm(page);
    const geprueft = [];
    let ziel = null, dialog = null, faelligkeit = null;
    let mitTraeger = 0;
    for (const z of dz.zeilen.slice(0, 12)) {
      const auf = await pruefDialogOeffnen(page, z.id);
      if (!auf.ok) { geprueft.push({ name: z.name, grund: auf.grund }); continue; }
      const f = ablaufLage(auf.dialog.gueltigBis, heute);
      if (auf.dialog.anfordern) mitTraeger += 1;
      geprueft.push({ name: z.name, kategorie: z.kategorie, bezug: z.bezug,
        traeger: !!auf.dialog.anfordern, gueltig_bis: auf.dialog.gueltigBis, tage: f.tage });
      if (auf.dialog.anfordern && f.faellig) { ziel = z; dialog = auf.dialog; faelligkeit = f; break; }
      await pruefDialogSchliessen(page);
    }
    if (!ziel) {
      return { statut: "BLOCKED",
        lu: { geprueft, zeilen: dz.zeilen.length, mit_traeger: mitTraeger, heute,
          fenster_tage: ABLAUF_FENSTER_TAGE, bilanz: dz.bilanz },
        grund: mitTraeger
          ? `les ${mitTraeger} piece(s) a porteur ouvertes ici sont toutes VALIDES (echeances lues : ${geprueft.filter((g) => g.traeger).map((g) => g.gueltig_bis || "ohne Ablaufdatum").join(", ")}) : reclamer l une d elles enverrait a un homme reel la cloche « Dokument läuft ab » sur un papier qui ne se perime pas encore. Le « Quand » de la fiche est une echeance passee ou proche (${ABLAUF_FENSTER_TAGE} jours), et cette precondition n existe pas`
          : `aucune des ${geprueft.length} pieces ouvertes ne rend le bouton [data-testid^="pruef-anfordern-"] : le centre ne montre, sous ce compte, aucune piece dont l origine soit la Personalakte (traegerVon exige herkunft.view === "stamm") — sans porteur, le bouton n existe pas` };
    }

    const grund = MOTIF("reclamation de la piece a son porteur, controle d ecran");
    const t0 = await toasts(page);
    const clic = await page.evaluate(() => {
      const b = document.querySelector('[data-testid^="pruef-anfordern-"]');
      if (!b || b.disabled) return { ok: false, grund: "le bouton [data-testid^=\"pruef-anfordern-\"] est absent ou ferme" };
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
      return { ok: true, label: String(b.innerText || "").replace(/\s+/g, " ").trim(), testid: b.getAttribute("data-testid") };
    });
    if (!clic.ok) {
      await pruefDialogSchliessen(page);
      return { statut: "BLOCKED", lu: { ziel, dialog }, grund: clic.grund };
    }

    const ja = await frageJa(page, { eingabe: grund });
    if (!ja.ok) {
      await frageAbbrechen(page);
      await pruefDialogSchliessen(page);
      return { statut: "BLOCKED", lu: { ziel, dialog, frage: ja.frage }, grund: `la question « Dokument beim Mitarbeiter anfordern? » n a pas abouti : ${ja.grund}` };
    }

    //  L EFFET, deux fois : le toast, et la note reposee dans le champ.
    const neu = await neuerToast(page, t0, 30);
    const notizZurueck = await aufFaktWarten(page, (p) => p.evaluate((g) => {
      const el = document.querySelector('[data-testid="pruef-notiz"]');
      return el && String(el.value || "").includes(g) ? String(el.value) : null;
    }, grund), 25, 700);

    const refus = neu.filter((t) => t.typ === "err" || t.typ === "warn");
    const lu = {
      dokument: { id: ziel.id, name: ziel.name, kategorie: ziel.kategorie, bezug: ziel.bezug },
      dialog, geprueft, knopf: clic.label, testid: clic.testid,
      //  POURQUOI CETTE PIECE-LA : son echeance, et elle seule, fait de la
      //  reclamation le geste de la fiche.
      gueltig_bis: dialog.gueltigBis, tage_bis_ablauf: faelligkeit.tage,
      lage: faelligkeit.tage != null && faelligkeit.tage < 0 ? "abgelaufen" : "laeuft bald ab",
      heute, fenster_tage: ABLAUF_FENSTER_TAGE,
      frage: ja.frage, grund,
      notiz_zurueck: notizZurueck.ok ? notizZurueck.wert : null,
      toasts: neu.map((t) => `${t.typ || "info"}: ${t.text}`),
      gewartet_s: notizZurueck.sekunden,
      nicht_lesbar: "la cloche « ma:<maId> » (prioritaet wichtig, id deterministe unterlage-angefordert:<dokId>) et la trace unterlage_angefordert vivent chez le Mitarbeiter et au Verlauf : ni l un ni l autre n est au menu du profil verwaltung (DISPO_ALLOW)",
    };
    //  On referme sans « Speichern » : la note de reclamation n est pas le
    //  sujet de CETTE fonction, et l ecrire changerait l etat de la piece.
    await pruefDialogSchliessen(page);

    if (refus.length) {
      return { statut: "BLOCKED", lu,
        grund: `l ecran dit que rien n est parti : ${refus.map((t) => t.text).join(" · ")} (la porte unterlageAnfordern refuse en silence sans porteur ou sans droit ; l ecran, lui, le nomme)` };
    }
    if (!notizZurueck.ok) {
      return { statut: "FAIL", lu,
        grund: `ni refus ni preuve : le champ « Notiz zur Prüfung » ne porte pas le motif ${notizZurueck.sekunden} s apres l envoi, alors que le dialogue le repose (setNotiz) des que la porte rend une Meldung` };
    }
    return { statut: "PASS", lu };
  },

  // ==========================================================
  //  S90 · Bestätigungen › « WER HAT FÜR WEN BESTÄTIGT »
  //
  //  La fiche : « Choisir un Mitarbeiter dans le selecteur. Lecture pure de
  //  state:conf2 … Lecture pure de state:warueck … Tableau « Tag · Baustelle ·
  //  Stand · Kanal · wer hat bestatigt · wann », plus le compteur
  //  « Stellvertretend bestatigt ». » Aucune ecriture, aucune porte.
  //
  //  UNE LECTURE SE JOUE : on va a l ecran, on choisit un homme du monde, et
  //  on relit ce que la fiche annonce. Le selecteur porte les ids internes de
  //  l app en valeur et le NOM en texte : on choisit par le nom du monde
  //  (`maName`) et par son EGALITE STRICTE, jamais par un id devine ni par une
  //  inclusion, qui elit un homonyme.
  //
  //  ET L ABSENCE DE LIGNE N EST PAS UN ROUGE. La fiche ne promet de vacation
  //  confirmee pour personne ; elle demande au contraire a l ecran de DIRE
  //  l absence plutot que de la simuler. Les quinze hommes du cahier sont donc
  //  essayes, et si aucun ne porte de reponse en `state:conf2`, c est la
  //  precondition qui manque : BLOCKED, jamais FAIL.
  //
  //  DEUX ENTREES DE MENU PORTENT LE MEME LIBELLE : `unbest` (le board de
  //  KOMMUNIKATION) et `bestaetigungen` (la Personalakte). On navigue par
  //  `data-view`, sinon le clic tombe sur la premiere (lecon S02).
  // ==========================================================
  "verwaltung-bestaetigungen": async (page, o) => {
    const nav = await zuAnsicht(page, o, "PERSONAL & KOSTEN", "Bestätigungen", "bestaetigungen");
    if (!nav.ok) return { statut: "BLOCKED", lu: { aktiv: nav.aktiv }, grund: nav.grund };

    const da = await aufFaktWarten(page, (p) => p.evaluate(() => !!document.querySelector('[data-testid="bestaetigungen-ma"]')), 25, 500);
    if (!da.ok) {
      return { statut: "BLOCKED",
        lu: { aktiv: nav.aktiv, sektionen: await sektionsTitel(page), text: await schirmText(page, 700) },
        grund: "l ecran atteint ne rend pas le selecteur [data-testid=\"bestaetigungen-ma\"] : ce n est pas l onglet Bestätigungen de la Personalakte" };
    }

    const lesen = () => page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll(".sec")].find((s) => s.querySelector('[data-testid="bestaetigungen-ma"]'));
      if (!sec) return null;
      const t = [...sec.querySelectorAll("table")][0] || null;
      const kopf = t ? [...t.querySelectorAll("thead th")].map((th) => n(th.innerText)) : [];
      const zeilen = t ? [...t.querySelectorAll("tbody tr")].map((tr) => {
        const tds = [...tr.querySelectorAll("td")];
        if (tds.length < 6) return { leer: n(tr.innerText) };
        const chip = tds[2].querySelector(".kf-chip");
        const vertretung = !!tds[4].querySelector(".kf-chip.orange");
        return {
          tag: n(tds[0].innerText), baustelle: n(tds[1].innerText),
          stand: chip ? n(chip.innerText) : n(tds[2].innerText),
          standKlasse: chip ? String(chip.className || "") : null,
          kanal: n(tds[3].innerText), wer: n(tds[4].innerText), stellvertretend: vertretung,
          wann: n(tds[5].innerText),
        };
      }) : [];
      const zaehler = sec.querySelector('[data-testid="bestaetigungen-vertreten"]');
      const rueck = [...sec.querySelectorAll(".kf-liste .kf-item")].map((it) => ({
        titel: n((it.querySelector(".kf-item-t") || {}).innerText || ""),
        quelle: n((it.querySelector(".kf-chip") || {}).innerText || ""),
        hinweis: n((it.querySelector(".hint") || {}).innerText || ""),
      }));
      return {
        titel: n((sec.querySelector(".sec-t") || {}).innerText || ""),
        untertitel: [...sec.querySelectorAll(".sec-t")].map((x) => n(x.innerText)),
        kopf, zeilen, stellvertretend_zaehler: zaehler ? n(zaehler.innerText) : null,
        rueckmeldungen: rueck,
        leer: n((sec.querySelector(".empty") || {}).innerText || "") || null,
        laedt: !!sec.querySelector(".vw-skel"),
      };
    });

    //  On essaie LES QUINZE hommes du monde jusqu a en trouver un dont la
    //  campagne a laisse des reponses : l ecran doit REDIRE un fait, pas
    //  seulement se peindre. Quatre ne suffisaient pas — et quatre hommes sans
    //  confirmation enregistree peignaient en rouge un ecran sain.
    //
    //  LE NOM SE COMPARE EN ENTIER (`genau`). Le repli par inclusion de
    //  `selectSetzen` elit un homonyme — et un verdict qui nomme alors
    //  quelqu un d autre ment sur la personne autant que sur l ecran. Le
    //  `<select>` porte l id INTERNE de l app en valeur (BestaetigungenTab
    //  l.84 : `value={m.id}`), pas la clef du cahier : le nom du monde
    //  (« M01 Jonas Weber ») est ici la seule prise sure, et il est unique.
    const kandidaten = (DATENSATZ.mitarbeiter || []).map((m) => m.id);
    const versuche = [];
    let treffer = null;
    for (const maId of kandidaten) {
      const name = maName(maId);
      const wahl = await selectSetzen(page, '[data-testid="bestaetigungen-ma"]', null, { text: name, genau: true });
      if (!wahl.ok) {
        //  Le selecteur de cet ecran porte son propre `data-testid` ; s il ne
        //  propose pas exactement le nom du monde, on le dit avec ses options.
        versuche.push({ maId, name, grund: wahl.grund, optionen: (wahl.optionen || []).slice(0, 20).map((x) => x.text) });
        continue;
      }
      await warten(900);
      const geladen = await aufFaktWarten(page, async () => {
        const s = await lesen();
        return s && !s.laedt ? s : null;
      }, 25, 700);
      const stand = geladen.ok ? geladen.wert : await lesen();
      versuche.push({ maId, name, zeilen: (stand && stand.zeilen.length) || 0,
        rueckmeldungen: (stand && stand.rueckmeldungen.length) || 0,
        stellvertretend: (stand && stand.stellvertretend_zaehler) || null });
      const echte = (stand && stand.zeilen.filter((z) => !z.leer)) || [];
      if (echte.length) { treffer = { maId, name, stand, zeilen: echte }; break; }
    }

    if (!treffer) {
      //  CE N EST PAS UN DEFAUT DE L ECRAN. La fiche ne promet de ligne pour
      //  personne : elle decrit une lecture pure de state:conf2, et dit que
      //  l ecran DIT l absence au lieu de la simuler — ce qu il fait
      //  (« Keine erfasste Bestätigung für diesen Mitarbeiter. »), et ce que
      //  la recette lit correctement. Quinze hommes sans confirmation
      //  enregistree, c est une precondition qui manque, pas un rouge.
      const abgelehnt = versuche.filter((v) => v.grund);
      return { statut: "BLOCKED",
        lu: { versuche, gefragt: versuche.length, letzter_schirm: await lesen(), aktiv: nav.aktiv,
          schreibend: false },
        grund: abgelehnt.length === versuche.length && versuche.length
          ? `le selecteur [data-testid="bestaetigungen-ma"] ne propose exactement AUCUN des ${versuche.length} noms du cahier : ${(versuche[0].optionen || []).slice(0, 6).join(" · ") || "aucune option lue"}`
          : `l ecran s ouvre, le selecteur accepte les ${versuche.length} hommes du monde, et aucun ne porte de vacation confirmee dans state:conf2 : la precondition de cette lecture — au moins une Bestätigung enregistree — n existe pas sous ce compte. L ecran le DIT lui-meme au lieu de peindre une liste vide, ce que la fiche lui demande` };
    }

    //  La signature en vertretung est la raison d etre de cet onglet : on la
    //  nomme quand elle est la, on dit qu elle n y est pas sinon.
    const vertreten = treffer.zeilen.filter((z) => z.stellvertretend);
    return { statut: "PASS",
      lu: {
        mitarbeiter: treffer.name, versuche,
        titel: treffer.stand.titel, abschnitte: treffer.stand.untertitel,
        kopf: treffer.stand.kopf,
        zeilen_gesamt: treffer.zeilen.length,
        zeilen: treffer.zeilen.slice(0, 6),
        stellvertretend_zaehler: treffer.stand.stellvertretend_zaehler,
        stellvertretend_zeilen: vertreten.slice(0, 3),
        rueckmeldungen: treffer.stand.rueckmeldungen.slice(0, 4),
        rueckmeldungen_gesamt: treffer.stand.rueckmeldungen.length,
        schreibend: false,
        rest: "lecture seule : cet onglet n offre aucun bouton, aucune porte d ecriture (BestaetigungenTab l.16-19) — rien n a ete ecrit",
      } };
  },

  // ==========================================================
  //  S91 · Unterkunft › contrats & paiements — co-ecriture
  //
  //  La fiche : « Ecran Unterkunft (vue unterkunft) → portes du module …
  //  Avant : droit darfSchreiben("unterkunft", drole, schreibRechte) —
  //  SCHREIB_BEREICHE.unterkunft.standard = ["master","chefin","einsatzleiter",
  //  "verwaltung","unterkunft"] … « les anciens detenteurs restent : … la
  //  Verwaltung tient les CONTRATS » … Chaque ecriture est nommee et datee. »
  //  Et le bord : « le detail complet de ce module appartient a la fiche du
  //  profil dedie ; ici, seule la part que la Verwaltung PARTAGE est decrite. »
  //
  //  CE QUE LA VERWALTUNG PARTAGE, C EST LE CONTRAT : c est donc le contrat
  //  qui se joue, du cote ecriture, sous CE compte. On cree un Vertrag et on
  //  le termine — les deux gestes que la carte offre a un role habilite — et
  //  la relecture se fait sur la carte elle-meme.
  //
  //  POURQUOI L AUTORITE EST COPIEE EN ENTIER, ET POURQUOI ON TERMINE AUSSITOT.
  //  Depuis le n°253, le contrat fait AUTORITE sur la maison — et pas
  //  seulement sur son loyer. `vertragAktivAm` (unterkunft/logic.js) trie par
  //  `von` DECROISSANT et prend le premier : un contrat pose aujourd hui
  //  devient donc l autorite. Copier le seul montant ne suffisait pas :
  //  `vertragsZeitraum` rend AUSSI le TERME, d ou sortent `vertragsEndeAm`,
  //  l alerte « endet_bald / abgelaufen » (`vertragsHinweis`) et la fin de vie
  //  de `monatsKostenAm` (`if (ende && mois > ende) return 0`). Un `bis` laisse
  //  vide effacait donc, pour une maison reelle, la fin de son engagement et
  //  son alarme — et la Kuendigungsfrist de 30 jours posee par la recette
  //  fabriquait en prime une pastille « ✂ kündbar bis » qui n appartenait a
  //  personne.
  //
  //  DONC : la recette ne pose un contrat QUE la ou elle peut en copier un.
  //  Elle cherche la maison du cahier dont une carte porte un contrat ACTIF
  //  qui COUVRE le jour — c est a dire, a l ecran, ce que `vertragAktivAm`
  //  elirait — et elle en copie le total (Miete = betrag + nebenkosten lu dans
  //  la pastille, Nebenkosten et Kaution a 0 : meme somme) ET son `bis`, avec
  //  une Kuendigungsfrist de 0 jour (`kuendigungsDeadline` rend alors null :
  //  aucune pastille inventee). Elu ou non, son contrat rend le meme euro et
  //  le meme terme que celui qu il double. Sans une telle maison : BLOCKED.
  //
  //  ET IL N EXISTE AUCUN CHEMIN QUI RENDE LA MAIN ENTRE LA CREATION ET LA
  //  CLOTURE. « Beendet » sort le contrat des DEUX lectures (`vertragAktivAm`
  //  et `vertragsZeitraum` ecartent le statut Beendet) : la clotûre est donc
  //  retentee jusqu a trois fois, et son echec sort en FAIL avec le contrat
  //  reste actif nomme en tete du rapport — jamais en un BLOCKED qui s en
  //  remettrait au pupitre. La regle 13 du module interdit de supprimer un
  //  contrat — il reste documente, et c est ce que la fiche dit.
  // ==========================================================
  "verwaltung-unterkunft-vertrag": async (page, o) => {
    const nav = await zuAnsicht(page, o, "UNTERKUNFT & FAHRTEN", "Unterkunft", "unterkunft");
    if (!nav.ok) return { statut: "BLOCKED", lu: { aktiv: nav.aktiv }, grund: nav.grund };

    //  Les quatre onglets du cockpit sont dans un ordre FIXE (UnterkunftBereich
    //  l.104-107 : Übersicht, Unterkünfte, Baustellen, Verträge & Zahlungen).
    //  On vise l index 3 et on rend le libelle lu, quel qu il soit.
    const reiterDa = await aufFaktWarten(page, (p) => p.evaluate(() => document.querySelectorAll(".uk-bereich .seg2 button").length >= 4), 30, 700);
    if (!reiterDa.ok) {
      return { statut: "BLOCKED",
        lu: { aktiv: nav.aktiv, knoepfe: await knoepfe(page, 20), text: await schirmText(page, 600) },
        grund: "l ecran Unterkunft ne rend pas ses quatre onglets (.uk-bereich .seg2 button) en 30 s" };
    }
    const reiter = await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const bs = [...document.querySelectorAll(".uk-bereich .seg2 button")];
      const b = bs[3];
      if (!b) return { ok: false, grund: "l onglet d index 3 (Verträge & Zahlungen) n existe pas", reiter: bs.map((x) => n(x.innerText)) };
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
      return { ok: true, label: n(b.innerText), reiter: bs.map((x) => n(x.innerText)) };
    });
    if (!reiter.ok) return { statut: "BLOCKED", lu: { aktiv: nav.aktiv, reiter: reiter.reiter }, grund: reiter.grund };
    await warten(1500);

    //  La vue des contrats se repere par le pictogramme 📄 de son en-tete.
    const lesen = () => page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll(".sec")].find((s) => {
        const ic = s.querySelector(".sec-h > .sec-n");
        return ic && n(ic.innerText) === "📄";
      });
      if (!sec) return null;
      const karten = [...sec.querySelectorAll(".uk-karte")].map((k, i) => {
        const name = n((k.querySelector(".uk-name") || {}).innerText || "");
        const chips = [...k.querySelectorAll(".uk-kopf .wchip")].map((c) => ({ text: n(c.innerText), klasse: String(c.className || "") }));
        const fakten = [...k.querySelectorAll(".uk-fakten span")].map((x) => n(x.innerText));
        //  Le titre est `📄 ${haus.name} · ${v.partner}` (vertragBezeichnung,
        //  unterkunft/logic.js) : un `includes` sur lui attrape aussi un
        //  contrat d une AUTRE maison dont le partenaire porte le nom
        //  cherche. Seul le PREMIER SEGMENT est le nom de la maison.
        const ohneIc = name.replace(/^📄\s*/, "");
        const hausName = ohneIc.split(" · ")[0];
        //  `📆 {v.von} → {v.bis || "offen"}` : les dates y sont en ISO brut
        //  (le mot « offen », lui, est traduit — on ne le lit jamais). Une
        //  date se reconnait donc a sa FORME, pas a la langue d a cote.
        const zeit = fakten.find((t) => t.indexOf("📆") === 0) || "";
        const daten = zeit.match(/\d{4}-\d{2}-\d{2}/g) || [];
        const pfeil = zeit.split("→");
        const bisRoh = (pfeil[1] || "").match(/\d{4}-\d{2}-\d{2}/);
        return {
          i, name, hausName, chips, fakten,
          zeitraum: zeit,
          von: (pfeil[0] || "").match(/\d{4}-\d{2}-\d{2}/) ? (pfeil[0].match(/\d{4}-\d{2}-\d{2}/))[0] : (daten[0] || null),
          bis: bisRoh ? bisRoh[0] : null,
          beendet: chips.some((c) => c.klasse.includes("slate")) || String(k.className || "").includes("uk-karte-dim"),
          geld: chips.map((c) => c.text).find((t) => /€/.test(t)) || null,
          dim: String(k.className || "").includes("uk-karte-dim"),
          formular: !!k.querySelector(".fgrid"),
          aktionen: [...k.querySelectorAll(".uk-akt button")].map((b) => n(b.innerText)),
          hinweis: n((k.querySelector(".uk-akt .hint") || {}).innerText || ""),
        };
      });
      return {
        titel: n((sec.querySelector(".sec-t") || {}).innerText || ""),
        karten,
        formularKarte: karten.findIndex((k) => k.formular),
        leer: n((sec.querySelector(".empty") || {}).innerText || "") || null,
      };
    });

    const vorher = await lesen();
    if (!vorher) {
      return { statut: "BLOCKED",
        lu: { reiter: reiter.reiter, gewaehlt: reiter.label, sektionen: await sektionsTitel(page) },
        grund: "l onglet ouvert ne rend aucune section dont l en-tete porte le pictogramme 📄 (VERTRÄGE)" };
    }
    if (vorher.formularKarte < 0) {
      const nurLesen = vorher.karten.map((k) => k.hinweis).filter(Boolean)[0] || null;
      return { statut: "BLOCKED",
        lu: { reiter: reiter.reiter, gewaehlt: reiter.label, karten: vorher.karten.slice(0, 6), hinweis: nurLesen },
        grund: `l ecran n offre PAS la carte « + Neuer Vertrag » : darfSchreiben("unterkunft", <role de cette session>) refuse la co-ecriture des contrats (UnterkunftVertraege l.41)${nurLesen ? ` — l ecran dit : « ${nurLesen} »` : ""}` };
    }

    // ---------- l autorite a DOUBLER, copiee en entier ----------
    const heute = await heuteAmSchirm(page);
    const haeuser = DATENSATZ.unterkuenfte || [];
    //  Ce que `vertragAktivAm` elirait, lu a l ecran : parmi les cartes de
    //  CETTE maison (premier segment du titre, jamais une inclusion), celles
    //  qui ne sont pas Beendet et dont la periode couvre le jour ; la plus
    //  recente par `von` gagne, exactement comme le tri du module.
    let haus = null, autoritaet = null, betrag = null, quelle = null;
    const gesehene = vorher.karten.filter((x) => !x.formular)
      .map((x) => ({ haus: x.hausName, von: x.von, bis: x.bis, beendet: x.beendet, geld: x.geld }));
    for (const h of haeuser) {
      const deckend = vorher.karten.filter((x) => !x.formular && !x.beendet
        && x.hausName === h.name
        && x.von && x.von <= heute && (!x.bis || x.bis >= heute));
      if (!deckend.length) continue;
      const a = deckend.sort((p, q) => String(q.von || "").localeCompare(String(p.von || "")))[0];
      const z = a.geld ? zahl(a.geld) : null;
      if (z == null) continue;
      haus = h; autoritaet = a; betrag = z;
      quelle = `vertrag_am_schirm (« ${a.geld} », von ${a.von} → ${a.bis || "offen"})`;
      break;
    }
    if (!haus) {
      return { statut: "BLOCKED",
        lu: { heute, haeuser: haeuser.map((h) => h.name), karten: gesehene.slice(0, 10) },
        grund: `aucune maison du cahier ne porte, a l ecran, un contrat ACTIF qui couvre le ${heute} et dont le montant se lise. La recette ne pose un contrat que la ou elle peut en COPIER un — montant ET terme : sur une maison sans contrat, le sien deviendrait l autorite de `
          + `\`vertragsZeitraum\`, ferait naitre un terme la ou la fiche en donnait un autre (ou aucun), et \`monatsKostenAm\` tomberait a 0 des le mois suivant ce terme invente. La precondition manque` };
    }

    const partner = `${MARKE} ${heute}`;
    //  La carte « + Neuer Vertrag » est la SEULE de cet ecran qui porte une
    //  grille de saisie : `.fgrid` n apparait ailleurs (section REGELN) que
    //  lorsque le formulaire des seuils est ouvert, ce que ce lot ne fait
    //  jamais. On vise donc la premiere `.fgrid`, et jamais un libelle.
    const formSel = ".fgrid";

    //  Le `<select>` porte l IDENTIFIANT en valeur (`<option value={u.id}>`,
    //  UnterkunftVertraege l.301) et le cahier le connait : on choisit par
    //  lui, et le nom ne sert que de repli STRICT.
    const hausWahl = await selectSetzen(page, formSel, 0, { wert: haus.id, text: haus.name, genau: true });
    if (!hausWahl.ok) {
      return { statut: "BLOCKED", lu: { haus: haus.name, haus_id: haus.id, hausWahl },
        grund: `le select « Unterkunft » du formulaire ne propose ni la valeur « ${haus.id} » ni exactement le nom « ${haus.name} » : ${hausWahl.grund}` };
    }
    //  LE TERME SE COPIE COMME LE MONTANT. `bis` vide voudrait dire « offen »
    //  et effacerait la fin d engagement de la maison des que ce contrat
    //  serait elu. Et la Kuendigungsfrist reste a 0 : `kuendigungsDeadline`
    //  rend alors null, donc aucune pastille « ✂ kündbar bis » inventee.
    const posen = {
      partner: await feldSetzen(page, formSel, 'input:not([type="number"]):not([type="date"])', 0, partner),
      von: await feldSetzen(page, formSel, 'input[type="date"]', 0, heute),
      bis: await feldSetzen(page, formSel, 'input[type="date"]', 1, autoritaet.bis || ""),
      miete: await feldSetzen(page, formSel, 'input[type="number"]', 0, String(betrag)),
      nebenkosten: await feldSetzen(page, formSel, 'input[type="number"]', 1, "0"),
      kaution: await feldSetzen(page, formSel, 'input[type="number"]', 2, "0"),
      frist: await feldSetzen(page, formSel, 'input[type="number"]', 3, "0"),
    };
    const fehlend = Object.entries(posen).filter(([, r]) => !r.ok).map(([k, r]) => `${k}: ${r.grund}`);
    if (fehlend.length) {
      return { statut: "BLOCKED", lu: { posen, karten: vorher.karten.slice(0, 6) },
        grund: `le formulaire « + Neuer Vertrag » n offre pas ${fehlend.join(" · ")}` };
    }

    const t0 = await toasts(page);
    const anlegen = await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const k = [...document.querySelectorAll(".uk-karte")].find((x) => x.querySelector(".fgrid"));
      const b = k && k.querySelector("button.btn-prim");
      if (!b || b.disabled) return { ok: false, grund: "le bouton « Anlegen » de la carte « + Neuer Vertrag » est absent ou ferme" };
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
      return { ok: true, label: n(b.innerText) };
    });
    if (!anlegen.ok) return { statut: "BLOCKED", lu: { posen }, grund: anlegen.grund };

    const angelegt = await faktOderRefus(page, t0, async () => {
      const jetzt = await lesen();
      const k = jetzt && jetzt.karten.find((x) => x.name.includes(partner));
      return k ? { karte: k, anzahl: jetzt.karten.length } : null;
    }, 45, 1000);
    if (!angelegt.ok) {
      //  RIEN N A ETE CREE : c est le seul endroit ou la fonction peut encore
      //  rendre la main sans avoir a terminer quoi que ce soit.
      return { statut: angelegt.refus.length ? "BLOCKED" : "FAIL",
        lu: { haus: haus.name, partner, betrag, betrag_quelle: quelle,
          toasts: angelegt.toasts.map((t) => `${t.typ || "info"}: ${t.text}`), karten: (await lesen() || {}).karten },
        grund: angelegt.refus.length
          ? `la porte a refuse le Vertrag : ${refusText(angelegt)}`
          : `aucune carte « ${haus.name} · ${partner} » ${angelegt.sekunden} s apres « Anlegen » : l ecriture de la Verwaltung dans le domaine unterkunft ne se relit pas` };
    }
    const meine = angelegt.wert.karte;
    const aktivChip = meine.chips.find((c) => c.klasse.includes("green"));
    const geldChip = meine.geld;
    const betragOk = hatBetrag(geldChip || "", betrag);
    //  LA COPIE SE RELIT, ELLE AUSSI : meme somme, meme terme que l autorite
    //  doublee. Sans cela, « le loyer ne bouge pas » ne serait qu une
    //  intention ecrite en commentaire.
    const termOk = String(meine.bis || "") === String(autoritaet.bis || "");

    // ---------- ⏹ Vertrag beenden — le second geste de la carte ----------
    //  A PARTIR D ICI, AUCUN RETOUR ANTICIPE. Un contrat existe sur une maison
    //  du monde ; tant qu il n est pas Beendet, la fonction ne rend pas la
    //  main. La clotûre est donc une boucle, et son echec un FAIL qui NOMME ce
    //  qui reste — pas un BLOCKED qui s en remet a la lecture d un rapport.
    await schreibungenAbwarten(page, 45);
    const endeVersuche = [];
    let beendet = null;
    for (let i = 0; i < 3 && !beendet; i++) {
      const t1 = await toasts(page);
      const klickEnde = await page.evaluate((txt) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const k = [...document.querySelectorAll(".uk-karte")].find((x) => n((x.querySelector(".uk-name") || {}).innerText || "").includes(txt));
        if (!k) return { ok: false, grund: "la carte du contrat de la recette a disparu avant la clotûre" };
        const bs = [...k.querySelectorAll(".uk-akt button")].filter((b) => !b.disabled);
        //  ⏹ n est traduit par aucune langue — il suffit. PAS DE REPLI PAR
        //  RANG : `bs[1]` pressait `📅 Zahlungsplan bis heute` le jour ou
        //  l ordre des boutons changerait, c est a dire fabriquait un
        //  echeancier de loyers REELS sur une maison du monde, que la garde
        //  G8 interdit ensuite de retirer sans motif.
        const b = bs.find((x) => n(x.innerText).startsWith("⏹"));
        if (!b) return { ok: false, grund: "la carte n offre aucun bouton de clotûre (⏹ Vertrag beenden)",
          gesehen: bs.map((x) => n(x.innerText)) };
        b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
        return { ok: true, label: n(b.innerText), gesehen: bs.map((x) => n(x.innerText)) };
      }, partner);
      if (!klickEnde.ok) { endeVersuche.push({ i, grund: klickEnde.grund, gesehen: klickEnde.gesehen }); await warten(2500); continue; }

      const grundEnde = MOTIF("clotûre du contrat de controle, la maison retrouve son autorite d avant");
      const ja = await frageJa(page, { eingabe: grundEnde });
      if (!ja.ok) {
        await frageAbbrechen(page);
        endeVersuche.push({ i, grund: `la question « Vertrag beenden? » n a pas abouti : ${ja.grund}`, frage: ja.frage });
        await warten(2500); continue;
      }
      //  L etat se lit dans la PASTILLE (`.wchip.slate`) et dans la classe de
      //  la carte (`uk-karte-dim`), jamais dans le bouton qui propose l acte.
      const gelesen = await faktOderRefus(page, t1, async () => {
        const jetzt = await lesen();
        const k = jetzt && jetzt.karten.find((x) => x.name.includes(partner));
        return k && k.beendet ? { karte: k, anzahl: jetzt.karten.length } : null;
      }, 45, 1000);
      if (gelesen.ok) { beendet = { karte: gelesen.wert.karte, anzahl: gelesen.wert.anzahl, frage: ja.frage, toasts: gelesen.toasts, sekunden: gelesen.sekunden }; break; }
      endeVersuche.push({ i, frage: ja.frage, sekunden: gelesen.sekunden,
        grund: gelesen.refus.length
          ? `la porte a refuse la clotûre : ${refusText(gelesen)}`
          : `la carte ne porte pas la pastille « Beendet » (.wchip.slate) ${gelesen.sekunden} s apres le oui`,
        toasts: gelesen.toasts.map((t) => `${t.typ || "info"}: ${t.text}`) });
      await warten(2500);
    }
    await schreibungenAbwarten(page, 45);

    const lu = {
      haus: haus.name, haus_id: haus.id, partner, von: heute,
      autoritaet_kopiert: { name: autoritaet.name, von: autoritaet.von, bis: autoritaet.bis, geld: autoritaet.geld },
      betrag, betrag_quelle: quelle, betrag_am_schirm: geldChip, betrag_gelesen: betragOk,
      bis_gesetzt: autoritaet.bis || null, bis_am_schirm: meine.bis || null, term_gelesen: termOk,
      kuendigungsfrist_tage: 0,
      reiter: reiter.reiter, gewaehlt: reiter.label,
      karten_vorher: vorher.karten.length,
      angelegt: { name: meine.name, chips: meine.chips, fakten: meine.fakten, aktionen: meine.aktionen },
      aktiv_chip: aktivChip ? aktivChip.text : null,
      beenden_versuche: endeVersuche,
      frage_beenden: beendet ? beendet.frage : null,
      beendet: beendet ? beendet.karte : null,
      toasts: [...angelegt.toasts, ...(beendet ? beendet.toasts : [])].map((t) => `${t.typ || "info"}: ${t.text}`),
      gewartet_s: { anlegen: angelegt.sekunden, beenden: beendet ? beendet.sekunden : null },
      rest: "le contrat reste DOCUMENTE (regle 13 du module : un Vertrag ne se supprime pas). Beendet, il sort de vertragAktivAm ET de vertragsZeitraum : la maison retrouve exactement l autorite d avant, montant ET terme. Aucun Zahlungsplan n a ete engendre, donc aucune echeance, aucun euro.",
      nicht_lesbar: "les cloches « unterkunft_vertrag_beendet » partent aux profils UNTERKUNFT_VERTRAG_EMPFAENGER ; ce compte ne les relit pas",
    };
    if (!beendet) {
      return { statut: "FAIL",
        lu: { ...lu, karten: (await lesen() || {}).karten,
          rest: `LE CONTRAT « ${partner} » EST RESTE ACTIF sur ${haus.name} apres ${endeVersuche.length} tentative(s) de clotûre. Il a ete pose en COPIE de l autorite en place (${quelle}) : montant identique, terme identique (bis ${autoritaet.bis || "offen"}), Kuendigungsfrist 0 — la maison lit donc le meme euro et le meme terme qu avant. Il reste a le terminer (⏹ Vertrag beenden) ; la regle 13 interdit de le supprimer` },
        grund: `la clotûre n a pas abouti : ${endeVersuche.map((v) => v.grund).join(" · ")}` };
    }
    if (!betragOk) {
      return { statut: "FAIL", lu,
        grund: `le contrat cree et relu ne porte pas le montant pose : attendu ${eur(betrag)}, la carte a rendu « ${geldChip || "aucun montant"} »` };
    }
    if (!termOk) {
      return { statut: "FAIL", lu,
        grund: `le contrat cree et relu ne porte pas le TERME copie : attendu « ${autoritaet.bis || "offen"} », la carte a rendu « ${meine.bis || "offen"} » — pendant sa vie, ce contrat aurait dit de la maison une fin d engagement que personne n avait ecrite` };
    }
    return { statut: "PASS", lu };
  },
};

// ============================================================
//  LA COMMANDE DE LA RECETTE — fabriquer l objet du geste S89, et lui seul.
// ============================================================

/** La section 🛒 de l ecran PSA, telle qu un `evaluate` la retrouve. */
const BESTELL_SEK = "🛒";
const bestellFormularDa = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll(".sec")].find((s) => {
    const ic = s.querySelector(".sec-h > .sec-n");
    return ic && n(ic.innerText) === "🛒";
  });
  return !!(sec && sec.querySelector(".kf-item.blau .fp-form"));
});

/**
 * Ouvre le formulaire des Bestellungen et y depose LA commande de controle :
 * article LIBRE (aucun stock ne bouge), 1 piece, 0,00 €, statut « offen »,
 * datee du jour que la page voit. Sans livraison, elle n ecrit ni stock ni
 * Kostenposition — rien que l oracle attende.
 *
 * ③ TOUTE ECRITURE EST CANTONNEE A LA SECTION 🛒. Le formulaire d ARTICLE de
 * cet ecran porte exactement les memes prises (`.kf-item.blau .fp-form`,
 * `button.btn-prim`) et se rend AVANT celui des Bestellungen
 * (VerwaltungBereich l.2114 contre l.2178) : vise globalement, un ✎ laisse
 * ouvert sur une ligne de stock suffit pour que la recette ecrive un ARTICLE
 * DU MONDE, avec un bestand pris pour une menge. La racine 🛒 le rend
 * impossible, au lieu de s en remettre au hasard d un `<select>` manquant.
 *
 * Rend { ok, zeile, toasts, sekunden } ou { ok:false, ergebnis } — le verdict
 * tout fait, parce qu un refus doit nommer ce que l ecran offrait.
 */
async function bestellungAnlegen(page, { lesen, bezeichnung, lieferant, heute }) {
  const vorher = await lesen();
  const raus = (statut, lu, grund) => ({ ok: false, ergebnis: { statut, lu, grund } });

  if (!vorher || !vorher.formularOffen) {
    const auf = await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll(".sec")].find((s) => {
        const ic = s.querySelector(".sec-h > .sec-n");
        return ic && n(ic.innerText) === "🛒";
      });
      const b = sec && [...sec.querySelectorAll(".sec-h button")].find((x) => !x.disabled);
      if (!b) return { ok: false, grund: "aucun bouton actif dans l en-tete de la section 🛒 (« ＋ Bestellung »)" };
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
      return { ok: true, label: n(b.innerText) };
    });
    if (!auf.ok) return raus("BLOCKED", { vorher }, auf.grund);
  }
  const formular = await aufFaktWarten(page, bestellFormularDa, 15, 400);
  if (!formular.ok) {
    return raus("BLOCKED", { vorher },
      "le formulaire de Bestellung (.kf-item.blau .fp-form DANS la section 🛒) ne s est pas ouvert en 15 s");
  }

  const FORM = ".kf-item.blau .fp-form";
  //  Le formulaire s ouvre PRE-REGLE sur le premier article du stock
  //  (VerwaltungBereich l.2166) : on le remet sur « — frei (ohne
  //  Bestandsbuchung) — » (valeur "") pour qu aucun stock ne bouge, et le
  //  champ « Bezeichnung (frei) » parait alors.
  const artikelFrei = await selectSetzen(page, FORM, 0, { wert: "", sek: BESTELL_SEK });
  if (!artikelFrei.ok) {
    return raus("BLOCKED", { vorher, artikelFrei },
      `le select « Artikel » du formulaire des Bestellungen refuse la valeur libre : ${artikelFrei.grund}`);
  }
  await warten(400);

  //  Les champs se visent par leur TYPE dans le formulaire, jamais par leur
  //  libelle : l ordre est fixe dans le composant (Bezeichnung, Lieferant
  //  pour le texte ; Menge, Betrag pour les nombres ; Datum pour la date) et
  //  aucune langue ne le deplace.
  const posen = {
    bezeichnung: await feldSetzen(page, FORM, 'input:not([type="number"]):not([type="date"])', 0, bezeichnung, BESTELL_SEK),
    menge: await feldSetzen(page, FORM, 'input[type="number"]', 0, "1", BESTELL_SEK),
    lieferant: await feldSetzen(page, FORM, 'input:not([type="number"]):not([type="date"])', 1, lieferant, BESTELL_SEK),
    betrag: await feldSetzen(page, FORM, 'input[type="number"]', 1, "0", BESTELL_SEK),
    datum: await feldSetzen(page, FORM, 'input[type="date"]', 0, heute, BESTELL_SEK),
    status: await selectSetzen(page, FORM, 1, { wert: "offen", sek: BESTELL_SEK }),
  };
  const fehlend = Object.entries(posen).filter(([, r]) => !r.ok).map(([k, r]) => `${k}: ${r.grund}`);
  if (fehlend.length) {
    return raus("BLOCKED", { vorher, posen }, `le formulaire de Bestellung n offre pas ${fehlend.join(" · ")}`);
  }

  const t0 = await toasts(page);
  const speichern = await page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sec = [...document.querySelectorAll(".sec")].find((s) => {
      const ic = s.querySelector(".sec-h > .sec-n");
      return ic && n(ic.innerText) === "🛒";
    });
    if (!sec) return { ok: false, grund: "la section 🛒 a disparu avant l enregistrement" };
    const b = sec.querySelector(".kf-item.blau button.btn-prim");
    if (!b || b.disabled) return { ok: false, grund: "le bouton « Speichern » du formulaire des Bestellungen est absent ou ferme" };
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
    return { ok: true, label: n(b.innerText) };
  });
  if (!speichern.ok) return raus("BLOCKED", { vorher, posen }, speichern.grund);

  //  LE FAIT, C EST LA LIGNE — pas le clic, pas le compteur d en-tete
  //  (REZEPTE §7.17). Et le refus de la porte se releve PENDANT l attente
  //  (⑥), pas 45 s plus tard quand le toast a disparu.
  const angelegt = await faktOderRefus(page, t0, async () => {
    const jetzt = await lesen();
    const z = jetzt && jetzt.zeilen.find((x) => x.artikel.includes(bezeichnung));
    return z ? { zeile: z, anzahl: jetzt.anzahl } : null;
  }, 45, 1000);
  if (!angelegt.ok) {
    return raus(angelegt.refus.length ? "BLOCKED" : "FAIL",
      { vorher, bezeichnung, toasts: angelegt.toasts.map((t) => `${t.typ || "info"}: ${t.text}`), nachher: await lesen() },
      angelegt.refus.length
        ? `la porte a refuse la Bestellung de la recette : ${refusText(angelegt)}`
        : `aucune ligne « ${bezeichnung} » dans la table des Bestellungen apres ${angelegt.sekunden} s — la precondition du geste 🗑/↩ n existe pas`);
  }
  return { ok: true, zeile: angelegt.wert.zeile, toasts: angelegt.toasts, sekunden: angelegt.sekunden };
}

// ============================================================
//  LE DATENCENTER — ce que les deux fonctions S90 partagent : atteindre
//  l ecran, lire ses lignes, ouvrir et refermer la boite de controle.
//  Ecrit ici, en bas, pour que la table des gestes se lise d abord.
// ============================================================

/** Les lignes du centre, telles que l ecran les rend. L id du document se lit
 *  sur le bouton « 🔍 Prüfen » (`data-testid="pruefen-<id>"`), l etat dans le
 *  `<select>` de la colonne « Stand », la note dans
 *  `[data-testid="stand-notiz-<id>"]`. Aucun mot traduit n entre ici. */
const datencenterLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll(".sec")].find((s) => {
    const ic = s.querySelector(".sec-h > .sec-n");
    return ic && n(ic.innerText) === "🗄";
  });
  if (!sec) return null;
  const zeilen = [];
  for (const tr of sec.querySelectorAll("table tbody tr")) {
    const knopf = tr.querySelector('button[data-testid^="pruefen-"]');
    if (!knopf) continue;
    const id = String(knopf.getAttribute("data-testid") || "").replace(/^pruefen-/, "");
    const tds = [...tr.querySelectorAll("td")];
    const sel = tr.querySelector("td select");
    const notiz = tr.querySelector('[data-testid^="stand-notiz-"]');
    zeilen.push({
      id,
      kategorie: n((tds[0] || {}).innerText || ""),
      name: n((tds[1] || {}).innerText || ""),
      bezug: n((tds[2] || {}).innerText || ""),
      datum: n((tds[3] || {}).innerText || ""),
      von: n((tds[4] || {}).innerText || ""),
      stand: sel ? String(sel.value || "") : null,
      standText: sel && sel.options[sel.selectedIndex] ? n(sel.options[sel.selectedIndex].text) : null,
      notiz: notiz ? n(notiz.innerText).replace(/^✎\s*/, "") : "",
    });
  }
  const leiste = [...sec.querySelectorAll(".dz-leiste")][0];
  return {
    titel: n((sec.querySelector(".sec-t") || {}).innerText || ""),
    bilanz: [...sec.querySelectorAll(".kpi")].map((k) => ({
      wert: n((k.querySelector(".kv") || {}).innerText || ""),
      label: n((k.querySelector(".kl") || {}).innerText || ""),
    })),
    leiste: leiste ? [...leiste.querySelectorAll("button")].map((b) => ({ text: n(b.innerText), gedrueckt: b.getAttribute("aria-pressed") === "true" })) : [],
    zeilen,
    leer: n((sec.querySelector(".empty") || {}).innerText || "") || null,
    laedt: !!sec.querySelector(".vw-skel"),
  };
});

/** Atteint le Datencenter, ouvre la portee la plus large qui donne des lignes,
 *  et rend { ok, zeilen, bilanz, leiste }. Un echec nomme ce qu il a vu. */
async function datencenterOeffnen(page, o) {
  const nav = await zuAnsicht(page, o, "PLANUNG", "Datencenter", "datencenter");
  if (!nav.ok) return { ok: false, lu: { aktiv: nav.aktiv }, grund: nav.grund };

  const da = await aufFaktWarten(page, async () => {
    const s = await datencenterLesen(page);
    return s && !s.laedt ? s : null;
  }, 30, 700);
  if (!da.ok) {
    return { ok: false,
      lu: { aktiv: nav.aktiv, sektionen: await sektionsTitel(page), text: await schirmText(page, 700) },
      grund: "l ecran atteint ne rend aucune section dont l en-tete porte le pictogramme 🗄 (DATENCENTER) en 30 s" };
  }
  let stand = da.wert;

  //  Le filtre « Nur unerledigte » cacherait la ligne des qu on la passe en
  //  « bearbeitet » : on le releve d abord, pour ne pas prendre une ligne
  //  filtree pour une ligne perdue. Les trois boutons de cette barre sont dans
  //  un ordre fixe (Mein Bereich, Ganzes Haus, Nur unerledigte).
  if (stand.leiste[2] && stand.leiste[2].gedrueckt) {
    await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll(".sec")].find((s) => {
        const ic = s.querySelector(".sec-h > .sec-n");
        return ic && n(ic.innerText) === "🗄";
      });
      const b = sec && [...sec.querySelectorAll(".dz-leiste")][0].querySelectorAll("button")[2];
      if (b) b.click();
    });
    await warten(900);
    stand = (await datencenterLesen(page)) || stand;
  }
  //  « Mein Bereich » d abord — c est la portee de la fiche (les categories
  //  reservees a la Verwaltung). Vide, on ouvre la maison entiere plutot que
  //  de conclure a une absence.
  if (!stand.zeilen.length) {
    await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll(".sec")].find((s) => {
        const ic = s.querySelector(".sec-h > .sec-n");
        return ic && n(ic.innerText) === "🗄";
      });
      const b = sec && [...sec.querySelectorAll(".dz-leiste")][0].querySelectorAll("button")[1];
      if (b) b.click();
    });
    await warten(1200);
    const weiter = await aufFaktWarten(page, async () => {
      const s = await datencenterLesen(page);
      return s && !s.laedt && s.zeilen.length ? s : null;
    }, 25, 800);
    stand = weiter.ok ? weiter.wert : ((await datencenterLesen(page)) || stand);
  }
  return { ok: true, zeilen: stand.zeilen, bilanz: stand.bilanz, leiste: stand.leiste, titel: stand.titel };
}

/** Ouvre la boite « Dokument prüfen » d une piece et rend ce qu elle porte. */
async function pruefDialogOeffnen(page, dokId) {
  const clic = await page.evaluate((id) => {
    const b = document.querySelector(`button[data-testid="pruefen-${CSS.escape(id)}"]`);
    if (!b || b.disabled) return { ok: false, grund: `aucun bouton actif [data-testid="pruefen-${id}"] sur la ligne` };
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
    return { ok: true };
  }, dokId);
  if (!clic.ok) return { ok: false, grund: clic.grund };
  const auf = await aufFaktWarten(page, (p) => p.evaluate(() => !!document.querySelector('[data-testid="pruef-status"]')), 20, 400);
  if (!auf.ok) return { ok: false, grund: "la boite « Dokument prüfen » ne s est pas ouverte en 20 s ([data-testid=\"pruef-status\"] absent)" };
  const dialog = await page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const m = document.querySelector(".modal-bg");
    if (!m) return null;
    const st = m.querySelector('[data-testid="pruef-status"]');
    const no = m.querySelector('[data-testid="pruef-notiz"]');
    const an = m.querySelector('[data-testid^="pruef-anfordern-"]');
    const gu = m.querySelector('[data-testid="pruef-gueltig"]');
    const chip = m.querySelector(".wchip");
    return {
      titel: n((m.querySelector(".modal-h b") || {}).innerText || ""),
      text: n(m.innerText).slice(0, 500),
      gueltigBis: gu ? n(gu.innerText) : null,
      standChip: chip ? { text: n(chip.innerText), klasse: String(chip.className || "") } : null,
      status: st ? String(st.value || "") : null,
      notiz: no ? String(no.value || "") : null,
      anfordern: !!an,
      anfordernTestId: an ? an.getAttribute("data-testid") : null,
      knoepfe: [...m.querySelectorAll(".m-actions button")].map((b) => n(b.innerText)),
    };
  });
  return { ok: true, dialog };
}

/**
 * Repose l etat ET la note d origine d une piece, puis LES RELIT dans la boite.
 *
 * DEUX REGLES, APPRISES A LA REVUE DU 17.09 :
 *  ① la mesure se fait sur la `value` BRUTE des deux champs, jamais sur le
 *    texte de la ligne : un `innerText` normalise a deja perdu les retours a
 *    la ligne d une note libre, et « reposer » cette version aplatie serait
 *    encore une ecriture — `statusSetzen` la journalise comme un changement ;
 *  ② la NOTE compte autant que l etat. Une remise en etat qui ne verifie que
 *    le Bearbeitungsstand laisse la note de controle sur la piece et se dit
 *    quand meme reussie : c est le clic pris pour l effet, applique au menage.
 *
 * Rend { ok, grund, gelesen, soll, versuche }.
 */
async function standZuruecklegen(page, dokId, vorher, versuche = 2) {
  const sollNotiz = String(vorher.notiz || "");
  let letzter = "aucune tentative";
  for (let i = 0; i < versuche; i++) {
    const auf = await pruefDialogOeffnen(page, dokId);
    if (!auf.ok) { letzter = auf.grund; await warten(1500); continue; }
    const st = await selectSetzen(page, '[data-testid="pruef-status"]', null, { wert: vorher.stand });
    const no = await feldSetzen(page, ".modal-bg", '[data-testid="pruef-notiz"]', 0, sollNotiz);
    if (!st.ok || !no.ok) {
      letzter = [st.grund, no.grund].filter(Boolean).join(" · ");
      await pruefDialogSchliessen(page); await warten(1200); continue;
    }
    const clic = await page.evaluate(() => {
      const b = document.querySelector('[data-testid="pruef-speichern"]');
      if (!b || b.disabled) return false;
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
      return true;
    });
    if (!clic) {
      letzter = "le bouton [data-testid=\"pruef-speichern\"] est absent ou ferme";
      await pruefDialogSchliessen(page); await warten(1200); continue;
    }
    await aufFaktWarten(page, (p) => p.evaluate(() => !document.querySelector(".modal-bg")), 20, 400);
    await schreibungenAbwarten(page, 45);

    //  LA PREUVE : on ROUVRE la boite et on relit les deux champs bruts.
    const kontrolle = await pruefDialogOeffnen(page, dokId);
    if (!kontrolle.ok) { letzter = `la boite ne se rouvre pas pour la relecture : ${kontrolle.grund}`; await warten(1200); continue; }
    const d = kontrolle.dialog || {};
    const gelesen = { stand: d.status == null ? null : String(d.status),
      notiz: d.notiz == null ? "" : String(d.notiz) };
    await pruefDialogSchliessen(page);
    if (gelesen.stand === String(vorher.stand) && gelesen.notiz === sollNotiz) {
      return { ok: true, versuche: i + 1, gelesen, soll: { stand: vorher.stand, notiz: sollNotiz } };
    }
    letzter = `la boite relit « ${gelesen.stand} » · note « ${gelesen.notiz} » la ou l origine disait « ${vorher.stand} » · note « ${sollNotiz} »`;
    await warten(1200);
  }
  return { ok: false, grund: letzter, soll: { stand: vorher.stand, notiz: sollNotiz } };
}

/** Referme la boite sans rien ecrire : le premier bouton de `.m-actions` est
 *  « Abbrechen » (DokumentPruefDialog l.138) ; a defaut la croix `.m-x`. */
async function pruefDialogSchliessen(page) {
  await page.evaluate(() => {
    const m = document.querySelector(".modal-bg");
    if (!m) return;
    const b = m.querySelector(".m-actions button.btn-ghost") || m.querySelector(".m-x");
    if (b) b.click();
  });
  await aufFaktWarten(page, (p) => p.evaluate(() => !document.querySelector(".modal-bg")), 10, 300);
  await warten(300);
}
