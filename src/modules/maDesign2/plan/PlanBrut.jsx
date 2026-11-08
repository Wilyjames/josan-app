// AUTO — scripts/maquette/ma2-konvertieren.mjs plan (Quelle origin/coord/uebergabe:maquettes/ma-mitarbeiter-app.html).
// Rohkonvertierung der Maquette, nicht von Hand geschrieben.

export function PlanSeiteBrut() {
  return (
    <div className="mad">
    <div className="md-page">
      <div className="md-wk">
        <button className="md-ib" data-a="wk" data-v="-1" aria-label="Vorherige Woche">
          <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
            <path d="m9 18 6-6-6-6" />
          </svg>
        </button>
        {" "}
        <span className="md-wk-c">
          <b>
            KW 46{" "}
            <i>
              diese Woche
            </i>
          </b>
          <small>
            09. – 15. Nov. 2026 · 5 Einsätze · 40:00 h
          </small>
        </span>
        {" "}
        <button className="md-ib" data-a="wk" data-v="1" aria-label="Nächste Woche">
          <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
            <path d="m9 18 6-6-6-6" />
          </svg>
        </button>
      </div>
      <div className="md-wk-b">
        <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="9.5" />
          <path d="M12 11v5.5M12 7.5h.01" />
        </svg>
        <span>
          <b>
            3 Schichten warten auf deine Antwort
          </b>
          <small>
            Die Einsatzleitung sieht deine Antwort sofort.
          </small>
        </span>
        <button className="md-btn md-pri" data-a="confirmAll">
          ✓✓ Ganze Woche bestätigen
        </button>
      </div>
      <div className="md-nub">
        <button className="md-lnk" data-a="nurUnb">
          Nur unbestätigte zeigen
        </button>
      </div>
      <div className="md-car-b">
        <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 17h14M5 17a2 2 0 1 0 4 0M15 17a2 2 0 1 0 4 0M3.5 17V12l2-5h13l2 5v5" />
          <path d="M3.5 12h17" />
        </svg>
        <span>
          Du fährst diese Woche{" "}
          <b>
            1×
          </b>
          {" "}· Fahrzeug-Start:{" "}
          <b>
            Depot Nord, Halle 2
          </b>
        </span>
      </div>
      <div className="md-pl-days">
        <div className="md-pd">
          <span className="md-pd-d md-td">
            <small>
              Mo
            </small>
            <b>
              09
            </b>
          </span>
          <div className="md-pd-c">
            <div className="md-sc md-st-g md-today">
              <button className="md-sc-m" data-a="shift" data-v="s5">
                <span className="md-sc-t">
                  <b>
                    07:00 – 16:00
                  </b>
                  <span className="md-stc md-g">
                    heute · bestätigt
                  </span>
                </span>
                {" "}
                <span className="md-sc-s">
                  BS-014 · Nordring · Gleis 3
                </span>
                {" "}
                <span className="md-sc-k">
                  <span className="md-fnc md-v">
                    150 SA
                  </span>
                  <span>
                    Auftraggeber A · A-2291
                  </span>
                </span>
                {" "}
                <span className="md-car">
                  <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M5 17h14M5 17a2 2 0 1 0 4 0M15 17a2 2 0 1 0 4 0M3.5 17V12l2-5h13l2 5v5" />
                    <path d="M3.5 12h17" />
                  </svg>
                  <span>
                    Fahrzeug:{" "}
                    <b>
                      MA-14
                    </b>
                  </span>
                </span>
                {" "}
                <span className="md-sc-f">
                  <span className="md-avs">
                    <span className="md-av md-sm" style={{ background: "#5b6bd6" }}>
                      14
                    </span>
                    <span className="md-av md-sm" style={{ background: "#3d7a9c" }}>
                      17
                    </span>
                  </span>
                  <span className="md-sc-tp">
                    <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M12 21.5s7-6 7-11.8a7 7 0 0 0-14 0c0 5.8 7 11.8 7 11.8z" />
                      <circle cx="12" cy="9.7" r="2.5" />
                    </svg>
                    Parkplatz an der Ladestraße, Bf Nordring
                  </span>
                </span>
              </button>
            </div>
          </div>
        </div>
        <div className="md-pd">
          <span className="md-pd-d">
            <small>
              Di
            </small>
            <b>
              10
            </b>
          </span>
          <div className="md-pd-c">
            <div className="md-sc md-st-g">
              <button className="md-sc-m" data-a="shift" data-v="s6">
                <span className="md-sc-t">
                  <b>
                    07:00 – 16:00
                  </b>
                  <span className="md-stc md-g">
                    bestätigt
                  </span>
                </span>
                {" "}
                <span className="md-sc-s">
                  BS-014 · Nordring · Gleis 3
                </span>
                {" "}
                <span className="md-sc-k">
                  <span className="md-fnc md-v">
                    150 SA
                  </span>
                  <span>
                    Auftraggeber A · A-2291
                  </span>
                </span>
                {" "}
                <span className="md-sc-ch md-uhr">
                  🕒 Uhrzeit geändert:{" "}
                  <s>
                    06:30 – 15:30
                  </s>
                  {" "}→ 07:00 – 16:00 · Bestätigung bleibt gültig
                </span>
                {" "}
                <span className="md-car">
                  <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M5 17h14M5 17a2 2 0 1 0 4 0M15 17a2 2 0 1 0 4 0M3.5 17V12l2-5h13l2 5v5" />
                    <path d="M3.5 12h17" />
                  </svg>
                  <span>
                    Fahrzeug:{" "}
                    <b>
                      MA-14
                    </b>
                  </span>
                </span>
                {" "}
                <span className="md-sc-f">
                  <span className="md-avs">
                    <span className="md-av md-sm" style={{ background: "#5b6bd6" }}>
                      14
                    </span>
                    <span className="md-av md-sm" style={{ background: "#3d7a9c" }}>
                      17
                    </span>
                  </span>
                  <span className="md-sc-tp">
                    <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M12 21.5s7-6 7-11.8a7 7 0 0 0-14 0c0 5.8 7 11.8 7 11.8z" />
                      <circle cx="12" cy="9.7" r="2.5" />
                    </svg>
                    Parkplatz an der Ladestraße, Bf Nordring
                  </span>
                </span>
              </button>
            </div>
          </div>
        </div>
        <div className="md-pd">
          <span className="md-pd-d">
            <small>
              Mi
            </small>
            <b>
              11
            </b>
          </span>
          <div className="md-pd-c">
            <div className="md-sc md-st-b">
              <button className="md-sc-m" data-a="shift" data-v="s7">
                <span className="md-sc-t">
                  <b>
                    07:00 – 15:30
                  </b>
                  <span className="md-stc md-b">
                    neu zu bestätigen
                  </span>
                </span>
                {" "}
                <span className="md-sc-s">
                  BS-021 · Hafenblock · Weiche 12
                </span>
                {" "}
                <span className="md-sc-k">
                  <span className="md-fnc">
                    200 HELFER
                  </span>
                  <span>
                    Sakra: MA-15 ⭐
                  </span>
                </span>
                {" "}
                <span className="md-sc-ch">
                  Geändert: Treffpunkt — bitte neu bestätigen
                </span>
                {" "}
                <span className="md-car">
                  <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M5 17h14M5 17a2 2 0 1 0 4 0M15 17a2 2 0 1 0 4 0M3.5 17V12l2-5h13l2 5v5" />
                    <path d="M3.5 12h17" />
                  </svg>
                  <span>
                    <b>
                      Du fährst
                    </b>
                  </span>
                </span>
                {" "}
                <span className="md-sc-f">
                  <span className="md-avs">
                    <span className="md-av md-sm" style={{ background: "#00897b" }}>
                      15
                    </span>
                    <span className="md-av md-sm" style={{ background: "#c87fd5" }}>
                      16
                    </span>
                  </span>
                  <span className="md-sc-tp">
                    <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M12 21.5s7-6 7-11.8a7 7 0 0 0-14 0c0 5.8 7 11.8 7 11.8z" />
                      <circle cx="12" cy="9.7" r="2.5" />
                    </svg>
                    Tor 2, Zufahrt Kaimauer
                  </span>
                </span>
              </button>
              {" "}
              <div className="md-sc-a">
                <button className="md-sa md-no" data-a="abl" data-v="s7">
                  ✕ Ablehnen
                </button>
                <button className="md-sa md-q" data-a="unsure" data-v="s7">
                  ⏳ Noch unsicher
                </button>
                <button className="md-sa md-ok" data-a="confirm" data-v="s7">
                  <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                  Bestätigen
                </button>
              </div>
            </div>
          </div>
        </div>
        <div className="md-pd">
          <span className="md-pd-d">
            <small>
              Do
            </small>
            <b>
              12
            </b>
          </span>
          <div className="md-pd-c">
            <div className="md-sc md-st-x">
              <button className="md-sc-m" data-a="shift" data-v="s13">
                <span className="md-sc-t">
                  <span className="md-fnc">
                    200 HELFER
                  </span>
                  <span className="md-stc md-r">
                    Storniert
                  </span>
                </span>
                <span className="md-sc-s md-x">
                  BS-033 · Stellwerk Süd
                </span>
                <span className="md-sc-ch" style={{ color: "var(--muted)" }}>
                  Kein Einsatz an diesem Tag. · kein Leistungsnachweis nötig
                </span>
              </button>
            </div>
          </div>
        </div>
        <div className="md-pd">
          <span className="md-pd-d">
            <small>
              Fr
            </small>
            <b>
              13
            </b>
          </span>
          <div className="md-pd-c">
            <div className="md-sc md-st-o">
              <button className="md-sc-m" data-a="shift" data-v="s8">
                <span className="md-sc-t">
                  <b>
                    07:00 – 15:30
                  </b>
                  <span className="md-stc md-o">
                    offen
                  </span>
                </span>
                {" "}
                <span className="md-sc-s">
                  BS-021 · Hafenblock · Weiche 12
                </span>
                {" "}
                <span className="md-sc-k">
                  <span className="md-fnc">
                    200 HELFER
                  </span>
                  <span>
                    Sakra: MA-15 ⭐
                  </span>
                </span>
                {" "}
                <span className="md-car">
                  <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M5 17h14M5 17a2 2 0 1 0 4 0M15 17a2 2 0 1 0 4 0M3.5 17V12l2-5h13l2 5v5" />
                    <path d="M3.5 12h17" />
                  </svg>
                  <span>
                    Fahrzeug:{" "}
                    <b>
                      MA-16
                    </b>
                  </span>
                </span>
                {" "}
                <span className="md-sc-f">
                  <span className="md-avs">
                    <span className="md-av md-sm" style={{ background: "#00897b" }}>
                      15
                    </span>
                    <span className="md-av md-sm" style={{ background: "#c87fd5" }}>
                      16
                    </span>
                  </span>
                  <span className="md-sc-tp">
                    <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M12 21.5s7-6 7-11.8a7 7 0 0 0-14 0c0 5.8 7 11.8 7 11.8z" />
                      <circle cx="12" cy="9.7" r="2.5" />
                    </svg>
                    Container am Tor 4, Hafenstraße
                  </span>
                </span>
              </button>
              {" "}
              <div className="md-sc-a">
                <button className="md-sa md-no" data-a="abl" data-v="s8">
                  ✕ Ablehnen
                </button>
                <button className="md-sa md-q" data-a="unsure" data-v="s8">
                  ⏳ Noch unsicher
                </button>
                <button className="md-sa md-ok" data-a="confirm" data-v="s8">
                  <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                  Bestätigen
                </button>
              </div>
            </div>
          </div>
        </div>
        <div className="md-pd">
          <span className="md-pd-d">
            <small>
              Sa
            </small>
            <b>
              14
            </b>
          </span>
          <div className="md-pd-c">
            <div className="md-sc md-st-o">
              <button className="md-sc-m" data-a="shift" data-v="s9">
                <span className="md-sc-t">
                  <b>
                    21:00 – 05:00
                  </b>
                  <i className="md-nt">
                    Nacht
                  </i>
                  <i className="md-kr">
                    <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M10.3 3.9 1.9 18a2 2 0 0 0 1.7 3h16.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
                      <path d="M12 9.5v4M12 17h.01" />
                    </svg>
                    kritisch
                  </i>
                  <span className="md-stc md-o">
                    offen
                  </span>
                </span>
                {" "}
                <span className="md-sc-s">
                  BS-040 · BÜ Lindenweg
                </span>
                {" "}
                <span className="md-sc-k">
                  <span className="md-fnc md-v">
                    325 BÜP
                  </span>
                  <span>
                    Auftraggeber A · A-2280
                  </span>
                </span>
                {" "}
                <span className="md-sc-ch">
                  Diese Schicht kam NACH deiner Bestätigung dazu
                </span>
                {" "}
                <span className="md-car">
                  <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M5 17h14M5 17a2 2 0 1 0 4 0M15 17a2 2 0 1 0 4 0M3.5 17V12l2-5h13l2 5v5" />
                    <path d="M3.5 12h17" />
                  </svg>
                  <span>
                    Fahrzeug:{" "}
                    <b>
                      MA-14
                    </b>
                  </span>
                </span>
                {" "}
                <span className="md-sc-f">
                  <span className="md-avs">
                    <span className="md-av md-sm" style={{ background: "#5b6bd6" }}>
                      14
                    </span>
                    <span className="md-av md-sm" style={{ background: "#8d6e63" }}>
                      18
                    </span>
                  </span>
                  <span className="md-sc-tp">
                    <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M12 21.5s7-6 7-11.8a7 7 0 0 0-14 0c0 5.8 7 11.8 7 11.8z" />
                      <circle cx="12" cy="9.7" r="2.5" />
                    </svg>
                    Rastplatz Ost, Ausfahrt 12
                  </span>
                </span>
              </button>
              {" "}
              <div className="md-sc-a">
                <button className="md-sa md-no" data-a="abl" data-v="s9">
                  ✕ Ablehnen
                </button>
                <button className="md-sa md-q" data-a="unsure" data-v="s9">
                  ⏳ Noch unsicher
                </button>
                <button className="md-sa md-ok" data-a="confirm" data-v="s9">
                  <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                  Bestätigen
                </button>
              </div>
            </div>
          </div>
        </div>
        <div className="md-pd md-free">
          <span className="md-pd-d">
            <small>
              So
            </small>
            <b>
              15
            </b>
          </span>
          <div className="md-pd-c">
            <div className="md-pd-free">
              frei
            </div>
          </div>
        </div>
      </div>
      {" "}
      <div className="md-pl-foot">
        <button data-a="ics">
          <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
            <rect x="3" y="4" width="18" height="18" rx="2.5" />
            <path d="M8 2v4M16 2v4M3 10h18M8 14h2M14 14h2M8 18h2" />
          </svg>
          ⏰ Wecker laden (.ics)
        </button>
        <button data-a="push" aria-pressed="false">
          <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 8.5a6 6 0 0 1 12 0c0 6.5 2.5 8.5 2.5 8.5h-17S6 15 6 8.5" />
            <path d="M10.3 20.5a1.9 1.9 0 0 0 3.4 0" />
          </svg>
          🔕 Push aufs Handy
        </button>
        <button data-a="open" data-v="notfall">
          <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M21.5 16.6v2.9a2 2 0 0 1-2.2 2 19.6 19.6 0 0 1-8.5-3 19.3 19.3 0 0 1-6-6A19.6 19.6 0 0 1 1.8 4 2 2 0 0 1 3.8 2h2.9a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.6a2 2 0 0 1-.5 2.1L7.7 9.6a16 16 0 0 0 6 6l1.2-1.2a2 2 0 0 1 2.1-.4c.8.3 1.7.6 2.6.7a2 2 0 0 1 1.9 1.9z" />
          </svg>
          Notfall
        </button>
      </div>
      <div style={{ height: "6px" }} />
    </div>
    </div>
  );
}

