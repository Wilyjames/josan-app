// ============================================================
//  VILLE-FRISTEN — « Was abläuft » : les options encore ouvertes, chacune avec son heure limite de décision ET son départ physique.
//  Trié par urgence ; toucher une ligne ouvre le pourquoi, ce qui arrive après, le calcul, et les gestes de l'app (hand/).
// ============================================================
import { useState, useSyncExternalStore } from "react";
import { Knopf, Gesten, Werte, Laden, Fehler, Zeichen } from "../design/Bauteile.jsx";
import { wegFuer } from "./rechte.js";
import HandGesten from "../hand/HandGesten.jsx";
import HandUebernehmen from "../hand/HandUebernehmen.jsx";
import { BescheidTeil, NeuesTeil, UeberfluessigTeil } from "./BescheidTeil.jsx";
import { DROLE_LABEL } from "../../../../../lib/roles.js";
import { ANNAHMEN } from "./optionen.js";
import { wannText, dauerText, txt } from "./zeit.js";

const ZEIGEN = 5, ZEIGEN_HAUS = 3, ja = () => true;
const useBestand = (b) => useSyncExternalStore(b.abonnieren, b.jetzt, b.jetzt);
const FELDER = [["freigabeMin", "Freigabe"], ["vorbereitungMin", "Vorbereitung"], ["fahrtMin", "Fahrt, wenn nicht gelesen"], ["reserveMin", "Reserve"]];

function Annahmen({ bestand, werte }) {
  return (
    <details className="vf-mehr"><summary>Annahmen für die Rechnung</summary>
      <p className="vf-leise">Zeiten in Minuten, die die App nicht kennt. Sie gelten nur auf diesem Gerät und ändern keinen Plan.</p>
      <div className="vf-felder">{FELDER.map(([k, name]) => <label key={k} className="vf-feld">{name} (Min.)<input type="text" inputMode="numeric" autoComplete="off" defaultValue={werte[k] ?? ""} placeholder={ANNAHMEN[k] == null ? "nicht abgezogen" : String(ANNAHMEN[k])}
        onBlur={(e) => { const t = txt(e.target.value), n = Number(t); if (t === "" || (Number.isInteger(n) && n >= 0 && n <= 1440)) bestand.annehmen({ [k]: t === "" ? undefined : n }); else e.target.value = werte[k] ?? ""; }} /></label>)}</div>
    </details>
  );
}

const nameVon = (o) => [o.person || (o.typ === "schicht" ? "Freier Posten" : o.name), ""].filter(Boolean).join("");
function Taten({ z, stadt }) {
  const [geste, setGeste] = useState(null), fertig = () => stadt.bestand.lesen();
  const weg = wegFuer(z, stadt.profil()), [nein, setNein] = useState(false);
  const frei = z.art === "ersatz" && z.objekte.some((o) => !o.person);
  if (geste) return <HandUebernehmen eingebettet titel={geste.name} aktionen={[{ id: "frist", ...geste.aktion }]} onFertig={fertig} onZu={() => setGeste(null)} />;
  return (
    <>
      {(z.gesten || []).length ? <Gesten>{z.gesten.map((g) => <Knopf key={g.name} art="haupt" onClick={() => setGeste(g)}>{g.name}</Knopf>)}</Gesten> : null}
      {z.objekte.filter((o) => o.typ !== "schicht" || o.person).map((o, i) => <div key={`${o.id}|${i}`} className="vf-objekt">{stadt.namen() ? <strong>{nameVon(o)}</strong> : null}<HandGesten objekt={o} an={ja} onFertig={fertig} /></div>)}
      {frei ? <p className="vf-leise">Einen freien Posten besetzt du im Wochenplan.</p> : null}
      <Gesten>{weg ? <Knopf onClick={() => { if (stadt.ziel(weg.ziel) === false) setNein(true); }}>{weg.wort} öffnen</Knopf> : null}{z.baustelle && stadt.hausVon(z.baustelle) && !stadt.amHaus ? <Knopf onClick={() => stadt.zeigen(z.baustelle)}>Baustelle zeigen</Knopf> : null}</Gesten>
      {nein ? <p className="vf-leise" role="status">Dieser Schirm ist für dein Profil nicht offen.</p> : null}
    </>
  );
}

