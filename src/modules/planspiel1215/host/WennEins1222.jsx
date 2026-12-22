// ============================================================
//  PLANSPIEL · WENN-EINS P1 (compte 2, 22.12.2026) — l'entrée unique de « Was wäre, wenn? » : la question métier d'abord, puis
//  AUTANT d'événements qu'on veut, joués ENSEMBLE sur une copie de la semaine lue (wennEinsModell1222.js).
//  Clé planspiel:wenn_eins_1222, chargé par import() depuis wennSimulation1221.js, clé AN seulement. Rien n'est écrit.
//  Aucune liste déroulante (des boutons, un champ de recherche au-delà de 8) ; dates TT.MM.JJJJ ; noms : règle de la V2.
//  `merk.art`/`merk.wahl` restent vides : « Mit deinen Proben » (versucheAusfall1222.js) compte les remplaçants avec l'ancien moteur, qui
//  n'en trouve jamais ; il contredirait ce résultat.
//  Le choix et le dernier résultat vivent dans `merk` (l'hôte) : la ville repeint le tiroir toutes les 60 s sans rien perdre.
// ============================================================
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { createRoot } from "react-dom/client";
import { appStand, appStandAbonnieren, appStandVersion } from "../../v2/anschluss/appStand.js";
import { rechteAbonnieren, rechteStand } from "../../../lib/rechteSpeicher.js";
import { aktuellerLeser } from "../../v2/anschluss/sicht.js";
import { gesamtImHintergrund, laufWorkerAn } from "../../v2/anschluss/laufHintergrund.js";
import { gesamtPruefen } from "../../v2/szenario/gesamt.js";
import * as M from "./wennEinsModell1222.js";
import { stadtMarkenEins } from "./wennEins1222.js"; import AuftragNachweis from "./plan1222/projekt/AuftragNachweis.jsx";   // C2-KONZEPT-RECHTE P3 (planspiel:wenn_neues_projekt_1222 ; AUS : null)
import { Hier } from "./einstellen/einfach1222/Hier.jsx";   // PLAN 1222 (clé AUS : rien n'est dessiné ni chargé)
import { orteWenn } from "./einstellen/einfach1222/orte.js";
import { stundenText } from "../../v2/kern/zeit.js";

