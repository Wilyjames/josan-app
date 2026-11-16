// ============================================================
//  V10 · R07 — A3 : LE CYCLE DE VIE D'UN DOCUMENT, ETALON n180.
//
//  "Un document : depose, controle, expire, remplace (le n180 garde :
//  le remplace ne punit plus), supprime." Ce tick rejoue a l'ecran, en
//  PRODUCTION, la regle deja corrigee au code le 16.08 (logic.js
//  laeuftAbListe/maPlanbar, commentaire n180) : "on juge PAR TYPE, on
//  retient l'exemplaire dont la couverture va le PLUS LOIN — l'historique
//  n'a pas a punir — mais si les DEUX exemplaires sont perimes, c'est le
//  PLUS RECENT des deux qui parle, jamais silence total."
//
//  Candidat : P-R01-BUERO (fixture permanente R01, jamais touchee par ce
//  dossier). Type cible : "Arbeitserlaubnis" (Pflicht, valable 2031-12-31,
//  geprueft — R07-PREALABLE.json ; PAS medizinisch — le crayon d'edition
//  existe sur cet ecran, deja prouve par K-0097/r07-a2 sur un autre
//  candidat ; "Bahnarzt-Untersuchung" est ecarte ici : c'est un type
//  medizinisch, sans crayon sur CET ecran — K-0090 l'a montre).
//
//  Geste :
//    1) AVANT : planbar, absent de "WER IST NICHT PLANBAR" et de
//       "LAEUFT DEMNAECHST AB".
//    2) DEPOSER un 2e exemplaire du MEME type, un "historique" deja
//       perime (ausgestelltAm/ablaufAm bien avant aujourd'hui) — a cote
//       de l'exemplaire valable d'origine, jamais a sa place.
//    3) VERIFIER le silence : ni "WER IST NICHT PLANBAR" ni "LAEUFT
//       DEMNAECHST AB" ne citent le candidat — l'historique perime ne
//       punit pas tant qu'un exemplaire valable couvre.
//    4) VERIFIER l'Unterlagenkasten : les DEUX exemplaires du meme type
//       restent visibles distinctement (l'historique n'est pas efface,
//       juste tu).
//    5) EXPIRER l'exemplaire d'origine (edition du crayon), avec une
//       date PLUS RECENTE que l'historique depose en (2) — les deux
//       exemplaires sont desormais perimes.
//    6) VERIFIER l'alarme : le candidat apparait dans "WER IST NICHT
//       PLANBAR" ET dans "LAEUFT DEMNAECHST AB", et c'est la date DE
//       L'EXEMPLAIRE LE PLUS RECENT (celui edite en 5) qui est citee —
//       jamais celle de l'historique, plus ancien.
//    7) DEBLOCAGE : l'exemplaire d'origine restaure a sa valeur (meme
//       geste que 5), l'historique supprime (bouton loeschen, boite de
//       confirmation frage() sans mot a saisir — le contrat general,
//       different du gate DSGVO du medical).
//    8) CONTRE-EPREUVE : retour a l'etat AVANT (planbar, un seul
//       exemplaire, silence des deux radars).
//
//  MISE A JOUR DU 03.09.2026 — LA REGLE JUGEE ICI A BOUGE LE 02.09. Les
//  agents R07 ont trouve deux moities du meme defaut dans `laeuftAbListe`
//  (logic.js) : le renouvellement UNBEFRISTET ne faisait pas taire l'alarme
//  (`!d.ablaufAm` etait jete d'entree) et le renouvellement NON CONTROLE en
//  faisait taire une qu'il ne couvrait pas. La couverture se juge desormais
//  comme dans `maPlanbar` : VALABLE **ET** geprueft. Ce que ce tick doit en
//  retenir : un exemplaire tout juste depose par le formulaire n'est PAS
//  geprueft, donc il ne couvre rien — le scenario ci-dessous ne depose que
//  des exemplaires DEJA PERIMES, il reste juste ; deposer un exemplaire
//  VALABLE pour eteindre une alarme, en revanche, ne marcherait plus.
//
//  ET IL REND SON SOL DANS UN FINALLY. Ce tick ecrit en production (depot,
//  edition, suppression) ; la remise en etat vivait au pas 7, dans le chemin
//  heureux. Toute levee entre 2 et 7 laissait P-R01-BUERO a deux exemplaires
//  avec un original perime, et le tick suivant accusait l'application de ce
//  que la sonde avait fait. La date d'expiration, elle, se lit maintenant a
//  l'horloge (« 2026-08-01 » ecrit en dur etait la faute exacte punie par le
//  banc v10.keine-sonde-friert-ein-datum-ein).
//
//  03.09.2026, MATIN — RELU CONTRE L'APP APRES LES 31 DECISIONS.
//  Ce que ce tick vise a ete reverifie dans src/ ce matin, une fois les 31
//  regles posees par les 15 agents d'implementation :
//   · le chip d'etat est bien `StatusChip` (VerwaltungBereich.jsx l.41-47) :
//     `abgelaufen`, `läuft ab · <n> Tage`, `gültig`, `unbefristet` — ce que
//     cherche le pas 4 ;
//   · la ligne d'un exemplaire porte toujours `📄 <typName>` en `.kf-item-t`
//     (l.476) et `⏳ bis: <tag(ablaufAm)>` (l.485) : le reperage par la DATE
//     AFFICHEE tient, et `deDatum` reproduit bien `tag()` ;
//   · la corbeille appelle `frage({ titel, text })` SANS `wort`, SANS
//     `eingabe`, SANS `geheimnis` (l.390-399) : rien a saisir. C'est le
//     contrat general, et il n'a pas bouge ce matin.
//  CE QUI A BOUGE AUTOUR, sans toucher ce scenario : sur le MEME ecran,
//  marquer un document « unklar »/« ungültig » ouvre maintenant une boite a
//  MOTIF OBLIGATOIRE (l.411-418) — meme famille que Q3 (« Protokolle leeren »
//  exige motif et auteur). La lecture de la boite, plus bas, sait desormais
//  distinguer les trois exigences au lieu de les confondre.
//  ET CE QUI N'EST PAS ICI : Q28 (`gueltigBis`, un document perime se lit
//  « abgelaufen ») a ete posee dans le DATENCENTER, pas dans Verwaltung — ce
//  module-ci nomme sa peremption `ablaufAm` depuis toujours. Ne pas relire ce
//  tick en croyant qu'il mesure Q28.
//
//  Usage : node scripts/v10/oeil/r07-a3-dokument-lebenszyklus-probe.mjs
// ============================================================
import { writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
// « process » n'est pas un global du navigateur : ce tick tourne sous Node.
import process from "node:process";
import { ecran, klick, stabil, text, bild, schliessen, fehler } from "../fahrer.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const CANDIDAT = "P-R01-BUERO";
const TYP_CIBLE = "Arbeitserlaubnis";
const ABLAUF_ORIGINAL = "2031-12-31";
const HIST_AUSGESTELLT = "2018-01-01";
const HIST_ABLAUF = "2019-06-01";       // historique, deja bien perime, DATE FIXE assumee

/** Une date ISO decalee de `jours` par rapport a MAINTENANT — l'horloge, pas
 *  le calendrier de celui qui a ecrit la sonde (banc
 *  v10.keine-sonde-friert-ein-datum-ein, 02.09.2026). */
function isoDecale(jours) {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + jours);
  return d.toISOString().slice(0, 10);
}

