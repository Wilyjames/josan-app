// ============================================================
//  PLANSPIEL 1222 · MOTOR — la planche du moteur vivant : dessine motorModell() et rien d'autre (aucune lecture, aucune
//  écriture, aucun chiffre calculé ici). Ordre : Alarmkanal, Durchgang, Störungen sur la chaîne, Stufen, Organe et
//  assistants, Anschlüsse. Rem seulement (1px pour les traits) ; aucun <select> ; aucune animation.
//  Posée par morceaux sous les lieux de la ville (ort.js : quel lieu montre quoi).
// ============================================================
import { Fragment, useState } from "react";
import { tt } from "../../../../../i18n.js";
import { linkAdresse } from "../../../../../lib/navigation/adresse.js";
import { mehrzahl, uhrDe, datumDe } from "./_form.js";
import { autonomieFiltern } from "./autonomie.js";
import { VERBINDUNG_WORT, WEG_WORT } from "./organe.js";
import { MOTOR_CSS } from "./stil.js";
import { stadtGehen } from "./stadt.js";

const NG = "nicht gelesen";
const std = (n, geschaetzt) => (n == null ? null : `${String(n).replace(".", ",")} Std.${geschaetzt ? " (geschätzt)" : ""}`);
const Link = ({ zu, children }) => <a className="pm-link" href={linkAdresse(zu)}>{children}</a>;
const Teil = ({ id, titel, satz, children }) => <section className="pm-teil" aria-labelledby={`pm-${id}`} data-motor-teil={id}><h4 id={`pm-${id}`}>{tt(titel)}</h4>{satz ? <p className="pm-satz">{tt(satz)}</p> : null}{children}</section>;

/** Une liste qui commence courte ; « Alle … zeigen » ouvre le reste. */
function Liste({ zeilen, leer, zeige = 4, zeile, name }) {
  const [alle, setAlle] = useState(false);
  if (zeilen == null) return <p className="pm-leer">{tt(NG)}</p>;
  if (!zeilen.length) return <p className="pm-leer">{tt(leer)}</p>;
  return <><ul className="pm-liste">{(alle ? zeilen : zeilen.slice(0, zeige)).map(zeile)}</ul>
    {zeilen.length > zeige ? <button type="button" className="pm-mehr" aria-expanded={alle} data-geste={`motor-mehr-${name}`} onClick={() => setAlle(!alle)}>{alle ? tt("Weniger zeigen") : `${tt("Alle zeigen")} (${zeilen.length})`}</button> : null}</>;
}
const Zeile = ({ x, neben, unter }) => <li key={x.id} data-id={x.id}><b>{tt(x.titel)}</b>{neben ? <span className="pm-neben">{neben}</span> : null}{unter ? <span className="pm-unter">{unter}</span> : null}</li>;

export function AlarmKanal({ a }) {
  if (!a.darf) return null;
  return <section className="pm-alarm" data-zustand={a.zustand} role={a.zustand === "alarm" ? "alert" : undefined} aria-label={tt("Alarmkanal der Geschäftsführung")}>
    <p className="pm-alarm-kopf"><b>{tt("Alarmkanal")}</b><span>{tt(a.satz)}</span></p>
    {a.meldungen.length ? <ul className="pm-liste">{a.meldungen.map((m) => <li key={m.id} data-akut={m.akut ? "" : undefined}><b>{tt(m.titel)}</b><span className="pm-neben">{m.zeitText}</span><span className="pm-unter">{m.ort}</span></li>)}</ul> : null}
    {a.meldungen.length ? <Link zu="/gfcockpit">{tt("Im GF-Cockpit öffnen")}</Link> : null}
  </section>;
}

