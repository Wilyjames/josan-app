// ============================================================
//  PROJEKTIERUNG · LES SIGNATURES DE LA FEUILLE (écran)
//
//  Ordre du propriétaire, 17.11.2026 : « à la partie Firma c'est Josan GmbH
//  (par défaut). Au niveau des noms on doit pouvoir eingeben les noms
//  directement dans l'appareil, avec le Datum ; à la partie Unterschrift il
//  doit y avoir un panel dans l'app où on peut unterschreiben sur le tel ou
//  l'ordi (comme pour les Leistungsnachweise). »
//
//  Une carte par ligne du cadre des signatures de la feuille : Firma, Name,
//  Datum, Unterschrift. La signature se trace dans le pad de la maison
//  (components/SignaturPad.jsx) ; elle est rognée à son trait et réduite
//  avant d'être gardée. Rien n'est fabriqué : une ligne sans signature
//  reste vide sur la feuille. L'écriture est dans dossier.js
//  (`unterschriftSetzen`) ; monté seulement quand la clé
//  `projektierung:unterschriften` est allumée.
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { berlinTag } from "../../../lib/dates.js";
import DatumFeld from "../../../components/DatumFeld.jsx";
import SignaturPad from "../../../components/SignaturPad.jsx";
import { UNTERSCHRIFT_ROLLEN } from "../dossier.js";
import { FIRMA_VORGABE } from "../blattWortlaut.js";
import { ROLLE_WORT, signaturKlein } from "../unterschrift.js";
import { TextFeld } from "./felder.jsx";

const ROLLE_SATZ = Object.freeze({
  planer: "Wer die Projektierung erstellt hat.",
  pruefer: "Wer die Projektierung geprüft hat.",
  montage: "Wer die Anlage aufgebaut und ihre Funktion geprüft hat.",
  tfa: "Technischer Fachberater für Arbeitsstellen.",
});
const datumDeutsch = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || "")); return m ? `${m[3]}.${m[2]}.${m[1]}` : ""; };

function Karte({ rolle, eintrag, blattZeile, gesperrt, heute, onWerte }) {
  const [offen, setOffen] = useState(false);
  const [strich, setStrich] = useState(null);
  const [laeuft, setLaeuft] = useState(false);
  const e = eintrag || {};
  const b = blattZeile || {};
  const uebernehmen = async () => {
    if (!strich || laeuft) return;
    setLaeuft(true);
    const bild = await signaturKlein(strich);
    // Qui signe aujourd'hui sans avoir écrit de date : la date du jour, modifiable ensuite.
    const ok = await onWerte(rolle, { bild, ...(e.datum ? {} : { datum: heute || berlinTag(new Date()) }) });
    setLaeuft(false);
    if (ok !== false) { setOffen(false); setStrich(null); }
  };
  return (
    <div className="pj-us-karte" data-anker={`projektierung-unterschrift-${rolle}`} data-unterschrieben={e.bild ? "ja" : "nein"}>
      <div className="pj-us-kopf">
        <span className="pj-us-rolle">{tt(ROLLE_WORT[rolle])}</span>
        <span className="pj-us-satz">{tt(ROLLE_SATZ[rolle])}</span>
      </div>
      <div className="pj-us-felder">
        <label className="pj-us-feld">{tt("Firma")}
          <TextFeld wert={e.firma} anker={`projektierung-unterschrift-${rolle}-firma`} gesperrt={gesperrt} platzhalter={b.firma || (rolle === "planer" || rolle === "pruefer" ? FIRMA_VORGABE : "")}
            onWert={(w) => onWerte(rolle, { firma: w ?? null })} /></label>
        <label className="pj-us-feld">{tt("Name")}
          <TextFeld wert={e.name} anker={`projektierung-unterschrift-${rolle}-name`} gesperrt={gesperrt} platzhalter={b.name || tt("Vorname Nachname")}
            onWert={(w) => onWerte(rolle, { name: w ?? null })} /></label>
        <label className="pj-us-feld">{tt("Datum")}
          <DatumFeld className="inp" data-anker={`projektierung-unterschrift-${rolle}-datum`} disabled={gesperrt} value={e.datum || ""}
            onChange={(ev) => onWerte(rolle, { datum: ev.target.value || null })} /></label>
      </div>
      <div className="pj-us-zeichen">
        <span className="pj-us-zeichen-t">{tt("Unterschrift")}</span>
        {e.bild && !offen && <div className="pj-us-bild" data-anker={`projektierung-unterschrift-${rolle}-bild`}>
          <img src={e.bild} alt={`${tt("Unterschrift")} ${tt(ROLLE_WORT[rolle])}`} />
          <span className="pj-us-wann">{tt("Unterschrieben")}{e.bildZeit ? ` ${tt("am")} ${datumDeutsch(berlinTag(new Date(e.bildZeit)))}` : ""}</span>
        </div>}
        {!e.bild && !offen && <span className="pj-us-leer">{tt("Noch nicht unterschrieben. Auf dem Blatt bleibt dieses Feld leer.")}</span>}
        {offen && <div className="pj-us-pad" data-anker={`projektierung-unterschrift-${rolle}-pad`}>
          <span className="pj-us-satz">{tt("Bitte hier mit dem Finger oder der Maus unterschreiben.")}</span>
          <SignaturPad onChange={setStrich} height={150} />
        </div>}
        <div className="pj-us-gesten">
          {!offen && <button type="button" className={e.bild ? "pj-knopf" : "btn-prim pj-haupt"} data-anker={`projektierung-unterschrift-${rolle}-oeffnen`} disabled={gesperrt}
            title={gesperrt ? tt("Eine frühere Version wird nur gelesen, an ihr wird nichts geändert.") : ""} onClick={() => { setStrich(null); setOffen(true); }}>
            {e.bild ? tt("Neu unterschreiben") : tt("Unterschreiben")}</button>}
          {!offen && e.bild && <button type="button" className="pj-knopf" data-anker={`projektierung-unterschrift-${rolle}-entfernen`} disabled={gesperrt}
            title={gesperrt ? tt("Eine frühere Version wird nur gelesen, an ihr wird nichts geändert.") : ""} onClick={() => onWerte(rolle, { bild: null })}>{tt("Unterschrift entfernen")}</button>}
          {offen && <button type="button" className="btn-prim pj-haupt" data-anker={`projektierung-unterschrift-${rolle}-uebernehmen`} disabled={!strich || laeuft}
            title={laeuft ? tt("Die Unterschrift wird gerade übernommen.") : !strich ? tt("Erst im Feld unterschreiben, dann übernehmen.") : ""} onClick={uebernehmen}>{tt("Unterschrift übernehmen")}</button>}
          {offen && <button type="button" className="pj-knopf" data-anker={`projektierung-unterschrift-${rolle}-abbrechen`} onClick={() => { setOffen(false); setStrich(null); }}>{tt("Abbrechen")}</button>}
        </div>
      </div>
    </div>
  );
}

