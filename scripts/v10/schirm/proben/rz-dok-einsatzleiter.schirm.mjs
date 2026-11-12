// ============================================================
//  VT2609 · PREUVE D'ÉCRAN — « ABGERECHNET ALS », À L'ÉCRAN ET DANS LA PIÈCE
//  (profil einsatzleiter, preuves n°3 et n°4 du développeur, 11.09.2026).
//
//  ------------------------------------------------------------
//  LA REPRISE DU 11.09 AU SOIR, ET LA DÉCISION QUI LA COMMANDE.
//
//  Premier lauf (17 h 20, staging, build cwRzQsHN) : « aucun des 8 jours du
//  cahier n'a rendu d'aperçu ». Le motif tenait en une phrase du monde : la
//  table « Schichten je Tag — Mitarbeiter laut „Abgerechnet als“ » ne liste
//  QUE les Schichten qui portent un « Abgerechnet als » (logic.js#einsatzZeilen
//  : `const mit = alle.filter((e) => clean(e.ab))`), et la campagne n'a REMPLI
//  cette colonne nulle part — 420 cellules du plan, 162 avec un « gemeldet »,
//  ZÉRO avec un « abgerechnet ». La recette balayait donc huit jours pour
//  trouver un tableau qui ne pouvait pas exister.
//
//  DÉCISION DE LE PROPRIÉTAIRE (11.09.2026, 17 h 40, deux fois) : « la personne
//  effective se lit sur la colonne abgerechnet als ». Aucun repli sur
//  « gemeldet », ni dans l'application ni dans la mesure. La conséquence est
//  celle-ci : ce n'est pas au document de se rabattre sur autre chose, c'est à
//  la recette de FAIRE LE GESTE qui manque — poser la colonne à l'écran, par
//  la main de l'Einsatzleitung, puis documenter.
//  ------------------------------------------------------------
//
//  CE QU'ELLE PROUVE, EN DEUX MOITIÉS QUI SE JOUENT SOUS DEUX HORLOGES.
//
//  ① LA MOITIÉ « CAMPAGNE » (horloge 2026-10-08T09:00:00+02:00) :
//     (a) sur un Kasten d'un jour du cahier, l'Einsatzleitung pose
//         « Abgerechnet als » = LE MÊME homme que « Gemeldet als ». Ce geste
//         n'a AUCUN effet sur la paie : `personDerZelle` (einsatzsteuerung/
//         logic.js) rend déjà cette personne quand la colonne est vide — c'est
//         littéralement ce que dit son commentaire, « wie gemeldet : une
//         colonne `abgerechnet` VIDE désigne la personne de `gemeldet` ». La
//         Schicht entre donc dans le tableau du document sans qu'un seul euro
//         change de main.
//     (b) la documentation de CE jour porte cet homme dans la colonne
//         « Abgerechnet als », à l'écran puis dans le PDF téléchargé.
//   Le Kasten n'est pas choisi ici : il est LU au registre de la campagne
//   (docs/AUTOPILOT/VT2609/BEWEIS-<jour>.jsonl, la ligne `rz-el-schicht` de
//   M03 sur VT2609-B01), avec son titre, ses heures et le nom qu'elle a posé.
//   Une recette qui écrirait « VT2609-B01 Frankfurt » en dur mentirait le jour
//   où le monde change de nom.
//
//  ② LA MOITIÉ « ESSAI » (horloge 2026-10-13T09:00:00+02:00), HORS de la
//   fenêtre du cahier (24.09 → 07.10) : un Kasten d'essai le 12.10.2026, avec
//   gemeldet = un homme et abgerechnet = UN AUTRE. La documentation du 12.10
//   doit alors NOMMER l'abgerechnet et NE NOMMER NULLE PART le gemeldet
//   remplacé — hors la colonne « Wer » du journal, qui dit QUI A AGI et que la
//   règle ne masque jamais (logic.js : « effacer l'acteur détruirait qui a fait
//   quoi »). Le Kasten d'essai et sa ligne sont RETIRÉS à la fin : rien ne
//   reste hors de la fenêtre de la campagne.
//
//  LAQUELLE SE JOUE ? L'HORLOGE DÉCIDE, PAS UN DRAPEAU. La recette lit le jour
//  que la PAGE croit être (`new Date()` y est décalé par le lanceur,
//  schirm.mjs#uhrQuelle) : à partir du 12.10 elle joue l'essai, avant elle joue
//  la campagne. `JOSAN_V10_DOK_EL_TEIL=kampagne|essai` force la main quand on
//  veut rejouer une moitié seule.
//
//  ------------------------------------------------------------
//  CE QU'ELLE ÉCRIT DANS LE MONDE — dit en toutes lettres, parce qu'elle
//  écrit vraiment.
//   · La colonne « Abgerechnet als » d'UNE cellule d'un jour du cahier. Le
//     geste passe par la porte du plan (`setP` → `zellenEntscheidung`), qui
//     compare la PERSONNE d'avant et celle d'après : le même homme des deux
//     côtés donne `entfernt = ""` (personne n'est retiré) et un `zugewiesen`
//     qui vaut son propre identifiant. L'app journalise donc
//     `schicht_zugewiesen` et prévient l'homme — c'est le témoin voulu par le
//     Q01 (« la colonne qui décide de la paie n'avait ni notification ni
//     Verlauf »), pas un effet de bord de la recette. La cellule n'est JAMAIS
//     remise à vide ensuite : la vider serait un second acte, et le document
//     de ce jour cesserait d'exister.
//   · Un Kasten d'essai le 12.10, retiré à la fin (cascade `delB`, App.jsx
//     l.4725) — hors de la fenêtre du cahier, donc hors de toute paie.
//   · Le bouton PDF appelle `erstellen` (repository.js l.552), qui journalise
//     « Dokumentation erstellt » dans le domaine `dokumentation` : la trace de
//     l'acte, voulue par le module.
//  ------------------------------------------------------------
//
//  CE QUI A ÉTÉ LU, JAMAIS DEVINÉ (commit 5f206781, relu le 11.09 au soir) :
//   · DokumentationBereich.jsx : la ligne de règle est rendue sous condition
//     `abteilungId === "einsatzleitung"` — d'où la mesure ① en deux temps
//     (elle est là sous Einsatzleitung, elle disparaît sous Bestätigungen).
//   · logic.js#einsatzZeilen l.383 : n'entrent dans le tableau QUE les
//     Schichten qui portent réellement un « ab » ; `gm` est SUPPRIMÉ de la
//     ligne (`delete rest.gm`) — ce que l'ordre exclut ne voyage pas avec le
//     document ; `nurGemeldet` nomme ceux qui, sur la période, ne paraissent
//     QUE comme gemeldet ; `MASKE_TEXT` l.412 = « [nur gemeldet — nicht
//     abgerechnet] ».
//   · logic.js#dokumentBauen l.507-512 : quand au moins un nom est masqué, la
//     pièce porte le paragraphe « Anordnung vom 11.09.2026: … N Name(n) … sind
//     im Verlauf durch „[nur gemeldet — nicht abgerechnet]“ ersetzt. » Ce
//     paragraphe CONTIENT donc déjà le marqueur : une occurrence prouve que la
//     règle est ÉNONCÉE, deux prouvent qu'un nom a vraiment été remplacé. Il ne
//     recopie JAMAIS les noms qu'il écarte — la recette le vérifie aussi.
//   · repository.js#einsatzleitung l.78 : le collecteur relit TOUTES les
//     semaines du plan et ne retient que les jours de la période — il ne
//     dépend donc pas de l'horloge, seulement du champ « Datum » de l'écran.
//   · App.jsx l.6280-6320, la table d'équipe d'un jour : `<th>Gemeldet als</th>`
//     puis `<th>Abgerechnet als</th>`. 30.09.2026 · W3/W5 (clause 241 ③) : les
//     DEUX cellules sont désormais des `NamensWahl` — la datalist native
//     `k2-manames` n'existe plus, ni sur l'une ni sur l'autre. Le champ rendu
//     garde la classe `k2-in cell` reçue de l'hôte et porte son ancre :
//     `data-anker="k2-gemeldet-feld"` puis `data-anker="k2-abgerechnet-feld"`.
//     Les deux seuls `input.k2-in.cell` de la ligne sont ces deux-là, dans cet
//     ordre (les colonnes 🏠 et 🚗 portent un `select` et une case à cocher
//     sans classe) : la recette vise le SECOND, et vérifie son ANCRE.
//     Aucune des deux n'écrit à la lettre (clause 249) : on pose la valeur,
//     puis on SORT du champ — c'est la sortie qui commet.
//   · App.jsx l.6344 : `button.btn-addp` « + Mitarbeiter », DANS `.k2-teamwrap`
//     (celui du Material porte la même classe et vit dehors, l.6415).
//   · App.jsx l.6340 : la croix d'une ligne d'équipe est `button.edp-del` et
//     `delP` ne pose AUCUNE boîte (contrairement à `delMat`) : on ne cherche
//     donc pas de confirmation après elle.
//   · App.jsx l.5643 : la croix du Kasten est `button.k2-mini.danger` et
//     `delB` passe par `frage()` — d'où `.frage-box button.btn-prim`, comme
//     dans rz-el-css-pastille-und-side-nav.
//   · DEUX TYPOGRAPHIES POUR UNE SEULE RÈGLE (constat, pas correctif) :
//     l'écran ferme par un guillemet droit (`„Abgerechnet als"`), la pièce par
//     un guillemet courbe (`„Abgerechnet als“`). Les comparaisons passent par
//     `ohneAnfuehrung`.
//
//  Se joue sous profil-vt2609-einsatzleiter, DEUX FOIS :
//    JOSAN_V10_UHR=2026-10-08T09:00:00+02:00 node scripts/v10/schirm/schirm.mjs
//      --url <staging> --profil C:\Users\wilfr\JosanV10\profil-vt2609-einsatzleiter
//      --filtre rz-dok-einsatzleiter
//    JOSAN_V10_UHR=2026-10-13T09:00:00+02:00 node scripts/v10/schirm/schirm.mjs
//      --url <staging> --profil C:\Users\wilfr\JosanV10\profil-vt2609-einsatzleiter
//      --filtre rz-dok-einsatzleiter
// ============================================================
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import {
  WORTE, anfangRolle, zumDokumentation, schirmLesen,
  abteilungWaehlen, zeitraumWaehlen, datumSetzen, inhaltAnzeigen, protokollSetzen,
  fangeDownload, ablage, pdfLesen, pdfItems, klick,
  KAMPAGNE_TAGE, MA_NAMEN, NAME, dateinameFuer, enthaelt, ohneAnfuehrung,
  warten, norm, schreibungenAbwarten, toastsHorchen, toastsHolen,
} from "./_rz-dok-gemeinsam.mjs";
import {
  zumWochenplan, wocheSichern, tagIndex, kartenLesen, karteOeffnen,
  kastenAnlegen, kastenLesen, kastenSchliessen, tagAbschnitt, feldSetzen, frageWortSetzen,
} from "./_rz-el-gemeinsam.mjs";
import { bestaetigenBoite } from "./_vt2609-antraege-gemeinsam.mjs";

