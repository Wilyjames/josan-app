// ============================================================
//  T51 · W4 (12.11.2026, M1.ba-13) — l'onglet « Alarm-Zentrale » du Nachtrag-Tracker.
//  Un bloc par Los (aucun classement entre les Lose, spec §8) : ligne-titre « Los · Projekt · Budget-Rest · Status »,
//  le Handlungsbedarf (top 3 + 1re facture RE offen), puis les positions classées par % Rest croissant avec leur
//  Handlung et la prévision. Calcul : ../alarmZentrale.js (pur). Lecture seule : aucun geste d'écriture ici.
//  Monté par l'onglet du Tracker (W2) ; rend null quand l'interrupteur est AUS ou que le projet n'a pas de Los.
// ============================================================
import { tt } from "../../../i18n.js";
import { euro, clean } from "../../../lib/format.js";
import { mengeDe } from "../trackerDaten.js"; import { alarmZentrale, handlungsbedarf, trackerAn, STATUS, HANDLUNG } from "../alarmZentrale.js";

const de = (x, n = 1) => (x == null ? "–" : (Math.round((+x || 0) * 10 ** n) / 10 ** n).toFixed(n).replace(".", ","));
const deTag = (iso) => (iso ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}` : "–");
const CHIP = { [STATUS.ERSCHOEPFT]: "rot", [STATUS.ALARM]: "rot", [STATUS.ACHTUNG]: "orange", [STATUS.OK]: "grau", [STATUS.STRICH]: "grau" };
/** F7 (M1, 12.11 ; §7.2) : la Handlung en couleur — JETZT / nachfassen rouge plein, Prognose ocre, beobachten bleu. */
const HANDLUNG_CHIP = { [HANDLUNG.JETZT]: "rot", [HANDLUNG.NACHFASSEN]: "rot", [HANDLUNG.EINPLANEN]: "orange", [HANDLUNG.BEOBACHTEN]: "blau" };
/** F7 : l'action d'une ligne. `onAktion({ art, losId, nr })` est fourni par l'hôte (LvLosePanel) : « beantragen » ouvre la
 *  demande du Los, « nachfassen » la liste des Nachträge. Sans `onAktion` (ou sans le droit), aucun bouton. */
const AKTION = { [HANDLUNG.JETZT]: ["beantragen", "NT beantragen"], [HANDLUNG.NACHFASSEN]: ["nachfassen", "Nachträge öffnen"] };
const BADGE = { "NT beantragen": "rot", "NT nachfassen": "orange", "NT einplanen": "orange", "Zahlung prüfen": "orange", OK: "grau" };
/** Le marquage du tableur (§7.2) : rouge / ocre par les pastilles de la maison, sans couleur en ligne. */
const Mark = ({ rot, ocker, children }) => (rot ? <span className="kf-chip rot">{children}</span> : ocker ? <span className="kf-chip orange">{children}</span> : children);

/** `daten` = { reg, zuordnung, nachtraege } (lvCockpitLesen) ; `heute` = jour de Berlin (ISO). `an` : pour les bancs.
 *  `onAktion` / `darf` : le bouton d'action d'une ligne (F7) — absent, la vue reste en lecture seule. */
/** M11 (NACHTRAG-MODELL-1203) : `bloecke` (optionnel) = les blocs déjà calculés (nachtragModell.js, Handlungsbedarf
 *  dans `.handlungsbedarf`) ; absent = alarmZentrale ici, à l'identique. */
export default function TrackerAlarm({ projekt, daten = {}, heute, an = undefined, onAktion = null, darf = false, bloecke: bloeckeFertig = null }) {
  const ein = an === undefined ? trackerAn() : !!an;
  if (!ein || !projekt || !Array.isArray(projekt.lose) || !projekt.lose.length) return null;
  const ctx = { reg: daten.reg || [], zuordnung: daten.zuordnung || {}, nachtraege: daten.nachtraege || [], heute };
  const bloecke = Array.isArray(bloeckeFertig) ? bloeckeFertig : alarmZentrale(projekt, ctx);
  return (
    <div data-anker="tracker-alarm-zentrale">
      {bloecke.map((lz) => {
        const hb = Array.isArray(bloeckeFertig) ? (lz.handlungsbedarf || handlungsbedarf(lz)) : handlungsbedarf(lz, ctx, heute);
        return (
          <section key={lz.id} className="pj-abstand" data-testid={`tracker-alarm-los-${lz.id}`}>
            <h4 data-testid="tracker-alarm-kopf">{lz.kopf}</h4>
            {lz.prognoseVerlauf || lz.prognoseBasis ? <p className="fns" role="note" data-verlauf-ehrlich={lz.prognoseVerlauf ? "kein" : "basis"} data-testid="tracker-alarm-verlauf">{tt((lz.prognoseVerlauf || lz.prognoseBasis).text)}</p> : null}{/* Z1 V394 (13.12) : clé zwilling:verlauf_ehrlich_1213 (AUS : rien) */}
            <ul className="kf-liste" data-testid="tracker-handlungsbedarf">
              {[...hb.positionen, hb.rechnung].map((h, i) => (
                <li key={i} className="kf-item-z">
                  <span className="kf-item-h">{h.zeile1} <span className={"kf-chip " + (BADGE[h.badge] || "grau")}>{tt(h.badge)}</span></span>
                  {h.zeile2 && <span className="fns">{h.zeile2}</span>}
                </li>
              ))}
            </ul>
            <div style={{ overflowX: "auto" }}>
              <table className="tbl" data-testid="tracker-alarm-tabelle"><thead><tr>
                <th>{tt("Position")}</th><th>{tt("Kurztext")}</th><th className="r">{tt("% Rest")}</th><th>{tt("Status")}</th>
                <th className="r">{tt("Rest Menge")}</th><th className="r">{tt("Ø Verbrauch / Monat")}</th><th className="r">{tt("Reichweite (Monate)")}</th>
                <th>{tt("Erschöpft voraussichtl.")}</th><th className="r">{tt("NT-Vorschlag")}</th><th className="r">{tt("NT-Bedarf bis Projektende")}</th>
                <th className="r">{tt("NT beantragt (offen)")}</th><th>{tt("Handlung")}</th>
              </tr></thead><tbody>
                {lz.zeilen.map((z) => (
                  <tr key={z.nr} data-testid="tracker-alarm-zeile">
                    <td className="tnum">{z.nr}</td><td>{clean(z.kurztext)}</td>
                    <td className="r tnum"><Mark rot={z.rot.restQuote} ocker={z.ocker.restQuote}>{z.gesamt > 0 ? `${de(z.restQuote * 100)} %` : "–"}</Mark></td>
                    <td><span className={"kf-chip " + (CHIP[z.status] || "grau")}>{tt(z.status)}</span></td>
                    <td className="r tnum">{mengeDe(z.rest)} {z.einheit}</td>
                    <td className="r tnum">{z.verbrauch > 0 ? mengeDe(z.verbrauch, 2) : "–"}</td>
                    <td className="r tnum">{z.reichweite == null ? "–" : de(z.reichweite, 1)}</td>
                    <td className="tnum"><Mark rot={z.rot.erschoepft}>{deTag(z.erschoepft)}</Mark></td>
                    <td className="r tnum"><Mark rot={z.rot.ntVorschlag}>{z.ntVorschlag ? mengeDe(z.ntVorschlag) : "–"}{z.ntVorschlag ? ` · ${euro(z.ntVorschlag * z.preis)}` : ""}</Mark></td>
                    <td className="r tnum"><Mark rot={z.rot.ntBedarf}>{z.ntBedarf ? mengeDe(z.ntBedarf) : "–"}</Mark></td>
                    <td className="r tnum">{z.ntBeantragt ? mengeDe(z.ntBeantragt) : "–"}{z.ntInPruefung > 0 && <div className="fns" data-testid="tracker-alarm-pruefung">{tt("in Prüfung")}: {mengeDe(z.ntInPruefung)}</div>}</td>
                    <td data-testid="tracker-alarm-handlung">{HANDLUNG_CHIP[z.handlung] ? <span className={"kf-chip " + HANDLUNG_CHIP[z.handlung]}>{tt(z.handlung)}</span> : tt(z.handlung)}
                      {onAktion && darf && AKTION[z.handlung] && (
                        <button type="button" className="btn-ghost sm" style={{ minHeight: 44, marginLeft: 6 }} data-testid="tracker-alarm-aktion" data-art={AKTION[z.handlung][0]}
                          onClick={() => onAktion({ art: AKTION[z.handlung][0], losId: lz.id, nr: z.nr })}>{tt(AKTION[z.handlung][1])}</button>
                      )}</td>
                  </tr>
                ))}
              </tbody></table>
            </div>
          </section>
        );
      })}
    </div>
  );
}