const rapport = { am: new Date().toISOString(), etapes: [] };
// L'ecran, hors du try : le finally qui rend le sol en a besoin, et il ne
// redemande JAMAIS le jeton Chrome si l'ecran n'a jamais ete ouvert (l'ecluse
// de fahrer.mjs attend jusqu'a 20 min).
let page = null;

// Chemin ABSOLU (K-0997, meme lecon que les profils Chrome) : `bild()` passe le
// nom nu a puppeteer, qui le resout contre le cwd du PROCESSUS — un tick lance
// d'ailleurs semait ses captures hors du depot. 03.09.2026.
function bildSur(nom, page) { return bild(join(repo, nom), page).catch((e) => { rapport["bild_echec_" + nom] = String((e && e.message) || e); }); }

// Reproduit tag()/dateLabel() (src/lib/dates.js) : jour, mois, ANNEE SUR 2
// CHIFFRES, separes par des points — c'est ce que l'ecran affiche reellement
// ("⏳ bis: 01.06.26"), jamais l'annee sur 4 chiffres.
function deDatum(iso) {
  const [y, m, d] = iso.split("-");
  return `${d}.${m}.${y.slice(2)}`;
}

async function lireStorage(page) {
  return page.evaluate(async (nomCible, typCible) => {
    const repV = await window.storage.get("state:verwaltung", true);
    const v = repV && repV.value ? JSON.parse(repV.value) : {};
    const repS = await window.storage.get("app:stammdaten", true);
    const s = repS && repS.value ? JSON.parse(repS.value) : {};
    const ma = (s.mitarbeiter || []).find((m) => m.name === nomCible);
    const typById = new Map((v.dokumentTypen || []).map((t) => [t.id, t]));
    const typ = (v.dokumentTypen || []).find((t) => t.name === typCible);
    const docs = (v.maDokumente || []).filter((d) => !d.deletedAt && ma && d.mitarbeiterId === ma.id
      && (typById.get(d.typId) || {}).name === typCible);
    return {
      maId: ma ? ma.id : null,
      typId: typ ? typ.id : null,
      typKategorie: typ ? typ.kategorie : null,
      exemplairesAnzahl: docs.length,
      exemplaires: docs.map((d) => ({ id: d.id, ausgestelltAm: d.ausgestelltAm, ablaufAm: d.ablaufAm,
        pruefStatus: d.pruefung ? d.pruefung.status : null })),
    };
  }, CANDIDAT, TYP_CIBLE);
}

