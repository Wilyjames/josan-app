// AUTO — conversion brute de maquettes/ma-mitarbeiter-app.html (coord/uebergabe),
// feuille « tkKonto » (onglet tank), 390×844, par scripts/maquette/blatt-zu-jsx.cjs.
// NE PAS ÉDITER À LA MAIN : relancer le script. Les données réelles se branchent ailleurs.
export default function TankBlattKontoBrut() {
  return (
    <div>
      <div className="md-sh-h">
        <span className="md-tic" style={{ "--c": "var(--gold-d)", "--c-s": "var(--gold-p)" }}>
          <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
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
        <button className="md-x" data-a="close" aria-label="Schließen">
          <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      </div>
      <div className="md-sh-b">
        <div className="md-tkk md-big">
          <b className="md-r">
            {"−3,20 €"}
          </b>
          <span>
            <i className="md-lab">
              {"LOHNABZUG VORGESCHLAGEN"}
            </i>
            {" Die Kraftstoff-Stelle schlägt vor, die offene Differenz mit der nächsten Lohnabrechnung zu verrechnen. Fragen dazu im Chat Kraftstoff."}
          </span>
        </div>
        <h4 className="md-nkq">
          {"Verlauf"}
        </h4>
        <div className="md-rows">
          <button className="md-row" data-a="tkDet" data-v="KA-109">
            <span className="md-ri md-r">
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5 2.5v19l2.5-1.6 2.5 1.6 2-1.6 2 1.6 2.5-1.6 2.5 1.6v-19l-2.5 1.6L14 2.5l-2 1.6-2-1.6-2.5 1.6z" />
                <path d="M8.5 8.5h7M8.5 12h7M8.5 15.5h4" />
              </svg>
            </span>
            <span className="md-tx">
              <b>
                {"Tankbeleg-Differenz"}
              </b>
              <small>
                {"29.10. · KA-109 · Beleg 51,90 € < gesendet 55,10 €"}
              </small>
            </span>
            <b className="md-amt md-neg">
              {"−3,20 €"}
            </b>
            <svg className="md-i md-chev" viewBox="0 0 24 24" aria-hidden="true">
              <path d="m9 18 6-6-6-6" />
            </svg>
          </button>
          <button className="md-row" data-a="tkDet" data-v="KA-097">
            <span className="md-ri md-g">
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5 2.5v19l2.5-1.6 2.5 1.6 2-1.6 2 1.6 2.5-1.6 2.5 1.6v-19l-2.5 1.6L14 2.5l-2 1.6-2-1.6-2.5 1.6z" />
                <path d="M8.5 8.5h7M8.5 12h7M8.5 15.5h4" />
              </svg>
            </span>
            <span className="md-tx">
              <b>
                {"Vom Lohn abgezogen"}
              </b>
              <small>
                {"30.09. · KA-097 · mit der Lohnabrechnung September"}
              </small>
            </span>
            <b className="md-amt md-pos">
              {"4,10 €"}
            </b>
            <svg className="md-i md-chev" viewBox="0 0 24 24" aria-hidden="true">
              <path d="m9 18 6-6-6-6" />
            </svg>
          </button>
          <button className="md-row" data-a="tkDet" data-v="KA-097">
            <span className="md-ri md-r">
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5 2.5v19l2.5-1.6 2.5 1.6 2-1.6 2 1.6 2.5-1.6 2.5 1.6v-19l-2.5 1.6L14 2.5l-2 1.6-2-1.6-2.5 1.6z" />
                <path d="M8.5 8.5h7M8.5 12h7M8.5 15.5h4" />
              </svg>
            </span>
            <span className="md-tx">
              <b>
                {"Tankbeleg-Differenz"}
              </b>
              <small>
                {"22.09. · KA-097 · Beleg 40,90 € < gesendet 45,00 €"}
              </small>
            </span>
            <b className="md-amt md-neg">
              {"−4,10 €"}
            </b>
            <svg className="md-i md-chev" viewBox="0 0 24 24" aria-hidden="true">
              <path d="m9 18 6-6-6-6" />
            </svg>
          </button>
        </div>
        <p className="md-nk-h">
          {"Ist der Beleg kleiner als das gesendete Geld, entsteht eine Differenz auf deinem Konto. Fragen dazu im Chat "}
          <b>
            {"Kraftstoff"}
          </b>
          {" in Team."}
        </p>
      </div>
      <div className="md-sh-f">
        <button className="md-btn md-line" data-a="close">
          {"Schließen"}
        </button>
        <button className="md-btn md-gold" data-a="chatOpen" data-v="kraft">
          <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M20.5 11.5a8.4 8.4 0 0 1-12.3 7.5L3.5 20.5l1.5-4.4a8.4 8.4 0 1 1 15.5-4.6z" />
            <path d="M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01" />
          </svg>
          {"Chat Kraftstoff"}
        </button>
      </div>
    </div>
  );
}
