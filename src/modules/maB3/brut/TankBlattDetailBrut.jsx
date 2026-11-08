// AUTO — conversion brute de maquettes/ma-mitarbeiter-app.html (coord/uebergabe),
// feuille « tkDet » (onglet tank), 390×844, par scripts/maquette/blatt-zu-jsx.cjs.
// NE PAS ÉDITER À LA MAIN : relancer le script. Les données réelles se branchent ailleurs.
export default function TankBlattDetailBrut() {
  return (
    <div>
      <div className="md-sh-h">
        <span className="md-tic" style={{ "--c": "var(--amber)", "--c-s": "var(--amber-s)" }}>
          <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 21V5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v16M3 21h13M15 9h2a2 2 0 0 1 2 2v5.5a1.5 1.5 0 0 0 3 0V8l-3-3M7 7h5" />
          </svg>
        </span>
        <span>
          <b>
            {"KA-118 · BS-021 · Hafenblock"}
          </b>
          <small>
            {"Mo., 02.11. · 07:00 – 15:30"}
          </small>
        </span>
        <button className="md-x" data-a="close" aria-label="Schließen">
          <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      </div>
      <div className="md-sh-b">
        <div className="md-tkst">
          <span className="md-on">
            <i />
            {"eingereicht"}
          </span>
          <span className="md-on">
            <i />
            {"angenommen"}
          </span>
          <span className="">
            <i />
            {"Beleg erhalten"}
          </span>
          <span className="">
            <i />
            {"abgeschlossen"}
          </span>
        </div>
        <div className="md-nk-sum">
          <div>
            <small>
              {"Strecke"}
            </small>
            <b>
              {"Lindenallee 8, 67346 Speyer"}
            </b>
            <b>
              {"→ Container am Tor 4, Hafenstraße"}
            </b>
            <span>
              {"… und zurück · ≈ 352 km ⇄"}
            </span>
          </div>
          <div>
            <small>
              {"Fahrzeug"}
            </small>
            <b>
              {"FZ-07 · VW Crafter"}
            </b>
          </div>
          <div>
            <small>
              {"Vorschlag"}
            </small>
            <b>
              {"64,97 €"}
            </b>
          </div>
          <div className="md-on">
            <small>
              {"✓ Freigegeben · gesendet am Mo., 02.11."}
            </small>
            <b>
              {"68,40 €"}
            </b>
            <span>
              {"Abweichung zum Vorschlag +3,43 € · Grund: Weiterfahrt BS-040 abends"}
            </span>
          </div>
        </div>
        <div className="md-sd-warn md-sm">
          <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 2.5v19l2.5-1.6 2.5 1.6 2-1.6 2 1.6 2.5-1.6 2.5 1.6v-19l-2.5 1.6L14 2.5l-2 1.6-2-1.6-2.5 1.6z" />
            <path d="M8.5 8.5h7M8.5 12h7M8.5 15.5h4" />
          </svg>
          <span>
            {"Tankbeleg fehlt — bitte Foto + Betrag einreichen. Der Beleg geht in Team zu dieser Anfrage."}
          </span>
        </div>
      </div>
      <div className="md-sh-f">
        <button className="md-btn md-line" data-a="chatOpen" data-v="kraft">
          <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M20.5 11.5a8.4 8.4 0 0 1-12.3 7.5L3.5 20.5l1.5-4.4a8.4 8.4 0 1 1 15.5-4.6z" />
            <path d="M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01" />
          </svg>
          {"Nachrichten zum Tankbeleg"}
        </button>
        <button className="md-btn md-gold" data-a="tkBeleg" data-v="KA-118">
          <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 2.5v19l2.5-1.6 2.5 1.6 2-1.6 2 1.6 2.5-1.6 2.5 1.6v-19l-2.5 1.6L14 2.5l-2 1.6-2-1.6-2.5 1.6z" />
            <path d="M8.5 8.5h7M8.5 12h7M8.5 15.5h4" />
          </svg>
          {"Beleg senden"}
        </button>
      </div>
    </div>
  );
}
