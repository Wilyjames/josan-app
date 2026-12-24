// ============================================================
//  AUDIT 08.12.2026 (B1) — LA DÉCISION DU LOHN SUR UNE RETENUE PROPOSÉE PAR LE
//  FUHRPARK, LUE (JAMAIS ÉCRITE) PAR LE FUHRPARK.
//
//  La décision vit dans state:lohnabzug_fuhrpark (lohn/fuhrparkAbzug.js, écrite
//  sous lohn.write seulement). Cette clé est une donnée Lohn : le rôle fuhrpark
//  ne la lit PAS (décision M3 08.12). Au serveur, le Fuhrpark passe par la RPC
//  public.fuhrpark_abzug_entscheid_status(p_ids) (migration 20261208013200) :
//  pour chaque id, le statut (bestaetigt / abgelehnt / offen), le mois Lohn et
//  le motif de refus — jamais un montant (celui de la proposition, le Fuhrpark
//  le connaît déjà). RPC absente, refusée ou en panne : [] (l'écran se comporte
//  comme avant le correctif).
//  Hors serveur (démo, poste seul) : la copie locale, réduite à la même forme.
// ============================================================
import { sGet } from "../../lib/storage.js";
import { bussgeldAbzugAn } from "./bussgeld.js";
import { serverLeser } from "./teamFahrzeugeLesen.js";

export const LOHNABZUG_FUHRPARK_KEY_LESEN = "state:lohnabzug_fuhrpark";   // = lohn/fuhrparkAbzug.js#LOHNABZUG_FUHRPARK_KEY (pas d'import : la paie reste hors du paquet Fuhrpark)
export const ENTSCHEID_STATUS_RPC = "fuhrpark_abzug_entscheid_status";

const ENTSCHIEDEN = new Set(["bestaetigt", "abgelehnt"]);
const ids = (x) => [...new Set((Array.isArray(x) ? x : [x]).map((v) => String(v == null ? "" : v).trim()).filter(Boolean))];

/** Une décision à la forme lue par bussgeld.js — statut, mois, motif ; aucun montant. */
function form(d) {
  return { id: d.id, ereignisId: d.ereignisId || null, status: d.status, monat: d.monat || null,
    ...(d.status === "abgelehnt" && d.abgelehntGrund ? { abgelehntGrund: d.abgelehntGrund } : {}) };
}

/** Les décisions du Lohn sur ces propositions ([] quand AUS, illisible ou sans id).
 *  `streng` (A6 24.12, la porte du retrait) : illisible lève — « pas lu » n'est pas « pas décidé ». */
export async function lohnEntscheidungenLesen(abzugIds, leser = serverLeser, { streng = false } = {}) {
  if (!bussgeldAbzugAn()) return [];
  const gefragt = ids(abzugIds);
  if (!gefragt.length) return [];
  try {
    const sb = await leser();
    if (sb) {
      const { data, error } = await sb.rpc(ENTSCHEID_STATUS_RPC, { p_ids: gefragt });
      if (error || !Array.isArray(data)) throw error || new Error("keine Liste");
      return data.filter((r) => r && ENTSCHIEDEN.has(r.status))
        .map((r) => form({ id: r.id, ereignisId: r.ereignis_id, status: r.status, monat: r.monat, abgelehntGrund: r.abgelehnt_grund }));
    }
    const x = await sGet(LOHNABZUG_FUHRPARK_KEY_LESEN, null);
    const liste = Array.isArray(x && x.entscheidungen) ? x.entscheidungen : [];
    return liste.filter((d) => d && ENTSCHIEDEN.has(d.status) && (d.quelle || "fuhrpark") === "fuhrpark"
      && (gefragt.includes(String(d.id)) || gefragt.includes(String(d.ereignisId)))).map(form);
  } catch (e) {
    if (!streng) return [];
    console.warn("[fuhrpark] Entscheidung des Lohns", e);
    throw new Error("Die Entscheidung der Lohnbuchhaltung ist nicht lesbar — bitte gleich noch einmal versuchen", { cause: e });
  }
}
