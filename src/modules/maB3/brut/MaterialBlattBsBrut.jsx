// AUTO — conversion brute de maquettes/ma-mitarbeiter-app.html (coord/uebergabe),
// feuille « mtBs » (onglet material), 390×844, par scripts/maquette/blatt-zu-jsx.cjs.
// NE PAS ÉDITER À LA MAIN : relancer le script. Les données réelles se branchent ailleurs.
export default function MaterialBlattBsBrut() {
  return (
    <div>
      <div className="mx-sh-h">
        <span className="mx-tic" style={{ "--c": "var(--mx-gold-tief)", "--c-s": "var(--akzent-weich)" }}>
          <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M3 21h18M5 21V8.5l7-4.5 7 4.5V21" />
            <path d="M9.5 21v-5h5v5M9 11h.01M15 11h.01" />
          </svg>
        </span>
        <span>
          <b>
            {"Material nach Baustelle"}
          </b>
          <small>
            {"4 Positionen · 2 Baustellen"}
          </small>
        </span>
        <button className="mx-x" data-a="close" aria-label="Schließen">
          <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      </div>
      <div className="mx-sh-b">
        <div className="mx-wk-s">
          <h4>
            {"BS-014 "}
            <small>
              {"Nordring · Gleis 3"}
            </small>
          </h4>
          <div className="mx-rows">
            <button className="mx-row" data-a="mtArt" data-v="M-4F7K2Q|BS-014">
              <span className="mx-ri">
                <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M21 8 12 3 3 8v8l9 5 9-5z" />
                  <path d="M3 8l9 5 9-5M12 13v8" />
                </svg>
              </span>
              <span className="mx-tx">
                <b>
                  {"Handlampe · 2 Stück"}
                </b>
                <small>
                  {"M-4F7K2Q · seit 02.11."}
                </small>
              </span>
              <svg className="mx-i mx-chev" viewBox="0 0 24 24" aria-hidden="true">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
            <button className="mx-row" data-a="mtArt" data-v="M-9P3W1X|BS-014">
              <span className="mx-ri">
                <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M21 8 12 3 3 8v8l9 5 9-5z" />
                  <path d="M3 8l9 5 9-5M12 13v8" />
                </svg>
              </span>
              <span className="mx-tx">
                <b>
                  {"Signalhorn · 1 Stück"}
                </b>
                <small>
                  {"M-9P3W1X · seit 02.11."}
                </small>
              </span>
              <svg className="mx-i mx-chev" viewBox="0 0 24 24" aria-hidden="true">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
            <button className="mx-row" data-a="mtArt" data-v="M-2R8T5Z|BS-014">
              <span className="mx-ri">
                <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M21 8 12 3 3 8v8l9 5 9-5z" />
                  <path d="M3 8l9 5 9-5M12 13v8" />
                </svg>
              </span>
              <span className="mx-tx">
                <b>
                  {"Funkgerät · 1 Stück"}
                </b>
                <small>
                  {"M-2R8T5Z-007 · seit 06.11."}
                </small>
              </span>
              <svg className="mx-i mx-chev" viewBox="0 0 24 24" aria-hidden="true">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
          </div>
        </div>
        <div className="mx-wk-s">
          <h4>
            {"BS-007 "}
            <small>
              {"Lindenhof · abgeschlossen"}
            </small>
          </h4>
          <div className="mx-rows">
            <button className="mx-row" data-a="mtArt" data-v="M-3V6B9J|BS-007">
              <span className="mx-ri">
                <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M21 8 12 3 3 8v8l9 5 9-5z" />
                  <path d="M3 8l9 5 9-5M12 13v8" />
                </svg>
              </span>
              <span className="mx-tx">
                <b>
                  {"Absperrgitter · 4 Stück"}
                </b>
                <small>
                  {"M-3V6B9J · seit 28.10. · zurück bis Fr., 13.11."}
                </small>
              </span>
              <svg className="mx-i mx-chev" viewBox="0 0 24 24" aria-hidden="true">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
          </div>
        </div>
      </div>
      <div className="mx-sh-f">
        <button className="mx-btn line" data-a="close">
          {"Schließen"}
        </button>
        <button className="mx-btn gold" data-a="mtScan">
          <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 7.5h3l1.5-2.5h7L17 7.5h3a1.5 1.5 0 0 1 1.5 1.5v9A1.5 1.5 0 0 1 20 19.5H4A1.5 1.5 0 0 1 2.5 18V9A1.5 1.5 0 0 1 4 7.5z" />
            <circle cx="12" cy="13" r="3.5" />
          </svg>
          {"QR-Code scannen"}
        </button>
      </div>
    </div>
  );
}
