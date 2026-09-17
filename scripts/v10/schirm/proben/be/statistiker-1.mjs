// ============================================================
//  BLOC BE · statistiker · lot 1 — 10 fonction(s) du document.
//
//  Chaque cle de GESTE est une ANCRE du document d Abbildung. La fonction
//  joue cette fonction-la a l ecran, RELIT ce qu elle vient de poser, et
//  rend { statut, lu, grund } : PASS seulement quand l ecran redit le fait,
//  FAIL quand il le contredit, BLOCKED quand l ecran n offre pas le geste.
//
//   S150  statistiker-kostenmodell-aendern  Kosten-Inventar › Wirkung einer Kategorie ändern (Kosten-Zuordnung › panneau du haut)
//   S150  statistiker-kostenmodell-standard  Kosten-Inventar › Auf Standard zurücksetzen
//   S151  statistiker-vorschlag-entscheiden  Kosten-Zuordnung › un Vorschlag : annehmen / manuell zuordnen / ablehnen
//   S151  statistiker-alle-annehmen  Kosten-Zuordnung › Alle offenen Vorschläge annehmen
//   S152  statistiker-masse-ablehnen  Kosten-Zuordnung › Auswahl ou Alle ablehnen → Pauschal-Umlage
//   S152  statistiker-alle-zuruecksetzen  Kosten-Zuordnung › Alle Zuordnungen zurücksetzen
//   S152  statistiker-leistungszeitraum  Rentabilität › Rechnungen — Leistungszeitraum übernehmen / ändern
//   S153  statistiker-leistungszeitraum-reset  Rentabilität › Rechnungen — Leistungszeitraum zurücksetzen
//   S153  statistiker-periode  Rentabilität / Defizit-Analyse › Zeitraum wählen (Tag/Woche/Monat/Jahr) et trier
//   S153  statistiker-rentab-export  Rentabilität › Exports (PDF/Excel Premium, CSV, DATEV)
// ============================================================
//
//  TROIS ECRANS, UN SEUL MODULE.
//
//  Les dix fonctions vivent dans `StatistikBereich.jsx` (plus son panneau
//  `KostenInventar.jsx`) et se distribuent sur trois entrees du groupe
//  « STATISTIK » du menu lateral (App.jsx l.2047) :
//   · « Kosten-Zuordnung » (vue `statzuord`) porte DEUX moities sur le meme
//     ecran : en haut le 🧮 KOSTEN-INVENTAR (une ligne par categorie, le
//     selecteur de Wirkung et le bouton ↺ Standard), en bas la file 📥
//     KOSTEN-ZUORDNUNG — VORSCHLÄGE avec sa barre de gestes de masse, puis
//     ✅ BEREITS ZUGEORDNET avec « ↩ Alle Zuordnungen zurücksetzen » ;
//   · « Rentabilität je Baustelle » (vue `rentab`) porte le Wirtschafts-
//     Cockpit (lot 2), puis 🗓 RECHNUNGEN — LEISTUNGSZEITRAUM (VORSCHLAG),
//     repliee par defaut, et 📈 RENTABILITÄT JE BAUSTELLE avec son
//     PeriodSwitch, son selecteur de tri et ses cinq exports ;
//   · « Kostenmodell » (vue `statkosten`) porte ➕ EIGENE KOSTEN ERFASSEN
//     et 📋 EIGENE KOSTEN. Aucune ancre de CE lot ne s y joue : cet ecran
//     sert uniquement a FABRIQUER les positions de cout dont les ancres de
//     Zuordnung ont besoin, et a les retirer ensuite.
//
//  ON VISE LE PICTOGRAMME ET LA CLASSE, JAMAIS LE LIBELLE. Tous les titres
//  de section et tous les libelles de bouton passent par `tt()` : un poste
//  laisse dans une autre langue (Wortlaut n°208, `josan:anzeige`) rendrait
//  « BEREITS ZUGEORDNET » ou « Vorschlag annehmen » en turc, et la recette
//  chercherait un mot qui n existe plus. Les pictogrammes de `.sec-n`
//  (🧮 📥 ✅ ➕ 📋 🗓 📈 🔎) ne se traduisent pas, et les quatre gestes d une
//  carte de Zuordnung se distinguent par leur CLASSE, qui ne se traduit pas
//  non plus (StatistikBereich.jsx l.631-653) :
//      `button.btn.ok`    = « Vorschlag annehmen » (et « Zuordnen » en
//                            mode manuel)
//      `button.btn`  seul = « Manuell zuordnen »
//      `button.btn.warn`  = « Ablehnen → pauschal »
//      `button.btn.ghost` = « Zurücksetzen » (et « Abbrechen » en mode
//                            manuel : il n y est jamais seul, on vise donc
//                            le mode par la presence du `select`)
//
//  UN STATUT SE LIT DANS SA PASTILLE, PAS DANS UN BOUTON. `zuordnungStatusInfo`
//  (logic.js l.149-158) donne la COULEUR, et c est elle qui fait foi :
//      grau = « Vorschlag offen » · gruen = « bestätigt »
//      blau = « manuell zugeordnet » · orange = « abgelehnt (pauschal) »
//  Le bouton « Ablehnen → pauschal » PROPOSE le refus, il ne le constate
//  pas ; chercher le mot « abgelehnt » dans la ligne attraperait le bouton.
//  On lit donc `.kf-item-h .kf-chip` et sa CLASSE.
//
//  CE QUE CE LOT ECRIT DANS LE MONDE, ET CE QU IL REFUSE D Y TOUCHER.
//  Six des dix ancres sont des gestes d argent : elles changent le chantier
//  d atterrissage de vrais euros de la campagne VT2609. La regle du lot est
//  donc une seule, et elle ne souffre pas d exception : UNE ANCRE NE DEFAIT
//  QUE CE QU ELLE A FABRIQUE ELLE-MEME. Quand la precondition ne peut pas
//  etre fabriquee sans emprunter un objet du monde, l ancre rend BLOCKED en
//  nommant ce qui manque — un BLOCKED honnete vaut mieux qu un vert paye par
//  une decision d humain effacee.
//   · `kostenmodell-aendern` pose une Wirkung non standard sur UNE categorie
//     choisie parmi celles qui sont DEJA au standard (aucun reglage d un
//     humain n est donc perdu) et RETIENT cette ligne dans l etat du lot
//     (`LOT.kostenmodell`, plus bas). Elle ne la ramene pas elle-meme : le
//     reglage doit rester lisible pour que sa jumelle ait quelque chose a
//     defaire, et l en-tete de l ancre le dit sans le maquiller en neutralite ;
//   · `kostenmodell-standard` ne ramene au standard QUE la ligne que le lot a
//     reglee. La porte `kostenmodellZuruecksetzen` SUPPRIME la cle au lieu de
//     recopier une valeur (repository.js l.192-205) : prendre la premiere
//     ligne venue effacerait sans retour le reglage d un humain — et
//     `kostenInventar` trie par montant DECROISSANT (logic.js l.327), donc
//     « la premiere venue » est justement la plus chere. Si le lot n a rien
//     regle, l ancre se fabrique sa propre precondition sur la categorie la
//     MOINS chere deja au standard ; si elle n y arrive pas, elle rend
//     BLOCKED ;
//   · les quatre ancres de Zuordnung travaillent sur DEUX positions de cout
//     fabriquees a l ecran par la vue « Kostenmodell », a 1,00 € chacune
//     (`BE-ST1 Zuordnung` et `BE-ST1 Masse`), et non sur les couts du monde ;
//     elles sont retirees a la fin de `alle-zuruecksetzen` ;
//   · `alle-annehmen` et `alle-zuruecksetzen` sont, eux, des gestes du TOUT :
//     l application n en offre AUCUNE variante sur une selection
//     (StatistikBereich.jsx l.415-484). « Annehmen » est neutre au centime
//     pres — `effektiveZuordnung` (logic.js l.381-406) rend exactement le
//     meme chantier pour « vorschlag » et pour « bestaetigt ». « Alle
//     zurücksetzen », lui, RAMENE au Vorschlag automatique des positions qui
//     etaient « bestaetigt », « manuell » ou « abgelehnt » : la ou de l argent
//     avait ete deplace a la main, il revient. L ancre photographie donc LES
//     DEUX files AVANT de defaire, refuse de jouer tant que chaque decision
//     photographiee n est pas reposable (titre non ambigu, statut lisible,
//     cible manuelle effectivement proposee par le selecteur), puis repose
//     tout CARTE PAR CARTE. Jamais un bouton de masse pour restaurer :
//     « ⚡ Alle Vorschläge annehmen » deciderait aussi des positions que des
//     humains avaient laissees OUVERTES. Ce que la restauration n a pas pu
//     reposer est NOMME dans `lu.wiederherstellung`, jamais tu ;
//   · `leistungszeitraum` et `leistungszeitraum-reset` ne travaillent QUE sur
//     une facture encore vierge (pastille « slate » : aucune entree
//     `regZeit`), et chacune efface en partant l entree qu elle a creee. Une
//     facture dont un humain a saisi la periode n est jamais prise : la
//     defaire est irreversible a l ecran (la porte ne rend pas l ancienne
//     valeur, elle ne la laisse qu au Verlauf). S il n existe aucune ligne
//     vierge, les deux ancres rendent BLOCKED.
//
//  UNE FRAPPE DE DATE ECRIT DEJA. `setZ` appelle `setFin` a chaque `onChange`
//  des deux champs (StatistikBereich.jsx l.687), donc SANS porte, et
//  `buildGeld` (lib/geld.js l.216) ne regarde que `F.regZeit[nr].von/bis` :
//  l Erlös d une facture change de chantiers des la frappe, avant tout clic.
//  C est pour cela que les deux ancres du Leistungszeitraum n ecrivent que
//  sur une ligne vierge et retirent leur entree sur TOUS leurs chemins de
//  sortie — PASS, FAIL et BLOCKED — par « ↩ zurücksetzen », le seul geste qui
//  supprime la cle et rend a la facture son Vorschlag automatique. Ce que le
//  nettoyage n a pas pu retirer est nomme dans `lu.aufraeumen`.
//
//  LE MOIS DE SEPTEMBRE EST CLOS (REZEPTE §7.23). `monatsWache`
//  (statistik/repository.js l.124-133) refuse alors tout geste qui touche un
//  cout de PAIE de septembre, et — pour le Leistungszeitraum — tout geste sur
//  l une des deux bornes de la periode, sans distinction de categorie
//  (`monatsWache(von)` et `monatsWache(bis)` sont appeles sans categorie,
//  repository.js l.424). Or les huit Rechnungen du monde commencent toutes le
//  24.09 : « ✓ Übernehmen » sur la periode proposee telle quelle est donc
//  refuse, et c est juste. L ancre le mesure, le nomme, puis joue la seconde
//  moitie de son titre (« ändern ») en posant une periode d OCTOBRE — le
//  document demande d agir sur octobre quand le choix existe.
//
//  CE QUI N EST PAS ATTEIGNABLE SOUS CE PROFIL. Le Statistiker n a pas la
//  vue « verlauf » (roles.js l.210 : `STATS_BASE` + rentab/statzuord/
//  statkosten/defizit/projekte/finanzen/msgs/todos/konto/showroom). Les
//  lignes de journal que les fiches nomment (`kostenmodell_gesetzt`,
//  `kosten_zuordnung`, `rechnung_zeitraum_gesetzt` …) ne peuvent donc pas
//  etre relues a l ecran sous ce compte. La preuve de garde, ici, est l etat
//  de l ecran APRES RECHARGEMENT : c est lui, et lui seul, qui distingue
//  « React affiche » de « le serveur a garde ».
//
//  LES DATES NE SE COMPARENT PAS AU LIBELLE. `dateLabel` (lib/dates.js l.9)
//  ecrit l annee sur DEUX chiffres (« 07.10.26 ») sur les cartes de cout, et
//  « 07.10.2026 ».includes(« 07.10.26 ») est FAUX. Ce lot n a donc AUCUN
//  verdict qui repose sur une date lue en toutes lettres : les champs de
//  date du tableau des Rechnungen sont des `input[type=date]` et rendent
//  l ISO dans leur `value` — c est cet ISO, sans equivoque de format, que
//  les deux ancres du Leistungszeitraum comparent. La date d une carte de
//  cout est seulement RAPPORTEE dans `lu`, jamais jugee.
//
//  LES MONTANTS. `eur()` ecrit « 1,00 € » avec un blanc INSECABLE devant
//  l euro : `hatBetrag(texte, 1)` les lit, `String.includes("1,00 €")` non.
// ============================================================
import {
  warten, schreibungenAbwarten, baustelleName, hatBetrag, zahl,
} from "../_vt2609-kampagne.mjs";
import { naviZu } from "../_a9-navi.mjs";
import { toastsHorchen, toastsHolen } from "../_rz-el-gemeinsam.mjs";

// ------------------------------------------------------------
//  LES CONSTANTES DU LOT
// ------------------------------------------------------------
const STANDARD_TAG = "2026-10-07";
const tagVon = (g) => (g && g.tag) || STANDARD_TAG;

/** Les pictogrammes des sections (jamais traduits, contrairement aux titres). */
const SEK = {
  inventar: "🧮",      // KOSTEN-INVENTAR (vue statzuord)
  vorschlaege: "📥",   // KOSTEN-ZUORDNUNG — VORSCHLÄGE (vue statzuord)
  erledigt: "✅",      // BEREITS ZUGEORDNET (vue statzuord)
  erfassen: "➕",      // EIGENE KOSTEN ERFASSEN (vue statkosten)
  eigene: "📋",        // EIGENE KOSTEN (vue statkosten)
  rechnungen: "🗓",    // RECHNUNGEN — LEISTUNGSZEITRAUM (vue rentab)
  rentab: "📈",        // RENTABILITÄT JE BAUSTELLE (vue rentab)
  defizit: "🔎",       // DEFIZIT-ANALYSE (vue defizit)
};

/** Les trois ecrans du lot, par leur vue et leur entree de menu. */
const SCHIRM = {
  zuordnung: { vue: "statzuord", eintrag: "Kosten-Zuordnung" },
  rentab: { vue: "rentab", eintrag: "Rentabilität je Baustelle" },
  kosten: { vue: "statkosten", eintrag: "Kostenmodell" },
  defizit: { vue: "defizit", eintrag: "Defizit-Analyse" },
};

/** Les deux positions de cout que ce lot fabrique. Le prefixe les distingue
 *  des 63 positions du monde : rien de ce que les ancres de Zuordnung
 *  decident ne porte un cout de la campagne. 1,00 € : le geste doit etre
 *  lisible, l argent deplace doit etre negligeable. */
const POS_EINZELN = "BE-ST1 Zuordnung";
const POS_MASSE = "BE-ST1 Masse";
const POS_BETRAG = 1;
/** La Baustelle que le Vorschlag propose (cout « direkt » qui NOMME sa cible),
 *  et celle vers laquelle la decision « manuell » le deplace. Les deux noms
 *  viennent du monde, jamais ecrits en dur. */
const BS_VORSCHLAG = baustelleName("B01");
const BS_MANUELL = baustelleName("B02");

/** La periode d octobre posee sur la Rechnung d essai — les deux bornes hors
 *  du mois clos, sinon la porte refuse sur `von` comme sur `bis`. */
const LZ_VON = "2026-10-01";
const LZ_BIS = "2026-10-07";

const GRUND = (was) => `BE-Lauf statistiker Los 1 · ${was} · Nachweis der Funktion`;

/** L ETAT DU LOT, d une ancre a l autre du MEME lauf.
 *  `kostenmodell` retient la ligne du 🧮 KOSTEN-INVENTAR que ce lot a reglee :
 *  c est la SEULE que « ↺ Standard » a le droit de ramener au standard, parce
 *  que la porte EFFACE la cle au lieu de recopier une valeur — un reglage
 *  d humain ainsi pris ne se retrouverait nulle part. Vide, la jumelle se
 *  fabrique sa propre precondition ou rend BLOCKED ; elle n emprunte jamais. */
const LOT = { kostenmodell: null };

// ------------------------------------------------------------
//  NAVIGATION, ATTENTE ET RECHARGEMENT
// ------------------------------------------------------------
/** Ouvre une vue du groupe STATISTIK. `naviZu` juge sur le LIBELLE actif, qui
 *  est traduit : quand il refuse, on relit l etat par `data-view`, le seul nom
 *  unique du menu, avant de conclure que l ecran manque. */
async function zumSchirm(page, o, wohin) {
  const { vue, eintrag } = wohin;
  const nav = await naviZu(page, o, "STATISTIK", eintrag, { vue });
  if (nav.ok) { await warten(900); return { ok: true, wo: nav.aktiv }; }
  const aktiv = (await page.evaluate((v) => {
    const b = document.querySelector(`.side-grp-items button[data-view="${v}"]`);
    return b ? { da: true, on: b.classList.contains("on"), text: (b.innerText || "").replace(/\s+/g, " ").trim() } : { da: false };
  }, vue).catch(() => null)) || { da: false, unlesbar: true };
  if (aktiv.da && aktiv.on) { await warten(900); return { ok: true, wo: aktiv.text, uebersetzt: true }; }
  return { ok: false,
    grund: `ecran « ${eintrag} » (vue ${vue}) hors d atteinte : ${nav.grund || "entree inactive"}`
      + (aktiv.da ? "" : " ; aucun bouton de menu ne porte cette vue (droit du profil ?)") };
}

/** Attend que la page ait fini d ecrire (REZEPTE §7.16), recharge, et rend la
 *  main quand la barre laterale est revenue. C est LUI qui fait la difference
 *  entre « React affiche » et « le serveur a garde ». */
async function neuLaden(page) {
  const schreib = await schreibungenAbwarten(page, 120);
  await page.reload({ waitUntil: "domcontentloaded" });
  for (let i = 0; i < 60; i++) {
    await warten(500);
    const da = await page.evaluate(() => !!document.querySelector(".side-nav")).catch(() => false);
    if (da) return { ok: true, schreibungen: schreib };
  }
  return { ok: false, schreibungen: schreib, grund: "la barre laterale n est pas revenue 30 s apres le rechargement" };
}

/** Attend un FAIT, jamais une duree (REZEPTE §7.7). `lies` rend la mesure,
 *  `passt` dit si elle convient. Rend { ok, letzte, gewartet_s }. */
async function warteBis(lies, passt, { sekunden = 45, pas = 800 } = {}) {
  const t0 = Date.now();
  let letzte = null;
  for (;;) {
    letzte = await lies();
    if (passt(letzte)) return { ok: true, letzte, gewartet_s: Math.round((Date.now() - t0) / 100) / 10 };
    if (Date.now() - t0 > sekunden * 1000) return { ok: false, letzte, gewartet_s: Math.round((Date.now() - t0) / 100) / 10 };
    await warten(pas);
  }
}

/** Le depart commun d une ancre : on arme le collecteur de toasts et on vide
 *  ce qui trainait du geste precedent. Un refus de porte ne laisse souvent
 *  QUE ca (trois secondes de toast), et sans lui une recette dirait « rien ne
 *  s est passe » sans jamais pouvoir dire pourquoi. */
async function anfangLot(page) {
  await toastsHorchen(page).catch(() => null);
  await toastsHolen(page).catch(() => []);
}

// ------------------------------------------------------------
//  LA BOITE DE LA MAISON (`frage()` · Bestaetigen.jsx)
// ------------------------------------------------------------
/** Ce que la boite ouverte DIT : son titre, son texte, son champ de motif et
 *  ses deux boutons. `null` quand aucune boite n est ouverte. */
const frageLesen = (page) => page.evaluate(() => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const b = document.querySelector(".modal.frage-box") || document.querySelector(".modal-bg .frage-box");
  if (!b) return null;
  return {
    titel: nu((b.querySelector(".modal-h b") || {}).innerText),
    text: nu((b.querySelector(".frage-t") || {}).innerText),
    details: nu((b.querySelector(".frage-det") || {}).innerText) || null,
    hatEingabe: !!b.querySelector(".frage-voll"),
    knoepfe: [...b.querySelectorAll(".m-actions button")].map((x) => ({ text: nu(x.innerText), klassen: x.className, aus: !!x.disabled })),
    ganz: nu(b.innerText).slice(0, 500),
  };
});

