// Suppression centrale d'une Baustelle dans tous les sidecars KV.
// Le plan est la source d'identite : un chantier nomme est supprime dans toutes
// ses occurrences hebdomadaires. Les index de Kasten restants sont reindexes,
// afin que LN, fichiers, factures et notifications continuent de viser la bonne
// carte. Un audit minimal est conserve, sans conserver les donnees supprimees.
import { sGet, sSet, sSeriell, DEMO, istGlobalDemo, frischGelesen } from "./storage.js"; import { leseFehlerFuer } from "./leseFehler.js"; import { mitLoeschGeste, loeschGesteSchreiben, LOESCH_IDS } from "./dokument/loeschGeste.js"; import { listenFormen, fehlendeEintraege } from "./schrumpfRefus.js";   // EXT-19 (3.5.2) · 3.5.4 : les clés de la Listen-Wache
import { FILEINDEX_KEY } from "./fileindex.js"; import { positionsUmbau } from "./umzug/d6Ziele.js"; import { weekLabel } from "./dates.js";
import { logEreignis, verlaufAkteur } from "./verlauf.js";
import { clean, slug } from "./format.js"; import { ortNachSid } from "./zelleSid1224.js";
import { queryClient } from "../data/queryClient.js";
import { blockHatEinsatz, aktiveBaustellenNamen } from "./woche.js";
import { DUPLIKATION_SCHICHT_SPEICHER, ZEILE_EINSATZ_SPEICHER } from "./schichtSpeicher.js";
// S77 (05.09.2026) : « ce qui est encore dehors » se compte avec l'autorite du
// module Materiel, jamais avec une seconde arithmetique recopiee ici.
import { MAT_ABGANG, mengeZahl } from "../modules/material/logic.js";
import { BACKUP_KEYS, sammleBackupSicher, AUTO_RESET_BACKUP_KEY } from "./backup.js"; import { fotoMitNotiz, standMitNotizWennAn } from "./kaskadeFotoH3.js";   // F8 (14.11.2026) : collé ici exprès, pour ne pas décaler les numéros de ligne que src/diagnose/gate-sweep.json cite (:3033, :3077, :3078)
import { planungRepository, wochenLesen } from "../data/repositories/planung.js";
// n°370 : la porte du blob ne laisse plus passer les champs de paie.
import { ohneLohnTeil } from "./lohnsaetze.js";
// Ronde ABC (04.09.2026) — LA CASCADE DEMANDE ENFIN QUI PARLE. Voir `darfKaskade`.
import { istProfil, darfSchreiben, schreibRechteAktuell } from "./roles.js"; import { hatRecht } from "./rechte.js";   // QCM C8 (30.10.2026) : la cascade lit SON droit, plus `istAdmin`
// S77 (05.09.2026), moitie DOCUMENTS : les pieces classees ne se detruisent
// pas, elles s'archivent — et c'est « Dateien & Postfach » qui archive
// (decision 18 du 05.09). Aucune logique d'archive n'est recopiee ici : la
// cascade rassemble les pieces et appelle LA porte.
import { dateienRepository } from "../modules/dateien/repository.js";
// R3.3 · Inhaber-Entscheid : Kasten löschen darf LN nicht umnummerieren.
import { lnUmnummerierung, lnUmnummerierungText, hatStand as dokumentHatStand } from "../modules/ln/kastenNummern.js";
import { zustandSetzen, Z_ARCHIVIERT } from "./dokument/objekt.js";
// 05.09.2026 · S33 bord (2) / S77 bord (3) — L'ATOMICITE DE LA CASCADE.
import { kaskadeId, absichtSchreiben, zweigErledigt, zweigGescheitert,
  absichtSchliessen, kaskadeLaeuftHier, offeneKaskaden, kaskadeLesen, offeneZweige, sperrendeAbsichten } from "./kaskade-journal.js";

export const BAUSTELLE_DELETE_AUDIT_KEY = "state:baustelle_delete_audit";

// ============================================================
//  05.09.2026 · S33 bord (2) — « AU RETOUR, LA CASCADE EST SOIT ENTIERE SOIT
//  NULLE, JAMAIS A MOITIE » ; S77 bord (3) — « F5 pendant la cascade :
//  l'etat final est coherent, pas a moitie fait ».
//
//  LES CINQ BRANCHES, dans l'ordre ou elles s'executent. Elles etaient — et
//  restent — best-effort et SEQUENTIELLES : une coupure entre deux d'entre
//  elles laissait la suppression a moitie faite, sans que rien nulle part ne
//  le sache. Elles sont desormais NOMMEES, et le journal de cascade
//  (`lib/kaskade-journal.js`) porte l'intention avant la premiere et la
//  ferme apres la derniere.
//
//   · chat       — les fils deplaces/vides (`chat:konv:*`), hors du lot
//   · dateien    — les binaires detruits (`file:<id>` a null)
//   · dateiindex — leurs lignes d'index (R21)
//   · speicher   — LE LOT : les ~40 magasins, `lotSchreiben`
//   · glocke     — la cloche `material` (S77), APRES la purge de notifv2
// ============================================================
export const KASKADE_ART_BAUSTELLE = "baustelle_geloescht";
// 12.09.2026 — LA SIXIÈME BRANCHE, « tabellen ». Les cinq premières vivent
//  entièrement dans le magasin. Depuis les migrations du jour, la même donnée
//  vit aussi dans deux cent vingt-cinq tables : trente-trois colonnes y
//  pointent vers un chantier par son identifiant, et vingt-six le portent par
//  son NOM en texte libre. Un chantier supprimé y survivait donc
//  nominativement, et le jour de la bascule le statisticien aurait retrouvé
//  des coûts imputés à un chantier effacé six mois plus tôt.
//  POURQUOI UNE BRANCHE ET NON UN APPEL DE PLUS. Le journal d'intention de ce
//  fichier rend la cascade rejouable, et sa loi est qu'au retour elle est soit
//  entière soit nulle. Nommer la branche fait profiter le second étage de cette
//  loi, au lieu d'inventer une seconde atomicité à côté.
export const KASKADE_ZWEIGE = ["chat", "dateien", "dateiindex", "speicher", "glocke", "tabellen"];

// ============================================================
//  04.09.2026, ronde ABC — LA PLUS GROSSE SUPPRESSION DE LA MAISON N'AVAIT
//  PAS DE GARDE DE ROLE (liste B, [lib] : « baustelleCascade sans role —
//  garde = le menu »).
//
//  CE QUI ETAIT MESURE. Les deux portes de ce fichier ne recevaient QUE
//  `{wer, grund}` — un NOM, jamais un DROIT. Le seul garde etait l'ecran
//  d'ou l'on part : `DISPO_ALLOW` pour l'Einsatzplanung, `diagnose` pour le
//  nettoyage des orphelins. Un menu n'est pas un droit : la fonction, elle,
//  supprime dans ~50 magasins, detruit les binaires et leurs lignes d'index,
//  et — pour `verwaisteBaustellendatenBereinigen` — l'a deja fait sur 215
//  chantiers REELS d'une seule pression (n°122, en-tete plus bas).
//
//  LA REGLE POSEE, et sa limite dite en toutes lettres :
//   ① un `drole` DECLARE qui n'est pas l'administration (istAdmin : master
//     ou chefin, n°304) est REFUSE, et le refus laisse une ligne de Verlauf
//     (akteur, vorher, nachher, grund) — un « non » muet est un mensonge.
//   ② un `drole` NON DECLARE n'invente pas un droit qu'on n'a pas demande :
//     l'appelant se comporte comme avant, et l'audit porte
//     `rolleGeprueft:false` — l'etat est NOMME, jamais dissimule.
//  ② est une etape, pas un repos : tant qu'un ecran ne declare pas son role,
//  son garde reste son menu. Les lignes exactes a poser dans les trois
//  appelants (App.jsx, SaatPanel.jsx, DiagnoseView.jsx) sont rendues dans
//  `offen` — dont la seule qui change un droit reel : l'Einsatzleitung
//  supprime aujourd'hui un chantier depuis l'Einsatzplanung, et lui passer
//  son `drole` le lui retirerait. Ce fichier ne tranche pas cela dans le dos
//  de Proprietaire : il pose la porte, l'ecran declare quand la decision est prise.
// ============================================================
/** Ce role a-t-il le droit de declencher une cascade ? Rendu :
 *  `{ok, geprueft, grund}` — `geprueft:false` quand l'appelant n'a rien
 *  declare (l'etat d'avant, nomme au lieu d'etre tu). */
export function darfKaskade(drole) {   // QCM C8 · Inhaber 30.10.2026 (QCM-2026-10-30.md) : « Droit séparé, donné aux mêmes profils qu'aujourd'hui, puis vous ajustez » — le juge n'est plus `istAdmin` (sonder.vollzugriff) mais SON droit, semé par 20261031137000 depuis les porteurs actuels de sonder.vollzugriff ; le code `grund` reste celui d'avant
  if (drole === null || drole === undefined || drole === "")
    return { ok: false, geprueft: false, grund: "rolle_nicht_erklaert" };   // H1.1 · hotfix 06.11.2026 (audit prod) : aucun rôle connu = REFUS ; l'appelant muet est jugé sur le rôle de la SESSION (`kaskadeRolle`, juste dessous)
  return istProfil(drole) && hatRecht("sonder.baustelle_ueberall_loeschen", drole)   // FEHLER 43 : le droit en LITTÉRAL, et l'en-tête de darfKaskade en tête de ligne (:99) — gate-sweep (hilfsFunktionen, rechtePrueferVon) ne lit une fonction qu'en début de ligne
    ? { ok: true, geprueft: true, grund: null }
    : { ok: false, geprueft: true, grund: "keine_verwaltungsrolle" };
} export const KASKADE_RECHT = "sonder.baustelle_ueberall_loeschen";   // le nom du droit pour les bancs et l'écran — le même littéral qu'à :102 (banc c8-kaskade-im-gate-sweep)
/** Le mot que l'ecran montre — un seul, pour qu'il ne vieillisse pas ailleurs. */
export const KASKADE_SPERRWORT = "Zum vollständigen Löschen einer Baustelle fehlt das Recht „Baustelle überall löschen“.";
// ============================================================
//  H1.1 · HOTFIX 06.11.2026 (audit prod, lot H1) — LE RÔLE INCONNU EST UN
//  REFUS, ET L'APPELANT MUET EST JUGÉ SUR LA SESSION.
//  Les trois appelants (App.jsx, SaatPanel.jsx, DiagnoseView.jsx) ne passent
//  aucun `drole` : `darfKaskade(null)` rendait `ok:true` et la plus grosse
//  suppression de la maison partait sans juge (② de l'en-tête ci-dessus).
//  Sans toucher ces appelants (fichiers fixes), la cascade lit ici le rôle de
//  la session (`verlaufAkteur().drole`). Aucun droit n'est créé, retiré ni
//  changé : « Baustelle überall löschen » reste où l'Inhaber l'a semé
//  (20261031137000 : master, chefin, administrator) — mais il est désormais
//  DEMANDÉ. Conséquence dite, pas tue : l'Einsatzleitung, qui supprimait de
//  fait une Baustelle entière parce que personne ne déclarait son rôle, reçoit
//  `KASKADE_SPERRWORT` ; lui rendre ce geste est un Haken de l'écran des
//  droits (décision de Proprietaire, l.88-94), pas une ligne de code.
//  Une LIGNE de la semaine (`bis`, sans nom — Wortlaut 435) ne supprime pas
//  « überall » : elle se juge au droit d'écrire la planification, celui-là
//  même qui arme le bouton (`DISPO_PLAN_SCHREIBT`) — rien n'est retiré.
//  DEMO (DEMO, istGlobalDemo()) sans aucun rôle : comme avant, `geprueft:false`
//  dit à l'audit (même règle « DEMO inchangé » que le verrou et la Vorprüfung).
// ============================================================
export const KASKADE_OHNE_ROLLE = "Löschen abgebrochen: Für diese Sitzung ist keine Rolle bekannt. Es wurde nichts gelöscht.";
export const KASKADE_ZEILE_SPERRWORT = "Zum Löschen dieser Zeile fehlt das Schreibrecht für die Einsatzplanung.";
const kaskadeRolle = (drole) => clean(drole) || clean((verlaufAkteur() || {}).drole) || null;
function kaskadeRechtFuer(plan, drole) {
  const nurZeile = !!plan && !plan.alles && !planNamen(plan).length;
  if (!nurZeile) return darfKaskade(drole);
  if (!drole) return { ok: false, geprueft: false, grund: "rolle_nicht_erklaert", nurZeile };
  return istProfil(drole) && darfSchreiben("plan", drole, schreibRechteAktuell())
    ? { ok: true, geprueft: true, grund: null, nurZeile }
    : { ok: false, geprueft: true, grund: "kein_planrecht", nurZeile };
}
const kaskadeSperrwort = (recht) => (recht && recht.grund === "rolle_nicht_erklaert" ? KASKADE_OHNE_ROLLE
  : recht && recht.nurZeile ? KASKADE_ZEILE_SPERRWORT : KASKADE_SPERRWORT);
/** Le refus, trace puis jete. La trace passe AVANT le jet : un refus qu'on
 *  n'a pas pu dire reste un refus, mais il ne disparait pas du journal.
 *  `stumm` : l'aperçu d'une reprise (une LECTURE) refuse sans écrire. */
async function kaskadeVerweigern(aktion, { wer, drole, ziel, grund, wort = KASKADE_SPERRWORT, stumm = false }) {
  if (!stumm) try {
    await logEreignis({ domaene: "planung", aktion, akteur: wer, rolle: drole || null,
      grund: grund || wort,
      vorher: "steht", nachher: "steht",
      details: { drole: drole || null, ziel: ziel || null, verweigert: true } });
  } catch { /* la cloche ne rend pas le refus moins vrai */ }
  const e = new Error(wort);
  e.verweigert = true; e.drole = drole || null;
  throw e;
}
const norm = (v) => clean(v).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const blockTitel = (b) => clean((b && b.titles || []).find(Boolean));

// Wortlaut 435 (07.10.2026) : « on doit pouvoir löschen une ligne ». Sans
// nom de Baustelle, le plan vise UNE semaine et une LISTE de Kasten (`bis`,
// les Spuren d'une ligne), pas seulement un index : la Baustelle reste dans
// les autres semaines, et ses magasins par nom ne sont pas touches.
export function baustellenLoeschplan(weeks = [], { weekTag, bi, bis = [], baustelle, baustellen: mehrere = [], alles = false } = {}) {
  const ziel = norm(baustelle);
  const ziele = new Set([ziel, ...(mehrere || []).map(norm)].filter(Boolean));
  const indizes = new Set([bi, ...(bis || [])].filter((n) => Number.isInteger(n) && n >= 0));
  const refs = [];
  const maps = new Map();
  const neuWeeks = (weeks || []).map((w, wi) => {
    const alte = w.blocks || [];
    const entfernen = new Set();
    alte.forEach((b, oldBi) => {
      const gleich = alles || (ziele.size ? ziele.has(norm(blockTitel(b))) : (w.tag === weekTag && indizes.has(oldBi)));
      if (gleich) {
        entfernen.add(oldBi);
        refs.push({ weekTag: w.tag, wi, bi: oldBi, key: `${w.tag}|${oldBi}`, titel: blockTitel(b),
          anrs: [...new Set((b.days || []).map((d) => clean(d && d.anr)).filter(Boolean))] });
      }
    });
    const indexMap = new Map(); let next = 0;
    alte.forEach((_, oldBi) => { if (!entfernen.has(oldBi)) indexMap.set(oldBi, next++); });
    maps.set(w.tag, { wi, entfernen, indexMap });
    return entfernen.size ? { ...w, blocks: alte.filter((_, i) => !entfernen.has(i)) } : w;
  });
  // Wortlaut 435 : vise par INDEX (une ligne, une semaine), le plan ne porte
  // AUCUN nom. Sinon les magasins tenus par nom (Material/QR, Dateien,
  // Zuordnungen) partiraient pour une Baustelle qui vit encore ailleurs.
  // Un index seul (`bi`, la forme d'avant) garde ses noms : les lignes d'index
  // des fichiers tenues par nom partent avec lui (r21). Seule la LISTE `bis`
  // d'une ligne (435) est muette sur le nom.
  const nachName = alles || ziele.size > 0 || !(Array.isArray(bis) && bis.length > 0);
  const namen = nachName
    ? [...new Set([...refs.map((r) => clean(r.titel)), ...(mehrere || []).map(clean)].filter(Boolean))]
    : [];
  if (nachName && clean(baustelle) && !namen.some((x) => norm(x) === ziel)) namen.push(clean(baustelle));
  return { baustelle: clean(baustelle), baustellen: namen, alles: !!alles, refs, maps, weeks: neuWeeks, quellWochen: weeks || [] };
}

// ============================================================
//  R3.4 · 27.10.2026 · P1 — LE PLAN DE SUPPRESSION VOIT TOUTES LES SEMAINES.
//  Prod 27.10 (« ( FSG ) Karlsruhe ») : le geste ne connaissait que les
//  semaines chargées à l'écran. La Baustelle restait dans les semaines hors
//  fenêtre (copie KV), et leurs magasins `<semaine>|<bi>` n'étaient pas
//  renumérotés. Pour une suppression PAR NOM, les semaines absentes de
//  l'écran sont lues ici (sans toucher la base de fusion de l'écran) ; le plan
//  porte alors `quellWochen` (toutes) et `ausserhalb` (les étiquettes hors
//  écran) — la cascade écrit ces semaines-là elle-même, après son lot
//  (`baustelleSidecarsLoeschen`, corps unique), l'écran écrit les siennes comme avant.
//  Une semaine illisible arrête tout AVANT la première écriture (`stopp`) :
//  un plan partiel renumérote faux.
//  Une ligne (`bis`) ou un index seul ne visent qu'une semaine : rien n'est lu.
// ============================================================
export const KASKADE_WOCHEN_UNLESBAR = "Nicht alle Planwochen konnten gelesen werden";
export async function baustellenLoeschplanAlle(weeks = [], optionen = {}) {
  const fenster = Array.isArray(weeks) ? weeks.filter(Boolean) : [];
  const nachName = !optionen.alles && (clean(optionen.baustelle) || (optionen.baustellen || []).some((x) => clean(x)));
  let ausserhalbWochen = [];
  if (nachName) {
    const bekannt = new Set(fenster.map((w) => w.tag));
    const tags = [...new Set(((await planungRepository.listWeeks()) || []).filter((t) => t && !bekannt.has(t)))];
    if (tags.length) {
      const gelesen = await wochenLesen(tags, { basis: false });
      const fehlt = tags.filter((_, i) => !gelesen[i]);
      // Le refus est RENDU, pas jeté : l'écran le dit avant la question (`plan.stopp`).
      if (fehlt.length) return { ...baustellenLoeschplan([], {}), quellWochen: fenster, ausserhalb: [],
        unlesbar: fehlt, stopp: `${KASKADE_WOCHEN_UNLESBAR} (${fehlt.join(", ")}). Es wurde nichts gelöscht.` };
      ausserhalbWochen = gelesen.map((w, i) => ({ ...w, tag: w.tag || tags[i] }));
    }
  }
  const quellWochen = [...fenster, ...ausserhalbWochen];
  const plan = baustellenLoeschplan(quellWochen, optionen);
  plan.quellWochen = quellWochen;
  plan.ausserhalb = ausserhalbWochen.map((w) => w.tag);
  // P2 + P4 : le mois clos et le refus du serveur se disent AVANT la question,
  //  et le dialogue montre ce que les tables perdraient (`zaehlung`).
  if (nachName) {
    // HOTFIX 06.11.2026 (incident staging, point 1) — LE VERROU SE LIT ICI, PAR SA
    //  PORTE, ET SON ILLISIBILITÉ ARRÊTE. La vue (`kaskadeVorschau`) n'est qu'un
    //  appui : une vue tombée se taisait, et le dialogue partait sans verrou lu.
    try {
      const zu = await kaskadeLohnmonateGesperrt(plan);
      if (zu.length) { plan.lohnmonate = zu; plan.stopp = lohnmonatSatz(zu); return plan; }
    } catch (e) { plan.lohnmonateUnlesbar = true; plan.stopp = clean(e && e.message) || KASKADE_LOHNMONAT_UNLESBAR; return plan; }
    const v = await kaskadeVorschau(plan);
    plan.vorschau = v;
    if (v.gesperrt.length) { plan.lohnmonate = v.gesperrt; plan.stopp = lohnmonatSatz(v.gesperrt); }
    else if (v.verweigert) plan.stopp = `Löschen abgebrochen: ${v.verweigert}. Es wurde nichts gelöscht.`;
    plan.zaehlung = vorschauText(v);
  }
  return plan;
}

const refTexte = (v) => {
  if (v == null) return "";
  try { return norm(typeof v === "string" ? v : JSON.stringify(v)); } catch { return ""; }
};
const planNamen = (plan) => [...new Set([plan && plan.baustelle, ...((plan && plan.baustellen) || [])]
  .map(norm).filter(Boolean))];
// Matching plein-texte PRUDENT (notifications) : mot entier + nom ≥ 4 caractères.
// Un simple substring supprimerait tout enregistrement dont le JSON contient le
// nom n'importe où (« Mainz » ⊂ « Mainzer Landstraße » dans une adresse MA…).
const enthaeltBaustelle = (v, plan) => {
  const text = refTexte(v);
  if (!text) return false;
  return planNamen(plan).some((name) => {
    if (name.length < 4) return false;
    const esc = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(`(^|[^a-z0-9])${esc}([^a-z0-9]|$)`).test(text);
  });
};
// Matching STRICT par champs métier (baustelle / bauvorhaben / baustellen[]),
// récursif — la voie normale pour purger les enregistrements d'un chantier.
const hatBaustellenFeld = (v, plan) => {
  const namen = planNamen(plan);
  if (!namen.length) return false;
  for (const wert of sammleBaustellenWerte(v)) if (namen.includes(norm(wert))) return true;
  return false;
};
const istBaustelle = (v, plan) => {
  const value = norm(v);
  return !!(value && planNamen(plan).includes(value));
};
const istEntfernteRef = (weekTag, bi, plan) => {
  const m = plan.maps.get(String(weekTag || ""));
  return !!(m && m.entfernen.has(Number(bi)));
};

// ============================================================
//  R3.4 · 27.10.2026 · P1 — LES DOCUMENTS DU KASTEN NE GLISSENT PLUS AU VOISIN.
//  `state:dokumente` range chaque fiche sous la clef de position
//  `<semaine>|<bi>` de son Kasten. La cascade ne la touchait pas : après la
//  renumérotation, la fiche du Kasten supprimé désignait celui qui prenait
//  sa place, et le brouillon d'un Kasten suivant le Kasten d'après.
//   · fiche du Kasten supprimé (ou portant le nom du chantier) : avec un
//     Stand, elle passe `archiviert` et quitte la position (`entfallen:<clef>`,
//     la clef d'origine reste lisible) — « klassierte Dokumente werden
//     archiviert » ; sans Stand (brouillon dérivé du plan), elle part ;
//   · fiche d'un Kasten qui recule : elle le SUIT (nouvelle clef).
//  Une fiche avec Stand derrière le Kasten supprimé n'arrive ici qu'en
//  reprise : le geste a refusé avant (R3.3, `lnUmnummerierung`).
//  Rend la liste à écrire, ou la liste lue telle quelle (le lot ne l'envoie
//  alors pas : `unveraendertBleibt`).
// ============================================================
function dokumenteNachKasten(liste, plan, { wer = "", grund = "", removed = [] } = {}) {
  if (!Array.isArray(liste)) return liste;
  const jetzt = new Date().toISOString();
  let geaendert = false;
  const neu = [];
  for (const dok of liste) {
    if (!dok || typeof dok !== "object") { neu.push(dok); continue; }
    const key = clean(dok.baustelle);
    const m = key.match(/^(.+)\|(\d+)$/);
    const map = m ? plan.maps.get(m[1]) : null;
    const alt = m ? Number(m[2]) : null;
    const weg = map ? map.entfernen.has(alt) : (!m && hatBaustellenFeld(dok, plan));
    if (weg) {
      geaendert = true;
      if (dok.zustand !== Z_ARCHIVIERT && !dokumentHatStand(dok)) { removed.push(dok); continue; }
      const r = dok.zustand === Z_ARCHIVIERT ? { dokument: dok }
        : zustandSetzen(dok, Z_ARCHIVIERT, { jetzt, von: clean(wer) || null, grund: clean(grund) || "Baustelle gelöscht" });
      const d = r.dokument || { ...dok, zustand: Z_ARCHIVIERT };
      neu.push({ ...d, baustelle: m ? "entfallen:" + key : key,
        baustelleEntfallen: (dok.baustelleEntfallen && typeof dok.baustelleEntfallen === "object") ? dok.baustelleEntfallen
          : { key: key || null, am: jetzt, grund: clean(grund) || null } });
      continue;
    }
    const n = map ? map.indexMap.get(alt) : null;
    if (n != null && n !== alt) { geaendert = true; neu.push({ ...dok, baustelle: `${m[1]}|${n}` }); continue; }
    neu.push(dok);
  }
  return geaendert ? neu : liste;
}

// ============================================================
//  R3.4 · 27.10.2026 · P4 — LES MAGASINS QUE LA CASCADE NE LISAIT PAS
//  (inventaire, lacunes 6–8). Formes relevées module par module : le chantier
//  y est un NOM (champ `baustelle`/`bauvorhaben`, `ziel {art:"baustelle", id}`,
//  `titel` d'une demande LN), une POSITION (`{weekTag|tag, bi|block}`, une clef
//  `<semaine>|<bi>` dans `key`/`baustelleKey`/`kastenKey`), ou une SCHICHT
//  (`sid`). `tiefUmbau` lit le tout en profondeur : un enregistrement qui
//  désigne le chantier part ; un enregistrement d'un Kasten qui recule suit sa
//  nouvelle position. Deux registres ne s'effacent pas (« RIEN NE S'EFFACE »,
//  numéros jamais réattribués) : `state:akten` et `state:auditmappen` — leur
//  entrée est MARQUÉE `baustelleEntfallen`, jamais retirée.
// ============================================================
const WOCHEN_TAG = /^\d{2}\.\d{2}-\d{2}\.\d{2}\.\d{2}$/;
function entfallendeSids(plan) {
  const out = new Set();
  const wochen = new Map(((plan && plan.quellWochen) || []).map((w) => [w && w.tag, w]));
  for (const r of (plan && plan.refs) || []) {
    const b = ((wochen.get(r.weekTag) || {}).blocks || [])[r.bi];
    for (const d of (b && b.days) || []) if (d && clean(d.sid)) out.add(clean(d.sid));
  }
  return out;
}
function tiefUmbau(v, plan, sids, tiefe = 0) {
  if (!v || typeof v !== "object" || tiefe > 6) return { weg: false, wert: v };
  if (Array.isArray(v)) {
    let weg = false;
    const wert = v.map((x) => { const r = tiefUmbau(x, plan, sids, tiefe + 1); if (r.weg) weg = true; return r.wert; });
    return { weg, wert };
  }
  if (clean(v.sid) && sids.has(clean(v.sid))) return { weg: true, wert: v };
  if (v.ziel && typeof v.ziel === "object" && v.ziel.art === "baustelle" && istBaustelle(v.ziel.id, plan)) return { weg: true, wert: v };
  let wert = v;
  const tag = clean(v.weekTag) || (WOCHEN_TAG.test(clean(v.tag)) ? clean(v.tag) : "");
  const feld = Number.isInteger(v.bi) ? "bi" : Number.isInteger(v.block) ? "block" : null;
  if (tag && feld) {
    const m = plan.maps.get(tag);
    if (m) {
      if (m.entfernen.has(v[feld])) return { weg: true, wert: v };
      const n = m.indexMap.get(v[feld]);
      if (n != null && n !== v[feld]) wert = { ...wert, [feld]: n };
    }
  }
  for (const [k, x] of Object.entries(v)) {
    if (typeof x === "string" && /^(key|baustelleKey|kastenKey)$/.test(k) && /\|\d+/.test(x)) {
      const nk = remapPipeKey(x, plan);
      if (nk == null) return { weg: true, wert: v };
      if (nk !== x) wert = { ...wert, [k]: nk };
    } else if (typeof x === "string" && /^(baustelle|bauvorhaben)$/.test(k) && istBaustelle(x, plan)) {
      return { weg: true, wert: v };
    } else if (x && typeof x === "object") {
      const r = tiefUmbau(x, plan, sids, tiefe + 1);
      if (r.weg) return { weg: true, wert: v };
      if (r.wert !== x) wert = { ...wert, [k]: r.wert };
    }
  }
  return { weg: false, wert };
}
/** Une liste, sans ce qui désigne le chantier, positions suivies. */
function tiefListe(liste, plan, sids, removed, { titel = false } = {}) {
  if (!Array.isArray(liste)) return liste;
  let geaendert = false;
  const out = [];
  for (const x of liste) {
    const r = tiefUmbau(x, plan, sids);
    if (r.weg || (titel && x && istBaustelle(x.titel, plan))) { removed.push(x); geaendert = true; continue; }
    if (r.wert !== x) geaendert = true;
    out.push(r.wert);
  }
  return geaendert ? out : liste;
}
const TIEF_SPEICHER = Object.freeze({
  // clef : null = la valeur est la liste ; [champs] = listes nommées ; "map" = objet d'enregistrements
  "state:statistik_befunde": ["befunde"],
  "state:statistik_entscheidungen": ["entscheidungen"],
  "state:unterkunft_entscheidungen": ["entscheidungen", "kandidaten"],
  "state:fahrgemeinschaft_papierkorb": null, "state:unterkunft_papierkorb": null,
  "state:baustellenfotos_papierkorb": null,
  "state:lnanfragen": null,
  "state:sakrakanal": ["messages"],
  "state:nichtkonformitaeten": null,
  "state:dossiers": null,
  "state:ketten": null,
  "state:ln_postfach": ["erwartungen", "ausnahmen"],
  "state:zeitbefunde": "map",
});
export const KASKADE_TIEF_SPEICHER = Object.keys(TIEF_SPEICHER);
function tiefSpeicherUmbau(key, alt, plan, sids, removed) {
  const form = TIEF_SPEICHER[key];
  if (alt == null) return alt;
  if (form === null) return tiefListe(alt, plan, sids, removed, { titel: key === "state:lnanfragen" });
  if (form === "map") {
    if (typeof alt !== "object" || Array.isArray(alt)) return alt;
    let geaendert = false; const out = {};
    for (const [k, x] of Object.entries(alt)) {
      const r = tiefUmbau(ortNachSid(x, plan && plan.quellWochen), plan, sids);   // clé AUS zeitbefund:abrechnung_folgt_schicht_1224
      if (r.weg) { removed.push(x); geaendert = true; continue; }
      if (r.wert !== x) geaendert = true;
      out[k] = r.wert;
    }
    return geaendert ? out : alt;
  }
  if (typeof alt !== "object" || Array.isArray(alt)) return alt;
  let neu = alt;
  for (const f of form) {
    const l = tiefListe(alt[f], plan, sids, removed);
    if (l !== alt[f]) neu = { ...neu, [f]: l };
  }
  return neu;
}
/** Registres : l'entrée qui nomme le chantier est MARQUÉE, jamais retirée. */
function registerMarkieren(key, alt, plan, { grund = "" } = {}) {
  const am = new Date().toISOString();
  const marke = (x) => (x && !x.baustelleEntfallen ? { ...x, baustelleEntfallen: { am, grund: clean(grund) || null } } : x);
  if (key === "state:akten") {
    if (!alt || !Array.isArray(alt.eintraege)) return alt;
    let n = 0;
    const eintraege = alt.eintraege.map((e) => {
      const trifft = e && (istBaustelle(e.baustelle, plan)
        || (Array.isArray(e.schluessel) && e.schluessel.some((k) => typeof k === "string" && k.startsWith("n:") && istBaustelle(k.slice(2), plan))));
      if (!trifft || e.baustelleEntfallen) return e;
      n += 1; return marke(e);
    });
    return n ? { ...alt, eintraege } : alt;
  }
  if (key === "state:auditmappen") {
    if (!Array.isArray(alt)) return alt;
    let n = 0;
    const neu = alt.map((m) => {
      if (!m || !Array.isArray(m.baustellen)) return m;
      const bs = m.baustellen.map((b) => (b && typeof b === "object" && istBaustelle(b.name, plan) && !b.baustelleEntfallen ? (n += 1, marke(b)) : b));
      return bs.some((b, i) => b !== m.baustellen[i]) ? { ...m, baustellen: bs } : m;
    });
    return n ? neu : alt;
  }
  return alt;
}

