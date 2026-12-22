// ============================================================
//  PLANSPIEL 1222 · VILLE-PROPAGATION — ce qu'on lit à côté de la carte. Le dessin principal reste la VILLE : toucher un incident
//  allume ses traits. Ici : le dossier touché (ses causes, ses Schichten, qui est touché, quand c'est fini), jamais un nom.
// ============================================================
import { stundenText } from "./modell.js";
import { WEGE, PROFIL_NAME } from "./orte.js";

const n = (x, eins, viele) => `${x} ${x === 1 ? eins : viele}`;
const ROLLE = { handelt: "handelt", reagiert: "wird informiert", prueft: "prüft mit" };
const STAND = { neu: "noch nicht gelesen", gelesen: "gelesen", uebernommen: "übernommen", ausgefuehrt: "ausgeführt", ergebnis_geprueft: "Ergebnis geprüft" };

function Dossier({ v, k }) {
  const S = v.vorbei ? v.schichten : v.schichten.filter((s) => !s.vorbei), mehr = S.length - 6, alt = v.schichten.length - S.length;
  return <div className="vp-dossier">
    <button type="button" className="pl-kn klein vp-karte" onClick={() => k.aufKarte(v)}>Auf der Karte zeigen</button>
    {v.ursachen.length > 1 && <p className="vp-satz">{`Ein Dossier, ${v.ursachen.length} Ursachen: ${v.ursachen.map((u) => u.titel).join(", ")}.`}</p>}
    <h5>Wen es trifft</h5>
    <ul className="vp-wen">{v.profile.map((p) => <li key={p.id} data-rolle={p.rolle}>
      {p.ort ? <button type="button" onClick={() => k.geh(p.ort)}>{p.name}</button> : <b>{p.name}</b>}<span>{ROLLE[p.rolle]}{p.zustand ? ` · ${STAND[p.zustand]}` : ""}</span></li>)}</ul>
    {v.schichten.length > 0 && <><h5>Betroffene Schichten</h5>
      <ul className="vp-schichten">{S.slice(0, 6).map((s) => <li key={s.id}>{s.baustelle && s.baustelle !== "—" ? <b>{s.baustelle}</b> : null}<span>{s.zeit}{s.ersatz == null ? "" : s.ersatz ? " · Ersatz ist möglich" : " · kein Ersatz gefunden"}</span></li>)}</ul>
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

/** En tête de « Was läuft? » : les incidents ouverts, puis les 17 chemins. */
export function Laeuft({ k }) {
  const s = k.stand;
  return <section className="vp" aria-label="Was daraus folgt">
    <h4 className="pl-h4">Was daraus folgt</h4>
    {s === undefined ? <p className="vp-satz">Wird gerechnet …</p> : s === null ? <p className="vp-satz">Nicht gelesen.</p>
      : !s.vorgaenge.length ? <p className="vp-satz">Diese Woche ist kein Vorfall mit Folgen offen.</p>
        : <><p className="vp-satz">{`${n(s.vorgaenge.length, "Vorfall", "Vorfälle")} offen. Antippen: Die Karte zeigt, wen es trifft.`}</p><Liste l={s.vorgaenge} k={k} /></>}
    {s && !k.faktenGelesen && <p className="vp-satz">Die Meldungen aus der App sind nicht gelesen: Hier stehen nur Vorfälle aus dem Plan.</p>}
    {s && k.fehlt && k.fehlt.length > 0 && <p className="vp-satz">Nicht gelesen: {k.fehlt.join(", ")}. Vorfälle daraus fehlen hier.</p>}
    <Wege k={k} />
  </section>;
}

function Wege({ k }) {
  const l = WEGE.filter((w) => !w.geld || k.geld);
  return <details className="vp-wege" open={k.wegeOffen} onToggle={(e) => k.wegeSetzen(e.currentTarget.open)}><summary>{`Alle ${l.length} Wege: Was löst was aus?`}</summary>
    <ul className="vp-liste">{l.map((w) => { const id = `weg:${w.typ}`, an = k.wahl === id, offen = k.stand ? k.stand.jeTyp[w.typ] || 0 : null;
      return <li key={w.typ} className={an ? "vp-v an" : "vp-v"} data-weg={w.typ}>
        <button type="button" className="vp-kopf" aria-expanded={an} onClick={() => k.waehlen(an ? null : id)}><b>{w.titel}</b><em>{offen == null ? "nicht gelesen" : offen ? `${offen} offen` : "gerade nichts offen"}</em></button>
        {an && <div className="vp-dossier"><p className="vp-satz"><b>Geht an: </b>{w.reagieren.map((p) => PROFIL_NAME[p] || p).join(", ")}</p>
          {w.prueft.length > 0 && <p className="vp-satz"><b>Prüft mit: </b>{w.prueft.map((p) => PROFIL_NAME[p] || p).join(", ")}</p>}
          <p className="vp-satz"><b>Erledigt, wenn: </b>{w.abschluss}</p></div>}
      </li>; })}</ul></details>;
}

/** Dans la fiche d'un bâtiment : ce qui y arrive en ce moment. Rien → rien (la fiche d'hier). */
export function ImHaus({ k, id }) {
  const l = k.stand ? k.stand.vorgaenge.filter((v) => id === "rk.stoerung" || v.ursachen.some((u) => u.ort === id) || v.profile.some((p) => p.ort === id)) : [];
  if (!l.length) return null;
  return <section className="vp" aria-label="Kommt gerade hier an"><h4 className="pl-h4">{id === "rk.stoerung" ? "Gerade offen" : "Kommt gerade hier an"}</h4><Liste l={l} k={k} /></section>;
}

/** Au moment du fait, sur la ville. */
export function Eben({ k }) {
  const e = k.eben; if (!e) return null;
  const wen = e.v ? e.v.profile.filter((p) => p.rolle !== "prueft").map((p) => p.name) : [];
  return <div className="vp-eben" role="status" data-art={e.art}>
    <p><b>{e.art === "wahl" ? "Auf der Karte" : e.art === "erledigt" ? "Erledigt" : e.art === "dazu" ? "Kommt dazu" : "Gerade passiert"}{`: ${e.titel}`}</b>
      {e.art !== "erledigt" && <span>{[e.v.wo, wen.length ? `geht an ${wen.join(", ")}` : null, e.mehr ? `und ${n(e.mehr, "weiterer Vorfall", "weitere Vorfälle")}` : null].filter(Boolean).join(" · ")}</span>}</p>
    <div>{e.art !== "erledigt" && <button type="button" className="pl-kn klein" onClick={() => k.oeffnen(e.v.id)}>Dossier öffnen</button>}
      <button type="button" className="pl-kn klein leise" onClick={() => k.ebenZu()}>Schließen</button></div>
  </div>;
}
