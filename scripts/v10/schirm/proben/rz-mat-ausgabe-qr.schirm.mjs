// ============================================================
//  VT2609 · RECETTE « mat-ausgabe-qr » — la MÊME Ausgabe que rz-mat-ausgabe,
//  mais posée par le VRAI chemin du cahier : le scan de la caméra, jouée par
//  le code même de l'app (src/modules/material/components/MaterialScan.jsx,
//  BarcodeDetector, formats qr_code), jamais la saisie manuelle du code
//  court ni la sélection dans la liste.
//
//  Ce que le lanceur fournit (schirm.mjs, JOSAN_V10_KAMERA) : une caméra
//  Chrome FACTICE qui lit un fichier .y4m (fabriqué par
//  scripts/v10/kampagne/qr-video.mjs — un vrai QR, dessiné par `qrcode`,
//  jamais un texte reposé d'avance) et un polyfill de BarcodeDetector qui
//  décode ce QR avec jsQR (un vrai décodeur, le même que le banc
//  src/lib/__tests__/qr-lesbarkeit.test.js). L'app ne sait pas qu'elle
//  regarde une caméra factice : elle appelle getUserMedia, reçoit un flux
//  vidéo, et lit ses frames comme n'importe quel téléphone.
//
//  Chrome ouvre le fichier .y4m UNE fois au lancement, mais le RELIT DEPUIS
//  LE DISQUE à chaque nouvel appel de getUserMedia — mesuré le 11.09 :
//  rouvrir la caméra reprend TOUJOURS à la première frame du fichier,
//  jamais où une ouverture précédente s'était arrêtée. Une boucle de
//  plusieurs QR dans un seul fichier ne se traverse donc PAS en fermant et
//  rouvrant le scanner (on reverrait sans fin le premier article). La
//  manœuvre qui marche : `posterQrPourArticle` RÉÉCRIT ce même fichier
//  (via `o.kameraChemin`, posé par schirm.mjs) avec le QR de l'article
//  attendu, juste AVANT chaque ouverture — la prochaine lecture du fichier
//  voit le nouveau contenu. Une recette qui joue plusieurs gestes pour des
//  articles différents dans le MÊME lauf (schirm.mjs n'ouvre Chrome
//  qu'une fois, REZEPTE.md §2.5) n'a donc besoin que d'UN fichier, réécrit
//  au fil des gestes — jamais un dossier de fichiers ni un second lancement.
//
//  Quatre cas par geste (`g.params.fall`, défaut "ausgabe") :
//    · "ausgabe"      : scanner → article attendu → Materialausgabe → Journal.
//    · "rueckgabe"    : annule une Ausgabe d'essai (recherche par nom, pas
//                        besoin de la caméra — la preuve caméra est déjà
//                        faite par le geste "ausgabe" qui précède).
//    · "unbekannt"    : le QR ne désigne aucun article — refus lisible,
//                        aucune fiche ne s'ouvre.
//    · "kamera_fehlt" : JOSAN_V10_KAMERA est ABSENTE sur CE lancement —
//                        aucun bouton caméra, le repli manuel s'affiche.
//    · "camera_check" : ouvre le scanner et rend l'article lu, SANS rien
//                        booker — mise au point / diagnostic, sans risque
//                        d'écriture (REZEPTE.md §3.5).
// ============================================================
import { gestenLesen, gesteErgebnis, klick, klickGeduldig, feld, modalTexte, maName, baustelleName, warten, wartenAufText, DATENSATZ } from "./_vt2609-kampagne.mjs";
import { anfang, tabelleLesen, tabelleAbwarten } from "./_vt2609-gemeinsam.mjs";
import { naviZu } from "./_a9-navi.mjs";
import { wahlSetzen } from "./_josan-wahl.mjs";
// n°(caméra multi-articles) : Chrome relit le fichier .y4m DEPUIS LE DISQUE
// à chaque nouvel appel de getUserMedia — mesuré le 11.09 : rouvrir la
// caméra reprend TOUJOURS à la première frame du fichier, jamais où une
// ouverture précédente s'était arrêtée. Une boucle de plusieurs QR dans un
// seul fichier ne se traverse donc PAS en fermant/rouvrant le scanner (on
// revoit sans fin le premier article). La bonne manœuvre est d'écrire, ICI,
// le fichier que Chrome va relire — avant chaque geste, jamais pendant
// qu'une caméra le lit. Autorité unique du format : qr-video.mjs (déjà
// utilisée par le joueur, scripts/v10/kampagne/spielen.mjs) ; autorité
// unique de l'URL du QR : src/lib/qr.js, celle que l'app utilise elle-même.
import { schreibeY4M } from "../../kampagne/qr-video.mjs";
import { matDeepLink } from "../../../../src/lib/qr.js";

/** Clique un onglet du segment (.plan-toolbar .seg2) de MaterialVerfolgung —
 *  jamais un klick() de pleine page (même garde que rz-mat-ausgabe). */
async function tabKlick(page, label) {
  return page.evaluate((label) => {
    const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const b = [...document.querySelectorAll(".plan-toolbar .seg2 button")]
      .find((x) => nu(x.innerText).includes(label));
    if (!b) return false;
    b.click();
    return true;
  }, label);
}

/** Ferme une fiche modale ouverte (MaterialAktionSheet OU MaterialScan) —
 *  les deux partagent `.modal-bg .m-x`, et un seul est ouvert à la fois. */
