// AUTO — scripts/maquette/ma2-konvertieren.mjs stunden (Quelle origin/coord/uebergabe:maquettes/ma-mitarbeiter-app.html).
// Rohkonvertierung der Maquette, nicht von Hand geschrieben.

export function StundenSeiteTagBrut() {
  return (
    <div className="mad">
    <div className="md-page">
      <section className="md-hero md-sh2">
        <div className="md-mnav">
          <button data-a="stdMon" data-v="10" aria-label="Vormonat">
            <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="m9 18 6-6-6-6" />
            </svg>
          </button>
          <span>
            November 2026
          </span>
          <button data-a="stdMon" data-v="11" disabled aria-label="Nächster Monat">
            <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="m9 18 6-6-6-6" />
            </svg>
          </button>
        </div>
        {" "}
        <div className="md-k">
          Netto-Arbeitsstunden
        </div>
        <h2>
          31:55{" "}
          <small>
            h
          </small>
        </h2>
        {" "}
        <div className="md-meta">
          <span>
            4 Einsätze
          </span>
          <span>
            geplant +56:30 h
          </span>
          <span>
            Gesamt Okt.–Nov.: 73:05 h
          </span>
        </div>
      </section>
      <div className="md-kpis">
        <div className="md-kpi md-g">
          <small>
            Stundenkonto
          </small>
          <b>
            +3:30 h
          </b>
          <span>
            Vertrag 40 h/Woche · inkl. Gutschrift 16:00 h
          </span>
        </div>
        <div className="md-kpi">
          <small>
            Resturlaub
          </small>
          <b>
            11 Tage
          </b>
          <span>
            davon 2 verplant (19.–20.11.)
          </span>
        </div>
        {" "}
        <button className="md-kpi md-r" data-a="stdMiss">
          <small>
            Ist-Zeit fehlt
          </small>
          <b>
            1
          </b>
          <span>
            Jetzt nachtragen ›
          </span>
        </button>
      </div>
      <section className="md-card">
        <div className="md-sec-h">
          <h3>
            Netto je Woche
          </h3>
          <small>
            KW 40 – 47
          </small>
        </div>
        <div className="md-chartw">
          <svg className="md-wchart" viewBox="0 0 320 150" role="img" aria-label="Netto-Stunden je Woche, Soll 40 Stunden">
            <line x1="22" x2="320" y1="35.33333333333333" y2="35.33333333333333" className="md-soll" />
            <text x="18" y="38.33333333333333" className="md-ax" textAnchor="end">
              40
            </text>
            {" "}
            <g>
              <rect x="28.705" y="38.95833333333333" width="23.84" height="93.04166666666667" rx="4" className="md-b" />
              {" "}
              <text x="40.625" y="33.95833333333333" className="md-vl" textAnchor="middle">
                39
              </text>
              <text x="40.625" y="146" className="md-ax" textAnchor="middle">
                40
              </text>
            </g>
            <g>
              <rect x="65.955" y="32.91666666666667" width="23.84" height="99.08333333333333" rx="4" className="md-b" />
              {" "}
              <text x="77.875" y="27.91666666666667" className="md-vl" textAnchor="middle">
                41
              </text>
              <text x="77.875" y="146" className="md-ax" textAnchor="middle">
                41
              </text>
            </g>
            <g>
              <rect x="103.205" y="54.66666666666667" width="23.84" height="77.33333333333333" rx="4" className="md-b" />
              {" "}
              <text x="115.125" y="49.66666666666667" className="md-vl" textAnchor="middle">
                32
              </text>
              <text x="115.125" y="146" className="md-ax" textAnchor="middle">
                42
              </text>
            </g>
            <g>
              <rect x="140.455" y="34.72916666666667" width="23.84" height="97.27083333333333" rx="4" className="md-b" />
              {" "}
              <text x="152.375" y="29.72916666666667" className="md-vl" textAnchor="middle">
                40
              </text>
              <text x="152.375" y="146" className="md-ax" textAnchor="middle">
                43
              </text>
            </g>
            <g>
              <rect x="177.705" y="43.1875" width="23.84" height="88.8125" rx="4" className="md-b" />
              {" "}
              <text x="189.625" y="38.1875" className="md-vl" textAnchor="middle">
                37
              </text>
              <text x="189.625" y="146" className="md-ax" textAnchor="middle">
                44
              </text>
            </g>
            <g>
              <rect x="214.955" y="54.86805555555556" width="23.84" height="77.13194444444444" rx="4" className="md-b" />
              {" "}
              <text x="226.875" y="49.86805555555556" className="md-vl" textAnchor="middle">
                32
              </text>
              <text x="226.875" y="146" className="md-ax" textAnchor="middle">
                45
              </text>
            </g>
            <g>
              <rect x="252.205" y="35.33333333333333" width="23.84" height="96.66666666666667" rx="4" className="md-pl" />
              {" "}
              <text x="264.125" y="30.33333333333333" className="md-vl" textAnchor="middle">
                40
              </text>
              <text x="264.125" y="146" className="md-ax md-c" textAnchor="middle">
                46
              </text>
            </g>
            <g>
              <rect x="289.455" y="92.125" width="23.84" height="39.875" rx="4" className="md-pl" />
              {" "}
              <text x="301.375" y="87.125" className="md-vl" textAnchor="middle">
                17
              </text>
              <text x="301.375" y="146" className="md-ax" textAnchor="middle">
                47
              </text>
            </g>
          </svg>
          <div className="md-wleg">
            <span>
              <i className="md-b" />
              geleistet
            </span>
            <span>
              <i className="md-pl" />
              geplant
            </span>
            <span>
              <i className="md-sl" />
              Soll 40 h
            </span>
          </div>
        </div>
      </section>
      <section className="md-card">
        <div className="md-sec-h">
          <h3>
            Verlauf
          </h3>
          <span className="md-seg md-sm" style={{ marginLeft: "auto" }}>
            <button data-a="stdSeg" data-v="tag" aria-pressed="true">
              Tag
            </button>
            <button data-a="stdSeg" data-v="woche" aria-pressed="false">
              Woche
            </button>
            <button data-a="stdSeg" data-v="monat" aria-pressed="false">
              Monat
            </button>
          </span>
        </div>
        {" "}
        <p className="md-lead">
          So rechnet die Lohnabrechnung: vom Lohn-Manager abgerechnete Stunden zuerst, dann bestätigte Ist-Zeiten, sonst der Plan. Gezählt wird erst nach Schichtende. Storniert zählt nicht.
        </p>
        <div className="md-grp-l">
          Geplant
        </div>
        <button className="md-srow md-dim" data-a="stdDay" data-v="s5">
          <span className="md-sdt">
            <small>
              Mo
            </small>
            <b>
              09.11.
            </b>
          </span>
          <span className="md-tx">
            <b>
              BS-014 · Nordring
            </b>
            <small>
              150 SA · 07:00 – 16:00
            </small>
          </span>
          <span className="md-mst md-o">
            läuft heute
          </span>
          <b className="md-hh">
            8:15
          </b>
        </button>
        <button className="md-srow md-dim" data-a="stdDay" data-v="s6">
          <span className="md-sdt">
            <small>
              Di
            </small>
            <b>
              10.11.
            </b>
          </span>
          <span className="md-tx">
            <b>
              BS-014 · Nordring
            </b>
            <small>
              150 SA · 07:00 – 16:00
            </small>
          </span>
          <span className="md-mst md-p">
            geplant
          </span>
          <b className="md-hh">
            8:15
          </b>
        </button>
        <button className="md-srow md-dim" data-a="stdDay" data-v="s7">
          <span className="md-sdt">
            <small>
              Mi
            </small>
            <b>
              11.11.
            </b>
          </span>
          <span className="md-tx">
            <b>
              BS-021 · Hafenblock
            </b>
            <small>
              200 HELFER · 07:00 – 15:30
            </small>
          </span>
          <span className="md-mst md-p">
            geplant
          </span>
          <b className="md-hh">
            8:00
          </b>
        </button>
        <button className="md-srow md-dim" data-a="stdDay" data-v="s8">
          <span className="md-sdt">
            <small>
              Fr
            </small>
            <b>
              13.11.
            </b>
          </span>
          <span className="md-tx">
            <b>
              BS-021 · Hafenblock
            </b>
            <small>
              200 HELFER · 07:00 – 15:30
            </small>
          </span>
          <span className="md-mst md-p">
            geplant
          </span>
          <b className="md-hh">
            8:00
          </b>
        </button>
        <button className="md-srow md-dim" data-a="stdDay" data-v="s9">
          <span className="md-sdt">
            <small>
              Sa
            </small>
            <b>
              14.11.
            </b>
          </span>
          <span className="md-tx">
            <b>
              BS-040 · BÜ Lindenweg
            </b>
            <small>
              325 BÜP · 21:00 – 05:00
            </small>
          </span>
          <span className="md-mst md-p">
            geplant
          </span>
          <b className="md-hh">
            7:30
          </b>
        </button>
        <div className="md-grp-l">
          Geleistet
        </div>
        <button className="md-srow" data-a="stdDay" data-v="s4">
          <span className="md-sdt">
            <small>
              Fr
            </small>
            <b>
              06.11.
            </b>
          </span>
          <span className="md-tx">
            <b>
              BS-014 · Nordring
            </b>
            <small>
              150 SA · 07:00 – 16:00
            </small>
          </span>
          <span className="md-mst md-o">
            abgerechnet
          </span>
          <b className="md-hh">
            8:00
          </b>
        </button>
        <button className="md-srow" data-a="stdDay" data-v="s3">
          <span className="md-sdt">
            <small>
              Do
            </small>
            <b>
              05.11.
            </b>
          </span>
          <span className="md-tx">
            <b>
              BS-040 · BÜ Lindenweg
            </b>
            <small>
              325 BÜP · 22:00 – 06:10 · Nacht
            </small>
          </span>
          <span className="md-mst md-g">
            Ist
          </span>
          <b className="md-hh">
            7:40
          </b>
        </button>
        <button className="md-srow" data-a="stdDay" data-v="s2">
          <span className="md-sdt">
            <small>
              Di
            </small>
            <b>
              03.11.
            </b>
          </span>
          <span className="md-tx">
            <b>
              BS-021 · Hafenblock
            </b>
            <small>
              150 SA · 07:00 – 15:30
            </small>
          </span>
          <span className="md-mst md-r">
            Ist fehlt
          </span>
          <b className="md-hh">
            8:00
          </b>
        </button>
        <button className="md-srow" data-a="stdDay" data-v="s1">
          <span className="md-sdt">
            <small>
              Mo
            </small>
            <b>
              02.11.
            </b>
          </span>
          <span className="md-tx">
            <b>
              BS-021 · Hafenblock
            </b>
            <small>
              200 HELFER · 06:55 – 15:40
            </small>
          </span>
          <span className="md-mst md-g">
            Ist
          </span>
          <b className="md-hh">
            8:15
          </b>
        </button>
        <div style={{ height: "8px" }} />
      </section>
      <section className="md-card">
        <div className="md-sec-h">
          <h3>
            Urlaub & Stundenkonto
          </h3>
        </div>
        <div className="md-ul">
          <div className="md-ur">
            <span>
              Urlaubsanspruch 2026
            </span>
            <b>
              24 Tage
            </b>
          </div>
          {" "}
          <div className="md-ur">
            <span>
              Übertrag aus Vorjahr (gilt bis 31.03.)
            </span>
            <b>
              0 Tage
            </b>
          </div>
          {" "}
          <div className="md-ur">
            <span>
              Genommen 2026
            </span>
            <b>
              13 Tage{" "}
              <i className="md-mst">
                gebucht 14 · −1 verdrängt
              </i>
            </b>
          </div>
          {" "}
          <div className="md-ur">
            <span>
              Resturlaub verfügbar
            </span>
            <b className="md-gr">
              11 Tage
            </b>
          </div>
          {" "}
          <div className="md-ubar">
            <i style={{ width: "54.166666666666664%" }} />
            <i className="md-pl" style={{ width: "8.333333333333332%" }} />
          </div>
          {" "}
          <div className="md-ur md-sep">
            <span>
              Stundenkonto · Okt.–Nov.
            </span>
            <b className="md-gr">
              +3:30 h
            </b>
          </div>
          {" "}
          <div className="md-ur">
            <span>
              davon Gutschrift (Urlaub/Krank/Feiertag)
            </span>
            <b>
              16:00 h
            </b>
          </div>
          {" "}
          <div className="md-ur">
            <span>
              Vertrag
            </span>
            <b>
              40 h/Woche
            </b>
          </div>
          {" "}
          <p className="md-hint2">
            Stand aus der Urlaubs-Verwaltung, nicht neu berechnet. „Verdrängt“: ein Urlaubstag, an dem du krank gemeldet warst, zählt nicht als Urlaub. Übertrag aus dem Vorjahr verfällt am 31.03., wenn er bis dahin nicht genommen ist.
          </p>
          {" "}
          <button className="md-btn md-line md-full" data-a="tf" data-v="urlaub">
            <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
            </svg>
            Urlaub beantragen
          </button>
        </div>
      </section>
      <div style={{ height: "6px" }} />
    </div>
    </div>
  );
}