/** Attend que la boite s ouvre (elle nait d un `await` : elle n est jamais la
 *  a la milliseconde du clic). */
const frageAbwarten = (page, sekunden = 8) =>
  warteBis(() => frageLesen(page), (f) => !!f, { sekunden, pas: 300 });

/** Confirme la boite ouverte, en posant d abord le motif quand elle en
 *  demande un. Le bouton de confirmation est `.m-actions button.btn-prim` —
 *  une CLASSE ; son libelle, lui, change a chaque geste et se traduit. */
async function frageBestaetigen(page, grund = null) {
  const f = await frageLesen(page);
  if (!f) return { ok: false, grund: "aucune boite de question n est ouverte (.frage-box absent)" };
  if (f.hatEingabe) {
    if (!grund) return { ok: false, grund: "la boite exige un motif et la recette n en a pas fourni", frage: f };
    const pose = await page.evaluate((g) => {
      const el = document.querySelector(".frage-box .frage-voll");
      if (!el) return false;
      const proto = el.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
      const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
      el.focus(); setter.call(el, g);
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    }, grund);
    if (!pose) return { ok: false, grund: "le champ de motif (.frage-voll) est introuvable dans la boite", frage: f };
    await warten(350);
  }
  const klick = await page.evaluate(() => {
    const b = document.querySelector(".frage-box .m-actions button.btn-prim");
    if (!b) return { ok: false, grund: "le bouton de confirmation (.btn-prim) est absent de la boite" };
    if (b.disabled) return { ok: false, grund: `le bouton de confirmation reste ferme : « ${b.title || "sans motif donne"} »` };
    b.click();
    return { ok: true };
  });
  if (!klick.ok) return { ...klick, frage: f };
  // On mesure l EFFET du clic : la boite s est-elle refermee ?
  const zu = await warteBis(() => frageLesen(page), (x) => !x, { sekunden: 20, pas: 300 });
  return { ok: true, frage: f, geschlossen: zu.ok };
}

/** Referme une boite restee ouverte (nettoyage apres un refus de la recette).
 *  Sans ca, la boite suivante tomberait sur un ecran deja occupe. */
const frageAbbrechen = (page) => page.evaluate(() => {
  const b = document.querySelector(".frage-box .m-actions button.btn-ghost")
    || document.querySelector(".frage-box .m-x");
  if (!b) return false;
  b.click();
  return true;
}).catch(() => false);

// ------------------------------------------------------------
//  LECTURE DES SECTIONS
// ------------------------------------------------------------
/** Le titre et le compteur d une section reperee par son pictogramme.
 *  Le compteur vit entre parentheses a la fin du `.sec-t` — c est une MESURE,
 *  jamais un verdict (REZEPTE §7.17). */
const sektionLesen = (page, sigel) => page.evaluate((sigel) => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const ohne = (s) => nu(s).replace(/️/g, "");
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => ohne((x.querySelector(".sec-n") || {}).innerText) === ohne(sigel));
  if (!s) return null;
  const titel = nu((s.querySelector(".sec-t") || {}).innerText);
  const m = /\((\d+)\)\s*$/.exec(titel);
  return {
    titel,
    zahl: m ? Number(m[1]) : null,
    chips: [...s.querySelectorAll(".sec-h .wchip")].map((c) => ({ text: nu(c.innerText), klassen: c.className })),
    leer: !!s.querySelector(".sec-b .empty"),
    text: nu(s.innerText).slice(0, 900),
  };
}, sigel);

// ------------------------------------------------------------
//  LE KOSTEN-INVENTAR (KostenInventar.jsx)
// ------------------------------------------------------------
/** Les lignes de l inventaire. Une ligne = une categorie :
 *   · `wahl` — la valeur du `<select>` : c est la Wirkung REGLEE de la
 *     categorie (`modellWirkung`), celle que le geste pose ;
 *   · `standardKnopf` — le bouton « ↺ Standard » n existe QUE si la ligne
 *     n est PAS au standard (KostenInventar.jsx l.175-179) : sa presence est
 *     donc le temoin le plus sur du reglage, plus sur que le mot du select ;
 *   · `ergebnis` — la colonne « Ergebnis », qui dit ce que le moteur fera
 *     VRAIMENT de ces euros (`wirkung`, priorite du plus precis) : elle peut
 *     ne pas suivre le reglage, et ce n est pas un defaut (BEFUND LNS-010).
 *  La cle de la ligne est la CATEGORIE ; on la retrouve par la position de la
 *  ligne dans le tableau, jamais par son libelle, qui se traduit. */
const inventarLesen = (page) => page.evaluate(() => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const t = document.querySelector(".ki-tabelle");
  if (!t) return null;
  return [...t.querySelectorAll(".ki-zeile")].map((z, i) => {
    const sel = z.querySelector("select.ki-wahl");
    return {
      i,
      kategorie: nu((z.querySelector(".ki-kat b") || {}).innerText),
      unterzeile: nu((z.querySelector(".ki-kat-sub") || {}).innerText),
      wahl: sel ? sel.value : null,
      wahlAus: sel ? !!sel.disabled : null,
      optionen: sel ? [...sel.options].map((x) => x.value) : [],
      standardKnopf: !!z.querySelector(".ki-status button.ki-reset"),
      eigeneRegel: nu((z.querySelector(".ki-status .wchip.amber") || {}).innerText) || null,
      ergebnis: nu((z.querySelector(".ki-wirkt-t") || {}).innerText),
      betrag: nu((z.querySelector(".ki-betrag") || {}).innerText),
    };
  });
});

/** Pose une Wirkung sur la ligne n° `i`. Le `<select>` est CONTROLE : React
 *  reposera sa valeur d avant des le prochain rendu (la question est
 *  asynchrone, et un « non » ne change aucune prop) — on ne lit donc JAMAIS
 *  le select juste apres ce geste, on lit l etat APRES la confirmation. */
const wirkungWaehlen = (page, i, wirkung) => page.evaluate(({ i, wirkung }) => {
  const t = document.querySelector(".ki-tabelle");
  const z = t && [...t.querySelectorAll(".ki-zeile")][i];
  if (!z) return { ok: false, grund: `la ligne n° ${i} de l inventaire n existe plus` };
  const sel = z.querySelector("select.ki-wahl");
  if (!sel) return { ok: false, grund: "la ligne de l inventaire ne porte aucun selecteur de Wirkung" };
  if (sel.disabled) return { ok: false, grund: "le selecteur de Wirkung est ferme (domaine « kosten » refuse a ce profil ?)" };
  if (![...sel.options].some((x) => x.value === wirkung)) {
    return { ok: false, grund: `la Wirkung « ${wirkung} » n est pas dans la liste (${[...sel.options].map((x) => x.value).join(", ")})` };
  }
  const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
  sel.scrollIntoView({ block: "center", behavior: "instant" });
  setter.call(sel, wirkung);
  sel.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true, vorher: null };
}, { i, wirkung });

/** Clique « ↺ Standard » sur la ligne n° `i`. */
const standardKlicken = (page, i) => page.evaluate((i) => {
  const t = document.querySelector(".ki-tabelle");
  const z = t && [...t.querySelectorAll(".ki-zeile")][i];
  if (!z) return { ok: false, grund: `la ligne n° ${i} de l inventaire n existe plus` };
  const b = z.querySelector(".ki-status button.ki-reset");
  if (!b) return { ok: false, grund: "le bouton « ↺ Standard » est absent de la ligne : elle est deja au standard, ou le droit d ecriture est refuse" };
  if (b.disabled) return { ok: false, grund: "le bouton « ↺ Standard » est ferme (envoi en cours ?)" };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true };
}, i);

/** Une Wirkung differente de celle que la ligne porte deja. */
const andereWirkung = (z) =>
  ["pauschal_schichten", "pauschal_gleich", "pauschal_umsatz", "pauschal_tage"]
    .find((w) => w !== z.wahl && z.optionen.includes(w))
  || z.optionen.find((w) => w !== z.wahl)
  || null;

/** FABRIQUE LA PRECONDITION DE « ↺ Standard », au lieu de l emprunter.
 *  Le bouton n existe que hors standard (KostenInventar.jsx l.175-179), et la
 *  porte EFFACE la cle : ramener au standard une categorie reglee par un
 *  humain detruirait son reglage sans retour. L ancre pose donc elle-meme une
 *  Wirkung non standard sur la categorie la MOINS chere qui est DEJA au
 *  standard — la defaire ensuite ne rend rien d autre que ce que le lot vient
 *  de poser. Rend la ligne relue, bouton present. */
async function standardVorbereiten(page, inventar) {
  const offen = (inventar || []).filter((z) => z.wahl && !z.wahlAus && !z.standardKnopf);
  if (!offen.length) {
    const zu = (inventar || []).filter((z) => z.wahlAus);
    return { ok: false, grund: zu.length === (inventar || []).length
      ? "tous les selecteurs de Wirkung sont fermes : le domaine « kosten » est refuse a ce profil"
      : "aucune categorie n est au standard : la precondition ne peut etre fabriquee que sur une ligne au standard" };
  }
  const ziel = offen.slice().sort((a, b) => (zahl(a.betrag) || 0) - (zahl(b.betrag) || 0))[0];
  const neueWirkung = andereWirkung(ziel);
  if (!neueWirkung) {
    return { ok: false, grund: `la ligne « ${ziel.kategorie} » ne propose aucune Wirkung differente de « ${ziel.wahl} »` };
  }
  const gewaehlt = await wirkungWaehlen(page, ziel.i, neueWirkung);
  if (!gewaehlt.ok) return { ok: false, grund: gewaehlt.grund };
  const boite = await frageAbwarten(page);
  if (!boite.ok) {
    return { ok: false, grund: "le reglage preparatoire n a ouvert aucune boite de confirmation" };
  }
  const ja = await frageBestaetigen(page);
  if (!ja.ok) { await frageAbbrechen(page); return { ok: false, grund: ja.grund }; }
  const da = await warteBis(async () => {
    const inv = await inventarLesen(page);
    return inv ? inv[ziel.i] : null;
  }, (z) => !!z && z.wahl === neueWirkung && z.standardKnopf, { sekunden: 45 });
  if (!da.ok) {
    const ts = await toastsHolen(page).catch(() => []);
    return { ok: false,
      grund: `la ligne « ${ziel.kategorie} » ne porte pas le reglage preparatoire 45 s apres la confirmation`
        + (ts.length ? ` ; l ecran dit : « ${ts.map((t) => t.text).join(" | ")} »` : "") };
  }
  return { ok: true, zeile: da.letzte, i: ziel.i, kategorie: ziel.kategorie,
    vorherWirkung: ziel.wahl, neueWirkung };
}

// ------------------------------------------------------------
//  LA FILE DES ZUORDNUNGEN (ZuordnungTab)
// ------------------------------------------------------------
/** Les cartes d une des deux sections (📥 ouvertes, ✅ decidees).
 *  `chipKlassen` porte la couleur du statut : c est ELLE qui fait foi.
 *
 *  LA CIBLE NE SE LIT PAS DANS LE TEXTE DE LA LIGNE. `.kf-item-g` porte a la
 *  fois la cible (`🎯 Vorschlag: X → Y`) ET la provenance de la decision, dans
 *  un `<span class="fns"> · Auteur · Date</span>` place DANS le meme noeud
 *  (StatistikBereich.jsx l.620-626). Un `lastIndexOf(" → ")` applique au texte
 *  entier rendrait « Y · Anna Muster · 24.07.2026 », que le selecteur de
 *  Baustelle ne proposera jamais : la restauration d une decision manuelle
 *  echouerait a tous les coups. On clone donc le noeud, on en RETIRE `.fns`,
 *  et c est ce texte-la qui donne `nachPfeil`. `zielzeile` garde le texte
 *  complet, pour le rapport. */
const kartenLesen = (page, sigel) => page.evaluate((sigel) => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const ohne = (s) => nu(s).replace(/️/g, "");
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => ohne((x.querySelector(".sec-n") || {}).innerText) === ohne(sigel));
  if (!s) return null;
  return [...s.querySelectorAll(".kf-liste .kf-item")].map((k, i) => {
    const chip = k.querySelector(".kf-item-h .kf-chip");
    const zeilen = [...k.querySelectorAll(".kf-item-z span")].map((x) => nu(x.innerText));
    const gEl = k.querySelector(".kf-item-g");
    const ziel = nu(gEl && gEl.innerText);
    // Le meme noeud, prive de sa ligne de provenance (`.fns`).
    let zielRein = "";
    if (gEl) {
      const c = gEl.cloneNode(true);
      const f = c.querySelector(".fns");
      if (f) f.remove();
      zielRein = nu(c.innerText || c.textContent);
    }
    const pfeil = zielRein.lastIndexOf(" → ");
    return {
      i,
      titel: nu((k.querySelector(".kf-item-t") || {}).innerText),
      chip: nu(chip && chip.innerText),
      chipKlassen: chip ? String(chip.className) : "",
      betrag: zeilen[0] || null,
      kategorie: zeilen[1] || null,
      datum: zeilen[2] || null,
      quelle: zeilen[3] || null,
      zielzeile: ziel,
      zielOhneHerkunft: zielRein,
      // `→ X` n est pas traduit : c est le nom de la Baustelle visee par une
      // decision manuelle, ou le mot de la Pauschal-Umlage pour un refus.
      nachPfeil: pfeil >= 0 ? nu(zielRein.slice(pfeil + 3)) : null,
      gewaehlt: (() => { const c = k.querySelector(".st-wahl input[type=checkbox]"); return c ? !!c.checked : null; })(),
      knoepfe: [...k.querySelectorAll(".st-actions button")].map((b) => ({ text: nu(b.innerText), klassen: String(b.className) })),
      manuellOffen: !!k.querySelector(".st-actions select"),
    };
  });
}, sigel);

/** La couleur d une pastille, ramenee au mot de `zuordnungStatusInfo`. */
function statusVonChip(klassen) {
  const k = String(klassen || "");
  if (/\bgruen\b/.test(k)) return "bestaetigt";
  if (/\bblau\b/.test(k)) return "manuell";
  if (/\borange\b/.test(k)) return "abgelehnt";
  if (/\bgrau\b/.test(k)) return "vorschlag";
  return null;
}

/** La carte dont le titre contient `teil`, dans la section `sigel`. */
async function karteVon(page, sigel, teil) {
  const alle = await kartenLesen(page, sigel);
  if (!alle) return { sektion: false, karte: null, alle: null };
  return { sektion: true, karte: alle.find((k) => k.titel.includes(teil)) || null, alle };
}

/** Le geste d une carte, vise par la CLASSE de son bouton (les libelles se
 *  traduisent, les classes non — StatistikBereich.jsx l.631-653). */
const KARTE_GESTE = {
  annehmen: "button.btn.ok",
  manuell: "button.btn:not(.ok):not(.warn):not(.ghost):not(.sm)",
  ablehnen: "button.btn.warn",
  zuruecksetzen: "button.btn.ghost",
};

/** Clique un geste sur la carte dont le titre contient `teil`. En mode
 *  « manuell », la rangee change de contenu (un `select` + « Zuordnen » +
 *  « Abbrechen ») : on refuse alors de cliquer a l aveugle. */
const karteGeste = (page, sigel, teil, selektor, { manuellModus = false } = {}) => page.evaluate(({ sigel, teil, selektor, manuellModus }) => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const ohne = (s) => nu(s).replace(/️/g, "");
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => ohne((x.querySelector(".sec-n") || {}).innerText) === ohne(sigel));
  if (!s) return { ok: false, grund: `section « ${sigel} » absente de l ecran` };
  const k = [...s.querySelectorAll(".kf-liste .kf-item")].find((x) => nu((x.querySelector(".kf-item-t") || {}).innerText).includes(teil));
  if (!k) return { ok: false, grund: `aucune carte « ${teil} » dans la section « ${sigel} »` };
  const actions = k.querySelector(".st-actions");
  if (!actions) return { ok: false, grund: `la carte « ${teil} » n offre aucune action (droit « kosten » refuse ?)`, hinweis: nu((k.querySelector(".hint") || {}).innerText) || null };
  const imManuell = !!actions.querySelector("select");
  if (imManuell !== !!manuellModus) {
    return { ok: false, grund: imManuell
      ? `la carte « ${teil} » est en mode manuel (un selecteur de Baustelle est ouvert) : le geste demande ne s y trouve pas`
      : `la carte « ${teil} » n est pas en mode manuel : aucun selecteur de Baustelle n est ouvert` };
  }
  const b = actions.querySelector(selektor);
  if (!b) {
    return { ok: false, grund: `le bouton « ${selektor} » est absent de la carte « ${teil} »`,
      vorhanden: [...actions.querySelectorAll("button")].map((x) => ({ text: nu(x.innerText), klassen: String(x.className) })) };
  }
  if (b.disabled) return { ok: false, grund: `le bouton « ${selektor} » de la carte « ${teil} » est ferme` };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, label: nu(b.innerText) };
}, { sigel, teil, selektor, manuellModus });

/** En mode manuel : pose la Baustelle dans le `select` de la carte. */
const manuellBaustelle = (page, sigel, teil, name) => page.evaluate(({ sigel, teil, name }) => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const ohne = (s) => nu(s).replace(/️/g, "");
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => ohne((x.querySelector(".sec-n") || {}).innerText) === ohne(sigel));
  const k = s && [...s.querySelectorAll(".kf-liste .kf-item")].find((x) => nu((x.querySelector(".kf-item-t") || {}).innerText).includes(teil));
  const sel = k && k.querySelector(".st-actions select");
  if (!sel) return { ok: false, grund: `la carte « ${teil} » n est pas en mode manuel (aucun selecteur de Baustelle)` };
  const opt = [...sel.options].find((x) => nu(x.value) === nu(name)) || [...sel.options].find((x) => nu(x.value).includes(nu(name)));
  if (!opt) {
    return { ok: false, grund: `la Baustelle « ${name} » n est pas proposee par le selecteur`,
      angeboten: [...sel.options].map((x) => nu(x.value)).slice(0, 12) };
  }
  const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
  setter.call(sel, opt.value);
  sel.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true, gewaehlt: nu(opt.value) };
}, { sigel, teil, name });

/** Les noms que le selecteur du mode manuel propose, LUS SANS RIEN DECIDER.
 *  Ouvrir le mode manuel puis l annuler n ecrit rien : `setManuell` est un
 *  etat local du composant (StatistikBereich.jsx l.591, l.648), aucune porte
 *  n est appelee tant que « Zuordnen » n a pas ete clique. C est la seule
 *  facon de PROUVER, avant de defaire quoi que ce soit, que chaque cible
 *  photographiee pourra etre reposee. */
async function baustellenAngebot(page, sigel, teil) {
  const auf = await karteGeste(page, sigel, teil, KARTE_GESTE.manuell, { manuellModus: false });
  if (!auf.ok) return { ok: false, grund: auf.grund };
  await warten(500);
  const namen = await page.evaluate(({ sigel, teil }) => {
    const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const ohne = (s) => nu(s).replace(/️/g, "");
    const s = [...document.querySelectorAll("section.sec")]
      .find((x) => ohne((x.querySelector(".sec-n") || {}).innerText) === ohne(sigel));
    const k = s && [...s.querySelectorAll(".kf-liste .kf-item")].find((x) => nu((x.querySelector(".kf-item-t") || {}).innerText).includes(teil));
    const sel = k && k.querySelector(".st-actions select");
    return sel ? [...sel.options].map((x) => nu(x.value)) : null;
  }, { sigel, teil }).catch(() => null);
  // « Abbrechen » : en mode manuel, c est le seul `button.btn.ghost` de la
  // rangee (l en-tete du fichier le dit).
  await karteGeste(page, sigel, teil, KARTE_GESTE.zuruecksetzen, { manuellModus: true }).catch(() => null);
  await warten(400);
  if (!namen) return { ok: false, grund: `le selecteur de Baustelle ne s est pas ouvert sur la carte « ${teil} »` };
  return { ok: true, namen };
}

/** La cible `name` est-elle proposee ? MEME regle que `manuellBaustelle` :
 *  egalite, sinon inclusion. */
