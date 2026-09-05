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
import { clean, euro } from "../../lib/format.js";
import { queryClient } from "../../data/queryClient.js";
import { logEreignis } from "./managementRepository.js";
import { notificationsRepository } from "../notifications/repository.js";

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
  async zeitraumZuordnen({ keys = [], nr, betrag, von, bis, akteur, baustellen = [], anr = null }) {
    if (!nr || !keys.length) return { zuordnung: await sGet(RECHNUNG_ZUORDNUNG_KEY, {}) };
    const z = await sGet(RECHNUNG_ZUORDNUNG_KEY, {});
    const neu = { ...(z || {}) };
    const ts = new Date().toISOString();
    const perAnr = !!clean(anr);
    for (const key of keys) {
      neu[key] = { nr, betrag: betrag == null ? null : betrag, bestaetigt: true,
        manuell: true, ...(perAnr ? { anr: clean(anr) } : { zeitraum: true }),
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
  async ablehnen({ key, nr, betrag, akteur, baustelle }) {
    const z = await sGet(RECHNUNG_ZUORDNUNG_KEY, {});
    const ts = new Date().toISOString();
    const rec = {
      nr: nr || "", betrag: betrag == null ? null : betrag,
      bestaetigt: false, abgelehnt: true,
      abgelehnt_von: akteur || "LN-Management", abgelehnt_am: ts,
      von: akteur || "LN-Management", ts,
    };
    const neu = { ...(z || {}), [key]: rec };
    await sSet(RECHNUNG_ZUORDNUNG_KEY, neu);
    await logEreignis({ aktion: "rechnung_vorschlag_abgelehnt", akteur, ref: key,
      details: { baustelle, nr, betrag } });
    invalidate();
    return { zuordnung: neu, rec };
  },

  /** Re-proposition d'un Vorschlag refusé (retire la trace abgelehnt → l'entrée
   *  redevient un Vorschlag auto). Ne touche pas au rechnr (l'entrée refusée n'en
   *  a aucun). Le hook n'a rien à écrire côté semaine. */
  async vorschlagWiederherstellen({ key, akteur, baustelle }) {
    const z = await sGet(RECHNUNG_ZUORDNUNG_KEY, {});
    const neu = { ...(z || {}) };
    delete neu[key];
    await sSet(RECHNUNG_ZUORDNUNG_KEY, neu);
    await logEreignis({ aktion: "rechnung_vorschlag_wiederhergestellt", akteur, ref: key,
      details: { baustelle } });
    invalidate();
    return { zuordnung: neu };
  },

  /** Annulation d'une Zuordnung (le hook retire rechnr + RE en parallèle). */
  async aufheben({ key, akteur, baustelle }) {
    const z = await sGet(RECHNUNG_ZUORDNUNG_KEY, {});
    const neu = { ...(z || {}) };
    delete neu[key];
    await sSet(RECHNUNG_ZUORDNUNG_KEY, neu);
    await logEreignis({ aktion: "rechnung_zuordnung_aufgehoben", akteur, ref: key, details: { baustelle } });
    invalidate();
    return { zuordnung: neu };
  },
};
// Écritures SÉRIALISÉES (25.07) : deux actions simultanées sur ce magasin
// ne se chevauchent plus — la seconde relit ce que la première a écrit.
// Sans cette file, cinq enregistrements lancés ensemble n'en laissaient
// qu'un. Les lectures pures restent hors file (elles ne perdent rien).
export const rechnungRepository = seriellesRepository(RECHNUNG_ZUORDNUNG_KEY, _rechnungRepositoryRoh);
