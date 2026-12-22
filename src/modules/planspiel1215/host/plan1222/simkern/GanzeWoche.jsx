// ============================================================
//  PLANSPIEL · PLAN 1222 · SIMKERN — « Geht die ganze Woche auf? » et « Heute noch rot », « Auffällig », sous la ville (place unter_kette).
//  Affiche wochenbild.js ; calcule après le rendu, une fois par lecture de l'app, puis chaque quart d'heure. N'écrit rien.
// ============================================================
import { useEffect, useState } from "react";
import { Teil, Liste, Zeile, Zahl, Knopf, Gesten, Zeichen, Laden, Leer } from "../design/Bauteile.jsx";
import { appStandAbonnieren, appStandVersion } from "../../../../v2/anschluss/appStand.js";
import { aktuellerLeser } from "../../../../v2/anschluss/sicht.js";
import { eingangAusApp } from "./eingang.js";
import { wochenbildRechnen } from "./wochenbild.js";
import { belegeLeser } from "./auffaellig.js";

const KURZ = 4;
const NEBEN = { display: "flex", flexWrap: "wrap", gap: "0.75rem 2.5rem" };
const ORT = { gut: ["ok", "besetzt"], loesbar: ["spaet", "lösbar"], offen: ["blockiert", "offen"] };
function Mehr({ zeilen, name, malen }) {
  const [alle, setAlle] = useState(false), kurz = alle ? zeilen : zeilen.slice(0, KURZ);
  return <><Liste name={name}>{kurz.map(malen)}</Liste>{zeilen.length > KURZ ? <Gesten><Knopf aria-expanded={alle} onClick={() => setAlle(!alle)}>{alle ? "Weniger zeigen" : `Alle ${zeilen.length} zeigen`}</Knopf></Gesten> : null}</>;
}

export function WocheTeil({ w }) {
  if (!w.gelesen) return <Teil titel="Geht die ganze Woche auf?"><p>{w.grund}</p></Teil>;
  const orte = w.baustellen.filter((b) => b.zustand !== "gut");
  return <Teil titel="Geht die ganze Woche auf?">
    <p><Zeichen zustand={w.zustand} /> {w.satz}</p>
    <div style={NEBEN}><Zahl name="Stunden bis Sonntag" wert={w.zahlen.gesamt} /><Zahl name="Davon offen" wert={w.zahlen.offenHeute} /><Zahl name="Offen mit dem Plan" wert={w.zahlen.offenDanach} /></div>
    {w.engpaesse.length ? <Liste name="Was auch mit dem Plan fehlt">{w.engpaesse.map((e) => <Zeile key={e.art} zustand="blockiert" name={e.text} />)}</Liste> : null}
    {orte.length ? <Mehr name="Baustellen mit offenen Stunden" zeilen={orte} malen={(b) => <Zeile key={b.baustelle} zustand={ORT[b.zustand][0]} name={b.baustelle} neben={b.gruende.join(". ")} wert={`${b.stunden.offenHeute} ${ORT[b.zustand][1]}`} />} /> : null}
    {w.doppelt.length ? <Liste name="Zweimal zur gleichen Zeit im Plan">{w.doppelt.map((d, i) => <Zeile key={i} zustand="blockiert" name={`${d.name} steht zweimal zur gleichen Zeit im Plan`} neben={d.schichten.join(" und ")} />)}</Liste> : null}
    {w.plan ? <><h4>Der Plan: {w.plan.titel}</h4><Mehr name="Schritte des Plans" zeilen={w.plan.schritte} malen={(s, i) => <Zeile key={i} zustand={s.zuBestaetigen.length ? "spaet" : "neutral"} name={s.wer ? `${s.wer}: ${s.text}` : s.text} neben={s.zuBestaetigen.length ? `Noch zu bestätigen: ${s.zuBestaetigen.join(", ")}` : null} />} /></> : null}
    {w.nichtGelesen.includes("Mitarbeiter-Dokumente") ? <p>Die Nachweise der Mitarbeiter sind hier nicht lesbar. Es kann mehr offen sein.</p> : null}
    {w.nichtGelesen.length ? <p className="psd-quelle">Nicht gelesen: {w.nichtGelesen.join(", ")}.</p> : null}
  </Teil>;
}
export function HeuteTeil({ h }) {
  if (h === undefined) return <Teil titel="Heute noch rot"><Laden>Wird gerechnet …</Laden></Teil>;
  if (!h) return null;
  return <Teil titel="Heute noch rot">
    {h.punkte.length ? <Mehr name="Was heute rot wird" zeilen={h.punkte} malen={(p) => <Zeile key={p.id} zustand={p.schonRot ? "blockiert" : "spaet"} name={p.wo ? `${p.titel}: ${p.wo}` : p.titel} neben={[p.text, p.geste].filter(Boolean).join(" ")} wert={p.wann} />} /> : <p>Keine Schicht von heute ist rot.</p>}
    {h.nichtGelesen.length ? <p className="psd-quelle">Nicht gelesen: {h.nichtGelesen.join(", ")}.</p> : null}
  </Teil>;
}

