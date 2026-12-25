// ============================================================
//  Z1 · C16 (13.12.2026) — DANS LA BANDE ZWILLING : « WARUM? » VIVANT ET LE FIL DE L'OBJET (personne, Schicht, projet)
//  (clé zwilling:concept_reste_1213 ; AUS : la bande d'hier, ces éléments ne sont jamais montés).
//  · WarumLebendig : la chaîne des causes rebâtie à chaque ouverture (warum.js), chaque maillon daté et vieilli par
//    rapport à maintenant ; ouverte, elle se relit toutes les 30 secondes.
//  · FadenKnoepfe : un bouton par objet du fait (Schicht, Person, Projekt) ; chacun ouvre son fil (faden.js) —
//    tous modules confondus, sans paie ni santé ; un clic sur une ligne ouvre l'écran du module.
//  Styles propres (préfixe zcr-), jetons de l'app, clair et sombre, 390 à 1440 px.
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { StoerungMelden } from "./StoerungMelden.jsx";   // Z1-HF4 (13.12) : plus ReglerReste.jsx (cycle d'import)
import { tt } from "../../../i18n.js";
import { warumLebendig, zeitDe } from "./warum.js"; import { warumZeilen } from "../etape5/gesten.js";
import { fadenObjekte, objektFaden, FADEN_ART } from "./faden.js"; import { useObjektVerlaufSpur, mitVerlaufSpur } from "../q2rest/objektVerlauf.js";   // Z1 N3 (13.12) ligne 339 (1) : n3:q2_reste_1213 — AUS : rien
import { berlinTag } from "../../../lib/dates.js"; import { std } from "../premium/zahlen.js";

