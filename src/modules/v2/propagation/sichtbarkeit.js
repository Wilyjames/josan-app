// ============================================================
//  V2 · R-C vague 2 — §16.5 DROITS, CONFIDENTIALITÉ ET AUDIT DES VERDICTS. Clé concept:v2_propagation_1216 (AUS).
//  PUR. Aucun droit n'est CRÉÉ ici (concept 11 : « il ne crée aucune permission ») : on RÉDUIT ce qu'un verdict
//  montre selon le profil du lecteur ; le contrôle final reste celui du serveur (RLS, porte du module).
//
//  Règles :
//   · Une ressource engagée sur un site INVISIBLE au lecteur : « Auf diesem Zeitfenster nicht verfügbar », sans site,
//     sans personne. Sans service capable de vérifier le conflit global : « zu bestätigen ».
//   · Santé et paie restent INVISIBLES : aucun motif, aucun montant, aucune donnée de la liste protégée du serveur
//     (`GESCHUETZT`, zwillingZustand/zustand.js:19, recopiée) — pas même son existence pour un autre profil.
//   · Les identifiants de personnes et de profils ne sortent que vers la Leitung (Disposition, direction, Teamleiter).
//   · Un montant ne sort que vers les profils Geld, et jamais par personne : un agrégat de moins de 3 éléments est
//     « nicht freigegeben » (aucune différence entre variantes ne révèle une donnée individuelle, R32).
//   · Une suppléance expirée retire l'accès, y compris par un lien enregistré, un export ou l'assistant (R30) :
//     les trois passent par la MÊME fonction.
//   · Audit : qui (profil), quoi (empreinte du verdict), quand, quel geste — aucun nom, aucun contenu.
// ============================================================
import { fnv64 } from "../kern/verdikt.js";   /* n°100 ma-weg-direkt : chemin direct, pas le barrel (cause d9b12c520f : la hülle d App.jsx passe par ZuordnungBestaetigen1220.jsx) */ import { rechtOderListe1219 } from "../../../lib/rollenRecht1219.js"; import { kanalErlaubt } from "./kanal1220.js"; export { kanalSicht, V2_SICHT_KANAL, v2SichtKanalAn, NICHT_VERFUEGBAR } from "./kanal1220.js";   // fix:rollen_recht_1219 (AUS : GELD_PROFILE.includes) ; concept:v2_sicht_kanal_1220 (lot 19)

/** Liste protégée du serveur (zwillingZustand/zustand.js:19), servie à ses seuls titulaires. */
export const GESCHUETZT = Object.freeze(["lohn_ist_abweichung", "monat_nicht_abschliessbar", "lohn_abrechnung_ungesehen", "abwesenheit_offen", "lohn_pruefung", "krankmeldung"]);
export const LEITUNG = Object.freeze(["chefin", "einsatzleiter", "teamleiter"]);
export const GELD_PROFILE = Object.freeze(["chefin", "statistiker", "projektmanager"]);
/** Qui voit le DÉTAIL d'un domaine (les autres ne voient que l'état). */
export const DETAIL = Object.freeze({
  fahrzeug: ["fuhrpark", "fahrgemeinschaft", "einsatzleiter", "chefin"],
  bett: ["unterkunft", "einsatzleiter", "chefin"],
  material: ["material", "einsatzleiter", "chefin"],
  buero: ["teamleiter", "chefin", "einsatzleiter"],
  personal: ["einsatzleiter", "teamleiter", "chefin"],
});
export const MIN_AGGREGAT = 3;

const PRIVAT = /krank|arzt|attest|diagnos|gesund|lohn|gehalt|abrechnung|urlaub/i;
const PERSONEN_FELDER = ["traeger", "vertreter", "abwesend", "personIds", "betroffenePersonen"];
const GELD_FELDER = /betrag|kosten|euro|preis|lohn/i;
const txt = (v) => (v == null ? "" : String(v)).trim();

