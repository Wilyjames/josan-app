// ============================================================
//  Repository Rapprochement Rechnung (PLAN-V2 §2.4 « rechnung_zuordnungen »,
//  P4, cahier §12/§13). Le LN-Manager confirme ou corrige le Vorschlag 1:1.
//
//  Deux écritures à la confirmation :
//    · l'ATTRIBUTION (`week.blocks[bi].rechnr`) + le haken RE (`days[d].re`)
//      passent par updateWeek (React) — le hook s'en charge, exactement comme
//      FinanzenView / LNView v1 (source de vérité inchangée, rien n'est cassé) ;
//    · le sidecar d'AUDIT ci-dessous (state:rechnungzuordnung) note « qui a
//      confirmé quelle facture, quand, auto ou manuel » + un event_log 'ln'.
//
//  Backends :
//    'kv'   → state:rechnungzuordnung (append/merge par clé `${wtag}|${bi}`).
//    'tables' → réservé (rechnung_zuordnungen P4) — non câblé ici (fichiers only).
//  Mode DÉMO : backend 'kv' en mémoire — le banc de recette exerce ce code réel.
// ============================================================
import { sGet, sSet, seriellesRepository } from "../../lib/storage.js";
import { torWache } from "../../lib/torwache.js";
import { clean, euro } from "../../lib/format.js";
import { queryClient } from "../../data/queryClient.js";
import { logEreignis } from "./managementRepository.js";
import { notificationsRepository } from "../notifications/repository.js";
import { abschlussRepository } from "../abschluss/repository.js"; import { monatSicherGelesen, MONAT_UNLESBAR } from "../abschluss/monatUnlesbar.js";
// S161-1 / S161-2 : le lundi d'un weekTag — l'unique regle de la maison.
import { montagVonWeekTag, isoDay } from "../../lib/dates.js";
import { rechnungLnPflichtPruefen, rechnungLnPflichtOhne, kastenLesbar, R9_TEXT } from "./rechnungLnPflicht.js"; import { lnAuditFixAn } from "./auditFix1208.js";   // M3 AUDIT C7/C10   // T38 · R9 (12.11.2026) : derrière read_from["db:pflichten"], AUS
import { schalterAn } from "../../data/backendFlag.js"; import { rechnungBezahltAn, bezahltAnwenden, BEZAHLT_AUS, bezahltUebernehmen } from "./rechnungBezahlt.js";   // P3 P40 (T41) : ln:rechnung_rueckweg · L3 v2 (C12) : rechnung:bezahlt_1130 (AUS)

export const RECHNUNG_ZUORDNUNG_KEY = "state:rechnungzuordnung";
export const RECHNUNG_QK = ["ln", "rechnungzuordnung"];

// ------------------------------------------------------------
//  05.09.2026 · S16 « Eine Rechnung, eine Baustelle » — LA FACTURE
//  ARRIVAIT SUR LE CHANTIER SANS QUE LA MAISON L'APPRENNE.
//
//  Le scenario attend, colonne « Notifications » : DEUX cloches — la
//  Geschaeftsfuehrung et le Projektmanager — portant « Rechnung <Nr> ·
//  <Betrag> · <Baustelle> ». Les TROIS portes d'attribution (LN-Management,
//  Baustellen-Postfach, Finanzen/« Rechnungs-Nr. (Kasten) ») passent toutes
//  par `bestaetigen` : elle ecrivait le sidecar d'audit et le Verlauf — et
//  n'envoyait RIEN. L'argent changeait de chantier en silence pour les deux
//  profils qui en repondent : celle qui tranche (chefin) et celui qui tient
//  le Soll du projet (projektmanager, n°108).
//
//  Meme famille que le n°273 (« la troisieme porte n'avait pas de journal »),
//  un cran plus loin : le journal existait, la cloche manquait.
//
//  L'identifiant est DETERMINISTE (`rechnung-zugeordnet:<drole>:<key>:<nr>`) —
//  reattribuer la MEME facture au MEME Kasten ne fait pas une seconde cloche
//  (cf. `meldungUnveraendert`, notifications/repository.js), et un montant
//  corrige remplace l'avis au lieu de l'empiler.
// ------------------------------------------------------------
export const RECHNUNG_GLOCKE_EMPFAENGER = ["chefin", "projektmanager"];

/** L'avis de la facture posee sur un chantier. Sans numero il n'y a rien a
 *  annoncer (n°278 : la voie manuelle peut encaisser sans numero — l'acte se
 *  journalise, mais aucune facture ne se nomme). Jamais bloquant : une cloche
 *  qui echoue ne doit pas defaire une attribution deja ecrite (n°82). */
