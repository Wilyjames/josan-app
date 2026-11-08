// AUTO — conversion brute de maquettes/team.html#ma (origin/coord/uebergabe 78c2eecb84) par scripts/maquette/convertir.mjs scripts/maquette/ecrans/c2-einreichen.json.
import "./ma-c2-einreichen.css";
import { lies } from "./ma-c2-verdrahtung.js";

export function C2Menu({ onAktion, nurLesen = false }) {
  return (
    <div id="wsheet" className="c2-ph-sheet" onClick={(e) => { const x = lies(e); if (x && onAktion) onAktion(x); }}>
      <div className="c2-sh" role="dialog" aria-modal="true">
        <div className="c2-sh-grab" />
        <div className="c2-sh-h">
          <b>
            {"Anträge & Belege"}
          </b>
          <button className="c2-ib" data-a="w-sheetx" aria-label="Schließen">
            <svg className="c2-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M19 6.4 17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19l5.6-5.6 5.6 5.6 1.4-1.4-5.6-5.6L19 6.4Z" />
            </svg>
          </button>
        </div>
        <p className="c2-sh-lead">
          Urlaub, Krankmeldung, Tankbeleg, Leistungsnachweis und mehr. Alles geht direkt an die zuständige Stelle, die Antwort kommt hier im Chat.
        </p>
        <div className="c2-sh-lbl">
          Häufig
        </div>
        <div className="c2-sh-quick">
          <button className="c2-qt" data-a="w-form" data-v="ln" disabled={nurLesen} style={{ "--c": "#1f7aec" }}>
            <span className="c2-qi">
              <svg className="c2-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6Zm2 16H8v-2h8v2Zm0-4H8v-2h8v2Zm-3-5V3.5L18.5 9H13Z" />
              </svg>
            </span>
            <span>
              <b>
                Leistungsnachweis
              </b>
              <small>
                an LN-Management
              </small>
            </span>
          </button>
          <button className="c2-qt" data-a="w-form" data-v="tank" disabled={nurLesen} style={{ "--c": "#e68a00" }}>
            <span className="c2-qi">
              <svg className="c2-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="m19.8 7.2-3.7-3.7L15 4.6l2.1 2.1A2.5 2.5 0 0 0 18 11.5c.4 0 .7-.1 1-.2v7.2a1 1 0 0 1-2 0V14a2 2 0 0 0-2-2h-1V5a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v16h10v-7.5h1.5v5a2.5 2.5 0 0 0 5 0V9c0-.7-.3-1.3-.7-1.8ZM12 10H6V5h6v5Zm6 0a1 1 0 1 1 0-2 1 1 0 0 1 0 2Z" />
              </svg>
            </span>
            <span>
              <b>
                Tankbeleg
              </b>
              <small>
                an Kraftstoff
              </small>
            </span>
          </button>
          <button className="c2-qt" data-a="w-form" data-v="krank" disabled={nurLesen} style={{ "--c": "#ea0038" }}>
            <span className="c2-qi">
              <svg className="c2-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M19 3H5a2 2 0 0 0-2 2v14c0 1.1.9 2 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2Zm-1 11h-4v4h-4v-4H6v-4h4V6h4v4h4v4Z" />
              </svg>
            </span>
            <span>
              <b>
                Krankmeldung
              </b>
              <small>
                an Einsatzleitung
              </small>
            </span>
          </button>
          <button className="c2-qt" data-a="w-form" data-v="urlaub" disabled={nurLesen} style={{ "--c": "#00a884" }}>
            <span className="c2-qi">
              <svg className="c2-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M6.8 4.8 5 3.1 3.6 4.5l1.8 1.8 1.4-1.5ZM4 10.5H1v2h3v-2Zm9-10h-2v3h2v-3Zm7.5 3.9-1.4-1.4-1.8 1.8 1.4 1.4 1.8-1.8Zm-3.3 13.7 1.8 1.8 1.4-1.4-1.8-1.8-1.4 1.4ZM20 10.5v2h3v-2h-3Zm-8-5a6 6 0 1 0 0 12 6 6 0 0 0 0-12Zm-1 17h2v-3h-2v3Zm-7.5-3.9 1.4 1.4 1.8-1.8-1.4-1.4-1.8 1.8Z" />
              </svg>
            </span>
            <span>
              <b>
                {"Urlaub & Abwesenheit"}
              </b>
              <small>
                an Verwaltung
              </small>
            </span>
          </button>
        </div>
        <div className="c2-sh-lbl">
          {"Schicht & Baustelle"}
        </div>
        <div className="c2-sh-grp">
          <button className="c2-ar" data-a="w-form" data-v="tausch" disabled={nurLesen} style={{ "--c": "#3d7a9c" }}>
            <span className="c2-ai">
              <svg className="c2-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M7 11 3 15l4 4v-3h7v-2H7v-3Zm14-2-4-4v3h-7v2h7v3l4-4Z" />
              </svg>
            </span>
            <span className="c2-at">
              <b>
                Schicht-Tausch
              </b>
              <small className="c2-xs">
                Kollege sagt zu · an Einsatzleitung
              </small>
            </span>
            <svg className="c2-chv" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button className="c2-ar" data-a="w-form" data-v="problem" disabled={nurLesen} style={{ "--c": "#ea0038" }}>
            <span className="c2-ai">
              <svg className="c2-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M1 21h22L12 2 1 21Zm12-3h-2v-2h2v2Zm0-4h-2v-4h2v4Z" />
              </svg>
            </span>
            <span className="c2-at">
              <b>
                Problem melden
              </b>
              <small className="c2-xs c2-ovf">
                Kurz beschreiben · an die zuständige Stelle
              </small>
            </span>
            <svg className="c2-chv" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button className="c2-ar" data-a="w-form" data-v="material" disabled={nurLesen} style={{ "--c": "#b5651d" }}>
            <span className="c2-ai">
              <svg className="c2-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="m20.5 5.2-1.4-1.7c-.3-.3-.7-.5-1.1-.5H6c-.5 0-.9.2-1.2.5L3.5 5.2c-.3.4-.5.8-.5 1.3V19c0 1.1.9 2 2 2h14a2 2 0 0 0 2-2V6.5c0-.5-.2-.9-.5-1.3ZM12 17.5 6.5 12H10v-2h4v2h3.5L12 17.5ZM5.1 5l.8-1h12l.9 1H5.1Z" />
              </svg>
            </span>
            <span className="c2-at">
              <b>
                Material (Info)
              </b>
              <small className="c2-xs">
                Nur zur Info · an Materialwirtschaft
              </small>
            </span>
            <svg className="c2-chv" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
        <div className="c2-sh-lbl">
          Weitere Anträge
        </div>
        <div className="c2-sh-grp">
          <button className="c2-ar" data-a="w-form" data-v="vorschuss" disabled={nurLesen} style={{ "--c": "#7b5cd6" }}>
            <span className="c2-ai">
              <svg className="c2-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M15 18.5A6.5 6.5 0 0 1 9.2 15H15l1-2H8.6a6.6 6.6 0 0 1 0-2H15l1-2H9.2A6.5 6.5 0 0 1 19.2 7.1L21 5.3A9 9 0 0 0 6.5 9H3l-1 2h4.1a8.7 8.7 0 0 0 0 2H3l-1 2h4.5A9 9 0 0 0 21 18.7l-1.8-1.8a6.4 6.4 0 0 1-4.2 1.6Z" />
              </svg>
            </span>
            <span className="c2-at">
              <b>
                Vorschuss
              </b>
              <small className="c2-xs">
                Abzug am 15. · an Lohnbuchhaltung
              </small>
            </span>
            <svg className="c2-chv" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button className="c2-ar" data-a="w-form" data-v="gespraech" disabled={nurLesen} style={{ "--c": "#c87fd5" }}>
            <span className="c2-ai">
              <svg className="c2-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M21 6h-2v9H6v2c0 .6.4 1 1 1h11l4 4V7c0-.6-.4-1-1-1Zm-4 6V3c0-.6-.4-1-1-1H3c-.6 0-1 .4-1 1v14l4-4h10c.6 0 1-.4 1-1Z" />
              </svg>
            </span>
            <span className="c2-at">
              <b>
                Mitarbeitergespräch
              </b>
              <small className="c2-xs">
                Thema angeben · an Geschäftsführung
              </small>
            </span>
            <svg className="c2-chv" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button className="c2-ar" data-a="w-form" data-v="sonst" disabled={nurLesen} style={{ "--c": "#5f7ea0" }}>
            <span className="c2-ai">
              <svg className="c2-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M19 3H5a2 2 0 0 0-2 2v14c0 1.1.9 2 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2Zm-9 14-5-5 1.4-1.4 3.6 3.6 7.6-7.6L19 8l-9 9Z" />
              </svg>
            </span>
            <span className="c2-at">
              <b>
                Sonstiger Antrag
              </b>
              <small className="c2-xs">
                Alles andere · an Geschäftsführung
              </small>
            </span>
            <svg className="c2-chv" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
        <p className="c2-sh-foot">
          Die Antwort kommt im Chat der zuständigen Stelle und unter „Für dich › Gesendet“.
        </p>
      </div>
    </div>
  );
}

