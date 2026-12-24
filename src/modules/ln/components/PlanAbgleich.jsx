// ============================================================
//  24.12.2026 (ordre du Chef) — CE QUE LE WOCHENPLAN SAIT ET QUE LE LN N'A PAS, avec un geste par ligne et son retour.
//  Le même bloc sur la carte des LN préparés et dans le LN. La règle vit dans lib/dokument/planAbgleich1224.js ; ici, rien ne s'écrit sans un clic.
//  Rien à dire (plan non lu, aucun écart) : rien n'est rendu.
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { dokumentAblage } from "../../../lib/dokument/ablage.js";
import { planGeste, planGeaendert, planGesteMoeglich, planPosten } from "../../../lib/dokument/planAbgleich1224.js";
import { usePlanAbgleich } from "../usePlanAbgleich.js";
import { istBueroLn } from "../../../lib/dokument/lnBueroKopf1212.js";
import { darfSchreiben, schreibRechteAktuell } from "../../../lib/roles.js";
import { verlaufAkteur } from "../../../lib/verlauf.js";

const LEISE = { color: "var(--tx-muted)", fontSize: "var(--fs-sm)" };
const ZEILE = { display: "flex", flexWrap: "wrap", alignItems: "baseline", gap: "var(--sp-2)", fontSize: "var(--fs-sm)" };
const REIHE = { display: "grid", gridTemplateColumns: "minmax(0,1fr) auto", alignItems: "center", gap: "var(--sp-2)", maxWidth: "46rem", paddingBlock: "var(--sp-1)" }, KNOPF = { minWidth: "10rem", justifyContent: "center", textAlign: "center" }, INHALT = { ...ZEILE, rowGap: 0 };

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
    setLaeuft(x.key || art);
    try {
      const r = await planGeste(dokumentAblage, dok.id, art, x, { von: (verlaufAkteur() && verlaufAkteur().name) || drole || "LN-Management", entwurf: stand.entwurf });
      if (toast) toast(r && r.refus ? tt(r.refus.text || "Nicht gespeichert.") : r && r.hinweis ? `${r.zahl} ${tt("Zeilen")} ✓ · ${tt(r.hinweis.text)}` : tt(gut), r && (r.refus || r.hinweis) ? "err" : undefined);
      if (onFertig && !(r && r.refus)) onFertig();
    } catch (e) { if (toast) toast(tt("Nicht gespeichert") + ": " + String((e && e.message) || e), "err"); }
    finally { setLaeuft(""); }
  };
  const knopf = (art, x, text, gut, name, wen = "") => <button type="button" className="btn-ghost" data-anker={name} disabled={!darf || !!laeuft || veraltet} title={grund || undefined} aria-label={`${tt(text)}${wen}`} style={KNOPF}
    onClick={() => tun(art, x, gut)}>{laeuft === (x.key || art) ? tt("Wird gespeichert …") : tt(text)}</button>;
  /* 24.12.2026 : le bouton a sa colonne, la même pour chaque ligne ; avant, il suivait la longueur du texte. */
  const zeile = (x, anker, inhalt, art = "", text = "", gut = "", name = "") => <div key={anker + x.key} style={REIHE} data-anker={anker}><div style={INHALT}>{inhalt}</div>{art && knopf(art, x, text, gut, name, `: ${x.name}, ${x.tag}`)}</div>;
  const wer = (x) => <b>{x.name}, {x.tag}</b>, geaendert = !nurZeit && planGeaendert(a), buero = istBueroLn(dok), alle = planPosten(a, { buero, nurZeit });
  /** Au moins deux lignes : un seul clic pour toutes, le même effet que chaque bouton l'un après l'autre. */
  const fuerAlle = (l, art, text, gut, name) => l.length > 1 && <div style={REIHE} data-anker={name + "-zeile"}><div style={ZEILE}><b>{l.length} {tt("Zeilen")}</b></div>{knopf(art, l, text, gut, name)}</div>;
  return (<>
    {!fehltZuletzt && offen}
    {fuerAlle(alle, "alle", "Alle übernehmen", "Alle Zeilen aus dem Wochenplan übernommen", "ln-plan-alle")}
    {a.zeiten.map((x) => zeile(x, "ln-plan-zeit", <><span className="kf-chip orange">{tt("Fehlt")}: {tt("Arbeitszeit")}</span>{wer(x)}
      <span>{tt("Uhrzeit aus dem Wochenplan")}: <b style={{ whiteSpace: "nowrap" }}>{x.plan}</b></span></>, "zeit", "Übernehmen", "Uhrzeit aus dem Wochenplan übernommen", "ln-plan-zeit-nehmen"))}
    {geaendert && <div data-anker="ln-plan-geaendert" style={{ display: "flex", flexDirection: "column", gap: "var(--sp-1)" }}>
      <div style={ZEILE}><span className="kf-chip blau">{tt("Plan seither geändert")}</span><span style={LEISE}>{tt("Leistungsnachweis")}: {a.zeilen} · {tt("Wochenplan")}: {a.planZeilen} {tt("Zeilen")}. {tt("Nichts ändert sich von allein.")}</span></div>
      {a.anders.map((x) => zeile(x, "ln-plan-anders", <>{wer(x)}<span>{tt("hier")} {x.jetzt} · {tt("im Wochenplan")} <b>{x.plan}</b></span></>, "zeit", "Übernehmen", "Uhrzeit aus dem Wochenplan übernommen", "ln-plan-zeit-nehmen"))}
      {a.schicht.map((x) => zeile(x, "ln-plan-schicht", <>{wer(x)}<span>{x.jetzt} · {tt("im Wochenplan jetzt in einer anderen Schicht")}</span></>, "schicht", "Übernehmen", "Schicht aus dem Wochenplan übernommen", "ln-plan-schicht-nehmen"))}
      {a.neu.map((x) => zeile(x, "ln-plan-neu", <>{wer(x)}<span>{tt("neu im Wochenplan")}: <b>{x.plan || tt("ohne Uhrzeit")}</b></span></>, buero ? "zeile" : "", "Zeile aufnehmen", "Zeile aus dem Wochenplan aufgenommen", "ln-plan-zeile-nehmen"))}
      {a.weg.map((x) => zeile(x, "ln-plan-weg", <>{wer(x)}<span style={LEISE}>{x.jetzt && x.jetzt + " · "}{tt("steht nicht mehr im Wochenplan, bleibt hier")}</span></>))}
    </div>}
    {a.planOhne.map((x) => <div key={x.key} style={ZEILE} data-anker="ln-plan-ohne">{wer(x)}<span style={LEISE}>{x.jetzt} · {tt("Im Wochenplan fehlt diese Uhrzeit noch")}</span>
      {onZumPlan && <button type="button" className="linkbtn" onClick={onZumPlan}>{tt("→ Wochenplan")}</button>}</div>)}
    {fuerAlle(a.genommen.map((x) => ["zurueck", x]), "alle-zurueck", "Alle rückgängig", "Alle zurückgenommen", "ln-plan-alle-zurueck")}
    {a.genommen.map((x) => zeile(x, "ln-plan-genommen", <>{wer(x)}<span style={LEISE}>{x.jetzt && x.jetzt + " · "}{tt(x.art === "zeile" ? "Zeile aus dem Wochenplan aufgenommen" : x.art === "schicht" ? "Schicht aus dem Wochenplan übernommen" : "Uhrzeit aus dem Wochenplan übernommen")}</span></>, "zurueck", "Rückgängig", "Zurückgenommen", "ln-plan-zurueck"))}
    {fehltZuletzt && offen}
  </>);
}
