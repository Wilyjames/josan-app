// ============================================================
//  Leistungsnachweis — logique pure côté Sakra (PLAN-V2 §2.4, P4 ;
//  cahier §12/§13/§14). Fonctions testables sans React.
//
//  Wortlaut (docs/ANFORDERUNGEN-WORTLAUT.md) :
//    « dans le konto mitarbeiter il ya un nouveau bereich leistungsnachweis.
//      a chaque schicht le Leistungsnachweis sera demander au Sakra dans son
//      profil.. et lorsquil est envoyer le LN bearbeiter le prüfen et peut
//      rejetter en ecrivant une note specifiant pourquoi il rejette et la le
//      meme mitarbeter sera sommé de corriger et re-envoyer le LN. »
//    « c est lorsqu il accepte le LN associer a un schicht precis que le Ln se
//      coche sur le dit chantier. »
//
//  RÉTROCOMPATIBILITÉ (state:ln v1, INCHANGÉ) : la source reste la même map
//    keyée `${tag}|${bi}|${d}` avec le rec v1 :
//      { st:''|'hochgeladen'|'digital'|'whatsapp'|'geprueft'|'abgelehnt'|'excel',
//        wer, ts, fileId?, fname?, motiv?, pruefer?, pruefTs? }
//    Le cycle v2 (angefordert/eingereicht/abgelehnt/akzeptiert) est un simple
//    MAPPING de lecture au-dessus de ce rec + du haken plan (schicht.ln='X').
//    Aucun champ v1 n'est renommé : le LNView v1 et la vue MA v1 continuent de
//    lire/écrire state:ln exactement comme avant.
// ============================================================
import { weekEinsaetze } from "../../lib/woche.js";
import { isSakraFn } from "../../lib/lohn.js";
import { dayDate } from "../../lib/dates.js";
import { isX } from "../../lib/format.js";

/** Clé stable d'un LN dans state:ln (identique au legacy lnKey). */
export const lnKey = (tag, bi, d) => `${tag}|${bi}|${d}`;

// ------------------------------------------------------------
//  Cycle v2 & mapping depuis le rec v1
// ------------------------------------------------------------
export const LN_STATUS = ["angefordert", "eingereicht", "abgelehnt", "akzeptiert"];

export const LN_STATUS_META = {
  angefordert: { label: "Angefordert", farbe: "orange", ic: "📄" },
  eingereicht: { label: "Eingereicht", farbe: "blau", ic: "⏳" },
  abgelehnt:   { label: "Abgelehnt",   farbe: "rot",   ic: "✕" },
  akzeptiert:  { label: "Akzeptiert",  farbe: "gruen", ic: "✓" },
};
export const lnFarbe = (status) => (LN_STATUS_META[status] || LN_STATUS_META.angefordert).farbe;

/** Statut v2 dérivé du rec v1 (+ haken plan). Aucune écriture : lecture seule.
 *    absent / st vide  → 'akzeptiert' si le Schicht porte déjà le haken (LN
 *                        liegt vor par Excel/WhatsApp v1), sinon 'angefordert'.
 *    'hochgeladen'/'digital'          → 'eingereicht' (attend la Prüfung)
 *    'geprueft'/'whatsapp'/'excel'    → 'akzeptiert'
 *    'abgelehnt'                      → 'abgelehnt'  (à corriger & renvoyer). */
export function mapStatus(rec, planX = false) {
  if (!rec || rec.st == null || rec.st === "") return planX ? "akzeptiert" : "angefordert";
  switch (rec.st) {
    case "hochgeladen":
    case "digital": return "eingereicht";
    case "geprueft":
    case "whatsapp":
    case "excel": return "akzeptiert";
    case "abgelehnt": return "abgelehnt";
    default: return "eingereicht";
  }
}

// ------------------------------------------------------------
//  Éligibilité & Schichten du Sakra
// ------------------------------------------------------------
/** true si ce Mitarbeiter tient une fonction Sakra sur au moins une Schicht :
 *  seul ce cas ouvre le Bereich Leistungsnachweis dans son Konto. */