async function ouvrirUnterlagenkasten(page) {
  const ligneOk = await page.evaluate((nom) => {
    const tr = [...document.querySelectorAll("table.tbl tbody tr")]
      .find((r) => ((r.querySelector("td.b") || {}).innerText || "").includes(nom));
    if (!tr) return false;
    tr.click();
    return true;
  }, CANDIDAT);
  if (!ligneOk) throw new Error("ligne UEBERSICHT introuvable pour " + CANDIDAT);
  await stabil(page, { minMs: 400 });
}

/** Depose un NOUVEL exemplaire du type cible (formulaire "+ Dokument hinzufuegen"). */
async function deposerExemplaire(page, ausgestelltAm, ablaufAm, notiz) {
  const okOuvrir = await klick("Dokument hinzufügen", { p: page });
  if (!okOuvrir) throw new Error("clic '+ Dokument hinzufuegen' a echoue");
  await stabil(page, { minMs: 300 });

  const typOk = await page.evaluate((typCible) => {
    const sel = [...document.querySelectorAll("select")].find((s) =>
      [...s.options].some((o) => o.textContent.trim().startsWith(typCible)));
    if (!sel) return false;
    const opt = [...sel.options].find((o) => o.textContent.trim().startsWith(typCible));
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
    setter.call(sel, opt.value);
    sel.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, TYP_CIBLE);
  if (!typOk) throw new Error("selection du Dokumenttyp a echoue");

  const datesOk = await page.evaluate((ausg, abl) => {
    const dates = [...document.querySelectorAll('input[type="date"]')];
    if (dates.length < 2) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(dates[0], ausg); dates[0].dispatchEvent(new Event("input", { bubbles: true }));
    setter.call(dates[1], abl); dates[1].dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  }, ausgestelltAm, ablaufAm);
  if (!datesOk) throw new Error("saisie des dates a echoue");

  const notizOk = await page.evaluate((n) => {
    const inputs = [...document.querySelectorAll(".kf-item.blau input.inp")];
    const inp = inputs.find((i) => i.type !== "date");
    if (!inp) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, n);
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  }, notiz);

  const saveOk = await klick("Speichern", { p: page });
  if (!saveOk) throw new Error("clic 'Speichern' (depot) a echoue");
  await stabil(page, { minMs: 400 });
  const formEncoreOuvert = await page.evaluate(() => !!document.querySelector('input[type="date"]'));
  if (formEncoreOuvert) throw new Error("le formulaire de depot est reste ouvert apres Speichern");
  return { notiz_saisie: notizOk };
}

/** Edite l'exemplaire dont l'ecran affiche ENCORE `ablaufActuel` (le DOM ne
 *  porte pas l'id du document — on retrouve l'item par la date affichee,
 *  qui reste unique tant que les deux exemplaires ont des echeances
 *  distinctes, verifie par construction dans ce scenario). */
