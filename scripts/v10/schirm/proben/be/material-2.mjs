// ============================================================
//  BLOC BE · material · lot 2 — 10 fonction(s) du document.
//
//  Chaque cle de GESTE est une ANCRE du document d Abbildung. La fonction
//  joue cette fonction-la a l ecran, RELIT ce qu elle vient de poser, et
//  rend { statut, lu, grund } : PASS seulement quand l ecran redit le fait,
//  FAIL quand il le contredit, BLOCKED quand l ecran n offre pas le geste.
//
//   S97  material-engpass-avant-einsatz  Material › Woche — alerte « Materialprüfung vor Einsatz erforderlich » (Engpass)
//   S97  material-lage-bestandslage  Material › Lage & Analyse — BESTANDSLAGE (les neuf états réels)
//   S98  material-lage-reutilisation  Material › Lage & Analyse — « Vor dem Neu-Ausgeben » (réutilisation)
//   S98  material-lage-cout-pour-rien  Material › Lage & Analyse — « Was das Material umsonst kostet » (pertes, immobilisé, surstock)
//   S98  material-qr-scannen  Material-QR › Scannen — résoudre un code (caméra ou saisie manuelle)
//   S99  material-ausgeben-direkt  Material-QR › Artikel — Ausgeben (sortie directe vers un chantier)
//   S99  material-ausgeben-depot  Material-QR › Artikel — Ausgeben « am Ausgabeort ablegen » (remise différée, à confirmer)
//   S99  material-zuruecknehmen-direkt  Material-QR › Artikel — Zurücknehmen (retour direct au comptoir)
//   S100  material-storno-position  QR-Verfolgung › Übersicht — « Ganze Position stornieren » & Journal › « ↩ Storno »
//   S100  material-storno-aufheben  QR-Verfolgung › Journal — « ↺ Storno aufheben »
// ============================================================
//
//  DEUX ECRANS, DEUX MAGASINS, ET UN PIEGE ENTRE LES DEUX.
//
//   · « Material › Woche » et « Material › Lage & Analyse » sont deux onglets
//     de MaterialView (src/legacy/App.jsx l.10049). Les trois lectures de
//     Lage (BESTANDSLAGE, VOR DEM NEU-AUSGEBEN, WAS DAS MATERIAL UMSONST
//     KOSTET) et l alerte Engpass NE LISENT PAS les mouvements QR : elles
//     lisent `materialVerlauf(data.weeks)`, c est-a-dire les POSITIONS DU
//     PLAN (`week.blocks[bi].mat[]`). Le monde VT2609, lui, joue tout son
//     materiel par QR. Sans position de plan, ces quatre fonctions n ont
//     RIEN a montrer : les tuiles ne comptent que le stock du Lager, la
//     recherche de reutilisation rend « nichts wiederverwendbar » et
//     l analyse rend « nichts Auffälliges ».
//     Chacune FABRIQUE donc sa propre position a l ecran (onglet Woche,
//     « + Material »), relit ce que la fiche annonce, et RETIRE la position
//     par le « × » de sa ligne. Tout ce que ce lot fabrique porte le
//     marqueur « BE-MAT2 » dans son Standort (et dans son nom quand le nom
//     est libre) : le menage d un rejeu ne peut donc jamais toucher une
//     ligne du monde joue (consigne du 13.09).
//
//  UNE LIGNE NE S ADRESSE PAS PAR SON RANG, ET LE MARQUEUR PART EN PREMIER.
//  `planBloecke` (App.jsx l.10179-10184) TRIE les blocs par `ersterTag`, et
//  `ersterTag` ne compte que les lignes qui ont un NOM. Ecrire le nom d une
//  position neuve fait donc tomber `ersterTag` du bloc a 0 et le fait remonter
//  dans la liste : le rang du bloc dans le DOM change AU MILIEU de la pose.
//  Toute ecriture suivante adressee au meme rang tomberait sur la ligne d un
//  AUTRE chantier, l ecraserait, puis — le marqueur y etant desormais — le
//  menage la supprimerait. Deux regles en sortent, et elles sont tenues :
//   · le Standort marqueur, UNIQUE par position, est ecrit AVANT tout le
//     reste (il ne nourrit pas `tage`, donc il ne deplace rien), et le NOM est
//     ecrit EN DERNIER ;
//   · entre deux ecritures, la ligne se RETROUVE par son Standort
//     (`zeileFinden`), jamais par un couple bi/zi garde d avant. Un bloc ne se
//     retrouve, lui, que par une ligne a nous (`blockFinden({nachOrt})`) ou par
//     un index verifie par son titre a l instant meme.
//
//  ET LA BOITE DE SUPPRESSION SE LIT AVANT D Y REPONDRE. Le « × » ouvre une
//  question qui NOMME l article et la quantite : la recette compare ce texte
//  a sa propre ligne et ANNULE si la question designe autre chose. Une
//  suppression confirmee les yeux fermes n est pas une precaution de moins,
//  c est la derniere porte franchie sans regarder.
//
//  LE JOURNAL NON PLUS NE S ADRESSE PAS PAR SON RANG. « ↩ Storno » et
//  « ↺ Storno aufheben » sont offerts a TOUTE ligne du monde, et le Journal se
//  rebatit a chaque rendu : `journalKnopf` exige donc NOTRE Notiz dans la
//  colonne Documentation de la ligne visee, verifiee dans le MEME evaluate que
//  le clic, sinon il ne clique pas.
//
//   · « Material-QR » (MatVerfolgungStandalone, App.jsx l.3287, vue
//     `matverfolgung`) porte les six onglets de MaterialVerfolgung. Les six
//     fonctions QR de ce lot y ecrivent par les portes nommees du sidecar
//     `state:material` : `bewegungBuchen`, `ausgabeStornieren`,
//     `stornoAufheben`. Ce sont de VRAIES ecritures du monde, et elles se
//     relisent dans le Journal, dans l ECHTZEIT-ÜBERSICHT et dans le stock
//     de la fiche.
//
//  LE COUPLE ARTICLE × BAUSTELLE EST CHOISI POUR N EMPORTER PERSONNE.
//  « ✕ Ganze Position stornieren » ferme TOUTES les Ausgaben encore dehors
//  d une position (article × Baustelle) : jouer ce bouton sur une position du
//  monde detruirait le materiel de la campagne. Le lot choisit donc, EN
//  LISANT L ECRAN, un couple qui n apparait dans AUCUNE carte de « RÜCKGABEN
//  OFFEN », et n y sort que son propre materiel. Au rejeu, le couple se
//  retrouve par la Documentation du Journal : nos Ausgaben portent la Notiz
//  « BE-MAT2 <jour> », que la colonne « Zustand / Dokumentation » affiche.
//  La carte visee se reconnait par EGALITE, jamais par sous-chaine (`kartenZuPaar`) :
//  « Kabel » attrape « Kabeltrommel », et le geste est sans retour. Si le
//  couple rend PLUSIEURS cartes, la recette s arrete au lieu de prendre la
//  premiere.
//
//  CE QUI EST LU DANS LE CODE, JAMAIS DEVINE :
//   · MaterialView : `.plan-toolbar .seg2 button`, CINQ boutons dans l ordre
//     Woche · Verlauf · Bestand · QR-Verfolgung · Lage (l.10166-10175) ; le
//     choisi porte `on`. Le selecteur de semaine est `.wp select` (l.3220).
//   · l alerte Engpass : `section.mat-engpass`, titre dans `.mat-engpass-h b`,
//     une carte par manque dans `.mat-engpass-card` (l.10195-10197).
//   · une position du plan : `section.sec table.tbl tbody tr`, cellules dans
//     l ordre Tag(select) · Material(input) · Menge(input) · Status(select) ·
//     Standort(input) · `button.edp-del` (l.10206-10240) ; « + Material » =
//     `button.btn-addp`.
//   · MaterialLage : `.kf-lt.mat-lage`, trois `section.sec` reperees par leur
//     pictogramme `.sec-n` (« 📦 », « ♻ », « 📉 ») ; les tuiles sont
//     `.kf-zahlen .kf-zahl` et les DEUX DERNIERES sont toujours les deux
//     valeurs DERIVEES (frei, gebunden) — MaterialLage.jsx l.98-109.
//   · MaterialVerfolgung : racine `.ln-mgmt.mat-verf`, « 📷 Scannen » =
//     `.plan-toolbar button.btn-prim`, SIX onglets dans l ordre Übersicht ·
//     Prüfung · Vorschläge · Bericht · Journal · Artikel (l.743-757).
//   · RÜCKGABEN OFFEN : la section au pictogramme « ↩ », une carte =
//     `.sec-b > .kf-liste > .kf-item` (l.933-1010).
//   · ECHTZEIT-ÜBERSICHT : la section « 📡 », huit colonnes, le statut dans
//     une pastille `.kf-chip` (l.795-805).
//   · Journal : `table.tbl.mv-journal`, la ligne storniert porte la CLASSE
//     `storniert` et la pastille `.wchip.mv-storno` dont le `title` porte le
//     motif ; la levee laisse une pastille `.wchip.blue` « ↺ Storno
//     aufgehoben » dont le `title` porte le sien (l.1196-1264).
//   · la fiche d action : `.modal.mat-aktion-sheet` ; les deux boutons
//     d entree sont dans `.modal-b > .kf-lt-akt`, le formulaire est
//     `.fp-form` et son bouton de validation `.fp-form .kf-lt-akt
//     button.btn-prim`, dont le `title` PORTE LE MOTIF de sa serrure (S41,
//     MaterialAktionSheet.jsx l.142-154 et l.324).
//   · la boite de la maison : `.modal-bg > .modal.frage-box` ; le champ du
//     MOT se reconnait a `autocapitalize=characters`, le champ de motif est
//     l autre `.frage-voll` (Bestaetigen.jsx l.98-124).
//
//  AUCUN LIBELLE TRADUIT NE SERT DE CIBLE — ET CE N EST PLUS UNE PROMESSE EN
//  L AIR. Les boutons se visent par leur PICTOGRAMME, qui vit hors de `tt()`
//  dans le JSX : « ➡ » demarre une Ausgabe, « ↩ » reprend ou storne une ligne,
//  « ↺ » leve, « ✕ » ferme la position entiere, « ✓ » valide. Les statuts se
//  lisent dans la CLASSE de leur pastille, jamais dans le libelle d un bouton
//  qui PROPOSE le geste. Quatre verdicts lisaient pourtant de l allemand en
//  dur ; ils lisent desormais des FORMES :
//   · l article inconnu du Lager → la carte d Engpass n a pas de segment
//     chiffre apres « geplant N », au lieu de chercher « nicht im
//     Lagerbestand » ;
//   · le code QR ambigu → deux cartes portent le MEME code court
//     (logic.js l.742-748), au lieu de chercher « eindeutig » dans une
//     pastille qui ne contient, elle, que des noms d articles ;
//   · la photo du depot manquante → le motif de la serrure contient le
//     LIBELLE du champ de fichier releve a l ecran (la maison compose
//     « Fehlt: <libelle du champ> », MaterialAktionSheet.jsx l.142-154), au
//     lieu de chercher « Foto » ;
//   · le champ du destinataire → le seul `<select>` du formulaire qui porte
//     des `<optgroup>`, au lieu du rang 2, qui devient le selecteur d ETAT
//     des que la fiche rend le destinataire en champ libre.
//
//  ET AUCUN VERDICT NE SE PAIE DU CRITERE QUI A CHOISI SA CIBLE. Trois
//  lectures se mesurent desormais en DIFFERENCE, avant et apres le geste :
//  le « geplant » de la carte d Engpass (999 de plus quand la position passe
//  de 999 a 1998), la somme des sources de reutilisation (3 de moins quand la
//  position est retiree), le stock du Lager de la carte d article (attendu par
//  boucle, jamais apres un delai fixe). Un nombre cherche en sous-chaine —
//  « 999 » ou « 3 » dans un texte — n a jamais rien prouve, ni dans un sens
//  ni dans l autre.
//
//  CE QUE CE LOT LAISSE DERRIERE LUI. « ↺ Storno aufheben » REMET dehors le
//  materiel qu il libere : c est la fonction meme. A la fin du lauf, une
//  unite de l article choisi reste donc sortie sur la Baustelle choisie, au
//  nom du destinataire choisi. C est un fait voulu, note au rapport ; le
//  pupitre la reprend d un « ↩ Zurücknehmen » s il veut un monde net.
// ============================================================
import { warten, schreibungenAbwarten } from "../_vt2609-kampagne.mjs";
import { toastsHorchen, toastsHolen } from "../_rz-el-gemeinsam.mjs";
import { naviZu } from "../_a9-navi.mjs";
import { waehlen, wahlOptionenLesen } from "../_hauswahl.mjs";

// ------------------------------------------------------------
//  LES CONSTANTES DU LOT
// ------------------------------------------------------------
const MARKE = "BE-MAT2";
const STANDARD_TAG = "2026-10-07";
const tagVon = (g) => (g && g.tag) || STANDARD_TAG;
/** La Notiz que portent TOUTES nos ecritures QR : c est par elle que le
 *  Journal nous rend notre propre couple article × Baustelle au rejeu. */
const notizVon = (g) => `${MARKE} ${tagVon(g)}`;
const grundPosition = (g) => `${MARKE} Storno der Position ${tagVon(g)}`;
const grundZeile = (g) => `${MARKE} Storno der Zeile ${tagVon(g)}`;
const grundAufheben = (g) => `${MARKE} Aufhebung ${tagVon(g)}`;
/** Le Standort marqueur d une position de plan fabriquee ici. Il est UNIQUE
 *  par position : c est la seule adresse stable d une ligne, parce que ni
 *  l index du bloc ni celui de la ligne ne survivent a une ecriture (voir
 *  l en-tete, « UNE LIGNE NE S ADRESSE PAS PAR SON RANG »). Le prefixe reste
 *  commun a toutes, pour que le menage les retrouve toutes. */
const PROBE_ORT_PRAEFIX = `${MARKE}-Regal`;
let ortZaehler = 0;
const neuerProbeOrt = () => `${PROBE_ORT_PRAEFIX}-${++ortZaehler}-${Date.now() % 100000}`;
const probeName = (g) => `${MARKE} Unbekannt ${tagVon(g)}`;

/** Les cinq onglets de MaterialView, dans l ordre du code. */
const REITER = { woche: 0, verlauf: 1, bestand: 2, verfolgung: 3, lage: 4 };
/** Les six onglets de MaterialVerfolgung, dans l ordre du code (l.743). */
const QR = { uebersicht: 0, pruefung: 1, vorschlaege: 2, bericht: 3, journal: 4, artikel: 5 };

/** Ce que ce lancement a appris : le couple choisi, et si le plan tient au
 *  serveur. Une ancre jouee seule le redecouvre ; une suite de dix le
 *  reutilise sans repayer la lecture. */
const ZUSTAND = { paar: null };

// ------------------------------------------------------------
//  LES OUTILS DE BASE
// ------------------------------------------------------------
/** Relit la page jusqu a ce que `fn` rende quelque chose de vrai. Une
 *  navigation en cours tue un evaluate (« Execution context was destroyed ») :
 *  ce n est pas un resultat, c est une page qui bouge, on reessaie. */
async function abwarten(page, fn, arg = null, sekunden = 15) {
  const fin = Date.now() + sekunden * 1000;
  for (;;) {
    let r = null;
    try { r = await page.evaluate(fn, arg); } catch { r = null; }
    if (r) return r;
    if (Date.now() > fin) return null;
    await warten(400);
  }
}

// ------------------------------------------------------------
//  L ECRAN « MATERIAL » (MaterialView) ET SES CINQ ONGLETS
// ------------------------------------------------------------
const materialDa = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const tb = [...document.querySelectorAll(".plan-toolbar")]
    .find((t) => t.querySelector(".seg2") && t.querySelectorAll(".seg2 button").length >= 5
      && !t.closest(".mat-verf"));
  if (!tb) return null;
  const btns = [...tb.querySelectorAll(".seg2 button")];
  return { anzahl: btns.length, gewaehlt: btns.findIndex((b) => b.classList.contains("on")),
    beschriftungen: btns.map((b) => n(b.innerText)), // CLAUSE 459 : les DEUX formes comptent.
    wochenwahl: !!document.querySelector(".wp select, .wp .jw-knopf") };
});

async function zumMaterial(page, o) {
  const nav = await naviZu(page, o, "PLANUNG", "Material", { vue: "material" });
  const da = await abwarten(page, () => {
    const tb = [...document.querySelectorAll(".plan-toolbar")]
      .find((t) => t.querySelectorAll(".seg2 button").length >= 5 && !t.closest(".mat-verf"));
    return tb ? { da: true } : null;
  }, null, 20);
  if (!da) {
    return { ok: false, grund: `ecran Material non atteint : ${(nav && nav.grund)
      || "aucune barre de cinq onglets `.plan-toolbar .seg2` apres 20 s"}` };
  }
  await toastsHorchen(page);
  return { ok: true, nav: !!nav.ok, aktiv: nav.aktiv };
}

async function reiterSetzen(page, idx) {
  const vorher = await materialDa(page);
  if (!vorher) return { ok: false, grund: "la barre d onglets de l ecran Material n est pas rendue" };
  if (vorher.gewaehlt === idx) return { ok: true, wie: "deja choisi", beschriftung: vorher.beschriftungen[idx] };
  const geklickt = await page.evaluate((i) => {
    const tb = [...document.querySelectorAll(".plan-toolbar")]
      .find((t) => t.querySelectorAll(".seg2 button").length >= 5 && !t.closest(".mat-verf"));
    const b = tb ? [...tb.querySelectorAll(".seg2 button")][i] : null;
    if (!b || b.disabled) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
  }, idx);
  if (!geklickt) return { ok: false, grund: `le bouton d onglet n° ${idx} de l ecran Material n est pas cliquable` };
  for (let i = 0; i < 30; i++) {
    const m = await materialDa(page);
    if (m && m.gewaehlt === idx) return { ok: true, wie: "clic", beschriftung: m.beschriftungen[idx] };
    await warten(400);
  }
  return { ok: false, grund: `l onglet n° ${idx} de l ecran Material ne devient pas actif (la classe « on » reste ailleurs)` };
}

// ------------------------------------------------------------
//  LES POSITIONS DU PLAN (onglet Woche). C est la matiere des quatre
//  fonctions de lecture de ce lot : sans elles, les ecrans sont vides.
// ------------------------------------------------------------
// AUDIT DU 08.10.2026 (lot 1) : meme defaut que be/material-1 (voir son
// bloeckeLesen). La colonne « Box » (App.jsx l.15105, UPDATE 15) decalait
// Status, Standort et croix d un rang, et Tag et Status sont des JosanWahl.
// Les cellules se reconnaissent par ce qu elles portent ; le Tag se rend par
// son RANG dans DAYS_S (src/lib/dates.js l.4), qui est sa valeur.
const MAT_TAGE = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
/** MAT_STATUS sans sa valeur vide, recopie de src/lib/woche.js l.236. */
const MAT_STATUS_VOLL = ["Ausgabe geplant", "Ausgabe in Prüfung", "Rückgabe in Prüfung", "Rückgabe abgelehnt", "auf Baustelle",
  "bei Mitarbeiter", "im Lager", "in Rückgabe", "nicht im Bestand", "defekt", "unterwegs", "nicht geliefert", "abgelehnt",
  "teilweise erhalten", "fehlgeschlagen", "storniert", "reserviert", "zugewiesen", "auf Baustelle angekommen",
  "vollständig angenommen", "teilweise angenommen", "Rückgabe ausstehend", "zurück im Lager", "umgebucht",
  "Ausgabe fehlgeschlagen", "ausstehend", "teilweise geliefert"];
const bloeckeLesen = (page) => page.evaluate((tage) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const wahlText = (td) => { const w = td ? td.querySelector(".jw-knopf .jw-wert") : null; return w ? n(w.innerText) : null; };
  return [...document.querySelectorAll("section.sec")].map((s, i) => {
    const zeilen = [...s.querySelectorAll("table.tbl tbody tr")].map((tr) => {
      const tds = [...tr.querySelectorAll("td")];
      const el = (k, sel) => (tds[k] ? tds[k].querySelector(sel) : null);
      let si = tds.findIndex((td) => td.querySelector('[data-anker="mat.position-status"]'));
      if (si < 0) si = tds.findIndex((td, k) => k > 0 && td.querySelector("select"));
      if (si < 0) si = 3;
      const name = el(1, "input"), menge = el(2, "input"), stat = el(si, "select"), ort = el(si + 1, "input");
      const tagSel = el(0, "select");
      const tagText = tagSel ? null : wahlText(tds[0]);
      const statText = stat ? null : wahlText(tds[si]);
      return {
        tagWert: tagSel ? (tagSel.value || null) : (tagText != null && tage.indexOf(tagText) >= 0 ? String(tage.indexOf(tagText)) : null),
        datum: n((el(0, ".fns") || {}).innerText),
        name: name ? name.value : "", menge: menge ? menge.value : "",
        status: stat ? stat.value : (statText && !/:/.test(statText) ? statText : ""), standort: ort ? ort.value : "",
        loeschbar: !!tr.querySelector("button.edp-del"),
      };
    });
    return { index: i, titel: n((s.querySelector(".sec-t") || {}).innerText),
      sub: n((s.querySelector(".sec-sub") || {}).innerText),
      zeilen, hinzufuegen: !!s.querySelector("button.btn-addp") };
  });
}, MAT_TAGE);

/** Ajoute une ligne vide au bloc `bi` et attend qu elle PARAISSE. On mesure
 *  le nombre de lignes, jamais le clic. */
async function positionAnlegen(page, bi) {
  const vorher = (await bloeckeLesen(page))[bi];
  if (!vorher) return { ok: false, grund: `le bloc n° ${bi} n est pas rendu dans l onglet Woche` };
  const geklickt = await page.evaluate((i) => {
    const s = [...document.querySelectorAll("section.sec")][i];
    const b = s ? s.querySelector("button.btn-addp") : null;
    if (!b || b.disabled || !b.getClientRects().length) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
  }, bi);
  if (!geklickt) return { ok: false, grund: "le bouton « + Material » n est pas offert par ce bloc" };
  for (let i = 0; i < 24; i++) {
    await warten(400);
    const nach = (await bloeckeLesen(page))[bi];
    if (nach && nach.zeilen.length > vorher.zeilen.length) return { ok: true, zeile: nach.zeilen.length - 1 };
  }
  return { ok: false, grund: "aucune ligne neuve dans la table apres « + Material »" };
}

/** Ecrit un champ d une position. Les champs de texte sont des
 *  `StabilesFeld` : ils n ecrivent au magasin qu apres l evenement `input`,
 *  et rendent la verite du magasin au blur (S01, 05.09). */