export function PlanSeiteVorbeiBrut() {
  return (
    <div className="mad">
    <div className="md-page">
      <div className="md-wk">
        <button className="md-ib" data-a="wk" data-v="-1" disabled aria-label="Vorherige Woche">
          <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
            <path d="m9 18 6-6-6-6" />
          </svg>
        </button>
        {" "}
        <span className="md-wk-c">
          <b>
            KW 45{" "}
            <i>
              vorbei
            </i>
          </b>
          <small>
            02. – 08. Nov. 2026 · 4 Einsätze · 31:45 h
          </small>
        </span>
        {" "}
        <button className="md-ib" data-a="wk" data-v="1" aria-label="Nächste Woche">
          <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
            <path d="m9 18 6-6-6-6" />
          </svg>
        </button>
      </div>
      <div className="md-car-b">
        <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 17h14M5 17a2 2 0 1 0 4 0M15 17a2 2 0 1 0 4 0M3.5 17V12l2-5h13l2 5v5" />
          <path d="M3.5 12h17" />
        </svg>
        <span>
          Du fährst diese Woche{" "}
          <b>
            1×
          </b>
          {" "}· Fahrzeug-Start:{" "}
          <b>
            Depot Nord, Halle 2
          </b>
        </span>
      </div>
      <div className="md-pl-days">
        <div className="md-pd">
          <span className="md-pd-d">
            <small>
              Mo
            </small>
            <b>
              02
            </b>
          </span>
          <div className="md-pd-c">
            <div className="md-sc md-st-p">
              <button className="md-sc-m" data-a="shift" data-v="s1">
                <span className="md-sc-t">
                  <b>
                    07:00 – 15:30
                  </b>
                  <span className="md-stc md-p">
                    vorbei
                  </span>
                </span>
                {" "}
                <span className="md-sc-s">
                  BS-021 · Hafenblock · Weiche 12
                </span>
                {" "}
                <span className="md-sc-k">
                  <span className="md-fnc">
                    200 HELFER
                  </span>
                  <span>
                    Sakra: MA-15 ⭐
                  </span>
                </span>
                {" "}
                <span className="md-car">
                  <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M5 17h14M5 17a2 2 0 1 0 4 0M15 17a2 2 0 1 0 4 0M3.5 17V12l2-5h13l2 5v5" />
                    <path d="M3.5 12h17" />
                  </svg>
                  <span>
                    Fahrzeug:{" "}
                    <b>
                      MA-17
                    </b>
                  </span>
                </span>
                {" "}
                <span className="md-sc-f">
                  <span className="md-avs">
                    <span className="md-av md-sm" style={{ background: "#00897b" }}>
                      15
                    </span>
                    <span className="md-av md-sm" style={{ background: "#3d7a9c" }}>
                      17
                    </span>
                  </span>
                  <span className="md-pc md-g">
                    <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                      <circle cx="12" cy="12" r="9.5" />
                      <path d="M12 6.5V12l3.5 2" />
                    </svg>
                    Ist 06:55 – 15:40
                  </span>
                </span>
              </button>
            </div>
          </div>
        </div>
        <div className="md-pd">
          <span className="md-pd-d">
            <small>
              Di
            </small>
            <b>
              03
            </b>
          </span>
          <div className="md-pd-c">
            <div className="md-sc md-st-p">
              <button className="md-sc-m" data-a="shift" data-v="s2">
                <span className="md-sc-t">
                  <b>
                    07:00 – 15:30
                  </b>
                  <span className="md-stc md-p">
                    vorbei
                  </span>
                </span>
                {" "}
                <span className="md-sc-s">
                  BS-021 · Hafenblock · Weiche 12
                </span>
                {" "}
                <span className="md-sc-k">
                  <span className="md-fnc md-v">
                    150 SA
                  </span>
                  <span>
                    Auftraggeber B · A-2316
                  </span>
                </span>
                {" "}
                <span className="md-car">
                  <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M5 17h14M5 17a2 2 0 1 0 4 0M15 17a2 2 0 1 0 4 0M3.5 17V12l2-5h13l2 5v5" />
                    <path d="M3.5 12h17" />
                  </svg>
                  <span>
                    Fahrzeug:{" "}
                    <b>
                      MA-17
                    </b>
                  </span>
                </span>
                {" "}
                <span className="md-sc-f">
                  <span className="md-avs">
                    <span className="md-av md-sm" style={{ background: "#00897b" }}>
                      15
                    </span>
                    <span className="md-av md-sm" style={{ background: "#3d7a9c" }}>
                      17
                    </span>
                  </span>
                  <span className="md-pc md-o">
                    <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                      <circle cx="12" cy="12" r="9.5" />
                      <path d="M12 6.5V12l3.5 2" />
                    </svg>
                    Ist-Zeit fehlt
                  </span>
                  <span className="md-pc md-r">
                    <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M14 2.5H6.5a2 2 0 0 0-2 2v15a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V8z" />
                      <path d="M14 2.5V8h5.5M8.5 13h7M8.5 17h5" />
                    </svg>
                    LN fehlt
                  </span>
                </span>
              </button>
            </div>
          </div>
        </div>
        <div className="md-pd">
          <span className="md-pd-d">
            <small>
              Mi
            </small>
            <b>
              04
            </b>
          </span>
          <div className="md-pd-c">
            <div className="md-sc md-st-x">
              <button className="md-sc-m" data-a="shift" data-v="s14">
                <span className="md-sc-t">
                  <span className="md-fnc">
                    200 HELFER
                  </span>
                  <span className="md-stc md-o">
                    Ausfallschicht bezahlt
                  </span>
                </span>
                <span className="md-sc-s md-x">
                  BS-021 · Hafenblock · Weiche 12
                </span>
                <span className="md-sc-ch" style={{ color: "var(--muted)" }}>
                  Kein Einsatz an diesem Tag. · Leistungsnachweis trotzdem Pflicht
                </span>
                <span className="md-sc-f">
                  <span className="md-pc md-r">
                    <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M14 2.5H6.5a2 2 0 0 0-2 2v15a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V8z" />
                      <path d="M14 2.5V8h5.5M8.5 13h7M8.5 17h5" />
                    </svg>
                    LN fehlt
                  </span>
                </span>
              </button>
            </div>
          </div>
        </div>
        <div className="md-pd">
          <span className="md-pd-d">
            <small>
              Do
            </small>
            <b>
              05
            </b>
          </span>
          <div className="md-pd-c">
            <div className="md-sc md-st-p">
              <button className="md-sc-m" data-a="shift" data-v="s3">
                <span className="md-sc-t">
                  <b>
                    22:00 – 06:00
                  </b>
                  <i className="md-nt">
                    Nacht
                  </i>
                  <span className="md-stc md-p">
                    vorbei
                  </span>
                </span>
                {" "}
                <span className="md-sc-s">
                  BS-040 · BÜ Lindenweg
                </span>
                {" "}
                <span className="md-sc-k">
                  <span className="md-fnc md-v">
                    325 BÜP
                  </span>
                  <span>
                    Auftraggeber A · A-2280
                  </span>
                </span>
                {" "}
                <span className="md-car">
                  <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M5 17h14M5 17a2 2 0 1 0 4 0M15 17a2 2 0 1 0 4 0M3.5 17V12l2-5h13l2 5v5" />
                    <path d="M3.5 12h17" />
                  </svg>
                  <span>
                    Fahrzeug:{" "}
                    <b>
                      MA-14
                    </b>
                  </span>
                </span>
                {" "}
                <span className="md-sc-f">
                  <span className="md-avs">
                    <span className="md-av md-sm" style={{ background: "#5b6bd6" }}>
                      14
                    </span>
                  </span>
                  <span className="md-pc md-g">
                    <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                      <circle cx="12" cy="12" r="9.5" />
                      <path d="M12 6.5V12l3.5 2" />
                    </svg>
                    Ist 22:00 – 06:10
                  </span>
                  <span className="md-pc md-g">
                    <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M14 2.5H6.5a2 2 0 0 0-2 2v15a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V8z" />
                      <path d="M14 2.5V8h5.5M8.5 13h7M8.5 17h5" />
                    </svg>
                    ✓ geprüft
                  </span>
                </span>
              </button>
            </div>
          </div>
        </div>
        <div className="md-pd">
          <span className="md-pd-d">
            <small>
              Fr
            </small>
            <b>
              06
            </b>
          </span>
          <div className="md-pd-c">
            <div className="md-sc md-st-p">
              <button className="md-sc-m" data-a="shift" data-v="s4">
                <span className="md-sc-t">
                  <b>
                    07:00 – 16:00
                  </b>
                  <span className="md-stc md-p">
                    vorbei
                  </span>
                </span>
                {" "}
                <span className="md-sc-s">
                  BS-014 · Nordring · Gleis 3
                </span>
                {" "}
                <span className="md-sc-k">
                  <span className="md-fnc md-v">
                    150 SA
                  </span>
                  <span>
                    Auftraggeber A · A-2291
                  </span>
                </span>
                {" "}
                <span className="md-car">
                  <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M5 17h14M5 17a2 2 0 1 0 4 0M15 17a2 2 0 1 0 4 0M3.5 17V12l2-5h13l2 5v5" />
                    <path d="M3.5 12h17" />
                  </svg>
                  <span>
                    <b>
                      Du fährst
                    </b>
                  </span>
                </span>
                {" "}
                <span className="md-sc-f">
                  <span className="md-avs">
                    <span className="md-av md-sm" style={{ background: "#5b6bd6" }}>
                      14
                    </span>
                    <span className="md-av md-sm" style={{ background: "#3d7a9c" }}>
                      17
                    </span>
                  </span>
                  <span className="md-pc md-g">
                    <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                      <circle cx="12" cy="12" r="9.5" />
                      <path d="M12 6.5V12l3.5 2" />
                    </svg>
                    Ist 07:00 – 16:00
                  </span>
                  <span className="md-pc md-r">
                    <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M14 2.5H6.5a2 2 0 0 0-2 2v15a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V8z" />
                      <path d="M14 2.5V8h5.5M8.5 13h7M8.5 17h5" />
                    </svg>
                    abgelehnt: Unterschrift fehlt
                  </span>
                </span>
              </button>
            </div>
          </div>
        </div>
        <div className="md-pd md-free">
          <span className="md-pd-d">
            <small>
              Sa
            </small>
            <b>
              07
            </b>
          </span>
          <div className="md-pd-c">
            <div className="md-pd-free">
              frei
            </div>
          </div>
        </div>
        <div className="md-pd md-free">
          <span className="md-pd-d">
            <small>
              So
            </small>
            <b>
              08
            </b>
          </span>
          <div className="md-pd-c">
            <div className="md-pd-free">
              frei
            </div>
          </div>
        </div>
      </div>
      {" "}
      <div className="md-pl-foot">
        <button data-a="ics">
          <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
            <rect x="3" y="4" width="18" height="18" rx="2.5" />
            <path d="M8 2v4M16 2v4M3 10h18M8 14h2M14 14h2M8 18h2" />
          </svg>
          ⏰ Wecker laden (.ics)
        </button>
        <button data-a="push" aria-pressed="false">
          <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 8.5a6 6 0 0 1 12 0c0 6.5 2.5 8.5 2.5 8.5h-17S6 15 6 8.5" />
            <path d="M10.3 20.5a1.9 1.9 0 0 0 3.4 0" />
          </svg>
          🔕 Push aufs Handy
        </button>
        <button data-a="open" data-v="notfall">
          <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M21.5 16.6v2.9a2 2 0 0 1-2.2 2 19.6 19.6 0 0 1-8.5-3 19.3 19.3 0 0 1-6-6A19.6 19.6 0 0 1 1.8 4 2 2 0 0 1 3.8 2h2.9a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.6a2 2 0 0 1-.5 2.1L7.7 9.6a16 16 0 0 0 6 6l1.2-1.2a2 2 0 0 1 2.1-.4c.8.3 1.7.6 2.6.7a2 2 0 0 1 1.9 1.9z" />
          </svg>
          Notfall
        </button>
      </div>
      <div style={{ height: "6px" }} />
    </div>
    </div>
  );
}

