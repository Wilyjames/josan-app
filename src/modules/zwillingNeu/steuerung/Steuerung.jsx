// ============================================================
//  Z2-STEUERUNG — « ZWILLING-STEUERUNG » : ce que le Zwilling a le droit de faire seul, par Bereich, en phrases ; l'effet sur la semaine
//  AVANT d'enregistrer ; l'arrêt immédiat ; ce qui s'est passé aujourd'hui ; les derniers réglages avec leur retour.
//  Ordre du Chef (23.12., 19:40) : une ligne par chose, un bouton court. Le nombre de cas, « so seit », qui est compté : dans la feuille que la ligne ouvre.
//  Ce qui informe (fait aujourd'hui, réglé dernièrement, heure de la lecture) est dans UN bloc fermé, tout en bas, avec ses « Rückgängig ».
//  Rendu : `d` = les données de lesen.js (null = on lit). Les gestes viennent de l'hôte (Host.jsx) ; rien n'est écrit sans un « Ja ».
//  Ordres du Chef (24.12., 00:05 et 00:31) : « je veux le css premium de cette page », « plus raffiné, moins gros, moins grand ». L'état sur
//  une ligne avec son petit signal ; chaque Bereich est une ligne fine de cinq arrêts, le point d'or est là où le Zwilling a le droit d'aller ; ouverte, la même ligne devient le réglage.
//  Ordre du Chef (24.12., 00:09) : les accès suivent le profil (fuerWen.js) : ses Bereiche, ses Abläufe ; la direction voit tout.
// ============================================================
import WilyZeile from "../wily/WilyZeile.jsx";   // JUMEAU-2 (24.12.2026) : Wily dans la Zwilling-Steuerung
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { Zn } from "../kern/Karten.jsx";
import LinienIcon from "../../gemeinsam/LinienIcon.jsx";
import SignalBild from "./SignalBild.jsx";
import "./steuerung.css";
import { BEREICH_NAME, BEREICH_BILD, STUFEN, FOLGE, HALT, TUT, TUT_KURZ, satzVon } from "./namen.js";
import { bereiche, planFuer, wirkung, wirkungSaetze, wahlFuer, heuteSicht, verlaufSicht, gruppeVon, nameVon } from "./modell.js";
import { selbstVon } from "./beginn.js";
import { bereichAuskunft, ablaufAuskunft, faelleAblauf, fehlerGrund, seitVon } from "./auskunft.js";
import { eigeneVon, mitLohn, pultFuer, siehtLohn, heuteFuer } from "./fuerWen.js";
import { grundOk } from "../../planspiel1215/host/pupitre/regeln.js";
import { startWort, stoppWeiter } from "../../planspiel1215/host/pupitre/stopp.js";
import { ruheAn, aufteilen, themaSatz } from "./ruhe1224.js";   // JUMEAU-3 24.12 : zwilling:ruhe_1224 (AUS : la page d'hier, à l'octet)
import { wann, uhrVon, datum } from "./zeit.js"; import { planspielRechteAn, NUR_ANSEHEN } from "../../../lib/planspielRecht1223.js";

const zahl = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;
function Knopf({ art = "sek", children, onClick, ...rest }) { return <button type="button" className="zst-knopf" data-art={art} onClick={onClick} {...rest}>{children}</button>; }
/** La ligne aux cinq arrêts. `n` : l'arrêt atteint (null = pas lu, aucun point) ; `fest` : ne se règle pas ici ; `reihe` : son rang, pour l'arrivée des points l'un après l'autre. */
const Strecke = ({ n, steht = false, fest = false, reihe = 0 }) => (
  <span className="zst-strecke" aria-hidden="true" data-steht={steht ? "" : undefined} data-fest={fest ? "" : undefined} data-leer={Number.isInteger(n) ? undefined : ""} style={{ "--n": Number.isInteger(n) ? n : 0, "--r": reihe }}>
    {STUFEN.map((i) => <i key={i} />)}<b />
  </span>);
/** Les noms des arrêts, une seule fois, au-dessus de toutes les lignes. */
const Skala = () => <div className="zst-skala" aria-hidden="true">{STUFEN.map((i) => <span key={i}>{tt(HALT[i])}</span>)}</div>;

/** Les réponses d'un réglage : quoi, pour qui, depuis quand, quand, et sans lui. */
const Auskunft = ({ liste, darf = true }) => <dl className="zst-info">{liste.map((x) => <div key={x.id} data-frage={x.id}><dt>{tt(x.frage)}</dt><dd>{x.zeilen.map((z) => <span key={z}>{startWort(tt(z), darf)}</span>)}</dd></div>)}</dl>;

