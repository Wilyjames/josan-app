// ============================================================
//  Z1 / AUTO-LN (14.12.2026) — LES RÈGLES DU LN-AUTOPILOT (pur : aucun React, aucun réseau, la date est donnée).
//
//  Ce que le LN-Management faisait à la main et qui part désormais seul (clés : ./schalter.js) :
//   ① « LN anfordern » (katalog ba5bb34441) — une Baustelle dont le Leistungszeitraum est fini, qui doit un LN et n'en
//      a aucun, sans demande ouverte : la PREMIÈRE demande part tout de suite (réversible : la demande se referme par
//      `erledigen`, son retour). Même porte que le bouton (mgmt.lnAnfordern) : mêmes destinataires (Sakras, sinon
//      l'équipe), même cloche, même Verlauf.
//   ② « Erneut erinnern / Fehlende anmahnen » (790a060994) — une demande encore ouverte (le LN n'est pas arrivé) dont la
//      dernière relance a ERINNERN_TAGE jours : la relance est vormerkt, puis part seule après le délai d'Einspruch du
//      moteur (24 h) — le compteur de Mahnungen ne redescend pas : irréversible. Au plus MAX_MAHNUNGEN relances ;
//      au-delà, c'est une vraie décision humaine (Klärung, Eskalation) : rien ne part.
//   Un cas réglé seul pendant le délai (LN arrivé, demande close) : « entfallen », rien ne part.
//  Jamais : paie, absences, santé. Aucun montant lu.
// ============================================================
export const ERINNERN_TAGE = 3;
export const MAX_MAHNUNGEN = 3;
export const KATALOG = Object.freeze({ erst: "ba5bb34441", erinnern: "790a060994" });   // décision de la propriétaire (14.12, via DOK) : rien d'automatique dans Projekte (le LN-Versand nachholen reste humain)
export const ART = Object.freeze({ erst: "anfrage_erstanforderung", erinnern: "anfrage_erinnerung" });
const TAG_MS = 86400000;
const txt = (v) => (v == null ? "" : String(v).trim());
const zeit = (v) => { const t = v instanceof Date ? v.getTime() : Date.parse(v || ""); return Number.isFinite(t) ? t : null; };
/** Le schlüssel du registre : caractères admis par le serveur seulement (^[A-Za-z0-9_.:|-]{1,200}$). */
export const schluesselSauber = (s) => txt(s).replace(/[^A-Za-z0-9_.:|-]/g, "_").slice(0, 200);
const deDatum = (v) => { const t = zeit(v); if (t == null) return ""; const d = new Date(t); return `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}.`; };

/** Le jour d'une date de la box (date locale du plan, comme isoDay) : « AAAA-MM-JJ ». */
function tagIso(v) {
  if (typeof v === "string" && /^\d{4}-\d{2}-\d{2}/.test(v)) return v.slice(0, 10);
  if (!(v instanceof Date) || !Number.isFinite(v.getTime())) return "";
  return `${v.getFullYear()}-${String(v.getMonth() + 1).padStart(2, "0")}-${String(v.getDate()).padStart(2, "0")}`;
}
/** Le jour de Berlin d'un instant. */
function berlinTag(v) {
  const t = zeit(v);
  if (t == null) return "";
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(t));
}

/** La box doit-elle sa première demande ? (fin du Leistungszeitraum passée, LN dû, aucun dépôt, pas de demande ouverte) */
export function boxBrauchtErstanforderung(box, anfragen, jetzt) {
  if (!box || !box.key || !box.needsLn || box.zaehlt === false) return false;
  if ((box.tage || []).some((t) => t && ["eingereicht", "abgelehnt", "akzeptiert"].includes(t.lnStatus))) return false;
  const bis = tagIso(box.bisD || box.bis);
  const heute = berlinTag(jetzt);
  if (!bis || !heute || bis >= heute) return false;   // le Leistungszeitraum court encore : rien n'est dû
  return !(anfragen || []).some((a) => a && a.key === box.key && a.status === "offen");
}