function Durchgang({ l, start = "getan" }) {
  const [reiter, setReiter] = useState(start);
  const R = [["getan", "Getan", l.getan], ["einspruch", "Einspruch möglich", l.einspruch], ["vor", "Wartet auf euch", l.schlaegtVor], ["gebremst", "Gebremst", l.gebremst]];
  return <Teil id="durchgang" titel="Der Motor" satz={l.satz}>
    {l.testmodus === true ? <p className="pm-hinweis">{tt("Testmodus: Der Motor rechnet, führt aber nichts aus.")}</p> : null}
    {l.letzter && !l.letzter.ueberfaellig ? <p className="pm-unter">{[l.imLauf == null ? null : `${mehrzahl(l.imLauf, "Aktion", "Aktionen")} ausgeführt`, l.vorgeschlagenImLauf == null ? null : `${l.vorgeschlagenImLauf} vorgeschlagen`, l.glockenImLauf == null ? null : mehrzahl(l.glockenImLauf, "Glocke", "Glocken")].filter(Boolean).join(" · ")}{l.naechster ? ` · ${l.naechster.herkunft} (${tt("geschätzt")})` : ""}</p> : null}
    <div className="pm-reiter" role="group" aria-label={tt("Was der Motor tut")}>{R.map(([k, n, z]) => <button key={k} type="button" aria-pressed={reiter === k} data-geste={`motor-reiter-${k}`} onClick={() => setReiter(k)}>{tt(n)} <span>{z == null ? "–" : z.length}</span></button>)}</div>
    {reiter === "getan" ? <Liste name="getan" zeilen={l.getan} leer="In den letzten 24 Stunden nichts selbst ausgeführt." zeile={(x) => <Zeile key={x.id} x={x} neben={x.zeitText} unter={x.imLauf ? tt("im letzten Durchgang") : null} />} /> : null}
    {reiter === "einspruch" ? <Liste name="einspruch" zeilen={l.einspruch} leer="Gerade läuft keine Einspruchsfrist." zeile={(x) => <Zeile key={x.id} x={x} neben={x.rest ? `${tt("noch")} ${x.rest}` : x.abgelaufen ? tt("Frist vorbei, geht im nächsten Durchgang los") : tt(NG)} unter={`${tt("Einspruch bis")} ${x.bisText}`} />} /> : null}
    {reiter === "vor" ? <Liste name="vor" zeilen={l.schlaegtVor} leer="Kein Vorschlag offen." zeile={(x) => <Zeile key={x.id} x={x} neben={`${tt("braucht")} ${tt(x.braucht)}`} unter={[`${tt("seit")} ${x.zeitText}`, x.schutz ? `${tt("Schutz")}: ${tt(x.schutz)}` : null].filter(Boolean).join(" · ")} />} /> : null}
    {reiter === "gebremst" ? <Liste name="gebremst" zeilen={l.gebremst} leer="In den letzten 7 Tagen hat kein Schutz etwas gebremst." zeile={(x) => <Zeile key={x.id} x={x} neben={x.n > 1 ? `${x.n} ${tt("Mal")}` : null} unter={`${tt(x.warum)} ${tt("Zuletzt")}: ${x.zeitText}`} />} /> : null}
    {l.lohnManuell ? <p className="pm-unter">{mehrzahl(l.lohnManuell, "Auftrag betrifft", "Aufträge betreffen")} {tt("den Lohn. Das bleibt immer bei dir.")}</p> : null}
    {reiter === "vor" || reiter === "einspruch" ? <Link zu="/mein_zwilling">{tt("In „Mein Zwilling“ entscheiden")}</Link> : null}
  </Teil>;
}

