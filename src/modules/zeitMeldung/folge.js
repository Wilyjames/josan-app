// ============================================================
//  M3 · LOT L2 · VAGUE 2 (30.11.2026, C09) — LA SUITE D'UNE NACHMELDUNG OU D'UNE RÉKLAMATION ACCORDÉE.
//
//  LE CONSTAT : « genehmigt » s'arrêtait sur la décision. `abwesenheitWirkung` ne connaît que urlaub et
//  krank ; le MA lisait « angenommen — wird eingeplant / wird korrigiert », et rien ne disait à personne
//  de le faire. La propriétaire a suivi la recommandation du lot (vague 2) :
//    · Nachmeldung genehmigt → une TÂCHE pour l'Einsatzleitung : saisir l'Ist de ce jour (lien vers la
//      semaine) ;
//    · Reklamation genehmigt → une TÂCHE pour le Lohn : la correction (avec motif si le mois est clos —
//      la späte Korrektur de la Zeiterfassung) ;
//    · l'Antrag ne se dit « erledigt » que lorsque l'Ist (ou la correction) EXISTE dans le Zeitbefund.
//  JAMAIS d'effet automatique sur l'Ist ni sur la paie : ce module LIT le Zeitbefund, n'y écrit rien,
//  et ne pose sur l'Antrag qu'une marque `folge.erledigtAm` (le statut stocké reste « genehmigt » : la
//  garde de forme du serveur ne connaît pas « erledigt », et rien de la paie ne lit cette marque).
//
//  INTERRUPTEUR : read_from["zeit:meldung_folge_1130"] = "an". AUS (absent) : aucune tâche, aucune marque.
//  Fiche : docs/schalter/zeit-meldung-folge-1130.md
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { clean } from "../../lib/format.js";
import { weekTagFor } from "../../lib/dates.js";
import { NACHMELDUNG, REKLAMATION } from "./logic.js";

export const ZEIT_MELDUNG_FOLGE_SCHALTER = "zeit:meldung_folge_1130";
export function zeitMeldungFolgeAn(o = {}) {
  if (typeof o.an === "boolean") return o.an;
  try { return schalterAn(ZEIT_MELDUNG_FOLGE_SCHALTER) === true; } catch { return false; }
}

/** Qui porte la suite (les mêmes profils que ceux qui décident : App.jsx Antraege). */
export const FOLGE_ROLLEN = Object.freeze({
  [NACHMELDUNG]: Object.freeze(["einsatzleiter", "teamleiter", "chefin", "master"]),
  [REKLAMATION]: Object.freeze(["lohn", "chefin", "master"]),
});
export const FOLGE_AN = Object.freeze({ [NACHMELDUNG]: "dispo:einsatzleiter", [REKLAMATION]: "dispo:lohn" });
export const FOLGE_TYP = "zeit_meldung_folge";
export const folgeId = (antragId) => `zeit-meldung-folge:${antragId}`;

const tagVon = (a) => { const t = String((a && a.von) || "").slice(0, 10); return /^\d{4}-\d{2}-\d{2}$/.test(t) ? t : ""; };
const tagDe = (t) => (t ? `${t.slice(8, 10)}.${t.slice(5, 7)}.${t.slice(0, 4)}` : "");
const gleich = (x, y) => clean(x).toLowerCase() === clean(y).toLowerCase();

/** La semaine du plan qui porte ce jour (même fabrique que le plan : weekTagFor(lundi)). */
export function wocheVonTag(tag) {
  if (!tag) return "";
  const [j, m, d] = tag.split("-").map(Number);
  const dt = new Date(j, m - 1, d, 12);
  dt.setDate(dt.getDate() - ((dt.getDay() + 6) % 7));
  return weekTagFor(dt);
}

/** L'Antrag porte-t-il une suite ? (Nachmeldung ou Reklamation, accordée, pas encore réglée, pas retirée). */
export function folgeOffen(a) {
  return !!(a && (a.typ === NACHMELDUNG || a.typ === REKLAMATION) && a.status === "genehmigt"
    && !a.deletedAt && !a.geloescht && !(a.folge && a.folge.erledigtAm) && tagVon(a));
}

/** LA TÂCHE (une cloche « Zu erledigen », id fixe : un second accord ne double rien). Pure. */
export function folgeAufgabe(a) {
  if (!a || (a.typ !== NACHMELDUNG && a.typ !== REKLAMATION)) return null;
  const tag = tagVon(a);
  if (!tag) return null;
  const wer = clean(a.name) || "Mitarbeiter";
  const bs = clean(a.baustelle || (a.bezug && a.bezug.baustelle));
  const woche = wocheVonTag(tag);
  const ziel = { view: "durchfuehrung", ...(woche ? { weekTag: woche } : {}) };
  if (a.typ === NACHMELDUNG) {
    const std = Number(a.gemeldetMin) > 0 ? ` · ${String(Math.round((Number(a.gemeldetMin) / 60) * 100) / 100).replace(".", ",")} Std.` : "";
    return { id: folgeId(a.id), an: FOLGE_AN[NACHMELDUNG], typ: FOLGE_TYP, prioritaet: "wichtig",
      titel: "Nachmeldung genehmigt — Ist-Zeit erfassen",
      text: `${wer} · ${tagDe(tag)}${bs ? " · " + bs : ""}${std} — die Schicht in den Plan und die Ist-Zeit dieses Tages in die Zeiterfassung eintragen. Erst dann ist die Nachmeldung erledigt.`,
      ziel };
  }
  return { id: folgeId(a.id), an: FOLGE_AN[REKLAMATION], typ: FOLGE_TYP, prioritaet: "wichtig",
    titel: "Reklamation genehmigt — Korrektur erfassen",
    text: `${wer} · ${tagDe(tag)}${bs ? " · " + bs : ""} — die Korrektur in der Zeiterfassung erfassen`
      + (a.monatAbgeschlossen ? " (Monat abgeschlossen: späte Korrektur mit Grund)." : ".")
      + " Erst dann ist die Reklamation erledigt.",
    ziel };
}

