// ============================================================
//  PLANSPIEL · WENN-EINS P2 (compte 2, 22.12.2026) — LE RÉSULTAT : avant / après, deux ou trois possibilités côte à côte, les
//  heures par maillon, qui est touché, et la propagation dans la ville pas à pas. Calcul : wennEinsOptionen1222.js.
//  Clé planspiel:wenn_eins_optionen_1222, chargé par import() clé AN seulement ; monté par WennEins1222.jsx (`Zusatz`).
//  Rien n'est écrit. Le choix et les possibilités vivent dans `merk` (la ville repeint le tiroir toutes les 60 s).
// ============================================================
import { useEffect, useMemo, useRef, useState } from "react";
import * as O from "./wennEinsOptionen1222.js";
import { stadtMarkenEins } from "./wennEins1222.js";
import { stundenText } from "../../v2/kern/zeit.js";
import { wirtschaftAn } from "./wirtschaft1222.js";   // WIRTSCHAFT P1 (compte 4, planspiel:wirtschaft_1222) : les Mehrkosten de chaque possibilité ; AUS ou sans droit aux montants : rien n'est chargé ni lu
import { betraegeSicht } from "./wirtschaftGeld1222.js";
import { geldFrischAn } from "./wennGeldFrisch1223.js";   // planspiel:wenn_geld_frisch_1223 (AUS : la lecture du jour, comme hier)
const geldDarf = (b) => wirtschaftAn() && !!b && betraegeSicht(b.profil).darf;
const geldLaden = (b) => Promise.all([import("./plan1222/wirtschaft/geld.js"), import("./plan1222/wirtschaft/Mehrkosten.jsx")]).then(async ([G, K]) => ({ M: { ...G, ...K }, q: await G.geldLesen({ heute: b.heute }) }));

/** Clé AN : le bilan est relu à l'ouverture et après un changement utile. Rend l'arrêt. */
function geldFolgen(b, merk, { hat, zeige }) {
  let weg = null, lebt = true;
  Promise.all([import("./plan1222/wirtschaft/geld.js"), import("./plan1222/wirtschaft/Mehrkosten.jsx"), import("./plan1222/wirtschaft/frisch.js")])
    .then(([G, K, F]) => { if (!lebt) return; const neu = merk.geldNeu === true; merk.geldNeu = false; weg = F.geldVerfolgen({ heute: b.heute, neu, hat, zeige: (q, nochmal) => zeige(q ? { M: { ...G, ...K }, q } : { fehler: true }, nochmal) }); }, () => { if (lebt) zeige({ fehler: true }, hat); });
  return () => { lebt = false; if (weg) weg(); };
}

