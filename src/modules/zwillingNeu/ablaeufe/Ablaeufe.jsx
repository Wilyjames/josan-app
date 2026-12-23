// ============================================================
//  ZWILLING NACH PLANSPIEL 1223 · Z4-ABLAEUFE — l'écran « Abläufe » : ce qui court, où, chez qui, depuis quand, ce qui bloque.
//  ① la liste (ce qui est bloqué d'abord) ; ② le détail d'un Ablauf, étape par étape ; ③ le catalogue entier, par domaine et par mots.
//  Tout ce que montrait l'onglet d'hier (propositions, modèles, réglages) reste un clic plus loin : `weiteres`, monté seulement s'il est ouvert.
//  Écrire : seulement « weitergeben » et « abbrechen », les gestes d'aujourd'hui (ablaufGesten), sur un clic, avec les droits d'aujourd'hui.
// ============================================================
import { useCallback, useEffect, useInsertionEffect, useMemo, useRef, useState } from "react";
import { tt } from "../../../i18n.js";
import { berlinTag } from "../../../lib/dates.js";
import { ablaeufeSicht, katalogSicht, katalogSuchen, katalogEiner, meinSchritt } from "./sicht.js";
import { zuerst as ZUERST, danach as DANACH, hoeren as HOEREN } from "./laden.js";
import { stilSetzen } from "./stil.js";

const SEITE = 20;
/** Le début de l'écran sous l'en-tête. Seulement la surface qui défile vraiment : scrollIntoView décalerait aussi la coque de l'app (bande blanche en haut). */
function zumAnfang(el) {
  if (!el || typeof getComputedStyle !== "function") return;
  let r = el.parentElement;
  while (r && r !== document.body && !(/auto|scroll/.test(getComputedStyle(r).overflowY) && r.scrollHeight > r.clientHeight)) r = r.parentElement;
  const f = r && r !== document.body ? r : document.scrollingElement; if (!f) return;
  const oben = el.getBoundingClientRect().top - (f === document.scrollingElement ? 0 : f.getBoundingClientRect().top), luft = 80;
  if (oben < luft) f.scrollTop = Math.max(0, f.scrollTop + oben - luft);
}
const Knopf = ({ art = "sek", children, ...r }) => <button type="button" className="abn-knopf" data-art={art} {...r}>{children}</button>;
const Stand = ({ z, text }) => <span className="abn-stand" data-z={z}>{tt(text)}</span>;

/** Bloqué ou en retard : la première raison. Sinon : chez qui, depuis quand. */
function Karte({ e, onOeffnen }) {
  return (
    <li>
      <button type="button" className="abn-karte" data-ablauf={e.id} data-zustand={e.zustand} onClick={() => onOeffnen(e.id)}>
        <span className="abn-oben"><Stand z={e.zustand} text={e.zustandText} /><span>{tt("Schritt")} {e.schritt} {tt("von")} {e.von}</span></span>
        <span className="abn-name">{e.name}</span>
        {e.anlass ? <span className="abn-klein">{e.anlass}</span> : null}
        <span className="abn-weg" aria-hidden="true">{e.schritte.map((s) => <i key={s.nr} data-s={s.stand} />)}</span>
        <span className="abn-satz"><b>{tt("Jetzt")}:</b> {e.jetzt}</span>
        <span className="abn-satz"><b>{tt("Bei")}:</b> {e.wer}{e.seit ? `, ${tt("seit")} ${e.seit.text}` : ""}</span>
        {e.haengt.length ? <span className="abn-satz"><b>{tt("Es hängt")}:</b> {e.haengt[0]}</span> : null}
      </button>
    </li>
  );
}

function Schritte({ schritte }) {
  return (
    <ol className="abn-schritte">
      {schritte.map((s) => (
        <li key={s.nr} className="abn-schritt" data-s={s.stand}>
          <span className="abn-nr" aria-hidden="true">{s.stand === "fertig" ? "✓" : s.nr}</span>
          <div><b>{s.titel}</b><p className="abn-klein">{[s.stand === "jetzt" ? tt("jetzt") : s.stand === "storniert" ? tt("storniert") : null, s.wer, s.fertigAm ? `${tt("fertig am")} ${s.fertigAm}` : s.frist ? `${tt("Frist")} ${s.frist}` : null].filter(Boolean).join(" · ")}</p></div>
        </li>))}
    </ol>
  );
}