function remapPipeKey(key, plan) {
  const m = String(key).match(/^(.+?)\|(\d+)(\|.*)?$/);
  if (!m) return key;
  const map = plan.maps.get(m[1]);
  if (!map) return key;
  const oldBi = Number(m[2]);
  if (map.entfernen.has(oldBi)) return null;
  const next = map.indexMap.get(oldBi);
  return next == null ? key : `${m[1]}|${next}${m[3] || ""}`;
}

function remapMap(obj, plan) {
  const out = {};
  for (const [k, v] of Object.entries(obj || {})) {
    const nk = remapPipeKey(k, plan);
    const nv = remapRefRecord(v, plan);
    if (nk != null && nv != null && !hatBaustellenFeld(nv, plan)) out[nk] = nv;
  }
  return out;
}

function remapHinweise(obj, plan) {
  const out = {};
  for (const [k, v] of Object.entries(obj || {})) {
    const m = String(k).match(/^(\d+)_(\d+)$/);
    if (!m) { const nk = String(k).includes("|") ? remapPipeKey(k, plan) : k; if (nk != null && !hatBaustellenFeld(v, plan)) out[nk] = v; continue; }   // L-REFUS-7 · A#5/X5 : la clé stable `tag|bi` suit son Kasten
    const wi = Number(m[1]), oldBi = Number(m[2]);
    const map = [...plan.maps.values()].find((x) => x.wi === wi);
    if (!map || (!map.entfernen.has(oldBi) && map.indexMap.get(oldBi) == null)) { out[k] = v; continue; }
    if (!map.entfernen.has(oldBi)) out[`${wi}_${map.indexMap.get(oldBi)}`] = v;
  }
  return out;
}

// Ist-Zeit, Anwesenheit et PSA-Quitierung utilisent
// `${weekTag}_${kasten}_${tag}_${person}`. Les tags contiennent eux-memes des
// points/tirets ; on part donc des weekTags exacts du plan.
function remapEinsatzMap(obj, plan) {
  const out = {};
  for (const [key, value] of Object.entries(obj || {})) {
    const tag = [...plan.maps.keys()].find((t) => String(key).startsWith(t + "_"));
    if (!tag) { if (!hatBaustellenFeld(value, plan)) out[key] = value; continue; }
    const rest = String(key).slice(tag.length + 1);
    const m = rest.match(/^(\d+)_(.*)$/);
    if (!m) { if (!hatBaustellenFeld(value, plan)) out[key] = value; continue; }
    const map = plan.maps.get(tag), oldBi = Number(m[1]);
    if (map.entfernen.has(oldBi)) continue;
    const next = map.indexMap.get(oldBi);
    out[next == null ? key : `${tag}_${next}_${m[2]}`] = value;
  }
  return out;
}

// S042-7 — LA CLEF A TROIS SEGMENTS N'ETAIT NI REINDEXEE NI SUPPRIMEE.
// `/^.+\|\d+$/` exige que la chaine FINISSE sur l'indice : « KW12|3|2 », la
// forme `tag|bi|d` que portent `state:elkontrolle` et les LN du jour, n'y
// entrait pas, alors que `remapPipeKey` et `pipeKeyVerschieben` la traitent
// tous les deux (`(.+?)\|(\d+)(\|.*)?`). Une decision de controle restait donc
// sur l'ancien indice, qui nomme un autre Kasten apres le decalage.
const PIPE_KEY_FORM = /^.+?\|\d+(\|.*)?$/;

function remapRefRecord(value, plan) {
  if (!value || typeof value !== "object") return value;
  const key = value.baustelleKey || value.kastenKey || value.key;
  if (key && PIPE_KEY_FORM.test(String(key))) {
    const nk = remapPipeKey(key, plan);
    if (nk == null) return null;
    // S042-6 — LA TROISIEME ECRITURE MANQUAIT. Quand la seule reference est
    // `value.key`, `nk` etait bien calcule puis JETE : l'objet rendu ne
    // reecrivait que `baustelleKey` ou `kastenKey`, et `key` restait sur
    // l'ancien indice, qui apres le decalage nomme un autre Kasten.
    return { ...value, ...(value.baustelleKey ? { baustelleKey: nk } : {}),
      ...(value.kastenKey ? { kastenKey: nk } : {}),
      ...(!value.baustelleKey && !value.kastenKey && value.key ? { key: nk } : {}) };
  }
  if (value.tag && /^b\d+:t\d+(?::p\d+)?$/.test(String(value.schichtKey || ""))) {
    const oldBi = Number(String(value.schichtKey).match(/^b(\d+)/)[1]);
    const map = plan.maps.get(String(value.tag));
    if (map && map.entfernen.has(oldBi)) return null;
    if (map && map.indexMap.get(oldBi) != null)
      return { ...value, schichtKey: String(value.schichtKey).replace(/^b\d+/, "b" + map.indexMap.get(oldBi)) };
  }
  if (istBaustelle(value.baustelle || value.bauvorhaben || "", plan)) return null;
  return value;
}

// ============================================================
//  F1 · 28.09.2026 — LA DUPLICATION D'UN KASTEN RÉINDEXE, ELLE AUSSI.
//
//  Mesuré et écrit dans `docs/UPDATES-13/ECART-updates-9-13.md` (« La clé
//  d'identification et ce qui arrive si un bloc bouge ») : le chemin de
//  SUPPRESSION réindexe correctement (`remapMap`, l.731 plus bas), le chemin
//  de DUPLICATION ne réindexe rien. `App.jsx` l.5020 fait
//  `w.blocks.splice(bi+1,0,cp)` — l'insertion décale d'un rang TOUS les blocs
//  d'indice supérieur à `bi`, et aucun remap ne l'accompagne. Résultat :
//  après une duplication, les LN, les photos de chantier, les affectations de
//  facture et les décisions de contrôle des Kästen suivants glissent d'un cran.
//  La boîte de confirmation d'App.jsx l.5001 avertit sur les fils de discussion
//  et les confirmations ; elle ne nomme même pas les Leistungsnachweise.
//
//  Décision 16 du concept : « Réindexer à la duplication — oui, avec banc. »
//
//  Cette fonction est PURE : elle ne lit ni n'écrit aucun magasin. `App.jsx`
//  lui passe ce qu'il a lu, elle rend ce qu'il doit écrire. Le reste du
//  fichier fait de l'I/O ; celle-ci n'en fait pas, pour être jouable au banc
//  sans monde.
//
//  CE QU'ELLE NE FAIT PAS, et c'est voulu : rien ne vient se poser sur le
//  Kasten NEUF. Une copie n'a ni LN, ni photo, ni facture — les lui donner
//  fabriquerait des pièces que personne n'a déposées (F2). Ses cellules
//  reçoivent de NOUVEAUX `sid` par `blockMitNeuenSids` (lib/schichtId.js),
//  que l'appelant applique à la copie avant de l'insérer.
// ============================================================

/** Les magasins indexés par `tag|bi[|d]` — ceux que la suppression réindexe
 *  déjà (l.731). Une clé de plus ici, et elle est réindexée des deux côtés. */
export const DUPLIKATION_PIPE_SPEICHER = ["state:ln", "state:rechnungzuordnung",
  "state:baustellenfotos", "state:dateien_status", "state:elkontrolle"];
// ------------------------------------------------------------
//  Defaut 5 de l'ancienne main (route par L16) — LES NOTES DE CHANTIER
//  N'ETAIENT PAS REINDEXEES A LA DUPLICATION.
//
//  `state:hinweise` est indexe `${wi}_${bi}` : l'index de SEMAINE, pas son
//  tag. C'est une TROISIEME forme de clef, et c'est pour cela qu'ajouter le
//  nom a l'une des deux listes ci-dessus n'aurait rien fait — `pipeKeyVerschieben`
//  rend intacte une clef qui ne porte pas de barre verticale, donc la note
//  serait restee exactement ou elle etait, avec le nom en plus dans la liste.
//  La suppression, elle, reindexe deja (`remapHinweise`).
//
//  L'INDEX DE SEMAINE EST DONC NECESSAIRE, et l'appelant doit le donner
//  (`plan.wi`). Sans lui, cette famille passe INTACTE : deviner la semaine
//  deplacerait les notes d'une AUTRE semaine, ce qui est pire que de ne rien
//  faire. Le volet appelant (`dupB`, legacy/App.jsx) appartient au lot L01.
// ------------------------------------------------------------
export const DUPLIKATION_HINWEIS_SPEICHER = ["state:hinweise"];
//  `DUPLIKATION_SCHICHT_SPEICHER`, les magasins indexés `<weekTag>_<name>` →
//  `b<bi>:t<d>[:p<pi>]`. 08.10.2026 (Wortlaut 456 ③) : la liste vit dans lib/schichtSpeicher.js,
//  module léger sans import, pour que le repository des Bestätigungen la lise
//  sans tirer toute la cascade. Une seule définition, réexportée ici.
export { DUPLIKATION_SCHICHT_SPEICHER, ZEILE_EINSATZ_SPEICHER, nachZeilenLoeschungReindexieren } from "./schichtSpeicher.js";

/** Le décalage d'une insertion en `bi+1` : ce qui est avant ou à `bi` ne bouge
 *  pas, ce qui est après avance d'un rang. Écrit une seule fois. */
const nachDuplikation = (oldBi, bi) => (Number(oldBi) > Number(bi) ? Number(oldBi) + 1 : Number(oldBi));

/** Une clé `tag|bi` ou `tag|bi|d` de CETTE semaine, décalée. Les tags portent
 *  eux-mêmes des points et des tirets : on part du tag exact, jamais d'un
 *  découpage au premier séparateur. */
function pipeKeyVerschieben(key, weekTag, bi) {
  const m = String(key).match(/^(.+?)\|(\d+)(\|.*)?$/);
  if (!m || m[1] !== weekTag) return key;
  return `${weekTag}|${nachDuplikation(m[2], bi)}${m[3] || ""}`;
}

/** La valeur d'un enregistrement peut elle aussi NOMMER le Kasten
 *  (`baustelleKey`, `kastenKey`, ou `tag` + `schichtKey`). `remapRefRecord`
 *  le fait pour la suppression ; ici, le même travail pour le décalage. */
function refRecordVerschieben(value, weekTag, bi) {
  if (!value || typeof value !== "object") return value;
  let out = value;
  for (const feld of ["baustelleKey", "kastenKey"]) {
    const k = out[feld];
    // S042-7, second site : meme garde trop etroite qu'a `remapRefRecord`.
    if (k && PIPE_KEY_FORM.test(String(k))) {
      const nk = pipeKeyVerschieben(k, weekTag, bi);
      if (nk !== k) out = { ...out, [feld]: nk };
    }
  }
  const sk = String(out.schichtKey || "");
  if (String(out.tag || "") === weekTag && /^b\d+:t\d+(?::p\d+)?$/.test(sk)) {
    const alt = Number(sk.match(/^b(\d+)/)[1]);
    const neu = nachDuplikation(alt, bi);
    if (neu !== alt) out = { ...out, schichtKey: sk.replace(/^b\d+/, "b" + neu) };
  }
  return out;
}

/**
 *  Les nouvelles clés des magasins, après duplication du Kasten `bi`.
 *
 *  @param plan  `{ weekTag, speicher }` — `weekTag` la semaine où la
 *               duplication a eu lieu, `speicher` la valeur LUE de chaque
 *               magasin, indexée par sa clé (`{"state:ln": {...}, …}`).
 *               Un magasin absent de `speicher` n'est pas rendu.
 *  @param bi    l'indice du Kasten dupliqué ; la copie est insérée en `bi+1`.
 *  @returns     la même carte, avec les clés décalées — à réécrire telle
 *               quelle. Les magasins inconnus sont rendus intacts : cette
 *               fonction ne juge pas ce qu'elle ne connaît pas.
 */
export function nachDuplikationReindexieren(plan, bi) {
  const weekTag = String((plan && plan.weekTag) || "");
  const speicher = (plan && plan.speicher) || {};
  const index = Number(bi);
  // L'index de SEMAINE, pour `state:hinweise` seul. Optionnel : absent, cette
  // famille n'est pas touchee (voir `DUPLIKATION_HINWEIS_SPEICHER`).
  const wiRoh = plan && plan.wi;
  const wi = wiRoh != null && Number.isInteger(Number(wiRoh)) && Number(wiRoh) >= 0 ? Number(wiRoh) : null;
  const out = {};
  if (!weekTag || !Number.isInteger(index) || index < 0) return { ...speicher };
  for (const [name, wert] of Object.entries(speicher)) {
    if (DUPLIKATION_PIPE_SPEICHER.includes(name)) {
      const neu = {};
      for (const [k, v] of Object.entries(wert || {}))
        neu[pipeKeyVerschieben(k, weekTag, index)] = refRecordVerschieben(v, weekTag, index);
      out[name] = neu;
      continue;
    }
    // ZF-06 bis (audit, 06.11.2026) — LES MAGASINS DE TERRAIN `<tag>_<bi>_<d>_<pi>`
    // (state:ist / anwesen / psaq) n'étaient pas décalés : les Kästen après
    // `bi` perdaient leurs heures réelles, et la COPIE lisait celles du Kasten
    // qu'elle venait de pousser. Même décalage que les autres familles.
    if (ZEILE_EINSATZ_SPEICHER.includes(name)) {
      const neu = {};
      for (const [k, v] of Object.entries(wert || {})) {
        const ks = String(k);
        const m = ks.startsWith(weekTag + "_") ? ks.slice(weekTag.length + 1).match(/^(\d+)(_\d+_\d+)$/) : null;
        neu[m ? `${weekTag}_${nachDuplikation(m[1], index)}${m[2]}` : k] = v;
      }
      out[name] = neu;
      continue;
    }
    if (DUPLIKATION_HINWEIS_SPEICHER.includes(name)) {
      if (wi == null) { out[name] = Object.fromEntries(Object.entries(wert || {}).map(([k, v]) => [pipeKeyVerschieben(k, weekTag, index), v])); continue; }   // L-REFUS-7 · A#5/X5 : la clé stable n'a pas besoin du rang
      const neu = {};
      for (const [k, v] of Object.entries(wert || {})) {
        const m = String(k).match(/^(\d+)_(\d+)$/);
        if (!m || Number(m[1]) !== wi) { neu[m ? k : pipeKeyVerschieben(k, weekTag, index)] = v; continue; }   // L-REFUS-7 · A#5/X5
        neu[`${wi}_${nachDuplikation(m[2], index)}`] = v;
      }
      out[name] = neu;
      continue;
    }
    if (DUPLIKATION_SCHICHT_SPEICHER.includes(name)) {
      const neu = {};
      for (const [wk, v] of Object.entries(wert || {})) {
        if (!String(wk).startsWith(weekTag + "_") || !v || typeof v !== "object") { neu[wk] = v; continue; }
        const schichten = {};
        for (const [sk, sv] of Object.entries(v.schichten || {})) {
          const m = String(sk).match(/^b(\d+)(:t\d+(?::p\d+)?)$/);
          if (!m) { schichten[sk] = sv; continue; }
          schichten[`b${nachDuplikation(m[1], index)}${m[2]}`] = sv;
        }
        neu[wk] = { ...v, schichten };
      }
      out[name] = neu;
      continue;
    }
    out[name] = wert;
  }
  return out;
}

const filterListe = (list, plan, removed = []) => (Array.isArray(list) ? list : []).filter((x) => {
  const rx = remapRefRecord(x, plan);
  if (!rx || hatBaustellenFeld(x, plan)) { removed.push(x); return false; }
  return true;
}).map((x) => remapRefRecord(x, plan));

function collectFileIds(value, out = new Set()) {
  if (!value || typeof value !== "object") return out;
  if (Array.isArray(value)) { value.forEach((v) => collectFileIds(v, out)); return out; }
  for (const [k, v] of Object.entries(value)) {
    if (/^(fileId|fotoId|belegFileId)$/i.test(k) && typeof v === "string" && v) out.add(v);
    else collectFileIds(v, out);
  }
  return out;
}

/** R21/R08 (03.09.2026, K-1727) — les IDENTIFIANTS des objets réellement
 *  retirés. `collectFileIds` ne ramasse que le binaire (`fileId`) ; l'overlay
 *  de suivi, lui, est indexé par l'id de la PHOTO ou du document. */
function collectRefIds(value, out = new Set()) {
  if (!value || typeof value !== "object") return out;
  if (Array.isArray(value)) { value.forEach((v) => collectRefIds(v, out)); return out; }
  for (const [k, v] of Object.entries(value)) {
    if (/^(id|fotoId|belegId|dateiId)$/.test(k) && typeof v === "string" && v) out.add(v);
    else collectRefIds(v, out);
  }
  return out;
}

// ------------------------------------------------------------
//  03.09.2026, R21 (défaut ③) — LA CASCADE LAISSAIT SA LIGNE D'INDEX.
//
//  MESURÉ (banc A10, « la cascade laisse les binaires et leurs lignes ») : la
//  cascade mettait bien `file:<id>` à null pour les fichiers du chantier
//  supprimé, mais ne touchait JAMAIS `state:fileindex`. Les lignes restaient —
//  « ligne sans fichier », l'autre moitié de l'invariant §IV. Elles partaient
//  à chaque Backup et faisaient échouer la restauration, qui ne passe QUE par
//  l'index (lib/backup.js l.189).
//
//  LA DÉCISION (recommandation R21, alignée sur les photos) : les lignes du
//  chantier supprimé PARTENT avec leurs binaires, et le nombre retiré est
//  TRACÉ — à l'audit (`indexzeilen`) et au Verlauf. Une suppression muette
//  d'index serait exactement la faute qu'on répare.
//  L'écriture passe par la MÊME porte sérialisée que `lib/files.js` : une
//  cascade et un dépôt simultanés ne se marchent plus dessus.
//  Un index illisible (non-liste, après restauration) n'est pas RÉÉCRIT ici :
//  on ne jette pas ce qu'on ne sait pas lire — le fait est dit, pas dissimulé.
// ------------------------------------------------------------
const indexZeileId = (x) => (x && typeof x === "object" ? String(x.id || "") : String(x == null ? "" : x));
async function fileindexZeilenEntfernen(fileIds) {
  const weg = new Set([...(fileIds || [])].map((x) => String(x || "")).filter(Boolean));
  if (!weg.size) return [];
  return sSeriell(FILEINDEX_KEY, async () => {
    const roh = await sGet(FILEINDEX_KEY, []);
    if (!Array.isArray(roh)) {
      console.warn("[cascade] Dateiindex unlesbar — Zeilen bleiben:", weg.size);
      return [];
    }
    const bleibt = roh.filter((z) => !weg.has(indexZeileId(z)));
    if (bleibt.length === roh.length) return [];
    await sSet(FILEINDEX_KEY, bleibt);
    return roh.filter((z) => weg.has(indexZeileId(z))).map(indexZeileId);
  });
}

/** R08 (03.09.2026, K-1690/K-1691) — écrit le lot et RAPPORTE ce qui est tombé.
 *  `Promise.all` s'arrêtait au premier rejet : les autres écritures partaient
 *  quand même (rien n'annule une promesse en vol), mais plus une seule ligne
 *  après lui ne s'exécutait — ni audit, ni trace. Ici : chaque clef est tentée
 *  (`allSettled`), puis les tombées sont REJOUÉES UNE FOIS, sérialisées par
 *  `sSeriell` — une collision de VERSION se résout en relisant ; un refus de
 *  DROIT (RLS) retombe et se nomme au lieu de passer pour une collision. */
async function lotSchreiben(paare) {
  const ergebnisse = await Promise.allSettled(paare.map(([k, v]) => paarSchreiben(k, v))); // 27.10.2026 · audit material n°13 — une valeur-FONCTION s'écrit dans la file de sa clef (`paarSchreiben`, fin de fichier)
  const nochmal = paare.filter((_, i) => ergebnisse[i].status === "rejected");
  // Les reprises partent ENSEMBLE : `sSeriell` sérialise déjà par clef, et deux
  // clefs différentes n'ont rien à s'attendre. Une flotte de refus de droit
  // coûte alors le temps d'UNE reprise, pas la somme de quarante.
  const zweiter = await Promise.allSettled(nochmal.map(([k, v]) => (typeof v === "function" ? paarSchreiben(k, v) : sSeriell(k, () => sSet(k, v)))));
  return nochmal
    .map(([k], i) => [k, zweiter[i]])
    .filter(([, r]) => r.status === "rejected")
    .map(([k, r]) => ({ key: k, fehler: clean(r.reason && r.reason.message) || "unbekannt",
      kollision: !!(r.reason && r.reason.kollision) }));
}

// ============================================================
//  05.09.2026 · S77 — LA CINQUIEME CLOCHE. Le tableau d'impact du scenario
//  compte, mot pour mot : « Notifications | 3 cloches d'annulation + 1 `lnb`
//  + 1 `material` | cloches | 5, aucune doublee ».
//
//  CE QUI MANQUAIT. La cascade ne connaissait AUCUNE cloche — elle
//  n'importait pas le repository des notifications — et, pire, elle PURGE
//  `state:notifv2` dans le meme lot : une cloche posee avant ou pendant ce
//  lot serait effacee par le geste meme qui l'envoie (la purge ecrit la
//  liste telle qu'elle etait AU DEBUT de la cascade, filtree). Silke voyait
//  donc remonter trois sorties « Rückgabe fällig » a son radar, et personne
//  ne le lui disait : le radar est une SENTINELLE, il attend qu'on ouvre
//  l'ecran ; la cloche, elle, va la chercher.
//
//  QUI. `dispo:material`, l'equipe qui tient le Lager — jamais un homme
//  nomme (Wortlaut 163 : un automate n'accuse personne), exactement comme
//  `materialUebergabeFehlgeschlagenNotif` du module voisin.
//
//  L'ID EST DETERMINISTE, par chantier : deux cascades sur le meme nom — un
//  double clic, une reprise apres coupure — REMPLACENT au lieu d'empiler.
//  C'est la clause « aucune doublee » du tableau, et c'est aussi ce qui rend
//  la branche `glocke` rejouable par le journal.
//
//  LE COMPTE VIENT DU MODULE MATERIEL, pas d'une seconde arithmetique ecrite
//  ici : c'est `nochDraussen` — les positions dont le net est encore > 0 —
//  que la cascade a deja calcule avec `MAT_ABGANG`/`mengeZahl` (en-tete S77
//  plus haut). La cloche ne recompte rien ; elle dit ce que la cascade a vu.
//
//  ELLE SE LIT DANS LA LANGUE DE CELUI QUI L'OUVRE (n°163 ②, S17) : le nom du
//  chantier et le nombre sont des VALEURS — ils se recopient ; le reste est
//  decoupe en morceaux traduisibles. La retombee allemande plate (`text`)
//  reste, pour le push et les exports qui ne savent pas lire les morceaux.
// ============================================================
export const BAUSTELLE_MATERIAL_GLOCKE_PRAEFIX = "baustelle-material-draussen:";
export function baustelleMaterialDraussenNotif({ baustelle, positionen }) {
  const name = clean(baustelle) || "—";
  const n = Number(positionen) || 0;
  return {
    id: BAUSTELLE_MATERIAL_GLOCKE_PRAEFIX + slug(name),
    an: "dispo:material",
    typ: "material_baustelle_entfallen",
    prioritaet: "wichtig",
    titel: "Baustelle entfallen — Material ist noch draußen",
    text: `${name}: ${n} Position(en) sind noch draußen. Nichts wurde automatisch zurückgebucht — bitte Rückgabe klären.`,
    textTeile: [{ v: name + ":" }, { v: String(n) },
      { t: "Position(en) sind noch draußen" },
      { t: "Nichts wurde automatisch zurückgebucht — bitte Rückgabe klären." }],
    ziel: { view: "matverfolgung" },
  };
}