async function positionSetzen(page, bi, zi, feld, wert) {
  if (!["tag", "name", "menge", "status", "standort"].includes(feld)) return { ok: false, grund: `champ inconnu « ${feld} »` };
  // Audit lot 1 : la cellule par ce qu elle porte (voir bloeckeLesen) ; une
  // liste de la maison se pose par waehlen() : le Tag par son RANG, le Status
  // (valeur absente du DOM) est refuse avec son motif.
  const lage = await page.evaluate(({ bi, zi, feld }) => {
    const s = [...document.querySelectorAll("section.sec")][bi];
    const tr = s ? [...s.querySelectorAll("table.tbl tbody tr")][zi] : null;
    if (!tr) return { ok: false, grund: "la ligne n est plus rendue" };
    const tds = [...tr.querySelectorAll("td")];
    let si = tds.findIndex((td) => td.querySelector('[data-anker="mat.position-status"]'));
    if (si < 0) si = tds.findIndex((td, k) => k > 0 && td.querySelector("select"));
    if (si < 0) si = 3;
    const spalte = { tag: 0, name: 1, menge: 2, status: si, standort: si + 1 }[feld];
    const td = tds[spalte];
    document.querySelectorAll("[data-be-ziel=\"mat-zelle\"]").forEach((x) => x.removeAttribute("data-be-ziel"));
    if (td && td.querySelector(".jw-knopf") && !td.querySelector("select")) {
      td.setAttribute("data-be-ziel", "mat-zelle");
      return { ok: true, hauswahl: true, spalte };
    }
    return { ok: true, spalte };
  }, { bi, zi, feld });
  if (!lage.ok) return lage;
  if (lage.hauswahl) {
    if (feld === "status") {
      // Rang 0 = « Automatisch: … » (la valeur vide), puis MAT_STATUS sans le
      // vide, dans l ordre de src/lib/woche.js l.236 (libelles traduits).
      const rangS = wert === "" ? 0 : MAT_STATUS_VOLL.indexOf(String(wert)) + 1;
      if (rangS < 0 || (wert !== "" && rangS === 0)) return { ok: false, grund: `le Status « ${wert} » n est pas dans MAT_STATUS` };
      const w = await waehlen(page, null, { innerhalb: "[data-be-ziel=\"mat-zelle\"]", index: 0 }, rangS, { marke: "mat-status" });
      await warten(450);
      return w.ok ? { ok: true, text: w.text } : { ok: false, grund: w.grund };
    }
    if (feld !== "tag") return { ok: false, grund: `le champ « ${feld} » est une liste de la maison dont la valeur n est pas lisible : ce lot ne le pose pas` };
    const rang = Number(wert);
    if (!(rang >= 0 && rang < MAT_TAGE.length)) return { ok: false, grund: `le Tag « ${wert} » n est pas un rang de DAYS_S` };
    const w = await waehlen(page, null, { innerhalb: "[data-be-ziel=\"mat-zelle\"]", index: 0 }, rang, { marke: "mat-tag" });
    await warten(450);
    return w.ok ? { ok: true, text: w.text } : { ok: false, grund: w.grund };
  }
  const spalte = lage.spalte;
  const r = await page.evaluate(({ bi, zi, spalte, wert }) => {
    const s = [...document.querySelectorAll("section.sec")][bi];
    const tr = s ? [...s.querySelectorAll("table.tbl tbody tr")][zi] : null;
    const td = tr ? [...tr.querySelectorAll("td")][spalte] : null;
    const el = td ? td.querySelector("input, select") : null;
    if (!el) return { ok: false, grund: "le champ n est pas dans la cellule" };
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
    if (el.tagName === "SELECT") {
      const opt = [...el.options].find((x) => x.value === String(wert));
      if (!opt) return { ok: false, grund: `la valeur « ${wert} » n est pas offerte par le selecteur`,
        offen: [...el.options].map((x) => x.value).slice(0, 40) };
      Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(el, opt.value);
      el.dispatchEvent(new Event("change", { bubbles: true }));
      return { ok: true };
    }
    el.focus();
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, String(wert));
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    if (el.blur) el.blur();
    el.dispatchEvent(new FocusEvent("blur", { bubbles: false }));
    return { ok: true };
  }, { bi, zi, spalte, wert });
  await warten(450);
  return r;
}

/** Ce que la boite de suppression ECRIT pour la ligne `zeile`, telle que
 *  App.jsx l.10235-10240 la compose : « <nom ou remplacant> · <menge> ». Rend
 *  null quand le texte lu DESIGNE bien notre ligne, sinon le motif du refus.
 *  `alleNamen` = tous les noms d article presents dans le plan affiche : un
 *  texte qui commence par l un d eux alors que NOTRE ligne n a pas de nom
 *  designe la ligne de quelqu un d autre. */
function loeschTextPasst(zeile, text, alleNamen) {
  const teile = String(text || "").split("·").map((s) => s.trim()).filter(Boolean);
  const name = String((zeile && zeile.name) || "").trim();
  const menge = String((zeile && zeile.menge) || "").trim();
  if (!teile.length) return "la boite de suppression ne NOMME rien";
  if (name) {
    if (teile[0] !== name) return `la boite nomme « ${teile[0]} » et non « ${name} »`;
  } else if (alleNamen.includes(teile[0])) {
    return `la boite nomme l article « ${teile[0]} » alors que notre ligne n a pas de nom`;
  }
  if (menge && !teile.some((s) => s.split(/\s+/)[0] === menge)) {
    return `la boite ne redit pas la quantite « ${menge} » de notre ligne : « ${text} »`;
  }
  return null;
}

/** Le « × » d une position OUVRE une question qui nomme l article et la
 *  quantite. C est la DERNIERE porte avant une suppression : on la LIT, et on
 *  ne repond « oui » que si elle nomme bien la ligne que l on croit viser.
 *  Sinon on annule et on rend le motif — jamais un clic les yeux fermes. */
async function positionLoeschen(page, bi, zi, erwartet = null) {
  const geklickt = await page.evaluate(({ bi, zi }) => {
    const s = [...document.querySelectorAll("section.sec")][bi];
    const tr = s ? [...s.querySelectorAll("table.tbl tbody tr")][zi] : null;
    const b = tr ? tr.querySelector("button.edp-del") : null;
    if (!b || b.disabled) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
  }, { bi, zi });
  if (!geklickt) return { ok: false, grund: "le « × » de la position n est pas cliquable" };
  const gelesen = await modalAbwarten(page, 12);
  if (!gelesen) return { ok: false, grund: "le « × » de la position n a ouvert aucune boite de confirmation" };
  if (erwartet) {
    const falsch = loeschTextPasst(erwartet.zeile, gelesen.text, erwartet.alleNamen || []);
    if (falsch) {
      await modalAbbrechen(page);
      await warten(500);
      return { ok: false, fremd: true, frage: gelesen,
        grund: `SUPPRESSION REFUSEE — ${falsch} : la recette ne repond pas a une question qui ne designe pas sa propre ligne` };
    }
  }
  const frage = await modalBestaetigen(page, { sekunden: 12 });
  if (!frage.ok) return { ok: false, grund: frage.grund, frage: frage.gelesen };
  await warten(700);
  return { ok: true, frage: frage.gelesen };
}

/** Retire toutes les positions de la semaine affichee qui portent NOTRE
 *  marqueur — dans le Standort, ou dans le nom. On n efface jamais que ce
 *  que ce lot a fabrique, et chaque suppression ne se confirme qu apres avoir
 *  relu que la boite nomme bien CETTE ligne. */
async function eigenePositionenRaeumen(page) {
  let entfernt = 0;
  for (let runde = 0; runde < 12; runde++) {
    const bloecke = await bloeckeLesen(page);
    const alleNamen = [...new Set(bloecke.flatMap((b) => b.zeilen.map((z) => String(z.name || "").trim()))
      .filter(Boolean))];
    let ziel = null;
    for (const b of bloecke) {
      const zi = b.zeilen.findIndex((z) => String(z.standort || "").startsWith(MARKE)
        || String(z.name || "").startsWith(MARKE));
      if (zi >= 0) { ziel = { bi: b.index, zi, zeile: b.zeilen[zi] }; break; }
    }
    if (!ziel) break;
    const fremde = alleNamen.filter((n) => n !== String(ziel.zeile.name || "").trim());
    const weg = await positionLoeschen(page, ziel.bi, ziel.zi, { zeile: ziel.zeile, alleNamen: fremde });
    if (!weg.ok) return { entfernt, grund: weg.grund, fremd: !!weg.fremd };
    entfernt += 1;
  }
  return { entfernt };
}

/** Retrouve MAINTENANT, dans tous les blocs, la ligne qui porte le Standort
 *  `ort`. C est la seule adresse d une ligne a nous qui survive a une
 *  ecriture : ecrire le NOM d une position change `ersterTag` du bloc et donc
 *  sa PLACE dans la liste triee (App.jsx l.10179-10184). */
async function zeileFinden(page, ort) {
  const bloecke = await bloeckeLesen(page);
  for (const b of bloecke) {
    const zi = b.zeilen.findIndex((z) => String(z.standort || "") === ort);
    if (zi >= 0) return { bi: b.index, zi, zeile: b.zeilen[zi], block: b, bloecke };
  }
  return null;
}

/** Ecrit un champ de NOTRE ligne, en la retrouvant d abord par son Standort.
 *  Aucun couple bi/zi ne se reutilise d un appel a l autre. */
async function feldAnOrt(page, ort, feld, wert) {
  const treffer = await zeileFinden(page, ort);
  if (!treffer) return { ok: false, grund: `notre ligne « ${ort} » ne se retrouve dans aucun bloc du plan` };
  return positionSetzen(page, treffer.bi, treffer.zi, feld, wert);
}

/** Resout le bloc vise A L INSTANT. `wunsch` vaut soit `{ index, titel }`
 *  (un index lu juste avant, verifie par le titre), soit `{ nachOrt }` — le
 *  bloc qui porte deja une ligne a nous, la seule reference qui ne perime
 *  pas. */
async function blockFinden(page, wunsch) {
  const bloecke = await bloeckeLesen(page);
  if (wunsch.nachOrt) {
    const b = bloecke.find((x) => x.zeilen.some((z) => String(z.standort || "") === wunsch.nachOrt));
    if (!b) return { ok: false, grund: `aucun bloc ne porte plus notre ligne « ${wunsch.nachOrt} »` };
    return { ok: true, index: b.index, block: b, bloecke };
  }
  const beiIndex = bloecke[wunsch.index];
  if (beiIndex && beiIndex.titel === wunsch.titel) return { ok: true, index: wunsch.index, block: beiIndex, bloecke };
  const gleich = bloecke.filter((x) => x.titel === wunsch.titel);
  if (gleich.length === 1) return { ok: true, index: gleich[0].index, block: gleich[0], bloecke };
  return { ok: false,
    grund: `le bloc « ${wunsch.titel} » n est plus au rang ${wunsch.index} et ${gleich.length} bloc(s) de la semaine portent ce titre : l ordre des blocs a change sous la recette` };
}

/** Le jour a poser dans la ligne neuve. On NE CALCULE PAS un jour de semaine
 *  a partir d une date : la semaine affichee n est pas forcement celle du
 *  `--tag`, et un jour en Ausfall ou storniert est ecarte par
 *  `materialEngpass` (logic.js l.2579) — la position devient invisible sans
 *  qu un mot le dise. On reprend donc le jour d une ligne DEJA la dans le
 *  meme bloc : le monde l a choisi, il compte. */
function tagAusBlock(block) {
  const vorhanden = ((block && block.zeilen) || [])
    .filter((z) => String(z.name || "").trim() && !String(z.standort || "").startsWith(MARKE))
    .map((z) => z.tagWert).filter((t) => t != null && t !== "");
  return vorhanden.length ? { wert: String(vorhanden[0]), wie: "jour d une ligne du monde du meme bloc" }
    : { wert: null, wie: "aucune ligne du monde dans ce bloc : le jour reste celui que le selecteur propose" };
}

/** Pose une position de plan marquee dans le bloc vise. Rend la ligne posee
 *  et ce que les toasts ont dit (un refus de la porte du plan ne laisse RIEN
 *  dans le champ : il passe par un toast).
 *
 *  L ORDRE DES ECRITURES N EST PAS LIBRE. Le Standort marqueur part EN
 *  PREMIER : il ne nourrit pas `tage`, donc il ne deplace aucun bloc, et une
 *  ligne interrompue apres lui reste reprenable par le menage. Le NOM part en
 *  DERNIER, parce que c est lui qui fait entrer la ligne dans `tage` et qui
 *  peut faire remonter le bloc dans la liste triee. Entre les deux, chaque
 *  champ retrouve sa ligne par son Standort. */
async function probePositionSetzen(page, wunsch, { name, menge, status }) {
  const wo = await blockFinden(page, wunsch);
  if (!wo.ok) return { ok: false, grund: wo.grund };
  await toastsHolen(page); // la boite des messages part vide : un « err » d avant ne condamne pas cette pose
  const ort = neuerProbeOrt();
  const angelegt = await positionAnlegen(page, wo.index);
  if (!angelegt.ok) return { ok: false, grund: angelegt.grund };
  const markiert = await positionSetzen(page, wo.index, angelegt.zeile, "standort", ort);
  if (!markiert.ok) return { ok: false, ort, grund: `standort : ${markiert.grund}` };
  const wieder = await zeileFinden(page, ort);
  if (!wieder) {
    return { ok: false, ort,
      grund: `le Standort marqueur « ${ort} » ne se relit dans aucune ligne : la position posee n est pas reprenable par le menage, on n ecrit rien de plus` };
  }
  // `name: null` veut dire « un article que le Lager CONNAIT ». La liste est
  // a l ecran : le `datalist` de la table porte l inventaire (App.jsx
  // l.10240). Il n existe QUE lorsque le bloc a deja une ligne, d ou la
  // lecture APRES « + Material », jamais avant.
  if (name == null) {
    const stamm = await stammNamen(page);
    if (!stamm.length) {
      return { ok: false, ort,
        grund: "le `datalist` des articles du Lager est vide : aucun nom d article connu a poser dans la position" };
    }
    name = stamm[0];
  }
  const tag = tagAusBlock(wo.block);
  if (tag.wert != null) {
    const r = await feldAnOrt(page, ort, "tag", tag.wert);
    if (!r.ok) return { ok: false, ort, grund: `tag : ${r.grund}`, offen: r.offen };
  }
  const mengeGesetzt = await feldAnOrt(page, ort, "menge", String(menge));
  if (!mengeGesetzt.ok) return { ok: false, ort, grund: `menge : ${mengeGesetzt.grund}` };
  if (status) {
    const r = await feldAnOrt(page, ort, "status", status);
    if (!r.ok) return { ok: false, ort, grund: `status : ${r.grund}`, offen: r.offen };
  }
  // LE NOM EN DERNIER : c est l ecriture qui peut redistribuer les blocs.
  const nameGesetzt = await feldAnOrt(page, ort, "name", name);
  if (!nameGesetzt.ok) return { ok: false, ort, grund: `name : ${nameGesetzt.grund}` };
  const schreib = await schreibungenAbwarten(page, 45);
  const toasts = await toastsHolen(page);
  const abgelehnt = toasts.filter((t) => t.typ === "err");
  const treffer = await zeileFinden(page, ort);
  return { ok: !abgelehnt.length && !!treffer, ort, tag, name,
    zeile: treffer ? treffer.zi : null, blockTitel: treffer ? treffer.block.titel : null,
    gelesen: treffer ? treffer.zeile : null, schreibungen: schreib, toasts,
    grund: abgelehnt.length ? `la porte du plan a refuse la position : ${abgelehnt.map((t) => t.text).join(" · ")}`
      : (!treffer ? `la position posee ne se relit plus par son Standort « ${ort} »` : "") };
}

/** Les noms d articles que le Lager connait, tels que la table du plan les
 *  offre dans son `datalist`. */
const stammNamen = (page) => page.evaluate(() => [...new Set(
  [...document.querySelectorAll("datalist[id^=material-stammdaten-] option")]
    .map((o) => o.value).filter(Boolean))]);

/** L alerte Engpass de l onglet Woche (App.jsx l.10195-10197).
 *
 *  LA CARTE SE LIT PAR SA STRUCTURE, JAMAIS PAR SES MOTS. Son `span` est
 *  toujours « 🚧 <Baustelle> · <mot> N · <mot> M · <mot> K » pour un article
 *  du Lager, et « 🚧 <Baustelle> · <mot> N · <phrase sans chiffre> » pour un
 *  article inconnu. Les mots sont traduits, l ORDRE ne l est pas : on lit
 *  donc la place des segments et le dernier nombre de chacun. */
const engpassLesen = (page) => page.evaluate(() => {
  const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  const s = document.querySelector("section.mat-engpass");
  if (!s) return null;
  const zahlAm = (t) => {
    const letzte = String(t || "").trim().split(/\s+/).pop();
    const v = Number(String(letzte).replace(",", "."));
    return Number.isFinite(v) ? v : null;
  };
  return {
    kopf: n(s.querySelector(".mat-engpass-h b")),
    unter: n(s.querySelector(".mat-engpass-h small")),
    karten: [...s.querySelectorAll(".mat-engpass-card")].map((c) => {
      const text = n(c.querySelector("span"));
      const teile = text.split("·").map((x) => x.trim()).filter(Boolean);
      return {
        name: n(c.querySelector("b")), text, ganz: n(c), teile,
        baustelle: (teile[0] || "").replace(/^🚧\s*/, ""),
        geplant: zahlAm(teile[1]),
        // un article DU Lager : deux segments chiffres de plus (verfügbar, fehlt).
        imBestand: teile.length >= 4 && zahlAm(teile[2]) !== null && zahlAm(teile[3]) !== null,
        // un article INCONNU du Lager : la suite ne porte aucun chiffre.
        ohneZahlen: teile.length >= 3 && teile.slice(2).every((x) => !/\d/.test(x)),
      };
    }),
  };
});

// ------------------------------------------------------------
//  LA BOITE DE LA MAISON (Bestaetigen.jsx). Un geste arrete sur une
//  question ne rend ni erreur ni compte : on lit la boite, on repond, et on
//  attend qu elle DISPARAISSE.
// ------------------------------------------------------------
const modalLesen = (page) => page.evaluate(() => {
  const bg = document.querySelector(".modal-bg");
  const box = bg && bg.querySelector(".modal.frage-box");
  if (!box) return null;
  const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  const wort = box.querySelector("input.frage-voll[autocapitalize=characters]");
  const prim = box.querySelector(".m-actions button.btn-prim");
  return {
    titel: n(box.querySelector(".modal-h b")),
    text: n(box.querySelector(".frage-t")),
    details: n(box.querySelector(".frage-det")),
    wortVerlangt: wort ? (wort.placeholder || "") : null,
    freitext: !!box.querySelector(".frage-blk input.frage-voll:not([autocapitalize=characters]), .frage-blk textarea.frage-voll"),
    okLabel: n(prim), okGesperrt: !!(prim && prim.disabled),
    okTitel: prim ? (prim.getAttribute("title") || "") : "",
  };
});

async function modalAbwarten(page, sekunden = 10) {
  const fin = Date.now() + sekunden * 1000;
  for (;;) {
    const m = await modalLesen(page);
    if (m) return m;
    if (Date.now() > fin) return null;
    await warten(300);
  }
}

/** Repond OUI : le mot exige se relit dans le placeholder (jamais ecrit en
 *  dur, `tt` le traduit), le motif se tape, puis on attend la FERMETURE. */
async function modalBestaetigen(page, { freitext = null, sekunden = 10 } = {}) {
  const gelesen = await modalAbwarten(page, sekunden);
  if (!gelesen) return { ok: false, grund: "aucune boite de confirmation ne s est ouverte" };
  if (gelesen.wortVerlangt) {
    await page.evaluate((wort) => {
      const el = document.querySelector(".modal-bg input.frage-voll[autocapitalize=characters]");
      if (!el) return;
      el.focus();
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, String(wort));
      el.dispatchEvent(new Event("input", { bubbles: true }));
    }, gelesen.wortVerlangt);
    await warten(350);
  }
  if (gelesen.freitext) {
    await page.evaluate((txt) => {
      const wort = document.querySelector(".modal-bg input.frage-voll[autocapitalize=characters]");
      const el = [...document.querySelectorAll(".modal-bg input.frage-voll, .modal-bg textarea.frage-voll")]
        .filter((e) => e !== wort)[0];
      if (!el) return;
      const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      el.focus();
      Object.getOwnPropertyDescriptor(proto, "value").set.call(el, String(txt));
      el.dispatchEvent(new Event("input", { bubbles: true }));
    }, freitext || `${MARKE} Prüflauf`);
    await warten(350);
  }
  const nachSaisie = await modalLesen(page);
  if (nachSaisie && nachSaisie.okGesperrt) {
    return { ok: false, gelesen,
      grund: `le bouton « ${nachSaisie.okLabel} » reste ferme apres la saisie exigee : ${nachSaisie.okTitel || "sans motif"}` };
  }
  const geklickt = await page.evaluate(() => {
    const b = document.querySelector(".modal-bg .m-actions button.btn-prim");
    if (!b || b.disabled) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
  });
  if (!geklickt) return { ok: false, grund: "le bouton primaire de la boite n est pas cliquable", gelesen };
  for (let i = 0; i < 60; i++) {
    const nochDa = await page.evaluate(() => !!document.querySelector(".modal-bg .modal.frage-box"));
    if (!nochDa) return { ok: true, gelesen };
    await warten(500);
  }
  return { ok: false, grund: "la boite ne se referme pas apres le clic (30 s)", gelesen };
}

const modalAbbrechen = (page) => page.evaluate(() => {
  const b = document.querySelector(".modal-bg .m-actions button.btn-ghost")
    || document.querySelector(".modal-bg .m-x");
  if (!b) return false;
  b.click(); return true;
});

// ------------------------------------------------------------
//  L ONGLET « LAGE & ANALYSE » (MaterialLage.jsx)
//
//  Les DEUX DERNIERES tuiles de BESTANDSLAGE sont toujours les valeurs
//  DERIVEES (`frei`, `gebunden`, l.105-108) ; celles d avant sont les etats
//  reels non nuls, dans l ordre de MAT_LAGE. On ne lit donc JAMAIS un
//  libelle traduit pour savoir laquelle est laquelle : on lit la PLACE.
// ------------------------------------------------------------
const lageLesen = (page) => page.evaluate(() => {
  const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  const wurzel = document.querySelector(".kf-lt.mat-lage");
  if (!wurzel) return null;
  const secs = [...wurzel.querySelectorAll("section.sec")];
  const mit = (p) => secs.find((s) => n(s.querySelector(".sec-n")) === p) || null;
  const karte = (it) => ({
    klasse: it.className, titel: n(it.querySelector(".kf-item-t")),
    chips: [...it.querySelectorAll(".kf-chip")].map((c) => ({ text: n(c), klasse: c.className })),
    wert: n(it.querySelector("b.tnum")), text: n(it),
    klickbar: it.classList.contains("klickbar"),
  });
  const bestand = mit("📦"), wieder = mit("♻"), kosten = mit("📉");
  const gruppen = [];
  if (kosten) {
    const b = kosten.querySelector(".sec-b");
    let cur = null;
    for (const el of [...(b ? b.children : [])]) {
      if (el.classList.contains("lbl")) { cur = { lbl: n(el), karten: [] }; gruppen.push(cur); }
      else if (el.classList.contains("kf-liste") && cur) cur.karten = [...el.children].map(karte);
    }
  }
  // LES QUATRE GROUPES SONT CONDITIONNELS (MaterialLage.jsx l.149-216) : aucun
  // n a de rang fixe. On les reconnait donc a la FORME de leurs cartes, qui
  // est ecrite dans le JSX et ne depend d aucune langue :
  //   Verluste    .kf-item.rot.klickbar      (titre = une Baustelle)
  //   Immobil     .kf-item.orange.klickbar   (titre = « N× Article »)
  //   Knapp       .kf-item.rot, non cliquable
  //   Überbestand .kf-item nu, non cliquable
  for (const gr of gruppen) {
    const alle = (f) => gr.karten.length > 0 && gr.karten.every(f);
    gr.art = alle((x) => /\brot\b/.test(x.klasse) && x.klickbar) ? "verluste"
      : alle((x) => /\borange\b/.test(x.klasse) && x.klickbar) ? "immobil"
        : alle((x) => /\brot\b/.test(x.klasse) && !x.klickbar) ? "knapp"
          : alle((x) => !x.klickbar) ? "ueberbestand" : "unbekannt";
  }
  const suchfeld = wieder ? wieder.querySelector("input.inp.search") : null;
  return {
    bestandslage: !bestand ? null : {
      titel: n(bestand.querySelector(".sec-t")),
      kopf: n(bestand.querySelector(".sec-act")),
      kacheln: [...bestand.querySelectorAll(".kf-zahl")].map((k) => ({
        zahl: Number(String(n(k.querySelector("b"))).replace(",", ".")),
        roh: n(k.querySelector("b")),
        farbe: ((k.querySelector("b") || {}).className || "").replace("tnum", "").trim(),
        wort: n(k.querySelector("span")),
      })),
    },
    wieder: !wieder ? null : {
      titel: n(wieder.querySelector(".sec-t")),
      suchfeld: !!suchfeld, suchwert: suchfeld ? suchfeld.value : null,
      quellen: [...wieder.querySelectorAll(".kf-liste .kf-item")].map(karte),
      leerText: n([...wieder.querySelectorAll(".kf-liste > .hint")][0]),
      hinweis: n([...wieder.querySelectorAll(".sec-b > .hint")][0]),
    },
    kosten: !kosten ? null : {
      titel: n(kosten.querySelector(".sec-t")),
      kopf: n(kosten.querySelector(".sec-act")),
      gruppen,
      hinweis: n([...kosten.querySelectorAll(".sec-b > .hint")][0]),
    },
  };
});

