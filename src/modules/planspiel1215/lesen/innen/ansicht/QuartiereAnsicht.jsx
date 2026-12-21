// ============================================================
//  PLANSPIEL-2 · 18.12.2026 — E5 : LA VUE DES QUARTIERS V2 RÉELS (clé planspiel:quartiere_echt_1218, AUS).
//  Rend la sortie de lesen/quartiere.js#lesenQuartiere :
//   · sans `auswahl` : la vue d'ensemble — une tuile par quartier (Woche, Garage, Gästehäuser, Lager, Rathaus, Katalog)
//     avec ses verdicts comptés (icône + mot + nombre), « Daten fehlen: … » ou « nicht freigegeben » (sans détail ni compte) ;
//   · avec `auswahl` (id d'un quartier) : l'intérieur du quartier, dessiné par InnenAnsicht (mêmes jetons, mêmes règles).
//  Aucun hook, aucun état, aucune écriture : l'hôte (PLANSPIEL, host/**) tient l'auswahl et lit les DEUX clés
//  (planspiel:quartiere_echt_1218 ET concept:v2_echte_daten_1217) avant de monter cette vue.
//  PROPS : quartiere (sortie de lesenQuartiere), auswahl, onAuswahl(id), onZiel(ziel), onZurueck(), pfad, thema, nacht, aktionen.
// ============================================================
import InnenAnsicht, { kwText, datumText } from "./InnenAnsicht.jsx";   import { knopfGrund } from "../../../../../lib/fixKnopfGrund1220.js";   /* fix:knopf_grund_1220 (AUS : à l'octet) */
import { innenCss } from "./stil.js";   import { objekteNichtGelesen } from "../../../../../lib/fixPlanspielNull1218.js";   // HOTFIX 1219 (PLANSPIEL-3, COORD 09:19) : fix:planspiel_null_1218

export { QUARTIERE_ECHT_SCHALTER } from "../../quartiere.js";

const NG = "nicht gelesen";
const ZEILEN = [["bereit", "bereit", "✓", "ok"], ["zu_bestaetigen", "zu bestätigen", "◷", "warn"], ["nicht_moeglich", "nicht möglich", "!", "gefahr"], ["nicht_gelesen", "nicht gelesen", "·", "neutral"]];
const TON = { ok: "var(--pi-ok)", warn: "var(--pi-warn)", gefahr: "var(--pi-gefahr)", neutral: "var(--pi-leise)" };
const istZahl = (v) => typeof v === "number" && Number.isFinite(v);

function Kachel({ q, onAuswahl }) {
  const z = q.zaehler;
  const schlimmst = !z ? "neutral" : z.nicht_moeglich ? "gefahr" : z.zu_bestaetigen ? "warn" : z.bereit ? "ok" : "neutral";
  const anzahl = q.innen && Array.isArray(q.innen.objekte) ? q.innen.objekte.length : null, ngObjekte = q.innen ? objekteNichtGelesen(q.innen, q.innen.objekte) : null;   // clé AN : source non lue → « nicht gelesen », jamais « 0 Objekte » ; AUS : null
  const inhalt = (
    <>
      <span className="pi-art">Quartier</span>
      <h3>{q.titel}</h3>
      {!q.darf ? <span className="pi-zustand" data-ton="neutral"><span aria-hidden="true">· </span>nicht freigegeben</span> : (
        <>
          {ngObjekte ? <span className="pi-k">{ngObjekte}</span> : istZahl(anzahl) && <span className="pi-k">{anzahl} {anzahl === 1 ? "Objekt" : "Objekte"}</span>}
          {z ? (
            <ul className="pi-schritte" aria-label="Verdikte">
              {ZEILEN.filter(([k]) => istZahl(z[k]) && z[k] > 0).map(([k, wort, icon, ton]) => (
                <li key={k} className="pi-schritt" style={{ color: TON[ton], borderColor: TON[ton] }}><span aria-hidden="true">{icon} </span>{z[k]} {wort}</li>
              ))}
              {ZEILEN.every(([k]) => !(istZahl(z[k]) && z[k] > 0)) && <li className="pi-schritt">keine Verdikte</li>}
            </ul>
          ) : q.fehlt ? <span className="pi-k">{q.fehlt}</span> : null}
          {z && q.fehlt && <span className="pi-k">{q.fehlt}</span>}
        </>
      )}
    </>
  );
  const stil = { "--pi-z": TON[schlimmst] };
  if (!q.darf || typeof onAuswahl !== "function") return <article className="pi-karte" style={stil} aria-disabled={q.darf ? undefined : "true"}>{inhalt}</article>;
  return (
    <button type="button" className="pi-karte pi-kachel" style={stil} onClick={() => onAuswahl(q.id)} aria-label={`${q.titel} öffnen`}>
      {inhalt}
    </button>
  );
}