const angebotKennt = (namen, name) => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const n = nu(name);
  if (!n) return false;
  return (namen || []).some((x) => nu(x) === n) || (namen || []).some((x) => nu(x).includes(n));
};

/** Coche (ou decoche) la case de selection d une carte ouverte. La case
 *  n est offerte qu a qui a le droit d ecrire (StatistikBereich.jsx l.607). */
const karteWaehlen = (page, teil, an = true) => page.evaluate(({ teil, an }) => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => nu((x.querySelector(".sec-n") || {}).innerText) === "📥");
  if (!s) return { ok: false, grund: "section 📥 (KOSTEN-ZUORDNUNG — VORSCHLÄGE) absente de l ecran" };
  const k = [...s.querySelectorAll(".kf-liste .kf-item")].find((x) => nu((x.querySelector(".kf-item-t") || {}).innerText).includes(teil));
  if (!k) return { ok: false, grund: `aucune carte ouverte « ${teil} »` };
  const c = k.querySelector(".st-wahl input[type=checkbox]");
  if (!c) return { ok: false, grund: `la carte « ${teil} » n offre pas de case a cocher (droit « kosten » refuse ?)` };
  if (!!c.checked !== !!an) { c.scrollIntoView({ block: "center", behavior: "instant" }); c.click(); }
  return { ok: true, gewaehlt: !!c.checked };
}, { teil, an });

/** La barre des gestes de masse (`.st-massen`), dans la section 📥. Elle
 *  n est rendue que si au moins un Vorschlag est ouvert ET que le domaine
 *  « kosten » est accorde (StatistikBereich.jsx l.532). Les boutons sont
 *  ranges PAR CLASSE et par position : `ok[0]` = « Alle Vorschläge annehmen »,
 *  `ok[1]` = « Auswahl übernehmen » ; `warn[0]` = « Alle ablehnen »,
 *  `warn[1]` = « Auswahl ablehnen ». L ordre du JSX, jamais un libelle. */
const massenLeiste = (page) => page.evaluate(() => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => nu((x.querySelector(".sec-n") || {}).innerText) === "📥");
  if (!s) return null;
  const leiste = s.querySelector(".st-massen");
  if (!leiste) return { da: false };
  const lis = (sel) => [...leiste.querySelectorAll(sel)].map((b) => ({ text: nu(b.innerText), aus: !!b.disabled }));
  return { da: true, ok: lis("button.btn.ok"), warn: lis("button.btn.warn"), ghost: lis("button.btn.ghost"),
    hinweis: nu((leiste.querySelector(".fns") || {}).innerText) || null };
});

/** Clique le n° `nth` bouton de classe `art` de la barre de masse. */
const massenKlick = (page, art, nth) => page.evaluate(({ art, nth }) => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => nu((x.querySelector(".sec-n") || {}).innerText) === "📥");
  const leiste = s && s.querySelector(".st-massen");
  if (!leiste) return { ok: false, grund: "la barre des gestes de masse n est pas rendue : aucun Vorschlag ouvert, ou domaine « kosten » refuse" };
  const b = [...leiste.querySelectorAll(`button.btn.${art}`)][nth];
  if (!b) return { ok: false, grund: `le bouton de masse « ${art} » n° ${nth} est absent de la barre` };
  if (b.disabled) return { ok: false, grund: `le bouton de masse « ${art} » n° ${nth} est ferme (un geste de masse est deja en cours)` };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, label: nu(b.innerText) };
}, { art, nth });

/** Le bouton « ↩ Alle Zuordnungen zurücksetzen » : unique `button.btn.ghost`
 *  pose directement dans le corps de la section ✅ (l.575-578). */
const alleZuruecksetzenKlick = (page) => page.evaluate(() => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => nu((x.querySelector(".sec-n") || {}).innerText) === "✅");
  if (!s) return { ok: false, grund: "section ✅ (BEREITS ZUGEORDNET) absente de l ecran" };
  const b = s.querySelector(".sec-b > button.btn.ghost");
  if (!b) return { ok: false, grund: "le bouton « ↩ Alle Zuordnungen zurücksetzen » est absent : aucune decision prise, ou domaine « kosten » refuse" };
  if (b.disabled) return { ok: false, grund: "le bouton « ↩ Alle Zuordnungen zurücksetzen » est ferme (geste en cours)" };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, label: nu(b.innerText) };
});

// ------------------------------------------------------------
//  FABRIQUER UNE POSITION DE COUT (vue « Kostenmodell »)
// ------------------------------------------------------------
/** Remplit ➕ EIGENE KOSTEN ERFASSEN et enregistre. Les champs sont vises par
 *  leur POSITION et leur TYPE dans `.st-form` : un `<label>` se traduit, pas
 *  un ordre (StatistikBereich.jsx l.1320-1454). Avec une categorie autre que
 *  « frei », le champ « Freie Kategorie » disparait : on pose donc la
 *  categorie D ABORD, on laisse React repeindre, puis le reste. */
const formularKategorie = (page, kategorie) => page.evaluate((kategorie) => {
  const f = document.querySelector(".st-form");
  if (!f) return { ok: false, grund: "le formulaire ➕ EIGENE KOSTEN ERFASSEN n est pas rendu (.st-form absent)" };
  const sel = f.querySelector("select");
  if (!sel) return { ok: false, grund: "aucun selecteur de categorie dans le formulaire" };
  if (![...sel.options].some((x) => x.value === kategorie)) {
    return { ok: false, grund: `la categorie « ${kategorie} » n est pas proposee (${[...sel.options].map((x) => x.value).join(", ")})` };
  }
  const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
  setter.call(sel, kategorie);
  sel.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true };
}, kategorie);

const formularFuellen = (page, d) => page.evaluate((d) => {
  const f = document.querySelector(".st-form");
  if (!f) return { ok: false, grund: "le formulaire ➕ EIGENE KOSTEN ERFASSEN n est pas rendu (.st-form absent)" };
  const setzen = (el, wert, wahl = false) => {
    if (!el) return false;
    if (wahl) {
      const opt = [...el.options].find((x) => x.value === String(wert))
        || [...el.options].find((x) => String(x.text || "").replace(/\s+/g, " ").trim() === String(wert));
      if (!opt) return false;
      const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
      setter.call(el, opt.value);
      el.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    }
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    el.scrollIntoView({ block: "center", behavior: "instant" });
    el.focus();
    setter.call(el, String(wert));
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  };
  // Les textes : [0] Bezeichnung, [1] Betrag (un `inputMode=decimal` sans
  // `type`, donc un input texte pour le DOM). La date a son propre type.
  const texte = [...f.querySelectorAll("input")].filter((i) => !i.type || i.type === "text");
  const datum = f.querySelector("input[type=date]");
  // Les listes : [0] Kategorie, [1] Kostenart, [2] Baustelle, [3] Verteilung,
  // [4] Rhythmus — l ordre du JSX quand la Kostenart est « Fester Betrag ».
  const listen = [...f.querySelectorAll("select")];
  const getan = {};
  if (d.bezeichnung != null) getan.bezeichnung = setzen(texte[0], d.bezeichnung);
  if (d.betrag != null) getan.betrag = setzen(texte[1], d.betrag);
  if (d.datum != null) getan.datum = setzen(datum, d.datum);
  if (d.baustelle != null) getan.baustelle = setzen(listen[2], d.baustelle, true);
  if (d.verteilung != null) getan.verteilung = setzen(listen[3], d.verteilung, true);
  const fehlt = Object.entries(getan).filter(([, v]) => !v).map(([k]) => k);
  return { ok: !fehlt.length, getan, fehlt,
    felder: { texte: texte.length, datum: !!datum, listen: listen.length } };
}, d);

const formularSpeichern = (page) => page.evaluate(() => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const f = document.querySelector(".st-form");
  if (!f) return { ok: false, grund: "le formulaire n est plus rendu" };
  const b = f.querySelector("button.btn.ok");
  if (!b) return { ok: false, grund: "le bouton « Speichern » est absent du formulaire : domaine « kosten » refuse a ce profil",
    hinweis: nu((f.querySelector(".hint") || {}).innerText) || null };
  if (b.disabled) return { ok: false, grund: "le bouton « Speichern » est ferme" };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, label: nu(b.innerText) };
});

/** Trouve la position `bezeichnung` dans 📋 EIGENE KOSTEN, ou la fabrique.
 *  Idempotente (REZEPTE §7.17) : un rejeu ne repose pas ce qui est deja la. */
async function positionSichern(page, o, g, bezeichnung) {
  const auf = await zumSchirm(page, o, SCHIRM.kosten);
  if (!auf.ok) return { ok: false, grund: auf.grund };
  const da = await karteVon(page, SEK.eigene, bezeichnung);
  if (!da.sektion) return { ok: false, grund: "la section 📋 EIGENE KOSTEN n est pas rendue sur l ecran Kostenmodell" };
  if (da.karte) return { ok: true, schon: true, karte: da.karte };

  const kat = await formularKategorie(page, "verwaltung");
  if (!kat.ok) return { ok: false, grund: kat.grund };
  await warten(500);
  const gefuellt = await formularFuellen(page, {
    bezeichnung, betrag: String(POS_BETRAG), datum: tagVon(g),
    baustelle: BS_VORSCHLAG, verteilung: "direkt",
  });
  if (!gefuellt.ok) {
    return { ok: false, grund: `le formulaire des Eigene Kosten ne prend pas ses champs (${gefuellt.fehlt.join(", ")})`, lu: gefuellt };
  }
  const klick = await formularSpeichern(page);
  if (!klick.ok) return { ok: false, art: "BLOCKED", grund: klick.grund };
  const kam = await warteBis(() => karteVon(page, SEK.eigene, bezeichnung), (x) => !!x.karte, { sekunden: 45 });
  if (!kam.ok) {
    const toasts = await toastsHolen(page).catch(() => []);
    return { ok: false, grund: `la position « ${bezeichnung} » n est pas relue dans 📋 EIGENE KOSTEN 45 s apres « Speichern »`, toasts };
  }
  return { ok: true, schon: false, karte: kam.letzte.karte, gewartet_s: kam.gewartet_s };
}

/** Retire une position fabriquee (elle part a la corbeille, avec motif). */
async function positionEntfernen(page, o, bezeichnung) {
  const auf = await zumSchirm(page, o, SCHIRM.kosten);
  if (!auf.ok) return { ok: false, grund: auf.grund };
  const da = await karteVon(page, SEK.eigene, bezeichnung);
  if (!da.sektion) return { ok: false, grund: "la section 📋 EIGENE KOSTEN n est pas rendue" };
  if (!da.karte) return { ok: true, schon_weg: true };
  const klick = await page.evaluate((teil) => {
    const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const s = [...document.querySelectorAll("section.sec")]
      .find((x) => nu((x.querySelector(".sec-n") || {}).innerText) === "📋");
    const k = s && [...s.querySelectorAll(".kf-liste .kf-item")].find((x) => nu((x.querySelector(".kf-item-t") || {}).innerText).includes(teil));
    const b = k && k.querySelector(".st-actions button.btn.ghost");
    if (!b) return { ok: false, grund: `le bouton « Löschen » est absent de la carte « ${teil} »` };
    b.scrollIntoView({ block: "center", behavior: "instant" });
    b.click();
    return { ok: true };
  }, bezeichnung);
  if (!klick.ok) return klick;
  const boite = await frageAbwarten(page);
  if (!boite.ok) return { ok: false, grund: "la boite de suppression ne s est pas ouverte" };
  const ja = await frageBestaetigen(page, GRUND("Aufräumen der Prüfposition"));
  if (!ja.ok) { await frageAbbrechen(page); return { ok: false, grund: ja.grund }; }
  const weg = await warteBis(() => karteVon(page, SEK.eigene, bezeichnung), (x) => !x.karte, { sekunden: 45 });
  return { ok: weg.ok, grund: weg.ok ? undefined : `la position « ${bezeichnung} » est encore dans 📋 EIGENE KOSTEN 45 s apres « Löschen »` };
}

// ------------------------------------------------------------
//  LE TABLEAU DES RECHNUNGEN (RechnungZeitraumVorschlag)
// ------------------------------------------------------------
/** Deplie le panneau 🗓 (il est REPLIE pour l homme : `offen` vaut false au
 *  montage, l.676). Le bouton de l en-tete est le seul `button` du `.sec-h`. */
const rechnungPanelOeffnen = (page) => page.evaluate(() => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => nu((x.querySelector(".sec-n") || {}).innerText) === "🗓");
  if (!s) return { ok: false, grund: "la section 🗓 RECHNUNGEN — LEISTUNGSZEITRAUM n est pas rendue : aucune Rechnung au registre, ou setFin absent" };
  if (s.querySelector(".sec-b")) return { ok: true, schon: true };
  const b = s.querySelector(".sec-h button");
  if (!b) return { ok: false, grund: "aucun bouton « anzeigen ▾ » dans l en-tete de la section 🗓" };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, label: nu(b.innerText) };
});

/** Les lignes du tableau. Les deux champs de date sont des `input[type=date]`
 *  couverts par `DatumFeld` : leur `value` est l ISO, sans equivoque de
 *  format. La pastille de statut est un `.wchip` dont la CLASSE tranche :
 *  green = « ✓ übernommen », amber = « geändert », slate = « Vorschlag
 *  (auto) ». Les deux boutons se distinguent par leur classe : `.btn.ok.sm`
 *  confirme, `.btn.ghost.sm` defait. */
const rechnungZeilen = (page) => page.evaluate(() => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => nu((x.querySelector(".sec-n") || {}).innerText) === "🗓");
  if (!s) return null;
  if (!s.querySelector(".sec-b")) return { offen: false, zeilen: [] };
  const trs = [...s.querySelectorAll("table.tbl tbody tr")];
  return {
    offen: true,
    kopfChips: [...s.querySelectorAll(".sec-h .wchip")].map((c) => nu(c.innerText)),
    zeilen: trs.map((tr, i) => {
      const td = [...tr.querySelectorAll("td")];
      const daten = [...tr.querySelectorAll("input[type=date]")];
      const chip = tr.querySelector(".wchip");
      return {
        i,
        nr: nu(td[0] && td[0].innerText),
        kunde: nu(td[1] && td[1].innerText),
        anr: nu(td[2] && td[2].innerText),
        betrag: nu(td[3] && td[3].innerText),
        von: daten[0] ? daten[0].value : null,
        bis: daten[1] ? daten[1].value : null,
        datenAus: daten.map((d) => !!d.disabled),
        status: nu(chip && chip.innerText),
        statusKlassen: chip ? String(chip.className) : "",
        knoepfe: [...tr.querySelectorAll("td button")].map((b) => ({ text: nu(b.innerText), klassen: String(b.className) })),
        hinweis: nu((tr.querySelector(".fns") || {}).innerText) || null,
      };
    }),
  };
});

/** Pose une date (0 = von, 1 = bis) sur la ligne n° `i`.
 *  ATTENTION, ET C EST UN CONSTAT, PAS UN CONTOURNEMENT : ce geste ecrit
 *  DEJA dans `state:finanzen` (`setZ` appelle `setFin`, l.687) sans passer
 *  par la porte. Voir la note de defaut en fin de fichier. */
const rechnungDatum = (page, i, welche, iso) => page.evaluate(({ i, welche, iso }) => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => nu((x.querySelector(".sec-n") || {}).innerText) === "🗓");
  const tr = s && [...s.querySelectorAll("table.tbl tbody tr")][i];
  if (!tr) return { ok: false, grund: `la ligne n° ${i} du tableau des Rechnungen n existe plus` };
  const el = [...tr.querySelectorAll("input[type=date]")][welche];
  if (!el) return { ok: false, grund: `le champ de date n° ${welche} est absent de la ligne` };
  if (el.disabled) return { ok: false, grund: "le champ de date est ferme : domaine « kosten » refuse a ce profil" };
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
  el.scrollIntoView({ block: "center", behavior: "instant" });
  el.focus();
  setter.call(el, iso);
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true, gelesen: el.value };
}, { i, welche, iso });

/** Clique le bouton `art` (« ok » = confirmer, « ghost » = defaire) de la
 *  ligne n° `i`. */
const rechnungKnopf = (page, i, art) => page.evaluate(({ i, art }) => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => nu((x.querySelector(".sec-n") || {}).innerText) === "🗓");
  const tr = s && [...s.querySelectorAll("table.tbl tbody tr")][i];
  if (!tr) return { ok: false, grund: `la ligne n° ${i} du tableau des Rechnungen n existe plus` };
  const b = tr.querySelector(`button.btn.${art}.sm`);
  if (!b) {
    return { ok: false, grund: `le bouton « ${art} » est absent de la ligne n° ${i}`,
      vorhanden: [...tr.querySelectorAll("button")].map((x) => ({ text: nu(x.innerText), klassen: String(x.className) })),
      hinweis: nu((tr.querySelector(".fns") || {}).innerText) || null };
  }
  if (b.disabled) return { ok: false, grund: `le bouton « ${art} » de la ligne n° ${i} est ferme` };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, label: nu(b.innerText) };
}, { i, art });

/** La ligne `nr`, relue. */
async function rechnungZeile(page, nr) {
  const t = await rechnungZeilen(page);
  if (!t || !t.offen) return { tabelle: t, zeile: null };
  return { tabelle: t, zeile: t.zeilen.find((z) => z.nr === nr) || null };
}

/** Le mot que la porte rend quand le mois est clos (repository.js l.131). */
const istMonatssperre = (txt) => /abgeschlossen/i.test(String(txt || ""));

/** RETIRE DU MONDE L ENTREE QUE CE LOT A POSEE sur la facture `nr`.
 *  La frappe d une date ecrit `state:finanzen` sans porte (`setZ` appelle
 *  `setFin`, StatistikBereich.jsx l.687) et `buildGeld` (lib/geld.js l.216) ne
 *  regarde que `von`/`bis` : l Erlös a deja change de chantiers. Seul
 *  « ↩ zurücksetzen » SUPPRIME la cle et rend a la facture son Vorschlag
 *  automatique — reposer des dates n y suffirait pas.
 *  Idempotent : une ligne deja revenue au Vorschlag (pastille « slate », aucun
 *  bouton ↩) est rendue telle quelle. Ce geste ne s applique qu a une facture
 *  qui etait VIERGE quand le lot l a prise : la recette ne defait jamais la
 *  periode d un humain. */
async function zeitraumEntfernen(page, o, nr) {
  const auf = await zumSchirm(page, o, SCHIRM.rentab);
  if (!auf.ok) return { ok: false, grund: `ecran Rentabilität hors d atteinte pour le nettoyage : ${auf.grund}` };
  const panel = await rechnungPanelOeffnen(page);
  if (!panel.ok) return { ok: false, grund: `panneau 🗓 hors d atteinte pour le nettoyage : ${panel.grund}` };
  await warten(800);
  const r = await rechnungZeile(page, nr);
  if (!r.zeile) return { ok: false, grund: `la ligne ${nr} est introuvable : la periode posee par la recette n a pas pu etre retiree` };
  const hatGhost = r.zeile.knoepfe.some((b) => /\bghost\b/.test(b.klassen));
  if (/slate/.test(r.zeile.statusKlassen) && !hatGhost) return { ok: true, schon_weg: true };
  const klick = await rechnungKnopf(page, r.zeile.i, "ghost");
  if (!klick.ok) return { ok: false, grund: `le bouton ↩ de la ligne ${nr} est hors d atteinte : ${klick.grund}` };
  const boite = await frageAbwarten(page);
  if (!boite.ok) return { ok: false, grund: `la boite de « zurücksetzen » ne s est pas ouverte sur la ligne ${nr} pendant le nettoyage` };
  const ja = await frageBestaetigen(page, GRUND("Prüfzeitraum wieder entfernen"));
  if (!ja.ok) { await frageAbbrechen(page); return { ok: false, grund: ja.grund }; }
  const weg = await warteBis(() => rechnungZeile(page, nr),
    (x) => !!x.zeile && /slate/.test(x.zeile.statusKlassen), { sekunden: 60, pas: 1000 });
  if (!weg.ok) {
    const ts = await toastsHolen(page).catch(() => []);
    return { ok: false,
      grund: `la ligne ${nr} porte toujours « ${weg.letzte && weg.letzte.zeile ? weg.letzte.zeile.status : "ligne absente"} »`
        + ` 60 s apres le nettoyage : la periode posee par la recette reste sur une facture du monde`
        + (ts.length ? ` ; l ecran dit : « ${ts.map((t) => t.text).join(" | ")} »` : "") };
  }
  return { ok: true };
}

