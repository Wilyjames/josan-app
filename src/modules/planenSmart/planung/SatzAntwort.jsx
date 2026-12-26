// S6-PLANEN (V5 §7.4.4, §7.4.6) — la réponse à une phrase : ce qui a été compris, le brouillon ou le chiffre, puis le geste. Rien ne s'écrit sans un clic,
// et chaque clic passe par la porte de l'hôte (setP, la feuille « Tag duplizieren », copyWeek, le barème).
import { useEffect, useRef, useState } from "react";
import { tt } from "../../../i18n.js";
import { clean, namensSchluessel } from "../../../lib/format.js";
import { vorschlagGruende, offenText } from "../../../lib/planung/wochenVorschlag.js";
import { ersatzLauf, wasWaereLauf, variantenLauf, kennzahlen, stundenText } from "../../../lib/planung/wochenLots.js";
import { distanzLage } from "../../../lib/planung/einstellungen.js";
import { STRATEGIE_LABEL, STRATEGIE_SATZ } from "../../einsatzsteuerung/logic.js";
import { ART, BEISPIELE, FRAGE, kastenMehrereTage, stellenVon, tauschLauf, tauschGrundText, tauschGeht, TAUSCH_UNGEPRUEFT, entfernung, naechstePersonen, warumZeilen } from "./saetze.js";
import { NUR_FRAGEN, NUR_FRAGEN_TEXT } from "./nurFragen.js";
import { MachbarKopf, ZuBestaetigen } from "./Machbar.jsx";
import { IstLuecken } from "./Luecken.jsx"; import { Gemerkt, VariantenKosten } from "./VergleichSmart.jsx"; import { useGemerkt } from "./useGemerkt.js";
import { LehreAntwort } from "./LehreAntwort.jsx"; import { UnterkunftAntwort } from "./UnterkunftAntwort.jsx";
import { useZusagenDa } from "./zusagenDa.js"; import { frageOffen } from "../../../lib/frage.js";
import "./planungSmart.css";

const FEHLT = { baustelle: "die Baustelle", tag: "der Tag", tag_ausserhalb: "ein Tag dieser Woche", tag_widerspruch: "ein Datum, das zum Wochentag passt", uhrzeit: "die Uhrzeit (von … bis …)", posten: "mindestens eine Funktion" };
const Knopf = ({ stark = false, onClick, ...r }) => <button type="button" onClick={onClick} className={"pa2-btn" + (stark ? " pa2-btn-stark" : "")} {...r} />;
const gruende = (f) => vorschlagGruende(f, tt).map((g) => g.text).join(" · ");
/** Le plan lui-même dit si la personne est posée : un clic refusé par la porte ne s'affiche jamais comme fait. */
const steht = (week, s, name) => { const z = week?.blocks?.[s.bi]?.pers?.[s.pi]?.perDay?.[s.d]; return !!z && namensSchluessel(clean(z.abgerechnet) || clean(z.gemeldet)) === namensSchluessel(name); };

export function SatzBeispiele({ onWahl, liste = BEISPIELE }) {
  return (
    <details className="ps-nicht" data-anker="planung.satz-beispiele">
      <summary>{tt(liste === BEISPIELE ? "Was kann ich schreiben?" : "Was kann ich fragen?")}</summary>
      <div className="pa2-akt">{liste.map((b) => <button key={b} type="button" className="pa2-chip" onClick={() => onWahl(b)}>{b}</button>)}</div>
    </details>
  );
}

