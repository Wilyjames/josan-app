// ZWILLING-LOHN 1223 (Z4) — le mois de paie dans « Abläufe » : une ligne dans la liste, et sa feuille à dix étapes (état, qui, ce qui manque, ce qui bloque, geste).
//  Rien ne s'écrit ici : le bouton ouvre l'endroit de l'écran Lohn où la personne décide. Montants : seulement pour qui les lit déjà (lesen.js).
import { useState } from "react"; import { faul } from "../../../components/FaulerBildschirm.jsx";
import { tt } from "../../../i18n.js";
import { ansichtenVon, DROLE_LABEL } from "../../../lib/roles.js";
import LinienIcon from "../../gemeinsam/LinienIcon.jsx";
import { schirmOeffnen } from "../../planspiel1215/host/plan1222/ablaeufe/gesten.js";
import { euro } from "../../../lib/format.js";
import { Zn, ZnKnopf, ZnStand } from "../kern/Karten.jsx";
import { zeigen } from "../kern/zeigen.js";
import { lohnSegmentMerken } from "../../lohn/lohnSegmentMerken.js";
import { lohnMonatWuenschen, lohnZeitWuenschen } from "../../lohn/monatWunsch1223.js";
import { useLohnAuftraege } from "./lohnAuftraege.js";
import { LOHN_WAHL, stufenDarf, stufenWer, useLohnSelbst, useLohnStufen, wahlVon } from "./lohnStufen.js";
import LohnLoesen, { lohnLoesen } from "./LohnLoesen.jsx";
import LohnTeil from "../entscheidung/lohn/LohnTeil.jsx";
import "./ablaeufe.css";
import "./lohnMonat.css";

const LohnAuszahlung = faul(() => import("./LohnAuszahlung.jsx"), { still: true });
const LohnStunden = faul(() => import("./LohnStunden.jsx"), { still: true }), StundenGesehen = faul(() => import("./LohnStunden.jsx").then((m) => ({ default: m.StundenGesehen })), { still: true });
/** Où se décide, dans l'écran Lohn, ce qui a été refusé à cette étape. */
const ORT = { abzuege: "abzuege", vorschuss: "abzuege", pruefung: "klaerung", freigabe: "monat" };
const TON = { fertig: "gut", rest: "gelb", laeuft: "gut", offen: "gelb", haengt: "rot", wartet: "ruhig", nicht_gelesen: "gelb" };
const wer = (p) => tt(DROLE_LABEL[p] || p);
const wann = (ms) => new Date(ms).toLocaleString("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
const uhr = (ms) => new Date(ms).toLocaleTimeString("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit" });
/** Fait avant une réouverture du mois : fertig, mais à revoir après la clôture (kette.js). */
const pruefen = (k) => !!(k.neuPruefen && k.neuPruefen.length);
const kopfVon = (k) => (k.aktuell ? `${tt(k.aktuell.name)}: ${k.aktuell.grund.map((g) => tt(g)).join(", ")}` : k.fertig ? (pruefen(k) ? `${tt("neu prüfen")}: ${k.neuPruefen.map((n) => tt(n)).join(", ")}` : tt("alles erledigt")) : k.nichtGelesen.length ? `${tt("nicht gelesen")}: ${k.nichtGelesen.map((n) => tt(n)).join(", ")}` : k.laeuft ? tt("bisher in Ordnung") : tt("wartet"));

/** La ligne de la liste. Pas encore lu : elle le dit ; lecture tombée : elle le dit et propose de recommencer. */
export function LohnZeile({ z, onOeffnen }) {
  const k = z.kette;
  if (!k) return z.laedt ? <li className="abn-zeile" data-ton="ruhig" data-karte="lohn"><span className="abn-satz" role="status">{tt("Lohn-Monat")}: {tt("wird geladen …")}</span></li>
    : z.fehler ? <li className="abn-zeile" data-ton="gelb" data-karte="lohn"><span className="abn-satz" role="alert">{tt("Lohn-Monat")}: {tt("nicht gelesen")}</span><ZnKnopf onClick={z.neu}>{tt("Erneut laden")}</ZnKnopf></li> : null;
  const ton = k.aktuell ? TON[k.aktuell.stand] : k.nichtGelesen.length || pruefen(k) ? "gelb" : "gut";
  return <li className="abn-zeile" data-ton={ton} data-karte="lohn"><button type="button" className="abn-auf" data-ablauf="lohn" onClick={onOeffnen}><span>{k.name} · {kopfVon(k)}</span></button><span className="abn-pfeil" aria-hidden="true" /></li>;
}