/** Le choix d'un niveau et son effet, pour un Bereich ou pour un seul Ablauf : la ligne debout, un arrêt par niveau, ce qu'il veut dire à côté. */
function Wahl({ d, ziel, jetzt, vorher = null, stufen, darf, darfStopp = darf, laeuft, onUebernehmen }) {
  // RECHTE-1223 : sans le droit, la valeur se lit ; à la Geschäftsführung, l'arrêt en plus
  const nurStopp = !darf && planspielRechteAn(), frei = (n) => darf || (nurStopp && (n === jetzt || (!n && darfStopp && !!ziel.bereich))), waehlbar = stufen.some((n) => n !== jetzt && frei(n)), zuVon = (n) => !waehlbar || !frei(n) || laeuft;
  const [nach, setNach] = useState(null), [grund, setGrund] = useState("");
  const plan = useMemo(() => planFuer(d, ziel, nach), [d, ziel, nach]);
  const w = useMemo(() => wirkung(d, plan), [d, plan]), saetze = wirkungSaetze(w), braucht = !!ziel.ablauf, gewaehlt = nach ?? jetzt;
  const zu = () => { setNach(null); setGrund(""); };
  return (
    <div className="zst-stellen">
      <fieldset className="zst-wahl" aria-label={tt("Was er allein darf")} data-steht={gewaehlt === 0 ? "" : undefined}>
        {stufen.map((n) => (
          <label key={n} data-vor={Number.isInteger(gewaehlt) && n < gewaehlt ? "" : undefined} data-da={gewaehlt === n ? "" : undefined} data-zu={zuVon(n) ? "" : undefined}><input type="radio" name={`zst-${ziel.bereich || ziel.ablauf}`} checked={gewaehlt === n} disabled={zuVon(n)} onChange={() => setNach(n === jetzt ? null : n)} />
            <i aria-hidden="true" /><span data-stufe={n}><b>{tt(satzVon(n))}{n === jetzt ? <em>{tt("gilt jetzt")}</em> : n === vorher ? <em>{tt("galt vorher")}</em> : null}</b><small>{tt(FOLGE[n])}</small></span></label>
        ))}
      </fieldset>
      {jetzt == null && nurStopp ? <p className="zst-leise">{tt("nicht gelesen")}</p> : null}
      {!darf ? <p className="zst-leise" data-nur-ansehen="">{tt(nurStopp ? NUR_ANSEHEN : "Einstellen kann das nur die Geschäftsführung.")}</p> : null}
      {plan ? (
        <div className="zst-folge">
          <div data-anker="zst.wirkung" role="status">
            {plan.art === "start" ? <p>{tt("Der Bereich läuft wieder.")}</p> : saetze.map((s) => <p key={s}>{startWort(tt(s), darf)}</p>)}
            <small>{plan.art === "start" ? "" : plan.art === "stopp" ? startWort(tt(stoppWeiter({ bereich: ziel.bereich, motor: d.netzMotor !== false, netzHaelt: d.netzHaelt })), darf) : tt("Das gilt für neue Fälle.")}</small>
          </div>
          {braucht ? <label className="zst-feld">{tt("Warum? (freiwillig, steht im Verlauf)")}<input className="zst-eingabe" value={grund} maxLength={280} disabled={laeuft} onChange={(e) => setGrund(e.target.value)} /></label> : null}
          <div className="zst-paar">
            <Knopf art={plan.art === "stopp" ? "stoppja" : "prim"} data-geste="zst-uebernehmen" disabled={laeuft || (braucht && !grundOk(grund))} onClick={async () => { if (await onUebernehmen(plan, grund)) zu(); }}>{tt(plan.art === "stopp" ? "Bereich anhalten" : "Übernehmen")}</Knopf>
            <Knopf disabled={laeuft} onClick={zu}>{tt("Abbrechen")}</Knopf>
          </div>
        </div>
      ) : null}
    </div>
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
              <button type="button" className="zst-zeile" aria-expanded={auf} data-ablauf={a.id} onClick={() => setOffen(auf ? null : a.id)}><span className="zst-text"><b>{tt(a.titel)}</b><small>{n == null ? tt("nicht gelesen") : n === false ? tt("Beginnt er nicht selbst") : `${steht ? `${tt("Steht still, eingestellt")}: ` : ""}${tt(TUT[n])}`}{a.faelle ? `, ${tt("diese Woche")} ${zahl(a.faelle, tt("Fall"), tt("Fälle"))}` : ""}</small></span><Strecke n={n == null ? null : n || 0} steht={steht} fest={n === false} /></button>
              {auf ? <div className="zst-auf">{n === false ? <p className="zst-leise">{tt("Nichts löst diesen Ablauf aus: Er wartet, bis ein Mensch ihn beginnt. Die Stufe gilt erst, wenn sich das ändert.")}</p> : null}<Wahl d={d} ziel={{ ablauf: a.id }} jetzt={Number.isInteger(a.stufe) ? Math.min(a.stufe, a.deckel) : null} stufen={wahlFuer(d.pult, a.id)} {...rest} />
                <Auskunft liste={ablaufAuskunft(d, a.id, n, zeit)} darf={rest.darf} />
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
const kurzVon = (b, eng) => {
  if (b.zustand === "gestoppt") return tt("steht still");
  if (b.zustand !== "aus" && b.satz === "nicht gelesen") return tt("nicht gelesen");
  const n = b.zustand === "aus" ? 0 : [4, 3, 2].find((x) => b.selbst[x]);
  // le point peut être plus loin que ce qu'il fait : la ligne dit alors les deux, sans se contredire
  return n ? `${zahl(b.selbst[n], tt("Ablauf"), tt("Abläufe"))} ${tt(TUT_KURZ[n])}` : tt(b.zustand === "laeuft" && !eng && b.stufe >= 2 ? "meldet bisher nur, darf mehr" : "meldet nur");
};
/** L'arrêt où se tient le point : le réglage du Bereich ; sans réglage propre, ou pour un profil qui ne voit que ses Abläufe, le plus loin qu'ils aillent ; null = pas lu. */
const haltVon = (b, eng) => (b.zustand === "gestoppt" ? 0 : b.zustand === "aus" ? 1 : b.stufe != null && !eng ? Math.min(b.stufe, 4) : b.satz === "nicht gelesen" ? null : [4, 3, 2].find((n) => b.selbst[n]) || 1);
function Bereich({ b, d, jetzt, reihe, eng, ...rest }) {
  const [auf, setAuf] = useState(false), [einzeln, setEinzeln] = useState(false), steht = b.zustand === "gestoppt", info = useMemo(() => (auf ? bereichAuskunft(d, b, jetzt) : []), [auf, d, b, jetzt]), seit = steht ? b.seit : b.zustand === "laeuft" ? seitVon(d, b.id) : null;
  const teile = [4, 3, 2, 1].filter((n) => b.selbst[n]).map((n) => `${b.selbst[n]} ${tt(TUT_KURZ[n])}`), kann = b.einstellbar ? STUFEN.filter((n) => n || b.stoppbar) : steht || !b.stoppbar ? [] : [0], tief = rest.darf || (rest.darfStopp && kann.length > 0);
  return (
    <li className="zst-bereich" data-anker={`zst.bereich.${b.id}`} data-auf={auf ? "" : undefined}>
      <button type="button" className="zst-zeile" aria-expanded={auf} data-bereich={b.id} data-steht={steht ? "" : undefined} onClick={() => setAuf(!auf)}>
        <LinienIcon name={BEREICH_BILD[b.id] || "punkt"} size={18} strich={1.5} />
        <span className="zst-text"><b>{tt(b.name)}</b><small>{kurzVon(b, eng)}</small></span>
        <Strecke n={haltVon(b, eng)} steht={steht} fest={!b.einstellbar && !steht} reihe={reihe} />
        <span className="zst-tun">{tt(auf ? "Schließen" : rest.darf && tief ? "Einstellen" : tief ? "Öffnen" : "Ansehen")}</span>
      </button>
      {auf ? (
        <div className="zst-auf">
          {kann.length ? <Wahl d={d} ziel={{ bereich: b.id }} vorher={steht ? b.stufe : null} jetzt={steht ? 0 : b.stufe != null ? Math.min(b.stufe, 4) : null} stufen={kann} {...rest} />
            : steht && rest.darf ? <div className="zst-paar"><Knopf art="prim" disabled={rest.laeuft} onClick={() => rest.onUebernehmen({ art: "start", bereich: b.id }, "")}>{tt("Wieder starten")}</Knopf></div> : null}
          <div className="zst-dazu">
            <p className="zst-stand">{tt(b.satz)}. <span>{[b.faelle == null ? tt("Fälle dieser Woche: nicht gelesen") : `${tt("Diese Woche")} ${b.faelle ? zahl(b.faelle, tt("Fall"), tt("Fälle")) : tt("kein Fall")}${b.wartend ? `, ${b.wartend} ${tt(b.wartend === 1 ? "wartet auf ein Ja" : "warten auf ein Ja")}${b.aelter ? ` (${b.aelter} ${tt("davon von früher")})` : ""}` : ""}`, seit ? `${tt("so seit")} ${wann(seit, jetzt)}` : ""].filter(Boolean).join(", ")}.</span></p>
            <Auskunft liste={info} darf={rest.darf} />
            <p className="zst-leise">{tt(steht ? "Ohne den Stopp beginnt er" : "Er beginnt")} {b.ablaeufe - b.nicht - b.ungelesen} {tt("von")} {zahl(b.ablaeufe, tt("Ablauf"), tt("Abläufen"))} {tt("selbst")}{teile.length ? `: ${teile.join(", ")}` : ""}. {b.nicht ? `${zahl(b.nicht, tt("beginnt"), tt("beginnen"))} ${tt("erst, wenn ein Mensch anfängt")}.` : ""}{b.ungelesen ? ` ${b.ungelesen} ${tt("nicht gelesen")}.` : ""}{b.id === "geld" && d.tankAllein === false ? ` ${tt("Tankbelege gehen nie allein an Lexoffice.")}` : ""}{b.eigene && b.einstellbar ? ` ${zahl(b.eigene, tt("ist einzeln eingestellt und bleibt so"), tt("sind einzeln eingestellt und bleiben so"))}.` : ""}</p>
          </div>
          <div className="zst-einzeln">
            <Knopf art="text" aria-expanded={einzeln} data-geste="zst-einzeln" onClick={() => setEinzeln(!einzeln)}>{tt(einzeln ? "Einzelne Abläufe schließen" : rest.darf || !planspielRechteAn() ? "Einzelne Abläufe einstellen" : eng ? "Deine Abläufe hier ansehen" : "Einzelne Abläufe ansehen")}</Knopf>
            {einzeln ? <Einzelne d={d} bereich={b.id} steht={steht} zeit={jetzt} {...rest} /> : null}
          </div>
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
/** « Planung », « Planung und Geld », « 5 Bereiche » : ce qui est arrêté, dit en une phrase. */
const stehtSatz = (l) => (l.length > 3 ? `${l.length} ${tt("Bereiche stehen still.")}` : `${l.map((b) => tt(b.name)).join(` ${tt("und")} `).replace(/ und (?=.* und )/g, ", ")} ${tt(l.length === 1 ? "steht still." : "stehen still.")}`);
function Lage({ liste, h, stopp, netzMotor, netzHaelt, darf, darfStart = darf, laeuft, onAlles, meinsAuf, stau = null }) {
  const [frage, setFrage] = useState(false), stehen = liste.filter((b) => b.zustand === "gestoppt"), alle = stehen.length > 0 && stehen.length === liste.length;
  const kannStopp = darf && stopp.gelesen, wartet = h && h.wartet ? `${h.wartet} ${tt(h.wartet === 1 ? "wartet auf dein Ja" : "warten auf dein Ja")}` : "", weiter = startWort(tt(stoppWeiter({ motor: netzMotor !== false, netzHaelt })), darfStart);
  return (
    <header className="zst-lage" data-anker="zst.lage" data-steht={alle ? "" : undefined}>
      <SignalBild zustand={!stopp.gelesen ? "ungelesen" : alle ? "halt" : stehen.length ? "teil" : "fahrt"} />
      <div className="zst-lage-text">
        <h2>{tt(!stopp.gelesen ? "Ob dein Zwilling arbeitet, ist nicht gelesen" : alle ? "Dein Zwilling ist angehalten" : "Dein Zwilling arbeitet")}</h2>
        {stopp.gelesen && stehen.length && !alle ? <p data-steht="">{stehtSatz(stehen)}</p> : null}
        {wartet ? <p>{wartet}</p> : null}
        {stau && stau.n ? <p data-stau={stau.n}>{`${stau.n} ${tt(stau.n === 1 ? "Punkt geht nicht weiter" : "Punkte gehen nicht weiter")}`} <Knopf art="text" data-geste="zst-stau" onClick={stau.auf}>{tt("Gründe ansehen")}</Knopf></p> : null}
      </div>
      {frage && kannStopp ? <div className="zst-frage" role="group" aria-label={tt("Alles anhalten")}><p>{`${startWort(tt("Der Zwilling beginnt nichts Neues, bis du ihn wieder startest. Die Einstellungen bleiben."), darfStart)} ${weiter}`}</p>
        <div className="zst-paar"><Knopf art="stoppja" data-geste="zst-alles-ja" disabled={laeuft} onClick={async () => { await onAlles("stopp"); setFrage(false); }}>{tt("Ja, alles anhalten")}</Knopf><Knopf disabled={laeuft} onClick={() => setFrage(false)}>{tt("Abbrechen")}</Knopf></div></div>
        : <div className="zst-paar">
          {wartet && meinsAuf ? <Knopf art={alle ? "sek" : "prim"} data-geste="zst-wartet" onClick={meinsAuf}>{tt("Öffnen")}</Knopf> : null}
          {kannStopp && stopp.vonAllem && darfStart ? <Knopf art={alle || !(wartet && meinsAuf) ? "prim" : "sek"} data-geste="zst-alles-start" title={tt("Wieder starten wie vorher")} disabled={laeuft} onClick={() => onAlles("start")}>{tt("Wieder starten")}</Knopf> : null}
          {kannStopp && !alle ? <Knopf art="stopp" data-geste="zst-alles" disabled={laeuft} onClick={() => setFrage(true)}>{tt("Alles anhalten")}</Knopf> : null}
        </div>}
    </header>
  );
}
/** Ce que la première ligne ne dit plus : fait aujourd'hui, et ce qui continue malgré l'arrêt. */
function LageDazu({ liste, h, stopp, netzMotor, netzHaelt, darf, darfStart }) {
  const alle = liste.length > 0 && liste.every((b) => b.zustand === "gestoppt");
  return <>
    <p className="zst-leise" data-anker="zst.lage-dazu">{heuteSatz(h)}{alle ? ` ${startWort(tt(stoppWeiter({ motor: netzMotor !== false, netzHaelt })), darfStart)}` : ""}</p>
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
      {h && h.getan + h.zurueck + h.fehler > h.liste.length ? <p className="zst-leise">{`${h.liste.length} ${tt("von")} ${h.getan + h.zurueck + h.fehler} ${tt("sind hier aufgelistet, der Rest ist gerade nicht gelesen.")}`}</p> : null}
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

const LEER = Object.freeze({ mein: null, sicht: null, liste: [], h: null, v: null });
/** Ce que CE profil voit : les données sans ce qui n'est pas à lui, ses Bereiche (le plus d'Abläufe d'abord), son jour, ce qui a été réglé chez lui. `mein` null : la direction, tout. */
function sichtVon(d, profil) {
  if (!d || d.fehler) return LEER;
  const zustaendig = mitLohn(d.zustaendig, d.pult), mein = eigeneVon(zustaendig, profil), sicht = { ...d, zustaendig, pult: pultFuer(d.pult, mein), heute: heuteFuer(d.heute, mein, profil === "lohn") };
  const alle = bereiche(sicht).filter((b) => b.id !== "lohn" || siehtLohn(profil)), liste = mein ? [...alle].sort((a, b) => b.ablaeufe - a.ablaeufe) : alle, verlauf = verlaufSicht(sicht.verlauf, sicht.pult);
  return { mein, sicht, liste, h: heuteSicht(sicht.heute, sicht.pult), v: verlauf && mein ? verlauf.filter((x) => x.fuer.some((id) => id === "global" || liste.some((b) => b.id === id))) : verlauf };
}

export default function Steuerung({ d, jetzt, laeuft = false, meldung = null, onUebernehmen, onAlles, onZurueck, onAuftragZurueck, onNeu, kannZurueck = () => false, meinsAuf = null, onMehr = null, mehrAuf = null, profil = null, stau = null }) {
  const { mein, sicht, liste, h, v } = useMemo(() => sichtVon(d, profil), [d, profil]);   // chaque profil : ses Bereiche, ses Abläufe (fuerWen.js) ; la direction : tout
  if (!d) return <Zn className="zn zst"><header className="zst-lage" data-wartet=""><SignalBild /><div className="zst-lage-text"><h2 role="status">{tt("Wird gelesen …")}</h2></div></header></Zn>;
  if (d.fehler) return <Zn className="zn zst"><div className="zst-nichtda"><p role="alert">{tt(d.code === "42501" ? "Diese Seite ist für dein Profil nicht offen." : "Die Steuerung ist gerade nicht gelesen. Ob dein Zwilling arbeitet, ist hier nicht bekannt.")}</p>{d.code === "42501" ? null : <Knopf onClick={onNeu}>{tt("Noch einmal lesen")}</Knopf>}</div>{onMehr ? <Knopf art="text" onClick={onMehr}>{tt("Alle weiteren Einstellungen")}</Knopf> : null}</Zn>;
  const darf = d.darf === true, darfStopp = planspielRechteAn() ? d.darfStopp === true : darf;
  const teil = ruheAn() ? aufteilen(liste) : { oben: liste, themen: [] }, zeile = (b, i) => <Bereich key={b.id} b={b} d={sicht} jetzt={jetzt} reihe={i} eng={!!mein} darf={darf} darfStopp={darfStopp} laeuft={laeuft} onUebernehmen={onUebernehmen} />;
  const lage = { liste: liste.filter((b) => b.stoppbar || !d.stopp.gelesen), h, stopp: d.stopp, netzMotor: d.netzMotor, netzHaelt: d.netzHaelt, darf: darfStopp, darfStart: darf };
  // le bloc fermé dit déjà ce qu'il contient ; un trou ne se cache pas derrière un titre, un zéro lu reste un zéro
  const fehlt = (h ? 0 : 1) + (v ? 0 : 1), unten = [h ? `${tt("Heute passiert")} (${Math.max(h.liste.length, h.getan + h.zurueck + h.fehler)})` : tt("Heute passiert"), v ? `${tt("Zuletzt umgestellt")} (${v.length})` : tt("Zuletzt umgestellt"), fehlt ? `${fehlt} ${tt("nicht gelesen")}` : ""].filter(Boolean).join(" · ");
  return (
    <Zn className="zn zst" data-anker="zwilling-steuerung">
      <Lage {...lage} laeuft={laeuft} onAlles={onAlles} meinsAuf={meinsAuf} stau={stau} />
      {meldung ? <p className="zst-meldung" data-fehler={meldung.ok ? undefined : ""} role={meldung.ok ? "status" : "alert"}>{tt(meldung.text)}{meldung.zurueck && (darf || meldung.zurueck.art === "stopp") ? <Knopf art="text" disabled={laeuft} data-geste="zst-eben-zurueck" onClick={() => onZurueck(meldung.zurueck)}>{tt("Rückgängig")}</Knopf> : null}</p> : null}
      <section className="zst-teil" data-anker="zst.bereiche">
        <div className="zst-karte zst-plan">
          <div className="zst-kopf"><h2>{tt(mein ? "Was er für dich von allein tut" : "Was er von allein tut")}</h2><Skala /></div>
          <ul>{teil.oben.map(zeile)}</ul>
          {teil.themen.map((t) => <details key={t.id} className="zst-thema" data-thema={t.id}><summary><b>{tt(t.name)}</b><small>{themaSatz(t, tt)}</small><span className="zst-tun" aria-hidden="true">{t.liste.length}</span></summary><ul>{t.liste.map((b, i) => zeile(b, teil.oben.length + i))}</ul></details>)}
        </div>
      </section>
      <details className="zst-unten" data-anker="zst.unten"><summary>{unten}</summary><div>
        <Heute h={h} darf={darfStopp} laeuft={laeuft} kannZurueck={kannZurueck} onAuftragZurueck={onAuftragZurueck} />
        <Zuletzt v={v} jetzt={jetzt} darf={darf} laeuft={laeuft} onZurueck={onZurueck} />
        <LageDazu {...lage} />
        <p className="zst-leise">{tt("Gezählt sind die Abläufe, die er selbst beginnt.")}</p>{!darf && planspielRechteAn() ? <p className="zst-leise" data-nur-ansehen="">{tt(NUR_ANSEHEN)}</p> : null}
        <p className="zst-leise">{d.gelesenAm ? `${tt("Gelesen")}: ${wann(d.gelesenAm, jetzt)} ${tt("Uhr")}. ` : ""}{d.woche && d.woche.von ? `${tt("Diese Woche zählt ab")} ${datum(d.woche.von)}.` : ""}</p>
      </div></details>
      {onMehr ? <Knopf art="text" data-geste="zst-mehr" aria-expanded={mehrAuf == null ? undefined : mehrAuf} onClick={onMehr}>{tt(mehrAuf ? "Weitere Einstellungen schließen" : "Alle weiteren Einstellungen: Ziele, Fristen, Vertretung")}</Knopf> : null}
      <WilyZeile seite="steuerung" />
    </Zn>
  );
}
