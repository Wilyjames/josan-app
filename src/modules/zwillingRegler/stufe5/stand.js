// ============================================================
//  Z1 · A5 (13.12.2026) — STUFE 5 « BEOBACHTER » : la clé et les portes serveur.
//  Clé zwilling:stufe5_1213 (en plus de zwilling:regler_1213). AUS : rien n'est lu, rien n'est rendu, la marche 5 reste
//  « bald » comme hier. Les portes rendent { … } ou { fehler, code } ; le texte montré vient de REFUS5 (allemand, sans
//  mot technique), jamais le message brut du serveur.
// ============================================================
import { einstellungGeaendert } from "../leitstand/einstellungSofort1225.js";
import { schalterAn } from "../../../data/backendFlag.js"; import { nurAnsehen } from "../../../lib/planspielRecht1223.js";

export const STUFE5_SCHALTER = "zwilling:stufe5_1213";
export const STUFE5_MARKE = "Stufe 5 · passt eigene Schwellen an";
export function stufe5An() {
  try { return schalterAn(STUFE5_SCHALTER) === true; } catch { return false; }
}

export const REFUS5 = Object.freeze({
  "55000": "Stufe 5 ist gerade ausgeschaltet.",
  "42501": "Dafür fehlt dir das Recht — die Geschäftsführung stellt das ein.",
  "22023": "Diese Angabe passt nicht — bitte die Grenzen prüfen.",
  "23514": "Für diese Zeile geht Stufe 5 nicht: sie braucht eine einstellbare Schwelle und zuerst Stufe 4.",
  "23P01": "Noch zu wenig gemessener Verlauf für Stufe 5 (wie für Stufe 4).",
});
export const REFUS5_SONST = "Nicht gespeichert — bitte erneut versuchen.";
export const refus5Text = (r) => { const c = String((r && r.code) || ""), t = REFUS5[c] || REFUS5_SONST; return c === "42501" ? nurAnsehen(t) : t; };

async function echtesRpc(name, args) {
  const { supabase } = await import("../../../supabase.js");
  const { data, error } = await supabase.rpc(name, args);
  if (error) throw error;
  return data;
}
async function tor(name, args, rpc) {
  try {
    const d = await rpc(name, args);
    return d == null ? { fehler: true, code: "" } : d;
  } catch (e) { return { fehler: true, code: String((e && e.code) || "") }; }
}

async function verlauf(aktion, ref, vorher, nachher, grund) {
  try {
    const { logEreignis, verlaufAkteur } = await import("../../../lib/verlauf.js");
    const a = (() => { try { return verlaufAkteur(); } catch { return null; } })();
    await logEreignis({ domaene: "system", aktion, akteur: (a && a.name) || "", rolle: (a && a.drole) || "", ref, vorher, nachher, grund });
  } catch { /* le journal du serveur (zwilling_regler_verlauf) garde la trace */ }
}

/** Les portes de Stufe 5. `rpc` : bancs et scène ; sinon le vrai serveur. */
export function stufe5Porten(rpc = echtesRpc) {
  const t = (n, a) => tor(n, a, rpc);
  return {
    lesen: () => t("zwilling_stufe5_lesen", {}),
    async setzen({ id, min, max, grund = "" }) {
      const r = await t("zwilling_stufe5_setzen", { p_id: id, p_min: min, p_max: max, p_grund: grund || null });
      if (!r.fehler) { einstellungGeaendert(); await verlauf("zwilling_autonomie", id, { stufe: r.vorher }, { stufe: 5, min, max }, grund || null); }
      return r;
    },
    async zurueck({ anpassung, vorher, nachher, grund = "" }) {
      const r = await t("zwilling_stufe5_rueckgaengig", { p_anpassung: anpassung, p_grund: grund || null });
      if (!r.fehler) { einstellungGeaendert(); await verlauf("zwilling_frist", `stufe5:${anpassung}`, { wert: nachher }, { wert: vorher }, grund || "Anpassung des Zwillings zurückgenommen"); }
      return r;
    },
  };
}

/** « 16 Stunden », « 1 Tag » … */
export function wertText(wert, einheit) {
  if (wert == null || wert === "") return "nicht gesetzt";
  const n = Number(wert);
  const z = String(n).replace(".", ",");
  if (einheit === "stunden") return `${z} ${n === 1 ? "Stunde" : "Stunden"}`;
  return `${z} ${n === 1 ? "Tag" : "Tage"}`;
}

/** Ce que mesure la Schwelle, en clair. */
export function schwelleText(s) {
  if (!s) return "";
  if (s.art === "relance" && s.element === "aufgabe_eskalation") return "Erinnerung, wenn niemand auf eine überfällige Aufgabe reagiert";
  if (s.art === "relance" && s.element === "nachtrag") return "Erinnerung, wenn ein Nachtrag auf Entscheidung wartet";
  if (s.art === "vorwarnung" && s.element === "nachweis") return "Vorwarnung, bevor ein Nachweis abläuft";
  return "Schwelle dieser Zeile";
}

/** Grenzen prüfen, bevor etwas gesendet wird (le serveur vérifie la même chose). */
export function grenzenOk(min, max, einheit) {
  const kappe = einheit === "stunden" ? 720 : 90;
  return Number.isInteger(min) && Number.isInteger(max) && min >= 1 && max <= kappe && min <= max;
}

/** Le motif réel quand grenzenOk refuse (title du bouton, audit-knopf-ohne-grund) — la première règle violée, dans l'ordre de grenzenOk ; « » si les limites passent. */
export function grenzenGrund(min, max, einheit) {
  const kappe = einheit === "stunden" ? 720 : 90;
  if (!Number.isInteger(min) || !Number.isInteger(max)) return "Grenzen nur in ganzen Werten";
  if (min < 1) return "Das Minimum muss mindestens 1 sein";
  if (max > kappe) return einheit === "stunden" ? "Das Maximum darf höchstens 720 Stunden sein" : "Das Maximum darf höchstens 90 Tage sein";
  if (min > max) return "Das Minimum liegt über dem Maximum";
  return "";
}

/** La date courte : « 13.12., 09:40 ». */
export function wann(iso) {
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    return d.toLocaleString("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
  } catch { return ""; }
}
