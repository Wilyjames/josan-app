// ============================================================
//  Z1 · Q3 · lignes 135 et O3 (13.12.2026, clé zwilling:q3_konzept_1213 ; AUS : aucun nœud, aucune lecture) — la carte
//  « Alle Vorschläge nach Wirkung » de l'onglet « Vorschlag » du Planungsassistent : Personal, Material et Fahrgemeinschaft
//  dans UNE liste rangée par heures en jeu (q3/alleVorschlaege.js). Lit une fois par séance, avec les MÊMES lectures et les
//  MÊMES clés de cache que les modules (A8 les fait relire à l'envoi du plan) : le plan (conceptPlanLesen), Material
//  (["material","inventar"]), les Vorschläge Fahrgemeinschaft (["fahrgemeinschaft","vorschlaege"]), et les propositions du
//  Netz mesurées au serveur (zwilling_q3_netz_wirkung : refus, droit ou fonction absente = « nicht gelesen »). Rien n'est écrit.
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { q3An } from "./schalter.js";
import { personalEintraege, materialEintraege, fahrgemeinschaftEintraege, netzEintraege, alleNachWirkung, eintragWirkung, MODUL_WORT } from "./alleVorschlaege.js";
import { Z36_CSS } from "../r36/stil.js";

const sicher = (p) => Promise.resolve().then(p).catch(() => null);
async function echtLesen() {
  const [{ queryClient }, { berlinTag }] = await Promise.all([import("../../../data/queryClient.js"), import("../../../lib/dates.js")]);
  const heute = berlinTag(new Date());
  const [plan, mat, fg, netz] = await Promise.all([
    sicher(async () => (await import("../conceptReste/laden.js")).conceptPlanLesen({ heute })),
    sicher(async () => { const { materialRepository } = await import("../../material/repository.js");
      return queryClient.fetchQuery({ queryKey: ["material", "inventar"], queryFn: () => materialRepository.uebersicht() }); }),
    sicher(async () => { const { fgVorschlagRepository } = await import("../../fahrgemeinschaft/repository.js");
      return queryClient.fetchQuery({ queryKey: ["fahrgemeinschaft", "vorschlaege"], queryFn: () => fgVorschlagRepository.liste() }); }),
    sicher(async () => { const { supabase } = await import("../../../supabase.js");
      const { data, error } = await supabase.rpc("zwilling_q3_netz_wirkung", {}); return error ? null : data; }),
  ]);
  const weeks = plan && Array.isArray(plan.weeks) ? plan.weeks : null;
  let material = null;
  if (mat && typeof mat === "object") {
    const { materialVorschlaege } = await import("../../material/logic.js");
    material = { vorschlaege: materialVorschlaege(mat.inventar || [], mat.bewegungen || [], weeks || [], { entscheidungen: mat.vorschlagEntscheidungen || {}, rueckgaben: mat.rueckgaben || [] }),
      inventar: mat.inventar || [], bewegungen: mat.bewegungen || [] };
  }
  return { heute, weeks, material, fahrgemeinschaft: Array.isArray(fg) ? fg : null, netz: Array.isArray(netz) ? netz : null };
}
let LESER = echtLesen;
let LESUNG = null;
/** Bancs et scènes : un lecteur sans réseau. Remet le cache à zéro. */
export function alleVorschlaegeLeserSetzen(fn) { LESER = typeof fn === "function" ? fn : echtLesen; LESUNG = null; }
function lesen() {
  if (!LESUNG) LESUNG = Promise.resolve().then(() => LESER()).catch(() => ({ heute: "", weeks: null, material: null, fahrgemeinschaft: null, netz: null }));
  return LESUNG;
}

/** Les trois sources → la liste unique. `d` : ce que lit `lesen()` ; `zeilen` : le brouillon. */
export function alleRechnen(d, zeilen) {
  const q = d || {};
  return alleNachWirkung({
    personal: personalEintraege(zeilen),
    material: q.material ? materialEintraege(q.material.vorschlaege, { weeks: q.weeks, inventar: q.material.inventar, bewegungen: q.material.bewegungen, heute: q.heute }) : null,
    fahrgemeinschaft: fahrgemeinschaftEintraege(q.fahrgemeinschaft, { weeks: q.weeks, heute: q.heute }),
    netz: netzEintraege(q.netz),
  });
}

export const SICHTBAR = 8;
const std = (h) => `${String(h).replace(".", ",")} Std.`;

