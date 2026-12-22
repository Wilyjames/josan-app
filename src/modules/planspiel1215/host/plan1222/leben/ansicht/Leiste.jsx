// PLANSPIEL · PLAN 1222 · LEBEN — la ligne du mode, près de l'heure : quel mode, quelle heure, ce qui vient de changer, et trois gestes.
// Tout ce qu'un mouvement dit se lit aussi ici, sans animation, sans survol et sans couleur.
import { useState } from "react";
import { nachgeholtText } from "../gedaechtnis.js";
import { uhrText } from "../fakten.js";

const viele = (n, eins, mehr) => `${n} ${n === 1 ? eins : mehr}`;

/** Le destinataire, seulement quand la phrase ne le dit pas déjà. */
const an = (f) => (f.nachText && !f.vorgang ? ` → ${f.nachText}` : "");
function Fakt({ f }) { return <><b>{f.text}</b>{an(f)}, {f.wann}</>; }

/** Ce que la ligne dit en « Jetzt », du plus grave au plus calme. */
function JetztText({ S, folge }) {
  if (S.nachgeholt) return <>{nachgeholtText(S.nachgeholt)}</>;
  if (folge && folge.punkt) return <>Du folgst: <b>{folge.punkt.name}</b>, {folge.punkt.schritt.titel} bei {folge.punkt.traeger.name}{folge.punkt.motive.length ? `, ${folge.punkt.motive[0].titel}` : ""}</>;
  if (folge && folge.fertig) return <>Du folgst: <b>{folge.fertig.name}</b>, beendet</>;
  if (S.letzte) return <Fakt f={S.letzte} />;
  return <>Keine neue Änderung, seit die Stadt offen ist</>;
}

export function Leiste({ lage, S, folge, alarme, handeln }) {
  const [auf, setzen] = useState(null), [mehr, mehrSetzen] = useState(false);
  const aus = lage.ruhe && S.unterbrochen, um = (x) => setzen(auf === x ? null : x);
  const ziel = folge && folge.punkt ? folge.punkt.id : S.letzte && S.letzte.vorgang;
  const zeit = lage.ruhe ? (aus ? (aus.stand ? `Stand ${uhrText(aus.stand)} Uhr` : "Stand nicht gelesen") : S.gelesenAm ? `${uhrText(S.gelesenAm)} Uhr` : "wird gelesen") : lage.uhr || lage.titel || "";
  return (
    <div className="pl-modus" data-modus={lage.id} data-quelle={lage.quelle || undefined} data-aus={aus ? "" : undefined} data-offen={mehr ? "" : undefined} onKeyDown={(e) => { if (e.key === "Escape" && auf) { e.stopPropagation(); setzen(null); } }}>
      <div className="plm-zeile" role="group" aria-label="Was die Stadt gerade zeigt">
        <span className="plm-modus"><i aria-hidden="true">{aus ? "▲" : lage.zeichen}</i>{aus ? "Unterbrochen" : lage.name}<span>{zeit}</span></span>
        <p className="plm-text" role="status" aria-live="polite">{aus ? "Neue Änderungen fehlen, bis die Verbindung wieder da ist" : lage.ruhe ? <JetztText S={S} folge={folge} />
          : <>{lage.titel && lage.uhr ? <b>{lage.titel}. </b> : null}{lage.satz}{S.wartend ? ` ${viele(S.wartend, "neue Änderung", "neue Änderungen")} in „Jetzt“.` : ""}</>}</p>
        {alarme.length ? <button type="button" className="plm-alarm" onClick={() => handeln.oeffnen(alarme[0].id)}>{viele(alarme.length, "Notfall", "Notfälle")} offen</button> : null}
        {lage.ruhe ? <>
          <button type="button" className="plm-mehr" aria-expanded={mehr} onClick={() => { mehrSetzen(!mehr); setzen(null); }}>Mehr</button>
          <span className="plm-gesten">
            <button type="button" aria-expanded={auf === "letzte"} onClick={() => um("letzte")}>Letzte Änderung</button>
            <button type="button" aria-expanded={auf === "warum"} onClick={() => um("warum")}>Warum?</button>
            {folge ? <button type="button" aria-pressed="true" onClick={() => handeln.folgen(null)}>Nicht mehr folgen</button>
              : <button type="button" aria-expanded={ziel ? undefined : auf === "folgen"} onClick={() => (ziel ? handeln.folgen(ziel) : um("folgen"))}>Diesem Vorgang folgen</button>}
          </span></>
          : lage.kannBeenden && lage.quelle !== "woche" ? <button type="button" onClick={handeln.zurueck}>Zurück zu Jetzt</button> : null}
      </div>
      {auf && lage.ruhe ? <div className="plm-blatt">{auf === "letzte" ? <Letzte S={S} handeln={handeln} /> : auf === "warum" ? <Warum S={S} folge={folge} handeln={handeln} /> : <Folgen S={S} folgen={(id) => { handeln.folgen(id); setzen(null); }} />}</div> : null}
    </div>
  );
}