async function modalFermer(page) {
  return page.evaluate(() => {
    const b = document.querySelector(".modal-bg .m-x");
    if (b) { b.click(); return true; }
    return false;
  });
}

/** Le titre de la FICHE ARTICLE (MaterialAktionSheet), si elle est ouverte —
 *  jamais celui du scanner lui-même (`.modal-h b` existe aussi pendant que
 *  MaterialScan affiche « 📷 Material scannen », AVANT toute détection : le
 *  confondre avec un article fermait la boucle d'attente avant que la
 *  caméra ait eu sa chance). */
async function ficheArticleTexte(page) {
  return page.evaluate(() => {
    const h = document.querySelector(".mat-aktion-sheet .modal-h b");
    return h ? h.innerText.replace(/\s+/g, " ").trim() : null;
  });
}

/** Écrit, sur le fichier que Chrome relira à la PROCHAINE ouverture de la
 *  caméra (`o.kameraChemin`, posé par schirm.mjs), le QR de `artikelName` —
 *  celui même que l'app dessine (matDeepLink, src/lib/qr.js). Rend un motif
 *  quand ce n'est pas possible (pas de chemin fourni, article inconnu du
 *  sol du monde) : l'appelant retombe alors sur ce que le fichier montre
 *  déjà, jamais un échec silencieux. */
function posterQrPourArticle(o, artikelName) {
  if (!o || !o.kameraChemin) return { ok: false, grund: "aucun o.kameraChemin (JOSAN_V10_KAMERA absente sur ce lancement ?)" };
  const art = (DATENSATZ.material && DATENSATZ.material.artikel || []).find((a) => a && a.name === artikelName);
  if (!art) return { ok: false, grund: `article « ${artikelName} » absent de src/__tests__/vt2609/welt/datensatz.json` };
  try {
    schreibeY4M(o.kameraChemin, [{ text: matDeepLink(art.id, o.base), sekunden: 6 }]);
    return { ok: true };
  } catch (e) {
    return { ok: false, grund: `écriture du QR impossible : ${String(e).slice(0, 150)}` };
  }
}

/** Ouvre le scanner (bouton global « 📷 Scannen »), PUIS démarre la caméra
 *  (bouton interne « 📸 Kamera-Scanner öffnen » — MaterialScan.jsx n'ouvre
 *  le flux vidéo qu'à CE second clic, jamais à l'ouverture de la fiche
 *  seule ; l'oublier laisse la fiche affichée sans qu'aucune image ne soit
 *  jamais lue, et une attente qui n'aboutit jamais). */
async function scannerOuvrir(page) {
  // 12.09.2026 — CES DEUX BOUTONS SE VISAIENT PAR LEUR MOT ALLEMAND, et la
  // langue est devenue propre a chaque POSTE le matin meme (Wortlaut n°208,
  // `josan:anzeige`). Un profil Chrome laisse en francais par une mesure
  // precedente rendait « 📷 Numériser » : trois BLOCKED « bouton introuvable »
  // le 28.09, pour un bouton rendu SANS CONDITION (MaterialVerfolgung.jsx:755).
  // L'app n'y etait pour rien. On vise donc l'emoji, qui est ECRIT HORS du
  // `tt()` dans les deux cas (`📷 {tt("Scannen")}` et `📸 {tt("Kamera-Scanner
  // öffnen")}`) : aucune langue ne le traduit. `tag: "button"` ecarte le titre
  // de la modale (`<b>📷 …</b>`, MaterialScan.jsx:83) et la tuile du profil
  // Mitarbeiter (`<span>📷</span>`, MaterialMaBereich.jsx:181), qui portent le
  // meme emoji sans etre ce bouton-ci. La langue est en outre fixee a
  // l'ouverture de la session (schirm/sprache-festlegen.mjs) : c'est la
  // ceinture, ceci est la bretelle.
  if (!(await klick(page, "📷", { tag: "button" }))) return { ok: false, grund: "bouton « 📷 Scannen » introuvable" };
  await warten(500);
  if (!(await klick(page, "📸", { tag: "button" }))) {
    return { ok: false, grund: "bouton « 📸 Kamera-Scanner öffnen » introuvable — caméra absente (hatDetector faux ?) ou fiche non ouverte" };
  }
  return { ok: true };
}

/** ÉCRIT le QR de `artikelName` sur le fichier caméra (si `o.kameraChemin`
 *  le permet), PUIS attend que sa fiche s'ouvre — en rejouant le scan si
 *  jamais le fichier montrait encore un autre article (fichier fourni tel
 *  quel par l'appelant, sans passer par `o.kameraChemin`). Ne booke rien :
 *  elle rend seulement ce que la caméra + le détecteur ont lu. */
