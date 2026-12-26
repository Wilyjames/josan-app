// ============================================================
//  24.12.2026 · ORDRE DU CHEF (NICHT-GELESEN-1224, part P) — LE MEILLEUR PLAN SE MONTRE TOUT SEUL, JUSTE AU-DESSUS DE « PLAN SENDEN ».
//  « … une option de telle sorte que ça lui soit proposé avant qu'il n'appuie sur plan senden. »
//   « +22,5 Std. · Besserer Plan möglich: 1 Person springt ein, 1 Fahrzeug wechselt. » · Übernehmen · Ansehen · So senden
//   · le calcul de « Der beste Plan » du Zwilling (rechnen.js) : le même nombre aux deux endroits ;
//   · « Ansehen » : les pas, ligne par ligne, ce qui manque encore, et un pas se décoche ;
//   · « Übernehmen » : la feuille existante de l'app (elle relit, demande Ja, garde « Rückgängig ») ; puis « Plan senden » comme d'habitude ;
//   · « So senden » : l'envoi d'hier, tel quel. La proposition ne bloque JAMAIS l'envoi : le bouton de la ligne reste là.
//   · 25.12 (planung:bester_plan_woche_1225) : une semaine À VENIR ouverte dans le Wochenplan a sa carte aussi, calculée pour elle ;
//   · rien de mieux : « Dein Plan ist der beste, der heute geht. » ; tout est couvert, pas lu, autre semaine : rien.
//  Le calcul part après l'affichage (imLeerlauf) et son code n'est chargé qu'alors. Clé éteinte : ce composant ne rend rien et ne lit rien.
// ============================================================
import { useEffect, useMemo, useRef, useState } from "react";
import VorschlagMarke from "../../gemeinsam/VorschlagMarke1226.jsx"; import { alsVorschlag } from "../../../lib/zwilling/alsVorschlag1226.js"; import { tt } from "../../../i18n.js";
import LinienIcon from "../../gemeinsam/LinienIcon.jsx";
import { imLeerlauf } from "../../../lib/imLeerlauf.js";
import { montagVon } from "../../zwillingRegler/verhalten/planZwilling.js";
import { besterPlanVorSendenAn, besterPlanWocheAn } from "./schalter.js";
import { besterPlanSicht, gesteAus, namenAus, fahrzeugeAus, ohneFunktionSicht, ohneNachweise, montagHeute, heuteBerlin } from "./sicht.js";
import { schichtenOhneFunktion } from "../../../lib/planung/wochenVorschlag.js";
import { folgenVorGesteAn } from "../../zwillingFolgen/schalter.js";
import { sendenSicht } from "../../zwillingFolgen/sicht.js"; import { useWerDaZeichen } from "../../../lib/verfuegbarkeit/zeichen1226.js";
import { planSendenImpakt } from "../../zwillingRegler/etape5/impakt.js";

