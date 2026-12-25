// ============================================================
//  ZWILLING NACH PLANSPIEL 1223 · Z4-ABLAEUFE — l'écran « Abläufe » : ce qui court, où, chez qui, depuis quand, ce qui bloque.
//  ① la liste (ce qui est bloqué d'abord) ; ② le détail d'un Ablauf, étape par étape ; ③ le catalogue entier, par domaine et par mots.
//  Tout ce que montrait l'onglet d'hier (propositions, modèles, réglages) reste un clic plus loin : `weiteres`, monté seulement s'il est ouvert.
//  Ordre du Chef (23.12., 19:40) : une ligne par Ablauf, jamais une carte ; warum, bis wann, was sonst passiert : dans le détail, que la ligne ouvre.
//  Ce qui informe (la situation, l'heure de la lecture, ce qui n'est pas lu, ce qui est fini) est dans UN bloc fermé, tout en bas.
//  Écrire : seulement « weitergeben » et « abbrechen », les gestes d'aujourd'hui (ablaufGesten), sur un clic, avec les droits d'aujourd'hui.
// ============================================================
import WilyZeile from "../wily/WilyZeile.jsx";   // JUMEAU-2 (24.12.2026) : Wily dans la page des Abläufe
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { faul } from "../../../components/FaulerBildschirm.jsx";
import { tt } from "../../../i18n.js";
import { berlinTag } from "../../../lib/dates.js";
import { Zn, ZnAbschnitt, ZnKnopf, ZnStand } from "../kern/Karten.jsx";
import { ablaeufeSicht, buendeln, lageSatz, laufendJe, GRUPPEN, gruppeVon, katalogSicht, katalogSuchen, katalogEiner, meinSchritt, vorbereiten } from "./sicht.js";
import { schirmOeffnen } from "../../planspiel1215/host/plan1222/ablaeufe/gesten.js";
import { zuerst as ZUERST, danach as DANACH, hoeren as HOEREN } from "./laden.js";
import { gemerkt, merken } from "./gemerkt.js";
import "./ablaeufe.css";

import { darfLohnKette } from "../../../lib/lohnRecht1223.js";
import { lohnKetteAn } from "./lohnSchalter.js";
import { useLohnMonat } from "./lohnSicht.js";
import { lohnBlattWunsch, lohnBlattWunschWeg } from "./lohnBlattWunsch.js";
import { ansichtenVon } from "../../../lib/roles.js"; import { schalterAn } from "../../../lib/schalterKarte.js";

const LohnZeile = faul(() => import("./LohnMonat.jsx").then((m) => ({ default: m.LohnZeile }))), LohnDetail = faul(() => import("./LohnMonat.jsx").then((m) => ({ default: m.LohnDetail })));
const KetteJa = faul(() => import("./KetteJa.jsx")), PilotFrage = faul(() => import("./PilotFrage.jsx"));   // JUMEAU-3 24.12 : zwilling:pilot_ja_1224
const SEITE = 20, VORN = 5;
const uhrzeit = (ms) => new Date(ms).toLocaleTimeString("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit" });
/** Le début de l'écran sous l'en-tête. Seulement la surface qui défile vraiment : scrollIntoView décalerait aussi la coque de l'app (bande blanche en haut). */
function zumAnfang(el) {
  if (!el || typeof getComputedStyle !== "function") return;
  let r = el.parentElement;
  while (r && r !== document.body && !(/auto|scroll/.test(getComputedStyle(r).overflowY) && r.scrollHeight > r.clientHeight)) r = r.parentElement;
  const f = r && r !== document.body ? r : document.scrollingElement; if (!f) return;
  const oben = el.getBoundingClientRect().top - (f === document.scrollingElement ? 0 : f.getBoundingClientRect().top), luft = 80;
  if (oben < luft) f.scrollTop = Math.max(0, f.scrollTop + oben - luft);
}
/** Un Ablauf arrêté à l'instant : il n'est plus dans la liste, sa feuille reste ouverte avec son résultat ; il ne « hängt » plus et n'attend plus de Ja. */
const beendet = (e) => ({ ...e, zustand: "orange", zustandText: "Abgebrochen", haengt: [], endet: null, antworten: null, ohneJa: false, wartetJa: false, geste: null, schritte: e.schritte.map((s) => (s.stand === "jetzt" ? { ...s, stand: "storniert" } : s)) });
const TON = { rot: "rot", orange: "gelb", gruen: "gut" };
const Knopf = ({ art = null, children, ...r }) => <ZnKnopf data-art={art === "prim" ? "haupt" : art || undefined} {...r}>{children}</ZnKnopf>;
const Kopf = ({ e }) => <div className="abn-oben"><ZnStand ton={TON[e.zustand]}>{tt(e.zustandText)}</ZnStand><span>{tt("Schritt")} {e.schritt} {tt("von")} {e.von}</span></div>;
/** Plein : fait. À moitié : on y travaille. Contour seul : donné à personne encore. Pâle : plus tard. */
const Weg = ({ e }) => <span className="abn-weg" role="img" aria-label={`${e.fertig} ${tt("von")} ${e.von} ${tt("Schritten fertig")}`}>{e.schritte.map((s) => <i key={s.nr} data-s={s.stand === "jetzt" && (e.wartet || e.wartetJa) ? "wartet" : s.stand} />)}</span>;

