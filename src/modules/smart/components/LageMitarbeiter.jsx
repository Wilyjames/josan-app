// ============================================================
//  SMART v2 · LOT B — LA LAGE DU MITARBEITER, À L'ÉCRAN.
//  (Concept V2 §2.3 dernier alinéa : « la Sakra-Mappe en est la moitié, les
//  trois horizons et les sept comptes en sont l'autre moitié ».)
//
//  CE COMPOSANT NE CALCULE RIEN : `lib/smart/lageMitarbeiter.js` rend les
//  horizons et les comptes, et la TABLE des sept dimensions (mot, signe,
//  phrase) vient de l'hôte par la prop `dimensionen` — c'est la table unique
//  de `lib/smart/dimensionen.js`. Une dimension absente de la table s'écrit
//  par son identifiant, et ne s'invente pas de mot.
//
//  UN NOMBRE N'EST PAS DANS LA PHRASE : le mot se traduit, le nombre se pose
//  à côté. SIM5 T10 : un instrument SANS SOURCE MA ne se montre PAS ici.
//
//  ANCRES : lage-ma, lage-ma-stumm, lage-ma-horizont (data-horizont),
//  lage-ma-punkt, lage-ma-nachweis, lage-ma-dimension (data-dimension),
//  lage-ma-dimension-oeffnen.
// ============================================================
import { tt } from "../../../i18n.js";
import { LAGE_STAND, OHNE_QUELLE } from "../../../lib/smart/lageMitarbeiter.js";

const MAX_PUNKTE = 3;

function Horizont({ h }) {
  const offen = h.stand === LAGE_STAND.OFFEN;
  return (
    <li className={"lma-h" + (offen ? " lma-h-offen" : "")} data-anker="lage-ma-horizont" data-horizont={h.id}>
      <span className="lma-h-t">{tt(h.wort)}</span>
      {h.stand === LAGE_STAND.NICHT_GELESEN
        ? <em className="lma-leer">{tt("nicht gemessen")}</em>
        : h.stand === LAGE_STAND.LEER
          ? <span className="lma-leer">{tt("Nichts offen")}</span>
          : <>
            <span className="lma-zahlen">
              <span><b>{h.schichten}</b> {tt(h.schichten === 1 ? "Schicht" : "Schichten")}</span>
              {h.kompass.gelesen || h.unbestaetigt
                ? <span data-anker="lage-ma-offen"><b>{h.offen ?? h.kompass.punkte.length}</b> {tt("offen")}</span>
                : null}
              {h.kompass.gelesen ? null : <em>{tt("Kompass")} · {tt("nicht gemessen")}</em>}
              {h.nachweise.gelesen
                ? (h.nachweise.liste.length
                  ? <span><b>{h.nachweise.liste.length}</b> {tt(h.nachweise.liste.length === 1 ? "Nachweis läuft ab" : "Nachweise laufen ab")}</span>
                  : null)
                : <em>{tt("Vorschau")} · {tt("nicht gemessen")}</em>}
            </span>
            {h.kompass.punkte.length
              ? <ul className="lma-punkte">
                {h.kompass.punkte.slice(0, MAX_PUNKTE).map((p) => (
                  <li key={p.id} data-anker="lage-ma-punkt" data-regel={p.regel}>
                    <span aria-hidden="true">{p.ic || "•"}</span> {tt(p.text || "")}
                    {p.baustelle ? <span className="lma-ort">{" · "}{p.baustelle}</span> : null}
                  </li>))}
                {h.kompass.punkte.length > MAX_PUNKTE
                  ? <li className="lma-mehr">+{h.kompass.punkte.length - MAX_PUNKTE}</li> : null}
              </ul>
              : null}
            {h.nachweise.liste.length
              ? <ul className="lma-punkte">
                {h.nachweise.liste.slice(0, MAX_PUNKTE).map((d, i) => (
                  <li key={(d && d.id) || i} data-anker="lage-ma-nachweis">
                    <span aria-hidden="true">🔭</span> {tt((d && d.stueck && d.stueck.name) || "Nachweis")}
                    {d && d.stueck && d.stueck.gueltigBis
                      ? <span className="lma-ort">{" · "}{tt("gültig bis")} {d.stueck.gueltigBis}</span>
                      : <span className="lma-ort">{" · "}{tt("Datum unbekannt")}</span>}
                  </li>))}
              </ul>
              : null}
          </>}
    </li>
  );
}

export default function LageMitarbeiter({ lage = null, dimensionen = [], onDimension = null }) {
  if (!lage) {
    return (
      <section className="lma card" data-anker="lage-ma">
        <h3 className="lma-t">{tt("Deine Lage")}</h3>
        <p className="lma-leer" data-anker="lage-ma-stumm">{tt("nicht gemessen")}</p>
      </section>
    );
  }
  const tabelle = new Map((Array.isArray(dimensionen) ? dimensionen : []).map((d) => [d && d.id, d]));
  return (
    <section className="lma card" data-anker="lage-ma">
      <h3 className="lma-t">{tt("Deine Lage")}</h3>
      <ul className="lma-horizonte">
        {lage.horizonte.map((h) => <Horizont key={h.id} h={h} />)}
      </ul>
      <ul className="lma-dimensionen" aria-label={tt("Deine Lage")}>
        {lage.dimensionen.filter((d) => d.gemessen || d.grund !== OHNE_QUELLE).map((d) => {
          const t = tabelle.get(d.id) || null;
          const wort = t && t.wort ? tt(t.wort) : d.id;
          const inhalt = (
            <>
              <span aria-hidden="true">{(t && t.ic) || "•"}</span>
              <span className="lma-d-w">{wort}</span>
              {d.gemessen ? <b className="lma-d-z">{d.anzahl}</b> : <em className="lma-d-n">{tt("nicht gemessen")}</em>}
            </>
          );
          return (
            <li key={d.id} className={"lma-d" + (d.gemessen ? "" : " lma-d-stumm")}
              data-anker="lage-ma-dimension" data-dimension={d.id}
              title={d.gemessen ? (t && t.satz ? tt(t.satz) : "") : tt(d.grund || "")}>
              {typeof onDimension === "function" && d.gemessen
                ? <button type="button" className="lma-d-knopf" data-anker="lage-ma-dimension-oeffnen"
                  onClick={() => onDimension(d.id)}>{inhalt}</button>
                : inhalt}
            </li>
          );
        })}
      </ul>
      {/* POURQUOI UN COMPTE MANQUE, À VOIR ET NON SEULEMENT AU SURVOL : un
          `title` n'existe pas pour un doigt (décision 50). Une ligne par
          raison — SIM5 T10 : aucune pour ce qui n'a pas de source MA. */}
      {(() => {
        const je = new Map();
        for (const d of lage.dimensionen) {
          if (d.gemessen || d.grund === OHNE_QUELLE) continue;
          const t = tabelle.get(d.id);
          const liste = je.get(d.grund) || [];
          liste.push(t && t.wort ? tt(t.wort) : d.id);
          je.set(d.grund, liste);
        }
        return [...je.entries()].map(([grund, namen]) => (
          <p key={grund} className="lma-grund" data-anker="lage-ma-grund">
            {namen.join(", ")}{" · "}{tt(grund || "nicht gemessen")}
          </p>));
      })()}
    </section>
  );
}
