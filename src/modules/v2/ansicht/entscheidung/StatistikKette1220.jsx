// ============================================================
//  V2 · ENTSCHEIDUNG ANLEGEN · StatistikKette1220.jsx — LOT 12 (concept:v2_dossier_statistik_1220, §16.2) : pour les dossiers
//  décidés, la chaîne Entscheidung → Ausführung → Menge → wirtschaftlicher Nachweis (gedaechtnis/wirtschaft.js entscheidungKette).
//  Monté par EntscheidungAnlegen.jsx SEULEMENT quand la clé est « an » (AUS : rien monté, rien lu). Aucun montant, aucun nom de
//  personne, aucun motif. Références non stockées (migration BESOIN COORD2 non posée) : « nicht verknüpft » / « nicht gelesen ».
// ============================================================
import { tt } from "../../../../i18n.js";
import { ZpListe, ZpZeile, ZpLeer, ZpStatus, ZpAbschnitt } from "../../../zwillingRegler/premium/Teile.jsx";
import { entscheidungKette } from "../../gedaechtnis/wirtschaft.js";

const STAND = Object.freeze({ ja: "ok", offen: "offen", "nicht verknüpft": "warn", "nicht gelesen": "ungemessen" });
const GRUND = Object.freeze({ fehlt: "Bezüge nicht gespeichert (Speicher fehlt noch)", kein_recht: "Bezüge nur für das Büro lesbar", server: "Bezüge nicht gelesen" });

/** `dossiers` : les dossiers décidés (déjà lus) ; `bezuege` : la réponse de bezuegeLesen. */
export function KetteAbschnitt({ dossiers = [], bezuege = null }) {
  const je = bezuege && bezuege.lief ? bezuege.je || {} : null;
  const hinweis = bezuege && !bezuege.lief ? GRUND[bezuege.grund] || GRUND.server : null;
  return (
    <ZpAbschnitt titel={tt("Entschieden: Wirkungskette")} zahl={dossiers.length}>
      {hinweis ? <p className="v2e-leise" data-v2a-kette-hinweis="">{tt(hinweis)}</p> : null}
      {!dossiers.length ? <ZpLeer titel={tt("Kein entschiedenes Dossier")} neutral /> : (
        <ZpListe>
          {dossiers.map((d) => {
            const k = entscheidungKette(d, { bezuege: je ? je[d.id] || [] : null });
            return (
              <ZpZeile key={d.id} titel={d.objekt} data-v2a-kette={d.id} meta={k.schritte.map((s) => tt(s.text)).join(" → ")}
                rechts={<ZpStatus stand={k.vollstaendig ? "ok" : STAND[(k.schritte.find((s) => s.stand !== "ja") || {}).stand] || "offen"}>{tt(k.vollstaendig ? "Kette vollständig" : k.text)}</ZpStatus>} />
            );
          })}
        </ZpListe>
      )}
    </ZpAbschnitt>
  );
}
export default KetteAbschnitt;
