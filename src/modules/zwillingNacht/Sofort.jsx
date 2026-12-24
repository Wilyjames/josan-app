// ============================================================
//  24.12.2026 · T3, lot 2 — « Ersatzplan für … » : la feuille qui vient toute seule quand une absence est accordée.
//  En bas de l'écran (jamais en haut, ordre 556), une carte de la maison : la phrase (rejoué à l'instant, tient ou a changé), une ligne par
//  personne et par jour, ce qui reste à régler, UN bouton plein « Übernehmen » → la feuille existante de l'app (Ja, Rückgängig), « Später ».
//  Rien n'est écrit ni envoyé ici. Seul le profil qui voit le Wochenplan la reçoit.
// ============================================================
import { useEffect, useRef, useState } from "react";
import { tt } from "../../i18n.js";
import LinienIcon from "../gemeinsam/LinienIcon.jsx";
import { fehlerKlartext } from "../../lib/fehlerKlartext.js";
import { verlaufAkteur } from "../../lib/akteurKarte.js";
import { namenAus, fahrzeugeAus } from "../einsatzsteuerung/besterPlan/sicht.js";
import { merkLesen } from "./merken.js";
import { panneAusAbwesenheit, panneAusFahrzeug, panneAusHaus, gemerktFuer, sofortSicht, sofortGeste } from "./sofort.js";
import { haeuserAus } from "./sicht.js";
import { nachtTeilenAn } from "./schalter.js";

const CSS = `.zes{position:fixed;z-index:60;right:24px;bottom:24px;width:min(30rem,calc(100vw - 32px));max-height:min(70vh,36rem);overflow-y:auto;padding:16px;border:1px solid var(--linie-weich);border-radius:14px;background:var(--flaeche);color:var(--tinte);box-shadow:var(--sh)}
.zes-kopf{display:flex;align-items:flex-start;gap:10px;min-width:0}
.zes-kopf>svg{flex:none;margin-top:2px;color:var(--akzent-tx)}
.zes h3{flex:1 1 auto;min-width:0;margin:0;font-size:var(--fs-md);font-weight:700;line-height:1.3;overflow-wrap:anywhere}
.zes-satz{margin:8px 0 0;font-size:var(--fs-md);line-height:1.4;color:var(--tx-body);overflow-wrap:anywhere}
.zes-weg{margin:4px 0 0;font-size:var(--fs-sm);line-height:1.4;color:var(--tx-muted)}
.zes ul{margin:12px 0 0;padding:0;list-style:none;border-top:1px solid var(--linie-weich)}
.zes li{display:flex;flex-wrap:wrap;gap:0 8px;padding:8px 0;min-width:0;font-size:var(--fs-md);line-height:1.4}
.zes li+li{border-top:1px solid var(--linie-weich)}
.zes-wann{color:var(--tx-muted);font-variant-numeric:tabular-nums;white-space:nowrap}
.zes-wer{font-weight:650}
.zes h4{margin:0;padding:10px 0 2px;border-top:1px solid var(--linie-weich);font-size:var(--fs-sm);font-weight:700}
.zes-klaeren{margin:0;padding:2px 0;font-size:var(--fs-sm);line-height:1.4;color:var(--tx-body);overflow-wrap:anywhere}
.zes-tun{display:flex;gap:8px;margin-top:14px}
.zes-tun button{flex:1 1 0;min-width:0;min-height:40px;margin:0;justify-content:center;white-space:nowrap}
.zes-an{margin:12px 0 0;padding:10px 12px;border:1px solid var(--linie-weich);border-radius:10px;font-size:var(--fs-md);line-height:1.4;color:var(--tinte);overflow-wrap:anywhere}
body:has(.zes) .toasts{bottom:calc(var(--zes-hoch,0px) + 36px)}
.zes-fehler{margin:8px 0 0;font-size:var(--fs-sm);color:var(--tx-muted)}
@media (max-width:620px){.zes{left:0;right:0;bottom:0;width:auto;max-height:75vh;border-radius:16px 16px 0 0;border-width:1px 0 0;padding:16px 16px calc(16px + env(safe-area-inset-bottom,0px))}.zes-tun button{min-height:44px}}`;

