// ============================================================
//  BLOC BE · einsatzleiter · lot 1 — 10 fonction(s) du document.
//
//  Chaque cle de GESTE est une ANCRE du document d Abbildung. La fonction
//  joue cette fonction-la a l ecran, RELIT ce qu elle vient de poser, et
//  rend { statut, lu, grund } : PASS seulement quand l ecran redit le fait,
//  FAIL quand il le contredit, BLOCKED quand l ecran n offre pas le geste.
//
//   S25  einsatzleiter-cockpit-accueil  Cockpit — la vue du jour (Cockpit › Heute im Einsatz / Warnungen)
//   S25  einsatzleiter-cockpit-ist-zeiten  Cockpit — bestätigen/ablehnen des Ist-Zeiten hors tolérance
//   S25  einsatzleiter-plan-semaine-naviguer  Wochenplan › WeekPicker — choisir la semaine
//   S26  einsatzleiter-plan-kasten-poser  Wochenplan › Kasten — poser une nouvelle case de chantier
//   S26  einsatzleiter-plan-kasten-nommer  Wochenplan › Kasten — nommer le chantier et son adresse
//   S27  einsatzleiter-plan-equipe-affecter  Wochenplan › Kasten — affecter un homme à une cellule (l'équipe)
//   S27  einsatzleiter-plan-jour-desactiver  Wochenplan › Kasten — désactiver un jour
//   S27  einsatzleiter-plan-schicht-supprimer  Wochenplan › Kasten — supprimer un jour de Schicht (miniature ×)
//   S28  einsatzleiter-plan-kasten-dupliquer  Wochenplan › Kasten — dupliquer un Kasten
//   S28  einsatzleiter-plan-baustelle-supprimer  Wochenplan › Kasten — supprimer une Baustelle entière (delB, cascade)
// ============================================================
//
//  CE LOT EST UNE CHAINE, PAS DIX GESTES INDEPENDANTS.
//
//  Huit des dix fonctions vivent sur le MEME objet : un Kasten du Wochenplan.
//  On ne peut pas nommer un chantier qui n existe pas, ni supprimer un jour
//  d une Schicht qui n a qu un jour, ni dupliquer un Kasten vide de sens. La
//  table est donc ordonnee comme le document lui meme (pages 25 a 28), et cet
//  ordre est exactement l ordre utile : lecture du Cockpit, navigation de
//  semaine, pose, bapteme, equipe, desactivation d un jour, suppression d un
//  jour, duplication, suppression de la Baustelle entiere (qui fait aussi le
//  menage de tout ce que ce lot a fabrique).
//
//  LA PRECONDITION SE FABRIQUE A L ECRAN. Le Kasten de ce lot est POSE par la
//  recette, sous un nom qui n appartient qu a elle (`TITEL`). La cascade `delB`
//  de la derniere ancre cherche les Kasten par NOM de Baustelle
//  (baustellenLoeschplan), et ce nom la n existe nulle part ailleurs : la
//  consigne du 13.09 (« ne pas effacer les donnees de test ») veut qu on
//  efface ce qu on vient de fabriquer, jamais ce que la campagne a joue.
//
//  ET CE N EST PLUS UNE PROMESSE D EN TETE. Le lot ne se contentait pas d y
//  croire : il CALCULAIT le temoin (les titres des autres Baustellen, avant et
//  apres) et le rangeait dans `lu` sans qu aucun `if` ne le juge. Deux ancres
//  le jugent desormais : la duplication et la suppression de Baustelle. Elles
//  rendent FAIL quand une Baustelle etrangere DISPARAIT ou CHANGE DE COLONNE,
//  les deux seules choses que `delB` et `dupB` puissent lui faire.
//  CE QUE CE VERDICT NE COUVRE PAS, il faut le dire aussi, et le commentaire
//  d hier disait trop. (1) La mosaique ne rend qu une semaine, alors que la
//  cascade travaille sur toutes : un vert n est une preuve que pour la semaine
//  affichee. (2) Un rouge n est pas une certitude non plus : la mesure dure
//  plusieurs minutes et huit profils ecrivent dans le meme monde, si bien
//  qu une disparition peut venir d eux. Le motif le dit, et le pupitre
//  tranche a l ecran. (3) Une Baustelle etrangere APPARUE ne peut pas venir de
//  nous — la copie que `dupB` insere porte NOTRE titre, qui est exclu de la
//  comparaison : elle est relevee dans `lu` et ne rend plus rouge.
//
//  CHAQUE ANCRE SE REJOUE SEULE. `--anker einsatzleiter-plan-kasten-dupliquer`
//  doit marcher sans les precedentes : chaque fonction retrouve son Kasten par
//  son nom dans la mosaique, et le REFABRIQUE s il manque. C est plus long a
//  ecrire, et c est ce qui permet au pupitre de ne rejouer que les rouges.
//
//  CE QUI EST LU DANS LE CODE, JAMAIS DEVINE (src/legacy/App.jsx du jour) :
//   · Cockpit : `.cock-head`, les tuiles de `.kpis.big`, la section
//     « HEUTE IM EINSATZ » et ses lignes `.drow`, les avertissements
//     `.warnrow.klickbar` qui portent `oeffneWarnung` (ancre
//     `const oeffneWarnung=async(w)=>`), et le bloc « IST-ZEITEN BESTÄTIGEN »
//     rendu seulement si le compte est non nul (ancre
//     `const istOffen=Object.entries(ist||{})`) et si le profil passe la garde
//     (ancre `istOffen.length>0&&["master","chefin","einsatzleiter"]`).
//     PLUS AUCUN NUMERO DE LIGNE ICI. Ils avaient deja derive une fois
//     (3615 / 488 / 3637 / 3654 / 3696 corriges le 17.09), et App.jsx est
//     reecrit d heure en heure : un renvoi faux vaut un renvoi absent, alors
//     qu une ancre se retrouve par grep quel que soit l etat du fichier.
//   · WeekPicker : `.wp` avec ses deux boutons ‹ / › et son `select` (ancre
//     `return(<div className="wp">`), bornes `disabled` aux extremites.
//   · Mosaique : `.wm-grid > .wm-col` (lundi = 0), `.wm-card` et son
//     `button.wm-del` qui porte la classe `kaskade` quand le « × » ne
//     supprime plus une Schicht mais LA BAUSTELLE (ancre
//     `{onDelSchicht&&<button className={"wm-del"+(c.letzte?" kaskade":"")}`,
//     doctrine n°326), la tuile de creation `button.wm-slot` (ancre
//     `className="wm-slot" disabled={!onAddDay}`).
//   · Kasten ouvert : `#k2-detail` (ancre `className="k2-detail" id="k2-detail"`),
//     `input.k2-name` (ancre `<StabilesFeld className="k2-name"`), les bandes
//     `.k2-strip` dont celle de l adresse porte le pictogramme 📍 (ancre
//     `<div className="k2-strip"><span className="k2-ic">📍</span>`), les puces
//     de jour `.k2-days .daychip` (ancre `className={"daychip"+(on?" on":"")}`),
//     et les trois boutons d en tete `.k2-hbtns button.k2-mini` (ancre
//     `<div className="k2-hbtns">`) : Postfach (🗂), Duplizieren (icone seule,
//     ancre `title={tt("Duplizieren")}`) et le « × » `.danger` (ancre
//     `className="k2-mini danger" disabled={loeschtBi===bi}`).
//   · Boite de la maison : `.modal-bg` > `.modal.frage-box`, son titre
//     `.modal-h b`, son texte `.frage-t`, ses details `.frage-det`, le champ
//     de mot `input.frage-voll[autocapitalize=characters]` dont le
//     PLACEHOLDER porte le mot exige (ancre `autoCapitalize="characters"` dans
//     src/components/Bestaetigen.jsx), et les deux boutons
//     `.m-actions button.btn-ghost` / `button.btn-prim`.
//
//  LES NUMEROS DE LIGNE SONT PARTIS DE TOUT CE BANDEAU, PAS SEULEMENT DU
//  PARAGRAPHE DU COCKPIT. Ils etaient encore huit ici le 23.09, et la
//  contre-lecture les a mesures faux le jour meme : `id="k2-detail"` est a
//  7535 et non 7496, `k2-name` a 5839 et non 5810, `wm-slot` a 3904 et non
//  3876, `daychip` a 5937 et non 5907. Un commentaire qui ment coute autant
//  qu un motif qui ment : c est ce qu on relit quand on cherche la cause.
//
//  LE MOT DE SECURITE NE S ECRIT PAS EN DUR. `delB` exige `tt("LÖSCHEN")`, et
//  `tt` traduit : un compte laisse en francais attendrait « SUPPRIMER ». Le
//  champ porte le mot dans son `placeholder` ; on le relit a l ecran et on le
//  retape. Meme prudence pour tous les libelles : on vise des CLASSES.
// ============================================================
import {
  DATENSATZ, norm, warten, schreibungenAbwarten,
} from "../_vt2609-kampagne.mjs";
import {
  zumWochenplan, wocheSichern, wochenKopf, wochenKopfVoll, tagIndex, montagVon,
  kartenLesen, karteOeffnen, kastenAnlegen, tagAbschnitt,
  feldSetzen, feldVerlassen, klickSelektor, toastsHorchen, toastsHolen,
} from "../_rz-el-gemeinsam.mjs";
import { naviZu } from "../_a9-navi.mjs";
// 24.09.2026 — la fenetre de la sequence finale : le moyeu BE-EL2 (lot 2) et
// le carnet de la fenetre (chaine S, ligne Ist semee).
import { fensterPruefen, fensterNotizLesen, ketteSLesen, ketteSSchreiben } from "./_schluss-fenster.mjs";
import {
  BE_HUB, arbeitsWoche as hubWoche, eigeneKarten as hubKarten, kastenOeffnen as hubKastenOeffnen,
  teamZeilen as hubTeamZeilen,
} from "./einsatzleiter-2.mjs";

// ------------------------------------------------------------
//  LES CONSTANTES DU LOT. Le nom du chantier porte le jour du lauf : deux
//  laufs de jours differents ne se marchent pas dessus, et un rejeu du meme
//  jour retrouve exactement son objet.
// ------------------------------------------------------------
const STANDARD_TAG = "2026-10-07";
const titelVon = (g) => `BE-EL1 Probebaustelle ${(g && g.tag) || STANDARD_TAG}`;
const ADRESSE = "Bahnhofstr. 1, 67655 Kaiserslautern";
const tagVon = (g) => (g && g.tag) || STANDARD_TAG;
/** L index de colonne du jour du geste (lundi = 0). Repli sur mercredi. */
const spalteVon = (g) => { const d = tagIndex(tagVon(g)); return d == null ? 2 : d; };
/** Un second jour du meme Kasten, toujours dans la meme semaine. */
const zweiteSpalte = (d) => (d <= 3 ? d + 2 : d - 2);
/** Un troisieme jour, distinct des deux autres. */
const dritteSpalte = (d) => { const b = zweiteSpalte(d); for (let i = 0; i < 7; i++) if (i !== d && i !== b) return i; return 0; };

// ------------------------------------------------------------
//  L APPROCHE : le Wochenplan, sur la semaine du geste.
// ------------------------------------------------------------
async function zumPlan(page, o, g) {
  const nav = await zumWochenplan(page, o);
  if (!nav || nav.ok === false) {
    return { ok: false, grund: `ecran Wochenplan non atteint : ${(nav && nav.grund) || "naviZu a refuse"}` };
  }
  const woche = await wocheSichern(page, o, tagVon(g));
  if (!woche.ok) return { ok: false, grund: `semaine du ${tagVon(g)} non affichee : ${woche.wie}`, kopf: woche.kopf };
  await toastsHorchen(page);
  return { ok: true, wie: woche.wie, kopf: woche.kopf };
}

/** Recharge la page, attend que les ecritures soient parties, et revient au
 *  Wochenplan sur la bonne semaine. C est LUI qui fait la difference entre
 *  « React affiche » et « le serveur a garde » (REZEPTE §7.16). */
async function neuLaden(page, o, g) {
  const schreibungen = await schreibungenAbwarten(page, 240);
  await page.reload({ waitUntil: "networkidle2" });
  let nav = false;
  for (let i = 0; i < 80; i++) {
    nav = await page.evaluate(() => !!document.querySelector(".side-nav"));
    if (nav) break;
    await warten(500);
  }
  if (!nav) return { ok: false, grund: "aucune barre laterale apres le rechargement", schreibungen };
  const plan = await zumPlan(page, o, g);
  return { ok: plan.ok, grund: plan.grund, schreibungen, wie: plan.wie };
}

// ------------------------------------------------------------
//  CE QUE LA MOSAIQUE DIT DE MON CHANTIER. On ne cherche JAMAIS par index de
//  bloc : la duplication insere au milieu (`splice(bi+1,0,cp)`) et la
//  suppression retire, donc un index memorise ment des le geste suivant. Le
//  nom, lui, ne bouge pas.
// ------------------------------------------------------------
const meineKarten = (page, titel) => page.evaluate((titel) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const ziel = n(titel);
  const cols = [...document.querySelectorAll(".wm .wm-grid > .wm-col")];
  const out = [];
  cols.forEach((col, d) => {
    [...col.querySelectorAll(".wm-card")].forEach((c, i) => {
      const t = n((c.querySelector(".wm-name") || {}).innerText);
      if (t !== ziel) return;
      const del = c.querySelector("button.wm-del");
      out.push({
        d, i, titel: t,
        uhrzeit: n((c.querySelector(".wm-meta b") || {}).innerText),
        zustand: n((c.querySelector(".wm-state") || {}).innerText),
        team: [...c.querySelectorAll(".wm-crow")].map((r) => n((r.querySelector(".wm-ci b") || {}).innerText)).filter(Boolean),
        // n°326 : le « × » d une DERNIERE Schicht n efface pas un jour, il
        // lance la cascade de la Baustelle. La carte le dit par sa classe.
        kaskade: !!(del && del.classList.contains("kaskade")),
        loeschbar: !!(del && !del.disabled),
      });
    });
  });
  return out;
}, titel);

/** Toutes les cartes de la semaine, tous chantiers confondus : sert de temoin
 *  (ce que le lot ne doit PAS deplacer). */
const alleKarten = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const cols = [...document.querySelectorAll(".wm .wm-grid > .wm-col")];
  return cols.map((col, d) => ({ d, titel: [...col.querySelectorAll(".wm-card .wm-name")].map((x) => n(x.innerText)) }));
});

/** LE TEMOIN DES VOISINS, LU COMME UNE DIFFERENCE ET NON COMME UNE EGALITE DE
 *  CHAINE.
 *
 *  POURQUOI CE CHANGEMENT. Les deux ancres destructrices comparaient
 *  `vorF !== nachF`, deux chaines fabriquees en collant TOUS les titres
 *  etrangers des sept colonnes, et declaraient dans leur commentaire « un
 *  rouge est une certitude ». Ce n en est pas une : la fenetre de mesure va
 *  jusqu a quatre-vingt-dix secondes d attente PLUS un rechargement, et huit
 *  profils ecrivent dans le meme monde pendant ce temps. Un gf ou un
 *  verwaltung qui POSE un Kasten dans la semaine affichee changeait la chaine,
 *  et l ancre l accusait d avoir efface la campagne. Le meme fichier avait
 *  pourtant raisonne juste sur la concurrence quinze cents lignes plus haut,
 *  pour `zeugenWiederDa`.
 *
 *  CE QU ON JUGE, ET CE QU ON NE JUGE PLUS. Les deux gestes en cause — `delB`
 *  et `dupB` — ne peuvent que RETIRER ou DEPLACER des blocs ; la copie qu ils
 *  ajoutent porte NOTRE titre, qui est exclu de la comparaison. Une Baustelle
 *  etrangere qui DISPARAIT ou qui CHANGE DE COLONNE reste donc un rouge, et le
 *  motif nomme les objets. Une Baustelle etrangere qui APPARAIT ne peut pas
 *  venir de nous : elle est relevee dans `lu`, et elle ne rend plus rouge.
 *  Le garde-fou de la consigne du 13.09 n est pas affaibli — il est rendu
 *  incapable d accuser a tort. */
const fremdeDiff = (vorAlle, nachAlle, titel) => {
  const karte = (alle) => {
    const m = new Map();
    (alle || []).forEach((c) => (c.titel || []).filter((t) => t && t !== titel).forEach((t) => {
      if (!m.has(t)) m.set(t, []);
      m.get(t).push(c.d);
    }));
    return m;
  };
  const v = karte(vorAlle);
  const nn = karte(nachAlle);
  const spalten = (m, t) => (m.get(t) || []).slice().sort((a, b) => a - b).join(",");
  const verschwunden = [...v.keys()].filter((t) => !nn.has(t));
  // « verschoben » attrape aussi la disparition PARTIELLE : une Baustelle qui
  // avait deux cartes et n en a plus qu une a bien perdu un jour.
  const verschoben = [...v.keys()].filter((t) => nn.has(t) && spalten(v, t) !== spalten(nn, t))
    .map((t) => ({ titel: t, vorher: spalten(v, t), nachher: spalten(nn, t) }));
  const neu = [...nn.keys()].filter((t) => !v.has(t));
  return { verschwunden, verschoben, neu, kaputt: verschwunden.length > 0 || verschoben.length > 0 };
};

/** L en tete du Kasten ouvert : nom, adresse, jours allumes, boutons. */
const kastenKopf = (page) => page.evaluate(() => {
  const k = document.querySelector("#k2-detail .bcard.k2") || document.querySelector("#k2-detail");
  if (!k) return { offen: false };
  const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  const chips = [...k.querySelectorAll(".k2-days .daychip")];
  // La bande de l adresse se reconnait a son pictogramme : la bande des
  // « Besondere Anforderungen » porte exactement la meme classe `.k2-in.flat`.
  const strips = [...k.querySelectorAll(".k2-strip")];
  const adrStrip = strips.find((s) => ((s.querySelector(".k2-ic") || {}).innerText || "").includes("📍"));
  const adr = adrStrip ? adrStrip.querySelector("input.k2-in.flat") : null;
  const nameEl = k.querySelector("input.k2-name");
  return {
    offen: true,
    id: k.id || "",
    titel: nameEl ? nameEl.value : null,
    adresse: adr ? adr.value : null,
    tageAn: chips.map((c, i) => (c.classList.contains("on") ? i : -1)).filter((x) => x >= 0),
    puncte: chips.length,
    abschnitte: k.querySelectorAll(".k2-day").length,
    knoepfe: [...k.querySelectorAll(".k2-hbtns button")].map((b) => ({
      klasse: b.className, text: n(b), titel: b.getAttribute("title") || "", gesperrt: !!b.disabled,
    })),
  };
});

/** Ouvre MON Kasten, de preference sur le jour demande. */
async function oeffneMeinen(page, titel, bevorzugt = null) {
  const karten = await meineKarten(page, titel);
  if (!karten.length) return { ok: false, grund: `aucune carte « ${titel} » dans la semaine affichee` };
  const k = (bevorzugt != null && karten.find((x) => x.d === bevorzugt)) || karten[karten.length - 1];
  await karteOeffnen(page, k.d, k.i);
  for (let i = 0; i < 25; i++) {
    const kopf = await kastenKopf(page);
    if (kopf.offen && norm(kopf.titel) === norm(titel)) return { ok: true, karte: k, kopf };
    await warten(400);
  }
  return { ok: false, grund: `le Kasten « ${titel} » ne s ouvre pas (#k2-detail ne porte pas ce nom)`, karten };
}

/** Pose le nom du chantier dans l en tete du Kasten OUVERT (setTitle, puis le
 *  blur qui laisse la ligne de Verlauf `baustelle_benannt`). */
async function titelSetzen(page, titel) {
  const ok = await feldSetzen(page, "#k2-detail input.k2-name", titel);
  if (ok !== true) return { ok: false, grund: "le champ « Baustellen-Name » n est pas rendu dans le Kasten ouvert" };
  await warten(250);
  await feldVerlassen(page, "#k2-detail input.k2-name");
  await warten(600);
  return { ok: true };
}

/** Pose l adresse dans la bande 📍 du Kasten ouvert (setAddr). */
const adresseSetzen = (page, wert) => page.evaluate((wert) => {
  const k = document.querySelector("#k2-detail");
  if (!k) return { ok: false, grund: "aucun Kasten ouvert" };
  const strips = [...k.querySelectorAll(".k2-strip")];
  const s = strips.find((x) => ((x.querySelector(".k2-ic") || {}).innerText || "").includes("📍"));
  const el = s ? s.querySelector("input.k2-in.flat") : null;
  if (!el) return { ok: false, grund: "la bande « Baustellen-Adresse » (pictogramme 📍) n est pas rendue" };
  el.scrollIntoView({ block: "center", behavior: "instant" });
  el.focus();
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, String(wert));
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  el.blur();
  return { ok: true };
}, wert);

