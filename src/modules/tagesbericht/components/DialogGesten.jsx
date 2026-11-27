// ============================================================
//  TAGESBERICHT · B · DialogGesten — « Braucht GF » et « Weitergeben » (la personne, dans SON rapport),
//  sous la clé tagesbericht:dialog. Composants purs côté données : les actions arrivent par `aktion(name, args)`
//  (useDialogAktion de hooks.js), qui rend la donnée du serveur ou `{ fehler, code }`.
//
//  <BrauchtGf datum thema={id|null} punkt={offen|null} aktion idPraefix />
//    un tap : « Braucht GF » ouvre « Worum geht's? » (≤ 280, facultatif) et « Dringend » ; un point ouvert se
//    lit « Braucht GF · offen » (+ « dringend ») et se retire (« Zurückziehen »).
//  <Weitergeben datum thema kollegen={[{id,name,email}]} gegeben={[…]} aktion idPraefix />
//    « Weitergeben … » : le collègue (JosanWahl, jamais de liste native), une note (≤ 280). Une offre déjà faite
//    pour cette tâche et ce jour se lit (« an Carl · angeboten ») et se retire tant qu'elle est ouverte.
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { DiktatFuer } from "./DiktatKnopf.jsx";   // F4b : le micro en ligne (clé tagesbericht:diktat_online ; éteinte : rien)
import { nameAusEmail, nameSauber } from "../../../lib/roles.js";
import { DIALOG_NOTIZ_MAX, WEITERGABE_STATUS } from "../konstanten.js";
import { weitergabeZustand } from "../logic.js";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";   // Wortlaut 459 : jamais de liste native

const fehlerAus = (r) => (r && typeof r === "object" && typeof r.fehler === "string" ? r.fehler : null);
const kollegeName = (k) => nameSauber(k && k.name) || nameAusEmail(String((k && k.email) || "").trim()) || String((k && k.email) || "").trim() || tt("Person");

export function BrauchtGf({ datum, thema = null, punkt = null, aktion, idPraefix = "dialog-gf" }) {
  const [offen, setOffen] = useState(false);
  const [text, setText] = useState("");
  const [dringend, setDringend] = useState(false);
  const [fehler, setFehler] = useState(null);
  const [laeuft, setLaeuft] = useState(false);
  const id = idPraefix + "-gf-" + (thema || "tag");
  async function tun(name, args, danach) {
    setLaeuft(true); setFehler(null);
    const r = await aktion(name, args);
    setLaeuft(false);
    const f = fehlerAus(r);
    if (f) setFehler(f); else if (danach) danach();
  }
  if (punkt) {
    return (
      <div className="tb-dialog-aktionen" data-anker="tagesbericht.dialog.gf" data-punkt={punkt.id}>
        <span className={"tb-dialog-marke tb-dialog-marke--offen" + (punkt.dringend ? " tb-dialog-marke--dringend" : "")}>
          {tt("Braucht GF · offen")}{punkt.dringend ? " · " + tt("dringend") : ""}
        </span>
        <button type="button" className="tb-knopf" disabled={laeuft} onClick={() => tun("punktZurueckziehen", { id: punkt.id })}>{tt("Zurückziehen")}</button>
        {fehler ? <p className="tb-fehler" role="alert">{fehler}</p> : null}
      </div>
    );
  }
  if (!offen) {
    return (
      <div className="tb-dialog-aktionen" data-anker="tagesbericht.dialog.gf">
        <button type="button" className="tb-knopf" onClick={() => setOffen(true)}>{tt("Braucht GF")}</button>
      </div>
    );
  }
  return (
    <div className="tb-dialog-form" data-anker="tagesbericht.dialog.gf">
      <label className="tb-feld-label" htmlFor={id}>{tt("Worum geht's? (freiwillig)")}</label>
      <textarea id={id} className="tb-feld-text" value={text} maxLength={DIALOG_NOTIZ_MAX} onChange={(e) => setText(e.target.value)} />
      <DiktatFuer feldId={id} feldLabel={tt("Worum geht's? (freiwillig)")} />
      <label className="tb-dialog-check">
        <input type="checkbox" checked={dringend} onChange={(e) => setDringend(e.target.checked)} />
        <span>{tt("Dringend")}</span>
      </label>
      <div className="tb-dialog-aktionen">
        <button type="button" className="tb-knopf tb-knopf-prim" disabled={laeuft}
          onClick={() => tun("punktSetzen", { datum, thema, dringend, text: text.trim() || null }, () => { setOffen(false); setText(""); setDringend(false); })}>
          {tt("An die GF")}
        </button>
        <button type="button" className="tb-knopf" onClick={() => { setOffen(false); setFehler(null); }}>{tt("Abbrechen")}</button>
      </div>
      {fehler ? <p className="tb-fehler" role="alert">{fehler}</p> : null}
    </div>
  );
}

