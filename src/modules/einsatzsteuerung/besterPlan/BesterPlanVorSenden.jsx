// ============================================================
//  24.12.2026 · ORDRE DU CHEF (NICHT-GELESEN-1224, part P) — LE MEILLEUR PLAN SE MONTRE TOUT SEUL, JUSTE AU-DESSUS DE « PLAN SENDEN ».
//  « … une option de telle sorte que ça lui soit proposé avant qu'il n'appuie sur plan senden. »
//   « Besserer Plan möglich: 22,5 Std. mehr besetzt. 1 Person springt ein, 1 Fahrzeug wechselt. » · Ansehen · Übernehmen · So senden
//   · le calcul de « Der beste Plan » du Zwilling (rechnen.js) : le même nombre aux deux endroits ;
//   · « Ansehen » : les pas, ligne par ligne, ce qui manque encore, et un pas se décoche ;
//   · « Übernehmen » : la feuille existante de l'app (elle relit, demande Ja, garde « Rückgängig ») ; puis « Plan senden » comme d'habitude ;
//   · « So senden » : l'envoi d'hier, tel quel. La proposition ne bloque JAMAIS l'envoi : le bouton de la ligne reste là.
//   · rien de mieux : « Dein Plan ist der beste, der heute geht. » ; tout est couvert, pas lu, autre semaine : rien.
//  Le calcul part après l'affichage (imLeerlauf) et son code n'est chargé qu'alors. Clé éteinte : ce composant ne rend rien et ne lit rien.
// ============================================================
import { useEffect, useMemo, useRef, useState } from "react";
import { tt } from "../../../i18n.js";
import { imLeerlauf } from "../../../lib/imLeerlauf.js";
import { montagVon } from "../../zwillingRegler/verhalten/planZwilling.js";
import { besterPlanVorSendenAn } from "./schalter.js";
import { besterPlanSicht, gesteAus, namenAus, fahrzeugeAus } from "./sicht.js";

const CSS = `.bpvs-liste{margin:0 0 8px;padding:10px 14px;border:1px solid var(--linie-weich);border-radius:12px;background:var(--flaeche);min-width:0}
.bpvs-liste ul{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:6px}
.bpvs-liste li{min-width:0}
.bpvs-liste label{display:flex;gap:8px;align-items:flex-start;min-height:28px;font-size:var(--fs-sm);line-height:1.4;overflow-wrap:anywhere;cursor:pointer}
.bpvs-liste input{flex:none;margin-top:3px;width:16px;height:16px}
.bpvs-liste .bpvs-aus{color:var(--tx-muted);text-decoration:line-through}
.bpvs-liste .bpvs-offen{display:block;color:var(--tx-muted);font-size:var(--fs-xs)}
.bpvs-liste h4{margin:10px 0 4px;font-size:var(--fs-xs);font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--tx-muted)}
.bpvs-liste p{margin:0;font-size:var(--fs-sm);line-height:1.4;overflow-wrap:anywhere}
.bpvs .bpvs-satz{flex:1 1 16rem;min-width:0;overflow-wrap:anywhere;color:var(--tinte)}
.bpvs .linkbtn{min-height:28px}
@media (max-width:620px){.bpvs .linkbtn{min-height:44px;padding:0 10px}.bpvs-liste label{min-height:44px;align-items:center}.bpvs-liste input{width:20px;height:20px;margin-top:0}}`;

/** LA PLACE (FONCTIONS-1). Au téléphone le Wochenplan range ses dépliants sous la grille (styles/wochenplan.js ⑥, order:1) : la carte les suit,
 *  juste devant « Plan senden », hors de son dépliant. Au bureau cette page n'est pas une colonne flex : la règle n'y fait rien. */
const ORT_CSS = `[data-anker="plan"]:has(>.wm)>.bpvs-ort{order:1;margin-top:var(--sp-3,12px);min-width:0}`;

/** Le lundi (JJJJ-MM-TT) du jour de Berlin. */
export function montagHeute(jetzt = Date.now()) {
  const t = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(jetzt));
  const d = new Date(`${t}T12:00:00Z`); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return d.toISOString().slice(0, 10);
}

