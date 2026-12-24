// AU-9.6 (24.12.2026, clé fix:frist_kunde_1222) — le client d'une Frist : écrire quelques lettres, toucher un nom du plan. Un nom que le plan ne connaît pas ne se garde pas.
import { tt } from "../../../i18n.js";
import { kundeGenau, kundenBekannt } from "../../../lib/fristKunde1222.js";

export default function KundeWahl({ wert, setzen, feld = "zrv-feld", chips = "zrv-chips", chip = "zrv-chip" }) {
  const alle = kundenBekannt(), such = String(wert || "").trim().toLowerCase(), genau = kundeGenau(wert);
  if (!alle) return <p className="zpl-leise" role="note">{tt("Die Kunden kommen aus dem Wochenplan. Er ist noch nicht gelesen.")}</p>;
  const treffer = genau ? [genau] : alle.filter((k) => !such || k.toLowerCase().includes(such)).slice(0, 6);
  return <>
    <input className={feld} type="text" value={wert} onChange={(e) => setzen(e.target.value)} placeholder={tt("Kunde suchen")} aria-label={tt("Kunde")} />
    {treffer.length ? <ul className={chips} aria-label={tt("Kunden aus dem Wochenplan")}>{treffer.map((k) => <li key={k}><button type="button" className={chip} aria-pressed={k === genau} onClick={() => setzen(k)}>{k}</button></li>)}</ul>
      : <p className="zpl-leise" role="note">{tt("Kein Kunde mit diesem Namen im Wochenplan.")}</p>}
  </>;
}
