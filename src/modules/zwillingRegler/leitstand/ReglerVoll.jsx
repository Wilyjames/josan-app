// ============================================================
//  Z1 · CORRECTIONS APRÈS L'AUDIT (13.12.2026) — LE REGLER COMPLET : trois onglets de plus dans « Regler & Simulation »
//   · « Fristen »   (clé zwilling:fristen_wirken_1213) : les 5 sortes × 3 portées ; chaque Frist connue, sa valeur réglée
//                     par portée, la valeur d'hier, où elle agit ; la Leitung règle ou retire (zwilling_frist_setzen) ;
//   · « Glieder »   (clé zwilling:leitstand_voll_1213) : chaque maillon de la chaîne, son Ist des dernières semaines, son
//                     Soll et l'atteignable, les paramètres qui agissent dessus et leurs effets croisés sur les autres maillons ;
//   · « Vergleich » (même clé) : deux scénarios côte à côte (Personal fällt aus, Baustelle fällt aus, Büro fehlt, ou un
//                     scénario enregistré) — simuler ne change jamais rien.
//  Les classes zrg-* sont celles du panneau (ReglerSeite.jsx) : jetons du design, clair et sombre. Aucun <select>, aucun
//  champ date. Un bouton désactivé dit pourquoi.
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { DROLE_LABEL } from "../../../lib/roles.js";
import { BUERO_PROFILE } from "../stand.js";
import { GLIEDER } from "../stundenKette.js";
import { fristenKatalog, fristGefunden, fristEinheitenFuer, fristEinheitZumSpeichern } from "./fristenWirken.js";   // Q1 ② : le catalogue d'hier, plus les Fristen de Q1 sous la clé
import { anteileAusHistorie, sollJeGliederVoll, ketteVoll } from "./kette.js";
import { useLeitstandDaten } from "./laden.js";
import { SIM_ARTEN, simulieren, vorschauZeilen, vergleichen } from "./simulator.js";
import { zeitraumFenster } from "./ausnahmen.js"; import { q2An } from "../q2/schalter.js"; import { sollDatum, sollDatumText } from "../q2/sollDatum.js"; import FristRejeu from "../q2/FristRejeu.jsx";
import WeitereStellschrauben from "./WeitereStellschrauben.jsx";   // HF1 ligne 12
import { q1SollOptionen } from "../q1Konzept/rechnen.js";   // Q1 batch ① (zwilling:q1_konzept_1213) ; AUS : {}
import { q6An } from "../q6/schalter.js";   // Q6 l.209 : effets croisés mesurés et rejeu sur 4 semaines (AUS : rien ne change)
import { wirkungGemessen } from "../q6/wirkung.js";
import { WirktAuf } from "../q6/WirktAuf.jsx";
import { HebelRejeu } from "../q6/HebelRejeu.jsx";
import FristDurchspielen from "../q1Konzept/FristDurchspielen.jsx";   // Q1 #68 (zwilling:q1_konzept_1213) : l'effet avant « Speichern » ; AUS : rien
import { zielOhneHebelGrund } from "./ziele.js";   // Q1 #22 (zwilling:q1_konzept_1213) : pas d'objectif sans levier ; AUS : null
import { FRISTEN_KATALOG } from "./fristenWirken.js";
import { GliederVoll, VergleichVoll } from "./ReglerF2b.jsx"; import { nurAnsehen, planspielRechteAn } from "../../../lib/planspielRecht1223.js"; import NurAnsehen from "../NurAnsehen.jsx";

