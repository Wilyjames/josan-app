// ============================================================
//  JUMEAU-3 · 24.12.2026 — « RUHE » de la Zwilling-Steuerung (ordre du Chef, 14:32 : « il montre trop d'informations en einmal »).
//  Clé commune `zwilling:ruhe_1224`, exactement « an » ; AUS (défaut) : la page d'hier, à l'octet (les onze Bereiche l'un sous l'autre).
//  AN : l'état en une phrase et « Alles anhalten » (inchangés), puis les TROIS Bereiche les plus utiles maintenant, puis le reste rangé
//  par thème, fermé. Rien n'est supprimé : chaque Bereich reste à un clic (son thème), avec la même ligne et le même réglage.
//  « Les plus utiles » ne s'invente pas, il se lit : d'abord ce qui est arrêté (il faut pouvoir le relancer), puis ce qui attend un Ja,
//  puis le plus de cas cette semaine ; à égalité, l'ordre de l'écran. PUR.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";

export const RUHE_SCHALTER = "zwilling:ruhe_1224";
export const ruheAn = (an = schalterAn) => { try { return an(RUHE_SCHALTER) === true; } catch { return false; } };
export const OBEN = 3;
/** Les thèmes du reste, dans l'ordre de l'écran (namen.js REIHENFOLGE). Un Bereich inconnu ici va dans « Weitere » : jamais perdu. */
export const THEMEN = Object.freeze([
  Object.freeze({ id: "einsatz", name: "Einsatz", bereiche: Object.freeze(["plan", "terrain", "res"]) }),
  Object.freeze({ id: "geld", name: "Nachweis und Geld", bereiche: Object.freeze(["ln", "geld", "projekte", "lohn"]) }),
  Object.freeze({ id: "buero", name: "Büro", bereiche: Object.freeze(["verw", "komm", "netz", "notation"]) }),
]);

/** → { oben: [Bereich] (trois au plus, dans l'ordre de l'écran), themen: [{ id, name, liste }] }. Trois Bereiche ou moins : tous en haut. */
export function aufteilen(liste) {
  const l = Array.isArray(liste) ? liste : [];
  if (l.length <= OBEN) return { oben: l, themen: [] };
  const rang = l.map((b, i) => ({ id: b.id, i, r: [b.zustand === "gestoppt" ? 1 : 0, b.wartend || 0, b.faelle || 0] }))
    .sort((x, y) => y.r[0] - x.r[0] || y.r[1] - x.r[1] || y.r[2] - x.r[2] || x.i - y.i);
  const erste = new Set(rang.slice(0, OBEN).map((x) => x.id)), rest = l.filter((b) => !erste.has(b.id));
  const themen = THEMEN.map((t) => ({ id: t.id, name: t.name, liste: rest.filter((b) => t.bereiche.includes(b.id)) })).filter((t) => t.liste.length);
  const ohne = rest.filter((b) => !THEMEN.some((t) => t.bereiche.includes(b.id)));
  if (ohne.length) themen.push({ id: "weitere", name: "Weitere", liste: ohne });
  return { oben: l.filter((b) => erste.has(b.id)), themen };
}

/** Ce qu'un thème fermé dit de lui : ses Bereiche par leur nom ; et ce qui ne doit pas rester caché (arrêté, attend un Ja, pas lu). */
export function themaSatz(t, tt = (x) => x) {
  const l = t.liste, steht = l.filter((b) => b.zustand === "gestoppt").length, wartet = l.reduce((s, b) => s + (b.wartend || 0), 0), ungelesen = l.filter((b) => b.satz === "nicht gelesen" && b.zustand !== "gestoppt" && b.zustand !== "aus").length;
  return [l.map((b) => tt(b.name)).join(", "),
    steht ? `${steht} ${tt(steht === 1 ? "steht still" : "stehen still")}` : "", wartet ? `${wartet} ${tt(wartet === 1 ? "wartet auf dein Ja" : "warten auf dein Ja")}` : "", ungelesen ? `${ungelesen} ${tt("nicht gelesen")}` : ""].filter(Boolean).join(" · ");
}
