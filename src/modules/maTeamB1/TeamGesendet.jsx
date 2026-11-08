// BRANCHÉ — Team MA · « Für dich · Gesendet » (EI-12), depuis brut/TeamGesendetBrut.jsx.
// Le diff avec la conversion brute ne contient QUE des branchements : la liste vient de
// gesendetGruppen (gesendetAnsicht + antragZiel). Le reste de l'écran est encore la
// conversion brute ; il sera branché ligne par ligne (cmp/INTERACTIONS.md).
import { Fragment } from "react";
import "./team-tokens.css";
import "./team-maquette.css";
import "./team-abteilungen.css";
import "./team-app-schutz.css";
import "./team-in-coque.css";
import "./team-zustaende.css";
import { gesendetZahl } from "./gesendetGruppen.js";

export default function TeamGesendet({ gruppen = [] }) {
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
            <div className="mx-team-phone mx-team-has-fab" id="phone">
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
              <div className="mx-team-ph-top">
                <b>
                  {"Für dich"}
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
                <button data-a="w-tab" data-v="list" aria-current="false">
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
                <button data-a="w-tab" data-v="todo" aria-current="true">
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
                <div className="mx-team-ph-seg" role="tablist">
                  <button role="tab" data-a="w-seg2" data-v="open" aria-selected="false">
                    {"Offen · 13"}
                  </button>
                  <button role="tab" data-a="w-seg2" data-v="sent" aria-selected="true">
                    {`Gesendet · ${gesendetZahl(gruppen)}`}
                  </button>
                </div>
                {gruppen.map((g) => (
                  <Fragment key={g.label || "-"}>
                <div className="mx-team-sh-abt mx-team-lst">
                  <span className="mx-team-av mx-team-soft mx-team-xs" style={{ "--h": g.farbe }}>
                    {g.kurz}
                  </span>
                  <b>
                    {g.label}
                  </b>
                </div>
                {g.eintraege.map((k) => {
                  // Abgelehnt (décision de B) : carte grisée, motif visible, SANS bouton ; statut sur --st-gefahr.
                  const innen = (<>
                  <span className="mx-team-sh-ic" style={{ "--c": "var(--mx-team-flaeche-98)" }}>
                    <svg className="mx-team-i" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M6.8 4.8 5 3.1 3.6 4.5l1.8 1.8 1.4-1.5ZM4 10.5H1v2h3v-2Zm9-10h-2v3h2v-3Zm7.5 3.9-1.4-1.4-1.8 1.8 1.4 1.4 1.8-1.8Zm-3.3 13.7 1.8 1.8 1.4-1.4-1.8-1.8-1.4 1.4ZM20 10.5v2h3v-2h-3Zm-8-5a6 6 0 1 0 0 12 6 6 0 0 0 0-12Zm-1 17h2v-3h-2v3Zm-7.5-3.9 1.4 1.4 1.8-1.8-1.4-1.4-1.8 1.8Z" />
                    </svg>
                  </span>
                  <span className="mx-team-grow">
                    <b>
                      {k.titel}
                    </b>
                    <small className="mx-team-xs">
                      {k.an}
                    </small>
                    {k.grund && (
                    <small className="mx-team-grund">
                      {k.grund}
                    </small>
                    )}
                    <span className="mx-team-steps">
                      {k.schritte.map((l, i) => (
                      <span className={k.abgelehnt && i === 2 ? "mx-team-gefahr" : i <= k.st ? "mx-team-on" : undefined} key={i}>
                        <i />
                        {l}
                      </span>
                      ))}
                    </span>
                  </span>
                  </>);
                  return k.abgelehnt
                    ? <div className="mx-team-t-row mx-team-aus" data-v={k.id} key={k.id}>{innen}</div>
                    : <button className="mx-team-t-row" data-a="w-open" data-v={k.id} key={k.id}>{innen}</button>;
                })}
                  </Fragment>
                ))}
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
