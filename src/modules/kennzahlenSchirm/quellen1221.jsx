// ============================================================
//  C2-NICHT-GELESEN P8a (22.12.2026, compte 2) — clé fix:audit_kennzahlen_quellen_1221 (AUS par défaut).
//  Constat (NICHT-GELESEN-1221.md n° 57 à 62) : sous l'Audit-Mappe, « Lebendiges Unternehmen — Kennzahlen » dit « Nicht gemessen —
//  Quelle nicht gelesen » pour six indicateurs sur sept. Trois d'entre eux ont une source dans l'app :
//    · « Tage von der festgestellten Leistung bis zum akzeptierten LN » (règle validée par COORD2, 22.12 08:47Z) : du jour de la Schicht
//      à la date de la vérification (`pruefTs`) d'un LN accepté — WhatsApp et Excel, saisis déjà acceptés : leur date de saisie —, lu dans `state:ln` par le magasin de l'app. Accepté sans date : non
//      mesuré (la population le montre), jamais 0 jour. La RPC v2_ln_ruecklauf_lesen n'est pas utilisée : elle passe par schicht_id,
//      que les LN repris de `state:ln` ne portent pas ;
//    · « Rückgaben, Pflichten und Kontrollen in Verzug » : les Maßnahmen à échéance du registre des Nichtkonformitäten, par le
//      lecteur de la QM-Übersicht (audit/parcours.js `kennzahlenQuellen`) — même règle, même registre (déjà lu ici). L'écran dit
//      que seules les Maßnahmen sont comptées ;
//    · « Vorschläge: angenommen, geändert, vertagt, abgelehnt » : les reports et les refus motivés de la file de décisions
//      (Koordination, `entscheidungAufschuebe`, non retirés). « angenommen » et « geändert » ne sont enregistrés nulle part :
//      l'écran le dit (« keine Quelle »), jamais 0.
//  Les trois autres (Risiken, Pakete, Ergebnisse) n'ont aucune source : « keine Quelle », avec ce qu'il faudrait saisir. Une lecture refusée, en échec ou en cours : « nicht gemessen », jamais 0.
//  Clé AUS : rien n'est lu de plus, l'écran d'hier à l'octet. Aucune écriture.
// ============================================================
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { leseFehlerFuer } from "../../lib/leseFehler.js";
import { schalterAn } from "../../lib/schalterKarte.js";
import { KEINE_QUELLE } from "../../lib/keineQuelle1221.js";
import { useAbweichungenWelt } from "../audit/hooks.js";
import { kennzahlenQuellen } from "../audit/parcours.js";
import { koordinationRepository } from "../koordination/repository.js";
import { lnRepository } from "../ln/repository.js";
import { lnRecAkzeptiert, lnRecMitInhalt } from "../ln/logic.js";
import { berlinTagPlus } from "../../lib/dates.js";
import { kennzahlenSeite, nkFuerKennzahlen } from "./logik.js";

export const AUDIT_KENNZAHLEN_QUELLEN = "fix:audit_kennzahlen_quellen_1221";
export const quellenAn = () => { try { return schalterAn(AUDIT_KENNZAHLEN_QUELLEN) === true; } catch { return false; } };

const LN_KEY = "state:ln";
const STAND = new Set(["vertagt", "abgelehnt"]);
/** Les reports et refus de la file → la forme du moteur. Non lu → null. PUR. */
export function vorschlaegeAus(uebersicht) {
  if (!uebersicht || uebersicht.leseFehler || !Array.isArray(uebersicht.entscheidungAufschuebe)) return null;
  return uebersicht.entscheidungAufschuebe.filter((a) => a && !a.zurueckgezogen && STAND.has(a.art)).map((a) => ({ id: a.id, stand: a.art, grund: a.grund || null, zeit: a.zeit || null }));
}

