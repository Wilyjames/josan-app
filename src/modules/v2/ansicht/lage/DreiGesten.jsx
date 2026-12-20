// ============================================================
//  V2 · LAGE · DreiGesten.jsx (C3 ordre n°70, L3, 20.12.2026) — concept 2.2 (l.147-153) : la bannière des heures à
//  examiner porte trois gestes, « Voir les vacations » (Offene Schichten, déjà là), « Überfällige filtern » et « Stornos finden ».
//  Une Schicht annulée sort du besoin net à sa date d'effet et reste visible dans la réconciliation ; une Schicht travaillée
//  sans confirmation garde la chaîne des preuves, avec une anomalie explicite.
//  Clé fix:v2_lage_drei_gesten_1220 : AUS → chaque aide rend la valeur d'avant (null, « Überfällige », la date brute), à l'octet.
//  Classes existantes seulement (v2e-knopf, v2l-offen, v2l-leer, v2e-leise) : aucun CSS neuf. Fiche :
//  docs/schalter/fix-v2-lage-drei-gesten-1220.md. Aucun nom, aucun motif d'absence (seul « Storniert » est lu), aucune paie.
// ============================================================
import { tt } from "../../../../i18n.js";
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { anzeigeDatum } from "../../zeit/anzeigeDatum.js";
import { mitGesten } from "./dreiGesten1220.js";

export const V2_LAGE_DREI_GESTEN = "fix:v2_lage_drei_gesten_1220";
export const dreiGestenAn = () => { try { return schalterAn(V2_LAGE_DREI_GESTEN) === true; } catch { return false; } };

/** Le résultat de offeneSchichten, complété par les gestes quand la clé est AN (AUS : le même objet). */
export const gestenOffen = (offen, einsaetze) => mitGesten(offen, einsaetze, { an: dreiGestenAn() });

/** Le libellé du geste « Überfällige » : AN → « Überfällige filtern ». */
export const ueberfaelligWort = () => (dreiGestenAn() ? "Überfällige filtern" : "Überfällige");

/** La date d'une Schicht dans les listes : AN → TT.MM.JJJJ ; AUS → la valeur brute, comme avant. */
export const schichtDatum = (iso) => (dreiGestenAn() ? anzeigeDatum(iso) : iso);

/** Le geste « Stornos finden » (AN seulement). */
export function stornoKnopfDazu({ offen, liste69, setListe69 }) {
  if (!dreiGestenAn()) return null;
  const n = offen && offen.gelesen && Array.isArray(offen.storniert) ? offen.storniert.length : null;
  return (
    <button type="button" className="v2e-knopf" aria-pressed={liste69 === "storniert"} data-geste="v2l-stornos" disabled={n == null}
      title={n == null ? tt("Offene Schichten noch nicht gelesen") : undefined} onClick={() => setListe69(liste69 === "storniert" ? null : "storniert")}>
      {tt("Stornos finden")}{n == null ? "" : ` · ${n}`}
    </button>
  );
}

/** La liste des Stornos et la réconciliation avec le plan d'origine (AN, geste « Stornos finden » actif). */
export function stornoListeDazu({ offen, liste69 }) {
  if (!dreiGestenAn() || liste69 !== "storniert" || !offen || !offen.gelesen || !Array.isArray(offen.storniert)) return null;
  const p = offen.abgleich;
  return (
    <div data-v2l-liste69="storniert">
      <p className="v2e-leise" data-v2l-abgleich="">{tt("Plan ursprünglich")}: {p.ursprung} · {tt("storniert")}: {p.storniert} · {tt("Nettobedarf")}: {p.netto}</p>
      {offen.storniert.length ? <ul className="v2l-offen">{offen.storniert.map((s, i) => (
        <li key={`${s.id}-${i}`}><span>{anzeigeDatum(s.iso)} · {tt("Baustelle")} {s.baustelle}</span><span>{s.stunden} · <b>{tt("storniert")}</b> · {tt("nicht im Nettobedarf ab")} {anzeigeDatum(s.iso)} · {tt("Zeitpunkt der Stornierung nicht gelesen")}</span></li>))}</ul>
        : <p className="v2l-leer">{tt("Keine stornierte Schicht.")}</p>}
    </div>
  );
}

/** L'anomalie d'une Schicht ouverte travaillée sans confirmation (AN), avec la chaîne des preuves. */
export function anomalieDazu(s) {
  if (!dreiGestenAn() || !s || !s.anomalie) return null;
  return <> · <b data-v2l-anomalie="">{tt("Anomalie: gearbeitet ohne vorherige Bestätigung")}</b> · {tt(s.kette)}</>;
}