const MIT_JA = new Set([ART.PLANEN, ART.ERSATZ, ART.DUPLIZIEREN, ART.WOCHE_KOPIEREN]);
export default function SatzAntwort(p) {
  // 24.12 : un ordre venu de Josan avec son Ja, mais que le plan lit comme une question ou une demande de précision : Josan le sait tout de suite.
  useAuto(p.auto && !MIT_JA.has(p.befehl.art), true, () => ({ offen: true, text: p.befehl.art === ART.RUECKFRAGE && p.befehl.frage ? tt(p.befehl.frage) : tt("Der Plan zeigt dort die Antwort. Eingetragen ist nichts.") }), p.onErgebnis);
  return <div className="pa2-ersatz pa2-satz-antwort ps-antwort" data-anker="planung.satz-smart" data-art={p.befehl.art} role="status"><Inhalt {...p} /></div>;
}
function Inhalt(p) {
  switch (p.befehl.art) {
    case NUR_FRAGEN: return <p className="ps-satz ps-klar">{tt(NUR_FRAGEN_TEXT)}</p>;
    case ART.RUECKFRAGE: return <Rueckfrage {...p} />;
    case ART.PLANEN: return <Planen {...p} />;
    case ART.ERSATZ: return <Ersatz {...p} />;
    case ART.TAUSCH: return <Tausch {...p} />;
    case ART.WENN: return <Wenn {...p} />;
    case ART.DUPLIZIEREN: return <Frage {...p} text={`${p.befehl.baustelle}: ${p.tagText(p.befehl.von)} → ${p.befehl.nach.map(p.tagText).join(", ")}`} hinweis="Es öffnet sich die Vorschau. Geschrieben wird erst nach deinem Ja dort." knopf="Vorschau öffnen"
      onJa={p.onDuplizieren && (() => { p.onDuplizieren(p.befehl.bi, p.befehl.von, p.befehl.nach); p.onFertig(); })}
      onAuto={p.onDuplizieren && (async () => { const e = await p.onDuplizieren(p.befehl.bi, p.befehl.von, p.befehl.nach, { ja: true }); p.onFertig(); return e === true ? { getan: true, text: `${p.befehl.baustelle}: ${p.tagText(p.befehl.von)} → ${p.befehl.nach.map(p.tagText).join(", ")}` } : { offen: true, text: typeof e === "string" ? e : "Im Zieltag steht schon etwas. Der Plan fragt dort: überschreiben oder ergänzen?" }; })} />;
    case ART.WOCHE_KOPIEREN: return <Frage {...p} text={tt("Diese Woche auf die nächste kopieren?")} hinweis="Personen, die dort nicht eingeplant werden dürfen, bleiben draußen und werden genannt. Ihr Posten bleibt offen." knopf="Woche kopieren"
      onJa={p.onWocheKopieren && (() => { p.onWocheKopieren(); p.onFertig(); })}
      onAuto={p.onWocheKopieren && (async () => { const e = await p.onWocheKopieren(); p.onFertig(); return typeof e === "string" ? { offen: true, text: e } : { getan: true, text: "Die Woche ist auf die nächste kopiert." }; })} />;
    case ART.STRATEGIE: return p.strategie === p.befehl.strategie ? <p className="ps-satz ps-klar">{tt("Diese Reihenfolge gilt schon")}: {tt(STRATEGIE_LABEL[p.befehl.strategie])}.</p>
      : <Frage {...p} text={`${tt("Reihenfolge der Vorschläge")}: ${tt(STRATEGIE_LABEL[p.strategie] || "")} → ${tt(STRATEGIE_LABEL[p.befehl.strategie])}`} hinweis={STRATEGIE_SATZ[p.befehl.strategie]} knopf="Reihenfolge ändern"
        onJa={p.onStrategie && (() => { p.onStrategie(p.befehl.strategie); p.onFertig(); })} />;
    case ART.ENTFERNUNG: return <Weit {...p} />;
    case ART.NAECHSTE: return <Naechste {...p} />;
    case ART.STRECKEN: return <Strecken {...p} />;
    case ART.WARUM: return <Warum {...p} />;
    case ART.LEHRE: return <LehreAntwort {...p} />;
    case ART.UNTERKUNFT: return <UnterkunftAntwort {...p} />;
    case ART.VERGLEICH: return <Vergleich {...p} />;
    case ART.MERKEN: return <Merken {...p} />;
    case ART.GEMERKT: return <GemerkteZeigen {...p} />;
    case ART.IST: return p.istDaten ? <IstLuecken {...p.istDaten} /> : <p className="ps-satz ps-offen">{tt("Die Ist-Zeiten sind noch nicht gelesen.")}</p>;
    default: return null;
  }
}
/** 24.12 (« un seul Ja suffit dans Josan ») : l'ordre arrivé avec le Ja déjà donné lance son geste une fois, par la même porte que le bouton. */
function useAuto(auto, bereit, tun, onErgebnis) {
  const fertig = useRef(false);
  useEffect(() => { if (!auto || fertig.current || !bereit) return; fertig.current = true; const nein = { offen: true, text: "Das ließ sich im Plan nicht ausführen." }; let e; try { e = tun(); } catch (f) { console.warn("[planung] auto", f); e = nein; }
    Promise.resolve(e).then((x) => x, () => nein).then((x) => { if (onErgebnis) onErgebnis(x || { offen: true, text: "In dieser Ansicht wird nichts eingetragen." }); }); }, [auto, bereit]);   // eslint-disable-line react-hooks/exhaustive-deps
}
function Frage({ text, hinweis, knopf, onJa, onAuto, onFertig, auto, onErgebnis }) {
  useAuto(auto && onAuto !== undefined, true, () => (onAuto ? onAuto() : null), onErgebnis);
  return (<>
    <p className="pa2-wer">{text}</p>
    {hinweis ? <p className="ps-satz">{tt(hinweis)}</p> : null}
    <div className="pa2-akt"><Knopf stark data-anker="planung.satz-ja" disabled={!onJa} title={onJa ? "" : tt("In dieser Ansicht wird nichts eingetragen.")} onClick={() => onJa()}>{tt(knopf)}</Knopf><Knopf onClick={onFertig}>{tt("Verwerfen")}</Knopf></div>
  </>);
}
function Rueckfrage({ befehl, onWahl, satz }) {
  const person = befehl.frage === FRAGE.PERSON || befehl.frage === FRAGE.ZWEI_PERSONEN;
  return (<>
    <p className="ps-satz ps-klar">{tt(befehl.frage)}</p>
    {befehl.auswahl && person && satz ? <div className="pa2-akt">{befehl.auswahl.map((n) => <button key={n} type="button" className="pa2-chip" onClick={() => onWahl(genau(satz, n))}>{n}</button>)}</div>
      : befehl.auswahl ? <p className="ps-satz">{befehl.auswahl.join(", ")}</p> : null}
  </>);
}
/** « Ersatz für Muster » + « Adel Muster » → le mot ambigu devient le nom entier. */
const genau = (satz, name) => { for (const t of name.split(/\s+/)) { const re = new RegExp(`(^|\\s)${t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?=$|[\\s,?.!])`, "i"); if (re.test(satz)) return satz.replace(re, `$1${name}`); } return `${satz} ${name}`; };