async function attendreArticleOuvertParCamera(page, o, artikelName, { timeoutMs = 20000 } = {}) {
  const pose = posterQrPourArticle(o, artikelName);
  const fin = Date.now() + timeoutMs;
  const premier = await scannerOuvrir(page);
  if (!premier.ok) return { ok: false, lu: null, grund: premier.grund };
  let dernierLu = null;
  let tentatives = 0;
  for (;;) {
    await warten(500);
    const h = await ficheArticleTexte(page);
    if (h) {
      dernierLu = h;
      if (h.includes(artikelName)) return { ok: true, lu: h };
      // La fiche ouverte n'est pas celle attendue. IMPORTANT (mesuré le
      // 11.09) : refermer puis rouvrir la caméra ne fait PAS avancer la
      // lecture du fichier — Chrome le relit depuis sa toute première
      // frame à CHAQUE nouvel appel de getUserMedia. Sans `o.kameraChemin`
      // pour réécrire le fichier, une deuxième ouverture montrerait donc
      // EXACTEMENT la même chose : une seule relance suffit à le
      // constater, jamais une boucle qui « finirait par y repasser ».
      await modalFermer(page);
      await warten(300);
      if (!pose.ok || tentatives >= 2 || Date.now() > fin) break;
      tentatives++;
      const relance = await scannerOuvrir(page);
      if (!relance.ok) return { ok: false, lu: dernierLu, grund: relance.grund + " (relance)" };
      continue;
    }
    if (Date.now() > fin) break;
  }
  return { ok: false, lu: dernierLu, grund: !pose.ok
    ? `le fichier caméra n'a pas pu être réglé sur « ${artikelName} » (${pose.grund})`
      + (dernierLu ? ` — dernier article vu : « ${dernierLu} »` : "")
    : `délai dépassé (${Math.round(timeoutMs / 1000)} s) en attendant « ${artikelName} » via la caméra`
      + (dernierLu ? ` — dernier article vu : « ${dernierLu} »` : " — aucune fiche article ne s'est jamais ouverte") };
}

async function gesteCameraCheck(page, o, g) {
  const artikel = (g.params && g.params.artikel) || "";
  const scan = await attendreArticleOuvertParCamera(page, o, artikel, { timeoutMs: (g.params && g.params.timeoutMs) || 15000 });
  gesteErgebnis(o, g, scan.ok ? "PASS" : "FAIL", scan.lu, scan.ok ? "" : `caméra/détecteur : ${scan.grund}`);
  await modalFermer(page);
  await warten(300);
}

/** 12.09.2026 — LE JOURNAL SE LIT AVEC SES LIGNES STORNEES A PART.
 *  `tabelleLesen` ne rend que du TEXTE ; une ligne stornee y ressemble a une
 *  ligne vivante, et la pastille « storniert » est TRADUITE (`tt`). On lit donc
 *  la classe `.mv-storno` (MaterialVerfolgung.jsx:1207), qu'aucune langue ne
 *  traduit : une Ausgabe annulee ne compte ni comme un mouvement, ni comme un
 *  doublon. */
const journalZeilen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const t = [...document.querySelectorAll("table")].find((x) => /Wann|Aktion|Material/i.test((x.querySelector("thead") || {}).innerText || ""));
  if (!t) return null;
  return [...t.querySelectorAll("tbody tr")].map((tr) => ({
    cells: [...tr.querySelectorAll("td,th")].map((td) => n(td.innerText)),
    storniert: !!tr.querySelector(".mv-storno"),
  }));
});

// ============================================================
//  08.10.2026, AUDIT DU LAUF 3 (lot 6). TROIS FAUTES D'INSTRUMENT, LES
//  MÊMES QUE DANS rz-mat-ausgabe.
//
//  1. Clause 459 : les listes de la fiche (MaterialAktionSheet.jsx l.268 et
//     l.334) sont des JosanWahl, plus des <select>. `feld()` ne voyait plus
//     la Baustelle, rendait false sans que personne le lise, et l'Ausgabe
//     partait sur la Baustelle PRÉREMPLIE (la première de la liste). Les
//     champs se visent dans la fiche ouverte, chacun par le début du texte
//     de son label, la liste par l'outil partagé `wahlSetzen`, relue sur son
//     bouton (`.jw-wert`) avant toute écriture.
//  2. La Menge du tuple du Journal se cherchait en sous-chaîne de N'IMPORTE
//     QUELLE cellule : « 26.11.2026, 06:00 » contient « 1 », « 2 » et « 6 ».
//     Elle s'égale désormais dans SA colonne (4e cellule). La garde du 12.09
//     prenait sinon une Ausgabe d'une autre Menge pour ce geste, déjà joué.
//  3. La Rückgabe d'annulation ouvrait la PREMIÈRE carte de la grille et
//     cliquait le premier « Zurücknehmen » de la page : la carte se vise par
//     son titre exact, le bouton dans la fiche.
// ============================================================
async function carteOuvrir(page, artikel) {
  const r = await page.evaluate((artikel) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const cartes = [...document.querySelectorAll(".mat-qr-karte")];
    const k = cartes.find((c) => n((c.querySelector("b") || {}).textContent) === artikel);
    if (!k) return { ok: false, grund: `aucune carte dont le titre est exactement « ${artikel} »` };
    const b = [...k.querySelectorAll("button")].find((x) => n(x.innerText).includes("Ausgeben / Zurücknehmen"));
    if (!b) return { ok: false, grund: "bouton « Ausgeben / Zurücknehmen » absent de la carte" };
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
    return { ok: true };
  }, artikel);
  if (!r.ok) return r;
  let titel = null;
  for (let i = 0; i < 12 && !titel; i++) { await warten(300); titel = await ficheArticleTexte(page); }
  if (!titel || !titel.includes(artikel)) return { ok: false, grund: `fiche ouverte sur « ${titel || "rien"} », pas sur « ${artikel} » : rien n'est écrit` };
  return { ok: true, titel };
}

