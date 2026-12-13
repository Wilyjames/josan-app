// ============================================================
//  Z1 · ÉTAPE 6 (13.12.2026) — « ABLAUF-KONTROLLE » dans la Lage (clé zwilling:ablauf_kontrolle_1213 ; AUS : rien rendu).
//  Chaque Ablauf réel contre son modèle : en retard, sauté, porteur absent sans Vertretung. « Warum? » déplie la chaîne
//  des causes jusqu'au premier événement. Le porteur est dit par son profil ; aucun nom, aucun montant.
// ============================================================
import { useCallback, useEffect, useState } from "react";
import { tt } from "../../../../i18n.js";
import { kontrolleAn, ablaufKontrolleLesen, ART, befundZeile, traegerText, ursacheText, sortieren } from "../kontrolle.js";
import { premiumUeberallAn } from "../../premium/schalter.js"; import KontrollePremium from "../../premium/KontrollePremium.jsx";   // Z1 D1 (13.12)
import { engpassAn } from "../../q2rest/engpassTraeger.js"; import { useEngpassGlied, befundeNachEngpass } from "../../q2rest/engpassFuehrt.js"; import EngpassKarte from "../../q2rest/EngpassKarte.jsx"; import EreignisStartKarte from "../../q2rest/EreignisStartKarte.jsx";   // Z1 · N3 6.A1 (13.12) : Engpass je Träger, clé n3:q2_reste_1213 (AUS : rien lu, rien rendu de plus)   // N3 A5 : + EreignisStartKarte (même clé)

export const AK_TITEL = "Ablauf-Kontrolle";
const ZEIGEN = 4;

const CSS = `
.z6k{display:flex;flex-direction:column;gap:0;padding:0;overflow:hidden}
.z6k .z6k-kopf{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px 12px;padding:16px 20px;border-bottom:1px solid var(--linie-weich)}
.z6k .z6k-kopf h3{display:flex;align-items:center;gap:10px;margin:0;font-size:var(--fs-lg);font-weight:650;color:var(--tinte)}
.z6k .z6k-ikon{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:8px;background:var(--akzent-weich);color:var(--akzent-tx)}
.z6k .z6k-zahlen{display:flex;flex-wrap:wrap;gap:6px;margin:0;padding:0;list-style:none}
.z6k .z6k-pille{display:inline-flex;align-items:center;gap:6px;min-height:26px;padding:0 10px;border-radius:999px;font-size:var(--fs-sm);font-weight:650;font-variant-numeric:tabular-nums;white-space:nowrap;background:var(--st-neutral-fl);color:var(--tx-body)}
.z6k .z6k-pille[data-ton=gefahr]{background:var(--st-gefahr-fl);color:var(--st-gefahr)}
.z6k .z6k-pille[data-ton=warn]{background:var(--st-warn-fl);color:var(--st-warn)}
.z6k .z6k-pille[data-ton=ok]{background:var(--st-ok-fl);color:var(--st-ok)}
.z6k .z6k-liste{display:flex;flex-direction:column;margin:0;padding:0;list-style:none}
.z6k .z6k-li{display:flex;flex-direction:column;gap:6px;padding:14px 20px;border-top:1px solid var(--linie-weich);min-width:0}
.z6k .z6k-li:first-child{border-top:0}
.z6k .z6k-oben{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;min-width:0;font-size:var(--fs-sm);color:var(--tx-muted)}
.z6k .z6k-name{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600}
.z6k .z6k-titel{margin:0;font-size:var(--fs-lg);font-weight:650;line-height:1.4;color:var(--tinte);overflow-wrap:anywhere}
.z6k .z6k-unten{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px 12px;font-size:var(--fs-md);color:var(--tx-body)}
.z6k .z6k-warum{display:inline-flex;align-items:center;gap:6px;min-height:34px;padding:0 12px;border:1px solid var(--linie);border-radius:999px;background:transparent;color:var(--tinte);font:inherit;font-size:var(--fs-md);font-weight:600;cursor:pointer}
.z6k .z6k-warum:hover{background:var(--grund)}
.z6k .z6k-warum:focus-visible,.z6k .z6k-mehr:focus-visible{outline:2px solid var(--akzent);outline-offset:2px}
.z6k .z6k-kette{position:relative;margin:4px 0 0;padding:0 0 0 18px;list-style:none;display:flex;flex-direction:column;gap:8px}
.z6k .z6k-kette::before{content:"";position:absolute;left:5px;top:6px;bottom:6px;width:2px;border-radius:2px;background:var(--linie)}
.z6k .z6k-kette li{position:relative;font-size:var(--fs-md);line-height:1.45;color:var(--tx-body)}
.z6k .z6k-kette li::before{content:"";position:absolute;left:-17px;top:.45em;width:10px;height:10px;border-radius:999px;background:var(--flaeche);border:2px solid var(--tx-muted);box-sizing:border-box}
.z6k .z6k-kette li:first-child::before{border-color:var(--st-gefahr);background:var(--st-gefahr-fl)}
.z6k .z6k-kette li:last-child{color:var(--tx-muted)}
.z6k .z6k-kette li:last-child::before{background:var(--tx-muted)}
.z6k .z6k-ruhe{display:flex;align-items:center;gap:12px;margin:0;padding:18px 20px;font-size:var(--fs-lg);color:var(--tx-body)}
.z6k .z6k-ruhe i{flex:none;display:inline-flex;align-items:center;justify-content:center;width:32px;height:32px;border-radius:999px;background:var(--st-ok-fl);color:var(--st-ok);font-style:normal}
.z6k .z6k-mehr{align-self:center;margin:4px 0 14px;min-height:36px;padding:0 16px;border:1px solid var(--linie);border-radius:999px;background:var(--flaeche);color:var(--tinte);font:inherit;font-size:var(--fs-md);font-weight:600;cursor:pointer}
@media(pointer:coarse){.z6k .z6k-warum,.z6k .z6k-mehr{min-height:44px}}
@media(max-width:640px){.z6k .z6k-kopf,.z6k .z6k-li,.z6k .z6k-ruhe{padding-inline:16px}}
`;

