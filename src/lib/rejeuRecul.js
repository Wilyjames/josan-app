// ============================================================
//  LENTEUR 06.11 · mineur « rejeu à 10 s sans recul » (audit 3-lenteur §4.2).
//  Le rejeu AUTOMATIQUE de la file hors ligne (OfflineLeiste, toutes les 10 s)
//  repartait sans pause quand le serveur ne répondait plus. Ici, un recul pur :
//  après un rejeu qui n'a rien envoyé alors qu'il restait des saisies (ou qui a
//  levé), l'attente double — 20 s, 40 s, 80 s, 160 s, puis 5 min au plus —, à
//  ±20 % pour que les onglets ne repartent pas ensemble. Un envoi réussi
//  (`gesendet > 0`) ou une file vide (`offen === 0`) remet à zéro ; un rejeu
//  déjà en route (`schonUnterwegs`) ne compte pas. Les gestes de la personne
//  et l'événement `online` ne passent pas par ici : ils partent tout de suite.
//  Aucun import. Banc : src/__tests__/lenteur-0611/lm-rejeu-recul.test.js
// ============================================================
export const REJEU_BASIS_MS = 10_000;
export const REJEU_MAX_MS = 300_000;

export function rejeuRecul({ jetztMs = () => Date.now(), zufall = Math.random } = {}) {
  let fehl = 0;
  let ab = 0;
  return {
    /** Le rejeu automatique peut-il partir maintenant ? */
    darf() { return fehl === 0 || jetztMs() >= ab; },
    /** L'instant (ms) à partir duquel il peut repartir. */
    naechsteAb() { return fehl === 0 ? jetztMs() : ab; },
    /** Ce que le rejeu a rendu (`{ gesendet, offen, schonUnterwegs }`), ou l'erreur levée. */
    ergebnis(r) {
      const ok = r && typeof r === "object" && !(r instanceof Error);
      if (ok && r.schonUnterwegs) return;
      if (ok && ((Number(r.gesendet) || 0) > 0 || r.offen === 0)) { fehl = 0; ab = 0; return; }
      fehl += 1;
      const basis = Math.min(REJEU_BASIS_MS * 2 ** fehl, REJEU_MAX_MS);
      const z = Number(zufall());
      const streu = 0.8 + 0.4 * (Number.isFinite(z) ? Math.min(Math.max(z, 0), 1) : 0.5);
      ab = jetztMs() + Math.round(basis * streu);
    },
  };
}
