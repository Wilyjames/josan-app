// ============================================================
//  PLANSPIEL-FASSUNG · PROJEKT — LE MESSAGE « Als Projekt vorbereiten » (page → app). PUR.
//  « Was wäre wenn? » → « Neue Baustelle » : la page dit le lieu, les jours et le besoin. Jamais un nom de personne, jamais un prix.
//    page → app : { kanal, v: 1, art: "projekt", ruf, projekt: { ort, von: "JJJJ-MM-TT", tage, stundenJeTag, team: [{ funktion, anzahl }] } }
//    app → page : la réponse de geste/vertrag.js (art "stand") : "offen" | "abgelehnt"
//  AN_MARKE = "1" dans sessionStorage : l'app écoute ; sans elle la page ne montre pas le bouton.
//  Une page pleine (pas dans l'app) pose { am: ms, geste: le même objet } sous ABLAGE dans sessionStorage ; l'app le prend une fois, dix minutes au plus.
// ============================================================
import { KANAL, VERSION, ALT_NACH_MS } from "../geste/vertrag.js";
export const ABLAGE = "josan-planspiel-projekt", AN_MARKE = "josan-planspiel-projekt-an";
const text = (v, n) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, n) : "");
const nein = (grund) => ({ ok: false, grund });
const tagDa = (t) => { if (typeof t !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(t)) return false; const d = new Date(`${t}T00:00:00Z`); return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === t; };
const ganz = (v, max) => Number.isInteger(v) && v >= 1 && v <= max;

/** Relu champ par champ ; une ligne d'équipe illisible refuse tout (jamais une moitié en silence). → { ok, ruf, probe } | { ok: false, grund } */
export function projektLesen(m) {
  if (!m || typeof m !== "object" || m.kanal !== KANAL || m.art !== "projekt") return nein("Das ist kein Projekt aus dem Digitalen Zwilling.");
  if (m.v !== VERSION) return nein("Der Digitale Zwilling ist eine andere Fassung als die App. Bitte neu laden.");
  const ruf = text(m.ruf, 80), p = m.projekt;
  if (!ruf || !p || typeof p !== "object") return nein("Die Nachricht ist nicht lesbar. Nichts wurde geöffnet.");
  const ort = text(p.ort, 60), team = Array.isArray(p.team) ? p.team : [];
  if (!ort) return nein("Der Ort der Baustelle fehlt.");
  if (!tagDa(p.von) || !ganz(p.tage, 366)) return nein("Der Zeitraum der Baustelle ist nicht lesbar.");
  if (!team.length || team.length > 12 || team.some((t) => !t || !text(t.funktion, 40) || !ganz(t.anzahl, 99))) return nein("Das Team der Baustelle ist nicht lesbar.");
  const std = Number(p.stundenJeTag);
  return { ok: true, ruf, probe: { titel: ort, von: p.von, tage: p.tage, personen: team.reduce((n, t) => n + t.anzahl, 0), stundenJeTag: std > 0 && std <= 24 ? Math.round(std * 100) / 100 : 0, bedarf: team.map((t) => `${t.anzahl} × ${text(t.funktion, 40)}`).join(", ") } };
}
/** Le choix d'une page pleine : pris UNE fois, et seulement s'il est récent. */
export function ablageNehmen(sp, jetzt = Date.now()) {
  let t; try { t = sp.getItem(ABLAGE); if (t) sp.removeItem(ABLAGE); } catch { return null; }
  if (!t) return null;
  let o; try { o = JSON.parse(t); } catch { return null; }
  return o && jetzt - o.am >= 0 && jetzt - o.am < ALT_NACH_MS ? projektLesen(o.geste) : null;
}