/** Marque la JosanWahl du label qui commence par `debut` et y choisit `wert`. */
async function ficheWahl(page, debut, marque, wert) {
  const da = await page.evaluate(({ debut, marque }) => {
    const l = [...document.querySelectorAll(".mat-aktion-sheet .fp-form label.lbl")]
      .find((x) => (x.textContent || "").replace(/\s+/g, " ").trim().startsWith(debut));
    const jw = l && l.querySelector(".jw");
    if (!jw) return false;
    jw.setAttribute("data-l3-wahl", marque);
    return true;
  }, { debut, marque });
  if (!da) return { ok: false, grund: `liste « ${debut} » introuvable dans la fiche` };
  const w = await wahlSetzen(page, `[data-l3-wahl="${marque}"]`, wert);
  if (!w.ok) return { ok: false, grund: `« ${wert} » : ${w.grund} ${JSON.stringify(w.optionen || [])}` };
  await warten(300);
  const lu = await page.evaluate((marque) => ((document.querySelector(`[data-l3-wahl="${marque}"] .jw-wert`) || {}).textContent || "").replace(/\s+/g, " ").trim(), marque);
  if (!lu.includes(wert)) return { ok: false, grund: `la liste « ${debut} » affiche « ${lu} » après le choix de « ${wert} »` };
  return { ok: true, lu };
}

/** Pose une valeur dans le champ (input ou select natif) du label qui
 *  commence par `debut`, dans la fiche ouverte. */
async function ficheFeld(page, debut, wert) {
  return page.evaluate(({ debut, wert }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const l = [...document.querySelectorAll(".mat-aktion-sheet .fp-form label.lbl")].find((x) => n(x.textContent).startsWith(debut));
    if (!l) return { ok: false, grund: `champ « ${debut} » introuvable dans la fiche` };
    const sel = l.querySelector("select"), inp = l.querySelector("input");
    const setze = (el, v) => {
      // Clause 459 : une liste de la maison (JosanWahl) n'est pas un champ ; le
      // setter rendrait vrai sur un bouton que personne ne lit. On lève.
      if (el.classList && (el.classList.contains("jw-knopf") || el.classList.contains("jw"))) {
        throw new Error("CLAUSE 459 : l element vise est une liste de choix de la maison (JosanWahl), pas un champ. "
          + "Appeler wahlSetzen() ou waehlen() de scripts/v10/schirm/proben/_hauswahl.mjs.");
      }
      const proto = el.tagName === "SELECT" ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
      Object.getOwnPropertyDescriptor(proto, "value").set.call(el, String(v));
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    };
    if (sel) {
      const opts = [...sel.options].filter((o) => o.value);
      const o = opts.find((x) => n(x.text) === String(wert)) || opts.find((x) => n(x.text).includes(String(wert)));
      if (!o) return { ok: false, grund: `« ${wert} » absent de « ${debut} » (options : ${opts.map((x) => n(x.text)).slice(0, 8).join(" | ")})` };
      setze(sel, o.value);
      return { ok: true, lu: n(o.text) };
    }
    if (inp) { setze(inp, wert); return { ok: true, lu: String(wert) }; }
    return { ok: false, grund: `le label « ${debut} » ne porte aucun champ` };
  }, { debut, wert });
}

/** Attend que la fiche se ferme après une Buchung (MaterialAktionSheet
 *  appelle `onClose()` quand l'écriture est faite). */
async function ficheFermeeAttendre(page, sekunden = 10) {
  for (let i = 0; i < sekunden * 2; i++) {
    await warten(500);
    if (!(await page.evaluate(() => !!document.querySelector(".mat-aktion-sheet")))) return true;
  }
  return false;
}

/** Colonnes du Journal : Wann, Aktion, Material, Menge, Baustelle, Empfänger. */
const mengeGleich = (z, menge) => (z[3] || "") === String(menge);