export function StundenSeiteWocheBrut() {
  return (
    <div className="mad">
    <div className="md-page">
      <section className="md-hero md-sh2">
        <div className="md-mnav">
          <button data-a="stdMon" data-v="10" aria-label="Vormonat">
            <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="m9 18 6-6-6-6" />
            </svg>
          </button>
          <span>
            November 2026
          </span>
          <button data-a="stdMon" data-v="11" disabled aria-label="Nächster Monat">
            <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="m9 18 6-6-6-6" />
            </svg>
          </button>
        </div>
        {" "}
        <div className="md-k">
          Netto-Arbeitsstunden
        </div>
        <h2>
          31:55{" "}
          <small>
            h
          </small>
        </h2>
        {" "}
        <div className="md-meta">
          <span>
            4 Einsätze
          </span>
          <span>
            geplant +56:30 h
          </span>
          <span>
            Gesamt Okt.–Nov.: 73:05 h
          </span>
        </div>
      </section>
      <div className="md-kpis">
        <div className="md-kpi md-g">
          <small>
            Stundenkonto
          </small>
          <b>
            +3:30 h
          </b>
          <span>
            Vertrag 40 h/Woche · inkl. Gutschrift 16:00 h
          </span>
        </div>
        <div className="md-kpi">
          <small>
            Resturlaub
          </small>
          <b>
            11 Tage
          </b>
          <span>
            davon 2 verplant (19.–20.11.)
          </span>
        </div>
        {" "}
        <button className="md-kpi md-r" data-a="stdMiss">
          <small>
            Ist-Zeit fehlt
          </small>
          <b>
            1
          </b>
          <span>
            Jetzt nachtragen ›
          </span>
        </button>
      </div>
      <section className="md-card">
        <div className="md-sec-h">
          <h3>
            Netto je Woche
          </h3>
          <small>
            KW 40 – 47
          </small>
        </div>
        <div className="md-chartw">
          <svg className="md-wchart" viewBox="0 0 320 150" role="img" aria-label="Netto-Stunden je Woche, Soll 40 Stunden">
            <line x1="22" x2="320" y1="35.33333333333333" y2="35.33333333333333" className="md-soll" />
            <text x="18" y="38.33333333333333" className="md-ax" textAnchor="end">
              40
            </text>
            {" "}
            <g>
              <rect x="28.705" y="38.95833333333333" width="23.84" height="93.04166666666667" rx="4" className="md-b" />
              {" "}
              <text x="40.625" y="33.95833333333333" className="md-vl" textAnchor="middle">
                39
              </text>
              <text x="40.625" y="146" className="md-ax" textAnchor="middle">
                40
              </text>
            </g>
            <g>
              <rect x="65.955" y="32.91666666666667" width="23.84" height="99.08333333333333" rx="4" className="md-b" />
              {" "}
              <text x="77.875" y="27.91666666666667" className="md-vl" textAnchor="middle">
                41
              </text>
              <text x="77.875" y="146" className="md-ax" textAnchor="middle">
                41
              </text>
            </g>
            <g>
              <rect x="103.205" y="54.66666666666667" width="23.84" height="77.33333333333333" rx="4" className="md-b" />
              {" "}
              <text x="115.125" y="49.66666666666667" className="md-vl" textAnchor="middle">
                32
              </text>
              <text x="115.125" y="146" className="md-ax" textAnchor="middle">
                42
              </text>
            </g>
            <g>
              <rect x="140.455" y="34.72916666666667" width="23.84" height="97.27083333333333" rx="4" className="md-b" />
              {" "}
              <text x="152.375" y="29.72916666666667" className="md-vl" textAnchor="middle">
                40
              </text>
              <text x="152.375" y="146" className="md-ax" textAnchor="middle">
                43
              </text>
            </g>
            <g>
              <rect x="177.705" y="43.1875" width="23.84" height="88.8125" rx="4" className="md-b" />
              {" "}
              <text x="189.625" y="38.1875" className="md-vl" textAnchor="middle">
                37
              </text>
              <text x="189.625" y="146" className="md-ax" textAnchor="middle">
                44
              </text>
            </g>
            <g>
              <rect x="214.955" y="54.86805555555556" width="23.84" height="77.13194444444444" rx="4" className="md-b" />
              {" "}
              <text x="226.875" y="49.86805555555556" className="md-vl" textAnchor="middle">
                32
              </text>
              <text x="226.875" y="146" className="md-ax" textAnchor="middle">
                45
              </text>
            </g>
            <g>
              <rect x="252.205" y="35.33333333333333" width="23.84" height="96.66666666666667" rx="4" className="md-pl" />
              {" "}
              <text x="264.125" y="30.33333333333333" className="md-vl" textAnchor="middle">
                40
              </text>
              <text x="264.125" y="146" className="md-ax md-c" textAnchor="middle">
                46
              </text>
            </g>
            <g>
              <rect x="289.455" y="92.125" width="23.84" height="39.875" rx="4" className="md-pl" />
              {" "}
              <text x="301.375" y="87.125" className="md-vl" textAnchor="middle">
                17
              </text>
              <text x="301.375" y="146" className="md-ax" textAnchor="middle">
                47
              </text>
            </g>
          </svg>
          <div className="md-wleg">
            <span>
              <i className="md-b" />
              geleistet
            </span>
            <span>
              <i className="md-pl" />
              geplant
            </span>
            <span>
              <i className="md-sl" />
              Soll 40 h
            </span>
          </div>
        </div>
      </section>
      <section className="md-card">
        <div className="md-sec-h">
          <h3>
            Verlauf
          </h3>
          <span className="md-seg md-sm" style={{ marginLeft: "auto" }}>
            <button data-a="stdSeg" data-v="tag" aria-pressed="false">
              Tag
            </button>
            <button data-a="stdSeg" data-v="woche" aria-pressed="true">
              Woche
            </button>
            <button data-a="stdSeg" data-v="monat" aria-pressed="false">
              Monat
            </button>
          </span>
        </div>
        {" "}
        <p className="md-lead">
          So rechnet die Lohnabrechnung: vom Lohn-Manager abgerechnete Stunden zuerst, dann bestätigte Ist-Zeiten, sonst der Plan. Gezählt wird erst nach Schichtende. Storniert zählt nicht.
        </p>
        <div className="md-srow md-st">
          <span className="md-tx">
            <b>
              KW 47
            </b>
            <small>
              geplant · 2 Tage Urlaub
            </small>
          </span>
          <b className="md-hh">
            16:30
          </b>
        </div>
        <div className="md-srow md-st">
          <span className="md-tx">
            <b>
              KW 46 · diese Woche
            </b>
            <small>
              geplant
            </small>
          </span>
          <b className="md-hh">
            40:00
          </b>
        </div>
        <div className="md-srow md-st">
          <span className="md-tx">
            <b>
              KW 45
            </b>
            <small>
              geleistet
            </small>
          </span>
          <b className="md-hh">
            31:55
          </b>
        </div>
        <div className="md-srow md-st">
          <span className="md-tx">
            <b>
              KW 44
            </b>
            <small>
              geleistet
            </small>
          </span>
          <b className="md-hh">
            36:45
          </b>
        </div>
        <div className="md-srow md-st">
          <span className="md-tx">
            <b>
              KW 43
            </b>
            <small>
              geleistet
            </small>
          </span>
          <b className="md-hh">
            40:15
          </b>
        </div>
        <div className="md-srow md-st">
          <span className="md-tx">
            <b>
              KW 42
            </b>
            <small>
              geleistet · 2 Tage Urlaub
            </small>
          </span>
          <b className="md-hh">
            32:00
          </b>
        </div>
        <div className="md-srow md-st">
          <span className="md-tx">
            <b>
              KW 41
            </b>
            <small>
              geleistet
            </small>
          </span>
          <b className="md-hh">
            41:00
          </b>
        </div>
        <div className="md-srow md-st">
          <span className="md-tx">
            <b>
              KW 40
            </b>
            <small>
              geleistet
            </small>
          </span>
          <b className="md-hh">
            38:30
          </b>
        </div>
        <div style={{ height: "8px" }} />
      </section>
      <section className="md-card">
        <div className="md-sec-h">
          <h3>
            Urlaub & Stundenkonto
          </h3>
        </div>
        <div className="md-ul">
          <div className="md-ur">
            <span>
              Urlaubsanspruch 2026
            </span>
            <b>
              24 Tage
            </b>
          </div>
          {" "}
          <div className="md-ur">
            <span>
              Übertrag aus Vorjahr (gilt bis 31.03.)
            </span>
            <b>
              0 Tage
            </b>
          </div>
          {" "}
          <div className="md-ur">
            <span>
              Genommen 2026
            </span>
            <b>
              13 Tage{" "}
              <i className="md-mst">
                gebucht 14 · −1 verdrängt
              </i>
            </b>
          </div>
          {" "}
          <div className="md-ur">
            <span>
              Resturlaub verfügbar
            </span>
            <b className="md-gr">
              11 Tage
            </b>
          </div>
          {" "}
          <div className="md-ubar">
            <i style={{ width: "54.166666666666664%" }} />
            <i className="md-pl" style={{ width: "8.333333333333332%" }} />
          </div>
          {" "}
          <div className="md-ur md-sep">
            <span>
              Stundenkonto · Okt.–Nov.
            </span>
            <b className="md-gr">
              +3:30 h
            </b>
          </div>
          {" "}
          <div className="md-ur">
            <span>
              davon Gutschrift (Urlaub/Krank/Feiertag)
            </span>
            <b>
              16:00 h
            </b>
          </div>
          {" "}
          <div className="md-ur">
            <span>
              Vertrag
            </span>
            <b>
              40 h/Woche
            </b>
          </div>
          {" "}
          <p className="md-hint2">
            Stand aus der Urlaubs-Verwaltung, nicht neu berechnet. „Verdrängt“: ein Urlaubstag, an dem du krank gemeldet warst, zählt nicht als Urlaub. Übertrag aus dem Vorjahr verfällt am 31.03., wenn er bis dahin nicht genommen ist.
          </p>
          {" "}
          <button className="md-btn md-line md-full" data-a="tf" data-v="urlaub">
            <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
            </svg>
            Urlaub beantragen
          </button>
        </div>
      </section>
      <div style={{ height: "6px" }} />
    </div>
    </div>
  );
}

