// AUTO — scripts/maquette/ma2-konvertieren.mjs plan (Quelle origin/coord/uebergabe:maquettes/ma-mitarbeiter-app.html).
// Rohkonvertierung der Maquette, nicht von Hand geschrieben.

export function PlanSeiteBrut() {
  return (
    <div className="maapp">
    <div className="mx-page">
      <div className="mx-wk">
        <button className="mx-ib" data-a="wk" data-v="-1" aria-label="Vorherige Woche">
          <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
            <path d="m9 18 6-6-6-6" />
          </svg>
        </button>
        {" "}
        <span className="mx-wk-c">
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
        <button className="mx-ib" data-a="wk" data-v="1" aria-label="Nächste Woche">
          <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
            <path d="m9 18 6-6-6-6" />
          </svg>
        </button>
      </div>
      <div className="mx-wk-b">
        <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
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
        <button className="mx-btn pri" data-a="confirmAll">
          ✓✓ Ganze Woche bestätigen
        </button>
      </div>
      <div className="mx-nub">
        <button className="mx-lnk" data-a="nurUnb">
          Nur unbestätigte zeigen
        </button>
      </div>
      <div className="mx-car-b">
        <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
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
      <div className="mx-pl-days">
        <div className="mx-pd">
          <span className="mx-pd-d td">
            <small>
              Mo
            </small>
            <b>
              09
            </b>
          </span>
          <div className="mx-pd-c">
            <div className="mx-sc st-g today">
              <button className="mx-sc-m" data-a="shift" data-v="s5">
                <span className="mx-sc-t">
                  <b>
                    07:00 – 16:00
                  </b>
                  <span className="mx-stc g">
                    heute · bestätigt
                  </span>
                </span>
                {" "}
                <span className="mx-sc-s">
                  BS-014 · Nordring · Gleis 3
                </span>
                {" "}
                <span className="mx-sc-k">
                  <span className="mx-fnc v">
                    150 SA
                  </span>
                  <span>
                    Auftraggeber A · A-2291
                  </span>
                </span>
                {" "}
                <span className="mx-car">
                  <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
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
                <span className="mx-sc-f">
                  <span className="mx-avs">
                    <span className="mx-av sm" style={{ background: "var(--st-info)" }}>
                      14
                    </span>
                    <span className="mx-av sm" style={{ background: "var(--mx-nacht3)" }}>
                      17
                    </span>
                  </span>
                  <span className="mx-sc-tp">
                    <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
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
        <div className="mx-pd">
          <span className="mx-pd-d">
            <small>
              Di
            </small>
            <b>
              10
            </b>
          </span>
          <div className="mx-pd-c">
            <div className="mx-sc st-g">
              <button className="mx-sc-m" data-a="shift" data-v="s6">
                <span className="mx-sc-t">
                  <b>
                    07:00 – 16:00
                  </b>
                  <span className="mx-stc g">
                    bestätigt
                  </span>
                </span>
                {" "}
                <span className="mx-sc-s">
                  BS-014 · Nordring · Gleis 3
                </span>
                {" "}
                <span className="mx-sc-k">
                  <span className="mx-fnc v">
                    150 SA
                  </span>
                  <span>
                    Auftraggeber A · A-2291
                  </span>
                </span>
                {" "}
                <span className="mx-sc-ch uhr">
                  🕒 Uhrzeit geändert:{" "}
                  <s>
                    06:30 – 15:30
                  </s>
                  {" "}→ 07:00 – 16:00 · Bestätigung bleibt gültig
                </span>
                {" "}
                <span className="mx-car">
                  <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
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
                <span className="mx-sc-f">
                  <span className="mx-avs">
                    <span className="mx-av sm" style={{ background: "var(--st-info)" }}>
                      14
                    </span>
                    <span className="mx-av sm" style={{ background: "var(--mx-nacht3)" }}>
                      17
                    </span>
                  </span>
                  <span className="mx-sc-tp">
                    <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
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
        <div className="mx-pd">
          <span className="mx-pd-d">
            <small>
              Mi
            </small>
            <b>
              11
            </b>
          </span>
          <div className="mx-pd-c">
            <div className="mx-sc st-b">
              <button className="mx-sc-m" data-a="shift" data-v="s7">
                <span className="mx-sc-t">
                  <b>
                    07:00 – 15:30
                  </b>
                  <span className="mx-stc b">
                    neu zu bestätigen
                  </span>
                </span>
                {" "}
                <span className="mx-sc-s">
                  BS-021 · Hafenblock · Weiche 12
                </span>
                {" "}
                <span className="mx-sc-k">
                  <span className="mx-fnc">
                    200 HELFER
                  </span>
                  <span>
                    Sakra: MA-15 ⭐
                  </span>
                </span>
                {" "}
                <span className="mx-sc-ch">
                  Geändert: Treffpunkt — bitte neu bestätigen
                </span>
                {" "}
                <span className="mx-car">
                  <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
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
                <span className="mx-sc-f">
                  <span className="mx-avs">
                    <span className="mx-av sm" style={{ background: "var(--st-ok)" }}>
                      15
                    </span>
                    <span className="mx-av sm" style={{ background: "var(--lila)" }}>
                      16
                    </span>
                  </span>
                  <span className="mx-sc-tp">
                    <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M12 21.5s7-6 7-11.8a7 7 0 0 0-14 0c0 5.8 7 11.8 7 11.8z" />
                      <circle cx="12" cy="9.7" r="2.5" />
                    </svg>
                    Tor 2, Zufahrt Kaimauer
                  </span>
                </span>
              </button>
              {" "}
              <div className="mx-sc-a">
                <button className="mx-sa no" data-a="abl" data-v="s7">
                  ✕ Ablehnen
                </button>
                <button className="mx-sa q" data-a="unsure" data-v="s7">
                  ⏳ Noch unsicher
                </button>
                <button className="mx-sa ok" data-a="confirm" data-v="s7">
                  <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                  Bestätigen
                </button>
              </div>
            </div>
          </div>
        </div>
        <div className="mx-pd">
          <span className="mx-pd-d">
            <small>
              Do
            </small>
            <b>
              12
            </b>
          </span>
          <div className="mx-pd-c">
            <div className="mx-sc st-x">
              <button className="mx-sc-m" data-a="shift" data-v="s13">
                <span className="mx-sc-t">
                  <span className="mx-fnc">
                    200 HELFER
                  </span>
                  <span className="mx-stc r">
                    Storniert
                  </span>
                </span>
                <span className="mx-sc-s x">
                  BS-033 · Stellwerk Süd
                </span>
                <span className="mx-sc-ch" style={{ color: "var(--tx-muted)" }}>
                  Kein Einsatz an diesem Tag. · kein Leistungsnachweis nötig
                </span>
              </button>
            </div>
          </div>
        </div>
        <div className="mx-pd">
          <span className="mx-pd-d">
            <small>
              Fr
            </small>
            <b>
              13
            </b>
          </span>
          <div className="mx-pd-c">
            <div className="mx-sc st-o">
              <button className="mx-sc-m" data-a="shift" data-v="s8">
                <span className="mx-sc-t">
                  <b>
                    07:00 – 15:30
                  </b>
                  <span className="mx-stc o">
                    offen
                  </span>
                </span>
                {" "}
                <span className="mx-sc-s">
                  BS-021 · Hafenblock · Weiche 12
                </span>
                {" "}
                <span className="mx-sc-k">
                  <span className="mx-fnc">
                    200 HELFER
                  </span>
                  <span>
                    Sakra: MA-15 ⭐
                  </span>
                </span>
                {" "}
                <span className="mx-car">
                  <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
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
                <span className="mx-sc-f">
                  <span className="mx-avs">
                    <span className="mx-av sm" style={{ background: "var(--st-ok)" }}>
                      15
                    </span>
                    <span className="mx-av sm" style={{ background: "var(--lila)" }}>
                      16
                    </span>
                  </span>
                  <span className="mx-sc-tp">
                    <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M12 21.5s7-6 7-11.8a7 7 0 0 0-14 0c0 5.8 7 11.8 7 11.8z" />
                      <circle cx="12" cy="9.7" r="2.5" />
                    </svg>
                    Container am Tor 4, Hafenstraße
                  </span>
                </span>
              </button>
              {" "}
              <div className="mx-sc-a">
                <button className="mx-sa no" data-a="abl" data-v="s8">
                  ✕ Ablehnen
                </button>
                <button className="mx-sa q" data-a="unsure" data-v="s8">
                  ⏳ Noch unsicher
                </button>
                <button className="mx-sa ok" data-a="confirm" data-v="s8">
                  <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                  Bestätigen
                </button>
              </div>
            </div>
          </div>
        </div>
        <div className="mx-pd">
          <span className="mx-pd-d">
            <small>
              Sa
            </small>
            <b>
              14
            </b>
          </span>
          <div className="mx-pd-c">
            <div className="mx-sc st-o">
              <button className="mx-sc-m" data-a="shift" data-v="s9">
                <span className="mx-sc-t">
                  <b>
                    21:00 – 05:00
                  </b>
                  <i className="mx-nt">
                    Nacht
                  </i>
                  <i className="mx-kr">
                    <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M10.3 3.9 1.9 18a2 2 0 0 0 1.7 3h16.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
                      <path d="M12 9.5v4M12 17h.01" />
                    </svg>
                    kritisch
                  </i>
                  <span className="mx-stc o">
                    offen
                  </span>
                </span>
                {" "}
                <span className="mx-sc-s">
                  BS-040 · BÜ Lindenweg
                </span>
                {" "}
                <span className="mx-sc-k">
                  <span className="mx-fnc v">
                    325 BÜP
                  </span>
                  <span>
                    Auftraggeber A · A-2280
                  </span>
                </span>
                {" "}
                <span className="mx-sc-ch">
                  Diese Schicht kam NACH deiner Bestätigung dazu
                </span>
                {" "}
                <span className="mx-car">
                  <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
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
                <span className="mx-sc-f">
                  <span className="mx-avs">
                    <span className="mx-av sm" style={{ background: "var(--st-info)" }}>
                      14
                    </span>
                    <span className="mx-av sm" style={{ background: "var(--st-warn)" }}>
                      18
                    </span>
                  </span>
                  <span className="mx-sc-tp">
                    <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M12 21.5s7-6 7-11.8a7 7 0 0 0-14 0c0 5.8 7 11.8 7 11.8z" />
                      <circle cx="12" cy="9.7" r="2.5" />
                    </svg>
                    Rastplatz Ost, Ausfahrt 12
                  </span>
                </span>
              </button>
              {" "}
              <div className="mx-sc-a">
                <button className="mx-sa no" data-a="abl" data-v="s9">
                  ✕ Ablehnen
                </button>
                <button className="mx-sa q" data-a="unsure" data-v="s9">
                  ⏳ Noch unsicher
                </button>
                <button className="mx-sa ok" data-a="confirm" data-v="s9">
                  <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                  Bestätigen
                </button>
              </div>
            </div>
          </div>
        </div>
        <div className="mx-pd free">
          <span className="mx-pd-d">
            <small>
              So
            </small>
            <b>
              15
            </b>
          </span>
          <div className="mx-pd-c">
            <div className="mx-pd-free">
              frei
            </div>
          </div>
        </div>
      </div>
      {" "}
      <div className="mx-pl-foot">
        <button data-a="ics">
          <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
            <rect x="3" y="4" width="18" height="18" rx="2.5" />
            <path d="M8 2v4M16 2v4M3 10h18M8 14h2M14 14h2M8 18h2" />
          </svg>
          ⏰ Wecker laden (.ics)
        </button>
        <button data-a="push" aria-pressed="false">
          <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 8.5a6 6 0 0 1 12 0c0 6.5 2.5 8.5 2.5 8.5h-17S6 15 6 8.5" />
            <path d="M10.3 20.5a1.9 1.9 0 0 0 3.4 0" />
          </svg>
          🔕 Push aufs Handy
        </button>
        <button data-a="open" data-v="notfall">
          <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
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
    <div className="maapp">
    <div className="mx-page">
      <div className="mx-wk">
        <button className="mx-ib" data-a="wk" data-v="-1" disabled aria-label="Vorherige Woche">
          <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
            <path d="m9 18 6-6-6-6" />
          </svg>
        </button>
        {" "}
        <span className="mx-wk-c">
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
        <button className="mx-ib" data-a="wk" data-v="1" aria-label="Nächste Woche">
          <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
            <path d="m9 18 6-6-6-6" />
          </svg>
        </button>
      </div>
      <div className="mx-car-b">
        <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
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
      <div className="mx-pl-days">
        <div className="mx-pd">
          <span className="mx-pd-d">
            <small>
              Mo
            </small>
            <b>
              02
            </b>
          </span>
          <div className="mx-pd-c">
            <div className="mx-sc st-p">
              <button className="mx-sc-m" data-a="shift" data-v="s1">
                <span className="mx-sc-t">
                  <b>
                    07:00 – 15:30
                  </b>
                  <span className="mx-stc p">
                    vorbei
                  </span>
                </span>
                {" "}
                <span className="mx-sc-s">
                  BS-021 · Hafenblock · Weiche 12
                </span>
                {" "}
                <span className="mx-sc-k">
                  <span className="mx-fnc">
                    200 HELFER
                  </span>
                  <span>
                    Sakra: MA-15 ⭐
                  </span>
                </span>
                {" "}
                <span className="mx-car">
                  <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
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
                <span className="mx-sc-f">
                  <span className="mx-avs">
                    <span className="mx-av sm" style={{ background: "var(--st-ok)" }}>
                      15
                    </span>
                    <span className="mx-av sm" style={{ background: "var(--mx-nacht3)" }}>
                      17
                    </span>
                  </span>
                  <span className="mx-pc g">
                    <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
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
        <div className="mx-pd">
          <span className="mx-pd-d">
            <small>
              Di
            </small>
            <b>
              03
            </b>
          </span>
          <div className="mx-pd-c">
            <div className="mx-sc st-p">
              <button className="mx-sc-m" data-a="shift" data-v="s2">
                <span className="mx-sc-t">
                  <b>
                    07:00 – 15:30
                  </b>
                  <span className="mx-stc p">
                    vorbei
                  </span>
                </span>
                {" "}
                <span className="mx-sc-s">
                  BS-021 · Hafenblock · Weiche 12
                </span>
                {" "}
                <span className="mx-sc-k">
                  <span className="mx-fnc v">
                    150 SA
                  </span>
                  <span>
                    Auftraggeber B · A-2316
                  </span>
                </span>
                {" "}
                <span className="mx-car">
                  <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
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
                <span className="mx-sc-f">
                  <span className="mx-avs">
                    <span className="mx-av sm" style={{ background: "var(--st-ok)" }}>
                      15
                    </span>
                    <span className="mx-av sm" style={{ background: "var(--mx-nacht3)" }}>
                      17
                    </span>
                  </span>
                  <span className="mx-pc o">
                    <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                      <circle cx="12" cy="12" r="9.5" />
                      <path d="M12 6.5V12l3.5 2" />
                    </svg>
                    Ist-Zeit fehlt
                  </span>
                  <span className="mx-pc r">
                    <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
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
        <div className="mx-pd">
          <span className="mx-pd-d">
            <small>
              Mi
            </small>
            <b>
              04
            </b>
          </span>
          <div className="mx-pd-c">
            <div className="mx-sc st-x">
              <button className="mx-sc-m" data-a="shift" data-v="s14">
                <span className="mx-sc-t">
                  <span className="mx-fnc">
                    200 HELFER
                  </span>
                  <span className="mx-stc o">
                    Ausfallschicht bezahlt
                  </span>
                </span>
                <span className="mx-sc-s x">
                  BS-021 · Hafenblock · Weiche 12
                </span>
                <span className="mx-sc-ch" style={{ color: "var(--tx-muted)" }}>
                  Kein Einsatz an diesem Tag. · Leistungsnachweis trotzdem Pflicht
                </span>
                <span className="mx-sc-f">
                  <span className="mx-pc r">
                    <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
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
        <div className="mx-pd">
          <span className="mx-pd-d">
            <small>
              Do
            </small>
            <b>
              05
            </b>
          </span>
          <div className="mx-pd-c">
            <div className="mx-sc st-p">
              <button className="mx-sc-m" data-a="shift" data-v="s3">
                <span className="mx-sc-t">
                  <b>
                    22:00 – 06:00
                  </b>
                  <i className="mx-nt">
                    Nacht
                  </i>
                  <span className="mx-stc p">
                    vorbei
                  </span>
                </span>
                {" "}
                <span className="mx-sc-s">
                  BS-040 · BÜ Lindenweg
                </span>
                {" "}
                <span className="mx-sc-k">
                  <span className="mx-fnc v">
                    325 BÜP
                  </span>
                  <span>
                    Auftraggeber A · A-2280
                  </span>
                </span>
                {" "}
                <span className="mx-car">
                  <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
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
                <span className="mx-sc-f">
                  <span className="mx-avs">
                    <span className="mx-av sm" style={{ background: "var(--st-info)" }}>
                      14
                    </span>
                  </span>
                  <span className="mx-pc g">
                    <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                      <circle cx="12" cy="12" r="9.5" />
                      <path d="M12 6.5V12l3.5 2" />
                    </svg>
                    Ist 22:00 – 06:10
                  </span>
                  <span className="mx-pc g">
                    <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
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
        <div className="mx-pd">
          <span className="mx-pd-d">
            <small>
              Fr
            </small>
            <b>
              06
            </b>
          </span>
          <div className="mx-pd-c">
            <div className="mx-sc st-p">
              <button className="mx-sc-m" data-a="shift" data-v="s4">
                <span className="mx-sc-t">
                  <b>
                    07:00 – 16:00
                  </b>
                  <span className="mx-stc p">
                    vorbei
                  </span>
                </span>
                {" "}
                <span className="mx-sc-s">
                  BS-014 · Nordring · Gleis 3
                </span>
                {" "}
                <span className="mx-sc-k">
                  <span className="mx-fnc v">
                    150 SA
                  </span>
                  <span>
                    Auftraggeber A · A-2291
                  </span>
                </span>
                {" "}
                <span className="mx-car">
                  <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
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
                <span className="mx-sc-f">
                  <span className="mx-avs">
                    <span className="mx-av sm" style={{ background: "var(--st-info)" }}>
                      14
                    </span>
                    <span className="mx-av sm" style={{ background: "var(--mx-nacht3)" }}>
                      17
                    </span>
                  </span>
                  <span className="mx-pc g">
                    <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                      <circle cx="12" cy="12" r="9.5" />
                      <path d="M12 6.5V12l3.5 2" />
                    </svg>
                    Ist 07:00 – 16:00
                  </span>
                  <span className="mx-pc r">
                    <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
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
        <div className="mx-pd free">
          <span className="mx-pd-d">
            <small>
              Sa
            </small>
            <b>
              07
            </b>
          </span>
          <div className="mx-pd-c">
            <div className="mx-pd-free">
              frei
            </div>
          </div>
        </div>
        <div className="mx-pd free">
          <span className="mx-pd-d">
            <small>
              So
            </small>
            <b>
              08
            </b>
          </span>
          <div className="mx-pd-c">
            <div className="mx-pd-free">
              frei
            </div>
          </div>
        </div>
      </div>
      {" "}
      <div className="mx-pl-foot">
        <button data-a="ics">
          <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
            <rect x="3" y="4" width="18" height="18" rx="2.5" />
            <path d="M8 2v4M16 2v4M3 10h18M8 14h2M14 14h2M8 18h2" />
          </svg>
          ⏰ Wecker laden (.ics)
        </button>
        <button data-a="push" aria-pressed="false">
          <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 8.5a6 6 0 0 1 12 0c0 6.5 2.5 8.5 2.5 8.5h-17S6 15 6 8.5" />
            <path d="M10.3 20.5a1.9 1.9 0 0 0 3.4 0" />
          </svg>
          🔕 Push aufs Handy
        </button>
        <button data-a="open" data-v="notfall">
          <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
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
    <div className="maapp">
    <div className="mx-page">
      <div className="mx-wk">
        <button className="mx-ib" data-a="wk" data-v="-1" aria-label="Vorherige Woche">
          <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
            <path d="m9 18 6-6-6-6" />
          </svg>
        </button>
        {" "}
        <span className="mx-wk-c">
          <b>
            KW 48
          </b>
          <small>
            23. – 29. Nov. 2026
          </small>
        </span>
        {" "}
        <button className="mx-ib" data-a="wk" data-v="1" disabled aria-label="Nächste Woche">
          <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
            <path d="m9 18 6-6-6-6" />
          </svg>
        </button>
      </div>
      <div className="mx-card mx-pl-empty">
        <span className="mx-tic" style={{ "--c": "var(--mx-gold-tief)", "--c-s": "var(--akzent-weich)" }}>
          <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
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
        <button className="mx-btn line" data-a="pfGo" data-v="verf">
          <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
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
    <div className="maapp">
      <div className="mx-sheet on" role="dialog" aria-modal="true">
      <div className="mx-sh-h" style={{ paddingBottom: "0" }}>
        <span style={{ flex: "1" }} />
        <button className="mx-x" data-a="close" aria-label="Schließen">
          <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      </div>
      <div className="mx-sh-b mx-sd-in">
        <div className="mx-sd-hero st-g">
          <span className="mx-stc g">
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
          <span className="mx-fnc hero">
            150 SA · Sakra · du bist Sakra
          </span>
        </div>
        {" "}
        <div className="mx-sd-sec mx-fg">
          <h4>
            <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M5 17h14M5 17a2 2 0 1 0 4 0M15 17a2 2 0 1 0 4 0M3.5 17V12l2-5h13l2 5v5" />
              <path d="M3.5 12h17" />
            </svg>
            Meine Fahrgemeinschaft
          </h4>
          <p className="mx-hint2">
            Mit wem du fährst, wann und wo ihr euch trefft. Absagen bitte MIT Grund — deine Schicht bleibt davon unberührt.
          </p>
          <div className="mx-kv2">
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
          <div className="mx-fg-s g">
            ✓ Bestätigt — gute Fahrt!
          </div>
          <div className="mx-fg-a">
            <button className="mx-btn line" data-a="fgNo" data-v="s5|zurueck">
              ↩ Doch nicht mitfahren
            </button>
          </div>
          <button className="mx-lnk" data-a="fgNo" data-v="s5|problem">
            Problem melden
          </button>
        </div>
        {" "}
        <div className="mx-nums">
          <div className="mx-num">
            <small>
              SAP-Nr.
            </small>
            <b>
              4500120017
            </b>
            <button className="mx-cpy" data-a="copy" data-v="4500120017" aria-label="SAP-Nr. kopieren">
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <rect x="8" y="8" width="12" height="12" rx="2.5" />
                <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
              </svg>
            </button>
          </div>
          <div className="mx-num">
            <small>
              Share-ID
            </small>
            <b>
              SH-4M9D
            </b>
            <button className="mx-cpy" data-a="copy" data-v="SH-4M9D" aria-label="Share-ID kopieren">
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <rect x="8" y="8" width="12" height="12" rx="2.5" />
                <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
              </svg>
            </button>
          </div>
          <div className="mx-num">
            <small>
              A-Nr.
            </small>
            <b>
              A-2291
            </b>
            <button className="mx-cpy" data-a="copy" data-v="A-2291" aria-label="A-Nr. kopieren">
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <rect x="8" y="8" width="12" height="12" rx="2.5" />
                <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
              </svg>
            </button>
          </div>
        </div>
        {" "}
        <div className="mx-sd-rows">
          <div className="mx-sd-r">
            <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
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
            <button className="mx-mini" data-a="route" data-v="s5">
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M3.5 11 21 3l-8 17.5-2-7.5z" />
              </svg>
              Route
            </button>
          </div>
          {" "}
          <div className="mx-sd-r">
            <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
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
          <div className="mx-sd-r">
            <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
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
        <div className="mx-sd-sec">
          <h4>
            <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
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
          <div className="mx-tm">
            <span className="mx-av sm" style={{ background: "var(--mx-nacht3)" }}>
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
          <div className="mx-tm">
            <span className="mx-av sm" style={{ background: "var(--st-info)" }}>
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
          <div className="mx-tm">
            <span className="mx-av sm" style={{ background: "var(--mx-nacht3)" }}>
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
        <div className="mx-sd-sec">
          <h4>
            <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M21 8 12 3 3 8v8l9 5 9-5z" />
              <path d="M3 8l9 5 9-5M12 13v8" />
            </svg>
            Material für diesen Tag{" "}
            <small>
              3
            </small>
          </h4>
          <div className="mx-mrow">
            <span>
              <b>
                ATWS
              </b>
              <small>
                1 Anlage · 4 Box · LKW 7
              </small>
            </span>
            <span className="mx-mst">
              Aufbau
            </span>
          </div>
          <div className="mx-mrow">
            <span>
              <b>
                Warnweste
              </b>
              <small>
                4 Stück · auf Baustelle
              </small>
            </span>
          </div>
          <div className="mx-mrow">
            <span>
              <b>
                Handlampe
              </b>
              <small>
                2 Stück · bei dir
              </small>
            </span>
            <span className="mx-mst">
              Vorhaltung
            </span>
          </div>
        </div>
        {" "}
        <div className="mx-sd-sec">
          <h4>
            <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M14 2.5H6.5a2 2 0 0 0-2 2v15a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V8z" />
              <path d="M14 2.5V8h5.5M8.5 13h7M8.5 17h5" />
            </svg>
            Arbeit & Sicherung
          </h4>
          <div className="mx-kv2">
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
        <div className="mx-sd-sec">
          <h4>
            <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M21.5 16.6v2.9a2 2 0 0 1-2.2 2 19.6 19.6 0 0 1-8.5-3 19.3 19.3 0 0 1-6-6A19.6 19.6 0 0 1 1.8 4 2 2 0 0 1 3.8 2h2.9a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.6a2 2 0 0 1-.5 2.1L7.7 9.6a16 16 0 0 0 6 6l1.2-1.2a2 2 0 0 1 2.1-.4c.8.3 1.7.6 2.6.7a2 2 0 0 1 1.9 1.9z" />
            </svg>
            Kontakte & Einweisung
          </h4>
          <div className="mx-mrow">
            <span>
              <b>
                Ansprechpartner
              </b>
              <small>
                MA-2 · Einsatzleitung · Funk Kanal 4
              </small>
            </span>
          </div>
          <div className="mx-mrow">
            <span>
              <b>
                Bauüberwacher
              </b>
              <small>
                BÜ-1 · Auftraggeber A · vor Ort ab 08:00
              </small>
            </span>
          </div>
          <div className="mx-mrow">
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
          <div className="mx-mrow">
            <span>
              <b>
                Einweisung
              </b>
              <small>
                06:45 · Pflicht
              </small>
            </span>
            <span className="mx-mst o">
              geplant
            </span>
          </div>
        </div>
        {" "}
        <div className="mx-sd-sec">
          <h4>
            <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4.5 21.5V4M4.5 4h12.5l-2.2 4.2L17 12.5H4.5" />
            </svg>
            Hinweise
          </h4>
          <div className="mx-sd-warn sm">
            <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M10.3 3.9 1.9 18a2 2 0 0 0 1.7 3h16.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
              <path d="M12 9.5v4M12 17h.01" />
            </svg>
            <span>
              Gleis 4 bleibt befahren. Sicherungsposten ständig besetzt.
            </span>
          </div>
          <div className="mx-info" style={{ fontSize: "13px" }}>
            📝 Zufahrt über die Ladestraße, Schrankencode bei MA-2.
          </div>
        </div>
        {" "}
        <div className="mx-sd-sec">
          <h4>
            <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 21.5s7-6 7-11.8a7 7 0 0 0-14 0c0 5.8 7 11.8 7 11.8z" />
              <circle cx="12" cy="9.7" r="2.5" />
            </svg>
            Heute{" "}
            <small>
              nur am Tag der Schicht
            </small>
          </h4>
          {" "}
          <div className="mx-pres" role="group" aria-label="Dein Status">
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
          <button className="mx-btn gold full" data-a="checkin">
            📍 Ich bin vor Ort
          </button>
          {" "}
          <div className="mx-sd-r">
            <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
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
            <button className="mx-mini gold" data-a="open" data-v="zeTeam">
              Öffnen
            </button>
          </div>
        </div>
        <details className="mx-sd-sec acc">
          <summary>
            <h4>
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3.5 17.5a2 2 0 0 0 3 3l5.8-5.8a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z" />
              </svg>
              PSA & Sicherheit{" "}
              <small>
                8 Punkte
              </small>
            </h4>
          </summary>
          <ul className="mx-psa-l">
            <li>
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20 6 9 17l-5-5" />
              </svg>
              Warnkleidung EN ISO 20471 Kl. 3
            </li>
            <li>
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20 6 9 17l-5-5" />
              </svg>
              S3-Sicherheitsschuhe
            </li>
            <li>
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20 6 9 17l-5-5" />
              </svg>
              Ausweis / Qualifikationsnachweis
            </li>
            <li>
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20 6 9 17l-5-5" />
              </svg>
              Wasser & geladenes Telefon
            </li>
            <li>
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20 6 9 17l-5-5" />
              </svg>
              Schutzhelm
            </li>
            <li>
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20 6 9 17l-5-5" />
              </svg>
              Funkgerät
            </li>
            <li>
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20 6 9 17l-5-5" />
              </svg>
              Sicherungsplan (aktuell)
            </li>
            <li>
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20 6 9 17l-5-5" />
              </svg>
              Dokumentationsunterlagen
            </li>
          </ul>
          <button className="mx-chk pri" data-a="psaOk" data-v="s5" aria-pressed="false">
            <i>
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20 6 9 17l-5-5" />
              </svg>
            </i>
            PSA vollständig — hiermit bestätigt
          </button>
          {" "}
          <div className="mx-safe">
            <div>
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M10.3 3.9 1.9 18a2 2 0 0 0 1.7 3h16.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
                <path d="M12 9.5v4M12 17h.01" />
              </svg>
              Sicherungsplan vor Schichtbeginn prüfen
            </div>
            <div>
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M10.3 3.9 1.9 18a2 2 0 0 0 1.7 3h16.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
                <path d="M12 9.5v4M12 17h.01" />
              </svg>
              Einweisung aller Kräfte dokumentieren
            </div>
            <div>
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M10.3 3.9 1.9 18a2 2 0 0 0 1.7 3h16.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
                <path d="M12 9.5v4M12 17h.01" />
              </svg>
              Kommunikationskette testen
            </div>
            <div>
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M10.3 3.9 1.9 18a2 2 0 0 0 1.7 3h16.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
                <path d="M12 9.5v4M12 17h.01" />
              </svg>
              Sicherheit geht vor Pünktlichkeit — im Zweifel Arbeit einstellen und melden
            </div>
            <div>
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M10.3 3.9 1.9 18a2 2 0 0 0 1.7 3h16.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
                <path d="M12 9.5v4M12 17h.01" />
              </svg>
              0,0 ‰ — kein Alkohol, keine Drogen
            </div>
            <div>
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M10.3 3.9 1.9 18a2 2 0 0 0 1.7 3h16.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
                <path d="M12 9.5v4M12 17h.01" />
              </svg>
              Ausgeruht zur Schicht erscheinen
            </div>
            <div>
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M10.3 3.9 1.9 18a2 2 0 0 0 1.7 3h16.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
                <path d="M12 9.5v4M12 17h.01" />
              </svg>
              Fluchtweg VOR Arbeitsbeginn festlegen
            </div>
          </div>
          {" "}
          <div className="mx-safe">
            <div>
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M10.3 3.9 1.9 18a2 2 0 0 0 1.7 3h16.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
                <path d="M12 9.5v4M12 17h.01" />
              </svg>
              Sicherungsplan vor Schichtbeginn prüfen
            </div>
            <div>
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M10.3 3.9 1.9 18a2 2 0 0 0 1.7 3h16.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
                <path d="M12 9.5v4M12 17h.01" />
              </svg>
              Einweisung aller Kräfte dokumentieren
            </div>
            <div>
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M10.3 3.9 1.9 18a2 2 0 0 0 1.7 3h16.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
                <path d="M12 9.5v4M12 17h.01" />
              </svg>
              Kommunikationskette testen
            </div>
            <div>
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M10.3 3.9 1.9 18a2 2 0 0 0 1.7 3h16.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
                <path d="M12 9.5v4M12 17h.01" />
              </svg>
              Sicherheit geht vor Pünktlichkeit — im Zweifel Arbeit einstellen und melden
            </div>
            <div>
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M10.3 3.9 1.9 18a2 2 0 0 0 1.7 3h16.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
                <path d="M12 9.5v4M12 17h.01" />
              </svg>
              0,0 ‰ — kein Alkohol, keine Drogen
            </div>
            <div>
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M10.3 3.9 1.9 18a2 2 0 0 0 1.7 3h16.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
                <path d="M12 9.5v4M12 17h.01" />
              </svg>
              Ausgeruht zur Schicht erscheinen
            </div>
            <div>
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M10.3 3.9 1.9 18a2 2 0 0 0 1.7 3h16.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
                <path d="M12 9.5v4M12 17h.01" />
              </svg>
              Fluchtweg VOR Arbeitsbeginn festlegen
            </div>
          </div>
        </details>
        {" "}
        <div className="mx-sd-links">
          <button data-a="problem" data-v="s5">
            <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4.5 21.5V4M4.5 4h12.5l-2.2 4.2L17 12.5H4.5" />
            </svg>
            ⚠ Problem auf dieser Baustelle melden
          </button>
          <button data-a="cant" data-v="s5">
            <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
            ✋ Kann nicht — Einsatzleitung informieren
          </button>
          <button data-a="open" data-v="notfall">
            <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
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
    <div className="maapp">
      <div className="mx-sheet on" role="dialog" aria-modal="true">
      <div className="mx-sh-h" style={{ paddingBottom: "0" }}>
        <span style={{ flex: "1" }} />
        <button className="mx-x" data-a="close" aria-label="Schließen">
          <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      </div>
      <div className="mx-sh-b mx-sd-in">
        <div className="mx-sd-hero st-b">
          <span className="mx-stc b">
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
          <span className="mx-fnc hero">
            200 HELFER · Helfer
          </span>
          <em>
            Geändert — bitte neu bestätigen
          </em>
        </div>
        <div className="mx-sd-diff">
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
        <div className="mx-sd-sec mx-fg">
          <h4>
            <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M5 17h14M5 17a2 2 0 1 0 4 0M15 17a2 2 0 1 0 4 0M3.5 17V12l2-5h13l2 5v5" />
              <path d="M3.5 12h17" />
            </svg>
            Meine Fahrgemeinschaft
          </h4>
          <p className="mx-hint2">
            Mit wem du fährst, wann und wo ihr euch trefft. Absagen bitte MIT Grund — deine Schicht bleibt davon unberührt.
          </p>
          <div className="mx-kv2">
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
          <button className="mx-lnk" data-a="fgNo" data-v="s7|problem">
            Problem melden
          </button>
        </div>
        {" "}
        <div className="mx-nums">
          <div className="mx-num">
            <small>
              SAP-Nr.
            </small>
            <b>
              4500118842
            </b>
            <button className="mx-cpy" data-a="copy" data-v="4500118842" aria-label="SAP-Nr. kopieren">
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <rect x="8" y="8" width="12" height="12" rx="2.5" />
                <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
              </svg>
            </button>
          </div>
          <div className="mx-num">
            <small>
              Share-ID
            </small>
            <b>
              —
            </b>
          </div>
        </div>
        {" "}
        <div className="mx-sd-rows">
          <div className="mx-sd-r">
            <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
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
            <button className="mx-mini" data-a="route" data-v="s7">
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M3.5 11 21 3l-8 17.5-2-7.5z" />
              </svg>
              Route
            </button>
          </div>
          {" "}
          <div className="mx-sd-r">
            <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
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
            <button className="mx-mini" data-a="chatOpen" data-v="bs021">
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20.5 11.5a8.4 8.4 0 0 1-12.3 7.5L3.5 20.5l1.5-4.4a8.4 8.4 0 1 1 15.5-4.6z" />
                <path d="M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01" />
              </svg>
              Chat
            </button>
          </div>
        </div>
        {" "}
        <div className="mx-sd-sec">
          <h4>
            <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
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
          <div className="mx-tm">
            <span className="mx-av sm" style={{ background: "var(--mx-nacht3)" }}>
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
          <div className="mx-tm">
            <span className="mx-av sm" style={{ background: "var(--st-ok)" }}>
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
          <div className="mx-tm">
            <span className="mx-av sm" style={{ background: "var(--lila)" }}>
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
        <div className="mx-sd-sec">
          <h4>
            <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M21 8 12 3 3 8v8l9 5 9-5z" />
              <path d="M3 8l9 5 9-5M12 13v8" />
            </svg>
            Material für diesen Tag{" "}
            <small>
              2
            </small>
          </h4>
          <div className="mx-mrow">
            <span>
              <b>
                Warnweste
              </b>
              <small>
                3 Stück · auf Baustelle
              </small>
            </span>
          </div>
          <div className="mx-mrow">
            <span>
              <b>
                Absperrbake
              </b>
              <small>
                6 Stück · LKW 3
              </small>
            </span>
            <span className="mx-mst">
              Aufbau und Abbau
            </span>
          </div>
        </div>
        {" "}
        <div className="mx-sd-note">
          <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="9.5" />
            <path d="M12 11v5.5M12 7.5h.01" />
          </svg>
          <span>
            Als Helfer bekommst du deine Funktion, das Team, Treffpunkt, Fahrzeug und Material. Auftraggeber, Betra, SiPla und Kontakte hat der Sakra MA-15.
          </span>
        </div>
        {" "}
        <details className="mx-sd-sec acc">
          <summary>
            <h4>
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3.5 17.5a2 2 0 0 0 3 3l5.8-5.8a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z" />
              </svg>
              PSA & Sicherheit{" "}
              <small>
                7 Punkte
              </small>
            </h4>
          </summary>
          <ul className="mx-psa-l">
            <li>
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20 6 9 17l-5-5" />
              </svg>
              Warnkleidung EN ISO 20471 Kl. 3
            </li>
            <li>
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20 6 9 17l-5-5" />
              </svg>
              S3-Sicherheitsschuhe
            </li>
            <li>
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20 6 9 17l-5-5" />
              </svg>
              Ausweis / Qualifikationsnachweis
            </li>
            <li>
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20 6 9 17l-5-5" />
              </svg>
              Wasser & geladenes Telefon
            </li>
            <li>
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20 6 9 17l-5-5" />
              </svg>
              Schutzhelm
            </li>
            <li>
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20 6 9 17l-5-5" />
              </svg>
              Schutzhandschuhe
            </li>
            <li>
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20 6 9 17l-5-5" />
              </svg>
              Gehörschutz
            </li>
          </ul>
          <button className="mx-chk pri" data-a="psaOk" data-v="s7" aria-pressed="false">
            <i>
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20 6 9 17l-5-5" />
              </svg>
            </i>
            PSA vollständig — hiermit bestätigt
          </button>
          {" "}
          <div className="mx-safe">
            <div>
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M10.3 3.9 1.9 18a2 2 0 0 0 1.7 3h16.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
                <path d="M12 9.5v4M12 17h.01" />
              </svg>
              Nur im gesicherten Bereich arbeiten
            </div>
            <div>
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M10.3 3.9 1.9 18a2 2 0 0 0 1.7 3h16.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
                <path d="M12 9.5v4M12 17h.01" />
              </svg>
              Werkzeuge sichern
            </div>
            <div>
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M10.3 3.9 1.9 18a2 2 0 0 0 1.7 3h16.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
                <path d="M12 9.5v4M12 17h.01" />
              </svg>
              Sicherheit geht vor Pünktlichkeit — im Zweifel Arbeit einstellen und melden
            </div>
            <div>
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M10.3 3.9 1.9 18a2 2 0 0 0 1.7 3h16.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
                <path d="M12 9.5v4M12 17h.01" />
              </svg>
              0,0 ‰ — kein Alkohol, keine Drogen
            </div>
            <div>
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M10.3 3.9 1.9 18a2 2 0 0 0 1.7 3h16.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
                <path d="M12 9.5v4M12 17h.01" />
              </svg>
              Ausgeruht zur Schicht erscheinen
            </div>
            <div>
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M10.3 3.9 1.9 18a2 2 0 0 0 1.7 3h16.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
                <path d="M12 9.5v4M12 17h.01" />
              </svg>
              Fluchtweg VOR Arbeitsbeginn festlegen
            </div>
          </div>
          {" "}
          <div className="mx-safe">
            <div>
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M10.3 3.9 1.9 18a2 2 0 0 0 1.7 3h16.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
                <path d="M12 9.5v4M12 17h.01" />
              </svg>
              Nur im gesicherten Bereich arbeiten
            </div>
            <div>
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M10.3 3.9 1.9 18a2 2 0 0 0 1.7 3h16.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
                <path d="M12 9.5v4M12 17h.01" />
              </svg>
              Werkzeuge sichern
            </div>
            <div>
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M10.3 3.9 1.9 18a2 2 0 0 0 1.7 3h16.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
                <path d="M12 9.5v4M12 17h.01" />
              </svg>
              Sicherheit geht vor Pünktlichkeit — im Zweifel Arbeit einstellen und melden
            </div>
            <div>
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M10.3 3.9 1.9 18a2 2 0 0 0 1.7 3h16.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
                <path d="M12 9.5v4M12 17h.01" />
              </svg>
              0,0 ‰ — kein Alkohol, keine Drogen
            </div>
            <div>
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M10.3 3.9 1.9 18a2 2 0 0 0 1.7 3h16.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
                <path d="M12 9.5v4M12 17h.01" />
              </svg>
              Ausgeruht zur Schicht erscheinen
            </div>
            <div>
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M10.3 3.9 1.9 18a2 2 0 0 0 1.7 3h16.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
                <path d="M12 9.5v4M12 17h.01" />
              </svg>
              Fluchtweg VOR Arbeitsbeginn festlegen
            </div>
          </div>
        </details>
        {" "}
        <div className="mx-sd-links">
          <button data-a="problem" data-v="s7">
            <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4.5 21.5V4M4.5 4h12.5l-2.2 4.2L17 12.5H4.5" />
            </svg>
            ⚠ Problem auf dieser Baustelle melden
          </button>
          <button data-a="cant" data-v="s7">
            <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
            ✋ Kann nicht — Einsatzleitung informieren
          </button>
          <button data-a="open" data-v="notfall">
            <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M21.5 16.6v2.9a2 2 0 0 1-2.2 2 19.6 19.6 0 0 1-8.5-3 19.3 19.3 0 0 1-6-6A19.6 19.6 0 0 1 1.8 4 2 2 0 0 1 3.8 2h2.9a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.6a2 2 0 0 1-.5 2.1L7.7 9.6a16 16 0 0 0 6 6l1.2-1.2a2 2 0 0 1 2.1-.4c.8.3 1.7.6 2.6.7a2 2 0 0 1 1.9 1.9z" />
            </svg>
            Notfall
          </button>
        </div>
      </div>
      <div className="mx-sh-f">
        <button className="mx-btn line" data-a="abl" data-v="s7">
          ✕ Ablehnen
        </button>
        <button className="mx-btn line" data-a="unsure" data-v="s7">
          ⏳ Noch unsicher
        </button>
        <button className="mx-btn pri" data-a="confirm" data-v="s7">
          <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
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
    <div className="maapp">
      <div className="mx-sheet on" role="dialog" aria-modal="true">
      <div className="mx-sh-h" style={{ paddingBottom: "0" }}>
        <span style={{ flex: "1" }} />
        <button className="mx-x" data-a="close" aria-label="Schließen">
          <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      </div>
      <div className="mx-sh-b mx-sd-in">
        <div className="mx-sd-hero st-p">
          <span className="mx-stc p">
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
          <span className="mx-fnc hero">
            200 HELFER · Helfer
          </span>
        </div>
        {" "}
        <div className="mx-car big">
          <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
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
        <div className="mx-nums">
          <div className="mx-num">
            <small>
              SAP-Nr.
            </small>
            <b>
              4500118842
            </b>
            <button className="mx-cpy" data-a="copy" data-v="4500118842" aria-label="SAP-Nr. kopieren">
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <rect x="8" y="8" width="12" height="12" rx="2.5" />
                <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
              </svg>
            </button>
          </div>
          <div className="mx-num">
            <small>
              Share-ID
            </small>
            <b>
              SH-2K7Q
            </b>
            <button className="mx-cpy" data-a="copy" data-v="SH-2K7Q" aria-label="Share-ID kopieren">
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <rect x="8" y="8" width="12" height="12" rx="2.5" />
                <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
              </svg>
            </button>
          </div>
        </div>
        {" "}
        <div className="mx-sd-rows">
          <div className="mx-sd-r">
            <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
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
            <button className="mx-mini" data-a="route" data-v="s1">
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M3.5 11 21 3l-8 17.5-2-7.5z" />
              </svg>
              Route
            </button>
          </div>
          {" "}
          <div className="mx-sd-r">
            <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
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
            <button className="mx-mini" data-a="chatOpen" data-v="bs021">
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20.5 11.5a8.4 8.4 0 0 1-12.3 7.5L3.5 20.5l1.5-4.4a8.4 8.4 0 1 1 15.5-4.6z" />
                <path d="M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01" />
              </svg>
              Chat
            </button>
          </div>
        </div>
        {" "}
        <div className="mx-sd-sec">
          <h4>
            <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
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
          <div className="mx-tm">
            <span className="mx-av sm" style={{ background: "var(--mx-nacht3)" }}>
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
          <div className="mx-tm">
            <span className="mx-av sm" style={{ background: "var(--st-ok)" }}>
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
          <div className="mx-tm">
            <span className="mx-av sm" style={{ background: "var(--mx-nacht3)" }}>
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
        <div className="mx-sd-sec">
          <h4>
            <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M21 8 12 3 3 8v8l9 5 9-5z" />
              <path d="M3 8l9 5 9-5M12 13v8" />
            </svg>
            Material für diesen Tag{" "}
            <small>
              1
            </small>
          </h4>
          <div className="mx-mrow">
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
        <div className="mx-sd-note">
          <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="9.5" />
            <path d="M12 11v5.5M12 7.5h.01" />
          </svg>
          <span>
            Als Helfer bekommst du deine Funktion, das Team, Treffpunkt, Fahrzeug und Material. Auftraggeber, Betra, SiPla und Kontakte hat der Sakra MA-15.
          </span>
        </div>
        {" "}
        <div className="mx-sd-sec">
          <h4>
            Nach der Schicht
          </h4>
          {" "}
          <div className="mx-sd-r">
            <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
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
            <span className="mx-pc g">
              ✓ bestätigt
            </span>
          </div>
          {" "}
          <div className="mx-sd-r">
            <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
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
    <div className="maapp">
      <div className="mx-sheet on" role="dialog" aria-modal="true">
      <div className="mx-sh-h" style={{ paddingBottom: "0" }}>
        <span style={{ flex: "1" }} />
        <button className="mx-x" data-a="close" aria-label="Schließen">
          <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      </div>
      <div className="mx-sh-b mx-sd-in">
        <div className="mx-sd-hero st-p">
          <span className="mx-stc o">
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
        <div className="mx-info">
          An diesem Tag findet kein Einsatz statt. Du musst nichts vorbereiten. Die Schicht wird trotzdem bezahlt.
        </div>
        <div className="mx-sd-r">
          <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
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
          <button className="mx-mini gold" data-a="lnShift" data-v="s14">
            📤 hochladen
          </button>
        </div>
      </div>
      </div>
    </div>
  );
}
