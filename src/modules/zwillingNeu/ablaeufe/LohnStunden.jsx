// ZWILLING-LOHN 1224 (Z4) — « STUNDEN ANDERS ALS GEPLANT », PAR GROUPE. Hier chaque Schicht se réglait une par une dans la Zeiterfassung. Ici la personne choisit un mois, voit les groupes
//  (Baustelle, Person ou Tag), coche ceux qui ont la même raison, dit cette raison une fois, et règle. Rien n'est coché d'avance, rien ne se règle sans elle ; chaque Schicht garde sa trace.
//  Vu seulement par qui a déjà le droit de décompter (`abrechnungRolleFehler`) ; un mois clos : la Geschäftsführung, par le Nachtrag d'aujourd'hui.
import { useEffect, useMemo, useRef, useState } from "react";
import { tt } from "../../../i18n.js";
import { ABRECHNUNG_KATEGORIEN, abrechnungKategorieLabel, blickRolleFehler, nachtragRolleFehler } from "../../zeitbefund/abrechnung.js";
import { GRUPPEN, gruppenVon, hm, monateVon, summe } from "../../lohn/stunden1224/faelle.js";
import { gruppeAbrechnen, gruppeGesehen, lohnStundenDarf, monatWort } from "../../lohn/stunden1224/setzen.js";
import { ZnKnopf } from "../kern/Karten.jsx";
import "./lohnStunden.css";

const VORN = 8, tagWort = (t) => String(t || "").split("-").reverse().join(".");
const mz = (n) => `${n} ${tt(n === 1 ? "Schicht" : "Schichten")}`;
const std = ({ mehr, weniger }) => [mehr ? `${hm(mehr)}` : "", weniger ? `${hm(-weniger)}` : ""].filter(Boolean).join(" / ") + ` ${tt("Std.")}`;

/** Les cas, calculés une fois par lecture du mois. @returns { faelle: [] | null (pas lus) | undefined (en cours), alt } — la lecture tombe après coup : les derniers cas lus restent, `alt` le dit ; chaque Schicht est de toute façon relue avant d'être abrechnet */
function useFaelle(lesen, am) {
  const [z, setZ] = useState({ am: null, faelle: undefined });
  useEffect(() => { let da = true; if (!lesen) return undefined; lesen().then((l) => { if (da) setZ((v) => (l ? { am, faelle: l } : { am, faelle: v.faelle || null, alt: !!v.faelle })); }, (e) => { console.warn("[lohn-stunden]", String((e && e.message) || e).slice(0, 160)); if (da) setZ((v) => ({ am, faelle: v.faelle || null, alt: !!v.faelle })); }); return () => { da = false; }; }, [lesen, am]);
  return lesen ? { faelle: z.faelle, alt: !!z.alt } : { faelle: z.faelle || null, alt: !!z.faelle };
}

function Gruppe({ g, art, wahl, setWahl, sperre }) {
  const [auf, setAuf] = useState(false), an = g.frei.filter((f) => wahl.has(f.id)).length, ganz = an > 0 && an === g.frei.length;
  const um = (ids, ja) => { const n = new Set(wahl); for (const id of ids) { if (ja) n.add(id); else n.delete(id); } setWahl(n); };
  return <li data-gruppe={g.key}>
    <div className="abn-std-kopf">
      <label><input type="checkbox" checked={ganz} ref={(x) => { if (x) x.indeterminate = an > 0 && !ganz; }} disabled={sperre || !g.frei.length} onChange={(e) => um(g.frei.map((f) => f.id), e.target.checked)} />
        <span><b>{g.name}</b><small>{mz(g.faelle.length)} · {std(g)}{g.frei.length < g.faelle.length ? ` · ${g.faelle.length - g.frei.length} ${tt("einzeln")}` : ""}</small></span></label>
      <ZnKnopf data-art="text" aria-expanded={auf} aria-label={`${g.name}: ${tt(auf ? "zuklappen" : "Schichten zeigen")}`} onClick={() => setAuf(!auf)}>{tt(auf ? "Zu" : "Zeigen")}</ZnKnopf>
    </div>
    {auf ? <ul className="abn-std-faelle">{g.faelle.map((f) => <li key={f.id}><label><input type="checkbox" checked={wahl.has(f.id)} disabled={sperre || !!f.einzeln} onChange={(e) => um([f.id], e.target.checked)} />
      <span>{[art === "person" ? "" : f.person.name, art === "tag" ? "" : tagWort(f.tag), art === "baustelle" ? "" : f.baustelle].filter(Boolean).join(" · ")}
        <small>{tt("Plan")} {f.plan.von}–{f.plan.bis} · {tt("Ist")} {f.ist.von}–{f.ist.bis} · {hm(f.diff)} {tt("Std.")}</small>{f.einzeln ? <small>{tt(f.einzeln)}</small> : null}</span></label></li>)}</ul> : null}
  </li>;
}

