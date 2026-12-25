// ============================================================
//  24.12.2026 · T2 (SMART-ZWILLING-TIEF-1224) — DIE FOLGEN VOR JEDER GESTE : LA PIÈCE COMMUNE.
//  « Le Zwilling dirige, et il est partout » : avant le geste, UNE ligne calme dit ce qu'il provoque et la meilleure solution.
//   « 15 Std. · offen in 1 Schicht. Beste Lösung: 1 Person springt ein. Danach bleibt nichts offen. » · Übernehmen · Ansehen · Im Zwilling öffnen
//   · le calcul est celui de la ville (rechnen.js → simkern) : le même nombre dans l'écran, chez Wily et dans la ville ;
//   · « Ansehen » : les pas de la solution (qui, où, quand), ce qui reste à régler, ce que le geste rend rouge, qui en entend parler,
//     le coût pour qui voit les montants, puis l'aperçu d'hier (`mehr`) ;
//   · « Übernehmen » : la feuille existante de l'app (elle relit, demande Ja, garde « Rückgängig ») ; seulement pour qui écrit au plan ;
//   · « Im Zwilling öffnen » : le cas dans la ville, pour qui a la ville.
//  Le bouton du geste n'attend JAMAIS cette ligne ; rien n'est écrit ici. Pas lu : la ligne se tait et l'écran d'hier reste (`mehr`).
//  Même habit et mêmes mots que la carte avant « Plan senden » (einsatzsteuerung/besterPlan). Aucune couleur en dur, clair et sombre.
// ============================================================
import { useEffect, useMemo, useRef, useState } from "react";
import { tt } from "../../i18n.js";
import LinienIcon from "../gemeinsam/LinienIcon.jsx";
import DatumFeld from "../../components/DatumFeld.jsx";
import { imLeerlauf } from "../../lib/imLeerlauf.js";
import { verlaufAkteur } from "../../lib/akteurKarte.js";
import { darfSchreiben, schreibRechteAktuell } from "../../lib/roles.js";
import { aktuellerLeser } from "../v2/anschluss/sicht.js";
import { besterPlanSicht, gesteAus, namenAus, fahrzeugeAus } from "../einsatzsteuerung/besterPlan/sicht.js";
import { ereignisseAus, gesteSchluessel } from "./ereignis.js";
import { folgenSicht } from "./sicht.js";
import { leiseAn, leiseAus } from "./ketteLeise.js"; import { freigabeMitErsatz } from "./freigabeMit.js";
import { mitAusfall, nachGeste, gesteStelle, alleAbgelehnt, ersetzteEinsaetze, antragGenehmigt, ohneAbwesenheitSchritt, aufgabeAus, anEinsatzleitung, fristNoetig, tagDerSchicht } from "./kette.js";
import { laeuftSatz, laeuftSchon, laeuftWort } from "./laeuftSchon.js"; import { loestAllesAn } from "./schalter.js"; import { darfPlanen, ENTSCHEIDET } from "../../lib/zwilling/planungNur1225.js"; import HierWennNah from "../../components/loesen/HierWennNah.jsx"; import { merken } from "./getan.js"; import { useWeg, useGetan, direktTun, direktZurueck, namenWort } from "./direkt.js";

