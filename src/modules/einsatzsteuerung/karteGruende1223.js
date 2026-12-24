// ============================================================
//  23.12.2026 — UN SIGNE SUR LA CARTE DIT SA RAISON. « ⚠ Hinweis: Zertifikat / Arbeitszeit prüfen » ne disait ni qui, ni quoi ;
//  « 1 fehlt » ne disait pas quoi ; « 2/3 » ne disait pas qui manque. Pur ; mêmes juges qu'hier (expiredCerts, arbzgHinweise).
// ============================================================
import { expiredCerts } from "./logic.js";
import { arbzgHinweise } from "../../lib/format.js";
import { lueckeKurz } from "../../lib/schichtVollstaendig.js";

const id = (x) => x;
const zeitWort = (h) => { const s = String((h && h.text) || h || ""); return /ruhe/i.test(s) ? "weniger als 11 Std. Ruhe" : /10/.test(s) ? "mehr als 10 Std. am Tag" : s; };

/** Les raisons du ⚠ : [{ art, name, text }] ; vide = pas de signe. */
export function warnGruende(team, dd, d, { qualis = null, arbzg = null } = {}) {
  const aus = [];
  for (const t of team || []) {
    if (!t || !t.nm) continue;
    for (const s of qualis ? expiredCerts(qualis, t.nm, dd, t.maId) : []) aus.push({ art: "nachweis", name: t.nm, text: `${s} abgelaufen`, gesperrt: !!t.sperre });
    for (const h of arbzgHinweise(arbzg, t.nm, d)) aus.push({ art: "zeit", name: t.nm, text: zeitWort(h) });
  }
  return aus.filter((x, i) => aus.findIndex((y) => y.art === x.art && y.name === x.name && y.text === x.text) === i);   // 24.12. : la même raison pour la même personne se dit une fois
}
/** Le mot à côté du signe. */
export const warnWort = (g) => [...new Set((g || []).map((x) => (x.art === "zeit" ? "Arbeitszeit" : "Nachweis")))].join(" + ");
/** Au toucher : qui et quoi, et ce que ça change. */
export function warnTitel(g, tt = id) {
  const arten = new Set((g || []).map((x) => x.art));
  return [(g || []).map((x) => `${x.name}: ${tt(x.text)}`).join(" · "),
    // « darf nicht » seulement quand la porte de l'app bloque vraiment la personne (le ⛔ à côté de son nom)
    arten.has("nachweis") ? tt(g.some((x) => x.gesperrt) ? "Mit ⛔ darf die Person diese Schicht nicht machen" : "Die Schicht ist nicht gesperrt; der Nachweis muss erneuert werden") : "",
    arten.has("zeit") ? tt("Die Arbeitszeitregel ist nicht eingehalten") : ""].filter(Boolean).join(" — ");
}

const KURZ = Object.freeze({ name: "Baustelle", uhrzeit: "Uhrzeit", uhrzeit_format: "Uhrzeit", kunde: "Kunde", anr: "A-Nr.", ap: "Ansprechpartner", tp: "Treffpunkt",
  personal: "Team", name_zur_funktion: "Person", funktion_zum_namen: "Funktion", material: "Material", fahrzeug: "Fahrzeug" });
/** Un seul manque se nomme ; plusieurs se comptent (la liste est au toucher et dans le Kasten). */
export function lueckenWort(luecken, tt = id) {
  const l = luecken || [];
  if (l.length !== 1) return { zahl: l.length, wort: tt("fehlen") };
  const x = l[0];
  return { zahl: "", wort: `${x.code === "soll" ? `${x.fehlt} × ${x.funktion}` : tt(KURZ[x.code] || lueckeKurz(x, tt))} ${tt("fehlt")}` };
}
/** « 2/3 » au toucher : combien, sur combien, et qui n'a pas dit oui. */
export function confTitel(team, tt = id) {
  const mit = (team || []).filter((t) => t && t.nm);
  if (!mit.some((t) => t.farbe)) return tt("bestätigt");
  const ohne = mit.filter((t) => t.farbe !== "gruen").map((t) => t.nm);
  return ohne.length ? `${mit.length - ohne.length} ${tt("von")} ${mit.length} ${tt("bestätigt")} — ${tt("ohne Zusage")}: ${ohne.join(", ")}` : tt("Alle haben bestätigt");
}