/** Ce qu'il faudrait saisir pour que les trois indicateurs sans source deviennent mesurables (demande COORD2, 22.12 08:47Z). */
export const OHNE_QUELLE = Object.freeze({
  vorlauf: `${KEINE_QUELLE} — zu erfassen wäre: der Tag, an dem ein Risiko erkannt wurde, und seine Frist`,
  paket_dauer: `${KEINE_QUELLE} — zu erfassen wäre: Beginn und Ende der Vorbereitung je Nachweis-Paket`,
  ergebnisse: `${KEINE_QUELLE} — zu erfassen wäre: das beobachtete Ergebnis je Maßnahme (besser, gleich, schlechter)`,
});

const LN_TAG = /^(\d{2})\.(\d{2})-(\d{2})\.(\d{2})\.(\d{2})\|\d+\|([0-6])$/;
/** `state:ln` → [{ sid, festgestelltAm (jour de la Schicht), akzeptiertAm }]. Clé « <TT.MM-TT.MM.JJ>|<block>|<tag> ». Non lu → null. PUR. */
export function lnDeckungAus(ln) {
  if (!ln || typeof ln !== "object" || Array.isArray(ln)) return null;
  const out = [];
  for (const [key, rec] of Object.entries(ln)) {
    const m = LN_TAG.exec(key);
    if (!m || !lnRecMitInhalt(rec)) continue;                          // la « box » d'un Zeitraum, une coquille vide : pas une pièce
    const ende = `20${m[5]}-${m[4]}-${m[3]}`;                          // le dimanche de la semaine (l'année est la sienne)
    out.push({ sid: key, festgestelltAm: berlinTagPlus(ende, Number(m[6]) - 6), akzeptiertAm: lnRecAkzeptiert(rec) ? rec.pruefTs || (rec.st !== "geprueft" && rec.ts) || "ohne-datum" : null });
  }
  return out;
}

/** La page avec ses sources (pure). `nks`, `uebersicht`, `ln` : null = non lu. */
export function seiteMitQuellen({ nks = null, uebersicht = null, ln = null, schreibrechte = null, jetzt = null } = {}) {
  const quellen = {};
  const n = nkFuerKennzahlen(nks);
  if (n) { quellen.nichtkonformitaeten = n; quellen.rueckstaende = kennzahlenQuellen({ nks }).rueckstaende; }
  const v = vorschlaegeAus(uebersicht);
  if (v) quellen.vorschlaege = v;
  const l = lnDeckungAus(ln);
  if (l) quellen.lnDeckung = l;
  const seite = kennzahlenSeite({ quellen, matrixRoh: null, schreibrechte, jetzt });
  const zahl = (s) => v.filter((x) => x.stand === s).length;
  const zusatz = {
    rueckstaende: n ? "nur Maßnahmen aus Nichtkonformitäten" : null,
    vorschlaege: v ? `vertagt ${zahl("vertagt")} · abgelehnt ${zahl("abgelehnt")} · angenommen, geändert: ${KEINE_QUELLE}` : null,
  };
  return { ...seite, kennzahlen: seite.kennzahlen.map((k) => (zusatz[k.schluessel] ? { ...k, zusatz: zusatz[k.schluessel] } : k.nichtGemessen && OHNE_QUELLE[k.schluessel] ? { ...k, ohneQuelle: OHNE_QUELLE[k.schluessel] } : k)) };
}

export function KennzahlenMitQuellen({ drole, schreibrechte, Ansicht }) {
  const nks = useAbweichungenWelt();
  const q = useQuery({ queryKey: ["koordination", "kennzahlen1221", drole || ""], queryFn: () => koordinationRepository.uebersicht({ drole, akteur: null, schreibRechte: schreibrechte }) });
  const lnQ = useQuery({ queryKey: ["ln", "kennzahlen1221"], queryFn: async () => { const x = await lnRepository.list(); return leseFehlerFuer(LN_KEY) ? null : x; } });
  const ln = lnQ.isError || lnQ.data === undefined ? null : lnQ.data;
  const uebersicht = q.isError || q.data === undefined ? null : q.data;
  const seite = useMemo(() => seiteMitQuellen({ nks, uebersicht, ln, schreibrechte }), [nks, uebersicht, ln, schreibrechte]);
  return <Ansicht seite={seite} />;
}