const ZEIT_MS = 15000, ZEILEN_MAX = 8;
const CSS = `
.we.we [data-wo]>h4:not(:first-of-type){margin-top:.875rem}
.we.we .wo-tafel{display:grid;grid-template-columns:repeat(var(--wo-n),minmax(0,1fr));gap:.5rem}
.we.we .wo-o{display:grid;align-content:start;gap:.5rem;min-width:0;padding:.625rem;border:1px solid var(--linie);border-radius:.875rem;background:var(--flaeche);text-align:left}
.we.we .wo-o:hover{border-color:var(--akzent)}
.we.we .wo-o[aria-pressed="true"]{border-color:var(--akzent);background:var(--akzent-weich)}
.we.we .wo-o>b{font-size:var(--fs-md,.875rem);line-height:1.25;overflow-wrap:anywhere;hyphens:auto}
.we.we .wo-o>b i{display:block;margin-bottom:.125rem;font-style:normal;font-size:var(--fs-xs,.75rem);font-weight:600;color:var(--tx-muted)}
.we.we .wo-w{display:grid;gap:.0625rem;font-size:var(--fs-xs,.75rem);line-height:1.3;color:var(--tx-muted)}
.we.we .wo-w strong{font-size:var(--fs-lg,.9375rem);color:var(--tinte);font-variant-numeric:tabular-nums}
.we.we .wo-w[data-schlecht] strong{color:var(--st-gefahr)}.we.we .wo-w[data-gut] strong{color:var(--st-ok)}
.we.we .wo-g{width:100%;border-collapse:collapse;font-size:var(--fs-sm,.8125rem);line-height:1.35}
.we.we .wo-g th,.we.we .wo-g td{padding:.4375rem .375rem;border-top:1px solid var(--linie);text-align:left;vertical-align:top;font-weight:400}
.we.we .wo-g tr>*:first-child{padding-left:0}.we.we .wo-g tr>*:last-child{padding-right:0}
.we.we .wo-g th b{display:block;font-weight:700}.we.we .wo-g th span{color:var(--tx-muted);font-size:var(--fs-xs,.75rem)}
.we.we .wo-g td{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}.we.we .wo-g td[colspan]{white-space:normal;color:var(--tx-muted)}
.we.we .wo-g td[data-z="mehr"]{color:var(--st-gefahr);font-weight:700}.we.we .wo-g td[data-z="weniger"]{color:var(--st-ok);font-weight:700}
.we.we .wo-g thead th{border-top:0;font-size:var(--fs-xs,.75rem);color:var(--tx-muted)}.we.we .wo-g thead th:not(:first-child){text-align:right}
.we.we .wo-wer{display:grid;gap:.25rem;margin:0}.we.we .wo-wer div{display:grid;grid-template-columns:9.5rem minmax(0,1fr);gap:.5rem;font-size:var(--fs-sm,.8125rem);line-height:1.4}
.we.we .wo-wer dt{color:var(--tx-muted)}.we.we .wo-wer dd{margin:0;overflow-wrap:anywhere}
.we.we .wo-stadt{display:grid;gap:.5rem;padding:.75rem;border:1px solid var(--linie);border-radius:.875rem;background:var(--flaeche-hoch)}
.we.we .wo-stadt small{font-size:var(--fs-xs,.75rem);color:var(--tx-muted)}.we.we .wo-stadt b{font-size:var(--fs-md,.875rem)}
.we.we .wo-stadt .we-reihe .we-k{flex:1;text-align:center}
`;
const Std = ({ min, text, schlecht, gut }) => <span className="wo-w" {...(schlecht ? { "data-schlecht": "" } : gut ? { "data-gut": "" } : {})}><strong>{typeof min === "number" ? stundenText(min) : min}</strong>{text}</span>;

function Karte({ o, an, waehlen, kosten = null }) {
  const k = o.k;
  return (
    <button type="button" className="wo-o" data-wo-option={o.id} aria-pressed={an} onClick={waehlen}>
      <b><i>{`${o.buchstabe}${o.empfohlen ? " · empfohlen" : ""}`}</i>{o.name}</b>
      {o.wer ? <span className="wo-w" data-wo-wer-kurz="">{`mit ${o.wer}`}</span> : null}
      <Std min={k.nichtMoeglich} text="nicht möglich" schlecht={k.nichtMoeglich > 0} gut={k.nichtMoeglich === 0} />
      <Std min={k.bestaetigen} text="neu zu bestätigen" />
      {kosten}
      <Std min={k.abgesagt} text="abgesagt, verloren" schlecht={k.abgesagt > 0} />
      <Std min={String(k.geaendert)} text={k.geaendert === 1 ? "Person geändert" : "Personen geändert"} />
      {k.fiktivPersonen ? <Std min={String(k.fiktivPersonen)} text="von außen nötig" schlecht /> : null}
    </button>
  );
}

function Glieder({ g }) {
  return (
    <table className="wo-g" data-wo-glieder="">
      <thead><tr><th scope="col">Bereich</th><th scope="col">vorher</th><th scope="col">nachher</th></tr></thead>
      <tbody>{g.map((x) => <tr key={x.id}><th scope="row"><b>{x.name}</b>{x.wort ? <span>{x.wort}</span> : null}</th>
        {x.text ? <td colSpan={2}>{x.text}</td> : <><td>{x.nur ? "–" : x.vorher}</td><td data-z={x.mehr ? "mehr" : x.weniger ? "weniger" : ""}>{x.nachher}</td></>}</tr>)}</tbody>
    </table>
  );
}

