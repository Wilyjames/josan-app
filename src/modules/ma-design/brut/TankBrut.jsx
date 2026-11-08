// AUTO — conversion brute de maquettes/ma-mitarbeiter-app.html (coord/uebergabe),
// onglet « tank », moment « vor », 390×844, par scripts/maquette/html-zu-jsx.cjs.
// NE PAS ÉDITER À LA MAIN : relancer le script. Les données réelles se branchent ailleurs.
export default function TankBrut() {
  return (
    <div className="mad">
      <header className="md-top">
        <span className="md-hi">
          <small>
            {"Mo., 09.11.2026"}
          </small>
          <b>
            {"Tank"}
          </b>
        </span>
        <button className="md-ib" data-a="open" data-v="bell" aria-label="Benachrichtigungen">
          <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 8.5a6 6 0 0 1 12 0c0 6.5 2.5 8.5 2.5 8.5h-17S6 15 6 8.5" />
            <path d="M10.3 20.5a1.9 1.9 0 0 0 3.4 0" />
          </svg>
          <i className="md-dotn">
            {"5"}
          </i>
        </button>
        <button className="md-avb" data-a="tab" data-v="profil" aria-label="Profil">
          <span className="md-av">
            {"13"}
          </span>
        </button>
      </header>
      <div className="md-page">
        <section className="md-hero md-tkh">
          <div className="md-k">
            {"Kraftstoff"}
          </div>
          <h2>
            {"Erst anfragen,"}
            <br />
            {"dann tanken."}
          </h2>
          <p className="md-hp">
            {"Die Disposition prüft die Anfrage und sendet dir das Geld. Danach schickst du den Beleg in Team."}
          </p>
          <button className="md-btn md-gold md-hcta" data-a="tkNew">
            <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 5v14M5 12h14" />
            </svg>
            {"Neue Anfrage"}
          </button>
          <div className="md-hst md-c3">
            <button data-a="tkJump" data-v="pruef">
              <b>
                {"1"}
              </b>
              <small>
                {"in Prüfung"}
              </small>
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
            <button className="md-warn" data-a="tf" data-v="tank">
              <b>
                {"2"}
              </b>
              <small>
                {"Belege offen"}
              </small>
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
            <button data-a="tkKonto">
              <b className="md-neg">
                {"−3,20 €"}
              </b>
              <small>
                {"Mein Konto"}
              </small>
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
          </div>
        </section>
        <section className="md-card md-tkw">
          <div className="md-sec-h">
            <h3>
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5 2.5v19l2.5-1.6 2.5 1.6 2-1.6 2 1.6 2.5-1.6 2.5 1.6v-19l-2.5 1.6L14 2.5l-2 1.6-2-1.6-2.5 1.6z" />
                <path d="M8.5 8.5h7M8.5 12h7M8.5 15.5h4" />
              </svg>
              {"Tankbeleg fehlt (2)"}
            </h3>
          </div>
          <p className="md-lead">
            {"Geld wurde ausgezahlt, der Beleg fehlt noch. Beleg fotografieren und in Team zur Anfrage senden."}
          </p>
          <div className="md-rows">
            <div className="md-tkm" role="button" tabIndex="0" data-a="tkDet" data-v="KA-118">
              <span className="md-ri md-r">
                <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M5 2.5v19l2.5-1.6 2.5 1.6 2-1.6 2 1.6 2.5-1.6 2.5 1.6v-19l-2.5 1.6L14 2.5l-2 1.6-2-1.6-2.5 1.6z" />
                  <path d="M8.5 8.5h7M8.5 12h7M8.5 15.5h4" />
                </svg>
              </span>
              <span className="md-tx">
                <b>
                  {"BS-021 · Hafenblock"}
                </b>
                <small>
                  {"KA-118 · 68,40 € am Mo., 02.11."}
                </small>
                <span className="md-mst md-r">
                  {"seit einer Woche offen"}
                </span>
              </span>
              <button className="md-mini md-gold" data-a="tkBeleg" data-v="KA-118">
                {"Senden"}
              </button>
            </div>
            <div className="md-tkm" role="button" tabIndex="0" data-a="tkDet" data-v="KA-121">
              <span className="md-ri md-r">
                <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M5 2.5v19l2.5-1.6 2.5 1.6 2-1.6 2 1.6 2.5-1.6 2.5 1.6v-19l-2.5 1.6L14 2.5l-2 1.6-2-1.6-2.5 1.6z" />
                  <path d="M8.5 8.5h7M8.5 12h7M8.5 15.5h4" />
                </svg>
              </span>
              <span className="md-tx">
                <b>
                  {"Besonderheit · Werkstatt"}
                </b>
                <small>
                  {"KA-121 · 42,00 € am Fr., 06.11."}
                </small>
                <span className="md-mst md-o">
                  {"Tankbeleg fehlt noch"}
                </span>
              </span>
              <button className="md-mini md-gold" data-a="tkBeleg" data-v="KA-121">
                {"Senden"}
              </button>
            </div>
          </div>
        </section>
        <section className="md-card">
          <div className="md-sec-h">
            <h3>
              {"Meine Woche · Kraftstoff"}
            </h3>
            <small>
              {"KW 46"}
            </small>
          </div>
          <div className="md-tkwk">
            <button className="" data-a="tkWk" data-v="schaetz">
              <small>
                {"Schätzung"}
              </small>
              <b>
                {"28,05 €"}
              </b>
              <span>
                {"1 Fahrt mit Auto · 152 km"}
              </span>
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
            <button className="" data-a="tkWk" data-v="ausg">
              <small>
                {"Ausgezahlt (Schicht)"}
              </small>
              <b>
                {"0,00 €"}
              </b>
              <span>
                {"noch nichts ausgezahlt"}
              </span>
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
            <button className="" data-a="tkWk" data-v="ohne">
              <small>
                {"Ausgezahlt (ohne Auto)"}
              </small>
              <b>
                {"0,00 €"}
              </b>
              <span>
                {"Schicht ohne „Du fährst“"}
              </span>
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
            <button className="" data-a="tkWk" data-v="auss">
              <small>
                {"Außerhalb des Plans"}
              </small>
              <b>
                {"0,00 €"}
              </b>
              <span>
                {"Besonderheiten"}
              </span>
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
            <button className="md-on" data-a="tkWk" data-v="rest">
              <small>
                {"Rest"}
              </small>
              <b>
                {"—"}
              </b>
              <span>
                {"noch nichts ausgezahlt"}
              </span>
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
          </div>
          <p className="md-lead">
            {"KA-124 wartet auf die Prüfung (Vorschlag 14,77 €). Tippe auf eine Zahl für die Details."}
          </p>
        </section>
        <section className="md-card" id="tk-liste">
          <div className="md-sec-h">
            <h3>
              {"Meine Anfragen"}
            </h3>
            <small>
              {"6"}
            </small>
          </div>
          <div className="md-tkl">
            <button className="md-tkc" data-a="tkDet" data-v="KA-124">
              <span className="md-tkc-i md-schicht">
                <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M3 21h18M5 21V8.5l7-4.5 7 4.5V21" />
                  <path d="M9.5 21v-5h5v5M9 11h.01M15 11h.01" />
                </svg>
              </span>
              <span className="md-tx">
                <span className="md-l1">
                  <b>
                    {"BS-014 · Nordring"}
                  </b>
                  <span className="md-mst md-o">
                    {"eingereicht"}
                  </span>
                </span>
                <small>
                  {"KA-124 · Fr., 06.11. · 07:00 – 16:00"}
                </small>
                <span className="md-tkc-n">
                  <i>
                    {"≈ 80 km ⇄"}
                  </i>
                  <i>
                    {"Vorschlag 14,77 €"}
                  </i>
                </span>
              </span>
              <svg className="md-i md-chev" viewBox="0 0 24 24" aria-hidden="true">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
            <button className="md-tkc" data-a="tkDet" data-v="KA-121">
              <span className="md-tkc-i md-bes">
                <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 3.5l1.8 4.9 4.9 1.8-4.9 1.8L12 16.9l-1.8-4.9-4.9-1.8 4.9-1.8z" />
                  <path d="M19 15.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z" />
                </svg>
              </span>
              <span className="md-tx">
                <span className="md-l1">
                  <b>
                    {"Besonderheit · Werkstatt"}
                  </b>
                  <span className="md-mst md-g">
                    {"angenommen"}
                  </span>
                </span>
                <small>
                  {"KA-121 · Fr., 06.11. · Inspektion FZ-07 nach Schichtende"}
                </small>
                <span className="md-tkc-n">
                  <i>
                    {"≈ 228 km ⇄"}
                  </i>
                  <i className="md-g">
                    {"✓ Freigegeben 42,00 €"}
                  </i>
                  <i className="md-r">
                    <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M5 2.5v19l2.5-1.6 2.5 1.6 2-1.6 2 1.6 2.5-1.6 2.5 1.6v-19l-2.5 1.6L14 2.5l-2 1.6-2-1.6-2.5 1.6z" />
                      <path d="M8.5 8.5h7M8.5 12h7M8.5 15.5h4" />
                    </svg>
                    {"Tankbeleg fehlt"}
                  </i>
                </span>
              </span>
              <svg className="md-i md-chev" viewBox="0 0 24 24" aria-hidden="true">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
            <button className="md-tkc" data-a="tkDet" data-v="KA-118">
              <span className="md-tkc-i md-schicht">
                <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M3 21h18M5 21V8.5l7-4.5 7 4.5V21" />
                  <path d="M9.5 21v-5h5v5M9 11h.01M15 11h.01" />
                </svg>
              </span>
              <span className="md-tx">
                <span className="md-l1">
                  <b>
                    {"BS-021 · Hafenblock"}
                  </b>
                  <span className="md-mst md-g">
                    {"angenommen"}
                  </span>
                </span>
                <small>
                  {"KA-118 · Mo., 02.11. · 07:00 – 15:30"}
                </small>
                <span className="md-tkc-n">
                  <i>
                    {"≈ 352 km ⇄"}
                  </i>
                  <i className="md-g">
                    {"✓ Freigegeben 68,40 €"}
                  </i>
                  <i className="md-r">
                    <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M5 2.5v19l2.5-1.6 2.5 1.6 2-1.6 2 1.6 2.5-1.6 2.5 1.6v-19l-2.5 1.6L14 2.5l-2 1.6-2-1.6-2.5 1.6z" />
                      <path d="M8.5 8.5h7M8.5 12h7M8.5 15.5h4" />
                    </svg>
                    {"Tankbeleg fehlt"}
                  </i>
                </span>
              </span>
              <svg className="md-i md-chev" viewBox="0 0 24 24" aria-hidden="true">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
            <button className="md-tkc" data-a="tkDet" data-v="KA-109">
              <span className="md-tkc-i md-schicht">
                <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M3 21h18M5 21V8.5l7-4.5 7 4.5V21" />
                  <path d="M9.5 21v-5h5v5M9 11h.01M15 11h.01" />
                </svg>
              </span>
              <span className="md-tx">
                <span className="md-l1">
                  <b>
                    {"BS-021 · Hafenblock"}
                  </b>
                  <span className="md-mst md-b">
                    {"Beleg erhalten"}
                  </span>
                </span>
                <small>
                  {"KA-109 · Di., 27.10. · 07:00 – 15:30"}
                </small>
                <span className="md-tkc-n">
                  <i>
                    {"≈ 298 km ⇄"}
                  </i>
                  <i className="md-g">
                    {"✓ Freigegeben 55,10 €"}
                  </i>
                  <i>
                    {"Beleg 51,90 €"}
                  </i>
                </span>
              </span>
              <svg className="md-i md-chev" viewBox="0 0 24 24" aria-hidden="true">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
            <button className="md-tkc" data-a="tkDet" data-v="KA-102">
              <span className="md-tkc-i md-bes">
                <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 3.5l1.8 4.9 4.9 1.8-4.9 1.8L12 16.9l-1.8-4.9-4.9-1.8 4.9-1.8z" />
                  <path d="M19 15.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z" />
                </svg>
              </span>
              <span className="md-tx">
                <span className="md-l1">
                  <b>
                    {"Besonderheit · Materialabholung"}
                  </b>
                  <span className="md-mst md-p">
                    {"abgeschlossen"}
                  </span>
                </span>
                <small>
                  {"KA-102 · Do., 22.10."}
                </small>
                <span className="md-tkc-n">
                  <i>
                    {"≈ 101 km ⇄"}
                  </i>
                  <i className="md-g">
                    {"✓ Freigegeben 18,60 €"}
                  </i>
                  <i>
                    {"Beleg 18,60 €"}
                  </i>
                </span>
              </span>
              <svg className="md-i md-chev" viewBox="0 0 24 24" aria-hidden="true">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
            <button className="md-tkc" data-a="tkDet" data-v="KA-097">
              <span className="md-tkc-i md-bes">
                <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 3.5l1.8 4.9 4.9 1.8-4.9 1.8L12 16.9l-1.8-4.9-4.9-1.8 4.9-1.8z" />
                  <path d="M19 15.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z" />
                </svg>
              </span>
              <span className="md-tx">
                <span className="md-l1">
                  <b>
                    {"Besonderheit · Fahrt für das Büro"}
                  </b>
                  <span className="md-mst md-r">
                    {"abgelehnt"}
                  </span>
                </span>
                <small>
                  {"KA-097 · Mo., 19.10."}
                </small>
                <span className="md-tkc-n">
                  <i>
                    {"≈ 122 km ⇄"}
                  </i>
                  <i>
                    {"Vorschlag 22,40 €"}
                  </i>
                </span>
                <span className="md-tkc-x">
                  {"✕ Ablehnungsgrund: Die Fahrt wurde schon mit KA-095 abgerechnet."}
                </span>
              </span>
              <svg className="md-i md-chev" viewBox="0 0 24 24" aria-hidden="true">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
          </div>
          <p className="md-lead" style={{ paddingBottom: "12px" }}>
            {"Neueste zuerst. Eine gesendete Anfrage kann man nicht ändern. Fragen dazu im Chat "}
            <b>
              {"Kraftstoff"}
            </b>
            {" in Team."}
          </p>
        </section>
        <section className="md-card">
          <div className="md-sec-h">
            <h3>
              {"Mein Kraftstoff-Konto"}
            </h3>
          </div>
          <button className="md-tkk" data-a="tkKonto">
            <b className="md-r">
              {"−3,20 €"}
            </b>
            <span>
              {"Offene Differenz — wird mit der nächsten Freigabe verrechnet, sobald freigeschaltet."}
            </span>
          </button>
          <button className="md-tkv" data-a="tkKonto">
            {"Verlauf ansehen (3)"}
          </button>
        </section>
        <div style={{ height: "6px" }} />
      </div>
    </div>
  );
}