/**
 * @param {object} p
 * @param {object} p.dossier
 * @param {object} [p.blatt]          ce que la feuille imprime aujourd'hui (`blattOptionen`) : sert d'indication dans les champs vides
 * @param {string} [p.heute]          la date du jour, AAAA-MM-JJ ; sans elle, celle de Berlin à l'instant de la signature
 * @param {(rolle:string, werte:object)=>boolean|Promise<boolean>} p.onUnterschrift
 * @param {(seg:string)=>void} [p.onZiel]
 */
export default function UnterschriftenAbschnitt({ dossier, blatt = null, heute, onUnterschrift, onZiel }) {
  if (!dossier) return null;
  const gesperrt = Boolean(dossier.archiv);
  const u = dossier.unterschriften || {};
  const zahl = UNTERSCHRIFT_ROLLEN.filter((r) => u[r] && u[r].bild).length;
  return (
    <section className="sec" data-anker="projektierung-unterschriften" data-unterschrieben={zahl}>
      <div className="sec-h"><span className="sec-t">{tt("UNTERSCHRIFTEN AUF DEM PROJEKTIERUNGSBLATT")}</span></div>
      <div className="sec-b">
        <div className="hint">{tt("Firma, Name, Datum und Unterschrift stehen genau so auf dem Projektierungsblatt. Unterschrieben wird direkt hier, am Telefon mit dem Finger oder am Rechner mit der Maus.")}</div>
        <div className="pj-us-liste">
          {UNTERSCHRIFT_ROLLEN.map((rolle) => (
            <Karte key={rolle} rolle={rolle} eintrag={u[rolle]} blattZeile={blatt ? blatt[rolle] : null} gesperrt={gesperrt} heute={heute} onWerte={onUnterschrift} />))}
        </div>
        {onZiel && <div className="pj-us-fuss">
          <span className="pj-us-satz">{zahl === 0 ? tt("Noch keine Unterschrift.") : zahl === 1 ? tt("1 Unterschrift steht auf dem Blatt.") : `${zahl} ${tt("Unterschriften stehen auf dem Blatt.")}`}{" "}{tt("Das Blatt mit den Unterschriften wird auf der Seite „Ergebnis“ heruntergeladen.")}</span>
          <button type="button" className="pj-knopf" data-anker="projektierung-unterschriften-zum-ergebnis" onClick={() => onZiel("uebersicht")}>{tt("Zum Ergebnis")}</button>
        </div>}
      </div>
    </section>
  );
}
