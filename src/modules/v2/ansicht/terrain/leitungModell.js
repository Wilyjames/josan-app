// ============================================================
//  V2-TERRAIN · leitungModell.js — LES VERDICTS DU JOUR EN CARTES, AU TÉLÉPHONE (Einsatzleiter, Teamleiter en déplacement).
//  Entrée : les verdicts que la Lage montre déjà (même liste, même id `v2·xxxx` — CONTRAT §2), copie ou réels (datenWahl).
//  Sortie : une carte par Einsatz du jour, le plus grave d'abord ; une phrase (la première raison), les sources non lues,
//  ce qui manque. Jamais un coût, jamais le motif privé d'une absence (10.5, 1.3) : une raison qui en parle devient
//  « Eine Person ist nicht verfügbar ». PUR.
// ============================================================
import { berlinMinuten, plusTage, ueberlappt, istIsoTag } from "../../kern/zeit.js";

const RANG = { nicht_moeglich: 0, zu_bestaetigen: 1, bereit: 2 };
export const WORT = Object.freeze({ bereit: "bereit", zu_bestaetigen: "zu bestätigen", nicht_moeglich: "nicht möglich" });
const PRIVAT = /krank|urlaub|abwesen|arzt|privat|attest|kur\b|elternzeit|mutterschutz|pflege/i;
const GELD = /€|eur\b|kosten|preis/i;

/** Une raison dite au téléphone de la Leitung : sans motif privé, sans montant. */
export function grundOeffentlich(text) {
  const t = String(text || "").trim();
  if (!t) return "";
  if (PRIVAT.test(t)) return "Eine Person ist nicht verfügbar";
  if (GELD.test(t)) return "";
  return t;
}

/** Le jour de Berlin [00:00, 24:00) en minutes, ou null. */
export function tagSegment(iso) {
  if (!istIsoTag(iso)) return null;
  const von = berlinMinuten(iso, "00:00"), bis = berlinMinuten(plusTage(iso, 1), "00:00");
  return Number.isFinite(von) && Number.isFinite(bis) && bis > von ? { von, bis } : null;
}

/**
 * @param verdikte  [{ id, kurz, zustand, baustelle, gruende[], fehlend[], quellen{}, segment?, tag?, team? }]
 * @param heute     jour ISO de Berlin ; un verdict qui porte un segment hors de ce jour n'est pas une carte « du jour ».
 *                  Sans segment (copie de référence) : gardé, la copie le dit.
 * @param jetzt     minute de maintenant : une Schicht finie n'est plus jugée (24.12). Sans elle : comme avant.
 * → { karten[], zaehlung: { nicht_moeglich, zu_bestaetigen, bereit }, leer }
 */
export function heuteKarten(verdikte = [], { heute = null, jetzt = null } = {}) {
  const tag = tagSegment(heute);
  const amTag = (Array.isArray(verdikte) ? verdikte : [])
    .filter((v) => v && v.id && v.zustand in RANG)
    .filter((v) => !(tag && v.segment && Number.isFinite(v.segment.von) && !ueberlappt(v.segment, tag)));
  const laufend = amTag.filter((v) => !(Number.isFinite(jetzt) && v.segment && Number.isFinite(v.segment.bis) && v.segment.bis <= jetzt));
  const karten = laufend.map((v) => {
      const gruende = (Array.isArray(v.gruende) ? v.gruende : []).map(grundOeffentlich).filter(Boolean);
      const nichtGelesen = Object.entries(v.quellen || {}).filter(([, s]) => s !== "gelesen").map(([k]) => k);
      const satz = gruende[0] || (v.zustand === "bereit" ? "Alle Pflichtquellen gelesen, alle Posten besetzt." : nichtGelesen.length ? `Daten fehlen: ${nichtGelesen.join(", ")}` : "Noch zu klären.");
      return {
        id: v.id, kurz: v.kurz || "", zustand: v.zustand, wort: WORT[v.zustand], baustelle: String(v.baustelle || "—"),
        zeit: String(v.tag || ""), team: String(v.team || ""), satz, weitere: Math.max(0, gruende.length - 1),
        fehlend: (Array.isArray(v.fehlend) ? v.fehlend : []).map(String), nichtGelesen,
        von: v.segment && Number.isFinite(v.segment.von) ? v.segment.von : null,
      };
    })
    .sort((a, b) => (RANG[a.zustand] - RANG[b.zustand]) || ((a.von ?? 0) - (b.von ?? 0)) || (a.baustelle < b.baustelle ? -1 : 1));
  const zaehlung = { nicht_moeglich: 0, zu_bestaetigen: 0, bereit: 0 };
  for (const k of karten) zaehlung[k.zustand] += 1;
  return { karten, zaehlung, leer: karten.length === 0, vorbei: amTag.length - laufend.length };
}

/** « 1 nicht möglich · 1 zu bestätigen » — le plus grave d'abord ; un état absent n'est pas dit. */
export function zaehlungText(z = {}) {
  return ["nicht_moeglich", "zu_bestaetigen", "bereit"].filter((k) => z[k]).map((k) => `${z[k]} ${WORT[k]}`).join(" · ");
}