// ------------------------------------------------------------
//  LES PUCES DE JOUR. Elles portent la meme information que les sections
//  `.k2-day`, dans le meme ordre, par une CLASSE (`on`) : rien a traduire.
// ------------------------------------------------------------
const tageLesen = (page) => page.evaluate(() => {
  const k = document.querySelector("#k2-detail");
  if (!k) return { ok: false, grund: "aucun Kasten ouvert" };
  const chips = [...k.querySelectorAll(".k2-days .daychip")];
  return { ok: true, an: chips.map((c, i) => (c.classList.contains("on") ? i : -1)).filter((x) => x >= 0), anzahl: chips.length };
});

const tagChipKlicken = (page, d) => page.evaluate((d) => {
  const k = document.querySelector("#k2-detail");
  if (!k) return { ok: false, grund: "aucun Kasten ouvert" };
  const chips = [...k.querySelectorAll(".k2-days .daychip")];
  if (chips.length !== 7) return { ok: false, grund: `le Kasten rend ${chips.length} puce(s) de jour au lieu de sept` };
  const c = chips[d];
  const vorher = c.classList.contains("on");
  c.scrollIntoView({ block: "center", behavior: "instant" });
  c.click();
  return { ok: true, vorher };
}, d);

/** Allume un jour du Kasten ouvert et RELIT la puce. Rend `deja` quand il
 *  etait deja allume (rien n a ete clique). */
async function tagAnschalten(page, d) {
  const vor = await tageLesen(page);
  if (!vor.ok) return { ok: false, grund: vor.grund };
  if (vor.an.includes(d)) return { ok: true, deja: true, an: vor.an };
  const k = await tagChipKlicken(page, d);
  if (!k.ok) return { ok: false, grund: k.grund };
  for (let i = 0; i < 20; i++) {
    const nach = await tageLesen(page);
    if (nach.ok && nach.an.includes(d)) return { ok: true, deja: false, an: nach.an };
    await warten(400);
  }
  return { ok: false, grund: `le jour n° ${d} ne s allume pas apres le clic sur sa puce` };
}

// ------------------------------------------------------------
//  LA BOITE DE LA MAISON (`Bestaetigen`). Un clic qui ouvre une question ne
//  rend ni erreur ni compte : tant qu on n a pas repondu, RIEN n est ecrit.
//  C est la dixieme forme du faux vert, et quatre ancres de ce lot passent par
//  la (desactiver un jour, supprimer un jour, dupliquer, supprimer).
// ------------------------------------------------------------
const modalLesen = (page) => page.evaluate(() => {
  const m = document.querySelector(".modal-bg");
  if (!m) return null;
  const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  const prim = m.querySelector(".m-actions button.btn-prim");
  const wort = m.querySelector("input.frage-voll[autocapitalize=characters]");
  const frei = [...m.querySelectorAll("input.frage-voll, textarea.frage-voll")].filter((e) => e !== wort)[0];
  return {
    titel: n(m.querySelector(".modal-h b")),
    text: n(m.querySelector(".frage-t")),
    details: n(m.querySelector(".frage-det")),
    wortVerlangt: wort ? String(wort.placeholder || "") : null,
    freitext: !!frei,
    okLabel: n(prim),
    okGesperrt: !!(prim && prim.disabled),
    abbrechenLabel: n(m.querySelector(".m-actions button.btn-ghost")),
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

/** Repond OUI a la boite : remplit le mot exige (relu dans le placeholder) et
 *  le motif libre s il y en a un, puis clique le bouton primaire et attend que
 *  la boite DISPARAISSE. Rend ce que la boite disait, et l etat du bouton
 *  AVANT et APRES la saisie du mot (c est la preuve que le mot debloque). */
async function modalBestaetigen(page, { freitext = null, sekunden = 10 } = {}) {
  const gelesen = await modalAbwarten(page, sekunden);
  if (!gelesen) return { ok: false, grund: "aucune boite de confirmation ne s est ouverte" };
  const zustand = { vorWort: gelesen.okGesperrt };
  if (gelesen.wortVerlangt) {
    const gesetzt = await page.evaluate((wort) => {
      const el = document.querySelector(".modal-bg input.frage-voll[autocapitalize=characters]");
      if (!el) return false;
      el.focus();
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, String(wort));
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    }, gelesen.wortVerlangt);
    if (!gesetzt) return { ok: false, grund: "le champ du mot de securite n est pas atteignable", gelesen };
    await warten(400);
  }
  if (gelesen.freitext && freitext != null) {
    await page.evaluate((txt) => {
      const wort = document.querySelector(".modal-bg input.frage-voll[autocapitalize=characters]");
      const el = [...document.querySelectorAll(".modal-bg input.frage-voll, .modal-bg textarea.frage-voll")].filter((e) => e !== wort)[0];
      if (!el) return false;
      const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      el.focus();
      Object.getOwnPropertyDescriptor(proto, "value").set.call(el, String(txt));
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    }, freitext);
    await warten(300);
  }
  const nachSaisie = await modalLesen(page);
  zustand.nachWort = nachSaisie ? nachSaisie.okGesperrt : null;
  if (nachSaisie && nachSaisie.okGesperrt) {
    return { ok: false, grund: `le bouton « ${nachSaisie.okLabel} » reste ferme apres la saisie exigee`, gelesen, zustand };
  }
  const geklickt = await page.evaluate(() => {
    const b = document.querySelector(".modal-bg .m-actions button.btn-prim");
    if (!b || b.disabled) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" });
    b.click();
    return true;
  });
  if (!geklickt) return { ok: false, grund: "le bouton primaire de la boite n est pas cliquable", gelesen, zustand };
  for (let i = 0; i < 60; i++) {
    const nochDa = await page.evaluate(() => !!document.querySelector(".modal-bg"));
    if (!nochDa) return { ok: true, gelesen, zustand };
    await warten(500);
  }
  return { ok: false, grund: "la boite ne se referme pas apres le clic (30 s)", gelesen, zustand };
}

/** Ferme la boite sans rien commettre (utilise quand une lecture en ouvre une).
 *
 *  LE RETOUR SE LIT, ET LA FERMETURE S ATTEND. La version d avant rendait un
 *  booleen que PERSONNE ne lisait et n attendait rien : quand le bouton
 *  d annulation manquait, ou quand React mettait un instant a demonter
 *  `.modal-bg`, l ancre suivante demarrait avec une boite par-dessus l ecran.
 *  Le voile `.modal-bg` couvre toute la fenetre : tous les clics suivants
 *  seraient tombes dessus, et `elementFromPoint` aurait accuse « recouvert »
 *  sur des ancres parfaitement saines. On rend donc l etat, et l appelant le
 *  dit dans son motif. */
async function modalAbbrechen(page, sekunden = 10) {
  const geklickt = await page.evaluate(() => {
    const b = document.querySelector(".modal-bg .m-actions button.btn-ghost") || document.querySelector(".modal-bg .m-x");
    if (!b || b.disabled) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" });
    b.click();
    return true;
  });
  if (!geklickt) {
    const nochDa = await page.evaluate(() => !!document.querySelector(".modal-bg"));
    return { ok: !nochDa, offen: nochDa,
      grund: nochDa
        ? "la boite est ouverte mais ne porte ni `button.btn-ghost` ni `.m-x` : impossible de la refermer sans rien commettre"
        : null };
  }
  for (let i = 0; i < Math.max(1, sekunden * 2); i++) {
    if (!(await page.evaluate(() => !!document.querySelector(".modal-bg")))) return { ok: true, offen: false, grund: null };
    await warten(500);
  }
  return { ok: false, offen: true,
    grund: `la boite ne se referme pas ${sekunden} s apres le clic sur son bouton d annulation : le voile .modal-bg `
      + "reste sur l ecran et masquera les gestes suivants" };
}

// ------------------------------------------------------------
//  LES LIGNES D EQUIPE D UN JOUR. `table.k2-team:not(.k2-mat)` partout : la
//  table du MATERIEL porte la meme classe, et viser `table.k2-team` tout court
//  prendrait une position de materiel pour une ligne d homme.
// ------------------------------------------------------------
const zeileAnlegen = (page, abschnitt) => page.evaluate((abschnitt) => {
  const tg = [...document.querySelectorAll("#k2-detail .k2-day")][abschnitt];
  if (!tg) return { ok: false, grund: `la section du jour n° ${abschnitt} manque au Kasten` };
  const tbl = tg.querySelector("table.k2-team:not(.k2-mat)");
  const wrap = tbl ? tbl.closest(".k2-teamwrap") : null;
  const b = (wrap || tg).querySelector("button.btn-addp");
  if (!b || b.disabled || !b.getClientRects().length) {
    return { ok: false, grund: "le bouton « + Mitarbeiter » n est pas offert (droit d ecriture du plan ?)" };
  }
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true };
}, abschnitt);

const zeilenLesen = (page, abschnitt) => page.evaluate((abschnitt) => {
  const tg = [...document.querySelectorAll("#k2-detail .k2-day")][abschnitt];
  if (!tg) return null;
  return [...tg.querySelectorAll("table.k2-team:not(.k2-mat) tbody tr")].map((tr) => {
    const sel = tr.querySelector("select.k2-in.cell");
    const inp = [...tr.querySelectorAll("input.k2-in.cell")];
    return {
      funktion: sel ? sel.value : "",
      gemeldet: inp[0] ? inp[0].value : "",
      abgerechnet: inp[1] ? inp[1].value : "",
      marken: [...tr.querySelectorAll(".wchip")].map((c) => (c.innerText || "").replace(/\s+/g, " ").trim()).slice(0, 6),
    };
  });
}, abschnitt);

const funktionenLesen = (page, abschnitt) => page.evaluate((abschnitt) => {
  const tg = [...document.querySelectorAll("#k2-detail .k2-day")][abschnitt];
  const zeilen = tg ? [...tg.querySelectorAll("table.k2-team:not(.k2-mat) tbody tr")] : [];
  const tr = zeilen[zeilen.length - 1];
  const sel = tr ? tr.querySelector("select.k2-in.cell") : null;
  return sel ? [...sel.options].map((o) => o.value).filter(Boolean) : [];
}, abschnitt);

const zeileSetzen = (page, abschnitt, feld, wert) => page.evaluate(({ abschnitt, feld, wert }) => {
  const tg = [...document.querySelectorAll("#k2-detail .k2-day")][abschnitt];
  if (!tg) return { ok: false, grund: `la section du jour n° ${abschnitt} manque au Kasten` };
  const zeilen = [...tg.querySelectorAll("table.k2-team:not(.k2-mat) tbody tr")];
  const tr = zeilen[zeilen.length - 1];
  if (!tr) return { ok: false, grund: "aucune ligne de Mitarbeiter dans la section du jour" };
  const el = feld === "funktion" ? tr.querySelector("select.k2-in.cell") : [...tr.querySelectorAll("input.k2-in.cell")][0];
  if (!el) return { ok: false, grund: `le champ « ${feld} » manque a la ligne` };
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
    const opt = [...el.options].find((o) => o.value === String(wert) || (o.text || "").trim() === String(wert));
    if (!opt) return { ok: false, grund: `la fonction « ${wert} » n est pas offerte par le selecteur` };
    Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(el, opt.value);
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true };
  }
  el.focus();
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, String(wert));
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true };
}, { abschnitt, feld, wert });

/** Le blur de la case du nom : `StabilesFeld` rend alors la cellule a la
 *  verite du magasin. Un nom REFUSE par la porte disparait ici, et c est ce
 *  silence la qui se lit ensuite. */
const zeileVerlassen = (page, abschnitt) => page.evaluate((abschnitt) => {
  const tg = [...document.querySelectorAll("#k2-detail .k2-day")][abschnitt];
  const zeilen = tg ? [...tg.querySelectorAll("table.k2-team:not(.k2-mat) tbody tr")] : [];
  const tr = zeilen[zeilen.length - 1];
  const el = tr ? [...tr.querySelectorAll("input.k2-in.cell")][0] : null;
  if (!el) return false;
  if (el.blur) el.blur();
  el.dispatchEvent(new FocusEvent("blur", { bubbles: false }));
  return true;
}, abschnitt);

/** Pose UN homme sur la derniere ligne du jour, en essayant plusieurs
 *  candidats et plusieurs fonctions : la porte `tuerFuerName` refuse un homme
 *  dont le document Pflicht manque, qui est en conge ou malade, ou qui n est
 *  pas planbar pour CETTE fonction. Un refus n est pas un defaut : c est la
 *  regle. On garde le motif exact de chaque refus. */
async function personSetzen(page, abschnitt, dTag, { ausser = [] } = {}) {
  const spalte = await kartenLesen(page, dTag);
  const belegt = new Set((spalte && spalte.karten ? spalte.karten : []).flatMap((k) => k.team.map((t) => norm(t.nm))).filter(Boolean));
  const kandidaten = (DATENSATZ.mitarbeiter || [])
    .map((m) => m.name)
    .filter((nm) => nm && !belegt.has(norm(nm)) && !ausser.includes(nm))
    .slice(0, 6);
  if (!kandidaten.length) return { ok: false, grund: "aucun Mitarbeiter du monde n est libre ce jour la dans la mosaique" };
  const angelegt = await zeileAnlegen(page, abschnitt);
  if (!angelegt.ok) return { ok: false, grund: angelegt.grund };
  await warten(600);
  const fns = await funktionenLesen(page, abschnitt);
  if (!fns.length) return { ok: false, grund: "le selecteur de fonction de la ligne neuve n offre aucune valeur" };
  await toastsHolen(page);
  const abgewiesen = [];
  for (const name of kandidaten) {
    for (const fn of fns.slice(0, 3)) {
      await zeileSetzen(page, abschnitt, "funktion", fn);
      await warten(300);
      const gesetzt = await zeileSetzen(page, abschnitt, "gemeldet", name);
      if (!gesetzt.ok) return { ok: false, grund: gesetzt.grund };
      await warten(300);
      await zeileVerlassen(page, abschnitt);
      await warten(1100);
      const zeilen = await zeilenLesen(page, abschnitt);
      const letzte = (zeilen || [])[(zeilen || []).length - 1] || {};
      const toasts = await toastsHolen(page);
      if (norm(letzte.gemeldet) === norm(name)) {
        return { ok: true, name, funktion: fn, zeile: letzte, abgewiesen, versuche: abgewiesen.length + 1 };
      }
      abgewiesen.push({ name, funktion: fn, toasts: toasts.map((t) => t.text).slice(0, 3) });
    }
  }
  return { ok: false, grund: "la porte du plan a refuse tous les couples (homme, fonction) essayes", abgewiesen };
}

// ------------------------------------------------------------
//  AU MOINS UN NOM SUR CE JOUR LA. On ne repose RIEN si une ligne porte deja
//  un nom, et on ne retire jamais rien : la fonction ne fait qu AJOUTER ce qui
//  manque, puisque la precondition demandee est « un nom, au moins ».
// ------------------------------------------------------------
async function personSicherstellen(page, bevorzugt) {
  // Le jour du geste a pu etre eteint ou supprime par une ancre precedente :
  // on prend alors le premier jour ALLUME du Kasten. Ce qui compte est qu un
  // nom existe dans la copie, pas le quantieme sur lequel il se trouve.
  const tage = await tageLesen(page);
  if (!tage.ok) return { ok: false, wie: "kein-kasten", grund: tage.grund };
  if (!tage.an.length) return { ok: false, wie: "kein-tag", grund: "le Kasten n a aucun jour allume : aucune ligne d equipe n existe" };
  const d = tage.an.includes(bevorzugt) ? bevorzugt : tage.an[0];
  const ab = await tagAbschnitt(page, d);
  if (!ab.ok) return { ok: false, wie: "kein-abschnitt", tag: d, grund: `la section du jour n est pas atteignable : ${ab.grund}` };
  const zeilen = await zeilenLesen(page, ab.index);
  const schon = (zeilen || []).find((z) => norm(z.gemeldet));
  if (schon) return { ok: true, wie: "deja", tag: d, name: schon.gemeldet, funktion: schon.funktion };
  const pose = await personSetzen(page, ab.index, d);
  if (pose.ok) return { ok: true, wie: "pose", tag: d, name: pose.name, funktion: pose.funktion, abgewiesen: pose.abgewiesen };
  return { ok: false, wie: "verweigert", tag: d, grund: pose.grund, abgewiesen: pose.abgewiesen || null };
}

// ------------------------------------------------------------
//  MON KASTEN, POSE S IL MANQUE. Sert de precondition a six ancres.
//
//  `mitPerson` GARANTIT UN NOM, dans les deux chemins. C etait un piege : le
//  raccourci « le Kasten existe deja » rendait avant meme de regarder
//  `mitPerson`, et ce chemin la est le cas NORMAL (la chaine a pose le Kasten
//  six ancres plus tot, ou c est un rejeu du meme jour). La copie de l ancre
//  de duplication pouvait donc etre vide d hommes, et la clause centrale de sa
//  fiche — « CHAQUE nom copie repasse par tuerFuerName » — n etait jamais
//  exercee, sans que rien ne le dise.
//
//  Un refus de la porte n est PAS une erreur ici : il remonte dans `person`,
//  et c est l ancre qui decide ce qu elle en fait.
// ------------------------------------------------------------
async function kastenSichern(page, o, g, { mitPerson = false } = {}) {
  const titel = titelVon(g);
  const d = spalteVon(g);
  const plan = await zumPlan(page, o, g);
  if (!plan.ok) return { ok: false, grund: plan.grund };
  let auf = await oeffneMeinen(page, titel, d);
  if (auf.ok) {
    const person = mitPerson ? await personSicherstellen(page, d) : null;
    // La pose a pu rendre la main sur un Kasten referme ou ailleurs : on le
    // relit tel qu il est maintenant.
    if (person && person.wie === "pose") {
      const wieder = await oeffneMeinen(page, titel, d);
      if (wieder.ok) auf = wieder;
    }
    return { ok: true, titel, d, neu: false, kopf: auf.kopf, karte: auf.karte, person };
  }
  const gelegt = await kastenAnlegen(page, d);
  if (!gelegt.ok) return { ok: false, grund: `le Kasten manque et ne peut pas etre pose : ${gelegt.grund}` };
  await warten(1500);
  const benannt = await titelSetzen(page, titel);
  if (!benannt.ok) return { ok: false, grund: benannt.grund };
  await warten(1200);
  const person = mitPerson ? await personSicherstellen(page, d).catch((e) => ({ ok: false, wie: "fehler", grund: String(e && e.message || e) })) : null;
  auf = await oeffneMeinen(page, titel, d);
  if (!auf.ok) return { ok: false, grund: `le Kasten vient d etre pose mais ne se relit pas : ${auf.grund}` };
  return { ok: true, titel, d, neu: true, kopf: auf.kopf, karte: auf.karte, person };
}

// ------------------------------------------------------------
//  LE COCKPIT.
// ------------------------------------------------------------
async function zumCockpit(page, o) {
  const nav = await naviZu(page, o, "STEUERUNG", "Cockpit");
  if (!nav || nav.ok === false) {
    return { ok: false, grund: `ecran Cockpit non atteint : ${(nav && nav.grund) || "naviZu a refuse"}` };
  }
  for (let i = 0; i < 40; i++) {
    if (await page.evaluate(() => !!document.querySelector(".cock-head"))) return { ok: true };
    await warten(500);
  }
  return { ok: false, grund: "l entree « Cockpit » est active mais `.cock-head` ne se rend pas en 20 s" };
}

const cockpitLesen = (page) => page.evaluate(() => {
  const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  const kopf = document.querySelector(".cock-head");
  const secs = [...document.querySelectorAll("section.sec")];
  const sec = (re) => secs.find((s) => re.test(n(s.querySelector(".sec-t"))));
  const heute = sec(/EINSATZ/i) || (document.querySelector(".cock-cols") ? [...document.querySelectorAll(".cock-cols section.sec")][0] : null);
  const warn = sec(/WARNUNG|KONFLIKT/i) || (document.querySelector(".cock-cols") ? [...document.querySelectorAll(".cock-cols section.sec")][1] : null);
  return {
    kopfDa: !!kopf,
    datum: n(kopf && kopf.querySelector(".cock-date")),
    woche: n(kopf && kopf.querySelector(".cock-sub")),
    // L etiquette de l anneau est un `<span className="ring-label">` (composant
    // `Ring`). Ni `.ring-l` ni `.ringlbl` n existent nulle part dans le code :
    // le champ valait TOUJOURS null, et le rapport affichait « pas d anneau »
    // sur un Cockpit qui en porte un. Le verdict n en dependait pas ; la piece
    // rendue, elle, etait fausse.
    ring: n(kopf && kopf.querySelector(".ring-label")) || null,
    kacheln: [...document.querySelectorAll(".kpis.big .kpi")].map((k) => ({
      label: n(k.querySelector(".kl")), wert: n(k.querySelector(".kv")), klickbar: k.classList.contains("klickbar"),
    })),
    abschnitte: secs.map((s) => n(s.querySelector(".sec-t"))),
    heute: {
      titel: n(heute && heute.querySelector(".sec-t")),
      zeilen: heute ? [...heute.querySelectorAll(".sec-b .drow")].map((r) => n(r)).slice(0, 12) : [],
      leer: !!(heute && heute.querySelector(".empty")),
      leerText: n(heute && heute.querySelector(".empty")),
    },
    warnungen: {
      titel: n(warn && warn.querySelector(".sec-t")),
      zeilen: warn ? [...warn.querySelectorAll(".warnrow")].map((r) => n(r)).slice(0, 12) : [],
      klickbar: warn ? warn.querySelectorAll(".warnrow.klickbar").length : 0,
      sauber: !!(warn && warn.querySelector(".okrow")),
    },
  };
});

