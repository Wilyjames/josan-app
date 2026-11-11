// rev-chat F20-H2 (11.11) : le garde « audio de Team intact » laisse passer UNE correction, celle de l'audit dispoteam
// (H2) : la clé "stopp-fehler" ajoutée et `scheitern("stopp-fehler")` au lieu de `scheitern("fehler")` à l'arrêt.
// Toute autre ligne changée dans dispoteam/audio rougit, comme avant.
export function audioNurStoppFehler(patch) {
  const zeilen = String(patch || "").split("\n").filter((z) => /^[+-]/.test(z) && !/^(\+\+\+|---) /.test(z));
  const norm = (z) => z.slice(1).trim().replace(/,$/, "");
  const weg = zeilen.filter((z) => z[0] === "-").map(norm).sort();
  const neu = zeilen.filter((z) => z[0] === "+" && !/^\+\s*"stopp-fehler":\s*"[^"]*",?\s*$/.test(z)).map((z) => norm(z).replace('scheitern("stopp-fehler")', 'scheitern("fehler")')).sort();
  return JSON.stringify(weg) === JSON.stringify(neu);
}

// rev-chat (11.11) : la même règle pour DispoChatFaeden.jsx — seule passe la correction « le brouillon tapé
// pendant l'envoi n'est plus effacé » (brouillonNachSenden, comme côté Mitarbeiter depuis le 13.09).
export function dispoNurEntwurf(patch) {
  const zeilen = String(patch || "").split("\n").filter((z) => /^[+-]/.test(z) && !/^(\+\+\+|---) /.test(z));
  const weg = zeilen.filter((z) => z[0] === "-").map((z) => z.slice(1).trim()).sort();
  const neu = zeilen.filter((z) => z[0] === "+").map((z) => z.slice(1).trim()
    .replace("todayMitternacht, brouillonNachSenden,", "todayMitternacht,")
    .replace("setTxt((jetzt) => brouillonNachSenden(t, jetzt));", 'setTxt("");')).sort();
  return JSON.stringify(weg) === JSON.stringify(neu);
}