const ROLLE = "Einsatzleitung";

/** Le jour d'essai — HORS de la fenêtre du cahier (24.09 → 07.10). */
const PROBE_TAG = process.env.JOSAN_V10_DOK_EL_PROBETAG || "2026-10-12";
/** Le titre du Kasten d'essai : reconnaissable dans le PDF, et impossible à
 *  confondre avec un chantier du monde. */
const PROBE_TITEL = process.env.JOSAN_V10_DOK_EL_PROBETITEL || "VT2609-PROBE-ABGERECHNET";
const PROBE_ZEIT = "08:00-16:00";
/** Le geste du cahier dont on reprend le Kasten (registre de la campagne). */
const KAMPAGNE_MA = (process.env.JOSAN_V10_DOK_EL_MA || "m03").toLowerCase();
const KAMPAGNE_BAUSTELLE = (process.env.JOSAN_V10_DOK_EL_BAUSTELLE || "B01").toUpperCase();
/** Quelle moitié jouer — par défaut, l'horloge décide. */
const TEIL_VORGABE = (process.env.JOSAN_V10_DOK_EL_TEIL || "").trim().toLowerCase();

// ============================================================
//  AUDIT DU 08.10.2026 (lot 1) · L'ORACLE DE LA PIÈCE SUIT LE BUCH.
//
//  08.10.2026, tranché par la fenêtre du lauf : Wortlaut 200/201 et décision
//  ⑦ du 12.09 font foi. Cette recette (11.09) attendait dans la pièce la
//  section « Schichten je Tag », la colonne « Abgerechnet als », le KPI
//  « Vorgänge im Verlauf » et le paragraphe « Anordnung vom 11.09.2026 ».
//  Depuis le 12.09 l'Einsatzleitung a un Buch (repository.js BUECHER
//  .einsatzleitung, buecher/einsatzleitung.js#bautagebuch), et `zusammenstellen`
//  ne passe plus par SAMMLER.einsatzleitung. Ce qui est lu chez le producteur :
//   · un objet de la chronique par BAUSTELLE (titre = le titre du Kasten,
//     `lib/woche.js` l.808), rendu en titre de niveau 1 par buchZuDokument
//     (buch.js l.169) et compté dans l'aperçu par son nombre de lignes ;
//   · la colonne des hommes s'appelle « Mitarbeiter » (spaltenTag, l.269) ;
//   · aucune Schicht n'est écartée (logic.js#einsatzZeilen : `ohneAbrechnung:
//     0`), le nom est celui de la case « Abgerechnet als », sinon le gemeldet ;
//   · la pièce ne dit pas d'où vient le nom (n°201) : ni « Abgerechnet als »,
//     ni « Anordnung vom 11.09.2026 », ni « nur gemeldet » ; le seul mot d'un
//     nom couvert est « [Name entfernt] » (logic.js#MASKE_TEXT) ;
//   · les Kennzahlen sont celles du métier (l.458) : aucun KPI de journal ;
//   · l'annexe s'appelle « Anhang: Vorgangsprotokoll » (buch.js l.208) et ne
//     naît que case cochée, en dernier ; avant elle, les
//     parties « Offene Posten am Ende des Zeitraums », « Korrekturen … » et
//     « Anlagen » ferment la chronique.
//  Le GESTE ne change pas (poser la case « Abgerechnet als » au Kasten, relire
//  après rechargement) : seule la lecture de la pièce suit l'app d'aujourd'hui.
// ============================================================
const BUCH = Object.freeze({
  spalteMitarbeiter: "Mitarbeiter",
  auffaelligkeiten: "Auffälligkeiten",
  offenePosten: "Offene Posten am Ende des Zeitraums",
  anhang: "Anhang: Vorgangsprotokoll",
});
/** Les mots qui trahiraient la règle (n°201), les mêmes que rz-dok-bautagebuch. */
const VERBOTEN = [
  "Abgerechnet als", "Mitarbeiter laut", "Anordnung vom 11.09.2026",
  "nur gemeldet", "nicht abgerechnet", "unter anderem Namen abgerechnet",
];

/** Le temps qu'on laisse à UNE écriture du plan pour partir : les 400 ms de
 *  repos de `schreibFile` plus le voyage (même valeur que rz-el-schicht). */
const SCHREIBEN_MS = 2100;

const ICI = dirname(fileURLToPath(import.meta.url));
const WURZEL = resolve(ICI, "..", "..", "..", "..");

// ============================================================
//  LE GESTE DU MONDE, LU AU REGISTRE DE LA CAMPAGNE.
//
//  `docs/AUTOPILOT/VT2609/BEWEIS-<jour>.jsonl` porte, ligne par ligne, ce que
//  chaque recette a VU à l'écran ce jour-là. La ligne `rz-el-schicht` de M03
//  sur VT2609-B01 donne le Kasten (titre, heures) et le nom exact que la
//  campagne a posé dans « Gemeldet als ». C'est de là que tout vient : ni le
//  titre du chantier ni le nom de l'homme ne sont écrits ici.
// ============================================================
function schichtAusBeweis(tag, maId, baustelle) {
  const pfad = join(WURZEL, "docs", "AUTOPILOT", "VT2609", `BEWEIS-${tag}.jsonl`);
  let roh = "";
  try { roh = readFileSync(pfad, "utf8"); }
  catch (e) { return { ok: false, grund: `registre « ${pfad} » illisible : ${String((e && e.message) || e).slice(0, 120)}` }; }
  const treffer = [];
  for (const zeile of roh.split(/\r?\n/)) {
    if (!zeile.trim()) continue;
    let j = null;
    try { j = JSON.parse(zeile); } catch { continue; }
    if (!j || j.rezept !== "rz-el-schicht") continue;
    const ref = j.ref || {};
    if (String(ref.maId || "").toLowerCase() !== maId) continue;
    if (String(ref.baustelle || "").toUpperCase() !== baustelle) continue;
    treffer.push(j);
  }
  //  On prend celui qui a RÉUSSI : une ligne BLOCKED décrit une Schicht qui
  //  n'est jamais arrivée au plan.
  const g = treffer.find((x) => x.statut === "PASS") || treffer[0];
  if (!g) return { ok: false, grund: `aucune ligne rz-el-schicht pour ${maId}/${baustelle} dans BEWEIS-${tag}.jsonl` };
  const k = (g.lu && g.lu.kasten) || {};
  const z = (g.lu && g.lu.zeile) || {};
  if (!k.titel || !k.uhrzeit || !z.gemeldet) {
    return { ok: false, grund: `la ligne ${g.id} ne porte pas de Kasten lisible (titel/uhrzeit/gemeldet)`, geste: g.id };
  }
  return { ok: true, geste: g.id, statut: g.statut, tag, titel: k.titel, uhrzeit: k.uhrzeit,
    gemeldet: z.gemeldet, funktion: z.funktion || "", kastenId: k.id || "" };
}

