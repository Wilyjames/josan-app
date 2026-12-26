// Lu par les deux essais de ce dossier.
/** Les levées d'une migration, sans ses commentaires : « raise … errcode = '40001' » (ou 40P01, ou leur nom), et « raise serialization_failure ». */
export const levees = (sql) => {
  const code = sql.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/--[^\n]*/g, " ");
  return [...code.matchAll(/\braise\b(?:'(?:[^']|'')*'|[^;'])*;/gi)].map((m) => m[0])
    .filter((r) => /errcode\s*(?:=|:=)\s*'(?:40001|40P01|serialization_failure|deadlock_detected)'/i.test(r) || /\braise\s+(?:exception\s+)?(?:sqlstate\s+'(?:40001|40P01)'|(?:serialization_failure|deadlock_detected)\b)/i.test(r)).length;
};
