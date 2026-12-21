// PLANSPIEL-3 · 18.12.2026 — LOT 11 : vue spéciale BAUSTELLE (sortie de lesenInnenBaustelle).
// Frise de la semaine (7 jours × Schichten) : personnes par Schicht (noms selon namenRegel, déjà dans la sortie),
// matériel et Fahrzeuge sous chaque Schicht, Unterkunft en bandeau (période + belegt, jamais le lieu).
// Lecture seule : aucun geste nouveau, les seuls liens sont ceux du lecteur (<a href>). Clé planspiel:innen_ansicht_1218 (AUS),
// lue par l'hôte. Rien d'importé hors de lesen/** et react.
import InnenAnsicht from "./InnenAnsicht.jsx";
import { BaustelleListen, listenAn } from "./listen1220.jsx";   // PS-C6 1220 (fix:planspiel_innen_listen_1220, AUS : rien de plus)
import { pfadOder, SPEZIAL_CSS, wochenTage, kwText, zeitraum, liste, gelesen, NICHT_GELESEN, NICHT_GEMESSEN } from "./_spezial.js";

function Menge({ m }) {
  const zahlTxt = typeof m.menge === "number" && Number.isFinite(m.menge) ? `${String(m.menge).replace(".", ",")}${m.einheit ? " " + m.einheit : ""}` : NICHT_GEMESSEN;
  return <li>{m.name || "Material"} · <span className="p3a-leise">{zahlTxt}</span>{m.ausLager ? <span className="p3a-leise"> · Lager</span> : null}</li>;
}

export function SchichtKarte({ s }) {
  const zeit = s.von || s.bis ? `${s.von || "—"}–${s.bis || "—"}` : "Zeit nicht gemessen";
  const kopf = (
    <>
      <div><strong>{zeit}</strong>{s.kasten != null ? <span className="p3a-leise"> · Kasten {s.kasten}</span> : null}</div>
      <ul aria-label="Personen">
        {liste(s.mitarbeiter).length === 0 ? <li className="p3a-leise">niemand eingeteilt</li> : liste(s.mitarbeiter).map((p, i) => (
          <li key={i}>{p.anzeige || "Mitarbeiter"}{p.abwesend ? <> <span className="p3a-zust" data-z="abwesend">abwesend</span></> : null}</li>
        ))}
      </ul>
      {liste(s.material).length ? <><h4 className="p3a-leise p3a-unter">Material</h4><ul>{liste(s.material).map((m, i) => <Menge key={i} m={m} />)}</ul></> : null}
      {liste(s.fahrzeuge).length ? <><h4 className="p3a-leise p3a-unter">Fahrzeuge</h4><ul>{liste(s.fahrzeuge).map((f, i) => <li key={i}>{f}</li>)}</ul></> : null}
      {listenAn() && s.material === NICHT_GELESEN ? <p className="p3a-leise p3a-unter">Material: {NICHT_GELESEN}</p> : null}
      {listenAn() && s.fahrzeuge === NICHT_GELESEN ? <p className="p3a-leise p3a-unter">Fahrzeuge: {NICHT_GELESEN}</p> : null}
    </>
  );
  return s.link ? <a className="p3a-schicht" href={s.link} title="Im Wochenplan öffnen">{kopf}</a>
    : <div className="p3a-schicht">{kopf}</div>;
}

/** Frise de la semaine : un bloc par jour ; sur téléphone (390 de large) les jours s'empilent. */
export function BaustelleFrise({ innen }) {
  const o = innen && innen.objekte && !Array.isArray(innen.objekte) ? innen.objekte : {};
  const tage = wochenTage(innen && innen.kw);
  const heute = innen && innen.stand && typeof innen.stand === "object" ? innen.stand.heute : null;
  const schichten = liste(o.schichten);
  const unterkunft = o.unterkunft;
  return (
    <div className="p3a" data-teil="baustelle-frise">
      <style>{SPEZIAL_CSS}</style>
      <div className="p3a-band" aria-label="Unterkunft">
        <strong>Unterkunft</strong>
        {!gelesen(unterkunft) ? <span className="p3a-leise">{NICHT_GELESEN}</span>
          : liste(unterkunft).length === 0 ? <span className="p3a-leise">keine in {kwText(innen.kw)}</span>
          : liste(unterkunft).map((u, i) => (
            <span className="p3a-chip" key={i}>{u.anzeige || "Mitarbeiter"} · {zeitraum(u.von, u.bis)}{u.belegt ? " · belegt" : ""}</span>
          ))}
      </div>
      <h3>{kwText(innen && innen.kw)} · Schichten</h3>
      {tage.length === 0 ? <p className="p3a-leise">KW nicht gelesen</p> : (
        <div className="p3a-frise">
          {tage.map((t) => {
            const am = schichten.filter((s) => s.datum === t.datum);
            return (
              <section className="p3a-tag" key={t.datum} data-heute={t.datum === heute ? "ja" : "nein"} aria-label={t.text}>
                <div className="p3a-tagkopf"><span>{t.text}</span><span className="p3a-leise">{am.length ? `${am.length} Schicht${am.length > 1 ? "en" : ""}` : ""}</span></div>
                {am.length === 0 ? <span className="p3a-leise">keine Schicht</span> : am.map((s, i) => <SchichtKarte key={i} s={s} />)}
              </section>
            );
          })}
        </div>
      )}
      {listenAn() ? <BaustelleListen innen={innen} /> : null}
    </div>
  );
}

/** La vue Baustelle complète : InnenAnsicht (PLANSPIEL-2) + la frise en tête. */
export default function BaustelleAnsicht(props) {
  // sans ziel, le lecteur rend l'aperçu des Baustellen (objekte = liste) : la vue générique suffit, pas de frise
  const uebersicht = props.innen && Array.isArray(props.innen.objekte);
  return <InnenAnsicht {...props} pfad={pfadOder(props, "baustelle")} vorObjekten={uebersicht ? props.vorObjekten : <BaustelleFrise innen={props.innen} />} />;
}