// ============================================================
//  LA TABLE D'ÉQUIPE D'UN JOUR — écrire, relire, retirer.
//
//  Tout passe par la SECTION DU JOUR (`.k2-day`, App.jsx l.5665) : un Kasten
//  en rend une par jour allumé, et écrire « la première » écrirait le mauvais
//  jour dès qu'un Kasten en porte deux. `table.k2-team:not(.k2-mat)` partout :
//  la table du MATÉRIEL porte la même classe.
// ============================================================
/** Les deux cellules de nom d'une ligne, telles que le JSX les rend : le
 *  PREMIER `input.k2-in.cell` est « Gemeldet als », le SECOND « Abgerechnet
 *  als ». Les deux portent leur ANCRE (`k2-gemeldet-feld`,
 *  `k2-abgerechnet-feld`) — on la vérifie plutôt que de faire confiance à
 *  l'ordre tout seul. Depuis W3 ce sont des `NamensWahl` : plus de `list`. */
const namensFelderLesen = (page, abschnitt, zi) => page.evaluate(({ abschnitt, zi }) => {
  const tg = [...document.querySelectorAll("#k2-detail .k2-day")][abschnitt];
  if (!tg) return { ok: false, grund: `la section du jour n° ${abschnitt} manque au Kasten` };
  const tr = [...tg.querySelectorAll("table.k2-team:not(.k2-mat) tbody tr")][zi];
  if (!tr) return { ok: false, grund: `la ligne n° ${zi} manque à la table d'équipe` };
  const felder = [...tr.querySelectorAll("input.k2-in.cell")].map((e) => ({
    anker: e.getAttribute("data-anker") || "", wert: e.value,
    platzhalter: e.getAttribute("placeholder") || "",
  }));
  return { ok: true, anzahl: felder.length, felder };
}, { abschnitt, zi });

/** Pose une valeur dans la colonne de nom `spalte` (0 = gemeldet, 1 =
 *  abgerechnet) de la ligne `zi`. Depuis W3 les deux champs sont des
 *  `NamensWahl` : la frappe ne commet rien (clause 249), c'est la SORTIE du
 *  champ qui juge et qui écrit — d'où le blur, ici comme au doigt. */
//
//  AUDIT DU 08.10.2026 (lot 2) : la frappe et la sortie partaient dans le
//  MÊME appel à la page. React (racine concurrente) rend la frappe dans une
//  micro-tâche, APRÈS la fin de l'appel : le `onBlur` de la NamensWahl jugeait
//  donc l'état d'AVANT la frappe (texte vide), et le nom n'était jamais posé,
//  ou pire, une cellule pleine pouvait être vidée. Deux appels, une pause
//  entre les deux, et la cellule visée par son ANCRE, jamais par son rang.
const namensFeldSetzen = async (page, abschnitt, zi, spalte, wert) => {
  const anker = spalte === 0 ? "k2-gemeldet-feld" : "k2-abgerechnet-feld";
  const gesetzt = await page.evaluate(({ abschnitt, zi, spalte, wert, anker }) => {
    const tg = [...document.querySelectorAll("#k2-detail .k2-day")][abschnitt];
    if (!tg) return { ok: false, grund: `la section du jour n° ${abschnitt} manque au Kasten` };
    const tr = [...tg.querySelectorAll("table.k2-team:not(.k2-mat) tbody tr")][zi];
    if (!tr) return { ok: false, grund: `la ligne n° ${zi} manque à la table d'équipe` };
    const felder = [...tr.querySelectorAll("input.k2-in.cell")];
    const el = tr.querySelector(`input[data-anker="${anker}"]`) || felder[spalte];
    if (!el) return { ok: false, grund: `la colonne de nom n° ${spalte} manque (lu : ${felder.length} champ(s))` };
    const gelesen = el.getAttribute("data-anker") || "";
    if (gelesen !== anker) {
      return { ok: false, grund: `le champ visé n'est pas la cellule « ${anker} » (data-anker = « ${gelesen} »)` };
    }
    el.scrollIntoView({ block: "center" });
    el.focus();
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, String(wert));
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true, platzhalter: el.getAttribute("placeholder") || "" };
  }, { abschnitt, zi, spalte, wert, anker });
  if (!gesetzt.ok) return gesetzt;
  await warten(400);
  const raus = await page.evaluate(({ abschnitt, zi, anker }) => {
    const tg = [...document.querySelectorAll("#k2-detail .k2-day")][abschnitt];
    const tr = tg ? [...tg.querySelectorAll("table.k2-team:not(.k2-mat) tbody tr")][zi] : null;
    const el = tr ? tr.querySelector(`input[data-anker="${anker}"]`) : null;
    if (!el) return { ok: false, grund: "la cellule a disparu avant la sortie du champ" };
    if (el.blur) el.blur();
    el.dispatchEvent(new FocusEvent("blur", { bubbles: false }));
    const refus = tr.querySelector(`[data-anker="${anker.replace(/-feld$/, "-refus")}"]`);
    return { ok: true, refus: refus ? String(refus.textContent || "").replace(/\s+/g, " ").trim() : "" };
  }, { abschnitt, zi, anker });
  return { ...gesetzt, ...raus, ok: gesetzt.ok && raus.ok };
};

/** La fonction (le code) d'une ligne — `select.k2-in.cell`. */
const funktionSetzen = (page, abschnitt, zi, wert) => page.evaluate(({ abschnitt, zi, wert }) => {
  const tg = [...document.querySelectorAll("#k2-detail .k2-day")][abschnitt];
  const tr = tg ? [...tg.querySelectorAll("table.k2-team:not(.k2-mat) tbody tr")][zi] : null;
  const s = tr ? tr.querySelector("select.k2-in.cell") : null;
  if (!s) return { ok: false, grund: "le sélecteur de fonction manque à la ligne" };
  const opt = [...s.options].find((o) => o.value === String(wert) || (o.text || "").trim() === String(wert));
  if (!opt) return { ok: false, grund: `la fonction « ${wert} » n'est pas offerte`, angeboten: [...s.options].map((o) => o.value).filter(Boolean).slice(0, 20) };
  Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(s, opt.value);
  s.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true };
}, { abschnitt, zi, wert });

/** Ajoute une ligne d'équipe au jour (« + Mitarbeiter », DANS `.k2-teamwrap`). */
const zeileAnlegen = (page, abschnitt) => page.evaluate((abschnitt) => {
  const tg = [...document.querySelectorAll("#k2-detail .k2-day")][abschnitt];
  if (!tg) return { ok: false, grund: `la section du jour n° ${abschnitt} manque au Kasten` };
  const tbl = tg.querySelector("table.k2-team:not(.k2-mat)");
  const wrap = tbl ? tbl.closest(".k2-teamwrap") : null;
  const b = (wrap || tg).querySelector("button.btn-addp");
  if (!b || b.disabled || !b.getClientRects().length) {
    return { ok: false, grund: "le bouton « + Mitarbeiter » n'est pas offert (droit d'écriture du plan ?)" };
  }
  b.scrollIntoView({ block: "center" });
  b.click();
  return { ok: true };
}, abschnitt);

/** La croix d'une ligne d'équipe (`button.edp-del`). `delP` ne pose AUCUNE
 *  boîte : le geste est immédiat. */
const zeileLoeschen = (page, abschnitt, zi) => page.evaluate(({ abschnitt, zi }) => {
  const tg = [...document.querySelectorAll("#k2-detail .k2-day")][abschnitt];
  const tr = tg ? [...tg.querySelectorAll("table.k2-team:not(.k2-mat) tbody tr")][zi] : null;
  const b = tr ? tr.querySelector("td.c button.edp-del") : null;
  if (!b) return { ok: false, grund: "la croix « × » de la ligne est absente (lecture seule ?)" };
  b.scrollIntoView({ block: "center" });
  b.click();
  return { ok: true };
}, { abschnitt, zi });

/** Le retrait du Kasten d'essai. AUDIT DU 08.10.2026 (lot 2) : le Kasten
 *  porte DEUX `button.k2-mini.danger` depuis le Wortlaut 435, « 🗑 Zeile »
 *  (cette semaine seule, `delB(bi,{nurZeile:true})`) puis « × » (la Baustelle
 *  dans toute l'application). On vise « Zeile » par son ancre
 *  (`kasten.zeile-loeschen`), et seulement si le Kasten ouvert porte le titre
 *  de l'essai : jamais un chantier du monde. */
