// ============================================================
//  M3-LN (08.12.2026) — les DEUX lignes que ln:offenbach_signal_1208 ajoute à LnManagementView.jsx (l'import du Rechnungsausgang
//  pour lnb, monté dans « Rechnungen » sous la clé). Les bancs qui figent la vue EN TEXTE (LN-STRUKTUR A et C, 1058-c, HF15, HF16 :
//  md5, nombre de lignes) reconstruisent « le fichier d'avant » : vorLn1208(s) retire EXACTEMENT ces deux lignes, chacune une
//  fois, AVANT les reconstructions de M13 et de M9 — leurs empreintes restent les leurs, inchangées. Un texte qui ne les porte
//  pas du tout (une autre pièce) passe tel quel ; une ligne présente 0 ou 2 fois alors que l'autre est là fait lever.
// ============================================================
import { vorStart1210 } from "./_ln-start-abw-1210.js";
export const LIGNES_LN_1208 = Object.freeze([
 "import RechnungsausgangImport from \"../../lohn/components/RechnungsausgangImport.jsx\"; import { lnOffenbachImportAn } from \"../../lohn/rechnungsausgangImport.js\";   // M3-LN (08.12) : l'import du Rechnungsausgang pour lnb, sous ln:offenbach_signal_1208 (AUS = hier)\n",
 "      {seg === \"rechnung\" && lnOffenbachImportAn() && <RechnungsausgangImport drole={drole} rechnreg={rechnreg} setRechnreg={props.setRechnreg} data={data} toast={toast} />}\n"
]);

export function vorLn1208(s) {
  s = vorStart1210(s);   // M3 10.12 : les lignes du hotfix Start ≠ Wohnadresse d'abord
  const n = LIGNES_LN_1208.map((z) => s.split(z).length - 1);
  if (n.every((x) => x === 0)) return s;
  n.forEach((x, i) => { if (x !== 1) throw new Error(`M3-LN 1208 : ligne ${i} trouvée ${x} fois`); });
  for (const z of LIGNES_LN_1208) s = s.replace(z, () => "");
  return s;
}