/** La Zuordnung reprise : sa cloche est retirée (mêmes identifiants que `meldeZuordnung`). Ne lève jamais. */ export async function zuordnungGlockenZurueck(key, nr) { for (const drole of RECHNUNG_GLOCKE_EMPFAENGER) try { await notificationsRepository.zurueckziehen(`rechnung-zugeordnet:${drole}:${key}:${clean(nr)}`); } catch (e) { console.warn("[ln] cloche de la Zuordnung", e); } }
async function meldeZuordnung({ key, nr, betrag, baustelle, akteur }) {
  const num = clean(nr);
  if (!num) return;
  const ort = clean(baustelle);
  // 23.12.2026 : `betrag` est l'argent REÇU ; une facture ouverte de 870 € sonnait « 0,00 € ». Le netto du registre d'abord, et jamais un 0.
  let netto = null;
  try { const z = (((await sGet("state:rechnreg", null)) || {}).rows || []).find((r) => r && clean(r.nr) === num); if (z && z.netto != null && Number.isFinite(+z.netto)) netto = +z.netto; } catch { /* registre illisible : le montant reçu, s'il y en a un */ }
  const summe = netto != null ? ` · ${euro(netto)} netto` : +betrag ? ` · ${euro(betrag)}` : "";
  const text = `Rechnung ${num}${summe}${ort ? " · " + ort : ""}`;
  for (const drole of RECHNUNG_GLOCKE_EMPFAENGER) {
    try {
      await notificationsRepository.sende({
        id: `rechnung-zugeordnet:${drole}:${key}:${num}`,
        an: "dispo:" + drole, typ: "rechnung_zugeordnet", prioritaet: "info",
        titel: "Rechnung einer Baustelle zugeordnet",
        text: akteur ? `${text} — ${akteur}` : text,
        ziel: { view: "postfach" },
      });
    } catch (e) { console.warn("[ln-rechnung] notification", e); }
  }
}

// ------------------------------------------------------------
//  28.10.2026 · EXT-05b — INHABER-ENTSCHEID : ERLAUBEN, ABER VERFOLGEN.
//
//  Bis hier war die Zuordnung einer Rechnung an den Lohn-Abschluss gekettet
//  (Gate Sweep ④ vom 17.09., S161-1/-2 vom 16.10.) — und doppelt schief :
//  `bestaetigen` fragte nur den Monat von `zrVon`, der Vorschlag 1:1 übergibt
//  keins und ging STILL in einen geschlossenen Monat ; alle anderen Türen
//  verweigerten. Auf VT2609 kommen die Rechnungen von B05/B07 (07./08.12.)
//  NACH dem Lohn-Abschluss des Novembers (03.12.) : streng gesperrt, hätte
//  man für jede Rechnung den Lohnmonat wieder öffnen müssen.
//
//  Der Inhaber (28.10.2026, Koordinator PR #6) : « Eine Rechnung darf auch
//  einem abgeschlossenen Lohnmonat zugeordnet (bestätigt) werden, denn die
//  Rechnung ändert keinen Lohn. Der Vorgang wird im Verlauf vermerkt („nach
//  Abschluss zugeordnet“). `ablehnen` und `aufheben` folgen derselben Regel. »
//
//  Keine Tür verweigert also mehr ; jede fragt, WELCHE Lohnmonate des Gestes
//  schon geschlossen sind — der Monat des Leistungszeitraums (von, bis) UND
//  der des Kastens (seine Tage, sonst der Montag der Woche, `tagVonKey`,
//  S161-1) — und schreibt sie
//  mit dem Wortlaut in den Verlauf (`details.nachAbschluss`, `details.vermerk`)
//  und an die Zuordnung (`nach_abschluss`). Eine Antwort, die nicht kommt,
//  ist kein Abschluss : sie vermerkt nichts.
// ------------------------------------------------------------
export const NACH_ABSCHLUSS = {
  zugeordnet: "nach Abschluss zugeordnet",
  abgelehnt: "nach Abschluss abgelehnt",
  wiederhergestellt: "nach Abschluss wiederhergestellt",
  aufgehoben: "nach Abschluss aufgehoben",
};

/** Die schon geschlossenen Lohnmonate (`YYYY-MM`, sortiert) unter den
 *  gegebenen Tagen ; `[]` wenn keiner. */
async function geschlosseneMonate(...tage) {
  const monate = [...new Set(tage.map((t) => String(t || "").slice(0, 7)).filter((m) => /^\d{4}-\d{2}$/.test(m)))];
  const zu = [];
  for (const m of monate.sort()) {
    try { if (await abschlussRepository.istGeschlossen(m)) zu.push(m); else if (!monatSicherGelesen()) h3Zweifel(zu, m); }   // H3 · tour 4 : le doute se NOTE (fin du fichier)
    catch { h3Zweifel(zu, m); /* keine Antwort ist kein Abschluss — aber sie wird notiert */ }
  }
  return zu;
}

/** Der Vermerk für den Verlauf — leer, wenn kein Monat geschlossen ist. */
const vermerk = (monate, art) => ({ ...(monate.length ? { nachAbschluss: monate, vermerk: NACH_ABSCHLUSS[art] } : {}), ...h3ZweifelVermerk(monate) });

