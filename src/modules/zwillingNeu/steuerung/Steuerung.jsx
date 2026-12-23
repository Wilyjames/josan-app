// ============================================================
//  Z2-STEUERUNG — « ZWILLING-STEUERUNG » : ce que le Zwilling a le droit de faire seul, par Bereich, en phrases ; l'effet sur la semaine
//  AVANT d'enregistrer ; l'arrêt immédiat ; ce qui s'est passé aujourd'hui ; les derniers réglages avec leur retour.
//  Ordre du Chef (23.12., 19:40) : une ligne par chose, un bouton court. Le nombre de cas, « so seit », qui est compté : dans la feuille que la ligne ouvre.
//  Ce qui informe (fait aujourd'hui, réglé dernièrement, heure de la lecture) est dans UN bloc fermé, tout en bas, avec ses « Rückgängig ».
//  Rendu : `d` = les données de lesen.js (null = on lit). Les gestes viennent de l'hôte (Host.jsx) ; rien n'est écrit sans un « Ja ».
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { Zn } from "../kern/Karten.jsx";
import "./steuerung.css";
import { BEREICH_NAME, STUFEN, FOLGE, TUT, TUT_KURZ, satzVon } from "./namen.js";
import { bereiche, planFuer, wirkung, wirkungSaetze, wahlFuer, heuteSicht, verlaufSicht, gruppeVon, nameVon } from "./modell.js";
import { selbstVon } from "./beginn.js";
import { bereichAuskunft, ablaufAuskunft, faelleAblauf, fehlerGrund, seitVon } from "./auskunft.js";
import { grundOk } from "../../planspiel1215/host/pupitre/regeln.js";
import { stoppWeiter } from "../../planspiel1215/host/pupitre/stopp.js";
import { wann, uhrVon, datum } from "./zeit.js"; import { planspielRechteAn, NUR_ANSEHEN } from "../../../lib/planspielRecht1223.js";

const zahl = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;
function Knopf({ art = "sek", children, onClick, ...rest }) { return <button type="button" className="zst-knopf" data-art={art} onClick={onClick} {...rest}>{children}</button>; }
const Mass = ({ n }) => <span className="zst-mass" aria-hidden="true">{[1, 2, 3, 4].map((i) => <i key={i} data-an={Number.isInteger(n) && n >= i ? "" : undefined} />)}</span>;

/** Les réponses d'un réglage : quoi, pour qui, depuis quand, quand, et sans lui. */
const Auskunft = ({ liste }) => <dl className="zst-info">{liste.map((x) => <div key={x.id} data-frage={x.id}><dt>{tt(x.frage)}</dt><dd>{x.zeilen.map((z) => <span key={z}>{tt(z)}</span>)}</dd></div>)}</dl>;