export const ZCR_CSS = `
.zcr-warum{min-width:0}
.zcr-warum>summary{display:inline-flex;align-items:center;gap:4px;min-height:28px;padding:0 10px;border-radius:999px;border:1px dashed var(--linie);color:var(--tx-body);font-size:var(--fs-sm);font-weight:600;cursor:pointer;list-style:none}
.zcr-warum>summary::-webkit-details-marker{display:none}
.zcr-warum[open]>summary{border-style:solid;background:var(--grund)}
.zcr-warum>summary:focus-visible,.zcr-k:focus-visible,.zcr-zeile:focus-visible{outline:2px solid var(--akzent);outline-offset:2px}
.zcr-kette{position:relative;margin:8px 0 0;padding:0 0 0 18px;list-style:none;display:flex;flex-direction:column;gap:7px}
.zcr-kette::before{content:"";position:absolute;left:5px;top:6px;bottom:6px;width:2px;border-radius:2px;background:var(--linie)}
.zcr-kette li{position:relative;font-size:var(--fs-md);line-height:1.45;color:var(--tx-body);overflow-wrap:anywhere}
.zcr-kette li::before{content:"";position:absolute;left:-17px;top:5px;width:8px;height:8px;border-radius:999px;background:var(--flaeche);border:2px solid var(--akzent)}
.zcr-kette li[data-art=fakt]{color:var(--tinte);font-weight:600}
.zcr-kette li[data-erstes]::before{background:var(--akzent)}
.zcr-kette li[data-art=katalog],.zcr-kette li[data-art=ausloeser],.zcr-kette li[data-art=unbekannt]{color:var(--tx-muted)}
.zcr-kette small{display:flex;flex-wrap:wrap;gap:2px 8px;font-size:var(--fs-xs);font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--tx-muted)}
.zcr-kette small i{font-style:normal;font-weight:600;letter-spacing:0;text-transform:none}
.zcr-erstes{display:inline-flex;align-items:center;min-height:18px;padding:0 7px;border-radius:999px;background:var(--akzent-weich);color:var(--akzent-tx);font-size:var(--fs-xs);letter-spacing:.02em}
.zcr-faden{display:flex;flex-wrap:wrap;align-items:center;gap:6px;min-width:0}
.zcr-k{display:inline-flex;align-items:center;gap:6px;min-height:28px;padding:0 10px;border:1px solid var(--linie);border-radius:999px;background:transparent;color:var(--tx-body);font:inherit;font-size:var(--fs-sm);font-weight:600;cursor:pointer;white-space:nowrap;max-width:100%}
.zcr-k span{overflow:hidden;text-overflow:ellipsis;max-width:14rem}
.zcr-k[aria-expanded=true]{border-color:var(--akzent);background:var(--akzent-weich);color:var(--akzent-tx)}
.zcr-k:hover{border-color:var(--akzent)}
.zcr-panel{flex:1 1 100%;display:flex;flex-direction:column;gap:8px;margin-top:4px;padding:10px 12px;border:1px solid var(--linie-weich);border-radius:12px;background:var(--grund);min-width:0}
.zcr-panel h5{margin:0;font-size:var(--fs-md);font-weight:700;color:var(--tinte);overflow-wrap:anywhere}
.zcr-summe{display:flex;flex-wrap:wrap;gap:6px}
.zcr-zahlen{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.zcr-zahl{display:flex;flex-direction:column;gap:2px;padding:8px 10px;border:1px solid var(--linie-weich);border-radius:10px;background:var(--flaeche);min-width:0}
.zcr-zahl b{font-size:var(--fs-2xl);font-weight:700;line-height:1.1;font-variant-numeric:tabular-nums;color:var(--tinte)}
.zcr-zahl span{font-size:var(--fs-xs);color:var(--tx-muted)}
.zcr-zahl[data-ton=rot] b{color:var(--st-gefahr)}
.zcr-pille{display:inline-flex;align-items:center;min-height:26px;padding:0 11px;border-radius:999px;background:var(--flaeche);border:1px solid var(--linie-weich);font-size:var(--fs-sm);font-weight:650;color:var(--tx-body);font-variant-numeric:tabular-nums;white-space:nowrap}
.zcr-pille[data-ton=ok]{background:var(--st-ok-fl);border-color:transparent;color:var(--st-ok)}
.zcr-pille[data-ton=rot]{background:var(--st-gefahr-fl);border-color:transparent;color:var(--st-gefahr)}
.zcr-pille[data-ton=warn]{background:var(--st-warn-fl);border-color:transparent;color:var(--st-warn)}
.zcr-liste{display:flex;flex-direction:column;margin:0;padding:0;list-style:none;max-height:22rem;overflow:auto}
.zcr-zeile{display:grid;grid-template-columns:4.6rem minmax(0,1fr) auto;align-items:baseline;gap:4px 10px;width:100%;padding:7px 2px;border:0;border-top:1px solid var(--linie-weich);background:transparent;color:var(--tinte);font:inherit;font-size:var(--fs-md);text-align:left;cursor:default}
.zcr-liste li:first-child .zcr-zeile{border-top:0}
button.zcr-zeile{cursor:pointer}button.zcr-zeile:hover{background:var(--flaeche)}
.zcr-zeile time{font-size:var(--fs-xs);color:var(--tx-muted);font-variant-numeric:tabular-nums;white-space:nowrap}
.zcr-zeile b{font-weight:600;overflow-wrap:anywhere;line-height:1.4}
.zcr-zeile em{display:block;font-style:normal;font-size:var(--fs-xs);color:var(--tx-muted)}
.zcr-zeile[data-zukunft] b{color:var(--tx-body);font-weight:500}
.zcr-zeile[data-offen] b{color:var(--st-gefahr)}
.zcr-h{font-size:var(--fs-xs);font-weight:700;font-variant-numeric:tabular-nums;color:var(--tx-muted);white-space:nowrap}
.zcr-leer{margin:0;font-size:var(--fs-sm);color:var(--tx-muted)}
@media(max-width:640px){.zcr-zeile{grid-template-columns:minmax(0,1fr) auto}.zcr-zeile time{grid-column:1/-1}}
@media(pointer:coarse){.zcr-k,.zcr-warum>summary{min-height:38px}}
`;

const WORT = Object.freeze({ fakt: "Festgestellt", aufgetreten: "Aufgetreten", frist: "Frist", betroffen: "Betroffen", schicht: "Schicht",
  ln: "Leistungsnachweis", ereignis: "Ereignis", ursache: "Ursache", ungemessen: "Nicht gemessen", ausloeser: "Regel", katalog: "Im Katalog", unbekannt: "Erstes Ereignis" });
const fmtH = (h) => std(h);   // PORTE-3 13.12 : durées en « Std. »

