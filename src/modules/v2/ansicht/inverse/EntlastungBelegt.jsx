// ============================================================
//  V2 · ÉCRANS · inverse/EntlastungBelegt.jsx (C3 K-ENTLASTUNG-BELEGT, 19.12.2026) — concept 1.4 « critère directeur » :
//  sous chaque option de la Strategie sur le plan réel (InverseEcht, Geschäftsführung), QUELLES Schichten passeraient à
//  « bereit », QUAND, sous QUELLES conditions — jamais un gain affirmé. Moteur : versprechen/versprechen.js
//  `belegteEntlastung` (jusqu'ici sans appelant), ressources de l'option = ziel/strategie.js `einheiten` (les MÊMES que la
//  Strategie compte). Une Einstellung ou une Schulung n'est jamais bestätigt → toujours « Prüfhinweis », jamais « belegt ».
//  Clé concept:v2_entlastung_belegt_1219, livrée AUS (fiche docs/schalter/concept-v2-entlastung-belegt-1219.md) ; effet
//  seulement avec concept:v2_echte_daten_1217 AN. AUS : le composant rend null, rien n'est calculé.
//  Écran : aucun montant, aucun id, aucun nom de personne, aucun motif ; la Baustelle de la Schicht seulement ; « Std. »,
//  dates TT.MM.JJJJ (Europe/Berlin) ; une source non lue → « nicht gelesen ».
// ============================================================
import { mittelImHorizont, echtMitAllem, langzeitmieteEntlastung } from "./alleQuellen1224.js"; import { echteQuellen } from "./kriseReserve1222.js";   // JUMEAU-3 24.12 (zwilling:ziel_alle_quellen_1224 ; AUS : rien)
import { useMemo } from "react";
import { tt } from "../../../../i18n.js";
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { belegteEntlastung } from "../../versprechen/versprechen.js";
import { einheiten } from "../../ziel/strategie.js";
import { realZustand } from "../../ziel/lesen/realZustand.js";
import { sucheFuer } from "../haus/hausSchalter.js";
import { berlinMinuten, berlinTeile, plusTage, stundenText } from "../../kern/index.js";

export const V2_ENTLASTUNG_BELEGT = "concept:v2_entlastung_belegt_1219";
export const V2_ECHTE_DATEN = "concept:v2_echte_daten_1217";
export const entlastungBelegtAn = (karte = schalterAn) => {
  try { return karte(V2_ENTLASTUNG_BELEGT) === true && karte(V2_ECHTE_DATEN) === true; } catch { return false; }
};

const txt = (v) => (v == null ? "" : String(v)).trim();
const datum = (m) => { const t = berlinTeile(m); return `${t.tag.slice(8, 10)}.${t.tag.slice(5, 7)}.${t.tag.slice(0, 4)} ${t.uhr}`; };
const NICHT_GELESEN = "nicht gelesen";

/**
 * Le calcul, pur (aucune horloge : `heute` est donné), sur un état déjà lu.
 * @param o.mandat, o.zustand  comme ziel/strategie.js strategieVergleich (realZustand)
 * @param o.option { id, art, anzahl, verfuegbarAb (AAAA-MM-JJ) } — l'option telle que la Strategie la compte
 * @returns { gelesen, belegt (toujours false pour une personne fictive), minuten, schichten: [{ baustelle, von, bis }],
 *            verloren (nombre), offen (personnes non confirmées), quellenFehlen: [nom], text }
 */
