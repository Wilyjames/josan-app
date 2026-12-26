// DARF WILY IN DER STADT ÜBER DEN SERVER ZUHÖREN ? (FONCTIONS-2, 26.12.2026) — dieselbe Frage, dieselben Worte und dieselbe Antwort wie beim Mikrofon von Wily :
// einmal beantwortet, gilt sie hier wie dort. Die App fragt, nicht die Seite ; gemerkt wird sie von `ohrEntscheiden` (assistent/ohrServer.js).
import { useEffect, useRef } from "react";
import { tt } from "../../../i18n.js";
import { stadtNurServer } from "./schalter.js";

const CSS = `
.pfh-ohr{position:absolute;inset:0;z-index:3;display:grid;place-items:center;padding:1rem;box-sizing:border-box;background:#06141d99}
.pfh-ohr>div{width:100%;max-width:26rem;box-sizing:border-box;padding:1.25rem;border-radius:1rem;background:#13283a;box-shadow:0 1.5rem 3rem -1rem #000c}
.pfh.pfh .pfh-ohr p{margin:0 0 1.125rem;max-width:none;text-align:left;color:#f2f7fa;font-size:var(--fs-md);line-height:1.5rem}
.pfh-ohr>div>div{display:grid;gap:.625rem}`;

/** @param antwort true : Server ; false : nur dieses Gerät ; null : nicht jetzt */
export default function StadtOhrErlaubnis({ antwort }) {
  const erster = useRef(null);
  useEffect(() => {
    if (erster.current) erster.current.focus();
    const taste = (e) => { if (e.key === "Escape") { e.stopPropagation(); antwort(null); } };
    window.addEventListener("keydown", taste, true); return () => window.removeEventListener("keydown", taste, true);
  }, [antwort]);
  return (
    <div className="pfh-ohr" data-anker="planspiel-fassung.ohr-erlaubnis" onClick={(e) => { if (e.target === e.currentTarget) antwort(null); }}>
      <style>{CSS}</style>
      <div role="dialog" aria-modal="true" aria-label={tt("Spracheingabe erlauben")}>
        <p>{tt("Wily hört dir über unseren Server und Cloudflare zu. Deine Aufnahme wird dort nicht aufbewahrt.")}</p>
        <div>
          <button ref={erster} type="button" className="haupt" data-geste="stadt-ohr-ja" onClick={() => antwort(true)}>{tt("Erlauben")}</button>
          {stadtNurServer() ? null : <button type="button" data-geste="stadt-ohr-geraet" onClick={() => antwort(false)}>{tt("Nur auf diesem Gerät")}</button>}
          <button type="button" data-geste="stadt-ohr-spaeter" onClick={() => antwort(null)}>{tt("Nicht jetzt")}</button>
        </div>
      </div>
    </div>
  );
}
