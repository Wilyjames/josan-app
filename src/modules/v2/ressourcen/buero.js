// ============================================================
//  V2 · R-C — BÜRO : TITULAIRE ET SUPPLÉANT D'UNE FONCTION À UNE DATE (concept 5.1 « Fonction de bureau », 7.3
//  « Bureau », 8.3 « Capacité de suppléance », 11.2, R29). Clé concept:v2_ressourcen_1216 (AUS).
//
//  ADAPTÉ À L'APP : la journée d'une fonction est DÉJÀ jugée par le serveur (Vertretungsplan, migration
//  tagesbericht_vertretung, projeté par `planProjizieren` de tagesbericht/vertretungQuelle.js) : une cellule
//  « gehalten » (le titulaire tient), « vertreten » (un remplaçant tient, avec son rang) ou « ungedeckt »
//  (personne ; ou deux titulaires sans « geteilt » = konflikt). Ce fichier ne refait pas ce calcul : il le traduit
//  en Verdikt, avec les suppléants connus (`raenge`) et les absences (`fenster`) — sans jamais un motif d'absence.
//   · gehalten → bereit ; vertreten → bereit (« in Vertretung, Rang n ») ;
//   · ungedeckt → nicht_moeglich, sauf konflikt → zu_bestaetigen (deux titulaires à départager) ;
//   · aucune cellule pour ce jour (hors des 62 jours lus, jour non ouvré, fonction pas en vigueur) → zu_bestaetigen,
//     « Daten fehlen » ; plan non lu → zu_bestaetigen.
//  La capacité du relais (durée de traitement) n'existe pas dans l'app : « nicht gemessen » (concept 11.2 : une
//  durée ne se déduit pas d'un nombre de règles).
//  PUR.
// ============================================================
import { ZUSTAND, GELESEN, NICHT_GELESEN, verdikt, tagSegment, istIsoTag, datumDe } from "./kernBruecke.js";

export const DOMAENE_BUERO = "buero";

export const BUERO_TEXT = Object.freeze({
  GEHALTEN: "Inhaber hält die Funktion",
  VERTRETEN: "In Vertretung gehalten",
  UNGEDECKT: "Niemand hält die Funktion an diesem Tag",
  KONFLIKT: "Zwei Inhaber ohne geteilte Funktion — zu klären",
  KEINE_ZELLE: "Für diesen Tag liegt kein Vertretungsplan vor",
  NICHT_GELESEN: "Vertretungsplan nicht gelesen",
  KAPAZITAET: "Kapazität der Vertretung nicht gemessen",
  VERTRETER: "Bekannte Vertreter",
});

const text = (s) => String(s == null ? "" : s).trim();

/**
 * @param {object} a
 * @param {string} a.funktionId
 * @param {string} a.datum        ISO (jour local Berlin)
 * @param {object|null} a.plan    la projection `planProjizieren(...)` ; `null` = non lue
 * @param {string} [a.engagementId]  défaut `buero:<funktionId>`
 * → Verdikt (avec `inhaber`, `vertreter`, `abwesend` en identifiants de profil, jamais un motif)
 */
export function bueroPruefen({ funktionId, datum, plan = null, engagementId = null, quellen = {} } = {}) {
  const fid = text(funktionId), tag = text(datum).slice(0, 10);
  const eid = engagementId || `buero:${fid}`;
  const segment = istIsoTag(tag) ? tagSegment(tag) : { von: 0, bis: 1 };   // date illisible : id fixe, verdict « zu_bestaetigen » plus bas
  const q = { ...quellen, vertretungsplan: plan && typeof plan === "object" ? GELESEN : NICHT_GELESEN };
  const gruende = [], fehlend = [];
  let zustand;
  const zeile = plan && Array.isArray(plan.funktionen) ? plan.funktionen.find((f) => f && f.funktion_id === fid) : null;
  const zelle = zeile && zeile.zellen ? zeile.zellen[tag] : null;
  const vertreter = (plan && Array.isArray(plan.raenge) ? plan.raenge : []).filter((r) => r && r.funktion_id === fid)
    .sort((a, b) => (a.rang == null) - (b.rang == null) || (a.rang || 0) - (b.rang || 0)).map((r) => ({ profilId: r.profil_id, rang: r.rang }));
  const abwesend = (plan && Array.isArray(plan.fenster) ? plan.fenster : [])
    .filter((f) => f && f.von <= tag && (!f.bis || f.bis >= tag)).map((f) => f.profil_id);
  const traeger = zelle && Array.isArray(zelle.traeger) ? zelle.traeger : [];
  if (!istIsoTag(tag)) {
    zustand = ZUSTAND.ZU_BESTAETIGEN;
    gruende.push({ code: "BUERO_DATUM", text: "Daten fehlen: Datum unlesbar.", quelle: "bedarf" });
  } else if (!plan) {
    zustand = ZUSTAND.ZU_BESTAETIGEN;
    gruende.push({ code: "BUERO_NICHT_GELESEN", text: BUERO_TEXT.NICHT_GELESEN, quelle: "vertretungsplan" });
  } else if (!zelle) {
    zustand = ZUSTAND.ZU_BESTAETIGEN;
    gruende.push({ code: "BUERO_KEINE_ZELLE", text: `${BUERO_TEXT.KEINE_ZELLE} (${datumDe(tag)}). Daten fehlen: Vertretungsplan für diesen Tag.`, quelle: "vertretungsplan" });
  } else if (zelle.art === "gehalten") {
    zustand = ZUSTAND.BEREIT;
    gruende.push({ code: "BUERO_GEHALTEN", text: BUERO_TEXT.GEHALTEN, quelle: "vertretungsplan" });
  } else if (zelle.art === "vertreten") {
    zustand = ZUSTAND.BEREIT;
    const r = traeger[0] && traeger[0].rang;
    gruende.push({ code: "BUERO_VERTRETEN", text: `${BUERO_TEXT.VERTRETEN}${r ? ` (Rang ${r})` : ""}`, quelle: "vertretungsplan" });
  } else if (zelle.konflikt === true) {
    zustand = ZUSTAND.ZU_BESTAETIGEN;
    gruende.push({ code: "BUERO_KONFLIKT", text: BUERO_TEXT.KONFLIKT, quelle: "vertretungsplan" });
  } else {
    zustand = ZUSTAND.NICHT_MOEGLICH;
    gruende.push({ code: "BUERO_UNGEDECKT", text: BUERO_TEXT.UNGEDECKT, quelle: "vertretungsplan" });
    fehlend.push({ funktion: fid, segment, anzahl: 1 });
  }
  if (plan) {
    gruende.push({ code: "BUERO_VERTRETER", text: `${BUERO_TEXT.VERTRETER}: ${vertreter.length || "keine"}`, quelle: "vertretungsplan" });
    gruende.push({ code: "BUERO_KAPAZITAET", text: BUERO_TEXT.KAPAZITAET, quelle: "vertretungsplan" });
  }
  return verdikt({ engagementId: eid, segment, domaene: DOMAENE_BUERO, zustand, gruende, fehlend, quellen: q,
    extra: { funktionId: fid, datum: tag, traeger: traeger.map((t) => ({ profilId: t.profil_id, rang: t.rang })), vertreter, abwesend } });
}
