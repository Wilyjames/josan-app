// ============================================================
//  Z1 · LOT N3 · reste Q2, point 2 (13.12.2026) — LE TAUSCH VÉRIFIÉ, À L'ÉCRAN (clé n3:q2_reste_1213 ; AUS : ces
//  composants ne sont jamais montés et le crochet ne lit rien).
//   · TauschPruefungKarte — sur la carte de la Disposition (SonstigeAntraegeBereich) : le verdict (geprüft / gesperrt /
//     Einweisung zu bestätigen / nicht prüfbar), chaque raison en une phrase, et l'interrupteur « Einweisung des
//     Kollegen bestätigt » quand la Schicht l'exige ;
//   · TauschPruefungMa — chez le collègue nommé (MaSonstigeAntraege) : seulement ce qui le concerne (sa Zusage est
//     refusée, et pourquoi ; une Einweisung sera confirmée par l'Einsatzleitung).
//  Styles propres (préfixe tpr-, jetons de l'app), clair et sombre, 390 px à 2560 px.
// ============================================================
import StilEinmal from "../../gemeinsam/StilEinmal.jsx"; import { tt } from "../../../i18n.js";
import { STUFE, tauschPruefen } from "../tauschPruefung1213.js";
import { useTauschPruefungDaten } from "../useTauschPruefung1213.js";

const CSS = `
.tpr{margin:10px 0 2px;border:1px solid var(--linie-weich);border-radius:14px;background:var(--flaeche);color:var(--tinte);min-width:0;box-sizing:border-box;overflow:hidden;position:relative}
.tpr::before{content:"";position:absolute;inset:0 auto 0 0;width:4px;background:var(--tpr-ton,var(--st-info))}
.tpr[data-stufe=ok]{--tpr-ton:var(--st-ok);--tpr-fl:var(--st-ok-fl)}
.tpr[data-stufe=gesperrt]{--tpr-ton:var(--st-gefahr);--tpr-fl:var(--st-gefahr-fl)}
.tpr[data-stufe=einweisung],.tpr[data-stufe=abwesend]{--tpr-ton:var(--st-warn);--tpr-fl:var(--st-warn-fl)}
.tpr[data-stufe=nicht_pruefbar],.tpr[data-stufe=laedt]{--tpr-ton:var(--st-info);--tpr-fl:var(--st-info-fl)}
.tpr-kopf{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;padding:10px 14px 8px 16px;background:linear-gradient(110deg,color-mix(in oklab,var(--tpr-fl,var(--st-info-fl)) 85%,transparent),transparent 70%)}
.tpr-ikon{flex:none;display:inline-grid;place-items:center;width:26px;height:26px;border-radius:999px;background:var(--tpr-ton);color:var(--flaeche)}
.tpr-satz{flex:1 1 16rem;min-width:0;font-size:var(--fs-md);font-weight:700;line-height:1.4;overflow-wrap:anywhere}
.tpr-pille{flex:none;display:inline-flex;align-items:center;min-height:22px;padding:0 10px;border-radius:999px;background:var(--tpr-fl);color:var(--tpr-ton);font-size:var(--fs-xs);font-weight:800;letter-spacing:.03em;text-transform:uppercase}
.tpr-meta{display:flex;flex-wrap:wrap;gap:6px;padding:0 14px 6px 16px}
.tpr-chip{display:inline-flex;align-items:center;gap:4px;min-height:24px;max-width:100%;padding:2px 10px;border:1px solid var(--linie-weich);border-radius:999px;background:var(--grund);font-size:var(--fs-sm);font-weight:600;line-height:1.35;overflow-wrap:anywhere;box-sizing:border-box}
.tpr-chip small{color:var(--tx-muted);font-weight:600}
.tpr-l{list-style:none;margin:0;padding:4px 14px 10px 16px;display:flex;flex-direction:column;gap:6px}
.tpr-p{display:flex;gap:8px;align-items:flex-start;font-size:var(--fs-sm);line-height:1.5;color:var(--tx-body);overflow-wrap:anywhere;min-width:0}
.tpr-p i{flex:none;width:8px;height:8px;margin-top:6px;border-radius:999px;background:var(--st-info)}
.tpr-p[data-art=rot]{color:var(--tinte);font-weight:600}
.tpr-p[data-art=rot] i{background:var(--st-gefahr)}
.tpr-p[data-art=ok] i{background:var(--st-ok)}
.tpr-p[data-art=warn] i{background:var(--st-warn)}
.tpr-best{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;margin:0 14px 12px 16px;padding:10px 12px;border:1px dashed color-mix(in oklab,var(--st-warn) 55%,var(--linie-weich));border-radius:12px;background:color-mix(in oklab,var(--st-warn-fl) 60%,var(--flaeche))}
.tpr-best[data-an=true]{border-style:solid;border-color:color-mix(in oklab,var(--st-ok) 50%,var(--linie-weich));background:color-mix(in oklab,var(--st-ok-fl) 60%,var(--flaeche))}
.tpr-schalter{display:inline-flex;align-items:center;gap:10px;min-height:40px;padding:4px 12px 4px 4px;border:0;border-radius:999px;background:transparent;color:var(--tinte);font:inherit;font-size:var(--fs-md);font-weight:700;cursor:pointer;text-align:left}
.tpr-schalter:focus-visible{outline:2px solid var(--akzent);outline-offset:2px}
.tpr-schalter:disabled{cursor:not-allowed;opacity:.6}
.tpr-bahn{flex:none;position:relative;width:44px;height:26px;border-radius:999px;background:var(--linie);transition:background .18s}
.tpr-bahn::after{content:"";position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:999px;background:var(--flaeche);box-shadow:0 1px 3px rgba(0,0,0,.25);transition:transform .18s}
.tpr-schalter[aria-checked=true] .tpr-bahn{background:var(--st-ok)}
.tpr-schalter[aria-checked=true] .tpr-bahn::after{transform:translateX(18px)}
.tpr-fuss{flex:1 1 14rem;min-width:0;margin:0;font-size:var(--fs-xs);line-height:1.45;color:var(--tx-muted)}
.tpr-laedt{display:block;height:10px;margin:2px 14px 12px 16px;border-radius:999px;background:linear-gradient(90deg,var(--grund),var(--linie-weich),var(--grund));background-size:200% 100%;animation:tpr-w 1.2s linear infinite}
@keyframes tpr-w{to{background-position:-200% 0}}
@media(prefers-reduced-motion:reduce){.tpr-laedt{animation:none}.tpr-bahn,.tpr-bahn::after{transition:none}}
@media(pointer:coarse){.tpr-schalter{min-height:44px}}
`;
const Stil = () => <StilEinmal id="tpr-stil" css={CSS} />;

