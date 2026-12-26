// ============================================================
//  Z1 · HF1 · ligne 12 (13.12.2026) — « LE RÉGLAGE TIENT SUR UNE PAGE : OBJECTIF → TOUS LES PARAMÈTRES ».
//  Écart Q1 (q1-kapitel-1 › #12) : les maillons 2 à 7 montraient leurs Stellschrauben ; le maillon 1 et les 8 conditions
//  n'en avaient aucune. Ici, sous zwilling:fristen_wirken_1213 (la clé qui fait AGIR les Fristen ; éteinte : rien), la page
//  des Glieder montre aussi :
//   · maillon 1 « Beauftragt » : son Soll vient du contrat (Soll je Funktion, LV-Hülle), réglé dans le projet ;
//   · chaque condition : le Vorlauf de la prüfung (Frist « vorwarnung / bedingung_vorlauf », jours — combien de jours à
//     l'avance une condition bloque des heures), et les Fristen qui agissent déjà sur ses faits (Dringlichkeit vor
//     Schichtbeginn ; Tankbeleg geprüft ; Frist eines Ablaufschritts pour le System).
//  Chaque paramètre réglé se règle par la même porte que les autres (l'onglet Fristen, `zuFrist`).
// ============================================================
import { tt } from "../../../i18n.js";
import { DROLE_LABEL } from "../../../lib/roles.js";
import { BEDINGUNGEN } from "../stundenKette.js";
import { fristGefunden } from "./fristenWirken.js";
import { fristenWirkenAn } from "./schalter.js";
import { BEDINGUNG_PARAMETER, BEDINGUNG_PARAMETER_EINGESTELLT, BEAUFTRAGT_PARAMETER } from "./bedingungParameter.js";
import { schalterAn } from "../../../data/backendFlag.js";   // C2-PS-EING paquet 2 : planspiel:eingestellt_real_1221

const NF = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 });
const EINHEIT = Object.freeze({ werktage: ["Werktag", "Werktage"], tage: ["Tag", "Tage"], stunden: ["Stunde", "Stunden"] });
const wertText = (n, e) => `${NF.format(Number(n))} ${tt((EINHEIT[e] || [e, e])[Number(n) === 1 ? 0 : 1])}`;

const CSS = `
.zws{display:flex;flex-direction:column;gap:var(--tbd-s3,12px);min-width:0}
.zws h3{margin:0;font-size:var(--tbd-t-md,1rem);font-weight:700;color:var(--tbd-ink,inherit)}
.zws-hinweis{margin:0;font-size:var(--tbd-t-sm,.875rem);color:var(--tbd-body,inherit)}
.zws-liste{display:grid;grid-template-columns:minmax(0,1fr);gap:var(--tbd-s2,8px);margin:0;padding:0;list-style:none}
@media(min-width:1100px){.zws-liste{grid-template-columns:repeat(2,minmax(0,1fr))}}
.zws-ziel{display:flex;flex-direction:column;gap:6px;min-width:0;padding:var(--tbd-s3,12px);border:1px solid var(--tbd-line-weich,#ddd);border-radius:var(--tbd-r,10px);background:var(--tbd-bg,transparent)}
.zws-ziel>b{font-weight:650;color:var(--tbd-ink,inherit);overflow-wrap:anywhere}
.zws-ziel>small{color:var(--tbd-muted,inherit)}
.zws-p{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 12px;align-items:center;margin:0;padding:0;list-style:none}
.zws-p li{display:contents}
.zws-p span{min-width:0;font-size:var(--tbd-t-sm,.875rem);color:var(--tbd-body,inherit);overflow-wrap:anywhere}
.zws-p span small{display:block;font-size:var(--tbd-t-xs,.75rem);color:var(--tbd-muted,inherit)}
.zws-p .zws-wert{display:flex;align-items:center;gap:8px;justify-content:flex-end;white-space:nowrap;font-variant-numeric:tabular-nums}
.zws-knopf{min-height:38px;padding:0 var(--tbd-s3,12px);border:1px solid var(--tbd-line,#ccc);border-radius:999px;background:var(--tbd-card,#fff);color:var(--tbd-ink,inherit);font:inherit;font-size:var(--tbd-t-sm,.875rem);font-weight:600;cursor:pointer}
.zws-knopf:focus-visible{outline:2px solid var(--tbd-ring,currentColor);outline-offset:2px}
@media(pointer:coarse){.zws-knopf{min-height:44px}}
@media(max-width:640px){.zws-p{grid-template-columns:minmax(0,1fr)}.zws-p .zws-wert{justify-content:flex-start;white-space:normal;flex-wrap:wrap}}
`;

function Parameter({ p, fristen, zuFrist }) {
  const f = p.element ? fristGefunden(p.art, p.element, {}, fristen) : null;
  return (
    <li data-hebel={`${p.art}:${p.element || "*"}`}>
      <span>{tt(p.text)}<small>{tt(p.wirkt)}</small></span>
      <span className="zws-wert">
        {p.hier == null && !f ? <small>{tt("je Ablauf")}</small> : f ? <><b>{wertText(f.wert, f.einheit)}</b><small>{tt("eingestellt")}</small></> : <><b>{wertText(p.hier, p.einheit)}</b><small>{tt("Standard")}</small></>}
        <button type="button" className="zws-knopf" data-geste="bedingung-frist" onClick={() => zuFrist({ art: p.art, element: p.element, einheit: p.einheit })}>{tt("Frist einstellen")}</button>
      </span>
    </li>
  );
}

/** La partie « Beauftragt und Bedingungen » de la page des Glieder ; clé zwilling:fristen_wirken_1213 éteinte : rien. */
export default function WeitereStellschrauben({ fristen = [], zuFrist = () => {} }) {
  if (!fristenWirkenAn()) return null;
  return (
    <section className="zws" aria-label={tt("Beauftragt und Bedingungen")} data-anker="zwilling.regler.weitere">
      <style>{CSS}</style>
      <h3>{tt("Beauftragt und Bedingungen — ihre Stellschrauben")}</h3>
      <p className="zws-hinweis">{tt("Damit jedes Ziel der Kette auf dieser Seite seine Stellschrauben zeigt: das erste Glied und die acht Bedingungen.")}</p>
      <ul className="zws-liste">
        <li className="zws-ziel" data-glied="beauftragt">
          <b>1. {tt("Beauftragt")}</b><small>{tt(DROLE_LABEL.projektmanager)} · {tt("Projekte")}</small>
          <ul className="zws-p">
            {BEAUFTRAGT_PARAMETER.map((p) => (
              <li key={p.text} data-hebel={`ort:${p.ort}`}><span>{tt(p.text)}<small>{tt(p.wirkt)}</small></span><span className="zws-wert"><small>{tt(p.wo)}</small></span></li>
            ))}
          </ul>
        </li>
        {BEDINGUNGEN.map((b) => (
          <li key={b.key} className="zws-ziel" data-bedingung={b.key}>
            <b>{tt(b.label)}</b><small>{tt(DROLE_LABEL[b.profil] || b.profil)}</small>
            <ul className="zws-p">
              {((schalterAn("planspiel:eingestellt_real_1221") ? BEDINGUNG_PARAMETER_EINGESTELLT : BEDINGUNG_PARAMETER)[b.key] || []).map((p) => <Parameter key={`${p.art}:${p.element}`} p={p} fristen={fristen} zuFrist={zuFrist} />)}
            </ul>
          </li>
        ))}
      </ul>
    </section>
  );
}
