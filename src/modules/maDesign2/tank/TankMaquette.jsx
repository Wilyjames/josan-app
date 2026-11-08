// ============================================================
//  MA-DESIGN-2 · TANK — die Maquette (maquettes/ma-mitarbeiter-app.html,
//  tank(), tkCard(), tkDetSheet(), tkKontoSheet(), tkWkSheet()) 1:1 in JSX,
//  gespeist aus denselben Quellen wie KraftstoffBereich : useKraftstoff (Anfragen,
//  Konto, Bewegungen, Chats), tankUebersicht (Zähler, Mahnstufen), die Woche
//  aus VerbrauchMeineWoche (dieselben Lesungen). Keine Regel ist neu.
//
//  Was das Haus schon kann und die Maquette woanders zeigt, bleibt hier und
//  funktioniert wie bisher : Beleg einreichen (Foto + Betrag, OCR), Beleg
//  nachreichen, Nachrichten zum Tankbeleg, Belege öffnen — im Detailblatt,
//  im Behälter `.mq2-alt` (eigener Stil des Moduls). Die neue Anfrage ist
//  der bestehende Assistent (KraftstoffAnfrage).
// ============================================================
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import "../maquette-mq2-basis.css";
import "./maquette-tank.css";
import { Ic } from "../mq2Icons.jsx";
import { Mq2Blatt, BlattKopf } from "../Mq2Blatt.jsx";
import { tt } from "../../../i18n.js";
import { euro, tsLabel } from "../../../lib/format.js";
import { heuteIso } from "../../../lib/dates.js";
import { planungRepository } from "../../../data/repositories/planung.js";
import { useDateiAnsicht } from "../../../components/dateiAnsicht.js";
import DateiVorschau from "../../../components/DateiVorschau.jsx";
import { useKraftstoff, useVerbrauchsWochen } from "../../kraftstoff/hooks.js";
import { statusInfo, belegFehlt, belegDifferenz, routenPunkte, belegBasis, monatDe } from "../../kraftstoff/logic.js";
import { tankUebersicht, anfrageTitel, anfrageBetrag, anfrageFrise } from "../../kraftstoff/tankHeld.js";
import { wochenTage, zeileDesMitarbeiters } from "../../kraftstoff/verbrauchSchaetzung.js";
import { heuteZuerst } from "../../kraftstoff/meineWocheReihenfolge.js";
import KraftstoffAnfrage from "../../kraftstoff/components/KraftstoffAnfrage.jsx";
import TransaktionsChat from "../../kraftstoff/components/TransaktionsChat.jsx";
import { BelegUpload, BelegNachreichen } from "../../kraftstoff/components/MeineAnfragen.jsx";

/** Was die Maquette zeigt, der Server aber (noch) nicht liefert. */
// eslint-disable-next-line react-refresh/only-export-components
export const MQ2_MANQUE_TANK = Object.freeze([
  "Anfrage-Nummer « KA-124 » : die Anfrage trägt nur eine interne id — die Karte zeigt das Datum der Anfrage",
  "Fahrzeug im Detail « FZ-07 · VW Crafter » : die Anfrage trägt nur fahrzeugId/Typ, keinen Fahrzeugnamen",
  "« Abweichung zum Vorschlag … · Grund » : kein Feld für den Grund einer abweichenden Freigabe",
  "Meine Woche · Kraftstoff, Blatt je Zahl (Fahrten der Woche einzeln, Anfragen je Kachel) : die Wochenzeile liefert nur Summen",
]);

// TST2 der Maquette : Status → Farbe der Pastille
const MST = { eingereicht: "o", angenommen: "g", ausgezahlt: "g", beleg_erhalten: "b", abgeschlossen: "p", abgelehnt: "r" };
const eur2 = (n) => (n == null || !Number.isFinite(+n) ? "—" : euro(+n));
const BEWEGUNG_LABEL = { tankbeleg_differenz: "Tankbeleg-Differenz", aufrechnung: "Aufrechnung", lohnabzug: "Lohnabzug", lohnabzug_storno: "Storno",
  storno_vorschuss: "Fehlendes Geld", storno_vorschuss_storno: "Storno fehlendes Geld", korrektur: "Korrektur", auszahlung: "Auszahlung" };