export function Weitergeben({ datum, thema, kollegen = [], gegeben = [], heute, aktion, idPraefix = "dialog-wg" }) {
  const [offen, setOffen] = useState(false);
  const [an, setAn] = useState("");
  const [notiz, setNotiz] = useState("");
  const [fehler, setFehler] = useState(null);
  const [laeuft, setLaeuft] = useState(false);
  const liste = (Array.isArray(gegeben) ? gegeben : []).filter((w) => w && w.thema_id === thema && w.datum === datum && w.status !== "zurueckgezogen");
  const aktiv = liste.some((w) => ["angeboten", "angenommen"].includes(weitergabeZustand(w, heute)));
  const wahlId = idPraefix + "-wg-" + thema;
  async function tun(name, args, danach) {
    setLaeuft(true); setFehler(null);
    const r = await aktion(name, args);
    setLaeuft(false);
    const f = fehlerAus(r);
    if (f) setFehler(f); else if (danach) danach();
  }
  return (
    <div className="tb-dialog-wg" data-anker="tagesbericht.dialog.weitergeben">
      {liste.map((w) => {
        const z = weitergabeZustand(w, heute);
        return (
          <div key={w.id} className="tb-dialog-aktionen" data-weitergabe={w.id}>
            <span className="tb-dialog-marke">{tt("Weitergegeben an")} {w.an_name} · {tt(WEITERGABE_STATUS[z] || z)}</span>
            {z === "angeboten" ? <button type="button" className="tb-knopf" disabled={laeuft} onClick={() => tun("weitergabeZurueckziehen", { id: w.id })}>{tt("Zurückziehen")}</button> : null}
          </div>
        );
      })}
      {!aktiv && !offen ? (
        <div className="tb-dialog-aktionen">
          <button type="button" className="tb-knopf" onClick={() => setOffen(true)}>{tt("Weitergeben …")}</button>
        </div>
      ) : null}
      {!aktiv && offen ? (
        <div className="tb-dialog-form">
          <label className="tb-feld-label" htmlFor={wahlId}>{tt("An wen?")}</label>
          <JosanWahl id={wahlId} value={an} onChange={(e) => setAn(e.target.value)}>
            <option value="">{tt("— bitte wählen —")}</option>
            {(Array.isArray(kollegen) ? kollegen : []).map((k) => <option key={k.id} value={k.id}>{kollegeName(k)}</option>)}
          </JosanWahl>
          <label className="tb-feld-label" htmlFor={wahlId + "-notiz"}>{tt("Notiz (freiwillig)")}</label>
          <textarea id={wahlId + "-notiz"} className="tb-feld-text" value={notiz} maxLength={DIALOG_NOTIZ_MAX} onChange={(e) => setNotiz(e.target.value)} />
          <DiktatFuer feldId={wahlId + "-notiz"} feldLabel={tt("Notiz (freiwillig)")} />
          <p className="tb-hinweis">{tt("Die Person sieht nur die Aufgabe, den Tag und deine Notiz — nie deinen Bericht.")}</p>
          <div className="tb-dialog-aktionen">
            <button type="button" className="tb-knopf tb-knopf-prim" disabled={laeuft || !an}
              title={!an ? tt("Bitte zuerst eine Person wählen.") : ""}
              onClick={() => tun("weitergabeAnbieten", { thema, datum, an, notiz: notiz.trim() || null }, () => { setOffen(false); setAn(""); setNotiz(""); })}>
              {tt("Anbieten")}
            </button>
            <button type="button" className="tb-knopf" onClick={() => { setOffen(false); setFehler(null); }}>{tt("Abbrechen")}</button>
          </div>
        </div>
      ) : null}
      {fehler ? <p className="tb-fehler" role="alert">{fehler}</p> : null}
    </div>
  );
}
