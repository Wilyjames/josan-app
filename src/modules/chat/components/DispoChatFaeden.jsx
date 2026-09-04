// ============================================================
//  04.09.2026 — ronde ABC · L'ÉCRAN DISPO DU FIL DE CHANTIER (liste A ①, S61).
//
//  CE QUI ÉTAIT MESURÉ : le chat par Baustelle existait d'un seul côté. Le
//  Mitarbeiter ouvrait le fil de son chantier (MaChatSchichten.jsx) et
//  personne, au bureau, ne pouvait lui répondre : einsatzleiter, material et
//  teamleiter n'avaient aucun écran pour écrire sur ce fil. Une question posée
//  depuis le chantier — « la Zufahrt est fermée, on fait quoi ? » — attendait
//  un coup de téléphone que rien ne traçait, ou restait sans réponse.
//
//  LA CLÉ DE FIL EST LA MÊME QUE CELLE DU MITARBEITER : `wochenFaeden` rend
//  `baustelleKonvId(weekTag, block)`, exactement l'id que `maBaustellen`
//  ouvre. Sans cela, la Disposition écrirait dans un fil parallèle où elle
//  parlerait toute seule — le pire des deux mondes, puisque l'écran donnerait
//  l'impression d'avoir répondu.
//
//  LE DROIT vient de la matrice (`darfDispoChatSchreiben`, logic.js) et il est
//  tenu DEUX FOIS : ici, pour que la zone de saisie ne se monte pas, et à la
//  porte (`chatRepository.dispoSenden`), pour que le refus tienne aussi quand
//  l'appel ne vient pas de cet écran.
// ============================================================
import { useState, useMemo, useCallback, useRef } from "react";
import { useKonversation, useSchichtUnread } from "../hooks.js";
import { chatRepository } from "../repository.js";
import { wochenFaeden, darfDispoChatSchreiben, partnerAus,
  neuerSendeSchluessel, sendeGelungen, todayMitternacht } from "../logic.js";
import { activeLocale } from "../../../i18n.js";

function Initialen({ name, size = 20 }) {
  const ini = String(name || "?").trim().split(/\s+/).map((x) => x[0]).slice(0, 2).join("").toUpperCase();
  return (
    <span aria-hidden style={{
      display: "inline-flex", alignItems: "center", justifyContent: "center",
      width: size, height: size, borderRadius: "50%", background: "var(--c-line, #E3E7EC)",
      color: "var(--c-ink, #1A2230)", fontSize: Math.round(size * 0.42), fontWeight: 700, flex: "0 0 auto",
    }}>{ini || "?"}</span>
  );
}

