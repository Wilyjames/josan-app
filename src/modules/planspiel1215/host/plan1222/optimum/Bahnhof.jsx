// PLANSPIEL · PLAN 1222 · OPTIMUM — T6 + M.6 : « Vorhergesagt und eingetroffen » dans chaque gare (pied TafelBahnhof1221.jsx), clé
// planspiel:plan_konzept_1222 AN seulement. L'historique est celui que la ville a déjà lu ; non lu → « nicht gelesen ».
import { useState } from "react";
import { berlinTeile } from "../../../../v2/kern/zeit.js";
import { prognoseJeGare } from "./prognose.js";

const z = (n) => (n == null ? "nicht gelesen" : `${String(n).replace(".", ",")} Std.`);
export default function Bahnhof({ nr, historie = null, heute: heuteIn = "" }) {
  const [heute] = useState(() => heuteIn || berlinTeile(Math.floor(Date.now() / 60000)).tag);
  const r = prognoseJeGare(historie, { heute }), g = r.gelesen ? r.gares[nr - 1] : null;
  return (
    <div className="pli-v2block" data-optimum-bahnhof={nr}>
      <h3>Vorhergesagt und eingetroffen</h3>
      {!g ? <p data-nicht-gelesen="">{r.grund}</p> : <>
        <p>{g.satz}</p>
        <ul className="pli-v2teile">{g.horizonte.map((h) => (
          <li key={h.key} data-horizont={h.key}><b>{h.titel}{h.wert == null ? "" : `: ${z(h.wert)}`}</b><br />{h.satz}
            {h.spanne && !h.spanne.geprueft ? " Die Spanne zeigt nur die kleinste und die größte gelesene Woche." : ""}
            {h.besser == null ? "" : h.besser ? ` Besser als „wie in der Vorwoche“ (${z(h.fehlerEinfach)} daneben).` : ` „Wie in der Vorwoche“ war genauer (${z(h.fehlerEinfach)} daneben).`}</li>))}</ul>
        {g.wochen ? <small>Regel: {r.regel}, {g.eingang ? "nachgerechnet nur mit dem, was davor eingetragen war" : "nachgerechnet; wann die Wochen eingetragen wurden, ist nicht gelesen"}.{g.nachgetragen ? ` ${g.nachgetragen} ${g.nachgetragen === 1 ? "Woche wurde" : "Wochen wurden"} erst später eingetragen und ${g.nachgetragen === 1 ? "zählt" : "zählen"} dafür nicht mit.` : ""}</small> : null}
      </>}
    </div>
  );
}