export function StundenSeiteMonatBrut() {
  return (
    <div className="mad">
    <div className="md-page">
      <section className="md-hero md-sh2">
        <div className="md-mnav">
          <button data-a="stdMon" data-v="10" aria-label="Vormonat">
            <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="m9 18 6-6-6-6" />
            </svg>
          </button>
          <span>
            November 2026
          </span>
          <button data-a="stdMon" data-v="11" disabled aria-label="Nächster Monat">
            <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="m9 18 6-6-6-6" />
            </svg>
          </button>
        </div>
        {" "}
        <div className="md-k">
          Netto-Arbeitsstunden
        </div>
        <h2>
          31:55{" "}
          <small>
            h
          </small>
        </h2>
        {" "}
        <div className="md-meta">
          <span>
            4 Einsätze
          </span>
          <span>
            geplant +56:30 h
          </span>
          <span>
            Gesamt Okt.–Nov.: 73:05 h
          </span>
        </div>
      </section>
      <div className="md-kpis">
        <div className="md-kpi md-g">
          <small>
            Stundenkonto
          </small>
          <b>
            +3:30 h
          </b>
          <span>
            Vertrag 40 h/Woche · inkl. Gutschrift 16:00 h
          </span>
        </div>
        <div className="md-kpi">
          <small>
            Resturlaub
          </small>
          <b>
            11 Tage
          </b>
          <span>
            davon 2 verplant (19.–20.11.)
          </span>
        </div>
        {" "}
        <button className="md-kpi md-r" data-a="stdMiss">
          <small>
            Ist-Zeit fehlt
          </small>
          <b>
            1
          </b>
          <span>
            Jetzt nachtragen ›
          </span>
        </button>
      </div>
      <section className="md-card">
        <div className="md-sec-h">
          <h3>
            Netto je Woche
          </h3>
          <small>
            KW 40 – 47
          </small>
        </div>
        <div className="md-chartw">
          <svg className="md-wchart" viewBox="0 0 320 150" role="img" aria-label="Netto-Stunden je Woche, Soll 40 Stunden">
            <line x1="22" x2="320" y1="35.33333333333333" y2="35.33333333333333" className="md-soll" />
            <text x="18" y="38.33333333333333" className="md-ax" textAnchor="end">
              40
            </text>
            {" "}
            <g>
              <rect x="28.705" y="38.95833333333333" width="23.84" height="93.04166666666667" rx="4" className="md-b" />
              {" "}
              <text x="40.625" y="33.95833333333333" className="md-vl" textAnchor="middle">
                39
              </text>
              <text x="40.625" y="146" className="md-ax" textAnchor="middle">
                40
              </text>
            </g>
            <g>
              <rect x="65.955" y="32.91666666666667" width="23.84" height="99.08333333333333" rx="4" className="md-b" />
              {" "}
              <text x="77.875" y="27.91666666666667" className="md-vl" textAnchor="middle">
                41
              </text>
              <text x="77.875" y="146" className="md-ax" textAnchor="middle">
                41
              </text>
            </g>
            <g>
              <rect x="103.205" y="54.66666666666667" width="23.84" height="77.33333333333333" rx="4" className="md-b" />
              {" "}
              <text x="115.125" y="49.66666666666667" className="md-vl" textAnchor="middle">
                32
              </text>
              <text x="115.125" y="146" className="md-ax" textAnchor="middle">
                42
              </text>
            </g>
            <g>
              <rect x="140.455" y="34.72916666666667" width="23.84" height="97.27083333333333" rx="4" className="md-b" />
              {" "}
              <text x="152.375" y="29.72916666666667" className="md-vl" textAnchor="middle">
                40
              </text>
              <text x="152.375" y="146" className="md-ax" textAnchor="middle">
                43
              </text>
            </g>
            <g>
              <rect x="177.705" y="43.1875" width="23.84" height="88.8125" rx="4" className="md-b" />
              {" "}
              <text x="189.625" y="38.1875" className="md-vl" textAnchor="middle">
                37
              </text>
              <text x="189.625" y="146" className="md-ax" textAnchor="middle">
                44
              </text>
            </g>
            <g>
              <rect x="214.955" y="54.86805555555556" width="23.84" height="77.13194444444444" rx="4" className="md-b" />
              {" "}
              <text x="226.875" y="49.86805555555556" className="md-vl" textAnchor="middle">
                32
              </text>
              <text x="226.875" y="146" className="md-ax" textAnchor="middle">
                45
              </text>
            </g>
            <g>
              <rect x="252.205" y="35.33333333333333" width="23.84" height="96.66666666666667" rx="4" className="md-pl" />
              {" "}
              <text x="264.125" y="30.33333333333333" className="md-vl" textAnchor="middle">
                40
              </text>
              <text x="264.125" y="146" className="md-ax md-c" textAnchor="middle">
                46
              </text>
            </g>
            <g>
              <rect x="289.455" y="92.125" width="23.84" height="39.875" rx="4" className="md-pl" />
              {" "}
              <text x="301.375" y="87.125" className="md-vl" textAnchor="middle">
                17
              </text>
              <text x="301.375" y="146" className="md-ax" textAnchor="middle">
                47
              </text>
            </g>
          </svg>
          <div className="md-wleg">
            <span>
              <i className="md-b" />
              geleistet
            </span>
            <span>
              <i className="md-pl" />
              geplant
            </span>
            <span>
              <i className="md-sl" />
              Soll 40 h
            </span>
          </div>
        </div>
      </section>
      <section className="md-card">
        <div className="md-sec-h">
          <h3>
            Verlauf
          </h3>
          <span className="md-seg md-sm" style={{ marginLeft: "auto" }}>
            <button data-a="stdSeg" data-v="tag" aria-pressed="false">
              Tag
            </button>
            <button data-a="stdSeg" data-v="woche" aria-pressed="false">
              Woche
            </button>
            <button data-a="stdSeg" data-v="monat" aria-pressed="true">
              Monat
            </button>
          </span>
        </div>
        {" "}
        <p className="md-lead">
          So rechnet die Lohnabrechnung: vom Lohn-Manager abgerechnete Stunden zuerst, dann bestätigte Ist-Zeiten, sonst der Plan. Gezählt wird erst nach Schichtende. Storniert zählt nicht.
        </p>
        <div className="md-srow md-st">
          <span className="md-tx">
            <b>
              November 2026
            </b>
            <small>
              4 Einsätze
            </small>
          </span>
          <b className="md-hh">
            31:55
          </b>
        </div>
        <div className="md-srow md-st">
          <span className="md-tx">
            <b>
              Oktober 2026
            </b>
            <small>
              5 Einsätze · abgeschlossen
            </small>
          </span>
          <b className="md-hh">
            41:10
          </b>
        </div>
        <div style={{ height: "8px" }} />
      </section>
      <section className="md-card">
        <div className="md-sec-h">
          <h3>
            Urlaub & Stundenkonto
          </h3>
        </div>
        <div className="md-ul">
          <div className="md-ur">
            <span>
              Urlaubsanspruch 2026
            </span>
            <b>
              24 Tage
            </b>
          </div>
          {" "}
          <div className="md-ur">
            <span>
              Übertrag aus Vorjahr (gilt bis 31.03.)
            </span>
            <b>
              0 Tage
            </b>
          </div>
          {" "}
          <div className="md-ur">
            <span>
              Genommen 2026
            </span>
            <b>
              13 Tage{" "}
              <i className="md-mst">
                gebucht 14 · −1 verdrängt
              </i>
            </b>
          </div>
          {" "}
          <div className="md-ur">
            <span>
              Resturlaub verfügbar
            </span>
            <b className="md-gr">
              11 Tage
            </b>
          </div>
          {" "}
          <div className="md-ubar">
            <i style={{ width: "54.166666666666664%" }} />
            <i className="md-pl" style={{ width: "8.333333333333332%" }} />
          </div>
          {" "}
          <div className="md-ur md-sep">
            <span>
              Stundenkonto · Okt.–Nov.
            </span>
            <b className="md-gr">
              +3:30 h
            </b>
          </div>
          {" "}
          <div className="md-ur">
            <span>
              davon Gutschrift (Urlaub/Krank/Feiertag)
            </span>
            <b>
              16:00 h
            </b>
          </div>
          {" "}
          <div className="md-ur">
            <span>
              Vertrag
            </span>
            <b>
              40 h/Woche
            </b>
          </div>
          {" "}
          <p className="md-hint2">
            Stand aus der Urlaubs-Verwaltung, nicht neu berechnet. „Verdrängt“: ein Urlaubstag, an dem du krank gemeldet warst, zählt nicht als Urlaub. Übertrag aus dem Vorjahr verfällt am 31.03., wenn er bis dahin nicht genommen ist.
          </p>
          {" "}
          <button className="md-btn md-line md-full" data-a="tf" data-v="urlaub">
            <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
            </svg>
            Urlaub beantragen
          </button>
        </div>
      </section>
      <div style={{ height: "6px" }} />
    </div>
    </div>
  );
}

