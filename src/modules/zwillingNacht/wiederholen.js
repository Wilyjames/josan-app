// ============================================================
//  T3 · LE CALCUL RÉESSAIE QUAND L'ÉTAT ARRIVE (pur, sans React).
//  Constat dans l'app montée (24.12.) : quand la ligne calcule avant que l'état du plan soit chargé, le calcul ne rend rien ; elle
//  n'essayait qu'une fois et restait vide. Ici : `rechne()` → true (résultat lu) | false. S'il rend false, on écoute `abonnieren`
//  et on réessaie à chaque annonce tant que `bereit()` est vrai, jamais deux à la fois ; au premier succès on n'écoute plus.
//  → { erster: boolean, halt(): arrête l'écoute }.
// ============================================================
export async function mitWiederholung(rechne, { abonnieren, bereit = () => true, lebt = () => true } = {}) {
  let ab = null, beschaeftigt = false;
  const halt = () => { if (ab) { const f = ab; ab = null; f(); } };
  const erster = await rechne();
  if (erster || !lebt() || typeof abonnieren !== "function") return { erster, halt };
  ab = abonnieren(() => {
    if (!lebt() || beschaeftigt || !bereit()) return;
    beschaeftigt = true;
    Promise.resolve().then(rechne).then((ok) => { beschaeftigt = false; if (ok) halt(); }, () => { beschaeftigt = false; });
  });
  return { erster, halt };
}
