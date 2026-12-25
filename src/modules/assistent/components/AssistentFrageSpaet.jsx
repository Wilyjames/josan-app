// ============================================================
//  M3.perf-plan (11.11.2026) — « FRAGE AN JOSAN » DU WOCHENPLAN, CHARGÉ AU PREMIER GESTE.
//
//  MESURÉ (boot-bank, Dispo, view:plan, CPU×4, RTT 250 ms) : l'ouverture du
//  Wochenplan tirait le chunk AssistentFrage (64 Ko gz, dont l'index du
//  manuel) pour un champ vide que la Dispo n'utilise pas à chaque ouverture.
//
//  Cette coquille rend le MÊME DOM que AssistentFrage au repos (non `gross`,
//  fil vide) : libellé, fil vide, champ, micro si le navigateur dicte,
//  « Fragen » grisé, pied. Ses dépendances (FRAGEN, stimme, feldPassung, i18n)
//  sont déjà dans le chunk partagé du démarrage. Le vrai composant se charge
//  au survol, au focus ou au premier geste ; il prend alors la place de la
//  coquille avec ce qui a été tapé, le focus revient dans SON champ, et un
//  « Entrée » ou un clic micro donné pendant le chargement est rejoué.
//  `gross`, ou des notifications à montrer : le vrai composant tout de suite.
// ============================================================
import { useEffect, useRef, useState } from "react";
import { tt } from "../../../i18n.js";
import { FRAGEN } from "../../../lib/assistent/faktenraum.js"; import { beispielSatz } from "../platzhalter.js";
import { usePasstPlatzhalter } from "../../../lib/feldPassung.js";
import { dikatVerfuegbarWahl } from "../stimmeGeraet.js"; import { schalterAn } from "../../../lib/schalterKarte.js"; import LinienIcon from "../../gemeinsam/LinienIcon.jsx";   /* M13 05.12 V8 */

let LADUNG = null;
/** Le vrai composant (une seule ladung partagée). */
const echtLaden = () => (LADUNG ||= import("./AssistentFrage.jsx").catch((e) => { LADUNG = null; throw e; }));

export default function AssistentFrageSpaet(props) {
  const { gross = false, meldungen = null, beispiele = null, startText = "" } = props;
  const sofort = !!gross || (Array.isArray(meldungen) && meldungen.length > 0);
  const [Echt, setEcht] = useState(null);
  const [text, setText] = useState(startText);
  const nachher = useRef({ fokus: false, auswahl: null, tat: null });
  // AP-C (13.12) : josan:assistent_premium_1213 — la coquille dit « je charge » après le premier geste (AUS : aucun attribut, DOM inchangé).
  const [geweckt, setGeweckt] = useState(false);
  const wecken = () => {
    setGeweckt(true);
    echtLaden().then((m) => setEcht(() => m.default)).catch((e) => console.warn("[assistent] chunk nicht geladen", e));
  };
  useEffect(() => { if (sofort) wecken(); }, [sofort]);
  // Le vrai composant est posé : le focus et le geste en attente le rejoignent.
  useEffect(() => {
    if (!Echt) return;
    const { fokus, auswahl, tat } = nachher.current;
    nachher.current = { fokus: false, auswahl: null, tat: null };
    if (typeof document === "undefined") return;
    const feld = document.getElementById("assistent-eingabe");
    if (fokus && feld) { feld.focus(); if (auswahl && feld.setSelectionRange) { try { feld.setSelectionRange(auswahl[0], auswahl[1]); } catch { /* type sans sélection */ } } }
    const ziel = tat ? document.querySelector(`[data-anker="assistent.${tat}"]`) : null;
    if (ziel && !ziel.disabled) ziel.click();
  }, [Echt]);

  const liste = Array.isArray(beispiele) && beispiele.length ? beispiele : Object.keys(FRAGEN);
  const platzhalter = FRAGEN[liste[0]] ? tt(beispielSatz(liste[0], props.welt)) : tt("Frag mich etwas …");
  const [eingabeFeld, eingabePh, eingabeTitel] = usePasstPlatzhalter(platzhalter, tt("Frag mich etwas …"));

  if (Echt) return <Echt {...props} startText={text} />;
  if (sofort) return null;
  const merke = (ev, tat = null) => {
    const f = ev && ev.target && ev.target.id === "assistent-eingabe" ? ev.target : null;
    nachher.current = { fokus: !!f || nachher.current.fokus, auswahl: f ? [f.selectionStart, f.selectionEnd] : nachher.current.auswahl, tat: tat || nachher.current.tat };
    wecken();
  };
  const kannDiktieren = dikatVerfuegbarWahl() === true;
  return (
    <section className="card ja" data-anker="assistent.feld"
      data-ap-spaet={schalterAn("josan:assistent_premium_1213") ? (geweckt ? "laedt" : "ruhe") : undefined} onPointerEnter={wecken} onFocus={(ev) => merke(ev)}>
      <label className="lbl" htmlFor="assistent-eingabe">{tt("Frage an Wily")}</label>
      <div className="ja-faden" data-anker="assistent.faden"><span /></div>
      <div className="ja-eingabe">
        <input id="assistent-eingabe" className="inp ja-inp" data-anker="assistent.eingabe"
          value={text} placeholder={eingabePh} ref={eingabeFeld} title={eingabeTitel}
          aria-label={tt("Frage an Wily")}
          onChange={(ev) => { setText(ev.target.value); merke(ev); }}
          onKeyDown={(ev) => { if (ev.key === "Enter") merke(ev, "fragen"); }} />
        {kannDiktieren ? (
          <button type="button" className="ja-ic ja-ic-gross" data-anker="assistent.mikro"
            aria-pressed={false} title={tt("Frage einsprechen")}
            aria-label={tt("Frage einsprechen")} onClick={(ev) => merke(ev, "mikro")}>
            <span aria-hidden="true"><LinienIcon name="mikro" size={18} /></span>
          </button>
        ) : null}
        <button type="button" className="ja-btn ja-btn-stark" data-anker="assistent.fragen"
          disabled={!String(text).trim()} onClick={(ev) => merke(ev, "fragen")}>{tt("Fragen")}</button>
      </div>
      <p className="ja-fuss" title={tt("Erkennung in der App; unverstandene Sätze formuliert eine KI um. Die Antwort entsteht aus den Daten der App.")}>
        {tt("Antworten aus den Daten der App. Unklare Sätze formuliert eine KI um.")}
      </p>
    </section>
  );
}
