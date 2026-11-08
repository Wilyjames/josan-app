// AUTO — scripts/maquette/extraire.mjs scripts/maquette/ecrans/ma-c2-einreichen.json (conversion brute)
// Source : maquettes/team.html#ma, 8 vues, conteneur #wsheet.
import { lies } from "./ma-c2-verdrahtung.js";

export function C2Menu({ onAktion, nurLesen = false }) {
  return (
    <div>
      <div id="wsheet" className="mx-scrim on" onClick={(e) => { const x = lies(e); if (x && onAktion) onAktion(x); }}>
        <div className="mx-sheet on mx-sh-b" role="dialog" aria-modal="true">
          <div />
          <div className="mx-sh-h">
            <b>{"Anträge & Belege"}</b>
            <button className="mx-x" data-a="w-sheetx" aria-label="Schließen">
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M19 6.4 17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19l5.6-5.6 5.6 5.6 1.4-1.4-5.6-5.6L19 6.4Z" />
              </svg>
            </button>
          </div>
          <p className="mx-lead">
            Urlaub, Krankmeldung, Tankbeleg, Leistungsnachweis und mehr. Alles geht direkt an die zuständige Stelle, die Antwort kommt hier im Chat.
          </p>
          <div className="mx-eg-h">Häufig</div>
          <div className="mx-qt">
            <button data-a="w-form" data-v="ln" disabled={nurLesen} style={{"--c": "var(--st-info)", "--c-s": "var(--mx-info-fl)"}}>
              <span className="mx-tic">
                <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6Zm2 16H8v-2h8v2Zm0-4H8v-2h8v2Zm-3-5V3.5L18.5 9H13Z" />
                </svg>
              </span>
              <span>
                <b>Leistungsnachweis</b>
                <small>an LN-Management</small>
              </span>
            </button>
            <button data-a="w-form" data-v="tank" disabled={nurLesen} style={{"--c": "var(--st-warn)", "--c-s": "var(--st-warn-fl)"}}>
              <span className="mx-tic">
                <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="m19.8 7.2-3.7-3.7L15 4.6l2.1 2.1A2.5 2.5 0 0 0 18 11.5c.4 0 .7-.1 1-.2v7.2a1 1 0 0 1-2 0V14a2 2 0 0 0-2-2h-1V5a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v16h10v-7.5h1.5v5a2.5 2.5 0 0 0 5 0V9c0-.7-.3-1.3-.7-1.8ZM12 10H6V5h6v5Zm6 0a1 1 0 1 1 0-2 1 1 0 0 1 0 2Z" />
                </svg>
              </span>
              <span>
                <b>Tankbeleg</b>
                <small>an Kraftstoff</small>
              </span>
            </button>
            <button data-a="w-form" data-v="krank" disabled={nurLesen} style={{"--c": "var(--st-gefahr)", "--c-s": "var(--st-gefahr-fl)"}}>
              <span className="mx-tic">
                <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M19 3H5a2 2 0 0 0-2 2v14c0 1.1.9 2 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2Zm-1 11h-4v4h-4v-4H6v-4h4V6h4v4h4v4Z" />
                </svg>
              </span>
              <span>
                <b>Krankmeldung</b>
                <small>an Einsatzleitung</small>
              </span>
            </button>
            <button data-a="w-form" data-v="urlaub" disabled={nurLesen} style={{"--c": "var(--st-ok)", "--c-s": "var(--st-ok-fl)"}}>
              <span className="mx-tic">
                <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M6.8 4.8 5 3.1 3.6 4.5l1.8 1.8 1.4-1.5ZM4 10.5H1v2h3v-2Zm9-10h-2v3h2v-3Zm7.5 3.9-1.4-1.4-1.8 1.8 1.4 1.4 1.8-1.8Zm-3.3 13.7 1.8 1.8 1.4-1.4-1.8-1.8-1.4 1.4ZM20 10.5v2h3v-2h-3Zm-8-5a6 6 0 1 0 0 12 6 6 0 0 0 0-12Zm-1 17h2v-3h-2v3Zm-7.5-3.9 1.4 1.4 1.8-1.8-1.4-1.4-1.8 1.8Z" />
                </svg>
              </span>
              <span>
                <b>{"Urlaub & Abwesenheit"}</b>
                <small>an Verwaltung</small>
              </span>
            </button>
          </div>
          <div className="mx-eg-h">{"Schicht & Baustelle"}</div>
          <div className="mx-card mx-rows">
            <button className="mx-row" data-a="w-form" data-v="tausch" disabled={nurLesen} style={{"--c": "var(--st-info)", "--c-s": "var(--mx-info-fl)"}}>
              <span className="mx-ri">
                <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M7 11 3 15l4 4v-3h7v-2H7v-3Zm14-2-4-4v3h-7v2h7v3l4-4Z" />
                </svg>
              </span>
              <span className="mx-tx">
                <b>Schicht-Tausch</b>
                <small className="mx-xs">Kollege sagt zu · an Einsatzleitung</small>
              </span>
              <svg className="mx-chev" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <button className="mx-row" data-a="w-form" data-v="problem" disabled={nurLesen} style={{"--c": "var(--st-gefahr)", "--c-s": "var(--st-gefahr-fl)"}}>
              <span className="mx-ri">
                <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M1 21h22L12 2 1 21Zm12-3h-2v-2h2v2Zm0-4h-2v-4h2v4Z" />
                </svg>
              </span>
              <span className="mx-tx">
                <b>Problem melden</b>
                <small className="mx-xs">Kurz beschreiben · an die zuständige Stelle</small>
              </span>
              <svg className="mx-chev" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <button className="mx-row" data-a="w-form" data-v="material" disabled={nurLesen} style={{"--c": "var(--st-warn)", "--c-s": "var(--st-warn-fl)"}}>
              <span className="mx-ri">
                <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="m20.5 5.2-1.4-1.7c-.3-.3-.7-.5-1.1-.5H6c-.5 0-.9.2-1.2.5L3.5 5.2c-.3.4-.5.8-.5 1.3V19c0 1.1.9 2 2 2h14a2 2 0 0 0 2-2V6.5c0-.5-.2-.9-.5-1.3ZM12 17.5 6.5 12H10v-2h4v2h3.5L12 17.5ZM5.1 5l.8-1h12l.9 1H5.1Z" />
                </svg>
              </span>
              <span className="mx-tx">
                <b>Material (Info)</b>
                <small className="mx-xs">Nur zur Info · an Materialwirtschaft</small>
              </span>
              <svg className="mx-chev" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
          <div className="mx-eg-h">Weitere Anträge</div>
          <div className="mx-card mx-rows">
            <button className="mx-row" data-a="w-form" data-v="vorschuss" disabled={nurLesen} style={{"--c": "var(--lila)", "--c-s": "var(--lila-fl)"}}>
              <span className="mx-ri">
                <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M15 18.5A6.5 6.5 0 0 1 9.2 15H15l1-2H8.6a6.6 6.6 0 0 1 0-2H15l1-2H9.2A6.5 6.5 0 0 1 19.2 7.1L21 5.3A9 9 0 0 0 6.5 9H3l-1 2h4.1a8.7 8.7 0 0 0 0 2H3l-1 2h4.5A9 9 0 0 0 21 18.7l-1.8-1.8a6.4 6.4 0 0 1-4.2 1.6Z" />
                </svg>
              </span>
              <span className="mx-tx">
                <b>Vorschuss</b>
                <small className="mx-xs">Abzug am 15. · an Lohnbuchhaltung</small>
              </span>
              <svg className="mx-chev" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <button className="mx-row" data-a="w-form" data-v="gespraech" disabled={nurLesen} style={{"--c": "var(--lila)", "--c-s": "var(--lila-fl)"}}>
              <span className="mx-ri">
                <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M21 6h-2v9H6v2c0 .6.4 1 1 1h11l4 4V7c0-.6-.4-1-1-1Zm-4 6V3c0-.6-.4-1-1-1H3c-.6 0-1 .4-1 1v14l4-4h10c.6 0 1-.4 1-1Z" />
                </svg>
              </span>
              <span className="mx-tx">
                <b>Mitarbeitergespräch</b>
                <small className="mx-xs">Thema angeben · an Geschäftsführung</small>
              </span>
              <svg className="mx-chev" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <button className="mx-row" data-a="w-form" data-v="sonst" disabled={nurLesen} style={{"--c": "var(--tx-body)", "--c-s": "var(--grund)"}}>
              <span className="mx-ri">
                <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M19 3H5a2 2 0 0 0-2 2v14c0 1.1.9 2 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2Zm-9 14-5-5 1.4-1.4 3.6 3.6 7.6-7.6L19 8l-9 9Z" />
                </svg>
              </span>
              <span className="mx-tx">
                <b>Sonstiger Antrag</b>
                <small className="mx-xs">Alles andere · an Geschäftsführung</small>
              </span>
              <svg className="mx-chev" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
          <p className="mx-hint2">
            Die Antwort kommt im Chat der zuständigen Stelle und unter „Für dich › Gesendet“.
          </p>
        </div>
      </div>
    </div>
  );
}

