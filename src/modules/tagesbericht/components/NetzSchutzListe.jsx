// ============================================================
//  TAGESBERICHT · NETZ — « AUTOMATISCH OHNE SCHUTZ » (M9, 02.12, lot netz-schutz-erweitert ; clé client netz:schutz_liste_1202 ;
//  serveur netz_schutz_liste, 20261202000480). Un bloc REPLIÉ sous la « Steuerung des Netzes », Leitung seule (l'appelant ;
//  le serveur garde : 42501 / 55000). Règle de la propriétaire : un élément inconnu des garde-fous tourne en automatique ;
//  ce bloc le MONTRE : chaque Ablauf, étape ou signal à Stufe 2/3 sans garde-fou. Lu à l'ouverture seulement.
//  Classes du module seulement (aucune CSS neuve) ; les ids longs reçoivent des points de coupure (<wbr>) : rien ne
//  déborde à 320 px. Aucun nom de personne : titres des modèles et ids.
// ============================================================
import { useCallback, useEffect, useId, useState } from "react"; import { useTabellenRuf } from "../../../lib/useTabellenRunde.js";
import { tt } from "../../../i18n.js";
import { istFehler } from "../repository.js";
import { schutzListeRepository } from "../netzVorschlaege.js";
import { steuerungFehler, STUFE_TEXT, AKTION_TEXT } from "../netzSteuerung.js";

const txt = (v) => (v == null ? "" : String(v).trim());
/** Un id long devient coupable après « : », « _ », « # » (aucune CSS). */
export function umbrechbar(text) {
  const teile = String(text).match(/[^:_#]*[:_#]|[^:_#]+$/g) || [""];   // hotfix M3 04.12 : sans lookbehind (erreur de syntaxe sur iOS Safari < 16.4) ; mêmes morceaux que l ancien split, prouvé sur 10 cas
  return teile.flatMap((t, i) => (i ? [<wbr key={`w${i}`} />, t] : [t]));
}
/** Le libellé d'une ligne : nom de l'Ablauf, « Ablauf · n. Titel » pour une étape, l'id pour un signal. */
export function schutzListeTitel(z, modelle = []) {
  const m = new Map((Array.isArray(modelle) ? modelle : []).filter((x) => x && x.id).map((x) => [x.id, x]));
  if (z.art === "ablauf") return txt(m.get(z.element) && m.get(z.element).name) || z.element;
  if (z.art === "schritt") {
    const [a, n] = String(z.element).split("#");
    const mod = m.get(a);
    const s = mod && Array.isArray(mod.schritte) ? mod.schritte.find((x) => String(x && x.nr) === n) : null;
    return `${txt(mod && mod.name) || a} · ${n}. ${txt(s && s.titel) || txt(s && s.funktion_id)}`;
  }
  return z.element;
}
const ART_TEXT = Object.freeze({ ablauf: "Ablauf", schritt: "Schritt", signal: "Signal" });

/** @param {{ modelle?: object[], repo?: object, startOffen?: boolean, start?: object | null }} props */
export default function NetzSchutzListe({ modelle = [], repo = schutzListeRepository, startOffen = false, start = null } = {}) {
  const id = `${useId()}-schutzliste`;
  const [offen, setOffen] = useState(() => startOffen === true);
  const [daten, setDaten] = useState(() => start || null);
  const [fehler, setFehler] = useState(null);
  const laden = useCallback(async () => {
    let r;
    try { r = await repo.lesen(); } catch { r = { fehler: "Die Liste ohne Schutz konnte nicht geladen werden.", code: null }; }
    if (istFehler(r)) { setFehler(tt(steuerungFehler(r).text)); return; }
    setFehler(null); setDaten(r);
  }, [repo]);
  useEffect(() => {
    if (!offen || daten !== null || fehler) return undefined;
    let lebt = true;
    Promise.resolve().then(() => (lebt ? laden() : null));
    return () => { lebt = false; };
  }, [offen, daten, fehler, laden]); useTabellenRuf(/^netz_schutz_klassen$/, laden, offen);
  const liste = daten && Array.isArray(daten.liste) ? daten.liste : [];
  return (
    <div data-anker="tagesbericht.netz.steuerung.schutzliste">
      <div className="tb-ablauf-aktion">
        <button type="button" className="tb-knopf" aria-expanded={offen} aria-controls={id} onClick={() => setOffen((o) => !o)}>
          {tt("Automatisch ohne Schutz")}{daten ? ` (${liste.length})` : ""}
        </button>
      </div>
      {offen ? (
        <div id={id}>
          <p className="tb-hinweis">{tt("Diese Elemente laufen auf Stufe 2 oder 3 und fallen unter keinen Schutz (Lohn, Plan, Person, Unterschrift, Kunde, Geld). Was der Schutz nicht erkennt, läuft automatisch.")}</p>
          <div aria-live="polite" aria-atomic="true">{fehler ? <p className="tb-fehler">{fehler}</p> : null}</div>
          {fehler ? <button type="button" className="tb-knopf" onClick={() => { setFehler(null); laden(); }}>{tt("Erneut laden")}</button> : null}
          {!daten && !fehler ? <p className="tb-hinweis">{tt("Liste wird geladen …")}</p> : null}
          {daten && daten.stufen_an === false ? <p className="tb-hinweis">{tt("Stufen 2 und 3 sind am Server noch nicht freigeschaltet: so liefe es nach dem Einschalten.")}</p> : null}
          {daten && !liste.length ? <p className="tb-hinweis">{tt("Kein Element läuft ohne Schutz auf Stufe 2 oder 3.")}</p> : null}
          {liste.map((z) => (
            <div key={`${z.art}:${z.element}`} className="tb-ablauf-schritt" data-schutzliste-element={`${z.art}:${z.element}`}>
              <div className="tb-ablauf-name">{tt(ART_TEXT[z.art] || z.art)}: {umbrechbar(schutzListeTitel(z, modelle))}</div>
              <div className="tb-hinweis">
                {tt(STUFE_TEXT[z.hoechste] || String(z.hoechste))}
                {z.stufen ? ` · ${Object.entries(z.stufen).filter(([, s]) => s >= 2).map(([a, s]) => `${tt(AKTION_TEXT[a] || a)} ${s}`).join(", ")}` : ""}
                {z.jetzt_automatisch ? ` · ${tt("läuft jetzt automatisch")}` : ""}
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