/** La demande ouverte doit-elle être relancée ? → le rang de la relance (1…MAX), sinon 0. `nochOffen(a)` : lnAnfrageNochOffen. */
export function anfrageErinnerungRang(a, jetzt, nochOffen = (x) => x && x.status === "offen") {
  if (!a || !a.id || !nochOffen(a)) return 0;
  const m = Number(a.mahnungen) || 0;
  if (m >= MAX_MAHNUNGEN) return 0;
  const letzte = zeit(a.letzteMahnung) ?? zeit(a.createdAt);
  if (letzte == null || zeit(jetzt) - letzte < ERINNERN_TAGE * TAG_MS) return 0;
  return m + 1;
}

/**
 * Les actions à vormerken maintenant, et celles du registre qui n'ont plus de raison (entfallen).
 * → { neu: [{ art, schluessel, titel, grund, daten, box?, anfrage? }], entfallen: [{ id, grund }] }
 * `offen` : les lignes « vorgemerkt » du registre (ln_autopilot_heute : einspruch_offen + faellig).
 */
export function lnAutopilotPlanen({ boxen = [], anfragen = [], offen = [], jetzt = new Date(), nochOffen } = {}) {
  const neu = [];
  for (const box of boxen || []) {
    if (!boxBrauchtErstanforderung(box, anfragen, jetzt)) continue;
    const titel = `LN anfordern · ${txt(box.title) || "Baustelle"}`.slice(0, 200);
    neu.push({ art: ART.erst, schluessel: schluesselSauber(`erst:${box.key}`), titel,
      grund: `Leistungszeitraum bis ${deDatum(box.bisD || box.bis)} vorbei, noch kein Leistungsnachweis und keine Anforderung`,
      daten: { box: txt(box.key), baustelle: txt(box.title).slice(0, 120) }, box });
  }
  for (const a of anfragen || []) {
    const rang = anfrageErinnerungRang(a, jetzt, nochOffen);
    if (!rang) continue;
    neu.push({ art: ART.erinnern, schluessel: schluesselSauber(`erinnern:${a.id}:${rang}`),
      titel: `LN-Erinnerung ${rang} · ${txt(a.titel) || "Baustelle"}`.slice(0, 200),
      grund: `Angefordert, seit ${ERINNERN_TAGE} Tagen kein Leistungsnachweis — ${rang}. Erinnerung an die Zuständigen`,
      daten: { anfrage: txt(a.id), box: txt(a.key), rang }, anfrage: a });
  }
  const entfallen = [];
  const anfrageVon = new Map((anfragen || []).filter(Boolean).map((a) => [txt(a.id), a]));
  const boxVon = new Map((boxen || []).filter(Boolean).map((b) => [txt(b.key), b]));
  for (const v of offen || []) {
    if (!v || v.stand !== "vorgemerkt") continue;
    const d = v.daten || {};
    if (v.art === ART.erinnern) {
      const a = anfrageVon.get(txt(d.anfrage));
      if (!a || !(nochOffen ? nochOffen(a) : a.status === "offen")) entfallen.push({ id: v.id, grund: "Leistungsnachweis eingegangen oder Anforderung geschlossen" });
    } else if (v.art === ART.erst) {
      const b = boxVon.get(txt(d.box));
      if (b && !boxBrauchtErstanforderung(b, anfragen, jetzt)) entfallen.push({ id: v.id, grund: "Leistungsnachweis eingegangen oder bereits angefordert" });
    }
  }
  return { neu, entfallen };
}

/** Pour l'exécution : la box / la demande vivante d'une ligne échue du registre (null : plus rien à faire). */
export function ausfuehrungsZiel(v, { boxen = [] } = {}) {
  const d = (v && v.daten) || {};
  if (!v) return null;
  if (v.art === ART.erst || v.art === ART.erinnern) {
    const key = txt(d.box);
    const box = (boxen || []).find((b) => b && txt(b.key) === key) || null;
    return box ? { box } : null;
  }
  return null;
}

/** « in 5 Std. », « in 40 Min. » — jamais un horodatage brut. */
export function restText(faelligAb, jetzt = Date.now()) {
  const t = Date.parse(faelligAb || "");
  if (!Number.isFinite(t)) return "";
  const min = Math.max(0, Math.round((t - jetzt) / 60000));
  return min >= 60 ? `in ${Math.round(min / 60)} Std.` : `in ${min} Min.`;
}
