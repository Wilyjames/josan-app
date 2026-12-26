// ============================================================
//  Repository Durchführung — le constat de l'Einsatzplaner APRÈS la Schicht
//  (Wortlaut 24.07 : « le einsatzplaner doit pouvoir dire signifier a la fin
//  si le mitarbeiter a fait le schicht ou pas »).
//
//  Magasin : sidecar KV `state:durchfuehrung`, structure jumelle de
//  state:conf2 (Bestätigung) — { `${tag}_${name}`: { ts, schichten: {…} } }.
//  Un sidecar À PART, pas une extension de conf2 : promesse et constat sont
//  deux faits différents, et écrire dans conf2 ferait basculer des couleurs
//  de Bestätigung sur un événement qui n'en est pas une.
//
//  Conséquences d'un « nicht durchgeführt », en une seule action :
//   · le Mitarbeiter est PRÉVENU (ça touche sa paie — il ne doit pas le
//     découvrir sur sa fiche) et peut réagir ;
//   · la note de fiabilité enregistre l'absence (une seule fois — clé de
//     déduplication par Schicht) ;
//   · le calcul du salaire cesse de compter la Schicht (voir wirkungVon()).
//  Aucune de ces trois retombées ne doit faire échouer le constat lui-même.
// ============================================================
import { sGet, sSet, seriellesRepository } from "../../lib/storage.js"; import { istUngelesen } from "../../lib/monatUngelesen1224.js";
import { torWache } from "../../lib/torwache.js";
import { queryClient } from "../../data/queryClient.js";
import { setDurchfuehrung } from "../../lib/woche.js";
import { clean } from "../../lib/format.js";
import { herkunftFelder } from "../../lib/herkunft.js";
import { notificationsRepository } from "../notifications/repository.js";
import { notationRepository } from "../notation/repository.js";
import { abschlussRepository } from "../abschluss/repository.js"; import { monatSicherGelesen, alsGeschlossenUnlesbar, MONAT_UNLESBAR, laufenderMonatOffline } from "../abschluss/monatUnlesbar.js";   // H3 (06.11.2026)
// 05.09.2026 · S63 — le constat négatif touche le TRANSPORT du lendemain :
// la règle du conducteur manquant vit chez la Fahrgemeinschaft et y reste,
// on l'APPELLE (doctrine S-072 : la recopier ici la ferait diverger).
import { fahrerAusgefallen, fahrerZurueck } from "../fahrgemeinschaft/repository.js"; import { fgKaskadeRefusMelden } from "../fahrgemeinschaft/kaskadeRefus.js";   // H3 · tour 3 : le refus de la cascade se dit à l'écran
import { logEreignis } from "../../lib/verlauf.js"; import { glockeFuerMaGesendet } from "../einsatzsteuerung/planSenden.js";   //  hotfix 06.11 c)
import { korrekturPruefen } from "./abschluss.js"; import { absageTor, absagenDerWoche } from "./absageTor1226.js"; import { folgenVerwerfen, folgenVorlegen, folgenWartenAn } from "./folgenWarten1226.js"; import { krankZurueckMelden } from "./krankZurueck.js"; import { monatZuVorab } from "../abschluss/monatZuKlartext.js"; import { durchPlanTor, durchPlanTorMasse } from "./planTor.js"; import { krankTagAn, TAG_ANTWORTEN } from "../../lib/krankTagAntwort1224.js"; import { krankTagMelden } from "./krankTag1224.js";   // DURCH-1 (21.11) : la clé du moment, relue au plan du magasin (durchfuehrung:plan_tor_1121, AUS)
// 03.09 (17 h 30) — LA CLOCHE DU CONSTAT NEGATIF PARLE SIX LANGUES. R10/A8
// avait nomme la dette : le texte etait ASSEMBLE en allemand hors `tt()` — la
// date et la Baustelle tombaient au MILIEU de la phrase, donc aucune de ses
// formes n existait comme litteral et le catalogue ne pouvait rien poser (ce
// commentaire ne recopie pas l ancienne chaine : les bancs A8 lisent le TEXTE
// de ce fichier). Les parties FIXES sont maintenant des clefs ; la date,
// la Baustelle et le motif restent des DONNEES entre elles. La cloche est
// ECRITE une fois et relue longtemps : on traduit A L ECRITURE, comme
// `verwaltung/repository.js` le fait pour ses cloches de documents.
import { tt } from "../../i18n.js"; import { schalterAn } from "../../data/backendFlag.js"; export const ABZUG_NACH_GRUND_SCHALTER = "notation:abzug_nach_grund"; const abzugNachGrundAn = () => { try { return schalterAn(ABZUG_NACH_GRUND_SCHALTER); } catch { return false; } };   // P85 (T41) : QCM K27.4b derrière un Schalter (Standard AUS = −5 pour tout motif, comme hier) ;   // FAUTE-A2-partiels-08 (13.11) : interrupteur du cadenas (fin de fichier)
import { DURCH_KEY, DURCH_QK, dwKey, DURCH_STATUS, grundLabel, ausfallGrundFehler, ausfallNoteDelta,
  // 06.09.2026 · décision 38 — la règle de la Meldung du Sakra vit en logique
  // pure (motif reconduit, clic sans effet, état d'avant sous ses deux formes) :
  // la porte l'APPELLE, elle ne la recopie pas (doctrine S-072).
  sakraGrund, anwesenVorher, praesenzAktion, praesenzWortlaut } from "./logic.js";

/** Best-effort : une cloche muette ne doit jamais annuler le constat. */
async function melde(n) {
  try { imHintergrund(() => dfUnterwegsMerken(n && n.id, notificationsRepository.sende(n)), "[durchfuehrung] notification"); }   // NUIT 21.11 · n°64, règle du train n°1 : la cloche part en tâche de fond (file ordonnée, voir imHintergrund) — une cloche muette figeait le constat ET la file du magasin
  catch (e) { console.warn("[durchfuehrung] notification", e); }
}

// 02.09.2026, agents · « La cloche du constat négatif survit à son retrait »
// (étalon n°184). §11.1 : l'émetteur RETIRE sa cloche quand le fait est réglé.
// L'id est déterministe, donc l'émetteur sait toujours laquelle est la sienne —
// il n'a aucune excuse pour la laisser affirmer « Sie wird nicht vergütet » sur
// une Schicht que l'Einsatzplanung a rétablie. Best-effort comme `melde` :
// retirer une cloche ne fait pas échouer le constat.
const glockenId = (tag, schichtKey) => `durchfuehrung:${tag}:${schichtKey}`;
async function ziehGlockeZurueck(tag, schichtKey) {
  try { imHintergrund(() => dfNachUnterwegs(glockenId(tag, schichtKey), () => notificationsRepository.zurueckziehen(glockenId(tag, schichtKey))), "[durchfuehrung] Glocke zurückziehen"); }   // n°64 : le retrait aussi, à sa place dans la file
  catch (e) { console.warn("[durchfuehrung] Glocke zurückziehen", e); }
}

/** S63 · la cloche du constat POSITIF — même règle, même forme, autre id :
 *  les deux ne doivent jamais se remplacer l'une l'autre dans la boîte. */