export default function LohnStunden({ profil, lesen, am, neu, einzelnOeffnen = null, onOffen = null, abrechnen = gruppeAbrechnen, start = null }) {
  const roh = useFaelle(lesen, am), alle = start || roh.faelle, [weg, setWeg] = useState(() => new Set()), [auf, setAuf] = useState(!!start), [monatW, setMonat] = useState(""), [art, setArt] = useState("baustelle"), [mehr, setMehr] = useState(false);
  const [wahl, setWahl] = useState(() => new Set()), [kat, setKat] = useState(""), [text, setText] = useState(""), [grund, setGrund] = useState(""), [stand, setStand] = useState(null), [meldung, setMeldung] = useState(null), imFlug = useRef(false), ort = useRef(null);
  const faelle = useMemo(() => (alle ? alle.filter((f) => !weg.has(f.id)) : null), [alle, weg]);
  const monate = faelle ? monateVon(faelle) : [], monat = monate.includes(monatW) ? monatW : monate[0], hier = (faelle || []).filter((f) => f.monat === monat);
  const gruppen = gruppenVon(hier, art), gewaehlt = hier.filter((f) => wahl.has(f.id) && !f.einzeln);
  // le formulaire disparaît avec les cas réglés : la réponse revient sous les yeux
  useEffect(() => { if (meldung && ort.current) ort.current.scrollIntoView({ block: "start" }); }, [meldung]);
  const jeMonat = faelle ? JSON.stringify(Object.fromEntries(monate.map((m) => [m, faelle.filter((f) => f.monat === m).length]))) : "";
  useEffect(() => { if (onOffen && jeMonat) onOffen(JSON.parse(jeMonat)); }, [onOffen, jeMonat]);
  if (!lohnStundenDarf(profil)) return null;
  if (alle === undefined) return <p className="abn-klein" role="status">{tt("Stunden anders als geplant")}: {tt("wird geladen …")}</p>;
  if (alle === null) return <p className="abn-satz" role="alert">{tt("Stunden anders als geplant")}: {tt("nicht gelesen")} {neu ? <ZnKnopf data-art="text" data-geste="lohn-stunden-neu" onClick={neu}>{tt("Erneut laden")}</ZnKnopf> : null}</p>;
  if (!faelle.length && !meldung) return null;
  const zu = hier.length ? hier[0].zu : false, darfNicht = zu === null ? "Ob der Monat abgeschlossen ist, ist nicht gelesen." : zu && nachtragRolleFehler(profil) ? "Der Monat ist abgeschlossen. Diese Schichten rechnet die Geschäftsführung als Nachtrag ab." : "";
  const fehlt = !kat ? "Bitte wählen, woran es lag." : !text.trim() ? "Bitte in einem Satz sagen, was war." : zu && !grund.trim() ? "Bitte sagen, warum es erst nach dem Abschluss kommt." : "";
  const los = async () => {
    if (imFlug.current || fehlt || !gewaehlt.length) return; imFlug.current = true; setStand(0); setMeldung(null);
    let r; try { r = await abrechnen({ faelle: gewaehlt, kategorie: kat, text: text.trim(), grund: grund.trim(), fortschritt: setStand }); } catch { r = { fertig: [], nicht: [], fehler: "Nicht gespeichert. Bitte noch einmal versuchen." }; }
    const name = new Map(gewaehlt.map((f) => [f.id, `${f.person.name}, ${tagWort(f.tag)}`]));
    setWeg((w) => new Set([...w, ...r.fertig])); setWahl(new Set(r.nicht.map((x) => x.id))); setStand(null); imFlug.current = false;
    if (r.fertig.length && !r.nicht.length) { setText(""); setKat(""); setGrund(""); }
    setMeldung({ fehler: !!r.fehler || r.nicht.length > 0, text: r.fehler || `${mz(r.fertig.length)} ${tt("abgerechnet")}.${r.nicht.length ? ` ${mz(r.nicht.length)} ${tt("nicht")}:` : ""}`, nicht: r.nicht.map((x) => `${name.get(x.id)}: ${tt(x.text)}`) });
    if (r.fertig.length && neu) neu();
  };
  return <section ref={ort} className="abn-kasten abn-std" data-anker="abn.lohn-stunden">
    <div className="abn-oben"><h3>{tt("Stunden anders als geplant")}</h3></div>
    {!start && roh.alt ? <p className="abn-klein" role="status">{tt("Nicht aktualisiert: der Server antwortet gerade nicht.")} {neu ? <ZnKnopf data-art="text" data-geste="lohn-stunden-neu" onClick={neu}>{tt("Erneut laden")}</ZnKnopf> : null}</p> : null}
    {faelle.length ? <p className="abn-satz">{mz(faelle.length)} {tt(faelle.length === 1 ? "ist im Lohn noch nicht abgerechnet." : "sind im Lohn noch nicht abgerechnet.")}</p> : null}
    {meldung ? <div className="abn-meldung" data-fehler={meldung.fehler || undefined} role={meldung.fehler ? "alert" : "status"}><p className="abn-satz">{meldung.text}</p>{meldung.nicht && meldung.nicht.length ? <ul>{meldung.nicht.slice(0, 5).map((x) => <li key={x}>{x}</li>)}{meldung.nicht.length > 5 ? <li>{tt("und")} {meldung.nicht.length - 5} {tt("weitere")}</li> : null}</ul> : null}</div> : null}
    {!faelle.length ? null : !auf ? <ZnKnopf data-geste="lohn-stunden-auf" onClick={() => setAuf(true)}>{tt("In Gruppen abrechnen")}</ZnKnopf> : <>
      {monate.length > 1 ? <div className="abn-reihe abn-std-monate" role="group" aria-label={tt("Monat")}>{monate.map((m) => <ZnKnopf key={m} aria-pressed={m === monat} disabled={stand != null} onClick={() => { setMonat(m); setWahl(new Set()); setMehr(false); }}>{monatWort(m)} ({faelle.filter((f) => f.monat === m).length})</ZnKnopf>)}</div> : <p className="abn-klein">{monatWort(monat)}</p>}
      <div className="abn-wahl" role="group" aria-label={tt("Gruppieren nach")}>{GRUPPEN.map((g) => <button key={g.id} type="button" aria-pressed={g.id === art} onClick={() => { setArt(g.id); setMehr(false); }}>{tt(g.name)}</button>)}</div>
      {darfNicht ? <p className="abn-satz" role="status">{tt(darfNicht)}</p> : null}
      <ul className="abn-std-liste">{(mehr ? gruppen : gruppen.slice(0, VORN)).map((g) => <Gruppe key={`${art}:${g.key}`} g={g} art={art} wahl={wahl} setWahl={setWahl} sperre={!!darfNicht || stand != null} />)}</ul>
      {gruppen.length > VORN && !mehr ? <ZnKnopf data-art="text" onClick={() => setMehr(true)}>{tt("Alle zeigen")} ({gruppen.length})</ZnKnopf> : null}
      {einzelnOeffnen && hier.some((f) => f.einzeln) ? <ZnKnopf data-geste="lohn-stunden-einzeln" onClick={() => einzelnOeffnen(monat, hier.filter((f) => f.einzeln).map((f) => f.id))}>{tt("Einzelne in der Zeiterfassung entscheiden")}</ZnKnopf> : null}
      {gewaehlt.length ? <div className="abn-std-tun">
        <p className="abn-satz"><b>{mz(gewaehlt.length)}, {std(summe(gewaehlt))}</b></p>
        <p className="abn-klein">{tt("Abgerechnet wird die Ist-Zeit, mit der der Lohn schon rechnet. Der Betrag ändert sich nicht. Ändert jemand die Ist-Zeit später, bleibt die Abrechnung stehen.")}</p>
        <div className="abn-std-kat" role="group" aria-label={tt("Woran lag es?")}><span className="abn-klein">{tt("Woran lag es?")}</span><div className="abn-reihe">{ABRECHNUNG_KATEGORIEN.map((k) => <ZnKnopf key={k.id} aria-pressed={kat === k.id} disabled={stand != null} onClick={() => setKat(k.id)}>{tt(k.label)}</ZnKnopf>)}</div></div>
        <label className="abn-klein">{tt("Was war? Gilt für alle gewählten Schichten.")}<textarea className="abn-feld" rows={2} value={text} disabled={stand != null} onChange={(e) => setText(e.target.value)} /></label>
        {zu ? <label className="abn-klein">{tt("Warum erst nach dem Abschluss?")}<textarea className="abn-feld" rows={2} value={grund} disabled={stand != null} onChange={(e) => setGrund(e.target.value)} /></label> : null}
        {fehlt ? <p className="abn-klein">{tt(fehlt)}</p> : null}
        <ZnKnopf haupt data-geste="lohn-stunden-abrechnen" disabled={!!fehlt || stand != null} onClick={los}>{stand != null ? `${stand} ${tt("von")} ${gewaehlt.length} …` : `${mz(gewaehlt.length)} ${tt(zu ? "als Nachtrag abrechnen" : "abrechnen")}`}</ZnKnopf>
      </div> : null}
    </>}
  </section>;
}

