// ============================================================
//  09.11.2026 · KOMM-12 — RÉPONDRE À UN MESSAGE PRÉCIS dans le fil Mitarbeiter ↔ Disposition (le propriétaire : « dans Team, pour les
//  Mitarbeiter et pour la Dispo, on doit pouvoir répondre à un message en particulier »).
//  Le fil vit dans `msgs` de l'app (state:msgs → chat_kv_nachrichten, une ligne JSON par message) : la citation est un champ
//  de plus du message, `zitat: { id, name, text }` — même forme que la citation des fils Dispo (modern.js zitatBauen).
//  Aucune migration, aucun droit : le message part par le même chemin qu'avant. Partagé par les deux côtés (Team Dispo, Team MA).
// ============================================================
import { ganzSchnitt } from "./zeichen.js"; export const ZITAT_MAX = 140;
const sauber = (x) => String(x == null ? "" : x).replace(/\s+/g, " ").trim();

/** Qui a écrit ce message du fil, en mots : la Dispo signe (von), le Mitarbeiter est nommé par son fil. */
export function msgAutor(m, maName = "") {
  if (!m) return "";
  if (m.from === "dispo") return sauber(m.von) || "Disposition";
  return sauber(maName) || sauber(m.name) || "Mitarbeiter";
}

/** La citation d'un message (pour la réponse) ; null s'il n'y a rien à citer. */
export function msgZitat(m, maName = "") {
  if (!m || !sauber(m.id)) return null;
  const text = sauber(m.text) || (m.datei || m.dateiName ? "📎 " + sauber((m.datei && m.datei.name) || m.dateiName) : "");
  if (!text) return null;
  const t = text.length > ZITAT_MAX ? ganzSchnitt(text, ZITAT_MAX - 1) + "…" : text;
  return { id: sauber(m.id), name: ganzSchnitt(msgAutor(m, maName), 80), text: t };
}

/** Une citation lue dans un message reçu : bornée, jamais d'e-mail comme nom ; null si elle ne tient pas. */
export function zitatLesen(z) {
  if (!z || typeof z !== "object" || !sauber(z.id) || !sauber(z.text)) return null;
  const name = sauber(z.name).includes("@") ? "" : ganzSchnitt(sauber(z.name), 80);
  const text = sauber(z.text);
  return { id: sauber(z.id), name, text: text.length > ZITAT_MAX ? ganzSchnitt(text, ZITAT_MAX - 1) + "…" : text };
}

/** Faire défiler jusqu'au message cité et le faire briller un instant (dans la boîte du fil). */
export function zuZitat(box, id) {
  if (!box || !id || typeof box.querySelector !== "function") return false;
  const ziel = [...box.querySelectorAll("[data-m]")].find((e) => e.getAttribute("data-m") === String(id));
  if (!ziel) return false;
  if (typeof ziel.scrollIntoView === "function") ziel.scrollIntoView({ block: "center", behavior: "smooth" });
  ziel.setAttribute("data-glanz", "1");
  setTimeout(() => ziel.removeAttribute("data-glanz"), 1400);
  return true;
}
