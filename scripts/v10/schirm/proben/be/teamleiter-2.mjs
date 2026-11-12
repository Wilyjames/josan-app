// ============================================================
//  BLOC BE · teamleiter · lot 2 — 10 fonction(s) du document.
//
//  Chaque cle de GESTE est une ANCRE du document d Abbildung. La fonction
//  joue cette fonction-la a l ecran, RELIT ce qu elle vient de poser, et
//  rend { statut, lu, grund } : PASS seulement quand l ecran redit le fait,
//  FAIL quand il le contredit, BLOCKED quand l ecran n offre pas le geste.
//
//   S57  teamleiter-ziel-pruefung  Ziele › Prüfung (Abschließen / Unzureichend d'une Rückmeldung)
//   S57  teamleiter-ziel-verdict-manuel  Ziele › erreicht / verfehlt / offen (verdict direct, sans Rückmeldung)
//   S57  teamleiter-ziel-loeschen  Ziele › 🗑 Ziel löschen
//   S58  teamleiter-berichte-lesen  Koordination › Berichte der Abteilungen — lesen
//   S58  teamleiter-berichte-archiv  Koordination › Berichte — archivieren / wiederherstellen
//   S58  teamleiter-ueberwachung-abteilungen  Überwachung › toutes les Abteilungen (tableau + clic-through)
//   S58  teamleiter-ueberwachung-zugewiesen  Überwachung › tâches assignées (avancée & Organisation)
//   S59  teamleiter-eskalation-aufgabe-fallige  Aufgaben › escalade automatique (24 h sans réponse)
//   S59  teamleiter-praesenz-kontrolle  Durchführung › Präsenz-Kontrolle (l'appel du chantier)
//   S59  teamleiter-durchfuehrung-abschluss  Durchführung › Schicht durchgeführt / nicht durchgeführt (Ausfall)
// ============================================================
//
//  CE QUI GUIDE CE LOT, ecrit une fois pour les dix gestes.
//
//  1. UN STATUT SE LIT DANS SA PASTILLE, JAMAIS DANS UN BOUTON. La ligne d un
//     Ziel porte SIX boutons dont cinq commencent par un signe (✓ Abschließen,
//     ✓ erreicht, ✗ verfehlt, ↺ offen, 🗑) : chercher « erreicht » dans la
//     ligne attraperait le bouton qui PROPOSE le verdict. L etat se lit donc
//     sur la CLASSE de la carte — `ZielBlock` ecrit `"kf-item " + si.farbe`
//     (TeamleiterBereich.jsx:985) avec gruen=erreicht, rot=verfehlt,
//     blau=gemeldet, orange=unzureichend, grau=offen — et jamais sur un mot.
//     Meme regle cote Durchfuehrung : `DURCH_META` donne green / red / slate
//     a la pastille (durchfuehrung/logic.js:40-44).
//
//  2. LA LANGUE DE L ECRAN N EST PAS UNE PREUVE. Tous ces libelles passent par
//     tt(). On vise donc une CLASSE, un data-testid ou un SIGNE :
//       · les sections     → leur `.sec-n` (🎯 🚨 📥 🗂 🏢 👁️ ⚖️ ＋ 📋 ⚖)
//       · un Ziel          → `.kf-item.<farbe>`, ses `.kf-chip`, ses boutons
//                            distingues par leur PREMIER signe (✓ ↩ ✗ ↺ 🗑)
//       · un Bericht       → [data-testid="bericht-status"], ="bericht-gelesen",
//                            ="bericht-filter"
//       · la surveillance  → `.koo-tbl table`, `.koo-liste-w`, `.koo-wartet`
//       · les cloches      → `button.nbell`, `.nc-item.p-kritisch`, `.nc-t`
//       · la Praesenz      → `.pkx-card`, `.pk-zeile`, `.pk-status .wchip`,
//                            `.pkx-ist input`, `.pkx-actions`
//       · la boite         → `.modal-bg .modal.frage-box`, `.m-actions .btn-prim`
//     Un Ziel, un Bericht et une Baustelle portent en revanche un NOM qui n est
//     jamais traduit : c est par lui qu on retrouve sa ligne.
//
//  3. ON MESURE L EFFET, JAMAIS LE CLIC. Les boites de la maison (frage) que
//     ce lot traverse : « Ziel als erledigt melden? », « Ziel zurückgeben? »
//     (Unzureichend), « Ziel abschließen? », « Ziel löschen? » et « Bericht
//     wiederherstellen? ». Le clic sur le bouton de la ligne n OUVRE
//     qu une question. Chaque geste confirme DANS la boite, puis relit la
//     ligne jusqu a ce que le fait paraisse. Et la garde d un champ Pflicht
//     n est pas seulement LUE, elle est JUGEE : `boxDurchlaufen({pflicht:true})`
//     echoue quand le bouton `.btn-prim` est deja ouvert AVANT toute saisie
//     (zielUnzureichendFrage, « Bericht wiederherstellen? » et, depuis le
//     23.09.2026, « Ziel löschen? » le sont ; zielMeldenFrage ne l est pas, sa
//     note est facultative — on n invente pas une obligation que la porte ne
//     pose pas).
//     23.09.2026 · LE MOTIF OBLIGATOIRE. « Ziel löschen? » a gagne son champ
//     « Grund der Löschung (Pflicht) » : le clic sur 🗑 ouvrait une boite que
//     ce lot validait a vide, et le bouton y serait desormais reste ferme.
//     `boxDurchlaufen` ne suppose plus rien — il LIT la boite et remplit ce
//     qu elle porte, motif ET mot (les deux champs partagent `.frage-voll` et
//     ne se distinguent que par leur structure). Le motif ecrit est la MARQUE
//     du lot : « BE-TL · <ancre> · <jour de la page> · BE2609 Lauf <tampon> ».
//     Ce que la garde impose devient ainsi la trace qui rend ces gestes
//     reconnaissables au Verlauf, et donc rejouables sans se dupliquer.
//     Aucune des QUATRE boites nouvelles du 23.09 (Bestätigung du plan, LN
//     « Vorschlag ablehnen », Kraftstoff « Zuordnung aufheben », Lohn « Fall
//     wieder öffnen ») n est touchee par ce lot, et aucun de ses gestes ne
//     supprime une Aufgabe : rien a reparer de ce cote-la.
//
//  4. LES PRECONDITIONS SE FABRIQUENT A L ECRAN, ET ELLES REPARTENT. Quatre de
//     ces fonctions exigent un objet que le monde des quatorze jours ne porte
//     pas : un Ziel a juger, un Ziel a rendre, un Ziel a effacer, un Bericht a
//     lire, ranger et restaurer. Ils naissent ici, par les ecrans de la maison
//     (Ziele › ＋ Ziel anlegen ; Meine Aufgaben › BERICHT AN DIE LEITUNG),
//     jamais par la base, et ils portent le tampon LAUF. Le Ziel est pose SUR
//     l Abteilung « teamleiter » : le meme compte est alors le poseur
//     (darfZielPruefen) ET le service vise (darfZielMelden, KOORD_UEBER ne
//     contenant que chefin et master) — c est la seule maniere de jouer la
//     boucle Rückmeldung → Prüfung sous un seul profil.
//     A LA FIN DE CHAQUE GESTE, ce qu il a seme repart : les Ziele par leur
//     🗑 (sinon ils entreraient dans `zielFortschritt`, le taux d atteinte que
//     la GF relit), les Berichte par « 🗂 Archivieren » — ce profil n a PAS le
//     🗑 sur un Bericht, c est le bord meme de la fiche, et ranger est le seul
//     retrait qu il ait. Le rangement est un BEST-EFFORT : il ne change aucun
//     verdict, et `lu.aufgeraeumt` dit ce qu il a fait.
//     La DATE de ces objets vient de l horloge de la PAGE, lue a l ecran
//     (`seitenTag`), jamais d une constante : ZieleTab n affiche que la periode
//     du jour courant, et un Ziel pose sur un autre jour serait enregistre
//     puis invisible.
//
//  5. AUCUN FAIT DE LA CAMPAGNE N EST TOUCHE (ordre du 13.09 et §7.10 du
//     contrat : le sol du monde fait foi). Une recette defait ce qu ELLE a
//     fabrique ; elle n ecrit rien sur un objet TROUVE — ni pour jouer la
//     fonction, ni pour se fabriquer une precondition, ni pour faire le
//     menage. Les deux fonctions de la Durchführung n ont, elles, aucun objet
//     a elles : une Schicht ne se seme pas depuis ces ecrans. Leurs ecritures
//     tomberaient donc toutes sur le monde des quatorze jours —
//       · « ✓ Durchgeführt » est la decision qui COMMANDE LA PAIE ;
//       · « ↩ Feststellung zurücknehmen » ne change pas un etat, il SUPPRIME
//         l entree (repository.js : `if (status === "offen") delete …`), avec
//         son auteur, son heure et son motif, que rien ne sait reposer ;
//       · « 🟢 anwesend » efface le motif d une absence constatee (« Krank
//         (AU) » ./. « unentschuldigt ») et il n existe aucun etat « sans
//         constat » a remettre ;
//       · « 🔒 Kontrolle abschließen » puis « ↩ wieder öffnen » EFFACE l entree
//         de contrôle trouvee — la confirmation de l Einsatzleiter, son nom et
//         son horodatage.
//     Ces deux fonctions RELISENT donc tout ce que la fiche annonce, n ecrivent
//     rien, et rendent BLOCKED en nommant ce qui manque : une Schicht a elles.
//     Un BLOCKED honnete vaut mieux qu un vert paye par une donnee detruite.
// ============================================================
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { warten, schreibungenAbwarten } from "../_vt2609-kampagne.mjs";
import { naviZu } from "../_a9-navi.mjs";
import { waehlen, lireWahl, wahlOptionenLesen } from "../_hauswahl.mjs";

// 09.10.2026, audit lot 1 : les listes de Teamleiter-Bereich sont des
// JosanWahl (clause 459) : Periode et Abteilung du formulaire de Ziel
// (TeamleiterBereich.jsx l.1293, l.1299), Abteilung et Priorität de
// l Aufgabe (l.531, l.536). Leurs valeurs ne sont plus dans le DOM : le
// RANG les porte, dans l ordre des catalogues de koordination/logic.js
// (KOORD_ROLLEN l.33, TODO_PRIO l.78), derriere l option vide quand il y
// en a une.
const TL2_KOORD_ROLLEN = ["einsatzleiter", "statistiker", "lohn", "kraftstoff", "fuhrpark", "verwaltung", "material", "lnb", "teamleiter", "chefin", "master"];
const TL2_PERIODE = ["tag", "woche"];
/** Pose un champ texte, date ou zone de texte de `wurzel`, dans son propre
 *  appel : le formulaire de Ziel ecrit `setForm({ ...form, x })`, la forme
 *  que be/projektmanager-1 (en-tete, point 4) a mesuree comme piege quand
 *  plusieurs champs partent du meme bloc synchrone. Un appel par champ
 *  laisse React rendre entre deux, comme un doigt. */
const tl2FeldSetzen = (page, wurzel, sel, wert) => page.evaluate(({ wurzel, sel, wert }) => {
  const f = document.querySelector(wurzel);
  const el = f && f.querySelector(sel);
  if (!el) return false;
  const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  el.scrollIntoView({ block: "center", behavior: "instant" });
  el.focus();
  Object.getOwnPropertyDescriptor(proto, "value").set.call(el, String(wert));
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  return el.value === String(wert);
}, { wurzel, sel, wert });
// 24.09.2026 — la fenetre de la sequence finale : Präsenz-Kontrolle et
// Durchführung s y jouent pour de vrai, la restauration de la photo A est
// leur retour.
import { fensterPruefen } from "./_schluss-fenster.mjs";

// Le tampon de CE lancement : les objets fabriques ici en portent la marque,
// pour qu un second lancement ne se marche pas dessus et qu aucun objet de la
// campagne ne soit jamais confondu avec l un d eux.
const LAUF = new Date().toISOString().slice(5, 19).replace(/[-:T]/g, "");
// Le jour du lauf BE, tel que le lanceur le pose. Ce n est plus qu un REPLI :
// la date des objets semes se lit sur l horloge de la PAGE (`seitenTag`), la
// seule que ZieleTab consulte (`zieleDerPeriode(ko.ziele,"tag",new Date()…)`).
// Un Ziel pose sur un autre jour que celui de la page est enregistre, puis
// invisible : la precondition rendrait BLOCKED en laissant un residu derriere
// elle.
const TAG_REPLI = "2026-10-07";

const NOM_ZIEL_PRUEF = `BE-TL Ziel Pruefung ${LAUF}`;
const NOM_ZIEL_URTEIL = `BE-TL Ziel Urteil ${LAUF}`;
const NOM_ZIEL_LOESCH = `BE-TL Ziel Loeschen ${LAUF}`;
const NOM_BERICHT_LESEN = `BE-TL Lagebericht lesen ${LAUF}`;
const NOM_BERICHT_ARCHIV = `BE-TL Lagebericht archivieren ${LAUF}`;

// ------------------------------------------------------------
//  24.09.2026 — LE ZIEL « BE-TL Ziel EL », SEME PAR CE LOT POUR UN AUTRE.
//  L ancre einsatzleiter-todos-ziele-bericht (lot einsatzleiter-5) lit les
//  Ziele de SON Abteilung et en rend un « ✓ Erledigt melden » ; elle ne
//  touche qu un Ziel dont le titre porte « BE-TL Ziel EL ». Le seul profil
//  qui puisse le poser pour l Abteilung einsatzleiter est celui qui a
//  « ＋ Ziel anlegen » : le teamleiter. Le semoir vit donc ici, dans la table
//  SAAT (fin de fichier), et son retrait aussi : l Abteilung n a aucun
//  retrait de sa Rückmeldung, le poseur seul a le 🗑.
// ------------------------------------------------------------
const ZIEL_EL = (tag) => `BE-TL Ziel EL ${tag}`;
const ZIEL_EL_KONSUMENT = { profil: "einsatzleiter", anker: "einsatzleiter-todos-ziele-bericht" };
const ZIEL_SEK = 240;
/** Le dernier verdict d une ancre, lu dans le registre append-only de son
 *  profil (docs/AUTOPILOT/VT2609/PROBE/BEWEIS-BE-<profil>.jsonl). Rend null
 *  quand le registre manque ou ne nomme pas l ancre. Lecture seule. */
function letzterVerdikt(profil, anker) {
  try {
    const datei = fileURLToPath(new URL(`../../../../../docs/AUTOPILOT/VT2609/PROBE/BEWEIS-BE-${profil}.jsonl`, import.meta.url));
    if (!existsSync(datei)) return null;
    let letzte = null;
    for (const zeile of readFileSync(datei, "utf8").split("\n")) {
      if (!zeile.trim()) continue;
      let x = null;
      try { x = JSON.parse(zeile); } catch { continue; }
      const a = (x && ((x.ref && x.ref.anker) || x.anker)) || null;
      if (a === anker) letzte = x.statut || null;
    }
    return letzte;
  } catch { return null; }
}
/** 24.09.2026 — LA DECISION N°30 DU PUPITRE, NOMMEE LA OU ELLE BLOQUE. */
const ENTSCHEIDUNG_30 = "DECISION DU PUPITRE n°30 (rapport de conception) : une Aufgabe ne peut avoir plus de 24 h que si elle est posee a une AUTRE horloge — be-lauf fixe la page a `${TAG}T10:00:00+02:00` a chaque lancement, et `createdAt` est pris a cette horloge. Il faut autoriser une passe de semis `be-lauf --profil teamleiter --uhr 2026-10-06T08:00:00+02:00` (ou jouer cette ancre a une horloge posterieure) : a trancher par le propriétaire";

// ------------------------------------------------------------
//  LES OUTILS DE CE LOT. Tout ce qui lit vise une classe, jamais un mot.
// ------------------------------------------------------------

/** Attend qu une lecture de page devienne vraie ; rend la derniere valeur lue.
 *  §7.7 du contrat : on attend le FAIT, jamais une duree devinee. */
async function bisWahr(lire, pruefen, sekunden = 20) {
  const fin = Date.now() + sekunden * 1000;
  let letzte = null;
  for (;;) {
    try { letzte = await lire(); } catch { letzte = null; }
    if (letzte != null && pruefen(letzte)) return { ok: true, wert: letzte };
    if (Date.now() > fin) return { ok: false, wert: letzte };
    await warten(400);
  }
}

/** Le jour de l HORLOGE DE LA PAGE, en date locale — exactement la clef que
 *  `periodenKey(iso,"tag")` calcule (getFullYear/getMonth/getDate). C est elle
 *  qui decide de ce que ZieleTab montre, pas l horloge de ce script. */
async function seitenTag(page) {
  try {
    const t = await page.evaluate(() => {
      const d = new Date(); const p = (n) => String(n).padStart(2, "0");
      return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
    });
    return /^\d{4}-\d{2}-\d{2}$/.test(t) ? t : TAG_REPLI;
  } catch { return TAG_REPLI; }
}

/** Atteint un ecran par le menu lateral et rend le verdict de navigation. */
async function zumSchirm(page, o, gruppe, eintrag, vue) {
  const r = await naviZu(page, o, gruppe, eintrag, { vue });
  await warten(700);
  return r;
}

const zuKoord = (page, o) => zumSchirm(page, o, "KOORDINATION", "Koordination", "koord");
const zuZiele = (page, o) => zumSchirm(page, o, "KOORDINATION", "Ziele", "ziele");
const zuAlleAufgaben = (page, o) => zumSchirm(page, o, "KOORDINATION", "Alle Aufgaben", "todosall");
const zuUeberwachung = (page, o) => zumSchirm(page, o, "KOORDINATION", "Überwachung", "ueberwachung");
const zuMeineAufgaben = (page, o) => zumSchirm(page, o, "MEINE AUFGABEN", "Meine Aufgaben", "todos");
const zuDurchfuehrung = (page, o) => zumSchirm(page, o, "KOMMUNIKATION", "Durchführung", "durchfuehrung");

/** Attend qu une section portant ce signe dans son `.sec-n` soit RENDUE.
 *  La Koordination s ouvre sur un squelette (`KoordSkelett`) tant que le
 *  magasin charge : agir avant lui rendrait « section absente » sur un ecran
 *  parfaitement sain — un rouge d instrument, jamais un defaut de l app. */
const sektionAbwarten = (page, zeichen, sekunden = 25) => bisWahr(
  () => page.evaluate((z) => [...document.querySelectorAll("section.sec .sec-n")]
    .some((x) => (x.innerText || "").includes(z)), zeichen),
  (x) => x === true, sekunden);

/** L entree active de la barre laterale : son libelle (traduit) et sa vue
 *  (jamais traduite, posee le 06.09). Quand la vue est la, c est elle qui
 *  tranche. */
const aktivesMenue = (page) => page.evaluate(() => {
  const b = document.querySelector(".side-grp-items button.on");
  if (!b) return { text: null, vue: null };
  return {
    // 17.09.2026 — le badge de compte est COLLE au libelle (« Rechnungen52 ») :
    // \s+ exigeait un espace et lisait l entree comme absente. \s* le retire
    // dans les deux cas ; aucun libelle de la maison ne finit par un chiffre.
    text: (b.innerText || "").replace(/\s+/g, " ").trim().replace(/\s*\d+$/, ""),
    vue: b.getAttribute("data-view") || null,
  };
});

// ---- La boite de la maison (components/Bestaetigen.jsx) -------------------

//  23.09.2026 — LA BOITE DEMANDE DESORMAIS UN MOTIF.
//
//  Les confirmations destructrices de la maison ont gagne un champ « Grund »
//  OBLIGATOIRE (Bestaetigen.jsx, bloc `eingabe`). Deux champs portent alors la
//  MEME classe `.frage-voll`, et aucun libelle ne les separe — tout passe par
//  tt(), et la maison parle six langues. Le discriminateur est STRUCTUREL :
//    · le MOTIF est un <textarea>, ou un <input> SANS autocapitalize ;
//    · le MOT (`wort`) est toujours un <input autocapitalize="characters">,
//      dont le `placeholder` EST le mot a taper ;
//    · dans le DOM, le bloc du motif precede toujours celui du mot.
//  Le champ du secret (`geheimnis`), lui, ne porte pas `.frage-voll` : il vit
//  dans `.frage-geheim` et ne peut pas etre confondu.
//
//  CE QUE LE MOTIF CONTIENT, ET POURQUOI. La marque de ce lot, l ancre du
//  geste et le jour joue. Le champ obligatoire devient ainsi une TRACE : au
//  Verlauf comme sur les cartes, chaque geste destructeur de cette recette se
//  reconnait, et un second tour retrouve SON propre geste au lieu d en poser
//  un autre. Ce qu une garde impose, on s en sert.

/** Le jour de la page, lu une fois pour tout le lancement. */
let TAG_DER_SEITE = null;
async function gespielterTag(page) {
  if (TAG_DER_SEITE) return TAG_DER_SEITE;
  TAG_DER_SEITE = await seitenTag(page);
  return TAG_DER_SEITE;
}

/** La marque que ce lot laisse dans tout champ « Grund » qu il remplit. */
const marke = (anker, tag) => `BE-TL · ${anker || "bloc BE"} · ${tag || TAG_REPLI} · BE2609 Lauf ${LAUF}`;

/** Ce que la personne a sous les yeux dans la boite ouverte, CHAMPS COMPRIS. */
const boxLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const m = document.querySelector(".modal-bg .modal.frage-box");
  if (!m) return null;
  const ok = m.querySelector(".m-actions .btn-prim");
  const felder = [...m.querySelectorAll(".frage-blk .frage-voll")];
  // Le champ du MOT se reconnait a son attribut, jamais a son libelle.
  const wortFeld = felder.find((f) => f.tagName === "INPUT"
    && String(f.getAttribute("autocapitalize") || "").toLowerCase() === "characters");
  const grundFeld = felder.find((f) => f !== wortFeld);
  const voll = (el) => !!el && !!String(el.value || "").trim();
  return {
    kopf: n((m.querySelector(".modal-h") || {}).innerText),
    text: n((m.querySelector(".frage-t") || {}).innerText),
    details: n((m.querySelector(".frage-det") || {}).innerText),
    okLabel: n((ok || {}).innerText),
    okFrei: !!ok && !ok.disabled,
    okTitel: ok ? (ok.getAttribute("title") || "") : "",
    // `hatEingabe` a toujours designe LE CHAMP DU MOTIF dans ce lot : il ne
    // doit pas devenir vrai parce qu une boite demande un mot.
    hatEingabe: !!grundFeld,
    grundFeld: grundFeld ? {
      art: grundFeld.tagName.toLowerCase(),
      label: n(grundFeld.getAttribute("aria-label")),
      gefuellt: voll(grundFeld),
    } : null,
    wortFeld: wortFeld ? {
      wort: wortFeld.getAttribute("placeholder") || "",
      label: n(wortFeld.getAttribute("aria-label")),
      gefuellt: voll(wortFeld),
    } : null,
  };
});

