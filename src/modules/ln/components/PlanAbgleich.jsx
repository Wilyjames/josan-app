// ============================================================
//  24.12.2026 (ordre du Chef) — CE QUE LE WOCHENPLAN SAIT ET QUE LE LN N'A PAS, avec un geste par ligne et son retour.
//  Le même bloc sur la carte des LN préparés et dans le LN. La règle vit dans lib/dokument/planAbgleich1224.js ; ici, rien ne s'écrit sans un clic.
//  Rien à dire (plan non lu, aucun écart) : rien n'est rendu.
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { dokumentAblage } from "../../../lib/dokument/ablage.js";
import { planGeste, planGeaendert, planGesteMoeglich } from "../../../lib/dokument/planAbgleich1224.js";
import { usePlanAbgleich } from "../usePlanAbgleich.js";
import { istBueroLn } from "../../../lib/dokument/lnBueroKopf1212.js";
import { darfSchreiben, schreibRechteAktuell } from "../../../lib/roles.js";
import { verlaufAkteur } from "../../../lib/verlauf.js";

const LEISE = { color: "var(--tx-muted)", fontSize: "var(--fs-sm)" };
const ZEILE = { display: "flex", flexWrap: "wrap", alignItems: "baseline", gap: "var(--sp-2)", fontSize: "var(--fs-sm)" };

/** Ce manque est-il l'une des heures que le Wochenplan donne ? (il cède alors sa place à la proposition) */
const vomPlan = (o, zeiten) => /^zeit_/.test(String((o && o.feld) || "")) && zeiten.some((x) => String(o.label).startsWith(`Arbeitszeit — ${x.name}, ${x.tag}`));

/** `fehlt(noch)` : l'hôte peint les manques ; `noch(o)` faux = le plan sait fermer celui-ci. */
export default function PlanAbgleich({ dok, data, bueroProjekte = null, drole = "", toast = null, onZumPlan = null, onFertig = null, nurZeit = false, fehlt = null, fehltZuletzt = false }) {
  const stand = usePlanAbgleich(dok, data, bueroProjekte), [laeuft, setLaeuft] = useState("");
  const a = stand && stand.a, offen = fehlt ? fehlt((o) => !(a && vomPlan(o, a.zeiten))) : null;
  if (!a || !planGesteMoeglich(dok)) return offen;
  const darf = darfSchreiben("dateien", drole, schreibRechteAktuell()), grund = darf ? "" : tt("Kein Schreibrecht für Dokumente (dateien).");
  const veraltet = stand.dok !== dok;   // la fiche vient de changer : les gestes attendent le nouveau calcul
  const tun = async (art, x, gut) => {
    if (laeuft || veraltet || !darf) return;
    setLaeuft(x.key);
    try {
      const r = await planGeste(dokumentAblage, dok.id, art, x, { von: (verlaufAkteur() && verlaufAkteur().name) || drole || "LN-Management", entwurf: stand.entwurf });
      if (toast) toast(r && r.refus ? tt(r.refus.text || "Nicht gespeichert.") : tt(gut), r && r.refus ? "err" : undefined);
      if (onFertig && !(r && r.refus)) onFertig();
    } catch (e) { if (toast) toast(tt("Nicht gespeichert") + ": " + String((e && e.message) || e), "err"); }
    finally { setLaeuft(""); }
  };
  const knopf = (art, x, text, gut, name) => <button type="button" className="btn-ghost" data-anker={name} disabled={!darf || !!laeuft || veraltet} title={grund || undefined} aria-label={`${tt(text)}: ${x.name}, ${x.tag}`}
    onClick={() => tun(art, x, gut)}>{laeuft === x.key ? tt("Wird gespeichert …") : tt(text)}</button>;
  const wer = (x) => <b>{x.name}, {x.tag}</b>, geaendert = !nurZeit && planGeaendert(a), buero = istBueroLn(dok);
  return (<>
    {!fehltZuletzt && offen}
    {a.zeiten.map((x) => <div key={x.key} style={ZEILE} data-anker="ln-plan-zeit"><span className="kf-chip orange">{tt("Fehlt")}: {tt("Arbeitszeit")}</span>{wer(x)}
      <span>{tt("Uhrzeit aus dem Wochenplan")}: <b style={{ whiteSpace: "nowrap" }}>{x.plan}</b></span>{knopf("zeit", x, "Übernehmen", "Uhrzeit aus dem Wochenplan übernommen", "ln-plan-zeit-nehmen")}</div>)}
    {geaendert && <div data-anker="ln-plan-geaendert" style={{ display: "flex", flexDirection: "column", gap: "var(--sp-1)" }}>
      <div style={ZEILE}><span className="kf-chip blau">{tt("Plan seither geändert")}</span><span style={LEISE}>{tt("Leistungsnachweis")}: {a.zeilen} · {tt("Wochenplan")}: {a.planZeilen} {tt("Zeilen")}. {tt("Nichts ändert sich von allein.")}</span></div>
      {a.anders.map((x) => <div key={x.key} style={ZEILE} data-anker="ln-plan-anders">{wer(x)}<span>{tt("hier")} {x.jetzt} · {tt("im Wochenplan")} <b>{x.plan}</b></span>{knopf("zeit", x, "Übernehmen", "Uhrzeit aus dem Wochenplan übernommen", "ln-plan-zeit-nehmen")}</div>)}
      {a.schicht.map((x) => <div key={x.key} style={ZEILE} data-anker="ln-plan-schicht">{wer(x)}<span>{x.jetzt} · {tt("im Wochenplan jetzt in einer anderen Schicht")}</span>{knopf("schicht", x, "Übernehmen", "Schicht aus dem Wochenplan übernommen", "ln-plan-schicht-nehmen")}</div>)}
      {a.neu.map((x) => <div key={x.key} style={ZEILE} data-anker="ln-plan-neu">{wer(x)}<span>{tt("neu im Wochenplan")}: <b>{x.plan || tt("ohne Uhrzeit")}</b></span>{buero && knopf("zeile", x, "Zeile aufnehmen", "Zeile aus dem Wochenplan aufgenommen", "ln-plan-zeile-nehmen")}</div>)}
      {a.weg.map((x) => <div key={x.key} style={ZEILE} data-anker="ln-plan-weg">{wer(x)}<span style={LEISE}>{x.jetzt && x.jetzt + " · "}{tt("steht nicht mehr im Wochenplan, bleibt hier")}</span></div>)}
    </div>}
    {a.planOhne.map((x) => <div key={x.key} style={ZEILE} data-anker="ln-plan-ohne">{wer(x)}<span style={LEISE}>{x.jetzt} · {tt("Im Wochenplan fehlt diese Uhrzeit noch")}</span>
      {onZumPlan && <button type="button" className="linkbtn" onClick={onZumPlan}>{tt("→ Wochenplan")}</button>}</div>)}
    {a.genommen.map((x) => <div key={x.key} style={ZEILE} data-anker="ln-plan-genommen">{wer(x)}<span style={LEISE}>{x.jetzt && x.jetzt + " · "}{tt(x.art === "zeile" ? "Zeile aus dem Wochenplan aufgenommen" : x.art === "schicht" ? "Schicht aus dem Wochenplan übernommen" : "Uhrzeit aus dem Wochenplan übernommen")}</span>
      {knopf("zurueck", x, "Rückgängig", "Zurückgenommen", "ln-plan-zurueck")}</div>)}
    {fehltZuletzt && offen}
  </>);
}