function nachKw(tags) {   // wie VerbrauchMeineWoche
  const lies = (t) => { const m = /^KW(\d{1,2})-(\d{4})$/.exec(String(t || "")); return m ? { jahr: +m[2], kw: +m[1] } : null; };
  return [...(tags || [])].map((t, i) => ({ t, i, k: lies(t) }))
    .sort((a, b) => { if (a.k && b.k) return (b.k.jahr - a.k.jahr) || (b.k.kw - a.k.kw) || (a.i - b.i); if (a.k) return -1; if (b.k) return 1; return a.i - b.i; })
    .map((x) => x.t);
}
const wasDer = (a) => a.besonderheit ? (a.schichtInfo && a.schichtInfo.datum) || tsLabel(a.createdAt)
  : [a.schichtInfo && a.schichtInfo.tagLabel ? tt(a.schichtInfo.tagLabel) : "", a.schichtInfo && a.schichtInfo.datum, a.schichtInfo && a.schichtInfo.uhrzeit].filter(Boolean).join(" · ") || tsLabel(a.createdAt);
const fahrzeugDer = (a) => a.fahrzeugId || (a.fahrzeugTyp ? tt(a.fahrzeugTyp === "bus" ? "Bus" : a.fahrzeugTyp === "auto" ? "Auto" : a.fahrzeugTyp) : "");

/** tkCard(a) der Maquette */
function TkCard({ a, onOpen }) {
  const st = statusInfo(a.status); const fehlt = belegFehlt(a);
  const beleg = a.beleg && a.beleg.status !== "fehlt" ? a.beleg : null;
  return (
    <button type="button" className="tkc" onClick={() => onOpen(a.id)} data-anker="mitarbeiter-kraftstoff-beleg" data-id={a.id}>
      <span className={"tkc-i " + (a.besonderheit ? "bes" : "schicht")}><Ic n={a.besonderheit ? "spark" : "site"} /></span>
      <span className="tx"><span className="l1"><b>{tt(anfrageTitel(a))}</b><span className={"mst " + (MST[st.key] || "p")} data-status={st.key}>{tt(st.label)}</span></span>
        <small>{[...new Set([tsLabel(a.createdAt), wasDer(a)])].filter(Boolean).join(" · ")}</small>
        <span className="tkc-n">
          {a.kmBerechnet != null && <i>≈ {String(a.kmBerechnet).replace(".", ",")} km{a.hinRueck ? " ⇄" : ""}</i>}
          {a.betragFreigegeben != null ? <i className="g">✓ {tt("Freigegeben")} {eur2(a.betragFreigegeben)}</i> : a.betragVorschlag != null ? <i>{tt("Vorschlag")} {eur2(a.betragVorschlag)}</i> : null}
          {fehlt && <i className="r"><Ic n="receipt" />{tt("Tankbeleg fehlt")}</i>}
          {beleg && <i>{tt("Beleg")} {eur2(beleg.belegBetrag)}</i>}
        </span>
        {a.status === "abgelehnt" && a.ablehnungsgrund && <span className="tkc-x">✕ {tt("Ablehnungsgrund")}: {a.ablehnungsgrund}</span>}
      </span><Ic n="chev" c="i chev" />
    </button>
  );
}