function Option({ z, offen, onAuf, stadt, stand }) {
  const g = z.entscheidenBis, l = z.losgehen;
  return (
    <li data-vf-option={z.art}>
      <button type="button" className="vf-z" data-zustand={z.geregelt ? "geregelt" : z.zustand} aria-expanded={offen} onClick={onAuf}>
        <Zeichen zustand={z.geregelt ? "ok" : z.zustand === "dringend" ? "spaet" : z.zustand === "abgelaufen" ? "blockiert" : z.zustand === "zu_pruefen" ? "ungelesen" : "neutral"} />
        <span><b>{z.titel}</b>
          <span>{g.minute == null ? "Keine Uhrzeit im Plan" : z.zustand === "abgelaufen" ? `Entscheiden ging bis ${g.text}` : `Entscheiden bis ${g.text}`}</span>
          <span className="vf-rest">{z.geregelt ? "Steht nicht mehr aus" : g.minute == null ? "Grenze nicht berechenbar" : g.rest}</span></span>
      </button>
      {offen ? <div className="vf-innen">
        <p>{z.warum}.</p>
        <Werte paare={[["Entscheiden bis", g.minute == null ? null : g.text], ...(l ? [["Losgehen bis", l.text], ["Abfahrt", l.abfahrt || (stand.gelesen.fahrten ? "keine Fahrt eingetragen" : null)]] : []), ...(z.dienst ? [["Dienst", z.dienst.text.replace(/^Dienst /, "")]] : []), ...(z.baustelle ? [["Baustelle", z.baustelle]] : []), ["Zuständig", DROLE_LABEL[z.wer] || z.wer]]} />
        <p>{z.danach}</p>
        <p className="vf-leise">Gerechnet mit: {z.gerechnet.join(" · ")}.{z.gleich ? " Ohne Freigabezeit sind Entscheiden und Losgehen dieselbe Uhrzeit." : ""}</p>
        <Taten z={z} stadt={stadt} />
        {z.geregelt ? null : <BescheidTeil z={z} stadt={stadt} todos={stand.todos} />}
      </div> : null}
    </li>
  );
}

/** La ligne réglée garde sa place dans l'ordre des heures. */
const reihenMit = (l, z) => { if (!z) return l; const i = l.findIndex((x) => x.entscheidenBis.minute > z.entscheidenBis.minute); return i < 0 ? [...l, z] : [...l.slice(0, i), z, ...l.slice(i)]; };

