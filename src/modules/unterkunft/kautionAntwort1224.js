// A6 (24.12.2026) — LA RÉPONSE DU LOHN SUR UNE RETENUE DE KAUTION PROPOSÉE. Le serveur la rend par une cloche à dispo:unterkunft,
// `uk-kaution-entscheid:<Buchung>` (migration 20261130161300) ; la ligne de la Kaution ne change jamais. Ici on LIT seulement :
// sans cloche (pas décidé, ou cloche retirée), la ligne dit ce qu'elle disait.
import { useEffect, useState } from "react";
import { tt } from "../../i18n.js";
import { queryClient } from "../../data/queryClient.js";
import { notificationsRepository } from "../notifications/repository.js";

const VOR = "uk-kaution-entscheid:";
/** Les cloches → { <Buchung>: { nein, grund } }. */
export function kautionAntworten(glocken) {
  const aus = {};
  for (const n of glocken || []) {
    if (!n || !String(n.id).startsWith(VOR)) continue;
    const nein = /abgelehnt/.test(String(n.titel));
    aus[String(n.id).slice(VOR.length)] = { nein, grund: nein ? (/abgelehnt: (.+?)\.?$/.exec(String(n.text)) || [])[1] || "" : "" };
  }
  return aus;
}
/** Lue seulement quand une proposition existe ; `null` = pas lisible. Une lecture par minute, partagée par tous les contrats. */
export function useKautionAntworten(buchungen, drole) {
  const [antworten, setAntworten] = useState({});
  const ids = buchungen.filter((b) => b.lohnabzugVorschlag).map((b) => b.id).join("|");
  useEffect(() => {
    if (!ids) return undefined;
    let aktiv = true;
    queryClient.fetchQuery({ queryKey: ["notifications", "kaution-entscheid", drole], staleTime: 60_000, retry: false,
      queryFn: async () => kautionAntworten(await notificationsRepository.list({ art: "dispo", drole })) })
      .then((r) => { if (aktiv) setAntworten(r); }, (e) => { console.warn("[unterkunft] Antwort des Lohns", e); if (aktiv) setAntworten(null); });
    return () => { aktiv = false; };
  }, [ids, drole]);
  return antworten;
}
/** Le mot de la ligne. */
export function kautionAntwortWort(antworten, buchungId) {
  if (!antworten) return `${tt("Entscheidung beim Lohn")} (${tt("Antwort des Lohns nicht gelesen")})`;
  const a = antworten[buchungId];
  if (!a) return tt("Entscheidung beim Lohn");
  return a.nein ? tt("vom Lohn abgelehnt") + (a.grund ? ": " + a.grund : "") : tt("vom Lohn angenommen");
}