const datum = (iso) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}`;
export function AuffaelligTeil({ a }) {
  if (a === undefined) return <Teil titel="Auffällig"><Laden>Wird gelesen …</Laden></Teil>;
  if (!a.gelesen) return <Teil titel="Auffällig"><p>{a.grund}</p></Teil>;
  return <Teil titel="Auffällig">
    {a.punkte.length ? <Mehr name="Tankbelege zum Prüfen" zeilen={a.punkte} malen={(p) => <Zeile key={p.id} zustand="spaet" name={p.wer ? `${p.titel} (${p.wer})` : p.titel} neben={p.text} />} />
      : <p>{a.geprueft ? "Bei den geprüften Tankbelegen ist nichts auffällig." : "In den gelesenen Wochen gibt es keinen Tankbeleg, der sich prüfen lässt."}</p>}
    <p className="psd-quelle">{a.geprueft === 1 ? "1 Tankbeleg" : `${a.geprueft} Tankbelege`} seit {datum(a.seit)} mit dem Wochenplan verglichen{a.ungeprueft.length ? `. Nicht vergleichbar: ${a.ungeprueft.join(", ")}` : ""}. Ist-Zeiten werden hier nicht geprüft.</p>
  </Teil>;
}

export default function GanzeWoche({ eingang = eingangAusApp, leser = aktuellerLeser, belege = belegeLeser }) {
  const [version, setVersion] = useState(appStandVersion), [viertel, setViertel] = useState(0), [bild, setBild] = useState(null), [fehler, setFehler] = useState(false);
  useEffect(() => appStandAbonnieren(() => setVersion(appStandVersion())), []);
  useEffect(() => { const t = setInterval(() => setViertel((x) => x + 1), 900000); return () => clearInterval(t); }, []);
  useEffect(() => {
    let lebt = true;
    const L = leser();
    wochenbildRechnen(eingang(), { leser: L, belege: belege(L), lebt: () => lebt, fertig: (b) => { if (lebt) { setFehler(false); setBild(b); } } }).catch((e) => { console.error(e); if (lebt) setFehler(true); });
    return () => { lebt = false; };
  }, [version, viertel, eingang, leser, belege]);
  if (fehler) return <Leer titel="Geht die ganze Woche auf?"><p>Das lässt sich gerade nicht rechnen.</p></Leer>;
  if (!bild) return <Teil titel="Geht die ganze Woche auf?"><Laden>Wird gerechnet …</Laden></Teil>;
  return <div data-simkern="woche"><WocheTeil w={bild.woche} />{bild.woche.gelesen ? <HeuteTeil h={bild.heute} /> : null}{"auffaellig" in bild ? <AuffaelligTeil a={bild.auffaellig} /> : null}</div>;
}