const aktiveEintragung = (page) => page.evaluate(() => {
  const b = document.querySelector(".side-grp-items button.on");
  return b ? { text: (b.innerText || "").replace(/\s+/g, " ").trim(), view: b.getAttribute("data-view") || null } : null;
});

/** Le bloc « IST-ZEITEN BESTÄTIGEN » du Cockpit, reconnu PAR SA FORME d abord :
 *  c est le seul bloc du Cockpit dont les lignes portent une plage horaire
 *  `.mono` ET un bouton de refus `.linkbtn.gefahr`. Le bloc WOCHEN-ABSCHLUSS,
 *  son voisin, n a ni l un ni l autre.
 *
 *  L ORDRE A ETE INVERSE, ET LE BANDEAU D EN DESSOUS MENTAIT. On lisait le
 *  titre d abord, sur la foi d une phrase ecrite plus bas dans ce fichier :
 *  « le titre est volontairement HORS de tt() … il reste le meme dans les six
 *  langues ». C est FAUX, mesure dans la source du jour, et deux fois :
 *   ① le composant qui rend la section passe son titre par tt() — ancres
 *     `function Sec({n,t,sub,children,actions})` puis
 *     `<span className="sec-t">{tt(t)}</span>` dans src/legacy/App.jsx ;
 *   ② tt() sait traduire exactement cette forme « TITRE (n) » — ancre
 *     `// "TITEL (3)" → "TITEL" übersetzen, Zusatz behalten` dans src/i18n.js —
 *     et la cle `"IST-ZEITEN BESTÄTIGEN"` est au dictionnaire fr (« CONFIRMER
 *     LES HEURES RÉELLES ») comme au dictionnaire en (« CONFIRM ACTUAL
 *     TIMES »).
 *  Sous un compte non allemand le titre ne mord donc pas, et la lecture
 *  tombait sur le repli sans que personne ne le sache. La FORME passe devant :
 *  elle est vraie dans les six langues. Le titre ne sert plus que de filet si
 *  le bloc venait a perdre son bouton de refus. */
const istBlockLesen = (page) => page.evaluate(() => {
  const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  const secs = [...document.querySelectorAll("section.sec")];
  const parForme = secs.find((s) => s.querySelector(".sec-b .drow span.mono") && s.querySelector(".sec-b .linkbtn.gefahr"));
  const parTitre = secs.find((s) => /IST[-\s]?ZEIT/i.test(n(s.querySelector(".sec-t"))));
  const s = parForme || parTitre;
  if (!s) return { da: false, abschnitte: secs.map((x) => n(x.querySelector(".sec-t"))) };
  return {
    da: true,
    wie: parForme ? "forme" : "titre",
    titel: n(s.querySelector(".sec-t")),
    sub: n(s.querySelector(".sec-sub")),
    // `ort` est le TROISIEME element de la ligne — ancre greppable dans
    // App.jsx : `${e.baustelle} · ${tt(DAYS_S[e.tag])}`. C est la SEULE marque
    // lisible a l ecran qui dise a quel monde appartient l heure qu on va
    // decider, et donc la seule chose qui permette de ne pas toucher la
    // campagne (regle F). C est aussi une DONNEE (le nom du chantier, saisi),
    // pas un libelle : elle ne change pas d une langue a l autre.
    // Quand l Einsatz a disparu (`e` introuvable dans `allEinsaetze(data)`),
    // `.fns` est vide et `.b` porte l id brut : on le rend tel quel plutot que
    // de le deviner.
    zeilen: [...s.querySelectorAll(".sec-b .drow")].map((r, i) => ({
      i,
      text: n(r),
      name: n(r.querySelector(".b")),
      ort: n(r.querySelector(".fns")),
      plan: n(r.querySelector(".mono")),
      knoepfe: [...r.querySelectorAll("button.linkbtn")].map((b) => ({ text: n(b), gefahr: b.classList.contains("gefahr") })),
    })),
  };
});

/** LA MARQUE DES OBJETS FABRIQUES PAR *CE* LOT. Les chantiers de la campagne
 *  VT2609 s appellent « VT2609-Bxx <ville> » ; ceux que les recettes posent
 *  portent un prefixe « BE-… ». C est le TIRET qui fait la difference et non
 *  les deux lettres : « Probebaustelle » contient bien « be » mais jamais
 *  « BE- ». La casse est exigee : les noms de la campagne n ont aucune raison
 *  de porter ce motif en capitales.
 *
 *  ELLE A ETE RESSERREE DE « BE- » A « BE-EL1 ». La regle F n autorise un geste
 *  sans porte de retour que sur un objet que LA RECETTE a fabrique. Or
 *  `\bBE-[A-Z0-9]` mordait aussi sur « BE-EL2 Probekasten … » (einsatzleiter-2)
 *  et sur tout ce que les quatorze autres lots posent : ce lot se serait
 *  autorise a decider d une heure semee par un voisin, et a la faire entrer
 *  dans un Lohn, au nom d une regle qui ne couvre que ses propres objets. Le
 *  prefixe du lot est une DONNEE (il vient de `titelVon`), jamais un libelle :
 *  rien a traduire. */
const BE_MARKE = /\bBE-EL1\b/;

/** 24.09.2026 — LA DECISION N°1 DU PUPITRE, NOMMEE LA OU ELLE BLOQUE. La garde
 *  `rueckwegIstZeiten` exige la Mitarbeiter-Ansicht (`istAdmin` : master et
 *  chefin seulement) : pour l Einsatzleitung elle ne s ouvre jamais, et
 *  l ancre reste BLOCKED quoi qu on seme. Il faut que le propriétaire dise si le « × »
 *  du Kasten marque (cascade `baustellenLoeschplan`, qui purge `state:ist`)
 *  vaut porte de retour, et s il accepte qu une Schicht d essai payee de m01
 *  traverse le lot lohn d un tour. Tant qu il n a pas tranche, rien n est
 *  seme ni clique ici. */
const ENTSCHEIDUNG_1 = "DECISION DU PUPITRE n°1 (rapport de conception) : la porte de retour d une Ist-Zeit confirmee n existe pas pour l Einsatzleitung (Mitarbeiter-Ansicht = master/chefin) ; accepter le « × » du Kasten BE comme retrait, et une Schicht d essai payee de m01 pendant un tour, est a trancher par le propriétaire";

/** LA PORTE DE RETOUR DU BLOC IST, CONSTATEE A L ECRAN (regle 2).
 *
 *  Le seul chemin qui repose « offen » sur une ligne est `MaPlan#saveIst`
 *  (ancre `const saveIst=async(e,dd,von,bis)=>`), et il ne se joue que depuis
 *  la vue du Mitarbeiter. Pour un profil qui n est pas ce Mitarbeiter, la
 *  seule entree est la Mitarbeiter-Ansicht empruntee, rendue par
 *  `MaViewSwitch` sous la garde `onViewAsMa&&istAdmin(drole)` (ancres
 *  `function MaViewSwitch({list,onPick})` et `{onViewAsMa&&istAdmin(drole)&&`
 *  dans src/legacy/App.jsx) : un groupe `.side-grp.mvs-grp` DANS la barre
 *  laterale `<nav>` — donc present des que `.side-nav` est rendue, sans avoir
 *  a deplier quoi que ce soit.
 *
 *  ON NE DEDUIT PLUS CETTE ABSENCE D UNE LECTURE DE roles.js : on la MESURE.
 *  Et le sens de l erreur est le bon : si la barre n etait pas encore rendue,
 *  la sonde dit « pas de porte » et l ancre s arrete — jamais l inverse. */
const rueckwegIstZeiten = (page) => page.evaluate(() => ({
  navDa: !!document.querySelector(".side-nav"),
  maAnsicht: !!document.querySelector(".side-grp.mvs-grp"),
}));

/** LE TEMOIN POSITIF D UNE RELECTURE DE `state:ist`. Rend vrai des qu UNE des
 *  lignes relevees avant l ecriture est de nouveau a l ecran.
 *
 *  POURQUOI UNE SEULE SUFFIT, ET POURQUOI EXIGER LES DEUX SERAIT UN FAUX
 *  ROUGE. Le bloc n a pas de rendu partiel : `istOffen` est recalcule d un
 *  coup sur l objet `ist` entier (ancre `const istOffen=Object.entries(ist||{})`),
 *  donc soit le magasin est arrive et toutes ses lignes « offen » sont la,
 *  soit il n est pas arrive et le bloc n existe pas. Une seule ligne presente
 *  prouve donc la relecture. Les exiger TOUTES ajouterait une condition que le
 *  monde peut legitimement retirer : huit profils jouent en meme temps, et
 *  celui qui confirme sa propre ligne pendant nos 60 s de guet ferait rougir
 *  un geste sain.
 *
 *  La comparaison porte sur le nom (`.b`, une donnee) et sur la plage `.mono`
 *  (des chiffres) — jamais sur un libelle traduit. */
const zeugenWiederDa = (zeugen, zeilen) => zeugen.length > 0
  && zeugen.some((w) => (zeilen || []).some((z) => z.name === w.name && z.plan === w.plan));

/** Clique un bouton d une ligne PRECISE du bloc Ist — jamais `.sec-b .drow`
 *  tout court : la premiere ligne peut appartenir a la campagne alors que la
 *  ligne semee est la troisieme, et decider a la place de la campagne est
 *  exactement ce que la consigne du 13.09 interdit.
 *
 *  LE GARDE-FOU TIENT PAR CONSTRUCTION, PLUS PAR ACCIDENT. Un rang seul ne
 *  prouve rien : `istOffen` est recalcule a chaque rendu (ancre
 *  `const istOffen=Object.entries(ist||{})` dans App.jsx), et un autre profil
 *  qui confirme SA ligne pendant notre lecture fait remonter la campagne au
 *  rang que nous visions. La ligne est donc RE-IDENTIFIEE dans le meme
 *  `evaluate` que le clic — meme homme, meme chantier, memes heures — et sa
 *  marque « BE-EL1 » est REVERIFIEE juste avant le `click()`. Avant ce controle,
 *  seule la boite de confirmation rattrapait l erreur : elle l aurait
 *  rattrapee, mais apres coup et par chance, alors que le geste porte sur une
 *  paie.
 *
 *  Le rectangle est mesure APRES le defilement et dans le MEME evaluate
 *  (`behavior:"instant"`, sans quoi `html{scroll-behavior:smooth}` de
 *  styles.js rendrait le rectangle d AVANT le mouvement) : un bouton recouvert
 *  rend un refus nomme, pas un faux vert.
 *
 *  Une expression reguliere ne traverse pas la frontiere de `evaluate` : on
 *  passe sa source et ses drapeaux, et on la reconstruit dans la page. */
const istKnopfKlicken = (page, { i, gefahr, erwartet, marke }) => page.evaluate(({ i, gefahr, erwartet, marke }) => {
  const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  const secs = [...document.querySelectorAll("section.sec")];
  // MEME ORDRE QUE `istBlockLesen` : la FORME d abord (vraie dans les six
  // langues), le titre seulement en filet. Le titre passe par tt() — ancres
  // `<span className="sec-t">{tt(t)}</span>` et, pour la forme « TITRE (n) »,
  // `// "TITEL (3)" → "TITEL" übersetzen, Zusatz behalten` dans src/i18n.js.
  // Si les deux fonctions ne visaient pas la meme section, le rang `i` lu par
  // l une designerait une autre ligne pour l autre : c est un clic a l aveugle
  // sur une paie.
  const s = secs.find((x) => x.querySelector(".sec-b .drow span.mono") && x.querySelector(".sec-b .linkbtn.gefahr"))
    || secs.find((x) => /IST[-\s]?ZEIT/i.test(n(x.querySelector(".sec-t"))));
  if (!s) return { ok: false, grund: "le bloc IST-ZEITEN a disparu entre la lecture et le clic" };
  const r = [...s.querySelectorAll(".sec-b .drow")][i];
  if (!r) return { ok: false, grund: `plus aucune ligne au rang ${i} dans le bloc` };

  // ① LA LIGNE EST-ELLE ENCORE LA NOTRE ? Trois champs, pas un.
  const gelesen = { name: n(r.querySelector(".b")), ort: n(r.querySelector(".fns")), plan: n(r.querySelector(".mono")) };
  if (erwartet) {
    const anders = ["name", "ort", "plan"].filter((k) => gelesen[k] !== erwartet[k]);
    if (anders.length) {
      return { ok: false, verschoben: true, gelesen, erwartet,
        grund: `la ligne n° ${i} n est plus celle qui vient d etre lue (${anders.join(", ")} a change) : le bloc s est `
          + `re-rendu entre la lecture et le clic. Lu maintenant : « ${gelesen.name} · ${gelesen.ort} · ${gelesen.plan} » ; `
          + `attendu : « ${erwartet.name} · ${erwartet.ort} · ${erwartet.plan} ». Rien n a ete clique.` };
    }
  }
  // ② LA MARQUE DU BALAYAGE, RELUE A L INSTANT DU CLIC (consigne du 13.09).
  if (marke) {
    const re = new RegExp(marke.source, marke.flags);
    if (!re.test(gelesen.ort) && !re.test(n(r))) {
      return { ok: false, fremd: true, gelesen,
        grund: `la ligne n° ${i} ne porte plus la marque ${marke.source} du balayage : « ${gelesen.ort || gelesen.name} » `
          + "appartient a la campagne VT2609. Rien n a ete clique." };
    }
  }

  const b = [...r.querySelectorAll("button.linkbtn")].find((x) => x.classList.contains("gefahr") === !!gefahr);
  if (!b) {
    return { ok: false, gelesen, grund: gefahr
      ? "la ligne ne porte pas le bouton de refus (ancre `button.linkbtn.gefahr`, celui dont la question est "
        + "`tt(\"Ist-Zeiten ablehnen?\")` dans App.jsx)"
      : "la ligne ne porte pas le bouton de confirmation (ancre `button.linkbtn` SANS `gefahr`, celui dont la question "
        + "est `tt(\"Ist-Zeiten bestätigen?\")` dans App.jsx)" };
  }
  if (b.disabled) return { ok: false, gelesen, grund: `le bouton « ${n(b)} » est desactive` };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  const q = b.getBoundingClientRect();
  const mx = Math.round(q.left + q.width / 2), my = Math.round(q.top + q.height / 2);
  const oben = document.elementFromPoint(mx, my);
  if (!oben || !(oben === b || b.contains(oben) || oben.contains(b))) {
    return { ok: false, gelesen, grund: `le bouton « ${n(b)} » n est pas atteignable au clic : `
      + (oben ? `« ${n(oben).slice(0, 60)} » (${oben.className}) le recouvre`
        : `rien ne repond en (${mx},${my}) dans ${window.innerWidth}x${window.innerHeight}`) };
  }
  b.click();
  return { ok: true, text: n(b), ...gelesen };
}, { i, gefahr, erwartet: erwartet || null, marke: marke ? { source: marke.source, flags: marke.flags } : null });

// ============================================================
//  24.09.2026 · LA CHAINE S : « désactiver un jour » SUR LE VENDREDI DU MOYEU,
//  DANS LA FENETRE SEULEMENT.
//
//  La semence « BE-KS1-S » (mitarbeiter-kraftstoff-anfrage armee) est une
//  Kraftstoff-Anfrage de m01 sur le vendredi du Probekasten BE-EL2, liberee a
//  un montant NON NUL (kraftstoff-annehmen arme). Desactiver ce jour, c est
//  la clause centrale de la fiche (« une boite NOMME qui sera retire ») jouee
//  sur un homme reel du moyeu : `toggleDay` vide le jour, m01 recoit « Aus
//  Schicht entfernt », et `rueckzahlungsFaelle` (kraftstoff/logic.js) lit la
//  Schicht de l Anfrage S sans homme (`nameJetzt` vide) : le cas « 🔎 GELD
//  MUSS ZURÜCK — nicht zum Schicht erschienen / aus dem Plan entfernt » nait
//  au Leitstand. Le conducteur be-schluss ne joue que des ancres du plan :
//  c est pour cela que le declencheur de la creance vit ICI, sur une ancre
//  dont c est la fonction, et non dans un semoir (einsatzleiter-2 garde un
//  semoir « kette-s-storno », le Storno par le selecteur de statut, pour un
//  `be-lauf --saat` joue a la main).
//
//  CE QUI S ECRIT, ET QUI LE REND : plan:week:<KW> (le jour vide), la cloche
//  a m01 (state:notifv2) et la ligne tag_deaktiviert (state:eventlog) — tout
//  est dans la photo A, et c est la RESTAURATION qui rend le vendredi.
//  PRECONDITIONS relues avant tout clic : la Freigabe S liberee (carnet
//  `kette_s.betrag`) ; le vendredi allume sur le Probekasten, m01 dessus, et
//  un autre jour allume (sinon desactiver le dernier jour emporterait la
//  Baustelle entiere). PASS : apres UN rechargement, plus aucune carte du
//  Probekasten le vendredi, et la carte du jeudi toujours la.
// ============================================================
async function jourAusKetteS(page, o, g, fenster) {
  const kette = ketteSLesen(fenster.sha);
  if (!kette || !(kette.betrag > 0)) {
    return { statut: "BLOCKED", lu: { kette: "S", carnet: kette },
      grund: "la Freigabe de la chaine S n est pas liberee dans cette fenetre (carnet schluss_be.kette_s sans montant) : retirer m01 du vendredi ne ferait naitre aucun cas au Leitstand, et sa Schicht quitterait le stepper Kraftstoff avant la semence. A jouer d abord : mitarbeiter-kraftstoff-anfrage puis kraftstoff-annehmen, armes" };
  }
  const titel = BE_HUB.titel(g);
  const d2 = BE_HUB.zweiteSpalte(g);
  const d1 = BE_HUB.spalte(g);
  const w = await hubWoche(page, o, g);
  if (!w.ok) return { statut: "BLOCKED", lu: { kette: "S" }, grund: `Wochenplan : ${w.grund}` };
  const karten = await hubKarten(page, titel);
  const freitag = karten.find((k) => k.d === d2) || null;
  if (!freitag) {
    if (kette.tag_aus_am && karten.some((k) => k.d === d1)) {
      return { statut: "PASS", lu: { kette: "S", wiedergelesen: true, titel, karten: karten.map((k) => k.d),
        hinweis: "le vendredi du Probekasten a deja ete desactive par ce geste dans CETTE fenetre (carnet) : relu, pas rejoue" } };
    }
    return { statut: "BLOCKED", lu: { kette: "S", titel, karten: karten.map((k) => ({ d: k.d, namen: k.namen })) },
      grund: `aucune carte « ${titel} » sur le vendredi (colonne n° ${d2}) : le second jour du moyeu n existe pas (SAAT « be-hub » d einsatzleiter-2 a reposer)` };
  }
  if (!(freitag.namen || []).some((nm) => norm(nm) === norm(BE_HUB.m01))) {
    return { statut: "BLOCKED", lu: { kette: "S", freitag },
      grund: `${BE_HUB.m01} n est pas sur le vendredi du Probekasten : ce n est plus la Schicht de la chaine S` };
  }
  const auf = await hubKastenOeffnen(page, o, freitag);
  if (!auf.ok) return { statut: "BLOCKED", lu: { kette: "S" }, grund: `le vendredi du Probekasten ne s ouvre pas : ${auf.grund}` };
  const vorTage = await tageLesen(page);
  if (!vorTage.ok || !vorTage.an.includes(d2)) return { statut: "BLOCKED", lu: { kette: "S", vorTage }, grund: "la puce du vendredi n est pas allumee dans le Kasten ouvert" };
  if (vorTage.an.length < 2) {
    return { statut: "BLOCKED", lu: { kette: "S", vorTage },
      grund: "le vendredi est le SEUL jour allume du Probekasten : le desactiver emporterait la Baustelle entiere (cascade), ce n est plus la fiche" };
  }
  const team = (await hubTeamZeilen(page, auf.abschnitt)) || [];
  await toastsHolen(page);
  const klick = await tagChipKlicken(page, d2);
  if (!klick.ok) return { statut: "BLOCKED", lu: { kette: "S" }, grund: klick.grund };
  const m = await modalAbwarten(page, 10);
  if (!m) {
    return { statut: "FAIL", lu: { kette: "S", team: team.map((z) => z.gemeldet) },
      grund: `« ${BE_HUB.m01} » est pose sur le vendredi et la desactivation n a ouvert AUCUNE boite : le garde-fou de \`toggleDay\` ne nomme plus ce qui part` };
  }
  const nenntM01 = `${m.text} ${m.details}`.includes(BE_HUB.m01);
  const motif = `VT2609 BE-EL1 · einsatzleiter-plan-jour-desactiver · ${tagVon(g)} · chaine S (sequence finale)`;
  const antwort = await modalBestaetigen(page, { freitext: motif, sekunden: 10 });
  if (!antwort.ok) return { statut: "FAIL", lu: { kette: "S", frage: m }, grund: `la boite de la desactivation : ${antwort.grund}` };
  let nachTage = null;
  for (let i = 0; i < 40; i++) {
    nachTage = await tageLesen(page);
    if (nachTage.ok && !nachTage.an.includes(d2)) break;
    await warten(500);
  }
  if (!nachTage || !nachTage.ok || nachTage.an.includes(d2)) {
    return { statut: "FAIL", lu: { kette: "S", frage: antwort.gelesen, nachTage }, grund: "le vendredi reste allume apres la confirmation" };
  }
  await klickSelektor(page, "#k2-detail button.k2-close").catch(() => null);
  const neu = await neuLaden(page, o, g);
  if (!neu.ok) return { statut: "FAIL", lu: { kette: "S", frage: antwort.gelesen }, grund: `rechargement impossible : ${neu.grund}` };
  const w2 = await hubWoche(page, o, g);
  if (!w2.ok) return { statut: "BLOCKED", lu: { kette: "S" }, grund: `apres le rechargement, Wochenplan : ${w2.grund}` };
  const nach = await hubKarten(page, titel);
  if (nach.some((k) => k.d === d2)) {
    return { statut: "FAIL", lu: { kette: "S", nach: nach.map((k) => k.d) }, grund: `apres le rechargement, le Probekasten porte encore une carte le vendredi (colonne n° ${d2})` };
  }
  if (!nach.some((k) => k.d === d1)) {
    return { statut: "FAIL", lu: { kette: "S", nach: nach.map((k) => k.d) }, grund: "la desactivation du vendredi a emporte aussi le jeudi : la fiche promet que la Baustelle reste" };
  }
  ketteSSchreiben(fenster.sha, { tag_aus_am: new Date().toISOString(), tag_aus_motif: motif });
  return { statut: "PASS", lu: {
    kette: "S", titel, jourDesactive: d2, jourIntact: d1, team_vorher: team.map((z) => z.gemeldet),
    frage: antwort.gelesen, frage_nennt_m01: nenntM01, klausel_gespielt: true,
    tageVorher: vorTage.an, tageNachher: nachTage.an, kartenNachher: nach.map((k) => k.d),
    folge: "la Schicht de l Anfrage S n a plus d homme : le cas « 🔎 » (nicht_erschienen) nait au Leitstand du Kraftstoff (kraftstoff-rueckzahlung-anfordern, etape suivante de la fenetre)",
    restauration: "plan:week (le vendredi), state:notifv2 (« Aus Schicht entfernt » a m01) et state:eventlog (tag_deaktiviert) reviennent a la photo A",
  } };
}