export function TankMaquette({ me, name, sd, toast, nurLesen = false, onZuSchichten = null }) {
  const kf = useKraftstoff(me);
  const [neu, setNeu] = useState(false);
  const [blatt, setBlatt] = useState(null);   // { art: "det"|"konto"|"wk", id?, ziel? }
  const [jetzt] = useState(() => new Date());
  const u = tankUebersicht({ anfragen: kf.anfragen, saldo: kf.saldo, jetzt });
  const ansicht = useDateiAnsicht({ toast });

  // ----- Meine Woche · Kraftstoff : dieselben Lesungen wie VerbrauchMeineWoche -----
  const maId = (me && me.id) || "";
  const heute = heuteIso();
  const weeksQ = useQuery({
    queryKey: ["kraftstoff", "meine-woche", heute],
    queryFn: async () => {
      const tags = nachKw((await planungRepository.listWeeks()) || []);
      for (const tag of heuteZuerst(tags, heute)) {
        let gelesen;
        try { gelesen = await planungRepository.readWeek(tag, { basis: false }); }
        catch (e) { console.warn("[kraftstoff] Woche nicht lesbar: " + tag, e); continue; }
        if (gelesen && wochenTage(gelesen).includes(heute)) return gelesen;
      }
      return null;
    },
  });
  const mitarbeiter = useMemo(() => [{ id: maId, name: name || (me && me.name) || "", start: (me && me.start) || "" }], [maId, name, me]);
  const liste = useMemo(() => (weeksQ.data ? [weeksQ.data] : []), [weeksQ.data]);
  const preisEurL = +((sd && sd.preis) || 0) || null;
  const vw = useVerbrauchsWochen({ weeks: liste, mitarbeiter, preisEurL, anfragen: kf.laedt ? null : kf.anfragen, enabled: !!weeksQ.data && !kf.laedt });
  const woche = vw.wochen && vw.wochen[0];
  const z = woche ? zeileDesMitarbeiters(woche, { maId, name }) : null;
  const kw = weeksQ.data && weeksQ.data.tag ? String(weeksQ.data.tag).replace(/^KW(\d+).*$/, "KW $1") : "";
  const wkFehler = weeksQ.isError || vw.fehler;

  const offen = kf.anfragen.filter((a) => a.status === "eingereicht");
  const n = u.fehlt.length;
  const saldo = u.saldo;
  const pend = offen[0];
  const zuListe = () => { setBlatt(null); setTimeout(() => { const el = typeof document !== "undefined" && document.getElementById("tk-liste"); if (el && el.scrollIntoView) el.scrollIntoView({ behavior: "smooth", block: "start" }); }, 0); };
  const det = (id, ziel = null) => setBlatt({ art: "det", id, ziel });

  if (neu && !nurLesen) {
    return (
      <div className="mq2 mq2-schirm mq2-tank">
        <div className="page">
          <div className="mq2-alt">
            <button type="button" className="linkbtn" onClick={() => setNeu(false)}>‹ {tt("Meine Anfragen")}</button>
            <KraftstoffAnfrage me={me} name={name} sd={sd} toast={toast} onFertig={() => setNeu(false)} onZurBestaetigung={onZuSchichten} />
          </div>
        </div>
      </div>
    );
  }

  const schaetzTx = !z ? "—" : !z.schaetzung || !z.schaetzung.fahrten ? "—" : (!z.schaetzung.vollstaendig && z.schaetzung.offen >= z.schaetzung.fahrten) ? "—" : eur2(z.schaetzung.eur);
  const schaetzSub = wkFehler ? tt("Dieser Bereich konnte nicht geladen werden.") : !weeksQ.data ? tt("Keine Woche im Plan.")
    : !z || !z.schaetzung || !z.schaetzung.fahrten ? tt("keine Fahrt mit Auto im Plan")
      : (!z.schaetzung.vollstaendig && z.schaetzung.offen >= z.schaetzung.fahrten) ? `${z.schaetzung.offen} × ${tt(z.schaetzung.grund || "nicht berechnet")}`
        : `${z.schaetzung.fahrten} ${z.schaetzung.fahrten === 1 ? tt("Fahrt mit Auto") : tt("Fahrten mit Auto")}${z.schaetzung.km != null ? ` · ${String(Math.round(z.schaetzung.km)).replace(".", ",")} km` : ""}${!z.schaetzung.vollstaendig ? ` · ${z.schaetzung.offen} × ${tt(z.schaetzung.grund || "nicht berechnet")}` : ""}`;
  const restOhne = z ? (z.restOhneBeleg || []).length : 0;
  const kacheln = [
    ["schaetz", "Schätzung", schaetzTx, schaetzSub],
    ["ausg", "Ausgezahlt (Schicht)", z ? eur2(z.ausgezahlt) : "—", z && z.ausgezahlt ? tt("ausgezahlt") : tt("noch nichts ausgezahlt")],
    ["ohne", "Ausgezahlt (ohne Auto)", z ? eur2(z.ohneAuto || 0) : "—", tt("Schicht ohne „Du fährst“")],
    ["auss", "Außerhalb des Plans", z ? eur2(z.ausserhalb && z.ausserhalb.summe) : "—", tt("Besonderheiten")],
    ["rest", "Rest", z && z.rest != null ? eur2(z.rest) : "—", z && z.rest != null ? tt("Ausgezahlt − Tankbelege") + (restOhne ? ` · ${restOhne} ${restOhne === 1 ? tt("Beleg fehlt") : tt("Belege fehlen")}` : "") : tt("noch nichts ausgezahlt")],
  ];

  const offenA = blatt && blatt.art === "det" ? kf.anfragen.find((a) => a.id === blatt.id) : null;

  return (
    <div className="mq2 mq2-schirm mq2-tank" data-anker="kraftstoff.held">
      <div className="page">
        <section className="hero tkh"><div className="k">{tt("Kraftstoff")}</div><h2>{tt("Erst anfragen,")}<br />{tt("dann tanken.")}</h2>
          <p className="hp">{tt("Die Disposition prüft die Anfrage und sendet dir das Geld. Danach schickst du den Beleg in Team.")}</p>
          <button type="button" className="btn gold hcta" data-anker="kraftstoff.held.neu" disabled={nurLesen} onClick={() => { if (!nurLesen) setNeu(true); }}><Ic n="plus" />{tt("Neue Anfrage")}</button>
          <div className="hst c3">
            <button type="button" data-anker="kraftstoff.held.pruefung" onClick={() => (offen.length === 1 ? det(offen[0].id) : zuListe())}><b>{kf.laedt ? "…" : u.inPruefung}</b><small>{tt("in Prüfung")}</small><Ic n="chev" /></button>
            <button type="button" className={n ? "warn" : ""} data-anker="kraftstoff.held.belege" onClick={() => (n ? det(u.fehlt[0].anfrage.id, "beleg") : zuListe())}><b>{kf.laedt ? "…" : n}</b><small>{n === 1 ? tt("Beleg offen") : tt("Belege offen")}</small><Ic n="chev" /></button>
            <button type="button" data-anker="kraftstoff.held.konto" onClick={() => setBlatt({ art: "konto" })}><b className={saldo < 0 ? "neg" : ""}>{kf.laedt ? "…" : eur2(saldo)}</b><small>{tt("Mein Konto")}</small><Ic n="chev" /></button>
          </div>
        </section>
        {n > 0 && <section className="card tkw" data-anker="kraftstoff.beleg-fehlt"><div className="sec-h"><h3><Ic n="receipt" />{tt("Tankbeleg fehlt")} ({n})</h3></div>
          <p className="lead">{tt("Geld wurde ausgezahlt, der Beleg fehlt noch. Beleg fotografieren und zur Anfrage senden.")}</p>
          <div className="rows">{u.fehlt.map(({ anfrage: a, stufe }) => {
            const b = anfrageBetrag(a);
            return (
              <div key={a.id} className="tkm" role="button" tabIndex={0} data-anker="kraftstoff.beleg-fehlt.zeile" data-id={a.id} data-stufe={stufe.tage}
                onClick={() => det(a.id)} onKeyDown={(ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); det(a.id); } }}>
                <span className="ri r"><Ic n="receipt" /></span>
                <span className="tx"><b>{tt(anfrageTitel(a))}</b><small>{b != null ? eur2(b) : "—"}{a.transaktion && a.transaktion.gesendetAm ? " " + tt("am") + " " + tsLabel(a.transaktion.gesendetAm) : a.schichtInfo && a.schichtInfo.datum ? " · " + a.schichtInfo.datum : ""}</small>
                  <span className={"mst " + (stufe.dringend ? "r" : "o")}>{tt(stufe.titel)}</span></span>
                <button type="button" className="mini gold" disabled={nurLesen} onClick={(ev) => { ev.stopPropagation(); det(a.id, "beleg"); }}>{tt("Senden")}</button>
              </div>);
          })}</div></section>}
        <section className="card" data-anker="kraftstoff.meine-woche"><div className="sec-h"><h3>{tt("Meine Woche · Kraftstoff")}</h3><small>{kw}</small></div>
          <div className="tkwk">{kacheln.map(([k, a, b, c]) => (
            <button type="button" key={k} className={(k === "rest" ? "on" : "") + (k === "rest" && z && z.rest < 0 ? " neg" : "")} onClick={() => setBlatt({ art: "wk", ziel: k })}><small>{tt(a)}</small><b>{b}</b><span>{c}</span><Ic n="chev" /></button>
          ))}</div>
          <p className="lead">{pend ? `${tt(anfrageTitel(pend))} ${tt("wartet auf die Prüfung")}${pend.betragVorschlag != null ? ` (${tt("Vorschlag")} ${eur2(pend.betragVorschlag)})` : ""}.` : tt("Alle Anfragen sind entschieden.")} {tt("Tippe auf eine Zahl für die Details.")}</p></section>
        <section className="card" id="tk-liste" data-anker="kraftstoff.meine-anfragen"><div className="sec-h"><h3>{tt("Meine Anfragen")}</h3><small>{kf.anfragen.length}</small></div>
          <div className="tkl">
            {kf.laedt && <div className="none mq-pad816">{tt("Wird geladen …")}</div>}
            {!kf.laedt && !kf.anfragen.length && <div className="none mq-pad816">{tt("Noch keine Kraftstoff-Anfrage — starte oben deine erste.")}</div>}
            {kf.anfragen.map((a) => <TkCard key={a.id} a={a} onOpen={det} />)}
          </div>
          <p className="lead mq-pb12">{tt("Neueste zuerst. Eine gesendete Anfrage kann man nicht ändern. Der geschätzte Betrag ist ein Vorschlag — die Disposition prüft jede Anfrage und gibt den Betrag frei.")}</p></section>
        <section className="card"><div className="sec-h"><h3>{tt("Mein Kraftstoff-Konto")}</h3></div>
          <button type="button" className="tkk" onClick={() => setBlatt({ art: "konto" })}><b className={saldo < 0 ? "r" : saldo > 0 ? "g" : ""}>{eur2(saldo)}</b>
            <span>{saldo < 0 ? tt("Offene Differenz — wird mit der nächsten Freigabe verrechnet, sobald freigeschaltet.") : tt("Ausgeglichen.")}</span></button>
          <button type="button" className="tkv" onClick={() => setBlatt({ art: "konto" })}>{tt("Verlauf ansehen")} ({(kf.bewegungen || []).length + (kf.lohnabzuege || []).length})</button></section>
        <div className="mq-h6" />
      </div>
      <Mq2Blatt schirm="tank" offen={!!blatt && (blatt.art !== "det" || !!offenA)} onClose={() => setBlatt(null)} label={tt("Kraftstoff")}>
        {offenA && <DetBlatt a={offenA} ziel={blatt.ziel} kf={kf} me={me} toast={toast} nurLesen={nurLesen} ansicht={ansicht} onClose={() => setBlatt(null)} />}
        {blatt && blatt.art === "konto" && <KontoBlatt kf={kf} saldo={saldo} onDet={det} onClose={() => setBlatt(null)} />}
        {blatt && blatt.art === "wk" && <WkBlatt z={z} kw={kw} ziel={blatt.ziel} anfragen={kf.anfragen} nurLesen={nurLesen} onDet={det} onNeu={() => { setBlatt(null); setNeu(true); }} onClose={() => setBlatt(null)} />}
      </Mq2Blatt>
      {ansicht.datei && <DateiVorschau file={ansicht.datei} name={ansicht.datei.name} onClose={ansicht.schliessen} />}
    </div>
  );
}