export function C2Urlaub() {
  return (
    <div id="wsheet" className="c2-ph-sheet">
      <div className="c2-sh" role="dialog" aria-modal="true">
        <div className="c2-sh-grab" />
        <div className="c2-fh" style={{ "--c": "#00a884" }}>
          <button className="c2-ib" data-a="w-sheet" data-v="menu" aria-label="Zurück">
            <svg className="c2-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 4l1.4 1.4L7.8 11H20v2H7.8l5.6 5.6L12 20l-8-8 8-8Z" />
            </svg>
          </button>
          <span className="c2-fh-ic">
            <svg className="c2-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6.8 4.8 5 3.1 3.6 4.5l1.8 1.8 1.4-1.5ZM4 10.5H1v2h3v-2Zm9-10h-2v3h2v-3Zm7.5 3.9-1.4-1.4-1.8 1.8 1.4 1.4 1.8-1.8Zm-3.3 13.7 1.8 1.8 1.4-1.4-1.8-1.8-1.4 1.4ZM20 10.5v2h3v-2h-3Zm-8-5a6 6 0 1 0 0 12 6 6 0 0 0 0-12Zm-1 17h2v-3h-2v3Zm-7.5-3.9 1.4 1.4 1.8-1.8-1.4-1.4-1.8 1.8Z" />
            </svg>
          </span>
          <span className="c2-fh-t">
            <b className="c2-xs">
              Urlaub / Abwesenheit
            </b>
            <small>
              an Verwaltung
            </small>
          </span>
          <button className="c2-ib" data-a="w-sheetx" aria-label="Schließen">
            <svg className="c2-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M19 6.4 17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19l5.6-5.6 5.6 5.6 1.4-1.4-5.6-5.6L19 6.4Z" />
            </svg>
          </button>
        </div>
        {" "}
        <div className="c2-fh-route">
          <svg className="c2-i" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M11 7h2v2h-2V7Zm0 4h2v6h-2v-6Zm1-9a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16Z" />
          </svg>
          <span>
            Kommt bei der Verwaltung unter „Anträge“ an. Entscheiden: Geschäftsführung oder Administrator.
          </span>
        </div>
        {" "}
        <form className="c2-sh-form c2-f2" id="wform" noValidate>
          <div className="c2-fx c2-bare">
            <span className="c2-fx-l">
              Art
            </span>
            <div className="c2-seg2 c2-n4" id="wf-art" data-val="Urlaub" role="radiogroup" aria-label="Art">
              <button type="button" role="radio" aria-checked="true" data-a="w-seg" data-v="art|0">
                Urlaub
              </button>
              <button type="button" role="radio" aria-checked="false" data-a="w-seg" data-v="art|1">
                Unbezahlt frei
              </button>
              <button type="button" role="radio" aria-checked="false" data-a="w-seg" data-v="art|2">
                Fortbildung
              </button>
              <button type="button" role="radio" aria-checked="false" data-a="w-seg" data-v="art|3">
                Sonstiges
              </button>
            </div>
          </div>
          <div className="c2-fx c2-pair">
            <label className="c2-fx-d">
              <span className="c2-fx-l">
                Von
                <i>
                  *
                </i>
              </span>
              <input id="wf-von" type="date" defaultValue="" />
              <small className="c2-fx-wd c2-empty" data-for="wf-von" />
            </label>
            <span className="c2-fx-sep">
              <svg className="c2-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M14 9V5l7 7-7 7v-4.1c-5 0-8.5 1.6-11 5.1 1-5 4-10 11-11Z" />
              </svg>
            </span>
            <label className="c2-fx-d">
              <span className="c2-fx-l">
                Bis
              </span>
              <input id="wf-bis" type="date" defaultValue="" />
              <small className="c2-fx-wd c2-empty" data-for="wf-bis" />
            </label>
          </div>
          <p className="c2-fx-sum" id="wf-sum" hidden />
          <p className="c2-fld-note c2-uk" id="wf-uk">
            Urlaubskonto: 11 Tage
          </p>
          <div className="c2-fx">
            <span className="c2-fx-l">
              Anmerkung (optional)
            </span>
            <textarea id="wf-bem" rows="2" placeholder="Optional" />
          </div>
          <label className="c2-fx-file" id="wf-file-l" style={{ "--c": "#00a884" }}>
            <input id="wf-file" type="file" accept="image/*,application/pdf" hidden />
            <span className="c2-ff-ic">
              <svg className="c2-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M16.5 6v11.5a4 4 0 0 1-8 0V5a2.5 2.5 0 0 1 5 0v10.5a1 1 0 0 1-2 0V6H10v9.5a2.5 2.5 0 0 0 5 0V5a4 4 0 0 0-8 0v12.5a5.5 5.5 0 0 0 11 0V6h-1.5Z" />
              </svg>
            </span>
            <span className="c2-ff-t">
              <b className="c2-xs">
                Dokument anhängen
              </b>
              <small className="c2-xs">
                Dokument · optional · Foto oder PDF
              </small>
            </span>
            <span className="c2-ff-p">
              <svg className="c2-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M19 11h-6V5h-2v6H5v2h6v6h2v-6h6v-2Z" />
              </svg>
            </span>
          </label>
          <p className="c2-fx-tip" id="wf-tip">
            <svg className="c2-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M11 7h2v2h-2V7Zm0 4h2v6h-2v-6Zm1-9a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16Z" />
            </svg>
            <span>
              Genehmigter Urlaub wird vom Urlaubskonto abgebucht (nur Arbeitstage). Bist du im Zeitraum eingeplant, gibt die Einsatzleitung die Schichten zuerst frei.
            </span>
          </p>
          <div className="c2-fx-foot">
            <p className="c2-sh-err" id="wferr" hidden />
            <button className="c2-sh-go" type="submit" style={{ "--c": "#00a884" }}>
              <svg className="c2-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M2 21 23 12 2 3v7l15 2-15 2v7Z" />
              </svg>
              Urlaub beantragen
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function C2Krank() {
  return (
    <div id="wsheet" className="c2-ph-sheet">
      <div className="c2-sh" role="dialog" aria-modal="true">
        <div className="c2-sh-grab" />
        <div className="c2-fh" style={{ "--c": "#ea0038" }}>
          <button className="c2-ib" data-a="w-sheet" data-v="menu" aria-label="Zurück">
            <svg className="c2-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 4l1.4 1.4L7.8 11H20v2H7.8l5.6 5.6L12 20l-8-8 8-8Z" />
            </svg>
          </button>
          <span className="c2-fh-ic">
            <svg className="c2-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M19 3H5a2 2 0 0 0-2 2v14c0 1.1.9 2 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2Zm-1 11h-4v4h-4v-4H6v-4h4V6h4v4h4v4Z" />
            </svg>
          </span>
          <span className="c2-fh-t">
            <b className="c2-xs">
              Krankmeldung (AU)
            </b>
            <small>
              an Einsatzleitung
            </small>
          </span>
          <button className="c2-ib" data-a="w-sheetx" aria-label="Schließen">
            <svg className="c2-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M19 6.4 17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19l5.6-5.6 5.6 5.6 1.4-1.4-5.6-5.6L19 6.4Z" />
            </svg>
          </button>
        </div>
        {" "}
        <div className="c2-fh-route">
          <svg className="c2-i" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M11 7h2v2h-2V7Zm0 4h2v6h-2v-6Zm1-9a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16Z" />
          </svg>
          <span>
            Geht sofort als dringend an die Einsatzleitung. Sie plant deine Schichten um.
          </span>
        </div>
        {" "}
        <form className="c2-sh-form c2-f2" id="wform" noValidate>
          <div className="c2-fx c2-pair">
            <label className="c2-fx-d">
              <span className="c2-fx-l">
                Krank von
                <i>
                  *
                </i>
              </span>
              <input id="wf-von" type="date" defaultValue="2026-11-09" />
              <small className="c2-fx-wd" data-for="wf-von">
                Montag
              </small>
            </label>
            <span className="c2-fx-sep">
              <svg className="c2-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M14 9V5l7 7-7 7v-4.1c-5 0-8.5 1.6-11 5.1 1-5 4-10 11-11Z" />
              </svg>
            </span>
            <label className="c2-fx-d">
              <span className="c2-fx-l">
                Bis (voraussichtlich)
              </span>
              <input id="wf-bis" type="date" defaultValue="" />
              <small className="c2-fx-wd c2-empty" data-for="wf-bis" />
            </label>
          </div>
          <p className="c2-fx-sum" id="wf-sum">
            1 Tag · Arbeitstag
          </p>
          <label className="c2-fx-file" id="wf-file-l" style={{ "--c": "#ea0038" }}>
            <input id="wf-file" type="file" accept="image/*,application/pdf" hidden />
            <span className="c2-ff-ic">
              <svg className="c2-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M16.5 6v11.5a4 4 0 0 1-8 0V5a2.5 2.5 0 0 1 5 0v10.5a1 1 0 0 1-2 0V6H10v9.5a2.5 2.5 0 0 0 5 0V5a4 4 0 0 0-8 0v12.5a5.5 5.5 0 0 0 11 0V6h-1.5Z" />
              </svg>
            </span>
            <span className="c2-ff-t">
              <b className="c2-xs">
                AU fotografieren
              </b>
              <small className="c2-xs c2-ovf">
                AU-Bescheinigung · optional · Foto oder PDF
              </small>
            </span>
            <span className="c2-ff-p">
              <svg className="c2-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M19 11h-6V5h-2v6H5v2h6v6h2v-6h6v-2Z" />
              </svg>
            </span>
          </label>
          <div className="c2-fx">
            <span className="c2-fx-l">
              Anmerkung (optional)
            </span>
            <textarea id="wf-bem" rows="2" placeholder="Optional" />
          </div>
          <p className="c2-fx-tip" id="wf-tip">
            <svg className="c2-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M11 7h2v2h-2V7Zm0 4h2v6h-2v-6Zm1-9a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16Z" />
            </svg>
            <span>
              Nach Bestätigung im Plan als abwesend. Die AU kannst du auch später nachreichen.
            </span>
          </p>
          <div className="c2-fx-foot">
            <p className="c2-sh-err" id="wferr" hidden />
            <button className="c2-sh-go" type="submit" style={{ "--c": "#ea0038" }}>
              <svg className="c2-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M2 21 23 12 2 3v7l15 2-15 2v7Z" />
              </svg>
              Krankmeldung senden
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function C2Problem() {
  return (
    <div id="wsheet" className="c2-ph-sheet">
      <div className="c2-sh" role="dialog" aria-modal="true">
        <div className="c2-sh-grab" />
        <div className="c2-fh" style={{ "--c": "#ea0038" }}>
          <button className="c2-ib" data-a="w-sheet" data-v="menu" aria-label="Zurück">
            <svg className="c2-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 4l1.4 1.4L7.8 11H20v2H7.8l5.6 5.6L12 20l-8-8 8-8Z" />
            </svg>
          </button>
          <span className="c2-fh-ic">
            <svg className="c2-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M1 21h22L12 2 1 21Zm12-3h-2v-2h2v2Zm0-4h-2v-4h2v4Z" />
            </svg>
          </span>
          <span className="c2-fh-t">
            <b className="c2-xs">
              Problem melden
            </b>
            <small>
              an die zuständige Stelle
            </small>
          </span>
          <button className="c2-ib" data-a="w-sheetx" aria-label="Schließen">
            <svg className="c2-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M19 6.4 17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19l5.6-5.6 5.6 5.6 1.4-1.4-5.6-5.6L19 6.4Z" />
            </svg>
          </button>
        </div>
        {" "}
        <div className="c2-fh-route">
          <svg className="c2-i" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M11 7h2v2h-2V7Zm0 4h2v6h-2v-6Zm1-9a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16Z" />
          </svg>
          <span>
            Geht je nach Thema an die zuständige Stelle: Baustelle → Einsatzleitung, Unterkunft → Unterkunft (Verwaltung und Einsatzleitung informiert), Fahrzeug → Fuhrpark, Material → Materialwirtschaft, Abweichung → Qualitätsstelle.
          </span>
        </div>
        {" "}
        <form className="c2-sh-form c2-f2" id="wform" noValidate>
          <div className="c2-fx">
            <span className="c2-fx-l">
              Worum geht es?
            </span>
            <span className="c2-fx-sel">
              <select id="wf-kat">
                <option>
                  Baustelle
                </option>
                <option>
                  Unterkunft
                </option>
                <option>
                  Fahrzeug
                </option>
                <option>
                  Material
                </option>
                <option>
                  Abweichung
                </option>
              </select>
              <svg className="c2-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M7 10l5 5 5-5H7Z" />
              </svg>
            </span>
          </div>
          <div className="c2-fx">
            <span className="c2-fx-l">
              Baustelle
            </span>
            <span className="c2-fx-sel">
              <select id="wf-bs">
                <option>
                  BS-014 Nordring
                </option>
                <option>
                  BS-021 Hafenblock
                </option>
              </select>
              <svg className="c2-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M7 10l5 5 5-5H7Z" />
              </svg>
            </span>
          </div>
          <div className="c2-fx">
            <span className="c2-fx-l">
              Was ist los?
              <i>
                *
              </i>
            </span>
            <textarea id="wf-bem" rows="2" placeholder="Kurz beschreiben, was los ist" />
          </div>
          <div className="c2-fx-foot">
            <p className="c2-sh-err" id="wferr" hidden />
            <button className="c2-sh-go" type="submit" style={{ "--c": "#ea0038" }}>
              <svg className="c2-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M2 21 23 12 2 3v7l15 2-15 2v7Z" />
              </svg>
              Jetzt melden
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function C2Tank() {
  return (
    <div id="wsheet" className="c2-ph-sheet">
      <div className="c2-sh" role="dialog" aria-modal="true">
        <div className="c2-sh-grab" />
        <div className="c2-fh" style={{ "--c": "#e68a00" }}>
          <button className="c2-ib" data-a="w-sheet" data-v="menu" aria-label="Zurück">
            <svg className="c2-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 4l1.4 1.4L7.8 11H20v2H7.8l5.6 5.6L12 20l-8-8 8-8Z" />
            </svg>
          </button>
          <span className="c2-fh-ic">
            <svg className="c2-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="m19.8 7.2-3.7-3.7L15 4.6l2.1 2.1A2.5 2.5 0 0 0 18 11.5c.4 0 .7-.1 1-.2v7.2a1 1 0 0 1-2 0V14a2 2 0 0 0-2-2h-1V5a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v16h10v-7.5h1.5v5a2.5 2.5 0 0 0 5 0V9c0-.7-.3-1.3-.7-1.8ZM12 10H6V5h6v5Zm6 0a1 1 0 1 1 0-2 1 1 0 0 1 0 2Z" />
            </svg>
          </span>
          <span className="c2-fh-t">
            <b className="c2-xs">
              Tankbeleg senden
            </b>
            <small>
              an Kraftstoff
            </small>
          </span>
          <button className="c2-ib" data-a="w-sheetx" aria-label="Schließen">
            <svg className="c2-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M19 6.4 17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19l5.6-5.6 5.6 5.6 1.4-1.4-5.6-5.6L19 6.4Z" />
            </svg>
          </button>
        </div>
        {" "}
        <div className="c2-fh-route">
          <svg className="c2-i" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M11 7h2v2h-2V7Zm0 4h2v6h-2v-6Zm1-9a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16Z" />
          </svg>
          <span>
            Kommt bei Kraftstoff im Leitstand unter „Belege“ an und wird dort geprüft.
          </span>
        </div>
        {" "}
        <form className="c2-sh-form c2-f2" id="wform" noValidate>
          <div className="c2-fx c2-bare">
            <span className="c2-fx-l">
              Zu welcher Tank-Anfrage?
              <i>
                *
              </i>
            </span>
            <div className="c2-wpk" id="wf-anf" data-val="KA-118" data-init="1" role="radiogroup" aria-label="Zu welcher Tank-Anfrage?">
              <button type="button" role="radio" aria-checked="true" data-a="w-pick" data-v="anf|KA-118">
                <span className="c2-pk-r" />
                <span className="c2-pk-t">
                  <b>
                    KA-118 · Schicht BS-021 Hafenblock · Mo., 02.11.
                  </b>
                  <small>
                    68,40 € gesendet am Mo., 02.11. · FZ-07 · VW Crafter
                  </small>
                  <span className="c2-pk-c">
                    <i className="c2-ast c2-rd">
                      seit einer Woche offen
                    </i>
                  </span>
                </span>
              </button>
              <button type="button" role="radio" aria-checked="false" data-a="w-pick" data-v="anf|KA-121">
                <span className="c2-pk-r" />
                <span className="c2-pk-t">
                  <b>
                    KA-121 · Besonderheit · Werkstatt
                  </b>
                  <small>
                    42,00 € gesendet am Fr., 06.11. · FZ-07 · VW Crafter
                  </small>
                  <span className="c2-pk-c">
                    <i className="c2-ast c2-or">
                      Beleg fehlt noch
                    </i>
                  </span>
                </span>
              </button>
              <button type="button" role="radio" aria-checked="false" data-a="w-pick" data-v="anf|KA-109">
                <span className="c2-pk-r" />
                <span className="c2-pk-t">
                  <b>
                    KA-109 · Schicht BS-021 Hafenblock · Di., 27.10.
                  </b>
                  <small>
                    Beleg 51,90 € eingereicht · zweiten Beleg nachreichen
                  </small>
                  <span className="c2-pk-c">
                    <i className="c2-ast c2-bl">
                      Beleg nachreichen
                    </i>
                  </span>
                </span>
              </button>
            </div>
            <details className="c2-pk-dis">
              <summary>
                Nicht möglich (3)
              </summary>
              <div>
                <b>
                  KA-124 · Schicht BS-014 Nordring · Fr., 06.11.
                </b>
                <small>
                  wartet noch auf Annahme durch Kraftstoff
                </small>
              </div>
              <div>
                <b>
                  KA-102 · Besonderheit · Materialabholung
                </b>
                <small>
                  abgeschlossen
                </small>
              </div>
              <div>
                <b>
                  KA-097 · Besonderheit · Fahrt für das Büro
                </b>
                <small>
                  abgelehnt
                </small>
              </div>
            </details>
          </div>
          <div className="c2-fx">
            <span className="c2-fx-l">
              Betrag laut Beleg (wenn lesbar)
            </span>
            <span className="c2-fx-in c2-eur">
              <input id="wf-betrag" type="text" inputMode="decimal" placeholder="gesendet: 68,40 €" autoComplete="off" />
              <b>
                €
              </b>
            </span>
          </div>
          <label className="c2-fx-file" id="wf-file-l" style={{ "--c": "#e68a00" }}>
            <input id="wf-file" type="file" accept="image/*,application/pdf" multiple hidden />
            <span className="c2-ff-ic">
              <svg className="c2-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M16.5 6v11.5a4 4 0 0 1-8 0V5a2.5 2.5 0 0 1 5 0v10.5a1 1 0 0 1-2 0V6H10v9.5a2.5 2.5 0 0 0 5 0V5a4 4 0 0 0-8 0v12.5a5.5 5.5 0 0 0 11 0V6h-1.5Z" />
              </svg>
            </span>
            <span className="c2-ff-t">
              <b className="c2-xs">
                Beleg fotografieren
              </b>
              <small className="c2-xs">
                Beleg · optional · Foto oder PDF
              </small>
            </span>
            <span className="c2-ff-p">
              <svg className="c2-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M19 11h-6V5h-2v6H5v2h6v6h2v-6h6v-2Z" />
              </svg>
            </span>
          </label>
          <p className="c2-fld-note c2-warn" id="wf-tkw" hidden>
            ⚠️ 0 Datei(en) ohne lesbaren Betrag — du kannst trotzdem senden, Kraftstoff liest den Betrag vom Beleg.
          </p>
          <div className="c2-fx">
            <span className="c2-fx-l">
              km-Stand (optional)
            </span>
            <span className="c2-fx-in">
              <input id="wf-km" type="text" inputMode="numeric" placeholder="z. B. 48210" autoComplete="off" />
            </span>
          </div>
          <div className="c2-fx c2-bare">
            <span className="c2-fx-l">
              Für welche Baustellen? (optional)
            </span>
            <div className="c2-ckx" id="wf-bsx" data-val="">
              <button type="button" aria-pressed="false" data-a="w-ck" data-v="bsx|0">
                <svg className="c2-i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4L9 16.2Z" />
                </svg>
                BS-014 Nordring
              </button>
              <button type="button" aria-pressed="false" data-a="w-ck" data-v="bsx|1">
                <svg className="c2-i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4L9 16.2Z" />
                </svg>
                BS-021 Hafenblock
              </button>
            </div>
          </div>
          <div className="c2-fx">
            <span className="c2-fx-l">
              Fahrtstrecke (optional)
            </span>
            <span className="c2-fx-in">
              <input id="wf-strecke" type="text" inputMode="text" placeholder="z. B. Lager – BS-014 – zurück" autoComplete="off" />
            </span>
          </div>
          <p className="c2-fx-tip" id="wf-tip">
            <svg className="c2-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M11 7h2v2h-2V7Zm0 4h2v6h-2v-6Zm1-9a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16Z" />
            </svg>
            <span>
              Liegt der Beleg unter dem gesendeten Betrag, wird die Differenz mit deinem Konto verrechnet.
            </span>
          </p>
          <div className="c2-fx-foot">
            <p className="c2-sh-err" id="wferr" hidden />
            <button className="c2-sh-go" type="submit" style={{ "--c": "#e68a00" }}>
              <svg className="c2-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M2 21 23 12 2 3v7l15 2-15 2v7Z" />
              </svg>
              Beleg senden
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function C2Sonst() {
  return (
    <div id="wsheet" className="c2-ph-sheet">
      <div className="c2-sh" role="dialog" aria-modal="true">
        <div className="c2-sh-grab" />
        <div className="c2-fh" style={{ "--c": "#5f7ea0" }}>
          <button className="c2-ib" data-a="w-sheet" data-v="menu" aria-label="Zurück">
            <svg className="c2-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 4l1.4 1.4L7.8 11H20v2H7.8l5.6 5.6L12 20l-8-8 8-8Z" />
            </svg>
          </button>
          <span className="c2-fh-ic">
            <svg className="c2-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M19 3H5a2 2 0 0 0-2 2v14c0 1.1.9 2 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2Zm-9 14-5-5 1.4-1.4 3.6 3.6 7.6-7.6L19 8l-9 9Z" />
            </svg>
          </span>
          <span className="c2-fh-t">
            <b className="c2-xs">
              Sonstiger Antrag
            </b>
            <small>
              an Geschäftsführung
            </small>
          </span>
          <button className="c2-ib" data-a="w-sheetx" aria-label="Schließen">
            <svg className="c2-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M19 6.4 17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19l5.6-5.6 5.6 5.6 1.4-1.4-5.6-5.6L19 6.4Z" />
            </svg>
          </button>
        </div>
        {" "}
        <div className="c2-fh-route">
          <svg className="c2-i" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M11 7h2v2h-2V7Zm0 4h2v6h-2v-6Zm1-9a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16Z" />
          </svg>
          <span>
            Kommt bei der Geschäftsführung unter „Anträge“ an. Entscheiden: Geschäftsführung oder Administrator.
          </span>
        </div>
        {" "}
        <form className="c2-sh-form c2-f2" id="wform" noValidate>
          <div className="c2-fx">
            <span className="c2-fx-l">
              Dein Anliegen
              <i>
                *
              </i>
            </span>
            <textarea id="wf-anl" rows="2" placeholder="Worum geht es?" />
          </div>
          <label className="c2-fx-file" id="wf-file-l" style={{ "--c": "#5f7ea0" }}>
            <input id="wf-file" type="file" accept="image/*,application/pdf" hidden />
            <span className="c2-ff-ic">
              <svg className="c2-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M16.5 6v11.5a4 4 0 0 1-8 0V5a2.5 2.5 0 0 1 5 0v10.5a1 1 0 0 1-2 0V6H10v9.5a2.5 2.5 0 0 0 5 0V5a4 4 0 0 0-8 0v12.5a5.5 5.5 0 0 0 11 0V6h-1.5Z" />
              </svg>
            </span>
            <span className="c2-ff-t">
              <b className="c2-xs">
                Datei anhängen
              </b>
              <small className="c2-xs">
                Foto oder PDF · optional · Foto oder PDF
              </small>
            </span>
            <span className="c2-ff-p">
              <svg className="c2-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M19 11h-6V5h-2v6H5v2h6v6h2v-6h6v-2Z" />
              </svg>
            </span>
          </label>
          <div className="c2-fx-foot">
            <p className="c2-sh-err" id="wferr" hidden />
            <button className="c2-sh-go" type="submit" style={{ "--c": "#5f7ea0" }}>
              <svg className="c2-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M2 21 23 12 2 3v7l15 2-15 2v7Z" />
              </svg>
              Antrag senden
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function C2Gespraech() {
  return (
    <div id="wsheet" className="c2-ph-sheet">
      <div className="c2-sh" role="dialog" aria-modal="true">
        <div className="c2-sh-grab" />
        <div className="c2-fh" style={{ "--c": "#c87fd5" }}>
          <button className="c2-ib" data-a="w-sheet" data-v="menu" aria-label="Zurück">
            <svg className="c2-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 4l1.4 1.4L7.8 11H20v2H7.8l5.6 5.6L12 20l-8-8 8-8Z" />
            </svg>
          </button>
          <span className="c2-fh-ic">
            <svg className="c2-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M21 6h-2v9H6v2c0 .6.4 1 1 1h11l4 4V7c0-.6-.4-1-1-1Zm-4 6V3c0-.6-.4-1-1-1H3c-.6 0-1 .4-1 1v14l4-4h10c.6 0 1-.4 1-1Z" />
            </svg>
          </span>
          <span className="c2-fh-t">
            <b className="c2-xs">
              Mitarbeitergespräch
            </b>
            <small>
              an Geschäftsführung
            </small>
          </span>
          <button className="c2-ib" data-a="w-sheetx" aria-label="Schließen">
            <svg className="c2-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M19 6.4 17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19l5.6-5.6 5.6 5.6 1.4-1.4-5.6-5.6L19 6.4Z" />
            </svg>
          </button>
        </div>
        {" "}
        <div className="c2-fh-route">
          <svg className="c2-i" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M11 7h2v2h-2V7Zm0 4h2v6h-2v-6Zm1-9a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16Z" />
          </svg>
          <span>
            Kommt bei der Geschäftsführung unter „Anträge“ an. Sie meldet sich bei dir.
          </span>
        </div>
        {" "}
        <form className="c2-sh-form c2-f2" id="wform" noValidate>
          <div className="c2-fx">
            <span className="c2-fx-l">
              Thema
              <i>
                *
              </i>
            </span>
            <textarea id="wf-thema" rows="2" placeholder="z. B. Einsatzplanung, Weiterbildung" />
          </div>
          <div className="c2-fx-foot">
            <p className="c2-sh-err" id="wferr" hidden />
            <button className="c2-sh-go" type="submit" style={{ "--c": "#c87fd5" }}>
              <svg className="c2-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M2 21 23 12 2 3v7l15 2-15 2v7Z" />
              </svg>
              Gespräch anfragen
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function C2Vorschuss() {
  return (
    <div id="wsheet" className="c2-ph-sheet">
      <div className="c2-sh" role="dialog" aria-modal="true">
        <div className="c2-sh-grab" />
        <div className="c2-fh" style={{ "--c": "#7b5cd6" }}>
          <button className="c2-ib" data-a="w-sheet" data-v="menu" aria-label="Zurück">
            <svg className="c2-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 4l1.4 1.4L7.8 11H20v2H7.8l5.6 5.6L12 20l-8-8 8-8Z" />
            </svg>
          </button>
          <span className="c2-fh-ic">
            <svg className="c2-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M15 18.5A6.5 6.5 0 0 1 9.2 15H15l1-2H8.6a6.6 6.6 0 0 1 0-2H15l1-2H9.2A6.5 6.5 0 0 1 19.2 7.1L21 5.3A9 9 0 0 0 6.5 9H3l-1 2h4.1a8.7 8.7 0 0 0 0 2H3l-1 2h4.5A9 9 0 0 0 21 18.7l-1.8-1.8a6.4 6.4 0 0 1-4.2 1.6Z" />
            </svg>
          </span>
          <span className="c2-fh-t">
            <b className="c2-xs">
              Vorschuss
            </b>
            <small>
              an Lohnbuchhaltung
            </small>
          </span>
          <button className="c2-ib" data-a="w-sheetx" aria-label="Schließen">
            <svg className="c2-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M19 6.4 17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19l5.6-5.6 5.6 5.6 1.4-1.4-5.6-5.6L19 6.4Z" />
            </svg>
          </button>
        </div>
        {" "}
        <div className="c2-fh-route">
          <svg className="c2-i" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M11 7h2v2h-2V7Zm0 4h2v6h-2v-6Zm1-9a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16Z" />
          </svg>
          <span>
            Kommt bei der Lohnbuchhaltung an. Entscheiden: Lohn und Geschäftsführung.
          </span>
        </div>
        {" "}
        <form className="c2-sh-form c2-f2" id="wform" noValidate>
          <div className="c2-fx">
            <span className="c2-fx-l">
              Betrag
              <i>
                *
              </i>
            </span>
            <span className="c2-fx-in c2-eur">
              <input id="wf-betrag" type="text" inputMode="decimal" placeholder="Betrag in €" autoComplete="off" />
              <b>
                €
              </b>
            </span>
          </div>
          <div className="c2-fx">
            <span className="c2-fx-l">
              Grund (optional)
            </span>
            <textarea id="wf-grund" rows="2" placeholder="Kurz beschreiben" />
          </div>
          <label className="c2-fx-file" id="wf-file-l" style={{ "--c": "#7b5cd6" }}>
            <input id="wf-file" type="file" accept="image/*,application/pdf" hidden />
            <span className="c2-ff-ic">
              <svg className="c2-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M16.5 6v11.5a4 4 0 0 1-8 0V5a2.5 2.5 0 0 1 5 0v10.5a1 1 0 0 1-2 0V6H10v9.5a2.5 2.5 0 0 0 5 0V5a4 4 0 0 0-8 0v12.5a5.5 5.5 0 0 0 11 0V6h-1.5Z" />
              </svg>
            </span>
            <span className="c2-ff-t">
              <b className="c2-xs">
                Dokument anhängen
              </b>
              <small className="c2-xs">
                Dokument · optional · Foto oder PDF
              </small>
            </span>
            <span className="c2-ff-p">
              <svg className="c2-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M19 11h-6V5h-2v6H5v2h6v6h2v-6h6v-2Z" />
              </svg>
            </span>
          </label>
          <p className="c2-fx-tip" id="wf-tip">
            <svg className="c2-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M11 7h2v2h-2V7Zm0 4h2v6h-2v-6Zm1-9a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16Z" />
            </svg>
            <span>
              Genehmigt wird der Vorschuss am 15. vom Lohn abgezogen. Pro Tag ist ein offener Vorschuss-Antrag möglich.
            </span>
          </p>
          <div className="c2-fx-foot">
            <p className="c2-sh-err" id="wferr" hidden />
            <button className="c2-sh-go" type="submit" style={{ "--c": "#7b5cd6" }}>
              <svg className="c2-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M2 21 23 12 2 3v7l15 2-15 2v7Z" />
              </svg>
              Vorschuss beantragen
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