const KOPF = {
  [STUFE.OK]: { satz: "Qualifikation geprüft — der Tausch kann genehmigt werden", pille: "Geprüft", ikon: "✓" },
  [STUFE.GESPERRT]: { satz: "Tausch gesperrt — der Kollege kann diese Schicht nicht übernehmen", pille: "Gesperrt", ikon: "✕" },
  [STUFE.EINWEISUNG]: { satz: "Einweisung bestätigen, bevor der Tausch genehmigt wird", pille: "Einweisung offen", ikon: "!" },
  [STUFE.ABWESEND]: { satz: "Der Kollege ist an diesem Tag abwesend — bitte vor dem Genehmigen klären", pille: "Abwesend", ikon: "!" },
  [STUFE.NICHT_PRUEFBAR]: { satz: "Nicht vollständig prüfbar — bitte selbst prüfen", pille: "Nicht prüfbar", ikon: "?" },
};

const Punkt = ({ art, children }) => <li className="tpr-p" data-art={art}><i aria-hidden="true" />{children}</li>;

/** La carte de la Disposition. `urteil` = tauschPruefen(…) ou null (lecture en cours). */
export function TauschPruefungKarte({ urteil, bestaetigt = false, onBestaetigt = null, darfBestaetigen = false, schonBestaetigt = null }) {
  if (!urteil) {
    return (<section className="tpr" data-stufe="laedt" data-anker="tausch-pruefung" aria-busy="true"><Stil />
      <div className="tpr-kopf"><span className="tpr-ikon" aria-hidden="true">…</span><span className="tpr-satz">{tt("Qualifikation und Einweisung werden geprüft …")}</span></div>
      <span className="tpr-laedt" aria-hidden="true" /></section>);
  }
  const k = KOPF[urteil.stufe] || KOPF[STUFE.NICHT_PRUEFBAR];
  const ein = urteil.einweisungPflicht;
  return (
    <section className="tpr" data-stufe={urteil.stufe} data-anker="tausch-pruefung" aria-live="polite"><Stil />
      <div className="tpr-kopf">
        <span className="tpr-ikon" aria-hidden="true">{k.ikon}</span>
        <span className="tpr-satz">{tt(k.satz)}</span>
        <span className="tpr-pille">{tt(k.pille)}</span>
      </div>
      <div className="tpr-meta">
        <span className="tpr-chip"><small>{tt("Übernimmt")}</small> {urteil.name}</span>
        {urteil.funktion && <span className="tpr-chip"><small>{tt("Funktion")}</small> {urteil.funktion}</span>}
        {urteil.datum && <span className="tpr-chip"><small>{tt("Tag")}</small> {`${urteil.datum.slice(8, 10)}.${urteil.datum.slice(5, 7)}.${urteil.datum.slice(0, 4)}`}</span>}
        {urteil.baustelle && <span className="tpr-chip"><small>{tt("Baustelle")}</small> {urteil.baustelle}</span>}
      </div>
      <ul className="tpr-l">
        {urteil.sperren.map((s, i) => <Punkt key={"s" + i} art="rot">{tt(s)}</Punkt>)}
        {urteil.gutes.map((s, i) => <Punkt key={"g" + i} art="ok">{tt(s)}</Punkt>)}
        {urteil.hinweise.map((s, i) => <Punkt key={"h" + i} art={ein && i === urteil.hinweise.length - 1 ? (urteil.einweisungNoetig ? "warn" : "ok") : "info"}>{tt(s)}</Punkt>)}
      </ul>
      {ein && !schonBestaetigt && darfBestaetigen && (
        <div className="tpr-best" data-an={bestaetigt ? "true" : "false"}>
          <button type="button" role="switch" aria-checked={bestaetigt ? "true" : "false"} className="tpr-schalter"
            data-anker="tausch-pruefung.einweisung" onClick={() => onBestaetigt && onBestaetigt(!bestaetigt)}>
            <span className="tpr-bahn" aria-hidden="true" />{tt("Einweisung des Kollegen bestätigt")}</button>
          <p className="tpr-fuss">{tt("Wird beim Genehmigen mit deinem Profil am Antrag gespeichert und steht im Verlauf der Entscheidung.")}</p>
        </div>)}
    </section>
  );
}

