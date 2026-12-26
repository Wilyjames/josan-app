// ============================================================
//  Z1 · HF3 annexe 5 (13.12.2026) — le panneau « Ersatz nach Wirkung » prêt à monter (couche F5b, Wochenplan).
//  Clé zwilling:modul_verhalten_1213 : AUS → rien rendu, rien demandé. AN → les trois remplaçants que le serveur a classés
//  (ersatzNachWirkung.js). Rien n'est écrit : le choix reste un geste du Wochenplan.
// ============================================================
import { useEffect, useState } from "react";
import VorschlagMarke from "../../gemeinsam/VorschlagMarke1226.jsx"; import { alsVorschlag } from "../../../lib/zwilling/alsVorschlag1226.js"; import { tt } from "../../../i18n.js";
import { modulVerhaltenAn } from "./schalter.js";
import { ersatzNachWirkung, ersatzZeilen } from "./ersatzNachWirkung.js";
import { ZVH_CSS } from "./stil.js";

/** `zelle` = { tag, block, tagnr, pi } ; `start` : bancs et scènes (le résultat déjà lu) ; `an` : bancs. */
export default function ErsatzNachWirkung({ zelle, an = undefined, start = undefined, rpc = undefined }) {
  const ein = an === undefined ? modulVerhaltenAn() : !!an;
  const [r, setR] = useState(start === undefined ? null : start);
  const schluessel = zelle ? `${zelle.tag}|${zelle.block}|${zelle.tagnr}|${zelle.pi}` : "";
  useEffect(() => {
    if (!ein || !schluessel || start !== undefined) return undefined;
    let lebt = true;
    ersatzNachWirkung(zelle, { rpc }).then((x) => { if (lebt) setR(x); });
    return () => { lebt = false; };
  }, [ein, schluessel, start, rpc]);   // eslint-disable-line react-hooks/exhaustive-deps
  if (!ein || !zelle) return null;
  const z = ersatzZeilen(r);
  return (
    <section className="zvh no-print" data-anker="zwilling.ersatz-nach-wirkung" data-vorschlag={z && z.zeilen.length ? "" : undefined} aria-label={tt("Ersatz nach Wirkung")}>
      {z && z.zeilen.length ? <VorschlagMarke /> : null}
      <style>{ZVH_CSS}</style>
      <div className="zvh-kopf"><div className="zvh-kopf-t">
        <span className="zvh-ueber">{tt("Zwilling · Ersatz nach Wirkung")}</span>
        <h3 className="zvh-titel">{z ? (z.zeilen.length ? `${z.zeilen.length} ${tt(z.zeilen.length === 1 ? "Vorschlag" : "Vorschläge")}` : tt("Kein Vorschlag")) : tt("Wird gerechnet …")}</h3>
        <p className="zvh-sub">{tt("Gereiht nach der Wochenlast; niemand, der an dem Tag schon eingeplant ist.")}</p>
      </div></div>
      {z && z.zeilen.length ? (
        <ul className="zvh-liste" aria-label={tt("Ersatz nach Wirkung")}>
          {z.zeilen.map((x) => <li key={`${x.rang}:${x.name}`} className="zvh-z" data-rang={x.rang}><span className="zvh-tag">{x.rang}.</span><span className="zvh-was"><b>{x.name}</b></span><span className="zvh-grund">{tt(alsVorschlag(x.text))}</span></li>)}
        </ul>
      ) : null}
      {z && z.hinweis ? <p className="zvh-sub" role="status">{tt(z.hinweis)}</p> : null}
      {z && z.fuss ? <p className="zvh-sub">{tt(z.fuss)}</p> : null}
    </section>
  );
}
