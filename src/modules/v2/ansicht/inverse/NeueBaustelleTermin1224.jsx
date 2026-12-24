// ============================================================
//  V2 · ÉCRANS · inverse/NeueBaustelleTermin1224.jsx (JUMEAU-3, 24.12.2026) — la carte « Neue Baustelle: ab wann geht ein ganzes Team? »
//  sous « Ziel suchen · echter Plan ». Clé zwilling:neue_baustelle_termin_1224 (AUS : rend null, rien n'est calculé).
//  Boutons seulement (aucune liste déroulante), aucun nom, aucun montant ; rien n'est écrit.
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../../i18n.js";
import { terminAn, terminEcht, datumText } from "./neueBaustelleTermin1224.js";

const OBEN = 3;
/** Les groupes de boutons côte à côte, à la ligne quand la place manque (téléphone). */
const REIHE = { display: "flex", flexWrap: "wrap", gap: "0.25rem 1.5rem", alignItems: "center" };

export function NeueBaustelleTermin({ stand, heute }) {
  const an = terminAn();
  const [posten, setPosten] = useState(null);
  const [naechte, setNaechte] = useState(1);
  const t = useMemo(() => (an ? terminEcht(stand, { heute, posten, naechte }) : null), [an, stand, heute, posten, naechte]);
  if (!t || !t.gelesen || !t.schicht) return null;
  const zahl = (f) => (t.team.find((p) => p.funktion === f) || { anzahl: 0 }).anzahl;
  const aendern = (f, d) => setPosten(t.funktionen.map((x) => ({ funktion: x, anzahl: Math.max(0, zahl(x) + (x === f ? d : 0)) })));
  const zeile = (z) => (
    <div key={z.tag} className="v2e-vgl-zeile" data-termin-tag={z.tag} data-termin-ab={z.ab ? "" : undefined}>
      <span>{z.datum}</span>
      <span>{z.ab ? <><b>{tt("ganzes Team möglich")}</b>{z.fahrzeugText ? <span data-termin-fahrzeug={z.fahrzeug}>{` · ${tt(z.fahrzeugText)}`}</span> : null}</> : z.team ? tt("ganzes Team an diesem Tag, aber nicht an den folgenden") : `${z.besetzbar} ${tt("Posten einzeln besetzbar, kein ganzes Team")}`}</span>
    </div>
  );
  const frueh = t.zeilen.filter((z) => z.ab).slice(0, OBEN);
  return (
    <div className="v2e-karte" data-anker="v2.inverse.echt.termin" data-neue-baustelle-termin="">
      <p className="v2e-ueber">{tt("Neue Baustelle · echter Plan · nur lesen")}</p>
      <h3>{tt("Ab wann geht ein ganzes Team?")}</h3>
      <p className="v2e-satz" data-termin-satz="">{tt(t.satz)}{t.fahrzeugSatz ? ` ${tt(t.fahrzeugSatz)}` : ""}</p>
      {frueh.map(zeile)}
      <p className="v2e-leise">{tt("Schicht wie die häufigste im Plan")}: {t.schicht.text} · {tt("Team")}:</p>
      <div data-termin-team="" style={REIHE}>{t.funktionen.map((f) => (
        <div key={f} className="v2e-wahl" role="group" aria-label={`${tt("Funktion")} ${f}`} data-termin-funktion={f}>
          <span><b>{zahl(f)}</b> × {f}</span>
          <button type="button" data-schritt="n-" disabled={zahl(f) < 1} onClick={() => aendern(f, -1)}>{tt("eine weniger")}</button>
          <button type="button" data-schritt="n+" onClick={() => aendern(f, 1)}>{tt("eine mehr")}</button>
        </div>
      ))}
      <div className="v2e-wahl" role="group" aria-label={tt("Schichten hintereinander")} data-termin-naechte={t.naechte}>
        <span><b>{t.naechte}</b> {t.naechte === 1 ? tt("Schicht") : tt("Schichten hintereinander")}</span>
        <button type="button" data-schritt="s-" disabled={t.naechte <= 1} onClick={() => setNaechte((x) => Math.max(1, x - 1))}>{tt("eine weniger")}</button>
        <button type="button" data-schritt="s+" onClick={() => setNaechte((x) => x + 1)}>{tt("eine mehr")}</button>
      </div></div>
      {t.zeilen.length ? <details data-termin-alle=""><summary>{`${tt("Alle geprüften Tage")} (${t.tageGeprueft})`}</summary>{t.zeilen.map(zeile)}</details> : null}
      {t.nichtGelesen.length ? <p className="v2e-leise" data-fehlt="">{tt("nicht gelesen")}: {tt("Wochen ab")} {t.nichtGelesen.map(datumText).join(", ")}</p> : null}
      <p className="v2e-leise">{t.grenzen.map((g) => tt(g)).join(" ")}</p>
    </div>
  );
}