/** tkDetSheet(id) der Maquette — mit den Werkzeugen des Hauses darunter. */
function DetBlatt({ a, ziel, kf, me, toast, nurLesen, ansicht, onClose }) {
  const f = anfrageFrise(a.status); const fehlt = belegFehlt(a);
  const beleg = a.beleg && a.beleg.status !== "fehlt" ? a.beleg : null;
  const frei = a.betragFreigegeben != null ? +a.betragFreigegeben : null;
  const diff = beleg ? belegDifferenz(beleg.belegBetrag, belegBasis(beleg)) : null;
  const pts = routenPunkte(a);
  const springe = (sel) => { const el = typeof document !== "undefined" && document.querySelector(sel); if (el && el.scrollIntoView) el.scrollIntoView({ behavior: "smooth", block: "start" }); };
  return (<>
    <BlattKopf i={a.besonderheit ? "spark" : "tank"} c="amber" t={tt(anfrageTitel(a))} s={wasDer(a)} onClose={onClose} />
    <div className="sh-b">
      <div className="tkst" data-anker="kraftstoff.frise" data-status={a.status || ""}>{f.abgelehnt
        ? <><span className="no"><i />{tt("eingereicht")}</span><span className="no on"><i />{tt("abgelehnt")}</span></>
        : f.schritte.map((x, i) => <span key={x} className={i <= f.aktiv ? "on" : ""}><i />{tt(x)}</span>)}</div>
      {a.status === "abgelehnt" && <div className="sd-warn sm"><Ic n="warn" /><span>✕ {tt("Ablehnungsgrund")}: {a.ablehnungsgrund || "—"}</span></div>}
      <div className="nk-sum">
        <div><small>{tt("Strecke")}</small>{pts.map((p, i) => <b key={i}>{i ? "→ " : ""}{p.adresse}{p.grund ? ` — ${p.grund}` : ""}</b>)}
          <span>{a.hinRueck ? tt("… und zurück") + " · " : ""}{a.kmBerechnet != null ? `≈ ${String(a.kmBerechnet).replace(".", ",")} km${a.hinRueck ? " ⇄" : ""}` : tt("Berechnung folgt (offline eingereicht)")}</span></div>
        <div><small>{tt("Fahrzeug")}</small><b>{fahrzeugDer(a) || "—"}</b></div>
        <div><small>{tt("Vorschlag")}</small><b>{eur2(a.betragVorschlag)}</b></div>
        {frei != null && <div className="on"><small>✓ {tt("Freigegeben")}{a.transaktion && a.transaktion.gesendetAm ? ` · ${tt("gesendet am")} ${tsLabel(a.transaktion.gesendetAm)}` : ""}</small><b>{eur2(frei)}</b>
          {a.transaktion && a.transaktion.betrag != null && +a.transaktion.betrag !== frei && <span>{tt("Gesendet")}: {eur2(a.transaktion.betrag)}</span>}</div>}
        {beleg && <div><small>{tt("Beleg")}</small><b>{eur2(beleg.belegBetrag)}</b>
          <span>{diff != null && diff < 0 ? `${tt("Differenz")} ${eur2(diff)} · ${tt("steht auf deinem Konto")}` : tt("Beleg erhalten")}{beleg.ocrBetrag != null ? ` · ${tt("Erkannt:")} ${eur2(beleg.ocrBetrag)}` : ""}</span></div>}
      </div>
      {a.status === "eingereicht" && <div className="info mq-fs13">{tt("Die Disposition prüft. Sobald sie freigibt, bekommst du das Geld und eine Nachricht.")}</div>}
      {fehlt && <div className="sd-warn sm"><Ic n="receipt" /><span>{tt("Tankbeleg fehlt — bitte Foto + Betrag einreichen.")}</span></div>}
      <div className="mq2-alt" data-anker="mitarbeiter-kraftstoff-beleg" data-id={a.id}>
        {fehlt && !nurLesen && <div id="mq2-tk-beleg" ref={(el) => { if (el && ziel === "beleg") setTimeout(() => el.scrollIntoView && el.scrollIntoView({ block: "start" }), 60); }}><BelegUpload anfrage={a} onEinreichen={kf.belegEinreichen} toast={toast} /></div>}
        {beleg && <div className="kf-belegok">🧾 {tt("Beleg")}: <b>{euro(beleg.belegBetrag)}</b>
          {(beleg.dateien && beleg.dateien.length ? beleg.dateien : [beleg.dateiId].filter(Boolean)).map((id, i) => (
            <button key={id} className="linkbtn" onClick={() => ansicht.oeffnen(id, tt("Beleg") + " " + (i + 1))}>📎 {i + 1}</button>))}
          {(beleg.revisionen || []).map((r) => (<div key={r.id} className="hint">↩ {tt("Prüfung wieder geöffnet")}{r.betragGeprueft != null ? ` · ${euro(r.betragGeprueft)}` : ""}{" — "}{r.grund}{r.akteur ? " · " + r.akteur : ""} <span className="fns">{tsLabel(r.ts)}</span></div>))}
          {beleg.status === "eingereicht" && !nurLesen && <BelegNachreichen anfrage={a} onErgaenzen={kf.belegErgaenzen} toast={toast} />}
        </div>}
        {a.transaktion && <div id="mq2-tk-chat"><TransaktionsChat transaktionId={a.transaktion.id} chats={kf.chats} nurLesen={nurLesen} chatSenden={kf.chatSenden} von="ma" name={(me && me.name) || ""} toast={toast}
          titel={tt("Nachrichten zum Tankbeleg")} offenStandard={(kf.chats || []).some((c) => c.transaktionId === a.transaktion.id && c.von !== "ma")} /></div>}
      </div>
    </div>
    {(a.transaktion || (fehlt && !nurLesen)) && <div className="sh-f">
      {a.transaktion && <button type="button" className="btn line" onClick={() => springe("#mq2-tk-chat")}><Ic n="team" />{tt("Nachrichten zum Tankbeleg")}</button>}
      {fehlt && !nurLesen && <button type="button" className="btn gold" onClick={() => springe("#mq2-tk-beleg")}><Ic n="receipt" />{tt("Beleg senden")}</button>}
    </div>}
  </>);
}