const CSS = `.zfg{flex:1 1 100%;grid-column:1 / -1;width:100%;box-sizing:border-box;margin:8px 0;padding:10px 16px;border:1px solid var(--linie-weich);border-radius:14px;background:var(--flaeche);color:var(--tinte);min-width:0;text-align:left}
.zfg[data-art=ruhig],.zfg[data-art=rechnet]{display:flex;align-items:center;gap:8px;font-size:var(--fs-sm);color:var(--tx-body)}
.zfg[data-art=ruhig]{align-items:flex-start}
.zfg[data-art=ruhig] svg{flex:none;margin-top:1.5px;color:var(--akzent-tx)}
.zfg[data-art=rechnet]{color:var(--tx-muted)}
.zfg[data-geste=tausch][data-art=folgen]~.eim,.zfg[data-geste=tausch][data-art=ruhig]~.eim{display:none}
.zfg-kopf{display:flex;flex-wrap:wrap;align-items:center;gap:8px 20px}
.zfg-satz{flex:1 1 18rem;min-width:0;display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 12px;overflow-wrap:anywhere}
.zfg-fall{flex:1 1 100%;font-size:var(--fs-xs);font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--tx-muted)}
.zfg[data-geste=zwei_orte] .zfg-fall{text-transform:none;letter-spacing:0;font-size:var(--fs-sm);color:var(--tinte)}
.zfg-zahl{flex:none;font-size:var(--fs-xl);font-weight:750;line-height:1.2;font-variant-numeric:tabular-nums;color:var(--tinte)}
.zfg-was{flex:1 1 14rem;min-width:0;font-size:var(--fs-md);line-height:1.4;color:var(--tx-body)}
.zfg-was b{font-weight:650;color:var(--tinte)}
.zfg-tun{display:flex;flex-wrap:wrap;align-items:center;gap:8px}.frage-det .zfg{white-space:normal;margin-top:12px}.frage-det .zfg-zahl{font-size:var(--fs-lg)}
.zfg-tun button{min-height:36px;margin:0;justify-content:center;white-space:nowrap}
.zfg-hinweis{flex:1 1 100%;margin:0;font-size:var(--fs-md);font-weight:600;color:var(--st-gefahr,inherit)}
.zfg[data-art=ruhig]:has(.zfg-tun){flex-wrap:wrap}.zfg[data-art=ruhig]:has(.zfg-tun)>span{flex:1 1 16rem;min-width:0}
.zfg-zwei{flex:1 1 100%;margin:4px 0 0;padding-left:1.4em;font-size:var(--fs-md);line-height:1.45;color:var(--tinte)}
.zfg-je{flex:1 1 100%;margin:4px 0 0;padding:0;list-style:none;font-size:var(--fs-md);line-height:1.5;color:var(--tx-body)}.zfg-je b{font-weight:650;color:var(--tinte)}
.zfg-frist{display:inline-flex;align-items:center;gap:8px;margin:0;font-size:var(--fs-md);color:var(--text-2,inherit);white-space:nowrap}
.zfg-auf{margin-top:10px;border-top:1px solid var(--linie-weich);min-width:0}
.zfg-auf h4{margin:0;padding:12px 0 4px;font-size:var(--fs-sm);font-weight:700;color:var(--tinte)}
.zfg-auf ul{margin:0;padding:0;list-style:none}
.zfg-auf li{display:flex;flex-wrap:wrap;gap:0 8px;min-width:0;padding:6px 0;font-size:var(--fs-md);line-height:1.4;color:var(--tinte);overflow-wrap:anywhere}
.zfg-auf li+li{border-top:1px solid var(--linie-weich)}
.zfg-wann{color:var(--tx-muted);font-variant-numeric:tabular-nums;white-space:nowrap}
.zfg-wer{font-weight:650}
.zfg-label{flex:none;font-weight:650}
.zfg-auf p{margin:0;padding:6px 0;font-size:var(--fs-sm);line-height:1.45;color:var(--tx-body);overflow-wrap:anywhere}
.zfg-auf p.zfg-leise{color:var(--tx-muted)}
.zfg-auf .zfg-tun{margin-top:12px;padding-bottom:4px}
.zfg-mehr{margin-top:8px}
@media (max-width:620px){.zfg{padding:12px 14px}.zfg-satz{flex-basis:100%}.zfg-was{flex-basis:100%}.zfg-tun{flex:1 1 100%}.zfg-tun{min-width:0}.zfg-tun button{flex:1 1 auto;min-width:0;max-width:100%;min-height:44px;padding-inline:10px;white-space:normal}.zfg-tun button[data-lang]{flex-basis:100%}.zfg-frist{flex:1 1 100%;min-height:44px}.zfg-auf li{flex-direction:column;gap:0}}
.zfg-blatt{box-sizing:border-box;position:fixed;inset:auto 0 0;width:100%;max-width:none;max-height:90dvh;margin:0;padding:0 16px max(12px,env(safe-area-inset-bottom));border:0;border-radius:18px 18px 0 0;background:var(--flaeche);color:var(--tinte);overflow-y:auto;overscroll-behavior:contain;text-align:left}
.zfg-blatt::backdrop{background:rgb(4 12 20 / .5)}
.zfg-blatt>header{position:sticky;top:0;z-index:1;display:flex;align-items:center;gap:12px;margin:0 -16px;padding:12px 8px 8px 16px;border-bottom:1px solid var(--linie-weich);background:var(--flaeche)}
.zfg-blatt>header .zfg-satz{gap:2px 10px}
.zfg-blatt>header>.zfg-zu:not(#zfg){flex:none}
.zfg-zu{flex:none;width:44px;height:44px;padding:0;border:0;border-radius:50%;background:transparent;color:var(--tx-body);font-size:var(--fs-xl);line-height:1}
.zfg-blatt .zfg-auf{margin:0;border:0}
.zfg-blatt .zfg-auf>.zfg-tun{position:sticky;bottom:calc(-1 * max(12px,env(safe-area-inset-bottom)));margin:8px -16px 0;padding:10px 16px 12px;border-top:1px solid var(--linie-weich);background:var(--flaeche)}`;

