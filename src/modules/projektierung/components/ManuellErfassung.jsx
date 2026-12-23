// ============================================================
//  PROJEKTIERUNG · LE SICHERUNGSPLAN SAISI À LA MAIN (écran)
//
//  Le formulaire du Vordruck 132.0118V10, rubrique par rubrique, pour les
//  plans que le lecteur ne lit pas (scan, autre version, pas encore de PDF) et
//  pour compléter une lecture partielle. Tout le calcul est dans
//  siplaManuell.js : l'écran ne fait que poser des textes dans le formulaire
//  et montrer, sous chaque champ, la phrase de son refus.
//
//  Props : { start, onFertig(modell, optionen), onAbbruch, nurLesen, bearbeiten }
//    · bearbeiten : le formulaire corrige un dossier existant (17.11.2026) ;
//    · start : rien (formulaire vide), un modèle lu (il est pré-rempli), ou
//      un formulaire déjà commencé ;
//    · onFertig ne part que si aucun champ n'est refusé.
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import {
  A3_TEXTE, ARTEN, AUSGABEN, EINSCHALTUNGEN, GELEGENTLICH_FELDER, HERKUNFT, LAGEN, MASSNAHMEN_ANZAHL, ORTE, T31_FELDER, TEXT_NUMMERN, UNTER_FELDER,
  feldSetzen, fertigstellen, formularAusModell, formularPruefen, gleisDazu, gleisDoppeln, gleisWeg, istVonHand,
  leereAnlage, leereMaschine, leererAbschnitt1, leererPunkt, leeresFormular, pfadTeile,
} from "../siplaManuell.js";
import { manuellSatz } from "../hinweisTextManuell.js";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";

const MASSNAHME_WORT = Object.freeze({
  agl: ["es finden keine Fahrten statt", "es finden Fahrten im Arbeitsgleis statt", "ATWS und Überwachungsposten", "Sicherungsposten mit Handschalter für Warnsystem",
    "Benachrichtigung von Arbeitsstellen", "persönliches Warngerät", "Sicherungsposten"],
  ngl: ["UV - Sperrung", "Feste Absperrung", "Feste Absperrung in Kombination mit ATWS", "ATWS", "Sicherungsposten mit Handschalter für Warnsystem",
    "Benachrichtigung von Arbeitsstellen", "persönliches Warngerät", "Absperrposten oder Sicherungsposten"],
});
const UNTER_WORT = Object.freeze({
  absperrposten: "Absperrposten (Nr. 8)", sicherungspostenOhneWarnsystem: "Sicherungsposten (Nr. 8)", hoechstens20: "Fahren mit höchstens 20 km/h",
  warnungAtwsSipo: "Warnung mittels ATWS/Sipo", wandernd: "bei wandernden Arbeitsstellen", ueberwachungsposten: "zusätzlich Überwachungsposten",
  warngeberAufMaschinen: "zusätzliche Warnsignalgeber auf den Maschinen", asa: "Signalabhängige Arbeitsstellen-Sicherungsanlage",
  besondere: "siehe Abschnitt 2.13 (Besondere Sicherungsmaßnahme)",
});
const GELEGENTLICH_WORT = Object.freeze({ uvSperrung: "UV - Sperrung", benachrichtigung: "Benachrichtigung von Arbeitsstellen", erhoehungSicherheitsfrist: "Erhöhung der Sicherheitsfrist" });
const T31_WORT = Object.freeze({
  sperrung: "Sperrung", festeAbsperrung: "Feste Absperrung", raeumzeit: "Räumzeit [s]", zuschlag: "Sicherheitszuschlag [s]", frist: "Sicherheitsfrist [s]",
  annaeherungsstrecke: "Annäherungsstrecke [m]", signal: "Ro 5 / Wa 2", arbeitsunterbrechung: "Arbeitsunterbrechung",
});
const ORT_WORT = Object.freeze({ bahnhof: "Bahnhof", freie_strecke: "Freie Strecke" });
const ART_WORT = Object.freeze({ fest: "feste Arbeitsstelle", wandernd: "kontinuierlich wandernde Arbeitsstelle", punktuell: "punktuelle Arbeitsstelle" });
const LAGE_WORT = Object.freeze({ im_gesperrten_agl: "im gesperrten Arbeitsgleis oder im Baugleis", im_nicht_gesperrten_agl: "im nicht gesperrten Arbeitsgleis", neben_dem_gleis: "neben dem Gleis" });
const EINSCHALTUNG_WORT = Object.freeze({ handschalter: "Handschalter (HFE)", technisch: "technische Detektion (TD)", posten: "Sicherungsposten" });
const TEXT_WORT = Object.freeze({
  "2.10": "2.10 Lage des Sicherheitsraums", "2.11": "2.11 Weg zur und von der Arbeitsstelle", "2.12": "2.12 Ausschaltung einzelner ATWS-Ketten",
  "2.13": "2.13 Besondere Sicherungsmaßnahme", "2.14": "2.14 Zusätzliche Sicherungsmaßnahmen", "2.15": "2.15 Feste Absperrungen 121 bis 160 km/h", "2.16": "2.16 Weitere Angaben",
});
const A3_WORT = Object.freeze({ "3.2": "3.2 Fahrzeuge mit Warnsignalgeber", "3.4": "3.4 Sicherheitsraum (Austrittseite)", "3.5": "3.5 ATWS-Signalgeber", anlagen: "Anlagen" });
/** Ce qui manque ne se reproche qu'après un premier « Übernehmen ». */
const ERST_NACH_VERSUCH = new Set(["nummer_fehlt", "gleis_name_fehlt", "gleise_fehlen"]);
const lesen = (wurzel, pfad) => pfadTeile(pfad).reduce((o, s) => (o == null ? o : o[s]), wurzel);
const istModell = (x) => !!x && typeof x === "object" && Array.isArray(x.hinweise);

