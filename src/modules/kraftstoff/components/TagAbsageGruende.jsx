// ============================================================
//  T45.2 (HF3.c) — LE MOTIF DE CHAQUE JOUR NON ACCORDÉ, sous
//  `kraftstoff:tag_absage_grund_1119` (le parent ne le monte que clé AN).
//  Un champ par jour demandé et décoché dans `FreigabeFahrten` (même état
//  `wahl`) : ce qui est écrit ici est ce que lit le Mitarbeiter. Rien à
//  afficher quand tous les jours sont accordés.
// ============================================================
import { tt } from "../../../i18n.js";
import { fahrtenText } from "../logic.js";
import { abgesagteTage, TAG_ABSAGE_GRUND_MAX } from "../tagAbsage.js";

/** `wahl` : { schichtId → trajets accordés } ; `gruende` : { schichtId → motif }. */
export default function TagAbsageGruende({ anfrage: a, wahl, gruende, onChange }) {
  const frei = Object.entries(wahl || {}).filter(([, w]) => +w > 0).map(([schichtId]) => ({ schichtId }));
  const tage = abgesagteTage(a, frei);
  if (!tage.length) return null;
  return (
    <div data-anker="kraftstoff.anfrage.tag-absage">
      <label className="lbl">{tt("Abgesagte Tage — Grund (Pflicht, der Mitarbeiter liest ihn):")}</label>
      {tage.map((f) => {
        const tag = fahrtenText([{ ...f, wege: 1 }], { immer: true }).split(" · ")[0];
        const id = `kf-absage-${a.id}-${f.schichtId}`;
        return (
          <div key={f.schichtId} className="kf-absage-zeile">
            <label htmlFor={id} className="kf-k">{tag}</label>
            <input id={id} className="inp" maxLength={TAG_ABSAGE_GRUND_MAX} value={(gruende || {})[f.schichtId] || ""}
              data-anker="kraftstoff.anfrage.tag-absage.grund" placeholder={tt("Grund")}
              onChange={(e) => onChange({ ...(gruende || {}), [f.schichtId]: e.target.value })} />
          </div>
        );
      })}
    </div>
  );
}
