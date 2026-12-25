// ============================================================
//  25.12.2026 · EIN DOSSIER, VOM PROBLEM BIS ZUM BEWEIS — seine Karte in Wilys Fenster. Schalter zwilling:dossier_1225 (LadeInhalt.jsx lädt diese Datei nur dann).
//  Von oben nach unten : worum es geht, was gewählt ist, was der Druck bewirkt, EIN Knopf. Danach steht an derselben Stelle der Beweis, in einer Zeile.
//  Das Dossier ist das gemeinsame (dossierSpeicher1225.js) : wer hier einen Tag abwählt, sieht das in der Stadt und in Smart. Geschrieben wird nur über Loesungen.jsx.
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import ImZwilling from "../../../components/loesen/ImZwilling.jsx";
import Loesungen from "../../../components/loesen/Loesungen.jsx"; import LnStand from "../../zwillingNeu/mein/LnStand1225.jsx";
import { dossierLoesen, dossierWahl } from "../../../lib/zwilling/dossier1225.js";
import { dossierAbonnieren, dossierLesen, dossierMerken } from "../../../lib/zwilling/dossierSpeicher1225.js";
import { werJetzt } from "../../../lib/zwilling/loesen/ausfuehren.js";
import { dossierNachDruck, fristSatz } from "../../../lib/zwilling/problemDossier1225.js";
import { MODUS_WORT, alleLesbar, beweisZeile, dingZeile, gelesenZeile, liegtSatz, schonGedrueckt, tagNeu, uhr, wirkungenVon } from "./sicht.js";

const ZEIGT = 5, HAUS = { lesen: dossierLesen, merken: dossierMerken, hoeren: dossierAbonnieren, wer: werJetzt, lage: async (art, dinge) => { const L = await import("../../../lib/zwilling/loesen/beweis-leser.js"); return L.leserFuer(art, dinge) ? L.lageLesen(art, dinge) : null; } };

/** Das offene Dossier dieser Person, immer der Stand von jetzt. */
function useDossier(haus) {
  const lesen = () => JSON.stringify(haus.lesen(haus.wer())), [roh, setRoh] = useState(lesen);
  useEffect(() => haus.hoeren(() => setRoh(lesen())), [haus]);   // eslint-disable-line react-hooks/exhaustive-deps -- `lesen` liest nur `haus`
  return useMemo(() => JSON.parse(roh), [roh]);
}

/** Hat es inzwischen jemand gelöst ? Einmal in der Quelle nachgesehen, wenn der Fall aufgeht. `leute: []` : auch Fahrt und Bett aller in dieser Schicht (beweis-leser.js). → { lagen, um } oder null ; nicht gelesen oder kein Urteil : null, der Knopf bleibt. */
function useNachgesehen(haus, d) {
  const l = d && d.modus === "jetzt" ? d.dinge.filter((x) => x.gewaehlt) : [], fuer = l.length ? JSON.stringify([d.art, l.map((x) => x.id)]) : "", [r, setR] = useState({ fuer: "", lagen: null, um: "" });
  useEffect(() => {
    if (!fuer || !haus.lage) return undefined; let da = true;
    haus.lage(d.art, l.map((x) => ({ ...x, leute: [] }))).then((m) => { if (da && m) setR({ fuer, lagen: l.map((x) => m.get(x.id)), um: uhr(new Date().toISOString()) }); }).catch((e) => { console.warn("[dossier]", e && e.message); });
    return () => { da = false; };
  }, [fuer, haus]);   // eslint-disable-line react-hooks/exhaustive-deps -- `fuer` trägt die Sachen
  return r.fuer === fuer && r.lagen ? r : null;
}

/** Mehrere Sachen : jede lässt sich ab- und wieder anwählen. Eine : nur ihre Angaben. */
function Dinge({ d, onWahl, fertig = false }) {
  const [alle, setAlle] = useState(false), l = d.dinge.map(dingZeile), zeigt = alle || l.length <= ZEIGT + 1 ? l : l.slice(0, ZEIGT);
  if (l.length === 1) { const [z] = l, links = [z.name !== d.titel && z.name !== d.ort ? z.name : "", z.wo !== d.ort && z.wo !== d.titel ? z.wo : "", tagNeu(z, d.titel)].filter(Boolean).join(" · "); return links || z.rest ? <ul className="wpl-lade-fakten"><li>{links ? <b>{links}</b> : null}{z.rest ? <span>{z.rest}</span> : null}</li></ul> : null; }
  if (!alleLesbar(l)) return <ul className="wpl-lade-fakten"><li><b>{l.length} {tt("Sachen")}</b></li></ul>;
  return (
    <>
      <ul className="wpl-dos-dinge">
        {zeigt.map((z) => fertig ? <li key={z.id} className="wpl-dos-still"><b>{z.name || z.tag}</b><span>{[z.wo, z.name ? z.tag : "", z.rest].filter(Boolean).join(" · ")}</span></li> : <li key={z.id}><label data-wo={z.wo ? "" : undefined}><input type="checkbox" checked={z.an} disabled={d.modus !== "jetzt"} onChange={(e) => onWahl({ ding: { [z.id]: e.target.checked } })} /><b>{z.name || z.tag}</b><span>{[z.wo, z.name ? z.tag : "", z.rest].filter(Boolean).join(" · ")}</span></label></li>)}
      </ul>
      {l.length > zeigt.length ? <button type="button" className="wpl-lade-text" onClick={() => setAlle(true)}>{tt("Alle zeigen")} (+{l.length - zeigt.length})</button> : null}
    </>
  );
}