function Detail({ e, mein, onErledigt, laeuft, darf, onZurueck, onWeiter, onAbbrechen, onKatalog }) {
  const [frage, setFrage] = useState(false), [grund, setGrund] = useState("");
  return (
    <>
      <Knopf art="text" data-geste="abn-zurueck" onClick={onZurueck}>‹ {tt("Alle laufenden Abläufe")}</Knopf>
      <div><h2>{e.name}</h2>{e.anlass ? <p className="abn-klein">{e.anlass}</p> : null}</div>
      <div className="abn-zwei">
        <section className="abn-karte" data-anker="abn.jetzt">
          <p className="abn-oben"><Stand z={e.zustand} text={e.zustandText} /><span>{tt("Schritt")} {e.schritt} {tt("von")} {e.von}</span></p>
          <h3>{tt("Jetzt")}: {e.jetzt}</h3>
          <p className="abn-satz"><b>{tt("Bei")}:</b> {e.wer}{e.niemand ? `, ${tt("heute niemand da")}` : ""}</p>
          <p className="abn-satz"><b>{tt("Seit")}:</b> {e.seit ? e.seit.text : tt("nicht eingetragen")}</p>
          {e.frist ? <p className="abn-satz"><b>{tt("Frist")}:</b> {e.frist}</p> : null}
          {e.haengt.length ? <div className="abn-satz"><b>{tt("Es hängt")}:</b> {e.haengt.join(" ")}</div> : null}
          {e.endet ? <p className="abn-satz"><b>{tt("Fertig, wenn")}:</b> {e.endet}</p> : null}
          {e.wartet && darf && !e.kette ? <Knopf art="prim" data-geste="abn-weitergeben" disabled={laeuft} onClick={() => onWeiter(e)}>{tt("Weitergeben an")} {e.wer}</Knopf> : null}
          {mein && mein.weiter ? <Knopf art="prim" data-geste="abn-erledigt-weiter" disabled={laeuft} onClick={() => onErledigt(mein, true)}>{tt(mein.weiter)}</Knopf> : null}
          {mein ? <Knopf art={mein.weiter ? "sek" : "prim"} data-geste="abn-erledigt" disabled={laeuft} onClick={() => onErledigt(mein, false)}>{tt("Erledigt melden")}</Knopf> : null}
        </section>
        <section className="abn-karte" data-anker="abn.schritte"><h3>{tt("Alle Schritte")}</h3><Schritte schritte={e.schritte} /></section>
      </div>
      {e.danach.length ? <section className="abn-karte"><h3>{tt("Danach startet")}</h3><div className="abn-reihe">{e.danach.map((a) => <Knopf key={a.id} onClick={() => onKatalog(a.id)}>{a.name}</Knopf>)}</div></section> : null}
      {darf && !e.kette ? (frage
        ? <section className="abn-karte"><label className="abn-satz" htmlFor="abn-grund"><b>{tt("Warum abbrechen?")}</b></label><textarea id="abn-grund" className="abn-feld" rows={2} value={grund} onChange={(x) => setGrund(x.target.value)} />
          <div className="abn-reihe"><Knopf data-geste="abn-abbrechen-ja" disabled={laeuft || !grund.trim()} onClick={() => onAbbrechen(e, grund.trim())}>{tt("Ablauf abbrechen")}</Knopf><Knopf onClick={() => setFrage(false)}>{tt("Weiterlaufen lassen")}</Knopf></div></section>
        : <Knopf art="text" data-geste="abn-abbrechen" onClick={() => setFrage(true)}>{tt("Ablauf abbrechen")}</Knopf>) : null}
    </>
  );
}