/** Remplit TOUT ce que la boite demande : le motif (avec la marque du lot) et,
 *  s il existe, le mot exige — que la boite donne elle-meme en `placeholder`.
 *  Ces champs sont CONTROLES par React : poser `.value` ne suffit pas, il faut
 *  le setter natif du prototype puis un `input` qui bouillonne (le geste de
 *  `feldSetzen`, _rz-el-gemeinsam.mjs). */
const boxFelderFuellen = (page, grundText) => page.evaluate((g) => {
  const setze = (el, w) => {
    const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    el.focus();
    Object.getOwnPropertyDescriptor(proto, "value").set.call(el, String(w));
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
  };
  const m = document.querySelector(".modal-bg .modal.frage-box");
  if (!m) return { da: false, grund: false, wort: false };
  const felder = [...m.querySelectorAll(".frage-blk .frage-voll")];
  const wortFeld = felder.find((f) => f.tagName === "INPUT"
    && String(f.getAttribute("autocapitalize") || "").toLowerCase() === "characters");
  const grundFeld = felder.find((f) => f !== wortFeld);
  const r = { da: true, grund: false, wort: false, wortWert: null, grundWert: null };
  if (grundFeld) { setze(grundFeld, g); r.grund = true; r.grundWert = String(g); }
  if (wortFeld) {
    const w = wortFeld.getAttribute("placeholder") || "";
    setze(wortFeld, w); r.wort = true; r.wortWert = w;
  }
  return r;
}, grundText);

/** Confirme la boite. Rend false si le bouton reste ferme (Pflicht vide). */
const boxOk = (page) => page.evaluate(() => {
  const b = document.querySelector(".modal-bg .modal.frage-box .m-actions .btn-prim");
  if (!b || b.disabled) return false;
  b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
});

/** Referme la boite sans rien decider (le bouton gris). */
const boxAbbrechen = (page) => page.evaluate(() => {
  const b = document.querySelector(".modal-bg .modal.frage-box .m-actions .btn-ghost");
  if (!b) return false;
  b.click(); return true;
});

const boxOffen = (page) => page.evaluate(() => !!document.querySelector(".modal-bg .modal.frage-box"));

/** Attend l ouverture de la boite, la LIT, y pose son texte s il en faut un,
 *  confirme, et attend qu elle se referme. Rend tout ce qui a ete lu.
 *
 *  `pflicht: true` — la boite declare son champ OBLIGATOIRE (Bestaetigen.jsx
 *  rend alors `disabled={!frei}`). La garde n est pas seulement lue, elle est
 *  JUGEE : un bouton de confirmation deja ouvert AVANT toute saisie est un
 *  defaut, et l appelant le rend en FAIL. Sans ce jugement, la maison pouvait
 *  cesser de calculer `frei` sans qu aucun geste de ce lot ne bronche — c est
 *  la forme de S-072, qui a deja coute une accusation ecrite sans motif. */
//  23.09.2026 — CE QUE LA BOITE DEMANDE, LA BOITE LE DIT. Le geste ne decide
//  plus s il y a un champ : il LIT la boite ouverte et remplit ce qu elle
//  porte. `eingabe` ne sert donc plus qu a DICTER le texte du motif quand la
//  phrase compte (la consigne de renvoi, le motif de reprise) ; partout
//  ailleurs, le motif est la marque de ce lot. Un champ qu on ne sait pas
//  remplir n est jamais contourne : le bouton reste ferme, et le motif du
//  rouge nomme le champ vide et le titre du bouton.
async function boxDurchlaufen(page, { eingabe = null, pflicht = false, anker = null, sekunden = 15 } = {}) {
  const auf = await bisWahr(() => boxOffen(page), (x) => x === true, sekunden);
  if (!auf.ok) return { ok: false, grund: "aucune boite de question ne s est ouverte apres le clic" };
  const gelesen = await boxLesen(page);
  const diktiert = eingabe != null;
  if (diktiert && (!gelesen || !gelesen.hatEingabe)) {
    await boxAbbrechen(page);
    return { ok: false, gelesen, grund: "la boite n offre aucun champ de saisie alors que le geste en exige un" };
  }
  const zuFuellen = !!gelesen && (gelesen.hatEingabe || !!gelesen.wortFeld);

  // ① La boite nue : rien a remplir, le bouton doit deja etre ouvert.
  if (!zuFuellen) {
    const bestaetigt = await boxOk(page);
    if (!bestaetigt) return { ok: false, gelesen, grund: `le bouton de confirmation est desactive (titre : « ${(gelesen && gelesen.okTitel) || ""} »)` };
    const zu = await bisWahr(() => boxOffen(page), (x) => x === false, 15);
    return { ok: true, gelesen, geschlossen: zu.ok };
  }

  // ② La preuve de la garde, LUE AVANT toute saisie. Elle n est jugee que
  //    lorsque l appelant sait la porte obligatoire : on n invente pas une
  //    obligation que la boite ne pose pas.
  const vorEingabe = gelesen.okFrei;
  if (pflicht && vorEingabe) {
    await boxAbbrechen(page);
    return { ok: false, gelesen, okFreiOhneText: true,
      grund: "la garde du champ obligatoire ne tient pas : le bouton de confirmation est ouvert avant toute saisie" };
  }

  // ③ On remplit TOUT ce que la boite demande — le motif, et le mot s il y en
  //    a un (Notation, Fuhrpark Fahrzeug : les deux champs coexistent).
  const text = diktiert ? eingabe : marke(anker, await gespielterTag(page));
  const gefuellt = await boxFelderFuellen(page, text);
  await warten(300);
  const nachEingabe = await boxLesen(page);
  const bestaetigt = await boxOk(page);
  if (!bestaetigt) {
    const leer = [];
    if (nachEingabe && nachEingabe.grundFeld && !nachEingabe.grundFeld.gefuellt) leer.push(`le champ du motif (« ${nachEingabe.grundFeld.label} ») est reste vide`);
    if (nachEingabe && nachEingabe.wortFeld && !nachEingabe.wortFeld.gefuellt) leer.push(`le champ du mot (« ${nachEingabe.wortFeld.wort} ») est reste vide`);
    return { ok: false, gelesen: nachEingabe, gefuellt,
      grund: `le bouton de confirmation est reste desactive apres la saisie${leer.length ? ` : ${leer.join(" ; ")}` : " alors que tous les champs de la boite sont remplis"} (titre du bouton ferme : « ${(nachEingabe && nachEingabe.okTitel) || ""} »)` };
  }
  const zu = await bisWahr(() => boxOffen(page), (x) => x === false, 15);
  return { ok: true, gelesen, gefuellt, grundText: gefuellt.grund ? text : null,
    okFreiOhneText: vorEingabe, okFreiMitText: !!(nachEingabe && nachEingabe.okFrei), geschlossen: zu.ok };
}

// ---- Les Ziele (TeamleiterBereich › ZieleTab) -----------------------------

/** La carte d un Ziel, lue par sa CLASSE et ses jetons — jamais par un mot.
 *  `farbe` porte l etat : gruen=erreicht, rot=verfehlt, blau=gemeldet,
 *  orange=unzureichend, grau=offen (logic.js `zielStatusInfo`). */
const zielLesen = (page, titel) => page.evaluate((t) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const FARBEN = ["gruen", "rot", "blau", "orange", "grau"];
  const karten = [...document.querySelectorAll(".kf-liste .kf-item")]
    .filter((k) => n((k.querySelector(".kf-item-t") || {}).innerText).includes(t));
  if (!karten.length) return { da: false, anzahl: 0 };
  const k = karten[0];
  const klassen = String(k.className || "").split(/\s+/);
  const chips = [...k.querySelectorAll(".kf-item-h .kf-chip")].map((c) => ({
    text: n(c.innerText),
    farbe: String(c.className || "").replace("kf-chip", "").trim(),
  }));
  const knoepfe = [...k.querySelectorAll(".kf-lt-akt button")].map((b) => {
    const txt = n(b.innerText);
    return { zeichen: txt.slice(0, 1), text: txt, zu: !!b.disabled };
  });
  const gruppen = [...k.querySelectorAll(".kf-item-g")].map((g) => n(g.innerText));
  return {
    da: true, anzahl: karten.length,
    titel: n((k.querySelector(".kf-item-t") || {}).innerText),
    farbe: FARBEN.find((f) => klassen.includes(f)) || null,
    statusChip: chips.length ? chips[chips.length - 1] : null,
    chips,
    knoepfe,
    // « 📩 <note de l Abteilung> » et « ↩ Nachzubessern: … » : les deux
    // phrases que la fiche exige sous les yeux du Teamleiter.
    rueckmeldung: gruppen.find((g) => g.startsWith("📩")) || null,
    nachbesserung: n(([...k.querySelectorAll(".hint.orange")][0] || {}).innerText) || null,
    zeile: n((k.querySelector(".kf-item-z") || {}).innerText),
    // S74 : « erreicht am … » s ecrit UNE fois et ne se reecrit plus.
    erreichtAm: /✓/.test(n((k.querySelector(".kf-item-z .fns") || {}).innerText))
      ? n((k.querySelector(".kf-item-z .fns") || {}).innerText) : null,
  };
}, titel);

/** Clique, DANS la carte de ce Ziel, le bouton qui commence par `zeichen`.
 *  Les cinq signes (✓ ↩ ✗ ↺ 🗑) ne sont jamais traduits, et ils ne sont
 *  jamais deux a la fois : « ✓ Abschließen » n existe que sur un Ziel
 *  gemeldet, ou « ✓ erreicht » est justement absent (TeamleiterBereich.jsx
 *  l.1014-1020). On vise la FEUILLE : ce sont deja des <button>. */
const zielKnopf = (page, titel, zeichen) => page.evaluate(({ t, z }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const k = [...document.querySelectorAll(".kf-liste .kf-item")]
    .find((x) => n((x.querySelector(".kf-item-t") || {}).innerText).includes(t));
  if (!k) return { ok: false, grund: "carte du Ziel introuvable" };
  const akt = k.querySelector(".kf-lt-akt");
  if (!akt) return { ok: false, grund: "la barre d actions de la carte est absente" };
  const kandidaten = [...akt.querySelectorAll("button")]
    .filter((b) => n(b.innerText).startsWith(z) && !b.disabled && b.getBoundingClientRect().height > 0);
  const b = kandidaten[0];
  if (!b) {
    return { ok: false, grund: `aucun bouton actif commencant par « ${z} » dans la carte`,
      knoepfe: [...akt.querySelectorAll("button")].map((x) => n(x.innerText) + (x.disabled ? " [zu]" : "")) };
  }
  b.scrollIntoView({ block: "center", behavior: "instant" });
  const r = b.getBoundingClientRect();
  // Un clic hors ecran reste « clique » sans effet : on mesure ou il tombe.
  const sichtbar = r.top >= 0 && r.left >= 0 && r.bottom <= (window.innerHeight || 0) + 1;
  b.click();
  return { ok: true, text: n(b.innerText), sichtbar, kasten: { x: Math.round(r.x), y: Math.round(r.y) } };
}, { t: titel, z: zeichen });

/** Cree un Ziel par l ecran « ＋ Ziel anlegen », ou reutilise celui que ce
 *  lancement a deja pose (un rejeu ne doit pas en semer deux). */
async function zielAnlegen(page, o, titel, { periode = "tag", datum = null, rolle = "teamleiter", beschreibung = "" } = {}) {
  const nav = await zuZiele(page, o);
  if (!nav.ok) return { ok: false, grund: `ecran Ziele non atteint : ${nav.grund || "?"}` };
  // L horloge de la PAGE, jamais celle de ce script : ZieleTab ne montre que
  // la periode du jour courant de la page.
  const tag = datum || await seitenTag(page);
  const bereit = await sektionAbwarten(page, "＋");
  if (!bereit.ok) return { ok: false, grund: "l ecran Ziele reste au squelette : la section « ＋ » (ZIELE — TAG & WOCHE) ne se rend pas" };

  const schon = await zielLesen(page, titel);
  if (schon.da) return { ok: true, schon: true, gelesen: schon };

  const geoeffnet = await page.evaluate(() => {
    const sek = [...document.querySelectorAll("section.sec")].find((s) => {
      const x = s.querySelector(".sec-n");
      return x && (x.innerText || "").includes("＋");
    });
    if (!sek) return { ok: false, grund: "aucune section « ＋ » (ZIELE — TAG & WOCHE) sur l ecran Ziele" };
    if (sek.querySelector(".koo-form")) return { ok: true, schon: true };
    const b = sek.querySelector(".sec-h button.koo-sec-btn") || sek.querySelector(".sec-h button");
    if (!b) return { ok: false, grund: "le bouton « ＋ Ziel anlegen » est absent de l en-tete de section" };
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
    return { ok: true, schon: false };
  });
  if (!geoeffnet.ok) return { ok: false, grund: geoeffnet.grund };
  await warten(500);

  // 09.10.2026, audit lot 1 : les deux listes sont des JosanWahl (aucun
  // `select` : le geste sortait « 0 liste(s) deroulante(s) »). Puisque les
  // listes se posent hors de l evaluate, chaque champ part dans son propre
  // geste avec une respiration, la regle de be/projektmanager-1 pour les
  // formulaires qui ecrivent `setForm({ ...form, x })`.
  const jwForm = await page.evaluate(() => {
    const form = document.querySelector(".koo-form .fp-form");
    return !!(form && !form.querySelector("select") && form.querySelector(".jw-knopf"));
  });
  const gefuellt = jwForm ? await (async () => {
    const W = ".koo-form .fp-form";
    const pi = TL2_PERIODE.indexOf(periode);
    if (pi < 0) return { ok: false, grund: `la liste « Periode » n offre pas la valeur « ${periode} »` };
    const p = await waehlen(page, null, { innerhalb: W, index: 0 }, pi, { marke: "tl2-ziel-periode" });
    if (!p.ok) return { ok: false, grund: `la liste « Periode » ne se pose pas : ${p.grund}` };
    await warten(300);
    const ri = TL2_KOORD_ROLLEN.indexOf(rolle);
    if (ri < 0) return { ok: false, grund: `la liste « Abteilung » n offre pas la valeur « ${rolle} »` };
    const a = await waehlen(page, null, { innerhalb: W, index: 1 }, ri + 1, { marke: "tl2-ziel-abteilung" });
    if (!a.ok) return { ok: false, grund: `la liste « Abteilung » ne se pose pas : ${a.grund}` };
    await warten(300);
    if (!(await tl2FeldSetzen(page, W, 'input[type="date"]', tag))) return { ok: false, grund: "le champ « Datum » (input[type=date]) est absent ou refuse la date" };
    await warten(300);
    if (!(await tl2FeldSetzen(page, W, "label.taa-breit > input.inp", titel))) return { ok: false, grund: "le champ « Titel » est absent du formulaire" };
    await warten(300);
    if (beschreibung) { await tl2FeldSetzen(page, W, "textarea", beschreibung); await warten(300); }
    return { ok: true, periode, rolle, datum: tag, titel };
  })() : await page.evaluate(({ titel, periode, datum, rolle, beschreibung }) => {
    const setze = (el, w) => {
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
      Object.getOwnPropertyDescriptor(proto, "value").set.call(el, String(w));
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    };
    const form = document.querySelector(".koo-form .fp-form");
    if (!form) return { ok: false, grund: "le formulaire (.koo-form .fp-form) ne s est pas ouvert" };
    const selects = [...form.querySelectorAll("select")];
    if (selects.length < 2) return { ok: false, grund: `le formulaire porte ${selects.length} liste(s) deroulante(s), deux sont attendues (Periode, Abteilung)` };
    // Les OPTIONS portent un libelle traduit et une valeur brute : on vise la valeur.
    if (![...selects[0].options].some((x) => x.value === periode)) return { ok: false, grund: `la liste « Periode » n offre pas la valeur « ${periode} »` };
    setze(selects[0], periode);
    if (![...selects[1].options].some((x) => x.value === rolle)) return { ok: false, grund: `la liste « Abteilung » n offre pas la valeur « ${rolle} »` };
    setze(selects[1], rolle);
    const dat = form.querySelector('input[type="date"]');
    if (!dat) return { ok: false, grund: "le champ « Datum » (input[type=date]) est absent" };
    setze(dat, datum);
    const titelFeld = [...form.querySelectorAll("input")].find((i) => i.type !== "date");
    if (!titelFeld) return { ok: false, grund: "le champ « Titel » est absent du formulaire" };
    setze(titelFeld, titel);
    const ta = form.querySelector("textarea");
    if (ta && beschreibung) setze(ta, beschreibung);
    return { ok: true, periode, rolle, datum, titel };
  }, { titel, periode, datum: tag, rolle, beschreibung });
  if (!gefuellt.ok) return { ok: false, grund: gefuellt.grund };
  await warten(300);

  const abgeschickt = await page.evaluate(() => {
    const b = document.querySelector(".koo-form .kf-lt-akt .btn-prim");
    if (!b || b.disabled) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
  });
  if (!abgeschickt) return { ok: false, grund: "le bouton « Speichern » (.koo-form .kf-lt-akt .btn-prim) est absent ou desactive" };

  // L EFFET, jamais le clic : le formulaire se referme et la carte parait.
  // 17.09 : 240 s, pas 30 — la commande rend la main apres une a trois
  // minutes sous le balayage, et la carte ne parait qu a son retour.
  const da = await bisWahr(() => zielLesen(page, titel), (z) => z.da, 240);
  const vol = await schreibungenAbwarten(page, 60);
  if (!da.ok) {
    return { ok: false, tag,
      grund: `le Ziel « ${titel} » n apparait pas dans la liste 240 s apres l enregistrement (jour de la page : ${tag} ; ecritures en vol au verdict : ${vol.inFlight})`,
      gelesen: da.wert };
  }
  return { ok: true, schon: false, tag, gelesen: da.wert };
}

/** Efface, par le 🗑 de sa carte, un Ziel que CE lot vient de semer — et rien
 *  d autre : le titre porte le tampon LAUF. Sans ce retrait, les Ziele du banc
 *  entreraient dans `zielFortschritt`, le taux d atteinte que la GF relit.
 *  Best-effort : le resultat part dans `lu`, il ne decide d aucun verdict. */
async function zielAufraeumen(page, o, titel, anker = "aufraeumen") {
  try {
    const nav = await zuZiele(page, o);
    if (!nav.ok) return { ok: false, grund: `ecran Ziele non atteint : ${nav.grund || "?"}` };
    const da = await bisWahr(() => zielLesen(page, titel), (z) => z.da, 15);
    if (!da.ok) return { ok: true, schon_weg: true };
    const geklickt = await zielKnopf(page, titel, "🗑");
    if (!geklickt.ok) return { ok: false, grund: geklickt.grund };
    // « Ziel löschen? » exige un motif depuis le 23.09 : le rangement le donne
    // comme le geste — la marque du lot, pour que le Verlauf sache d ou il vient.
    const box = await boxDurchlaufen(page, { anker });
    if (!box.ok) return { ok: false, grund: box.grund };
    await schreibungenAbwarten(page, 45);
    const weg = await bisWahr(() => zielLesen(page, titel), (z) => z.da === false, 20);
    return { ok: weg.ok, grund: weg.ok ? null : "le Ziel seme par ce lot est toujours dans la liste" };
  } catch (e) { return { ok: false, grund: String((e && e.message) || e) }; }
}

/** La Rückmeldung de l Abteilung, depuis SON ecran (« Meine Aufgaben » ›
 *  MEINE ZIELE). C est la precondition de la Prüfung, et elle n existe nulle
 *  part ailleurs : la porte `zielStatus` refuse « gemeldet » comme cible
 *  (« Die Rückmeldung meldet die Abteilung selbst »). */
async function zielRueckmelden(page, o, titel, notiz) {
  const nav = await zuMeineAufgaben(page, o);
  if (!nav.ok) return { ok: false, grund: `ecran « Meine Aufgaben » non atteint : ${nav.grund || "?"}` };
  const da = await bisWahr(() => zielLesen(page, titel), (z) => z.da, 20);
  if (!da.ok) {
    return { ok: false, grund: `le Ziel « ${titel} » n apparait pas dans le bloc MEINE ZIELE du profil : il ne vise peut-etre pas l Abteilung « teamleiter »` };
  }
  const geklickt = await zielKnopf(page, titel, "✓");
  if (!geklickt.ok) return { ok: false, grund: `le bouton « ✓ Erledigt melden » est absent de la tuile : ${geklickt.grund}`, knoepfe: geklickt.knoepfe };
  const box = await boxDurchlaufen(page, { eingabe: notiz });
  if (!box.ok) return { ok: false, grund: `la boite « Ziel als erledigt melden? » : ${box.grund}`, box };
  await schreibungenAbwarten(page, 45);
  return { ok: true, box: box.gelesen };
}

/** 24.09.2026 — LE SEMOIR « ziel-el » : un Ziel « BE-TL Ziel EL <jour> »
 *  OUVERT (offen ou unzureichend), Abteilung einsatzleiter, periode Tag, au
 *  jour de l horloge de la page. S il est la et ouvert : relu, rien d ecrit.
 *  S il est « gemeldet » ou clos (la Rückmeldung d un tour precedent a ete
 *  faite, mais le consommateur n est pas PASS) : il est retire par son 🗑
 *  puis repose, pour qu une Rückmeldung neuve soit possible. Chaque pas se
 *  relit par element (240 s), puis UN rechargement, et le Ziel doit se relire
 *  apres lui. Si l ancre consommatrice est deja PASS au registre, rien n est
 *  pose. */
/** Le 🗑 du poseur sur le Ziel du semoir, motif marque, et son absence relue
 *  par element (240 s). Rend { ok, grund }. */
async function zielWeg(page, titel, anker) {
  const geklickt = await zielKnopf(page, titel, "🗑");
  if (!geklickt.ok) return { ok: false, grund: `le 🗑 du Ziel « ${titel} » : ${geklickt.grund}` };
  const box = await boxDurchlaufen(page, { anker });
  if (!box.ok) return { ok: false, box, grund: `la boite « Ziel löschen? » : ${box.grund}` };
  const weg = await bisWahr(() => zielLesen(page, titel), (z) => z.da === false, ZIEL_SEK);
  return weg.ok ? { ok: true } : { ok: false, grund: `le Ziel « ${titel} » est encore dans la liste ${ZIEL_SEK} s apres son retrait` };
}

