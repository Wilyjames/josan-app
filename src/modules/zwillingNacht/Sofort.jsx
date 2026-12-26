// ============================================================
//  24.12.2026 · T3, lot 2 — « Ersatzplan für … » : la feuille qui vient toute seule quand une absence est accordée.
//  En bas de l'écran (jamais en haut, ordre 556), une carte de la maison : la phrase (rejoué à l'instant, tient ou a changé), une ligne par
//  personne et par jour, ce qui reste à régler, UN bouton plein « Übernehmen » → la feuille existante de l'app (Ja, Rückgängig), « Später ».
//  Rien n'est écrit ni envoyé ici. Seul le profil qui voit le Wochenplan la reçoit.
// ============================================================
import { useEffect, useRef, useState } from "react"; import { useWerDaZeichen } from "../../lib/verfuegbarkeit/zeichen1226.js";
import VorschlagMarke from "../gemeinsam/VorschlagMarke1226.jsx"; import { alsVorschlag, NICHT_EINGETRAGEN } from "../../lib/zwilling/alsVorschlag1226.js"; import { tt } from "../../i18n.js";
import LinienIcon from "../gemeinsam/LinienIcon.jsx";
import { fehlerKlartext } from "../../lib/fehlerKlartext.js";
import { verlaufAkteur } from "../../lib/akteurKarte.js";
import { namenAus, fahrzeugeAus, heuteBerlin, ohneNachweise } from "../einsatzsteuerung/besterPlan/sicht.js";
import { merkLesen } from "./merken.js";
import { merkWer } from "../einsatzsteuerung/besterPlan/schalter.js";
import { panneAusAbwesenheit, panneAusFahrzeug, panneAusHaus, gemerktFuer, sofortSicht, sofortGeste, bettAufgabe, mitWeg, direktWeg } from "./sofort.js";
import { eiltEinsetzen, eiltZuruecknehmen } from "./eiltTun.js";
import { eiltGetanMelden } from "./eilt.js";
import { haeuserAus } from "./sicht.js";
import { nachtTeilenAn, andereAn } from "./schalter.js";

const CSS = `.zes{position:fixed;z-index:60;right:24px;bottom:24px;width:min(30rem,calc(100vw - 32px));max-height:min(70vh,36rem);overflow-y:auto;padding:16px;border:1px solid var(--linie-weich);border-radius:14px;background:var(--flaeche);color:var(--tinte);box-shadow:var(--sh)}
@media (min-width:51.25rem){html[data-wpl-lade-seite] .zes{right:27.6875rem;width:min(30rem,calc(100vw - 29.6875rem))}}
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
.zes-tun{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}
.zes-tun button{flex:1 1 auto;min-width:max-content;min-height:36px;margin:0;padding:0 14px;border-radius:8px;font-size:var(--fs-md);justify-content:center;white-space:nowrap}
.zes-oder{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px;padding-top:12px;border-top:1px solid var(--linie-weich)}
.zes-oder>span{flex:1 1 100%;font-size:var(--fs-sm);color:var(--tx-muted)}
.zes-oder button{flex:1 1 auto;min-height:36px;margin:0;padding:0 14px;border-radius:8px;font-size:var(--fs-md);justify-content:center;overflow-wrap:anywhere}
.zes-an{margin:12px 0 0;padding:12px 0 0;border-top:1px solid var(--linie-weich);font-size:var(--fs-md);line-height:1.5;color:var(--tinte);overflow-wrap:anywhere}
body:has(.zes) .toasts{bottom:calc(var(--zes-hoch,0px) + 36px)}
.zes-fehler{margin:8px 0 0;font-size:var(--fs-sm);color:var(--tx-muted)}
@media (max-width:620px){.zes{left:0;right:0;bottom:0;width:auto;max-height:75vh;border-radius:16px 16px 0 0;border-width:1px 0 0;padding:16px 16px calc(16px + env(safe-area-inset-bottom,0px))}.zes-tun button,.zes-oder button{min-height:44px}}`;

