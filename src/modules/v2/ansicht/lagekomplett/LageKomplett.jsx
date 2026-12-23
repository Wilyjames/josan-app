// ============================================================
//  V2 · LAGE KOMPLETT · LageKomplett.jsx (compte 3, K-LAGE, 19.12) — trois montages dans la Lage complète
//  (ansicht/lage/V2LageVoll.jsx, lignes existantes complétées) :
//   · komplettStilDazu()      : le CSS du lot (sous clé) ; masque à l'écran les codes techniques des lignes et du volet ;
//   · komplettZeileDazu(v, …) : sous chaque Einsatz, sa classe (bereit / fragil / blockiert), la raison en clair et le
//                               maillon cassé de SA chaîne ;
//   · komplettVoletDazu(…)    : dans « Ausgewählte Entscheidung », la chaîne des 7 maillons de l'Einsatz choisi et
//                               « Was du entscheiden kannst » (rien n'est exécuté).
//  Clé concept:v2_lage_komplett_1219 AUS → null partout : la Lage complète à l'octet (banc lage-komplett-aus-1219).
// ============================================================
import { tt } from "../../../../i18n.js";
import { klasse, ketteEinsatz, entscheidOptionen, NICHTS_AUSGEFUEHRT } from "./modell.js";
import { lageKomplettAn } from "./schalter.js";

export const V2LK_CSS = `
[data-anker="v2.lage.voll"] .v2e-id{display:none}
.v2lk-zeile{display:block;margin-top:.25rem;font-size:var(--fs-xs);color:var(--tx-muted);overflow-wrap:anywhere}
.v2lk-zeile b{display:inline;font-weight:700;color:var(--tinte)}
.v2lk-zeile[data-v2lk-klasse=blockiert] b{color:var(--rot-tx,var(--tinte))}
.v2lk-bruch{display:block;font-style:italic}
.v2lk-kette{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:.25rem;font-size:var(--fs-sm)}
.v2lk-kette li{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:.5rem;padding:.25rem .5rem;border:1px solid var(--linie-weich);border-radius:.5rem}
.v2lk-kette li[data-zustand=offen]{border-width:.125rem;border-color:var(--rot-tx,var(--akzent))}
.v2lk-kette li[data-zustand=ungelesen],.v2lk-kette li[data-zustand=nie]{border-style:dashed}
.v2lk-kette li small{grid-column:1/-1;color:var(--tx-muted);font-size:var(--fs-xs);overflow-wrap:anywhere}
.v2lk-optionen{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:.375rem;font-size:var(--fs-sm)}
.v2lk-optionen li{display:flex;flex-direction:column;gap:.125rem;padding:.5rem .625rem;border:1px solid var(--linie-weich);border-radius:.625rem;background:var(--flaeche)}
.v2lk-optionen small{color:var(--tx-muted);font-size:var(--fs-xs)}
.v2lk-optionen .v2e-knopf{align-self:flex-start;min-height:2.75rem}
.v2lk-hinweis{font-size:var(--fs-xs);color:var(--tx-muted);margin:0}
`;

export function komplettStilDazu({ an = lageKomplettAn } = {}) {
  if (!an()) return null;
  return <style data-v2lk-stil="">{V2LK_CSS}</style>;
}

/** Sous une ligne d'Einsatz : classe · raison, puis le maillon cassé de sa chaîne. */
export function komplettZeileDazu(v, { einsaetze = null, jetzt = null } = {}, { an = lageKomplettAn } = {}) {
  if (!an() || !v) return null;
  const k = klasse(v), kette = ketteEinsatz(v, einsaetze, { jetzt });
  return (
    <small className="v2lk-zeile" data-v2lk-klasse={k.key}>
      <b>{tt(k.text)}</b> · <span data-v2lk-grund="">{tt(k.grund)}</span>
      <span className="v2lk-bruch" data-v2lk-bruch={kette.bruch ? kette.bruch.nr : ""}>{tt(kette.satz)}</span>
    </small>
  );
}

/** Dans le volet de décision : la chaîne de l'Einsatz choisi, puis ce que le Chef peut décider. */
export function komplettVoletDazu({ v, einsaetze = null, jetzt = null, dossierAn = false, setDossier = null, onGehZu = null }, { an = lageKomplettAn } = {}) {
  if (!an() || !v) return null;
  const k = klasse(v), kette = ketteEinsatz(v, einsaetze, { jetzt });
  const optionen = entscheidOptionen(v, kette, { dossierAn: !!(dossierAn && setDossier), schichtenAn: !!onGehZu });
  const geste = (o) => (o.geste === "varianten" ? () => setDossier(true) : o.geste === "schichten" ? () => onGehZu({ view: "unbest", anker: null }) : null);
  return (
    <div className="v2e-stapel" data-v2lk-volet={k.key}>
      <p className="v2e-ueber">{tt("Einordnung")}</p>
      <p className="v2lk-hinweis" data-v2lk-grund=""><b>{tt(k.text)}</b> · {tt(k.grund)}</p>
      <p className="v2e-ueber">{tt("Kette dieses Einsatzes")}</p>
      <ol className="v2lk-kette" aria-label={tt("Beauftragt → Geplant → Bestätigt → Durchgeführt → Nachgewiesen → Freigegeben → Bilanz")}>
        {kette.glieder.filter((g) => g.zustand !== "ungelesen" && g.zustand !== "nie").map((g) => (
          <li key={g.nr} data-glied={g.nr} data-zustand={g.zustand} aria-current={kette.bruch && kette.bruch.nr === g.nr ? "step" : undefined}>
            <span>{g.nr} · {tt(g.label)}</span><b>{tt(g.text)}</b>{g.wert && g.wert !== g.text ? <small>{tt(g.wert)}</small> : null}
          </li>))}
      </ol>
      {kette.bruch && kette.bruch.art === "ungelesen" ? null : <p className="v2lk-hinweis" data-v2lk-bruch={kette.bruch ? kette.bruch.nr : ""}><b>{tt(kette.satz)}</b></p>}
      <p className="v2e-ueber">{tt("Was du entscheiden kannst")}</p>
      <ul className="v2lk-optionen">
        {optionen.map((o) => {
          const klick = geste(o);
          return (
            <li key={o.key} data-v2lk-option={o.key}>
              <b>{tt(o.text)}</b>{o.folge ? <small>{tt(o.folge)}</small> : null}
              {klick ? <button type="button" className="v2e-knopf" data-geste={`v2lk-${o.key}`} onClick={klick}>{tt(o.geste === "varianten" ? "Varianten öffnen" : "Schichten prüfen")}</button> : null}
            </li>);
        })}
      </ul>
      <p className="v2lk-hinweis" role="note">{tt(NICHTS_AUSGEFUEHRT)}</p>
    </div>
  );
}

/** Code court d'un Einsatz (lignes, en-tête du volet) : AUS = le texte tel quel ; AN = plus de code en texte. */
export const kennungText = (kurz, { an = lageKomplettAn } = {}) => (an() ? "" : kurz);
/** L'id reste lisible par la machine, hors du texte : AUS = aucun attribut (octet). */
export const kennungAttr = (id, { an = lageKomplettAn } = {}) => (an() && id ? { "data-v2-kennung": String(id) } : {});
