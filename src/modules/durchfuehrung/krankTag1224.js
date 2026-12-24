// A6 (24.12.2026) — la réponse « a travaillé malgré la Krankmeldung » (lib/krankTagAntwort1224.js) sonne la Verwaltung : elle seule juge si la Krankmeldung se termine plus tôt.
//  Rien n'est réécrit dans l'Antrag. Une réponse retirée retire sa cloche. Une cloche tombée n'annule jamais le constat.
import { clean, namensSchluessel } from "../../lib/format.js";
import { berlinDatum } from "../../lib/dates.js";
import { notificationsRepository } from "../notifications/repository.js";

export async function krankTagMelden({ antwort = "", tag, schichtKey, name, schichtDatum, akteur = null } = {}) {
  const id = `krank-tag:${tag}:${schichtKey}:${namensSchluessel(clean(name))}`, t = String(schichtDatum || "").slice(0, 10);
  try {
    if (!antwort) { await notificationsRepository.zurueckziehen(id); return; }
    await notificationsRepository.sende({ an: "dispo:verwaltung", typ: "krank_tag_gearbeitet", prioritaet: "wichtig", id,
      titel: "Trotz Krankmeldung gearbeitet",
      text: `${clean(name)}${t ? `, ${berlinDatum(t)}` : ""}: ${antwort === "frueher_weg" ? "ist während der Schicht krank gegangen" : "hat gearbeitet"}${clean(akteur) ? `, festgestellt von ${clean(akteur)}` : ""}. `
        + (antwort === "frueher_weg" ? "Die geleisteten Stunden zählen als Arbeit, der Rest der Schicht als Krank. " : "An diesem Tag zählt nur die Schicht. ") + "Die Krankmeldung selbst ist unverändert: bitte prüfen, ob sie noch stimmt.",
      ziel: { view: "antr" } });
  } catch (e) { console.warn("[durchfuehrung] Krank-Tag-Glocke", e); }
}