async function gesteAusgabe(page, o, g) {
  const { menge, artikel, baustelle, maId } = g.params || {};
  if (!menge || !artikel || !baustelle || !maId) throw new Error(`params incomplets : ${JSON.stringify(g.params)}`);
  const bsName = baustelleName(baustelle);
  const maNameStr = maName(maId);

  // ============================================================
  //  12.09.2026 — UNE RECETTE QUI NE SE RELIT PAS SE REJOUE EN DOUBLE.
  //
  //  MESURE, ET C'EST MOI QUI L'AI FAITE : rejouant le 28.09 une seconde fois
  //  pour verifier un correctif, cette recette a RESCANNE et pose une SECONDE
  //  Ausgabe identique (1 × Verbrauchsmaterial → B03, 8 × → B07). Elle a
  //  ensuite accuse l'app : « 2 lignes identiques pour ce SEUL scan —
  //  anti-double-scan en defaut ». Il n'y avait pas eu un seul scan, il y en
  //  avait eu deux, a vingt minutes d'intervalle. Et les neuf unites de trop
  //  ont vide le magasin : la troisieme Ausgabe du jour (2 × → B06) n'avait
  //  plus de stock, son bouton restait desactive, troisieme rouge.
  //
  //  Un rejeu est le mode NORMAL de cette campagne — on rejoue un jour des
  //  qu'un correctif tombe. Une recette qui ecrit doit donc d'abord REGARDER
  //  si son fait est deja pose. On lit le Journal avant de toucher a la
  //  camera : une Ausgabe vivante (non stornee) qui porte l'article, le
  //  chantier, la quantite, l'homme et le jour EST ce geste, deja joue.
  // ============================================================
  const wannAvant = g.tag ? String(g.tag).split("-").reverse().join(".") : null;
  const passtAvant = (z) => z.some((c) => /Ausgabe/.test(c)) && z.some((c) => c.includes(artikel))
    && z.some((c) => c.includes(bsName)) && mengeGleich(z, menge) && z.some((c) => c.includes(maNameStr))
    && (!wannAvant || z.some((c) => c.includes(wannAvant)));
  await tabKlick(page, "Journal").catch(() => {});
  await warten(800);
  const dejaZeilen = await journalZeilen(page);
  const dejaVivantes = (dejaZeilen || []).filter((z) => !z.storniert && passtAvant(z.cells));
  o.mesure(`camera:${g.id}:deja_au_journal`, dejaVivantes.length);
  if (dejaVivantes.length === 1) {
    gesteErgebnis(o, g, "PASS", dejaVivantes[0].cells.join(" · "), "");
    await tabKlick(page, "Artikel").catch(() => {});
    await warten(400);
    return;
  }
  if (dejaVivantes.length > 1) {
    gesteErgebnis(o, g, "FAIL", dejaVivantes.map((z) => z.cells.join(" · ")).slice(0, 3),
      `${dejaVivantes.length} Ausgaben vivantes identiques étaient DÉJÀ au Journal avant ce geste — rien n'a été scanné ; il faut en storner ${dejaVivantes.length - 1} (↩ Storno sur la ligne, la quantité revient au magasin)`);
    await tabKlick(page, "Artikel").catch(() => {});
    await warten(400);
    return;
  }
  await tabKlick(page, "Artikel").catch(() => {});
  await warten(600);

  const scan = await attendreArticleOuvertParCamera(page, o, artikel);
  if (!scan.ok) { gesteErgebnis(o, g, "BLOCKED", scan.lu, `caméra : ${scan.grund}`); return; }

  // n°(anti-double-scan) : le QR de cet article reste visible en boucle
  // pendant toute l'ouverture du scanner — on laisse volontairement passer
  // le temps de plusieurs cycles de détection (350 ms côté app) avant de
  // continuer, et on vérifiera au Journal qu'UN SEUL mouvement en est né.
  await warten(1500);

  // 11.09.2026 — clic PATIENT (klickGeduldig) : la fiche rend son bouton un instant
  // après son titre ; 26.09|material|2 rendait BLOCKED sur un clic unique et PASS au
  // rejeu, rien n'ayant changé côté app. Le QR de la recette ne porte aucun numéro
  // d'unité : la règle einheitFehler ne peut pas désactiver ce bouton.
  const okStart = await klickGeduldig(page, "Materialausgabe starten", { sekunden: 6 });
  if (!okStart) {
    const t = await modalTexte(page);
    gesteErgebnis(o, g, "BLOCKED", t.slice(0, 300), "bouton « Materialausgabe starten » introuvable ou désactivé pendant 6 s — la fiche n'a pas rendu son bouton, ou une règle d'unité (einheitFehler) le tient");
    await modalFermer(page); await warten(400);
    return;
  }
  await warten(500);

  // 08.10.2026, audit lot 6 : les champs DANS la fiche (voir le bloc plus haut).
  const wb = await ficheWahl(page, "Baustelle (aus der Einsatzplanung)", "ausgabe-baustelle", bsName);
  if (!wb.ok) {
    gesteErgebnis(o, g, "BLOCKED", (await modalTexte(page)).slice(0, 300), `Baustelle de l'Ausgabe : ${wb.grund}`);
    await modalFermer(page); await warten(400);
    return;
  }
  const wm = await ficheFeld(page, "Menge", String(menge));
  if (!wm.ok) { gesteErgebnis(o, g, "FAIL", null, wm.grund); await modalFermer(page); await warten(400); return; }
  await warten(250);
  const okEmpf = await ficheFeld(page, "Wer nimmt es mit", maNameStr);
  if (!okEmpf.ok) {
    const t = await modalTexte(page);
    gesteErgebnis(o, g, "BLOCKED", t.slice(0, 300),
      `${okEmpf.grund} ; la Baustelle « ${bsName} » n'a peut-être pas (encore) cet homme dans l'Einsatzplanung`);
    await modalFermer(page); await warten(400);
    return;
  }
  await warten(400);

  // n°310 : un destinataire qui n'est pas « eingeplant » exige un motif ; le
  // champ ne paraît qu'après le choix du destinataire.
  await ficheFeld(page, "Warum NICHT ein Eingeplanter", "VT2609 Kampagne · preuve caméra Material-QR");
  await warten(250);

  const avant = await modalTexte(page);
  const sperre = /Fehlt: [^\n.]+|Nicht genügend Bestand[^\n.]*|existiert nicht mehr[^\n.]*/i.exec(avant);

  const okBuchen = await klick(page, "Ausgabe verbindlich buchen");
  if (!okBuchen) {
    gesteErgebnis(o, g, "BLOCKED", avant.slice(0, 300),
      `bouton « Ausgabe verbindlich buchen » absent ou désactivé${sperre ? " — " + sperre[0] : ""}`);
    await modalFermer(page); await warten(400);
    return;
  }
  // La fiche se ferme quand la Buchung est faite ; restée ouverte, elle dit
  // pourquoi. Et une fiche oubliée ouverte ferait croire au geste suivant que
  // la caméra a déjà ouvert SON article.
  if (!(await ficheFermeeAttendre(page, 10))) {
    const t = await modalTexte(page);
    gesteErgebnis(o, g, "FAIL", t.slice(0, 300), "la fiche reste ouverte après « Ausgabe verbindlich buchen » : la Buchung n'a pas abouti");
    await modalFermer(page); await warten(400);
    return;
  }
  await warten(600);

  const onJournal = await tabKlick(page, "Journal");
  if (!onJournal) throw new Error("onglet « Journal » introuvable après la Buchung");
  await warten(1000);
  // Tuple COMPLET (article + baustelle + menge + destinataire + JOUR) : un simple
  // article+baustelle collisionnerait avec le sol du monde, qui porte déjà
  // d'autres Ausgaben du même article vers la même Baustelle pour d'AUTRES
  // Mitarbeiter (ex. a04, VT2609 Verbrauchsmaterial → B01, M04) — et le jour du
  // geste (« 26.09.2026 » dans Wann, l'horloge de test est à ce jour) écarte les
  // Ausgaben identiques d'un autre jour, qui compteraient comme des doublons.
  const wann = g.tag ? String(g.tag).split("-").reverse().join(".") : null;
  const tuple = (z) => z.some((c) => /Ausgabe/.test(c)) && z.some((c) => c.includes(artikel))
    && z.some((c) => c.includes(bsName)) && mengeGleich(z, menge) && z.some((c) => c.includes(maNameStr))
    && (!wann || z.some((c) => c.includes(wann)));
  // 11.09.2026 — LE JOURNAL SE RELIT AVEC PATIENCE (doctrine B : l'écriture converge,
  // parfois quelques secondes après le clic). Une lecture unique à 2,4 s rendait FAIL
  // pour une Ausgabe qui existait (26.09|material|1, relue à l'écran à 12:01).
  let { t, zeilen: lignes, gewartet_s } = await tabelleAbwarten(page, "Wann|Aktion|Material", tuple, { sekunden: 15 });
  // Une Ausgabe stornée n'est plus un mouvement : elle ne compte pas comme doublon.
  const vivantes = async (brut) => {
    const z = await journalZeilen(page);
    return z ? z.filter((x) => !x.storniert && tuple(x.cells)).map((x) => x.cells) : brut;
  };
  lignes = await vivantes(lignes);
  // Anti-double-scan : la ligne vue, on laisse passer encore un cycle de détection
  // (350 ms côté app) et on RECOMPTE — un second mouvement né du même scan ne
  // naîtrait qu'après la première ligne, jamais avant.
  if (lignes.length) {
    await warten(1500);
    const nochmal = await tabelleLesen(page, "Wann|Aktion|Material");
    if (nochmal) { t = nochmal; lignes = await vivantes(nochmal.zeilen.filter(tuple)); }
  }
  const lu = lignes[0] ? lignes[0].join(" · ") : (t ? `table lue en ${gewartet_s} s, aucune ligne ${artikel}/${bsName}/${maNameStr}${wann ? " du " + wann : ""}` : "table « Journal » introuvable");
  o.mesure(`camera:${g.id}:mouvements`, lignes.length);
  o.mesure(`camera:${g.id}:journal_gewartet_s`, gewartet_s);
  const ok = lignes.length === 1;
  gesteErgebnis(o, g, ok ? "PASS" : "FAIL", lu,
    ok ? "" : (lignes.length === 0
      ? `le Journal ne relit pas l'Ausgabe posée (attendu ${menge} × ${artikel} → ${bsName} / ${maNameStr})`
      : `${lignes.length} lignes identiques pour ce SEUL scan — anti-double-scan en défaut (un seul mouvement était attendu)`));
  await tabKlick(page, "Artikel");
  await warten(400);
}