/** tkKontoSheet() der Maquette */
function KontoBlatt({ kf, saldo, onDet, onClose }) {
  const vorgeschlagen = (kf.lohnabzuege || []).some((l) => l && !["bestaetigt", "abgelehnt", "storniert"].includes(l.status));
  // dieselben vier Ausgänge wie MeineAnfragen (verrechnet, abgelehnt, storniert, geprüft)
  const abzug = (l) => l.status === "bestaetigt" ? [`✓ ${tt("wurden mit deinem Lohn verrechnet")} (${monatDe(l.monat)})`, [l.bestaetigtVon, l.bestaetigtAm && tsLabel(l.bestaetigtAm)]]
    : l.status === "abgelehnt" ? [`✕ ${tt("Ablehnungsgrund")}: ${l.abgelehntGrund || l.grund || "—"}`, [l.bestaetigtAm && tsLabel(l.bestaetigtAm)]]
      : l.status === "storniert" ? [`↩ ${tt("Storno")}: ${l.stornoGrund || l.grund || "—"}`, [l.storniertVon, l.storniertAm && tsLabel(l.storniertAm)]]
        : [`⏳ ${tt("sollen mit deinem Lohn verrechnet werden")} (${monatDe(l.monat)})`, [tt("die Lohnbuchhaltung prüft noch."), l.grund]];
  return (<>
    <BlattKopf i="euro" c="gold" t={tt("Mein Kraftstoff-Konto")} s={tt("Differenzen aus Tankbelegen")} onClose={onClose} />
    <div className="sh-b">
      <div className="tkk big"><b className={saldo < 0 ? "r" : saldo > 0 ? "g" : ""}>{eur2(saldo)}</b>
        <span>{saldo < 0 ? (vorgeschlagen ? <><i className="lab">{tt("LOHNABZUG VORGESCHLAGEN")}</i> {tt("Die Kraftstoff-Stelle schlägt vor, die offene Differenz mit der nächsten Lohnabrechnung zu verrechnen.")}</> : tt("Offene Differenz.")) : tt("Ausgeglichen.")}</span></div>
      <h4 className="nkq">{tt("Verlauf")}</h4>
      <div className="rows">
        {(kf.lohnabzuege || []).map((l) => (
          <div key={"l" + l.id} className="row st"><span className="ri r"><Ic n="receipt" /></span><span className="tx"><b>{abzug(l)[0]}</b><small>{abzug(l)[1].filter(Boolean).join(" · ")}</small></span><b className="amt neg">{eur2(l.betrag)}</b></div>))}
        {(kf.bewegungen || []).map((b) => {
          const aid = b.anfrageId && kf.anfragen.some((x) => x.id === b.anfrageId) ? b.anfrageId : null;
          return (
            <button type="button" key={b.id} className="row" onClick={aid ? () => onDet(aid) : undefined} disabled={!aid}>
              <span className={"ri " + (+b.betrag < 0 ? "r" : "g")}><Ic n="receipt" /></span>
              <span className="tx"><b>{tt(BEWEGUNG_LABEL[b.grund] || b.grund)}</b><small>{tsLabel(b.createdAt)}{b.notiz ? " · " + b.notiz : ""}</small></span>
              <b className={"amt " + (+b.betrag < 0 ? "neg" : "pos")}>{eur2(b.betrag)}</b>{aid && <Ic n="chev" c="i chev" />}
            </button>);
        })}
        {!(kf.bewegungen || []).length && !(kf.lohnabzuege || []).length && <div className="none sm">{tt("Noch keine Bewegung.")}</div>}
      </div>
      <p className="nk-h">{tt("Ist der Beleg kleiner als das gesendete Geld, entsteht eine Differenz auf deinem Konto. Fragen dazu im Chat Kraftstoff in Team.")}</p>
    </div>
    <div className="sh-f"><button type="button" className="btn line" onClick={onClose}>{tt("Schließen")}</button></div>
  </>);
}

