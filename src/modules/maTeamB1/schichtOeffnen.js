// 09.11.2026 · FIX-TEAM (prod 23:21Z, le propriétaire : « Team Mitarbeiter a beaucoup de problèmes ») — l'ouverture d'un fil Baustelle.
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

// LOT M (11.11.2026) — LE FIL DE BAUSTELLE OUVERT (`aktiv`), pour TeamFil ET pour ChatFil (« Alle Funktionen »).
// Défaut vu par la fenêtre vidéo, reproduit en local : la Schicht ne portait que { id, baustelle, team: [noms] } ; ChatFil
// (chat/components/MaChatSchichten.jsx:663) lit `schicht.teamOhneMich.length` → TypeError, écran blanc. Les collègues de la
// ligne (chatsZeilen : `team` = noms de teamOhneMich) repartent sous la forme que ChatFil attend ({ name }).
// Banc : __tests__/lot-m-alle-funktionen-bau.test.jsx
export function bauAktiv(z, o, konvId) {
  const team = ((o && o.schicht && o.schicht.team) || []).filter(Boolean);
  return { art: "gruppe", konvId, schicht: { id: z && z.konvId, baustelle: o ? o.titel : "", team, teamOhneMich: team.map((name) => ({ name: String(name) })) }, archiviert: o ? o.archiviert : false };
}