function Katalog({ einer, setEiner }) {
  const [wort, setWort] = useState(""), [bereich, setBereich] = useState(null), [mehr, setMehr] = useState(SEITE);
  const bereiche = useMemo(() => katalogSicht(), []), treffer = useMemo(() => katalogSuchen(wort), [wort]);
  const a = einer ? katalogEiner(einer) : null;
  if (a) return (
    <>
      <Knopf art="text" onClick={() => setEiner(null)}>‹ {tt("Zum Katalog")}</Knopf>
      <div><h2>{a.name}</h2><p className="abn-klein">{a.bereichName}</p></div>
      <section className="abn-karte"><Schritte schritte={a.schritte.map((s) => ({ nr: s.nr, titel: s.titel, wer: s.funktionName, stand: "offen" }))} /></section>
      {a.folgt.map(katalogEiner).filter((x) => x && !x.lohn).length ? <section className="abn-karte"><h3>{tt("Danach startet")}</h3><div className="abn-reihe">{a.folgt.map(katalogEiner).filter((x) => x && !x.lohn).map((x) => <Knopf key={x.id} onClick={() => setEiner(x.id)}>{x.name}</Knopf>)}</div></section> : null}
    </>);
  const b = bereich && bereiche.find((x) => x.id === bereich), liste = treffer || (b ? b.ablaeufe : null);
  return (
    <>
      <input className="abn-feld" type="search" value={wort} placeholder={tt("Suchen, zum Beispiel TÜV")} aria-label={tt("Ablauf suchen")} onChange={(e) => { setWort(e.target.value); setMehr(SEITE); }} />
      {b && !treffer ? <Knopf art="text" onClick={() => setBereich(null)}>‹ {tt("Alle Bereiche")}</Knopf> : null}
      {liste ? <>
        <h2>{treffer ? `${liste.length} ${tt("gefunden")}` : `${b.name} (${liste.length})`}</h2>
        {b && b.id === "lohn" && !treffer ? <p className="abn-ruhe">{tt("Lohn entscheidest immer du. Die Schritte stehen nur im Lohn.")}</p>
          : <ul className="abn-liste">{liste.slice(0, mehr).map((x) => <li key={x.id}><button type="button" className="abn-karte" data-katalog={x.id} onClick={() => setEiner(x.id)}><span className="abn-name">{x.name}</span><span className="abn-klein">{x.schritte.length} {tt(x.schritte.length === 1 ? "Schritt" : "Schritte")}{treffer ? ` · ${x.bereichName}` : ""}</span></button></li>)}</ul>}
        {liste.length > mehr && !(b && b.id === "lohn" && !treffer) ? <Knopf onClick={() => setMehr(mehr + SEITE)}>{tt("Weitere zeigen")} ({liste.length - mehr})</Knopf> : null}
      </> : <ul className="abn-liste">{bereiche.map((x) => <li key={x.id}><button type="button" className="abn-karte" data-bereich={x.id} onClick={() => { setBereich(x.id); setMehr(SEITE); }}><span className="abn-name">{x.name}</span><span className="abn-klein">{x.ablaeufe.length} {tt("Abläufe")}</span></button></li>)}</ul>}
    </>
  );
}

/**
 * @param profil     le profil courant (« Bei dir ») ; `ich` { name, drole } pour les gestes ; `darf` : la Leitung (weitergeben, abbrechen)
 * @param weiteres   () => l'écran d'hier (propositions, modèles, réglages), rendu seulement une fois ouvert
 * @param quellen    bancs : les lectures déjà faites (aucune lecture)
 */
