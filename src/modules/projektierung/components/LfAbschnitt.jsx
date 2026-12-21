// ============================================================
//  PROJEKTIERUNG · LA LF-SIGNALISIERUNG DANS LE DOSSIER
//
//  Le même formulaire et le même calcul que l'outil libre (`LfFormular`,
//  `lfEingabePlanen()`), mais relié à un Sicherungsplan : la saisie se
//  pré-remplit depuis le plan lu (`lfAusPlan()`) et se range dans le dossier,
//  champ d'option `lf` = la liste des Lf-Signalisierungen (une par Betra ou
//  par phase ; chacune porte plusieurs Langsamfahrstellen).
//
//  Écriture : une frappe ne part pas au dossier, elle vit dans l'écran ; le
//  dossier est écrit quand le champ est quitté, et tout de suite pour un
//  choix, une case ou un bouton. Un dossier verrouillé ne s'écrit pas.
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { lfAusBetra, lfAusPlan, lfBerechnen, lfGleiseMitLangsamfahrt, lfLeereEingabe, lfListe } from "../lfAusPlan.js";
import { hinweisText } from "../hinweisText.js";
import { LfFormular } from "./LfBereich.jsx";

/** Contrat des sections (règle 14) : seules les props utiles sont lues. */
export function LfAbschnitt({ plan, modell, optionen, setzen, nurLesen, toast, firma }) {
  const opt = optionen || {};
  const gespeichert = lfListe(opt.lf);
  const bild = JSON.stringify(gespeichert);
  const [liste, setListe] = useState(gespeichert);
  const [aktiv, setAktiv] = useState(0);
  // `quelle` : ce que le dossier portait au dernier rendu ; `gesendet` : ce
  // que cet écran y a écrit. Le dossier change sans nous → l'écran le suit.
  const [quelle, setQuelle] = useState(bild);
  const [gesendet, setGesendet] = useState(bild);
  if (bild !== quelle) {
    setQuelle(bild);
    if (bild !== gesendet) { setListe(gespeichert); setGesendet(bild); }
  }
  const zu = nurLesen === true;
  const index = Math.min(aktiv, Math.max(0, liste.length - 1));

  const speichern = (neu) => {
    if (zu) return;
    const text = JSON.stringify(neu);
    if (text === gesendet) return;
    const ok = setzen ? setzen("lf", neu.length ? neu : undefined) : false;
    if (ok === false) { toast && toast(tt("Die Lf-Signalisierung konnte nicht im Dossier gespeichert werden.")); return; }
    setGesendet(text);
  };
  const ersetzen = (neu, sofort) => { setListe(neu); if (sofort) speichern(neu); };
  const naechsteId = () => liste.reduce((max, x) => Math.max(max, Number(x.id) || 0), 0) + 1;
  const ausPlan = () => { const { eingabe } = lfAusPlan(modell, plan, { ...opt, lf: liste }); ersetzen([...liste, eingabe], true); setAktiv(liste.length); };
  // La Betra du dossier porte des Langsamfahrstellen : elles deviennent une saisie, comparée ensuite à ses signaux.
  const betraLa = ((opt.betra && opt.betra.langsamfahrstellen) || []).length;
  const ausBetra = () => {
    const { eingabe } = lfAusBetra(modell, plan, { ...opt, lf: liste });
    if (!eingabe) { toast && toast(tt("Die erfasste Betra enthält keine vollständige Langsamfahrstelle.")); return; }
    ersetzen([...liste, eingabe], true); setAktiv(liste.length);
  };
  const abgleich = betraLa > 0 && liste.length > 0 ? lfBerechnen(modell, plan, liste, opt.betra).hinweise.filter((h) => /^lf_betra_/.test(h.code)) : null;
  const leer = () => { ersetzen([...liste, lfLeereEingabe({ id: naechsteId() })], true); setAktiv(liste.length); };
  const entfernen = () => { ersetzen(liste.filter((_, i) => i !== index), true); setAktiv(Math.max(0, index - 1)); };
  const langsam = lfGleiseMitLangsamfahrt(modell).length;

  return (
    <div data-anker="projektierung-lfabschnitt" onBlur={() => speichern(liste)}>
      <section className="sec" data-anker="projektierung-lfabschnitt-liste">
        <div className="sec-h"><span className="sec-n">🔻</span><span className="sec-t">{tt("LF-SIGNALISIERUNG")} ({liste.length})</span>
          {!zu && <div className="sec-act no-print">
            <button className="btn-prim" data-anker="projektierung-lfabschnitt-aus-plan" disabled={!modell} title={!modell ? tt("In diesem Dossier liegt kein gelesener Sicherungsplan.") : ""} onClick={ausPlan}>{tt("Aus dem Sicherungsplan vorbelegen")}</button>{" "}
            {betraLa > 0 && <><button className="btn-prim" data-anker="projektierung-lfabschnitt-aus-betra" onClick={ausBetra}>{tt("Aus der Betra übernehmen")} ({betraLa})</button>{" "}</>}
            <button className="btn-ghost" data-anker="projektierung-lfabschnitt-leer" onClick={leer}>{tt("Leere Lf-Signalisierung")}</button>
          </div>}</div>
        <div className="sec-b">
          {liste.length === 0 && <div className="hint" data-anker="projektierung-lfabschnitt-keine">
            {betraLa > 0
              ? tt("Die erfasste Betra nennt Langsamfahrstellen. Für dieses Dossier ist noch keine Lf-Signalisierung angelegt, sie lässt sich aus der Betra übernehmen.")
              : langsam > 0
              ? tt("Der Sicherungsplan setzt die Geschwindigkeit an der Arbeitsstelle herab. Für dieses Dossier ist noch keine Lf-Signalisierung angelegt.")
              : tt("Für dieses Dossier ist keine Lf-Signalisierung angelegt.")}</div>}
          {liste.length > 0 && <div className="seg no-print" data-anker="projektierung-lfabschnitt-wahl">
            {liste.map((x, i) => <button key={x.id ?? i} className={i === index ? "btn-prim" : "btn-ghost"} data-anker={`projektierung-lfabschnitt-wahl-${i + 1}`} onClick={() => setAktiv(i)}>
              {`${tt("Lf-Signalisierung")} ${i + 1}${x.kopf && x.kopf.betraNr ? ` · ${x.kopf.betraNr}` : ""}`}</button>)}
            {!zu && <button className="linkbtn" data-anker="projektierung-lfabschnitt-entfernen" onClick={entfernen}>{tt("Diese Lf-Signalisierung entfernen")}</button>}
          </div>}
          <div className="fns">{tt("Die Lf-Signalisierungen werden mit dem Dossier gespeichert. Der Bremsweg der Strecke und die Fahrtrichtung stehen nicht im Sicherungsplan und werden eingegeben.")}</div>
        </div>
      </section>
      {abgleich && <section className="sec" data-anker="projektierung-lfabschnitt-betra-abgleich" data-abweichungen={abgleich.length}>
        <div className="sec-h"><span className="sec-n">⚖️</span><span className="sec-t">{tt("ABGLEICH MIT DEN SIGNALEN DER BETRA")}</span></div>
        <div className="sec-b">
          {abgleich.length === 0
            ? <div className="hint"><span className="kf-chip gruen">{tt("stimmt überein")}</span>{" "}{tt("Jedes Signal, das die Betra für ihre Langsamfahrstellen nennt, steht in der Berechnung am selben Kilometer.")}</div>
            : abgleich.map((h, i) => <div key={`${h.code}-${i}`} className="hint" data-anker={`projektierung-lfabschnitt-betra-abgleich-${h.code}`}>
              <span className="kf-chip orange">{tt("weicht ab")}</span>{" "}{tt(hinweisText(h))}</div>)}
        </div>
      </section>}
      {liste[index] && <LfFormular key={liste[index].id ?? index} wert={liste[index]} nurLesen={zu} anker="projektierung-lfabschnitt-lf" toast={toast} firma={firma}
        titel={`${tt("LF-SIGNALISIERUNG")} ${index + 1} · ${tt("ANGABEN")}`}
        onWert={(neu, sofort) => ersetzen(liste.map((x, i) => (i === index ? neu : x)), sofort)} />}
    </div>
  );
}

export default LfAbschnitt;