function Planen({ befehl, onKasten, tagText, onFertig, auto, onErgebnis }) {
  const w = befehl.satz.werte, fehlt = befehl.satz.fehlend, kasten = kastenMehrereTage(befehl);
  useAuto(auto, true, () => { if (fehlt.length) return { offen: true, text: `Es fehlt noch: ${fehlt.map((f) => FEHLT[f] || f).join(", ")}.` }; if (!onKasten || !kasten) return null;
    if (onKasten(kasten, { ...w, d: befehl.tage[0], tage: befehl.tage }) === false) return { offen: true, text: "Der Plan hat Nein gesagt: Der Monat ist abgeschlossen." }; onFertig(); return { getan: true, text: `${w.baustelle} ist angelegt: ${befehl.tage.map(tagText).join(", ").replace(/\.$/u, "")}.` }; }, onErgebnis);
  return (<>
    <p className="pa2-wer">{w.baustelle || "…"} · {befehl.tage.map(tagText).join(", ")} · {w.von ? `${w.von}-${w.bis}` : "…"}</p>
    {w.posten.length ? <p className="ps-satz">{w.posten.map((x) => `${x.anzahl} × ${x.funktion}`).join(" · ")} · {tt("je Tag")}</p> : null}{(befehl.satz.lehre || []).map((x) => <p key={x} className="ps-satz" data-anker="planung.satz-lehre-wirkt">{tt(x)}</p>)}
    {fehlt.length ? <p className="ps-satz ps-offen" data-anker="planung.satz-fehlt">{tt("Es fehlt noch")}: {fehlt.map((f) => tt(FEHLT[f] || f)).join(", ")}.</p>
      : <div className="pa2-akt"><Knopf stark data-anker="planung.satz-ja" disabled={!onKasten || !kasten} onClick={() => { if (onKasten(kasten, { ...w, d: befehl.tage[0], tage: befehl.tage }) !== false) onFertig(); }}>{tt("Baustelle anlegen")}</Knopf><Knopf onClick={onFertig}>{tt("Verwerfen")}</Knopf></div>}
  </>);
}

