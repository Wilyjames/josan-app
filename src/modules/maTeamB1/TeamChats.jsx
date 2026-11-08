// BRANCHÉ — Team MA · « Chats », depuis brut/TeamChatsBrut.jsx (branché une fois par script, 08.11).
// Le diff avec la conversion brute ne contient QUE des branchements : en-tête (compteurs), bandeau push,
// héros (heutigeSchicht + checkinAusfuehren, via useTeamMaChats), Archiviert, et les lignes (chatsZeilen.js).
// La présentation (classes, jetons, icônes) est celle de la maquette, à l'octet.
import "./team-tokens.css";
import "./team-maquette.css";
import "./team-abteilungen.css";
import "./team-app-schutz.css";
import "./team-in-coque.css";
import "./team-zustaende.css";

const IKONE = {"bau": "M12 3 2 12h3v8h5v-6h4v6h5v-8h3L12 3Z", "alle": "M18 11v2h4v-2h-4Zm-2 6.6c1 .7 2.2 1.6 3.2 2.4.4-.5.8-1.1 1.2-1.6-1-.8-2.3-1.7-3.2-2.4-.4.5-.8 1.1-1.2 1.6ZM20.4 5.6 19.2 4c-1 .8-2.3 1.7-3.2 2.4.4.5.8 1.1 1.2 1.6.9-.7 2.2-1.6 3.2-2.4ZM4 9a2 2 0 0 0-2 2v2a2 2 0 0 0 2 2h1v4h2v-4h1l5 3V6L8 9H4Zm11.5 3c0-1.3-.6-2.5-1.5-3.4v6.7c.9-.8 1.5-2 1.5-3.3Z", "gruppe": "M16 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm-8 0a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm0 2c-2.3 0-7 1.2-7 3.5V19h14v-2.5C15 14.2 10.3 13 8 13Zm8 0h-1c1.2.8 2 2 2 3.5V19h6v-2.5c0-2.3-4.7-3.5-7-3.5Z", "sakra": "M12 1 3 5v6c0 5.6 3.8 10.7 9 12 5.2-1.3 9-6.4 9-12V5l-9-4Zm-2 16-4-4 1.4-1.4 2.6 2.6 6.6-6.6L18 9l-8 8Z", "brett": "M16 9V4h1V2H7v2h1v5c0 1.7-1.3 3-3 3v2h6v7l1 1 1-1v-7h6v-2c-1.7 0-3-1.3-3-3Z"};
const AB = {"bau": "var(--mx-team-flaeche-95)", "alle": "var(--mx-team-fest-120)", "gruppe": "var(--mx-team-fest-121)", "unterweisung": "var(--mx-team-fest-121)", "sakra": "var(--mx-team-fest-123)", "brett": "var(--mx-team-fest-123)"};
const HAKEN = "M17.4 6.6 16 5.2 8.6 12.6 10 14l7.4-7.4Zm4.2-1.4L10 16.8 5.4 12.2 4 13.6l6 6 13-13-1.4-1.4ZM.4 13.6l6 6 1.4-1.4-6-6-1.4 1.4Z";
const WAEHLE = (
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
);
export default function TeamChats({ zeilen = [], zahlen = {}, held = null, pushAus = false, nurLesen = false,
  onOeffne = () => {}, onTab = () => {}, onCheckin = () => {}, onNeu = () => {}, onAntraege = () => {}, onEinschalten = () => {}, onSpaeter = () => {}, breit = false, rechts = null }) {
  // bureau (B1-r2) : la vue large de team.html#ma (.mx-team-wide2 : liste | volet), même liste branchée ;
  // le volet droit montre `rechts` (le fil ouvert) ou « Wähle einen Chat », à l'octet de brut/TeamChatsBreitBrut.jsx.
  const rahmen = (liste) => (breit ? (<div className="mx-team-wide2"><div className="mx-team-wl mx-team-has-fab">{liste}</div><div className="mx-team-wr">{rechts || WAEHLE}</div></div>) : liste);
  const z = { chats: 0, fuerDich: 0, mitteilungen: 0, archiviert: 0, ...zahlen };
  return (
    <div className="mx-team mx-team-embed mx-team-coque">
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
        <div className="mx-team-app" id="app" data-view="list" hidden>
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
            <div className={breit ? "mx-team-phone" : "mx-team-phone mx-team-has-fab"} id="phone">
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
              {rahmen(<>
              <div className="mx-team-ph-top">
                <b>
                  {"Team"}
                </b>
                <button className="mx-team-plusw mx-team-hdr" data-a="w-sheet" data-v="menu" onClick={onAntraege} disabled={nurLesen}>
                  <span className="mx-team-plus">
                    <svg className="mx-team-i" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M19 11h-6V5h-2v6H5v2h6v6h2v-6h6v-2Z" />
                    </svg>
                  </span>
                  {"Anträge & Belege"}
                </button>
              </div>
              <nav className="mx-team-ph-nav mx-team-top">
                <button data-a="w-tab" data-v="list" aria-current="true" onClick={() => onTab("list")}>
                  <svg className="mx-team-i" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12 3C6.5 3 2 6.9 2 11.7c0 2.4 1.1 4.6 3 6.2L4.2 21l3.9-1.6c1.2.4 2.5.6 3.9.6 5.5 0 10-3.9 10-8.7S17.5 3 12 3Zm0 15.4c-1.2 0-2.4-.2-3.5-.6l-.4-.2-2 .8.4-1.6-.5-.4C4.3 15.1 3.5 13.5 3.5 11.7 3.5 7.7 7.3 4.5 12 4.5s8.5 3.2 8.5 7.2-3.8 6.7-8.5 6.7Z" />
                  </svg>
                  <span>
                    {"Chats"}
                  </span>
                  <span className="mx-team-c">
                    {z.chats}
                  </span>
                </button>
                <button data-a="w-tab" data-v="todo" aria-current="false" onClick={() => onTab("todo")}>
                  <svg className="mx-team-i" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12 17.3 18.2 21l-1.6-7L22 9.2l-7.2-.6L12 2 9.2 8.6 2 9.2 7.5 14l-1.7 7L12 17.3Z" />
                  </svg>
                  <span>
                    {"Für dich"}
                  </span>
                  <span className="mx-team-c">
                    {z.fuerDich}
                  </span>
                </button>
                <button data-a="w-tab" data-v="bell" aria-current="false" onClick={() => onTab("bell")}>
                  <svg className="mx-team-i" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12 22a2.3 2.3 0 0 0 2.3-2.2H9.7A2.3 2.3 0 0 0 12 22Zm7-6.4V11c0-3.4-1.8-6.2-5-6.9V3.3a2 2 0 0 0-4 0v.8c-3.2.7-5 3.5-5 6.9v4.6l-2 2v1h18v-1l-2-2Zm-1.6 1H6.6v-5.7C6.6 8 9 5.6 12 5.6s5.4 2.4 5.4 5.3v5.7Z" />
                  </svg>
                  <span>
                    {"Mitteilungen"}
                  </span>
                  <span className="mx-team-c">
                    {z.mitteilungen}
                  </span>
                </button>
              </nav>
              <div className="mx-team-list">
                {pushAus && (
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
                  <button data-a="w-enable" onClick={onEinschalten}>
                    {"Einschalten"}
                  </button>
                  <button className="mx-team-ib" data-a="w-later" aria-label="Später" onClick={onSpaeter}>
                    <svg className="mx-team-i" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M19 6.4 17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19l5.6-5.6 5.6 5.6 1.4-1.4-5.6-5.6L19 6.4Z" />
                    </svg>
                  </button>
                </div>
                )}
                {held && (
                <div className="mx-team-ph-hero">
                  <button className="mx-team-hm" data-a="w-open" data-v={held.konvId} onClick={() => onOeffne({ art: "bau", konvId: held.konvId })}>
                    <small>
                      {held.zeit ? `Heute · ${held.zeit}` : "Heute"}
                    </small>
                    <b>
                      {held.titel}
                    </b>
                    <span>
                      {held.ort}
                    </span>
                    <svg className="mx-team-i mx-team-wm" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M12 3 2 12h3v8h5v-6h4v6h5v-8h3L12 3Z" />
                    </svg>
                  </button>
                  <div className="mx-team-hc">
                    <button className="mx-team-go" data-a="w-checkin" onClick={onCheckin} disabled={nurLesen || held.da || held.busy}>
                      <svg className="mx-team-i" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M12 3 2 12h3v8h5v-6h4v6h5v-8h3L12 3Z" />
                      </svg>
                      {held.da ? "Vor Ort gemeldet" : "Ich bin da"}
                    </button>
                    <button data-a="w-open" data-v={held.konvId} onClick={() => onOeffne({ art: "bau", konvId: held.konvId })}>
                      <svg className="mx-team-i" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M12 3C6.5 3 2 6.9 2 11.7c0 2.4 1.1 4.6 3 6.2L4.2 21l3.9-1.6c1.2.4 2.5.6 3.9.6 5.5 0 10-3.9 10-8.7S17.5 3 12 3Zm0 15.4c-1.2 0-2.4-.2-3.5-.6l-.4-.2-2 .8.4-1.6-.5-.4C4.3 15.1 3.5 13.5 3.5 11.7 3.5 7.7 7.3 4.5 12 4.5s8.5 3.2 8.5 7.2-3.8 6.7-8.5 6.7Z" />
                      </svg>
                      {"Chat"}
                    </button>
                  </div>
                  {held.offen > 0 && (
                  <button className="mx-team-hf" data-a="w-tab" data-v="todo" onClick={() => onTab("todo")}>
                    <span>
                      {held.offen}
                    </span>
                    {"offene Punkte"}
                    {held.ueberfaellig > 0 && (
                    <i className="mx-team-hcrit">
                      {`${held.ueberfaellig} überfällig`}
                    </i>
                    )}
                    <em>
                      {"›"}
                    </em>
                  </button>
                  )}
                </div>
                )}
                {z.archiviert > 0 && (
                <button className="mx-team-arch-r" data-a="w-tab" data-v="archive" onClick={() => onTab("archive")}>
                  <svg className="mx-team-i" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="m20.5 5.2-1.4-1.7c-.3-.3-.7-.5-1.1-.5H6c-.5 0-.9.2-1.2.5L3.5 5.2c-.3.4-.5.8-.5 1.3V19c0 1.1.9 2 2 2h14a2 2 0 0 0 2-2V6.5c0-.5-.2-.9-.5-1.3ZM12 17.5 6.5 12H10v-2h4v2h3.5L12 17.5ZM5.1 5l.8-1h12l.9 1H5.1Z" />
                  </svg>
                  <span className="mx-team-grow">
                    {"Archiviert"}
                  </span>
                  <small>
                    {z.archiviert}
                  </small>
                </button>
                )}
                {zeilen.filter((r) => !r.archiviert).map((r) => (
                <button className={r.ungelesen > 0 ? "mx-team-row mx-team-unread" : "mx-team-row"} data-a="w-open" data-v={r.id} key={r.id} onClick={() => onOeffne(r)}>
                  {r.art === "abt" || r.art === "dispo" ? (
                  <span className="mx-team-av mx-team-soft" style={{ "--h": r.farbe }}>
                    {r.kurz}
                  </span>
                  ) : (
                  <span className="mx-team-av mx-team-grp" style={{ "--ab": AB[r.art] || AB.gruppe }}>
                    <svg className="mx-team-i" viewBox="0 0 24 24" aria-hidden="true">
                      <path d={IKONE[r.art] || IKONE.gruppe} />
                    </svg>
                  </span>
                  )}
                  <span className="mx-team-body">
                    <span className="mx-team-l">
                      <span className="mx-team-nm mx-team-xs">
                        {r.titel}
                      </span>
                      <span className="mx-team-tm">
                        {r.zeit}
                      </span>
                    </span>
                    <span className="mx-team-l">
                      <span className="mx-team-pv mx-team-xs mx-team-ovf">
                        {r.gelesenVonAllen && (
                        <span style={{ color: "var(--tick)" }}>
                          <svg className="mx-team-i" viewBox="0 0 24 24" aria-hidden="true">
                            <path d={HAKEN} />
                          </svg>
                        </span>
                        )}
                        {r.vorschau}
                      </span>
                      {r.ungelesen > 0 && (
                      <span className="mx-team-badge" style={r.dringend ? { background: "var(--crit)" } : undefined}>
                        {r.ungelesen}
                      </span>
                      )}
                    </span>
                  </span>
                </button>
                ))}
              </div>
              <button className="mx-team-newfab" data-a="w-sheet" data-v="neu" onClick={onNeu} disabled={nurLesen} aria-label="Neue Nachricht" title="Neue Nachricht" style={{ bottom: "16px" }}>
                <svg className="mx-team-i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M19 3H5a2 2 0 0 0-2 2v16l4-4h12a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2Zm-2 8h-4v4h-2v-4H7V9h4V5h2v4h4v2Z" />
                </svg>
              </button>
              </>)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
