// ============================================================
//  08.11.2026 · MA-DESIGN — le menu de l'en-tête, ouvert aussi depuis le panneau du bureau.
//  Au bureau (dk-*.png), l'en-tête n'a plus d'avatar : « MA-13 · Profil » en bas du panneau ouvre LE MÊME menu
//  (Profil en première ligne, puis tous les gestes d'avant). Sans en-tête neuf monté (repli « alt »), rien n'est
//  enregistré et le panneau ouvre le Profil comme avant.
// ============================================================
let oeffner = null;

export function kopfMenuSetzen(f) {
  oeffner = f;
  return () => { if (oeffner === f) oeffner = null; };
}

export function kopfMenuOeffnen() {
  if (typeof oeffner !== "function") return false;
  oeffner();
  return true;
}