/** INFO-STANDARD : warum, bis wann, was sonst passiert ; `woher` seulement au détail (petit). Rien de lu : dit, jamais vide. */
const Fragen = ({ liste }) => <dl className="abn-fragen" data-anker="abn.fragen">{liste.filter((x) => x[1]).map(([k, t]) => <div key={k}><dt>{tt(k)}</dt><dd>{tt(t)}</dd></div>)}</dl>;

/** Le bouton de la ligne en un mot ; la phrase entière reste son nom lu à voix haute, et le bouton du détail. */
const KURZ = { weitergeben: "Weitergeben", vertretung: "Vertretung", detail: "Ansehen" };
const kurzVon = (g) => KURZ[g.art] || (g.art === "ja" ? g.text.replace("Schritt wiederholen", "Wiederholen") : / klären$/.test(g.text) ? "Klären" : / ansehen$/.test(g.text) ? "Ansehen" : "Öffnen");
/** Une ligne : où (d'abord : un long nom ne le coupe pas) et quoi, un bouton court. Le trait à gauche dit l'état ; toucher la ligne ouvre le détail. */
function Zeile({ e, erste, laeuft, alt, onOeffnen, onGeste }) {
  return (
    <li className="abn-zeile" data-ton={TON[e.zustand]} data-karte={e.id}>
      <button type="button" className="abn-auf" data-ablauf={e.id} data-zustand={e.zustand} onClick={() => onOeffnen(e.id)}><span>{e.zustand === "gruen" ? null : <span className="abn-hoer">{tt(e.zustandText)}: </span>}{e.tag ? <><span className="abn-tag">{e.tag}</span> · </> : null}{e.anlass ? `${e.anlass} · ` : ""}{e.name}</span></button>
      {e.geste ? <GesteKnopf kurz e={e} haupt={erste} laeuft={laeuft || (alt && ["weitergeben", "ja"].includes(e.geste.art))} onGeste={onGeste} /> : <span className="abn-pfeil" aria-hidden="true" />}
    </li>
  );
}
/** Une cause, plusieurs Abläufe : une ligne, qui s'ouvre sur ses lignes et sur ce qui attend derrière. Le nombre est celui de la liste ouverte. */
export function Buendel({ b, offen = false, ...r }) {
  const [auf, setAuf] = useState(offen), alt = b.liste.reduce((a, e) => (e.seit && e.seit.tag && (!a || e.seit.tag < a.seit.tag) ? e : a), null);
  const warten = b.liste.reduce((n, e) => n + (e.dahinter || 0), 0), eins = b.liste[0], alle = eins.geste && eins.geste.art === "vertretung" ? eins : null;   // une seule Vertretung règle toute la ligne
  return (
    <li className="abn-buendel" data-ursache={b.key}>
      <div className="abn-zeile" data-ton={TON[eins.zustand]}>
        <button type="button" className="abn-auf" aria-expanded={auf} data-geste="abn-buendel" onClick={() => setAuf(!auf)}><span>{b.liste.length} {tt("Abläufe")}: {b.text}</span>{alle ? null : <span className="abn-tun">{tt(auf ? "Einklappen" : "Zeigen")}</span>}</button>
        {alle ? <GesteKnopf kurz e={alle} laeuft={r.laeuft} onGeste={r.onGeste} /> : null}
      </div>
      {auf ? <div className="abn-innen">
        {alt || warten ? <p className="abn-satz">{alt ? `${tt("Der älteste")}: „${alt.name}“, ${tt("seit")} ${alt.seit.text}. ` : ""}{warten ? <><b>{tt("Sonst")}:</b> {warten} {tt(warten === 1 ? "weiterer Schritt wartet dahinter." : "weitere Schritte warten dahinter.")}</> : null}</p> : null}
        <ul className="abn-liste">{b.liste.map((e) => <Zeile key={e.id} e={e} {...r} />)}</ul></div> : null}
    </li>
  );
}
/** « Weitergeben » donne une tâche à quelqu'un : le premier clic dit ce qui va se passer, le Ja l'écrit, « Später » ferme. Les autres gestes ouvrent seulement. */
function GesteKnopf({ e, haupt, laeuft, onGeste, kurz = false }) {
  const [frage, setFrage] = useState(false), gibt = e.geste.art === "weitergeben";
  if (gibt && frage) return <div className="abn-satz" role="group" aria-label={tt("Weitergeben")} data-anker="abn.weitergeben">
    <p>{e.wer} {tt("bekommt jetzt die Aufgabe")} „{e.jetzt}“.</p>
    <div className="abn-reihe"><Knopf art="prim" data-geste="abn-weitergeben-ja" disabled={laeuft} onClick={() => { setFrage(false); onGeste(e); }}>{tt("Ja, weitergeben")}</Knopf><Knopf onClick={() => setFrage(false)}>{tt("Später")}</Knopf></div></div>;
  const ganz = `${tt(e.geste.text)}${e.geste.ort && !e.geste.text.startsWith(e.geste.ort) ? `, ${tt("unter")} „${tt(e.geste.ort)}“` : ""}`;
  if (kurz) return <Knopf art={haupt ? "prim" : null} aria-label={`${ganz}: ${e.name}`} title={ganz} data-geste={`abn-${e.geste.art}`} data-schirm={e.geste.schirm} disabled={laeuft} onClick={() => (gibt ? setFrage(true) : onGeste(e))}>{tt(kurzVon(e.geste))}</Knopf>;
  const wo = e.geste.ort && !e.geste.text.startsWith(e.geste.ort) ? <small>{tt("unter")} „{tt(e.geste.ort)}“</small> : null;   // am Schreibtisch neben dem Knopf (CSS-BUERO, 24.12.), am Telefon darin
  return <div className="abn-tat"><Knopf art={haupt ? "prim" : null} data-geste={`abn-${e.geste.art}`} data-schirm={e.geste.schirm} disabled={laeuft} onClick={() => (gibt ? setFrage(true) : onGeste(e))}>
    <span>{tt(e.geste.text)}{wo}</span></Knopf>{wo ? <span className="abn-klein" aria-hidden="true">{wo}</span> : null}</div>;
}