// ============================================================
//  28.10.2026 · R3.2 « RLS-Felder » — LA CASCADE DEMANDE AVANT DE TOUCHER.
//
//  Le serveur juge désormais le CONTENU de quatre clés que la cascade
//  réécrit (state:ln, state:rechnungzuordnung, state:tankbelegzuordnung,
//  state:fuelreq) : chaque domaine ne change que ses propres données, et le
//  plan ne déplace des LN qu'en dupliquant (précision du Inhaber, 27.10.2026).
//  Une Einsatzleitung qui supprime un chantier portant des LN verrait donc
//  CES clés refusées pendant que les autres partent : un état à moitié.
//
//  LE GESTE : avant l'intention, avant la première écriture, la cascade
//  calcule ce qu'elle écrira dans ces quatre clés (les mêmes transformations
//  que plus bas) et le soumet à `app_state_probe` (le serveur joue l'écriture
//  avec les droits de la session, puis l'annule). Une seule clé qui ne
//  passerait pas telle quelle, et RIEN ne part : l'erreur dit combien
//  d'entrées appartiennent à un autre domaine et à qui s'adresser.
//  Sans serveur (démo, local) ou sans réponse lisible : on ne sait pas, on ne
//  bloque pas — l'écriture elle-même reste jugée.
// ============================================================
export const KASKADE_FREMDE_DATEN = "Diese Baustelle hat noch Einträge, die nur die zuständigen Bereiche ändern dürfen";
const KASKADE_GEPRUEFT = {
  "state:ln": "Leistungsnachweis(e) — LN-Verantwortliche",
  "state:rechnungzuordnung": "Rechnungszuordnung(en) — LN-Verantwortliche",
  "state:tankbelegzuordnung": "Tankbeleg-Zuordnung(en) — Kraftstoff-Verantwortliche",
  "state:fuelreq": "Kraftstoff-Vorgang/-Beleg(e) — Kraftstoff-Verantwortliche",
};
const KASKADE_TIEF_WER = "Einträge anderer Bereiche — deren Verantwortliche";
const geaenderteEintraege = (alt, neu) => {
  if (Array.isArray(alt)) return alt.filter((x) => !(neu || []).some((y) => JSON.stringify(y) === JSON.stringify(x))).length;
  if (!alt || typeof alt !== "object") return 0;
  return Object.keys(alt).reduce((n, k) => n + (k === "belege" || k === "anfragen" || k === "transaktionen"
    ? geaenderteEintraege(alt[k], (neu || {})[k])
    : (Array.isArray(alt[k]) ? 0 : (JSON.stringify(alt[k]) === JSON.stringify((neu || {})[k]) ? 0 : 1))), 0);
};
// H1.2 · HOTFIX 06.11.2026 (audit prod, lot H1) — LA SONDE QUI NE RÉPOND PAS
//  ARRÊTE TOUT. « On ne sait pas, on ne bloque pas » (ci-dessus) laissait partir
//  une cascade que le serveur aurait refusée à moitié : une erreur, une
//  exception, une réponse qui n'est pas un texte, ou pas de client hors DEMO
//  jettent désormais `KASKADE_VORPRUEFUNG_UNMOEGLICH`, AVANT l'intention et
//  toute écriture. DEMO : inchangé (aucun serveur, rien à sonder).
export const KASKADE_VORPRUEFUNG_UNMOEGLICH = "Vorprüfung nicht möglich, nichts gelöscht";
const vorpruefungUnmoeglich = (key, grund) => {
  const e = new Error(KASKADE_VORPRUEFUNG_UNMOEGLICH);
  e.verweigert = true; e.vorpruefung = { key: key || null, grund: clean(grund) || null };
  return e;
};
export async function kaskadeVorpruefung(plan) {
  if (DEMO || istGlobalDemo()) return [];
  const { supabase } = await import("../supabase.js").catch(() => ({}));
  if (!supabase || typeof supabase.rpc !== "function") throw vorpruefungUnmoeglich(null, "kein Server");
  const alt = Object.fromEntries(await Promise.all(Object.keys(KASKADE_GEPRUEFT).map(async (k) => [k, await sGet(k, null)])));
  const neu = {};
  for (const k of ["state:ln", "state:rechnungzuordnung"]) if (alt[k]) neu[k] = remapMap(alt[k], plan);
  if (alt["state:tankbelegzuordnung"]) {
    neu["state:tankbelegzuordnung"] = {};
    for (const [id, value] of Object.entries(alt["state:tankbelegzuordnung"])) {
      const nv = remapRefRecord(value, plan);
      if (nv && !hatBaustellenFeld(nv, plan)) neu["state:tankbelegzuordnung"][id] = nv;
    }
  }
  if (alt["state:fuelreq"]) {
    neu["state:fuelreq"] = { ...alt["state:fuelreq"] };
    for (const [feld, value] of Object.entries(neu["state:fuelreq"]))
      if (Array.isArray(value)) neu["state:fuelreq"][feld] = filterListe(value, plan, []);
  }
  // R3.4 · P4 — les magasins lus en profondeur passent par la même sonde.
  const tiefAlt = Object.fromEntries(await Promise.all(KASKADE_TIEF_SPEICHER.map(async (k) => [k, await sGet(k, null)])));
  const sids = entfallendeSids(plan);
  for (const k of KASKADE_TIEF_SPEICHER) {
    if (tiefAlt[k] == null) continue;
    const n = tiefSpeicherUmbau(k, tiefAlt[k], plan, sids, []);
    if (n !== tiefAlt[k]) { alt[k] = tiefAlt[k]; neu[k] = n; }
  }
  const fremd = [];
  for (const [k, wert] of Object.entries(neu)) {
    if (JSON.stringify(wert) === JSON.stringify(alt[k])) continue;
    let antwort;
    try {
      const weg = listenFormen(k) ? fehlendeEintraege(k, alt[k], wert) : []; antwort = await supabase.rpc("app_state_probe", weg.length ? { p_key: k, p_wert: JSON.stringify(wert), p_entfernen: weg } : { p_key: k, p_wert: JSON.stringify(wert) });   // 3.5.4 (Listen-Wache) : la sonde juge avec les retraits que la cascade annoncera
    } catch (e) { throw vorpruefungUnmoeglich(k, (e && e.message) || "Ausnahme"); }   // H1.2 : une sonde tombée n'est pas un « ok »
    const { data: urteil, error } = antwort || {};
    if (error) throw vorpruefungUnmoeglich(k, error.message || error.code || "Fehler");
    if (typeof urteil !== "string") throw vorpruefungUnmoeglich(k, "keine lesbare Antwort");
    if (urteil !== "ok")
      fremd.push({ key: k, anzahl: geaenderteEintraege(alt[k], wert), urteil, wer: KASKADE_GEPRUEFT[k] || KASKADE_TIEF_WER });
  }
  return fremd;
}

// ============================================================
//  R3.4 · 27.10.2026 · P2 — LE MOIS DE PAIE CLOS, LU AU SERVEUR, POUR TOUS
//  LES APPELANTS. `baustelle_lohnmonate_gesperrt` (20261029165200) rend les
//  mois clos que la Baustelle touche, sur toutes ses semaines ; la fonction
//  de suppression refuse de toute façon. Lue ici AVANT l'intention, elle
//  arrête la cascade avant sa première écriture, et l'écran la nomme avant
//  la question (`baustellenLoeschplanAlle` → `plan.stopp`). Pas de serveur,
//  porte absente ou refus de lecture : rien ne se lit ici, la garde de la
//  fonction serveur reste entière.
// ============================================================
export const KASKADE_LOHNMONAT_ZU = "Löschen abgebrochen: abgeschlossener Lohnmonat";
// ============================================================
//  HOTFIX 06.11.2026 — INCIDENT STAGING, DÉFAUT ①. « Porte absente ou refus de
//  lecture : rien ne se lit ici » (ci-dessus) rendait `[]`, et `[]` se lit
//  « aucun mois clos » : une erreur rendue, une exception, une réponse qui
//  n'est pas une liste, l'absence de client hors DEMO — pour UN SEUL des noms —
//  laissaient partir la cascade sur un mois que personne n'avait pu lire.
//  FAIL-CLOSED : chacune de ces formes JETTE `KASKADE_LOHNMONAT_UNLESBAR`, et
//  les trois appelants s'arrêtent avant leur première écriture (intention de
//  journal comprise) : `baustellenLoeschplanAlle` → `plan.stopp`, la
//  suppression directe et la reprise → refus. DEMO : inchangé.
// ============================================================
export const KASKADE_LOHNMONAT_UNLESBAR = "Löschen abgebrochen: Die abgeschlossenen Lohnmonate konnten nicht gelesen werden";
const lohnmonateUnlesbar = (nom, grund) => {
  const e = new Error(`${KASKADE_LOHNMONAT_UNLESBAR} (${nom}). Es wurde nichts gelöscht.`);
  e.verweigert = true; e.lohnmonateUnlesbar = nom; e.grund = clean(grund) || null;
  return e;
};
export async function kaskadeLohnmonateGesperrt(plan) {
  if (DEMO || istGlobalDemo()) return [];
  const namen = [...new Set([...((plan && plan.baustellen) || []), plan && plan.baustelle].map(clean).filter(Boolean))];
  if (!namen.length) return [];
  const { supabase } = await import("../supabase.js").catch(() => ({}));
  if (!supabase || typeof supabase.rpc !== "function") throw lohnmonateUnlesbar(namen.join(", "), "kein Server");
  const monate = new Set();
  for (const nom of namen) {
    let antwort;
    try { antwort = await supabase.rpc("baustelle_lohnmonate_gesperrt", { p_baustelle: nom }); }
    catch (e) { throw lohnmonateUnlesbar(nom, (e && e.message) || "Ausnahme"); }
    const { data, error } = antwort || {};
    if (error) throw lohnmonateUnlesbar(nom, error.message || error.code || "Fehler");
    if (!Array.isArray(data)) throw lohnmonateUnlesbar(nom, "keine Liste");
    // Tour 3 (relecture) : un élément qui n'est pas un mois lisible (`[null]`) ne se lit pas
    //  « aucun mois clos ». Le serveur rend un text[] sans null (coalesce) : rien de légitime ne tombe ici.
    for (const m of data) {
      if (!clean(m)) throw lohnmonateUnlesbar(nom, "Monat unlesbar");
      monate.add(clean(m));
    }
  }
  return [...monate].sort();
}
// R3.4 · P4 — LA VUE AVANT LA QUESTION : `baustelle_loeschen_vorschau`
//  (20261029165400), le dry-run de la fonction serveur, par nom. Rien n'est
//  écrit. Sans serveur ou porte absente : une vue vide (le dialogue dit alors
//  ce qu'il disait avant).
export async function kaskadeVorschau(plan) {
  const leer = { zeilen: 0, je: {}, gesperrt: [], verweigert: null, gelesen: false };
  if (DEMO || istGlobalDemo()) return leer;
  const namen = [...new Set([...((plan && plan.baustellen) || []), plan && plan.baustelle].map(clean).filter(Boolean))];
  if (!namen.length) return leer;
  const { supabase } = await import("../supabase.js").catch(() => ({}));
  if (!supabase || typeof supabase.rpc !== "function") return leer;
  const v = { ...leer, je: {}, gesperrt: [] };
  const monate = new Set();
  for (const nom of namen) {
    try {
      const { data, error } = await supabase.rpc("baustelle_loeschen_vorschau", { p_baustelle: nom });
      if (error || !data || typeof data !== "object") continue;
      v.gelesen = true;
      if (data.verweigert) { v.verweigert = clean(data.grund) || "vom Server verweigert"; continue; }
      (Array.isArray(data.gesperrt) ? data.gesperrt : []).forEach((m) => clean(m) && monate.add(clean(m)));
      for (const [k, n] of Object.entries(data.details || {})) {
        const tab = String(k).replace(/^[^:]+:/, "").split(".")[0];
        v.je[tab] = (v.je[tab] || 0) + (Number(n) || 0);
        v.zeilen += Number(n) || 0;
      }
    } catch { /* la vue est un appui */ }
  }
  v.gesperrt = [...monate].sort();
  return v;
}
export function vorschauText(v) {
  if (!v || !v.gelesen || !v.zeilen) return "";
  const top = Object.entries(v.je).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const teile = top.slice(0, 6).map(([t, n]) => `${t} ${n}`);
  if (top.length > 6) teile.push("…");
  return `\nServer: ${v.zeilen} Einträge in ${top.length} Tabellen (${teile.join(", ")})`;
}
export const lohnmonatSatz = (monate) =>
  `${KASKADE_LOHNMONAT_ZU} (${monate.join(", ")}). Diese Baustelle hat Einsätze in einem abgeschlossenen Monat; es wurde nichts gelöscht.`;
// HOTFIX 06.11.2026 — les deux arrêts nommés du corps (1 bis, H1.3).
export const KASKADE_TABELLEN_ABGEBROCHEN = "Löschen abgebrochen: Der Server hat die Tabellen nicht gelöscht";
// Tour 5 (relecture R4-05, R4-14) — l'arrêt avant `speicher` ne dit « nicht gelöscht »
//  que s'il le sait. Une suppression déjà faite pour un nom, ou dont la réponse s'est
//  perdue sans que l'état du serveur se relise, a son propre refus.
export const KASKADE_TABELLEN_TEILWEISE = "Löschen abgebrochen: Der Server hat die Tabellen nur zum Teil gelöscht";
export const KASKADE_TABELLEN_UNKLAR = "Löschen abgebrochen: Ob der Server die Tabellen gelöscht hat, ist unklar";
// Un refus levé par la base porte un SQLSTATE (5 caractères, au moins un chiffre) : la
//  transaction de l'appel est annulée, rien n'est supprimé. Une erreur sans code (réseau,
//  passerelle, `EPIPE`) ne dit rien de tel.
const sqlRefus = (f) => { const c = String((f && f.code) || ""); return /^[0-9A-Z]{5}$/.test(c) && /\d/.test(c); };
/** Après une chute de `baustelle_tabellen_loeschen` sans refus SQL : l'état du serveur, RELU
 *  (`baustelle_loeschen_vorschau`, lecture) — « geloescht » (plus de ligne Baustelle, plus de
 *  Kasten, plus rien à compter), « steht » (il reste quelque chose : l'appel atomique n'a rien
 *  fait), « unklar » (illisible, refusé, forme inconnue). */
async function tabellenLageNachFehler(supabase, nom) {
  try {
    const { data, error } = (await supabase.rpc("baustelle_loeschen_vorschau", { p_baustelle: nom })) || {};
    if (error || !data || typeof data !== "object" || data.verweigert) return "unklar";
    const kasten = Array.isArray(data.kasten) ? data.kasten.filter(Boolean) : null;
    if (data.baustelle_id || (kasten && kasten.length) || Number(data.zeilen) > 0) return "steht";
    if (kasten && Object.prototype.hasOwnProperty.call(data, "baustelle_id") && Number(data.zeilen) === 0 && data.zeilen !== null && data.zeilen !== "") return "geloescht";
    return "unklar";
  } catch { return "unklar"; }
}
// Tour 5 (relecture R4-01) — un lot déjà passé sous des semaines qui portent encore la Baustelle.
export const KASKADE_SPEICHER_SCHON_UMGESCHRIEBEN = "Löschen abgebrochen: Die Speicher wurden bei einem abgebrochenen Löschen schon umnummeriert";
export const KASKADE_CHAT_UNSICHER = "Löschen abgebrochen: Chat-Verläufe konnten nicht sicher gelesen werden";
export const KASKADE_CHAT_SCHON_VERSCHOBEN = "Löschen abgebrochen: Die Chat-Verläufe dieser Baustelle wurden bei einem abgebrochenen Löschen schon verschoben";
export const KASKADE_CHAT_ANDERS_VERSCHOBEN = "Löschen abgebrochen: In dieser Planwoche wurden Chat-Verläufe bei einem anderen, abgebrochenen Löschen schon verschoben";
// HOTFIX 06.11.2026 (relecture, 1 bis) — la marque de la branche `chat` au journal :
//  `{ verschoben, planAbdruck, tage[, teilweise] }` quand ses fils sont DÉJÀ déplacés et que
//  son index (dans le lot) n'a pas suivi. Rien d'autre ne la pose. Seule une intention
//  OUVERTE la porte : une fermée a toutes ses branches faites.
const chatMarkeVon = (eintrag) => {
  if (!eintrag || !(eintrag.offen || eintrag.sperrt)) return null;   // 23.12 : « behalten » garde la borne (absichtBeilegen)
  const f = (eintrag.fehler || {}).chat;
  return f && f.angaben && f.angaben.verschoben ? f.angaben : null;
};
// ============================================================
//  HOTFIX 06.11.2026 (point 2) — L'EMPREINTE DU PLAN. Ce que la suppression
//  allait faire, réduit à ce qui décide de la renumérotation : les noms, la
//  portée (`alles`), chaque Kasten visé (semaine, position, titre) et, pour
//  chaque semaine touchée, la suite de ses titres. Deux plans qui renumérotent
//  pareil ont la même empreinte ; une semaine qui a bougé n'a plus la même.
//  Rien de la Baustelle n'est copié au journal : une empreinte, pas le plan.
// ============================================================
const abdruckHash = (s) => {   // cyrb53 : stable, sans dépendance, 53 bits suffisent à comparer deux plans
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
  for (let i = 0; i < s.length; i += 1) {
    const ch = s.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (h2 >>> 0).toString(16).padStart(8, "0") + (h1 >>> 0).toString(16).padStart(8, "0");
};
export function kaskadePlanAbdruck(plan) {
  if (!plan) return null;
  const refs = (plan.refs || []).map((r) => [String((r && r.weekTag) || ""), Number(r && r.bi), norm(r && r.titel)])
    .sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : a[1] - b[1]));
  const quelle = new Map((plan.quellWochen || []).filter(Boolean).map((w) => [String(w.tag || ""), w]));
  const wochen = [...new Set(refs.map((r) => r[0]))].sort()
    .map((t) => [t, ((quelle.get(t) || {}).blocks || []).map((b) => norm(blockTitel(b)))]);
  return "v1:" + abdruckHash(JSON.stringify({ alles: !!plan.alles, namen: planNamen(plan).sort(), refs, wochen }));
}

