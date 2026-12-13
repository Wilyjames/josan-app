// ============================================================
//  Z1 · Q3 · ligne 167 (13.12.2026, clé zwilling:q3_konzept_1213 ; AUS : aucun nœud, aucune lecture) — dans le drill-down de la
//  « Kette der Stunde » (Leitstand), sous les profils d'un projet : chaque Schicht avec sa personne, sa fonction, ses heures,
//  son LN et sa POSITION DU LV (q3/schichtLv.js). Lit, une fois par séance, la liste des projets (state:projekte) et la fiche
//  des Kunden des Stammdaten (seulement `kundenStammdaten`, rien d'autre n'est gardé). Rien n'est écrit.
//  Jetons du design de la chaîne (--tbd-*), clair et sombre, 390 à 2560 px.
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { q3An } from "./schalter.js";
import { schichtenMitLv, LV_GRUND } from "./schichtLv.js";

/** La lecture réelle : les projets et la seule fiche des Kunden. Une source tombée = null (« nicht gemessen »). */
async function echtLesen() {
  const { sGet } = await import("../../../lib/storage.js");
  const { PROJEKTE_KEY } = await import("../../projekte/logic.js");
  const [projekte, sd] = await Promise.all([sGet(PROJEKTE_KEY, null).catch(() => null), sGet("app:stammdaten", null).catch(() => null)]);
  return { projekte: Array.isArray(projekte) ? projekte : null, sd: sd && typeof sd === "object" ? { kundenStammdaten: sd.kundenStammdaten } : null };
}
let LESER = echtLesen;
let LESUNG = null;
/** Bancs et scènes : un lecteur sans réseau. Remet le cache à zéro. */
export function schichtLvLeserSetzen(fn) { LESER = typeof fn === "function" ? fn : echtLesen; LESUNG = null; }
function lesen() {
  if (!LESUNG) LESUNG = Promise.resolve().then(() => LESER()).catch(() => ({ projekte: null, sd: null }));
  return LESUNG;
}

const ZAHL = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 });
const std = (h) => `${ZAHL.format(h)} Std.`;
const WT = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
const tagText = (iso) => { const d = new Date(`${iso}T12:00:00Z`); return `${WT[d.getUTCDay()]} ${iso.slice(8, 10)}.${iso.slice(5, 7)}.`; };
export const SICHTBAR = 8;

export const Q3_SLV_CSS = `
.q3-slv{display:flex;flex-direction:column;gap:var(--tbd-s2);padding-top:var(--tbd-s3);border-top:1px solid var(--tbd-line-weich);min-width:0}
.q3-slv-kopf{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:4px var(--tbd-s3);margin:0;min-width:0}
.q3-slv-kopf h5{margin:0;font-size:var(--tbd-t-sm);font-weight:650;color:var(--tbd-ink)}
.q3-slv-kopf span{font-size:var(--tbd-t-xs);color:var(--tbd-muted);font-variant-numeric:tabular-nums}
.q3-slv-liste{display:flex;flex-direction:column;margin:0;padding:0;list-style:none;min-width:0}
.q3-slv-z{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px var(--tbd-s3);padding:var(--tbd-s2) 0;border-top:1px solid var(--tbd-line-weich);min-width:0}
.q3-slv-z:first-child{border-top:0}
.q3-slv-wer{font-size:var(--tbd-t-sm);font-weight:600;color:var(--tbd-ink);overflow-wrap:anywhere;min-width:0}
.q3-slv-wer small{font-weight:400;color:var(--tbd-muted)}
.q3-slv-h{font-size:var(--tbd-t-sm);font-weight:650;font-variant-numeric:tabular-nums;white-space:nowrap;color:var(--tbd-ink)}
.q3-slv-was{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:4px 6px;min-width:0}
.q3-slv-chip{display:inline-flex;align-items:center;min-height:24px;padding:0 9px;border-radius:999px;background:var(--tbd-bg-2, var(--tbd-bg));border:1px solid var(--tbd-line-weich);font-size:var(--tbd-t-xs);color:var(--tbd-ink);overflow-wrap:anywhere}
.q3-slv-chip[data-ton=ok]{background:var(--tbd-ok-fl);border-color:transparent;color:var(--tbd-ok);font-weight:650}
.q3-slv-chip[data-ton=warn]{background:var(--tbd-warn-fl);border-color:transparent;color:var(--tbd-warn);font-weight:650}
.q3-slv-chip[data-ton=grau]{color:var(--tbd-muted)}
.q3-slv-mehr,.q3-slv-leer{margin:0;font-size:var(--tbd-t-xs);color:var(--tbd-muted)}
@container zsk (min-width:900px){.q3-slv-z{grid-template-columns:minmax(0,14rem) minmax(0,1fr) auto;align-items:center}.q3-slv-was{grid-column:auto}}
`;