/** Le choix d'un niveau et son effet, pour un Bereich ou pour un seul Ablauf. */
function Wahl({ d, ziel, jetzt, vorher = null, stufen: alle, darf, darfStopp = darf, laeuft, onUebernehmen }) {
  const nurStopp = !darf && planspielRechteAn(), stufen = nurStopp ? alle.filter((n) => n === jetzt || (!n && darfStopp && ziel.bereich)) : alle, waehlbar = darf || (nurStopp && stufen.length > 1) || (nurStopp && stufen.length === 1 && stufen[0] !== jetzt);   // RECHTE-1223 : sans le droit, la valeur ; à la Geschäftsführung, l'arrêt en plus
  const [nach, setNach] = useState(null), [grund, setGrund] = useState("");
  const plan = useMemo(() => planFuer(d, ziel, nach), [d, ziel, nach]);
  const w = useMemo(() => wirkung(d, plan), [d, plan]), saetze = wirkungSaetze(w), braucht = !!ziel.ablauf;
  const zu = () => { setNach(null); setGrund(""); };
  return (
    <>
      {nurStopp && !waehlbar ? <p className="zst-leise">{jetzt == null ? tt("nicht gelesen") : `${tt("Eingestellt")}: ${tt(satzVon(jetzt))}`}</p> : <fieldset className="zst-wahl" aria-label={tt("Was er allein darf")}>
        {stufen.map((n) => (
          <label key={n}><input type="radio" name={`zst-${ziel.bereich || ziel.ablauf}`} checked={(nach ?? jetzt) === n} disabled={!waehlbar || laeuft} onChange={() => setNach(n === jetzt ? null : n)} />
            <span data-stufe={n}>{tt(satzVon(n))}{n === jetzt ? <em>{tt("gilt jetzt")}</em> : n === vorher ? <em>{tt("galt vorher")}</em> : null}</span></label>
        ))}
      </fieldset>}
      {!darf && !nurStopp ? <p className="zst-leise">{tt("Einstellen kann das nur die Geschäftsführung.")}</p> : null}
      {plan ? (
        <>
          <div className="zst-folge" data-anker="zst.wirkung" role="status">
            {plan.art === "start" ? <p>{tt("Der Bereich läuft wieder.")}</p> : saetze.map((s) => <p key={s}>{tt(s)}</p>)}
            <small>{tt(FOLGE[nach])} {plan.art === "start" ? "" : tt(plan.art === "stopp" ? stoppWeiter({ bereich: ziel.bereich, motor: d.netzMotor !== false, netzHaelt: d.netzHaelt }) : "Das gilt für neue Fälle.")}</small>
          </div>
          {braucht ? <label className="zst-feld">{tt("Warum? (steht im Verlauf)")}<input className="zst-eingabe" value={grund} maxLength={280} disabled={laeuft} onChange={(e) => setGrund(e.target.value)} /></label> : null}
          <div className="zst-paar">
            <Knopf art={plan.art === "stopp" ? "stoppja" : "prim"} data-geste="zst-uebernehmen" disabled={laeuft || (braucht && !grundOk(grund))} onClick={async () => { if (await onUebernehmen(plan, grund)) zu(); }}>{tt(plan.art === "stopp" ? "Bereich anhalten" : "Übernehmen")}</Knopf>
            <Knopf disabled={laeuft} onClick={zu}>{tt("Abbrechen")}</Knopf>
          </div>
        </>
      ) : null}
    </>
  );
}

const MEHR = 12;
/** Pourquoi le niveau s'arrête là : la raison de l'app, sans son numéro de Stufe. */
const grundVon = (a) => { const g = (a.schritte.find((s) => s.deckel === a.deckel && s.grund) || {}).grund; return g ? `${g.replace(/:?\s*höchstens Stufe \d.*$/, "")}.` : "Ein Mensch entscheidet."; };
/** Les Abläufe d'un Bereich, un par un. */
function Einzelne({ d, bereich, steht, zeit, ...rest }) {
  const [such, setSuch] = useState(""), [offen, setOffen] = useState(null), [mehr, setMehr] = useState(MEHR);
  const g = gruppeVon(d.pult, bereich), alle = g.ablaeufe.map((a) => ({ ...a, titel: nameVon(a), selbst: selbstVon(a, d.pult.schluessel, g.wirkungAn === false), faelle: faelleAblauf(d.woche, a.id) })).sort((x, y) => (y.selbst || 0) - (x.selbst || 0) || (y.faelle || 0) - (x.faelle || 0) || y.deckel - x.deckel), q = such.trim().toLocaleLowerCase("de"), liste = q ? alle.filter((a) => a.titel.toLocaleLowerCase("de").includes(q)) : alle;
  return (
    <>
      {alle.length > MEHR ? <input className="zst-eingabe" type="search" value={such} placeholder={tt("Ablauf suchen")} aria-label={tt("Ablauf suchen")} onChange={(e) => { setSuch(e.target.value); setMehr(MEHR); }} /> : null}
      <ul className="zst-innen">
        {liste.slice(0, mehr).map((a) => {
          const n = a.selbst, auf = offen === a.id;
          return (
            <li key={a.id}>
              <button type="button" className="zst-zeile" aria-expanded={auf} data-ablauf={a.id} onClick={() => setOffen(auf ? null : a.id)}><span className="zst-text"><b>{tt(a.titel)}</b> · {n == null ? tt("nicht gelesen") : n === false ? tt("Beginnt er nicht selbst") : `${steht ? `${tt("Steht still, eingestellt")}: ` : ""}${tt(TUT[n])}`}{a.faelle ? ` · ${tt("diese Woche")} ${zahl(a.faelle, tt("Fall"), tt("Fälle"))}` : ""}</span><Mass n={steht || !n ? 0 : n} /></button>
              {auf ? <div className="zst-auf">{n === false ? <p className="zst-leise">{tt("Nichts löst diesen Ablauf aus: Er wartet, bis ein Mensch ihn beginnt. Die Stufe gilt erst, wenn sich das ändert.")}</p> : null}<Wahl d={d} ziel={{ ablauf: a.id }} jetzt={Number.isInteger(a.stufe) ? Math.min(a.stufe, a.deckel) : null} stufen={wahlFuer(d.pult, a.id)} {...rest} />
                <Auskunft liste={ablaufAuskunft(d, a.id, n, zeit)} />
                {a.deckel < 4 ? <p className="zst-leise">{tt("Mehr geht hier nicht:")} {tt(grundVon(a))}</p> : null}</div> : null}
            </li>
          );
        })}
        {!liste.length ? <li className="zst-reihe">{tt("Kein Ablauf mit diesem Namen.")}</li> : null}
      </ul>
      {liste.length > mehr ? <Knopf art="text" onClick={() => setMehr(mehr + 40)}>{tt("Weitere zeigen")} ({liste.length - mehr})</Knopf> : null}
    </>
  );
}