const kastenLoeschen = (page, titel) => page.evaluate((titel) => {
  const name = document.querySelector("#k2-detail input.k2-name");
  if (!name || String(name.value || "").trim() !== titel) {
    return { ok: false, grund: `le Kasten ouvert n'est pas celui de l'essai (titre lu : « ${name ? name.value : "aucun"} ») : rien n'est supprimé` };
  }
  const b = [...document.querySelectorAll("#k2-detail button.k2-mini.danger")]
    .find((x) => x.getAttribute("data-anker") === "kasten.zeile-loeschen");
  if (!b || b.disabled) return { ok: false, grund: "le bouton « 🗑 Zeile » du Kasten est absent ou déjà en travail" };
  b.scrollIntoView({ block: "center" });
  b.click();
  return { ok: true };
}, titel);

// ============================================================
//  LIRE LA PIÈCE
// ============================================================
const zahlAus = (s) => { const m = /(-?\d+)/.exec(String(s || "")); return m ? Number(m[1]) : null; };
/** Les noms du monde qui paraissent dans une tranche d'items du PDF. */
const namenIn = (items, von, bis) => {
  const txt = items.slice(Math.max(0, von), bis < 0 ? items.length : bis).join(" ");
  return MA_NAMEN.filter((n) => txt.includes(n));
};
/** L'index du premier item qui contient `mot` (guillemets normalisés). */
const itemIndex = (items, mot) => items.findIndex((s) => enthaelt(s, mot));

/** Le jour que la PAGE croit être (le lanceur décale `new Date()`). */
const seitenTag = async (page) => {
  try {
    return await page.evaluate(() => {
      const d = new Date();
      const z = (n) => String(n).padStart(2, "0");
      return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
    });
  } catch { return ""; }
};

