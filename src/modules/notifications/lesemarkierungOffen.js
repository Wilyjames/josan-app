// ============================================================
//  27.10.2026 · r33 — « ↩ Alle-gelesen zurücknehmen » NUR, WENN ES ETWAS ZU
//  DEFAIRE GIBT.
//
//  Gemessen im Browser (Demo, Mitarbeiter, erster Besuch): der Knopf stand
//  in der Glocke, obwohl nie „Alle als gelesen“ geklickt worden war. Wer ihn
//  drückte, musste erst einen Grund eintippen — und bekam dann « Keine
//  Lesemarkierung zum Zurücknehmen ». Die Porte prüft das richtig; die Glocke
//  fragt jetzt VORHER dasselbe Journal, mit derselben Regel, nur lesend.
// ============================================================
import { verlaufListe } from "../../lib/verlauf.js";

/** Même clé que `nsVon` de la porte (repository.js). */
export const lesemarkierungNs = (who) =>
  (who ? (who.art === "ma" ? "ma:" + (who.id || "?") : "dispo:" + (who.drole || "master")) : "global");

/** Le dernier lot « alle gelesen » de `ns` s'il est encore défaisable, sinon null —
 *  exactement les trois refus de `letzteLesemarkierungZuruecknehmen`. */
export function offenerLot(log, ns) {
  const l = Array.isArray(log) ? log : [];
  const lot = l.find((e) => e && e.aktion === "notifications_alle_gelesen" && e.ref === ns);
  if (!lot) return null;
  if (l.some((e) => e && e.aktion === "notifications_lesemarkierung_zurueckgenommen"
    && e.ref === ns && e.details && e.details.lot === lot.ts)) return null;
  return ((lot.details && lot.details.ids) || []).filter(Boolean).length ? lot : null;
}

/** Lecture seule ; la clé vit sous « notifications » : chaque écriture de la
 *  porte (alle gelesen, zurücknehmen) l'invalide déjà. Montée par
 *  `useNotifications` (hooks.js), que les bancs de la cloche simulent. */
export const lesemarkierungAbfrage = (who, aktiv) => {
  const ns = lesemarkierungNs(who);
  return {
    queryKey: ["notifications", "lesemarkierung-offen", ns],
    queryFn: async () => !!offenerLot(await verlaufListe("notifications"), ns),
    enabled: !!aktiv,
  };
};