async function gesteRueckgabe(page, o, g) {
  const { menge, artikel, baustelle } = g.params || {};
  if (!menge || !artikel || !baustelle) throw new Error(`params incomplets : ${JSON.stringify(g.params)}`);
  const bsName = baustelleName(baustelle);

  // Annule l'essai — pas besoin de la caméra ici : la preuve caméra est
  // déjà faite par le geste "ausgabe" qui précède celui-ci dans le lauf.
  // Même chemin que rz-mat-ausgabe.schirm.mjs (recherche + carte).
  const onArtikel = await tabKlick(page, "Artikel");
  if (!onArtikel) throw new Error("onglet « Artikel » introuvable pour la Rückgabe");
  await warten(800);
  const okRecherche = await feld(page, "Artikel / Code suchen", artikel);
  if (!okRecherche) throw new Error("champ « Artikel / Code suchen » introuvable");
  await warten(600);
  const ouvre = await carteOuvrir(page, artikel);
  if (!ouvre.ok) { gesteErgebnis(o, g, "BLOCKED", (await modalTexte(page)).slice(0, 300), `carte « ${artikel} » : ${ouvre.grund}`); await modalFermer(page); return; }
  await warten(400);

  // Le bouton de mode, DANS la fiche ouverte (jamais un mot de pleine page).
  const okModeRueckgabe = await klick(page, "Zurücknehmen (zurück ins Lager)", { tag: ".mat-aktion-sheet button" });
  if (!okModeRueckgabe) {
    const t = await modalTexte(page);
    gesteErgebnis(o, g, "BLOCKED", t.slice(0, 300), "bouton « Zurücknehmen (zurück ins Lager) » absent ou désactivé");
    await modalFermer(page); await warten(400);
    return;
  }
  await warten(500);

  // La liste « Von welcher Baustelle zurück? » est une JosanWahl
  // (MaterialAktionSheet.jsx l.334) : `feld()` ne la voyait pas.
  const okBaustelle = await ficheWahl(page, "Von welcher Baustelle zurück", "rueck-baustelle", bsName);
  if (!okBaustelle.ok) {
    const t = await modalTexte(page);
    gesteErgebnis(o, g, "BLOCKED", t.slice(0, 300), `« ${bsName} » : ${okBaustelle.grund} (rien à annuler à cette Baustelle ?)`);
    await modalFermer(page); await warten(400);
    return;
  }
  const wm = await ficheFeld(page, "Menge", String(menge));
  if (!wm.ok) { gesteErgebnis(o, g, "FAIL", null, wm.grund); await modalFermer(page); await warten(400); return; }
  await warten(250);

  const avant = await modalTexte(page);
  // Le bouton principal du formulaire de Rückgabe (« ✓ Zurücknehmen »).
  const okBuchen = await page.evaluate(() => {
    const b = document.querySelector(".mat-aktion-sheet .fp-form .kf-lt-akt button.btn-prim");
    if (!b || b.disabled) return false;
    b.click(); return true;
  });
  if (!okBuchen) {
    gesteErgebnis(o, g, "BLOCKED", avant.slice(0, 300), "bouton « ✓ Zurücknehmen » absent ou désactivé — l'Ausgabe d'essai n'a pas pu être annulée");
    await modalFermer(page); await warten(400);
    return;
  }
  if (!(await ficheFermeeAttendre(page, 10))) {
    const t = await modalTexte(page);
    gesteErgebnis(o, g, "FAIL", t.slice(0, 300), "la fiche reste ouverte après « ✓ Zurücknehmen » : la Buchung n'a pas abouti");
    await modalFermer(page); await warten(400);
    return;
  }
  await warten(600);

  const onJournal = await tabKlick(page, "Journal");
  if (!onJournal) throw new Error("onglet « Journal » introuvable après la Buchung");
  await warten(1000);
  // 11.09.2026 — même patience que l'Ausgabe (doctrine B), même tuple daté.
  const wann = g.tag ? String(g.tag).split("-").reverse().join(".") : null;
  const { t, zeilen, gewartet_s } = await tabelleAbwarten(page, "Wann|Aktion|Material",
    (z) => z.some((c) => /Rückgabe/.test(c)) && z.some((c) => c.includes(artikel)) && z.some((c) => c.includes(bsName))
      && mengeGleich(z, menge) && (!wann || z.some((c) => c.includes(wann))),
    { sekunden: 15 });
  const ligne = zeilen[0] || null;
  const lu = ligne ? ligne.join(" · ") : (t ? `table lue en ${gewartet_s} s, aucune Rückgabe ${artikel}/${bsName}` : "table « Journal » introuvable");
  gesteErgebnis(o, g, ligne ? "PASS" : "FAIL", lu, ligne ? "" : `le Journal ne relit pas la Rückgabe d'annulation (attendu ${menge} × ${artikel} ← ${bsName})`);
  await tabKlick(page, "Artikel");
  await warten(400);
}

