// PLANSPIEL-3 · 18.12.2026 — LOT 11 : vue spéciale WOCHENPLAN (sortie de lesenInnenWochenplan).
// Les Kästen de la KW sur 7 jours, la couverture de chaque Schicht (besetzt / Lücke / storniert), les personnes
// eingeteilt (noms par innen.namen = namenRegel), « gesperrt » sans motif. Sur téléphone (390 de large) : une carte par Kasten.
// Lecture seule. Clé planspiel:innen_ansicht_1218 (AUS), lue par l'hôte.
import InnenAnsicht, { sperrenNichtGelesen } from "./InnenAnsicht.jsx";   // fix:planspiel_null_1218
import { pfadOder, SPEZIAL_CSS, wochenTage, kwText, tagKurz, zahl, wochenplanGitter } from "./_spezial.js";


const datumLang = (d) => { const s = typeof d === "string" ? d.slice(0, 10) : ""; return /^\d{4}-\d{2}-\d{2}$/.test(s) ? `${s.slice(8, 10)}.${s.slice(5, 7)}.${s.slice(0, 4)}` : "—"; };   // TT.MM.JJJJ (L4 1220)
const ZUSTAND = { besetzt: "besetzt", luecke: "Lücke", storniert: "storniert" };

function Zelle({ s, wort = null }) {   // wort : « Abwesend » sous fix:planspiel_innen_sperren_1220 (innen.sperrenWort) ; null = comme hier
  if (!s) return <span className="p3a-leise">—</span>;
  return (
    <div>
      <span className="p3a-zust" data-z={s.zustand}>{ZUSTAND[s.zustand] || s.zustandText || s.zustand}</span>
      {s.werte && s.werte.uhrzeit ? <span className="p3a-leise"> {s.werte.uhrzeit}</span> : null}
      {s.personen.length ? <ul className="p3a-namen">{s.personen.map((p, i) => (
        <li key={i}>{p.name}{p.gesperrt ? <> {wort ? <span className="p3a-zust" data-z="abwesend">{wort}</span> : <span className="p3a-zust" data-z="gesperrt">gesperrt</span>}</> : null}</li>
      ))}</ul> : null}
    </div>
  );
}

export function WochenplanGitter({ innen }) {
  const kw = innen && innen.stand && typeof innen.stand === "object" ? innen.stand.kw : null;
  const heute = innen && innen.stand && typeof innen.stand === "object" ? innen.stand.heute : null;
  const tage = wochenTage(kw);
  const { zeilen, woche, sperren } = wochenplanGitter(innen);
  const wort = innen && typeof innen.sperrenWort === "string" ? innen.sperrenWort : null;   // L4 1220 : AUS → null, rendu d'hier
  const w = (woche && woche.werte) || {};
  const amTag = (z, d) => z.schichten.find((s) => s.werte && s.werte.tag === d) || null;
  return (
    <div className="p3a" data-teil="wochenplan-gitter">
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
                  {tage.map((t) => <td key={t.datum}><Zelle s={amTag(z, t.datum)} wort={wort} /></td>)}
                </tr>
              ))}</tbody>
            </table>
          </div>
          <div className="p3a-karten p3a-nurschmal">
            {zeilen.map((z) => (
              <div className="p3a-karte" key={z.kasten.id}>
                <h4>{z.kasten.titel}{z.kasten.werte && z.kasten.werte.spur && z.kasten.werte.spur !== "—" ? ` · ${z.kasten.werte.spur}` : ""}</h4>
                <ul>{z.schichten.map((s) => <li key={s.id}><strong>{(tage.find((t) => t.datum === (s.werte && s.werte.tag)) || {}).text || tagKurz(s.werte && s.werte.tag)}</strong> <Zelle s={s} wort={wort} /></li>)}</ul>
              </div>
            ))}
          </div>
        </>
      )}
      {wort ? <>
        <h4>{wort}</h4>
        {sperren.length === 0 ? <p className="p3a-leise">{(Array.isArray(innen.nichtGelesen) ? innen.nichtGelesen : []).some((n) => n && n.id === "sperren") ? `${wort}: nicht gelesen` : "niemand abwesend"}</p> : (
          <ul>{sperren.map((x, i) => <li key={i}>{datumLang(x.tag)} · {x.name} <span className="p3a-zust" data-z="abwesend">{wort}</span></li>)}</ul>
        )}
      </> : <>
      <h4>Gesperrt</h4>
      {sperren.length === 0 ? <p className="p3a-leise">{sperrenNichtGelesen(innen) ? "Sperren: nicht gelesen" : "niemand gesperrt"}</p> : (
        <ul>{sperren.map((x, i) => <li key={i}>{tagKurz(x.tag)} · {x.name} <span className="p3a-zust" data-z="gesperrt">gesperrt</span></li>)}</ul>
      )}
      </>}
    </div>
  );
}

/** La vue Wochenplan complète : InnenAnsicht (PLANSPIEL-2) + la grille des Kästen en tête. */
export default function WochenplanAnsicht(props) {
  return <InnenAnsicht {...props} pfad={pfadOder(props, "wochenplan")} vorObjekten={<WochenplanGitter innen={props.innen} />} />;
}
