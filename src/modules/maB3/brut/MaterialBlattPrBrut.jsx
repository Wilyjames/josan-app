// AUTO — conversion brute de maquettes/ma-mitarbeiter-app.html (coord/uebergabe),
// feuille « mtPr » (onglet material), 390×844, par scripts/maquette/blatt-zu-jsx.cjs.
// NE PAS ÉDITER À LA MAIN : relancer le script. Les données réelles se branchent ailleurs.
export default function MaterialBlattPrBrut() {
  return (
    <div>
      <div className="mx-sh-h">
        <span className="mx-tic" style={{ "--c": "var(--mx-gold-tief)", "--c-s": "var(--akzent-weich)" }}>
          <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
            <rect x="3" y="4" width="18" height="4.5" rx="1" />
            <path d="M5 8.5V19a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19V8.5M10 12.5h4" />
          </svg>
        </span>
        <span>
          <b>
            {"Rückgaben in Prüfung"}
          </b>
          <small>
            {"Die Materialwirtschaft prüft Foto und Zustand"}
          </small>
        </span>
        <button className="mx-x" data-a="close" aria-label="Schließen">
          <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      </div>
      <div className="mx-sh-b">
        <div className="mx-wk-s hl">
          <h4>
            {"In Prüfung (0)"}
          </h4>
          <div className="mx-none sm">
            {"Gerade ist keine Rückgabe in Prüfung."}
          </div>
        </div>
        <div className="mx-wk-s">
          <h4>
            {"Zuletzt entschieden"}
          </h4>
          <div className="mx-rows">
            <button className="mx-row" data-a="mtArt" data-v="M-8C4L7S">
              <span className="mx-ri g">
                <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                  <rect x="3" y="4" width="18" height="4.5" rx="1" />
                  <path d="M5 8.5V19a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19V8.5M10 12.5h4" />
                </svg>
              </span>
              <span className="mx-tx">
                <b>
                  {"Kabeltrommel 25 m · 1 Stück"}
                </b>
                <small>
                  {"Do., 05.11. 09:10 · BS-021 · neues Foto"}
                </small>
              </span>
              <span className="mx-mst g">
                {"akzeptiert"}
              </span>
            </button>
            <button className="mx-row" data-a="mtArt" data-v="M-8C4L7S">
              <span className="mx-ri r">
                <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                  <rect x="3" y="4" width="18" height="4.5" rx="1" />
                  <path d="M5 8.5V19a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19V8.5M10 12.5h4" />
                </svg>
              </span>
              <span className="mx-tx">
                <b>
                  {"Kabeltrommel 25 m · 1 Stück"}
                </b>
                <small>
                  {"Mi., 04.11. 15:40 · BS-021 · Foto unscharf, bitte erneut senden"}
                </small>
              </span>
              <span className="mx-mst r">
                {"abgelehnt"}
              </span>
            </button>
            <button className="mx-row" data-a="mtArt" data-v="M-3V6B9J">
              <span className="mx-ri g">
                <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                  <rect x="3" y="4" width="18" height="4.5" rx="1" />
                  <path d="M5 8.5V19a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19V8.5M10 12.5h4" />
                </svg>
              </span>
              <span className="mx-tx">
                <b>
                  {"Absperrgitter · 8 Stück"}
                </b>
                <small>
                  {"Di., 03.11. 16:10 · BS-021"}
                </small>
              </span>
              <span className="mx-mst g">
                {"akzeptiert"}
              </span>
            </button>
          </div>
        </div>
      </div>
      <div className="mx-sh-f">
        <button className="mx-btn line" data-a="close">
          {"Schließen"}
        </button>
        <button className="mx-btn gold" data-a="mtJump" data-v="bei">
          {"Noch bei mir"}
        </button>
      </div>
    </div>
  );
}