async function gesteCodeUnbekannt(page, o, g) {
  const ouverture = await scannerOuvrir(page);
  if (!ouverture.ok) { gesteErgebnis(o, g, "BLOCKED", null, ouverture.grund); return; }
  await warten(800);
  const refusLu = await wartenAufText(page, "Kein Artikel zu diesem Code gefunden", 10);
  const ficheOuverte = await page.evaluate(() => !!document.querySelector(".mat-aktion-sheet"));
  // Le toast, comme le modal du scanner, vit hors de .content/.main : `texte()`
  // ne l'aurait jamais montré dans le registre (même lacune que gesteKameraFehlt).
  const lu = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").trim());
  const ok = refusLu && !ficheOuverte;
  gesteErgebnis(o, g, ok ? "PASS" : "FAIL", lu.slice(0, 300),
    ok ? "" : (ficheOuverte ? "une fiche article s'est quand même ouverte pour un code qui ne désigne aucun article"
      : "le refus « Kein Artikel zu diesem Code gefunden » n'est jamais apparu à l'écran"));
  await modalFermer(page);
  await warten(400);
}

async function gesteKameraFehlt(page, o, g) {
  // 08.10.2026, audit lot 6 : même règle que `scannerOuvrir` depuis le 12.09,
  // l'emoji du bouton (hors `tt()`) et jamais le mot « Scannen », traduit.
  const okScan = await klick(page, "📷", { tag: "button" });
  if (!okScan) { gesteErgebnis(o, g, "BLOCKED", null, "bouton « 📷 Scannen » introuvable"); return; }
  await warten(800);
  // n°(lecture du modal) : MaterialScan.jsx se rend dans .modal-bg, un
  // conteneur que `texte()` (seitenText, borné à .content/.main) ne voit
  // JAMAIS — il lisait donc le fond de l'écran derrière la fiche, jamais
  // la fiche elle-même. On lit ICI le modal en direct, comme `boutonCamera`
  // le fait déjà pour son propre test juste en dessous.
  const modal = await page.evaluate(() => {
    const m = document.querySelector(".modal-bg");
    return m ? (m.innerText || "").replace(/\s+/g, " ").trim() : null;
  });
  const boutonCamera = await page.evaluate(() => [...document.querySelectorAll(".modal-bg button")]
    .some((b) => (b.innerText || "").includes("📸") || /Kamera-Scanner öffnen/i.test(b.innerText || "")));
  // Le libellé se rend en CAPITALES CSS (text-transform), pas dans le DOM
  // (memoire du poste, « Sondes : montants et casse a l'ecran ») : une
  // comparaison sensible a la casse contre le texte source du JSX rate ici
  // TOUJOURS, meme quand le champ est bel et bien present a l'ecran.
  const champManuel = !!modal && /oder code manuell eingeben/i.test(modal);
  const ok = !!modal && !boutonCamera && champManuel;
  gesteErgebnis(o, g, ok ? "PASS" : "FAIL", modal ? modal.slice(0, 300) : "(modal « Material scannen » introuvable)",
    ok ? "" : (!modal ? "le modal « Material scannen » ne s'est jamais ouvert"
      : `bouton caméra ${boutonCamera ? "PRÉSENT (inattendu : JOSAN_V10_KAMERA devrait être absente sur ce lancement)" : "absent (attendu)"}`
        + ` ; repli manuel ${champManuel ? "présent" : "ABSENT (défaut : aucun moyen de saisir le code)"}`));
  await modalFermer(page);
  await warten(400);
}

