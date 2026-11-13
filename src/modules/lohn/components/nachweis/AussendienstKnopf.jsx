// ============================================================
//  09.11.2026 · LN-OPTIMIERUNG ⑦b — DER KNOPF « AUSSENDIENST » IN DER TAGESZEILE DES NACHWEISES.
//  Wilfrid (Korrektur 09.11.2026) : « un BOUTON pour marquer un jour Außendienst, là où le Lohn-Manager voit le
//  jour du Mitarbeiter ». Steht an jeder 999-Zeile (Baustelle) und jeder Büro-Zeile ab dem 01.12.2026 ; schaltet
//  den Tag in `sd.aussendienst[maId]` um (lnOptimierung.js#aussendienstUmschalten) und schreibt den Verlauf.
//  Ein Einsatz mit `aussendienst: true` ist schon markiert : der Knopf zeigt es, er schaltet es nicht ab.
//  Eigene Datei : NachweisTab.jsx wird mit Zeilennummern zitiert. `setStammdaten` kommt über den Kontext
//  `StammdatenSchreiben` (LohnBereich legt ihn um den Nachweis — die Zeile der Montage ist von einem Banc gepinnt).
//  Im Unterordner : der Rendu-Audit (die Dateien direkt unter components) zählt die Schirme, die nichts malen ; ein Knopf ist keiner.
// ============================================================
import { useContext } from "react";
import { StammdatenSchreiben } from "./stammdatenSchreiben.js";
import { tt } from "../../../../i18n.js";
import { logEreignis } from "../../../../lib/verlauf.js"; import { geprueftSchreiben } from "../../stammdatenRueckleser.js";
import { aussendienstKnopfZeile, aussendienstMarkiert, aussendienstUmschalten } from "../../../../lib/lnOptimierung.js";

export default function AussendienstKnopf({ sd, ma, z, setStammdaten: direkt = null, toast = null }) {
  const ausKontext = useContext(StammdatenSchreiben);
  const setStammdaten = direkt || ausKontext;
  if (!ma || !setStammdaten || !aussendienstKnopfZeile(sd, z)) return null;
  const amEinsatz = z.aussendienst === true;
  const an = amEinsatz || aussendienstMarkiert(sd, ma, null, z.datum);
  const tag = `${z.datum.slice(8)}.${z.datum.slice(5, 7)}.`;
  const umschalten = () => {
    const neu = aussendienstUmschalten(sd, ma.id, z.datum); if (!neu) return;
    const schreiben = setStammdaten(neu); return geprueftSchreiben(schreiben, (f) => aussendienstMarkiert(f, ma, null, z.datum) === !an, { toast, was: `${ma.name} · ${tag}`, ok: () => {   // L21 (M1.ba-03b) : journal et toast après relecture
    try { logEreignis({ domaene: "lohn", aktion: "aussendienst_markiert", ref: { id: ma.id, name: ma.name }, vorher: an ? "Außendienst" : "—", nachher: an ? "—" : "Außendienst", details: { datum: z.datum } }); } catch { /* le journal ne bloque jamais une saisie */ }
    if (toast) toast(`${ma.name} · ${tag} · ${tt(an ? "Außendienst entfernt" : "als Außendienst markiert")}`); } });
  };
  return (
    <button type="button" className={"anw no-print" + (an ? " on" : "")} aria-pressed={an} disabled={amEinsatz}
      data-testid={`lohn-nw-aussendienst-${z.datum}`} style={{ marginLeft: 6, whiteSpace: "nowrap" }}
      title={tt(amEinsatz ? "Im Einsatz als Außendienst eingetragen" : "Diesen Tag als Außendienst markieren (VMA Außendienst)")}
      aria-label={`${tt("Außendienst")} ${tag}`} onClick={umschalten}>{tt("Außendienst")}{an ? " ✓" : ""}</button>
  );
}
