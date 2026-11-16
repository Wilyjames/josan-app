// ============================================================
//  09.11.2026 · FIX-TEAM — PARITÉ HEUTE (a), lot repris à 2c (A 01:46Z) : la Mappe Sakra a, certains jours, PLUSIEURS
//  Schichten (un chantier le matin, un autre la nuit ; la nuit d'hier encore en cours — sakra-mappe.js schichtenHeute).
//  L'ancien SakraMappe.jsx (407c22c317 l.251-275) montrait pour CHACUNE ses Kopfpunkte (« Noch offen vor der Schicht ») et
//  ses faits (Treffpunkt, Funktion, Kunde, A-Nr.) ; Heute palette ne montrait que la Schicht du jour → perdu.
//  Ici : les AUTRES Schichten de la Mappe, au dessin palette, repliables (une <details> par Schicht, fermée).
//  Mêmes règles que l'ancien : Kopfpunkte non lus → « nicht gemessen » ; lus et vides → « nichts mehr offen ».
// ============================================================
import { tt } from "../../i18n.js";

const wert = (v) => (String(v == null ? "" : v).trim() || tt("nicht gemessen"));

/** Les Schichten de la Mappe autres que celle que Heute montre déjà (`ms`) ; [] sans Mappe mesurée. Pur. */
export function weitereSchichten(mappe, ms) { // eslint-disable-line react-refresh/only-export-components
  const alle = mappe && Array.isArray(mappe.schichten) ? mappe.schichten : [];
  return alle.filter((s) => s && s.einsatz && s !== ms && !(ms && ms.einsatz && s.einsatz.id && s.einsatz.id === ms.einsatz.id));
}

function Kopf({ kopf }) {
  if (!kopf || kopf.gelesen !== true) return <p className="mx-ws-leer" data-anker="heute.weitere.kopf-stumm">{tt("Noch offen vor der Schicht")}: {tt("nicht gemessen")}</p>;
  const punkte = Array.isArray(kopf.punkte) ? kopf.punkte : [];
  if (!punkte.length) return <p className="mx-ws-leer" data-anker="heute.weitere.kopf-leer">{tt("Vor dieser Schicht ist nichts mehr offen.")}</p>;
  return (
    <ul className="mx-ws-punkte" data-anker="heute.weitere.kopfpunkte">
      {punkte.map((p) => (
        <li key={p.id} data-regel={p.regel} className={p.schwere === "rot" ? "mx-ws-rot" : undefined}>
          {p.ic ? <span aria-hidden="true">{p.ic} </span> : null}{tt(p.text)}
        </li>))}
    </ul>
  );
}

export default function WeitereSchichtenKarte({ liste = [] }) {
  if (!liste.length) return null;
  return (
    <section className="mx-card mx-ws" data-anker="heute.weitere-schichten">
      <div className="mx-sec-h"><h3>{tt("Weitere Schichten in deiner Mappe")}</h3><small>{liste.length}</small></div>
      {liste.map((s, i) => {
        const e = s.einsatz || {};
        const n = s.kopf && s.kopf.gelesen === true && Array.isArray(s.kopf.punkte) ? s.kopf.punkte.length : 0;
        return (
          <details key={e.id || i} className="mx-ws-s" data-anker="heute.weitere.schicht" data-schicht={e.id}>
            <summary>
              <span className="mx-tx"><b>{e.baustelle || tt("Baustelle")}</b><small>{wert(e.uhrzeit)}</small></span>
              {n ? <span className="mx-cnt u" data-anker="heute.weitere.anzahl">{n}</span> : null}
            </summary>
            <Kopf kopf={s.kopf} />
            <dl className="mx-ws-fakten" data-anker="heute.weitere.fakten">
              <dt>{tt("Treffpunkt")}</dt><dd>{wert(e.treffpunkt)}</dd>
              <dt>{tt("Funktion")}</dt><dd>{wert([e.funktion, e.zweitfunktion].filter(Boolean).join(" / "))}</dd>
              <dt>{tt("Kunde")}</dt><dd>{wert(e.kunde)}</dd>
              <dt>{tt("A-Nr.")}</dt><dd>{wert(e.anr)}</dd>
            </dl>
          </details>);
      })}
    </section>
  );
}