/** Le Zeitbefund de CETTE personne ce jour-là (par maId, sinon par nom). */
function befundeDesTages(a, zeitbefunde) {
  const tag = tagVon(a);
  const maId = clean(a.maId);
  return Object.values(zeitbefunde && typeof zeitbefunde === "object" ? zeitbefunde : {})
    .filter((z) => z && String(z.tag || "").slice(0, 10) === tag && z.person
      && ((maId && clean(z.person.maId) === maId) || (!clean(z.person.maId) || !maId ? gleich(z.person.name, a.name) : false)));
}

/** LA CONDITION DE CLÔTURE (pure) : « ist » si une Ist-Zeit est saisie pour ce jour (Nachmeldung), « korrektur »
 *  si une correction a été posée APRÈS l'accord (Reklamation) ; sinon null. Rien n'est jamais déduit du plan. */
export function folgeErfuellt(a, zeitbefunde) {
  if (!folgeOffen(a)) return null;
  const zb = befundeDesTages(a, zeitbefunde);
  if (a.typ === NACHMELDUNG)
    return zb.some((z) => (z.quellen && z.quellen.ist) || (z.ist && (z.ist.von || z.ist.bis))) ? "ist" : null;
  const ab = String(a.entschieden || "");
  return zb.some((z) => (z.korrekturen || []).some((k) => k && k.ts && (!ab || String(k.ts) >= ab))) ? "korrektur" : null;
}

/** Ce profil porte-t-il la suite de cet Antrag ? */
export function folgeFuer(a, drole) {
  return !!(a && drole && (FOLGE_ROLLEN[a.typ] || []).includes(drole));
}

/** Les suites ouvertes que CE profil porte (la sentinelle filtre ICI, AVANT toute lecture du Zeitbefund). */
export function folgenFuer(antraege, drole) {
  return (Array.isArray(antraege) ? antraege : []).filter((a) => folgeOffen(a) && folgeFuer(a, drole));
}

/** Appelé par la suite unique de la décision (abwesenheit/wirkung.js) : l'accord pose la tâche, le retrait
 *  de l'accord la retire. Rend ce qui a été fait ; jamais d'exception (best-effort, la décision est écrite). */
export async function zeitMeldungFolgeNachEntscheid({ vorher = null, nachher = null, an, glocke } = {}) {
  const a = nachher || vorher;
  if (!a || (a.typ !== NACHMELDUNG && a.typ !== REKLAMATION) || !zeitMeldungFolgeAn({ an })) return null;
  const war = !!(vorher && vorher.status === "genehmigt"), ist = !!(nachher && nachher.status === "genehmigt");
  try {
    if (!war && ist) { const n = folgeAufgabe(nachher); if (n) { await glocke.sende(n); return { aufgabe: n.id }; } }
    if (war && !ist) { await glocke.zurueckziehen(folgeId(a.id)); return { zurueckgezogen: folgeId(a.id) }; }
  } catch (e) { console.warn("[zeitMeldung] Folge", e); return { fehler: String((e && e.message) || e) }; }
  return null;
}

/** UN TOUR DE LA SENTINELLE (pur sauf ses deux portes passées en paramètre) : pour chaque suite ouverte que CE
 *  profil porte et dont la condition est remplie, la porte marque l'Antrag « erledigt » et la tâche est retirée.
 *  `zeitbefunde` null (pas encore lu, lecture tombée) : rien — une source absente ne prouve rien. */
export async function folgeLauf({ antraege = [], drole = null, zeitbefunde = null, erledigen, glocke, akteur = null, an } = {}) {
  if (!zeitMeldungFolgeAn({ an }) || !zeitbefunde || typeof zeitbefunde !== "object") return [];
  const out = [];
  for (const a of Array.isArray(antraege) ? antraege : []) {
    if (!folgeOffen(a) || !folgeFuer(a, drole)) continue;
    const was = folgeErfuellt(a, zeitbefunde);
    if (!was) continue;
    const r = await erledigen({ id: a.id, was, akteur });
    if (r && r.ok) {
      try { await glocke.zurueckziehen(folgeId(a.id)); } catch (e) { console.warn("[zeitMeldung] Folge-Glocke", e); }
      out.push({ id: a.id, was });
    }
  }
  return out;
}
