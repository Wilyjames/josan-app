// ============================================================
//  TAGESBERICHT · B · DialogFaden — un fil du dialogue (jour ou tâche), sous la clé tagesbericht:dialog.
//
//  <DialogFaden nachrichten={[…]} rolle="selbst"|"leitung"|"admin" darfSchreiben offenerPunkt={punkt|null}
//    jetzt={ms|null} idPraefix onSenden({ text, art, erledigt }) onKorrigieren(id, text) onZuruecknehmen(id) />
//
//  Les messages, dans l'ordre : l'auteur (« Geschäftsführung », ou le prénom), l'art (Rückmeldung, Antwort,
//  Stellungnahme, Braucht GF), l'heure ; le texte lu par TextAnzeige (texte brut à petite syntaxe, JAMAIS d'HTML) ;
//  « zurückgenommen » pour un message retiré (son texte n'est plus rendu) ; « korrigiert » pour un message changé.
//  L'auteur corrige dans les 15 minutes (korrigierbar, logic.js), puis seulement « Zurücknehmen ».
//  Écrire : la GF (rolle "leitung") écrit une Rückmeldung, avec « Punkt erledigt » quand un « Braucht GF » est
//  ouvert dans ce fil ; la personne (rolle "selbst") répond ou prend position (Stellungnahme). L'Administrator
//  (rolle "admin") lit seulement : aucun bouton. Aucun bouton « weiterleiten » : le fil ne sort jamais du
//  Tagesbericht (ni Team, ni message direct).
// ============================================================
import { useEffect, useId, useState } from "react";
import { tt } from "../../../i18n.js";
import { DiktatFuer } from "./DiktatKnopf.jsx";   // F4b : le micro en ligne (clé tagesbericht:diktat_online ; éteinte : rien)
import { DIALOG_ARTEN, DIALOG_TEXT_MAX } from "../konstanten.js";
import { korrigierbar } from "../logic.js";
import TextAnzeige from "./TextAnzeige.jsx";

const ZEIT = (() => {
  try { return new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }); } catch { return null; }
})();
const zeitText = (ts) => { const t = Date.parse(ts); if (!Number.isFinite(t)) return ""; try { return ZEIT ? ZEIT.format(new Date(t)) : ""; } catch { return ""; } };
const fehlerAus = (r) => (r && typeof r === "object" && typeof r.fehler === "string" ? r.fehler : null);

function Nachricht({ n, jetzt, onKorrigieren, onZuruecknehmen, idPraefix }) {
  const [bearbeiten, setBearbeiten] = useState(false);
  const [text, setText] = useState(n.text || "");
  const [fehler, setFehler] = useState(null);
  const [laeuft, setLaeuft] = useState(false);
  const kann = korrigierbar(n, jetzt);
  const feldId = idPraefix + "-k-" + n.id;
  const klasse = "tb-dialog-nachricht"
    + (n.art === "rueckmeldung" ? " tb-dialog-nachricht--leitung" : "")
    + (n.eigen ? " tb-dialog-nachricht--eigen" : "")
    + (n.zurueckgezogen ? " tb-dialog-nachricht--zurueck" : "");
  async function tun(fn) {
    setLaeuft(true); setFehler(null);
    const r = await fn();
    setLaeuft(false);
    const f = fehlerAus(r);
    if (f) setFehler(f); else setBearbeiten(false);
  }
  return (
    <li className={klasse} data-nachricht={n.id} data-art={n.art}>
      <p className="tb-dialog-meta">
        <strong>{n.von_name}</strong>{" · "}{tt(DIALOG_ARTEN[n.art] || n.art)}{" · "}{zeitText(n.erstellt_am)}
        {n.korrigiert && !n.zurueckgezogen ? <>{" · "}{tt("korrigiert")}</> : null}
      </p>
      {n.zurueckgezogen
        ? <p className="tb-dialog-text">{tt("zurückgenommen")}</p>
        : bearbeiten ? (
          <div className="tb-dialog-form">
            <label className="tb-feld-label" htmlFor={feldId}>{tt("Korrigieren")}</label>
            <textarea id={feldId} className="tb-feld-text" value={text} maxLength={DIALOG_TEXT_MAX} onChange={(e) => setText(e.target.value)} />
            <DiktatFuer feldId={feldId} feldLabel={tt("Korrigieren")} />
            <div className="tb-dialog-aktionen">
              <button type="button" className="tb-knopf tb-knopf-prim" disabled={laeuft || !text.trim()}
                title={!laeuft && !text.trim() ? tt("Bitte zuerst einen Text schreiben.") : undefined}
                onClick={() => tun(() => onKorrigieren(n.id, text))}>{tt("Speichern")}</button>
              <button type="button" className="tb-knopf" onClick={() => { setBearbeiten(false); setText(n.text || ""); setFehler(null); }}>{tt("Abbrechen")}</button>
            </div>
          </div>
        ) : <TextAnzeige text={n.text || ""} className="tb-dialog-text" />}
      {n.eigen && !n.zurueckgezogen && !bearbeiten && (onKorrigieren || onZuruecknehmen) ? (
        <div className="tb-dialog-aktionen">
          {kann && onKorrigieren ? <button type="button" className="tb-knopf" onClick={() => setBearbeiten(true)}>{tt("Korrigieren")}</button> : null}
          {onZuruecknehmen ? <button type="button" className="tb-knopf" disabled={laeuft} onClick={() => tun(() => onZuruecknehmen(n.id))}>{tt("Zurücknehmen")}</button> : null}
        </div>
      ) : null}
      {fehler ? <p className="tb-fehler" role="alert">{fehler}</p> : null}
    </li>
  );
}