const Haken = () => (<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>);
const Pfad = () => (<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="6" cy="6" r="2.5" /><circle cx="18" cy="18" r="2.5" /><path d="M6 8.5v3a4 4 0 0 0 4 4h5.5" /></svg>);

function Befund({ b }) {
  const [auf, setAuf] = useState(false);
  const a = ART[b.art] || ART.uebersprungen;
  const id = `z6k-${b.kette_id}-${b.nr}-${b.art}`.replace(/[^a-z0-9_-]/gi, "-");
  return (
    <li className="z6k-li" data-befund={b.art} data-kette={b.kette_id}>
      <div className="z6k-oben">
        <span className="z6k-pille" data-ton={a.ton}>{tt(a.titel)}</span>{b.engpass ? <span className="z6k-pille" data-ton="warn" data-engpass="">{tt("Engpass zuerst")}</span> : null}
        <span className="z6k-name" title={b.name}>{b.name}</span>
        <span>· {tt("Schritt")} {b.nr}/{b.anzahl}</span>
      </div>
      <p className="z6k-titel">{b.titel || tt("Ohne Titel")}</p>
      <div className="z6k-unten">
        <span>{tt(befundZeile(b))} · {tt("Träger")}: {tt(traegerText(b.traeger))}</span>
        {Array.isArray(b.ursachen) && b.ursachen.length ? (
          <button type="button" className="z6k-warum" aria-expanded={auf} aria-controls={id} data-geste="warum" onClick={() => setAuf(!auf)}>
            <Pfad />{tt(auf ? "Weniger" : "Warum?")}
          </button>
        ) : null}
      </div>
      {auf ? (
        <ol className="z6k-kette" id={id} aria-label={tt("Ursachenkette")}>
          {b.ursachen.map((u, i) => <li key={i} data-ursache={u.art}>{tt(ursacheText(u))}</li>)}
        </ol>
      ) : null}
    </li>
  );
}