function Schritte({ schritte, wartet = false, ohneJa = false }) {
  return (
    <ol className="abn-schritte">
      {schritte.map((s) => (
        <li key={s.nr} className="abn-schritt" data-s={s.stand}>
          <span className="abn-nr" aria-hidden="true">{s.stand === "fertig" ? "✓" : s.nr}</span>
          <div><b>{s.titel}</b><p className="abn-klein">{[s.stand === "jetzt" ? tt(ohneJa ? "wartet auf das Ja" : wartet ? "noch nicht weitergegeben" : "jetzt in Arbeit") : s.stand === "storniert" ? tt("storniert") : null, s.wer, s.fertigAm ? `${tt("fertig am")} ${s.fertigAm}` : s.frist ? `${tt("Frist")} ${s.frist}` : null].filter(Boolean).join(" · ")}</p></div>
        </li>))}
    </ol>
  );
}

function Detail({ e, ja, mein, pilot = null, zurueck, onErledigt, laeuft, darf, onZurueck, onGeste, onAbbrechen, onKatalog }) {
  const [frage, setFrage] = useState(false), [grund, setGrund] = useState("");
  return (
    <>
      <Knopf art="text" data-geste="abn-zurueck" onClick={onZurueck}>‹ {tt(zurueck)}</Knopf>
      <div><h2>{e.name}</h2><p className="abn-klein">{e.anlass || tt("Baustelle oder Person nicht eingetragen")}</p></div>
      <div className="abn-zwei">
        <section className="abn-kasten" data-anker="abn.jetzt">
          <Kopf e={e} /><Weg e={e} />
          <h3>{tt("Jetzt")}: {e.jetzt}</h3>
          <p className="abn-satz"><b>{tt("Bei")}:</b> {e.wer}{e.niemand ? `, ${tt("heute niemand da")}` : ""}</p>
          <p className="abn-satz"><b>{tt("Seit")}:</b> {e.seit ? e.seit.text : tt("nicht eingetragen")}</p>
          {e.antworten ? null : e.frist ? <p className="abn-satz"><b>{tt("Frist")}:</b> {e.frist}</p> : null}
          {e.antworten ? <Fragen liste={[["Warum", e.haengt.filter((h) => !h.startsWith(e.antworten.bis)).join(" ") || e.antworten.warum], ["Bis", e.antworten.bis], ["Sonst", e.antworten.sonst], ["Woher", e.antworten.woher]]} /> : e.haengt.length ? <div className="abn-satz"><b>{tt("Es hängt")}:</b> {e.haengt.join(" ")}</div> : e.ohneJa ? <p className="abn-satz"><b>{tt("Es fehlt")}:</b> {tt("das Ja für diesen Schritt.")}</p> : null}
          {e.endet ? <p className="abn-satz"><b>{tt("Fertig, wenn")}:</b> {e.endet}</p> : null}
          {ja ? null : e.geste && e.geste.art !== "detail" && (darf || ["schirm", "ja"].includes(e.geste.art)) ? <GesteKnopf e={e} haupt={!mein} laeuft={laeuft} onGeste={onGeste} /> : null}
          {mein && mein.weiter ? <Knopf art="prim" data-geste="abn-erledigt-weiter" disabled={laeuft} onClick={() => onErledigt(mein, true)}>{tt(mein.weiter)}</Knopf> : null}
          {mein ? <Knopf art={mein.weiter ? null : "prim"} data-geste="abn-erledigt" disabled={laeuft} onClick={() => onErledigt(mein, false)}>{tt("Erledigt melden")}</Knopf> : null}
          {ja || mein ? null : pilot}
          {ja}
        </section>
        <section className="abn-kasten" data-anker="abn.schritte"><h3>{tt("Alle Schritte")}</h3><Schritte schritte={e.schritte} wartet={e.wartet} ohneJa={e.wartetJa} /></section>
      </div>
      {e.danach.length ? <section className="abn-kasten"><h3>{tt("Danach startet")}</h3><div className="abn-reihe">{e.danach.map((a) => <Knopf key={a.id} onClick={() => onKatalog(a.id)}>{a.name}</Knopf>)}</div></section> : null}
      {!ja && (e.kette ? darf && e.hand && e.hand.nein : darf) ? (frage
        ? <section className="abn-kasten"><label className="abn-satz" htmlFor="abn-grund"><b>{tt("Warum abbrechen?")}</b></label><textarea id="abn-grund" className="abn-feld" rows={2} value={grund} onChange={(x) => setGrund(x.target.value)} />
          <div className="abn-reihe"><Knopf data-geste="abn-abbrechen-ja" disabled={laeuft || !grund.trim()} onClick={() => onAbbrechen(e, grund.trim())}>{tt("Ablauf abbrechen")}</Knopf><Knopf onClick={() => setFrage(false)}>{tt("Weiterlaufen lassen")}</Knopf></div></section>
        : <Knopf art="text" data-geste="abn-abbrechen" onClick={() => setFrage(true)}>{tt("Ablauf abbrechen")}</Knopf>) : null}
    </>
  );
}

