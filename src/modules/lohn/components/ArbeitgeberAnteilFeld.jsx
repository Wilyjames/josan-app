// 24.12.2026 (Chef, par COORD) — le taux des Arbeitgeberanteile, réglé dans Lohn › Konditionen › Absenzen & Lohn. Règle et calcul : statistik/arbeitgeberAnteil1224.js.
//  Vide : le taux légal (clé statistik:kosten_voll_1224) ; 0 : rien n'est ajouté, et la Statistik dit « Arbeitgeberanteile (nicht enthalten) ». Fichier à part, comme VmaAussendienstFeld : LohnBereich.jsx est cité par lignes.
import GeduldigesFeld from "../../../components/GeduldigesFeld.jsx";
import { tt } from "../../../i18n.js"; import { geprueftSchreiben } from "../stammdatenRueckleser.js";
import { arbeitgeberProzent, arbeitgeberProzentSetzen, arbeitgeberSatz, ARBEITGEBER_MAX } from "../../statistik/arbeitgeberAnteil1224.js";

const de = (n) => (n == null ? "" : String(n).replace(".", ","));
export default function ArbeitgeberAnteilFeld({ sd, setStammdaten, journal = null, toast = null }) {
  const satz = arbeitgeberProzent(sd), gilt = arbeitgeberSatz(sd), standard = arbeitgeberSatz(null), leer = standard ? `${de(standard.prozent)} (${tt("gesetzlich")})` : tt("nicht enthalten");
  return (
    <div data-testid="lohn-arbeitgeber-block" style={{ marginTop: 12 }}>
      <b>{tt("Arbeitgeberanteile")}</b>
      <div className="st-form" style={{ marginTop: 8 }}>
        <label>{tt("Aufschlag auf den Lohn (%)")}
          <GeduldigesFeld className="inp" inputMode="decimal" data-testid="lohn-arbeitgeber-prozent" value={de(satz)} placeholder={leer}
            pruefen={(v) => (arbeitgeberProzentSetzen(sd, v) ? "" : `Bitte einen Wert zwischen 0 und ${ARBEITGEBER_MAX} % eingeben`)}
            onCommit={(v) => {
              const neu = arbeitgeberProzentSetzen(sd, v); if (!neu) return;
              geprueftSchreiben(setStammdaten(neu), (f) => arbeitgeberProzent(f) === arbeitgeberProzent(neu), { toast, was: tt("Arbeitgeberanteile"),
                ok: () => { if (journal) journal("arbeitgeberanteil_geaendert", { regel: "Arbeitgeberanteile" }, de(satz) || "nicht enthalten", de(arbeitgeberProzent(neu)) || "nicht enthalten"); } });
            }} />
        </label>
      </div>
      <div className="hint" style={{ marginTop: 4 }}>
        {tt("Nur für Kosten, Gewinn und Marge in der Statistik: jeder Lohn zählt dort mit diesem Aufschlag. Die Lohnabrechnung, die Nachweise und DATEV ändern sich nicht.")} {tt("Aktuell")}: <b data-testid="lohn-arbeitgeber-aktuell">{!gilt ? tt("nicht enthalten") : gilt.eigen ? `${de(gilt.prozent)} %` : `${de(gilt.prozent)} %, ${tt("gesetzlicher Satz {jahr}, ohne Umlagen und Berufsgenossenschaft").replace("{jahr}", gilt.jahr)}`}</b>{standard ? <>. {tt("Leeres Feld: der gesetzliche Satz. 0: nicht enthalten.")}</> : null}
      </div>
    </div>
  );
}
