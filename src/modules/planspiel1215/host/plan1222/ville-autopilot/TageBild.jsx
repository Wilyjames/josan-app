// PLANSPIEL 1222 · K7 — les 28 derniers jours : une colonne par jour (ausgeführt, korrigiert, nicht gelungen). Toucher un jour : le bâtiment ne
// montre plus que ce jour-là. Couleurs validées (fond sombre) ; l'identité n'est jamais dans la couleur seule : légende, phrase du jour, tableau.
import { useEffect, useRef, useState } from "react";
import { tt } from "../../../../../i18n.js";
import { mehrzahl } from "../motor/_form.js";

export const ARTEN = Object.freeze([{ k: "getan", name: "ausgeführt" }, { k: "korrigiert", name: "von Menschen korrigiert" }, { k: "fehler", name: "nicht gelungen" }]);
export const tagText = (t) => `${t.text}: ${ARTEN.map((a) => `${t[a.k]} ${a.name}`).join(", ")}`;

export function TageBild({ tage, teil = false, tag, onTag }) {
  const [zeig, setZeig] = useState(null), roll = useRef(null);
  useEffect(() => { const r = roll.current; if (r) r.scrollLeft = r.scrollWidth; }, []);
  if (!tage) return <p className="va-leise">{`${tt("Die letzten 28 Tage")}: ${tt("nicht gelesen")}.`}</p>;
  const summe = (t) => t.getan + t.korrigiert + t.fehler, max = Math.max(1, ...tage.map(summe)), s = ARTEN.map((a) => tage.reduce((n, t) => n + t[a.k], 0));
  if (teil && !tage.some(summe)) return <p className="va-leise">{`${tt("Die letzten 28 Tage")}: ${tt("nicht gelesen")}.`}</p>;
  const da = tage.find((t) => t.tag === (zeig || tag));
  return (
    <figure className="va-tage">
      <figcaption><b>{tt("Die letzten 28 Tage")}</b>{ARTEN.map((a, i) => <span key={a.k}><i data-art={a.k} aria-hidden="true" />{`${s[i]} ${tt(a.name)}`}</span>)}</figcaption>
      <div className="va-roll" ref={roll}><div className="va-saeulen" role="group" aria-label={tt("Einen Tag wählen")}>
        {tage.map((t) => <button key={t.tag} type="button" data-tag={t.tag} aria-pressed={tag === t.tag} aria-label={tagText(t)} onClick={() => onTag(tag === t.tag ? null : t.tag)}
          onPointerEnter={() => setZeig(t.tag)} onPointerLeave={() => setZeig(null)} onFocus={() => setZeig(t.tag)} onBlur={() => setZeig(null)}>
          <span className="va-stapel" aria-hidden="true">{[...ARTEN].reverse().map((a) => (t[a.k] ? <i key={a.k} data-art={a.k} style={{ height: `${(t[a.k] / max) * 100}%` }} /> : null))}</span>
          <small aria-hidden="true">{t.tag.slice(8)}</small></button>)}
      </div></div>
      {teil ? <p className="va-leise">{tt("Nur zum Teil gelesen: Es können mehr Aktionen sein.")}</p> : null}
      <p className="va-tag" role="status">{da ? tagText(da) : `${tt("Höchster Tag")}: ${mehrzahl(max === 1 && !tage.some(summe) ? 0 : max, "Aktion", "Aktionen")}. ${tt("Tippe auf einen Tag.")}`}{tag ? <button type="button" className="va-alle" onClick={() => onTag(null)}>{tt("Alle 28 Tage")}</button> : null}</p>
      <details className="va-tabelle"><summary>{tt("Als Tabelle")}</summary><table><thead><tr><th>{tt("Tag")}</th>{ARTEN.map((a) => <th key={a.k}>{tt(a.name)}</th>)}</tr></thead>
        <tbody>{tage.filter(summe).reverse().map((t) => <tr key={t.tag}><td>{t.text}</td>{ARTEN.map((a) => <td key={a.k}>{t[a.k]}</td>)}</tr>)}</tbody></table></details>
    </figure>
  );
}
