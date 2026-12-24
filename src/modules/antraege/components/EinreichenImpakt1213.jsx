// ============================================================
//  Z1 · LOT N3 · reste Q2 (13.12.2026), 6.T2 — L'IMPACT CALCULÉ, SUR LA CARTE QUI DÉCIDE (SonstigeAntraegeBereich).
//  Clé `n3:q2_reste_1213` (lue par l'appelant) ; AUS : jamais monté, rien lu.
//  Ce que la demande déplace : la Schicht (jour, chantier, heure), les heures du plan, la couverture avant/après, qui
//  pourrait reprendre (rangé par effet), et ce qui suit la personne (lit, Einweisung, matériel). Lecture seule.
//  Ne dit PAS qui traite ni la suite du dossier (lot J2). Styles propres (préfixe eim-), jetons de l'app, clair et sombre.
// ============================================================
import StilEinmal from "../../gemeinsam/StilEinmal.jsx"; import { tt } from "../../../i18n.js";
import { useEinreichenImpakt } from "../einreichenImpaktLesen1213.js";
import { kopfTon } from "../einreichenImpakt1213.js";
import { modulBandAn } from "../../zwillingRegler/etape5/schalter.js";

const CSS = `
.eim{margin:10px 0 2px;border:1px solid var(--linie-weich);border-radius:14px;background:var(--flaeche);color:var(--tinte);min-width:0;box-sizing:border-box;overflow:hidden;position:relative}
.eim::before{content:"";position:absolute;inset:0 auto 0 0;width:4px;background:var(--eim-ton,var(--st-info))}
.eim[data-ton=ok]{--eim-ton:var(--st-ok);--eim-fl:var(--st-ok-fl)}
.eim[data-ton=gefahr]{--eim-ton:var(--st-gefahr);--eim-fl:var(--st-gefahr-fl)}
.eim[data-ton=warn]{--eim-ton:var(--st-warn);--eim-fl:var(--st-warn-fl)}
.eim[data-ton=info],.eim[data-ton=ungemessen]{--eim-ton:var(--st-info);--eim-fl:var(--st-info-fl)}
.eim-kopf{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;padding:10px 14px 8px 16px;background:linear-gradient(110deg,color-mix(in oklab,var(--eim-fl,var(--st-info-fl)) 85%,transparent),transparent 70%)}
.eim-ikon{flex:none;display:inline-grid;place-items:center;width:26px;height:26px;border-radius:999px;background:var(--eim-ton);color:var(--flaeche)}
.eim-satz{flex:1 1 16rem;min-width:0;font-size:var(--fs-md);font-weight:700;line-height:1.4;overflow-wrap:anywhere}
.eim-pille{flex:none;display:inline-flex;align-items:center;min-height:22px;padding:0 10px;border-radius:999px;background:var(--eim-fl);color:var(--eim-ton);font-size:var(--fs-xs);font-weight:800;letter-spacing:.03em;text-transform:uppercase}
.eim-meta{display:flex;flex-wrap:wrap;gap:6px;padding:0 14px 6px 16px}
.eim-chip{display:inline-flex;align-items:center;gap:4px;min-height:24px;max-width:100%;padding:2px 10px;border:1px solid var(--linie-weich);border-radius:999px;background:var(--grund);font-size:var(--fs-sm);font-weight:600;line-height:1.35;overflow-wrap:anywhere;box-sizing:border-box;font-variant-numeric:tabular-nums}
.eim-chip small{color:var(--tx-muted);font-weight:600}
.eim-teil{padding:4px 14px 8px 16px;min-width:0}
.eim-h{margin:6px 0 6px;font-size:var(--fs-xs);font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--tx-muted)}
.eim-l{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px}
.eim-p{display:flex;gap:8px;align-items:flex-start;font-size:var(--fs-sm);line-height:1.5;color:var(--tx-body);overflow-wrap:anywhere;min-width:0}
.eim-p i{flex:none;width:8px;height:8px;margin-top:6px;border-radius:999px;background:var(--st-info)}
.eim-p[data-ton=gefahr]{color:var(--tinte);font-weight:600}
.eim-p[data-ton=gefahr] i{background:var(--st-gefahr)}
.eim-p[data-ton=warn] i{background:var(--st-warn)}
.eim-p[data-ton=ok] i{background:var(--st-ok)}
.eim-p[data-ton=ungemessen] i{background:transparent;border:1.5px dashed var(--tx-muted);width:7px;height:7px}
.eim-art{flex:none;display:inline-flex;align-items:center;min-height:20px;padding:0 8px;border-radius:999px;background:var(--grund);color:var(--tx-muted);font-size:var(--fs-xs);font-weight:700}
.eim-ersatz{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,14rem),1fr));gap:8px}
.eim-e{display:flex;gap:10px;align-items:flex-start;padding:8px 10px;border:1px solid var(--linie-weich);border-radius:10px;background:var(--grund);min-width:0}
.eim-e[data-erst]{border-color:color-mix(in oklab,var(--st-ok) 45%,var(--linie-weich));background:color-mix(in oklab,var(--st-ok-fl) 55%,var(--flaeche))}
.eim-rang{flex:none;display:inline-grid;place-items:center;width:24px;height:24px;border-radius:999px;background:var(--flaeche);border:1px solid var(--linie);font-size:var(--fs-xs);font-weight:800}
.eim-e b{display:block;font-size:var(--fs-md);line-height:1.3;overflow-wrap:anywhere}
.eim-e span{display:block;font-size:var(--fs-xs);line-height:1.45;color:var(--tx-muted);overflow-wrap:anywhere}
.eim-leer{margin:0;font-size:var(--fs-sm);line-height:1.5;color:var(--tx-muted)}
.eim-fuss{margin:0;padding:2px 14px 12px 16px;font-size:var(--fs-xs);line-height:1.45;color:var(--tx-muted)}
.eim-laedt{display:block;height:10px;margin:2px 14px 12px 16px;border-radius:999px;background:linear-gradient(90deg,var(--grund),var(--linie-weich),var(--grund));background-size:200% 100%;animation:eim-w 1.2s linear infinite}
@keyframes eim-w{to{background-position:-200% 0}}
@media(prefers-reduced-motion:reduce){.eim-laedt{animation:none}}
`;
const Stil = () => <StilEinmal id="eim-stil" css={CSS} />;
const ART = Object.freeze({ unterkunft: "Unterkunft", einweisung: "Einweisung", material: "Material" });
const KOPF = Object.freeze({
  gefahr: { pille: "Unter Bedarf", ikon: "!" }, warn: { pille: "Prüfen", ikon: "!" },
  ok: { pille: "Gedeckt", ikon: "✓" }, info: { pille: "Hinweis", ikon: "i" }, ungemessen: { pille: "Nicht geprüft", ikon: "?" },
});
const Punkt = ({ ton, art = null, children }) => <li className="eim-p" data-ton={ton}><i aria-hidden="true" />{art ? <span className="eim-art">{tt(ART[art])}</span> : null}<span>{children}</span></li>;