/** Un calcul par ordre, en tranches ; l'échec se dit. */
function useLauf(rechnen, machen) {
  const [e, setE] = useState({ laeuft: true });
  useEffect(() => { let weg = false; Promise.resolve().then(() => rechnen(machen, () => weg)).then((r) => { if (!weg && r) setE({ r }); }, (f) => { console.warn("[planung] satz", f); if (!weg) setE({ fehler: true }); }); return () => { weg = true; }; }, []);   // eslint-disable-line react-hooks/exhaustive-deps -- un ordre = un montage (clé posée par le panneau)
  return e;
}
const Laeuft = ({ e }) => <p className="ps-satz">{tt(e.fehler ? "Das ließ sich nicht berechnen." : "Wily prüft Fahrt, Bett und Fahrzeug …")}</p>;

function Ersatz({ befehl, week, ctxFuer, gewichte, rechnen, onUebernehmen, tagText, auto, onErgebnis, nurFragen = false }) {
  const [stellen] = useState(() => stellenVon(week, befehl.person.name, befehl.tage)); const wocheJetzt = useRef(week); useEffect(() => { wocheJetzt.current = week; });
  const e = useLauf(rechnen, function* (richter) { const l = []; for (const s of stellen) l.push(yield* ersatzLauf({ week, ctxFuer, gewichte, punkt: { ...s, name: befehl.person.name, art: "tuer" }, richter })); return l; });
  const zusagen = useZusagenDa(auto && stellen.length > 0, week && week.tag);   // 25.12 (ZWILLING-SMART-4) : sans les confirmations de cette semaine, le plan ne sait pas qui a déjà dit oui : il ne demandait rien et ne prévenait personne
  useAuto(auto, !stellen.length || ((!!e.r || !!e.fehler) && zusagen !== "laedt"), () => {   // le premier nom proposé de chaque poste, par `setP` comme le bouton « Ersetzen »
    if (!stellen.length) return { offen: true, text: `${befehl.person.name} ist in dieser Woche dort nicht eingeplant.` }; if (zusagen === "fehlt") return { offen: true, text: "Die Bestätigungen dieser Woche sind noch nicht gelesen. Es ist nichts eingetragen, versuch es gleich noch einmal." }; if (!e.r) return { offen: true, text: "Der Ersatz ließ sich nicht berechnen." }; if (!onUebernehmen) return null;
    const gesetzt = [], offen = []; stellen.forEach((s, i) => { const x = e.r[i], z = x && x.gemessen ? x.zeile : null; if (z && z.vorschlag) { onUebernehmen({ ...s, art: "tuer" }, z.vorschlag); gesetzt.push({ s, name: z.vorschlag }); } else offen.push(tagText(s.d)); });
    if (!gesetzt.length) return { offen: true, text: `Für ${befehl.person.name} hat der Plan niemanden gefunden, der passt.` };
    // Le plan lui-même dit si le nom est posé : une question de l'écran (« Bestätigte Schicht ändern? ») ou un refus de la porte ne se dit jamais « fait ».
    return new Promise((fertig) => { let gefragt = false, n = 0; const schauen = () => { if (frageOffen() && n < 300) { gefragt = true; n += 1; setTimeout(schauen, 400); return; } if (gefragt) { gefragt = false; setTimeout(schauen, 900); return; } const da = gesetzt.filter((g) => steht(wocheJetzt.current, g.s, g.name)), wort = (l) => l.map((g) => `${tagText(g.s.d)} ${g.name}`).join(", ");
      fertig(da.length === gesetzt.length ? { getan: true, text: `Ersatz für ${befehl.person.name}: ${wort(da)}.${offen.length ? ` Ohne Ersatz: ${offen.join(", ")}.` : ""}` }
        : { offen: true, text: `${da.length ? `Eingetragen: ${wort(da)}. ` : ""}Der Plan fragt dort noch, bevor er ${wort(gesetzt.filter((g) => !da.includes(g)))} ${frageOffen() || !n ? "einträgt" : "einträgt; dort hast du nicht zugestimmt"}.` }); }; setTimeout(schauen, 900); });
  }, onErgebnis);
  if (!stellen.length) return <p className="ps-satz ps-klar">{befehl.person.name} {tt("ist in dieser Woche dort nicht eingeplant.")}</p>;
  if (!e.r) return <Laeuft e={e} />;
  return stellen.map((s, i) => {
    const x = e.r[i], z = x && x.gemessen ? x.zeile : null, da = z && [z.vorschlag, ...z.alternativen.map((a) => a.name)].filter(Boolean).find((n) => steht(week, s, n));
    return (
      <div key={`${s.bi}|${s.pi}|${s.d}`} className="ps-luecke" data-anker="planung.satz-ersatz">
        <b>{tagText(s.d)} · {s.baustelle || tt("ohne Titel")} · {s.funktion}</b>
        {!z ? <p className="ps-satz">{tt("Der Ersatz ließ sich nicht berechnen.")}</p> : da ? <p className="ps-satz ps-klar">✓ {da} {tt("ist eingetragen.")}</p> : !z.vorschlag ? <p className="ps-satz ps-offen">{offenText(z, tt)}</p> : (<>
          <p className="ps-satz ps-klar">→ {z.vorschlag}</p><p className="ps-satz">{gruende(z.fakten)}{x.kosten.minuten == null ? "" : ` · ${tt("Diese Woche")}: ${stundenText(x.kosten.wocheVorher)} → ${stundenText(x.kosten.wocheNachher)}`}</p><ZuBestaetigen fakten={z.fakten} />
          {nurFragen ? (z.alternativen.length ? <p className="ps-satz">{tt("Auch möglich")}: {z.alternativen.map((a) => a.name).join(", ")}</p> : null) : <div className="pa2-akt"><Knopf stark data-anker="planung.satz-ja" disabled={!onUebernehmen} onClick={() => onUebernehmen({ ...s, art: "tuer" }, z.vorschlag)}>{tt("Ersetzen")}</Knopf>
            {z.alternativen.map((a) => <button key={a.name} type="button" className="pa2-chip" title={gruende(a.fakten)} disabled={!onUebernehmen} onClick={() => onUebernehmen({ ...s, art: "tuer" }, a.name)}>{a.name}</button>)}</div>}
        </>)}
      </div>);
  });
}

