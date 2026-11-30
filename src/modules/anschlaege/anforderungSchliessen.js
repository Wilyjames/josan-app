// ============================================================
//  L7 v2 · 30.11.2026 (C48, décision de la propriétaire, vague 2) — SIGNER L'AUSHANG RÉPOND À SON ANFORDERUNG.
//
//  Une Anforderung « Aushang lesen & bestätigen » (typ aushang_lesebestaetigung) posée depuis le Brett porte
//  sa source : details.bezug = { konv: "brett", nachricht: <id de l'Aushang> } (serveur 20261108270500).
//  Le Mitarbeiter qui signe l'Aushang AU BRETT (useAnschlaege().alsGelesen) laissait l'Anforderung ouverte :
//  la Dispo la voyait « offen », et la relance serveur (team-anforderung-auto-erinnern) continuait pour un
//  fait accompli. Sous la clé NEUVE `anschlaege:anforderung_schliessen_1130` ("an" seul allume), après une
//  signature réussie, chaque Anforderung OUVERTE de ce type dont bezug.nachricht est CET Aushang reçoit la
//  réponse { ja: true } — la même que le bouton « Gelesen & verstanden » de la carte.
//  Best-effort, en tâche de fond : un échec ne touche jamais la signature. Clé éteinte : rien n'est lu ni écrit.
//  Fiche : docs/schalter/anschlaege-anforderung-schliessen-1130.md. Banc : src/__tests__/l7-1130/l7-v2-aushang-anforderung.test.js.
// ============================================================
export const AUSHANG_ANFORDERUNG_SCHALTER = "anschlaege:anforderung_schliessen_1130";
export const AUSHANG_ANFORDERUNG_TYP = "aushang_lesebestaetigung";

/** Les Anforderungen ouvertes que la signature de CET Aushang répond. */
export function zuBeantworten(offen, anschlagId) {
  const id = String(anschlagId || "").trim();
  if (!id) return [];
  return (Array.isArray(offen) ? offen : []).filter((a) => {
    const b = a && a.details && a.details.bezug;
    return a && a.id && a.typ === AUSHANG_ANFORDERUNG_TYP && b && (b.konv == null || b.konv === "brett")
      && String(b.nachricht || "").trim() === id;
  });
}

async function standardWege() {
  const [{ schalterAn }, { anforderungenRepository }] = await Promise.all([
    import("../../data/backendFlag.js"), import("../anforderungen/anforderungen.js")]);
  return { schalterAn, lesen: () => anforderungenRepository.fuerDich(), antworten: anforderungenRepository.antworten };
}

/** Le geste. Rend les ids répondues ([] si rien). Ne jette jamais. */
export async function aushangAnforderungSchliessen({ anschlagId } = {}, wege = null) {
  try {
    if (!anschlagId) return [];
    const w = wege || await standardWege();
    if (!w.schalterAn(AUSHANG_ANFORDERUNG_SCHALTER)) return [];
    const fd = await w.lesen();
    const ziel = zuBeantworten(fd && fd.offen, anschlagId);
    const fertig = [];
    for (const a of ziel) {
      try { await w.antworten(a.id, { ja: true }); fertig.push(a.id); }
      catch (e) { console.warn("[anschlaege] Anforderung beantworten", e); }
    }
    return fertig;
  } catch (e) { console.warn("[anschlaege] Anforderung schließen", e); return []; }
}