function Personen({ s }) {
  const [auf, setAuf] = useState(false), [alle, setAlle] = useState(false), l = alle ? s.personen : s.personen.slice(0, 10);
  if (!s.personen.length) return null;
  return <div>
    <button type="button" className="abn-link" aria-expanded={auf} data-geste="lohn-personen" onClick={() => setAuf(!auf)}>{tt(auf ? "Personen ausblenden" : "Wen es betrifft")} ({s.personen.length})</button>
    {auf ? <><ul className="abn-lohn-wer">{l.map((p, i) => <li key={`${p.maId || p.name}:${i}`}><span>{p.name}<small>{tt(p.text)}</small></span>{p.betrag != null ? <b>{euro(p.betrag)}</b> : null}</li>)}</ul>
      {s.personen.length > l.length ? <ZnKnopf data-art="text" onClick={() => setAlle(true)}>{tt("Alle zeigen")} ({s.personen.length})</ZnKnopf> : null}</> : null}
  </div>;
}

/** Ce que le Zwilling a préparé pour cette étape : qui et combien, puis Ja ou Nein. */
function Vorbereitet({ A, schritt, oeffnen }) {
  const l = (A.liste || []).filter((x) => x.schritt === schritt), m = A.meldung && A.meldung.schritt === schritt ? A.meldung : null;
  return <>{l.map((x) => <div key={x.auftrag.id} className="abn-lohn-ja" data-auftrag={x.auftrag.id}>
    <p className="abn-klein">{x.getan ? `${tt("Hat der Zwilling selbst gemacht")}${x.getan === true ? "" : ` · ${wann(x.getan)}`}` : x.angekuendigt ? (x.angekuendigt === true ? tt("Macht der Zwilling gleich selbst") : `${tt("Macht der Zwilling selbst ab")} ${wann(x.angekuendigt)}`) : tt(x.abgelehnt ? "Nicht ausgeführt" : "Der Zwilling hat vorbereitet")}</p><p className="abn-satz"><b>{tt(x.was)}</b></p>{x.worauf ? <p className="abn-satz">{x.worauf}</p> : null}
    {x.getan || x.angekuendigt ? (x.getan && !x.zurueck ? null : <div className="abn-reihe"><ZnKnopf disabled={!!A.laeuft} data-geste={x.getan ? "lohn-zurueck" : "lohn-einspruch"} onClick={() => A.antworten(false, x)}>{tt(A.laeuft === x.auftrag.id ? "Wird gespeichert …" : x.getan ? "Rückgängig" : "Nicht machen")}</ZnKnopf></div>)
    : x.abgelehnt ? <><p className="abn-satz" role="alert">{tt(x.abgelehnt)}</p>{oeffnen ? <ZnKnopf haupt data-geste="lohn-abgelehnt-oeffnen" onClick={oeffnen}>{tt("Im Lohn entscheiden")}</ZnKnopf> : null}</>
    : <div className="abn-reihe"><ZnKnopf haupt disabled={!!A.laeuft} data-geste="lohn-ja" onClick={() => A.antworten(true, x)}>{tt(A.laeuft === x.auftrag.id ? "Wird ausgeführt …" : "Ja, ausführen")}</ZnKnopf><ZnKnopf disabled={!!A.laeuft} data-geste="lohn-nein" onClick={() => A.antworten(false, x)}>{tt("Nein")}</ZnKnopf></div>}
  </div>)}{m ? <p className="abn-satz" data-meldung={m.fehler ? "fehler" : "gut"} role={m.fehler ? "alert" : "status"}>{tt(m.text)}</p> : null}</>;
}