export function StundenBlattAbgerechnetBrut() {
  return (
    <div className="mad">
      <div className="md-sheet md-on" role="dialog" aria-modal="true">
      <div className="md-sh-h">
        <span className="md-tic" style={{ "--c": "var(--gold-d)", "--c-s": "var(--gold-p)" }}>
          <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="9.5" />
            <path d="M12 6.5V12l3.5 2" />
          </svg>
        </span>
        <span>
          <b>
            Do., 29.10.2026
          </b>
          <small>
            BS-014 · 150 SA
          </small>
        </span>
        <button className="md-x" data-a="close" aria-label="Schließen">
          <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      </div>
      <div className="md-sh-b">
        <div className="md-cmp">
          <div className="">
            <small>
              Plan
            </small>
            <b>
              8:15 h
            </b>
            <span>
              07:00 – 16:00
            </span>
          </div>
          <div className="">
            <small>
              Ist (bestätigt)
            </small>
            <b>
              9:10 h
            </b>
            <span>
              07:00 – 17:10
            </span>
          </div>
          <div className="md-on">
            <small>
              Abgerechnet
            </small>
            <b>
              9:00 h
            </b>
            <span>
              Ende laut Leistungsnachweis 16:45
            </span>
          </div>
        </div>
        {" "}
        <div className="md-info" style={{ fontSize: "13px" }}>
          <b>
            Stunden vom Lohn-Manager abgerechnet
          </b>
          <br />
          Ende laut Leistungsnachweis 16:45 · MA-23 · Lohnbuchhaltung
        </div>
        {" "}
        <div className="md-info" style={{ fontSize: "13px" }}>
          Monat abgeschlossen: keine Änderung mehr möglich. Fehlt etwas, schreib der Lohnbuchhaltung in Team.
        </div>
        {" "}
        <div className="md-info" style={{ fontSize: "12.5px", color: "var(--muted)" }}>
          Pausen laut Pausenregel (Stammdaten, einstellbar): ab 5 Std. → 30 Min., ab 9 Std. → 45 Min., ab 10 Std. → 60 Min.
        </div>
      </div>
      </div>
    </div>
  );
}

