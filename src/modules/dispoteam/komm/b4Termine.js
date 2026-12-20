// ============================================================
//  KOMM · patch B4-3 de jeton (08e40a60a5), couture jeton R1 du k97p — les Termine du fil à deux.
//
//  Sous tagesbericht:dialog (module ET clé dialog) et dans un fil à deux (`dm:<email>`) SEULEMENT, KommTeam lit EN
//  PLUS les Termine du fil à deux (`dispo:dm:<a>:<b>`, les deux kontoId triés) ; sinon : la lecture d'hier, le seul
//  fil du groupe, une fois (la dépendance de KommTeam est `[dmFaden]`, null hors clé : rien ne relance la lecture).
//  Lecture seule ; rien n'est écrit. Fonctions pures : le banc b4-jeton les juge sans monter KommTeam.
// ============================================================

/** Le fil à deux dont on lit aussi les Termine, ou null (clé AUS, pas un fil à deux, personne ou compte inconnus). */
export function b4DmFaden(an, cur, personen, kontoId) {
  if (an !== true || !String(cur || "").startsWith("dm:")) return null;
  const p = (Array.isArray(personen) ? personen : []).find((k) => k && k.email === String(cur).slice(3)) || null;
  const b = p && (p.kontoId || p.id);
  return kontoId && b ? "dispo:dm:" + [kontoId, b].sort().join(":") : null;
}

/** Les Termine à montrer : le fil du groupe (hier), plus ceux du fil à deux quand `dmFaden` est donné. */
export function b4TermineLesen(server, gruppe, dmFaden) {
  const liste = (r) => (Array.isArray(r) ? r : []);
  if (!dmFaden) return server.termineLesen(gruppe).then(liste);
  return Promise.all([server.termineLesen(gruppe), server.termineLesen(dmFaden)]).then(([g, d]) => [...liste(g), ...liste(d)]);
}
