// ============================================================
//  Z1 · Q2 ligne 93 (13.12.2026, clé zwilling:q2_konzept_1213) — « Deckung: Ersatz nach Wirkung » sous l'aperçu d'impact
//  d'une Urlaub (raccord 7) et d'un Ausfall sans motif. Lecture seule : les remplaçants que le serveur a classés (HF3),
//  le choix reste un geste du Wochenplan. Jusqu'à trois Schichten montrées ; refus du serveur dit en allemand, jamais un
//  faux classement. AUS : rien rendu, rien demandé.
// ============================================================
import { useEffect, useState } from "react";
import { alsVorschlag } from "../../../lib/zwilling/alsVorschlag1226.js"; import { tt } from "../../../i18n.js";
import { q2An } from "./schalter.js"; import StilEinmal from "../../gemeinsam/StilEinmal.jsx";
import { ersatzNachWirkung, ersatzFuerAusfall, ersatzZeilen, ersatzMerken } from "../verhalten/ersatzNachWirkung.js";
import { MAX_SCHICHTEN } from "./abwesenheitErsatz.js";

const kurz = (iso) => (/^\d{4}-\d{2}-\d{2}/.test(String(iso || "")) ? `${String(iso).slice(8, 10)}.${String(iso).slice(5, 7)}.` : "");
const CSS = `
.zae{grid-column:1/-1;display:flex;flex-direction:column;gap:8px;margin:10px 0 0;padding:12px 14px;border:1px solid var(--linie-weich);border-radius:12px;background:var(--grund);min-width:0}
.zae h4{margin:0;font-size:var(--fs-md);font-weight:650;color:var(--tinte)}
.zae>p{margin:0;font-size:var(--fs-sm);line-height:1.45;color:var(--tx-muted)}
.zae-schicht{display:flex;flex-direction:column;gap:4px;padding:8px 0 0;border-top:1px solid var(--linie-weich);min-width:0}
.zae-schicht>b{font-size:var(--fs-sm);font-weight:650;color:var(--tx-body);overflow-wrap:anywhere}
.zae ol{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:2px}
.zae li{display:flex;flex-wrap:wrap;gap:2px 8px;font-size:var(--fs-sm);line-height:1.45;min-width:0}
.zae li span:first-child{font-weight:700;font-variant-numeric:tabular-nums;color:var(--akzent-tx)}
.zae li b{font-weight:650;color:var(--tinte)}
.zae li em{font-style:normal;color:var(--tx-muted);overflow-wrap:anywhere}
.zae small{font-size:var(--fs-xs);color:var(--tx-muted)}
`;

function Liste({ r }) {
  const z = ersatzZeilen(r);
  if (!z) return <small role="status">{tt("Wird gerechnet …")}</small>;
  return (
    <>
      {z.zeilen.length ? <ol>{z.zeilen.map((x) => <li key={`${x.rang}:${x.name}`} data-rang={x.rang}><span>{x.rang}.</span><b>{x.name}</b><em>{tt(alsVorschlag(x.text))}</em></li>)}</ol> : null}
      {z.hinweis ? <small role="status">{tt(z.hinweis)}</small> : null}
      {z.fuss ? <small>{tt(z.fuss)}</small> : null}
    </>
  );
}

/** `zellen` (Urlaub : cases du Wochenplan) ou `faktId` (Ausfall). `start` : bancs et scènes ({ [schluessel]: résultat }). */
export default function AbwesenheitErsatz({ zellen = null, faktId = null, start = undefined, rpc = undefined }) {
  const an = q2An();
  const sicht = Array.isArray(zellen) ? zellen.slice(0, MAX_SCHICHTEN) : [];
  const schluessel = faktId ? `fakt:${faktId}` : sicht.map((z) => `${z.tag}|${z.block}|${z.tagnr}|${z.pi}`).join(",");
  const [r, setR] = useState(start === undefined ? {} : start);
  useEffect(() => {
    if (!an || !schluessel || start !== undefined) return undefined;
    let lebt = true; const fertig = ersatzMerken();   // la même Schicht dans dix demandes : une question
    (async () => {
      if (faktId) { const x = await ersatzFuerAusfall(faktId, { rpc }); if (lebt) setR({ [`fakt:${faktId}`]: x }); return; }
      for (const z of sicht) {
        const x = await ersatzNachWirkung(z, { rpc });
        if (!lebt) return;
        setR((v) => ({ ...v, [`${z.tag}|${z.block}|${z.tagnr}|${z.pi}`]: x }));
      }
    })();
    return () => { lebt = false; fertig(); };
  }, [an, schluessel, start, rpc]);   // eslint-disable-line react-hooks/exhaustive-deps
  if (!an || !schluessel) return null;
  const mehr = Array.isArray(zellen) ? zellen.length - sicht.length : 0;
  return (
    <section className="zae" data-anker="zwilling.abwesenheit-ersatz" aria-label={tt("Deckung: Ersatz nach Wirkung")}>
      <StilEinmal id="zae-stil" css={CSS} />
      <h4>{tt("Deckung: Ersatz nach Wirkung")}</h4>
      <p>{tt("Gereiht nach der Wochenlast; niemand, der an dem Tag schon eingeplant ist. Kein Abwesenheitsgrund, kein Lohnsatz.")}</p>
      {faktId ? <div className="zae-schicht"><Liste r={r[`fakt:${faktId}`]} /></div>
        : sicht.map((z) => (
          <div key={`${z.tag}|${z.block}|${z.tagnr}|${z.pi}`} className="zae-schicht" data-zelle={`${z.block}:${z.tagnr}:${z.pi}`}>
            <b>{kurz(z.datum)} · {z.baustelle}</b>
            <Liste r={r[`${z.tag}|${z.block}|${z.tagnr}|${z.pi}`]} />
          </div>
        ))}
      {mehr > 0 ? <small>{tt("und")} {mehr} {tt(mehr === 1 ? "weitere Schicht — im Wochenplan" : "weitere Schichten — im Wochenplan")}</small> : null}
    </section>
  );
}
