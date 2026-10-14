// ============================================================
//  L'ÉCRAN DE RÉCEPTION DE LA DISPOSITION — le courrier des Mitarbeiter.
//
//  ORDRE DE WILFRID (12.09.2026) : « le chat des Mitarbeiter doit pouvoir être
//  modernisé et écrire à toutes les Abteilungen, et il doit avoir un écran de
//  réception au niveau de la Disposition. »
//
//  CE QUE CET ÉCRAN MONTRE : les fils que les hommes ont adressés à MON
//  Abteilung — qui a écrit, quand, le dernier mot, et combien je n'ai pas lu.
//  La Geschäftsführung et l'Administrator voient les dix adresses ; un profil
//  de métier ne voit que la sienne, parce qu'un message adressé au Kraftstoff
//  ne regarde pas la Lohnbuchhaltung.
//
//  CE QU'IL NE FAIT PAS : ouvrir une adresse vers quelqu'un qui n'a pas de
//  lien direct avec les hommes (correction de Wilfrid le même jour :
//  statistique, Teamleiter, Projektmanager n'y sont pas). La liste vit dans
//  `logic.js#CHAT_ABTEILUNGEN`, une seule autorité pour les deux bouts.
// ============================================================
import { useState, useMemo } from "react";
import { tt } from "../../../i18n.js";
import { useAbteilungPosteingang } from "../hooks.js";
import { chatRepository } from "../repository.js";
import { chatAbteilungenFuer } from "../logic.js";
import { DispoFaden } from "./DispoChatFaeden.jsx";

function fmtWann(ts) {
  if (!ts) return "";
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) return "";
  const heute = new Date();
  const gleicherTag = d.toDateString() === heute.toDateString();
  return gleicherTag
    ? d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })
    : d.toLocaleDateString(undefined, { day: "2-digit", month: "2-digit", year: "2-digit" });
}