export function StundenBlattIstFehltBrut() {
  return (
    <div className="mad">
      <div className="md-sheet md-on" role="dialog" aria-modal="true">
      <div className="md-sh-h">
        <span className="md-tic" style={{ "--c": "var(--gold-d)", "--c-s": "var(--gold-p)" }}>
          <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="9.5" />
            <path d="M12 6.5V12l3.5 2" />
          </svg>
        </span>
        <span>
          <b>
            Di., 03.11.2026
          </b>
          <small>
            BS-021 · 150 SA
          </small>
        </span>
        <button className="md-x" data-a="close" aria-label="Schließen">
          <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      </div>
      <div className="md-sh-b">
        <div className="md-cmp">
          <div className="md-on">
            <small>
              Plan
            </small>
            <b>
              8:00 h
            </b>
            <span>
              07:00 – 15:30
            </span>
          </div>
        </div>
        {" "}
        <div className="md-sd-warn md-sm">
          <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M10.3 3.9 1.9 18a2 2 0 0 0 1.7 3h16.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
            <path d="M12 9.5v4M12 17h.01" />
          </svg>
          <span>
            Ist-Zeit fehlt. Bis dahin zählt der Plan.
          </span>
        </div>
        {" "}
        <div className="md-info" style={{ fontSize: "12.5px", color: "var(--muted)" }}>
          Pausen laut Pausenregel (Stammdaten, einstellbar): ab 5 Std. → 30 Min., ab 9 Std. → 45 Min., ab 10 Std. → 60 Min.
        </div>
      </div>
      <div className="md-sh-f">
        <button className="md-btn md-pri" data-a="ist" data-v="s2">
          <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="9.5" />
            <path d="M12 6.5V12l3.5 2" />
          </svg>
          Zeiten erfassen
        </button>
      </div>
      </div>
    </div>
  );
}