export function PlanSeiteLeerBrut() {
  return (
    <div className="mad">
    <div className="md-page">
      <div className="md-wk">
        <button className="md-ib" data-a="wk" data-v="-1" aria-label="Vorherige Woche">
          <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
            <path d="m9 18 6-6-6-6" />
          </svg>
        </button>
        {" "}
        <span className="md-wk-c">
          <b>
            KW 48
          </b>
          <small>
            23. – 29. Nov. 2026
          </small>
        </span>
        {" "}
        <button className="md-ib" data-a="wk" data-v="1" disabled aria-label="Nächste Woche">
          <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
            <path d="m9 18 6-6-6-6" />
          </svg>
        </button>
      </div>
      <div className="md-card md-pl-empty">
        <span className="md-tic" style={{ "--c": "var(--gold-d)", "--c-s": "var(--gold-p)" }}>
          <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
            <rect x="3" y="4" width="18" height="18" rx="2.5" />
            <path d="M8 2v4M16 2v4M3 10h18M8 14h2M14 14h2M8 18h2" />
          </svg>
        </span>
        <b>
          Diese Woche hast du keine Einsätze.
        </b>
        <small>
          Sobald die Einsatzplanung dir den Plan schickt, steht die Woche hier. Bis dahin: trag im Profil ein, wann du kannst.
        </small>
        <button className="md-btn md-line" data-a="pfGo" data-v="verf">
          <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M22 12.5h-6l-2 3h-4l-2-3H2" />
            <path d="M5.5 5h13l3.5 7.5v5.5a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-5.5z" />
          </svg>
          Meine Verfügbarkeit
        </button>
      </div>
      <div style={{ height: "6px" }} />
    </div>
    </div>
  );
}