/** « Warum? » vivant : la chaîne est recalculée à l'ouverture et toutes les 30 s tant qu'elle est ouverte. */
export function WarumLebendig({ e, schutz = null, schichten = [], fakten = [], heute = "", jetzt = null }) {
  const [offen, setOffen] = useState(false);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (!offen || jetzt) return undefined;
    const t = setInterval(() => setTick((x) => x + 1), 30000);
    return () => clearInterval(t);
  }, [offen, jetzt]);
  const kette = useMemo(() => (offen ? warumZeilen(warumLebendig(e, { schichten, fakten, heute, schutz, jetzt: jetzt ? new Date(jetzt) : new Date() }), e && e.text) : []),
    [offen, e, schichten, fakten, heute, schutz, jetzt, tick]);
  return (
    <details className="zcr-warum" data-geste="warum" data-lebendig="" onToggle={(ev) => setOffen(ev.currentTarget.open)}>
      <summary>{tt("Warum?")}</summary>
      {offen ? (
        <ol className="zcr-kette" aria-label={tt("Ursachenkette")}>
          {kette.map((x, i) => (
            <li key={i} data-art={x.art} {...(x.erstes ? { "data-erstes": "" } : {})}>
              <small>{tt(WORT[x.art] || x.art)}{x.erstes ? <span className="zcr-erstes">{tt("erstes Ereignis")}</span> : null}
                {x.alter ? <i>{tt(x.alter)}</i> : null}{x.zeit && /T/.test(String(x.zeit)) ? <i>{zeitDe(x.zeit)}</i> : x.tag && x.art !== "betroffen" ? <i>{x.tag}</i> : null}
                {x.eig ? <i>{tt("von der Geschäftsführung gewählt")}</i> : null}</small>
              {x.art === "betroffen" ? <>{x.zahl} {tt(x.text)} · {fmtH(x.stunden)}{x.tag ? ` · ${tt("ab")} ${x.tag}` : ""}</> : tt(x.text)}
              {x.wer ? <> · {x.wer}</> : null}
            </li>
          ))}
        </ol>
      ) : null}
    </details>
  );
}

const ZEILE_TAG = (z) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(z.tag || z.zeit || "")); return m ? `${m[3]}.${m[2]}.` : "—"; };

/** Le panneau du fil d'un objet. */
export function ObjektFadenPanel({ faden, go = null }) {
  if (!faden) return <p className="zcr-leer">{tt("Für dieses Objekt gibt es keinen Faden.")}</p>;
  const { objekt, eintraege, summe, schicht, gelesen } = faden;
  const titel = `${tt(FADEN_ART[objekt.art])}: ${objekt.art === "schicht" ? (objekt.name || objekt.sid) : objekt.name}`;
  return (
    <div className="zcr-panel" data-anker="zwilling.faden" data-objekt={objekt.art}>
      <h5>{titel}</h5>
      <div className="zcr-summe">
        {schicht ? <>
          <span className="zcr-pille" data-ton={schicht.besetzt ? "ok" : "rot"}>{tt(schicht.besetzt ? "besetzt" : "nicht besetzt")}</span>
          <span className="zcr-pille" data-ton={schicht.bestaetigt ? "ok" : "warn"}>{tt(schicht.bestaetigt ? "bestätigt" : "nicht bestätigt")}</span>
          <span className="zcr-pille" data-ton={schicht.bedingungenGruen == null ? undefined : schicht.bedingungenGruen ? "ok" : "rot"}>{schicht.bedingungenGruen == null ? tt("Bedingungen nicht gelesen") : schicht.bedingungenGruen ? tt("Bedingungen grün") : `${schicht.offen} ${tt(schicht.offen === 1 ? "Bedingung offen" : "Bedingungen offen")}`}</span>
        </> : null}
        {!gelesen.plan ? <span className="zcr-pille" data-ton="warn">{tt("Plan nicht gelesen")}</span> : null}
        {!gelesen.server ? <span className="zcr-pille">{tt("Ereignisse des Servers nicht gelesen")}</span> : null}
      </div>
      {gelesen.plan ? (
        <div className="zcr-zahlen" data-anker="zwilling.faden.zahlen">
          <div className="zcr-zahl"><b>{summe.schichten}</b><span>{tt(summe.schichten === 1 ? "Schicht" : "Schichten")}</span></div>
          <div className="zcr-zahl"><b>{fmtH(summe.stunden)}</b><span>{tt("geplant")}</span></div>
          <div className="zcr-zahl" data-ton={summe.offen ? "rot" : undefined}><b>{summe.offen ? (summe.offenStunden != null ? fmtH(summe.offenStunden) : summe.offen) : "0"}</b><span>{tt(summe.offen ? (summe.offenStunden != null ? "im Spiel" : "offen") : "nichts offen")}</span></div>
        </div>
      ) : null}
      {eintraege.length ? (
        <ol className="zcr-liste" aria-label={tt("Faden des Objekts")}>
          {eintraege.slice(0, 40).map((z, i) => {
            const kann = typeof go === "function" && z.view;
            const inhalt = (<>
              <time>{ZEILE_TAG(z)}</time>
              <b>{tt(z.text)}<em>{tt(z.modul)}{z.wer ? ` · ${z.wer}` : ""}</em></b>
              {z.stunden != null && z.stunden > 0 ? <span className="zcr-h">{fmtH(z.stunden)}</span> : <span />}
            </>);
            const attr = { "data-art": z.art, ...(z.zukunft ? { "data-zukunft": "" } : {}), ...(z.offen ? { "data-offen": "" } : {}) };
            return (
              <li key={`${z.art}:${z.zeit}:${i}`}>
                {kann ? <button type="button" className="zcr-zeile" {...attr} data-geste="faden-oeffnen" onClick={() => go(z.view, z.anker ? { anker: z.anker } : undefined)}>{inhalt}</button>
                  : <div className="zcr-zeile" {...attr}>{inhalt}</div>}
              </li>
            );
          })}
        </ol>
      ) : <p className="zcr-leer">{tt("Noch nichts zu diesem Objekt erfasst.")}</p>}
    </div>
  );
}