/** Le lecteur a-t-il accès maintenant ? Accès propre, ou par une suppléance valide à `jetzt` (minutes). */
export function zugriff({ profil, eigeneProfile = [], vertretung = null } = {}, jetzt) {
  if (eigeneProfile.includes(profil)) return { ok: true, weg: "eigen" };
  if (vertretung && vertretung.profil === profil && Number.isInteger(jetzt)
    && jetzt >= vertretung.von && (vertretung.bis == null || jetzt < vertretung.bis)) return { ok: true, weg: "vertretung" };
  return { ok: false, weg: vertretung && vertretung.profil === profil ? "vertretung_abgelaufen" : "kein_recht" };
}

/** Un agrégat de montants, publiable seulement s'il couvre au moins MIN_AGGREGAT éléments. */
export function aggregat(werte = [], profil) {
  if (!rechtOderListe1219("sonder.v2_betraege_sehen", profil, GELD_PROFILE)) return { wert: null, text: "nicht freigegeben" };
  const l = (Array.isArray(werte) ? werte : []).filter((x) => Number.isFinite(x));
  if (l.length < MIN_AGGREGAT) return { wert: null, text: "nicht freigegeben" };
  return { wert: Math.round(l.reduce((a, b) => a + b, 0) * 100) / 100, anzahl: l.length };
}

/**
 * Ce qu'un profil voit d'un verdict. `kanal` : "ansicht" | "export" | "assistent" — même filtre pour les trois.
 * @param {object} v        Verdikt (format du contrat + extras R-C)
 * @param {object} leser    { profil, sichtbareBaustellen?: string[]|null (null = toutes), zugriff?: {ok} }
 * @param {object} kontext  { baustelle?: string, art?: string (type de fait d'origine) }
 */
export function verdiktFuer(v, leser = {}, kontext = {}) {
  const profil = txt(leser.profil);
  if (!v || !profil || (leser.zugriff && leser.zugriff.ok === false)) return null;
  if (GESCHUETZT.includes(txt(kontext.art))) return null;   // pas même son existence
  const basis = { id: v.id, zustand: v.zustand, kopie: true };
  const bm = leser.baustellen instanceof Map ? leser.baustellen : null;   // concept:v2_sicht_baustelle_1220 : l'index en Map (posé par la porte, clé AN seulement)
  const sichtbar = bm ? (!txt(kontext.baustelle) || bm.has(txt(kontext.baustelle).toLowerCase())) : (!Array.isArray(leser.sichtbareBaustellen) || !txt(kontext.baustelle)
    || leser.sichtbareBaustellen.some((b) => txt(b).toLowerCase() === txt(kontext.baustelle).toLowerCase()));
  if (!sichtbar && bm) {   // AN : ni l'id (il porte la référence), ni l'état du chantier caché
    return { id: fnv64(txt(v.id)), zustand: "zu_bestaetigen", kopie: true, gruende: [{ code: "NICHT_SICHTBAR", text: "Auf diesem Zeitfenster nicht verfügbar", quelle: null }], fehlend: [], quellen: {} };
  }
  if (!sichtbar) {
    return { ...basis, zustand: v.zustand === "bereit" ? "bereit" : "zu_bestaetigen",
      gruende: [{ code: "NICHT_SICHTBAR", text: "Auf diesem Zeitfenster nicht verfügbar", quelle: null }], fehlend: [], quellen: {} };
  }
  const detail = (DETAIL[v.domaene] || []).includes(profil);
  const gruende = (v.gruende || []).filter((g) => !PRIVAT.test(`${g.code} ${g.text}`)).map((g) => ({ code: g.code, text: g.text, quelle: g.quelle }));
  const out = { ...basis, domaene: v.domaene, engagementId: v.engagementId,
    gruende: detail ? gruende : gruende.slice(0, 1).map((g) => ({ ...g, text: g.text.split(":")[0] })),
    fehlend: detail ? (v.fehlend || []).map((f) => ({ ...f })) : [],
    quellen: Object.fromEntries(Object.entries(v.quellen || {}).filter(([k]) => !PRIVAT.test(k))) };
  if (detail) for (const [k, w] of Object.entries(v)) {
    if (k in out || ["id", "zustand", "kopie"].includes(k)) continue;
    if (PERSONEN_FELDER.includes(k) && !LEITUNG.includes(profil)) continue;
    if (GELD_FELDER.test(k)) continue;   // aucun montant dans un verdict ; le coût passe par `aggregat`
    out[k] = w;
  }
  return out;
}