/** Chez le collègue nommé : seulement le refus de sa Zusage et l'Einweisung à venir. Rien d'autre (ni « nicht prüfbar »
 *  — c'est l'Einsatzleitung qui juge). */
export function TauschPruefungMa({ urteil }) {
  if (!urteil) return null;
  const gesperrt = urteil.sperren.length > 0;
  if (!gesperrt && !urteil.einweisungPflicht) return null;
  return (
    <section className="tpr" data-stufe={gesperrt ? STUFE.GESPERRT : STUFE.EINWEISUNG} data-anker="tausch-pruefung-ma"><Stil />
      <div className="tpr-kopf">
        <span className="tpr-ikon" aria-hidden="true">{gesperrt ? "✕" : "!"}</span>
        <span className="tpr-satz">{gesperrt ? tt("Zusage nicht möglich") : tt("Für diese Schicht ist eine Einweisung Pflicht")}</span>
      </div>
      <ul className="tpr-l">
        {gesperrt
          ? urteil.sperren.map((s, i) => <Punkt key={i} art="rot">{tt(s)}</Punkt>)
          : <Punkt art="warn">{tt("Die Einsatzleitung bestätigt deine Einweisung, bevor sie den Tausch genehmigt.")}</Punkt>}
      </ul>
    </section>
  );
}

/** La rangée de la Zusage chez le collègue, vérifiée : `children(gesperrt)` rend les boutons ; la carte du verdict se
 *  pose au-dessus. Montée SEULEMENT sous la clé (l'écran AUS rend ses boutons sans ce composant). */
export function MaTauschZusage({ a, children }) {
  const daten = useTauschPruefungDaten(a, true);
  const urteil = daten ? tauschPruefen({ antrag: a, ...daten }) : null;
  const gesperrt = !!(urteil && urteil.sperren.length);
  return (<>
    <TauschPruefungMa urteil={urteil} />
    {typeof children === "function" ? children(gesperrt) : null}
  </>);
}