// Habillage (MA-TELEFON, 24.12., « des écrans premium seulement », porté sur le modèle de sicht.js ; ordre COORD 16:53) : UNE carte de la maison,
// une ligne de haut tant qu'on n'ouvre pas : le chiffre fort, la phrase, UN bouton plein « Übernehmen », « Ansehen » discret. Ouverte : d'abord ce qui
// change (une ligne par personne et par jour, à cocher), puis une seule liste « Noch zu klären » avec ses gestes, puis les boutons. Aucune couleur en dur.
const CSS = `.bpvs{margin:0 0 12px;padding:10px 16px;border:1px solid var(--linie-weich);border-radius:14px;background:var(--flaeche);color:var(--tinte);box-shadow:var(--sh);min-width:0}
.bpvs[data-art=bester]{display:flex;align-items:center;gap:8px;box-shadow:none;font-size:var(--fs-sm)}
.bpvs[data-art=bester] svg{flex:none;color:var(--akzent-tx)}
.bpvs-kopf{display:flex;flex-wrap:wrap;align-items:center;gap:8px 20px}
.bpvs-satz{flex:1 1 18rem;min-width:0;display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 12px;overflow-wrap:anywhere}
.bpvs-zahl{flex:none;font-size:var(--fs-xl);font-weight:750;line-height:1.2;font-variant-numeric:tabular-nums;color:var(--tinte)}
.bpvs-was{flex:1 1 14rem;min-width:0;font-size:var(--fs-md);line-height:1.4;color:var(--tx-body)}
.bpvs-tun{display:flex;flex-wrap:wrap;gap:8px}
.bpvs-tun button{min-height:36px;margin:0;justify-content:center;white-space:nowrap}
.bpvs-liste{margin-top:10px;border-top:1px solid var(--linie-weich);min-width:0}
.bpvs-ohne{margin:0;padding:8px 0 0;font-size:var(--fs-sm);line-height:1.4;color:var(--tx-body);overflow-wrap:anywhere}
.bpvs-senden{margin:8px 0 0;padding:8px 0 0;border-top:1px solid var(--linie-weich);font-size:var(--fs-sm);line-height:1.4;color:var(--tx-body);overflow-wrap:anywhere}
.bpvs-senden b{font-weight:650;color:var(--tinte)}
.bpvs[data-art="senden"] .bpvs-senden,.bpvs[data-art="bester"] .bpvs-senden,.bpvs[data-art="ohne"] .bpvs-senden{flex:1 1 100%}
.bpvs[data-art="senden"] .bpvs-senden{margin:0;padding:0;border:0}
.bpvs[data-art=bester]{flex-wrap:wrap}
.bpvs[data-art="ohne"]{display:block}.bpvs[data-art="ohne"] .bpvs-ohne{padding:0}
.bpvs .bpvs-ohne-liste{margin:6px 0 0;padding:0;list-style:none;font-size:var(--fs-sm);line-height:1.6;color:var(--tx-muted);max-height:none;overflow:visible}
.bpvs .bpvs-ohne-liste li{border:0;padding:0;margin:0}
.bpvs-hinweis{margin:0;padding:10px 0 0;font-size:var(--fs-sm);line-height:1.4;color:var(--tx-muted)}
.bpvs-liste ul{margin:0;padding:0;list-style:none;max-height:26rem;overflow-y:auto}
.bpvs-liste li{min-width:0}
.bpvs-liste li+li{border-top:1px solid var(--linie-weich)}
.bpvs-liste label{display:flex;gap:12px;align-items:center;min-height:44px;margin:0;padding:8px 0;font-size:var(--fs-md);font-weight:400;line-height:1.4;color:var(--tinte);overflow-wrap:anywhere;cursor:pointer}
.bpvs-liste label>input[type=checkbox]{flex:none;width:20px;height:20px;min-width:0;min-height:0;margin:0;accent-color:var(--akzent)}
.bpvs-zeile{display:flex;flex-wrap:wrap;gap:0 8px;min-width:0}
.bpvs-zeile>span{min-width:0}
.bpvs-wann{color:var(--tx-muted);font-variant-numeric:tabular-nums;white-space:nowrap}
.bpvs-wer{font-weight:650}
.bpvs-liste .bpvs-aus .bpvs-zeile{opacity:.55;text-decoration:line-through}
.bpvs-liste h4{margin:0;padding:12px 0 2px;border-top:1px solid var(--linie-weich);font-size:var(--fs-sm);font-weight:700;color:var(--tinte)}
.bpvs-klaeren{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px 16px;padding:6px 0;min-width:0}
.bpvs-klaeren p{flex:1 1 16rem;margin:0;font-size:var(--fs-sm);line-height:1.4;color:var(--tx-body);overflow-wrap:anywhere}
.bpvs-klaeren button{flex:none;min-height:36px;margin:0;white-space:nowrap}
.bpvs-liste .bpvs-tun{margin-top:12px;padding-bottom:4px}
@media (max-width:620px){.bpvs{padding:12px 14px}.bpvs-satz{flex-basis:100%}.bpvs-was{flex-basis:100%}.bpvs-tun{flex:1 1 100%;flex-wrap:nowrap}.bpvs-tun button{flex:1 1 0;min-width:0;min-height:44px;padding-inline:8px}.bpvs-klaeren button{min-height:44px}.bpvs-liste ul{max-height:none;overflow:visible}.bpvs-zeile{flex-direction:column;gap:0}}`;