export function C2Urlaub() {
  return (
    <div>
      <div id="wsheet" className="mx-scrim on">
        <div className="mx-sheet on mx-sh-b" role="dialog" aria-modal="true">
          <div />
          <div className="mx-sh-h" style={{"--c": "var(--st-ok)", "--c-s": "var(--st-ok-fl)"}}>
            <button className="mx-x" data-a="w-sheet" data-v="menu" aria-label="Zurück">
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 4l1.4 1.4L7.8 11H20v2H7.8l5.6 5.6L12 20l-8-8 8-8Z" />
              </svg>
            </button>
            <span className="mx-tic">
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M6.8 4.8 5 3.1 3.6 4.5l1.8 1.8 1.4-1.5ZM4 10.5H1v2h3v-2Zm9-10h-2v3h2v-3Zm7.5 3.9-1.4-1.4-1.8 1.8 1.4 1.4 1.8-1.8Zm-3.3 13.7 1.8 1.8 1.4-1.4-1.8-1.8-1.4 1.4ZM20 10.5v2h3v-2h-3Zm-8-5a6 6 0 1 0 0 12 6 6 0 0 0 0-12Zm-1 17h2v-3h-2v3Zm-7.5-3.9 1.4 1.4 1.8-1.8-1.4-1.4-1.8 1.8Z" />
              </svg>
            </span>
            <span>
              <b className="mx-xs">Urlaub / Abwesenheit</b>
              <small>an Verwaltung</small>
            </span>
            <button className="mx-x" data-a="w-sheetx" aria-label="Schließen">
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M19 6.4 17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19l5.6-5.6 5.6 5.6 1.4-1.4-5.6-5.6L19 6.4Z" />
              </svg>
            </button>
          </div>
          {" "}
          <div className="mx-info">
            <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M11 7h2v2h-2V7Zm0 4h2v6h-2v-6Zm1-9a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16Z" />
            </svg>
            <span>
              Kommt bei der Verwaltung unter „Anträge“ an. Entscheiden: Geschäftsführung oder Administrator.
            </span>
          </div>
          {" "}
          <form className="mx-sh-b" id="wform" novalidate>
            <div className="mx-fld">
              <span>Art</span>
              <div className="mx-seg" id="wf-art" data-val="Urlaub" role="radiogroup" aria-label="Art">
                <button type="button" role="radio" aria-checked="true" data-a="w-seg" data-v="art|0">Urlaub</button>
                <button type="button" role="radio" aria-checked="false" data-a="w-seg" data-v="art|1">Unbezahlt frei</button>
                <button type="button" role="radio" aria-checked="false" data-a="w-seg" data-v="art|2">Fortbildung</button>
                <button type="button" role="radio" aria-checked="false" data-a="w-seg" data-v="art|3">Sonstiges</button>
              </div>
            </div>
            <div className="mx-fld">
              <label className="mx-fld">
                <span>
                  Von
                  <i>*</i>
                </span>
                <input id="wf-von" type="date" defaultValue="" />
                <small data-for="wf-von" />
              </label>
              <span>
                <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M14 9V5l7 7-7 7v-4.1c-5 0-8.5 1.6-11 5.1 1-5 4-10 11-11Z" />
                </svg>
              </span>
              <label className="mx-fld">
                <span>Bis</span>
                <input id="wf-bis" type="date" defaultValue="" />
                <small data-for="wf-bis" />
              </label>
            </div>
            <p className="mx-hint2" id="wf-sum" hidden />
            <p className="mx-hint2" id="wf-uk">Urlaubskonto: 11 Tage</p>
            <div className="mx-fld">
              <span>Anmerkung (optional)</span>
              <textarea id="wf-bem" rows="2" placeholder="Optional" />
            </div>
            <label className="mx-file" id="wf-file-l" style={{"--c": "var(--st-ok)", "--c-s": "var(--st-ok-fl)"}}>
              <input id="wf-file" type="file" accept="image/*,application/pdf" hidden />
              <span className="mx-tic">
                <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M16.5 6v11.5a4 4 0 0 1-8 0V5a2.5 2.5 0 0 1 5 0v10.5a1 1 0 0 1-2 0V6H10v9.5a2.5 2.5 0 0 0 5 0V5a4 4 0 0 0-8 0v12.5a5.5 5.5 0 0 0 11 0V6h-1.5Z" />
                </svg>
              </span>
              <span className="mx-tx">
                <b className="mx-xs">Dokument anhängen</b>
                <small className="mx-xs">Dokument · optional · Foto oder PDF</small>
              </span>
              <span>
                <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M19 11h-6V5h-2v6H5v2h6v6h2v-6h6v-2Z" />
                </svg>
              </span>
            </label>
            <p className="mx-info" id="wf-tip">
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M11 7h2v2h-2V7Zm0 4h2v6h-2v-6Zm1-9a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16Z" />
              </svg>
              <span>
                Genehmigter Urlaub wird vom Urlaubskonto abgebucht (nur Arbeitstage). Bist du im Zeitraum eingeplant, gibt die Einsatzleitung die Schichten zuerst frei.
              </span>
            </p>
            <div className="mx-sh-f">
              <p className="mx-sd-warn sm" id="wferr" hidden />
              <button className="mx-btn gold" type="submit" style={{"--c": "var(--st-ok)", "--c-s": "var(--st-ok-fl)"}}>
                <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M2 21 23 12 2 3v7l15 2-15 2v7Z" />
                </svg>
                Urlaub beantragen
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export function C2Krank({ onAktion, onSenden, fehler = "", busy = false }) {
  return (
    <div>
      <div id="wsheet" className="mx-scrim on" onClick={(e) => { const x = lies(e); if (x && onAktion) onAktion(x); }}>
        <div className="mx-sheet on mx-sh-b" role="dialog" aria-modal="true">
          <div />
          <div className="mx-sh-h" style={{"--c": "var(--st-gefahr)", "--c-s": "var(--st-gefahr-fl)"}}>
            <button className="mx-x" data-a="w-sheet" data-v="menu" aria-label="Zurück">
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 4l1.4 1.4L7.8 11H20v2H7.8l5.6 5.6L12 20l-8-8 8-8Z" />
              </svg>
            </button>
            <span className="mx-tic">
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M19 3H5a2 2 0 0 0-2 2v14c0 1.1.9 2 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2Zm-1 11h-4v4h-4v-4H6v-4h4V6h4v4h4v4Z" />
              </svg>
            </span>
            <span>
              <b className="mx-xs">Krankmeldung (AU)</b>
              <small>an Einsatzleitung</small>
            </span>
            <button className="mx-x" data-a="w-sheetx" aria-label="Schließen">
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M19 6.4 17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19l5.6-5.6 5.6 5.6 1.4-1.4-5.6-5.6L19 6.4Z" />
              </svg>
            </button>
          </div>
          {" "}
          <div className="mx-info">
            <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M11 7h2v2h-2V7Zm0 4h2v6h-2v-6Zm1-9a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16Z" />
            </svg>
            <span>Geht sofort als dringend an die Einsatzleitung. Sie plant deine Schichten um.</span>
          </div>
          {" "}
          <form className="mx-sh-b" id="wform" noValidate onSubmit={(e) => { e.preventDefault(); if (onSenden) onSenden(e.currentTarget); }}>
            <div className="mx-fld">
              <label className="mx-fld">
                <span>
                  Krank von
                  <i>*</i>
                </span>
                <input id="wf-von" type="date" defaultValue="2026-11-09" />
                <small data-for="wf-von">Montag</small>
              </label>
              <span>
                <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M14 9V5l7 7-7 7v-4.1c-5 0-8.5 1.6-11 5.1 1-5 4-10 11-11Z" />
                </svg>
              </span>
              <label className="mx-fld">
                <span>Bis (voraussichtlich)</span>
                <input id="wf-bis" type="date" defaultValue="" />
                <small data-for="wf-bis" />
              </label>
            </div>
            <p className="mx-hint2" id="wf-sum">1 Tag · Arbeitstag</p>
            <label className="mx-file" id="wf-file-l" style={{"--c": "var(--st-gefahr)", "--c-s": "var(--st-gefahr-fl)"}}>
              <input id="wf-file" type="file" accept="image/*,application/pdf" hidden />
              <span className="mx-tic">
                <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M16.5 6v11.5a4 4 0 0 1-8 0V5a2.5 2.5 0 0 1 5 0v10.5a1 1 0 0 1-2 0V6H10v9.5a2.5 2.5 0 0 0 5 0V5a4 4 0 0 0-8 0v12.5a5.5 5.5 0 0 0 11 0V6h-1.5Z" />
                </svg>
              </span>
              <span className="mx-tx">
                <b className="mx-xs">AU fotografieren</b>
                <small className="mx-xs">AU-Bescheinigung · optional · Foto oder PDF</small>
              </span>
              <span>
                <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M19 11h-6V5h-2v6H5v2h6v6h2v-6h6v-2Z" />
                </svg>
              </span>
            </label>
            <div className="mx-fld">
              <span>Anmerkung (optional)</span>
              <textarea id="wf-bem" rows="2" placeholder="Optional" />
            </div>
            <p className="mx-info" id="wf-tip">
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M11 7h2v2h-2V7Zm0 4h2v6h-2v-6Zm1-9a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16Z" />
              </svg>
              <span>
                Nach Bestätigung im Plan als abwesend. Die AU kannst du auch später nachreichen.
              </span>
            </p>
            <div className="mx-sh-f">
              <p className="mx-sd-warn sm" id="wferr" hidden={!fehler}>{fehler}</p>
              <button className="mx-btn gold" type="submit" disabled={busy} style={{"--c": "var(--st-gefahr)", "--c-s": "var(--st-gefahr-fl)"}}>
                <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M2 21 23 12 2 3v7l15 2-15 2v7Z" />
                </svg>
                Krankmeldung senden
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export function C2Problem() {
  return (
    <div>
      <div id="wsheet" className="mx-scrim on">
        <div className="mx-sheet on mx-sh-b" role="dialog" aria-modal="true">
          <div />
          <div className="mx-sh-h" style={{"--c": "var(--st-gefahr)", "--c-s": "var(--st-gefahr-fl)"}}>
            <button className="mx-x" data-a="w-sheet" data-v="menu" aria-label="Zurück">
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 4l1.4 1.4L7.8 11H20v2H7.8l5.6 5.6L12 20l-8-8 8-8Z" />
              </svg>
            </button>
            <span className="mx-tic">
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M1 21h22L12 2 1 21Zm12-3h-2v-2h2v2Zm0-4h-2v-4h2v4Z" />
              </svg>
            </span>
            <span>
              <b className="mx-xs">Problem melden</b>
              <small>an die zuständige Stelle</small>
            </span>
            <button className="mx-x" data-a="w-sheetx" aria-label="Schließen">
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M19 6.4 17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19l5.6-5.6 5.6 5.6 1.4-1.4-5.6-5.6L19 6.4Z" />
              </svg>
            </button>
          </div>
          {" "}
          <div className="mx-info">
            <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M11 7h2v2h-2V7Zm0 4h2v6h-2v-6Zm1-9a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16Z" />
            </svg>
            <span>
              Geht je nach Thema an die zuständige Stelle: Baustelle → Einsatzleitung, Unterkunft → Unterkunft (Verwaltung und Einsatzleitung informiert), Fahrzeug → Fuhrpark, Material → Materialwirtschaft, Abweichung → Qualitätsstelle.
            </span>
          </div>
          {" "}
          <form className="mx-sh-b" id="wform" novalidate>
            <div className="mx-fld">
              <span>Worum geht es?</span>
              <span>
                <select id="wf-kat">
                  <option>Baustelle</option>
                  <option>Unterkunft</option>
                  <option>Fahrzeug</option>
                  <option>Material</option>
                  <option>Abweichung</option>
                </select>
                <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M7 10l5 5 5-5H7Z" />
                </svg>
              </span>
            </div>
            <div className="mx-fld">
              <span>Baustelle</span>
              <span>
                <select id="wf-bs">
                  <option>BS-014 Nordring</option>
                  <option>BS-021 Hafenblock</option>
                </select>
                <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M7 10l5 5 5-5H7Z" />
                </svg>
              </span>
            </div>
            <div className="mx-fld">
              <span>
                Was ist los?
                <i>*</i>
              </span>
              <textarea id="wf-bem" rows="2" placeholder="Kurz beschreiben, was los ist" />
            </div>
            <div className="mx-sh-f">
              <p className="mx-sd-warn sm" id="wferr" hidden />
              <button className="mx-btn gold" type="submit" style={{"--c": "var(--st-gefahr)", "--c-s": "var(--st-gefahr-fl)"}}>
                <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M2 21 23 12 2 3v7l15 2-15 2v7Z" />
                </svg>
                Jetzt melden
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export function C2Tank() {
  return (
    <div>
      <div id="wsheet" className="mx-scrim on">
        <div className="mx-sheet on mx-sh-b" role="dialog" aria-modal="true">
          <div />
          <div className="mx-sh-h" style={{"--c": "var(--st-warn)", "--c-s": "var(--st-warn-fl)"}}>
            <button className="mx-x" data-a="w-sheet" data-v="menu" aria-label="Zurück">
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 4l1.4 1.4L7.8 11H20v2H7.8l5.6 5.6L12 20l-8-8 8-8Z" />
              </svg>
            </button>
            <span className="mx-tic">
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="m19.8 7.2-3.7-3.7L15 4.6l2.1 2.1A2.5 2.5 0 0 0 18 11.5c.4 0 .7-.1 1-.2v7.2a1 1 0 0 1-2 0V14a2 2 0 0 0-2-2h-1V5a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v16h10v-7.5h1.5v5a2.5 2.5 0 0 0 5 0V9c0-.7-.3-1.3-.7-1.8ZM12 10H6V5h6v5Zm6 0a1 1 0 1 1 0-2 1 1 0 0 1 0 2Z" />
              </svg>
            </span>
            <span>
              <b className="mx-xs">Tankbeleg senden</b>
              <small>an Kraftstoff</small>
            </span>
            <button className="mx-x" data-a="w-sheetx" aria-label="Schließen">
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M19 6.4 17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19l5.6-5.6 5.6 5.6 1.4-1.4-5.6-5.6L19 6.4Z" />
              </svg>
            </button>
          </div>
          {" "}
          <div className="mx-info">
            <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M11 7h2v2h-2V7Zm0 4h2v6h-2v-6Zm1-9a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16Z" />
            </svg>
            <span>Kommt bei Kraftstoff im Leitstand unter „Belege“ an und wird dort geprüft.</span>
          </div>
          {" "}
          <form className="mx-sh-b" id="wform" novalidate>
            <div className="mx-fld">
              <span>
                Zu welcher Tank-Anfrage?
                <i>*</i>
              </span>
              <div className="mx-card mx-rows" id="wf-anf" data-val="KA-118" data-init="1" role="radiogroup" aria-label="Zu welcher Tank-Anfrage?">
                <button type="button" role="radio" aria-checked="true" data-a="w-pick" data-v="anf|KA-118">
                  <span className="mx-row" />
                  <span className="mx-tx">
                    <b>KA-118 · Schicht BS-021 Hafenblock · Mo., 02.11.</b>
                    <small>68,40 € gesendet am Mo., 02.11. · FZ-07 · VW Crafter</small>
                    <span>
                      <i className="mx-mst">seit einer Woche offen</i>
                    </span>
                  </span>
                </button>
                <button type="button" role="radio" aria-checked="false" data-a="w-pick" data-v="anf|KA-121">
                  <span className="mx-row" />
                  <span className="mx-tx">
                    <b>KA-121 · Besonderheit · Werkstatt</b>
                    <small>42,00 € gesendet am Fr., 06.11. · FZ-07 · VW Crafter</small>
                    <span>
                      <i className="mx-mst">Beleg fehlt noch</i>
                    </span>
                  </span>
                </button>
                <button type="button" role="radio" aria-checked="false" data-a="w-pick" data-v="anf|KA-109">
                  <span className="mx-row" />
                  <span className="mx-tx">
                    <b>KA-109 · Schicht BS-021 Hafenblock · Di., 27.10.</b>
                    <small>Beleg 51,90 € eingereicht · zweiten Beleg nachreichen</small>
                    <span>
                      <i className="mx-mst">Beleg nachreichen</i>
                    </span>
                  </span>
                </button>
              </div>
              <details className="mx-hint2">
                <summary>Nicht möglich (3)</summary>
                <div>
                  <b>KA-124 · Schicht BS-014 Nordring · Fr., 06.11.</b>
                  <small>wartet noch auf Annahme durch Kraftstoff</small>
                </div>
                <div>
                  <b>KA-102 · Besonderheit · Materialabholung</b>
                  <small>abgeschlossen</small>
                </div>
                <div>
                  <b>KA-097 · Besonderheit · Fahrt für das Büro</b>
                  <small>abgelehnt</small>
                </div>
              </details>
            </div>
            <div className="mx-fld">
              <span>Betrag laut Beleg (wenn lesbar)</span>
              <span>
                <input id="wf-betrag" type="text" inputMode="decimal" placeholder="gesendet: 68,40 €" autoComplete="off" />
                <b>€</b>
              </span>
            </div>
            <label className="mx-file" id="wf-file-l" style={{"--c": "var(--st-warn)", "--c-s": "var(--st-warn-fl)"}}>
              <input id="wf-file" type="file" accept="image/*,application/pdf" multiple hidden />
              <span className="mx-tic">
                <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M16.5 6v11.5a4 4 0 0 1-8 0V5a2.5 2.5 0 0 1 5 0v10.5a1 1 0 0 1-2 0V6H10v9.5a2.5 2.5 0 0 0 5 0V5a4 4 0 0 0-8 0v12.5a5.5 5.5 0 0 0 11 0V6h-1.5Z" />
                </svg>
              </span>
              <span className="mx-tx">
                <b className="mx-xs">Beleg fotografieren</b>
                <small className="mx-xs">Beleg · optional · Foto oder PDF</small>
              </span>
              <span>
                <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M19 11h-6V5h-2v6H5v2h6v6h2v-6h6v-2Z" />
                </svg>
              </span>
            </label>
            <p className="mx-hint2 mx-sd-warn sm" id="wf-tkw" hidden>
              ⚠️ 0 Datei(en) ohne lesbaren Betrag — du kannst trotzdem senden, Kraftstoff liest den Betrag vom Beleg.
            </p>
            <div className="mx-fld">
              <span>km-Stand (optional)</span>
              <span>
                <input id="wf-km" type="text" inputMode="numeric" placeholder="z. B. 48210" autoComplete="off" />
              </span>
            </div>
            <div className="mx-fld">
              <span>Für welche Baustellen? (optional)</span>
              <div className="mx-chk sm" id="wf-bsx" data-val="">
                <button type="button" aria-pressed="false" data-a="w-ck" data-v="bsx|0">
                  <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4L9 16.2Z" />
                  </svg>
                  BS-014 Nordring
                </button>
                <button type="button" aria-pressed="false" data-a="w-ck" data-v="bsx|1">
                  <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4L9 16.2Z" />
                  </svg>
                  BS-021 Hafenblock
                </button>
              </div>
            </div>
            <div className="mx-fld">
              <span>Fahrtstrecke (optional)</span>
              <span>
                <input id="wf-strecke" type="text" inputMode="text" placeholder="z. B. Lager – BS-014 – zurück" autoComplete="off" />
              </span>
            </div>
            <p className="mx-info" id="wf-tip">
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M11 7h2v2h-2V7Zm0 4h2v6h-2v-6Zm1-9a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16Z" />
              </svg>
              <span>
                Liegt der Beleg unter dem gesendeten Betrag, wird die Differenz mit deinem Konto verrechnet.
              </span>
            </p>
            <div className="mx-sh-f">
              <p className="mx-sd-warn sm" id="wferr" hidden />
              <button className="mx-btn gold" type="submit" style={{"--c": "var(--st-warn)", "--c-s": "var(--st-warn-fl)"}}>
                <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M2 21 23 12 2 3v7l15 2-15 2v7Z" />
                </svg>
                Beleg senden
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export function C2Sonst({ onAktion, onSenden, fehler = "", busy = false }) {
  return (
    <div>
      <div id="wsheet" className="mx-scrim on" onClick={(e) => { const x = lies(e); if (x && onAktion) onAktion(x); }}>
        <div className="mx-sheet on mx-sh-b" role="dialog" aria-modal="true">
          <div />
          <div className="mx-sh-h" style={{"--c": "var(--tx-body)", "--c-s": "var(--grund)"}}>
            <button className="mx-x" data-a="w-sheet" data-v="menu" aria-label="Zurück">
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 4l1.4 1.4L7.8 11H20v2H7.8l5.6 5.6L12 20l-8-8 8-8Z" />
              </svg>
            </button>
            <span className="mx-tic">
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M19 3H5a2 2 0 0 0-2 2v14c0 1.1.9 2 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2Zm-9 14-5-5 1.4-1.4 3.6 3.6 7.6-7.6L19 8l-9 9Z" />
              </svg>
            </span>
            <span>
              <b className="mx-xs">Sonstiger Antrag</b>
              <small>an Geschäftsführung</small>
            </span>
            <button className="mx-x" data-a="w-sheetx" aria-label="Schließen">
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M19 6.4 17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19l5.6-5.6 5.6 5.6 1.4-1.4-5.6-5.6L19 6.4Z" />
              </svg>
            </button>
          </div>
          {" "}
          <div className="mx-info">
            <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M11 7h2v2h-2V7Zm0 4h2v6h-2v-6Zm1-9a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16Z" />
            </svg>
            <span>
              Kommt bei der Geschäftsführung unter „Anträge“ an. Entscheiden: Geschäftsführung oder Administrator.
            </span>
          </div>
          {" "}
          <form className="mx-sh-b" id="wform" noValidate onSubmit={(e) => { e.preventDefault(); if (onSenden) onSenden(e.currentTarget); }}>
            <div className="mx-fld">
              <span>
                Dein Anliegen
                <i>*</i>
              </span>
              <textarea id="wf-anl" rows="2" placeholder="Worum geht es?" />
            </div>
            <label className="mx-file" id="wf-file-l" style={{"--c": "var(--tx-body)", "--c-s": "var(--grund)"}}>
              <input id="wf-file" type="file" accept="image/*,application/pdf" hidden />
              <span className="mx-tic">
                <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M16.5 6v11.5a4 4 0 0 1-8 0V5a2.5 2.5 0 0 1 5 0v10.5a1 1 0 0 1-2 0V6H10v9.5a2.5 2.5 0 0 0 5 0V5a4 4 0 0 0-8 0v12.5a5.5 5.5 0 0 0 11 0V6h-1.5Z" />
                </svg>
              </span>
              <span className="mx-tx">
                <b className="mx-xs">Datei anhängen</b>
                <small className="mx-xs">Foto oder PDF · optional · Foto oder PDF</small>
              </span>
              <span>
                <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M19 11h-6V5h-2v6H5v2h6v6h2v-6h6v-2Z" />
                </svg>
              </span>
            </label>
            <div className="mx-sh-f">
              <p className="mx-sd-warn sm" id="wferr" hidden={!fehler}>{fehler}</p>
              <button className="mx-btn gold" type="submit" disabled={busy} style={{"--c": "var(--tx-body)", "--c-s": "var(--grund)"}}>
                <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M2 21 23 12 2 3v7l15 2-15 2v7Z" />
                </svg>
                Antrag senden
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export function C2Gespraech({ onAktion, onSenden, fehler = "", busy = false }) {
  return (
    <div>
      <div id="wsheet" className="mx-scrim on" onClick={(e) => { const x = lies(e); if (x && onAktion) onAktion(x); }}>
        <div className="mx-sheet on mx-sh-b" role="dialog" aria-modal="true">
          <div />
          <div className="mx-sh-h" style={{"--c": "var(--lila)", "--c-s": "var(--lila-fl)"}}>
            <button className="mx-x" data-a="w-sheet" data-v="menu" aria-label="Zurück">
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 4l1.4 1.4L7.8 11H20v2H7.8l5.6 5.6L12 20l-8-8 8-8Z" />
              </svg>
            </button>
            <span className="mx-tic">
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M21 6h-2v9H6v2c0 .6.4 1 1 1h11l4 4V7c0-.6-.4-1-1-1Zm-4 6V3c0-.6-.4-1-1-1H3c-.6 0-1 .4-1 1v14l4-4h10c.6 0 1-.4 1-1Z" />
              </svg>
            </span>
            <span>
              <b className="mx-xs">Mitarbeitergespräch</b>
              <small>an Geschäftsführung</small>
            </span>
            <button className="mx-x" data-a="w-sheetx" aria-label="Schließen">
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M19 6.4 17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19l5.6-5.6 5.6 5.6 1.4-1.4-5.6-5.6L19 6.4Z" />
              </svg>
            </button>
          </div>
          {" "}
          <div className="mx-info">
            <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M11 7h2v2h-2V7Zm0 4h2v6h-2v-6Zm1-9a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16Z" />
            </svg>
            <span>Kommt bei der Geschäftsführung unter „Anträge“ an. Sie meldet sich bei dir.</span>
          </div>
          {" "}
          <form className="mx-sh-b" id="wform" noValidate onSubmit={(e) => { e.preventDefault(); if (onSenden) onSenden(e.currentTarget); }}>
            <div className="mx-fld">
              <span>
                Thema
                <i>*</i>
              </span>
              <textarea id="wf-thema" rows="2" placeholder="z. B. Einsatzplanung, Weiterbildung" />
            </div>
            <div className="mx-sh-f">
              <p className="mx-sd-warn sm" id="wferr" hidden={!fehler}>{fehler}</p>
              <button className="mx-btn gold" type="submit" disabled={busy} style={{"--c": "var(--lila)", "--c-s": "var(--lila-fl)"}}>
                <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M2 21 23 12 2 3v7l15 2-15 2v7Z" />
                </svg>
                Gespräch anfragen
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export function C2Vorschuss({ onAktion, onSenden, fehler = "", busy = false }) {
  return (
    <div>
      <div id="wsheet" className="mx-scrim on" onClick={(e) => { const x = lies(e); if (x && onAktion) onAktion(x); }}>
        <div className="mx-sheet on mx-sh-b" role="dialog" aria-modal="true">
          <div />
          <div className="mx-sh-h" style={{"--c": "var(--lila)", "--c-s": "var(--lila-fl)"}}>
            <button className="mx-x" data-a="w-sheet" data-v="menu" aria-label="Zurück">
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 4l1.4 1.4L7.8 11H20v2H7.8l5.6 5.6L12 20l-8-8 8-8Z" />
              </svg>
            </button>
            <span className="mx-tic">
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M15 18.5A6.5 6.5 0 0 1 9.2 15H15l1-2H8.6a6.6 6.6 0 0 1 0-2H15l1-2H9.2A6.5 6.5 0 0 1 19.2 7.1L21 5.3A9 9 0 0 0 6.5 9H3l-1 2h4.1a8.7 8.7 0 0 0 0 2H3l-1 2h4.5A9 9 0 0 0 21 18.7l-1.8-1.8a6.4 6.4 0 0 1-4.2 1.6Z" />
              </svg>
            </span>
            <span>
              <b className="mx-xs">Vorschuss</b>
              <small>an Lohnbuchhaltung</small>
            </span>
            <button className="mx-x" data-a="w-sheetx" aria-label="Schließen">
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M19 6.4 17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19l5.6-5.6 5.6 5.6 1.4-1.4-5.6-5.6L19 6.4Z" />
              </svg>
            </button>
          </div>
          {" "}
          <div className="mx-info">
            <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M11 7h2v2h-2V7Zm0 4h2v6h-2v-6Zm1-9a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16Z" />
            </svg>
            <span>Kommt bei der Lohnbuchhaltung an. Entscheiden: Lohn und Geschäftsführung.</span>
          </div>
          {" "}
          <form className="mx-sh-b" id="wform" noValidate onSubmit={(e) => { e.preventDefault(); if (onSenden) onSenden(e.currentTarget); }}>
            <div className="mx-fld">
              <span>
                Betrag
                <i>*</i>
              </span>
              <span>
                <input id="wf-betrag" type="text" inputMode="decimal" placeholder="Betrag in €" autoComplete="off" />
                <b>€</b>
              </span>
            </div>
            <div className="mx-fld">
              <span>Grund (optional)</span>
              <textarea id="wf-grund" rows="2" placeholder="Kurz beschreiben" />
            </div>
            <label className="mx-file" id="wf-file-l" style={{"--c": "var(--lila)", "--c-s": "var(--lila-fl)"}}>
              <input id="wf-file" type="file" accept="image/*,application/pdf" hidden />
              <span className="mx-tic">
                <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M16.5 6v11.5a4 4 0 0 1-8 0V5a2.5 2.5 0 0 1 5 0v10.5a1 1 0 0 1-2 0V6H10v9.5a2.5 2.5 0 0 0 5 0V5a4 4 0 0 0-8 0v12.5a5.5 5.5 0 0 0 11 0V6h-1.5Z" />
                </svg>
              </span>
              <span className="mx-tx">
                <b className="mx-xs">Dokument anhängen</b>
                <small className="mx-xs">Dokument · optional · Foto oder PDF</small>
              </span>
              <span>
                <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M19 11h-6V5h-2v6H5v2h6v6h2v-6h6v-2Z" />
                </svg>
              </span>
            </label>
            <p className="mx-info" id="wf-tip">
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M11 7h2v2h-2V7Zm0 4h2v6h-2v-6Zm1-9a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16Z" />
              </svg>
              <span>
                Genehmigt wird der Vorschuss am 15. vom Lohn abgezogen. Pro Tag ist ein offener Vorschuss-Antrag möglich.
              </span>
            </p>
            <div className="mx-sh-f">
              <p className="mx-sd-warn sm" id="wferr" hidden={!fehler}>{fehler}</p>
              <button className="mx-btn gold" type="submit" disabled={busy} style={{"--c": "var(--lila)", "--c-s": "var(--lila-fl)"}}>
                <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M2 21 23 12 2 3v7l15 2-15 2v7Z" />
                </svg>
                Vorschuss beantragen
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
