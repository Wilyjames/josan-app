// ============================================================
//  Z1 · C16 (13.12.2026) — DANS LA MATRICE DU REGLER : LES OBJECTIFS DE CHAQUE PROFIL (clé zwilling:concept_reste_1213 ;
//  AUS : jamais monté, la matrice d'hier). Pour chaque carte de profil : le maillon tenu, les objectifs préremplis
//  (ch. 11, origine « Startwert Kap. 11 »), mesurables ou non avec leur source, et le temps mort mesuré de sa boucle.
// ============================================================
import { useMemo } from "react";
import { tt } from "../../../i18n.js";
import { reglerZielZeile } from "./reglerZiele.js";
import { totzeitMessen, dauerText } from "./totzeit.js";
import { useConceptPlan } from "./laden.js";
import { useProfilSoll, eineSeiteSollAn } from "../eineSeite/sollZiele.js";   // HF1 ligne 13

const CSS = `
.zrz{display:flex;flex-direction:column;gap:6px;padding-top:var(--tbd-s2);border-top:1px solid var(--tbd-line-weich);min-width:0}
.zrz-glied{font-size:var(--tbd-t-xs);font-weight:650;color:var(--tbd-gold-tief)}
.zrz-herkunft{font-size:var(--tbd-t-xs);color:var(--tbd-muted)}
.zrz-liste{display:flex;flex-direction:column;gap:4px;margin:0;padding:0;list-style:none}
.zrz-liste li{display:flex;flex-direction:column;gap:1px;font-size:var(--tbd-t-sm);line-height:1.4;color:var(--tbd-ink);overflow-wrap:anywhere}
.zrz-liste small{font-size:var(--tbd-t-xs,.75rem);color:var(--tbd-muted)}
.zrz-liste li[data-messbar=nein]{color:var(--tbd-muted)}
.zrz-tz{font-size:var(--tbd-t-sm);color:var(--tbd-body)}
.zrz-tz b{font-variant-numeric:tabular-nums}
`;

/** @param {{ profil, plan? }} p — `plan` : bancs et scènes ({ schichten, durchState, lnState }) ; sinon la lecture commune. */
export default function ReglerMatrixZiele({ profil = "", plan = undefined, jetzt = null }) {
  const gelesen = useConceptPlan(plan === undefined);
  const p = plan !== undefined ? plan : gelesen;
  const tz = useMemo(() => (p && Array.isArray(p.schichten)
    ? totzeitMessen(p.schichten, { jetzt: jetzt ? new Date(jetzt) : new Date(), gelesen: { durch: !!p.durchState, ln: !!p.lnState } }) : null), [p, jetzt]);
  const sollKarte = useProfilSoll(eineSeiteSollAn());   // HF1 ligne 13 : le Soll de la Leitung (clé AUS : null, d'hier)
  const z = reglerZielZeile(profil, { totzeit: tz, soll: sollKarte });
  if (!z) return null;
  return (
    <div className="zrz" data-anker="zwilling.regler.ziele" data-profil={profil}>
      <style>{CSS}</style>
      <span className="zrz-glied">{tt(z.glied)}</span>
      <span className="zrz-herkunft">{tt("Ziele")} · {tt("Startwerte, solange die Leitung nichts festgelegt hat")}</span>
      <ul className="zrz-liste" aria-label={tt("Ziele")}>
        {z.ziele.map((x) => (
          <li key={x.id} data-ziel={x.id} data-messbar={x.messbar ? "ja" : "nein"}>
            <span>{tt(x.text)}</span>
            <small>{x.messbar ? `${tt("Quelle")}: ${x.quellen.map((q) => tt(q)).join(", ")}` : tt("noch nicht messbar")}</small>
            {x.soll != null ? <small data-soll-herkunft={x.herkunft === "Leitung" ? "leitung" : x.herkunft === "Standardwert" ? "standard" : "start"}>{tt("Soll")}: {x.soll > 0 ? `${tt("höchstens")} ${x.soll} ${tt(x.soll === 1 ? "offener Fall" : "offene Fälle")}` : tt("kein offener Fall")} · {tt(x.herkunft === "Leitung" ? "von der Leitung" : x.herkunft === "Standardwert" ? "Standardwert" : "Startwert")}</small> : null}
          </li>
        ))}
      </ul>
      {z.totzeit.map((t) => (
        <span key={t.key} className="zrz-tz" data-totzeit={t.key}>{tt("Totzeit")} · {tt(t.label)}: <b>{t.gemessen ? dauerText(t.medianH) : tt("nicht gemessen")}</b></span>
      ))}
    </div>
  );
}