// ------------------------------------------------------------
//  LA BARRE DE PERIODE ET LE TABLEAU DE RENTABILITE
// ------------------------------------------------------------
/** L etat du PeriodSwitch : les quatre boutons, celui qui porte `on`, le
 *  titre de la periode, et la valeur du tri. */
const periodeLesen = (page) => page.evaluate(() => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const p = document.querySelector(".st-period");
  if (!p) return null;
  const knoepfe = [...p.querySelectorAll(".seg button")].map((b, i) => ({ i, text: nu(b.innerText), on: b.classList.contains("on") }));
  const sort = document.querySelector(".st-sortl select");
  let gemerkt = null;
  try { gemerkt = window.sessionStorage.getItem("statistik:periode"); } catch { gemerkt = "__unlesbar__"; }
  return {
    knoepfe,
    aktiv: (knoepfe.find((b) => b.on) || {}).text || null,
    aktivIndex: knoepfe.findIndex((b) => b.on),
    titel: nu((p.querySelector(".st-nav b.tnum") || {}).innerText),
    heuteKnopf: !!p.querySelector(".st-heute"),
    sortierung: sort ? sort.value : null,
    sortOptionen: sort ? [...sort.options].map((x) => x.value) : [],
    gemerkt,
  };
});

/** Clique le n° `i` des quatre boutons Tag/Woche/Monat/Jahr. */
const periodeKlick = (page, i) => page.evaluate((i) => {
  const p = document.querySelector(".st-period");
  if (!p) return { ok: false, grund: "la barre de periode (.st-period) n est pas rendue sur cet ecran" };
  const b = [...p.querySelectorAll(".seg button")][i];
  if (!b) return { ok: false, grund: `le bouton de periode n° ${i} est absent (la barre en porte ${p.querySelectorAll(".seg button").length})` };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, label: (b.innerText || "").trim() };
}, i);

/** Clique une des trois navigations : « zurueck » (‹), « vor » (›), « heute ». */
const periodeNavi = (page, was) => page.evaluate((was) => {
  const p = document.querySelector(".st-period");
  if (!p) return { ok: false, grund: "la barre de periode (.st-period) n est pas rendue" };
  const nav = p.querySelector(".st-nav");
  if (!nav) return { ok: false, grund: "la navigation de periode (.st-nav) est absente" };
  const alle = [...nav.querySelectorAll("button")];
  const heute = nav.querySelector(".st-heute");
  const b = was === "heute" ? heute : alle.filter((x) => x !== heute)[was === "zurueck" ? 0 : 1];
  if (!b) return { ok: false, grund: `le bouton de navigation « ${was} » est absent` };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, label: (b.innerText || "").trim() };
}, was);

/** Pose le tri (`gewinn`, `erloes`, `kosten`, `marge`, `name`). */
const sortierungSetzen = (page, wert) => page.evaluate((wert) => {
  const sel = document.querySelector(".st-sortl select");
  if (!sel) return { ok: false, grund: "le selecteur « Sortierung » n est pas rendu" };
  if (![...sel.options].some((x) => x.value === wert)) {
    return { ok: false, grund: `le tri « ${wert} » n est pas propose (${[...sel.options].map((x) => x.value).join(", ")})` };
  }
  const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
  setter.call(sel, wert);
  sel.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true };
}, wert);

/** Le tableau 📈 : une ligne par Baustelle, colonnes lues par `data-lbl`
 *  quand il existe (la feuille replie chaque ligne en carte sous 620 px et
 *  garde l etiquette), sinon par position. */
const rentabTabelle = (page) => page.evaluate(() => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const t = document.querySelector("table.tbl.st-rent");
  if (!t) return null;
  const zeilen = [...t.querySelectorAll("tbody tr")].map((tr) => {
    const td = [...tr.querySelectorAll("td")];
    return {
      baustelle: nu(td[0] && td[0].innerText),
      kunde: nu(td[1] && td[1].innerText),
      erloes: nu(td[2] && td[2].innerText),
      lohn: nu(td[3] && td[3].innerText),
      kosten: nu(td[8] && td[8].innerText),
      gewinn: nu(td[9] && td[9].innerText),
      marge: nu(td[10] && td[10].innerText),
      negativ: tr.classList.contains("st-neg"),
    };
  });
  const foot = [...t.querySelectorAll("tfoot td")].map((x) => nu(x.innerText));
  return { zeilen, summe: foot };
});

/** Les cinq boutons d export de l en-tete 📈, dans l ordre du JSX
 *  (l.1046-1055) : PDF, Excel, CSV, DATEV Buchungen, DATEV Lohn. */
const exportKnoepfe = (page) => page.evaluate(() => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => nu((x.querySelector(".sec-n") || {}).innerText) === "📈");
  if (!s) return null;
  const akt = s.querySelector(".sec-h .sec-act");
  if (!akt) return [];
  return [...akt.querySelectorAll("button.btn")].map((b, i) => ({ i, text: nu(b.innerText), titel: b.title || "", aus: !!b.disabled }));
});

const exportKlick = (page, i) => page.evaluate((i) => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => nu((x.querySelector(".sec-n") || {}).innerText) === "📈");
  const akt = s && s.querySelector(".sec-h .sec-act");
  const b = akt && [...akt.querySelectorAll("button.btn")][i];
  if (!b) return { ok: false, grund: `le bouton d export n° ${i} est absent de l en-tete 📈` };
  if (b.disabled) return { ok: false, grund: `le bouton d export n° ${i} est ferme` };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, label: nu(b.innerText) };
}, i);