/** Une perturbation, entière : quoi, depuis quand, pourquoi, qui s'en charge, où la régler. */
const stoerungZeile = (x) => <li key={x.id} data-id={x.id} data-ton={x.da ? x.schwere : "voraus"}><b>{x.titel}</b><span className="pm-neben">{x.wann ? `${tt(x.wann)}${x.fristText && !x.wann.includes(x.fristText) ? `, ${x.fristText}` : ""}` : x.seitText}</span>
    {x.schritt || x.ursache ? <span className="pm-unter">{x.schritt || `${tt(x.tun ? "Zu tun" : "Warum")}: ${x.ursache}`}</span> : null}
    <span className="pm-unter">{[`${tt("Zuständig")}: ${x.verantwortlich.length ? x.verantwortlich.join(", ") : tt("niemand eingetragen")}`, std(x.stunden, x.geschaetzt), x.platz ? x.platz.name : tt("ohne Platz auf der Kette"), `${tt("Quelle")}: ${tt(x.quelle)}${x.wann && x.seit ? `, ${x.seitText}` : ""}`].filter(Boolean).join(" · ")}</span>
    {x.schirm ? <a className="pm-tun" href={linkAdresse(x.schirm.pfad)} data-geste="motor-stoerung-oeffnen">{tt("Öffnen")}: {tt(x.schirm.name)}</a> : null}</li>;

const PLATZ_WORT = { laedt: "wird gelesen …", ungelesen: NG, teil: "nicht alles gelesen", still: "keine Meldung", ruhig: "ruhig" };
const fehltSatz = (p) => (p && p.fehlt.length ? `${tt("Nicht gelesen")}: ${p.fehlt.map((x) => tt(x)).join(", ")}.` : null);
/** « Keine Störung » seulement si la place a été lue en entier. */
const leerWort = (p, ganz) => ((p ? p.zustand === "ruhig" || !p.fehlt.length : ganz) ? "Keine Störung gemeldet." : "Keine Störung gemeldet. Es wurde aber nicht alles gelesen.");

function Stoerungen({ s }) {
  const [platz, setPlatz] = useState(null);
  const waehlen = (id) => setPlatz(platz === id ? null : id);
  const passt = (x) => (platz == null || (platz === "ohne" ? !x.platz : !!x.platz && x.platz.id === platz));
  const hier = s.plaetze.find((p) => p.id === platz) || null, ganz = !!s.unvollstaendig && !s.unvollstaendig.length;
  const feld = (p) => <li key={p.id}><button type="button" className="pm-platz" data-ton={p.zustand} aria-pressed={platz === p.id} data-platz={p.id} data-geste="motor-platz" onClick={() => waehlen(p.id)}>
    <b>{tt(p.name)}</b><span>{PLATZ_WORT[p.zustand] ? tt(PLATZ_WORT[p.zustand]) : [p.da ? `${p.da} ${tt("da")}` : null, p.laeuft ? `${p.laeuft} ${tt("in Bearbeitung")}` : null, p.voraus ? `${p.voraus} ${tt("in Sicht")}` : null].filter(Boolean).join(" · ")}</span>
    {p.stunden != null ? <span className="pm-std">{std(p.stunden, p.geschaetzt)}</span> : null}</button></li>;
  return <Teil id="stoerungen" titel="Störungen und Vorausschau" satz={s.satz}>
    {s.unvollstaendig && s.unvollstaendig.length ? <p className="pm-hinweis">{tt("Nicht alles gelesen bei")}: {s.unvollstaendig.map((n) => tt(n)).join(", ")}.</p> : null}
    <h5>{tt("Weg der Stunde")}</h5><ol className="pm-kette">{s.plaetze.filter((p) => p.art === "glied").map(feld)}</ol>
    <h5>{tt("Bedingungen")}</h5><ul className="pm-kette">{s.plaetze.filter((p) => p.art === "bedingung").map(feld)}</ul>
    {s.ohnePlatz ? <button type="button" className="pm-mehr" aria-pressed={platz === "ohne"} data-geste="motor-platz-ohne" onClick={() => waehlen("ohne")}>{mehrzahl(s.ohnePlatz, "Befund", "Befunde")} {tt("ohne Platz auf der Kette")}</button> : null}
    {hier ? <p className="pm-hinweis">{tt(hier.name)}. {fehltSatz(hier)}</p> : null}
    <div className="pm-zwei"><div><h5>{tt("Jetzt da")}</h5><Liste key={`d${platz}`} name="da" zeilen={s.da && s.da.filter(passt)} leer={leerWort(hier, ganz)} zeile={stoerungZeile} /></div>
      <div><h5>{tt("In Bearbeitung")}</h5><Liste key={`l${platz}`} name="laeuft" zeilen={s.laeuft && s.laeuft.filter(passt)} leer="Kein offener Ablauf dazu." zeile={stoerungZeile} />
        <h5>{tt("In Sicht")}</h5><Liste key={`v${platz}`} name="voraus" zeilen={s.voraus && s.voraus.filter(passt)} leer="Nichts in Sicht." zeile={stoerungZeile} /></div></div>
  </Teil>;
}

