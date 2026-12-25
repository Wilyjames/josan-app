// 24.12.2026 (ordre du Chef : « les Leistungsnachweise vorbereitet par rapport aux 4 projets, ils sont où ? ») : les LN d'un projet,
// dans sa fiche. Les mêmes dossiers, les mêmes mots et le même nombre que l'onglet « Vorbereitete LN der Projekte » (lnProjektPostfach.js, istVorbereitetLn) ; « Öffnen » y mène.
// Rien n'est écrit ici. Une lecture tombée n'est pas « aucun LN » : elle se dit. Un projet sans mode Büro et sans LN ne montre rien.
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { dateLabel, revDate } from "../../../lib/dates.js";
import { secIkone } from "../../gemeinsam/SecIkone.jsx";
import { zuSchirm } from "../../suche/ziel.js";
import { hostDarf } from "../../smart/verbundenHost.js";
import { ABRUF_DOK_QK, dokumenteLesen } from "../abrufDokumente.js";
import { PROJEKT_ZUSTAND } from "../../ln/lnProjektPostfach.js";
import { istBueroProjekt, lnProjektBueroAn } from "../../ln/projektBuero.js";
import { lnDesProjekts } from "../lnDesProjekts.js";
import SchrittZumPlan from "./SchrittZumPlan.jsx";

const CSS = `
.pjln{list-style:none;margin:0;padding:0;min-width:0}
@media screen and (max-width:620px){.pjln:has(>:nth-child(31)){max-height:62vh;overflow-y:auto;overscroll-behavior:auto}}
.pjln-z{display:grid;grid-template-columns:minmax(7rem,auto) minmax(0,1fr) auto auto;align-items:center;gap:var(--sp-1) var(--sp-3);padding:var(--sp-2) 0;border-top:1px solid var(--linie-weich,var(--linie));min-width:0}
.pjln-z:first-child{border-top:0}
.pjln-nr{font-weight:650;font-variant-numeric:tabular-nums;white-space:nowrap}
.pjln-wo{min-width:0;display:flex;flex-direction:column;overflow-wrap:anywhere}
.pjln-wo span{color:var(--tx-muted);font-size:var(--fs-sm)}
.pjln-mehr{margin-top:var(--sp-2)}
.pjln-mehr>summary{display:flex;align-items:center;min-height:var(--tap,44px);cursor:pointer;font-weight:600;color:var(--tx-muted)}
.pjln-mehr>summary::before{content:"▸";margin-right:var(--sp-2)}
.pjln-mehr[open]>summary::before{content:"▾"}
.pjln-mehr>summary::-webkit-details-marker{display:none}
@media (max-width:620px){.pjln-z{grid-template-columns:minmax(0,1fr) auto}.pjln-wo,.pjln-z>.kf-chip{grid-column:1/-1;justify-self:start}.pjln-z>button{grid-column:2;grid-row:1}}
.pjln .kf-chip{background:var(--pjln-fl,var(--st-neutral-fl))}
.pjln .kf-chip[data-ton=blau],.pjln .kf-chip[data-ton=violett]{--pjln-fl:var(--st-info-fl)}
.pjln .kf-chip[data-ton=amber]{--pjln-fl:var(--st-warn-fl)}
.pjln .kf-chip[data-ton=rot]{--pjln-fl:var(--st-gefahr-fl)}
.pjln .kf-chip[data-ton=gruen]{--pjln-fl:var(--st-ok-fl)}
`;
const Chip = ({ z }) => <span className="kf-chip" data-ton={PROJEKT_ZUSTAND[z].ton} data-pz={z}>{tt(PROJEKT_ZUSTAND[z].label)}</span>;
const tag = (iso) => { const d = revDate(iso); return d ? dateLabel(d) : String(iso || ""); };
const zeit = (z) => (!z ? tt("Leistungszeitraum ungeklärt") : z.von === z.bis ? tag(z.von) : `${tag(z.von)} – ${tag(z.bis)}`);

export default function ProjektLnListe({ projekt, weeks }) {
  const q = useQuery({ queryKey: ABRUF_DOK_QK, queryFn: dokumenteLesen }), roh = q.data;
  const dokumente = Array.isArray(roh) ? roh : roh && Array.isArray(roh.doks) ? roh.doks : null;
  const { vorbereitet, uebrige, archiv } = useMemo(() => lnDesProjekts({ projekt, dokumente, weeks }), [projekt, dokumente, weeks]);
  const buero = lnProjektBueroAn() && istBueroProjekt(projekt), tot = q.isError || !!(roh && roh.gefallen);
  if (!buero && !vorbereitet.length && !uebrige.length && !archiv.length) return null;
  const darf = hostDarf("ln");
  const hin = (id) => zuSchirm("ln", id, { extra: { seg: "projekte", dossier: id }, aktuelleView: "projekte" });
  const zeile = (d) => <li className="pjln-z" key={d.id} data-testid="projekt-ln-zeile">
    <span className="pjln-nr">{d.nr || tt("ohne Nummer")}</span>
    <div className="pjln-wo"><b>{d.baustelle || tt("Ohne Baustelle")}</b><span>{d.kw ? `${tt("KW")} ${d.kw} · ` : ""}{zeit(d.zeitraum)}</span></div>
    <Chip z={d.zustand} />
    {darf && <button type="button" className="btn-ghost sm no-print" aria-label={`${tt("Öffnen")}: ${d.nr || d.baustelle}`} onClick={() => hin(d.id)}>{tt("Öffnen")}</button>}
  </li>;
  return (
    <section className="sec" data-anker="projekte.ln-liste">
      <style>{CSS}</style>
      <div className="sec-h"><span className="sec-n">{secIkone("📋")}</span>
        <span className="sec-t">{tt("VORBEREITETE LEISTUNGSNACHWEISE")}{dokumente ? ` (${vorbereitet.length})` : ""}</span>
        {darf && <div className="sec-act no-print"><button type="button" className="btn-ghost sm" data-anker="projekte.ln-liste.alle" onClick={() => hin("")}>{tt("Zu den Leistungsnachweisen")}</button></div>}</div>
      <div className="sec-b">
        {tot && <div className="fns pj-warn" role="status">{dokumente ? tt("Leistungsnachweise nicht neu gelesen, die Liste kann älter sein.") : tt("Leistungsnachweise nicht gelesen. Ob welche vorbereitet sind, ist gerade nicht bekannt.")}</div>}
        {!dokumente && !tot && <div className="fns" role="status">{tt("Leistungsnachweise werden geladen …")}</div>}
        {dokumente && !tot && !vorbereitet.length && <div className="fns">{tt("Zurzeit ist für dieses Projekt kein Leistungsnachweis vorbereitet.")}</div>}
        {dokumente && !tot && !vorbereitet.length && buero && !uebrige.length && !archiv.length && <SchrittZumPlan projekt={projekt}>{tt("Der Leistungsnachweis entsteht daraus von selbst und steht dann hier.")}</SchrittZumPlan>}
        {vorbereitet.length > 0 && <ul className="pjln">{vorbereitet.map(zeile)}</ul>}
        {uebrige.length > 0 && <details className="pjln-mehr"><summary>{tt("Versendet, unterschrieben, entschieden")} ({uebrige.length})</summary><ul className="pjln">{uebrige.map(zeile)}</ul></details>}
        {archiv.length > 0 && <details className="pjln-mehr"><summary>{tt("Archiviert")} ({archiv.length})</summary><ul className="pjln">{archiv.map(zeile)}</ul></details>}
      </div>
    </section>);
}