/** Les tuiles d ETAT : tout sauf les deux dernieres, qui sont derivees. */
const zustandsKacheln = (l) => (l && l.bestandslage ? l.bestandslage.kacheln.slice(0, -2) : []);
const abgeleitet = (l) => {
  const k = (l && l.bestandslage && l.bestandslage.kacheln) || [];
  return { frei: k.length >= 2 ? k[k.length - 2] : null, gebunden: k.length >= 1 ? k[k.length - 1] : null };
};
const summeKacheln = (l) => zustandsKacheln(l).reduce((s, k) => s + (Number.isFinite(k.zahl) ? k.zahl : 0), 0);

/** Une carte de la section ♻ s intitule « N× <Article> » (MaterialLage.jsx
 *  l.134-137) : une carte PAR source, jamais un total. On lit le nombre par
 *  la STRUCTURE — chercher « 3 » dans le titre attraperait « 13× », « 23× »,
 *  « 30× », et raterait « 12× » ou « 5× » d une app qui compte juste. */
function quelleZerlegen(titel) {
  const m = /^\s*(\d+(?:[.,]\d+)?)\s*×\s*(.+?)\s*$/.exec(String(titel || ""));
  if (!m) return null;
  return { nutzbar: Number(m[1].replace(",", ".")), name: m[2] };
}
const quellenVon = (l, artikel) => ((l && l.wieder && l.wieder.quellen) || [])
  .map((q) => ({ ...q, zerlegt: quelleZerlegen(q.titel) }))
  .filter((q) => q.zerlegt && q.zerlegt.name === artikel);
const quellenSumme = (l, artikel) => quellenVon(l, artikel)
  .reduce((s, q) => s + q.zerlegt.nutzbar, 0);

/** Pose le texte du champ « Artikel suchen » de la section ♻. */
async function sucheSetzen(page, wert) {
  return page.evaluate((w) => {
    const sec = [...document.querySelectorAll(".kf-lt.mat-lage section.sec")]
      .find((s) => ((s.querySelector(".sec-n") || {}).innerText || "").trim() === "♻");
    const el = sec ? sec.querySelector("input.inp.search") : null;
    if (!el) return false;
    el.scrollIntoView({ block: "center", behavior: "instant" });
    el.focus();
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, String(w));
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, wert);
}

/** Clique la carte `ki` du groupe `gi` de la section 📉 (Verluste, Immobil). */
async function kostenKarteOeffnen(page, gi, ki) {
  return page.evaluate(({ gi, ki }) => {
    const sec = [...document.querySelectorAll(".kf-lt.mat-lage section.sec")]
      .find((s) => ((s.querySelector(".sec-n") || {}).innerText || "").trim() === "📉");
    const b = sec ? sec.querySelector(".sec-b") : null;
    if (!b) return false;
    const listen = [];
    let cur = null;
    for (const el of [...b.children]) {
      if (el.classList.contains("lbl")) { cur = []; listen.push(cur); }
      else if (el.classList.contains("kf-liste") && cur) cur.push(...el.children);
    }
    const el = (listen[gi] || [])[ki];
    if (!el) return false;
    el.scrollIntoView({ block: "center", behavior: "instant" }); el.click(); return true;
  }, { gi, ki });
}