// R3.4 — LE GESTE EN COURS SE DÉCLARE À LA REPRISE DE CETTE PAGE, ET SE
//  RETIRE QUOI QU'IL ARRIVE : une cascade qui jette au milieu (coupure) n'est
//  plus « en cours », sa reprise doit pouvoir la finir (S33 bord 2).
//  (Un seul corps, sous son nom : le Gate Sweep lit les helpers d'UN niveau.)
export async function baustelleSidecarsLoeschen(plan, optionen = {}, sperre = null) {
  if (!sperre) {
    const eigene = { id: null };
    try { return await baustelleSidecarsLoeschen(plan, optionen, eigene); }
    finally { if (eigene.id) kaskadeLaeuftHier(eigene.id, false); }
  }
  const { wer = "Disposition", grund = "Baustelle gelöscht", drole: erklaerteRolle = null, wiederaufnahme = false,
    nurZweige = null, trocken = false } = optionen || {};
  // HOTFIX 06.11.2026 — `nurZweige` : la reprise EXPLICITE ne rejoue que les
  //  branches que `kaskadeWiederaufnahmeEntscheid` dit sûres (2 bis) ;
  //  `trocken` : son APERÇU — tout se calcule, rien ne s'écrit (ni intention,
  //  ni marque, ni magasin, ni table), et le corps rend ce qui partirait.
  const an = (zweig) => !trocken && (!Array.isArray(nurZweige) || nurZweige.includes(zweig));
  // Ronde ABC — LE DROIT AVANT LE GESTE. Le refus part AVANT la moindre
  // lecture : on ne commence pas une suppression qu'on n'a pas le droit de
  // finir. H1.1 : un rôle non déclaré est celui de la session ; aucun rôle
  // connu = refus (hors DEMO, voir `kaskadeRechtFuer`).
  const drole = kaskadeRolle(erklaerteRolle);
  const recht = kaskadeRechtFuer(plan, drole);
  if (!recht.ok && !(recht.grund === "rolle_nicht_erklaert" && (DEMO || istGlobalDemo())))
    await kaskadeVerweigern("baustelle_loeschen_verweigert",
      { wer, drole, ziel: (plan && (plan.baustelle || (plan.baustellen || []).join(" · "))) || null,
        wort: kaskadeSperrwort(recht), stumm: trocken });
  if (!plan || (!((plan.refs || []).length) && !planNamen(plan).length)) return { bereiche: 0, dateien: 0, indexzeilen: 0 };
  // HOTFIX 06.11.2026, tour 3 (2 bis, relecture : planification lue des TABLES
  //  en Prod) — UNE REPRISE NE TOURNE JAMAIS SOUS DES KÄSTEN ENCORE PLANIFIÉS,
  //  pas même pour la seule branche `tabellen` : `baustelle_tabellen_loeschen`
  //  retire aussi la ligne `plan_bloecke` de la Baustelle (classe « betrieb »,
  //  mesuré en pglite), la semaine relue des tables se compacte et le Kasten
  //  suivant prend la position — et les données ist/anwesen/conf — du Kasten
  //  supprimé, sans que rien ne renumérote les magasins. Seconde garde, ici,
  //  avant toute lecture et toute écriture (la première est
  //  `kaskadeWiederaufnahmeEntscheid`) : refus nommé.
  if (wiederaufnahme && (plan.refs || []).length) {
    const e = new Error(`${KASKADE_WIEDERAUFNAHME_POSITIONEN}: Die Baustelle steht noch in ${(plan.refs || []).length} Kasten der Planung. Es wurde nichts gelöscht.`);
    e.verweigert = true; e.kaesten = (plan.refs || []).length;
    throw e;
  }
  // R3.2 (28.10.2026) — tout ou rien : ce que le serveur refuserait arrête la
  // cascade ICI, avant l'intention et la première écriture (en-tête plus haut).
  // H1.2 : elle JETTE quand elle ne peut pas juger. Elle juge les écritures du
  //  LOT : une reprise dont `speicher` est déjà fait et l'aperçu n'en ont pas.
  const fremd = !trocken && an("speicher") ? await kaskadeVorpruefung(plan) : [];
  if (fremd.length) {
    const was = fremd.map((f) => `${f.anzahl || "einige"} ${f.wer}`).join("; ");
    try {
      await logEreignis({ domaene: "planung", aktion: "baustelle_loeschen_verweigert", akteur: wer, rolle: drole || null,
        grund: KASKADE_FREMDE_DATEN, vorher: "steht", nachher: "steht",
        details: { ziel: (plan.baustelle || (plan.baustellen || []).join(" · ")) || null, verweigert: true,
          fremd: fremd.map(({ key, anzahl, urteil }) => ({ key, anzahl, urteil })) } });
    } catch { /* la cloche ne rend pas le refus moins vrai */ }
    const e = new Error(`${KASKADE_FREMDE_DATEN}: ${was}. Bitte erst von ihnen umhängen lassen oder mit deren Recht löschen — es wurde nichts gelöscht.`);
    e.verweigert = true; e.fremd = fremd;
    throw e;
  }
  const zuMonate = await kaskadeLohnmonateGesperrt(plan);   // R3.4 P2 : avant l'intention, pour tout appelant
  if (zuMonate.length) {
    const e = new Error(lohnmonatSatz(zuMonate));
    e.verweigert = true; e.lohnmonate = zuMonate;
    throw e;
  }
  // R3.3 · Inhaber-Entscheid — KASTEN LÖSCHEN DARF LN NICHT UMNUMMERIEREN.
  // Die Dokumente (`state:dokumente`) hängen per `<woche>|<bi>` an ihrem
  // Kasten und werden unten NICHT neu indiziert: ein LN mit Stand, das hinter
  // dem gelöschten Kasten liegt, zeigte danach auf den Nachbarn. Sauber
  // abbrechen, vor der ersten Schreibung. Eine Wiederaufnahme läuft weiter:
  // ihr Plan ist schon halb geschrieben.
  if (!wiederaufnahme) {
    const lnTreffer = lnUmnummerierung(plan, await sGet("state:dokumente", []));
    if (lnTreffer.length) {
      const e = new Error(lnUmnummerierungText(lnTreffer));
      e.verweigert = true; e.lnUmnummerierung = lnTreffer;
      throw e;
    }
  }
  // ------------------------------------------------------------
  //  S33 bord (2) — L'INTENTION S'ECRIT AVANT LA PREMIERE BRANCHE.
  //  Elle porte QUOI, QUI, avec QUEL droit, et QUELLES BRANCHES. A partir
  //  d'ici, une coupure ne peut plus rendre la cascade muette : ce qui n'a
  //  pas ete marque reste ouvert, et la reprise le rejouera.
  //  Best-effort, et le journal dit pourquoi c'est sur : une intention
  //  qu'on n'a pas pu ecrire ne fait pas echouer une suppression que
  //  l'homme a demandee — elle rend seulement la cascade aussi peu
  //  rattrapable qu'avant, et l'audit le NOMME (`journalGefuehrt:false`).
  // ------------------------------------------------------------
  // ------------------------------------------------------------
  //  24.09.2026 — UNE INTENTION SANS CIBLE NE SE REPREND JAMAIS.
  //
  //  MESURÉ EN PRODUCTION ce jour-là : l'entrée `baustelle_geloescht:alles`,
  //  cinq branches sur six, la branche des tables tombée le 17.09 sur l'ancien
  //  « rpc(...).catch is not a function », et plus jamais rejouée depuis.
  //  Pas par malchance : par construction.
  //
  //  LE MÉCANISME. Les cibles se lisaient dans `plan.baustellen` et
  //  `plan.baustelle` SEULEMENT. Un plan qui ne porte que des `refs` — la
  //  garde trois lignes plus haut le laisse passer exprès, `refs` suffit à
  //  faire une suppression — ouvrait donc une intention à cibles VIDES. Deux
  //  conséquences, et la seconde est la pire. `kaskadeId` retombe alors sur
  //  son suffixe de repli « alles », donc toutes les suppressions sans nom
  //  partagent UN SEUL identifiant et se confondent. Et surtout
  //  `baustelleKaskadenWiederaufnehmen` commence par « si aucun nom, on
  //  saute » : l'entrée reste ouverte À CHAQUE démarrage, sans jamais être
  //  reprise ni fermée. Une promesse de retour qui ne peut pas être tenue.
  //
  //  LE REMÈDE EXISTAIT DÉJÀ TROIS CENTS LIGNES PLUS BAS : l'audit lit les
  //  titres dans `plan.refs[].titel`. On lit la MÊME liste, en REPLI
  //  seulement — quand des noms existent, rien ne change, ni les cibles ni
  //  l'identifiant, et aucune intention en vol ne se dédouble.
  // ------------------------------------------------------------
  const zielNamen = [...new Set([...(plan.baustellen || []), plan.baustelle]
    .map(clean).filter(Boolean))];
  // Le nom porte « Absicht » : `refTitel` tout court existe DÉJÀ plus bas dans
  //  cette même fonction, pour l'audit, et deux `const` du même nom dans une
  //  seule portée ne compilent pas. Le compilateur l'a dit tout de suite.
  const absichtRefTitel = [...new Set((plan.refs || [])
    .map((r) => clean(r && r.titel)).filter(Boolean))];
  const ziele = zielNamen.length ? zielNamen : absichtRefTitel;
  const idNamen = planNamen(plan);
  const kaskade = kaskadeId(KASKADE_ART_BAUSTELLE, idNamen.length ? idNamen : absichtRefTitel);
  const abdruck = kaskadePlanAbdruck(plan);
  const planTage = [...new Set((plan.refs || []).map((r) => clean(r && r.weekTag)).filter(Boolean))].sort();   // les semaines que ce plan renumérote
  // ------------------------------------------------------------
  //  HOTFIX 06.11.2026 (relecture du correctif, 1 bis) — LES FILS DÉJÀ
  //  DÉPLACÉS NE SE DÉPLACENT PAS UNE SECONDE FOIS. Quand `tabellen` refuse, la
  //  cascade s'arrête avant son lot ; la branche `chat`, qui passe AVANT
  //  `tabellen` (aucun réordonnancement ici : train 22), a déjà déplacé les
  //  `chat:konv:*`, mais `state:chatindex` part avec le lot et l'écran
  //  (App.jsx) ne réécrit pas la semaine sur une erreur : la Baustelle reste
  //  planifiée. Mesuré au banc de relecture (semaine A01·B02·C03·D04, index
  //  b1·b2·b3) : le geste suivant recalculait les déplacements depuis l'ancien
  //  index et décalait les fils une seconde fois — le fil de C03 n'existait
  //  plus nulle part. La branche note donc au journal qu'elle a déplacé, et pour
  //  quel plan (`chatMarke`) ; ici, AVANT l'intention et toute écriture :
  //   · même plan → les fils ne bougent plus, seul l'index part (avec le lot) ;
  //   · plan différent, ou fils déplacés à moitié → refus nommé, rien d'écrit ;
  //   · la marque d'une AUTRE cascade ouverte sur une semaine que ce plan
  //     renumérote (une autre Baustelle, une ligne) → refus nommé aussi : ce plan
  //     recalculerait ses déplacements sur le même index périmé.
  //  Un plan sans Kasten ne renumérote rien : il passe comme avant.
  // ------------------------------------------------------------
  let chatSchonVerschoben = null;
  if (an("chat") && planTage.length) {
    for (const eintrag of await retenantDecalage(plan)) {
      const marke = chatMarkeVon(eintrag);
      if (!marke) continue;
      if (eintrag.id === kaskade) {
        if (marke.teilweise || marke.planAbdruck !== abdruck) {
          const e = new Error(`${KASKADE_CHAT_SCHON_VERSCHOBEN}${marke.teilweise ? ", nur zum Teil" : ", seither hat sich die Planung geändert"}. `
            + "Ein zweites Verschieben würde Verläufe überschreiben. Es wurde nichts gelöscht.");
          e.verweigert = true; e.chatMarke = marke;
          throw e;
        }
        chatSchonVerschoben = marke;
        continue;
      }
      // une marque sans semaines (forme inconnue) vaut pour toutes : fermé en cas de doute
      const tage = Array.isArray(marke.tage) ? marke.tage : null;
      if (!tage || tage.some((t) => planTage.includes(t))) {
        const wen = (eintrag.ziele || []).map(clean).filter(Boolean).join(", ");
        const e = new Error(`${KASKADE_CHAT_ANDERS_VERSCHOBEN}${wen ? ` (${wen})` : ""}. `
          + `${eintrag.offen ? "Erst jenes Löschen abschließen." : "Solange sie in dieser Planwoche steht, lässt sich hier nichts löschen."} Es wurde nichts gelöscht.`);
        e.verweigert = true; e.chatMarke = marke; e.kaskade = eintrag.id;
        throw e;
      }
    }
  }
  // ------------------------------------------------------------
  //  HOTFIX 06.11.2026, tour 5 (relecture R4-01, préexistant sur ca85) — UN LOT
  //  DÉJÀ PASSÉ NE SE REJOUE PAS PAR UN NOUVEAU GESTE. Une intention ouverte dont
  //  `speicher` est fait (ou tombé à moitié) alors que les semaines portent ENCORE
  //  ses Kästen (coupure après le lot, avant que l'écran n'écrive la semaine) :
  //  les magasins sont déjà renumérotés. Un nouveau geste qui renumérote ces
  //  semaines-là (la même Baustelle, ou une autre dans la même semaine)
  //  renumérotait une SECONDE fois — les heures de C03, déjà posées sur la place
  //  de B02, partaient avec elle. Refus nommé, AVANT l'intention et toute
  //  écriture. Le refus de reprise le disait déjà (« Neu löschen würde … ») ;
  //  le geste, lui, ne le retenait pas. Sortie : l'outil d'abandon (lot séparé).
  // ------------------------------------------------------------
  if (!wiederaufnahme && !trocken && planTage.length) {
    for (const eintrag of await retenantDecalage(plan, KASKADE_ART_BAUSTELLE)) {
      if (!eintrag || !((eintrag.erledigt || {}).speicher || (eintrag.fehler || {}).speicher)) continue;
      const seine = (eintrag.ziele || []).map(clean).filter(Boolean);
      const traegt = eintrag.id === kaskade || (seine.length && baustellenLoeschplan(plan.quellWochen || [], { baustellen: seine })
        .refs.some((r) => planTage.includes(clean(r.weekTag))));
      if (!traegt) continue;
      const e = new Error(`${KASKADE_SPEICHER_SCHON_UMGESCHRIEBEN}${seine.length ? ` (${seine.join(", ")})` : ""}; die Planung trägt die Baustelle noch. ${NICHT_NEU_LOESCHEN}`);
      e.verweigert = true; e.kaskade = eintrag.id;
      throw e;
    }
  }
  if (an("tabellen") && !wiederaufnahme) await kaskadeTabellenProbe(plan); let journalGefuehrt = !trocken;   // 23.12 : le serveur dit OUI avant le premier chat déplacé, avant le premier fichier effacé
  if (!wiederaufnahme && !trocken) { kaskadeLaeuftHier(kaskade, true); sperre.id = kaskade; }   // R3.4 : la reprise ne rejoue pas le geste en cours
  // HOTFIX 06.11.2026 (point 2) — L'INTENTION GARDE L'EMPREINTE DE SON PLAN
  //  (`planAbdruck`, un champ AJOUTÉ) : la reprise explicite refuse un plan
  //  recalculé qui ne lui ressemble plus. Le geste humain la (re)pose ; la
  //  reprise ne la touche jamais (`null` garde celle qui est là). La reprise
  //  n'ÉLARGIT pas non plus l'intention : elle ne déclare que les branches
  //  qu'elle rejoue (`nurZweige`), l'entrée garde les siennes.
  if (!trocken) try {
    await absichtSchreiben({ id: kaskade, art: KASKADE_ART_BAUSTELLE, wer, drole, grund,
      ziele,
      zweige: Array.isArray(nurZweige) ? nurZweige : KASKADE_ZWEIGE, planAbdruck: wiederaufnahme ? null : abdruck });
  } catch (e) { journalGefuehrt = false; console.warn("[cascade] Kaskade-Journal", e); }
  // Les deux marques sont best-effort par DESIGN : une marque perdue laisse
  // la branche ouverte, donc rejouee une fois de trop — jamais une de moins.
  // Aucune branche ne change de comportement : celle qui jette jette comme
  // avant, et son silence au journal EST son echec.
  const zweigFertig = (zweig, ergebnis = null) => zweigErledigt(kaskade, zweig, ergebnis).catch(() => {});
  const zweigFiel = (zweig, e, angaben = (e && e.tabellenLage) || null) => zweigGescheitert(kaskade, zweig, e, angaben).catch(() => {});   // tour 5 : l'état des tables d'une chute de `tabellen`
  const removed = [];
  // Compteur d'audit HONNÊTE : chaque store réellement écrit compte pour 1.
  let bereiche = 0;
  // n°77 (04.08) : la cascade faisait ~30 lectures + ~30 écritures KV EN
  // SÉRIE — sur le réseau, des dizaines de secondes d'attente muette
  // (« ne marche pas ou prend énormément de temps »). Désormais : TOUTES
  // les lectures partent d'un coup, les écritures sont collectées puis
  // vidées d'un coup. Les transformations, elles, n'ont pas bougé.
  const LESE_KEYS = ["state:material", "state:ln", "state:rechnungzuordnung", "state:baustellenfotos",
    "state:dateien_status", "state:elkontrolle", "state:hinweise", "state:tankbelegzuordnung",
    "state:conf2", "state:conf", "state:durchfuehrung", "state:chatindex", "state:lnklaerung",
    "state:ist", "state:anwesen", "state:psaq", "state:wa", "state:erinner", "state:warueck",
    "state:fuelreq", "state:sonstige_antraege", "state:koordination", "state:fahrgemeinschaft",
    "state:eventlog", "state:planungsfaelle", "state:dispomsgs", "state:msgs", "state:antraege",
    "state:showroom", "state:lohn", "state:finanzen", "state:verwaltung", "state:statistik",
    "state:fuhrpark", "app:stammdaten", "state:notation", "state:notifv2", "state:notifstatus",
    // ============================================================
    //  13.08 · DÉFAUT n°121 (S-150) — LES MODULES NÉS APRÈS LA CASCADE
    //  N'Y SONT JAMAIS ENTRÉS.
    //
    //  Le dialogue de suppression PROMET, mot pour mot : « Material/QR ·
    //  Rückgaben · LN · Dateien · **Zuordnungen** · Benachrichtigungen ».
    //  Mesuré en supprimant FINALTEST-BAU-003 par l'écran :
    //
    //      plan            0     ✓
    //      finanzen    1 → 0     ✓
    //      notifv2    11 → 2     ✓ (les 2 restantes ANNONCENT la suppression)
    //      unterkunft  1 → 1     ✗ une maison pointe encore le chantier
    //      unterkunft_zuordnungen 2 → 2  ✗ des lits restent réservés pour lui
    //
    //  La cause n'est pas un oubli de logique : le module Unterkunft est né
    //  le 07.08, la cascade ne l'a jamais appris. Six magasins portent un nom
    //  de chantier et aucun n'était lu ici — Unterkunft (×2), les trois clés
    //  plurielles de Fahrgemeinschaft, et Projekte.
    //
    //  ET LA SÉMANTIQUE N'EST PAS LA MÊME POUR TOUS. Une maison SURVIT au
    //  chantier : on efface son rattachement, on ne la supprime pas. Une
    //  réservation de lits pour un chantier disparu, elle, n'a plus d'objet.
    //  Un projet survit aussi ; c'est sa ligne vers ce chantier qui part.
    //  Confondre les deux détruirait des données que personne n'a demandé
    //  de détruire.
    // ============================================================
    "state:unterkunft", "state:unterkunft_zuordnungen",
    "state:fahrgemeinschaften", "state:fahrgemeinschaft_vorschlaege",
    "state:fahrgemeinschaft_probleme", "state:projekte",
    // R1-15 (annexe B) — LES DEUX MAGASINS DE L'EINSATZSTEUERUNG MANQUAIENT.
    // `state:steuerfaelle` range ses fils sous `fall:<art>:<baustelle>:<datum>`
    // et `state:distanzmatrix` ses cases sous `dist:<art>:<von>:<nach>` : le
    // nom du chantier est DANS la clef, pas dans un champ, donc ni
    // `hatBaustellenFeld` ni aucune des familles existantes ne pouvait les
    // voir. Un chantier supprime laissait son fil de reponses et ses
    // kilometrages derriere lui.
    "state:steuerfaelle", "state:distanzmatrix",
    // R3.4 · P1 — les documents sortants, rangés sous la clef `<semaine>|<bi>`.
    "state:dokumente",
    // R3.4 · P4 — les magasins que la cascade ne lisait pas (TIEF_SPEICHER, registres).
    ...KASKADE_TIEF_SPEICHER, "state:akten", "state:auditmappen",
    BAUSTELLE_DELETE_AUDIT_KEY];
  const kvAusGlocke = !istGlobalDemo() && (await import("../data/backendFlag.js")).kvAus("notifications"); const geladen = new Map(await Promise.all(LESE_KEYS.filter((k) => !(kvAusGlocke && k === "state:notifv2")).map(async (k) => [k, await sGet(k, null)])));   // K4-NOTIF-KV-AUS : unter read_from["notifications:kv"]="aus" ist die Kopie state:notifv2 nicht mehr gepflegt — weder gelesen noch geschrieben ; die Glocken kommen aus der Tabelle
  const lese = (k, def) => { const v = geladen.get(k); return (v === null || v === undefined) ? def : v; };
  const ausstehend = [];
  const schreibe = (key, val) => { bereiche += 1; ausstehend.push([key, listenFormen(key) ? mitLoeschGeste(lese(key, null), val, key) : val]); };   // 3.5.4 (Listen-Wache) : une clé gardée annonce ce que la cascade retire, et rejoue ses changements sur la valeur relue
  // Semaines RÉELLEMENT affectées (un bloc supprimé) — le plan porte une entrée
  // maps pour TOUTES les semaines ; utiliser maps.keys() comme critère viderait
  // les confirmations/WhatsApp/rappels de toute l'application.
  const betroffen = [...plan.maps.entries()].filter(([, m]) => m.entfernen.size > 0).map(([t]) => t);

  // Material/QR : inventaire conserve, mais toutes les affectations, retours et
  // decisions radar du chantier disparaissent. Cela remet automatiquement les
  // quantites concernees au Lager dans tous les calculs derives.
  // ============================================================
  //  05.09.2026 · S77 — « CE QUI EST DEHORS NE RENTRE PAS PARCE QU'ON A
  //  SUPPRIME LE KASTEN » (« Wenn eine Baustelle verschwindet »).
  //
  //  CE QUE LA LIGNE CI-DESSUS FAISAIT, et son commentaire le disait tout
  //  haut : « cela remet automatiquement les quantites concernees au Lager
  //  dans tous les calculs derives ». Effacer les mouvements d'un chantier,
  //  c'est effacer la SORTIE ; l'article redevient donc disponible au
  //  comptoir. Trois casques, trois gilets et un groupe electrogene
  //  physiquement poses sur un chantier annule redevenaient, d'un clic,
  //  du stock que le radar du Mindestbestand compte, que la valeur du stock
  //  compte, et que le magasin peut ressortir demain a quelqu'un d'autre.
  //  Le tableau d'impact de S77 attend l'INVERSE, mot pour mot : « Material |
  //  3 sorties -> `Rückgabe fällig`, radar 7 jours arme | 3 lignes, echeance
  //  21.09 » — et il range « le radar materiel ne s'arme pas » parmi ses
  //  signatures d'echec.
  //
  //  LA DOCTRINE EXISTE DEJA DANS LA MAISON, ecrite le 05.09 pour la cascade
  //  de l'Austritt (S33, `material/repository.js#mitarbeiterEntfernt`) :
  //  « RIEN ne se rend tout seul » — les sorties encore dehors sont MARQUEES,
  //  le stock ne bouge pas d'un gramme, aucun mouvement de retour n'est cree,
  //  et une DECISION humaine reste a prendre (Rückgabe, Fehlschlag, Verlust).
  //  Un homme qui part et un chantier qui disparait posent la meme question ;
  //  ils recoivent ici la meme reponse.
  //
  //  CE QUI RESTE, EXACTEMENT : une POSITION (article x Baustelle) dont le
  //  net est encore > 0. Tout le reste part avec le chantier comme avant —
  //  une position soldee n'a plus d'objet, et une ligne sans `typ` (les
  //  sidecars anciens) n'est pas une sortie. On garde la position ENTIERE,
  //  sorties ET decharges : n'en garder qu'une moitie fausserait le net que
  //  `artikelStand` recalcule, et le radar mentirait dans l'autre sens.
  //
  //  Wortlaut 40 (« suppression manuelle = TOUT est exclu ») n'est pas
  //  contredit : rien de ce qui APPARTIENT au chantier ne survit. Ce qui
  //  survit est ce qui appartient au LAGER et se trouve dehors — une dette
  //  materielle, pas une donnee de chantier.
  // ============================================================
  const materialUmbau = (material, removed) => { // 27.10.2026 · audit material n°13 — la transformation devient une FONCTION : une fois sur la lecture du début (récit, cloche), une fois DANS la file du magasin, sur le magasin relu
  const entfallenAm = new Date().toISOString();
  const posKey = (x) => `${clean(x && x.artikelId)}|${norm(x && x.baustelle)}`;
  const netto = new Map();
  for (const b of material.bewegungen || []) {
    if (!b || !istBaustelle(b.baustelle, plan)) continue;
    const t = clean(b.typ);
    if (t !== "ausgabe" && !MAT_ABGANG.has(t)) continue;
    const k = posKey(b);
    netto.set(k, (netto.get(k) || 0) + (MAT_ABGANG.has(t) ? -1 : 1) * (mengeZahl(b.menge) || 0));
  }
  // Le seuil est celui des centimes de piece que la maison arrondit partout
  // (`Math.round(x * 100) / 100`) : un net de 0 ne doit pas survivre a une
  // addition de decimales.
  const nochDraussen = new Set([...netto.entries()]
    .filter(([, v]) => Math.round(v * 100) / 100 > 0).map(([k]) => k));
  const bleibtDraussen = (x) => {
    const t = clean(x && x.typ);
    return (t === "ausgabe" || MAT_ABGANG.has(t)) && nochDraussen.has(posKey(x));
  };
  // S77, branche ⑤ — CE QUE LA CLOCHE DIRA, compte par chantier. On ne
  // recompte rien : on regroupe les positions que `nochDraussen` vient de
  // designer. Le nom affiche est celui que PORTE le mouvement, jamais une
  // reconstruction a partir de la forme normalisee.
  const draussenJeBaustelle = new Map();
  for (const b of material.bewegungen || []) {
    if (!b || !istBaustelle(b.baustelle, plan) || !nochDraussen.has(posKey(b))) continue;
    const k = norm(b.baustelle);
    const e = draussenJeBaustelle.get(k) || { name: clean(b.baustelle), positionen: new Set() };
    e.positionen.add(posKey(b));
    draussenJeBaustelle.set(k, e);
  }
  const matBew = (material.bewegungen || []).map((x) => {
    if (!istBaustelle(x.baustelle, plan)) return x;
    if (!bleibtDraussen(x)) { removed.push(x); return null; }
    // Marquee, jamais rebookee : l'ecran et le radar lisent ce drapeau, le
    // stock ne bouge pas.
    //
    // LA DATE NE SE REECRIT PAS. C'est elle qui arme le radar sept jours
    // (`offeneRueckgaben`) : une seconde cascade sur le meme plan — un
    // double clic, un rejeu apres coupure — repousserait l'echeance d'autant,
    // et la relance de la Rückgabe reculerait a chaque tentative. La premiere
    // marque est la bonne : c'est ce jour-la que le chantier a disparu.
    return { ...x, baustelleEntfallen: true,
      baustelleEntfallenAm: clean(x.baustelleEntfallenAm) || entfallenAm,
      baustelleEntfallenGrund: clean(x.baustelleEntfallenGrund) || clean(grund) || null };
  }).filter(Boolean);
  // La Rückgabe deja soumise a la Prüfung d'une position qui reste dehors
  // reste elle aussi : sans elle, la position paraitrait entierement non
  // reclamee alors qu'une photo attend une Freigabe.
  const matRueck = (material.rueckgaben || []).map((x) => {
    if (!istBaustelle(x.baustelle, plan)) return x;
    if (!nochDraussen.has(posKey(x))) { removed.push(x); return null; }
    return { ...x, baustelleEntfallen: true,
      baustelleEntfallenAm: clean(x.baustelleEntfallenAm) || entfallenAm };
  }).filter(Boolean);
  // Les anciens audits de Ausgabe/Rueckgabe alimentent aussi Material-Verlauf.
  // Ils doivent donc partir avec le chantier ; l'acte de suppression reste
  // documente dans BAUSTELLE_DELETE_AUDIT_KEY, separe du Verlauf operationnel.
  // S77 : SAUF ceux d'une position encore dehors — le magasinier qui doit
  // reclamer trois casques a besoin de lire d'ou ils sortent et quand.
  const matAudit = (material.audit || []).filter((x) => {
    if (nochDraussen.has(posKey(x))) return true;
    const del = hatBaustellenFeld(x, plan); if (del) removed.push(x); return !del;
  });
  // Clés déterministes « typ|artikelId|baustelleNorm » → comparaison EXACTE du segment.
  const entscheidungen = Object.fromEntries(Object.entries(material.vorschlagEntscheidungen || {})
    .filter(([k, v]) => !String(k).split("|").some((seg) => planNamen(plan).includes(norm(seg)))
      && !hatBaustellenFeld(v, plan)));
  // R1-13 (annexe B) — DEUX TIROIRS DU MEME MAGASIN RESTAIENT EN ARRIERE.
  // `state:material` porte cinq listes (repository.js : inventar, bewegungen,
  // rueckgaben, verbrauch, nichtErhalten) ; la cascade n'en reecrivait que
  // trois. Un Verbrauch (`schicht.baustelle`) et une mesprise « nicht
  // erhalten » (`baustelle`) continuaient donc de nommer un chantier
  // supprime : le radar du magasinier et le stand par chantier les lisaient
  // encore. Meme regle stricte par champ metier que partout ailleurs ici.
  const matVerbrauch = (material.verbrauch || []).filter((x) => {
    const del = hatBaustellenFeld(x, plan); if (del) removed.push(x); return !del;
  });
  const matNichtErhalten = (material.nichtErhalten || []).filter((x) => {
    const del = hatBaustellenFeld(x, plan); if (del) removed.push(x); return !del;
  });
  return { draussenJeBaustelle, wert: { ...material, bewegungen: matBew, rueckgaben: matRueck,
    verbrauch: matVerbrauch, nichtErhalten: matNichtErhalten,
    vorschlagEntscheidungen: entscheidungen, audit: matAudit } }; }; const { draussenJeBaustelle } = materialUmbau(lese("state:material", {}), removed); await schreibe("state:material", (frisch) => materialUmbau(frisch || {}, []).wert);

  // ============================================================
  //  05.09.2026 · S77 — LA MOITIE DOCUMENTS : « LES PIECES CLASSEES NE
  //  DISPARAISSENT PAS AVEC LE CHANTIER ».
  //
  //  CE QUE LE TABLEAU D'IMPACT DEMANDE, mot pour mot :
  //    « Dateien/Postfach | le Postfach P-4102 se ferme, pieces marquees |
  //      BaustellenPostfach | `Baustelle entfallen`, 8 pieces lisibles, non
  //      detruites »
  //    « Datencenter | pieces `neu`/`bearbeitet` -> `archiviert`, origine
  //      conservee | DatencenterView | 8 entrees, statut `archiviert`,
  //      originaux intacts »
  //  et il range « les pieces classees disparaissent avec le chantier » parmi
  //  ses SIGNATURES D'ECHEC. La decision du 05.09 (16 h) le confirme.
  //
  //  CE QUE LA CASCADE FAISAIT : la boucle juste dessous vide `state:ln`,
  //  `state:rechnungzuordnung` et `state:baustellenfotos` pour le Kasten
  //  supprime, ces valeurs partent dans `removed`, et plus bas leurs binaires
  //  sont mis a null avec leurs lignes d'index. Un LN accepte, une facture de
  //  9 654,30 EUR et quatre photos de terrain — la preuve meme sur laquelle se
  //  regle un litige de Nachtrag — s'en allaient avec le Kasten.
  //
  //  LA MEME DOCTRINE QUE LA MOITIE MATERIEL, vingt lignes plus haut : ce qui
  //  n'appartient pas au chantier ne part pas avec lui. Un document appartient
  //  a la MAISON. On le MARQUE, on ne le detruit pas — et c'est « Dateien &
  //  Postfach » qui archive (decision 18 du 05.09), pas la cascade : elle
  //  RASSEMBLE ici, elle appellera la porte une fois le lot ecrit.
  //
  //  Wortlaut 40 (« suppression manuelle = TOUT est exclu ») n'est pas plus
  //  contredit que par la moitie materiel : ce qui survit n'est pas une
  //  donnee de chantier, c'est une PIECE — un original que la maison doit
  //  pouvoir rouvrir, et dont l'origine dit de quel chantier disparu il vient.
  //
  //  DEUX FORMES, et les confondre compterait deux fois la meme piece :
  //   · la piece dont la SOURCE part avec le chantier (photo du Postfach, LN,
  //     Zuordnung de Rechnung) — le centre ne peut plus l'agreger, l'archive
  //     la lui fournit ;
  //   · le TANKBELEG, dont la source vit dans `state:fuelreq` — un magasin que
  //     cette cascade ne purge pas (le Beleg ne porte aucun champ `baustelle`
  //     au sens de `hatBaustellenFeld`). Seule sa Zuordnung au Kasten part.
  //     Le centre continue donc de l'agreger : on note son origine et on lui
  //     pose son statut, `quelleBleibt`, sans le recopier.
  // ============================================================
  const refTitel = new Map((plan.refs || []).map((r) => [String(r.key), clean(r.titel)]));
  const kastenName = (k) => refTitel.get(String(k)) || clean(plan.baustelle)
    || clean((plan.baustellen || [])[0]) || "";
  // Le MEME predicat que la boucle ci-dessous — on archive exactement ce
  // qu'elle retire, jamais un voisin qui reste debout.
  // OU S'ARRETE LA REGLE. S77 dit « wenn eine BAUSTELLE verschwindet » : un
  // chantier NOMME, celui dont la boite de suppression porte le titre. Le
  // balayage `alles` (« Gesamte Einsatzplanung entfernen », App.jsx) n'est pas
  // cela : c'est une remise a zero de l'import, sa boite promet en toutes
  // lettres que les Dateien partent, et elle exige le mot ecrit. On ne
  // retourne pas cette promesse-la dans le dos de celui qui l'a lue ; la
  // question part a Proprietaire, elle ne se tranche pas ici.
  const archiviertHier = !plan.alles;
  const entfaellt = (k, v) => archiviertHier
    && (remapPipeKey(k, plan) == null || hatBaustellenFeld(v, plan));
  const stuecke = [];
  for (const [k, rec] of Object.entries(lese("state:ln", {}) || {})) {
    if (!rec || !clean(rec.fileId) || !entfaellt(k, rec)) continue;
    const kasten = String(k).split("|").slice(0, 2).join("|");
    stuecke.push({ id: "ln:" + k, dateiId: rec.fileId, name: rec.fname || "Leistungsnachweis",
      kategorie: "ln", bezug: kastenName(kasten), datum: rec.ts || null, wer: rec.wer || "",
      herkunft: { view: "ln", key: k }, quellKey: k, entfalleneBaustelle: kastenName(kasten) });
  }
  for (const [k, rec] of Object.entries(lese("state:rechnungzuordnung", {}) || {})) {
    if (!rec || !clean(rec.dateiId) || !entfaellt(k, rec)) continue;
    stuecke.push({ id: "re:" + k, dateiId: rec.dateiId,
      name: rec.fname || ("Rechnung " + clean(rec.nr)), kategorie: "rechnung",
      bezug: kastenName(k), datum: rec.ts || null, wer: rec.von || rec.akteur || "",
      herkunft: { view: "ln", key: k }, quellKey: k, entfalleneBaustelle: kastenName(k) });
  }
  for (const [k, liste] of Object.entries(lese("state:baustellenfotos", {}) || {})) {
    if (!entfaellt(k, liste)) continue;
    for (const f of Array.isArray(liste) ? liste : []) {
      if (!f || !clean(f.fileId)) continue;
      stuecke.push({ id: "foto:" + f.id, dateiId: f.fileId, name: f.name || "Foto",
        kategorie: "foto", bezug: kastenName(k), datum: f.ts || null, wer: f.von || "",
        herkunft: { view: "postfach", key: k }, quellKey: k, entfalleneBaustelle: kastenName(k) });
    }
  }
  const belege = (lese("state:fuelreq", {}) || {}).belege;
  for (const [belegId, value] of Object.entries(archiviertHier ? (lese("state:tankbelegzuordnung", {}) || {}) : {})) {
    if (remapRefRecord(value, plan) && !hatBaustellenFeld(value, plan)) continue;
    const b = (Array.isArray(belege) ? belege : []).find((x) => x && x.id === belegId);
    if (!b) continue;
    const ziele = Array.isArray(value && value.ziele) ? value.ziele : [];
    const name = clean((ziele.find((z) => z && istBaustelle(z.baustelle, plan)) || {}).baustelle)
      || kastenName((ziele[0] || {}).baustelleKey);
    // Le Beleg reste, SAUF s'il nomme lui-meme le chantier : dans ce cas la
    // cascade l'emporte et l'archive doit le porter comme les autres.
    const bleibt = !hatBaustellenFeld(b, plan);
    const dateien = (Array.isArray(b.dateien) && b.dateien.length ? b.dateien : [b.dateiId]).filter(Boolean);
    dateien.forEach((fid, i) => stuecke.push({
      id: i === 0 ? "tb:" + b.id : `tb:${b.id}#${i + 1}`, dateiId: fid,
      name: b.fname || "Tankbeleg", kategorie: "tankbeleg", bezug: name,
      datum: b.createdAt || null, wer: b.erfasstVon || "",
      herkunft: { view: "fuel", id: b.id }, quellKey: belegId,
      entfalleneBaustelle: name, quelleBleibt: bleibt }));
  }
  // Les originaux des pieces archivees ne sont PAS detruits plus bas : c'est
  // exactement le mot « originaux intacts » du tableau d'impact.
  const bewahrteDateien = new Set(stuecke.map((s) => clean(s.dateiId)).filter(Boolean));

  // Sidecars indexes par weekTag|Kasten : suppression + reindexation des cases
  // suivantes, sans casser leurs LN, photos, factures ou statuts.
  // state:elkontrolle (Bloc 7) porte les mêmes clés pipe `tag|bi|d` — même
  // réindexation, sinon une décision de contrôle glisserait de Kasten.
  for (const key of ["state:ln", "state:rechnungzuordnung", "state:baustellenfotos", "state:dateien_status", "state:elkontrolle"]) {
    const alt = lese(key, {}); const neu = remapMap(alt, plan);
    Object.entries(alt || {}).forEach(([k, v]) => { if (remapPipeKey(k, plan) == null || hatBaustellenFeld(v, plan)) removed.push(v); });
    await schreibe(key, neu);
  }
  await schreibe("state:hinweise", remapHinweise(lese("state:hinweise", {}), plan));
  { const dokAlt = lese("state:dokumente", null); await schreibe("state:dokumente", mitLoeschGeste(dokAlt, dokumenteNachKasten(dokAlt, plan, { wer, grund, removed }))); }   // EXT-19 (3.5.2) : les fiches que la cascade retire passent par la geste de suppression (la Schrumpf-Wache refuse tout autre retrait)
  {
    const sids = entfallendeSids(plan);
    for (const key of KASKADE_TIEF_SPEICHER) await schreibe(key, tiefSpeicherUmbau(key, lese(key, null), plan, sids, removed));
    for (const key of ["state:akten", "state:auditmappen"]) await schreibe(key, registerMarkieren(key, lese(key, null), plan, { grund }));
  }

  // R1-15 (annexe B) — LES DEUX MAGASINS DONT LA CLEF PORTE LE NOM.
  // `state:steuerfaelle` = { faeden: { "fall:<art>:<baustelle>:<datum>": [...] } }
  // `state:distanzmatrix` = { eintraege: { "dist:<art>:<von>:<nach>": {...} } }
  // Le chantier n'y est pas un CHAMP, il est un SEGMENT de la clef : aucune
  // des familles ci-dessus ne pouvait le voir. La normalisation est celle que
  // ces clefs emploient (`schluesselTeil` : minuscules, espaces compactes,
  // deux-points remplaces par un tiret), pas celle de ce fichier — comparer
  // avec la mauvaise laisserait passer tout nom accentue.
  {
    const segmentTeil = (v) => String(v == null ? "" : v).trim().toLowerCase()
      .replace(/\s+/g, " ").replace(/:/g, "-");
    const totenSegmente = new Set(planNamen(plan).concat(
      [plan && plan.baustelle, ...((plan && plan.baustellen) || [])].filter(Boolean),
    ).map(segmentTeil).filter(Boolean));
    const nenntToten = (key) => String(key).split(":").slice(2)
      .some((seg) => totenSegmente.has(segmentTeil(seg)));
    for (const [key, feld] of [["state:steuerfaelle", "faeden"], ["state:distanzmatrix", "eintraege"]]) {
      const alt = lese(key, null);
      if (!alt || typeof alt !== "object" || !alt[feld] || typeof alt[feld] !== "object") continue;
      const neu = {};
      for (const [k, v] of Object.entries(alt[feld])) {
        if (nenntToten(k) || hatBaustellenFeld(v, plan)) { removed.push(v); continue; }
        neu[k] = v;
      }
      await schreibe(key, { ...alt, [feld]: neu });
    }
  }

  for (const key of ["state:tankbelegzuordnung"]) {
    const alt = lese(key, {}); const neu = {};
    for (const [id, value] of Object.entries(alt || {})) {
      const nv = remapRefRecord(value, plan);
      if (nv && !hatBaustellenFeld(nv, plan)) neu[id] = nv; else removed.push(value);
    }
    await schreibe(key, neu);
  }

  // Bestaetigungen utilisent b<index>:t<jour>:p<ligne>. Elles suivent donc la
  // meme reindexation ; la confirmation legacy de la semaine est retiree pour
  // forcer une nouvelle validation du plan modifie.
  const conf2 = lese("state:conf2", {}); const conf2Neu = {};
  for (const [wk, value] of Object.entries(conf2 || {})) {
    const tag = [...plan.maps.keys()].find((t) => wk.startsWith(t + "_"));
    if (!tag || !value || typeof value !== "object") { conf2Neu[wk] = value; continue; }
    const map = plan.maps.get(tag); const schichten = {};
    for (const [sk, sv] of Object.entries(value.schichten || {})) {
      const m = sk.match(/^b(\d+)(:t\d+(?::p\d+)?)$/); if (!m) { schichten[sk] = sv; continue; }
      const oldBi = Number(m[1]); if (map.entfernen.has(oldBi)) continue;
      // S043-3 — SANS GARDE, « bundefined:t3 » ET LA CONFIRMATION EST PERDUE.
      // Un indice de bloc perime ou hors plage ne figure pas dans `indexMap` :
      // `b${undefined}` fabriquait une clef que personne ne relit plus. La
      // branche Durchfuehrung, juste dessous, garde deja ce cas ; conf2 non.
      const nb = map.indexMap.get(oldBi);
      schichten[nb == null ? sk : `b${nb}${m[2]}`] = sv;
    }
    if (Object.keys(schichten).length) conf2Neu[wk] = { ...value, schichten };
  }
  await schreibe("state:conf2", conf2Neu);
  const conf = lese("state:conf", {});
  await schreibe("state:conf", Object.fromEntries(Object.entries(conf || {}).filter(([k]) =>
    !betroffen.some((tag) => k.startsWith(tag + "_")))));

  // Durchführung (constat « fait / pas fait ») porte les MÊMES clés b<bi>:t<d>:p<p>
  // que conf2 — sans réindexation, un « nicht durchgeführt » GLISSERAIT sur le
  // chantier qui prend la place du supprimé : une paie coupée au mauvais homme.
  const durch = lese("state:durchfuehrung", {}); const durchNeu = {};
  for (const [wk, value] of Object.entries(durch || {})) {
    const tag = [...plan.maps.keys()].find((t) => wk.startsWith(t + "_"));
    if (!tag || !value || typeof value !== "object") { durchNeu[wk] = value; continue; }
    const map = plan.maps.get(tag); const schichten = {};
    for (const [sk, sv] of Object.entries(value.schichten || {})) {
      const m = sk.match(/^b(\d+)(:t\d+(?::p\d+)?)$/); if (!m) { schichten[sk] = sv; continue; }
      const oldBi = Number(m[1]); if (map.entfernen.has(oldBi)) { removed.push(sv); continue; }
      const next = map.indexMap.get(oldBi);
      schichten[next == null ? sk : `b${next}${m[2]}`] = sv;
    }
    if (Object.keys(schichten).length) durchNeu[wk] = { ...value, schichten };
  }
  await schreibe("state:durchfuehrung", durchNeu);

  // Chats par Baustelle/Schicht (audit 23.07) : les ids portent l'INDEX du bloc
  // (b_<slug(tag)>_b<bi>[, s_…_t<d>, d_<basis>_<paar>]) — même réindexation que
  // conf2, sinon les fils GLISSENT vers une autre équipe après une suppression.
  // Fil d'une Baustelle supprimée → purgé (cascade documentée).
  let chatIndexImLot = false, chatMarke = null, chatHierVerschoben = 0; const chatZuege = [];
  const chatIndex = lese("state:chatindex", []);
  // Tour 5 (relecture R4-11, préexistant) — H1.3 vaut aussi pour l'INDEX des fils : une
  //  lecture tombée de `state:chatindex` rendait le repli `[]`, « aucun fil », et le lot
  //  renumérotait ist/anwesen/… en laissant les fils sur place (celui de B02 s'affichait
  //  ensuite sous C03). Un plan qui retire des Kästen ne part pas sur un index incertain :
  //  refus nommé avant la première écriture de données (l'intention est déjà posée).
  if (an("chat") && planTage.length && !(frischGelesen("state:chatindex") && !leseFehlerFuer("state:chatindex"))) {
    const e = new Error(`${KASKADE_CHAT_UNSICHER} (Index). Es wurde nichts gelöscht.`);
    e.verweigert = true; e.chatUnsicher = ["state:chatindex"];
    await zweigFiel("chat", e, chatSchonVerschoben);   // tour 6 : un refus R4-11 garde la marque « déjà déplacé » du geste précédent
    throw e;
  }
  if (Array.isArray(chatIndex) && chatIndex.length) {
    const parseKonv = (id) => {
      const d = String(id || "").match(/^d_([bs]_.+?_b\d+(?:_t\d+)?)_(.+)$/);
      const basis = d ? d[1] : String(id || "");
      const m = basis.match(/^([bs]_(.+)_b)(\d+)((?:_t\d+)?)$/);
      return m ? { prefix: m[1], slugTag: m[2], bi: Number(m[3]), rest: m[4], paar: d ? d[2] : null } : null;
    };
    const slugZuTag = new Map([...plan.maps.keys()].map((t) => [slug(t), t]));
    // 1) tout DÉCIDER d'abord, puis lire les fils déplacés EN PARALLÈLE
    //    (n°77 : une lecture réseau par fil, en série, c'était la lenteur).
    const zuege = []; // {von, nach|null}
    const indexNeu = [];
    for (const id of chatIndex) {
      const p = parseKonv(id);
      const tag = p ? slugZuTag.get(p.slugTag) : null;
      if (!p || !tag) { indexNeu.push(id); continue; }
      const map = plan.maps.get(tag);
      if (map.entfernen.has(p.bi)) { zuege.push({ von: id, nach: null }); continue; }
      const nb = map.indexMap.get(p.bi);
      if (nb == null || nb === p.bi) { indexNeu.push(id); continue; }
      const nach = p.paar ? `d_${p.prefix}${nb}${p.rest}_${p.paar}` : `${p.prefix}${nb}${p.rest}`;
      zuege.push({ von: id, nach });
      indexNeu.push(nach);
    }
    chatZuege.push(...zuege);
    // ------------------------------------------------------------
    //  H1.3 · HOTFIX 06.11.2026 (audit prod, lot H1) — « ABSENT » N'EST PAS
    //  « LECTURE TOMBÉE ». `sGet` ne jette jamais : une lecture tombée rend le
    //  repli (`null`), et le fil déplacé était VIDÉ à sa source sans que sa
    //  cible l'ait jamais reçu. La certitude se lit à la porte du magasin, sans
    //  la toucher : `frischGelesen` (le serveur a répondu, présent ou absent)
    //  et `leseFehlerFuer` (la lecture est tombée). UN fil incertain arrête la
    //  branche AVANT sa première écriture : aucun fil touché, l'index intact,
    //  la branche marquée tombée — jamais faite.
    //  Puis l'ordre des deux phases s'inverse : la CIBLE d'abord, la source
    //  ensuite seulement. Une cible qui ne prend pas jette avant qu'aucune
    //  source ne soit vidée. (Vider une clé qui n'est la cible de personne
    //  après avoir posé les cibles ne peut pas écraser une cible : l'ordre ne
    //  change rien aux collisions b3→b2→b1.) Une source que le serveur dit
    //  ABSENTE ne touche pas sa cible, comme avant : la vider détruirait le fil
    //  qu'une cascade arrêtée avant son lot (1 bis : `tabellen` refusée, l'index
    //  de chat est dans le lot) a déjà déplacé là, au geste suivant. (Ce geste
    //  suivant ne rejoue plus les déplacements quand le journal porte la marque
    //  de chat, `chatMarke` plus haut ; ceci reste le filet si elle s'est perdue.)
    // ------------------------------------------------------------
    if (an("chat") && zuege.length && chatSchonVerschoben) {
      // HOTFIX 06.11.2026 (relecture, 1 bis) : déjà déplacés pour CE plan (contrôle
      //  avant l'intention) — seul l'index, calculé sur l'ancien, part avec le lot.
      chatMarke = chatSchonVerschoben;
      await schreibe("state:chatindex", indexNeu); chatIndexImLot = true;
    } else if (an("chat") && zuege.length) {
      const aktionen = await Promise.all(zuege.map(async (z) => {
        if (!z.nach) return { ...z, store: null, sicher: true };
        const quelle = "chat:konv:" + z.von;
        const store = await sGet(quelle, null);
        return { ...z, store, sicher: frischGelesen(quelle) && !leseFehlerFuer(quelle) };
      }));
      const unsicher = aktionen.filter((a) => !a.sicher).map((a) => a.von);
      if (unsicher.length) {
        const e = new Error(`${KASKADE_CHAT_UNSICHER} (${unsicher.length}). Es wurde nichts gelöscht.`);
        e.verweigert = true; e.chatUnsicher = unsicher;
        await zweigFiel("chat", e);
        throw e;
      }
      const ziele = new Set(aktionen.map((a) => a.nach).filter(Boolean));
      // Relecture 1 bis : une écriture de CIBLE tombée en route laisse des fils
      //  peut-être à moitié déplacés ; la marque `teilweise` fait refuser tout geste
      //  suivant qui renumérote (rejouer depuis l'ancien index relirait une source
      //  déjà écrasée par sa voisine). Les cibles toutes posées puis une source qui
      //  ne se vide pas : les fils sont déplacés (marque sans `teilweise`), il reste
      //  une copie en trop. Aucune cible à poser (que des fils à vider) : rejouer
      //  est sûr, rien n'est marqué, comme avant.
      const zielSchreiben = aktionen.filter((a) => a.nach && a.store != null);
      try {
        await Promise.all(zielSchreiben.map((a) => sSet("chat:konv:" + a.nach, a.store)));
      } catch (e) {
        await zweigFiel("chat", e, { verschoben: zuege.length, teilweise: true, planAbdruck: abdruck, tage: planTage });
        throw e;
      }
      try {
        await Promise.all(aktionen.filter((a) => !ziele.has(a.von)).map((a) => sSet("chat:konv:" + a.von, null)));
      } catch (e) {
        if (zielSchreiben.length) await zweigFiel("chat", e, { verschoben: zuege.length, planAbdruck: abdruck, tage: planTage });
        throw e;
      }
      chatMarke = { verschoben: zuege.length, planAbdruck: abdruck, tage: planTage }; chatHierVerschoben = zuege.length;
      // Relecture 1 bis : la marque part DÈS que les fils sont déplacés, pas seulement
      //  à la fin : une cascade coupée entre ici et son lot (une écriture de `dateien`
      //  qui jette, l'onglet fermé) laisse sinon des fils déplacés sans trace, et le
      //  geste suivant les redéplacerait. Le lot passé, `zweigFertig("chat")` l'efface.
      if (zielSchreiben.length) await zweigFiel("chat", new Error("Chat-Verläufe verschoben, Index noch nicht geschrieben"), chatMarke);
      await schreibe("state:chatindex", indexNeu); chatIndexImLot = true;
    }
  }
  // BRANCHE ① — les fils sont deplaces ou vides. Un index vide est une branche
  // FAITE : « rien a faire » n'est pas « pas fait ». (`state:chatindex` lui-meme
  // part avec le lot, branche ④ — c'est la seule ecriture de cette branche qui
  // ne lui appartient pas, et elle est idempotente.)
  //
  // S043-7 — ELLE ETAIT MARQUEE FAITE AVANT QUE SON INDEX SOIT ECRIT. Les
  // `chat:konv:*` partent ici, en direct ; `state:chatindex`, lui, part avec le
  // LOT, bien plus bas. Entre les deux, la branche etait deja declaree faite :
  // si le lot tombait sur cette clef, l'index continuait de nommer les fils
  // qu'on vient de vider, et la reprise SAUTAIT la branche puisqu'elle etait
  // marquee. Elle attend donc son lot (plus bas, apres `lotSchreiben`).
  if (an("chat") && !chatIndexImLot) await zweigFertig("chat");

  // Klärungen LN⇄Einsatzleitung vivent sur {weekTag, bi, tag} — même
  // réindexation que conf2/Durchführung, sinon une Klärung GLISSERAIT sur le
  // chantier qui hérite de l'index libéré (Wortlaut 40 : « tout doit se
  // löschen automatiquement », vérifié le 04.08 sur question de Proprietaire).
  const klaerungen = lese("state:lnklaerung", []);
  await schreibe("state:lnklaerung", (Array.isArray(klaerungen) ? klaerungen : []).filter((k) => {
    const r = (k && k.ref) || {};
    const del = istEntfernteRef(r.weekTag, r.bi, plan) || hatBaustellenFeld(k, plan);
    if (del) removed.push(k);
    return !del;
  }).map((k) => {
    const r = k.ref || {};
    const map = plan.maps.get(String(r.weekTag || ""));
    const next = map && map.indexMap.get(Number(r.bi));
    return next == null || next === Number(r.bi) ? k : { ...k, ref: { ...r, bi: next } };
  }));

  // Donnees terrain rattachees a une ligne du Kasten.
  for (const key of ["state:ist", "state:anwesen", "state:psaq"])
    await schreibe(key, remapEinsatzMap(lese(key, {}), plan));

  // Un plan modifie doit etre renvoye/reconfirme. Les anciens retours WhatsApp
  // de la semaine ne doivent pas reappliquer une affectation supprimee.
  //  07.11.2026, ordre de Proprietaire : une modification sans « Plan senden » ne
  //  retire plus l'envoi (state:wa) — sinon toute la semaine disparaissait du
  //  portail des Mitarbeiter. Le changement reste « veraltet » (date du
  //  planificateur > envoi) et se renvoie par la ligne Plan senden.
  for (const key of ["state:erinner"]) {
    const alt = lese(key, {});
    await schreibe(key, Object.fromEntries(Object.entries(alt || {}).filter(([k]) =>
      !betroffen.some((tag) => k.startsWith(tag + "_")))));
  }
  const waRueck = lese("state:warueck", []);
  await schreibe("state:warueck", (Array.isArray(waRueck) ? waRueck : []).filter((r) => {
    const del = betroffen.includes(String(r && r.tag || "")) || hatBaustellenFeld(r, plan);
    if (del) removed.push(r); return !del;
  }));

  // Stores contenant plusieurs collections metier. state:fahrgemeinschaft
  // ({fahrten:[…]}, chaque fahrt NOMME sa baustelle) rejoint la liste le
  // 04.08 — les trajets d'un chantier supprimé n'ont plus de destination.
  for (const key of ["state:fuelreq", "state:sonstige_antraege", "state:koordination", "state:fahrgemeinschaft"]) {
    const alt = lese(key, {}); const neu = { ...(alt || {}) };
    for (const [feld, value] of Object.entries(neu)) if (Array.isArray(value)) neu[feld] = filterListe(value, plan, removed);
    await schreibe(key, neu);
  }
  // n°121 — les trois clés PLURIELLES de Fahrgemeinschaft (nées après la
  // cascade, à côté de `state:fahrgemeinschaft` qui, lui, y était déjà) : un
  // covoiturage, une proposition ou un incident attachés à un chantier
  // supprimé n'ont plus de destination.
  for (const key of ["state:fahrgemeinschaften", "state:fahrgemeinschaft_vorschlaege",
    "state:fahrgemeinschaft_probleme", "state:unterkunft_zuordnungen"]) {
    const alt = lese(key, null);
    if (alt == null) continue;                      // module jamais utilisé
    if (Array.isArray(alt)) { await schreibe(key, filterListe(alt, plan, removed)); continue; }
    const neu = { ...alt };
    for (const [feld, value] of Object.entries(neu))
      if (Array.isArray(value)) neu[feld] = filterListe(value, plan, removed);
    await schreibe(key, neu);
  }

  // n°121 — CE QUI SURVIT AU CHANTIER. Une maison existait avant lui et
  // existera après : on efface son RATTACHEMENT, jamais la maison. Même
  // chose pour un projet. Les supprimer serait détruire ce que personne n'a
  // demandé de détruire — le contraire exact d'un nettoyage.
  //  DEUX FORMES, et il a fallu la production pour le voir : une Unterkunft
  //  porte `baustelle` (une chaîne), un Projekt porte `baustellen` (un
  //  TABLEAU). Mon premier correctif ne connaissait que la première — et mon
  //  banc, écrit sur la même supposition, le confirmait joyeusement. Un banc
  //  qui recopie l'hypothèse au lieu de lire la donnée ne prouve rien : c'est
  //  la faute des n°53, n°109 et n°120, refaite une quatrième fois le même
  //  jour. Ici, les deux formes sont traitées, et le banc lit la vraie.
  const entkoppeln = (key, sammlung) => {
    const alt = lese(key, null);
    if (alt == null) return;                        // module jamais utilisé
    const liste = Array.isArray(alt) ? alt : (alt[sammlung] || null);
    if (!Array.isArray(liste)) return;
    let beruehrt = 0;
    const neu = liste.map((x) => {
      if (!x || typeof x !== "object") return x;
      let y = x;
      if (typeof x.baustelle === "string" && istBaustelle(x.baustelle, plan)) {
        y = { ...y, baustelle: "" }; beruehrt += 1;
      }
      if (Array.isArray(x.baustellen)) {
        const reste = x.baustellen.filter((b) => !istBaustelle(b, plan));
        if (reste.length !== x.baustellen.length) { y = { ...y, baustellen: reste }; beruehrt += 1; }
      }
      return y;
    });
    if (!beruehrt) return;                          // rien à découpler : on n'écrit pas
    schreibe(key, Array.isArray(alt) ? neu : { ...alt, [sammlung]: neu });
  };
  entkoppeln("state:unterkunft", "unterkuenfte");
  entkoppeln("state:projekte", "projekte");

  // state:lohn : corrections manuelles de paie — celles qui NOMMENT le chantier
  // supprimé partent avec lui (le reste, indexé par MA, ne bouge pas).
  for (const key of ["state:eventlog", "state:planungsfaelle", ...(!drole || drole === "master" ? ["state:dispomsgs"] : []), "state:msgs", "state:antraege", "state:showroom", "state:lohn"]) {   // MJ-C : state:dispomsgs gardée (150400) — seule la voie master écrit la ligne entière
    await schreibe(key, filterListe(lese(key, []), plan, removed));
  }

  // Ecritures financieres explicitement rattachees au chantier. Le registre
  // source et les frais generaux restent intacts ; leurs associations Kasten
  // ont deja ete retirees plus haut.
  const fin = lese("state:finanzen", {}); const finNeu = { ...(fin || {}) };
  for (const feld of ["rechnungen", "ausgaben"])
    if (Array.isArray(finNeu[feld])) finNeu[feld] = filterListe(finNeu[feld], plan, removed);
  await schreibe("state:finanzen", finNeu);

  // Verwaltung/Statistik : Verpflegung et toute autre Kostenposition directe
  // ne doivent plus proposer ni calculer une Baustelle supprimee.
  const kostenIds = new Set();
  const verwaltung = lese("state:verwaltung", {});
  const kostenPositionen = (verwaltung.kostenPositionen || []).filter((x) => {
    const del = hatBaustellenFeld(x, plan);
    if (del) { removed.push(x); if (x && x.id) kostenIds.add(x.id); }
    return !del;
  });
  await schreibe("state:verwaltung", { ...(verwaltung || {}), kostenPositionen });

  const statistik = lese("state:statistik", {});
  const eigeneKosten = (statistik.eigeneKosten || []).filter((x) => {
    const del = hatBaustellenFeld(x, plan);
    if (del) { removed.push(x); if (x && x.id) kostenIds.add(x.id); }
    return !del;
  });
  const zuordnungen = Object.fromEntries(Object.entries(statistik.zuordnungen || {}).filter(([id, value]) => {
    const del = kostenIds.has(id) || hatBaustellenFeld(value, plan);
    if (del) removed.push(value);
    return !del;
  }));
  await schreibe("state:statistik", { ...(statistik || {}), eigeneKosten, zuordnungen });

  // Fuhrpark peut conserver des trajets/coûts enrichis avec une Baustelle.
  // Les véhicules, conducteurs et réglages restent, seules les références au
  // chantier supprimé disparaissent.
  // ============================================================
  //  24.09.2026 — « LES VÉHICULES RESTENT » : LE PARC ENTIER TENAIT DANS UN
  //  SPREAD, ET C'EST UNE ÉCRITURE DU CHARGEMENT QUI POUVAIT LE PERDRE.
  //
  //  `state:fuhrpark` a DEUX formes vivantes : l'objet, et le TABLEAU NU de
  //  véhicules des seeds d'avant P3. Le module le dit et le rattrape à CHAQUE
  //  lecture (`norm`, modules/fuhrpark/repository.js l.200) ; Kraftstoff le
  //  rattrape aussi (modules/kraftstoff/repository.js l.447-448) ; et la
  //  cascade elle-même sait le faire quatre-vingts lignes plus haut, pour les
  //  clefs de Fahrgemeinschaft (`Array.isArray(alt)`).
  //  Ici, `{ ...tableau }` ne rattrapait rien : il fabriquait un objet à clefs
  //  NUMÉRIQUES `{0:…,1:…}`, où `norm()` ne trouve plus `fahrzeuge` — il repart
  //  à `[]` depuis LEER et TOUS les véhicules disparaissent de l'écran. Le
  //  garde-fou du K-1690 (`unveraendertBleibt`, plus bas) ne retenait pas le
  //  coup : la valeur AVAIT changé, donc elle partait.
  //  CE QUI REND LE FAIT GRAVE : cette branche est rejouée AU CHARGEMENT par
  //  la reprise des cascades restées ouvertes (`baustelleKaskadenWiederaufnehmen`,
  //  appelée dans l'effet de montage de components/OfflineLeiste.jsx) ; la
  //  perte serait arrivée sans que personne n'ait cliqué.
  //  UN TABLEAU NU NE PORTE QUE DES VÉHICULES : ni Zuordnungen, ni Ereignisse,
  //  ni Kfz-Kosten à purger. Il n'y a donc RIEN à changer — mais on le pose
  //  QUAND MÊME dans le lot, INCHANGÉ : `unveraendertBleibt` le reconnaît
  //  identique, il n'est jamais envoyé au serveur, ET l'audit continue de le
  //  NOMMER dans `unveraendert` (K-1690 : « nommées dans l'audit, pas effacées
  //  du récit »). Le compte `bereiche` ne bouge pas d'un cran.
  // ============================================================
  const fuhrpark = lese("state:fuhrpark", {});
  if (Array.isArray(fuhrpark)) {
    await schreibe("state:fuhrpark", fuhrpark);
  } else {
    const fuhrNeu = { ...(fuhrpark || {}) };
    for (const feld of ["zuordnungen", "ereignisse", "kfzKosten"])
      if (Array.isArray(fuhrNeu[feld])) fuhrNeu[feld] = filterListe(fuhrNeu[feld], plan, removed);
    await schreibe("state:fuhrpark", fuhrNeu);
  }

  // Une adresse de chantier dans les Stammdaten n'a plus de raison de vivre
  // lorsque ce chantier n'existe plus dans l'Einsatzplanung.
  const stammdaten = lese("app:stammdaten", {}); const adresseBehalten = adresseNurRechtGesperrt({ drole });   // L-REFUS-6 · W4 : sans baustellen.adresse_bearbeiten sous EIN de stammdaten.adresse_nur_recht, l'adresse reste (le serveur la refuserait : 42501, tout le lot tombait)
  const baustellenAdr = Object.fromEntries(Object.entries(stammdaten?.baustellenAdr || {})
    .filter(([name]) => adresseBehalten || !istBaustelle(name, plan)));
  // ============================================================
  //  n°370 · LE PIÈGE LE PLUS VICIEUX DES QUATRE.
  //
  //  Cette ligne réécrit le blob ENTIER à partir d'une lecture, pour ne
  //  changer qu'UN champ (les adresses de chantier). Le jour où elle
  //  lirait un objet FUSIONNÉ — celui de l'écran, taux compris — elle
  //  les REMETTRAIT dans `app:stammdaten` et rouvrirait la faille du
  //  n°370 en silence, sans qu'aucun écran ne bouge : une suppression de
  //  chantier suffirait à ramener douze salaires du mauvais côté de la
  //  serrure. `ohneLohnTeil` ferme cette porte pour de bon, quel que
  //  soit ce que l'appelant a lu.
  // ============================================================
  if (planNamen(plan).length || plan.alles) await schreibe("app:stammdaten", ohneLohnTeil({ ...(stammdaten || {}), baustellenAdr }));   // 23.12 : une LIGNE seule ne touche à aucune adresse — la réécrire quand même faisait refuser tout le lot à l'Einsatzleitung (403)

  // Stellungnahmen sont des dossiers de chantier. Leurs evenements de note
  // associes sont retires avec le dossier afin d'eviter une reference fantome.
  const notation = lese("state:notation", {});
  const stellungIds = new Set();
  const stellungnahmen = (notation.stellungnahmen || []).filter((x) => {
    const del = hatBaustellenFeld(x, plan);
    if (del) { removed.push(x); if (x && x.id) stellungIds.add(x.id); }
    return !del;
  });
  const bewertungEreignisse = (notation.bewertungEreignisse || []).filter((x) => !stellungIds.has(x && x.refId));
  await schreibe("state:notation", { ...(notation || {}), stellungnahmen, bewertungEreignisse });

  // Notifications du chantier : aucune alerte fantome apres suppression.
  const notifAlt = kvAusGlocke ? (((await (await import("../modules/notifications/repository.js")).notificationsRepository.meldungenVomTyp()) || [])) : lese("state:notifv2", []); const notifRemoved = [];   // K4-NOTIF-KV-AUS : unter kvAus dieselbe Auswahl auf der Tabelle (zurückgezogen wird unten, glocke_zurueckziehen)
  const notifNeu = (notifAlt || []).filter((n) => {
    const z = n && n.ziel || {};
    const del = enthaeltBaustelle([n && n.titel, n && n.text].join(" "), plan)
      || istEntfernteRef(z.weekTag, z.bi ?? z.block, plan);
    if (del) notifRemoved.push(n); return !del;
  }).map((n) => {
    const z = n && n.ziel || {}; const map = plan.maps.get(String(z.weekTag || ""));
    const oldBi = Number(z.bi ?? z.block);
    if (!map || !Number.isFinite(oldBi) || map.indexMap.get(oldBi) == null) return n;
    const next = map.indexMap.get(oldBi);
    return { ...n, ziel: { ...z, ...(z.bi != null ? { bi: next } : {}), ...(z.block != null ? { block: next } : {}) } };
  });
  if (!kvAusGlocke) await schreibe("state:notifv2", notifNeu);   // K4-NOTIF-KV-AUS : unter kvAus keine Kopie ; die verschobenen Ziele (bi) zieht die Tabelle NICHT nach (OFFEN, wie heute in der Tabelle)
  const notifIds = new Set(notifRemoved.map((n) => n.id));
  const status = lese("state:notifstatus", {});
  await schreibe("state:notifstatus", Object.fromEntries(Object.entries(status || {}).filter(([id]) => !notifIds.has(id))));

  // S77 — « originaux intacts » : le binaire d'une piece ARCHIVEE ne part
  // pas. Il n'est ni detruit ici, ni retire de l'index juste dessous ; il
  // n'entre donc pas non plus dans les compteurs `dateien`/`indexzeilen` de
  // l'audit, qui comptent ce qui a REELLEMENT ete detruit — jamais une
  // destruction qui n'a pas eu lieu.
  const fileIds = new Set([...collectFileIds(removed)].filter((id) => !bewahrteDateien.has(id)));
  if (an("dateien")) {
    await Promise.all([...fileIds].map((id) => sSet("file:" + id, null)));
    // BRANCHE ② — les binaires sont detruits. Rejouable : mettre a null ce qui
    // est deja null ne detruit rien de plus.
    await zweigFertig("dateien", fileIds.size);
  }
  // R21 (03.09.2026) : le binaire ET sa ligne — voir l'en-tête ci-dessus.
  const indexZeilen = an("dateiindex") ? await fileindexZeilenEntfernen(fileIds) : [];
  // BRANCHE ③ — les lignes d'index sont parties avec eux. Rejouable :
  // `fileindexZeilenEntfernen` ne retire que ce qui est encore la.
  if (an("dateiindex")) await zweigFertig("dateiindex", indexZeilen.length);

  // ============================================================
  //  K-1727 (03.09.2026) — L'OVERLAY DE SUIVI SURVIVAIT À SON FICHIER.
  //  `state:dateien_status` est indexé par `foto:<id>` / `tankbeleg:<id>` /
  //  un dateiId brut, JAMAIS par `tag|bi`. Il traversait donc `remapMap`,
  //  qui renvoie une clef non pipée TELLE QUELLE, et sa valeur
  //  ({status, ts, bearbeiter}) ne porte aucun nom de chantier : ni la clef
  //  ni la valeur ne pouvaient le voir partir. Un chantier supprimé laissait
  //  « bearbeitet · Julia Frank » collé à un fichier qui n'existe plus.
  //  La mesure se fait ici sur ce qui est RÉELLEMENT parti — les binaires
  //  détruits et les identifiants des objets retirés — jamais sur un nom.
  // ============================================================
  //  S77 — ET L'ADRESSE DE LA PIECE ARCHIVEE PART AUSSI. Une piece dont la
  //  source s'en va perd son id au centre (`ln:<tag>|1|0`) : apres la
  //  reindexation, ce meme id designe le LN VIVANT du chantier qui a herite
  //  de la place, et l'ancien suivi (« bearbeitet · Julia Frank ») lui
  //  serait colle. Le suivi de l'archive vit sous « entfallen:<id> », que
  //  `baustelleArchivieren` pose apres le lot. Le TANKBELEG, lui, garde son
  //  id — sa source reste, c'est la meme piece (`quelleBleibt`).
  const wegIds = new Set([...fileIds, ...collectRefIds(removed),
    ...stuecke.filter((s) => !s.quelleBleibt).map((s) => s.id)]);
  const statusPaar = ausstehend.find(([k]) => k === "state:dateien_status");
  if (statusPaar && wegIds.size) {
    statusPaar[1] = Object.fromEntries(Object.entries(statusPaar[1] || {})
      .filter(([k]) => {
        const s = String(k);
        return !wegIds.has(s) && !wegIds.has(s.slice(s.indexOf(":") + 1));
      }));
  }

  // ============================================================
  //  R08 · 03.09.2026 (K-1690) — L'ÉCRITURE QUI NE CHANGEAIT RIEN FAISAIT
  //  ÉCHOUER TOUTE LA SUPPRESSION.
  //  Mesuré à l'écran, en production, cinq fois de suite, rôle
  //  einsatzleiter : `state:lohn` valait `[]` — 2 octets, version 32 → 32.
  //  PERSONNE n'avait écrit : c'est le nom même de la clef K-1690. Or la
  //  cascade lui envoyait quand même le résultat de son filtre — `[]` sur
  //  `[]`, octet pour octet identique — et c'est CE non-geste que le droit
  //  RLS de l'einsatzleiter refusait. Le refus emportait alors le lot, la
  //  suppression restait partielle, et le chantier restait debout.
  //  On ne demande pas au serveur la permission d'écrire ce qui est DÉJÀ
  //  écrit : un blob que la cascade n'a pas modifié ne part plus. Les clefs
  //  réellement modifiées partent comme avant, et celles-ci sont NOMMÉES
  //  dans l'audit (`unveraendert`) — pas effacées du récit.
  //  Comparaison faite contre la valeur LUE au début de la cascade (`geladen`)
  //  : c'est bien « ma transformation n'a rien changé », pas « le disque n'a
  //  pas bougé ». Écrire par-dessus autrui ce qu'on n'a pas modifié ne
  //  pourrait que l'écraser.
  // ============================================================
  /** « Ne porte AUCUNE donnée » — `[]`, `{}`, mais aussi la coquille que la
   *  cascade fabrique pour un magasin jamais utilisé (`{kostenPositionen:[]}`).
   *  N'est consulté QUE pour une clef absente du magasin : y écrire une
   *  coquille vide ne rend rien lisible que `sGet(key, defaut)` ne rende déjà,
   *  et réclame un droit d'écriture pour zéro contenu. */
  const leerAlsGanzes = (v) => {
    if (v === null || v === undefined) return true;
    if (Array.isArray(v)) return v.length === 0;
    if (typeof v !== "object") return false;
    return Object.values(v).every(leerAlsGanzes);
  };
  const unveraendertBleibt = (key, val) => {
    const alt = geladen.get(key); if (typeof val === "function") val = val(alt === undefined ? null : alt); // audit material n°13 — une valeur-fonction se juge sur la lecture du début
    if (alt === null || alt === undefined) return leerAlsGanzes(val);
    try { return JSON.stringify(alt) === JSON.stringify(val); } catch { return false; }
  };
  const unveraendert = ausstehend.filter(([k, v]) => unveraendertBleibt(k, v)).map(([k]) => k);
  const zuSchreiben = ausstehend.filter(([k, v]) => !unveraendertBleibt(k, v));

  // ------------------------------------------------------------
  //  R3.4 · 27.10.2026 — LA BRANCHE « tabellen » PASSE AVANT LE LOT.
  //  Le lot renumérote les Kästen qui suivent (`tag|3` → `tag|2`) et ses
  //  miroirs le suivent dans les tables. Posée après, la branche ④ du serveur
  //  trouvait sous la clef du Kasten supprimé les lignes du VOISIN qui venait
  //  d'en hériter. Avant le lot, chaque clef désigne encore son propre Kasten ;
  //  le lot écrit ensuite des magasins déjà purgés du chantier, que ses
  //  miroirs ne peuvent pas ramener (docs/R34-BAUSTELLE-ALLES-INVENTAR.md, ③).
  // ------------------------------------------------------------
  // ------------------------------------------------------------
  //  12.09.2026 — LA BRANCHE « tabellen » : LE SECOND ÉTAGE.
  //
  //  (Elle passait en dernier jusqu'au 27.10.2026 ; voir l'encadré R3.4
  //  juste au-dessus pour la raison de son déplacement avant le lot.)
  //
  //  CE QU'ELLE NE FAIT PAS, et c'est délibéré. Elle ne devine pas : le serveur
  //  résout le nom en identifiant, refuse si le nom désigne zéro ou plusieurs
  //  chantiers vivants, travaille par clef partout où une clef existe, et ne
  //  touche que les tables de saisie. Une suppression par libellé attraperait
  //  les homonymes, et un chantier effacé par erreur ne revient que par une
  //  photographie.
  //
  //  SON ÉCHEC NE SE TAIT PAS. La branche reste ouverte au journal, donc la
  //  cascade se rejouera ; et la marque de divergence s'ouvre, pour que
  //  personne ne bascule un domaine sur des tables qui gardent un chantier que
  //  l'écran dit supprimé.
  // HOTFIX 06.11.2026 — L'APERÇU DE LA REPRISE s'arrête ICI : tout ce qui
  //  partirait est calculé, rien n'est parti. Il ne rend que des comptes (et
  //  la vue du serveur, une LECTURE : `baustelle_loeschen_vorschau`).
  if (trocken) {
    const index = fileIds.size ? await sGet(FILEINDEX_KEY, []) : [];
    return { trocken: true, kaskade, kaesten: (plan.refs || []).length, reste: resteDerSpeicher(zuSchreiben, geladen), ungelesen: LESE_KEYS.filter((k) => leseFehlerFuer(k)), zweige: {
      chat: { verschieben: chatZuege.filter((z) => z.nach).length, leeren: chatZuege.filter((z) => !z.nach).length },
      dateien: fileIds.size,
      dateiindex: Array.isArray(index) ? index.filter((z) => fileIds.has(indexZeileId(z))).length : 0,
      speicher: zuSchreiben.map(([k]) => k),
      glocke: { zurueckziehen: notifRemoved.length, material: draussenJeBaustelle.size },
      tabellen: await kaskadeVorschau(plan) } };
  }
  let tabellenZeilen = 0, tabellenAbbruch = null;
  if (an("tabellen")) try {
    // PAS DE SERVEUR N'EST PAS UN SERVEUR QUI REFUSE, et confondre les deux
    //  coûte cher dans les deux sens. Sans second étage — le monde de
    //  démonstration, un banc, un poste hors ligne — la branche est SAUTÉE et
    //  se ferme : la laisser ouverte rendrait toute cascade éternellement
    //  inachevée, et la loi « entière ou nulle » ne voudrait plus rien dire.
    //  Un serveur présent qui REFUSE, lui, laisse la branche ouverte : là il y
    //  a vraiment quelque chose à rejouer.
    const { supabase } = DEMO || istGlobalDemo() ? {} : await import("../supabase.js").catch(() => ({}));
    if (!supabase) {
      await zweigFertig("tabellen", { uebersprungen: DEMO || istGlobalDemo() ? "demo" : "kein Server" });
    } else {
      // 12.09.2026 — DEUX FAUTES DE MA MAIN, TROUVÉES AVANT TOUT USAGE RÉEL, et
      //  qui auraient l'une comme l'autre rendu cette branche STÉRILE tout en
      //  la faisant paraître vivante.
      //
      //  ① LE TYPE. Je passais `kaskade` en `p_lauf_id`. Or `kaskade` est
      //  l'identifiant DÉTERMINISTE du journal, un texte de la forme
      //  « baustelle_geloescht:koln-hbf », et le paramètre serveur est un
      //  `uuid`. Un appel distant transtype ses arguments AVANT d'entrer dans
      //  la fonction : l'appel mourait donc au transtypage, sans jamais
      //  atteindre ni la garde des droits ni celle du nom. Zéro ligne
      //  supprimée au second étage, à chaque suppression, depuis la première.
      //
      //  ② LA TRACE. Même si le type était passé, l'écriture de la trace exige
      //  un PASSAGE dont aucune ligne n'était jamais écrite : la clef étrangère
      //  aurait annulé la fonction entière APRÈS ses suppressions.
      //
      //  LE PASSAGE S'OUVRE DONC ICI, et les deux identités cohabitent au lieu
      //  de se confondre : l'uuid du passage voyage dans `p_lauf_id`, et
      //  l'identifiant déterministe du journal est rangé dans la colonne faite
      //  pour lui. Si le passage ne s'ouvre pas, on le DIT et on ne supprime
      //  rien : une suppression sans trace est indiscernable d'une donnée qui
      //  n'a jamais existé.
      const noms = [...new Set([...(plan.baustellen || []), plan.baustelle].map(clean).filter(Boolean))];
      // ------------------------------------------------------------
      //  HOTFIX 06.11.2026, tour 5 (relecture R4-05) — LA PASSE À BLANC DE
      //  CHAQUE NOM AVANT LA PREMIÈRE SUPPRESSION RÉELLE. Le serveur supprime
      //  nom par nom, chaque appel dans sa transaction : sur un plan à
      //  plusieurs noms, `tabellen(B02)` passait, puis `tabellen(X09)`
      //  refusait, et l'arrêt avant `speicher` (1 bis) laissait les tables de
      //  B02 supprimées — `plan_bloecke` compris, donc C03 en position 1 dans
      //  la planification lue des tables — sous des magasins qui la gardaient
      //  en position 2 : la classe de décalage de l'incident. Ce que la
      //  fonction serveur refuserait (droit, nom ambigu, mois clos rendu dans
      //  `gesperrt`) arrête ici, AVANT le passage et avant toute suppression :
      //  le refus dit alors vrai, rien n'a été supprimé dans les tables. Elle
      //  n'écrit rien (`p_trocken:true` rend avant tout DELETE et toute trace).
      // ------------------------------------------------------------
      for (const nom of noms) {
        const { data, error } = (await supabase.rpc("baustelle_tabellen_loeschen", {
          p_baustelle: nom, p_lauf_id: null, p_trocken: true,
        })) || {};
        if (error) throw error;
        const zu = data && typeof data === "object" && Array.isArray(data.gesperrt) ? data.gesperrt.map(clean).filter(Boolean) : [];
        if (zu.length) throw new Error(`Lohnmonat abgeschlossen (${zu.join(", ")}): «${nom}» (Probelauf des Servers)`);
      }
      const { data: laufId, error: laufFehler } = !noms.length ? { data: "nur Zeile", error: null } : await supabase.rpc("baustellen_loeschlauf_oeffnen", {   // 23.12 : une LIGNE seule (sans nom) n'efface rien dans les tables — demander le passage la faisait refuser à l'Einsatzleitung, après les chats et les fichiers
        p_wer: wer || "Kaskade", p_grund: grund || null, p_kaskade_key: kaskade, p_drole: drole || null,
      });
      if (laufFehler || !laufId) throw laufFehler || new Error("kein Loeschlauf");
      // Tour 5 (relecture R4-14) — UNE RÉPONSE PERDUE N'EST PAS UN REFUS. Un
      //  refus SQL (code SQLSTATE) a annulé la transaction de ce nom : rien n'est
      //  supprimé pour lui. Toute autre chute (exception réseau, erreur sans code)
      //  peut suivre une suppression faite : l'état du serveur se RELIT
      //  (`baustelle_loeschen_vorschau`, une lecture) au lieu d'être affirmé.
      //  Supprimé → le nom compte comme fait, la cascade continue (tables et
      //  magasins restent d'accord) ; encore là → refus vrai ; illisible → refus
      //  « unklar ». On s'arrête au premier nom qui ne passe pas.
      const geloescht = [];
      for (const nom of noms) {
        let fehler = null, data = null;
        try {
          const r = (await supabase.rpc("baustelle_tabellen_loeschen", {
            p_baustelle: nom, p_lauf_id: laufId, p_trocken: false,
          })) || {};
          data = r.data; fehler = r.error || null;
        } catch (e) { fehler = e || new Error("Netzabbruch"); }
        if (!fehler) { geloescht.push(nom); tabellenZeilen += (data && data.zeilen) || 0; continue; }
        const lage = sqlRefus(fehler) ? "steht" : await tabellenLageNachFehler(supabase, nom);
        if (lage === "geloescht") { geloescht.push(nom); continue; }
        const rest = noms.slice(noms.indexOf(nom) + 1);
        const e = fehler instanceof Error ? fehler : Object.assign(new Error(clean(fehler && fehler.message) || "unbekannt"), fehler || {});
        e.tabellenLage = { geloescht: [...geloescht], nichtGeloescht: lage === "steht" ? [nom, ...rest] : rest, unklar: lage === "unklar" ? [nom] : [] };
        throw e;
      }
      // 24.09.2026 — `.catch()` N EXISTE PAS SUR UN CONSTRUCTEUR SUPABASE, et
      //  cette ligne a coute cher. `supabase.rpc(...)` ne rend pas une Promise
      //  mais un `PostgrestFilterBuilder` : un THENABLE, qui porte `then` et
      //  rien d autre. Ecrire `.catch(...)` dessus leve donc
      //  « rpc(...).catch is not a function » — non pas quand le serveur
      //  refuse, mais TOUJOURS, des la premiere execution.
      //
      //  CE QUE CA FAISAIT, mesure a l ecran en production le 24.09 : les
      //  tables etaient DEJA supprimees (la boucle ci-dessus a rendu ses
      //  comptes), puis cette ligne jetait, et le `catch` de la cascade
      //  concluait « je n ai pas pu regarder » — `tabellenZeilen = null`, la
      //  branche marquee TOMBEE, le passage de suppression jamais referme.
      //  Une suppression reelle etait donc enregistree comme un echec, son
      //  compte perdu, et la reprise de `OfflineLeiste` la rejouait a CHAQUE
      //  chargement de page, indefiniment (trois reprises en six secondes,
      //  mesurees).
      //
      //  La forme juste est le `try` : `await` sur un constructeur Supabase ne
      //  jette pas pour un refus du serveur (il rend `{ data, error }`) ; il ne
      //  jette que pour le reseau, et c est cela seul qu on voulait absorber.
      try {
        // S043-6 — LE REFUS DU SERVEUR PASSAIT INAPERCU. `await` sur un
        // constructeur Supabase ne JETTE pas pour un refus : il rend
        // `{ error }`, que ce `try` ne pouvait pas voir. Le passage de
        // suppression restait donc ouvert sans que rien ne le dise.
        const { error: se } = !noms.length ? {} : (await supabase.rpc("baustellen_loeschlauf_schliessen", {
          p_lauf_id: laufId, p_kaesten: noms.length, p_vollstaendig: true, p_unvollstaendig: [],
        })) || {};
        if (se) console.warn("[cascade] loeschlauf_schliessen", se);
      } catch { /* refermer le passage est un appui ; son echec ne defait pas la suppression */ }
      // ------------------------------------------------------------
      //  T11 · 24.10.2026 — LA BRANCHE QUI SE REFERME LÈVE SA PROPRE MARQUE.
      //
      //  MESURÉ le 24.10 (docs/RENDUS/divergenzmarken-24-10.md) : seize
      //  Divergenzmarken ouvertes en production, dont une part posée par CETTE
      //  branche-ci à ses échecs d'avant le correctif de clef étrangère. La
      //  branche referme bien son journal quand elle réussit — y compris lors
      //  d'une reprise après coupure (`kaskadenWiederaufnahme`) — et ne
      //  rappelait JAMAIS la levée. Une cascade rejouée AVEC SUCCÈS laissait
      //  donc debout la marque de son propre échec : les deux mécanismes ne se
      //  parlaient pas.
      //
      //  LA LEVÉE EST BORNÉE À SA SOURCE, et c'est tout le point. La porte
      //  d'avant (`divergenz_aufheben(wer, grund)`) levait TOUT ce qui était
      //  ouvert : l'appeler ici aurait signé, du même geste, une restauration
      //  qui n'a réellement pas atteint les tables. `divergenz_quelle_aufheben`
      //  ne peut lever que ce que CETTE cascade a posé, parce que la pose
      //  (plus bas, dans le catch) nomme sa source : l'identifiant
      //  déterministe du journal, le MÊME à l'échec et à la reprise.
      //
      //  BEST-EFFORT, comme la pose qui lui répond. Le refus de droit est
      //  attendu et normal : la garde de la fonction est `config.write`, que
      //  tout profil capable d'ouvrir cette cascade ne porte pas — la marque
      //  reste alors ouverte, exactement comme avant ce lot, et l'humain la
      //  lève par la porte de son id. Une levée qui ne passe pas ne défait pas
      //  une suppression que l'homme a demandée, et elle ne se tait pas.
      //  `await` sur un constructeur Supabase NE JETTE PAS pour un refus du
      //  serveur (il rend `{ error }`) : on lit donc les deux chemins, la
      //  leçon de S043-6 vingt lignes plus haut.
      // ------------------------------------------------------------
      try {
        const { error: ae } = (await supabase.rpc("divergenz_quelle_aufheben", {
          p_quelle: kaskade, p_wer: wer || "Kaskade",
          p_grund: "Die Kaskade hat die Tabellen erreicht: " + tabellenZeilen
            + " Zeile(n) in " + noms.length + " Kasten",
        })) || {};
        if (ae) console.warn("[cascade] divergenz_quelle_aufheben", ae);
      } catch (e) { console.warn("[cascade] divergenz_quelle_aufheben", e); }
      await zweigFertig("tabellen", tabellenZeilen);
    }
  } catch (e) {
    // NULL et non zéro : zéro veut dire « rien à supprimer », null veut dire
    //  « je n'ai pas pu regarder ». Confondre les deux est précisément la faute
    //  qui a rendu cette branche invisible.
    tabellenZeilen = null;
    await zweigFiel("tabellen", e);   // tour 5 : `e.tabellenLage` (ce que les tables ont déjà perdu) part en `angaben`, pour le conseil d'un refus de reprise
    console.warn("[cascade] Tabellen (Baustelle entfallen)", e);
    try {
      const { supabase: sb } = await import("../supabase.js").catch(() => ({}));
      if (sb) await sb.rpc("divergenz_setzen", {
        // 24.09.2026 — LE MOT DOIT ETRE CELUI DE LA TABLE. `divergenz_marken`
        //  porte `check (geste in ('werksreset','wiederherstellung','kaskade',
        //  'demo','manuell'))` depuis la migration k2 du 12.09 ; « baustelle_
        //  kaskade » n y a jamais figure. L insertion tombait donc sur 23514,
        //  que PostgREST rend en 400, et la marque qui devait AVERTIR un humain
        //  d une divergence ne s ecrivait jamais. Le refus etait invisible :
        //  le `catch` juste en dessous l avale, par conception (« la marque est
        //  un appui »). Deux silences l un sur l autre.
        p_geste: "kaskade", p_wer: wer || "Kaskade",
        p_grund: "Die Kaskade hat die Tabellen nicht erreicht: " + String((e && e.message) || e),
        // T11 — LA MARQUE NOMME QUI L'A POSEE. Sans cette source, la branche
        //  ne peut pas lever SA marque a son prochain succes : la seule porte
        //  disponible leverait tout, y compris la marque d une restauration
        //  dont le defaut, lui, reste entier. `kaskade` est l identifiant
        //  DETERMINISTE du journal — le meme a l echec et a la reprise, donc
        //  le lien tient meme quand la reprise a lieu des jours plus tard,
        //  depuis un autre poste.
        p_quelle: kaskade,
      });
    } catch { /* la marque est un appui ; son échec ne change pas le constat */ }
    // ------------------------------------------------------------
    //  1 bis · HOTFIX 06.11.2026 (incident staging) — LE REFUS DU SERVEUR ICI
    //  ARRÊTE LA CASCADE AVANT `speicher`. Elle continuait : le lot renumérotait
    //  ~50 magasins, l'écran réécrivait la semaine, et le chantier restait dans
    //  les tables — une suppression « faite » d'un côté, debout de l'autre, et
    //  une intention qu'aucune reprise sûre ne pouvait plus finir. La marque de
    //  divergence (ci-dessus) reste. CE QUI EST DÉJÀ ÉCRIT, et cela se dit
    //  (banc hotfix-kaskade ⑨) : `chat`, `dateien` et `dateiindex` passent AVANT
    //  cette branche — les fils déplacés, les binaires détruits, leurs lignes
    //  d'index. Les réordonner est le train 22 ; ici on ne réordonne rien.
    // ------------------------------------------------------------
    tabellenAbbruch = e;
  }

  // n°77 : tout part d'un coup — mais un lot qui tombe à moitié se DIT
  // désormais, se rejoue une fois, et laisse sa trace (R08, 03.09.2026).
  const lotAn = an("speicher") && !tabellenAbbruch;
  const gescheitert = lotAn ? await positionsUmbau(() => lotSchreiben(zuSchreiben)) : [];   // UMZUG U6 R8 : die Verschiebung positionsindizierter Schlüssel (ist/anwesen/psaq/hinweise/elkontrolle) nimmt den heutigen Weg, nie die Tür je Zeile
  // R3.4 · P1 — LES SEMAINES HORS ÉCRAN suivent leurs magasins, comme l'écran
  //  écrit les siennes après la cascade (`baustellenLoeschplanAlle`). Seulement
  //  si le lot est passé : sinon la semaine garde ses Kästen ET ses magasins
  //  leur numérotation, et la reprise repart d'un état cohérent.
  let wochenAusserhalb = 0;
  if (lotAn && !gescheitert.length && !wiederaufnahme) {
    for (const tag of plan.ausserhalb || []) {
      const m = plan.maps.get(tag);
      if (!m || !m.entfernen.size) continue;
      try { await planungRepository.writeWeek(tag, plan.weeks[m.wi]); wochenAusserhalb += 1; }
      catch (e) { gescheitert.push({ key: "plan:week:" + tag, fehler: clean(e && e.message) || "unbekannt", kollision: !!(e && e.kollision) }); }
    }
  }
  // BRANCHE ④ — LE LOT. Il n'est toujours pas tout-ou-rien (R08 : rien
  // n'annule une promesse en vol), mais il n'est plus MUET au dela de son
  // propre appel : une clef tombee laisse la branche OUVERTE, et la reprise
  // rejouera le lot entier — reecrire un magasin deja purge le laisse tel
  // quel, c'est ce qui rend la branche rejouable.
  if (lotAn && gescheitert.length) await zweigFiel("speicher", new Error(gescheitert.map((g) => g.key).join(", ")));
  else if (lotAn) await zweigFertig("speicher", zuSchreiben.length);
  // S043-7, suite — la branche chat se prononce ICI quand son index etait dans
  // le lot : faite si l'index est parti, TOMBEE sinon, pour que la reprise la
  // rejoue au lieu de la sauter.
  if (chatIndexImLot && !lotAn) await zweigFiel("chat", new Error("Chat-Verläufe verschoben, Index nicht geschrieben (Abbruch vor dem Lot)"), chatMarke);   // relecture 1 bis : la marque dit pour quel plan
  else if (chatIndexImLot) {
    const indexFiel = gescheitert.some((g) => g.key === "state:chatindex");
    if (indexFiel) await zweigFiel("chat", new Error("state:chatindex"), chatMarke);
    else await zweigFertig("chat");
  }
  // ------------------------------------------------------------
  //  BRANCHE ⑤ — LA CLOCHE `material`, ET ELLE PART APRES LA PURGE.
  //  `state:notifv2` vient d'etre reecrit par le lot ci-dessus, a partir de
  //  la liste LUE au debut de la cascade : une cloche posee avant serait
  //  effacee par le geste meme qui l'envoie. Elle part donc ici, la ou plus
  //  rien ne la reecrit.
  //  Best-effort comme toute cloche de la maison (« la cloche ne fait jamais
  //  echouer l'acte ») — mais plus SANS SUITE : la branche non marquee reste
  //  ouverte au journal, et la reprise la sonnera. L'id deterministe fait le
  //  reste : sonner deux fois REMPLACE, le tableau de S77 compte toujours
  //  cinq cloches, aucune doublee.
  // ------------------------------------------------------------
  let glocken = 0;
  if (an("glocke") && !tabellenAbbruch) try {   // HOTFIX 06.11.2026 : rien après une `tabellen` refusée (1 bis), ni hors de la reprise choisie (2 bis)
    // 26.10.2026 · audit W2 (plan KV, constat) — LES AVIS DU CHANTIER QUITTENT
    // AUSSI LA TABLE. La purge ci-dessus ne retire que la copie `state:notifv2` ;
    // en Production la cloche lit la table `notifications` (read_from = tables),
    // et ces avis y restaient ouverts pour toujours. Le retrait passe par la
    // façade : en `tables`, glocke_zurueckziehen chez tous les destinataires ; en
    // `kv`, la copie est déjà purgée et le retrait n'y trouve plus rien.
    const notifWeg = [...new Set([...notifRemoved.map((n) => n && n.id), ...((await import("../data/backendFlag.js")).kvAus("notifications") && !istGlobalDemo() ? ((await (await import("../modules/notifications/repository.js")).notificationsRepository.meldungenVomTyp()) || []).filter((n) => { const z = n && n.ziel || {}; return enthaeltBaustelle([n && n.titel, n && n.text].join(" "), plan) || istEntfernteRef(z.weekTag, z.bi ?? z.block, plan); }).map((n) => n && n.id) : [])].filter(Boolean))];   // E 29.10 : unter kvAus auch die Glocken nur in der Tabelle
    if (notifWeg.length && !istGlobalDemo()) {
      const { notificationsRepository } = await import("../modules/notifications/repository.js");
      await notificationsRepository.zurueckziehenAlle(notifWeg);
    }
    if (draussenJeBaustelle.size) {
      const { notificationsRepository } = await import("../modules/notifications/repository.js");
      for (const e of draussenJeBaustelle.values()) {
        await notificationsRepository.sende(
          baustelleMaterialDraussenNotif({ baustelle: e.name, positionen: e.positionen.size }));
        glocken += 1;
      }
    }
    await zweigFertig("glocke", glocken);
  } catch (e) {
    await zweigFiel("glocke", e);
    console.warn("[cascade] Glocke Material (Baustelle entfallen)", e);
  }

  // ------------------------------------------------------------
  //  S77 — LES PIECES PASSENT `archiviert`, ET ELLES PASSENT APRES LE LOT.
  //  `state:dateien_status` vient d'etre reecrit par le lot, a partir de la
  //  liste LUE au debut de la cascade : un statut pose AVANT serait efface
  //  par le geste meme qui le pose — exactement le piege de la cloche
  //  voisine. Il part donc ici, la ou plus rien ne le reecrit.
  //  La porte est celle du domaine (« seul Dateien & Postfach archive ») et
  //  elle recoit le role : la matrice `dateien` accueille master, chefin et
  //  einsatzleiter, donc tout profil qui a pu ouvrir cette cascade ; un
  //  appelant muet passe comme partout ailleurs (n°250 ⑥).
  //  Best-effort comme la cloche — une archive qui n'a pas pu s'ecrire ne
  //  fait pas echouer une suppression que l'homme a demandee — mais elle ne
  //  se tait pas : `archiviert` compte ce qui est REELLEMENT au magasin.
  // ------------------------------------------------------------
  let archiviert = 0;
  try {
    if (lotAn && stuecke.length) {   // HOTFIX 06.11.2026 : l'archive suit le lot — sans lot, rien ne s'archive
      const archiv = await dateienRepository.baustelleArchivieren(stuecke,
        { wer, grund, drole: drole || "" });
      archiviert = archiv ? stuecke.filter((s) => archiv[s.id]).length : 0;
    }
  } catch (e) { console.warn("[cascade] Archiv der Baustellen-Dokumente", e); }
  // ------------------------------------------------------------
  //  S33 bord (2) — L'INTENTION SE FERME QUAND TOUTES LES BRANCHES SONT LA,
  //  et AVANT l'audit : l'audit doit pouvoir dire si la cascade s'est fermee.
  //  `absichtSchliessen` REFUSE de fermer une intention dont une branche
  //  manque — c'est le journal, et lui seul, qui decide si la cascade est
  //  entiere. Une cascade partielle reste donc ouverte et la reprise la
  //  reprendra : « soit entiere soit nulle » se lit ici « entiere, au
  //  besoin plus tard » — car des effets deja partis ne se rappellent pas.
  // ------------------------------------------------------------
  let kaskadeGeschlossen = false;
  try {
    const zu = await absichtSchliessen(kaskade);
    kaskadeGeschlossen = !!(zu && zu.geschlossen);
  } catch (e) { console.warn("[cascade] Kaskade-Journal schliessen", e); }
  if (!wiederaufnahme) { kaskadeLaeuftHier(kaskade, false); sperre.id = null; }
  // HOTFIX 06.11.2026 : une reprise qui n'a rejoué qu'une partie (2 bis) et
  //  laisse l'intention ouverte n'a rien supprimé « en entier » — l'audit et le
  //  Verlauf le disent comme pour un lot tombé.
  const teilReprise = Array.isArray(nurZweige) && !kaskadeGeschlossen;
  const altAudit = lese(BAUSTELLE_DELETE_AUDIT_KEY, []);
  const altListe = Array.isArray(altAudit) ? altAudit : [];
  // ============================================================
  //  24.09.2026 — L'AUDIT D'UNE REPRISE NE S'EMPILE PLUS.
  //  MESURE EN PRODUCTION : `state:baustelle_delete_audit` portait 109 lignes
  //  dont 99 de REJEU — 131 Ko — pour quatre suppressions posees les 13 et
  //  17.09 ; sur le staging, 308 lignes de rejeu, 421 Ko. Une reprise qui ne
  //  trouve plus rien a supprimer ecrivait une ligne d'audit ENTIERE a chaque
  //  chargement de page, et de chaque profil : le protocole du Datencenter
  //  (`modules/datencenter/components/DatencenterView.jsx`, qui le lit dans
  //  son effet de montage) grossissait d'une ligne pour un geste que personne
  //  n'avait pose. La reprise d'une MEME cascade tient desormais dans UNE
  //  ligne, qui COMPTE ses essais et porte la date du premier — rien ne
  //  s'empile.
  //  CE QUE CETTE LIGNE NE GARDE PAS, et il faut le dire au lieu d'ecrire
  //  « rien n'est cache » : elle porte l'etat du DERNIER rejeu. Les comptes
  //  d'un rejeu precedent — `unvollstaendig`, `bereiche`, `geschrieben`,
  //  `glocken` — sont REMPLACES, pas conserves, et son `ts` avance pendant que
  //  sa place dans la liste ne bouge pas. Ce qui a echoue reste nomme
  //  AILLEURS, branche par branche : `fehler` dans `state:kaskade_journal`, et
  //  la ligne `kaskade_wiederaufgenommen` du Verlauf. Le protocole du
  //  Datencenter, lui, ne montre plus que le dernier etat de chaque reprise.
  //  LA LIGNE DU GESTE HUMAIN (`wiederaufnahme:false`) N'EST JAMAIS TOUCHEE :
  //  c'est elle qui fait foi. La recherche ci-dessous ne regarde QUE les
  //  lignes de reprise, et seulement celles de la MEME cascade.
  //  UNE SEULE LECTURE D'HORLOGE (`auditJetzt`) sert au `ts` et au repli de
  //  `ersterVersuchAm` : deux lectures dans le meme objet feraient deux
  //  instants pour un seul fait.
  // ============================================================
  const auditJetzt = new Date().toISOString();
  let alterIndex = -1;
  if (wiederaufnahme) for (let i = altListe.length - 1; i >= 0; i -= 1) {
    const a = altListe[i];
    if (a && a.wiederaufnahme && a.kaskade === kaskade) { alterIndex = i; break; }
  }
  const alterVersuch = alterIndex >= 0 ? altListe[alterIndex] : null;
  const eintrag = { id: alterVersuch ? alterVersuch.id : auditIdFrei(altListe, `bst-audit-${Date.now()}`),   // Hotfix 02.11. : zwei Löschungen in derselben Millisekunde (Staging-Robot 07.10.) trugen dieselbe id — die Zeile je id (KERN) hielt nur eine
    baustelle: plan.baustelle || null,
    baustellen: planNamen(plan), wer, grund,
    // Ronde ABC : QUI, avec QUEL droit — et si ce droit a seulement ete
    // DEMANDE. `rolleGeprueft:false` = l'appelant n'a pas declare son role ;
    // l'audit le dit au lieu de laisser croire a un controle qui n'a pas eu lieu.
    drole: drole || null, rolleGeprueft: recht.geprueft,
    ts: auditJetzt, kaesten: (plan.refs || []).length, wochenAusserhalb, bereiche, dateien: fileIds.size,
    // R21 (03.09.2026) : combien de LIGNES d'index sont parties avec eux.
    indexzeilen: indexZeilen.length,
    // R08 (03.09.2026, K-1690/K-1691) : ce que le lot n'a PAS réussi à écrire.
    // Vide = suppression complète ; non vide = suppression PARTIELLE, nommée.
    // S043-8 — « vollstaendig: true » ALORS QUE LES TABLES N'ETAIENT PAS
    // TOUCHEES. `vollstaendig` ne se calculait que sur le lot KV ; quand la
    // branche `tabellen` tombait (`tabellenZeilen === null`, « je n'ai pas pu
    // regarder »), seul le nom de l'action changeait, et l'audit affirmait
    // quand meme une suppression ENTIERE. Il ne l'affirme plus.
    // La dette du second etage se dit dans SON champ : `unvollstaendig` est la
    // liste des CLEFS du lot que le serveur a refusees (K-1690), et y glisser
    // le nom d'une branche ferait lire « state:tabellen » a qui la relit.
    unvollstaendig: gescheitert.map((g) => g.key),
    tabellenOffen: tabellenZeilen === null,
    vollstaendig: gescheitert.length === 0 && tabellenZeilen !== null && !teilReprise,
    // R08 (03.09.2026, K-1690) : traversé mais IDENTIQUE, donc jamais envoyé —
    // et `geschrieben`, le nombre de magasins réellement partis sur le réseau.
    unveraendert, geschrieben: zuSchreiben.length, adresseBehalten,   // L-REFUS-6 · W4 : « adresse conservée » (sans le droit, sous EIN)
    // S33 bord (2) : l'identifiant de la cascade, et si le journal a pu être
    // tenu. `journalGefuehrt:false` = l'intention n'a pas pu s'écrire, donc
    // cette cascade-ci n'est PAS rattrapable — l'audit le dit au lieu de
    // laisser croire à un filet qui n'existe pas.
    kaskade, journalGefuehrt, kaskadeGeschlossen, wiederaufnahme: !!wiederaufnahme,
    // S77 : combien de cloches `material` sont parties (une par chantier dont
    // il reste quelque chose dehors).
    glocken,
    // S77, moitie DOCUMENTS : combien de pieces sont passees `archiviert` au
    // Datencenter — originaux intacts, origine conservee. Zero n'est pas un
    // aveu : un chantier sans piece n'en archive aucune.
    archiviert,
    // Combien de fois CETTE reprise a rejoue, et depuis quand. Le compte
    // remplace la pile : une ligne par cascade reprise, jamais une ligne par
    // ouverture de page. Zero sur un geste humain — il n'a rien rejoue.
    wiederaufnahmeVersuche: wiederaufnahme
      ? ((alterVersuch && alterVersuch.wiederaufnahmeVersuche) || 0) + 1 : 0,
    ersterVersuchAm: wiederaufnahme
      ? ((alterVersuch && (alterVersuch.ersterVersuchAm || alterVersuch.ts)) || auditJetzt)
      : auditJetzt };
  let auditFehler = null;
  // L'audit s'écrit MÊME quand le lot est tombé : c'est précisément le cas où
  // il fait foi (K-1690 : l'écran ne montrait qu'un toast, le disque rien).
  try {
    await sSet(BAUSTELLE_DELETE_AUDIT_KEY, alterVersuch
      ? altListe.map((a, i) => (i === alterIndex ? eintrag : a))
      : [...altListe, eintrag]);
  } catch (e) { auditFehler = e; }
  // La trace universelle (cahier §1) reçoit l'acte de suppression. Le champ
  // s'appelle `geloescht`, PAS `baustelle(n)` : une cascade ULTÉRIEURE d'un
  // chantier homonyme purgerait sinon ce protocole — or il est la seule chose
  // qui doit survivre à une suppression.
  try {
    await logEreignis({ domaene: "planung",
      // R08 (03.09.2026) : une suppression partielle n'est PAS une suppression.
      // Le journal ne peut pas dire « geloescht » d'un chantier encore debout.
      // 12.09.2026 — `gescheitert` ne dit que les magasins que le LOT n'a pas
      //  écrits, c'est-à-dire le PREMIER étage. La branche des tables pouvait
      //  donc tomber entièrement pendant que ce mot restait « geloescht », le
      //  mot plein, et l'écran affichait « vollständig gelöscht » à un homme
      //  dont le chantier survivait dans quarante-quatre lignes. Le second
      //  étage compte maintenant dans le mot.
      aktion: (gescheitert.length || tabellenZeilen === null || teilReprise)
        ? "baustelle_teilweise_geloescht" : "baustelle_geloescht",
      akteur: wer, rolle: drole || null, grund,
      details: { geloescht: [...new Set([...(plan.refs || []).map((r) => clean(r.titel)),
        ...((plan.baustellen || []).map(clean))])].filter(Boolean),
        kaesten: eintrag.kaesten, wochen: [...new Set((plan.refs || []).map((r) => r.weekTag).filter(Boolean))], bereiche, dateien: fileIds.size,   // wochen : le rang des autres Baustellen ne change que dans ces semaines-là (Verlauf de la ville)
        indexzeilen: indexZeilen.length,
        // S33 bord (2) / S77 : le journal, les cloches, et si ce passage-ci
        // etait une REPRISE — sinon deux lignes identiques a une heure d'ecart
        // laisseraient croire a deux suppressions.
        kaskade, glocken, wiederaufnahme: !!wiederaufnahme, kaskadeGeschlossen,
        // S77, moitie DOCUMENTS : ce que la suppression a ARCHIVE au lieu de
        // detruire. Le journal doit dire les deux nombres — ce qui est parti
        // et ce qui est reste — sinon « 0 Datei » se lirait « rien n'existait ».
        archiviert,
        unvollstaendig: eintrag.unvollstaendig, ursachen: gescheitert } });
  } catch { /* la cloche ne fait jamais échouer l'acte */ }
  queryClient.invalidateQueries();
  // ============================================================
  //  R08 · 03.09.2026 (K-1690 / K-1691) — LE LOT QUI TOMBE A MOITIE.
  //  Mesuré à l'écran, en production, cinq fois : pour l'einsatzleiter, le
  //  refus RLS sur state:lohn remontait BRUT (« Kollision: state:lohn »)
  //  pendant que state:material et state:eventlog étaient RÉELLEMENT écrits
  //  — cascade partielle, aucun audit (la ligne d'après le Promise.all
  //  n'était jamais atteinte), aucune reprise. Le Promise.all donnait
  //  l'illusion du tout-ou-rien : il n'annule aucun effet de bord en vol.
  //  DÉSORMAIS l'acte NOMME ce qu'il n'a pas pu faire, et l'erreur porte
  //  ses clefs sur elle au lieu de laisser un message de base de données
  //  arriver tel quel sur un écran d'exploitation.
  // ============================================================
  if (gescheitert.length) {
    const e = new Error("Baustelle nur teilweise gelöscht");
    e.teilweise = true;
    e.gescheiterteKeys = eintrag.unvollstaendig;
    e.ursachen = gescheitert;
    // PAS de `e.kollision` : c'est tout le sujet de K-1690. Le refus mesuré
    // n'était PAS une collision — state:lohn restait à la MÊME version, donc
    // personne n'avait écrit contre nous. Le porter ici ferait rendre à
    // `schreibFehlerText` le message de collision (storage.js l.180) et
    // remettrait le faux nom sur l'écran que cette réparation vient d'enlever.
    // La nature de chaque cause reste lisible dans `e.ursachen[].kollision`.
    e.audit = eintrag;
    e.nachDemLot = true;   // HOTFIX 06.11.2026 : le lot est (en partie) parti — l'appelant qui suit ses semaines les écrit (S042-5)
    throw e;
  }
  // 1 bis — le refus des tables se DIT, nommé, après sa trace (audit, Verlauf).
  if (tabellenAbbruch) {
    const schon = [chatHierVerschoben ? `${chatHierVerschoben} Chat-Verläufe verschoben` : null,
      fileIds.size ? `${fileIds.size} Datei(en) gelöscht` : null].filter(Boolean);
    const ursache = clean(tabellenAbbruch && tabellenAbbruch.message) || "unbekannt";
    const lage = (tabellenAbbruch && tabellenAbbruch.tabellenLage) || null;
    const bereits = schon.length ? "; bereits ausgeführt: " + schon.join(", ") : "";
    // Tour 5 : « nicht gelöscht » seulement quand c'est su. Sinon le refus nomme ce que les
    //  tables ont déjà perdu (ou ce qu'on ne sait pas), et ne prétend rien des positions.
    const e = new Error(lage && (lage.geloescht.length || lage.unklar.length)
      ? `${lage.unklar.length ? KASKADE_TABELLEN_UNKLAR : KASKADE_TABELLEN_TEILWEISE} (${[
        lage.geloescht.length ? "gelöscht: " + lage.geloescht.join(", ") : null,
        lage.unklar.length ? "unklar: " + lage.unklar.join(", ") : null,
        lage.nichtGeloescht.length ? "nicht gelöscht: " + lage.nichtGeloescht.join(", ") : null].filter(Boolean).join("; ")} — ${ursache}). `
        + `Speicher und Planwochen wurden nicht umgeschrieben${bereits}. Die Planung aus den Tabellen kann diese Baustelle schon nicht mehr tragen: `
        + "bitte die Positionen der betroffenen Planwochen prüfen. Die Löschung bleibt offen."
      : `${KASKADE_TABELLEN_ABGEBROCHEN} (${ursache}). `
        + `Planwochen und Speicher blieben unverändert${bereits}. Die Löschung bleibt offen.`);
    e.tabellenAbgebrochen = true; e.ursache = tabellenAbbruch; e.audit = eintrag;
    if (lage) e.tabellenLage = lage;
    throw e;
  }
  if (auditFehler) { auditFehler.nachDemLot = lotAn; throw auditFehler; }
  return eintrag;
}