function Motoren({ m }) {
  const [fehlt, setFehlt] = useState(null);
  return <Teil id="motoren" titel="Die neun Motoren" satz={m.satz}><ul className="pm-motoren">{m.zeilen.map((z) => <li key={z.id} data-motor={z.id} data-zustand={z.zustand}><b>{tt(z.name)}</b><span className="pm-stand">{tt(z.wort)}</span>
    <span className="pm-unter">{tt(z.macht)}{z.gerade ? ` ${tt(z.gerade)}` : ""}</span>
    {z.ziel ? z.ziel.schirm ? <a className="pm-tun" href={linkAdresse(`/${z.ziel.schirm}`)} data-geste="motor-oeffnen">{tt(z.knopf)}</a> : <button type="button" className="pm-tun" data-geste="motor-oeffnen" onClick={() => setFehlt(stadtGehen(z.ziel) ? null : z.id)}>{tt(z.knopf)}</button> : null}
    {fehlt === z.id ? <span className="pm-hinweis" role="status">{tt("Dieser Teil ist noch nicht geladen. Bitte gleich noch einmal versuchen.")}</span> : null}</li>)}</ul>{m.quelle ? <p className="pm-unter" data-motor-quelle="">{tt(m.quelle)}</p> : null}</Teil>;
}
/** L'écart suivi jusqu'à la mesure : un maillon ouvert à la fois, celui qui freine d'abord. */
function Kreis({ k }) {
  const [wahl, setWahl] = useState(null);
  if (!k.zeilen) return <Teil id="kreis" titel="Vom Ziel zum Ergebnis" satz={k.satz} />;
  const z = k.zeilen.find((x) => x.id === wahl) || k.zeilen.find((x) => x.eng) || k.zeilen.find((x) => x.unter) || k.zeilen[0];
  return <Teil id="kreis" titel="Vom Ziel zum Ergebnis" satz={k.satz}>
    <ol className="pm-kette">{k.zeilen.map((x) => <li key={x.id}><button type="button" className="pm-platz" data-ton={x.ton === "abweichung" ? "orange" : x.ton === "gut" ? "ruhig" : x.ton === "wartet" ? "voraus" : "ungelesen"} aria-pressed={z.id === x.id} data-kreis-wahl={x.id} data-geste="motor-kreis" onClick={() => setWahl(x.id)}><b>{tt(x.name)}</b><span>{tt(x.kurz)}</span></button></li>)}</ol>
    <h5>{tt(z.name)}</h5>
    <ol className="pm-kreis" data-kreis={z.id}>{z.schritte.map((s) => <li key={s.id} data-schritt={s.id} data-linie={s.linie}><b>{tt(s.name)}</b><span>{tt(s.text)}</span>{s.quelle ? <span className="pm-unter">{tt(s.quelle)}</span> : null}
      {s.schirm ? <a className="pm-tun" href={linkAdresse(s.schirm.pfad)} data-geste="motor-kreis-oeffnen">{tt("Öffnen")}: {tt(s.schirm.name)}</a> : null}
      {s.ort ? <button type="button" className="pm-tun" data-geste="motor-kreis-ursache" onClick={() => stadtGehen(s.ort)}>{tt("Ansehen")}: {tt(s.ort.name)}</button> : null}</li>)}</ol>
    <p data-anpassen={z.anpassen.art}><b>{tt("Darf sich das Ziel anpassen?")}</b> {tt(z.anpassen.text)}</p>
    {z.anpassen.art === "vorschlag" && z.anpassen.darf ? <button type="button" className="pm-tun" data-geste="motor-kreis-ziel" onClick={() => stadtGehen({ fiche: z.id, reiter: "stellen" })}>{tt("Ziel ansehen und entscheiden")}</button> : null}
    <p className="pm-legende" aria-label={tt("Legende")}>{k.linien.map((l) => <span key={l.id} data-linie={l.id}>{tt(l.text)}</span>)}</p>
  </Teil>;
}
function Autopilot({ a, darf }) {
  return <Teil id="autopilot" titel="Was der Zwilling selbst macht" satz={a.satz}>
    <h5>{tt("Was er gemacht hat und warum")}</h5>
    <Liste name="taten" zeilen={a.taten} leer="In den letzten 28 Tagen nichts." zeile={(t) => <li key={t.id} data-ergebnis={t.ergebnis}><b>{t.titel}</b><span className="pm-neben">{t.zeitText}</span><span className="pm-unter">{tt("Warum")}: {tt(t.warum)}</span><span className="pm-unter">{tt("Ergebnis")}: {tt(t.ergebnisText)}</span></li>} />
    {a.wochen && a.taten.length ? <><h5>{tt("Woche für Woche")}</h5><ul className="pm-liste">{a.wochen.map((w) => <li key={w.id}><b>{w.text}</b><span className="pm-neben">{mehrzahl(w.anzahl, "Schritt", "Schritte")}{w.fehler ? `, ${w.fehler} ${tt("nicht gelungen")}` : ""}</span></li>)}</ul></> : null}
    <h5>{tt("Was er mehr machen könnte")}</h5>
    <Liste name="mehr-selbst" zeilen={a.vorschlaege} leer="Zurzeit schlägt er nichts vor. Dafür braucht er mehr Ausführungen ohne Korrektur." zeile={(v) => <li key={v.id}><b>{v.titel}</b><span className="pm-unter">{tt("Heute")}: {tt(v.heute)}. {tt("Möglich")}: {tt(v.dann)}.</span><span className="pm-unter">{tt(v.beleg)}</span></li>} />
    {a.vorschlaege && a.vorschlaege.length && darf ? <Link zu="/zwilling_regler">{tt("Entscheiden, was er darf")}</Link> : null}
    <h5>{tt("Was er in jedem Bereich darf")}</h5>
    {a.bereiche ? <ul className="pm-liste">{a.bereiche.map((b) => <li key={b.id} data-bereich={b.id}><b>{tt(b.name)}</b><span className="pm-neben">{tt(b.wort)}</span>{b.fest ? <span className="pm-unter">{tt("Geld bleibt, wie du es eingestellt hast. Der Zwilling schlägt hier nichts vor.")}</span> : <button type="button" className="pm-mehr" data-geste="motor-bereich" onClick={() => stadtGehen({ fiche: b.id, reiter: "stellen" })}>{tt("Ändern")}<span className="pm-nur-hoeren"> {tt(b.name)}</span></button>}</li>)}
      <li><b>{tt("Lohn")}</b><span className="pm-neben">{tt("macht immer ein Mensch")}</span></li></ul> : <p className="pm-leer">{tt(NG)}</p>}
  </Teil>;
}

