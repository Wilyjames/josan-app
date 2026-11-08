// ============================================================
//  MA v22 · mtTFoto — la photo jointe à la réception d'une Übergabe.
//  Maquette ma-mitarbeiter-app.html l.1904/2100 : le bouton « Foto oder Dokument »
//  passe à « ✓ <nom> · bereit ». Règle pure (aucune écriture, aucun import React) :
//  l'état se lit de l'objet que prepFile a rendu ({ name, type, data }).
//  La photo reste FACULTATIVE : rien ici n'ouvre ni ne ferme un bouton de décision.
// ============================================================

/** { bereit, name, istBild } — `foto` est l'objet prepFile ou rien. */
export function fotoAnhangZustand(foto) {
  const bereit = !!(foto && foto.data);
  const name = bereit ? String(foto.name || "Foto") : "";
  const istBild = bereit && /^image\//.test(String(foto.type || "")) && /^data:image\//.test(String(foto.data));
  return { bereit, name, istBild };
}
