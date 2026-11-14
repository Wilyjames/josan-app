// ============================================================
//  PN-20 (train 42, couloir C3b, 14.11.2026) — « le mois a changé depuis la clôture ».
//  Jamais écrit (ORDRES-LOT-19, simulation KW46) : un Nachtrag décidé APRÈS la clôture du mois
//  (Monatsabschluss « geschlossen ») change ce que la clôture a photographié, et l'onglet Projekte
//  ouvert ne le disait pas. Fonction pure : elle lit les Nachträge et la carte des clôtures
//  (state:monatsabschluss, LECTURE SEULE — la zone abschluss/paie reste à son porteur) et nomme les
//  mois touchés. Elle ne rouvre rien, ne corrige rien : elle le dit.
//  Interrupteur read_from["projekte:monat_geaendert_hinweis"] = "an" ; absent = AUS (rien ne s'affiche).
//  Limite connue : la correction manuelle de l'Ist (projekt.istKorrektur) ne porte ni date ni mois —
//  elle n'est donc pas mesurable ici ; seuls les pas datés du Nachtrag comptent.
// ============================================================
import { berlinTag } from "../../lib/dates.js";

export const MONAT_GEAENDERT_SCHALTER = "projekte:monat_geaendert_hinweis";

/** Les pas d'un Nachtrag qui changent ce qu'un mois compte (Erlös, offen, Forecast). */
export const ZAEHLENDE_SCHRITTE = Object.freeze(["genehmigt", "abgerechnet", "storniert", "abgelehnt"]);

const monatVon = (ts) => { const t = berlinTag(ts); return /^\d{4}-\d{2}-\d{2}$/.test(t) ? t.slice(0, 7) : ""; };
const zeit = (ts) => { const d = new Date(ts); return Number.isNaN(d.getTime()) ? null : d.getTime(); };

/** → [{ monat, geschlossenAm, nachtraege: [{ id, nr, projektId, schritt, ts }] }], trié par mois.
 *  Un mois compte s'il est « geschlossen » avec une date de clôture lisible, et qu'un pas daté
 *  d'un Nachtrag est POSTÉRIEUR à cette clôture, le Nachtrag étant de ce mois (saisi dedans) ou le
 *  pas lui-même tombant dedans. Le doute ne fabrique rien : donnée illisible = ignorée. */
export function monatGeaendertSeitAbschluss({ nachtraege = [], abschluesse = {} } = {}) {
  const karte = abschluesse && typeof abschluesse === "object" ? abschluesse : {};
  const geschlossen = {};
  for (const [m, a] of Object.entries(karte)) {
    if (!a || a.status !== "geschlossen" || !/^\d{4}-\d{2}$/.test(m)) continue;
    const t = zeit(a.geschlossenAm);
    if (t != null) geschlossen[m] = { t, geschlossenAm: a.geschlossenAm };
  }
  const treffer = {};
  for (const n of Array.isArray(nachtraege) ? nachtraege : []) {
    if (!n || !Array.isArray(n.verlauf)) continue;
    const eigenerMonat = monatVon(n.ts);
    for (const s of n.verlauf) {
      if (!s || !ZAEHLENDE_SCHRITTE.includes(s.nach) || s.von === s.nach) continue;
      const t = zeit(s.ts);
      if (t == null) continue;
      for (const m of new Set([eigenerMonat, monatVon(s.ts)])) {
        const g = m && geschlossen[m];
        if (!g || t <= g.t) continue;
        const e = (treffer[m] = treffer[m] || { monat: m, geschlossenAm: g.geschlossenAm, nachtraege: [] });
        e.nachtraege.push({ id: n.id, nr: n.nr, projektId: n.projektId, schritt: s.nach, ts: s.ts });
      }
    }
  }
  return Object.values(treffer).sort((a, b) => a.monat.localeCompare(b.monat));
}

/** « MM.JJJJ » pour l'écran. */
export const monatDe = (m) => { const x = /^(\d{4})-(\d{2})$/.exec(String(m || "")); return x ? `${x[2]}.${x[1]}` : String(m || ""); };
