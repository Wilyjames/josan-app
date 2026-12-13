// HF1 (13.12, zéro rouge) — 20261213120000 (Z1 fix 4, clé zwilling:alle_sinne_1213) repose netz_motor_stufe : cinq lignes
// neuves (toutes marquées « -- Z1 fix 4 ») et trois `return` prolongés de « || v_hand » (marqués aussi). Les bancs qui comparent
// le corps posé à un corps de départ retirent ces lignes et ces prolongements, exactement comme ils retirent « -- lot T14 » :
// le reste doit être à l'octet. Aucune autre ligne n'est touchée.
export function ohneZ1Fix4(s) {
  return String(s).split("\n").map((l) => (l.includes("Z1 fix 4 : || v_hand ({} AUS)")
    ? l.replace(") || v_hand;", ");")
        .replace("   -- lot T0 ; Z1 fix 4 : || v_hand ({} AUS)", "   -- lot T0")
        .replace("   -- Z1 fix 4 : || v_hand ({} AUS) ;   -- ", "   -- ")
        .replace("   -- Z1 fix 4 : || v_hand ({} AUS)", "")
    : l)).filter((l) => !l.includes("-- Z1 fix 4")).join("\n");
}