// ------------------------------------------------------------
//  16.10.2026 · BUGS-947 S161-1 / S161-2 — LE MOIS D'UNE CLE DE ZUORDNUNG.
//
//  La cle porte la semaine (`29.12-04.01.27|2`). `ablehnen` la lisait par une
//  regex qui prenait le MOIS du lundi (`wo[2]`) et l'ANNEE de la fin de
//  semaine (`wo[3]`) : pour `29.12-04.01.27`, elle demandait « 2027-12 » au
//  lieu de « 2026-12 ». Le lundi se trouve par `montagVonWeekTag` — la seule
//  regle de calendrier de la maison, celle qui sait deja que l'annee d'un
//  weekTag est celle du DIMANCHE. Rend `null` quand la cle ne se lit pas.
//  (28.10.2026 : la regle sert desormais au VERMERK, plus a un refus.)
// ------------------------------------------------------------
function tagVonKey(key) {
  const montag = montagVonWeekTag(String(key || "").split("|")[0]);
  return montag ? isoDay(montag) : null;
}

// 28.10.2026 · EXT-05b — LES JOURS DU KASTEN, quand l'appelant les connaît
// (`tage` : indices 0–6 depuis le lundi de la clé, `e.tage` du Abgleich).
// Mesuré sur VT2609 : la semaine 30.11–06.12 commence en novembre ; un Kasten
// qui n'y travaille que les 01. et 02.12 recevait « Lohnmonat 2026-11
// geschlossen ». Sans `tage`, le lundi (`tagVonKey`), comme avant.
function tageDesKastens(key, tage = null) {
  const montag = montagVonWeekTag(String(key || "").split("|")[0]);
  const idx = [...new Set((Array.isArray(tage) ? tage : []).map(Number))]
    .filter((d) => Number.isInteger(d) && d >= 0 && d <= 6);
  if (!montag || !idx.length) return [tagVonKey(key)];
  return idx.map((d) => isoDay(new Date(montag.getFullYear(), montag.getMonth(), montag.getDate() + d)));
}

/** Chaque mois de [von, bis] (`YYYY-MM-01`) : un Leistungszeitraum sur trois
 *  mois touche aussi celui du milieu. */
function monateZwischen(von, bis) {
  let a = String(von || bis || "").slice(0, 7), b = String(bis || von || "").slice(0, 7);
  if (!/^\d{4}-\d{2}$/.test(a) || !/^\d{4}-\d{2}$/.test(b)) return [];
  if (a > b) [a, b] = [b, a];
  const out = [];
  let [j, m] = a.split("-").map(Number);
  while (`${j}-${String(m).padStart(2, "0")}` <= b && out.length < 120) {
    out.push(`${j}-${String(m).padStart(2, "0")}-01`);
    if (++m > 12) { m = 1; j += 1; }
  }
  return out;
}

function invalidate() {
  try { queryClient.invalidateQueries({ queryKey: RECHNUNG_QK }); } catch { /* hors React */ }
  // Audit 10.11.2026 (baustelle-ln m2) : le LV d'un projet lit les validations du LN-Management (« Rechnung nicht
  // bestätigt » → « abgezogen ») ; il attendait 30 s (staleTime). Ses deux lectures se relisent avec la Zuordnung.
  try { queryClient.invalidateQueries({ queryKey: ["projekte", "lv-rechnungen"] }); queryClient.invalidateQueries({ queryKey: ["projekte", "lv-cockpit"] }); } catch { /* hors React */ }
}

