// ============================================================
//  C23 (17.12.2026) — la garde « la paie n'est pas touchée » (chiffres-einsatz-1215 ⑤), décision de la coordination :
//  elle ne regarde que le CODE — src/, supabase/, scripts/ — et tout fichier dont le chemin porte « lohn ». Les docs et
//  bancs de la dissection (docs/ablaeufe-1216/dissection/lohn/**, docs/stand-1216/, tests/ablaeufe-1216/) ne sont pas du
//  code de paie. Témoin : paie-code-temoin.test.js.
// ============================================================
export const istPaieCode = (f) => /^(src|supabase|scripts)\//.test(String(f)) && /lohn/i.test(String(f));
