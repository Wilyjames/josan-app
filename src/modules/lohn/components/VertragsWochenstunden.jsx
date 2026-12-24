// ============================================================
//  27.10.2026 — VERTRAGLICHE WOCHENSTUNDEN JE MITARBEITER (Stundenkonto).
//
//  Décision du propriétaire : « tout se fait selon le contrat du
//  mitarbeiter… ce réglage est à laisser au Lohnmanager ». Ce tableau vit
//  sous « Stundenlöhne » et suit SA garde d'écriture (`gesperrt` = la
//  `lohnSperre` de LohnSaetze, useSchreibWache("lohn","lohnsaetzeSetzen")) :
//  qui ne peut pas écrire la paie lit, sans champ qui promet une écriture.
//  // W4 → hatRecht('lohn.vertragsstunden_pflegen')
//
//  Chaque réglage porte un « gültig ab » : un changement de contrat ne
//  réécrit pas les semaines d'avant. Sans réglage, la ligne dit d'où vient
//  le chiffre (Vertragsart, × 12 / 52) ou qu'il manque.
// ============================================================
import { useState } from "react";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx"; import VwsZeileEingabe from "./VwsZeileEingabe.jsx"; import { schalterAn as vwsSchalterAn } from "../../../lib/schalterKarte.js";   // n°114 vws-zeile-2 (nuit 21.11) : la saisie dans la ligne, sous lohn:vws_zeile_eingabe_1121
import DatumFeld from "../../../components/DatumFeld.jsx"; import ZahlFeld from "../../../components/ZahlFeld.jsx";   // audit2 restes R1 : « 2,5 » ne devient plus « 25 »
import { tt } from "../../../i18n.js";
import { clean } from "../../../lib/format.js";
import { heuteIso } from "../../../lib/dates.js";
import { vertragsWochenstunden, wochenstundenEintraege, wochenstundenSetzen } from "../vertragsWochen.js";
// 05.11.2026 · « DATEV-PNr. übernehmen » : ce bloc est le seul du schirm Stundenlöhne hors App.jsx qui reçoit
// déjà setStammdaten, la lohnSperre (`gesperrt`) et le `journal` de LohnSaetze — le chemin de la colonne DATEV-PNr.
import DatevPnrUebernahme from "./DatevPnrUebernahme.jsx"; import { VERTRAG_ZIEL, zielNehmen } from "../../suche/ziel.js";