// ============================================================
//  S33 bord (2) — LA REPRISE. « Au retour, la cascade est soit entière soit
//  nulle, jamais à moitié. »
//
//  Ce qu'elle rejoue, et POURQUOI ce n'est pas le plan d'origine : le plan
//  d'une suppression porte DEUX choses de nature opposée.
//   · les PURGES par nom — idempotentes : filtrer une seconde fois un
//     magasin déjà filtré ne retire rien de plus ;
//   · la RÉINDEXATION des Kasten restants — qui ne l'est PAS : rejouer un
//     `b3 → b2` sur un plan déjà réindexé décalerait tout une seconde fois,
//     et une Durchführung « nicht durchgeführt » glisserait sur le voisin
//     (c'est la faute même que la réindexation existe pour empêcher).
//
//  La reprise reconstruit donc le plan à partir des NOMS notés dans le
//  journal ET des semaines TELLES QU'ELLES SONT MAINTENANT. Les deux cas se
//  résolvent seuls :
//   · le Kasten est encore là (la cascade est tombée avant que l'écran
//     n'écrive le plan) → `baustellenLoeschplan` le retrouve par son nom et
//     la réindexation se fait, une fois, correctement ;
//   · le Kasten n'est plus là (le plan a déjà été écrit) → il ne reste que
//     les purges, et c'est exactement ce qu'il faut rejouer.
//
//  UNE SEULE FOIS : l'identifiant de cascade est déterministe (art + noms),
//  donc la reprise écrit dans l'intention EXISTANTE ; quand elle aboutit,
//  l'intention se ferme et une seconde reprise ne trouve plus rien d'ouvert.
//  Une reprise qui échoue laisse l'intention ouverte — elle sera reprise au
//  tour suivant, ce qui est la seule fin acceptable.
//
//  QUI reprend : personne n'a re-cliqué, donc le droit ne se redemande pas —
//  il a été vérifié quand l'intention s'est écrite, et le journal a gardé le
//  `drole` de ce moment-là. C'est lui qu'on repasse, jamais un droit neuf.
// ============================================================
// 24.09.2026 — `jetzt` / `abklingzeit` TRAVERSENT jusqu'au journal. Sans ce
//  passage, l'Abklingzeit n'aurait eu aucun reglage et aucun banc n'aurait pu
//  jouer son contre-essai : une porte qu'on ne peut pas mesurer n'est pas une
//  porte. L'appelant normal (`OfflineLeiste`) ne les passe pas.
/** 27.10.2026 (R3.2, Koordinator) — QUI REJOUE LE JOURNAL. Le journal des
 *  cascades est partagé ; le rejeu au démarrage (OfflineLeiste) tournait dans
 *  TOUTE session, et une session sans le droit `plan` y recevait des refus de
 *  la base (matrice, lacunes 20261027110000). On demande donc la porte AVANT,
 *  en silence : seul un profil Dispo qui écrit `plan` (surcharges comprises)
 *  rejoue ; les autres laissent le journal à la prochaine session qui le peut. */