/** M3 AUDIT C7 : les documents (LN numérique / Büro / papier) pour R9 — lus seulement sous db:pflichten (rechnungLnPflicht.js). */
export const dokLesenR9 = async () => (await import("../../lib/dokument/ablage.js")).dokumentAblage.liste();
const _rechnungRepositoryRoh = {
  /** Map d'audit des Zuordnungen confirmées. */
  async list() { return sGet(RECHNUNG_ZUORDNUNG_KEY, {}); },

  /** Confirmation (Vorschlag 1:1) ou correction/attribution manuelle. Ne pose
   *  PAS rechnr ni RE (c'est updateWeek côté hook) — écrit l'audit + le Verlauf.
   *  zrVon/zrBis (optionnels) = Leistungszeitraum saisi dans le contrôle unique
   *  (Wortlaut §116 : Rechnung + Baustelle + Leistungszeitraum choisis ensemble) ;
   *  tracés dans l'audit + le Verlauf quand présents. Ne pas confondre avec `von`
   *  (= akteur, champ historique du sidecar). */
  /** @rueckweg ablehnen — refuser le Vorschlag défait la Zuordnung confirmée :
   *  la clé repasse `bestaetigt: false, abgelehnt: true` et plus rien n'est
   *  attribué au Kasten. La paire était déjà écrite dans la fiche d'ablehnen
   *  (« hin: rechnungRepository.bestaetigen ») ; elle se dit ici, à l'endroit
   *  où l'instrument la lit et la vérifie. Posée le 18.10.2026. */
  async bestaetigen({ key, nr, betrag, akteur, baustelle, manuell = false, zrVon = null, zrBis = null, tage = null }) {
    const z = await sGet(RECHNUNG_ZUORDNUNG_KEY, {});
    // 17.09.2026 (Gate Sweep ⑦) — la même facture, sur le même Kasten, pour le
    // même montant : rien à réécrire, et pas une seconde cloche à la
    // Geschäftsführung ni au Projektmanager pour un seul geste.
    //
    // 12.10.2026 · n°465 — CETTE QUESTION PASSE MAINTENANT DEVANT LE VERROU DU
    // MOIS, et c'est l'ordre qui compte : le verrou protège une ÉCRITURE, et
    // il n'y a rien à protéger quand il n'y en a aucune. Posé après lui, il
    // refusait un geste REJOUÉ À L'IDENTIQUE dès la clôture du mois de son
    // Leistungszeitraum — un double clic, une recette qui se relance, le même
    // jour rejoué depuis son instantané. L'appel ne rendait plus l'attribution
    // déjà écrite : il levait une erreur sur un acte qui n'écrivait rien, et
    // le vert IDEMPOTENCE du Gate Sweep ne valait plus sur un mois clos. La
    // fonction serveur (`rechnung_zeitraum_zuordnen`, migration
    // 20260717360000) juge d'abord elle aussi la répétition, par `log_event` :
    // les deux chemins répondent désormais la même chose.
    const altBest = (z || {})[key];
    if (altBest && altBest.bestaetigt && String(altBest.nr || "") === String(nr || "")
      && String(altBest.betrag) === String(betrag) && (!(zrVon || zrBis) || (String(altBest.zr_von ?? "") === String(zrVon || "") && String(altBest.zr_bis ?? "") === String(zrBis || "")))) return { zuordnung: z, rec: altBest };   // M10-B2 (04.12) : une période passée et corrigée EST un changement (comme zeitraumZuordnen, MOD-LN 1111 · 14) ; sans période passée : comme hier
    // 28.10.2026 · Inhaber-Entscheid — erlaubt, aber verfolgt (siehe Kopf).
    // Der Vorschlag 1:1 trägt keinen Zeitraum : der Kasten nennt den Monat.
    await rechnungLnPflichtPruefen([key], async () => (await import("./repository.js")).lnRepository.list(), dokLesenR9, [baustelle]);   // M3 AUDIT C7 : un LN de la Dokumentenablage accepté au Postfach couvre son Kasten   // T38 · R9 : interrupteur AUS = rien ne change
    const zuBest = await geschlosseneMonate(...monateZwischen(zrVon, zrBis), ...tageDesKastens(key, tage));
    const rec = {
      nr: nr || "", betrag: betrag == null ? null : betrag,
      bestaetigt: true, manuell: !!manuell, ...bezahltUebernehmen((z || {})[key], nr),   // M10-B2 (04.12) : la même facture garde son Zahlungseingang
      von: akteur || "LN-Management", ts: new Date().toISOString(),
    };
    if (zrVon || zrBis) { rec.zeitraum = true; rec.zr_von = zrVon || null; rec.zr_bis = zrBis || null; }
    if (zuBest.length) rec.nach_abschluss = zuBest;
    const neu = { ...(z || {}), [key]: rec };
    await sSet(RECHNUNG_ZUORDNUNG_KEY, neu);
    await logEreignis({
      aktion: manuell ? "rechnung_manuell_zugeordnet" : "rechnung_zugeordnet",
      akteur, ref: key, details: { baustelle, nr, betrag, manuell,
        ...(zrVon || zrBis ? { von: zrVon || null, bis: zrBis || null } : {}),
        ...vermerk(zuBest, "zugeordnet") },
    });
    // S16 — la maison l'apprend : GF + Projektmanager (voir en-tete).
    await meldeZuordnung({ key, nr, betrag, baustelle, akteur });
    invalidate();
    return { zuordnung: neu, rec };
  },

  /** Rechnung sur un LEISTUNGSZEITRAUM (Wortlaut §88) : la même Rechnungs-Nr
   *  (reprise de l'Ausgangstabelle) est attribuée à TOUTES les Baustellen dont un
   *  jour tombe dans [von,bis]. Le hook pose rechnr + RE sur chaque Baustelle
   *  (updateWeek) ; ici on écrit l'audit de chaque Zuordnung + UN Verlauf
   *  récapitulatif. Miroir KV du RPC rechnung_zeitraum_zuordnen. */
  /** @rueckweg aufheben — une facture rattachée se détache. */
  async zeitraumZuordnen({ keys = [], nr, betrag, von, bis, akteur, baustellen = [], anr = null }) {
    if (!nr || !keys.length) return { zuordnung: await sGet(RECHNUNG_ZUORDNUNG_KEY, {}) };
    const z = await sGet(RECHNUNG_ZUORDNUNG_KEY, {});
    // 17.09.2026 (Gate Sweep ⑦) — le lot est déjà posé, à l'identique : on ne
    // réécrit pas et on ne renvoie pas la cloche du lot.
    // 12.10.2026 · n°465 — devant le verrou du mois, pour la raison dite à
    // `bestaetigen` : un lot rejoué tel quel n'écrit rien, donc rien n'est à
    // geler. Un lot INCOMPLET (une seule Baustelle de plus) reste jugé par le
    // verrou, parce que celui-là écrit.
    // 16.10.2026 (BUGS-947 S160-8) — ET LE MONTANT ENTRE DANS LA COMPARAISON.
    // « Le lot est deja pose, a l'identique » ne se prouvait que par le
    // NUMERO : reattribuer le meme numero avec un montant corrige sortait
    // par ce retour, le nouveau chiffre n'etait jamais ecrit et aucune
    // cloche ne partait. `bestaetigen`, la porte voisine, compare les deux
    // depuis le 12.10 — une seule regle pour deux portes.
    const alleDa = keys.every((k) => {
      const a = (z || {})[k];
      return a && a.bestaetigt && String(a.nr || "") === String(nr || "")
        && String(a.betrag ?? "") === String(betrag ?? "") && String(a.zr_von ?? "") === String(von || "") && String(a.zr_bis ?? "") === String(bis || "") && String(a.anr ?? "") === clean(anr);   // MOD-LN 1111 · 14 : une période (ou une A-Nr.) corrigée EST un changement — elle s'écrit
    });
    if (alleDa) return { zuordnung: z };
    // 28.10.2026 · Inhaber-Entscheid — erlaubt, aber verfolgt (siehe Kopf).
    // Les Kästen du lot sont ceux dont un jour tombe dans [von, bis] : ses mois suffisent.
    let ohneLn = [];   // M3 AUDIT C10 (clé ln:audit_fix_1208) : AN, les Kästen couverts se facturent, les autres sont NOMMÉS (titre, semaine, Kasten) ; AUS : le lot entier, ou rien, comme hier
    if (lnAuditFixAn()) {
      ohneLn = await rechnungLnPflichtOhne(keys, async () => (await import("./repository.js")).lnRepository.list(), dokLesenR9);
      const namen = ohneLn.map((k) => kastenLesbar(k, baustellen[keys.indexOf(k)]));
      if (ohneLn.length && ohneLn.length === keys.length) throw Object.assign(new Error(`${R9_TEXT}: ${namen.join(" · ")}`), { code: "R9_OHNE_LN", kaesten: ohneLn });
      if (ohneLn.length) { const raus = new Set(ohneLn); baustellen = baustellen.filter((_, i) => !raus.has(keys[i])); keys = keys.filter((k) => !raus.has(k)); }
    } else await rechnungLnPflichtPruefen(keys, async () => (await import("./repository.js")).lnRepository.list(), dokLesenR9, baustellen);   // T38 · R9 : le lot entier, ou rien
    const zuZeitraum = await geschlosseneMonate(...(von || bis ? monateZwischen(von, bis) : keys.map((k) => tagVonKey(k))));
    const neu = { ...(z || {}) };
    const ts = new Date().toISOString();
    const perAnr = !!clean(anr);
    for (const key of keys) {
      neu[key] = { ...bezahltUebernehmen((z || {})[key], nr), nr, betrag: betrag == null ? null : betrag, bestaetigt: true,   // M10-B2 (04.12) : la même facture garde son Zahlungseingang
        manuell: true, ...(perAnr ? { anr: clean(anr) } : { zeitraum: true }),
        ...(von || bis ? { zr_von: von || null, zr_bis: bis || null } : {}), von: akteur || "LN-Management", ts,
        ...(zuZeitraum.length ? { nach_abschluss: zuZeitraum } : {}) };
    }
    await sSet(RECHNUNG_ZUORDNUNG_KEY, neu);
    await logEreignis({ aktion: perAnr ? "rechnung_anr_zugeordnet" : "rechnung_zeitraum_zugeordnet",
      akteur, ref: perAnr ? `anr|${clean(anr)}|${nr}` : `zeitraum|${nr}`,
      details: { nr, betrag, ...(perAnr ? { anr: clean(anr) } : {}), von: von || null, bis: bis || null,
        anzahlBaustellen: baustellen.length, baustellen, ...vermerk(zuZeitraum, "zugeordnet") } });
    // S16 — UNE cloche pour le lot, pas une par Kasten : c'est un seul acte.
    // Elle NOMME les chantiers touches — n°274 : « tout ecart entre les deux
    // doit etre VISIBLE, jamais resolu en silence ».
    const namen = [...new Set((baustellen || []).map((b) => clean(b)).filter(Boolean))];
    await meldeZuordnung({ key: perAnr ? `anr|${clean(anr)}` : `zeitraum|${nr}`,
      nr, betrag, baustelle: namen.join(" · "), akteur });
    invalidate();
    return ohneLn.length ? { zuordnung: neu, ohneLn } : { zuordnung: neu };
  },

  /** Refus explicite d'un Vorschlag auto (Wortlaut : « le ln manager doit
   *  pouvoir refuser »). N'attribue RIEN (ni rechnr ni RE) : marque le Vorschlag
   *  `abgelehnt` avec sa trace (abgelehnt_am/von) + un event_log. Le Vorschlag
   *  refusé peut être ré-attribué manuellement ou re-proposé plus tard. */
  async ablehnen({ key, nr, betrag, akteur, baustelle, grund = "", tage = null }) {
    // 17.09.2026 (Gate Sweep ⑤) — REFUSER UNE PROPOSITION SE MOTIVE. C'est la
    // règle de la maison depuis le 09.08 (« un refus exige son motif ») : la
    // proposition refusée reste visible, et celui qui la reprendra doit lire
    // POURQUOI elle a été écartée, pas seulement QU'ELLE l'a été.
    if (!clean(grund)) throw new Error("Grund ist Pflicht");
    // 17.09.2026 (Gate Sweep ④) — le mois se lit dans la clé du Kasten
    // (`01.09-07.09.26|2` : le lundi de la semaine). Un mois clos ne se rejuge
    // pas, dans un sens comme dans l'autre. — Bis 28.10.2026 : seither liest
    // man den Monat für den VERMERK, nicht mehr für einen Refus (Kopf).
    const z = await sGet(RECHNUNG_ZUORDNUNG_KEY, {});
    // 17.09.2026 (Gate Sweep ⑦) — déjà refusée : on ne repose ni la trace ni
    // la cloche.
    // 12.10.2026 · n°465 — et cette question passe devant le verrou du mois,
    // comme aux deux portes d'attribution : un refus rejoué tel quel n'écrit
    // rien.
    const altAb = (z || {})[key];
    if (altAb && altAb.abgelehnt) return { zuordnung: z, rec: altAb };
    // S161-1 : le mois du LUNDI, annee comprise (voir `tagVonKey`).
    // 28.10.2026 · Inhaber-Entscheid — erlaubt, aber verfolgt (siehe Kopf).
    const zuAb = await geschlosseneMonate(...tageDesKastens(key, tage));
    const ts = new Date().toISOString();
    const rec = {
      nr: nr || "", betrag: betrag == null ? null : betrag,
      bestaetigt: false, abgelehnt: true, abgelehnt_grund: clean(grund),
      abgelehnt_von: akteur || "LN-Management", abgelehnt_am: ts,
      von: akteur || "LN-Management", ts,
      ...(zuAb.length ? { nach_abschluss: zuAb } : {}),
    };
    const neu = { ...(z || {}), [key]: rec };
    await sSet(RECHNUNG_ZUORDNUNG_KEY, neu);
    await logEreignis({ aktion: "rechnung_vorschlag_abgelehnt", akteur, ref: key,
      grund: clean(grund), details: { baustelle, nr, betrag, ...vermerk(zuAb, "abgelehnt") } });
    // PAS DE CLOCHE ICI, ET C'EST MESURÉ : S16 ⑧ le dit mot pour mot — « le
    // refus d'un Vorschlag ne sonne PAS, rien n'a été attribué ». La cloche de
    // ce module annonce qu'une facture s'est POSÉE sur un chantier ; écarter
    // une proposition de la machine ne change le chiffre de personne. Ce qui
    // manquait n'était pas un lecteur, c'était le MOTIF — il est là.
    invalidate();
    return { zuordnung: neu, rec };
  },

  /** Re-proposition d'un Vorschlag refusé (retire la trace abgelehnt → l'entrée
   *  redevient un Vorschlag auto). Ne touche pas au rechnr (l'entrée refusée n'en
   *  a aucun). Le hook n'a rien à écrire côté semaine. */
  async vorschlagWiederherstellen({ key, akteur, baustelle, tage = null }) {
    const z = await sGet(RECHNUNG_ZUORDNUNG_KEY, {});
    // 17.09.2026 (Gate Sweep ⑦) — rien à rétablir deux fois.
    if (!(z || {})[key]) return { zuordnung: z || {} };
    // 16.10.2026 (BUGS-947 S161-2) — ET CELLE-CI ECRIT : elle passait donc
    // devant le verrou du mois, comme les deux portes d'attribution et comme
    // `ablehnen`.
    // 28.10.2026 · Inhaber-Entscheid — erlaubt, aber verfolgt, comme
    // `ablehnen` dont elle est le chemin de retour.
    const zuWh = await geschlosseneMonate(...tageDesKastens(key, tage));
    const neu = { ...(z || {}) };
    delete neu[key];
    await sSet(RECHNUNG_ZUORDNUNG_KEY, neu);
    await logEreignis({ aktion: "rechnung_vorschlag_wiederhergestellt", akteur, ref: key,
      details: { baustelle, ...vermerk(zuWh, "wiederhergestellt") } });
    invalidate();
    return { zuordnung: neu };
  },

  /** Annulation d'une Zuordnung (le hook retire rechnr + RE en parallèle). */
  async aufheben({ key, akteur, baustelle, grund = "", tage = null, nr = "" }) {
    // 17.09.2026 (Gate Sweep ⑤) — DÉTACHER UNE FACTURE SE MOTIVE : la Statistik
    // cesse de compter cet argent sur ce chantier, et le journal doit dire
    // pourquoi. Les trois appelants de la maison le passent (le
    // Baustellen-Postfach le demande à l'écran, la Statistik nomme le geste
    // qui l'a déclenché).
    if (!clean(grund)) throw new Error("Grund ist Pflicht");
    const z = await sGet(RECHNUNG_ZUORDNUNG_KEY, {});
    // 17.09.2026 (Gate Sweep ⑦) — rien à détacher deux fois.
    if (!(z || {})[key] && !clean(nr)) return { zuordnung: z || {} };   // MOD-LN 1111 · 15 : une Nr. posée au plan sans entrée d'audit (Wochenplan, import) se détache AVEC sa trace et son motif
    // 16.10.2026 (BUGS-947 S161-2) — puis le verrou du mois (jusqu'au 28.10.2026).
    // 28.10.2026 · Inhaber-Entscheid — erlaubt, aber verfolgt (siehe Kopf).
    // La Zuordnung qui se détache portait peut-être un Leistungszeitraum : ses mois aussi.
    const alt = (z || {})[key] || {};
    const zuAuf = await geschlosseneMonate(...monateZwischen(alt.zr_von, alt.zr_bis), ...tageDesKastens(key, tage));
    const neu = { ...(z || {}) };
    delete neu[key];
    await sSet(RECHNUNG_ZUORDNUNG_KEY, neu);
    await logEreignis({ aktion: "rechnung_zuordnung_aufgehoben", akteur, ref: key,
      grund: clean(grund), details: { baustelle, ...(clean(nr) || clean(alt.nr) ? { nr: clean(nr) || clean(alt.nr) } : {}), ...vermerk(zuAuf, "aufgehoben"), ...(lnAuditFixAn() && clean(alt.bezahltAm) ? { bezahltAm: clean(alt.bezahltAm), bezahlt_entfernt: true } : {}) } });   // M3 AUDIT C23 (clé ln:audit_fix_1208) : le Zahlungseingang qui part avec la Zuordnung est NOMMÉ au Verlauf
    invalidate();
    return lnAuditFixAn() && clean(alt.bezahltAm) ? { zuordnung: neu, bezahltEntfernt: clean(alt.bezahltAm) } : { zuordnung: neu };
  },

  /** @rueckweg — 14.11.2026 · TRAIN 41 · P3 P40, part ln (F-PLAN-08, audit plan
   *  11.11 ; reprise de m2/fix-plan-1111 d438e14fbe). Le retour arrière de
   *  `rechnungZuordnenMitPlan` quand le plan refuse ré-`bestaetigen`ait : sans
   *  Zeitraum (zeitraum / zr_von / zr_bis), signé de l'acteur courant, avec une
   *  seconde cloche. Ici l'état d'AVANT revient tel quel (auteur, ts, Zeitraum,
   *  nach_abschluss) ; le journal dit le retour, sous qui l'a fait ; aucune
   *  cloche (rien de neuf n'est attribué). `vorher` absent : la clé part.
   *  Appelé seulement sous l'interrupteur ln:rechnung_rueckweg (AUS par défaut). */
  async zuruecksetzen({ key, vorher = null, akteur, baustelle, grund = "", tage = null }) {
    // GATE SWEEP ⑤ « MISSING REASON » (14.11.2026, registre du 41) — LE MOTIF EST
    // OBLIGATOIRE, comme chez `ablehnen` (l.298) et `aufheben` (l.364) du même
    // magasin. Il manquait ici seul, et le Verlauf recevait alors `grund: ""` :
    // un retour arrière muet, impossible à relire six mois plus tard. Le seul
    // appelant vivant en donne déjà un (rechnungInsPlan.js : « Plan nicht
    // gespeichert: … »), donc rien ne se ferme qui était ouvert.
    if (!clean(grund)) throw new Error("Grund ist Pflicht");
    const z = await sGet(RECHNUNG_ZUORDNUNG_KEY, {});
    // 28.10.2026 · erlaubt, aber verfolgt : le mois clos du Kasten (et du Zeitraum d'avant) se note.
    const zu = await geschlosseneMonate(...monateZwischen(vorher && vorher.zr_von, vorher && vorher.zr_bis), ...tageDesKastens(key, tage));
    const neu = { ...(z || {}) };
    if (vorher) neu[key] = vorher; else delete neu[key];
    await sSet(RECHNUNG_ZUORDNUNG_KEY, neu);
    await logEreignis({ aktion: "rechnung_zuordnung_zurueckgesetzt", akteur, ref: key, grund: clean(grund),
      details: { baustelle, ...(vorher && clean(vorher.nr) ? { nr: clean(vorher.nr) } : {}), ...vermerk(zu, "wiederhergestellt") } });
    invalidate();
    return { zuordnung: neu };
  }, /** L3 v2 (C12) — le Zahlungseingang d'une Rechnung (toutes ses lignes confirmées) ; datum "" le retire. AUS : refusé. */ async bezahltSetzen({ nr, datum = "", akteur = "", baustelle = "" } = {}) { if (!rechnungBezahltAn()) throw new Error(BEZAHLT_AUS); const r = bezahltAnwenden(await sGet(RECHNUNG_ZUORDNUNG_KEY, {}), { nr, datum, akteur }); await sSet(RECHNUNG_ZUORDNUNG_KEY, r.zuordnung); try { await logEreignis({ aktion: r.datum ? "rechnung_bezahlt" : "rechnung_bezahlt_zurueck", akteur, ref: clean(nr), details: { nr: clean(nr), datum: r.datum || null, anzahl: r.anzahl, baustelle } }); } catch (e) { console.warn("[ln] Verlauf Zahlungseingang", e); } invalidate(); return r; },   /* M3 AUDIT C12 : le paiement est ÉCRIT — une trace qui échoue ne le fait plus passer pour un échec, et l'écran se rafraîchit */
};
// Écritures SÉRIALISÉES (25.07) : deux actions simultanées sur ce magasin
// ne se chevauchent plus — la seconde relit ce que la première a écrit.
// Sans cette file, cinq enregistrements lancés ensemble n'en laissaient
// qu'un. Les lectures pures restent hors file (elles ne perdent rien).
export const rechnungRepository = seriellesRepository(RECHNUNG_ZUORDNUNG_KEY, _rechnungRepositoryRoh, {
  // 17.09.2026 — domaine `ln` ; les deux portes jouees depuis le
  // Baustellen-Postfach prennent `dateien` (DARF_RECH y nomme le Teamleiter).
  wache: torWache("ln", {
    je: { zeitraumZuordnen: "dateien", aufheben: "dateien" },
    ohneWache: ["list"],
  }),
});

