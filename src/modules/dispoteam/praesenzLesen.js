// 03.11.2026 · Dispo-Team — die LESUNG der Präsenz, allein in ihrer Datei :
// die Echtzeit-Karte (scripts/echtzeit-karte.mjs) liest die Schlüssel der
// queryFn-Datei und ihrer Importe. Hier nennt sie nur `state:dispopraesenz`
// (über logic.js) — die Abfrage relädt nicht bei jeder Plan- oder Glocken-
// Schreibung, wie sie es über repository.js (planung, notifications) täte.
import { sGet } from "../../lib/storage.js";
import { PRAESENZ_KEY } from "./logic.js";

export async function praesenzLesen() {
  const roh = await sGet(PRAESENZ_KEY, {});
  return roh && typeof roh === "object" && !Array.isArray(roh) ? roh : {};
}