// ------------------------------------------------------------
//  L ECRAN « MATERIAL-QR » (MatVerfolgungStandalone) ET SES SIX ONGLETS
// ------------------------------------------------------------
// 24.09.2026 — 240 s PAR ELEMENT. Tour 5, semoir material-uebergabe-saat
// (premiere page du profil material apres la bascule Bc8aVToH) : `zumQr` a
// VU ses six onglets, puis `qrReiter`, l instant d apres, n en lisait aucun —
// « la barre d onglets de Material-QR n est pas rendue ». La page venait
// d etre renaviguee par l activation du service worker (voir `swRuhe`,
// _a9-navi.mjs) et l app revenait sur son ecran d accueil. Au tour 6 (service
// worker pose), le meme semoir rend PASS. La barre s attend donc 240 s, une
// lecture qui meurt dans une navigation vaut « barre absente » (pas une
// exception), et une barre DISPARUE (`leer`) fait refaire le chemin une fois.
const QR_SEK = 240;
async function zumQr(page, o) {
  const nav = await naviZu(page, o, "PLANUNG", "Material-QR", { vue: "matverfolgung" });
  const da = await abwarten(page, () => {
    const w = document.querySelector(".mat-verf");
    const btns = w ? [...w.querySelectorAll(".plan-toolbar .seg2 button")] : [];
    return btns.length >= 6 ? { da: true } : null;
  }, null, QR_SEK);
  if (!da) {
    return { ok: false, grund: `ecran Material-QR non atteint : ${(nav && nav.grund)
      || `aucune barre de six onglets \`.mat-verf .plan-toolbar .seg2\` apres ${QR_SEK} s`}` };
  }
  await toastsHorchen(page);
  return { ok: true, nav: !!nav.ok, aktiv: nav.aktiv };
}

const qrReiterLesen = (page) => page.evaluate(() => {
  const w = document.querySelector(".mat-verf");
  const btns = w ? [...w.querySelectorAll(".plan-toolbar .seg2 button")] : [];
  return { anzahl: btns.length, gewaehlt: btns.findIndex((b) => b.classList.contains("on")),
    beschriftungen: btns.map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()) };
}).catch((e) => ({ anzahl: 0, gewaehlt: -1, beschriftungen: [], fehler: String((e && e.message) || e).slice(0, 120) }));

async function qrReiter(page, idx) {
  const vorher = await qrReiterLesen(page);
  if (!vorher.anzahl) return { ok: false, leer: true, grund: `la barre d onglets de Material-QR n est pas rendue${vorher.fehler ? ` (lecture : ${vorher.fehler})` : ""}` };
  if (vorher.gewaehlt === idx) return { ok: true, wie: "deja choisi", beschriftung: vorher.beschriftungen[idx] };
  const geklickt = await page.evaluate((i) => {
    const w = document.querySelector(".mat-verf");
    const b = w ? [...w.querySelectorAll(".plan-toolbar .seg2 button")][i] : null;
    if (!b || b.disabled) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
  }, idx);
  if (!geklickt) return { ok: false, grund: `le bouton d onglet n° ${idx} de Material-QR n est pas cliquable` };
  for (let i = 0; i < 30; i++) {
    const m = await qrReiterLesen(page);
    if (m.gewaehlt === idx) return { ok: true, wie: "clic", beschriftung: m.beschriftungen[idx] };
    await warten(400);
  }
  return { ok: false, grund: `l onglet n° ${idx} de Material-QR ne devient pas actif` };
}

/** ------------------------------------------------------------
 *  LES CARTES D ARTICLE DE L ONGLET 📦 ARTIKEL.
 *
 *  ATTENTION AU `<b>` QU ON CROIT LIRE. La carte porte QUATRE zones et TROIS
 *  d entre elles contiennent un `<b>` : le NOM de l article (le premier `b`
 *  du bloc), la ligne « Gruppe: <b>… </b> », et la ligne du stock
 *  « <b>N</b> im Lager · <b>M</b> draußen » (MaterialVerfolgung.jsx
 *  l.1556-1564). Prendre « le premier `.fns` qui contient un `b` » donnerait
 *  le GROUPE et rendrait NaN pour un stock. La ligne du stock est la
 *  DERNIERE dont le premier `b` est un NOMBRE : c est ce qu on lit.
 *  ------------------------------------------------------------ */
const artikelKarten = (page) => page.evaluate(() => {
  const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  const zahl = (s) => { const v = Number(String(s).replace(/\s/g, "").replace(",", ".")); return Number.isFinite(v) ? v : null; };
  return [...document.querySelectorAll(".mat-qr-grid .mat-qr-karte")].map((k, i) => {
    const fns = [...k.querySelectorAll(".fns")];
    const stand = fns.filter((z) => z.querySelector("b") && zahl(n(z.querySelector("b"))) !== null).pop() || null;
    const werte = stand ? [...stand.querySelectorAll("b")].map((b) => zahl(n(b))) : [];
    const kopf = fns.find((z) => /^M-/.test(n(z)));
    return { i, name: n(k.querySelector("b")),
      code: kopf ? n(kopf).split("·")[0].trim() : "",
      imLager: werte[0] === undefined ? null : werte[0],
      draussen: werte[1] === undefined ? 0 : werte[1],
      standText: n(stand),
      chips: [...k.querySelectorAll(".kf-chip")].map(n),
      oeffnen: !!k.querySelector("button.btn-ghost.sm") };
  });
});

/** Le stock d UNE carte, relu apres coup : c est la mesure de l EFFET d une
 *  Ausgabe ou d une Rückgabe sur le Lager. Meme lecture que ci-dessus, et
 *  pour la meme raison : la ligne du stock est la DERNIERE dont le premier
 *  `b` est un nombre. */
const kartenStand = (page, name) => page.evaluate((nm) => {
  const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  const zahl = (s) => { const v = Number(String(s).replace(/\s/g, "").replace(",", ".")); return Number.isFinite(v) ? v : null; };
  const k = [...document.querySelectorAll(".mat-qr-grid .mat-qr-karte")]
    .find((x) => n(x.querySelector("b")) === nm);
  if (!k) return null;
  const stand = [...k.querySelectorAll(".fns")]
    .filter((z) => z.querySelector("b") && zahl(n(z.querySelector("b"))) !== null).pop() || null;
  if (!stand) return null;
  const werte = [...stand.querySelectorAll("b")].map((b) => zahl(n(b)));
  return { imLager: werte[0] === undefined ? null : werte[0],
    draussen: werte[1] === undefined ? 0 : werte[1], text: n(stand) };
}, name);

/** Le stock de la carte, relu JUSQU A CE QU IL BOUGE. La grille est rebatie
 *  depuis le magasin apres chaque filtre : un delai fixe de 800 ms mesure
 *  l ecran D AVANT et fait accuser le stock de n avoir pas bouge. Quand rien
 *  ne bouge en 25 s, on rend quand meme la derniere mesure : c est au verdict
 *  de dire que le fait manque, pas a la sonde. */
async function standAbwarten(page, artikel, vorher, sekunden = 25) {
  const fin = Date.now() + sekunden * 1000;
  let letzte = null;
  for (;;) {
    letzte = await kartenStand(page, artikel);
    if (letzte && (!vorher
      || letzte.imLager !== vorher.imLager || letzte.draussen !== vorher.draussen)) return letzte;
    if (Date.now() > fin) return letzte;
    await warten(500);
  }
}

/** Pose le filtre « Artikel / Code suchen … » de l onglet Artikel. */
async function artikelSuche(page, wert) {
  const ok = await page.evaluate((w) => {
    const el = document.querySelector(".mat-verf .mat-print-toolbar input.inp.search");
    if (!el) return false;
    el.focus();
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, String(w));
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, wert);
  await warten(600);
  return ok;
}

// ------------------------------------------------------------
//  LA FICHE D ACTION D UN ARTICLE (MaterialAktionSheet.jsx)
//
//  Deux boutons d ENTREE vivent dans `.modal-b > .kf-lt-akt` (« ➡ » ouvre
//  l Ausgabe, « ↩ » ouvre le retour) ; le bouton de VALIDATION vit dans
//  `.fp-form .kf-lt-akt`. Les distinguer par leur PARENT est la seule
//  lecture qui ne depende ni de la langue ni de l ordre.
// ------------------------------------------------------------
const sheetLesen = (page) => page.evaluate(() => {
  const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  const sheet = document.querySelector(".modal.mat-aktion-sheet");
  if (!sheet) return null;
  // La fiche porte SES DEUX nombres a deux endroits : le bloc d en-tete
  // (poste de travail) et la ligne compacte (telephone). L un des deux est
  // masque par le CSS, et `innerText` d un element masque rend « » : on lit
  // donc les deux et on garde celui qui a des chiffres.
  const zahl = (s) => { const v = Number(String(s).replace(/\s/g, "").replace(",", ".")); return Number.isFinite(v) ? v : null; };
  const kompakt = sheet.querySelector(".mat-sheet-kompakt");
  const kopfBlock = sheet.querySelector(".mat-sheet-kopf");
  const werteVon = (el) => (el ? [...el.querySelectorAll("b")].map((b) => zahl(n(b))).filter((x) => x !== null) : []);
  const ausKopf = werteVon(kopfBlock), ausKompakt = werteVon(kompakt);
  const zahlen = ausKopf.length >= 2 ? ausKopf : ausKompakt;
  const form = sheet.querySelector(".fp-form");
  const eingang = sheet.querySelector(".modal-b > .kf-lt-akt");
  const knopf = (b) => ({ text: n(b), gesperrt: !!b.disabled, titel: b.getAttribute("title") || "" });
  const basis = {
    kopf: n(sheet.querySelector(".modal-h b")),
    imLager: zahlen[0] ?? null, draussen: zahlen[1] ?? null,
    kompakt: n(kompakt) || n(kopfBlock),
    aufBaustellen: [...sheet.querySelectorAll(".kf-item .drow")].map(n),
    sperrwort: n(sheet.querySelector(".modal-b > .warnrow")),
    eingang: eingang ? [...eingang.querySelectorAll("button")].map(knopf) : [],
    modus: form ? "formular" : null,
  };
  if (!form) return basis;
  const prim = form.querySelector(".kf-lt-akt button.btn-prim");
  const datei = form.querySelector("input[type=file]");
  // Le motif d une serrure REPREND LE LIBELLE DU CHAMP qui manque
  // (MaterialAktionSheet.jsx l.142-154 : « Fehlt: <libelle du champ> »). On
  // releve donc le libelle A L ECRAN et on verifiera que le motif le
  // contient : aucun mot allemand n est ecrit en dur.
  const dateiLabel = datei
    ? ((datei.closest("label.lbl") || {}).innerText || "").replace(/\s+/g, " ").replace(/\*+\s*$/, "").trim()
    : null;
  // Le destinataire n est un `<select>` QUE si la fiche recoit `geplanteAuf`
  // (l.281-296) ; sinon c est un `input list`. Le SEUL select du formulaire a
  // porter des `<optgroup>` est celui-la : c est sa forme qui le nomme, pas
  // son rang, qui glisse d un champ des que la fiche change de forme.
  const mitGruppen = [...form.querySelectorAll("select")].filter((s) => s.querySelector("optgroup"));
  return { ...basis, dateiLabel,
    empfaengerSelects: mitGruppen.length,
    empfaengerFrei: !!form.querySelector("input[list]"),
    selects: [...form.querySelectorAll("select")].map((s) => ({
      wert: s.value,
      optionen: [...s.options].map((o) => o.value),
      gruppen: [...s.querySelectorAll("optgroup")].map((gp) => ({
        label: gp.label, werte: [...gp.querySelectorAll("option")].map((o) => o.value) })),
    })),
    menge: (form.querySelector("input[type=number]") || {}).value ?? null,
    mengePlatzhalter: (form.querySelector("input[type=number]") || {}).placeholder ?? null,
    textfelder: [...form.querySelectorAll("input.inp")].filter((x) => x.type === "text").length,
    datei: !!datei, dateiName: datei && datei.files && datei.files[0] ? datei.files[0].name : null,
    warnungen: [...form.querySelectorAll(".warnrow")].map(n),
    buchen: prim ? knopf(prim) : null,
  };
});

/** Ouvre la fiche de l article `name` depuis l onglet Artikel. */
async function sheetOeffnen(page, name) {
  const gefiltert = await artikelSuche(page, name);
  if (!gefiltert) return { ok: false, grund: "le champ « Artikel / Code suchen … » n est pas rendu dans l onglet Artikel" };
  const geklickt = await abwarten(page, (nm) => {
    const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
    const k = [...document.querySelectorAll(".mat-qr-grid .mat-qr-karte")]
      .find((x) => n(x.querySelector("b")) === nm);
    const b = k ? k.querySelector("button.btn-ghost.sm") : null;
    if (!b || b.disabled) return null;
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return { ok: true };
  }, name, 12);
  if (!geklickt) return { ok: false, grund: `aucune carte « ${name} » avec son bouton d ouverture dans l onglet Artikel apres le filtre` };
  const sheet = await abwarten(page, () => (document.querySelector(".modal.mat-aktion-sheet") ? { ok: true } : null), null, 12);
  if (!sheet) return { ok: false, grund: "la fiche `.modal.mat-aktion-sheet` ne s est pas ouverte apres le clic sur la carte" };
  await warten(400);
  return { ok: true, sheet: await sheetLesen(page) };
}

const sheetSchliessen = (page) => page.evaluate(() => {
  const b = document.querySelector(".modal.mat-aktion-sheet .m-x");
  if (!b) return false;
  b.click(); return true;
});

/** Entre dans un des deux formulaires de la fiche. `pikto` : « ➡ » pour
 *  l Ausgabe, « ↩ » pour le retour. Un bouton FERME n est jamais clique :
 *  son motif est dans son `title`, et c est lui qu on rapporte. */
async function sheetModus(page, pikto) {
  const r = await page.evaluate((p) => {
    const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
    const akt = document.querySelector(".modal.mat-aktion-sheet .modal-b > .kf-lt-akt");
    if (!akt) return { ok: false, grund: "la fiche ne rend pas ses boutons d entree (.modal-b > .kf-lt-akt)" };
    const b = [...akt.querySelectorAll("button")].find((x) => n(x).startsWith(p));
    if (!b) return { ok: false, grund: `aucun bouton « ${p} » parmi ${[...akt.querySelectorAll("button")].map(n).join(" | ")}` };
    if (b.disabled) return { ok: false, grund: `le bouton « ${n(b)} » est ferme : ${b.getAttribute("title") || "sans motif"}` };
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return { ok: true, text: n(b) };
  }, pikto);
  if (!r.ok) return r;
  const form = await abwarten(page, () => (document.querySelector(".modal.mat-aktion-sheet .fp-form") ? { ok: true } : null), null, 10);
  if (!form) return { ok: false, grund: `le formulaire .fp-form ne parait pas apres « ${r.text} »` };
  await warten(400);
  return { ok: true, text: r.text };
}

/** Pose une valeur dans un champ du formulaire de la fiche. `was` :
 *  select par INDEX (0 = Baustelle, 1 = Übergabeart, 2 = Empfänger,
 *  3 = Zustand en mode Ausgabe ; 0 = Baustelle, 1 = Zustand en mode
 *  Rückgabe), `menge`, ou `notiz` (le DERNIER champ texte du formulaire). */
//
//  AUDIT DU 08.10.2026 (lot 1) : Baustelle, Übergabeart et Zustand sont des
//  JosanWahl (MaterialAktionSheet.jsx l.268, 277, 302 ; en Rückgabe l.334 et
//  341) ; seul le destinataire a optgroups reste un <select> natif (l.283).
//  « select » n° 0 et n° 1 visent donc les deux premieres listes de la
//  maison, dans l ordre du JSX. La VALEUR n est plus dans le DOM : la
//  Baustelle se retrouve par son LIBELLE (« <nom> » en Ausgabe, « <nom>
//  (<quantite>) » en Rückgabe, jamais une inclusion qui elirait B01 dans
//  B012), l Übergabeart et le Zustand par leur RANG dans l ordre du JSX.
const SHEET_UEBERGABE = ["direkt", "depot"];
const SHEET_ZUSTAND = ["einsatzbereit", "gebraucht", "beschaedigt", "unvollstaendig", "defekt"];
async function sheetFeld(page, was, wert, idx = 0) {
  if (was === "select") {
    const hauswahl = await page.evaluate(() => {
      const form = document.querySelector(".modal.mat-aktion-sheet .fp-form");
      return !!(form && form.querySelector(".jw-knopf"));
    });
    if (hauswahl && idx <= 1) {
      const W = { innerhalb: ".modal.mat-aktion-sheet .fp-form", index: idx };
      const w = String(wert);
      let rang = SHEET_UEBERGABE.indexOf(w) >= 0 && idx === 1 ? SHEET_UEBERGABE.indexOf(w)
        : SHEET_ZUSTAND.indexOf(w) >= 0 ? SHEET_ZUSTAND.indexOf(w) : -1;
      if (rang < 0) {
        const o = await wahlOptionenLesen(page, W);
        if (!o.ok) return { ok: false, grund: `la liste n° ${idx} de la fiche ne se lit pas : ${o.grund}` };
        rang = o.optionen.findIndex((x) => x.text === w || x.text.startsWith(w + " ("));
        if (rang < 0) return { ok: false, grund: `la valeur « ${w} » n est pas offerte`, offen: o.optionen.map((x) => x.text).slice(0, 30) };
      }
      const r = await waehlen(page, null, W, rang, { marke: `mat-sheet-${idx}` });
      await warten(350);
      return r.ok ? { ok: true, text: r.text } : { ok: false, grund: r.grund };
    }
  }
  const r = await page.evaluate(({ was, wert, idx }) => {
    const form = document.querySelector(".modal.mat-aktion-sheet .fp-form");
    if (!form) return { ok: false, grund: "le formulaire de la fiche n est pas rendu" };
    let el = null;
    if (was === "select") el = [...form.querySelectorAll("select")][idx];
    else if (was === "menge") el = form.querySelector("input[type=number]");
    else if (was === "notiz") el = [...form.querySelectorAll("input.inp")].filter((x) => x.type === "text").pop();
    if (!el) return { ok: false, grund: `le champ « ${was} » (n° ${idx}) n est pas dans le formulaire` };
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
    if (el.tagName === "SELECT") {
      const opt = [...el.options].find((o) => o.value === String(wert));
      if (!opt) return { ok: false, grund: `la valeur « ${wert} » n est pas offerte`,
        offen: [...el.options].map((o) => o.value).slice(0, 30) };
      Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(el, opt.value);
      el.dispatchEvent(new Event("change", { bubbles: true }));
      return { ok: true };
    }
    el.focus();
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, String(wert));
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true };
  }, { was, wert, idx });
  await warten(350);
  return r;
}

/** Le DESTINATAIRE, adresse par sa FORME et non par son rang. `sheetFeld`
 *  visait `selects[2]`, or ce rang est le selecteur d ETAT des que la fiche
 *  rend le destinataire en champ libre : la recette posait un nom de salarie
 *  dans « Zustand » et accusait ensuite l app d avoir perdu le destinataire.
 *  Quand la fiche n offre pas de selecteur, ce n est pas un defaut de l app :
 *  c est une precondition absente, et on le DIT. */
async function empfaengerSetzen(page, wert) {
  const r = await page.evaluate((w) => {
    const form = document.querySelector(".modal.mat-aktion-sheet .fp-form");
    if (!form) return { ok: false, grund: "le formulaire de la fiche n est pas rendu" };
    const mit = [...form.querySelectorAll("select")].filter((s) => s.querySelector("optgroup"));
    if (mit.length !== 1) {
      const frei = form.querySelector("input[list]");
      return { ok: false, blockiert: true,
        grund: frei
          ? "la fiche rend le destinataire en CHAMP LIBRE (`input[list]`) et non en selecteur : aucun Mitarbeiter n est planifie sur cette Baustelle, la remise a un planifie n est pas jouable ici"
          : `le formulaire ne porte pas UN selecteur a optgroups (le destinataire) mais ${mit.length} : la fiche a change de forme` };
    }
    const el = mit[0];
    const opt = [...el.options].find((o) => o.value === String(w));
    if (!opt) {
      return { ok: false, grund: `le destinataire « ${w} » n est pas offert par son selecteur`,
        offen: [...el.options].map((o) => o.value).slice(0, 30) };
    }
    el.scrollIntoView({ block: "center", behavior: "instant" });
    Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(el, opt.value);
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true };
  }, wert);
  await warten(350);
  return r;
}

/** La photo du lieu de depot. Le champ est un `input[type=file]` : on lui
 *  pose un VRAI PNG (prepFile le passe par un canvas, un octet quelconque
 *  ne se decoderait pas), puis l evenement `change` que React ecoute. */
async function fotoSetzen(page) {
  return page.evaluate(() => {
    const el = document.querySelector(".modal.mat-aktion-sheet .fp-form input[type=file]");
    if (!el) return { ok: false, grund: "aucun champ « Foto des Ablageorts » dans le formulaire" };
    const b64 = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
    const bin = atob(b64);
    const arr = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    try {
      const f = new File([arr], "be-mat2-ablageort.png", { type: "image/png" });
      const dt = new DataTransfer();
      dt.items.add(f);
      el.files = dt.files;
      el.dispatchEvent(new Event("change", { bubbles: true }));
      return { ok: !!(el.files && el.files[0]), name: el.files && el.files[0] ? el.files[0].name : null };
    } catch (e) {
      return { ok: false, grund: `le champ de fichier refuse la piece : ${String((e && e.message) || e).slice(0, 120)}` };
    }
  });
}

/** Le bouton « ✓ … » du formulaire. Rend son MOTIF quand il est ferme :
 *  c est la serrure du S41, et elle porte ses six causes dans son `title`. */
async function sheetBuchen(page) {
  const r = await page.evaluate(() => {
    const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
    const b = document.querySelector(".modal.mat-aktion-sheet .fp-form .kf-lt-akt button.btn-prim");
    if (!b) return { ok: false, grund: "le bouton de validation du formulaire n est pas rendu" };
    if (b.disabled) return { ok: false, gesperrt: true, text: n(b),
      grund: `le bouton « ${n(b)} » est ferme : ${b.getAttribute("title") || "SANS MOTIF"}` };
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return { ok: true, text: n(b) };
  });
  if (!r.ok) return r;
  // La fiche SE FERME quand la porte a ecrit (Wortlaut 23.07). Si elle
  // reste ouverte, c est un refus : il est dans un toast.
  for (let i = 0; i < 50; i++) {
    const offen = await page.evaluate(() => !!document.querySelector(".modal.mat-aktion-sheet"));
    if (!offen) {
      const schreib = await schreibungenAbwarten(page, 45);
      return { ok: true, text: r.text, schreibungen: schreib, toasts: await toastsHolen(page) };
    }
    await warten(400);
  }
  const toasts = await toastsHolen(page);
  return { ok: false, text: r.text, toasts,
    grund: `la fiche ne s est pas refermee 20 s apres « ${r.text} » : ${
      toasts.length ? toasts.map((t) => `${t.typ}:${t.text}`).join(" · ") : "aucun toast, aucune ecriture"}` };
}

// ------------------------------------------------------------
//  LE JOURNAL (onglet 🕓). Une ligne storniert porte la CLASSE `storniert`
//  sur son `tr` ET une pastille `.wchip.mv-storno` dont le `title` porte le
//  motif tape. Un statut se lit la, jamais dans le bouton qui le propose.
// ------------------------------------------------------------
const journalLesen = (page) => page.evaluate(() => {
  const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  const t = document.querySelector("table.tbl.mv-journal");
  if (!t) return null;
  const chip = (c) => ({ text: n(c), klasse: c.className, titel: c.getAttribute("title") || "" });
  return [...t.querySelectorAll("tbody tr")].map((tr, i) => {
    const tds = [...tr.querySelectorAll("td")];
    const q = (k, sel) => (tds[k] ? [...tds[k].querySelectorAll(sel)] : []);
    return {
      i, klasse: tr.className || "",
      storniert: /(^|\s)storniert(\s|$)/.test(tr.className || ""),
      fehlgeschlagen: /fehlgeschlagen/.test(tr.className || ""),
      wann: n(tds[0]), aktion: n(tds[1]), marken: q(1, ".wchip").map(chip),
      material: n(tds[2]), menge: n(tds[3]), baustelle: n(tds[4]), empfaenger: n(tds[5]),
      // 24.09.2026 (tour 5, material-storno-aufheben FAIL) — LA PASTILLE DE LA
      // LEVEE N EST PAS DANS `.mv-doku-chips`. MaterialVerfolgung.jsx rend
      // `.mv-doku-chips` (l.1238-1253 : Transfer, Storno-/Fehlschlag-Rückbuchung,
      // Teilannahme, Annahme abgelehnt) PUIS, hors de ce bloc, les trois
      // pastilles de correction « ✎ Menge korrigiert », « ✎ Annahme korrigiert »
      // et « ↺ Storno aufgehoben » (l.1262-1271), soeurs de `.mv-doku-chips`
      // dans `.mv-doku`. Le tour 5 a leve le Storno pour de bon (contre-ecritures
      // 4 → 3, position revenue « 2 draußen », la ligne relue « ↺ STORNO
      // AUFGEHOBEN » dans son texte) et le verdict cherchait la pastille dans le
      // mauvais tiroir. Toutes les `.wchip` de la cellule Documentation, donc.
      doku: n(tds[6]), chips: q(6, ".wchip").map(chip),
      knoepfe: q(7, "button").map((b) => ({ text: n(b), gesperrt: !!b.disabled })),
    };
  });
});

/** Relit le Journal en boucle jusqu a ce que `filtre` y trouve une ligne.
 *  Doctrine B : une ecriture peut mettre quelques secondes a se relire. */
async function journalAbwarten(page, filtre, sekunden = 20) {
  const depart = Date.now();
  for (;;) {
    const zeilen = await journalLesen(page);
    const treffer = (zeilen || []).filter(filtre);
    if (treffer.length || Date.now() - depart > sekunden * 1000) {
      return { zeilen, treffer, gewartet_s: Math.round((Date.now() - depart) / 100) / 10 };
    }
    await warten(1000);
  }
}

/** Clique, dans la derniere cellule de la ligne `i`, le bouton dont le
 *  texte commence par `pikto`. « ↩ » = Storno d UNE ecriture, « ↺ » = lever
 *  (Storno ou Fehlschlag, jamais les deux sur la meme ligne).
 *
 *  UN RANG N EST PAS UNE ADRESSE. Le Journal est rebati depuis `bewegungen`
 *  a chaque rendu et nos propres ecritures s y inserent : entre la lecture
 *  qui a choisi `i` et le clic, la ligne n° `i` peut etre celle de quelqu un
 *  d autre — et « ↩ » comme « ↺ » sont offerts a TOUTE ligne du monde. La
 *  marque attendue est donc VERIFIEE DANS LE MEME `evaluate` que le clic :
 *  la colonne Documentation (tds[6], MaterialVerfolgung.jsx l.1225) doit
 *  porter NOTRE Notiz, sinon on ne clique pas. */
async function journalKnopf(page, i, pikto, marke, sig = null) {
  if (!marke) return { ok: false, grund: "journalKnopf appele sans la marque a verifier : un geste du Journal ne se joue jamais au rang seul" };
  return page.evaluate(({ i, pikto, marke, sig }) => {
    const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
    const t = document.querySelector("table.tbl.mv-journal");
    // 24.09.2026 — AVEC `sig`, LA LIGNE SE RETROUVE PAR SON CONTENU (quand,
    // quantite, Baustelle, Empfänger, Documentation), et il en faut EXACTEMENT
    // une : le rang `i` lu avant le clic peut designer, apres un nouveau rendu,
    // une AUTRE ligne portant la meme Notiz (voir material-storno-position).
    let tr = null;
    if (sig && t) {
      const treffer = [...t.querySelectorAll("tbody tr")].filter((x) => {
        const c = [...x.querySelectorAll("td")];
        return n(c[0]) === sig.wann && n(c[3]) === sig.menge && n(c[4]) === sig.baustelle
          && n(c[5]) === sig.empfaenger && n(c[6]) === sig.doku;
      });
      if (treffer.length !== 1) {
        return { ok: false, grund: `la ligne visee (« ${sig.wann} » · ${sig.menge} · ${sig.baustelle}) a ${treffer.length} correspondance(s) au Journal : on n en frappe aucune` };
      }
      tr = treffer[0];
    } else tr = t ? [...t.querySelectorAll("tbody tr")][i] : null;
    const tds = tr ? [...tr.querySelectorAll("td")] : [];
    const td = tds.length ? tds[tds.length - 1] : null;
    if (!td) return { ok: false, grund: `la ligne n° ${i} du Journal n a pas de cellule d actions` };
    const doku = n(tds[6]);
    if (!doku.includes(marke)) {
      return { ok: false, fremd: true,
        grund: `GESTE REFUSE — la ligne n° ${i} du Journal ne porte pas notre marque « ${marke} » dans sa Documentation (« ${doku || "vide"} ») : le Journal a bouge sous la recette, et « ${pikto} » aurait frappe une ecriture du monde` };
    }
    const alle = [...td.querySelectorAll("button")];
    const b = alle.find((x) => n(x).startsWith(pikto));
    if (!b) return { ok: false, grund: `aucun bouton « ${pikto}… » sur cette ligne ; elle offre : ${alle.map(n).join(" | ") || "rien"}` };
    if (b.disabled) return { ok: false, grund: `le bouton « ${n(b)} » est ferme : ${b.getAttribute("title") || "sans motif"}` };
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
    return { ok: true, text: n(b) };
  }, { i, pikto, marke, sig });
}

// ------------------------------------------------------------
//  L ONGLET 📊 ÜBERSICHT : « RÜCKGABEN OFFEN » (↩) et l ECHTZEIT (📡)
// ------------------------------------------------------------
const offenePositionen = (page) => page.evaluate(() => {
  const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  const s = [...document.querySelectorAll(".mat-verf section.sec")]
    .find((x) => n(x.querySelector(".sec-n")) === "↩");
  if (!s) return null;
  const liste = s.querySelector(".sec-b > .kf-liste");
  return {
    titel: n(s.querySelector(".sec-t")),
    allesZurueck: !!s.querySelector(".sec-b > .okrow"),
    karten: !liste ? [] : [...liste.children].map((it, i) => ({
      i, klasse: it.className, titel: n(it.querySelector(".kf-item-t")),
      chips: [...it.querySelectorAll(".kf-item-h .kf-chip")].map((c) => ({ text: n(c), klasse: c.className })),
      zeile: n(it.querySelector(".kf-item-z")),
      knoepfe: [...it.querySelectorAll(".kf-lt-akt button")].map((b) => n(b)),
    })),
  };
});

/** Les cartes de « RÜCKGABEN OFFEN » qui portent EXACTEMENT ce couple.
 *
 *  `includes` EST UNE SOUS-CHAINE, ET « ✕ » EST SANS RETOUR. « Kabel »
 *  attrape « Kabeltrommel », « Helm » attrape « Helmlampe » : le geste
 *  fermerait alors TOUTES les remises encore dehors d une position du monde
 *  joue, avec NOTRE motif au Journal. On compare donc par EGALITE, apres
 *  retrait du pictogramme — la normalisation exacte que `paarWaehlen` fait
 *  deja pour son garde `belegt`. Rendre plusieurs cartes n est pas un detail :
 *  l appelant doit alors s arreter, pas prendre « la premiere ». */
// 24.09.2026 (contre-verification, tour 4) — CAPITALES CSS SUR LA CARTE.
// `.kf-chip.blau` est un badge : sa classe le met en capitales, et
// `c.text` relit donc « BE-EL2 PROBEKASTEN 2026-10-07 » quand `paar.baustelle`
// (choisi dans un <select>/<input list>, jamais un badge) porte sa casse
// naturelle. Comparer les deux tels quels ne trouvait AUCUNE carte — « la
// position a fermer n est pas a l ecran » — alors que « RÜCKGABEN OFFEN »
// la portait bel et bien (material-sammel-rueckgabe, meme tour, la relit).
const memeBaustelle = (a, b) => String(a || "").trim().toUpperCase() === String(b || "").trim().toUpperCase();
function kartenZuPaar(positionen, paar) {
  return ((positionen && positionen.karten) || []).filter((k) => {
    if (String(k.titel || "").replace(/^📦\s*/, "").trim() !== paar.artikel) return false;
    return k.chips.some((c) => /blau/.test(c.klasse)
      && memeBaustelle(String(c.text || "").replace(/^🚧\s*/, "").trim(), paar.baustelle));
  });
}

/** Clique, sur la carte `i` de RÜCKGABEN OFFEN, le bouton qui commence par
 *  `pikto` (« ✕ » ferme la POSITION entiere, « ↩ » ouvre la fiche). */
async function positionKnopf(page, i, pikto) {
  return page.evaluate(({ i, pikto }) => {
    const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
    const s = [...document.querySelectorAll(".mat-verf section.sec")]
      .find((x) => n(x.querySelector(".sec-n")) === "↩");
    const liste = s ? s.querySelector(".sec-b > .kf-liste") : null;
    const it = liste ? liste.children[i] : null;
    if (!it) return { ok: false, grund: `aucune carte n° ${i} dans « RÜCKGABEN OFFEN »` };
    const alle = [...it.querySelectorAll(".kf-lt-akt button")];
    const b = alle.find((x) => n(x).startsWith(pikto));
    if (!b) return { ok: false, grund: `aucun bouton « ${pikto}… » sur la carte ; elle offre : ${alle.map(n).join(" | ") || "rien"}` };
    if (b.disabled) return { ok: false, grund: `le bouton « ${n(b)} » est ferme : ${b.getAttribute("title") || "sans motif"}` };
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
    return { ok: true, text: n(b) };
  }, { i, pikto });
}

const echtzeitLesen = (page) => page.evaluate(() => {
  const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  const s = [...document.querySelectorAll(".mat-verf section.sec")]
    .find((x) => n(x.querySelector(".sec-n")) === "📡");
  const t = s ? s.querySelector("table.tbl") : null;
  if (!t) return null;
  return [...t.querySelectorAll("tbody tr")].map((tr) => {
    const tds = [...tr.querySelectorAll("td")];
    const chip = tds[7] ? tds[7].querySelector(".kf-chip") : null;
    return { material: n(tds[0]), menge: n(tds[1]), standort: n(tds[2]), baustelle: n(tds[3]),
      empfaenger: n(tds[4]), letzteBewegung: n(tds[5]), datum: n(tds[6]),
      status: { text: n(chip), klasse: chip ? chip.className : "" } };
  });
});

// ------------------------------------------------------------
//  LE COUPLE ARTICLE × BAUSTELLE DE CE LOT
//
//  Il se retrouve d abord dans le JOURNAL (nos Ausgaben portent leur Notiz
//  « BE-MAT2 <jour> » dans la colonne Documentation) : un rejeu reprend donc
//  exactement le meme couple. Sinon il se CHOISIT, en lisant l ecran, parmi
//  les couples qu aucune carte de « RÜCKGABEN OFFEN » ne porte : le Storno
//  de position ferme TOUTES les Ausgaben dehors d un couple, et il ne doit
//  jamais rencontrer une remise du monde joue.
// ------------------------------------------------------------
async function paarAusJournal(page, g) {
  const r = await qrReiter(page, QR.journal);
  if (!r.ok) return null;
  await warten(600);
  const zeilen = await journalLesen(page);
  const unsere = (zeilen || []).filter((z) => z.doku.includes(notizVon(g)) && z.aktion.startsWith("➡"));
  if (!unsere.length) return null;
  const z = unsere[0];
  return { artikel: z.material, baustelle: z.baustelle, empfaenger: z.empfaenger, wie: "Journal" };
}

async function paarWaehlen(page, o, g) {
  const ueb = await qrReiter(page, QR.uebersicht);
  if (!ueb.ok) return { ok: false, grund: ueb.grund };
  await warten(800);
  const offen = await offenePositionen(page);
  const belegt = new Set(((offen && offen.karten) || []).map((k) => {
    const bs = (k.chips.find((c) => /blau/.test(c.klasse)) || { text: "" }).text.replace(/^🚧\s*/, "");
    return `${k.titel.replace(/^📦\s*/, "")}|${bs}`;
  }));
  const art = await qrReiter(page, QR.artikel);
  if (!art.ok) return { ok: false, grund: art.grund };
  await artikelSuche(page, "");
  const karten = await abwarten(page, () => {
    const l = [...document.querySelectorAll(".mat-qr-grid .mat-qr-karte")];
    return l.length ? { anzahl: l.length } : null;
  }, null, 12);
  if (!karten) return { ok: false, grund: "l onglet Artikel ne rend aucune carte (`.mat-qr-grid .mat-qr-karte`)" };
  const alle = await artikelKarten(page);
  // Un article a QR par unite ouvre une autre regle (einheitFehler) : ce lot
  // joue le cas ORDINAIRE, celui du document, et laisse l unite numerotee au
  // lot qui la nomme. Les chips de la carte disent quand elle est armee.
  const kandidaten = alle
    .filter((k) => Number.isFinite(k.imLager) && k.imLager >= 6)
    .filter((k) => !k.chips.some((c) => /QR/i.test(c)))
    .sort((a, b) => b.imLager - a.imLager);
  if (!kandidaten.length) {
    return { ok: false, karten: alle.map((k) => `${k.name}: ${k.imLager}`),
      grund: "aucun article du Baustellen-Lager ne porte au moins 6 pieces libres : ce lot ne peut pas sortir de materiel sans mettre un stock sous son Mindestbestand" };
  }
  for (const k of kandidaten.slice(0, 4)) {
    const auf = await sheetOeffnen(page, k.name);
    if (!auf.ok) continue;
    const modus = await sheetModus(page, "➡");
    if (!modus.ok) { await sheetSchliessen(page); continue; }
    const form = await sheetLesen(page);
    let bsOptionen = ((form.selects || [])[0] || { optionen: [] }).optionen.filter(Boolean);
    // Audit lot 1 : la Baustelle est une JosanWahl (MaterialAktionSheet.jsx
    // l.268) ; ses options se lisent feuille ouverte, le rang 0 est l invite
    // « Baustelle wählen » (valeur vide), le libelle des autres EST le nom.
    if (await page.evaluate(() => !!document.querySelector(".modal.mat-aktion-sheet .fp-form .jw-knopf"))) {
      const o = await wahlOptionenLesen(page, { innerhalb: ".modal.mat-aktion-sheet .fp-form", index: 0 });
      bsOptionen = o.ok ? o.optionen.slice(1).map((x) => x.text).filter(Boolean) : [];
    }
    for (const bs of bsOptionen) {
      if (belegt.has(`${k.name}|${bs}`)) continue;
      const gesetzt = await sheetFeld(page, "select", bs, 0);
      if (!gesetzt.ok) continue;
      await warten(400);
      const nach = await sheetLesen(page);
      // Le destinataire se reconnait a ses `<optgroup>`, JAMAIS a son rang :
      // sans `geplanteAuf`, la fiche rend un `input list` et le rang 2 devient
      // le selecteur d ETAT.
      const empf = (nach.selects || []).find((s) => (s.gruppen || []).length);
      // DEUX optgroups : le PREMIER est alors « eingeplant » (MaterialAktionSheet
      // l.284-287), et c est le seul destinataire qui n exige pas de motif.
      if (!empf || empf.gruppen.length < 2 || !empf.gruppen[0].werte.length) continue;
      const wer = empf.gruppen[0].werte[0];
      await sheetSchliessen(page);
      await warten(400);
      return { ok: true, paar: { artikel: k.name, baustelle: bs, empfaenger: wer, code: k.code, wie: "choisi a l ecran" } };
    }
    await sheetSchliessen(page);
    await warten(300);
  }
  return { ok: false, grund: "aucun couple article × Baustelle libre : tous les articles assez fournis ont deja du materiel dehors sur toutes les Baustellen du plan, ou aucune Baustelle du plan n a de Mitarbeiter planifie" };
}

async function unserPaar(page, o, g) {
  if (ZUSTAND.paar) return { ok: true, paar: ZUSTAND.paar };
  const ausJournal = await paarAusJournal(page, g);
  if (ausJournal) { ZUSTAND.paar = ausJournal; return { ok: true, paar: ausJournal }; }
  const gewaehlt = await paarWaehlen(page, o, g);
  if (!gewaehlt.ok) return gewaehlt;
  ZUSTAND.paar = gewaehlt.paar;
  return { ok: true, paar: gewaehlt.paar };
}

// ------------------------------------------------------------
//  LES DEUX ECRITURES DE LA FICHE, ECRITES UNE SEULE FOIS
// ------------------------------------------------------------
/** Sort `menge` pieces du couple, en « direkt » ou en « depot ». Rend ce que
 *  le formulaire DISAIT avant le clic (la serrure et son motif) et ce que la
 *  porte a fait (fermeture de la fiche, toasts, stock du Lager avant/apres). */
/** 24.09.2026 — LE CHAMP « Warum NICHT ein Eingeplanter? (Pflicht) ».
 *  MaterialAktionSheet.jsx ne le rend que quand le destinataire choisi n est
 *  PAS planifie sur la Baustelle (`istGeplant === false`), JUSTE SOUS le
 *  selecteur du destinataire et AVANT la Notiz : c est donc le PREMIER des
 *  champs texte libres (`input.inp` de type texte, sans `list`) quand il y en
 *  a DEUX — le dernier est toujours la Notiz. Sans lui, le bouton de
 *  validation reste ferme (`grundFehlt`). Rend { ok, noetig }. */
async function abwGrundSetzen(page, text) {
  const r = await page.evaluate((t) => {
    const form = document.querySelector(".modal.mat-aktion-sheet .fp-form");
    if (!form) return { ok: false, grund: "le formulaire de la fiche n est pas rendu" };
    const texte = [...form.querySelectorAll("input.inp")].filter((x) => x.type === "text" && !x.getAttribute("list"));
    if (texte.length < 2) return { ok: true, noetig: false };
    const el = texte[0];
    el.scrollIntoView({ block: "center", behavior: "instant" });
    el.focus();
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, String(t));
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true, noetig: true };
  }, text);
  await warten(350);
  return r;
}

async function ausgabeBuchen(page, g, paar, { menge, uebergabe = "direkt", notiz = null, abwGrund = null }) {
  const art = await qrReiter(page, QR.artikel);
  if (!art.ok) return { ok: false, grund: art.grund };
  await artikelSuche(page, paar.artikel);
  const standVorher = await kartenStand(page, paar.artikel);
  const auf = await sheetOeffnen(page, paar.artikel);
  if (!auf.ok) return { ok: false, grund: auf.grund };
  const modus = await sheetModus(page, "➡");
  if (!modus.ok) { await sheetSchliessen(page); return { ok: false, grund: `« ➡ Materialausgabe starten » : ${modus.grund}` }; }

  const schritte = {};
  schritte.baustelle = await sheetFeld(page, "select", paar.baustelle, 0);
  if (!schritte.baustelle.ok) { await sheetSchliessen(page); return { ok: false, grund: `Baustelle « ${paar.baustelle} » : ${schritte.baustelle.grund}`, offen: schritte.baustelle.offen }; }
  schritte.menge = await sheetFeld(page, "menge", String(menge));
  schritte.uebergabe = await sheetFeld(page, "select", uebergabe, 1);
  if (!schritte.uebergabe.ok) { await sheetSchliessen(page); return { ok: false, grund: `Übergabeart « ${uebergabe} » : ${schritte.uebergabe.grund}`, offen: schritte.uebergabe.offen }; }
  schritte.empfaenger = await empfaengerSetzen(page, paar.empfaenger);
  if (!schritte.empfaenger.ok) {
    await sheetSchliessen(page);
    return { ok: false, blockiert: !!schritte.empfaenger.blockiert,
      grund: `Empfänger « ${paar.empfaenger} » : ${schritte.empfaenger.grund}`, offen: schritte.empfaenger.offen };
  }
  // 24.09.2026 — un destinataire HORS plan (lot material-4 : la remise d essai
  // vers M01, l Ausgabe vers l homme de l Austritt) ouvre le champ Pflicht ;
  // il recoit alors le motif de l appelant. Sans `abwGrund`, rien ne change.
  if (abwGrund) {
    schritte.abwGrund = await abwGrundSetzen(page, abwGrund);
    if (!schritte.abwGrund.ok) { await sheetSchliessen(page); return { ok: false, grund: `motif « Warum NICHT ein Eingeplanter? » : ${schritte.abwGrund.grund}` }; }
  }
  schritte.notiz = await sheetFeld(page, "notiz", notiz || notizVon(g));

  // La serrure AVANT la photo : c est elle que la fiche du depot nomme
  // (« Fehlt: Foto des Ablageorts »), et c est un fait a relire.
  const vorFoto = await sheetLesen(page);
  let foto = null;
  if (uebergabe === "depot") {
    foto = await fotoSetzen(page);
    if (!foto.ok) { await sheetSchliessen(page); return { ok: false, grund: foto.grund, vorFoto }; }
    await warten(600);
  }
  const vorKlick = await sheetLesen(page);
  const gebucht = await sheetBuchen(page);
  if (!gebucht.ok) {
    await sheetSchliessen(page);
    return { ok: false, grund: gebucht.grund, vorFoto, vorKlick, gesperrt: !!gebucht.gesperrt };
  }
  await qrReiter(page, QR.artikel);
  await artikelSuche(page, paar.artikel);
  const standNachher = await standAbwarten(page, paar.artikel, standVorher, 25);
  return { ok: true, menge, uebergabe, vorFoto, vorKlick, foto,
    buchen: gebucht.text, toasts: gebucht.toasts, schreibungen: gebucht.schreibungen,
    stand: { vorher: standVorher, nachher: standNachher } };
}

/** Le retour au comptoir. `pruefePlafond` joue d abord une Menge TROP GRANDE
 *  pour relire le bandeau du n°394 (« gewählt X, möglich Y, zu viel Z ») et
 *  le bouton ferme AVANT le clic, puis repose la bonne quantite. */
async function rueckgabeBuchen(page, g, paar, { menge, pruefePlafond = false }) {
  const art = await qrReiter(page, QR.artikel);
  if (!art.ok) return { ok: false, grund: art.grund };
  await artikelSuche(page, paar.artikel);
  const standVorher = await kartenStand(page, paar.artikel);
  const auf = await sheetOeffnen(page, paar.artikel);
  if (!auf.ok) return { ok: false, grund: auf.grund };
  const modus = await sheetModus(page, "↩");
  if (!modus.ok) { await sheetSchliessen(page); return { ok: false, grund: `« ↩ Zurücknehmen » : ${modus.grund}` }; }

  const bs = await sheetFeld(page, "select", paar.baustelle, 0);
  if (!bs.ok) { await sheetSchliessen(page); return { ok: false, grund: `Baustelle « ${paar.baustelle} » : ${bs.grund}`, offen: bs.offen }; }
  await warten(400);
  const leer = await sheetLesen(page);
  const moeglich = Number(String(leer.mengePlatzhalter || "").replace(/[^0-9.,]/g, "").replace(",", "."));

  let zuViel = null;
  if (pruefePlafond) {
    await sheetFeld(page, "menge", String((Number.isFinite(moeglich) ? moeglich : Number(menge)) + 5));
    await warten(500);
    const m = await sheetLesen(page);
    zuViel = { menge: m.menge, warnungen: m.warnungen, buchen: m.buchen };
  }
  await sheetFeld(page, "menge", String(menge));
  await sheetFeld(page, "notiz", notizVon(g));
  await warten(500);
  const vorKlick = await sheetLesen(page);
  const gebucht = await sheetBuchen(page);
  if (!gebucht.ok) {
    await sheetSchliessen(page);
    return { ok: false, grund: gebucht.grund, moeglich, zuViel, vorKlick };
  }
  await qrReiter(page, QR.artikel);
  await artikelSuche(page, paar.artikel);
  const standNachher = await standAbwarten(page, paar.artikel, standVorher, 25);
  return { ok: true, menge, moeglich, zuViel, vorKlick, buchen: gebucht.text,
    toasts: gebucht.toasts, schreibungen: gebucht.schreibungen,
    stand: { vorher: standVorher, nachher: standNachher } };
}

/** Nos lignes du Journal, les plus recentes d abord. */
async function unsereZeilen(page, g, { typ = "➡", storniert = null } = {}) {
  const r = await qrReiter(page, QR.journal);
  if (!r.ok) return { ok: false, grund: r.grund };
  await warten(700);
  const zeilen = await journalLesen(page);
  if (!zeilen) return { ok: false, grund: "aucune table `table.tbl.mv-journal` dans l onglet Journal" };
  const unsere = zeilen.filter((z) => z.doku.includes(notizVon(g)) && z.aktion.startsWith(typ)
    && (storniert === null || z.storniert === storniert));
  return { ok: true, zeilen, unsere };
}

/** S assurer qu une Ausgabe A NOUS, encore dehors, existe sur le couple.
 *  Une ancre jouee SEULE la fabrique ; une suite la retrouve. */
async function sorgeFuerAusgabe(page, o, g, { menge = 1, uebergabe = "direkt" } = {}) {
  const paar = await unserPaar(page, o, g);
  if (!paar.ok) return { ok: false, grund: paar.grund };
  const vorhanden = await unsereZeilen(page, g, { typ: "➡", storniert: false });
  if (vorhanden.ok && vorhanden.unsere.length) {
    return { ok: true, paar: paar.paar, wie: "deja au Journal", zeile: vorhanden.unsere[0] };
  }
  const gebucht = await ausgabeBuchen(page, g, paar.paar, { menge, uebergabe });
  if (!gebucht.ok) return { ok: false, paar: paar.paar, grund: `impossible de fabriquer la precondition (une Ausgabe a nous) : ${gebucht.grund}` };
  const nach = await unsereZeilen(page, g, { typ: "➡", storniert: false });
  if (!nach.ok || !nach.unsere.length) {
    return { ok: false, paar: paar.paar, grund: "la precondition a ete bookee mais le Journal ne la relit pas" };
  }
  return { ok: true, paar: paar.paar, wie: "fabriquee", zeile: nach.unsere[0], gebucht };
}

/** La carte d Engpass d un couple article × Baustelle. Le nom de la Baustelle
 *  est celui que `materialVerlauf` compose (logic.js l.306) : ce n est PAS
 *  toujours le titre affiche, qui est en capitales et dont le numero de repli
 *  suit le rang d affichage. On le prend donc dans la carte temoin, jamais
 *  dans l en-tete du bloc. */
const engpassKarte = (gelesen, name, baustelle) => ((gelesen && gelesen.karten) || [])
  .find((k) => k.name === name && (baustelle == null || k.baustelle === baustelle)) || null;

/** Attend la carte du couple, et — si `anders` est donne — attend qu elle
 *  porte un AUTRE « geplant » que celui-la. */
async function engpassKarteAbwarten(page, name, baustelle, anders = null, sekunden = 15) {
  const fin = Date.now() + sekunden * 1000;
  for (;;) {
    const k = engpassKarte(await engpassLesen(page), name, baustelle);
    if (k && (anders == null || k.geplant !== anders)) return k;
    if (Date.now() > fin) return k || null;
    await warten(500);
  }
}

/** L onglet Woche, propre : l ecran, l onglet, les blocs, et le menage de
 *  nos propres positions s il reste quelque chose d un lancement precedent. */
async function zumWocheSauber(page, o) {
  const auf = await zumMaterial(page, o);
  if (!auf.ok) return { ok: false, grund: auf.grund };
  const r = await reiterSetzen(page, REITER.woche);
  if (!r.ok) return { ok: false, grund: r.grund };
  await warten(700);
  const erst = await bloeckeLesen(page);
  if (!erst.length) {
    return { ok: false, grund: "la semaine affichee ne rend aucun bloc de Baustelle dans l onglet Woche (`planBloecke` est vide)" };
  }
  const menage = await eigenePositionenRaeumen(page);
  if (menage.grund) {
    return { ok: false, menage,
      grund: `un residu marque « ${MARKE} » d un lancement precedent n a pas pu etre retire : ${menage.grund}` };
  }
  return { ok: true, bloecke: await bloeckeLesen(page), menage };
}

// ------------------------------------------------------------
//  LA FEUILLE DE SCAN (MaterialScan.jsx). Elle n ecrit rien : elle RESOUT
//  un code vers un article. La saisie manuelle est le chemin que tout
//  appareil offre (l appareil photo natif, lui, ouvre un lien `?mat=`).
// ------------------------------------------------------------
const scanLesen = (page) => page.evaluate(() => {
  const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  const box = document.querySelector(".modal-bg .modal.schmal");
  if (!box) return null;
  const feld = box.querySelector(".fp-form input.inp");
  const oeffnen = box.querySelector(".fp-form .kf-lt-akt button.btn-prim");
  return {
    kopf: n(box.querySelector(".modal-h b")),
    hinweis: n(box.querySelector(".hint")),
    feld: !!feld, platzhalter: feld ? feld.placeholder : null, wert: feld ? feld.value : null,
    kamera: [...box.querySelectorAll("button.btn-prim")].map(n).filter((t) => t && !/^$/.test(t)),
    oeffnen: oeffnen ? { text: n(oeffnen), gesperrt: !!oeffnen.disabled } : null,
  };
});

async function scanOeffnen(page) {
  const geklickt = await page.evaluate(() => {
    const b = document.querySelector(".mat-verf .plan-toolbar button.btn-prim");
    if (!b || b.disabled) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
  });
  if (!geklickt) return { ok: false, grund: "le bouton « 📷 Scannen » (`.mat-verf .plan-toolbar button.btn-prim`) n est pas cliquable" };
  const da = await abwarten(page, () => (document.querySelector(".modal-bg .modal.schmal") ? { ok: true } : null), null, 10);
  if (!da) return { ok: false, grund: "la feuille de scan (`.modal.schmal`) ne s est pas ouverte" };
  await warten(300);
  return { ok: true, feuille: await scanLesen(page) };
}

/** Tape un code et clique « Öffnen ». Rend ce que l ecran a fait : la
 *  feuille s est-elle fermee, quels toasts, et la fiche s est-elle ouverte. */
async function scanCode(page, code) {
  const gesetzt = await page.evaluate((c) => {
    const el = document.querySelector(".modal-bg .modal.schmal .fp-form input.inp");
    if (!el) return false;
    el.focus();
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, String(c));
    el.dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  }, code);
  if (!gesetzt) return { ok: false, grund: "le champ de saisie manuelle du code n est pas rendu" };
  await warten(300);
  const vor = await scanLesen(page);
  // LA BOITE DES MESSAGES PART VIDE. `toastsHolen` rend tout ce que
  // l observateur a vu depuis le dernier vidage : un message d information
  // apparu en arrivant sur l ecran aurait suffi a faire croire que le refus
  // du code a ete emis. Ce qui suit ce clic n appartient qu a ce clic.
  await toastsHolen(page);
  const geklickt = await page.evaluate(() => {
    const b = document.querySelector(".modal-bg .modal.schmal .fp-form .kf-lt-akt button.btn-prim");
    if (!b) return { ok: false, grund: "aucun bouton « Öffnen » dans la feuille de scan" };
    if (b.disabled) return { ok: false, grund: "le bouton « Öffnen » est ferme alors que le code est saisi" };
    b.click(); return { ok: true };
  });
  if (!geklickt.ok) return { ok: false, vor, grund: geklickt.grund };
  await warten(1200);
  const zustand = await page.evaluate(() => ({
    scanOffen: !!document.querySelector(".modal-bg .modal.schmal"),
    sheetOffen: !!document.querySelector(".modal.mat-aktion-sheet"),
    sheetKopf: (() => { const b = document.querySelector(".modal.mat-aktion-sheet .modal-h b");
      return b ? (b.innerText || "").replace(/\s+/g, " ").trim() : null; })(),
  }));
  return { ok: true, vor, zustand, toasts: await toastsHolen(page) };
}

const scanSchliessen = (page) => page.evaluate(() => {
  const b = document.querySelector(".modal-bg .modal.schmal .m-x");
  if (!b) return false;
  b.click(); return true;
});

export const GESTE = {
  // ============================================================
  //  S97 · Material › Woche : l alerte « Materialprüfung vor Einsatz
  //  erforderlich ».
  //
  //  C est une LECTURE, et elle ne lit QUE le plan : sans position de plan,
  //  l alerte n existe pas, et le monde VT2609 joue son materiel par QR. On
  //  fabrique donc les DEUX branches que la fiche nomme, dans le meme bloc :
  //   A. un article que le Lager ne connait pas  → la carte porte « geplant 5 »
  //      puis une phrase SANS AUCUN CHIFFRE (« nicht im Lagerbestand
  //      angelegt ») ; c est cette FORME qu on lit, pas la phrase, qui est
  //      traduite dans six langues ;
  //   B. un article connu : la carte doit COMPTER. On pose 999, on relit son
  //      « geplant », on porte la position a 1998, et on exige que le nombre
  //      ait monte de 999 EXACTEMENT. Chercher « 999 » dans le texte ne
  //      prouvait rien (la carte n etait retenue que si elle repondait deja)
  //      et rougissait des que le monde planifiait 3 du meme article.
  //  Puis on retire les deux et on relit que l alerte a rendu ce qu on lui
  //  avait ajoute. Un bloc dont l Einsatz est FINI (`ende < now`) n alerte
  //  jamais : on essaie jusqu a trois blocs avant de conclure, et on DIT
  //  lesquels.
  // ============================================================
  "material-engpass-avant-einsatz": async (page, o, g) => {
    const auf = await zumWocheSauber(page, o);
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };
    const vorher = await engpassLesen(page);
    if (engpassKarte(vorher, probeName(g), null)) {
      return { statut: "BLOCKED", lu: { vorher_karten: (vorher && vorher.karten) || [] },
        grund: `une carte d Engpass porte deja notre article temoin « ${probeName(g)} » AVANT la pose : un residu d un lauf precedent (une autre semaine du plan) fausserait le compte, la recette ne pose rien` };
    }
    const versuche = [];
    let gefunden = null;

    for (const b of auf.bloecke.filter((x) => x.hinzufuegen).slice(0, 3)) {
      const scheitern = (schritt, grund, mehr = {}) => {
        versuche.push({ block: b.titel, schritt, grund, ...mehr });
      };
      // --- A. l article que le Lager ne connait pas ---
      const unbekannt = await probePositionSetzen(page, { index: b.index, titel: b.titel },
        { name: probeName(g), menge: 5, status: "" });
      if (!unbekannt.ok) {
        scheitern("article inconnu", unbekannt.grund);
        versuche[versuche.length - 1].menage = await eigenePositionenRaeumen(page);
        continue;
      }
      const alarm = await abwarten(page, () => {
        const s = document.querySelector("section.mat-engpass");
        return s ? { da: true } : null;
      }, null, 12);
      const karteA = await engpassKarteAbwarten(page, probeName(g), null, null, 10);
      if (!alarm || !karteA) {
        scheitern("relecture A", !alarm
          ? "aucune `section.mat-engpass` apres la position temoin (Einsatz de ce bloc deja fini, ou jour sans sortie de materiel ?)"
          : "l alerte est la mais ne porte pas la carte de l article temoin");
        versuche[versuche.length - 1].menage = await eigenePositionenRaeumen(page);
        continue;
      }
      // La Baustelle telle que l alerte la NOMME : c est la reference du
      // couple pour la carte B, et elle se lit ici, jamais dans le titre.
      const baustelle = karteA.baustelle;

      // --- B. l article que le Lager connait, en deux quantites ---
      const stamm = await stammNamen(page);
      if (!stamm.length) {
        scheitern("article connu", "le `datalist` des articles du Lager est vide : aucun nom d article connu a poser");
        versuche[versuche.length - 1].menage = await eigenePositionenRaeumen(page);
        continue;
      }
      const artikelB = stamm[0];
      const bekannt = await probePositionSetzen(page, { nachOrt: unbekannt.ort },
        { name: artikelB, menge: 999, status: "" });
      if (!bekannt.ok) {
        scheitern("article connu", bekannt.grund);
        versuche[versuche.length - 1].menage = await eigenePositionenRaeumen(page);
        continue;
      }
      const karteB1 = await engpassKarteAbwarten(page, artikelB, baustelle, null, 12);
      if (!karteB1 || karteB1.geplant == null) {
        scheitern("relecture B", `l alerte ne porte aucune carte chiffree pour « ${artikelB} » sur « ${baustelle} » apres une demande de 999`,
          { karten: ((await engpassLesen(page)) || { karten: [] }).karten.map((k) => `${k.name} / ${k.baustelle} / ${k.geplant}`) });
        versuche[versuche.length - 1].menage = await eigenePositionenRaeumen(page);
        continue;
      }
      const erhoeht = await feldAnOrt(page, bekannt.ort, "menge", "1998");
      if (!erhoeht.ok) {
        scheitern("relecture B", `la quantite de la position temoin ne se laisse pas porter a 1998 : ${erhoeht.grund}`);
        versuche[versuche.length - 1].menage = await eigenePositionenRaeumen(page);
        continue;
      }
      await schreibungenAbwarten(page, 45);
      const karteB2 = await engpassKarteAbwarten(page, artikelB, baustelle, karteB1.geplant, 20);
      gefunden = { block: b.titel, baustelle, karteA, karteB1, karteB2,
        artikelBekannt: artikelB, artikelUnbekannt: probeName(g) };
      break;
    }

    const menage = await eigenePositionenRaeumen(page);
    await warten(800);
    const nachher = await engpassLesen(page);

    const lu = { vorher_karten: (vorher && vorher.karten.length) || 0, versuche,
      gefunden, menage, nachher_karten: (nachher && nachher.karten.length) || 0 };
    if (!gefunden) {
      return { statut: "BLOCKED", lu,
        grund: `l alerte Engpass n a pas pu etre exercee : ${versuche.length
          ? versuche.map((v) => `${v.block} (${v.schritt}) : ${v.grund}`).join(" ; ")
          : "aucun bloc de la semaine n offre « + Material »"}` };
    }
    if (menage.grund) {
      return { statut: "BLOCKED", lu,
        grund: `les positions temoins n ont pas toutes pu etre retirees : ${menage.grund}` };
    }
    const A = gefunden.karteA;
    if (A.geplant !== 5) {
      return { statut: "FAIL", lu,
        grund: `la carte de l article temoin ne reprend pas la quantite planifiee : « geplant » vaut ${A.geplant} pour une position de 5 (« ${A.text} »)` };
    }
    if (A.imBestand || !A.ohneZahlen) {
      return { statut: "FAIL", lu,
        grund: `la carte d un article que le Lager ne connait pas doit dire son absence SANS chiffrer un disponible ; elle porte « ${A.text} »` };
    }
    const B1 = gefunden.karteB1, B2 = gefunden.karteB2;
    if (!B1.imBestand) {
      return { statut: "FAIL", lu,
        grund: `la carte d un article DU Lager doit chiffrer le disponible et le manque ; elle porte « ${B1.text} »` };
    }
    if (!B2 || B2.geplant == null) {
      return { statut: "FAIL", lu,
        grund: `la carte de « ${gefunden.artikelBekannt} » a disparu quand la position est passee de 999 a 1998` };
    }
    if (B2.geplant - B1.geplant !== 999) {
      return { statut: "FAIL", lu,
        grund: `l alerte ne compte pas le besoin planifie : la position passe de 999 a 1998 et « geplant » passe de ${B1.geplant} a ${B2.geplant} (attendu ${B1.geplant + 999})` };
    }
    if (engpassKarte(nachher, gefunden.artikelUnbekannt, null)) {
      return { statut: "FAIL", lu, grund: "la position temoin retiree laisse encore sa carte dans l alerte Engpass" };
    }
    const restB = engpassKarte(nachher, gefunden.artikelBekannt, gefunden.baustelle);
    if (restB && restB.geplant !== B1.geplant - 999) {
      return { statut: "FAIL", lu,
        grund: `les positions retirees, l alerte ne rend pas ce qu on lui avait ajoute : « geplant » reste a ${restB.geplant} au lieu de ${B1.geplant - 999}` };
    }
    return { statut: "PASS", lu };
  },

  // ============================================================
  //  S97 · Material › Lage & Analyse : BESTANDSLAGE.
  //
  //  Le fait a prouver n est pas « neuf tuiles sont dessinees » : c est que
  //  `lageVon` RANGE un statut de l app dans l un des neuf etats, et que
  //  `gebunden` compte ceux qui bloquent l article pour un autre. On pose
  //  donc une position « bei Mitarbeiter » de 3 pieces et on mesure le
  //  DELTA : gesamt +3, gebunden +3, frei inchange, et exactement UNE tuile
  //  d etat qui monte de 3. Puis on retire, et tout revient.
  //
  //  Les deux dernieres tuiles sont les valeurs derivees (frei, gebunden) :
  //  on les lit a leur PLACE, jamais a leur libelle, qui est traduit.
  // ============================================================
  "material-lage-bestandslage": async (page, o, g) => {
    const auf = await zumWocheSauber(page, o);
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };
    const zurLage = async () => {
      const r = await reiterSetzen(page, REITER.lage);
      if (!r.ok) return null;
      await warten(700);
      return lageLesen(page);
    };
    const vorher = await zurLage();
    if (!vorher || !vorher.bestandslage) {
      return { statut: "BLOCKED", lu: { lage: vorher },
        grund: "l onglet « Lage & Analyse » ne rend pas la section BESTANDSLAGE (`.kf-lt.mat-lage` avec son pictogramme 📦)" };
    }
    const zurueckZurWoche = await reiterSetzen(page, REITER.woche);
    if (!zurueckZurWoche.ok) return { statut: "BLOCKED", lu: { vorher }, grund: zurueckZurWoche.grund };
    await warten(500);
    const bloecke = await bloeckeLesen(page);
    const ziel = bloecke.find((b) => b.hinzufuegen);
    if (!ziel) return { statut: "BLOCKED", lu: { vorher }, grund: "aucun bloc n offre « + Material » : impossible de poser la position qui fait bouger une tuile" };
    const pos = await probePositionSetzen(page, { index: ziel.index, titel: ziel.titel },
      { name: null, menge: 3, status: "bei Mitarbeiter" });
    if (!pos.ok) {
      const nachlese = await eigenePositionenRaeumen(page);
      return { statut: "BLOCKED", lu: { vorher, menage: nachlese }, grund: pos.grund };
    }
    const nachher = await zurLage();
    await reiterSetzen(page, REITER.woche);
    await warten(400);
    const menage = await eigenePositionenRaeumen(page);
    const wieder = await zurLage();

    const s0 = summeKacheln(vorher), s1 = summeKacheln(nachher), s2 = summeKacheln(wieder);
    const d0 = abgeleitet(vorher), d1 = abgeleitet(nachher), d2 = abgeleitet(wieder);
    const gestiegen = zustandsKacheln(nachher).filter((k) => {
      const alt = zustandsKacheln(vorher).find((x) => x.wort === k.wort);
      return k.zahl - (alt ? alt.zahl : 0) === 3;
    });
    const lu = {
      artikel: pos.name,
      vorher: { summe: s0, frei: d0.frei, gebunden: d0.gebunden, kopf: vorher.bestandslage.kopf,
        kacheln: vorher.bestandslage.kacheln },
      nachher: { summe: s1, frei: d1.frei, gebunden: d1.gebunden, kopf: nachher && nachher.bestandslage ? nachher.bestandslage.kopf : null,
        kacheln: nachher && nachher.bestandslage ? nachher.bestandslage.kacheln : null },
      wieder: { summe: s2, frei: d2.frei, gebunden: d2.gebunden },
      gestiegen: gestiegen.map((k) => k.wort), menage,
    };
    if (!nachher || !nachher.bestandslage) {
      return { statut: "FAIL", lu, grund: "la section BESTANDSLAGE n est plus rendue apres la pose de la position" };
    }
    if (menage.grund) {
      return { statut: "BLOCKED", lu,
        grund: `la position temoin n a pas pu etre retiree, le retour des tuiles n est donc pas mesurable : ${menage.grund}` };
    }
    if (s1 - s0 !== 3) {
      return { statut: "FAIL", lu, grund: `les neuf etats ne comptent pas la position posee : la somme des tuiles d etat passe de ${s0} a ${s1} (attendu ${s0 + 3})` };
    }
    if (!d1.gebunden || !d0.gebunden || d1.gebunden.zahl - d0.gebunden.zahl !== 3) {
      return { statut: "FAIL", lu, grund: `« bei Mitarbeiter » est un etat LIE (geliefert) : la tuile « gebunden » devait monter de 3, elle passe de ${d0.gebunden && d0.gebunden.zahl} a ${d1.gebunden && d1.gebunden.zahl}` };
    }
    if (d1.frei && d0.frei && d1.frei.zahl !== d0.frei.zahl) {
      return { statut: "FAIL", lu, grund: `la tuile « frei » a bouge (${d0.frei.zahl} → ${d1.frei.zahl}) alors que rien n a ete libere` };
    }
    if (gestiegen.length !== 1) {
      return { statut: "FAIL", lu, grund: `la quantite posee devait se ranger dans EXACTEMENT UN des neuf etats ; ${gestiegen.length} tuile(s) ont monte de 3` };
    }
    if (s2 !== s0) {
      return { statut: "FAIL", lu, grund: `la position retiree, les tuiles ne reviennent pas a leur compte (${s2} au lieu de ${s0})` };
    }
    return { statut: "PASS", lu };
  },

  // ============================================================
  //  S98 · Material › Lage & Analyse : « Vor dem Neu-Ausgeben ».
  //
  //  Deux etats de la meme fonction, dans l ordre : d abord la recherche
  //  d un article dont RIEN ne traine dehors (« nichts wiederverwendbar —
  //  neu ausgeben », le bord que la fiche nomme), puis la meme recherche
  //  avec une position posee : une source apparait, avec sa quantite
  //  utilisable et le MOTIF de sa provenance.
  // ============================================================
  "material-lage-reutilisation": async (page, o, g) => {
    const auf = await zumWocheSauber(page, o);
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };
    const bloecke = auf.bloecke;
    const ziel = bloecke.find((b) => b.hinzufuegen);
    if (!ziel) return { statut: "BLOCKED", grund: "aucun bloc n offre « + Material » : impossible de fabriquer la source a reutiliser" };

    // La position d abord : c est elle qui apporte le nom d article connu.
    const pos = await probePositionSetzen(page, { index: ziel.index, titel: ziel.titel },
      { name: null, menge: 3, status: "bei Mitarbeiter" });
    if (!pos.ok) { await eigenePositionenRaeumen(page); return { statut: "BLOCKED", grund: pos.grund }; }
    const artikel = pos.name;

    const lageAuf = await reiterSetzen(page, REITER.lage);
    if (!lageAuf.ok) { await eigenePositionenRaeumen(page); return { statut: "BLOCKED", grund: lageAuf.grund }; }
    await warten(700);
    const leer = await lageLesen(page);
    if (!leer || !leer.wieder) {
      await reiterSetzen(page, REITER.woche); await eigenePositionenRaeumen(page);
      return { statut: "BLOCKED", lu: { lage: leer },
        grund: "l onglet « Lage & Analyse » ne rend pas la section ♻ « VOR DEM NEU-AUSGEBEN »" };
    }
    if (!leer.wieder.suchfeld) {
      await reiterSetzen(page, REITER.woche); await eigenePositionenRaeumen(page);
      return { statut: "BLOCKED", lu: { wieder: leer.wieder },
        grund: "la section ♻ ne porte pas son champ « Artikel suchen » (`input.inp.search`)" };
    }

    // 1. un nom qu aucun article ne porte : la section reste muette.
    await sucheSetzen(page, probeName(g));
    await warten(900);
    const ohneTreffer = await lageLesen(page);

    // 2. l article de la position : une source, sa quantite, son motif.
    await sucheSetzen(page, artikel);
    const mitTreffer = await abwarten(page, () => {
      const sec = [...document.querySelectorAll(".kf-lt.mat-lage section.sec")]
        .find((s) => ((s.querySelector(".sec-n") || {}).innerText || "").trim() === "♻");
      const q = sec ? sec.querySelectorAll(".kf-liste .kf-item") : [];
      return q.length ? { anzahl: q.length } : null;
    }, null, 12);
    const mit = await lageLesen(page);

    // LA MESURE DE REFERENCE SE PREND APRES COUP, MAIS ELLE SE PREND.
    // `wiederverwendung` rend UNE carte par source (bestandslage.js l.174-180),
    // et le monde en porte deja pour cet article : chercher « 3 » dans le
    // titre de la premiere carte passait sur « 13× », « 23× », « 30× » — un
    // vert compatible avec un geste sans effet — et rougissait sur « 12× »
    // ou « 5× ». On retire donc la position et on relit la MEME recherche :
    // ce qui disparait est ce que la position avait apporte.
    await reiterSetzen(page, REITER.woche);
    await warten(400);
    const menage = await eigenePositionenRaeumen(page);
    await reiterSetzen(page, REITER.lage);
    await warten(700);
    await sucheSetzen(page, artikel);
    await warten(1200);
    const ohne = await lageLesen(page);

    const quellenMit = quellenVon(mit, artikel);
    const quellenOhne = quellenVon(ohne, artikel);
    const summeMit = quellenSumme(mit, artikel), summeOhne = quellenSumme(ohne, artikel);
    const lu = { artikel, position: pos.gelesen,
      ohne_treffer: { suchwert: ohneTreffer && ohneTreffer.wieder ? ohneTreffer.wieder.suchwert : null,
        quellen: (ohneTreffer && ohneTreffer.wieder ? ohneTreffer.wieder.quellen : []).length,
        leerText: ohneTreffer && ohneTreffer.wieder ? ohneTreffer.wieder.leerText : null },
      mit_treffer: { suchwert: mit && mit.wieder ? mit.wieder.suchwert : null,
        anzahl: quellenMit.length, summe: summeMit,
        quellen: quellenMit.map((q) => ({ titel: q.titel, chips: q.chips.map((c) => c.text) })) },
      nach_dem_ruecknehmen: { anzahl: quellenOhne.length, summe: summeOhne,
        quellen: quellenOhne.map((q) => q.titel) },
      menage };
    if (!mitTreffer || !quellenMit.length) {
      return { statut: "FAIL", lu,
        grund: `une position de 3 « ${artikel} » est dehors et la section ♻ ne propose AUCUNE source « N× ${artikel} » a reutiliser` };
    }
    if (menage.grund) {
      return { statut: "BLOCKED", lu,
        grund: `la position temoin n a pas pu etre retiree, la difference n est donc pas mesurable : ${menage.grund}` };
    }
    if (!ohne || !ohne.wieder) {
      return { statut: "BLOCKED", lu, grund: "la section ♻ n est plus rendue apres le retrait de la position temoin" };
    }
    if (summeMit - summeOhne !== 3) {
      return { statut: "FAIL", lu,
        grund: `la section ♻ ne reprend pas la quantite posee : la somme des sources « ${artikel} » passe de ${summeOhne} (sans notre position) a ${summeMit} (avec), soit ${summeMit - summeOhne} au lieu de 3` };
    }
    if (quellenMit.length - quellenOhne.length !== 1) {
      return { statut: "FAIL", lu,
        grund: `la position posee devait ajouter EXACTEMENT une source a la liste ; elle en ajoute ${quellenMit.length - quellenOhne.length}` };
    }
    const ohneGrund = quellenMit.filter((q) => !q.chips.length || !q.chips[0].text);
    if (ohneGrund.length) {
      return { statut: "FAIL", lu,
        grund: `${ohneGrund.length} source(s) proposee(s) ne NOMMENT pas d ou elles viennent : aucune pastille \`.kf-chip\` sur la carte` };
    }
    return { statut: "PASS", lu };
  },

  // ============================================================
  //  S98 · Material › Lage & Analyse : « Was das Material umsonst kostet ».
  //
  //  Le geste de la fiche est le CLIC sur une carte : il ouvre une boite de
  //  lecture qui detaille ce que la ligne agrege et NOMME l ecran ou l on
  //  corrige. On pose donc une perte (une position « defekt »), on relit la
  //  carte et son montant, on OUVRE la boite, on verifie qu elle redit le
  //  MEME montant que la carte, puis on ferme et on retire la position.
  //
  //  Le volet « Immobil » ne se fabrique pas ici : il exige une position
  //  dehors depuis plus de 30 jours, c est-a-dire une semaine de plan
  //  anterieure d un mois au jour du lauf. S il en existe une dans le monde,
  //  on l ouvre aussi ; sinon on le DIT, on ne l invente pas.
  // ============================================================
  "material-lage-cout-pour-rien": async (page, o, g) => {
    const auf = await zumWocheSauber(page, o);
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };
    // La carte de perte porte le NOM du chantier. Un bloc sans titre s appelle
    // « Baustelle N » des DEUX cotes, mais N n y est pas le meme nombre (rang
    // d affichage a l ecran, App.jsx l.10213 ; rang reel du bloc dans
    // materialVerlauf, logic.js l.306) : on prefere donc un bloc reellement
    // nomme, et on DIT quand il n y en a pas.
    const benannt = auf.bloecke.filter((b) => b.hinzufuegen && !/^BAUSTELLE\s+\d+$/i.test(b.titel));
    const ziel = benannt[0] || auf.bloecke.find((b) => b.hinzufuegen);
    if (!ziel) return { statut: "BLOCKED", grund: "aucun bloc n offre « + Material » : impossible de fabriquer la perte a lire" };
    if (!benannt.length) {
      return { statut: "BLOCKED",
        grund: "aucun bloc de la semaine ne porte de nom de chantier : la carte de perte s appelle « Baustelle N », un numero qui ne designe pas le meme bloc a l ecran et dans le calcul — la perte posee ne serait pas identifiable" };
    }
    const pos = await probePositionSetzen(page, { index: ziel.index, titel: ziel.titel },
      { name: null, menge: 2, status: "defekt" });
    if (!pos.ok) { await eigenePositionenRaeumen(page); return { statut: "BLOCKED", grund: pos.grund }; }

    const lageAuf = await reiterSetzen(page, REITER.lage);
    if (!lageAuf.ok) { await reiterSetzen(page, REITER.woche); await eigenePositionenRaeumen(page); return { statut: "BLOCKED", grund: lageAuf.grund }; }
    await warten(800);
    const lage = await lageLesen(page);
    // LES QUATRE GROUPES SONT CONDITIONNELS : aucun n a de rang fixe. Prendre
    // `gruppen[0]` pour « Verluste » faisait accuser l app de ne rendre
    // aucune carte de perte des que le volet manquait, et desarmait en
    // silence le volet Immobil quand il etait en tete. On les reconnait donc
    // a la FORME de leurs cartes (`lageLesen` la calcule).
    const gruppen = (lage && lage.kosten && lage.kosten.gruppen) || [];
    const verlustIdx = gruppen.findIndex((gr) => gr.art === "verluste");
    const verlustGruppe = verlustIdx >= 0 ? gruppen[verlustIdx] : null;
    const gleich = (a, b) => String(a || "").trim().toLowerCase() === String(b || "").trim().toLowerCase();
    const karteIdx = verlustGruppe
      ? verlustGruppe.karten.findIndex((k) => gleich(k.titel, ziel.titel))
      : -1;

    let boite = null, geschlossen = null;
    if (karteIdx >= 0) {
      const geklickt = await kostenKarteOeffnen(page, verlustIdx, karteIdx);
      if (geklickt) {
        boite = await modalAbwarten(page, 10);
        if (boite) geschlossen = await modalBestaetigen(page, { sekunden: 6 });
      }
    }
    // Le volet « Immobil » : seulement s il existe deja dans le monde.
    let immobil = null;
    const immoGruppe = gruppen.findIndex((gr) => gr.art === "immobil");
    if (immoGruppe >= 0) {
      const geklickt = await kostenKarteOeffnen(page, immoGruppe, 0);
      if (geklickt) {
        const b = await modalAbwarten(page, 8);
        if (b) { immobil = { boite: b, zu: await modalBestaetigen(page, { sekunden: 6 }) }; }
      }
    }

    await reiterSetzen(page, REITER.woche);
    await warten(400);
    const menage = await eigenePositionenRaeumen(page);
    await reiterSetzen(page, REITER.lage);
    await warten(700);
    const nachher = await lageLesen(page);

    const karte = karteIdx >= 0 ? verlustGruppe.karten[karteIdx] : null;
    const lu = { artikel: pos.name, baustelle: ziel.titel,
      kopf: lage && lage.kosten ? lage.kosten.kopf : null,
      gruppen: gruppen.map((x) => ({ lbl: x.lbl, art: x.art, karten: x.karten.length })),
      karte, boite, boite_geschlossen: geschlossen ? geschlossen.ok : null,
      immobil: immobil || "aucune carte « liegt draußen » cliquable dans ce monde : la position immobile exige une semaine de plan de plus de 30 jours, que le selecteur du lauf ne porte pas",
      ueberbestand: gruppen.some((x) => /berbestand/i.test(x.lbl)) ? "rendu" : "jamais rendu (voir le rapport)",
      nachher_gruppen: ((nachher && nachher.kosten && nachher.kosten.gruppen) || []).map((x) => x.lbl),
      menage };
    if (!lage || !lage.kosten) {
      return { statut: "BLOCKED", lu, grund: "l onglet « Lage & Analyse » ne rend pas la section 📉 « WAS DAS MATERIAL UMSONST KOSTET »" };
    }
    if (!verlustGruppe) {
      return { statut: "BLOCKED", lu,
        grund: `l analyse ne rend aucun groupe de PERTES (aucune liste de cartes \`.kf-item.rot.klickbar\`) ; elle rend : ${
          gruppen.length ? gruppen.map((x) => `« ${x.lbl} » (${x.art}, ${x.karten.length})`).join(" ; ") : "aucun groupe"}` };
    }
    if (karteIdx < 0) {
      return { statut: "FAIL", lu,
        grund: `une position « defekt » de 2 pieces est posee sur « ${ziel.titel} » et le groupe des pertes ne porte aucune carte pour ce chantier ; il porte : ${
          verlustGruppe.karten.map((k) => `« ${k.titel} »`).join(" ; ") || "rien"}` };
    }
    if (!karte.klickbar) {
      return { statut: "FAIL", lu, grund: "la carte de perte n est pas cliquable (`.klickbar` absent) : le geste que la fiche decrit n existe pas a l ecran" };
    }
    if (!boite) {
      return { statut: "FAIL", lu, grund: "le clic sur la carte de perte n ouvre aucune boite de lecture (`.modal.frage-box`)" };
    }
    if (karte.wert && !boite.text.includes(karte.wert)) {
      return { statut: "FAIL", lu, grund: `la boite ne redit pas le montant de la carte : carte « ${karte.wert} », boite « ${boite.text} »` };
    }
    if (!boite.details) {
      return { statut: "FAIL", lu, grund: "la boite de lecture ne NOMME pas l ecran ou la perte se corrige (aucun `.frage-det`)" };
    }
    return { statut: "PASS", lu };
  },

  // ============================================================
  //  S98 · Material-QR › Scannen : resoudre un code.
  //
  //  Trois faits de la fiche se jouent sans camera, et tous les trois sont
  //  des faits d ECRAN :
  //   1. un code INCONNU est refuse en le disant (« Kein Artikel zu diesem
  //      Code gefunden »), et la feuille reste ouverte ;
  //   2. le code court imprime sous le QR (« M-XXXXXX »), relu sur la carte
  //      de l article elle-meme, ouvre la fiche de CET article ;
  //   3. la feuille se ferme en ouvrant la fiche.
  //  L anti-double-scan des 5 secondes ne se joue pas ici : sa memoire est
  //  un `useRef` de la feuille, et la feuille est DEMONTEE des qu un code
  //  est reconnu. Elle ne protege donc que le flux camera, qui reste monte.
  //  On le DIT au lieu de fabriquer un vert.
  // ============================================================
  "material-qr-scannen": async (page, o) => {
    const auf = await zumQr(page, o);
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };
    const art = await qrReiter(page, QR.artikel);
    if (!art.ok) return { statut: "BLOCKED", grund: art.grund };
    await artikelSuche(page, "");
    const karten = await abwarten(page, () => {
      const l = [...document.querySelectorAll(".mat-qr-grid .mat-qr-karte")];
      return l.length ? { anzahl: l.length } : null;
    }, null, 12);
    if (!karten) return { statut: "BLOCKED", grund: "l onglet Artikel ne rend aucune carte : aucun code a lire" };
    const alle = await artikelKarten(page);
    // L AMBIGUITE D UN CODE EST UN FAIT DE STRUCTURE, PAS UN MOT. La pastille
    // qui l annonce est traduite, et elle ne contient que des NOMS d articles
    // (logic.js l.742-748) : la chercher par « eindeutig » laissait passer un
    // code ambigu des que le compte tournait dans une autre langue, la feuille
    // le refusait a juste titre, et l ancre rendait FAIL contre une app saine.
    // Un code court est ambigu exactement quand DEUX cartes le portent — et
    // l onglet est ici sans filtre, donc il les porte toutes.
    const jeCode = {};
    for (const k of alle) if (k.code) jeCode[k.code] = (jeCode[k.code] || 0) + 1;
    const mitCode = alle.filter((k) => /^M-/.test(k.code));
    const lesekarten = alle.map((k) => ({ name: k.name, code: k.code, gleiche: jeCode[k.code] || 0 }));
    if (!mitCode.length) {
      return { statut: "BLOCKED", lu: { karten: lesekarten },
        grund: "aucune carte d article ne porte un code court « M-… » sous son QR" };
    }
    const ziel = mitCode.find((k) => jeCode[k.code] === 1);
    if (!ziel) {
      return { statut: "BLOCKED", lu: { karten: lesekarten },
        grund: "aucun code court « M-… » n appartient a un seul article : tous sont partages par au moins deux articles, et la feuille de scan refuse un code ambigu au lieu d ouvrir une fiche" };
    }

    const feuille = await scanOeffnen(page);
    if (!feuille.ok) return { statut: "BLOCKED", grund: feuille.grund };
    // 1. le code inconnu.
    const unbekannt = await scanCode(page, "M-ZZZZ99");
    // 2. le code de la carte.
    let bekannt = null;
    if (unbekannt.ok && unbekannt.zustand.scanOffen) bekannt = await scanCode(page, ziel.code);
    const offenNach = await page.evaluate(() => ({
      scan: !!document.querySelector(".modal-bg .modal.schmal"),
      sheet: !!document.querySelector(".modal.mat-aktion-sheet"),
    }));
    await sheetSchliessen(page);
    await scanSchliessen(page);
    await warten(400);

    const lu = { artikel: ziel.name, code: ziel.code, feuille: feuille.feuille,
      unbekannt: unbekannt.ok ? { toasts: unbekannt.toasts, zustand: unbekannt.zustand } : unbekannt,
      bekannt: bekannt && bekannt.ok ? { toasts: bekannt.toasts, zustand: bekannt.zustand } : bekannt,
      offenNach,
      doppelscan: "non jouable a la saisie manuelle : la memoire des 5 s est un useRef de MaterialScan, et la feuille est demontee des qu un code est reconnu" };
    if (!feuille.feuille || !feuille.feuille.feld) {
      return { statut: "BLOCKED", lu, grund: "la feuille de scan ne porte pas son champ de saisie manuelle du code" };
    }
    if (!unbekannt.ok) return { statut: "FAIL", lu, grund: `code inconnu : ${unbekannt.grund}` };
    if (!unbekannt.zustand.scanOffen || unbekannt.zustand.sheetOffen) {
      return { statut: "FAIL", lu, grund: "un code inconnu a ouvert une fiche ou ferme la feuille : il devait etre refuse en restant sur place" };
    }
    // Le TYPE porte le verdict, pas la simple presence d un message : le texte
    // est traduit, mais un refus est un « err ». La boite a ete videe juste
    // avant le clic (`scanCode`), donc ce qu on lit ici n appartient qu a lui.
    if (!unbekannt.toasts.some((t) => t.typ === "err")) {
      return { statut: "FAIL", lu,
        grund: `un code inconnu n a produit AUCUN message d erreur : le refus ne dit pas son motif ; la feuille a emis ${
          unbekannt.toasts.length ? unbekannt.toasts.map((t) => `${t.typ || "sans type"}:${t.text}`).join(" · ") : "rien du tout"}` };
    }
    if (!bekannt || !bekannt.ok) {
      return { statut: "FAIL", lu, grund: bekannt ? bekannt.grund : "le second code n a pas ete saisi" };
    }
    if (!bekannt.zustand.sheetOffen) {
      return { statut: "FAIL", lu, grund: `le code « ${ziel.code} », lu sur la carte de « ${ziel.name} », n a ouvert aucune fiche d article` };
    }
    if (!String(bekannt.zustand.sheetKopf || "").includes(ziel.name)) {
      return { statut: "FAIL", lu, grund: `le code « ${ziel.code} » a ouvert « ${bekannt.zustand.sheetKopf} » au lieu de « ${ziel.name} »` };
    }
    if (bekannt.zustand.scanOffen) {
      return { statut: "FAIL", lu, grund: "la feuille de scan reste ouverte derriere la fiche qu elle vient d ouvrir" };
    }
    return { statut: "PASS", lu };
  },

  // ============================================================
  //  S99 · Material-QR › Artikel : Ausgeben (sortie directe).
  //
  //  LE geste central du module, et la seule ecriture de ce lot qui sorte
  //  vraiment du materiel. Le couple article × Baustelle est choisi pour
  //  n emporter aucune remise du monde joue (voir `paarWaehlen`).
  //
  //  Trois preuves, pas une :
  //   1. le Journal relit la ligne « ➡ Ausgabe » avec l article, la Menge,
  //      la Baustelle, le destinataire et NOTRE Notiz ;
  //   2. l ECHTZEIT-ÜBERSICHT porte la position au nom du porteur ;
  //   3. le stock du Lager de la carte a BAISSE d autant.
  //  La fiche du document note que ce geste n ecrit PAS au Verlauf universel
  //  (`ausgabe_gebucht` n a aucune entree dans AKTION_LABEL) : on ne va donc
  //  pas l y chercher, et le rapport le redit.
  // ============================================================
  "material-ausgeben-direkt": async (page, o, g) => {
    const auf = await zumQr(page, o);
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };
    const paar = await unserPaar(page, o, g);
    if (!paar.ok) return { statut: "BLOCKED", grund: paar.grund, lu: { karten: paar.karten || null } };
    const menge = 3;
    const gebucht = await ausgabeBuchen(page, g, paar.paar, { menge, uebergabe: "direkt" });
    if (!gebucht.ok) {
      return { statut: (gebucht.gesperrt || gebucht.blockiert) ? "BLOCKED" : "FAIL",
        lu: { paar: paar.paar, vorKlick: gebucht.vorKlick || null }, grund: gebucht.grund };
    }
    const journal = await qrReiter(page, QR.journal);
    if (!journal.ok) return { statut: "BLOCKED", lu: { paar: paar.paar, gebucht }, grund: journal.grund };
    const passt = (z) => z.aktion.startsWith("➡") && z.material === paar.paar.artikel
      && z.baustelle === paar.paar.baustelle && z.empfaenger === paar.paar.empfaenger
      && Number(String(z.menge).replace(",", ".")) === menge && z.doku.includes(notizVon(g));
    const { treffer, gewartet_s } = await journalAbwarten(page, passt, 25);
    await qrReiter(page, QR.uebersicht);
    await warten(900);
    const echt = await echtzeitLesen(page);
    const zeileEcht = (echt || []).find((r) => r.material.includes(paar.paar.artikel)
      && r.baustelle === paar.paar.baustelle && r.empfaenger === paar.paar.empfaenger);

    const lu = { paar: paar.paar, menge,
      stand: gebucht.stand, buchen: gebucht.buchen, gewartet_s,
      journal: treffer[0] || null, echtzeit: zeileEcht || null,
      toasts: gebucht.toasts,
      verlauf_universel: "hors portee : bewegungBuchen n appelle pas logEreignis (fiche S99)" };
    if (!treffer.length) {
      return { statut: "FAIL", lu,
        grund: `le Journal ne relit pas l Ausgabe posee (attendu ${menge} × ${paar.paar.artikel} → ${paar.paar.baustelle} / ${paar.paar.empfaenger})` };
    }
    if (!zeileEcht) {
      return { statut: "FAIL", lu, grund: "l ECHTZEIT-ÜBERSICHT ne porte aucune ligne pour ce couple et ce porteur apres l Ausgabe" };
    }
    const v = gebucht.stand.vorher, nn = gebucht.stand.nachher;
    if (!v || !nn || v.imLager - nn.imLager !== menge) {
      return { statut: "FAIL", lu,
        grund: `le stock du Lager n a pas baisse de ${menge} : ${v && v.imLager} puis ${nn && nn.imLager}` };
    }
    return { statut: "PASS", lu };
  },

  // ============================================================
  //  S99 · Material-QR › Artikel : « am Ausgabeort ablegen ».
  //
  //  Ce qui distingue le depot de la remise en main propre tient en deux
  //  faits d ecran, et on les joue tous les deux :
  //   1. AVANT la photo, la serrure du bouton NOMME ce qui manque (« Fehlt:
  //      Foto des Ablageorts », S41) : on relit le motif ET le bouton ferme ;
  //   2. APRES l ecriture, la marchandise n est pas « arrivee » mais « en
  //      route » : l ECHTZEIT-ÜBERSICHT lui donne sa propre ligne, dont le
  //      dernier mouvement porte « (Depot) » (logic.js l.1325) et dont la
  //      pastille n est pas verte.
  // ============================================================
  "material-ausgeben-depot": async (page, o, g) => {
    const auf = await zumQr(page, o);
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };
    const paar = await unserPaar(page, o, g);
    if (!paar.ok) return { statut: "BLOCKED", grund: paar.grund };
    const menge = 2;
    const gebucht = await ausgabeBuchen(page, g, paar.paar, { menge, uebergabe: "depot" });
    if (!gebucht.ok) {
      return { statut: (gebucht.gesperrt || gebucht.blockiert) ? "BLOCKED" : "FAIL",
        lu: { paar: paar.paar, vorFoto: gebucht.vorFoto || null, vorKlick: gebucht.vorKlick || null },
        grund: gebucht.grund };
    }
    const journal = await qrReiter(page, QR.journal);
    if (!journal.ok) return { statut: "BLOCKED", lu: { paar: paar.paar }, grund: journal.grund };
    const passt = (z) => z.aktion.startsWith("➡") && z.material === paar.paar.artikel
      && z.baustelle === paar.paar.baustelle && z.doku.includes(notizVon(g))
      && Number(String(z.menge).replace(",", ".")) === menge;
    const { treffer, gewartet_s } = await journalAbwarten(page, passt, 25);
    await qrReiter(page, QR.uebersicht);
    await warten(900);
    const echt = await echtzeitLesen(page);
    const unterwegs = (echt || []).find((r) => r.material.includes(paar.paar.artikel)
      && r.baustelle === paar.paar.baustelle && /Depot/i.test(r.letzteBewegung));

    const sperrgrund = ((gebucht.vorFoto && gebucht.vorFoto.warnungen) || []).join(" | ")
      + " " + ((gebucht.vorFoto && gebucht.vorFoto.buchen && gebucht.vorFoto.buchen.titel) || "");
    const sperrKnopf = gebucht.vorFoto && gebucht.vorFoto.buchen;
    // LE MOTIF D UNE SERRURE REPREND LE LIBELLE DU CHAMP QUI MANQUE
    // (MaterialAktionSheet.jsx l.142-154 : « Fehlt: <libelle> »). On releve ce
    // libelle A L ECRAN, dans le `label` du champ de fichier, et on verifie
    // que le motif le contient : chercher « Foto » ou « Ablage » en dur
    // faisait rougir l ancre des que le compte tournait dans une autre langue.
    const dateiLabel = (gebucht.vorFoto && gebucht.vorFoto.dateiLabel) || "";
    const lu = { paar: paar.paar, menge, foto: gebucht.foto,
      ohne_foto: { warnungen: (gebucht.vorFoto && gebucht.vorFoto.warnungen) || [],
        buchen: sperrKnopf, feldLabel: dateiLabel, feldDa: !!(gebucht.vorFoto && gebucht.vorFoto.datei) },
      mit_foto: { dateiName: gebucht.vorKlick && gebucht.vorKlick.dateiName,
        warnungen: (gebucht.vorKlick && gebucht.vorKlick.warnungen) || [],
        buchen: gebucht.vorKlick && gebucht.vorKlick.buchen },
      journal: treffer[0] || null, gewartet_s, echtzeit_unterwegs: unterwegs || null,
      stand: gebucht.stand, toasts: gebucht.toasts };
    if (!(gebucht.vorFoto && gebucht.vorFoto.datei)) {
      return { statut: "FAIL", lu,
        grund: "le mode « am Ausgabeort ablegen » ne fait apparaitre AUCUN champ de fichier dans le formulaire : la photo du lieu de depot n est pas demandee" };
    }
    if (!sperrKnopf || !sperrKnopf.gesperrt) {
      return { statut: "FAIL", lu,
        grund: "sans photo, le bouton de validation etait OUVERT : la photo du lieu de depot n est pas exigee a l ecran" };
    }
    if (!dateiLabel) {
      return { statut: "FAIL", lu,
        grund: "le champ de la photo n a AUCUN libelle a l ecran : le motif de la serrure ne peut nommer aucune case a remplir" };
    }
    // 24.09.2026 (contre-verification, tour 4) — CAPITALES CSS, PAS UN SILENCE
    // DE LA SERRURE. `dateiLabel` vient de `.closest("label.lbl").innerText` :
    // la classe `.lbl` MET EN CAPITALES (memoire du 23.09, "capitales CSS"),
    // et l ecran relit « FOTO DES ABLAGEORTS ». `sperrgrund` vient du `title`
    // du bouton (attribut brut, jamais transforme par le CSS) : « Fehlt: Foto
    // des Ablageorts », casse naturelle de `tt()`. Le `.includes()` case-
    // sensible comparait donc une capture d ecran a une capture d attribut, et
    // rougissait un motif qui NOMME deja le bon champ. On compare en capitales
    // des deux cotes, jamais le texte brut, jamais un mot francais en dur.
    if (!sperrgrund.toUpperCase().includes(dateiLabel.toUpperCase())) {
      return { statut: "FAIL", lu,
        grund: `le bouton ferme ne NOMME pas le champ manquant : le champ s appelle « ${dateiLabel} » et le motif dit « ${sperrgrund.trim() || "rien"} »` };
    }
    const nachFoto = gebucht.vorKlick && gebucht.vorKlick.buchen;
    if (!nachFoto || nachFoto.gesperrt) {
      return { statut: "FAIL", lu,
        grund: `la photo posee, le bouton reste ferme : « ${(nachFoto && nachFoto.titel) || "sans motif"} » — la serrure ne parlait donc pas de la photo` };
    }
    if (!treffer.length) {
      return { statut: "FAIL", lu, grund: `le Journal ne relit pas l Ausgabe deposee (${menge} × ${paar.paar.artikel} → ${paar.paar.baustelle})` };
    }
    if (!unterwegs) {
      return { statut: "FAIL", lu,
        grund: "l ECHTZEIT-ÜBERSICHT ne porte aucune ligne « (Depot) » pour ce couple : la remise differee se lit comme une remise arrivee" };
    }
    if (/gruen/.test(unterwegs.status.klasse)) {
      return { statut: "FAIL", lu, grund: `la ligne de la remise non repondue porte une pastille VERTE (« ${unterwegs.status.text} ») : rien n a encore ete confirme` };
    }
    const v = gebucht.stand.vorher, nn = gebucht.stand.nachher;
    if (!v || !nn || v.imLager - nn.imLager !== menge) {
      return { statut: "FAIL", lu, grund: `le materiel depose doit quitter le Lager immediatement : ${v && v.imLager} puis ${nn && nn.imLager} (attendu -${menge})` };
    }
    return { statut: "PASS", lu };
  },

  // ============================================================
  //  S99 · Material-QR › Artikel : Zurücknehmen (retour au comptoir).
  //
  //  Le n°394 veut que le plafond PARLE AVANT le clic : on demande donc
  //  d abord une quantite impossible et on relit le bandeau (« gewählt X,
  //  möglich Y, zu viel Z ») et le bouton ferme, puis on repose la bonne
  //  quantite et on ecrit. La preuve est la ligne « ↩ Rückgabe » du Journal,
  //  dont la colonne Empfänger dit « Lager » (un retour n a pas de
  //  destinataire), et le stock qui remonte d autant.
  // ============================================================
  "material-zuruecknehmen-direkt": async (page, o, g) => {
    const auf = await zumQr(page, o);
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };
    const bereit = await sorgeFuerAusgabe(page, o, g, { menge: 2, uebergabe: "direkt" });
    if (!bereit.ok) return { statut: "BLOCKED", grund: bereit.grund };
    const paar = bereit.paar;
    const menge = 1;
    const zurueck = await rueckgabeBuchen(page, g, paar, { menge, pruefePlafond: true });
    if (!zurueck.ok) {
      return { statut: "FAIL", lu: { paar, moeglich: zurueck.moeglich, zuViel: zurueck.zuViel || null,
        vorKlick: zurueck.vorKlick || null }, grund: zurueck.grund };
    }
    const journal = await qrReiter(page, QR.journal);
    if (!journal.ok) return { statut: "BLOCKED", lu: { paar }, grund: journal.grund };
    const passt = (z) => z.aktion.startsWith("↩") && z.material === paar.artikel
      && z.baustelle === paar.baustelle && z.doku.includes(notizVon(g))
      && Number(String(z.menge).replace(",", ".")) === menge;
    const { treffer, gewartet_s } = await journalAbwarten(page, passt, 25);

    const lu = { paar, menge, precondition: bereit.wie, moeglich: zurueck.moeglich,
      plafond: zurueck.zuViel, buchen: zurueck.buchen, stand: zurueck.stand,
      journal: treffer[0] || null, gewartet_s, toasts: zurueck.toasts };
    if (zurueck.zuViel) {
      const gesperrt = zurueck.zuViel.buchen && zurueck.zuViel.buchen.gesperrt;
      const gesagt = (zurueck.zuViel.warnungen || []).join(" | ")
        + " " + ((zurueck.zuViel.buchen && zurueck.zuViel.buchen.titel) || "");
      if (!gesperrt) {
        return { statut: "FAIL", lu, grund: `une Menge superieure au plafond laisse le bouton « ✓ Zurücknehmen » OUVERT (n°394) : ${gesagt || "aucun mot"}` };
      }
      if (!/\d/.test(gesagt)) {
        return { statut: "FAIL", lu, grund: `le refus du plafond ne CHIFFRE rien : « ${gesagt || "aucun mot"} »` };
      }
    }
    if (!treffer.length) {
      return { statut: "FAIL", lu, grund: `le Journal ne relit pas la Rückgabe posee (${menge} × ${paar.artikel} depuis ${paar.baustelle})` };
    }
    const v = zurueck.stand.vorher, nn = zurueck.stand.nachher;
    if (!v || !nn || nn.imLager - v.imLager !== menge) {
      return { statut: "FAIL", lu, grund: `le stock du Lager n a pas remonte de ${menge} : ${v && v.imLager} puis ${nn && nn.imLager}` };
    }
    return { statut: "PASS", lu };
  },

  // ============================================================
  //  S100 · « ✕ Ganze Position stornieren » ET « ↩ Storno » du Journal.
  //
  //  La fiche nomme DEUX portees du meme geste, et le n°261 les a separees
  //  pour cette raison meme : la carte ferme TOUTES les remises encore
  //  dehors du couple, la ligne du Journal n en ferme qu UNE. Les deux se
  //  jouent ici, dans cet ordre, et PASS exige les deux.
  //
  //  La carte visee est la NOTRE, jamais une du monde : elle porte le couple
  //  que `paarWaehlen` a choisi precisement parce qu aucune carte ne le
  //  portait, et elle se reconnait par EGALITE du nom et de la Baustelle
  //  (`kartenZuPaar`), apres retrait des pictogrammes. Si deux cartes
  //  repondent, on s arrete : un geste sans retour ne se joue pas sur « la
  //  premiere ». Le mot « STORNIEREN » se relit dans le placeholder de la
  //  boite, jamais ecrit en dur : `tt` le traduit.
  //
  //  Le statut se lit dans la PASTILLE `.wchip.mv-storno` de la ligne et
  //  dans la CLASSE `storniert` de son `tr` ; jamais dans le bouton qui
  //  PROPOSE le Storno. Le motif tape se relit dans le `title` de cette
  //  pastille et dans la Notiz de la contre-ecriture.
  // ============================================================
  "material-storno-position": async (page, o, g) => {
    const auf = await zumQr(page, o);
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };
    const bereit = await sorgeFuerAusgabe(page, o, g, { menge: 2, uebergabe: "direkt" });
    if (!bereit.ok) return { statut: "BLOCKED", grund: bereit.grund };
    const paar = bereit.paar;
    // La fiche insiste : le geste ferme PLUSIEURS remises d un coup. On en
    // pose donc une seconde si nous n en avons qu une dehors.
    let offen = await unsereZeilen(page, g, { typ: "➡", storniert: false });
    if (offen.ok && offen.unsere.length < 2) {
      const zweite = await ausgabeBuchen(page, g, paar, { menge: 1, uebergabe: "direkt" });
      if (!zweite.ok) return { statut: "BLOCKED", lu: { paar }, grund: `impossible de poser la seconde remise : ${zweite.grund}` };
      offen = await unsereZeilen(page, g, { typ: "➡", storniert: false });
    }
    const vorher = offen.ok ? offen.unsere.map((z) => ({ i: z.i, menge: z.menge, wann: z.wann })) : [];

    // --- A. la carte : la position entiere ---
    const ueb = await qrReiter(page, QR.uebersicht);
    if (!ueb.ok) return { statut: "BLOCKED", lu: { paar, vorher }, grund: ueb.grund };
    await warten(900);
    const positionen = await offenePositionen(page);
    // LA CIBLE SE DESIGNE PAR EGALITE, ET ELLE DOIT ETRE UNIQUE. « ✕ » ferme
    // TOUTES les remises encore dehors d une position : viser par sous-chaine
    // pouvait emporter le materiel du monde joue (« Kabel » pour
    // « Kabeltrommel »), et « la premiere carte qui repond » n est pas une
    // cible. Deux cartes qui repondent = on s arrete.
    const passende = kartenZuPaar(positionen, paar);
    if (passende.length !== 1) {
      return { statut: "BLOCKED", lu: { paar, vorher,
        karten: ((positionen && positionen.karten) || []).map((k) => k.titel) },
        grund: passende.length === 0
          ? `« RÜCKGABEN OFFEN » ne porte aucune carte exactement pour « ${paar.artikel} » sur « ${paar.baustelle} » : la position a fermer n est pas a l ecran`
          : `${passende.length} cartes de « RÜCKGABEN OFFEN » repondent au couple « ${paar.artikel} » × « ${paar.baustelle} » : le geste ferme une position ENTIERE, la recette ne prend pas « la premiere »` };
    }
    const karteVorher = passende[0];
    const idx = karteVorher.i;
    const geklickt = await positionKnopf(page, idx, "✕");
    if (!geklickt.ok) return { statut: "BLOCKED", lu: { paar, karteVorher }, grund: geklickt.grund };
    const boite = await modalAbwarten(page, 12);
    if (!boite) {
      return { statut: "FAIL", lu: { paar, karteVorher },
        grund: "« ✕ Ganze Position stornieren » n a ouvert aucune boite : la portee n est annoncee nulle part" };
    }
    const bestaetigt = await modalBestaetigen(page, { freitext: grundPosition(g), sekunden: 10 });
    if (!bestaetigt.ok) {
      await modalAbbrechen(page);
      return { statut: "FAIL", lu: { paar, karteVorher, boite }, grund: bestaetigt.grund };
    }
    await schreibungenAbwarten(page, 45);
    const toastsA = await toastsHolen(page);

    const journalAuf = await qrReiter(page, QR.journal);
    if (!journalAuf.ok) return { statut: "BLOCKED", lu: { paar, boite }, grund: journalAuf.grund };
    const gestorniert = await journalAbwarten(page,
      (z) => z.aktion.startsWith("➡") && z.doku.includes(notizVon(g)) && z.storniert, 25);
    const gegen = await journalAbwarten(page,
      (z) => z.aktion.startsWith("↩") && z.doku.includes(grundPosition(g)), 15);

    // --- B. la variante du Journal : UNE seule ecriture ---
    //
    // 24.09.2026 (tour 5, BLOCKED « aucune boite ne s est ouverte ») — LA LIGNE
    // VISEE N ETAIT PAS LA REMISE QUI VENAIT D ETRE POSEE. `unsereZeilen` rend
    // TOUTES les Ausgaben non stornees portant « BE-MAT2 <jour> », et le lu du
    // tour 5 le montre : la ligne frappee etait la n° 10 (menge 1), une remise
    // d un tour precedent dont plus rien n etait dehors depuis le Storno de la
    // position, lue avant que la troisieme Ausgabe n ait paru au Journal.
    // « ↩ Storno » calcule son plafond a la seconde du clic sur le stock de la
    // POSITION (MaterialVerfolgung.jsx l.1441-1445) : a 0, il refuse AVANT la
    // question, par le toast « Nichts mehr draußen — bereits zurückgebucht »
    // (n°317) — le toast que material-storno-aufheben a ramasse ensuite. Ce n est
    // pas un defaut de l app : la recette frappait la mauvaise ligne.
    // On releve donc les signatures AVANT la troisieme Ausgabe, on ATTEND au
    // Journal une ligne NOUVELLE (➡, notre Notiz, Menge 1, non stornee), et le
    // clic la retrouve par son CONTENU dans le meme evaluate (`journalKnopf`,
    // `sig`). Le toast eventuel du refus est rendu dans `lu`.
    const sigVon = (z) => ({ wann: z.wann, menge: z.menge, baustelle: z.baustelle, empfaenger: z.empfaenger, doku: z.doku });
    const sigText = (z) => JSON.stringify(sigVon(z));
    const avantB = await unsereZeilen(page, g, { typ: "➡", storniert: false });
    const bekanntB = new Set(((avantB.ok && avantB.unsere) || []).map(sigText));
    const dritte = await ausgabeBuchen(page, g, paar, { menge: 1, uebergabe: "direkt" });
    let zeileB = null, boiteB = null, bestB = null, nachB = null, toastsB = [];
    if (dritte.ok) {
      const jB = await qrReiter(page, QR.journal);
      const neuB = jB.ok
        ? await journalAbwarten(page, (z) => z.aktion.startsWith("➡") && z.doku.includes(notizVon(g)) && !z.storniert
          && Number(String(z.menge).replace(",", ".")) === 1 && !bekanntB.has(sigText(z)), 30)
        : { treffer: [] };
      zeileB = neuB.treffer[0] || null;
      if (zeileB) {
        await toastsHolen(page);
        const klickB = await journalKnopf(page, zeileB.i, "↩", notizVon(g), sigVon(zeileB));
        if (klickB.ok) {
          boiteB = await modalAbwarten(page, 12);
          if (boiteB) bestB = await modalBestaetigen(page, { freitext: grundZeile(g), sekunden: 10 });
          else toastsB = await toastsHolen(page);
        } else { bestB = { ok: false, grund: klickB.grund }; }
        if (bestB && bestB.ok) {
          await schreibungenAbwarten(page, 45);
          nachB = await journalAbwarten(page,
            (z) => z.aktion.startsWith("➡") && z.doku.includes(notizVon(g)) && z.storniert
              && z.marken.some((m) => m.titel.includes(grundZeile(g))), 25);
        }
      }
    }

    await qrReiter(page, QR.uebersicht);
    await warten(900);
    const positionenNach = await offenePositionen(page);
    const nochOffen = kartenZuPaar(positionenNach, paar)[0] || null;

    const lu = { paar, vorher, karte_vorher: karteVorher,
      boite: { titel: boite.titel, text: boite.text, details: boite.details,
        wortVerlangt: boite.wortVerlangt, okLabel: boite.okLabel },
      toasts: toastsA,
      stornierte_zeilen: gestorniert.treffer.map((z) => ({ menge: z.menge, marken: z.marken })),
      gegenbuchung: gegen.treffer[0] || null,
      gewartet_s: gestorniert.gewartet_s,
      variante_journal: { dritte_ausgabe: dritte.ok,
        zeile: zeileB ? { i: zeileB.i, menge: zeileB.menge, wann: zeileB.wann } : null,
        lignes_connues_avant: bekanntB.size,
        boite: boiteB ? { titel: boiteB.titel, text: boiteB.text, details: boiteB.details,
          wortVerlangt: boiteB.wortVerlangt } : null,
        toasts_sans_boite: toastsB,
        bestaetigt: bestB ? bestB.ok : null,
        relu: nachB ? (nachB.treffer[0] || null) : null },
      karte_nachher: nochOffen || "la position n est plus dans RÜCKGABEN OFFEN" };

    if (!boite.wortVerlangt) {
      return { statut: "FAIL", lu, grund: "la boite du Storno de position n exige AUCUN mot de confirmation, alors qu elle ferme plusieurs remises d un coup" };
    }
    if (!boite.details || !/×|x\s/i.test(boite.details)) {
      return { statut: "FAIL", lu, grund: `la boite n ECRIT pas les remises visees avant le geste (n°261) : details « ${boite.details}` };
    }
    if (!gestorniert.treffer.length) {
      return { statut: "FAIL", lu, grund: "apres le Storno de position, aucune de nos Ausgaben ne porte la marque « storniert » dans le Journal" };
    }
    const mitGrund = gestorniert.treffer.filter((z) => z.marken.some((m) => m.titel.includes(grundPosition(g))));
    if (!mitGrund.length) {
      return { statut: "FAIL", lu, grund: "la pastille « storniert » ne porte pas le motif tape dans son `title` : le motif obligatoire n est relu nulle part" };
    }
    if (!gegen.treffer.length) {
      return { statut: "FAIL", lu, grund: "aucune Rückgabe compensatoire au Journal : le materiel n est pas revenu au Lager" };
    }
    if (!dritte.ok) {
      return { statut: "BLOCKED", lu, grund: `la variante « ↩ Storno » du Journal n a pas pu etre jouee : impossible de poser la remise qu elle doit annuler (${dritte.grund})` };
    }
    if (!zeileB) {
      return { statut: "BLOCKED", lu, grund: "la variante « ↩ Storno » du Journal n a pas pu etre jouee : la remise posee (➡, Menge 1, notre Notiz) ne parait pas comme ligne NOUVELLE au Journal en 30 s" };
    }
    if (!bestB || !bestB.ok) {
      return { statut: "BLOCKED", lu, grund: `la variante « ↩ Storno » du Journal n a pas abouti : ${(bestB && bestB.grund)
        || `aucune boite ne s est ouverte${toastsB.length ? ` — l ecran a dit : ${toastsB.map((t) => `${t.typ}: ${t.text}`).join(" | ")}` : ""}`}` };
    }
    if (!nachB || !nachB.treffer.length) {
      return { statut: "FAIL", lu, grund: "la ligne visee par « ↩ Storno » ne porte pas la marque « storniert » avec le motif tape" };
    }
    return { statut: "PASS", lu };
  },

  // ============================================================
  //  S100 · QR-Verfolgung › Journal : « ↺ Storno aufheben ».
  //
  //  Le bouton n existe que sur une ecriture DEJA stornee : la precondition
  //  se fabrique donc ici si aucune des notres ne l est. La porte verifie
  //  trois choses (la contre-ecriture encore la, la quantite au Lager, le
  //  mois du Storno) ; la preuve d ecran en verifie trois autres :
  //   1. la ligne ne porte plus la marque « storniert » ;
  //   2. elle porte la pastille « ↺ Storno aufgehoben » dont le `title`
  //      redit le motif tape ;
  //   3. la contre-ecriture du Storno a DISPARU du Journal, et la position
  //      est revenue dans « RÜCKGABEN OFFEN » : le materiel est de nouveau
  //      dehors, ce qui est exactement ce que la fonction promet.
  //  La troisieme preuve ne se saute plus toute seule : si aucune
  //  contre-ecriture n est identifiable AVANT le geste, l ancre rend BLOCKED
  //  en le disant, au lieu d accorder un PASS sans elle.
  // ============================================================
  "material-storno-aufheben": async (page, o, g) => {
    const auf = await zumQr(page, o);
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };
    const bereit = await sorgeFuerAusgabe(page, o, g, { menge: 2, uebergabe: "direkt" });
    if (!bereit.ok) return { statut: "BLOCKED", grund: bereit.grund };
    const paar = bereit.paar;

    // 1. une ecriture stornee a nous, sinon on en fabrique une.
    let storniert = await unsereZeilen(page, g, { typ: "➡", storniert: true });
    const vorbereitung = { schon_storniert: storniert.ok ? storniert.unsere.length : 0 };
    if (!storniert.ok || !storniert.unsere.length) {
      const frisch = await unsereZeilen(page, g, { typ: "➡", storniert: false });
      if (!frisch.ok || !frisch.unsere.length) {
        return { statut: "BLOCKED", lu: { paar, vorbereitung }, grund: "aucune Ausgabe a nous au Journal : rien a storner puis a lever" };
      }
      const klick = await journalKnopf(page, frisch.unsere[0].i, "↩", notizVon(g));
      if (!klick.ok) return { statut: "BLOCKED", lu: { paar, vorbereitung }, grund: `precondition : ${klick.grund}` };
      const b = await modalAbwarten(page, 12);
      if (!b) return { statut: "BLOCKED", lu: { paar, vorbereitung }, grund: "precondition : « ↩ Storno » n a ouvert aucune boite" };
      const ok = await modalBestaetigen(page, { freitext: grundZeile(g), sekunden: 10 });
      if (!ok.ok) { await modalAbbrechen(page); return { statut: "BLOCKED", lu: { paar, vorbereitung }, grund: `precondition : ${ok.grund}` }; }
      await schreibungenAbwarten(page, 45);
      const wieder = await journalAbwarten(page,
        (z) => z.aktion.startsWith("➡") && z.doku.includes(notizVon(g)) && z.storniert, 25);
      if (!wieder.treffer.length) {
        return { statut: "BLOCKED", lu: { paar, vorbereitung }, grund: "precondition : la remise stornee ne se relit pas comme telle au Journal" };
      }
      storniert = { ok: true, unsere: wieder.treffer };
      vorbereitung.fabrique = true;
    }
    const ziel = storniert.unsere[0];
    const gegenVorher = (await journalLesen(page) || [])
      .filter((z) => z.aktion.startsWith("↩") && (z.doku.includes(grundZeile(g)) || z.doku.includes(grundPosition(g)))).length;

    // 2. le geste. La marque est verifiee DANS le clic : « ↺ » est offert a
    //    toute ligne stornee du monde (MaterialVerfolgung.jsx l.1474-1476), et
    //    lever le Storno de quelqu un d autre remettrait dehors du materiel
    //    qu on avait volontairement annule.
    // 24.09.2026 — la ligne se retrouve par son CONTENU au moment du clic, et
    // c est ELLE, et elle seule, que la relecture juge ensuite : une ligne
    // levee par un tour precedent porte deja une pastille « ↺ Storno
    // aufgehoben » au MEME motif (« BE-MAT2 Aufhebung <jour> ») et suffisait,
    // tant qu on cherchait « une ligne a nous levee », a faire un vert sans
    // geste.
    const zielSig = { wann: ziel.wann, menge: ziel.menge, baustelle: ziel.baustelle, empfaenger: ziel.empfaenger, doku: ziel.doku };
    const dieselbe = (z) => z.wann === ziel.wann && z.menge === ziel.menge && z.baustelle === ziel.baustelle
      && z.empfaenger === ziel.empfaenger && z.aktion.startsWith("➡");
    // L horloge de la page repart a 10:00 a chaque lauf : une ligne d un tour
    // precedent peut porter la MEME minute, la meme quantite et la meme pastille.
    // On compte donc, AVANT le geste, les lignes de cette signature deja levees
    // par notre motif ; la preuve est qu il y en a UNE DE PLUS apres.
    const levee = (z) => dieselbe(z) && z.doku.includes(notizVon(g)) && !z.storniert
      && z.chips.some((c) => c.titel.includes(grundAufheben(g)));
    const leveesVorher = (await journalLesen(page) || []).filter(levee).length;
    const klick = await journalKnopf(page, ziel.i, "↺", notizVon(g), zielSig);
    if (!klick.ok) {
      return { statut: "BLOCKED", lu: { paar, vorbereitung, zeile: ziel },
        grund: `la ligne stornee n offre pas « ↺ Storno aufheben » : ${klick.grund}` };
    }
    const boite = await modalAbwarten(page, 12);
    if (!boite) {
      return { statut: "FAIL", lu: { paar, vorbereitung, zeile: ziel },
        grund: "« ↺ Storno aufheben » n a ouvert aucune boite : le motif obligatoire n est demande nulle part" };
    }
    const bestaetigt = await modalBestaetigen(page, { freitext: grundAufheben(g), sekunden: 10 });
    if (!bestaetigt.ok) {
      await modalAbbrechen(page);
      return { statut: "FAIL", lu: { paar, vorbereitung, zeile: ziel, boite }, grund: bestaetigt.grund };
    }
    await schreibungenAbwarten(page, 45);
    const toasts = await toastsHolen(page);

    // 3. la relecture : UNE ligne levee de plus, a cette signature.
    const befreit = { treffer: [], gewartet_s: null };
    {
      const t0 = Date.now();
      for (;;) {
        const alle = (await journalLesen(page)) || [];
        const l = alle.filter(levee);
        if (l.length > leveesVorher || Date.now() - t0 > 25000) {
          befreit.treffer = l.length > leveesVorher ? l : [];
          befreit.gewartet_s = Math.round((Date.now() - t0) / 100) / 10;
          break;
        }
        await warten(1000);
      }
    }
    const alleZeilen = await journalLesen(page);
    const gegenNachher = (alleZeilen || [])
      .filter((z) => z.aktion.startsWith("↩") && (z.doku.includes(grundZeile(g)) || z.doku.includes(grundPosition(g)))).length;
    await qrReiter(page, QR.uebersicht);
    await warten(900);
    const positionen = await offenePositionen(page);
    const karte = kartenZuPaar(positionen, paar)[0] || null;

    const lu = { paar, vorbereitung, zeile_vorher: { menge: ziel.menge, marken: ziel.marken },
      boite: { titel: boite.titel, text: boite.text, details: boite.details, okLabel: boite.okLabel,
        motifVerlangt: boite.freitext },
      toasts, gewartet_s: befreit.gewartet_s,
      zeile_nachher: befreit.treffer[0] || null,
      levees_de_cette_signature: { vorher: leveesVorher, nachher: befreit.treffer.length || leveesVorher },
      gegenbuchungen: { vorher: gegenVorher, nachher: gegenNachher },
      position_wieder_offen: karte || null,
      rest: `ce geste REMET le materiel dehors : ${ziel.menge} × ${paar.artikel} restent sur ${paar.baustelle} apres le lauf` };
    if (!boite.freitext) {
      return { statut: "FAIL", lu, grund: "la boite de la levee ne demande AUCUN motif, alors que la fiche le declare obligatoire" };
    }
    if (!befreit.treffer.length) {
      return { statut: "FAIL", lu,
        grund: "apres la levee, la ligne ne se relit ni sans sa marque « storniert » ni avec la pastille « ↺ Storno aufgehoben » portant le motif tape" };
    }
    // UNE PRECONDITION N EST PAS UN VERDICT. Le garde « et gegenVorher > 0 »
    // desarmait EN SILENCE la troisieme preuve annoncee par l en-tete : quand
    // aucune contre-ecriture n etait identifiee avant le geste, le PASS etait
    // accorde sans elle, et rien au rapport ne disait qu elle avait ete
    // sautee. Sans mesure d avant, on ne conclut pas : on BLOQUE.
    if (gegenVorher === 0) {
      return { statut: "BLOCKED", lu,
        grund: "impossible de mesurer la disparition de la contre-ecriture : aucune Rückgabe portant notre motif de Storno n etait identifiable au Journal AVANT la levee" };
    }
    if (gegenNachher !== gegenVorher - 1) {
      return { statut: "FAIL", lu,
        grund: `la levee devait retirer EXACTEMENT une contre-ecriture du Journal : ${gegenVorher} avant, ${gegenNachher} apres (attendu ${gegenVorher - 1}) — le materiel serait compte deux fois` };
    }
    if (!karte) {
      return { statut: "FAIL", lu,
        grund: `la position ${paar.artikel} / ${paar.baustelle} n est pas revenue dans « RÜCKGABEN OFFEN » : la levee n a pas remis le materiel dehors` };
    }
    return { statut: "PASS", lu };
  },
};