/** Le Bereich en trois mots : ce qu'il fait de lui-même ici. Pas lu : dit. */
const kurzVon = (b) => (b.zustand === "gestoppt" ? "steht still" : b.zustand === "aus" ? "meldet nur" : b.satz === "nicht gelesen" ? b.satz : b.selbst[4] ? `${b.selbst[4]}\u00a0allein` : b.selbst[3] ? "fragt dich" : b.selbst[2] ? "schlägt vor" : "meldet nur");
function Bereich({ b, d, jetzt, ...rest }) {
  const [auf, setAuf] = useState(false), [einzeln, setEinzeln] = useState(false), steht = b.zustand === "gestoppt", info = useMemo(() => (auf ? bereichAuskunft(d, b, jetzt) : []), [auf, d, b, jetzt]), seit = steht ? b.seit : b.zustand === "laeuft" ? seitVon(d, b.id) : null;
  const teile = [4, 3, 2, 1].filter((n) => b.selbst[n]).map((n) => `${b.selbst[n]} ${tt(TUT_KURZ[n])}`), kann = b.einstellbar ? STUFEN.filter((n) => n || b.stoppbar) : steht || !b.stoppbar ? [] : [0];
  return (
    <li>
      <button type="button" className="zst-zeile" aria-expanded={auf} data-bereich={b.id} data-steht={steht ? "" : undefined} onClick={() => setAuf(!auf)}>
        <span className="zst-text"><b>{tt(b.name)}</b> · {tt(kurzVon(b))}</span><span className="zst-tun">{tt(auf ? "Schließen" : rest.darf || (rest.darfStopp && kann.length) ? "Einstellen" : "Ansehen")}</span>
      </button>
      {auf ? (
        <div className="zst-auf">
          <p className="zst-leise">{tt(b.satz)}. {[b.faelle == null ? tt("Fälle dieser Woche: nicht gelesen") : `${tt("Diese Woche")} ${b.faelle ? zahl(b.faelle, tt("Fall"), tt("Fälle")) : tt("kein Fall")}${b.wartend ? `, ${b.wartend} ${tt(b.wartend === 1 ? "wartet auf ein Ja" : "warten auf ein Ja")}` : ""}`, seit ? `${tt("so seit")} ${wann(seit, jetzt)}` : ""].filter(Boolean).join(" · ")}</p>
          {kann.length ? <Wahl d={d} ziel={{ bereich: b.id }} vorher={steht ? b.stufe : null} jetzt={steht ? 0 : b.stufe != null ? Math.min(b.stufe, 4) : null} stufen={kann} {...rest} />
            : steht && rest.darf ? <div className="zst-paar"><Knopf art="prim" disabled={rest.laeuft} onClick={() => rest.onUebernehmen({ art: "start", bereich: b.id }, "")}>{tt("Wieder starten")}</Knopf></div> : null}
          <Auskunft liste={info} />
          <p className="zst-leise">{tt(steht ? "Ohne den Stopp beginnt er" : "Er beginnt")} {b.ablaeufe - b.nicht - b.ungelesen} {tt("von")} {zahl(b.ablaeufe, tt("Ablauf"), tt("Abläufen"))} {tt("selbst")}{teile.length ? `: ${teile.join(", ")}` : ""}. {b.nicht ? `${zahl(b.nicht, tt("beginnt"), tt("beginnen"))} ${tt("erst, wenn ein Mensch anfängt")}.` : ""}{b.ungelesen ? ` ${b.ungelesen} ${tt("nicht gelesen")}.` : ""}{b.id === "geld" && d.tankAllein === false ? ` ${tt("Tankbelege gehen nie allein an Lexoffice.")}` : ""}{b.eigene && b.einstellbar ? ` ${zahl(b.eigene, tt("ist einzeln eingestellt und bleibt so"), tt("sind einzeln eingestellt und bleiben so"))}.` : ""}</p>
          <Knopf art="text" aria-expanded={einzeln} data-geste="zst-einzeln" onClick={() => setEinzeln(!einzeln)}>{tt(einzeln ? "Einzelne Abläufe schließen" : rest.darf || !planspielRechteAn() ? "Einzelne Abläufe einstellen" : "Einzelne Abläufe ansehen")}</Knopf>
          {einzeln ? <Einzelne d={d} bereich={b.id} steht={steht} zeit={jetzt} {...rest} /> : null}
        </div>
      ) : null}
    </li>
  );
}

