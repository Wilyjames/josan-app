// AUTO — scripts/maquette/extraire.mjs scripts/maquette/ecrans/ma-c2-einreichen.json (conversion brute)
// Source : maquettes/team.html#ma, 8 vues, conteneur #wsheet.
import DatumFeld from "../../components/DatumFeld.jsx"; import { krankHeuteAn } from "../ma-design/krankHeute1223.jsx"; import { heuteIso } from "../../lib/dates.js"; import { useState } from "react"; import { useC2Escape, dateiName, dateiLeeren } from "./c2Tasten.js";
import { tippe, NUR_ANSICHT_EINREICHEN } from "./ma-c2-verdrahtung.js"; import { einreichenAbteilungLabel } from "../chat/einreichenZiel.js"; import { antragEntscheiderWort } from "../antraege/logic.js"; import { krankEmpfaengerText } from "./krankEmpfaenger.js";   // J2 13.12 (Z1 f) : la Krankmeldung dit ses vrais destinataires · Proprietaire 09.11.2026 : le menu dit le routage (une seule table)

export function C2Menu({ onAktion, nurLesen = false }) { useC2Escape(onAktion);
  return (
    <div>
      <div id="wsheet" className="mx-scrim on" onClick={(e) => { if (e.target === e.currentTarget && onAktion) onAktion({ a: "hintergrund", v: null }); }}>
        <div className="mx-sheet on mx-sh-b" role="dialog" aria-modal="true" aria-label="Anträge & Belege">
          <div />
          <div className="mx-sh-h">
            <b>{"Anträge & Belege"}</b>
            <button className="mx-x" onClick={(e) => tippe(e, onAktion)} data-a="w-sheetx" aria-label="Schließen">
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M19 6.4 17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19l5.6-5.6 5.6 5.6 1.4-1.4-5.6-5.6L19 6.4Z" />
              </svg>
            </button>
          </div>
          {nurLesen ? <p className="mx-lead" data-anker="ma-einreichen.nur-ansicht">{NUR_ANSICHT_EINREICHEN}</p> : (<>
          <p className="mx-lead">
            Urlaub, Krankmeldung, Tankbeleg, Leistungsnachweis und mehr. Alles geht direkt an die zuständige Stelle, die Antwort kommt hier im Chat.
          </p>
          <div className="mx-eg-h">Häufig</div>
          <div className="mx-qt">
            <button className="mx-c2-info" onClick={(e) => tippe(e, onAktion)} data-a="w-form" data-v="ln">
              <span className="mx-tic">
                <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6Zm2 16H8v-2h8v2Zm0-4H8v-2h8v2Zm-3-5V3.5L18.5 9H13Z" />
                </svg>
              </span>
              <span>
                <b>Leistungs&shy;nachweis</b>
                <small>an LN-Management</small>
              </span>
            </button>
            <button className="mx-c2-warn" onClick={(e) => tippe(e, onAktion)} data-a="w-form" data-v="tank">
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
            <button className="mx-c2-gefahr" onClick={(e) => tippe(e, onAktion)} data-a="w-form" data-v="krank">
              <span className="mx-tic">
                <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M19 3H5a2 2 0 0 0-2 2v14c0 1.1.9 2 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2Zm-1 11h-4v4h-4v-4H6v-4h4V6h4v4h4v4Z" />
                </svg>
              </span>
              <span>
                <b>Krank&shy;meldung</b>
                <small>{"an " + krankEmpfaengerText()}</small>
              </span>
            </button>
            <button className="mx-c2-ok" onClick={(e) => tippe(e, onAktion)} data-a="w-form" data-v="urlaub">
              <span className="mx-tic">
                <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M6.8 4.8 5 3.1 3.6 4.5l1.8 1.8 1.4-1.5ZM4 10.5H1v2h3v-2Zm9-10h-2v3h2v-3Zm7.5 3.9-1.4-1.4-1.8 1.8 1.4 1.4 1.8-1.8Zm-3.3 13.7 1.8 1.8 1.4-1.4-1.8-1.8-1.4 1.4ZM20 10.5v2h3v-2h-3Zm-8-5a6 6 0 1 0 0 12 6 6 0 0 0 0-12Zm-1 17h2v-3h-2v3Zm-7.5-3.9 1.4 1.4 1.8-1.8-1.4-1.4-1.8 1.8Z" />
                </svg>
              </span>
              <span>
                <b>{"Urlaub & Abwesenheit"}</b>
                <small>{"an " + einreichenAbteilungLabel("urlaub")}</small>
              </span>
            </button>
          </div>
          <div className="mx-eg-h">{"Schicht & Baustelle"}</div>
          <div className="mx-card mx-rows">
            <button className="mx-row mx-c2-info" onClick={(e) => tippe(e, onAktion)} data-a="w-form" data-v="tausch">
              <span className="mx-ri">
                <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M7 11 3 15l4 4v-3h7v-2H7v-3Zm14-2-4-4v3h-7v2h7v3l4-4Z" />
                </svg>
              </span>
              <span className="mx-tx">
                <b>Schicht-Tausch</b>
                <small className="mx-xs">{"Kollege sagt zu · an " + einreichenAbteilungLabel("schicht_tausch")}</small>
              </span>
              <svg className="mx-chev" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <button className="mx-row mx-c2-gefahr" onClick={(e) => tippe(e, onAktion)} data-a="w-form" data-v="problem">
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
            <button className="mx-row mx-c2-warn" onClick={(e) => tippe(e, onAktion)} data-a="w-form" data-v="material">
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
            <button className="mx-row mx-c2-lila" onClick={(e) => tippe(e, onAktion)} data-a="w-form" data-v="vorschuss">
              <span className="mx-ri">
                <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M15 18.5A6.5 6.5 0 0 1 9.2 15H15l1-2H8.6a6.6 6.6 0 0 1 0-2H15l1-2H9.2A6.5 6.5 0 0 1 19.2 7.1L21 5.3A9 9 0 0 0 6.5 9H3l-1 2h4.1a8.7 8.7 0 0 0 0 2H3l-1 2h4.5A9 9 0 0 0 21 18.7l-1.8-1.8a6.4 6.4 0 0 1-4.2 1.6Z" />
                </svg>
              </span>
              <span className="mx-tx">
                <b>Vorschuss</b>
                <small className="mx-xs">{"Abzug am 15. · an " + einreichenAbteilungLabel("vorschuss")}</small>
              </span>
              <svg className="mx-chev" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <button className="mx-row mx-c2-lila" onClick={(e) => tippe(e, onAktion)} data-a="w-form" data-v="gespraech">
              <span className="mx-ri">
                <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M21 6h-2v9H6v2c0 .6.4 1 1 1h11l4 4V7c0-.6-.4-1-1-1Zm-4 6V3c0-.6-.4-1-1-1H3c-.6 0-1 .4-1 1v14l4-4h10c.6 0 1-.4 1-1Z" />
                </svg>
              </span>
              <span className="mx-tx">
                <b>Mitarbeitergespräch</b>
                <small className="mx-xs">{"Thema angeben · an " + einreichenAbteilungLabel("gespraech")}</small>
              </span>
              <svg className="mx-chev" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <button className="mx-row mx-c2-body" onClick={(e) => tippe(e, onAktion)} data-a="w-form" data-v="sonst">
              <span className="mx-ri">
                <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M19 3H5a2 2 0 0 0-2 2v14c0 1.1.9 2 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2Zm-9 14-5-5 1.4-1.4 3.6 3.6 7.6-7.6L19 8l-9 9Z" />
                </svg>
              </span>
              <span className="mx-tx">
                <b>Sonstiger Antrag</b>
                <small className="mx-xs">{"Alles andere · an " + einreichenAbteilungLabel("sonstiges")}</small>
              </span>
              <svg className="mx-chev" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
          <p className="mx-hint2">
            Die Antwort kommt im Chat der zuständigen Stelle und unter „Für dich › Gesendet“.
          </p>
          </>)}
        </div>
      </div>
    </div>
  );
}