/** LA PLACE (FONCTIONS-1). Au téléphone le Wochenplan range ses dépliants sous la grille (styles/wochenplan.js ⑥, order:1) : la carte les suit,
 *  juste devant « Plan senden », hors de son dépliant. Au bureau cette page n'est pas une colonne flex : la règle n'y fait rien. */
/** T2 : la carte porte les suites de l'envoi ; l'aperçu d'hier (« Was das Senden bewirkt », sous la ligne) ne les redit pas. Sans carte, il reste. */
const EINE_BOX = `[data-anker="zwilling.impakt"][data-geste="plan_senden"]{display:none}`;
const ORT_CSS = `[data-anker="plan"]:has(>.wm)>.bpvs-ort:has(+.dispo-falte){order:1;margin-top:var(--sp-3,12px);min-width:0}`;


/** Ce qui se voit, sans état : la carte, ses gestes, et sous « Ansehen » les lignes à cocher puis ce qui reste à régler. */
export function BesterPlanZeile({ sicht, auf = false, aus = new Set(), onAuf, onUm, onNehmen, onSoSenden = null, onGeste = null, ohne = null, senden = null, ungeprueft = "" }) {
  // T2 (ZWILLING-SMART-2, clé zwilling:folgen_vor_geste_1224) : ce que « Plan senden » déclenche, dans CETTE carte, jamais une deuxième boîte
  const sendenZeile = senden ? <p className="bpvs-senden" data-anker="zwilling.folgen" data-geste="plan_senden"><b>{tt("Beim Senden")}:</b> {tt(senden.kopf)}{senden.offen ? <> {tt(senden.offen)}</> : null}{ungeprueft ? <> {tt(ungeprueft)}</> : null}</p>
    : ungeprueft && sicht ? <p className="bpvs-senden" data-anker="plan.bester-plan-ungeprueft">{tt(ungeprueft)}</p> : null;
  // 24.12 : des Schichten sans personne et sans fonction : le moteur ne les compte pas, la carte ne se dit donc jamais « der beste » à côté d'elles
  const ohneListe = ohne ? <ul className="bpvs-ohne-liste" data-anker="plan.bester-plan-ohne-funktion">{ohne.zeilen.map((z, i) => <li key={i}>{z}</li>)}</ul> : null;
  if (ohne && (!sicht || sicht.art === "bester")) return (<>
    <style>{CSS}</style>
    <div className="bpvs no-print" data-anker="plan.bester-plan" data-art="ohne" role="status">
      <p className="bpvs-ohne"><b>{tt("Funktion fehlt")}.</b> {tt(ohne.satz)}</p>{ohneListe}{sendenZeile}
    </div>
  </>);
  if (!sicht) return !senden ? null : (<>
    <style>{CSS}</style>
    <div className="bpvs no-print" data-anker="plan.bester-plan" data-art="senden" role="status">{sendenZeile}</div>
  </>);
  if (sicht.art === "bester") return (<>
    <style>{CSS}</style>
    <div className="bpvs no-print" data-anker="plan.bester-plan" data-art="bester" role="status">
      <LinienIcon name="check" size={18} /><span>{tt(sicht.satz)}</span>{sendenZeile}
    </div>
  </>);
  const zeilen = sicht.zeilen || [], alleAus = zeilen.length > 0 && zeilen.every((z) => aus.has(z.id));
  const tun = <div className="bpvs-tun">
    <button type="button" className="btn-prim" data-geste="bester-plan-uebernehmen" disabled={alleAus} title={alleAus ? tt("Alle Änderungen sind abgewählt.") : undefined} onClick={onNehmen}>{tt("Übernehmen")}</button>
    <button type="button" className="btn-ghost" aria-expanded={auf} data-geste="bester-plan-ansehen" onClick={onAuf}>{auf ? tt("Schließen") : tt("Ansehen")}</button>
    {onSoSenden && <button type="button" className="btn-ghost" data-geste="bester-plan-so-senden" onClick={onSoSenden}>{tt("So senden")}</button>}
  </div>;
  return (<>
    <style>{CSS}</style>
    <section className="bpvs no-print" data-anker="plan.bester-plan" data-art="besser" data-vorschlag="" aria-label={tt("Besserer Plan möglich")}>
      <VorschlagMarke />
      <div className="bpvs-kopf">
        <div className="bpvs-satz" role="status">
          <span className="bpvs-zahl">{sicht.zahl} {tt("mehr möglich")}</span>
          <span className="bpvs-was">{tt("Besserer Plan möglich")}{sicht.titel ? <>: {tt(alsVorschlag(sicht.titel))}</> : null}</span>
        </div>
        {auf ? null : tun}
      </div>
      {ohne ? <p className="bpvs-ohne" data-anker="plan.bester-plan-nicht-gerechnet">{ohne.zahl === 1 ? tt("Nicht mitgerechnet: 1 Schicht ohne Person und ohne Funktion.") : `${tt("Nicht mitgerechnet")}: ${ohne.zahl} ${tt("Schichten ohne Person und ohne Funktion.")}`}</p> : null}
      {sendenZeile}
      {auf && <div className="bpvs-liste" data-anker="plan.bester-plan-schritte">
        {sicht.hinweis ? <p className="bpvs-hinweis">{tt(sicht.hinweis)}</p> : null}
        <ul>{zeilen.map((z) => (
          <li key={z.id}><label className={aus.has(z.id) ? "bpvs-aus" : undefined}>
            <input type="checkbox" checked={!aus.has(z.id)} onChange={() => onUm(z.id)} />
            <span className="bpvs-zeile">
              <span className="bpvs-wann">{[z.tag, z.zeit].filter(Boolean).join(" · ")}</span>
              <span>{z.ort}</span>
              <span><span className="bpvs-wer">{z.wer}</span> {z.tut.map((x) => tt(alsVorschlag(x))).join(" · ")}</span>
            </span>
          </label></li>))}</ul>
        {(sicht.klaeren || []).length > 0 && <><h4>{tt("Noch zu klären")}</h4>{sicht.klaeren.map((k, i) => (
          <div className="bpvs-klaeren" key={i}><p>{tt(k.text)}</p>
            {k.geste && onGeste ? <button type="button" className="btn-ghost" data-geste="bester-plan-klaeren" onClick={() => onGeste(k.geste.view)}>{tt(k.geste.label)}</button> : null}</div>))}</>}
        {ohne ? <><h4>{tt("Funktion fehlt")}</h4><p className="bpvs-ohne">{tt(ohne.satz)}</p>{ohneListe}</> : null}
        {senden && senden.wer.length > 0 ? <><h4>{tt("Was das Senden auslöst")}</h4>{senden.wer.map((t, i) => <p className="bpvs-ohne" key={i}>{tt(t)}</p>)}</> : null}
        {tun}
      </div>}
    </section>
  </>);
}