const heuteSatz = (h) => {
  if (!h) return tt("Was er heute getan hat, ist gerade nicht gelesen.");
  const zurueck = [h.zurueck ? `${h.zurueck} ${tt("zurückgenommen")}` : "", h.fehler ? `${h.fehler} ${tt(h.fehler === 1 ? "hat nicht geklappt" : "haben nicht geklappt")}` : ""].filter(Boolean).map((x) => `, ${x}`).join("");
  return `${tt("Heute")}: ${zahl(h.getan, tt("Schritt erledigt"), tt("Schritte erledigt"))}${zurueck}${h.wartet === 0 ? `, ${tt("kein Schritt des Zwillings wartet auf dich")}` : h.wartet ? `, ${h.wartet} ${tt(h.wartet === 1 ? "wartet auf dein Ja" : "warten auf dein Ja")}` : ""}.`;
};
function Lage({ liste, h, stopp, netzMotor, netzHaelt, darf, darfStart = darf, laeuft, onAlles, meinsAuf }) {
  const [frage, setFrage] = useState(false), stehen = liste.filter((b) => b.zustand === "gestoppt").length, alle = stehen > 0 && stehen === liste.length;
  const kannStopp = darf && stopp.gelesen, wartet = h && h.wartet ? `${h.wartet} ${tt(h.wartet === 1 ? "wartet auf dein Ja" : "warten auf dein Ja")}` : "", weiter = tt(stoppWeiter({ motor: netzMotor !== false, netzHaelt }));
  return (
    <section className="zst-karte" data-anker="zst.lage">
      <div className="zst-lage" data-steht={alle ? "" : undefined}>
        <h2>{tt(!stopp.gelesen ? "Ob dein Zwilling arbeitet, ist nicht gelesen" : alle ? "Dein Zwilling ist angehalten" : stehen ? `Dein Zwilling arbeitet, ${stehen < 4 ? `${liste.filter((b) => b.zustand === "gestoppt").map((b) => b.name).join(" und ").replace(/ und (?=.* und )/g, ", ")} ${stehen === 1 ? "steht" : "stehen"}` : `${stehen} Bereiche stehen`} still` : "Dein Zwilling arbeitet")}</h2>
        {kannStopp && !frage ? <>{alle ? null : <Knopf art="stopp" data-geste="zst-alles" disabled={laeuft} onClick={() => setFrage(true)}>{tt("Alles anhalten")}</Knopf>}
          {stopp.vonAllem && darfStart ? <Knopf art="prim" data-geste="zst-alles-start" title={tt("Wieder starten wie vorher")} disabled={laeuft} onClick={() => onAlles("start")}>{tt("Wieder starten")}</Knopf> : null}</> : null}
        {frage && kannStopp ? <div className="zst-frage"><p>{`${tt("Der Zwilling beginnt nichts Neues, bis du ihn wieder startest. Die Einstellungen bleiben.")} ${weiter}`}</p>
          <div className="zst-paar"><Knopf art="stoppja" data-geste="zst-alles-ja" disabled={laeuft} onClick={async () => { await onAlles("stopp"); setFrage(false); }}>{tt("Ja, alles anhalten")}</Knopf><Knopf disabled={laeuft} onClick={() => setFrage(false)}>{tt("Abbrechen")}</Knopf></div></div> : null}
      </div>
      {wartet && meinsAuf ? <button type="button" className="zst-zeile" data-geste="zst-wartet" onClick={meinsAuf}><span className="zst-text">{wartet}</span><span className="zst-tun">{tt("Öffnen")}</span></button> : null}
    </section>
  );
}
/** Ce que la première ligne ne dit plus : fait aujourd'hui, et ce qui continue malgré l'arrêt. */
function LageDazu({ liste, h, stopp, netzMotor, netzHaelt, darf, darfStart }) {
  const alle = liste.length > 0 && liste.every((b) => b.zustand === "gestoppt");
  return <>
    <p className="zst-leise" data-anker="zst.lage-dazu">{heuteSatz(h)}{alle ? ` ${tt(stoppWeiter({ motor: netzMotor !== false, netzHaelt }))}` : ""}</p>
    {!stopp.gelesen && darf ? <p className="zst-leise">{tt("Anhalten geht erst, wenn der Stand gelesen ist.")}</p> : null}
    {stopp.gelesen && stopp.vonAllem && darf && !darfStart ? <p className="zst-leise">{tt(NUR_ANSEHEN)}</p> : null}
  </>;
}