/** Am Telefon öffnet « Ansehen » ein Blatt über dem Schirm (die Liste der Anträge ist eine Box, sie schnitt die Antwort ab) ; am Schreibtisch bleibt es an seiner Stelle. */
const amTelefon = () => { try { return window.matchMedia("(max-width:620px)").matches && typeof HTMLDialogElement !== "undefined" && !!HTMLDialogElement.prototype.showModal; } catch { return false; } };
function Blatt({ kopf, onZu, children }) {
  const ref = useRef(null);
  useEffect(() => { const d = ref.current; if (d && !d.open) d.showModal(); return () => { if (d && d.open) d.close(); }; }, []);
  return <dialog ref={ref} className="zfg-blatt" aria-label={tt("Was das auslöst")} onCancel={(e) => { e.preventDefault(); onZu(); }} onClick={(e) => { if (e.target === e.currentTarget) onZu(); }}>
    <header>{kopf}<button type="button" className="zfg-zu" aria-label={tt("Schließen")} onClick={onZu}>×</button></header>{children}</dialog>;
}

const profilJetzt = () => { try { const a = verlaufAkteur(); return (a && a.drole) || ""; } catch { return ""; } };
/** Ce que ce profil peut faire de la ligne : la lire (droit au plan), prendre la solution (écrit au plan), voir les montants, ouvrir la ville. */
export function rechteJetzt(profil = profilJetzt()) {
  let lesen = false, nehmen = false, vorschlag = false;
  try { lesen = aktuellerLeser().darf.plan === true; } catch { lesen = false; }
  try { nehmen = !!profil && darfSchreiben("plan", profil, schreibRechteAktuell()) === true; vorschlag = nehmen && !darfPlanen(profil); if (vorschlag) nehmen = false; } catch { nehmen = false; }
  return { profil, lesen, nehmen, ...(vorschlag ? { vorschlag } : {}) };   // `vorschlag` : schrieb bisher in den Plan, jetzt entscheidet die Einsatzleitung
}