function GesehenGruppe({ g, sperre, laeuft, onGesehen }) {
  const [auf, setAuf] = useState(false);
  return <li data-gruppe={g.key}>
    <p className="abn-satz"><b>{monatWort(g.monat)}: {mz(g.faelle.length)}{g.mehr || g.weniger ? `, ${std(g)}` : ""}</b></p>
    <p className="abn-satz">{g.text}</p><p className="abn-klein">{[tt(abrechnungKategorieLabel(g.kategorie)), g.akteur].filter(Boolean).join(" · ")}</p>
    <div className="abn-reihe"><ZnKnopf haupt data-geste="lohn-stunden-gesehen" disabled={sperre} onClick={() => onGesehen(g)}>{laeuft != null ? `${laeuft} ${tt("von")} ${g.faelle.length} …` : tt(g.faelle.length === 1 ? "Gesehen" : "Alle gesehen")}</ZnKnopf>
      <ZnKnopf aria-expanded={auf} onClick={() => setAuf(!auf)}>{tt(auf ? "Zuklappen" : "Schichten zeigen")}</ZnKnopf></div>
    {auf ? <ul className="abn-std-faelle">{g.faelle.map((f) => <li key={f.id}><span>{[f.name, tagWort(f.tag), f.baustelle].filter(Boolean).join(" · ")}<small>{f.diff == null ? tt("ohne Plan") : `${hm(f.diff)} ${tt("Std.")}`}</small></span></li>)}</ul> : null}
  </li>;
}
/** Les décomptes que cette personne n'a pas encore regardés (Geschäftsführung, Administrator ; le Teamleiter n'a pas l'écran Lohn : chez lui, la Zeiterfassung, comme hier). Le regard ne bloque pas la paie. */
export function StundenGesehen({ profil, lesen, am, neu, start = null, gesehen = gruppeGesehen }) {
  const darf = !blickRolleFehler(profil), holen = useMemo(() => (darf && lesen ? () => lesen(profil) : null), [darf, lesen, profil]), roh = useFaelle(holen, am), l = start || roh.faelle;
  const [weg, setWeg] = useState(() => new Set()), [stand, setStand] = useState(null), [meldung, setMeldung] = useState(null), imFlug = useRef(false);
  if (!darf || l === undefined) return null;
  if (l === null) return <p className="abn-satz" role="alert">{tt("Abgerechnete Stunden zum Ansehen")}: {tt("nicht gelesen")}</p>;
  const offen = l.map((g) => ({ ...g, faelle: g.faelle.filter((f) => !weg.has(f.korrekturId)) })).filter((g) => g.faelle.length); if (!offen.length && !meldung) return null;
  const los = async (g) => {
    if (imFlug.current) return; imFlug.current = true; setMeldung(null); setStand({ key: g.key, n: 0 });
    let r; try { r = await gesehen({ faelle: g.faelle, fortschritt: (n) => setStand({ key: g.key, n }) }); } catch { r = { fertig: [], nicht: [], fehler: "Nicht gespeichert. Bitte noch einmal versuchen." }; }
    const ok = new Set(r.fertig); setWeg((w) => new Set([...w, ...g.faelle.filter((f) => ok.has(f.id)).map((f) => f.korrekturId)])); setStand(null); imFlug.current = false;
    setMeldung({ fehler: !!r.fehler || r.nicht.length > 0, text: r.fehler ? tt(r.fehler) : `${mz(r.fertig.length)} ${tt("als gesehen markiert")}.${r.nicht.length ? ` ${mz(r.nicht.length)} ${tt("nicht")}: ${tt(r.nicht[0].text)}` : ""}` }); if (r.fertig.length && neu) neu();
  };
  return <section className="abn-kasten abn-std" data-anker="abn.lohn-stunden-gesehen">
    <h3>{tt("Abgerechnete Stunden zum Ansehen")}</h3>
    {meldung ? <p className="abn-meldung" data-fehler={meldung.fehler || undefined} role={meldung.fehler ? "alert" : "status"}>{meldung.text}</p> : null}
    <ul className="abn-std-liste abn-std-gesehen">{offen.map((g) => <GesehenGruppe key={g.key} g={g} sperre={!!stand} laeuft={stand && stand.key === g.key ? stand.n : null} onGesehen={los} />)}</ul>
  </section>;
}
