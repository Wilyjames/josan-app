// ============================================================
//  QCM PK.1 — ErsatzListe: WER DIESE WOCHE FÜR WEN EINGESPRUNGEN IST.
//
//  Inhaber-QCM 30.10.2026, Zeile PK.1: « Plan : « facturé comme » et
//  remplacements — a) Oui, seulement la liste des remplaçants ». Genau das
//  ist dieser Schirm: eine Liste, nichts weiter.
//
//  ER RECHNET NICHTS. Jede Zahl und jede Zeile kommt aus `ersatzListe`
//  (../ersatzListe.js), die ihrerseits `weekEinsaetze` liest — derselbe
//  Richter wie Plan, LN und Lohn. Er schreibt auch nichts: die Spalte
//  `abgerechnet` ist ein Geldfakt und wird hier nur GEZEIGT.
//
//  OHNE ERSATZ KEIN KASTEN: eine Woche, in der niemand eingesprungen ist,
//  rendert nichts — der Plan bleibt frei.
// ============================================================
import { tt } from "../../../i18n.js";
import { DAYS_S } from "../../../lib/dates.js";
import { ersatzListe } from "../ersatzListe.js";
import { schalterAn } from "../../../lib/schalterKarte.js";

/** 12.12.2026 · propriétaire : « cet écran n'est pas nécessaire, je ne veux pas le voir ». AN = la liste n'est plus rendue ; AUS = l'écran d'avant à l'identique. */
export const ERSATZLISTE_AUSBLENDEN = "plan:ersatzliste_ausblenden_1212";
const ausgeblendet = () => { try { return schalterAn(ERSATZLISTE_AUSBLENDEN) === true; } catch { return false; } };

export default function ErsatzListe({ woche }) {
  if (ausgeblendet()) return null;
  const liste = ersatzListe(woche);
  if (!liste.anzahl) return null;
  return (
    <section className="card" data-testid="plan-ersatz">
      <h3>🔁 {tt("Ersatz in dieser Woche")}</h3>
      <p className="muted">{tt("Wer gemeldet war, und wer dafür abgerechnet wird. Nur eine Liste — am Plan ändert sie nichts.")}</p>
      <table className="tbl"><thead><tr>
        <th>{tt("Tag")}</th><th>{tt("Baustelle")}</th><th>{tt("Funktion")}</th>
        <th>{tt("Gemeldet als")}</th><th>{tt("Abgerechnet als")}</th>
      </tr></thead><tbody>
        {liste.zeilen.map((z) => (
          <tr key={z.id} data-testid="plan-ersatz-zeile">
            <td>{DAYS_S[z.tag] || "—"}{z.uhrzeit ? <div className="muted">{z.uhrzeit}</div> : null}</td>
            <td>{z.baustelle}</td>
            <td>{z.funktion || <span className="muted">—</span>}</td>
            <td>{z.gemeldet}</td>
            <td><b>{z.abgerechnet}</b></td>
          </tr>))}
      </tbody></table>
    </section>
  );
}