/** Le bouton dit qui vient ; ce que l'appui réserve en plus se lit dans la phrase (`dazu`). */
export const wegWort = (weg, { ohneFolgen = false } = {}) => (weg ? { ...(weg.namen.length ? { nehmenText: `${weg.namen.length < 3 ? namenWort(weg.namen) : `${weg.namen.length} ${tt("Personen")}`} ${tt("einsetzen")}` } : {}), ...(ohneFolgen || !weg.folgen.length ? {} : { dazu: `${weg.folgen.join(". ")}.` }) } : {});
/** Après l'appui, à la place de la ligne : ce qui est fait, et son retour. */
export const Getan = ({ id, x, geste, mehr = null }) => <FolgenZeile sicht={{ art: "ruhig", satz: x.text }} geste={geste} mehr={mehr} onNehmen={x.erg ? () => direktZurueck(id, x) : x.weg ? () => merken(id, null) : null} nehmenText={x.weg ? "Lösung wieder zeigen" : x.knopf || "Rückgängig"} leise />;
/** Ce qui se voit, sans état. `sicht` : sicht.js#folgenSicht ; `plan` : les pas de la solution (besterPlan/sicht.js) ou null ; `mehr` : l'aperçu d'hier. */
export function FolgenZeile({ sicht, plan = null, geste = "", fall = "", auf = false, onAuf, onNehmen = null, onStadt = null, mehr = null, nehmenText = "Übernehmen", hinweis = "", onZurueck = null, onWeiter = null, weiter = "", frist = null, zwei = null, leise = false, dazu = "", knoepfe = null }) {
  if (!sicht) return null;
  if (sicht.art === "rechnet") return (<>
    <style>{CSS}</style>
    <div className="zfg no-print" data-anker="zwilling.folgen" data-art="rechnet" data-geste={geste} role="status">{tt("Der Zwilling rechnet, was das auslöst …")}</div>
    {mehr ? <div className="zfg-mehr">{mehr}</div> : null}
  </>);
  if (sicht.art === "ruhig") return (<>
    <style>{CSS}</style>
    <div className="zfg no-print" data-anker="zwilling.folgen" data-art="ruhig" data-geste={geste} data-ton={sicht.ton || undefined} role="status">
      <LinienIcon name={sicht.ton === "nein" ? "alert" : "check"} size={18} /><span>{tt(sicht.satz)}</span>
      {onNehmen ? <div className="zfg-tun"><button type="button" className={leise ? "btn-ghost" : "btn-prim"} data-lang="" data-geste="folgen-uebernehmen" onClick={onNehmen}>{tt(nehmenText)}</button>{hinweis ? <p className="zfg-hinweis" role="alert">{tt(hinweis)}</p> : null}</div> : null}
    </div>
    {mehr ? <div className="zfg-mehr">{mehr}</div> : null}
  </>);
  const zeilen = (plan && plan.zeilen) || [], klaeren = (plan && plan.klaeren) || [];
  const tun = <div className="zfg-tun">
    {knoepfe}
    {onNehmen && sicht.loesung.da ? <button type="button" className="btn-prim" data-lang={nehmenText.length > 14 ? "" : undefined} data-geste="folgen-uebernehmen" onClick={onNehmen}>{tt(nehmenText)}</button> : null}
    {hinweis ? <p className="zfg-hinweis" role="alert">{tt(hinweis)}</p> : null}
    {!onNehmen && onWeiter && weiter === "frist" && frist ? <label className="zfg-frist" data-anker="zwilling.folgen.frist">{tt("Bis wann?")} <DatumFeld className="inp w-datum" value={frist.wert} onChange={(e) => frist.onWert(e.target.value)} /></label> : null}
    {!onNehmen && onWeiter && sicht.loesung.da ? <button type="button" className="btn-prim" data-geste="folgen-weitergeben" disabled={weiter !== "" && weiter !== "frist"} title={weiter === "gegeben" ? tt("Liegt schon bei der Einsatzleitung.") : weiter !== "" && weiter !== "frist" ? tt("Wird gerade weitergegeben.") : undefined} onClick={onWeiter}>{tt(weiter === "gegeben" ? "Bei der Einsatzleitung" : weiter === "frist" ? "An Einsatzleitung geben" : "An die Einsatzleitung geben")}</button> : null}
    {onAuf ? <button type="button" className="btn-ghost" aria-expanded={auf} data-geste="folgen-ansehen" onClick={onAuf}>{auf ? tt("Schließen") : tt("Ansehen")}</button> : null}
    {onStadt ? <button type="button" className="btn-ghost" data-geste="folgen-stadt" onClick={onStadt}>{tt("Im Zwilling öffnen")}</button> : null}
    {onZurueck ? <button type="button" className="btn-ghost" data-geste="folgen-zurueck" onClick={onZurueck}>{tt("Rückgängig")}</button> : null}
  </div>;
  const blatt = auf && amTelefon();
  const satz = <div className="zfg-satz" role="status">
    {fall ? <span className="zfg-fall">{tt(fall)}</span> : null}<span className="zfg-zahl">{sicht.zahl}</span>
    <span className="zfg-was">{tt(sicht.was)}. {sicht.loesung.personen ? null : sicht.loesung.da ? <b>{tt(sicht.loesung.satz)}{dazu ? ` ${tt(dazu)}` : ""}</b> : tt(sicht.loesung.satz)}</span>
    {sicht.loesung.personen ? <ul className="zfg-je" data-anker="zwilling.folgen.personen">{sicht.loesung.personen.map((p) => <li key={p.name}><b>{p.name}</b>: {tt(p.text)}</li>)}{sicht.loesung.satz ? <li>{tt(sicht.loesung.satz)}</li> : null}</ul> : null}
    {zwei ? <ol className="zfg-zwei" data-anker="zwilling.folgen.zwei">{zwei.map((x) => <li key={x}>{tt(x)}</li>)}</ol> : null}
  </div>;
  const detail = auf ? <div className="zfg-auf" data-anker="zwilling.folgen.auf">
    {zeilen.length > 0 && <><h4>{tt("Die Lösung, Schritt für Schritt")}</h4><ul>{zeilen.map((z) => (
      <li key={z.id}><span className="zfg-wann">{[z.tag, z.zeit].filter(Boolean).join(" · ")}</span><span>{z.ort}</span>
        <span><span className="zfg-wer">{z.wer}</span> {z.tut.map((x) => tt(x)).join(" · ")}</span></li>))}</ul></>}
    {klaeren.length > 0 && <><h4>{tt("Noch zu klären")}</h4>{klaeren.map((k, i) => <p key={i}>{tt(k.text)}</p>)}</>}
    {sicht.teile.length > 0 && <><h4>{tt("Was das auslöst")}</h4><ul>{sicht.teile.map((t) => (
      <li key={t.key} data-bedingung={t.key}><span className="zfg-label">{tt(t.label)}</span><span>{tt(t.text)}</span></li>))}</ul></>}
    {sicht.wer.length > 0 && <><h4>{tt("Wer davon erfährt")}</h4>{sicht.wer.map((t, i) => <p key={i}>{tt(t)}</p>)}</>}
    {sicht.kosten ? <><h4>{tt("Kosten")}</h4><p data-anker="zwilling.folgen.kosten">{tt(sicht.kosten)}</p></> : null}
    {sicht.nichtGelesen.length > 0 && <p className="zfg-leise">{tt("Nicht gelesen")}: {sicht.nichtGelesen.map((x) => tt(x)).join(", ")}. {tt("Die Rechnung gilt ohne sie.")}</p>}
    <p className="zfg-leise">{tt("Gerechnet, nicht ausgeführt. Du entscheidest.")}</p>
    {tun}
    {mehr ? <div className="zfg-mehr">{mehr}</div> : null}
  </div> : null;
  return (<>
    <style>{CSS}</style>
    <section className="zfg no-print" data-anker="zwilling.folgen" data-art="folgen" data-geste={geste} aria-label={tt("Was das auslöst")}>
      <div className="zfg-kopf">
        {satz}
        {auf && !blatt ? null : tun}
      </div>
      {blatt ? <Blatt kopf={satz} onZu={onAuf}>{detail}</Blatt> : detail}
    </section>
  </>);
}

