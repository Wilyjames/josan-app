// ============================================================
//  TAGESBERICHT · E2/E3 · ZielKarte — la carte d'UN objectif (25.11.2026), la même pour la personne
//  (« Meine Ziele ») et pour la Geschäftsführung (onglet « Ziele ») : titre, fonction ou « Entwicklungsziel »,
//  période, barre du temps écoulé, jauge de l'OBJECTIF (Messpunkt : Start → dernier relevé → Ziel ; Meilensteine :
//  n / m ; Ja/Nein : offen / erfüllt) avec la mention « Stand der Arbeit, nicht der Person ».
//  `jauge` (GF seulement) : les comptes PAR FONCTION rendus par le serveur — jamais un compte par personne ;
//  klein → « kleine Gruppe — im Teamwert enthalten ». `children` : les gestes de l'appelant.
//  Aussi : MesspunktForm, le relevé daté à la main (aucun calcul repris d'un autre module dans ce lot).
// ============================================================
/* eslint-disable react-refresh/only-export-components -- le formulaire du relevé et l'aide de date vont avec la carte */
import DatumFeld from "../../../components/DatumFeld.jsx";   // la date de la maison (agenten-datumfeld ③), jamais un input nu
import { useId, useState } from "react";
import { tt } from "../../../i18n.js";
import { ergebnisLabel, hindernisLabel, KLEIN_TEXT, messStand, messwertLesen, quartalVon, standLabel, zeitAnteil } from "../ziele.js";