export function C2Krank({ onAktion, onSenden, fehler = "", fehlerFeld = [], onFeld, busy = false, dateiAnfang = "", vorgabe = null, zusatz = null, nachFehler = null }) { useC2Escape(onAktion); const [datei, setDatei] = useState(dateiAnfang);
  return (
    <div>
      <div id="wsheet" className="mx-scrim on" onClick={(e) => { if (e.target === e.currentTarget && onAktion) onAktion({ a: "hintergrund", v: null }); }}>
        <div className="mx-sheet on" role="dialog" aria-modal="true" aria-label="Krankmeldung (AU)">
          <div />
          <div className="mx-sh-h mx-c2-gefahr">
            <button className="mx-x" onClick={(e) => tippe(e, onAktion)} data-a="w-sheet" data-v="menu" aria-label="Zurück">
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
              <small>{"an " + krankEmpfaengerText()}</small>
            </span>
            <button className="mx-x" onClick={(e) => tippe(e, onAktion)} data-a="w-sheetx" aria-label="Schließen">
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
            <span>{"Geht sofort an " + krankEmpfaengerText() + ". Die Einsatzleitung bestätigt sie und plant deine Schichten um."}</span>
          </div>
          {" "}
          <form className="mx-sh-b" id="wform" noValidate onInput={(e) => onFeld && onFeld(e.target.id)} onSubmit={(e) => { e.preventDefault(); if (onSenden) onSenden(e.currentTarget); }}>
            <div className="mx-fld">
              <label className="mx-fld">
                <span>
                  Krank von
                  <i>*</i>
                </span>
                <DatumFeld id="wf-von" className="mx-c2-dat" defaultValue={(vorgabe && vorgabe.von) || (krankHeuteAn() ? heuteIso() : "")} aria-invalid={fehlerFeld.includes("wf-von") ? "true" : undefined} />
                <small data-for="wf-von" />
              </label>
              <label className="mx-fld">
                <span>Bis (voraussichtlich)</span>
                <DatumFeld id="wf-bis" className="mx-c2-dat" defaultValue={(vorgabe && vorgabe.bis) || ""} aria-invalid={fehlerFeld.includes("wf-bis") ? "true" : undefined} />
                <small data-for="wf-bis" />
              </label>
            </div>
            <p className="mx-hint2" id="wf-sum" hidden />
            <label className={"mx-file mx-c2-gefahr" + (datei ? " ok" : "")} id="wf-file-l">
              <input id="wf-file" type="file" accept="image/*,application/pdf" hidden onChange={(e) => setDatei(dateiName(e))} />
              <span className="mx-tic">
                <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M16.5 6v11.5a4 4 0 0 1-8 0V5a2.5 2.5 0 0 1 5 0v10.5a1 1 0 0 1-2 0V6H10v9.5a2.5 2.5 0 0 0 5 0V5a4 4 0 0 0-8 0v12.5a5.5 5.5 0 0 0 11 0V6h-1.5Z" />
                </svg>
              </span>
              <span className="mx-tx">
                <b className="mx-xs">{datei || "AU fotografieren"}</b>
                <small className="mx-xs">{datei ? "Ausgewählt · antippen zum Ändern" : "AU-Bescheinigung · optional · Foto oder PDF"}</small>
              </span>
              {datei ? <button type="button" className="mx-x" aria-label="Datei entfernen" onClick={(e) => setDatei(dateiLeeren(e))}>
                <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 6.4 17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19l5.6-5.6 5.6 5.6 1.4-1.4-5.6-5.6L19 6.4Z" /></svg>
              </button> : <span>
                <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 11h-6V5h-2v6H5v2h6v6h2v-6h6v-2Z" /></svg>
              </span>}
            </label>
            <div className="mx-fld">
              <span>Anmerkung (optional)</span>
              <textarea id="wf-bem" rows="2" placeholder="Optional" aria-label="Anmerkung (optional)" />
            </div>
            {zusatz /* T01 : la case « Arbeitsunfall » (MaC2Antrag, schalter ma:arbeitsunfall) ; AUS : rien */}
            <p className="mx-info" id="wf-tip">
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M11 7h2v2h-2V7Zm0 4h2v6h-2v-6Zm1-9a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16Z" />
              </svg>
              <span>
                Nach Bestätigung im Plan als abwesend. Die AU kannst du auch später nachreichen.
              </span>
            </p>
            {nachFehler /* ma-audit-fix-1208 G2 : « Ohne Anhang senden » (MaC2Antrag) ; sinon rien */}
          </form>
          <div className="mx-sh-f">
            <p className="mx-sd-warn sm" id="wferr" role="alert" hidden={!fehler}>{fehler}</p>
            <button className="mx-btn gold mx-c2-gefahr" type="submit" form="wform" disabled={busy}>
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M2 21 23 12 2 3v7l15 2-15 2v7Z" />
              </svg>
              Krankmeldung senden
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function C2Sonst({ onAktion, onSenden, fehler = "", fehlerFeld = [], onFeld, busy = false, dateiAnfang = "", textAnfang = "", nachFehler = null }) {   /* T44.9 P57 A ⑥ : textAnfang = le sujet pre-rempli par « Änderung melden » ; vide = le formulaire d'aujourd'hui */ useC2Escape(onAktion); const [datei, setDatei] = useState(dateiAnfang);
  return (
    <div>
      <div id="wsheet" className="mx-scrim on" onClick={(e) => { if (e.target === e.currentTarget && onAktion) onAktion({ a: "hintergrund", v: null }); }}>
        <div className="mx-sheet on" role="dialog" aria-modal="true" aria-label="Sonstiger Antrag">
          <div />
          <div className="mx-sh-h mx-c2-body">
            <button className="mx-x" onClick={(e) => tippe(e, onAktion)} data-a="w-sheet" data-v="menu" aria-label="Zurück">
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
              <small>{"an " + einreichenAbteilungLabel("sonstiges")}</small>
            </span>
            <button className="mx-x" onClick={(e) => tippe(e, onAktion)} data-a="w-sheetx" aria-label="Schließen">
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
              {"Kommt bei " + einreichenAbteilungLabel("sonstiges") + " unter „Anträge“ an. Entscheiden: " + antragEntscheiderWort("sonstige") + "."}
            </span>
          </div>
          {" "}
          <form className="mx-sh-b" id="wform" noValidate onInput={(e) => onFeld && onFeld(e.target.id)} onSubmit={(e) => { e.preventDefault(); if (onSenden) onSenden(e.currentTarget); }}>
            <div className="mx-fld">
              <span>
                Dein Anliegen
                <i>*</i>
              </span>
              <textarea id="wf-anl" rows="2" defaultValue={textAnfang} placeholder="Worum geht es?" aria-label="Dein Anliegen" aria-required="true" aria-invalid={fehlerFeld.includes("wf-anl") ? "true" : undefined} />
            </div>
            <label className={"mx-file mx-c2-body" + (datei ? " ok" : "")} id="wf-file-l">
              <input id="wf-file" type="file" accept="image/*,application/pdf" hidden onChange={(e) => setDatei(dateiName(e))} />
              <span className="mx-tic">
                <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M16.5 6v11.5a4 4 0 0 1-8 0V5a2.5 2.5 0 0 1 5 0v10.5a1 1 0 0 1-2 0V6H10v9.5a2.5 2.5 0 0 0 5 0V5a4 4 0 0 0-8 0v12.5a5.5 5.5 0 0 0 11 0V6h-1.5Z" />
                </svg>
              </span>
              <span className="mx-tx">
                <b className="mx-xs">{datei || "Datei anhängen"}</b>
                <small className="mx-xs">{datei ? "Ausgewählt · antippen zum Ändern" : "Anhang · optional · Foto oder PDF"}</small>
              </span>
              {datei ? <button type="button" className="mx-x" aria-label="Datei entfernen" onClick={(e) => setDatei(dateiLeeren(e))}>
                <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 6.4 17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19l5.6-5.6 5.6 5.6 1.4-1.4-5.6-5.6L19 6.4Z" /></svg>
              </button> : <span>
                <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 11h-6V5h-2v6H5v2h6v6h2v-6h6v-2Z" /></svg>
              </span>}
            </label>
            {nachFehler /* ma-audit-fix-1208 G2 : « Ohne Anhang senden » (MaC2Antrag) ; sinon rien */}
          </form>
          <div className="mx-sh-f">
            <p className="mx-sd-warn sm" id="wferr" role="alert" hidden={!fehler}>{fehler}</p>
            <button className="mx-btn gold mx-c2-body" type="submit" form="wform" disabled={busy}>
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M2 21 23 12 2 3v7l15 2-15 2v7Z" />
              </svg>
              Antrag senden
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function C2Gespraech({ onAktion, onSenden, fehler = "", onFeld, busy = false }) { useC2Escape(onAktion);
  return (
    <div>
      <div id="wsheet" className="mx-scrim on" onClick={(e) => { if (e.target === e.currentTarget && onAktion) onAktion({ a: "hintergrund", v: null }); }}>
        <div className="mx-sheet on" role="dialog" aria-modal="true" aria-label="Mitarbeitergespräch">
          <div />
          <div className="mx-sh-h mx-c2-lila">
            <button className="mx-x" onClick={(e) => tippe(e, onAktion)} data-a="w-sheet" data-v="menu" aria-label="Zurück">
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
              <small>{"an " + einreichenAbteilungLabel("gespraech")}</small>
            </span>
            <button className="mx-x" onClick={(e) => tippe(e, onAktion)} data-a="w-sheetx" aria-label="Schließen">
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
            <span>{"Kommt bei " + einreichenAbteilungLabel("gespraech") + " unter „Anträge“ an. Die Geschäftsführung meldet sich bei dir."}</span>
          </div>
          {" "}
          <form className="mx-sh-b" id="wform" noValidate onInput={(e) => onFeld && onFeld(e.target.id)} onSubmit={(e) => { e.preventDefault(); if (onSenden) onSenden(e.currentTarget); }}>
            <div className="mx-fld">
              <span>
                Thema (optional)
                {/* revue 25 H2 : pas d'étoile — MaC2Antrag et AntragModal acceptent un Gespräch sans Thema */}
              </span>
              <textarea id="wf-thema" rows="2" placeholder="z. B. Einsatzplanung, Weiterbildung" aria-label="Thema (optional)" />
            </div>
          </form>
          <div className="mx-sh-f">
            <p className="mx-sd-warn sm" id="wferr" role="alert" hidden={!fehler}>{fehler}</p>
            <button className="mx-btn gold mx-c2-lila" type="submit" form="wform" disabled={busy}>
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M2 21 23 12 2 3v7l15 2-15 2v7Z" />
              </svg>
              Gespräch anfragen
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function C2Vorschuss({ onAktion, onSenden, fehler = "", fehlerFeld = [], onFeld, busy = false, dateiAnfang = "", vorgabe = null, nachFehler = null }) { useC2Escape(onAktion); const [datei, setDatei] = useState(dateiAnfang);
  return (
    <div>
      <div id="wsheet" className="mx-scrim on" onClick={(e) => { if (e.target === e.currentTarget && onAktion) onAktion({ a: "hintergrund", v: null }); }}>
        <div className="mx-sheet on" role="dialog" aria-modal="true" aria-label="Vorschuss">
          <div />
          <div className="mx-sh-h mx-c2-lila">
            <button className="mx-x" onClick={(e) => tippe(e, onAktion)} data-a="w-sheet" data-v="menu" aria-label="Zurück">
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
              <small>{"an " + einreichenAbteilungLabel("vorschuss")}</small>
            </span>
            <button className="mx-x" onClick={(e) => tippe(e, onAktion)} data-a="w-sheetx" aria-label="Schließen">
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
          <form className="mx-sh-b" id="wform" noValidate onInput={(e) => onFeld && onFeld(e.target.id)} onSubmit={(e) => { e.preventDefault(); if (onSenden) onSenden(e.currentTarget); }}>
            <div className="mx-fld">
              <span>
                Betrag
                <i>*</i>
              </span>
              <span>
                <input id="wf-betrag" type="text" inputMode="decimal" defaultValue={(vorgabe && vorgabe.betrag.replace(".", ",")) || ""} placeholder="Betrag in €" autoComplete="off" aria-label="Betrag in Euro" aria-required="true" aria-invalid={fehlerFeld.includes("wf-betrag") ? "true" : undefined} />
                <b>€</b>
              </span>
            </div>
            <div className="mx-fld">
              <span>Grund (optional)</span>
              <textarea id="wf-grund" rows="2" placeholder="Kurz beschreiben" aria-label="Grund (optional)" />
            </div>
            <label className={"mx-file mx-c2-lila" + (datei ? " ok" : "")} id="wf-file-l">
              <input id="wf-file" type="file" accept="image/*,application/pdf" hidden onChange={(e) => setDatei(dateiName(e))} />
              <span className="mx-tic">
                <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M16.5 6v11.5a4 4 0 0 1-8 0V5a2.5 2.5 0 0 1 5 0v10.5a1 1 0 0 1-2 0V6H10v9.5a2.5 2.5 0 0 0 5 0V5a4 4 0 0 0-8 0v12.5a5.5 5.5 0 0 0 11 0V6h-1.5Z" />
                </svg>
              </span>
              <span className="mx-tx">
                <b className="mx-xs">{datei || "Dokument anhängen"}</b>
                <small className="mx-xs">{datei ? "Ausgewählt · antippen zum Ändern" : "Dokument · optional · Foto oder PDF"}</small>
              </span>
              {datei ? <button type="button" className="mx-x" aria-label="Datei entfernen" onClick={(e) => setDatei(dateiLeeren(e))}>
                <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 6.4 17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19l5.6-5.6 5.6 5.6 1.4-1.4-5.6-5.6L19 6.4Z" /></svg>
              </button> : <span>
                <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 11h-6V5h-2v6H5v2h6v6h2v-6h6v-2Z" /></svg>
              </span>}
            </label>
            <p className="mx-info" id="wf-tip">
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M11 7h2v2h-2V7Zm0 4h2v6h-2v-6Zm1-9a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16Z" />
              </svg>
              <span>
                Genehmigt wird der Vorschuss am 15. vom Lohn abgezogen. Pro Tag ist ein offener Vorschuss-Antrag möglich.
              </span>
            </p>
            {nachFehler /* ma-audit-fix-1208 G2 : « Ohne Anhang senden » (MaC2Antrag) ; sinon rien */}
          </form>
          <div className="mx-sh-f">
            <p className="mx-sd-warn sm" id="wferr" role="alert" hidden={!fehler}>{fehler}</p>
            <button className="mx-btn gold mx-c2-lila" type="submit" form="wform" disabled={busy}>
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M2 21 23 12 2 3v7l15 2-15 2v7Z" />
              </svg>
              Vorschuss beantragen
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