/**
 * @param geste   un nom de ereignis.js#GESTEN ; `daten` : ce que l'écran tient déjà (antrag …)
 * @param still   dans une liste (une ligne par carte) : seulement quand le geste touche quelque chose ; ni « rechnet », ni « nichts betroffen »
 * @param sonst   la phrase quand le moteur ne lit pas le geste (ligne demandée par un clic) ; sans elle : silence
 * @param kette   Anträge : « Übernehmen » devient « Genehmigen und Ersatz übernehmen » (kette.js) ; sans bouton du geste à côté : la feuille seule, comme avant
 * @param onZurueck  un geste déjà fait (l'heure d'une Schicht) : le bouton « Rückgängig » de l'écran, à côté de « Ansehen »
 * @param mehr    l'aperçu d'hier : montré seul tant que rien n'est lu, sous « Ansehen » ensuite. Rien n'est perdu.
 * @param rechnen, uebergeben, oeffnen, rechte, preis   portes de banc (défaut : rechnen.js, chargé à la demande)
 */
export default function FolgenVorGeste({ geste, daten, mehr = null, still = false, sonst = "", kette = false, onZurueck = null, weitergeben = null, fristPflicht = null, toast = () => {}, rechnen = null, uebergeben = null, oeffnen = null, rechte = null, preis = null, jetzt = null }) {
  const R = useMemo(() => rechte || rechteJetzt(), [rechte]);
  const q = useMemo(() => (R.lesen ? ereignisseAus(geste, daten) : null), [R.lesen, geste, daten]);
  const schluessel = gesteSchluessel(q);
  const [erg, setErg] = useState({ k: "", e: undefined }), [auf, setAuf] = useState(false), [weiter, setWeiter] = useState(""), [fristWert, setFristWert] = useState(""), [hinweis, setHinweis] = useState(""), lauf = useRef(0);
  useEffect(() => {
    if (!schluessel) return undefined;
    const nr = ++lauf.current; let lebt = true;
    const los = async () => {
      try {
        const M = rechnen ? null : await import("./rechnen.js"), f = rechnen || M.folgenRechnen;
        const [e, geld] = await Promise.all([f(q.ereignisse, jetzt == null ? {} : { jetzt }), geldVon(R.profil)]);
        const bett = e && geld ? await (preis || (M || await import("./rechnen.js")).bettJeNacht)() : null;
        const stadt = !e || !q.ziel ? false : oeffnen ? true : await stadtDa(R.profil);
        if (lebt && nr === lauf.current) setErg({ k: schluessel, e: e ? { ...e, geld, bett, stadt, wer: q.ereignisse.every((x) => x && x.personId) ? q.wer || "" : "" } : null });
      } catch (e) { console.warn("[folgen] nicht gerechnet", e); if (lebt && nr === lauf.current) setErg({ k: schluessel, e: null }); }
    };
    const halt = imLeerlauf(los, 1500);   // après l'affichage : le bouton du geste est déjà là
    return () => { lebt = false; if (typeof halt === "function") halt(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [schluessel, rechnen, jetzt]);
  // la note (« Grund angeben ») s'en va dès que la personne écrit
  useEffect(() => { if (!hinweis) return undefined; const weg = () => setHinweis(""); document.addEventListener("input", weg, { once: true }); return () => document.removeEventListener("input", weg); }, [hinweis]);
  const e = erg.k === schluessel ? erg.e : undefined;
  // was heute schon läuft, rechnet der Motor nicht : darunter sucht der Zwilling für den Rest und gibt es mit einem Druck als Aufgabe weiter
  const laeuft = useMemo(() => (e ? laeuftSchon(q && q.ereignisse, e.stand && e.stand.weeks, e.stand && e.stand.sd && e.stand.sd.mitarbeiter, jetzt == null ? undefined : jetzt) : []), [e]);   // eslint-disable-line react-hooks/exhaustive-deps -- die Geste gehört zur Rechnung (`schluessel`)
  const rest = useMemo(() => (loestAllesAn() ? laeuft.filter((x) => x.ding) : []), [laeuft]);
  const sicht = useMemo(() => {
    const x = e ? folgenSicht(e.r, { geld: e.geld, bettJeNacht: e.bett, titelVon: e.titelVon || ((o) => o.titel), wer: e.wer || "" }) : null; if (!x || x.art !== "ruhig" || !/^Keine geplante/.test(x.satz)) return x;
    const satz = laeuftSatz(laeuft, rest.length > 0); return satz ? { ...x, satz, laeuft: true } : x;
  }, [e]);   // eslint-disable-line react-hooks/exhaustive-deps -- die Geste gehört zur Rechnung (`schluessel`)
  const planRoh = useMemo(() => (e && sicht && sicht.art === "folgen" && sicht.loesung.da ? besterPlanSicht(e.r, { name: namenAus(e.stand), fahrzeug: fahrzeugeAus(e.stand), titelVon: e.titelVon || ((o) => o.titel) }) : null), [e, sicht]);
  const zeileWeg = geste === "person_weg" && !!daten && daten.platz === false, ohnePlatz = zeileWeg && !(daten.plaetze && daten.tage.every((d) => daten.plaetze[d]));   // la ligne est supprimée : la feuille la rend avec sa fonction ; fonction inconnue : à la main
  // retirée du Kasten, pas absente : « Zuerst die Abwesenheit eintragen » ne se dit pas
  const ohneAbwesenheit = geste === "person_weg" || geste === "bestaetigung" || geste === "praesenz_fehlt";   // un refus n'est pas une absence non plus
  const plan = useMemo(() => (planRoh && ohneAbwesenheit ? { ...planRoh, klaeren: (planRoh.klaeren || []).filter((x) => !/^Zuerst die Abwesenheit/.test(String((x && x.text) || ""))).concat(ohnePlatz ? [{ text: "Die Personenzeile ist gelöscht. Für den Ersatz im Kasten zuerst „+ Mitarbeiter“ wählen." }] : []) } : planRoh), [planRoh, ohneAbwesenheit, ohnePlatz]);
  // « Übernehmen » seulement quand l'app sait inscrire la solution elle-même (un remplaçant, un véhicule) ; « Bett suchen » reste un pas à faire, dit sous « Ansehen »
  const kann = useMemo(() => { try { return !ohnePlatz && !(geste === "schicht_absagen" && !(daten && daten.vorher)) /* pas encore annulée : l'équipe est encore prise */ && !!(plan && plan.art === "besser" && gesteAus(e.r, plan, { ruf: "probe" })); } catch { return false; } }, [e, plan, ohnePlatz, geste, daten]);
  const mitKette = kette && (geste === "bestaetigung" ? !!(daten && Array.isArray(daten.einsaetze) && daten.einsaetze.length) : (geste === "urlaub" || geste === "krank") && !!(daten && daten.antrag && daten.antrag.id != null));
  const bauen = () => {
    let g = plan && plan.art === "besser" ? gesteAus(e.r, plan, { ruf: `folgen-${Date.now()}` }) : null;
    g = mitAusfall(g, e.r, namenAus(e.stand), (e.stand && e.stand.weeks) || []);
    if (g && zeileWeg) g.schichten = (g.schichten || []).map((x) => { const d = daten.tage.find((t) => x.id === `${daten.woche}|${daten.block}|${t}`); return d === undefined ? x : { ...x, platzWeg: [daten.plaetze[d]] }; });
    return g;
  };
  // « Der Zwilling löst » : le chemin est prêt avant l'appui (direkt.js) ; pas prêt, ou clé éteinte : la feuille
  const gDirekt = useMemo(() => { try { const g = kann && R.nehmen && !uebergeben ? bauen() : null; return g && (mitKette || ohneAbwesenheit) ? ohneAbwesenheitSchritt(g) : g; } catch { return null; } }, [e, plan, kann, R.nehmen, geste, daten]);   // eslint-disable-line react-hooks/exhaustive-deps
  // wer nicht planen darf : der Vorschlag mit seinem Namen, und seine Frist ist der Tag der ersten Schicht, um die es geht ; so genügt ein Druck
  const vorschlag = useMemo(() => { if (!R.vorschlag) return null; try { const g = plan && plan.art === "besser" ? bauen() : null, l = g ? g.schichten || [] : [], n = [...new Set(l.flatMap((x) => (x.personen || []).map((y) => y.name)))]; return { text: `${n.length ? `${tt("Vorschlag")}: ${namenWort(n)}. ` : ""}${tt(ENTSCHEIDET)}`, frist: l.map((x) => tagDerSchicht(x.id, (e.stand && e.stand.weeks) || [])).filter(Boolean).sort()[0] || "" }; } catch { return null; } }, [e, plan, R.vorschlag]);   // eslint-disable-line react-hooks/exhaustive-deps
  // eine zweite Absage in derselben Schicht : nach der Zeile gelesen, sie hält nichts auf
  const [auch, setAuch] = useState({ e: null, satz: "" });
  useEffect(() => { const ids = e && plan && plan.art === "besser" && loestAllesAn() ? [...new Set(((e.r && e.r.schichten) || []).filter((x) => x && (x.verloren || []).length).map((x) => x.schichtId))] : []; if (!ids.length) return undefined; let lebt = true;
    import("./ersatzLoesen.js").then((M) => M.auchAbgelehnt(ids, q.ereignisse.map((x) => x && x.personId), e.stand.weeks, jetzt == null ? {} : { jetzt })).then((satz) => { if (lebt) setAuch({ e, satz }); }, (f) => console.warn("[folgen] Absagen nicht gelesen", f)); return () => { lebt = false; }; }, [e, plan]);   // eslint-disable-line react-hooks/exhaustive-deps
  const weg = useWeg(e, gDirekt, true), getan = useGetan(schluessel);
  if (!q) return mehr;                                             // geste inconnu, ou pas le droit de lire le plan : l'écran d'hier
  if (getan) return <Getan id={schluessel} x={getan} geste={geste} mehr={mehr} />;
  if (e === undefined) return still ? mehr : <FolgenZeile sicht={{ art: "rechnet" }} geste={geste} mehr={mehr} />;
  if (!sicht && sonst && !still) return <FolgenZeile sicht={{ art: "ruhig", satz: sonst }} geste={geste} mehr={mehr} />;   // demandé par un clic : une réponse, même « pas lu »
  if (!sicht || (still && sicht.art === "ruhig" && !sicht.laeuft)) return mehr;                                         // pas lu, ou refusé par le moteur : l'écran d'hier, rien d'inventé
  const nehmen = async (ev) => {
    const stelle = mitKette ? gesteStelle(ev && ev.currentTarget, geste) : null, knopf = stelle ? stelle.knopf : null;
    if (stelle && stelle.gesperrt) { setAuf(false); setHinweis(stelle.gesperrt); return; }
    setHinweis("");
    const g = bauen(); if (!g) { setAuf(true); toast(tt("Diese Lösung kann die App nicht selbst eintragen. Die Schritte stehen unter „Ansehen“."), "err"); return; }
    try {
      const f = uebergeben || (await import("./rechnen.js")).folgenUebergeben;
      if (knopf) {   // la chaîne : le geste d'abord (son bouton, ses questions), la feuille de la solution dès qu'il est dans l'app
        const ort = globalThis.location ? globalThis.location.pathname : "", fest = daten;
        const istDa = await gesteIstDa(geste, fest, (g.schichten || []).map((x) => x.id));
        const antragId = geste === "urlaub" && daten && daten.antrag ? daten.antrag.id : null; leiseAn(antragId); knopf.click();
        const k = await nachGeste({ takt: 1500, istDa, bleibt: () => !globalThis.location || globalThis.location.pathname === ort,
          dann: () => weg ? direktTun({ id: schluessel, weg, danach: antragId != null && !weg.rest ? () => freigabeMitErsatz({ antragId, schichten: weg.g.schichten, wer: verlaufAkteur() || {}, schreibRechte: schreibRechteAktuell() }) : null, vorab: geste === "bestaetigung" ? "Absage eingetragen" : geste === "krank" ? "Krankmeldung bestätigt" : "Urlaub genehmigt" }) : f({ ...ohneAbwesenheitSchritt(g), titel: `${tt("Ersatz")}: ${plan.titel}`.slice(0, 120) }) });
        const gesagt = leiseAus(antragId); if (k.art !== "offen" || !k.wert || k.wert.ok === false || (weg && weg.rest)) for (const [t, art] of gesagt) toast(t, art);   // kein Ersatz : was die Kette verschwiegen hat, gilt
        if (k.art === "offen" && !k.wert) toast(tt(geste === "bestaetigung" ? "Eingetragen. Der Ersatz lässt sich hier gerade nicht übernehmen: er steht in der Einsatzsteuerung." : "Genehmigt. Der Ersatz lässt sich hier gerade nicht übernehmen: er steht in der Einsatzsteuerung."), "err");
        return;
      }
      if (weg) { await direktTun({ id: schluessel, weg }); return; }
      if (!(await f({ ...(ohneAbwesenheit ? ohneAbwesenheitSchritt(g) : g), titel: `${tt("Ersatz")}: ${plan.titel}`.slice(0, 120) }))) toast(tt("Übernehmen ist hier gerade nicht möglich. Der Plan bleibt, wie er ist."), "err");
    } catch (x) { toast(x && x.message ? x.message : String(x), "err"); }
  };
  // le profil n'écrit pas au plan : la solution part comme Aufgabe à la Einsatzleitung (les règles des Aufgaben jugent ; aucun droit n'est changé)
  const geben = async () => {
    const aufgabe = aufgabeAus({ sicht, plan, fall: q.fall || "", wer: verlaufAkteur() || {}, schluessel, frist: fristWert || (vorschlag && vorschlag.frist) || "" });
    // une Aufgabe confiée à un autre service demande une Frist (règle des Aufgaben) : elle est SAISIE ici, jamais déduite
    if (weiter !== "frist" && await fristNoetig(aufgabe, fristPflicht)) { setWeiter("frist"); return; }
    if (weiter === "frist" && !fristWert) { toast(tt("Bitte zuerst sagen, bis wann."), "err"); return; }
    setWeiter("laeuft");
    const r = await (weitergeben || anEinsatzleitung)(aufgabe);
    if (r.ok) { setWeiter("gegeben"); toast(tt("Die Einsatzleitung hat den Vorschlag als Aufgabe.")); } else { setWeiter(fristWert ? "frist" : ""); toast(r.grund, "err"); }
  };
  const stadt = async () => {
    try {
      const f = oeffnen || (await import("../planspielFassung/josan/oeffnen.js")).stadtOeffnen;
      if (!f(q.ziel)) toast(tt("Der Digitale Zwilling lässt sich gerade nicht öffnen."), "err");
    } catch (x) { toast(x && x.message ? x.message : String(x), "err"); }
  };
  // une seule voix par Antrag : quand cette ligne dit les suites, l'ancien panneau « Auswirkungen » de la même demande se retire (il reste dans le code, clé éteinte : intact)
  const restHier = rest.length ? <HierWennNah ursache="person" dinge={rest.map((x) => x.ding)} satz={sicht.laeuft ? "" : laeuftWort(rest)} titel="Schicht nicht besetzt" ort={rest[0].bau} /> : null;
  const altWeg = sicht.art === "folgen" && daten && daten.antrag && daten.antrag.id != null ? <style>{`[data-anker="einsatzleiter-antr-krank-decider"][data-id=${JSON.stringify(String(daten.antrag.id))}]{display:none}`}</style> : null;
  return <>{altWeg}<FolgenZeile onWeiter={!R.nehmen && plan && plan.art === "besser" ? geben : null} weiter={weiter} frist={{ wert: fristWert, onWert: setFristWert }} onZurueck={onZurueck} hinweis={hinweis} nehmenText={mitKette ? (geste === "bestaetigung" ? "Ablehnen und Ersatz übernehmen" : "Genehmigen und Ersatz übernehmen") : wegWort(weg).nehmenText || "Übernehmen"} dazu={[wegWort(weg).dazu || (vorschlag && vorschlag.text) || "", auch.e === e ? auch.satz : ""].filter(Boolean).join(" ")} sicht={sicht} plan={plan} geste={geste} fall={q.fall || ""} auf={auf} onAuf={() => setAuf(!auf)} mehr={sicht.art === "ruhig" ? null : mehr /* rien de touché : l'aperçu d'hier dirait la même chose une deuxième fois */}
    onNehmen={R.nehmen && kann ? nehmen : null} onStadt={e.stadt ? stadt : null} />{restHier}</>;
}

/** « Le geste est-il dans l'app ? » : relu là où l'app l'écrit, jamais une copie en mémoire. */
async function gesteIstDa(geste, daten, ids) {
  if (geste !== "bestaetigung") { const ST = await import("../../lib/storage.js"); return async () => antragGenehmigt({ antraege: await ST.sGet("state:antraege", null) }, daten.antrag.id); }
  const [R, LG, AS] = await Promise.all([import("../bestaetigung/repository.js"), import("../bestaetigung/logic.js"), import("../v2/anschluss/appStand.js")]), tag = String(daten.einsaetze[0].weekTag || ""), ziel = ersetzteEinsaetze(daten.einsaetze, ids);
  return async () => {
    const w = ((AS.appStand() || {}).weeks || []).find((x) => x && String(x.tag) === tag); if (!w) return false;
    const { conf, conf2 } = await R.bestaetigungRepository.list(tag); return alleAbgelehnt(LG.wochenStatus(w, conf, conf2), ziel);
  };
}
/** Qui voit les montants : la règle de la ville (direkt/ich.js), chargée à la demande. Profil inconnu : non. */
export async function geldVon(profil) { try { return (await import("../zwillingNeu/entscheidung/anschluss.js")).geldSicht(profil) === true; } catch { return false; } }
/** Qui ouvre la ville : la règle de son bouton (josan/oeffnen.js#stadtZeigen). Pas lu : pas de bouton. */
async function stadtDa(profil) { try { return (await import("../planspielFassung/josan/oeffnen.js")).stadtZeigen(profil) === true; } catch { return false; } }