export const datumKurz = (iso) => (/^\d{4}-\d{2}-\d{2}$/.test(String(iso || "")) ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}` : "");
const prozent = (x) => Math.round(Math.max(0, Math.min(1, Number(x) || 0)) * 100);

function Balken({ anteil, label }) {
  const p = anteil == null ? null : prozent(anteil);
  return (
    <div className="tb-ziel-balken" role="img" aria-label={label + (p == null ? "" : ` ${p} %`)}>
      <span className="tb-ziel-balken-fuellung" style={{ width: (p == null ? 0 : p) + "%" }} />
    </div>
  );
}

/**
 * @param {{ ziel:object, heute:string, funktionName?:string, jauge?:object|null, children?:any }} props
 */
export default function ZielKarte({ ziel, heute, funktionName = "", jauge = null, children = null, variante = null }) {
  const titelId = "tb-ziel-" + String(useId()).replace(/[^a-zA-Z0-9_-]/g, "");
  const z = ziel || {};
  const q = z.art === "funktion" ? quartalVon(z.von) : null;
  const mess = messStand(z);
  const zeit = zeitAnteil(z, heute);
  const wo = z.art === "person" ? tt("Entwicklungsziel") : funktionName || z.funktion_id || "";
  // M8 design3c (clé tagesbericht:design, posée par ZieleTeam seulement) : une grande carte calme — la fonction en
  //  surtitre, le titre, le stand en GRAND chiffre (part de l'objectif), une jauge fine, le temps en jauge plus discrète,
  //  le pied (Zielbezüge, Messpunkt), puis les gestes repliés sous « Bearbeiten ». Sans `variante` : la carte d'hier.
  if (variante === "design") {
    const p = mess.anteil == null ? null : prozent(mess.anteil);
    return (
      <article className={"tb-ziel-karte tb-zt-karte" + (z.status === "abgeschlossen" ? " tb-ziel-karte--zu" : "")} aria-labelledby={titelId} data-ziel={z.id}>
        <header className="tb-zt-kopf">
          <span className="tb-zt-ueber">{wo}</span>
          <span className="tb-zt-zeitraum">{q ? q.label + " · " : ""}{datumKurz(z.von)}–{datumKurz(z.bis)}</span>
        </header>
        <h4 className="tb-zt-titel" id={titelId}>{z.titel}</h4>
        {z.beschreibung ? <p className="tb-zt-text">{z.beschreibung}</p> : null}
        <div className="tb-zt-stand">
          {p == null ? <span className="tb-zt-gross tb-zt-gross--leer">{tt(mess.text)}</span>
            : <><span className="tb-zt-gross">{p}<span className="tb-zt-einheit">%</span></span><span className="tb-zt-mess">{tt(mess.text)}</span></>}
        </div>
        <Balken anteil={mess.anteil} label={tt("Stand des Ziels")} />
        <div className="tb-zt-zeit">
          <span className="tb-zt-zeit-label">{tt("Zeit")}</span>
          <Balken anteil={zeit} label={tt("Zeit vergangen")} />
          <span className="tb-zt-zeit-wert">{prozent(zeit)} %</span>
        </div>
        <footer className="tb-zt-fuss">
          {jauge ? (
            <span className="tb-ziel-jauge" data-klein={jauge.klein ? "ja" : undefined}>
              {jauge.klein ? tt(KLEIN_TEXT) : String(jauge.n_bezuege ?? 0) + " " + tt("Bezüge in Berichten")}
              {!jauge.klein && Array.isArray(jauge.letzte_hindernisse) && jauge.letzte_hindernisse.length
                ? " · " + tt("zuletzt") + ": " + jauge.letzte_hindernisse.map((a) => tt(hindernisLabel(a))).join(", ") : ""}
            </span>
          ) : null}
          {mess.letzter ? <span>{tt("Messpunkt vom")} {datumKurz(mess.letzter.datum)}{mess.letzter.notiz ? " · " + mess.letzter.notiz : ""}</span> : null}
        </footer>
        {z.art === "funktion" ? <p className="tb-zt-hinweis">{tt("Stand der Arbeit, nicht der Person.")}</p> : null}
        {z.art === "person" ? <p className="tb-zt-hinweis">{tt("Stand")}: {tt(standLabel(z.stand))}{z.stand_notiz ? " · " + z.stand_notiz : ""} · {tt("führt die Person selbst")}</p> : null}
        {z.status === "abgeschlossen" ? (
          <p className="tb-ziel-ergebnis">{tt("Ergebnis")}: {tt(ergebnisLabel(z.ergebnis))}{z.warum ? " — " + z.warum : ""}</p>
        ) : z.faellig ? <p className="tb-d3-pastille" data-ton="warn">{tt("Zeitraum vorbei — bitte abschließen.")}</p> : null}
        {children ? <details className="tb-zt-aktionen"><summary className="tb-knopf tb-knopf--leise">{tt("Bearbeiten")}</summary>{children}</details> : null}
      </article>
    );
  }
  return (
    <article className={"tb-ziel-karte" + (z.status === "abgeschlossen" ? " tb-ziel-karte--zu" : "")} aria-labelledby={titelId} data-ziel={z.id}>
      <header className="tb-ziel-kopf">
        <h4 id={titelId}>{z.titel}</h4>
        <span className="tb-kopf-unter">{wo} · {q ? q.label + " · " : ""}{datumKurz(z.von)}–{datumKurz(z.bis)}</span>
      </header>
      {z.beschreibung ? <p className="tb-hinweis">{z.beschreibung}</p> : null}
      <div className="tb-ziel-zeile">
        <span className="tb-feld-label">{tt("Zeit")}</span>
        <Balken anteil={zeit} label={tt("Zeit vergangen")} />
        <span className="tb-ziel-wert">{prozent(zeit)} %</span>
      </div>
      <div className="tb-ziel-zeile">
        <span className="tb-feld-label">{tt("Ziel")}</span>
        <Balken anteil={mess.anteil} label={tt("Stand des Ziels")} />
        <span className="tb-ziel-wert">{tt(mess.text)}</span>
      </div>
      {mess.letzter ? <p className="tb-hinweis">{tt("Messpunkt vom")} {datumKurz(mess.letzter.datum)}{mess.letzter.notiz ? " · " + mess.letzter.notiz : ""}</p> : null}
      {z.art === "funktion" ? <p className="tb-hinweis">{tt("Stand der Arbeit, nicht der Person.")}</p> : null}
      {z.art === "person" ? <p className="tb-hinweis">{tt("Stand")}: {tt(standLabel(z.stand))}{z.stand_notiz ? " · " + z.stand_notiz : ""} · {tt("führt die Person selbst")}</p> : null}
      {jauge ? (
        <p className="tb-ziel-jauge" data-klein={jauge.klein ? "ja" : undefined}>
          {tt("Zielbezüge im Zeitraum")}: {jauge.klein ? tt(KLEIN_TEXT) : String(jauge.n_bezuege ?? 0)}
          {!jauge.klein && Array.isArray(jauge.letzte_hindernisse) && jauge.letzte_hindernisse.length
            ? " · " + tt("zuletzt") + ": " + jauge.letzte_hindernisse.map((a) => tt(hindernisLabel(a))).join(", ") : ""}
        </p>
      ) : null}
      {z.status === "abgeschlossen" ? (
        <p className="tb-ziel-ergebnis">{tt("Ergebnis")}: {tt(ergebnisLabel(z.ergebnis))}{z.warum ? " — " + z.warum : ""}</p>
      ) : z.faellig ? <p className="tb-hinweis">{tt("Zeitraum vorbei — bitte abschließen.")}</p> : null}
      {children}
    </article>
  );
}

/** Le relevé daté, à la main : « Messpunkt übernehmen ». onSenden({ datum, wert, notiz }) → Promise<{ fehler }|…>. */
export function MesspunktForm({ heute, onSenden }) {
  const basis = "tb-mp-" + String(useId()).replace(/[^a-zA-Z0-9_-]/g, "");
  const [datum, setDatum] = useState(heute);
  const [wert, setWert] = useState("");
  const [notiz, setNotiz] = useState("");
  const [meldung, setMeldung] = useState(null);
  const senden = async () => {
    setMeldung(null);
    // k97p n° 11 : une ganze Zahl de 0 à 1 000 000, comme le serveur (int) — jamais un décimal envoyé tel quel
    const m = messwertLesen(wert);
    if (m.fehler) { setMeldung({ text: tt(m.fehler), fehler: true }); return; }
    const r = await onSenden({ datum, wert: m.wert, notiz });
    if (r && typeof r === "object" && !Array.isArray(r) && r.fehler) { setMeldung({ text: r.fehler, fehler: true }); return; }
    setWert(""); setNotiz("");
    setMeldung({ text: tt("Gespeichert"), fehler: false });
  };
  return (
    <div className="tb-ziel-form" data-anker="tagesbericht.messpunkt">
      <div className="tb-feld">
        <label className="tb-feld-label" htmlFor={basis + "-d"}>{tt("Datum")}</label>
        <DatumFeld id={basis + "-d"} className="tb-ziel-eingabe" value={datum} max={heute} onChange={(e) => setDatum(e.target.value)} />
      </div>
      <div className="tb-feld">
        <label className="tb-feld-label" htmlFor={basis + "-w"}>{tt("Wert")}</label>
        <input id={basis + "-w"} className="tb-ziel-eingabe" type="number" inputMode="numeric" min="0" step="1" value={wert} onChange={(e) => setWert(e.target.value)} />
      </div>
      <div className="tb-feld">
        <label className="tb-feld-label" htmlFor={basis + "-n"}>{tt("Notiz")}</label>
        <input id={basis + "-n"} className="tb-ziel-eingabe" type="text" maxLength={500} value={notiz} onChange={(e) => setNotiz(e.target.value)} />
      </div>
      <button type="button" className="tb-knopf tb-knopf-prim" onClick={senden}>{tt("Messpunkt übernehmen")}</button>
      {meldung ? <span className={meldung.fehler ? "tb-fehler" : "tb-gespeichert"} role={meldung.fehler ? "alert" : "status"}>{meldung.text}</span> : null}
    </div>
  );
}
