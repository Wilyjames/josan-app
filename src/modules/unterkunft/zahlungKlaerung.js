// ============================================================
//  30.11.2026 · VAGUE 3, LOT F4 ③ (C17) — UN LOYER « IN KLÄRUNG » A UN DÉCIDEUR.
//
//  Constat (train53 @264be35ca3) : « In Klärung » est une DÉCISION posée et levée
//  explicitement (repository.js, `klaerung`), avec son motif au Verlauf. Mais :
//   · la cloche « Miete fällig / überfällig » (UnterkunftUebersicht) ne sonne que sur
//     Fällig / Überfällig — une échéance mise « In Klärung » la fait TAIRE ;
//   · et rien ne sonne à sa place : personne n'apprend qu'une Klärung attend, ni
//     pourquoi. Le circuit s'arrête sur l'état.
//
//  CE QUE FAIT CE MODULE (clé read_from["unterkunft:zahlung_klaerung_1130"], AUS) :
//   · mise « In Klärung » → UNE cloche `unterkunft_zahlung_klaerung` chez le décideur
//     (dispo:chefin, la Geschäftsführung, qui décide du logement — C17 — et qui peut
//     lever la Klärung : droit d'écriture « unterkunft » et vue « unterkunft »), avec le
//     mois, la maison et le motif ; id déterministe par échéance ;
//   · « geklärt » → cette cloche est retirée (retrait logique, jamais de DELETE) ;
//   · l'instant de la mise en Klärung (`daten.seit`, et le jour dans le texte) fait de
//     chaque Klärung un avis NEUF : sous glocke:keine_auferstehung_1064 (AN), une seconde
//     Klärung de la même échéance, au même motif, n'est donc pas avalée comme une
//     réémission identique de la cloche retirée.
//  Rien d'autre : aucun montant n'est écrit, la ligne de paiement ne change pas de forme.
//  AUS (absente / autre valeur / carte illisible) : rien n'est envoyé ni retiré.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { clean } from "../../lib/format.js";

export const ZAHLUNG_KLAERUNG_SCHALTER = "unterkunft:zahlung_klaerung_1130";
export const ZAHLUNG_KLAERUNG_TYP = "unterkunft_zahlung_klaerung";
/** Le profil qui décide d'une Klärung de loyer. */
export const ZAHLUNG_KLAERUNG_ENTSCHEIDER = "chefin";

/** Seule la valeur "an" allume ; toute erreur de lecture = AUS. */
export function zahlungKlaerungAn() { try { return schalterAn(ZAHLUNG_KLAERUNG_SCHALTER) === true; } catch { return false; } }

export const zahlungKlaerungGlockeId = (zahlungId) => "uk-zahlung-klaerung:" + clean(zahlungId);

const monatDe = (m) => String(m || "").replace(/^(\d{4})-(\d{2})(?:-\d{2})?$/, "$2.$1");

/** La cloche au décideur, pure, ou null (échéance sans id). */
export function zahlungKlaerungGlocke({ zahlung, haus = null, grund = "", seit = "" } = {}) {
  const id = clean(zahlung && zahlung.id);
  if (!id) return null;
  const wo = clean(haus && haus.name) || monatDe(zahlung.monat) || "—";
  const g = clean(grund);
  const t = clean(seit);
  const tagDe = /^\d{4}-\d{2}-\d{2}/.test(t) ? t.slice(0, 10).replace(/^(\d{4})-(\d{2})-(\d{2})$/, "$3.$2.$1") : "";
  return {
    id: zahlungKlaerungGlockeId(id),
    an: "dispo:" + ZAHLUNG_KLAERUNG_ENTSCHEIDER,
    typ: ZAHLUNG_KLAERUNG_TYP,
    prioritaet: "wichtig",
    titel: `Miete in Klärung: ${wo}`,
    text: `${monatDe(zahlung.monat) || "—"}${g ? ` · ${g}` : ""}${tagDe ? ` (seit ${tagDe})` : ""} — bitte entscheiden und in der Unterkunft „geklärt“ setzen.`,
    ziel: { view: "unterkunft" },
    daten: { zahlungId: id, monat: clean(zahlung.monat) || null, seit: t || null },
  };
}

/** Le geste, appelé par `klaerung` APRÈS l'écriture : sous AN, sonne (an) ou retire (aus).
 *  `hausLesen` : lecture paresseuse de la maison (AUS : jamais appelée) ;
 *  `senden` / `zurueckziehen` : les files du module. Ne lève jamais. */
export async function zahlungKlaerungMelden({ an, zahlung, hausLesen = null, grund = "", seit = "", senden, zurueckziehen } = {}) {
  if (!zahlungKlaerungAn() || !zahlung) return null;
  try {
    if (an) {
      let haus = null;
      try { haus = hausLesen ? await hausLesen() : null; } catch { haus = null; }
      const n = zahlungKlaerungGlocke({ zahlung, haus, grund, seit: seit || new Date().toISOString() });
      if (n && senden) await senden(n);
      return n;
    }
    if (zurueckziehen) await zurueckziehen(zahlungKlaerungGlockeId(zahlung.id));
  } catch (e) { console.warn("[unterkunft] Klärung-Glocke", e); }
  return null;
}