export function kaskadenNachholenErlaubt(akteur = verlaufAkteur()) {
  const drole = clean(akteur && akteur.drole);
  return !!drole && istProfil(drole) && darfSchreiben("plan", drole, schreibRechteAktuell());
}

// ============================================================
//  HOTFIX 06.11.2026 — INCIDENT STAGING, DÉFAUT ② : LA REPRISE NE PART PLUS
//  JAMAIS D'ELLE-MÊME. Ce qui est écrit ci-dessus était juste pour les purges
//  par nom et faux pour la renumérotation, et c'est elle qui a mordu :
//  « le Kasten est encore là → la réindexation se fait, une fois » supposait
//  que quelqu'un réécrirait ensuite la semaine. Personne ne le faisait
//  (`wiederaufnahme:true` n'écrit aucune semaine) : sur une semaine qui porte
//  encore les Kästen de la Baustelle, chaque reprise renumérotait ist/anwesen
//  et vidait conf du Kasten suivant — et elle repartait au premier geste de
//  chaque session (lib/kaskadeNachholen.js), écritures bloquées ou non.
//  LA RÈGLE, et elle n'a pas d'exception :
//   · ouvrir, relire l'acteur, retrouver le réseau, le premier geste : RIEN
//     ne se rejoue. La barre ne fait que LIRE `offeneKaskadenHinweise` et
//     montrer « Löschung unterbrochen – prüfen » à la session qui pourrait
//     reprendre (droit plan ET « Baustelle überall löschen ») ;
//   · la reprise est un GESTE : `kaskadeWiederaufnahmeVorschau` d'abord (ce
//     qui partirait, branche par branche, et rien n'est écrit), puis
//     `baustelleKaskadeWiederaufnehmen` avec CET aperçu (`marke`) — un aperçu
//     périmé (le journal ou les semaines ont bougé) est refusé ;
//   · le droit est celui de l'acteur COURANT (H1.1), jamais `eintrag.drole` ;
//   · le plan recalculé doit avoir l'empreinte notée à l'ouverture
//     (`planAbdruck`) ; une entrée sans empreinte — toutes celles d'avant ce
//     correctif — est refusée : on ne sait plus ce qu'elle allait faire ;
//   · 2 bis — tant que les semaines portent encore des Kästen de la Baustelle,
//     RIEN ne se rejoue, aucune branche : refus nommé. Le tour 2 laissait
//     passer `tabellen` seule ; or `baustelle_tabellen_loeschen` retire aussi
//     la ligne `plan_bloecke` de la Baustelle, et la semaine relue des tables
//     (Prod : read_from.planung = tables, aucun rapprochement à la lecture) se
//     compacte : le Kasten suivant prenait la position du Kasten supprimé et
//     ses données ist/anwesen/conf (relecture du tour 2, prouvé en pglite).
//     Tant que la Baustelle est planifiée, la suppression se refait par le
//     geste humain dans la planification (tabellen, lot, semaine ensemble).
//  L'intention reste OUVERTE au journal dans tous les cas : rien n'est fermé
//  de force (l'outil d'abandon est un lot séparé).
// ============================================================
export const KASKADE_UNTERBROCHEN = "Löschung unterbrochen – prüfen";
export const KASKADE_WIEDERAUFNAHME_ZU = "Wiederaufnahme abgelehnt: Diese Löschung ist nicht mehr offen";
export const KASKADE_WIEDERAUFNAHME_OHNE_ZIEL = "Wiederaufnahme abgelehnt: Die Löschung nennt keine Baustelle";
export const KASKADE_WIEDERAUFNAHME_OHNE_PLAN = "Wiederaufnahme abgelehnt: Für diese Löschung ist kein Plan gespeichert";
export const KASKADE_WIEDERAUFNAHME_PLAN_GEAENDERT = "Wiederaufnahme abgelehnt: Der Plan hat sich seit dem Abbruch geändert";
export const KASKADE_WIEDERAUFNAHME_POSITIONEN = "Wiederaufnahme ohne Neuindizierung der Positionen nicht möglich";
export const KASKADE_WIEDERAUFNAHME_OHNE_VORSCHAU = "Wiederaufnahme abgelehnt: zuerst die Vorschau prüfen";
export const KASKADE_WIEDERAUFNAHME_VORSCHAU_ALT = "Wiederaufnahme abgelehnt: Die Vorschau ist nicht mehr aktuell";
const NEU_LOESCHEN = "Steht die Baustelle noch in der Einsatzplanung, bitte dort neu löschen. Es wurde nichts gelöscht.";   // un plan changé dont les Kästen sont déjà partis ne se reprend pas (l'outil d'abandon est un lot séparé)
// Le lot a déjà renuméroté sous des semaines qui portent encore les Kästen : un nouveau geste de
//  suppression renuméroterait une SECONDE fois (le dégât de l'incident) — on ne le conseille pas.
const NICHT_NEU_LOESCHEN = "Neu löschen würde schon verschobene Positionen ein zweites Mal verschieben. Es wurde nichts gelöscht.";
// Le conseil d'un refus suit l'état du LOT, lu au journal : `speicher` passé, ou tombé à moitié,
//  et un nouveau geste renumérote une seconde fois. Une entrée d'avant ce correctif (sans
//  empreinte) peut être dans ce cas : son refus ne conseille pas de supprimer à nouveau.
//  Relecture 1 bis : des fils déjà déplacés pour un AUTRE plan (ou à moitié) font
//  refuser le geste suivant qui renumérote — on ne le conseille pas non plus.
// Tour 5 (relecture R4-14) : des tables déjà supprimées (ou peut-être) pour un nom — la
//  planification relue des tables ne porte plus ce Kasten, « dort neu löschen » ne mène nulle part.
const TABELLEN_SCHON_RAT = "Die Tabellen wurden schon ganz oder zum Teil gelöscht (oder es ist unklar): bitte die Positionen der betroffenen Planwochen prüfen. Es wurde nichts gelöscht.";
const neuLoeschenRat = (eintrag, plan = null) => {
  if ((eintrag.erledigt || {}).speicher || (eintrag.fehler || {}).speicher) return NICHT_NEU_LOESCHEN;
  const tl = ((eintrag.fehler || {}).tabellen || {}).angaben;
  if (tl && ((tl.geloescht || []).length || (tl.unklar || []).length)) return TABELLEN_SCHON_RAT;
  const m = chatMarkeVon(eintrag);
  if (m && (!plan || ((plan.refs || []).length && (m.teilweise || m.planAbdruck !== kaskadePlanAbdruck(plan))))) return NICHT_NEU_LOESCHEN;
  return NEU_LOESCHEN;
};

