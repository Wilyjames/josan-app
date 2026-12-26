// ============================================================
//  25.12.2026 · DER ZWILLING LÖST · DIE KNÖPFE (CONTENU) — « il faut seulement qu'il appuie sur un bouton ». Vertrag : lib/zwilling/loesen/vertrag.js ; Zeichnung : modules/smart/loesen1224.css.
//  Bekommt { ursache, dinge, onErledigt } und sonst nichts : die Liste ist ihm fremd (dingVon.js macht aus einer Zeile diese zwei), so passt es in die Lage, in eine Antwort von Wily und auf jede Seite.
//   · Ein Druck führt aus, auf genau die Dinge dieses Drucks. Ein Feld nur, wo die Lösung eines braucht ; eine Rückfrage nur, wo der Vertrag sie nennt (`bestaetigen`).
//   · Danach steht an derselben Stelle, was getan ist (« 6 Personen erinnert, 23:12 »), mit « Rückgängig », wenn die Tür es kann ; was nicht ging, steht mit seinem Grund da und behält seine Knöpfe.
//   · Die Rechte liest ausfuehren.js noch einmal ; die Türen kommen erst beim Druck.
//  Der Schalter (schalter.js#loestAn) steht bei dem, der das hier hinsetzt : ohne Lösung zeichnet es nichts, dann bleibt der Knopf von gestern.
// ============================================================
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import VorschlagMarke from "../../modules/gemeinsam/VorschlagMarke1226.jsx"; import { NICHTS_GETAN, PLAN_UNVERAENDERT, alsVorschlag } from "../../lib/zwilling/alsVorschlag1226.js"; import { tt } from "../../i18n.js";
import { berlinTag } from "../../lib/dates.js";
import { useWerDaZeichen } from "../../lib/verfuegbarkeit/zeichen1226.js";
import { ausfuehren, machbarLesen, wahlLesen, werJetzt, wissenLesen, zuruecknehmen } from "../../lib/zwilling/loesen/ausfuehren.js";
import { knoepfeFuer, loesungenFuer, loesungMit } from "../../lib/zwilling/loesen/register.js";
import { druckMerken, druckPlan, druckVergessen, druckZurueck, merkzettel, speicherWarten } from "../../lib/zwilling/loesen/gelernt-speicher.js";
import { dingeRein } from "../../lib/zwilling/loesen/vertrag.js";
import { relaisLesen, relaisSatz } from "../../lib/zwilling/loesen/relais.js";
import { mitGemeint } from "../../lib/zwilling/loesen/meldung.js";
import { bilanz } from "../../lib/zwilling/bilanz1225.js";
import DatumFeld from "../DatumFeld.jsx"; import ZeitFeld from "../ZeitFeld.jsx"; import JosanWahl from "../../modules/gemeinsam/JosanWahl.jsx";
import { ersatzGrund } from "../../lib/zwilling/loesen/u-ersatz.js"; import DossierStand from "./DossierStand.jsx"; import { dossierAn } from "./schalter.js";
import { beweisLegen, beweisNeu, beweisWeg, einmalDruecken, erledigtAbonnieren, erledigtLegen, erledigtLesen, laeuftHier, laeuftSetzen, schluessel, weiterLegen, weiterLesen, wiederSatz } from "./erledigt.js";
import WoWeiter from "./WoWeiter.jsx"; import Beweis, { Schritte } from "./Beweis.jsx";
import "../../modules/smart/loesen1224.css"; import "./loesungen.css";

/** So viele Vorschläge stehen als Knöpfe da : ein Tipp, fertig ; darüber eine Auswahlliste. */
const WAHL_KNOEPFE = 8;
/** So viele andere Wege stehen offen da ; sind es mehr, zeigt « Mehr » den Rest. */
const ANDERE = 3;
const TUEREN = { ausfuehren, zuruecknehmen, wahlLesen, werJetzt, wissenLesen, machbarLesen, relaisLesen };
const PANNE = "Das hat nicht geklappt. Ob etwas geschrieben ist, steht nach dem Neuladen hier.";
const vorher = (f) => (f.art === "tag" && f.vor === "heute" ? berlinTag(new Date()) : f.vor == null ? "" : String(f.vor));
/** Mehrere Felder gehen als { id: Wert }, ein einzelnes als bloßer Wert (ausfuehren.js). */
const eingabeVon = (k, w, mehrere) => (!(k.eingabe || []).length ? "" : mehrere ? w : w[k.eingabe[0].id]);