/** @param {function} p.onDa  (ja) : eine Karte steht da ; der Wirt nimmt dann seiner eigenen das Gold */
export default function DossierKarte({ onDa = null, onZu = null, haus = HAUS }) {
  const d = useDossier(haus), gelesen = useNachgesehen(haus, d), [hier, setHier] = useState(false), da = !!d; useEffect(() => { if (onDa) onDa(da); return () => { if (onDa) onDa(false); }; }, [da, onDa]);
  if (!d) return null;
  const wahl = (w) => { setHier(false); haus.merken(dossierWahl(d, w), haus.wer()); }, loesen = dossierLoesen(d), beweis = beweisZeile(d), gedrueckt = schonGedrueckt(d), frist = beweis || (loesen && !gedrueckt) ? "" : fristSatz(d.frist), liegt = liegtSatz(d);
  const nach = (r) => { setHier(!r.zurueckgenommen); const ohne = (ids) => haus.merken({ ...d, beweis: d.beweis.filter((b) => !ids.includes(b.ding)) }, haus.wer()); if (r.wiederOffen) ohne((r.nicht || []).map(([id]) => id)); else if (r.getan.length && !r.zurueckgenommen) haus.merken(dossierNachDruck(d, r), haus.wer()); else if (r.zurueckgenommen) ohne(r.getan); };
  const jetzt = gelesen && !hier ? gelesenZeile(d.art, gelesen.lagen, gelesen.um, gedrueckt) : null, schon = !!jetzt, knopfDa = loesen && !schon && (!gedrueckt || hier);   // gerade hier gedrückt : Loesungen zeigt sein Ergebnis und « Rückgängig » ; anderswo oder früher gedrückt : nur der Beweis
  return (
    <section className="wpl-lade-karte wpl-dos" aria-label={d.titel} data-anker="wily.lade.dossier" data-modus={d.modus}>
      <p className="wpl-lade-ueber">{tt("Offener Fall")}{d.ort && d.ort !== d.titel ? ` · ${d.ort}` : ""}</p><h3>{d.titel || d.ort}</h3>
      {MODUS_WORT[d.modus] ? <p className="wpl-dos-still">{tt(MODUS_WORT[d.modus])}</p> : null}
      <Dinge d={d} onWahl={wahl} fertig={schon} />
      {liegt ? <p className="wpl-dos-still">{liegt}</p> : null}{frist ? <p className="wpl-dos-still">{frist}</p> : null}
      {schon ? null : <LnStand loesen={loesen} klasse="wpl-dos-still" />}
      {beweis && !schon && !(hier && beweis.ton !== "ok") ? <p className="wpl-dos-beweis" role="status" data-ton={beweis.ton}><i aria-hidden="true" />{beweis.satz}</p> : null}
      {schon ? <p className="wpl-dos-beweis" role="status" data-ton={jetzt.ton}><i aria-hidden="true" />{jetzt.satz}</p> : null}
      {knopfDa && !(beweis && beweis.ton === "ok") ? <Loesungen ursache={loesen.ursache} dinge={loesen.dinge} einzeln wirkungen={wirkungenVon(d)} onErledigt={nach} sonst={<p className="wpl-dos-still">{tt("Hier kann dein Profil nichts ändern.")}</p>} /> : !loesen && d.modus === "jetzt" ? <p className="wpl-dos-still">{tt("Wähl mindestens eine Sache aus.")}</p> : null}
      <p className="wpl-lade-taten wpl-dos-taten"><ImZwilling loesen={loesen} titel={d.titel} ort={d.ort} zuerst={onZu} klasse="wpl-lade-text" /><button type="button" className="wpl-lade-text" data-anker="wily.lade.dossier-zu" onClick={() => haus.merken(null, haus.wer())}>{tt("Fall schließen")}</button></p>
    </section>
  );
}
