// ============================================================
//  PLANSPIEL 1222 · VILLE-PROPAGATION — ce qu'on lit à côté de la carte. Le dessin principal reste la VILLE : toucher un incident
//  allume ses traits. Ici : le dossier touché (ses causes, ses Schichten, qui est touché, quand c'est fini), jamais un nom.
// ============================================================
import { Suspense } from "react"; import { faul } from "../../../../../components/FaulerBildschirm.jsx";
import { stundenText, wannText } from "./modell.js";
import { WEGE, PROFIL_NAME } from "./orte.js";
import { KETTEN } from "./ketten.js";

const n = (x, eins, viele) => `${x} ${x === 1 ? eins : viele}`;
const HandGesten = faul(() => import("../hand/HandGesten.jsx"), { still: true });
const ROLLE = { handelt: "handelt", reagiert: "wird informiert", prueft: "prüft mit" };
const STAND = { neu: "noch nicht gelesen", gelesen: "gelesen", uebernommen: "übernommen", ausgefuehrt: "ausgeführt", ergebnis_geprueft: "Ergebnis geprüft" };

/** Une Schicht touchée : ses heures une seule fois, chaque raison à part ; le remplaçant ne règle que la place vide. */
function Schicht({ s, v, k }) {
  const auf = !!k.ersatzAuf && k.ersatzAuf.id === s.id, objekt = auf ? k.ersatzAuf.objekt : s.ersatz == null || s.vorbei ? null : k.ersatzObjekt(s),   // ouvert, le geste garde son objet : son résultat et « Rückgängig » restent lisibles
    andere = s.gruende.filter((g) => g !== "Schicht ohne Besetzung");
  return <li>{s.baustelle && s.baustelle !== "—" ? <b>{s.baustelle}</b> : null}<span>{[s.zeit, stundenText(s.minuten), s.ersatz == null ? null : s.ersatz ? "Ersatz ist möglich" : "kein Ersatz gefunden"].filter(Boolean).join(" · ")}</span>
    {s.gruende.length > 1 && <span className="vp-gruende">{`${s.gruende.length} Gründe: ${s.gruende.join(", ")}. Erst wenn alle gelöst sind, steht die Schicht.`}</span>}
    {objekt && !auf && <button type="button" className="pl-kn klein" data-vp-ersatz={s.id} onClick={() => k.ersatz(v, s)}>Ersatz prüfen</button>}
    {objekt && auf && <div className="vp-hand">{andere.length > 0 && <p className="vp-satz">{`Ein Ersatz löst nur die leere Stelle. Offen bleibt: ${andere.join(", ")}.`}</p>}<Suspense fallback={<p className="vp-satz">Wird geladen …</p>}><HandGesten objekt={objekt} onFertig={k.fertig} /></Suspense></div>}</li>;
}

function Dossier({ v, k }) {
  const S = v.vorbei ? v.schichten : v.schichten.filter((s) => !s.vorbei), mehr = S.length - 6, alt = v.schichten.length - S.length;
  return <div className="vpr-dossier">
    <button type="button" className="pl-kn klein vpr-karte" onClick={() => k.aufKarte(v)}>Auf der Karte zeigen</button>
    {v.ursachen.length > 1 && <p className="vp-satz">{`Ein Dossier, ${v.ursachen.length} Ursachen: ${v.ursachen.map((u) => u.titel).join(", ")}.`}</p>}
    <h5>Wen es trifft</h5>
    <ul className="vp-wen">{v.profile.map((p) => <li key={p.id} data-rolle={p.rolle}>
      {p.ort ? <button type="button" onClick={() => k.geh(p.ort)}>{p.name}</button> : <b>{p.name}</b>}<span>{ROLLE[p.rolle]}{p.zustand ? ` · ${STAND[p.zustand]}` : ""}</span></li>)}</ul>
    {v.schichten.length > 0 && <><h5>Betroffene Schichten</h5>
      <ul className="vp-schichten">{S.slice(0, 6).map((s) => <Schicht key={s.id} s={s} v={v} k={k} />)}</ul>
      {mehr > 0 && <p className="vp-satz">{n(mehr, "weitere Schicht", "weitere Schichten")}</p>}
      {alt > 0 && <p className="vp-satz">{`${n(alt, "Schicht ist", "Schichten sind")} schon vorbei.`}</p>}</>}
    {v.folge > 0 && <p className="vp-satz">{`Dieselben Leute und Mittel stehen diese Woche in ${n(v.folge, "weiterer Schicht", "weiteren Schichten")}.`}</p>}
    {v.pruefen.length > 0 && <p className="vp-satz"><b>Zu prüfen: </b>{v.pruefen.join(", ")}</p>}
    <p className="vp-satz"><b>Erledigt, wenn: </b>{v.abschluss.join("; ")}</p>
  </div>;
}