export default function QuartiereAnsicht({ quartiere, auswahl = null, onAuswahl, onZiel, onZurueck, pfad = [], thema, nacht = false, aktionen = null, standZusatzFuer = null }) {
  const R = quartiere && typeof quartiere === "object" ? quartiere : { quartiere: [], stand: {} };
  const liste = Array.isArray(R.quartiere) ? R.quartiere : [];
  const gewaehlt = auswahl ? liste.find((q) => q.id === auswahl) : null;
  const basisPfad = pfad.length ? pfad : [{ titel: "Stadt", ziel: "stadt" }, { titel: "Quartiere", ziel: "quartiere" }];
  if (gewaehlt) {
    const innen = gewaehlt.innen && !gewaehlt.innen.verweigert ? { ...gewaehlt.innen, namen: gewaehlt.innen.namen || R.namen } : { verweigert: true };
    return <InnenAnsicht innen={innen} pfad={[...basisPfad.slice(0, -1), { ...basisPfad[basisPfad.length - 1], ziel: basisPfad[basisPfad.length - 1].ziel || "quartiere" }, { titel: gewaehlt.titel }]}
      onZiel={(z) => (z === "quartiere" && typeof onAuswahl === "function" ? onAuswahl(null) : typeof onZiel === "function" ? onZiel(z) : undefined)}
      onZurueck={typeof onAuswahl === "function" ? () => onAuswahl(null) : onZurueck} thema={thema} nacht={nacht} aktionen={aktionen} standZusatz={typeof standZusatzFuer === "function" ? standZusatzFuer(innen) : null} />;
  }
  const st = R.stand || {};
  const woche = st.woche && typeof st.woche === "object" ? `${datumText(st.woche.von)} – ${datumText(st.woche.bis)}` : NG;
  const zurueck = typeof onZurueck === "function" ? () => onZurueck() : null;
  return (
    <section className="pi-innen" data-thema={thema === "dunkel" || thema === "hell" ? thema : undefined} data-nacht={nacht ? "" : undefined} aria-label="Quartiere">
      <style>{innenCss()}</style>
      <style>{".pi-innen .pi-kachel{font:inherit;text-align:left;cursor:pointer;color:inherit;min-height:2.75rem}.pi-innen .pi-kachel:hover{border-color:var(--pi-akzent)}.pi-innen .pi-kachel:focus-visible{outline:.1875rem solid var(--pi-akzent);outline-offset:.125rem}"}</style>
      <div className="pi-rahmen">
        <nav className="pi-leiste" aria-label="Pfad">
          <button type="button" className="pi-knopf" disabled={!zurueck} title={knopfGrund(!zurueck, "Schon auf der obersten Ebene")} aria-disabled={zurueck ? undefined : "true"} onClick={zurueck || undefined}><span aria-hidden="true">←</span> Zurück</button>
          <ol className="pi-pfad">
            {basisPfad.map((p, i) => (
              <li key={`${i}${p.titel}`} style={{ display: "contents" }}>
                {i > 0 && <span className="pi-sep" aria-hidden="true">›</span>}
                <button type="button" className="pi-krumel" aria-current={i === basisPfad.length - 1 ? "page" : undefined}
                  onClick={i < basisPfad.length - 1 && p.ziel && typeof onZiel === "function" ? () => onZiel(p.ziel) : undefined}>{p.titel}</button>
              </li>
            ))}
          </ol>
          {aktionen && <span className="pi-aktionen">{aktionen}</span>}
          <span className="pi-kw" title="Kalenderwoche der Lesung">{kwText(st.kw)}</span>
        </nav>
        <header className="pi-kopf">
          <h1>Quartiere</h1>
          <p className="pi-stand">Stand: gelesen am {st.heute && st.heute !== NG ? datumText(st.heute) : NG} · Woche {woche}{st.gelesen === false ? " · Wochenrechnung nicht übergeben" : ""}</p>
        </header>
        <div className="pi-karten">{liste.map((q) => <Kachel key={q.id} q={q} onAuswahl={onAuswahl} />)}</div>
      </div>
    </section>
  );
}
