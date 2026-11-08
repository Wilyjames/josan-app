// AUTO — conversion brute de team.html#ma (coord/uebergabe), 1208×900,
// par scripts/maquette/html-zu-jsx.cjs onglet - · moment - · wurzel .shell.
// NE PAS ÉDITER À LA MAIN : relancer le script. Les données réelles se branchent ailleurs.
export default function TeamChatsBreitBrut() {
  return (
    <div className="mx-team mx-team-embed">
      <div className="mx-team-shell">
        <header className="mx-team-host">
          <b>
            {"Kommunikation"}
          </b>
          <nav aria-label="Kommunikation">
            <a href="#team" className="mx-team-on" aria-current="page">
              {"Team "}
              <span className="mx-team-n" id="navCount" />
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
          <div className="mx-team-viewsw" role="group" aria-label="Ansicht">
            <button data-a="view" data-v="dispo" aria-pressed="false">
              {"Dispo"}
            </button>
            <button data-a="view" data-v="ma" aria-pressed="true">
              {"Mitarbeiter-Handy"}
            </button>
          </div>
        </header>
        <div className="mx-team-app" id="app" data-view="thread" hidden>
          <nav className="mx-team-rail" id="rail" aria-label="Bereiche" />
          <aside className="mx-team-left" id="left" aria-label="Chats" />
          <main className="mx-team-chat" id="chat" aria-label="Gespräch" />
          <aside className="mx-team-right" id="right" hidden />
        </div>
        <div className="mx-team-phoneWrap" id="phoneWrap">
          <div className="mx-team-device">
            <span className="mx-team-hw mx-team-a" />
            <span className="mx-team-hw mx-team-v1" />
            <span className="mx-team-hw mx-team-v2" />
            <span className="mx-team-hw mx-team-p" />
            <div className="mx-team-phone" id="phone">
              <div className="mx-team-ph-sb">
                <b>
                  {"07:42"}
                </b>
                <span className="mx-team-isl" />
                <span className="mx-team-sbi">
                  <svg viewBox="0 0 18 12">
                    <rect x="0" y="8" width="3" height="4" rx="1" />
                    <rect x="5" y="5" width="3" height="7" rx="1" />
                    <rect x="10" y="2" width="3" height="10" rx="1" />
                    <rect x="15" y="0" width="3" height="12" rx="1" />
                  </svg>
                  <svg viewBox="0 0 26 12">
                    <rect x=".5" y=".5" width="22" height="11" rx="3" fill="none" stroke="currentColor" opacity=".45" />
                    <rect x="2" y="2" width="15" height="8" rx="1.6" />
                    <rect x="23.5" y="4" width="2" height="4" rx="1" opacity=".45" />
                  </svg>
                </span>
              </div>
              <div className="mx-team-wide2">
                <div className="mx-team-wl mx-team-has-fab">
                  <div className="mx-team-ph-top">
                    <b>
                      {"Team"}
                    </b>
                    <button className="mx-team-plusw mx-team-hdr" data-a="w-sheet" data-v="menu">
                      <span className="mx-team-plus">
                        <svg className="mx-team-i" viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M19 11h-6V5h-2v6H5v2h6v6h2v-6h6v-2Z" />
                        </svg>
                      </span>
                      {"Anträge & Belege"}
                    </button>
                  </div>
                  <nav className="mx-team-ph-nav mx-team-top">
                    <button data-a="w-tab" data-v="list" aria-current="true">
                      <svg className="mx-team-i" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M12 3C6.5 3 2 6.9 2 11.7c0 2.4 1.1 4.6 3 6.2L4.2 21l3.9-1.6c1.2.4 2.5.6 3.9.6 5.5 0 10-3.9 10-8.7S17.5 3 12 3Zm0 15.4c-1.2 0-2.4-.2-3.5-.6l-.4-.2-2 .8.4-1.6-.5-.4C4.3 15.1 3.5 13.5 3.5 11.7 3.5 7.7 7.3 4.5 12 4.5s8.5 3.2 8.5 7.2-3.8 6.7-8.5 6.7Z" />
                      </svg>
                      <span>
                        {"Chats"}
                      </span>
                      <span className="mx-team-c">
                        {"11"}
                      </span>
                    </button>
                    <button data-a="w-tab" data-v="todo" aria-current="false">
                      <svg className="mx-team-i" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M12 17.3 18.2 21l-1.6-7L22 9.2l-7.2-.6L12 2 9.2 8.6 2 9.2 7.5 14l-1.7 7L12 17.3Z" />
                      </svg>
                      <span>
                        {"Für dich"}
                      </span>
                      <span className="mx-team-c">
                        {"14"}
                      </span>
                    </button>
                    <button data-a="w-tab" data-v="bell" aria-current="false">
                      <svg className="mx-team-i" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M12 22a2.3 2.3 0 0 0 2.3-2.2H9.7A2.3 2.3 0 0 0 12 22Zm7-6.4V11c0-3.4-1.8-6.2-5-6.9V3.3a2 2 0 0 0-4 0v.8c-3.2.7-5 3.5-5 6.9v4.6l-2 2v1h18v-1l-2-2Zm-1.6 1H6.6v-5.7C6.6 8 9 5.6 12 5.6s5.4 2.4 5.4 5.3v5.7Z" />
                      </svg>
                      <span>
                        {"Mitteilungen"}
                      </span>
                      <span className="mx-team-c">
                        {"20"}
                      </span>
                    </button>
                  </nav>
                  <div className="mx-team-list">
                    <div className="mx-team-ph-note">
                      <svg className="mx-team-i" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M12 22a2.3 2.3 0 0 0 2.3-2.2H9.7A2.3 2.3 0 0 0 12 22Zm7-6.4V11c0-3.4-1.8-6.2-5-6.9V3.3a2 2 0 0 0-4 0v.8c-3.2.7-5 3.5-5 6.9v4.6l-2 2v1h18v-1l-2-2Zm-1.6 1H6.6v-5.7C6.6 8 9 5.6 12 5.6s5.4 2.4 5.4 5.3v5.7Z" />
                      </svg>
                      <span>
                        <b className="mx-team-xs">
                          {"Benachrichtigungen aus"}
                        </b>
                        <small className="mx-team-xs">
                          {"Damit du nichts verpasst"}
                        </small>
                      </span>
                      <button data-a="w-enable">
                        {"Einschalten"}
                      </button>
                      <button className="mx-team-ib" data-a="w-later" aria-label="Später">
                        <svg className="mx-team-i" viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M19 6.4 17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19l5.6-5.6 5.6 5.6 1.4-1.4-5.6-5.6L19 6.4Z" />
                        </svg>
                      </button>
                    </div>
                    <div className="mx-team-ph-hero">
                      <button className="mx-team-hm" data-a="w-open" data-v="bs014">
                        <small>
                          {"Heute · 07:00–16:00"}
                        </small>
                        <b>
                          {"BS-014 Nordring"}
                        </b>
                        <span>
                          {"Sakra · Gleis 3"}
                        </span>
                        <svg className="mx-team-i mx-team-wm" viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M12 3 2 12h3v8h5v-6h4v6h5v-8h3L12 3Z" />
                        </svg>
                      </button>
                      <div className="mx-team-hc">
                        <button className="mx-team-go" data-a="w-checkin">
                          <svg className="mx-team-i" viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M12 3 2 12h3v8h5v-6h4v6h5v-8h3L12 3Z" />
                          </svg>
                          {"Ich bin da"}
                        </button>
                        <button data-a="w-open" data-v="bs014">
                          <svg className="mx-team-i" viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M12 3C6.5 3 2 6.9 2 11.7c0 2.4 1.1 4.6 3 6.2L4.2 21l3.9-1.6c1.2.4 2.5.6 3.9.6 5.5 0 10-3.9 10-8.7S17.5 3 12 3Zm0 15.4c-1.2 0-2.4-.2-3.5-.6l-.4-.2-2 .8.4-1.6-.5-.4C4.3 15.1 3.5 13.5 3.5 11.7 3.5 7.7 7.3 4.5 12 4.5s8.5 3.2 8.5 7.2-3.8 6.7-8.5 6.7Z" />
                          </svg>
                          {"Chat"}
                        </button>
                      </div>
                      <button className="mx-team-hf" data-a="w-tab" data-v="todo">
                        <span>
                          {"13"}
                        </span>
                        {"offene Punkte"}
                        <i className="mx-team-hcrit">
                          {"4 überfällig"}
                        </i>
                        <em>
                          {"›"}
                        </em>
                      </button>
                    </div>
                    <button className="mx-team-arch-r" data-a="w-tab" data-v="archive">
                      <svg className="mx-team-i" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="m20.5 5.2-1.4-1.7c-.3-.3-.7-.5-1.1-.5H6c-.5 0-.9.2-1.2.5L3.5 5.2c-.3.4-.5.8-.5 1.3V19c0 1.1.9 2 2 2h14a2 2 0 0 0 2-2V6.5c0-.5-.2-.9-.5-1.3ZM12 17.5 6.5 12H10v-2h4v2h3.5L12 17.5ZM5.1 5l.8-1h12l.9 1H5.1Z" />
                      </svg>
                      <span className="mx-team-grow">
                        {"Archiviert"}
                      </span>
                      <small>
                        {"2"}
                      </small>
                    </button>
                    <button className="mx-team-row mx-team-unread" data-a="w-open" data-v="bs014">
                      <span className="mx-team-av mx-team-grp" style={{ "--ab": "var(--mx-team-flaeche-95)" }}>
                        <svg className="mx-team-i" viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M12 3 2 12h3v8h5v-6h4v6h5v-8h3L12 3Z" />
                        </svg>
                      </span>
                      <span className="mx-team-body">
                        <span className="mx-team-l">
                          <span className="mx-team-nm mx-team-xs">
                            {"BS-014 Nordring"}
                          </span>
                          <span className="mx-team-tm">
                            {"06:58"}
                          </span>
                        </span>
                        <span className="mx-team-l">
                          <span className="mx-team-pv mx-team-xs">
                            {"MA-17: Signalhorn für Posten 2 fehlt noch."}
                          </span>
                          <span className="mx-team-badge">
                            {"1"}
                          </span>
                        </span>
                      </span>
                    </button>
                    <button className="mx-team-row mx-team-unread" data-a="w-open" data-v="alle">
                      <span className="mx-team-av mx-team-grp" style={{ "--ab": "var(--mx-team-fest-120)" }}>
                        <svg className="mx-team-i" viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M18 11v2h4v-2h-4Zm-2 6.6c1 .7 2.2 1.6 3.2 2.4.4-.5.8-1.1 1.2-1.6-1-.8-2.3-1.7-3.2-2.4-.4.5-.8 1.1-1.2 1.6ZM20.4 5.6 19.2 4c-1 .8-2.3 1.7-3.2 2.4.4.5.8 1.1 1.2 1.6.9-.7 2.2-1.6 3.2-2.4ZM4 9a2 2 0 0 0-2 2v2a2 2 0 0 0 2 2h1v4h2v-4h1l5 3V6L8 9H4Zm11.5 3c0-1.3-.6-2.5-1.5-3.4v6.7c.9-.8 1.5-2 1.5-3.3Z" />
                        </svg>
                      </span>
                      <span className="mx-team-body">
                        <span className="mx-team-l">
                          <span className="mx-team-nm mx-team-xs">
                            {"Alle Mitarbeiter"}
                          </span>
                          <span className="mx-team-tm">
                            {"06:24"}
                          </span>
                        </span>
                        <span className="mx-team-l">
                          <span className="mx-team-pv mx-team-xs mx-team-ovf">
                            <span style={{ color: "var(--tick)" }}>
                              <svg className="mx-team-i" viewBox="0 0 24 24" aria-hidden="true">
                                <path d="M17.4 6.6 16 5.2 8.6 12.6 10 14l7.4-7.4Zm4.2-1.4L10 16.8 5.4 12.2 4 13.6l6 6 13-13-1.4-1.4ZM.4 13.6l6 6 1.4-1.4-6-6-1.4 1.4Z" />
                              </svg>
                            </span>
                            {"Verstanden, gebe ich an meine Kolonne weiter."}
                          </span>
                          <span className="mx-team-badge" style={{ background: "var(--crit)" }}>
                            {"1"}
                          </span>
                        </span>
                      </span>
                    </button>
                    <button className="mx-team-row mx-team-unread" data-a="w-open" data-v="g-unt">
                      <span className="mx-team-av mx-team-grp" style={{ "--ab": "var(--mx-team-fest-121)" }}>
                        <svg className="mx-team-i" viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M16 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm-8 0a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm0 2c-2.3 0-7 1.2-7 3.5V19h14v-2.5C15 14.2 10.3 13 8 13Zm8 0h-1c1.2.8 2 2 2 3.5V19h6v-2.5c0-2.3-4.7-3.5-7-3.5Z" />
                        </svg>
                      </span>
                      <span className="mx-team-body">
                        <span className="mx-team-l">
                          <span className="mx-team-nm mx-team-xs">
                            {"Unterweisung Gleisbereich"}
                          </span>
                          <span className="mx-team-tm">
                            {"Gestern"}
                          </span>
                        </span>
                        <span className="mx-team-l">
                          <span className="mx-team-pv mx-team-xs mx-team-ovf">
                            {"Disposition: Unterweisung: Arbeiten im Gleisbereich"}
                          </span>
                          <span className="mx-team-badge">
                            {"2"}
                          </span>
                        </span>
                      </span>
                    </button>
                    <button className="mx-team-row" data-a="w-open" data-v="bs021">
                      <span className="mx-team-av mx-team-grp" style={{ "--ab": "var(--mx-team-flaeche-95)" }}>
                        <svg className="mx-team-i" viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M12 3 2 12h3v8h5v-6h4v6h5v-8h3L12 3Z" />
                        </svg>
                      </span>
                      <span className="mx-team-body">
                        <span className="mx-team-l">
                          <span className="mx-team-nm mx-team-xs">
                            {"BS-021 Hafenblock"}
                          </span>
                          <span className="mx-team-tm">
                            {"Gestern"}
                          </span>
                        </span>
                        <span className="mx-team-l">
                          <span className="mx-team-pv mx-team-xs mx-team-ovf">
                            {"MA-7: Ab Mo., 16.11. seid ihr hier eingeplant. Baustelleneinrichtung ab 7 Uhr."}
                          </span>
                        </span>
                      </span>
                    </button>
                    <button className="mx-team-row mx-team-unread" data-a="w-open" data-v="abt-ln">
                      <span className="mx-team-av mx-team-soft" style={{ "--h": "var(--mx-team-fest-122)" }}>
                        {"LN"}
                      </span>
                      <span className="mx-team-body">
                        <span className="mx-team-l">
                          <span className="mx-team-nm mx-team-xs">
                            {"LN-Management"}
                          </span>
                          <span className="mx-team-tm">
                            {"Gestern"}
                          </span>
                        </span>
                        <span className="mx-team-l">
                          <span className="mx-team-pv mx-team-xs mx-team-ovf">
                            {"Leistungsnachweis abgelehnt: BS-014 Nordring · Fr., 06.11. · Grund: Unterschrift fehlt"}
                          </span>
                          <span className="mx-team-badge">
                            {"1"}
                          </span>
                        </span>
                      </span>
                    </button>
                    <button className="mx-team-row mx-team-unread" data-a="w-open" data-v="m13">
                      <span className="mx-team-av mx-team-soft" style={{ "--h": "var(--mx-team-flaeche-43)" }}>
                        {"DI"}
                      </span>
                      <span className="mx-team-body">
                        <span className="mx-team-l">
                          <span className="mx-team-nm mx-team-xs">
                            {"Disposition"}
                          </span>
                          <span className="mx-team-tm">
                            {"07:10"}
                          </span>
                        </span>
                        <span className="mx-team-l">
                          <span className="mx-team-pv mx-team-xs">
                            {"Verfügbarkeit für KW 47 melden"}
                          </span>
                          <span className="mx-team-badge">
                            {"6"}
                          </span>
                        </span>
                      </span>
                    </button>
                    <button className="mx-team-row mx-team-unread" data-a="w-open" data-v="sakra">
                      <span className="mx-team-av mx-team-grp" style={{ "--ab": "var(--mx-team-fest-123)" }}>
                        <svg className="mx-team-i" viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M12 1 3 5v6c0 5.6 3.8 10.7 9 12 5.2-1.3 9-6.4 9-12V5l-9-4Zm-2 16-4-4 1.4-1.4 2.6 2.6 6.6-6.6L18 9l-8 8Z" />
                        </svg>
                      </span>
                      <span className="mx-team-body">
                        <span className="mx-team-l">
                          <span className="mx-team-nm mx-team-xs">
                            {"Sakra-Kanal"}
                          </span>
                          <span className="mx-team-tm">
                            {"08:20"}
                          </span>
                        </span>
                        <span className="mx-team-l">
                          <span className="mx-team-pv mx-team-xs">
                            {"MA-20: BS-033 ist hochgeladen."}
                          </span>
                          <span className="mx-team-badge">
                            {"2"}
                          </span>
                        </span>
                      </span>
                    </button>
                    <button className="mx-team-row mx-team-unread" data-a="w-open" data-v="abt-kraft">
                      <span className="mx-team-av mx-team-soft" style={{ "--h": "var(--mx-team-fest-124)" }}>
                        {"KR"}
                      </span>
                      <span className="mx-team-body">
                        <span className="mx-team-l">
                          <span className="mx-team-nm mx-team-xs">
                            {"Kraftstoff"}
                          </span>
                          <span className="mx-team-tm">
                            {"08:01"}
                          </span>
                        </span>
                        <span className="mx-team-l">
                          <span className="mx-team-pv mx-team-xs">
                            {"Tankbeleg fehlt noch: KA-121 · Werkstatt"}
                          </span>
                          <span className="mx-team-badge">
                            {"2"}
                          </span>
                        </span>
                      </span>
                    </button>
                    <button className="mx-team-row mx-team-unread" data-a="w-open" data-v="qm">
                      <span className="mx-team-av mx-team-soft" style={{ "--h": "var(--mx-team-fest-125)" }}>
                        {"QU"}
                      </span>
                      <span className="mx-team-body">
                        <span className="mx-team-l">
                          <span className="mx-team-nm mx-team-xs">
                            {"Qualitätsstelle"}
                          </span>
                          <span className="mx-team-tm">
                            {"07:12"}
                          </span>
                        </span>
                        <span className="mx-team-l">
                          <span className="mx-team-pv mx-team-xs mx-team-ovf">
                            {"Deine Erklärung ist gefragt: Abweichung auf BS-014"}
                          </span>
                          <span className="mx-team-badge">
                            {"1"}
                          </span>
                        </span>
                      </span>
                    </button>
                    <button className="mx-team-row mx-team-unread" data-a="w-open" data-v="brett">
                      <span className="mx-team-av mx-team-grp" style={{ "--ab": "var(--mx-team-fest-123)" }}>
                        <svg className="mx-team-i" viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M16 9V4h1V2H7v2h1v5c0 1.7-1.3 3-3 3v2h6v7l1 1 1-1v-7h6v-2c-1.7 0-3-1.3-3-3Z" />
                        </svg>
                      </span>
                      <span className="mx-team-body">
                        <span className="mx-team-l">
                          <span className="mx-team-nm mx-team-xs">
                            {"Schwarzes Brett"}
                          </span>
                          <span className="mx-team-tm">
                            {"07:30"}
                          </span>
                        </span>
                        <span className="mx-team-l">
                          <span className="mx-team-pv mx-team-xs mx-team-ovf">
                            {"MA-1: Aushang: Neue Sicherheitsunterweisung Arbeiten im Gleisbereich. Bitte lesen und bestätigen."}
                          </span>
                          <span className="mx-team-badge">
                            {"1"}
                          </span>
                        </span>
                      </span>
                    </button>
                    <button className="mx-team-row mx-team-unread" data-a="w-open" data-v="abt-einsatz">
                      <span className="mx-team-av mx-team-soft" style={{ "--h": "var(--mx-team-fest-126)" }}>
                        {"EI"}
                      </span>
                      <span className="mx-team-body">
                        <span className="mx-team-l">
                          <span className="mx-team-nm mx-team-xs">
                            {"Einsatzleitung"}
                          </span>
                          <span className="mx-team-tm">
                            {"07:05"}
                          </span>
                        </span>
                        <span className="mx-team-l">
                          <span className="mx-team-pv mx-team-xs mx-team-ovf">
                            {"Stellungnahme erbeten: Fr., 06.11. · BS-014 Nordring · Verspätung"}
                          </span>
                          <span className="mx-team-badge">
                            {"1"}
                          </span>
                        </span>
                      </span>
                    </button>
                    <button className="mx-team-row mx-team-unread" data-a="w-open" data-v="abt-lager">
                      <span className="mx-team-av mx-team-soft" style={{ "--h": "var(--mx-team-fest-127)" }}>
                        {"MA"}
                      </span>
                      <span className="mx-team-body">
                        <span className="mx-team-l">
                          <span className="mx-team-nm mx-team-xs">
                            {"Materialwirtschaft"}
                          </span>
                          <span className="mx-team-tm">
                            {"07:20"}
                          </span>
                        </span>
                        <span className="mx-team-l">
                          <span className="mx-team-pv mx-team-xs mx-team-ovf">
                            {"Material-Rückgabe: 4 Absperrgitter von BS-007 bitte bis Fr., 13.11. zurückgeben"}
                          </span>
                          <span className="mx-team-badge">
                            {"2"}
                          </span>
                        </span>
                      </span>
                    </button>
                    <button className="mx-team-row" data-a="w-open" data-v="abt-pers">
                      <span className="mx-team-av mx-team-soft" style={{ "--h": "var(--mx-team-fest-128)" }}>
                        {"VE"}
                      </span>
                      <span className="mx-team-body">
                        <span className="mx-team-l">
                          <span className="mx-team-nm mx-team-xs">
                            {"Verwaltung"}
                          </span>
                          <span className="mx-team-tm">
                            {"Montag"}
                          </span>
                        </span>
                        <span className="mx-team-l">
                          <span className="mx-team-pv mx-team-xs mx-team-ovf">
                            {"✅ Dein Urlaub 19.11.–20.11.2026 ist genehmigt. 2 Tage vom Urlaubskonto abgebucht, Rest 11 Tage."}
                          </span>
                        </span>
                      </span>
                    </button>
                  </div>
                  <button className="mx-team-newfab" data-a="w-sheet" data-v="neu" aria-label="Neue Nachricht" title="Neue Nachricht" style={{ bottom: "16px" }}>
                    <svg className="mx-team-i" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M19 3H5a2 2 0 0 0-2 2v16l4-4h12a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2Zm-2 8h-4v4h-2v-4H7V9h4V5h2v4h4v2Z" />
                    </svg>
                  </button>
                </div>
                <div className="mx-team-wr">
                  <div className="mx-team-wempty">
                    <span className="mx-team-sh-ic" style={{ "--c": "var(--mx-team-flaeche-98)" }}>
                      <svg className="mx-team-i" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M12 3C6.5 3 2 6.9 2 11.7c0 2.4 1.1 4.6 3 6.2L4.2 21l3.9-1.6c1.2.4 2.5.6 3.9.6 5.5 0 10-3.9 10-8.7S17.5 3 12 3Zm0 15.4c-1.2 0-2.4-.2-3.5-.6l-.4-.2-2 .8.4-1.6-.5-.4C4.3 15.1 3.5 13.5 3.5 11.7 3.5 7.7 7.3 4.5 12 4.5s8.5 3.2 8.5 7.2-3.8 6.7-8.5 6.7Z" />
                      </svg>
                    </span>
                    <b>
                      {"Wähle einen Chat"}
                    </b>
                    <small>
                      {"Baustellen, Abteilungen und Kanäle. Mit ＋ Anträge & Belege gehen Anträge, Belege und Nachweise direkt an die richtige Abteilung."}
                    </small>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <p className="mx-team-phcap">
            {"MA-13 · Sakra auf BS-014. Über „Anträge & Belege“ gehen Leistungsnachweis, Tankbeleg und Anträge an die zuständige Stelle und kommen dort im gewohnten Bereich an."}
            <br />
            <button className="mx-team-skip" data-a="w-skip">
              {"Demo: Zeit um 6 Std. vorspulen"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