export const probe = {
  nom: "rz-mat-ausgabe-qr",
  braucht: "sitzung",
  origine: "VT2609 · mission caméra — Ausgabe du Material par scan RÉEL du QR (caméra factice Chrome + BarcodeDetector polyfillé par jsQR, JOSAN_V10_KAMERA)",
  joue: async (page, o) => {
    // 12.09.2026 — SORTIR MUET LAISSAIT LE GESTE « SANS VERDICT ». Le joueur
    // de campagne l'inscrivait alors « OHNE, la recette n'a pas rendu de
    // verdict », ce qui est vrai mais ne dit pas POURQUOI. Le motif est
    // pourtant connu ici : la porte d'entree n'a pas rendu la main.
    if (!(await anfang(page, o))) {
      for (const g of gestenLesen()) gesteErgebnis(o, g, "BLOCKED", null,
        "session non atteinte : la porte d'entree n'a pas rendu la main");
      return;
    }
    const gestes = gestenLesen();
    const nav = await naviZu(page, o, "PLANUNG", "Material-QR");
    o.ok(nav.ok, `écran Material-QR atteint${nav.ok ? "" : " — " + nav.grund}`);
    if (!nav.ok) {
      for (const g of gestes) gesteErgebnis(o, g, "BLOCKED", null, `écran Material-QR non atteint — ${nav.grund}`);
      return;
    }
    await warten(1200);

    for (const g of gestes) {
      const fall = (g.params && g.params.fall) || "ausgabe";
      try {
        if (fall === "camera_check") await gesteCameraCheck(page, o, g);
        else if (fall === "ausgabe") await gesteAusgabe(page, o, g);
        else if (fall === "rueckgabe") await gesteRueckgabe(page, o, g);
        else if (fall === "unbekannt") await gesteCodeUnbekannt(page, o, g);
        else if (fall === "kamera_fehlt") await gesteKameraFehlt(page, o, g);
        else throw new Error(`fall inconnu : « ${fall} »`);
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 200));
        // 12.09.2026 — UNE REPRISE NE DOIT RIEN SUPPOSER.
        // MESURE (28.09) : le geste 0 est mort sur « Execution context was
        // destroyed » — la page avait navigué. Cette reprise-ci fermait une
        // modale et cliquait un onglet SUR L'ÉCRAN QU'ELLE CROYAIT ENCORE
        // AVOIR ; les deux gestes tombaient dans le vide, l'écran restait
        // ailleurs, et les TROIS gestes suivants ont rendu « caméra : bouton
        // « 📷 Scannen » introuvable » — un bouton pourtant rendu sans
        // condition (MaterialVerfolgung.jsx:755). Un rouge a donc accusé la
        // caméra pour une page qui n'était plus là. On vérifie désormais que
        // l'écran est bien celui-ci ; sinon on le RETROUVE.
        await modalFermer(page).catch(() => {});
        await tabKlick(page, "Artikel").catch(() => {});
        await warten(500);
        const surEcran = await page.evaluate(() =>
          [...document.querySelectorAll("button")].some((b) => (b.innerText || "").includes("📷"))).catch(() => false);
        if (!surEcran) {
          const retour = await naviZu(page, o, "PLANUNG", "Material-QR").catch(() => ({ ok: false, grund: "exception" }));
          if (!retour.ok) {
            await page.goto(o.base, { waitUntil: "networkidle2" }).catch(() => {});
            await warten(1500);
            await naviZu(page, o, "PLANUNG", "Material-QR").catch(() => {});
          }
          await warten(1200);
          o.mesure(`geste:${g.id}:ecran_retrouve`, await page.evaluate(() =>
            [...document.querySelectorAll("button")].some((b) => (b.innerText || "").includes("📷"))).catch(() => false));
        }
      }
    }
  },
};