const zahl = (x) => (x == null ? "—" : new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 }).format(x));
const profilName = (p) => DROLE_LABEL[p] || p;
const EINZAHL = Object.freeze({ werktage: "Werktag", tage: "Tag", stunden: "Stunde" });
const einheitText = (n, e) => tt(Number(n) === 1 ? EINZAHL[e] : (EINHEITEN.find(([k]) => k === e) || [e, e])[1]);
const ARTEN = Object.freeze([["objektiv", "Ziel"], ["schritt", "Schritt"], ["relance", "Erinnerung"], ["vorwarnung", "Vorwarnung"], ["veraltet", "Veraltet nach"]]);
const PORTEES = Object.freeze([["firma", "Firma"], ["projekt", "Projekt"], ["profil", "Profil"]]);
const EINHEITEN = Object.freeze([["werktage", "Werktage"], ["tage", "Tage"], ["stunden", "Stunden"]]);

/** Les paramètres de chaque maillon et leurs effets croisés (le maillon réglé, puis ceux qu'il touche en aval). */
export const GLIED_PARAMETER = Object.freeze({
  2: [{ art: "vorwarnung", element: "abfahrt", einheit: "stunden", hier: 72, text: "Dringlichkeit vor Schichtbeginn", wirkt: [2, 3] },
    { art: "objektiv", element: "plan_bestaetigt", einheit: "tage", hier: 2, text: "Plan vor Wochenbeginn bestätigt", wirkt: [2, 3] }],
  3: [{ art: "objektiv", element: "plan_bestaetigt", einheit: "tage", hier: 2, text: "Plan vor Wochenbeginn bestätigt", wirkt: [3, 4] },
    { art: "objektiv", element: "abwesenheit_tag", einheit: "tage", hier: 1, text: "Abwesenheit am selben Tag qualifiziert", wirkt: [2, 3] }],
  4: [{ art: "objektiv", element: "abwesenheit_tag", einheit: "tage", hier: 1, text: "Abwesenheit am selben Tag qualifiziert", wirkt: [4, 6] }],
  5: [{ art: "objektiv", element: "ln_3t", einheit: "werktage", hier: 3, text: "LN spätestens nach der Woche versendet", wirkt: [5, 7] },
    { art: "objektiv", element: "ruecklauf_2t", einheit: "werktage", hier: 2, text: "Rücklauf geprüft", wirkt: [5, 7] }],
  6: [{ art: "objektiv", element: "vorschuss_2t", einheit: "werktage", hier: 2, text: "Vorschüsse entschieden", wirkt: [6] }],
  7: [{ art: "objektiv", element: "ln_3t", einheit: "werktage", hier: 3, text: "LN spätestens nach der Woche versendet", wirkt: [7] }],
});