function Vorgang({ v, k }) {
  const offen = !!k.wahl && v.teile.includes(k.wahl), handelt = v.profile.find((p) => p.rolle === "handelt");
  return <li className={offen ? "vp-v an" : "vp-v"} data-vorgang={v.id}>
    <button type="button" className="vp-kopf" aria-expanded={offen} onClick={() => k.waehlen(offen ? null : v.id)}>
      <b>{v.titel}</b>{v.wo && <span>{v.wo}</span>}
      <em>{[v.offen ? n(v.offen, "Schicht", "Schichten") : v.vorbei ? "Schicht vorbei" : null, v.minuten ? stundenText(v.minuten) : null, handelt ? `${handelt.name} handelt` : null, v.vorbei ? null : v.fristText].filter(Boolean).join(" · ")}</em>
    </button>
    {offen && <Dossier v={v} k={k} />}
  </li>;
}

const Liste = ({ l, k }) => <ul className="vp-liste">{l.map((v) => <Vorgang key={v.id} v={v} k={k} />)}</ul>;

/** Les urgences : des incidents uniques avec une échéance, les heures une seule fois. */
function Dringend({ d }) {
  if (!d) return null;
  return <div className="vp-dringend" data-rot={d.rot.length ? "" : undefined}><b>{n(d.anzahl, "Vorfall mit Frist", "Vorfälle mit Frist")}</b>
    <span>{[`${d.rot.length} rot (in 24 Stunden oder überfällig)`, `${d.orange.length} orange (später)`, d.ohneFrist.length ? `${d.ohneFrist.length} ohne Frist` : null].filter(Boolean).join(" · ")}</span>
    <span>{[d.minuten ? `${stundenText(d.minuten)} gefährdet` : null, d.naechste ? `nächste Frist ${wannText(d.naechste)}` : null].filter(Boolean).join(" · ")}</span>
    <span>Ein Vorfall zählt einmal, auch wenn er mehrere Berufe trifft.</span></div>;
}

/** En tête de « Was läuft? » : les incidents ouverts, puis les 17 chemins. */
export function Laeuft({ k }) {
  const s = k.stand;
  return <section className="vp" aria-label="Was daraus folgt">
    <h4 className="pl-h4">Was daraus folgt</h4>
    {s === undefined ? <p className="vp-satz">Wird gerechnet …</p> : s === null ? <p className="vp-satz">Nicht gelesen.</p>
      : !s.vorgaenge.length ? <p className="vp-satz">Diese Woche ist kein Vorfall mit Folgen offen.</p>
        : <><Dringend d={k.dringend} /><p className="vp-satz">{k.ruhe ? "Antippen: Die Karte zeigt, wen es trifft." : `Die Karte zeigt gerade „${k.modus}“. Vorfälle leuchten erst wieder bei „Jetzt“ auf.`}</p><Liste l={s.vorgaenge} k={k} /></>}
    {s && !k.faktenGelesen && <p className="vp-satz">Die Meldungen aus der App sind nicht gelesen: Hier stehen nur Vorfälle aus dem Plan.</p>}
    {s && k.fehlt && k.fehlt.length > 0 && <p className="vp-satz">Nicht gelesen: {k.fehlt.join(", ")}. Vorfälle daraus fehlen hier.</p>}
    <Wege k={k} />
    <Ketten k={k} />
  </section>;
}

function Wege({ k }) {
  const l = WEGE.filter((w) => !w.geld || k.geld);
  return <details className="vp-wege" open={k.wegeOffen} onToggle={(e) => k.wegeSetzen(e.currentTarget.open)}><summary>{`Alle ${l.length} Wege: Was löst was aus?`}</summary>
    <ul className="vp-liste">{l.map((w) => { const id = `weg:${w.typ}`, an = k.wahl === id, offen = k.stand ? k.stand.jeTyp[w.typ] || 0 : null;
      return <li key={w.typ} className={an ? "vp-v an" : "vp-v"} data-weg={w.typ}>
        <button type="button" className="vp-kopf" aria-expanded={an} onClick={() => k.waehlen(an ? null : id)}><b>{w.titel}</b><em>{offen == null ? "nicht gelesen" : offen ? `${offen} offen` : w.typ === "terrain_alarm" ? "hier nicht gezählt: Ein Arbeitsunfall geht direkt an die Geschäftsführung" : "gerade nichts offen"}</em></button>
        {an && <div className="vpr-dossier"><p className="vp-satz"><b>Geht an: </b>{w.reagieren.map((p) => PROFIL_NAME[p] || p).join(", ")}</p>
          {w.prueft.length > 0 && <p className="vp-satz"><b>Prüft mit: </b>{w.prueft.map((p) => PROFIL_NAME[p] || p).join(", ")}</p>}
          <p className="vp-satz"><b>Erledigt, wenn: </b>{w.abschluss}</p></div>}
      </li>; })}</ul></details>;
}