/** Ce qui se voit, sans état : la ligne, ses trois gestes, et sous « Ansehen » les pas à cocher. */
export function BesterPlanZeile({ sicht, auf = false, aus = new Set(), onAuf, onUm, onNehmen, onSoSenden = null }) {
  if (!sicht) return null;
  if (sicht.art === "bester") return (
    <div className="geld-banner no-print reihe bpvs" data-anker="plan.bester-plan" data-art="bester" role="status">
      <span className="fns bpvs-satz">✓ {tt(sicht.satz)}</span>
    </div>);
  const [kopf, ...rest] = sicht.satz.split(": ");
  const alleAus = sicht.schritte.length > 0 && sicht.schritte.every((s) => aus.has(s.nr));
  return (<>
    <style>{CSS}</style>
    <div className="geld-banner no-print reihe bpvs" data-anker="plan.bester-plan" data-art="besser" role="status">
      <span className="fns bpvs-satz"><b>💡 {tt(kopf)}:</b> {tt(rest.join(": "))}</span>
      <button type="button" className="linkbtn" aria-expanded={auf} data-geste="bester-plan-ansehen" onClick={onAuf}>{auf ? tt("Schließen") : tt("Ansehen")}</button>
      <button type="button" className="linkbtn" data-geste="bester-plan-uebernehmen" disabled={alleAus} onClick={onNehmen}>{tt("Übernehmen")}</button>
      {onSoSenden && <button type="button" className="linkbtn" data-geste="bester-plan-so-senden" onClick={onSoSenden}>{tt("So senden")}</button>}
    </div>
    {auf && <div className="bpvs-liste no-print" data-anker="plan.bester-plan-schritte">
      <ul>{sicht.schritte.map((s) => (
        <li key={s.nr}><label className={aus.has(s.nr) ? "bpvs-aus" : undefined}>
          <input type="checkbox" checked={!aus.has(s.nr)} onChange={() => onUm(s.nr)} />
          <span>{s.fahrzeugId ? <><b>{s.fahrzeug || tt("Fahrzeug")}: </b>{tt(s.text)}{s.person ? <> · {tt("Fahrer")}: {s.person}</> : null}</> : <>{s.person ? <b>{s.person}: </b> : null}{tt(s.text)}</>}
            {s.offen.length > 0 && <span className="bpvs-offen">{tt("Noch zu bestätigen")}: {s.offen.map((t) => tt(t)).join(" · ")}</span>}</span>
        </label></li>))}</ul>
      {sicht.fehlt.length > 0 && <><h4>{tt("Fehlt noch")}</h4>{sicht.fehlt.map((h, i) => <p key={i}>{tt(h.text)}</p>)}</>}
    </div>}
  </>);
}

/**
 * @param week        la semaine affichée (seule la semaine en cours a un meilleur plan : celle que le Zwilling calcule)
 * @param darf        le profil envoie le plan (schreiben.plan) ; sinon rien
 * @param onSoSenden  l'envoi de la ligne, tel quel ; null : personne n'attend son plan, le bouton se tait
 * @param rechnen, uebergeben   portes de banc (défaut : rechnen.js, chargé à la demande)
 */
export default function BesterPlanVorSenden({ week, darf, onSoSenden = null, toast = () => {}, rechnen = null, uebergeben = null, jetzt = null }) {
  const an = besterPlanVorSendenAn() && !!darf && !!week;
  const dieseWoche = useMemo(() => { try { return an && String(montagVon(week)) === montagHeute(jetzt == null ? Date.now() : jetzt); } catch { return false; } }, [an, week, jetzt]);
  const [erg, setErg] = useState(null), [auf, setAuf] = useState(false), [aus, setAus] = useState(() => new Set()), lauf = useRef(0);
  useEffect(() => {
    if (!dieseWoche) { setErg(null); return undefined; }
    const nr = ++lauf.current; let lebt = true;
    const los = async () => {
      try {
        const f = rechnen || (await import("./rechnen.js")).besterPlanRechnen, r = await f(jetzt == null ? {} : { jetzt });
        if (lebt && nr === lauf.current) { setErg(r || null); setAus(new Set()); }
      } catch (e) { console.warn("[bester-plan] nicht gerechnet", e); if (lebt && nr === lauf.current) setErg(null); }
    };
    const halt = imLeerlauf(los, 2500);
    return () => { lebt = false; if (typeof halt === "function") halt(); };
  }, [dieseWoche, week, rechnen, jetzt]);
  const sicht = useMemo(() => (erg && erg.V ? besterPlanSicht(erg.V, { name: namenAus(erg.stand), fahrzeug: fahrzeugeAus(erg.stand), titelVon: erg.titelVon || ((o) => o.titel) }) : null), [erg]);
  if (!dieseWoche || !sicht) return null;
  const nehmen = async () => {
    const geste = gesteAus(erg.V, sicht, { aus, ruf: `bester-plan-${Date.now()}`, stand: new Date().toISOString().slice(0, 16) });
    if (!geste) { console.warn("[bester-plan] kein Schritt für die App", sicht.schritte.map((s) => [s.schichtId, !!s.person, !!s.fahrzeug, s.fahrzeugId ? "fz" : "ma"])); setAuf(true); toast(tt("Diesen Plan kann die App nicht selbst eintragen. Die Schritte stehen unter „Ansehen“."), "err"); return; }
    try {
      const f = uebergeben || (await import("./rechnen.js")).besterPlanUebergeben;
      if (!(await f(geste))) toast(tt("Übernehmen ist hier gerade nicht möglich. Der Plan bleibt, wie er ist."), "err");
    } catch (e) { toast(e && e.message ? e.message : String(e), "err"); }
  };
  const um = (nr) => setAus((a) => { const n = new Set(a); if (n.has(nr)) n.delete(nr); else n.add(nr); return n; });
  // un geste de « noch zu klären » ouvre l'écran de l'app où il se fait ; l'app juge le droit (suche/ziel.js)
  const geste = async (view) => { try { (await import("../../suche/ziel.js")).zuSchirm(view, ""); } catch (e) { toast(e && e.message ? e.message : String(e), "err"); } };
  return (<div className="bpvs-ort no-print" data-anker="plan.bester-plan-ort"><style>{ORT_CSS}</style>
    <BesterPlanZeile sicht={sicht} auf={auf} aus={aus} onAuf={() => setAuf(!auf)} onUm={um} onNehmen={nehmen} onSoSenden={onSoSenden} onGeste={geste} /></div>);
}