export default function DispoPosteingang({ data = null, drole = null, michId = null, michName = "", schreibRechte = null, toast = null, nurLesen = false }) {
  const meine = useMemo(() => chatAbteilungenFuer(drole), [drole]);
  const [filter, setFilter] = useState("");
  const [offen, setOffen] = useState(null);      // le fil ouvert
  const [marke, setMarke] = useState(0);         // relire après avoir fermé un fil
  const [zeigeArchiv, setZeigeArchiv] = useState(false);
  const faeden = useAbteilungPosteingang(drole, michId, marke);

  if (!meine.length) {
    return <div className="hint">{tt("Für dieses Profil ist kein Posteingang hinterlegt.")}</div>;
  }

  if (offen) {
    // Le fil de la Disposition, tel quel : un seul composant de conversation
    // pour le chantier et pour le courrier d'un homme — deux fils qui se
    // ressemblent ne doivent pas avoir deux codes qui divergent.
    return (
      <DispoFaden
        faden={{
          id: offen.konvId,
          baustelle: `${offen.abteilung.ikone} ${tt(offen.abteilung.label)} · ${offen.wer}`,
          team: offen.wer ? [{ name: offen.wer }] : [],
          archiviert: !!offen.archiviert,
          abteilungId: offen.abteilungId,
        }}
        data={data}
        me={{ id: michId, name: michName }}
        tt={tt}
        toast={toast}
        drole={drole}
        schreibRechte={schreibRechte}
        nurLesen={nurLesen}
        onZurueck={() => { setOffen(null); setMarke((m) => m + 1); }}
      />
    );
  }

  // 12.09.2026 — L'ARCHIVE : une affaire classée sort de la boîte sans être
  // perdue. Elle se relit ici, et elle revient toute seule si l'homme réécrit.
  const nachFilter = filter ? faeden.filter((f) => f.abteilungId === filter) : faeden;
  const sichtbar = nachFilter.filter((f) => (zeigeArchiv ? f.archiviert : !f.archiviert));
  const archivN = nachFilter.filter((f) => f.archiviert).length;
  const offeneN = faeden.filter((f) => !f.archiviert).reduce((s, f) => s + (f.ungelesen || 0), 0);
  const archiviere = async (f) => {
    try {
      await chatRepository.archivieren(f.konvId, { akteur: michName, drole });
      setMarke((m) => m + 1);
      if (toast) toast(tt("Unterhaltung archiviert"));
    } catch (e) { console.warn("[chat] archivieren", e); }
  };
  const hole = async (f) => {
    try {
      await chatRepository.reaktivieren(f.konvId, { akteur: michName, drole });
      setMarke((m) => m + 1);
      if (toast) toast(tt("Unterhaltung wieder geöffnet"));
    } catch (e) { console.warn("[chat] reaktivieren", e); }
  };

  return (
    <div className="chatwrap">
      <div className="chat-abt-h">
        <b>{tt("Posteingang der Mitarbeiter")}</b>
        <span className="fns">
          {offeneN
            ? `${offeneN} ${tt("ungelesen")}`
            : tt("Alles gelesen.")}
        </span>
      </div>

      <div className="dok-nav-links" style={{ marginBottom: 8 }}>
        <button className={"btn-ghost sm" + (zeigeArchiv ? "" : " on")} data-anker="postfach.zeige-offen" onClick={() => setZeigeArchiv(false)}>
          📥 {tt("Posteingang")}
        </button>
        <button className={"btn-ghost sm" + (zeigeArchiv ? " on" : "")} data-anker="postfach.zeige-archiv" onClick={() => setZeigeArchiv(true)}>
          🗃 {tt("Archiv")}{archivN ? ` (${archivN})` : ""}
        </button>
      </div>

      {meine.length > 1 && (
        <div className="dok-nav-links" style={{ marginBottom: 8 }}>
          <button className={"btn-ghost sm" + (filter ? "" : " on")} onClick={() => setFilter("")}>
            {tt("Alle")}
          </button>
          {meine.map((a) => {
            const n = faeden.filter((f) => f.abteilungId === a.id).reduce((s, f) => s + (f.ungelesen || 0), 0);
            return (
              <button key={a.id} className={"btn-ghost sm" + (filter === a.id ? " on" : "")}
                onClick={() => setFilter(a.id)}>
                {a.ikone} {tt(a.label)}{n > 0 ? ` (${n})` : ""}
              </button>
            );
          })}
        </div>
      )}

      {sichtbar.length === 0 ? (
        <div className="hint">{zeigeArchiv ? tt("Keine archivierte Unterhaltung.") : tt("Noch keine Nachricht von einem Mitarbeiter an deine Abteilung.")}</div>
      ) : (
        <div className="chat-schichtliste">
          {sichtbar.map((f) => (
            <div key={f.konvId} data-anker={"postfach.fil." + f.konvId} className="chat-post-zeile">
            <button className={"chat-schicht-karte" + (f.ungelesen ? " neu" : "") + (f.archiviert ? " archiv" : "")}
              onClick={() => setOffen(f)}>
              <div className="csk-head">
                <span className="csk-bst" title={f.wer}>{f.wer}</span>
                <span className="csk-tag aktiv">{f.abteilung.ikone} {tt(f.abteilung.label)}</span>
                {f.ungelesen > 0 && <span className="csk-badge">{f.ungelesen}</span>}
              </div>
              <div className="csk-meta">
                {fmtWann(f.letzteTs)}
                {f.vomBuero ? " · " + tt("zuletzt geantwortet") : " · " + tt("wartet auf Antwort")}
                {" · "}{f.anzahl} {tt("Nachrichten")}
              </div>
              <div className="fns" style={{ marginTop: 4 }}>{f.letzterText || tt("Datei")}</div>
            </button>
            {!nurLesen && (f.archiviert
              ? <button className="btn-ghost sm" data-anker={"postfach.fil-reaktivieren." + f.konvId} title={tt("Wieder in den Posteingang holen")}
                  onClick={() => hole(f)}>↩ {tt("Wieder öffnen")}</button>
              : <button className="btn-ghost sm" data-anker={"postfach.fil-archivieren." + f.konvId} title={tt("Aus dem Posteingang nehmen — die Unterhaltung bleibt lesbar")}
                  onClick={() => archiviere(f)}>🗃 {tt("Archivieren")}</button>)}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