function Stufen({ a }) {
  const [stufe, setStufe] = useState(null), [suche, setSuche] = useState("");
  if (!a.gelesen) return <Teil id="stufen" titel="Wie selbstständig ist der Zwilling?" satz={a.satz} />;
  return <Teil id="stufen" titel="Wie selbstständig ist der Zwilling?" satz={a.satz}>
    <div className="pm-stufen" role="group" aria-label={tt("Nach Stufe filtern")}>{a.jeStufe.map((s) => <button key={s.n} type="button" aria-pressed={stufe === s.n} title={tt(s.rolle)} data-stufe={s.n} data-geste="motor-stufe" onClick={() => setStufe(stufe === s.n ? null : s.n)}><i>{s.n}</i><b>{tt(s.name)}</b><span>{s.anzahl}</span></button>)}</div>
    <p className="pm-unter">{stufe ? `${tt(a.jeStufe[stufe - 1].rolle)} ` : ""}{a.summe ? `${tt("In 28 Tagen")}: ${mehrzahl(a.summe.ausgefuehrt, "Ausführung", "Ausführungen")}, ${mehrzahl(a.summe.korrigiert, "Korrektur", "Korrekturen")} ${tt("durch Menschen")}, ${mehrzahl(a.summe.fehler, "Fehler", "Fehler")}.` : `${tt("Verlauf")}: ${tt(NG)}.`}{a.reif ? ` ${mehrzahl(a.reif, "Aktion könnte", "Aktionen könnten")} ${tt("mehr selbst machen.")}` : ""}</p>
    <label className="pm-suche"><span>{tt("Aktion suchen")}</span><input type="search" value={suche} onChange={(e) => setSuche(e.target.value)} /></label>
    <Liste key={`${stufe}|${suche}`} name="stufen" zeige={6} zeilen={autonomieFiltern(a.zeilen, { stufe, suche })} leer="Keine Aktion passt dazu." zeile={(z) => <li key={z.id} data-urteil={z.urteil.art}><b>{tt(z.titel)}</b><span className="pm-neben">{z.stufe ? `${tt(a.jeStufe[z.stufe - 1].name)} (${tt("Stufe")} ${z.stufe})` : tt(NG)}</span>
      <span className="pm-unter">{tt(z.urteil.text)}{z.verlauf && z.verlauf.gesamt ? ` ${z.verlauf.ausgefuehrt} ${tt("ausgeführt")} · ${z.verlauf.korrigiert} ${tt("korrigiert")} · ${z.verlauf.fehler} ${tt("Fehler")}` : ""}{z.ort ? ` · ${z.ort}` : ""}</span></li>} />
    {a.darf ? <Link zu="/zwilling_regler">{tt("Einstellen, was der Zwilling darf")}</Link> : null}
  </Teil>;
}

