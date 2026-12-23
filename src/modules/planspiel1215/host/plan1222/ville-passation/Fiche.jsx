// PLANSPIEL 1222 · ville-passation (K5) — la passation dans la fiche du profil : un bâtiment de cinq pièces (Übergabe → Gelesen →
// Vertretung → Rückgabe → Zurück), les dossiers qui voyagent, et le résumé du retour. Les gestes (écrire, lire et reprendre, rendre)
// sont ceux de l'écran existant UebergabeNotiz, avec ses portes et ses droits.
import { Suspense, useState } from "react"; import { faul } from "../../../../../components/FaulerBildschirm.jsx";
import Raum from "./Raum.jsx";
import Traeger, { Eilt } from "./Traeger.jsx";
import { handAn } from "../hand/fenster.js";
import { heuteIso } from "../../../../../lib/dates.js";
import { NG, bisText, datumText, fuerProfil, rueckText } from "./modell.js";

const Notiz = faul(() => import("../../../../tagesbericht/components/UebergabeNotiz.jsx"), { still: true });
const PHASE = { geplant: "Geplant", laeuft: "Läuft", zurueck: "Zurück" };
const WORT = { fertig: "erledigt", hier: "hier", offen: "kommt noch", fehlt: "fehlt", ungelesen: NG };
const FARBE = { fertig: "#7FF0CC", hier: "#C9B8FF", offen: "#5B7588", fehlt: "#FFD08A", ungelesen: "#5B7588" };
const frist = (d) => (!d.frist ? "ohne Frist" : d.fristLage === "ueberfaellig" ? `überfällig seit ${datumText(d.frist)}` : d.fristLage === "heute" ? "heute fällig" : `bis ${datumText(d.frist)}`);

function Weg({ p }) {
  return (
    <ol className="vp-weg" aria-label="Weg der Übergabe">
      {p.stationen.map((s, i) => (
        <li key={s.titel} data-stand={s.stand} data-nach={s.stand === "fertig" ? "" : undefined} style={{ "--vp": FARBE[s.stand] }}>
          <Raum nr={i + 1} stand={s.stand} zahl={i === 2 ? p.offen : null} dossiers={i === 2 ? p.dossiers || [] : []} letzte={i === 4} /><b>{s.titel}</b><span>{s.text}</span><em className="vp-nur-leser">{WORT[s.stand]}</em>
        </li>
      ))}
    </ol>
  );
}
function Gruppe({ titel, leer, zeilen, wert }) {
  const [auf, setAuf] = useState(false);
  if (zeilen == null) return <p className="vp-zeile"><b>{titel}</b> <span>{NG}</span></p>;
  if (!zeilen.length) return <p className="vp-zeile"><b>{titel}</b> <span>{leer}</span></p>;
  return <div className="vp-gruppe">
    <button type="button" aria-expanded={auf} onClick={() => setAuf(!auf)}><b>{titel}</b><span>{zeilen.length}</span></button>
    {auf ? <ul>{zeilen.map((z) => <li key={z.id}>{wert(z)}</li>)}</ul> : null}
  </div>;
}

function Passation({ p, name, springen }) {
  const zu = p.phase === "zurueck", an = p.an ? name(p.an) : p.an === null ? "niemand" : NG;
  return (
    <article className="vp-pass" data-phase={p.phase} data-vp-karte={p.id}>
      <header><h4>{name(p.von)} → {an}</h4><span className="vp-marke">{PHASE[p.phase]}</span></header>
      <p className="vp-zeit">{p.beginnUnbekannt ? "Heute" : `Ab ${datumText(p.beginn)}`}, {bisText(p)}</p>
      <Eilt p={p} heute={heuteIso()} hand={handAn()} springen={springen} />
      <Traeger p={p} name={name} />
      <div className="vp-haus"><Weg p={p} /></div>
      {p.warnungen.map((w) => <p key={w} className="vp-warn" role="note">{w}</p>)}
      <div className="vp-rueck"><h5>{zu ? "Zurück im Dienst: das ist der Stand" : p.phase === "geplant" ? "Das wird übergeben" : "Stand für die Rückkehr"}</h5><p>{rueckText(p)}</p>
        {p.lohn ? null : <>
          <Gruppe titel="Noch offen" leer="nichts offen" zeilen={p.dossiers} wert={(d) => <><b>{d.name}</b> <span>Schritt {d.nr} von {d.von}: {d.schritt}</span> <span data-eng={d.fristLage === "ueberfaellig" ? "" : undefined}>{frist(d)}</span></>} />
          {p.phase === "geplant" ? null : <>
            <Gruppe titel="In dieser Zeit erledigt" leer="noch nichts" zeilen={p.erledigt} wert={(d) => <><b>{d.name}</b> <span>{d.schritt}</span></>} />
            <Gruppe titel="In dieser Zeit entschieden" leer="noch nichts" zeilen={p.entschieden && p.entschieden.map((d) => ({ ...d, id: d.dossierId }))} wert={(d) => <span>{d.text}</span>} />
          </>}
          {p.ausgeschlossen.map((g) => <p key={g} className="vp-leise">Bleibt außen: {g}.</p>)}
        </>}
      </div>
      {p.an ? <p className="vp-knoepfe"><button type="button" onClick={() => springen(`prof.${p.an}`)}>Zur Vertretung</button><button type="button" onClick={() => springen(`prof.${p.von}`)}>Zum Profil</button></p> : null}
    </article>
  );
}

/** `m` = le modèle ou null (en lecture) ; `profil` = le bâtiment ouvert ; `ich` = le profil connecté. */
export default function PassationFiche({ m, profil, ich, name, springen, notizAn = false, notizNeu, innen = false }) {
  if (!m) return null;
  const l = fuerProfil(m, profil), meine = ich === profil && notizAn;
  if (!l.length && !meine) return null;
  return (
    <section className={innen ? "vp-etage" : "vp"} aria-label="Übergabe und Rückkehr" data-vp-fiche={profil}>
      <h3>Übergabe und Rückkehr</h3>
      {l.length ? l.map((p) => <Passation key={p.id} p={p} name={name} springen={springen} />) : <p className="vp-leise">Keine Abwesenheit in den nächsten vier Wochen.</p>}
      {meine ? <div className="vp-notiz" onBlur={notizNeu} onClick={notizNeu}><Suspense fallback={null}><Notiz /></Suspense></div> : null}
      {m.ungelesen.length ? <p className="vp-leise">Nicht gelesen: {m.ungelesen.join(", ")}.</p> : null}
    </section>
  );
}