export function entlastungAusZustand({ mandat: m = {}, zustand: z = {}, heute, horizontTage = 30, option, funktion = "", suche = sucheFuer(), mittel = null } = {}) {
  if (!option || !heute) return Object.freeze({ gelesen: false, text: NICHT_GELESEN });
  const von = berlinMinuten(heute, "00:00"), bis = berlinMinuten(plusTage(heute, horizontTage), "00:00");
  // même périmètre que ziel/strategie.js strategieVergleich : engagements du horizon, mandat réduit à ce horizon
  const imHorizont = (z.engagements || []).filter((e) => e.segment.von >= von && e.segment.von < bis);
  const ids = new Set(imHorizont.map((e) => e.engagementId));
  const mandat = { ...m, robustheit: [], geschuetzt: (m.geschuetzt || []).filter((x) => ids.has(x)), ziel: { neue: ((m.ziel && m.ziel.neue) || []).filter((x) => ids.has(x)) },
    hebel: m.hebel ? [...new Set([...m.hebel, "einstellung", "schulung", "miete"])] : undefined };
  const zustand = { ...z, engagements: imHorizont };
  const ressourcen = einheiten({ ...option, funktion: txt(funktion) }, bis);
  const r = belegteEntlastung({ mandat, zustand, aktionen: [{ id: txt(option.id), label: txt(option.art), ressourcen }], suche });
  const seg = new Map(imHorizont.map((e) => [e.engagementId, e]));
  const schichten = r.schichten.map((x) => { const e = seg.get(x.engagementId); const s = (e && e.segment) || {};
    return Object.freeze({ baustelle: txt(e && e.baustelle) && txt(e.baustelle) !== "—" ? txt(e.baustelle) : "eine Baustelle",
      von: Number.isInteger(s.von) ? datum(s.von) : NICHT_GELESEN, bis: Number.isInteger(s.bis) ? datum(s.bis) : NICHT_GELESEN }); });
  const q = zustand.quellen && typeof zustand.quellen === "object" ? zustand.quellen : {};
  const quellenFehlen = Object.keys(q).filter((k) => q[k] !== "gelesen").sort();
  const offen = ressourcen.filter((x) => !(x.eigenschaften && x.eigenschaften.bestaetigt === true)).length;
  // JUMEAU-3 24.12 (zwilling:ziel_alle_quellen_1224 ; AUS : mittel = null, rien) : véhicule, lit, matériel des Schichten gagnées, lus par le moteur
  const mittelOffen = !mittel ? [] : [...new Set(r.schichten.flatMap((x) => { const d = mittel.je.get(x.engagementId) || {}; return [...(d.blockiert || []).map((n) => `${n}: nicht möglich`), ...(d.offen || []).map((n) => `${n}: zu bestätigen`)]; }))];
  const teile = [
    ...(schichten.length ? [] : ["keine Schicht wechselt nachweisbar auf bereit"]),
    ...(r.verloren.length ? [`${r.verloren.length} ${r.verloren.length === 1 ? "Schicht" : "Schichten"} nicht mehr bereit`] : []),
    ...(offen ? [`${offen} ${offen === 1 ? "Person" : "Personen"} noch nicht bestätigt`] : []),
    ...quellenFehlen.map((k) => `${NICHT_GELESEN}: ${k}`),
    ...mittelOffen,
  ];
  const belegt = r.belegt === true && offen === 0 && teile.length === 0;
  const anzahl = `${schichten.length} ${schichten.length === 1 ? "Schicht" : "Schichten"}`;
  const text = belegt
    ? `Belegt: ${stundenText(r.minuten)} in ${anzahl}`
    : `Prüfhinweis: ${schichten.length ? `${stundenText(r.minuten)} möglich in ${anzahl}, ` : ""}erst prüfen – ${teile.join("; ")}`;
  return Object.freeze({ gelesen: true, belegt, minuten: r.minuten, schichten, verloren: r.verloren.length, offen, quellenFehlen, text });
}

/** Depuis le plan chargé par l'app (même lecture que reelWelt.js strategieReal : realZustand, sans juge). */
export function entlastungFuerOption(stand, { heute, horizontTage = 30, option, funktion = "", suche = sucheFuer() } = {}) {
  if (!stand || !Array.isArray(stand.weeks) || !stand.weeks.length || !option || !heute) return Object.freeze({ gelesen: false, text: NICHT_GELESEN });
  const bis = plusTage(heute, horizontTage), mittel = mittelImHorizont(stand, heute, bis), voll = mittel ? echtMitAllem(stand, echteQuellen(stand), mittel) : null; const miete = langzeitmieteEntlastung(mittel, option); if (miete) return miete;   // zwilling:ziel_mittel_suche_1224 (AUS : null)
  const rz = realZustand({ wochen: stand.weeks, stammdaten: stand.sd || null, verf: stand.verf || null, von: heute, bis, mitRichter: false, ...(voll ? { echt: voll.echt, mittelQuellen: voll.mittelQuellen } : {}) });
  return entlastungAusZustand({ mandat: rz.mandat, zustand: rz.zustand, heute, horizontTage, option, funktion, suche, mittel });
}

/** Sous une option de la Strategie réelle. AUS → null (rien n'est calculé). */
export function EntlastungBelegt({ stand, heute, horizontTage, option, funktion }) {
  const an = entlastungBelegtAn();
  const e = useMemo(() => (an ? entlastungFuerOption(stand, { heute, horizontTage, option, funktion }) : null),
    [an, stand, heute, horizontTage, option && option.id, option && option.art, option && option.anzahl, option && option.verfuegbarAb, funktion]);
  if (!an || !e) return null;
  return (
    <span className="v2e-leise" data-entlastung-belegt={e.belegt ? "belegt" : "pruefen"}>
      {tt(e.text)}
      {e.gelesen && e.schichten.length ? (
        <ul data-entlastung-schichten="">
          {e.schichten.map((s, i) => <li key={`${i}-${s.von}`}>{tt(s.baustelle)} · {s.von} – {s.bis}</li>)}
        </ul>
      ) : null}
    </span>
  );
}
