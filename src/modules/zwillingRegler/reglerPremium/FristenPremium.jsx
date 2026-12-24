// ============================================================
//  Z1 · HOTFIX 3 (13.12.2026) — ONGLET « FRISTEN » PREMIUM (clé zwilling:regler_premium_1213 ; AUS : FristenTab de fix2).
//   ① En tête : combien de Fristen sont réglées, et la règle en une phrase (Profil vor Projekt vor Firma).
//   ② Les Fristen connues : réglées d'abord, filtre segmenté par sorte ; chacune dit où elle agit, sa valeur en vigueur
//      (réglée ou Standard) et se règle d'un geste.
//   ③ Le formulaire « Frist einstellen » à côté (sur l'écran large) ou dessous : sorte, élément, portée, valeur, unité —
//      boutons segmentés, jamais un <select> ; un bouton gelé dit pourquoi, en clair, sous lui.
//  Même écriture que FristenTab (P.fristSetzen, melden, neu) ; rien d'autre n'est écrit.
// ============================================================
import { useMemo, useRef, useState } from "react";
import { tt } from "../../../i18n.js";
import { DROLE_LABEL } from "../../../lib/roles.js";
import { BUERO_PROFILE } from "../stand.js";
import { fristenKatalog } from "../leitstand/fristenWirken.js";   // Q1 ② : sous la clé, les Fristen de Q1 en plus
import { Held, Teil, Marke, Filter } from "../premium/leitstandBausteine.jsx";
import { ZpStatus } from "../premium/Teile.jsx";
import { NF } from "../premium/zahlen.js"; import { fristenNichtGelesen } from "../../../lib/fixNullStatt01218.js";   // QUELLEN fix:null_statt_0_1218 (AUS : rien)
import { ReglerHuelle } from "./ZielePremium.jsx"; import KundeWahl from "./KundeWahl.jsx"; import { fristKundeAn, kundeGenau } from "../../../lib/fristKunde1222.js";   // AU-9.6 (fix:frist_kunde_1222) : AUS → rien
import { fristenZeilen, FRIST_ARTEN, FRIST_PORTEES } from "./modellVoll.js"; import { q2An } from "../q2/schalter.js"; import FristRejeu from "../q2/FristRejeu.jsx";
import FristDurchspielen from "../q1Konzept/FristDurchspielen.jsx";   // Q1 #68 (zwilling:q1_konzept_1213) : l'effet avant « Speichern » ; AUS : rien
import { zielOhneHebelGrund } from "../leitstand/ziele.js"; import { nurAnsehen, planspielRechteAn } from "../../../lib/planspielRecht1223.js";   // Q1 #22 (zwilling:q1_konzept_1213) : pas d'objectif sans levier ; AUS : null

const EINHEITEN = Object.freeze([["werktage", "Werktage"], ["tage", "Tage"], ["stunden", "Stunden"]]);
const EINZAHL = Object.freeze({ werktage: "Werktag", tage: "Tag", stunden: "Stunde" });
const wertText = (n, e) => `${NF.format(Number(n))} ${tt(Number(n) === 1 ? EINZAHL[e] || e : (EINHEITEN.find(([k]) => k === e) || [e, e])[1])}`;
const artText = (a) => tt((FRIST_ARTEN.find(([k]) => k === a) || [a, a])[1]);
const porteeText = (x) => `${tt((FRIST_PORTEES.find(([k]) => k === x.portee) || [x.portee, x.portee === "kunde" ? "Kunde" : x.portee])[1])}${x.portee_ref ? ` ${x.portee === "profil" ? tt(DROLE_LABEL[x.portee_ref] || x.portee_ref) : x.portee_ref}` : ""}`;

function FristZeile({ f, waehlen, gewaehlt }) {
  const e = f.eigene[0];
  const bereich = f.art === "objektiv" ? String(f.bereich).replace(/^Ziel\s+/, "") : f.bereich;
  return (
    <li className="zrv-frist" data-frist={`${f.art}:${f.element}`} {...(f.eigene.length ? { "data-eigen": "" } : {})} {...(gewaehlt ? { "data-gewaehlt": "" } : {})}>
      <div className="zrv-frist-text">
        <span className="zrv-frist-oben"><Marke>{artText(f.art)}</Marke><small>{tt(bereich)}</small></span>
        <b>{tt(f.titel)}</b>
        {f.eigene.length ? <small>{f.eigene.map((x) => `${porteeText(x)}: ${wertText(x.wert, x.einheit)}`).join(" · ")}{f.hier != null ? ` · ${tt("Standard")} ${wertText(f.hier, f.einheit)}` : ""}</small> : null}
      </div>
      <div className="zrv-frist-wert">
        <b>{e ? wertText(e.wert, e.einheit) : f.hier == null ? tt("wie im Modell") : wertText(f.hier, f.einheit)}</b>
        <small>{e ? <ZpStatus stand="ok">{tt("eingestellt")}</ZpStatus> : tt("Standard")}</small>
      </div>
      <button type="button" className="zpl-knopf" data-geste="frist-waehlen" onClick={() => waehlen(f)}>{tt("Einstellen")}</button>
    </li>
  );
}

