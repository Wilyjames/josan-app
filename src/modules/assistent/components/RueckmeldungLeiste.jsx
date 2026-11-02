// ============================================================
//  LOT M · 02.10.2026 — LE RETOUR SOUS UNE RÉPONSE, ET L'INDICATEUR
//  (concept v4 §8.5 ; clause 340).
//
//  DEUX BOUTONS ET RIEN D'AUTRE. « Hilfreich » ou « nicht hilfreich » : une
//  échelle à cinq crans mesurerait une nuance que personne n'a demandée. Un
//  second clic REMPLACE le premier, parce qu'une personne a le droit de
//  changer d'avis — et le module, lui, ne compte alors qu'une opinion.
//
//  CE PANNEAU N'ÉCRIT RIEN : il rend `onUrteil`, et c'est l'hôte qui tient le
//  stockage de l'appareil.
//
//  L'INDICATEUR DIT CE QU'IL COMPTE. « Diese Zahl zählt dieses Gerät » paraît
//  SOUS le chiffre, toujours, parce qu'un taux présenté comme celui de la
//  maison serait faux tant que le magasin de maison n'existe pas. Et un taux
//  SANS ÉCHANTILLON n'est pas zéro : l'écran écrit alors qu'il n'a rien à
//  compter, au lieu d'un « 0 % » qui accuserait l'assistant.
//
//  LE TÉLÉPHONE D'ABORD : cibles de 44 px, une ligne qui se replie.
// ============================================================
import { tt } from "../../../i18n.js";
import { URTEIL } from "../../../lib/assistent/rueckmeldung.js";

export default function RueckmeldungLeiste({
  urteil = null, onUrteil = null, busy = false, kennzahl = null,
}) {
  const gewaehlt = urteil === URTEIL.HILFREICH || urteil === URTEIL.NICHT ? urteil : null;

  return (
    <div className="jar" data-anker="assistent.rueckmeldung">
      <span className="jar-f">{tt("War das hilfreich?")}</span>
      <button type="button"
        className={"jar-btn" + (gewaehlt === URTEIL.HILFREICH ? " jar-btn-an" : "")}
        data-anker="assistent.rueckmeldung.hilfreich"
        aria-pressed={gewaehlt === URTEIL.HILFREICH}
        disabled={busy || !onUrteil}
        title={onUrteil ? "" : tt("Dieser Bildschirm kann diesen Schritt nicht ausführen.")}
        onClick={() => onUrteil && onUrteil(URTEIL.HILFREICH)}>{tt("Ja")}</button>
      <button type="button"
        className={"jar-btn" + (gewaehlt === URTEIL.NICHT ? " jar-btn-an" : "")}
        data-anker="assistent.rueckmeldung.nicht"
        aria-pressed={gewaehlt === URTEIL.NICHT}
        disabled={busy || !onUrteil}
        title={onUrteil ? "" : tt("Dieser Bildschirm kann diesen Schritt nicht ausführen.")}
        onClick={() => onUrteil && onUrteil(URTEIL.NICHT)}>{tt("Nein")}</button>
      {gewaehlt
        ? <em className="jar-dank" data-anker="assistent.rueckmeldung.dank">{tt("Danke, notiert.")}</em>
        : null}

      {/* L'INDICATEUR, quand l'hôte le passe. Il ne se calcule pas ici : il
          vient de `rueckmeldungKennzahl`, et il DIT ce qu'il compte. */}
      {kennzahl
        ? (
          <span className="jar-kz" data-anker="assistent.kennzahl">
            {kennzahl.anteilHilfreich == null
              ? <em data-anker="assistent.kennzahl.ohne">{tt("Noch nichts beurteilt.")}</em>
              : (
                <>
                  <b className="jar-kz-z">{kennzahl.anteilHilfreich}%</b>
                  <span>{tt("hilfreich")}</span>
                </>
              )}
            <em className="jar-kz-q" data-anker="assistent.kennzahl.quelle">
              {tt("Diese Zahl zählt dieses Gerät.")}</em>
          </span>
        )
        : null}
    </div>
  );
}