// ============================================================
//  LE SEMOIR DE L UEBERGABE : HORS DES ANCRES, JOUE PAR LE CONDUCTEUR.
//
//  POURQUOI (24.09.2026, tour 4). Quatre ancres attendent une remise « am
//  Ausgabeort ablegen » NON REPONDUE, adressee a un salarie :
//   · mitarbeiter-material-uebergabe (profil mitarbeiter, sous m01) — BLOCKED
//     « aucune remise en attente 30 s apres l ouverture » ;
//   · material-ma-uebergabe-bestaetigen (ce document, rejoue sous m01) — la
//     MEME fonction, vue du cote Material ;
//   · material-ma-rueckgabe-einreichen / material-ma-mein-verlauf en aval,
//     une fois la remise acceptee.
//  Le conducteur joue mitarbeiter AVANT material (be-treiben.mjs, l ordre
//  « les fournisseurs d abord ») : sans semoir, le lot material qui la
//  depose (material-ausgeben-depot) arrive TOUJOURS trop tard pour le tour du
//  salarie qui la consomme. Meme geste que `kraftstoff-saat`
//  (be/mitarbeiter-2.mjs) : la table SAAT se joue en tete de tour, hors des
//  469, avant tous les profils.
//
//  LA FORME. Idempotent par la marque `notizVon(g)` au Journal : si une
//  remise « ➡ » a notre marque existe deja (quel que soit son etat — deja
//  repondue par un tour precedent, ou encore en attente), elle est RELUE,
//  rien n est repose. Sinon, meme porte que `material-ausgeben-depot`
//  (`unserPaar` + `ausgabeBuchen(...,{uebergabe:"depot"})`) : une Ausgabe
//  « am Ausgabeort ablegen » avec photo, adressee au meme couple
//  article × Baustelle × Empfänger que le reste du lot. PASS : la marque
//  se relit au Journal apres le rechargement (ou deja la en arrivant).
// ============================================================
export const SAAT = {
  "material-uebergabe-saat": async (page, o, g) => {
    // L ecran, puis l onglet 🕓 Journal. Une barre qui DISPARAIT entre les
    // deux (page renaviguee) fait refaire le chemin UNE fois ; le motif du
    // premier essai reste dans `lu`.
    const zumJournal = async () => {
      const auf = await zumQr(page, o);
      if (!auf.ok) return { ok: false, grund: auf.grund };
      const r = await qrReiter(page, QR.journal);
      return r.ok ? { ok: true } : { ok: false, leer: !!r.leer, grund: r.grund };
    };
    let weg = await zumJournal();
    const erster = weg.ok ? null : weg.grund;
    if (!weg.ok && weg.leer) weg = await zumJournal();
    if (!weg.ok) return { statut: "BLOCKED", lu: erster ? { erster_versuch: erster } : null, grund: weg.grund };
    // UNE ABSENCE LUE TROP TOT NE PROUVE RIEN : la marque se cherche dans un
    // Journal qui a parle (au moins une ligne, 240 s au plus). Un Journal
    // reste muet 240 s ne prouve pas l absence : rien n est depose (plus bas).
    const gesprochen = await abwarten(page, () => {
      const t = document.querySelector("table.tbl.mv-journal");
      return t && t.querySelectorAll("tbody tr").length ? { zeilen: t.querySelectorAll("tbody tr").length } : null;
    }, null, QR_SEK);
    const avant = await journalLesen(page).catch(() => null);
    if (!avant) return { statut: "BLOCKED", grund: "le Journal ne rend aucune table `table.tbl.mv-journal`" };
    const dejaLa = avant.find((z) => z.aktion.startsWith("➡") && z.doku.includes(notizVon(g)));
    if (dejaLa) {
      return { statut: "PASS", lu: { wiedergelesen: true, zeile: dejaLa } };
    }
    if (!gesprochen) {
      // Rien ne distingue alors « pas de remise a nous » de « Journal pas
      // encore charge » : on ne depose pas un doublon sur une lecture muette.
      return { statut: "BLOCKED", lu: { zeilen: avant.length },
        grund: `le Journal de Material-QR n a rendu aucune ligne en ${QR_SEK} s : l absence de la marque « ${notizVon(g)} » n est pas prouvee, rien n est depose` };
    }

    const paar = await unserPaar(page, o, g);
    if (!paar.ok) return { statut: "BLOCKED", grund: paar.grund };
    const menge = 2;
    const gebucht = await ausgabeBuchen(page, g, paar.paar, { menge, uebergabe: "depot" });
    if (!gebucht.ok) {
      return { statut: (gebucht.gesperrt || gebucht.blockiert) ? "BLOCKED" : "FAIL",
        lu: { paar: paar.paar, vorFoto: gebucht.vorFoto || null }, grund: gebucht.grund };
    }
    const passt = (z) => z.aktion.startsWith("➡") && z.material === paar.paar.artikel
      && z.baustelle === paar.paar.baustelle && z.doku.includes(notizVon(g));
    // 24.09.2026 — `ausgabeBuchen` rend la main sur l onglet 📦 Artikel
    // (`qrReiter(page, QR.artikel)`, fin de la fonction) : le Journal lu
    // ensuite SANS y revenir ne rendait aucune table, et ce chemin (jamais
    // encore joue : tour 5 BLOCKED avant, tour 6 « deja la ») aurait rendu
    // FAIL sur une remise bien posee. On revient au Journal d abord.
    const retour = await qrReiter(page, QR.journal);
    if (!retour.ok) {
      return { statut: "FAIL", lu: { paar: paar.paar, menge, toasts: gebucht.toasts },
        grund: `l Ausgabe « am Ausgabeort ablegen » est bookee, mais l onglet 🕓 Journal ne s ouvre plus : ${retour.grund}` };
    }
    const { treffer, gewartet_s } = await journalAbwarten(page, passt, QR_SEK);
    if (!treffer.length) {
      return { statut: "FAIL", lu: { paar: paar.paar, menge, gewartet_s },
        grund: `la porte « bewegungBuchen » a ete franchie mais aucune ligne « ➡ » portant la marque « ${notizVon(g)} » ne parait au Journal apres ${gewartet_s}s` };
    }
    // UN rechargement, ecritures parties d abord (l en-tete du SAAT le
    // promettait, le code ne le faisait pas) : la remise doit se relire APRES.
    const schreibungen = await schreibungenAbwarten(page, QR_SEK);
    if (!schreibungen.ok) {
      return { statut: "BLOCKED", lu: { paar: paar.paar, menge, deposee: treffer[0], schreibungen },
        grund: `la remise se relit au Journal, mais ${schreibungen.inFlight} ecriture(s) sont encore en vol apres ${QR_SEK} s : pas de rechargement par-dessus ; le tour suivant la relira (la marque fait relire, pas redeposer)` };
    }
    try { await page.reload({ waitUntil: "networkidle2" }); } catch { /* la relecture suivante tranche */ }
    let nach = await zumJournal();
    if (!nach.ok && nach.leer) nach = await zumJournal();
    if (!nach.ok) {
      return { statut: "FAIL", lu: { paar: paar.paar, menge, deposee: treffer[0], schreibungen },
        grund: `apres le rechargement, le Journal ne se rouvre pas : ${nach.grund}` };
    }
    const relu = await journalAbwarten(page, passt, QR_SEK);
    if (!relu.treffer.length) {
      return { statut: "FAIL", lu: { paar: paar.paar, menge, deposee: treffer[0], schreibungen, gewartet_s: relu.gewartet_s },
        grund: `la ligne « ➡ » marquee « ${notizVon(g)} » se relisait avant le rechargement, plus apres (${relu.gewartet_s} s) : le serveur ne l a pas gardee` };
    }
    return { statut: "PASS", lu: { paar: paar.paar, menge, deposee: relu.treffer[0], vor_neuladen: treffer[0], schreibungen, toasts: gebucht.toasts } };
  },
};