// ------------------------------------------------------------
//  FRISTEN
// ------------------------------------------------------------
export function FristenTab({ daten, P, melden, neu, start = null }) {
  const darf = daten && daten.darf_regeln === true;
  const liste = (daten && Array.isArray(daten.fristen) ? daten.fristen : []);
  const [art, setArt] = useState((start && start.art) || "objektiv");
  const [element, setElement] = useState((start && start.element) || "");
  const [portee, setPortee] = useState("firma");
  const [ref, setRef] = useState("");
  const [wert, setWert] = useState("");
  const [einheit, setEinheit] = useState((start && start.einheit) || "werktage");
  const [laeuft, setLaeuft] = useState(false);
  const vorschlaege = fristenKatalog().filter((f) => f.art === art && !f.element.includes("<"));
  const n = Number(String(wert).replace(",", "."));
  const wertOk = wert !== "" && Number.isFinite(n) && n > 0 && n <= 3650;
  const refOk = portee === "firma" || String(ref).trim().length > 0;
  const elOk = /^[A-Za-z0-9_#:.-]{1,120}$/.test(element.trim());
  const grund = !darf ? nurAnsehen("Nur die Leitung stellt Fristen ein.") : !elOk ? "Zuerst ein Element wählen oder eingeben." : !refOk ? "Zuerst Profil oder Projekt wählen." : zielOhneHebelGrund(art, element.trim()) || (!wertOk ? "Bitte einen Wert über 0 eingeben." : null);   // Q1 #22 : AUS → null, la chaîne d'hier
  const setzen = async (w) => {
    setLaeuft(true);
    try {
      const r = await P.fristSetzen({ art, element: element.trim(), portee, ref: portee === "firma" ? "" : String(ref).trim(), wert: w, einheit: fristEinheitZumSpeichern(art, element, einheit), grund: "Regler · Fristen" });
      melden(r, w == null ? "Frist entfernt — der Wert von gestern gilt wieder." : "Frist gespeichert — sie wirkt ab jetzt.");
      if (!r.fehler) { setWert(""); await neu(); }
    } finally { setLaeuft(false); }
  };
  return (
    <>
      <p className="zrg-hinweis">{tt("Jede Frist in fünf Sorten und drei Reichweiten. Die genaueste gewinnt: Profil vor Projekt vor Firma. Ohne Einstellung gilt der Standard.")}</p>
      <section className="zrg-block" data-anker="zwilling.regler.fristen">
        <h3>{tt("Bekannte Fristen")}</h3>
        <ul className="zrg-liste">
          {fristenKatalog().map((f) => {
            const eigene = liste.filter((x) => x.art === f.art && (f.element.includes("<") ? /#\d$/.test(x.element) : x.element === f.element));
            return (
              <li key={`${f.art}:${f.element}`} className="zrg-zeile" data-frist={`${f.art}:${f.element}`}>
                <div className="zrg-oben"><span className="zrg-marke" data-ton="info">{tt(ARTEN.find(([k]) => k === f.art)[1])}</span><span className="zrg-meta">{tt(f.wo.split(": ")[0])}</span></div>
                <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: "var(--tbd-s3)", minWidth: 0 }}>
                  <h4 style={{ minWidth: 0, overflowWrap: "anywhere" }}>{tt(f.wo.split(": ").slice(1).join(": ") || f.wo)}</h4>
                  <b style={{ whiteSpace: "nowrap", fontSize: "var(--tbd-t-lg)", fontVariantNumeric: "tabular-nums", color: eigene.length ? "var(--tbd-gold-tief)" : "var(--tbd-ink)" }}>
                    {eigene.length ? `${zahl(Number(eigene[0].wert))} ${einheitText(eigene[0].wert, eigene[0].einheit)}` : f.hier == null ? tt("wie im Modell") : `${zahl(f.hier)} ${einheitText(f.hier, f.einheit)}`}</b>
                </div>
                <span className="zrg-meta">{eigene.length ? eigene.map((x) => `${tt("eingestellt")} · ${tt((PORTEES.find(([k]) => k === x.portee) || [0, "Kunde"])[1])}${x.portee_ref ? ` ${x.portee === "profil" ? tt(profilName(x.portee_ref)) : x.portee_ref}` : ""}: ${zahl(Number(x.wert))} ${einheitText(x.wert, x.einheit)}`).join(" · ") + (f.hier != null ? ` · ${tt("Standard")} ${zahl(f.hier)} ${einheitText(f.hier, f.einheit)}` : "") : tt("Standard — noch nichts eingestellt")}</span>
                {!f.element.includes("<") ? <div className="zrg-reihe"><button type="button" className="zrg-knopf" onClick={() => { setArt(f.art); setElement(f.element); setEinheit(f.einheit); }}>{tt("Einstellen")}</button></div> : null}
              </li>
            );
          })}
        </ul>
      </section>
      <section className="zrg-block" data-anker="zwilling.regler.frist.form">
        <h3>{tt("Frist einstellen")}</h3>
        <ul className="zrg-chips" aria-label={tt("Sorte")}>{ARTEN.map(([k, l]) => <li key={k}><button type="button" className="zrg-chip" aria-pressed={art === k} onClick={() => { setArt(k); setElement(""); }}>{tt(l)}</button></li>)}</ul>
        {vorschlaege.length ? <ul className="zrg-chips" aria-label={tt("Element")}>{vorschlaege.map((f) => <li key={f.element}><button type="button" className="zrg-chip" aria-pressed={element === f.element} onClick={() => { setElement(f.element); setEinheit(f.einheit); }}>{tt(f.wo.split(": ").slice(1).join(": ") || f.element)}</button></li>)}</ul> : null}
        <input className="zrg-eingabe" type="text" value={element} onChange={(e) => setElement(e.target.value)} placeholder={tt(art === "schritt" ? "Modell#Schritt, z. B. aufnahme#2" : "Element")} aria-label={tt("Element")} />
        <ul className="zrg-chips" aria-label={tt("Reichweite")}>{PORTEES.map(([k, l]) => <li key={k}><button type="button" className="zrg-chip" aria-pressed={portee === k} onClick={() => { setPortee(k); setRef(""); }}>{tt(l)}</button></li>)}</ul>
        {portee === "profil" ? <ul className="zrg-chips" aria-label={tt("Profil")}>{BUERO_PROFILE.map((p) => <li key={p}><button type="button" className="zrg-chip" aria-pressed={ref === p} onClick={() => setRef(p)}>{tt(profilName(p))}</button></li>)}</ul> : null}
        {portee === "projekt" ? <input className="zrg-eingabe" type="text" value={ref} onChange={(e) => setRef(e.target.value)} placeholder={tt("Projekt")} aria-label={tt("Projekt")} /> : null}
        <div className="zrg-reihe" style={{ justifyContent: "flex-start" }}>
          <input className="zrg-eingabe" style={{ width: "7rem" }} type="text" inputMode="decimal" value={wert} onChange={(e) => setWert(e.target.value.replace(/[^0-9.,]/g, ""))} placeholder={tt("Wert")} aria-label={tt("Wert")} />
          <ul className="zrg-chips" aria-label={tt("Einheit")}>{fristEinheitenFuer(art, element, EINHEITEN).map(([k, l]) => <li key={k}><button type="button" className="zrg-chip" aria-pressed={einheit === k} onClick={() => setEinheit(k)}>{tt(l)}</button></li>)}</ul>
        </div>{q2An() ? <FristRejeu key={`${art}:${element}:${einheit}:${wertOk ? n : ""}`} art={art} element={element} einheit={einheit} neu={wertOk ? n : null} fristen={liste} rpc={P && P.fristRejeu ? P.fristRejeu : null} /> : null}
        <FristDurchspielen art={art} element={element} wert={wertOk ? n : null} P={P} />
        {darf && elOk && refOk && zielOhneHebelGrund(art, element.trim()) ? <p className="zrg-hinweis" role="note" data-ton="warn">{tt(zielOhneHebelGrund(art, element.trim()))}</p> : null}
        {!darf && planspielRechteAn() ? <NurAnsehen klasse="zrg-hinweis" /> : <div className="zrg-reihe">
          <button type="button" className="zrg-knopf" disabled={laeuft || !darf || !elOk || !refOk} title={!darf ? tt(nurAnsehen("Nur die Leitung stellt Fristen ein.")) : !elOk || !refOk ? tt(grund) : undefined} onClick={() => setzen(null)}>{tt("Entfernen")}</button>
          <button type="button" className="zrg-knopf" data-haupt="" data-geste="frist-speichern" disabled={laeuft || !!grund} title={grund && !laeuft ? tt(grund) : undefined} onClick={() => setzen(n)}>{tt("Speichern")}</button>
        </div>}
      </section>
    </>
  );
}

// ------------------------------------------------------------
//  GLIEDER et VERGLEICH — lot F2B : en premium, avec la cinquième boucle, les effets croisés mesurés et le simulateur
//  commun (ReglerF2b.jsx). Les noms d'hier restent (ReglerSeite.jsx les monte).
// ------------------------------------------------------------
export function GliederTab(props) { return <GliederVoll {...props} parameter={GLIED_PARAMETER} />; }
export function VergleichTab(props) { return <VergleichVoll {...props} />; }