/** La même règle pour la vue, l'export et l'assistant (R31) : une seule porte. */
export const fuerKanal = (v, leser, kontext, kanal = "ansicht") => (kanalErlaubt(kanal) ? verdiktFuer(v, leser, kontext) : null);   // concept:v2_sicht_kanal_1220 : AN, + « verlauf » (historique) ; AUS : les trois d'hier

/** Une ligne d'audit : jamais un nom, jamais un contenu. */
export function auditEintrag({ profil, verdiktId, geste, jetzt } = {}) {
  if (!txt(profil) || !txt(verdiktId) || !Number.isInteger(jetzt)) return null;
  return Object.freeze({ wer: { profil: txt(profil) }, was: fnv64(txt(verdiktId)), geste: txt(geste) || "gelesen", wann: jetzt });
}

/**
 * §16.5 (clé concept:v2_zuordnung_bestaetigen_1220) — ce qu'un profil voit d'une proposition « zu_bestaetigen » : seulement la
 * Leitung (identifiants de personnes/profils → Leitung, règle ci-dessus). Jamais l'identifiant d'événement (il contient la
 * référence de l'objet) : une clé courte (empreinte) et la phrase fixe. → [{ schluessel, grund }]
 */
export function zuordnungFuer(vorschlaege = [], profil) {
  if (!LEITUNG.includes(txt(profil))) return [];
  return (Array.isArray(vorschlaege) ? vorschlaege : []).filter((v) => v && v.stand === "zu_bestaetigen" && txt(v.a) && txt(v.b))
    .map((v) => ({ schluessel: fnv64([txt(v.a), txt(v.b)].sort().join("|")), grund: "Nur ähnlicher Text — Zuordnung bitte bestätigen" }));
}

// ------------------------------------------------------------
//  LOT concept:v2_sicht_audit_1220 (n°105, lot 17, compte 3, 20.12.2026) — §16.5 : « vérifier l'habilitation au chargement, à la
//  relecture du dossier et à l'exécution » ; le journal des lectures. AJOUT seulement : rien de ce qui précède ne change.
//  La ligne envoyée au serveur passe par auditEintrag, puis perd `wer` : le serveur pose LUI-MÊME l'identifiant de profil
//  (auth.uid()) ; le client n'envoie ni profil, ni nom, ni contenu — seulement l'empreinte de ce qui a été lu, le geste, le canal.
// ------------------------------------------------------------
export const SICHT_KANAELE = Object.freeze(["ansicht", "export", "assistent"]);
export const SICHT_GESTEN = Object.freeze(["dossier_gelesen", "verdikt_gelesen", "export", "assistent"]);

/** La ligne du journal à envoyer : { was (empreinte), geste, kanal, wann } ; null si incomplète, geste ou canal inconnu. */
export function sichtAuditZeile({ profil, verdiktId, geste, kanal = "ansicht", jetzt } = {}) {
  if (!SICHT_KANAELE.includes(kanal) || !SICHT_GESTEN.includes(txt(geste))) return null;
  const a = auditEintrag({ profil, verdiktId, geste, jetzt });
  return a ? Object.freeze({ was: a.was, geste: a.geste, kanal, wann: a.wann }) : null;
}

/** fuerKanal, et UNE ligne de journal si la clé est AN et que le lecteur voit le verdict. AUS : fuerKanal, rien d'autre. */
export function fuerKanalMitAudit(v, leser, kontext, kanal = "ansicht", { an = () => false, melden = null, jetzt } = {}) {
  const out = fuerKanal(v, leser, kontext, kanal);
  let ja = false;
  try { ja = an() === true; } catch { ja = false; }
  if (ja && out && typeof melden === "function") {
    const z = sichtAuditZeile({ profil: leser && leser.profil, verdiktId: v && v.id, geste: kanal === "ansicht" ? "verdikt_gelesen" : kanal, kanal, jetzt });
    if (z) { try { melden(z); } catch { /* le journal ne bloque jamais la lecture */ } }
  }
  return out;
}
