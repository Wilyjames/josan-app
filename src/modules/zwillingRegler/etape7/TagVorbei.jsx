// 24.12.2026 — Im Verlauf, unter den Einstellungen : die Fälle, die der Zwilling nachts selbst geschlossen hat, weil ihr Tag vorbei ist.
// Eine Zeile je Tag mit der Zahl ; die Fälle stehen erst nach dem Antippen da. Nichts geschlossen : nichts zu sehen.
import { useEffect, useState } from "react";
import { tt } from "../../../i18n.js";
import { ReglerHuelle } from "../reglerPremium/ZielePremium.jsx";
import { tagVorbeiLesen } from "./tagVorbei1224.js";

const TAG = new Intl.DateTimeFormat("de-DE", { weekday: "long", day: "2-digit", month: "2-digit", year: "2-digit", timeZone: "UTC" });
const tagWort = (t) => (t ? TAG.format(new Date(`${t}T12:00:00Z`)) : tt("Ohne Datum"));
const CSS = `
.ztv ul{list-style:none;margin:0;padding:0}.ztv h4{margin:0 0 4px}.ztv>p{margin:0 0 8px}
.ztv details{border-top:1px solid var(--tbd-line-weich)}
.ztv summary{display:flex;justify-content:space-between;gap:12px;align-items:center;min-height:44px;cursor:pointer}
.ztv summary span::after{content:"›";display:inline-block;margin-left:8px;color:var(--tx-muted)}.ztv details[open]>summary span::after{transform:rotate(90deg)}
.ztv li li{display:flex;flex-wrap:wrap;gap:2px 12px;justify-content:space-between;padding:6px 0;overflow-wrap:anywhere}`;
export const ERSTE = 14;

export function TagVorbeiListe({ tage, alle = false, onAlle = null }) {
  if (!tage.length) return null;
  const zeigen = alle ? tage : tage.slice(0, ERSTE);
  return (
    <ReglerHuelle anker="zwilling.regler.tag-vorbei"><style>{CSS}</style>
      <section className="zpl-karte ztv" aria-label={tt("Von selbst geschlossen")}>
        <h4>{tt("Von selbst geschlossen")}</h4>
        <p className="zpl-leise">{tt("Der Tag dieser Fälle ist vorbei. Der Zwilling hat sie in der Nacht geschlossen.")}</p>
        <ul>{zeigen.map((g) => (
          <li key={g.tag || "ohne"}><details data-tag={g.tag || ""}>
            <summary><b>{tagWort(g.tag)}</b><span>{g.faelle.length} {tt(g.faelle.length === 1 ? "Fall" : "Fälle")}</span></summary>
            <ul>{g.faelle.map((f) => <li key={f.id}><span>{tt(f.titel)}</span>{f.wo ? <span className="zpl-leise">{f.wo}</span> : null}</li>)}</ul>
          </details></li>))}</ul>
        {tage.length > zeigen.length ? <button type="button" className="zpl-knopf" onClick={onAlle}>{tt("Alle zeigen")} ({tage.length})</button> : null}
      </section>
    </ReglerHuelle>
  );
}
export default function TagVorbei({ profil, lesen = tagVorbeiLesen }) {
  const [d, setD] = useState(null), [alle, setAlle] = useState(false);
  useEffect(() => { let aus = false; lesen(profil).then((x) => { if (!aus) setD(x); }); return () => { aus = true; }; }, [profil, lesen]);
  if (!d) return null;
  if (d.fehler) return <ReglerHuelle anker="zwilling.regler.tag-vorbei"><p className="zpl-leise" role="status">{tt("Welche Fälle von selbst geschlossen wurden, ist gerade nicht gelesen.")}</p></ReglerHuelle>;
  return <TagVorbeiListe tage={d.tage} alle={alle} onAlle={() => setAlle(true)} />;
}