const okGlockenId = (tag, schichtKey) => `durchfuehrung-ok:${tag}:${schichtKey}`;
async function ziehOkGlockeZurueck(tag, schichtKey) {
  try { imHintergrund(() => dfNachUnterwegs(okGlockenId(tag, schichtKey), () => notificationsRepository.zurueckziehen(okGlockenId(tag, schichtKey))), "[durchfuehrung] Glocke (ok) zurückziehen"); }   // n°64 : idem
  catch (e) { console.warn("[durchfuehrung] Glocke (ok) zurückziehen", e); }
} /* NUIT 21.11 (n°64) — LA FILE DES CLOCHES DU MODULE (modèle : fahrgemeinschaft/repository.js, n°85) : elles partent EN TÂCHE DE FOND, l'une après l'autre dans l'ordre où les gestes les ont demandées (comme avant, quand chaque geste les attendait), sans qu'aucun geste ne les attende. Une cloche MUETTE ne retient la suivante que DF_GLOCKE_FRIST_MS ; un refus est avalé (console.warn), comme avant. `_dfGlockenRuhe` : pour les bancs, rend la main quand la file est vide. */ import { glockenUnterwegs } from "../../lib/glockeUnterwegs.js"; const { unterwegsMerken: dfUnterwegsMerken, nachUnterwegs: dfNachUnterwegs } = glockenUnterwegs("[durchfuehrung]"); /* suite n°15 (DF n°64) : sous glocke:retrait_attend_envoi_1121 (AUS), le retrait d'une cloche attend l'envoi encore en route du même id — src/lib/glockeUnterwegs.js */ export const DF_GLOCKE_FRIST_MS = 4000; let glockenReihe = Promise.resolve(); function imHintergrund(fn, wo) { const lauf = () => { let uhr = null; return Promise.race([Promise.resolve().then(fn), new Promise((r) => { uhr = setTimeout(r, DF_GLOCKE_FRIST_MS); })]).catch((e) => console.warn(wo, e)).finally(() => { if (uhr) clearTimeout(uhr); }); }; glockenReihe = glockenReihe.then(lauf, lauf); } export async function _dfGlockenRuhe() { let p; do { p = glockenReihe; await p; } while (p !== glockenReihe); }

// ------------------------------------------------------------
//  05.09.2026 · S63 — « l'équipage FG-4103-0915 tombe à kein Fahrer ».
//
//  CE QUI MANQUAIT, et c'est une PORTE, pas un calcul : la Fahrgemeinschaft
//  sait déjà nommer un conducteur qui n'est plus là — `fahrerFehlt`, sa date,
//  son motif, une ligne de Verlauf par trajet, UNE cloche déterministe pour
//  le profil `fahrgemeinschaft` (le seul qui puisse remettre un conducteur).
//  Mais un SEUL fait l'appelait : la suppression du Mitarbeiter de la maison
//  (`mitarbeiterEntfernt`). Or l'homme de S63 n'est pas supprimé — il n'est
//  simplement PAS VENU. Les deux faits ont la même conséquence sur le
//  transport de ses passagers, et une seule des deux portes existait : le
//  lendemain matin, deux hommes attendaient un conducteur constaté absent la
//  veille, et rien à l'écran ne le disait.
//
//  DOCTRINE INCHANGÉE (n°168 / n°430) : on n'efface pas un fait, on le NOMME.
//  Le trajet reste, les passagers restent, le conducteur manque et SE DIT.
//  Et parce qu'un constat se retire (SCÉNARIO 1B), la porte a son inverse :
//  rendre le constat rend le conducteur.
//
//  Best-effort comme `melde` : un transport muet ne fait pas échouer le
//  constat lui-même — c'est la loi de ce fichier depuis sa première ligne.
// ------------------------------------------------------------
async function fahrerAusfall(maId, schichtDatum, { grund, akteur } = {}) {
  const tag = tagIso(schichtDatum);
  if (!maId || !tag) return;
  try { await fahrerAusgefallen(maId, tag, { grund, akteur, hintergrund: true }); }   // H3 · tour 2 : écrivain de fond (conséquence d'un constat), « inconnu » vaut « fermé »
  catch (e) { console.warn("[durchfuehrung] Fahrgemeinschaft", e); fgKaskadeRefusMelden(e, "ausfall"); }
}
async function fahrerWiederDa(maId, schichtDatum, { akteur } = {}) {
  const tag = tagIso(schichtDatum);
  if (!maId || !tag) return;
  try { await fahrerZurueck(maId, tag, { akteur, hintergrund: true }); }   // H3 · tour 2 : idem
  catch (e) { console.warn("[durchfuehrung] Fahrgemeinschaft (zurück)", e); fgKaskadeRefusMelden(e, "zurueck"); }
}

/** SCÉNARIO 1B, en un seul geste : la pénalité de fiabilité posée par un
 *  constat négatif part avec lui. Les DEUX portes du magasin l'appellent —
 *  une règle écrite dans une seule fuit par l'autre (doctrine S-072). */
async function nimmNoteZurueck(maId, tag, schichtKey) {
  if (!maId) return;
  try {
    await notationRepository.bewertungZuruecknehmen({
      mitarbeiterId: maId, quelle: "manuell", refId: `${tag}:${schichtKey}`,
    });
  } catch (e) { console.warn("[durchfuehrung] Bewertung zurücknehmen", e); }
}

/** Le jour ISO d'une ligne de travail. `arbeitsliste` pose un objet Date
 *  (logic.js:163), un appelant direct pose une chaîne « 2026-08-03 » : les
 *  deux formes arrivent ici, et §5.2 se juge sur le MOIS. Sans normalisation,
 *  `String(new Date(…))` rend « Mon Aug 03 2026 » et la garde du mois clos ne
 *  reconnaît plus rien (02.09.2026, agents — vu en réparant le geste de masse). */
const tagIso = (d) => (d instanceof Date
  ? (isNaN(d) ? "" : `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`)
  : String(d || "").slice(0, 10));

/** Le constat change la PAIE : woche.js doit le connaître IMMÉDIATEMENT.
 *  Sans cela, l'effet n'arriverait qu'au prochain rafraîchissement (et pas du
 *  tout en démo, où le temps réel est coupé) — l'écran afficherait « nicht
 *  durchgeführt » pendant que le salaire continuerait de compter la Schicht. */
const anwenden = (state) => {
  try { setDurchfuehrung(state); } catch { /* hors app */ }
};

const invalidate = () => {
  try {
    queryClient.invalidateQueries({ queryKey: DURCH_QK });
    queryClient.invalidateQueries({ queryKey: ["notation"] });
  } catch { /* hors React */ }
};

/** §5.2 — le mois de cette Schicht est-il clôturé, et si oui, la correction
 *  est-elle recevable ? Rend `null` quand la question ne se pose pas : mois
 *  ouvert, ou date inconnue (on ne bloque pas sur ce qu'on ne sait pas —
 *  l'absence de donnée n'est pas une preuve de faute). */
export async function korrekturKontext({ schichtDatum, rolle, notiz, grundId, objekt } = {}) {   // P055-F3 : `objekt` passe à korrekturPruefen
  // 16.10.2026 · BUGS-947 S120-1 — LE MEME LECTEUR DE JOUR QUE SES VOISINS.
  // Cette porte coupait aux dix premiers caractères, alors que `tagIso`, dix
  // lignes plus haut dans CE fichier, existe justement pour les deux formes
  // qui arrivent ici : une chaîne « 2026-08-03 » et un objet Date. Sur une
  // Date, `String(d).slice(0,10)` rend « Mon Aug 0 » : le mois ne se lit plus,
  // la fonction rend `null`, et la garde du mois clos est SAUTEE — un fait
  // d'un mois payé se corrigerait sans motif, sans contrôle de profil et sans
  // ligne de Verlauf. Les appelants d'aujourd'hui passent tous une chaîne ISO
  // (le board, et `PraesenzKontrolle` via `isoDay`), donc le trou n'est pas
  // ouvert ; il n'attendait qu'un appelant de plus.
  const tag = tagIso(schichtDatum);
  const monat = tag.slice(0, 7);
  if (!/^\d{4}-\d{2}$/.test(monat)) return null;
  let geschlossen, unlesbar = false, gelesen = false;
  try { geschlossen = await abschlussRepository.istGeschlossen(monat); gelesen = true; if (geschlossen) unlesbar = istUngelesen(monat); }
  catch { unlesbar = true; } // H3 · 06.11.2026, décision (b) du coordinateur : un magasin illisible n'est plus un mois ouvert — la règle du mois CLOS s'applique, et le refus le dit (abschluss/monatUnlesbar.js)
  if (!geschlossen && !unlesbar) unlesbar = !monatSicherGelesen() && !laufenderMonatOffline(monat, { gelesen }); if (!geschlossen && !unlesbar) return null;   // ba04-9 : mois en cours, appareil hors ligne → le constat part en file
  // dernier jour du mois clos — la borne que lit korrekturPruefen
  const bis = new Date(Date.UTC(+monat.slice(0, 4), +monat.slice(5, 7), 0))
    .toISOString().slice(0, 10);
  return alsGeschlossenUnlesbar(unlesbar, korrekturPruefen({
    rolle: clean(rolle).toLowerCase(),
    grund: clean(notiz) || grundLabel(grundId) || "",
    schichtDatum: tag, monatsabschlussBis: bis, ...(objekt ? { objekt } : {}),
    betrifftGeld: true, // un constat de Durchführung commande toujours la paie
  }), monat);
}

