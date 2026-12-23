// ============================================================
//  11.11.2026 · REVUE MA-DESIGN (parcours 002, P002-2) — Stunden : l'Ist que le Mitarbeiter a DÉCLARÉ (st « offen »
//  + meldung, le seul état qu'il écrit depuis AUD-D07-G2-005) et que personne n'a encore tamponné. `spiegelFuer` n'en
//  garde rien (istZeit seulement pour un relevé « ok ») : la ligne disait « Ist fehlt » et « Jetzt nachtragen » rouvrait
//  la même Schicht, sans fin. Ici : la plage déclarée, pour la ligne « wird geprüft ». Pur. Null sans déclaration.
// ============================================================
import { netMinutes } from "../../../lib/lohn.js";

/** MA-2 (23.12.2026) — la marque de la case (`st` au magasin, `abgleich` dans la carte du Befund). La saisie qui vient d'être faite
 *  n'a pas encore son champ `meldung` (la porte du serveur l'ajoute) : c'est « offen » qui dit qu'elle attend, comme au Plan. */
export const istStand = (roh) => String((roh && (roh.st != null ? roh.st : roh.abgleich)) || "").trim();
/** Refusée par l'Einsatzleitung, et pas tamponnée par le Lohn : le Plan le dit, Stunden aussi. */
export const istAbgelehnt = (roh) => !!roh && typeof roh === "object" && istStand(roh) === "abgelehnt" && !(roh.geprueft && typeof roh.geprueft === "object");
/** Le motif que le bureau DOIT écrire en refusant (« Grund (Pflicht) ») : il ne s'affichait nulle part chez le Mitarbeiter. */
export const ablehnGrund = (roh) => (istAbgelehnt(roh) ? String(roh.motiv || "").trim() : "");
/** INFO-STANDARD : quand la déclaration qui attend est partie (son horodatage), pour « Gemeldet am … ». */
export const gemeldetSeit = (roh) => (istStand(roh) === "offen" ? (roh && (roh.ts || (roh.meldung && roh.meldung.ts))) || null : null);
/** Le total des heures DÉCLARÉES (pause de la règle comprise), pour l'affichage : la paie, elle, garde le Plan jusqu'à la Prüfung. */
export const meldungNetto = ({ gemeldet: m } = {}, datum) => (m ? netMinutes(m.von, m.bis, datum) : null);
/** La Schicht planifiée a-t-elle commencé ? null = pas d'heure lisible. */
export function hatBegonnen(datum, von, jetzt = new Date()) {
  const m = /^(\d{1,2}):(\d{2})/.exec(String(von || ""));
  return !(datum instanceof Date) || !m ? null : new Date(datum.getFullYear(), datum.getMonth(), datum.getDate(), +m[1], +m[2]) <= jetzt;
}
export function gemeldeteZeit(befund, e) {
  const roh = befund && typeof befund.istFuer === "function" ? befund.istFuer(e) : null;
  if (!roh || typeof roh !== "object" || (!roh.meldung && istStand(roh) !== "offen")) return null;
  const m = roh.meldung && typeof roh.meldung === "object" ? roh.meldung : {};
  const von = m.von || roh.von || "", bis = m.bis || roh.bis || "";
  return von && bis ? { von, bis } : null;
}
/** 23.12.2026 — Le motif du refus d'un LN AVEC la note du bureau (« ce qu'il faut corriger ») : la carte ne montrait que le motif. */
export const lnAblehnText = (rec) => { const t = [rec && rec.motiv, rec && rec.note].map((x) => String(x || "").trim()).filter(Boolean).join(" — "); return t ? ": " + t : ""; };