/** La décision, PURE : que peut rejouer une reprise de `eintrag`, sur le plan
 *  `plan` recalculé à partir des semaines d'aujourd'hui ? Rend
 *  `{ erlaubt, grund, nurZweige, gesperrt, kaesten }`. */
export function kaskadeWiederaufnahmeEntscheid(eintrag, plan) {
  const nein = (grund, extra = {}) => ({ erlaubt: false, grund, nurZweige: [], gesperrt: [], kaesten: 0, ...extra });
  if (!eintrag || !eintrag.offen) return nein(KASKADE_WIEDERAUFNAHME_ZU);
  if (!(eintrag.ziele || []).map(clean).filter(Boolean).length) return nein(KASKADE_WIEDERAUFNAHME_OHNE_ZIEL);
  if (!clean(eintrag.planAbdruck)) return nein(`${KASKADE_WIEDERAUFNAHME_OHNE_PLAN}. ${neuLoeschenRat(eintrag)}`);
  const nurNamen = nurNochNachName(eintrag, plan);   // 23.12 : les Kästen sont partis ET les Positionen ont suivi — plus rien à renuméroter
  if (!plan || (!nurNamen && kaskadePlanAbdruck(plan) !== eintrag.planAbdruck)) return nein(`${KASKADE_WIEDERAUFNAHME_PLAN_GEAENDERT}. ${neuLoeschenRat(eintrag, plan)}`);
  const offen = offeneZweige(eintrag);
  if (!offen.length) return nein(KASKADE_WIEDERAUFNAHME_ZU);
  const kaesten = (plan.refs || []).length;
  if (!kaesten) return { erlaubt: true, grund: null, nurZweige: nurNamen ? KASKADE_ZWEIGE.filter((z) => z === "speicher" || offen.includes(z)) : offen, gesperrt: [], kaesten };
  // Tour 3 : des Kästen encore planifiés → aucune branche ne se rejoue, `tabellen` comprise.
  const erledigt = eintrag.erledigt || {}, fehler = eintrag.fehler || {};
  if (erledigt.speicher || fehler.speicher)
    return nein(`${KASKADE_WIEDERAUFNAHME_POSITIONEN}: ${erledigt.speicher ? "Der Speicher wurde schon umgeschrieben" : "Der Speicher wurde vielleicht schon zum Teil umgeschrieben"}, die Planung trägt noch ${kaesten} Kasten. ${NICHT_NEU_LOESCHEN}`, { kaesten });
  return nein(`${KASKADE_WIEDERAUFNAHME_POSITIONEN}: Die Baustelle steht noch in ${kaesten} Kasten der Planung. ${neuLoeschenRat(eintrag, plan)}`, { kaesten });
}

/** Toutes les semaines, ou aucune : une semaine illisible renumérote faux. */
async function wiederaufnahmeWochen(weeks) {
  if (Array.isArray(weeks)) return weeks.filter(Boolean);
  const tags = (await planungRepository.listWeeks()) || [];
  const alle = await Promise.all(tags.map((t) => planungRepository.readWeek(t, { basis: false })));
  const fehlt = tags.filter((_, i) => !alle[i]);
  if (fehlt.length) {
    const e = new Error(`${KASKADE_WOCHEN_UNLESBAR} (${fehlt.join(", ")}). Es wurde nichts gelöscht.`);
    e.verweigert = true; e.unlesbar = fehlt;
    throw e;
  }
  return alle.map((w, i) => ({ ...w, tag: w.tag || tags[i] }));
}
async function wiederaufnahmeLage(eintrag, weeks) {
  const vorab = kaskadeWiederaufnahmeEntscheid(eintrag, null);
  if (!eintrag || !eintrag.offen || !clean(eintrag.planAbdruck) || vorab.grund === KASKADE_WIEDERAUFNAHME_OHNE_ZIEL)
    return { plan: null, entscheid: vorab };
  const plan = baustellenLoeschplan(await wiederaufnahmeWochen(weeks), { baustellen: (eintrag.ziele || []).map(clean).filter(Boolean) });
  return { plan, entscheid: kaskadeWiederaufnahmeEntscheid(eintrag, plan) };
}
/** La marque d'un aperçu : l'entrée telle qu'elle était, le plan, et ce qui serait rejoué. */
const vorschauMarke = (eintrag, plan, nurZweige) => "m1:" + abdruckHash(JSON.stringify([eintrag.id, eintrag.versuche || 0,
  eintrag.letzterVersuchAm || null, Object.keys(eintrag.erledigt || {}).sort(), Object.keys(eintrag.fehler || {}).sort(),
  +eintrag.wiederaufnahmen || 0, kaskadePlanAbdruck(plan), nurZweige]));
const ZWEIG_TEXT = {
  chat: (t) => `${t.verschieben} Verlauf/Verläufe verschieben, ${t.leeren} leeren`,
  dateien: (t) => `${t} Datei(en) löschen`,
  dateiindex: (t) => `${t} Indexzeile(n) entfernen`,
  speicher: (t) => `${t.length} Speicher schreiben${t.length ? " (" + t.join(", ") + ")" : ""}`,
  glocke: (t) => `${t.zurueckziehen} Benachrichtigung(en) zurückziehen, ${t.material} Material-Glocke(n)`,
  tabellen: (t) => (t && t.gelesen ? `Server: ${t.zeilen} Einträge in ${Object.keys(t.je || {}).length} Tabellen`
    : t && t.verweigert ? `Server verweigert: ${t.verweigert}` : "Server: keine Vorschau"),
};

/** L'avis de la barre : LECTURE seule, et seulement pour la session qui pourrait reprendre. */
export async function offeneKaskadenHinweise(akteur = verlaufAkteur()) {
  const drole = clean(akteur && akteur.drole);
  if (!drole || !kaskadenNachholenErlaubt(akteur) || !darfKaskade(drole).ok) return [];
  return (await offeneKaskaden(KASKADE_ART_BAUSTELLE)).map((e) => ({ id: e.id, ziele: [...(e.ziele || [])],
    offeneZweige: offeneZweige(e), begonnenAm: e.begonnenAm || null, wer: e.wer || null, text: KASKADE_UNTERBROCHEN }));
}

/** L'APERÇU : ce que la reprise rejouerait, branche par branche. N'écrit RIEN
 *  (le corps tourne `trocken`) ; ne rend un refus que nommé. */
export async function kaskadeWiederaufnahmeVorschau(id, { weeks = null, akteur = verlaufAkteur() } = {}) {
  const drole = clean(akteur && akteur.drole) || null;
  const nein = (grund) => ({ id: clean(id) || null, erlaubt: false, grund, nurZweige: [], zweige: null, text: grund, marke: null });
  if (!drole) return nein(KASKADE_OHNE_ROLLE);
  if (!kaskadenNachholenErlaubt(akteur) || !darfKaskade(drole).ok) return nein(KASKADE_SPERRWORT);
  try {
    const eintrag = await kaskadeLesen(id);
    const { plan, entscheid } = await wiederaufnahmeLage(eintrag, weeks);
    if (!entscheid.erlaubt) return nein(entscheid.grund);
    const t = await baustelleSidecarsLoeschen(plan, { wer: clean(akteur && akteur.name) || "System",
      grund: clean(eintrag.grund) || "Baustelle gelöscht", drole, wiederaufnahme: true, nurZweige: entscheid.nurZweige, trocken: true });
    const zeilen = [`${KASKADE_UNTERBROCHEN}: ${(eintrag.ziele || []).join(", ")}`];
    for (const z of eintrag.zweige || []) {
      if ((eintrag.erledigt || {})[z] && !entscheid.nurZweige.includes(z)) zeilen.push(`· ${z}: erledigt`);
      else if (!entscheid.nurZweige.includes(z)) zeilen.push(`· ${z}: nicht nachgeholt — ${KASKADE_WIEDERAUFNAHME_POSITIONEN}`);
      else zeilen.push(`· ${z}: ${ZWEIG_TEXT[z] ? ZWEIG_TEXT[z](t.zweige[z]) : "nachholen"}`);
    }
    return { id: eintrag.id, erlaubt: true, grund: null, nurZweige: [...entscheid.nurZweige], gesperrt: [...entscheid.gesperrt],
      kaesten: entscheid.kaesten, zweige: t.zweige, reste: t.reste, text: zeilen.join("\n"), marke: vorschauMarke(eintrag, plan, entscheid.nurZweige) };
  } catch (e) { return nein(clean(e && e.message) || "Vorschau nicht möglich"); }
}

/** LA REPRISE, sur demande, avec l'aperçu qu'on vient de lire. Une reprise EN
 *  VOL est partagée, jamais doublée (deux clics, deux appels de la même page :
 *  une seule course — la règle de `kaskadenWiederaufnahme`, S33 ③ bis). */
