// ============================================================
//  AUTO-KOMM (14.12.2026) — clé `concept:impakt_vor_speichern_1214`. Fiche : docs/schalter/concept-impakt-vor-speichern-1214.md
//  Audit AUTO-GELD #90 (register.js « plan_wirkung_vor_speichern », codiert:false) — décision DOK, voie (B) : on ne touche
//  PAS au chemin d'écriture du Wochenplan ; la Wirkung est calculée sur la semaine « comme si » et montrée AVANT le clic
//  qui écrit. Le bandeau d'après (zwilling:plan_wirkung_1213, avec Rückgängig) reste tel quel.
//
//  ICI : le geste « + Mitarbeiter » d'un Kasten (App.jsx, la ligne de l'ImpaktVorschau schicht_besetzung, COMPLÉTÉE).
//  Avant le clic, la semaine « comme si » = la même semaine avec UNE personne de plus dans ce Kasten ce jour-là, à la
//  fonction qui manque d'abord à la Sollbesetzung (sollAbgleich), sinon la fonction la plus planifiée du Kasten ce jour.
//  Calculs d'hier, sans copie : wirkungRechnen.js (weekAuslastung → heures ; sollAbgleich → Besetzung). L'ArbZG dépend de
//  QUI sera choisi : elle n'est pas devinée, la ligne le dit.
//  AUS (absente, autre valeur, carte illisible) : rien rendu, rien calculé. Lecture seule : rien n'est écrit, aucun
//  montant, aucune donnée de paie. Styles propres (préfixe zvs-), jetons de l'app, clair et sombre, sans px sauf 1px.
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { schalterAn } from "../../../data/backendFlag.js";
import { sollAbgleich } from "../../../lib/sollBesetzung.js";
import { fnCode } from "../../projekte/logic.js";
import { stundenWirkung, abdeckungWirkung, stundenText } from "../../einsatzsteuerung/planWirkung/wirkungRechnen.js";
import KastenErsatz from "../../zwillingFolgen/KastenErsatz.jsx"; import { kastenOffen } from "../../zwillingFolgen/kastenOffen1225.js"; import { folgenVorGesteAn, loestAllesAn } from "../../zwillingFolgen/schalter.js";   // ZWILLING-SMART-2 (25.12)
import { wochenplanImpakt1216An, personWirkungSchnell } from "./impaktSchnell1216.js";   // FIX-VITESSE 1216 (perf:wochenplan_impakt_1216 ; AUS : rien)

export const IMPAKT_VOR_SPEICHERN_SCHALTER = "concept:impakt_vor_speichern_1214";
/** Seul « an » allume ; toute erreur = AUS. */
export const impaktVorSpeichernAn = () => { try { return schalterAn(IMPAKT_VOR_SPEICHERN_SCHALTER) === true; } catch { return false; } };

export const VORSCHAU_NAME = "Neue Person (Vorschau)";
const TAGE = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
const sicher = (f, ersatz) => { try { return f(); } catch { return ersatz; } };
const txt = (v) => (v == null ? "" : String(v).trim());

/** La fonction de la personne « comme si » : celle qui manque d'abord au Soll, sinon la plus planifiée ce jour. */
export function vorschauFunktion(block, d) {
  const fehlt = sicher(() => sollAbgleich(block, d), []).find((x) => x && x.fehlt > 0);
  if (fehlt && txt(fehlt.funktion)) return txt(fehlt.funktion);
  const n = new Map();
  for (const p of (block && block.pers) || []) {
    const f = txt(p && p.perDay && p.perDay[d] && p.perDay[d].funktion);
    if (f && (txt(p.perDay[d].gemeldet) || txt(p.perDay[d].abgerechnet))) n.set(f, (n.get(f) || 0) + 1);
  }
  return [...n.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] || "";
}

/** La semaine « comme si » : une personne de plus dans le Kasten `bi`, jour `d`. Pur : `week` n'est pas touchée. */
export function wocheMitPerson(week, bi, d, funktion) {
  if (!week || !Array.isArray(week.blocks) || !week.blocks[bi]) return null;
  const blocks = week.blocks.slice();
  const b = blocks[bi];
  const perDay = Array.from({ length: 7 }, (_, i) => (i === d ? { funktion, gemeldet: VORSCHAU_NAME } : {}));
  blocks[bi] = { ...b, pers: [...(b.pers || []), { perDay }] };
  return { ...week, blocks };
}

