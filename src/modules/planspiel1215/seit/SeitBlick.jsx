// ============================================================
//  JUMEAU LIVE 1218 · E3 — le journal « Seit deinem letzten Blick » (étude V2·3 §D.3 [M], §E3 ; clé planspiel:seit_blick_1218).
//  Composant SANS lecture : il montre ce que le lecteur pur `lesen/fil.js` (lesenFil) a rangé. L'hôte (PLANSPIEL) lit le
//  Verlauf (host/puls.js → tabelleLesen), garde « zuletzt gesehen », ouvre / ferme le journal et allume le bâtiment.
//  Props : `fil` (sortie de lesenFil), `offen`, `onUmschalten()`, `onGebaeude(gebaeude)` (allumer / montrer le bâtiment),
//          `an` (lecteur de la clé, remplacé par les bancs).
//  Clé AUS → null (rien n'est rendu, aucun style posé). Rien n'est lu, rien n'est écrit, aucune minuterie.
//  Ce qui ne s'affiche jamais : la paie, un motif ou un type d'absence, un texte de message, un montant, un nom hors Leitung
//  (le lecteur ne les sort pas). Une lecture absente dit « Verlauf nicht gelesen », jamais « 0 ».
// ============================================================
import { tt } from "../../../i18n.js";
import { seitBlickAn } from "./schalter.js";

export const SEIT_CSS = `.ps-seit{border:1px solid var(--ps-rand,#1C3345);border-radius:.75rem;padding:.5rem .75rem;margin:.5rem 0}
.ps-seit .ps-seit-kopf{display:flex;align-items:center;justify-content:space-between;gap:.5rem;width:100%;min-height:2.75rem;background:none;border:0;color:inherit;font:inherit;text-align:left;cursor:pointer}
.ps-seit .ps-seit-zahl{font-variant-numeric:tabular-nums;white-space:nowrap}
.ps-seit .ps-seit-gebaeude{display:flex;flex-wrap:wrap;gap:.375rem;margin:.5rem 0}
.ps-seit .ps-seit-gebaeude button{min-height:2.75rem;border:1px solid var(--ps-rand,#1C3345);border-radius:1rem;padding:.25rem .75rem;background:none;color:inherit;font:inherit;cursor:pointer}
.ps-seit ol{list-style:none;margin:0;padding:0;max-height:24rem;overflow:auto}
.ps-seit li{display:grid;grid-template-columns:5.5rem 1fr;gap:.25rem .5rem;padding:.375rem 0;border-top:1px solid var(--ps-rand,#1C3345)}
.ps-seit li small{display:block;opacity:.8}
.ps-seit .ps-seit-marke{display:inline-block;margin-left:.375rem;font-size:var(--fs-sm);border:1px solid currentColor;border-radius:.5rem;padding:0 .375rem}`;
function seitStil() {
  if (typeof document === "undefined" || document.getElementById("ps-seit-stil")) return;
  const s = document.createElement("style"); s.id = "ps-seit-stil"; s.textContent = SEIT_CSS; document.head.appendChild(s);
}

/** « 28.03. 03:00 » : la date de Berlin (sans l'année) et l'heure. */
const wann = (z) => (z.datumBerlin ? `${z.datumBerlin.slice(8, 10)}.${z.datumBerlin.slice(5, 7)}. ${z.zeitBerlin}` : z.zeitBerlin || "");

export default function SeitBlick({ fil = null, offen = false, onUmschalten = null, onGebaeude = null, an = seitBlickAn }) {
  if (!an()) return null;
  seitStil();
  const gelesen = !!fil && fil.stand !== "nicht gelesen" && Array.isArray(fil.eintraege);
  const zahl = gelesen ? fil.eintraege.length : null;
  const zahlText = !gelesen ? tt("Verlauf nicht gelesen")
    : `${zahl} ${zahl === 1 ? tt("Ereignis") : tt("Ereignisse")}${fil.stand === "teilweise" ? ` · ${tt("nur die neuesten")}` : ""}`;
  const gebaeude = gelesen ? Object.entries(fil.gebaeude || {}) : [];
  const namen = gelesen ? Object.fromEntries(fil.eintraege.map((z) => [z.gebaeude, z.gebaeudeName])) : {};
  return (
    <section className="ps-seit" data-anker="planspiel-seit-blick" aria-label={tt("Seit deinem letzten Blick")}>
      <button type="button" className="ps-seit-kopf" data-anker="planspiel-seit-blick-kopf" aria-expanded={!!offen}
        onClick={() => { if (onUmschalten) onUmschalten(); }}>
        <b>{tt("Seit deinem letzten Blick")}</b>
        <span className="ps-seit-zahl" data-anker="planspiel-seit-blick-zahl" data-nicht-gelesen={gelesen ? undefined : "1"}>{zahlText}</span>
      </button>
      {offen && gelesen && gebaeude.length ? (
        <div className="ps-seit-gebaeude" data-anker="planspiel-seit-blick-gebaeude">
          {gebaeude.map(([g, n]) => (
            <button key={g} type="button" data-gebaeude={g} onClick={() => { if (onGebaeude) onGebaeude(g); }}>
              {tt(namen[g] || "ohne Gebäude")} · {n}
            </button>
          ))}
        </div>
      ) : null}
      {offen && gelesen && !zahl ? <p data-anker="planspiel-seit-blick-leer">{tt("Seitdem ist nichts passiert.")}</p> : null}
      {offen && gelesen && zahl ? (
        <ol data-anker="planspiel-seit-blick-liste">
          {fil.eintraege.map((z) => (
            <li key={z.id} data-gebaeude={z.gebaeude}>
              <span>{wann(z)}</span>
              <span>
                <b>{tt(z.gebaeudeName)}</b> · {z.aktion === "abwesend" || z.aktion === "Antrag" ? tt(z.aktion) : tt(z.aktionText || z.aktion)}
                {z.anzahl > 1 ? <span className="ps-seit-marke">×{z.anzahl}</span> : null}
                {z.nachgereicht ? <span className="ps-seit-marke" title={tt("Später eingetragen, mit der Uhrzeit des Geschehens")}>{tt("nachgereicht")}</span> : null}
                {z.objekt || z.rolle || z.akteur ? <small>{[z.objekt, z.akteur, z.rolle ? tt(z.rolleText || z.rolle) : ""].filter(Boolean).join(" · ")}</small> : null}
              </span>
            </li>
          ))}
        </ol>
      ) : null}
    </section>
  );
}