const jetztText = (z) => (z ? `${tt("läuft gerade")} ${z.zahl}-mal${z.haengt ? `, ${z.haengt} ${tt(z.haengt === 1 ? "hängt" : "hängen")}` : ""}` : null);
function Katalog({ einer, setEiner, je = null, onOeffnen = null }) {
  const [wort, setWort] = useState(""), [bereich, setBereich] = useState(null), [mehr, setMehr] = useState(SEITE);
  const bereiche = useMemo(() => katalogSicht(), []), treffer = useMemo(() => katalogSuchen(wort), [wort]);
  const a = einer ? katalogEiner(einer) : null;
  if (a) return (
    <>
      <Knopf art="text" onClick={() => setEiner(null)}>‹ {tt("Zum Katalog")}</Knopf>
      <div><h2>{a.name}</h2><p className="abn-klein">{[a.bereichName, `${a.schritte.length} ${tt(a.schritte.length === 1 ? "Schritt" : "Schritte")}`].join(" · ")}</p></div>
      <section className="abn-kasten" data-anker="abn.gerade"><h3>{tt("Gerade")}</h3>{!je ? <p className="abn-satz">{tt("Laufende Abläufe: nicht gelesen.")}</p> : !je.get(a.id) ? <p className="abn-satz">{tt("Dieser Ablauf läuft gerade nicht.")}</p>
        : je.get(a.id).liste.map((e) => <Knopf key={e.id} data-geste="abn-katalog-laufend" onClick={() => onOeffnen && onOeffnen(e.id)}><span>{e.anlass || e.name}<small>{tt(e.zustandText)}, {tt("Schritt")} {e.schritt} {tt("von")} {e.von}, {tt("bei")} {e.wer}</small></span></Knopf>)}</section>
      <section className="abn-kasten"><Schritte schritte={a.schritte.map((s) => ({ nr: s.nr, titel: s.titel, wer: s.funktionName, stand: "offen" }))} /></section>
      {a.folgt.map(katalogEiner).filter((x) => x && !x.lohn).length ? <section className="abn-kasten"><h3>{tt("Danach startet")}</h3><div className="abn-reihe">{a.folgt.map(katalogEiner).filter((x) => x && !x.lohn).map((x) => <Knopf key={x.id} onClick={() => setEiner(x.id)}>{x.name}</Knopf>)}</div></section> : null}
    </>);
  const b = bereich && bereiche.find((x) => x.id === bereich), roh = treffer || (b ? b.ablaeufe : null);
  // ce qui hängt d'abord, puis ce qui court, puis l'ordre du catalogue
  const rang = (x) => { const z = je && je.get(x.id); return z ? (z.haengt ? 0 : 1) : 2; }, liste = roh && roh.map((x, i) => [x, i]).sort(([x, i], [y, k]) => rang(x) - rang(y) || i - k).map(([x]) => x);
  const summe = (l) => { const z = { zahl: 0, haengt: 0 }; for (const x of l) { const y = je && je.get(x.id); if (y) { z.zahl += y.zahl; z.haengt += y.haengt; } } return z.zahl ? `${z.zahl} ${tt(z.zahl === 1 ? "läuft gerade" : "laufen gerade")}${z.haengt ? `, ${z.haengt} ${tt(z.haengt === 1 ? "hängt" : "hängen")}` : ""}` : null; };
  return (
    <>
      <input className="abn-feld" type="search" value={wort} placeholder={tt("Suchen, zum Beispiel TÜV")} aria-label={tt("Ablauf suchen")} onChange={(e) => { setWort(e.target.value); setMehr(SEITE); }} />
      {b && !treffer ? <Knopf art="text" onClick={() => setBereich(null)}>‹ {tt("Alle Bereiche")}</Knopf> : null}
      {liste ? <>
        <h2>{treffer ? `${liste.length} ${tt("gefunden")}` : `${b.name} (${liste.length})`}</h2>
        {b && b.id === "lohn" && !treffer ? <p className="abn-kasten">{tt("Lohn entscheidest immer du. Die Schritte stehen nur im Lohn.")}</p>
          : <ul className="zn-liste">{liste.slice(0, mehr).map((x) => <li key={x.id}><button type="button" className="abn-kasten" data-katalog={x.id} onClick={() => setEiner(x.id)}><span className="abn-name">{x.name}</span><span className="abn-klein">{[`${x.schritte.length} ${tt(x.schritte.length === 1 ? "Schritt" : "Schritte")}`, x.schritte.length ? `${tt("beginnt bei")} ${x.schritte[0].funktionName}` : null, treffer ? x.bereichName : null, jetztText(je && je.get(x.id))].filter(Boolean).join(" · ")}</span></button></li>)}</ul>}
        {liste.length > mehr && !(b && b.id === "lohn" && !treffer) ? <Knopf onClick={() => setMehr(mehr + SEITE)}>{tt("Weitere zeigen")} ({liste.length - mehr})</Knopf> : null}
      </> : <ul className="zn-liste">{bereiche.map((x) => <li key={x.id}><button type="button" className="abn-kasten" data-bereich={x.id} onClick={() => { setBereich(x.id); setMehr(SEITE); }}><span className="abn-name">{x.name}</span><span className="abn-klein">{[`${x.ablaeufe.length} ${tt("Abläufe")}`, summe(x.ablaeufe)].filter(Boolean).join(" · ")}</span></button></li>)}</ul>}
    </>
  );
}