// ============================================================
//  LA TABLE DES GESTES. L ordre est celui des pages du document, et c est
//  aussi l ordre dans lequel be-lauf les joue (tri par `pdf`).
// ============================================================
export const GESTE = {

  // ----------------------------------------------------------
  //  S25 · Cockpit, la vue du jour.
  //  Fiche : ouverture du Cockpit, neuf familles de WARNUNGEN, chaque ligne
  //  porte un `ziel` et s ouvre (oeffneWarnung). Aucune porte d ecriture, et
  //  le bouton « als abgerechnet markieren » ne doit PAS etre offert a ce
  //  profil (["master","chefin"] seulement).
  // ----------------------------------------------------------
  "einsatzleiter-cockpit-accueil": async (page, o, g) => {
    const auf = await zumCockpit(page, o);
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };
    const lu = await cockpitLesen(page);
    if (!lu.kopfDa) return { statut: "FAIL", lu, grund: "le Cockpit est atteint mais son en tete `.cock-head` ne se rend pas" };
    if (!lu.kacheln.length) return { statut: "FAIL", lu, grund: "aucune tuile `.kpi` dans le Cockpit" };

    // La fiche dit : « cliquer une warning ouvre directement l ecran
    // concerne ». On MESURE l effet, pas le clic : l entree active du menu
    // change, ou bien une boite de lecture s ouvre (l avertissement sans
    // `ziel`, l anniversaire). Les deux sont des issues prevues.
    // ========================================================
    //  TROIS ISSUES PREVUES, PAS DEUX.
    //
    //  La recette cliquait la PREMIERE `.warnrow.klickbar` du document, quelle
    //  qu elle soit, et exigeait une navigation ou une boite. Or la famille
    //  « Nachweis laeuft ab / ABGELAUFEN » porte `ziel:{view:"stamm"}`, et
    //  `go(v)` refuse quand `allow` ne contient pas la vue : `DISPO_ALLOW`
    //  n accorde PAS « stamm » a l Einsatzleitung (roles.js). Le clic ne
    //  navigue pas, n ouvre aucune boite, et pose un TOAST de refus
    //  (`data-typ="warn"`) plus une ligne `zugriff_verweigert` au Verlauf.
    //  Des que la semaine du jour n avait aucun conflit, cette ligne etait la
    //  premiere et l ancre rendait FAIL sur une application qui applique
    //  correctement sa propre matrice de roles.
    //
    //  Le refus est donc une TROISIEME issue prevue, au meme titre que la
    //  navigation et que la boite de lecture de l anniversaire. On ne rend
    //  FAIL que si le clic ne produit AUCUNE des trois : la, et la seulement,
    //  la ligne est annoncee cliquable et ne mene nulle part.
    //
    //  Le refus se reconnait a `data-typ`, pas a sa phrase : le libelle passe
    //  par tt() et change avec la langue du compte.
    // ========================================================
    let warnungKlick = { versucht: false };
    if (lu.warnungen.klickbar > 0) {
      const vorher = await aktiveEintragung(page);
      await toastsHorchen(page);
      await toastsHolen(page);
      const geklickt = await klickSelektor(page, ".warnrow.klickbar");
      await warten(2000);
      const modal = await modalLesen(page);
      const nachher = await aktiveEintragung(page);
      const toasts = await toastsHolen(page);
      const warnToasts = toasts.filter((t) => String(t.typ || "") === "warn");
      warnungKlick = {
        versucht: true, geklickt, zeile: lu.warnungen.zeilen[0] || null,
        vorher: vorher && vorher.text, nachher: nachher && nachher.text,
        navigiert: !!(vorher && nachher && vorher.text !== nachher.text),
        leseBox: modal ? modal.titel : null,
        abgewiesen: warnToasts.length > 0,
        toasts: toasts.map((t) => ({ typ: t.typ, text: t.text })).slice(0, 4),
      };
      // Le retour est LU (il ne l etait pas) : une boite restee ouverte est un
      // voile plein ecran, et l ancre suivante aurait mesure « recouvert » sur
      // un ecran sain. On rend FAIL en nommant la boite plutot que de laisser
      // le defaut migrer vers un autre geste.
      if (modal) {
        const zu = await modalAbbrechen(page, 10);
        warnungKlick.leseBoxGeschlossen = zu.ok;
        if (!zu.ok) {
          return { statut: "FAIL", lu: { ...lu, warnungKlick, abbruch: zu },
            grund: `la boite de lecture ouverte par une ligne de WARNUNGEN & KONFLIKTE (« ${modal.titel || "sans titre"} ») `
              + `ne se referme pas : ${zu.grund}. L ecran reste sous son voile .modal-bg` };
        }
      }
      // ======================================================
      //  LE RETOUR AU COCKPIT SE JUGE. Il ne l etait pas : le resultat de
      //  `zumCockpit` etait JETE. Or le clic peut avoir NAVIGUE — c est meme
      //  l issue nominale, ancre `const oeffneWarnung=async(w)=>` qui fait
      //  `return goto(w.ziel.view,…)`. Si le retour echouait, tout ce qui
      //  suit se mesurait sur un AUTRE ecran : `abrechnung` n y trouvait
      //  aucune `section.sec`, rendait `sektion:false`, la garde de la fuite
      //  de droit etait sautee sans bruit, et l ancre rendait PASS en
      //  AFFIRMANT que la section WOCHEN-ABSCHLUSS n offre aucune commande a
      //  l Einsatzleitung. Un PASS pris sur un ecran qu on n a pas regarde.
      //  Le motif nomme l ecran ou l on est reste, pour que le pupitre sache
      //  d ou repartir.
      // ======================================================
      const zurueck = await zumCockpit(page, o);
      warnungKlick.zurueckImCockpit = zurueck.ok;
      if (!zurueck.ok) {
        const wo = await aktiveEintragung(page);
        return { statut: "FAIL", lu: { ...lu, warnungKlick, zurueck },
          grund: "le clic sur une ligne de WARNUNGEN & KONFLIKTE a emmene l ecran ailleurs et le Cockpit n est plus "
            + `atteignable pour y revenir : ${zurueck.grund}. Ecran ou le balayage est reste : `
            + `« ${(wo && wo.text) || "inconnu"} » (vue « ${(wo && wo.view) || "?"} »). Rien n a ete ecrit — le clic `
            + "d une WARNUNG est une navigation —, mais la suite de cette ancre (la fuite de droit de la section "
            + "WOCHEN-ABSCHLUSS) n a PAS pu etre mesuree, et l ancre suivante demarrera sur cet ecran la. Geste du "
            + "pupitre : revenir a STEUERUNG › Cockpit a la main." };
      }
      if (!warnungKlick.navigiert && !warnungKlick.leseBox && !warnungKlick.abgewiesen) {
        return { statut: "FAIL", lu: { ...lu, warnungKlick },
          grund: "une ligne de WARNUNGEN & KONFLIKTE est annoncee cliquable et ne produit RIEN : ni navigation, ni boite "
            + "de lecture, ni toast de refus de `go()`" };
      }
    }

    // ========================================================
    //  LE DROIT QUI NE DOIT PAS FUIR — ET QUI SE JUGE, MAINTENANT.
    //
    //  La fiche est explicite : la cloture comptable de la semaine est
    //  reservee a ["master","chefin"], et « le bouton als abgerechnet
    //  markieren n apparait meme pas » pour l Einsatzleitung (App.jsx,
    //  `["master","chefin"].includes(drole||"")`). La recette collectait les
    //  libelles des `button.linkbtn` de la section et n en faisait RIEN : une
    //  fuite de droit passait en PASS.
    //
    //  DEUX PIEGES EVITES ICI. (1) `.sec-t` passe par tt() : chercher le mot
    //  « ABSCHLUSS » rend `sektion:false` sous un compte non allemand, et la
    //  lecture se perd en silence — on reconnait donc la section a sa FORME,
    //  la seule du Cockpit dont la ligne `.drow` ne porte que des pastilles
    //  `.wchip` et aucune plage horaire `.time-pill`. (2) on ne lit pas le
    //  TEXTE du bouton (traduit lui aussi) mais sa POSITION : dans cette
    //  `.drow`, le seul `button.linkbtn` possible EST celui de la cloture.
    // ========================================================
    const abrechnung = await page.evaluate(() => {
      const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
      const secs = [...document.querySelectorAll("section.sec")];
      const parForm = secs.find((s) => {
        const r = s.querySelector(".sec-b .drow");
        return !!r && r.querySelectorAll(".wchip").length >= 3 && !r.querySelector(".time-pill");
      });
      const parTitel = secs.find((s) => /ABSCHLUSS/i.test(n(s.querySelector(".sec-t"))));
      const sec = parForm || parTitel;
      if (!sec) return { sektion: false, abschnitte: secs.map((s) => n(s.querySelector(".sec-t"))) };
      const zeile = sec.querySelector(".sec-b .drow");
      return {
        sektion: true, wie: parForm ? "forme" : "titre", titel: n(sec.querySelector(".sec-t")),
        marken: [...(zeile ? zeile.querySelectorAll(".wchip") : [])].map((c) => n(c)),
        knoepfe: [...(zeile || sec).querySelectorAll("button.linkbtn")].map((b) => ({ text: n(b), klasse: b.className })),
      };
    });
    if (abrechnung.sektion && abrechnung.knoepfe.length) {
      return { statut: "FAIL", lu: { ...lu, warnungKlick, wochenAbschluss: abrechnung },
        grund: `la ligne de la section WOCHEN-ABSCHLUSS offre ${abrechnung.knoepfe.length} commande(s) a `
          + "l Einsatzleitung : la cloture comptable de la semaine est reservee a [\"master\",\"chefin\"], et la fiche dit "
          + "que le bouton « als abgerechnet markieren » ne doit meme pas apparaitre pour ce profil. Libelle(s) lu(s) : "
          + abrechnung.knoepfe.map((b) => b.text).join(" · ") };
    }

    // ========================================================
    //  DEUX CLAUSES, DEUX DRAPEAUX — ET LE `hinweis` NE LES AFFIRME PLUS.
    //
    //  Il ecrivait sans condition « Deux faits sont juges ici ». Or aucun des
    //  deux ne l est toujours :
    //   · le clic d une WARNUNG n est joue que si la semaine du jour porte au
    //     moins une `.warnrow.klickbar` ; une semaine sans conflit laisse
    //     `warnungKlick.versucht` a faux et rien n a ete exerce ;
    //   · la fuite de droit n est jugee que si la section a ete TROUVEE ;
    //     `abrechnung.sektion === false` (la section n existe pas dans ce
    //     Cockpit, ou aucune de ses deux reconnaissances ne mord) laisse la
    //     garde sautee.
    //  Le lot connait le bon patron et l appliquait deja ailleurs
    //  (`klausel_gespielt: pose.ok` chez jour-desactiver,
    //  `tuerKlausel_gespielt` chez dupliquer) : il manquait ici. Un drapeau
    //  faux n est pas un rouge — la clause n est simplement pas couverte par
    //  ce lauf, et le rapport le dit au lieu de le taire.
    // ========================================================
    const warnKlausel = warnungKlick.versucht === true;
    const abrechnungKlausel = abrechnung.sektion === true;
    return { statut: "PASS", lu: { ...lu, warnungKlick, wochenAbschluss: abrechnung,
      warnklausel_gespielt: warnKlausel,
      abschlussklausel_gespielt: abrechnungKlausel,
      hinweis: "le Cockpit ne trace rien EN LECTURE : c est un tableau de bord, la preuve est ce qu il rend. "
        + (warnKlausel
          ? "Le clic d une WARNUNG a ete joue et a produit l une des trois issues prevues (navigation, boite de "
            + "lecture, refus de `go()` avec son toast), et l ecran est revenu au Cockpit. "
          : "La clause du clic n a PAS ete exercee par ce lauf : la semaine affichee ne porte aucune ligne "
            + "`.warnrow.klickbar`, donc rien n a ete clique. ")
        + (abrechnungKlausel
          ? "La section WOCHEN-ABSCHLUSS a ete trouvee et ne porte AUCUNE commande pour ce profil : la fuite de droit "
            + "est jugee."
          : "La clause du droit n a PAS ete exercee : la section WOCHEN-ABSCHLUSS n a ete reconnue ni par sa FORME "
            + "(la seule `.drow` du Cockpit qui porte au moins trois `.wchip` et aucune `.time-pill`) ni par son "
            + "titre. Aucune commande n a donc ete cherchee, et ce PASS ne dit RIEN de la fuite de droit. Sections "
            + "lues : " + (abrechnung.abschnitte || []).join(" · ")) } };
  },

  // ----------------------------------------------------------
  //  S25 · Cockpit, bestätigen / ablehnen des Ist-Zeiten hors tolerance.
  //
  //  AUCUN NUMERO DE LIGNE DANS LES MOTIFS. src/legacy/App.jsx est reecrit
  //  d heure en heure par l autre fenetre : la reparation d hier citait 3628,
  //  3724, 14194, 14124, 14222, 14199, 14583 et 14601, et la contre-lecture a
  //  deja trouve trois de ces renvois decales. Un renvoi faux vaut un renvoi
  //  absent : on ne cite plus que des ANCRES que l on retrouve par grep.
  //
  //  LA PRECONDITION N EST PAS SEULEMENT HORS DE CE PROFIL : ELLE EST HORS DU
  //  BALAYAGE ENTIER. Le bloc n existe que si `state:ist` porte une entree au
  //  statut « offen » : ancre du calcul `const istOffen=Object.entries(ist||{})`,
  //  ancre de la garde
  //  `istOffen.length>0&&["master","chefin","einsatzleiter"].includes(drole||"")`.
  //
  //  UN SEUL PRODUCTEUR *PAR LIGNE*, ET CINQ ECRIVAINS EN TOUT. La reparation
  //  d hier ecrivait « ce statut n a QU UN ecrivain dans toute l app ». C est
  //  FAUX, et la contre-lecture a eu raison de le relever : cinq chemins
  //  ecrivent `state:ist`, et deux d entre eux peuvent bel et bien y deposer
  //  « offen ». Ce qui est vrai, et qui suffit, est plus etroit : un seul
  //  chemin pose « offen » SUR UNE LIGNE, a partir d un geste humain ; les
  //  autres ECRASENT le magasin entier, ce qui en fait des chemins interdits
  //  (regle F) plutot que des semoirs.
  //   ① `MaPlan#saveIst` (ancre `const saveIst=async(e,dd,von,bis)=>`) calcule
  //      le statut par `const st=Math.abs(istN-e.net)<=tol?"ok":"offen"` avec
  //      `const tol=+data.stammdaten.istToleranz||15`, et ecrit la ligne seule
  //      (`setIst({...ist,[e.id]:{von,bis,st,...,plan:e.net}})`). C est LE
  //      producteur, et il vit dans la vue du Mitarbeiter.
  //   ② `useDemo` (ancres `const useDemo=async()=>` et `setIst(S.ist||{})`)
  //      pose bien du « offen » — la graine le porte, ancre `st:"offen"` dans
  //      src/lib/demoData.js — et il n est derriere AUCUN role : il pend au
  //      bouton « Demo laden » de l ecran de connexion (ancre `onDemo={useDemo}`).
  //      Mais il REMPLACE tout le monde : semaines, Stammdaten, et les vingt
  //      magasins d etat. Le jouer sur le staging effacerait la campagne
  //      VT2609 entiere. Interdit par la regle F, pas par un droit.
  //   ③ `tabellenWiederherstellen` (src/lib/backup.js) restaure les tables
  //      d une photo, et `state:ist` est dans sa liste. Meme nature que ② :
  //      un retour dans le temps de tout le magasin, pas un semis.
  //   ④ la Praesenz-Kontrolle de la Durchfuehrung pose `st: "ok"` EN DUR
  //      (ancre `setIst && setIst({ ...ist,` dans
  //      src/modules/durchfuehrung/components/PraesenzKontrolle.jsx), quelles
  //      que soient les heures tapees : elle ne peut pas produire « offen ».
  //   ⑤ le semis d usine pose `st: "ok"` lui aussi (ancre `quelle: "saat"`
  //      dans src/modules/einsatzsteuerung/saat.js) et son retrait
  //      `istOhneSaat` (ancre `setIst(istOhneSaat(ist, week.tag, bi))` dans
  //      SaatPanel.jsx) ne fait qu enlever. Son panneau n est de toute facon
  //      rendu qu au master ET avec `?saat=1` : ancre
  //      `export function saatSichtbar(rolle, suche)`, qui exige
  //      `String(rolle||"")==="master"` puis `get("saat") === "1"`.
  //  Enfin les deux boutons de CE bloc CONSOMMENT le statut (ancres
  //  `setIst({...ist,[id]:{...r,st:"ok"}})` et `st:"abgelehnt",motiv:`) : ils
  //  ne le creent pas.
  //  Or ① vit dans la vue du Mitarbeiter : soit le compte mNN sur son propre
  //  plan, soit un admin par la Mitarbeiter-Ansicht empruntee (ancre
  //  `onViewAsMa&&istAdmin(drole)`), et `istAdmin` ne rend vrai que pour
  //  master et chefin (ancre `export function istAdmin(drole){` dans
  //  src/lib/roles.js). L Einsatzleitung n a aucune porte vers ce statut.
  //
  //  ET LE LOT VOISIN NE LA SEME PAS NON PLUS. `mitarbeiter-1` passe bien par
  //  cette porte (ancre « mitarbeiter-ist-zeit »), mais il pose les heures DU
  //  PLAN, lues sur la carte (decision du pupitre, REZEPTE §7.2) : l ecart
  //  vaut zero, donc `st:"ok"`, jamais « offen ». Et le detourner ne suffirait
  //  pas tant que le mois du jour reste CLOS : `saveIst` lit
  //  `abschlussRepository.istGeschlossen(mon)` et part sur une Klärung de paie
  //  (ancre `tt("Monat abgeschlossen — Korrektur anfragen?")`) sans jamais
  //  toucher `state:ist`.
  //
  //  CE QUE LE LOT FAIT DONC. (1) Il MESURE l absence au lieu de la supposer :
  //  le compte est l un des trois que la garde accepte, si bien que l absence
  //  du bloc ne peut venir que de `istOffen.length === 0`. (2) Il refuse de
  //  decider A LA PLACE DE LA CAMPAGNE le jour ou le bloc apparaitra.
  //  Confirmer, c est faire entrer des heures dans une paie — l app le dit
  //  elle-meme a l ecran, dans le sous-titre du bloc (« Bestätigte Ist-Zeiten
  //  fließen in den Lohn. ») et dans le detail de sa question (ancre
  //  `tt("Die bestätigten Ist-Zeiten fließen in den Lohn dieses Monats.")`).
  //  C est cette phrase-la qui fait foi, et non le commentaire de source de
  //  DurchfuehrungBoard.jsx que la reparation d hier citait comme s il etait
  //  une clause de la fiche : il n en est pas une.
  //  Et DEPUIS CET ECRAN il n y a pas de retour : des la premiere ecriture la
  //  ligne quitte le bloc, et seule une nouvelle declaration du Mitarbeiter
  //  pourrait la ramener a « offen ». La recette ne decide donc que d une
  //  ligne dont le chantier porte la marque de CE lot (`BE-EL1`) ; sur une
  //  ligne de la campagne ou d un lot voisin elle rend BLOCKED en nommant la
  //  porte de retour qui manque a ce profil (consigne du 13.09). Et depuis la
  //  reparation du 23.09 la marque ne suffit plus : la porte de retour est
  //  CHERCHEE A L ECRAN avant tout clic, parce que le chantier est a nous mais
  //  l homme et son mois de paie sont ceux de la campagne.
  //
  //  RIEN NE SE DECIDE SUR UN MOT ALLEMAND — ET LA PREUVE QUI ETAIT ECRITE
  //  ICI ETAIT FAUSSE. Ce bandeau affirmait que le titre du bloc est
  //  « volontairement HORS de `tt()` dans la source » et « reste le meme dans
  //  les six langues ». C est faux deux fois, mesure dans la source du jour :
  //   ① le composant qui rend la section traduit son titre — ancres
  //     `function Sec({n,t,sub,children,actions})` puis
  //     `<span className="sec-t">{tt(t)}</span>` dans src/legacy/App.jsx ; le
  //     bloc passe bien par lui (ancre
  //     `istOffen.length>0&&["master","chefin","einsatzleiter"].includes(drole||"")&&<Sec`) ;
  //   ② tt() porte une regle dediee a cette forme exacte — ancre
  //     `// "TITEL (3)" → "TITEL" übersetzen, Zusatz behalten` dans
  //     src/i18n.js : elle coupe la parenthese et traduit la tete. Et la cle
  //     `"IST-ZEITEN BESTÄTIGEN"` EST au dictionnaire fr (« CONFIRMER LES
  //     HEURES RÉELLES ») comme au dictionnaire en (« CONFIRM ACTUAL TIMES »).
  //  Le verdict tenait quand meme — le repli par la FORME rattrapait tout —,
  //  mais il tenait par accident, et un lecteur qui aurait cru cette phrase
  //  aurait pu retirer le repli. L ordre est donc INVERSE dans les deux
  //  fonctions concernees (`istBlockLesen` et `istKnopfKlicken`) : la FORME du
  //  bloc (`.drow span.mono` + `.linkbtn.gefahr`) decide, le titre n est plus
  //  qu un filet. Tout le reste se lit sur des DONNEES ou des classes : `.b`
  //  (le nom de l homme), `.fns` (le nom du chantier, une donnee saisie),
  //  `.mono` (des chiffres), `button.linkbtn` et sa classe `gefahr`,
  //  `.modal-bg .m-actions button.btn-prim`.
  // ----------------------------------------------------------
  "einsatzleiter-cockpit-ist-zeiten": async (page, o, g) => {
    const auf = await zumCockpit(page, o);
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };
    const bloc = await istBlockLesen(page);

    // ========================================================
    //  L ABSENCE SE NOMME PAR SA CAUSE, PAS PAR SON SYMPTOME.
    //  Deux conditions ferment ce bloc (ancre de la garde,
    //  `istOffen.length>0&&["master","chefin","einsatzleiter"]`) : le role, et
    //  le compte. La premiere est VRAIE ici — « einsatzleiter » est l un des
    //  trois roles listes —, donc l absence du bloc ne peut venir que de la
    //  seconde. Ce n est pas un refus de droit, et le motif le dit.
    // ========================================================
    if (!bloc.da) {
      return { statut: "BLOCKED",
        lu: { ...bloc,
          rolle_in_der_garde: "einsatzleiter — l un des trois roles acceptes par la garde du bloc, donc le droit passe",
          fehlende_bedingung: "istOffen.length > 0 (ancre `const istOffen=Object.entries(ist||{})`)" },
        grund: `${ENTSCHEIDUNG_1}. ` + "le bloc « IST-ZEITEN BESTÄTIGEN » n est pas rendu, et ce n est PAS un refus de droit : le profil "
          + "einsatzleiter est l un des trois que la garde accepte (ancre App.jsx "
          + "`istOffen.length>0&&[\"master\",\"chefin\",\"einsatzleiter\"].includes(drole||\"\")`), si bien que la seule "
          + "condition qui manque est le compte — aucune entree de `state:ist` n est au statut « offen » (ancre "
          + "`const istOffen=Object.entries(ist||{})`). "
          + "QUI PEUT POSER « offen » : cinq chemins ecrivent `state:ist`, mais un seul le pose LIGNE PAR LIGNE a "
          + "partir d un geste humain — `MaPlan#saveIst` (ancre `const saveIst=async(e,dd,von,bis)=>`), qui calcule "
          + "`const st=Math.abs(istN-e.net)<=tol?\"ok\":\"offen\"` avec `const tol=+data.stammdaten.istToleranz||15`. "
          + "Les autres ne sement pas, ils ECRASENT : `useDemo` (ancres `const useDemo=async()=>` et "
          + "`setIst(S.ist||{})`) depose bien du « offen » — sa graine le porte, ancre `st:\"offen\"` dans "
          + "src/lib/demoData.js — et il n est derriere aucun role (ancre `onDemo={useDemo}`, bouton « Demo laden » de "
          + "l ecran de connexion), mais il remplace la totalite du monde et effacerait la campagne VT2609 : chemin "
          + "INTERDIT par la consigne du 13.09, pas par un droit ; `tabellenWiederherstellen` (src/lib/backup.js) "
          + "restaure `state:ist` depuis une photo, meme nature. Les deux derniers ne peuvent pas produire « offen » : "
          + "la Praesenz-Kontrolle pose `st: \"ok\"` EN DUR (ancre `setIst && setIst({ ...ist,` dans "
          + "PraesenzKontrolle.jsx) et le semis d usine aussi (ancre `quelle: \"saat\"` dans saat.js), dont le panneau "
          + "exige master ET `?saat=1` (ancre `export function saatSichtbar(rolle, suche)`). Les deux boutons de ce "
          + "bloc consomment le statut (ancres `setIst({...ist,[id]:{...r,st:\"ok\"}})` et `st:\"abgelehnt\",motiv:`) "
          + "au lieu de le creer. Or `saveIst` vit dans la vue du Mitarbeiter, a laquelle ce compte n a pas acces : la "
          + "Mitarbeiter-Ansicht empruntee exige `istAdmin(drole)` (ancre `onViewAsMa&&istAdmin(drole)`), qui ne rend "
          + "vrai que pour master et chefin (ancre `export function istAdmin(drole){` dans src/lib/roles.js). "
          + "PRECONDITION, SON PORTEUR ET SON GESTE : un compte mNN, sur son propre Plan, ligne « 🕒 Ist » de la carte "
          + "(ancre `data-testid=\"mc-ln-ist\"`) puis le bouton `tt(\"Zeiten erfassen\")`, avec un couple von/bis "
          + "ecarte de PLUS DE 15 MINUTES du plan. Le seul lot du balayage qui passe par cette porte est "
          + "`mitarbeiter-1` (ancre « mitarbeiter-ist-zeit »), et il ne seme pas : il pose volontairement les heures "
          + "DU PLAN (REZEPTE §7.2), donc un ecart nul, donc `st:\"ok\"`. "
          + "LA CHAINE A MONTER, DANS CET ORDRE, car QUATRE conditions doivent tenir ensemble : (1) le mois de la "
          + "Schicht doit etre OUVERT — sur un mois clos `saveIst` lit `abschlussRepository.istGeschlossen(mon)` et "
          + "part sur une Klärung de paie (ancre `tt(\"Monat abgeschlossen — Korrektur anfragen?\")`) sans ecrire "
          + "`state:ist` ; 2026-10 etant clos par accident, il faut que la chefin le rouvre (ancres "
          + "`tt(\"Monat wieder öffnen\")` et `abschlussRepository.oeffnen({ monat, grund, rolle: drole` dans "
          + "src/modules/abschluss/components/MonatsAbschluss.jsx, motif obligatoire) ; (2) la Schicht doit etre "
          + "PASSEE ou du jour et COMPTEE (ancre `dd&&dd<=new Date()&&e.wirk.zaehlt`, qui ouvre la ligne "
          + "`data-testid=\"mc-ln-ist\"`), sans quoi la ligne « 🕒 Ist » n existe pas sur la carte du Mitarbeiter — le "
          + "Kasten « BE-EL2 Probekasten 2026-10-07 » ne convient donc pas, il est pose le JEUDI 08.10, donc dans le "
          + "futur de l horloge de test, ET il porte la marque d un AUTRE lot, que la regle F ne couvre pas ici ; "
          + "(3) la Schicht doit vivre sur un chantier MARQUE « BE-EL1 » pour que ce lot "
          + "puisse la decider sans toucher la campagne (voir le garde-fou ci-dessous). Un chantier de ce lot "
          + "conviendrait (« BE-EL1 Probebaustelle <tag> », pose par « einsatzleiter-plan-kasten-poser » et peuple par "
          + "« einsatzleiter-plan-equipe-affecter »), mais il est DETRUIT par la derniere ancre du lot (`delB`, qui "
          + "purge aussi `state:ist` — ancre `for (const key of [\"state:ist\", \"state:anwesen\", \"state:psaq\"])` "
          + "dans src/lib/baustelleCascade.js) : la semence devrait donc etre plantee et consommee DANS LE MEME "
          + "balayage, entre l affectation de l homme et la suppression de la Baustelle ; (4) et meme alors, la PORTE "
          + "DE RETOUR devrait etre rendue a l ecran avant le clic — le groupe `.side-grp.mvs-grp` de la barre "
          + "laterale (ancre `function MaViewSwitch({list,onPick})`, garde `onViewAsMa&&istAdmin(drole)`) —, parce "
          + "que le chantier est a ce lot mais l homme et son mois de paie sont ceux de la campagne. Sans cette "
          + "quatrieme condition l ancre reste BLOCKED meme quand le bloc apparait." };
    }
    if (!bloc.zeilen.length) {
      return { statut: "FAIL", lu: bloc,
        grund: "le bloc « IST-ZEITEN BESTÄTIGEN » est rendu sans aucune ligne : son titre annonce `istOffen.length` "
          + "et la garde qui l ouvre exige ce meme compte non nul (ancre "
          + "`istOffen.length>0&&[\"master\",\"chefin\",\"einsatzleiter\"]`), le corps ne peut donc pas etre vide" };
    }

    // ========================================================
    //  LE GARDE-FOU : ON NE DECIDE QUE DE CE QUE LE BALAYAGE A SEME.
    //  Ce qui se joue ici n est pas une lecture : c est un releve d heures qui
    //  ENTRE DANS LE LOHN d une personne reelle. C est l app qui le dit a
    //  l ecran, et c est cette phrase-la qui fait foi : le sous-titre du bloc
    //  (« Bestätigte Ist-Zeiten fließen in den Lohn. ») et le detail de sa
    //  question (ancre `tt("Die bestätigten Ist-Zeiten fließen in den Lohn
    //  dieses Monats.")`). Et il n y a pas de porte de retour depuis cet ecran
    //  — c etait le garde manquant. On ne touche donc qu une ligne dont le
    //  chantier porte la marque `BE-EL1`, celle de CE lot : ni une ligne de la
    //  campagne VT2609 (consigne du 13.09), ni une ligne semee par un lot
    //  voisin (« BE-EL2 … » et les autres), que la regle F ne couvre pas.
    // ========================================================
    // ========================================================
    //  24.09.2026 — SEQUENCE FINALE (JOSAN_V10_SCHLUSSSEQUENZ=spielen,
    //  staging, photo A relue). La porte de retour qui manque a ce profil
    //  (Mitarbeiter-Ansicht, istAdmin) n est plus exigee : dans la fenetre, le
    //  retour EST la restauration de la photo A (`state:ist` est dans
    //  BACKUP_KEYS). La ligne confirmee n est pas « la premiere venue » : c est
    //  CELLE que mitarbeiter-ist-zeit (arme, sous m01) vient de semer dans la
    //  meme fenetre, relue au carnet (nom et heures declarees). Hors fenetre,
    //  rien ne change.
    // ========================================================
    const fensterIst = fensterPruefen(page);
    if (fensterIst.armiert && !fensterIst.ok) {
      return { statut: "BLOCKED", lu: { zeilen: bloc.zeilen.length }, grund: `einsatzleiter-cockpit-ist-zeiten (sequence finale) : ${fensterIst.grund}` };
    }
    const imFenster = fensterIst.ok;
    const istNotiz = imFenster ? fensterNotizLesen(fensterIst.sha, "ist_offen") : null;
    if (imFenster && !(istNotiz && istNotiz.name && istNotiz.von && istNotiz.bis)) {
      return { statut: "BLOCKED", lu: { zeilen: bloc.zeilen.map((z) => ({ name: z.name, ort: z.ort, plan: z.plan })), carnet: istNotiz },
        grund: "sequence finale : le carnet de la fenetre ne nomme aucune ligne Ist semee (cle schluss_be.ist_offen) — a jouer avant, sous m01 : mitarbeiter-ist-zeit arme (heures declarees a plus de 15 min du plan, donc « offen »). Ce lot ne confirme pas une autre ligne du bloc" };
    }
    const meine = imFenster
      ? bloc.zeilen.filter((z) => z.name === istNotiz.name && String(z.plan || "").includes(istNotiz.von) && String(z.plan || "").includes(istNotiz.bis))
      : bloc.zeilen.filter((z) => BE_MARKE.test(z.ort || "") || BE_MARKE.test(z.text || ""));
    if (imFenster && meine.length !== 1) {
      return { statut: "BLOCKED", lu: { zeilen: bloc.zeilen.map((z) => ({ name: z.name, ort: z.ort, plan: z.plan })), carnet: istNotiz },
        grund: `sequence finale : ${meine.length} ligne(s) du bloc portent l homme « ${istNotiz.name} » et les heures ${istNotiz.von}–${istNotiz.bis} semees dans la fenetre (attendu : exactement une)` };
    }
    if (!meine.length) {
      return { statut: "BLOCKED",
        lu: { zeilen: bloc.zeilen.map((z) => ({ name: z.name, ort: z.ort, plan: z.plan })),
          marke_gesucht: String(BE_MARKE) },
        grund: `${ENTSCHEIDUNG_1}. le bloc porte ${bloc.zeilen.length} ligne(s), mais AUCUNE sur un chantier marque « BE-EL1 » (la marque `
          + "de ce lot) : elles appartiennent a la campagne VT2609, ou a un lot voisin dont ce lot n est pas le "
          + "fabricant. Ce lot ne les decide pas. Confirmer, c est faire entrer des "
          + "heures dans la paie d une personne reelle — l app l ecrit elle-meme sous le titre du bloc "
          + "(« Bestätigte Ist-Zeiten fließen in den Lohn. ») et dans le detail de sa question (ancre "
          + "`tt(\"Die bestätigten Ist-Zeiten fließen in den Lohn dieses Monats.\")`) — et DEPUIS CET ECRAN il n y a "
          + "pas de retour : des que le statut passe a « ok » (ancre `setIst({...ist,[id]:{...r,st:\"ok\"}})`) ou "
          + "« abgelehnt » (ancre `st:\"abgelehnt\",motiv:`), la ligne quitte le bloc, dont la garde n admet que le "
          + "statut « offen » (ancre `const istOffen=Object.entries(ist||{})`). LA PORTE DE RETOUR MANQUANTE, nommee : "
          + "seule une nouvelle declaration du Mitarbeiter (sa carte, ligne `data-testid=\"mc-ln-ist\"` → bouton "
          + "`tt(\"Zeiten erfassen\")` → `saveIst`) peut reposer « offen », et ce profil n y a pas acces (`istAdmin` "
          + "ne rend vrai que pour master et chefin, ancre `export function istAdmin(drole){` dans src/lib/roles.js). "
          + "Chantier(s) lu(s) : " + bloc.zeilen.map((z) => z.ort || z.name).join(" · ") };
    }
    // ========================================================
    //  LA PORTE DE RETOUR SE CONSTATE AVANT DE TOUCHER QUOI QUE CE SOIT.
    //
    //  C est la regle que deux recettes ont violee le 17.09, et elles ont
    //  laisse le monde casse : l une a ferme le mois de paie 2026-10 sans
    //  savoir le rouvrir, l autre a pose un Storno sans le lever. Ici le
    //  geste est de la meme famille et il est pire : confirmer une Ist-Zeit
    //  fait entrer des heures dans le Lohn d une PERSONNE REELLE de la
    //  campagne — l app l ecrit elle-meme sous le titre du bloc
    //  (« Bestätigte Ist-Zeiten fließen in den Lohn. ») et dans le detail de
    //  sa question (ancre `tt("Die bestätigten Ist-Zeiten fließen in den Lohn
    //  dieses Monats.")`).
    //
    //  CE QUE LA RECETTE S AUTORISAIT, ET POURQUOI ELLE NE LE PEUT PAS. Elle
    //  se reclamait de la regle F (« un objet que la recette a fabrique »)
    //  parce que la ligne porte la marque du balayage. Mais la marque porte
    //  sur le NOM DU CHANTIER : l HOMME, lui, est un Mitarbeiter reel de la
    //  campagne, et le mois de paie touche est celui de la campagne. Un
    //  chantier marque ne rend pas la paie de cet homme reversible. Elle le
    //  SAVAIT, d ailleurs : le bandeau ci-dessus nommait deja la porte
    //  manquante, et posait le fait quand meme. C est exactement la
    //  signature que le contre-lecteur cherchait.
    //
    //  ON NE SUPPOSE PLUS, ON MESURE (voir `rueckwegIstZeiten`). Tant que
    //  l ecran n offre pas a CE profil de quoi reposer « offen », l ancre ne
    //  clique rien et rend BLOCKED en nommant la precondition. Le jour ou la
    //  chaine de semis existera, la sonde verra la porte et l ancre jouera
    //  sans qu une ligne de plus soit ecrite ici.
    // ========================================================
    const rueckweg = await rueckwegIstZeiten(page);
    if (!imFenster && !rueckweg.maAnsicht) {
      return { statut: "BLOCKED",
        lu: { rueckweg,
          meineZeilen: meine.map((z) => ({ name: z.name, ort: z.ort, plan: z.plan })),
          marke_gesucht: String(BE_MARKE) },
        grund: `${ENTSCHEIDUNG_1}. le bloc porte ${meine.length} ligne(s) marquee(s) « BE-EL1 », mais RIEN N A ETE CLIQUE : la porte de `
          + "retour n est pas rendue a ce profil, et elle a ete cherchee A L ECRAN avant tout geste. Confirmer une "
          + "Ist-Zeit fait entrer des heures dans le Lohn d une personne reelle de la campagne (l app l ecrit sous le "
          + "titre du bloc, « Bestätigte Ist-Zeiten fließen in den Lohn. », et dans le detail de sa question, ancre "
          + "`tt(\"Die bestätigten Ist-Zeiten fließen in den Lohn dieses Monats.\")`), et le chantier marque ne rend "
          + "pas cette paie reversible : le chantier porte la marque du balayage, l HOMME est un Mitarbeiter de la "
          + "campagne. LA PORTE CHERCHEE : le groupe `.side-grp.mvs-grp` de la barre laterale (ancre "
          + "`function MaViewSwitch({list,onPick})`), rendu sous `onViewAsMa&&istAdmin(drole)` — `istAdmin` ne rend "
          + "vrai que pour master et chefin (ancre `export function istAdmin(drole){` dans src/lib/roles.js). "
          + `Barre laterale rendue : ${rueckweg.navDa ? "oui" : "NON (la sonde a pu mesurer trop tot)"} ; groupe `
          + "« Mitarbeiter-Ansicht » : absent. PRECONDITION POUR JOUER CETTE ANCRE, a monter dans le meme balayage : "
          + "un profil master ou chefin doit pouvoir reposer « offen » sur la ligne par `MaPlan#saveIst` (ancre "
          + "`const saveIst=async(e,dd,von,bis)=>`, carte du Mitarbeiter, ligne `data-testid=\"mc-ln-ist\"` puis "
          + "bouton `tt(\"Zeiten erfassen\")`) — donc, dans l ordre : mois de la Schicht OUVERT (2026-10 est clos par "
          + "accident ; ancres `tt(\"Monat wieder öffnen\")` et "
          + "`abschlussRepository.oeffnen({ monat, grund, rolle: drole`, motif obligatoire), Schicht PASSEE et COMPTEE "
          + "(ancre `dd&&dd<=new Date()&&e.wirk.zaehlt`), chantier marque BE-EL1, et le porteur de la porte de retour "
          + "present pendant tout le balayage. Tant que ces quatre conditions ne tiennent pas ensemble, ce geste ne "
          + "doit pas se jouer." };
    }

    const zeile = meine[0];
    const vorher = bloc.zeilen.length;
    // Les AUTRES lignes du bloc, retenues AVANT toute ecriture : elles sont le
    // temoin positif du rechargement, plus bas. Elles viennent de `state:ist`
    // lui-meme, ce qui est la seule preuve directe que ce magasin a ete relu.
    const zeugenZeilen = bloc.zeilen.filter((z) => z.i !== zeile.i).map((z) => ({ name: z.name, plan: z.plan }));

    // Le rang seul ne suffit pas : la ligne est RE-IDENTIFIEE et sa marque
    // RELUE dans le meme `evaluate` que le clic (voir `istKnopfKlicken`).
    const geklickt = await istKnopfKlicken(page, {
      // Dans la fenetre, la ligne est re-identifiee par son homme, son chantier
      // et ses heures (`erwartet`) ; la marque BE-EL1 n a pas d objet.
      i: zeile.i, gefahr: false, marke: imFenster ? null : BE_MARKE,
      erwartet: { name: zeile.name, ort: zeile.ort, plan: zeile.plan },
    });
    if (!geklickt.ok) {
      return { statut: "BLOCKED", lu: { zeile, bloc: bloc.zeilen.length, geklickt },
        grund: `le bouton de confirmation ne se joue pas : ${geklickt.grund}` };
    }

    // ========================================================
    //  LE CLIC N ECRIT RIEN — IL OUVRE UNE QUESTION (10e forme du faux vert).
    //  On lit la boite AVANT d y repondre, parce que son texte est compose du
    //  nom de l homme puis de ses heures declarees (ancre
    //  `tt("Ist-Zeiten bestätigen?")`, dont le `text:` est
    //  `${e?e.name:id} · ${r.von}–${r.bis} (…)`). Une boite qui s ouvrirait
    //  sans nommer personne ferait signer une paie a l aveugle, et un PASS
    //  pris apres coup ne l aurait jamais vu. On ne lit ni le titre ni le
    //  bouton : ce sont des libelles traduits — seuls le NOM et les CHIFFRES
    //  sont les memes dans les six langues.
    // ========================================================
    const box = await modalAbwarten(page, 12);
    if (!box) {
      return { statut: "FAIL", lu: { zeile, geklickt },
        grund: "le clic sur le bouton de confirmation n ouvre aucune boite : la source en ouvre une (ancre "
          + "`tt(\"Ist-Zeiten bestätigen?\")`), et rien ne doit etre ecrit avant la reponse" };
    }
    const boxZeiten = String(box.text || "").match(/\d{1,2}:\d{2}/g) || [];
    const nenntMann = !!zeile.name && String(box.text || "").includes(zeile.name);
    const nenntZeiten = boxZeiten.length >= 2 && boxZeiten.every((h) => String(zeile.plan || "").includes(h));
    if (!nenntMann || !nenntZeiten) {
      const zu = await modalAbbrechen(page, 10);
      return { statut: "FAIL", lu: { zeile, box, boxZeiten, nenntMann, nenntZeiten, abbruch: zu },
        grund: "la boite de confirmation ne redit pas ce qu elle fait signer : son texte est compose du nom de l homme "
          + "puis de ses heures declarees (ancre `tt(\"Ist-Zeiten bestätigen?\")`), et la lecture ne les retrouve pas. "
          + `${nenntMann ? "" : `l homme « ${zeile.name} » n y est pas nomme ; `}`
          + `${nenntZeiten ? "" : `les heures lues dans la boite (${boxZeiten.join(", ") || "aucune"}) ne sont pas celles de la ligne (« ${zeile.plan} ») ; `}`
          + `texte lu : « ${box.text} ». `
          + (zu.ok
            ? "La boite a ete ANNULEE et refermee : rien n a ete ecrit."
            : `LA BOITE N A PAS PU ETRE REFERMEE (${zu.grund}) : rien n a ete ecrit, mais l ecran reste sous son `
              + "voile .modal-bg et doit etre repris a la main avant l ancre suivante.") };
    }

    const frage = await modalBestaetigen(page, { sekunden: 12 });
    if (!frage.ok) return { statut: "FAIL", lu: { zeile, box, frage }, grund: frage.grund };

    // ========================================================
    //  RELIRE SANS RECHARGER, PUIS SEULEMENT RECHARGER UNE FOIS (lecon B).
    //  `setIst` est un etat React double d une ecriture miroir : l ecran se
    //  vide tout de suite, le serveur suit derriere. On relit donc d abord a
    //  l ecran (le bord de la fiche : « le bloc se vide des la premiere
    //  ecriture »), puis on attend que la file soit VIDE avant l unique
    //  rechargement qui separe « React a affiche » de « le serveur a garde ».
    // ========================================================
    let nachher = await istBlockLesen(page);
    for (let i = 0; i < 20 && nachher.da && nachher.zeilen.length >= vorher; i++) {
      await warten(800);
      nachher = await istBlockLesen(page);
    }
    if (!(!nachher.da || nachher.zeilen.length < vorher)) {
      return { statut: "FAIL", lu: { zeile, vorher, frage: frage.gelesen, nachher },
        grund: `la ligne confirmee reste dans le bloc apres 16 s de relecture sans rechargement : ${vorher} ligne(s) `
          + `avant, ${nachher.zeilen.length} apres. La fiche donne ce bord pour acquis (« le bloc se vide des la `
          + "premiere ecriture, pas de doublon possible depuis cet ecran »)" };
    }

    const schreibungen = await schreibungenAbwarten(page, 240);
    await page.reload({ waitUntil: "networkidle2" });
    const wieder = await zumCockpit(page, o);
    if (!wieder.ok) {
      return { statut: "FAIL", lu: { zeile, vorher, nachher: nachher.da ? nachher.zeilen.length : 0, schreibungen },
        grund: `l ecriture est partie mais le Cockpit n est plus atteignable apres le rechargement : ${wieder.grund}` };
    }

    // ========================================================
    //  UNE ABSENCE NE PROUVE RIEN TANT QUE LA PAGE N A PAS RELU (8e faux vert,
    //  applique au magasin au lieu de la route).
    //
    //  `zumCockpit` n attend que `.cock-head`, et cette coquille se rend AVANT
    //  que `state:ist` ne soit arrive : au demarrage l app lit tous ses
    //  magasins en une seule vague (ancre `sGet("state:ist",{})` dans le grand
    //  `Promise.all` du montage, suivie de `setIstS(vIst)`), et le temps reel
    //  les relit ensuite un par un (ancre `lade("state:ist",setIstS,{})`).
    //  Conclure « la ligne n est pas revenue » des que le bloc est absent,
    //  c est donc prendre un PASS sur une page qui n a encore RIEN relu — le
    //  defaut exact que la contre-lecture a releve.
    //
    //  ON EXIGE DONC UN TEMOIN POSITIF, et on le prend dans `state:ist`
    //  lui-meme : les AUTRES lignes du bloc, relevees avant l ecriture. Leur
    //  retour prouve que le magasin a ete relu ET que le bloc se rend.
    //  Quand la ligne semee etait la SEULE du bloc, ce temoin n existe pas :
    //  l ecran n offre alors aucune marque alimentee par `state:ist`. Dans ce
    //  cas on ne CLAIME PAS la persistance — on le dit —, mais on continue de
    //  guetter le retour de la ligne pendant toute la fenetre : le controle
    //  perd son pouvoir de PROUVER l absence, jamais celui de DETECTER une
    //  reapparition, qui reste un FAIL.
    // ========================================================
    const habeZeugen = zeugenZeilen.length > 0;
    const gleich = (z) => z.name === zeile.name && z.plan === zeile.plan;
    let nachLaden = await istBlockLesen(page);
    let zeugenDa = false;
    let wiederDa = false;
    for (let i = 0; i < 80; i++) { // 80 x 750 ms = 60 s
      const zeilen = (nachLaden && nachLaden.zeilen) || [];
      wiederDa = !!(nachLaden.da && zeilen.some(gleich));
      zeugenDa = habeZeugen && zeugenWiederDa(zeugenZeilen, zeilen);
      if (wiederDa || zeugenDa) break;
      await warten(750);
      nachLaden = await istBlockLesen(page);
    }
    if (wiederDa) {
      return { statut: "FAIL", lu: { zeile, vorher, nachher: nachher.zeilen.length, nachLaden, schreibungen },
        grund: "la ligne avait quitte le bloc a l ecran, et elle REVIENT apres le rechargement : l ecriture du statut "
          + "« ok » (ancre `setIst({...ist,[id]:{...r,st:\"ok\"}})`, miroir `spiegelSchreiben(\"state:ist\",v)`) n a "
          + "pas ete gardee par le serveur" };
    }
    if (habeZeugen && !zeugenDa) {
      // Les temoins ne sont pas revenus en 60 s : ce n est pas une preuve que
      // le serveur a garde, c est une page qui n a pas fini de relire (ou un
      // `state:ist` vide). On ne rend pas vert sur un doute (lecon H).
      return { statut: "FAIL",
        lu: { zeile, vorher, zeugenZeilen, nachLaden, schreibungen },
        grund: `apres le rechargement, aucune des ${zeugenZeilen.length} autre(s) ligne(s) du bloc n est revenue en `
          + "60 s, et il en aurait suffi d UNE. Sans temoin, l absence de la ligne confirmee ne prouve rien : elle "
          + "peut venir de `state:ist` pas encore relu (ancre `sGet(\"state:ist\",{})` dans le `Promise.all` du "
          + "montage, puis `setIstS(vIst)`). Deux lectures possibles, et on ne tranche pas a la place du pupitre : "
          + "ou la page n a pas fini de relire, ou un autre profil a decide ces lignes pendant le guet. Temoins "
          + "attendus : " + zeugenZeilen.map((z) => `${z.name} · ${z.plan}`).join(" · ")
          + ". Rien n est casse dans le monde : la ligne de ce lot a bien ete confirmee, c est la PREUVE de sa "
          + "persistance qui manque." };
    }

    return { statut: "PASS",
      lu: { zeile: { name: zeile.name, ort: zeile.ort, plan: zeile.plan }, geklickt, frage: frage.gelesen,
        // La porte de retour a ete CONSTATEE a l ecran avant le clic (regle 2) :
        // c est ce qui a permis de jouer ce geste, et le rapport doit le dire
        // autant que le verdict.
        rueckweg_vor_dem_geste: imFenster
          ? `sequence finale (photo A ${String(fensterIst.sha).slice(0, 16)}…, ${fensterIst.alter_h} h) : le retour est la restauration de la photo A, qui rend state:ist ; la ligne confirmee est celle que mitarbeiter-ist-zeit a semee dans la fenetre (carnet schluss_be.ist_offen)`
          : "le groupe `.side-grp.mvs-grp` (Mitarbeiter-Ansicht) etait rendu dans la barre "
            + "laterale avant le clic : un porteur de `MaPlan#saveIst` peut reposer « offen » sur cette ligne",
        vorher, nachher: nachher.da ? nachher.zeilen.length : 0,
        nach_dem_laden: nachLaden.da ? nachLaden.zeilen.length : 0, schreibungen,
        zeuge_nach_dem_laden: habeZeugen
          ? `au moins une des ${zeugenZeilen.length} autre(s) ligne(s) du bloc est revenue apres le rechargement `
            + `(attendues : ${zeugenZeilen.map((z) => z.name).join(", ")}) : \`state:ist\` a donc bien ete relu, et la `
            + "ligne confirmee n y est plus"
          : "PAS DE TEMOIN POSITIF : la ligne semee etait la seule du bloc, donc le bloc disparait tout entier et "
            + "l ecran n offre plus aucune marque alimentee par `state:ist`. La persistance cote serveur n est donc "
            + "PAS prouvee par ce rechargement ; ce qui est prouve, c est la relecture a l ecran sans rechargement, "
            + "et qu en 60 s de guet la ligne n est pas reapparue. Pour prouver la persistance il faudrait deux "
            + "lignes semees",
        nicht_gespielt: "la moitie « ablehnen » de la fiche (motif obligatoire → `st:\"abgelehnt\"`, ancre "
          + "`tt(\"Ist-Zeiten ablehnen?\")`) demanderait une SECONDE ligne semee : on ne refuse pas une heure qu on "
          + "vient de confirmer, et il n y en avait qu une portant la marque du balayage",
        hinweis: "la ligne quitte le bloc des la premiere ecriture (bord de la fiche : pas de double confirmation "
          + "possible depuis cet ecran), et la boite avait bien nomme l homme et les heures qu elle faisait entrer "
          + "dans le Lohn" } };
  },

  // ----------------------------------------------------------
  //  S25 · WeekPicker, choisir la semaine. Navigation pure, aucune ecriture.
  //  On mesure l EFFET : les quantiemes des sept colonnes changent, et
  //  l index du selecteur avec eux. Les libelles ne sont jamais lus (ils sont
  //  localises) ; les chiffres, eux, sont les memes dans les six langues.
  // ----------------------------------------------------------
  "einsatzleiter-plan-semaine-naviguer": async (page, o, g) => {
    const plan = await zumPlan(page, o, g);
    if (!plan.ok) return { statut: "BLOCKED", grund: plan.grund };
    // AUDIT DU 08.10.2026 (lot 1) : le selecteur de semaine est une JosanWahl
    // depuis la clause 459 (App.jsx l.3342 : chevron ‹, JosanWahl, chevron ›).
    // `.wp select` n existe plus (index null, anzahl 0 : le chevron rendait
    // FAIL sur un ecran sain), et `.wp button` [1] etait devenu le BOUTON de
    // la liste, plus le chevron ›. Les chevrons sont les seuls `button`
    // ENFANTS DIRECTS de `.wp` (celui de la liste vit dans `div.jw`) ; le rang
    // et le nombre de semaines se lisent par wochenKopfVoll (_hauswahl).
    const wp = async (p) => {
      const b = await p.evaluate(() => {
        const w = document.querySelector(".wp");
        if (!w) return { da: false };
        const bs = [...w.querySelectorAll(":scope > button")];
        return {
          da: true,
          zurueck: { da: !!bs[0], gesperrt: !!(bs[0] && bs[0].disabled) },
          vor: { da: !!bs[1], gesperrt: !!(bs[1] && bs[1].disabled) },
        };
      });
      if (!b.da) return b;
      const k = await wochenKopfVoll(p);
      return { ...b, index: k.gewaehlt, anzahl: (k.wochen || []).length, wahlArt: k.wochenArt || k.wahlArt || null };
    };
    const start = await wp(page);
    if (!start.da) {
      return { statut: "BLOCKED", grund: "le selecteur de semaine `.wp` n est pas rendu : `data.weeks.length` vaut zero" };
    }
    if (start.index == null) {
      return { statut: "BLOCKED", lu: { start },
        grund: "le rang de la semaine affichee ne se lit pas dans la liste de la maison (le libelle du bouton ne "
          + "correspond a aucune ligne de la feuille) : sans ce rang, le deplacement du chevron ne se mesure pas" };
    }
    const kopfStart = await wochenKopf(page);
    const tageStart = kopfStart.tage;

    // ========================================================
    //  1) UN CHEVRON, ET IL EN FAUT UN VRAI.
    //
    //  Le piege qu on vient de fermer : quand la semaine du geste etait la
    //  PREMIERE du selecteur, la branche du chevron etait sautee, et
    //  `wocheSichern` sortait aussitot sur « deja affichee » sans toucher au
    //  `select`. Il ne restait qu une comparaison de `tageStart` avec lui
    //  meme, vraie par construction : l ancre rendait PASS sans avoir clique
    //  un seul chevron ni change une seule option. Les deux clauses de la
    //  fiche (« ‹ / › deplacent l index de semaine ; un select liste toutes
    //  les data.weeks ») etaient declarees jouees et ne l etaient pas.
    //
    //  On joue donc le chevron qui n est PAS en butee — « ‹ » de preference,
    //  « › » sinon —, et si les deux sont en butee (une seule semaine au
    //  tableau) l ancre rend BLOCKED en nommant ce qui manque. Le detour par
    //  l autre semaine a un second effet utile : le retour par le selecteur
    //  devient un VRAI changement d option, plus un appel qui ne fait rien.
    // ========================================================
    const pfeil = { versucht: false };
    const richtung = !start.zurueck.gesperrt ? "zurueck" : (!start.vor.gesperrt ? "vor" : null);
    if (!richtung) {
      return { statut: "BLOCKED", lu: { start, tageStart },
        grund: "les DEUX chevrons du `.wp` sont en butee (`disabled`) : le tableau ne porte qu une seule semaine, et "
          + "aucun deplacement d index n est jouable — ni par le chevron, ni par le selecteur. Precondition a fabriquer "
          + `par le pupitre : une seconde semaine au Wochenplan, voisine du ${tagVon(g)}.` };
    }
    {
      const knopf = richtung === "zurueck" ? 0 : 1;
      const erwartet = richtung === "zurueck" ? start.index - 1 : start.index + 1;
      await page.evaluate((k) => { const b = [...document.querySelectorAll(".wp > button")][k]; if (b && !b.disabled) b.click(); }, knopf);
      await warten(1500);
      const kopfNach = await wochenKopf(page);
      const wpNach = await wp(page);
      pfeil.versucht = true;
      pfeil.richtung = richtung === "zurueck" ? "‹ semaine precedente" : "› semaine suivante";
      pfeil.tageVorher = tageStart;
      pfeil.tageNachher = kopfNach.tage;
      pfeil.indexVorher = start.index;
      pfeil.indexErwartet = erwartet;
      pfeil.indexNachher = wpNach.index;
      pfeil.bewegt = JSON.stringify(tageStart) !== JSON.stringify(kopfNach.tage) && wpNach.index === erwartet;
      if (!pfeil.bewegt) {
        return { statut: "FAIL", lu: { start, pfeil },
          grund: `le chevron « ${pfeil.richtung} » ne change ni les quantiemes des sept colonnes ni l index du `
            + `selecteur (attendu ${erwartet}, lu ${wpNach.index})` };
      }
    }

    // 2) le selecteur, pour revenir a la semaine du geste.
    const zurueck = await wocheSichern(page, o, tagVon(g));
    if (!zurueck.ok) {
      return { statut: "FAIL", lu: { start, pfeil, zurueck },
        grund: `le selecteur ne ramene pas sur la semaine du ${tagVon(g)} : ${zurueck.wie}` };
    }
    const ende = await wp(page);
    const kopfEnde = await wochenKopf(page);
    if (JSON.stringify(kopfEnde.tage) !== JSON.stringify(tageStart)) {
      return { statut: "FAIL", lu: { tageStart, tageEnde: kopfEnde.tage, pfeil, zurueck },
        grund: "le retour par le selecteur n affiche pas les memes sept quantiemes qu au depart" };
    }
    // Le chevron nous a EMMENES ailleurs : le retour ne peut pas etre un
    // « deja affichee ». Si l index final n est pas celui du depart, le
    // selecteur n a pas fait son travail — et la comparaison ci-dessus serait
    // redevenue une tautologie.
    if (ende.index !== start.index) {
      return { statut: "FAIL", lu: { indexStart: start.index, indexEnde: ende.index, pfeil, zurueck },
        grund: `le retour par le selecteur laisse l index a ${ende.index} au lieu de ${start.index} : `
          + "les sept quantiemes concordent mais le `select` ne pointe pas la semaine du geste" };
    }
    return { statut: "PASS", lu: {
      montag: montagVon(tagVon(g)), tage: tageStart, wochenImSelektor: start.anzahl,
      indexStart: start.index, indexEnde: ende.index, pfeil, wie: zurueck.wie,
      bornen: { erste: ende.index === 0 ? ende.zurueck.gesperrt : null, letzte: ende.index === ende.anzahl - 1 ? ende.vor.gesperrt : null },
      hinweis: "navigation pure : aucune ecriture, aucune trace, c est ce que la fiche annonce" } };
  },

  // ----------------------------------------------------------
  //  S26 · poser une nouvelle case de chantier.
  //  `addForDay(d)` pousse un bloc NEUF en fin de `week.blocks`, lui met
  //  07:00-15:00 sur le jour vise, et OUVRE le detail. Un Kasten vide n a pas
  //  de nom : la mosaique l affiche « — ». C est cette carte de plus, et ce
  //  detail ouvert, qui prouvent le geste.
  // ----------------------------------------------------------
  "einsatzleiter-plan-kasten-poser": async (page, o, g) => {
    const titel = titelVon(g);
    const d = spalteVon(g);
    const plan = await zumPlan(page, o, g);
    if (!plan.ok) return { statut: "BLOCKED", grund: plan.grund };
    const vorher = await kartenLesen(page, d);
    if (!vorher || vorher.fehlt) {
      return { statut: "BLOCKED", lu: vorher, grund: `la colonne du jour n° ${d} n est pas rendue dans la mosaique` };
    }
    await toastsHolen(page);
    const gelegt = await kastenAnlegen(page, d);
    if (!gelegt.ok) {
      const toasts = await toastsHolen(page);
      return { statut: "BLOCKED", lu: { vorher: vorher.karten.length, toasts },
        grund: `le geste de pose n est pas offert : ${gelegt.grund}` };
    }
    // On mesure l EFFET : le detail s ouvre, le jour est allume a 07:00-15:00,
    // et la colonne porte une carte de plus.
    let kopf = null;
    for (let i = 0; i < 25; i++) {
      kopf = await kastenKopf(page);
      if (kopf.offen && kopf.tageAn.includes(d)) break;
      await warten(400);
    }
    const toasts = await toastsHolen(page);
    if (!kopf || !kopf.offen) {
      return { statut: "FAIL", lu: { gelegt, toasts },
        grund: "le clic sur la tuile de creation n ouvre aucun Kasten (`#k2-detail` absent) ; mois clos (monatSperrt) ou droit du domaine plan refuse ?" };
    }
    if (!kopf.tageAn.includes(d)) {
      return { statut: "FAIL", lu: { kopf, toasts }, grund: `le Kasten pose n a pas le jour n° ${d} allume (jours allumes : ${kopf.tageAn.join(", ")})` };
    }
    const ab = await tagAbschnitt(page, d);
    const zeit = ab.ok ? await page.evaluate((i) => {
      const s = [...document.querySelectorAll("#k2-detail .k2-day")][i];
      const e = s && s.querySelector("input.k2-in.t");
      return e ? e.value : null;
    }, ab.index) : null;
    const nachher = await kartenLesen(page, d);
    const dazu = nachher.karten.length - vorher.karten.length;
    if (dazu < 1) {
      return { statut: "FAIL", lu: { vorher: vorher.karten.length, nachher: nachher.karten.length, kopf },
        grund: "la colonne du jour ne porte pas une carte de plus apres la pose" };
    }
    // Un Kasten vide n a pas de nom : la carte neuve porte « — ».
    const neueKarte = nachher.karten[nachher.karten.length - 1];
    return { statut: "PASS", lu: {
      wie: gelegt.wie, kartenVorher: vorher.karten.length, kartenNachher: nachher.karten.length,
      neueKarte: { titel: neueKarte && neueKarte.titel, uhrzeit: neueKarte && neueKarte.uhrzeit },
      kastenId: kopf.id, tageAn: kopf.tageAn, uhrzeit: zeit, titelImFeld: kopf.titel,
      toasts: toasts.map((t) => t.text).slice(0, 3),
      // CE QUE CETTE ANCRE LAISSE DERRIERE ELLE, DIT PLUTOT QUE TU. Le Kasten
      // pose ici n est defait que par la DERNIERE ancre du lot (`delB`), qui
      // cherche sa cible par NOM. Or ce Kasten n a pas encore de nom : c est
      // l ancre suivante qui le lui donne. Joue dans la chaine, tout se
      // referme ; joue SEULE (`--anker einsatzleiter-plan-kasten-poser`),
      // cette ancre laisse dans la campagne un Kasten anonyme que le nettoyage
      // du lot ne retrouvera jamais. On ne le nomme pas ici pour autant : la
      // preuve de l ancre suivante est precisement qu elle POSE ce nom sur un
      // Kasten qui n en a pas, et la lui voler en ferait un faux vert.
      nachlass_wenn_allein_gespielt: `un Kasten SANS NOM sur la colonne du jour n° ${d} (carte « — », `
        + `07:00-15:00) de la semaine du ${tagVon(g)}. Il n est efface que si l ancre `
        + "« einsatzleiter-plan-kasten-nommer » le baptise puis que « einsatzleiter-plan-baustelle-supprimer » "
        + `joue. Geste du pupitre apres un rejeu isole : ouvrir le Wochenplan sur la semaine du ${tagVon(g)}, `
        + `colonne du jour n° ${d}, cliquer le « × » de la carte sans nom et confirmer.`,
      hinweis: "le Kasten nait VIDE : aucun nom, aucune cloche, rien ne pese nulle part. Le futur nom de ce lot est « "
        + titel + " », pose par l ancre suivante. Le Verlauf (kasten_angelegt) n est pas relisible sous ce profil : "
        + "l ecran Verlauf n est pas dans DISPO_ALLOW.einsatzleiter." } };
  },

  // ----------------------------------------------------------
  //  S26 · nommer le chantier et son adresse.
  //  setTitle ecrit le nom sur chaque jour DEJA actif ; setAddr ecrit
  //  `block.addr` et invalide tous les trajets calcules vers l ancienne
  //  adresse (distanzRepository.adresseGeaendert).
  // ----------------------------------------------------------
  "einsatzleiter-plan-kasten-nommer": async (page, o, g) => {
    const titel = titelVon(g);
    const d = spalteVon(g);
    const plan = await zumPlan(page, o, g);
    if (!plan.ok) return { statut: "BLOCKED", grund: plan.grund };
    // Le Kasten a nommer : celui que l ancre precedente vient de poser (encore
    // ouvert, sans nom), sinon le mien s il existe deja, sinon on le pose.
    let kopf = await kastenKopf(page);
    let woher = "le Kasten laisse ouvert par la pose";
    if (!kopf.offen || norm(kopf.titel)) {
      const auf = await oeffneMeinen(page, titel, d);
      if (auf.ok) { kopf = auf.kopf; woher = "mon Kasten retrouve par son nom"; } else {
        const gelegt = await kastenAnlegen(page, d);
        if (!gelegt.ok) return { statut: "BLOCKED", grund: `aucun Kasten a nommer et la pose est refusee : ${gelegt.grund}` };
        await warten(1500);
        kopf = await kastenKopf(page);
        woher = "un Kasten pose par cette ancre";
      }
    }
    if (!kopf.offen) return { statut: "BLOCKED", grund: "aucun Kasten ouvert (`#k2-detail` absent) : le nom ne peut pas se poser" };
    const titelVorher = kopf.titel;
    await toastsHolen(page);

    const benannt = await titelSetzen(page, titel);
    if (!benannt.ok) return { statut: "BLOCKED", lu: { kopf }, grund: benannt.grund };
    const adr = await adresseSetzen(page, ADRESSE);
    if (!adr.ok) return { statut: "BLOCKED", lu: { kopf }, grund: adr.grund };
    await warten(1200);
    const toasts = await toastsHolen(page);
    const sofort = await kastenKopf(page);

    // LA PREUVE SE PREND APRES UN RECHARGEMENT : relire un champ qu on vient
    // de remplir ne prouve que React.
    const neu = await neuLaden(page, o, g);
    if (!neu.ok) return { statut: "FAIL", lu: { sofort, neu }, grund: `rechargement impossible : ${neu.grund}` };
    const auf = await oeffneMeinen(page, titel, d);
    if (!auf.ok) {
      return { statut: "FAIL", lu: { sofort, karten: await alleKarten(page) },
        grund: `apres rechargement, aucune carte ne porte le nom « ${titel} » : ${auf.grund}` };
    }
    const nach = auf.kopf;
    if (norm(nach.titel) !== norm(titel)) {
      return { statut: "FAIL", lu: { erwartet: titel, gelesen: nach.titel }, grund: "le nom relu apres rechargement n est pas celui qui a ete pose" };
    }
    if (norm(nach.adresse) !== norm(ADRESSE)) {
      return { statut: "FAIL", lu: { erwartet: ADRESSE, gelesen: nach.adresse }, grund: "l adresse relue apres rechargement n est pas celle qui a ete posee" };
    }
    return { statut: "PASS", lu: {
      woher, titelVorher, titel: nach.titel, adresse: nach.adresse,
      karteInDerMosaik: (auf.karte && auf.karte.titel) || null,
      schreibungen: neu.schreibungen, toasts: toasts.map((t) => t.text).slice(0, 4),
      hinweis: "deux clauses de la fiche ne sont pas observables ici, et ce n est pas un defaut : (1) le deplacement "
        + "d adresse au renommage (baustellen_adresse_verschoben) ne joue que si `stammdaten.baustellenAdr` porte une "
        + "entree sous l ANCIEN nom, or ce carnet se remplit dans Stammdaten, un ecran absent de DISPO_ALLOW.einsatzleiter ; "
        + "(2) la cloche « Zeit/Ort/Datum wurde geändert » n est armee que pour les hommes deja poses sur un jour actif, "
        + "et ce Kasten est encore vide a cet instant (c est le bord que la fiche decrit)." } };
  },

  // ----------------------------------------------------------
  //  S27 · affecter un homme a une cellule.
  //  Le geste central : « + Mitarbeiter » sur le jour, la FONCTION d abord (la
  //  porte juge le nom AVEC la fonction deja posee), le NOM ensuite, puis le
  //  blur qui rend la cellule a la verite du magasin.
  // ----------------------------------------------------------
  "einsatzleiter-plan-equipe-affecter": async (page, o, g) => {
    const sicher = await kastenSichern(page, o, g);
    if (!sicher.ok) return { statut: "BLOCKED", grund: sicher.grund };
    const { titel, d } = sicher;
    const ab = await tagAbschnitt(page, d);
    if (!ab.ok) return { statut: "BLOCKED", lu: sicher.kopf, grund: `la section du jour n est pas atteignable : ${ab.grund}` };
    const pose = await personSetzen(page, ab.index, d);
    if (!pose.ok) {
      return { statut: "BLOCKED", lu: { abgewiesen: pose.abgewiesen || null },
        grund: `aucun homme n a pu etre pose : ${pose.grund}. Les refus de `
          + "`zellenEntscheidung` / `tuerFuerName` sont la regle (document Pflicht manquant ou expire, conge, maladie, "
          + "fonction non planbar), pas un defaut ; le motif exact de chaque refus est dans `lu.abgewiesen`." };
    }
    // La cellule affiche le nom. Reste a prouver qu il est parti au serveur.
    const neu = await neuLaden(page, o, g);
    if (!neu.ok) return { statut: "FAIL", lu: { pose }, grund: `rechargement impossible : ${neu.grund}` };
    const auf = await oeffneMeinen(page, titel, d);
    if (!auf.ok) return { statut: "FAIL", lu: { pose }, grund: `apres rechargement, le Kasten « ${titel} » ne se retrouve pas : ${auf.grund}` };
    const ab2 = await tagAbschnitt(page, d);
    if (!ab2.ok) return { statut: "FAIL", lu: { pose }, grund: `apres rechargement : ${ab2.grund}` };
    const zeilen = await zeilenLesen(page, ab2.index);
    const gefunden = (zeilen || []).find((z) => norm(z.gemeldet) === norm(pose.name));
    if (!gefunden) {
      return { statut: "FAIL", lu: { pose, zeilen },
        grund: `« ${pose.name} » est affiche apres le geste mais ne revient pas du serveur apres rechargement` };
    }
    // La mosaique redit l equipe, elle aussi (`.wm-crow`).
    const karte = (auf.karte && auf.karte.team) || [];
    return { statut: "PASS", lu: {
      name: pose.name, funktion: gefunden.funktion, versuche: pose.versuche, abgewiesen: pose.abgewiesen,
      zeileNachNeuladen: gefunden, teamInDerMosaik: karte, titel, tag: d,
      hinweis: "la pose neuve declenche `schichtZuweisungNotif` vers ma:<id> (« Neue Schicht zugewiesen — bitte "
        + "bestätigen ») ; cette cloche se relit sous le compte du Mitarbeiter, pas ici." } };
  },

  // ----------------------------------------------------------
  //  S27 · desactiver un jour.
  //  toggleDay sur un jour ACTIF : si des hommes ou du materiel y sont poses,
  //  une boite les NOMME et compte les lignes de materiel ; confirme, le jour
  //  se vide et chaque homme retire recoit « Aus Schicht entfernt ».
  //  Le bord de la fiche : sans personne ni materiel, aucune boite.
  //  On fabrique donc le cas RICHE : on allume un second jour, on y pose un
  //  homme, puis on eteint ce jour la. Le jour du geste reste intact.
  // ----------------------------------------------------------
  "einsatzleiter-plan-jour-desactiver": async (page, o, g) => {
    // 24.09.2026 — SEQUENCE FINALE : le jour desactive est le VENDREDI du
    // Probekasten du moyeu, celui de la chaine S (voir `jourAusKetteS`). Sans
    // la variable, le chemin d aujourd hui (Kasten BE-EL1) est intact.
    const fensterJ = fensterPruefen(page);
    if (fensterJ.armiert) {
      if (!fensterJ.ok) return { statut: "BLOCKED", lu: { kette: "S" }, grund: `einsatzleiter-plan-jour-desactiver (sequence finale) : ${fensterJ.grund}` };
      return jourAusKetteS(page, o, g, fensterJ);
    }
    const sicher = await kastenSichern(page, o, g);
    if (!sicher.ok) return { statut: "BLOCKED", grund: sicher.grund };
    const { titel, d } = sicher;
    const dAus = zweiteSpalte(d);
    const an = await tagAnschalten(page, dAus);
    if (!an.ok) return { statut: "BLOCKED", lu: sicher.kopf, grund: `le second jour ne s allume pas : ${an.grund}` };
    await warten(1200);
    const ab = await tagAbschnitt(page, dAus);
    if (!ab.ok) return { statut: "BLOCKED", grund: `la section du second jour n est pas atteignable : ${ab.grund}` };
    const pose = await personSetzen(page, ab.index, dAus);
    await warten(1000);

    const vorTage = await tageLesen(page);
    const vorKarten = await meineKarten(page, titel);
    await toastsHolen(page);
    const klick = await tagChipKlicken(page, dAus);
    if (!klick.ok) return { statut: "BLOCKED", grund: klick.grund };
    // Le clic n a encore rien ecrit si une question s ouvre : on repond.
    let frage = null;
    const m = await modalAbwarten(page, 6);
    // ========================================================
    //  LA CLAUSE CENTRALE DE LA FICHE SE JUGE ICI, PAS PLUS BAS.
    //
    //  `toggleDay` (App.jsx) rassemble `betroffen` — les noms poses sur ce jour
    //  la — et n ouvre la boite que `if(betroffen.length||matDesTages.length)`.
    //  C est la MEME condition qui declenche les `meldeEntfernt` (« Aus Schicht
    //  entfernt ») vers chaque homme retire.
    //
    //  Nous venons de poser un homme sur ce jour et de le RELIRE dans sa
    //  cellule apres le blur : s il est la et qu aucune boite ne s ouvre, le
    //  garde-fou a disparu et un planifie est retire sans etre nomme ni
    //  prevenu. Sans ce verdict, la recette rendait PASS en ecrivant noir sur
    //  blanc « aucune personne ni materiel sur ce jour » — ce qui etait faux.
    // ========================================================
    if (pose.ok && !m) {
      return { statut: "FAIL", lu: { pose, tageVorher: vorTage.an, jour: dAus },
        grund: `« ${pose.name} » etait pose sur le jour n° ${dAus} (nom relu dans sa cellule apres le blur) et la `
          + "desactivation n a ouvert AUCUNE boite : le garde-fou de `toggleDay` ne nomme plus ce qui part, et les "
          + "`meldeEntfernt` (« Aus Schicht entfernt ») qui dependent de la meme condition ne partent plus." };
    }
    if (m) {
      const antwort = await modalBestaetigen(page, { sekunden: 6 });
      if (!antwort.ok) return { statut: "FAIL", lu: { frage: m }, grund: antwort.grund };
      frage = antwort.gelesen;
    }
    // On mesure l EFFET : la puce s eteint, la section disparait, la carte du
    // jour quitte la mosaique.
    let nachTage = null;
    for (let i = 0; i < 20; i++) {
      nachTage = await tageLesen(page);
      if (nachTage.ok && !nachTage.an.includes(dAus)) break;
      await warten(500);
    }
    if (!nachTage || !nachTage.ok || nachTage.an.includes(dAus)) {
      return { statut: "FAIL", lu: { vorher: vorTage.an, nachher: nachTage && nachTage.an, frage },
        grund: `le jour n° ${dAus} reste allume apres la confirmation` };
    }
    const neu = await neuLaden(page, o, g);
    if (!neu.ok) return { statut: "FAIL", lu: { frage }, grund: `rechargement impossible : ${neu.grund}` };
    const nachKarten = await meineKarten(page, titel);
    if (nachKarten.some((k) => k.d === dAus)) {
      return { statut: "FAIL", lu: { vorKarten, nachKarten, frage },
        grund: `apres rechargement, la mosaique porte encore une carte « ${titel} » sur le jour n° ${dAus}` };
    }
    if (!nachKarten.some((k) => k.d === d)) {
      return { statut: "FAIL", lu: { nachKarten },
        grund: `la desactivation du jour n° ${dAus} a emporte aussi le jour n° ${d} : la fiche promet que la Baustelle reste` };
    }
    return { statut: "PASS", lu: {
      titel, jourDesactive: dAus, jourIntact: d,
      personPosee: pose.ok ? pose.name : null,
      personRefus: pose.ok ? null : (pose.grund || null),
      frage: frage || null,
      frageAngezeigt: !!frage,
      // Le motif se lit sur CE QUI ETAIT POSE (`pose.ok`), jamais sur la
      // presence de la boite : dire « aucune personne sur ce jour » parce qu il
      // n y a pas eu de boite, c est deduire la cause de l effet manquant.
      klausel_gespielt: pose.ok,
      bordLaut_fiche: pose.ok
        ? "un homme etait pose sur ce jour et la boite l a nomme : c est la clause centrale de la fiche, jouee"
        : (frage
          ? "aucun homme n a pu etre pose (la porte les a tous refuses), mais une boite s est ouverte quand meme : "
            + "du materiel etait date de ce jour"
          : "ni personne ni materiel sur ce jour : desactivation silencieuse, exactement le bord de la fiche — "
            + "la clause centrale (« une boite NOMME qui sera retire ») n a donc PAS ete exercee par ce lauf"),
      tageVorher: vorTage.an, tageNachher: nachTage.an,
      kartenVorher: vorKarten.map((k) => k.d), kartenNachher: nachKarten.map((k) => k.d) } };
  },

  // ----------------------------------------------------------
  //  S27 · supprimer un jour de Schicht (miniature ×).
  //  Deux issues, et la carte les distingue elle meme : si c est le DERNIER
  //  jour actif du Kasten, le « × » porte la classe `kaskade` et lance delB
  //  (la Baustelle entiere). Ici on veut l autre issue : on s assure d un
  //  second jour actif AVANT de cliquer, et on refuse de jouer si la carte
  //  annonce la cascade.
  // ----------------------------------------------------------
  "einsatzleiter-plan-schicht-supprimer": async (page, o, g) => {
    const sicher = await kastenSichern(page, o, g);
    if (!sicher.ok) return { statut: "BLOCKED", grund: sicher.grund };
    const { titel, d } = sicher;
    const dBleibt = dritteSpalte(d);
    const an = await tagAnschalten(page, dBleibt);
    if (!an.ok) return { statut: "BLOCKED", grund: `impossible d allumer un second jour, la suppression deviendrait la cascade delB : ${an.grund}` };
    await warten(1500);
    // Le jour a supprimer doit exister : si l ancre precedente l a eteint, on
    // le rallume.
    const anZiel = await tagAnschalten(page, d);
    if (!anZiel.ok) return { statut: "BLOCKED", grund: `le jour a supprimer ne s allume pas : ${anZiel.grund}` };
    await warten(1500);
    const vorKarten = await meineKarten(page, titel);
    const ziel = vorKarten.find((k) => k.d === d);
    if (!ziel) {
      return { statut: "BLOCKED", lu: { vorKarten }, grund: `aucune carte « ${titel} » sur le jour n° ${d} dans la mosaique` };
    }
    if (ziel.kaskade) {
      return { statut: "BLOCKED", lu: { vorKarten },
        grund: `le « × » de cette carte porte la classe « kaskade » : ce n est plus la suppression d un jour mais celle de la `
          + "Baustelle entiere (istLetzteSchicht, doctrine n°326). La recette refuse de jouer l ancre sur ce geste la." };
    }
    if (!ziel.loeschbar) {
      return { statut: "BLOCKED", lu: { vorKarten }, grund: "la carte ne porte pas de bouton « × » (profil en lecture seule sur le domaine plan ?)" };
    }
    await toastsHolen(page);
    const geklickt = await page.evaluate(({ d, i }) => {
      const col = [...document.querySelectorAll(".wm .wm-grid > .wm-col")][d];
      const c = col ? [...col.querySelectorAll(".wm-card")][i] : null;
      const b = c ? c.querySelector("button.wm-del") : null;
      if (!b || b.disabled) return false;
      b.scrollIntoView({ block: "center", behavior: "instant" });
      b.click();
      return true;
    }, { d, i: ziel.i });
    if (!geklickt) return { statut: "BLOCKED", grund: "le « × » de la miniature n est pas cliquable" };
    const antwort = await modalBestaetigen(page, { sekunden: 10 });
    if (!antwort.ok) {
      return { statut: "FAIL", lu: { karte: ziel, antwort },
        grund: `${antwort.grund}. Si aucune boite ne s ouvre, la garde du mois clos (monatSperrt) a refuse AVANT la question.` };
    }
    await warten(1500);
    const toasts = await toastsHolen(page);
    const neu = await neuLaden(page, o, g);
    if (!neu.ok) return { statut: "FAIL", lu: { antwort: antwort.gelesen }, grund: `rechargement impossible : ${neu.grund}` };
    const nachKarten = await meineKarten(page, titel);
    if (nachKarten.some((k) => k.d === d)) {
      return { statut: "FAIL", lu: { vorKarten: vorKarten.map((k) => k.d), nachKarten: nachKarten.map((k) => k.d), frage: antwort.gelesen },
        grund: `apres rechargement, la carte « ${titel} » est encore la sur le jour n° ${d}` };
    }
    if (!nachKarten.length) {
      return { statut: "FAIL", lu: { nachKarten, frage: antwort.gelesen },
        grund: "la suppression d un jour a emporte toute la Baustelle : la fiche promet que « die Baustelle selbst bleibt bestehen »" };
    }
    return { statut: "PASS", lu: {
      titel, jourSupprime: d, joursRestants: nachKarten.map((k) => k.d),
      frage: antwort.gelesen,
      // OBSERVATION, PAS VERDICT — et dependante de la langue du compte. Le
      // detail de la boite passe par tt() (src/i18n.auto.js porte tr, pl et
      // ro) : un faux ici ne veut dire « le mot manque » que sous un compte
      // de, fr ou en. AUCUN `if` ne s en sert, et c est voulu : le texte brut
      // est juste a cote, dans `frage.details`, pour qui veut relire.
      unwiderruflich_de_fr_en: /unwiderruflich|irr[ée]versible|irreversible/i.test(String(antwort.gelesen.details || "")),
      toasts: toasts.map((t) => t.text).slice(0, 3),
      hinweis: "la boite nomme le jour, le titre, les personnes retirees et les lignes de materiel datees de ce jour ; "
        + "la garde du mois clos est posee deux fois (au clic et dans delSchichtAusfuehren rappele par la boite)." } };
  },

  // ----------------------------------------------------------
  //  S28 · dupliquer un Kasten.
  //  La question est posee AVANT toute ecriture. La copie repasse chaque nom
  //  par la porte sur le MEME jour ; un homme refuse est retire de la copie et
  //  son poste reste ouvert, avec un toast qui le nomme. Les fils de chat et
  //  les Bestätigungen des Kasten suivants sont decales d un cran.
  // ----------------------------------------------------------
  "einsatzleiter-plan-kasten-dupliquer": async (page, o, g) => {
    const sicher = await kastenSichern(page, o, g, { mitPerson: true });
    if (!sicher.ok) return { statut: "BLOCKED", grund: sicher.grund };
    const { titel } = sicher;
    const vorKarten = await meineKarten(page, titel);
    const vorAlle = await alleKarten(page);
    const auf = await oeffneMeinen(page, titel, vorKarten.length ? vorKarten[0].d : null);
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };
    // Le bouton « Duplizieren » n a pas de texte : il porte l icone I.copy.
    // On vise la CLASSE et la position, jamais le `title` (traduit) : les trois
    // boutons de l en tete sont le Postfach (🗂), la duplication, et le « × »
    // `.danger`.
    const geklickt = await page.evaluate(() => {
      const k = document.querySelector("#k2-detail");
      if (!k) return { ok: false, grund: "aucun Kasten ouvert" };
      const alle = [...k.querySelectorAll(".k2-hbtns button.k2-mini")];
      const kandidaten = alle.filter((b) => !b.classList.contains("danger") && !((b.innerText || "").includes("🗂")));
      const b = kandidaten[0];
      if (!b || b.disabled) {
        return { ok: false, grund: "aucun bouton de duplication dans l en tete du Kasten (profil en lecture seule sur le domaine plan ?)",
          knoepfe: alle.map((x) => ({ klasse: x.className, text: (x.innerText || "").trim(), titel: x.getAttribute("title") || "" })) };
      }
      b.scrollIntoView({ block: "center", behavior: "instant" });
      b.click();
      return { ok: true, titel: b.getAttribute("title") || "" };
    });
    if (!geklickt.ok) return { statut: "BLOCKED", lu: geklickt, grund: geklickt.grund };
    await toastsHolen(page);
    const antwort = await modalBestaetigen(page, { sekunden: 10 });
    if (!antwort.ok) {
      return { statut: "FAIL", lu: { antwort }, grund: `${antwort.grund}. La fiche promet une question AVANT toute ecriture.` };
    }
    await warten(2000);
    const toasts = await toastsHolen(page);
    const neu = await neuLaden(page, o, g);
    if (!neu.ok) return { statut: "FAIL", lu: { frage: antwort.gelesen }, grund: `rechargement impossible : ${neu.grund}` };
    const nachKarten = await meineKarten(page, titel);
    const nachAlle = await alleKarten(page);
    if (nachKarten.length <= vorKarten.length) {
      return { statut: "FAIL", lu: { vorher: vorKarten.length, nachher: nachKarten.length, frage: antwort.gelesen },
        grund: `la copie ne se relit pas : ${vorKarten.length} carte(s) « ${titel} » avant, ${nachKarten.length} apres rechargement` };
    }
    // ========================================================
    //  LE TEMOIN DES VOISINS, JUGE.
    //
    //  `dupB` fait `w.blocks.splice(bi+1,0,cp)` puis appelle
    //  `chatRepository.bloeckeVerschieben` et
    //  `bestaetigungRepository.bloeckeVerschieben` : c est exactement le geste
    //  qui, mal fait, deplace les fils de chat et fait retomber a « offen » un
    //  homme confirme sur le Kasten voisin. Le `hinweis` AFFIRMAIT que les
    //  autres Baustellen sont verifiees ; aucun `if` ne comparait jamais
    //  `vorAlle` a `nachAlle`, et le rapport se contredisait lui meme.
    //
    //  Ce qui se relit a cet ecran, c est la PLACE des cartes. Le decalage des
    //  fils de chat et des Bestätigungen, lui, ne s y lit pas : on ne le
    //  promet donc pas.
    //
    //  LE TEMOIN NE COMPARE PLUS DEUX CHAINES (voir `fremdeDiff`) : `dupB` ne
    //  peut que deplacer les voisins, jamais en creer ; une Baustelle
    //  etrangere apparue pendant nos quelques minutes vient d un autre profil,
    //  et l accuser etait un faux rouge.
    // ========================================================
    const fremde = fremdeDiff(vorAlle, nachAlle, titel);
    if (fremde.kaputt) {
      const nenne = fremde.verschwunden.concat(fremde.verschoben.map((x) => `${x.titel} (colonne(s) ${x.vorher} → ${x.nachher})`));
      return { statut: "FAIL", lu: { fremde, vorAlle, nachAlle, frage: antwort.gelesen },
        grund: "la duplication a fait BOUGER des Baustellen etrangeres au lot dans la semaine affichee, alors que "
          + "`dupB` ne doit qu inserer la copie a `splice(bi+1,0,cp)` : "
          + nenne.join(" · ") + ". "
          + (fremde.verschwunden.length
            ? `DISPARUE(S) DE LA SEMAINE : ${fremde.verschwunden.join(" · ")} — a verifier au Wochenplan de la semaine `
              + `du ${tagVon(g)} et, si elle manque vraiment, a reposer a la main (tuile « ＋ Baustelle » de la colonne, `
              + "puis le nom et l adresse dans le Kasten ouvert). "
            : "")
          + "DEUXIEME LECTURE POSSIBLE, et le pupitre tranche : huit profils ecrivent dans ce monde pendant que la "
          + "recette mesure, et le geste a dure plusieurs minutes (question, attente des ecritures, rechargement). Un "
          + "autre profil a pu deplacer ou retirer ces Kasten lui meme. Ce rouge demande donc une verification a "
          + "l ecran avant d accuser la duplication." };
    }
    return { statut: "PASS", lu: {
      titel, kartenVorher: vorKarten.map((k) => ({ tag: k.d, team: k.team })),
      kartenNachher: nachKarten.map((k) => ({ tag: k.d, team: k.team })),
      frage: antwort.gelesen,
      // OBSERVATION, PAS VERDICT, et dependante de la langue : le detail passe
      // par tt(). Aucun `if` ne s en sert ; le texte brut est dans `frage`.
      nennt_verschub_de_fr_en: /Bestätigung|Chat|Nummerierung|numerot/i.test(String(antwort.gelesen.details || "")),
      // Le toast d ecart est « ⛔ <nom> kann nicht eingeplant werden — … », et
      // seule la phrase passe par tt() : le pictogramme, lui, ne se traduit
      // pas. Filtrer sur l allemand rendait une liste toujours vide sous un
      // compte turc, roumain ou polonais.
      toastsAbgewiesene: toasts.map((t) => t.text).filter((t) => /⛔/.test(String(t))).slice(0, 5),
      // La clause « CHAQUE nom copie repasse par tuerFuerName » n est exercee
      // que si le Kasten source portait un nom. On le DIT, au lieu de laisser
      // croire qu elle a joue.
      person: sicher.person || null,
      tuerKlausel_gespielt: !!(sicher.person && sicher.person.ok),
      andereBaustellenVorher: vorAlle, andereBaustellenNachher: nachAlle,
      andereBaustellenUnveraendert: !fremde.kaputt,
      // Une Baustelle etrangere APPARUE ne vient pas de nous : elle est dite,
      // pas jugee (voir `fremdeDiff`).
      fremdeNeuErschienen: fremde.neu,
      hinweis: "ce Kasten est le DERNIER bloc de la semaine (addForDay pousse en fin de `week.blocks`), donc le "
        + "`splice(bi+1,0,cp)` n a aucun bloc suivant a renumeroter : `chatRepository.bloeckeVerschieben` et "
        + "`bestaetigungRepository.bloeckeVerschieben` sont appeles mais ne deplacent rien. Le decalage lui meme ne se "
        + "relit pas a cet ecran. Ce qui se relit, et qui est JUGE ci-dessus, c est que les autres Baustellen de la "
        + "semaine affichee restent a leur place. "
        + (sicher.person && sicher.person.ok
          ? "Le Kasten source portait le nom « " + sicher.person.name + " » (" + sicher.person.wie + ") : la copie l a "
            + "donc repasse par la porte."
          : "ATTENTION : aucun nom n a pu etre garanti sur le Kasten source ("
            + String((sicher.person && (sicher.person.grund || sicher.person.wie)) || "mitPerson non demande")
            + ") — la clause de la porte n a PAS ete exercee par ce lauf.") } };
  },

  // ----------------------------------------------------------
  //  S28 · supprimer une Baustelle entiere (delB, cascade).
  //  Le mot « LÖSCHEN » est exige, et il est TRADUIT : on le relit dans le
  //  placeholder du champ. Le bouton primaire reste ferme tant qu il n est pas
  //  tape : c est ce couple (ferme, puis ouvert) qui prouve la garde.
  //  Cette ancre fait aussi le menage de tout ce que le lot a fabrique.
  // ----------------------------------------------------------
  "einsatzleiter-plan-baustelle-supprimer": async (page, o, g) => {
    const sicher = await kastenSichern(page, o, g);
    if (!sicher.ok) return { statut: "BLOCKED", grund: sicher.grund };
    const { titel } = sicher;
    const vorKarten = await meineKarten(page, titel);
    const vorAlle = await alleKarten(page);
    const auf = await oeffneMeinen(page, titel, vorKarten.length ? vorKarten[0].d : null);
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };
    await toastsHolen(page);
    const geklickt = await page.evaluate(() => {
      const k = document.querySelector("#k2-detail");
      if (!k) return { ok: false, grund: "aucun Kasten ouvert" };
      const b = k.querySelector(".k2-hbtns button.k2-mini.danger");
      if (!b) return { ok: false, grund: "l en tete du Kasten ne porte pas le bouton « × » (`.k2-mini.danger`) : profil en lecture seule sur le domaine plan ?" };
      if (b.disabled) return { ok: false, grund: "le bouton « × » est desactive : une cascade est deja en cours sur ce Kasten (verrou S77)" };
      b.scrollIntoView({ block: "center", behavior: "instant" });
      b.click();
      return { ok: true };
    });
    if (!geklickt.ok) return { statut: "BLOCKED", lu: { vorKarten }, grund: geklickt.grund };

    const frageVorher = await modalAbwarten(page, 10);
    if (!frageVorher) {
      return { statut: "FAIL", lu: { vorKarten }, grund: "le clic sur « × » n ouvre aucune boite : la fiche promet une question avec le mot a taper" };
    }
    if (!frageVorher.wortVerlangt) {
      const zu = await modalAbbrechen(page, 10);
      return { statut: "FAIL", lu: { frage: frageVorher, abbruch: zu },
        grund: "la boite de suppression de Baustelle ne demande AUCUN mot de securite : la fiche exige `wort: LÖSCHEN`."
          + (zu.ok ? " La boite a ete refermee : rien n a ete supprime."
            : ` ET ELLE NE SE REFERME PAS : ${zu.grund} — l ecran reste sous son voile, a repasser a la main.`) };
    }
    const antwort = await modalBestaetigen(page, { sekunden: 10 });
    if (!antwort.ok) return { statut: "FAIL", lu: { frage: frageVorher, antwort }, grund: antwort.grund };

    // La cascade purge une cinquantaine de magasins : l ecran le dit (« wird
    // gelöscht … ») et le Kasten n est retire qu APRES. On attend le FAIT.
    let nachKarten = vorKarten;
    for (let i = 0; i < 90; i++) {
      nachKarten = await meineKarten(page, titel);
      if (!nachKarten.length) break;
      await warten(1000);
    }
    const toasts = await toastsHolen(page);
    if (nachKarten.length) {
      return { statut: "FAIL", lu: { vorher: vorKarten.length, nachher: nachKarten.length, frage: frageVorher, toasts: toasts.map((t) => t.text).slice(0, 5) },
        grund: `apres 90 s, la mosaique porte encore ${nachKarten.length} carte(s) « ${titel} »` };
    }
    const neu = await neuLaden(page, o, g);
    if (!neu.ok) return { statut: "FAIL", lu: { frage: frageVorher }, grund: `rechargement impossible : ${neu.grund}` };
    const endKarten = await meineKarten(page, titel);
    const endAlle = await alleKarten(page);
    if (endKarten.length) {
      return { statut: "FAIL", lu: { endKarten, frage: frageVorher }, grund: `apres rechargement, ${endKarten.length} carte(s) « ${titel} » reviennent du serveur` };
    }
    // ========================================================
    //  LE TEMOIN DU MONDE, ET SON VERDICT.
    //
    //  Ce temoin etait CALCULE puis range dans `lu` sans qu aucun `if` ne le
    //  juge : un lot qui aurait emporte des Kasten du monde VT2609 rendait
    //  quand meme PASS. C etait le seul garde-fou de la consigne du 13.09
    //  (« ne pas effacer les donnees de test »), et il etait desarme.
    //
    //  `delB` appelle `baustelleSidecarsLoeschen` sur une cinquantaine de
    //  magasins, et `baustellenLoeschplan` retire les blocs de TOUTES les
    //  semaines dont le titre NORMALISE egale le mien. Un nom qui mordrait sur
    //  un voisin, ou un `enthaeltBaustelle` trop large, se lit ICI : les
    //  colonnes de la semaine affichee ne portent plus les memes titres.
    //
    //  PORTEE DU TEMOIN, dite sans la surestimer, et DEUX FOIS plutot qu une :
    //  il ne couvre que la SEMAINE AFFICHEE, la seule que la mosaique rende,
    //  alors que la cascade travaille sur toutes les semaines. Et il ne juge
    //  que ce que la cascade peut faire : RETIRER ou DEPLACER (voir
    //  `fremdeDiff`). Le commentaire d hier ecrivait « un rouge est une
    //  certitude » : c etait trop dire. La mesure dure jusqu a quatre-vingt-dix
    //  secondes plus un rechargement, huit profils ecrivent pendant ce temps,
    //  et une Baustelle etrangere APPARUE ne vient pas de nous. On la releve
    //  sans l accuser ; une disparition ou un deplacement reste rouge, et le
    //  motif dit la seconde lecture possible au lieu de la cacher.
    // ========================================================
    const fremde = fremdeDiff(vorAlle, endAlle, titel);
    if (fremde.kaputt) {
      const nenne = fremde.verschwunden.concat(fremde.verschoben.map((x) => `${x.titel} (colonne(s) ${x.vorher} → ${x.nachher})`));
      return { statut: "FAIL", lu: { fremde, vorAlle, nachAlle: endAlle, frage: frageVorher,
        toasts: toasts.map((t) => t.text).slice(0, 5) },
        grund: "des Baustellen qui ne sont PAS celle du lot ont bouge dans la semaine affichee pendant la cascade : "
          + nenne.join(" · ") + ". Consigne du 13.09 : les donnees de la campagne VT2609 ne s effacent pas, et "
          + "`baustellenLoeschplan` ne doit retirer que les blocs dont le titre NORMALISE egale « " + titel + " ». "
          + (fremde.verschwunden.length
            ? `A REPARER SI LA CASCADE EST BIEN LA CAUSE : ${fremde.verschwunden.join(" · ")} — ces chantiers ne sont `
              + `plus au Wochenplan de la semaine du ${tagVon(g)}. Ils se reposent a la main, colonne par colonne `
              + "(tuile « ＋ Baustelle », puis le nom et l adresse dans le Kasten ouvert) ; leurs equipes, leur "
              + "materiel et leurs fils de chat, eux, sont partis avec les magasins purges par "
              + "`baustelleSidecarsLoeschen` et ne se reposent pas a l ecran : c est une restauration de sauvegarde. "
            : "")
          + "DEUXIEME LECTURE POSSIBLE, et le pupitre tranche : la mesure a dure jusqu a quatre-vingt-dix secondes "
          + "plus un rechargement, huit profils ecrivent dans ce monde en meme temps, et l un d eux a pu deplacer ou "
          + "retirer ces Kasten. A verifier a l ecran avant d accuser la cascade." };
    }
    return { statut: "PASS", lu: {
      titel, kartenVorher: vorKarten.map((k) => k.d), kartenNachher: endKarten.length,
      frage: { titel: frageVorher.titel, text: frageVorher.text, details: frageVorher.details, okLabel: frageVorher.okLabel },
      wortVerlangt: frageVorher.wortVerlangt,
      knopfGesperrtOhneWort: antwort.zustand ? antwort.zustand.vorWort : null,
      knopfOffenMitWort: antwort.zustand ? antwort.zustand.nachWort === false : null,
      // TROIS OBSERVATIONS, PAS TROIS VERDICTS, et deux d entre elles ne
      // valent que sous un compte de, fr ou en : le detail de la boite passe
      // par tt(), et src/i18n.auto.js porte tr, pl et ro. Aucun `if` ne s en
      // sert. « backup » et « archiv » traversent les six langues telles
      // quelles dans les dictionnaires actuels, mais rien ne le garantit :
      // on les marque comme le reste plutot que de le promettre.
      nennt_backup_de_fr_en: /[Bb]ackup/.test(String(frageVorher.details || "")),
      nennt_unwiderruflich_de_fr_en: /unwiderruflich/i.test(String(frageVorher.details || "")),
      nennt_archiv_de_fr_en: /archiv/i.test(String(frageVorher.details || "")),
      toasts: toasts.map((t) => t.text).slice(0, 5),
      fremdeBaustellenUnveraendert: !fremde.kaputt,
      fremdeVorher: vorAlle, fremdeNachher: endAlle,
      // Une Baustelle etrangere APPARUE pendant la cascade vient d un autre
      // profil : elle est dite, pas jugee (voir `fremdeDiff`).
      fremdeNeuErschienen: fremde.neu,
      hinweis: "cette ancre fait aussi le menage du lot : la Baustelle « " + titel + " » n existe que pour lui, et la "
        + "cascade la cherche par NOM dans toutes les semaines (baustellenLoeschplan). Que le monde VT2609 n ait pas ete "
        + "touche n est plus une promesse d en tete : `fremdeBaustellenUnveraendert` est JUGE ci-dessus — une Baustelle "
        + "etrangere qui disparait ou qui change de colonne rend FAIL. Ce verdict ne porte cependant que sur la semaine "
        + "affichee, la seule que la mosaique rende, et une Baustelle etrangere APPARUE n est pas jugee : elle ne peut "
        + "pas venir d une cascade, et huit profils ecrivent dans ce monde pendant la mesure. "
        + "La cloche `baustelleGeloeschtNotif` (priorite kritisch) part vers chaque homme qui portait un "
        + "nom sur ce Kasten ; elle se relit sous le compte du Mitarbeiter, pas ici." } };
  },
};
