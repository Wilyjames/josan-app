// ============================================================
//  V2 · ÉCRANS · inverse/NeueBaustelleTermin1224.jsx (JUMEAU-3, 24.12.2026) — la carte « Neue Baustelle: ab wann geht ein ganzes Team? »
//  sous « Ziel suchen · echter Plan ». Clé zwilling:neue_baustelle_termin_1224 (AUS : rend null, rien n'est calculé).
//  Boutons seulement (aucune liste déroulante), aucun nom, aucun montant ; rien n'est écrit.
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../../i18n.js";
import { terminAn, terminEcht, datumText } from "./neueBaustelleTermin1224.js";

const OBEN = 3;
/** Une grille à colonnes fixes : le mot à gauche, puis « − », le nombre, « + » à droite, centrés en hauteur (jugement MA-TELEFON, 24.12.). */
const STELLER = { display: "grid", gridTemplateColumns: "minmax(0,1fr) var(--tap,2.75rem) 2.5rem var(--tap,2.75rem)", alignItems: "center", columnGap: "0.5rem", minBlockSize: "var(--tap,2.75rem)", maxInlineSize: "22rem" };
const RUND = { inlineSize: "var(--tap,2.75rem)", blockSize: "var(--tap,2.75rem)", padding: 0, border: "thin solid var(--linie)", borderRadius: "50%", background: "var(--flaeche)", color: "var(--tinte)", fontSize: "var(--fs-lg)", lineHeight: 1, cursor: "pointer" };
const MITTE = { textAlign: "center", fontVariantNumeric: "tabular-nums" };
const GRUPPE = { display: "grid", rowGap: "0.375rem", marginBlock: "0.5rem" };
const TRENNER = { ...GRUPPE, borderTop: "thin solid color-mix(in srgb, currentColor 16%, transparent)", paddingTop: "0.75rem", marginTop: "0.75rem" };
const KLEIN = { margin: 0 };

/** Un réglage : le mot, moins, le nombre, plus. Le geste entier est dit à la voix et au survol. */
function Steller({ name, wort, wert, unten, weniger, mehr, art, ...rest }) {
  return (
    <div role="group" aria-label={name} style={STELLER} {...rest}>
      <span>{wort}</span>
      <button type="button" data-schritt={`${art}-`} disabled={unten} aria-label={tt("eine weniger")} title={`${name}: ${tt("eine weniger")}`} style={unten ? { ...RUND, opacity: 0.4, cursor: "default" } : RUND} onClick={weniger}>−</button>
      <b style={MITTE} aria-live="polite">{wert}</b>
      <button type="button" data-schritt={`${art}+`} aria-label={tt("eine mehr")} title={`${name}: ${tt("eine mehr")}`} style={RUND} onClick={mehr}>+</button>
    </div>
  );
}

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
      <span>{z.kurz || z.datum}</span>
      <span>{z.ab ? <><b>{tt("ganzes Team möglich")}</b>{z.fahrzeugText ? <span data-termin-fahrzeug={z.fahrzeug}>{` · ${tt(z.fahrzeugText)}`}</span> : null}</> : z.team ? tt("ganzes Team an diesem Tag, aber nicht an den folgenden") : `${z.besetzbar} ${tt("Posten einzeln besetzbar, kein ganzes Team")}`}</span>
    </div>
  );
  const frueh = t.zeilen.filter((z) => z.ab).slice(0, OBEN);
  const alleGleich = t.zeilen.length > 0 && t.zeilen.every((z) => z.ab);   // la phrase dit déjà « 14 von 14 » : trois lignes pareilles n'ajoutent rien, elles restent sous « Alle geprüften Tage »
  return (
    <div className="v2e-karte" data-anker="v2.inverse.echt.termin" data-neue-baustelle-termin="">
      <p className="v2e-leise" style={KLEIN}>{tt("Neue Baustelle · echter Plan · nur lesen")}</p>
      <h3>{tt("Ab wann geht ein ganzes Team?")}</h3>
      {t.beginn
        ? <div data-termin-satz=""><p className="v2e-leise" style={KLEIN}>{tt("Frühester Beginn")}</p><p className="v2e-satz" style={KLEIN} data-termin-beginn="">{t.beginn}</p>
          <p style={{ marginTop: "0.375rem" }}>{tt(t.ruhig)}{t.fahrzeugSatz ? ` ${tt(t.fahrzeugSatz)}` : ""}</p></div>
        : <div data-termin-satz=""><p>{tt(t.satz)}</p></div>}
      {alleGleich ? null : frueh.map(zeile)}
      <div data-termin-team="" style={TRENNER}>
        <p className="v2e-leise" style={KLEIN}>{tt("Team")}</p>
        {t.funktionen.map((f) => <Steller key={f} name={`${tt("Funktion")} ${f}`} wort={`${tt("Funktion")} ${f}`} wert={zahl(f)} art="n" unten={zahl(f) < 1} weniger={() => aendern(f, -1)} mehr={() => aendern(f, 1)} data-termin-funktion={f} />)}
      </div>
      <div data-termin-schichten="" style={TRENNER}>
        <p className="v2e-leise" style={KLEIN}>{tt("Schicht wie die häufigste im Plan")}: {t.schicht.text}</p>
        <Steller name={tt("Schichten hintereinander")} wort={tt("Schichten hintereinander")} wert={t.naechte} art="s" unten={t.naechte <= 1} weniger={() => setNaechte((x) => Math.max(1, x - 1))} mehr={() => setNaechte((x) => x + 1)} data-termin-naechte={t.naechte} />
      </div>
      {t.zeilen.length ? <details data-termin-alle=""><summary>{`${tt("Alle geprüften Tage")} (${t.tageGeprueft})`}</summary>{t.zeilen.map(zeile)}</details> : null}
      {t.nichtGelesen.length ? <p className="v2e-leise" data-fehlt="">{tt("nicht gelesen")}: {tt("Wochen ab")} {t.nichtGelesen.map(datumText).join(", ")}</p> : null}
      <p className="v2e-leise">{t.grenzen.map((g) => tt(g)).join(" ")}</p>
    </div>
  );
}