/** La marque de provenance d'un modèle, à poser près du numéro du dossier. */
export function HerkunftMarke({ modell }) {
  if (!istVonHand(modell)) return null;
  return <span className="kf-chip orange" data-anker="projektierung-herkunft">{tt(modell.herkunft === HERKUNFT.ERGAENZT ? "gelesen, von Hand ergänzt" : "von Hand erfasst")}</span>;
}

export default function ManuellErfassung({ start, onFertig, onAbbruch, nurLesen, bearbeiten = false }) {
  const [f, setF] = useState(() => (istModell(start) ? formularAusModell(start) : start || leeresFormular()));
  const [versucht, setVersucht] = useState(false);
  const pruefung = formularPruefen(f);
  const sichtbar = (h) => versucht || !ERST_NACH_VERSUCH.has(h.code);
  const setze = (pfad, wert) => setF((alt) => feldSetzen(alt, pfad, wert));
  const anker = (pfad) => `projektierung-manuell-${String(pfad).replace(/\./g, "-")}`;

  const meldung = (pfad) => [
    ...pruefung.fehler.filter((h) => h.feld === pfad && sichtbar(h)).map((h) => <div key={h.code} className="hint" data-fehler={h.code}>⚠ {tt(manuellSatz(h))}</div>),
    ...pruefung.hinweise.filter((h) => h.feld === pfad).map((h) => <div key={h.code} className="hint" data-hinweis={h.code}>{tt(manuellSatz(h))}</div>),
  ];
  const eingabe = (pfad, zahl, platzhalter) => (
    <input className={zahl ? "inp num" : "inp"} inputMode={zahl ? "decimal" : undefined} data-anker={anker(pfad)} value={lesen(f, pfad) ?? ""} placeholder={platzhalter || ""}
      disabled={nurLesen} onChange={(e) => setze(pfad, e.target.value)} />
  );
  const feld = (pfad, wort, mehr = {}) => <label key={pfad} className={mehr.breit ? "f2" : undefined}>{tt(wort)}{" "}{eingabe(pfad, mehr.zahl, mehr.platzhalter)}{meldung(pfad)}</label>;
  const wahl = (pfad, wort, werte, worte) => (
    <label key={pfad}>{tt(wort)}{" "}
      <JosanWahl className="inp" data-anker={anker(pfad)} value={lesen(f, pfad) ?? ""} disabled={nurLesen} onChange={(e) => setze(pfad, e.target.value)}>
        <option value="">—</option>{werte.map((w) => <option key={w} value={w}>{tt(worte[w] || w)}</option>)}
      </JosanWahl>{meldung(pfad)}
    </label>
  );
  const kasten = (pfad, wort) => (
    <label key={pfad}><input type="checkbox" data-anker={anker(pfad)} checked={!!lesen(f, pfad)} disabled={nurLesen} onChange={(e) => setze(pfad, e.target.checked)} />{" "}{tt(wort)}{meldung(pfad)}</label>
  );
  const mehrzeilig = (pfad, wort) => (
    <label key={pfad} className="f2">{tt(wort)}{" "}
      <textarea className="inp" rows={2} data-anker={anker(pfad)} value={lesen(f, pfad) ?? ""} disabled={nurLesen} onChange={(e) => setze(pfad, e.target.value)} />
    </label>
  );
  /** Une petite liste éditable (points, machines, annexes). */
  const liste = (pfad, titel, spalten, leer) => {
    const zeilen = lesen(f, pfad) || [];
    return (
      <div className="table-scroll" key={pfad}>
        <table className="tbl" data-anker={anker(pfad)}>
          <thead><tr>{spalten.map(([k, w]) => <th key={k}>{tt(w)}</th>)}<th className="no-print">{tt(titel)}</th></tr></thead>
          <tbody>
            {zeilen.map((_, i) => (
              <tr key={i}>{spalten.map(([k, , zahl]) => <td key={k}>{eingabe(`${pfad}.${i}.${k}`, zahl)}{meldung(`${pfad}.${i}.${k}`)}</td>)}
                <td className="no-print">{!nurLesen && <button type="button" className="linkbtn" data-anker={`${anker(pfad)}-${i}-weg`} onClick={() => setze(pfad, zeilen.filter((__, n) => n !== i))}>{tt("Entfernen")}</button>}</td></tr>
            ))}
          </tbody>
        </table>
        {!nurLesen && <button type="button" className="btn-ghost no-print" data-anker={`${anker(pfad)}-dazu`} onClick={() => setze(pfad, [...zeilen, leer()])}>{tt("Zeile hinzufügen")}</button>}
      </div>
    );
  };

  const massnahmeWert = (z) => (z.angekreuzt.length === 1 ? String(z.angekreuzt[0]) : z.angekreuzt.length > 1 ? "mehrere" : "");
  // Une seule mesure par voie : en choisir une autre que la 8 ôte les deux postes du numéro 8.
  const massnahmeSetzen = (i, wert) => setF((alt) => {
    const n = Number(wert);
    let neu = feldSetzen(alt, `gleise.${i}.angekreuzt`, wert === "" ? [] : [n]);
    if (n !== 8) { neu = feldSetzen(neu, `gleise.${i}.unter.absperrposten`, false); neu = feldSetzen(neu, `gleise.${i}.unter.sicherungspostenOhneWarnsystem`, false); }
    return neu;
  });
  const fertig = () => {
    setVersucht(true);
    const r = fertigstellen(f);
    if (!r.fehler && onFertig) onFertig(r.modell, r.optionen);
  };
  const offen = pruefung.fehler.filter(sichtbar).length;

  return (
    <div className="sec" data-anker="projektierung-manuell">
      <div className="sec-h">
        <span className="sec-n">✍</span><span className="sec-t">{bearbeiten ? tt("ANGABEN DES SICHERUNGSPLANS BEARBEITEN") : tt("SICHERUNGSPLAN VON HAND ERFASSEN")}</span>
        <span className="kf-chip orange" data-anker="projektierung-manuell-marke">{tt(f.herkunft === HERKUNFT.ERGAENZT ? "gelesen, von Hand ergänzt" : "von Hand erfasst")}</span>
      </div>
      <div className="sec-b">
        {bearbeiten && <div className="hint" data-anker="projektierung-manuell-bearbeiten">{tt("Hier lässt sich jede Angabe des Sicherungsplans berichtigen oder ergänzen: was das PDF nicht hergibt, was falsch gelesen wurde, was fehlt. Die PDF-Datei bleibt unverändert; die Änderung steht mit Namen und Zeitpunkt im Verlauf des Dossiers.")}</div>}
        <div className="hint">{tt("Vordruck 132.0118V10: Bitte die Angaben so übernehmen, wie sie im Sicherungsplan stehen. Leere Felder bleiben offen und erscheinen als Hinweis, nichts wird angenommen.")}</div>

        <div className="fns">{tt("Kopf")}</div>
        <div className="fgrid">
          {feld("kopf.nummer", "Sicherungsplan Nr.")}
          {feld("kopf.betra", "zu Betra Nr.")}
          {wahl("kopf.ausgabe", "Ausgabe des Vordrucks", AUSGABEN, { "2.0": "Version 2.0", 2023: "gültig ab 16.01.2023" })}
          {feld("kopf.eingang", "Eingangsdatum", { platzhalter: "TT.MM.JJJJ" })}
          {feld("kopf.inKraftDatum", "In Kraft ab", { platzhalter: "TT.MM.JJJJ" })}
          {feld("kopf.inKraftUhrzeit", "um (Uhrzeit)", { platzhalter: "HH:MM" })}
          {feld("kopf.ausserKraftDatum", "Außer Kraft ab", { platzhalter: "TT.MM.JJJJ" })}
          {feld("kopf.ausserKraftUhrzeit", "um (Uhrzeit)", { platzhalter: "HH:MM" })}
        </div>

        {f.abschnitte1.map((a, i) => {
          const p = `abschnitte1.${i}`;
          return (
            <div key={p} data-anker={anker(p)}>
              <div className="fns">{tt("Abschnitt 1: Angaben zur Arbeitsstelle")}{f.abschnitte1.length > 1 ? ` (${i + 1})` : ""}{" "}
                {!nurLesen && f.abschnitte1.length > 1 && <button type="button" className="linkbtn no-print" data-anker={`${anker(p)}-weg`} onClick={() => setze("abschnitte1", f.abschnitte1.filter((_, n) => n !== i))}>{tt("Entfernen")}</button>}
              </div>
              <div className="fgrid">
                {feld(`${p}.arbeiten`, "1.2 Art der Arbeiten", { breit: true })}
                {wahl(`${p}.ort`, "1.3 Lage der Arbeitsstelle", ORTE, ORT_WORT)}
                {kasten(`${p}.nebenDemGleis`, "Arbeiten neben dem Gleis")}
                {feld(`${p}.betriebsstelle`, "Betriebsstelle")}
                {feld(`${p}.strecke`, "VzG-Strecke (Nr. und Bezeichnung)")}
                {feld(`${p}.gleis`, "Gleis / Weiche / Signal", { breit: true })}
                {feld(`${p}.kmVon`, "von km", { zahl: true, platzhalter: "12,400" })}
                {feld(`${p}.kmBis`, "bis km", { zahl: true, platzhalter: "13,000" })}
                {wahl(`${p}.art`, "Art der Arbeitsstelle", ARTEN, ART_WORT)}
                {a.art !== "punktuell" && feld(`${p}.laengeM`, "Länge der Arbeitsstelle [m]", { zahl: true })}
                {a.art === "wandernd" && feld(`${p}.fortschrittMProStd`, "Arbeitsfortschritt [m pro Std.]", { zahl: true })}
                {feld(`${p}.dauer`, "1.4 Dauer der Arbeiten", { breit: true })}
                {feld(`${p}.beschaeftigte`, "Gleichzeitig anwesende Beschäftigte")}
                {feld(`${p}.raeumzeit`, "Räumzeit (Arbeitsgleis)", { platzhalter: "15 s" })}
              </div>
              {a.art === "punktuell" && liste(`${p}.punkte`, "Punkte", [["km", "km", true], ["laengeM", "Länge [m]", true], ["dauerMin", "Dauer [min]", true], ["weg", "Weg"]], leererPunkt)}
              {liste(`${p}.maschinen`, "Maschinen", [["anzahl", "Anzahl", true], ["maschine", "Maschine"], ["dbA", "Störschallpegel [dB(A)]", true]], leereMaschine)}
            </div>
          );
        })}
        {!nurLesen && f.abschnitte1.length < 2 && <button type="button" className="btn-ghost no-print" data-anker="projektierung-manuell-abschnitt1-dazu" onClick={() => setze("abschnitte1", [...f.abschnitte1, leererAbschnitt1()])}>{tt("Weiteren Abschnitt 1 hinzufügen")}</button>}

        <div className="fns">{tt("Abschnitt 2: Gleise und Sicherungsmaßnahmen (2.1, 2.2, 2.8, 2.9)")}</div>
        <div className="fgrid">
          {kasten("keinArbeitsgleis", "Es ist kein Arbeitsgleis vorhanden")}
          {kasten("keinNachbargleis", "Es ist kein Nachbargleis vorhanden")}
          {feld("sicherungsunternehmen", "2.3 Durchführung der Sicherungsmaßnahme (Unternehmen)", { breit: true })}
        </div>
        {meldung("gleise")}
        <div className="table-scroll">
          <table className="tbl" data-anker="projektierung-manuell-gleise">
            <thead><tr>
              <th>{tt("Gleisart")}</th><th>{tt("Bezeichnung")}</th><th>{tt("von km")}</th><th>{tt("bis km")}</th><th>{tt("Sicherungsmaßnahme")}</th>
              <th>{tt("vzul [km/h]")}</th><th>{tt("v für die Dauer der Arbeiten [km/h]")}</th><th>{tt("Fahrten")}</th><th className="no-print">{tt("Zeile")}</th>
            </tr></thead>
            <tbody>
              {f.gleise.map((z, i) => {
                const p = `gleise.${i}`;
                return (
                  <tr key={p} data-anker={anker(p)}>
                    <td><JosanWahl className="inp" data-anker={anker(`${p}.art`)} value={z.art} disabled={nurLesen} onChange={(e) => setze(`${p}.art`, e.target.value)}>
                      <option value="agl">{tt("Arbeitsgleis")}</option><option value="ngl">{tt("Nachbargleis")}</option></JosanWahl></td>
                    <td>{eingabe(`${p}.name`)}{meldung(`${p}.name`)}</td>
                    <td>{eingabe(`${p}.kmVon`, true, "12,400")}{meldung(`${p}.kmVon`)}</td>
                    <td>{eingabe(`${p}.kmBis`, true, "13,000")}{meldung(`${p}.kmBis`)}</td>
                    <td><JosanWahl className="inp" data-anker={anker(`${p}.massnahme`)} value={massnahmeWert(z)} disabled={nurLesen} onChange={(e) => massnahmeSetzen(i, e.target.value)}>
                      <option value="">—</option>
                      {z.angekreuzt.length > 1 && <option value="mehrere" disabled>{tt("mehrere angekreuzt")}</option>}
                      {MASSNAHME_WORT[z.art].slice(0, MASSNAHMEN_ANZAHL[z.art]).map((w, n) => <option key={w + n} value={String(n + 1)}>{`${n + 1} · ${tt(w)}`}</option>)}
                    </JosanWahl>{meldung(`${p}.angekreuzt`)}</td>
                    <td>{eingabe(`${p}.vZulKmh`, true)}{meldung(`${p}.vZulKmh`)}</td>
                    <td>{eingabe(`${p}.vArbeitKmh`, true)}{meldung(`${p}.vArbeitKmh`)}</td>
                    <td><JosanWahl className="inp" data-anker={anker(`${p}.fahrten`)} value={z.fahrten} disabled={nurLesen} onChange={(e) => setze(`${p}.fahrten`, e.target.value)}>
                      <option value="">—</option><option value="ja">{tt("Ja")}</option><option value="nein">{tt("Nein")}</option></JosanWahl></td>
                    <td className="no-print">{!nurLesen && <>
                      <button type="button" className="linkbtn" data-anker={`${anker(p)}-doppeln`} onClick={() => setF((alt) => gleisDoppeln(alt, i))}>{tt("Duplizieren")}</button>{" "}
                      <button type="button" className="linkbtn" data-anker={`${anker(p)}-weg`} onClick={() => setF((alt) => gleisWeg(alt, i))}>{tt("Entfernen")}</button>
                    </>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {!nurLesen && <div className="sec-act no-print">
          <button type="button" className="btn-ghost" data-anker="projektierung-manuell-agl-dazu" onClick={() => setF((alt) => gleisDazu(alt, "agl"))}>{tt("Arbeitsgleis hinzufügen")}</button>
          <button type="button" className="btn-ghost" data-anker="projektierung-manuell-ngl-dazu" onClick={() => setF((alt) => gleisDazu(alt, "ngl"))}>{tt("Nachbargleis hinzufügen")}</button>
        </div>}

        {f.gleise.map((z, i) => {
          const p = `gleise.${i}`;
          return (
            <div key={p} data-anker={`${anker(p)}-einzelheiten`}>
              <div className="fns">{tt(z.art === "agl" ? "Arbeitsgleis" : "Nachbargleis")}{" "}{z.name || i + 1}{": "}{tt("Kästchen und Tabelle 3.1")}</div>
              <div className="fgrid">
                {feld(`${p}.kmText`, "Lage laut Plan (Wortlaut, wenn mehrere Abschnitte)", { breit: true })}
                {UNTER_FELDER.filter((u) => z.art === "ngl" || (u !== "absperrposten" && u !== "sicherungspostenOhneWarnsystem")).map((u) => kasten(`${p}.unter.${u}`, UNTER_WORT[u]))}
                {z.art === "ngl" && wahl(`${p}.lage`, "Die Arbeiten werden durchgeführt", LAGEN, LAGE_WORT)}
                {z.art === "ngl" && GELEGENTLICH_FELDER.map((u) => kasten(`${p}.gelegentlich.${u}`, `${GELEGENTLICH_WORT[u]} (gelegentlich)`))}
                {z.art === "ngl" && kasten(`${p}.zusatzIn214`, "im Abschnitt 2.14 sind zusätzliche Sicherungsmaßnahmen festgelegt")}
                {f.tabelle31.vorhanden && T31_FELDER.map((u) => feld(`${p}.t31.${u}`, `3.1 ${T31_WORT[u]}`))}
              </div>
            </div>
          );
        })}

        <div className="fns">{tt("Abschnitt 2: Texte 2.10 bis 2.16")}</div>
        <div className="fgrid">{TEXT_NUMMERN.map((nr) => mehrzeilig(`texte.${nr}`, TEXT_WORT[nr]))}</div>

        <div className="fns">{tt("Abschnitt 3: Sicherungsplanung")}</div>
        <div className="fgrid">
          {kasten("abschnitt3.vorhanden", "Abschnitt 3 ist im Plan ausgefüllt")}
          {kasten("tabelle31.vorhanden", "Tabelle 3.1 ist im Plan ausgefüllt (Sperrung, Feste Absperrung, Fristen je Gleis)")}
          {wahl("einschaltungWahl", "Art der Einschaltung, wenn der Plan sie offen lässt", EINSCHALTUNGEN, EINSCHALTUNG_WORT)}
          {f.abschnitt3.vorhanden && kasten("abschnitt3.nebenDemGleis", "Arbeiten finden neben dem Gleis statt")}
          {f.abschnitt3.vorhanden && A3_TEXTE.map((nr) => feld(`abschnitt3.${nr}`, A3_WORT[nr], { breit: true }))}
        </div>

        <div className="fns">{tt("Anlagen")}</div>
        {liste("anlagen", "Anlagen", [["seite", "Seite", true], ["zu", "Anlage zu"]], leereAnlage)}

        <div className="sec-act no-print">
          {versucht && offen > 0 && <span className="kf-chip orange" data-anker="projektierung-manuell-offen">{`${offen} ${tt("Felder sind zu berichtigen")}`}</span>}
          {!nurLesen && <button type="button" className="btn-prim" data-anker="projektierung-manuell-fertig" onClick={fertig}>{bearbeiten ? tt("Änderungen übernehmen") : tt("Übernehmen")}</button>}
          {onAbbruch && <button type="button" className="btn-ghost" data-anker="projektierung-manuell-abbruch" onClick={onAbbruch}>{tt(nurLesen ? "Schließen" : "Abbrechen")}</button>}
        </div>
      </div>
    </div>
  );
}