export default function Ablaeufe({ heute: heuteVorgabe = null, profil = null, ich = {}, darf = false, weiteres = null, quellen = null, lesen = ZUERST, nachlesen = DANACH, hoeren = HOEREN, gesten = null }) {
  useInsertionEffect(() => { stilSetzen(); }, []);
  const [q, setQ] = useState(quellen), [ansicht, setAnsicht] = useState("laufend"), [filter, setFilter] = useState("alle"), [offen, setOffen] = useState(null), [einer, setEiner] = useState(null);
  const [mehr, setMehr] = useState(SEITE), [meldung, setMeldung] = useState(null), [laeuft, setLaeuft] = useState(false), sperre = useRef(false), wurzel = useRef(null);
  const [uhr] = useState(() => berlinTag(new Date())), heute = heuteVorgabe || uhr;
  // une relecture tombée garde ce qui est à l'écran et le dit ; elle ne vide jamais la liste
  const holen = useCallback(async () => { const r = await lesen(); setQ((alt) => ({ ...(alt || {}), ...r, dossiers: r.dossiers || (alt && alt.dossiers) || null, alt: !r.dossiers && !!(alt && alt.dossiers) })); }, [lesen]);
  useEffect(() => {
    if (quellen) return undefined;
    let lebt = true;
    Promise.resolve().then(holen).then(() => (lebt ? nachlesen() : null)).then((r) => { if (lebt && r) setQ((alt) => ({ ...(alt || {}), ...r })); }, () => {});
    const weg = hoeren(() => { if (lebt) holen(); });
    return () => { lebt = false; weg(); };
  }, [quellen, holen, nachlesen, hoeren]);
  const s = useMemo(() => (q ? ablaeufeSicht(q, { heute, profil }) : null), [q, heute, profil]);
  const e = offen && s ? s.eintraege.find((x) => x.id === offen) || null : null;
  const nachOben = () => zumAnfang(wurzel.current);
  const oeffnen = (id) => { setOffen(id); setMeldung(null); nachOben(); };
  const tun = async (fn, ok) => {
    if (sperre.current) return;
    sperre.current = true; setLaeuft(true); setMeldung(null);
    let r;
    try { r = await fn(gesten || (await import("../../tagesbericht/ablaufRepository.js")).ablaufGesten); } catch { r = { fehler: "x" }; }
    const f = !r || r.refus || r.fehler;
    setMeldung(f ? { fehler: true, text: (r && r.refus && r.refus.text) || (r && typeof r.fehler === "string" && r.fehler.length > 3 ? r.fehler : "") || tt("Nicht gespeichert – bitte erneut versuchen.") } : { text: tt(typeof ok === "function" ? ok(r) : ok) });
    try { await holen(); } finally { sperre.current = false; setLaeuft(false); }
  };
  const FILTER = [["alle", "Alle", s && s.zahl, () => true], ["haengt", "Es hängt", s && s.haengt, (x) => x.zustand !== "gruen"], ["mir", "Bei dir", s && s.beiMir, (x) => x.beiMir]];
  const liste = s ? s.eintraege.filter(FILTER.find((f) => f[0] === filter)[3]) : [];
  const nicht = s ? [...s.nichtGelesen, ...(q && q.alt ? ["Die letzte Aktualisierung hat nicht geklappt. Du siehst den Stand davor."] : [])] : [];
  const wechsel = (a) => { setAnsicht(a); setOffen(null); setEiner(null); };
  return (
    <section className="abn" ref={wurzel} aria-label={tt("Abläufe")} data-anker="abn">
      {!e && !einer ? <nav className="abn-wahl" aria-label={tt("Ansicht")}>
        {[["laufend", s && s.gelesen ? `${tt("Laufend")} (${s.zahl})` : tt("Laufend")], ["katalog", tt("Katalog")], ...(weiteres ? [["mehr", tt("Vorschläge")]] : [])].map(([k, t]) => <button key={k} type="button" aria-pressed={ansicht === k} data-ansicht={k} onClick={() => wechsel(k)}>{t}</button>)}
      </nav> : null}
      {meldung ? <p className="abn-meldung" data-fehler={meldung.fehler ? "" : undefined} role={meldung.fehler ? "alert" : "status"}>{meldung.text}</p> : null}
      {ansicht === "katalog" ? <Katalog einer={einer} setEiner={(id) => { setEiner(id); nachOben(); }} /> : ansicht === "mehr" ? weiteres() : e
        ? <Detail key={e.id} e={e} mein={meinSchritt(q, e.id, e.nr, ich)} onErledigt={(m, weiter) => tun((g) => g.weitergeben({ aufgabeId: m.aufgabeId, ich, heute, mitWeitergabe: weiter }), (r) => (weiter && r.weitergegeben ? "Erledigt und weitergegeben." : "Als erledigt gemeldet."))} laeuft={laeuft} darf={darf} onZurueck={() => setOffen(null)} onKatalog={(id) => { setAnsicht("katalog"); setEiner(id); nachOben(); }}
          onWeiter={(x) => tun((g) => g.leitungWeitergeben({ ketteId: x.id, nr: x.nr, ich }), "Weitergegeben.")} onAbbrechen={(x, grund) => tun((g) => g.abbrechen({ ketteId: x.id, grund, ich }), "Ablauf abgebrochen.")} />
        : <>
          {!s ? <p className="abn-ruhe" role="status">{tt("Wird gelesen …")}</p> : null}
          {nicht.length ? <div className="abn-nicht" role="alert">{nicht.map((n) => <p key={n}>{tt(n)}</p>)}<Knopf art="text" disabled={laeuft} onClick={holen}>{tt("Erneut laden")}</Knopf></div> : null}
          {s && s.gelesen && s.zahl ? <div className="abn-reihe" role="group" aria-label={tt("Auswahl")}>{FILTER.map(([k, t, n]) => <Knopf key={k} aria-pressed={filter === k} data-filter={k} data-art={filter === k ? "prim" : "sek"} onClick={() => { setFilter(k); setMehr(SEITE); }}>{tt(t)} ({n})</Knopf>)}</div> : null}
          {s && s.gelesen && !liste.length ? <p className="abn-ruhe">{tt(!s.zahl ? "Gerade läuft kein Ablauf." : filter === "mir" ? "Bei dir liegt gerade kein Schritt." : "Nichts hängt. Alle Abläufe laufen.")}</p> : null}
          <ul className="abn-liste">{liste.slice(0, mehr).map((x) => <Karte key={x.id} e={x} onOeffnen={oeffnen} />)}</ul>
          {liste.length > mehr ? <Knopf onClick={() => setMehr(mehr + SEITE)}>{tt("Weitere zeigen")} ({liste.length - mehr})</Knopf> : null}
        </>}
    </section>
  );
}