/** Ein Feld, wie der Vertrag es nennt. */
function Feld({ f, wert, setzen, wahl }) {
  const p = { className: "inp", value: wert, onChange: (e) => setzen(e.target.value) };
  return (
    <label>{tt(f.wort)}
      {f.art === "tag" ? <DatumFeld {...p} /> : f.art === "uhrzeit" ? <ZeitFeld {...p} /> : f.art === "zahl" ? <input inputMode="decimal" autoComplete="off" {...p} />
        : f.art === "wahl" ? <JosanWahl {...p} className="inp" aria-label={tt(f.wort)} disabled={!wahl}><option value="">{wahl ? tt("Bitte wählen") : tt("Wird geladen …")}</option>{(wahl || []).map(([v, wort]) => <option key={v} value={v}>{wort}</option>)}</JosanWahl>
          : <textarea rows={2} {...p} />}
    </label>
  );
}

/** Was eine Lösung noch wissen will, bevor sie läuft. */
function Eingabe({ k, ursache, dinge, tueren, laeuft, los, zu }) {
  const [werte, setWerte] = useState(() => Object.fromEntries((k.eingabe || []).map((f) => [f.id, vorher(f)]))), [wahl, setWahl] = useState({}), kopf = useRef(null);
  const mehrere = useMemo(() => { const q = loesungMit(k.id, ursache, dinge, tueren.werJetzt()); return !!q && Array.isArray(q.loesung.eingabe); }, [k.id, ursache, dinge, tueren]);
  useEffect(() => { const x = kopf.current && kopf.current.querySelector("input, select, textarea, button"); if (x) x.focus(); }, []);
  useEffect(() => {
    let lebt = true;
    for (const f of (k.eingabe || []).filter((x) => x.art === "wahl")) Promise.resolve(f.wahl || tueren.wahlLesen({ ursache, loesung: k.id, feld: f.id, dinge })).then((l) => l || [], () => []).then((l) => { if (lebt) setWahl((w) => ({ ...w, [f.id]: l })); });
    return () => { lebt = false; };
  }, [k, ursache, dinge, tueren]);
  const F = k.eingabe || [], eins = F.length === 1 && F[0].art === "wahl" ? F[0] : null, liste = eins && wahl[eins.id], tippen = eins && (!liste || liste.length <= WAHL_KNOEPFE), geben = (w) => los(k, eingabeVon(k, w, mehrere));
  const abbrechen = <button type="button" className="loes-weg" disabled={laeuft} onClick={zu}>{tt("Abbrechen")}</button>;
  return (
    <form className="loes-feld" ref={kopf} aria-label={k.knopf} onSubmit={(e) => { e.preventDefault(); if (!laeuft) geben(werte); }}>
      <p className="loes-w">{k.bestaetigen && !F.length ? k.bestaetigen : k.wirkung}</p>
      {tippen ? (!liste ? <p className="loes-w" role="status">{tt("Wird geladen …")}</p> : !liste.length ? <p className="loes-w nein" role="status">{tt("Dafür gibt es gerade keine Auswahl.")}</p>
        : <div className="loes-wahl" role="group" aria-label={tt(eins.wort)}>{liste.map(([v, wort, grund]) => <button key={v} type="button" className="loes-weg" disabled={laeuft} aria-busy={laeuft || undefined} onClick={() => geben({ [eins.id]: String(v) })}><span>{wort}</span>{grund ? <small>{grund}</small> : null}</button>)}</div>)
        : F.length ? <div className="loes-paar">{F.map((f) => <Feld key={f.id} f={f} wert={werte[f.id]} wahl={wahl[f.id]} setzen={(v) => setWerte((w) => ({ ...w, [f.id]: v }))} />)}</div> : null}
      {k.bestaetigen && F.length ? <p className="loes-w">{k.bestaetigen}</p> : null}
      <div className="loes-haupt">{tippen ? null : <button type="submit" className="loes-ja" disabled={laeuft} aria-busy={laeuft || undefined}>{k.knopf}</button>}{abbrechen}</div>
    </form>
  );
}