function Tausch({ befehl, week, ctxFuer, gewichte, stammdaten, rechnen, onUebernehmen, tagText, nurFragen = false }) {
  const [start] = useState(week);
  const e = useLauf(rechnen, (richter) => tauschLauf({ week: start, a: befehl.a.name, b: befehl.b.name, d: befehl.d, ctxFuer, gewichte, stammdaten, richter }));
  if (!e.r) return <Laeuft e={e} />;
  if (e.r.fehlt) return <p className="ps-satz ps-klar">{e.r.fehlt} {tt("ist an diesem Tag nicht eingeplant.")}</p>;
  if (e.r.mehrere) return <p className="ps-satz ps-klar">{e.r.mehrere} {tt("hat an diesem Tag mehrere Schichten. Bitte im Plan von Hand tauschen.")}</p>;
  const geht = tauschGeht(e.r), fertig = e.r.seiten.filter((s) => steht(week, s.stelle, s.kommt)).length;
  return (<>
    <p className="pa2-wer">{tagText(befehl.d)}: {befehl.a.name} ⇄ {befehl.b.name}</p>
    {e.r.seiten.map((s, i) => (
      <div key={i} className="ps-luecke" data-anker="planung.satz-tausch">
        <b>{s.stelle.baustelle || tt("ohne Titel")} · {s.stelle.funktion}: {s.geht} → {s.kommt}</b>
        {s.ok ? <><p className="ps-satz">{gruende(s.fakten)}</p><ZuBestaetigen fakten={s.fakten} /></> : <p className="ps-satz ps-offen">{s.kommt} {tt("kann dort nicht hin")}: {tauschGrundText(s, tt)}</p>}
        {steht(week, s.stelle, s.kommt) ? <p className="ps-satz ps-klar">✓ {tt("Eingetragen")}</p>
          : geht && !nurFragen ? <div className="pa2-akt"><Knopf stark data-anker="planung.satz-ja" disabled={!onUebernehmen} onClick={() => onUebernehmen({ ...s.stelle, name: s.geht, art: "tuer" }, s.kommt)}>{s.kommt} {tt("eintragen")}</Knopf></div> : null}
      </div>))}
    <p className={"ps-satz" + (fertig === 1 ? " ps-offen" : "")}>{!geht ? tt(e.r.ungeprueft && e.r.seiten.every((s) => s.ok) ? TAUSCH_UNGEPRUEFT : "Der Tausch geht so nicht.") : fertig === 2 ? tt("Der Tausch ist vollständig.") : fertig === 1 ? tt("Der Tausch ist erst halb: Bitte auch die zweite Seite eintragen.") : tt(nurFragen ? "Der Tausch geht: Beide Seiten passen." : "Beide Seiten gehen. Jede wird mit einem eigenen Klick eingetragen.")}</p>
  </>);
}