/** Ce qui se voit, sans état. `sicht` : sofortSicht(…). */
export function SofortBild({ sicht, onNehmen, onSpaeter, onUnterkunft = null, onAufgabe = null, aufgabe = "", fehler = "", ankuendigung = "", eilt = "", abgesagt = false, onAbsagen = null, onAndere = null, getan = null, onGetanZurueck = null, ort = null }) {
  if (!sicht) return null;
  const fertig = !!(getan && getan.erg.length), k = fertig ? null : sicht.karte;   // quelqu'un d'autre est inscrit : le plan d'avant ne vaut plus, il ne se montre plus
  const ungeprueft = fertig ? "" : ohneNachweise(sicht.pr && sicht.pr.ergebnis);   // planung:plan_ungeprueft_1226 : derselbe Satz wie in « Smart »
  return (<>
    <style>{CSS}</style>
    <section ref={ort} className="zes no-print" role="dialog" aria-label={tt(sicht.titel)} data-anker="zwilling.ersatzplan-sofort" data-zustand={sicht.zustand} data-vorschlag={k ? "" : undefined}>
      {k ? <VorschlagMarke noch={NICHT_EINGETRAGEN} /> : null}
      <div className="zes-kopf"><LinienIcon name="schild" size={20} /><h3>{tt(sicht.titel)}</h3></div>
      {fertig ? null : <p className="zes-satz" role="status">{tt(alsVorschlag(sicht.satz))}{ungeprueft ? ` ${tt(ungeprueft)}` : ""}</p>}
      {sicht.weg && !k && !fertig ? <p className="zes-weg">{tt(alsVorschlag(sicht.weg))}</p> : null}
      {k ? <>
        <ul>{k.zeilen.map((z) => (
          <li key={z.id}><span className="zes-wann">{[z.tag, z.zeit].filter(Boolean).join(" · ")}</span><span>{z.ort}</span>
            <span><span className="zes-wer">{z.wer}</span> {z.tut.map((x) => tt(alsVorschlag(x))).join(" · ")}</span></li>))}</ul>
        {k.klaeren.length > 0 ? <><h4>{tt("Noch zu klären")}</h4>{k.klaeren.map((x, i) => <p className="zes-klaeren" key={i}>{tt(x.text)}</p>)}</> : null}
      </> : null}
      {sicht.betten ? <ul data-anker="zwilling.ersatzplan-betten">{sicht.betten.map((b) => (
        <li key={b.name}><span className="zes-wer">{b.name}</span><span className="zes-wann">{b.tage.join(", ")}</span><span>{b.ort.join(", ")}</span></li>))}</ul> : null}
      {aufgabe && aufgabe !== "laeuft" ? <p className="zes-an" role="status" data-anker="zwilling.ersatzplan-aufgabe">{tt(aufgabe)}</p> : null}
      {ankuendigung ? <p className="zes-an" role="status" data-anker="zwilling.ersatzplan-angekuendigt">{tt(ankuendigung)}</p> : null}
      {eilt ? <p className="zes-an" role="status" data-anker="zwilling.ersatzplan-eilt">{tt(eilt)}</p> : null}
      {fehler ? <p className="zes-fehler" role="alert">{tt(fehler)}</p> : null}
      {abgesagt && !ankuendigung ? <p className="zes-an" role="status" data-anker="zwilling.ersatzplan-abgesagt">{tt("Nicht eingesetzt. Wily setzt hier niemanden ein.")}</p> : null}
      {getan && !getan.laeuft ? <p className="zes-an" role="status" data-anker="zwilling.ersatzplan-getan">{getan.erg.length ? <><b>{getan.name}</b> {tt("ist eingesetzt. Noch weiß es niemand: Bitte im Wochenplan „Plan senden“.")}</> : tt("Zurückgenommen. Der Wochenplan ist wieder wie vorher.")}</p> : null}
      <div className="zes-tun">
        {fertig ? <button type="button" className="btn-ghost" data-geste="ersatzplan-andere-zurueck" onClick={onGetanZurueck}>{tt("Rückgängig")}</button> : null}
        {sicht.betten && onUnterkunft ? <button type="button" className="btn-prim" data-geste="ersatzplan-unterkunft" onClick={onUnterkunft}>{tt("Unterkunft öffnen")}</button> : null}
        {sicht.betten && onAufgabe && (!aufgabe || aufgabe === "laeuft") ? <button type="button" className="btn-ghost" data-geste="ersatzplan-aufgabe" disabled={aufgabe === "laeuft"} title={aufgabe === "laeuft" ? tt("Wird gesendet") : ""} onClick={onAufgabe}>{tt("Aufgabe an Unterkunft")}</button> : null}
        {ankuendigung && onAbsagen ? <button type="button" className="btn-ghost" data-geste="ersatzplan-absagen" onClick={onAbsagen}>{tt("Nicht einsetzen")}</button> : null}
        {sicht.kannNehmen && !ankuendigung && !fertig ? <button type="button" className="btn-prim" data-geste="ersatzplan-uebernehmen" disabled={!!(getan && getan.laeuft)} title={getan && getan.laeuft ? tt("Wird gespeichert") : ""} onClick={sicht.direkt && onAndere ? () => onAndere(sicht.direkt) : onNehmen}>{sicht.direkt && onAndere ? `${sicht.direkt.name} ${tt("einsetzen")}` : tt("Übernehmen")}</button> : null}
        <button type="button" className="btn-ghost" data-geste="ersatzplan-spaeter" onClick={onSpaeter}>{tt(sicht.kannNehmen && !ankuendigung && !fertig ? "Später" : "Schließen")}</button>
      </div>
      {onAndere && !fertig && (sicht.andere || []).length ? <div className="zes-oder" data-anker="zwilling.ersatzplan-andere"><span>{tt(sicht.andere[0].art === "person" ? "Oder jemand anderes einsetzen" : "Oder ein anderes Fahrzeug nehmen")}</span>
        {sicht.andere.map((o) => <button key={o.nr} type="button" className="btn-ghost" data-geste="ersatzplan-andere" disabled={!!(getan && getan.laeuft)} aria-label={`${o.name} ${tt(o.art === "person" ? "einsetzen" : "nehmen")}`} onClick={() => onAndere(o)}>{o.name}</button>)}</div> : null}
    </section>
  </>);
}