/** Un organe de l'intérieur : ce qu'il fait, ses assistants, ses briques. */
function OrganInnen({ o, assistenten }) {
  return <><p className="pm-satz">{tt(o.macht)}</p>
      <ol className="pm-kreis"><li data-linie={o.weg === "aktiv" ? "voll" : "gepunktet"}><b>{tt("Bekommt")}</b><span>{tt(o.ein)}.</span></li><li data-linie={o.weg === "aktiv" ? "voll" : "gepunktet"}><b>{tt("Gibt weiter")}</b><span>{tt(o.aus)}.</span><span className="pm-unter">{tt("Weg")}: {tt(o.wegText)}</span></li></ol>
      {assistenten.some((a) => a.organ === o.id) ? <><h5>{tt("Assistenten")}</h5><ul className="pm-liste">{assistenten.filter((a) => a.organ === o.id).map((a) => <Assistent key={a.id} a={a} />)}</ul></> : null}
      <details className="pm-bau"><summary>{tt("Bausteine")} ({o.zahl == null ? tt(NG) : `${o.verbunden} ${tt("von")} ${o.zahl} ${tt("verbunden")}`})</summary><Liste key={o.id} name="bausteine" zeige={6} zeilen={o.bausteine} leer="Keine Bausteine." zeile={(b) => <li key={b.id}><b>{b.link ? <Link zu={b.link}>{tt(b.name)}</Link> : tt(b.name)}</b><span className="pm-neben">{tt(b.verbindung ? VERBINDUNG_WORT[b.verbindung] : NG)}</span>
        <span className="pm-unter">{[b.fenster, b.an === false ? tt("ausgeschaltet") : null, b.lohn ? tt("bleibt im Lohnbereich") : null].filter(Boolean).join(" · ")}</span></li>} /></details></>;
}
function Organ({ o, assistenten }) {
  return <Teil id="organ" titel="Gerade jetzt" satz={o.gerade.text}><div data-organ-offen={o.id}><OrganInnen o={o} assistenten={assistenten} /></div></Teil>;
}
function Organe({ o, assistenten }) {
  const [offen, setOffen] = useState(null);
  const wahl = o.organe.find((x) => x.id === offen) || null;
  return <Teil id="organe" titel="Die 7 Organe" satz="Was jedes Organ gerade tut und woraus es besteht.">
    <ul className="pm-organe">{o.organe.map((x) => <li key={x.id}><button type="button" aria-expanded={offen === x.id} data-aktiv={x.gerade.aktiv === true ? "" : undefined} data-weg={x.weg} data-organ={x.id} data-geste="motor-organ" onClick={() => setOffen(offen === x.id ? null : x.id)}>
      <b>{tt(x.name)}</b><span>{tt(x.gerade.text)}</span><small>{x.zahl == null ? tt(NG) : `${x.verbunden} ${tt("von")} ${x.zahl} ${tt("Bausteinen verbunden")} · ${tt(x.wegText)}`}</small></button></li>)}</ul>
    <p className="pm-legende" aria-label={tt("Legende")}><span data-linie="voll">{tt(WEG_WORT.aktiv)}</span><span data-linie="gepunktet">{tt(WEG_WORT.unvollstaendig)}</span></p>
    {wahl ? <div className="pm-innen" data-organ-offen={wahl.id}><OrganInnen o={wahl} assistenten={assistenten} /></div> : null}
    <h5>{tt("Assistenten, die gerade etwas melden")}</h5>
    <Liste name="assistenten" zeige={6} zeilen={assistenten.every((a) => a.meldet == null) ? null : assistenten.filter((a) => a.meldet)} leer="Gerade meldet kein Assistent etwas für dein Profil." zeile={(a) => <Assistent key={a.id} a={a} mitOrgan />} />
  </Teil>;
}
const Assistent = ({ a, mitOrgan = false }) => <li data-assistent={a.id}><b>{a.link ? <Link zu={a.link}>{tt(a.name)}</Link> : tt(a.name)}</b><span className="pm-neben">{a.platz ? `→ ${tt(a.platz.name)}` : ""}</span>
  <span className="pm-unter">{[mitOrgan ? tt(a.organName) : tt(a.macht), tt(a.gerade), std(a.stunden, a.geschaetzt)].filter(Boolean).join(" · ")}</span>
  {a.arten && a.arten.length ? <span className="pm-unter">{a.arten.map((x) => `${x.art}${x.rollen.length ? ` (${x.rollen.join(", ")})` : ""}`).join(" · ")}</span> : null}</li>;