async function zielElSaeen(page, o) {
  const verdikt = letzterVerdikt(ZIEL_EL_KONSUMENT.profil, ZIEL_EL_KONSUMENT.anker);
  const nav = await zuZiele(page, o);
  if (!nav.ok) return { statut: "BLOCKED", lu: nav, grund: `ecran Ziele non atteint : ${nav.grund || "?"}` };
  // La liste se lit une fois la section posee : une absence lue trop tot
  // ne prouve rien.
  await sektionAbwarten(page, "＋", 60);
  const tag = await seitenTag(page);
  const titel = ZIEL_EL(tag);
  const lu = { titel, tag, konsument: `${ZIEL_EL_KONSUMENT.profil}/${ZIEL_EL_KONSUMENT.anker} : ${verdikt || "sans verdict"}` };
  const da = await bisWahr(() => zielLesen(page, titel), (z) => z.da, 20);
  lu.vorher = da.ok ? { farbe: da.wert.farbe } : null;
  if (verdikt === "PASS") {
    return { statut: "PASS", lu: { ...lu, wie: "consommateur deja PASS : rien n est pose (le retrait est « ziel-el-abbau »)" } };
  }
  const offen = da.ok && ["grau", "orange"].includes(da.wert.farbe);
  if (offen) return { statut: "PASS", lu: { ...lu, wie: "Ziel deja pose et encore ouvert : relu, rien d ecrit" } };
  if (da.ok) {
    const weg = await zielWeg(page, titel, "ziel-el-neu");
    lu.alt_entfernt = weg;
    if (!weg.ok) return { statut: "FAIL", lu, grund: `le Ziel « ${titel} » d un tour precedent (« ${da.wert.farbe} ») ne part pas : ${weg.grund}` };
  }
  const neu = await zielAnlegen(page, o, titel, { periode: "tag", datum: tag, rolle: "einsatzleiter",
    beschreibung: "Bloc BE — Tagesziel fuer die Einsatzleitung (Semis ; Rueckmeldung durch einsatzleiter-5, Rueckbau durch teamleiter-2)." });
  lu.anlegen = neu;
  if (!neu.ok) return { statut: "FAIL", lu, grund: `le Ziel « ${titel} » ne se pose pas : ${neu.grund || "?"}` };
  const gesehen = await bisWahr(() => zielLesen(page, titel), (z) => z.da, ZIEL_SEK);
  if (!gesehen.ok) return { statut: "FAIL", lu, grund: `le Ziel « ${titel} » ne se relit pas dans la liste ${ZIEL_SEK} s apres sa pose` };
  lu.schreibungen = await schreibungenAbwarten(page, ZIEL_SEK);
  await page.reload({ waitUntil: "domcontentloaded" });
  // 24.09.2026 : 240 s par element (ZIEL_SEK), pas 60 — l app met plus de
  // 40 s a se poser sous le balayage, et `naviZu` attend desormais la barre.
  const seite = await bisWahr(() => page.evaluate(() => !!document.querySelector(".side-nav")), (x) => x === true, ZIEL_SEK);
  if (!seite.ok) return { statut: "FAIL", lu, grund: "la barre laterale ne revient pas apres le rechargement : le Ziel ne se relit pas" };
  const nav2 = await zuZiele(page, o);
  if (!nav2.ok) return { statut: "FAIL", lu, grund: `ecran Ziele non atteint apres le rechargement : ${nav2.grund || "?"}` };
  const gehalten = await bisWahr(() => zielLesen(page, titel), (z) => z.da, ZIEL_SEK);
  lu.nach_neuladen = gehalten.wert || null;
  if (!gehalten.ok) return { statut: "FAIL", lu, grund: `apres rechargement, le Ziel « ${titel} » ne se relit plus : le serveur ne l a pas garde` };
  return { statut: "PASS", lu: { ...lu, wie: "Ziel pose pour l Abteilung einsatzleiter et relu apres rechargement" } };
}

/** 24.09.2026 — LE RETRAIT « ziel-el-abbau » : le 🗑 du poseur (motif
 *  marque), l absence relue par element (240 s), puis UN rechargement et
 *  l absence relue encore. A jouer quand l ancre consommatrice est PASS ; si
 *  elle ne l est pas, le retrait n est PAS fait (il lui oterait sa
 *  precondition) et le semoir rend BLOCKED en le disant. */
async function zielElAbbauen(page, o) {
  const verdikt = letzterVerdikt(ZIEL_EL_KONSUMENT.profil, ZIEL_EL_KONSUMENT.anker);
  const nav = await zuZiele(page, o);
  if (!nav.ok) return { statut: "BLOCKED", lu: nav, grund: `ecran Ziele non atteint : ${nav.grund || "?"}` };
  // La liste se lit une fois la section posee : une absence lue trop tot
  // ne prouve rien.
  await sektionAbwarten(page, "＋", 60);
  const tag = await seitenTag(page);
  const titel = ZIEL_EL(tag);
  const lu = { titel, tag, konsument: `${ZIEL_EL_KONSUMENT.profil}/${ZIEL_EL_KONSUMENT.anker} : ${verdikt || "sans verdict"}` };
  if (verdikt !== "PASS") {
    return { statut: "BLOCKED", lu, grund: `l ancre consommatrice ${ZIEL_EL_KONSUMENT.anker} n est pas PASS au registre (« ${verdikt || "absente"} ») : retirer le Ziel lui oterait sa precondition` };
  }
  const da = await bisWahr(() => zielLesen(page, titel), (z) => z.da, 20);
  if (da.ok) {
    const weg = await zielWeg(page, titel, "ziel-el-abbau");
    if (!weg.ok) return { statut: "FAIL", lu: { ...lu, weg }, grund: weg.grund };
    lu.entfernt = true;
  } else lu.schon_weg = true;
  lu.schreibungen = await schreibungenAbwarten(page, ZIEL_SEK);
  await page.reload({ waitUntil: "domcontentloaded" });
  // 24.09.2026 : 240 s par element (ZIEL_SEK), pas 60 — l app met plus de
  // 40 s a se poser sous le balayage, et `naviZu` attend desormais la barre.
  const seite = await bisWahr(() => page.evaluate(() => !!document.querySelector(".side-nav")), (x) => x === true, ZIEL_SEK);
  if (!seite.ok) return { statut: "FAIL", lu, grund: "la barre laterale ne revient pas apres le rechargement : l absence ne se relit pas" };
  const nav2 = await zuZiele(page, o);
  if (!nav2.ok) return { statut: "FAIL", lu, grund: `ecran Ziele non atteint apres le rechargement : ${nav2.grund || "?"}` };
  await sektionAbwarten(page, "＋", 60);
  const weg2 = await bisWahr(() => zielLesen(page, titel), (z) => z.da === false, ZIEL_SEK);
  if (!weg2.ok) return { statut: "FAIL", lu, grund: `apres rechargement, le Ziel « ${titel} » est revenu : le serveur n a pas garde le retrait` };
  return { statut: "PASS", lu: { ...lu, wie: "Ziel retire par son poseur et absent apres rechargement" } };
}

// ---- Les Berichte (TodoEcke › BERICHT AN DIE LEITUNG, puis koord) ---------

/** Le rapport existe-t-il DEJA quelque part dans le monde du cockpit ? On le
 *  cherche la ou il VIT — la liste complete (📥) et l ARCHIV (🗂) — jamais dans
 *  « Meine Berichte », qui n est qu un accuse de reception tronque aux TROIS
 *  derniers (TodoEcke.jsx : `.slice(0, 3)`). Chercher la-bas ferait semer un
 *  second rapport homonyme des que la campagne en porte trois plus recents. */
async function berichtSuchen(page, o, titel) {
  const nav = await zuKoord(page, o);
  if (!nav.ok) return { ok: false, grund: `cockpit Koordination non atteint : ${nav.grund || "?"}` };
  const bereit = await sektionAbwarten(page, "📥");
  if (!bereit.ok) return { ok: false, grund: "le cockpit reste au squelette : la section « 📥 » (BERICHTE DER ABTEILUNGEN) ne se rend pas" };
  const alle = await alleBerichteZeigen(page);
  if (!alle.ok) return { ok: false, grund: alle.grund };
  await warten(600);
  const inListe = await berichtLesen(page, titel, "📥");
  if (inListe.da) return { ok: true, wo: "📥", gelesen: inListe };
  const auf = await archivOeffnen(page);
  if (!auf.ok) return { ok: true, wo: null, archiv_unlesbar: auf.grund };
  await warten(600);
  const imArchiv = await berichtLesen(page, titel, "🗂");
  return { ok: true, wo: imArchiv.da ? "🗂" : null, gelesen: imArchiv.da ? imArchiv : null };
}

/** Envoie un Bericht depuis le coin « Meine Aufgaben » du profil. Il arrive
 *  alors dans SON propre bloc « BERICHTE DER ABTEILUNGEN » (koord), qui est
 *  l ecran vers lequel pointe sa cloche (BERICHT_ZIEL.teamleiter="koord").
 *  C est LA que l envoi se prouve — pas dans l accuse de reception de
 *  l auteur, qui ne montre que trois lignes. */
async function berichtSenden(page, o, titel, text) {
  // ① Existe-t-il deja ? (rejeu) — la question se pose la ou il vivrait.
  const vorher = await berichtSuchen(page, o, titel);
  if (!vorher.ok) return { ok: false, grund: vorher.grund };
  if (vorher.wo) return { ok: true, schon: true, wo: vorher.wo, gelesen: vorher.gelesen };

  const nav = await zuMeineAufgaben(page, o);
  if (!nav.ok) return { ok: false, grund: `ecran « Meine Aufgaben » non atteint : ${nav.grund || "?"}` };
  const bereit = await sektionAbwarten(page, "📤");
  if (!bereit.ok) return { ok: false, grund: "la section « 📤 » (BERICHT AN DIE LEITUNG) ne se rend pas sur l ecran « Meine Aufgaben »" };

  const geoeffnet = await page.evaluate(() => {
    const sek = [...document.querySelectorAll("section.sec")].find((s) => {
      const x = s.querySelector(".sec-n");
      return x && (x.innerText || "").includes("📤");
    });
    if (!sek) return { ok: false, grund: "aucune section « 📤 » (BERICHT AN DIE LEITUNG) sur l ecran « Meine Aufgaben »" };
    if (sek.querySelector(".fp-form")) return { ok: true, schon: true };
    const b = sek.querySelector(".sec-h button");
    if (!b) return { ok: false, grund: "le bouton « ＋ Bericht » est absent de l en-tete de section" };
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
    return { ok: true, schon: false };
  });
  if (!geoeffnet.ok) return { ok: false, grund: geoeffnet.grund };
  await warten(500);

  const gefuellt = await page.evaluate(({ titel, text, datum }) => {
    const setze = (el, w) => {
      const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      Object.getOwnPropertyDescriptor(proto, "value").set.call(el, String(w));
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    };
    const sek = [...document.querySelectorAll("section.sec")].find((s) => {
      const x = s.querySelector(".sec-n");
      return x && (x.innerText || "").includes("📤");
    });
    const form = sek && sek.querySelector(".fp-form");
    if (!form) return { ok: false, grund: "le formulaire du Bericht ne s est pas ouvert" };
    const dat = form.querySelector('input[type="date"]');
    if (dat) setze(dat, datum);
    const titelFeld = [...form.querySelectorAll("input")].find((i) => i.type !== "date");
    if (!titelFeld) return { ok: false, grund: "le champ « Titel » est absent du formulaire" };
    setze(titelFeld, titel);
    const ta = form.querySelector("textarea");
    if (!ta) return { ok: false, grund: "le champ « Text » est absent du formulaire" };
    setze(ta, text);
    return { ok: true };
  }, { titel, text, datum: await seitenTag(page) });
  if (!gefuellt.ok) return { ok: false, grund: gefuellt.grund };
  await warten(300);

  const abgeschickt = await page.evaluate(() => {
    const sek = [...document.querySelectorAll("section.sec")].find((s) => {
      const x = s.querySelector(".sec-n");
      return x && (x.innerText || "").includes("📤");
    });
    const b = sek && sek.querySelector(".kf-lt-akt .btn-prim");
    if (!b || b.disabled) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
  });
  if (!abgeschickt) return { ok: false, grund: "le bouton « Senden » du Bericht est absent ou desactive" };

  // ② LE FORMULAIRE SE REFERME — `setF(null)` n arrive qu apres un depot
  // reussi (TodoEcke.jsx `senden`), un refus laisse la saisie et un toast.
  // 17.09 : sous le balayage la commande met une a trois minutes a rendre
  // la main (magasin serialise, Verlauf et cloches enchaines) ; 30 s
  // jugeaient une ecriture encore en file, et le rouge disait « la porte a
  // refuse » sans qu aucun refus n ait ete lu. On attend jusqu a 240 s, et
  // le motif dit ce qui restait en vol.
  const zu = await bisWahr(
    () => page.evaluate(() => {
      const sek = [...document.querySelectorAll("section.sec")].find((s) => {
        const x = s.querySelector(".sec-n");
        return x && (x.innerText || "").includes("📤");
      });
      return sek ? !sek.querySelector(".fp-form") : null;
    }),
    (x) => x === true, 240);
  const vol = await schreibungenAbwarten(page, 60);
  if (!zu.ok) return { ok: false, grund: `le formulaire du Bericht « ${titel} » ne se referme pas en 240 s : la porte a refuse le depot ou n a pas rendu la main (ecritures en vol au moment du verdict : ${vol.inFlight})` };

  // ③ L EFFET, LA OU LE RAPPORT VIT VRAIMENT. « Meine Berichte » ne montre
  // que les TROIS derniers de l Abteilung : un rapport parfaitement enregistre
  // en sort des que la campagne en porte trois plus recents, et l ecran se
  // lirait comme un refus. La liste complete du cockpit, elle, les porte tous.
  const angekommen = await berichtSuchen(page, o, titel);
  if (!angekommen.ok) return { ok: false, grund: angekommen.grund };
  if (angekommen.wo !== "📥") {
    return { ok: false,
      grund: `le Bericht « ${titel} » n arrive pas dans la liste « BERICHTE DER ABTEILUNGEN » du cockpit apres l envoi${angekommen.wo ? ` (trouve dans « ${angekommen.wo} »)` : ""}` };
  }
  return { ok: true, schon: false, wo: "📥", gelesen: angekommen.gelesen };
}

/** Range le rapport que CE lot a envoye — « 🗂 Archivieren » range sans
 *  detruire. C est le SEUL retrait que ce profil ait sur un Bericht : la
 *  corbeille appartient a la GF et a l Administrator, et c est le bord meme de
 *  la fiche. Best-effort : le resultat part dans `lu`, il ne decide rien. */
async function berichtAufraeumen(page, o, titel) {
  try {
    const wo = await berichtSuchen(page, o, titel);
    if (!wo.ok) return { ok: false, grund: wo.grund };
    if (wo.wo !== "📥") return { ok: true, schon_weg: true, wo: wo.wo };
    const geklickt = await berichtKnopf(page, titel, "📥", "🗂");
    if (!geklickt.ok) return { ok: false, grund: geklickt.grund };
    await schreibungenAbwarten(page, 45);
    const weg = await bisWahr(() => berichtLesen(page, titel, "📥"), (b) => b.da === false, 20);
    return { ok: weg.ok, wo: "🗂",
      grund: weg.ok ? null : "le rapport du banc est toujours dans la liste courante apres son rangement" };
  } catch (e) { return { ok: false, grund: String((e && e.message) || e) }; }
}

/** Deplie la boite complete des Berichte (« Alle Berichte ») pour que la
 *  lecture ne depende pas du repli « dernier par Abteilung ». L etat se
 *  reconnait a la barre de filtres, qui n existe QUE dans ce mode. */
async function alleBerichteZeigen(page) {
  return page.evaluate(() => {
    const sek = [...document.querySelectorAll("section.sec")].find((s) => {
      const x = s.querySelector(".sec-n");
      return x && (x.innerText || "").includes("📥");
    });
    if (!sek) return { ok: false, grund: "aucune section « 📥 » (BERICHTE DER ABTEILUNGEN)" };
    if (sek.querySelector('[data-testid="bericht-filter"]')) return { ok: true, schon: true };
    const b = sek.querySelector(".sec-h button");
    if (!b) return { ok: false, grund: "le bouton « Alle Berichte » est absent" };
    b.click();
    return { ok: true, schon: false };
  });
}

/** Deplie le bloc ARCHIV (« ▸ Aufklappen »). */
async function archivOeffnen(page) {
  return page.evaluate(() => {
    const sek = [...document.querySelectorAll("section.sec")].find((s) => {
      const x = s.querySelector(".sec-n");
      return x && (x.innerText || "").includes("🗂");
    });
    if (!sek) return { ok: false, grund: "aucune section « 🗂 » (ARCHIV) sur le cockpit" };
    if (sek.querySelector(".sec-b")) return { ok: true, schon: true };
    const b = sek.querySelector(".sec-h button");
    if (!b) return { ok: false, grund: "le bouton « ▸ Aufklappen » est absent de l ARCHIV" };
    b.click();
    return { ok: true, schon: false };
  });
}

/** La carte d un Bericht, dans la boite courante (📥) ou dans l ARCHIV (🗂). */
const berichtLesen = (page, titel, zeichen) => page.evaluate(({ t, z }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sek = [...document.querySelectorAll("section.sec")].find((s) => {
    const x = s.querySelector(".sec-n");
    return x && (x.innerText || "").includes(z);
  });
  if (!sek) return { sektion: false, da: false };
  const karten = [...sek.querySelectorAll(".kf-item")]
    .filter((k) => n((k.querySelector(".kf-item-t") || {}).innerText).includes(t));
  if (!karten.length) return { sektion: true, da: false, kopf: n((sek.querySelector(".sec-t") || {}).innerText) };
  const k = karten[0];
  const status = k.querySelector('[data-testid="bericht-status"]');
  return {
    sektion: true, da: true, anzahl: karten.length,
    kopf: n((sek.querySelector(".sec-t") || {}).innerText),
    titel: n((k.querySelector(".kf-item-t") || {}).innerText),
    status: status ? { text: n(status.innerText), farbe: String(status.className || "").replace("kf-chip", "").trim() } : null,
    chips: [...k.querySelectorAll(".kf-item-h .kf-chip")].map((c) => n(c.innerText)),
    // L accuse de lecture : « 👁 gelesen von … ». Il n existe qu apres la lecture.
    gelesen: n((k.querySelector('[data-testid="bericht-gelesen"]') || {}).innerText) || null,
    text: n((k.querySelector(".kf-item-g") || {}).innerText),
    knoepfe: [...k.querySelectorAll(".kf-lt-akt button")].map((b) => n(b.innerText)),
  };
}, { t: titel, z: zeichen });

/** Clique, DANS la carte d un Bericht, le bouton qui commence par `zeichen`
 *  (📖 Lesen, 🗂 Archivieren, ↩ Wiederherstellen). Ces signes ne sont pas
 *  traduits ; les libelles, eux, le sont. */
const berichtKnopf = (page, titel, sektionZeichen, zeichen) => page.evaluate(({ t, s, z }) => {
  const n = (x) => String(x || "").replace(/\s+/g, " ").trim();
  const sek = [...document.querySelectorAll("section.sec")].find((x) => {
    const c = x.querySelector(".sec-n");
    return c && (c.innerText || "").includes(s);
  });
  if (!sek) return { ok: false, grund: `aucune section « ${s} »` };
  const k = [...sek.querySelectorAll(".kf-item")]
    .find((x) => n((x.querySelector(".kf-item-t") || {}).innerText).includes(t));
  if (!k) return { ok: false, grund: `aucune carte « ${t} » dans la section « ${s} »` };
  const akt = k.querySelector(".kf-lt-akt");
  if (!akt) return { ok: false, grund: "la barre d actions de la carte est absente" };
  const b = [...akt.querySelectorAll("button")]
    .filter((x) => n(x.innerText).startsWith(z) && !x.disabled && x.getBoundingClientRect().height > 0)[0];
  if (!b) {
    return { ok: false, grund: `aucun bouton actif commencant par « ${z} » dans la carte`,
      knoepfe: [...akt.querySelectorAll("button")].map((x) => n(x.innerText)) };
  }
  b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
  return { ok: true, text: n(b.innerText) };
}, { t: titel, s: sektionZeichen, z: zeichen });

// ---- La cloche (NotificationBell › NotificationCenter) --------------------

// ============================================================
//  24.09.2026 — LE PANNEAU DE LA CLOCHE NE SE LIT PAS SANS LE DEPLIER.
//
//  MESURE (BEWEIS-BE-teamleiter.jsonl). Le 17.09 a 11 h 10, DANS LE MEME
//  LANCEMENT, deux lectures de la MEME cloche : `glockeLesen` (teamleiter-1,
//  qui deplie) rend `badge 90, 90 entrees` dont trois « Aufgabe eskaliert —
//  keine Rückmeldung … hat seit über 24 Stunden nicht reagiert » (l.2), et
//  cette ancre-ci rend `kritische_meldungen: []` (l.18). Deux millisecondes
//  d ecart, le meme ecran, deux verdicts contraires : ce n est pas l ecran
//  qui se taisait. Les tours suivants le repetent (l.46, l.65, l.74, l.80).
//
//  POURQUOI. NotificationCenter.jsx groupe « Zu erledigen » des SIX lignes
//  (`GRUPPE_AB = 6`, l.30 ; `gruppiert = … zuErledigen.length >= GRUPPE_AB`,
//  l.331) et `Gruppe` naît FERMEE (`useState(false)`, l.286 ; `{offen &&
//  g.meldungen.map(…)}`, l.298) : aucun `.nc-item` des lignes groupees n est
//  alors dans le DOM. Seules les `infos` restent rendues une a une — et une
//  info n est jamais `p-kritisch`. Une escalade, elle, est `kritisch` et reste
//  « zu erledigen » jusqu a un accuse explicite (logic.js `istOffen`, l.216) :
//  elle etait donc TOUJOURS dans un groupe, donc TOUJOURS invisible a une
//  lecture de `.nc-item`. Le geste lisait un ecran qu il n avait pas ouvert.
//
//  ET LA LECTURE ACCEPTAIT LE VIDE. `bisWahr(…, (x) => Array.isArray(x))`
//  est satisfait par un tableau VIDE des que `.nbell-panel` existe — c est-a-
//  dire pendant le squelette de chargement (`.nc-skel`, l.438). Un panneau qui
//  n a pas fini de charger se lisait « aucune cloche ».
//
//  CE QUE CETTE LECTURE FAIT, ET CE QU ELLE NE FAIT PAS.
//   · elle attend un ecran DECIDE : plus de squelette, et soit des lignes,
//     soit des groupes, soit le mot propre de la maison (`.nc-leer`) ;
//   · elle deplie tous les groupes replies — le chevron est un SIGNE (« ▸ »),
//     jamais un mot (regle 2 de ce lot) —, en quatre passes au plus, et elle
//     DIT combien en restent replies : une lecture partielle ne se maquille
//     pas en lecture complete ;
//   · un repli est un `useState` de `Gruppe` : il n ecrit rien, ne marque rien
//     comme lu, ne part sur aucun reseau ;
//   · elle ne clique JAMAIS une ligne. `Eintrag` porte `onClick={() =>
//     onOeffnen(n)}` (NotificationCenter.jsx l.198) et `oeffne` appelle
//     `markGelesen` (NotificationBell.jsx l.57) : ouvrir une notification est
//     une ECRITURE sur le monde de la campagne. Une sonde lit, elle n accuse
//     rien a la place de personne.
//
//  (Meme patron que `glockeLesen` de teamleiter-1 l.1060, qui n est pas
//  exportee et ne rend pas la priorite ligne par ligne : ici il faut la
//  CLASSE `p-kritisch` de chaque entree, pas seulement leur nombre.)
// ============================================================

