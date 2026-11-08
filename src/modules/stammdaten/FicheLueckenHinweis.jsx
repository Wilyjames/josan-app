// ============================================================
//  AUD-D02-G1-003 (05.11.2026) — l'alerte « Pflichtangaben fehlen » de la
//  table MITARBEITER (App.jsx, vue `stamm`). Lecture seule. Tant que la
//  Zuordnung des Funktionen n'est pas lue (`laedt`), rien n'est affiché :
//  un compte provisoire qui change sous les yeux ne vaut pas mieux (cf.
//  AUD-D08-410). Logique : ficheLuecken.js.
// ============================================================
import { useMemo } from "react";
import { tt } from "../../i18n.js";
import { ficheLueckenListe, FICHE_PFLICHT } from "./ficheLuecken.js";

export default function FicheLueckenHinweis({ sd, maFunktionen = null, laedt = false, heute = "" }) {
  const r = useMemo(() => (laedt ? null : ficheLueckenListe(sd, maFunktionen, heute)), [sd, maFunktionen, laedt, heute]);
  if (!r || !r.liste.length) return null;
  const felder = FICHE_PFLICHT.filter((p) => r.jeFeld[p.label] > 0);
  return (
    <details className="hint warn fiche-luecken" data-anker="stammdaten.fiche-luecken" style={{ margin: "0 0 10px" }}>
      <summary>
        ⚠ {r.liste.length} / {r.aktiv} {tt("aktive Mitarbeiter-Fichen unvollständig — Pflichtangaben fehlen:")}{" "}
        {felder.map((p) => `${tt(p.label)} (${r.jeFeld[p.label]})`).join(" · ")}
      </summary>
      <div className="fns" style={{ margin: "6px 0" }}>
        {felder.map((p) => <div key={p.feld}>{tt(p.label)}: {tt(p.wo)}</div>)}
      </div>
      <ul className="fiche-luecken-liste" style={{ margin: 0, paddingLeft: 18 }}>
        {r.liste.map((e) => (
          <li key={e.id || e.name} data-ma-id={e.id}>
            <b>{e.name}</b> — {tt("fehlt")}: {e.fehlt.map((f) => tt(f)).join(", ")}
          </li>
        ))}
      </ul>
    </details>
  );
}