/** L'effet « comme si » : { funktion, minuten, besetzung: { fehltVor, fehltNach } | null }, ou null (rien à dire). */
export function wirkungVorab(week, bi, d, schnell = false) {   // FIX-VITESSE 1216 : `schnell` (clé perf:wochenplan_impakt_1216) — la seule personne « comme si », sur son Kasten ; false : hier
  const block = week && week.blocks ? week.blocks[bi] : null;
  if (!block || !Number.isInteger(d) || d < 0 || d > 6) return null;
  const funktion = vorschauFunktion(block, d);
  const neu = wocheMitPerson(week, bi, d, funktion);
  if (!neu) return null;
  const kurz = schnell ? sicher(() => personWirkungSchnell(week, neu, bi, VORSCHAU_NAME), null) : null;
  const st = kurz !== null ? kurz : sicher(() => stundenWirkung(week, neu), []).find((x) => x.name === VORSCHAU_NAME);
  const ab = sicher(() => abdeckungWirkung(week, neu, new Map([[bi, new Set([d])]])), [])[0] || null;
  const minuten = st ? st.deltaMin : 0;
  if (!minuten && !ab) return null;
  return { funktion, tagKurz: TAGE[d], minuten, besetzung: ab ? { fehltVor: ab.fehltVor, fehltNach: ab.fehltNach } : null };
}

const CSS = `
.zvs{grid-column:1/-1;margin:var(--sp-1,.25rem) 0 0;padding:.4rem .6rem;border:1px solid var(--linie-weich);border-radius:.6rem;background:color-mix(in oklab,var(--akzent) 4%,var(--flaeche));color:var(--tinte);font-size:var(--fs-sm);line-height:1.4;min-width:0;max-width:100%;box-sizing:border-box;overflow-wrap:anywhere}
.zvs-marke{display:block;font-size:var(--fs-xs);font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--akzent-tx)}
.zvs ul{margin:.2rem 0 0;padding:0;list-style:none;display:flex;flex-direction:column;gap:.1rem}
.zvs li[data-ton=ok]{color:var(--st-ok)}
.zvs-leise{color:var(--tx-muted)}
`;

/** Le volet « vor dem Speichern » sous « + Mitarbeiter ». AUS : null. */
export default function WirkungVorab({ week, bi, d }) {
  const an = impaktVorSpeichernAn();
  const schnell = wochenplanImpakt1216An();   // FIX-VITESSE 1216 (perf:wochenplan_impakt_1216) : AN, la seule personne « comme si » sur son Kasten
  const w = useMemo(() => (an ? wirkungVorab(week, bi, d, schnell) : null), [an, week, bi, d, schnell]);
  const zwilling = folgenVorGesteAn() && loestAllesAn(), offen = useMemo(() => (zwilling ? sicher(() => kastenOffen(week, bi, d), null) : null), [zwilling, week, bi, d]);   // Schlüssel aus : wie gestern
  const [war, setWar] = useState(false); if (offen && !war) setWar(true);   // nach dem Druck ist die Stelle besetzt : « Rückgängig » bleibt stehen
  const hier = zwilling && (offen || war) ? <KastenErsatz key={`${week.tag}|${bi}|${d}`} offen={offen} /> : null;
  if (!w) return hier;
  const fn = w.funktion ? fnCode(w.funktion) || w.funktion : "";
  return (
    <div className="zvs" data-anker="zwilling.vor-speichern" data-geste="person_dazu">
      {schnell ? <style href="fix1216-zvs" precedence="fix1216">{CSS}</style> : <style>{CSS}</style>}
      <span className="zvs-marke">{tt("Vor dem Speichern")} · {tt("mit einer Person mehr")}{fn ? ` (${fn})` : ""}</span>
      <ul>
        {w.besetzung ? (
          <li data-ton={w.besetzung.fehltNach < w.besetzung.fehltVor && w.besetzung.fehltNach === 0 ? "ok" : undefined}>
            {tt("Besetzung")} {w.tagKurz}: {w.besetzung.fehltVor === 0 ? tt("Soll schon erfüllt") : `${tt("es fehlen")} ${w.besetzung.fehltVor} → ${w.besetzung.fehltNach}`}
          </li>
        ) : null}
        {w.minuten ? <li>{stundenText(w.minuten, true)} {tt("geplant in dieser Woche")}</li> : null}
        {hier ? null : <li className="zvs-leise">{tt("ArbZG prüft sich, sobald die Person gewählt ist.")}</li>}
      </ul>{hier}
    </div>
  );
}
