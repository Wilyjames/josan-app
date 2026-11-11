// MA v22 · Team → segment « Gesendet » : mes envois et où ils en sont.
import { useEffect, useState } from "react";
import { sGet } from "../../../lib/storage.js";
import { gleicherName } from "../../../lib/format.js";
import { gesendetAnsicht } from "../gesendetAnsicht.js";

const STIL = `.mages{display:flex;flex-direction:column;gap:var(--sp-2);padding:var(--sp-3)}
.mages-k{display:flex;flex-direction:column;gap:var(--sp-1);background:var(--flaeche);border:1px solid var(--linie-weich);border-radius:var(--r-m);padding:var(--sp-3);min-width:0}
.mages-k b{overflow-wrap:anywhere}.mages-k small{color:var(--tinte-leise);overflow-wrap:anywhere}
.mages-s{display:flex;flex-wrap:wrap;gap:var(--sp-1) var(--sp-3);margin-top:var(--sp-1);font-size:var(--fs-xxs)}
.mages-s span{display:inline-flex;align-items:center;gap:var(--sp-1);color:var(--tinte-leise)}
.mages-s i{width:8px;height:8px;border-radius:50%;border:1px solid currentColor;flex:none}
.mages-s .on{color:var(--tinte);font-weight:600}.mages-s .on i{background:var(--st-ok,var(--akzent));border-color:transparent}
.mages-s .no i{background:var(--st-fehler,#b3261e)}
.mages-leer{padding:var(--sp-4);color:var(--tinte-leise)}`;

export default function MaGesendet({ name, tt = (x) => x, anfang = null }) {
  const [liste, setListe] = useState(anfang);   // anfang : la liste déjà faite (bancs SSR), la lecture la remplace
  useEffect(() => {
    let ab = false;
    Promise.resolve(sGet("state:antraege", []))
      .then((r) => { if (!ab) setListe(gesendetAnsicht(Array.isArray(r) ? r : [], (a) => gleicherName(a.name, name))); })
      .catch(() => { if (!ab) setListe([]); });
    return () => { ab = true; };
  }, [name]);
  if (liste === null) return null;
  return (
    <div className="mages" data-anker="team.gesendet">
      <style>{STIL}</style>
      {liste.length === 0 ? <div className="mages-leer">{tt("Noch nichts gesendet.")}</div> : liste.map((k) => (
        <div className="mages-k" key={k.id} data-anker="gesendet-karte">
          <b>{tt(k.titel)}</b>
          <small>{[k.zeile, k.tage != null && `${k.tage} ${tt(k.tage === 1 ? "Arbeitstag" : "Arbeitstage")}`, k.am && `${tt("gesendet")} ${k.am}`].filter(Boolean).join(" · ")}</small>{k.grund && <small data-anker="gesendet-grund">{k.grund}</small>}
          <div className="mages-s">{k.schritte.map((l, i) => (
            <span key={i} className={(i <= k.st ? "on" : "") + (i === 2 && k.st === 2 && k.abgelehnt ? " no" : "")}><i />{tt(l)}</span>
          ))}</div>
        </div>
      ))}
    </div>
  );
}
