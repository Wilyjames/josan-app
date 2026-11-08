// AUTO — conversion brute de team.html#ma (coord/uebergabe), 390×844,
// par scripts/maquette/html-zu-jsx.cjs onglet - · moment - · wurzel .shell · klicks ["[data-a=\"w-tab\"][data-v=\"todo\"]"].
// NE PAS ÉDITER À LA MAIN : relancer le script. Les données réelles se branchent ailleurs.
export default function TeamFuerDichBrut() {
  return (
    <div className="mtm tm-embed">
      <div className="tm-shell">
        <header className="tm-host">
          <b>
            {"Kommunikation"}
          </b>
          <nav aria-label="Kommunikation">
            <a href="#team" className="tm-on" aria-current="page">
              {"Team "}
              <span className="tm-n" id="navCount" />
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
          <div className="tm-viewsw" role="group" aria-label="Ansicht">
            <button data-a="view" data-v="dispo" aria-pressed="false">
              {"Dispo"}
            </button>
            <button data-a="view" data-v="ma" aria-pressed="true">
              {"Mitarbeiter-Handy"}
            </button>
          </div>
        </header>
        <div className="tm-app" id="app" data-view="list" hidden>
          <nav className="tm-rail" id="rail" aria-label="Bereiche" />
          <aside className="tm-left" id="left" aria-label="Chats" />
          <main className="tm-chat" id="chat" aria-label="Gespräch" />
          <aside className="tm-right" id="right" hidden />
        </div>
        <div className="tm-phoneWrap" id="phoneWrap">
          <div className="tm-device">
            <span className="tm-hw tm-a" />
            <span className="tm-hw tm-v1" />
            <span className="tm-hw tm-v2" />
            <span className="tm-hw tm-p" />
            <div className="tm-phone tm-has-fab" id="phone">
              <div className="tm-ph-sb">
                <b>
                  {"07:42"}
                </b>
                <span className="tm-isl" />
                <span className="tm-sbi">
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
              <div className="tm-ph-top">
                <b>
                  {"Für dich"}
                </b>
                <button className="tm-plusw tm-hdr" data-a="w-sheet" data-v="menu">
                  <span className="tm-plus">
                    <svg className="tm-i" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M19 11h-6V5h-2v6H5v2h6v6h2v-6h6v-2Z" />
                    </svg>
                  </span>
                  {"Anträge & Belege"}
                </button>
              </div>
              <nav className="tm-ph-nav tm-top">
                <button data-a="w-tab" data-v="list" aria-current="false">
                  <svg className="tm-i" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12 3C6.5 3 2 6.9 2 11.7c0 2.4 1.1 4.6 3 6.2L4.2 21l3.9-1.6c1.2.4 2.5.6 3.9.6 5.5 0 10-3.9 10-8.7S17.5 3 12 3Zm0 15.4c-1.2 0-2.4-.2-3.5-.6l-.4-.2-2 .8.4-1.6-.5-.4C4.3 15.1 3.5 13.5 3.5 11.7 3.5 7.7 7.3 4.5 12 4.5s8.5 3.2 8.5 7.2-3.8 6.7-8.5 6.7Z" />
                  </svg>
                  <span>
                    {"Chats"}
                  </span>
                  <span className="tm-c">
                    {"11"}
                  </span>
                </button>
                <button data-a="w-tab" data-v="todo" aria-current="true">
                  <svg className="tm-i" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12 17.3 18.2 21l-1.6-7L22 9.2l-7.2-.6L12 2 9.2 8.6 2 9.2 7.5 14l-1.7 7L12 17.3Z" />
                  </svg>
                  <span>
                    {"Für dich"}
                  </span>
                  <span className="tm-c">
                    {"14"}
                  </span>
                </button>
                <button data-a="w-tab" data-v="bell" aria-current="false">
                  <svg className="tm-i" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12 22a2.3 2.3 0 0 0 2.3-2.2H9.7A2.3 2.3 0 0 0 12 22Zm7-6.4V11c0-3.4-1.8-6.2-5-6.9V3.3a2 2 0 0 0-4 0v.8c-3.2.7-5 3.5-5 6.9v4.6l-2 2v1h18v-1l-2-2Zm-1.6 1H6.6v-5.7C6.6 8 9 5.6 12 5.6s5.4 2.4 5.4 5.3v5.7Z" />
                  </svg>
                  <span>
                    {"Mitteilungen"}
                  </span>
                  <span className="tm-c">
                    {"20"}
                  </span>
                </button>
              </nav>
              <div className="tm-list">
                <div className="tm-ph-seg" role="tablist">
                  <button role="tab" data-a="w-seg2" data-v="open" aria-selected="true">
                    {"Offen · 13"}
                  </button>
                  <button role="tab" data-a="w-seg2" data-v="sent" aria-selected="false">
                    {"Gesendet · 1"}
                  </button>
                </div>
                <div className="tm-ph-sec">
                  {"TAUSCH-ANFRAGEN AN MICH (1)"}
                </div>
                <div className="tm-tq-card">
                  <b>
                    {"🔄 MA-16"}
                  </b>
                  <small>
                    {"Mi., 11.11. · BS-021 Hafenblock · 07:00–15:30"}
                  </small>
                  <div className="tm-tq-g">
                    {"Arzttermin am Vormittag"}
                  </div>
                  <div className="tm-tq-hint">
                    {"Es ist deine Schicht, die sich ändern würde — ohne deine Zusage passiert nichts."}
                  </div>
                  <div className="tm-ph-big tm-two">
                    <button className="tm-pri" data-a="w-tja" data-v="a9">
                      {"✓ Ich tausche mit dir"}
                    </button>
                    <button data-a="w-mini" data-v="tnein|a9">
                      {"✕ Geht bei mir nicht"}
                    </button>
                  </div>
                </div>
                <div className="tm-ph-sec tm-red">
                  {"Dringend"}
                </div>
                <button className="tm-t-row" data-a="w-form" data-v="ln|x39">
                  <span className="tm-sh-ic" style={{ "--c": "#e68a00" }}>
                    <svg className="tm-i" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6Zm2 16H8v-2h8v2Zm0-4H8v-2h8v2Zm-3-5V3.5L18.5 9H13Z" />
                    </svg>
                  </span>
                  <span className="tm-grow">
                    <b>
                      {"Leistungsnachweis fehlt"}
                    </b>
                    <small className="tm-xs">
                      {"BS-021 Hafenblock · Di., 03.11."}
                    </small>
                  </span>
                  <span className="tm-dp tm-crit">
                    {"Überfällig"}
                  </span>
                </button>
                <button className="tm-t-row" data-a="w-form" data-v="ln|x32">
                  <span className="tm-sh-ic" style={{ "--c": "#e68a00" }}>
                    <svg className="tm-i" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6Zm2 16H8v-2h8v2Zm0-4H8v-2h8v2Zm-3-5V3.5L18.5 9H13Z" />
                    </svg>
                  </span>
                  <span className="tm-grow">
                    <b>
                      {"LN abgelehnt · bitte korrigieren"}
                    </b>
                    <small className="tm-xs tm-ovf">
                      {"BS-014 Nordring · Fr., 06.11. · A-2291"}
                    </small>
                  </span>
                  <span className="tm-dp tm-crit">
                    {"Überfällig"}
                  </span>
                </button>
                <button className="tm-t-row" data-a="w-form" data-v="tank|x33">
                  <span className="tm-sh-ic" style={{ "--c": "#e68a00" }}>
                    <svg className="tm-i" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="m19.8 7.2-3.7-3.7L15 4.6l2.1 2.1A2.5 2.5 0 0 0 18 11.5c.4 0 .7-.1 1-.2v7.2a1 1 0 0 1-2 0V14a2 2 0 0 0-2-2h-1V5a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v16h10v-7.5h1.5v5a2.5 2.5 0 0 0 5 0V9c0-.7-.3-1.3-.7-1.8ZM12 10H6V5h6v5Zm6 0a1 1 0 1 1 0-2 1 1 0 0 1 0 2Z" />
                    </svg>
                  </span>
                  <span className="tm-grow">
                    <b>
                      {"Tankbeleg seit einer Woche offen"}
                    </b>
                    <small className="tm-xs tm-ovf">
                      {"KA-118 · 68,40 € gesendet am Mo., 02.11."}
                    </small>
                  </span>
                  <span className="tm-dp tm-crit">
                    {"Überfällig"}
                  </span>
                </button>
                <button className="tm-t-row" data-a="w-form" data-v="tank|x34">
                  <span className="tm-sh-ic" style={{ "--c": "#e68a00" }}>
                    <svg className="tm-i" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="m19.8 7.2-3.7-3.7L15 4.6l2.1 2.1A2.5 2.5 0 0 0 18 11.5c.4 0 .7-.1 1-.2v7.2a1 1 0 0 1-2 0V14a2 2 0 0 0-2-2h-1V5a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v16h10v-7.5h1.5v5a2.5 2.5 0 0 0 5 0V9c0-.7-.3-1.3-.7-1.8ZM12 10H6V5h6v5Zm6 0a1 1 0 1 1 0-2 1 1 0 0 1 0 2Z" />
                    </svg>
                  </span>
                  <span className="tm-grow">
                    <b>
                      {"Tankbeleg fehlt noch"}
                    </b>
                    <small className="tm-xs tm-ovf">
                      {"KA-121 · Werkstatt · 42,00 € gesendet am Fr., 06.11."}
                    </small>
                  </span>
                  <span className="tm-dp tm-crit">
                    {"Überfällig"}
                  </span>
                </button>
                <button className="tm-t-row" data-a="w-open" data-v="m13">
                  <span className="tm-sh-ic" style={{ "--c": "#1f7aec" }}>
                    <svg className="tm-i" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M19 4h-1V2h-2v2H8V2H6v2H5a2 2 0 0 0-2 2v14c0 1.1.9 2 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2Zm0 16H5V9h14v11ZM7 11h5v5H7z" />
                    </svg>
                  </span>
                  <span className="tm-grow">
                    <b>
                      {"Schicht bestätigen · geändert"}
                    </b>
                    <small className="tm-xs tm-ovf">
                      {"Mi., 11.11. · 06:30–15:00 (vorher 07:00–15:30)"}
                    </small>
                  </span>
                  <span className="tm-dp tm-hot">
                    {"in 4 Std."}
                  </span>
                </button>
                <div className="tm-ph-sec">
                  {"Heute & morgen"}
                </div>
                <button className="tm-t-row" data-a="w-open" data-v="m13">
                  <span className="tm-sh-ic" style={{ "--c": "#00a884" }}>
                    <svg className="tm-i" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M19 3H5a2 2 0 0 0-2 2v14c0 1.1.9 2 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2Zm-9 14-5-5 1.4-1.4 3.6 3.6 7.6-7.6L19 8l-9 9Z" />
                    </svg>
                  </span>
                  <span className="tm-grow">
                    <b>
                      {"Bitte die Betra fotografieren und hier schicken."}
                    </b>
                    <small className="tm-xs">
                      {"Von Disposition · Disposition"}
                    </small>
                  </span>
                  <span className="tm-dp tm-warm">
                    {"heute 17:00"}
                  </span>
                </button>
                <button className="tm-t-row" data-a="w-open" data-v="m13">
                  <span className="tm-sh-ic" style={{ "--c": "#008069" }}>
                    <svg className="tm-i" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M19 4h-1V2h-2v2H8V2H6v2H5a2 2 0 0 0-2 2v14c0 1.1.9 2 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2Zm0 16H5V9h14v11ZM7 11h5v5H7z" />
                    </svg>
                  </span>
                  <span className="tm-grow">
                    <b>
                      {"Dein Wochenplan · KW 46"}
                    </b>
                    <small className="tm-xs">
                      {"Mo., 09.11. – Sa., 14.11. · 5 Schichten"}
                    </small>
                  </span>
                  <span className="tm-dp tm-warm">
                    {"morgen"}
                  </span>
                </button>
                <div className="tm-ph-sec">
                  {"Später"}
                </div>
                <button className="tm-t-row" data-a="w-open" data-v="brett">
                  <span className="tm-sh-ic" style={{ "--c": "#7b5cd6" }}>
                    <svg className="tm-i" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M18 11v2h4v-2h-4Zm-2 6.6c1 .7 2.2 1.6 3.2 2.4.4-.5.8-1.1 1.2-1.6-1-.8-2.3-1.7-3.2-2.4-.4.5-.8 1.1-1.2 1.6ZM20.4 5.6 19.2 4c-1 .8-2.3 1.7-3.2 2.4.4.5.8 1.1 1.2 1.6.9-.7 2.2-1.6 3.2-2.4ZM4 9a2 2 0 0 0-2 2v2a2 2 0 0 0 2 2h1v4h2v-4h1l5 3V6L8 9H4Zm11.5 3c0-1.3-.6-2.5-1.5-3.4v6.7c.9-.8 1.5-2 1.5-3.3Z" />
                    </svg>
                  </span>
                  <span className="tm-grow">
                    <b>
                      {"Aushang: Sicherheitsunterweisung"}
                    </b>
                    <small className="tm-xs tm-ovf">
                      {"Arbeiten im Gleisbereich · gültig ab 09.11."}
                    </small>
                  </span>
                  <span className="tm-dp">
                    {"Mo. 09.11."}
                  </span>
                </button>
                <button className="tm-t-row" data-a="w-open" data-v="g-unt">
                  <span className="tm-sh-ic" style={{ "--c": "#7b5cd6" }}>
                    <svg className="tm-i" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M19 3H5a2 2 0 0 0-2 2v14c0 1.1.9 2 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2Zm-9 14-5-5 1.4-1.4 3.6 3.6 7.6-7.6L19 8l-9 9Z" />
                    </svg>
                  </span>
                  <span className="tm-grow">
                    <b>
                      {"Unterweisung: Arbeiten im Gleisbereich"}
                    </b>
                    <small className="tm-xs tm-ovf">
                      {"Neue Regeln für Sperrpausen und Posten ab 09.11."}
                    </small>
                  </span>
                  <span className="tm-dp">
                    {"Mo. 09.11."}
                  </span>
                </button>
                <button className="tm-t-row" data-a="w-mini" data-v="stellung|x41">
                  <span className="tm-sh-ic" style={{ "--c": "#c2185b" }}>
                    <svg className="tm-i" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M3 17.3V21h3.8l11-11.1-3.7-3.7L3 17.3ZM20.7 7a1 1 0 0 0 0-1.4l-2.3-2.3a1 1 0 0 0-1.4 0l-1.8 1.8 3.7 3.7L20.7 7Z" />
                    </svg>
                  </span>
                  <span className="tm-grow">
                    <b>
                      {"✍ STELLUNGNAHME ERBETEN"}
                    </b>
                    <small className="tm-xs tm-ovf">
                      {"Fr., 06.11. · BS-014 Nordring · Verspätung (Check-in 07:24 statt 07:00)"}
                    </small>
                  </span>
                  <span className="tm-dp">
                    {"Di. 10.11."}
                  </span>
                </button>
                <button className="tm-t-row" data-a="w-mini" data-v="erkl|x42">
                  <span className="tm-sh-ic" style={{ "--c": "#7b1fa2" }}>
                    <svg className="tm-i" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M11 18h2v-2h-2v2Zm1-16a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16Zm0-14a4 4 0 0 0-4 4h2a2 2 0 1 1 4 0c0 2-3 1.8-3 5h2c0-2.3 3-2.5 3-5a4 4 0 0 0-4-4Z" />
                    </svg>
                  </span>
                  <span className="tm-grow">
                    <b>
                      {"Deine Erklärung ist gefragt"}
                    </b>
                    <small className="tm-xs tm-ovf">
                      {"Abweichung · BS-014 Nordring · Do., 05.11.: Absperrung nicht wie im Plan"}
                    </small>
                  </span>
                  <span className="tm-dp">
                    {"Mi. 11.11."}
                  </span>
                </button>
                <button className="tm-t-row" data-a="w-open" data-v="m13">
                  <span className="tm-sh-ic" style={{ "--c": "#3d7a9c" }}>
                    <svg className="tm-i" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm0 2c-2.7 0-8 1.3-8 4v2h16v-2c0-2.7-5.3-4-8-4Z" />
                    </svg>
                  </span>
                  <span className="tm-grow">
                    <b>
                      {"Verfügbarkeit für KW 47 melden"}
                    </b>
                    <small className="tm-xs">
                      {"Mo., 16.11. – Fr., 20.11."}
                    </small>
                  </span>
                  <span className="tm-dp">
                    {"Mi. 11.11."}
                  </span>
                </button>
                <button className="tm-t-row" data-a="w-open" data-v="abt-lager">
                  <span className="tm-sh-ic" style={{ "--c": "#b5651d" }}>
                    <svg className="tm-i" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="m20.5 5.2-1.4-1.7c-.3-.3-.7-.5-1.1-.5H6c-.5 0-.9.2-1.2.5L3.5 5.2c-.3.4-.5.8-.5 1.3V19c0 1.1.9 2 2 2h14a2 2 0 0 0 2-2V6.5c0-.5-.2-.9-.5-1.3ZM12 17.5 6.5 12H10v-2h4v2h3.5L12 17.5ZM5.1 5l.8-1h12l.9 1H5.1Z" />
                    </svg>
                  </span>
                  <span className="tm-grow">
                    <b>
                      {"Material-Rückgabe"}
                    </b>
                    <small className="tm-xs tm-ovf">
                      {"Absperrgitter · 4 Stück · BS-007 Lindenhof"}
                    </small>
                  </span>
                  <span className="tm-dp">
                    {"Fr. 13.11."}
                  </span>
                </button>
              </div>
            </div>
          </div>
          <p className="tm-phcap">
            {"MA-13 · Sakra auf BS-014. Über „Anträge & Belege“ gehen Leistungsnachweis, Tankbeleg und Anträge an die zuständige Stelle und kommen dort im gewohnten Bereich an."}
            <br />
            <button className="tm-skip" data-a="w-skip">
              {"Demo: Zeit um 6 Std. vorspulen"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