/** La carte pure (scènes, bancs). `stand` : schichtenMitLv(...). */
export function SchichtLvKarte({ stand }) {
  if (!stand) return null;
  const { zeilen, gemessen } = stand;
  return (
    <div className="q3-slv" data-anker="zwilling.q3.schicht-lv">
      <style>{Q3_SLV_CSS}</style>
      <div className="q3-slv-kopf">
        <h5>{tt("Schichten und LV-Position")}</h5>
        <span>{!gemessen ? tt("Projekte nicht gelesen — nicht gemessen")
          : `${stand.zugeordnet} ${tt("von")} ${zeilen.length} ${tt("zugeordnet")} · ${std(stand.stundenZugeordnet)} ${tt("von")} ${std(stand.stundenGesamt)}`}</span>
      </div>
      {zeilen.length ? (
        <ul className="q3-slv-liste">
          {zeilen.slice(0, SICHTBAR).map((z) => {
            const lv = z.lv;
            const posChip = !lv.gemessen ? <span className="q3-slv-chip" data-ton="grau">{tt("LV-Position nicht gemessen")}</span>
              : lv.grund ? <span className="q3-slv-chip" data-ton="warn">{tt(LV_GRUND[lv.grund] || "Nicht zugeordnet")}{lv.position ? ` · ${lv.position}` : ""}</span>
                : <span className="q3-slv-chip" data-ton="ok">{`LV ${lv.position}`}</span>;
            return (
              <li key={z.id} className="q3-slv-z" data-lv={lv.grund || (lv.gemessen ? "ok" : "ungemessen")}>
                <span className="q3-slv-wer">{tagText(z.iso)} · {z.name}{z.funktion ? <small> · {z.funktion}</small> : null}</span>
                <span className="q3-slv-was">
                  {lv.projekt ? <span className="q3-slv-chip">{lv.projekt}{lv.los ? ` · ${tt("Los")} ${lv.los}` : ""}</span> : null}
                  {lv.buchstabe ? <span className="q3-slv-chip">{tt("LN-Buchstabe")} {lv.buchstabe}</span> : null}
                  {posChip}
                  <span className="q3-slv-chip" data-ton={z.ln === "LN unterschrieben" || z.ln === "LN geprüft" ? "ok" : "grau"}>{tt(z.ln)}</span>
                </span>
                <span className="q3-slv-h">{std(z.stunden)}</span>
              </li>
            );
          })}
        </ul>
      ) : <p className="q3-slv-leer">{tt("Keine Schicht bis heute.")}</p>}
      {zeilen.length > SICHTBAR ? <p className="q3-slv-mehr">{tt("und")} {zeilen.length - SICHTBAR} {tt("weitere")}</p> : null}
    </div>
  );
}

/** L'hôte (KetteReste) : AUS → null, aucune lecture. */
export default function SchichtLv({ weeks, baustelle, heute = "", lnState = null }) {
  const an = q3An();
  const [q, setQ] = useState(null);
  useEffect(() => {
    if (!an) return undefined;
    let lebt = true;
    lesen().then((r) => { if (lebt) setQ(r || { projekte: null, sd: null }); });
    return () => { lebt = false; };
  }, [an]);
  const stand = useMemo(() => (an && q ? schichtenMitLv({ weeks, baustelle, heute, projekte: q.projekte, sd: q.sd, lnState }) : null),
    [an, q, weeks, baustelle, heute, lnState]);
  if (!an || !baustelle) return null;
  return stand ? <SchichtLvKarte stand={stand} /> : <p className="q3-slv-leer" data-anker="zwilling.q3.schicht-lv">{tt("Projekte werden gelesen …")}</p>;
}