/** @param {{ lesen?: Function, start?: object, engpass?: object, ereignisStart?: object }} props — `lesen`/`start`/`engpass`/`ereignisStart` : bancs et scène */
export default function AblaufKontrolle({ lesen = ablaufKontrolleLesen, start = null, engpass = null, ereignisStart = null } = {}) {   // engpass : props de la carte N3 6.A1 (scène) ; ereignisStart : carte N3 A5 (scène)
  const an = kontrolleAn();
  const [d, setD] = useState(start);
  const [alle, setAlle] = useState(false); const glied = useEngpassGlied();   // Z1 N3 ligne 24 : le goulot du Leitstand (AUS : null)
  const laden = useCallback(async () => { setD(await lesen()); }, [lesen]);
  useEffect(() => {
    if (!an || start) return undefined;
    let lebt = true;
    Promise.resolve().then(() => lesen()).then((r) => { if (lebt) setD(r); });
    return () => { lebt = false; };
  }, [an, lesen, start]);
  if (!an) return null;
  const mitEngpass = (karte) => (engpassAn() ? <>{karte}<EngpassKarte glied={glied} {...(engpass || {})} /><EreignisStartKarte glied={glied} {...(ereignisStart || {})} /></> : karte);   // N3 6.A1 : AUS → la carte d'hier, seule ; N3 A5 : + Vom Ereignis gestartet
  if (premiumUeberallAn()) return mitEngpass(<KontrollePremium d={d} laden={laden} glied={glied} />);   // Z1 D1 : zwilling:premium_ueberall_1213 — AUS : la suite, d'hier
  const befunde = d && !d.fehler ? befundeNachEngpass(sortieren(d.befunde), glied) : [];   // N3 ligne 24 : AUS / sans goulot → sortieren d'hier
  const n = (art) => befunde.filter((b) => b.art === art).length;
  const sicht = alle ? befunde : befunde.slice(0, ZEIGEN);
  return mitEngpass(
    <section className="sx-karte z6k" data-anker="zwilling.ablauf-kontrolle" aria-labelledby="z6k-t">
      <style>{CSS}</style>
      <div className="z6k-kopf">
        <h3 id="z6k-t"><span className="z6k-ikon"><Pfad /></span>{tt(AK_TITEL)}</h3>
        {d && !d.fehler && befunde.length ? (
          <ul className="z6k-zahlen" aria-label={tt("Überblick")}>
            {n("verspaetet") ? <li className="z6k-pille" data-ton="gefahr">{n("verspaetet")} {tt("in Verzug")}</li> : null}
            {n("ohne_vertretung") ? <li className="z6k-pille" data-ton="gefahr">{n("ohne_vertretung")} {tt("ohne Vertretung")}</li> : null}
            {n("uebersprungen") ? <li className="z6k-pille" data-ton="warn">{n("uebersprungen")} {tt("übersprungen")}</li> : null}
          </ul>
        ) : null}
      </div>
      {!d ? <p className="z6k-ruhe" role="status">{tt("Abläufe werden geprüft …")}</p> : null}
      {d && d.fehler ? (
        <div className="z6k-ruhe" role="alert">
          <span>{tt("Die Abläufe konnten nicht geprüft werden.")}</span>
          <button type="button" className="z6k-warum" onClick={laden}>{tt("Erneut prüfen")}</button>
        </div>
      ) : null}
      {d && !d.fehler && !befunde.length ? (
        <p className="z6k-ruhe" data-anker="zwilling.ablauf-kontrolle.ruhe"><i><Haken /></i>{tt("Alle laufenden Abläufe sind im Plan — kein Schritt in Verzug, keiner übersprungen, jeder Träger da oder vertreten.")}</p>
      ) : null}
      {befunde.length ? <ul className="z6k-liste">{sicht.map((b) => <Befund key={`${b.kette_id}:${b.nr}:${b.art}`} b={b} />)}</ul> : null}
      {befunde.length > ZEIGEN ? (
        <button type="button" className="z6k-mehr" data-geste="alle-befunde" onClick={() => setAlle(!alle)}>{tt(alle ? "Weniger zeigen" : `Alle ${befunde.length} zeigen`)}</button>
      ) : null}
    </section>
  );
}
