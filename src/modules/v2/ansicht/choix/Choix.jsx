// ============================================================
//  V2 · ÉCRANS · choix/Choix.jsx (C2-ECRAN-CHOIX, lot 26, 19.12.2026) — sous le Vergleich (Zwilling-Steuerung) :
//  ① « Wie sicher ist die Antwort? » (concept 7.5) : les trois niveaux affichés, le cas atteint, le texte du produit,
//     ce qui manque pour monter d'un niveau, le domaine de validité, « optimal » seulement si prouvé ;
//  ② « Kosten oder Reserve zuerst? » (concept 8.2) : la proposition (Reserve vor Kosten) et le choix du décideur
//     (Kosten vor Reserve) par deux boutons ; l'ordre des variantes et la règle de CHAQUE comparaison.
//  Clé concept:v2_ecran_choix_1219 (AUS : l'élément de l'hôte, le même objet ; rien n'est calculé).
//  Übung fictive (choixWelt.js) ; aucun <select>, aucune taille en px ; rien n'est écrit, envoyé ni réservé.
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../../i18n.js";
import { V2Stil, NeuMarke } from "../Teile.jsx"; import { ohneKopieAn } from "../ohnekopie/schalter.js"; import { NichtGelesen } from "../ohnekopie/NichtGelesen.jsx";   /* C2-SANS-KOPIE (I159) : fix:v2_sans_kopie_1219 + echte_daten AN → « nicht gelesen » au lieu de l'Übung ; AUS : à l'octet */
import { v2ChoixAn } from "./schalter.js";
import { v2AbwaegungRangAn } from "../rang/schalter.js";
import { gewissheitTafel, abwaegungTafel, VORRANG, VORRANG_STANDARD, anzeige } from "./choixWelt.js";
import { STUFE_TEXT } from "../../szenario/anfrageTor.js";

const STUFEN = [3, 2, 1];
/** C2-MAQUETTE : au bureau, les variantes côte à côte (maquette, Vergleich) — libellé et valeur restent proches. */
const CHOIX_CSS = "@container v2e (min-width:46rem){.v2e .v2c-reihe{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.75rem 1.25rem}}";

export function Gewissheit() {
  const [fuhrpark, setFuhrpark] = useState(true);
  const t = useMemo(() => gewissheitTafel({ fuhrparkGelesen: fuhrpark }), [fuhrpark]); if (!t) return null;   // concept:v2_faisable_1219 AUS : la carte n'est pas rendue
  const g = t.gewissheit;
  return (
    <div className="v2e-karte v2e-neu" data-choix="gewissheit" data-fall={g.fall} data-stufe={g.stufe}>
      <NeuMarke />
      <p className="v2e-ueber">{tt("Gewissheit · Übung (fiktiv)")}</p>
      <h3>{tt("Wie sicher ist die Antwort?")}</h3>
      <p className="v2e-leise">{tt("Anfrage: C annehmen, A und B halten (Mo 14.12., 22–6 Uhr). Gerechnet auf einer Kopie; Annahmen verbrauchen keine echte Ressource.")}</p>
      <div className="v2e-wahl" role="group" aria-label={tt("Fuhrpark in der Kopie")}>
        <button type="button" aria-pressed={fuhrpark} data-fuhrpark="gelesen" onClick={() => setFuhrpark(true)}>{tt("Fuhrpark gelesen")}</button>
        <button type="button" aria-pressed={!fuhrpark} data-fuhrpark="fehlt" onClick={() => setFuhrpark(false)}>{tt("Fuhrpark nicht gelesen")}</button>
      </div>
      <ol className="v2e-stapel" aria-label={tt("Stufen der Gewissheit")} style={{ gap: ".25rem", listStyle: "none", padding: "0rem" }}>
        {STUFEN.map((s) => (
          <li key={s} data-stufe-zeile={s} aria-current={s === g.stufe ? "step" : undefined}>
            {s === g.stufe ? <b>{`${tt("Stufe")} ${s} · ${tt(STUFE_TEXT[s])}`}</b> : <span className="v2e-leise">{`${tt("Stufe")} ${s} · ${tt(STUFE_TEXT[s])}`}</span>}
          </li>
        ))}
      </ol>
      <p className="v2e-satz" data-gewissheit-text="">{tt(anzeige(g.text))}</p>
      {t.bester ? <p className="v2e-leise" data-bester="">{tt("Beste geprüfte Variante")}: <b>{tt(t.bester.name)}</b> · {tt(t.bester.abdeckung)}</p> : null}
      <p className="v2e-leise">{tt("Für die nächste Stufe")}:</p>
      {g.fuerNaechsteStufe.length
        ? <ul className="v2e-leise" data-naechste="">{g.fuerNaechsteStufe.map((x) => <li key={x}>{tt(anzeige(x))}</li>)}</ul>
        : <p className="v2e-leise" data-naechste="">{tt("Nichts: die höchste Stufe ist erreicht.")}</p>}
      <p className="v2e-leise" data-optimal={g.optimal ? "ja" : "nein"}>{tt(g.optimalText)}</p>
      <p className="v2e-leise" data-geltung="">{tt(anzeige(t.geltung))}</p>
    </div>
  );
}