async function editerExemplaire(page, ablaufActuel, nouvelAblaufAm) {
  const trouveOk = await page.evaluate((typCible, ablaufAAffiner) => {
    const items = [...document.querySelectorAll(".kf-item")]
      .filter((it) => (it.querySelector(".kf-item-t") || {}).innerText === "📄 " + typCible)
      .filter((it) => it.querySelector("button") && (it.innerText || "").includes(ablaufAAffiner));
    const item = items[0];
    if (!item) return false;
    const btn = [...item.querySelectorAll("button")].find((b) => (b.innerText || "").trim() === "✎");
    if (!btn) return false;
    btn.click();
    return true;
  }, TYP_CIBLE, deDatum(ablaufActuel));
  if (!trouveOk) throw new Error("crayon de l'exemplaire " + ablaufActuel + " introuvable (recherche par date affichee)");
  await stabil(page, { minMs: 300 });

  const dateOk = await page.evaluate((val) => {
    const dates = [...document.querySelectorAll('input[type="date"]')];
    if (dates.length < 2) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(dates[1], val);
    dates[1].dispatchEvent(new Event("input", { bubbles: true }));
    dates[1].dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, nouvelAblaufAm);
  if (!dateOk) throw new Error("champ Ablaufdatum (edition) introuvable");

  const saveOk = await klick("Speichern", { p: page });
  if (!saveOk) throw new Error("clic 'Speichern' (edition) a echoue");
  await stabil(page, { minMs: 400 });
  const formEncoreOuvert = await page.evaluate(() => !!document.querySelector('input[type="date"]'));
  if (formEncoreOuvert) throw new Error("le formulaire d'edition est reste ouvert apres Speichern");
}

async function lirePanneaux(page) {
  return page.evaluate((nom) => {
    const lire = (titreBit) => {
      const sec = [...document.querySelectorAll(".sec")].find((s) => (s.innerText || "").includes(titreBit));
      if (!sec) return { section_trouvee: false };
      const item = [...sec.querySelectorAll(".kf-item")].find((it) => (it.innerText || "").includes(nom));
      return { section_trouvee: true, candidat_liste: !!item,
        candidat_detail: item ? item.innerText.replace(/\n/g, " · ") : null };
    };
    return { nicht_planbar: lire("WER IST NICHT PLANBAR"), laeuft_ab: lire("LÄUFT DEMNÄCHST AB") };
  }, CANDIDAT);
}

async function lireKfListe(page) {
  return page.evaluate((typCible) => {
    const items = [...document.querySelectorAll(".kf-item")]
      .filter((it) => (it.querySelector(".kf-item-t") || {}).innerText === "📄 " + typCible);
    return items.map((it) => it.innerText.replace(/\n/g, " · "));
  }, TYP_CIBLE);
}

async function supprimerHistorique(page) {
  const clicOk = await page.evaluate((typCible, ablaufHist) => {
    const items = [...document.querySelectorAll(".kf-item")]
      .filter((it) => (it.querySelector(".kf-item-t") || {}).innerText === "📄 " + typCible)
      .filter((it) => (it.innerText || "").includes(ablaufHist));
    const item = items[0];
    if (!item) return false;
    const btn = [...item.querySelectorAll("button")].find((b) => (b.innerText || "").trim() === "🗑");
    if (!btn) return false;
    btn.click();
    return true;
  }, TYP_CIBLE, deDatum(HIST_ABLAUF));
  if (!clicOk) throw new Error("bouton loeschen de l'historique introuvable");
  await stabil(page, { minMs: 400 });

  // ============================================================
  //  03.09.2026 (matin, tick oeil-daten-diagnose) — « UN MOT A TAPER » ET
  //  « UN MOTIF A DONNER » NE SONT PAS LA MEME EXIGENCE.
  //
  //  CE QUI L'A FAIT NAITRE : `exige_un_mot` se lisait
  //  `!!modal.querySelector("input[placeholder]")`. Relu ce matin,
  //  src/components/Bestaetigen.jsx porte TROIS exigences distinctes, et ce
  //  selecteur les melange toutes les trois — et en rate une :
  //    · `wort` (l.115-124) : un mot a RECOPIER, `<input placeholder={wort}>` ;
  //    · `eingabe` (l.104-112) : un MOTIF, `<textarea>` quand `mehrzeilig`,
  //      sinon un `<input placeholder="">` — donc invisible au selecteur des
  //      qu'il est multiligne, et INDISTINCT du mot quand il ne l'est pas
  //      (`placeholder=""` satisfait `[placeholder]`) ;
  //    · `geheimnis` (l.86-89) : un mot de passe.
  //  Ce n'est pas une subtilite d'ecriture : les 31 decisions de ce matin ont
  //  fait du MOTIF OBLIGATOIRE un geste courant de la maison (Q3, « Protokolle
  //  leeren » exige motif et auteur ; et sur CET ECRAN, VerwaltungBereich.jsx
  //  l.411-418, marquer un document « unklar »/« ungültig » ouvre desormais une
  //  boite a `eingabe: { label: "Motiv (Pflicht)", pflicht: true, mehrzeilig:
  //  true }`). Le jour ou la SUPPRESSION d'un document en demanderait un, la
  //  sonde aurait rendu « exige_un_mot:false » et se serait cassee plus bas sur
  //  un bouton reste desactive, sans jamais nommer la cause.
  //
  //  Ce que le contrat general dit AUJOURD'HUI, relu a la source
  //  (VerwaltungBereich.jsx l.394-396) : `frage({ titel, text })` — ni `wort`,
  //  ni `eingabe`, ni `geheimnis`. Rien a saisir, le clic suffit. La sonde
  //  releve donc les trois separement et laisse le pas suivant le verifier.
  // ============================================================
  const boite = await page.evaluate(() => {
    const modal = document.querySelector(".modal-bg .modal");
    if (!modal) return null;
    const btnOk = [...modal.querySelectorAll("button")].find((b) => (b.innerText || "").includes("löschen") || (b.innerText || "").includes("OK"));
    const motif = modal.querySelector("textarea.inp");
    const motPlaceholder = [...modal.querySelectorAll("input[placeholder]")]
      .find((i) => i.type !== "password" && (i.placeholder || "").length > 0);
    return { titre: (modal.querySelector(".modal-h b") || {}).innerText || null,
      texte: (modal.querySelector("p") || {}).innerText || null,
      // Un mot a RECOPIER : le placeholder EST le mot (Bestaetigen l.124).
      exige_un_mot: !!motPlaceholder,
      mot_attendu: motPlaceholder ? motPlaceholder.placeholder : null,
      // Un MOTIF (Q3 / « Motiv (Pflicht) ») : textarea, ou input sans mot.
      exige_un_motif: !!motif || [...modal.querySelectorAll("input.inp")]
        .some((i) => i.type !== "password" && !(i.placeholder || "").length),
      exige_un_mot_de_passe: !!modal.querySelector("input[type=password]"),
      bouton_disponible: !!btnOk, bouton_desactive: btnOk ? btnOk.disabled : null };
  });
  rapport.boite_confirmation_suppression = boite;
  if (!boite || !boite.bouton_disponible) throw new Error("boite de confirmation de suppression introuvable");
  // 03.09 (matin) — un bouton PRESENT mais FERME est un fait, pas une panne
  // de la sonde : `Bestaetigen` le desactive tant qu'un `wort`/`eingabe`
  // obligatoire n'est pas rempli (l.47 `frei`, l.145 `disabled={!frei}`). Le
  // dire ici evite que le clic du pas suivant echoue sans cause nommee.
  if (boite.bouton_desactive) throw new Error("le bouton de confirmation est DESACTIVE : la boite exige "
    + "desormais quelque chose (" + JSON.stringify({ mot: boite.exige_un_mot, motif: boite.exige_un_motif,
      mot_de_passe: boite.exige_un_mot_de_passe }) + ") — le contrat general de suppression a change, "
    + "ce tick doit etre reecrit avec la nouvelle exigence, jamais force");

  const confirmeOk = await page.evaluate(() => {
    const modal = document.querySelector(".modal-bg .modal");
    const btn = modal && [...modal.querySelectorAll("button")].find((b) => (b.innerText || "").includes("löschen") || (b.innerText || "").includes("OK"));
    if (!btn || btn.disabled) return false;
    btn.click();
    return true;
  });
  if (!confirmeOk) throw new Error("clic sur le bouton de confirmation de suppression impossible");
  await stabil(page, { minMs: 400 });
}

try {
  page = await ecran();
  const t0 = await text(page);
  rapport.session_ok = t0.includes("Mein Konto") && t0.includes("Showroom");
  // Q06/Q41 (02.09) : un profil INCONNU ouvre « konto » avec KEIN_PROFIL_TEXT,
  // jamais le menu master — sans ce temoin, ce cas se lisait « session absente »
  // et faisait chercher une panne de session inexistante.
  if (!rapport.session_ok) {
    rapport.kein_profil = t0.includes("Kein Profil hinterlegt");
    throw new Error(rapport.kein_profil
      ? "le compte ouvre « konto » avec KEIN_PROFIL_TEXT (Q06/Q41) — aucun profil rattache, pas une panne de session"
      : "le menu lateral (Mein Konto/Showroom) n'est pas rendu — session absente");
  }

  // -------- 1) ETAT AVANT --------
  const avantStorage = await lireStorage(page);
  if (!avantStorage.maId) throw new Error(CANDIDAT + " introuvable dans app:stammdaten");
  if (avantStorage.exemplairesAnzahl !== 1 || (avantStorage.exemplaires[0] || {}).ablaufAm !== ABLAUF_ORIGINAL)
    throw new Error("etat de depart inattendu : " + JSON.stringify(avantStorage));
  if (avantStorage.typKategorie === "medizinisch")
    throw new Error(TYP_CIBLE + " est medizinisch — pas de crayon sur cet ecran, mauvais choix de type pour A3");
  rapport.avant_storage = avantStorage;
  const AUSGESTELLT_ORIGINAL = avantStorage.exemplaires[0].ausgestelltAm;

  const okNav1 = await klick("PERSONAL & KOSTEN") && await klick("Dokumente & Befähigungen");
  if (!okNav1) throw new Error("navigation 'Dokumente & Scheine' a echoue");
  await ouvrirUnterlagenkasten(page);
  await bildSur("r07-a3-01-avant.jpeg", page);
  const panneauxAvant = await lirePanneaux(page);
  rapport.panneaux_avant = panneauxAvant;
  if (panneauxAvant.nicht_planbar.candidat_liste || panneauxAvant.laeuft_ab.candidat_liste)
    throw new Error(CANDIDAT + " deja cite dans un radar avant tout geste");
  rapport.etapes.push({ pas: "etat_avant", ok: true });

  // -------- 2) DEPOSER L'HISTORIQUE (2e exemplaire, deja perime) --------
  await deposerExemplaire(page, HIST_AUSGESTELLT, HIST_ABLAUF, "R07 TEST A3 — historique perime");
  await bildSur("r07-a3-02-apres-depot-historique.jpeg", page);
  const apresDepotStorage = await lireStorage(page);
  rapport.apres_depot_storage = apresDepotStorage;
  rapport.etapes.push({ pas: "depot_historique", ok: apresDepotStorage.exemplairesAnzahl === 2 });

  // -------- 3) LE SILENCE : l'historique perime ne punit pas --------
  const panneauxApresDepot = await lirePanneaux(page);
  rapport.panneaux_apres_depot_historique = panneauxApresDepot;
  rapport.etapes.push({ pas: "silence_historique_seul", ok: !panneauxApresDepot.nicht_planbar.candidat_liste
    && !panneauxApresDepot.laeuft_ab.candidat_liste });

  // -------- 4) LES DEUX EXEMPLAIRES RESTENT VISIBLES DISTINCTEMENT --------
  const kfListeApresDepot = await lireKfListe(page);
  rapport.kf_liste_apres_depot = kfListeApresDepot;
  rapport.etapes.push({ pas: "deux_exemplaires_visibles", ok: kfListeApresDepot.length === 2
    && kfListeApresDepot.some((s) => /abgelaufen/i.test(s)) && kfListeApresDepot.some((s) => /gültig|unbefristet/i.test(s)) });

  // -------- 5) EXPIRER L'ORIGINAL, PLUS RECEMMENT QUE L'HISTORIQUE --------
  // 03.09.2026 — LA DATE SE LIT A L'HORLOGE, elle ne s'ecrit plus a la main.
  // CE QUI L'A FAIT NAITRE : cette ligne portait « 2026-08-01 » en dur pour
  // dire « perime depuis peu ». C'etait vrai le jour de son ecriture ; le
  // 02.09 la maison a paye deux sondes du Lohn pour exactement cette faute
  // (K-1414 puis le banc v10.keine-sonde-friert-ein-datum-ein). Ici la date
  // doit tenir TROIS conditions a la fois, et aucune n'est une question de
  // calendrier : perimee (< aujourd'hui), POSTERIEURE a l'historique
  // (HIST_ABLAUF, pour etre « la plus recente des deux »), et >= a
  // l'Ausstellungsdatum de l'exemplaire (dokumentFehler, logic.js l.279+).
  // Quinze jours en arriere les tient toutes les trois, quel que soit le jour
  // ou ce tick tourne.
  const HIER_QUINZE = isoDecale(-15);
  const ABLAUF_ORIGINAL_EXPIRE = (AUSGESTELLT_ORIGINAL && AUSGESTELLT_ORIGINAL > HIER_QUINZE)
    ? AUSGESTELLT_ORIGINAL          // exemplaire delivre tout recemment : on ne peut pas remonter avant
    : HIER_QUINZE;
  if (!(ABLAUF_ORIGINAL_EXPIRE > HIST_ABLAUF))
    throw new Error("l'echeance choisie (" + ABLAUF_ORIGINAL_EXPIRE + ") n'est pas posterieure a l'historique ("
      + HIST_ABLAUF + ") — le pas 6 ne pourrait pas prouver que c'est LE PLUS RECENT qui parle");
  if (!(ABLAUF_ORIGINAL_EXPIRE < isoDecale(0)))
    throw new Error("l'echeance choisie (" + ABLAUF_ORIGINAL_EXPIRE + ") n'est pas perimee aujourd'hui — "
      + "l'exemplaire d'origine a ete delivre trop recemment pour que ce scenario tienne");
  rapport.ablauf_original_expire_choisi = ABLAUF_ORIGINAL_EXPIRE;
  await editerExemplaire(page, ABLAUF_ORIGINAL, ABLAUF_ORIGINAL_EXPIRE);
  await bildSur("r07-a3-03-original-expire.jpeg", page);
  const apresExpirationStorage = await lireStorage(page);
  rapport.apres_expiration_storage = apresExpirationStorage;
  rapport.etapes.push({ pas: "expiration_original", ok: apresExpirationStorage.exemplaires
    .some((d) => d.ablaufAm === ABLAUF_ORIGINAL_EXPIRE) });

  // -------- 6) L'ALARME, ET C'EST LE PLUS RECENT DES DEUX QUI PARLE --------
  const panneauxApresExpiration = await lirePanneaux(page);
  rapport.panneaux_apres_expiration_double = panneauxApresExpiration;
  const dateAffichee = deDatum(ABLAUF_ORIGINAL_EXPIRE);
  rapport.etapes.push({ pas: "alarme_double_perime", ok:
    panneauxApresExpiration.nicht_planbar.candidat_liste
    && panneauxApresExpiration.laeuft_ab.candidat_liste
    && (panneauxApresExpiration.laeuft_ab.candidat_detail || "").includes(dateAffichee) });
  await bildSur("r07-a3-04-alarme-double-perime.jpeg", page);

  // -------- 7) DEBLOCAGE : restaurer l'original, supprimer l'historique --------
  await editerExemplaire(page, ABLAUF_ORIGINAL_EXPIRE, ABLAUF_ORIGINAL);
  await bildSur("r07-a3-05-original-restaure.jpeg", page);
  await supprimerHistorique(page);
  await bildSur("r07-a3-06-historique-supprime.jpeg", page);

  // -------- 8) CONTRE-EPREUVE --------
  const finalStorage = await lireStorage(page);
  rapport.final_storage = finalStorage;
  const panneauxFinal = await lirePanneaux(page);
  rapport.panneaux_final = panneauxFinal;
  rapport.etapes.push({ pas: "contre_epreuve", ok:
    finalStorage.exemplairesAnzahl === 1
    && (finalStorage.exemplaires[0] || {}).ablaufAm === ABLAUF_ORIGINAL
    && !panneauxFinal.nicht_planbar.candidat_liste
    && !panneauxFinal.laeuft_ab.candidat_liste });

  rapport.verdict = rapport.etapes.every((e) => e.ok) ? "VERT" : "A_EXAMINER";
  rapport.erreurs_console = fehler.slice();
} catch (e) {
  rapport.erreur = String((e && e.message) || e);
  rapport.erreurs_console = fehler.slice();
  process.exitCode = 1;
} finally {
  // ============================================================
  //  03.09.2026 — LE SOL SE REND TOUJOURS, MEME QUAND LA SONDE MEURT.
  //
  //  CE QUI L'A FAIT NAITRE : ce tick DEPOSE un 2e exemplaire (pas 2) puis
  //  EXPIRE celui d'origine (pas 5), et ne rendait le sol qu'au pas 7, dans
  //  le chemin heureux. Toute levee entre 2 et 7 — crayon introuvable, boite
  //  de confirmation absente, plafond de temps du moteur — laissait en
  //  PRODUCTION un P-R01-BUERO a deux exemplaires dont le valable etait
  //  perime : la fixture permanente de R01 partait fausse pour tous les ticks
  //  suivants, et le pas 1 de la prochaine execution ("etat de depart
  //  inattendu") accusait l'application de ce que la sonde avait fait.
  //
  //  Le rattrapage lit l'etat REEL (jamais ce qu'il croit avoir fait), ne
  //  touche que ce qui s'ecarte de l'origine, ne masque aucune erreur, et
  //  DIT ce qu'il n'a pas pu rendre. Le rapport ne s'imprime qu'apres lui.
  // ============================================================
  const solRendu = { tente: false, ecran_disponible: !!page };
  try {
    if (!page) { solRendu.rien_a_rendre = true; throw new Error("SAUT"); }
    const etat = await lireStorage(page);
    solRendu.etat_lu = etat;
    // L'historique se reconnait a SA date de delivrance, jamais a sa place
    // dans la liste : l'ordre du storage n'est promis par personne.
    const original = (etat.exemplaires || []).find((d) => d.ausgestelltAm !== HIST_AUSGESTELLT);
    const historique = (etat.exemplaires || []).find((d) => d.ausgestelltAm === HIST_AUSGESTELLT);
    solRendu.tente = !!historique || !!(original && original.ablaufAm !== ABLAUF_ORIGINAL);
    if (solRendu.tente) {
      // Une seule navigation, un seul Unterlagenkasten ouvert : les deux
      // gestes se jouent sur le meme ecran.
      const nav = await klick("PERSONAL & KOSTEN") && await klick("Dokumente & Befähigungen");
      if (!nav) throw new Error("navigation 'Dokumente & Scheine' impossible pour rendre le sol");
      await ouvrirUnterlagenkasten(page);
      // `editerExemplaire` retrouve l'item par la DATE AFFICHEE : sans
      // ablaufAm (unbefristet) il n'y a rien a afficher, donc rien a viser —
      // on le DIT plutot que de casser sur un `deDatum(null)`.
      if (original && original.ablaufAm !== ABLAUF_ORIGINAL) {
        if (!original.ablaufAm) throw new Error("l'exemplaire d'origine est devenu UNBEFRISTET — "
          + "impossible de le retrouver par sa date affichee ; a remettre a la main");
        await editerExemplaire(page, original.ablaufAm, ABLAUF_ORIGINAL);
      }
      if (historique) await supprimerHistorique(page);
      const apres = await lireStorage(page);
      solRendu.etat_apres = apres;
      solRendu.rendu = apres.exemplairesAnzahl === 1
        && (apres.exemplaires[0] || {}).ablaufAm === ABLAUF_ORIGINAL;
    }
  } catch (e) {
    if (!solRendu.rien_a_rendre) solRendu.echec = String((e && e.message) || e);
  }
  rapport.sol_rendu_au_finally = solRendu;
  if (solRendu.echec || solRendu.rendu === false) {
    rapport.verdict = "SOL_NON_RENDU";
    rapport.avertissement = "LE SOL N'EST PAS RENDU : " + CANDIDAT + " peut porter un exemplaire "
      + TYP_CIBLE + " en trop et/ou un original perime (attendu : 1 exemplaire, ablaufAm "
      + ABLAUF_ORIGINAL + "). A remettre a la main avant tout autre tick R07.";
    process.exitCode = 1;
  }
  const cible = join(repo, "docs", "AUTOPILOT", "V10", "R07-A3-DOKUMENT-LEBENSZYKLUS.json");
  writeFileSync(cible, JSON.stringify(rapport, null, 1), "utf8");
  // Le rapport s'imprime ICI, apres le rattrapage : imprime dans le try, il
  // taisait ce que le finally venait de faire du sol.
  console.log(JSON.stringify(rapport, null, 2));
  await schliessen();
}