const REPRISE_IM_FLUG = new Map();
export function baustelleKaskadeWiederaufnehmen(id, optionen = {}) {
  const kid = clean(id);
  if (REPRISE_IM_FLUG.has(kid)) return REPRISE_IM_FLUG.get(kid);
  const lauf = kaskadeEinmalWiederaufnehmen(kid, optionen).finally(() => REPRISE_IM_FLUG.delete(kid));
  REPRISE_IM_FLUG.set(kid, lauf);
  return lauf;
}
async function kaskadeEinmalWiederaufnehmen(id, { vorschau = null, weeks = null, akteur = verlaufAkteur(), wer = null } = {}) {
  const drole = clean(akteur && akteur.drole) || null;
  const nein = (grund) => { const e = new Error(grund); e.verweigert = true; return e; };
  const wer2 = clean(wer) || clean(akteur && akteur.name) || "System";
  if (!drole) throw nein(KASKADE_OHNE_ROLLE);
  if (!kaskadenNachholenErlaubt(akteur) || !darfKaskade(drole).ok)
    await kaskadeVerweigern("kaskade_wiederaufnahme_verweigert", { wer: wer2, drole, ziel: clean(id) || null });
  const eintrag = await kaskadeLesen(id);
  const { plan, entscheid } = await wiederaufnahmeLage(eintrag, weeks);
  if (!entscheid.erlaubt) throw nein(entscheid.grund);
  if (!vorschau || !vorschau.marke) throw nein(KASKADE_WIEDERAUFNAHME_OHNE_VORSCHAU);
  if (vorschau.marke !== vorschauMarke(eintrag, plan, entscheid.nurZweige)) throw nein(KASKADE_WIEDERAUFNAHME_VORSCHAU_ALT);
  const ergebnis = await baustelleSidecarsLoeschen(plan, { wer: wer2, grund: clean(eintrag.grund) || "Baustelle gelöscht",
    drole, wiederaufnahme: true, nurZweige: entscheid.nurZweige });
  // n°158 — une reprise est un ACTE : elle a un auteur, une cause et un
  // resultat. Sans cette ligne, la maison verrait une suppression finir
  // toute seule, une heure apres que personne n'a rien fait.
  try {
    await logEreignis({ domaene: "planung", aktion: "kaskade_wiederaufgenommen",
      akteur: wer2, rolle: drole, ref: eintrag.id, vorher: "unterbrochen",
      nachher: ergebnis && ergebnis.kaskadeGeschlossen ? "vollstaendig" : "weiter offen",
      grund: clean(eintrag.grund) || null,
      details: { kaskade: eintrag.id, ziele: [...(eintrag.ziele || [])], versuche: eintrag.versuche || 1,
        zweige: eintrag.zweige || [], nachgeholt: entscheid.nurZweige, gesperrt: entscheid.gesperrt,
        offenVorher: offeneZweigeVor(eintrag) } });
  } catch { /* la trace ne fait jamais echouer la reprise */ }
  return ergebnis;
}
/** Les branches qui manquaient AVANT la reprise — lues sur l'entree telle
 *  qu'elle etait, pour que la trace dise ce qui a ete rattrape. */
function offeneZweigeVor(eintrag) {
  const zw = (eintrag && eintrag.zweige) || [];
  const fertig = (eintrag && eintrag.erledigt) || {};
  return zw.filter((z) => !fertig[z]);
}

// ------------------------------------------------------------
//  08.10.2026 · WORTLAUT 473 et 517, LOT H4 (recette master-baustellen-waisen,
//  rejouée dans la démo locale) : UNE CLÉ DE KASTEN N'EST PAS UN NOM DE CHANTIER.
//
//  Mesuré : après un nettoyage confirmé (« ✓ 15 verwaiste Baustellen »), le
//  second balayage en retrouvait 11, et ces « chantiers » s'appelaient
//  « 05.10-11.10.26|0 », « 05.10-11.10.26|1 »… Les documents sortants
//  (`state:dokumente`) rangent leur Kasten sous le champ `baustelle` par sa
//  CLÉ (semaine|bloc), pas par son titre. Le ramassage les lisait comme des
//  noms ; aucun n'est jamais « actif » (l'actif se lit par titre), donc chaque
//  document d'un chantier VIVANT devenait un orphelin, et le nettoyage par nom
//  s'attaquait à des pièces d'un Kasten bien planifié. Le détecteur parle en
//  noms : une clé de Kasten n'y entre plus. Ce qu'il efface reste ce qu'il
//  effaçait pour un vrai nom.
// ------------------------------------------------------------
export const KASTEN_SCHLUESSEL = /^\d{2}\.\d{2}-\d{2}\.\d{2}\.\d{2}\|\d+$/;
const alsName = (v) => {
  const c = clean(v);
  return c && !KASTEN_SCHLUESSEL.test(c) ? c : "";
};

function sammleBaustellenWerte(value, out = new Set()) {
  if (!value || typeof value !== "object") return out;
  if (Array.isArray(value)) { value.forEach((v)=>sammleBaustellenWerte(v,out)); return out; }
  for (const [key, v] of Object.entries(value)) {
    if ((key === "baustelle" || key === "bauvorhaben") && typeof v === "string") { const n = alsName(v); if (n) out.add(n); }
    else if (key === "baustellen" && Array.isArray(v)) v.filter((x)=>typeof x === "string"&&alsName(x)).forEach((x)=>out.add(clean(x)));
    else sammleBaustellenWerte(v,out);
  }
  return out;
}

/** Nettoyage admin des données déjà orphelines. La vérité est le contenu réel
 * de l'Einsatzplanung ; un bloc qui ne contient plus aucun Einsatz et toute
 * référence à un nom absent sont supprimés partout après backup automatique. */
// ============================================================
//  13.08 · DÉFAUT n°122 (S-150) — LA PLUS DANGEREUSE DES DEUX SUPPRESSIONS
//  ÉTAIT LA MOINS BAVARDE.
//
//  Supprimer UN chantier ouvre un dialogue qui le NOMME, liste les domaines
//  touchés (« Material/QR · Rückgaben · LN · Dateien · Zuordnungen ») et
//  exige de taper LÖSCHEN. Portée : un chantier.
//
//  « Verwaiste Baustellendaten löschen » exige aussi LÖSCHEN — mais n'annonce
//  ni nom, ni NOMBRE. Mesuré sur cette instance de production : il aurait
//  effacé les données de **215 chantiers réels** — Frankfurt Hbf, Mainz,
//  Saarbrücken, Koblenz, Würzburg… — parce que « actif » veut dire « présent
//  dans les semaines du plan », et que le plan n'en contient plus que deux.
//  Un seul des 215 noms était un artefact de test.
//
//  Le mécanisme n'est pas faux au sens de sa définition. Il est AVEUGLE :
//  il demande une confirmation sans dire sur quoi elle porte. On ne fait pas
//  taper un mot magique pour un acte dont on cache l'ampleur.
//
//  `verwaisteBaustellenFinden` calcule la liste SANS rien détruire, pour que
//  l'écran puisse la montrer AVANT de demander.
// ============================================================
// ------------------------------------------------------------
//  01.10.2026 · Wortlaut 310 et Wortlaut 334 (PLAN-42, fiche 29) — LES TRACES
//  NE SONT PAS DES DONNÉES DE CHANTIER.
//
//  Mesuré dans la séquence finale du 25 et du 26.09 : après un nettoyage
//  confirmé (« ✓ 16 verwaiste Baustellen vollständig bereinigt »), un second
//  balayage en retrouvait 15, puis 25. Le ramassage lisait TOUT `BACKUP_KEYS`,
//  donc aussi le Verlauf, son archive, le journal de la cascade, l'audit des
//  suppressions et les chroniques : des magasins qui RACONTENT les chantiers
//  retirés, et que le nettoyage alimente lui-même en écrivant sa trace. Un
//  chantier nettoyé redevenait donc orphelin par le récit de son nettoyage.
//  Et le même chantier comptait deux fois, « be-el1 probebaustelle » et
//  « BE-EL1 Probebaustelle ».
//
//  Les magasins de traces sortent du ramassage ; un nom se compte une fois,
//  par `norm()`. Rien d'autre ne change : ce que le nettoyage efface reste
//  ce qu'il effaçait.
// ------------------------------------------------------------
export const SPUR_SPEICHER = Object.freeze([
  "state:eventlog", "state:eventlog_archiv", "state:kaskade_journal",
  "state:baustelle_delete_audit", "state:dokumentationen",
]);
// 08.10.2026 · clause 480 — ET LES TRANCHES DE JOUR DU JOURNAL, PAR PRÉFIXE.
// L'archive du journal s'écrit désormais par tranches (`lib/verlauf.js`), donc
// la famille des magasins de traces n'est plus une liste close. Aujourd'hui
// aucune tranche n'est dans `BACKUP_KEYS` (elles entrent dans la photo par
// `sammleBackup`, pas par la liste), donc ce filtre ne retire rien : il est là
// pour que le jour où l'une y entrerait, elle ne devienne pas une SOURCE
// d'orphelins. Le piège est celui que l'en-tête ci-dessus raconte — un
// chantier redevenu orphelin par le récit de son propre nettoyage.
const IST_SPUR = (k) => SPUR_SPEICHER.includes(k)
  || String(k).startsWith("state:eventlog_archiv_");
export const QUELLEN_FUER_WAISEN = BACKUP_KEYS.filter((k) => !IST_SPUR(k));

/** Une écriture par chantier : la première rencontrée pour chaque `norm()`. */
export function waisenEindeutig(namen) {
  const gesehen = new Set();
  const out = [];
  for (const n of namen) {
    if (!n) continue;
    const k = norm(n);
    if (gesehen.has(k)) continue;
    gesehen.add(k); out.push(n);
  }
  return out;
}

export async function verwaisteBaustellenFinden(weeks = []) {
  const aktiv = new Set(aktiveBaustellenNamen(weeks).map(norm));
  const kandidaten = new Set();
  for (const w of weeks || []) for (const b of w.blocks || []) {
    const titel = blockTitel(b);
    if (titel && !blockHatEinsatz(b)) kandidaten.add(titel);
  }
  (await Promise.all(QUELLEN_FUER_WAISEN.map((key) => sGet(key, null))))
    .forEach((v) => sammleBaustellenWerte(v, kandidaten));
  kandidaten.forEach((name) => { if (aktiv.has(norm(name))) kandidaten.delete(name); });
  return waisenEindeutig(kandidaten).sort((a, b) => a.localeCompare(b));
}

export async function verwaisteBaustellendatenBereinigen(weeks = [], { wer = "Administrator", drole = null } = {}) {
  // Ronde ABC — C'EST ICI QUE LE GARDE COMPTE LE PLUS. L'en-tete ci-dessus le
  // mesure : ce geste aurait efface les donnees de 215 chantiers REELS d'une
  // seule pression. Le refus part avant le balayage, avant le backup, avant
  // la moindre lecture. H1.1 (hotfix 06.11.2026) : DiagnoseView ne déclare
  // rien — c'est le rôle de la SESSION qui est jugé ; aucun rôle : refus.
  drole = kaskadeRolle(drole);
  const recht = darfKaskade(drole);
  if (!recht.ok && !(recht.grund === "rolle_nicht_erklaert" && (DEMO || istGlobalDemo())))
    await kaskadeVerweigern("verwaiste_baustellen_bereinigen_verweigert",
      { wer, drole, ziel: "verwaiste Baustellendaten", wort: kaskadeSperrwort(recht) });
  const aktiv = new Set(aktiveBaustellenNamen(weeks).map(norm));
  const kandidaten = new Set();
  for (const w of weeks || []) for (const b of w.blocks || []) {
    const titel = blockTitel(b);
    if (titel && !blockHatEinsatz(b)) kandidaten.add(titel);
  }
  // n°77 : lecture de TOUS les stores en parallèle (avant : un par un).
  //
  // n°121 (13.08) : « TOUS » disait `STATE_KEYS` — qui n'est PAS la liste de
  // tout ce qui existe. Les six magasins nés après (Unterkunft ×2, les trois
  // clés plurielles de Fahrgemeinschaft, Projekte) vivent dans
  // `ZUSATZ_BACKUP_KEYS`. Le détecteur d'orphelins avait donc exactement le
  // même angle mort que la cascade qu'il est censé rattraper : il ne pouvait
  // pas voir un chantier dont la dernière trace était une réservation de
  // lits. On balaie `BACKUP_KEYS` — l'union, c'est-à-dire ce qui contient
  // vraiment des données.
  (await Promise.all(QUELLEN_FUER_WAISEN.map((key) => sGet(key, null))))
    .forEach((v) => sammleBaustellenWerte(v, kandidaten));
  kandidaten.forEach((name)=>{ if (aktiv.has(norm(name))) kandidaten.delete(name); });
  // S042-4 — DEUX ECRITURES DU MEME CHANTIER COMPTAIENT POUR DEUX. Le
  // detecteur (`verwaisteBaustellenFinden`) dedoublonne par `waisenEindeutig` ;
  // le nettoyeur, non. « T4-Bau » et « t4-bau » etaient donc traites et
  // RAPPORTES comme deux chantiers, la ou l'ecran n'en montrait qu'un.
  const namen = waisenEindeutig([...kandidaten].filter(Boolean)).sort((a,b)=>a.localeCompare(b));
  if (!namen.length) return { namen: [], kaesten: 0, bereiche: 0, dateien: 0 };

  const plan = baustellenLoeschplan(weeks, { baustellen: namen });
  // HOTFIX 06.11.2026 (point 1, H1.2) — le verrou et la sonde se lisent AVANT
  //  le backup, la première écriture de ce geste : illisibles, ils jettent ; un
  //  mois clos refuse. La cascade les relit (elle est seule juge de son lot).
  const zuMonate = await kaskadeLohnmonateGesperrt(plan);
  if (zuMonate.length) { const e = new Error(lohnmonatSatz(zuMonate)); e.verweigert = true; e.lohnmonate = zuMonate; throw e; }
  await kaskadeVorpruefung(plan);
  const backup = await fotoMitNotiz(() => sammleBackupSicher({}, "Löschen abgebrochen: Stand"), { wer, drole, ziel: namen });   // R24-01 (11.11.2026) : la photo d'avant suppression est JUGÉE — une lecture tombée y entrait comme `null` et la restauration vidait ce magasin ; elle refuse avant la première écriture. Une seule ligne, remplacée : les lignes de ce fichier sont citées par numéro (baustelleCascade.js:3077)  F8 (14.11.2026) : si la photo REFUSE, la ligne part au Verlauf (interrupteur planung:kaskade_foto_h3, AUS) et le refus repart INTACT — meme message, meme type. Une seule ligne, remplacee : les lignes de ce fichier sont citees par numero (baustelleCascade.js:3077)
  await sSet(AUTO_RESET_BACKUP_KEY, await standMitNotizWennAn(backup));   // F8 (A) v2 · 14.11.2026 — AUS, le stand depose est celui d avant F8, champ pour champ (backup.js ne pose plus rien) ; ALLUME, la cascade AJOUTE `h3` ici, a son niveau. Une seule ligne, remplacee : les lignes de ce fichier sont citees par numero (baustelleCascade.js:3078)
  // S042-5 — LE PLAN RESTAIT SALE QUAND LE MENAGE TOMBAIT. `writeWeek` ne
  // partait qu'APRES `baustelleSidecarsLoeschen` : si celui-ci jetait, les
  // Kaesten vides restaient dans le plan, et le geste n'avait servi a rien
  // sans le dire. Le nettoyage des sidecars se REJOUE (branches journalisees) ;
  // la remise au propre du plan, non — elle part donc dans tous les cas, et
  // le refus du menage remonte ensuite, intact.
  let ergebnis = null, fehler = null;
  try {
    ergebnis = await baustelleSidecarsLoeschen(plan,
      { wer, drole, grund: "Verwaiste Baustellendaten manuell bereinigt" });
  } catch (e) { fehler = e; }
  // HOTFIX 06.11.2026 : la semaine ne suit que si le lot est parti (même en
  //  partie, S042-5). Une cascade arrêtée AVANT son lot (droit, verrou, sonde,
  //  chat illisible, tables refusées) a laissé les magasins à leur numérotation :
  //  retirer les Kästen de la semaine maintenant les décalerait tous.
  if (fehler && !fehler.nachDemLot) throw fehler;
  await Promise.all(plan.weeks
    .filter((w) => (plan.maps.get(w.tag) || { entfernen: new Set() }).entfernen.size)
    .map((w) => planungRepository.writeWeek(w.tag, w)));
  queryClient.invalidateQueries();
  if (fehler) throw fehler;
  return { ...ergebnis, namen, kaesten: plan.refs.length, backupAm: backup.erstelltAm };
}

// ============================================================
//  27.10.2026 · AUDIT MATERIAL n°13 — `state:material` S'ÉCRIT DANS SA FILE.
//
//  La cascade lisait le magasin du module Material AU DÉBUT (`geladen`) et
//  le réécrivait dans son lot, beaucoup plus tard, par un `sSet` nu : toute
//  écriture du module passée entre-temps — une Ausgabe ordinaire, sérialisée
//  par `sSeriell(MATERIAL_KEY)` comme toutes ses portes — était écrasée, ou
//  défaisait la cascade en réécrivant le magasin d'avant (banc
//  `src/modules/material/__tests__/audit-mat-13-…`).
//
//  Une paire du lot peut donc porter une FONCTION au lieu d'une valeur : elle
//  est appelée DANS la file de sa clef, sur le magasin relu à l'intérieur — la
//  file ne sert à rien si l'on y porte l'instantané d'avant (storage.js). Une
//  valeur ordinaire part comme avant, mot pour mot.
// ============================================================
function paarSchreiben(key, wert) {
  if (typeof wert !== "function") return sSet(key, wert); if (wert[LOESCH_IDS]) return loeschGesteSchreiben(key, wert);
  return sSeriell(key, async () => {
    const frisch = await sGet(key, null);
    return sSet(key, wert(frisch));
  });
}

// ============================================================
//  AUDIT BUSINESS 30.10.2026 · 06-M4 — DER DIALOG NENNT DIE WOCHEN.
//  „Baustelle überall löschen“ arbeitet nach Namen : jeder gleichnamige Kasten
//  fällt, auch in Archivwochen außerhalb des Fensters. Der Dialog nannte nur
//  eine Zahl. `loeschplanWochen` sagt WELCHE Wochen, nach Datum, mit der Zahl
//  der Kästen und ob die Woche außerhalb des Fensters liegt (`plan.ausserhalb`).
//  Rein : liest nur den Plan.
// ============================================================
// (import weekLabel : oben, Zeile 7)

export function loeschplanWochen(plan) {
  const wochen = (plan && Array.isArray(plan.quellWochen)) ? plan.quellWochen : [];
  const ausserhalb = new Set((plan && plan.ausserhalb) || []);
  const zahl = new Map();
  for (const r of (plan && plan.refs) || []) if (r && r.weekTag) zahl.set(r.weekTag, (zahl.get(r.weekTag) || 0) + 1);
  const zeit = (w) => { const t = Date.parse((w && w.monday) || ""); return Number.isFinite(t) ? t : Infinity; };
  return [...zahl].map(([tag, kaesten]) => {
    const w = wochen.find((x) => x && x.tag === tag) || { tag };
    return { tag, label: weekLabel(w), kaesten, archiv: ausserhalb.has(tag), zeit: zeit(w) };
  }).sort((a, b) => a.zeit - b.zeit).map(({ tag, label, kaesten, archiv }) => ({ tag, label, kaesten, archiv }));
}

/** Der Block für den Dialog, oder "" wenn der Plan keinen Kasten trifft. */
export function loeschplanWochenText(plan) {
  const liste = loeschplanWochen(plan);
  if (!liste.length) return "";
  return `Betroffene Wochen (${liste.length}):\n` + liste.map((w) =>
    `· ${w.label} — ${w.kaesten} ${w.kaesten === 1 ? "Kasten" : "Kästen"}${w.archiv ? " · Archiv" : ""}`).join("\n");
}

// Hotfix 02.11.2026 (ZEILE baustelle_delete_audit) — eine id, die die Liste schon trägt, bekommt `-2`, `-3` …
// (die Form `bst-audit-<ms>` bleibt ; nur der seltene Gleichstand derselben Millisekunde wird unterschieden).
export function auditIdFrei(liste, id) {
  const da = new Set((Array.isArray(liste) ? liste : []).map((a) => a && a.id).filter(Boolean));
  if (!da.has(id)) return id;
  let n = 2;
  while (da.has(`${id}-${n}`)) n += 1;
  return `${id}-${n}`;
}

// ============================================================
//  L-REFUS-6 · W4 (11.11.2026) — LA CASCADE NE TOUCHE À L'ADRESSE QU'AVEC LE DROIT.
//  Préalable à l'EIN de 20261111428800 (read_from["stammdaten.adresse_nur_recht"] = "ein") : sous EIN, le
//  serveur n'ouvre `app:stammdaten / baustellen_adresse` que par baustellen.adresse_bearbeiten. La suppression
//  d'une Baustelle retirait son adresse du carnet (l. 2012-2026) : pour un profil sans le droit (chefin,
//  einsatzleiter à qui l'administrateur l'a retiré), 42501 — et avec le lot, toute la cascade échouait
//  (l. 2406, zweigFiel). Verrou : sans le droit ET sous EIN, l'adresse reste (`adresseBehalten: true` dans le
//  rendu), le reste de la cascade passe. Avec le droit, ou sous AUS : comme avant, mot pour mot.
//  Ajouté en fin de module : les lignes du haut sont citées par numéro (lauf4/liens ⑦, preuve gf-c-12).
// ============================================================
export const ADRESSE_NUR_RECHT_SCHALTER = "stammdaten.adresse_nur_recht";
export function adresseNurRechtGesperrt({ karte = null, darf = null, drole = null } = {}) {
  let k = karte;
  if (!k) { try { k = readFromKarte(); } catch { k = {}; } }
  if (!k || k[ADRESSE_NUR_RECHT_SCHALTER] !== "ein") return false;
  let recht = darf;
  if (typeof recht !== "boolean") { const d = kaskadeRolle(drole); try { recht = !!d && hatRecht("baustellen.adresse_bearbeiten", d); } catch { recht = true; } }
  return !recht;
}
import { readFromKarte } from "../data/backendFlag.js";   // L-REFUS-6 · W4 : import en bas — les lignes du haut sont citées par numéro
// FAUTE-A2-droits-01 (13.11.2026) — adresseNurRechtGesperrt (l.3177, commentaire en fin de module : les lignes sont citées par numéro, lauf4/liens) : le droit se juge sur le profil de la SESSION (celui de la cascade :
// `drole` déclaré, sinon verlaufAkteur().drole — kaskadeRolle, l.130), comme les autres portes. Avant :
// hatRecht(name) sans profil = profil AKTUELL de lib/rechte.js, que rien ne pose → refus pour TOUS sous EIN.
// Aucun profil connu : pas de droit (l'adresse reste, comme sans le droit). Sous AUS : inchangé, mot pour mot.

// ============================================================
//  23.12 — LE SERVEUR DIT OUI AVANT QUE QUOI QUE CE SOIT BOUGE. `chat`, `dateien` et `dateiindex` passent avant
//  la branche `tabellen` : quand le serveur refusait là (droit, deux Baustellen du même nom, réseau coupé), la
//  Baustelle restait, mais ses pièces étaient effacées et les chats décalés. La passe à blanc de la branche
//  `tabellen` (`p_trocken: true`, elle n'écrit rien) part donc aussi ICI, avant l'intention. L'ordre des branches
//  ne change pas ; si le réseau tombe ENTRE les deux, l'arrêt « 1 bis » garde la main, comme avant.
// ============================================================
async function kaskadeTabellenProbe(plan) {
  if (DEMO || istGlobalDemo()) return;
  const { supabase } = await import("../supabase.js").catch(() => ({}));
  if (!supabase) return;
  for (const nom of new Set([...(plan.baustellen || []), plan.baustelle].map(clean).filter(Boolean))) {
    let error = null, data = null;
    try { ({ data = null, error = null } = (await supabase.rpc("baustelle_tabellen_loeschen", { p_baustelle: nom, p_lauf_id: null, p_trocken: true })) || {}); }
    catch (e) { error = e || new Error("Netzabbruch"); }
    const zu = data && Array.isArray(data.gesperrt) ? data.gesperrt.map(clean).filter(Boolean) : [];
    if (!error && !zu.length) continue;
    const ursache = zu.length ? `Lohnmonat abgeschlossen (${zu.join(", ")})` : clean(error.message) || "unbekannt";
    const e = new Error(`${KASKADE_TABELLEN_ABGEBROCHEN} (${ursache}: «${nom}»). Es wurde nichts gelöscht.`);
    e.verweigert = true; e.ursache = error;
    throw e;
  }
}

// ============================================================
//  23.12.2026 — UNE SUPPRESSION INTERROMPUE SE JUGE SUR LES FAITS RELUS
//  (lib/loeschReste.js décide et ferme ; ici : la lecture seule et les gardes).
// ============================================================
/** Ce qui retient un geste qui renumérote : les ouvertes, et les « behalten » dont la Baustelle est encore au plan. */
async function retenantDecalage(plan, art = null) {
  const zu = (await sperrendeAbsichten(art)).filter((e) => baustellenLoeschplan((plan && plan.quellWochen) || [], { baustellen: (e.ziele || []).map(clean).filter(Boolean) }).refs.length);
  return [...(await offeneKaskaden(art)), ...zu];
}
/** Les Kästen sont partis du plan et le lot a renuméroté : il ne reste que des purges par nom. */
const nurNochNachName = (eintrag, plan) => !!plan && !(plan.refs || []).length && !!(eintrag.erledigt || {}).speicher && !chatMarkeVon(eintrag);
// Des RÉCITS (cloches, Verlauf) nomment la Baustelle partie ; ce ne sont pas ses pièces.
const NUR_BERICHT = new Set(["state:notifv2", "state:notifstatus", "state:eventlog", "state:planungsfaelle", BAUSTELLE_DELETE_AUDIT_KEY]);
const ohneLeeres = (v) => {
  if (Array.isArray(v)) return v.map(ohneLeeres);
  if (!v || typeof v !== "object") return v;
  return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, ohneLeeres(x)])
    .filter(([, x]) => !(x === null || x === undefined || (typeof x === "object" && !Object.keys(x).length))));
};
/** Les magasins où la cascade retirerait encore QUELQUE CHOSE (une coquille vide ajoutée n'est pas une pièce). */
function resteDerSpeicher(zuSchreiben, geladen) {
  const nurAdressen = (k, v) => (k === "app:stammdaten" ? (v || {}).baustellenAdr || {} : v);
  return zuSchreiben.filter(([k, neu]) => {
    if (NUR_BERICHT.has(k)) return false;
    const alt = geladen.get(k) ?? null, wert = typeof neu === "function" ? neu(alt) : neu;
    return JSON.stringify(ohneLeeres(nurAdressen(k, alt)) ?? null) !== JSON.stringify(ohneLeeres(nurAdressen(k, wert)) ?? null);
  }).map(([k]) => k);
}
/** Le constat, en LECTURE SEULE : ce qui est encore là d'une suppression interrompue. `gelesen:false` : une source n'a pas
 *  répondu, on ne conclut rien. Un index de semaines vide ou illisible n'est pas « la Baustelle est partie ». */
export async function kaskadeRestLage(eintrag, { weeks = null, akteur = verlaufAkteur() } = {}) {
  const ziele = ((eintrag && eintrag.ziele) || []).map(clean).filter(Boolean);
  if (!ziele.length) return { gelesen: true, ohneNamen: true };
  try {
    const wochen = Array.isArray(weeks) ? weeks.filter(Boolean) : ((await planungRepository.listWeeks()) || []).length ? await wiederaufnahmeWochen(null) : [];
    if (!wochen.length) return { gelesen: false, grund: "Planwochen nicht gelesen" };
    const plan = baustellenLoeschplan(wochen, { baustellen: ziele });
    const kaesten = plan.refs.length, imPlan = [...new Set(plan.refs.map((r) => norm(r.titel)))];
    const t = await baustelleSidecarsLoeschen(plan, { wer: "Prüfung", drole: clean(akteur && akteur.drole) || null, wiederaufnahme: !kaesten, trocken: true })
      .catch((e) => { if (!(e && (e.lohnmonate || e.lnUmnummerierung))) throw e;   // un mois clos ou une LN retient l'effacement : compté comme « il en reste », jamais comme « rien »
        return { trocken: true, ungelesen: [], reste: ["gesperrt"], zweige: { chat: { verschieben: 1, leeren: 0 }, dateien: 1, dateiindex: 1 } }; });
    if (!t || !t.trocken || t.ungelesen.length) return { gelesen: false, grund: "Speicher nicht gelesen" };
    let tabellen = "ohne";
    if (!kaesten && !(DEMO || istGlobalDemo())) {
      const { supabase } = await import("../supabase.js").catch(() => ({}));
      if (supabase) for (const nom of ziele) { const l = await tabellenLageNachFehler(supabase, nom); if (l === "unklar") return { gelesen: false, grund: "Server nicht gelesen" }; if (l === "steht" || tabellen === "ohne") tabellen = l; }
    }
    return { gelesen: true, kaesten, alleImPlan: ziele.every((z) => imPlan.includes(norm(z))), wochen: [...new Set(plan.refs.map((r) => r.weekTag))],
      planGleich: !!eintrag.planAbdruck && kaskadePlanAbdruck(plan) === eintrag.planAbdruck, chat: t.zweige.chat.verschieben + t.zweige.chat.leeren,
      dateien: t.zweige.dateien, dateiindex: t.zweige.dateiindex, speicher: t.reste, tabellen, chatVerschoben: !!chatMarkeVon(eintrag) };
  } catch (e) { return { gelesen: false, grund: clean(e && e.message) || "nicht gelesen" }; }
}
