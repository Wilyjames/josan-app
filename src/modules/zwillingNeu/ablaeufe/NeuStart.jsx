// JUMEAU-2 (24.12.2026) · « + Neu » : choisir un Ablauf qui peut partir, dire pour quoi, démarrer. Deux temps, un seul bouton plein.
//  Le geste est celui d'aujourd'hui (ablaufGesten.starten) : aucun droit de plus. Lecture tombée : dite, jamais « aucun ».
import { useEffect, useMemo, useRef, useState } from "react";
import { tt } from "../../../i18n.js";
import { Zn, ZnKnopf } from "../kern/Karten.jsx";
import { anlassSchluessel } from "../../tagesbericht/ablauf.js";
import { startbar, suchen, vorgewaehlt, modellAus, eigene, MAX } from "./neuStart.js";
import "./ablaeufe.css";

const SEITE = 8, Knopf = ({ art = null, children, ...r }) => <ZnKnopf data-art={art === "prim" ? "haupt" : art || undefined} {...r}>{children}</ZnKnopf>;
const eigeneLesen = async () => {
  const [{ ablaufRepository }, { tagesberichtRepository, istFehler }] = await Promise.all([import("../../tagesbericht/ablaufRepository.js"), import("../../tagesbericht/repository.js")]);
  const [m, s] = await Promise.all([ablaufRepository.lesen(), tagesberichtRepository.stammLesen()]);
  return istFehler(m) || istFehler(s) || !Array.isArray(m) ? null : { modelle: m, funktionen: (s && s.funktionen) || [] };
};
const refusVon = (r) => (!r ? "x" : r.refus ? r.refus.text || r.refus.code : r.fehler ? (typeof r.fehler === "string" ? r.fehler : r.fehler.text) : null);
const schritte = (n) => `${n} ${tt(n === 1 ? "Schritt" : "Schritte")}`;

function Start({ a, funktionen, ich, gesten, onZurueck, onGestartet }) {
  const katalog = !a.eigen, [nrs, setNrs] = useState(() => (katalog ? vorgewaehlt(a) : null)), [anlass, setAnlass] = useState(""), [frist, setFrist] = useState("2");
  const [laeuft, setLaeuft] = useState(false), [fehler, setFehler] = useState(null), sperre = useRef(false);
  const tage = /^\d{1,2}$/.test(frist.trim()) && Number(frist) <= 30 ? Number(frist) : null, name = (id) => (funktionen.find((f) => f.id === id) || {}).name || id;
  const fehlt = !anlassSchluessel(anlass) ? "Schreib, worum es geht." : katalog && !nrs.length ? "Wähle mindestens einen Schritt." : katalog && nrs.length > MAX ? `Höchstens ${MAX} Schritte.` : katalog && tage == null ? "Frist: 0 bis 30 Werktage." : null;
  const starten = async () => {
    if (sperre.current || fehlt) return;
    sperre.current = true; setLaeuft(true); setFehler(null);
    let r; try { r = await (gesten || (await import("../../tagesbericht/ablaufRepository.js")).ablaufGesten).starten({ ...(katalog ? modellAus(a, nrs, tage) : { modell: a.modell, funktionen }), anlass: anlass.trim(), ich }); } catch { r = null; }
    sperre.current = false; setLaeuft(false);
    const f = refusVon(r); if (f) { setFehler(String(f).length > 3 ? String(f) : tt("Nicht gestartet – bitte erneut versuchen.")); return; }
    onGestartet(r.kette && r.kette.id);
  };
  const liste = katalog ? a.schritte.map((s) => ({ nr: s.nr, titel: s.titel, wer: s.funktionName })) : a.modell.schritte.map((s) => ({ nr: s.nr, titel: s.titel, wer: name(s.funktion_id) }));
  return (
    <>
      <Knopf art="text" data-geste="abn-neu-zurueck" onClick={onZurueck}>‹ {tt("Zur Auswahl")}</Knopf>
      <div><h2>{a.name}</h2><p className="abn-klein">{[a.bereichName, schritte(liste.length)].filter(Boolean).join(" · ")}</p></div>
      <section className="abn-kasten">
        <label className="abn-satz" htmlFor="abn-neu-anlass"><b>{tt("Worum geht es?")}</b></label>
        <input id="abn-neu-anlass" className="abn-feld" type="text" maxLength={40} value={anlass} placeholder={tt("Baustelle, Person oder Vorgang")} onChange={(e) => setAnlass(e.target.value)} />
      </section>
      <section className="abn-kasten"><h3>{tt("Was gemacht wird")}</h3>
        <ol className="abn-wahlschritte">{liste.map((s) => { const kern = <span><b>{s.titel}</b><small className="abn-klein">{s.wer}</small></span>; return <li key={s.nr}>{katalog && liste.length > 1
          ? <label><input type="checkbox" checked={nrs.includes(s.nr)} data-schritt={s.nr} onChange={(e) => { const an = e.target.checked; setNrs((l) => (an ? [...l, s.nr].sort((x, y) => x - y) : l.filter((x) => x !== s.nr))); }} />{kern}</label> : kern}</li>; })}</ol>
        {katalog ? <label className="abn-satz abn-frist">{tt("Zeit je Schritt")} <input className="abn-feld" type="text" inputMode="numeric" maxLength={2} value={frist} aria-label={tt("Werktage je Schritt")} onChange={(e) => setFrist(e.target.value)} /> {tt(tage === 1 ? "Werktag" : "Werktage")}</label> : null}
      </section>
      {fehler ? <p className="abn-meldung" data-fehler="" role="alert">{fehler}</p> : null}
      <div className="abn-reihe"><Knopf art="prim" data-geste="abn-neu-starten" disabled={laeuft || !!fehlt} onClick={starten}>{tt("Starten")}</Knopf></div>
      {fehlt ? <p className="abn-klein">{tt(fehlt)}</p> : null}
    </>);
}