export function PlanBlattHeuteBrut() {
  return (
    <div className="mad">
      <div className="md-sheet md-on" role="dialog" aria-modal="true">
      <div className="md-sh-h" style={{ paddingBottom: "0" }}>
        <span style={{ flex: "1" }} />
        <button className="md-x" data-a="close" aria-label="Schließen">
          <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      </div>
      <div className="md-sh-b md-sd-in">
        <div className="md-sd-hero md-st-g">
          <span className="md-stc md-g">
            bestätigt
          </span>
          <small>
            Mo., 09. Nov. 2026
          </small>
          <b>
            07:00 – 16:00
          </b>
          <span>
            BS-014 · Nordring · Gleis 3
          </span>
          <span className="md-fnc md-hero">
            150 SA · Sakra · du bist Sakra
          </span>
        </div>
        {" "}
        <div className="md-sd-sec md-fg">
          <h4>
            <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M5 17h14M5 17a2 2 0 1 0 4 0M15 17a2 2 0 1 0 4 0M3.5 17V12l2-5h13l2 5v5" />
              <path d="M3.5 12h17" />
            </svg>
            Meine Fahrgemeinschaft
          </h4>
          <p className="md-hint2">
            Mit wem du fährst, wann und wo ihr euch trefft. Absagen bitte MIT Grund — deine Schicht bleibt davon unberührt.
          </p>
          <div className="md-kv2">
            <span>
              Rolle
            </span>
            <b>
              du fährst mit
            </b>
            <span>
              🕓 Abfahrt
            </span>
            <b>
              06:15
            </b>
            <span>
              📍 Treffpunkt
            </span>
            <b>
              Depot Nord, Halle 2
            </b>
            <span>
              Fahrer
            </span>
            <b>
              MA-14
            </b>
          </div>
          <div className="md-fg-s md-g">
            ✓ Bestätigt — gute Fahrt!
          </div>
          <div className="md-fg-a">
            <button className="md-btn md-line" data-a="fgNo" data-v="s5|zurueck">
              ↩ Doch nicht mitfahren
            </button>
          </div>
          <button className="md-lnk" data-a="fgNo" data-v="s5|problem">
            Problem melden
          </button>
        </div>
        {" "}
        <div className="md-nums">
          <div className="md-num">
            <small>
              SAP-Nr.
            </small>
            <b>
              4500120017
            </b>
            <button className="md-cpy" data-a="copy" data-v="4500120017" aria-label="SAP-Nr. kopieren">
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <rect x="8" y="8" width="12" height="12" rx="2.5" />
                <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
              </svg>
            </button>
          </div>
          <div className="md-num">
            <small>
              Share-ID
            </small>
            <b>
              SH-4M9D
            </b>
            <button className="md-cpy" data-a="copy" data-v="SH-4M9D" aria-label="Share-ID kopieren">
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <rect x="8" y="8" width="12" height="12" rx="2.5" />
                <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
              </svg>
            </button>
          </div>
          <div className="md-num">
            <small>
              A-Nr.
            </small>
            <b>
              A-2291
            </b>
            <button className="md-cpy" data-a="copy" data-v="A-2291" aria-label="A-Nr. kopieren">
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <rect x="8" y="8" width="12" height="12" rx="2.5" />
                <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
              </svg>
            </button>
          </div>
        </div>
        {" "}
        <div className="md-sd-rows">
          <div className="md-sd-r">
            <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 21.5s7-6 7-11.8a7 7 0 0 0-14 0c0 5.8 7 11.8 7 11.8z" />
              <circle cx="12" cy="9.7" r="2.5" />
            </svg>
            <span>
              <small>
                Treffpunkt
              </small>
              <b>
                Parkplatz an der Ladestraße, Bf Nordring
              </b>
            </span>
            <button className="md-mini" data-a="route" data-v="s5">
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M3.5 11 21 3l-8 17.5-2-7.5z" />
              </svg>
              Route
            </button>
          </div>
          {" "}
          <div className="md-sd-r">
            <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M3 21h18M5 21V8.5l7-4.5 7 4.5V21" />
              <path d="M9.5 21v-5h5v5M9 11h.01M15 11h.01" />
            </svg>
            <span>
              <small>
                Adresse · Auftraggeber
              </small>
              <b>
                Bahnhofstraße 12, Nordring · Auftraggeber A
              </b>
            </span>
          </div>
          {" "}
          <div className="md-sd-r">
            <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M16 20.5v-1.5a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1.5" />
              <circle cx="9" cy="7.5" r="3.8" />
              <path d="M22 20.5v-1.5a4 4 0 0 0-3-3.9M16 3.6a3.9 3.9 0 0 1 0 7.6" />
            </svg>
            <span>
              <small>
                Sakra
              </small>
              <b>
                Du
              </b>
            </span>
          </div>
        </div>
        {" "}
        <div className="md-sd-sec">
          <h4>
            <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M16 20.5v-1.5a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1.5" />
              <circle cx="9" cy="7.5" r="3.8" />
              <path d="M22 20.5v-1.5a4 4 0 0 0-3-3.9M16 3.6a3.9 3.9 0 0 1 0 7.6" />
            </svg>
            Team{" "}
            <small>
              3 Personen
            </small>
          </h4>
          {" "}
          <div className="md-tm">
            <span className="md-av md-sm" style={{ background: "var(--shell3)" }}>
              13
            </span>
            <span>
              <b>
                Du
              </b>
              <small>
                150 SA · Sakra ⭐
              </small>
            </span>
          </div>
          {" "}
          <div className="md-tm">
            <span className="md-av md-sm" style={{ background: "#5b6bd6" }}>
              14
            </span>
            <span>
              <b>
                MA-14 🚗
              </b>
              <small>
                100 SI · Sicherungsposten · Tel. im Profil
              </small>
            </span>
          </div>
          <div className="md-tm">
            <span className="md-av md-sm" style={{ background: "#3d7a9c" }}>
              17
            </span>
            <span>
              <b>
                MA-17
              </b>
              <small>
                200 HELFER · Helfer · Tel. im Profil
              </small>
            </span>
          </div>
        </div>
        {" "}
        <div className="md-sd-sec">
          <h4>
            <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M21 8 12 3 3 8v8l9 5 9-5z" />
              <path d="M3 8l9 5 9-5M12 13v8" />
            </svg>
            Material für diesen Tag{" "}
            <small>
              3
            </small>
          </h4>
          <div className="md-mrow">
            <span>
              <b>
                ATWS
              </b>
              <small>
                1 Anlage · 4 Box · LKW 7
              </small>
            </span>
            <span className="md-mst">
              Aufbau
            </span>
          </div>
          <div className="md-mrow">
            <span>
              <b>
                Warnweste
              </b>
              <small>
                4 Stück · auf Baustelle
              </small>
            </span>
          </div>
          <div className="md-mrow">
            <span>
              <b>
                Handlampe
              </b>
              <small>
                2 Stück · bei dir
              </small>
            </span>
            <span className="md-mst">
              Vorhaltung
            </span>
          </div>
        </div>
        {" "}
        <div className="md-sd-sec">
          <h4>
            <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M14 2.5H6.5a2 2 0 0 0-2 2v15a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V8z" />
              <path d="M14 2.5V8h5.5M8.5 13h7M8.5 17h5" />
            </svg>
            Arbeit & Sicherung
          </h4>
          <div className="md-kv2">
            <span>
              Art der Arbeit
            </span>
            <b>
              Oberbauarbeiten: Schienenwechsel Gleis 3, km 2,1 bis km 2,6
            </b>
            <span>
              Betra
            </span>
            <b>
              Betra 4711/2026 · Gleis 3 gesperrt, Umfahrung über Gleis 4
            </b>
            <span>
              SiPla
            </span>
            <b>
              SiPla NR-2026-14 · Sicherung durch ATWS, Warnverantwortlicher vor Ort
            </b>
            <span>
              Unterlagen
            </span>
            <b>
              Lageplan, Sperrpausenplan
            </b>
          </div>
        </div>
        {" "}
        <div className="md-sd-sec">
          <h4>
            <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M21.5 16.6v2.9a2 2 0 0 1-2.2 2 19.6 19.6 0 0 1-8.5-3 19.3 19.3 0 0 1-6-6A19.6 19.6 0 0 1 1.8 4 2 2 0 0 1 3.8 2h2.9a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.6a2 2 0 0 1-.5 2.1L7.7 9.6a16 16 0 0 0 6 6l1.2-1.2a2 2 0 0 1 2.1-.4c.8.3 1.7.6 2.6.7a2 2 0 0 1 1.9 1.9z" />
            </svg>
            Kontakte & Einweisung
          </h4>
          <div className="md-mrow">
            <span>
              <b>
                Ansprechpartner
              </b>
              <small>
                MA-2 · Einsatzleitung · Funk Kanal 4
              </small>
            </span>
          </div>
          <div className="md-mrow">
            <span>
              <b>
                Bauüberwacher
              </b>
              <small>
                BÜ-1 · Auftraggeber A · vor Ort ab 08:00
              </small>
            </span>
          </div>
          <div className="md-mrow">
            <span>
              <b>
                Einweisung SAS
              </b>
              <small>
                MA-3 · 06:45 am Stellwerk
              </small>
            </span>
          </div>
          {" "}
          <div className="md-mrow">
            <span>
              <b>
                Einweisung
              </b>
              <small>
                06:45 · Pflicht
              </small>
            </span>
            <span className="md-mst md-o">
              geplant
            </span>
          </div>
        </div>
        {" "}
        <div className="md-sd-sec">
          <h4>
            <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4.5 21.5V4M4.5 4h12.5l-2.2 4.2L17 12.5H4.5" />
            </svg>
            Hinweise
          </h4>
          <div className="md-sd-warn md-sm">
            <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M10.3 3.9 1.9 18a2 2 0 0 0 1.7 3h16.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
              <path d="M12 9.5v4M12 17h.01" />
            </svg>
            <span>
              Gleis 4 bleibt befahren. Sicherungsposten ständig besetzt.
            </span>
          </div>
          <div className="md-info" style={{ fontSize: "13px" }}>
            📝 Zufahrt über die Ladestraße, Schrankencode bei MA-2.
          </div>
        </div>
        {" "}
        <div className="md-sd-sec">
          <h4>
            <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 21.5s7-6 7-11.8a7 7 0 0 0-14 0c0 5.8 7 11.8 7 11.8z" />
              <circle cx="12" cy="9.7" r="2.5" />
            </svg>
            Heute{" "}
            <small>
              nur am Tag der Schicht
            </small>
          </h4>
          {" "}
          <div className="md-pres" role="group" aria-label="Dein Status">
            <button data-a="pres" data-v="unterwegs" aria-pressed="false">
              🚗 unterwegs
            </button>
            <button data-a="pres" data-v="vorort" aria-pressed="false">
              🟢 vor Ort
            </button>
            <button data-a="pres" data-v="feierabend" aria-pressed="false">
              🏁 feierabend
            </button>
          </div>
          {" "}
          <button className="md-btn md-gold md-full" data-a="checkin">
            📍 Ich bin vor Ort
          </button>
          {" "}
          <div className="md-sd-r">
            <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M16 20.5v-1.5a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1.5" />
              <circle cx="9" cy="7.5" r="3.8" />
              <path d="M22 20.5v-1.5a4 4 0 0 0-3-3.9M16 3.6a3.9 3.9 0 0 1 0 7.6" />
            </svg>
            <span>
              <small>
                Zeiterfassung — mein Team
              </small>
              <b>
                Präsenz noch offen · 0 von 2
              </b>
            </span>
            <button className="md-mini md-gold" data-a="open" data-v="zeTeam">
              Öffnen
            </button>
          </div>
        </div>
        <details className="md-sd-sec md-acc">
          <summary>
            <h4>
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3.5 17.5a2 2 0 0 0 3 3l5.8-5.8a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z" />
              </svg>
              PSA & Sicherheit{" "}
              <small>
                8 Punkte
              </small>
            </h4>
          </summary>
          <ul className="md-psa-l">
            <li>
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20 6 9 17l-5-5" />
              </svg>
              Warnkleidung EN ISO 20471 Kl. 3
            </li>
            <li>
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20 6 9 17l-5-5" />
              </svg>
              S3-Sicherheitsschuhe
            </li>
            <li>
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20 6 9 17l-5-5" />
              </svg>
              Ausweis / Qualifikationsnachweis
            </li>
            <li>
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20 6 9 17l-5-5" />
              </svg>
              Wasser & geladenes Telefon
            </li>
            <li>
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20 6 9 17l-5-5" />
              </svg>
              Schutzhelm
            </li>
            <li>
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20 6 9 17l-5-5" />
              </svg>
              Funkgerät
            </li>
            <li>
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20 6 9 17l-5-5" />
              </svg>
              Sicherungsplan (aktuell)
            </li>
            <li>
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20 6 9 17l-5-5" />
              </svg>
              Dokumentationsunterlagen
            </li>
          </ul>
          <button className="md-chk md-pri" data-a="psaOk" data-v="s5" aria-pressed="false">
            <i>
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20 6 9 17l-5-5" />
              </svg>
            </i>
            PSA vollständig — hiermit bestätigt
          </button>
          {" "}
          <div className="md-safe">
            <div>
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M10.3 3.9 1.9 18a2 2 0 0 0 1.7 3h16.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
                <path d="M12 9.5v4M12 17h.01" />
              </svg>
              Sicherungsplan vor Schichtbeginn prüfen
            </div>
            <div>
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M10.3 3.9 1.9 18a2 2 0 0 0 1.7 3h16.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
                <path d="M12 9.5v4M12 17h.01" />
              </svg>
              Einweisung aller Kräfte dokumentieren
            </div>
            <div>
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M10.3 3.9 1.9 18a2 2 0 0 0 1.7 3h16.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
                <path d="M12 9.5v4M12 17h.01" />
              </svg>
              Kommunikationskette testen
            </div>
            <div>
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M10.3 3.9 1.9 18a2 2 0 0 0 1.7 3h16.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
                <path d="M12 9.5v4M12 17h.01" />
              </svg>
              Sicherheit geht vor Pünktlichkeit — im Zweifel Arbeit einstellen und melden
            </div>
            <div>
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M10.3 3.9 1.9 18a2 2 0 0 0 1.7 3h16.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
                <path d="M12 9.5v4M12 17h.01" />
              </svg>
              0,0 ‰ — kein Alkohol, keine Drogen
            </div>
            <div>
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M10.3 3.9 1.9 18a2 2 0 0 0 1.7 3h16.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
                <path d="M12 9.5v4M12 17h.01" />
              </svg>
              Ausgeruht zur Schicht erscheinen
            </div>
            <div>
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M10.3 3.9 1.9 18a2 2 0 0 0 1.7 3h16.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
                <path d="M12 9.5v4M12 17h.01" />
              </svg>
              Fluchtweg VOR Arbeitsbeginn festlegen
            </div>
          </div>
          {" "}
          <div className="md-safe">
            <div>
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M10.3 3.9 1.9 18a2 2 0 0 0 1.7 3h16.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
                <path d="M12 9.5v4M12 17h.01" />
              </svg>
              Sicherungsplan vor Schichtbeginn prüfen
            </div>
            <div>
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M10.3 3.9 1.9 18a2 2 0 0 0 1.7 3h16.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
                <path d="M12 9.5v4M12 17h.01" />
              </svg>
              Einweisung aller Kräfte dokumentieren
            </div>
            <div>
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M10.3 3.9 1.9 18a2 2 0 0 0 1.7 3h16.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
                <path d="M12 9.5v4M12 17h.01" />
              </svg>
              Kommunikationskette testen
            </div>
            <div>
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M10.3 3.9 1.9 18a2 2 0 0 0 1.7 3h16.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
                <path d="M12 9.5v4M12 17h.01" />
              </svg>
              Sicherheit geht vor Pünktlichkeit — im Zweifel Arbeit einstellen und melden
            </div>
            <div>
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M10.3 3.9 1.9 18a2 2 0 0 0 1.7 3h16.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
                <path d="M12 9.5v4M12 17h.01" />
              </svg>
              0,0 ‰ — kein Alkohol, keine Drogen
            </div>
            <div>
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M10.3 3.9 1.9 18a2 2 0 0 0 1.7 3h16.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
                <path d="M12 9.5v4M12 17h.01" />
              </svg>
              Ausgeruht zur Schicht erscheinen
            </div>
            <div>
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M10.3 3.9 1.9 18a2 2 0 0 0 1.7 3h16.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
                <path d="M12 9.5v4M12 17h.01" />
              </svg>
              Fluchtweg VOR Arbeitsbeginn festlegen
            </div>
          </div>
        </details>
        {" "}
        <div className="md-sd-links">
          <button data-a="problem" data-v="s5">
            <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4.5 21.5V4M4.5 4h12.5l-2.2 4.2L17 12.5H4.5" />
            </svg>
            ⚠ Problem auf dieser Baustelle melden
          </button>
          <button data-a="cant" data-v="s5">
            <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
            ✋ Kann nicht — Einsatzleitung informieren
          </button>
          <button data-a="open" data-v="notfall">
            <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M21.5 16.6v2.9a2 2 0 0 1-2.2 2 19.6 19.6 0 0 1-8.5-3 19.3 19.3 0 0 1-6-6A19.6 19.6 0 0 1 1.8 4 2 2 0 0 1 3.8 2h2.9a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.6a2 2 0 0 1-.5 2.1L7.7 9.6a16 16 0 0 0 6 6l1.2-1.2a2 2 0 0 1 2.1-.4c.8.3 1.7.6 2.6.7a2 2 0 0 1 1.9 1.9z" />
            </svg>
            Notfall
          </button>
        </div>
      </div>
      </div>
    </div>
  );
}