export const probe = {
  nom: "rz-dok-einsatzleiter",
  braucht: "sitzung",
  origine: "Wortlaut n°189 (11.09.2026) · preuves 3 et 4, reprise du soir : la colonne « Abgerechnet als » posée à l'écran"
    + " par l'Einsatzleitung, puis relue dans le PDF — décision de le propriétaire du 11.09 à 17 h 40, aucun repli sur « gemeldet »"
    + " · oracle de la pièce aligné le 08.10.2026, tranché par la fenêtre du lauf : Wortlaut 200/201 et décision ⑦ du 12.09"
    + " font foi (le Buch de l'Einsatzleitung, colonne « Mitarbeiter », aucune « Abgerechnet als »)",
  joue: async (page, o) => {
    await page.setViewport({ width: 1280, height: 900 });
    const a = await anfangRolle(page, o, ROLLE);
    o.mesure("anfang", a);
    o.ok(a.ok, `session ${ROLLE}${a.ok ? "" : " — " + a.grund}`);
    if (!a.ok) return;
    await toastsHorchen(page);

    // ---------- quelle moitié ? l'horloge de la page décide ----------
    const heute = await seitenTag(page);
    const teil = TEIL_VORGABE === "kampagne" || TEIL_VORGABE === "essai"
      ? TEIL_VORGABE
      : (heute && heute >= PROBE_TAG ? "essai" : "kampagne");
    o.mesure("horloge", { seite: heute, umgebung: (process.env.JOSAN_V10_UHR || "").trim(),
      probe_tag: PROBE_TAG, teil, vorgabe: TEIL_VORGABE || null });

    // ============================================================
    //  ① LA RÈGLE SE LIT À L'ÉCRAN — AVANT TOUT GESTE, DANS LES DEUX MOITIÉS
    // ============================================================
    const nav = await zumDokumentation(page, o);
    o.ok(nav.ok, `écran « ${WORTE.menuGruppe} › ${WORTE.menuEintrag} » atteint${nav.ok ? "" : " — " + nav.grund}`);
    if (!nav.ok) return;

    const schirm = await schirmLesen(page);
    o.mesure("schirm", schirm);
    if (!schirm) { o.ok(false, "la section 📘 de la Dokumentation est rendue"); return; }
    const libelles = (schirm.abteilungen || []).map((x) => x.text);
    o.mesure("abteilungen_angeboten", libelles);
    o.ok(libelles.includes(WORTE.abtEinsatz), `« ${WORTE.abtEinsatz} » est offerte au profil (lu : ${JSON.stringify(libelles)})`);
    o.ok(schirm.abteilungGewaehlt === WORTE.abtEinsatz,
      `l'Einsatzleitung est choisie d'emblée (lu : « ${schirm.abteilungGewaehlt} »)`);

    const regelDa = (schirm.hinweise || []).some((h) => enthaelt(h, WORTE.regelEinsatzSchirm));
    o.mesure("hinweise_einsatzleitung", schirm.hinweise);
    o.ok(regelDa,
      `l'écran porte la règle « ${WORTE.regelEinsatzSchirm} » (lu : ${JSON.stringify(schirm.hinweise)})`);

    // …et elle appartient à CETTE Abteilung : sous une autre, elle disparaît.
    if (libelles.includes(WORTE.abtBestaetigung)) {
      await abteilungWaehlen(page, WORTE.abtBestaetigung);
      await warten(600);
      const andere = await schirmLesen(page);
      const regelNochDa = (andere.hinweise || []).some((h) => enthaelt(h, WORTE.regelEinsatzSchirm));
      o.mesure("hinweise_bestaetigungen", andere.hinweise);
      o.ok(!regelNochDa,
        `la règle ne paraît QUE pour l'Einsatzleitung — sous « ${WORTE.abtBestaetigung} » elle n'est plus là`);
      await abteilungWaehlen(page, WORTE.abtEinsatz);
      await warten(600);
    } else {
      o.ohneMessung(`« ${WORTE.abtBestaetigung} » n'est pas offerte à ce profil : l'exclusivité de la règle n'a pas pu être mesurée`);
    }

    // ============================================================
    //  LE CHEMIN DU PLAN, refait à chaque fois qu'on y revient.
    // ============================================================
    const zumPlan = async (tag) => {
      const n = await zumWochenplan(page, o);
      if (!n.ok) return { ok: false, grund: `l'entrée « Wochenplan » n'est pas atteignable : ${n.grund || n.aktiv}` };
      await o.attendre(1200);
      const w = await wocheSichern(page, o, tag);
      if (!w.ok) return { ok: false, grund: `la semaine du ${tag} n'est ni affichée ni créable : ${w.wie}`, woche: w };
      await o.attendre(800);
      return { ok: true, woche: w };
    };

    /** Documente `tag` en période « Tag » : aperçu, nom de fichier, PDF lu.
     *  Rend { ok, vorschau, zeilen, items, texte, lu, datei }. */
    const dokumentieren = async (tag, marke, baustelle) => {
      const n = await zumDokumentation(page, o);
      if (!n.ok) return { ok: false, grund: `retour à la Dokumentation impossible : ${n.grund}` };
      await abteilungWaehlen(page, WORTE.abtEinsatz);
      await zeitraumWaehlen(page, "Tag");
      const gesetzt = await datumSetzen(page, tag);
      if (!gesetzt) return { ok: false, grund: `le champ « ${WORTE.datum} » n'a pas pris le ${tag}` };
      // AUDIT DU 08.10.2026 (lot 2) : la pastille « N Vorgänge im Verlauf » et
      // l'annexe du journal ne naissent que case « Vorgangsprotokoll » cochée
      // (décision ⑨ du 12.09). La recette mesure le Verlauf de la pièce : elle
      // coche la case, comme l'homme qui le demande.
      const protokoll = await protokollSetzen(page, true);
      o.mesure(`${marke}_vorgangsprotokoll`, protokoll);
      await warten(800);

      const vor = await inhaltAnzeigen(page, { sekunden: 120 });
      o.mesure(`${marke}_vorschau`, vor);
      if (!vor.ok) return { ok: false, grund: `aucun aperçu pour le ${tag} : ${vor.grund}` };
      const v = vor.vorschau;
      // Audit lot 1 : l'objet du Buch est la Baustelle, son titre exact (plus
      // de section « Schichten je Tag »). Le titre qui le suit borne sa tranche.
      const abschnitte = v.abschnitte || [];
      const iSec = abschnitte.findIndex((s) => norm(s.titel) === norm(baustelle));
      const sec = iSec >= 0 ? abschnitte[iSec] : null;
      const naechsterTitel = iSec >= 0 && abschnitte[iSec + 1] ? abschnitte[iSec + 1].titel : "";
      const zeilen = sec ? zahlAus(sec.chip) : null;
      const vorgaenge = zahlAus(((v.kopfChips || []).find((c) => enthaelt(c.text, WORTE.vorgaenge)) || {}).text);

      const kopf = await schirmLesen(page);
      const erwarteterName = dateinameFuer("Einsatzleitung", "Tag", tag);
      o.mesure(`${marke}_dateiname_am_schirm`, kopf && kopf.dateiname);
      o.ok(!!kopf && kopf.dateiname === erwarteterName,
        `l'écran annonce « ${erwarteterName} » (lu : « ${kopf && kopf.dateiname} »)`);

      const ordner = ablage(`einsatzleiter-${marke}`);
      const fang = await fangeDownload(page, o, {
        ordner, mindestens: 1, sekunden: 180,
        tun: () => klick(page, WORTE.pdf, { tag: "button" }),
      });
      o.mesure(`${marke}_download`, fang);
      o.ok(fang.ok, `« 📄 ${WORTE.pdf} » dépose un fichier dans ${ordner}`
        + `${fang.ok ? ` en ${fang.dauer_s}s` : " — " + fang.grund + " · toasts : " + JSON.stringify(fang.toasts)}`);
      if (!fang.ok) return { ok: false, grund: fang.grund, vorschau: v, zeilen, vorgaenge };

      const datei = fang.dateien[0];
      o.ok(fang.dateien.length === 1, `un seul fichier est tombé (lu : ${JSON.stringify(fang.dateien.map((d) => d.name))})`);
      o.ok(datei.name === erwarteterName,
        `le fichier déposé porte le nom promis : « ${erwarteterName} » (lu : « ${datei.name} »)`);

      const lu = await pdfLesen(`${ordner}/${datei.name}`);
      o.mesure(`${marke}_pdf`, { groesse: lu.groesse, kopf: lu.kopf, seiten: lu.seitenZahl || 0, fehler: lu.fehler,
        textAnfang: String(lu.text || "").slice(0, 400) });
      o.ok(lu.kopf.slice(0, 4) === "%PDF", `le fichier est un vrai PDF (en-tête lu : « ${lu.kopf} », ${datei.groesse} octets)`);
      if (lu.fehler) { o.ok(false, `le texte du PDF se lit (pdfjs) — ${lu.fehler}`); return { ok: false, grund: lu.fehler }; }

      const items = pdfItems(lu).map((s) => String(s).replace(/\s+/g, " ").trim());
      return { ok: true, vorschau: v, zeilen, vorgaenge, items, texte: ohneAnfuehrung(lu.text), lu, datei,
        baustelle, naechsterTitel };
    };

    /** Les mesures communes à toute pièce de l'Einsatzleitung, lues sur la
     *  forme du Buch (audit lot 1, 08.10.2026 : Wortlaut 200/201 et décision
     *  ⑦ du 12.09 font foi). La tranche de la Baustelle va de son titre exact
     *  (cherché APRÈS « Auffälligkeiten », dont la table nomme aussi le
     *  chantier) au titre de l'objet suivant, ou à « Offene Posten ». */
    const pieceLesen = (d, marke) => {
      const iAuff = d.items.findIndex((s) => s === BUCH.auffaelligkeiten);
      const iObjekt = d.items.findIndex((s, i) => i > iAuff && s === norm(d.baustelle));
      const iEnde = iObjekt >= 0
        ? d.items.findIndex((s, i) => i > iObjekt && ((d.naechsterTitel && s === norm(d.naechsterTitel)) || s === BUCH.offenePosten))
        : -1;
      const iVerlauf = d.items.findIndex((s) => s === BUCH.anhang);
      o.ok(iObjekt >= 0, `la pièce porte l'objet « ${d.baustelle} » dans sa chronique (index lu : ${iObjekt})`);
      const kopfDerTranche = iObjekt >= 0 ? d.items.slice(iObjekt, iEnde >= 0 ? iEnde : d.items.length) : [];
      o.ok(kopfDerTranche.includes(BUCH.spalteMitarbeiter),
        `la colonne des hommes de « ${d.baustelle} » s'appelle « ${BUCH.spalteMitarbeiter} »`);

      // n°201 : la pièce ne dit pas d'où vient le nom, même lettre à lettre.
      const text = String(d.lu.text || "");
      const ohneLeer = text.replace(/\s+/g, "").toLowerCase();
      const verraten = VERBOTEN.filter((w) => enthaelt(d.texte, w) || ohneLeer.includes(w.replace(/\s+/g, "").toLowerCase()));
      o.mesure(`${marke}_verbotene_woerter`, verraten);
      o.ok(verraten.length === 0,
        `la pièce ne dit pas d'où vient le nom, aucune « ${WORTE.spalteAbgerechnet} » (mots trouvés : ${JSON.stringify(verraten)})`);
      // Les Kennzahlen du Buch sont celles du métier : aucun KPI de journal.
      o.ok(!enthaelt(d.texte, WORTE.kpiVorgaenge), `la pièce ne porte pas le KPI de journal « ${WORTE.kpiVorgaenge} »`);

      const markeRe = new RegExp(WORTE.maske.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g");
      const markeAnzahl = (text.match(markeRe) || []).length;
      o.mesure(`${marke}_maske`, { anzahl: markeAnzahl });

      const namenSchichten = iObjekt >= 0 ? namenIn(d.items, iObjekt, iEnde >= 0 ? iEnde : -1) : [];
      // Les hommes que la chronique NOMME, tous chantiers du jour confondus
      // (jusqu'à « Offene Posten ») : c'est contre eux que se juge le journal.
      const iOffen = d.items.findIndex((s) => s === BUCH.offenePosten);
      const namenChronik = namenIn(d.items, 0, iOffen >= 0 ? iOffen : (iVerlauf >= 0 ? iVerlauf : -1));
      const namenVerlauf = iVerlauf >= 0 ? namenIn(d.items, iVerlauf, -1) : [];
      const namenGesamt = MA_NAMEN.filter((n) => text.includes(n));
      o.mesure(`${marke}_namen`, { im_tableau: namenSchichten, in_der_chronik: namenChronik, im_verlauf: namenVerlauf,
        im_ganzen_dokument: namenGesamt, index_objekt: iObjekt, index_ende: iEnde, index_offen: iOffen, index_verlauf: iVerlauf });
      return { markeAnzahl, namenSchichten, namenChronik, namenVerlauf, namenGesamt };
    };

    // ============================================================
    //  ② MOITIÉ « CAMPAGNE » — poser la colonne, puis documenter le jour
    // ============================================================
    if (teil === "kampagne") {
      const tag = process.env.JOSAN_V10_DOK_TAG || KAMPAGNE_TAGE[0];
      const welt = schichtAusBeweis(tag, KAMPAGNE_MA, KAMPAGNE_BAUSTELLE);
      o.mesure("welt_schicht", welt);
      o.ok(welt.ok, `le registre de la campagne nomme la Schicht du geste`
        + `${welt.ok ? ` (${welt.geste} · « ${welt.titel} » · ${welt.uhrzeit} · ${welt.gemeldet})` : " — " + welt.grund}`);
      if (!welt.ok) return;

      const dKampagne = tagIndex(tag);
      const plan = await zumPlan(tag);
      o.mesure("kampagne_plan", plan);
      o.ok(plan.ok, `le Wochenplan de la semaine du ${tag} est ouvert${plan.ok ? ` (${plan.woche.wie})` : " — " + plan.grund}`);
      if (!plan.ok) return;

      const lage = await kartenLesen(page, dKampagne);
      o.mesure("kampagne_karten", lage);
      const karte = (lage.karten || []).find((c) => norm(c.titel) === norm(welt.titel) && norm(c.uhrzeit) === norm(welt.uhrzeit));
      o.ok(!!karte, `la carte « ${welt.titel} » (${welt.uhrzeit}) est au plan du ${tag}`
        + `${karte ? "" : ` — cartes lues : ${JSON.stringify((lage.karten || []).map((c) => c.titel + " · " + c.uhrzeit))}`}`);
      if (!karte) return;

      await kastenSchliessen(page).catch(() => false);
      await o.attendre(400);
      o.ok(await karteOeffnen(page, dKampagne, karte.i), `le Kasten « ${welt.titel} » s'ouvre`);
      await o.attendre(1500);

      const ab = await tagAbschnitt(page, dKampagne);
      o.mesure("kampagne_abschnitt", ab);
      o.ok(ab.ok, `la section du ${tag} est celle qu'on écrit${ab.ok ? ` (index ${ab.index} sur ${ab.abschnitte})` : " — " + ab.grund}`);
      if (!ab.ok) return;

      const vorher = await kastenLesen(page, ab.index);
      o.mesure("kampagne_kasten_vorher", vorher);
      const zi = (vorher.zeilen || []).findIndex((z) => norm(z.gemeldet) === norm(welt.gemeldet));
      o.ok(zi >= 0, `la ligne de « ${welt.gemeldet} » est dans l'équipe du Kasten`
        + `${zi >= 0 ? ` (rang ${zi})` : ` — lignes lues : ${JSON.stringify((vorher.zeilen || []).map((z) => z.gemeldet))}`}`);
      if (zi < 0) return;

      const felder = await namensFelderLesen(page, ab.index, zi);
      o.mesure("kampagne_namensfelder", felder);
      o.ok(!!felder.ok && felder.anzahl === 2
        && (felder.felder || []).map((f) => f.anker).join("|") === "k2-gemeldet-feld|k2-abgerechnet-feld",
        "la ligne porte exactement DEUX cellules de nom, dans l'ordre « k2-gemeldet-feld » puis « k2-abgerechnet-feld »"
        + ` (lu : ${JSON.stringify(felder.felder || felder.grund)}) — la seconde est « Abgerechnet als »`);

      const schonDa = norm((vorher.zeilen[zi] || {}).abgerechnet) === norm(welt.gemeldet);
      let gesetzt = { ok: true, schon_da: true };
      if (!schonDa) {
        await toastsHolen(page);
        gesetzt = await namensFeldSetzen(page, ab.index, zi, 1, welt.gemeldet);
        o.mesure("kampagne_abgerechnet_gesetzt", gesetzt);
        o.ok(gesetzt.ok, `« ${WORTE.spalteAbgerechnet} » reçoit « ${welt.gemeldet} » — le MÊME homme que « Gemeldet als »`
          + `${gesetzt.ok ? "" : " — " + gesetzt.grund}`);
        if (!gesetzt.ok) return;
        await o.attendre(SCHREIBEN_MS);
      } else {
        o.mesure("kampagne_abgerechnet_gesetzt", gesetzt);
        o.ohneMessung(`la colonne « ${WORTE.spalteAbgerechnet} » de cette ligne portait DÉJÀ « ${welt.gemeldet} »`
          + " (un lauf précédent l'a posée) : le geste n'est pas rejoué, la pose n'est donc pas mesurée ici —"
          + " ce qui suit, la relecture après rechargement et la pièce, l'est.");
      }
      const posToasts = await toastsHolen(page);
      o.mesure("kampagne_toasts_nach_pose", posToasts);
      const refus = (posToasts || []).filter((t) => /⛔|abgeschlossen|kann nicht eingeplant/i.test(String(t.text || "")));
      o.ok(refus.length === 0,
        `aucune porte n'a refusé le geste (toasts lus : ${JSON.stringify((posToasts || []).map((t) => t.text))})`);

      // LE VERDICT SE PREND APRÈS UN RECHARGEMENT : relire un champ qu'on
      // vient de remplir ne prouve que React.
      const ruhe = await schreibungenAbwarten(page, 120);
      o.mesure("kampagne_schreibungen", ruhe);
      o.ok(ruhe.ok, `les écritures du plan sont parties avant le rechargement (en vol : ${ruhe.inFlight}, ${ruhe.sekunden}s)`);
      await page.reload({ waitUntil: "networkidle2" });
      await o.attendre(3500);
      await toastsHorchen(page);

      const plan2 = await zumPlan(tag);
      o.mesure("kampagne_plan_nach_reload", plan2);
      if (!plan2.ok) { o.ok(false, `retour au plan après rechargement : ${plan2.grund}`); return; }
      const lage2 = await kartenLesen(page, dKampagne);
      const karte2 = (lage2.karten || []).find((c) => norm(c.titel) === norm(welt.titel) && norm(c.uhrzeit) === norm(welt.uhrzeit));
      if (!karte2) { o.ok(false, `la carte « ${welt.titel} » n'est plus au plan après rechargement`); return; }
      await karteOeffnen(page, dKampagne, karte2.i);
      await o.attendre(1500);
      const ab2 = await tagAbschnitt(page, dKampagne);
      const nachher = ab2.ok ? await kastenLesen(page, ab2.index) : { zeilen: [] };
      o.mesure("kampagne_kasten_nachher", nachher);
      const zeile2 = (nachher.zeilen || []).find((z) => norm(z.gemeldet) === norm(welt.gemeldet));
      o.ok(!!zeile2 && norm(zeile2.abgerechnet) === norm(welt.gemeldet),
        `après rechargement, la cellule « ${WORTE.spalteAbgerechnet} » revient DU SERVEUR avec « ${welt.gemeldet} »`
        + ` (lu : ${JSON.stringify(zeile2 || (nachher.zeilen || []).map((z) => z.gemeldet))})`);
      await kastenSchliessen(page).catch(() => false);
      await o.attendre(600);

      // ---------- la pièce du jour ----------
      const dok = await dokumentieren(tag, "kampagne", welt.titel);
      if (!dok.ok) { o.ok(false, `la documentation du ${tag} n'a pas pu être produite : ${dok.grund}`); return; }
      o.mesure("kampagne_tag", { tag, zeilen: dok.zeilen, vorgaenge: dok.vorgaenge });
      // Audit lot 1 (Wortlaut 200) : aucune Schicht n'est plus écartée, la
      // ligne existait donc avant le geste ; l'aperçu doit porter l'objet du
      // chantier avec au moins une ligne.
      o.ok((dok.zeilen || 0) > 0,
        `l'aperçu du ${tag} porte l'objet « ${welt.titel} » avec au moins une ligne (lu : ${dok.zeilen})`);

      const p = pieceLesen(dok, "kampagne");
      o.ok(p.namenSchichten.includes(welt.gemeldet),
        `le PDF du ${tag} NOMME « ${welt.gemeldet} » dans la colonne « ${BUCH.spalteMitarbeiter} » de « ${welt.titel} »`
        + ` (noms lus dans cet objet : ${JSON.stringify(p.namenSchichten)})`);
      const verbotene = p.namenVerlauf.filter((n) => !p.namenChronik.includes(n));
      o.ok(verbotene.length === 0,
        "aucun nom que la chronique ne nomme pas ne paraît dans le Verlauf de la pièce"
        + ` (intrus : ${JSON.stringify(verbotene)} — la règle ne masque JAMAIS la colonne « Wer » de l'acteur :`
        + " un intrus ici est soit un remplacé mal masqué, soit un Mitarbeiter qui a agi lui-même dans ce domaine)");
      // Le même homme des deux côtés : personne n'est remplacé, rien à couvrir.
      o.mesure("kampagne_marqueur", { anzahl: p.markeAnzahl,
        note: "même homme gemeldet et abgerechnet : aucun nom à couvrir, le marqueur n'est pas exigé" });
      return;
    }

    // ============================================================
    //  ③ MOITIÉ « ESSAI » — gemeldet A, abgerechnet B, hors du cahier
    // ============================================================
    const d = tagIndex(PROBE_TAG);
    const plan = await zumPlan(PROBE_TAG);
    o.mesure("essai_plan", plan);
    o.ok(plan.ok, `le Wochenplan de la semaine du ${PROBE_TAG} est ouvert${plan.ok ? ` (${plan.woche.wie})` : " — " + plan.grund}`);
    if (!plan.ok) return;
    o.ok(!KAMPAGNE_TAGE.includes(PROBE_TAG),
      `le jour d'essai (${PROBE_TAG}) est HORS de la fenêtre du cahier (${KAMPAGNE_TAGE[0]} → ${KAMPAGNE_TAGE[KAMPAGNE_TAGE.length - 1]})`);

    //  LES DEUX HOMMES. Le premier ne sera QUE gemeldet — c'est celui que la
    //  règle doit taire ; le second est l'abgerechnet, le seul qui compte.
    //
    //  Ils ne sont pas fixés d'avance : la porte du plan (`darfEingeplantWerden`)
    //  peut refuser n'importe lequel un jour donné — congé accordé pendant la
    //  campagne, formation, certificat périmé — et un essai bloqué par un
    //  Urlaub ne prouve rien du sujet. La recette prend donc des CANDIDATS,
    //  dans l'ordre, et garde le premier que la porte accepte. Elle écarte
    //  d'abord les noms qui portent un caractère hors ASCII (« Yıldız »,
    //  « Zieliński », « Şahin ») : la police du PDF les rend, mais un banc qui
    //  compare des chaînes ne doit pas se battre avec une normalisation
    //  Unicode pour prouver une règle de paie.
    const alleNamen = Object.values(NAME || {}).filter(Boolean);
    const nurAscii = alleNamen.filter((n) => /^[ -~]+$/.test(n));
    const kandidaten = (nurAscii.length >= 2 ? nurAscii : alleNamen).slice().reverse();
    o.mesure("essai_kandidaten", { alle: alleNamen.length, ascii: nurAscii.length, reihenfolge: kandidaten });
    const gemeldetVorgabe = process.env.JOSAN_V10_DOK_EL_PROBE_GEMELDET || "";
    const abgerechnetVorgabe = process.env.JOSAN_V10_DOK_EL_PROBE_ABGERECHNET || "";
    const gemeldetListe = gemeldetVorgabe ? [gemeldetVorgabe] : kandidaten;
    o.ok(kandidaten.length >= 2,
      `le monde offre au moins deux noms lisibles pour l'essai (lu : ${kandidaten.length})`);
    if (kandidaten.length < 2) return;

    //  Le Kasten d'essai : repris s'il traîne d'un lauf précédent, créé sinon.
    await kastenSchliessen(page).catch(() => false);
    await o.attendre(400);
    const lage = await kartenLesen(page, d);
    o.mesure("essai_karten_vorher", lage);
    const alt = (lage.karten || []).find((c) => norm(c.titel) === norm(PROBE_TITEL));
    let angelegt = null;
    if (alt) {
      o.mesure("essai_kasten_wiederaufgenommen", alt);
      o.ok(await karteOeffnen(page, d, alt.i), `le Kasten d'essai « ${PROBE_TITEL} » d'un lauf précédent est repris`);
    } else {
      angelegt = await kastenAnlegen(page, d);
      o.mesure("essai_kasten_angelegt", angelegt);
      o.ok(angelegt.ok, `un Kasten d'essai s'ouvre le ${PROBE_TAG}${angelegt.ok ? ` (${angelegt.wie})` : " — " + angelegt.grund}`);
      if (!angelegt.ok) return;
    }
    await o.attendre(1600);

    const ab = await tagAbschnitt(page, d);
    o.mesure("essai_abschnitt", ab);
    o.ok(ab.ok, `la section du ${PROBE_TAG} est celle qu'on écrit${ab.ok ? ` (index ${ab.index})` : " — " + ab.grund}`);
    if (!ab.ok) return;

    if (!alt) {
      const name = await feldSetzen(page, "input.k2-name", PROBE_TITEL, { wurzel: "#k2-detail" });
      await warten(600);
      // AUDIT DU 08.10.2026 (lot 2) : l'heure est un GeduldigesFeld, qui
      // n'écrit qu'à la sortie (`onCommit` au blur). Frappe et sortie dans le
      // même appel : le blur jugeait l'état d'avant la frappe, et l'heure
      // n'était jamais posée. Deux appels, une pause.
      const zeitGesetzt = await page.evaluate(({ abschnitt, wert }) => {
        const tg = [...document.querySelectorAll("#k2-detail .k2-day")][abschnitt];
        const el = tg ? tg.querySelector("input.k2-in.t") : null;
        if (!el) return false;
        el.focus();
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, String(wert));
        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.dispatchEvent(new Event("change", { bubbles: true }));
        return true;
      }, { abschnitt: ab.index, wert: PROBE_ZEIT });
      await warten(400);
      const zeit = zeitGesetzt && await page.evaluate(({ abschnitt }) => {
        const tg = [...document.querySelectorAll("#k2-detail .k2-day")][abschnitt];
        const el = tg ? tg.querySelector("input.k2-in.t") : null;
        if (!el) return false;
        if (el.blur) el.blur();
        el.dispatchEvent(new FocusEvent("blur", { bubbles: false }));
        return true;
      }, { abschnitt: ab.index });
      o.mesure("essai_kopf", { name, zeit });
      o.ok(name === true && zeit === true, `le Kasten d'essai porte son nom « ${PROBE_TITEL} » et son heure ${PROBE_ZEIT}`);
      await o.attendre(SCHREIBEN_MS);
    }

    // ---------- la ligne : gemeldet A, abgerechnet B ----------
    await toastsHolen(page);
    const vorher = await kastenLesen(page, ab.index);
    o.mesure("essai_kasten_vorher", vorher);

    //  La ligne d'un lauf précédent, s'il en reste une : on la reprend.
    let zi = (vorher.zeilen || []).findIndex((z) => norm(z.gemeldet) && norm(z.abgerechnet)
      && norm(z.gemeldet) !== norm(z.abgerechnet));
    let gemeldetSoll = zi >= 0 ? (vorher.zeilen[zi] || {}).gemeldet : "";
    let abgerechnetSoll = zi >= 0 ? (vorher.zeilen[zi] || {}).abgerechnet : "";
    const versuche = [];

    if (zi < 0) {
      const neu = await zeileAnlegen(page, ab.index);
      o.mesure("essai_zeile_angelegt", neu);
      o.ok(neu.ok, `une ligne d'équipe s'ajoute au Kasten d'essai${neu.ok ? "" : " — " + neu.grund}`);
      if (!neu.ok) return;
      await o.attendre(900);
      const zwischen = await kastenLesen(page, ab.index);
      zi = (zwischen.zeilen || []).length - 1;
      o.mesure("essai_funktion", await funktionSetzen(page, ab.index, zi, "100 SI"));

      //  ① le GEMELDET : le premier candidat que la porte accepte. Le champ
      //     est un `StabilesFeld` — au blur il rend la cellule à la vérité du
      //     magasin, donc un nom refusé DISPARAÎT. C'est ce silence-là qu'on
      //     lit, plus le toast de refus quand il y en a un.
      for (const nom of gemeldetListe) {
        await toastsHolen(page);
        const g = await namensFeldSetzen(page, ab.index, zi, 0, nom);
        await o.attendre(SCHREIBEN_MS);
        const z = ((await kastenLesen(page, ab.index)).zeilen || [])[zi] || {};
        const toasts = await toastsHolen(page);
        const gehalten = norm(z.gemeldet) === norm(nom);
        versuche.push({ spalte: "gemeldet", nom, gesetzt: g, gehalten,
          toasts: (toasts || []).map((t) => t.text) });
        if (gehalten) { gemeldetSoll = nom; break; }
      }
      o.mesure("essai_gemeldet_versuche", versuche.filter((v) => v.spalte === "gemeldet"));
      o.ok(!!gemeldetSoll,
        `« Gemeldet als » retient un homme (essais : ${JSON.stringify(versuche.map((v) => v.nom + " → " + (v.gehalten ? "tenu" : "refusé")))})`);
      if (!gemeldetSoll) return;

      //  ② l'ABGERECHNET : un AUTRE homme. Son champ est un input NU — React
      //     ne le rend pas à la vérité du magasin si l'état ne change pas :
      //     un refus laisserait le texte tapé dans le DOM. On lit donc le
      //     TOAST de refus autant que la cellule, et le verdict définitif se
      //     prend plus bas, après rechargement.
      const abListe = abgerechnetVorgabe ? [abgerechnetVorgabe]
        : kandidaten.filter((n) => norm(n) !== norm(gemeldetSoll));
      for (const nom of abListe) {
        await toastsHolen(page);
        const b = await namensFeldSetzen(page, ab.index, zi, 1, nom);
        await o.attendre(SCHREIBEN_MS);
        const z = ((await kastenLesen(page, ab.index)).zeilen || [])[zi] || {};
        const toasts = await toastsHolen(page);
        // Le refus se lit aussi SOUS le champ (`k2-abgerechnet-refus`, NamensWahl).
        const refus = (toasts || []).some((t) => /⛔|kann nicht eingeplant|abgeschlossen/i.test(String(t.text || "")))
          || !!(b && b.refus);
        versuche.push({ spalte: "abgerechnet", nom, gesetzt: b, gelesen: z.abgerechnet, refus,
          toasts: (toasts || []).map((t) => t.text) });
        if (!refus && norm(z.abgerechnet) === norm(nom)) { abgerechnetSoll = nom; break; }
      }
      o.mesure("essai_abgerechnet_versuche", versuche.filter((v) => v.spalte === "abgerechnet"));
      o.ok(!!abgerechnetSoll,
        `« ${WORTE.spalteAbgerechnet} » retient un AUTRE homme que le gemeldet`
        + ` (essais : ${JSON.stringify(versuche.filter((v) => v.spalte === "abgerechnet").map((v) => v.nom + (v.refus ? " → refusé" : " → " + v.gelesen)))})`);
      if (!abgerechnetSoll) return;
    }
    o.mesure("essai_personen", { gemeldet: gemeldetSoll, abgerechnet: abgerechnetSoll, wiederaufgenommen: !versuche.length });
    o.ok(norm(gemeldetSoll) !== norm(abgerechnetSoll),
      `les deux hommes de l'essai sont bien DEUX (gemeldet « ${gemeldetSoll} », abgerechnet « ${abgerechnetSoll} »)`);

    // LE VERDICT APRÈS RECHARGEMENT : l'input d'« Abgerechnet als » est nu,
    // le DOM garde ce qu'on y a tapé même quand la porte a dit non. Seule la
    // valeur qui revient du serveur fait foi — et c'est elle que le collecteur
    // du document relira.
    const ruhe = await schreibungenAbwarten(page, 120);
    o.mesure("essai_schreibungen", ruhe);
    await page.reload({ waitUntil: "networkidle2" });
    await o.attendre(3500);
    await toastsHorchen(page);
    const plan2 = await zumPlan(PROBE_TAG);
    o.mesure("essai_plan_nach_reload", plan2);
    if (!plan2.ok) { o.ok(false, `retour au plan après rechargement : ${plan2.grund}`); return; }
    const lage2 = await kartenLesen(page, d);
    const karte2 = (lage2.karten || []).find((c) => norm(c.titel) === norm(PROBE_TITEL));
    if (!karte2) { o.ok(false, `le Kasten d'essai « ${PROBE_TITEL} » n'est plus au plan après rechargement`); return; }
    await karteOeffnen(page, d, karte2.i);
    await o.attendre(1500);
    const ab2 = await tagAbschnitt(page, d);
    const gelesen = ab2.ok ? await kastenLesen(page, ab2.index) : { zeilen: [] };
    o.mesure("essai_kasten_nachher", gelesen);
    const zeile = (gelesen.zeilen || []).find((z) => norm(z.abgerechnet) === norm(abgerechnetSoll)) || {};
    o.ok(norm(zeile.gemeldet) === norm(gemeldetSoll) && norm(zeile.abgerechnet) === norm(abgerechnetSoll),
      "après rechargement, la ligne d'essai revient DU SERVEUR avec DEUX noms différents"
      + ` (lu : gemeldet « ${zeile.gemeldet} », abgerechnet « ${zeile.abgerechnet} »)`);
    await kastenSchliessen(page).catch(() => false);
    await o.attendre(600);

    // ---------- la pièce du 12.10 ----------
    const dok = await dokumentieren(PROBE_TAG, "essai", PROBE_TITEL);
    let p = null;
    if (!dok.ok) {
      o.ok(false, `la documentation du ${PROBE_TAG} n'a pas pu être produite : ${dok.grund}`);
    } else {
      o.mesure("essai_tag", { tag: PROBE_TAG, zeilen: dok.zeilen, vorgaenge: dok.vorgaenge });
      o.ok((dok.zeilen || 0) > 0,
        `l'aperçu du ${PROBE_TAG} porte la ligne d'essai dans l'objet « ${PROBE_TITEL} » (lu : ${dok.zeilen})`);
      p = pieceLesen(dok, "essai");

      o.ok(p.namenSchichten.includes(abgerechnetSoll),
        `le PDF NOMME l'abgerechnet « ${abgerechnetSoll} » dans le tableau (noms lus : ${JSON.stringify(p.namenSchichten)})`);
      o.ok(!p.namenSchichten.includes(gemeldetSoll),
        `le tableau ne porte NULLE PART le gemeldet remplacé « ${gemeldetSoll} »`
        + " — `einsatzZeilen` supprime le champ `gm` de la ligne avant de la projeter (« ce que l'ordre exclut ne"
        + ` voyage pas avec le document ») ; noms lus dans le tableau : ${JSON.stringify(p.namenSchichten)}`);

      //  Le journal : le gemeldet remplacé ne peut y paraître que dans la
      //  colonne « Wer » — celle de l'ACTEUR, que la règle ne masque jamais.
      //  Ici l'acteur est le compte de l'Einsatzleitung, donc il ne devrait
      //  pas y être du tout.
      const imVerlauf = p.namenVerlauf.includes(gemeldetSoll);
      o.mesure("essai_verlauf", { vorgaenge: dok.vorgaenge, namen_im_verlauf: p.namenVerlauf,
        gemeldeter_im_verlauf: imVerlauf });
      if ((dok.vorgaenge || 0) === 0) {
        o.ohneMessung(`le journal du ${PROBE_TAG} est vide (0 ${WORTE.vorgaenge}) : les actes de cette recette portent`
          + " l'heure de l'horloge de test, qui est POSTÉRIEURE au jour documenté. Le masquage du Verlauf n'a donc rien"
          + " eu à couvrir ici — ce qui SE prouve juste au-dessus, et qui est le sujet de l'ordre, c'est que le TABLEAU"
          + " ne nomme que l'abgerechnet.");
      } else {
        o.ok(!imVerlauf,
          `le journal de la pièce ne nomme pas le gemeldet remplacé « ${gemeldetSoll} » hors de la colonne « Wer »`
          + ` (noms lus dans le Verlauf : ${JSON.stringify(p.namenVerlauf)} ; marqueur « ${WORTE.maske} » : ${p.markeAnzahl} fois)`);
      }
      // Audit lot 1, 08.10.2026, tranché par la fenêtre du lauf : Wortlaut
      // 200/201 et décision ⑦ du 12.09 font foi. L'ancienne attente (« la
      // pièce porte le paragraphe Anordnung vom 11.09.2026 ») contredit
      // l'ordre n°201 : la règle n'est plus ÉNONCÉE dans la pièce. Le silence
      // est vérifié dans pieceLesen (mots interdits) ; ce qui reste à dire
      // ici, c'est que le remplacé est COUVERT là où il paraissait.
      o.mesure("essai_marqueur", { anzahl: p.markeAnzahl, mot: WORTE.maske });
      o.ok(!enthaelt(dok.texte, gemeldetSoll),
        `le nom du remplacé « ${gemeldetSoll} » n'apparaît NULLE PART dans la pièce entière`
        + ` (noms du monde trouvés : ${JSON.stringify(p.namenGesamt)}) — buecher/einsatzleitung.js : la ligne ne porte`
        + " pas `gm`, les phrases et l'annexe passent par namenMaskieren (« [Name entfernt] »)");
    }

    // ---------- nettoyage : la ligne, puis le Kasten d'essai ----------
    const plan3 = await zumPlan(PROBE_TAG);
    o.mesure("essai_plan_zum_aufraeumen", plan3);
    if (!plan3.ok) {
      o.ok(false, `le plan n'est pas revenu pour le nettoyage : ${plan3.grund} — le Kasten d'essai « ${PROBE_TITEL} »`
        + ` du ${PROBE_TAG} EST RESTÉ, il faut le retirer à la main`);
      return;
    }
    const lage3 = await kartenLesen(page, d);
    const karte3 = (lage3.karten || []).find((c) => norm(c.titel) === norm(PROBE_TITEL));
    if (!karte3) {
      o.mesure("essai_aufraeumen", { karte_weg: true });
      o.ok(true, `plus aucune carte « ${PROBE_TITEL} » au plan du ${PROBE_TAG}`);
      return;
    }
    await karteOeffnen(page, d, karte3.i);
    await o.attendre(1500);
    const ab3 = await tagAbschnitt(page, d);
    await toastsHolen(page);
    //  Toutes les lignes visibles du jour, la première d'abord : `delP` vide la
    //  cellule puis dépile les lignes ENTIÈREMENT vides de la fin (jamais un
    //  splice au milieu — les Bestätigungen sont clées par position). Une
    //  boucle bornée suffit, et elle ne suppose pas qu'il n'y en avait qu'une.
    const zeileWeg = [];
    if (ab3.ok) {
      for (let n = 0; n < 6; n += 1) {
        const rest = await kastenLesen(page, ab3.index);
        if (!(rest.zeilen || []).length) break;
        zeileWeg.push({ n, vorher: (rest.zeilen || []).length, geste: await zeileLoeschen(page, ab3.index, 0) });
        await o.attendre(SCHREIBEN_MS);
      }
    } else {
      zeileWeg.push({ ok: false, grund: ab3.grund });
    }
    const kastenWeg = await kastenLoeschen(page, PROBE_TITEL);
    await warten(700);
    // La question demande de TAPER « LÖSCHEN » : `frageWortSetzen` le pose,
    // puis `bestaetigenBoite` valide (son bouton est fermé tant que le mot manque).
    const wort = kastenWeg.ok ? await frageWortSetzen(page) : null;
    await warten(400);
    const bestaetigt = kastenWeg.ok && wort && wort.da ? await bestaetigenBoite(page) : false;
    await o.attendre(2500);
    const ruhe3 = await schreibungenAbwarten(page, 120);
    const lage4 = await kartenLesen(page, d);
    const bleibt = (lage4.karten || []).some((c) => norm(c.titel) === norm(PROBE_TITEL));
    o.mesure("essai_aufraeumen", { zeileWeg, kastenWeg, bestaetigt, ruhe: ruhe3,
      karten_danach: (lage4.karten || []).map((c) => c.titel), bleibt,
      toasts: await toastsHolen(page) });
    o.ok(!bleibt,
      `la ligne d'essai et le Kasten d'essai sont retirés : rien ne reste hors de la fenêtre de la campagne`
      + `${bleibt ? ` — « ${PROBE_TITEL} » est ENCORE au plan du ${PROBE_TAG}, à retirer à la main` : ""}`);
  },
};
