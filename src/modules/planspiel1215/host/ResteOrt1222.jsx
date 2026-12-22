// ============================================================
//  PLANSPIEL · C2-KONZEPT-RESTE P8 (22.12.2026) — la section en bas de cinq lieux de la ville (resteOrt1222.js). Chargée à la
//  demande par host/pied1221/resteOrt.js, clé planspiel:reste_orte_1222 AN. Chaque section : une question, une image faite de
//  boutons, le détail de ce qu'on touche, puis la porte de l'écran où l'on corrige. Rien n'est écrit d'ici.
// ============================================================
import { useEffect, useState } from "react";
import { ansichtenVon } from "../../../lib/roles.js";
import { heuteIso } from "../../../lib/dates.js";
import { appStand } from "../../v2/anschluss/appStand.js";
import { ANTWORTEN, datum, mehr, regelAn, teilErlaubt, zahl } from "./resteOrt1222.js";
import { appOeffnen, LESER } from "./resteLesen1222.js";

export const RESTE_CSS = `
.ps1215 .pli-reste{margin:.75rem 0 0;padding:.75rem;border:1px solid var(--ps-rand,#1D3549);border-radius:1rem;background:var(--ps-kn,#13283A);color:var(--tx-body,#B9CEDC);line-height:1.45;font-size:var(--fs-md);min-width:0;overflow-wrap:anywhere}
.ps1215 .pli-reste h2{margin:0 0 .25rem;color:var(--tinte,#F2F7FA);font-size:var(--fs-lg,0.9375rem)}
.ps1215 .pli-reste h3{margin:.75rem 0 .25rem;color:var(--tinte,#F2F7FA);font-size:var(--fs-md)}
.ps1215 .pli-reste p{margin:.25rem 0}
.ps1215 .pli-reste b{color:var(--tinte,#F2F7FA);font-variant-numeric:tabular-nums}
.ps1215 .pli-reste button{font:inherit;font-size:var(--fs-md);color:inherit;background:transparent;border:1px solid var(--ps-rand,#1D3549);border-radius:.625rem;min-height:2.75rem;padding:.5rem .75rem;cursor:pointer;text-align:left}
.ps1215 .pli-reste button:focus-visible{outline:.125rem solid var(--pi-akzent,#5FC3E4);outline-offset:.125rem}
.ps1215 .pli-reste button[aria-pressed="true"]{border-color:var(--pi-akzent,#5FC3E4);color:var(--tinte,#F2F7FA)}
.ps1215 .pli-reste .pr-tuer{display:inline-flex;align-items:center;margin-top:.5rem;border-radius:999rem;padding:.375rem 1rem;color:var(--tinte,#F2F7FA)}
.ps1215 .pli-reste .pr-stapel{display:grid;gap:.5rem;margin:.5rem 0}
.ps1215 .pli-reste .pr-stapel>button{display:grid;gap:.375rem;width:100%}
.ps1215 .pli-reste .pr-zeile{display:flex;flex-wrap:wrap;justify-content:space-between;gap:.125rem .75rem}
.ps1215 .pli-reste .pr-balken{display:flex;height:.75rem;border-radius:.25rem;overflow:hidden;background:#08121B}
.ps1215 .pli-reste .pr-balken i{display:block;height:100%}
.ps1215 .pli-reste [data-farbe="gut"]{background:#3FB37F}
.ps1215 .pli-reste [data-farbe="warnt"]{background:#F2A33A}
.ps1215 .pli-reste [data-farbe="fehlt"]{background:#E5484D}
.ps1215 .pli-reste [data-farbe="dort"]{background:#5FC3E4}
.ps1215 .pli-reste .pr-detail{padding:.75rem;border-radius:.625rem;background:#08121B}
.ps1215 .pli-reste .pr-detail ul{margin:.25rem 0 0;padding:0;list-style:none;display:grid;gap:.5rem}
.ps1215 .pli-reste .pr-fluss{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.375rem}
.ps1215 .pli-reste .pr-fluss span{position:relative;padding:.375rem .5rem;border-radius:.375rem;background:#08121B}
.ps1215 .pli-reste .pr-regel{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,17rem),1fr));gap:.5rem;margin:.5rem 0}
.ps1215 .pli-reste .pr-regel>div{padding:.625rem .75rem;border:1px solid var(--ps-rand,#1D3549);border-radius:.625rem}
.ps1215 .pli-reste .pr-regel>div>span{display:block}
.ps1215 .pli-reste .pr-regel>div>span+span{margin-top:.375rem;padding-top:.375rem;border-top:1px dashed #3A5A72}
.ps1215 .pli-reste [data-aus]{opacity:.7}
`;
const MAX = 6;