function Heute({ h, darf, laeuft, kannZurueck, onAuftragZurueck }) {
  const [alle, setAlle] = useState(false), l = h ? (alle ? h.liste : h.liste.slice(0, 5)) : [];
  return (
    <section className="zst-teil" data-anker="zst.heute">
      <h2>{tt("Heute passiert")}</h2>
      {!h ? <p className="zst-nicht">{tt("Nicht gelesen. Es kann also etwas passiert sein, das hier fehlt.")}</p> : !h.liste.length ? <p className="zst-leise">{tt("Heute hat er noch nichts allein erledigt.")}</p> : (
        <ul className="zst-karte">{l.map((x) => (
          <li key={x.id} className="zst-reihe"><div><b>{tt(x.was)}</b>{x.objekt ? <small>{x.objekt}</small> : null}<small>{[uhrVon(x.um), tt(x.bereich), x.status === "rueckgaengig" ? tt("zurückgenommen") : x.status === "fehler" ? `${tt("hat nicht geklappt")}: ${tt(fehlerGrund(x.auftrag))}` : x.stufe >= 4 ? tt("allein") : x.ja ? `${tt("Ja von")} ${x.ja}` : tt("nach einem Ja")].filter(Boolean).join(" · ")}</small>
            {x.status === "ausgefuehrt" && kannZurueck(x.auftrag) === false ? <small>{tt("Lässt sich nicht zurücknehmen.")}</small> : x.status === "ausgefuehrt" && darf && x.bereich === BEREICH_NAME.komm ? <small>{tt("Was schon gelesen ist, bleibt gelesen.")}</small> : null}</div>
            {x.status === "ausgefuehrt" && darf && kannZurueck(x.auftrag) ? <Knopf disabled={laeuft} data-geste="zst-auftrag-zurueck" onClick={() => onAuftragZurueck(x.auftrag)}>{tt("Rückgängig")}</Knopf> : null}</li>))}</ul>)}
      {h && h.liste.length > l.length ? <Knopf art="text" onClick={() => setAlle(true)}>{tt("Alle von heute")} ({h.liste.length})</Knopf> : null}
    </section>
  );
}

function Zuletzt({ v, jetzt, darf, laeuft, onZurueck }) {
  const [alle, setAlle] = useState(false), l = v ? (alle ? v : v.slice(0, 4)) : [];
  return (
    <section className="zst-teil" data-anker="zst.zuletzt">
      <h2>{tt("Zuletzt umgestellt")}</h2>
      {!v ? <p className="zst-nicht">{tt("Nicht gelesen.")}</p> : !v.length ? <p className="zst-leise">{tt("Noch nichts umgestellt.")}</p> : (
        <ul className="zst-karte">{l.map((x) => (
          <li key={`${x.am}${x.ziel}`} className="zst-reihe"><div><b>{tt(x.name)}</b><small>{tt(x.nach)}</small><small>{tt("vorher")}: {tt(x.von)}</small><small>{wann(x.am, jetzt)}{x.wer ? ` · ${tt("von")}: ${tt(x.wer)}` : ""}{x.grund ? ` · ${x.grund}` : ""}{x.warum ? ` · ${tt(x.warum)}` : ""}</small></div>
            {x.zurueck && darf ? <Knopf disabled={laeuft} data-geste="zst-zurueck" onClick={() => onZurueck(x.zurueck)}>{tt("Rückgängig")}</Knopf> : null}</li>))}</ul>)}
      {v && v.length > l.length ? <Knopf art="text" onClick={() => setAlle(true)}>{tt("Alle zeigen")} ({v.length})</Knopf> : null}
    </section>
  );
}