/** Ce qui se voit, sans état. `sicht` : sofortSicht(…). */
export function SofortBild({ sicht, onNehmen, onSpaeter, fehler = "", ankuendigung = "", eilt = "", onAbsagen = null, ort = null }) {
  if (!sicht) return null;
  const k = sicht.karte;
  return (<>
    <style>{CSS}</style>
    <section ref={ort} className="zes no-print" role="dialog" aria-label={tt(sicht.titel)} data-anker="zwilling.ersatzplan-sofort" data-zustand={sicht.zustand}>
      <div className="zes-kopf"><LinienIcon name="schild" size={20} /><h3>{tt(sicht.titel)}</h3></div>
      <p className="zes-satz" role="status">{tt(sicht.satz)}</p>
      {sicht.weg && !k ? <p className="zes-weg">{tt(sicht.weg)}</p> : null}
      {k ? <>
        <ul>{k.zeilen.map((z) => (
          <li key={z.id}><span className="zes-wann">{[z.tag, z.zeit].filter(Boolean).join(" · ")}</span><span>{z.ort}</span>
            <span><span className="zes-wer">{z.wer}</span> {z.tut.map((x) => tt(x)).join(" · ")}</span></li>))}</ul>
        {k.klaeren.length > 0 ? <><h4>{tt("Noch zu klären")}</h4>{k.klaeren.map((x, i) => <p className="zes-klaeren" key={i}>{tt(x.text)}</p>)}</> : null}
      </> : null}
      {ankuendigung ? <p className="zes-an" role="status" data-anker="zwilling.ersatzplan-angekuendigt">{tt(ankuendigung)}</p> : null}
      {eilt ? <p className="zes-an" role="status" data-anker="zwilling.ersatzplan-eilt">{tt(eilt)}</p> : null}
      {fehler ? <p className="zes-fehler" role="alert">{tt(fehler)}</p> : null}
      <div className="zes-tun">
        {ankuendigung && onAbsagen ? <button type="button" className="btn-ghost" data-geste="ersatzplan-absagen" onClick={onAbsagen}>{tt("Nicht einsetzen")}</button> : null}
        {sicht.kannNehmen && !ankuendigung ? <button type="button" className="btn-prim" data-geste="ersatzplan-uebernehmen" onClick={onNehmen}>{tt("Übernehmen")}</button> : null}
        <button type="button" className="btn-ghost" data-geste="ersatzplan-spaeter" onClick={onSpaeter}>{tt(sicht.kannNehmen && !ankuendigung ? "Später" : "Schließen")}</button>
      </div>
    </section>
  </>);
}