function Anschluesse({ a }) {
  return <Teil id="anschluesse" titel="Die 7 Anschlüsse" satz={a.satz}>
    <ul className="pm-anschluesse">{a.zeilen.map((z) => <li key={z.nr} data-strich={z.strich} data-urteil={z.urteil || "ungelesen"} data-anschluss={z.nr}><details><summary><i aria-hidden="true" /><b>{z.nr}. {tt(z.name)}</b><span>{tt(z.wort)}</span></summary>
      <p>{tt(z.ziel)} {tt(z.satz)}</p>{z.braucht ? <p className="pm-hinweis">{tt(z.braucht)}</p> : null}
      {z.fehlt && z.fehlt.length ? <p className="pm-unter">{tt("Noch offen")}: {z.fehlt.map((f) => `${f.name} (${tt(VERBINDUNG_WORT[f.verbindung])})`).join(", ")}</p> : null}</details></li>)}</ul>
  </Teil>;
}

/** Ce qui touche une gare ou une condition : maintenant, en travail, puis en vue. */
function Platz({ s, id, assistenten }) {
  const helfer = assistenten.filter((a) => a.platz && a.platz.id === id);
  const hier = (l) => l && l.filter((x) => x.platz && x.platz.id === id), p = s.plaetze.find((x) => x.id === id) || null;
  return <Teil id="platz" titel="Störungen und Vorausschau" satz={p && p.zustand === "laedt" ? "Wird gelesen …" : null}>{fehltSatz(p) ? <p className="pm-hinweis">{fehltSatz(p)}</p> : null}
    <h5>{tt("Jetzt da")}</h5><Liste name="platz-da" zeilen={hier(s.da)} leer={leerWort(p, false)} zeile={stoerungZeile} />
    {hier(s.laeuft) && hier(s.laeuft).length ? <><h5>{tt("In Bearbeitung")}</h5><Liste name="platz-laeuft" zeilen={hier(s.laeuft)} leer="" zeile={stoerungZeile} /></> : null}
    <h5>{tt("In Sicht")}</h5><Liste name="platz-voraus" zeilen={hier(s.voraus)} leer="Nichts in Sicht." zeile={stoerungZeile} />
    {helfer.length ? <><h5>{tt("Assistenten, die hier helfen")}</h5><ul className="pm-liste">{helfer.map((a) => <Assistent key={a.id} a={a} />)}</ul></> : null}</Teil>;
}
const Sicht = ({ s }) => <Teil id="sicht" titel="Was in Sicht ist"><Liste name="sicht" zeige={8} zeilen={s.voraus} leer="Nichts in Sicht." zeile={stoerungZeile} /></Teil>;