const _durchfuehrungRepositoryRoh = {
  async list() { return sGet(DURCH_KEY, {}); },

  // ------------------------------------------------------------
  //  06.09.2026 · DÉCISION 38 (S05) — LA PORTE QUE LE TÉLÉPHONE APPELLE.
  //
  //  « Chaque Meldung laisse une ligne de Verlauf (qui, quand, qui est
  //  absent) ; le motif reste à l'Einsatzleitung. » Le pointage du Sakra
  //  (« ⭐ Team melden (Sakra) », l'écran du Mitarbeiter) écrivait
  //  `state:anwesen` et RIEN d'autre : un fait qui commande la paie, sans
  //  nom, sans heure, sans auteur au journal. Personne ne pouvait dire, une
  //  semaine plus tard, qui avait déclaré Piotr absent le vendredi à 05:55.
  //
  //  CETTE PORTE NE JUGE PAS, elle NOMME. Aucun motif n'est exigé — c'est la
  //  moitié de la décision : le Sakra constate, l'Einsatzleitung qualifie
  //  (`praesenzGrundFehler`, l'autre porte, garde son Pflicht intact). Et la
  //  qualification déjà écrite ne bouge pas : `sakraGrund` la reconduit tant
  //  que l'homme reste absent.
  //
  //  Elle n'écrit pas `state:anwesen` : ce magasin-là est le miroir de
  //  l'écran (App.jsx `setAnwesen`), et deux plumes sur la même case se
  //  contrediraient au premier retard réseau. Elle écrit LE JOURNAL, qui est
  //  ce qui manquait. Best-effort comme `melde` : un journal muet ne doit pas
  //  faire perdre le constat lui-même — c'est la loi de ce fichier.
  // ------------------------------------------------------------
  async sakraMeldung({ weekTag, bi, d, pi, schichtDatum, baustelle,
    name, melder, status, vorher } = {}) {
    const st = clean(status);
    if (!clean(name) || !st) return null;
    const alt = anwesenVorher(vorher);
    const grund = sakraGrund(st, vorher);
    // Un clic qui ne change rien n'est pas un acte : on n'archive pas un
    // doigt qui se repose sur le même bouton (même règle que l'écran de la
    // Präsenz-Kontrolle, et la même autorité pour la trancher).
    if (!praesenzAktion({ vorherStatus: alt.status, vorherGrund: alt.grund,
      status: st, grund })) return null;
    try {
      await logEreignis({ domaene: "durchfuehrung", aktion: "praesenz_sakra_gemeldet",
        akteur: clean(melder) || null,
        vorher: praesenzWortlaut(alt.status, alt.grund),
        nachher: praesenzWortlaut(st, grund),
        grund,
        ref: { tag: weekTag || null, bi: bi ?? null, d: d ?? null, pi: pi ?? null,
          schichtDatum: tagIso(schichtDatum) || null,
          baustelle: baustelle || null, name: clean(name) },
        details: { was: "anwesenheit", status: st, von: "sakra" },
      });
    } catch (e) { console.warn("[durchfuehrung] Verlauf (Sakra)", e); return null; }
    return { st, grund, name: clean(name), melder: clean(melder) || null };
  },

  /** Constat pour UNE Schicht d'UN Mitarbeiter. `status` vaut 'durchgefuehrt',
   *  'nicht_durchgefuehrt' ou 'offen' (= retirer le constat).
   *
   *  §5.2 — TOUCHER UN MOIS CLÔTURÉ N'EST PLUS UNE CORRECTION ORDINAIRE.
   *  Ce constat commande la paie. Tant que le mois est ouvert, rien ne
   *  change : on constate, point. Une fois le mois fermé et payé, le
   *  retourner sans profil ni motif faisait diverger en silence le salaire
   *  versé et ce que l'app montre — c'est exactement ce que la clôture
   *  devait empêcher. Profil autorisé, motif, et la correction entre au
   *  Verlauf sous son nom : « späte Korrektur » ou « Nachtrag nötig ». */
  async setzen({ tag, name, maId, schichtKey, status, grundId, notiz, akteur, rolle,
    baustelle, datumLabel, schichtDatum, gesehen, planRef, tagAntwort = null, tagOhneGlocke = false, trotzAbsage = false }) {   // P051-F4 : `gesehen` = le statut que l’écran affichait (facultatif)
    if (!tag || !name || !schichtKey) throw new Error("Schicht unvollständig");
    if (!DURCH_STATUS.includes(status)) throw new Error("Unbekannter Status");
    // S-072 : le motif se vérifie au point de passage unique, pas seulement à
    // l'écran — sinon la règle fuit par le premier autre appelant venu.
    const grundFehler = ausfallGrundFehler(status, grundId);
    if (grundFehler) throw new Error(grundFehler);
    // 02.09.2026, agents · « Le motif est validé NETTOYÉ et rangé BRUT — il perd
    // son nom en route ». Deux autorités sur la même donnée : la garde jugeait
    // `clean(grundId)` (logic.js:78) et le magasin écrivait la valeur brute, que
    // `grundLabel` compare ensuite à l'octet. « ␣krank␣ » passait donc la porte
    // et se rangeait illisible : Verlauf sans motif, cloche sans « Grund: … ».
    // UNE seule forme jugée, rangée et relue — celle que la garde a validée.
    const grund = clean(grundId); schichtKey = await durchPlanTor({ tag, name, schichtKey, planRef });   // DURCH-1 (21.11) : sous EIN, le constat s'écrit sous la clé DU MOMENT — introuvable ou ambiguë : refus, rien d'écrit (planTor.js)

    const S = await sGet(DURCH_KEY, {});
    const k = dwKey(tag, name);
    const alt = S[k] || { schichten: {} };
    const schichten = { ...(alt.schichten || {}) };
    const ts = new Date().toISOString();

    // 02.09.2026, agents · le magasin garde le MITARBEITER que le constat
    // désigne. Sans lui, la seconde porte (`alleDurchgefuehrt`, qui ne reçoit
    // que des lignes d'écran) ne saurait pas de QUI reprendre la pénalité
    // qu'un constat négatif a posée : elle laissait le −5 en place.
    const vorherEintrag = (alt.schichten && alt.schichten[schichtKey]) || null; { const jetztSt = (vorherEintrag && vorherEintrag.st) || "offen"; if (gesehen != null && String(gesehen) !== jetztSt && jetztSt !== status) throw new Error(`Inzwischen festgestellt: ${jetztSt === "durchgefuehrt" ? "durchgeführt" : jetztSt === "nicht_durchgefuehrt" ? "nicht durchgeführt" : jetztSt} — bitte neu laden und erneut entscheiden.`); }   // P051-F4 : deux onglets, le constat de l’autre ne s’écrase pas à l’aveugle
    const maIdEintrag = maId || (vorherEintrag && vorherEintrag.maId) || null;

    // 18.10.2026 · train 4, colonne PRÜFSTAND — LE REJEU NE RÉÉCRIT PLUS LE
    // MAGASIN. Q20 avait tu le journal du no-op et le commentaire d'alors
    // affirmait « le magasin était déjà idempotent » ; MESURÉ au banc : faux.
    // Le même constat rejoué réécrivait l'entrée avec un `ts` neuf — le
    // Verlauf disait la première main, le magasin la seconde, deux récits du
    // même fait (le défaut fermé sur dateien.statusSetzen le 23.09, resté
    // ouvert ici) — et la course du LAUF 4 accusait AUDIT et NOTIFICATION
    // d'une écriture sans trace qui n'aurait pas dû exister.
    //
    // ET LE VERROU DU MOIS PARLE AVANT CETTE RECONNAISSANCE (18.10, suite
    // complète) : la première version du n°465 rendait le no-op AVANT la
    // règle de correction, et l'oracle de la famille des verrous
    // (vt2609-welt, « aucune ligne acceptée sans rien écrire ») a compté une
    // porte d'argent qui ACCEPTE dans un mois clos sans écrire — la base de
    // la décision de phase F changée par une clause à moi. La famille entière
    // appartient à Proprietaire : dans un mois clos, la porte refuse ou passe par
    // la porte de service motivée, même pour une répétition ; le no-op ne
    // vaut que là où écrire serait permis.
    const korrektur = await korrekturKontext({ schichtDatum, rolle, notiz, grundId: grund });
    { const mzv = korrektur && !korrektur.monatUnlesbar ? monatZuVorab(tagIso(schichtDatum)) : ""; if (mzv) throw new Error(mzv); }   /* T44 (c) w4il : sous ui:monat_zu_klartext_1119 (AUS) et la garde serveur AN, le refus du serveur, mot pour mot, AVANT tout motif */ if (korrektur && !korrektur.erlaubt) throw new Error(korrektur.fehler.join(" · "));

    const vorherSt = (vorherEintrag && vorherEintrag.st) || "offen"; const antwort = krankTagAn() && status === "durchgefuehrt" && TAG_ANTWORTEN.includes(tagAntwort) ? tagAntwort : "", alteAntwort = (vorherEintrag && vorherEintrag.st === "durchgefuehrt" && vorherEintrag.tagAntwort) || "";   // A6 1224 : Krank et Schicht le même jour (lib/krankTagAntwort1224.js)
    const unveraendert = vorherSt === status && (status === "offen"
      || ((vorherEintrag.grundId || "") === (status === "nicht_durchgefuehrt" ? grund : "")
        && (vorherEintrag.notiz || "") === (clean(notiz) || "") && (!antwort || vorherEintrag.tagAntwort === antwort)));
    if (unveraendert) return vorherEintrag ? { ...vorherEintrag, unveraendert: true } : null; if (status === "durchgefuehrt" && vorherSt !== status && !trotzAbsage) await absageTor({ tag, name, schichtKey }); /* JUMEAU-2 26.12 : absageTor1226.js */ if (cadenasAn() && await cadenasZu(tag, schichtKey)) throw new Error(CADENAS_FEHLER);   // FAUTE-A2-partiels-08 (13.11) : sous EIN, rien ne change sous une Kontrolle close (fin de fichier)

    if (status === "offen") {
      delete schichten[schichtKey]; // retour à « rien constaté »
    } else if (status === "durchgefuehrt") {
      schichten[schichtKey] = {
        st: status, ts, akteur: akteur || "Einsatzplanung",
        grundId: "", notiz: clean(notiz) || "", maId: maIdEintrag, ...(antwort || alteAntwort ? { tagAntwort: antwort || alteAntwort } : {}),
        ...herkunftFelder(akteur, ts),
      };
    } else {
      schichten[schichtKey] = {
        st: status, ts, akteur: akteur || "Einsatzplanung",
        grundId: status === "nicht_durchgefuehrt" ? grund : "",
        notiz: clean(notiz) || "", maId: maIdEintrag,
        ...herkunftFelder(akteur, ts), // Wortlaut : nom + date, comme partout
      };
    }
    const neuState = { ...S, [k]: { ...alt, ts, schichten } };
    await sSet(DURCH_KEY, neuState);
    anwenden(neuState); const folgen = folgenLegen({ tag, name, schichtKey, ts, status, grund, maId, maIdEintrag, schichtDatum, akteur, baustelle, notiz });   // Z3 26.12 (netz:nicht_warten_1226, sinon null) : fin du fichier

    // §5.2 : « nouvelle entrée Verlauf, correction tardive ou Nachtrag
    // IDENTIFIÉE ». Une correction sur un mois clos ne se noie pas dans les
    // constats ordinaires — elle porte son nom et ce qu'elle fait bouger.
    //
    // Test final 11.08 · DÉFAUT n°62 — CE JOURNAL ÉTAIT SOUS CONDITION.
    // L'appel vivait sous `if (korrektur)`. Or `korrekturKontext` renvoie
    // `null` dès que le mois n'est PAS clos : le cas ordinaire — celui de tous
    // les jours — n'entrait donc jamais au Verlauf. Mesuré en production :
    // constater « nicht durchgeführt » sur une Schicht a retiré 142,07 € d'une
    // paie, motif obligatoire saisi, et le Verlauf n'a pas bougé d'une ligne —
    // alors qu'il promet « jede Entscheidung der App steht hier ».
    //
    // Le constat de Durchführung COMMANDE LA PAIE (`betrifftGeld: true`, dix
    // lignes plus haut). Il se journalise TOUJOURS. La distinction reste : le
    // cas clos garde son nom `korrektur_<art>`, l'ordinaire prend le sien.
    // 02.09.2026, agents · Q20 — « on ne journalise pas un no-op » (tranché
    // par Proprietaire). 18.10.2026 : le no-op se reconnaît désormais EN HAUT de la
    // porte, avant l'écriture et avant le verrou (n°465) — arrivé ici, le
    // geste a toujours changé quelque chose, et sa ligne part toujours.
    {
      try {
        await logEreignis({ domaene: "durchfuehrung",
          aktion: korrektur ? "korrektur_" + korrektur.art : "durchfuehrung_" + status,
          akteur: akteur || "Einsatzplanung",
          vorher: vorherSt, nachher: status,
          grund: clean(notiz) || grundLabel(grund) || null,
          ref: { tag, name, schichtKey, schichtDatum },
          details: korrektur
            ? { art: korrektur.art, wort: korrektur.wort, ...(korrektur.monatUnlesbar ? { monatUnlesbar: true, stand: MONAT_UNLESBAR } : {}),
              wirktAuf: korrektur.wirktAuf, hinweis: korrektur.hinweis }
            : { baustelle: baustelle || null, datum: datumLabel || null, ...(antwort ? { tagAntwort: antwort } : {}), ...(trotzAbsage && status === "durchgefuehrt" ? { trotzAbsage: true } : {}) },
        });
      } catch (e) { console.warn("[durchfuehrung] Verlauf", e); } if (!tagOhneGlocke && antwort !== alteAntwort && (antwort || status !== "durchgefuehrt")) await krankTagMelden({ antwort, tag, schichtKey, name, schichtDatum, akteur });
    }
    let krankZurueck = null; if (status === "offen" && vorherSt === "nicht_durchgefuehrt" && ((vorherEintrag && vorherEintrag.grundId) || "") === "krank") { try { const { krankDfZuruecknehmenAn } = await import("../abwesenheit/krankDfSchalter.js"); if (krankDfZuruecknehmenAn()) { const { krankAusDurchfuehrungZuruecknehmen } = await import("../abwesenheit/ausDurchfuehrung.js"); const zr = await krankAusDurchfuehrungZuruecknehmen({ name, maId: maIdEintrag, tag: schichtDatum, akteur }); krankZurueck = { zurueckgenommen: !!(zr && zr.ok && !zr.unveraendert), ...(zr && !zr.ok ? { grund: zr.fehler || (zr.fehlt ? "keine offene Krankmeldung" : zr.entschieden ? "schon entschieden" : zr.monatZu ? "Monat geschlossen" : "abgelehnt") } : {}) }; if (zr && !zr.ok) { await melde({ an: "dispo:verwaltung", typ: "krank_aus_durchfuehrung", prioritaet: "wichtig", id: `krank-df-zurueck:${clean(name)}:${schichtDatum}`, titel: "Durchführung korrigiert — Krankmeldung prüfen", text: `${clean(name)}: ${schichtDatum} — der Befund „Krank gemeldet“ wurde zurückgenommen; die Krankmeldung konnte nicht automatisch storniert werden (${krankZurueck.grund}).`, ziel: { view: "antr" } }); } } } catch (e) { console.warn("[durchfuehrung] Krankmeldung zurück", e); krankZurueck = { zurueckgenommen: false, grund: String((e && e.message) || e) }; } }   /* ba04-8 (P03c) sous read_from["abwesenheit:krank_df_zuruecknehmen"] (AUS = aujourd'hui) : le retour à « offen » d'un constat « nicht durchgeführt — krank » retire sa Krankmeldung krank-df ; porte refusée → cloche Verwaltung. Posé en tête de la ligne : fichier zeilenneutral (LAUF-4) */ await krankZurueckMelden({ vorherEintrag, status, grund, name, schichtDatum, baustelle, akteur }).catch(() => {}); let krankmeldung = null; const folgenEnde = folgen ? folgen.los() : null; if (!folgen && status === "nicht_durchgefuehrt" && grund === "krank") {   /* m1/ba-04 (revue H3) : un « Krank gemeldet » repris le dit à la Verwaltung */ try { const { krankAusDurchfuehrung } = await import("../abwesenheit/ausDurchfuehrung.js"); const kr = await krankAusDurchfuehrung({ name, maId: maIdEintrag, tag: schichtDatum, akteur, baustelle }); krankmeldung = kr && typeof kr === "object" ? { angelegt: !!kr.angelegt, ...(kr.grund ? { grund: kr.grund } : {}), ...(kr.benachrichtigt === false ? { benachrichtigt: false } : {}) } : { angelegt: !!kr }; } catch (e) { console.warn("[durchfuehrung] Krankmeldung", e); krankmeldung = { angelegt: false, grund: String((e && e.message) || e) }; } }   /* P051-F3 : le résultat de la Krankmeldung voyage avec la pièce rendue */   // 27.10.2026 (R3.2, F9) : le constat « Krank gemeldet » ouvre une Krankmeldung « zu klären »
    if (status === "nicht_durchgefuehrt") {
      const wo = baustelle ? ` · ${baustelle}` : "";
      const wann = datumLabel ? ` (${datumLabel})` : "";
      const warum = [grundLabel(grund), clean(notiz)].filter(Boolean).join(" — ");
      // ------------------------------------------------------------
      //  05.09.2026 · S63 « Die Glocke des negativen Befunds, in der Sprache
      //  des Lesers » — DEUX DÉFAUTS SUR LA MÊME CLOCHE, deux cellules du
      //  tableau d'impact du scénario.
      //
      //  ① LE RANG. La cloche était `wichtig`. S63 exige `kritisch`, « action
      //  `bestaetigen` exigée », et nomme le contraire dans ses signatures
      //  d'échec (« elle est `info` au lieu de `kritisch` »). Le rang n'est
      //  pas un habit : `aktionenFuer` (notifications/logic.js) pose l'accusé
      //  de lecture OBLIGATOIRE — « §5 : une notif kritisch non accusée porte
      //  TOUJOURS un accusé » — et `zaehleUngelesen` la garde au badge tant
      //  qu'elle n'est pas accusée. En `wichtig`, l'homme à qui l'on retire
      //  une journée de paie pouvait la faire disparaître d'un simple clic de
      //  lecture, sans que personne sache s'il l'avait vue. C'est la cloche
      //  la plus lourde que la maison envoie à un salarié : elle prend le
      //  rang de ce qu'elle dit.
      //
      //  ② LA LANGUE. Le texte plat est ASSEMBLÉ ici — la date et la
      //  Baustelle tombent au MILIEU de la phrase — donc `tt(n.text)` chez le
      //  lecteur ne peut rien en faire : Ionuț (`ro`) lisait la langue de
      //  Nina (`de`). La maison a déjà tranché ce cas exact, n°163 /
      //  `textAusTeilen` : « les morceaux dans l'ordre, avec le drapeau qui
      //  dit lesquels se traduisent chez le LECTEUR ». `text` (plat) NE BOUGE
      //  PAS d'un octet — il reste la retombée de tout ce qui ne connaît pas
      //  `textTeile` (push, exports, bancs n°183 et finition-i18n ② ③). Ce
      //  qui est neuf, c'est `textTeile`, et lui seul.
      // ------------------------------------------------------------
      if (maId) await melde({
        an: "ma:" + maId, typ: "schicht_nicht_durchgefuehrt", prioritaet: "kritisch",
        // id déterministe : re-constater le MÊME fait remplace la cloche au
        // lieu d'en empiler une nouvelle à chaque correction.
        id: glockenId(tag, schichtKey),
        titel: tt("Schicht als NICHT durchgeführt erfasst"),
        text: `${tt("Deine Schicht")}${wann}${wo} ${tt("wurde von der Einsatzplanung als nicht durchgeführt erfasst.")}`
          // 03.09.2026 — K-1730, la dette est PAYÉE avec une clef qui ne
          // collisionne pas. « Grund » seul est DÉJÀ pris au catalogue par un
          // autre sens (« Grund » → « Base », i18n.js) : le poser ici dirait
          // « Base : Krank gemeldet », un contresens mesuré. La clef porte
          // donc les DEUX-POINTS — « Grund: » — ce qui la distingue de
          // l'autre entrée et, tant que le catalogue ne l'a pas reçue, rend
          // par repli d'identité EXACTEMENT la chaîne d'hier : le rendu
          // allemand figé par les deux bancs hors propriété (n234, n183) ne
          // bouge pas d'un octet. Les cinq traductions partent dans
          // `i18n_manquant` (le catalogue est posé par la session).
          + (warum ? ` ${tt("Grund:")} ${warum}.` : "")
          + ` ${tt("Sie wird nicht vergütet")} — ${tt("melde dich bitte, wenn das nicht stimmt.")}`,
        // Les MÊMES morceaux, non collés : `{ t }` se traduit chez le lecteur,
        // `{ v }` se recopie tel quel (date, chantier, note libre). Le motif
        // catalogué (`grundLabel`) est une CLEF — « Krank gemeldet » se dit en
        // six langues ; la note écrite à la main reste la donnée de son auteur.
        textTeile: [
          { t: "Deine Schicht" },
          ...(datumLabel ? [{ v: `(${datumLabel})` }] : []),
          ...(baustelle ? [{ v: `· ${baustelle}` }] : []),
          { t: "wurde von der Einsatzplanung als nicht durchgeführt erfasst." },
          ...(grundLabel(grund) ? [{ t: "Grund:" }, { t: grundLabel(grund) }] : []),
          ...(clean(notiz) ? [{ v: (grundLabel(grund) ? "— " : "") + clean(notiz) }] : []),
          { t: "Sie wird nicht vergütet" }, { v: "—" },
          { t: "melde dich bitte, wenn das nicht stimmt." },
        ],
        // AUDIT 06.08 (JOSAN-P1-015) — c'était `{ tab: "unbest" }`. « unbest »
        // est un identifiant de vue DISPOSITION ; l'app Mitarbeiter n'a que
        // plan · stunden · chat · antr · material · profil. Le bouton
        // « Öffnen » de la cloche menait donc à un ÉCRAN BLANC, sans onglet
        // actif. Seule cible fautive sur 56 dans le dépôt.
        // La notification parle de SA Schicht : on l'envoie sur son plan.
        ziel: { tab: "plan" },
      });
      // Note de fiabilité : une seule fois par Schicht (refId = la clé).
      if (folgenEnde) { const f = await folgenEnde; if (f && f.krankmeldung) krankmeldung = f.krankmeldung; if (maId && !noteDelta(grund)) await nimmNoteZurueck(maId, tag, schichtKey); } else if (maId) { const delta = abzugNachGrundAn() ? ausfallNoteDelta(grund) : -5;   // P85 · QCM K27.4b : sous Schalter EIN, « krank » et « storniert » ne coûtent rien et retirent le point déjà posé (nimmNoteZurueck) ; AUS = −5 comme hier
        if (!delta) await nimmNoteZurueck(maId, tag, schichtKey); else try {
          await notationRepository.bewertungEinmalig({
            mitarbeiterId: maId, quelle: "manuell", delta,
            refTabelle: "durchfuehrung", refId: `${tag}:${schichtKey}`,
            notiz: `Schicht nicht durchgeführt${wo}${warum ? " — " + warum : ""}`,
            erstelltVon: akteur || "Einsatzplanung",
          });
        } catch (e) { console.warn("[durchfuehrung] Bewertung", e); }
      }
      // S63 · L'ÉQUIPAGE PERD SON CONDUCTEUR AVEC LUI (voir le bloc
      // `fahrerAusfall` ci-dessous) — ses passagers, eux, restent.
      if (!folgen) await fahrerAusfall(maId, schichtDatum, {
        grund: grundLabel(grund) || "Schicht nicht durchgeführt", akteur });
    }
    // ------------------------------------------------------------
    //  05.09.2026 · S63 — LA CLOCHE DE CELLE QUI ÉTAIT LÀ N'EXISTAIT PAS.
    //
    //  Le tableau d'impact de S63 attend TROIS cloches : `kritisch` chez
    //  Ionuț (constat négatif), `wichtig` chez Tobias (conducteur manquant),
    //  et `info` chez Ayşe — « Vardiya kaydedildi », priorité `info`, **sans**
    //  action à confirmer. La troisième n'était émise par personne : seul le
    //  constat NÉGATIF sonnait. Un homme n'apprenait donc que ce qu'on lui
    //  reproche, jamais ce qu'on lui reconnaît — alors que ce constat-là est
    //  exactement celui qui commande sa paie du mois.
    //
    //  TROIS BORNES, pour que la cloche informe sans jamais harceler :
    //   · `info` et AUCUNE Handlung — `aktionenFuer` n'arme l'accusé
    //     obligatoire que sur `kritisch`, et le type n'entre pas au registre :
    //     elle reste dans « Infos », elle ne demande rien.
    //   · id DÉTERMINISTE par Schicht : re-constater remplace, n'empile pas
    //     (règle 19 des notifications, comme sa jumelle négative).
    //   · le geste de MASSE (`alleDurchgefuehrt`) ne passe pas par ici et ne
    //     sonne donc pas : confirmer trente Schichten d'un clic enverrait
    //     trente cloches que personne n'a demandées. La cloche suit le geste
    //     NOMMÉ, ligne à ligne — celui de Nina qui clôt sa Kontrolle.
    // ------------------------------------------------------------
    if (status === "durchgefuehrt" && maId && glockeFuerMaGesendet({ tag, name, maId, waState: await sGet("state:wa", {}) })) {   // M9 B6bis-2 (30.11) : + la maId de la Schicht (clé « <tag>#<maId> ») (hier : le nom seul)   // hotfix 06.11 c) : pas de cloche vers une Schicht jamais envoyée (le constat, lui, est écrit)
      const wo = baustelle ? ` · ${baustelle}` : "";
      const wann = datumLabel ? ` (${datumLabel})` : "";
      await melde({
        an: "ma:" + maId, typ: "schicht_erfasst", prioritaet: "info",
        id: okGlockenId(tag, schichtKey),
        titel: tt("Schicht erfasst"),
        text: `${tt("Deine Schicht")}${wann}${wo} ${tt("wurde als durchgeführt erfasst.")}`,
        textTeile: [
          { t: "Deine Schicht" },
          ...(datumLabel ? [{ v: `(${datumLabel})` }] : []),
          ...(baustelle ? [{ v: `· ${baustelle}` }] : []),
          { t: "wurde als durchgeführt erfasst." },
        ],
        ziel: { tab: "plan" },
      });
    }
    // Le constat s'en va ou se retourne : sa cloche part avec lui. La règle
    // du n°184 (« un orphelin ne survit pas à son parent ») vaut dans les
    // DEUX sens — la positive comme la négative.
    if (status !== "durchgefuehrt" && vorherSt === "durchgefuehrt")
      await ziehOkGlockeZurueck(tag, schichtKey);
    // SCÉNARIO 1B : le constat est RETIRÉ (erreur reconnue) ou remplacé par
    // « durchgeführt ». La pénalité de note doit partir avec lui, sinon le
    // Mitarbeiter reste puni pour une faute qui n'a pas eu lieu.
    //
    // 02.09.2026, agents · « La cloche du constat négatif survit à son retrait »
    // (n°184) : ce bloc ne défaisait qu'UNE moitié. La note revenait, la cloche
    // continuait d'affirmer « Sie wird nicht vergütet » sur une Schicht rendue
    // à la paie. Un orphelin qui survit à son parent. La cloche part aussi —
    // et sans maId, car l'id de la cloche ne dépend que de la Schicht.
    if (status !== "nicht_durchgefuehrt") {
      await nimmNoteZurueck(maIdEintrag, tag, schichtKey);
      if (vorherSt === "nicht_durchgefuehrt") {
        await ziehGlockeZurueck(tag, schichtKey);
        // … et le conducteur revient avec le constat qu'on dément (S63).
        await fahrerWiederDa(maIdEintrag, schichtDatum, { akteur });
      }
    }
    invalidate();
    // 17.10.2026 (BUGS-947 · train 4, D1) — LE NO-OP SE NOMME AUSSI A
    // L'APPELANT (K1690) : le drapeau `unveraendert`, deja calcule pour
    // taire le journal, voyage avec la piece rendue — transitoire, jamais
    // range au magasin. Le wrapper zeitbefund s'en sert pour ne pas
    // retracer un second clic qui n'a rien change.
    const fertig = schichten[schichtKey] || null;
    return fertig ? { ...fertig, unveraendert: false, ...(krankmeldung ? { krankmeldung } : {}), ...(krankZurueck ? { krankZurueck } : {}) } : null;   // P051-F3 · ba04-8
  },

  /** Constat en MASSE : « toutes les Schichten encore ouvertes ont bien eu
   *  lieu » — le cas courant, où seules les exceptions se saisissent à la main. */
  /** @rueckweg setzen — ce que le bouton « tout fait » a posé se repose jour par jour. */
  async alleDurchgefuehrt({ tag, eintraege = [], akteur, trotzAbsage = false }) {
    if (!tag || !eintraege.length) return { anzahl: 0, uebersprungen: [] };
    // §5.2 — un geste de masse ne peut pas porter de motif par Schicht : les
    // Schichten d'un mois CLOS en sortent, et on DIT lesquelles. Les laisser
    // passer en silence rendrait la clôture décorative ; les compter dans le
    // total ferait croire qu'elles ont été traitées.
    //
    // 03.09.2026, vague de rejeu · LA GARDE NE JUGEAIT QUE CE QU'ELLE SAVAIT
    // DATER. Le filtre portait sur `tagIso(e.datum).slice(0, 7)` : une ligne
    // SANS date exploitable (`datum` absent, vide, `new Date("x")`, ou une
    // chaîne qui n'est pas une date) rendait "" — un mois qui n'est dans aucun
    // ensemble, donc une ligne qui TRAVERSE la garde et se fait écrire
    // « durchgeführt » dans un mois fermé et payé, sans profil, sans motif,
    // sans correction nommée. Or ce geste de masse est celui qui ne PEUT pas
    // porter de motif par Schicht — c'est toute la raison de la garde.
    // Wortlaut (136), §5.2, VERBATIM : « et “Alle als durchgeführt” saute ces
    // Schichten EN LE DISANT — son compteur annonce ce qu'il fera vraiment,
    // pas ce qu'il aimerait faire. »
    // Ce qu'on ne sait pas dater ne se prouve donc pas hors d'un mois clos.
    // Mais l'absence de donnée n'est pas non plus une preuve de faute
    // (`korrekturKontext` l.86-89) : tant qu'AUCUN mois n'est fermé, il n'y a
    // rien à protéger et le geste de tous les jours ne change pas d'un pouce.
    // La ligne indatable n'est écartée que s'il existe au moins une clôture —
    // et elle est NOMMÉE dans `uebersprungen`, jamais perdue en silence :
    // `setzen`, ligne à ligne, reste la porte qui sait demander un motif.
    const monatVon = (e) => {
      const m = tagIso(e && e.datum).slice(0, 7);
      return /^\d{4}-\d{2}$/.test(m) ? m : "";
    };
    const geschlossen = new Set();
    for (const m of new Set(eintraege.map(monatVon).filter(Boolean))) {
      try { if (await abschlussRepository.istGeschlossen(m) || (!monatSicherGelesen() && !laufenderMonatOffline(m))) geschlossen.add(m); }   // ba04-9 : idem pour le geste de masse   // H3 · tour 2, décision (b) : le geste de MASSE ne porte pas de motif — un mois illisible est écarté comme un mois clos
      catch { geschlossen.add(m); }
    }
    let irgendeinerZu = false;
    if (eintraege.some((e) => !monatVon(e))) {
      try {
        const alle = await abschlussRepository.list();
        irgendeinerZu = !monatSicherGelesen() || Object.values(alle || {})
          .some((a) => a && a.status === "geschlossen");
      } catch { irgendeinerZu = true; }   // H3 · tour 2 : illisible = traité comme clos
    }
    const uebersprungen = eintraege.filter((e) => {
      const m = monatVon(e);
      return m ? geschlossen.has(m) : irgendeinerZu;
    });
    let zuSetzen = eintraege.filter((e) => !uebersprungen.includes(e));
    if (!zuSetzen.length) return { anzahl: 0, uebersprungen }; zuSetzen = await durchPlanTorMasse(tag, zuSetzen); const hatAbgesagt = trotzAbsage ? null : await absagenDerWoche(tag), abgesagt = hatAbgesagt ? zuSetzen.filter((e) => hatAbgesagt(e.name, e.schichtKey)) : []; if (abgesagt.length) zuSetzen = zuSetzen.filter((e) => !abgesagt.includes(e)); /* JUMEAU-2 26.12 : une Absage reste ouverte et se dit */   // DURCH-1 (21.11) : même porte pour le geste de masse
    const S = await sGet(DURCH_KEY, {});
    const neu = { ...S };
    const ts = new Date().toISOString();
    // 02.09.2026, agents · « Le geste de masse écrase un “nicht durchgeführt”
    // et laisse la pénalité de −5 » : la boucle réécrivait `durchgefuehrt` sur
    // tout ce qu'on lui donnait, sans jamais REGARDER l'état antérieur. Ce que
    // l'on écrase se retient donc ici, pour être défait plus bas — exactement
    // ce que fait le SCÉNARIO 1B de `setzen`. Le repository est le point de
    // passage unique (S-072) : la règle ne peut pas dépendre du filtre de
    // l'écran (`machbareOffene`), qui n'est qu'un appelant parmi d'autres.
    const gebucht = []; const geaendert = []; const gesehenGilt = masseGesehenAn();      /* FAUTE-A2-partiels-22 (13.11) */ // ce qui CHANGE — une décision, donc une trace
    const rueckgaengig = []; // les constats négatifs que ce geste dément
    for (const e of zuSetzen) {
      const k = dwKey(tag, e.name);
      const alt = neu[k] || { schichten: {} };
      const vorherEintrag = (alt.schichten || {})[e.schichtKey] || null;
      const vorherSt = (vorherEintrag && vorherEintrag.st) || "offen"; if (vorherSt === "durchgefuehrt") continue; if (gesehenGilt && e.gesehen && vorherSt !== e.gesehen) { geaendert.push(e); continue; }   /* FAUTE-A2-partiels-22 : sous EIN, une ligne changée ailleurs depuis l'ouverture de la boîte ne s'écrase pas */   // MOD-DF-1111 ⑥ : déjà « durchgeführt » — le geste de masse ne réécrit ni son auteur, ni son heure, ni son motif (famille n°465 : le rejeu ne réécrit pas le magasin)
      const maIdEintrag = e.maId || (vorherEintrag && vorherEintrag.maId) || null;
      neu[k] = { ...alt, ts, schichten: { ...(alt.schichten || {}),
        [e.schichtKey]: { st: "durchgefuehrt", ts, akteur: akteur || "Einsatzplanung",
          grundId: "", notiz: "", maId: maIdEintrag, ...herkunftFelder(akteur, ts) } } };
      if (vorherSt !== "durchgefuehrt") gebucht.push({ e, vorherSt });
      if (vorherSt === "nicht_durchgefuehrt") rueckgaengig.push({ e, maId: maIdEintrag });
    }
    if (gebucht.length) await sSet(DURCH_KEY, neu);
    anwenden(neu);

    // 02.09.2026, agents · « Le constat de MASSE n'entre jamais au Verlauf ».
    // La règle est écrite vingt lignes plus haut, payée par le défaut n°62 :
    // le constat de Durchführung COMMANDE LA PAIE, il se journalise TOUJOURS.
    // Elle n'avait été posée que dans `setzen` ; ce bouton-ci remettait trois
    // salaires à compter sans une ligne de journal (famille (iii), comme le
    // n°239). UNE trace par Schicht — c'est par Schicht que la paie bouge.
    // Q20 vaut ici aussi : une Schicht DÉJÀ « durchgeführt » ne décide rien.
    for (const { e, vorherSt } of gebucht) {
      try {
        await logEreignis({ domaene: "durchfuehrung", aktion: "durchfuehrung_durchgefuehrt",
          akteur: akteur || "Einsatzplanung",
          vorher: vorherSt, nachher: "durchgefuehrt", grund: null,
          ref: { tag, name: e.name, schichtKey: e.schichtKey,
            schichtDatum: tagIso(e.datum) || null },
          details: { baustelle: e.baustelle || null, datum: tagIso(e.datum) || null,
            // ce qui distingue ce geste : il a été pris en lot, pas ligne à ligne
            sammelbestaetigung: true, anzahl: gebucht.length },   // REV-DF-1111 R3 : ce qui a été ÉCRIT
        });
      } catch (err) { console.warn("[durchfuehrung] Verlauf (Sammel)", err); }
    }
    // … et ce que le démenti doit emporter : la note ET la cloche.
    for (const { e, maId } of rueckgaengig) {
      await nimmNoteZurueck(maId, tag, e.schichtKey);
      await ziehGlockeZurueck(tag, e.schichtKey);
      // S63 — le démenti rend aussi le conducteur : la règle est écrite dans
      // `setzen`, et une règle écrite dans une seule des deux portes fuit par
      // l'autre (doctrine S-072, la loi de ce fichier).
      await fahrerWiederDa(maId, tagIso(e.datum), { akteur });
    }
    invalidate();
    return { anzahl: gebucht.length, uebersprungen, ...(gesehenGilt ? { geaendert } : {}), ...(abgesagt.length ? { abgesagt } : {}) };   /* FAUTE-A2-partiels-22 : `geaendert` sous EIN seulement */   // REV-DF-1111 R3 : depuis MOD-DF-1111 ⑥, un « durchgeführt » déjà posé n'est plus réécrit — il ne se compte plus
  },
  /** JUMEAU-2 26.12 : « Rückgängig » d'un constat en lot, en une écriture. Ne reprend que ce que CE geste a posé (même statut, même main) ;
   *  mois clos, Kontrolle abgeschlossen ou constat changé depuis : la ligne reste et revient dans `nicht`. Une trace par Schicht. */
  async alleZuruecknehmen({ posten = [], akteur, grund }) {
    const S = await sGet(DURCH_KEY, {}), neu = { ...S }, ts = new Date().toISOString(), weg = [], nicht = [], zu = new Map();
    for (const z of posten) {
      const monat = tagIso(z.datum).slice(0, 7), k = dwKey(z.tag, z.name), alt = neu[k] || { schichten: {} }, e = (alt.schichten || {})[z.schichtKey];
      if (!zu.has(monat)) { let g = true; try { g = !monat || await abschlussRepository.istGeschlossen(monat) || (!monatSicherGelesen() && !laufenderMonatOffline(monat)); } catch { /* illisible = clos */ } zu.set(monat, g); }
      if (zu.get(monat) || !e || e.st !== "durchgefuehrt" || e.akteur !== (akteur || "Einsatzplanung") || (cadenasAn() && await cadenasZu(z.tag, z.schichtKey))) { nicht.push(z); continue; }
      const schichten = { ...alt.schichten }; delete schichten[z.schichtKey]; neu[k] = { ...alt, ts, schichten }; weg.push(z);
    }
    if (!weg.length) return { anzahl: 0, nicht };
    await sSet(DURCH_KEY, neu); anwenden(neu);
    for (const z of weg) try {
      await logEreignis({ domaene: "durchfuehrung", aktion: "durchfuehrung_offen", akteur: akteur || "Einsatzplanung", vorher: "durchgefuehrt", nachher: "offen", grund: clean(grund) || null,
        ref: { tag: z.tag, name: z.name, schichtKey: z.schichtKey, schichtDatum: tagIso(z.datum) || null }, details: { baustelle: z.baustelle || null, datum: tagIso(z.datum) || null, sammelruecknahme: true, anzahl: weg.length } });
    } catch (err) { console.warn("[durchfuehrung] Verlauf (Rücknahme)", err); }
    invalidate();
    return { anzahl: weg.length, nicht };
  },
};
// Écritures SÉRIALISÉES (25.07) : deux actions simultanées sur ce magasin
// ne se chevauchent plus — la seconde relit ce que la première a écrit.
// Sans cette file, cinq enregistrements lancés ensemble n'en laissaient
// qu'un. Les lectures pures restent hors file (elles ne perdent rien).
export const durchfuehrungRepository = seriellesRepository(DURCH_KEY, _durchfuehrungRepositoryRoh, { nurLesen: ["list"],
  // 17.09.2026 — domaine `durchfuehrung`, celui que l'ecran demande deja.
  wache: torWache("durchfuehrung"),
});