const Tuer = ({ view, text, rechte, oeffnen }) => (rechte.includes(view) ? <button type="button" className="pr-tuer" data-reste-tuer={view} onClick={() => oeffnen(view)}>{text}</button> : null);
const Balken = ({ teile, ganz, was }) => (
  <span className="pr-balken" role="img" aria-label={was}>{teile.filter((t) => t[1] > 0).map(([farbe, n]) => <i key={farbe} data-farbe={farbe} style={{ width: `${Math.min(100, (n / Math.max(ganz, 0.01)) * 100)}%` }} />)}</span>
);
const Mehr = ({ alle, offen, setOffen }) => (alle > MAX && !offen ? <button type="button" onClick={() => setOffen(true)}>{`Alle ${zahl(alle)} zeigen`}</button> : null);

const FARBE = { sicher: "gut", mehrdeutig: "warnt", kein_projekt: "fehlt" };
export function Zuordnung({ d, rechte, oeffnen, start = null }) {
  const offen = d.teile.filter((t) => t.key !== "sicher"), std = offen.reduce((n, t) => n + t.stunden, 0);
  const [wahl, setWahl] = useState(start), [alle, setAlle] = useState(false), teil = offen.find((t) => t.key === wahl);
  return <>
    <p>{!d.schichten ? `Keine geplante Schicht seit dem ${datum(d.von)}.` : offen.some((t) => t.schichten) ? <><b>{zahl(std)} Stunden</b> haben noch kein sicheres Projekt. Nichts wird automatisch zugeordnet.</> : "Jede geplante Schicht gehört zu genau einem Projekt."}</p>
    {d.schichten ? <Balken was={d.teile.map((t) => `${t.titel}: ${zahl(t.stunden)} Stunden`).join(", ")} ganz={d.gesamt} teile={d.teile.map((t) => [FARBE[t.key], t.stunden])} /> : null}
    <div className="pr-stapel">{offen.filter((t) => t.schichten).map((t) => (
      <button type="button" key={t.key} aria-pressed={wahl === t.key} data-reste-wahl={t.key} onClick={() => { setWahl(wahl === t.key ? null : t.key); setAlle(false); }}>
        <span className="pr-zeile"><b>{t.titel}</b><span>{`${zahl(t.stunden)} Stunden · ${mehr(t.schichten, "Schicht", "Schichten")}`}</span></span>
        <span>{`Es fehlt: ${t.fehlt}. Klärt: ${t.zustaendig}.`}</span>
      </button>))}</div>
    {teil ? <div className="pr-detail" data-reste-detail={teil.key}><ul>{teil.faelle.slice(0, alle ? undefined : MAX).map((f, i) => (
      <li key={`${f.baustelle}|${i}`}><b>{f.baustelle}</b>{`: ${zahl(f.stunden)} Stunden, ${mehr(f.schichten, "Schicht", "Schichten")}, ${f.von === f.bis ? datum(f.von) : `${datum(f.von)} bis ${datum(f.bis)}`}`}
        {f.kandidaten.length ? <><br />{rechte.includes("projekte") ? `Möglich: ${f.kandidaten.join(" oder ")}` : `${mehr(f.kandidaten.length, "Projekt möglich", "Projekte möglich")}`}</> : null}
        {f.ohneZeit ? <><br />{`${mehr(f.ohneZeit, "Einsatz", "Einsätze")} ohne Uhrzeit, in den Stunden nicht enthalten.`}</> : null}</li>))}</ul>
      <Mehr alle={teil.faelle.length} offen={alle} setOffen={setAlle} /></div> : null}
    {offen.some((t) => t.schichten) ? <Tuer view="plan" text="Im Wochenplan klären" rechte={rechte} oeffnen={oeffnen} /> : null}
  </>;
}

