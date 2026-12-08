// ============================================================
//  AUDIT 08.12.2026 (G15) — LA RETENUE FUHRPARK, LUE PAR LE MA LUI-MÊME.
//  Les cloches « Lohnabzug » (Bußgeld, Selbstbeteiligung) visaient l'onglet
//  Anträge, où rien ne les montre. Le MA ne lit ni l'Ereignis (il n'en est
//  pas le déclarant) ni la clé de paie (lohn.select seul) : ce qu'il lit, ce
//  sont SES avis — un par retenue (même id d'avis du « vorgeschlagen » à la
//  décision), qui portent le statut et le montant. On les montre ici, en
//  lecture seule, dans la carte « Mein Fahrzeug ». Sous la clé
//  fuhrpark:audit_fix_1208 (ProfilMaquette ne monte ce bloc qu'allumée).
// ============================================================
import { tt } from "../../../i18n.js";
import { useNotifications } from "../../notifications/hooks.js";
import { berlinDatum } from "../../../lib/dates.js";
import { meineAbzugMeldungen } from "../meineAbzuege.js";

export default function MeineAbzuege({ maId }) {
  const g = useNotifications({ art: "ma", id: maId || null });
  const liste = meineAbzugMeldungen(g.list);
  if (!maId || !liste.length) return null;
  return (
    <div className="mx-prof-meld" data-anker="fuhrpark-meine-abzuege-ma">
      <div className="lbl">{tt("Lohnabzüge aus dem Fuhrpark")}</div>
      {liste.map((x) => <div key={x.id} className="hint" data-id={x.id}><b>{tt(x.titel)}</b>{x.text ? " · " + x.text : ""}{x.zeit ? " · " + berlinDatum(x.zeit) : ""}</div>)}
    </div>
  );
}