export default function DialogFaden({ nachrichten = [], rolle = "selbst", darfSchreiben = true, offenerPunkt = null, jetzt = null,
  idPraefix = "", titel = "", onSenden, onKorrigieren, onZuruecknehmen }) {
  const eigen = useId();
  // k97p n° 7 : la fenêtre de 15 minutes court depuis l'heure SERVEUR d'écriture (korrigierbar_bis), contre l'heure
  // relue au rendu — plus l'heure du montage. Une seule minuterie (jamais répétée, cas 13 de F1) : elle tombe à la
  // prochaine fin de fenêtre d'un message à soi et repeint. Les bancs passent `jetzt`.
  const [uhr, setUhr] = useState(() => Date.now());
  const naechstesEnde = (Array.isArray(nachrichten) ? nachrichten : [])
    .filter((n) => n && n.eigen && !n.zurueckgezogen && n.korrigierbar_bis)
    .map((n) => Date.parse(n.korrigierbar_bis)).filter((t) => Number.isFinite(t) && t >= uhr).sort((a, b) => a - b)[0];
  useEffect(() => {
    if (jetzt != null || naechstesEnde == null) return undefined;
    const t = setTimeout(() => setUhr(Date.now()), Math.max(0, naechstesEnde - Date.now()) + 1000);
    return () => clearTimeout(t);
  }, [jetzt, naechstesEnde]);
  const jetztWert = jetzt == null ? Math.max(uhr, Date.now()) : jetzt;
  const basis = (idPraefix || "tb-dialog-" + String(eigen).replace(/[^a-zA-Z0-9_-]/g, ""));
  const [offen, setOffen] = useState(false);
  const [text, setText] = useState("");
  const [art, setArt] = useState("antwort");
  const [erledigt, setErledigt] = useState(true);
  const [fehler, setFehler] = useState(null);
  const [laeuft, setLaeuft] = useState(false);
  const schreibt = darfSchreiben && rolle !== "admin" && typeof onSenden === "function";
  const leitung = rolle === "leitung";
  const liste = Array.isArray(nachrichten) ? nachrichten : [];
  const textId = basis + "-text";

  async function senden() {
    setLaeuft(true); setFehler(null);
    const r = await onSenden({ text, art: leitung ? null : art, erledigt: leitung && !!offenerPunkt && erledigt });
    setLaeuft(false);
    const f = fehlerAus(r);
    if (f) { setFehler(f); return; }
    setText(""); setOffen(false); setArt("antwort");
  }

  return (
    <div className="tb-dialog-faden" data-anker="tagesbericht.dialog.faden" aria-label={titel || undefined} role={titel ? "group" : undefined}>
      {liste.length ? (
        <ul className="tb-dialog-liste">
          {liste.map((n) => (
            <Nachricht key={n.id} n={n} jetzt={jetztWert} idPraefix={basis}
              onKorrigieren={schreibt && onKorrigieren ? onKorrigieren : null} onZuruecknehmen={schreibt && onZuruecknehmen ? onZuruecknehmen : null} />
          ))}
        </ul>
      ) : null}
      {schreibt && !offen ? (
        <div className="tb-dialog-aktionen">
          <button type="button" className="tb-knopf" data-anker="tagesbericht.dialog.schreiben" onClick={() => setOffen(true)}>
            {leitung ? tt("Rückmeldung schreiben") : liste.length ? tt("Antworten") : tt("Notiz an die GF")}
          </button>
        </div>
      ) : null}
      {schreibt && offen ? (
        <div className="tb-dialog-form">
          <label className="tb-feld-label" htmlFor={textId}>{leitung ? tt("Rückmeldung") : tt("Deine Antwort")}</label>
          <textarea id={textId} className="tb-feld-text" value={text} maxLength={DIALOG_TEXT_MAX} onChange={(e) => setText(e.target.value)} />
          <DiktatFuer feldId={textId} feldLabel={leitung ? tt("Rückmeldung") : tt("Deine Antwort")} />
          {!leitung ? (
            <div className="tb-dialog-aktionen" role="group" aria-label={tt("Art")}>
              {["antwort", "stellungnahme"].map((a) => (
                <button key={a} type="button" className={a === art ? "tb-knopf tb-knopf-prim" : "tb-knopf"} aria-pressed={a === art} onClick={() => setArt(a)}>
                  {tt(DIALOG_ARTEN[a])}
                </button>
              ))}
            </div>
          ) : null}
          {leitung && offenerPunkt ? (
            <label className="tb-dialog-check">
              <input type="checkbox" checked={erledigt} onChange={(e) => setErledigt(e.target.checked)} />
              <span>{tt("„Braucht GF“ damit erledigt")}</span>
            </label>
          ) : null}
          <div className="tb-dialog-aktionen">
            <button type="button" className="tb-knopf tb-knopf-prim" disabled={laeuft || !text.trim()}
              title={!laeuft && !text.trim() ? tt("Bitte zuerst einen Text schreiben.") : undefined} onClick={senden}>{tt("Senden")}</button>
            <button type="button" className="tb-knopf" onClick={() => { setOffen(false); setFehler(null); }}>{tt("Abbrechen")}</button>
          </div>
        </div>
      ) : null}
      {fehler ? <p className="tb-fehler" role="alert">{fehler}</p> : null}
    </div>
  );
}
