// MA-3 · 24.12.2026 — une réponse gardée sans réseau, arrivée trop tard : la remise avait déjà une autre réponse (un autre téléphone).
// La carte a quitté la liste, et UebergabeWartet avec elle : la personne croyait sa réponse comptée. Ici elle lit laquelle compte.
import { tt } from "../../../i18n.js";
import { ANTWORT_WORT, uebergabeWarten } from "../uebergabeWarten.js";

/** Les réponses refusées dont la carte n'est plus à l'écran (`offen` : les remises encore affichées). */
export const nichtGezaehlt = (warten, offen) => (warten || []).filter((w) => w && w.fehler && !(offen || []).some((b) => b.id === w.id));

export default function UebergabeNichtGezaehlt({ warten, offen, bewegungen, artikelVon, knopf = "btn-ghost sm" }) {
  const zeilen = nichtGezaehlt(warten, offen); if (!zeilen.length) return null;
  return <section className="mx-card mx-mtu" role="alert" data-anker="material-uebergabe-nicht-gezaehlt">
    {zeilen.map((w) => {
      const b = (bewegungen || []).find((x) => x.id === w.id); const a = b && artikelVon(b.artikelId);
      const meine = ANTWORT_WORT[w.details && w.details.annahme]; const gilt = b && ANTWORT_WORT[b.annahme || (b.empfangBestaetigt ? "voll" : "")];
      return <div key={w.id} className="mx-mtu-c" data-id={w.id}>
        <b>⚠ {(a && a.name) || tt("Übergabe")}</b>
        <p className="mx-hint2">{tt("Deine Antwort zählt nicht")}{meine ? <>: „{tt(meine)}“</> : null}. {gilt ? <>{tt("Es gilt die Antwort, die zuerst da war")}: <b>„{tt(gilt)}“</b>.</> : tt(w.fehler)}</p>
        <button type="button" className={knopf} data-a="uebVerstanden" onClick={() => { uebergabeWarten.verwerfen(w.id); }}>{tt("Verstanden")}</button>
      </div>; })}
  </section>;
}