/** Rien ne se prépare parce que personne n'a réglé ces Abläufe : la feuille le dit, et la personne qui en a le droit le règle ici (stufenDarf). */
function Stufen({ monat, profil }) {
  const T = useLohnStufen(monat), n = T.fehlen;
  if (n && !n.length && !T.meldung) return null;
  return <div className="abn-lohn-ja" data-anker="abn.lohn-stufen">
    {n === null ? <p className="abn-satz" role="alert">{tt("Welche Abläufe der Zwilling im Lohn vorbereiten darf: nicht gelesen")}</p> : null}
    {n && n.length ? <><p className="abn-satz"><b>{tt("Hier bereitet der Zwilling noch nichts vor")}</b></p><p className="abn-satz">{tt("Für diese Abläufe ist nichts eingestellt")}: {n.map((x) => tt(x.name)).join(", ")}.</p>
      {stufenDarf(profil) ? <><p className="abn-satz">{tt("Danach bereitet er vor. Ausgeführt wird nur nach Ja.")}</p><ZnKnopf haupt disabled={T.laeuft} data-geste="lohn-stufen" onClick={T.setzen}>{tt(T.laeuft ? "Wird gespeichert …" : "Vorbereiten lassen")}</ZnKnopf></>
        : <p className="abn-satz">{tt(stufenWer())}</p>}</> : null}
    {T.meldung ? <p className="abn-satz" data-meldung={T.meldung.ok ? "gut" : "fehler"} role={T.meldung.ok ? "status" : "alert"}>{tt(T.meldung.text)}</p> : null}
  </div>;
}

/** Le niveau de chaque Ablauf de paie : montrer, préparer, ou faire seul après 24 heures. Seul qui en a le droit le voit et le règle (stufenDarf). */
function Selbst({ monat, profil }) {
  const T = useLohnSelbst(stufenDarf(profil) ? monat : null), [auf, setAuf] = useState(false);
  if (!stufenDarf(profil) || !T.zeilen || !T.zeilen.length) return null;
  const allein = T.zeilen.filter((z) => z.stufe >= 4).length;
  return <div data-anker="abn.lohn-selbst">
    <button type="button" className="abn-link" aria-expanded={auf} data-geste="lohn-selbst" onClick={() => setAuf(!auf)}>{tt("Was der Zwilling im Lohn darf")}{allein ? ` (${allein} ${tt("macht er selbst")})` : ""}</button>
    {auf ? <div className="abn-lohn-ja"><p className="abn-klein">{tt("Nach meinem Ja: Er bereitet vor und wartet. Selbst: Er kündigt es hier 24 Stunden vorher an und macht es, wenn niemand Nein sagt. Danach geht es mit einem Druck zurück. Nach Lexoffice schickt er nie etwas.")}</p>
      <ul className="abn-lohn-selbst">{T.zeilen.map((z) => <li key={z.ablauf}><b>{tt(z.name)}</b><div className="abn-reihe" role="group" aria-label={tt(z.name)}>{LOHN_WAHL.map((w) => <button key={w.stufe} type="button" className="zn-knopf" data-stufe={w.stufe} aria-pressed={w.stufe === wahlVon(z.stufe)} data-art={w.stufe === wahlVon(z.stufe) ? "haupt" : undefined} disabled={!!T.laeuft} onClick={() => T.setzen(z, w.stufe)}>{tt(w.wort)}</button>)}</div></li>)}</ul>
      {T.meldung ? <p className="abn-satz" data-meldung={T.meldung.ok ? "gut" : "fehler"} role={T.meldung.ok ? "status" : "alert"}>{tt(T.meldung.text)}</p> : null}</div> : null}
  </div>;
}