/**
 * @param week        la semaine affichée (la semaine en cours ; avec planung:bester_plan_woche_1225 aussi chaque semaine à venir)
 * @param darf        le profil envoie le plan (schreiben.plan) ; sinon rien
 * @param lage        T2 : la Lage de la ligne « Plan senden » (qui reçoit quoi). Quand la carte dit les suites de l'envoi, l'aperçu d'hier de la ligne se cache (EINE_BOX) : une seule boîte
 * @param onSoSenden  l'envoi de la ligne, tel quel ; null : personne n'attend son plan, le bouton se tait
 * @param rechnen, uebergeben   portes de banc (défaut : rechnen.js, chargé à la demande)
 */
export default function BesterPlanVorSenden({ week, darf, lage = null, onSoSenden = null, toast = () => {}, rechnen = null, uebergeben = null, jetzt = null }) {
  const an = besterPlanVorSendenAn() && !!darf && !!week;
  const [beimStart] = useState(() => Date.now()), nun = jetzt == null ? beimStart : jetzt;   // l'heure se lit une fois, au montage : le rendu reste pur
  const wochenMontag = useMemo(() => { try { const m = an ? String(montagVon(week)) : "", h = montagHeute(nun); return m && (m === h || (m > h && besterPlanWocheAn())) ? m : ""; } catch { return ""; } }, [an, week, nun]);
  const dieseWoche = !!wochenMontag, kommend = dieseWoche && wochenMontag !== montagHeute(nun);
  const wd = useWerDaZeichen();   // « Wer ist da? » : eine Antwort ändert sich, der Vorschlag von vorher verschwindet und wird neu gerechnet
  const [ergRoh, setErg] = useState(null), erg = ergRoh && ergRoh.fuer === wochenMontag && ergRoh.wd === wd ? ergRoh : null, [auf, setAuf] = useState(false), [aus, setAus] = useState(() => new Set()), lauf = useRef(0);
  useEffect(() => {
    if (!dieseWoche) return undefined;   // une autre semaine : rien ne se montre (plus bas), rien n'est à effacer
    const nr = ++lauf.current; let lebt = true;
    const los = async () => {
      try {
        const f = rechnen || (await import("./rechnen.js")).besterPlanRechnen, r = await f({ ...(jetzt == null ? {} : { jetzt }), ...(kommend ? { montag: wochenMontag } : {}) });
        if (lebt && nr === lauf.current) { setErg(r ? { ...r, fuer: wochenMontag, wd } : null); setAus(new Set()); }
      } catch (e) { console.warn("[bester-plan] nicht gerechnet", e); if (lebt && nr === lauf.current) setErg(null); }
    };
    const halt = imLeerlauf(los, 2500);
    return () => { lebt = false; if (typeof halt === "function") halt(); };
  }, [dieseWoche, kommend, wochenMontag, week, rechnen, jetzt, wd]);
  const sicht = useMemo(() => (erg && erg.V ? besterPlanSicht(erg.V, { name: namenAus(erg.stand), fahrzeug: fahrzeugeAus(erg.stand), titelVon: erg.titelVon || ((o) => o.titel), wochenTag: (week && week.tag) || "", kommend }) : null), [erg, week, kommend]);
  const ohne = useMemo(() => { try { return dieseWoche ? ohneFunktionSicht(schichtenOhneFunktion(week), { heute: heuteBerlin(nun), kommend }) : null; } catch { return null; } }, [dieseWoche, kommend, week, nun]);
  const senden = useMemo(() => { try { return dieseWoche && erg && lage && folgenVorGesteAn() ? sendenSicht(erg.V, planSendenImpakt({ lage })) : null; } catch { return null; } }, [dieseWoche, erg, lage]);
  if (!dieseWoche || (!sicht && !(ohne && erg) && !senden)) return null;   // la phrase « Funktion fehlt » vient avec le résultat du calcul, pas avant : la carte n'apparaît qu'une fois
  // la phrase « Funktion fehlt » vient avec le résultat du calcul, pas avant : la carte n'apparaît qu'une fois
  const nehmen = async () => {
    const geste = gesteAus(erg.V, sicht, { aus, ruf: `bester-plan-${Date.now()}` });
    if (!geste) { console.warn("[bester-plan] kein Schritt für die App", sicht.schritte.map((s) => [s.schichtId, !!s.person, !!s.fahrzeug, s.fahrzeugId ? "fz" : "ma"])); setAuf(true); toast(tt("Diesen Plan kann die App nicht selbst eintragen. Die Schritte stehen unter „Ansehen“."), "err"); return; }
    try {
      const f = uebergeben || (await import("./rechnen.js")).besterPlanUebergeben;
      if (!(await f(geste))) toast(tt("Übernehmen ist hier gerade nicht möglich. Der Plan bleibt, wie er ist."), "err");
    } catch (e) { toast(e && e.message ? e.message : String(e), "err"); }
  };
  const um = (nr) => setAus((a) => { const n = new Set(a); if (n.has(nr)) n.delete(nr); else n.add(nr); return n; });
  // un geste de « noch zu klären » ouvre l'écran de l'app où il se fait ; l'app juge le droit (suche/ziel.js)
  const geste = async (view) => { try { (await import("../../suche/ziel.js")).zuSchirm(view, ""); } catch (e) { toast(e && e.message ? e.message : String(e), "err"); } };
  return (<div className="bpvs-ort no-print" data-anker="plan.bester-plan-ort"><style>{ORT_CSS}</style>{senden ? <style>{EINE_BOX}</style> : null}
    <BesterPlanZeile sicht={sicht} ohne={ohne} auf={auf} aus={aus} onAuf={() => setAuf(!auf)} onUm={um} onNehmen={nehmen} onSoSenden={onSoSenden} onGeste={geste} senden={senden} ungeprueft={erg ? ohneNachweise(erg.V) : ""} /></div>);
}
