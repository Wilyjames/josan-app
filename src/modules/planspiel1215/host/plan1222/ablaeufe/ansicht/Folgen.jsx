// PLANSPIEL · PLAN 1222 · ABLÄUFE — « Was daraus folgt » : un incident, un dossier, et les traits vers chaque profil touché.
import { Zeichen } from "../../design/Bauteile.jsx";

const schichten = (n) => (n === 1 ? "1 Schicht" : `${n} Schichten`);

export function FolgenBand({ k }) {
  const f = k.folgen;
  return <section className="pab-folgen"><h3>Was daraus folgt</h3>
    {f === undefined ? <p>Wird gerechnet …</p> : !f ? <p>Nicht gelesen.</p> : !f.gruppen.length ? <p>Kein Ausfall mit Folgen in dieser Woche.</p> : <ul className="pab-liste">{f.gruppen.map((g) => (
      <li key={g.typ}><button type="button" className="pab-vorgang pab-folge" onClick={() => k.waehlen(`folge.${g.typ}`)}>
        <span className="pab-name"><Zeichen zustand={g.simuliert ? "probe" : "blockiert"} /> {g.titel}{g.simuliert ? " (Probe)" : ""}</span>
        <span className="pab-lage">{g.anzahl === 1 ? "1 Fall" : `${g.anzahl} Fälle`}{g.schichten ? `, ${schichten(g.schichten)}` : ""}</span>
        <span className="pab-grund">Betrifft {g.profile.map((p) => p.name).join(", ")}</span>
        <span className="pab-std">{g.stundenText}</span>
      </button></li>))}</ul>}
  </section>;
}

/** Le chemin : l'incident, puis chaque profil touché, puis la fin attendue. La carte montre les mêmes traits. */
export function FolgeWeg({ k, typ }) {
  const g = k.folgen && k.folgen.gruppen.find((x) => x.typ === typ);
  if (!g) return <p>Dieser Fall ist nicht mehr offen.</p>;
  const mehr = g.dossiers.length - 6;
  return <div className="pab-fiche">
    <h3>{g.titel}{g.simuliert ? " (Probe)" : ""}</h3>
    <ol className="pab-weg">
      <li data-art="quelle"><b>{g.anzahl === 1 ? "1 Fall" : `${g.anzahl} Fälle`}{g.schichten ? `, ${schichten(g.schichten)}` : ""}</b>{g.stundenText ? <span>{g.stundenText} Schichtzeit im Spiel, jede Schicht einmal gezählt</span> : g.schichten ? <span>Stunden: nicht eindeutig zuordenbar</span> : null}
        <ul>{g.dossiers.slice(0, 6).map((d) => <li key={d.id}>{d.name}{d.stundenText ? `, ${d.stundenText}` : ""}{d.fristText ? <small> bis {d.fristText}</small> : null}</li>)}{mehr > 0 ? <li>und {mehr} weitere</li> : null}</ul></li>
      {g.profile.map((p) => <li key={p.id} data-art="ziel"><b>{p.name}</b><span>muss reagieren</span></li>)}
      <li data-art="ende"><b>Fertig, wenn</b><span>{g.abschluss}</span></li>
    </ol>
    {g.pruefen.length ? <p>Zu prüfen: {g.pruefen.join(", ")}.</p> : null}
  </div>;
}