/** En haut de « Mein Zwilling » (profil Lohn) : où en est le mois, en deux lignes ; la place est tenue pendant la lecture. */
export function LohnKarte({ z, onOeffnen }) {
  const k = z.kette, a = k && k.aktuell, nr = a ? k.schritte.indexOf(a) + 1 : 0;
  if (!k && !z.laedt && !z.fehler) return null;
  const was = k ? kopfVon(k) : tt(z.fehler ? "nicht gelesen" : "wird geladen …");
  return <div className="zn-abschnitt zn-tafel" data-anker="zn.lohn">
    <header className="zn-tafel-kopf"><h2 className="zn-titel">{k ? k.name : tt("Lohn-Monat")}</h2>{k ? <p className="zn-tafel-zahl"><span><b>{k.schritte.filter((s) => s.stand === "fertig").length}</b> {tt("von")} {k.schritte.length} {tt("Schritten fertig")}</span></p> : null}</header>
    <div className="zn-rolle"><ul className="zn-liste"><li className="zn-zeile" data-ton={!k ? undefined : a ? (a.stand === "haengt" ? "rot" : "gelb") : k.nichtGelesen.length || pruefen(k) ? "gelb" : undefined}>
      <i className="zn-symbol" aria-hidden="true"><LinienIcon name="liste" size={18} /></i>
      <button type="button" className="zn-zeile-text" disabled={!k} title={k ? "" : tt(z.fehler ? "Der Lohn-Monat ist nicht gelesen." : "Der Lohn-Monat wird geladen.")} onClick={onOeffnen}><strong role={k ? undefined : z.fehler ? "alert" : "status"}>{was}</strong>{k ? <small><span>{[a ? `${tt("Schritt")} ${nr}` : "", k.geschlossen ? tt("Der Monat ist abgeschlossen") : `${tt("Gehalt am")} ${k.bis.split("-").reverse().join(".")}`].filter(Boolean).join(" · ")}</span></small> : null}</button>
      {k ? <LohnLoesen k={k} s={a} stadt neben={<ZnKnopf data-geste="lohnkette-oeffnen" onClick={onOeffnen}>{tt("Öffnen")}</ZnKnopf>} /> : z.fehler ? <ZnKnopf onClick={z.neu}>{tt("Erneut laden")}</ZnKnopf> : null}
    </li></ul></div>
  </div>;
}

/** Le détail seul, hors de l'écran « Abläufe » : son cadre et son style. */
const zumFall = (z) => { if (z.view === "lohnauto") { if (z.tab) lohnSegmentMerken(z.tab); if (z.monat) lohnMonatWuenschen(z.monat); } schirmOeffnen(z.view); if (z.anker) zeigen([], { stelle: z.anker }); };
export const LohnBlatt = (p) => <div className="abn-rahmen"><Zn className="zn abn" aria-label={tt("Lohn-Monat")} data-anker="zn.lohn-blatt"><LohnDetail {...p} entscheidungen={<LohnTeil profil={p.profil} onZiel={zumFall} />} zurueck="Zurück" oeffneSchirm={schirmOeffnen} darfSehen={(v) => (ansichtenVon(p.profil) || []).includes(v)} /></Zn></div>;

/** Was der Zwilling hier vorbereitet hat, wartet noch auf ein Ja : dann ist der Schritt nicht « Fertig ». */
// eslint-disable-next-line react-refresh/only-export-components
export const jaFehlt = (s, liste) => (s.stand === "fertig" && (liste || []).some((x) => x.schritt === s.id && !x.abgelehnt && !x.getan && !x.angekuendigt) ? { ...s, stand: "rest", wort: "Ja fehlt" } : s);

