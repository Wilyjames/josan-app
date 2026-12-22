// ============================================================
//  V2 · ÉCRANS · szenarienEcht/fahrt1222.js (C2-KONZEPT, 22.12.2026) — clé fix:szenarien_ausfall_fahrt_1222 (schalter.js), AUS.
//  Recette des 60 cas, D12 (R09) : quand la personne qui tombe conduit, la réponse nomme le véhicule et le reste de l'équipe.
//  Sources déjà dans l'état de l'app : Fuhrpark (Fahrzeuge, Zuordnungen) et, si fix:v2_fahrer_echt_1219 l'a déposée, la carte des
//  Führerscheine, jugée par le même outil (ressourcen/lesen/fahrzeugeLesen.js fahrerAusApp : oui / non / inconnu, jamais de détail).
//  Le plan ne dit pas qui monte dans la voiture : « In der Schicht bleiben », jamais « Mitfahrer sind ». PUR.
// ============================================================
import { fahrerAusApp } from "../../ressourcen/lesen/fahrzeugeLesen.js";
import { v2Werkzeuge } from "../../anschluss/werkzeugTor.js";

const liste = (v) => (Array.isArray(v) ? v : []);
const txt = (v) => (v == null ? "" : String(v)).trim();
const datum = (iso) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}`;

export function fahrtQuellen(stand) {
  const fp = stand && stand.fuhrpark;
  if (!fp || !Array.isArray(fp.fahrzeuge) || !Array.isArray(fp.zuordnungen)) return { gelesen: false };
  return { gelesen: true, fahrzeuge: fp.fahrzeuge, zuordnungen: fp.zuordnungen, fuehrerscheine: (stand && stand.fuehrerscheine) || null };
}

/** → une phrase, ou null (la personne n'a aucun véhicule ce jour-là). */
export function fahrtFolge(q, { person, engagementId, zuteilungen, tag, name, werkzeuge = v2Werkzeuge } = {}) {
  if (!q || !q.gelesen) return "Fahrzeug: nicht gelesen.";
  const z = q.zuordnungen.filter((x) => x && x.fahrzeugId && txt(x.mitarbeiterId) === txt(person) && txt(x.von) && txt(x.von).slice(0, 10) <= tag && (!txt(x.bis) || txt(x.bis).slice(0, 10) >= tag));
  if (!z.length) return null;
  const fz = [...new Set(z.map((x) => { const f = q.fahrzeuge.find((y) => y && y.id === x.fahrzeugId); return txt(f && (f.kennzeichen || f.bezeichnung || f.name)) || "ohne Kennzeichen"; }))].sort();
  const rest = [...new Set(liste(zuteilungen).filter((x) => x && x.engagementId === engagementId && x.ressourceId !== person).map((x) => x.ressourceId))];
  const kopf = `Fahrzeug ${fz.join(", ")} ist am ${datum(tag)} dieser Person zugeordnet: es braucht einen neuen Fahrer.`;
  if (!rest.length) return `${kopf} Sonst ist niemand in dieser Schicht.`;
  let w = null; try { w = werkzeuge(); } catch { w = null; }
  const urteil = fahrerAusApp({ personIds: rest, fuehrerscheine: q.fuehrerscheine }, w || {});
  const je = (s) => urteil.filter((u) => u.fuehrerschein === s).map((u) => u.personId);
  const namen = (ids) => { const n = ids.map(name), k = new Map(); for (const x of n) k.set(x, (k.get(x) || 0) + 1); return [...k].map(([x, a]) => (a > 1 ? `${a} × ${x}` : x)).sort((a, b) => a.localeCompare(b, "de")).join(", "); };
  const ok = je("gueltig");
  const fs = ok.length ? `Führerschein gültig: ${namen(ok)}.` : je("unbekannt").length ? "Führerschein im Team: nicht gelesen." : "Niemand davon hat einen gültigen Führerschein.";
  return `${kopf} In der Schicht bleiben: ${namen(rest)}. ${fs}`;
}