/** Ouvre la cloche, attend un panneau DECIDE, deplie tout, rend ce qui s y
 *  lit. `messbar: false` quand l instrument n a pas pu voir — jamais un vide
 *  rendu comme un fait. */
async function glockeAufklappen(page, sekunden = 30) {
  const auf = await page.evaluate(() => {
    const b = document.querySelector(".nbell-wrap button.nbell");
    if (!b) return { ok: false, grund: "aucune cloche (.nbell-wrap button.nbell) dans la barre" };
    const badge = b.querySelector(".nbell-badge");
    if (!document.querySelector(".nbell-panel")) b.click();
    return { ok: true, badge: badge ? String(badge.innerText || "").trim() : "0" };
  });
  if (!auf.ok) return { messbar: false, grund: auf.grund };
  const stand = await bisWahr(() => page.evaluate(() => {
    const p = document.querySelector(".nbell-panel");
    if (!p) return null;
    return { skelett: !!p.querySelector(".nc-skel"), leer: !!p.querySelector(".nc-leer"),
      items: p.querySelectorAll(".nc-item").length, gruppen: p.querySelectorAll(".nc-gruppe").length };
  }), (x) => x && !x.skelett && (x.leer || x.items > 0 || x.gruppen > 0), sekunden);
  if (!stand.ok) {
    const s = stand.wert;
    return { messbar: false, badge: auf.badge, stand: s,
      grund: `le panneau de la cloche (.nbell-panel) n a rien montre de decidable en ${sekunden} s : `
        + (!s ? "le panneau ne s est pas ouvert"
          : s.skelett ? "le squelette de chargement (.nc-skel) est encore la"
            : "ni ligne (.nc-item), ni groupe (.nc-gruppe), ni « aucune notification » (.nc-leer)") };
  }
  let aufgefaltet = 0;
  for (let i = 0; i < 4; i++) {
    const zu = await page.evaluate(() => {
      const kopf = [...document.querySelectorAll(".nbell-panel .nc-gruppe-h")]
        .filter((h) => String((h.querySelector(".nc-gruppe-pf") || {}).innerText || "").includes("▸"));
      kopf.forEach((h) => h.click());
      return kopf.length;
    });
    aufgefaltet += zu;
    if (!zu) break;
    await warten(350);
  }
  const gelesen = await page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const p = document.querySelector(".nbell-panel");
    if (!p) return null;
    return {
      noch_zu: [...p.querySelectorAll(".nc-gruppe-h")]
        .filter((h) => String((h.querySelector(".nc-gruppe-pf") || {}).innerText || "").includes("▸")).length,
      gruppen: [...p.querySelectorAll(".nc-gruppe-h b")].map((b) => n(b.innerText)),
      eintraege: [...p.querySelectorAll(".nc-item")].map((i) => ({
        titel: n((i.querySelector(".nc-t") || {}).innerText),
        text: n((i.querySelector(".nc-x") || {}).innerText).slice(0, 300),
        kritisch: /(^|\s)p-kritisch(\s|$)/.test(String(i.className || "")),
      })),
    };
  });
  if (!gelesen) return { messbar: false, badge: auf.badge, grund: "le panneau de la cloche s est referme pendant la lecture" };
  return { messbar: true, badge: auf.badge, aufgefaltet, noch_zu: gelesen.noch_zu,
    anzahl: gelesen.eintraege.length, gruppen: gelesen.gruppen.slice(0, 14),
    eintraege: gelesen.eintraege };
}

/** Referme le panneau par la cloche elle-meme — jamais par une ligne. */
async function glockeSchliessen(page) {
  await page.evaluate(() => {
    if (!document.querySelector(".nbell-panel")) return;
    const b = document.querySelector(".nbell-wrap button.nbell");
    if (b) b.click();
  });
  await warten(350);
}

// ---- La Durchfuehrung (DurchfuehrungBoard + PraesenzKontrolle) ------------

/** Passe le filtre de « DURCHFÜHRUNG DER SCHICHTEN » sur « Alle » : sans lui,
 *  seules les lignes encore ouvertes se rendent, et une semaine deja
 *  constatee paraitrait vide. La section se reconnait a ses quatre Kpi ;
 *  le bouton voulu est celui qui ne porte PAS la classe `on`. */
async function alleSchichtenZeigen(page) {
  return page.evaluate(() => {
    const sek = [...document.querySelectorAll("section.sec")]
      .find((s) => s.querySelector(".sec-b .kpis") && s.querySelectorAll(".sec-act button").length === 2
        && !s.querySelector(".taa-kpi"));
    if (!sek) return { ok: false, grund: "aucune section « DURCHFÜHRUNG DER SCHICHTEN » (quatre Kpi + deux boutons de filtre)" };
    const knoepfe = [...sek.querySelectorAll(".sec-act button")];
    const aus = knoepfe.find((b) => !/(^|\s)on(\s|$)/.test(b.className));
    if (!aus) return { ok: true, schon: true };
    aus.click();
    return { ok: true, schon: false };
  });
}

/** Les lignes de « BEENDETE SCHICHTEN », avec leur pastille (green / red /
 *  slate) et les signes de leurs boutons. */
const schichtenLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sek = [...document.querySelectorAll("section.sec")].find((s) => {
    const x = s.querySelector(".sec-n");
    return x && (x.innerText || "").includes("📋");
  });
  if (!sek) return { sektion: false, zeilen: [] };
  return {
    sektion: true,
    kopf: n((sek.querySelector(".sec-t") || {}).innerText),
    leer: !!sek.querySelector(".empty"),
    zeilen: [...sek.querySelectorAll(".sec-b > .kf-item")].map((k) => {
      const chips = [...k.querySelectorAll(".kf-item-h .kf-chip")];
      const chip = chips[chips.length - 1];
      return {
        name: n((k.querySelector(".kf-item-t") || {}).innerText),
        wo: n((k.querySelector(".kf-item-h .kf-item-g") || {}).innerText),
        pastille: chip ? String(chip.className || "").replace("kf-chip", "").trim() : null,
        pastilleText: n((chip || {}).innerText),
        knoepfe: [...k.querySelectorAll(".kf-lt-akt button")].map((b) => n(b.innerText)),
      };
    }),
  };
});

/** Clique, DANS la ligne d une Schicht (nom + chantier), le bouton qui
 *  commence par `zeichen` (✓ Durchgeführt, ✗ Nicht durchgeführt,
 *  ↩ Feststellung zurücknehmen). */
const schichtKnopf = (page, name, wo, zeichen) => page.evaluate(({ na, wo, z }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sek = [...document.querySelectorAll("section.sec")].find((s) => {
    const x = s.querySelector(".sec-n");
    return x && (x.innerText || "").includes("📋");
  });
  if (!sek) return { ok: false, grund: "section « BEENDETE SCHICHTEN » absente" };
  const k = [...sek.querySelectorAll(".sec-b > .kf-item")].find((x) =>
    n((x.querySelector(".kf-item-t") || {}).innerText) === na
    && n((x.querySelector(".kf-item-h .kf-item-g") || {}).innerText) === wo);
  if (!k) return { ok: false, grund: `aucune ligne « ${na} · ${wo} »` };
  const b = [...k.querySelectorAll(".kf-lt-akt button")]
    .filter((x) => n(x.innerText).startsWith(z) && !x.disabled && x.getBoundingClientRect().height > 0)[0];
  if (!b) {
    return { ok: false, grund: `aucun bouton actif commencant par « ${z} » dans la ligne`,
      knoepfe: [...k.querySelectorAll(".kf-lt-akt button")].map((x) => n(x.innerText) + (x.disabled ? " [zu]" : "")) };
  }
  b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
  return { ok: true, text: n(b.innerText) };
}, { na: name, wo, z: zeichen });

/** Les cartes de la Präsenz-Kontrolle et leurs lignes de personnes. */
const praesenzLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const wurzel = document.querySelector(".pkx");
  if (!wurzel) return { panel: false, karten: [] };
  return {
    panel: true,
    hinweise: [...wurzel.querySelectorAll(":scope > .hint")].map((h) => n(h.innerText).slice(0, 160)),
    karten: [...wurzel.querySelectorAll(".pkx-card")].map((k, i) => {
      const chip = k.querySelector(".pkx-h .wchip");
      return {
        i,
        baustelle: n((k.querySelector(".pkx-h b") || {}).innerText),
        tag: n((k.querySelector(".pkx-tag") || {}).innerText),
        statusFarbe: chip ? String(chip.className || "").replace("wchip", "").trim() : null,
        statusText: n((chip || {}).innerText),
        bilanz: n((k.querySelector(".pkx-bilanz") || {}).innerText),
        // S63 : la ligne d avertissement des absents non constates. Sa presence
        // fait REFUSER la cloture : une carte qui la porte n est pas jouable.
        warnung: [...k.querySelectorAll(":scope > .fns")].map((f) => n(f.innerText))
          .find((t) => t.startsWith("⚠")) || null,
        aktionen: [...k.querySelectorAll(".pkx-actions button")].map((b) => n(b.innerText)),
        personen: [...k.querySelectorAll(".pk-zeile")].map((z, j) => {
          const st = z.querySelector(".pk-status .wchip");
          const diff = z.querySelector(".pk-diff .wchip");
          return {
            j,
            name: n((z.querySelector(".pkx-name b") || {}).innerText),
            soll: n((z.querySelector(".pk-soll") || {}).innerText),
            ist: n((z.querySelector(".pk-real") || {}).innerText),
            istFelder: z.querySelectorAll(".pkx-ist input").length,
            statusFarbe: st ? String(st.className || "").replace("wchip", "").trim() : null,
            statusText: n((st || {}).innerText),
            differenz: diff ? { text: n(diff.innerText), farbe: String(diff.className || "").replace("wchip", "").trim() } : null,
            grund: n((z.querySelector(".pk-grund") || {}).innerText) || null,
            geste: [...z.querySelectorAll(".anw-btns button")].map((b) => n(b.innerText)),
          };
        }),
      };
    }),
  };
});

// ============================================================
//  24.09.2026 · LA SEQUENCE FINALE : LES DEUX GESTES DE LA DURCHFÜHRUNG SE
//  JOUENT POUR DE VRAI (JOSAN_V10_SCHLUSSSEQUENZ=spielen, staging, photo A
//  relue). Hors fenetre ils restent ce qu ils sont : une lecture qui nomme la
//  Schicht qui manque. Dans la fenetre, le retour de chaque ecriture est la
//  RESTAURATION de la photo A : state:anwesen, state:ist, state:elkontrolle
//  (le controle), state:durchfuehrung, state:notifv2 et state:eventlog sont
//  dans BACKUP_KEYS. Aucune porte de retour de l ecran n est jouee pour
//  « remettre » : ↩ wieder öffnen SUPPRIME l entree, il ne la rend pas.
// ============================================================
/** Clique, dans la carte `ci` de la Präsenz-Kontrolle, le bouton `zeichen`
 *  d une personne (`pj`) ou de la barre d actions (`pj` nul). Le clic est
 *  mesure : bouton ouvert, dans la fenetre, non recouvert. */
const praesenzKlick = (page, ci, pj, zeichen) => page.evaluate(({ ci, pj, zeichen }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const k = [...document.querySelectorAll(".pkx .pkx-card")][ci];
  if (!k) return { ok: false, grund: `la carte n° ${ci} a disparu` };
  const wurzel = pj == null ? k.querySelector(".pkx-actions") : [...k.querySelectorAll(".pk-zeile")][pj];
  if (!wurzel) return { ok: false, grund: pj == null ? "la carte ne porte pas de barre d actions" : `la ligne n° ${pj} a disparu` };
  const b = [...wurzel.querySelectorAll("button")].find((x) => n(x.innerText).startsWith(zeichen));
  if (!b) return { ok: false, grund: `aucun bouton « ${zeichen} » a cet endroit`, knoepfe: [...wurzel.querySelectorAll("button")].map((x) => n(x.innerText)) };
  if (b.disabled) return { ok: false, grund: `« ${n(b.innerText)} » est desactive` };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  const r = b.getBoundingClientRect();
  const cx = Math.round(r.left + r.width / 2), cy = Math.round(r.top + r.height / 2);
  const dessus = document.elementFromPoint(cx, cy);
  if (!(dessus === b || b.contains(dessus) || (dessus && dessus.contains(b)))) return { ok: false, grund: `« ${n(b.innerText)} » est recouvert en ${cx},${cy}` };
  b.click();
  return { ok: true, text: n(b.innerText) };
}, { ci, pj, zeichen });

/** Pose les deux heures Ist d une personne : champ non controle
 *  (`defaultValue`), l ecriture part au `onBlur` (istSetzen). */
const praesenzIstSetzen = (page, ci, pj, von, bis) => page.evaluate(({ ci, pj, von, bis }) => {
  const k = [...document.querySelectorAll(".pkx .pkx-card")][ci];
  const z = k ? [...k.querySelectorAll(".pk-zeile")][pj] : null;
  const f = z ? [...z.querySelectorAll(".pkx-ist input")] : [];
  if (f.length < 2) return { ok: false, grund: `${f.length} champ(s) Ist sur la ligne (attendu : deux)` };
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
  for (const [el, v] of [[f[0], von], [f[1], bis]]) {
    el.scrollIntoView({ block: "center", behavior: "instant" });
    el.focus(); setter.call(el, v);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.blur();
  }
  return { ok: true };
}, { ci, pj, von, bis });

const hhmmPlus = (hhmm, m) => {
  const x = /^(\d{1,2}):(\d{2})$/.exec(String(hhmm || ""));
  if (!x) return null;
  const t = Math.min(23 * 60 + 59, +x[1] * 60 + +x[2] + m);
  return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
};

/** LA PRÄSENZ-KONTROLLE, JOUEE : 🔴 avec motif puis 🟢 sur une personne,
 *  ses heures Ist, 🟢 sur les autres, puis « 🔒 Kontrolle abschließen ».
 *  La carte visee : le jeudi du Probekasten du moyeu BE-EL2 s il est rendu,
 *  sinon la premiere carte encore ouverte qui porte une personne. PASS apres
 *  UN rechargement : la carte n offre plus que « ↩ » (fermee), ses champs Ist
 *  ont disparu (bord n°95), la personne jouee se relit presente (pastille
 *  verte) avec les heures posees. */
async function praesenzImFenster(page, o, fenster) {
  const lu = { fenster: { photo_sha: String(fenster.sha).slice(0, 16), alter_h: fenster.alter_h } };
  const nav = await zuDurchfuehrung(page, o);
  if (!nav.ok) return { statut: "BLOCKED", lu: { ...lu, nav }, grund: `ecran Durchführung non atteint : ${nav.grund || "?"}` };
  const g0 = await bisWahr(() => praesenzLesen(page), (p) => p && p.panel && p.karten.length > 0, 30);
  const p0 = g0.wert;
  if (!p0 || !p0.panel || !p0.karten.length) return { statut: "BLOCKED", lu: { ...lu, p0 }, grund: "aucune carte de Präsenz-Kontrolle dans la semaine affichee" };
  const offen = (k) => k.aktionen.some((a) => a.startsWith("🔒")) && k.personen.some((z) => z.geste.length >= 2);
  const kandidaten = p0.karten.filter(offen);
  const karte = kandidaten.find((k) => /BE-EL2 Probekasten/.test(k.baustelle)) || kandidaten[0] || null;
  if (!karte) return { statut: "BLOCKED", lu: { ...lu, karten: p0.karten.slice(0, 6).map((k) => ({ baustelle: k.baustelle, tag: k.tag, aktionen: k.aktionen })) }, grund: "aucune carte encore ouverte (« 🔒 Kontrolle abschließen » offert) avec une personne a constater" };
  const ci = karte.i;
  const pa = karte.personen.find((z) => z.geste.length >= 2);
  const soll = /(\d{1,2}:\d{2})\s*[-–]\s*(\d{1,2}:\d{2})/.exec(pa.soll || "");
  const von = soll ? soll[1] : "07:00";
  const bis = soll ? hhmmPlus(soll[2], 30) : "15:30";
  lu.karte = { baustelle: karte.baustelle, tag: karte.tag, personen: karte.personen.map((z) => z.name) };
  lu.person = { name: pa.name, soll: pa.soll, vorher: `${pa.statusText} · ${pa.statusFarbe}` };
  const zeile = (p, name) => {
    const k = (p.karten || []).find((x) => x.baustelle === karte.baustelle && x.tag === karte.tag);
    return k ? { k, z: k.personen.find((y) => y.name === name) || null } : { k: null, z: null };
  };
  const warte = (pruef, sek = 240) => bisWahr(async () => { const p = await praesenzLesen(page); return pruef(p) ? p : null; }, (x) => !!x, sek);
  const ciJetzt = async () => { const p = await praesenzLesen(page); const k = (p.karten || []).find((x) => x.baustelle === karte.baustelle && x.tag === karte.tag); return k ? k.i : ci; };
  const motifTl = `BE-TL · teamleiter-praesenz-kontrolle · sequence finale · ${LAUF}`;

  // ① 🔴 avec son motif obligatoire (la boite porte un champ Pflicht).
  const r1 = await praesenzKlick(page, await ciJetzt(), pa.j, "🔴");
  if (!r1.ok) return { statut: "BLOCKED", lu, grund: `« 🔴 » : ${r1.grund}` };
  const b1 = await boxDurchlaufen(page, { eingabe: motifTl, pflicht: true });
  lu.abwesend_box = b1.gelesen || null;
  if (!b1.ok) return { statut: "FAIL", lu, grund: `la boite de l absence : ${b1.grund}` };
  const w1 = await warte((p) => { const { z } = zeile(p, pa.name); return z && /red/.test(z.statusFarbe || "") && String(z.grund || "").includes(motifTl); });
  if (!w1.ok) return { statut: "FAIL", lu, grund: "apres « 🔴 », la ligne ne se relit pas absente (pastille rouge) avec le motif ecrit" };
  // ② 🟢 : la meme personne redevient presente (le motif d absence tombe).
  const r2 = await praesenzKlick(page, await ciJetzt(), pa.j, "🟢");
  if (!r2.ok) return { statut: "FAIL", lu, grund: `« 🟢 » : ${r2.grund}` };
  const w2 = await warte((p) => { const { z } = zeile(p, pa.name); return z && /green/.test(z.statusFarbe || ""); });
  if (!w2.ok) return { statut: "FAIL", lu, grund: "apres « 🟢 », la ligne ne se relit pas presente (pastille verte)" };
  // ③ Les heures Ist, a 30 min du plan.
  const r3 = await praesenzIstSetzen(page, await ciJetzt(), pa.j, von, bis);
  if (!r3.ok) return { statut: "FAIL", lu, grund: `Ist von/bis : ${r3.grund}` };
  await warten(1500);
  // ④ Les autres personnes presentes : sans absent non constate, le cadenas
  //    se ferme (S63 refuserait sinon).
  for (const z of karte.personen.filter((x) => x.name !== pa.name && x.geste.length >= 2 && !/green/.test(x.statusFarbe || ""))) {
    const r = await praesenzKlick(page, await ciJetzt(), z.j, "🟢");
    if (!r.ok) return { statut: "BLOCKED", lu, grund: `« 🟢 » pour « ${z.name} » : ${r.grund}` };
    await warte((p) => { const y = zeile(p, z.name).z; return y && /green/.test(y.statusFarbe || ""); }, 120);
  }
  // ⑤ Le cadenas.
  const r5 = await praesenzKlick(page, await ciJetzt(), null, "🔒");
  if (!r5.ok) return { statut: "FAIL", lu, grund: `« 🔒 Kontrolle abschließen » : ${r5.grund}` };
  // Le champ de cette boite est FACULTATIF : `boxDurchlaufen` y pose la marque
  // du lot s il est rendu, et ne l exige pas.
  const b5 = await boxDurchlaufen(page, { anker: "teamleiter-praesenz-kontrolle" });
  lu.abschluss_box = b5.gelesen || null;
  if (!b5.ok) return { statut: "FAIL", lu, grund: `la boite « Kontrolle abschließen? » : ${b5.grund}` };
  const w5 = await warte((p) => { const { k } = zeile(p, pa.name); return k && !k.aktionen.some((a) => a.startsWith("🔒")); });
  if (!w5.ok) {
    return { statut: "FAIL", lu, grund: "la carte offre encore « 🔒 Kontrolle abschließen » 240 s apres la confirmation (refus S63 ? le toast ne se lit pas ici)" };
  }
  lu.schreibungen = await schreibungenAbwarten(page, 240);
  if (!lu.schreibungen.ok) return { statut: "BLOCKED", lu, grund: "la carte est fermee a l ecran mais des ecritures restent en vol : pas de rechargement par-dessus" };
  try { await page.reload({ waitUntil: "networkidle2" }); } catch (e) { lu.neuladen_fehler = String((e && e.message) || e).slice(0, 160); }
  const nav2 = await zuDurchfuehrung(page, o);
  if (!nav2.ok) return { statut: "BLOCKED", lu, grund: `apres le rechargement : ${nav2.grund || "?"}` };
  const w6 = await warte((p) => { const { k, z } = zeile(p, pa.name); return k && z && !k.aktionen.some((a) => a.startsWith("🔒")); }, 60);
  const relu = w6.ok ? zeile(w6.wert, pa.name) : { k: null, z: null };
  lu.nach_neuladen = relu.k ? { statusText: relu.k.statusText, aktionen: relu.k.aktionen, person: relu.z } : null;
  if (!relu.k || !relu.z) return { statut: "FAIL", lu, grund: "apres le rechargement, la carte jouee ne se relit plus fermee" };
  if (!/green/.test(relu.z.statusFarbe || "")) return { statut: "FAIL", lu, grund: `apres le rechargement, « ${pa.name} » n est plus presente (pastille « ${relu.z.statusFarbe} »)` };
  if (relu.z.istFelder > 0) return { statut: "FAIL", lu, grund: "defaut n°95 : la carte est fermee et les champs Ist restent saisissables" };
  if (!String(relu.z.ist || "").includes(von) || !String(relu.z.ist || "").includes(bis)) {
    return { statut: "FAIL", lu, grund: `apres le rechargement, l Ist de « ${pa.name} » se lit « ${relu.z.ist} » et non ${von}–${bis}` };
  }
  lu.restauration = "state:anwesen, state:ist, state:elkontrolle, state:eventlog et state:notifv2 reviennent a la photo A (↩ wieder öffnen n est PAS joue : il supprimerait l entree au lieu de la rendre)";
  return { statut: "PASS", lu };
}