function Letzte({ S, handeln }) {
  if (!S.liste.length) return <><h3>Letzte Änderung</h3><p>Seit die Stadt offen ist, hat sich nichts geändert.{S.gelesenAm ? ` Zuletzt gelesen um ${uhrText(S.gelesenAm)} Uhr.` : ""}</p></>;
  const n = S.liste.reduce((a, f) => a + f.anzahl, 0);
  return <><h3>{viele(n, "Änderung", "Änderungen")}, seit die Stadt offen ist</h3>
    <ul>{S.liste.map((f) => <li key={f.id}><button type="button" onClick={() => handeln.nochmal(f)}><span>{f.text}{an(f)}</span><small>{f.wann}</small></button>
      {f.anzahl > 1 ? <details><summary>Einzeln ansehen</summary><ul>{f.teile.map((t) => <li key={t.id}><button type="button" onClick={() => handeln.nochmal({ ...t, anzahl: 1, teile: [t] })}><span>{t.text}</span><small>{t.wann}</small></button></li>)}</ul></details> : null}</li>)}</ul>
    <p>Ein Klick zeigt die Änderung noch einmal auf der Karte, mit hohlem Zeichen.</p></>;
}

function Warum({ S, folge, handeln }) {
  const p = folge && folge.punkt, f = p ? null : S.letzte;
  if (!p && !f) return <><h3>Warum bewegt sich nichts?</h3><p>Die Karte bewegt sich nur bei einer neuen Änderung. Schranke und Uhr bleiben stehen, bis jemand handelt.</p></>;
  return <><h3>{p ? p.name : f.text}</h3>
    <dl>{(p ? [["Schritt", `${p.schritt.position} von ${p.schritt.von}: ${p.schritt.titel}`], ["Zuständig", p.traeger.name], ["Grund", p.motive.length ? p.motive.map((m) => m.text).join(" ") : "Nichts hält den Schritt auf."], ["Frist", p.frist.text], ["Fertig, wenn", p.schritt.ende.text]]
      : [["Wann", f.wann], ["Geht an", f.nachText], ["Grund", f.grund], ["Woher", f.vorgang || f.bereich === "ablauf" ? "Laufende Abläufe der App" : "Verlauf der App"]]).filter((x) => x[1]).map(([a, b]) => [<dt key={a}>{a}</dt>, <dd key={`${a}w`}>{b}</dd>])}</dl>
    {p || f.vorgang ? <div className="plm-fuss"><button type="button" onClick={() => handeln.oeffnen(p ? p.id : f.vorgang)}>Vorgang öffnen</button></div> : null}</>;
}

function Folgen({ S, folgen }) {
  const l = (S.punkte || []).filter((p) => !p.lohn);
  return <><h3>Welchem Vorgang folgen?</h3>{!S.punkte ? <p>Die laufenden Abläufe sind nicht gelesen.</p> : !l.length ? <p>Gerade läuft kein Ablauf.</p>
    : <ul>{l.map((p) => <li key={p.id}><button type="button" onClick={() => folgen(p.id)}><span>{p.name}</span><small>{p.traeger.name}</small></button></li>)}</ul>}</>;
}
