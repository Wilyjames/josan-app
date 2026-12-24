// ============================================================
//  23.12.2026 — UN SIGNE SUR LA CARTE DIT SA RAISON. « ⚠ Hinweis: Zertifikat / Arbeitszeit prüfen » ne disait ni qui, ni quoi ;
//  « 1 fehlt » ne disait pas quoi ; « 2/3 » ne disait pas qui manque. Pur ; mêmes juges qu'hier (expiredCerts, arbzgHinweise).
// ============================================================
import { expiredCerts } from "./logic.js";
import { arbzgHinweise } from "../../lib/format.js";
import { lueckeKurz, schichtLuecken } from "../../lib/schichtVollstaendig.js";

const id = (x) => x;
const zeitWort = (h) => { const s = String((h && h.text) || h || ""); return /ruhe/i.test(s) ? "weniger als 11 Std. Ruhe" : /10/.test(s) ? "mehr als 10 Std. am Tag" : s; };

/** Les raisons du ⚠ : [{ art, name, text }] ; vide = pas de signe. */
export function warnGruende(team, dd, d, { qualis = null, arbzg = null } = {}) {
  const aus = [];
  for (const t of team || []) {
    if (!t || !t.nm) continue;
    for (const s of qualis ? expiredCerts(qualis, t.nm, dd, t.maId) : []) aus.push({ art: "nachweis", name: t.nm, text: `${s} abgelaufen`, sperre: t.sperre ? String(t.sperre) : "" });
    for (const h of arbzgHinweise(arbzg, t.nm, d)) aus.push({ art: "zeit", name: t.nm, text: zeitWort(h) });
  }
  return aus.filter((x, i) => aus.findIndex((y) => y.art === x.art && y.name === x.name && y.text === x.text) === i);   // 24.12. : la même raison pour la même personne se dit une fois
}
/** Le mot à côté du signe. */
export const warnWort = (g) => [...new Set((g || []).map((x) => (x.art === "zeit" ? "Arbeitszeit" : "Nachweis")))].join(" + ");
/** Le papier du rappel est-il CELUI que la porte ferme ? Alors ⛔ le dit déjà : pas « kein Sperrgrund » à côté (A3, vu à l'écran le 23.12.). */
const selbstGesperrt = (x) => x.art === "nachweis" && !!x.sperre && x.sperre.includes(`${x.text.replace(/ abgelaufen$/, "")} (`);
/** Au toucher : qui et quoi, et ce que ça change. */
export function warnTitel(g, tt = id) {
  const offen = (g || []).filter((x) => !selbstGesperrt(x)), arten = new Set(offen.map((x) => x.art));
  return [offen.map((x) => `${x.name}: ${tt(x.text)}`).join(" · "),
    // Ces papiers (state:qualis) ne portent aucune Sperre : un rappel. Ce qui ferme (⛔) dit son propre papier — pas celui-ci (vu : « SiPo » accusé, c'était l'Aufsicht-Schein).
    arten.has("nachweis") ? tt("Erinnerung: erneuern, kein Sperrgrund") : "",
    ...new Map((g || []).filter((x) => x.sperre).map((x) => [x.name, `${x.sperre.startsWith("⛔") ? "" : "⛔ "}${x.sperre.includes(x.name) ? "" : `${x.name}: `}${x.sperre}`])).values(),
    arten.has("zeit") ? tt("Die Arbeitszeitregel ist nicht eingehalten") : ""].filter(Boolean).join(" — ");
}

const KURZ = Object.freeze({ name: "Baustelle", uhrzeit: "Uhrzeit", uhrzeit_format: "Uhrzeit", kunde: "Kunde", anr: "A-Nr.", ap: "Ansprechpartner", tp: "Treffpunkt",
  personal: "Team", name_zur_funktion: "Person", funktion_zum_namen: "Funktion", material: "Material", fahrzeug: "Fahrzeug" });
/** Le mot court d'un manque, par son code. */
export const lueckeWort = (code) => KURZ[code] || code;
/** Un seul manque se nomme ; plusieurs se comptent (la liste est au toucher et dans le Kasten). */
export function lueckenWort(luecken, tt = id) {
  const l = luecken || [];
  if (l.length !== 1) return { zahl: l.length, wort: tt("fehlen") };
  const x = l[0];
  return { zahl: "", wort: `${x.code === "soll" ? `${x.fehlt} × ${x.funktion}` : tt(KURZ[x.code] || lueckeKurz(x, tt))} ${tt("fehlt")}` };
}
/** Ce qui manque dans la semaine : [{ wort, n }], n = Schichten touchées, le plus fréquent d'abord (24.12., point 15 : « 111 Schichten unvollständig » ne disait pas quoi). */
export function lueckenJeWort(week, spanne) {
  const je = new Map();
  for (const b of (week && week.blocks) || []) if (b) for (const d of spanne ? spanne(b) : [0, 1, 2, 3, 4, 5, 6]) {
    for (const w of new Set(schichtLuecken(b, d).map((l) => (l.code === "soll" ? "Team" : KURZ[l.code] || l.text)))) je.set(w, (je.get(w) || 0) + 1);
  }
  return [...je].map(([wort, n]) => ({ wort, n })).sort((a, b) => b.n - a.n || a.wort.localeCompare(b.wort));
}
/** « Treffpunkt fehlt bei 111, Material fehlt bei 40 » ; `max` : les plus fréquents seulement. */
export const lueckenSatz = (l, tt = id, max = Infinity) => (l || []).slice(0, max).map((x) => `${tt(x.wort)} ${tt("fehlt bei")} ${x.n}`).join(", ");
/** « 2/3 » au toucher : combien, sur combien, et qui n'a pas dit oui. */
export function confTitel(team, tt = id) {
  const mit = (team || []).filter((t) => t && t.nm);
  if (!mit.some((t) => t.farbe)) return tt("bestätigt");
  const ohne = mit.filter((t) => t.farbe !== "gruen").map((t) => t.nm);
  return ohne.length ? `${mit.length - ohne.length} ${tt("von")} ${mit.length} ${tt("bestätigt")} — ${tt("ohne Zusage")}: ${ohne.join(", ")}` : tt("Alle haben bestätigt");
}
