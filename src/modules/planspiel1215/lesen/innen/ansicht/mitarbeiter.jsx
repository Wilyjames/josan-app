// PLANSPIEL-3 · 18.12.2026 — LOT 11 : vue spéciale MITARBEITER (sortie de lesenInnenMitarbeiter).
// La semaine de la personne (Schichten, Baustellen), ses Anträge (jamais de paie : le lecteur les retire), son Unterkunft
// (période seulement, jamais le lieu), sa Fahrgemeinschaft. Absence : « abwesend », jamais le motif.
// Lecture seule. Clé planspiel:innen_ansicht_1218 (AUS), lue par l'hôte.
import InnenAnsicht from "./InnenAnsicht.jsx";
import { MitarbeiterListen, listenAn } from "./listen1220.jsx";   // PS-C6 1220 (fix:planspiel_innen_listen_1220, AUS : rien de plus)
import { pfadOder, SPEZIAL_CSS, wochenTage, kwText, zeitraum, tagKurz, liste, gelesen, NICHT_GELESEN } from "./_spezial.js";

const ROLLE = { fahrer: "Fahrer", mitfahrer: "Mitfahrer" };

function Abschnitt({ titel, wert, leer, children }) {
  return (
    <div className="p3a-karte">
      <h4>{titel}</h4>
      {!gelesen(wert) ? <span className="p3a-leise">{NICHT_GELESEN}</span> : liste(wert).length === 0 ? <span className="p3a-leise">{leer}</span> : children}
    </div>
  );
}

/** La semaine d'une personne : 7 jours, puis Anträge, Unterkunft, Fahrgemeinschaft. */
export function MitarbeiterWoche({ ma, kw, heute }) {
  const tage = wochenTage(kw);
  const schichten = ma.schichten;
  return (
    <div className="p3a" data-teil="mitarbeiter-woche">
      <style>{SPEZIAL_CSS}</style>
      <h3>{ma.anzeige || "Mitarbeiter"} · {kwText(kw)}</h3>
      {ma.link || ma.planLink ? (
        <p className="p3a-leise">
          {ma.link ? <a href={ma.link}>Bestätigungen</a> : null}{ma.link && ma.planLink ? " · " : null}{ma.planLink ? <a href={ma.planLink}>Wochenplan</a> : null}
        </p>
      ) : null}
      {!gelesen(schichten) ? <p className="p3a-leise">Schichten: {NICHT_GELESEN}</p> : (
        <div className="p3a-frise">
          {tage.map((t) => {
            const am = liste(schichten).filter((s) => s.datum === t.datum);
            return (
              <section className="p3a-tag" key={t.datum} data-heute={t.datum === heute ? "ja" : "nein"} aria-label={t.text}>
                <div className="p3a-tagkopf"><span>{t.text}</span></div>
                {am.length === 0 ? <span className="p3a-leise">keine Schicht</span> : am.map((s, i) => (
                  <div className="p3a-schicht" key={i}>
                    {s.abwesend ? <span className="p3a-zust" data-z="abwesend">abwesend</span> : <span>{s.baustelle || "Baustelle"}</span>}
                    {s.von || s.bis ? <div className="p3a-leise">{s.von || "—"}–{s.bis || "—"}</div> : null}
                  </div>
                ))}
              </section>
            );
          })}
        </div>
      )}
      <div className="p3a-karten">
        <Abschnitt titel="Baustellen" wert={ma.baustellen} leer={`keine in ${kwText(kw)}`}>
          <ul>{liste(ma.baustellen).map((b, i) => <li key={i}>{b}</li>)}</ul>
        </Abschnitt>
        <Abschnitt titel="Anträge" wert={ma.antraege} leer="keine offenen">
          <ul>{liste(ma.antraege).map((a, i) => (
            <li key={i}>{a.art || "Antrag"} · <span className="p3a-leise">{a.status || "—"}{a.datum ? ` · ${tagKurz(a.datum)}` : ""}</span></li>
          ))}</ul>
        </Abschnitt>
        <Abschnitt titel="Unterkunft" wert={ma.unterkunft} leer="keine">
          <ul>{liste(ma.unterkunft).map((u, i) => <li key={i}>{zeitraum(u.von, u.bis)}{u.belegt ? " · belegt" : ""}</li>)}</ul>
        </Abschnitt>
        <Abschnitt titel="Fahrgemeinschaft" wert={ma.fahrgemeinschaft} leer="keine">
          <ul>{liste(ma.fahrgemeinschaft).map((f, i) => <li key={i}>{tagKurz(f.datum)} · {ROLLE[f.rolle] || "dabei"}</li>)}</ul>
        </Abschnitt>
        {listenAn() ? <MitarbeiterListen ma={ma} kw={kw} /> : null}
      </div>
    </div>
  );
}

const istMa = (o) => o && typeof o === "object" && "anzeige" in o && ("schichten" in o || "antraege" in o);

/** La vue Mitarbeiter complète : InnenAnsicht (PLANSPIEL-2), chaque personne rendue par MitarbeiterWoche. */
export default function MitarbeiterAnsicht(props) {
  const { innen } = props;
  const kw = innen && innen.kw;
  const heute = innen && innen.stand && typeof innen.stand === "object" ? innen.stand.heute : null;
  const objektRender = (o, ctx) => (istMa(o) ? <MitarbeiterWoche ma={o} kw={kw} heute={heute} /> : props.objektRender ? props.objektRender(o, ctx) : null);
  return <InnenAnsicht {...props} pfad={pfadOder(props, "mitarbeiter")} objektRender={objektRender} />;
}