/** LE CONSTAT DE LA DURCHFÜHRUNG, JOUE DANS SES TROIS PORTES : ✓, ✗ (motif
 *  du catalogue, question de danger) et ↩ (motif obligatoire). La ligne
 *  visee : une Schicht d un Kasten du bloc BE (« BE-EL… ») si le board en
 *  porte une, sinon la premiere ligne constatable de la semaine. Depuis une
 *  ligne OUVERTE : ✓ puis ↩ puis ✗ puis ↩ — elle finit ouverte, comme
 *  trouvee. Depuis une ligne VERTE : ↩ puis ✗ puis ↩ puis ✓ — elle finit
 *  verte (auteur et heure neufs : la restauration rend l original). Chaque
 *  pas se relit a la CLASSE de sa pastille (green / red / slate). */
async function durchfuehrungImFenster(page, o, fenster) {
  const lu = { fenster: { photo_sha: String(fenster.sha).slice(0, 16), alter_h: fenster.alter_h }, schritte: [] };
  const nav = await zuDurchfuehrung(page, o);
  if (!nav.ok) return { statut: "BLOCKED", lu, grund: `ecran Durchführung non atteint : ${nav.grund || "?"}` };
  const bereit = await sektionAbwarten(page, "📋");
  if (!bereit.ok) return { statut: "BLOCKED", lu, grund: "la section « 📋 » (BEENDETE SCHICHTEN) ne se rend pas" };
  await alleSchichtenZeigen(page);
  await warten(800);
  const s0 = (await bisWahr(() => schichtenLesen(page), (s) => s && s.sektion && s.zeilen.length > 0, 30)).wert;
  if (!s0 || !s0.zeilen.length) return { statut: "BLOCKED", lu, grund: "aucune Schicht terminee dans la semaine affichee" };
  const spielbar = s0.zeilen.filter((z) => (z.pastille || "").match(/slate|green/) && z.knoepfe.length);
  const ziel = spielbar.find((z) => /BE-EL\d/.test(z.wo)) || spielbar.find((z) => /slate/.test(z.pastille)) || spielbar[0] || null;
  if (!ziel) return { statut: "BLOCKED", lu, grund: "aucune ligne ouverte ou verte ne porte de bouton : le domaine durchfuehrung est refuse a ce profil" };
  lu.zeile = { name: ziel.name, wo: ziel.wo, vorher: ziel.pastille };
  const motifTl = `BE-TL · teamleiter-durchfuehrung-abschluss · sequence finale · ${LAUF}`;
  const lesen = async () => { const s = await schichtenLesen(page); return (s.zeilen || []).find((z) => z.name === ziel.name && z.wo === ziel.wo) || null; };
  const warteAuf = async (farbe) => bisWahr(lesen, (z) => !!z && new RegExp(farbe).test(z.pastille || ""), 240);
  const schritt = async (zeichen, farbe) => {
    const k = await schichtKnopf(page, ziel.name, ziel.wo, zeichen);
    if (!k.ok) return { ok: false, grund: `« ${zeichen} » : ${k.grund}` };
    if (zeichen === "✗") {
      await warten(600);
      const f = await page.evaluate(({ na, wo }) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sek = [...document.querySelectorAll("section.sec")].find((s) => (s.querySelector(".sec-n") || {}).innerText && s.querySelector(".sec-n").innerText.includes("📋"));
        const kk = sek && [...sek.querySelectorAll(".sec-b > .kf-item")].find((x) => n((x.querySelector(".kf-item-t") || {}).innerText) === na && n((x.querySelector(".kf-item-h .kf-item-g") || {}).innerText) === wo);
        const form = kk && kk.querySelector(".kf-lt-form");
        const sel = form && form.querySelector("select");
        // 09.10.2026, audit lot 1 : le motif est une JosanWahl
        // (DurchfuehrungBoard.jsx l.569) ; la forme recoit son repere et le
        // choix se fait hors de cet appel, par le rang.
        if (!sel && form && form.querySelector(".jw-knopf")) {
          document.querySelectorAll("[data-be-ziel=\"tl2-grund\"]").forEach((x) => x.removeAttribute("data-be-ziel"));
          form.setAttribute("data-be-ziel", "tl2-grund");
          return { ok: true, hauswahl: true };
        }
        if (!sel) return { ok: false, grund: "le formulaire du motif ne s ouvre pas" };
        // Le motif le plus NEUTRE du catalogue : nommer n est pas condamner.
        const opt = [...sel.options].find((x) => x.value === "sonstiges");
        if (!opt) return { ok: false, grund: `le catalogue ne porte pas « sonstiges » (${[...sel.options].map((x) => x.value).join(", ")})` };
        Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(sel, "sonstiges");
        sel.dispatchEvent(new Event("change", { bubbles: true }));
        return { ok: true };
      }, { na: ziel.name, wo: ziel.wo });
      if (f.ok && f.hauswahl) {
        // « Sonstiges » : 6e de AUSFALL_GRUENDE (durchfuehrung/logic.js
        // l.54), derriere « — Grund wählen — » : le rang 6.
        const w = await waehlen(page, null, { innerhalb: "[data-be-ziel=\"tl2-grund\"]", index: 0 }, 6, { marke: "tl2-grund" });
        if (!w.ok) return { ok: false, grund: `« ✗ » : le motif « Sonstiges » ne se pose pas : ${w.grund}` };
      }
      if (!f.ok) return { ok: false, grund: `« ✗ » : ${f.grund}` };
      await warten(500);
      const sp = await page.evaluate(({ na, wo }) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sek = [...document.querySelectorAll("section.sec")].find((s) => (s.querySelector(".sec-n") || {}).innerText && s.querySelector(".sec-n").innerText.includes("📋"));
        const kk = sek && [...sek.querySelectorAll(".sec-b > .kf-item")].find((x) => n((x.querySelector(".kf-item-t") || {}).innerText) === na && n((x.querySelector(".kf-item-h .kf-item-g") || {}).innerText) === wo);
        const b = kk && kk.querySelector(".kf-lt-form .kf-lt-akt button");
        if (!b || b.disabled) return false;
        b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
      }, { na: ziel.name, wo: ziel.wo });
      if (!sp) return { ok: false, grund: "« ✗ » : le bouton d enregistrement du motif est absent ou ferme" };
    }
    // ✓ n ouvre pas de boite ; ✗ et ↩ en ouvrent une. ↩ porte un motif
    // OBLIGATOIRE (DurchfuehrungBoard, « Feststellung zurücknehmen? ») : il
    // recoit le motif de ce geste. ✗ n a qu une question de danger : rien
    // n est dicte, `boxDurchlaufen` remplit ce que la boite porterait.
    if (zeichen === "✓") {
      // Sur un mois ouvert « ✓ » ecrit sans question ; une boite qui paraitrait
      // quand meme (mois clos : correction a motif) est remplie, jamais laissee.
      const auf = await bisWahr(() => boxOffen(page), (x) => x === true, 3);
      if (auf.ok) {
        const b = await boxDurchlaufen(page, { anker: "teamleiter-durchfuehrung-abschluss" });
        if (!b.ok) return { ok: false, grund: `« ✓ » : ${b.grund}` };
      }
    } else {
      const b = zeichen === "↩"
        ? await boxDurchlaufen(page, { eingabe: motifTl, pflicht: true })
        : await boxDurchlaufen(page, { anker: "teamleiter-durchfuehrung-abschluss" });
      if (!b.ok) return { ok: false, grund: `« ${zeichen} » : ${b.grund}`, box: b.gelesen || null };
    }
    const w = await warteAuf(farbe);
    lu.schritte.push({ zeichen, soll: farbe, gelesen: w.wert ? w.wert.pastille : null });
    return w.ok ? { ok: true } : { ok: false, grund: `apres « ${zeichen} », la pastille ne se relit pas « ${farbe} » en 240 s (lue : « ${w.wert ? w.wert.pastille : "ligne absente"} »)` };
  };
  const reihe = /slate/.test(ziel.pastille)
    ? [["✓", "green"], ["↩", "slate"], ["✗", "red"], ["↩", "slate"]]
    : [["↩", "slate"], ["✗", "red"], ["↩", "slate"], ["✓", "green"]];
  for (const [zeichen, farbe] of reihe) {
    const r = await schritt(zeichen, farbe);
    if (!r.ok) return { statut: "FAIL", lu, grund: r.grund };
  }
  const endFarbe = reihe[reihe.length - 1][1];
  lu.schreibungen = await schreibungenAbwarten(page, 240);
  if (!lu.schreibungen.ok) return { statut: "BLOCKED", lu, grund: "les quatre constats se relisent, mais des ecritures restent en vol : pas de rechargement par-dessus" };
  try { await page.reload({ waitUntil: "networkidle2" }); } catch (e) { lu.neuladen_fehler = String((e && e.message) || e).slice(0, 160); }
  const nav2 = await zuDurchfuehrung(page, o);
  if (!nav2.ok) return { statut: "BLOCKED", lu, grund: `apres le rechargement : ${nav2.grund || "?"}` };
  await sektionAbwarten(page, "📋");
  await alleSchichtenZeigen(page);
  const w = await bisWahr(lesen, (z) => !!z && new RegExp(endFarbe).test(z.pastille || ""), 60);
  lu.nach_neuladen = w.wert ? w.wert.pastille : null;
  if (!w.ok) return { statut: "FAIL", lu, grund: `apres le rechargement, la ligne « ${ziel.name} · ${ziel.wo} » se relit « ${lu.nach_neuladen || "absente"} » et non « ${endFarbe} »` };
  lu.restauration = "state:durchfuehrung (constat, auteur, heure, motif), les propositions de note, les cloches et le Verlauf reviennent a la photo A";
  return { statut: "PASS", lu };
}