function Wenn({ befehl, week, ctxFuer, gewichte, rechnen, tagText }) {
  const e = useLauf(rechnen, (richter) => wasWaereLauf({ week, ctxFuer, gewichte, ohne: befehl.person.name, richter }));
  if (!e.r) return <Laeuft e={e} />;
  if (!e.r.gemessen) return <Laeuft e={{ fehler: true }} />;
  if (!e.r.posten) return <p className="ps-satz ps-klar">{befehl.person.name} {tt("ist in dieser Woche nicht eingeplant. Es fehlt also niemand.")}</p>;
  return (<>
    <p className="pa2-wer">{befehl.person.name}: {e.r.posten} {tt("Posten")} · {e.r.zahl.uebernommen} {tt("mit Ersatz")} · {e.r.zahl.offen} {tt("bleiben offen.")}</p>
    <ul className="pa2-diff">{e.r.zeilen.map((z) => <li key={`${z.bi}|${z.pi}|${z.d}`}>{tagText(z.d)} · <b>{z.baustelle || tt("ohne Titel")}</b> · {z.funktion}: {z.vorschlag ? `→ ${z.vorschlag}` : offenText(z, tt)}</li>)}</ul>
    <p className="ps-satz">{tt("Das ist nur durchgerechnet. Am Plan ändert sich nichts.")}</p>
  </>);
}
/** « Vergleiche günstigste mit wenigste Änderungen » : deux brouillons côte à côte, rien n'est écrit. */
function Vergleich({ befehl, week, ctxFuer, stammdaten, rechnen, tagText, nurFragen = false }) {
  const e = useLauf(rechnen, (richter) => variantenLauf({ week, ctxFuer, strategien: befehl.strategien, richter })), gemerkt = useGemerkt(week);
  if (!e.r) return <Laeuft e={e} />;
  if (!e.r.gemessen) return <Laeuft e={{ fehler: true }} />;
  const u = e.r.unterschiede;
  return (<>
    {e.r.varianten.map((x) => (
      <div key={x.strategie} className="ps-luecke" data-anker="planung.satz-variante">
        <b>{tt(STRATEGIE_LABEL[x.strategie] || x.strategie)}</b><Zahlen x={x} /><VariantenKosten week={week} vorschlag={x.vorschlag} stammdaten={stammdaten} />
        {nurFragen ? null : <div className="pa2-akt"><Knopf data-anker="planung.satz-merken" onClick={() => gemerkt.merken(x)}>{tt("Merken")}</Knopf></div>}
      </div>))}
    {u.length ? <ul className="pa2-diff">{u.map((z) => <li key={`${z.bi}|${z.pi}|${z.d}`}>{tagText(z.d)} · <b>{z.baustelle || tt("ohne Titel")}</b> · {z.funktion}: {z.a || tt("offen")} ↔ {z.b || tt("offen")}</li>)}</ul>
      : <p className="ps-satz ps-klar">{tt("Beide Varianten schlagen dieselben Personen vor: die Reihenfolge ändert in dieser Woche nichts.")}</p>}
    <Gemerkt week={week} gemerkt={gemerkt} />
  </>);
}
const Zahlen = ({ x: { zahlen: z, vorschlag: v } }) => <p className="ps-satz">{z.besetzt} / {z.besetzt + z.leer} {tt("Posten besetzt")} · {stundenText(z.minuten)}{v.machbarGelesen ? ` · ${z.km == null ? tt("Kilometer nicht gelesen") : `${z.km} km`} · ${z.naechte} ${tt(z.naechte === 1 ? "Nacht" : "Nächte")}` : ""}</p>;
/** « Speichere die Variante » : le brouillon ouvert, avec l'ordre qui l'a fait. Sans brouillon, on le dit. */
function Merken({ week, vorschlag, strategie, stammdaten }) {
  const gemerkt = useGemerkt(week), [fertig, setFertig] = useState(false);
  if (!vorschlag || !vorschlag.gemessen) return <p className="ps-satz ps-klar">{tt("Dazu brauche ich einen Vorschlag. Bitte zuerst „Woche vorschlagen“ drücken.")}</p>;
  const x = { strategie: strategie || "ausgewogen", vorschlag, zahlen: kennzahlen(week, vorschlag) };
  return (<>
    <p className="pa2-wer">{tt(STRATEGIE_LABEL[x.strategie] || x.strategie)}</p><Zahlen x={x} /><VariantenKosten week={week} vorschlag={vorschlag} stammdaten={stammdaten} />
    {fertig ? null : <div className="pa2-akt"><Knopf stark data-anker="planung.satz-ja" onClick={() => { gemerkt.merken(x); setFertig(true); }}>{tt("Merken")}</Knopf></div>}
    <Gemerkt week={week} gemerkt={gemerkt} />
  </>);
}
function GemerkteZeigen({ week }) {
  const gemerkt = useGemerkt(week);
  return gemerkt.liste.length ? <Gemerkt week={week} gemerkt={gemerkt} /> : <p className="ps-satz ps-klar">{tt("Für diese Woche ist noch keine Variante gemerkt.")}</p>;
}
const kmText = (x) => `${x.km} km${x.geschaetzt ? ` (${tt("geschätzt")})` : ""}`;
function Weit({ befehl, matrix, stammdaten }) {
  const x = entfernung(matrix, befehl.person, befehl.baustelle, stammdaten);
  return <p className="ps-satz ps-klar">{befehl.person.name} – {befehl.baustelle.titel}: {x.km == null ? tt(x.grund) : `${kmText(x)}. ${tt("Quelle")}: ${tt(x.quelle || "ohne Angabe")}.`}</p>;
}
function Naechste({ befehl, matrix, stammdaten }) {
  const { liste, ohne } = naechstePersonen(matrix, befehl.baustelle, stammdaten);
  return (<>
    <p className="pa2-wer">{befehl.baustelle.titel}</p>
    {liste.length ? <ol className="pa2-diff">{liste.map((x) => <li key={x.name}>{x.name}: {kmText(x)}</li>)}</ol> : <p className="ps-satz ps-offen">{tt(!matrix ? "Die Entfernungs-Matrix wurde hier nicht gelesen." : !befehl.baustelle.addr ? "Adresse der Baustelle fehlt" : "Für diese Baustelle ist noch keine Strecke berechnet.")}</p>}
    {liste.length ? <p className="ps-satz">{ohne ? `${ohne} ${tt("ohne berechnete Strecke.")} ` : ""}{tt("Nur die Entfernung. Ob jemand kommen kann, prüft der Vorschlag.")}</p> : null}
  </>);
}
function Strecken({ week, matrix, stammdaten, onAdressen }) {
  const l = distanzLage({ matrix, week, stammdaten });
  if (!l.gemessen) return <p className="ps-satz ps-offen">{tt("Die Entfernungs-Matrix wurde hier nicht gelesen.")}</p>;
  const { paare: q, ursachen: u } = l, bst = new Map();
  for (const b of week.blocks) { const t = (b?.titles || []).map(clean).find(Boolean); if (t && clean(b.addr) && !bst.has(clean(b.addr))) bst.set(clean(b.addr), { t, ohne: ((stammdaten && stammdaten.mitarbeiter) || []).filter((m) => m && clean(m.start || m.adresse) && entfernung(matrix, m, { addr: b.addr }, stammdaten).km == null).map((m) => clean(m.name)) }); }
  const offen = [...bst.values()].filter((x) => x.ohne.length), zwischen = q.gesamt - q.berechnet - offen.reduce((n, x) => n + x.ohne.length, 0);
  return (<>
    <p className="pa2-wer">{q.berechnet} {tt("von")} {q.gesamt} {tt("Strecken sind berechnet.")}</p>
    {offen.length ? <ul className="pa2-diff">{offen.map((x) => <li key={x.t}><b>{x.t}</b>: {x.ohne.slice(0, 8).join(", ")}{x.ohne.length > 8 ? ` + ${x.ohne.length - 8}` : ""}</li>)}</ul> : null}
    {zwischen > 0 ? <p className="ps-satz">{tt("Zwischen den Baustellen fehlen")}: {zwischen}.</p> : null}
    {u.baustellenOhneAdresse || u.mitarbeiterOhneStart ? <p className="ps-satz ps-offen">{[u.baustellenOhneAdresse ? `${u.baustellenOhneAdresse} ${tt("Baustellen ohne Adresse")}` : "", u.mitarbeiterOhneStart ? `${u.mitarbeiterOhneStart} ${tt("Mitarbeiter ohne Startadresse")}` : ""].filter(Boolean).join(" · ")}</p> : null}
    {onAdressen && (u.baustellenOhneAdresse || u.mitarbeiterOhneStart) ? <div className="pa2-akt"><Knopf onClick={onAdressen}>{tt("Adressen eintragen")}</Knopf></div> : null}
  </>);
}
function Warum({ befehl, vorschlag, tagText }) {
  if (!vorschlag || !vorschlag.gemessen) return <p className="ps-satz ps-klar">{tt("Dazu brauche ich einen Vorschlag. Bitte zuerst „Woche vorschlagen“ drücken.")}</p>;
  const l = warumZeilen(vorschlag, befehl, tt);
  if (!l.length) return <p className="ps-satz ps-klar">{befehl.a.name} {tt("steht in diesem Vorschlag an keiner Stelle.")}</p>;
  return (<><MachbarKopf r={vorschlag} />{l.map(({ zeile: z, a, b }) => (
    <div key={`${z.bi}|${z.pi}|${z.d}`} className="ps-luecke" data-anker="planung.satz-warum">
      <b>{tagText(z.d)} · {z.baustelle || tt("ohne Titel")} · {z.funktion}</b>
      <p className="ps-satz">{befehl.a.name}: {a.join(" · ") || tt("keine weitere Angabe")}</p>
      {b ? <p className="ps-satz">{befehl.b.name}: {b.art === "danach" ? `${tt("möglich, steht auf Platz")} ${b.platz}. ${b.gruende.join(" · ")}` : b.art === "passt_nicht" ? b.text : tt("steht für diese Schicht nicht unter den ersten Vorschlägen.")}</p> : null}
    </div>))}</>);
}