/** @param quelle { antrag } (une absence accordée) | { fahrzeugId } (un véhicule tombé) | { hausId, vorher } (une maison quittée ; `vorher` = l'entrée lue AVANT l'écriture) | { panne } (une personne déjà tombée, lot 2c) */
export function Sofort({ quelle, onZu, pruefen = null, uebergeben = null, jetzt = null, stufe = null }) {
  const [lage, setLage] = useState(null), [fehler, setFehler] = useState(""), [an, setAn] = useState(null), [eilt, setEilt] = useState(""), [aufgabe, setAufgabe] = useState(""), [abgesagt, setAbgesagt] = useState(false), [getan, setGetan] = useState(null), da1226 = useWerDaZeichen(), daErst = useRef(da1226);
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
        const eigen = q.panne ? null : merkLesen(merkWer(`${a.drole || ""}|${a.email || a.id || a.name || ""}`), panne.tag);
        const gemerkt = q.panne ? null : gemerktFuer(eigen || (nachtTeilenAn() ? await import("./teilen.js").then((m) => m.geteiltLesen(panne.tag, { jetzt: ms })).catch(() => null) : null), panne), stand = (pr && pr.stand) || e.stand;
        const sicht = sofortSicht(pr, { gemerkt, name: namenAus(stand), fahrzeug: fahrzeugeAus(stand), haus: haeuserAus(stand), abwesenheitDa: !!q.antrag || !!q.panne });
        if (!lebt) return;
        if (!sicht) { onZu(); return; }
        // lot 6 : au niveau 4 réglé par le Chef, le remplaçant est annoncé (clé zwilling:ersatz_stufe_1224 ; éteinte : rien n'est chargé)
        const ST = stufe || (await import("./sofortStufe.js")), selbst = ST.ersatzStufeAn();   // inscrire d'ici demande le plan prêté par la coque : la même clé
        if (!lebt) return;
        setLage({ pr, stand, sicht: { ...sicht, ...(sicht.kannNehmen && selbst && andereAn() ? { direkt: direktWeg(sicht.pr.plan, { name: namenAus(stand) }) } : {}), ...(selbst || !sicht.andere ? {} : { andere: sicht.andere.filter((o) => o.art !== "person") }) } });
        if (sicht.kannNehmen && selbst && daErst.current === da1226) { const an = await ST.ersatzAnkuendigen(sicht.pr.plan, { weeks: stand && stand.weeks, jetzt: ms });
          if (an.eilt && an.eilt.length) { if (lebt) setEilt(ST.eiltSatz(an.eilt, ms, { stufe: an.stufe })); ST.ersatzEiltMelden(an.eilt, { jetzt: ms, stufe: an.stufe }).catch((e) => console.warn("[ersatz] Glocke nicht gesendet", e)); }   // lot 6c : trop tard pour agir seul
          if (lebt && an.angekuendigt.length) setAn({ liste: an.angekuendigt, satz: ST.ankuendigungSatz(an.angekuendigt, ms) }); }
      } catch (f) { console.warn("[nacht-probe] Ersatzplan nicht gerechnet", f); if (lebt) onZu(); }
    })();
    return () => { lebt = false; };
  }, [quelle, onZu, pruefen, jetzt, stufe, da1226]);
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
    try { const ST = stufe || (await import("./sofortStufe.js")); if (await ST.ersatzAbsagen(an.liste)) { setAn(null); setAbgesagt(true); setFehler(""); } else setFehler("Der Einspruch ist nicht bestätigt. Bitte in der Zwilling-Steuerung prüfen."); }
    catch (e) { setFehler(fehlerKlartext(e)); }
  };
  // une des deux autres : une personne est inscrite tout de suite (le clic est le Ja) ; ce que Wily avait annoncé est d'abord retiré. Un véhicule : la feuille « Übernehmen » de l'app.
  const andere = async (o) => {
    setFehler("");
    try {
      const pr = lage.sicht.pr, stand = lage.stand;
      if (o.art !== "person") { const w = mitWeg(pr, o.nr, { name: namenAus(stand), fahrzeug: fahrzeugeAus(stand) }), g = w && sofortGeste(w.pr, { ...lage.sicht, pr: w.pr, karte: w.karte }, { ruf: `ersatzplan-${Date.now()}` });
        if (g && await (uebergeben || (await import("../zwillingNeu/entscheidung/anschluss.js")).uebergeben)(g)) onZu(); else setFehler("Übernehmen ist hier gerade nicht möglich. Der Plan bleibt, wie er ist."); return; }
      setGetan({ name: o.name, erg: [], laeuft: true });
      const ST = stufe || (await import("./sofortStufe.js")), weg = o.nr === 0 ? pr.plan.option : pr.plan.andere.find((x) => x.nr === o.nr), eilt = ST.ersatzAuftraege({ ...pr.plan, option: weg }, stand && stand.weeks);
      if (an) { if (!(await ST.ersatzAbsagen(an.liste))) { setGetan(null); setFehler("Der Einspruch ist nicht bestätigt. Bitte in der Zwilling-Steuerung prüfen."); return; } setAn(null); }
      const r = await eiltEinsetzen({ eilt }); setGetan(r.erg.length ? { name: o.name, erg: r.erg } : null); setFehler(r.fehler); if (r.erg.length) { setEilt(""); eiltGetanMelden(); }
    } catch (e) { setGetan(null); setFehler(fehlerKlartext(e)); }
  };
  const getanZurueck = async () => { const r = await eiltZuruecknehmen(getan.erg); setGetan({ ...getan, erg: r.rest }); setFehler(r.fehler); eiltGetanMelden(); };
  // la maison sans lit : l'écran Unterkunft (les autres maisons, leurs places, la demande au loueur), ou l'Aufgabe au profil Unterkunft par la main de l'app
  const zurUnterkunft = async () => { try { const { gesteOeffnen } = await import("../planspielFassung/direkt/gesten/anschluss.js"); const w = gesteOeffnen({ pfad: "/unterkunft" }, window, () => null); if (w) setFehler(w); else onZu(); } catch (e) { setFehler(fehlerKlartext(e)); } };
  const aufgabeGeben = async () => {
    setAufgabe("laeuft"); setFehler("");
    try {
      const H = await import("../planspiel1215/host/plan1222/hand/index.js"), a = bettAufgabe(lage.sicht, heuteBerlin(jetzt == null ? Date.now() : jetzt)), plan = await H.handPlan([a], { titel: a.werte.titel }), s = plan.schritte[0];
      if (s.stand !== H.STAND.bereit) { setAufgabe(s.stand === H.STAND.erledigt || /schon offen/.test(s.grund || "") ? "Die Aufgabe liegt schon bei der Unterkunft." : ""); if (s.stand !== H.STAND.erledigt && !/schon offen/.test(s.grund || "")) setFehler(s.grund || "Die Aufgabe ist nicht angelegt."); return; }
      const f = ((await H.handAusfuehren(plan, { ja: true })).schritte || [])[0];
      if (f && f.stand === H.STAND.erledigt) setAufgabe("Die Aufgabe liegt bei der Unterkunft."); else { setAufgabe(""); setFehler((f && f.grund) || "Die Aufgabe ist nicht bestätigt. Bitte in den Aufgaben prüfen."); }
    } catch (e) { setAufgabe(""); setFehler(fehlerKlartext(e)); }
  };
  const nehmen = async () => {
    const geste = sofortGeste(lage.pr, lage.sicht, { ruf: `ersatzplan-${Date.now()}` });
    if (!geste) { setFehler("Diesen Plan kann die App nicht selbst eintragen. Die Schritte stehen oben."); return; }
    try {
      const f = uebergeben || (await import("../zwillingNeu/entscheidung/anschluss.js")).uebergeben;
      if (await f(geste)) onZu(); else setFehler("Übernehmen ist hier gerade nicht möglich. Der Plan bleibt, wie er ist.");
    } catch (e) { setFehler(fehlerKlartext(e)); }
  };
  return <SofortBild sicht={lage.sicht} onNehmen={nehmen} onUnterkunft={zurUnterkunft} onAufgabe={aufgabeGeben} aufgabe={aufgabe} onSpaeter={onZu} fehler={fehler} ankuendigung={an ? an.satz : ""} eilt={eilt} abgesagt={abgesagt} onAbsagen={an ? absagen : null} onAndere={andere} getan={getan} onGetanZurueck={getanZurueck} ort={ort} />;
}