export const Q3_ALLE_CSS = `
.q3-alle{margin-top:10px}
.q3-alle-quellen{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 2px}
.q3-alle-quelle{display:inline-flex;align-items:center;gap:6px;min-height:26px;padding:0 10px;border-radius:999px;border:1px solid var(--linie-weich);font-size:var(--fs-xs);color:var(--tx-body);white-space:nowrap}
.q3-alle-quelle b{font-weight:700;color:var(--tinte);font-variant-numeric:tabular-nums}
.q3-alle-quelle[data-gelesen=nein]{color:var(--tx-muted);border-style:dashed}
.q3-alle-liste{display:flex;flex-direction:column;margin:4px 0 0;padding:0;list-style:none;min-width:0}
.q3-alle-z{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:start;gap:2px 10px;padding:9px 0;border-top:1px solid var(--linie-weich);min-width:0}
.q3-alle-z:first-child{border-top:0}
.q3-alle-rang{min-width:22px;font-size:var(--fs-xs);font-weight:700;color:var(--tx-muted);font-variant-numeric:tabular-nums;padding-top:2px}
.q3-alle-was{display:flex;flex-direction:column;gap:2px;min-width:0}
.q3-alle-was b{font-size:var(--fs-sm);font-weight:650;color:var(--tinte);overflow-wrap:anywhere}
.q3-alle-was small{font-size:var(--fs-xs);color:var(--tx-muted);overflow-wrap:anywhere}
.q3-alle-modul{align-self:flex-start;display:inline-flex;align-items:center;min-height:20px;padding:0 8px;border-radius:999px;background:var(--akzent-weich);color:var(--akzent-tx);font-size:var(--fs-xs);font-weight:700;letter-spacing:.02em}
.q3-alle-modul[data-modul=personal]{background:var(--st-info-fl, var(--linie-weich));color:var(--st-info)}
.q3-alle-modul[data-modul=fahrgemeinschaft]{background:var(--st-ok-fl, var(--linie-weich));color:var(--st-ok)}
.q3-alle-modul[data-modul=netz]{background:var(--st-warn-fl, var(--linie-weich));color:var(--st-warn)}
.q3-alle-h{align-self:center;font-size:var(--fs-sm);font-weight:650;color:var(--tinte);font-variant-numeric:tabular-nums;text-align:right;white-space:nowrap}
.q3-alle-h[data-null]{font-weight:500;color:var(--tx-muted);white-space:normal;max-width:9.5rem}
@media (max-width:520px){.q3-alle-z{grid-template-columns:auto minmax(0,1fr)}.q3-alle-h{grid-column:2;text-align:left}.q3-alle-h[data-null]{max-width:none}}
`;

/** La carte pure (scènes, bancs). `stand` : alleNachWirkung(...). */
export function AlleVorschlaegeKarte({ stand }) {
  if (!stand) return null;
  const { eintraege, quellen } = stand;
  return (
    <section className="z36 z36-karte q3-alle" data-anker="zwilling.q3.alle-vorschlaege" aria-label={tt("Alle Vorschläge nach Wirkung")}>
      <style>{Z36_CSS}{Q3_ALLE_CSS}</style>
      <div className="z36-kopf">
        <span className="z36-marke">{tt("Zwilling")}</span>
        <h4 className="z36-t">{tt("Alle Vorschläge nach Wirkung")}</h4>
        <span className="z36-pille" data-ton={eintraege.length ? "info" : "grau"}>{eintraege.length} {tt(eintraege.length === 1 ? "Vorschlag" : "Vorschläge")}</span>
      </div>
      <div className="q3-alle-quellen">
        {Object.entries(quellen).map(([m, q]) => (
          <span key={m} className="q3-alle-quelle" data-modul={m} data-gelesen={q.gelesen ? "ja" : "nein"}>
            {tt(MODUL_WORT[m])} {q.gelesen ? <b>{q.anzahl}{q.stunden != null ? ` · ${std(q.stunden)}` : ""}</b> : <span>{tt("nicht gelesen")}</span>}
          </span>
        ))}
      </div>
      {eintraege.length ? (
        <ol className="q3-alle-liste">
          {eintraege.slice(0, SICHTBAR).map((e, i) => (
            <li key={e.key} className="q3-alle-z" data-modul={e.modul}>
              <span className="q3-alle-rang">{i + 1}.</span>
              <span className="q3-alle-was">
                <span className="q3-alle-modul" data-modul={e.modul}>{tt(MODUL_WORT[e.modul])}</span>
                <b>{e.titel}</b>
                {e.detail ? <small>{e.detail}</small> : null}
              </span>
              <span className="q3-alle-h" {...(e.stunden == null || (e.modul !== "personal" && !e.schichten) ? { "data-null": "" } : {})}>{tt(eintragWirkung(e))}</span>
            </li>
          ))}
        </ol>
      ) : <p className="z36-satz">{tt("Kein offener Vorschlag in den gelesenen Modulen.")}</p>}
      {eintraege.length > SICHTBAR ? <p className="z36-fuss">{tt("und")} {eintraege.length - SICHTBAR} {tt("weitere")}</p> : null}
      <p className="z36-fuss">{tt("Gleiche Messung überall: Stunden der geplanten Schichten, die ein Vorschlag betrifft.")}</p>
    </section>
  );
}

/** L'hôte : l'onglet « Vorschlag ». `zeilen` : les lignes ouvertes du brouillon. AUS → null, rien n'est lu. */
export default function AlleVorschlaege({ zeilen }) {
  const an = q3An();
  const [d, setD] = useState(null);
  useEffect(() => {
    if (!an) return undefined;
    let lebt = true;
    lesen().then((x) => { if (lebt) setD(x); });
    return () => { lebt = false; };
  }, [an]);
  const stand = useMemo(() => (an && d ? alleRechnen(d, zeilen) : null), [an, d, zeilen]);
  if (!an || !stand) return null;
  return <AlleVorschlaegeKarte stand={stand} />;
}