export function StundenBlattGeplantBrut() {
  return (
    <div className="mad">
      <div className="md-sheet md-on" role="dialog" aria-modal="true">
      <div className="md-sh-h">
        <span className="md-tic" style={{ "--c": "var(--gold-d)", "--c-s": "var(--gold-p)" }}>
          <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="9.5" />
            <path d="M12 6.5V12l3.5 2" />
          </svg>
        </span>
        <span>
          <b>
            Mo., 09.11.2026
          </b>
          <small>
            BS-014 · 150 SA
          </small>
        </span>
        <button className="md-x" data-a="close" aria-label="Schließen">
          <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      </div>
      <div className="md-sh-b">
        <div className="md-cmp">
          <div className="md-on">
            <small>
              Plan
            </small>
            <b>
              8:15 h
            </b>
            <span>
              07:00 – 16:00
            </span>
          </div>
        </div>
        {" "}
        <div className="md-info" style={{ fontSize: "13px" }}>
          Geplant. Gezählt wird erst, wenn die Schicht vorbei ist.
        </div>
        {" "}
        <div className="md-info" style={{ fontSize: "12.5px", color: "var(--muted)" }}>
          Pausen laut Pausenregel (Stammdaten, einstellbar): ab 5 Std. → 30 Min., ab 9 Std. → 45 Min., ab 10 Std. → 60 Min.
        </div>
      </div>
      <div className="md-sh-f">
        <button className="md-btn md-line" data-a="planGo" data-v="s5">
          <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
            <rect x="3" y="4" width="18" height="18" rx="2.5" />
            <path d="M8 2v4M16 2v4M3 10h18M8 14h2M14 14h2M8 18h2" />
          </svg>
          Im Plan öffnen
        </button>
      </div>
      </div>
    </div>
  );
}
