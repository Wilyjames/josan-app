// MA-2 · 23.12.2026 — WER EINE SACHE NICHT PFLEGEN KANN, BEKOMMT SIE NICHT IN SEINE LISTE.
// « Rechnung fehlt » geht an jedes Profil, das den Wochenplan öffnet : Kraftstoff und Material sahen 73 fremde Rechnungen vor ihrer eigenen Arbeit.
// Hier steht je Regel, mit welchen Ansichten jemand daran arbeiten kann (die Baustelle, ihr Leistungsnachweis, ihr Projekt, ihre Erlöse). Kein Recht ändert sich,
// der Plan bleibt offen. Wer heute jemanden vertritt, der daran arbeitet, sieht sie ; wen der Katalog für die Regel nennt, auch. Eine Regel, die hier fehlt : wie bisher.
import { ansichtenVon } from "./roles.js";
import { katalogProfileFuerRegel } from "../modules/zwillingRegler/stand.js";

const PFLEGE = Object.freeze({ rechnung_fehlt: Object.freeze(["ln", "finanzen", "projekte", "stamm"]) });

/** @param f die Regel oder der Fakt (eine Vorwarnung gilt wie die Sache, vor der sie warnt) ; @param vertritt die Profile, die es heute vertritt */
export function pflegt(f, profil, vertritt = []) {
  const regel = f && typeof f === "object" ? (f.daten && f.daten.quelle_regel) || f.quelleRegel || f.regel : f, noetig = PFLEGE[regel]; if (!noetig) return true;
  return (katalogProfileFuerRegel(regel) || []).includes(profil) || [profil, ...(Array.isArray(vertritt) ? vertritt : [])].some((p) => { const a = ansichtenVon(p); return noetig.some((v) => a.includes(v)); });
}