export default function FristenPremium({ daten, P, melden, neu, start = null }) {
  const darf = daten && daten.darf_regeln === true;
  const roh = daten ? daten.fristen : null;
  const zeilen = useMemo(() => fristenZeilen(Array.isArray(roh) ? roh : []), [roh]);
  const [filter, setFilter] = useState("alle");
  const [art, setArt] = useState((start && start.art) || "objektiv");
  const [element, setElement] = useState((start && start.element) || "");
  const [portee, setPortee] = useState("firma");
  const [ref, setRef] = useState("");
  const [wert, setWert] = useState("");
  const [einheit, setEinheit] = useState((start && start.einheit) || "werktage");
  const [laeuft, setLaeuft] = useState(false);
  const form = useRef(null);
  const eingestellt = zeilen.filter((f) => f.eigene.length).length;
  const arten = FRIST_ARTEN.filter(([k]) => zeilen.some((f) => f.art === k));
  const sichtbar = filter === "alle" ? zeilen : zeilen.filter((f) => f.art === filter);
  const vorschlaege = fristenKatalog().filter((f) => f.art === art && !f.element.includes("<"));
  const n = Number(String(wert).replace(",", "."));
  const wertOk = wert !== "" && Number.isFinite(n) && n > 0 && n <= 3650;
  const mitKunde = fristKundeAn(), ziel = portee === "firma" ? "" : portee === "kunde" ? kundeGenau(ref) : String(ref).trim();
  const refOk = portee === "firma" || ziel.length > 0;
  const elOk = /^[A-Za-z0-9_#:.-]{1,120}$/.test(element.trim());
  const grund = !darf ? nurAnsehen("Nur die Leitung stellt Fristen ein.") : !elOk ? "Zuerst ein Element wählen oder eingeben." : !refOk ? (portee === "kunde" ? "Zuerst einen Kunden aus dem Wochenplan wählen." : "Zuerst Profil oder Projekt wählen.") : zielOhneHebelGrund(art, element.trim()) || (!wertOk ? "Bitte einen Wert über 0 eingeben." : null);   // Q1 #22 : AUS → null, la chaîne d'hier
  const gewaehlt = fristenKatalog().find((f) => f.art === art && f.element === element.trim()) || null;
  const waehlen = (f) => {
    setArt(f.art); setElement(f.frei ? f.element : ""); setEinheit(f.einheit);
    try { if (form.current && form.current.scrollIntoView) form.current.scrollIntoView({ block: "nearest", behavior: "smooth" }); } catch { /* sans défilement */ }
  };
  const setzen = async (w) => {
    setLaeuft(true);
    try {
      const r = await P.fristSetzen({ art, element: element.trim(), portee, ref: ziel, wert: w, einheit, grund: "Regler · Fristen" });
      melden(r, w == null ? "Frist entfernt — der Wert von gestern gilt wieder." : "Frist gespeichert — sie wirkt ab jetzt.");
      if (!r.fehler) { setWert(""); await neu(); }
    } finally { setLaeuft(false); }
  };
  return (
    <ReglerHuelle anker="zwilling.regler.premium.fristen">
      <div className="zrv-fristen-raster">
        <Held auge="Fristen" anker="zwilling.regler.fristen.held"
          satz={fristenNichtGelesen(eingestellt ? <>{eingestellt} {tt("von")} {zeilen.length} {tt("Fristen sind eingestellt, der Rest folgt dem Standard.")}</> : tt("Alle Fristen folgen dem Standard."), roh, tt("Fristen nicht gelesen: welche Fristen eingestellt sind, ist offen."))}
          text={tt(mitKunde ? "Fünf Sorten, vier Reichweiten. Die genaueste gewinnt: Profil vor Projekt vor Kunde vor Firma. Eine Frist für einen Kunden gilt auf allen seinen Baustellen im Plan, auch auf neuen." : "Fünf Sorten, drei Reichweiten. Die genaueste gewinnt: Profil vor Projekt vor Firma. Eine eingestellte Frist wirkt sofort in Abläufen und Entscheidungen.")}
          zahl={fristenNichtGelesen(String(eingestellt), roh, tt("nicht gelesen"))} zahlText={fristenNichtGelesen(tt(eingestellt === 1 ? "eigene Frist" : "eigene Fristen"), roh, "")} />
        <section className="zpl-karte" aria-label={tt("Bekannte Fristen")} data-anker="zwilling.regler.fristen">
          <Teil auge="Bekannte Fristen" titel={tt("Wo jede Frist wirkt und was gilt")} />
          <Filter label="Sorte" wert={filter} setzen={setFilter} optionen={[["alle", "Alle", zeilen.length], ...arten.map(([k, l]) => [k, l, zeilen.filter((f) => f.art === k).length])]} />
          <ul className="zrv-fristen">{sichtbar.map((f) => <FristZeile key={`${f.art}:${f.element}`} f={f} waehlen={waehlen} gewaehlt={gewaehlt && gewaehlt.art === f.art && gewaehlt.element === f.element} />)}</ul>
        </section>
        <section className="zpl-karte zrv-form" ref={form} aria-label={tt("Frist einstellen")} data-anker="zwilling.regler.frist.form">
          <Teil auge="Einstellen" titel={gewaehlt ? tt(String(gewaehlt.wo).split(": ").slice(1).join(": ") || gewaehlt.wo) : tt("Frist einstellen")} />
          <div className="zrv-feldgruppe"><span>{tt("Sorte")}</span>
            <Filter label="Sorte" wert={art} setzen={(k) => { setArt(k); setElement(""); }} optionen={FRIST_ARTEN.map(([k, l]) => [k, l])} /></div>
          <div className="zrv-feldgruppe"><span>{tt("Element")}</span>
            {vorschlaege.length ? <ul className="zrv-chips" aria-label={tt("Element")}>{vorschlaege.map((f) => <li key={f.element}><button type="button" className="zrv-chip" aria-pressed={element === f.element} onClick={() => { setElement(f.element); setEinheit(f.einheit); }}>{tt(String(f.wo).split(": ").slice(1).join(": ") || f.element)}</button></li>)}</ul> : null}
            {art === "schritt" || !vorschlaege.length || (element && !gewaehlt) ? <input className="zrv-feld" type="text" value={element} onChange={(e) => setElement(e.target.value)} placeholder={tt(art === "schritt" ? "Modell#Schritt, z. B. aufnahme#2" : "Element")} aria-label={tt("Element")} /> : null}</div>
          <div className="zrv-feldgruppe"><span>{tt("Reichweite")}</span>
            <Filter label="Reichweite" wert={portee} setzen={(k) => { setPortee(k); setRef(""); }} optionen={[...FRIST_PORTEES.map(([k, l]) => [k, l]), ...(mitKunde ? [["kunde", "Kunde"]] : [])]} />
            {portee === "profil" ? <ul className="zrv-chips" aria-label={tt("Profil")}>{BUERO_PROFILE.map((p) => <li key={p}><button type="button" className="zrv-chip" aria-pressed={ref === p} onClick={() => setRef(p)}>{tt(DROLE_LABEL[p] || p)}</button></li>)}</ul> : null}
            {portee === "projekt" ? <input className="zrv-feld" type="text" value={ref} onChange={(e) => setRef(e.target.value)} placeholder={tt("Projekt")} aria-label={tt("Projekt")} /> : null}
            {portee === "kunde" ? <KundeWahl wert={ref} setzen={setRef} /> : null}</div>
          <div className="zrv-feldgruppe"><span>{tt("Wert")}</span>
            <div className="zrv-wert"><input className="zrv-feld" type="text" inputMode="decimal" value={wert} onChange={(e) => setWert(e.target.value.replace(/[^0-9.,]/g, ""))} placeholder={gewaehlt && gewaehlt.hier != null ? NF.format(gewaehlt.hier) : tt("Wert")} aria-label={tt("Wert")} />
              <Filter label="Einheit" wert={einheit} setzen={setEinheit} optionen={EINHEITEN.map(([k, l]) => [k, l])} /></div></div>{q2An() ? <FristRejeu premium key={`${art}:${element}:${einheit}:${wertOk ? n : ""}`} art={art} element={element} einheit={einheit} neu={wertOk ? n : null} fristen={daten && Array.isArray(daten.fristen) ? daten.fristen : []} rpc={P && P.fristRejeu ? P.fristRejeu : null} /> : null}
          <FristDurchspielen art={art} element={element} wert={wertOk ? n : null} P={P} />
          {!darf && planspielRechteAn() ? null : <div className="zrv-aktionen">
            <button type="button" className="zpl-knopf" disabled={laeuft || !darf || !elOk || !refOk} title={laeuft ? tt("Wird gespeichert …") : !darf || !elOk || !refOk ? tt(grund || "") : ""} onClick={() => setzen(null)}>{tt("Auf Standard zurück")}</button>
            <button type="button" className="zpl-knopf" data-haupt="" data-geste="frist-speichern" disabled={laeuft || !!grund} title={laeuft ? tt("Wird gespeichert …") : grund ? tt(grund) : ""} onClick={() => setzen(n)}>{tt("Speichern")}</button>
          </div>}
          {grund && !laeuft ? <p className="zpl-leise zrv-grund" role="note">{tt(grund)}</p> : <p className="zpl-leise zrv-grund">{tt("Speichern wirkt sofort und steht im Verlauf.")}</p>}
        </section>
      </div>
    </ReglerHuelle>
  );
}