/** @param oeffneSchirm(vue) la porte de navigation de l'app ; `darfSehen(vue)` : l'écran est-il dans le menu de cette personne ? */
export function LohnDetail({ profil = null, z, zurueck, onZurueck, oeffneSchirm, darfSehen, entscheidungen = null }) {
  const k = z.kette, A = useLohnAuftraege(k && k.monat, { am: z.am, neu: z.neu });
  const [offen, setOffen] = useState({});
  if (!k) return null;
  const nochOffen = offen[k.monat] || 0;
  // la paie n'attend pas l'Abrechnung des heures, mais « Fertig » serait faux à côté de Schichten encore à régler
  const schritte = k.schritte.map((s) => (s.id === "stunden" && s.stand === "fertig" && nochOffen ? { ...s, stand: "rest", wort: "Abrechnung offen", grund: [`${nochOffen} ${nochOffen === 1 ? "Schicht ist" : "Schichten sind"} noch nicht abgerechnet. Der Lohn wartet nicht darauf.`] } : s)).map((s) => jaFehlt(s, A.liste));
  const hin = (g) => { if (g.lohnSeg) { lohnSegmentMerken(g.lohnSeg); lohnMonatWuenschen(k.monat); } oeffneSchirm(g.view); if (g.anker) zeigen([], { stelle: g.anker }); };
  const erster = k.aktuell && k.aktuell.id;
  return <>
    <ZnKnopf data-art="text" data-geste="abn-zurueck" onClick={onZurueck}>‹ {tt(zurueck)}</ZnKnopf>
    <div><h2>{k.name}</h2><p className="abn-klein">{k.geschlossen ? tt("Der Monat ist abgeschlossen") : `${tt("Gehalt am")} ${k.bis.split("-").reverse().join(".")}`} · {tt("Stand von")} {uhr(z.am)} {tt("Uhr")}{z.laedt ? `, ${tt("wird aktualisiert …")}` : z.fehler ? `, ${tt("nicht aktualisiert")}` : ""}</p>
      {(z.fehler || k.nichtGelesen.length) && z.neu ? <p className="abn-satz" role="status">{k.nichtGelesen.length ? tt("Ein Teil ist nicht gelesen. Es wird gleich noch einmal versucht.") : tt("Der Server antwortet gerade nicht. Es wird gleich noch einmal versucht.")} <ZnKnopf data-art="text" data-geste="lohn-neu-laden" disabled={z.laedt} onClick={z.neu}>{tt("Erneut laden")}</ZnKnopf></p> : null}</div>
    <span className="abn-weg" role="img" aria-label={`${schritte.filter((s) => s.stand === "fertig").length} ${tt("von")} ${schritte.length} ${tt("Schritten fertig")}`}>{schritte.map((s) => <i key={s.id} data-s={s.stand === "fertig" ? "fertig" : s.stand === "offen" || s.stand === "haengt" ? "jetzt" : "offen"} />)}</span>
    {A.liste === null ? <p className="zn-hinweis" role="alert">{tt("Vorbereitete Aufträge des Zwillings: nicht gelesen")}</p> : null}
    <Stufen monat={k.monat} profil={profil} /><Selbst monat={k.monat} profil={profil} />
    <>{z.D ? <LohnStunden profil={profil} lesen={z.D.stunden || null} am={z.am} neu={z.neu} onOffen={setOffen} einzelnOeffnen={darfSehen("lohnmonat") ? (m, ids) => { lohnZeitWuenschen(m, Date.now(), ids); oeffneSchirm("lohnmonat"); } : darfSehen("durchfuehrung") ? () => oeffneSchirm("durchfuehrung") : null} /> : null}{z.D && z.D.ungesehen ? <StundenGesehen profil={profil} lesen={z.D.ungesehen} am={z.am} neu={z.neu} /> : null}</>
    {entscheidungen}
    <ol className="abn-schritte abn-kasten" data-anker="abn.lohn">
      {schritte.map((s, i) => <li key={s.id} className="abn-schritt" data-schritt={s.id} data-s={s.stand === "fertig" ? "fertig" : s.id === erster ? "jetzt" : "offen"}>
        <span className="abn-nr" aria-hidden="true">{s.stand === "fertig" ? "✓" : i + 1}</span>
        <div className="abn-lohn-schritt">
          <div className="abn-oben"><b>{tt(s.name)}</b><ZnStand ton={s.neuPruefen && s.stand === "fertig" ? "gelb" : TON[s.stand]}>{tt(s.wort)}</ZnStand></div>
          {s.grund.map((g) => <p key={g} className="abn-satz">{tt(g)}</p>)}
          {s.blockiert.length ? <p className="abn-satz">{k.laeuft ? tt(s.blockiert[0]) : <><b>{tt("Wartet auf")}:</b> {s.blockiert.map((b) => tt(b)).join(", ")}</>}</p> : null}
          {s.stand === "offen" || s.stand === "haengt" ? <p className="abn-klein">{tt("Dran")}: {s.beiMir ? tt("du") : wer(s.dran)}</p> : null}
          <Personen s={s} />
          <Vorbereitet A={A} schritt={s.id} oeffnen={darfSehen("lohnauto") ? () => hin(s.geste && s.geste.view === "lohnauto" ? s.geste : { view: "lohnauto", lohnSeg: ORT[s.id] || "monat" }) : null} />
          {s.id === "auszahlung" ? (s.stand === "nicht_gelesen" ? null : <LohnAuszahlung s={s} monat={k.monat} profil={profil} neu={z.neu} />) : <LohnLoesen k={k} s={s} neben={s.geste && darfSehen(s.geste.view) ? <ZnKnopf haupt={s.id === erster && !lohnLoesen(k, s)} data-geste={`lohn-${s.id}`} data-schirm={s.geste.view} onClick={() => hin(s.geste)}>{tt(s.geste.text)}</ZnKnopf> : null} />}
        </div>
      </li>)}
    </ol>
  </>;
}