export default function Steuerung({ d, jetzt, laeuft = false, meldung = null, onUebernehmen, onAlles, onZurueck, onAuftragZurueck, onNeu, kannZurueck = () => false, meinsAuf = null, onMehr = null }) {
  const liste = useMemo(() => (d && !d.fehler ? bereiche(d) : []), [d]), h = useMemo(() => (d && !d.fehler ? heuteSicht(d.heute, d.pult) : null), [d]), v = useMemo(() => (d && !d.fehler ? verlaufSicht(d.verlauf, d.pult) : null), [d]);
  if (!d) return <Zn className="zn zst"><p className="zst-lage" role="status">{tt("Wird gelesen …")}</p></Zn>;
  if (d.fehler) return <Zn className="zn zst"><div className="zst-lage"><p role="alert">{tt(d.code === "42501" ? "Diese Seite ist für dein Profil nicht offen." : "Die Steuerung ist gerade nicht gelesen. Ob dein Zwilling arbeitet, ist hier nicht bekannt.")}</p>{d.code === "42501" ? null : <Knopf onClick={onNeu}>{tt("Noch einmal lesen")}</Knopf>}</div>{onMehr ? <Knopf art="text" onClick={onMehr}>{tt("Alle weiteren Einstellungen")}</Knopf> : null}</Zn>;
  const darf = d.darf === true, darfStopp = planspielRechteAn() ? d.darfStopp === true : darf;
  const lage = { liste: liste.filter((b) => b.stoppbar || !d.stopp.gelesen), h, stopp: d.stopp, netzMotor: d.netzMotor, netzHaelt: d.netzHaelt, darf: darfStopp, darfStart: darf };
  // le bloc fermé dit déjà ce qu'il contient ; un trou ne se cache pas derrière un titre, un zéro lu reste un zéro
  const fehlt = (h ? 0 : 1) + (v ? 0 : 1), unten = [h ? `${tt("Heute passiert")} (${h.liste.length})` : tt("Heute passiert"), v ? `${tt("Zuletzt umgestellt")} (${v.length})` : tt("Zuletzt umgestellt"), fehlt ? `${fehlt} ${tt("nicht gelesen")}` : ""].filter(Boolean).join(" · ");
  return (
    <Zn className="zn zst" data-anker="zwilling-steuerung">
      <Lage {...lage} laeuft={laeuft} onAlles={onAlles} meinsAuf={meinsAuf} />
      {meldung ? <p className="zst-meldung" data-fehler={meldung.ok ? undefined : ""} role={meldung.ok ? "status" : "alert"}>{tt(meldung.text)}{meldung.zurueck && (darf || meldung.zurueck.art === "stopp") ? <Knopf art="text" disabled={laeuft} data-geste="zst-eben-zurueck" onClick={() => onZurueck(meldung.zurueck)}>{tt("Rückgängig")}</Knopf> : null}</p> : null}
      <section className="zst-teil" data-anker="zst.bereiche">
        <h2>{tt("Was er von allein tut")}</h2>
        <ul className="zst-karte">{liste.map((b) => <Bereich key={b.id} b={b} d={d} jetzt={jetzt} darf={darf} darfStopp={darfStopp} laeuft={laeuft} onUebernehmen={onUebernehmen} />)}</ul>
      </section>
      <details className="zst-unten" data-anker="zst.unten"><summary>{unten}</summary><div>
        <Heute h={h} darf={darfStopp} laeuft={laeuft} kannZurueck={kannZurueck} onAuftragZurueck={onAuftragZurueck} />
        <Zuletzt v={v} jetzt={jetzt} darf={darf} laeuft={laeuft} onZurueck={onZurueck} />
        <LageDazu {...lage} />
        <p className="zst-leise">{tt("Gezählt sind die Abläufe, die er selbst beginnt.")}</p>{!darf && planspielRechteAn() ? <p className="zst-leise" data-nur-ansehen="">{tt(NUR_ANSEHEN)}</p> : null}
        <p className="zst-leise">{d.gelesenAm ? `${tt("Gelesen")}: ${wann(d.gelesenAm, jetzt)} ${tt("Uhr")}. ` : ""}{d.woche && d.woche.von ? `${tt("Diese Woche zählt ab")} ${datum(d.woche.von)}.` : ""}</p>
      </div></details>
      {onMehr ? <Knopf art="text" data-geste="zst-mehr" onClick={onMehr}>{tt("Alle weiteren Einstellungen: Ziele, Fristen, Vertretung")}</Knopf> : null}
    </Zn>
  );
}