/** La carte, pour un impact déjà calculé (`i` : einreichenImpakt(...) ou { laedt:true }). */
export function EinreichenImpaktKarte({ i, folgenImVolet = false }) {
  if (!i) return null;
  const ton = kopfTon(i);
  const k = KOPF[ton] || KOPF.info;
  if (i.laedt) {
    return (<section className="eim" data-ton="info" data-anker="antrag.impakt" aria-busy="true"><Stil />
      <div className="eim-kopf"><span className="eim-ikon" aria-hidden="true">…</span><span className="eim-satz">{tt("Wirkung auf den Plan wird berechnet …")}</span></div>
      <span className="eim-laedt" aria-hidden="true" /></section>);
  }
  if (i.typ === "vorschuss") {
    return (<section className="eim" data-ton="ok" data-anker="antrag.impakt" data-typ="vorschuss"><Stil />
      <div className="eim-kopf"><span className="eim-ikon" aria-hidden="true">✓</span><span className="eim-satz">{tt("Wirkung auf den Plan: keine geplante Schicht betroffen")}</span><span className="eim-pille">{tt("Kein Planeinfluss")}</span></div>
      <p className="eim-fuss">{tt("Ein Vorschuss ändert keine Schicht und keine Besetzung. Beträge werden hier nicht berechnet.")}</p></section>);
  }
  if (!i.gelesen) {
    return (<section className="eim" data-ton="ungemessen" data-anker="antrag.impakt"><Stil />
      <div className="eim-kopf"><span className="eim-ikon" aria-hidden="true">?</span><span className="eim-satz">{tt("Wirkung auf den Plan nicht berechenbar")}</span><span className="eim-pille">{tt("Nicht geprüft")}</span></div>
      <p className="eim-fuss">{tt(i.grund || "Plan dieser Schicht nicht gelesen.")}</p></section>);
  }
  const s = i.schichten[0];
  const e = i.ersatz || {};
  return (
    <section className="eim" data-ton={ton} data-anker="antrag.impakt" data-typ="tausch" aria-live="polite"><Stil />
      <div className="eim-kopf">
        <span className="eim-ikon" aria-hidden="true">{k.ikon}</span>
        <span className="eim-satz">{tt("Wirkung auf den Plan")}: {i.nimmt ? tt("eine Schicht wechselt die Person") : tt("eine Schicht wird frei")}</span>
        <span className="eim-pille">{tt(k.pille)}</span>
      </div>
      <div className="eim-meta">
        <span className="eim-chip"><small>{tt("Tag")}</small> {s.tag || "—"}</span>
        <span className="eim-chip"><small>{tt("Baustelle")}</small> {s.baustelle}</span>
        {s.uhrzeit ? <span className="eim-chip"><small>{tt("Zeit")}</small> {s.uhrzeit}</span> : null}
        {s.funktion ? <span className="eim-chip"><small>{tt("Funktion")}</small> {s.funktion}</span> : null}
        <span className="eim-chip" data-anker="antrag.impakt.stunden"><small>{tt("Stunden")}</small> {tt(i.stundenSatz)}</span>
      </div>
      <div className="eim-teil" data-anker="antrag.impakt.deckung">
        <p className="eim-h">{tt("Besetzung")}</p>
        <ul className="eim-l"><Punkt ton={i.deckung.ton}>{tt(i.deckung.text)}</Punkt></ul>
      </div>
      <div className="eim-teil" data-anker="antrag.impakt.ersatz">
        <p className="eim-h">{i.nimmt ? tt("Wer sonst ersetzen könnte") : tt("Wer ersetzen könnte")}{e.liste && e.liste.length ? ` · ${tt("nach Wirkung geordnet")}` : ""}</p>
        {e.liste && e.liste.length ? (
          <ol className="eim-ersatz">
            {e.liste.map((x) => <li key={x.name} className="eim-e" data-erst={x.rang === 1 ? "" : undefined}><span className="eim-rang">{x.rang}</span><div><b>{x.name}</b><span>{tt(x.grund)}</span></div></li>)}
          </ol>
        ) : <p className="eim-leer">{tt(e.grund || "Ersatz nicht ermittelt.")}</p>}
        {e.weitere ? <p className="eim-leer">{`+ ${e.weitere} ${tt(e.weitere === 1 ? "weitere Person im Planungsassistenten" : "weitere Personen im Planungsassistenten")}`}</p> : null}
      </div>
      {i.folgen && i.folgen.length && !folgenImVolet ? (
        <div className="eim-teil" data-anker="antrag.impakt.folgen">
          <p className="eim-h">{tt("Unterkunft, Einweisung, Material")}</p>
          <ul className="eim-l">{i.folgen.map((f, n) => <Punkt key={n} ton={f.ton} art={f.art}>{tt(f.text)}</Punkt>)}</ul>
        </div>
      ) : null}
      <p className="eim-fuss">{tt("Nur berechnet — der Plan ändert sich erst, wenn der Tausch eingetragen wird. Stunden laut Plan, Pause mitgezählt.")}</p>
    </section>
  );
}

/** Monté par la carte du bureau SEULEMENT sous la clé. `daten` : bancs et scènes. Quand le volet d'impact du Tausch
 *  (zwilling:modul_band_1213) est posé sur la même carte, lit/Einweisung/matériel y sont déjà : pas de doublon ici. */
export default function EinreichenImpakt({ a, daten = undefined }) {
  const i = useEinreichenImpakt(a, true, daten);
  const volet = !!(a && a.typ === "tausch" && ["beantragt", "pruefung", "rueckfrage"].includes(a.status) && modulBandAn());
  return <EinreichenImpaktKarte i={i} folgenImVolet={volet} />;
}
