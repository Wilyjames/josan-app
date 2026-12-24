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

// Habillage (MA-TELEFON, 24.12., « des écrans premium seulement ») : une carte de la maison ; on lit d'abord ce qui change, puis on accepte ; un seul bouton plein.
const CSS = `.bpvs{margin:0 0 12px;padding:14px 16px;border:1px solid var(--linie-weich);border-radius:14px;background:var(--flaeche);color:var(--tinte);box-shadow:var(--sh);min-width:0}
.bpvs[data-art=bester]{display:flex;align-items:center;gap:8px;padding:10px 16px;box-shadow:none;font-size:var(--fs-sm)}
.bpvs[data-art=bester] svg{flex:none;color:var(--akzent-tx)}
.bpvs-kopf{display:flex;flex-wrap:wrap;align-items:center;gap:12px 20px}
.bpvs-satz{flex:1 1 18rem;min-width:0;overflow-wrap:anywhere}
.bpvs-art{display:block;font-size:var(--fs-xs);font-weight:700;color:var(--akzent-tx)}
.bpvs-zahl{display:block;margin-top:2px;font-size:var(--fs-lg);font-weight:700;line-height:1.25}
.bpvs-was{display:block;margin-top:2px;font-size:var(--fs-sm);line-height:1.4;color:var(--tx-muted)}
.bpvs-tun{display:flex;flex-wrap:wrap;gap:8px}
.bpvs-tun button{min-height:40px;margin:0;justify-content:center;white-space:nowrap}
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
.bpvs-liste .bpvs-offen{color:var(--akzent-tx)}
.bpvs-liste h4{margin:0;padding:12px 0 4px;border-top:1px solid var(--linie-weich);font-size:var(--fs-sm);font-weight:700;color:var(--tinte)}
.bpvs-liste .bpvs-tun{margin-top:14px}
.bpvs-liste p{margin:0;padding:2px 0;font-size:var(--fs-sm);line-height:1.4;color:var(--tx-muted);overflow-wrap:anywhere}
@media (max-width:620px){.bpvs{padding:14px}.bpvs-kopf{display:contents}.bpvs-satz{display:block}.bpvs-tun{margin-top:14px}.bpvs-tun button{flex:1 1 7rem;min-height:44px;padding-inline:8px}.bpvs-tun .btn-prim{flex-basis:100%}.bpvs-liste ul{max-height:none;overflow:visible}.bpvs-liste .bpvs-tun{position:sticky;bottom:calc(-1 * var(--sp-4));margin:12px -14px -14px;padding:10px 14px 14px;border-top:1px solid var(--linie-weich);border-radius:0 0 14px 14px;background:var(--flaeche)}}`;
/** « 200 HELFER auf „Ort“, Fr 25.12.2026, 07:00–15:00 Uhr » : die Arbeit in der ersten Zeile, Tag und Uhrzeit in der zweiten. */
const geteilt = (t) => { const m = /^(.*?“),\s*(.+)$/.exec(t); return m ? [m[1], m[2]] : [t, ""]; };

/** Le lundi (JJJJ-MM-TT) du jour de Berlin. */
export function montagHeute(jetzt = Date.now()) {
  const t = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(jetzt));
  const d = new Date(`${t}T12:00:00Z`); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return d.toISOString().slice(0, 10);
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
  if (sicht.art === "bester") return (<>
    <style>{CSS}</style>
    <div className="bpvs no-print" data-anker="plan.bester-plan" data-art="bester" role="status">
      <LinienIcon name="check" size={18} /><span>{tt(sicht.satz)}</span>
    </div>
  </>);
  const nehmen = async () => {
    const geste = gesteAus(erg.V, sicht, { aus, ruf: `bester-plan-${Date.now()}`, stand: new Date().toISOString().slice(0, 16) });
    if (!geste) { setAuf(true); toast(tt("Diesen Plan kann die App nicht selbst eintragen. Die Schritte stehen unter „Ansehen“."), "err"); return; }
    try {
      const f = uebergeben || (await import("./rechnen.js")).besterPlanUebergeben;
      if (!(await f(geste))) toast(tt("Übernehmen ist hier gerade nicht möglich. Der Plan bleibt, wie er ist."), "err");
    } catch (e) { toast(e && e.message ? e.message : String(e), "err"); }
  };
  const um = (nr) => setAus((a) => { const n = new Set(a); if (n.has(nr)) n.delete(nr); else n.add(nr); return n; });
  const alleAus = sicht.schritte.length > 0 && sicht.schritte.every((s) => aus.has(s.nr));
  const tun = <div className="bpvs-tun">
    <button type="button" className="btn-prim" data-geste="bester-plan-uebernehmen" disabled={alleAus} onClick={nehmen}>{tt("Übernehmen")}</button>
    <button type="button" className="btn-ghost" aria-expanded={auf} data-geste="bester-plan-ansehen" onClick={() => setAuf(!auf)}>{auf ? tt("Schließen") : tt("Ansehen")}</button>
    {onSoSenden && <button type="button" className="btn-ghost" data-geste="bester-plan-so-senden" onClick={onSoSenden}>{tt("So senden")}</button>}
  </div>;
  return (<>
    <style>{CSS}</style>
    <section className="bpvs no-print" data-anker="plan.bester-plan" data-art="besser" aria-label={tt("Besserer Plan möglich")}>
      <div className="bpvs-kopf">
        <div className="bpvs-satz" role="status">
          <span className="bpvs-art">{tt("Besserer Plan möglich")}</span>
          <span className="bpvs-zahl">{sicht.gerettet} {tt("mehr besetzt")}</span>
          {sicht.titel ? <span className="bpvs-was">{tt(sicht.titel)}</span> : null}
        </div>
        {auf ? null : tun}
      </div>
      {auf && <div className="bpvs-liste" data-anker="plan.bester-plan-schritte">
        <ul>{sicht.schritte.map((s) => { const [was, wann] = geteilt(tt(s.text)); return (
          <li key={s.nr}><label className={aus.has(s.nr) ? "bpvs-aus" : undefined}>
            <input type="checkbox" checked={!aus.has(s.nr)} onChange={() => um(s.nr)} />
            <span>{s.fahrzeugId ? <b>{s.fahrzeug || tt("Fahrzeug")}: </b> : s.person ? <b>{s.person}: </b> : null}{was}
              {wann || (s.fahrzeugId && s.person) ? <small>{[wann, s.fahrzeugId && s.person ? `${tt("Fahrer")}: ${s.person}` : ""].filter(Boolean).join(" · ")}</small> : null}
              {s.offen.length > 0 && <small className="bpvs-offen">{tt("Noch zu bestätigen")}: {s.offen.map((t) => tt(t)).join(" · ")}</small>}</span>
          </label></li>); })}</ul>
        {sicht.fehlt.length > 0 && <><h4>{tt("Fehlt noch")}</h4>{sicht.fehlt.map((h, i) => <p key={i}>{tt(h.text)}</p>)}</>}
        {tun}
      </div>}
    </section>
  </>);
}