export function Material({ d, rechte, oeffnen, start = null }) {
  const [wahl, setWahl] = useState(start), [alle, setAlle] = useState(false);
  if (!d.length) return <p>Der Wochenplan braucht ab heute kein Material aus dem Lager.</p>;
  const knapp = d.filter((a) => a.fehlt > 0).length, ungelesen = d.filter((a) => a.lager == null).length;
  return <>
    <p>{knapp ? <><b>{mehr(knapp, "Artikel reicht", "Artikel reichen")} nicht.</b> </> : ungelesen === d.length ? "Der Bestand ist nicht gelesen. " : "Das Lager reicht für alles, was der Wochenplan ab heute braucht. "}Was schon auf seiner Baustelle liegt, wird nicht noch einmal vom Lager abgezogen.</p>
    <div className="pr-stapel">{d.slice(0, alle ? undefined : MAX).map((a) => (
      <button type="button" key={a.id} aria-pressed={wahl === a.id} data-reste-wahl={a.id} data-reste-frei={a.frei == null ? "" : a.frei} onClick={() => setWahl(wahl === a.id ? null : a.id)}>
        <span className="pr-zeile"><b>{a.name}</b><span>{a.lager == null ? "Bestand nicht gelesen" : a.fehlt ? `${zahl(a.fehlt)} zu wenig` : `${zahl(a.frei)} frei`}</span></span>
        {a.lager == null ? null : <Balken was={`${zahl(a.frei)} frei, ${zahl(Math.min(a.ausLager, a.lager))} für den Plan, ${zahl(a.fehlt)} zu wenig`} ganz={Math.max(a.lager, a.ausLager)} teile={[["gut", a.frei], ["warnt", Math.min(a.ausLager, a.lager)], ["fehlt", a.fehlt]]} />}
        {wahl === a.id ? <span data-reste-detail={a.id}>{`Engster Tag: ${datum(a.tag)}. Gebraucht ${zahl(a.geplant)}, davon ${zahl(a.schonDort)} schon auf der Baustelle, ${zahl(a.ausLager)} noch aus dem Lager. Im Lager ${a.lager == null ? "nicht gelesen" : zahl(a.lager)}, draußen ${zahl(a.draussen)}.${a.abgleich ? ` ${zahl(a.abgleich)} ohne Baustelle im Plan: bitte abgleichen.` : ""}`}</span> : null}
      </button>))}</div>
    <Mehr alle={d.length} offen={alle} setOffen={setAlle} />
    <Tuer view="matverfolgung" text="Zu Ausgabe und Rückgabe" rechte={rechte} oeffnen={oeffnen} />
  </>;
}

export function Projekte({ d, rechte, oeffnen, start = null }) {
  const [wahl, setWahl] = useState(start), [alle, setAlle] = useState(false);
  if (!d.length) return <p>Kein Leistungsverzeichnis schlägt Alarm.</p>;
  const n = d.reduce((s, u) => s + u.alarme, 0);
  return <>
    <p><b>{mehr(n, "Alarm", "Alarme")}, {mehr(d.length, "Ursache", "Ursachen")}.</b> Oben steht, was die meisten geplanten Stunden trifft.</p>
    <div className="pr-stapel">{d.slice(0, alle ? undefined : MAX).map((u) => (
      <button type="button" key={u.id} aria-pressed={wahl === u.id} data-reste-wahl={u.id} onClick={() => setWahl(wahl === u.id ? null : u.id)}>
        <b>{u.name}</b>
        <span className="pr-fluss"><span>{mehr(u.alarme, "Alarm", "Alarme")}</span><span>1 Ursache</span><span data-reste-schichten="">{u.schichten == null ? "Schichten nicht gelesen" : u.schichten ? `${mehr(u.schichten, "Schicht", "Schichten")}, ${zahl(u.stunden)} Std.` : "keine geplante Schicht"}</span></span>
        {wahl === u.id ? <span data-reste-detail={u.id}>{`Betroffen: ${u.betroffen.join(", ") || "nicht gelesen"}.${u.von ? ` Schichten ${u.von === u.bis ? `am ${datum(u.von)}` : `vom ${datum(u.von)} bis ${datum(u.bis)}`}.` : ""}${u.ohneZeit ? ` ${mehr(u.ohneZeit, "Einsatz", "Einsätze")} ohne Uhrzeit.` : ""}${u.unklar ? ` Dazu ${mehr(u.unklar, "Schicht", "Schichten")}, bei denen das Los nicht eindeutig ist.` : ""}`}</span> : null}
      </button>))}</div>
    <Mehr alle={d.length} offen={alle} setOffen={setAlle} />
    <Tuer view="projekte" text="Zu den Projekten" rechte={rechte} oeffnen={oeffnen} />
  </>;
}

export function Erinnerung({ an = regelAn() }) {
  return <>
    <p data-reste-regel={an ? "an" : "aus"}>{an ? "Regel des Servers eingeschaltet: Sobald eine Antwort da ist, geht die passende Erinnerung sofort weg. Gelöscht wird nichts." : "Regel des Servers ausgeschaltet: Diese Erinnerungen bleiben zurzeit stehen, auch wenn die Antwort da ist."}</p>
    <div className="pr-regel" {...(an ? {} : { "data-aus": "" })}>{ANTWORTEN.map((a) => <div key={a.key} data-reste-antwort={a.key}><span><b>{a.antwort}</b></span><span>{a.weg}</span></div>)}</div>
  </>;
}