/** @param onGestartet (id) => le dossier né ; @param onEigen le formulaire d'un modèle neuf ; `lesen`, `gesten` : bancs */
export default function NeuStart({ ich = {}, onGestartet, onEigen = null, lesen = eigeneLesen, gesten = null }) {
  const bereiche = useMemo(() => startbar(), []), [wort, setWort] = useState(""), [bereich, setBereich] = useState(null), [mehr, setMehr] = useState(SEITE), [einer, setEiner] = useState(null), [E, setE] = useState(undefined);
  useEffect(() => { let lebt = true; Promise.resolve().then(lesen).then((r) => { if (lebt) setE(r || null); }, () => { if (lebt) setE(null); }); return () => { lebt = false; }; }, [lesen]);
  const meine = E ? eigene(E.modelle).map((m) => ({ id: m.id, name: m.name, eigen: true, modell: m, schritte: m.schritte || [] })) : [];
  const b = bereich && bereiche.find((x) => x.id === bereich), treffer = suchen(wort, bereiche), liste = treffer ? [...meine.filter((m) => m.name.toLowerCase().includes(wort.trim().toLowerCase())), ...treffer] : b ? b.ablaeufe : null;
  const zeile = (x) => <li key={`${x.eigen ? "e" : "k"}:${x.id}`}><button type="button" className="abn-kasten" data-start={x.id} onClick={() => setEiner(x)}><span className="abn-name">{x.name}</span><span className="abn-klein">{[schritte(x.schritte.length), x.eigen ? null : `${tt("beginnt bei")} ${x.schritte[0].funktionName}`, treffer && !x.eigen ? x.bereichName : null].filter(Boolean).join(" · ")}</span></button></li>;
  return (
    <Zn className="zn abn" aria-label={tt("Neuer Ablauf")} data-anker="abn.neu">
      {einer ? <Start key={einer.id} a={einer} funktionen={(E && E.funktionen) || []} ich={ich} gesten={gesten} onZurueck={() => setEiner(null)} onGestartet={onGestartet} /> : <>
        <h2>{tt("Was soll starten?")}</h2>
        <input className="abn-feld" type="search" value={wort} placeholder={tt("Suchen, zum Beispiel Schaden")} aria-label={tt("Ablauf suchen")} onChange={(e) => { setWort(e.target.value); setMehr(SEITE); }} />
        {b && !treffer ? <Knopf art="text" onClick={() => setBereich(null)}>‹ {tt("Alle Bereiche")}</Knopf> : null}
        {liste ? <><h3>{treffer ? `${liste.length} ${tt("gefunden")}` : `${b.name} (${liste.length})`}</h3><ul className="zn-liste">{liste.slice(0, mehr).map(zeile)}</ul>
          {liste.length > mehr ? <Knopf onClick={() => setMehr(mehr + SEITE)}>{tt("Weitere zeigen")} ({liste.length - mehr})</Knopf> : null}</>
          : <>
            {meine.length ? <><h3>{tt("Eigene Abläufe")} ({meine.length})</h3><ul className="zn-liste">{meine.map(zeile)}</ul></> : null}
            {E === null ? <p className="zn-hinweis" role="alert">{tt("Eigene Abläufe: nicht gelesen.")}</p> : null}
            {meine.length && bereiche.length ? <h3>{tt("Aus dem Katalog")}</h3> : null}
            <ul className="abn-bereiche">{bereiche.map((x) => <li key={x.id}><button type="button" className="abn-kasten" data-bereich={x.id} onClick={() => { setBereich(x.id); setMehr(SEITE); }}><span className="abn-name">{x.name}</span><span className="abn-klein">{x.ablaeufe.length} {tt(x.ablaeufe.length === 1 ? "Ablauf" : "Abläufe")}</span></button></li>)}</ul>
          </>}
        {onEigen ? <Knopf art="text" data-geste="abn-neu-eigen" onClick={onEigen}>{tt("Eigenen Ablauf anlegen")}</Knopf> : null}
      </>}
    </Zn>);
}
