// PLANSPIEL · PLAN 1222 · ABLÄUFE — la ligne de tête (concept §5) : quatre comptes, chacun s'ouvre sur sa liste.
import { useState } from "react";
import { Leer, Liste, Zeile } from "../../design/Bauteile.jsx";
import { MOTIV_TEXT, datumText } from "../worte.js";
import { Vorgang } from "./gemeinsam.jsx";
import { useAblaeufe } from "./haken.js";

const uhr = (iso) => { const d = new Date(iso); return iso && !Number.isNaN(d.getTime()) ? d.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin" }) : null; };

function TatZeile({ t, k }) {
  const wann = uhr(t.am);
  return <Zeile zustand="ok" name={`${t.text}: ${t.name}`} neben={[t.schritt ? `Schritt ${t.nr}: ${t.schritt}` : null, t.funktionName].filter(Boolean).join(" · ") || null}
    wert={wann ? (t.art === "gleich" ? `ab ${wann} Uhr` : `${wann} Uhr`) : null} onClick={t.modell ? () => k.waehlen(`abl.${t.modell}`) : undefined} />;
}

export default function Kopf({ k }) {
  const m = useAblaeufe(k), [offen, setzen] = useState(null), K = m.kopf;
  const p = K.probleme, z = K.zwilling;
  const teile = [
    ["laeuft", "Läuft gerade", K.laeuft.anzahl, null],
    ["wartet", "Wartet auf dich", K.wartet.anzahl, "Deine Schritte in laufenden Abläufen"],
    ["probleme", "Probleme", p.anzahl, p.motive && p.anzahl ? Object.entries(p.motive).sort((a, b) => b[1] - a[1]).map(([key, n]) => `${n} × ${MOTIV_TEXT[key]}`).join(", ") : null],
    ["zwilling", "Der Zwilling macht gerade", z.anzahl, z.jetzt && z.jetzt[0] ? `${z.jetzt[0].text}: ${z.jetzt[0].name}` : z.heute && z.heute[0] ? `Zuletzt: ${z.heute[0].text}` : null],
  ];
  return (
    <section className="pab-kopf" aria-label="Abläufe">
      <div className="pab-kopf-zeile">
        {teile.map(([id, name, anzahl, satz]) => (
          <button key={id} type="button" aria-expanded={offen === id} data-alarm={id === "probleme" && p.alarm && p.alarm.length ? "" : undefined} data-teil={id} onClick={() => setzen(offen === id ? null : id)}>
            <span>{name}</span><strong data-ungelesen={anzahl == null ? "" : undefined}>{anzahl == null ? "nicht gelesen" : anzahl}</strong>{satz ? <small>{satz}</small> : null}
          </button>
        ))}
      </div>
      {p.alarm && p.alarm.length && offen !== "probleme" ? <ul className="pab-liste pab-alarm" aria-label="Alarm">{p.alarm.map((x) => <Vorgang key={x.id} punkt={x} k={k} />)}</ul> : null}
      {offen ? <div className="pab-kopf-offen">{inhalt(offen, K, k)}</div> : null}
    </section>
  );
}

function inhalt(offen, K, k) {
  if (offen === "zwilling") {
    const z = K.zwilling;
    if (z.anzahl == null) return <Leer titel="Nicht gelesen"><p>Was der Zwilling tut, sehen Geschäftsführung und Administrator.</p></Leer>;
    return <>{z.anzahl ? <Liste name="Der Zwilling macht gerade">{[...z.jetzt, ...z.heute].map((t) => <TatZeile key={t.id} t={t} k={k} />)}</Liste> : <Leer titel="Heute hat der Zwilling noch nichts selbst gemacht." />}
      {z.vorschlaege ? <p className="psd-quelle">{z.vorschlaege === 1 ? "1 Vorschlag wartet auf eine Entscheidung." : `${z.vorschlaege} Vorschläge warten auf eine Entscheidung.`}</p> : null}</>;
  }
  if (offen === "wartet") {
    const w = K.wartet;
    if (w.anzahl == null) return <Leer titel="Nicht gelesen"><p>Deine offenen Schritte konnten nicht gelesen werden.</p></Leer>;
    if (!w.anzahl) return <Leer titel="Kein Schritt eines laufenden Ablaufs liegt bei dir."><p>Vorschläge des Zwillings, die auf ein Ja warten, zählen hier nicht. Sie stehen im Steuerpult.</p></Leer>;
    return <ul className="pab-liste">{w.liste.map((x, i) => (x.punkt ? <Vorgang key={`${x.id}-${i}`} punkt={x.punkt} k={k} /> : <Zeile key={`${x.id}-${i}`} zustand="offen" name={x.name} neben={`Schritt ${x.nr}: ${x.titel}`} wert={datumText(x.frist)} />))}</ul>;
  }
  const t = offen === "laeuft" ? K.laeuft : K.probleme;
  if (t.anzahl == null) return <Leer titel="Nicht gelesen"><p>Die laufenden Abläufe konnten nicht gelesen werden.</p></Leer>;
  if (!t.anzahl) return <Leer titel={offen === "laeuft" ? "Gerade läuft kein Ablauf." : "Kein Ablauf hängt."} />;
  return <ul className="pab-liste">{t.liste.map((x) => <Vorgang key={x.id} punkt={x} k={k} />)}</ul>;
}