export function istSakra(data, name) {
  if (!data || !name) return false;
  return (data.weeks || []).some((week) =>
    weekEinsaetze(week).some((e) => e.name === name && isSakraFn(e.funktion)));
}

/** Le Sakra désigné d'un bloc/jour = 1er Einsatz de fonction Sakra (aligné sur
 *  sakraOf de lib/woche : le LN est demandé à CE Sakra). */
function sakraDesEinsatzes(team) {
  return team.find((e) => isSakraFn(e.funktion)) || null;
}

/** Toutes les Schichten où CE Mitarbeiter est le Sakra désigné (le LN lui est
 *  demandé). Seules les Schichten zählenden comptent : pas de LN sans prestation
 *  (storniert / Ausfallschicht non payée exclus). Trié par date. */
export function sakraSchichten(data, name) {
  const out = [];
  (data && data.weeks || []).forEach((week, wi) => {
    const eins = weekEinsaetze(week);
    const byBt = new Map();
    for (const e of eins) {
      const k = `${e.block}:${e.tag}`;
      if (!byBt.has(k)) byBt.set(k, []);
      byBt.get(k).push(e);
    }
    for (const [k, team] of byBt) {
      const sak = sakraDesEinsatzes(team);
      if (!sak || sak.name !== name) continue;
      if (!(sak.wirk && sak.wirk.zaehlt)) continue;
      const [bi, d] = k.split(":").map(Number);
      const dayCell = (week.blocks && week.blocks[bi] && week.blocks[bi].days[d]) || {};
      out.push({
        tag: week.tag, wi, bi, d,
        key: lnKey(week.tag, bi, d),
        baustelle: sak.baustelle || "",
        dd: dayDate(week.monday, d),
        uhrzeit: sak.uhrzeit || "",
        kunde: sak.kunde || "",
        funktion: sak.funktion || "",
        status: sak.status || "",
        zaehlt: !!(sak.wirk && sak.wirk.zaehlt),
        planX: isX(dayCell.ln || ""),
      });
    }
  });
  out.sort((a, b) => ((a.dd && a.dd.getTime()) || 0) - ((b.dd && b.dd.getTime()) || 0));
  return out;
}

// ------------------------------------------------------------
//  Vue : Schichten + statut LN, triées « à faire d'abord »
// ------------------------------------------------------------
// Ordre : ce que le Sakra doit traiter en premier (abgelehnt = urgence de
// correction, puis angefordert), puis en attente, puis clos.
const SORT_RANG = { abgelehnt: 0, angefordert: 1, eingereicht: 2, akzeptiert: 3 };

export function lnEintraege(data, name, lnState = {}) {
  const eintraege = sakraSchichten(data, name).map((s) => {
    const rec = lnState[s.key] || null;
    const status = mapStatus(rec, s.planX);
    return {
      ...s, rec, status,
      motiv: rec && rec.st === "abgelehnt" ? (rec.motiv || "") : "",
      note: (rec && rec.note) || "",
      fileId: (rec && rec.fileId) || null,
      fname: (rec && rec.fname) || "",
      lnId: (rec && rec.lnId) || null, // pont éventuel vers l'id table (backend tables)
    };
  });
  eintraege.sort((a, b) => {
    const r = (SORT_RANG[a.status] ?? 9) - (SORT_RANG[b.status] ?? 9);
    if (r !== 0) return r;
    return ((a.dd && a.dd.getTime()) || 0) - ((b.dd && b.dd.getTime()) || 0);
  });
  return eintraege;
}

/** Compteurs par statut + `offen` = ce qui reste À FAIRE au Sakra (angefordert
 *  + abgelehnt) → badge / notification à l'ouverture. */
export function lnBilanz(eintraege) {
  const z = { angefordert: 0, eingereicht: 0, abgelehnt: 0, akzeptiert: 0, gesamt: 0 };
  for (const e of eintraege || []) { z[e.status] = (z[e.status] || 0) + 1; z.gesamt++; }
  z.offen = z.angefordert + z.abgelehnt;
  return z;
}
