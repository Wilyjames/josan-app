// ============================================================
//  V2 · ÉCRANS · inverse/NeueBaustelleTermin1224.jsx (JUMEAU-3, 24.12.2026) — la carte « Neue Baustelle: ab wann geht ein ganzes Team? »
//  sous « Ziel suchen · echter Plan ». Clé zwilling:neue_baustelle_termin_1224 (AUS : rend null, rien n'est calculé).
//  Boutons seulement (aucune liste déroulante), aucun nom, aucun montant ; rien n'est écrit.
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../../i18n.js";
import { terminAn, terminEcht, datumText } from "./neueBaustelleTermin1224.js";

const OBEN = 3;
/** Les réglages côte à côte, à la ligne quand la place manque (téléphone). */
const REIHE = { display: "flex", flexWrap: "wrap", gap: "0.5rem 2rem" };
const STELLER = { display: "grid", gridTemplateColumns: "auto minmax(4.75rem,auto) auto", alignItems: "center", gap: "0.25rem" };
const RUND = { inlineSize: "2.75rem", blockSize: "2.75rem", padding: 0, fontSize: "var(--fs-md)", lineHeight: 1 };
const MITTE = { textAlign: "center", fontVariantNumeric: "tabular-nums" };
/** « Frühester Beginn: 24.12.2026. Ein ganzes Team … » → la date en titre, le reste en texte. */
const teilen = (x) => { const m = /^(.*?\d{2}\.\d{2}\.\d{4}\.?)\s+(.+)$/s.exec(x); return m ? [m[1].replace(/\.$/, ""), m[2]] : [x, ""]; };

/** Un réglage : moins, le nombre, plus. Le mot entier est dit à la voix et au survol. */
function Steller({ name, wert, einheit, unten, weniger, mehr, art, ...rest }) {
  const w = `${name}: ${tt("eine weniger")}`, m = `${name}: ${tt("eine mehr")}`;
  return (
    <div className="v2e-wahl" role="group" aria-label={name} style={STELLER} {...rest}>
      <button type="button" data-schritt={`${art}-`} disabled={unten} aria-label={w} title={w} style={RUND} onClick={weniger}>−</button>
      <span style={MITTE} aria-live="polite"><b>{wert}</b> {einheit}</span>
      <button type="button" data-schritt={`${art}+`} aria-label={m} title={m} style={RUND} onClick={mehr}>+</button>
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
      <span>{z.datum}</span>
      <span>{z.ab ? <><b>{tt("ganzes Team möglich")}</b>{z.fahrzeugText ? <span data-termin-fahrzeug={z.fahrzeug}>{` · ${tt(z.fahrzeugText)}`}</span> : null}</> : z.team ? tt("ganzes Team an diesem Tag, aber nicht an den folgenden") : `${z.besetzbar} ${tt("Posten einzeln besetzbar, kein ganzes Team")}`}</span>
    </div>
  );
  const frueh = t.zeilen.filter((z) => z.ab).slice(0, OBEN);
  const alleGleich = t.zeilen.length > 0 && t.zeilen.every((z) => z.ab);   // la phrase dit déjà « 14 von 14 » : trois lignes pareilles n'ajoutent rien, elles restent sous « Alle geprüften Tage »
  const [titel, rest] = teilen(`${tt(t.satz)}${t.fahrzeugSatz ? ` ${tt(t.fahrzeugSatz)}` : ""}`);
  return (
    <div className="v2e-karte" data-anker="v2.inverse.echt.termin" data-neue-baustelle-termin="">
      <p className="v2e-ueber">{tt("Neue Baustelle · echter Plan · nur lesen")}</p>
      <h3>{tt("Ab wann geht ein ganzes Team?")}</h3>
      <div data-termin-satz=""><p className="v2e-satz">{titel}</p>{` `}{rest ? <p style={{ marginTop: "0.375rem" }}>{rest}</p> : null}</div>
      {alleGleich ? null : frueh.map(zeile)}
      <p className="v2e-leise">{tt("Schicht wie die häufigste im Plan")}: {t.schicht.text} · {tt("Team")}:</p>
      <div data-termin-team="" style={REIHE}>
        {t.funktionen.map((f) => <Steller key={f} name={`${tt("Funktion")} ${f}`} wert={zahl(f)} einheit={`× ${f}`} art="n" unten={zahl(f) < 1} weniger={() => aendern(f, -1)} mehr={() => aendern(f, 1)} data-termin-funktion={f} />)}
        <Steller name={tt("Schichten hintereinander")} wert={t.naechte} einheit={t.naechte === 1 ? tt("Schicht") : tt("Schichten")} art="s" unten={t.naechte <= 1} weniger={() => setNaechte((x) => Math.max(1, x - 1))} mehr={() => setNaechte((x) => x + 1)} data-termin-naechte={t.naechte} />
      </div>
      {t.zeilen.length ? <details data-termin-alle=""><summary>{`${tt("Alle geprüften Tage")} (${t.tageGeprueft})`}</summary>{t.zeilen.map(zeile)}</details> : null}
      {t.nichtGelesen.length ? <p className="v2e-leise" data-fehlt="">{tt("nicht gelesen")}: {tt("Wochen ab")} {t.nichtGelesen.map(datumText).join(", ")}</p> : null}
      <p className="v2e-leise">{t.grenzen.map((g) => tt(g)).join(" ")}</p>
    </div>
  );
}
