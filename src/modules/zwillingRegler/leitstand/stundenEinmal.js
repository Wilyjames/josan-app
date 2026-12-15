// ============================================================
//  HOTFIX 15.12.2026 — clé hotfix:stunden_einmal_1215 (revue externe, point 4, vérifiée par DOK).
//  Le défaut : une Schicht de 8 h bloquée par deux conditions (Unterkunft + Material) comptait 16 h dans la tuile
//  « Bedingungen » (bedingungenMessen ne dédupliquait qu'à l'intérieur d'une condition, zustandKacheln additionnait
//  ensuite toutes les conditions) ; la tuile « Ausnahmen » additionnait de même deux faits sur la même Schicht.
//  Clé AN :
//   · la tuile « Bedingungen » montre les heures DISTINCTES à risque (8 h) et le nombre de blocages (2) ;
//   · le détail par condition garde ses heures (8 h pour Unterkunft, 8 h pour Material) ;
//   · lever un seul blocage laisse les 8 h menacées (l'autre condition les tient encore) ;
//   · « Ausnahmen » : une Schicht touchée par plusieurs faits (même règle ou non) ne compte qu'une fois ; les heures
//     sans Schicht nommée (mesurées par le fait, ou forfait « geschätzt ») s'ajoutent comme hier ;
//   · « Lücke », « Bedingungen » et « Ausnahmen » ne s'additionnent jamais entre elles (aucune somme ici).
//  Pur. AUS : rien de ce fichier n'est appelé.
// ============================================================
import { faktTrifft } from "../stundenKette.js";
import { wahrheitAn } from "../kettePremium/wahrheit.js";
import { messungAn } from "../messung/schalter.js";
export { STUNDEN_EINMAL_SCHALTER, stundenEinmalAn } from "./stundenEinmalSchalter.js";

const txt = (v) => (v == null ? "" : String(v)).trim();
const R1 = (x) => Math.round(x * 10) / 10;
/** L'identité d'une Schicht planifiée (un Einsatz) : son id, sinon Schicht + jour + personne. */
export const schichtId = (x) => (x && x.e && x.e.id != null ? String(x.e.id) : `${txt(x && x.sid)}|${txt(x && x.iso)}|${txt(x && x.e && x.e.name)}`);

/** Les Schichten planifiées qu'un fait nomme, lues comme stundenVoll (ziele.js) les lit : { [id]: stunden }, ou null
 *  quand les heures du fait ne viennent pas d'une Schicht (heures mesurées du fait, forfait). */
export function schichtenDesFalls(fall, einsaetze = []) {
  const f = fall || {};
  const echt = Number(f.stunden);
  if (Number.isFinite(echt) && echt >= 0 && f.stunden !== null && f.stunden !== "") return null;
  const liste = (einsaetze || []).filter((x) => x && x.geplant !== false);
  const treffer = wahrheitAn() || messungAn()
    ? liste.filter((x) => faktTrifft(f, x, true))
    : liste.filter((x) => (f.sid && x.sid && String(f.sid) === x.sid)
      || (!f.sid && f.baustelle && f.tag && x.baustelle === txt(f.baustelle) && x.iso === String(f.tag).slice(0, 10)
        && (!f.person || txt(x.e && x.e.name) === txt(f.person))));
  if (!treffer.length) return null;
  const je = {};
  for (const x of treffer) je[schichtId(x)] = x.stunden || 0;
  return je;
}

/** Ajoute les heures d'un fait au groupe d'exception `g` (ausnahmen.js), sans compter deux fois la même Schicht.
 *  `hh` : ce que stundenVoll a mesuré pour ce fait. Rend les heures du groupe. */
export function ausnahmeDazu(g, fall, einsaetze, hh) {
  if (!g.schichten) { g.schichten = {}; g.ohne = 0; }
  const je = hh && hh.art === "plan" ? schichtenDesFalls(fall, einsaetze) : null;
  if (je) Object.assign(g.schichten, je);
  else g.ohne = R1(g.ohne + ((hh && hh.h) || 0));
  return R1(Object.values(g.schichten).reduce((s, h) => s + h, 0) + g.ohne);
}

/** La tuile « Bedingungen » : heures distinctes à risque, nombre de blocages (condition × Schicht), Schichten touchées.
 *  Seules les conditions mesurées en heures comptent (b.stunden != null), comme hier. */
export function bedingungenEinmal(bed = []) {
  const alle = {};
  let blockaden = 0;
  for (const b of bed || []) {
    if (!b || b.stunden == null || !b.schichten) continue;
    for (const [id, h] of Object.entries(b.schichten)) { alle[id] = h; blockaden += 1; }
  }
  const ids = Object.keys(alle);
  return { stunden: R1(ids.reduce((s, id) => s + alle[id], 0)), blockaden, schichten: ids.length };
}

/** Le complément du sous-titre de la tuile « Bedingungen » : « · 2 Blockaden auf 1 Schicht » ; rien sans blocage relié. */
export function bedingungenEinmalText(bed = []) {
  const { blockaden, schichten } = bedingungenEinmal(bed);
  if (!blockaden) return "";
  return ` · ${blockaden} ${blockaden === 1 ? "Blockade" : "Blockaden"} auf ${schichten} ${schichten === 1 ? "Schicht" : "Schichten"}`;
}

/** La tuile « Ausnahmen » : la somme des exceptions, une Schicht une fois (union des Schichten de toutes les exceptions)
 *  plus les heures sans Schicht. Une exception d'avant la clé (sans `schichten`) compte ses heures comme hier. */
export function ausnahmenEinmal(aus = []) {
  const alle = {};
  let ohne = 0;
  for (const a of aus || []) {
    if (!a || a.stunden == null) continue;
    if (a.schichten) { Object.assign(alle, a.schichten); ohne += a.ohne || 0; } else ohne += a.stunden;
  }
  return R1(Object.values(alle).reduce((s, h) => s + h, 0) + ohne);
}