/** Les boutons du fil (Schicht, Person, Projekt) sous un fait de la bande. */
export function FadenKnoepfe({ e, schutz = null, schichten = null, faelle = null, fakten = null, heute = "", go = null, offenStart = null }) {
  const objekte = fadenObjekte(e, { schutz });
  const [offen, setOffen] = useState(offenStart); const spur = useObjektVerlaufSpur(objekte.find((x) => x.art === offen) || null, schichten, { uebersetzen: tt });   // Z1 N3 339 (1) : AUS → null
  const faden = useMemo(() => {
    const o = objekte.find((x) => x.art === offen);
    return o ? mitVerlaufSpur(objektFaden(o, { schichten, faelle, fakten, heute }), spur) : null;
  }, [offen, schichten, faelle, fakten, heute, e, spur]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!objekte.length) return null;
  return (
    <div className="zcr-faden" data-geste="faden">
      {objekte.map((o) => (
        <button key={o.art} type="button" className="zcr-k" aria-expanded={offen === o.art} data-faden={o.art} onClick={() => setOffen(offen === o.art ? null : o.art)}>
          {tt("Faden")}: <span>{tt(FADEN_ART[o.art])}</span>
        </button>
      ))}
      {offen ? <ObjektFadenPanel faden={faden} go={go} /> : null}
      {offen === "schicht" ? <StoerungMelden e={{ sid: e.sid, fahrzeug: e.fahrzeug }} schutz={schutz} /> : null}
    </div>
  );
}

/** Le bloc complet sous un fait (remplace « Warum? » et « Verbunden » de la bande quand la clé est allumée). */
export default function BandReste({ e, schutz = null, plan = null, faelle = null, fakten = null, heute = "", go = null, jetzt = null }) {
  heute = heute || berlinTag(jetzt ? new Date(jetzt) : new Date());
  const schichten = plan && Array.isArray(plan.schichten) ? plan.schichten : null;
  const f = fakten && Array.isArray(fakten.fakten) ? fakten.fakten : null;
  return (
    <>
      <style>{ZCR_CSS}</style>
      <WarumLebendig e={e} schutz={schutz} schichten={schichten || []} fakten={f || []} heute={heute} jetzt={jetzt} />
      <FadenKnoepfe e={e} schutz={schutz} schichten={schichten} faelle={faelle} fakten={f} heute={heute} go={go} />
    </>
  );
}
