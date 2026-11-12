// ============================================================
//  REV-LN 1111 · décision n° 15 (anforderungen D2, ordre de le propriétaire) —
//  UNE ANFORDERUNG « LEISTUNGSNACHWEIS SENDEN » SE FERME AU DÉPÔT.
//
//  Après un dépôt RÉUSSI (`lnRepository.einreichen`), la demande ouverte
//  « ln_anfordern » du Mitarbeiter (team_fuer_dich_lesen().offen, la plus
//  ancienne Frist d'abord) reçoit la réponse `{ beleg: <fileId> }` — la seule
//  réponse qui la ferme (D2 : jamais sans pièce).
//
//  INTERRUPTEUR AUS par défaut : `read_from["ln:anforderung_schliessen"] = "ein"`.
//  À AUS rien ne change (la demande reste ouverte comme aujourd'hui). Best-effort :
//  un échec ne touche jamais le dépôt (rien n'est rejeté, rien n'est réécrit).
//  Runbook : docs/schalter/ln-anforderung-schliessen.md.
// ============================================================
import { readFromKarte } from "../../data/backendFlag.js";

export const LN_ANFORDERUNG_SCHALTER = "ln:anforderung_schliessen";

export function lnAnforderungSchliessenAn(karte = readFromKarte()) {
  return !!karte && karte[LN_ANFORDERUNG_SCHALTER] === "ein";
}

/** Rend l'id de la demande fermée, ou null (AUS, rien d'ouvert, échec). */
export async function lnAnforderungSchliessen({ fileId, repo = null, an = lnAnforderungSchliessenAn() } = {}) {
  if (!an || !fileId) return null;
  try {
    const r = repo || (await import("../anforderungen/anforderungen.js")).anforderungenRepository;
    const lesung = await r.fuerDich();
    const offen = ((lesung && lesung.offen) || []).filter((a) => a && a.id && a.typ === "ln_anfordern")
      .sort((a, b) => String(a.frist || "9999").localeCompare(String(b.frist || "9999")));
    if (!offen.length) return null;
    await r.antworten(offen[0].id, { beleg: fileId });
    return offen[0].id;
  } catch (e) { console.warn("[ln] Anforderung schließen", e); return null; }
}