const URTEIL = { verbessert: "Verbessert", nur_verlagert: "Nur verlagert", nicht_verbessert: "Nicht verbessert", nicht_vergleichbar: "Nicht vergleichbar", nicht_gemessen: "Nicht gemessen" };
const Seite = ({ titel, s }) => <div className="pr-detail" data-reste-seite=""><span className="pr-zeile"><b>{titel}</b><span>{s.alle ? `${zahl(s.ohne)} von ${zahl(s.alle)} ohne späte Änderung` : "kein auswertbarer Fall"}</span></span>
  {s.alle ? <Balken was={`${zahl(s.ohne)} ohne späte Änderung, ${zahl(s.alle - s.ohne)} mit`} ganz={s.alle} teile={[["gut", s.ohne], ["fehlt", s.alle - s.ohne]]} /> : null}</div>;
export function Gedaechtnis({ d }) {
  const { nacht, monat } = d;
  return <>
    <h3>Hilft es, Nachtfahrten früh zu bestätigen?</h3>
    {!nacht ? <p data-reste-nicht="nacht">Fahrten: nicht gelesen.</p> : <>
      <div className="pr-stapel"><Seite titel="Einen Tag vorher oder früher bestätigt" s={nacht.frueh} /><Seite titel="Später bestätigt" s={nacht.spaet} /></div>
      <p>{nacht.frueh.alle && nacht.spaet.alle ? `${nacht.last}. Ein Zusammenhang ist noch kein Beleg.` : "Für einen Vergleich fehlen noch abgeschlossene Nachtfahrten auf beiden Seiten."}</p>
      {nacht.zusatz.map((z) => <p key={z}>{z}.</p>)}</>}
    <h3>Der Monat danach: verbessert oder nur verlagert?</h3>
    <p data-reste-urteil={monat.urteil}><b>{URTEIL[monat.urteil] || URTEIL.nicht_gemessen}</b></p>
    {monat.zeilen.map((z) => <p key={z}>{z}</p>)}
    <p>{monat.zeitraum}</p>
  </>;
}

const TITEL = { zuordnung: "Stunden ohne sicheres Projekt", material: "Was im Lager wirklich frei ist", projekte: "Alarme mit derselben Ursache", erinnerung: "Eine Antwort nimmt ihre Erinnerung mit", gedaechtnis: "Was wir aus den letzten Wochen lernen" };
const BILD = { zuordnung: Zuordnung, material: Material, projekte: Projekte, gedaechtnis: Gedaechtnis };

/** `leser`, `heute`, `jetzt`, `oeffnen` : les portes des bancs. */
export function ResteOrt({ teil, profil = null, weeks = null, leser = LESER, heute = "", jetzt = null, oeffnen = appOeffnen }) {
  let rechte; try { rechte = ansichtenVon(profil) || []; } catch { rechte = []; }
  const darf = teilErlaubt(teil, rechte), laden = darf ? leser[teil] : null;
  let plan = weeks; if (!plan) { const s = appStand(); plan = (s && s.weeks) || null; }
  const [d, setD] = useState(undefined);   // undefined : la lecture court ; null : non lu
  useEffect(() => {
    if (!laden) return undefined;
    let da = true;
    Promise.resolve().then(() => laden({ weeks: plan, heute: heute || heuteIso(), jetzt: jetzt == null ? Date.now() : jetzt })).then((x) => { if (da) setD(x || null); }, () => { if (da) setD(null); });
    return () => { da = false; };
  }, [laden, plan, heute, jetzt]);
  const Teil = BILD[teil];
  return (
    <section className="pli-reste" aria-label={TITEL[teil]} data-reste-ort={teil}>
      <style>{RESTE_CSS}</style>
      <h2>{TITEL[teil]}</h2>
      {!darf ? <p data-reste-recht="">Dein Profil öffnet diese Angaben nicht.</p> : teil === "erinnerung" ? <Erinnerung />
        : d === undefined ? <p>Wird gelesen …</p> : d === null ? <p data-reste-nicht="">Nicht gelesen.</p> : <Teil d={d} rechte={rechte} oeffnen={oeffnen} />}
    </section>
  );
}
export default ResteOrt;