/** Les blocs d'un lieu de la ville (ort.js), dans l'ordre demandé. */
export function MotorTeile({ modell: m, ort, teile, onNeu = null }) {
  const organ = m.organe.organe.find((x) => x.element === ort) || null;
  const B = {
    alarm: () => <AlarmKanal a={m.alarm} />, kreis: () => <Kreis k={m.kreis} />, motoren: () => <Motoren m={m.motoren} />, autopilot: () => <Autopilot a={m.autopilot} darf={m.autonomie.darf === true} />, durchgang: () => <Durchgang l={m.lauf} />, vorschlaege: () => <Durchgang l={m.lauf} start="vor" />, stoerungen: () => <Stoerungen s={m.stoerungen} />,
    stufen: () => <Stufen a={m.autonomie} />, organe: () => <Organe o={m.organe} assistenten={m.assistenten} />, organ: () => (organ ? <Organ o={organ} assistenten={m.assistenten} /> : null),
    anschluesse: () => <Anschluesse a={m.anschluesse} />, platz: () => <Platz s={m.stoerungen} id={ort} assistenten={m.assistenten} />, sicht: () => <Sicht s={m.stoerungen} />,
  };
  return <div className="ps-motor" data-anker="planspiel.motor-1222" data-ort={ort}><style>{MOTOR_CSS}</style>
    {teile.includes("alarm") ? B.alarm() : null}
    <header className="pm-kopf"><h3>{tt("Der Zwilling bei der Arbeit")}</h3><p className="pm-unter">{tt("Stand")} {datumDe(m.jetzt)}, {uhrDe(m.jetzt)} {tt("Uhr")}{m.nichtGelesen.length ? ` · ${tt("Nicht gelesen")}: ${m.nichtGelesen.map((x) => tt(x.text)).join(", ")}` : ""}</p>
      {onNeu ? <button type="button" className="pm-mehr" data-geste="motor-neu-lesen" onClick={onNeu}>{tt("Neu lesen")}</button> : null}</header>
    <div className="pm-gitter">{teile.filter((t) => t !== "alarm" && B[t]).map((t) => <Fragment key={t}>{B[t]()}</Fragment>)}</div>
  </div>;
}