export default function DispoChatFaeden({ data, week, drole = null, schreibRechte = null,
  me = null, tt = (s) => s, toast, nurLesen = false }) {
  const heute = useMemo(() => todayMitternacht(), []);
  const faeden = useMemo(() => wochenFaeden(week, heute), [week, heute]);
  const michId = (me && me.id) || null;
  const konvIds = useMemo(() => faeden.map((f) => f.id), [faeden]);
  const unread = useSchichtUnread(konvIds, michId);
  const [aktiv, setAktiv] = useState(null);

  const darf = darfDispoChatSchreiben(drole, schreibRechte) && !nurLesen;
  const oeffnen = useCallback((f) => setAktiv(f), []);

  if (aktiv) {
    return (
      <DispoFaden key={aktiv.id} faden={aktiv} data={data} me={me} tt={tt} toast={toast}
        drole={drole} schreibRechte={schreibRechte} nurLesen={nurLesen}
        onZurueck={() => setAktiv(null)} />
    );
  }

  return (
    <section className="sec chatwrap dispo-chat">
      <div className="sec-h"><span className="sec-n">💬</span>
        <span className="sec-t">{tt("BAUSTELLEN-CHAT")}</span></div>
      <div className="sec-sub">
        {tt("Ein Faden pro Baustelle dieser Woche — derselbe Faden, den das Team auf dem Handy liest.")}
      </div>
      <div className="sec-b">
        {!darf && (
          <div className="chat-note">
            {tt("Nur Lesen — für das Schreiben im Baustellen-Chat fehlt dir das Recht.")}
          </div>
        )}
        {faeden.length === 0 ? (
          <div className="hint">{tt("Diese Woche ist niemand eingeplant — es gibt noch keinen Faden.")}</div>
        ) : (
          <div className="chat-schichtliste">
            {faeden.map((f) => {
              const u = unread[f.id] || 0;
              return (
                <button key={f.id} className="chat-schicht-karte" onClick={() => oeffnen(f)}>
                  <div className="csk-head">
                    <span className="csk-bst">{f.baustelle}</span>
                    {f.archiviert
                      ? <span className="csk-tag archiv">{tt("archiviert")}</span>
                      : <span className="csk-tag aktiv">{tt("aktiv")}</span>}
                    {u > 0 && <span className="csk-badge">{u}</span>}
                  </div>
                  <div className="csk-meta">
                    {f.zeitraumLabel}
                    {f.anzahlTage > 1 ? " · " + f.anzahlTage + " " + tt("Tage") : ""}
                    {f.uhrzeit ? " · " + f.uhrzeit : ""}
                    {f.wochentage.length ? " · " + f.wochentage.join(" ") : ""}
                  </div>
                  <div className="csk-team">
                    {f.team.length
                      ? f.team.map((m) => (
                          <span key={m.name} className="csk-pill">
                            <Initialen name={m.name} /><em>{m.name.split(" ")[0]}</em>
                          </span>
                        ))
                      : <span className="fns">{tt("Niemand auf dieser Baustelle eingeplant.")}</span>}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

// ------------------------------------------------------------
//  Un fil ouvert, côté Disposition.
// ------------------------------------------------------------
function DispoFaden({ faden, data, me, tt, toast, drole, schreibRechte, nurLesen, onZurueck }) {
  const michId = (me && me.id) || null;
  const michName = (me && me.name) || "";
  const konv = useKonversation(faden.id, michId, { michName });
  const [txt, setTxt] = useState("");
  const [busy, setBusy] = useState(false);
  const [hinweis, setHinweis] = useState(null);
  // R16 ① : une clé d'envoi par RÉDACTION — un rejeu après coupure retombe
  // sur le message déjà posé au lieu d'en écrire un second.
  const schluesselRef = useRef(null);

  const darf = darfDispoChatSchreiben(drole, schreibRechte) && !nurLesen && !faden.archiviert;

  // La cloche part à l'ÉQUIPE du chantier, jamais à celui qui écrit.
  const empfaenger = useMemo(
    () => (faden.team || [])
      .filter((m) => m && m.name && m.name !== michName)
      .map((m) => partnerAus(data, m.name)),
    [faden.team, data, michName]
  );

  const senden = async () => {
    const t = txt.trim();
    if (!darf || !t || busy) return;
    setBusy(true);
    if (!schluesselRef.current) schluesselRef.current = neuerSendeSchluessel(faden.id, michId);
    try {
      const r = await chatRepository.dispoSenden(faden.id,
        { text: t, vonId: michId, vonName: michName || drole, baustelle: faden.baustelle,
          sendeSchluessel: schluesselRef.current },
        { drole, schreibRechte, nurLesen, empfaenger });
      const verdikt = sendeGelungen(r);
      if (verdikt.gesendet) {
        setTxt(""); setHinweis(null); schluesselRef.current = null;
        konv.refresh();
      } else {
        setHinweis(verdikt.grund);
        console.warn("[chat] dispoSenden abgelehnt", verdikt.grund);
      }
    } catch (e) {
      console.warn("[chat] dispoSenden", e);
      toast && toast(tt("Die Nachricht konnte nicht gesendet werden."), "err");
    }
    setBusy(false);
  };

  const wort = (grund) => {
    if (grund === "keinRecht") return tt("Nur Lesen — für das Schreiben im Baustellen-Chat fehlt dir das Recht.");
    if (grund === "archiviert") return tt("Diese Baustelle ist abgeschlossen — der Chat ist archiviert (nur lesen).");
    return tt("Die Nachricht konnte nicht gesendet werden.");
  };

  return (
    <section className="sec chatwrap dispo-chat">
      <div className="chat-fil-head">
        <button className="linkbtn" onClick={onZurueck}>‹ {tt("Zurück")}</button>
        <div className="cfh-titel">
          <b>{faden.baustelle}</b>
          <span className="fns">
            {faden.zeitraumLabel}{faden.uhrzeit ? " · " + faden.uhrzeit : ""}
            {" · "}{faden.team.length} {tt("im Team")}
          </span>
        </div>
        {faden.archiviert && <span className="csk-tag archiv">{tt("archiviert")}</span>}
      </div>

      <div className="bubbles">
        {konv.list.length ? konv.list.map((m) => {
          const mine = !!michId && m.vonId === michId;
          return (
            <div key={m.id} className={"bub" + (mine ? " me" : "")}>
              {!mine && <div className="bub-n"><Initialen name={m.vonName} />{m.vonName}</div>}
              <div className="bub-t">
                {m.dateiName && <span className="chat-datei">📎 {m.dateiName} </span>}
                {m.zurueckgezogen ? <em className="fns">{tt("Gelöscht")}</em> : m.text}
              </div>
              <div className="bub-m">
                {fmtZeit(m.ts)}
                {m.bearbeitetAm && <span className="bub-korr"> · {tt("bearbeitet")}</span>}
              </div>
            </div>
          );
        }) : (
          <div className="hint">{tt("Noch keine Nachrichten in diesem Baustellen-Team — schreib die erste! 👋")}</div>
        )}
      </div>

      {darf ? (
        <div className="chat-input big">
          {hinweis && <div className="chat-note" role="alert">{wort(hinweis)}</div>}
          <textarea className="inp chat-ta" rows={3}
            placeholder={tt("Nachricht an das Baustellen-Team …")}
            value={txt} onChange={(e) => setTxt(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); senden(); } }} />
          <div className="chat-send-row">
            <span className="grow" />
            <button className="btn-prim sendbtn" disabled={busy || !txt.trim()} onClick={senden}>
              {busy ? "…" : "➤"}</button>
          </div>
        </div>
      ) : (
        <div className="chat-note">
          {faden.archiviert
            ? tt("Diese Baustelle ist abgeschlossen — der Chat ist archiviert (nur lesen).")
            : tt("Nur Lesen — für das Schreiben im Baustellen-Chat fehlt dir das Recht.")}
        </div>
      )}
      <div className="hint">
        {tt("Sichtbar für alle, die auf dieser Baustelle geplant sind — dein Name steht an der Nachricht.")}
      </div>
    </section>
  );
}

function fmtZeit(ts) {
  try {
    return new Date(ts).toLocaleString(activeLocale(), { weekday: "short", hour: "2-digit", minute: "2-digit" });
  } catch { return ""; }
}