export function PlanBlattOffenBrut() {
  return (
    <div className="mad">
      <div className="md-sheet md-on" role="dialog" aria-modal="true">
      <div className="md-sh-h" style={{ paddingBottom: "0" }}>
        <span style={{ flex: "1" }} />
        <button className="md-x" data-a="close" aria-label="Schließen">
          <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      </div>
      <div className="md-sh-b md-sd-in">
        <div className="md-sd-hero md-st-b">
          <span className="md-stc md-b">
            neu zu bestätigen
          </span>
          <small>
            Mi., 11. Nov. 2026
          </small>
          <b>
            07:00 – 15:30
          </b>
          <span>
            BS-021 · Hafenblock · Weiche 12
          </span>
          <span className="md-fnc md-hero">
            200 HELFER · Helfer
          </span>
          <em>
            Geändert — bitte neu bestätigen
          </em>
        </div>
        <div className="md-sd-diff">
          <div>
            <small>
              Treffpunkt
            </small>
            <span>
              <s>
                Container am Tor 4, Hafenstraße
              </s>
              {" "}→{" "}
              <b>
                Tor 2, Zufahrt Kaimauer
              </b>
            </span>
          </div>
        </div>
        {" "}
        <div className="md-sd-sec md-fg">
          <h4>
            <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M5 17h14M5 17a2 2 0 1 0 4 0M15 17a2 2 0 1 0 4 0M3.5 17V12l2-5h13l2 5v5" />
              <path d="M3.5 12h17" />
            </svg>
            Meine Fahrgemeinschaft
          </h4>
          <p className="md-hint2">
            Mit wem du fährst, wann und wo ihr euch trefft. Absagen bitte MIT Grund — deine Schicht bleibt davon unberührt.
          </p>
          <div className="md-kv2">
            <span>
              Rolle
            </span>
            <b>
              du fährst
            </b>
            <span>
              🕓 Abfahrt
            </span>
            <b>
              06:15
            </b>
            <span>
              📍 Treffpunkt
            </span>
            <b>
              Depot Nord, Halle 2
            </b>
            <span>
              Mitfahrer
            </span>
            <b>
              niemand eingetragen
            </b>
          </div>
          <button className="md-lnk" data-a="fgNo" data-v="s7|problem">
            Problem melden
          </button>
        </div>
        {" "}
        <div className="md-nums">
          <div className="md-num">
            <small>
              SAP-Nr.
            </small>
            <b>
              4500118842
            </b>
            <button className="md-cpy" data-a="copy" data-v="4500118842" aria-label="SAP-Nr. kopieren">
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <rect x="8" y="8" width="12" height="12" rx="2.5" />
                <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
              </svg>
            </button>
          </div>
          <div className="md-num">
            <small>
              Share-ID
            </small>
            <b>
              —
            </b>
          </div>
        </div>
        {" "}
        <div className="md-sd-rows">
          <div className="md-sd-r">
            <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 21.5s7-6 7-11.8a7 7 0 0 0-14 0c0 5.8 7 11.8 7 11.8z" />
              <circle cx="12" cy="9.7" r="2.5" />
            </svg>
            <span>
              <small>
                Treffpunkt
              </small>
              <b>
                Tor 2, Zufahrt Kaimauer
              </b>
            </span>
            <button className="md-mini" data-a="route" data-v="s7">
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M3.5 11 21 3l-8 17.5-2-7.5z" />
              </svg>
              Route
            </button>
          </div>
          {" "}
          <div className="md-sd-r">
            <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M16 20.5v-1.5a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1.5" />
              <circle cx="9" cy="7.5" r="3.8" />
              <path d="M22 20.5v-1.5a4 4 0 0 0-3-3.9M16 3.6a3.9 3.9 0 0 1 0 7.6" />
            </svg>
            <span>
              <small>
                Sakra
              </small>
              <b>
                MA-15 ⭐
              </b>
            </span>
            <button className="md-mini" data-a="chatOpen" data-v="bs021">
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20.5 11.5a8.4 8.4 0 0 1-12.3 7.5L3.5 20.5l1.5-4.4a8.4 8.4 0 1 1 15.5-4.6z" />
                <path d="M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01" />
              </svg>
              Chat
            </button>
          </div>
        </div>
        {" "}
        <div className="md-sd-sec">
          <h4>
            <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M16 20.5v-1.5a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1.5" />
              <circle cx="9" cy="7.5" r="3.8" />
              <path d="M22 20.5v-1.5a4 4 0 0 0-3-3.9M16 3.6a3.9 3.9 0 0 1 0 7.6" />
            </svg>
            Team{" "}
            <small>
              3 Personen
            </small>
          </h4>
          {" "}
          <div className="md-tm">
            <span className="md-av md-sm" style={{ background: "var(--shell3)" }}>
              13
            </span>
            <span>
              <b>
                Du
              </b>
              <small>
                200 HELFER · 🚗
              </small>
            </span>
          </div>
          {" "}
          <div className="md-tm">
            <span className="md-av md-sm" style={{ background: "#00897b" }}>
              15
            </span>
            <span>
              <b>
                MA-15 ⭐
              </b>
              <small>
                150 SA · Sakra
              </small>
            </span>
          </div>
          <div className="md-tm">
            <span className="md-av md-sm" style={{ background: "#c87fd5" }}>
              16
            </span>
            <span>
              <b>
                MA-16
              </b>
              <small>
                100 SI · Sicherungsposten
              </small>
            </span>
          </div>
        </div>
        {" "}
        <div className="md-sd-sec">
          <h4>
            <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M21 8 12 3 3 8v8l9 5 9-5z" />
              <path d="M3 8l9 5 9-5M12 13v8" />
            </svg>
            Material für diesen Tag{" "}
            <small>
              2
            </small>
          </h4>
          <div className="md-mrow">
            <span>
              <b>
                Warnweste
              </b>
              <small>
                3 Stück · auf Baustelle
              </small>
            </span>
          </div>
          <div className="md-mrow">
            <span>
              <b>
                Absperrbake
              </b>
              <small>
                6 Stück · LKW 3
              </small>
            </span>
            <span className="md-mst">
              Aufbau und Abbau
            </span>
          </div>
        </div>
        {" "}
        <div className="md-sd-note">
          <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="9.5" />
            <path d="M12 11v5.5M12 7.5h.01" />
          </svg>
          <span>
            Als Helfer bekommst du deine Funktion, das Team, Treffpunkt, Fahrzeug und Material. Auftraggeber, Betra, SiPla und Kontakte hat der Sakra MA-15.
          </span>
        </div>
        {" "}
        <details className="md-sd-sec md-acc">
          <summary>
            <h4>
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3.5 17.5a2 2 0 0 0 3 3l5.8-5.8a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z" />
              </svg>
              PSA & Sicherheit{" "}
              <small>
                7 Punkte
              </small>
            </h4>
          </summary>
          <ul className="md-psa-l">
            <li>
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20 6 9 17l-5-5" />
              </svg>
              Warnkleidung EN ISO 20471 Kl. 3
            </li>
            <li>
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20 6 9 17l-5-5" />
              </svg>
              S3-Sicherheitsschuhe
            </li>
            <li>
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20 6 9 17l-5-5" />
              </svg>
              Ausweis / Qualifikationsnachweis
            </li>
            <li>
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20 6 9 17l-5-5" />
              </svg>
              Wasser & geladenes Telefon
            </li>
            <li>
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20 6 9 17l-5-5" />
              </svg>
              Schutzhelm
            </li>
            <li>
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20 6 9 17l-5-5" />
              </svg>
              Schutzhandschuhe
            </li>
            <li>
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20 6 9 17l-5-5" />
              </svg>
              Gehörschutz
            </li>
          </ul>
          <button className="md-chk md-pri" data-a="psaOk" data-v="s7" aria-pressed="false">
            <i>
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20 6 9 17l-5-5" />
              </svg>
            </i>
            PSA vollständig — hiermit bestätigt
          </button>
          {" "}
          <div className="md-safe">
            <div>
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M10.3 3.9 1.9 18a2 2 0 0 0 1.7 3h16.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
                <path d="M12 9.5v4M12 17h.01" />
              </svg>
              Nur im gesicherten Bereich arbeiten
            </div>
            <div>
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M10.3 3.9 1.9 18a2 2 0 0 0 1.7 3h16.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
                <path d="M12 9.5v4M12 17h.01" />
              </svg>
              Werkzeuge sichern
            </div>
            <div>
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M10.3 3.9 1.9 18a2 2 0 0 0 1.7 3h16.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
                <path d="M12 9.5v4M12 17h.01" />
              </svg>
              Sicherheit geht vor Pünktlichkeit — im Zweifel Arbeit einstellen und melden
            </div>
            <div>
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M10.3 3.9 1.9 18a2 2 0 0 0 1.7 3h16.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
                <path d="M12 9.5v4M12 17h.01" />
              </svg>
              0,0 ‰ — kein Alkohol, keine Drogen
            </div>
            <div>
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M10.3 3.9 1.9 18a2 2 0 0 0 1.7 3h16.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
                <path d="M12 9.5v4M12 17h.01" />
              </svg>
              Ausgeruht zur Schicht erscheinen
            </div>
            <div>
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M10.3 3.9 1.9 18a2 2 0 0 0 1.7 3h16.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
                <path d="M12 9.5v4M12 17h.01" />
              </svg>
              Fluchtweg VOR Arbeitsbeginn festlegen
            </div>
          </div>
          {" "}
          <div className="md-safe">
            <div>
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M10.3 3.9 1.9 18a2 2 0 0 0 1.7 3h16.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
                <path d="M12 9.5v4M12 17h.01" />
              </svg>
              Nur im gesicherten Bereich arbeiten
            </div>
            <div>
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M10.3 3.9 1.9 18a2 2 0 0 0 1.7 3h16.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
                <path d="M12 9.5v4M12 17h.01" />
              </svg>
              Werkzeuge sichern
            </div>
            <div>
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M10.3 3.9 1.9 18a2 2 0 0 0 1.7 3h16.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
                <path d="M12 9.5v4M12 17h.01" />
              </svg>
              Sicherheit geht vor Pünktlichkeit — im Zweifel Arbeit einstellen und melden
            </div>
            <div>
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M10.3 3.9 1.9 18a2 2 0 0 0 1.7 3h16.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
                <path d="M12 9.5v4M12 17h.01" />
              </svg>
              0,0 ‰ — kein Alkohol, keine Drogen
            </div>
            <div>
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M10.3 3.9 1.9 18a2 2 0 0 0 1.7 3h16.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
                <path d="M12 9.5v4M12 17h.01" />
              </svg>
              Ausgeruht zur Schicht erscheinen
            </div>
            <div>
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M10.3 3.9 1.9 18a2 2 0 0 0 1.7 3h16.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
                <path d="M12 9.5v4M12 17h.01" />
              </svg>
              Fluchtweg VOR Arbeitsbeginn festlegen
            </div>
          </div>
        </details>
        {" "}
        <div className="md-sd-links">
          <button data-a="problem" data-v="s7">
            <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4.5 21.5V4M4.5 4h12.5l-2.2 4.2L17 12.5H4.5" />
            </svg>
            ⚠ Problem auf dieser Baustelle melden
          </button>
          <button data-a="cant" data-v="s7">
            <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
            ✋ Kann nicht — Einsatzleitung informieren
          </button>
          <button data-a="open" data-v="notfall">
            <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M21.5 16.6v2.9a2 2 0 0 1-2.2 2 19.6 19.6 0 0 1-8.5-3 19.3 19.3 0 0 1-6-6A19.6 19.6 0 0 1 1.8 4 2 2 0 0 1 3.8 2h2.9a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.6a2 2 0 0 1-.5 2.1L7.7 9.6a16 16 0 0 0 6 6l1.2-1.2a2 2 0 0 1 2.1-.4c.8.3 1.7.6 2.6.7a2 2 0 0 1 1.9 1.9z" />
            </svg>
            Notfall
          </button>
        </div>
      </div>
      <div className="md-sh-f">
        <button className="md-btn md-line" data-a="abl" data-v="s7">
          ✕ Ablehnen
        </button>
        <button className="md-btn md-line" data-a="unsure" data-v="s7">
          ⏳ Noch unsicher
        </button>
        <button className="md-btn md-pri" data-a="confirm" data-v="s7">
          <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M20 6 9 17l-5-5" />
          </svg>
          Neu bestätigen
        </button>
      </div>
      </div>
    </div>
  );
}