function Stadt({ schritte, markieren, danach, leise = false }) {
  const [i, setI] = useState(-1), s = schritte[i] || null;
  useEffect(() => { markieren(s ? s.marken : danach); }, [s, danach]);   // eslint-disable-line react-hooks/exhaustive-deps
  if (!s) return <button type="button" className={leise ? "we-k" : "we-haupt"} data-wo-stadt="start" onClick={() => setI(0)}>In der Stadt zeigen</button>;
  const ende = i === schritte.length - 1;
  return (
    <div className="wo-stadt" data-wo-stadt={i + 1}>
      <small>{`Schritt ${i + 1} von ${schritte.length}`}</small>
      <div role="status"><b>{s.titel}</b><p>{s.text}</p></div>
      <div className="we-reihe"><button type="button" className="we-k" disabled={i === 0} title={i === 0 ? "Das ist der erste Schritt." : undefined} onClick={() => setI(i - 1)}>Zurück</button><button type="button" className="we-k" data-wo-weiter="" onClick={() => setI(ende ? -1 : i + 1)}>{ende ? "Fertig" : "Weiter"}</button></div>
    </div>
  );
}

/** `start` : les bancs passent des possibilités déjà calculées. */
export function WennEinsOptionen({ b, ereignisse, r, namen, rechnen, merk = {}, schluessel, markieren = () => {}, projekte = () => null, Zeile, start = null, Hand = null, am = null, starten = null, geld: geld0 = null }) {
  const da = merk.optionen && merk.optionen.b === b && merk.optionen.s === schluessel ? merk.optionen.x : start;
  const [x, setX] = useState(da), [wahl, setWahl0] = useState((merk.optionen && merk.optionen.s === schluessel && merk.optionWahl) || null), [alle, setAlle] = useState(false);
  const [lauf, setLauf] = useState(0), stopp = useRef(false), [stoppt, setStoppt] = useState(false);   // P7 (R36) : « Suche beenden »
  //  AU-6.10 : la ville relit l'app pendant le jeu ; le choix suit la PERSONNE regardée, jamais la seule lettre. `weg` : il n'existe plus, « Übernehmen » attend un nouveau choix.
  const [weg, setWeg0] = useState((merk.optionen && merk.optionen.s === schluessel && merk.wahlWeg) || ""), setWeg = (t) => { merk.wahlWeg = t; setWeg0(t); };
  const setWahl = (y) => { merk.optionWahl = y.id; setWahl0(y.id); setWeg(""); merk.wahlInhalt = { ...O.wahlMerken(y, ereignisse, b.von), geklickt: true }; };
  useEffect(() => {
    if (x) return undefined;
    let lebt = true; const bis = Date.now() + ZEIT_MS;
    O.optionenRechnen(b, ereignisse, r, { rechnen, weiter: () => lebt && !stopp.current && Date.now() < bis }).then((y0) => { if (!lebt) return; const y = stopp.current && y0.abgebrochen ? { ...y0, vonHand: true } : y0; merk.optionen = { b, s: schluessel, x: y }; const w = O.wahlWieder(merk.wahlInhalt, ereignisse, y.optionen, b.von); merk.optionWahl = w && w.id ? w.id : null; setWahl0(merk.optionWahl); setWeg((w && w.weg) || ""); setX(y); }, () => { if (lebt) setX({ optionen: [], fehler: true }); });
    return () => { lebt = false; };
  }, [lauf]);   // eslint-disable-line react-hooks/exhaustive-deps
  const weitersuchen = () => { stopp.current = false; setStoppt(false); setX(null); setLauf(lauf + 1); };
  const [geld, setGeld] = useState(geld0 || (merk.geld && merk.geld.b === b ? merk.geld.g : null)), [annahme, setAnnahme0] = useState(merk.annahme || {}), setAnnahme = (a) => { merk.annahme = a; setAnnahme0(a); };
  const gezeigt = useRef(null);   // l'option à l'écran : une relecture des prix ne la remplace jamais en silence, seul « empfohlen » se déplace
  useEffect(() => {
    if (geld0 || !geldFrischAn() || !geldDarf(b)) return undefined;
    return geldFolgen(b, merk, { hat: !!(geld && geld.M), zeige: (g, nochmal) => { if (nochmal && gezeigt.current) { const id = gezeigt.current; setWahl0((w) => { if (w) return w; merk.optionWahl = id; return id; }); } merk.geld = { b, g }; setGeld(g); } });
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (geld || geldFrischAn() || !geldDarf(b)) return undefined; let lebt = true; geldLaden(b).then((g) => { merk.geld = { b, g }; if (lebt) setGeld(g); }, () => { if (lebt) setGeld({ fehler: true }); }); return () => { lebt = false; }; }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  const W = useMemo(() => (x && geld && geld.M ? geld.M.bewerten(b, x.optionen, geld.q, annahme) : null), [x, geld, annahme]);   // eslint-disable-line react-hooks/exhaustive-deps
  const L = x ? (W ? W.optionen : x.optionen).map((o, i) => ({ ...o, buchstabe: O.BUCHSTABEN[i] })) : [];
  const o = L.find((y) => y.id === wahl) || L.find((y) => y.empfohlen) || L[0] || null, R = o ? o.r : r;
  const verloren = O.neuUnmoeglich(r).length > 0, zeilen = alle ? R.zeilen : R.zeilen.slice(0, ZEILEN_MAX);
  const oid = o ? o.id : "";
  useEffect(() => { gezeigt.current = oid || null; }, [oid]);
  //  Sans clic, l'option montrée (la recommandée) est retenue de la même façon : elle ne change pas de personne en silence.
  useEffect(() => { if (o && x && !weg) merk.wahlInhalt = O.gezeigtMerken(merk.wahlInhalt, o, ereignisse, b.von); }, [o, x, weg]);   // eslint-disable-line react-hooks/exhaustive-deps
  const danach = useMemo(() => stadtMarkenEins(R, projekte()), [R]);   // eslint-disable-line react-hooks/exhaustive-deps
  const schritte = useMemo(() => O.stadtSchritte(b, r, namen, L.length > 1 ? o : null, projekte()), [R, oid, L.length]);   // eslint-disable-line react-hooks/exhaustive-deps
  const wer = O.betroffene(b, R), frist = O.ersteFrist(R), v = r.vorher, n = R.nachher;
  return (
    <section className="we-gruppe" aria-label="Ergebnis" data-we-ergebnis="" data-wo="">
      <style>{CSS}</style>
      <h4>{L.length > 1 ? "Deine Möglichkeiten" : "Was sich ändert"}</h4>
      {x && weg ? <p role="status" data-wo-weg=""><b>{weg}</b>{L.length === 1 ? <> <button type="button" className="we-k" onClick={() => setWahl(L[0])}>{`Weiter mit: ${L[0].wer || L[0].name}`}</button></> : null}</p> : null}
      {!x ? <p role="status">{stoppt ? "Suche wird beendet …" : "Möglichkeiten werden durchgerechnet …"}</p> : null}
      {!x && Hand ? <button type="button" className="we-k" data-wo-stopp="" disabled={stoppt} title={stoppt ? "Die Suche wird gerade beendet." : undefined} onClick={() => { stopp.current = true; setStoppt(true); }}>Suche beenden</button> : null}
      {x && x.fehler ? <p role="status">Weitere Möglichkeiten: nicht gerechnet.</p> : null}
      {L.length > 1 ? <div className="wo-tafel" role="group" aria-label="Möglichkeiten" style={{ "--wo-n": L.length }}>{L.map((y) => <Karte key={y.id} o={y} an={!weg && y.id === oid} waehlen={() => setWahl(y)} {...(W ? { kosten: <geld.M.KostenZeile k={W.kosten.get(y.id)} /> } : {})} />)}</div> : null}
      {L.length > 1 && o ? <p data-wo-satz=""><b>{`${o.buchstabe}: ${o.name}.`}</b>{` ${o.satz}`}</p> : null}
      {L.length > 1 ? <p className="we-grund">Empfohlen ist, was die wenigsten Stunden ungedeckt lässt. Bei gleichen Stunden wird nichts abgesagt. Dann zählt, was ohne Hilfe von außen geht, {W ? "dann, was weniger mehr kostet, " : ""}dann, was die wenigsten Personen ändert. Abgesagte Stunden und Verstärkung ohne Zusage zählen als ungedeckt.</p> : null}
      {W && W.grund ? <p data-wk-grund="">{W.grund}</p> : null}
      {W && o ? <geld.M.KostenBlatt key={`geld${oid}`} b={b} r={R} k={W.kosten.get(oid)} geld={geld.q} annahme={annahme} setAnnahme={setAnnahme} /> : null}
      {x && !W && geldDarf(b) ? <p className="we-grund" role="status">{geld && geld.fehler ? "Mehrkosten: nicht gelesen." : "Mehrkosten werden gelesen …"}</p> : null}
      {x && !x.vonHand && L.length === 1 && r.zeilen.length ? <p className="we-grund">{verloren ? "Eine andere Möglichkeit bringt nichts." : O.kennzahlen(b, r).geaendert ? "Einen anderen Ersatz gibt es nicht." : "Hier ist nichts zu entscheiden."}</p> : null}
      {x && verloren && !L.some((y) => y.id === "tausch") ? <p className="we-grund" data-wo-tausch="">{x.tauschMoeglich ? `Tausch geprüft: ${x.tauschGeprueft} von ${x.tauschMoeglich}, ${x.vonHand && x.tauschGeprueft < x.tauschMoeglich ? "bisher hilft keiner" : "keiner hilft"}.` : "Ein Tausch ist nicht möglich: niemand mit der passenden Funktion ist anderswo eingeteilt."}</p> : null}
      {x && x.abgebrochen ? <p className="we-grund" data-wo-abbruch="">{x.vonHand ? `Du hast die Suche beendet. ${verloren && O.neuUnmoeglich(R).length ? "Bisher ist keine Lösung gefunden. Das heißt nicht, dass es keine gibt." : "Das ist die beste bisher gerechnete Möglichkeit, nicht sicher die beste überhaupt."}` : "Nicht alles durchgerechnet: die Zeit war um. Es kann noch bessere Möglichkeiten geben."}</p> : null}
      {x && x.vonHand ? <button type="button" className="we-k" data-wo-weitersuchen="" onClick={weitersuchen}>Weitersuchen</button> : null}
      <div className="we-summe">
        <div><small>nicht möglich, vorher</small><b>{`${v.nichtMoeglich} ${v.nichtMoeglich === 1 ? "Schicht" : "Schichten"}`}</b><small>{v.stundenNichtMoeglich}</small></div><i aria-hidden="true">→</i>
        <div {...(n.minutenNichtMoeglich > v.minutenNichtMoeglich ? { "data-schlechter": "" } : n.minutenNichtMoeglich < v.minutenNichtMoeglich ? { "data-besser": "" } : {})}><small>{L.length > 1 ? `nachher, mit ${o.buchstabe}` : "nicht möglich, nachher"}</small><b>{`${n.nichtMoeglich} ${n.nichtMoeglich === 1 ? "Schicht" : "Schichten"}`}</b><small>{n.stundenNichtMoeglich}</small></div>
      </div>
      {frist ? <p>{`Erste Entscheidung bis ${frist}.`}</p> : null}
      {Hand && x && !weg ? <Hand.Angebot key={oid} b={b} r={R} name={L.length > 1 && o ? `${o.buchstabe}: ${o.name}` : ""} am={am} starten={starten} /> : null}
      <Stadt key={`${oid}${L.length}`} schritte={schritte} markieren={markieren} danach={danach} {...(Hand ? { leise: true } : {})} />
      <h4>Stunden je Bereich</h4>
      <Glieder g={O.glieder(b, R)} />
      <p className="we-grund">Fehlen einer Schicht zwei Dinge, steht sie in beiden Zeilen. Nicht berechnet: Fahrgemeinschaft, Leistungsnachweis, Rechnung und Lohn. {b.netto ? "Alle Stunden sind ohne Pausen gezählt." : "Alle Stunden sind mit Pausen gezählt."}</p>
      {wer.length ? <><h4>Wer betroffen ist</h4><dl className="wo-wer" data-wo-wer="">{wer.map((y) => <div key={y.was}><dt>{y.was}</dt><dd>{y.wer.join(", ")}</dd></div>)}</dl></> : null}
      <h4>Schicht für Schicht</h4>
      {R.zeilen.length ? <ul className="we-erg">{zeilen.map((z) => <Zeile key={z.id} z={z} namen={namen} />)}</ul> : <p data-we-gleich="">Keine Schicht dieser Woche wird dadurch anders.</p>}
      {R.zeilen.length > zeilen.length ? <button type="button" className="we-leise" onClick={() => setAlle(true)}>{`Alle ${R.zeilen.length} zeigen`}</button> : null}
      {R.zeilen.length && R.unveraendert ? <p className="we-grund">{`${R.unveraendert} ${R.unveraendert === 1 ? "Schicht bleibt" : "Schichten bleiben"} gleich.`}</p> : null}
      {R.hinweise.map((h) => <p key={h} className="we-grund">{h}</p>)}
      {R.nichtGelesen.length ? <p className="we-grund" data-we-quellen="">{`Nicht gelesen: ${R.nichtGelesen.join(", ")}.`}</p> : null}
    </section>
  );
}
