// ============================================================
//  GÉNÉRÉ par scripts/maquette/team-app-jsx.mjs depuis la maquette de Wilfrid
//  (coord/uebergabe, maquettes/kommunikation/p/team-app.html, DOM rendu à 1130×830).
//  CONVERSION BRUTE : ne pas éditer à la main — relancer le script. Les données de démo
//  de la maquette (MA-1 …) sont celles de la maquette ; elles seront remplacées par les
//  données réelles dans des commits séparés, d'après la carte des interactions.
// ============================================================
import "../kommMaquette.css";
import "../kommRahmen.css";

export default function TeamAppRoh() {
  return (
    <div className="komm-maquette" id="komm-maquette" data-anker="team.chat" data-quelle="maquette-roh">
      <div className="shell">
        {" "}
        <header className="host">
          {" "}
          <b>
            {"Kommunikation"}
          </b>
          {" "}
          <nav aria-label="Kommunikation">
            <a href="#team" className="on" aria-current="page">
              {"Team "}
              <span className="n" id="navCount">
                {"10"}
              </span>
            </a>
            <a href="#">
              {"WhatsApp"}
            </a>
            <a href="#">
              {"Bestätigungen"}
            </a>
            <a href="#">
              {"Durchführung"}
            </a>
            <a href="#">
              {"Abwesenheiten"}
            </a>
          </nav>
          {" "}
          <div className="viewsw" role="group" aria-label="Ansicht">
            <button data-a="view" data-v="dispo" aria-pressed="true">
              {"Dispo"}
            </button>
            <button data-a="view" data-v="ma" aria-pressed="false">
              {"Mitarbeiter-Handy"}
            </button>
          </div>
          {" "}
        </header>
        {" "}
        <div className="app" id="app" data-view="thread">
          {" "}
          <nav className="rail" id="rail" aria-label="Bereiche">
            <button className="rb" data-a="panel" data-v="chats" aria-label="Chats" title="Chats" aria-current="true">
              <span className="rpill">
                <svg className="ro" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M20.5 11.5a8.4 8.4 0 0 1-12.3 7.5L3.5 20.5l1.5-4.4a8.4 8.4 0 1 1 15.5-4.6z" />
                  <path d="M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01" />
                </svg>
              </span>
              <span className="lb">
                {"Chats"}
              </span>
              <span className="c">
                {"5"}
              </span>
            </button>
            <button className="rb" id="bellBtn" data-a="panel" data-v="bell" aria-label="Mitteilungen" title="Mitteilungen" aria-current="false">
              <span className="rpill">
                <svg className="ro" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M6 8.5a6 6 0 0 1 12 0c0 6.5 2.5 8.5 2.5 8.5h-17S6 15 6 8.5" />
                  <path d="M10.3 20.5a1.9 1.9 0 0 0 3.4 0" />
                </svg>
              </span>
              <span className="lb">
                {"Mitteilungen"}
              </span>
              <span className="c">
                {"10"}
              </span>
            </button>
            <button className="rb" data-a="panel" data-v="post" aria-label="Postfach" title="Postfach" aria-current="false">
              <span className="rpill">
                <svg className="ro" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M3.5 13.5 6 5.5a2 2 0 0 1 1.9-1.5h8.2A2 2 0 0 1 18 5.5l2.5 8v5a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z" />
                  <path d="M3.5 13.5h5l1.5 2.5h4l1.5-2.5h5" />
                </svg>
              </span>
              <span className="lb">
                {"Postfach"}
              </span>
              <span className="c">
                {"3"}
              </span>
            </button>
            <span className="rsep" />
            <button className="rb" data-a="panel" data-v="aufg" aria-label="Aufgaben" title="Aufgaben" aria-current="false">
              <span className="rpill">
                <svg className="ro" viewBox="0 0 24 24" aria-hidden="true">
                  <rect x="3.5" y="3.5" width="17" height="17" rx="4.5" />
                  <path d="m8 12.2 2.7 2.7L16.2 9.4" />
                </svg>
              </span>
              <span className="lb">
                {"Aufgaben"}
              </span>
              <span className="c k">
                {"1"}
              </span>
            </button>
            <button className="rb" data-a="panel" data-v="antr" aria-label="Anträge" title="Anträge" aria-current="false">
              <span className="rpill">
                <svg className="ro" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M14 3H7.5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2V7.5z" />
                  <path d="M14 3v4.5h4.5M9 12.5h6M9 16.5h4" />
                </svg>
              </span>
              <span className="lb">
                {"Anträge"}
              </span>
              <span className="c k">
                {"6"}
              </span>
            </button>
            <button className="rb" data-a="panel" data-v="outbox" aria-label="Anforderungen" title="Anforderungen" aria-current="false">
              <span className="rpill">
                <svg className="ro" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M21 3 10.2 13.8" />
                  <path d="M21 3l-6.8 18-4-7.2L3 9.8z" />
                </svg>
              </span>
              <span className="lb">
                {"Anforderung"}
              </span>
              <span className="c k" data-r="1">
                {"4"}
              </span>
            </button>
            <span className="sp" />
            <button className="rb sm" data-a="panel" data-v="settings" aria-label="Einstellungen" title="Einstellungen" aria-current="false">
              <span className="rpill">
                <svg className="ro" viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx="12" cy="12" r="3.2" />
                  <path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7" />
                </svg>
              </span>
            </button>
            <button className="rb sm me" data-a="panel" data-v="profile" aria-label="Profil" title="Profil" aria-current="false">
              <span className="av xs" style={{ "--ab": "#5B8FC7" }}>
                {"DU"}
              </span>
            </button>
          </nav>
          {" "}
          <aside className="left" id="left" aria-label="Chats">
            <div className="lh">
              <h1>
                {"Chats"}
              </h1>
              <button className="ib" data-a="panel" data-v="new" aria-label="Neuer Chat" title="Neuer Chat">
                <svg className="i " viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M19 3H5a2 2 0 0 0-2 2v16l4-4h12a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2Zm-2 8h-4v4h-2v-4H7V9h4V5h2v4h4v2Z" />
                </svg>
              </button>
              <button className="ib" data-a="leftMenu" aria-label="Menü" title="Menü">
                <svg className="i " viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx="12" cy="5" r="1.9" />
                  <circle cx="12" cy="12" r="1.9" />
                  <circle cx="12" cy="19" r="1.9" />
                </svg>
              </button>
            </div>
            {" "}
            <div className="banner">
              <span className="bi">
                <svg className="i " viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 22a2.3 2.3 0 0 0 2.3-2.2H9.7A2.3 2.3 0 0 0 12 22Zm7-6.4V11c0-3.4-1.8-6.2-5-6.9V3.3a2 2 0 0 0-4 0v.8c-3.2.7-5 3.5-5 6.9v4.6l-2 2v1h18v-1l-2-2Zm-1.6 1H6.6v-5.7C6.6 8 9 5.6 12 5.6s5.4 2.4 5.4 5.3v5.7Z" />
                </svg>
              </span>
              <span className="t">
                {"Benachrichtigungen über neue Nachrichten erhalten"}
                <button data-a="enableNotif">
                  {"Auf diesem Gerät aktivieren ›"}
                </button>
              </span>
              <button className="ib x" data-a="laterNotif" aria-label="Später">
                <svg className="i " viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M19 6.4 17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19l5.6-5.6 5.6 5.6 1.4-1.4-5.6-5.6L19 6.4Z" />
                </svg>
              </button>
            </div>
            {" "}
            <label className="search">
              <svg className="i " viewBox="0 0 24 24" aria-hidden="true">
                <path d="M15.5 14h-.8l-.3-.3a6.5 6.5 0 1 0-.7.7l.3.3v.8l5 5 1.5-1.5-5-5Zm-6 0a4.5 4.5 0 1 1 0-9 4.5 4.5 0 0 1 0 9Z" />
              </svg>
              <input id="lq" placeholder="Suchen" aria-label="Chats durchsuchen" />
            </label>
            {" "}
            <div className="chips">
              <button className="chip" data-a="filter" data-v="alle" aria-pressed="true">
                {"Alle"}
              </button>
              <button className="chip" data-a="filter" data-v="ungelesen" aria-pressed="false">
                {"Ungelesen 5"}
              </button>
              <button className="chip" data-a="filter" data-v="gruppen" aria-pressed="false">
                {"Gruppen"}
              </button>
              <button className="chip" data-a="filter" data-v="aufgaben" aria-pressed="false">
                {"Aufgaben"}
              </button>
            </div>
            {" "}
            <div className="list" id="clist">
              <button className="arch" data-a="panel" data-v="archived">
                <svg className="i " viewBox="0 0 24 24" aria-hidden="true">
                  <path d="m20.5 5.2-1.4-1.7c-.3-.3-.7-.5-1.1-.5H6c-.5 0-.9.2-1.2.5L3.5 5.2c-.3.4-.5.8-.5 1.3V19c0 1.1.9 2 2 2h14a2 2 0 0 0 2-2V6.5c0-.5-.2-.9-.5-1.3ZM12 17.5 6.5 12H10v-2h4v2h3.5L12 17.5ZM5.1 5l.8-1h12l.9 1H5.1Z" />
                </svg>
                <span className="grow">
                  {"Archiviert"}
                </span>
              </button>
              <button className="row unread" data-a="open" data-v="alle" aria-current="false">
                <span className="av grp " style={{ "--ab": "#2C5F9E" }}>
                  <svg className="i " viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M18 11v2h4v-2h-4Zm-2 6.6c1 .7 2.2 1.6 3.2 2.4.4-.5.8-1.1 1.2-1.6-1-.8-2.3-1.7-3.2-2.4-.4.5-.8 1.1-1.2 1.6ZM20.4 5.6 19.2 4c-1 .8-2.3 1.7-3.2 2.4.4.5.8 1.1 1.2 1.6.9-.7 2.2-1.6 3.2-2.4ZM4 9a2 2 0 0 0-2 2v2a2 2 0 0 0 2 2h1v4h2v-4h1l5 3V6L8 9H4Zm11.5 3c0-1.3-.6-2.5-1.5-3.4v6.7c.9-.8 1.5-2 1.5-3.3Z" />
                  </svg>
                </span>
                <span className="body">
                  <span className="l">
                    <span className="nm xs">
                      {"Alle Mitarbeiter"}
                    </span>
                    <span className="tm">
                      {"06:24"}
                    </span>
                  </span>
                  <span className="l">
                    <span className="pv xs ovf">
                      {"MA-13: Verstanden, gebe ich an meine Kolonne weiter."}
                    </span>
                    <span className="ics">
                      <svg className="i " viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M16 9V4h1V2H7v2h1v5c0 1.7-1.3 3-3 3v2h6v7l1 1 1-1v-7h6v-2c-1.7 0-3-1.3-3-3Z" />
                      </svg>
                      <span className="badge " style={{ background: "var(--crit)" }}>
                        {"1"}
                      </span>
                      <span className="rowmenu" data-a="chatMenu" data-v="alle" role="button" aria-label="Chat-Menü">
                        <svg className="i " viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M7 10l5 5 5-5H7Z" />
                        </svg>
                      </span>
                    </span>
                  </span>
                </span>
              </button>
              <button className="row " data-a="open" data-v="brett" aria-current="false">
                <span className="av grp " style={{ "--ab": "#6B4E8C" }}>
                  <svg className="i " viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M16 9V4h1V2H7v2h1v5c0 1.7-1.3 3-3 3v2h6v7l1 1 1-1v-7h6v-2c-1.7 0-3-1.3-3-3Z" />
                  </svg>
                </span>
                <span className="body">
                  <span className="l">
                    <span className="nm xs">
                      {"Schwarzes Brett"}
                    </span>
                    <span className="tm">
                      {"07:30"}
                    </span>
                  </span>
                  <span className="l">
                    <span className="pv xs ovf">
                      {"MA-1: Aushang: Neue Sicherheitsunterweisung Arbeiten im Gleisbereich. Bitte lesen und bestätigen."}
                    </span>
                    <span className="ics">
                      <svg className="i " viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M16 9V4h1V2H7v2h1v5c0 1.7-1.3 3-3 3v2h6v7l1 1 1-1v-7h6v-2c-1.7 0-3-1.3-3-3Z" />
                      </svg>
                      <span className="rowmenu" data-a="chatMenu" data-v="brett" role="button" aria-label="Chat-Menü">
                        <svg className="i " viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M7 10l5 5 5-5H7Z" />
                        </svg>
                      </span>
                    </span>
                  </span>
                </span>
              </button>
              <button className="row " data-a="open" data-v="team" aria-current="true">
                <span className="av grp " style={{ "--ab": "#A8822F" }}>
                  <svg className="i " viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M16 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm-8 0a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm0 2c-2.3 0-7 1.2-7 3.5V19h14v-2.5C15 14.2 10.3 13 8 13Zm8 0h-1c1.2.8 2 2 2 3.5V19h6v-2.5c0-2.3-4.7-3.5-7-3.5Z" />
                  </svg>
                </span>
                <span className="body">
                  <span className="l">
                    <span className="nm xs">
                      {"Ganzes Team"}
                    </span>
                    <span className="tm">
                      {"Dienstag"}
                    </span>
                  </span>
                  <span className="l">
                    <span className="pv xs ovf">
                      {"MA-7: Begehung BS-040 verschiebt sich auf 14 Uhr."}
                    </span>
                    <span className="ics">
                      <svg className="i " viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M16 9V4h1V2H7v2h1v5c0 1.7-1.3 3-3 3v2h6v7l1 1 1-1v-7h6v-2c-1.7 0-3-1.3-3-3Z" />
                      </svg>
                      <span className="rowmenu" data-a="chatMenu" data-v="team" role="button" aria-label="Chat-Menü">
                        <svg className="i " viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M7 10l5 5 5-5H7Z" />
                        </svg>
                      </span>
                    </span>
                  </span>
                </span>
              </button>
              <button className="row " data-a="open" data-v="eingang" aria-current="false">
                <span className="av grp " style={{ "--ab": "#2C5F9E" }}>
                  <svg className="i " viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M19 3H5a2 2 0 0 0-2 2v14c0 1.1.9 2 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2Zm0 12h-4a3 3 0 0 1-6 0H5V5h14v10Z" />
                  </svg>
                </span>
                <span className="body">
                  <span className="l">
                    <span className="nm xs">
                      {"Eingänge von Mitarbeitern"}
                    </span>
                    <span className="tm">
                      {"06:58"}
                    </span>
                  </span>
                  <span className="l">
                    <span className="pv xs ovf">
                      {"MA-17: Eingang: Urlaubsantrag · weiter in Anträge · Verwaltung"}
                    </span>
                    <span className="ics">
                      <svg className="i " viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M16 9V4h1V2H7v2h1v5c0 1.7-1.3 3-3 3v2h6v7l1 1 1-1v-7h6v-2c-1.7 0-3-1.3-3-3Z" />
                      </svg>
                      <span className="rowmenu" data-a="chatMenu" data-v="eingang" role="button" aria-label="Chat-Menü">
                        <svg className="i " viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M7 10l5 5 5-5H7Z" />
                        </svg>
                      </span>
                    </span>
                  </span>
                </span>
              </button>
              <button className="row unread" data-a="open" data-v="dispo" aria-current="false">
                <span className="av grp " style={{ "--ab": "#4E5D94" }}>
                  <svg className="i " viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M16 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm-8 0a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm0 2c-2.3 0-7 1.2-7 3.5V19h14v-2.5C15 14.2 10.3 13 8 13Zm8 0h-1c1.2.8 2 2 2 3.5V19h6v-2.5c0-2.3-4.7-3.5-7-3.5Z" />
                  </svg>
                </span>
                <span className="body">
                  <span className="l">
                    <span className="nm xs">
                      {"Dispo"}
                    </span>
                    <span className="tm">
                      {"08:12"}
                    </span>
                  </span>
                  <span className="l">
                    <span className="pv xs ovf">
                      {"MA-1: Aufgabe: TÜV-Termine für die drei Transporter im Dezember planen."}
                    </span>
                    <span className="ics">
                      <span className="badge ">
                        {"4"}
                      </span>
                      <span className="rowmenu" data-a="chatMenu" data-v="dispo" role="button" aria-label="Chat-Menü">
                        <svg className="i " viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M7 10l5 5 5-5H7Z" />
                        </svg>
                      </span>
                    </span>
                  </span>
                </span>
              </button>
              <button className="row unread" data-a="open" data-v="m3" aria-current="false">
                <span className="av " style={{ "--ab": "#a791f6" }}>
                  {"M3"}
                </span>
                <span className="body">
                  <span className="l">
                    <span className="nm xs">
                      {"MA-3"}
                    </span>
                    <span className="tm">
                      {"07:55"}
                    </span>
                  </span>
                  <span className="l">
                    <span className="pv xs ovf">
                      {"Erinnerung: Sperrzeiten für BS-033 gegenprüfen."}
                    </span>
                    <span className="ics">
                      <span className="badge ">
                        {"2"}
                      </span>
                      <span className="rowmenu" data-a="chatMenu" data-v="m3" role="button" aria-label="Chat-Menü">
                        <svg className="i " viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M7 10l5 5 5-5H7Z" />
                        </svg>
                      </span>
                    </span>
                  </span>
                </span>
              </button>
              <button className="row unread" data-a="open" data-v="einsatz" aria-current="false">
                <span className="av grp " style={{ "--ab": "#2C5F9E" }}>
                  <svg className="i " viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M16 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm-8 0a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm0 2c-2.3 0-7 1.2-7 3.5V19h14v-2.5C15 14.2 10.3 13 8 13Zm8 0h-1c1.2.8 2 2 2 3.5V19h6v-2.5c0-2.3-4.7-3.5-7-3.5Z" />
                  </svg>
                </span>
                <span className="body">
                  <span className="l">
                    <span className="nm xs">
                      {"Einsatzleitung"}
                    </span>
                    <span className="tm">
                      {"07:48"}
                    </span>
                  </span>
                  <span className="l">
                    <span className="pv xs ovf">
                      {"MA-4: Zwei Leute fehlen am Donnerstag. Ich melde mich, sobald ich Ersatz habe."}
                    </span>
                    <span className="ics">
                      <span className="badge " style={{ background: "var(--crit)" }}>
                        {"1"}
                      </span>
                      <span className="rowmenu" data-a="chatMenu" data-v="einsatz" role="button" aria-label="Chat-Menü">
                        <svg className="i " viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M7 10l5 5 5-5H7Z" />
                        </svg>
                      </span>
                    </span>
                  </span>
                </span>
              </button>
              <button className="row unread" data-a="open" data-v="bs014" aria-current="false">
                <span className="av grp " style={{ "--ab": "#B7832F" }}>
                  <svg className="i " viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12 3 2 12h3v8h5v-6h4v6h5v-8h3L12 3Z" />
                  </svg>
                </span>
                <span className="body">
                  <span className="l">
                    <span className="nm xs">
                      {"BS-014 Nordring"}
                    </span>
                    <span className="tm">
                      {"06:58"}
                    </span>
                  </span>
                  <span className="l">
                    <span className="pv xs">
                      {"MA-17: Signalhorn für Posten 2 fehlt noch."}
                    </span>
                    <span className="ics">
                      <span className="badge ">
                        {"1"}
                      </span>
                      <span className="rowmenu" data-a="chatMenu" data-v="bs014" role="button" aria-label="Chat-Menü">
                        <svg className="i " viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M7 10l5 5 5-5H7Z" />
                        </svg>
                      </span>
                    </span>
                  </span>
                </span>
              </button>
              <button className="row " data-a="open" data-v="g-unt" aria-current="false">
                <span className="av grp " style={{ "--ab": "#6b8fa3" }}>
                  <svg className="i " viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M16 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm-8 0a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm0 2c-2.3 0-7 1.2-7 3.5V19h14v-2.5C15 14.2 10.3 13 8 13Zm8 0h-1c1.2.8 2 2 2 3.5V19h6v-2.5c0-2.3-4.7-3.5-7-3.5Z" />
                  </svg>
                </span>
                <span className="body">
                  <span className="l">
                    <span className="nm xs">
                      {"Unterweisung Gleisbereich"}
                    </span>
                    <span className="tm">
                      {"Gestern"}
                    </span>
                  </span>
                  <span className="l">
                    <span className="pv xs">
                      <span style={{ color: "var(--tick)" }}>
                        <svg className="i " viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M17.4 6.6 16 5.2 8.6 12.6 10 14l7.4-7.4Zm4.2-1.4L10 16.8 5.4 12.2 4 13.6l6 6 13-13-1.4-1.4ZM.4 13.6l6 6 1.4-1.4-6-6-1.4 1.4Z" />
                        </svg>
                      </span>
                      {"Unterweisung: Arbeiten im Gleisbereich"}
                    </span>
                    <span className="ics">
                      <span className="rowmenu" data-a="chatMenu" data-v="g-unt" role="button" aria-label="Chat-Menü">
                        <svg className="i " viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M7 10l5 5 5-5H7Z" />
                        </svg>
                      </span>
                    </span>
                  </span>
                </span>
              </button>
              <button className="row " data-a="open" data-v="bs021" aria-current="false">
                <span className="av grp " style={{ "--ab": "#B7832F" }}>
                  <svg className="i " viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12 3 2 12h3v8h5v-6h4v6h5v-8h3L12 3Z" />
                  </svg>
                </span>
                <span className="body">
                  <span className="l">
                    <span className="nm xs">
                      {"BS-021 Hafenblock"}
                    </span>
                    <span className="tm">
                      {"Gestern"}
                    </span>
                  </span>
                  <span className="l">
                    <span className="pv xs ovf">
                      {"MA-7: Ab Mo., 16.11. seid ihr hier eingeplant. Baustelleneinrichtung ab 7 Uhr."}
                    </span>
                    <span className="ics">
                      <span className="rowmenu" data-a="chatMenu" data-v="bs021" role="button" aria-label="Chat-Menü">
                        <svg className="i " viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M7 10l5 5 5-5H7Z" />
                        </svg>
                      </span>
                    </span>
                  </span>
                </span>
              </button>
              <button className="row " data-a="open" data-v="m2" aria-current="false">
                <span className="av " style={{ "--ab": "#A8822F" }}>
                  {"M2"}
                </span>
                <span className="body">
                  <span className="l">
                    <span className="nm xs">
                      {"MA-2"}
                    </span>
                    <span className="tm">
                      {"04.11.2026"}
                    </span>
                  </span>
                  <span className="l">
                    <span className="pv xs ovf">
                      <span style={{ color: "var(--tick)" }}>
                        <svg className="i " viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M17.4 6.6 16 5.2 8.6 12.6 10 14l7.4-7.4Zm4.2-1.4L10 16.8 5.4 12.2 4 13.6l6 6 13-13-1.4-1.4ZM.4 13.6l6 6 1.4-1.4-6-6-1.4 1.4Z" />
                        </svg>
                      </span>
                      {"Kannst du mir die Fahrerliste für Donnerstag schicken?"}
                    </span>
                    <span className="ics">
                      <span className="rowmenu" data-a="chatMenu" data-v="m2" role="button" aria-label="Chat-Menü">
                        <svg className="i " viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M7 10l5 5 5-5H7Z" />
                        </svg>
                      </span>
                    </span>
                  </span>
                </span>
              </button>
              <button className="row " data-a="open" data-v="m1" aria-current="false">
                <span className="av " style={{ "--ab": "#ff8f6b" }}>
                  {"M1"}
                </span>
                <span className="body">
                  <span className="l">
                    <span className="nm xs">
                      {"MA-1"}
                    </span>
                    <span className="tm" />
                  </span>
                  <span className="l">
                    <span className="pv xs">
                      {"Im Büro bis 17 Uhr"}
                    </span>
                    <span className="ics">
                      <span className="rowmenu" data-a="chatMenu" data-v="m1" role="button" aria-label="Chat-Menü">
                        <svg className="i " viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M7 10l5 5 5-5H7Z" />
                        </svg>
                      </span>
                    </span>
                  </span>
                </span>
              </button>
              <button className="row " data-a="open" data-v="m4" aria-current="false">
                <span className="av " style={{ "--ab": "#D9AE54" }}>
                  {"M4"}
                </span>
                <span className="body">
                  <span className="l">
                    <span className="nm xs">
                      {"MA-4"}
                    </span>
                    <span className="tm" />
                  </span>
                  <span className="l">
                    <span className="pv xs">
                      {"In Besprechung"}
                    </span>
                    <span className="ics">
                      <span className="rowmenu" data-a="chatMenu" data-v="m4" role="button" aria-label="Chat-Menü">
                        <svg className="i " viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M7 10l5 5 5-5H7Z" />
                        </svg>
                      </span>
                    </span>
                  </span>
                </span>
              </button>
            </div>
            <nav className="mobnav">
              <button data-a="panel" data-v="chats" aria-current="true">
                <svg className="i " viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 3C6.5 3 2 6.9 2 11.7c0 2.4 1.1 4.6 3 6.2L4.2 21l3.9-1.6c1.2.4 2.5.6 3.9.6 5.5 0 10-3.9 10-8.7S17.5 3 12 3Zm0 15.4c-1.2 0-2.4-.2-3.5-.6l-.4-.2-2 .8.4-1.6-.5-.4C4.3 15.1 3.5 13.5 3.5 11.7 3.5 7.7 7.3 4.5 12 4.5s8.5 3.2 8.5 7.2-3.8 6.7-8.5 6.7Z" />
                </svg>
                {"Chats"}
                <span className="c">
                  {"5"}
                </span>
              </button>
              <button data-a="panel" data-v="post" aria-current="false">
                <svg className="i " viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M19 3H5a2 2 0 0 0-2 2v14c0 1.1.9 2 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2Zm0 12h-4a3 3 0 0 1-6 0H5V5h14v10Z" />
                </svg>
                {"Postfach"}
                <span className="c">
                  {"3"}
                </span>
              </button>
              <button data-a="panel" data-v="bell" aria-current="false">
                <svg className="i " viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 22a2.3 2.3 0 0 0 2.3-2.2H9.7A2.3 2.3 0 0 0 12 22Zm7-6.4V11c0-3.4-1.8-6.2-5-6.9V3.3a2 2 0 0 0-4 0v.8c-3.2.7-5 3.5-5 6.9v4.6l-2 2v1h18v-1l-2-2Zm-1.6 1H6.6v-5.7C6.6 8 9 5.6 12 5.6s5.4 2.4 5.4 5.3v5.7Z" />
                </svg>
                {"Mitteilungen"}
                <span className="c">
                  {"10"}
                </span>
              </button>
              <button data-a="panel" data-v="profile" aria-current="false">
                <svg className="i " viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm0 2c-2.7 0-8 1.3-8 4v2h16v-2c0-2.7-5.3-4-8-4Z" />
                </svg>
                {"Profil"}
              </button>
            </nav>
          </aside>
          {" "}
          <main className="chat" id="chat" aria-label="Gespräch">
            <header className="chead" id="chead">
              <button className="ib back" type="button" data-a="back" aria-label="Zurück">
                <svg className="i " viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 4l1.4 1.4L7.8 11H20v2H7.8l5.6 5.6L12 20l-8-8 8-8Z" />
                </svg>
              </button>
              <button type="button" className="who" data-a="right" data-v="info">
                <span className="av grp sm" style={{ "--ab": "#A8822F" }}>
                  <svg className="i " viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M16 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm-8 0a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm0 2c-2.3 0-7 1.2-7 3.5V19h14v-2.5C15 14.2 10.3 13 8 13Zm8 0h-1c1.2.8 2 2 2 3.5V19h6v-2.5c0-2.3-4.7-3.5-7-3.5Z" />
                  </svg>
                </span>
                <span style={{ minWidth: "0" }}>
                  <b className="xs">
                    {"Ganzes Team"}
                  </b>
                  <small className="xs ovf">
                    {"MA-1, MA-2, MA-3, MA-4, MA-5, MA-6, MA-7, MA-8, MA-9, MA-10, MA-11, MA-12, MA-21, MA-22, MA-23, MA-24, MA-25, MA-26, Du"}
                  </small>
                </span>
              </button>
              {" "}
              <button type="button" className="ib" data-a="right" data-v="search" aria-label="Suchen" title="Suchen">
                <svg className="i " viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M15.5 14h-.8l-.3-.3a6.5 6.5 0 1 0-.7.7l.3.3v.8l5 5 1.5-1.5-5-5Zm-6 0a4.5 4.5 0 1 1 0-9 4.5 4.5 0 0 1 0 9Z" />
                </svg>
              </button>
              <button type="button" className="ib" data-a="headMenu" aria-label="Menü" title="Menü">
                <svg className="i " viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx="12" cy="5" r="1.9" />
                  <circle cx="12" cy="12" r="1.9" />
                  <circle cx="12" cy="19" r="1.9" />
                </svg>
              </button>
            </header>
            <div id="pinned">
              <button className="pinbar" data-a="jump" data-v="x1">
                <svg className="i " viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M16 9V4h1V2H7v2h1v5c0 1.7-1.3 3-3 3v2h6v7l1 1 1-1v-7h6v-2c-1.7 0-3-1.3-3-3Z" />
                </svg>
                <span className="xs">
                  <b style={{ color: "var(--ink)", fontWeight: "500" }}>
                    {"MA-1:"}
                  </b>
                  {" Ab Montag gilt der neue Einsatzplan. Bitte alle bis Freitag lesen, Rückfragen gern hier."}
                </span>
              </button>
            </div>
            <div className="msgs" id="msgs" aria-live="polite" style={{ backgroundColor: "#F1EDE4", backgroundImage: "url(data:image/png;base64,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)" }}>
              <div className="sys">
                <svg className="i " viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M18 8h-1V6A5 5 0 0 0 7 6v2H6a2 2 0 0 0-2 2v10c0 1.1.9 2 2 2h12a2 2 0 0 0 2-2V10a2 2 0 0 0-2-2Zm-6 9a2 2 0 1 1 0-4 2 2 0 0 1 0 4Zm3.1-9H8.9V6a3.1 3.1 0 0 1 6.2 0v2Z" />
                </svg>
                {"Nur Mitglieder dieses Teams sehen diese Nachrichten. Alles, was hier geschrieben wird, sieht das ganze Dispo-Team."}
              </div>
              <div className="daypill">
                {"Montag"}
              </div>
              <div className="m  first has-r" data-m="x1">
                <span className="gav">
                  <span className="av xs" style={{ "--ab": "#ff8f6b" }}>
                    {"M1"}
                  </span>
                </span>
                <div className="bub  ">
                  <button type="button" className="chev" data-a="msgMenu" data-v="x1" aria-label="Nachrichtenmenü">
                    <svg className="i " viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M7 10l5 5 5-5H7Z" />
                    </svg>
                  </button>
                  <div className="sender" style={{ color: "#d35400" }}>
                    {"MA-1"}
                    <small>
                      {"Geschäftsführung"}
                    </small>
                  </div>
                  <div className="doc">
                    <span className="fi ">
                      {"PDF"}
                    </span>
                    <span>
                      <b className="xs ovf">
                        {"Einsatzplan_KW46.pdf"}
                      </b>
                      <small>
                        {"PDF · 412 kB"}
                      </small>
                    </span>
                    <span className="dl">
                      <svg className="i " viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M19 9h-4V3H9v6H5l7 7 7-7ZM5 18v2h14v-2H5Z" />
                      </svg>
                    </span>
                  </div>
                  <span className="txt">
                    {"Ab Montag gilt der neue Einsatzplan. Bitte alle bis Freitag lesen, Rückfragen gern hier."}
                  </span>
                  <span className="meta">
                    {"07:30"}
                  </span>
                  <div className="reacts">
                    <button type="button" data-a="react" data-v="x1|👍" title="MA-2, MA-3, MA-4">
                      {"👍"}
                    </button>
                    <button type="button" data-a="react" data-v="x1|✅" title="MA-9">
                      {"✅"}
                    </button>
                    <b>
                      {"4"}
                    </b>
                  </div>
                </div>
                <button type="button" className="react-btn" data-a="reactMenu" data-v="x1" aria-label="Reagieren">
                  <svg className="i " viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 18.3a8.3 8.3 0 1 1 0-16.6 8.3 8.3 0 0 1 0 16.6ZM8.6 11a1.4 1.4 0 1 0 0-2.8 1.4 1.4 0 0 0 0 2.8Zm6.8 0a1.4 1.4 0 1 0 0-2.8 1.4 1.4 0 0 0 0 2.8ZM12 17.3c2.3 0 4.3-1.5 5-3.6H7c.7 2.1 2.7 3.6 5 3.6Z" />
                  </svg>
                </button>
              </div>
              <div className="m  first " data-m="x2">
                <span className="gav">
                  <span className="av xs" style={{ "--ab": "#7b8cde" }}>
                    {"M9"}
                  </span>
                </span>
                <div className="bub  ">
                  <button type="button" className="chev" data-a="msgMenu" data-v="x2" aria-label="Nachrichtenmenü">
                    <svg className="i " viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M7 10l5 5 5-5H7Z" />
                    </svg>
                  </button>
                  <div className="sender" style={{ color: "#4E5D94" }}>
                    {"MA-9"}
                    <small>
                      {"Fuhrpark"}
                    </small>
                  </div>
                  <span className="txt">
                    {"Transporter 3 steht ab Mittwoch in der Werkstatt. Fahrten bitte mit mir abstimmen."}
                  </span>
                  <span className="meta">
                    {"11:02"}
                  </span>
                </div>
                <button type="button" className="react-btn" data-a="reactMenu" data-v="x2" aria-label="Reagieren">
                  <svg className="i " viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 18.3a8.3 8.3 0 1 1 0-16.6 8.3 8.3 0 0 1 0 16.6ZM8.6 11a1.4 1.4 0 1 0 0-2.8 1.4 1.4 0 0 0 0 2.8Zm6.8 0a1.4 1.4 0 1 0 0-2.8 1.4 1.4 0 0 0 0 2.8ZM12 17.3c2.3 0 4.3-1.5 5-3.6H7c.7 2.1 2.7 3.6 5 3.6Z" />
                  </svg>
                </button>
              </div>
              <div className="m me first has-r" data-m="x3">
                <div className="bub  ">
                  <button type="button" className="chev" data-a="msgMenu" data-v="x3" aria-label="Nachrichtenmenü">
                    <svg className="i " viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M7 10l5 5 5-5H7Z" />
                    </svg>
                  </button>
                  <span className="txt">
                    {"Danke! Ich plane Transporter 4 als Ersatz ein."}
                  </span>
                  <span className="meta">
                    {"11:10"}
                    <span className="read">
                      <svg className="i " viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M17.4 6.6 16 5.2 8.6 12.6 10 14l7.4-7.4Zm4.2-1.4L10 16.8 5.4 12.2 4 13.6l6 6 13-13-1.4-1.4ZM.4 13.6l6 6 1.4-1.4-6-6-1.4 1.4Z" />
                      </svg>
                    </span>
                  </span>
                  <div className="reacts">
                    <button type="button" data-a="react" data-v="x3|🙏" title="MA-9">
                      {"🙏"}
                    </button>
                  </div>
                </div>
                <button type="button" className="react-btn" data-a="reactMenu" data-v="x3" aria-label="Reagieren">
                  <svg className="i " viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 18.3a8.3 8.3 0 1 1 0-16.6 8.3 8.3 0 0 1 0 16.6ZM8.6 11a1.4 1.4 0 1 0 0-2.8 1.4 1.4 0 0 0 0 2.8Zm6.8 0a1.4 1.4 0 1 0 0-2.8 1.4 1.4 0 0 0 0 2.8ZM12 17.3c2.3 0 4.3-1.5 5-3.6H7c.7 2.1 2.7 3.6 5 3.6Z" />
                  </svg>
                </button>
              </div>
              <div className="daypill">
                {"Dienstag"}
              </div>
              <div className="m  first " data-m="x4">
                <span className="gav">
                  <span className="av xs" style={{ "--ab": "#9A7BB0" }}>
                    {"11"}
                  </span>
                </span>
                <div className="bub  ">
                  <button type="button" className="chev" data-a="msgMenu" data-v="x4" aria-label="Nachrichtenmenü">
                    <svg className="i " viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M7 10l5 5 5-5H7Z" />
                    </svg>
                  </button>
                  <div className="sender" style={{ color: "#a854b5" }}>
                    {"MA-11"}
                    <small>
                      {"Verwaltung"}
                    </small>
                  </div>
                  <div className="event">
                    <span className="cal">
                      <b>
                        {"NOV"}
                      </b>
                      <span>
                        {"14"}
                      </span>
                    </span>
                    <span className="t">
                      <b>
                        {"Sicherheitsunterweisung"}
                      </b>
                      <small>
                        {"Do., 14. Nov. · 07:00 Uhr · Halle 1"}
                      </small>
                      <br />
                      <small>
                        {"3 Zusagen"}
                      </small>
                    </span>
                  </div>
                  <span className="meta">
                    {"08:00"}
                  </span>
                  <div className="qr">
                    <button type="button" data-a="rsvp" data-v="x4">
                      {"Zusagen"}
                    </button>
                  </div>
                </div>
                <button type="button" className="react-btn" data-a="reactMenu" data-v="x4" aria-label="Reagieren">
                  <svg className="i " viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 18.3a8.3 8.3 0 1 1 0-16.6 8.3 8.3 0 0 1 0 16.6ZM8.6 11a1.4 1.4 0 1 0 0-2.8 1.4 1.4 0 0 0 0 2.8Zm6.8 0a1.4 1.4 0 1 0 0-2.8 1.4 1.4 0 0 0 0 2.8ZM12 17.3c2.3 0 4.3-1.5 5-3.6H7c.7 2.1 2.7 3.6 5 3.6Z" />
                  </svg>
                </button>
              </div>
              <div className="m   " data-m="x5">
                <span className="gav" />
                <div className="bub  ">
                  <button type="button" className="chev" data-a="msgMenu" data-v="x5" aria-label="Nachrichtenmenü">
                    <svg className="i " viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M7 10l5 5 5-5H7Z" />
                    </svg>
                  </button>
                  <div className="label">
                    <svg className="i " viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M22 5.7 17.4 1.9l-1.3 1.5 4.6 3.9L22 5.7ZM7.9 3.4 6.6 1.9 2 5.7l1.3 1.5 4.6-3.8ZM12.5 8H11v6l4.7 2.9.8-1.2-4-2.4V8ZM12 4a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 16a7 7 0 1 1 0-14 7 7 0 0 1 0 14Z" />
                    </svg>
                    {"Erinnerung"}
                  </div>
                  <span className="txt">
                    {"Bitte Abwesenheiten für Dezember bis 20.11. eintragen."}
                  </span>
                  <div className="subl">
                    <span className="due">
                      <svg className="i " viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16Zm.5-13H11v6l5.2 3.2.8-1.3-4.5-2.7V7Z" />
                      </svg>
                      {"Freitag"}
                    </span>
                  </div>
                  <span className="meta">
                    {"08:02"}
                  </span>
                  <div className="qr">
                    <button type="button" data-a="ack" data-v="x5">
                      <svg className="i " viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4L9 16.2Z" />
                      </svg>
                      {"Als erledigt markieren"}
                    </button>
                  </div>
                </div>
                <button type="button" className="react-btn" data-a="reactMenu" data-v="x5" aria-label="Reagieren">
                  <svg className="i " viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 18.3a8.3 8.3 0 1 1 0-16.6 8.3 8.3 0 0 1 0 16.6ZM8.6 11a1.4 1.4 0 1 0 0-2.8 1.4 1.4 0 0 0 0 2.8Zm6.8 0a1.4 1.4 0 1 0 0-2.8 1.4 1.4 0 0 0 0 2.8ZM12 17.3c2.3 0 4.3-1.5 5-3.6H7c.7 2.1 2.7 3.6 5 3.6Z" />
                  </svg>
                </button>
              </div>
              <div className="m  first " data-m="x6">
                <span className="gav">
                  <span className="av xs" style={{ "--ab": "#5f9ea0" }}>
                    {"M7"}
                  </span>
                </span>
                <div className="bub  ">
                  <button type="button" className="chev" data-a="msgMenu" data-v="x6" aria-label="Nachrichtenmenü">
                    <svg className="i " viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M7 10l5 5 5-5H7Z" />
                    </svg>
                  </button>
                  <div className="sender" style={{ color: "#3E6680" }}>
                    {"MA-7"}
                    <small>
                      {"Einsatzleitung"}
                    </small>
                  </div>
                  <span className="txt">
                    {"Begehung BS-040 verschiebt sich auf "}
                    <b>
                      {"14 Uhr"}
                    </b>
                    {"."}
                  </span>
                  <div className="subl">
                    <span>
                      <svg className="i " viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M12 3 2 12h3v8h5v-6h4v6h5v-8h3L12 3Z" />
                      </svg>
                      {"BS-040 Schulhaus"}
                    </span>
                  </div>
                  <span className="meta">
                    {"09:15"}
                  </span>
                </div>
                <button type="button" className="react-btn" data-a="reactMenu" data-v="x6" aria-label="Reagieren">
                  <svg className="i " viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 18.3a8.3 8.3 0 1 1 0-16.6 8.3 8.3 0 0 1 0 16.6ZM8.6 11a1.4 1.4 0 1 0 0-2.8 1.4 1.4 0 0 0 0 2.8Zm6.8 0a1.4 1.4 0 1 0 0-2.8 1.4 1.4 0 0 0 0 2.8ZM12 17.3c2.3 0 4.3-1.5 5-3.6H7c.7 2.1 2.7 3.6 5 3.6Z" />
                  </svg>
                </button>
              </div>
            </div>
            <button className="down" id="down" data-a="toBottom" aria-label="Nach unten" hidden>
              <svg className="i " viewBox="0 0 24 24" aria-hidden="true">
                <path d="M7.4 8.6 12 13.2l4.6-4.6L18 10l-6 6-6-6 1.4-1.4Z" />
              </svg>
            </button>
            {" "}
            <form className="comp" id="form" autoComplete="off">
              {" "}
              <div className="types" id="typeRow" role="group" aria-label="Art der Nachricht">
                <button type="button" data-a="setType" data-v="msg" aria-pressed="true">
                  <svg className="i " viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12 3C6.5 3 2 6.9 2 11.7c0 2.4 1.1 4.6 3 6.2L4.2 21l3.9-1.6c1.2.4 2.5.6 3.9.6 5.5 0 10-3.9 10-8.7S17.5 3 12 3Zm0 15.4c-1.2 0-2.4-.2-3.5-.6l-.4-.2-2 .8.4-1.6-.5-.4C4.3 15.1 3.5 13.5 3.5 11.7 3.5 7.7 7.3 4.5 12 4.5s8.5 3.2 8.5 7.2-3.8 6.7-8.5 6.7Z" />
                  </svg>
                  {"Nachricht"}
                </button>
                <button type="button" data-a="setType" data-v="q" aria-pressed="false">
                  <svg className="i " viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M11 18h2v-2h-2v2Zm1-16a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16Zm0-14a4 4 0 0 0-4 4h2a2 2 0 1 1 4 0c0 2-3 1.8-3 5h2c0-2.3 3-2.5 3-5a4 4 0 0 0-4-4Z" />
                  </svg>
                  {"Frage"}
                </button>
                <button type="button" data-a="setType" data-v="task" aria-pressed="false">
                  <svg className="i " viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M19 3H5a2 2 0 0 0-2 2v14c0 1.1.9 2 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2Zm-9 14-5-5 1.4-1.4 3.6 3.6 7.6-7.6L19 8l-9 9Z" />
                  </svg>
                  {"Aufgabe"}
                </button>
                <button type="button" data-a="setType" data-v="rec" aria-pressed="false">
                  <svg className="i " viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M2 21h4V9H2v12Zm20-11a2 2 0 0 0-2-2h-6.3l1-4.6v-.3c0-.4-.2-.8-.4-1.1L13.2 1 6.6 7.6c-.4.4-.6.9-.6 1.4v10c0 1.1.9 2 2 2h9c.8 0 1.5-.5 1.8-1.2l3-7.1.2-.7v-2Z" />
                  </svg>
                  {"Empfehlung"}
                </button>
                <button type="button" data-a="setType" data-v="ver" aria-pressed="false">
                  <svg className="i " viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12 3 2 12h3v8h5v-6h4v6h5v-8h3L12 3Z" />
                  </svg>
                  {"Verweis"}
                </button>
                <button type="button" data-a="setType" data-v="rem" aria-pressed="false">
                  <svg className="i " viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M22 5.7 17.4 1.9l-1.3 1.5 4.6 3.9L22 5.7ZM7.9 3.4 6.6 1.9 2 5.7l1.3 1.5 4.6-3.8ZM12.5 8H11v6l4.7 2.9.8-1.2-4-2.4V8ZM12 4a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 16a7 7 0 1 1 0-14 7 7 0 0 1 0 14Z" />
                  </svg>
                  {"Erinnerung"}
                </button>
                <button type="button" className="urgb" data-a="urgent" aria-pressed="false">
                  <svg className="i " viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M1 21h22L12 2 1 21Zm12-3h-2v-2h2v2Zm0-4h-2v-4h2v4Z" />
                  </svg>
                  {"Dringend"}
                </button>
              </div>
              {" "}
              <div className="cbar" id="replyBar" hidden />
              <div className="cbar" id="attBar" hidden />
              <div className="cbar mode" id="modeBar" hidden />
              {" "}
              <div className="crow" id="crow">
                {" "}
                <button type="button" className="ib" id="attBtn" data-a="attach" aria-expanded="false" aria-label="Anhängen" title="Anhängen">
                  <svg className="i " viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M19 11h-6V5h-2v6H5v2h6v6h2v-6h6v-2Z" />
                  </svg>
                </button>
                {" "}
                <button type="button" className="ib" id="emoBtn" data-a="emoji" aria-expanded="false" aria-label="Emoji" title="Emoji">
                  <svg className="i " viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 18.3a8.3 8.3 0 1 1 0-16.6 8.3 8.3 0 0 1 0 16.6ZM8.6 11a1.4 1.4 0 1 0 0-2.8 1.4 1.4 0 0 0 0 2.8Zm6.8 0a1.4 1.4 0 1 0 0-2.8 1.4 1.4 0 0 0 0 2.8ZM12 17.3c2.3 0 4.3-1.5 5-3.6H7c.7 2.1 2.7 3.6 5 3.6Z" />
                  </svg>
                </button>
                {" "}
                <div className="field">
                  <textarea id="text" rows="1" placeholder="Nachricht eingeben" aria-label="Nachricht" />
                </div>
                {" "}
                <div className="rec" id="recBar" hidden>
                  <button type="button" className="ib" data-a="recCancel" aria-label="Aufnahme verwerfen">
                    <svg className="i " viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M6 19c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V7H6v12ZM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4Z" />
                    </svg>
                  </button>
                  <span className="dot" />
                  <span className="t" id="recT">
                    {"0:00"}
                  </span>
                  <div className="wave" id="recWave" />
                </div>
                {" "}
                <button type="button" className="ib go" id="go" data-a="go" aria-label="Sprachnachricht aufnehmen">
                  <svg className="i " viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12 15a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v7a3 3 0 0 0 3 3Zm5.3-3a5.3 5.3 0 0 1-10.6 0H5a7 7 0 0 0 6 6.9V22h2v-3.1a7 7 0 0 0 6-6.9h-1.7Z" />
                  </svg>
                </button>
                {" "}
              </div>
              {" "}
              <div className="pop attach" id="attPop" hidden />
              <div className="pop emojis" id="emojiPop" hidden />
              <div className="pop mentions" id="mentionPop" hidden />
              {" "}
              <input type="file" id="file" hidden />
              <input type="file" id="photo" accept="image/*" hidden />
              <input type="file" id="cam" accept="image/*" capture="environment" hidden />
              {" "}
            </form>
          </main>
          {" "}
          <aside className="right" id="right" hidden />
          {" "}
        </div>
        {" "}
        <div className="phoneWrap" id="phoneWrap" hidden>
          <div className="device">
            <span className="hw a" />
            <span className="hw v1" />
            <span className="hw v2" />
            <span className="hw p" />
            <div className="phone" id="phone" />
          </div>
          <p className="phcap">
            {"MA-13 · Sakra auf BS-014. Über „Anträge & Belege“ gehen Leistungsnachweis, Tankbeleg und Anträge an die zuständige Stelle und kommen dort im gewohnten Bereich an."}
            <br />
            <button className="skip" data-a="w-skip">
              {"Demo: Zeit um 6 Std. vorspulen"}
            </button>
          </p>
        </div>
        {" "}
      </div>
      <div className="pushes" id="pushes" aria-live="polite" />
      <div className="modal" id="modal" hidden />
      <div className="menu" id="menu" hidden role="menu" />
      <div className="full" id="full" hidden />
    </div>
  );
}
