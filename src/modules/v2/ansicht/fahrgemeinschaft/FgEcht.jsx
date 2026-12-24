// ============================================================
//  V2 · ANSICHT · fahrgemeinschaft/FgEcht.jsx (compte 2, I167d, R58) — ce que montre le lecteur réel des propositions de
//  covoiturage (ansicht/fahrgemeinschaft/fgEcht.js) : par proposition à venir, le jour, la Baustelle, la dernière analyse,
//  « Auslöser: nicht gespeichert » et le statut ; jamais un nom ni un kilométrage. Source non lue → « Fahrgemeinschaft: nicht
//  gelesen » ; jamais la Kopie. Clé concept:v2_fg_echt_1219 (AUS) : `r.aus` → rien rendu. Profil sans droit (Mitarbeiter…) → rien rendu, rien lu.
//  Monté par aucun hôte (pose = choix du compte 1, patch besoins/I167c/r58-fg/03-hote-fgecht.patch) : app identique à l'octet.
// ============================================================
import { tt } from "../../../../i18n.js";
import { V2Stil, NeuMarke } from "../Teile.jsx";

// Habillage (MA-TELEFON, 24.12., « des écrans premium seulement ») : le nombre d'abord, une ligne par proposition, le détail en petit ; mêmes mots.
const CSS = `.fgecht .v2e-satz{margin:0;font-size:var(--fs-lg);font-weight:700;line-height:1.35;letter-spacing:0}
.fgecht small{display:block;font-size:var(--fs-sm);font-weight:400;line-height:1.45;color:var(--tx-muted)}
.fgecht ul{margin:12px 0 0;padding:0;list-style:none}
.fgecht li{margin:0;padding:10px 0;border-top:1px solid var(--linie-weich);font-size:var(--fs-sm);line-height:1.45}
.fgecht li:last-child{padding-bottom:0}
.fgecht li b{display:block;font-weight:650}`;
const teil = (t) => { const m = /^(.*?)\s*\((.+)\)$/.exec(t); return m ? [m[1], m[2]] : [t, ""]; };
const lage = (t) => { const i = t.indexOf(" · "); return i < 0 ? [t, ""] : [t.slice(0, i), t.slice(i + 3)]; };

export function FgEcht({ r }) {
  if (!r || r.aus || !r.recht) return null;   // AUS, ou profil sans droit (ex. Mitarbeiter) : rien rendu
  return (
    <section className="v2e fgecht" aria-label={tt("Fahrgemeinschaft · echte Daten")} data-v2-fg-echt="">
      <V2Stil /><style>{CSS}</style>
      <div className="v2e-karte v2e-neu">
        <NeuMarke />
        <p className="v2e-ueber">{tt("Fahrgemeinschaft-Vorschläge · echte Daten · nur lesen")}</p>
        {!r.gelesen ? <p className="v2e-satz" data-v2-nicht-gelesen="">{tt(r.text)}</p>
          : (
            <>
              <p className="v2e-satz">{tt(teil(r.text)[0])}{teil(r.text)[1] ? <small>{tt(teil(r.text)[1])}</small> : null}</p>
              {r.zeilen.length ? <ul>{r.zeilen.map((z, i) => { const [was, mehr] = lage(z.text); return <li key={`${z.tag}-${i}`} data-fg={z.stand}><b>{z.tag} · {z.baustelle}</b>{tt(was)}{mehr ? <small>{tt(mehr)}</small> : null}</li>; })}</ul> : null}
            </>
          )}
      </div>
    </section>
  );
}