/** `nur` : le nom d'une Baustelle (fiche bau.*) ; absent : toute la ville (Überblick). */
export function OptionenAnsicht({ stadt, nur = null }) {
  const w = useBestand(stadt.bestand), [offen, setOffen] = useState(null), [alle, setAlle] = useState(false);
  const kopf = (n, unter) => <div className="vf-kopf"><h3>Was abläuft{n == null ? "" : ` · ${n}`}</h3>{unter ? <span className="psd-quelle">{unter}</span> : null}</div>;
  if (w.fehler) return <section className="vf">{kopf()}<Fehler titel={w.fehler}><Knopf onClick={() => stadt.bestand.lesen()}>Neu lesen</Knopf></Fehler></section>;
  if (w.laedt || !w.optionen) return <section className="vf">{kopf()}<Laden>Fristen werden gelesen …</Laden></section>;
  const o = w.optionen, s = w.stand, hier = (l) => (nur == null ? l : l.filter((z) => z.baustelle && z.baustelle.toLowerCase() === nur.toLowerCase()));
  const Z = hier(o.zeilen), max = nur == null ? ZEIGEN : ZEIGEN_HAUS, zeigen = alle ? Z : Z.slice(0, max), weg = hier(o.abgelaufen), ohne = hier(o.ohneUhrzeit), dringend = Z.filter((z) => z.zustand === "dringend").length;
  const st = { ...stadt, amHaus: nur != null }, reihe = (z) => <Option key={z.id} z={z} stand={s} stadt={st} offen={!!offen && offen.id === z.id} onAuf={() => setOffen(offen && offen.id === z.id ? null : z)} />;
  // la ligne ouverte reste, même quand le geste vient de la régler : son résultat et « Rückgängig » ne disparaissent pas sous le doigt
  const weg0 = offen && ![...o.zeilen, ...o.abgelaufen, ...o.ohneUhrzeit].some((z) => z.id === offen.id) ? { ...offen, geregelt: true } : null;
  return (
    <section className="vf" data-vf="optionen" aria-label="Was abläuft">
      {kopf(o.gelesen ? Z.length : null, `Stand ${wannText(s.jetzt, s.jetzt)}`)}
      {!o.gelesen ? <p className="vf-satz">Wochenplan: nicht gelesen. Ohne ihn gibt es hier keine Fristen.</p>
        : Z.length ? <p className="vf-satz">{dringend ? `${dringend} ${dringend === 1 ? "Lösung geht" : "Lösungen gehen"} in den nächsten 24 Stunden verloren.` : "In den nächsten 24 Stunden geht keine Lösung verloren."}</p>
          : <p className="vf-satz">{nur ? "Auf dieser Baustelle läuft gerade nichts ab." : "In den nächsten 14 Tagen läuft nichts ab."}</p>}
      {nur == null && w.neues ? <NeuesTeil neues={w.neues} onZeigen={(id) => { const z = o.zeilen.find((x) => x.id === id); setAlle(true); if (z) setOffen(z); }} onGesehen={() => stadt.bestand.gesehen()} /> : null}
      {nur == null ? <UeberfluessigTeil optionen={o} todos={s.todos} onFertig={() => stadt.bestand.lesen()} /> : null}
      {Z.length || weg0 ? <ul className="vf-liste">{reihenMit(zeigen, weg0).map(reihe)}</ul> : null}
      {Z.length > max ? <Gesten><Knopf art="still" onClick={() => setAlle(!alle)}>{alle ? "Weniger zeigen" : `Alle ${Z.length} zeigen`}</Knopf></Gesten> : null}
      {weg.length ? <details className="vf-mehr"><summary>Zu spät · {weg.length}</summary><p className="vf-leise">Diese Grenze ist vorbei. Hier geht es nur noch mit einer anderen Lösung.</p><ul className="vf-liste">{weg.map(reihe)}</ul></details> : null}
      {ohne.length ? <details className="vf-mehr"><summary>Ohne Uhrzeit im Plan · {ohne.length}</summary><ul className="vf-liste">{ohne.map(reihe)}</ul></details> : null}
      {nur == null ? <Annahmen bestand={stadt.bestand} werte={w.annahmen} /> : null}
      {o.nichtGelesen.length ? <p className="vf-leise">Nicht gelesen: {o.nichtGelesen.join(", ")}. Was dort abläuft, fehlt in dieser Liste.</p> : null}
      {o.verborgen.length ? <p className="vf-leise">Dein Profil sieht diese Bereiche nicht: {o.verborgen.join(", ")}. Was dort abläuft, steht nicht in dieser Liste.</p> : null}
      <p className="vf-leise">Aus {o.verborgen.length ? "den Bereichen" : "Wochenplan, Fahrten, Unterkunft, Nachweisen und Fuhrpark"} der App{Number.isInteger(s.gelesenAm) ? `, gelesen ${wannText(s.gelesenAm, s.jetzt)}` : ""}.{w.annahmen.vorbereitungMin ? ` Vorbereitung ${dauerText(w.annahmen.vorbereitungMin)} ist eine Annahme.` : ""}</p>
    </section>
  );
}
