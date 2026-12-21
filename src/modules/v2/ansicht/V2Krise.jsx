// ============================================================
//  V2 · ÉCRANS · V2Krise.jsx — « Krise A · B · C » (concept ch. 09, 10.3 « Scénarios » ; maquette #krise).
//  Clé concept:v2_ecran_krise_1217 (AUS : rien, aucun calcul). Monté dans l'onglet « Szenarien » de la Zwilling-Steuerung
//  (etape7/ReglerSeite.jsx, ligne existante complétée). Tout sur COPIE (bandeaux « Simulation » et « Kopie »).
//  Le lit qui manque : « zu bestätigen » ; « Booking », « Airbnb » et « Suchfiche kopieren » utilisent les outils
//  EXISTANTS de l'Unterkunft (suchLinks, suchFiche), chargés seulement au clic. Josan ne réserve jamais.
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { v2SichtbarFuerIch, V2_ECRAN_KRISE } from "./schalter.js";   /* C2-MONTAGES-C2 (F33) : porte par profil (concept:v2_pilot_profil_1219 AUS = schalterAn) */
import { kriseBild } from "./krise.js";
import { PLAENE } from "./kriseWelt.js";
import { kennungText, kennungTitel } from "./ohneIdNull.js"; /* K-OHNE-ID-NULL (concept:v2_ohne_id_null_1219 ; AUS : à l'octet) */ import { V2Stil, NeuMarke, KopieBand, VerdiktChip, VerdiktBlock } from "./Teile.jsx"; import { appTorTeil } from "../kern/appTor.js"; import { datenWahl } from "../anschluss/schalter.js"; import { EchtKrise } from "../anschluss/EchtAnsicht.jsx"; import { kriseVollDazu } from "./krise/Krise1640.jsx"; import FahrzeugFahrten from "./warum/FahrzeugFahrten.jsx"; import { KostenZelle } from "./zwilling/kriseFinition.jsx"; import { kriseFinitionAn, festSatz } from "./zwilling/kriseFinition.js";   /* fenêtre P lot P-B : concept:v2_krise_finition_1218 (AUS : à l'octet) */   /* V2-RACCORD LOT 4 : concept:v2_echte_daten_1217 (AUS : la copie, à l'octet) */ import { nachweisDazu } from "./ressourcen/nachweisHost.jsx";   /* C2-RESSOURCES : concept:v2_ressourcen_1219 AN → le Machbarkeitsnachweis (7.9) dessous ; AUS : l'élément tel quel, rien chargé */ import { ArbeitsstandMarke } from "./ArbeitsstandMarke.jsx";   /* C2-AUDIT-04-05 : concept 5.5 (concept:v2_audit_04_05_1219 ; AUS : rien) */ import { fristenDazu } from "./fristen/fristenHost.jsx";   /* C2-FRISTEN-FRAGIL : concept 8.3, 8.4 (concept:v2_fristen_fragil_1219 ; AUS : l'élément tel quel, rien chargé) */

const werkzeuge = () => { const f = appTorTeil("unterkunft"); return typeof f === "function" ? f() : Promise.reject(new Error("Unterkunft-Modul nicht geladen")); };   // A61 (C) : suchLinks/suchFiche par la porte (déposée hors V2 par l'hôte de l'app, appTorSetzen), plus d'import dynamique de unterkunft/entscheidung.js (→ roles → paie)

function Bett({ b }) {
  const [meldung, setMeldung] = useState("");
  if (!b) return null;
  const s = b.suche;
  const oeffnen = async (key) => {
    const m = await werkzeuge();
    const l = m.suchLinks({ ort: s.ort, anreise: s.anreise, abreise: s.abreise, personen: s.personen }).find((x) => x.key === key);
    if (l && typeof window !== "undefined") window.open(l.url, "_blank", "noopener");
  };
  const kopieren = async () => {
    const m = await werkzeuge();
    const t = m.suchFiche({ ort: s.ort, anreise: s.anreise, abreise: s.abreise, naechte: s.naechte, personen: s.personen });
    try { await navigator.clipboard.writeText(t); setMeldung("Suchfiche kopiert."); } catch { setMeldung("Kopieren nicht möglich: die Suchfiche steht im Unterkunft-Modul."); }
  };
  return (
    <div className="v2e-karte v2e-neu" data-anker="v2.krise.bett">
      <NeuMarke />
      <h3>{tt("Unterkunft C · Nacht 15./16.12.")}</h3>
      <div className="v2e-ergebnis"><p className="v2e-reihe"><VerdiktChip v={b} /><span className="v2e-id" title={kennungTitel(b.id)}>{kennungText(b.kurz)}</span></p><p><b>{tt(b.satz)}</b> {tt("In den eingetragenen Unterkünften ist kein Bett frei.")}</p></div>
      {s ? <>
        <p className="v2e-leise">{tt("Heute schon in Unterkunft: die Suche mit Ort und Daten.")}</p>
        <div className="v2e-reihe">
          <button type="button" className="v2e-knopf" data-geste="v2-booking" onClick={() => oeffnen("booking")}>{tt("Booking")}</button>
          <button type="button" className="v2e-knopf" data-geste="v2-airbnb" onClick={() => oeffnen("airbnb")}>{tt("Airbnb")}</button>
          <button type="button" className="v2e-knopf" data-klein="" data-geste="v2-suchfiche" onClick={kopieren}>{tt("Suchfiche kopieren")}</button>
        </div>
        {meldung ? <p className="v2e-leise" role="status">{tt(meldung)}</p> : null}
      </> : null}
      <p className="v2e-leise"><b>{tt("Josan bucht nie selbst.")}</b> {tt("Du buchst, trägst die Buchung in Unterkunft ein, dann wird das Verdikt neu gerechnet. Bis dahin bleibt es „zu bestätigen“.")}</p>
      <details><summary>{tt("Verdikt im Einzelnen")}</summary><VerdiktBlock v={b} titel={tt("Bett · Baustelle C")} /></details>
    </div>
  );
}