/** tkWkSheet(v) der Maquette — mit den Summen, die die Wochenzeile liefert. */
function WkBlatt({ z, kw, ziel, anfragen, nurLesen, onDet, onNeu, onClose }) {
  const sec = (k, t, body) => <div key={k} className={"wk-s" + (ziel === k ? " hl" : "")}><h4>{tt(t)}</h4>{body}</div>;
  const none = (t) => <div className="none sm">{tt(t)}</div>;
  const ausg = z ? z.ausgezahlt : null;
  const beleg = z && z.rest != null && ausg != null ? ausg - z.rest : null;
  const ohneB = z ? z.restOhneBeleg || [] : [];
  const anf = (a) => (
    <button type="button" key={a.id} className="row" onClick={() => onDet(a.id)}><span className="ri"><Ic n={a.besonderheit ? "spark" : "site"} /></span>
      <span className="tx"><b>{tt(anfrageTitel(a))}</b><small>{wasDer(a)} · {tt(statusInfo(a.status).label)}</small></span><b className="amt">{eur2(anfrageBetrag(a))}</b><Ic n="chev" c="i chev" /></button>);
  const ohneListe = anfragen.filter((a) => ohneB.some((x) => (x && (x.id || x.anfrageId || x)) === a.id));
  return (<>
    <BlattKopf i="tank" c="gold" t={tt("Meine Woche · Kraftstoff")} s={kw} onClose={onClose} />
    <div className="sh-b">
      <div className="wk-f"><div className={ziel === "rest" ? "on" : ""}><small>{tt("Ausgezahlt")}</small><b>{eur2(ausg)}</b></div><i>−</i><div className={ziel === "rest" ? "on" : ""}><small>{tt("Tankbelege")}</small><b>{eur2(beleg)}</b></div><i>=</i><div className={"on" + (z && z.rest < 0 ? " neg" : "")}><small>{tt("Rest")}</small><b>{z && z.rest != null ? eur2(z.rest) : "—"}</b></div></div>
      {sec("schaetz", "Fahrten mit Auto laut Plan", <><p className="nk-h">{tt("Gezählt werden die Schichten dieser Woche, bei denen im Plan „Du fährst“ steht — ohne Storniert und Ausfallschicht. km hin und zurück, inkl. Weg-Toleranz.")}</p>
        {z && z.schaetzung && z.schaetzung.fahrten ? <div className="rows"><div className="row st"><span className="ri"><Ic n="car" /></span><span className="tx"><b>{z.schaetzung.fahrten} × {tt("Fahrt mit Auto")}</b><small>{z.schaetzung.km != null ? `${Math.round(z.schaetzung.km)} km` : ""}{z.schaetzung.liter != null ? ` · ${String(Math.round(z.schaetzung.liter * 10) / 10).replace(".", ",")} l` : ""}{z.schaetzung.eur != null ? ` · ${eur2(z.schaetzung.eur)}` : ""}</small></span></div></div> : none("Diese Woche keine Fahrt mit Auto im Plan.")}</>)}
      {sec("ausg", "Ausgezahlt (Schicht)", z && z.ausgezahlt ? <div className="rows"><div className="row st"><span className="tx"><b>{eur2(z.ausgezahlt)}</b></span></div></div> : none("Für diese Woche wurde noch nichts ausgezahlt."))}
      {sec("rest", "Rest", <><p className="nk-h">{tt("Rest = Geld, das du bekommen hast − was du laut Tankbeleg wirklich getankt hast, je Anfrage. Ein Rest bleibt als Differenz auf deinem Kraftstoff-Konto und wird mit der nächsten Freigabe verrechnet.")}</p>
        {ohneListe.length ? <div className="rows">{ohneListe.map(anf)}</div> : null}</>)}
      {sec("ohne", "Ausgezahlt (ohne Auto)", <><p className="nk-h">{tt("Tankgeld für Schichten, bei denen im Plan kein Auto für dich eingetragen ist (zum Beispiel als Mitfahrer). Es zählt nicht zur Schätzung.")}</p>{z && z.ohneAuto ? <div className="rows"><div className="row st"><span className="tx"><b>{eur2(z.ohneAuto)}</b></span></div></div> : none("Keine.")}</>)}
      {sec("auss", "Außerhalb des Plans", <div className="wk-m"><div><small>{tt("Besonderheiten")}</small><b>{eur2(z && z.ausserhalb ? z.ausserhalb.summe : 0)}</b></div></div>)}
    </div>
    <div className="sh-f"><button type="button" className="btn line" onClick={onClose}>{tt("Schließen")}</button>{!nurLesen && <button type="button" className="btn gold" onClick={onNeu}><Ic n="plus" />{tt("Neue Anfrage")}</button>}</div>
  </>);
}
