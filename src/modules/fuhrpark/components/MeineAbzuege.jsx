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

export const ABZUG_GLOCKE_TYP = "fuhrpark_lohnabzug";

/** Les avis de retenue d'UN MA, un par retenue (le plus récent), du plus récent au plus ancien. */
export function meineAbzugMeldungen(liste) {
  const je = new Map();
  for (const n of liste || []) {
    if (!n || n.typ !== ABZUG_GLOCKE_TYP) continue;
    const k = String(n.id || "").replace(/^fp-lohnabzug-ma:/, "") || n.id;
    const zeit = String(n.created_at || n.createdAt || n.erstellt_am || "");
    const alt = je.get(k);
    if (!alt || zeit > alt.zeit) je.set(k, { id: k, titel: n.titel || "", text: n.text || "", zeit });
  }
  return [...je.values()].sort((a, b) => b.zeit.localeCompare(a.zeit));
}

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