export function PlanBlattVorbeiBrut() {
  return (
    <div className="mad">
      <div className="md-sheet md-on" role="dialog" aria-modal="true">
      <div className="md-sh-h" style={{ paddingBottom: "0" }}>
        <span style={{ flex: "1" }} />
        <button className="md-x" data-a="close" aria-label="Schließen">
          <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      </div>
      <div className="md-sh-b md-sd-in">
        <div className="md-sd-hero md-st-p">
          <span className="md-stc md-p">
            vorbei
          </span>
          <small>
            Mo., 02. Nov. 2026
          </small>
          <b>
            07:00 – 15:30
          </b>
          <span>
            BS-021 · Hafenblock · Weiche 12
          </span>
          <span className="md-fnc md-hero">
            200 HELFER · Helfer
          </span>
        </div>
        {" "}
        <div className="md-car md-big">
          <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 17h14M5 17a2 2 0 1 0 4 0M15 17a2 2 0 1 0 4 0M3.5 17V12l2-5h13l2 5v5" />
            <path d="M3.5 12h17" />
          </svg>
          <span>
            Fahrzeug:{" "}
            <b>
              MA-17
            </b>
          </span>
        </div>
        {" "}
        <div className="md-nums">
          <div className="md-num">
            <small>
              SAP-Nr.
            </small>
            <b>
              4500118842
            </b>
            <button className="md-cpy" data-a="copy" data-v="4500118842" aria-label="SAP-Nr. kopieren">
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <rect x="8" y="8" width="12" height="12" rx="2.5" />
                <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
              </svg>
            </button>
          </div>
          <div className="md-num">
            <small>
              Share-ID
            </small>
            <b>
              SH-2K7Q
            </b>
            <button className="md-cpy" data-a="copy" data-v="SH-2K7Q" aria-label="Share-ID kopieren">
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <rect x="8" y="8" width="12" height="12" rx="2.5" />
                <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
              </svg>
            </button>
          </div>
        </div>
        {" "}
        <div className="md-sd-rows">
          <div className="md-sd-r">
            <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 21.5s7-6 7-11.8a7 7 0 0 0-14 0c0 5.8 7 11.8 7 11.8z" />
              <circle cx="12" cy="9.7" r="2.5" />
            </svg>
            <span>
              <small>
                Treffpunkt
              </small>
              <b>
                Container am Tor 4, Hafenstraße
              </b>
            </span>
            <button className="md-mini" data-a="route" data-v="s1">
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M3.5 11 21 3l-8 17.5-2-7.5z" />
              </svg>
              Route
            </button>
          </div>
          {" "}
          <div className="md-sd-r">
            <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M16 20.5v-1.5a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1.5" />
              <circle cx="9" cy="7.5" r="3.8" />
              <path d="M22 20.5v-1.5a4 4 0 0 0-3-3.9M16 3.6a3.9 3.9 0 0 1 0 7.6" />
            </svg>
            <span>
              <small>
                Sakra
              </small>
              <b>
                MA-15 ⭐
              </b>
            </span>
            <button className="md-mini" data-a="chatOpen" data-v="bs021">
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20.5 11.5a8.4 8.4 0 0 1-12.3 7.5L3.5 20.5l1.5-4.4a8.4 8.4 0 1 1 15.5-4.6z" />
                <path d="M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01" />
              </svg>
              Chat
            </button>
          </div>
        </div>
        {" "}
        <div className="md-sd-sec">
          <h4>
            <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M16 20.5v-1.5a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1.5" />
              <circle cx="9" cy="7.5" r="3.8" />
              <path d="M22 20.5v-1.5a4 4 0 0 0-3-3.9M16 3.6a3.9 3.9 0 0 1 0 7.6" />
            </svg>
            Team{" "}
            <small>
              3 Personen
            </small>
          </h4>
          {" "}
          <div className="md-tm">
            <span className="md-av md-sm" style={{ background: "var(--shell3)" }}>
              13
            </span>
            <span>
              <b>
                Du
              </b>
              <small>
                200 HELFER
              </small>
            </span>
          </div>
          {" "}
          <div className="md-tm">
            <span className="md-av md-sm" style={{ background: "#00897b" }}>
              15
            </span>
            <span>
              <b>
                MA-15 ⭐
              </b>
              <small>
                150 SA · Sakra
              </small>
            </span>
          </div>
          <div className="md-tm">
            <span className="md-av md-sm" style={{ background: "#3d7a9c" }}>
              17
            </span>
            <span>
              <b>
                MA-17 🚗
              </b>
              <small>
                200 HELFER · Helfer
              </small>
            </span>
          </div>
        </div>
        {" "}
        <div className="md-sd-sec">
          <h4>
            <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M21 8 12 3 3 8v8l9 5 9-5z" />
              <path d="M3 8l9 5 9-5M12 13v8" />
            </svg>
            Material für diesen Tag{" "}
            <small>
              1
            </small>
          </h4>
          <div className="md-mrow">
            <span>
              <b>
                Warnweste
              </b>
              <small>
                3 Stück · auf Baustelle
              </small>
            </span>
          </div>
        </div>
        {" "}
        <div className="md-sd-note">
          <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="9.5" />
            <path d="M12 11v5.5M12 7.5h.01" />
          </svg>
          <span>
            Als Helfer bekommst du deine Funktion, das Team, Treffpunkt, Fahrzeug und Material. Auftraggeber, Betra, SiPla und Kontakte hat der Sakra MA-15.
          </span>
        </div>
        {" "}
        <div className="md-sd-sec">
          <h4>
            Nach der Schicht
          </h4>
          {" "}
          <div className="md-sd-r">
            <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="9.5" />
              <path d="M12 6.5V12l3.5 2" />
            </svg>
            <span>
              <small>
                Ist-Zeit
              </small>
              <b>
                06:55 – 15:40
              </b>
            </span>
            <span className="md-pc md-g">
              ✓ bestätigt
            </span>
          </div>
          {" "}
          <div className="md-sd-r">
            <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M14 2.5H6.5a2 2 0 0 0-2 2v15a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V8z" />
              <path d="M14 2.5V8h5.5M8.5 13h7M8.5 17h5" />
            </svg>
            <span>
              <small>
                Leistungsnachweis
              </small>
              <b>
                macht der Sakra MA-15
              </b>
            </span>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
}

export function PlanBlattAusfallBrut() {
  return (
    <div className="mad">
      <div className="md-sheet md-on" role="dialog" aria-modal="true">
      <div className="md-sh-h" style={{ paddingBottom: "0" }}>
        <span style={{ flex: "1" }} />
        <button className="md-x" data-a="close" aria-label="Schließen">
          <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      </div>
      <div className="md-sh-b md-sd-in">
        <div className="md-sd-hero md-st-p">
          <span className="md-stc md-o">
            Ausfallschicht bezahlt
          </span>
          <small>
            Mi., 04. Nov. 2026
          </small>
          <b style={{ fontSize: "20px" }}>
            BS-021 · Hafenblock · Weiche 12
          </b>
          <span>
            200 HELFER · Helfer
          </span>
        </div>
        <div className="md-info">
          An diesem Tag findet kein Einsatz statt. Du musst nichts vorbereiten. Die Schicht wird trotzdem bezahlt.
        </div>
        <div className="md-sd-r">
          <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M14 2.5H6.5a2 2 0 0 0-2 2v15a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V8z" />
            <path d="M14 2.5V8h5.5M8.5 13h7M8.5 17h5" />
          </svg>
          <span>
            <small>
              Leistungsnachweis · auch für eine Ausfallschicht Pflicht
            </small>
            <b>
              fehlt · bitte hochladen
            </b>
          </span>
          <button className="md-mini md-gold" data-a="lnShift" data-v="s14">
            📤 hochladen
          </button>
        </div>
      </div>
      </div>
    </div>
  );
}