/** @param quelle { antrag } (une absence accordée) | { fahrzeugId } (un véhicule tombé) | { hausId, vorher } (une maison quittée ; `vorher` = l'entrée lue AVANT l'écriture) | { panne } (une personne déjà tombée, lot 2c) */
export function Sofort({ quelle, onZu, pruefen = null, uebergeben = null, jetzt = null, stufe = null }) {
  const [lage, setLage] = useState(null), [fehler, setFehler] = useState(""), [an, setAn] = useState(null), [eilt, setEilt] = useState("");
  useEffect(() => {
    let lebt = true;
    (async () => {
      try {
        const R = await import("./rechnen.js"), ms = jetzt == null ? Date.now() : jetzt, e = (quelle && quelle.vorher) || await R.eingangHolen({ jetzt: ms });
        if (!e) { if (lebt) onZu(); return; }
        const q = quelle || {}, panne = q.panne ? q.panne : q.antrag ? panneAusAbwesenheit(q.antrag, e.stand, e.EIN.heute) : q.hausId ? panneAusHaus(q.hausId, e.stand, e.EIN.heute) : panneAusFahrzeug(q.fahrzeugId, e.stand, e.EIN.heute);
        if (!panne) { if (lebt) onZu(); return; }
        // une personne : l'absence est (ou sera d'un instant à l'autre) dans l'état → le plan se joue sur l'état d'avant cette absence, celui de la nuit
        const pr = await (pruefen || (q.vorher ? (p) => R.planPruefenIn(q.vorher, p) : (panne.art === "person" || panne.art === "fahrzeug") && typeof e.ohne === "function" ? (p) => R.planPruefenIn(e.ohne(p), p) : R.planNeuPruefen))(panne, { jetzt: ms }), a = verlaufAkteur() || {};
        // lot 2c : une panne déjà dans l'état quand l'appareil a calculé n'a pas de plan « de la nuit » à comparer
        // lot 4a : sans souvenir sur cet appareil, celui que le serveur garde pour ce jour (clé zwilling:nacht_teilen_1224 ; éteinte : null)
        const eigen = q.panne ? null : merkLesen(`${a.drole || ""}|${a.email || a.id || a.name || ""}`, panne.tag);
        const gemerkt = q.panne ? null : gemerktFuer(eigen || (nachtTeilenAn() ? await import("./teilen.js").then((m) => m.geteiltLesen(panne.tag, { jetzt: ms })).catch(() => null) : null), panne), stand = (pr && pr.stand) || e.stand;
        const sicht = sofortSicht(pr, { gemerkt, name: namenAus(stand), fahrzeug: fahrzeugeAus(stand), haus: haeuserAus(stand), abwesenheitDa: !!q.antrag || !!q.panne });
        if (!lebt) return;
        if (!sicht) { onZu(); return; }
        setLage({ pr, sicht });
        // lot 6 : au niveau 4 réglé par le Chef, le remplaçant est annoncé (clé zwilling:ersatz_stufe_1224 ; éteinte : rien n'est chargé)
        const ST = stufe || (await import("./sofortStufe.js"));
        if (sicht.kannNehmen && ST.ersatzStufeAn()) { const an = await ST.ersatzAnkuendigen(sicht.pr.plan, { weeks: stand && stand.weeks, jetzt: ms });
          if (an.eilt && an.eilt.length) { if (lebt) setEilt(ST.eiltSatz(an.eilt, ms)); ST.ersatzEiltMelden(an.eilt, { jetzt: ms }).catch((e) => console.warn("[ersatz] Glocke nicht gesendet", e)); }   // lot 6c : trop tard pour agir seul
          if (lebt && an.angekuendigt.length) setAn({ liste: an.angekuendigt, satz: ST.ankuendigungSatz(an.angekuendigt, ms) }); }
      } catch (f) { console.warn("[nacht-probe] Ersatzplan nicht gerechnet", f); if (lebt) onZu(); }
    })();
    return () => { lebt = false; };
  }, [quelle, onZu, pruefen, jetzt, stufe]);
  // les messages passagers de l'app se posent AU-DESSUS de la carte : en bas ils couvraient « Nicht einsetzen » et « Übernehmen » (vu au banc à 390 et 1440)
  const ort = useRef(null);
  useEffect(() => {
    const el = ort.current, w = globalThis.document && document.documentElement; if (!lage || !el || !w) return undefined;
    const mess = () => w.style.setProperty("--zes-hoch", `${Math.round(el.getBoundingClientRect().height)}px`); mess();
    const o = typeof ResizeObserver === "function" ? new ResizeObserver(mess) : null; if (o) o.observe(el);
    return () => { if (o) o.disconnect(); w.style.removeProperty("--zes-hoch"); };
  }, [lage]);
  if (!lage) return null;
  const absagen = async () => {
    try { const ST = stufe || (await import("./sofortStufe.js")); if (await ST.ersatzAbsagen(an.liste)) { setAn(null); setFehler(""); } else setFehler("Der Einspruch ist nicht bestätigt. Bitte in der Zwilling-Steuerung prüfen."); }
    catch (e) { setFehler(fehlerKlartext(e)); }
  };
  const nehmen = async () => {
    const geste = sofortGeste(lage.pr, lage.sicht, { ruf: `ersatzplan-${Date.now()}` });
    if (!geste) { setFehler("Diesen Plan kann die App nicht selbst eintragen. Die Schritte stehen oben."); return; }
    try {
      const f = uebergeben || (await import("../zwillingNeu/entscheidung/anschluss.js")).uebergeben;
      if (await f(geste)) onZu(); else setFehler("Übernehmen ist hier gerade nicht möglich. Der Plan bleibt, wie er ist.");
    } catch (e) { setFehler(fehlerKlartext(e)); }
  };
  return <SofortBild sicht={lage.sicht} onNehmen={nehmen} onSpaeter={onZu} fehler={fehler} ankuendigung={an ? an.satz : ""} eilt={eilt} onAbsagen={an ? absagen : null} ort={ort} />;
}
