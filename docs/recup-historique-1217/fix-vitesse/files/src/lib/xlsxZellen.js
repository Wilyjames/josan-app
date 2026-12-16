// ============================================================
//  FIX-VITESSE 1216 (audit 3 C1 ①, point 3) · LES ADRESSES DE CELLULES SANS SHEETJS.
//
//  `modules/ln/registerV5.js` est importé statiquement par le démarrage (erloesSchicht.js,
//  ErloesSchirm.jsx, registerErsatz.js) et n'utilise de `xlsx` que `utils.encode_cell` et
//  `utils.decode_range`. Cet import tirait TOUT xlsx (≈ 1 Mo de source) dans le paquet de
//  démarrage. Sous l'interrupteur de BUILD `perf:vendor_export_1216` (AN), le build redirige
//  l'import « xlsx » de registerV5.js — et de lui seul — vers ce module
//  (scripts/lib/chunk-plan.mjs, VENDOR_EXPORT_UMLEITUNG). AUS : rien ne l'importe.
//
//  Les deux fonctions sont recopiées de SheetJS 0.20.3 (node_modules/xlsx/xlsx.mjs,
//  `encode_cell` et `decode_range`/`decode_cell`), à l'identique : le banc
//  src/__tests__/fix-vitesse-1216/xlsx-zellen.test.js les compare à xlsx sur une grille.
//  Le classeur lui-même (wb) est toujours lu par lib/excel.js, chargé à la demande.
// ============================================================

function decodeCell(cstr) {
  let R = 0, C = 0;
  for (let i = 0; i < cstr.length; ++i) {
    const cc = cstr.charCodeAt(i);
    if (cc >= 48 && cc <= 57) R = 10 * R + (cc - 48);
    else if (cc >= 65 && cc <= 90) C = 26 * C + (cc - 64);
  }
  return { c: C - 1, r: R - 1 };
}

function encodeCell(cell) {
  let col = cell.c + 1;
  let s = "";
  for (; col; col = ((col - 1) / 26) | 0) s = String.fromCharCode(((col - 1) % 26) + 65) + s;
  return s + (cell.r + 1);
}

function decodeRange(range) {
  const idx = range.indexOf(":");
  if (idx == -1) return { s: decodeCell(range), e: decodeCell(range) };
  return { s: decodeCell(range.slice(0, idx)), e: decodeCell(range.slice(idx + 1)) };
}

export const utils = { encode_cell: encodeCell, decode_range: decodeRange, decode_cell: decodeCell };