// 13.11.2026 · FAUTE-A2-partiels-08 — LE CADENAS « Kontrolle abgeschlossen »
// TIENT AUSSI À LA PORTE `setzen`. n°95 (PraesenzKontrolle.jsx) : « ce qui
// disparaît, c'est la modification SILENCIEUSE sous un cadenas » ; la boîte de
// clôture : « gesperrt … Ohne ausdrückliches Wiederöffnen ist dieser Schritt
// endgültig ». Seul l'écran le tenait : ✓→✗ (la paie) se réécrivait dessous.
// Interrupteur read_from["durchfuehrung.kontrolle_cadenas"] = "an"
// (docs/schalter/durchfuehrung-kontrolle-cadenas.md). Absent = AUS : la porte
// d'avant, mot pour mot. Le rejeu (no-op) reste permis. La clé se lit ici sans
// importer kontrolle.js (qui importe ce fichier) : KONTROLLE_KEY, `${tag}|${bi}|${d}`.
// Hors de ce correctif : le geste de masse `alleDurchgefuehrt` (dit au RENDU).
// Écrit en fin de fichier : ses numéros de ligne sont cités ailleurs.
export const KONTROLLE_CADENAS_SCHALTER = "durchfuehrung.kontrolle_cadenas";
function cadenasAn() { try { return schalterAn(KONTROLLE_CADENAS_SCHALTER); } catch { return false; } }
const CADENAS_FEHLER = "Kontrolle abgeschlossen — die Schicht ist gesperrt. Erst die Kontrolle ausdrücklich wieder öffnen, dann ändern.";
async function cadenasZu(tag, schichtKey) {
  const m = /^b(\d+):t(\d+):p\d+$/.exec(String(schichtKey || ""));
  if (!m) return false;
  const K = await sGet("state:elkontrolle", {});
  const e = K && K[`${tag}|${m[1]}|${m[2]}`];
  return !!(e && e.status === "abgeschlossen");
}

