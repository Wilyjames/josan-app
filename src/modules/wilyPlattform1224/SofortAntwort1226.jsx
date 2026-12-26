// ============================================================
//  A5 · 26.12.2026 — DIE ERSTE ANTWORT, BEVOR WILY GANZ DA IST (josan:sofort_1226). Unter dem Feld der Wartezeit, wo sonst drei leere Karten stehen : die Frage, der Satz, die Zeilen,
//  in den Maßen des Gesprächs (stil/gespraech.css). Gerechnet in lib/assistent/sofort1226.js aus dem, was die App schon gelesen hat ; ist es nicht einfach oder nicht gelesen : null.
// ============================================================
import { tt } from "../../i18n.js";

const FORM = `
.wpl-sofort{box-sizing:border-box;width:min(45rem,100% - 3rem);margin:2.25rem auto 0;color:var(--tinte)}
.wpl-sofort-frage{width:fit-content;max-width:85%;margin:0 0 1.25rem auto;padding:.6875rem 1.1875rem;border-radius:1.375rem;background:color-mix(in srgb,var(--tinte) 8%,transparent);overflow-wrap:anywhere}
.wpl-sofort-satz{margin:0 0 .875rem;font-size:var(--fs-md);font-weight:650;line-height:1.45;overflow-wrap:anywhere}
.wpl-sofort ul{list-style:none;margin:0;padding:0}
.wpl-sofort li{display:flex;flex-wrap:wrap;gap:.125rem 1.25rem;padding:.6875rem 0;border-top:1px solid var(--linie-weich);line-height:1.4;overflow-wrap:anywhere}
.wpl-sofort li>b{flex:0 0 auto;max-width:100%;font-weight:600}
.wpl-sofort li>span{flex:1 1 12rem;min-width:0;color:var(--tx-muted)}
.wpl-sofort-unten{margin:0;padding-top:.875rem;border-top:1px solid var(--linie-weich);color:var(--tx-muted);font-size:var(--fs-sm);line-height:1.45}
@media (max-width:40rem){.wpl-sofort{width:calc(100% - 1.5rem);margin-top:1.75rem}}`;
const ZEILEN = 12, zwei = (t) => { const i = t.indexOf(": "); return i > 0 && i < 48 ? [t.slice(0, i), t.slice(i + 2)] : ["", t]; };

export default function SofortAntwort({ frage, a }) {
  const rest = a.zeilen.length - ZEILEN, unten = [rest > 0 ? tt("Und {n} weitere.").replace("{n}", String(rest)) : "", a.grenze].filter(Boolean).join(" ");
  return (
    <section className="wpl-sofort" data-anker="wily.sofort" aria-live="polite">
      <style>{FORM}</style>
      <div className="wpl-sofort-frage" data-anker="wily.sofort-frage">{frage}</div>
      <p className="wpl-sofort-satz" data-anker="wily.sofort-satz">{a.kopf}</p>
      {a.zeilen.length ? <ul>{a.zeilen.slice(0, ZEILEN).map((t, i) => { const [wer, was] = zwei(t); return <li key={i}>{wer ? <b>{wer}</b> : null}<span>{was}</span></li>; })}</ul> : null}
      {unten ? <p className="wpl-sofort-unten">{unten}</p> : null}
    </section>
  );
}
