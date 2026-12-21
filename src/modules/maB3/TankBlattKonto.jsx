// AUTO — conversion brute de maquettes/ma-mitarbeiter-app.html (coord/uebergabe),
// feuille « tkKonto » (onglet tank), 390×844, par scripts/maquette/blatt-zu-jsx.cjs.
// NE PAS ÉDITER À LA MAIN : relancer le script. Les données réelles se branchent ailleurs. — converti à la main depuis c009632a0d ; ne pas régénérer
import { euro } from "../../lib/format.js"; import { tasteKlick } from "./tasteKlick.js";

// Das echte Minuszeichen (U+2212), nicht der Bindestrich von euro() — wie TankMa.
const minus = (t) => String(t).replace(/^-/, "\u2212");
const GRUND_TITEL = { lohnabzug: "Vom Lohn abgezogen", tankbeleg_differenz: "Tankbeleg-Differenz", storno_vorschuss: "Fehlendes Geld" };
const kurzTag = (iso) => { const d = iso ? new Date(iso) : null; return d && !isNaN(d.getTime()) ? d.toLocaleDateString("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit" }) : ""; };

export default function TankBlattKonto({ saldo = 0, bewegungen = [], lohnabzuege = [], onClose, onTeam, saldoSatz = null }) {   // saldoSatz : HOTFIX 14.12 hotfix:tank_ma_premium_1214 H3 (fourni par TankMa sous AN ; absent = la phrase d'hier)
  const vorschlag = (lohnabzuege || []).find((l) => l.status === "vorgeschlagen") || null;
  const verlauf = [...bewegungen].sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")));
  return (
    <>
      <div className="mx-sh-h">
        <span className="mx-tic" style={{ "--c": "var(--mx-gold-tief)", "--c-s": "var(--akzent-weich)" }}>
          <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M17 6.5A7 7 0 1 0 17 17.5M4 10h9M4 14h9" />
          </svg>
        </span>
        <span>
          <b>
            {"Mein Kraftstoff-Konto"}
          </b>
          <small>
            {"Differenzen aus Tankbelegen"}
          </small>
        </span>
        <button className="mx-x mxb3-x" data-a="close" aria-label="Schließen" onClick={onClose}>
          <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      </div>
      <div className="mx-sh-b">
        <div className="mx-tkk big">
          <b className={saldo < 0 ? "mx-r" : ""}>
            {minus(euro(saldo))}
          </b>
          <span>
            {vorschlag && <i className="mx-lab">
              {"LOHNABZUG VORGESCHLAGEN"}
            </i>}
            {vorschlag ? " Die Kraftstoff-Stelle schlägt vor, die offene Differenz mit der nächsten Lohnabrechnung zu verrechnen. Fragen dazu im Chat Kraftstoff." : (saldoSatz || (saldo < 0 ? "Offene Differenz — wird mit der nächsten Freigabe verrechnet, sobald freigeschaltet." : "Kein offener Betrag."))}
          </span>
        </div>
        <h4 className="mx-nkq">
          {"Verlauf"}
        </h4>
        <div className="mx-rows">
          {verlauf.map((b) => (
            <div key={b.id} className="mx-row">
              <span className={"mx-ri " + (b.betrag < 0 ? "r" : "g")}>
                <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M5 2.5v19l2.5-1.6 2.5 1.6 2-1.6 2 1.6 2.5-1.6 2.5 1.6v-19l-2.5 1.6L14 2.5l-2 1.6-2-1.6-2.5 1.6z" />
                  <path d="M8.5 8.5h7M8.5 12h7M8.5 15.5h4" />
                </svg>
              </span>
              <span className="mx-tx">
                <b>
                  {GRUND_TITEL[b.grund] || b.grund || "—"}
                </b>
                <small>
                  {kurzTag(b.createdAt) + (b.notiz ? " · " + b.notiz : "")}
                </small>
              </span>
              <b className={"mx-amt " + (b.betrag < 0 ? "neg" : "pos")}>
                {minus(euro(b.betrag))}
              </b>
            </div>
          ))}
        </div>
        <p className="mx-nk-h">
          {"Ist der Beleg kleiner als das gesendete Geld, entsteht eine Differenz auf deinem Konto. Fragen dazu im Chat "}
          <b role="button" tabIndex={0} onClick={() => onTeam && onTeam("kraftstoff")} onKeyDown={tasteKlick(() => onTeam && onTeam("kraftstoff"))}>
            {"Kraftstoff"}
          </b>
          {" in Team."}
        </p>
      </div>
      <div className="mx-sh-f">
        <button className="mx-btn line" data-a="close" onClick={onClose}>
          {"Schließen"}
        </button>
        <button className="mx-btn gold" data-a="chatOpen" data-v="kraft" onClick={() => onTeam && onTeam("kraftstoff")}>
          <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M20.5 11.5a8.4 8.4 0 0 1-12.3 7.5L3.5 20.5l1.5-4.4a8.4 8.4 0 1 1 15.5-4.6z" />
            <path d="M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01" />
          </svg>
          {"Chat Kraftstoff"}
        </button>
      </div>
    </>
  );
}