export function Abwaegung() {
  const [vorrang, setVorrang] = useState(VORRANG_STANDARD);
  const rangAn = v2AbwaegungRangAn();   // C2-ABWAEGUNG-RANG : AUS → même calcul qu'avant
  const t = useMemo(() => abwaegungTafel({ vorrang, rang: rangAn }), [vorrang, rangAn]);
  return (
    <div className="v2e-karte v2e-neu" data-choix="abwaegung" data-vorrang={t.vorrang}>
      <NeuMarke />
      <p className="v2e-ueber">{tt("Abwägung · Übung (fiktiv)")}</p>
      <h3>{tt("Kosten oder Reserve zuerst?")}</h3>
      <p className="v2e-leise">{tt("Pflichten, feste Zusagen und tragender Dienst stehen immer vorne. Nur dahinter wählt die Entscheidung zwischen Reserve und Kosten.")}</p>
      <div className="v2e-wahl" role="group" aria-label={tt("Vorrang")}>
        {Object.entries(VORRANG).map(([k, text]) => (
          <button key={k} type="button" aria-pressed={t.vorrang === k} data-vorrang-knopf={k} onClick={() => setVorrang(k)}>{tt(text)}</button>
        ))}
      </div>
      <style>{CHOIX_CSS}</style><ol className="v2e-stapel v2c-reihe" aria-label={tt("Reihenfolge der Varianten")} style={{ gap: ".5rem", listStyle: "none", padding: "0rem" }}>{/* C2-MAQUETTE : le rang est dans le titre (« 1. Sparsam ») — pas de double numéro */}
        {t.zeilen.map((z) => (
          <li key={z.key} data-variante={z.key}>
            <b>{`${z.platz}. ${tt(z.titel)}`}</b>
            <div className="v2e-vgl-zeile"><span className="v2e-leise">{tt("Dienst")}</span><span>{tt(z.dienst)} ({z.abgedeckt})</span></div>
            <div className="v2e-vgl-zeile"><span className="v2e-leise">{tt("Kosten")}</span><span data-kosten="">{tt(z.kosten)}</span></div>
            <div className="v2e-vgl-zeile"><span className="v2e-leise">{tt("Übersteht „V-R fällt aus“")}</span><span>{tt(z.widersteht ? "ja" : "nein")}</span></div>
          </li>
        ))}
      </ol>
      <p className="v2e-leise">{tt("Regel jedes Vergleichs")}:</p>
      <ul className="v2e-leise" data-vergleiche="">{t.vergleiche.map((x) => <li key={x}>{tt(x)}</li>)}</ul>
      <p className="v2e-leise" data-regel="">{tt("Reihenfolge der Kriterien")}: {t.regel.map((x) => tt(x)).join(" › ")}</p>
      <p className="v2e-leise">{tt(t.hinweis)} {tt("Nichts wird gespeichert oder gebucht.")}</p>
    </div>
  );
}

export function Inhalt() {
  return (
    <section className="v2e" aria-label={tt("Gewissheit und Abwägung")} data-anker="v2.choix" data-v2-choix="">
      <V2Stil />
      <Gewissheit />
      <Abwaegung />
    </section>
  );
}

/** Le raccord dans l'hôte V2Vergleich, par-dessus mitStrategie : clé AUS → l'élément de l'hôte, inchangé (même objet). */
export function mitChoix(element) {
  if (!v2ChoixAn()) return element; if (ohneKopieAn()) return <>{element}<NichtGelesen titel="Gewissheit und Abwägung" anker="v2.choix" /></>;
  return <>{element}<Inhalt /></>;
}