// ============================================================
//  13.11.2026 · FAUTE-A2-partiels-22 — « ALLE OFFENEN BESTÄTIGEN » NE
//  RÉÉCRIT PLUS CE QU'UN AUTRE ONGLET VIENT DE TRANCHER. La boîte dit
//  « noch offen » ; entre son ouverture et le clic, un « nicht durchgeführt »
//  posé ailleurs était écrasé. Interrupteur
//  read_from["durchfuehrung.masse_gesehen"] = "an"
//  (docs/schalter/durchfuehrung-masse-gesehen.md). Sous EIN, chaque entrée
//  porte `gesehen` (le statut que l'écran montrait) : une ligne qui a changé
//  depuis est laissée telle quelle et rendue dans `geaendert`. Absent = AUS :
//  le geste d'avant (l'écrasement voulu que fige r10-massenkonstat:126).
// ============================================================
export const MASSE_GESEHEN_SCHALTER = "durchfuehrung.masse_gesehen";
function masseGesehenAn() { try { return schalterAn(MASSE_GESEHEN_SCHALTER); } catch { return false; } }

// ============================================================
//  Z3 · 26.12.2026 (netz:nicht_warten_1226) — la suite d'un constat négatif, rangée sur l'appareil dès qu'il est posé (folgenWarten1226.js). Mêmes contenus que
//  dans `setzen` : Krankmeldung, note, conducteur manquant. AUS, ou rien à suivre : null, et `setzen` fait comme hier. Un constat retiré efface la suite en attente.
// ============================================================
function noteDelta(grund) { return abzugNachGrundAn() ? ausfallNoteDelta(grund) : -5; }
function folgenLegen({ tag, name, schichtKey, ts, status, grund, maId, maIdEintrag, schichtDatum, akteur, baustelle, notiz }) {
  if (!folgenWartenAn()) return null;
  if (status !== "nicht_durchgefuehrt") { void folgenVerwerfen({ tag, name, schichtKey }); return null; }
  const delta = noteDelta(grund), warum = [grundLabel(grund), clean(notiz)].filter(Boolean).join(" — "), wo = baustelle ? ` · ${baustelle}` : "", jour = tagIso(schichtDatum);
  return folgenVorlegen({ tag, name, schichtKey, ts,
    krank: grund === "krank" ? { name, maId: maIdEintrag, tag: schichtDatum, akteur, baustelle } : null,
    note: maId && delta ? { ...(globalThis.crypto && crypto.randomUUID ? { id: crypto.randomUUID() } : {}), mitarbeiterId: maId, quelle: "manuell", delta, refTabelle: "durchfuehrung", refId: `${tag}:${schichtKey}`, notiz: `Schicht nicht durchgeführt${wo}${warum ? " — " + warum : ""}`, erstelltVon: akteur || "Einsatzplanung" } : null,
    fahrer: maId && jour ? { maId, tag: jour, grund: grundLabel(grund) || "Schicht nicht durchgeführt", akteur } : null });
}