// ============================================================
//  LA TABLE DES GESTES. L ordre suit celui du document ; chaque geste est
//  autonome — il atteint son ecran et fabrique lui-meme sa precondition.
// ============================================================
export const GESTE = {

  // ----------------------------------------------------------
  //  S57 · Ziele › Prüfung (Abschließen / Unzureichend)
  //
  //  Fiche : un Ziel « 📩 Rückmeldung: erledigt » se tranche par « ✓
  //  Abschließen » (→ erreicht) ou par « ↩ Unzureichend » avec un champ
  //  OBLIGATOIRE (« Was ist nachzubessern? »). Les deux moities se jouent
  //  ici, dans l ordre ou un homme les ferait : on rend d abord l objectif
  //  (la boucle se rouvre), l Abteilung remelde, puis on le clot.
  //
  //  La precondition — un Ziel au statut « gemeldet » — ne peut PAS venir de
  //  cet ecran : la porte `zielStatus` refuse « gemeldet » comme cible. Elle
  //  vient donc de l ecran de l Abteilung (« Meine Aufgaben » › MEINE ZIELE),
  //  le seul qui porte `zielRueckmelden`, et c est pourquoi le Ziel est pose
  //  SUR l Abteilung « teamleiter ».
  //
  //  Ce qui est relu, dans cet ordre : la pastille bleue et la note « 📩 » de
  //  la Rückmeldung ; puis la pastille orange et la consigne « ↩ Nachzubessern »
  //  apres le renvoi ; puis la pastille verte apres la cloture. La garde du
  //  champ Pflicht est mesuree DANS la boite ET JUGEE : un bouton ouvert sans
  //  texte fait sortir ce geste en FAIL.
  //
  //  Le Ziel porte le jour de l HORLOGE DE LA PAGE (sans quoi ZieleTab ne le
  //  montre pas), et il est EFFACE a la fin par son 🗑 : un objectif du banc
  //  laisse « erreicht » entrerait dans le taux d atteinte que la GF relit.
  // ----------------------------------------------------------
  "teamleiter-ziel-pruefung": async (page, o) => {
    const titel = NOM_ZIEL_PRUEF;
    const angelegt = await zielAnlegen(page, o, titel, { beschreibung: "Bloc BE — Prüfung der Rückmeldung." });
    if (!angelegt.ok) return { statut: "BLOCKED", lu: angelegt, grund: `precondition impossible (Ziel a juger) : ${angelegt.grund}` };

    const gemeldet = await zielRueckmelden(page, o, titel, "Bloc BE — Arbeit erledigt, bitte prüfen.");
    if (!gemeldet.ok) return { statut: "BLOCKED", lu: { angelegt: angelegt.gelesen, gemeldet }, grund: `precondition impossible (Rückmeldung de l Abteilung) : ${gemeldet.grund}` };

    const nav = await zuZiele(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu: nav, grund: `ecran Ziele non atteint : ${nav.grund || "?"}` };

    // ① Le Ziel est-il bien sous les yeux du poseur, en « gemeldet », avec la note ?
    const beiPoseur = await bisWahr(() => zielLesen(page, titel), (z) => z.da && z.farbe === "blau", 25);
    const z0 = beiPoseur.wert;
    if (!beiPoseur.ok) {
      return { statut: "FAIL", lu: z0,
        grund: `le Ziel devrait etre « gemeldet » (pastille bleue) chez le poseur, l ecran rend « ${(z0 && z0.farbe) || "rien"} »` };
    }
    if (!z0.rueckmeldung) {
      return { statut: "FAIL", lu: z0, grund: "la note de l Abteilung (« 📩 … ») n est pas affichee sous le Ziel : la Prüfung se ferait a l aveugle (bord de la fiche)" };
    }

    // ② « ↩ Unzureichend » — le champ est obligatoire, la consigne revient sur la carte.
    const nachbesserung = "Bloc BE — es fehlt noch der Nachweis der zweiten Schicht.";
    const zurueck = await zielKnopf(page, titel, "↩");
    if (!zurueck.ok) return { statut: "BLOCKED", lu: { z0, zurueck }, grund: `le bouton « ↩ Unzureichend » est absent d un Ziel gemeldet : ${zurueck.grund}` };
    // `pflicht` : « Was ist nachzubessern? » est declare obligatoire par la
    // porte (zielUnzureichendFrage). La garde est donc JUGEE, pas seulement lue.
    const boxZurueck = await boxDurchlaufen(page, { eingabe: nachbesserung, pflicht: true });
    if (!boxZurueck.ok) return { statut: "FAIL", lu: { z0, boxZurueck }, grund: `la boite « Ziel zurückgeben? » : ${boxZurueck.grund}` };
    await schreibungenAbwarten(page, 45);
    const nachZurueck = await bisWahr(() => zielLesen(page, titel), (z) => z.da && z.farbe === "orange", 25);
    const z1 = nachZurueck.wert;
    if (!nachZurueck.ok) {
      return { statut: "FAIL", lu: { z0, z1, boxZurueck },
        grund: `apres « Unzureichend » la pastille devrait etre orange, l ecran rend « ${(z1 && z1.farbe) || "rien"} »` };
    }
    if (!z1.nachbesserung || !z1.nachbesserung.includes("Nachweis")) {
      return { statut: "FAIL", lu: { z0, z1 }, grund: "la consigne de renvoi (« ↩ Nachzubessern: … ») n est pas relue sur la carte" };
    }

    // ③ L Abteilung remelde, puis « ✓ Abschließen » clot pour de bon.
    const gemeldet2 = await zielRueckmelden(page, o, titel, "Bloc BE — Nachweis nachgereicht.");
    if (!gemeldet2.ok) return { statut: "FAIL", lu: { z1, gemeldet2 }, grund: `la boucle ne se rouvre pas : ${gemeldet2.grund}` };
    const nav2 = await zuZiele(page, o);
    if (!nav2.ok) return { statut: "BLOCKED", lu: nav2, grund: `ecran Ziele non atteint : ${nav2.grund || "?"}` };
    const wiederGemeldet = await bisWahr(() => zielLesen(page, titel), (z) => z.da && z.farbe === "blau", 25);
    if (!wiederGemeldet.ok) {
      return { statut: "FAIL", lu: { z2: wiederGemeldet.wert },
        grund: "le Ziel ne repasse pas en « gemeldet » apres la seconde Rückmeldung" };
    }
    const ab = await zielKnopf(page, titel, "✓");
    if (!ab.ok) return { statut: "BLOCKED", lu: { z2: wiederGemeldet.wert, ab }, grund: `le bouton « ✓ Abschließen » est absent : ${ab.grund}` };
    const boxAb = await boxDurchlaufen(page, { anker: "teamleiter-ziel-pruefung/abschliessen" });
    if (!boxAb.ok) return { statut: "FAIL", lu: { boxAb }, grund: `la boite « Ziel abschließen? » : ${boxAb.grund}` };
    await schreibungenAbwarten(page, 45);
    const nachAb = await bisWahr(() => zielLesen(page, titel), (z) => z.da && z.farbe === "gruen", 25);
    const z3 = nachAb.wert;
    if (!nachAb.ok) {
      return { statut: "FAIL", lu: { z3, boxAb },
        grund: `apres « Abschließen » la pastille devrait etre verte (erreicht), l ecran rend « ${(z3 && z3.farbe) || "rien"} »` };
    }
    if (!z3.erreichtAm) {
      return { statut: "FAIL", lu: z3, grund: "le jour d atteinte (« ✓ erreicht am … », regle S74) n est pas ecrit sur la carte apres la Prüfung" };
    }
    // Le Ziel de ce lot repart : laisse « erreicht », il gonflerait le taux
    // d atteinte du jour que la GF relit (`zielFortschritt`).
    const aufgeraeumt = await zielAufraeumen(page, o, titel, "teamleiter-ziel-pruefung/aufraeumen");
    return { statut: "PASS", lu: {
      titel, tag_der_seite: angelegt.tag || null,
      gemeldet: { farbe: z0.farbe, chip: z0.statusChip, note: z0.rueckmeldung, knoepfe: z0.knoepfe.map((k) => k.text) },
      boite_zurueckgeben: boxZurueck.gelesen,
      // La garde du champ Pflicht est JUGEE dans boxDurchlaufen : si le bouton
      // avait ete ouvert sans texte, ce geste serait deja sorti en FAIL.
      ok_frei_ohne_text: boxZurueck.okFreiOhneText, ok_frei_mit_text: boxZurueck.okFreiMitText,
      pflicht_garde_geprueft: true,
      unzureichend: { farbe: z1.farbe, chip: z1.statusChip, nachbesserung: z1.nachbesserung },
      boite_abschliessen: boxAb.gelesen,
      erreicht: { farbe: z3.farbe, chip: z3.statusChip, erreichtAm: z3.erreichtAm },
      aufgeraeumt,
    } };
  },

  // ----------------------------------------------------------
  //  S57 · Ziele › erreicht / verfehlt / offen (verdict direct)
  //
  //  Fiche : les trois verdicts sont accessibles a tout moment, sans
  //  Rückmeldung, sur toute ligne de Ziel (sauf celui de l etat courant).
  //  Bord de la fiche, regle S74 : « ↺ offen » sur un Ziel deja « erreicht »
  //  NE REECRIT PAS `erreichtAm` — le passe ne se reecrit pas. On le mesure :
  //  la date d atteinte doit survivre au retour a « offen ».
  // ----------------------------------------------------------
  "teamleiter-ziel-verdict-manuel": async (page, o) => {
    const titel = NOM_ZIEL_URTEIL;
    const angelegt = await zielAnlegen(page, o, titel, { beschreibung: "Bloc BE — Urteil ohne Rückmeldung." });
    if (!angelegt.ok) return { statut: "BLOCKED", lu: angelegt, grund: `precondition impossible (Ziel a juger) : ${angelegt.grund}` };

    const anfangs = await zielLesen(page, titel);
    if (!anfangs.da) return { statut: "FAIL", lu: anfangs, grund: "le Ziel cree n est pas relu sur l ecran Ziele" };

    const schritte = [];
    // Les trois verdicts, chacun relu a sa pastille. « ✓ » vaut ici
    // « erreicht » : le Ziel n est pas « gemeldet », donc « Abschließen »
    // n est pas rendu (TeamleiterBereich.jsx l.1014-1018).
    for (const [zeichen, farbe] of [["✓", "gruen"], ["✗", "rot"], ["↺", "grau"]]) {
      const geklickt = await zielKnopf(page, titel, zeichen);
      if (!geklickt.ok) {
        return { statut: "BLOCKED", lu: { schritte, geklickt },
          grund: `le bouton « ${zeichen} » est absent de la carte : ${geklickt.grund}` };
      }
      await schreibungenAbwarten(page, 45);
      const nach = await bisWahr(() => zielLesen(page, titel), (z) => z.da && z.farbe === farbe, 25);
      const zz = nach.wert;
      schritte.push({ zeichen, knopf: geklickt.text, sichtbar: geklickt.sichtbar,
        farbe: zz && zz.farbe, chip: zz && zz.statusChip, erreichtAm: zz && zz.erreichtAm });
      if (!nach.ok) {
        return { statut: "FAIL", lu: { schritte },
          grund: `apres « ${(geklickt.text || zeichen)} » la pastille devrait etre « ${farbe} », l ecran rend « ${(zz && zz.farbe) || "rien"} »` };
      }
    }

    // Le bord de la fiche : la date d atteinte a survecu aux deux verdicts suivants.
    const letzter = schritte[schritte.length - 1];
    if (!letzter.erreichtAm) {
      return { statut: "FAIL", lu: { schritte },
        grund: "regle S74 : « ↺ offen » a efface le jour d atteinte, alors qu il ne doit jamais se reecrire" };
    }
    // Le Ziel de ce lot repart — il resterait sinon « offen » dans la periode
    // du jour, avec sa date d atteinte, a chaque lancement.
    const aufgeraeumt = await zielAufraeumen(page, o, titel, "teamleiter-ziel-verdict-manuel/aufraeumen");
    return { statut: "PASS", lu: { titel, tag_der_seite: angelegt.tag || null,
      anfangs: { farbe: anfangs.farbe, chip: anfangs.statusChip }, schritte,
      erreicht_am_ueberlebt: letzter.erreichtAm, aufgeraeumt } };
  },

  // ----------------------------------------------------------
  //  S57 · Ziele › 🗑 Ziel löschen
  //
  //  Fiche : question de danger (« Das Ziel wird endgültig entfernt — auch
  //  das, was daran schon erreicht war »), puis le Ziel disparait, sans
  //  corbeille. La carte effacee est celle que CE lot vient de creer : aucun
  //  objectif de la campagne n est touche (ordre du 13.09).
  //
  //  Pour que la phrase de la boite dise vrai — « auch das, was daran schon
  //  erreicht war » — le Ziel est d abord porte a « erreicht » : on efface
  //  donc un objectif qui avait bien quelque chose a perdre.
  // ----------------------------------------------------------
  "teamleiter-ziel-loeschen": async (page, o) => {
    const titel = NOM_ZIEL_LOESCH;
    const angelegt = await zielAnlegen(page, o, titel, { beschreibung: "Bloc BE — Ziel, das gelöscht wird." });
    if (!angelegt.ok) return { statut: "BLOCKED", lu: angelegt, grund: `precondition impossible (Ziel a effacer) : ${angelegt.grund}` };

    const erreicht = await zielKnopf(page, titel, "✓");
    if (erreicht.ok) {
      await schreibungenAbwarten(page, 45);
      await bisWahr(() => zielLesen(page, titel), (z) => z.da && z.farbe === "gruen", 20);
    }
    const vorher = await zielLesen(page, titel);

    const geklickt = await zielKnopf(page, titel, "🗑");
    if (!geklickt.ok) return { statut: "BLOCKED", lu: { vorher, geklickt }, grund: `le bouton « 🗑 » est absent de la carte : ${geklickt.grund}` };
    // 23.09.2026 — « Grund der Löschung (Pflicht) » : la porte le declare
    // obligatoire (TeamleiterBereich.jsx), la garde est donc JUGEE comme
    // partout ailleurs dans ce lot, et le motif ecrit est la marque du geste.
    const box = await boxDurchlaufen(page, { anker: "teamleiter-ziel-loeschen", pflicht: true });
    if (!box.ok) return { statut: "FAIL", lu: { vorher, box }, grund: `la boite « Ziel löschen? » : ${box.grund}` };
    await schreibungenAbwarten(page, 45);

    // L EFFET : la carte quitte la liste. Une absence seule ne prouverait rien
    // — elle est prouvante ICI parce que la presence vient d etre lue.
    const weg = await bisWahr(() => zielLesen(page, titel), (z) => z.da === false, 25);
    if (!weg.ok) {
      return { statut: "FAIL", lu: { vorher, nachher: weg.wert }, grund: "le Ziel est toujours dans la liste apres la suppression confirmee" };
    }
    return { statut: "PASS", lu: { titel,
      vorher: { farbe: vorher.farbe, chip: vorher.statusChip, erreichtAm: vorher.erreichtAm },
      boite: box.gelesen,
      grund_der_loeschung: box.grundText,
      ok_frei_ohne_text: box.okFreiOhneText, ok_frei_mit_text: box.okFreiMitText,
      pflicht_garde_geprueft: !!box.gefuellt && box.gefuellt.grund,
      nachher_da: false } };
  },

  // ----------------------------------------------------------
  //  S58 · Koordination › Berichte der Abteilungen — lesen
  //
  //  Fiche : le bloc « BERICHTE DER ABTEILUNGEN » vit sur SON cockpit (koord),
  //  la carte ENTIERE est cliquable, et la boite montre le texte entier plus
  //  une ligne par Kennzahl. Bord : le Teamleiter n a jamais le 🗑 — la
  //  suppression reste a la GF et a l Administrator, sur l ecran `berichte`
  //  que sa matrice ne lui donne pas. LES DEUX MOITIES SONT JUGEES : un 🗑 sur
  //  la carte est un FAIL, et une entree de menu vers `berichte` aussi.
  //
  //  L EFFET d une lecture n est pas la boite : c est l accuse « 👁 gelesen
  //  von … » qui parait chez l auteur ET sur la carte. Il n existait pas
  //  avant le clic ; il existe apres.
  //
  //  Le rapport est envoye par ce lot, et l envoi se prouve dans la LISTE DU
  //  COCKPIT, jamais dans « Meine Berichte » (trois lignes, un accuse de
  //  reception). A la fin, il est range (🗂) : ce profil n a pas d autre
  //  retrait, et c est justement le bord de la fiche.
  // ----------------------------------------------------------
  "teamleiter-berichte-lesen": async (page, o) => {
    const titel = NOM_BERICHT_LESEN;
    const gesendet = await berichtSenden(page, o, titel, "Bloc BE — Lage des Tages: alles im Plan, keine Eskalation offen.");
    if (!gesendet.ok) return { statut: "BLOCKED", lu: gesendet, grund: `precondition impossible (Bericht a lire) : ${gesendet.grund}` };

    const nav = await zuKoord(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu: nav, grund: `cockpit Koordination non atteint : ${nav.grund || "?"}` };
    const bereit = await sektionAbwarten(page, "📥");
    if (!bereit.ok) return { statut: "BLOCKED", lu: bereit, grund: "le cockpit reste au squelette : la section « 📥 » (BERICHTE DER ABTEILUNGEN) ne se rend pas" };
    const alle = await alleBerichteZeigen(page);
    if (!alle.ok) return { statut: "BLOCKED", lu: alle, grund: alle.grund };
    await warten(600);

    const vorher = await bisWahr(() => berichtLesen(page, titel, "📥"), (b) => b.da, 25);
    if (!vorher.ok) {
      return { statut: "FAIL", lu: vorher.wert,
        grund: `le Bericht « ${titel} » n arrive pas dans le bloc « BERICHTE DER ABTEILUNGEN » du cockpit du Teamleiter` };
    }
    const b0 = vorher.wert;
    // L accuse de lecture ne doit pas exister AVANT la lecture. Sur un rejeu
    // qui reutilise le rapport d un tour precedent, il est deja la : ce n est
    // pas un defaut, c est la meme lecture jouee deux fois (11e faux vert :
    // « rejouer ecrase et duplique »). On ne l accuse que sur un rapport que
    // CE geste vient d ecrire.
    if (b0.gelesen && gesendet.schon !== true) {
      return { statut: "FAIL", lu: b0, grund: "le rapport vient d etre envoye et porte deja l accuse « 👁 gelesen von … » avant toute lecture" };
    }
    // Bord de la fiche : pas de corbeille pour ce profil.
    const hatPapierkorb = (b0.knoepfe || []).some((k) => k.includes("🗑"));
    if (hatPapierkorb) {
      return { statut: "FAIL", lu: b0, grund: "la carte offre un bouton 🗑 au Teamleiter, alors que la suppression est reservee a la GF et a l Administrator" };
    }

    // Le geste : la carte entiere est la porte (klickbar). On clique le
    // bouton « 📖 » de la ligne, qui appelle exactement la meme lecture.
    const geklickt = await berichtKnopf(page, titel, "📥", "📖");
    if (!geklickt.ok) return { statut: "BLOCKED", lu: { b0, geklickt }, grund: `le bouton « 📖 Lesen » est absent : ${geklickt.grund}` };
    const auf = await bisWahr(() => boxOffen(page), (x) => x === true, 15);
    if (!auf.ok) return { statut: "FAIL", lu: b0, grund: "aucune boite de lecture ne s ouvre au clic sur le rapport" };
    const box = await boxLesen(page);
    await boxOk(page);
    await bisWahr(() => boxOffen(page), (x) => x === false, 10);
    await schreibungenAbwarten(page, 45);

    if (!box || !box.details || !box.details.includes("alles im Plan")) {
      return { statut: "FAIL", lu: { b0, box }, grund: "la boite de lecture ne rend pas le texte entier du rapport" };
    }
    // L EFFET relu : l accuse de lecture est ne.
    const nachher = await bisWahr(() => berichtLesen(page, titel, "📥"), (b) => b.da && !!b.gelesen, 25);
    if (!nachher.ok) {
      return { statut: "FAIL", lu: { b0, box, nachher: nachher.wert },
        grund: "apres la lecture, l accuse « 👁 gelesen von … » n apparait pas sur la carte" };
    }
    // La SECONDE moitie du bord, et elle se JUGE : l ecran `berichte` est
    // celui de la suppression irreversible, « qui emporte la serie
    // statistique d une Abteilung ». Un Teamleiter a qui la matrice
    // l ouvrirait aurait la corbeille par la porte d a cote, meme sans 🗑 sur
    // la carte. Un menu illisible (aucun `data-view`) ne prouve rien et ne
    // condamne rien : il se dit tel quel.
    const menue = await page.evaluate(() => [...document.querySelectorAll(".side-grp:not(.mvs-grp) .side-grp-items button")]
      .map((b) => b.getAttribute("data-view")).filter(Boolean));
    if (menue.length && menue.includes("berichte")) {
      return { statut: "FAIL", lu: { b0, menue },
        grund: "le menu de ce profil porte l entree `berichte` : l ecran de la suppression, reserve a chefin/master, lui est ouvert" };
    }
    // Le rapport de ce lot repart : « 🗂 Archivieren » range sans detruire —
    // c est le seul retrait que ce profil ait, et c est le bord ci-dessus.
    const aufgeraeumt = await berichtAufraeumen(page, o, titel);
    return { statut: "PASS", lu: { titel,
      neu_geschrieben: gesendet.schon !== true,
      vorher: { status: b0.status, chips: b0.chips, gelesen: b0.gelesen, knoepfe: b0.knoepfe },
      boite: box,
      nachher: { status: nachher.wert.status, gelesen: nachher.wert.gelesen },
      kein_papierkorb: true,
      menue, menue_hat_berichte: menue.length ? false : null,
      aufgeraeumt } };
  },

  // ----------------------------------------------------------
  //  S58 · Koordination › Berichte — archivieren / wiederherstellen
  //
  //  Fiche : « 🗂 Archivieren » range sans detruire (le rapport garde tout son
  //  contenu et quitte la liste courante) ; depuis le bloc « ARCHIV »,
  //  « ↩ Wiederherstellen » le rend, avec un motif OBLIGATOIRE et trace.
  //  Les deux moities se jouent, et chacune se relit dans la liste ou le
  //  rapport doit desormais etre — jamais dans le bouton qui le propose.
  // ----------------------------------------------------------
  "teamleiter-berichte-archiv": async (page, o) => {
    const titel = NOM_BERICHT_ARCHIV;
    const gesendet = await berichtSenden(page, o, titel, "Bloc BE — Lage des Tages: alles im Plan, keine Eskalation offen.");
    if (!gesendet.ok) return { statut: "BLOCKED", lu: gesendet, grund: `precondition impossible (Bericht a ranger) : ${gesendet.grund}` };

    const nav = await zuKoord(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu: nav, grund: `cockpit Koordination non atteint : ${nav.grund || "?"}` };
    const bereit = await sektionAbwarten(page, "📥");
    if (!bereit.ok) return { statut: "BLOCKED", lu: bereit, grund: "le cockpit reste au squelette : la section « 📥 » (BERICHTE DER ABTEILUNGEN) ne se rend pas" };
    const alle = await alleBerichteZeigen(page);
    if (!alle.ok) return { statut: "BLOCKED", lu: alle, grund: alle.grund };
    await warten(600);

    let vorher = await bisWahr(() => berichtLesen(page, titel, "📥"), (b) => b.da, 25);
    if (!vorher.ok && gesendet.schon === true) {
      // Rejeu dans le MEME lancement : ce geste a deja joue et a range son
      // propre rapport. On le ressort de l ARCHIV — c est son objet, jamais
      // celui de la campagne — au lieu de lire son rangement comme un refus.
      const auf0 = await archivOeffnen(page);
      if (auf0.ok) {
        await warten(600);
        const imA = await berichtLesen(page, titel, "🗂");
        if (imA.da) {
          const zur0 = await berichtKnopf(page, titel, "🗂", "↩");
          if (zur0.ok) {
            await boxDurchlaufen(page, { eingabe: "Bloc BE — Wiederaufnahme des eigenen Prüfberichts.", pflicht: true });
            await schreibungenAbwarten(page, 45);
            vorher = await bisWahr(() => berichtLesen(page, titel, "📥"), (b) => b.da, 25);
          }
        }
      }
    }
    if (!vorher.ok) return { statut: "FAIL", lu: vorher.wert, grund: `le Bericht « ${titel} » n est pas dans la liste courante avant l archivage` };

    // ① Ranger.
    const geklickt = await berichtKnopf(page, titel, "📥", "🗂");
    if (!geklickt.ok) return { statut: "BLOCKED", lu: { vorher: vorher.wert, geklickt }, grund: `le bouton « 🗂 Archivieren » est absent : ${geklickt.grund}` };
    await schreibungenAbwarten(page, 45);
    const weg = await bisWahr(() => berichtLesen(page, titel, "📥"), (b) => b.da === false, 25);
    if (!weg.ok) return { statut: "FAIL", lu: weg.wert, grund: "le rapport archive est toujours dans la liste courante" };

    const auf = await archivOeffnen(page);
    if (!auf.ok) return { statut: "BLOCKED", lu: auf, grund: auf.grund };
    await warten(600);
    const imArchiv = await bisWahr(() => berichtLesen(page, titel, "🗂"), (b) => b.da, 25);
    if (!imArchiv.ok) {
      return { statut: "FAIL", lu: imArchiv.wert, grund: "le rapport n apparait pas dans le bloc ARCHIV apres l archivage : range nulle part" };
    }

    // ② Rendre — le motif est obligatoire, et la garde se mesure dans la boite.
    const zurueck = await berichtKnopf(page, titel, "🗂", "↩");
    if (!zurueck.ok) return { statut: "BLOCKED", lu: { imArchiv: imArchiv.wert, zurueck }, grund: `le bouton « ↩ Wiederherstellen » est absent de l ARCHIV : ${zurueck.grund}` };
    // `pflicht` : le motif est declare obligatoire par la porte
    // (TeamleiterBereich `wiederherstellen`) — la garde est JUGEE, pas lue.
    const box = await boxDurchlaufen(page, { eingabe: "Bloc BE — wird für die Quartalsauswertung wieder gebraucht.", pflicht: true });
    if (!box.ok) return { statut: "FAIL", lu: { box }, grund: `la boite « Bericht wiederherstellen? » : ${box.grund}` };
    await schreibungenAbwarten(page, 45);
    const zurueckInListe = await bisWahr(() => berichtLesen(page, titel, "📥"), (b) => b.da, 25);
    if (!zurueckInListe.ok) {
      return { statut: "FAIL", lu: zurueckInListe.wert, grund: "le rapport restaure ne revient pas dans la liste courante" };
    }
    const nochImArchiv = await berichtLesen(page, titel, "🗂");
    if (nochImArchiv.da) {
      return { statut: "FAIL", lu: { archiv: nochImArchiv }, grund: "le rapport restaure est a la fois dans la liste courante et dans l ARCHIV" };
    }
    // Le rapport de ce lot repart au rangement — il n appartient qu a lui.
    const aufgeraeumt = await berichtAufraeumen(page, o, titel);
    return { statut: "PASS", lu: { titel,
      vor_archiv: { status: vorher.wert.status, chips: vorher.wert.chips },
      nach_archiv_in_liste: false,
      im_archiv: { titel: imArchiv.wert.titel, chips: imArchiv.wert.chips, knoepfe: imArchiv.wert.knoepfe },
      boite_wiederherstellen: box.gelesen,
      ok_frei_ohne_text: box.okFreiOhneText, ok_frei_mit_text: box.okFreiMitText,
      pflicht_garde_geprueft: true,
      nach_wiederherstellung: { in_liste: true, im_archiv: false, status: zurueckInListe.wert.status },
      aufgeraeumt } };
  },

  // ----------------------------------------------------------
  //  S58 · Überwachung › toutes les Abteilungen (tableau + clic-through)
  //
  //  Fiche : une ligne par service, quatre colonnes, TRIEES PAR RETARD
  //  DECROISSANT ; la ligne entiere est cliquable ; avec la vue `todosall`
  //  (celle du Teamleiter) le clic pose le filtre Abteilung et navigue vers
  //  « Alle Aufgaben » DEJA filtre.
  //
  //  Trois faits se relisent : le tri annonce (verifie sur les chiffres de
  //  l ecran lui-meme, sans oracle exterieur), le changement d ecran, et la
  //  valeur du filtre — dont on compare le LIBELLE de l option choisie au
  //  libelle de la ligne cliquee, pour que la langue de l ecran n entre pas
  //  dans la preuve.
  // ----------------------------------------------------------
  "teamleiter-ueberwachung-abteilungen": async (page, o) => {
    const nav = await zuUeberwachung(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu: nav, grund: `ecran Überwachung non atteint : ${nav.grund || "?"}` };

    const tabelle = await bisWahr(() => page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sek = [...document.querySelectorAll("section.sec")].find((s) => {
        const x = s.querySelector(".sec-n");
        return x && (x.innerText || "").includes("🏢");
      });
      if (!sek) return { sektion: false };
      const t = sek.querySelector(".koo-tbl table");
      if (!t) return { sektion: true, kopf: n((sek.querySelector(".sec-t") || {}).innerText), leer: !!sek.querySelector(".empty"), zeilen: [] };
      return {
        sektion: true,
        kopf: n((sek.querySelector(".sec-t") || {}).innerText),
        spalten: [...t.querySelectorAll("thead th")].map((th) => n(th.innerText)),
        zeilen: [...t.querySelectorAll("tbody tr")].map((tr) => {
          const td = [...tr.querySelectorAll("td")];
          return {
            abteilung: n((td[0] || {}).innerText),
            offen: +n((td[1] || {}).innerText) || 0,
            ueberfaellig: +n((td[2] || {}).innerText) || 0,
            kritisch: +n((td[3] || {}).innerText) || 0,
            erledigt: +n((td[4] || {}).innerText) || 0,
            klickbar: /klickbar/.test(String(tr.className || "")),
          };
        }),
      };
    }), (x) => x && x.sektion, 25);

    const t0 = tabelle.wert;
    if (!t0 || !t0.sektion) {
      return { statut: "BLOCKED", lu: t0, grund: "aucune section « 🏢 » (ÜBERWACHUNG — ALLE ABTEILUNGEN) sur l ecran Überwachung" };
    }
    if (!t0.zeilen.length) {
      return { statut: "BLOCKED", lu: t0, grund: "le tableau des Abteilungen est vide : aucune Aufgabe dans le monde, il n y a rien a ouvrir" };
    }
    // Le tri annonce par la fiche, lu sur les chiffres de l ecran.
    for (let i = 1; i < t0.zeilen.length; i++) {
      const a = t0.zeilen[i - 1], b = t0.zeilen[i];
      if (b.ueberfaellig > a.ueberfaellig || (b.ueberfaellig === a.ueberfaellig && b.offen > a.offen)) {
        return { statut: "FAIL", lu: t0,
          grund: `le tableau n est pas trie par retard decroissant : « ${a.abteilung} » (${a.ueberfaellig}/${a.offen}) precede « ${b.abteilung} » (${b.ueberfaellig}/${b.offen})` };
      }
    }
    const ziel = t0.zeilen.find((z) => z.abteilung && z.abteilung !== "—" && z.klickbar);
    if (!ziel) return { statut: "BLOCKED", lu: t0, grund: "aucune ligne d Abteilung nommee et cliquable dans le tableau" };

    const vorher = await aktivesMenue(page);
    const geklickt = await page.evaluate((lbl) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sek = [...document.querySelectorAll("section.sec")].find((s) => {
        const x = s.querySelector(".sec-n");
        return x && (x.innerText || "").includes("🏢");
      });
      const tr = sek && [...sek.querySelectorAll(".koo-tbl table tbody tr")]
        .find((r) => n((r.querySelector("td") || {}).innerText) === lbl);
      if (!tr) return false;
      tr.scrollIntoView({ block: "center", behavior: "instant" }); tr.click();
      return true;
    }, ziel.abteilung);
    if (!geklickt) return { statut: "FAIL", lu: { t0, ziel }, grund: "la ligne du tableau n a pas pu etre cliquee" };

    const gewechselt = await bisWahr(() => aktivesMenue(page),
      (a) => a.vue === "todosall" || (a.text && a.text !== vorher.text), 25);
    const nachher = gewechselt.wert;
    if (!gewechselt.ok) {
      return { statut: "FAIL", lu: { t0, ziel, vorher, nachher },
        grund: `le clic sur la ligne « ${ziel.abteilung} » n a change aucun ecran : l entree active reste « ${vorher.text} »` };
    }
    const filter = await bisWahr(() => page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sel = document.querySelector(".taa-filter .taa-f select");
      // 09.10.2026, audit lot 1 : le filtre est une JosanWahl
      // (TeamleiterBereich.jsx l.992) ; sa valeur n est plus dans le DOM. Le
      // libelle du bouton tient lieu de valeur : « alle Abteilungen » (aucun
      // filtre) ne vaudra jamais le nom de la ligne cliquee, et le verdict
      // plus bas le dit.
      if (!sel) {
        const k = document.querySelector(".taa-filter .taa-f .jw-knopf .jw-wert");
        return k ? { wert: n(k.textContent), label: n(k.textContent), art: "hauswahl" } : null;
      }
      const opt = sel.options[sel.selectedIndex];
      return { wert: sel.value, label: opt ? n(opt.text) : null };
    }), (f) => f && !!f.wert, 20);
    const f0 = filter.wert;
    if (!f0 || !f0.wert) {
      return { statut: "FAIL", lu: { t0, ziel, nachher, filter: f0 },
        grund: "l ecran « Alle Aufgaben » s ouvre sans filtre Abteilung pose : le clic n a transporte que la vue" };
    }
    if (f0.label !== ziel.abteilung) {
      return { statut: "FAIL", lu: { ziel, filter: f0 },
        grund: `le filtre pose vaut « ${f0.label} » alors que la ligne cliquee etait « ${ziel.abteilung} »` };
    }
    return { statut: "PASS", lu: { kopf: t0.kopf, spalten: t0.spalten, zeilen: t0.zeilen,
      tri_par_retard: true, geklickt: ziel.abteilung, vorher, nachher, filter: f0 } };
  },

  // ----------------------------------------------------------
  //  S58 · Überwachung › tâches assignées (avancée & Organisation)
  //
  //  Fiche : lecture pure. La liste `ueberwachung(ko.todos)` ne retient que
  //  les taches `quelle==="zugewiesen"`, avec leur statut, leur retard et
  //  l etat de l Organisation ; le bloc des ecarts Kraftstoff est insere dans
  //  le meme ecran. Un ecran atteint et relu est un PASS : on relit les deux
  //  blocs, carte par carte, et l on verifie que la population correspond
  //  bien a ce que la fiche annonce (chaque carte porte soit un etat
  //  d Organisation, soit la mention « noch nicht vorgeschlagen »).
  // ----------------------------------------------------------
  "teamleiter-ueberwachung-zugewiesen": async (page, o) => {
    const nav = await zuUeberwachung(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu: nav, grund: `ecran Überwachung non atteint : ${nav.grund || "?"}` };

    const gelesen = await bisWahr(() => page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sekVon = (zeichen) => [...document.querySelectorAll("section.sec")].find((s) => {
        const x = s.querySelector(".sec-n");
        return x && (x.innerText || "").includes(zeichen);
      });
      const zug = sekVon("👁️");
      const kraft = sekVon("⚖️");
      if (!zug) return { sektion: false };
      return {
        sektion: true,
        kopf: n((zug.querySelector(".sec-t") || {}).innerText),
        hinweis: n((zug.querySelector(".hint") || {}).innerText).slice(0, 200),
        leer: !!zug.querySelector(".empty"),
        karten: [...zug.querySelectorAll(".koo-liste-w .kf-item")].map((k) => ({
          titel: n((k.querySelector(".kf-item-t") || {}).innerText),
          chips: [...k.querySelectorAll(".kf-item-h .kf-chip")].map((c) => ({
            text: n(c.innerText), farbe: String(c.className || "").replace("kf-chip", "").trim() })),
          zeile: n((k.querySelector(".kf-item-z") || {}).innerText),
          // La classe ne se traduit pas : elle DIT qu aucune Organisation
          // n a encore ete proposee.
          wartet: !!k.querySelector(".koo-wartet"),
          knoepfe: [...k.querySelectorAll(".kf-lt-akt button")].map((b) => n(b.innerText)),
        })),
        kraftstoff: kraft ? {
          kopf: n((kraft.querySelector(".sec-t") || {}).innerText),
          keine: !!kraft.querySelector(".okrow"),
          zeilen: [...kraft.querySelectorAll(".kf-liste .kf-item")].map((k) => n(k.innerText).slice(0, 160)),
        } : null,
      };
    }), (x) => x && x.sektion, 25);

    const u = gelesen.wert;
    if (!u || !u.sektion) {
      return { statut: "BLOCKED", lu: u, grund: "aucune section « 👁️ » (ÜBERWACHUNG — ZUGEWIESENE AUFGABEN) sur l ecran Überwachung" };
    }
    if (!u.kraftstoff) {
      return { statut: "FAIL", lu: u, grund: "le bloc « ⚖️ KRAFTSTOFF — ABWEICHUNGEN » que la fiche insere dans cet ecran ne se rend pas" };
    }
    if (!u.karten.length && !u.leer) {
      return { statut: "FAIL", lu: u, grund: "la liste est vide et l ecran ne le dit pas (ni carte, ni etat vide nomme)" };
    }
    // Ce que la fiche promet de chaque carte : l etat de l Organisation y est
    // TOUJOURS dit, soit par son statut, soit par « noch nicht vorgeschlagen ».
    const stumm = u.karten.filter((k) => !k.wartet && !/🗂/.test(k.zeile));
    if (stumm.length) {
      return { statut: "FAIL", lu: { ...u, stumm },
        grund: `${stumm.length} carte(s) ne disent rien de leur Organisation, ni statut ni « noch nicht vorgeschlagen »` };
    }
    return { statut: "PASS", lu: { kopf: u.kopf, hinweis: u.hinweis, anzahl: u.karten.length,
      leer: u.leer, karten: u.karten.slice(0, 12), kraftstoff: u.kraftstoff } };
  },

  // ----------------------------------------------------------
  //  S59 · Aufgaben › escalade automatique (24 h sans réponse)
  //
  //  Fiche : regle PURE, aucun geste du Teamleiter. Elle DESIGNE les taches
  //  assignees, encore offen/zugewiesen, SANS organisationStatus, nees depuis
  //  plus de 24 h — et « une tache qui remonte est nommee dans le radar
  //  « Aufgabe(n) überfällig » du Cockpit ».
  //
  //  CE QUI EST JUGE, ET CE QUI NE L EST PAS — la lecon du 17.09.
  //
  //  Le radar du cockpit et la tuile rouge d « Alle Aufgaben » comptent
  //  `istUeberfaellig` (ouverte + Frist depassee), qui N EST PAS la regle de
  //  cette fiche. Pire, les deux nombres sortent de la MEME fonction pure
  //  appliquee au MEME tableau : les comparer etait une assertion vraie par
  //  construction — un verdict qui ne mesure rien. Ils restent LUS, dans `lu`,
  //  et ne decident plus de rien.
  //
  //  OU LA REGLE PARLE A L ECRAN. `eskalationsFaelligeAufgaben` n a qu un seul
  //  appelant dans l application : `KoordinationWaechter` (monte dans la barre
  //  du shell Dispo, App.jsx l.3313 — donc present sur les trois ecrans de ce
  //  geste). Il recalcule a chaque changement de `ko.todos` avec `new Date()`
  //  — l horloge de la PAGE, celle du lauf —, fabrique les cloches par
  //  `aufgabeEskalationNotifikationen` (notifications/ereignisse.js l.1398) et
  //  les ecrit par `sendeAlle`, qui invalide la liste de la cloche
  //  (notifications/repository.js l.1222). Le destinataire est le POSEUR
  //  (`aufgabePoseur` → `zugewiesenVon`) et la GF : c est pourquoi la tache de
  //  la precondition est posee PAR ce profil ET POUR lui.
  //
  //  LA PRECONDITION EST UN SEMOIR, PAS UN GESTE D ICI (DECISION N°30 DU
  //  PUPITRE, TRANCHEE PAR LE PROPRIÉTAIRE LE 24.09). be-lauf pose l horloge de la page
  //  a `${TAG}T10:00:00+02:00` a CHAQUE lancement, et `createdAt` est pris a
  //  cette horloge-la (koordination/repository.js l.120 `jetzt()`, l.227) :
  //  dans un seul lancement, une tache posee ici aurait toujours l age zero et
  //  la regle ne se franchirait jamais. L entree `teamleiter:aufgabe-gestern`
  //  de docs/AUTOPILOT/VT2609/BE-SEMOIRE.json porte donc un champ `uhr`
  //  (2026-10-06T08:00:00+02:00, 26 h avant), relaye par be-treiben en
  //  `be-lauf --uhr` ; le semoir (be/teamleiter-1.mjs, SAAT) pose « BE-TL eskal
  //  <veille> #NNN » sous cette horloge-la, et `aufgabe-gestern-abbau` la
  //  retire en fin de tour. CE GESTE-CI N ECRIT RIEN : il lit.
  //
  //  CE QUI FAIT LE PASS, ET DANS QUEL SENS.
  //   ① la cloche, DEPLIEE (voir `glockeAufklappen` : un panneau replie se
  //      lisait « aucune escalade »), porte une ligne `kritisch` qui NOMME la
  //      tache du semoir et dit le delai en chiffres ;
  //   ② cette meme tache, sur l Überwachung — ecran dont le selecteur ne
  //      retient QUE `quelle === "zugewiesen"` (koordination/logic.js
  //      `ueberwachung` l.345 : « assignee » est donc un fait de code, pas une
  //      icone) — porte `.koo-wartet` (aucune Organisation) et une pastille
  //      d etat encore ouvert. Deux chemins de code : l accord n est pas acquis ;
  //   ③ LE SENS INVERSE, qui est la seule facon de mesurer le DELAI sans lire
  //      une date que l ecran ne montre pas : aucune tache marquee du JOUR de
  //      la page (nee a l horloge de ce lauf, donc d age nul) ne doit etre
  //      escaladee. Un delai casse se voit la, tout de suite.
  //  Les escalades du MONDE (« Sonde VT2609 … ») restent LUES dans `lu` et ne
  //  decident de rien : le verdict ne tient qu a l objet de ce semoir.
  //
  //  CE QUE CE GESTE NE PROUVE PAS, ET LE DIT. L etape ② de la fiche (« une
  //  tache qui remonte est nommee dans le radar Aufgabe(n) überfällig ») ne se
  //  mesure pas ici : cette ligne de radar compte `istUeberfaellig` (ouverte +
  //  Frist depassee), ne porte AUCUN nom (`objekte: null` dans tous les
  //  registres), et la tache du semoir est posee SANS Frist — elle n y entre
  //  meme pas. Le radar reste LU dans `lu` ; l ecart entre la fiche et l ecran
  //  est porte au pupitre, il ne se tranche pas dans une recette.
  //
  //  BLOCKED reste reserve a ce que l ecran n offre pas : panneau illisible ou
  //  lu a moitie, ou precondition absente (le semoir n a pas joue). Quand la
  //  tache EST la, agee, sans Organisation, et que rien ne sonne, c est
  //  l application qui contredit la fiche : FAIL, et le compte des lignes lues
  //  est dans `lu` pour qu on ne confonde pas avec un instrument aveugle.
  // ----------------------------------------------------------
  "teamleiter-eskalation-aufgabe-fallige": async (page, o) => {
    // La marque du semoir, et celle de tout le lot. Jamais un mot d ecran.
    const LOT_MARKE = "BE-TL ";
    const ESKAL_MARKE = "BE-TL eskal ";
    const SEMOIR = "docs/AUTOPILOT/VT2609/BE-SEMOIRE.json, entree « teamleiter:aufgabe-gestern » (uhr 2026-10-06T08:00:00+02:00)";
    const zu = (k) => ["gruen", "grau"].includes(String(k.statusFarbe || ""));

    const nav = await zuKoord(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu: nav, grund: `cockpit Koordination non atteint : ${nav.grund || "?"}` };

    const radar = await bisWahr(() => page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sek = [...document.querySelectorAll("section.sec")].find((s) => {
        const x = s.querySelector(".sec-n");
        return x && (x.innerText || "").includes("🚨");
      });
      if (!sek) return { sektion: false };
      return {
        sektion: true,
        kopf: n((sek.querySelector(".sec-t") || {}).innerText),
        ruhig: !!sek.querySelector(".okrow"),
        zeilen: [...sek.querySelectorAll(".esk-liste .kf-item")].map((k) => {
          const t = n((k.querySelector(".kf-item-t") || {}).innerText);
          const z = /(\d+)/.exec(t);
          return { zeichen: t.slice(0, 2).trim(), text: t, zahl: z ? +z[1] : null,
            schwere: /rot/.test(String(k.className || "")) ? "rot" : "orange",
            objekte: n((k.querySelector(".kf-item-g") || {}).innerText) || null };
        }),
      };
    }), (x) => x && x.sektion, 25);

    const r = radar.wert;
    if (!r || !r.sektion) {
      return { statut: "BLOCKED", lu: r, grund: "aucune section « 🚨 » (ESKALATIONEN & RADAR) sur le cockpit du Teamleiter" };
    }
    const uhrZeile = r.zeilen.find((z) => z.text.startsWith("⏰"));
    const radarZahl = uhrZeile ? uhrZeile.zahl : 0;
    if (!r.zeilen.length && !r.ruhig) {
      return { statut: "FAIL", lu: r, grund: "le radar ne porte aucune ligne et n annonce pas non plus l etat calme" };
    }

    // ② La tuile de retard de l autre ecran. LUE, jamais jugee : elle compte
    // `istUeberfaellig`, exactement comme le radar, et par la meme fonction —
    // les opposer serait une tautologie, et ni l une ni l autre n est la regle
    // de cette fiche.
    const nav2 = await zuAlleAufgaben(page, o);
    if (!nav2.ok) return { statut: "BLOCKED", lu: { radar: r, nav2 }, grund: `ecran « Alle Aufgaben » non atteint : ${nav2.grund || "?"}` };
    const kpi = await bisWahr(() => page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const kachel = [...document.querySelectorAll(".taa-kpis .taa-kpi")]
        .find((k) => k.querySelector(".ka.rot"));
      if (!kachel) return null;
      return { label: n((kachel.querySelector(".kl") || {}).innerText), wert: +n((kachel.querySelector(".kv") || {}).innerText) || 0 };
    }), (x) => x != null, 20);
    const k0 = kpi.wert;
    if (!k0) {
      return { statut: "FAIL", lu: { radar: r }, grund: "la tuile de retard (.taa-kpi avec .ka.rot) ne se rend pas sur « Alle Aufgaben »" };
    }

    // ③ LA POPULATION DE L ECRAN — toutes les cartes de l Überwachung, pas
    // seulement celles qui attendent : c est la cloche qui choisira, et la
    // carte qu elle nomme doit ENSUITE se reveler « sans Organisation ».
    const nav3 = await zuUeberwachung(page, o);
    if (!nav3.ok) return { statut: "BLOCKED", lu: { radar: r, nav3 }, grund: `ecran Überwachung non atteint : ${nav3.grund || "?"}` };
    const karten = await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sek = [...document.querySelectorAll("section.sec")].find((s) => {
        const x = s.querySelector(".sec-n");
        return x && (x.innerText || "").includes("👁️");
      });
      if (!sek) return [];
      return [...sek.querySelectorAll(".koo-liste-w .kf-item")].map((k) => {
        // L en-tete porte, dans cet ordre : l Abteilung (toujours grau), l etat
        // de la tache, puis — seulement si elle l est — « ⏰ überfällig ».
        // L etat est donc le DERNIER jeton qui ne commence pas par ⏰.
        const chips = [...k.querySelectorAll(".kf-item-h .kf-chip")]
          .filter((c) => !/^⏰/.test(n(c.innerText)));
        const st = chips[chips.length - 1] || null;
        return {
          titel: n((k.querySelector(".kf-item-t") || {}).innerText).replace(/^📌\s*/, ""),
          // La CLASSE, jamais le mot : gruen/grau = close (erledigt, geprueft,
          // storniert, verworfen), orange/blau/rot = encore ouverte.
          statusFarbe: st ? String(st.className || "").replace("kf-chip", "").trim() : null,
          wartet: !!k.querySelector(".koo-wartet"),
          organisation: n((k.querySelector(".kf-item-z") || {}).innerText),
        };
      });
    });
    const ohneOrganisation = karten.filter((k) => k.wartet).map((k) => k.titel);

    // Le jour de l HORLOGE DE LA PAGE — celle que `eskalationsFaelligeAufgaben`
    // lit elle aussi (`new Date()` dans la page). Les marques de ce lot portent
    // le jour de leur naissance dans leur titre (`titelBauen`, teamleiter-1) :
    // c est la seule date de naissance que l ecran laisse lire.
    const tag = await gespielterTag(page);
    const eigene = karten.filter((k) => k.titel.startsWith(LOT_MARKE));
    const gesaet = eigene.filter((k) => k.titel.startsWith(ESKAL_MARKE));
    const gesaetAlt = gesaet.filter((k) => !k.titel.includes(tag));
    const heutige = eigene.filter((k) => !k.titel.startsWith(ESKAL_MARKE) && k.titel.includes(tag));

    // ④ LA CLOCHE, DEPLIEE. Elle est refermee apres chaque lecture, et aucune
    // ligne n est cliquee : ouvrir une notification la marquerait lue.
    //
    //  ON RELIT, PARCE QUE L EMISSION EST ASYNCHRONE. La sentinelle n ecrit pas
    //  pendant le rendu : son `useEffect` part quand `ko.todos` est charge,
    //  `sendeAlle` ecrit le magasin PUIS invalide la liste de la cloche
    //  (notifications/repository.js l.1222), et la requete se refait ensuite.
    //  Lire une seule fois, c est risquer de lire AVANT — et de rendre FAIL sur
    //  une application qui allait parler. Trois lectures espacees, et le compte
    //  des essais reste dans `lu`.
    let glocke = null;
    let kritische = [];
    let eskalationen = [];
    let versuche = 0;
    for (let versuch = 1; versuch <= 3; versuch++) {
      versuche = versuch;
      glocke = await glockeAufklappen(page);
      kritische = (glocke.messbar ? glocke.eintraege : []).filter((m) => m.kritisch);
      // La signature de CETTE regle dans la cloche, en trois marques dont aucune
      // ne se traduit : la priorite `kritisch` (une CLASSE), le NOM de la tache
      // (jamais traduit), et le delai en chiffres (« über 24 Stunden »). Le
      // titre, lui, passe par tt() : il ne sert pas de critere. Quand plusieurs
      // titres de cartes tiennent dans le meme texte, le PLUS LONG gagne : un
      // titre court qui serait le debut d un autre ne vole pas la cloche.
      eskalationen = kritische
        .filter((m) => /\b24\b/.test(m.text))
        .map((m) => ({ ...m, karte: karten
          .filter((k) => k.titel && m.text.includes(k.titel))
          .sort((a, b) => b.titel.length - a.titel.length)[0] || null }))
        .filter((m) => m.karte);
      await glockeSchliessen(page);
      if (!glocke.messbar || glocke.noch_zu) break;
      // Sans precondition a l ecran, il n y a rien a attendre : on ne fait pas
      // mijoter deux minutes un BLOCKED que la premiere lecture connait deja.
      if (!gesaetAlt.length) break;
      if (eskalationen.some((m) => m.karte.titel.startsWith(ESKAL_MARKE)
        && !m.karte.titel.includes(tag))) break;
      if (versuch < 3) await warten(5000);
    }

    const gelesenes = {
      tag_der_seite: tag,
      radar: { kopf: r.kopf, ruhig: r.ruhig, zeilen: r.zeilen, ueberfaellig_radar: radarZahl },
      kachel_alle_aufgaben: k0,
      // Les deux nombres sont LUS, pas opposes : meme regle, meme fonction —
      // leur accord ne prouverait rien, leur desaccord n est pas jugeable ici.
      beide_zaehlen_istUeberfaellig: true,
      ueberwachung: karten.slice(0, 12),
      ohne_organisation: ohneOrganisation.slice(0, 12),
      glocke: { messbar: glocke.messbar, badge: glocke.badge || null,
        gelesene_zeilen: glocke.anzahl || 0, aufgefaltet: glocke.aufgefaltet || 0,
        noch_zu: glocke.noch_zu == null ? null : glocke.noch_zu,
        gruppen: glocke.gruppen || [], versuche, grund: glocke.grund || null },
      kritische_meldungen: kritische.slice(0, 10),
      gesaete_karten: gesaet.slice(0, 6),
      heutige_karten: heutige.slice(0, 8),
      eskalationen_die_eine_karte_nennen: eskalationen.map((m) => m.karte.titel).slice(0, 12),
    };

    // ⑤ L INSTRUMENT D ABORD : une cloche qu on n a pas su ouvrir, ou qu on n a
    // deplie qu a moitie, n est pas un fait de l application.
    if (!glocke.messbar) {
      return { statut: "BLOCKED", lu: gelesenes,
        grund: `la cloche ne se lit pas : ${glocke.grund}` };
    }
    if (glocke.noch_zu) {
      return { statut: "BLOCKED", lu: gelesenes,
        grund: `${glocke.noch_zu} groupe(s) du panneau sont restes replies apres quatre passes : le panneau n a ete lu qu a moitie, aucune conclusion ne s en tire` };
    }

    // ⑥ LA PRECONDITION. Sans tache de ce profil, agee de plus de 24 h, la
    // regle n a rien a designer : c est le semoir qui manque, pas l application.
    if (!gesaetAlt.length) {
      const wie = gesaet.length
        ? `${gesaet.length} carte(s) « ${ESKAL_MARKE}… » portent le jour de la page (${tag}) : le semoir a joue a l horloge du tour, son champ « uhr » n a pas voyage jusqu a be-lauf`
        : `aucune carte « ${ESKAL_MARKE}… » sur l Überwachung`;
      return { statut: "BLOCKED", lu: gelesenes,
        grund: `${wie} — la precondition de cette ancre n est pas en place : ${SEMOIR}. ${ENTSCHEIDUNG_30}` };
    }

    // ⑦ LE SENS DIRECT : la tache du semoir doit etre NOMMEE par une escalade.
    const unsere = eskalationen.filter((m) => m.karte.titel.startsWith(ESKAL_MARKE)
      && !m.karte.titel.includes(tag));
    if (!unsere.length) {
      const offen = gesaetAlt.filter((k) => k.wartet && !zu(k));
      return { statut: "FAIL", lu: gelesenes,
        grund: `la precondition est a l ecran (${gesaetAlt.map((k) => `« ${k.titel} »`).join(", ")}${offen.length ? `, dont ${offen.length} sans Organisation et encore ouverte(s)` : ""}) et le panneau de la cloche a ete lu en entier, ${versuche} fois (${glocke.anzahl} ligne(s), ${glocke.aufgefaltet} groupe(s) deplie(s), badge « ${glocke.badge} », ${kritische.length} ligne(s) kritisch) : aucune escalade ne nomme cette tache. La regle de la fiche designe, et la seule voix qu elle a a l ecran — KoordinationWaechter → aufgabeEskalationNotifikationen vers le POSEUR — n a pas parle` };
    }

    // ⑧ L AUTRE BOUT : ce que la cloche nomme, l ecran doit le confirmer.
    const widerspruch = unsere.filter((m) => !m.karte.wartet || zu(m.karte));
    if (widerspruch.length) {
      const w = widerspruch[0];
      return { statut: "FAIL", lu: { ...gelesenes, unsere, widerspruch },
        grund: `la cloche escalade « ${w.karte.titel} » comme restee sans reponse, mais l Überwachung la rend ${w.karte.wartet ? "" : `avec une Organisation (« ${w.karte.organisation} ») `}${zu(w.karte) ? `et son etat n est plus ouvert (pastille « ${w.karte.statusFarbe} ») ` : ""}: la regle designe une tache a laquelle il a ete repondu` };
    }

    // ⑨ LE SENS INVERSE — le DELAI. Une tache nee a l horloge de ce lauf a
    // l age zero : si elle est escaladee, les 24 h ne sont pas tenues.
    const zuFrueh = eskalationen.filter((m) => m.karte.titel.startsWith(LOT_MARKE)
      && m.karte.titel.includes(tag));
    if (zuFrueh.length) {
      return { statut: "FAIL", lu: { ...gelesenes, zu_frueh: zuFrueh },
        grund: `« ${zuFrueh[0].karte.titel} » est nee a l horloge de ce lauf (${tag}) et la cloche l escalade deja : le delai de 24 h de la fiche n est pas tenu` };
    }
    const gegenprobe = heutige.filter((k) => k.wartet && !zu(k)).map((k) => k.titel);

    return { statut: "PASS", lu: { ...gelesenes,
      eskalationen_der_saat: unsere.slice(0, 6),
      gegenprobe_nicht_eskaliert: gegenprobe.slice(0, 8),
      geprueft: `la tache semee la veille (${unsere.map((m) => `« ${m.karte.titel} »`).join(", ")}) est NOMMEE par une cloche kritisch qui dit le delai en chiffres, et l Überwachung — dont le selecteur ne retient que les taches assignees — la rend sans Organisation (.koo-wartet) et encore ouverte`
        + (gegenprobe.length
          ? ` ; la contre-epreuve du delai tient sur le meme ecran : ${gegenprobe.length} tache(s) nee(s) du jour (${tag}), sans Organisation et ouverte(s), ne sont escaladee(s) par aucune cloche`
          : ` ; aucune tache marquee du jour (${tag}) sans Organisation n etait a l ecran : la contre-epreuve du delai n a pas pu etre relevee ce tour-ci`),
    } };
  },

  // ----------------------------------------------------------
  //  S59 · Durchführung › Präsenz-Kontrolle (l'appel du chantier)
  //
  //  Fiche : une carte par Kasten-jour, un statut suggere, 🟢/🔴 par personne,
  //  les champs « Ist von »/« Ist bis » a la perte de focus, puis
  //  « ✓ Situation bestätigen » ou « 🔒 Kontrolle abschließen ». Bord n°95 :
  //  sur une carte fermee, les champs de saisie DISPARAISSENT reellement.
  //
  //  CE GESTE NE JOUE RIEN, ET IL DIT POURQUOI (17.09).
  //
  //  Les quatre ecritures de cet ecran — 🟢/🔴, « Ist von/bis », « 🔒 Kontrolle
  //  abschließen », « ↩ wieder öffnen » — tomberaient toutes sur une Schicht de
  //  la campagne VT2609, et AUCUNE ne se defait. La version d avant pretendait
  //  le contraire : elle posait une presence sur la premiere ligne venue (donc,
  //  au repli, sur un homme deja marque absent, dont elle effacait le motif),
  //  et son commentaire ④ affirmait « la carte est rendue a l etat ou on l a
  //  trouvee » alors que « ↩ wieder öffnen » SUPPRIME l entree de contrôle
  //  (kontrolle.js : `if (status === "offen") delete neu[k]`), avec le nom de
  //  l Einsatzleiter et son horodatage.
  //
  //  Ce qui reste, et qui se mesure sans rien ecrire : les cartes, leur statut
  //  suggere, leur bilan, la ligne ⚠ S63, les six colonnes de chaque personne
  //  (Soll, Ist, Differenz, Status, motif, gestes offerts) — et LE BORD n°95,
  //  qui est un fait d ecran sur une carte deja fermee par le monde : ses
  //  champs de saisie doivent avoir reellement disparu. Le reste rend BLOCKED
  //  en nommant ce qui manque : une Schicht semee par ce lot.
  // ----------------------------------------------------------
  "teamleiter-praesenz-kontrolle": async (page, o) => {
    // 24.09.2026 — SEQUENCE FINALE : le volet se joue (`praesenzImFenster`).
    const fensterP = fensterPruefen(page);
    if (fensterP.armiert) {
      if (!fensterP.ok) return { statut: "BLOCKED", lu: null, grund: `teamleiter-praesenz-kontrolle (sequence finale) : ${fensterP.grund}` };
      return praesenzImFenster(page, o, fensterP);
    }
    const nav = await zuDurchfuehrung(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu: nav, grund: `ecran Durchführung non atteint : ${nav.grund || "?"}` };

    const gelesen = await bisWahr(() => praesenzLesen(page), (p) => p && p.panel, 30);
    const p0 = gelesen.wert;
    if (!p0 || !p0.panel) {
      return { statut: "BLOCKED", lu: p0, grund: "le panneau « PRÄSENZ-KONTROLLE — PLAN ⇄ REALITÄT » (.pkx) ne se rend pas sur l ecran Durchführung" };
    }
    if (!p0.karten.length) {
      return { statut: "BLOCKED", lu: p0, grund: "aucune carte de Präsenz-Kontrolle dans la semaine affichee : pas de Schicht comptante a controler" };
    }
    // ============================================================
    //  CE QUI EST LU, ET CE QUI N EST PAS ECRIT.
    //
    //  Une carte « fermee » se reconnait a ses BOUTONS, jamais a sa couleur :
    //  tant que le contrôle n est pas « abgeschlossen », l ecran rend « ✓
    //  Situation bestätigen » ET « 🔒 Kontrolle abschließen » ; apres, il ne
    //  reste que « ↩ wieder öffnen ». Sans droit d ecriture, la barre entiere
    //  disparait — trois cas, trois lectures differentes.
    // ============================================================
    const schreibend = p0.karten.filter((k) => k.aktionen.length);
    const geschlossen = schreibend.filter((k) => !k.aktionen.some((a) => a.startsWith("🔒")));
    const offene = schreibend.filter((k) => k.aktionen.some((a) => a.startsWith("🔒")));

    // LE BORD n°95, MESURE SANS RIEN ECRIRE. « Sur une carte deja
    // abgeschlossen, les champs de saisie disparaissent reellement » : c est un
    // fait d ecran sur une carte que le monde porte DEJA fermee. Avant le
    // 12.08.2026 le cadenas n etait qu a l ecran et les champs restaient
    // modifiables — le defaut se relit ici, gratuitement.
    const leck = geschlossen.filter((k) => k.personen.some((z) => z.istFelder > 0));
    if (leck.length) {
      return { statut: "FAIL", lu: { karten: p0.karten, leck },
        grund: `defaut n°95 : ${leck.length} carte(s) declarees fermees (« ${leck[0].statusText} ») laissent les champs « Ist » saisissables` };
    }

    // ============================================================
    //  POURQUOI CE GESTE NE S ECRIT PAS — ordre du 13.09, §7.10 du contrat.
    //
    //  Les quatre ecritures de cet ecran tombent TOUTES sur des objets que la
    //  campagne a poses, et aucune ne se defait :
    //   · « 🟢 anwesend » sur une ligne deja constatee efface le motif de
    //     l absence (`anwesenSetzen` : `let grund = vorherStatus === s ?
    //     vorherGrund : ""`), celui qui distingue « Krank (AU) » d
    //     « unentschuldigt » et qui part au Lohn et a la Personalakte ;
    //   · sur une ligne « noch nicht geprüft », elle ecrit un constat de
    //     presence que personne n avait pris — et il n existe AUCUN etat
    //     « sans constat » a reposer : le geste serait sans retour ;
    //   · « Ist von / Ist bis » ecrit dans `state:ist` « exactement ce que le
    //     Lohn paiera » (fiche, « Et ensuite ») ;
    //   · « 🔒 Kontrolle abschließen » puis « ↩ wieder öffnen » ne rend pas la
    //     carte a son etat : `kontrolleRepository.setzen({status:"offen"})`
    //     SUPPRIME l entree (`delete neu[k]`), avec la confirmation de
    //     l Einsatzleiter, son nom, son heure et sa bemerkung.
    //
    //  La precondition manquante est une carte de Präsenz-Kontrolle SEMEE PAR
    //  CE LOT — donc une Schicht a lui, qui ne se fabrique pas depuis ces
    //  ecrans. On le dit, et on n ecrit rien.
    // ============================================================
    return { statut: "BLOCKED", lu: {
      kopf: "PRÄSENZ-KONTROLLE — PLAN ⇄ REALITÄT",
      hinweise: p0.hinweise,
      karten_gesamt: p0.karten.length,
      mit_schreibrecht: schreibend.length,
      offen: offene.length, abgeschlossen: geschlossen.length,
      mit_s63_warnung: p0.karten.filter((k) => k.warnung).length,
      bord_95_ist_felder_weg_auf_geschlossenen_karten: geschlossen.length ? true : null,
      karten: p0.karten.slice(0, 6).map((k) => ({
        baustelle: k.baustelle, tag: k.tag, statusText: k.statusText, statusFarbe: k.statusFarbe,
        bilanz: k.bilanz, warnung: k.warnung, aktionen: k.aktionen,
        personen: k.personen.slice(0, 8).map((z) => ({
          name: z.name, soll: z.soll, ist: z.ist, istFelder: z.istFelder,
          statusText: z.statusText, statusFarbe: z.statusFarbe,
          differenz: z.differenz, grund: z.grund, geste: z.geste })),
      })),
      nicht_gespielt: "🟢/🔴, « Ist von/bis », « 🔒 Kontrolle abschließen » et « ↩ wieder öffnen » : les quatre ecritures de cet ecran tomberaient sur des Schichten de la campagne VT2609 (presence, motif d absence, heures payees, attestation de l Einsatzleiter), et aucune ne se defait — « ↩ wieder öffnen » SUPPRIME l entree de contrôle au lieu de la rendre",
    }, grund: "aucune carte de Präsenz-Kontrolle semee par ce lot : jouer la fonction ecrirait une presence, une Ist-Zeit et une cloture sur une Schicht de la campagne, et « ↩ wieder öffnen » effacerait la confirmation de l Einsatzleiter au lieu de la reposer. Il manque une Schicht a ce lot — elle ne se fabrique pas depuis cet ecran. L ecran, ses cartes, ses lignes et le bord n°95 sont relus ci-dessus" };
  },

  // ----------------------------------------------------------
  //  S59 · Durchführung › Schicht durchgeführt / nicht durchgeführt (Ausfall)
  //
  //  Fiche : le constat d apres-Schicht, celui qui commande la paie.
  //  « Durchgeführt » directement ; « Nicht durchgeführt » avec un motif
  //  obligatoire (AUSFALL_GRUENDE) et une question de danger qui nomme
  //  l homme, le jour et le chantier. Bord : « ↩ Feststellung zurücknehmen »
  //  defait un constat deja tranche, motif obligatoire dans les deux sens.
  //
  //  RIEN N EST ECRIT ICI, ET RIEN N EST DEFAIT (17.09). La version d avant
  //  disait « le monde est rendu tel qu on l a trouve » : c etait faux. Son
  //  « aller-retour » defaisait un constat de la campagne — et
  //  `durchfuehrungRepository.setzen` SUPPRIME l entree quand le statut
  //  redevient `offen` : l auteur, l heure, la provenance (« Erfasst von … »),
  //  la notiz et le grundId partaient avec elle, et le « ✓ » qui suivait en
  //  ecrivait un NEUF, signe du banc. Entre les deux, tout echec laissait la
  //  Schicht ouverte, donc hors paie. Sur une ligne trouvee ENCORE ouverte, le
  //  « ✓ » ecrivait de surcroit une decision de paie que personne n avait prise.
  //
  //  CE QUI SE MESURE SANS ECRIRE se mesure : les lignes et leurs pastilles, le
  //  bandeau « 🔒 Abgeschlossener Monat », et le formulaire de l Ausfall — ses
  //  six motifs et la garde qui tient le bouton ferme tant qu aucun motif n est
  //  choisi (regle S-072) — ouvert, relu, referme, la pastille de la ligne
  //  RELUE identique. Le verdict est BLOCKED, avec ce qui manque : une Schicht
  //  semee par ce lot.
  // ----------------------------------------------------------
  "teamleiter-durchfuehrung-abschluss": async (page, o) => {
    // 24.09.2026 — SEQUENCE FINALE : les trois portes se jouent
    // (`durchfuehrungImFenster`).
    const fensterD = fensterPruefen(page);
    if (fensterD.armiert) {
      if (!fensterD.ok) return { statut: "BLOCKED", lu: null, grund: `teamleiter-durchfuehrung-abschluss (sequence finale) : ${fensterD.grund}` };
      return durchfuehrungImFenster(page, o, fensterD);
    }
    const nav = await zuDurchfuehrung(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu: nav, grund: `ecran Durchführung non atteint : ${nav.grund || "?"}` };

    const bereit = await sektionAbwarten(page, "📋");
    if (!bereit.ok) return { statut: "BLOCKED", lu: bereit, grund: "la section « 📋 » (BEENDETE SCHICHTEN) ne se rend pas sur l ecran Durchführung" };
    const alle = await alleSchichtenZeigen(page);
    if (!alle.ok) return { statut: "BLOCKED", lu: alle, grund: alle.grund };
    await warten(800);

    const gelesen = await bisWahr(() => schichtenLesen(page), (s) => s && s.sektion, 30);
    const s0 = gelesen.wert;
    if (!s0 || !s0.sektion) {
      return { statut: "BLOCKED", lu: s0, grund: "aucune section « 📋 » (BEENDETE SCHICHTEN) sur l ecran Durchführung" };
    }
    if (!s0.zeilen.length) {
      return { statut: "BLOCKED", lu: s0, grund: "aucune Schicht terminee dans la semaine affichee : il n y a rien a constater" };
    }
    const mitKnopf = s0.zeilen.filter((z) => z.knoepfe.length);
    if (!mitKnopf.length) {
      return { statut: "BLOCKED", lu: s0, grund: "aucune ligne ne porte de bouton : le domaine « durchfuehrung » est refuse a ce profil par la matrice des Schreibrechte" };
    }

    // ============================================================
    //  AUCUN CONSTAT N EST ECRIT, ET AUCUN N EST DEFAIT (17.09).
    //
    //  Les deux ecritures de cette fonction portent sur des Schichten que la
    //  campagne a jouees, et le « aller-retour » que cette recette pratiquait
    //  n en etait pas un :
    //   · « ✓ Durchgeführt » EST la decision qui commande la paie (fiche : « une
    //     Schicht durchgeführt nourrit les Ist-Zeiten et le Leistungsnachweis »).
    //     Sur une ligne trouvee ouverte, la recette tranchait a la place de
    //     celui a qui la decision revenait, et ne la defaisait jamais ;
    //   · « ↩ Feststellung zurücknehmen » ne change pas un etat, il SUPPRIME
    //     l entree (durchfuehrung/repository.js : `if (status === "offen")
    //     { delete schichten[schichtKey]; }`) : akteur, ts, herkunftFelder
    //     (« Erfasst von … »), notiz et grundId du constat d origine
    //     disparaissent, et le « ✓ » qui suivait en reecrivait un NEUF, signe
    //     du banc et date d aujourd hui. Pire, entre les deux, tout echec
    //     laissait la Schicht `offen` — `durchfuehrungStatus` rend alors
    //     {zaehlt:false, lohn:false} et la paie de cette Schicht tombait sans
    //     que personne ne le sache.
    //
    //  Il manque donc une Schicht semee par ce lot, qui ne se fabrique pas
    //  depuis cet ecran. Ce qui se mesure sans rien ecrire se mesure : les
    //  lignes et leurs pastilles, le bandeau du mois clos, et le formulaire de
    //  l Ausfall avec sa garde S-072 — qui s ouvre, se lit et se referme sans
    //  qu une seule valeur ne parte au magasin.
    // ============================================================
    const offene = mitKnopf.filter((z) => z.pastille === "slate");
    const ziel = mitKnopf.find((z) => z.knoepfe.some((k) => k.startsWith("✗"))) || null;
    // Le bandeau du mois clos, lu AVANT de juger quoi que ce soit : sur un mois
    // ferme, chaque geste de cet ecran devient une correction a motif, et un
    // refus de la porte n est pas un defaut de l app (faux-rouge du 17.09).
    const monatsbanner = await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      return [...document.querySelectorAll(".kf-lt > .hint")].map((h) => n(h.innerText))
        .find((t) => t.startsWith("🔒")) || null;
    });
    if (!ziel) {
      return { statut: "BLOCKED", lu: { kopf: s0.kopf, zeilen: s0.zeilen.slice(0, 12), monatsbanner },
        grund: "aucune ligne n offre « ✗ Nicht durchgeführt » : le formulaire du motif, seule partie de cette fonction qui se lise sans rien ecrire, n est pas atteignable" };
    }

    // Le formulaire de l Ausfall : ouvert, relu, referme sans ecriture.
    const ausfallAuf = await schichtKnopf(page, ziel.name, ziel.wo, "✗");
    let ausfall = { formular_gelesen: false, grund: ausfallAuf.grund || null };
    if (ausfallAuf.ok) {
      await warten(600);
      const f = await page.evaluate(({ na, wo }) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sek = [...document.querySelectorAll("section.sec")].find((s) => {
          const x = s.querySelector(".sec-n");
          return x && (x.innerText || "").includes("📋");
        });
        const k = sek && [...sek.querySelectorAll(".sec-b > .kf-item")].find((x) =>
          n((x.querySelector(".kf-item-t") || {}).innerText) === na
          && n((x.querySelector(".kf-item-h .kf-item-g") || {}).innerText) === wo);
        const form = k && k.querySelector(".kf-lt-form");
        if (!form) return null;
        const sel = form.querySelector("select");
        const speichern = form.querySelector(".kf-lt-akt button");
        // 09.10.2026, audit lot 1 : le motif est une JosanWahl
        // (DurchfuehrungBoard.jsx l.569). Sa valeur n est pas dans le DOM ;
        // l option vide est « — Grund wählen — », la seule qui COMMENCE par
        // un tiret long (aucun libelle d AUSFALL_GRUENDE ne le fait), et un
        // bouton sans option reconnue porte `.jw-leer`. Sans cette lecture,
        // la garde S-072 se lisait fausse a chaque tour.
        const jw = sel ? null : form.querySelector(".jw-knopf .jw-wert");
        if (jw) {
          document.querySelectorAll("[data-be-ziel=\"tl2-grund\"]").forEach((x) => x.removeAttribute("data-be-ziel"));
          form.setAttribute("data-be-ziel", "tl2-grund");
        }
        const jwLeer = jw ? (jw.classList.contains("jw-leer") || /^—/.test(n(jw.textContent))) : null;
        return {
          label: n((form.querySelector(".kf-k") || {}).innerText),
          hauswahl: !!jw,
          gruende: sel ? [...sel.options].map((x) => ({ wert: x.value, text: n(x.text) })) : [],
          gewaehlt: sel ? sel.value : (jw ? (jwLeer ? "" : n(jw.textContent)) : null),
          speichern: speichern ? { text: n(speichern.innerText), zu: !!speichern.disabled,
            titel: speichern.getAttribute("title") || "" } : null,
        };
      }, { na: ziel.name, wo: ziel.wo });
      if (f && f.hauswahl) {
        const og = await wahlOptionenLesen(page, { innerhalb: "[data-be-ziel=\"tl2-grund\"]", index: 0 });
        f.gruende = og.ok ? (og.optionen || []).map((x) => ({ wert: null, text: String(x.text || "").replace(/\s+/g, " ").trim() })) : [];
      }
      if (f) {
        // La regle S-072 : sans motif, le bouton est ferme et DIT ce qui manque.
        const gardeOk = !!f.speichern && f.speichern.zu && f.gewaehlt === "";
        ausfall = { formular_gelesen: true, label: f.label, gruende: f.gruende,
          garde_ohne_grund: gardeOk, speichern: f.speichern,
          geschrieben: false,
          grund: gardeOk ? null : "la garde du motif ne tient pas : le bouton d enregistrement est ouvert alors qu aucun motif n est choisi" };
      }
      // On referme sans rien ecrire.
      await page.evaluate(({ na, wo }) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sek = [...document.querySelectorAll("section.sec")].find((s) => {
          const x = s.querySelector(".sec-n");
          return x && (x.innerText || "").includes("📋");
        });
        const k = sek && [...sek.querySelectorAll(".sec-b > .kf-item")].find((x) =>
          n((x.querySelector(".kf-item-t") || {}).innerText) === na
          && n((x.querySelector(".kf-item-h .kf-item-g") || {}).innerText) === wo);
        const ab = k && k.querySelector(".kf-lt-form .kf-lt-akt .linkbtn");
        if (ab) ab.click();
      }, { na: ziel.name, wo: ziel.wo });
      await warten(400);
    }
    if (ausfall.formular_gelesen && ausfall.garde_ohne_grund === false) {
      return { statut: "FAIL", lu: { zeile: { name: ziel.name, wo: ziel.wo }, ausfall },
        grund: "S-072 : le formulaire de l Ausfall accepterait un enregistrement sans motif" };
    }

    // LA LIGNE EST RENDUE INTACTE : le formulaire n a fait que s ouvrir et se
    // refermer, aucune valeur n est partie au magasin. On le VERIFIE — une
    // pastille qui aurait bouge dirait qu une ecriture a eu lieu malgre tout.
    const endstand = await schichtenLesen(page);
    const zEnd = endstand.zeilen.find((z) => z.name === ziel.name && z.wo === ziel.wo);
    if (!zEnd || zEnd.pastille !== ziel.pastille) {
      return { statut: "FAIL", lu: { ausfall, vorher: ziel, nachher: zEnd },
        grund: `la ligne « ${ziel.name} · ${ziel.wo} » a change d etat alors que rien ne devait etre ecrit : « ${ziel.pastille} » → « ${(zEnd && zEnd.pastille) || "plus aucune ligne"} »` };
    }
    return { statut: "BLOCKED", lu: {
      kopf: s0.kopf, zeilen_gesamt: s0.zeilen.length,
      offene_zeilen: offene.length,
      monatsbanner,
      zeilen: s0.zeilen.slice(0, 12),
      zeile_des_formulars: { name: ziel.name, wo: ziel.wo, pastille: ziel.pastille },
      ausfall_formular: ausfall,
      ausfall_geschrieben: false,
      unveraendert: true,
      nicht_gespielt: "« ✓ Durchgeführt » et « ↩ Feststellung zurücknehmen » : la premiere ECRIT la decision de paie d une Schicht de la campagne, la seconde SUPPRIME le constat d origine (auteur, heure, motif) au lieu de le defaire, et rien ne sait le reposer — « ✗ Nicht durchgeführt » retirerait en plus la paie et poserait une note negative a l homme. Seul le formulaire du motif, qui n ecrit rien tant que « Speichern » n est pas clique, a ete ouvert, relu et referme",
    }, grund: "aucune Schicht semee par ce lot : constater une Schicht trouvee ecrirait une decision de paie que personne n avait tranchee, et la defaire effacerait l auteur et la date du constat de la campagne (durchfuehrung/repository.js supprime l entree au lieu de la rouvrir). Il manque une Schicht a ce lot — elle ne se fabrique pas depuis cet ecran. Les lignes, leurs pastilles, le bandeau du mois clos, les six motifs de l Ausfall et la garde S-072 sont relus ci-dessus" };
  },
};

// ============================================================
//  LES SEMOIRS DU LOT (24.09.2026) — table SAAT, jamais comptee dans les 469.
//  « ziel-el » se joue sous le compte teamleiter AVANT le profil
//  einsatzleiter (le conducteur joue einsatzleiter en deuxieme) ;
//  « ziel-el-abbau » quand einsatzleiter-todos-ziele-bericht est PASS.
// ============================================================
export const SAAT = {
  "ziel-el": async (page, o) => {
    try { return await zielElSaeen(page, o); }
    catch (e) { return { statut: "FAIL", lu: null, grund: String((e && e.message) || e).slice(0, 220) }; }
  },
  "ziel-el-abbau": async (page, o) => {
    try { return await zielElAbbauen(page, o); }
    catch (e) { return { statut: "FAIL", lu: null, grund: String((e && e.message) || e).slice(0, 220) }; }
  },
};