// ============================================================
//  24.09.2026 — LES PORTES DE LA FICHE D ACTION, PRETEES AU LOT material-4.
//
//  La remise « am Ausgabeort ablegen » (depot, photo Pflicht) n est ecrite
//  qu ICI, et elle est prouvee par material-ausgeben-depot : le lot 4 ne la
//  reecrit pas, il l emprunte — pour son semoir « ma-uebergabe-saat » (la
//  remise d essai vers M01) et pour la fenetre de l Austritt (une Ausgabe a
//  l homme que master-mitarbeiter-crud retire). `ausgabeBuchen` accepte pour
//  cela deux options facultatives, `notiz` (la marque de l appelant, au lieu
//  de « BE-MAT2 <jour> ») et `abwGrund` (le motif Pflicht d un destinataire
//  hors plan) ; sans elles, rien ne change pour les ancres de ce lot.
// ============================================================
/** AUDIT DU 08.10.2026 (lot 1) : les Baustellen offertes par le formulaire
 *  ouvert de la fiche, sous les deux formes. Sur la JosanWahl
 *  (MaterialAktionSheet.jsx l.268 en Ausgabe), le rang 0 est l invite
 *  « Baustelle wählen » et le libelle des autres EST le nom. Un <select>
 *  natif garde sa lecture d avant (les valeurs non vides du premier). */
async function sheetBaustellen(page) {
  const hauswahl = await page.evaluate(() => !!document.querySelector(".modal.mat-aktion-sheet .fp-form .jw-knopf"));
  if (!hauswahl) {
    const f = await sheetLesen(page);
    return (((f && f.selects) || [])[0] || { optionen: [] }).optionen.filter(Boolean);
  }
  const o = await wahlOptionenLesen(page, { innerhalb: ".modal.mat-aktion-sheet .fp-form", index: 0 });
  return o.ok ? o.optionen.slice(1).map((x) => x.text).filter(Boolean) : [];
}

export {
  zumQr, qrReiter, QR, QR_SEK, abwarten, artikelSuche, sheetOeffnen, sheetModus, sheetLesen,
  sheetFeld, sheetSchliessen, empfaengerSetzen, ausgabeBuchen, journalLesen, journalAbwarten,
  sheetBaustellen,
};
