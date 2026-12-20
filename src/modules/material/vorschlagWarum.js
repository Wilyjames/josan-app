// ============================================================
//  N4 · 13.12.2026 — ligne 208 du tableau final (M4.6 « Warum? remonte au premier événement »).
//  Hier, un Vorschlag du radar Material ne portait qu'un texte statique (`detail`). Ici, sous la clé
//  zwilling:material_warum_1213 (AUS par défaut), la chaîne est rebâtie à chaque ouverture depuis les données réelles :
//   · le constat (le titre du Vorschlag) ;
//   · les mouvements réels de l'article (sur ce chantier quand le Vorschlag en nomme un), datés et vieillis ;
//   · le jour où le matériel est sorti (« draußen seit »), quand le radar le donne ;
//   (le motif du radar, `detail`, est déjà écrit sur la carte juste au-dessus : il n'est pas répété.)
//  Le maillon daté le plus ancien est marqué « erstes Ereignis ». Rien de daté : on le dit, on n'invente pas.
//  Même forme de chaîne que le « Warum? » vivant du Zwilling (conceptReste/warum.js), dont l'âge relatif est repris.
//  Pur. Aucun montant, aucune donnée de paie ni de santé.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { alterText } from "../zwillingRegler/conceptReste/warum.js";
import { normName } from "./logic.js";

export const MATERIAL_WARUM_SCHALTER = "zwilling:material_warum_1213";
export function materialWarumAn() { try { return schalterAn(MATERIAL_WARUM_SCHALTER) === true; } catch { return false; } }

const BEWEGUNG_WORT = Object.freeze({
  ausgabe: "Ausgegeben", rueckgabe: "Zurückgegeben", verbrauch: "Verbrauch gemeldet", verlust: "Verlust gemeldet",
  schaden: "Schaden gemeldet", defekt_erledigt: "Defekt erledigt",
});
export const MAX_BEWEGUNGEN = 6;

const ms = (x) => { const s = String(x || ""); const t = Date.parse(/^\d{4}-\d{2}-\d{2}$/.test(s) ? `${s}T12:00:00Z` : s); return Number.isFinite(t) ? t : null; };
const txt = (v) => (v == null ? "" : String(v).replace(/\s+/g, " ").trim());
const wert = (fakten, name) => { const f = (Array.isArray(fakten) ? fakten : []).find((x) => Array.isArray(x) && x[0] === name); return f ? f[1] : null; };

/**
 * @param v   un Vorschlag de `materialVorschlaege` ({ typ, titel, artikelId, baustelle, fakten, detail, ... })
 * @param ctx { bewegungen, jetzt }
 * @returns [{ art, text, zeit?, alter?, erstes?, menge?, wer?, baustelle? }] — le constat, le vécu daté (récent → ancien),
 *          le reste non daté, ou le mot « rien de daté ».
 */
export function materialWarum(v, { bewegungen = [], jetzt = new Date() } = {}) {
  if (!v) return [];
  const kopf = [{ art: "fakt", text: txt(v.titel) }];
  const datiert = [];
  const kontext = [];
  const ort = v.baustelle ? normName(v.baustelle) : "";
  const eigene = (Array.isArray(bewegungen) ? bewegungen : [])
    .filter((b) => b && b.artikelId === v.artikelId && (!ort || normName(b.baustelle) === ort) && ms(b.ts) != null)
    .sort((a, b) => ms(b.ts) - ms(a.ts));
  for (const b of eigene.slice(0, MAX_BEWEGUNGEN)) {
    datiert.push({ art: "bewegung", text: BEWEGUNG_WORT[b.typ] || "Bewegung", zeit: String(b.ts), alter: alterText(b.ts, jetzt),
      menge: b.menge != null ? b.menge : null, wer: txt(b.empfaenger || b.wer), baustelle: ort ? "" : txt(b.baustelle) });
  }
  const seit = wert(v.fakten, "Draußen seit");
  if (seit && /^\d{4}-\d{2}-\d{2}/.test(String(seit))) {
    const s = String(seit).slice(0, 10);
    if (!datiert.some((x) => String(x.zeit).slice(0, 10) === s && x.text === "Ausgegeben"))
      datiert.push({ art: "seit", text: "Seitdem draußen", zeit: s, alter: alterText(s, jetzt) });
  }
  if (eigene.length > MAX_BEWEGUNGEN) kontext.push({ art: "mehr", text: `${eigene.length - MAX_BEWEGUNGEN} ältere Bewegungen im Journal` });
  const j = jetzt instanceof Date ? jetzt.getTime() : ms(jetzt);
  const sortiert = datiert.sort((x, y) => ms(y.zeit) - ms(x.zeit));
  const vergangen = sortiert.filter((x) => ms(x.zeit) <= j);
  if (vergangen.length) vergangen[vergangen.length - 1].erstes = true;
  const kette = [...kopf, ...sortiert, ...kontext];
  if (!vergangen.length) kette.push({ art: "unbekannt", text: "Erstes Ereignis: keine datierte Bewegung zu diesem Vorschlag — nichts wird angenommen." });
  return kette;
}
