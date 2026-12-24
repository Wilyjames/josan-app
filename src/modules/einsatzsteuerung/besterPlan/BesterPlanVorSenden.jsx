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
import LinienIcon from "../../gemeinsam/LinienIcon.jsx";
import { imLeerlauf } from "../../../lib/imLeerlauf.js";
import { montagVon } from "../../zwillingRegler/verhalten/planZwilling.js";
import { besterPlanVorSendenAn } from "./schalter.js";
import { besterPlanSicht, gesteAus, namenAus, fahrzeugeAus } from "./sicht.js";

// Habillage (MA-TELEFON, 24.12., « des écrans premium seulement ») : une carte de la maison, le chiffre d'abord ; ouverte, on lit avant d'accepter.
const CSS = `.bpvs{margin:0 0 12px;padding:14px 16px;border:1px solid var(--linie-weich);border-radius:14px;background:var(--flaeche);color:var(--tinte);box-shadow:var(--sh);min-width:0}
.bpvs[data-art=bester]{display:flex;align-items:center;gap:8px;padding:10px 16px;box-shadow:none;font-size:var(--fs-sm)}
.bpvs[data-art=bester] svg{flex:none;color:var(--akzent-tx)}
.bpvs-kopf{display:flex;flex-wrap:wrap;align-items:center;gap:12px 20px}
.bpvs-satz{display:flex;flex:1 1 20rem;align-items:center;gap:4px 16px;min-width:0}
.bpvs-zahl{flex:none;font-size:var(--fs-xl,1.375rem);font-weight:700;line-height:1.2;white-space:nowrap}
.bpvs-text{min-width:0;font-size:var(--fs-sm);line-height:1.4;overflow-wrap:anywhere}
.bpvs-text b{display:block;font-weight:700}
.bpvs-text span{color:var(--tx-muted)}
.bpvs-tun{display:flex;flex-wrap:wrap;gap:8px}
.bpvs-tun button{min-height:44px;margin:0;justify-content:center;white-space:nowrap}
.bpvs-liste{margin-top:12px;border-top:1px solid var(--linie-weich);min-width:0}
.bpvs-liste ul{margin:0;padding:0;list-style:none;max-height:26rem;overflow-y:auto}
.bpvs-liste li{min-width:0}
.bpvs-liste li+li{border-top:1px solid var(--linie-weich)}
.bpvs-liste label{display:flex;gap:12px;align-items:flex-start;min-height:44px;margin:0;padding:10px 0;font-size:var(--fs-sm);font-weight:400;line-height:1.4;color:var(--tinte);overflow-wrap:anywhere;cursor:pointer}
.bpvs-liste label>input[type=checkbox]{flex:none;width:20px;height:20px;min-width:0;min-height:0;align-self:flex-start;margin:1px 0 0;accent-color:var(--akzent)}
.bpvs-liste label>span{min-width:0}
.bpvs-liste b{font-weight:650}
.bpvs-liste small{display:block;font-size:var(--fs-sm);color:var(--tx-muted)}
.bpvs-liste .bpvs-aus>span{opacity:.6;text-decoration:line-through}
.bpvs-liste h4{margin:0;padding:12px 0 4px;border-top:1px solid var(--linie-weich);font-size:var(--fs-sm);font-weight:700;color:var(--tinte)}
.bpvs-liste .bpvs-klar{display:flex;gap:12px;align-items:center;justify-content:space-between;min-height:44px;padding:4px 0;font-size:var(--fs-sm);line-height:1.4}
.bpvs-klar>span{min-width:0;overflow-wrap:anywhere}
.bpvs-klar>button{flex:none;min-height:44px;margin:0}
.bpvs-liste>.bpvs-tun{margin-top:12px}
@media (max-width:620px){.bpvs{padding:14px}.bpvs-kopf{display:block}.bpvs-satz{display:block}.bpvs-text{margin-top:2px}.bpvs-tun{margin-top:14px}.bpvs-tun button{flex:1 1 8rem;padding-inline:8px}.bpvs-liste .bpvs-klar{flex-wrap:wrap;gap:6px 12px;min-height:0;padding:6px 0}.bpvs-klar>span{flex:1 1 11rem}}`;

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
export function BesterPlanZeile({ sicht, auf = false, aus = new Set(), onAuf, onUm, onNehmen, onSoSenden = null, onGeste = null }) {
  if (!sicht) return null;
  if (sicht.art === "bester") return (<>
    <style>{CSS}</style>
    <div className="bpvs no-print" data-anker="plan.bester-plan" data-art="bester" role="status"><LinienIcon name="check" size={18} /><span>{tt(sicht.satz)}</span></div>
  </>);
  const alleAus = sicht.zeilen.length > 0 && sicht.zeilen.every((z) => aus.has(z.id));
  const tun = <div className="bpvs-tun">
    <button type="button" className="btn-prim" data-geste="bester-plan-uebernehmen" disabled={alleAus} onClick={onNehmen}>{tt("Übernehmen")}</button>
    <button type="button" className="btn-ghost" aria-expanded={auf} data-geste="bester-plan-ansehen" onClick={onAuf}>{auf ? tt("Schließen") : tt("Ansehen")}</button>
    {onSoSenden && <button type="button" className="btn-ghost" data-geste="bester-plan-so-senden" onClick={onSoSenden}>{tt("So senden")}</button>}
  </div>;
  return (<>
    <style>{CSS}</style>
    <section className="bpvs no-print" data-anker="plan.bester-plan" data-art="besser" aria-label={tt("Besserer Plan möglich")}>
      <div className="bpvs-kopf">
        <div className="bpvs-satz" role="status"><strong className="bpvs-zahl">{sicht.zahl} {tt("besetzt")}</strong><div className="bpvs-text"><b>{tt("Besserer Plan möglich")}</b>{sicht.titel ? <span>{tt(sicht.titel)}</span> : null}</div></div>
        {auf ? null : tun}
      </div>
      {auf && <div className="bpvs-liste" data-anker="plan.bester-plan-schritte">
        <ul>{sicht.zeilen.map((z) => (
          <li key={z.id}><label className={aus.has(z.id) ? "bpvs-aus" : undefined}>
            <input type="checkbox" checked={!aus.has(z.id)} onChange={() => onUm(z.id)} />
            <span><b>{z.wer}</b> {z.tut.map((t) => tt(t)).join(", ")}<small>{[z.tag, z.zeit, z.ort].filter(Boolean).join(" · ")}</small></span>
          </label></li>))}</ul>
        {sicht.klaeren.length > 0 && <><h4>{tt("Noch zu klären")}</h4>{sicht.klaeren.map((k, i) => <div key={i} className="bpvs-klar"><span>{tt(k.text)}</span>
          {k.geste && onGeste ? <button type="button" className="btn-ghost sm" onClick={() => onGeste(k.geste.view)}>{tt(k.geste.label)}</button> : null}</div>)}</>}
        {tun}
      </div>}
    </section>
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