// ============================================================
//  H3 · tour 4 de la relecture (06.11.2026) — LE DOUTE SE NOTE.
//  Décision du propriétaire (28.10, « erlauben, aber verfolgen ») : un geste
//  sur un mois clos passe, et le Verlauf le note. Une lecture du registre
//  tombée ne refuse toujours rien — mais elle ne se tait plus : le Verlauf
//  porte `monatUnlesbar` (les mois dont la clôture n'a pas pu être lue), sans
//  jamais écrire « nach Abschluss », qu'on ne sait pas.
// ============================================================
// Le doute vit À CÔTÉ de la liste des mois clos, jamais dedans : cette liste
// part telle quelle dans la Zuordnung (`nach_abschluss`).
const H3_ZWEIFEL = new WeakMap();
function h3Zweifel(zu, m) { const l = H3_ZWEIFEL.get(zu) || []; l.push(m); H3_ZWEIFEL.set(zu, l); }
function h3ZweifelVermerk(monate) {
  const u = (monate && H3_ZWEIFEL.get(monate)) || [];
  return u.length ? { monatUnlesbar: u, stand: MONAT_UNLESBAR } : {};
}

// 14.11.2026 · TRAIN 41 · P3 P40 (part ln) — INTERRUPTEUR AUS par défaut :
// `read_from["ln:rechnung_rueckweg"] = "an"`. À AUS, le retour arrière d'hier
// (ré-bestaetigen) ; à AN, `zuruecksetzen` rend l'état d'avant tel quel.
export const LN_RECHNUNG_RUECKWEG_SCHALTER = "ln:rechnung_rueckweg";
let RUECKWEG_ERZWUNGEN;   // undefined = la carte read_from ; true/false = forcé par un banc
/** Banc seulement : true/false force, null rend la main à la carte read_from. */
export function lnRechnungRueckwegSetzen(an) { RUECKWEG_ERZWUNGEN = an == null ? undefined : !!an; }
export function lnRechnungRueckwegAn() {
  if (RUECKWEG_ERZWUNGEN !== undefined) return RUECKWEG_ERZWUNGEN;
  try { return schalterAn(LN_RECHNUNG_RUECKWEG_SCHALTER) === true; } catch { return false; }
}