function Inhalt() {
  const [planId, setPlanId] = useState("P1");
  const k = useMemo(() => kriseBild(planId), [planId]);
  const p = k.plan;
  return (
    <section className="v2e" aria-label={tt("Krise A · B · C")} data-anker="v2.krise">
      <V2Stil />
      <div className="v2e-karte v2e-neu" data-held="">
        <NeuMarke />
        <p className="v2e-ueber">{tt("Szenarien · auf einer Kopie · Mo 14.12., 16:00")}</p>
        <h2>{tt(k.titel)}</h2>
        <p className="v2e-leise">{tt("Ein Fall, vier Ereignisse · Mo 14.12. 22 Uhr bis Di 15.12. 6 Uhr · je Team R + SI, unteilbar")}</p>
        <p className="v2e-kopie" role="note">{tt("Simulation · keine Änderungen am Einsatzplan")}</p>
        <KopieBand /><ArbeitsstandMarke stand="kopie" />
      </div>
      <div className="v2e-raster" data-zwei="">
        <div className="v2e-karte"><h3>{tt("Was passiert ist")}</h3>
          <div className="v2e-stapel">{k.ereignisse.map((e) => <div key={e.text} className="v2e-ergebnis" data-ton={e.art === "fehlt" ? "gefahr" : "warn"}><p>{tt(e.text)}</p></div>)}</div>
        </div>
        <div className="v2e-karte"><h3>{tt("Was das bedeutet")}</h3>
          {k.bedeutung.map((z) => <div key={z.was} className="v2e-vgl-zeile"><span>{tt(z.was)}</span><b>{tt(z.wert)}</b></div>)}
          <p className="v2e-leise">{tt(festSatz(k.bedeutungSatz))}</p>
        </div>
      </div>
      <div className="v2e-karte v2e-neu" data-anker="v2.krise.plaene">
        <NeuMarke />
        <div className="v2e-reihe" style={{ justifyContent: "space-between" }}><h3>{tt("Drei Pläne")}</h3>
          <div className="v2e-wahl" role="group" aria-label={tt("Plan")}>{Object.keys(PLAENE).map((id) => <button key={id} type="button" aria-pressed={planId === id} data-plan={id} onClick={() => setPlanId(id)}>{id}</button>)}</div>
        </div>
        <p className="v2e-reihe"><b>{tt(p.name)}</b><VerdiktChip v={p} /></p>
        <div className="v2e-vgl-zeile"><span>{tt("Teams")}</span><span>{tt(p.teams)}</span></div>
        <div className="v2e-vgl-zeile"><span>{tt("Fahrzeuge")}</span><span>{tt(p.fahrzeuge)}</span></div><FahrzeugFahrten planId={planId} />
        <div className="v2e-vgl-zeile"><span>{tt("Std. möglich, wenn bestätigt")}</span><b>{p.stunden}</b></div>
        <div className="v2e-vgl-zeile"><span>{tt("Kosten")}</span><span>{kriseFinitionAn() ? <KostenZelle planId={planId} /> : p.total.gemessen ? <b>{p.total.text}</b> : <><span className="v2e-ng">{tt("nicht gemessen")}</span> · {tt(p.total.hinweis)}</>}</span></div>
        <p className="v2e-leise">{tt(p.grund)}</p>
        <p className="v2e-leise" data-rueckfall=""><b>{tt("Rückfall")}:</b> {tt(k.rueckfall)}</p>
      </div>
      <Bett b={k.bett} />
    </section>
  );
}

export function V2Krise() { return fristenDazu(V2KriseKern()); } function V2KriseKern() {   // C2-FRISTEN-FRAGIL : clé AUS → V2KriseKern() tel quel (même objet)
  if (!v2SichtbarFuerIch(V2_ECRAN_KRISE)) return null;
  return nachweisDazu(datenWahl({ fiktiv: () => kriseVollDazu(<Inhalt />), echt: () => <EchtKrise /> }).daten);   // V2-TERRAIN LOT 4 : concept:v2_krise_voll_1218 AN → l'écran de 16:40 sur la copie ; AUS : <Inhalt /> tel quel
}
