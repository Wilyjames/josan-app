// 09.11.2026 · FIX-TEAM (prod 23:21Z, Wilfrid : « Team Mitarbeiter a beaucoup de problèmes ») — l'ouverture d'un fil Baustelle.
// Avant : `schichtKonvId({ id: z.konvId, ...ligne })` — la ligne de chatsZeilen porte `id: "bau:<konvId>"`, qui ÉCRASAIT l'id :
// le fil ouvert était « bau:b_… », vide (« Noch keine Nachrichten. »), et l'envoi partait dans un fil que personne ne lit
// (kv : clé chat:konv:bau:… ; tables : konvUuid ne résout pas « bau:… »). Et le héros (sans titre) ouvrait un fil sans nom.
// Pur : rend la Schicht à passer à chatRepository.schichtKonvId et le titre du fil.
export function schichtZumOeffnen(z, zeilen = []) {
  const konvId = z && z.konvId;
  if (!konvId) return null;
  const zeile = (zeilen || []).find((x) => x && x.art === "bau" && x.konvId === konvId) || {};
  return { schicht: { ...zeile, id: konvId }, titel: (z && z.titel) || zeile.titel || "", archiviert: !!zeile.archiviert };
}