const HALT = { fertig: "erledigt", jetzt: "jetzt dran", danach: "danach" };
function Schritte({ x, k }) {
  return <div className="vpr-dossier"><button type="button" className="pl-kn klein vpr-karte" onClick={() => k.aufKarte(x)}>Auf der Karte zeigen</button>
    <ol className="vp-schritte">{x.schritte.map((s) => <li key={s.code} data-stand={s.stand || ""}><i>{s.nr}</i><span><b>{s.text}</b>
      <em>{[s.wer.length ? s.wer.map((p) => PROFIL_NAME[p] || p).join(", ") : x.eroeffner ? PROFIL_NAME[x.eroeffner] || x.eroeffner : "wer die Kette startet", s.stand ? HALT[s.stand] : null].filter(Boolean).join(" · ")}</em></span></li>)}</ol></div>;
}
const wartet = (x) => (x.ungelesen ? "Antwort nicht gelesen" : x.werText ? `wartet auf ${x.werText}` : "wartet");
function KettenZeile({ x, k }) {
  const id = `kl:${x.id}`, an = k.wahl === id;
  return <li className={an ? "vp-v an" : "vp-v"} data-kette={x.id}><button type="button" className="vp-kopf" aria-expanded={an} onClick={() => k.waehlen(an ? null : id)}>
    <b>{x.titel}</b>{x.wo && <span>{x.wo}</span>}<em>{[`Schritt ${x.jetzt} von ${x.von}: ${x.text}`, x.hakt ? "hakt" : null, wartet(x)].filter(Boolean).join(" · ")}</em></button>{an && <Schritte x={x} k={k} />}</li>;
}
/** Les chaînes de l'app : celles qui courent, puis leur trajet d'étape en étape. */
function Ketten({ k }) {
  const l = k.ketten;
  return <><h4 className="pl-h4">Ketten: Schritt für Schritt</h4>
    {l === undefined ? <p className="vp-satz">Wird gelesen …</p> : l === null ? <p className="vp-satz">Laufende Ketten: nicht gelesen.</p>
      : !l.length ? <p className="vp-satz">Gerade läuft keine Kette.</p> : <ul className="vp-liste">{l.slice(0, 8).map((x) => <KettenZeile key={x.id} x={x} k={k} />)}</ul>}
    {l && l.length > 8 && <p className="vp-satz">{n(l.length - 8, "weitere Kette läuft", "weitere Ketten laufen")}.</p>}
    <details className="vp-wege vp-ketten" open={k.kettenOffen} onToggle={(e) => k.kettenSetzen(e.currentTarget.open)}><summary>{`Alle ${KETTEN.length} Ketten: Wer gibt an wen weiter?`}</summary>
      <ul className="vp-liste">{KETTEN.map((x) => { const id = `kw:${x.code}`, an = k.wahl === id, z = l ? l.filter((y) => y.code === x.code).length : null;
        return <li key={x.code} className={an ? "vp-v an" : "vp-v"} data-kette-weg={x.code}><button type="button" className="vp-kopf" aria-expanded={an} onClick={() => k.waehlen(an ? null : id)}><b>{x.titel}</b><em>{`${x.schritte.length} Schritte · ${z == null ? "nicht gelesen" : z ? `${z} ${z === 1 ? "läuft" : "laufen"}` : "läuft gerade nicht"}`}</em></button>{an && <Schritte x={x} k={k} />}</li>; })}</ul></details></>;
}
const KETTE_EBEN = { "kette-neu": "Kette gestartet", "kette-weiter": "Kette geht weiter", "kette-fertig": "Kette fertig", "kette-abbruch": "Kette abgebrochen", wahl: "Auf der Karte" };
function EbenKette({ e, k }) {
  const x = e.kette, fertig = e.art === "kette-fertig" || e.art === "kette-abbruch";
  return <div className="vp-eben" role="status" data-art={e.art === "kette-fertig" ? "erledigt" : "kette"}><p><b>{`${KETTE_EBEN[e.art]}: ${e.titel}`}</b>
    {!fertig && x.jetzt && <span>{[x.wo, `Schritt ${x.jetzt} von ${x.von}: ${x.text}`, wartet(x)].filter(Boolean).join(" · ")}</span>}</p>
    <div>{!fertig && <button type="button" className="pl-kn klein" onClick={() => k.oeffnen(x.id ? `kl:${x.id}` : `kw:${x.code}`)}>Kette öffnen</button>}<button type="button" className="pl-kn klein leise" onClick={() => k.ebenZu()}>Schließen</button></div></div>;
}