/** Was nicht ging, je Grund, mit den Namen der Sachen (nie einer Nummer). */
function Offen({ nicht, dinge }) {
  const name = new Map(dinge.map((d) => [d.id, d.name || ""])), je = new Map(); for (const [id, grund] of nicht) je.set(grund, [...(je.get(grund) || []), name.get(id)].filter(Boolean));
  return <ul className="loes-offen">{[...je].map(([grund, l]) => { const n = [...new Set(l)]; return <li key={grund}>{n.length ? <><b>{n.slice(0, 3).join(", ")}{n.length > 3 ? ` +${n.length - 3}` : ""}</b>: </> : null}{grund}</li>; })}</ul>;
}

/**
 * @param {string}   p.ursache     eine Ursache aus vertrag.js#URSACHEN
 * @param {object[]} p.dinge       die Dinge dieser Stelle, mit den Nummern des Motors ; der Druck wirkt auf genau diese
 * @param {function} [p.onErledigt] ({ getan, nicht, text, zurueckgenommen? }) nach jedem Druck, auch wenn nichts ging
 * @param {boolean}  [p.klein]     für eine Zeile einer Liste : nur der wichtigste Knopf, klein, ohne Satz ; gibt es hier nur « Aufgabe an … », steht `sonst`
 * @param {string}   [p.kleid]     mit `klein` : die Klasse des Knopfs der Liste, in der er steht (« zn-knopf »), damit er wie seine Nachbarn aussieht
 * @param {boolean}  [p.ganz]      mit `klein` : das ganze Wort mit der Zahl, wo der Knopf für viele Sachen gilt
 * @param {*}        [p.sonst]     was steht, wenn der Vertrag hier keine Lösung hat (der Knopf von gestern)
 * @param {*}        [p.neben]     der Knopf der Seite in derselben Reihe : hinter den Lösungen ; gibt es hier nur « Aufgabe an … », steht er vorn und bleibt der erste Knopf
 * @param {string|{id: string, nr: *}} [p.druecken]  eine Lösung (`KNOPF.id`) ; mit `nr` ist jede neue Nummer ein neues « Ja » und darf nach einem Fehlschlag oder « Rückgängig » wieder drücken, nie solange das Ergebnis dasteht oder ein Druck läuft : dieser Knopf wird ohne Klick gedrückt, einmal je Nummer und Sachen (« Ja » zu Wily) ; mit Rückfrage oder Feld geht nur die Frage auf ; eine Lösung, die das Profil nicht hat : nichts
 * @param {string}   [p.zuerst]    die Lösung, die die Person gewählt hat (« nimm B » bei Wily) : sie ist der volle Knopf, mit ihrer Wirkung ; ohne sie gilt die erste des Vertrags
 * @param {boolean}  [p.einzeln]  ein offener Fall (wilyPlattform1224/DossierKarte.jsx) : zuerst die Wirkung, dann EIN Knopf ; die anderen Wege hinter « Andere Lösung »
 * @param {string[]} [p.einzelheiten] mit `einzeln` : die knappe Form (Chef, 25.12. : « premium même au tél ») : EIN Satz, was nach dem Druck geschieht ; der Rest und diese Zeilen stehen hinter « Einzelheiten », ein langer Knopf nimmt am Telefon sein kurzes Wort
 * @param {object}   [p.wirkungen] { [Lösung.id]: Satz } : die schon berechnete Wirkung geht dem allgemeinen Satz vor
 * @param {*}        [p.geht]      was schon gelesen ist (ausfuehren.js#machbarLesen) : eine Zeile, die selbst nichts liest, zeigt damit denselben ersten Knopf wie der Satz darüber
 * @param {object}   [p.tueren]    nur für Bänke
 */