/**
 * @param profil     le profil courant (« Bei dir ») ; `ich` { name, drole } pour les gestes ; `darf` : la Leitung (weitergeben, abbrechen)
 * @param weiteres   () => l'écran d'hier (propositions, modèles, réglages), rendu seulement une fois ouvert
 * @param onVertretung () => l'onglet « Vertretung » ; `oeffneSchirm(vue)` : la porte de navigation de l'app
 * @param nachGeste  (r) => appelé après un geste réussi : l'écran porteur relit sa propre liste (Mein digitaler Zwilling)
 * @param neuer      () => le formulaire « Neuer Ablauf » d'aujourd'hui, à un clic
 * @param hand       handRecht(profil) : le oui d'une chaîne peut se donner ici ; `handPorten` : bancs
 * @param einzeln    un seul Ablauf : son détail, sans liste (autres écrans du Zwilling : AblaufEinzelnHost) ; `onSchliessen` : le retour
 * @param quellen    bancs : les lectures déjà faites (aucune lecture)
 */
export default function Ablaeufe({ heute: heuteVorgabe = null, profil = null, ich = {}, darf = false, weiteres = null, quellen = null, lesen = ZUERST, nachlesen = DANACH, hoeren = HOEREN, gesten = null, onVertretung = null, oeffneSchirm = schirmOeffnen, neuer = null, nachGeste = null, hand = null, handPorten = null, einzeln = null, onSchliessen = null }) {
  const [q, setQ] = useState(quellen), [ansicht, setAnsicht] = useState("laufend"), [filter, setFilter] = useState("alle"), [offen, setOffen] = useState(() => einzeln || (lohnBlattWunsch() ? "lohn" : einzeln)), [einer, setEiner] = useState(null);
  const [alle, setAlle] = useState(false), [meldung, setMeldung] = useState(null), [laeuft, setLaeuft] = useState(false), sperre = useRef(false), wurzel = useRef(null);
  const [uhr] = useState(() => berlinTag(new Date())), heute = heuteVorgabe || uhr;
  const [frueher] = useState(() => (quellen ? null : gemerkt({ ich, profil, heute })));
  // une relecture tombée garde ce qui est à l'écran et le dit ; elle ne vide jamais la liste
  const holen = useCallback(async () => { const r = await lesen(); setQ((alt) => ({ ...(alt || {}), ...r, dossiers: r.dossiers || (alt && alt.dossiers) || null, alt: !r.dossiers && !!(alt && alt.dossiers) })); return r; }, [lesen]);
  useEffect(() => {
    if (quellen) return undefined;
    let lebt = true; const ruhe = vorbereiten(heute);
    Promise.resolve().then(holen).then((r) => (lebt ? nachlesen(r) : null)).then((r) => { if (lebt && r) setQ((alt) => ({ ...(alt || {}), ...r })); }, () => {});
    const weg = hoeren(() => { if (lebt) holen(); });
    return () => { lebt = false; ruhe(); weg(); };
  }, [quellen, holen, nachlesen, hoeren, heute]);
  const frisch = useMemo(() => (q ? ablaeufeSicht(q, { heute, profil, darf, hand }) : null), [q, heute, profil, darf, hand]);
  // rien de lu encore, ou lecture tombée : le dernier résultat gardé, avec son heure ; lire et ouvrir, jamais écrire dessus
  const alt = !!frueher && !(frisch && frisch.gelesen), s = alt ? frueher.sicht : frisch;
  useEffect(() => { if (quellen || !frisch || !frisch.gelesen || (q && q.alt)) return undefined; const t = setTimeout(() => merken({ sicht: frisch, ich, profil, heute }), 300); return () => clearTimeout(t); }, [quellen, frisch, q, ich, profil, heute]);
  // après un oui, la chaîne avance ou se termine : les étapes suivent, la carte du oui reste avec son résultat et son « Rückgängig » jusqu'à ce qu'on la ferme
  const [ja, setJa] = useState(null), e = (offen && s ? s.eintraege.find((x) => x.id === offen) || null : null) || (ja && ja.nein ? beendet(ja) : ja);
  // le mois de paie (zwilling:lohn_kette_1223) : une ligne à part, pour qui a l'écran Lohn dans son menu ; il passe après la liste
  const lohnAn = !einzeln && !quellen && lohnKetteAn() && darfLohnKette(profil), lohn = useLohnMonat(profil, { an: lohnAn, bereit: !!(s && s.gelesen) }), lohnAuf = lohnAn && offen === "lohn" && !!lohn.kette;
  useEffect(() => { lohnBlattWunschWeg(); }, []);
  const nachOben = () => zumAnfang(wurzel.current);
  const oeffnen = (id) => { setJa(null); setOffen(id); setMeldung(null); nachOben(); };
  // JUMEAU-2 24.12 : un profil qui ne fait que proposer (Qualitätsmanagement) ne peut pas poser la tâche du pas suivant : la porte le refuse.
  //  On ne lui montre donc que « Erledigt melden » ; la règle reste celle de la Koordination (darfAufgabeZuweisen), aucun droit ne change.
  const [darfZuweisen, setDarfZuweisen] = useState(null);
  useEffect(() => { let lebt = true; import("../../koordination/logic.js").then((m) => { if (lebt) setDarfZuweisen(() => m.darfAufgabeZuweisen); }, () => {}); return () => { lebt = false; }; }, []);
  const ohneWeiter = (m) => (m && m.weiter && !(darfZuweisen && darfZuweisen(ich && ich.drole)) ? { ...m, weiter: null } : m);
  const tun = async (fn, ok) => {
    if (sperre.current) return;
    sperre.current = true; setLaeuft(true); setMeldung(null);
    let r;
    try { r = await fn(gesten || (await import("../../tagesbericht/ablaufRepository.js")).ablaufGesten); } catch { r = { fehler: "x" }; }
    const f = !r || r.refus || r.fehler;
    setMeldung(f ? { fehler: true, text: (r && r.refus && r.refus.text) || (r && typeof r.fehler === "string" && r.fehler.length > 3 ? r.fehler : "") || tt("Nicht gespeichert – bitte erneut versuchen.") } : { text: tt(typeof ok === "function" ? ok(r) : ok) });
    try { await holen(); } finally { sperre.current = false; setLaeuft(false); }
    if (!f && typeof nachGeste === "function") { try { nachGeste(r); } catch { /* la relecture de l'écran porteur ne casse pas le geste */ } }   // JUMEAU-2 24.12 : le pas fait quitte aussi la liste de l'écran qui porte cette feuille
  };
  const geste = (x) => { const a = x.geste.art;
    if (a === "weitergeben") return alt ? undefined : tun((g) => g.leitungWeitergeben({ ketteId: x.id, nr: x.nr, ich }), "Weitergegeben.");
    if (a === "ja") { if (!alt) { setMeldung(null); setOffen(x.id); setJa(x); nachOben(); } return undefined; }
    if (a === "vertretung" && onVertretung) return onVertretung();
    if (a === "schirm") return oeffneSchirm(x.geste.schirm);
    return oeffnen(x.id); };
  const FILTER = [["alle", "Alle", s && s.zahl, () => true], ["haengt", "Es hängt", s && s.haengt, (x) => x.zustand !== "gruen"], ["mir", "Bei dir", s && s.beiMir, (x) => x.beiMir]];
  const liste = s ? s.eintraege.filter(FILTER.find((f) => f[0] === filter)[3]) : [];
  // une cause = une ligne ; cinq lignes, puis « Alle zeigen » : il compte des Abläufe, pas des lignes
  const zeilen = GRUPPEN.flatMap(([k]) => buendeln(liste.filter((x) => gruppeVon(x) === k)).map((z) => ({ ...z, k }))), sicht = alle ? zeilen : zeilen.slice(0, VORN), erste = sicht.find((z) => z.e);
  const lage = useMemo(() => lageSatz(s), [s]), je = useMemo(() => laufendJe(s), [s]);
  const fehlt = s ? (frisch || s).nichtGelesen : [], nicht = [...fehlt, ...(s && q && q.alt ? ["Die letzte Aktualisierung hat nicht geklappt. Du siehst den Stand davor."] : [])];
  const hinweis = nicht.length ? <div className="zn-hinweis" role="alert">{nicht.map((n) => <p key={n}>{tt(n)}</p>)}<Knopf art="text" disabled={laeuft} onClick={() => holen()}>{tt("Erneut laden")}</Knopf></div> : null;
  // le bloc fermé dit déjà ce qu'il contient : un trou ou une vieille lecture ne se cachent pas derrière un titre
  const fertig = s && s.gelesen ? s.fertig : [], unten = [fertig && fertig.length ? `${tt("Heute erledigt")} (${fertig.length})` : "", alt ? `${tt("Stand von")} ${uhrzeit(frueher.am)} ${tt("Uhr")}` : "", fehlt.length + (fertig ? 0 : 1) ? `${fehlt.length + (fertig ? 0 : 1)} ${tt("nicht gelesen")}` : "", q && q.alt ? tt("nicht aktualisiert") : ""].filter(Boolean).join(" · ") || tt("Mehr dazu");
  const wechsel = (a) => { setJa(null); setAnsicht(a); setOffen(null); setEiner(null); };
  return (
    <div ref={wurzel} className="abn-rahmen"><Zn className="zn abn" aria-label={tt("Abläufe")} data-anker="abn">
      {!e && !einer && !einzeln && !lohnAuf ? <nav className="abn-wahl" aria-label={tt("Ansicht")}>
        {[["laufend", s && s.gelesen ? `${tt("Laufend")} (${s.zahl})` : tt("Laufend")], ["katalog", tt("Katalog")], ...(weiteres ? [["mehr", tt("Vorschläge")]] : []), ...(neuer ? [["neu", "+ " + tt("Neu")]] : [])].map(([k, t]) => <button key={k} type="button" aria-label={k === "neu" ? tt("Neuer Ablauf") : undefined} aria-pressed={ansicht === k} data-ansicht={k} onClick={() => wechsel(k)}>{t}</button>)}
      </nav> : null}
      {meldung ? <p className="abn-meldung" data-fehler={meldung.fehler ? "" : undefined} role={meldung.fehler ? "alert" : "status"}>{meldung.text}</p> : null}
      {ansicht === "katalog" ? <Katalog je={je} onOeffnen={(id) => { setAnsicht("laufend"); setEiner(null); oeffnen(id); }} einer={einer} setEiner={(id) => { setEiner(id); nachOben(); }} /> : ansicht === "mehr" || ansicht === "neu" ? null : lohnAuf ? <LohnDetail profil={profil} z={lohn} zurueck="Laufend" onZurueck={() => oeffnen(null)} oeffneSchirm={oeffneSchirm} darfSehen={(v) => (ansichtenVon(profil) || []).includes(v)} /> : e
        ? <Detail key={e.id} e={e} pilot={darf && !alt && schalterAn("zwilling:pilot_ja_1224") ? <PilotFrage e={e} ich={ich} heute={heute} /> : null} ja={ja ? <KetteJa kette={ja.hand} nein={ja.nein} porten={handPorten} onFertig={() => { holen(); }} onZu={() => setJa(null)} /> : null} mein={ohneWeiter(meinSchritt(q, e.id, e.nr, ich))} onErledigt={(m, weiter) => tun((g) => g.weitergeben({ aufgabeId: m.aufgabeId, ich, heute, mitWeitergabe: weiter }), (r) => (weiter && r.weitergegeben ? "Erledigt und weitergegeben." : "Als erledigt gemeldet."))} laeuft={laeuft || alt} darf={darf} zurueck={einzeln ? "Zurück" : "Alle laufenden Abläufe"} onZurueck={() => { setJa(null); return einzeln && onSchliessen ? onSchliessen() : setOffen(null); }} onKatalog={(id) => { setAnsicht("katalog"); setEiner(id); nachOben(); }}
          onGeste={geste} onAbbrechen={(x, grund) => x.kette ? (alt ? undefined : (setMeldung(null), setOffen(x.id), setJa({ ...x, nein: grund }), nachOben())) : tun((g) => g.abbrechen({ ketteId: x.id, grund, ich }), (r) => (r && r.aufgabenOffen ? "Ablauf abgebrochen. Eine Aufgabe dazu ist noch offen: bitte unter „Alle Aufgaben“ schließen." : "Ablauf abgebrochen."))} />
        : einzeln ? <><Knopf art="text" data-geste="abn-zurueck" onClick={() => (onSchliessen ? onSchliessen() : undefined)}>‹ {tt("Zurück")}</Knopf><p className="abn-kasten" role="status">{tt(!s ? "Wird gelesen …" : s.gelesen ? "Dieser Ablauf läuft nicht mehr." : "Dieser Ablauf ist nicht gelesen.")}</p></>
        : <>
          {!s ? <p className="abn-kasten" role="status">{tt("Wird gelesen …")}</p> : null}
          {s && !s.gelesen ? hinweis : null}
          {lohnAn && s && s.gelesen && (lohn.kette || lohn.laedt || lohn.fehler) ? <ul className="abn-liste" data-anker="abn.lohn-monat"><LohnZeile z={lohn} onOeffnen={() => oeffnen("lohn")} /></ul> : null}
          {s && s.gelesen && s.zahl ? <div className="abn-reihe" role="group" aria-label={tt("Auswahl")}>{FILTER.map(([k, t, n]) => <Knopf key={k} aria-pressed={filter === k} data-filter={k} onClick={() => { setFilter(k); setAlle(false); }}>{tt(t)} ({n})</Knopf>)}</div> : null}
          {s && s.gelesen && !liste.length ? <p className="abn-kasten">{tt(!s.zahl ? "Gerade läuft kein Ablauf." : filter === "mir" ? "Bei dir liegt gerade kein Schritt." : "Nichts hängt. Alle Abläufe laufen.")}</p> : null}
          {GRUPPEN.map(([k, titel]) => { const l = sicht.filter((x) => x.k === k), n = zeilen.filter((x) => x.k === k).reduce((a, z) => a + (z.e ? 1 : z.liste.length), 0), P = { laeuft, alt, onOeffnen: oeffnen, onGeste: geste }; return l.length ? <ZnAbschnitt key={k} titel={`${tt(titel)} (${n})`} data-gruppe={k}><ul className="abn-liste">{l.map((z) => (z.e ? <Zeile key={z.e.id} e={z.e} erste={z === erste} {...P} /> : <Buendel key={z.key} b={z} {...P} />))}</ul></ZnAbschnitt> : null; })}
          {zeilen.length > sicht.length ? <Knopf art="text" data-geste="abn-alle" onClick={() => setAlle(true)}>{tt("Alle zeigen")} ({liste.length})</Knopf> : null}
          {s && s.gelesen ? <details className="abn-unten" data-anker="abn.unten"><summary>{unten}</summary><div>
            {alt ? <p className="abn-klein" role="status" data-anker="abn.stand">{tt("Stand von")} {uhrzeit(frueher.am)} {tt("Uhr")}{frisch ? "" : `, ${tt("wird aktualisiert …")}`}</p> : null}
            {hinweis}
            {lage ? <p className="abn-satz" data-anker="abn.lage"><b className="abn-lage">{lage.kopf}</b> {lage.alt ? <button type="button" className="abn-link" data-geste="abn-aeltester" onClick={() => oeffnen(lage.alt.id)}>{lage.alt.text}</button> : null}</p> : null}
            {fertig === null ? <p className="zn-hinweis">{tt("Heute erledigte Abläufe: nicht gelesen.")}</p> : fertig.length ? <div data-anker="abn.fertig"><h3>{tt("Heute erledigt")} ({fertig.length})</h3><ul>{fertig.map((x) => <li key={x.id} className="abn-satz"><b>✓</b> {x.name}{x.anlass ? `, ${x.anlass}` : ""}</li>)}</ul></div> : null}
          </div></details> : null}
        </>}
      {!e && !einer && !einzeln && !lohnAuf && ansicht === "laufend" ? <WilyZeile seite="ablaeufe" /> : null}
    </Zn>{ansicht === "mehr" ? weiteres() : ansicht === "neu" ? neuer(holen, async (id) => { setAnsicht("laufend"); setJa(null); setOffen(id || null); setMeldung({ text: tt("Ablauf gestartet.") }); await holen(); }) : null}</div>
  );
}