/** Dans la fiche d'un bâtiment : ce qui y arrive en ce moment. Rien → rien (la fiche d'hier). */
export function ImHaus({ k, id }) {
  const l = k.stand ? k.stand.vorgaenge.filter((v) => id === "rk.stoerung" || v.ursachen.some((u) => u.ort === id) || v.profile.some((p) => p.ort === id)) : [];
  const ketten = (k.ketten || []).filter((x) => x.wer.some((p) => `prof.${p}` === id));
  if (!l.length && !ketten.length) return null;
  return <section className="vp" aria-label="Kommt gerade hier an">{ketten.length > 0 && <><h4 className="pl-h4">Ketten warten hier</h4><ul className="vp-liste">{ketten.slice(0, 6).map((x) => <KettenZeile key={x.id} x={x} k={k} />)}</ul></>}
    {l.length > 0 && <><h4 className="pl-h4">{id === "rk.stoerung" ? "Gerade offen" : "Kommt gerade hier an"}</h4><Liste l={l} k={k} /></>}</section>;
}

/** Au moment du fait, sur la ville. */
export function Eben({ k }) {
  const e = k.eben; if (!e) return null;
  if (e.art === "gezaehlt") return <div className="vp-eben" role="status" data-art="gezaehlt"><p><b>{`Inzwischen: ${n(e.n, "neue Änderung", "neue Änderungen")}`}</b><span>{`Die Karte zeigt gerade „${e.modus}“. Zurück bei „Jetzt“ siehst du sie.`}</span></p></div>;
  if (e.kette) return <EbenKette e={e} k={k} />;
  const wen = e.v ? e.v.profile.filter((p) => p.rolle !== "prueft").map((p) => p.name) : [];
  const leer = e.v && e.art !== "erledigt" ? e.v.schichten.find((s) => !s.vorbei && s.ersatz != null) : null, ersatz = leer && k.ersatzObjekt(leer) ? leer : null, stunden = e.v && e.v.minuten ? `${stundenText(e.v.minuten)} gefährdet` : null;
  return <div className="vp-eben" role="status" data-art={e.art} data-stufe={k.stufe}>
    <p><b>{e.art === "wahl" ? "Auf der Karte" : e.art === "inzwischen" ? "Inzwischen passiert" : e.art === "erledigt" ? "Erledigt" : e.art === "dazu" ? "Kommt dazu" : "Gerade passiert"}{`: ${e.titel}`}</b>
      {e.art === "erledigt" && <span>{[e.v.wo, e.offen ? `noch offen: ${e.v.titel}` : null, e.offen && stunden ? `weiter ${stunden}` : null, e.mehr ? `und ${e.mehr} weitere erledigt` : null].filter(Boolean).join(" · ")}</span>}
      {e.art !== "erledigt" && <span>{[e.uhr, e.v.wo, stunden].filter(Boolean).join(" · ")}</span>}
      {e.art !== "erledigt" && <span>{[wen.length ? `geht an ${wen.join(", ")}` : null, e.mehr ? `und ${n(e.mehr, "weiterer Vorfall", "weitere Vorfälle")}` : null].filter(Boolean).join(" · ")}</span>}</p>
    <div>{ersatz && <button type="button" className={k.stufe < 3 ? "pl-kn klein vp-haupt" : "pl-kn klein haupt vp-haupt"} onClick={() => k.ersatz(e.v, ersatz)}>Ersatz prüfen</button>}
      {(e.art !== "erledigt" || e.offen) && <button type="button" className="pl-kn klein" onClick={() => k.oeffnen(e.v.id)}>Dossier öffnen</button>}
      <button type="button" className="pl-kn klein leise" onClick={() => k.ebenZu()}>Schließen</button></div>
  </div>;
}