// ============================================================
//  LES DIX GESTES
// ============================================================
export const GESTE = {

  // ----------------------------------------------------------
  //  S150 · Kosten-Inventar › Wirkung einer Kategorie ändern.
  //  Fiche : le `<select>` d une ligne du 🧮 KOSTEN-INVENTAR, la question
  //  `frage()` qui nomme la categorie, l ancienne et la nouvelle regle, le
  //  nombre de positions et le montant deplace, puis la porte
  //  `kostenmodellSetzen`. Un refus de la boite REMET la liste sur son mot
  //  d avant (KostenInventar.jsx l.85) : le select ne prouve donc rien tant
  //  que la question n a pas ete tranchee.
  //
  //  CE QUE LA RECETTE CHOISIT, ET POURQUOI. Elle ne touche qu une categorie
  //  DEJA AU STANDARD (`standardKnopf` absent) : sans cette precaution, elle
  //  effacerait un reglage pose par un humain, et son jumeau « ↺ Standard »
  //  ne saurait pas le rendre. Parmi celles-la, la MOINS chere : le geste
  //  deplace de vrais euros entre les Baustellen le temps que la paire de
  //  fonctions se joue.
  //
  //  CE QU ELLE LAISSE DERRIERE ELLE, ET IL FAUT LE DIRE. Cette ancre NE
  //  RANGE PAS elle-meme : son effet doit rester lisible, et c est sa jumelle
  //  « ↺ Standard » qui le defait. Jouee seule, elle laisse donc une categorie
  //  hors standard — une categorie qui etait au standard avant elle, jamais le
  //  reglage de quelqu un d autre. La ligne est inscrite dans `LOT.kostenmodell`
  //  pour que sa jumelle sache exactement laquelle lui appartient.
  //
  //  CE QU ELLE RELIT — trois faits, pas un :
  //   1. le `<select>` porte la nouvelle Wirkung ;
  //   2. le bouton « ↺ Standard » APPARAIT sur la ligne : il n existe que si
  //      la categorie n est plus au standard, c est le temoin le plus sur ;
  //   3. la pastille d en-tete « n angepasst » a monte d un cran.
  //  Puis la page est RECHARGEE et les trois faits relus : c est le seul
  //  temoin que le serveur a garde le reglage.
  // ----------------------------------------------------------
  "statistiker-kostenmodell-aendern": async (page, o, g) => {
    await anfangLot(page);
    const auf = await zumSchirm(page, o, SCHIRM.zuordnung);
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };

    const vorher = await inventarLesen(page);
    if (!vorher) {
      return { statut: "BLOCKED",
        grund: "le tableau du 🧮 KOSTEN-INVENTAR (.ki-tabelle) n est pas rendu sur l ecran Kosten-Zuordnung" };
    }
    const kopfVorher = await sektionLesen(page, SEK.inventar);
    const offen = vorher.filter((z) => z.wahl && !z.wahlAus && !z.standardKnopf);
    if (!offen.length) {
      const zu = vorher.filter((z) => z.wahlAus);
      return { statut: "BLOCKED",
        lu: { zeilen: vorher.length, gesperrt: zu.length, inventar: vorher },
        grund: zu.length === vorher.length
          ? "tous les selecteurs de Wirkung sont fermes : le domaine « kosten » est refuse a ce profil (matrice des Schreibrechte)"
          : "aucune categorie n est au standard : changer l une d elles effacerait un reglage pose par un humain, et « ↺ Standard » ne saurait pas le rendre" };
    }
    // La moins chere d abord : on deplace le moins d euros possible.
    const ziel = offen.slice().sort((a, b) => (zahl(a.betrag) || 0) - (zahl(b.betrag) || 0))[0];
    const neueWirkung = andereWirkung(ziel);
    if (!neueWirkung) {
      return { statut: "BLOCKED", lu: { ziel },
        grund: `la ligne « ${ziel.kategorie} » ne propose aucune Wirkung differente de « ${ziel.wahl} »` };
    }

    const gewaehlt = await wirkungWaehlen(page, ziel.i, neueWirkung);
    if (!gewaehlt.ok) return { statut: "BLOCKED", lu: { ziel }, grund: gewaehlt.grund };

    const boite = await frageAbwarten(page);
    if (!boite.ok) {
      return { statut: "FAIL", lu: { ziel, neueWirkung },
        grund: "le changement de Wirkung n a ouvert AUCUNE boite de confirmation : ce selecteur deplace des milliers d euros sur un `onChange` (KostenInventar.jsx l.71-85)" };
    }
    const ja = await frageBestaetigen(page);
    if (!ja.ok) { await frageAbbrechen(page); return { statut: "FAIL", lu: { ziel, neueWirkung, frage: boite.letzte }, grund: ja.grund }; }

    const posiert = await warteBis(
      async () => {
        const inv = await inventarLesen(page);
        return { zeile: inv ? inv[ziel.i] : null, kopf: await sektionLesen(page, SEK.inventar) };
      },
      (x) => !!x.zeile && x.zeile.wahl === neueWirkung && x.zeile.standardKnopf,
      { sekunden: 45 });
    const toasts = await toastsHolen(page).catch(() => []);
    if (!posiert.ok) {
      return { statut: "FAIL",
        lu: { ziel, neueWirkung, nachher: posiert.letzte, frage: boite.letzte, toasts },
        grund: `la ligne « ${ziel.kategorie} » ne porte pas la Wirkung « ${neueWirkung} » 45 s apres la confirmation`
          + (toasts.length ? ` ; l ecran dit : « ${toasts.map((t) => t.text).join(" | ")} »` : "") };
    }

    // LE SERVEUR A-T-IL GARDE ? Seul le rechargement le dit.
    const neu = await neuLaden(page);
    if (!neu.ok) return { statut: "FAIL", lu: { ziel, neueWirkung, nachSofort: posiert.letzte.zeile }, grund: neu.grund };
    const auf2 = await zumSchirm(page, o, SCHIRM.zuordnung);
    if (!auf2.ok) return { statut: "FAIL", lu: { ziel, neueWirkung }, grund: auf2.grund };
    const nachLaden = await warteBis(async () => {
      const inv = await inventarLesen(page);
      return inv ? inv[ziel.i] : null;
    }, (z) => !!z && z.wahl === neueWirkung && z.standardKnopf, { sekunden: 30 });
    if (!nachLaden.ok) {
      return { statut: "FAIL",
        lu: { ziel, neueWirkung, nachSofort: posiert.letzte.zeile, nachLaden: nachLaden.letzte, schreibungen: neu.schreibungen },
        grund: `la Wirkung « ${neueWirkung} » a ete relue a l ecran puis a disparu au rechargement : l ecriture n a pas ete gardee` };
    }
    const kopfNachher = await sektionLesen(page, SEK.inventar);

    // L ETAT DU LOT : cette ligne, et elle seule, appartient desormais a la
    // recette. Sa jumelle « ↺ Standard » n a le droit de defaire que celle-la.
    LOT.kostenmodell = { i: ziel.i, kategorie: ziel.kategorie,
      vorherWirkung: ziel.wahl, neueWirkung };

    return { statut: "PASS", lu: {
      kategorie: ziel.kategorie,
      zeile: ziel.i,
      vorherWirkung: ziel.wahl,
      neueWirkung,
      bleibtStehen: "le reglage reste en place : c est « ↺ Standard » (ancre jumelle) qui le defait, et cette ligne est inscrite dans l etat du lot",
      frage: boite.letzte,
      nachSofort: posiert.letzte.zeile,
      nachRechargement: nachLaden.letzte,
      standardKnopfErschienen: !ziel.standardKnopf && !!nachLaden.letzte.standardKnopf,
      kopfChipsVorher: kopfVorher ? kopfVorher.chips.map((c) => c.text) : null,
      kopfChipsNachher: kopfNachher ? kopfNachher.chips.map((c) => c.text) : null,
      toasts, schreibungen: neu.schreibungen, gewartet_s: posiert.gewartet_s,
    } };
  },

  // ----------------------------------------------------------
  //  S150 · Kosten-Inventar › Auf Standard zurücksetzen.
  //  Fiche : le bouton « ↺ Standard » n apparait que si la categorie n est
  //  PAS deja au standard ; la question nomme la regle actuelle et celle du
  //  standard ; la porte `kostenmodellZuruecksetzen` SUPPRIME la cle au lieu
  //  de recopier une valeur (le jour ou la maison change son standard, la
  //  categorie suit).
  //
  //  ELLE NE DEFAIT QUE LE REGLAGE DU LOT, ET C EST TOUT L ENJEU. « Prendre
  //  la premiere ligne qui porte le bouton » serait un geste destructeur :
  //  `kostenInventar` trie par montant DECROISSANT (logic.js l.327), donc la
  //  premiere ligne hors standard est la categorie NON STANDARD LA PLUS CHERE
  //  du monde — et la porte SUPPRIME la cle au lieu de recopier une valeur, si
  //  bien que le reglage d un humain ainsi pris ne se retrouve nulle part.
  //  L ancre prend donc, dans l ordre :
  //   1. la ligne inscrite dans `LOT.kostenmodell` par sa jumelle, si elle
  //      porte encore le bouton ;
  //   2. sinon, elle FABRIQUE sa precondition (`standardVorbereiten`) sur la
  //      categorie la MOINS chere DEJA AU STANDARD, et defait ce qu elle vient
  //      de poser ;
  //   3. sinon BLOCKED, en nommant ce qui manque. Jamais un reglage emprunte.
  //  Elle relit TROIS faits : le bouton DISPARAIT (il n existe que hors
  //  standard), le `<select>` porte la valeur du standard de la maison, et le
  //  tout survit au rechargement.
  // ----------------------------------------------------------
  "statistiker-kostenmodell-standard": async (page, o, g) => {
    await anfangLot(page);
    const auf = await zumSchirm(page, o, SCHIRM.zuordnung);
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };

    const vorher = await inventarLesen(page);
    if (!vorher) return { statut: "BLOCKED", grund: "le tableau du 🧮 KOSTEN-INVENTAR (.ki-tabelle) n est pas rendu" };
    const kopfVorher = await sektionLesen(page, SEK.inventar);

    // 1. LA LIGNE DU LOT, et elle seule.
    let ziel = null;
    const vorbereitet = { noetig: false, ok: null, grund: null, kategorie: null };
    const gemerkt = LOT.kostenmodell;
    if (gemerkt) {
      const z = vorher.find((x) => x.kategorie === gemerkt.kategorie);
      if (z && z.standardKnopf) ziel = z;
    }
    // 2. A DEFAUT, LA RECETTE FABRIQUE SA PROPRE PRECONDITION.
    if (!ziel) {
      vorbereitet.noetig = true;
      const v = await standardVorbereiten(page, vorher);
      if (!v.ok) {
        vorbereitet.grund = v.grund;
        return { statut: "BLOCKED", lu: { inventar: vorher, vorbereitet, lotZeile: gemerkt || null },
          grund: "aucun reglage de CE LOT a ramener au standard, et la precondition ne se fabrique pas : "
            + v.grund
            + " — la recette ne ramene JAMAIS au standard un reglage qu elle n a pas pose : la porte"
            + " `kostenmodellZuruecksetzen` (repository.js l.192-205) SUPPRIME la cle, et la valeur d un humain"
            + " ne se retrouverait nulle part" };
      }
      vorbereitet.ok = true;
      vorbereitet.kategorie = v.kategorie;
      vorbereitet.neueWirkung = v.neueWirkung;
      vorbereitet.vorherWirkung = v.vorherWirkung;
      ziel = v.zeile;
      LOT.kostenmodell = { i: v.i, kategorie: v.kategorie, vorherWirkung: v.vorherWirkung, neueWirkung: v.neueWirkung };
    }

    const klick = await standardKlicken(page, ziel.i);
    if (!klick.ok) return { statut: "BLOCKED", lu: { ziel }, grund: klick.grund };
    const boite = await frageAbwarten(page);
    if (!boite.ok) {
      return { statut: "FAIL", lu: { ziel },
        grund: "« ↺ Standard » n a ouvert aucune boite de confirmation : le retour au standard deplace les memes euros que le reglage, dans l autre sens (KostenInventar.jsx l.113-123)" };
    }
    const ja = await frageBestaetigen(page);
    if (!ja.ok) { await frageAbbrechen(page); return { statut: "FAIL", lu: { ziel, frage: boite.letzte }, grund: ja.grund }; }

    const posiert = await warteBis(async () => {
      const inv = await inventarLesen(page);
      return inv ? inv[ziel.i] : null;
    }, (z) => !!z && !z.standardKnopf, { sekunden: 45 });
    const toasts = await toastsHolen(page).catch(() => []);
    if (!posiert.ok) {
      return { statut: "FAIL", lu: { ziel, nachher: posiert.letzte, frage: boite.letzte, toasts },
        grund: `la ligne « ${ziel.kategorie} » porte toujours « ↺ Standard » 45 s apres la confirmation : le reglage n a pas ete efface`
          + (toasts.length ? ` ; l ecran dit : « ${toasts.map((t) => t.text).join(" | ")} »` : "") };
    }

    const neu = await neuLaden(page);
    if (!neu.ok) return { statut: "FAIL", lu: { ziel, nachSofort: posiert.letzte }, grund: neu.grund };
    const auf2 = await zumSchirm(page, o, SCHIRM.zuordnung);
    if (!auf2.ok) return { statut: "FAIL", lu: { ziel }, grund: auf2.grund };
    const nachLaden = await warteBis(async () => {
      const inv = await inventarLesen(page);
      return inv ? inv[ziel.i] : null;
    }, (z) => !!z && !z.standardKnopf, { sekunden: 30 });
    if (!nachLaden.ok) {
      return { statut: "FAIL", lu: { ziel, nachSofort: posiert.letzte, nachLaden: nachLaden.letzte, schreibungen: neu.schreibungen },
        grund: "le retour au standard a ete relu a l ecran puis le bouton « ↺ Standard » est revenu au rechargement : l effacement n a pas ete garde" };
    }
    const kopfNachher = await sektionLesen(page, SEK.inventar);
    // Le reglage du lot est consomme : plus rien ne lui appartient ici.
    LOT.kostenmodell = null;

    return { statut: "PASS", lu: {
      kategorie: ziel.kategorie,
      zeile: ziel.i,
      herkunftDerZeile: vorbereitet.noetig
        ? "precondition fabriquee par cette ancre (categorie la moins chere deja au standard)"
        : "reglage pose par l ancre jumelle statistiker-kostenmodell-aendern",
      vorbereitet,
      vorherWirkung: ziel.wahl,
      standardWirkung: nachLaden.letzte.wahl,
      frage: boite.letzte,
      standardKnopfVerschwunden: !!ziel.standardKnopf && !nachLaden.letzte.standardKnopf,
      nachSofort: posiert.letzte,
      nachRechargement: nachLaden.letzte,
      kopfChipsVorher: kopfVorher ? kopfVorher.chips.map((c) => c.text) : null,
      kopfChipsNachher: kopfNachher ? kopfNachher.chips.map((c) => c.text) : null,
      toasts, schreibungen: neu.schreibungen, gewartet_s: posiert.gewartet_s,
    } };
  },

  // ----------------------------------------------------------
  //  S151 · Kosten-Zuordnung › un Vorschlag : annehmen / manuell / ablehnen.
  //  Fiche : la carte `ZuordnungItem` d un Vorschlag ouvert offre trois
  //  gestes ; ils passent par la commande §14.1 `kostenZuordnen`, puis par la
  //  porte `zuordnungSetzen`. La ligne bascule de « Vorschlag offen » (grau)
  //  a « bestätigt » (vert) / « manuell zugeordnet » (bleu) / « abgelehnt
  //  (pauschal) » (orange).
  //
  //  LES TROIS SE JOUENT SUR LA MEME CARTE, dans l ordre ou la vie les pose :
  //  on confirme, puis on corrige a la main vers une autre Baustelle, puis on
  //  refuse vers la Pauschal-Umlage — et on repose enfin la carte en
  //  « Vorschlag offen », pour que les deux ancres de masse qui suivent
  //  aient de quoi travailler. Chaque bascule est relue DANS SA PASTILLE
  //  (`.kf-chip` et sa classe), jamais dans le libelle d un bouton qui
  //  PROPOSE l action : chercher « abgelehnt » dans la ligne attraperait le
  //  bouton « Ablehnen → pauschal », pas le statut.
  //
  //  LA CARTE EST FABRIQUEE, PAS EMPRUNTEE : une position de 1,00 € creee a
  //  l ecran par la vue « Kostenmodell ». Decider trois fois de suite d un
  //  vrai cout de la campagne deplacerait son argent trois fois.
  // ----------------------------------------------------------
  "statistiker-vorschlag-entscheiden": async (page, o, g) => {
    await anfangLot(page);
    const pos = await positionSichern(page, o, g, POS_EINZELN);
    if (!pos.ok) return { statut: pos.art || "FAIL", lu: pos.lu || null, grund: pos.grund };

    const auf = await zumSchirm(page, o, SCHIRM.zuordnung);
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };

    // La carte peut etre dans l une ou l autre section selon l etat laisse
    // par un lauf precedent : on la cherche dans les deux.
    const wo = async () => {
      const off = await karteVon(page, SEK.vorschlaege, POS_EINZELN);
      if (off.karte) return { sigel: SEK.vorschlaege, karte: off.karte, sektionen: true };
      const erl = await karteVon(page, SEK.erledigt, POS_EINZELN);
      if (erl.karte) return { sigel: SEK.erledigt, karte: erl.karte, sektionen: erl.sektion };
      return { sigel: null, karte: null, sektionen: off.sektion || erl.sektion };
    };
    const start = await warteBis(wo, (x) => !!x.karte, { sekunden: 45 });
    if (!start.ok) {
      return { statut: "FAIL", lu: { position: pos.karte, gesucht: POS_EINZELN },
        grund: `la position « ${POS_EINZELN} » a ete enregistree mais n apparait dans aucune des deux sections de la Kosten-Zuordnung 45 s plus tard` };
    }
    const anfangsStatus = statusVonChip(start.letzte.karte.chipKlassen);

    const schritte = [];
    /** Joue un geste et RELIT la pastille (jamais le bouton). */
    const spiele = async (art, erwartet, extra = null) => {
      const platz = await wo();
      if (!platz.karte) return { ok: false, grund: `la carte « ${POS_EINZELN} » a disparu avant le geste « ${art} »` };
      const selektor = KARTE_GESTE[art];
      const klick = await karteGeste(page, platz.sigel, POS_EINZELN, selektor, { manuellModus: false });
      if (!klick.ok) return { ok: false, grund: klick.grund, vorhanden: klick.vorhanden, hinweis: klick.hinweis };
      if (art === "manuell") {
        await warten(500);
        const bs = await manuellBaustelle(page, platz.sigel, POS_EINZELN, extra);
        if (!bs.ok) return { ok: false, grund: bs.grund, angeboten: bs.angeboten };
        const zu = await karteGeste(page, platz.sigel, POS_EINZELN, "button.btn.ok", { manuellModus: true });
        if (!zu.ok) return { ok: false, grund: zu.grund };
      }
      const gelesen = await warteBis(wo, (x) => !!x.karte && statusVonChip(x.karte.chipKlassen) === erwartet, { sekunden: 45 });
      const toasts = await toastsHolen(page).catch(() => []);
      if (!gelesen.ok) {
        return { ok: false, toasts,
          grund: `la pastille de « ${POS_EINZELN} » dit « ${gelesen.letzte.karte ? gelesen.letzte.karte.chip : "carte absente"} »`
            + ` (classes « ${gelesen.letzte.karte ? gelesen.letzte.karte.chipKlassen : "—"} ») au lieu de « ${erwartet} », 45 s apres le geste « ${art} »`
            + (toasts.length ? ` ; l ecran dit : « ${toasts.map((t) => t.text).join(" | ")} »` : "") };
      }
      return { ok: true, art, erwartet, toasts, gewartet_s: gelesen.gewartet_s,
        karte: { titel: gelesen.letzte.karte.titel, chip: gelesen.letzte.karte.chip,
          chipKlassen: gelesen.letzte.karte.chipKlassen, zielzeile: gelesen.letzte.karte.zielzeile,
          betrag: gelesen.letzte.karte.betrag, sektion: gelesen.letzte.sigel } };
    };

    // 1. ANNEHMEN. La carte doit d abord etre ouverte : si un lauf precedent
    //    l a laissee decidee, on la repose en Vorschlag sans le compter.
    if (anfangsStatus !== "vorschlag") {
      const zurueck = await spiele("zuruecksetzen", "vorschlag");
      if (!zurueck.ok) {
        return { statut: "BLOCKED", lu: { anfangsStatus, karte: start.letzte.karte },
          grund: `la carte d essai est en « ${anfangsStatus} » et ne se repose pas en Vorschlag : ${zurueck.grund}` };
      }
      schritte.push({ vorbereitung: zurueck });
    }
    const a = await spiele("annehmen", "bestaetigt");
    if (!a.ok) return { statut: "FAIL", lu: { schritte, annehmen: a }, grund: `« Vorschlag annehmen » : ${a.grund}` };
    schritte.push(a);

    // 2. MANUELL ZUORDNEN vers une AUTRE Baustelle que celle du Vorschlag.
    const m = await spiele("manuell", "manuell", BS_MANUELL);
    if (!m.ok) return { statut: "FAIL", lu: { schritte, manuell: m }, grund: `« Manuell zuordnen » : ${m.grund}` };
    if (m.karte.zielzeile && !m.karte.zielzeile.includes(BS_MANUELL)) {
      return { statut: "FAIL", lu: { schritte, manuell: m },
        grund: `la carte est passee en « manuell » mais sa ligne de cible dit « ${m.karte.zielzeile} » au lieu de nommer « ${BS_MANUELL} »` };
    }
    schritte.push(m);

    // 3. ABLEHNEN → Pauschal-Umlage.
    const r = await spiele("ablehnen", "abgelehnt");
    if (!r.ok) return { statut: "FAIL", lu: { schritte, ablehnen: r }, grund: `« Ablehnen → pauschal » : ${r.grund}` };
    schritte.push(r);

    // 4. REMISE EN ETAT : la carte repart en Vorschlag ouvert. Elle sert de
    //    matiere a `statistiker-alle-annehmen` juste apres.
    const z = await spiele("zuruecksetzen", "vorschlag");
    if (!z.ok) {
      return { statut: "PASS", lu: { schritte, aufraeumen: { ok: false, grund: z.grund },
        warnung: `la carte d essai reste en « abgelehnt » : ${z.grund}` } };
    }
    schritte.push(z);

    // Le serveur a-t-il garde le dernier etat ? Un rechargement tranche.
    const neu = await neuLaden(page);
    const auf2 = neu.ok ? await zumSchirm(page, o, SCHIRM.zuordnung) : { ok: false, grund: neu.grund };
    const nachLaden = auf2.ok ? await warteBis(wo, (x) => !!x.karte, { sekunden: 30 }) : null;

    return { statut: "PASS", lu: {
      position: POS_EINZELN,
      betragErwartet: POS_BETRAG,
      betragAmSchirm: a.karte.betrag,
      betragStimmt: hatBetrag(a.karte.betrag, POS_BETRAG),
      vorschlagBaustelle: BS_VORSCHLAG,
      manuellBaustelle: BS_MANUELL,
      anfangsStatus,
      schritte: schritte.map((s) => ({ geste: s.art || "vorbereitung", pastille: s.karte ? s.karte.chip : null,
        klassen: s.karte ? s.karte.chipKlassen : null, ziel: s.karte ? s.karte.zielzeile : null,
        sektion: s.karte ? s.karte.sektion : null, gewartet_s: s.gewartet_s, toasts: (s.toasts || []).map((t) => t.text) })),
      nachRechargement: nachLaden && nachLaden.letzte && nachLaden.letzte.karte
        ? { chip: nachLaden.letzte.karte.chip, klassen: nachLaden.letzte.karte.chipKlassen, sektion: nachLaden.letzte.sigel }
        : null,
      schreibungen: neu.schreibungen,
    } };
  },

  // ----------------------------------------------------------
  //  S151 · Kosten-Zuordnung › Alle offenen Vorschläge annehmen.
  //  Fiche : « ⚡ Alle Vorschläge annehmen (N) », une question qui nomme le
  //  nombre, puis une boucle qui passe position par position par la MEME
  //  commande que la decision unitaire — celles d un mois clos sont SAUTEES
  //  et comptees a part dans le toast, jamais avalees.
  //
  //  CE GESTE EST NEUTRE AU CENTIME PRES, et c est pourquoi la recette
  //  l accepte sur le monde entier : `effektiveZuordnung` (logic.js l.381-406)
  //  rend exactement le meme chantier pour « vorschlag » et pour
  //  « bestaetigt ». Confirmer ce que l app propose ne deplace aucun euro ;
  //  cela fige seulement une decision.
  //
  //  CE QU ON RELIT : le toast recapitulatif (« Alle Vorschläge übernommen
  //  (N) », et le compte des positions sautees quand il y en a), la carte
  //  d essai passee de 📥 a ✅ avec une pastille VERTE, et le compteur des
  //  deux sections. Le compteur est une MESURE, pas le verdict (REZEPTE
  //  §7.17) : le fait est la carte nommee qui a bascule.
  // ----------------------------------------------------------
  "statistiker-alle-annehmen": async (page, o, g) => {
    await anfangLot(page);
    const pos = await positionSichern(page, o, g, POS_EINZELN);
    if (!pos.ok) return { statut: pos.art || "FAIL", lu: pos.lu || null, grund: pos.grund };

    const auf = await zumSchirm(page, o, SCHIRM.zuordnung);
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };

    // La carte d essai doit etre OUVERTE pour que le geste la prenne.
    let offen = await karteVon(page, SEK.vorschlaege, POS_EINZELN);
    if (!offen.karte) {
      const erl = await karteVon(page, SEK.erledigt, POS_EINZELN);
      if (erl.karte) {
        const zu = await karteGeste(page, SEK.erledigt, POS_EINZELN, KARTE_GESTE.zuruecksetzen);
        if (!zu.ok) return { statut: "BLOCKED", lu: { karte: erl.karte }, grund: `la carte d essai est deja decidee et ne se repose pas : ${zu.grund}` };
        const zurueck = await warteBis(() => karteVon(page, SEK.vorschlaege, POS_EINZELN), (x) => !!x.karte, { sekunden: 45 });
        if (!zurueck.ok) return { statut: "BLOCKED", grund: "la carte d essai ne revient pas dans la file des Vorschläge" };
        offen = zurueck.letzte;
      } else {
        return { statut: "FAIL", grund: `la position « ${POS_EINZELN} » n apparait dans aucune des deux sections de la Kosten-Zuordnung` };
      }
    }

    const vorherOffen = await sektionLesen(page, SEK.vorschlaege);
    const vorherErledigt = await sektionLesen(page, SEK.erledigt);
    const leiste = await massenLeiste(page);
    if (!leiste || !leiste.da) {
      return { statut: "BLOCKED", lu: { leiste, offen: vorherOffen },
        grund: "la barre des gestes de masse (.st-massen) n est pas rendue : aucun Vorschlag ouvert, ou domaine « kosten » refuse a ce profil" };
    }

    const klick = await massenKlick(page, "ok", 0);
    if (!klick.ok) return { statut: "BLOCKED", lu: { leiste }, grund: klick.grund };
    const boite = await frageAbwarten(page);
    if (!boite.ok) {
      return { statut: "FAIL", lu: { leiste },
        grund: "« Alle Vorschläge annehmen » n a ouvert aucune boite de confirmation" };
    }
    const ja = await frageBestaetigen(page);
    if (!ja.ok) { await frageAbbrechen(page); return { statut: "FAIL", lu: { frage: boite.letzte }, grund: ja.grund }; }

    // Le geste boucle position par position : chacune ecrit sa cle et sa
    // ligne de journal. On attend le FAIT, longuement (REZEPTE §7.14).
    const fertig = await warteBis(
      () => karteVon(page, SEK.erledigt, POS_EINZELN),
      (x) => !!x.karte && statusVonChip(x.karte.chipKlassen) === "bestaetigt",
      { sekunden: 240, pas: 1500 });
    const toasts = await toastsHolen(page).catch(() => []);
    const nachherOffen = await sektionLesen(page, SEK.vorschlaege);
    const nachherErledigt = await sektionLesen(page, SEK.erledigt);
    if (!fertig.ok) {
      return { statut: "FAIL",
        lu: { frage: boite.letzte, vorherOffen, nachherOffen, vorherErledigt, nachherErledigt, toasts },
        grund: `la carte « ${POS_EINZELN} » n est pas passee en « bestätigt » dans la section ✅ 240 s apres « Alle Vorschläge annehmen »`
          + (toasts.length ? ` ; l ecran dit : « ${toasts.map((t) => t.text).join(" | ")} »` : "") };
    }

    return { statut: "PASS", lu: {
      frage: boite.letzte,
      zeugenkarte: { titel: fertig.letzte.karte.titel, chip: fertig.letzte.karte.chip,
        klassen: fertig.letzte.karte.chipKlassen, sektion: "✅" },
      offenVorher: vorherOffen ? vorherOffen.zahl : null,
      offenNachher: nachherOffen ? nachherOffen.zahl : null,
      erledigtVorher: vorherErledigt ? vorherErledigt.zahl : null,
      erledigtNachher: nachherErledigt ? nachherErledigt.zahl : null,
      // Le toast nomme les positions d un mois clos qui ont ete SAUTEES : le
      // fiche l annonce, et c est une mesure honnete, pas un defaut.
      toasts: toasts.map((t) => t.text),
      uebersprungen: toasts.some((t) => /übersprungen/i.test(t.text)),
      gewartet_s: fertig.gewartet_s,
    } };
  },

  // ----------------------------------------------------------
  //  S152 · Kosten-Zuordnung › Auswahl ablehnen → Pauschal-Umlage.
  //  Fiche : cocher des positions (optionnel), puis « 🚫 Auswahl ablehnen →
  //  pauschal (N) » ou « 🚫 Alle ablehnen → pauschal (N) ». La question est
  //  `gefahr:true` et le MOTIF est OBLIGATOIRE — l argent quitte la Baustelle
  //  proposee. La porte `zuordnungenEntscheiden` redemande le motif, filtre
  //  le mois clos position par position et pose une cloche vers
  //  « dispo:statistiker ».
  //
  //  LA RECETTE JOUE LA BRANCHE « AUSWAHL », ET C EST UN CHOIX. Les cases a
  //  cocher n ouvrent aucun droit neuf : elles RETRECISSENT le lot
  //  (StatistikBereich.jsx l.371-381). « Alle ablehnen » enverrait a la
  //  Pauschal-Umlage tous les couts encore ouverts de la campagne, dont
  //  aucun n appartient a ce lot. La selection d UNE position fabriquee
  //  prouve exactement la meme porte, et le lot rend le monde comme il l a
  //  trouve. Les deux boutons sont neanmoins LUS et rapportes.
  // ----------------------------------------------------------
  "statistiker-masse-ablehnen": async (page, o, g) => {
    await anfangLot(page);
    const pos = await positionSichern(page, o, g, POS_MASSE);
    if (!pos.ok) return { statut: pos.art || "FAIL", lu: pos.lu || null, grund: pos.grund };

    const auf = await zumSchirm(page, o, SCHIRM.zuordnung);
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };

    let offen = await warteBis(() => karteVon(page, SEK.vorschlaege, POS_MASSE), (x) => !!x.karte, { sekunden: 45 });
    if (!offen.ok) {
      const erl = await karteVon(page, SEK.erledigt, POS_MASSE);
      if (!erl.karte) {
        return { statut: "FAIL", grund: `la position « ${POS_MASSE} » n apparait dans aucune des deux sections de la Kosten-Zuordnung` };
      }
      const zu = await karteGeste(page, SEK.erledigt, POS_MASSE, KARTE_GESTE.zuruecksetzen);
      if (!zu.ok) return { statut: "BLOCKED", lu: { karte: erl.karte }, grund: `la carte de masse est deja decidee et ne se repose pas : ${zu.grund}` };
      offen = await warteBis(() => karteVon(page, SEK.vorschlaege, POS_MASSE), (x) => !!x.karte, { sekunden: 45 });
      if (!offen.ok) return { statut: "BLOCKED", grund: "la carte de masse ne revient pas dans la file des Vorschläge" };
    }

    const leisteOhne = await massenLeiste(page);
    if (!leisteOhne || !leisteOhne.da) {
      return { statut: "BLOCKED", lu: { leiste: leisteOhne },
        grund: "la barre des gestes de masse (.st-massen) n est pas rendue : aucun Vorschlag ouvert, ou domaine « kosten » refuse" };
    }

    // COCHER — la case n est offerte qu a qui a le droit d ecrire.
    const wahl = await karteWaehlen(page, POS_MASSE, true);
    if (!wahl.ok) return { statut: "BLOCKED", lu: { leiste: leisteOhne }, grund: wahl.grund };
    await warten(600);
    const leisteMit = await massenLeiste(page);
    if (!leisteMit || !leisteMit.da || leisteMit.warn.length < 2) {
      await karteWaehlen(page, POS_MASSE, false);
      return { statut: "FAIL", lu: { leisteOhne, leisteMit },
        grund: "la case cochee n a pas fait apparaitre les deux gestes de la SELECTION (« Auswahl übernehmen » / « Auswahl ablehnen ») dans la barre de masse" };
    }

    // `warn[1]` = « Auswahl ablehnen → pauschal » (l ordre du JSX, l.536-545).
    const klick = await massenKlick(page, "warn", 1);
    if (!klick.ok) { await karteWaehlen(page, POS_MASSE, false); return { statut: "BLOCKED", lu: { leisteMit }, grund: klick.grund }; }
    const boite = await frageAbwarten(page);
    if (!boite.ok) {
      await karteWaehlen(page, POS_MASSE, false);
      return { statut: "FAIL", lu: { leisteMit }, grund: "« Auswahl ablehnen → pauschal » n a ouvert aucune boite de confirmation" };
    }
    if (!boite.letzte.hatEingabe) {
      await frageAbbrechen(page);
      await karteWaehlen(page, POS_MASSE, false);
      return { statut: "FAIL", lu: { frage: boite.letzte },
        grund: "la boite de « Ablehnen → pauschal » ne demande AUCUN motif : la fiche et la porte (repository.js l.363) l exigent tous deux" };
    }
    const ja = await frageBestaetigen(page, GRUND("Auswahl ablehnen → Pauschal-Umlage"));
    if (!ja.ok) { await frageAbbrechen(page); await karteWaehlen(page, POS_MASSE, false); return { statut: "FAIL", lu: { frage: boite.letzte }, grund: ja.grund }; }

    const abgelehnt = await warteBis(
      () => karteVon(page, SEK.erledigt, POS_MASSE),
      (x) => !!x.karte && statusVonChip(x.karte.chipKlassen) === "abgelehnt",
      { sekunden: 90, pas: 1200 });
    const toasts = await toastsHolen(page).catch(() => []);
    if (!abgelehnt.ok) {
      return { statut: "FAIL", lu: { frage: boite.letzte, letzte: abgelehnt.letzte.karte, toasts },
        grund: `la carte « ${POS_MASSE} » ne porte pas la pastille « abgelehnt (pauschal) » 90 s apres le geste de masse`
          + (toasts.length ? ` ; l ecran dit : « ${toasts.map((t) => t.text).join(" | ")} »` : "") };
    }

    // REMISE EN ETAT : la position repart en Vorschlag ouvert.
    const zurueck = await karteGeste(page, SEK.erledigt, POS_MASSE, KARTE_GESTE.zuruecksetzen);
    const wieder = zurueck.ok
      ? await warteBis(() => karteVon(page, SEK.vorschlaege, POS_MASSE), (x) => !!x.karte, { sekunden: 60 })
      : { ok: false, letzte: null };

    return { statut: "PASS", lu: {
      position: POS_MASSE,
      leisteOhneAuswahl: leisteOhne,
      leisteMitAuswahl: leisteMit,
      // Les deux branches du titre de la fiche sont LUES ; une seule est
      // jouee, et le rapport dit laquelle et pourquoi.
      knopfAlleAblehnen: leisteMit.warn[0] ? leisteMit.warn[0].text : null,
      knopfAuswahlAblehnen: leisteMit.warn[1] ? leisteMit.warn[1].text : null,
      gespielt: "Auswahl ablehnen → pauschal (1 Position)",
      frage: boite.letzte,
      motivPflicht: !!boite.letzte.hatEingabe,
      pastille: { text: abgelehnt.letzte.karte.chip, klassen: abgelehnt.letzte.karte.chipKlassen },
      zielzeile: abgelehnt.letzte.karte.zielzeile,
      toasts: toasts.map((t) => t.text),
      wiederOffen: wieder.ok,
      gewartet_s: abgelehnt.gewartet_s,
    } };
  },

  // ----------------------------------------------------------
  //  S152 · Kosten-Zuordnung › Alle Zuordnungen zurücksetzen.
  //  Fiche : « ↩ Alle Zuordnungen zurücksetzen (N) » dans la section ✅, une
  //  question `gefahr:true` qui nomme le nombre de positions ET la somme en
  //  euros qui quittera son chantier, motif obligatoire ; la porte
  //  `zuordnungenZuruecksetzen` filtre le mois clos position par position et
  //  pose une cloche vers « dispo:statistiker ».
  //
  //  C EST LE SEUL GESTE DU LOT QUI DEPLACE VRAIMENT DE L ARGENT DU MONDE, et
  //  l application n en offre AUCUNE variante sur une selection. Une position
  //  qui etait « bestaetigt », « manuell » ou « abgelehnt » revient a son
  //  Vorschlag automatique : la ou un humain avait pose une cible a la main,
  //  l argent repart ailleurs. La recette fait donc, dans l ordre :
  //   1. la PHOTO des DEUX files — celle des decisions (titre, montant, date,
  //      pastille, cible nommee apres la fleche) ET celle des Vorschläge
  //      encore ouverts, qui devront rester ouverts. Puis TROIS refus avant
  //      tout clic : un titre qui designerait deux cartes apres le geste, une
  //      pastille dont la classe ne dit aucun statut, ou une cible manuelle
  //      que le selecteur de Baustelle ne propose pas rendent BLOCKED. La
  //      liste des noms proposes est lue en ouvrant le mode manuel d UNE
  //      carte et en l ANNULANT : `setManuell` est un etat local, ce geste
  //      n ecrit rien (StatistikBereich.jsx l.591) ;
  //   2. le geste lui-meme, et sa relecture : la section ✅ se vide (ou ne
  //      garde que les positions d un mois clos, nommees par le toast) et les
  //      cartes reviennent dans 📥 avec une pastille GRISE ;
  //   3. la REMISE EN ETAT, CARTE PAR CARTE et dans le statut photographie.
  //      Aucun bouton de masse : « ⚡ Alle Vorschläge annehmen » boucle sur
  //      TOUT ce qui est ouvert (l.415-439) et confirmerait aussi les
  //      Vorschläge que des humains avaient laisses ouverts, sans qu aucune
  //      photo permette de les rouvrir. Les cartes photographiees ouvertes ne
  //      recoivent donc AUCUN geste, et sont listees telles quelles dans
  //      `lu.wiederherstellung.unberuehrtGelassen`. Ce qui n a pas pu etre
  //      repose est NOMME dans `offenGeblieben`, jamais tu ;
  //   4. le RETRAIT des deux positions fabriquees par ce lot.
  // ----------------------------------------------------------
  "statistiker-alle-zuruecksetzen": async (page, o, g) => {
    await anfangLot(page);
    const auf = await zumSchirm(page, o, SCHIRM.zuordnung);
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };

    // Le bouton n existe que si AU MOINS une position est decidee. Les deux
    // ancres qui precedent en laissent ; jouee seule, l ancre s en fabrique
    // une, sans jamais toucher a un cout du monde.
    let erledigt = await sektionLesen(page, SEK.erledigt);
    if (!erledigt) return { statut: "BLOCKED", grund: "la section ✅ BEREITS ZUGEORDNET n est pas rendue sur l ecran Kosten-Zuordnung" };
    if (!erledigt.zahl) {
      const pos = await positionSichern(page, o, g, POS_EINZELN);
      if (!pos.ok) return { statut: "BLOCKED", grund: `aucune decision a defaire, et la position d essai ne se fabrique pas : ${pos.grund}` };
      const auf2 = await zumSchirm(page, o, SCHIRM.zuordnung);
      if (!auf2.ok) return { statut: "BLOCKED", grund: auf2.grund };
      const off = await warteBis(() => karteVon(page, SEK.vorschlaege, POS_EINZELN), (x) => !!x.karte, { sekunden: 45 });
      if (off.ok) {
        await karteGeste(page, SEK.vorschlaege, POS_EINZELN, KARTE_GESTE.annehmen);
        await warteBis(() => karteVon(page, SEK.erledigt, POS_EINZELN), (x) => !!x.karte, { sekunden: 60 });
      }
      erledigt = await sektionLesen(page, SEK.erledigt);
      if (!erledigt || !erledigt.zahl) {
        return { statut: "BLOCKED",
          grund: "aucune Zuordnung decidee : le bouton « ↩ Alle Zuordnungen zurücksetzen » n existe pas a l ecran" };
      }
    }

    // 1. LA PHOTO — LES DEUX FILES, ET LA PREUVE QU ON SAURA TOUT REPOSER.
    const foto = await kartenLesen(page, SEK.erledigt);
    const fotoOffen = await kartenLesen(page, SEK.vorschlaege);
    if (!foto || !fotoOffen) {
      return { statut: "BLOCKED", lu: { erledigt, erledigtLesbar: !!foto, offenLesbar: !!fotoOffen },
        grund: "l une des deux files de la Kosten-Zuordnung ne se lit pas : sans la photo des DEUX sections,"
          + " le geste defait des decisions que la recette ne saurait pas distinguer des Vorschläge deja ouverts" };
    }
    const kurz = (t) => String(t || "").replace(/^💶\s*/, "");
    const zuRetten = foto.map((k) => ({ titel: kurz(k.titel), betrag: k.betrag, datum: k.datum, chip: k.chip,
      status: statusVonChip(k.chipKlassen), ziel: k.nachPfeil }));
    const offenVorher = await sektionLesen(page, SEK.vorschlaege);

    // 1a. UN TITRE QUI EN DESIGNE DEUX NE SE REPOSE PAS. Apres le geste, les
    //     cartes decidees retombent dans 📥 a cote de celles qui y etaient
    //     deja, et `karteGeste` vise par `titel.includes(teil)` : un titre qui
    //     attrape plus d une carte ferait reposer la decision sur la mauvaise.
    const alleTitel = [...foto, ...fotoOffen].map((k) => kurz(k.titel));
    const mehrdeutig = zuRetten
      .filter((d) => alleTitel.filter((t) => t.includes(d.titel)).length !== 1)
      .map((d) => d.titel);
    if (mehrdeutig.length) {
      return { statut: "BLOCKED", lu: { erledigt, mehrdeutig, entschieden: zuRetten.length, offen: fotoOffen.length },
        grund: `${mehrdeutig.length} decision(s) portent un titre que la recette ne saurait pas viser sans ambiguite`
          + ` apres le geste (« ${mehrdeutig.slice(0, 3).join(" » ; « ")} ») : defaire sans pouvoir reposer est exclu` };
    }
    // 1b. UN STATUT ILLISIBLE NE SE REPOSE PAS NON PLUS.
    const ohneStatus = zuRetten.filter((d) => !d.status).map((d) => d.titel);
    if (ohneStatus.length) {
      return { statut: "BLOCKED", lu: { erledigt, ohneStatus, foto },
        grund: `${ohneStatus.length} decision(s) portent une pastille dont la classe ne dit aucun des quatre statuts`
          + ` (« ${ohneStatus.slice(0, 3).join(" » ; « ")} ») : la recette ne saurait pas les remettre dans leur etat` };
    }
    // 1c. LA CIBLE D UNE DECISION MANUELLE DOIT ETRE PROPOSEE PAR LE
    //     SELECTEUR, sinon `manuellBaustelle` la refusera au moment de la
    //     reposer. On ouvre le mode manuel sur UNE carte et on l ANNULE :
    //     aucun ecrit, et la liste des noms est lue avant tout dommage.
    const manuelle = zuRetten.filter((d) => d.status === "manuell");
    const angebot = { gelesen: false, namen: null };
    if (manuelle.length) {
      const a = await baustellenAngebot(page, SEK.erledigt, manuelle[0].titel);
      if (!a.ok) {
        return { statut: "BLOCKED", lu: { erledigt, manuelle: manuelle.length, grundAngebot: a.grund },
          grund: `le selecteur de Baustelle ne se laisse pas lire (${a.grund}) : impossible de prouver que les`
            + ` ${manuelle.length} affectation(s) manuelles du monde pourraient etre reposees apres le geste` };
      }
      angebot.gelesen = true;
      angebot.namen = a.namen;
      const unerreichbar = manuelle.filter((d) => !angebotKennt(a.namen, d.ziel))
        .map((d) => ({ titel: d.titel, ziel: d.ziel }));
      if (unerreichbar.length) {
        return { statut: "BLOCKED",
          lu: { erledigt, unerreichbar, angeboten: a.namen.slice(0, 12) },
          grund: `${unerreichbar.length} affectation(s) manuelles visent une Baustelle que le selecteur ne propose pas`
            + ` (${unerreichbar.slice(0, 3).map((x) => `« ${x.titel} » → « ${x.ziel} »`).join(" ; ")}) :`
            + " defaire les rendrait irrecuperables a l ecran" };
      }
    }

    // 2. LE GESTE.
    const klick = await alleZuruecksetzenKlick(page);
    if (!klick.ok) return { statut: "BLOCKED", lu: { erledigt, foto: foto.length }, grund: klick.grund };
    const boite = await frageAbwarten(page);
    if (!boite.ok) {
      return { statut: "FAIL", lu: { erledigt },
        grund: "« ↩ Alle Zuordnungen zurücksetzen » n a ouvert aucune boite de confirmation" };
    }
    if (!boite.letzte.hatEingabe) {
      await frageAbbrechen(page);
      return { statut: "FAIL", lu: { frage: boite.letzte },
        grund: "la boite de « Alle Zuordnungen zurücksetzen » ne demande AUCUN motif : la fiche et la porte (repository.js l.257-310) l exigent" };
    }
    const ja = await frageBestaetigen(page, GRUND("Alle Zuordnungen zurücksetzen"));
    if (!ja.ok) { await frageAbbrechen(page); return { statut: "FAIL", lu: { frage: boite.letzte }, grund: ja.grund }; }

    const geleert = await warteBis(
      async () => ({ erl: await sektionLesen(page, SEK.erledigt), off: await sektionLesen(page, SEK.vorschlaege) }),
      (x) => !!x.erl && !!x.off && x.erl.zahl != null && x.erl.zahl < (erledigt.zahl || 0) && (x.off.zahl || 0) > (offenVorher ? offenVorher.zahl || 0 : 0),
      { sekunden: 240, pas: 1500 });
    const toasts = await toastsHolen(page).catch(() => []);
    if (!geleert.ok) {
      // TOUTES LES POSITIONS PEUVENT ETRE DANS UN MOIS CLOS : la porte les
      // saute une par une et les NOMME. Rien ne bouge alors a l ecran, et ce
      // n est pas l application qui a tort — c est le verrou du
      // Monatsabschluss qui fait son travail. Un refus nomme est BLOCKED,
      // jamais FAIL (REZEPTE §7.4 et §7.23).
      const gesperrt = toasts.some((t) => /übersprungen/i.test(t.text) || istMonatssperre(t.text));
      return { statut: gesperrt ? "BLOCKED" : "FAIL",
        lu: { frage: boite.letzte, erledigtVorher: erledigt.zahl, offenVorher: offenVorher ? offenVorher.zahl : null,
          nachher: geleert.letzte, toasts: toasts.map((t) => t.text), zuRetten: zuRetten.length },
        grund: gesperrt
          ? `aucune des ${erledigt.zahl} decisions n a pu etre defaite : toutes portent un cout d un mois clos — l ecran dit « ${toasts.map((t) => t.text).join(" | ")} »`
          : `la section ✅ comptait ${erledigt.zahl} decision(s) et n a pas diminue 240 s apres « Alle Zuordnungen zurücksetzen »`
            + (toasts.length ? ` ; l ecran dit : « ${toasts.map((t) => t.text).join(" | ")} »` : "") };
    }
    // Une carte nommee, relue GRISE dans la file : le compteur mesure, la
    // carte prouve.
    const zeuge = zuRetten[0]
      ? await warteBis(() => karteVon(page, SEK.vorschlaege, zuRetten[0].titel), (x) => !!x.karte, { sekunden: 60 })
      : { ok: false, letzte: null };

    // 3. LA REMISE EN ETAT — CARTE PAR CARTE, JAMAIS PAR UN BOUTON DE MASSE.
    //    « ⚡ Alle Vorschläge annehmen » boucle sur TOUT ce qui est ouvert
    //    (StatistikBereich.jsx l.415-439) : il confirmerait aussi les
    //    Vorschläge que des humains avaient laisses ouverts exprès, chacun
    //    avec sa ligne de Verlauf au nom du Statistiker, et rien ne permettrait
    //    de les rouvrir. On ne repose donc QUE ce que la photo de la section ✅
    //    portait, chacun dans SON statut ; les cartes photographiees ouvertes
    //    ne recoivent aucun geste.
    const wieder = { einzeln: [], offen: [],
      unberuehrtGelassen: fotoOffen.map((k) => kurz(k.titel)) };
    for (const d of zuRetten) {
      const teil = d.titel;
      const wo = (await karteVon(page, SEK.erledigt, teil)).karte
        ? SEK.erledigt : (await karteVon(page, SEK.vorschlaege, teil)).karte ? SEK.vorschlaege : null;
      if (!wo) { wieder.offen.push({ ...d, grund: "carte introuvable apres le reset" }); continue; }
      if (d.status === "bestaetigt") {
        const r = await karteGeste(page, wo, teil, KARTE_GESTE.annehmen);
        if (!r.ok) { wieder.offen.push({ ...d, grund: r.grund }); continue; }
      } else if (d.status === "abgelehnt") {
        const r = await karteGeste(page, wo, teil, KARTE_GESTE.ablehnen);
        if (!r.ok) { wieder.offen.push({ ...d, grund: r.grund }); continue; }
      } else {
        if (!d.ziel) { wieder.offen.push({ ...d, grund: "la cible de l affectation manuelle n a pas ete lue dans la photo" }); continue; }
        const r = await karteGeste(page, wo, teil, KARTE_GESTE.manuell);
        if (!r.ok) { wieder.offen.push({ ...d, grund: r.grund }); continue; }
        await warten(400);
        const bs = await manuellBaustelle(page, wo, teil, d.ziel);
        if (!bs.ok) { wieder.offen.push({ ...d, grund: bs.grund }); continue; }
        const zu = await karteGeste(page, wo, teil, "button.btn.ok", { manuellModus: true });
        if (!zu.ok) { wieder.offen.push({ ...d, grund: zu.grund }); continue; }
      }
      const zurueck = await warteBis(
        async () => (await karteVon(page, SEK.erledigt, teil)).karte,
        (k) => !!k && statusVonChip(k.chipKlassen) === d.status,
        { sekunden: 60, pas: 1000 });
      if (zurueck.ok) wieder.einzeln.push({ ...d, wieder: true });
      else wieder.offen.push({ ...d, grund: `la pastille dit « ${zurueck.letzte ? zurueck.letzte.chip : "carte absente"} » au lieu de « ${d.chip} »` });
    }

    // 4. LE RETRAIT DES DEUX POSITIONS FABRIQUEES PAR CE LOT.
    const aufgeraeumt = {};
    for (const bez of [POS_EINZELN, POS_MASSE]) {
      const w = await positionEntfernen(page, o, bez);
      aufgeraeumt[bez] = w.ok ? (w.schon_weg ? "n existait pas" : "retiree") : `non retiree : ${w.grund}`;
    }

    const alleWieder = !wieder.offen.length;
    return { statut: "PASS", lu: {
      frage: boite.letzte,
      erledigtVorher: erledigt.zahl,
      erledigtNachher: geleert.letzte.erl ? geleert.letzte.erl.zahl : null,
      offenVorher: offenVorher ? offenVorher.zahl : null,
      offenNachher: geleert.letzte.off ? geleert.letzte.off.zahl : null,
      zeugenkarte: zeuge.ok && zeuge.letzte.karte
        ? { titel: zeuge.letzte.karte.titel, chip: zeuge.letzte.karte.chip, klassen: zeuge.letzte.karte.chipKlassen }
        : null,
      gesperrtImToast: toasts.some((t) => /übersprungen/i.test(t.text)),
      toasts: toasts.map((t) => t.text),
      wiederherstellung: {
        zuRetten: zuRetten.length,
        karteFuerKarte: true,
        baustellenAngebotGelesen: angebot.gelesen,
        wiederhergestellt: wieder.einzeln.length,
        offenGeblieben: wieder.offen,
        unberuehrtGelassen: wieder.unberuehrtGelassen,
        vollstaendig: alleWieder,
      },
      aufgeraeumt,
      gewartet_s: geleert.gewartet_s,
      ...(alleWieder ? {} : { warnung: "des decisions manuelles ou refusees du monde n ont pas pu etre reposees : voir wiederherstellung.offenGeblieben" }),
    } };
  },

  // ----------------------------------------------------------
  //  S152 · Rentabilität › Rechnungen — Leistungszeitraum übernehmen /
  //  ändern.
  //  Fiche : le panneau 🗓 RECHNUNGEN — LEISTUNGSZEITRAUM (VORSCHLAG),
  //  replie par defaut ; deux champs de date par facture, ou « ✓ Übernehmen ».
  //  La porte `rechnungZeitraumSetzen` garde le mois clos sur LES DEUX
  //  BORNES ; corriger une periode DEJA « übernommen » exige un motif.
  //
  //  ELLE NE TRAVAILLE QUE SUR UNE FACTURE VIERGE, ET ELLE NE LAISSE RIEN.
  //  Frapper une date ecrit `state:finanzen` SANS passer par la porte (`setZ`
  //  appelle `setFin`, l.687) et `buildGeld` (lib/geld.js l.216) ne regarde
  //  que `von`/`bis` : l Erlös a deja change de chantiers avant le moindre
  //  clic. Sur une facture dont un humain a saisi la periode, cette frappe
  //  ecraserait ses bornes sans retour possible a l ecran. L ancre ne prend
  //  donc qu une ligne a pastille « slate » (aucune entree `regZeit`), la
  //  moins chere ; s il n en existe aucune, elle rend BLOCKED. Et sur TOUS
  //  ses chemins de sortie — PASS, FAIL, BLOCKED — elle retire l entree
  //  qu elle a creee par « ↩ zurücksetzen », le seul geste qui SUPPRIME la
  //  cle et rend a la facture son Vorschlag automatique. Ce que le nettoyage
  //  n a pas pu retirer est nomme dans `lu.aufraeumen`, jamais tu.
  //
  //  SEPTEMBRE EST CLOS, ET LES HUIT RECHNUNGEN DU MONDE COMMENCENT LE 24.09.
  //  « ✓ Übernehmen » sur la periode proposee telle quelle est donc refuse
  //  par `monatsWache(von)` — la recette le JOUE quand meme, le mesure, et le
  //  nomme dans `lu.uebernehmen` : c est un resultat honnete, c est meme le
  //  bord que la fiche annonce. Elle joue ensuite la seconde moitie du titre
  //  (« ändern ») en posant une periode d OCTOBRE, ou la porte ne refuse
  //  rien, et elle relit la pastille passee au VERT et les deux champs de
  //  date. L ancre suivante ne reprend PAS cette ligne : elle se fabrique la
  //  sienne, sur une autre facture vierge.
  // ----------------------------------------------------------
  "statistiker-leistungszeitraum": async (page, o, g) => {
    await anfangLot(page);
    const auf = await zumSchirm(page, o, SCHIRM.rentab);
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };

    const panel = await rechnungPanelOeffnen(page);
    if (!panel.ok) return { statut: "BLOCKED", grund: panel.grund };
    await warten(800);
    const t0 = await rechnungZeilen(page);
    if (!t0 || !t0.offen || !t0.zeilen.length) {
      return { statut: "BLOCKED", lu: { tabelle: t0 },
        grund: "le panneau 🗓 est deplie mais ne porte aucune ligne de Rechnung (registre des Ausgangsrechnungen vide ?)" };
    }
    if (t0.zeilen.every((z) => z.datenAus.every(Boolean))) {
      return { statut: "BLOCKED", lu: { tabelle: t0 },
        grund: "tous les champs de date du panneau sont fermes : le domaine « kosten » est refuse a ce profil" };
    }

    // UNE LIGNE VIERGE, ET RIEN D AUTRE. `slate` = aucune entree `regZeit`
    // pour cette facture : il n y a donc rien du monde a perdre, et le
    // nettoyage (« ↩ zurücksetzen », qui SUPPRIME la cle) rend exactement
    // l etat de depart. Sur une ligne deja saisie par un humain, la frappe
    // ecraserait ses bornes des le premier `onChange` (`setZ` → `setFin`,
    // StatistikBereich.jsx l.687, sans porte) et la porte du retour ne rend
    // jamais l ancienne valeur : elle ne la laisse qu au Verlauf.
    const frei = t0.zeilen.filter((z) => /slate/.test(z.statusKlassen));
    if (!frei.length) {
      return { statut: "BLOCKED",
        lu: { zeilen: t0.zeilen.length, status: t0.zeilen.map((z) => ({ nr: z.nr, status: z.status })) },
        grund: "aucune facture ne porte encore le Vorschlag automatique (pastille « slate ») : les "
          + `${t0.zeilen.length} ligne(s) du panneau portent une periode posee a la main. La recette ne`
          + " frappe pas de dates sur une facture du monde — l Erlös changerait de chantiers des la frappe,"
          + " et l ancienne periode ne serait plus relisible a l ecran" };
    }
    // La moins chere : le montant redistribue le temps du geste doit etre le
    // plus petit possible.
    const ziel = frei.slice().sort((a, b) => (zahl(a.betrag) || 0) - (zahl(b.betrag) || 0))[0];
    const nr = ziel.nr;

    // TOUT CE QUI SUIT ECRIT. `geschrieben` s allume avant la premiere
    // ecriture possible, et `schluss` retire l entree sur TOUS les chemins de
    // sortie — PASS compris : la facture ne garde pas une periode d essai.
    let geschrieben = false;
    const schluss = async (res) => {
      if (!geschrieben) return res;
      const w = await zeitraumEntfernen(page, o, nr);
      const aufraeumen = w.ok
        ? { ok: true, was: w.schon_weg ? "rien a retirer (la ligne etait deja revenue au Vorschlag)" : `periode d essai retiree de la Rechnung ${nr}` }
        : { ok: false, grund: w.grund };
      const lu = { ...(res.lu || {}), aufraeumen };
      if (!w.ok) lu.warnung = `la periode d essai posee sur la Rechnung ${nr} n a PAS pu etre retiree : ${w.grund}`;
      return { ...res, lu };
    };

    // MOITIE 1 — « ✓ Übernehmen » sur la periode proposee telle quelle.
    geschrieben = true;
    const uebernehmen = { versucht: true, ok: false, monatssperre: false, toasts: [], vorschlag: { von: ziel.von, bis: ziel.bis } };
    {
      const k = await rechnungKnopf(page, ziel.i, "ok");
      if (!k.ok) { uebernehmen.grund = k.grund; }
      else {
        const gruen = await warteBis(() => rechnungZeile(page, nr),
          (x) => !!x.zeile && /green/.test(x.zeile.statusKlassen), { sekunden: 30, pas: 1000 });
        const ts = await toastsHolen(page).catch(() => []);
        uebernehmen.ok = gruen.ok;
        uebernehmen.toasts = ts.map((x) => x.text);
        uebernehmen.monatssperre = ts.some((x) => istMonatssperre(x.text));
        uebernehmen.statusDanach = gruen.letzte && gruen.letzte.zeile ? gruen.letzte.zeile.status : null;
        if (!gruen.ok && !uebernehmen.monatssperre) uebernehmen.grund = "la pastille n est pas passee au vert et aucun refus n a ete dit";
      }
    }

    // MOITIE 2 — « ändern » : une periode d OCTOBRE, hors du mois clos.
    const vonPose = await rechnungDatum(page, ziel.i, 0, LZ_VON);
    if (!vonPose.ok) return schluss({ statut: "BLOCKED", lu: { ziel, uebernehmen }, grund: vonPose.grund });
    await warten(400);
    const bisPose = await rechnungDatum(page, ziel.i, 1, LZ_BIS);
    if (!bisPose.ok) return schluss({ statut: "BLOCKED", lu: { ziel, uebernehmen }, grund: bisPose.grund });
    await warten(700);

    const k2 = await rechnungKnopf(page, ziel.i, "ok");
    if (!k2.ok) {
      return schluss({ statut: "BLOCKED", lu: { ziel, uebernehmen, nr },
        grund: `le bouton de confirmation de la ligne ${nr} est hors d atteinte apres la saisie des dates : ${k2.grund}` });
    }
    // Une periode DEJA acceptee exige un motif : la boite ne s ouvre que dans
    // ce cas. On l attend brievement et on ne conclut rien de son absence.
    const boite = await frageAbwarten(page, 5);
    let frage = null;
    if (boite.ok) {
      frage = boite.letzte;
      const ja = await frageBestaetigen(page, GRUND("Leistungszeitraum auf Oktober korrigieren"));
      if (!ja.ok) { await frageAbbrechen(page); return schluss({ statut: "FAIL", lu: { ziel, uebernehmen, frage }, grund: ja.grund }); }
    }

    const fertig = await warteBis(() => rechnungZeile(page, nr),
      (x) => !!x.zeile && /green/.test(x.zeile.statusKlassen) && x.zeile.von === LZ_VON && x.zeile.bis === LZ_BIS,
      { sekunden: 60, pas: 1000 });
    const toasts = await toastsHolen(page).catch(() => []);
    if (!fertig.ok) {
      const z = fertig.letzte && fertig.letzte.zeile;
      const sperre = toasts.some((x) => istMonatssperre(x.text));
      if (sperre) {
        return schluss({ statut: "BLOCKED",
          lu: { nr, ziel, uebernehmen, frage, zeileDanach: z, toasts: toasts.map((x) => x.text) },
          grund: `la porte refuse le Leistungszeitraum : « ${toasts.map((x) => x.text).join(" | ")} » — le mois de la periode est clos (Monatsabschluss), et la garde porte sur LES DEUX bornes` });
      }
      return schluss({ statut: "FAIL",
        lu: { nr, ziel, uebernehmen, frage, zeileDanach: z, toasts: toasts.map((x) => x.text), erwartet: { von: LZ_VON, bis: LZ_BIS } },
        grund: `la ligne ${nr} dit « ${z ? z.status : "ligne absente"} » avec ${z ? z.von : "—"} – ${z ? z.bis : "—"}`
          + ` au lieu de « übernommen » avec ${LZ_VON} – ${LZ_BIS}, 60 s apres la confirmation` });
    }

    // LE SERVEUR A-T-IL GARDE ? Le rechargement tranche, et lui seul.
    const neu = await neuLaden(page);
    let nachLaden = null;
    if (neu.ok) {
      const auf2 = await zumSchirm(page, o, SCHIRM.rentab);
      if (auf2.ok) {
        await rechnungPanelOeffnen(page);
        await warten(800);
        const r = await warteBis(() => rechnungZeile(page, nr), (x) => !!x.zeile, { sekunden: 30 });
        nachLaden = r.letzte && r.letzte.zeile ? r.letzte.zeile : null;
      }
    }
    if (!nachLaden || nachLaden.von !== LZ_VON || nachLaden.bis !== LZ_BIS) {
      return schluss({ statut: "FAIL",
        lu: { nr, uebernehmen, frage, sofort: fertig.letzte.zeile, nachLaden, schreibungen: neu.schreibungen },
        grund: `le Leistungszeitraum ${LZ_VON} – ${LZ_BIS} a ete relu a l ecran puis n a pas survecu au rechargement (lu : ${nachLaden ? `${nachLaden.von} – ${nachLaden.bis}` : "ligne introuvable"})` });
    }

    return schluss({ statut: "PASS", lu: {
      rechnung: nr,
      kunde: ziel.kunde, anr: ziel.anr, betrag: ziel.betrag,
      vorschlag: { von: ziel.von, bis: ziel.bis },
      uebernehmen,
      aendern: { von: LZ_VON, bis: LZ_BIS, grundVerlangt: !!frage, frage },
      pastille: { text: fertig.letzte.zeile.status, klassen: fertig.letzte.zeile.statusKlassen },
      nachRechargement: { von: nachLaden.von, bis: nachLaden.bis, status: nachLaden.status, klassen: nachLaden.statusKlassen },
      toasts: toasts.map((x) => x.text),
      schreibungen: neu.schreibungen,
      gewartet_s: fertig.gewartet_s,
    } });
  },

  // ----------------------------------------------------------
  //  S153 · Rentabilität › Rechnungen — Leistungszeitraum zurücksetzen.
  //  Fiche : « ↩ zurücksetzen » sur la ligne de la facture, question
  //  `gefahr:true` qui dit que la periode saisie a la main DISPARAIT de la
  //  facture (elle ne reste qu au Verlauf), motif OBLIGATOIRE dans tous les
  //  cas ; la porte `rechnungZeitraumZuruecksetzen` pose la garde du mois
  //  clos sur l ANCIENNE periode.
  //
  //  ELLE NE DEFAIT QUE SA PROPRE PERIODE. Le bouton ↩ n est rendu que pour
  //  une facture qui porte une entree `regZeit` (`darf && ov`,
  //  StatistikBereich.jsx l.788), donc une periode qu un HUMAIN a saisie :
  //  prendre cette ligne-la effacerait sa decision pour de bon — la porte
  //  retire la periode de la facture et ne la laisse qu au Verlauf, l ecran
  //  ne la rendra plus. L ancre part donc TOUJOURS d une ligne vierge
  //  (pastille « slate »), y pose elle-meme la periode d octobre qu elle va
  //  defaire, et rend BLOCKED s il n existe aucune ligne vierge. Si le geste
  //  n aboutit pas, le nettoyage retire la periode preparatoire et le dit
  //  dans `lu.aufraeumen`.
  //  Elle relit la pastille revenue a « Vorschlag (auto) » (classe `slate`),
  //  la disparition du bouton ↩, et le tout apres rechargement.
  // ----------------------------------------------------------
  "statistiker-leistungszeitraum-reset": async (page, o, g) => {
    await anfangLot(page);
    const auf = await zumSchirm(page, o, SCHIRM.rentab);
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };
    const panel = await rechnungPanelOeffnen(page);
    if (!panel.ok) return { statut: "BLOCKED", grund: panel.grund };
    await warten(800);

    let t = await rechnungZeilen(page);
    if (!t || !t.offen || !t.zeilen.length) {
      return { statut: "BLOCKED", lu: { tabelle: t }, grund: "le panneau 🗓 ne porte aucune ligne de Rechnung" };
    }
    // LA PRECONDITION SE FABRIQUE, ELLE NE S EMPRUNTE PAS. Une ligne qui
    // porte deja le bouton ↩ est une facture dont un HUMAIN a saisi la
    // periode (`darf && ov`, StatistikBereich.jsx l.788) : l effacer serait
    // sans retour a l ecran — la porte ne rend pas l ancienne valeur, elle ne
    // la laisse qu au Verlauf. L ancre ne prend donc QU une ligne vierge
    // (pastille « slate », aucune entree `regZeit`) et y pose elle-meme, en
    // octobre, la periode qu elle va defaire.
    const frei = t.zeilen.filter((z) => /slate/.test(z.statusKlassen));
    if (!frei.length) {
      return { statut: "BLOCKED",
        lu: { zeilen: t.zeilen.length, status: t.zeilen.map((z) => ({ nr: z.nr, status: z.status })) },
        grund: "aucune facture ne porte encore le Vorschlag automatique (pastille « slate ») : toutes les "
          + `${t.zeilen.length} ligne(s) portent une periode posee a la main par un humain, et la recette ne`
          + " defait pas une decision qu elle n a pas prise — la porte `rechnungZeitraumZuruecksetzen`"
          + " (repository.js l.418-441) retire la periode de la facture pour de bon" };
    }
    const kand = frei.slice().sort((a, b) => (zahl(a.betrag) || 0) - (zahl(b.betrag) || 0))[0];
    const vorbereitet = { noetig: true, ok: null, rechnung: kand.nr };
    // Des la premiere frappe, l entree existe : tout chemin de sortie qui ne
    // passe pas par le ↩ de la fonction doit la retirer.
    let geschrieben = false;
    const schluss = async (res) => {
      if (!geschrieben) return res;
      const w = await zeitraumEntfernen(page, o, kand.nr);
      const aufraeumen = w.ok
        ? { ok: true, was: w.schon_weg ? "rien a retirer (la fonction a deja rendu la ligne au Vorschlag)" : `periode preparatoire retiree de la Rechnung ${kand.nr}` }
        : { ok: false, grund: w.grund };
      const lu = { ...(res.lu || {}), aufraeumen };
      if (!w.ok) lu.warnung = `la periode preparatoire posee sur la Rechnung ${kand.nr} n a PAS pu etre retiree : ${w.grund}`;
      return { ...res, lu };
    };
    geschrieben = true;
    const v = await rechnungDatum(page, kand.i, 0, LZ_VON);
    if (!v.ok) return schluss({ statut: "BLOCKED", lu: { kand }, grund: v.grund });
    await warten(400);
    const b = await rechnungDatum(page, kand.i, 1, LZ_BIS);
    if (!b.ok) return schluss({ statut: "BLOCKED", lu: { kand }, grund: b.grund });
    await warten(700);
    const k = await rechnungKnopf(page, kand.i, "ok");
    if (!k.ok) return schluss({ statut: "BLOCKED", lu: { kand }, grund: `la periode preparatoire ne se confirme pas : ${k.grund}` });
    const bo = await frageAbwarten(page, 5);
    if (bo.ok) {
      const j = await frageBestaetigen(page, GRUND("Leistungszeitraum für den Nachweis setzen"));
      if (!j.ok) { await frageAbbrechen(page); return schluss({ statut: "BLOCKED", lu: { kand }, grund: j.grund }); }
    }
    const da = await warteBis(() => rechnungZeile(page, kand.nr),
      (x) => !!x.zeile && x.zeile.knoepfe.some((y) => /\bghost\b/.test(y.klassen)), { sekunden: 60, pas: 1000 });
    const ts = await toastsHolen(page).catch(() => []);
    vorbereitet.ok = da.ok;
    vorbereitet.toasts = ts.map((x) => x.text);
    if (!da.ok) {
      const sperre = ts.some((x) => istMonatssperre(x.text));
      return schluss({ statut: sperre ? "BLOCKED" : "FAIL", lu: { kand, vorbereitet },
        grund: sperre
          ? `impossible de poser la periode a defaire : « ${ts.map((x) => x.text).join(" | ")} »`
          : `la periode preparatoire n a pas pris sur la Rechnung ${kand.nr} : le geste « zurücksetzen » n a rien a defaire` });
    }
    const ziel = da.letzte.zeile;
    const nr = ziel.nr;
    const vorher = { von: ziel.von, bis: ziel.bis, status: ziel.status, klassen: ziel.statusKlassen };

    const klick = await rechnungKnopf(page, ziel.i, "ghost");
    if (!klick.ok) return schluss({ statut: "BLOCKED", lu: { nr, vorher }, grund: klick.grund });
    const boite = await frageAbwarten(page);
    if (!boite.ok) {
      return schluss({ statut: "FAIL", lu: { nr, vorher },
        grund: "« ↩ zurücksetzen » n a ouvert aucune boite de confirmation : la periode saisie a la main disparait de la facture, la fiche exige la question" });
    }
    if (!boite.letzte.hatEingabe) {
      await frageAbbrechen(page);
      return schluss({ statut: "FAIL", lu: { nr, frage: boite.letzte },
        grund: "la boite de « Leistungszeitraum zurücksetzen » ne demande AUCUN motif : la fiche et la porte (repository.js l.418-441) l exigent" });
    }
    const ja = await frageBestaetigen(page, GRUND("Leistungszeitraum zurücksetzen"));
    if (!ja.ok) { await frageAbbrechen(page); return schluss({ statut: "FAIL", lu: { nr, frage: boite.letzte }, grund: ja.grund }); }

    const zurueck = await warteBis(() => rechnungZeile(page, nr),
      (x) => !!x.zeile && /slate/.test(x.zeile.statusKlassen) && !x.zeile.knoepfe.some((b) => /\bghost\b/.test(b.klassen)),
      { sekunden: 60, pas: 1000 });
    const toasts = await toastsHolen(page).catch(() => []);
    if (!zurueck.ok) {
      const z = zurueck.letzte && zurueck.letzte.zeile;
      const sperre = toasts.some((x) => istMonatssperre(x.text));
      return schluss({ statut: sperre ? "BLOCKED" : "FAIL",
        lu: { nr, vorher, frage: boite.letzte, zeileDanach: z, toasts: toasts.map((x) => x.text) },
        grund: sperre
          ? `la porte refuse le retour au Vorschlag : « ${toasts.map((x) => x.text).join(" | ")} » — l ancienne periode touche un mois clos`
          : `la ligne ${nr} dit « ${z ? z.status : "ligne absente"} » au lieu de « Vorschlag (auto) » 60 s apres la confirmation` });
    }

    const neu = await neuLaden(page);
    let nachLaden = null;
    if (neu.ok) {
      const auf2 = await zumSchirm(page, o, SCHIRM.rentab);
      if (auf2.ok) {
        await rechnungPanelOeffnen(page);
        await warten(800);
        const r = await warteBis(() => rechnungZeile(page, nr), (x) => !!x.zeile, { sekunden: 30 });
        nachLaden = r.letzte && r.letzte.zeile ? r.letzte.zeile : null;
      }
    }
    if (!nachLaden || !/slate/.test(nachLaden.statusKlassen)) {
      return schluss({ statut: "FAIL",
        lu: { nr, vorher, sofort: zurueck.letzte.zeile, nachLaden, schreibungen: neu.schreibungen },
        grund: `le retour au Vorschlag automatique a ete relu a l ecran puis n a pas survecu au rechargement (lu : « ${nachLaden ? nachLaden.status : "ligne introuvable"} »)` });
    }

    return schluss({ statut: "PASS", lu: {
      rechnung: nr,
      vorbereitet,
      periodeVorher: vorher,
      frage: boite.letzte,
      motivPflicht: !!boite.letzte.hatEingabe,
      pastilleDanach: { text: zurueck.letzte.zeile.status, klassen: zurueck.letzte.zeile.statusKlassen },
      knopfVerschwunden: !zurueck.letzte.zeile.knoepfe.some((b) => /\bghost\b/.test(b.klassen)),
      vorschlagWieder: { von: nachLaden.von, bis: nachLaden.bis },
      nachRechargement: { status: nachLaden.status, klassen: nachLaden.statusKlassen },
      toasts: toasts.map((x) => x.text),
      schreibungen: neu.schreibungen,
      gewartet_s: zurueck.gewartet_s,
    } });
  },

  // ----------------------------------------------------------
  //  S153 · Rentabilität / Defizit-Analyse › Zeitraum wählen et trier.
  //  Fiche : `PeriodSwitch` — quatre boutons Tag/Woche/Monat/Jahr, la
  //  navigation ‹ ›, « Heute » ; le choix s ecrit dans `sessionStorage`
  //  (`statistik:periode`) et SURVIT a un F5 (correctif S76) ; le selecteur
  //  « Sortierung » (Gewinn/Erlös/Kosten/Marge/Name), Gewinn par defaut,
  //  deficit d abord. Aucun droit particulier : lecture pure. Un seul etat
  //  partage entre les quatre ecrans du module.
  //
  //  UNE LECTURE SE JOUE COMME UN GESTE : on va a l ecran, on pose le choix,
  //  et on relit ce que la fiche annonce. Ici, cinq faits :
  //   1. les quatre boutons prennent la classe `on` l un apres l autre, et le
  //      titre de la periode change avec eux ;
  //   2. ‹ recule, › ramene au meme titre, « Heute » revient au jour de
  //      l horloge ;
  //   3. le tri « Name » range les Baustellen dans l ordre alphabetique, le
  //      tri « Erlös » les range du plus gros au plus petit — on relit LES
  //      LIGNES du tableau, jamais la valeur du selecteur seule ;
  //   4. la Defizit-Analyse, autre ecran, affiche LA MEME periode : c est
  //      l etat partage que la fiche promet ;
  //   5. le choix survit a un rechargement complet de la page.
  //  La periode trouvee en arrivant est reposee a la fin : cette preference
  //  appartient a l onglet, pas a la recette.
  // ----------------------------------------------------------
  "statistiker-periode": async (page, o, g) => {
    await anfangLot(page);
    const auf = await zumSchirm(page, o, SCHIRM.rentab);
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };

    const start = await periodeLesen(page);
    if (!start) {
      return { statut: "BLOCKED",
        grund: "la barre de periode (.st-period) n est pas rendue sur l ecran Rentabilität : PeriodSwitch absent" };
    }
    if (start.knoepfe.length !== 4) {
      return { statut: "FAIL", lu: { start },
        grund: `la barre de periode porte ${start.knoepfe.length} bouton(s) au lieu des quatre que la fiche nomme (Tag/Woche/Monat/Jahr)` };
    }

    // 1. LES QUATRE PERIODES.
    const vier = [];
    for (let i = 0; i < 4; i++) {
      const k = await periodeKlick(page, i);
      if (!k.ok) return { statut: "FAIL", lu: { start, vier }, grund: k.grund };
      const gelesen = await warteBis(() => periodeLesen(page), (p) => !!p && p.aktivIndex === i, { sekunden: 20, pas: 400 });
      if (!gelesen.ok) {
        return { statut: "FAIL", lu: { start, vier, letzte: gelesen.letzte },
          grund: `le bouton de periode n° ${i} (« ${start.knoepfe[i].text} ») a ete clique mais la classe « on » reste sur « ${gelesen.letzte ? gelesen.letzte.aktiv : "—"} »` };
      }
      vier.push({ i, label: gelesen.letzte.aktiv, titel: gelesen.letzte.titel, gemerkt: gelesen.letzte.gemerkt });
    }
    const titelVerschieden = new Set(vier.map((v) => v.titel)).size;
    if (titelVerschieden < 2) {
      return { statut: "FAIL", lu: { vier },
        grund: `les quatre periodes rendent toutes le meme titre (« ${vier[0].titel} ») : le changement de periode ne change rien a l ancre affichee` };
    }

    // 2. LA NAVIGATION ‹ › ET « Heute », sur la semaine (la plus lisible).
    await periodeKlick(page, 1);
    await warteBis(() => periodeLesen(page), (p) => !!p && p.aktivIndex === 1, { sekunden: 15, pas: 400 });
    const wocheStart = await periodeLesen(page);
    const zurueckK = await periodeNavi(page, "zurueck");
    if (!zurueckK.ok) return { statut: "FAIL", lu: { wocheStart }, grund: zurueckK.grund };
    const zurueck = await warteBis(() => periodeLesen(page), (p) => !!p && p.titel !== wocheStart.titel, { sekunden: 20, pas: 400 });
    if (!zurueck.ok) {
      return { statut: "FAIL", lu: { wocheStart, letzte: zurueck.letzte },
        grund: `« ‹ » a ete clique et le titre de la periode reste « ${wocheStart.titel} »` };
    }
    await periodeNavi(page, "vor");
    const vor = await warteBis(() => periodeLesen(page), (p) => !!p && p.titel === wocheStart.titel, { sekunden: 20, pas: 400 });
    await periodeNavi(page, "heute");
    const heute = await warteBis(() => periodeLesen(page), (p) => !!p && p.titel === wocheStart.titel, { sekunden: 20, pas: 400 });

    // 3. LE TRI — relu dans les LIGNES, pas dans le selecteur.
    await periodeKlick(page, 3);   // Jahr : de quoi avoir des lignes a trier
    await warteBis(() => periodeLesen(page), (p) => !!p && p.aktivIndex === 3, { sekunden: 15, pas: 400 });
    const sortierungen = [];
    let tabelleLeer = false;
    for (const [wert, pruefe] of [
      ["name", (z) => z.map((r) => r.baustelle)],
      ["erloes", (z) => z.map((r) => zahl(r.erloes))],
    ]) {
      const s = await sortierungSetzen(page, wert);
      if (!s.ok) return { statut: "FAIL", lu: { sortierungen }, grund: s.grund };
      const t = await warteBis(async () => {
        const tt2 = await rentabTabelle(page);
        const p = await periodeLesen(page);
        return { tabelle: tt2, sortierung: p ? p.sortierung : null };
      }, (x) => x.sortierung === wert, { sekunden: 20, pas: 400 });
      const zeilen = t.letzte.tabelle ? t.letzte.tabelle.zeilen : [];
      if (!zeilen.length) { tabelleLeer = true; sortierungen.push({ wert, zeilen: 0, hinweis: "aucune Baustelle avec activite dans la periode" }); continue; }
      const werte = pruefe(zeilen);
      const geordnet = wert === "name"
        ? werte.every((x, i2) => i2 === 0 || String(werte[i2 - 1]).localeCompare(String(x), "de") <= 0)
        : werte.every((x, i2) => i2 === 0 || (werte[i2 - 1] != null && x != null && werte[i2 - 1] >= x));
      if (!geordnet) {
        return { statut: "FAIL", lu: { sortierungen, wert, werte },
          grund: `le tri « ${wert} » est pose (le selecteur le dit) mais les lignes du tableau ne suivent pas cet ordre : ${JSON.stringify(werte.slice(0, 8))}` };
      }
      sortierungen.push({ wert, zeilen: zeilen.length, ersteZeile: zeilen[0].baustelle, geordnet: true });
    }
    // Le tri revient au defaut de la maison.
    await sortierungSetzen(page, "gewinn");
    await warten(600);

    // 4. LE MEME ETAT SUR L AUTRE ECRAN.
    await periodeKlick(page, 2);   // Monat : un titre bien distinct
    const monat = await warteBis(() => periodeLesen(page), (p) => !!p && p.aktivIndex === 2, { sekunden: 20, pas: 400 });
    if (!monat.ok) return { statut: "FAIL", lu: { vier }, grund: "la periode « Monat » ne prend pas sur l ecran Rentabilität" };
    const aufDef = await zumSchirm(page, o, SCHIRM.defizit);
    let geteilt = null;
    if (aufDef.ok) {
      const d = await warteBis(() => periodeLesen(page), (p) => !!p, { sekunden: 20, pas: 500 });
      geteilt = d.letzte;
    }

    // 5. LA SURVIE A UN F5 (correctif S76).
    const neu = await neuLaden(page);
    let nachLaden = null;
    if (neu.ok) {
      const auf2 = await zumSchirm(page, o, SCHIRM.rentab);
      if (auf2.ok) {
        const r = await warteBis(() => periodeLesen(page), (p) => !!p, { sekunden: 25, pas: 500 });
        nachLaden = r.letzte;
      }
    }
    const ueberlebt = !!nachLaden && nachLaden.aktivIndex === 2;

    // REMISE EN ETAT : la preference de l onglet retrouve sa valeur d arrivee.
    let zurueckGesetzt = null;
    if (start.aktivIndex >= 0) {
      await periodeKlick(page, start.aktivIndex);
      const r = await warteBis(() => periodeLesen(page), (p) => !!p && p.aktivIndex === start.aktivIndex, { sekunden: 20, pas: 400 });
      zurueckGesetzt = r.ok ? r.letzte.aktiv : null;
    }

    if (!ueberlebt) {
      return { statut: "FAIL",
        lu: { start, vier, nachLaden, gemerktNachLaden: nachLaden ? nachLaden.gemerkt : null },
        grund: `la periode « Monat » a ete posee puis la page rechargee : l ecran revient sur « ${nachLaden ? nachLaden.aktiv : "ecran introuvable"} » — le correctif S76 (sessionStorage « statistik:periode ») ne tient pas` };
    }

    return { statut: "PASS", lu: {
      startPeriode: start.aktiv,
      vierPerioden: vier,
      navigation: {
        wocheTitel: wocheStart.titel,
        zurueckTitel: zurueck.letzte.titel,
        vorZurueckGleich: vor.ok,
        heuteGleich: heute.ok,
      },
      sortierung: { optionen: start.sortOptionen, geprueft: sortierungen, tabelleLeer },
      geteilterZustand: geteilt
        ? { schirm: "Defizit-Analyse", aktiv: geteilt.aktiv, titel: geteilt.titel,
            gleichWieRentab: geteilt.aktivIndex === 2 }
        : { schirm: "Defizit-Analyse", erreicht: false },
      nachRechargement: { aktiv: nachLaden.aktiv, titel: nachLaden.titel, gemerkt: nachLaden.gemerkt },
      ueberlebtF5: ueberlebt,
      zurueckGesetztAuf: zurueckGesetzt,
      schreibungen: neu.schreibungen,
    } };
  },

  // ----------------------------------------------------------
  //  S153 · Rentabilität › Exports (PDF/Excel Premium, CSV, DATEV).
  //  Fiche : cinq boutons — « PDF », « Excel », « CSV », « DATEV Buchungen »,
  //  « DATEV Lohn » (l.1046-1055). Aucune garde de role sur le bouton :
  //  tout profil qui atteint l onglet exporte ce qu il voit. Rien n est
  //  ecrit dans l app : ce sont des telechargements locaux, et AUCUNE ligne
  //  de Verlauf n est posee (lecture, pas ecriture).
  //
  //  CE QU ON PEUT RELIRE, ET CE QU ON NE PEUT PAS. Un fichier tombe dans le
  //  dossier de telechargement du navigateur : ce n est pas l ecran, et ce
  //  lot n ouvre aucun systeme de fichiers. L EFFET lisible a l ecran est le
  //  toast que l app pose elle-meme, et il dit trois choses differentes
  //  (fiche, « Bords ») : « … exportiert » quand le fichier est fabrique,
  //  « Export fehlgeschlagen » quand il echoue, « Keine Lohn-Daten im
  //  Zeitraum » / « Keine Buchungen im Zeitraum » quand la periode affichee
  //  est vide. La recette pose donc la periode sur « Jahr » (le tableau
  //  porte alors des lignes, et on le VERIFIE avant de cliquer), puis elle
  //  exige des cinq boutons un toast qui n est pas un echec. Un bouton
  //  cliqué sans toast n est pas un export : c est un clic.
  // ----------------------------------------------------------
  "statistiker-rentab-export": async (page, o, g) => {
    await anfangLot(page);
    const auf = await zumSchirm(page, o, SCHIRM.rentab);
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };

    const start = await periodeLesen(page);
    if (start && start.aktivIndex !== 3) {
      await periodeKlick(page, 3);   // Jahr : la periode la plus large
      await warteBis(() => periodeLesen(page), (p) => !!p && p.aktivIndex === 3, { sekunden: 20, pas: 400 });
    }
    const tabelle = await rentabTabelle(page);
    const zeilen = tabelle ? tabelle.zeilen.length : 0;

    const knoepfe = await exportKnoepfe(page);
    if (!knoepfe) {
      return { statut: "BLOCKED", grund: "la section 📈 RENTABILITÄT JE BAUSTELLE n est pas rendue sur l ecran" };
    }
    if (knoepfe.length < 5) {
      return { statut: "FAIL", lu: { knoepfe, zeilen },
        grund: `l en-tete 📈 porte ${knoepfe.length} bouton(s) d export au lieu des cinq que la fiche nomme (PDF, Excel, CSV, DATEV Buchungen, DATEV Lohn)` };
    }

    const NAMEN = ["PDF", "Excel", "CSV", "DATEV Buchungen", "DATEV Lohn"];
    const ergebnisse = [];
    for (let i = 0; i < 5; i++) {
      await toastsHolen(page).catch(() => []);
      const k = await exportKlick(page, i);
      if (!k.ok) { ergebnisse.push({ i, name: NAMEN[i], label: knoepfe[i].text, ok: false, grund: k.grund, toasts: [] }); continue; }
      // Le PDF et l Excel fabriquent un document complet : on laisse le temps
      // au fait, on ne devine pas une duree (REZEPTE §7.7).
      const gesagt = await warteBis(() => toastsHolen(page).catch(() => []), (l) => l.length > 0, { sekunden: 45, pas: 700 });
      const texte = (gesagt.letzte || []).map((t) => t.text);
      const fehler = texte.some((t) => /fehlgeschlagen/i.test(t));
      const leer = texte.some((t) => /Keine .* im Zeitraum/i.test(t));
      ergebnisse.push({ i, name: NAMEN[i], label: knoepfe[i].text, titel: knoepfe[i].titel,
        ok: gesagt.ok && !fehler, fehler, leer, toasts: texte, gewartet_s: gesagt.gewartet_s });
      await warten(800);
    }

    const stumm = ergebnisse.filter((r) => !r.toasts.length);
    const kaputt = ergebnisse.filter((r) => r.fehler);
    const leerDoch = ergebnisse.filter((r) => r.leer);

    // On repose la periode d arrivee : cette preference appartient a l onglet.
    if (start && start.aktivIndex >= 0 && start.aktivIndex !== 3) {
      await periodeKlick(page, start.aktivIndex);
      await warteBis(() => periodeLesen(page), (p) => !!p && p.aktivIndex === start.aktivIndex, { sekunden: 20, pas: 400 });
    }

    if (kaputt.length) {
      return { statut: "FAIL", lu: { zeilen, ergebnisse },
        grund: `${kaputt.length} export(s) rendent « Export fehlgeschlagen » : ${kaputt.map((r) => r.name).join(", ")}` };
    }
    if (stumm.length) {
      return { statut: "FAIL", lu: { zeilen, ergebnisse },
        grund: `${stumm.length} bouton(s) d export ne disent RIEN en 45 s (ni succes, ni echec, ni periode vide) : ${stumm.map((r) => r.name).join(", ")}`
          + " — un bouton clique sans effet lisible n est pas un export" };
    }
    if (leerDoch.length && zeilen > 0) {
      return { statut: "FAIL", lu: { zeilen, ergebnisse, summe: tabelle ? tabelle.summe : null },
        grund: `${leerDoch.map((r) => r.name).join(", ")} dit « Keine … im Zeitraum » alors que le tableau de la MEME periode porte ${zeilen} Baustelle(n)` };
    }

    return { statut: "PASS", lu: {
      periode: "Jahr",
      baustellenImZeitraum: zeilen,
      summe: tabelle ? tabelle.summe : null,
      knoepfe: knoepfe.map((k) => k.text),
      exporte: ergebnisse.map((r) => ({ name: r.name, label: r.label, toasts: r.toasts, gewartet_s: r.gewartet_s })),
      keinVerlauf: "aucune trace attendue : la fiche dit qu un export est une lecture, pas une ecriture",
      periodeZurueck: start ? start.aktiv : null,
    } };
  },
};

