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
import { abschlussRepository } from "../abschluss/repository.js";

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
async function meldeZuordnung({ key, nr, betrag, baustelle, akteur }) {
  const num = clean(nr);
  if (!num) return;
  const ort = clean(baustelle);
  const text = `Rechnung ${num}${betrag == null ? "" : " · " + euro(betrag)}${ort ? " · " + ort : ""}`;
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

/** 17.09.2026 (Gate Sweep ④) — LE VERROU DU MOIS, ici aussi. Une Zuordnung
 *  de facture porte un MONTANT : elle entre dans les chiffres du chantier, et
 *  un mois clos les a déjà comptés. On pose donc la même question que partout
 *  ailleurs (`abschlussRepository.istGeschlossen`), sur le Leistungszeitraum
 *  quand il est nommé — sans zeitraum, il n'y a pas de mois à juger, et une
 *  absence de donnée n'est jamais une preuve de faute. */
async function rechnungMonatVerriegelt(datum) {
  const m = String(datum || "").slice(0, 7);
  if (!/^\d{4}-\d{2}$/.test(m)) return null;
  let zu;
  try { zu = !!(await abschlussRepository.istGeschlossen(m)); }
  catch { return null; }
  return zu ? `Monat ${m} ist geschlossen — die Rechnungs-Zuordnung lässt sich nicht mehr ändern. Erst den Monatsabschluss öffnen.` : null;
}

function invalidate() {
  try { queryClient.invalidateQueries({ queryKey: RECHNUNG_QK }); } catch { /* hors React */ }
}

const _rechnungRepositoryRoh = {
  /** Map d'audit des Zuordnungen confirmées. */
  async list() { return sGet(RECHNUNG_ZUORDNUNG_KEY, {}); },

  /** Confirmation (Vorschlag 1:1) ou correction/attribution manuelle. Ne pose
   *  PAS rechnr ni RE (c'est updateWeek côté hook) — écrit l'audit + le Verlauf.
   *  zrVon/zrBis (optionnels) = Leistungszeitraum saisi dans le contrôle unique
   *  (Wortlaut §116 : Rechnung + Baustelle + Leistungszeitraum choisis ensemble) ;
   *  tracés dans l'audit + le Verlauf quand présents. Ne pas confondre avec `von`
   *  (= akteur, champ historique du sidecar). */
  async bestaetigen({ key, nr, betrag, akteur, baustelle, manuell = false, zrVon = null, zrBis = null }) {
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
      && String(altBest.betrag) === String(betrag)) return { zuordnung: z, rec: altBest };
    const zuBest = await rechnungMonatVerriegelt(zrVon);
    if (zuBest) throw new Error(zuBest);
    const rec = {
      nr: nr || "", betrag: betrag == null ? null : betrag,
      bestaetigt: true, manuell: !!manuell,
      von: akteur || "LN-Management", ts: new Date().toISOString(),
    };
    if (zrVon || zrBis) { rec.zeitraum = true; rec.zr_von = zrVon || null; rec.zr_bis = zrBis || null; }
    const neu = { ...(z || {}), [key]: rec };
    await sSet(RECHNUNG_ZUORDNUNG_KEY, neu);
    await logEreignis({
      aktion: manuell ? "rechnung_manuell_zugeordnet" : "rechnung_zugeordnet",
      akteur, ref: key, details: { baustelle, nr, betrag, manuell,
        ...(zrVon || zrBis ? { von: zrVon || null, bis: zrBis || null } : {}) },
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
    const alleDa = keys.every((k) => {
      const a = (z || {})[k];
      return a && a.bestaetigt && String(a.nr || "") === String(nr || "");
    });
    if (alleDa) return { zuordnung: z };
    const zuZeitraum = await rechnungMonatVerriegelt(von);
    if (zuZeitraum) throw new Error(zuZeitraum);
    const neu = { ...(z || {}) };
    const ts = new Date().toISOString();
    const perAnr = !!clean(anr);
    for (const key of keys) {
      // 14.10.2026 · LAUF 4 · D2 (BEFUNDE-M7, ligne 2, classe B) — LA PÉRIODE
      // QUE CE LOT VIENT D'UTILISER S'ÉCRIT, comme `bestaetigen` l'écrit
      // (l.129). Elle était seulement ANNONCÉE (`zeitraum: true`) et jamais
      // inscrite : la borne qui avait servi à interroger le verrou du mois
      // (l.163) était perdue à la seconde où elle servait. Le rapprochement
      // facture du dossier LN prend le Leistungszeitraum DANS ce sidecar —
      // « le registre ne le porte pas » (App.jsx, « LE RAPPROCHEMENT FACTURE,
      // BRANCHÉ ») — et une facture rattachée par lot lui arrivait sans
      // période ; aucune relecture ne pouvait plus rejuger le mois concerné.
      // `von` garde sa place APRÈS : c'est l'acteur, champ historique du
      // sidecar, jamais le début de la période. Rien n'est refusé de plus :
      // le verrou n'est pas touché (constat n°466, décision de Wilfrid).
      neu[key] = { nr, betrag: betrag == null ? null : betrag, bestaetigt: true,
        manuell: true, ...(perAnr ? { anr: clean(anr) } : { zeitraum: true }),
        ...(von || bis ? { zr_von: von || null, zr_bis: bis || null } : {}),
        von: akteur || "LN-Management", ts };
    }
    await sSet(RECHNUNG_ZUORDNUNG_KEY, neu);
    await logEreignis({ aktion: perAnr ? "rechnung_anr_zugeordnet" : "rechnung_zeitraum_zugeordnet",
      akteur, ref: perAnr ? `anr|${clean(anr)}|${nr}` : `zeitraum|${nr}`,
      details: { nr, betrag, ...(perAnr ? { anr: clean(anr) } : {}), von: von || null, bis: bis || null,
        anzahlBaustellen: baustellen.length, baustellen } });
    // S16 — UNE cloche pour le lot, pas une par Kasten : c'est un seul acte.
    // Elle NOMME les chantiers touches — n°274 : « tout ecart entre les deux
    // doit etre VISIBLE, jamais resolu en silence ».
    const namen = [...new Set((baustellen || []).map((b) => clean(b)).filter(Boolean))];
    await meldeZuordnung({ key: perAnr ? `anr|${clean(anr)}` : `zeitraum|${nr}`,
      nr, betrag, baustelle: namen.join(" · "), akteur });
    invalidate();
    return { zuordnung: neu };
  },

  /** Refus explicite d'un Vorschlag auto (Wortlaut : « le ln manager doit
   *  pouvoir refuser »). N'attribue RIEN (ni rechnr ni RE) : marque le Vorschlag
   *  `abgelehnt` avec sa trace (abgelehnt_am/von) + un event_log. Le Vorschlag
   *  refusé peut être ré-attribué manuellement ou re-proposé plus tard. */
  async ablehnen({ key, nr, betrag, akteur, baustelle, grund = "" }) {
    // 17.09.2026 (Gate Sweep ⑤) — REFUSER UNE PROPOSITION SE MOTIVE. C'est la
    // règle de la maison depuis le 09.08 (« un refus exige son motif ») : la
    // proposition refusée reste visible, et celui qui la reprendra doit lire
    // POURQUOI elle a été écartée, pas seulement QU'ELLE l'a été.
    if (!clean(grund)) throw new Error("Grund ist Pflicht");
    // 17.09.2026 (Gate Sweep ④) — le mois se lit dans la clé du Kasten
    // (`01.09-07.09.26|2` : le lundi de la semaine). Un mois clos ne se rejuge
    // pas, dans un sens comme dans l'autre.
    const z = await sGet(RECHNUNG_ZUORDNUNG_KEY, {});
    // 17.09.2026 (Gate Sweep ⑦) — déjà refusée : on ne repose ni la trace ni
    // la cloche.
    // 12.10.2026 · n°465 — et cette question passe devant le verrou du mois,
    // comme aux deux portes d'attribution : un refus rejoué tel quel n'écrit
    // rien.
    const altAb = (z || {})[key];
    if (altAb && altAb.abgelehnt) return { zuordnung: z, rec: altAb };
    const wo = /^(\d{2})\.(\d{2})-\d{2}\.\d{2}\.(\d{2})/.exec(String(key || ""));
    const zuAb = wo ? await rechnungMonatVerriegelt(`20${wo[3]}-${wo[2]}-01`) : null;
    if (zuAb) throw new Error(zuAb);
    const ts = new Date().toISOString();
    const rec = {
      nr: nr || "", betrag: betrag == null ? null : betrag,
      bestaetigt: false, abgelehnt: true, abgelehnt_grund: clean(grund),
      abgelehnt_von: akteur || "LN-Management", abgelehnt_am: ts,
      von: akteur || "LN-Management", ts,
    };
    const neu = { ...(z || {}), [key]: rec };
    await sSet(RECHNUNG_ZUORDNUNG_KEY, neu);
    await logEreignis({ aktion: "rechnung_vorschlag_abgelehnt", akteur, ref: key,
      grund: clean(grund), details: { baustelle, nr, betrag } });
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
  async vorschlagWiederherstellen({ key, akteur, baustelle }) {
    const z = await sGet(RECHNUNG_ZUORDNUNG_KEY, {});
    // 17.09.2026 (Gate Sweep ⑦) — rien à rétablir deux fois.
    if (!(z || {})[key]) return { zuordnung: z || {} };
    const neu = { ...(z || {}) };
    delete neu[key];
    await sSet(RECHNUNG_ZUORDNUNG_KEY, neu);
    await logEreignis({ aktion: "rechnung_vorschlag_wiederhergestellt", akteur, ref: key,
      details: { baustelle } });
    invalidate();
    return { zuordnung: neu };
  },

  /** Annulation d'une Zuordnung (le hook retire rechnr + RE en parallèle). */
  async aufheben({ key, akteur, baustelle, grund = "" }) {
    // 17.09.2026 (Gate Sweep ⑤) — DÉTACHER UNE FACTURE SE MOTIVE : la Statistik
    // cesse de compter cet argent sur ce chantier, et le journal doit dire
    // pourquoi. Les trois appelants de la maison le passent (le
    // Baustellen-Postfach le demande à l'écran, la Statistik nomme le geste
    // qui l'a déclenché).
    if (!clean(grund)) throw new Error("Grund ist Pflicht");
    const z = await sGet(RECHNUNG_ZUORDNUNG_KEY, {});
    // 17.09.2026 (Gate Sweep ⑦) — rien à détacher deux fois.
    if (!(z || {})[key]) return { zuordnung: z || {} };
    const neu = { ...(z || {}) };
    delete neu[key];
    await sSet(RECHNUNG_ZUORDNUNG_KEY, neu);
    await logEreignis({ aktion: "rechnung_zuordnung_aufgehoben", akteur, ref: key,
      grund: clean(grund), details: { baustelle } });
    invalidate();
    return { zuordnung: neu };
  },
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
