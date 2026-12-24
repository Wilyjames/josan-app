// ============================================================
//  V2 · ANSICHT · tausch/TauschVerlauf.jsx (compte 3, 20.12.2026, concept §4.1 l.250) — l'échange en quatre états, lu sur les vraies demandes.
//  Par échange accepté : le jour et les quatre états (Zustimmung · Im Plan · Bestätigung an die Mitarbeiter · Ergebnis). Jamais un nom,
//  un motif, une Baustelle. Une étape sans source lue s'écrit « nicht gelesen ». Clé concept:v2_tausch_verlauf_1220 (AUS) :
//  `tauschVerlaufDazu` rend `null` (même valeur, rien dans l'arbre). Pas de droit (Mitarbeiter, autres profils) : `null`, rien lu.
//  Hôte : einsatzsteuerung/components/PlanungsPanel.jsx (1 import, 1 appel).
// ============================================================
import { tt } from "../../../../i18n.js"; import { InsBlock } from "../../../gemeinsam/ImBlock.jsx";
import { V2Stil, NeuMarke } from "../Teile.jsx";
import { tauschVerlaufLesen, profilAusAkteur } from "./tauschVerlaufEcht.js"; import { assistentObenAn } from "../../../einsatzsteuerung/assistentOben1220.jsx";   // fix:wochenplan_assistent_oben_1220 (AUS : rien appelé d'autre)

export function TauschVerlauf({ r }) {
  if (!r || r.aus || !r.recht) return null;
  return (
    <section className="v2e" aria-label={tt(assistentObenAn() ? "Tausch-Anträge" : "Tausch · vier Stände")} data-v2-tausch-verlauf="">
      <V2Stil />
      <div className="v2e-karte v2e-neu">
        <NeuMarke />
        {assistentObenAn()   /* fix:wochenplan_assistent_oben_1220 (n°137) : le titre en mots du Chef, sur une ligne */
          ? <p className="v2e-ueber" style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{tt("Tausch-Anträge")}</p>
          : <p className="v2e-ueber">{tt("Tausch · vier Stände · echte Daten · nur lesen")}</p>}
        <p className="v2e-satz" {...(r.gelesen ? {} : { "data-v2-nicht-gelesen": "" })}>{tt(r.text)}</p>
        {r.gelesen ? (
          <ul>
            {r.zeilen.map((z, i) => (
              <li key={`${z.tag}-${i}`} data-tausch={z.stand}>
                {tt("Tausch")} {z.tag}: {z.schritte.map((s) => `${tt(s.name)} · ${tt(s.stand)}`).join(" — ")}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </section>
  );
}

/** Pour l'hôte : `null` quand la clé est AUS, illisible ou que le profil n'a pas le droit ; sinon l'écran. */
export function tauschVerlaufDazu(ich) {
  try {
    const r = tauschVerlaufLesen({ profil: profilAusAkteur(ich) });
    return r.aus || !r.recht ? null : r.gelesen && !r.zeilen.length ? <InsBlock id="plan.tausch" titel={tt("Tausch-Anträge")}><TauschVerlauf r={r} /></InsBlock> : <TauschVerlauf r={r} />;   // seite:ein_block_1224 : sans échange en cours, dans le bloc du bas
  } catch { return null; }
}