const zahl = (x) => String(x).replace(".", ",");
const datum = (iso) => (iso ? iso.split("-").reverse().join(".") : "");
/** A6 23.12 : am Telefon ist jede Zeile eine Karte (24 Personen = 11 000 px vor den Stundenlöhnen). Dort zuerst fünf, oder nur die oben gewählte Person ; ein Tipp zeigt alle. */
const TELEFON_ZEILEN = 5, amTelefon = () => typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(max-width: 640px)").matches === true;
const obenFehlt = (maId, s, ab) => { const n = Number(String(s).replace(",", ".")); return !maId ? "Mitarbeiter wählen" : !(n > 0) || n > 168 ? (String(s).trim() === "" ? "Stunden pro Woche eintragen" : "Stunden pro Woche zwischen 0 und 168") : !ab ? "„gültig ab“ angeben" : ""; };   // hf-vws-zeile-1120 : ce qui manque à la saisie du haut (mêmes conditions que le bouton)
/** La personne qu'un autre écran a demandée (suche/ziel.js), prise une fois. Deux personnes du même nom sans numéro : aucune, on ne devine pas. */
const zielMa = (l) => { const z = zielNehmen(VERTRAG_ZIEL); if (!z) return ""; const id = l.find((m) => m.id === z.schluessel); if (id) return id.id; const n = l.filter((m) => m.name === z.schluessel); return n.length === 1 ? n[0].id : ""; };
export default function VertragsWochenstunden({ sd, setStammdaten, gesperrt = false, journal = null, standard }) {
  const mitarbeiter = (sd && sd.mitarbeiter) || [];
  const [maId, setMaId] = useState(() => zielMa(mitarbeiter));   // « Vertragsstunden eintragen » : la personne du cas est déjà choisie, seule sa ligne est ouverte
  const [stunden, setStunden] = useState("");
  const [ab, setAb] = useState(heuteIso()); const [alleZeigen, setAlleZeigen] = useState(() => !maId && !amTelefon()), [ziel] = useState(maId);
  const gezeigt = alleZeigen ? mitarbeiter : maId ? mitarbeiter.filter((m) => m.id === maId) : mitarbeiter.slice(0, TELEFON_ZEILEN);
  const heute = heuteIso(); const vwsAn = vwsZeileAn(); const obenMa = mitarbeiter.find((m) => m.id === maId); const fehltOben = obenFehlt(maId, stunden, ab);   // n°114 : aucune lecture de plus sous AUS ne change le rendu
  const setzen = (id, tag, h) => {
    if (gesperrt) return;
    const ma = mitarbeiter.find((m) => m.id === id);
    const vorher = (wochenstundenEintraege(sd, id).find((e) => e.ab === tag) || {}).stunden;
    const neu = wochenstundenSetzen(sd, id, tag, h); if (neu === sd) return; const zusage = setStammdaten(neu);   // Z5 (11.11) : saisie refusée → ni écriture ni trace
    const spur = () => journal && journal("vertragsvolumen_geaendert", { mitarbeiter: ma ? ma.name : id, einheit: "h/Woche", gueltigAb: datum(tag) }, vorher ?? "", h);
    if (zusage && typeof zusage.then === "function") zusage.then((ok) => { if (ok !== false) spur(); }, () => {}); else spur();   // 23.12 : une écriture refusée ne laisse pas de trace « geändert »
  };
  const uebernehmen = () => {
    if (fehltOben) return;   // mêmes conditions qu'avant (obenFehlt)
    setzen(maId, ab, stunden);
    setStunden("");
  };
  return (
    <div data-testid="vertrags-wochenstunden">
      {vwsAn && gesperrt && <p className="hint" data-testid="vws-nur-lesen">{tt("Nur lesen — Lohnsätze ändern darf nur, wer das Recht dazu hat.")}</p>}{!gesperrt && (
        <div className="kf-lt-akt no-print">
          <JosanWahl className="inp w-text" value={maId} onChange={(e) => setMaId(e.target.value)} aria-label={tt("Mitarbeiter")}>
            <option value="">{tt("— Mitarbeiter wählen —")}</option>
            {mitarbeiter.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
          </JosanWahl>
          <label className="fns">{tt("h/Woche")}{" "}
            <ZahlFeld className="inp w-menge" punktIstDezimal
              value={stunden} placeholder={vwsAn ? (obenMa ? zahl(vertragsWochenstunden(sd, obenMa, heute, standard).stunden) : "") : "38"} aria-label={tt("Vertragliche Wochenstunden")}
              onChange={(e) => setStunden(e.target.value)} />
          </label>
          <label className="fns">{tt("gültig ab")}{" "}
            <DatumFeld className="inp w-datum" value={ab} onChange={(e) => setAb(clean(e.target.value))} />
          </label>
          <button className="btn sm" data-testid="vws-uebernehmen" onClick={uebernehmen}
            title={fehltOben ? tt("Mitarbeiter, Stunden pro Woche (bis 168) und „gültig ab“ angeben") : ""}
            disabled={!!fehltOben}>{tt("Übernehmen")}</button>{vwsAn && fehltOben && <span className={fehltOben === "Stunden pro Woche zwischen 0 und 168" ? "wchip red" : "fns"} data-testid="vws-oben-fehlt">{tt(fehltOben === "Mitarbeiter wählen" ? "Erst einen Mitarbeiter wählen — oder direkt in seiner Zeile unten eintragen." : fehltOben)}</span>}
        </div>
      )}
      <div className="table-scroll"><table className="tbl tbl-karten loehne">
        <thead><tr>
          <th>{tt("Mitarbeiter")}</th>
          <th className="r">{tt("Heute (h/Woche)")}</th>
          <th>{tt("Quelle")}</th>
          <th>{tt("Verlauf (gültig ab)")}</th>{vwsAn && !gesperrt && <th className="no-print">{tt("Neu eintragen")}</th>}
        </tr></thead>
        <tbody>{gezeigt.map((m) => {
          const jetzt = vertragsWochenstunden(sd, m, heute, standard);
          const liste = wochenstundenEintraege(sd, m.id);
          return (
            <tr key={m.id} {...(ziel === m.id ? { "data-such-key": VERTRAG_ZIEL } : {})}>
              <td className="b" data-lbl={tt("Mitarbeiter")}>{m.name}</td>
              <td className="r mono" data-lbl={tt("Heute (h/Woche)")}>{zahl(jetzt.stunden)}</td>
              <td data-lbl={tt("Quelle")}>{jetzt.quelle === "eigen"
                ? <span className="wchip green">{tt("eingetragen")}</span>
                : jetzt.quelle === "vertragsart"
                  ? <span className="wchip blue" title={tt("Monatsstunden der Vertragsart × 12 ÷ 52")}>{tt("aus Vertragsart")} {zahl(jetzt.monat)} {tt("h/Monat")}</span>
                  : <span className="wchip amber" data-testid="vws-fehlt">{tt("Vertragsstunden fehlen")}</span>}</td>
              <td data-lbl={tt("Verlauf (gültig ab)")}>{liste.length ? liste.map((e) => (
                <span key={e.ab} className="wchip">{zahl(e.stunden)} h {tt("ab")} {datum(e.ab)}
                  {!gesperrt && <button className="linkbtn no-print" title={tt("Eintrag entfernen")} aria-label={tt("Eintrag entfernen")}
                    onClick={() => setzen(m.id, e.ab, "")}>×</button>}</span>
              )) : <span className="fns">—</span>}</td>{vwsAn && !gesperrt && <td className="no-print" data-lbl={tt("Neu eintragen")}><VwsZeileEingabe maId={m.id} name={m.name} platzhalter={zahl(jetzt.stunden)} onSpeichern={setzen} /></td>}
            </tr>
          );
        })}</tbody>
      </table></div>{gezeigt.length < mitarbeiter.length && <button className="btn sm no-print" data-testid="vws-alle" onClick={() => setAlleZeigen(true)}>{tt("Alle Mitarbeiter zeigen")} ({mitarbeiter.length})</button>}
      <DatevPnrUebernahme sd={sd} setStammdaten={setStammdaten} gesperrt={gesperrt} journal={journal} />
    </div>
  );
}

// NUIT 21.11.2026 · M8.fuhrpark · n°114 vws-zeile-2 (réécriture de m6/hf-vws-zeile-1120@8b87b56c65 sur 726322de76) — la saisie
// h/Woche + « gültig ab » + « Speichern » DANS chaque ligne (VwsZeileEingabe → le même `setzen`, aucune écriture propre),
// le placeholder vrai, « Nur lesen » en tête quand gesperrt, ce qui manque à la saisie du haut dit en clair.
// Clé NEUVE AUS : read_from["lohn:vws_zeile_eingabe_1121"] === "an" (fiche docs/schalter/lohn-vws-zeile-eingabe-1121.md) ;
// AUS = le markup de la prod à l'octet (banc témoin vws-zeile-2-aus.test.jsx).
export const VWS_ZEILE_SCHALTER = "lohn:vws_zeile_eingabe_1121";
export function vwsZeileAn() {
  try { return vwsSchalterAn(VWS_ZEILE_SCHALTER) === true; } catch { return false; }
}