export default function Loesungen({ ursache, dinge: roh, tueren = TUEREN, ...rest }) {
  const wer = tueren.werJetzt(), dinge = dingeRein(roh);
  return <Stelle key={`${ursache}|${JSON.stringify(dinge)}`} wer={wer} ursache={ursache} alle={dinge} tueren={tueren} {...rest} />;   // andere Sachen, andere Stelle : kein offenes Feld wandert mit
}
/** « N-003 » bleibt in einer Zeile. */
const ganzeNummern = (t) => String(t).replace(/\b(\p{Lu}{1,4})-(?=\d)/gu, "$1\u2011");
/** « Falk Demowski den Nachweis anfordern » → « Nachweis anfordern » : der Name steht schon im Titel oder im Satz darüber (ordre du Chef, 25.12.2026 : ein kurzer Knopf). */
const ohneName = (wort, dinge) => { for (const n of dinge.flatMap((d) => [...(Array.isArray(d.namen) ? d.namen : []), d.name])) if (n && String(wort).startsWith(`${n} `)) { const r = String(wort).slice(n.length + 1).replace(/^(?:den|die|das|ein|eine|einen)\s+/u, ""); return r.charAt(0).toUpperCase() + r.slice(1); } return wort; };
/** Der erste Satz und der Rest. Ein kurzes Wort vor dem Punkt (« Std. », « Nr. ») endet keinen Satz. */
// eslint-disable-next-line react-refresh/only-export-components
export const ersterSatz = (t) => { const m = /^(.*?\p{L}{4,}[)“"]?\.)\s+(\p{Lu}.*)$/su.exec(String(t || "")); return m ? [m[1], m[2]] : [String(t || ""), ""]; };
/** Länger geht der Knopf bei großer Schrift und 360 Punkten nicht mehr in eine Zeile. */
const KNOPF_LANG = 26;
const schritteDa = (b) => !!b && b.stand !== "liest" && Array.isArray(b.schritte) && b.schritte.length > 1;
function Stelle({ wer, ursache, alle: roh, onErledigt, klein = false, kleid = "loes-z", ganz = false, sonst = null, neben = null, druecken = "", zuerst = "", einzeln = false, einzelheiten = null, wirkungen = null, geht: vorab = null, tueren }) {
  const [dinge] = useState(roh), ort = schluessel(ursache, dinge, wer), wd = useWerDaZeichen();   // « Wer ist da? » : eine Antwort ändert sich, die Namen von vorher verschwinden und werden neu gerechnet
  const [alle, setAlle] = useState(false), [auf, setAuf] = useState(null), [laeuft, setLaeuft] = useState(""), [satz, setSatz] = useState(() => weiterLesen(ort)), [werAuf, setWerAuf] = useState(false), amWerk = useRef(false), lebt = useRef(true), [lage, setLage] = useState({ nr: 0, geht: vorab }), [gerechnet, setGerechnet] = useState(0), [runde, setRunde] = useState(0), [wo, setWo] = useState(""), [mehrAuf, setMehrAuf] = useState(false), [liest, setLiest] = useState(!klein && !!tueren.machbarLesen);
  useEffect(() => { lebt.current = true; return () => { lebt.current = false; }; }, []);
  const lesen = () => erledigtLesen(ort), fertig = useSyncExternalStore(erledigtAbonnieren, lesen, lesen), lesenWieder = () => wiederSatz(ursache, dinge), fremd = useSyncExternalStore(erledigtAbonnieren, lesenWieder, lesenWieder), [merk, setMerk] = useState(() => merkzettel(wer)) /* der Zettel dieser Zeichnung : kein Knopf springt */, vonHand = useRef(false), knoepfe = useMemo(() => (dinge.length && wer.drole ? knoepfeFuer(ursache, dinge, wer, { zeilen: false, geht: lage.geht, gelernt: merk }).knoepfe : []), [ursache, dinge, wer.drole, wer.schreibRechte, lage, merk, wd]);   // eslint-disable-line react-hooks/exhaustive-deps -- `wer` trägt die Uhr, sie ändert keinen Knopf

  // Wie in der Stadt (planspielFassung/loesen/empfang.js) : erst die Knöpfe, dann lesen, was hier wirklich geht ; ein Knopf, der gleich nein sagt, fällt weg. Eine Zeile einer Liste (`klein`) liest nichts : dort sagt der Druck, was fehlt.
  useEffect(() => {
    if (klein || !dinge.length || !wer.drole) return undefined; let da = true; const w = tueren.werJetzt(), neu = (x) => { if (da && !amWerk.current) setLage((l) => ({ nr: l.nr + 1, geht: l.geht, ...x })); };
    const vor = tueren.wissenLesen ? tueren.wissenLesen({ ursache, dinge, wer: w }).then((ja) => { if (ja) neu({}); }, () => {}).finally(() => { if (da) setGerechnet((n) => n + 1); }) : Promise.resolve();
    if (tueren.relaisLesen && !dinge.every((d) => d.fuer)) vor.then(() => tueren.relaisLesen(ursache, mitGemeint(ursache, dinge), w)).then((je) => { if (da) setWo(relaisSatz(je, dinge.length)); }, () => {});   // V7 : wo das Dossier gerade liegt
    const kann = tueren.machbarLesen ? tueren.machbarLesen({ ursache, dinge, wer: w }).then((geht) => { if (geht) neu({ geht }); }, () => {}) : null, fertigGelesen = () => { if (da) setLiest(false); }, uhr = setTimeout(fertigGelesen, 600);   // 25.12. (JUMEAU-2) : bis gelesen ist, was hier geht, höchstens 0,6 Sekunden, sind die Knöpfe noch nicht zu sehen : keiner wechselt unter dem Finger
    Promise.all([vor, kann]).then(fertigGelesen, fertigGelesen);
    return () => { da = false; clearTimeout(uhr); };
  }, [klein, ursache, dinge, wer.drole, tueren, runde, wd]);

  // Das Gedächtnis des Kontos kommt vielleicht erst nach der Zeichnung an (erste Öffnung auf diesem Gerät) : dann gilt es noch, solange hier niemand gedrückt hat.
  useEffect(() => { if (klein) return undefined; let da = true; speicherWarten().then(() => { if (da && !vonHand.current && !amWerk.current) setMerk((alt) => { const neu = merkzettel(wer); return JSON.stringify(neu) === JSON.stringify(alt) ? alt : neu; }); }); return () => { da = false; }; }, [klein, wer.drole]);   // eslint-disable-line react-hooks/exhaustive-deps -- einmal je Zeichnung

  /** Ein Druck, ein Lauf : der zweite wartet nicht, er fällt weg. */
  const lauf = async (name, tun, danach) => {
    if (amWerk.current || laeuftHier(ort)) return; amWerk.current = true; laeuftSetzen(ort, true); weiterLegen(ort, null); setLaeuft(name); setSatz(null); let r;
    try { r = await tun(); } catch (e) { console.warn("[zwilling-loesen]", e && e.message); r = { getan: [], nicht: dinge.map((d) => [d.id, tt(PANNE)]), text: tt(PANNE), zurueck: null }; }
    amWerk.current = false; laeuftSetzen(ort, false); danach(r); if (lebt.current) setLaeuft("");
    if (onErledigt) onErledigt({ getan: r.getan, nicht: r.nicht, text: r.text, ...(r.zurueckgenommen ? { zurueckgenommen: true } : {}) });
  };
  const los = (k, eingabe = "") => { const wahl = vonHand.current && !klein ? druckPlan({ ursache, loesung: k.id, dinge, wer, geht: lage.geht }) : null; return lauf(k.id, () => tueren.ausfuehren({ ursache, loesung: k.id, dinge, eingabe, wer: tueren.werJetzt() }), (r) => {
    if (r.neu && lebt.current) setLage((l) => ({ nr: l.nr + 1, geht: l.geht }));   // der Plan war inzwischen anders, neu gerechnet : die Knöpfe nennen jetzt die nächste Lösung
    if (r.getan.length) { const gewaehlt = druckMerken(wahl, wer); erledigtLegen(ort, gewaehlt ? { ...r, gewaehlt } : r); beweisLegen(ort, r, (b) => { if (b.stand === "offen" && onErledigt) onErledigt({ getan: [], nicht: b.offen, text: b.satz, wiederOffen: true }); }); setAuf(null); setAlle(false); } else if (r.weiter || r.oeffnen) { const w = { text: r.text, nein: false, nicht: [], weiter: r.weiter || null, oeffnen: r.oeffnen || null }; weiterLegen(ort, r.weiter ? w : null); setAuf(null); setAlle(false); setSatz(w); } else setSatz({ text: r.text, nein: true, nicht: r.nicht.length > 1 || (r.nicht[0] && ![r.text, "Nicht geändert."].includes(r.nicht[0][1])) ? r.nicht : [] });
  }); };
  const zurueck = () => lauf("zurueck", () => tueren.zuruecknehmen(fertig.zurueck, fertig.getan, tueren.werJetzt()), (r) => { if (r.getan.length) { beweisWeg(ort, true); druckZurueck(fertig.gewaehlt, wer); erledigtLegen(ort, null); setSatz({ text: r.text, nein: false, nicht: r.nicht }); if (lebt.current) setRunde((n) => n + 1); /* neu lesen : gerechnet war mit dem Zurückgenommenen, die beste Lösung fehlte dann */ } else setSatz({ text: r.text, nein: true, nicht: [] }); });
  const druck = (k) => { setSatz(null); if ((k.eingabe && k.eingabe.length) || k.bestaetigen) setAuf((x) => (x && x.id === k.id ? null : k)); else { setAuf(null); los(k); } };
  const beweis = fertig && fertig.beweis, eigen = !!beweis && beweis.stand === "offen", satzWieder = eigen ? beweis.satz : fertig ? "" : fremd, wieder = !!satzWieder, zeigtFertig = !!fertig && !wieder;   // die Quelle sagt : das Problem steht noch da. Dann stehen auch seine Knöpfe wieder da
  // « Ja » zu Wily : derselbe Druck wie der Finger, also auch dieselbe Rückfrage und dasselbe Feld. Der Merker steht außerhalb der Zeichnung (erledigt.js) : neu gezeichnet oder neu eingehängt drückt nicht noch einmal.
  const ja = druecken && typeof druecken === "object" ? { id: String(druecken.id || ""), nr: String(druecken.nr ?? "") } : { id: druecken || "", nr: "" };
  useEffect(() => { const k = ja.id ? knoepfe.find((x) => x.id === ja.id) : null; if (k && einmalDruecken(ort, k.id, ja.nr) && !zeigtFertig && !laeuftHier(ort)) queueMicrotask(() => { vonHand.current = false; druck(k); }); else if (ja.id && !k && !zeigtFertig && knoepfe.length) queueMicrotask(() => setSatz((s) => s || { text: tt("Das geht hier gerade nicht. Wähl bitte, was jetzt passt."), nein: false, nicht: [] })); }, [ja.id, ja.nr, ort, knoepfe.length]);   // eslint-disable-line react-hooks/exhaustive-deps -- nur ein neues « Ja » oder andere Sachen

  if (zeigtFertig) {
    // der Beweis in einer Zeile : was getan ist, ob es nachgelesen ist, dann leise « Wer? » und « Rückgängig » ; ein Name, der schon im Satz steht, kommt nicht zweimal
    const rest = fertig.nicht.length ? dinge.filter((d) => fertig.nicht.some(([id]) => id === d.id)) : [], namen = [...new Set(fertig.namen || [])].filter((n) => !String(fertig.text).includes(n)), mehr = schritteDa(beweis);
    return (
      <div className="loes-ganz" data-anker="loesen">
        <div className="loes fertig" role="status" data-loesen="fertig"><i aria-hidden="true" /><p><b>{ganzeNummern(fertig.text)}</b>{beweis ? <Beweis b={beweis} neu={() => beweisNeu(ort)} /> : null}<span className="loes-links">{namen.length || mehr ? <button type="button" className="loes-link" aria-expanded={werAuf} onClick={() => setWerAuf(!werAuf)}>{tt(mehr ? "Einzelheiten" : "Wer?")}</button> : null}
          {fertig.zurueck ? <button type="button" className="loes-link" data-loesen="zurueck" disabled={!!laeuft} aria-busy={laeuft === "zurueck" || undefined} onClick={zurueck}>{tt("Rückgängig")}</button> : null}</span>{namen.length && werAuf ? <small>{namen.join(", ")}</small> : null}{fertig.hinweis ? <small data-loesen="hinweis">{fertig.hinweis}</small> : null}</p>{mehr && werAuf ? <Schritte b={beweis} /> : null}</div>
        {satz ? <p className={satz.nein ? "loes-w nein" : "loes-w"} role="status">{satz.text}</p> : null}
        {rest.length ? <div className="loes" data-loesen="rest"><p className="loes-w loes-bilanz">{bilanz(fertig).satz}</p><Offen nicht={fertig.nicht} dinge={dinge} /></div> : null}
        {rest.length && rest.length < dinge.length && !klein ? <Loesungen ursache={ursache} dinge={rest} onErledigt={onErledigt} tueren={tueren} /> : null}
      </div>
    );
  }
  // nur weitergeben kann dieses Profil : der Knopf der Seite bleibt der erste, die Aufgabe ist der andere Weg
  const nurAufgabe = knoepfe.length > 0 && loesungenFuer(ursache, dinge, wer, { geht: lage.geht }).every((x) => x.loesung.aufgabe && !x.loesung.haupt); if (!knoepfe.length || (klein && nurAufgabe && sonst)) return sonst;
  const vorn = nurAufgabe && !!neben && !klein, knapp = einzeln && Array.isArray(einzelheiten), wortVon = (k) => (einzeln || ganz ? ohneName(k.knopf, dinge) : k.knopf), kurzWort = (k) => knapp && !!k.kurz && k.kurz !== k.knopf && wortVon(k).length > KNOPF_LANG;
  const haupt = (zuerst && knoepfe.find((k) => k.id === zuerst)) || knoepfe.find((k) => k.haupt) || knoepfe[0], nochmal = einzeln && eigen && /^Noch offen/u.test(beweis.satz),   // schon gedrückt und trotzdem offen : derselbe Druck ist nicht der nächste Schritt. Er steht leise zuletzt hinter « Andere Lösung »
    andere = klein ? [] : [...knoepfe.filter((k) => k !== haupt), ...(nochmal ? [haupt] : [])], sicht = alle ? andere : einzeln ? [] : andere.length <= ANDERE ? andere : andere.slice(0, ANDERE - 1), taste = (k, klasse) => (
    <button key={k.id} type="button" className={klasse} data-loesung={k.id} aria-label={kurzWort(k) ? wortVon(k) : undefined} title={k === haupt && (k.gelernt || !klein) ? k.gelernt : k.wirkung} disabled={!!laeuft} aria-busy={laeuft === k.id || undefined} aria-expanded={(k.eingabe && k.eingabe.length) || k.bestaetigen ? !!auf && auf.id === k.id : undefined} onClick={(e) => { e.stopPropagation(); vonHand.current = true; druck(k); }}>{klein && !ganz ? k.kurz || k.knopf : kurzWort(k) ? <><span className="loes-lang">{wortVon(k)}</span><span className="loes-knapp">{k.kurz}</span></> : wortVon(k)}</button>),
    mehr = sicht.length < andere.length ? <button type="button" className="loes-weg" data-loesen="mehr" aria-expanded="false" onClick={() => setAlle(true)}>{tt(einzeln ? "Andere Lösung" : "Mehr")}</button> : null;
  const imPlan = /-(?:beste-loesung|loesung-\d)$/u.test(haupt.id) /* ein Ersatz : noch steht er nicht im Plan */, marke = !klein && !nurAufgabe && !auf && (imPlan || einzeln), sagt = (t) => (imPlan ? alsVorschlag(t) : t), wirkung = sagt((wirkungen && wirkungen[haupt.id]) || haupt.wirkung), zeilen = knapp ? einzelheiten.filter(Boolean) : [], [vor, danach] = vorn || nochmal ? [zeilen[0] || "", ""] : ersterSatz(wirkung), satz1 = knapp ? vor : "", dazu = knapp ? [danach, ...zeilen].filter((x) => x && x !== vor) : [];
  return (
    <div className="loes" data-anker="loesen" data-ursache={ursache} data-einzeln={einzeln ? "" : undefined} data-beweis={wieder ? "offen" : undefined} data-liest={liest && !laeuft ? "" : undefined} data-vorschlag={marke ? "" : undefined}>
      {marke ? <VorschlagMarke noch={imPlan ? PLAN_UNVERAENDERT : NICHTS_GETAN} /> : null}
      {wieder ? <p className="loes-w nein" role="status"><b>{satzWieder}</b></p> : null}
      {wieder && fertig ? <p className="loes-w" data-loesen="getan">{fertig.text}{fertig.zurueck ? <> <button type="button" className="loes-link" data-loesen="zurueck" disabled={!!laeuft} aria-busy={laeuft === "zurueck" || undefined} onClick={zurueck}>{tt("Rückgängig")}</button></> : null}</p> : null}
      {wo && !wieder ? <p className="loes-w loes-wo" role="status" data-loesen="wo">{wo}</p> : null}
      {knapp && !auf ? <>{satz1 ? <p className="loes-wirkung">{satz1}{dazu.length ? <> <button type="button" className="loes-link loes-einzelheiten" data-loesen="einzelheiten" aria-expanded={mehrAuf} onClick={(e) => { e.stopPropagation(); setMehrAuf(!mehrAuf); }}>{tt("Einzelheiten")}</button></> : null}</p> : null}{mehrAuf ? dazu.map((x) => <p key={x} className="loes-wirkung loes-mehr">{x}</p>) : null}</>
        : einzeln && !vorn && !auf && !nochmal ? <p className="loes-wirkung">{wirkung}</p> : null}
      {nurAufgabe && gerechnet && !klein && !satz && ersatzGrund(ursache, dinge) ? <p className="loes-w" role="status" data-loesen="warum">{ersatzGrund(ursache, dinge)}</p> : null}
      {einzeln && auf ? null : <div className="loes-haupt">{vorn ? neben : null}{nochmal ? null : taste(haupt, klein ? kleid : vorn ? "loes-weg" : "loes-ja")}{sicht.map((k) => taste(k, "loes-weg"))}{einzeln && !vorn ? (mehr || neben ? <span className="loes-leise">{mehr}{neben}</span> : null) : <>{mehr}{vorn ? null : neben}</>}</div>}
      {auf ? <Eingabe key={auf.id} k={auf} ursache={ursache} dinge={dinge} tueren={tueren} laeuft={!!laeuft} los={los} zu={() => setAuf(null)} /> : klein || vorn || satz ? null : dossierAn() ? <DossierStand ursache={ursache} dinge={dinge} wer={wer} nach={gerechnet} neu={() => setRunde((n) => n + 1)} knopf={haupt.id} sagt={sagt} wirkung={wirkung} gewaehlt={!!zuerst && haupt.id === zuerst} ohneWirkung={einzeln} /> : einzeln ? null : <p className="loes-w">{wirkung}</p>}
      {haupt.gelernt && !klein ? <p className="loes-w loes-lernt" data-loesen="gelernt"><span>{haupt.gelernt}</span><button type="button" className="loes-weg" disabled={!!laeuft} onClick={(e) => { e.stopPropagation(); druckVergessen({ ursache, dinge, wer, geht: lage.geht }); setAuf(null); setMerk(merkzettel(wer)); }}>{tt("Vergessen")}</button></p> : null}
      {satz ? <p className={satz.nein ? "loes-w nein" : "loes-w"} role="status">{satz.text}</p> : null}
      {satz && satz.nicht.length ? <Offen nicht={satz.nicht} dinge={dinge} /> : null}
      {satz && (satz.weiter || satz.oeffnen) ? <WoWeiter weiter={satz.weiter} oeffnen={satz.oeffnen} drole={wer.drole} Loesungen={Loesungen} tueren={tueren} /> : null}
    </div>
  );
}
