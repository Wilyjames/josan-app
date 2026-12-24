// LAGE KLAR (C2-NICHT-GELESEN, 23.12.2026) — ce que le Wochenplan sait d'une période vide et d'une Baustelle sans bilan. Lecture seule, PUR.
//  Les phrases des étapes et des causes : lageKlar1223.js (sans aucun import, l'écran V2 le lit aussi).
import { weekEinsaetze, geplanteSchicht } from "../../../lib/woche.js";
import { dayDate, isoDay } from "../../../lib/dates.js"; import { nichtAllesGeladen, QUELLE } from "../../../lib/planUngelesen.js";
import { endeText } from "../../../lib/einFenster1222.js";
import { istKeinName } from "../../../lib/dispo/wocheErsetzenPlan.js";
import { projektFuer } from "../../projekte/identitaet1222.js";
import { de, viele } from "./lageKlar1223.js";

const txt = (v) => (v == null ? "" : String(v)).trim();

/** Les Schichten planifiées (une personne = une Schicht) d'une semaine du plan. */
function schichten(week) {
  if (!week || !Array.isArray(week.blocks)) return [];
  const out = [];
  for (const e of weekEinsaetze(week)) {
    const d = dayDate(week.monday, e.tag), iso = d ? isoDay(d) : null;
    if (iso && geplanteSchicht(e) && !istKeinName(e.name)) out.push({ e, iso, person: txt(e.name), von: txt(e.von).slice(0, 5), ende: endeText(iso, e.von, e.bis) });
  }
  return out;
}
const summe = (l) => ({ schichten: l.length, personen: new Set(l.map((x) => x.person)).size });

/** Une période sans aucune Schicht finie : ce qui est planifié et quand vient le premier chiffre. */
export function wocheLeer(weeks = []) {
  const l = (weeks || []).flatMap(schichten), s = summe(l);
  if (!s.schichten) return { ...s, satz: nichtAllesGeladen(QUELLE.plan) ? "Der Wochenplan ist gerade nicht geladen. Sobald er da ist, zählt hier jede Stunde." : "In diesem Zeitraum ist noch niemand eingeplant. Sobald Schichten im Wochenplan stehen, zählt hier jede Stunde." };
  const erste = l.map((x) => x.ende).filter(Boolean).sort()[0] || "";
  return { ...s, satz: `Geplant sind ${viele(s.schichten, "Schicht", "Schichten")} für ${viele(s.personen, "Person", "Personen")}. Noch keine ist zu Ende${erste ? `; die erste endet am ${de(erste.slice(0, 10))} um ${erste.slice(11, 16)}, danach stehen hier die Stunden` : ""}.` };
}

/** Ce qu'on sait d'une Baustelle dont le bilan attend : la semaine en cours, aujourd'hui. null : plan non lu. */
export function projektStand(projekt, projekte = [], weeks = null, heute = "") {
  if (!Array.isArray(weeks) || !projekt) return null;
  const woche = weeks.filter((w) => { const d = w && w.monday ? dayDate(w.monday, 0) : null, mo = d ? isoDay(d) : ""; return mo && mo <= heute && (Date.parse(`${heute}T12:00:00Z`) - Date.parse(`${mo}T12:00:00Z`)) / 86400000 < 7; });
  if (!woche.length) return null;
  const l = woche.flatMap(schichten).filter((x) => { const p = projektFuer(projekte, x.e); return p && p.id === projekt.id; });
  const h = l.filter((x) => x.iso === heute), von = h.map((x) => x.von).filter(Boolean).sort()[0] || "", bis = h.map((x) => x.ende).filter(Boolean).sort().pop() || "";
  return { woche: summe(l), heute: { ...summe(h), von, bis: bis.slice(11, 16), morgen: !!bis && bis.slice(0, 10) > heute } };
}
