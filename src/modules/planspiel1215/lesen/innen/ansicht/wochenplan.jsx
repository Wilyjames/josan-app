// PLANSPIEL-3 · 18.12.2026 — LOT 11 : vue spéciale WOCHENPLAN (sortie de lesenInnenWochenplan).
// Les Kästen de la KW sur 7 jours, la couverture de chaque Schicht (besetzt / Lücke / storniert), les personnes
// eingeteilt (noms par innen.namen = namenRegel), « gesperrt » sans motif. Sur téléphone (390 de large) : une carte par Kasten.
// Lecture seule. Clé planspiel:innen_ansicht_1218 (AUS), lue par l'hôte.
import React from "react";
import InnenAnsicht from "./InnenAnsicht.jsx";
import { SPEZIAL_CSS, wochenTage, kwText, tagKurz, liste, nameVon, zahl } from "./_spezial.js";

const ZUSTAND = { besetzt: "besetzt", luecke: "Lücke", storniert: "storniert" };

/** Lit la sortie du lecteur : Kästen, Schichten par Kasten et par jour, personnes, Sperren. */
export function wochenplanGitter(innen) {
  const objekte = liste(innen && innen.objekte), links = liste(innen && innen.links);
  const kaesten = objekte.filter((o) => o.art === "kasten");
  const schichten = objekte.filter((o) => o.art === "schicht");
  const woche = objekte.find((o) => o.art === "woche") || null;
  const imKasten = new Map(links.filter((l) => l.art === "im_kasten").map((l) => [l.von, l.nach]));
  const personen = (sid) => links.filter((l) => l.von === sid && /^eingeteilt/.test(l.art))
    .map((l) => ({ name: nameVon(innen, l.nach), gesperrt: l.art === "eingeteilt_gesperrt" }));
  const sperren = objekte.filter((o) => o.art === "sperre").map((o) => {
    const l = links.find((x) => x.von === o.id && x.art === "gesperrt");
    return { tag: o.werte && o.werte.tag, name: l ? nameVon(innen, l.nach) : "Mitarbeiter" };
  });
  const zeilen = kaesten.map((k) => ({
    kasten: k,
    schichten: schichten.filter((s) => imKasten.get(s.id) === k.id).map((s) => ({ ...s, personen: personen(s.id) })),
  }));
  return { zeilen, woche, sperren };
}

function Zelle({ s }) {
  if (!s) return <span className="p3a-leise">—</span>;
  return (
    <div>
      <span className="p3a-zust" data-z={s.zustand}>{ZUSTAND[s.zustand] || s.zustandText || s.zustand}</span>
      {s.werte && s.werte.uhrzeit ? <span className="p3a-leise"> {s.werte.uhrzeit}</span> : null}
      {s.personen.length ? <ul className="p3a-namen">{s.personen.map((p, i) => (
        <li key={i}>{p.name}{p.gesperrt ? <> <span className="p3a-zust" data-z="gesperrt">gesperrt</span></> : null}</li>
      ))}</ul> : null}
    </div>
  );
}

export function WochenplanGitter({ innen, thema }) {
  const kw = innen && innen.stand && typeof innen.stand === "object" ? innen.stand.kw : null;
  const heute = innen && innen.stand && typeof innen.stand === "object" ? innen.stand.heute : null;
  const tage = wochenTage(kw);
  const { zeilen, woche, sperren } = wochenplanGitter(innen);
  const w = (woche && woche.werte) || {};
  const amTag = (z, d) => z.schichten.find((s) => s.werte && s.werte.tag === d) || null;
  return (
    <div className="p3a" data-thema={thema || undefined} data-teil="wochenplan-gitter">
      <style>{SPEZIAL_CSS}</style>
      <h3>{kwText(kw)} · Abdeckung</h3>
      <div className="p3a-zahlen" aria-label="Abdeckung der Woche">
        <span className="p3a-chip">Schichten {zahl(w.schichten)}</span>
        <span className="p3a-chip"><span className="p3a-zust" data-z="besetzt">besetzt</span> {zahl(w.besetzt)}</span>
        <span className="p3a-chip"><span className="p3a-zust" data-z="luecke">Lücke</span> {zahl(w.luecken)}</span>
      </div>
      {zeilen.length === 0 ? <p className="p3a-leise">Kein Kasten in {kwText(kw)}</p> : (
        <>
          <div className="p3a-gitterhuelle p3a-nurbreit">
            <table className="p3a-gitter">
              <caption className="p3a-leise">Kästen × Tage</caption>
              <thead><tr><th scope="col">Kasten</th>{tage.map((t) => <th scope="col" key={t.datum} data-heute={t.datum === heute ? "ja" : "nein"}>{t.text}</th>)}</tr></thead>
              <tbody>{zeilen.map((z) => (
                <tr key={z.kasten.id}>
                  <th scope="row">{z.kasten.titel}{z.kasten.werte && z.kasten.werte.spur && z.kasten.werte.spur !== "—" ? <div className="p3a-leise">{z.kasten.werte.spur}</div> : null}</th>
                  {tage.map((t) => <td key={t.datum}><Zelle s={amTag(z, t.datum)} /></td>)}
                </tr>
              ))}</tbody>
            </table>
          </div>
          <div className="p3a-karten p3a-nurschmal">
            {zeilen.map((z) => (
              <div className="p3a-karte" key={z.kasten.id}>
                <h4>{z.kasten.titel}{z.kasten.werte && z.kasten.werte.spur && z.kasten.werte.spur !== "—" ? ` · ${z.kasten.werte.spur}` : ""}</h4>
                <ul>{z.schichten.map((s) => <li key={s.id}><strong>{(tage.find((t) => t.datum === (s.werte && s.werte.tag)) || {}).text || tagKurz(s.werte && s.werte.tag)}</strong> <Zelle s={s} /></li>)}</ul>
              </div>
            ))}
          </div>
        </>
      )}
      <h4>Gesperrt</h4>
      {sperren.length === 0 ? <p className="p3a-leise">niemand gesperrt</p> : (
        <ul>{sperren.map((x, i) => <li key={i}>{tagKurz(x.tag)} · {x.name} <span className="p3a-zust" data-z="gesperrt">gesperrt</span></li>)}</ul>
      )}
    </div>
  );
}

/** La vue Wochenplan complète : InnenAnsicht (PLANSPIEL-2) + la grille des Kästen en tête. */
export default function WochenplanAnsicht(props) {
  return <InnenAnsicht {...props} vorObjekten={<WochenplanGitter innen={props.innen} thema={props.thema} />} />;
}
