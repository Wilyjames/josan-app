// « Wer ist da? » · A4, 26.12.2026 — la feuille que l'Einsatzleiter tient chaque semaine : une ligne par personne, deux gros choix.
//  Un appui enregistre, « Rückgängig » reste au bas de la feuille. Le reste (jours, « bis », mot, « Arbeitet nicht mehr hier ») n'apparaît que si on le demande.
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { tt } from "../../i18n.js";
import { DAYS_S, berlinDatum } from "../../lib/dates.js";
import { GRUENDE, bisZeilen, daZeilen, gesteZeilen, grundZeilen, gruppen, klarDa, kwVon, personLage, plusTage, pruefenZeilen, tageDer, wegZeilen, wochentag, zaehlen } from "./form.js";
import DatumFeld from "../../components/DatumFeld.jsx";
import "./blatt.css";

const kurz = (iso) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}.`;
const kuerzel = (name) => name.split(/[\s-]+/).filter(Boolean).map((x) => x[0]).slice(0, 2).join("").toUpperCase();
const tageText = (tage) => tage.map((t) => tt(DAYS_S[wochentag(t) - 1])).join(", ");
const NUR_ANSEHEN = "Nur ansehen. Eintragen kann die Einsatzleitung.";

/** Was unter dem Namen steht : der Grund für den Blick zuerst, sonst eine ruhige Zeile. */
function Zeile2({ l, woche }) {
  if (l.stand === "weg") return <span className="wid-w">{tt("Arbeitet nicht mehr hier")} · {tt("die Verwaltung trägt den Austritt ein")}</span>;
  if (l.nein.length) return <span className="wid-w ist-frage">{tt("Hat selbst Nein gesagt")}: {tageText(l.nein)}</span>;
  if (l.fort.length) return <span className="wid-w">{tt(l.art === "krank" ? "Krank gemeldet" : l.abwesend ? "Abwesend" : "Urlaub")}{l.ganzFort ? "" : `: ${tageText(l.fort)}`}</span>;
  if (l.lange && l.stand !== "nicht") return <span className="wid-w ist-frage">{l.seit == null ? tt("Noch nie im Plan. Noch da?") : `${tt("Seit")} ${l.seit} ${tt("Wochen keine Schicht. Noch da?")}`}</span>;
  if (l.stand === "teils") return <span className="wid-w">{tt("Nicht da")}: {l.tageNicht.map((n) => tt(DAYS_S[n - 1])).join(", ")}{l.z.grund ? ` · ${tt(l.z.grund)}` : ""}</span>;
  if (l.stand === "nicht" && (l.z.grund || l.bis > plusTage(woche, 6))) return <span className="wid-w">{[l.bis > plusTage(woche, 6) ? `${tt("Nicht da bis")} ${berlinDatum(l.bis)}` : "", l.z.grund ? tt(l.z.grund) : ""].filter(Boolean).join(" · ")}</span>;
  return <span className="wid-w">{l.imPlan ? `${l.imPlan} ${tt(l.imPlan === 1 ? "Schicht diese Woche" : "Schichten diese Woche")}` : l.funktion ? tt(l.funktion) : l.letzte ? tt("Zuletzt im Plan") + ` ${kurz(l.letzte)}` : tt("Noch nie im Plan")}</span>;
}

/** « Nicht da bis » : das Feld zeigt, was gespeichert ist ; geschrieben wird erst auf den Knopf (ein Telefon meldet beim Drehen jedes Datum dazwischen). */
function Bis({ l, woche, setzen }) {
  const [tag, setTag] = useState(l.bis || ""), gut = /^\d{4}-\d{2}-\d{2}$/.test(tag) && tag >= woche && tag <= plusTage(woche, 370);
  return (
    <div className="wid-bis"><span>{tt("Nicht da bis einschließlich")}</span>
      <DatumFeld className="inp" min={woche} max={plusTage(woche, 370)} value={tag} aria-label={tt("Nicht da bis einschließlich")} onChange={(e) => setTag(e.target.value)} />
      {gut && tag !== l.bis ? <button type="button" className="wid-bis-ok" onClick={() => setzen(l, { stand: "nicht", bis: tag, grund: l.z && l.z.grund })}>{tt("Bis")} {berlinDatum(tag)} {tt("eintragen")}</button> : null}</div>);
}
function Genauer({ l, woche, setzen }) {
  const alle = tageDer(woche), aus = new Set(l.stand === "nicht" ? [1, 2, 3, 4, 5, 6, 7] : l.tageNicht);
  const tag = (n) => { const s = new Set(aus); if (s.has(n)) s.delete(n); else s.add(n); setzen(l, s.size ? { stand: "nicht", tage: [...s], grund: l.z && l.z.grund } : { stand: "da" }); };
  return (
    <div className="wid-mehr">
      <p className="wid-t">{tt("An diesen Tagen nicht da")}</p>
      <div className="wid-tage">{alle.map((t, i) => <button key={t} type="button" data-fort={l.fort.includes(t) ? "" : undefined} disabled={l.fort.includes(t)} title={l.fort.includes(t) ? tt(l.art === "krank" ? "An diesem Tag krank gemeldet." : l.abwesend ? "An diesem Tag abwesend." : "An diesem Tag im Urlaub.") : ""} aria-pressed={aus.has(i + 1)} onClick={() => tag(i + 1)}><b>{tt(DAYS_S[i])}</b><span>{l.fort.includes(t) ? tt(l.art === "krank" ? "krank" : l.abwesend ? "weg" : "Urlaub") : t.slice(8, 10)}</span></button>)}</div>
      <p className="wid-t">{tt("Warum? Freiwillig.")}</p>
      <div className="wid-worte">{GRUENDE.map((g) => { const an = !!(l.z && l.z.grund === g); return <button key={g} type="button" aria-pressed={an} onClick={() => setzen(l, { wort: an ? null : g })}>{tt(g)}</button>; })}</div>
      <Bis key={l.bis || ""} l={l} woche={woche} setzen={setzen} />
      <button type="button" className="wid-weg" onClick={() => setzen(l, { stand: "weg" })}>{tt("Arbeitet nicht mehr hier")}</button>
      <p className="wid-hin">{tt("Nichts wird gelöscht. Die Person wird nicht mehr vorgeschlagen, und die Verwaltung bekommt die Aufgabe, den Austritt einzutragen.")}</p>
    </div>);
}

function Person({ l, woche, setzen, offen, umschalten, darf }) {
  const wahl = l.stand || (l.start && l.start.stand), vor = !l.stand && !!l.start, da = wahl === "da" || wahl === "teils", nicht = wahl === "nicht", frageWeg = darf && l.lange && !l.stand && !l.ganzFort && !offen;
  return (
    <li className="wid-p" data-stand={l.stand || "offen"} data-ma={l.id} data-kurz={frageWeg ? "" : undefined}>
      <span className="wid-k" aria-hidden="true">{kuerzel(l.name)}</span>
      <span className="wid-n"><b>{l.name}</b><Zeile2 l={l} woche={woche} />{vor ? <span className="wid-vor">{tt("wie letzte Woche")}</span> : null}{!wahl && !l.ganzFort ? <span className="wid-vor">{tt("nicht geprüft")}<i> · {tt("laut Mitarbeiterliste")}</i></span> : null}</span>
      {l.ganzFort ? null : l.stand === "weg"
        ? darf && <button type="button" className="wid-zur" onClick={() => setzen(l, { stand: "da" })}>{tt("Doch noch hier")}</button>
        : <>
          <span className="wid-wahl" role="group" aria-label={l.name} data-vor={vor ? "" : undefined}>
            <button type="button" className="ist-da" disabled={!darf} title={!darf ? tt(NUR_ANSEHEN) : ""} aria-pressed={!vor && da} data-an={da ? "" : undefined} onClick={() => setzen(l, { stand: "da" })}>{tt("Verfügbar")}</button>
            <button type="button" className="ist-nicht" disabled={!darf} title={!darf ? tt(NUR_ANSEHEN) : ""} aria-pressed={!vor && nicht} data-an={nicht ? "" : undefined} onClick={() => setzen(l, { stand: "nicht" })}>{tt("Nicht verfügbar")}</button>
          </span>
          {darf && <button type="button" className="wid-auf" aria-expanded={offen} aria-label={`${tt("Genauer")}: ${l.name}`} onClick={umschalten}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg></button>}
        </>}
      {frageWeg ? <button type="button" className="wid-weg ist-kurz" onClick={() => setzen(l, { stand: "weg" })}>{tt("Arbeitet nicht mehr hier")}</button> : null}
      {offen && !l.ganzFort && l.stand !== "weg" ? <Genauer l={l} woche={woche} setzen={setzen} /> : null}
    </li>);
}

/** Was der Woche fehlt (Rechnung : lib/verfuegbarkeit) ; nichts gerechnet → nichts gesagt. */
function MangelZeile({ mangel, offen, geprueft }) {
  if (!mangel || mangel.summe == null) return null;
  if (!mangel.summe) return <p className="wid-m" data-gut={geprueft && !offen ? "" : undefined}>{tt("Alle Schichten besetzbar")}{offen ? ` · ${offen} ${tt("noch nicht geprüft")}` : ""}</p>;
  return <p className="wid-m"><b>{mangel.summe} {tt(mangel.summe === 1 ? "Schicht ohne Person" : "Schichten ohne Person")}</b>{(mangel.jeFunktion || []).map((f, i) => `${i ? ", " : " · "}${f.anzahl} ${f.funktion}`).join("")}{mangel.noch ? ` · ${mangel.noch}` : ""}</p>;
}
/** Die Tasten rollen die Liste auch dann, wenn der Finger auf Kopf oder Fuß steht ; in einem Feld bleiben sie beim Feld. */
function rollen(l, e) {
  if (!l || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || l.contains(e.target) && !/^(INPUT|BUTTON)$/.test(e.target.tagName)) return;
  const feld = e.target.tagName === "INPUT", h = l.clientHeight * .9, w = { PageDown: h, PageUp: -h, ...(feld ? {} : { ArrowDown: 64, ArrowUp: -64, End: l.scrollHeight, Home: -l.scrollHeight }) }[e.key];
  if (w) { l.scrollTop += w; e.preventDefault(); }
}

const Gruppe = ({ titel, liste, kinder, still = false }) => (liste.length ? <section className="wid-g" data-still={still ? "" : undefined}><h3>{titel}<span>{liste.length}</span></h3><ul>{liste.map(kinder)}</ul></section> : null);

/** `schreiben(zeilen)` → { ok, vorher } ; `pruefen(woche)` ; `personen` : id, name, funktion, urlaub, krank, selbst, letzte, imPlan. */
export default function Blatt({ woche, setWoche, heute, personen, zeilen, geprueft = null, mangel = null, darf = false, liest = false, fehler = "", schreiben, pruefen, zu, imDokument = true }) {
  const [suche, setSuche] = useState(""), [nurOffen, setNurOffen] = useState(false), [offen, setOffen] = useState(null), [leiste, setLeiste] = useState(null), kasten = useRef(null), lauf = useRef(null);
  const lagen = useMemo(() => personen.map((p) => personLage(p, { zeilen, woche, heute })), [personen, zeilen, woche, heute]);
  const n = useMemo(() => zaehlen(lagen), [lagen]), g = useMemo(() => gruppen(lagen, { suche, nurOffen }), [lagen, suche, nurOffen]), klar = useMemo(() => klarDa(lagen), [lagen]);
  const vorlage = useMemo(() => pruefenZeilen({ personen: lagen.filter((l) => !l.ganzFort), zeilen, woche }), [lagen, zeilen, woche]);
  const schliessen = useRef(zu); useEffect(() => { schliessen.current = zu; }, [zu]);
  useEffect(() => { const f = (e) => { if (e.key === "Escape") schliessen.current(); else rollen(lauf.current, e); }; window.addEventListener("keydown", f); if (lauf.current) lauf.current.focus({ preventScroll: true }); return () => window.removeEventListener("keydown", f); }, []);   // einmal, beim Öffnen : eine neue Antwort nimmt niemandem das Feld aus der Hand
  const zeileMehr = !!mangel;
  useEffect(() => { const p = leiste && leiste.ma && lauf.current && [...lauf.current.querySelectorAll("[data-ma]")].find((e) => e.dataset.ma === leiste.ma); if (p) p.scrollIntoView({ block: "nearest" }); }, [leiste, zeileMehr]);   // die Leiste unten verdeckt die gedrückte Person nie
  useEffect(() => { if (!leiste) return undefined; const u = setTimeout(() => setLeiste(null), leiste.schlecht ? 12000 : 8000); return () => clearTimeout(u); }, [leiste]);
  const tun = async (neue, text, ma = null) => { const r = await schreiben(neue); setLeiste(r && r.ok ? { ma, text: r.wartet ? `${text} · ${tt("wartet auf Netz")}` : r.hinweis ? `${text}. ${r.hinweis}` : text, vorher: r.vorher } : { text: (r && r.text) || tt("Nicht gespeichert. Versuche es noch einmal."), schlecht: true }); };
  const setzen = (l, w) => {
    const z = w.stand === "weg" ? wegZeilen(zeilen, l.id, woche) : w.bis ? bisZeilen(zeilen, { maId: l.id, woche, grund: w.grund, bis: w.bis }) : w.wort !== undefined ? grundZeilen(zeilen, l.id, woche, w.wort) : w.stand === "da" ? daZeilen(zeilen, l.id, woche) : gesteZeilen({ maId: l.id, woche, ...w });
    const text = w.stand === "da" ? `${tt("verfügbar")}${z.length > 1 ? `, ${tt("auch ab")} ${kurz(z[1].woche)}` : ""}` : w.stand === "weg" ? tt("arbeitet nicht mehr hier") : w.bis ? `${tt("nicht verfügbar bis")} ${berlinDatum(w.bis)}` : w.wort !== undefined ? tt(w.wort || "ohne Grund") : tt((w.tage || []).length && w.tage.length < 7 ? "an einzelnen Tagen nicht da" : "nicht verfügbar");
    return tun(z, `${l.name}: ${text}`, l.id);
  };
  const zurueck = async () => { const v = leiste.vorher; setLeiste(null); const r = await schreiben(v); if (!r || !r.ok) setLeiste({ text: (r && r.text) || tt("Nicht zurückgenommen."), schlecht: true }); };
  const fertig = async () => { if (vorlage.length) await tun(vorlage, `${vorlage.length} ${tt("wie letzte Woche übernommen")}`); await pruefen(woche); };
  const zeile = (l) => <Person key={l.id} l={l} woche={woche} setzen={setzen} darf={darf} offen={offen === l.id} umschalten={() => setOffen(offen === l.id ? null : l.id)} />;
  const summe = Math.max(1, lagen.length), leer = !g.ansehen.length && !g.alle.length && !g.fort.length && !g.weg.length;
  const blatt = (
    <div className="wid" role="dialog" aria-modal="true" aria-label={tt("Wer ist da?")} data-anker="verfuegbarkeit.blatt" onClick={(e) => { if (e.target === e.currentTarget) zu(); }} onWheel={(e) => { const l = lauf.current; if (l && !l.contains(e.target)) l.scrollTop += e.deltaY * (e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? l.clientHeight : 1); }}>
      <div className="wid-b" ref={kasten} tabIndex={-1}>
        <header className="wid-h">
          <div className="wid-h1"><h2>{tt("Wer ist da?")}</h2><button type="button" className="wid-x" aria-label={tt("Schließen")} onClick={zu}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg></button></div>
          <div className="wid-wo"><button type="button" aria-label={tt("Vorherige Woche")} onClick={() => setWoche(plusTage(woche, -7))}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg></button>
            <span><b>{tt("KW")} {kwVon(woche)}</b><i>{kurz(woche)} – {berlinDatum(plusTage(woche, 6))}</i></span>
            <button type="button" aria-label={tt("Nächste Woche")} onClick={() => setWoche(plusTage(woche, 7))}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg></button></div>
          <div className="wid-z" data-anker="verfuegbarkeit.zahl"><span><b>{n.da}</b>{tt("verfügbar")}</span>{n.teils ? <span><b>{n.teils}</b>{tt("teilweise")}</span> : null}<span><b>{n.nicht}</b>{tt("nicht")}</span>{n.fort ? <span><b>{n.fort}</b>{tt("Urlaub, krank")}</span> : null}<span className="ist-offen"><b>{n.offen}</b>{tt("nicht geprüft")}</span></div>
          <div className="wid-bal" aria-hidden="true"><i data-a="da" style={{ width: `${n.da / summe * 100}%` }} /><i data-a="teils" style={{ width: `${n.teils / summe * 100}%` }} /><i data-a="nicht" style={{ width: `${n.nicht / summe * 100}%` }} /><i data-a="fort" style={{ width: `${n.fort / summe * 100}%` }} /></div>
          <MangelZeile mangel={mangel} offen={n.offen} geprueft={!!geprueft} />
        </header>
        <div className="wid-l" ref={lauf} tabIndex={-1}>
          <div className="wid-s"><input type="search" value={suche} placeholder={tt("Name suchen")} aria-label={tt("Name suchen")} onChange={(e) => setSuche(e.target.value)} />
            <button type="button" aria-pressed={nurOffen} onClick={() => setNurOffen(!nurOffen)}>{tt("Nur nicht geprüfte")}</button></div>
          {fehler ? <p className="wid-f" role="alert">{fehler}</p> : null}
          {liest ? <p className="wid-leer" role="status">{tt("Wird gelesen …")}</p> : null}
          {!liest && darf && klar.length > 1 && !suche && <div className="wid-klar"><span><b>{klar.length} {tt("Personen arbeiten gerade")}</b>{tt("Schicht in dieser Woche oder in den letzten vier.")}</span>
            <button type="button" onClick={() => tun(klar.flatMap((l) => gesteZeilen({ maId: l.id, woche, stand: "da" })), `${klar.length} ${tt("Personen verfügbar")}`)}>{tt("Alle verfügbar")}</button></div>}
          {!liest && <>
            <Gruppe titel={tt("Bitte ansehen")} liste={g.ansehen} kinder={zeile} />
            <Gruppe titel={tt("Alle anderen")} liste={g.alle} kinder={zeile} />
            <Gruppe titel={tt("Urlaub und krank")} liste={g.fort} kinder={zeile} still />
            <Gruppe titel={tt("Arbeiten nicht mehr hier")} liste={g.weg} kinder={zeile} still />
            {leer ? <p className="wid-leer">{suche ? tt("Niemand mit diesem Namen.") : nurOffen ? tt("Alle sind geprüft.") : tt("Keine Mitarbeiter gelesen.")}</p> : null}</>}
        </div>
        {leiste ? <div className="wid-u" role={leiste.schlecht ? "alert" : "status"} data-schlecht={leiste.schlecht ? "" : undefined}><span>{leiste.text}</span>{leiste.vorher ? <button type="button" onClick={zurueck}>{tt("Rückgängig")}</button> : null}</div> : null}
        {darf ? <footer className="wid-fu">{geprueft ? <span className="wid-gut">{tt("Woche geprüft")} · {geprueft.von_name} · {berlinDatum(geprueft.am)}</span> : <span>{vorlage.length ? `${vorlage.length} ${tt("wie letzte Woche")}` : n.offen ? `${n.offen} ${tt("noch nicht geprüft, laut Mitarbeiterliste gezählt")}` : personen.length ? tt("Alle haben eine Antwort.") : ""}</span>}
          <button type="button" className="wid-ok" disabled={liest || !personen.length || (!!geprueft && !vorlage.length)} title={liest ? tt("Die Liste wird noch gelesen.") : !personen.length ? tt("Die Mitarbeiter sind noch nicht gelesen.") : geprueft && !vorlage.length ? tt("Diese Woche ist schon geprüft.") : ""} onClick={fertig}>{tt("Woche geprüft")}</button></footer> : <footer className="wid-fu"><span>{tt(NUR_ANSEHEN)}</span></footer>}
      </div>
    </div>);
  return imDokument && typeof document !== "undefined" ? createPortal(blatt, document.body) : blatt;
}