// ============================================================
//  CE QUE LA LECTURE DU CODE A FAIT APPARAITRE, ET QUI N EST PAS CORRIGE ICI
//  (une recette ne touche pas a l application — REZEPTE §4.4).
//
//  1. `RechnungZeitraumVorschlag`, StatistikBereich.jsx l.687 et 775-777 :
//     les DEUX champs de date d une facture ecrivent `state:finanzen` a
//     chaque frappe (`setZ` appelle `setFin` directement), SANS passer par
//     `statistikRepository.rechnungZeitraumSetzen`, donc sans garde du mois
//     clos, sans motif et sans ligne de Verlauf. Et cette ecriture SUFFIT a
//     deplacer l argent : `buildGeld` (lib/geld.js l.216) ne regarde que
//     `F.regZeit[r.nr]` et son `von`/`bis` — jamais `akzeptiert`. L Erlös
//     d une facture change donc de chantiers DES la frappe, et le bouton
//     « ✓ Übernehmen » ne fait que poser l etiquette « übernommen » sur un
//     fait deja accompli. L en-tete du composant promet pourtant l inverse
//     en toutes lettres : « L'écran n'écrit `setFin` QUE si la porte a dit
//     oui ». La recette en prend acte, mesure l effet et ne contourne rien —
//     mais elle en tire une consequence : puisque la frappe elle-meme deplace
//     l argent, les deux ancres du Leistungszeitraum ne frappent QUE sur une
//     facture encore vierge, et retirent leur entree sur tous leurs chemins de
//     sortie. Une facture dont un humain a saisi la periode n est jamais
//     touchee : les deux ancres rendent BLOCKED quand il n existe plus aucune
//     ligne vierge.
//
//  2. `ZuordnungTab`, StatistikBereich.jsx l.451-484 : « ↩ Alle Zuordnungen
//     zurücksetzen » est un geste du TOUT, alors que son voisin « ablehnen »
//     a recu une variante sur SELECTION le 04.09 (l.492-522) et que les
//     cases a cocher sont deja rendues. Defaire N imputations d argent sans
//     pouvoir en choisir aucune est exactement l asymetrie que le commentaire
//     de la l.442 reproche a l etat d avant, dans l autre sens. C est ce qui
//     oblige cette recette a photographier LES DEUX files, a refuser de jouer
//     tant qu une decision ne serait pas reposable, puis a tout reposer carte
//     par carte — sans jamais employer un bouton de masse pour restaurer.
//
//  3. `ZuordnungTab`, StatistikBereich.jsx l.620-626 : la cible d une
//     Zuordnung (`→ Baustelle`) et la provenance de la decision (auteur,
//     date, dans un `<span class="fns">`) vivent dans le MEME noeud
//     `.kf-item-g`. Un lecteur qui prend le texte de la ligne lit
//     « Baustelle · Anna Muster · 24.07.2026 » et croit tenir un nom de
//     chantier. La recette clone le noeud et en retire `.fns` ; l ecran, lui,
//     gagnerait a porter la cible dans son propre element.
// ============================================================