const NG = M.NG, SUCHE_AB = 8, ZEILEN_MAX = 12, POSTEN_MAX = 9;
const heuteBerlin = () => { try { return new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin" }).format(new Date()); } catch { return ""; } };
//  `.we.we` : la feuille de la ville remet tout <button> à nu (.ps1215 …) ; il faut un cran de plus, sans !important.
const CSS = `
.we{display:grid;gap:.875rem;min-width:0;color:var(--tinte)}
.we p{margin:0;font-size:var(--fs-md,.8125rem);line-height:1.5;color:var(--tx-body,inherit);overflow-wrap:anywhere}
.we h3,.we h4{margin:0;line-height:1.3;font-weight:750;color:var(--tinte)}
.we h3{font-size:var(--fs-lg,1.0625rem)}.we h4{font-size:var(--fs-md,.9375rem)}
.we button{font:inherit;color:inherit;cursor:pointer;text-align:left}
.we button:focus-visible,.we input:focus-visible{outline:.125rem solid var(--akzent);outline-offset:.125rem}
.we.we .we-fragen{display:grid;grid-template-columns:repeat(auto-fill,minmax(8.75rem,1fr));gap:.5rem}
.we.we .we-frage{position:relative;display:grid;align-content:start;gap:.125rem;min-height:4rem;padding:.625rem .75rem;border:1px solid var(--linie);border-radius:.75rem;background:var(--flaeche)}
.we.we .we-frage b{font-size:var(--fs-md,.875rem);line-height:1.25;padding-right:1.25rem}.we.we .we-frage span{font-size:var(--fs-xs,.75rem);line-height:1.35;color:var(--tx-muted)}
.we.we .we-frage:hover{border-color:var(--akzent)}
.we.we .we-frage[aria-pressed="true"]{border-color:var(--akzent);background:var(--akzent-weich)}
.we.we .we-frage i{position:absolute;top:.5rem;right:.5rem;min-width:1.25rem;height:1.25rem;padding:0 .25rem;border-radius:999rem;background:var(--tinte);color:var(--flaeche);font-style:normal;font-size:var(--fs-xs,.75rem);font-weight:700;line-height:1.25rem;text-align:center}
.we.we .we-wahl{display:grid;gap:.5rem;padding:.75rem;border:1px solid var(--linie);border-radius:.875rem;background:var(--flaeche-hoch)}
.we.we .we-suche{width:100%;min-height:2.75rem;box-sizing:border-box;padding:.5rem .75rem;border:1px solid var(--linie);border-radius:.625rem;background:var(--flaeche);color:var(--tinte);font:inherit}
.we.we .we-liste{display:grid;gap:.25rem;max-height:17rem;overflow-y:auto}
.we.we .we-z{display:flex;align-items:center;gap:.625rem;width:100%;min-height:2.75rem;padding:.375rem .625rem;border:1px solid transparent;border-radius:.625rem;background:transparent}
.we.we .we-z:hover{background:var(--flaeche)}
.we.we .we-z::before{content:"";flex:none;width:1.125rem;height:1.125rem;border:.125rem solid var(--tx-muted);border-radius:.3125rem;box-sizing:border-box}
.we.we .we-z[aria-pressed="true"]{background:var(--flaeche);border-color:var(--akzent)}
.we.we .we-z[aria-pressed="true"]::before{background:var(--akzent);border-color:var(--akzent)}
.we.we .we-z span{flex:1;min-width:0;overflow-wrap:anywhere;font-size:var(--fs-md,.875rem)}.we.we .we-z em{flex:none;font-style:normal;font-size:var(--fs-xs,.75rem);color:var(--tx-muted)}
.we.we .we-gruppe{display:grid;gap:.375rem}.we.we .we-reihe{display:flex;flex-wrap:wrap;gap:.375rem}
.we.we .we-k{min-height:2.75rem;padding:.375rem .75rem;border:1px solid var(--linie);border-radius:.625rem;background:var(--flaeche);font-size:var(--fs-sm,.8125rem)}
.we.we .we-k[aria-pressed="true"]{border-color:var(--akzent);background:var(--akzent-weich);font-weight:700}
.we.we .we-k:disabled{opacity:.5;cursor:default}
.we.we .we-posten{display:flex;align-items:center;gap:.5rem;font-size:var(--fs-md,.875rem)}.we.we .we-posten span{flex:1}.we.we .we-posten b{min-width:1.5rem;text-align:center;font-variant-numeric:tabular-nums}
.we.we .we-posten .we-k{min-width:2.75rem;text-align:center;font-weight:700}
.we.we .we-haupt{min-height:2.75rem;padding:.5rem 1rem;border:0;border-radius:.625rem;background:var(--tinte);color:var(--flaeche);font-weight:700;justify-self:start}
.we.we .we-haupt{color:var(--flaeche)}.we.we .we-haupt:disabled{opacity:.45;cursor:default}
.we.we .we-kopf{display:flex;align-items:baseline;justify-content:space-between;gap:.75rem}
.we.we .we-leise{min-height:2.75rem;padding:0 .25rem;border:0;background:transparent;font-size:var(--fs-sm,.8125rem);text-decoration:underline;text-underline-offset:.1875rem}
.we.we .we-ev{display:grid;gap:.375rem;margin:0;padding:0;list-style:none}
.we.we .we-ev li{display:flex;align-items:center;gap:.5rem;padding-left:.75rem;border:1px solid var(--linie);border-radius:.625rem;background:var(--flaeche);font-size:var(--fs-md,.875rem);line-height:1.35}
.we.we .we-ev li span{flex:1;min-width:0;padding:.375rem 0;overflow-wrap:anywhere}
.we.we .we-ev button{flex:none;width:2.75rem;height:2.75rem;border:0;background:transparent;font-size:var(--fs-xl,1.125rem);text-align:center;color:var(--tx-muted)}
.we.we .we-summe{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:.5rem;padding:.75rem;border:1px solid var(--linie);border-radius:.875rem;background:var(--flaeche-hoch)}
.we.we .we-summe div{display:grid;gap:.125rem}.we.we .we-summe small{font-size:var(--fs-xs,.75rem);color:var(--tx-muted)}
.we.we .we-summe b{font-size:var(--fs-xl,1.25rem);line-height:1.2;font-variant-numeric:tabular-nums}.we.we .we-summe>i{font-style:normal;color:var(--tx-muted)}
.we.we .we-summe [data-schlechter] b{color:var(--st-gefahr)}.we.we .we-summe [data-besser] b{color:var(--st-ok)}
.we.we .we-erg{display:grid;gap:0;margin:0;padding:0;list-style:none}
.we.we .we-erg>li{display:grid;gap:.25rem;padding:.75rem 0;border-top:1px solid var(--linie)}
.we.we .we-erg>li>b{font-size:var(--fs-md,.875rem);line-height:1.35;overflow-wrap:anywhere}
.we.we .we-stand{display:flex;flex-wrap:wrap;align-items:center;gap:.375rem;font-size:var(--fs-sm,.8125rem)}
.we.we .we-pille{padding:.125rem .5rem;border-radius:999rem;font-weight:700;background:var(--flaeche-hoch);color:var(--tx-body,inherit)}
.we.we .we-pille[data-z="bereit"]{background:var(--st-ok-fl);color:var(--st-ok)}
.we.we .we-pille[data-z="zu_bestaetigen"]{background:var(--st-warn-fl);color:var(--st-warn)}
.we.we .we-pille[data-z="nicht_moeglich"]{background:var(--st-gefahr-fl);color:var(--st-gefahr)}
.we.we .we-stand s{text-decoration:none;color:var(--tx-muted)}
.we.we .we-grund{font-size:var(--fs-xs,.75rem);color:var(--tx-muted)}
`;

function Wahl({ b, frage, ereignisse, schalten }) {
  const [suche, setSuche] = useState("");
  const a = M.auswahl(b, frage.id);
  if (!a.gelesen) return <p data-we-ng={frage.id}>{`${a.grund} Diese Frage kann hier nicht durchgespielt werden.`}</p>;
  if (!a.eintraege.length) return <p data-we-leer={frage.id}>{a.leer}</p>;
  const s = suche.trim().toLowerCase(), sicht = s ? a.eintraege.filter((x) => `${x.name} ${x.zusatz || ""}`.toLowerCase().includes(s)) : a.eintraege;
  return (
    <>
      {frage.id === "frist" ? <p>Die App kennt keine feste Vorlaufzeit. Wähle deine Annahme: Was dann noch offen ist, gilt nach dieser Frist als nicht mehr machbar.</p> : null}
      {a.eintraege.length > SUCHE_AB ? <input className="we-suche" type="search" value={suche} onChange={(e) => setSuche(e.target.value)} placeholder="Suchen" aria-label={`Suchen: ${frage.wahl}`} /> : null}
      <div className="we-liste" role="group" aria-label={frage.wahl}>
        {sicht.map((x) => { const e = M.ereignis(frage.id, x.id), an = ereignisse.some((y) => y.id === e.id);
          return <button key={String(x.id)} type="button" className="we-z" aria-pressed={an} onClick={() => schalten(e)}><span>{x.name}</span>{x.zusatz ? <em>{x.zusatz}</em> : null}</button>; })}
        {!sicht.length ? <p>Nichts gefunden.</p> : null}
      </div>
    </>
  );
}

function Auftrag({ b, schalten, mehr = false }) {
  const v = useMemo(() => M.auftragVorgaben(b), [b]);
  const [tage, setTage] = useState([]), [ort, setOrt] = useState(null), tag = tage[0] || null, setTag = (t) => setTage(!t ? [] : !mehr ? [t] : tage.includes(t) ? tage.filter((x) => x !== t) : [...tage, t].sort()), [uhr, setUhr] = useState("nacht"), [n, setN] = useState({}), [fz, setFz] = useState(false);
  const zeit = M.UHRZEITEN.find((u) => u.id === uhr), posten = v.funktionen.filter((f) => n[f.id] > 0).map((f) => ({ funktion: f.id, anzahl: n[f.id] }));
  if (!v.tage.length) return <p>In dieser Woche ist kein Tag mehr offen.</p>;
  if (!v.funktionen.length) return <p>{`Funktionen dieser Woche: ${NG}.`}</p>;
  const orte = mehr ? M.auswahl(b, "baustelle").eintraege : [];
  const a = tag ? { tag, ...(mehr ? { tage, ...(ort ? { ort } : {}) } : {}), uhr: { von: zeit.von, bis: zeit.bis }, posten, fahrzeug: fz } : null, zuSpaet = a && !M.auftragMoeglich(b, a), fahrzeugGelesen = !v.fahrzeugZu;
  const setze = (id, d) => setN((x) => ({ ...x, [id]: Math.max(0, Math.min(POSTEN_MAX, (x[id] || 0) + d)) }));
  const fertig = () => { schalten(M.ereignis("auftrag", `${mehr ? `${ort || ""}|${tage.join("+")}` : tag}|${uhr}|${posten.map((p) => `${p.anzahl}x${p.funktion}`).join("+")}|${fz ? 1 : 0}`, a)); setTag(null); setOrt(null); setN({}); setFz(false); };
  return (
    <>
      {orte.length ? <div className="we-gruppe" role="group" aria-label="Baustelle" data-we-ort=""><p>Baustelle</p><div className="we-reihe"><button type="button" className="we-k" aria-pressed={!ort} onClick={() => setOrt(null)}>Neue Baustelle</button>{orte.map((o) => <button key={o.id} type="button" className="we-k" aria-pressed={ort === o.name} onClick={() => setOrt(o.name)}>{o.name}</button>)}</div></div> : null}
      <div className="we-gruppe" role="group" aria-label="Tag"><p>{mehr ? "Tage (mehrere möglich)" : "Tag"}</p><div className="we-reihe">{v.tage.map((t) => <button key={t.id} type="button" className="we-k" aria-pressed={tage.includes(t.id)} onClick={() => setTag(t.id)}>{t.name}</button>)}</div></div>
      <div className="we-gruppe" role="group" aria-label="Uhrzeit"><p>Uhrzeit</p><div className="we-reihe">{M.UHRZEITEN.map((u) => <button key={u.id} type="button" className="we-k" aria-pressed={uhr === u.id} onClick={() => setUhr(u.id)}>{u.text}</button>)}</div></div>
      <div className="we-gruppe" role="group" aria-label="Posten"><p>Posten (Funktionen dieser Woche)</p>
        {v.funktionen.map((f) => <div key={f.id} className="we-posten"><span>{f.name}</span><button type="button" className="we-k" aria-label={`${f.name}: einer weniger`} disabled={!n[f.id]} onClick={() => setze(f.id, -1)}>−</button><b>{n[f.id] || 0}</b><button type="button" className="we-k" aria-label={`${f.name}: einer mehr`} onClick={() => setze(f.id, 1)}>+</button></div>)}</div>
      {fahrzeugGelesen ? <button type="button" className="we-z" aria-pressed={fz} onClick={() => setFz(!fz)}><span>Das Team braucht ein Fahrzeug</span></button> : <p>{`${v.fahrzeugZu} Der Auftrag wird ohne Fahrzeug gerechnet.`}</p>}
      {zuSpaet ? <p>Diese Uhrzeit ist an dem Tag schon vorbei.</p> : null}
      <button type="button" className="we-haupt" disabled={!a || !posten.length || zuSpaet} title={!a ? "Wähle zuerst einen Tag." : !posten.length ? "Trage mindestens einen Posten ein." : zuSpaet ? "Diese Uhrzeit ist an dem Tag schon vorbei." : ""} onClick={fertig}>Auftrag dazunehmen</button>
    </>
  );
}

const schichten = (n) => `${n} ${n === 1 ? "Schicht" : "Schichten"}`;
export function Zeile({ z, namen }) {
  const ur = z.ursachen.map((id) => namen.get(id)).filter(Boolean);
  return (
    <li data-we-zeile="" data-vorher={z.vorher || ""} data-nachher={z.nachher}>
      <b>{`${z.wo} · ${z.wann}`}</b>
      <div className="we-stand" aria-label={`vorher ${M.zustandText(z.vorher)}, nachher ${z.teil ? "teilweise möglich" : M.zustandText(z.nachher)}`}><s>{M.zustandText(z.vorher)}</s><span aria-hidden="true">→</span><span className="we-pille" data-z={z.teil ? "zu_bestaetigen" : z.nachher}>{z.teil ? "teilweise möglich" : M.zustandText(z.nachher)}</span></div>
      {z.weg.length ? <p>{`Fehlt: ${z.weg.join(", ")}`}</p> : null}
      {z.wechselt && z.wechselt.length ? <p>{`Wechselt woandershin: ${z.wechselt.join(", ")}`}</p> : null}
      {z.ersatz.length ? <p>{`${z.vorher === "neu" ? "Möglich mit" : "Ersatz möglich"}: ${z.ersatz.join(", ")}`}</p> : null}
      {z.vorbehalt.length ? <p className="we-grund">{`Noch zu prüfen – ${z.vorbehalt.join(" · ")}`}</p> : null}
      {z.fahrzeug ? <p>{`Anderes Fahrzeug: ${z.fahrzeug}`}</p> : null}
      {z.fehlt.length ? <p>{`Nicht gedeckt: ${z.fehlt.join(", ")}`}</p> : null}
      {z.teil ? <p>{`Die anderen arbeiten weiter: ${stundenText(z.teil.offen)} von ${stundenText(z.teil.ganz)} fallen weg.`}</p> : null}
      {z.frei.length ? <p>{`Wird frei: ${z.frei.join(", ")}`}</p> : null}
      {z.entscheidung ? <p>{z.entscheidung.vorbei ? `Frist vorbei: Entscheidung war bis ${z.entscheidung.text} nötig.` : `Entscheidung bis ${z.entscheidung.text}.`}</p> : null}
      <p className="we-grund">{z.abgesagt ? "In dieser Möglichkeit abgesagt." : z.wechselt && z.wechselt.length ? "Folge des Tauschs." : ur.length ? `Wegen: ${ur.join(" · ")}` : "Folge der anderen Änderungen (die Lösung teilt dieselben Leute und Mittel)."}</p>
    </li>
  );
}

function Ergebnis({ r, namen, rechnet }) {
  const [alle, setAlle] = useState(false);
  if (!r) return rechnet ? <p role="status">Wird gerechnet …</p> : null;
  if (rechnet) return <p role="status">Wird neu gerechnet …</p>;
  if (r.fehler) return <p role="status" data-we-fehler="">{r.fehler}</p>;
  const v = r.vorher, n = r.nachher, d = n.minutenNichtMoeglich - v.minutenNichtMoeglich, z = alle ? r.zeilen : r.zeilen.slice(0, ZEILEN_MAX);
  return (
    <section className="we-gruppe" aria-label="Ergebnis" data-we-ergebnis="">
      <h4>Was sich ändert</h4>
      <div className="we-summe">
        <div><small>nicht möglich, vorher</small><b>{schichten(v.nichtMoeglich)}</b><small>{v.stundenNichtMoeglich}</small></div><i aria-hidden="true">→</i>
        <div {...(d > 0 ? { "data-schlechter": "" } : d < 0 ? { "data-besser": "" } : {})}><small>nicht möglich, nachher</small><b>{schichten(n.nichtMoeglich)}</b><small>{n.stundenNichtMoeglich}</small></div>
      </div>
      {r.zeilen.length ? <ul className="we-erg">{z.map((x) => <Zeile key={x.id} z={x} namen={namen} />)}</ul> : <p data-we-gleich="">Keine Schicht dieser Woche wird dadurch anders.</p>}
      {r.zeilen.length > z.length ? <button type="button" className="we-leise" onClick={() => setAlle(true)}>{`Alle ${r.zeilen.length} zeigen`}</button> : null}
      {r.zeilen.length && r.unveraendert ? <p className="we-grund">{`${schichten(r.unveraendert)} ${r.unveraendert === 1 ? "bleibt" : "bleiben"} gleich.`}</p> : null}
      {r.hinweise.map((h) => <p key={h} className="we-grund">{h}</p>)}
      {r.nichtGelesen.length ? <p className="we-grund" data-we-quellen="">{`Nicht gelesen: ${r.nichtGelesen.join(", ")}.`}</p> : null}
    </section>
  );
}

const imHintergrund = (welt) => (laufWorkerAn() ? gesamtImHintergrund(welt) : new Promise((ok) => setTimeout(ok, 0)).then(() => gesamtPruefen(welt)));
/** La base, gardée tant que l'état de l'app, le jour et le quart d'heure sont les mêmes. */
function basisVon(merk, st, tag, profil, jetzt, leser, netto) {
  const k = [st, tag, profil, Math.floor(jetzt / 15), merk.montag || null, leser, !!merk.teilbar, netto], alt = merk.basis;
  if (alt && alt.k.every((x, i) => x === k[i])) return alt.b;
  const b = M.basisLesen(st, { heute: tag, jetzt, profil, montag: merk.montag || null, leser, teilbar: !!merk.teilbar, netto });
  merk.basis = { k, b, am: new Date().toISOString() };
  return b;
}
const merken = (merk, x) => { Object.assign(merk, x); };
/** Ce que la simulation change, dit en une phrase (P9). */
const unterschied = (r) => { const n = r.zeilen.length, d = r.nachher.minutenNichtMoeglich - r.vorher.minutenNichtMoeglich;
  return !n ? "Unterschied zum echten Plan: keiner." : `Unterschied zum echten Plan: ${schichten(n)} anders. ${d > 0 ? `Auch mit den besten eigenen Mitteln gehen ${stundenText(d).replace(/\.$/, "")}. verloren.` : d < 0 ? `${stundenText(-d).replace(/\.$/, "")}. mehr möglich.` : "Mit eigenen Mitteln muss keine Stunde verloren gehen."}`; };
const minuteJetzt = () => Math.floor(Date.now() / 60000);
const schluessel = (E) => E.map((e) => `${e.id}${e.tag && e.art === "person" ? `@${e.tag}${(e.wege || []).map((w) => `>${w.eid}>${w.rid}`).join("")}` : ""}`).join("§");

export function WennEins({ stand = undefined, heute = undefined, jetzt = undefined, profil = null, merk = {}, markieren = () => {}, projekte = () => null, rechnen = imHintergrund, leser = undefined, Zusatz = null, Unten = null, Hand = null, Heute = null, ln = undefined, mehr = false, Sitzung = null, wer = () => "", beenden = null, hoeren = null }) {
  useSyncExternalStore(appStandAbonnieren, appStandVersion, appStandVersion);
  useSyncExternalStore(rechteAbonnieren, rechteStand, rechteStand);   // les droits arrivent parfois après l'ouverture
  const live = stand === undefined ? appStand() : stand, tag = heute || heuteBerlin();
  const [E0, setE0] = useState(merk.ereignisse || []);
  const halt = Sitzung ? Sitzung.halten(merk, E0, live, jetzt === undefined ? minuteJetzt() : jetzt, new Date().toISOString()) : null;   // P9 : dès le premier événement, le départ est gelé
  const st = halt ? halt.st : live, uhr = halt ? halt.uhr : jetzt === undefined ? minuteJetzt() : jetzt;
  const [, setMontag0] = useState(merk.montag || null), setMontag = (m) => { merk.montag = m; setMontag0(m); };
  const [teilbar, setTeilbar0] = useState(!!merk.teilbar), setTeilbar = (t) => { merken(merk, { teilbar: t }); setTeilbar0(t); };   // P5 (R45) : une hypothèse de l'utilisateur
  const b = basisVon(merk, st, tag, profil, uhr, leser === undefined ? aktuellerLeser() : leser, mehr);
  const [frage, setFrage0] = useState(merk.frage || null);
  const E = useMemo(() => (b.gelesen ? M.nochGueltig(b, E0) : []), [b, E0]);
  const sig = schluessel(E);
  const [fertig, setFertig] = useState(merk.ergebnis || null), lauf = useRef(0);
  const aktuell = !!fertig && fertig.b === b && fertig.s === sig, rechnet = E.length > 0 && !aktuell;
  const r = E.length && fertig && fertig.b === b ? fertig.r : null;
  const [hand, setHand0] = useState(merk.hand || null), setHand = (h) => { merken(merk, { hand: h }); setHand0(h); };   // P3 : « Übernehmen » ouvert (la carte reste, même si l'app change dessous)
  const neuRechnen = () => { const nr = merk.start ? merk.start.nr + 1 : 1; merken(merk, { basis: null, ergebnis: null, optionen: null, start: null }); if (Sitzung) { const S = Sitzung.halten(merk, E0, live, jetzt === undefined ? minuteJetzt() : jetzt, new Date().toISOString()); if (S) S.nr = nr; } setFertig(null); setHand(null); };
  const setFrage = (f) => { merk.frage = f; setFrage0(f); };
  const setE = (neu) => { merk.ereignisse = neu; setE0(neu); };
  useEffect(() => (hoeren ? hoeren(() => { setFrage0(merk.frage || null); setE0(merk.ereignisse || []); setHand0(merk.hand || null); }) : undefined), []);   // eslint-disable-line react-hooks/exhaustive-deps -- P9 : une autre entrée de la ville a ajouté un événement
  const schluss = () => { merken(merk, { ereignisse: [], frage: null, hand: null, grenzen: null, preise: null, start: null, optionen: null, ergebnis: null }); setE0([]); setFrage0(null); setHand0(null); setFertig(null); if (beenden) beenden(); };
  useEffect(() => {
    const nr = ++lauf.current;
    if (!rechnet) return;
    M.durchspielenAsync(b, E, rechnen).then((x) => { if (nr !== lauf.current) return; merk.ergebnis = { b, s: sig, r: x }; setFertig(merk.ergebnis); });
  }, [b, sig, rechnet]);   // eslint-disable-line react-hooks/exhaustive-deps
  const marken = useMemo(() => stadtMarkenEins(aktuell ? r : null, projekte()), [r, aktuell]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!(Zusatz && aktuell && r && !r.fehler)) markieren(marken); }, [marken]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { lauf.current += 1; markieren(null); }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  if (Hand && hand) return <div className="we" data-wenn-eins="" data-gelesen={b.gelesen ? "1" : "0"}><style>{CSS}</style><Hand.Blatt hand={hand} zu={() => setHand(null)} neu={neuRechnen} {...(Sitzung && Sitzung.frisch ? { fertig: Sitzung.frisch } : {})} /></div>;
  if (!b.gelesen) return <div className="we" data-wenn-eins="" data-gelesen="0"><style>{CSS}</style><h3>Durchspielen</h3><p data-we-zu="">{b.verweigert ? b.verweigert : `Wochenplan: ${NG}. Ohne gelesenen Plan wird nichts durchgespielt.`}</p></div>;
  const F = M.FRAGEN.find((f) => f.id === frage) || null, namen = new Map(E.map((e) => [e.id, M.ereignisText(b, e)]));
  return (
    <div className="we" data-wenn-eins="" data-gelesen="1">
      <style>{CSS}</style>
      {Sitzung ? <Sitzung.Kopf start={halt} titel={E.map((e) => namen.get(e.id)).join(" · ")} wer={wer()} unterschied={!E.length ? "" : !aktuell ? "Unterschied zum echten Plan: wird gerechnet." : r.fehler ? r.fehler : unterschied(r)} b={b} live={live} weg={E0.length - E.length}
        lesen={(neu, u) => M.basisLesen(neu, { heute: tag, jetzt: u, profil, montag: merk.montag || null, leser: leser === undefined ? aktuellerLeser() : leser, teilbar: !!merk.teilbar, netto: mehr })} zurueck={merk.zurueck ? merk.zurueck.name : null} beenden={schluss} neu={neuRechnen} spielt={!hand} /> : null}
      <div className="we-gruppe"><h3>Was passiert?</h3>
        {Sitzung ? null : <p>{`Woche ${M.tagText(b.von)} – ${M.tagText(b.bis)}, ${b.ab > M.tagAnfang(b.von) ? `gerechnet ab ${M.uhrText(b.ab)}` : "von Anfang an"}. Du kannst mehrere Ereignisse zusammen durchspielen. Im Einsatzplan wird nichts geändert.`}</p>}
        {Sitzung ? <p>{`Woche ${M.tagText(b.von)} – ${M.tagText(b.bis)}, ${b.ab > M.tagAnfang(b.von) ? `gerechnet ab ${M.uhrText(b.ab)}` : "von Anfang an"}. Mehrere Ereignisse zusammen sind möglich. Geändert wird nur mit deinem Ja.`}</p> : null}
        {b.wochen.length > 1 ? <div className="we-reihe" role="group" aria-label="Woche">{b.wochen.map((w) => <button key={w.montag} type="button" className="we-k" aria-pressed={w.montag === b.von} onClick={() => setMontag(w.montag)}>{w.name}</button>)}</div> : null}
        {mehr ? <div className="we-gruppe" role="group" aria-label="Fehlt jemand im Team" data-we-teilbar=""><p>Fehlt jemand im Team:</p><div className="we-reihe"><button type="button" className="we-k" aria-pressed={!teilbar} onClick={() => setTeilbar(false)}>Das ganze Team fällt aus</button><button type="button" className="we-k" aria-pressed={teilbar} onClick={() => setTeilbar(true)}>Die anderen arbeiten weiter</button></div></div> : null}</div>
      <div className="we-fragen" role="group" aria-label="Was wäre, wenn">
        {M.FRAGEN.map((f) => { const n = E.filter((e) => e.art === f.id).length;
          return <button key={f.id} type="button" className="we-frage" data-we-frage={f.id} aria-pressed={frage === f.id} onClick={() => setFrage(frage === f.id ? null : f.id)}><b>{f.frage}</b><span>{f.kurz}</span>{n ? <i aria-label={`${n} gewählt`}>{n}</i> : null}</button>; })}
      </div>
      {F ? <div className="we-wahl" data-we-wahl={F.id}><h4>{F.wahl}</h4>{F.id === "auftrag" ? <Auftrag key={schluessel(E)} b={b} mehr={mehr} schalten={(e) => setE(M.umschalten(E, e))} /> : <Wahl key={F.id} b={b} frage={F} ereignisse={E} schalten={(e) => setE(M.umschalten(E, e))} />}</div> : null}
      {E.length ? <div className="we-gruppe" data-we-ereignisse="">
        <div className="we-kopf"><h4>Deine Ereignisse</h4><button type="button" className="we-leise" onClick={() => setE([])}>Alles zurücksetzen</button></div>
        <ul className="we-ev">{E.map((e) => <li key={e.id}><span>{namen.get(e.id)}</span><button type="button" aria-label={`Entfernen: ${namen.get(e.id)}`} onClick={() => setE(M.umschalten(E, e))}>×</button></li>)}</ul>
      </div> : null}
      {!E.length ? null : Zusatz && aktuell && !r.fehler ? <Zusatz key={sig} b={b} ereignisse={E} r={r} namen={namen} rechnen={rechnen} merk={merk} schluessel={sig} markieren={markieren} projekte={projekte} Zeile={Zeile} {...(Hand ? { Hand, am: merk.basis.am, starten: setHand } : {})} {...(Sitzung && Sitzung.Varianten ? { Varianten: Sitzung.Varianten, was: E.map((e) => namen.get(e.id)).join(" · "), name: (id) => M.nameVon(b, id) } : {})} /> : <Ergebnis r={r} namen={namen} rechnet={rechnet} />}
      {r && aktuell ? <AuftragNachweis b={b} E={E} r={r} merk={merk} rechnen={rechnen} /> : null}
      {Hand && !Zusatz && E.length && aktuell && !r.fehler ? <Hand.Angebot b={b} r={r} am={merk.basis.am} starten={setHand} /> : null}
      {aktuell && r && !r.fehler ? <Hier key={`hier ${sig}`} alle orte={orteWenn(E)} titel="Für den Alltag einstellen. Das gilt wirklich." /> : null}
      {Heute && !E.length ? <Heute key={merk.schicht || ""} schicht={merk.schicht || null} b={b} jetzt={uhr} ln={ln} rechnen={rechnen} markieren={markieren} weiter={(id, t, wege) => { setFrage(null); setE([M.ereignis("person", id, { tag: t, ...(wege && wege.length ? { wege } : {}) })]); }} /> : null}
      {Unten ? <Unten vorfuehren={!E.length} rechnen={rechnen} markieren={markieren} {...(Heute && !E.length ? { leise: true, ohne: ["Leistungsnachweis"] } : {})} /> : null}
    </div>
  );
}

/** Monte le bloc dans le conteneur que la ville a posé ; → la racine (l'hôte la démonte). */
export function montieren(el, props) {
  const wurzel = createRoot(el);
  wurzel.render(<WennEins {...props} />);
  return wurzel;
}
